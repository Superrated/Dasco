# Card format v2 tools (card upgrade stage 2)

The format: `docs/card-format-v2.md`. Nothing here is read by the app.

    node tools/cards/convert.mjs            # data/hooks.json + declare.json + pair-matrix.json -> data/v2/*.json
    node tools/cards/convert.mjs --check    # exit 1 when data/v2 is stale
    node tools/cards/roundtrip.mjs --n=120  # how many notes keep their pitch when read as steps of the key (~1 min)

- `declare.json`: hand declarations. `strings` = role / rel / tones / held per strings style (every style in
  `STR_STYLES` must be there). `hooks` = overrides per hook name (`follow`, `role`, `park`).
- `pair-matrix.json`: hook x strings pair trouble per Sound World (rounded), the source of the `avoid` lists.
  Rebuild after hook or strings cards change (about 5 minutes on two cores):

      for w in italo french live; do node tools/lab/matrix.mjs --mode=pair --seeds=1 --world=$w | python3 tools/lab/matrix.py > /tmp/pair_$w.jsonl; done

  then per plan `m.hs_rub + m.hs_crowd`, keyed hook | strings, one row per world, into the file's shape.
- Thresholds in `convert.mjs`: `AVOID_OVER` (10) and `KEEP` (12 strings cards per hook at least).
