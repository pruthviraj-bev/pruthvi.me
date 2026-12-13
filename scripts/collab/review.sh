#!/usr/bin/env bash
# Delegate ONE read-only review task to OpenCode's `reviewer` agent and
# capture the result under .collab/reviews/. Callable by Codex or a human:
#
#   scripts/collab/review.sh <task-id> "<prompt>"
#
# Safety:
# - Refuses to run nested inside a delegated session (no agent loops).
# - Hard iteration cap per task-id (default 2; COLLAB_MAX_ITERATIONS to
#   change, COLLAB_ALLOW_EXTRA=1 to override with owner approval).
# - The reviewer agent itself denies edits and mutating shell commands
#   (see opencode.jsonc). --auto is safe only because of those denies.
# - Snapshots `git status --porcelain` before/after and reports any drift.
# - Model is inherited unless COLLAB_MODEL is set (e.g.
#   COLLAB_MODEL=opencode/muse-ember-1.1-free). Check Zen/plan usage before
#   setting a paid model.
# - Inside a restrictive sandbox (e.g. Codex workspace-write) a nested
#   `opencode run` may fail to start its own server. Point
#   COLLAB_OPENCODE_SERVER at the already-running shared service
#   (`opencode service status`) to join it instead of spawning a new one.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

if [[ "${OPENCODE_COLLAB_DELEGATED:-}" == "1" ]]; then
  echo "review.sh: refusing nested delegation (OPENCODE_COLLAB_DELEGATED=1)" >&2
  exit 2
fi

TASK_ID="${1:-}"
PROMPT="${2:-}"
if [[ -z "$TASK_ID" || -z "$PROMPT" ]]; then
  echo "usage: $0 <task-id> \"<prompt>\"" >&2
  exit 2
fi
if [[ ! "$TASK_ID" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "review.sh: task-id must be kebab-case, got: $TASK_ID" >&2
  exit 2
fi

MAX="${COLLAB_MAX_ITERATIONS:-2}"
COUNT_FILE=".collab/iterations/$TASK_ID.count"
mkdir -p .collab/reviews .collab/iterations
COUNT=0
[[ -f "$COUNT_FILE" ]] && COUNT="$(cat "$COUNT_FILE")"
if (( COUNT >= MAX )) && [[ "${COLLAB_ALLOW_EXTRA:-}" != "1" ]]; then
  echo "review.sh: task '$TASK_ID' already used $COUNT/$MAX iterations." >&2
  echo "Stop and evaluate the captured findings first. To deliberately run" >&2
  echo "another pass with owner approval: COLLAB_ALLOW_EXTRA=1 $0 ..." >&2
  exit 3
fi
echo $((COUNT + 1)) > "$COUNT_FILE"

STAMP="$(date +%Y%m%d-%H%M%S)"
OUT=".collab/reviews/$STAMP-$TASK_ID.md"
ERR=".collab/reviews/$STAMP-$TASK_ID.stderr.log"
BEFORE="$(git status --porcelain=v1)"

MODEL_ARGS=()
if [[ -n "${COLLAB_MODEL:-}" ]]; then
  MODEL_ARGS=(--model "$COLLAB_MODEL")
fi
if [[ -n "${COLLAB_OPENCODE_SERVER:-}" ]]; then
  MODEL_ARGS+=(--server "$COLLAB_OPENCODE_SERVER")
fi

echo "review.sh: delegating '$TASK_ID' to OpenCode reviewer (iteration $((COUNT + 1))/$MAX) -> $OUT"
OPENCODE_COLLAB_DELEGATED=1 opencode run --agent reviewer --auto \
  "${MODEL_ARGS[@]}" --title "collab:$TASK_ID" "$PROMPT" \
  > "$OUT.raw" 2> "$ERR" || true

{
  echo "<!-- task: $TASK_ID | generated: $STAMP | agent: reviewer | model: ${COLLAB_MODEL:-inherited} -->"
  echo
  cat "$OUT.raw"
} > "$OUT"
rm -f "$OUT.raw"

AFTER="$(git status --porcelain=v1)"
if [[ "$BEFORE" != "$AFTER" ]]; then
  echo "WARNING: working tree changed during review (excluding .collab/):" >&2
  diff <(printf '%s\n' "$BEFORE") <(printf '%s\n' "$AFTER") >&2 || true
else
  echo "review.sh: working tree unchanged during review."
fi
echo "review.sh: captured -> $OUT (stderr: $ERR)"
