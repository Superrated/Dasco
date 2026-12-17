# Bass migration — lab proof (2026-12-17)

Branch `work/bass-migration`, beta v1.903. Step 5 of the simplification: `src/js/50j-basspass.js`, flag `BASSPASS_OLD`.
All numbers from tools in this repo; lab seeds 1000 + 7919·i, i < 200. Nothing here is a listening result.

## 1. What the pass does

`bassNote` hands the pitch that will sound to the pass, which judges it at every step it rings against the chord
track (`legal()`), and replaces `chordFix` there.

| the note | what happens |
|---|---|
| long, misses the chord at its attack | moves to the nearest chord tone proper (root, third, fifth, seventh) |
| held over a change into a chord it misses | re-voiced at the change with a slide, or ends there if almost over |
| pushed (legal in the chord that arrives within two steps) | stays: an anticipation |
| one step long | stays: figure tones are free (Wim, 2026-12-15) |
| approach vocabulary, ghosts, pedal bars, band hit / turnaround walk / flourish / end hit | untouched, old path |
| locked, MINE, own-written, fixed, anchored, AUTO, FOLLOW OFF/HOME, chords not picked yet | untouched, old path |

## 2. The bass under the law (`node tools/lab/bass_legal.mjs --n=200`, 9,859 bass notes)

Notes that miss the chord at their attack, outside the flourish turn window and not pushed:

| class | notes | `BASSPASS_OLD` | pass on |
|---|---|---|---|
| long line notes (the pass may move these) | 3,422 | 21 | **0** |
| one-step figure tones (free) | 4,570 | 31 | 32 |
| approach vocabulary (free) | 151 | 97 | 97 |
| band devices (band hit, walk, flourish, generated approach) | 978 | 275 | 275 |
| pedal bars | 477 | 2 | 2 |
| ghosts | 261 | 0 | 0 |

No long line note rang into a chord it misses after a legal attack in these 200 grooves, on either side: the
held-over-a-change branch is covered by tests, not by this run.

Flag identity: with `BASSPASS_OLD` on, all 200 grooves equal the pre-change code note for note.

## 3. Before/after, same seeds (`tools/lab/beforeafter.py`, 200 grooves)

178/200 grooves note-identical; changed per part: bass 22, keys 0, guitar 0, hook 0, strings 0.

| part | out-of-key % | held over change % (strict, pooled) |
|---|---|---|
| bass | 7.62 → 7.09 | 0.97 → 0.92 |
| keys, guitar, hook, strings | unchanged | unchanged |
| cross-layer close rubs / 100 pairs | 1.25 → 1.24 | |
| cross-layer tritones / 100 pairs | 2.61 → 2.60 | |

The 22 changed grooves by bass card: MOOG SEQUENCE 13, OCTAVE DISCO 5, and one each of STRUT GROOVE, TIGHT FUNK,
DUB HOLD, OFFBEAT HOUSE. MOOG is the sequencer style: one fixed shape moved with the chord root, so the shape's
minor third lands on a major chord (and the reverse) while the keys play the chord's own third.

## 4. Frozen-groove scorecard (Chrome `scorecard.py run`, same tool both sides)

| part | out-of-key % | chord tone on beat % | rub % | clash % |
|---|---|---|---|---|
| bass | 8.2 → **7.1** | 95.1 → **95.3** | 2.6 → 2.6 | 6.6 → 6.6 |
| keys, guitar, hook, strings | unchanged | unchanged | unchanged | unchanged |

FIT table unchanged (110 contacts, 10 offenders, 5 hard). `tools/lab/parity.py`: Node = Chrome 24/24.

## 5. What the frozen grooves show

| groove | old (`chordFix`) | pass on |
|---|---|---|
| scorecard 7393, bars 3-4, C major 9 | nine bass notes on B: the **root** pulled a semitone down onto the major seventh | the root C |
| scorecard 8965, bar 8, B9 (the turn) | D, the moog shape's minor third on a major chord | D sharp, the chord's third |
| Wim's ITALO #23, bars 2 and 6, C minor 9 | one long D (out of key): the minor third pulled onto the ninth | E flat, the chord's third |

`chordFix` pulls a scale note onto any out-of-scale chord tone a semitone away. It does not know which tone the
bass is playing, so it can pull the root off the root. Wim's LIVE #22, HOUSE #21 and HOUSE #17: bass identical.

TODAY items (both replay saved grooves, bass the only difference): `bass-pass-root` (7393), `bass-pass-italo` (#23).

## 6. Not done

- No TODAY item on a fresh MOOG deal: a dealt item cannot be checked in Node (`tnSetup` needs audio).
- The one-step figure tones that miss the chord (32 of 4,570) are untouched, by the 2026-12-15 ruling.
- The band devices (275 misses) are next-chord anticipations and generated approaches, also untouched.
