# Scoreboard after stage E (the layers agree on the chord: harmony), 2026-12-18

Align-to-corpus plan, stage E. Built on branch `work/align-stage-e` off beta v1.929, landed on beta as v1.930.
Code: `src/js/00c-harmony.js` (the `HARM` table, flag `HARM_OLD`, true = the chords as before; `HARM_ONLY` = one switch).
Diagnostic: `tools/lab/harmlook.py` (what keys, guitar, strings, hook and bass play against the chord, per world, dealt vs
records, with the board's own chord reader on both sides).

## What was wrong

- **The per-world colour weights never ran.** The keys card picks the band's chord colour (v1.737, `wcol` in 46a-cards.js)
  with weights per world, but it asked `worldId()`, the PACK's world tag (sunset, rink, munich, ...). 'live' and 'boogie'
  almost never matched, so nearly every groove took the default mix, led by the rootless 9th: 'nine' was the colour of
  about 40% of grooves in EVERY world (the cause the chords lane could not find). Chord-memory and special cards deal no
  colour at all and fell back to 'nine' too.
- The rootless 9th, 13th, quartal and 6/9 voicings leave the root to the bass: keys and guitar sat on the root 16-21% of
  their note-time (records 26-39%, ITALO keys 39%) and on the flat 7th 10-16% (records 4-9%).
- Dominant chords (major 3rd + flat 7th) under 17% of half bars (records 12%), carrying most of the tritones between
  parts: 2.8% of pairs (records 1.3%), LIVE and BOOGIE about 3x the records.

## What changed (all of it in the `HARM` table, per switch an `on`)

- **Colour (`col`):** the Sound World (`S.world`, as stage D) picks, from palettes read off records
  (`docs/archive/lanes/chords.md`): ITALO triad-led (triad 46%, sus, six, seven, spread, nine), LIVE 7ths mixed with triads
  (seven 30%, triad 20%, six, nine, sus, spread, thirteen), BOOGIE the 7ths, 13ths and sus of funk. A shuttle card's own
  colour still wins; a card that deals none gets its world's pick from its own seed. The deal draws exactly the random
  numbers it drew before. In a triad groove the strings' held chord is the triad, root included (`harmStrTriad`).
- **Dominants (`dom`):** the softened dominants of the chords lane become the world's default: LIVE `sus` (9sus4, the
  Philly / Chic chord), ITALO and BOOGIE `six` (the 6th where the scale has it, else the plain major chord; BOOGIE's sus
  form still read as a dominant in 21% of half bars). `DOMSOFT` set by hand (the old `dom-*` items) still wins.
- **Root (`root`):** a keys voicing without the root (colours nine, thirteen, quartal, six) plays the root in place of
  its 5th, in the octave next to it, above the keys' floor (`harmRoot`, after stage D's open voicing).
- **Where:** LIVE, BOOGIE, ITALO (and the old cosmic / ny). **HOUSE is not steered** (decision 4). A groove with no Sound
  World (older saves) keeps its chords.

## The numbers (before → **stage E** · records), the same 200 dealt grooves

