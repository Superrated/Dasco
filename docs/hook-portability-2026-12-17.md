# Hook portability test (plan of attack 1.3) — 2026-12-17

Tools: `node tools/lab/portability.mjs --worlds=live,boogie,italo,cosmic,french,ny > port.json` (about 11 min),
`python3 tools/lab/portability.py port.json --md=report.md`. Built on beta v1.902 (hooks in `data/hooks.json`).
Every one of the 94 hook cards, played in all 6 scales × each world's own progressions plus 6 borrowed-chord ones,
over one fixed band per world (a seeded deal): 49,162 plans. The dealer's own scale guards are applied (a
progression it would never deal in a scale is skipped). Measurement only: no card changed, none parked.

## What it says

1. **Landing is not the problem today; it is ~100% by construction.** 93 of 94 cards are written as chord tones
   and the hook pass keeps them legal, so landing notes always fit. This column becomes the real gate once the
   cards are scale melodies (plan 4.1–4.3). Run this test again then: that is what it was built for.
2. **The melodies jump.** Library mean 60% leaps (moves of 5+ semitones) against records' ~25%. Per role: MELODY
   44%, LINE 50%, CALL 55%, RIFF 64%, CHOP 65%, PIANO 68%, ARP 69%, STAB 74%. (Arps leap by nature; the target
   is for melodies and calls.) Same finding as the diagnosis (48% leaps on dealt grooves, flourishes included here).
3. **The clashes sit in two places:** the harmonic minor scale (10% of hook notes a semitone from another part,
   against 5–8% elsewhere), and the progressions with a major V or a borrowed chord: PHILLY FALL 14%, DRAMA LIFT
   12%, HALF-DIM TURN 12%, SOUL TURN 11%, CINEMA 11%. Out-of-key notes peak on FIFTHS HOME (18%), MIDNIGHT SOUL
   (12%) and TWO-FIVE (8%). That is stage 3 (chord qualities, borrowed chords bring their scale), not the cards.
4. **Only 2 of 94 cards hold up everywhere** on this proposal's line (worst-tenth clash ≤ 15%, leaps ≤ 35%):
   HALF LIGHT (melody) and CALL & LICK (piano). The bottom of the ranking (worst-tenth clash 29–38%):
   LONG NOTE, LATE STAB, MOVE STAB WARM, STRUT STAB, GAP FILLER, BASS CALL, ONE NOTE SPACE, SPACE THEME SOFT,
   CHORD TOP, LATE CHOP SPARSE.

## Caveats

- One band per world: a card's clash depends on the parts it meets. The ranking reads one deal per world.
- "Rest bars" counts bars without a hook onset in 8 (breathing); motif repeats count repeated 3-note shapes.
- The thresholds and the ranking order are a proposal. Parking cards is Wim's call (plan 4.3); better asked
  after the scale-melody conversion, when landing means something.

## Full results

94 cards, 49162 plans (6 worlds x 6 scales x the dealer's progressions + borrowed ones; the dealer's own scale guards applied).
Hold up everywhere (worst-tenth landing >= 80%, worst-tenth clash <= 15%, leaps <= 35%): **2 of 94**.
Library means: leaps   60% (records ~25%), motif repeats   74% (records ~65%), clash    7%, landing   99%.
Ranking and thresholds are a proposal for Wim (plan 4.3); nothing is parked by this report.

| scale | plans | clash | out of key |
|---|---|---|---|
| harmonic | 8554 |   10% |    3% |
| phrygian | 8554 |    8% |    5% |
| ionian | 8554 |    7% |    2% |
| dorian | 7426 |    7% |    1% |
| aeolian | 8648 |    6% |    4% |
| mixolydian | 7426 |    5% |    2% |

