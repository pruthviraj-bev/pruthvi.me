#!/usr/bin/env bash
# Delegate ONE scoped implementation task to OpenCode's `implementer` agent
# inside an assigned Git worktree:
#
#   scripts/collab/implement.sh <task-id> <worktree-dir> "<prompt>"
#
# Safety:
# - Refuses to run in the main checkout, outside a worktree, or nested.
# - The implementer agent denies subagents, commits, pushes and merges.
# - Captures `git diff` before/after under .collab/reviews/ for Codex review.
#   Integration (merge, commit) always requires separate owner approval.
set -euo pipefail

if [[ "${OPENCODE_COLLAB_DELEGATED:-}" == "1" ]]; then
  echo "implement.sh: refusing nested delegation" >&2
  exit 2
fi

TASK_ID="${1:-}"; WT="${2:-}"; PROMPT="${3:-}"
if [[ -z "$TASK_ID" || -z "$WT" || -z "$PROMPT" ]]; then
  echo "usage: $0 <task-id> <worktree-dir> \"<prompt>\"" >&2
  exit 2
fi
[[ -d "$WT" ]] || { echo "implement.sh: no such directory: $WT" >&2; exit 2; }
WT_ABS="$(cd "$WT" && pwd)"
MAIN_ROOT="$(git rev-parse --show-toplevel)"
if [[ "$WT_ABS" == "$MAIN_ROOT" ]]; then
  echo "implement.sh: refusing to implement in the main checkout ($MAIN_ROOT)." >&2
  echo "Create a worktree first: scripts/collab/worktree-new.sh $TASK_ID" >&2
  exit 2
fi
GIT_DIR="$(git -C "$WT_ABS" rev-parse --absolute-git-dir)"
if [[ "$GIT_DIR" != *"/worktrees/"* ]]; then
  echo "implement.sh: $WT_ABS is not a linked Git worktree (git dir: $GIT_DIR)" >&2
  exit 2
fi

mkdir -p "$MAIN_ROOT/.collab/reviews"
STAMP="$(date +%Y%m%d-%H%M%S)"
OUT="$MAIN_ROOT/.collab/reviews/$STAMP-$TASK_ID-implementation.md"
BEFORE="$(git -C "$WT_ABS" status --porcelain=v1)"

echo "implement.sh: delegating '$TASK_ID' in worktree $WT_ABS -> $OUT"
(cd "$WT_ABS" && OPENCODE_COLLAB_DELEGATED=1 opencode run --agent implementer \
  --auto --title "collab:$TASK_ID" "$PROMPT") > "$OUT.raw" 2> "$OUT.stderr.log" || true

{
  echo "<!-- task: $TASK_ID | worktree: $WT_ABS | generated: $STAMP -->"
  echo; echo "# Agent report"; cat "$OUT.raw"
  echo; echo "# git status (after)"; git -C "$WT_ABS" status --porcelain=v1
  echo; echo "# git diff (after)"; git -C "$WT_ABS" diff
} > "$OUT"
rm -f "$OUT.raw"
echo "implement.sh: captured -> $OUT"
echo "implement.sh: no commit/merge performed. Review the diff, then integrate with owner approval."
