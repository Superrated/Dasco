# The score engine — the design, and the tension-note rules (2026-12-17)

Wim's decision, 2026-12-17: one rewrite, done once, aimed at awesome grooves. This file is the plan for it.
Status: **the arranger prototype exists and is measured in the lab; nothing in playback has changed.**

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

Read it honestly:
- The numbers move because the rules target exactly what the ruler counts. **This is not a listening result.**
- v0 lands BELOW the records on tritones and minor ninths. Records are not at zero; this may be too clean. The
  rules need a strength dial (held and on-beat clashes only) and Wim's ear.
- Doubling barely moved (60 → 61%): avoiding clashes is not the same as agreeing. That needs its own positive rule.
- About 9% of comping notes changed pitch, 0.3% were left out. What that does to each card's character is unheard.
- Strings out-of-key rose 1.54 → 1.97%: landings can leave the key. The landing search should prefer scale tones.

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
TODAY items. Known faults in the passes to fix on the way are listed in `docs/handoff-next-chat.md`.
