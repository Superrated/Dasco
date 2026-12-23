#!/bin/sh
# One command before a push: build, the tests for what you changed, the core guards, and the note scorecard
# compared with the baseline. Low CPU priority so it can run beside other work.
#   sh tools/quickcheck.sh            (everything; the scorecard is the Node one now, ~15 s)
#   sh tools/quickcheck.sh fast       (skip the scorecard)
#   sh tools/quickcheck.sh push       (every push to main or beta, Wim 2026-12-19 "speed up test runs": Node harness + Node scorecard only,
#                                      ~1 min; the Chrome tests run on GitHub on every push, ~4 min. Do NOT run --core here too.
#                                      Read them after pushing: sh tools/ci.sh wait)
cd "$(dirname "$0")/.." || exit 1
set -e
nice -n 10 python3 build.py >/dev/null
echo "== Node harness (whole-app deal + plan, pure-logic suites; seconds)"
node tools/harness/run.mjs > /tmp/dasco-harness.log 2>&1 || true
grep -E '^FAIL' /tmp/dasco-harness.log || true
tail -1 /tmp/dasco-harness.log
if [ "$1" = "push" ] || [ "$1" = "beta" ]; then
  B=origin/$(git rev-parse --abbrev-ref HEAD)
  echo "== note scorecard, Node: this tree vs $B"
  nice -n 10 python3 tools/note-faults/scorecard.py vs "$B" | sed -n '/=== this tree/,$p'
  echo "== what the synths cost (mi-worklet.js), against $B"
  node tools/lab/worklet-cost.mjs "$B" || true
  echo "   Chrome tests: on GitHub after the push (sh tools/ci.sh)"
  exit 0
fi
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
  echo "== note scorecard, Node: this tree vs $TEST_BASE (a change of 1 point or more is real; ~15 s)"
  nice -n 10 python3 tools/note-faults/scorecard.py vs "$TEST_BASE" | sed -n '/=== this tree/,$p'
  echo "   (one flag's A/B: python3 tools/note-faults/scorecard.py ab 'FLAG_OLD=true'; Chrome: scorecard.py run, for a main publish)"
fi
