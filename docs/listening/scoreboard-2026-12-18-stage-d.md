# Scoreboard after stage D (the part spread: registers), 2026-12-18

Align-to-corpus plan, stage D. Built on branch `stage-d` off beta (v1.926 + the STAY FIX commit), landed on beta as v1.928.
Code: `src/js/00b-spread.js` (the `SPREAD` table, flag `SPREAD_OLD`, true = the registers as before). Measured with the
gate of the plan: the 200 fixed seeds against the 217 record sections, before = the same tree under `SPREAD_OLD=true`
(it deals byte for byte as the tree before the stage: sha256 of the 200-groove deal is equal).

## What was wrong

- **Keys.** Three rules held them in one octave at the guitar's centre: voice leading chose the inversion that moves
  least (so the top note stood still), the floor lifted every note under A3-C4, and with the guitar playing nothing went
  above C5. A fourth, the chords folded under the hook's MIDDLE note, crushed them further under a low hook.
- **Strings.** Nearly every card is written around 75-83, and two lifts pushed them higher still: out of the guitar's
  lane (chords under D5 up an octave) and out of the hook's lane (a line within a fifth of the hook up an octave).
- **Bass.** The key note sat between G1 and F sharp 2.

## What changed (all of it in the `SPREAD` table, per part an `on` switch)

- **Keys:** the top note walks a line over the four bars (`line`, the TOP LINE mechanism chord cards already had; a
  card's own top line or written inversion still wins), the voicing opens (`open`: the second note from the top an octave
  down), `floor` E3, `cap` G5 instead of C5 with the guitar on, and the chords may reach `over` 7 semitones above the
  hook's middle note, always up to `minTop` C5.
