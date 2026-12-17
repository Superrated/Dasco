# Handoff for the next chat (2026-12-17 19:00, beta v1.911, no app change since)

Read first: CLAUDE.md, this file, `docs/music-guide.md` (the musical design document: hook rules, per-world peak
targets in 6.6), `docs/note-system-check-2026-12-17.md`, `docs/card-upgrade-stage1b.md`.

## Wim's order (2026-12-17 evening, his words)

- "Drop the hooks then. Rewrite all patterns. Use corpus reference and our musical design document."
- **No new note language.** "We did a check using corpus reference and music theory and deemed it not necessary."
  Do not build a scale-step reader, landing marks or a v2 hook reader. Do not re-propose it.
- A piano under a string pad is a sound he wants to keep: the piano family is not parked for crowding.
- Standing from earlier today: hook 3 dB down and on the grid, the hook keeps its echoes, no blanket "strings under
  the hook", compatibility by the card, old saved grooves need not keep playing (cards may be renumbered or
  removed), no more ear pairs on #18.

## The job: rewrite every hook pattern, in today's card format

Cards stay as they are in `data/hooks.json`: `[step, chord-tone number, length, flags, scale-step offset]`. The
offset (`sd`) is how a pattern walks through the key between chord tones; only 22 of 1,483 notes use it today.

1. **Drop** LONG NOTE, FRENCH STAIRS, SPACE THEME (they pair clean with almost no strings card). Assumption, Wim did
   not name them: if he meant more, he will say.
2. **Rewrite the patterns** of every written hook card (melody, riff, call, line, chop first; then stab and piano;
   arps follow the chord by design, check with Wim's ear before touching them). Keep name, role, sounds.
   What the references say:
   - records' instrument leads (n=41): step 43%, leap of a fourth or more 15%, repeat 19%; 31% of weak-beat
     non-chord notes pass or neighbour by step; they stay in the key at chord changes. Dasco today: step 15%,
     leap 43%. As written, the cards step 7%, move by thirds 41%, leap 34%;
   - `docs/music-guide.md`: 1-bar call + answer, an arch, the motif repeating, 1-2 of 8 bars breathing, one twist,
     room for a vocal;
   - NOT from the corpus: hook density, rests, grid, timing, velocity (HANDOFF "Standing rules"). Wim wants busy
     arps and piano hooks. The corpus itself is not in the repo; its numbers are in `tools/lab/refs.json` and docs.
3. **Fix the `stay` bug** (RIFF `stay` cards follow the chord: `followPitch` 'home', 00-core.js; `hookPitchOf`
   50-sequencer.js) only if the rewritten riffs need it; it is a sound change with its own flag.
4. **Measure**: scorecard before/after (the ruler), then the lab: step/leap/repeat per card
   (`tools/lab/sidequest/`), the matrix rows again (`tools/lab/matrix.mjs`), new `avoid` lists
   (`tools/cards/`, rebuild `pair-matrix.json`). The dealer reading `avoid` is a separate, later step.
5. A/B flag with the old patterns reachable, TODAY items, quickcheck, bump, push to beta, short note to Wim. Say
   plainly it is notes-only until he has heard it.

Size: about 70 written cards. Do it in batches by role if one chat is not enough; each batch ends on beta.

## From stage 2 (still useful)

- `data/v2/strings.json`: 12 roles and the relation to the hook per strings card (`tones` is declared, not verified).
- `data/v2/hooks.json`: `follow`, role, voice, busy, held and the measured `avoid` list per hook. Its scale-step
  `notes` are a reading aid only.
- Role and register rules barely help pairing (21% -> 17-19%); the measured avoid list halves it (22% -> 10%).

## Working rules

- Wim's ear reacts to sound, balance and timing more than to note fixes. Say so when a step is notes-only.
- Don't call an observation a mechanism. Check the code first. Don't present the plan's wording as Wim's decision.
- Ask before long test runs in chat; keep messages short, he reads on his phone.
