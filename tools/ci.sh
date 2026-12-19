#!/bin/sh
# The Chrome tests of the last push, from GitHub Actions (tests.yml: core gate + full suite in 4 shards, ~8 min).
#   sh tools/ci.sh          (the newest 'tests' run on this branch: status, and the FAIL lines of a red job)
#   sh tools/ci.sh watch    (wait for it to finish)
cd "$(dirname "$0")/.." || exit 1
B=$(git rev-parse --abbrev-ref HEAD)
ID=$(gh run list -R Superrated/Dasco -b "$B" -w tests -L 1 --json databaseId -q '.[0].databaseId')
[ -z "$ID" ] && { echo "no tests run for $B"; exit 1; }
[ "$1" = "watch" ] && gh run watch "$ID" -R Superrated/Dasco --exit-status >/dev/null 2>&1
gh run view "$ID" -R Superrated/Dasco --json status,conclusion,headSha,jobs -q '"run \(.headSha[0:7]): \(if .conclusion == "" then .status else .conclusion end)", (.jobs[] | "  \(.name): \(if .conclusion == "" then .status else .conclusion end)")'
gh run view "$ID" -R Superrated/Dasco --log-failed 2>/dev/null | grep -E "FAIL|TIMEOUT" | head -20
