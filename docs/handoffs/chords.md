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
