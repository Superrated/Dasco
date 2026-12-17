# Card upgrade, stage 1a — hook card x strings card (2026-12-17)

`node tools/lab/deal.mjs --n=250 --seed0=…` x4 (1,000 grooves, seeds 1000 + i·7919, beta v1.909 as shipped), then
`python3 tools/lab/hookstr.py /tmp/lab/cards/d*.json`. Definitions are in the script's header. Notes only, no audio.

## Does the measure catch what Wim hears? (saved grooves, same ruler)

| groove | Wim | shadow | rub | crowd | flagged |
|---|---|---|---|---|---|
| #18 (w18) | "not coherent", hook and strings clash in timing and notes | 27% | 0% | 27% | yes |
| #1 (w1) | "not coherent" | 6% | 27% | 3% | yes |
| #10 (w10) | "still good" | 7% | 0% | 3% | no |

Three of three agree. Too few to gate anything (the metric rule); enough to steer the card work.
Other saved grooves: r21 31% shadow, r17 25%, s7393 11% shadow + 24% crowd, m238570 13%: flagged.

## Reading

- **30% of dealt grooves are flagged** (shadow ≥ 10%, rub ≥ 5% or crowd ≥ 25%). ITALO worst (36%).
- **The shadow (#18's fault) is the main one**: on average 6.4% of strings notes repeat a hook note in the same
  octave 0.5-3 steps apart; rubs (1.2%) and crowding (2.5%) are rarer.
- **It follows the HOOK card more than the strings card**: hook cards spread from 0% to 78% flagged, strings cards
  from 0% to 64% but mostly 25-40%. Worst hooks: CALL & LICK, HOUSE PIANO, LATE CHOP, HORN LINE, TWO-HAND BOUNCE,
  SPACE THEME, FUNKY MELODY, PULSE ARP. Cleanest: BROKEN ARP, EASY DOES IT, SHADOW STABS, ONE NOTE STAB.
- **Strings sit above the hook's lowest note in 85% of strings notes**: the two share one register by default.
  (Not a rule to fix by moving the strings down: Wim rejected that. It is why a declared range per card matters.)
- GROWN (the dealt-in grown hook, 203 of 1,000) is average (27%): it is not the cause.
- No chance baseline yet: two parts on the same chords share chord tones by nature. Next run: the same pairs with
  the strings taken from another groove in the same key, to see how much is coincidence.

## Correction, same evening: what the fuller measurement says (read this first)

1. **Chance baseline.** Giving each groove the strings of ANOTHER groove (same world, moved to its key) leaves the
   shadow rate unchanged: 6.4% as dealt, 6.5% swapped. The dealer does nothing for or against it; rubs are below
   chance (1.2% vs 2.7%) thanks to the guards.
2. **The cause is register.** Strings median minus hook median 0-6 semitones: 9.8% shadow; 12 or more above: 2.8%;
   18 above: 1.4%. Nearly every strings card lives at a median of 75-83 (GLIDING PAD 69 and COUNTER MELODY 72 are
   the only low ones) and so do the melodic hooks (GROWN, HORN LINE, FUNKY MELODY, VOCAL HOOK... 75-82). The stab and
   arp hooks sit at 63-70 and are the clean ones. It is a property of the HOOK card (split-half r = 0.74), hardly of
   the strings card (0.22).
3. **"Strings always under the hook" is worse** (36% flagged vs 30%): Wim was right to reject it. Low hooks then
   get the strings on top of them.
4. **The shadow does NOT track Wim's stars.** On his 23 rated grooves (`look.py --by=stars`, as rated):
   shadow 12.4% at 4★, 6.8% at 3★, 8.4% at ≤2★. What does track them between hook and strings: held semitone
   **rubs** (1.5 / 1.2 / 5.9%) and **crowding** within two semitones (2.8 / 0.3 / 5.9%). Also, as in the diagnosis:
   tritones between layers (1.5 / 1.5 / 3.0) and the hook doubled by another part (71 / 60 / 52%). So a strings note
   repeating a hook note nearby may be closer to doubling than to a fault. n = 6-9 per group: a lead, not a law.
   The "flagged" rule above (shadow >= 10%) therefore over-counts; rub and crowd are the part to trust.
5. **CARD ROOM, built and measured** (`src/js/47c-room.js`, flag `STRROOM_OLD`, OFF by default): each card carries
   its home register (`ROOM_HOME`, from `tools/lab/room_table.py`); a strings card less than 7 semitones under or 9
   above the hook's home plays an octave away (under a high hook, above a low one). 300 fresh grooves, same seeds
   (`look.py --vs`): hook x strings crowding 5.5 -> 4.5%, shadow 7.5 -> 6.3%, hook on top 51 -> 61% (records 81%);
   but close rubs between all layers 1.12 -> 1.25% and 3 parts in one octave 14.7 -> 17.1%. Where the strings
   really moved down (123 grooves) flagged went 40 -> 31%; 45 grooves moved only partly because the OCTAVE knob does
   not reach every strings move (HIGH HELD NOTE, PIZZICATO, COUNTER MELODY, ANSWER FALL). A trade, not a win:
   Wim's ear decides in TODAY (`str-room-under`, `str-room-above`).

**What this means for the card format:** register is one field a card must carry, but it is not the cure. The
fields that follow Wim's stars are about agreeing in pitch at the same moment: who doubles the hook, and no part
sitting a semitone or a tone from the hook while it sounds. That is the note language and the "relation to the
hook" field of stage 2.

## Full tables

# Hook x strings — 1000 grooves with both parts (of 1000 dealt)

| | shadow | oshadow | rub | crowd | above | bad grooves |
|---|---|---|---|---|---|---|
| all | 6.4% | 13.4% | 1.2% | 2.5% | 84.6% | 30% |
| boogie (250) | 6.0% | 13.2% | 0.9% | 2.4% | 84.8% | 26% |
| french (250) | 5.8% | 13.6% | 1.1% | 2.8% | 83.5% | 26% |
| italo (249) | 7.8% | 15.3% | 1.2% | 2.4% | 87.2% | 36% |
| live (251) | 6.1% | 11.5% | 1.6% | 2.3% | 83.0% | 33% |

## Per hook card (dealt >= 8 times), worst first by bad grooves

| hook card | dealt | shadow | oshadow | rub | crowd | above | bad |
|---|---|---|---|---|---|---|---|
| CALL & LICK | 9 | 16% | 21% | 0% | 2% | 100% | 78% |
| HOUSE PIANO | 10 | 20% | 29% | 0% | 4% | 100% | 70% |
| LATE CHOP | 15 | 13% | 22% | 0% | 2% | 79% | 67% |
| HORN LINE | 26 | 10% | 10% | 4% | 8% | 72% | 65% |
| TWO-HAND BOUNCE | 13 | 14% | 45% | 0% | 3% | 100% | 62% |
| SPACE THEME | 10 | 11% | 11% | 0% | 7% | 77% | 60% |
| FUNKY MELODY | 30 | 12% | 13% | 1% | 5% | 87% | 57% |
| PULSE ARP | 16 | 10% | 9% | 0% | 5% | 98% | 56% |
| FIRST BREATH | 9 | 8% | 11% | 3% | 3% | 84% | 56% |
| ITALO TRIPLETS | 11 | 11% | 47% | 3% | 2% | 100% | 55% |
| FRENCH STAIRS | 21 | 7% | 11% | 2% | 12% | 80% | 52% |
| STRING RUN | 30 | 9% | 11% | 0% | 3% | 71% | 50% |
| DOWN ARP | 13 | 5% | 16% | 4% | 2% | 98% | 38% |
| HALF LIGHT | 19 | 9% | 9% | 2% | 1% | 92% | 32% |
| SAMPLED SOUL | 13 | 11% | 7% | 1% | 8% | 82% | 31% |
| OPEN WINDOW | 33 | 7% | 7% | 3% | 3% | 84% | 30% |
| GOSPEL ROLLS | 20 | 2% | 42% | 4% | 6% | 100% | 30% |
| VOCAL HOOK 2 | 11 | 6% | 7% | 1% | 2% | 60% | 27% |
| HOUSE PIANO STABS | 22 | 5% | 47% | 2% | 3% | 100% | 27% |
| VOCAL HOOK | 22 | 4% | 9% | 1% | 6% | 81% | 27% |
| PING PONG | 11 | 6% | 32% | 0% | 2% | 100% | 27% |
| GROWN | 203 | 7% | 7% | 1% | 2% | 70% | 27% |
| SHADOW GLOW | 8 | 7% | 13% | 0% | 3% | 92% | 25% |
| MOTIF FOUR | 32 | 3% | 16% | 3% | 0% | 95% | 25% |
| ONE LOOK | 8 | 4% | 3% | 2% | 1% | 83% | 25% |
| SHADOW LINE | 37 | 3% | 8% | 3% | 1% | 93% | 24% |
| STRUT STAB | 34 | 5% | 7% | 0% | 2% | 84% | 24% |
| MOVE STAB WARM | 9 | 5% | 6% | 0% | 2% | 97% | 22% |
| TWO NOTE | 9 | 8% | 10% | 0% | 0% | 69% | 22% |
| SHADOW ANSWER | 15 | 5% | 3% | 1% | 1% | 89% | 20% |
| OCTAVE POP | 21 | 4% | 7% | 0% | 1% | 81% | 19% |
| SPACE ARP | 29 | 3% | 19% | 0% | 0% | 97% | 17% |
| GAP CHOP | 22 | 5% | 17% | 0% | 0% | 84% | 14% |
| ONE NOTE STAB | 39 | 3% | 21% | 0% | 1% | 99% | 8% |
| SHADOW STABS | 14 | 2% | 8% | 0% | 0% | 94% | 7% |
| BROKEN ARP | 14 | 3% | 15% | 0% | 0% | 100% | 0% |
| EASY DOES IT | 8 | 3% | 9% | 0% | 1% | 95% | 0% |

## Per strings card (dealt >= 8 times), worst first by bad grooves

| strings card | dealt | shadow | oshadow | rub | crowd | above | bad |
|---|---|---|---|---|---|---|---|
| CLAVE HITS | 11 | 11% | 8% | 1% | 2% | 97% | 64% |
| CREEP | 10 | 8% | 10% | 4% | 5% | 89% | 60% |
| OFFBEAT HITS | 12 | 9% | 9% | 1% | 4% | 88% | 58% |
| TREMOLO ANSWER | 29 | 11% | 14% | 4% | 5% | 84% | 55% |
| PUSHED HITS | 12 | 9% | 18% | 1% | 1% | 78% | 50% |
| LOFT STAB | 50 | 7% | 13% | 1% | 2% | 85% | 40% |
| GATED TREMOLO | 10 | 11% | 15% | 0% | 1% | 82% | 40% |
| GLIDING PAD | 10 | 3% | 8% | 2% | 0% | 36% | 40% |
| ANSWER LINE | 18 | 6% | 15% | 1% | 4% | 94% | 39% |
| SWELL + HIT | 31 | 8% | 12% | 2% | 4% | 76% | 39% |
| SWELL + REPEATS | 39 | 7% | 11% | 3% | 2% | 61% | 38% |
| HIGH HELD NOTE | 48 | 6% | 11% | 2% | 2% | 86% | 38% |
| STAB + ECHO | 8 | 5% | 10% | 1% | 0% | 92% | 38% |
| OCTAVE LIFT | 8 | 9% | 7% | 0% | 4% | 74% | 38% |
| FALLING LINE | 11 | 6% | 14% | 1% | 3% | 84% | 36% |
| TREMOLO | 11 | 9% | 11% | 0% | 3% | 75% | 36% |
| TWO STABS | 25 | 7% | 13% | 0% | 3% | 79% | 36% |
| COUNTER MELODY | 39 | 7% | 12% | 1% | 4% | 75% | 36% |
| PEDAL + PICKUPS | 28 | 7% | 12% | 2% | 4% | 86% | 36% |
| HOLDS THE BASS | 84 | 8% | 15% | 1% | 4% | 89% | 33% |
| ONE HELD NOTE | 30 | 8% | 12% | 1% | 3% | 79% | 33% |
| WALKING OCTAVES | 9 | 7% | 21% | 0% | 2% | 90% | 33% |
| SLOW BLOOM | 15 | 5% | 11% | 6% | 1% | 69% | 33% |
| FALLS | 12 | 9% | 19% | 0% | 2% | 94% | 33% |
| PHRASE-END RUNS | 44 | 6% | 14% | 1% | 3% | 94% | 27% |
| CALL + SWELL | 28 | 6% | 18% | 2% | 2% | 81% | 25% |
| LONG FIRST | 12 | 6% | 8% | 1% | 1% | 87% | 25% |
| ROLL INTO THE ONE | 16 | 7% | 12% | 0% | 3% | 82% | 25% |
| CELLO ANSWER | 8 | 2% | 25% | 1% | 2% | 88% | 25% |
| OCTAVE ANSWER | 26 | 7% | 11% | 1% | 2% | 84% | 23% |
| PIZZICATO PATTERN | 74 | 6% | 16% | 0% | 2% | 93% | 23% |
| CHOPPED | 13 | 3% | 20% | 1% | 3% | 89% | 15% |
| SOARING OCTAVES | 22 | 5% | 14% | 1% | 1% | 90% | 14% |
| SCALE RUNS | 24 | 5% | 11% | 0% | 2% | 94% | 12% |
| DISCO OCTAVES | 26 | 3% | 13% | 0% | 1% | 93% | 12% |
| CONTRARY MOTION | 9 | 5% | 7% | 0% | 1% | 82% | 11% |
| TREMOLO RISE | 9 | 6% | 19% | 0% | 3% | 69% | 11% |
| OCTAVE PULSE | 29 | 3% | 20% | 0% | 2% | 95% | 10% |
| ANSWER FALL | 13 | 3% | 14% | 0% | 0% | 84% | 0% |

## Worst pairs (dealt >= 3 times)

| hook card | strings card | dealt | shadow | rub | crowd | bad |
|---|---|---|---|---|---|---|
| TWO-HAND BOUNCE | HOLDS THE BASS | 3 | 13% | 0% | 0% | 67% |
| STRUT STAB | TWO STABS | 3 | 12% | 0% | 2% | 67% |
| FUNKY MELODY | HIGH HELD NOTE | 3 | 8% | 0% | 7% | 67% |
| GOSPEL ROLLS | HOLDS THE BASS | 3 | 6% | 8% | 18% | 67% |
| MOTIF FOUR | SLOW BLOOM | 3 | 2% | 15% | 1% | 67% |
| HALF LIGHT | PIZZICATO PATTERN | 4 | 18% | 0% | 0% | 50% |
| GROWN | STAB + ECHO | 4 | 8% | 0% | 0% | 50% |
| MOTIF FOUR | SWELL + REPEATS | 4 | 8% | 0% | 0% | 50% |
| GROWN | GLIDING PAD | 6 | 3% | 2% | 0% | 50% |
| GROWN | HIGH HELD NOTE | 14 | 9% | 0% | 2% | 43% |
| GROWN | OFFBEAT HITS | 5 | 10% | 0% | 6% | 40% |
| GROWN | PEDAL + PICKUPS | 5 | 7% | 1% | 2% | 40% |
| SHADOW LINE | HOLDS THE BASS | 3 | 12% | 0% | 0% | 33% |
| SHADOW ANSWER | PIZZICATO PATTERN | 3 | 12% | 0% | 0% | 33% |
| OPEN WINDOW | HOLDS THE BASS | 3 | 11% | 1% | 0% | 33% |
| GROWN | PHRASE-END RUNS | 8 | 6% | 0% | 2% | 38% |
| GROWN | FALLS | 3 | 10% | 0% | 4% | 33% |
| GROWN | PUSHED HITS | 3 | 10% | 0% | 1% | 33% |
| HOUSE PIANO STABS | COUNTER MELODY | 3 | 8% | 3% | 0% | 33% |
| GROWN | ROLL INTO THE ONE | 3 | 8% | 0% | 2% | 33% |
| GROWN | SWELL + HIT | 6 | 7% | 0% | 2% | 33% |
| GROWN | CLAVE HITS | 3 | 7% | 0% | 1% | 33% |
| GROWN | TWO STABS | 3 | 7% | 0% | 0% | 33% |
| GROWN | OSTINATO | 3 | 7% | 0% | 1% | 33% |
| OPEN WINDOW | LOFT STAB | 3 | 6% | 0% | 0% | 33% |
