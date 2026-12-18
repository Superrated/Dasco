#!/bin/sh
# ONE COMMAND: deal the 200 fixed seeds and print the scoreboard per world (align-to-corpus plan, stage 0).
#
#   sh tools/lab/board.sh                                   deal 200 seeds from 50000, print the board
#   sh tools/lab/board.sh --save /tmp/before.json           ... and keep the numbers
#   sh tools/lab/board.sh --pre='STAGEA_OLD=true' --vs /tmp/before.json     the same seeds under a flag, then what moved
#   sh tools/lab/board.sh --world=italo --top=20            one world, a longer worst list
#
# Needs the 8-bar record sections from the PRIVATE corpus repo: DASCO_RECORDS=path/to/sections8.json
# (default ../dascopriv/sections/sections8.json, next to this checkout). --pre / --n / --seed0 go to deal.mjs,
# everything else to scoreboard.py. The deal is deterministic per seed, so run it on both sides of a change.
set -e
cd "$(dirname "$0")/../.."
REC="${DASCO_RECORDS:-../dascopriv/sections/sections8.json}"
[ -f "$REC" ] || { echo "records not found: $REC (set DASCO_RECORDS to the private repo's sections/sections8.json)" >&2; exit 1; }
DEALARGS="--n=200 --seed0=50000"; BOARDARGS=""
for a in "$@"; do
  case "$a" in
    --pre=*|--n=*|--seed0=*) DEALARGS="$DEALARGS $a" ;;
    *) BOARDARGS="$BOARDARGS $a" ;;
  esac
done
OUT="$(mktemp -t dasco-deal-XXXXXX.json)"
node tools/lab/deal.mjs $DEALARGS > "$OUT" 2>/dev/null
python3 tools/lab/scoreboard.py "$OUT" "$REC" $BOARDARGS
rm -f "$OUT"
