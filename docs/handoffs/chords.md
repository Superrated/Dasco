# Lane handoff: chord qualities per Sound World (opened 2026-12-17 evening)

Read first: CLAUDE.md, `docs/HANDOFF.md` "Now", `docs/premise-faults.md` (#2: the 7th + 9th on every chord),
`docs/music-guide.md` (per-world harmony), `docs/todo/chords-layer-todo.md`. Runs beside the hook rewrite
(`work/hook-rewrite`, `docs/handoff-next-chat.md`): do not touch `data/hooks.json` or the hook dealer.

**Wim's decision (2026-12-17):** chord qualities reflect the Sound Worlds, not always a 7th + 9th. Set per world, not
per song pack. Palettes: LIVE jazzy 7ths, ITALO triads with a major V, HOUSE m7/m9 stabs. Each A/B'd against today's
7th + 9th chords. BOOGIE is parked.

What exists: `TRIAD_TEST` (42-voices.js, 52-arranger.js `triadMap`; TODAY kind `triad`) plays keys and guitar chords
as plain triads everywhere. It is a blunt test, not a per-world palette.

The job:
1. Find where a chord's quality and colour are chosen (`chordColour`, `CH[..].t`, `colourIntervals`,
   24-generators.js / 00-core.js) and what each world gets today. Check the code; don't assume.
2. One palette per world behind one flag (old = today's chords). Every part that reads chord tones (keys, guitar,
   hook `chordTone`, strings, bass colour notes, `legal()` on the chord track) must read the same palette.
3. Measure on fresh deals in the lab (`tools/lab/deal.mjs --pre`, `look.py --vs`): tritones and close rubs per world.
   The scorecard on the 20 frozen grooves before/after.
4. TODAY items on SAVED grooves (`grv`), one per world: seeded deals will re-deal when the hook rewrite lands.
5. Own branch `work/chord-palettes`, then beta. Say plainly this one is notes AND sound: Wim can hear chord colour.

## Step 1 and 3 done (2026-12-18, branch `work/chord-palettes`, nothing built yet, no sound change)

What the code does today (checked):
- A band-wide colour already exists (v1.737): the keys card deals `col` (`chordColour()`, 00-core.js), weighted by world
  in 46a-cards.js (`wcol`). Keys voicings, guitar shapes, the strings' chords and the hook's chord-tone index read it.
- `applyScale` still builds every degree as a 7th chord (`t`) plus a 9th (`v`), and the chord track's `spelled` set
  (`chtrackEntry`, 50f-chordtrack.js) is always `t` + `v`, whatever the colour: for `legal()` the 7th and 9th are
  chord notes in a triad groove too.

Lab, 480 fresh deals (`tools/lab/chordlook.py`, seed0 20000, walk step fixed):
- Colour as dealt: the 9th colour leads in every world (live 38%, boogie 46%, italo 34%, house 43%); triads: live 21%,
  italo 15%, boogie 10%, house 2%. Not what the `wcol` weights say for LIVE (triad 0.30, nine 0.18): cause not found.
- In a triad groove keys and guitar follow (7ths 3% and 1% of their notes, against 24-25%); strings (15%), hook (9%)
  and bass (9%) play the 7th as often as in any other groove.
- Cross-layer tritones: 65% sit under dominant-quality chords (29% of pairs, rate 6.6%), 14% under m7b5 (rate 10.8%);
  m7 / maj7 chords run 0.9-1.0%. Triad grooves: 1.9% of pairs against 3.0% in the 7th colours. Per world: boogie 3.8%
  (dominants under 37% of steps), the other three 2.7-2.8%.
- This ruler is this script's own (pairs sounding together across parts): do not compare it with the corpus numbers.
