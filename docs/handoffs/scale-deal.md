# Lane: SCALE DEAL (2026-12-20, decided by Wim)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/scale-deal-research-2026-12-20.md` (the why, the numbers, the decisions),
this file. Code: `styleDealKeyScale` / `STYLE_SCALES` (46a-cards.js, the STYLE card deals key + scale), `vibePick` and
`VIBES` (46a-cards.js, the progression deal), `applyScale` (00-core.js, the degree -> chord build), `WORLD_SCALES`
(46-cards-data.js, old KEY step) and the flat draw in `newLoop` (46e).

## NEXT CHAT STARTS HERE (next: stage 2)

**Stage 1 — the progression guard: DONE, beta v2.001 (2026-12-20).** `progDim` / `PROGDIM_OLD` (46a-cards.js): vibePick
and the memory chord cards (47-groove.js stepInsert, drawn then filtered) skip a card whose slot chord other than CH[18] is
half-diminished in the dealt scale. 400 harness deals on beta: 81 -> 0 (HOUSE dorian 26/43 with the new house cards, LIVE
ionian 19/66, BOOGIE dorian 21/61, ITALO dorian 13/27); scorecard unchanged; tritones between layers 1.57 -> 1.16 per 100
pairs (main's code, 200 deals). TODAY `progdim-f111-french`, `progdim-f114-french`, `progdim-f112-live` (kind progdim,
fresh f105..f128 dealt with PROGDIM_OLD). Seeded older items deal with PROGDIM_OLD. Not guarded: a scale pill tapped after
the chords were picked (the user's choice). Waits for Wim's ear; the guard stays on.
Follow-up v2.003: a strings note with a negative scale index sounded NaN (`hsPitchRaw` read SCALE[-1]; fixed, scorecard
unchanged); `keys_resolution_pass_verdicts` and `arranger_articulation_marks` deal with PROGDIM_OLD (their seeded pools
held the faults the guard removes). Note for other lanes: fresh f105..f128 were dealt with PROGDIM_OLD (the v2.002 SYNTH ARP
items took f107 and f110 from it; `answer_step_deal_and_items` fails on that commit, not on this lane's).

**Stage 2 — the weights + major-home progressions.**
- One table replaces `STYLE_SCALES` (two scales) and `WORLD_SCALES` and the `newLoop` flat draw:
  LIVE ionian 35 mixolydian 25 dorian 20 aeolian 20; BOOGIE 15 / 25 / 30 / 30; ITALO 10 / 5 / 15 / 70; HOUSE 25 / 5 / 30 / 40.
  Harmonic minor and phrygian never dealt (buttons stay). Keys unchanged (`STYLE_KEYS`). Flag `SCALEW_OLD`.
- 6-8 progression cards written from a major home (I–IV, I–bVII–IV, Imaj7–IVmaj7, I–vi–IV–V, I–vi–ii–V for HOUSE filter,
  ii–V–I), appended to `VIBES` (saved grooves keep their indices), tagged into the worlds' `vibes` lists, dealt only in
  ionian / mixolydian (the guard from stage 1 decides where each lives). Check how degree indices map in a major scale
  (`applyScale`: CH[0..5] = degrees 1, 3, 4, 5, 6, 7) before writing a card.
- TODAY: a scale deal changes the whole groove, so whole-groove items per world (new deal vs today's), said so in the
  commit message; the major-home cards as their own items.

**Stage 3 — the lab's portability test follows the deal** (`tools/hookgen/plan.mjs` / `filter.py`): scales weighted by
the table (a small share for the buttons), gate on the weighted mean of the filled notes, the worst context only as an
outlier check (library p90), 4 grooves per scale. Then re-rank HOOK GRAMMAR and batch 3 (`docs/handoffs/hook-grammar.md`).
