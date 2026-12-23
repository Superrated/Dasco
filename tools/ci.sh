#!/bin/sh
# The Chrome tests of the last push on this branch, from GitHub (tests.yml, ~4 min).
#   sh tools/ci.sh          status now, and every NEW failure (known ones are in tests/known-reds.txt)
#   sh tools/ci.sh wait     wait for the run of the commit you pushed, then the same; stops at the first new failure
cd "$(dirname "$0")/.." || exit 1
R=Superrated/Dasco
SHA=$(git rev-parse HEAD)
id() { gh api "repos/$R/actions/workflows/tests.yml/runs?head_sha=$SHA&per_page=1" -q '.workflow_runs[0].id // empty'; }
jobs() { gh api "repos/$R/actions/runs/$ID/jobs?per_page=50" -q "$1"; }
ID=$(id)
if [ "$1" = "wait" ]; then
  n=0
  while [ $n -lt 80 ]; do
    [ -z "$ID" ] && ID=$(id)
    if [ -n "$ID" ]; then
      [ "$(gh api "repos/$R/actions/runs/$ID" -q .status)" = "completed" ] && break
      [ -n "$(jobs '.jobs[]|select(.conclusion=="failure")|.name')" ] && break
    fi
    n=$((n + 1)); sleep 8
  done
fi
[ -z "$ID" ] && { echo "no tests run for ${SHA%"${SHA#???????}"} yet"; exit 1; }
gh api "repos/$R/actions/runs/$ID" -q '"run \(.head_sha[0:7]): \(.conclusion // .status), started \(.run_started_at), last change \(.updated_at)"'
jobs '.jobs[]|"  \(.name): \(.conclusion // .status)"'
for J in $(jobs '.jobs[]|select(.status=="completed")|.id'); do
  gh api "repos/$R/actions/jobs/$J/logs" 2>/dev/null | sed 's/^[^ ]* //' | grep -E '^(NEW|[0-9]+ known)'
done
