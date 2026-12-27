# The score engine — the design, and the tension-note rules (2026-12-17)

Wim's decision, 2026-12-17: one rewrite, done once, aimed at awesome grooves. This file is the plan for it.
Status (v1.907, rules v0.1): **the arranger prototype is measured in the lab and audible as four TODAY items** (`arr-*`, batch 5:
Wim's own rated grooves, as dealt vs arranged). Normal playback is unchanged: the arranged pitches sound only
inside those items (`ARR_ON`).

## Why

- Wim's complaint is parts not agreeing with each other. His 4★ grooves have 0.6% tritones between layers, his ≤ 2★
  grooves 2.4%, records 0.7%; hook notes doubled by another part 74% vs 58% (`docs/diagnosis-2026-12-17.md`, n = 22).
- The engine decides notes while playing, one part at a time, and repairs them there (the five passes 50g-50k and a
  dozen older guards). No place sees two parts at once. An independent review (2026-12-17) measured it: with all
  five passes on, 88% of the semitone rubs and 89% of the tritones left between layers are two notes that are each
  legal against the chord.
- Dealing in sequence does not cover it: `fitScore` (47-groove.js) ranks cards by rhythm, density and tags (its own
  comment: "clash ~0"), chooses whole cards, and scores patterns before the player has changed them.

## The shape: write the score, then play it

1. **Harmony plan** — the chord track (50f), grown: per step the chord, its quality per world, the scale it brings,
   whether a dominant pulls, where the pushes are.
2. **Cards say what they mean** — one note language for every part: pitch as scale step or chord role, plus an
   intent (landing, passing, pedal/pin, approach, push). The editor already writes cards in the cards' own format.
3. **One arranger** — sees all parts over the whole loop and settles every pitch. The only place a pitch changes.
   `src/js/52-arranger.js` is its first version.
4. **The player performs** — timing, feel, loudness, sound. No pitch decisions.
5. **A judge** — scores a finished score with the numbers that track Wim's stars (`tools/lab/agree.py` is its start);
   the dealer tries combinations and keeps the best.

## The tension-note rules (arranger v0)

| rule | what | where it comes from |
|---|---|---|
| **Q** chord quality | a dominant 7th that does not pull (root does not fall a fifth to the next chord) is a triad for keys, strings and guitar: they give up its ♭7 | the ♭7 is what gives a chord dominant function [1]; groove harmony is loops and shuttles, not cadences (music-guide 5.1); premise fault 2: accidental dominants sit under 22% of steps and carry 60% of the tritones |
| **T** one owner for the guide tones | two different parts never sound a tritone together; only the keys keep a real dominant's 3rd and 7th against the hook or bass | the 3rd and 7th are the guide tones, the notes that define a chord [1][2]; tendency tones (the chordal 7th, the leading tone) are not doubled [3] |
| **N** no minor ninth between parts | a note a semitone (any octave) above another part's note moves or is left out; a major 7th stays | the minor ninth is treated as the harshest interval in a voicing [4]; an avoid note is the note a half step above a chord tone [5][6] |
| **P** passing notes are free | a note of one step or less off the 8th grid is never judged | an avoid note is usable as a passing tone [6]; music-guide 5.2 rule 2; Wim's ruling on bass figure tones (2026-12-15) |
| **rank** | bass, hook, keys, strings, guitar: a part yields only to the parts before it | Wim: the bass sets the notes, the hook is the star |
| **how a part yields** | nearest legal pitch within a major third that clashes with nothing settled; prefer doubling a settled part, then root or fifth; else a voicing tone is left out, a line note stays | records double 79% of hook notes (diagnosis); smooth voice leading moves a voice by step or a third at most [2] |

Not rules yet, on purpose: low interval limits [7] (Dasco has no notes muddying the low register: 0% below C3),
doubling as a positive goal, hook on top, chord quality per WORLD (Wim's palettes: LIVE 7ths, ITALO triads with a
major V, HOUSE m7/m9), borrowed chords bringing their scale.

Sources: [1] Berklee Online, basic chord sound / piano voicing techniques. [2] Berklee Online, voice-leading
paradigms (guide tones; keep common tones, move by step, no voice more than a 3rd). [3] Iowa State, Comprehensive
Musicianship 10.1 (do not double tendency tones). [4] R. Hoffmann, "Minor Ninths". [5] The Jazz Piano Site,
available tensions / avoid notes. [6] Wikipedia, "Avoid note". [7] R. Hoffmann, "Low Interval Limits".

## Lab result, v0 (`node tools/lab/arrange.mjs --n=200`, then `python3 tools/lab/agree.py`)

Same 200 dealt grooves, before and after the arranger; cross-part note pairs per step.

| | tritones | minor 9ths | hook notes doubled | grooves over 1% tritones | pitched notes |
|---|---|---|---|---|---|
| as dealt (all five passes on) | 2.59% | 1.40% | 60.4% | 70% | 61,994 |
| rule Q only | 1.77% | 1.36% | 60.0% | 56% | |
| rule T only | 0.21% | 1.35% | 60.4% | 2% | |
| rule N only | 2.46% | 0.11% | 62.0% | 68% | |
| **Q + T + N** | **0.21%** | **0.12%** | 61.2% | **2%** | 61,808 |
| records' peaks / Wim's 4★ | 0.7% / 0.6% | (0.9% with major 7ths) | 79% / 74% | | |

### v0.1 (same day): a note never yields to a weaker note

Reading v0's output note by note on Wim's grooves showed real fixes (a D flat held 15 steps over F minor; the flat
7th of a IV9 that does not pull) and real damage: the fifth taken out of guitar, keys and hook to dodge a chromatic
bass approach; the chord's third taken from the guitar to keep a colour sixth in the keys; roots moved off the root;
the hook's dominant 7th moved against the bass's third on a real V. In 200 grooves, 389 of v0's 4,431 comping moves
started on a root, 503 on a fifth, 962 on a third. Cause: rank went by PART only.

Rule W: every note has a weight in its chord (root 4, third and fifth 3, seventh 2, anything else 1) and never yields
to a weaker note of another part; rank decides only between equals. A real dominant's third-seventh tritone stays
between any parts. Landings prefer chord tones proper, then the key, and a step over a leap.

| | tritones | minor 9ths | comping moves | of them from root / third / fifth | hook moves | notes left out |
|---|---|---|---|---|---|---|
| as dealt | 2.59% | 1.40% | | | | |
| v0 | 0.21% | 0.12% | 4,431 | 389 / 962 / 503 | 158 | 186 |
| **v0.1** | **1.17%** | **0.77%** | 2,473 | 20 / 34 / 192 | 54 | 92 |
| records' peaks | 0.7% | (0.9% with major 7ths) | | | | |

v0.1 lands near the records instead of far below them, with half the moves; 90% of its moves are a seventh or a
colour tone giving way. Still open: strings out-of-key rose 1.54 -> 2.79% (landings on a borrowed chord's own tones);
the hook's avoid note against a bass third still moves the hook (2 notes in w1's bar 8).

Read it honestly:
- The numbers move because the rules target exactly what the ruler counts. **This is not a listening result.**
- v0 lands BELOW the records on tritones and minor ninths. Records are not at zero; this may be too clean. The
  rules need a strength dial (held and on-beat clashes only) and Wim's ear.
- Doubling barely moved (60 → 61%): avoiding clashes is not the same as agreeing. That needs its own positive rule.
- About 9% of comping notes changed pitch, 0.3% were left out. What that does to each card's character is unheard.
- Strings out-of-key rose 1.54 → 1.97%: landings can leave the key. The landing search should prefer scale tones.

## How the prototype is heard (v1.906)

`arrPlan()` plans the groove's 8 bars silently in the app (about 40 ms in desktop Chrome), arranges that score and
keeps the difference as a lookup: (part, loop step, written pitch) → arranged pitch. With `ARR_ON` the keys, strings,
guitar and hook voices look their pitch up after writing the note log, so every guard and pass still sees the written
pitch and the band makes the decisions the plan made. The plan is made at the band's real start (`arrAtStart`) with
the same dice as playback (`ARR_SEED`). Checked in Chrome over one full loop: 21 of 25 planned changes sounded on
`w1`, 32 of 39 on `w10`, 18 of 19 on `r23`; none on the as-dealt side. Limits: only the first pass of the loop is
planned; the strings' chord glides keep their written targets.

On Wim's 23 rated grooves (`node tools/lab/arrange_saved.mjs`): tritones ≤ 2★ 2.69% → 0.36%, 3★ 1.69 → 0.34, 4★
1.59 → 0.11. Per groove the link between stars and clashes is loose (4★ #17 and #23 sit above 3%).

## Ideas from other software (researched 2026-12-17)

Arranger keyboards, Band-in-a-Box, Synfire, Logic's Session Players and DirectMusic avoid clashes mostly BY
CONSTRUCTION: each part gets a role and a conversion table; none was found checking parts against each other
afterwards. To take: a held-note rule per card as data (Yamaha's retrigger rule: stop / pitch shift / pitch shift to
root / retrigger / retrigger to root); a per-part chord view (bass and guitar see a triad, keys see the 7th and 9th);
card variants by chord length and a card checker (Band-in-a-Box); early/late per part and a strength dial down to off
(Synfire); pushes and holds marked on the chord plan; a card may refuse a chord type (DirectMusic).
**Direction after the ear test:** rules by construction first, the clash check as the safety net.

## Open design choice (Wim, 2026-12-17): the progression before the bassline?

Under the hood the world settles a progression first and the bass is written to it; for the ear the order stays
drums, then the bass alone (the entrance Wim likes), now already walking the changes. The CHORDS step becomes "pick
the keys card, or swap to a progression that fits this bassline". Not built.

## Build order (each stage keeps the old engine one switch away)

0. **Now:** the arranger in the lab (done, v0). Next: make it audible as a TODAY A/B before building further.
1. **Play from the score**, no sound change, proven note for note. Open questions: flourishes, song mode and the
   turnaround are decided mid-play; compile speed on the A56; edits land on the next bar.
2. **The arranger in the app**, between writing and playing. Blind test: old engine vs new on 20 grooves.
3. **Retire the old repairs** one at a time, each with the lab showing nothing got worse.
4. **Chord quality per world**, then the new note language: hooks as scale melodies, then strings.
5. **The dealer uses the judge.**

## What carries over from the simplification

The chord track and `legal()`; the lab, the frozen grooves, parity; the per-instrument policies in 50g-50k (bass
lands on chord tones proper, strings slide, guitar mutes), which become the arranger's "how a part yields"; the
TODAY items. Known faults in the passes to fix on the way are listed in `docs/archive/handoffs/handoff-next-chat-2026-12-18.md`.
