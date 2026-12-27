#!/usr/bin/env bash
# verify-turn.sh — deterministic gate for a Grok / Gemini Carbon flywheel turn.
#
# Usage: automation/scripts/verify-turn.sh [--allow-dirty] [BASE [HEAD]]
#   BASE  comparison base (default: main)
#   HEAD  comparison head (default: HEAD); pass flywheel/builder (or any ref) when needed
#   --allow-dirty  run even if the working tree has uncommitted changes (CI then
#                  includes those changes; a warning is printed)
#
# Diffs are taken from the merge-base of BASE and HEAD (BASE...HEAD), so a branch
# that is behind BASE is not blamed for commits that landed on BASE afterwards.
#
# Site CI runs against the checked-out working tree. If HEAD names a commit other
# than the checked-out one, or the working tree is dirty, the script exits 2
# instead of reporting a verdict for code it did not actually test.
#
# Gates:
#   1. Protected-path guard
#   2. Claims & guardrail linter (added lines only; this script is excluded)
#   3. Site CI via `cd site && pnpm run ci`
#      (validate:content, check:mass, check:power, typecheck, lint, build)
#
# Exits 0 if every deterministic gate passes; non-zero otherwise.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

ALLOW_DIRTY=false
positional=()
for arg in "$@"; do
  case "$arg" in
    --allow-dirty) ALLOW_DIRTY=true ;;
    *) positional+=("$arg") ;;
  esac
