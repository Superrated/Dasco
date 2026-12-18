#!/bin/sh
# One command before a push: build, the tests for what you changed, the core guards, and the note scorecard
# compared with the baseline. Low CPU priority so it can run beside other work.
#   sh tools/quickcheck.sh            (everything, ~4 min)
#   sh tools/quickcheck.sh fast       (skip the scorecard)
cd "$(dirname "$0")/.." || exit 1
set -e
nice -n 10 python3 build.py >/dev/null
echo "== Node harness (whole-app deal + plan, pure-logic suites; seconds)"
node tools/harness/run.mjs | tail -1
echo "== tests for what you changed"
# --changed compares with origin/main by default. On beta (far ahead of main) that picks ~117 tests (~13 min), so
# when TEST_BASE is not set, compare with whichever of origin/main and origin/beta HEAD is fewer commits ahead of.
if [ -z "$TEST_BASE" ]; then
  TEST_BASE=origin/main
  if git rev-parse -q --verify origin/beta >/dev/null 2>&1; then
    nm=$(git rev-list --count origin/main..HEAD 2>/dev/null || echo 999999)
    nb=$(git rev-list --count origin/beta..HEAD 2>/dev/null || echo 999999)
    [ "$nb" -lt "$nm" ] && TEST_BASE=origin/beta
  fi
  export TEST_BASE
fi
echo "   (changes counted against $TEST_BASE; set TEST_BASE to choose)"
nice -n 10 python3 tests/run.py --changed | grep -E "^--changed|FAIL|passed"
echo "== core guards"
nice -n 10 python3 tests/run.py --core | grep -E "FAIL|passed"
if [ "$1" != "fast" ]; then
  echo "== note scorecard vs baseline (a change of 1 point or more is real)"
  nice -n 10 python3 tools/note-faults/scorecard.py run /tmp/quickcheck-score.json >/dev/null
  python3 tools/note-faults/scorecard.py compare tools/note-faults/baseline-v1.857.json /tmp/quickcheck-score.json
fi
