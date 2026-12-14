# Corpus cleanup + editor range check (Claude, 2026-12-14, Wim asked)

**For Muse/Knipoog and every chat that steers sound from the corpus.** Wim asked to check the
271-file disco MIDI corpus for records that don't belong, re-measure without them, and check
whether the melodic editors have enough range. Wim's word: remeasure, and pass this on.

## Short version

- **44 of 271 files left out → 227 files.** Three kinds: ballads (13, mostly PHILLY, 60–80 BPM),
  not disco/house (24: glam rock, ambient, new wave, soft rock, schlager, big beat, UK 2-step),
  and the same song counted in two worlds (7: four Modern Talking songs in ITALO *and* PARIS,
  Modjo "Lady" and Moloko "Sing It Back" in GARAGE *and* PLATEAU, "Praise You" in JACK *and* PLATEAU).
- **From now on, steer from the cleaned numbers** (tables below). Where `docs/corpus-genre.md`
  gives a target for PHILLY, SUNSET, PLATEAU, JACK, COSMIC or GARAGE, check it against the
  cleaned column first. CLASSIC, ITALO, MUNICH and RINK barely move.
- **Biggest shifts:** PHILLY (median tempo 103 → 120 BPM, syncopation 45 → 51%, repeat bars
  14 → 21%: the ballads were hiding a tighter, more repetitive dance world); JACK (bass octave
  jumps 1.2 → 2.0/bar, hook rest bars 59 → 47%); PLATEAU (hook rest bars 78 → 88%, hook nearly
  silent); COSMIC (hook rest bars 52 → 48%, strings span 17 → 12); SUNSET (hook a little sparser,
  2.25 → 1.99 notes/bar).
- **Still too small to trust:** JACK 5 files, PLATEAU 5. Treat their numbers as hints only.
- **Still skewed:** ITALO is 10 of 17 Modern Talking. Not removed (it is Euro-disco and it is
  the octave bass the world wants), but an ITALO target is largely one band's habit.
- **SUNSET** is a yacht/boogie world by design, so Al Jarreau, George Benson's vocal songs,
  Level 42, Jamiroquai, Imagination, Hall & Oates, Boz Scaggs etc. stay. Only the rock end left
  (Steely Dan ×5, Toto ×2, Christopher Cross ×2, Doobie Brothers ×3, "Breezin'").

## Editor range check (do the writers reach as far as the records?)

Semitone span of the notes a part plays in any 4 bars (one writer page), cleaned corpus:

| Part | records, typical 4 bars | 75% of songs within | 90% within | writer allows |
|---|---|---|---|---|
| Bass | 13 | 19 | 24 | 31 (R↓ … 5↑) |
| Hook | 11 | 14 | 20 | ≈27 (10 chord-note steps) |
| Strings | 17 | 26 | 33 | 24 (15 scale steps) |

- Bass and hook: enough room. Cleaning changes nothing here.
- Strings: covers the typical song, but a quarter of the records go wider in 4 bars (partly
  chords and octave doubling, not one line). Suggestion: a few more steps (to ~2.5 octaves),
  not a whole extra octave. Not built — Wim decides.
- Chords and guitar writers set rhythm/stroke, not pitch, so no range check applies.
- Separate from range: the **hook keypad labels** say R/2/3/4… but the hook writer steps
  through chord notes (Dm9: D F A C …), so "2" plays the 3rd and "R↑" shows C. And the
  strings keypad's last two keys have no label (index past the 8-name list). Both in
  `56b-keypad.js` around the `degWord` definition.

## Left out (44)

