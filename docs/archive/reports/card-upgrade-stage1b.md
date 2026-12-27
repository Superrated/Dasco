# Card upgrade, stage 1b: the card matrix (2026-12-17, beta v1.911)

Read first: the verdict. Then the ranked list. Tables underneath are for reference. Notes only, no audio.

## Verdict

1. **The hook card is the lever, not the strings card.** Of the spread in hook x strings trouble, the hook card
   explains 49%, the strings card 14%, the particular pair 37% (that last share includes noise: 3 grooves per pair).
2. **A few declarations would fix most of it.** Parking the 10 worst hook cards takes the pairs in trouble (score
   above 10) from 19% to 11%; parking 15 takes it to 9%. A pair rule on the strings side alone ("no held or swelling
   strings under the 15 worst hooks") only gets 19% -> 17%.
3. **The worst hooks are the chord-playing piano hooks** (GOSPEL ROLLS / PUSH / FILL, HOUSE PIANO STABS, TWO-HAND
   BOUNCE, ITALO TRIPLETS): 90-120 notes in 8 bars, voiced where the strings live. The worst strings cards are the
   held and swelling ones (SWELL + DROP, SWELL, SWELL + HIT, GLIDING PAD): mean 8.4 against 5.1 for the rest.
   Caveat: a piano chord under a string pad is normal on records. "Crowding" there may be the sound of the style,
   not a fault. Wim's ear has to decide on that family before it is parked.
4. **Portability: harmonic minor is the hard scale for nearly every card** (hook rub 8.5% of its steps, against 4.4%
   in major). The short stab and chop hooks (STRUT STAB, LATE CHOP SPARSE, TWO NOTE, ONE NOTE STAB) rub most for
   their size; arps (MACHINE ARP, THREE AGAINST FOUR, LONG CLIMB) are the cleanest. No card plays out of key more
   than 1.3% of its notes.
5. **The ruler follows Wim's stars on rubs, not on tritones.** On his 23 rated grooves, the hook's own semitone rubs
   (one note outside the chord) are 5.4% at 4 stars, 7.2% at 3, 12.3% at 2 or fewer (n = 6 / 9 / 8). Tritones do not
   follow (5.4 / 9.9 / 6.7). The ranking below uses rubs and the strings measures only.
6. **The side lane on the note system** (`docs/archive/reports/note-system-check-2026-12-17.md`, with the raw corpus): we need only
   part of it. The playback already keeps hooks in the key, as the records do. The gap is the melody written inside
   the cards: records step 43% and leap 15%; Dasco hooks step 15% and leap 43%. Bug found and checked in the code:
   the 18 RIFF cards marked `stay` follow the chord (`followPitch` mode 'home' snaps the note worked out over the
   current chord, 00-core.js).

**For stage 2:** card format v2 = hook notes written as scale steps + one `follow: chord | key` per card (fixes the
stay bug) + range + relation to the hook. Start the proof (stage 3) with the piano family and the stab family above,
not with the melodic hooks: that is where the numbers are.

## Corpus fit per card (what can and cannot be done)

- **Hooks:** see the side lane (step/leap, passing notes, stay/follow: n = 41 instrument leads). Not density, rests
  or grid (HANDOFF standing rules).
- **Strings:** 89 of 271 files have a strings part we can name (86 by track name, the rest by GM 40-47); 164 have a
  GM 48-51 ensemble part, which in fan files is often a pad or a stand-in. So the corpus strings are usable only from
  the named parts (`tools/lab/corpus_strings_check.py`). Today's corpus fit per strings card (`strCorpK`) is two
  numbers, long-note share and colour share, and 25 short-note cards share one profile: the corpus cannot tell them
  apart that way. A real per-card fit would need role measures (held / stab / run / counter-line) on the 89 parts.
- **Bass, chords, arrangement:** not part of this upgrade (hook and strings cards only); not run.

## Method

- `tools/lab/matrix.mjs` + `tools/lab/matrix.py` (ruler) + `tools/lab/matrix_report.py` (tables). Every card gets a
  fixed seed, so it plays the same figure everywhere.
- **Portability:** 88 hook cards x 6 scales x 4 dealt grooves per world (italo, french, live; boogie parked):
  6,336 plans.
- **Pairs:** 88 hook cards x 59 strings cards, planned together (the strings react to the hook through the strings x
  hook seam in 50i-strpass.js, so they cannot be planned apart), one groove per world: 15,576 plans.
- **Hook rub** = % of the hook's sounding steps where it is a semitone or a minor 9th (not a major 7th) from another
  part, with at least one of the two notes outside the chord. **Strings trouble** = hookstr.py's hs_rub + hs_crowd.
- Limits: one dealt groove per world for the pairs; notes only; the stars check has n = 6-9 per group.

## Ranked hook cards (worst first: hook rub + strings trouble)

Median card: hook rub 6.2% of its steps, strings trouble 3.8. Wim's rated grooves, same hook-rub ruler: 4★ 5.4, 3★ 7.2, ≤2★ 12.3 (n = 6 / 9 / 8).

| # | hook card | hook rub (all parts) | worst scale | strings trouble (all strings cards) | out of key | notes / 8 bars |
|---|---|---|---|---|---|---|
| 1 | GOSPEL ROLLS | 7.0 | phrygian 11 | 22.1 | 0.0 | 96 |
| 2 | HOUSE PIANO STABS | 7.0 | phrygian 12 | 18.8 | 0.0 | 120 |
| 3 | GOSPEL PUSH | 7.1 | phrygian 13 | 18.5 | 0.4 | 90 |
| 4 | GOSPEL FILL | 9.6 | harmonic 15 | 14.9 | 0.2 | 68 |
| 5 | TWO-HAND BOUNCE | 8.9 | harmonic 13 | 14.4 | 0.1 | 104 |
| 6 | STRUT STAB | 15.7 | harmonic 19 | 7.3 | 0.1 | 20 |
| 7 | HORN LINE | 6.9 | harmonic 13 | 15.6 | 0.7 | 28 |
| 8 | SPACE THEME | 6.3 | harmonic 10 | 15.8 | 0.3 | 36 |
| 9 | VOCAL HOOK | 6.7 | phrygian 10 | 15.0 | 0.5 | 34 |
| 10 | FRENCH STAIRS | 6.0 | harmonic 9 | 14.7 | 0.1 | 28 |
| 11 | ITALO TRIPLETS | 6.4 | phrygian 11 | 13.5 | 0.0 | 108 |
| 12 | STRING RUN | 9.4 | harmonic 12 | 10.0 | 0.4 | 36 |
| 13 | ANTICIPATE | 8.8 | harmonic 10 | 10.4 | 0.1 | 33 |
| 14 | PING PONG | 9.4 | harmonic 12 | 9.4 | 0.5 | 54 |
| 15 | FUNKY MELODY | 6.0 | harmonic 9 | 12.4 | 0.4 | 36 |
| 16 | MOTIF FOUR | 7.5 | harmonic 11 | 10.7 | 0.2 | 32 |
| 17 | LATE CHOP SPARSE | 14.1 | dorian 17 | 3.5 | 0.1 | 8 |
| 18 | LONG NOTE | 9.2 | harmonic 14 | 8.1 | 1.2 | 14 |
| 19 | CALL & LICK | 6.9 | phrygian 10 | 10.0 | 0.5 | 64 |
| 20 | CHICAGO NUDGE | 6.3 | phrygian 11 | 9.8 | 0.0 | 108 |
| 21 | OPEN WINDOW | 7.8 | harmonic 13 | 7.9 | 0.4 | 30 |
| 22 | SAMPLED SOUL | 3.7 | harmonic 8 | 11.7 | 0.6 | 26 |
| 23 | HOUSE PIANO | 6.7 | harmonic 10 | 8.5 | 0.2 | 86 |
| 24 | TWO NOTE | 12.3 | harmonic 21 | 2.6 | 0.9 | 20 |
| 25 | EITHER SIDE | 9.5 | phrygian 15 | 4.6 | 0.0 | 84 |
| 26 | SWELL LINE | 9.4 | mixolydian 12 | 4.7 | 0.6 | 10 |
| 27 | ONE NOTE STAB | 10.8 | harmonic 22 | 2.9 | 0.0 | 48 |
| 28 | EASY DOES IT | 6.9 | harmonic 9 | 5.8 | 0.2 | 18 |
| 29 | MOVE STAB | 6.3 | phrygian 11 | 6.3 | 0.0 | 54 |
| 30 | REPEAT AND LEAP | 9.1 | harmonic 14 | 3.3 | 1.2 | 30 |
| 31 | GAP FILLER | 10.0 | harmonic 15 | 2.2 | 0.4 | 26 |
| 32 | LATE SUMMER | 7.3 | harmonic 11 | 4.8 | 0.5 | 20 |
| 33 | FIRST BREATH | 6.1 | harmonic 12 | 5.9 | 0.8 | 28 |
| 34 | ANSWER CHOP | 8.4 | harmonic 12 | 3.4 | 1.1 | 38 |
| 35 | GAP CHOP | 8.1 | harmonic 13 | 3.6 | 1.1 | 36 |
| 36 | LATE CHOP | 6.2 | harmonic 12 | 5.5 | 1.2 | 46 |
| 37 | CASCADE WARM | 8.9 | harmonic 13 | 2.7 | 0.2 | 30 |
| 38 | ONE NOTE | 4.8 | harmonic 8 | 6.8 | 1.8 | 66 |
| 39 | OFFBEAT SHOTS | 8.0 | phrygian 13 | 3.5 | 0.0 | 90 |
| 40 | LATE STAB | 9.5 | harmonic 16 | 1.8 | 0.7 | 14 |
| 41 | MOVE STAB WARM | 8.6 | harmonic 12 | 2.5 | 0.6 | 14 |
| 42 | SLOW SMILE | 3.6 | harmonic 5 | 7.1 | 0.8 | 12 |
| 43 | FIFTH BOUNCE SPARSE | 7.0 | dorian 11 | 3.6 | 0.1 | 12 |
| 44 | DOTTED ARP FIT | 7.3 | dorian 10 | 3.2 | 1.3 | 23 |
| 45 | QUIET FLOOR | 7.2 | harmonic 11 | 2.8 | 0.6 | 16 |
| 46 | ONE NOTE SPACE | 8.0 | harmonic 15 | 2.0 | 1.1 | 6 |
| 47 | SPACE THEME SOFT | 7.1 | harmonic 9 | 2.7 | 0.1 | 8 |
| 48 | OCTAVE PULSE | 2.3 | harmonic 4 | 7.2 | 0.1 | 38 |
| 49 | QUESTION | 8.6 | harmonic 15 | 0.8 | 0.6 | 28 |
| 50 | CHICAGO STRAIGHT | 6.2 | harmonic 10 | 3.2 | 0.2 | 14 |
| 51 | FOURTHS RIFF | 2.1 | harmonic 4 | 7.1 | 0.0 | 36 |
| 52 | ARCH SPARSE | 4.8 | dorian 6 | 3.9 | 0.2 | 18 |
| 53 | HALF LIGHT | 5.2 | harmonic 9 | 3.4 | 0.7 | 30 |
| 54 | WAH RIFF | 3.4 | harmonic 6 | 5.0 | 0.0 | 36 |
| 55 | HIGH WHISTLE | 4.1 | phrygian 5 | 4.0 | 0.3 | 20 |
| 56 | ECHO CALL | 7.8 | harmonic 13 | 0.2 | 0.4 | 10 |
| 57 | VOCAL HOOK 2 | 3.5 | harmonic 5 | 4.6 | 0.1 | 14 |
| 58 | ONE LOOK | 3.4 | harmonic 6 | 4.2 | 0.8 | 20 |
| 59 | BASS CALL | 6.8 | harmonic 10 | 0.6 | 0.7 | 4 |
| 60 | ARCH MOTIF | 4.5 | phrygian 7 | 2.9 | 0.0 | 40 |
| 61 | GAP RIFF | 2.1 | harmonic 3 | 4.7 | 0.0 | 25 |
| 62 | SPACE ARP | 1.1 | harmonic 3 | 5.6 | 0.0 | 32 |
| 63 | BASS GLOW | 3.2 | harmonic 7 | 3.3 | 0.2 | 23 |
| 64 | STRING RUN EARLY | 3.9 | phrygian 7 | 2.6 | 0.4 | 33 |
| 65 | DOWN ARP | 0.9 | harmonic 2 | 5.4 | 0.0 | 32 |
| 66 | CALL LICK SPARSE | 3.1 | phrygian 4 | 3.0 | 0.3 | 14 |
| 67 | SAMPLED SOUL SPARSE | 4.1 | ionian 6 | 1.8 | 2.9 | 9 |
| 68 | DOTTED ARP | 1.0 | harmonic 2 | 4.9 | 0.0 | 24 |
| 69 | SHADOW GLOW | 2.2 | ionian 5 | 3.3 | 0.2 | 23 |
| 70 | PULSE ARP | 0.6 | harmonic 2 | 4.5 | 0.0 | 32 |
| 71 | BROKEN ARP | 1.3 | harmonic 3 | 3.8 | 0.0 | 32 |
| 72 | CASCADE | 0.9 | dorian 2 | 3.9 | 0.0 | 64 |
| 73 | SHADOW LINE | 1.4 | phrygian 5 | 3.3 | 0.2 | 23 |
| 74 | WAH RIFF FIT | 1.2 | harmonic 3 | 3.3 | 0.1 | 22 |
| 75 | MACHINE ARP SPARSE | 3.0 | phrygian 4 | 1.5 | 0.1 | 16 |
| 76 | WHISTLE SOFT | 1.9 | harmonic 6 | 2.6 | 1.2 | 8 |
| 77 | PEDAL ARP | 1.9 | harmonic 4 | 2.4 | 0.0 | 64 |
| 78 | OCTAVE SHADOW | 2.0 | harmonic 6 | 2.4 | 0.2 | 23 |
| 79 | BROKEN OCTAVES | 1.8 | mixolydian 3 | 2.4 | 0.0 | 64 |
| 80 | ROLLING ARP | 2.0 | harmonic 4 | 2.1 | 0.0 | 64 |
| 81 | OCTAVE POP | 2.8 | harmonic 6 | 1.4 | 0.2 | 17 |
| 82 | SHADOW ANSWER | 2.0 | harmonic 5 | 2.1 | 0.6 | 16 |
| 83 | SHADOW STABS | 2.4 | harmonic 6 | 1.5 | 0.4 | 17 |
| 84 | SHADOW POP | 2.4 | harmonic 6 | 1.5 | 0.4 | 17 |
| 85 | LONG CLIMB | 1.2 | harmonic 2 | 2.2 | 0.0 | 64 |
| 86 | MACHINE ARP | 0.2 | harmonic 1 | 3.0 | 0.0 | 64 |
| 87 | OFFBEAT RUN | 2.3 | harmonic 4 | 0.7 | 0.0 | 48 |
| 88 | THREE AGAINST FOUR | 0.3 | mixolydian 1 | 2.3 | 0.0 | 64 |

## Hook x strings detail

## Hook x strings, every pair planned together (15576 plans; contexts [('french', 'dorian'), ('italo', 'dorian'), ('live', 'mixolydian')])

Pair trouble = held strings semitone rubs against the hook (hs_rub, % of strings notes meeting the hook) +
strings starting within 2 semitones of a sounding hook note (hs_crowd): hookstr.py's two measures that follow
Wim's stars (4★ 1.5 / 2.8%, ≤2★ 5.9 / 5.9%).

5192 pairs. Median pair trouble 3.6. Share of pairs above 10: 19%; above 20: 4%.

Spread of pair trouble explained: hook card 49%, strings card 14%, the particular combination 37%.

### Hook cards (mean over every strings card)

| hook card | pair trouble | worst strings card |
|---|---|---|
| GOSPEL ROLLS | 22.1 | SWELL (45) |
| HOUSE PIANO STABS | 18.8 | COUNTER MELODY (45) |
| GOSPEL PUSH | 18.5 | GLIDING PAD (46) |
| SPACE THEME | 15.8 | THE SIGH (33) |
| HORN LINE | 15.6 | ONE HELD NOTE (29) |
| VOCAL HOOK | 15.0 | SLOW BLOOM (28) |
| GOSPEL FILL | 14.9 | SLOW BLOOM (24) |
| FRENCH STAIRS | 14.7 | COUNTER MELODY (27) |
| TWO-HAND BOUNCE | 14.4 | BORROWED (34) |
| ITALO TRIPLETS | 13.5 | SWELL (34) |
| FUNKY MELODY | 12.4 | ONE HELD NOTE (26) |
| SAMPLED SOUL | 11.7 | SWELL + DROP (24) |
| MOTIF FOUR | 10.7 | GLIDING PAD (32) |
| ANTICIPATE | 10.4 | COUNTER MELODY (30) |
| STRING RUN | 10.0 | SWELL (22) |
| CALL & LICK | 10.0 | SLOW BLOOM (21) |
| CHICAGO NUDGE | 9.8 | SWELL + DROP (31) |
| PING PONG | 9.4 | SWELL (24) |
| HOUSE PIANO | 8.5 | CELLO ANSWER (37) |
| LONG NOTE | 8.1 | FALLS (18) |
| OPEN WINDOW | 7.9 | SWELL + DROP (47) |
| STRUT STAB | 7.3 | SEESAW (20) |
| OCTAVE PULSE | 7.2 | UNISON RIFF (18) |
| FOURTHS RIFF | 7.1 | UNISON RIFF (30) |
| SLOW SMILE | 7.1 | SWELL + DROP (32) |

### Strings cards (mean over every hook card)

| strings card | pair trouble | clean with (lowest) |
|---|---|---|
| SWELL + DROP | 14.5 | 12 of 88 hooks ≤ 5 |
| SWELL | 13.9 | 17 of 88 hooks ≤ 5 |
| SWELL + HIT | 10.6 | 22 of 88 hooks ≤ 5 |
| GLIDING PAD | 10.3 | 33 of 88 hooks ≤ 5 |
| UNISON RIFF | 9.2 | 38 of 88 hooks ≤ 5 |
| SLOW BLOOM | 9.1 | 28 of 88 hooks ≤ 5 |
| STRING ARPEGGIO | 9.0 | 21 of 88 hooks ≤ 5 |
| ANSWER FALL | 8.1 | 29 of 88 hooks ≤ 5 |
| COUNTER MELODY | 8.1 | 42 of 88 hooks ≤ 5 |
| SEESAW | 8.0 | 38 of 88 hooks ≤ 5 |
| SWELL + REPEATS | 7.5 | 38 of 88 hooks ≤ 5 |
| OCTAVE LIFT | 7.1 | 50 of 88 hooks ≤ 5 |
| WALKING OCTAVES | 6.9 | 35 of 88 hooks ≤ 5 |
| CELLO ANSWER | 6.8 | 50 of 88 hooks ≤ 5 |
| CREEP | 6.7 | 52 of 88 hooks ≤ 5 |
| HIGH HELD NOTE | 6.7 | 39 of 88 hooks ≤ 5 |
| ONE HELD NOTE | 6.6 | 51 of 88 hooks ≤ 5 |
| PEDAL + PICKUPS | 6.6 | 41 of 88 hooks ≤ 5 |
| SOARING OCTAVES | 6.5 | 45 of 88 hooks ≤ 5 |
| FAST OSTINATO | 6.4 | 41 of 88 hooks ≤ 5 |
| OFFBEAT ENTRY | 6.2 | 49 of 88 hooks ≤ 5 |
| PIZZICATO PATTERN | 6.2 | 49 of 88 hooks ≤ 5 |
| OSTINATO | 6.2 | 49 of 88 hooks ≤ 5 |
| TRILL | 6.2 | 51 of 88 hooks ≤ 5 |
| CALL + SWELL | 5.8 | 52 of 88 hooks ≤ 5 |
| OCTAVE ANSWER | 5.7 | 46 of 88 hooks ≤ 5 |
| STAB + ECHO | 5.6 | 50 of 88 hooks ≤ 5 |
| HELD OCTAVES | 4.9 | 54 of 88 hooks ≤ 5 |
| THE SIGH | 4.9 | 55 of 88 hooks ≤ 5 |
| RAIN FALLS | 4.9 | 60 of 88 hooks ≤ 5 |
| FALLS | 4.8 | 62 of 88 hooks ≤ 5 |
| GATED TREMOLO | 4.7 | 56 of 88 hooks ≤ 5 |
| SLOW OSTINATO | 4.6 | 57 of 88 hooks ≤ 5 |
| PUSHED HITS | 4.6 | 60 of 88 hooks ≤ 5 |
| TWO STABS | 4.5 | 64 of 88 hooks ≤ 5 |
| LOFT STAB | 4.3 | 58 of 88 hooks ≤ 5 |
| OFFBEAT HITS | 4.2 | 66 of 88 hooks ≤ 5 |
| BORROWED | 4.2 | 62 of 88 hooks ≤ 5 |
| MUTANT | 4.1 | 60 of 88 hooks ≤ 5 |
| DOTTED HITS | 4.1 | 66 of 88 hooks ≤ 5 |
| PHRASE-END RUNS | 4.1 | 60 of 88 hooks ≤ 5 |
| SALSOUL | 4.1 | 59 of 88 hooks ≤ 5 |
| DISCO OCTAVES | 4.0 | 63 of 88 hooks ≤ 5 |
| TREMOLO | 4.0 | 65 of 88 hooks ≤ 5 |
| ANSWER LINE | 3.9 | 62 of 88 hooks ≤ 5 |
| ROLL INTO THE ONE | 3.8 | 64 of 88 hooks ≤ 5 |
| CHOPPED | 3.8 | 63 of 88 hooks ≤ 5 |
| VIOLIN RISE | 3.8 | 64 of 88 hooks ≤ 5 |
| OCTAVE PULSE | 3.7 | 66 of 88 hooks ≤ 5 |
| LONG FIRST | 3.6 | 65 of 88 hooks ≤ 5 |
| CONTRARY MOTION | 3.5 | 65 of 88 hooks ≤ 5 |
| COUNTER LINE | 3.5 | 67 of 88 hooks ≤ 5 |
| TREMOLO RISE | 3.5 | 67 of 88 hooks ≤ 5 |
| CLIMBING LINE | 3.5 | 64 of 88 hooks ≤ 5 |
| HIGH LINE | 3.4 | 66 of 88 hooks ≤ 5 |
| SCALE RUNS | 3.4 | 66 of 88 hooks ≤ 5 |
| TREMOLO ANSWER | 3.4 | 68 of 88 hooks ≤ 5 |
| FALLING LINE | 3.3 | 66 of 88 hooks ≤ 5 |
| CLAVE HITS | 3.2 | 71 of 88 hooks ≤ 5 |

### Worst combinations (trouble far above what the two cards predict)

| hook | strings | trouble | expected |
|---|---|---|---|
| OPEN WINDOW | SWELL + DROP | 47 | 17 |
| HOUSE PIANO | CELLO ANSWER | 37 | 10 |
| OPEN WINDOW | SWELL | 42 | 16 |
| HOUSE PIANO STABS | COUNTER MELODY | 45 | 21 |
| GOSPEL PUSH | GLIDING PAD | 46 | 23 |
| ONE NOTE SPACE | SWELL + DROP | 33 | 11 |
| HOUSE PIANO | DISCO OCTAVES | 29 | 7 |
| TWO-HAND BOUNCE | BORROWED | 34 | 13 |
| HOUSE PIANO STABS | GLIDING PAD | 45 | 23 |
| HOUSE PIANO STABS | UNISON RIFF | 43 | 22 |
| HOUSE PIANO STABS | OCTAVE LIFT | 41 | 20 |
| GOSPEL ROLLS | COUNTER MELODY | 45 | 24 |
| FOURTHS RIFF | UNISON RIFF | 30 | 11 |
| GOSPEL PUSH | SWELL | 45 | 27 |
| TWO-HAND BOUNCE | DISCO OCTAVES | 31 | 13 |

## Portability detail, by scale and world

### By scale (all hook cards)

| scale | trouble | rub | tritone | out of key |
|---|---|---|---|---|
| harmonic | 21.1 | 8.5 | 7.3 | 0.8 |
| phrygian | 15.9 | 6.4 | 5.5 | 0.6 |
| dorian | 15.6 | 5.4 | 6.7 | 0.1 |
| mixolydian | 11.4 | 4.0 | 4.8 | 0.1 |
| aeolian | 9.8 | 4.6 | 2.4 | 0.7 |
| ionian | 7.5 | 4.4 | 2.0 | 0.0 |

### By world (all hook cards)

| world | trouble | rub | tritone | out of key |
|---|---|---|---|---|
| italo | 14.0 | 6.9 | 4.3 | 0.3 |
| french | 15.2 | 4.6 | 7.0 | 0.1 |
| live | 11.4 | 5.2 | 3.1 | 0.8 |

