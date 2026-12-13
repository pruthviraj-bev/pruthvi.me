#!/usr/bin/env bash
# Create a Git worktree + branch for one delegated implementation task:
#
#   scripts/collab/worktree-new.sh <task-id>
#   -> ../pruthvi.me-<task-id> on branch collab/<task-id>
#
# Refuses when the main checkout has uncommitted or untracked changes,
# because a worktree is created from HEAD and would silently omit them.
# Commit the baseline first (owner approval required), then re-run.
set -euo pipefail

TASK_ID="${1:-}"
if [[ -z "$TASK_ID" || ! "$TASK_ID" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "usage: $0 <kebab-task-id>" >&2
  exit 2
fi

ROOT="$(git rev-parse --show-toplevel)"
DIR="$(dirname "$ROOT")/$(basename "$ROOT")-$TASK_ID"
BRANCH="collab/$TASK_ID"

STATUS="$(git -C "$ROOT" status --porcelain=v1)"
if [[ -n "$STATUS" ]]; then
  echo "worktree-new.sh: main checkout is dirty; a worktree from HEAD would" >&2
  echo "omit this work. Commit (or stash) it first, with owner approval:" >&2
  printf '%s\n' "$STATUS" | head -n 30 >&2
  exit 3
fi
if [[ -e "$DIR" ]] || git -C "$ROOT" show-ref --verify --quiet "refs/heads/$BRANCH"; then
  echo "worktree-new.sh: $DIR or branch $BRANCH already exists" >&2
  exit 3
fi

git -C "$ROOT" worktree add "$DIR" -b "$BRANCH"
echo "worktree-new.sh: created $DIR on $BRANCH"
echo "Run implementation with: scripts/collab/implement.sh $TASK_ID \"$DIR\" \"<task prompt>\""