| world | file | why |
|---|---|---|
| classic | elton-john  EltonJohn BennyAndTheJets | not disco (glam rock) |
| classic | elton-john  EltonJohn BitchIsBack | not disco (glam rock) |
| classic | harold-melvin  If You Dont Know Me By Now | ballad |
| classic | heatwave  Always and Forever | ballad |
| cosmic | david-bowie  modern-love | not disco (rock) |
| cosmic | gary-numan  cars | not disco (new wave) |
| cosmic | vangelis  alpha | not disco (ambient) |
| cosmic | vangelis  voices | not disco (ambient) |
| garage | Craig David  fill me in craig david | not house (UK 2-step R&B) |
| garage | Modjo  MODJO lady 2 | duplicate of plateau (french house) |
| garage | Moloko  sing it back moloko | duplicate of plateau (french house) |
| jack | Fatboy Slim  Praise You | not house (big beat) |
| modern | Bruno Mars  versace on the floor bruno mars | ballad |
| modern | Daft Punk  aerodynamic 2 daft punk | not disco (rock/electronic) |
| modern | Daft Punk  contact daft punk | not disco (rock/electronic) |
| paris | dschinghis-khan  dschinghis-khan-moskau-artists-bands | not disco (schlager) |
| paris | modern-talking  modern-talking-atlantis-is-calling-k | duplicate of italo |
| paris | modern-talking  modern-talking-cheri-cher-lady-k | duplicate of italo |
| paris | modern-talking  modern-talking-geronimo-s-cadillac-k | duplicate of italo |
| paris | modern-talking  modern-talking-you-re-my-heart-you-re-my-soul-k | duplicate of italo |
| philly | barbara-mason  yes-i-m-ready | ballad |
| philly | billy-paul  me-and-mrs-jones | ballad |
| philly | delfonics  didnt-it-blow-your-mind-this-time-delfonics1-a77 | ballad |
| philly | lou-rawls  your-good-thing-is-about-to-end | ballad |
| philly | main-ingredient  just-dont-want-to-be-lonely | ballad |
| philly | major-harris  sideshow | ballad |
| philly | manhattans  kiss-and-say-goodbye | ballad |
| philly | stylistics  betcha-my-golly-wow | ballad |
| philly | stylistics  you-are-everything | ballad |
| philly | three-degrees  t-anders-three-degrees-when-will-i-see-you-again-k | ballad |
| plateau | Fatboy Slim  Praise You | not house (big beat) |
| sunset | Christopher Cross  Ride Like The Wind | not disco (soft rock) |
| sunset | Christopher Cross  Sailing | not disco (soft rock) |
| sunset | Doobie Brothers  It Keeps You Runnin | not disco (soft rock) |
| sunset | Doobie Brothers  Minute By Minute | not disco (soft rock) |
| sunset | Doobie Brothers  What A Fool Believes | not disco (soft rock) |
| sunset | George Benson  Breezin | not disco (jazz instrumental) |
| sunset | Steely Dan  Black Cow | not disco (rock) |
| sunset | Steely Dan  Doctor Wu | not disco (rock) |
| sunset | Steely Dan  Kid Charlemagne | not disco (rock) |
| sunset | Steely Dan  Peg | not disco (rock) |
| sunset | Steely Dan  Rikki Dont Lose That Number | not disco (rock) |
| sunset | Toto  Africa | not disco (rock) |
| sunset | Toto  Rosanna | not disco (rock) |

## Before / after per world (medians)

### classic — 43 → 39 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 6.22 | 6.22 |
| bass octave jumps/bar | 0.41 | 0.41 |
| bass rest bars % | 3.2 | 3.2 |
| hook notes/bar | 2.26 | 2.11 |
| hook rest bars % | 54.8 | 55.5 |
| hook register (MIDI) | 73.0 | 73.0 |
| chord change rate | 0.88 | 0.88 |
| root change rate | 0.68 | 0.68 |
| syncopation % | 57.0 | 59.2 |
| repeat bars % | 15.8 | 16.8 |
| clash % | 2.98 | 2.98 |
| notes/bar | 41.8 | 41.8 |
| tempo BPM | 113 | 115 |
| bass 4-bar span (st) | 13 | 13.0 |
| hook 4-bar span (st) | 12.0 | 12.0 |
| strings 4-bar span (st) | 21.5 | 22 |

### cosmic — 17 → 13 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 7.27 | 7.27 |
| bass octave jumps/bar | 0.21 | 0.25 |
| bass rest bars % | 6.1 | 5.8 |
| hook notes/bar | 2.45 | 2.45 |
| hook rest bars % | 52.2 | 47.7 |
| hook register (MIDI) | 72 | 76.0 |
| chord change rate | 0.82 | 0.86 |
| root change rate | 0.39 | 0.42 |
| syncopation % | 54.0 | 53.4 |
| repeat bars % | 36.6 | 36.6 |
| clash % | 3.52 | 3.52 |
| notes/bar | 27.0 | 27.0 |
| tempo BPM | 132 | 134 |
| bass 4-bar span (st) | 11.5 | 14 |
| hook 4-bar span (st) | 11.0 | 13.0 |
| strings 4-bar span (st) | 17.0 | 12 |

### garage — 16 → 13 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 4.77 | 4.99 |
| bass octave jumps/bar | 0.02 | 0.01 |
| bass rest bars % | 10.4 | 7.0 |
| hook notes/bar | 2.74 | 2.93 |
| hook rest bars % | 41.1 | 40.3 |
| hook register (MIDI) | 67.5 | 63.0 |
| chord change rate | 0.84 | 0.84 |
| root change rate | 0.63 | 0.67 |
| syncopation % | 62.6 | 66.0 |
| repeat bars % | 38.95 | 36.8 |
| clash % | 3.62 | 2.76 |
| notes/bar | 31.8 | 31.3 |
| tempo BPM | 124.0 | 120 |
| bass 4-bar span (st) | 12.0 | 11 |
| hook 4-bar span (st) | 11.25 | 10.5 |
| strings 4-bar span (st) | 13.5 | 10 |