Measured as the stage's own effect: the 200 seeds dealt under `HARM_OLD=true`, then the switches turned on for the SAME
cards (`deal.mjs --post`: the keys card's colour re-picked from its seed, the scale re-applied). With the stage on from the
start the deals diverge after the first chord decision (the dominants change `CH`, which the progression and fit scoring
read), so a straight before/after mixes the stage with a different set of cards: on 200 seeds that moved unrelated
measures (hook leaps, keys on the "and") by up to 0.6 spreads in LIVE. Same-cards is the honest measure of the change.

Mean distance, all measures: pooled 0.35 → **0.34**, LIVE 0.41 → **0.40**, BOOGIE 0.39 → **0.38** (beyond one spread 9 → 7),
ITALO 0.40 → **0.38** (8 → 6), HOUSE 0.42 → 0.42 (not steered).

| measure | pooled | live | boogie | italo | house (not steered) |
|---|---|---|---|---|---|
| `ch_7th` a 7th sounds, % of half bars | 56.3 → **45.8** · rec 44.6 | 55.1 → **44.0** · rec 52.3 | 52.1 → **40.5** · rec 48.3 | 60.4 → **40.0** · rec 36.9 | 57.5 → 57.5 · rec 33.1 |
| `ch_dom` dominant chords, % | 17.0 → **9.5** · rec 12.2 | 19.8 → **11.5** · rec 14.4 | 18.6 → **6.2** · rec 12.0 | 16.7 → **6.4** · rec 9.1 | 13.4 → 13.4 · rec 11.0 |
| `tritone` between parts, % of pairs | 2.8 → **1.6** · rec 1.3 | 3.6 → **1.2** · rec 1.7 | 3.3 → **1.7** · rec 1.1 | 2.7 → **1.4** · rec 1.1 | 1.8 → 1.8 · rec 1.1 |
| `tone_keys` keys on a triad tone on the beat, % | 64.7 → **68.3** · rec 74.7 | 67.3 → **72.1** · rec 72.1 | 68.6 → **67.1** · rec 73.3 | 63.3 → **74.4** · rec 80.5 | 59.8 → 59.8 · rec 78.2 |
| `tone_chank` guitar, the same | 67.0 → **72.8** · rec 71.5 | 68.7 → **73.1** · rec 70.0 | 65.3 → **70.7** · rec 74.9 | 64.4 → **79.8** · rec 69.3 | 69.0 → 69.0 · rec 73.1 |
| `colour` note-time off the triad, % | 28.1 → **25.9** · rec 24.8 | 26.8 → **26.4** · rec 29.1 | 29.3 → **27.2** · rec 27.0 | 29.2 → **22.6** · rec 19.8 | 27.4 → 27.4 · rec 19.1 |

Root and flat 7th, share of keys / guitar note-time (`harmlook.py`, same cards):

| world | keys root | keys flat 7th | guitar root | guitar flat 7th |
|---|---|---|---|---|
| live | 19.5 → **26.4** · rec 27.2 | 10.1 → **7.3** · rec 9.4 | 19.3 → **27.0** · rec 29.7 | 10.2 → **4.6** · rec 8.3 |
| boogie | 21.1 → **24.9** · rec 26.1 | 11.9 → **10.6** · rec 8.5 | 19.3 → **23.8** · rec 29.8 | 12.1 → **7.3** · rec 7.0 |
| italo | 18.6 → **29.3** · rec 38.8 | 13.3 → **7.1** · rec 6.1 | 19.8 → **27.8** · rec 27.2 | 12.9 → **7.1** · rec 8.0 |

## Not met, and what moved away

- **LIVE and BOOGIE now play fewer 7ths than the records** (44 / 41 against 52 / 48) and BOOGIE / ITALO fewer dominants
  (6 against 12 / 9): softening every dominant takes all of them out. If Wim's ear wants some back: a share of dominants
  left as they are (a weight in `HARM.dom`), or more `seven` in the BOOGIE palette.
- **ITALO keys root 29% (records 39%).** The records' Italo keys are often octave-doubled root stabs; a voicing table does
  not get there.
- **Strings:** the flat 7th in the strings barely moved (written string cards carry their own degrees; only the held chord
  of `strNotes` reads the colour). `tone_hstr` is unchanged. The hook and the bass do not read the colour (open from the
  chords lane).
- `ch_distinct` reads fewer distinct chords (a sus chord has no 3rd for the reader): a ruler effect, not a sound one.

## The 20 frozen grooves (the scorecard, Chrome)

The fixtures carry no Sound World, so the stage leaves them as they are (by design: older saves keep their chords). To
see what it would do, each run steers them as one world through a lab-only switch (`SC_PRE="HARM_ANYWORLD='live'"`),
against `SC_PRE='HARM_OLD=true'`:

| part (live) | out-of-key % | chord tone on beat % | rub % | clash % |
|---|---|---|---|---|
| bass | 7.2 → 6.5 | 96.4 (=) | 2.9 → 3.2 | 4.7 → 5.2 |
| keys | 1.6 → 0.6 | 79.2 → 80.7 | 0.4 → 0.2 | 5.8 → 6.0 |
| guitar | 3.0 → 1.6 | 79.5 → 82.8 | 0.1 (=) | 5.0 → 5.7 |
| hook | 0.1 (=) | 79.0 → 80.3 | 6.0 → 5.3 | 10.7 → 10.1 |
| strings | 1.7 → 1.1 | 91.0 (=) | 0.0 (=) | 4.0 (=) |

ITALO and BOOGIE (both 'six'): keys chord tone on beat +1.6, guitar +2.0, guitar clash +0.9, bass clash +0.5, the rest
within 0.2. Nothing gets worse by a full point.

## Wim's ear (blind, 2026-12-18)

Wim's ear (blind, 2026-12-18, `docs/listening/today-2026-12-18-v1.930-layers-agree.txt`): stage E won all five items, 1 strong (#5: the home dominant without its 7th) and 4 slight (the whole stage on ITALO, the LIVE sus chord, the root in the keys, 7ths instead of rootless 9ths). Every switch stays on; `HARM_OLD` and the items stay until the next batch parks them. BIG MIC: unjudged (no vocals).

## TODAY items (group THE LAYERS AGREE)

Playback-time A/B on saved grooves with a Sound World (`kind: 'harm'`, `harmSide` re-applies the scale and drops the plans,
so the side switches live):

- `harm-italo-g1141336` — the whole stage on an ITALO groove, the band colour set to the triad (its world's lead colour).
- `harm-dom-r5` — dominants only: #5 (ITALO, mixolydian) has a dominant home chord; its flat 7th goes in every part.
- `harm-dom-live` — dominants only, LIVE: the IV13 in bars 2 and 4 becomes a 9sus4.
- `harm-root-r23` — root only: #23 (BOOGIE, rootless 9ths) gets the root in the keys.
- `harm-col-r20` — colour only: #20 (BOOGIE, rootless 9ths) as plain 7ths.
