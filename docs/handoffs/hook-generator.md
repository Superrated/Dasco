# Lane: THE HOOK GENERATOR (2026-12-19, decided by Wim; stages 1-2 on beta v1.957)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/listening/records-through-dasco-2026-12-19.md` (why), this file. Then the hook
card code: `data/hooks.json` (`HOOK_LIB`, 94 cards: `ev` = [step 0-63, note index, length in 16ths, flags]; verify the index
meaning and flags in `21-hook-library.js` / `docs/card-format-v2.md` before writing a single card), the deal (`fitScoreIn`
lead terms, 47-groove.js), the fit at play time (`50h-hookpass.js`, the landing rule), GROWN (`47b-hookfit.js`, the runtime-
grown hooks), the portability matrix (`tools/lab/matrix.mjs`, `docs/card-upgrade-stage1b.md`).

## NEXT CHAT STARTS HERE

**On hold until THE GLUE is done (Wim, 2026-12-19: "Nothing goes in the library yet. We will wait for the new glue
stage.")** No card goes into `HOOK_LIB` before then. Built so far: stages 1-2 on beta v1.957 (21 unrated TODAY items
`hookgen-*`, batch 1, f33..f47) and batch 2's rules in the lab (`tools/hookgen/README.md` "Batch 2 rules",
`out/ranked2-*.json`: leaps 20-48 % -> 13-21 %, HOUSE survivors 9 -> 38, top-ranked steps 31-34 %). After the glue:
Claude's suggestion is to park batch 1 (unrated) and put batch 2 on TODAY (6 per world, a riff or arp in each, fresh
grooves f38/f40/f41 + a new batch), heard on the glued band; Wim decides then. Stage 3 (winners into the library) after
his ratings.

**Corpus hooks unguessed (2026-12-19, `docs/corpus-hooks-unguessed-2026-12-19.md`):** steer the generator by the
real hooks (`tools/lab/bands_hook_real.json`), not the guessed-lead bands. LIVE hooks are short syncopated horn riffs
(3.4-beat phrases, 36 % off 16ths), not long melodies (those were sung lines); HOUSE one long looping phrase; ITALO
7-beat synth riffs. Real hooks: call 74 %, motif 86 %, steps 41 %, off 16ths 35 %, sounding 60 %.

**Batch 3 prepared in the lab (2026-12-19, `tools/hookgen/README.md` "Batch 3"):** the new ruler (real hooks / sung
melodies by family), HORN (LIVE) and LOOP (HOUSE) types, the per-world mix of riff vs voice hooks; ranked files
`out/ranked3-*.json` (LIVE 89, ITALO 51, HOUSE 6 survivors) and batch 2 re-ranked `out/ranked2r-*.json`. Next, after the
glue: shortlist from batch 3 (role caps over both families), decide HOUSE's portability gate, TODAY on fresh grooves.

**Decided (Wim, 2026-12-19): the middle way, SHAPE CARDS** (master plan Phase 4b): cards store rhythm + contour +
landing points; the pitches are written for each groove's own scale and chords from a seed, so lines step where the
scale allows. After the glue, before or together with the batch 3 shortlist (the shortlist could already be judged as
shapes).

## Why (2026-12-19)

- Records through Dasco: real records' notes on Dasco's own sounds and mix sound good; Dasco's own notes are picked out blind
  three of three. Wim: the give-away is **the hook** and the parts not locking together. The notes are the ceiling.