| progression | plans | clash | out of key |
|---|---|---|---|
| PHILLY FALL | 376 |   14% |    5% |
| DRAMA LIFT | 3384 |   12% |    1% |
| HALF-DIM TURN | 564 |   12% |    3% |
| CINEMA | 376 |   11% |    4% |
| DESCENDING BASS | 564 |   11% |    2% |
| SOUL TURN | 3384 |   11% |    1% |
| DREAMER | 1128 |   11% |    0% |
| CITY NIGHTS | 564 |   10% |    0% |
| GOSPEL PULL | 564 |   10% |    4% |
| SPACE LIFT | 564 |   10% |    0% |
| COSMIC SIXTH | 376 |   10% |    4% |
| MIDNIGHT SOUL | 376 |   10% |   12% |
| UPTOWN | 564 |   10% |    0% |
| NEON | 564 |    9% |    0% |
| TENSION | 564 |    9% |    0% |
| MIDNIGHT DRIVE | 564 |    9% |    0% |
| FRENCH FILTER | 564 |    8% |    0% |
| ITALO DRAMA | 564 |    8% |    0% |
| TRIAD SHUTTLE | 564 |    8% |    0% |
| DEEP GROOVE | 1128 |    8% |    0% |
| TWO-FIVE | 3384 |    8% |    8% |
| BORROWED SUN | 2256 |    8% |    4% |
| COSMIC | 564 |    8% |    0% |
| PEDAL DEEP | 1128 |    7% |    1% |
| UPLIFT | 1128 |    7% |    0% |
| ROOFTOP | 564 |    7% |    0% |
| STAR GLOW | 564 |    7% |    3% |
| FIFTHS HOME | 564 |    7% |   18% |
| VOYAGE | 470 |    7% |    3% |
| BOOGIE TURN | 564 |    6% |    5% |
| GOSPEL WALK | 3384 |    6% |    8% |
| GOSPEL LIFT | 564 |    6% |    1% |
| BOOGIE | 3384 |    5% |    1% |
| MOODY | 1692 |    5% |    0% |
| MAJOR SHUTTLE | 1128 |    5% |    3% |
| SUNSET LOOP | 564 |    5% |    2% |
| SUS FLOAT | 752 |    5% |    2% |
| DORIAN STRUT | 1692 |    4% |    3% |
| DORIAN HOLD | 564 |    4% |    3% |
| SIX SHUTTLE | 752 |    4% |    2% |
| BOOGIE THIRTEEN | 564 |    4% |    4% |
| LATE NIGHT | 1128 |    4% |    0% |
| SLOW BURN | 1128 |    3% |    0% |
| HOUSE HOLD | 1128 |    3% |    0% |
| SUNNY DORIAN | 1128 |    3% |    3% |
| SUS CHORUS | 564 |    2% |    3% |
| ONE-CHORD TRANCE | 564 |    2% |    0% |

