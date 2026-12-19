# Lane handoff: the chords layer, batch 2 (opened 2026-12-19 evening)

Read first: CLAUDE.md, `docs/HANDOFF.md` "Now", `docs/todo/chords-layer-todo.md`, `docs/packages/package-d-progression-chords.md`
("Batch 2 — Keys alignment", the stabs study numbers), `docs/engine-map.md` for stage D/E. Work on `beta` (or a
`work/chords-b2` branch, then beta); every sound change behind a flag, reset by `tnResetAB()`, with TODAY items on fresh
grooves in the same commit (CLAUDE.md rules).

**Wim's decision (2026-12-19, 18:55):** "1. 2. 3. 4 5 yes go ahead. Beware of processing power though. 6: park that for
the song mode." The seven gaps were the chords layer against chord parts on records:

1. **Single-note comping** (records ~36% of keys groups are 1-2 notes, Dasco ~3%; arp worlds 54-70% on records).
2. **Anchor the bar** (a chord on step 0 in ~62% of record bars, Dasco ~14%; quarter-grid 42% vs 24%; odd-16ths 25% vs 52%).
3. **Density** (records median ~4 keys groups a bar, Dasco 2).
4. **Two instruments together**: a quieter bed sound under the stabs (piano / Rhodes stabs over a string or organ pad,
   clav + Rhodes).
5. **Playing feel**: Rhodes bark (brighter, grittier when hit hard), piano sustain pedal (chords ringing into each other).
6. PARKED for song mode (`docs/todo/song-mode-todo.md`): the chords open up / thin out per section.
7. Not chosen: bigger harmony moves (Package D Batch 1c).

The 1-3 numbers are from the 2026-12-12 stabs study (50 grooves). Dasco has moved since (glue v1.958: keys sounding
31 -> 55 %; lock pass v1.960; keys above the guitar v1.951; eight bars v1.925): **re-measure before building.**

## Stages (one fresh chat per stage, Wim's usage rule)

**A. Step 0, measure (no sound change).** Package D's Batch 2 step 0, on today's tree: KEYS_LIB as written vs dealt card
patterns vs as played (Node lab, `tools/lab/deal.mjs` / `notes.mjs`, 200 fresh deals per world, same group classes as the
stabs study: group size, step-0 share, quarter-grid share, odd-16th share, groups/bar). Find where hits and the step-0
anchor are lost: library, deal, or the play path (suspects: lead avoidance, the talk map / ANSWER floor rules, the lock
pass, `bedStep`, phrase-end ownership). Write the finding with numbers here before any fix.

**B. Fixes for 1-3**, where stage A says (dealer / card content / play path), general rules per world, not per-card
curation. Flags e.g. `KONE_OFF` (single-note comping), `KANCHOR_OFF` (bar anchor), `KDENS_OFF`. Lab numbers before/after
per world, scorecard `ab` per flag, TODAY items: single-note comping in one arp world (ITALO) and one stab world (LIVE),
anchor + density in one item each.

**C. The bed (4).** A second, quieter chords voice under the stabs: held chord tones (a pad / organ / strings bed) on the
chords' own bus. **Processing power is the constraint (Wim):** reuse voices that exist and are idle where possible (the
v1.953 seats reused the strings' voices when they never sound together; check whether the answer/strings layer is busy),
cap the bed's voices (e.g. 3 notes, one held chord per chord change, no per-16th retriggers), measure with the headless
perf test (RICH line, everything playing) before/after and keep the cost under a stated budget (e.g. +5 % of the RICH
render time; report the number). Off by default per card first; TODAY item in two worlds.

**D. Playing feel (5).** Rhodes bark: velocity opens the voice's own drive / brightness (a per-note parameter, no new
node per note). Piano pedal: a held chord rings into the next instead of stopping at its gate (gate lengthened to the
next chord when the card's feel is legato; no extra voices beyond the polyphony cap). Same perf check. TODAY items.

## State

- 2026-12-19: lane opened, nothing built. Next: stage A.
