# Lane: SCALE DEAL (2026-12-20, decided by Wim)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/scale-deal-research-2026-12-20.md` (the why, the numbers, the decisions),
this file. Code: `styleDealKeyScale` / `STYLE_SCALES` (46a-cards.js, the STYLE card deals key + scale), `vibePick` and
`VIBES` (46a-cards.js, the progression deal), `applyScale` (00-core.js, the degree -> chord build), `WORLD_SCALES`
(46-cards-data.js, old KEY step) and the flat draw in `newLoop` (46e).

## NEXT CHAT STARTS HERE

**Stage 1 — the progression guard (fault fix), first.** Today 1 dealt groove in 6 loops a half-diminished chord because
the minor-home progression cards are rebuilt in dorian / ionian / mixolydian (dorian 35 % of its grooves: BOOGIE 25/73,
ITALO 14/37, HOUSE 11/32; ionian 9/69; mixolydian 4/59; 400-groove harness deal, script in the research doc's method).
- `vibePick`: a card is not dealt where any slot chord (index != 18, the deliberate iiø turnaround) is `m7♭5` in the
  dealt scale. Flag `PROGDIM_OLD` (reset by `tnResetAB()`).
- Check the other progression entry points read the same guard (chord cards on the CHORDS step `dealPass('keys')`, REVIEW,
  sheets, song packs' own progressions).
- Measure: the ø-loop count -> 0; `scorecard.py ab 'PROGDIM_OLD=true'`; 200 deals per world (`tools/lab/deal.mjs`).
- TODAY: fresh dorian grooves whose card held a ø chord, old card vs the guard's pick in the same scale (`pick_fresh.py`).
- Beta, version bump, `TODAY_FRESH_USED`, hook / chords todo lists.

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
