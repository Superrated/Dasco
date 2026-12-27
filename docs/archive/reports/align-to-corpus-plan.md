# Plan: bring the dealt grooves in line with the corpus (2026-12-18)

Wim: "Let's go all in: devise a plan to get the groove dataset aligned to the corpus dataset."
Evidence: `docs/listening/detail-2026-12-18.md`, `interplay-2026-12-18.md`, the Groove lab viewer (heat maps), 200 dealt
grooves (v1.917, seed0 50000) against 217 eight-bar full-action record sections. Nothing below is built yet.

## Where we stand (the scoreboard)

91 measures have a trustworthy records band. The distance is counted in spreads of the records (dealt mean minus
records mean, divided by the records' spread).

- 37 measures within a quarter spread, 31 within a half, 16 between a half and one, 7 beyond one. Mean distance 0.42.
- By group: shape 0.71, interplay 0.49, hook 0.40, feel 0.37, harmony 0.33, bassline 0.26, registers 0.23.
- A single dealt groove is inside the records' middle 80% on 86% of the measures, the same as a single record. So the
  grooves are not wild one by one: the set LEANS the same way on a handful of things. The plan goes after those.

The goal in numbers: mean distance under 0.25, no measure beyond 1, none of the heat-map differences in stages A-D
visible at a glance, per world. Re-measured on the same 200 seeds after every stage.

## Three rules for the whole plan

1. **Per world, not pooled.** Records map to the four worlds (live 83, boogie 49, italo 42, house 43 sections). Every
   target below is re-read per world before it is built; a pooled target would pull the worlds together.
2. **The ear still decides.** Wim's standing rule: do not steer on the corpus alone. Every stage lands behind a flag
   with TODAY items; a stage his ear rejects is switched off, whatever the scoreboard says.
3. **Where his 4-star grooves disagree with the records, he chooses first.** Today that is: the bass on the kick
   (records 42%, his 4 stars 23%), notes per bar (41 against 33), and how often the bass starts on beat one. These are
   NOT moved toward the records unless he says so (decision 1 below).

## Stage 0 - make the target trustworthy (tools only, no sound change)

- Per-world record bands in `refs.json` and in the viewer (today's bands pool all twelve corpus worlds).
- Add what the heat maps showed but no measure catches yet: each part's range, its share of all starts, its share of
  starts on beats / on the "and" / on the in-between 16ths, share of starts per bar.
- Check the part naming by hand on 20 records in the viewer (is "hook" the melody, is "strings" strings).
- A better chord reading (it names the true root in 65% of half bars), or drop the chord-based measures from the score.
- One command that deals the 200 seeds and prints the scoreboard per world: the gate for every later stage.

**Stage 0 is done (2026-12-18, beta).** Results and the baseline board: `docs/listening/scoreboard-2026-12-18-baseline.md`.
- Per-world record bands: `tools/lab/bands_world.json` (`scoreboard.py --write-bands`); the viewer flags and range bars
  use the groove's own world (build.py `BANDSW`), and the per-measure page shows each world's middle 80% and gap.
- The heat-map measures are measures now: set `placement` in `detail.py` (37, in `refs.json`), scored on the board.
- Part naming checked (`corpus_naming_check.py`): sound for the main layers; weak lead and register-only bass in about 44% and
  30% of records; duplicate tracks fixed (`corpus_sections.py` keeps identical notes once, `sections8.json` re-cut, the
  board moves 0.01). Chord reading: 65.5% true roots, a 7th-aware reader gets 75%; not adopted, the board shows a 'no chords' row.
- One command: `sh tools/lab/board.sh [--save F | --vs F] [--pre='FLAG=true'] [--world=italo]`. Pooled plan-91 row reproduces
  the plan's 0.42. Baseline: ALL 0.44 pooled, 0.50 live, 0.50 boogie, 0.51 italo, 0.53 house; 9 pooled measures beyond 1.
- Read next: stage A is the largest gap in every world (`end_owners`, `sn_last16`, `str_b4/b8`, `drum_fill`).

## Stage A - the phrase ends (largest gap, 3 measures beyond one spread)

Now: at the end of bars 4 and 8, 92% of parts change their rhythm (records 55-63%), nearly four parts play something
new there (records under one), the drums fill 1.8x (1.1x), the strings put 22% of their starts in bar 4 and again in
bar 8 (12.5% is even), the snare plays 13% of its hits on the last 16th of a bar (2%).
Change: one owner per phrase end. Per groove one part gets the fill at bar 4 and one at bar 8 (the drummer by
default); every other part plays its usual bar. The strings' phrase-end figures, the keys' lift, the bass turnaround,
the guitar's ring and the snare pickups stop firing together.
Target: parts changing at bar 4 / 8 around 60%, new-rhythm parts 1, drum fill 1.1-1.3x, strings 13-15% per bar.

**Stage A is done (2026-12-18, beta, flag `PHRASE_OWN_OLD`).** Results: `docs/listening/scoreboard-2026-12-18-stage-a.md`.
- Pooled: parts with a fill 3.7 -> 0.9 (records 0.6), parts changing at bar 4 / 8 92% -> 53% / 61%, strings in bar 4 25% -> 13%,
  mean distance 0.44 -> 0.40, measures beyond one spread 9 -> 5. The hook's written fourth bar is left alone (it is the melody).
- Open, Wim's call: the soft snare ghost on the last 16th of every second bar (88% of grooves). It keeps `sn_last16` at 13% and
  the drum fill at 1.55x; without it 0.9% and 1.3x (`PICKUP_OLD`, TODAY `drum-pickup-ghost`). Ghost notes are not steered on the
  corpus (standing rule), so it stays until his ear says otherwise.
- The price, as planned: the parts loop over two bars now (`loop_keys` 4.3 -> 1.9, records 4.8), the band hit and its shared
  accents are gone, the strings' range is narrower. Stage B puts the variation back inside the eight bars; it moved up in urgency.
- The song's sections are not changed (the arranger's fill plan decides there).
**Wim's ear, 2026-12-18 (blind, `docs/listening/today-2026-12-18-v1.922-phrase-ends.txt`): a draw.** One owner won
slightly twice (`pown-live-drummer`, `pown-live-keys`), the old phrase ends won slightly twice (`pown-house-drummer`,
`pown-italo-hook`), two were the same (`pown-italo-strings`, `drum-pickup-ghost`). Not rejected, so one owner stays on
(rule 2); the pickup ghost stays (same by ear). Read with stage B: the parts now loop over two bars, which may be what
the two OLD picks heard.

## Stage B - eight bars instead of four plus four

Now: bars 5-8 repeat the rhythm of bars 1-4 at 91% (records 72%); in the other six bars only 29% of parts ever leave
their usual bar (records 43%); the hook is busy for two bars and thin in the third, twice.
Change: take the variation that stage A removes from the phrase ends and spread it: small changes inside bars 2, 3,
6, 7, and bars 5-8 as an answer to bars 1-4 (one part at a time).
Target: rhythm 5-8 against 1-4 about 75%, other-bar changes about 40%, the hook's starts even across the bars.

**Stage B is done (2026-12-18, beta, flags `EIGHT_OLD` and `EB_HOOK`).** Results: `docs/listening/scoreboard-2026-12-18-stage-b.md`.
- Bass, chords and guitar each change a start (moved, left out, added) in two of bars 2, 3, 6, 7 (three in LIVE); the second
  half leans to adding. The hook plays bars 1-4 as written and repeats or moves one note in bar 6 or 7 (`EB_HOOK`, its own item).
- Pooled: other-bar changes 29 -> 44% (records 43), loop length keys / guitar / bass 1.9 / 1.7 / 1.5 -> 4.4 / 3.8 / 3.1 bars
  (4.8 / 3.9 / 3.2), bars that differ at the phrase ends 42 -> 29% (32), mean distance 0.40 -> 0.36, beyond one spread 5 -> 3
  (LIVE 11 -> 3). Stage A's phrase ends hold. The 20-groove scorecard does not move.
- Not met: rhythm 5-8 against 1-4 is 84% (target 75), same notes 73% (under 70), build -0.1 (0.5). Closing that takes three
  or more changed starts per part per half, and a hook that changes much more: not a small change any more. Wim's ear first.
**Wim's ear, 2026-12-18 (blind, `docs/listening/today-2026-12-18-v1.925-eight-bars.txt`): a draw.** Eight bars won slightly on
`eight-house-r1`, the two bars over and over won slightly on `eight-italo-r7`, three were the same (`eight-live-busy`,
`eight-italo-strings`, `eight-hook-r7`: the hook's answer is not heard). Not rejected, so stage B stays on, the hook's answer too
(rule 2). Read: `r1` turned (old phrase ends in stage A, eight bars now), `r7` did not (he picks the more repeating side both times).
One note per bar is at the edge of what is heard: three of five items sound the same. The phrase-end items, rated again in the
same sitting, came out exactly as before. Wim then chose stage C next; B is not turned up.

## Stage C - where in the bar the chord parts play

Now: keys start on the beats 24% of the time and on the "and" 51% (records 44% / 32%); guitar and strings lean the
same way; guitar and hook use the in-between 16ths less than records (23% and 20% against 34% and 28%).
Change: rebalance the rhythm libraries of keys, guitar and strings toward patterns that state the beat, and add
16th-note guitar figures. This is card work: count each library's patterns by where they start, then add and re-weight.
Target: keys on the beats about 40%, guitar in-between 16ths about 30%, strings on the beats about 50%.

**Stage C is done (2026-12-18, beta v1.926, flag `CARDC_OLD`).** Results: `docs/listening/scoreboard-2026-12-18-stage-c.md`.
- The written rhythms were the cause. New keys rhythms that state the beat (`KEYS_BEAT`, own indexes 4000 + i so no saved
  index moves), four held chords, seven guitar figures with the accent on the beat, a per-world lean on the whole deck
  (HOUSE not leaned), and v1.477's two forced off-beat keys cards down to one.
- Pooled: keys on the beat / "and" 37 / 45 -> 50 / 34 (records 51 / 30), guitar 26 / 48 -> 33 / 37 (37 / 32), chords on
  the kick 31 -> 38 (37). Mean distance 0.36 -> 0.35, beyond one spread 3 -> 2. The old flag deals note for note as beta.
- A control (beta on another 200 seeds) moves each world's board as much as stage C: read the pooled board. Worth an ear:
  BOOGIE `tritone` and ITALO `m2_close` rose more than the control. Strings and the hook's placement not touched.
- Wim's ear, 2026-12-18: the card's own rhythm 4 of 5. **Stage C is OFF since v1.929** (`CARDC_OLD` true by default); see stage D's note.

## Stage D - the part spread (registers)

Now: keys cover 12 semitones (records 22), guitar 10 (18); both centre on D4 and half of all starts fall in that one
octave (41%); guitar plays 37% of all starts (26%), bass 17% (24%); the strings sit a fifth higher than on records
and share 3 semitones with the keys (18); 4.7% of starts are below C2 (8.4%).
Change: wider and separate homes. Keys voicings spread over a wider range and move with the chord (their top note moves
1.2 semitones at a change, records 3.4); guitar gets its own centre away from the keys and plays less; the strings'
home comes down and widens; the bass uses its low octave more.
Target: keys range 18+, guitar 15+, keys and guitar centres 3+ semitones apart, guitar share about 30%, strings median
near B4-C5 per world.

**Stage D is done (2026-12-18, beta v1.928, flag `SPREAD_OLD`).** Results: `docs/listening/scoreboard-2026-12-18-stage-d.md`.
- Everything is one table, `SPREAD` in `src/js/00b-spread.js`: a number per lever, `on: false` per part, `SPREAD_OLD` for the lot.
- Steered worlds (LIVE / BOOGIE / ITALO): keys range 10 -> 17 semitones (records 16-19) around the records' middle note, their
  top note moves 1-1.5 -> 2.3 semitones at a change (3-5), strings F5 -> B flat 4 (LIVE 69.5 / rec 70.7, BOOGIE 72.8 / 74.0,
  ITALO 68.2 / 69.6), bass 40.2 -> 39.4 pooled (37.8). Mean distance 0.41 / 0.40 / 0.41 -> 0.39 / 0.38 / 0.38. HOUSE untouched.
- Not met: keys and guitar centres 3+ apart (2.8: the keys got wider, not further away; the guitar was left alone), the strings'
  range (narrower, 14.8 -> 13.2: the lifts that went were what spread them), guitar share 30% (not attempted, it equals the records).
- The price: the strings clash a point more on the 20 frozen grooves (3.2 -> 4.2%), ITALO close half steps +0.43 -> +0.78. The
  bass clashes less (7.5 -> 4.7%). Out-of-key and rub do not move: the wider voicings stay legal.
**Wim's ear, 2026-12-18 (blind, `docs/listening/today-2026-12-18-v1.928-part-spread.txt`), and what ships in v1.929:**
- **Stage C is switched OFF** (rule 2): the card's own rhythm won 4 of the 5 ON THE BEAT items (1 strong, 3 slight), 1 the same.
  `CARDC_OLD` defaults to true; the beat rhythms and the lean stay in the code behind the flag.
- **Stage D, the strings: OFF** (`SPREAD.hstr.on: false`). `spread-str-r5`: the same, with "String b is just noise" (B was the
  spread: CELLO ANSWER two octaves down, 85-91 -> 61-67, the octave drop plus the lane lift that went); `spread-str-w10`: the
  old high held note, slightly. If tried again: one octave at most, never under about C4.
- **Stage D, the bass: stays** (`spread-bass-live`: the lower bass, strong). **The chords: stay** (`spread-keys-r23`: the same,
  not rejected). The whole band (`spread-band-r21`): the spread, slightly.
- The board as it ships (stage C off, strings off; before = `SPREAD_OLD=true` on the same tree): pooled 0.36 -> 0.35,
  LIVE 0.42 -> 0.41, BOOGIE 0.41 -> 0.39, ITALO 0.41 -> 0.40; keys range 10.4 -> 15.4, bass 40.0 -> 39.1, strings 76.9 (records 70.3).

## Stage E - harmony

Now: keys and guitar play the chord's root on 18-20% of their notes (records 30%) and the flat 7th on 12-13% (7-9%);
a 7th sounds in 60% of half bars (45%); dominant chords under 18% (12%).
Change: finish the lane already open (`docs/archive/lanes/chords.md`): the softened dominants (waiting for his ear), the
world picks the chord colour, voicings that include the root more often.
Target: per world, from the per-world bands of stage 0.

**Stage E is built (2026-12-18, beta v1.930, `00c-harmony.js`, flag `HARM_OLD`).** Results: `docs/listening/scoreboard-2026-12-18-stage-e.md`.
The cause was one line: the keys card's per-world colour weights asked the pack's world tag, so they never ran. Now the Sound
World picks the colour, dominants soften per world, rootless voicings state the root. Same 200 cards: mean distance LIVE 0.41 ->
0.40, BOOGIE 0.39 -> 0.38, ITALO 0.40 -> 0.38; a 7th in 56% -> 46% of half bars (records 45%), tritones 2.8% -> 1.6% (1.3%).
Decision 1 (bass on the kick / notes per bar / on beat one) was NOT moved here: it is rhythm, not harmony; it goes with its own
stage. Wim's ear (blind, 2026-12-18, `docs/listening/today-2026-12-18-v1.930-layers-agree.txt`): stage E won all five items, 1 strong (#5: the home dominant without its 7th) and 4 slight (the whole stage on ITALO, the LIVE sus chord, the root in the keys, 7ths instead of rootless 9ths). Every switch stays on; `HARM_OLD` and the items stay until the next batch parks them. BIG MIC: unjudged (no vocals).

## Stage F - the hook

Now: 36% of hook moves are leaps of a fourth or more (records 17%, his 4 stars 20%), range 15.5 semitones (11.6,
his 4 stars 12), 6 short phrases in 8 bars (3.4), phrases end on their longest note 69% of the time (43%).
Records' melodies are mostly sung, so only the measures where records AND his 4 stars agree are targets: fewer leaps,
a smaller range. The rewrite of 2026-12-17 moved the written cards; the arps and the grown hooks still leap.
Target: leaps about 20%, range about 12.

**Stage F is built (2026-12-18, beta v1.931, flag `HOOKSTEP_OLD`).** Results: `docs/listening/scoreboard-2026-12-18-stage-f.md`.
Leaps 34.1% -> 25.4% (inside a phrase 27.5 -> 19.2, records 14.8), span 13.0 -> 11.7 (records 11.6). Three levers: the
grown arp walks neighbouring chord notes, the grown line leaps only on its dice, the dealer weighs a card's own leaps
and span. The 20% target is not reached: what is left is the jump across a silence between phrases (45.7% against
30.2%), which sits in the written cards and in CALL AND ANSWER. Waits for Wim's ear on three arp items.

## Stage G - variety (the biggest build, last)

Now: per 100 grooves the bass has 36 different one-bar rhythms (records 66), keys 29 (64), guitar 26 (76), hook 31
(66), strings 24 (45).
Change: more rhythms per part, by generating variations of a card's rhythm at deal time (stage B's machinery) and by
adding patterns where a library is thin. Measured in the viewer's variety table.
Target: at least 50 per 100 for every part.

**Stage G is re-scoped and built: guitar only (2026-12-18, beta v1.932, `GTRVAR_OLD`, `GTRNEW_ON`).** Results:
`docs/listening/scoreboard-2026-12-18-stage-g.md`. The count above is mostly a library effect (records: every record
its own rhythm); two random grooves are already as alike as two records in every part but the guitar (35% against
28%). Wim chose "guitar only". The guitar's cards take turns in the deal (top five 45% -> 28% of deals, all 31 dealt);
three new rhythms were rated the same as the grooves' own (blind, 2026-12-18) and are dealt from v1.933: alike 31.2%.
Stage F's arp won 3 of 3 by ear and stays on. The deal-time variation for every part is not built.

## Order, size and how each stage runs

0 (one chat) -> A (one or two) -> B (two) -> C (two: it is library work) -> D (two) -> E (the open lane) -> F (one) -> G (three or more).
(Wim, 2026-12-18, after stage A: B moved up, before C and D; stage A left the parts looping over two bars and B repays that.)
A first because it is the largest gap and mostly a matter of switching things off; G last because it is the most code.
Each stage: its own branch and flag, lab on the same 200 seeds before and after, the scoreboard per world, 3-5 TODAY
items on saved grooves, then beta. One stage per chat, from a short handoff.

## Which model for which stage (a suggestion by kind of work, not measured; Wim asked 2026-12-18)

| stage | model | why |
|---|---|---|
| 0 trust the target | Sonnet | well-specified tool work: bands, counts, one command |
| A phrase ends | Fable | many engine mechanisms fire together at phrase ends; untangling them is the riskiest change |
| C on the beat | Opus | writing and re-weighting rhythm patterns takes musical judgement at volume; counting to Sonnet helpers |
| D part spread | Opus | voicing and register changes in known places; moderate risk |
| B eight bars | Fable | new variation machinery across all parts: a design job |
| E harmony | Opus | the lane is already specified and half built |
| F hook | Opus | small, but the part Wim criticises most |
| G variety | Fable, Sonnet helpers | Fable designs the generator; Sonnet adds bulk patterns and updates tests |

Mechanical steps inside any stage (test lists, lab runs, handoff notes) go to Sonnet helpers. The same plan is on Wim's
whiteboard "Dasco grooves to corpus plan", with the four decisions as open questions.

## Decisions that are Wim's (answered on the whiteboard, 2026-12-18)

1. Bass on the kick, notes per bar, bass on beat one: **follow the records, after a check against music theory** (his 4-star
   grooves no longer win on these three). The theory check is part of the stage that moves them (bass, stage E or its own).
2. Phrase ends: **one owner, in every world** (LIVE does not keep the big turn).
3. Worlds: **all four together**, no pilot.
4. HOUSE: **the corpus is not the target.** Its 43 sections are not French touch. House targets come from research and the genre
   docs (`docs/music-guide.md` 6.6, `docs/corpus-genre.md`); the HOUSE rows of the board are shown, not steered on.

## Risks

- Aligning to an average flattens character: per-world targets and the variety stage are the guard.
- The corpus is MIDI transcriptions with rough part naming; stage 0 checks that before anything is built on it.
- Records and his ear can pull apart (they already do on three measures): rule 2 and decision 1.
