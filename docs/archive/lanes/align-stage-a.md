**DONE 2026-12-18 (beta v1.921). Results: `docs/listening/scoreboard-2026-12-18-stage-a.md`. Next: `docs/archive/lanes/align-stage-b.md` (Wim: B before C).**

# Handoff: align-to-corpus, STAGE A (phrase ends). Start a fresh chat from this file.

Suggested model: Fable (many mechanisms fire together at phrase ends). Branch: `beta` (tip 22e59e0 or later); work on a
branch off it, flag `PHRASE_OWN_OLD` (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage A + decisions), `docs/listening/scoreboard-2026-12-18-baseline.md`,
`docs/HANDOFF.md`, CLAUDE.md rules (scorecard on the 20 frozen grooves, TODAY items, quickcheck, `docs/todo/` update).

**Decided (Wim, whiteboard):** one owner per phrase end, in every world; all four worlds together; HOUSE is not steered on the
records (use `docs/music-guide.md` 6.6 / `docs/corpus-genre.md` for house); bass-on-kick etc. follow the records after a theory check
(not this stage).

**The job:** at the end of bars 4 and 8 per groove ONE part gets the fill/turn (the drummer by default), every other part plays its
usual bar. Stop these firing together: strings' phrase-end figures, keys' lift, bass turnaround, guitar ring, snare pickups.
**Targets (per world from `tools/lab/bands_world.json`):** `end_owners` ~1 (now 3.4-4.2, records 0.4-0.7), `dev_b4`/`dev_b8` ~60%
(now 92%), `drum_fill` 1.1-1.3x (now 1.7-1.8x), `sn_last16` ~2% (now 13-16%), `str_b4`/`str_b8` 13-15% (now 22-27%), `dev_at_turn` ~32.

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` on beta BEFORE any change; after, `sh tools/lab/board.sh --pre='PHRASE_OWN_OLD=false' --vs /tmp/before.json`
(set the flag polarity as you build it). Needs `DASCO_RECORDS` = the private repo's `sections/sections8.json` (clone `Superrated/Dascopriv`;
it is `../dascopriv/sections/sections8.json` next to the checkout). Compare Node with Node. Check no other measure gets worse by 0.3+.
Also the 20-groove scorecard (`tools/note-faults/scorecard.py`) before and after. Add 3-5 TODAY items on saved grooves.

**Known:** quickcheck on beta has 3 failing tests that predate this work (`magic_button_varies_written_notes`, `hunt_fix_retired_sheet_items`,
`hunt_fix_editor_copy_identity`). The viewer (`tools/lab/viewer/build.py OUT --dealt D --records R`) shows per-world bands.
