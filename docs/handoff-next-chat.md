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

## State (2026-12-17 19:35): batch 1 is on branch `work/hook-rewrite`, NOT on beta

Read that branch's commit message first. Eight melody cards are rewritten by hand (`tools/cards/rewrite.py`:
VOCAL HOOK, FUNKY MELODY, OPEN WINDOW, HALF LIGHT, SAMPLED SOUL, ANTICIPATE, HORN LINE, EASY DOES IT), old pattern
in `ev0` behind `HOOKPAT_OLD` / `hookPatSet`, two TODAY items on saved grooves, three hooks in `HOOK_REST`.

**The blocker: the dealer scores hook cards by their notes.** Rewriting 8 cards makes it pick another hook in 202 of
300 seeded deals. So every seeded TODAY item and every seeded test re-deals: quickcheck `--changed` 74/87, `--core`
20/22 (the five TODAY queue pins plus sgt_hints_point_at_real_buttons, perf_layer_accents,
sustain_match_deals_sustaining_sounds, ceiling_shifts_the_whole_line_not_the_top_notes, arranger_articulation_marks,
all green on beta). Wim's open TODAY items that deal by seed would play other grooves.

**Wim decided (2026-12-17): land ONCE.** Rewrite every card on `work/hook-rewrite`, then one landing on beta, so
the sheet re-deals a single time. Before landing: re-pin the tests, move the seeded TODAY items Wim still wants to
rate onto saved grooves (`grv`), scorecard, bump. Next on the branch: the 31 remaining melodic cards (print them bar
by bar, write one pitch per note in `rewrite.py`), then stabs and piano; arps after Wim has heard the rest.
**Batch 2 done (19:40):** 31 melodic cards are rewritten on the branch (`rewrite.py` lists them and the cards left
as written on purpose). As written: step 8% -> 58%, fourth or more 25% -> 7%.
**Finding that sets the order of what is left:** the written melodic cards are only about a quarter to a third of
what the dealer deals. Of 360 dealt grooves: hooks GROWN from the bass 39% of deals (as played: step 12%, leap 47%),
piano / stab 23% (step 15, leap 60), rewritten melodic 23% (step 40, leap 25), melodic left as written 9%, arps 6%.
So the next step with the most effect is the GROWN generator (code, not cards: Wim wanted those hooks more melodic),
then stabs and piano. Ask Wim whether the generator belongs to this rewrite before touching it.
**Grown hooks done on the branch (19:55, Wim: yes, they belong to the rewrite):** `GROWN_G2` + `GROWN_OLD`
(47b-hookfit.js). The generator's own lines: step 12% -> 49%, leap 28% -> 14%, repeat 47% -> 24%. Arp flavours
untouched. Still open: a TODAY item that regrows with a fixed seed on both sides; how often grown hooks are dealt is
unchanged (one grown card in every hook deal, 47-groove.js ~1656; Wim offered "or change how much they are dealt"
as the alternative, and said earlier "a bit less often": ask him once he has heard the new lines).
**Stab and piano done (20:05):** only the single-note answers in HOUSE PIANO and GOSPEL PUSH changed; chord hits
and stabs stay (reasons in `rewrite.py`). The "piano / stab leap 60%" above is an artefact (one chord's notes
counted as moves): do not chase it.
**The rewrite is written. Left = the landing:** (1) re-pin the tests that fail on the branch (list in the first
branch commit), (2) move the seeded TODAY items Wim still wants to rate onto saved grooves, (3) a TODAY item for the
grown lines (regrow from one seed on both sides) next to `hook-pat-vocal` / `hook-pat-soul`, (4) rebuild
`tools/cards/pair-matrix.json` and the avoid lists on the new cards, (5) quickcheck, bump, merge to beta, note to Wim.
Parallel lanes opened the same evening: `docs/handoffs/chords.md`, `sound.md`, `checks.md`.

Also learned:
- Do NOT re-pitch cards by rule. Tried and thrown away: it flattened the cards' peaks and turned one-note chops
  into wiggles. Write each card by hand, bar by bar (`rewrite.py` shows the way: one pitch per written note).
- The scorecard cannot see a card rewrite: saved grooves carry their own hook pattern. Measure on fresh deals
  (`tools/lab/deal.mjs` with and without `--pre='hookPatSet(true)'`), and compare only grooves that play the same
  card on both sides (few: 9 of 300 here).
- Measured on those 9: hook steps 17% -> 49%, leaps 42% -> 19% as played (records 43 / 15). Clash measures: no
  clear change. Leaps whose interval IS the card (OCTAVE PULSE, FOURTHS RIFF, FIFTH BOUNCE, PING PONG, REPEAT AND
  LEAP) should stay.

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
