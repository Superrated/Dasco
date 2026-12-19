# The hook generator (lab only)

Hook cards written by a generator, cut down by filters, picked by Wim's ear, appended to `HOOK_LIB` as ordinary cards
(Wim 2026-12-19: hybrid, "generated into patterns before"). Lane file: `docs/handoffs/hook-generator.md`. Nothing here
changes what users are dealt: candidates reach the app only as TODAY items (`src/js/21b-hook-gen.js`, kind `hookgen`).

    # 1. write candidates (seeded: the same --seed gives the same cards; out/raw-*.json is gitignored for that reason)
    for w in live italo french; do node tools/hookgen/gen.mjs --world=$w --n=300 > tools/hookgen/out/raw-$w.json; done
    # 2. plan each candidate + the dealable library cards over the world's own grooves (4 in its scale, 2 x six scales) ~2 min
    for w in live italo french; do node tools/hookgen/plan.mjs --world=$w --cands=tools/hookgen/out/raw-$w.json > /tmp/plan-$w.jsonl; done
    # 3. filters (a) portability (b) faults (c) phrase numbers (d) RECORD FIT tie-break (e) distinct -> ranked file   ~1.5 min
    for w in live italo french; do python3 tools/hookgen/filter.py $w /tmp/plan-$w.jsonl tools/hookgen/out/raw-$w.json > tools/hookgen/out/ranked-$w.json; done
    # 4. shortlist into the app, try every shortlisted card on the free fresh grooves through the item's own code path
    python3 tools/hookgen/pick.py shortlist
    node tools/hookgen/grooves.mjs f33 f34 ... > /tmp/grooves.jsonl
    python3 tools/hookgen/assign.py /tmp/grooves.jsonl > tools/hookgen/out/batch1.json
    # 5. keep only the cards the items use; then write the TODAY items (48a-today-items.js) from batch1.json
    python3 tools/hookgen/pick.py final tools/hookgen/out/batch1.json

| file | what |
|---|---|
| `gen.mjs` | phrase skeletons per role (MELODY call + answer on one rhythm, LINE one long line + tag, RIFF one-bar cell x3 + turn, half of them `stay`, ARP chord figures that follow the chords), rhythm cells per beat, key-step pitches with chord notes on the beats and on long notes (`tools/cards/rewrite.py`'s degree -> chord-tone + scale-step conversion), range <= 10 degrees, register drawn |
| `plan.mjs` | candidates appended to `HOOK_LIB` inside the run only, applied like `tools/lab/matrix.mjs` applies a card, 8 bars planned with `NOTE_ONLY` |
| `filter.py` | the gates are the LIBRARY's own numbers in the same grooves: worst scale context <= the library's 75th percentile, mean <= its median; own-scale trouble and hook x strings rubs <= its median; played phrase length / phrases / call inside the world's records' p10-p90 (`tools/lab/bands_world.json`); not alike a library card or a better candidate (rhythm + contour) |
| `pick.py` | shortlist (role caps) and final card list -> `src/js/21b-hook-gen.js` (generated) |
| `grooves.mjs` + `assign.py` | each shortlisted card on each free fresh groove of its world via `grooveApply` + `hookGenSide`; a pairing counts when its trouble is no worse than the dealt hook's + 2, the hook sounds in 6+ bars, no more strings rubs; greedy best-first, one item per card, two per groove |

## Batch 1 (2026-12-19, beta v1.957): 21 TODAY items on f33..f47

900 candidates (300 per world), 153 survive the filters (LIVE 59, ITALO 85, HOUSE 9), 21 on TODAY (LIVE 8, ITALO 5,
HOUSE 8). Played in the dealer's grooves, survivors against the library cards in the same grooves (records in brackets):

| world | phrase length, beats | phrases / 8 bars | hook sounds, % of loop | own-scale trouble | trouble over six scales |
|---|---|---|---|---|---|
| LIVE | 9.9 vs 4.4 (12.8) | 2.6 vs 5.7 (3.3) | 56 vs 27 (~57) | 1.4 vs 6.0 | 7.3 vs 16.0 |
| ITALO | 16.4 vs 4.6 (13.1) | 2.1 vs 6.1 (3.4) | 61 vs 29 | 1.7 vs 6.3 | 8.7 vs 12.2 |
| HOUSE | 17.4 vs 5.7 (15.4) | 2.1 vs 6.5 (3.1) | 73 vs 35 | 6.1 vs 9.1 | 8.6 vs 11.8 |

What the first batch taught the generator (rules already changed): riffs walking through the key had the worst trouble
of every role (24 vs 12), so riffs now use root / fifth / octave with a third now and then and a short approach note;
riffs that stay at home broke in most HOUSE scales, so half the riffs follow the chord. Open for batch 2: the played
line still moves by step less than the records (14-29 % vs 32-41 %) and ITALO leaps a lot (48 %: riff octaves, arp
figures); HOUSE survives the portability gate least (224 of 300 cut). The band's talk map can rest the hook (an
ANSWERS THE HOOK card with a bar of air plays the hook in bar 1 of 4 only), so the phrase numbers are the played ones.