### italo — 17 → 17 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 7.87 | 7.87 |
| bass octave jumps/bar | 4.14 | 4.14 |
| bass rest bars % | 4.7 | 4.7 |
| hook notes/bar | 2.61 | 2.61 |
| hook rest bars % | 35.5 | 35.5 |
| hook register (MIDI) | 74.0 | 74.0 |
| chord change rate | 0.87 | 0.87 |
| root change rate | 0.74 | 0.74 |
| syncopation % | 65.3 | 65.3 |
| repeat bars % | 31.2 | 31.2 |
| clash % | 1.1 | 1.1 |
| notes/bar | 36.3 | 36.3 |
| tempo BPM | 120 | 120 |
| bass 4-bar span (st) | 17.0 | 17.0 |
| hook 4-bar span (st) | 10.0 | 10.0 |
| strings 4-bar span (st) | 13.0 | 13.0 |

### jack — 6 → 5 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 11.57 | 13.01 |
| bass octave jumps/bar | 1.17 | 1.95 |
| bass rest bars % | 5.45 | 4.3 |
| hook notes/bar | 1.33 | 1.34 |
| hook rest bars % | 59.4 | 46.9 |
| hook register (MIDI) | 66.0 | 62.0 |
| chord change rate | 0.84 | 0.86 |
| root change rate | 0.33 | 0.29 |
| syncopation % | 59.8 | 64.1 |
| repeat bars % | 26.55 | 26.1 |
| clash % | 4.76 | 5.67 |
| notes/bar | 31.4 | 37.0 |
| tempo BPM | 121.5 | 122 |
| bass 4-bar span (st) | 17.5 | 19 |
| hook 4-bar span (st) | 9.5 | 10 |
| strings 4-bar span (st) | 16.75 | 19 |

### modern — 21 → 18 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 7.12 | 7.75 |
| bass octave jumps/bar | 1.75 | 1.89 |
| bass rest bars % | 7.0 | 6.5 |
| hook notes/bar | 2.31 | 2.27 |
| hook rest bars % | 51.9 | 51.75 |
| hook register (MIDI) | 67.0 | 67.75 |
| chord change rate | 0.92 | 0.92 |
| root change rate | 0.59 | 0.59 |
| syncopation % | 61.1 | 60.7 |
| repeat bars % | 33.3 | 32.9 |
| clash % | 3.11 | 3.12 |
| notes/bar | 32.7 | 37.45 |
| tempo BPM | 120 | 120.5 |
| bass 4-bar span (st) | 19 | 19.0 |
| hook 4-bar span (st) | 17 | 17.0 |
| strings 4-bar span (st) | 19.5 | 19.5 |

### munich — 14 → 14 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 7.52 | 7.52 |
| bass octave jumps/bar | 1.39 | 1.39 |
| bass rest bars % | 6.7 | 6.7 |
| hook notes/bar | 3.21 | 3.21 |
| hook rest bars % | 32.4 | 32.4 |
| hook register (MIDI) | 70.0 | 70.0 |
| chord change rate | 0.87 | 0.87 |
| root change rate | 0.56 | 0.56 |
| syncopation % | 60.05 | 60.05 |
| repeat bars % | 39.45 | 39.45 |
| clash % | 2.15 | 2.15 |
| notes/bar | 33.1 | 33.1 |
| tempo BPM | 120.0 | 120.0 |
| bass 4-bar span (st) | 16.0 | 16.0 |
| hook 4-bar span (st) | 11.0 | 11.0 |
| strings 4-bar span (st) | 21.0 | 21.0 |

### paris — 24 → 19 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 8.64 | 7.93 |
| bass octave jumps/bar | 0.42 | 0.45 |
| bass rest bars % | 2.9 | 2.9 |
| hook notes/bar | 2.13 | 2.35 |
| hook rest bars % | 51.1 | 47.3 |
| hook register (MIDI) | 75.0 | 74 |
| chord change rate | 0.9 | 0.9 |
| root change rate | 0.72 | 0.73 |
| syncopation % | 62.65 | 61.2 |
| repeat bars % | 39.3 | 39.3 |
| clash % | 1.1 | 1.1 |
| notes/bar | 41.3 | 38.7 |
| tempo BPM | 120.0 | 120 |
| bass 4-bar span (st) | 14.0 | 13.0 |
| hook 4-bar span (st) | 9.75 | 9.5 |
| strings 4-bar span (st) | 11.25 | 10.0 |

