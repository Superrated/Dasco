# Scoreboard after stage C (where in the bar the chord parts play), 2026-12-18

Align-to-corpus plan, stage C. Built on branch `work/align-stage-c` off beta (v1.925 + docs), landed on beta as v1.926.
Code: `src/js/22-pattern-libraries.js` (flag `CARDC_OLD`, true = the deal as before), data in `data/patterns.json`.
Measured with the gate of the plan: the 200 fixed seeds (`sh tools/lab/board.sh`) against the 217 record sections, the
board saved on beta before any change.

## What was wrong

The written rhythms, not the play-time mechanisms. On the 200 lab grooves the keys libraries START 26% on the beat and 51%
on the "and" (played: 32 / 47), the guitar 29 / 46 (played: 29 / 44). The EP library (rhodes, fmep, vibes, dxep, wurli)
starts 14% on the beat and 59% on the "and". Two deal rules leaned the same way: half of all keys cards play a held-chord
rhythm (`KEYS_HELD`), which also sits off the beat, and v1.477 forced two of every four keys cards onto off-beat rhythms.

## What changed in the deal

- **New keys rhythms that state the beat**, per shared library, in a table of their own, `KEYS_BEAT` (indexes 4000 + i):
  EP 10 (chords on 1 and 3, backbeat stabs, pumping quarters, a 16th pickup into 2 and 4), piano 9 (quarters, straight
  8ths, three-three-two then the beats), clav 6 (a 16th pickup into every beat), brass 5 (half notes, backbeat, stabs
  with the drums). Their own table because a keys index wraps by its library's length when a card's sound moves to
  another library: a longer library would have changed what some saved grooves play. `keysAll` is untouched.
- **Four held-chord rhythms** appended to `KEYS_HELD` (hold on the one: stab on four, then quarters, one and three, then
  the backbeat).
- **Seven guitar figures** appended to `GTR_LIB`: ON THE BEAT 16THS, QUARTER CHOP, FLOOR CHANK, DOWNSTROKE PUMP, ONE AND
  THREE, BEAT POPS, BACKBEAT RAKE: 16th chank with the accent on the beat.
- **A lean per world** on the whole deck: weight = exp(tilt x (beat share - "and" share)), the guitar's muted strokes
  counted half. Every rhythm stays in the deck. Keys: LIVE 3, BOOGIE 0.5, ITALO 1, COSMIC 1; guitar: LIVE 2.4, BOOGIE
  2.6, ITALO 3, COSMIC 2. **HOUSE is not leaned** (decision 4): the new rhythms are dealt there at their plain share.
- **v1.477 relaxed**: one off-beat stab card in the four, not two (the choice stays in the deal).
- **A twin the dealer cannot replace** now gets up to eight fresh cards (a latent gap the new dice exposed in a
  percussion deal; `hunt_fix_dealinsert_fallback`). Under `CARDC_OLD` the old behaviour.
- `CARDC_OLD = true` deals note for note as beta: checked on all 200 lab grooves. Saved grooves play as before.

## The numbers (beta → **stage C** · records)

| measure | pooled | live | boogie | italo | house (not steered) |
|---|---|---|---|---|---|
| mean distance, all measures | 0.36 → **0.35** | 0.42 → **0.41** | 0.41 → **0.41** | 0.41 → **0.41** | 0.43 → **0.42** |
| measures beyond one spread | 3 → **2** | 3 → **5** | 13 → **7** | 6 → **7** | 8 → **9** |
| `beat_keys` keys: starts on the beat, % | 36.7 → **49.8** · rec 50.9 | 35.3 → **57.4** · rec 55.2 | 33.3 → **52.8** · rec 43.0 | 46.5 → **49.4** · rec 51.0 | 32.0 → **40.6** · rec 50.8 |
| `and_keys` keys: on the "and", % | 45.4 → **34.2** · rec 30.1 | 41.9 → **32.6** · rec 25.9 | 47.3 → **31.3** · rec 32.3 | 45.0 → **28.7** · rec 33.4 | 47.3 → **43.2** · rec 34.0 |
| `inb_keys` keys: on the 16ths between, % | 17.9 → **16.0** · rec 19.1 | 22.9 → **10.0** · rec 18.9 | 19.3 → **15.9** · rec 24.7 | 8.4 → **21.9** · rec 15.6 | 20.7 → **16.2** · rec 15.2 |
| `beat_chank` guitar: on the beat, % | 26.4 → **32.7** · rec 37.1 | 29.2 → **33.8** · rec 35.7 | 22.3 → **29.6** · rec 35.0 | 28.9 → **38.8** · rec 48.1 | 25.1 → **29.2** · rec 34.2 |
| `and_chank` guitar: on the "and", % | 47.6 → **37.3** · rec 32.1 | 47.9 → **37.7** · rec 30.3 | 46.9 → **41.9** · rec 33.1 | 47.8 → **37.9** · rec 30.1 | 47.9 → **32.3** · rec 36.9 |
| `inb_chank` guitar: on the 16ths between, % | 26.0 → **30.0** · rec 30.8 | 23.0 → **28.6** · rec 33.9 | 30.7 → **28.5** · rec 31.9 | 23.4 → **23.3** · rec 21.8 | 27.0 → **38.5** · rec 28.9 |
| `comp_on_kick` chords on the kick, % | 30.5 → **38.0** · rec 37.1 | 31.7 → **39.4** · rec 35.6 | 27.5 → **36.9** · rec 35.2 | 32.6 → **42.8** · rec 46.3 | 30.1 → **33.5** · rec 33.6 |