## Batch 2 rules (2026-12-19, lab only so far: `out/ranked2-*.json`)

Where batch 1's gaps came from (`/tmp`-style diagnostics over the 900 planned cards, per role and per scale degree):
- **Steps:** the melodies and lines already stepped like the records (written 47-49 %, played 34-41 %); riffs (root /
  fifth / octave) and arps (octave-jumping figures) stepped 5-13 % and leapt 60-74 %, which pulled the average down.
- **ITALO leaps:** the same riffs and arps (ITALO's mix is 35 % arps, 25 % riffs).
- **HOUSE portability:** a hook note on the 6th clashed with the band 44-48 % of the time (dorian contexts 33-43 % in
  every world), the 3rd 27-31 % in HOUSE, a passing 2nd 12 % in the own scale and 32-63 % in four of the other scales;
  root, 4th, 5th and 7th under 6 %.

Rules changed in `gen.mjs`: riffs walk a ladder of the safe notes (5th and 7th below the root, root, 3rd, 4th, 5th, 7th,
octave; HOUSE without the 3rd) by step or repeat, beats on root / 5th / 7th; arps use close figures (a third or a step
from note to note, the end leading back into the start) and short runs through safe notes, bar 4 lifts one chord note
instead of an octave; passing notes of an 8th or longer avoid the 2nd and 6th (16ths keep them: banning those cut the
melodies' steps to 29 %); HOUSE lands on root, 5th and 7th, the 3rd rare, never the 6th. `filter.py` ranks on steps and
leaps against the records too. Tried and reverted: counting a 16th passing note's rubs as spice (the app's hook rule)
also cleaned the library, so the library-relative gates tightened (LIVE's to zero) and fewer cards survived.

| world | survivors b1 -> b2 | leaps b1 -> b2 (top 14) | steps b1 -> b2 (top 14) | records step / leap |
|---|---|---|---|---|
| LIVE | 59 -> 71 | 30 -> 21 (16) | 19 -> 22 (34) | 41 / 15 |
| ITALO | 85 -> 82 | 48 -> 20 (15) | 14 -> 21 (31) | 36 / 16 |
| HOUSE | 9 -> 38 | 24 -> 13 (15) | 29 -> 33 (34) | 32 / 21 |

Survivors keep the phrase shape (2-3 phrases per 8 bars, the hook sounding on 58-74 % of the loop) and their trouble
(1.3-5.1 against the library's 6-9). Riffs and arps still survive less (all-scale trouble), and the stepping ones rank
under the melodies, so a shortlist needs its role caps.

## Batch 3 (2026-12-19, lab only: `out/ranked3-*.json`; batch 2 re-ranked: `out/ranked2r-*.json`)

After the records' hooks were unguessed (`docs/corpus-hooks-unguessed-2026-12-19.md`):
- **The ruler** (`filter.py`): a card is judged against the records' REAL hooks (`tools/lab/bands_hook_real.json`), its
  family deciding which: the riff family (RIFF, ARP, HORN, LOOP) against the instrumental hooks, the voice family
  (MELODY, LINE) against the sung melodies. Cut on the family's pooled p10-p90 (phrase length, phrases, call); rank on
  phrase length, phrases, call, motif, steps, leaps, off 16ths, phrases on beat one, sounding, on top (per world where the
  world has 5+ hooks). The same code measures cards and records (`hook_truth.extra`). `--old-ruler` = before.
  `compare.py` prints a ranked file per type against the records and the library.
- **Two new types** (card role RIFF, `gen.type` HORN / LOOP): HORN (LIVE, BOOGIE): a 3-4 beat legato figure through the
  safe notes, often starting after the one, answered a bar apart (7 in 10) or in bar 2. LOOP (HOUSE): a 2-bar legato
  phrase cycling through the 8 bars, no note across a half bar, every note of an 8th or more on a chord note.
- **Mix per world** follows the records' share of instrumental hook lines, with the riff family over-weighted (Dasco
  always has a hook): LIVE MELODY 35 LINE 15 HORN 35 RIFF 10 ARP 5; ITALO RIFF 30 ARP 30 MELODY 30 LINE 10; HOUSE LOOP 35
  RIFF 25 MELODY 25 ARP 10 LINE 5. Voice family: fewer phrases on beat one (records 11-17 %, Dasco 50 %), more off 16ths.
- Tried and reverted: more off-16th cells in the RIFF type (ITALO riffs' portability trouble 12.9 -> 16.8; the records'
  ITALO / HOUSE hooks are not syncopated). HORN took three runs: answering in bar 2 chopped it into 8 phrases of 2.5 beats;
  the safe-note ladder made it leap; now 40 of 105 survive.

Survivors (300 per world, seed 3; today's band, gates = the library's medians in the same grooves):

| world | survive | by type | top riff family vs records' hooks (phrase beats / phrases / steps / off 16ths / sounding) |
|---|---|---|---|
| LIVE | 89 | HORN 40/105, MELODY 33/103, LINE 14/44, ARP 2/10, RIFF 0/38 | HORN 2.4 / 6 / 13 % / 58 % / 38 %  (records 3.4 / 4.5 / 44 % / 36 % / 40 %) |
| ITALO | 51 | MELODY 31/104, ARP 12/90, RIFF 6/84, LINE 2/22 | 8.6 / 3 / 17 % / 22 % / 77 %  (records 7.3 / 3 / 22 % / 20 % / 60 %) |
| HOUSE | 6 | LINE 3/19, LOOP 2/97, MELODY 1/70 | LOOP 27 / 1.2 / 21 % / 9 % / 92 %  (records 32 / 1 / 61 % / 0 % / 89 %) |

Batch 2's survivors planned again in today's band: LIVE 38 of 71, ITALO 38 of 82, HOUSE 4 of 38 pass the gates; the new
ruler keeps 7 / 9 / 4 of the old ruler's top 14. Open: **HOUSE** fails on portability whatever the type (the gate is
the library's median, port_mean 8.3, and the six-scale test is harsher than any record in one key); the records' HOUSE
loops step a lot (61 %) through notes our harmony contexts punish (2nd, 6th). Whether HOUSE's gate should be the
library's 75th percentile instead is a decision for the shortlist stage. The horns still step too little (13 % vs 44 %).

## Phase 4b step 1: the shape filler on the library cards (2026-12-19, beta v1.962)

Batch 1's ratings (dealt 13, generated 3, 5 draws) moved the work to SHAPE CARDS: the filler (`src/js/47h-shapefill.js`,
`SHAPEFILL_ON`) keeps a card's rhythm, contour and landings and writes its pitches for the groove. Measured on the library
itself, before any generated shape:

    echo '[]' > /tmp/empty.json
    for w in live italo french; do node tools/hookgen/plan.mjs --world=$w --cands=/tmp/empty.json > /tmp/sf0-$w.jsonl
      node tools/hookgen/plan.mjs --world=$w --cands=/tmp/empty.json --pre='SHAPEFILL_ON=true' > /tmp/sf1-$w.jsonl
      python3 tools/hookgen/shapecmp.py $w /tmp/sf0-$w.jsonl /tmp/sf1-$w.jsonl; done

`plan.mjs --pre=` runs JS before planning (any flag). Written -> filled, only the cards the filler writes (~36 of 76):

| world | trouble own scale | six scales mean / worst | portability gate | steps % | leaps % |
|---|---|---|---|---|---|
| LIVE | 4.2 -> 1.1 | 17.4 -> 7.0 / 55 -> 27 | 17 -> 34 | 26 -> 30 | 32 -> 27 |
| ITALO | 6.4 -> 2.3 | 14.9 -> 5.7 / 47 -> 29 | 14 -> 32 | 28 -> 32 | 36 -> 29 |
| HOUSE | 7.4 -> 3.4 | 10.6 -> 2.9 / 50 -> 14 | 13 -> 34 | 27 -> 35 | 34 -> 23 |

Step pull (`SHAPEFILL_STEP`): 0.35 / 0.5 / 0.7 / 1 gave steps 30-36 / 34-44 / 52-58 / 59-61 % with leaps 29-33 / 24-29 /
11-13 / 6-7 % and 39 / 40 / 55 / 64 % of notes moved; 0.5 kept the trouble lowest and the cards recognisable (the default).
Those runs judged against legal()'s colour sets; the final version judges landings, beats and long notes against the chord
as the band voices it (`chordNotes`, the ruler's chord tones), which lowered the trouble further and the steps a little.