| # | card | role | land | land worst 10% | clash | clash worst 10% | out of key | leaps | motif repeats | rest bars | holds | fails most in |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | SHADOW LINE | LINE |  100% |  100% |    3% |    8% |    4% |   60% |   89% | 3.8 | **no** | ionian, harmonic · SOUL TURN, BOOGIE |
| 2 | BASS GLOW | RIFF |  100% |  100% |    3% |    8% |    4% |   60% |   90% | 3.8 | **no** | harmonic, ionian · DRAMA LIFT, TWO-FIVE |
| 3 | SHADOW GLOW | RIFF |  100% |  100% |    3% |    8% |    4% |   60% |   90% | 3.8 | **no** | harmonic, ionian · DRAMA LIFT, TWO-FIVE |
| 4 | OCTAVE SHADOW | RIFF |  100% |  100% |    3% |    8% |    4% |   69% |   88% | 3.8 | **no** | harmonic, phrygian · SOUL TURN, TWO-FIVE |
| 5 | WAH RIFF FIT | RIFF |  100% |  100% |    3% |    9% |    0% |   75% |   92% | 0.0 | **no** | harmonic, ionian · TWO-FIVE, DRAMA LIFT |
| 6 | HOUSE PIANO | PIANO |   99% |  100% |    4% |    9% |    5% |   59% |   31% | 0.0 | **no** | harmonic, ionian · SUS FLOAT, DRAMA LIFT |
| 7 | ARCH MOTIF | RIFF |   95% |   85% |    4% |   10% |    0% |   36% |   95% | 0.0 | **no** | harmonic, phrygian · DORIAN STRUT, MAJOR SHUTTLE |
| 8 | ONE NOTE STAB | RIFF |   -   |   -   |    3% |   10% |    6% |   48% |   17% | 3.8 | **no** | harmonic, ionian · GOSPEL WALK, UPTOWN |
| 9 | OFFBEAT SHOTS | STAB |   -   |   -   |    5% |   11% |    6% |   48% |   25% | 0.0 | **no** | harmonic, ionian · DREAMER, BOOGIE |
| 10 | GAP RIFF | RIFF |   -   |   -   |    4% |   12% |    0% |   55% |   91% | 0.0 | **no** | phrygian, harmonic · TWO-FIVE, SOUL TURN |
| 11 | SHADOW ANSWER | RIFF |   -   |   -   |    4% |   12% |    5% |   50% |   85% | 3.8 | **no** | harmonic, ionian · DRAMA LIFT, TWO-FIVE |
| 12 | HOUSE PIANO STABS | PIANO |  100% |  100% |    6% |   12% |    5% |   68% |   27% | 0.0 | **no** | phrygian, harmonic · TWO-FIVE, HALF-DIM TURN |
| 13 | STRING RUN EARLY | RIFF |   97% |   78% |    4% |   12% |    0% |   70% |   92% | 0.0 | **no** | dorian, phrygian · GOSPEL WALK, DORIAN STRUT |
| 14 | SHADOW STABS | RIFF |  100% |  100% |    4% |   12% |    5% |   75% |   83% | 3.8 | **no** | harmonic, ionian · SOUL TURN, DRAMA LIFT |
| 15 | OCTAVE POP | RIFF |  100% |  100% |    3% |   12% |    5% |   88% |   82% | 3.8 | **no** | harmonic, ionian · DRAMA LIFT, SIX SHUTTLE |
| 16 | MACHINE ARP SPARSE | ARP |  100% |  100% |    3% |   12% |    2% |   97% |   67% | 0.1 | **no** | harmonic, aeolian · DRAMA LIFT, SOUL TURN |
| 17 | ROLLED CHORDS | PIANO |  100% |   98% |    6% |   13% |    6% |  100% |   78% | 0.0 | **no** | mixolydian, dorian · BOOGIE, DEEP GROOVE |
| 18 | HALF LIGHT | MELODY |  100% |  100% |    5% |   13% |    2% |   21% |   94% | 1.8 | yes | harmonic, dorian · DRAMA LIFT, SOUL TURN |
| 19 | TWO-HAND BOUNCE | PIANO |   99% |   96% |    6% |   13% |    4% |   86% |   52% | 0.0 | **no** | phrygian, dorian · TWO-FIVE, MIDNIGHT SOUL |
| 20 | SLAP POPS | RIFF |   97% |   89% |    7% |   14% |    0% |   55% |   93% | 0.0 | **no** | phrygian, harmonic · TWO-FIVE, GOSPEL WALK |
| 21 | FIFTH BOUNCE | RIFF |   97% |   89% |    6% |   14% |    0% |   57% |   94% | 0.0 | **no** | phrygian, aeolian · MAJOR SHUTTLE, DORIAN STRUT |
| 22 | CHICAGO NUDGE | PIANO |  100% |   98% |    7% |   14% |    4% |   65% |   23% | 0.0 | **no** | phrygian, dorian · BOOGIE, MIDNIGHT DRIVE |
| 23 | ITALO TRIPLETS | PIANO |  100% |  100% |    7% |   14% |    4% |   67% |   24% | 0.0 | **no** | phrygian, harmonic · SOUL TURN, DREAMER |
| 24 | CALL & LICK | PIANO |   99% |   95% |    8% |   14% |    4% |   33% |   61% | 0.0 | yes | mixolydian, phrygian · TWO-FIVE, FIFTHS HOME |
| 25 | FIRST BREATH | MELODY |  100% |  100% |    5% |   14% |    2% |   45% |   90% | 1.8 | **no** | harmonic, phrygian · DRAMA LIFT, SOUL TURN |
| 26 | EITHER SIDE | PIANO |   -   |   -   |    7% |   14% |    5% |   67% |   15% | 0.0 | **no** | phrygian, harmonic · HALF-DIM TURN, TWO-FIVE |
| 27 | SHADOW POP | RIFF |  100% |  100% |    4% |   14% |    5% |   75% |   83% | 3.8 | **no** | harmonic, ionian · SOUL TURN, DRAMA LIFT |
| 28 | VOCAL HOOK 2 | MELODY |  100% |  100% |    5% |   14% |    2% |   97% |   64% | 0.0 | **no** | phrygian, harmonic · DRAMA LIFT, SOUL TURN |
| 29 | CALL LICK SPARSE | CALL |  100% |  100% |    4% |   14% |    2% |   97% |   63% | 0.1 | **no** | harmonic, phrygian · DRAMA LIFT, TWO-FIVE |
| 30 | GOSPEL FILL | PIANO |   99% |   98% |    8% |   15% |    4% |   44% |   56% | 0.0 | **no** | mixolydian, phrygian · TWO-FIVE, BOOGIE |
| 31 | GOSPEL PUSH | PIANO |  100% |  100% |    7% |   15% |    4% |   69% |   20% | 0.0 | **no** | ionian, phrygian · TWO-FIVE, HALF-DIM TURN |
| 32 | MOVE STAB | PIANO |   99% |   96% |    7% |   15% |    5% |   64% |    8% | 0.0 | **no** | phrygian, dorian · SLOW BURN, HOUSE HOLD |
| 33 | SAMPLED SOUL | MELODY |   99% |   95% |    5% |   15% |    3% |   21% |   81% | 0.0 | **no** | phrygian, aeolian · SUS FLOAT, MOODY |
| 34 | OCTAVE PULSE | RIFF |   98% |   90% |    5% |   16% |    0% |   94% |   93% | 0.1 | **no** | phrygian, harmonic · BORROWED SUN, BOOGIE |
| 35 | OPEN WINDOW | MELODY |  100% |  100% |    5% |   16% |    2% |   25% |   92% | 1.8 | **no** | harmonic, dorian · DRAMA LIFT, UPTOWN |
| 36 | CASCADE WARM | ARP |  100% |  100% |    6% |   16% |    2% |   75% |   83% | 0.0 | **no** | harmonic, phrygian · DRAMA LIFT, SOUL TURN |
| 37 | SLOW SMILE | MELODY |  100% |  100% |    6% |   17% |    2% |   50% |   76% | 1.8 | **no** | harmonic, ionian · DRAMA LIFT, TWO-FIVE |
| 38 | DOWN ARP | ARP |  100% |  100% |    7% |   17% |    2% |   52% |   90% | 0.0 | **no** | harmonic, aeolian · DRAMA LIFT, TWO-FIVE |
| 39 | FOURTHS RIFF | RIFF |   98% |   89% |    7% |   17% |    0% |   62% |   94% | 0.0 | **no** | phrygian, aeolian · GOSPEL WALK, DORIAN STRUT |
| 40 | WAH RIFF | RIFF |   96% |   89% |    7% |   17% |    0% |   69% |   93% | 0.0 | **no** | phrygian, harmonic · BORROWED SUN, BOOGIE |
| 41 | ROLLING ARP | ARP |   98% |   92% |    7% |   17% |    2% |   76% |   89% | 0.0 | **no** | phrygian, ionian · TWO-FIVE, BOOGIE |
| 42 | GAP CHOP | CHOP |   98% |   83% |    8% |   17% |    3% |   80% |   87% | 0.0 | **no** | harmonic, phrygian · TWO-FIVE, SIX SHUTTLE |
| 43 | GOSPEL ROLLS | PIANO |  100% |   98% |    8% |   17% |    5% |   88% |   54% | 0.0 | **no** | dorian, mixolydian · BOOGIE, DEEP GROOVE |
| 44 | FIFTH BOUNCE SPARSE | CALL |  100% |  100% |    6% |   17% |    2% |   98% |   59% | 0.1 | **no** | harmonic, ionian · DRAMA LIFT, DREAMER |
| 45 | VOCAL HOOK | MELODY |  100% |  100% |    8% |   18% |    3% |   25% |   86% | 0.0 | **no** | phrygian, mixolydian · DRAMA LIFT, SOUL TURN |
| 46 | LONG CLIMB | ARP |   98% |   94% |    9% |   18% |    2% |   14% |   97% | 0.0 | **no** | ionian, aeolian · DRAMA LIFT, SIX SHUTTLE |
| 47 | MACHINE ARP | ARP |   99% |   97% |    8% |   18% |    2% |   95% |   96% | 0.0 | **no** | dorian, phrygian · TWO-FIVE, BOOGIE |
| 48 | BROKEN OCTAVES | ARP |   99% |   97% |    7% |   18% |    3% |  100% |   97% | 0.0 | **no** | phrygian, dorian · TWO-FIVE, MOODY |
| 49 | LATE SUMMER | MELODY |  100% |  100% |    6% |   18% |    3% |   30% |   75% | 0.0 | **no** | phrygian, harmonic · DRAMA LIFT, SOUL TURN |
| 50 | ONE NOTE | CHOP |   95% |   81% |    6% |   18% |    3% |   45% |   94% | 0.0 | **no** | harmonic, phrygian · TWO-FIVE, SIX SHUTTLE |
| 51 | DOTTED ARP FIT | ARP |  100% |  100% |    7% |   18% |    4% |   71% |   74% | 0.0 | **no** | dorian, harmonic · TWO-FIVE, DRAMA LIFT |
| 52 | DOTTED ARP | ARP |  100% |  100% |    8% |   18% |    2% |   76% |   87% | 0.0 | **no** | harmonic, aeolian · TWO-FIVE, SUS FLOAT |
| 53 | PING PONG | CHOP |   98% |   92% |    8% |   19% |    2% |   75% |   90% | 0.0 | **no** | ionian, phrygian · DRAMA LIFT, GOSPEL WALK |
| 54 | CASCADE | ARP |  100% |  100% |    8% |   19% |    2% |   48% |   96% | 0.0 | **no** | harmonic, aeolian · TWO-FIVE, DRAMA LIFT |
| 55 | SPACE ARP | ARP |   99% |   96% |    9% |   19% |    2% |   50% |   88% | 0.0 | **no** | mixolydian, dorian · TWO-FIVE, BOOGIE |
| 56 | OFFBEAT RUN | ARP |   -   |   -   |    8% |   19% |    2% |   71% |   95% | 0.0 | **no** | harmonic, ionian · DRAMA LIFT, SOUL TURN |
| 57 | THREE AGAINST FOUR | ARP |   99% |   94% |    8% |   19% |    1% |   95% |   96% | 0.0 | **no** | ionian, phrygian · DRAMA LIFT, GOSPEL WALK |
| 58 | GAP FILLER | CALL |   -   |   -   |    9% |   19% |    3% |   29% |   82% | 0.0 | **no** | harmonic, aeolian · SOUL TURN, DRAMA LIFT |
| 59 | SPACE THEME | MELODY |   99% |   95% |   10% |   19% |    1% |   19% |   88% | 0.0 | **no** | phrygian, aeolian · BORROWED SUN, SIX SHUTTLE |
| 60 | STRING RUN | LINE |   99% |   94% |   10% |   19% |    2% |   30% |   86% | 0.0 | **no** | ionian, mixolydian · TWO-FIVE, SOUL TURN |
| 61 | LATE CHOP | CHOP |   93% |   71% |    9% |   20% |    3% |   73% |   90% | 0.0 | **no** | harmonic, phrygian · TWO-FIVE, BORROWED SUN |
| 62 | HIGH WHISTLE | CALL |   98% |  100% |    8% |   20% |    2% |    9% |   78% | 0.0 | **no** | phrygian, ionian · BOOGIE, SOUL TURN |
| 63 | ONE LOOK | MELODY |  100% |  100% |    5% |   20% |    4% |   33% |   87% | 3.8 | **no** | phrygian, dorian · TWO-FIVE, DRAMA LIFT |
| 64 | REPEAT AND LEAP | CALL |   98% |   88% |    9% |   20% |    3% |   58% |   83% | 0.0 | **no** | phrygian, harmonic · BORROWED SUN, TWO-FIVE |
| 65 | WHISTLE SOFT | MELODY |  100% |  100% |    6% |   20% |    3% |   79% |   30% | 0.3 | **no** | ionian, mixolydian · MAJOR SHUTTLE, PHILLY FALL |
| 66 | SWELL LINE | LINE |  100% |  100% |    8% |   20% |    2% |   92% |   49% | 0.0 | **no** | phrygian, ionian · SOUL TURN, BOOGIE |
| 67 | PULSE ARP | ARP |   98% |   95% |    8% |   21% |    2% |   42% |   89% | 0.0 | **no** | phrygian, aeolian · DRAMA LIFT, TWO-FIVE |
| 68 | BROKEN ARP | ARP |  100% |  100% |   10% |   21% |    2% |   64% |   87% | 0.0 | **no** | harmonic, aeolian · TWO-FIVE, SUS FLOAT |
| 69 | PEDAL ARP | ARP |  100% |  100% |    9% |   21% |    2% |   86% |   97% | 0.0 | **no** | harmonic, aeolian · TWO-FIVE, DREAMER |
| 70 | MOTIF FOUR | MELODY |  100% |  100% |    9% |   21% |    6% |   30% |   88% | 0.0 | **no** | phrygian, ionian · BOOGIE, DRAMA LIFT |
| 71 | QUESTION | CALL |   99% |  100% |    9% |   21% |    3% |   30% |   82% | 0.0 | **no** | phrygian, harmonic · DRAMA LIFT, TWO-FIVE |
| 72 | HORN LINE | LINE |   99% |   94% |   11% |   21% |    3% |   30% |   82% | 0.0 | **no** | phrygian, mixolydian · TWO-FIVE, SLOW BURN |
| 73 | FRENCH STAIRS | MELODY |  100% |  100% |    9% |   21% |    3% |   49% |   82% | 0.0 | **no** | dorian, harmonic · DRAMA LIFT, SUS FLOAT |
| 74 | CHICAGO STRAIGHT | STAB |   -   |   -   |    6% |   21% |    3% |   96% |   64% | 0.0 | **no** | harmonic, ionian · DRAMA LIFT, SOUL TURN |
| 75 | FUNKY MELODY | MELODY |   99% |  100% |    9% |   22% |    2% |   33% |   86% | 0.0 | **no** | phrygian, mixolydian · DRAMA LIFT, BOOGIE |
| 76 | ANTICIPATE | MELODY |  100% |  100% |   11% |   22% |    2% |   39% |   85% | 0.0 | **no** | phrygian, harmonic · DRAMA LIFT, TWO-FIVE |
| 77 | EASY DOES IT | MELODY |  100% |  100% |    7% |   22% |    2% |   49% |   90% | 1.8 | **no** | harmonic, ionian · DRAMA LIFT, SOUL TURN |
| 78 | ARCH SPARSE | MOTIF |  100% |  100% |    5% |   22% |    1% |   99% |   89% | 1.8 | **no** | harmonic, phrygian · SOUL TURN, TWO-FIVE |
| 79 | ANSWER CHOP | CHOP |  100% |  100% |   11% |   24% |    3% |   51% |   87% | 0.0 | **no** | harmonic, aeolian · TWO-FIVE, DREAMER |
| 80 | ECHO CALL | CALL |   98% |  100% |   10% |   24% |    3% |   37% |   84% | 0.0 | **no** | phrygian, aeolian · DRAMA LIFT, TWO-FIVE |
| 81 | TWO NOTE | CALL |   95% |   80% |   10% |   25% |    3% |   27% |   76% | 0.0 | **no** | aeolian, phrygian · GOSPEL WALK, BOOGIE |
| 82 | ECHO CALL | CALL |   -   |   -   |    7% |   25% |    2% |   58% |   57% | 0.0 | **no** | harmonic, ionian · DRAMA LIFT, SOUL TURN |
| 83 | SAMPLED SOUL SPARSE | CALL |  100% |  100% |    8% |   25% |    5% |   67% |   30% | 0.0 | **no** | ionian, phrygian · TWO-FIVE, SOUL TURN |
| 84 | QUIET FLOOR | MELODY |  100% |  100% |    8% |   25% |    2% |   70% |   82% | 1.8 | **no** | harmonic, aeolian · SOUL TURN, DRAMA LIFT |
| 85 | LONG NOTE | LINE |  100% |  100% |   15% |   29% |    3% |   39% |   62% | 0.0 | **no** | ionian, mixolydian · TWO-FIVE, DRAMA LIFT |
| 86 | LATE STAB | CALL |   -   |   -   |   13% |   29% |    3% |   65% |   63% | 0.0 | **no** | harmonic, ionian · BOOGIE, GOSPEL PULL |
| 87 | MOVE STAB WARM | STAB |   -   |   -   |    9% |   29% |    3% |   87% |   65% | 0.0 | **no** | harmonic, ionian · SOUL TURN, DRAMA LIFT |
| 88 | STRUT STAB | STAB |   -   |   -   |   13% |   30% |    2% |   65% |   76% | 0.0 | **no** | harmonic, ionian · TWO-FIVE, DRAMA LIFT |
| 89 | GAP FILLER | CALL |   96% |   75% |   15% |   33% |    3% |   48% |   69% | 4.0 | **no** | dorian, phrygian · TWO-FIVE, BOOGIE |
| 90 | BASS CALL | CALL |  100% |  100% |   11% |   33% |    3% |   64% |   59% | 6.2 | **no** | harmonic, ionian · DRAMA LIFT, SPACE LIFT |
| 91 | ONE NOTE SPACE | CALL |   -   |   -   |    8% |   33% |    1% |   65% |   48% | 1.8 | **no** | harmonic, ionian · SOUL TURN, DRAMA LIFT |
| 92 | SPACE THEME SOFT | MELODY |  100% |  100% |   12% |   33% |    3% |   83% |   30% | 0.3 | **no** | harmonic, aeolian · SOUL TURN, TWO-FIVE |
| 93 | CHORD TOP | RIFF |   -   |   -   |    8% |   38% |    0% |   52% |   87% | 3.8 | **no** | phrygian, dorian · TWO-FIVE, DRAMA LIFT |
| 94 | LATE CHOP SPARSE | CALL |   -   |   -   |   15% |   38% |    3% |   71% |   33% | 0.0 | **no** | phrygian, harmonic · TWO-FIVE, DORIAN STRUT |