- **Strings:** a card whose middle note IN THIS GROOVE (measured from the piano roll's notes, without the spread) is at
  or above the world's `gate` plays an octave lower; the two lane lifts rest (`lanes: false`); the section's chords open
  a little (`width`). The card-home table of CARD ROOM turned out too coarse for this: a card's register moves half an
  octave either way with the key (the table missed the played middle note by 7 semitones, one spread).
- **Bass:** the key note sits between F1 and E2 (`low: 29`): the keys of F and F sharp drop an octave.
- **Guitar:** not touched. Its centre and share already match the records.
- **Where:** the Sound Worlds in `worlds` (`S.world`: live, boogie, italo, and the old cosmic / ny). **HOUSE is not
  steered** (decision 4); add `'french'` to try it there.

## The numbers (before → **stage D** · records)

| measure | pooled | live | boogie | italo | house (not steered) |
|---|---|---|---|---|---|
| mean distance, all measures | 0.35 → **0.34** | 0.41 → **0.39** | 0.40 → **0.38** | 0.41 → **0.38** | 0.43 → **0.43** |
| measures beyond one spread | 2 → **2** | 5 → **4** | 7 → **7** | 8 → **6** | 10 → **10** |
| `rng_keys` keys: range, semitones | 10.3 → **15.4** · rec 17.9 | 9.9 → **17.4** · rec 19.0 | 10.4 → **16.7** · rec 16.2 | 10.8 → **17.8** · rec 17.9 | 10.2 → **10.2** · rec 17.3 |
| `med_keys` keys: middle note | 61.5 → **62.9** · rec 64.3 | 61.3 → **63.0** · rec 63.0 | 61.4 → **63.4** · rec 62.9 | 62.2 → **64.2** · rec 66.9 | 61.1 → **61.1** · rec 66.8 |
| `top_move_keys` keys: top note moves at a chord change | 1.2 → **1.9** · rec 3.4 | 1.5 → **2.3** · rec 3.0 | 0.9 → **2.2** · rec 5.1 | 1.3 → **2.3** · rec 3.0 | 1.0 → **1.0** · rec 2.5 |
| `kg_gap` keys and guitar centres apart | 3.0 → **2.8** · rec 6.5 | 2.7 → **2.2** · rec 5.9 | 2.9 → **2.9** · rec 6.8 | - | 2.8 → **2.8** · rec 7.2 |
| `med_chank` guitar: middle note | 61.9 → **61.9** · rec 61.7 | 61.6 → **61.5** · rec 60.8 | 61.8 → **61.9** · rec 64.1 | 62.1 → **62.2** · rec 61.1 | 62.1 → **62.1** · rec 61.6 |
| `med_hstr` strings: middle note | 77.3 → **71.3** · rec 70.3 | 78.5 → **69.5** · rec 70.7 | 77.6 → **72.8** · rec 74.0 | 78.3 → **68.2** · rec 69.6 | 74.8 → **74.8** · rec 66.9 |
| `rng_hstr` strings: range | 14.8 → **13.2** · rec 18.1 | 15.3 → **12.3** · rec 19.3 | 18.1 → **14.4** · rec 16.9 | 13.7 → **13.7** · rec 18.9 | 12.3 → **12.3** · rec 16.2 |
| `med_bass` bass: middle note | 40.2 → **39.4** · rec 37.8 | 39.7 → **38.1** · rec 37.2 | 40.1 → **39.2** · rec 37.8 | 41.0 → **40.1** · rec 38.7 | 40.1 → **40.1** · rec 38.0 |
| `low_share` starts below C2, % | 4.7 → **5.6** · rec 9.4 | 4.7 → **6.7** · rec 9.9 | 3.9 → **4.8** · rec 7.5 | 5.5 → **6.3** · rec 9.1 | 4.8 → **4.8** · rec 10.7 |
| `rg_ls_overlap` hook and strings share a register, % | 51.0 → **49.2** · rec 58.6 | 50.5 → **47.7** · rec 52.8 | 58.2 → **56.4** · rec 59.1 | 49.3 → **46.5** · rec 68.4 | 46.6 → **46.6** · rec 56.3 |
| `m2_close` close half steps between parts | 1.1 → **1.4** · rec 1.6 | 1.0 → **1.4** · rec 2.0 | 0.9 → **1.1** · rec 1.6 | 1.4 → **1.9** · rec 0.9 | 1.2 → **1.2** · rec 1.3 |

Read: in the steered worlds the keys now cover what the records' keys cover, around the same middle note, and the
strings sit where the records' strings sit. The top note moves about twice as far as before, still under the records.

## Not met, and what moved away

- **Keys and guitar centres 3+ semitones apart: not met** (2.8). The keys got wider, not further from the guitar; their
  ranges overlap more now (`rg_kg_overlap` +0.29 → +0.51). Getting there means moving the guitar's home per groove, which
  this stage left alone because its centre matches the records.
- **Strings range: narrower, not wider** (14.8 → 13.2, records 18.1). The lifts that went were what spread the section
  inside a groove. The records' range probably comes from sections that play a low pad AND a high line; one card does
  one of the two.
- **Bass: half way** (40.2 → 39.4, records 37.8; below C2 4.7% → 5.6%, records 9.4%). `low: 28` gets 38.8 and 6.3% but
  puts the key note on E1 (41 Hz).
- `rg_top_changes` (another part takes the top voice) +0.43 → +0.65 and `rg_span` -0.30 → -0.44: the strings are no
  longer always on top. ITALO `m2_close` +0.43 → +0.78: more close half steps now that the strings sit in the band.
- Guitar share about 30% (plan target) not attempted: its share equals the records' pooled (35.8 / 35.8).

## The 20 frozen grooves (the scorecard, Chrome, `SC_PRE='SPREAD_OLD=true'` for before)

| part | out-of-key % | chord tone on beat % | rub % | clash % |
|---|---|---|---|---|
| bass | 7.2 (=) | 96.4 (=) | 2.9 (=) | 7.5 → 4.7 |
| keys | 1.5 (=) | 80.1 → 80.3 | 0.4 (=) | 6.1 → 6.3 |
| guitar | 3.1 → 3.0 | 78.1 → 79.3 | 0.1 (=) | 5.1 → 5.2 |
| hook | 0.1 (=) | 79.3 (=) | 6.0 (=) | 10.8 → 10.7 |
| strings | 1.7 → 1.6 | 91.0 → 91.3 | 0.0 (=) | 3.2 → 4.2 |

The wider voicings stay legal (no part goes out of key or rubs more). The bass clashes less (further from the chords);
the strings clash a point more (nearer the band): the price of the stage, and the thing for Wim's ear.

## TODAY items (group THE PART SPREAD, after ON THE BEAT)

Playback-time A/B on saved grooves, one part at a time (`only` → `SPREAD_ONLY`), then the band: `spread-keys-r23` (your
#23, the chords 58-70 → 53-75), `spread-str-r5` (your #5, CELLO ANSWER from 85-91 down to 61-67), `spread-str-w10` (HIGH
HELD NOTE 82 → 71), `spread-bass-live` (a LIVE groove in F sharp, the bass an octave down), `spread-band-r21` (your #21,
everything). Every older item pins `SPREAD_OLD` and plays as it was built.

## Wim's ear (blind, 2026-12-18, `docs/listening/today-2026-12-18-v1.928-part-spread.txt`) and v1.929

The lower bass: strong win. The chords: the same. The whole band: the spread, slightly. The strings: the same on #5 with
"String b is just noise" (B was the spread: CELLO ANSWER came down TWO octaves, the octave drop plus the lane lift that
went), and the old high held note slightly on `w10`. **v1.929: bass and chords stay on, the strings part is off
(`SPREAD.hstr.on: false`).** The same sitting switched stage C off (own rhythm 4 of 5). The board as it ships: pooled
0.36 -> 0.35, LIVE 0.42 -> 0.41, BOOGIE 0.41 -> 0.39, ITALO 0.41 -> 0.40; the strings stay at 76.9 (records 70.3).

## To adjust or revert

One table, `SPREAD` in `src/js/00b-spread.js`. A number changes one thing (the keys' line, the gates per world, the
bass's lowest key note); `on: false` switches one part off; `SPREAD_OLD = true` reverts the stage. From the lab:
`sh tools/lab/board.sh --pre='SPREAD.hstr.gate.live=81' --vs before.json` tries a value without touching the code.
