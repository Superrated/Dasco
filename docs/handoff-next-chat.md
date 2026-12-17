# Handoff for the next chat (2026-12-17, beta v1.906)

Read first: CLAUDE.md, docs/score-engine.md (THE plan now), docs/HANDOFF.md (lines 26-44).

## State
- `beta` v1.906; main untouched at 4bfac16. Wim decided on ONE rewrite: the score engine (docs/score-engine.md).
- Built today: bass pass (`50j`), guitar pass (`50k`), the arranger prototype (`52-arranger.js`: `arrangeScore`,
  rules Q / T / N / P, rank bass > hook > keys > strings > guitar), lab tools `tools/lab/arrange.mjs`,
  `arrange_saved.mjs`, `agree.py`, and the audible A/B: TODAY kind `arr` (`ARR_ON`, `arrPlan`, `arrAtStart`).
- TODAY on beta: 28 items; the BATCH line is tappable (next batch). Wim listens to batch 5 (`arr-*`) then batch 4.
- Fixed on the way: a saved-groove item opened from a fresh app played with most parts silent (walk step 0);
  the guitar writer scrolled on 390x844.
- Checks: harness 52/52, core 22/22. Flaky/failing without these changes: `today_listening_sheet` ("groove
  restored"), `hunt_fix_editor_copy_identity` (fresh deals in a test).

## What Wim's ear decides next
Batch 5: does the arranged side sound more like one band, and did it lose anything? `arr-notcoherent-18` is the
control (the arranger changes only 4 notes there).
- Better: rebuild the rules BY CONSTRUCTION (per-part chord view, held-note rule per card), keep the clash check
  as the safety net, add a strength dial and a positive doubling rule. Then stage 1: play from the score.
- Same or worse: the theory is incomplete; read his comments before building further.

## Known faults to fix (independent review, 2026-12-17)
- `50k-gtrpass.js:88`: a ring kept as a push two steps early is muted at s0+1, before its chord arrives.
- `50i-strpass.js:349`: `r.finals[i]` is undefined (finals lives on the plan); throws when a chord tone ends
  early on the phone engine. Never hit in the lab.
- `50-sequencer.js` ln figure: a locked guitar line note gets neither gtrGuard nor the pass.
- Accidental differences between the five passes (last sounding step, step gate 17.5 vs 1.5, "short",
  anticipation, turn window, landing radius): harmonise one at a time, as flagged sound changes.
- `beforeafter.py` should carry the between-parts numbers (`agree.py`) as a standing gate.

## Rules that bit this time
- Measure the complaint, not the mechanism: "wrong against the chord" fell all day while "parts clashing" stayed flat.
- A silent plan inside the app must pass three doors: the open sheet (REV.starting), the kit gate, the walk step.
- The first plan after a groove loads differs from later ones (cold player state): plan twice, use the second.
- A Node script must end with `process.exit(0)`; put browser debug JS in its own file, not inside a Python string.
- Re-pin the TODAY counts in tests/run.py after adding items (six places: grep `== 28` and `/28 rated`).
- No publish to main without Wim's word.
