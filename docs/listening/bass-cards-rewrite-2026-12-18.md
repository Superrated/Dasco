# The bass card rewrite: before / after (2026-12-18, beta v1.937)

Wim's order: fix all four leans found in `bass-cards-vs-corpus-2026-12-18.md`, and look at pinned notes for pedal bass.
Code: `BASS_LIB2` in `data/patterns.json`, `bassPatSet` / `BASSPAT_OLD` / `BASSPIN_OFF` in `src/js/22-pattern-libraries.js`,
the `k` flag in `parseBass`, the LIVE pedal rule in `bassPedalBar`. Numbers only; no record notes leave the private repo.

## What changed

- **STRUT GROOVE 1-12, TIGHT FUNK 1, 3-10, 12-13** (lean 1 and 3): the rhythm cells stay note for note (STRUT GROOVE 4
  gains a downbeat in bars 2 and 4); the octave moves become fifths and sevenths below the root (`d`), thirds and passing
  notes, mostly off the beat. A slap line keeps one pop a bar or less; most lines keep one octave for the bar-4 fill.
- **OCTAVE DISCO 1, 5, 6, 11-14, ONE-NOTE PUMP 2, 4, 6, 8** (lean 4): 8th-note pulses, about 8 short notes a bar, the octave
  on some offbeats only; the pump lines are root pulses (the Munich side). No sevenths in these (ITALO plays triads).
- **AFTER THE KICK 2, 5, 8, 10, 15, OFFBEAT HOUSE 3, 9, 11, HOUSE BOUNCE 2, 5, 9** (lean 2): a short root on each downbeat,
  with the kick (the "one and the offbeats" cell). The other kick-avoiding lines stay as they were, for HOUSE.
- **The deal** (lean 2 and 4): outside HOUSE a line is weighed by the share of its bars that play beat one (LIVE 0.15,
  ITALO 0.1, COSMIC 0.2, BOOGIE 0.3 for a line that never does; `BASS_ONE_W`); the world vote (`BASS_WORLD_NEW`) deals the
  kick-avoiding styles and ONE-NOTE PUMP less in LIVE, the 8th-pulse styles more and the sparse ones less in ITALO, the
  kick-avoiding styles less in COSMIC. HOUSE (french, ny) and BOOGIE (parked) are not steered.
- **Pedal bass**: LIVE has no automatic pedal bar any more (the other worlds keep it). Two new lines, **ITALO OCTAVES
  10-11**, carry pinned offbeats (`k`: a safe pin, the note keeps its home pitch and moves only where it would rub, on any
  beat); they sit in the rest pool (one deal in five) until Wim has heard them.

## Dealt, each line weighed by its deal share (tools/lab/bass_lean.py, the same 5 grooves per world on both sides)

| world | measure | lean | records p10 / p50 / p90 | before | after |
|---|---|---|---|---|---|
| LIVE | octave moves % | 1 | 0 / 0 / 23 | 9.6 | **5.7** |
| LIVE | bars with beat one % | 2 | 38 / 100 / 100 | 70.5 | **95.8** |
| LIVE | root % | 3 | 30 / 52 / 84 | 59.9 | **55.1** |
| LIVE | other notes (7ths, passing) % | 3 | 8 / 26 / 45 | 19.5 | **21.7** |
| LIVE | steps of 1-2 semitones % | 3 | 6 / 19 / 48 | 17.4 | **18.8** |
| LIVE | bass on the kick % | | 25 / 40 / 68 | 32.3 | **35.3** |
| ITALO | starts a bar | 4 | 4.1 / 8.0 / 15.6 | 6.7 | **7.7** |
| ITALO | note length, 16ths | 4 | 0.7 / 1.3 / 2.4 | 1.7 | **1.4** |
| ITALO | bars with beat one % | 2 | 76 / 100 / 100 | 80.5 | **96.1** |
| ITALO | octave moves % (the pump stays) | 1 | 0 / 3 / 78 | 29.3 | **24.5** |

Per style (LIVE): STRUT GROOVE octave moves 9.8 -> 1.6%, root 55 -> 51%; TIGHT FUNK octaves 7.0 -> 3.9%, other notes
26 -> 28%. Full tables: run `node tools/lab/bass_cards.mjs --k=5 > after.json` and `python3 tools/lab/bass_lean.py after.json
PATH/sections8.json --vs=before.json` (before = the same with `bassPatSet(true)`, or the v1.935 tree).

Pedal bars per 8 (tools/lab/bass_pedal.py, deal-weighted; records LIVE 0.27, ITALO 0.26): LIVE 0.42 -> 0.36, ITALO 0.16 ->
0.24. What is left in LIVE is mostly the measure's own noise (all-root lines read as held under a moving chord).

## Every line in every scale and progression (tools/lab/bass_port.mjs)