- Measured gaps (200 deals vs 217 records' 8-bar sections, and the nine test clips): a Dasco hook phrase lasts 5.5 beats on
  average against about 13; 5.2 phrases per 8 bars against 3.4 (fragments, near-single-note pops in two of the three clips);
  call-and-answer shape 32 % against 53 % (`hk_call`); the hook is the top part 72 % against 59 % (`hook_on_top`); it sounds on
  31 % of the loop against 57 %. Caveat: about 63 % of the corpus "leads" are guessed (sung melodies, strings, flute), which
  lengthens the records' phrases; use the corpus for shapes and directions, Wim's ear for density (he likes busy arps and
  piano hooks too). Never copy a melody.

## The decision: hybrid, "generated into patterns before" (Wim, 2026-12-19)

Not generated at deal time (every deal an unheard hook, nothing checkable by ear, unrepeatable saved grooves and tests), not
hand-written only (the rewrite showed the limit). A generator runs in the lab and writes candidate cards in today's format;
filters cut them down; Wim picks by ear; the winners become ordinary library cards. GROWN stays as the one runtime-generated
card type. If later batches are reliably good, the generator may be promoted to a runtime card type (a later decision).

Rules that hold: no new note language (Wim 2026-12-17, don't re-propose: today's `ev` format); patterns stay 4 bars;
every card must sound good in all scales and the dealer's progressions (the portability matrix); never renumber or remove
library entries: winners are appended, losers of the old library retired through `*_SKIP`; no artist or track names in the
app; the dealer still fits the cards at deal time (landing rule, hook pass); ear-model dealer training stays rejected.

## Stage 1: the generator and its filters (lab only, nothing in the app)

`tools/hookgen/` (Node, runs the app through `tools/harness/harness.mjs` like the lab does):
1. **Phrase skeletons** (the part records show): per 4-bar card a call (1-2 bars) and an answer that repeats the call's rhythm
   and ends differently (bar 3 echoes bar 1, bar 4 turns: open vs home); 2-3 phrases per 8 bars with rests between; phrase
   lengths from the records' distribution (shapes only); some cards with one long line (LINE / MELODY roles), some riffs that
   repeat (RIFF), some arps (ARP: Wim likes busy). Roles = the library's `r` values.
2. **Rhythm cells**: on-beat landings, offbeat 8ths and pushes, 16th pickups; density drawn per role (not one corpus target).
3. **Pitches** in today's index format: landing notes on strong beats are chord tones (the shared landing rule), passing
   steps between them, mostly steps with a few leaps (stage F's weights, `HOOKSTEP`), a range under ~an octave and a half,
   a register inside the band (not always the top part).
4. **Filters, in order**: (a) portability (`matrix.mjs`: every scale x the dealer's progressions, no card that breaks
   somewhere); (b) note faults (scorecard-style clash against a few real bands, `look.py` faults); (c) the phrase numbers
   (`hk_phrase_len`, `hk_phrases`, `hk_call`, `hook_on_top`, coverage) inside the records' band per world; (d) RECORD FIT's
   hook score (`tools/lab/recordfit.py`; the hook model is its weakest, 62 %: a tie-breaker, not a gate); (e) distinct from
   every existing card and from each other (rhythm + contour).
5. Output: a ranked candidate file (`tools/hookgen/out/*.json`, not data/), with each card's numbers.

## Stage 2: the first blind batch

- Take the best ~6-9 candidates per world (LIVE, ITALO, FRENCH), put them on TODAY as items: a fresh groove with its dealt
  hook card against the same groove with the candidate (kind like `hookpat`: the rest of the groove as it is; the strings
  made from the hook follow it, so judge hook + its answer together). Fresh grooves: only f13, f19 (LIVE), f30 (FRENCH),
  f29 (ITALO) are free: append a batch first (`tools/lab/fresh_grooves.mjs --seed0 --from`).
- The candidates are not dealt yet (a candidate list read only by the items), so nothing changes for users until Wim picks.

## Stage 3: winners into the library, then iterate

- Winners appended to `HOOK_LIB` (new indexes), sounds matched (`snd`), avoid lists rebuilt (`tools/cards/README.md`).
- Retire the old cards that keep losing (portability / phrase numbers / Wim's ear) through `*_SKIP`.
- What losers had in common goes back into the generator's rules; next batch. Measure after each: the board's hook measures,
  the judge, scorecard (frozen grooves keep their cards: unchanged unless a test pins a card).
