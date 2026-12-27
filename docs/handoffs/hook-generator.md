# Lane: THE HOOK GENERATOR (2026-12-19, decided by Wim; stages 1-2 on beta v1.957; shape filler v1.962)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/listening/records-through-dasco-2026-12-19.md` (why), this file. Then the hook
card code: `data/hooks.json` (`HOOK_LIB`, 94 cards: `ev` = [step 0-63, note index, length in 16ths, flags]; verify the index
meaning and flags in `21-hook-library.js` / `docs/card-format-v2.md` before writing a single card), the deal (`fitScoreIn`
lead terms, 47-groove.js), the fit at play time (`50h-hookpass.js`, the landing rule), GROWN (`47b-hookfit.js`, the runtime-
grown hooks), the portability matrix (`tools/lab/matrix.mjs`, `docs/archive/reports/card-upgrade-stage1b.md`).

## NEXT CHAT STARTS HERE

**State (beta v1.962, 2026-12-19):** the glue is closed, so the hold is over. **Batch 1 was rated** (v1.961 export,
`docs/listening/today-2026-12-19-v1.961-glue-lock-hookgen.txt`): the dealt hook won 13, the generated one 3, 5 draws (LIVE
lost 7 of 8, four strong; ITALO 4 of 5 lost, one same; HOUSE 2 won, 2 lost, 4 same, two "both bad"). Raw generated notes do
not beat the hand-written cards, so batch 2/3 did not go on TODAY. Instead: **Phase 4b SHAPE CARDS, step 1 = the shape
filler on the library cards** (`src/js/47h-shapefill.js`, `SHAPEFILL_ON`, off by default): a card's rhythm, contour and
landing notes stay, its pitches are written for the groove's own scale and chords (one best-path search, deterministic,
judged under both chords a step meets, against the chord as the band voices it). 4 TODAY items `shape-*` (f67 LIVE VOCAL
HOOK, f41 ITALO HORN LINE, f65 ITALO PING PONG, f69 HOUSE LATE CHOP; fresh batch f57..f71 appended), first unrated in the queue.

Numbers (lab, 4 own-scale + 2 x six-scale grooves per world, library cards as written -> filled, `tools/hookgen/shapecmp.py`;
~36 of 76 dealable cards are filled, ~45 % of their notes move): hook trouble own scale LIVE 4.2 -> 1.1, ITALO 6.4 -> 2.3,
HOUSE 7.4 -> 3.4; six scales 17.4 -> 7.0, 14.9 -> 5.7, 10.6 -> 2.9; cards past the portability gate 17 -> 34, 14 -> 32,
13 -> 34; steps 26-28 % -> 30-35 % (records 32-41), leaps 32-36 % -> 23-29 % (records 15-21). Ruler (20 frozen grooves,
`scorecard.py ab 'SHAPEFILL_ON=true'`: NOTE `ab` prints the given JS as the OLD side, so read its deltas inverted): hook
chord tone on the beat 79.8 -> 88.8, rub 5.9 -> 2.9, clash 9.9 -> 8.8; strings clash 3.6 -> 4.1, keys 6.0 -> 5.8, guitar
4.5 -> 3.9. Knob `SHAPEFILL_STEP` (step pull): 0 = the card's contour sizes, 1 = mostly steps (60 % steps, 6 % leaps,
identity lost); 0.5 is the default (measured best). Tried and dropped: judging against legal()'s wide colour sets (it chose
9ths / 4ths / 6ths the voiced chord lacks: worse on the ruler).

**Wim's ear on `shape-*` (v1.962 export, 2026-12-19):** f69 HOUSE LATE CHOP: filled, slight; f41 ITALO HORN LINE: same;
f65 ITALO PING PONG: same; f67 LIVE VOCAL HOOK: unrated (the queue was cleared after it). So far no audible loss and one
slight win: the cleaner notes are not yet heard as a better hook. The filler stays off by default; the items are parked.

**Next, after Wim's ear on `shape-*`:**
- If filled wins: decide with Wim whether filling becomes the default for the eligible library cards (then the deal's
  scoring should read the filled notes too: today `hookPitchOf` in 47b-hookfit / RECORD FIT's hook judge read the card as
  written), and how a user edit is kept (the roll editor reads `patFor('lead')`, so an edit while filling stores the filled
  pitches: acceptable as "an edited note pins its pitch", to confirm).
- Then step 2: the generator writes SHAPES (rhythm + contour + landings, `gen.mjs`), filled by the same code; the shortlist
  from batch 3's types (HORN, LOOP, RIFF, MELODY) judged as shapes, with the filler in the lab path (`plan.mjs --pre='SHAPEFILL_ON=true'`
  and the candidates made eligible: `SHAPEFILL_ROLES`, `mode: 'chord'`).
- Known gaps: strings made from the hook and the answer fitter read `S.players.lead.pat` (the card as written), not the
  filled notes (same rhythm, so timing is right; pitches may differ: the ruler's strings clash +0.5); the filler skips
  stay cards (18 RIFFs), arps, stabs, piano and GROWN (about half the dealt hooks); 4-bar fill, chords of both passes.
- If written wins or draws: look at what the filled side did on those four grooves (`node tools/lab/notes.mjs saved:f67
  --pre='SHAPEFILL_ON=true'`) before touching the weights.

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

## Lab test: hook dealt third (Wim 2026-12-19: "build the band around the hook instead of the bass? Test it in the lab")

`node tools/lab/deal.mjs --n=200 --pre='REACH_ALL=true' --order=drums,bass,lead,keys,chank,perc,hstr` vs today's order (same
200 seeds; the walk step = the first undealt part, so only real cards count; control: today's order with the switch = 30 of
30 identical). Most cards change (keys 191 of 200, hook 176). Result: **a plain reorder is not the lever.**
- Corpus scoreboard (Dascopriv sections8): pooled mean distance 0.32 -> 0.31 (noise); hook leaps +0.71 -> +0.48 and the
  strings' register / beat closer; hook motif, range, on-one further.
- Record judge: groove +0.003; keys +0.033, strings +0.045 (they fit the hook), hook -0.035 (picked with no keys / guitar).
- Note ruler (200 deals): hook clash 9.3 -> 11.2 %, chord tone on beat 82.2 -> 79.9; keys clash 7.2 -> 8.2; guitar 4.4 -> 5.2.
Why: the hook is chosen with less of the band to fit, and the later parts weigh it only through the generic rub terms. Building
the band around the hook would need a hook worth building around (the record-hook diagnostic) and later layers that actively
serve it (keys out of its register, guitar in its gaps), not only an earlier slot.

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
