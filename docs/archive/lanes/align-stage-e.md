# Handoff: align-to-corpus, STAGE E (harmony). Start a fresh chat from this file.

Suggested model: Opus (the lane is specified and half built). Branch: `beta` (v1.928 or later); work on a branch off it,
behind flags (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage E + decisions), `docs/archive/lanes/chords.md` (the open chord-quality lane:
softened dominants, per-world palettes), `docs/listening/scoreboard-2026-12-18-stage-d.md`, `docs/HANDOFF.md`, CLAUDE.md.

**Where stage D left it:** registers are one table, `SPREAD` in `src/js/00b-spread.js` (`SPREAD_OLD` reverts,
`SPREAD_ONLY` one part). Keys 17 semitones wide with a top line, bass key note F1-E2 (the strings' lowering is built but off).
HOUSE not steered. **Wim rated everything on 2026-12-18 (`docs/listening/today-2026-12-18-v1.928-part-spread.txt`); v1.929 ships: stage C OFF
(`CARDC_OLD` true by default), the strings part of the spread OFF (`SPREAD.hstr.on: false`), bass and chords ON, the stay fix ON,
SOFT HORNS and VELVET STAB upgrades shipped.** So the board's baseline for stage E is v1.929 as it stands; save it first.
The 15 rated items still sit in TODAY_NOW: park them when stage E adds its own (edit the queue tests once).

**The job (plan, stage E):** keys and guitar play the chord's root on 18-20% of their notes (records 30%) and the flat 7th
on 12-13% (7-9%); a 7th sounds in 60% of half bars (45%); dominants under 18% (12%). Finish the open lane: softened
dominants (waiting for his ear), the world picks the chord colour, voicings that include the root more often. Stage D's
open voicing (drop 2) is the place a root can go: `spreadOpen` in `00b-spread.js`.

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` on beta BEFORE any change; after, `--vs /tmp/before.json`
(private corpus repo next to the checkout). Chord changes move saved grooves: 20-groove scorecard both sides.

**Lessons from stage D:**
- The board groups by the Sound World, `S.world` (live, boogie, italo, french); `worldId()` returns the PACK's world tag
  (cosmic, ny, ...) and differs from it in half the dealt grooves. Steer on `S.world` (`spreadWorld()`).
- A table of card homes is too coarse to decide a register on: a card moves half an octave with the key. Measure the
  card in its groove (`spreadStrHome` reads `rollNotes`).
- Events carry `inv: 0` by default, so `e.inv != null` is almost always true; test `!e.inv` for "no written inversion".
- Moving one part moves others: the keys' and the guitar's guards read what sounds. Tests that pin notes on a saved
  groove for another mechanism set `SPREAD_OLD=true` (as `tnSetup` does for every older TODAY item).
- Open from stage D, for whoever picks it up: keys and guitar centres are still 2.8 apart (records 6.5), the strings'
  range inside a groove is 13 (18), the bass is half way (39.4, records 37.8).
- The strong-beat hook clash (`no_strong_beat_clashes`) passed here on both sides of `STAY_OLD`; it did not reproduce on
  this machine. If it fails for you, the choice (sus dominant or an avoid note) goes to Wim.
- Tests, state after stage D: `today_listening_sheet` passes alone (4 of 4) and failed once inside a full quickcheck run on
  "groove restored" (a hook made from the bassline bakes its pitches when it is made, so it is sensitive to WHEN it is made);
  `hunt_fix_editor_copy_identity` (bass copy differs at bars 2, 4, 6-8) and `magic_button_varies_written_notes` (bass, hook and
  strings writers show no MAGIC / VARY button in the test's flow) still fail and are NOT stale queue tests: each needs its own look
  (the v1.927 UI pass changed the writers). The queue tests are updated to the 15-item queue.