Each line, as it was and as rewritten, in the six scales over four progressions per world (LIVE, ITALO, HOUSE), judged by
the legality law (hpassIn on the chord track). Held notes (the notes the bass pass may move): **no illegal note in any
rewritten line** (before: 0.2% in OCTAVE DISCO, 0.14% in OFFBEAT HOUSE), and the notes that ring on illegal fall (OCTAVE
DISCO 0.09 -> 0%, ONE-NOTE PUMP 0.20 -> 0%). Figure tones (one 16th, free by design) a touch more colourful: STRUT GROOVE
0.5 -> 1.0%, TIGHT FUNK 2.5 -> 3.2% of them outside the chord's spelled and colour notes.

## The rulers

- Note scorecard, the 20 frozen grooves with the bass rebuilt from its card on both sides (`SC_PRE`): bass out-of-key 7.2
  -> 6.6%, rub 2.9 -> 2.7%, clash 4.7 -> 4.1%; every other part within noise.
- Scoreboard (`sh tools/lab/board.sh`, 200 seeds): pooled mean distance 0.33 -> 0.32; LIVE 0.42 -> 0.39 (bs_octave +0.47 ->
  +0.07), ITALO 0.37 -> 0.34 (bs_len +0.55 -> -0.06), BOOGIE 0.38 -> 0.37, HOUSE 0.44 -> 0.43 (bs_on_one -2.12 -> -0.97).
  Further in ITALO: bs_rest +0.35 -> +0.71 (short 8ths leave air; the records play more notes, not longer ones) and
  bs_fifth. Other measures that moved belong to a different deal (the bass changes what is dealt after it).

## Listening (TODAY, beta)

Seven old-line / new-line items (group BASS CARDS: TIGHT FUNK 4 and 5, STRUT GROOVE 2, OCTAVE DISCO 6, ONE-NOTE PUMP 4,
AFTER THE KICK 2, HOUSE BOUNCE 9) and two pin items (the pinned octave pump and the pinned root pulse on ITALO grooves).
What they cannot show: the world vote and the beat-one weighting change which lines are dealt, not how one line sounds.

## v1.939 ITALO AIR (Wim: "fix ITALO air")

Per line in 5 dealt ITALO grooves (`node tools/lab/bass_cards.mjs --k=5 --worlds=italo`): the 8th-pulse lines rest ~50% of
the 16ths (OCTAVE DISCO 1, 5, 12, 13; ONE-NOTE PUMP 2, 4, 8; MOOG 4, 7; ITALO OCTAVES 1, 5, 6, 8, 9, 11), together ~60% of
ITALO deals; ITALO OCTAVES 7 (the only long-note pump) rests 14%. Records 25%. Fix: in ITALO a dealt pulse note (a 16th, the
next note one 8th later) holds 1.5 16ths (`BASS_AIR_LEN`); same notes, ITALO only, `BASSAIR_OFF` = as before.

- Scoreboard (200 seeds, ITALO 48 grooves vs 42 records): bs_rest +0.71 -> +0.15, bs_root -0.59 -> -0.46, bs_other +0.21 ->
  +0.10, bs_len -0.06 -> +0.18, bs_approach +0.03 -> -0.13; pooled bs_rest +0.75 -> +0.61; world means unchanged at 2 decimals.
- Note scorecard, the 20 frozen grooves forced to ITALO with the bass rebuilt from its card on both sides: clash 4.6 -> 4.7%
  (noise); bass out-of-key 6.4 -> 4.5%, rub 2.7 -> 1.7% (a longer note counts as held, and the bass pass keeps held notes
  legal; a one-16th figure tone is free by design). Every other part within 0.1.
- Not touched: every other world rests ~40% too (LIVE +0.72, BOOGIE +0.70, HOUSE +1.12). The records' note lengths come from
  MIDI transcriptions, so this waits for the ear on ITALO first.
- TODAY: `bassair-octave-italo` (OCTAVE DISCO 13), `bassair-one-italo` (ONE-NOTE PUMP 8), both on the saved Munich ITALO groove.

## Wim's ear (2026-12-18, blind, `today-2026-12-18-v1.939-bass-cards-air.txt`) and what follows

- **Line rewrite:** the rewritten line won slightly five times (TIGHT FUNK 4 and 5, STRUT GROOVE 2, ONE-NOTE PUMP 4, AFTER THE
  KICK 2) and drew twice (OCTAVE DISCO 6, HOUSE BOUNCE 9). No loss: BASS_LIB2 stays. `BASSPAT_OLD` can go in a cleanup.
- **Pins:** the pinned octave pump lost strongly (FOLLOWS THE CHORDS, 5 stars), the pinned root pulse drew. v1.940:
  `BASSPIN_OFF` defaults true, so the k notes follow the chords. ITALO OCTAVES 10-11 stay in the rest pool.
- **ITALO AIR:** the octave pump fuller won slightly, the one-note root pump CLIPPED won strongly. v1.940: only a pulse note that
  moves to another note (root to octave) holds the dotted 16th; a repeated note stays clipped (`BASSAIR_ALL` = the v1.939 rule).
  ITALO bs_rest +0.71 -> +0.34 (v1.939: +0.15).
- All eleven items are parked.