done
if (( ${#positional[@]} > 2 )); then
  echo "ERROR: too many arguments (usage: verify-turn.sh [--allow-dirty] [BASE [HEAD]])" >&2
  exit 2
fi
BASE="${positional[0]:-main}"
HEAD="${positional[1]:-HEAD}"
SCRIPT_PATH="automation/scripts/verify-turn.sh"

PROTECTED_RE='^\.github/|^AGENTS\.md$|pnpm-lock\.yaml$|package-lock\.json$|yarn\.lock$|(^|/)\.env(\.|$)'
CLAIM_RE='2027 launch|launch in 2027|LOI signed|signed LOI|NASA partner|NASA affiliation|samples received|sk_live_|pk_live_'

blocking_issues=()
physics_or_claim_violations=()

die_ref() {
  echo "ERROR: unknown git ref: $1" >&2
  exit 2
}

git rev-parse --verify "$BASE" >/dev/null 2>&1 || die_ref "$BASE"
git rev-parse --verify "$HEAD" >/dev/null 2>&1 || die_ref "$HEAD"

BASE_SHA="$(git rev-parse "$BASE")"
HEAD_SHA="$(git rev-parse "$HEAD")"
# "HEAD^{commit}" is the checked-out commit; the bare name avoids clashing with the $HEAD argument.
CHECKED_OUT_SHA="$(git rev-parse 'HEAD^{commit}')"

if ! MERGE_BASE="$(git merge-base "$BASE_SHA" "$HEAD_SHA")"; then
  echo "ERROR: no merge-base between $BASE and $HEAD (unrelated histories?)" >&2
  exit 2
fi

if [[ "$HEAD_SHA" != "$CHECKED_OUT_SHA" ]]; then
  echo "ERROR: requested head $HEAD ($HEAD_SHA) is not the checked-out commit ($CHECKED_OUT_SHA)." >&2
  echo "Site CI runs on the working tree, so check out $HEAD first (e.g. git checkout $HEAD) and re-run." >&2
  exit 2
fi

DIRTY_NOTE=""
if [[ -n "$(git status --porcelain)" ]]; then
  if [[ "$ALLOW_DIRTY" == "true" ]]; then
    echo "WARNING: working tree has uncommitted changes; site CI will include them (--allow-dirty)." >&2
    DIRTY_NOTE=" Working tree was dirty; CI included uncommitted changes."
  else
    echo "ERROR: working tree has uncommitted changes, so site CI would not test commit $HEAD_SHA exactly." >&2
    echo "Commit or stash them, or re-run with --allow-dirty to verify the working tree anyway." >&2
    git status --short >&2
    exit 2
  fi
fi

echo "======== VERIFY TURN ========"
echo "Repo: $ROOT"
echo "Base: $BASE ($BASE_SHA)"
echo "Head: $HEAD ($HEAD_SHA)"
echo "Merge-base: $MERGE_BASE"
echo

echo "--- Diff stat (merge-base $MERGE_BASE..$HEAD) ---"
git diff --stat "$MERGE_BASE..$HEAD_SHA"
echo

echo "--- Protected paths ---"
protected_hits=()
while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  if printf '%s\n' "$file" | grep -Eq "$PROTECTED_RE"; then
    protected_hits+=("$file")
  fi
done < <(git diff --name-only "$MERGE_BASE..$HEAD_SHA")

if ((${#protected_hits[@]})); then
  echo "FAIL: protected path(s) changed:"
  for f in "${protected_hits[@]}"; do
    echo "  $f"
    blocking_issues+=("protected path changed: $f")
  done
else
  echo "PASS: no protected paths changed"
fi
echo

echo "--- Claim guardrails ---"
claim_hits=()
current_file=""
while IFS= read -r line; do
  if [[ "$line" == "diff --git "* ]]; then
    current_file=""
    continue
  fi
  if [[ "$line" == +++* ]]; then
    current_file="${line#+++ b/}"
    if [[ "$current_file" == "/dev/null" ]]; then
      current_file=""
    fi
    continue
  fi
  # Added lines only (skip file headers)
  if [[ "$line" == +* && "$line" != +++* ]]; then
    content="${line:1}"
    if printf '%s\n' "$content" | grep -Eiq -- "$CLAIM_RE"; then
      loc="${current_file:-unknown}"
      claim_hits+=("$loc: $content")
    fi
  fi
done < <(git diff "$MERGE_BASE..$HEAD_SHA" -- . ":!${SCRIPT_PATH}")

if ((${#claim_hits[@]})); then
  echo "FAIL: banned claim / secret drift in added lines:"
  for hit in "${claim_hits[@]}"; do
    echo "  $hit"
    physics_or_claim_violations+=("$hit")
  done
else
  echo "PASS: no banned claim language or live Stripe keys in added lines"
fi
echo

echo "--- Site CI (cd site && pnpm run ci) ---"
# `pnpm ci` is a reserved pnpm command and is not implemented in pnpm 9.
# Run the package.json "ci" script from site/ so Corepack honors
# site/package.json "packageManager": "pnpm@9.0.0".
# (`pnpm --dir site` from the repo root can pick a different pnpm.)
ci_log="$(mktemp)"
set +e
( cd "$ROOT/site" && pnpm run ci ) >"$ci_log" 2>&1
ci_status=$?
set -e
if [[ $ci_status -eq 0 ]]; then
  echo "PASS: site CI gate succeeded"
  tail -n 8 "$ci_log" | sed 's/^/  /'
else
  echo "FAIL: site CI gate exited $ci_status"
  tail -n 60 "$ci_log" | sed 's/^/  /'
  blocking_issues+=("site CI gate failed (exit $ci_status)")
  physics_or_claim_violations+=("cd site && pnpm run ci exited $ci_status")
fi
rm -f "$ci_log"
echo

if ((${#blocking_issues[@]})) || ((${#physics_or_claim_violations[@]})); then
  approved=false
  review_summary="Deterministic gates failed. See blocking_issues and physics_or_claim_violations."
else
  approved=true
  review_summary="All deterministic gates passed (protected paths, claim guardrails, site CI).$DIRTY_NOTE"
fi

echo "======= VERDICT ======="
if [[ "$approved" == "true" ]]; then
  echo "Result: APPROVED"
else
  echo "Result: REJECTED"
fi
echo "Summary: $review_summary"
echo

verdict_dir="$(mktemp -d)"
if ((${#blocking_issues[@]})); then
  printf '%s\n' "${blocking_issues[@]}" >"$verdict_dir/blocking.txt"
else
  : >"$verdict_dir/blocking.txt"
fi
if ((${#physics_or_claim_violations[@]})); then
  printf '%s\n' "${physics_or_claim_violations[@]}" >"$verdict_dir/violations.txt"
else
  : >"$verdict_dir/violations.txt"
fi

python3 - "$approved" "$review_summary" "$verdict_dir" <<'PY'
import json, sys
from pathlib import Path

approved = sys.argv[1] == "true"
review_summary = sys.argv[2]
base = Path(sys.argv[3])

def lines(path: Path):
    text = path.read_text()
    if not text.strip():
        return []
    return [ln for ln in text.splitlines() if ln != ""]

print(json.dumps({
    "approved": approved,
    "blocking_issues": lines(base / "blocking.txt"),
    "physics_or_claim_violations": lines(base / "violations.txt"),
    "review_summary": review_summary,
}, indent=2, ensure_ascii=False))
PY
rm -rf "$verdict_dir"

if [[ "$approved" == "true" ]]; then
  exit 0
fi
exit 1