Read: keys and guitar now start where the records do in the steered worlds, within the per-world noise. The chords also
land on the kick as often as on the records (38% against 37%), which nothing aimed at.

## How much of the rest is noise (read this before the next list)

A different keys deck re-rolls every card dealt after the keys, so all later parts get a new sample of cards. A control,
beta itself on another 200 seeds (90001), moves each world's board as much as stage C does: worse by 0.2+ on 10-23
measures per world, by 0.3+ on 5-9. The pooled board is the one to read: the control moves 3 measures by 0.2 and none by
0.3. So a single world's side move below about 0.4 is not evidence either way.

## What moved away from the records by 0.3 or more

- Pooled: `acc_beat` (accents on the beat) +0.37 → +0.71, the control +0.46. Probably partly real: more chords on the
  beat put more accents there.
- BOOGIE `tritone` +1.31 → +2.32 (control +1.10) and ITALO `m2_close` +0.01 → +0.54 (control +0.27): the two harmony
  measures that moved more than the control. Chords on the beat sound together with the bass and the hook more often.
  Worth an ear on BOOGIE and ITALO.
- Pooled harmony measures: `hs_rub` -0.21 → -0.31, `m2_close` -0.40 → -0.26, `tone_bass` +0.37 → +0.37, `tone_chank` -0.17 → -0.22, `tone_keys` -0.53 → -0.47, `tritone` +0.80 → +0.86.
- The rest (hook phrases, string registers, strings in bar 4, `end_owners`) are parts stage C does not touch; their
  moves sit inside the control's.

## The 20 frozen grooves (the scorecard, Chrome, v1.926 both sides, `SC_PRE='CARDC_OLD=true'` for before)

Identical on every number: the frozen grooves are saved grooves, they keep their cards. The new rhythms are only heard on
new deals, which is what the board and the TODAY items measure.

## TODAY items (group ON THE BEAT, first in the queue)

A deal-time change cannot be heard on one saved groove, so each item swaps ONE part's rhythm on a saved groove
(`rhySwapSide`, kind `cardc`): the card's own rhythm against a new one, both generated now (a saved pattern can carry the
thinning of the deal it came from, so regenerating only one side would compare densities). `cardc-keys-r1` (your #1, the
Rhodes), `cardc-keys-r7` (your #7, the clavinet), `cardc-keys-wurli` (a LIVE groove, the Wurlitzer), `cardc-gtr-r1` (your
#1, the guitar), `cardc-gtr-italo` (an ITALO groove, the guitar). The rated phrase-end and EIGHT BARS items are parked.

## Not done

- Strings (`beat_hstr` 56 against 64, -0.3) and the hook's placement (`and_lead` +0.58, stage F) are not touched.
- The CHORD RHYTHM sheet (walk screen) still lists only the old keys rhythms: a card dealt with a beat rhythm plays it,
  but the sheet shows none lit. Adding seven buttons may break the no-scroll rule; a follow-up.
- Side finding: 9 of the 200 lab grooves have keys that play almost nothing over eight bars (an empty pattern after the
  deal). Not chased.
