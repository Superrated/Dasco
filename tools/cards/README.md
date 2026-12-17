# Card format v2 tools (card upgrade stage 2)

The format: `docs/card-format-v2.md`. Nothing here is read by the app.

    node tools/cards/convert.mjs            # data/hooks.json + declare.json + pair-matrix.json -> data/v2/*.json
    node tools/cards/convert.mjs --check    # exit 1 when data/v2 is stale
    node tools/cards/roundtrip.mjs --n=120  # how many notes keep their pitch when read as steps of the key (~1 min)

- `declare.json`: hand declarations. `strings` = role / rel / tones / held per strings style (every style in
  `STR_STYLES` must be there). `hooks` = overrides per hook name (`follow`, `role`, `park`).
- `pair-matrix.json`: hook x strings per Sound World (rounded): `hooks` = note trouble, `ontop` and `busy` = timing
  (`tools/lab/pairtime.py`). The source of the `avoid` lists. Rebuild after hook or strings cards change (about 3
  minutes on two cores):

      for w in italo french live; do node tools/lab/matrix.mjs --mode=pair --seeds=1 --world=$w | python3 tools/lab/pairtime.py > /tmp/pair_$w.jsonl; done
      python3 tools/cards/build-matrix.py "beta vX.YYY" /tmp/pair_french.jsonl /tmp/pair_italo.jsonl /tmp/pair_live.jsonl
      node tools/cards/convert.mjs
      python3 tools/cards/avoid-to-app.py      # the lists onto the app's hook cards (data/hooks.json `av`)

- Thresholds in `convert.mjs`: `AVOID_OVER` (10, notes), `ONTOP_OVER` (10, timing) and `KEEP` (12 strings cards per hook at
  least). `avoid_t` on a hook = the strings cards avoided for the timing alone.