### philly — 28 → 18 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 6.17 | 6.35 |
| bass octave jumps/bar | 0.1 | 0.1 |
| bass rest bars % | 3.55 | 4.55 |
| hook notes/bar | 2.93 | 2.73 |
| hook rest bars % | 45.2 | 45.45 |
| hook register (MIDI) | 74.5 | 76.75 |
| chord change rate | 0.89 | 0.88 |
| root change rate | 0.62 | 0.57 |
| syncopation % | 45.1 | 51.0 |
| repeat bars % | 13.65 | 21.25 |
| clash % | 2.02 | 2.0 |
| notes/bar | 38.5 | 38.5 |
| tempo BPM | 103.0 | 119.5 |
| bass 4-bar span (st) | 12.0 | 11.0 |
| hook 4-bar span (st) | 12 | 12 |
| strings 4-bar span (st) | 17 | 21.5 |

### plateau — 6 → 5 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 5.51 | 5.43 |
| bass octave jumps/bar | 0.0 | 0.0 |
| bass rest bars % | 14.1 | 15.7 |
| hook notes/bar | 0.82 | 0.12 |
| hook rest bars % | 77.8 | 87.6 |
| hook register (MIDI) | 70.5 | 69 |
| chord change rate | 0.77 | 0.85 |
| root change rate | 0.37 | 0.32 |
| syncopation % | 58.15 | 58.4 |
| repeat bars % | 40.8 | 44.8 |
| clash % | 1.86 | 2.3 |
| notes/bar | 37.4 | 31.2 |
| tempo BPM | 121.5 | 123 |
| bass 4-bar span (st) | 11.5 | 10.0 |
| hook 4-bar span (st) | 7.0 | 10.5 |
| strings 4-bar span (st) | 13.0 | 13.0 |

### rink — 37 → 37 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 6.35 | 6.35 |
| bass octave jumps/bar | 0.18 | 0.18 |
| bass rest bars % | 4.8 | 4.8 |
| hook notes/bar | 2.68 | 2.68 |
| hook rest bars % | 44.5 | 44.5 |
| hook register (MIDI) | 74.0 | 74.0 |
| chord change rate | 0.88 | 0.88 |
| root change rate | 0.69 | 0.69 |
| syncopation % | 58.8 | 58.8 |
| repeat bars % | 28.4 | 28.4 |
| clash % | 2.39 | 2.39 |
| notes/bar | 33.2 | 33.2 |
| tempo BPM | 120 | 120 |
| bass 4-bar span (st) | 12.0 | 12.0 |
| hook 4-bar span (st) | 10.0 | 10.0 |
| strings 4-bar span (st) | 16.0 | 16.0 |

### sunset — 42 → 29 files

| metric | all | cleaned |
|---|---|---|
| bass notes/bar | 6.27 | 6.28 |
| bass octave jumps/bar | 0.26 | 0.28 |
| bass rest bars % | 3.6 | 3.7 |
| hook notes/bar | 2.25 | 1.99 |
| hook rest bars % | 53.3 | 53.4 |
| hook register (MIDI) | 72.0 | 72.0 |
| chord change rate | 0.89 | 0.94 |
| root change rate | 0.74 | 0.78 |
| syncopation % | 56.95 | 56.9 |
| repeat bars % | 18.4 | 21.6 |
| clash % | 3.48 | 3.31 |
| notes/bar | 32.05 | 32.6 |
| tempo BPM | 112.0 | 109 |
| bass 4-bar span (st) | 14.0 | 14.0 |
| hook 4-bar span (st) | 10.75 | 10.0 |
| strings 4-bar span (st) | 15.5 | 14 |

## Reproduce

The corpus itself is not in the repo (Wim's zip `Corpus_and_metrics`, folder
`dasco-corpus-and-metrics/corpus/disco-reference-midi`). With it unpacked at `$C`:

```sh
cd tools/corpus-clean && export OUT=/tmp/cc && mkdir -p $OUT
python3 -I rng.py $C                         # tempo + 4-bar spans per file -> $OUT/rng.json
python3 excl.py                              # the exclusion rules -> $OUT/excluded.json
for w in cosmic garage italo jack modern munich paris philly plateau rink sunset; do
  python3 -I $C/analyzer/analyze.py $C/midi/$w --json --main-bars > $OUT/an_$w.json; done
python3 -I $C/analyzer/analyze.py $C/midi/*.mid --json --main-bars > $OUT/an_classic.json
python3 cmp.py                               # before/after medians -> $OUT/cmp.json
```

`excluded.json` and `cmp.json` in this folder are the results of this run. The exclusion
rules are in `excl.py` (world + filename + reason) — change them there, not by hand.
