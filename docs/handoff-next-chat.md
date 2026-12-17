# Handoff for the next chat (2026-12-17 17:30, beta v1.909, no app change on beta since)

Read first: CLAUDE.md, this file, `docs/plan-of-attack.md` (Stage 4 = the hook engine), `docs/score-engine.md`
(design + "Ideas from other software"). Wim's own words are quoted; everything else is the plan.

## Wim's decisions this chat (2026-12-17 evening)

- **No more ear pairs on groove #18** ("I don't want to hear this groove again").
- Verdict on #18 overall: "the hook and the string section clash in both timing and notes. The hook is also meh itself."
- **"I don't like the hook echo."**
- **Take the hook down 3 dB.**
- **Rejected:** "strings stay below the hook's lowest note" as a blanket rule. Not to be re-proposed.
- **Hook × strings must be compatible BY THE CARD** ("The card should be compatible then"), not repaired afterwards.
- **Upgrade the card patterns themselves**, better aligned with the corpus, together with the new note language.
- **"Disregard compatibility with previous versions. Go for it."** Saved grooves no longer have to keep playing as
  before. This lifts the standing rule "never renumber or remove library entries" and the plan's `HOOKSCALE_OLD`
  reader for old cards: ONE note system, no old path kept for saved grooves. (A/B flags for the listening test are
  still fine while Wim judges.) Update HANDOFF.md's "Standing rules" in the first push.

## Facts found this chat (correct the earlier handoff)

- **The strings never copied the hook.** No strings card derives from the hook. On #18 the strings card is HOLDS THE
  BASS (harp): it follows the bassline and happened to land on the hook's notes, same octave, about an 8th later.
  (The only deliberate double is `S.strDbl`, strings an octave above the hook, in time; 50-sequencer.js `voiceAdded`.)
- **The hook's lateness is the drummer's pocket, not a bug:** `feelMs('lead')` = drummer feel x3 (boogie 15 ms,
  disco 9, house 6, italo 0) plus per-note looseness ±(2 + HUMAN x 12) ms (`feelPass`, 50-sequencer.js). Keys sit
  later still (boogie 18 ms); strings ignore the pocket (0). Saved grooves: 3 boogie, 3 disco, 2 house, 3 italo.
- **Two hook echoes:** the ping-pong (`M.lPP`, `HOOK_ECHO` by role, 45-sounds.js) and the tape echo into the main
  echo bus (`M.leadEcho`, ERA le, plus a thrown echo every 4th bar on `hookDev === 'harm'`, and the song-mode
  `throwHook`).

## On beta since this chat (v1.910)

- **HOOK ROOM** (default ON): the hook 3 dB down (`HOOKDB_OLD`), on the grid (`HOOKGRID_OLD`: no pocket, no
  looseness; its feelRnd draw is still made). `hookRoomSet(v)` for the A/B. **The dry hook is gone (v1.911, Wim:
  "Hook doesn't play dry. That's just a bad idea")**: the hook keeps its ping-pong, tape echo and throws. Do not
  re-propose a dry hook. TODAY `hook-room-melody`
  (m238570), `hook-room-chop` (w10).
- **CARD ROOM** (default OFF, `STRROOM_OLD = true`): `src/js/47c-room.js`, see `docs/card-upgrade-stage1.md`
  "Correction". TODAY `str-room-under` (s7393), `str-room-above` (r21). A trade in the lab; Wim's ear decides.
- **The toolset Wim asked for** ("easily access the note roll info of every groove, quick fault checking, compare
  against metrics and corpuses"): `tools/lab/notes.mjs` + `tools/lab/look.py` + `refs.json`, usage in
  `tools/lab/README.md`. USE IT FIRST for any claim about a groove.

## The finding that changes the plan

The "strings repeat a hook note" count (stage 1a) flags #18 but does NOT follow Wim's stars (highest at 4★). Between
hook and strings his stars follow held semitone rubs and crowding within two semitones; across the band, tritones and
the hook being doubled (71% at 4★, 52% at ≤2★). So: cards must agree in pitch at the same moment. Register helps a
little and costs a little. Details and numbers: `docs/card-upgrade-stage1.md`.

## Next: the card upgrade (one rewrite, done once)

Stages, one per chat. Each ends with a beta push and a short note to Wim.

1. **Measure (no card changes).** 1a DONE (2026-12-17): `docs/card-upgrade-stage1.md`, `tools/lab/hookstr.py`.
   30% of dealt grooves flagged, the #18 "shadow" is the main fault, it follows the HOOK card most; the measure
   flags #18 and #1 (Wim: not coherent) and passes #10 (still good). Baseline, register and the stars check are done (stage1 doc, "Correction"). Still to do in stage 1:
   corpus fit per card, the portability test. In the groove lab (`tools/lab/`, Node fast lane):
   - every hook card x every strings card, across scales and the dealer's progressions per world: same pitch in
     the same octave within an 8th but not together (the #18 fault), semitone/minor-9th rubs, register overlap;
   - each card's pattern against the corpus where the corpus is trustworthy: bass, chords, arrangement. NOT hook
     density/rests/grid (63% of corpus leads are guesses, HANDOFF "Standing rules"); check whether corpus strings
     are reliable before using them as targets;
   - the portability test (plan-of-attack 1.3): every hook card in every scale x progression.
   Output: a ranked report of which cards cause the trouble, and whether a few declarations fix most of it.
   **DONE 2026-12-17 (v1.911): `docs/card-upgrade-stage1b.md`** (card matrix: the hook card is the lever; parking 10
   hooks takes pairs in trouble 19% -> 11%; harmonic minor is the hard scale) and the note-system check
   `docs/note-system-check-2026-12-17.md` (only part of the new note system is needed: scale-step card content + one
   `follow: chord | key` per card; the RIFF `stay` bug). Next chat = stage 2.
2. **The card format, v2** (data, not code): for hook and strings cards
   - **note language**: hooks as scale melodies (pitch = scale step; landing marks on strong beats fit the chord by
     one shared rule; pin = pedal), with a `chord` mode kept for stabs, arps, CHORD TOP; strings by chord role
     (root / 3rd / top note / pedal);
   - **role** (pad, held top note, offbeat stabs, pizzicato, phrase-end runs, counter-line, melody, riff, ...),
     **range**, and **relation to the hook** (under / in its gaps / with it / doubles it);
   - the dealer pairs only declared-compatible cards (rules by construction; the clash check stays a safety net).
3. **Prove on 6-8 hook cards** (Wim's favourites plus some of the weakest) behind a flag, then Wim listens in beta.
4. **Convert the rest**, patterns re-aligned with the corpus where it is trustworthy; park the weakest cards.
5. Then the hook keypad counting from the key (plan-of-attack 4.6), hooks from the bassline in four types (4.5).

## Working rules that bit this chat

- Wim's ear reacts to sound, balance and timing far more than to single-note fixes. Say so when a step is notes-only.
- Don't call an observation a mechanism (the "strings copy the hook" error). Check the code first.
- Ask before long test runs in chat (he stopped a quickcheck run); keep messages short, he reads on his phone.
