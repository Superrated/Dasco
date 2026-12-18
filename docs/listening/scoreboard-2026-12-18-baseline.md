# Scoreboard baseline, 2026-12-18 (align-to-corpus plan, stage 0)

Measured on the beta tree v1.919: the 200 fixed seeds (`node tools/lab/deal.mjs --n=200 --seed0=50000`) against the 217
eight-bar record sections (cut by `corpus_sections.py`, duplicate tracks removed, see below). Reproduce with
`sh tools/lab/board.sh`. Every later stage is re-measured on these seeds; compare Node with Node.

Distance = (dealt mean - records mean) / the records' spread, dealt grooves and records compared inside ONE world
(live = philly+sunset+classic, boogie = rink+garage, italo = italo+cosmic+munich, house = paris+jack+modern+plateau).
`plan 91` is the plan's first scoreboard (91 measures with a pooled records band): it comes out at 0.42 again, so the new
board and the old one agree. `!chords` marks a measure built on the chord read from the notes (rough, see below).

```
scoreboard: 200 dealt grooves (v1.919) vs 217 records' 8-bar sections
distance = (dealt mean - records mean) / records spread; inside = single dealt grooves inside the records' p10-p90

== POOLED: 200 grooves vs 217 records, 141 scored measures
                n    mean <=.25 <=.5  <=1    >1   inside
  shape        14    0.71     3    3    4     4      87%
  interplay    18    0.48     7    9    1     1      81%
  hook         15    0.40     6    5    3     1      84%
  feel         11    0.37     5    3    2     1      79%
  harmony      12    0.32     6    2    4     0      83%
  bassline     14    0.26     7    6    1     0      90%
  registers     7    0.24     4    2    1     0      94%
  placement    37    0.54    11   10   14     2      78%
  notes        13    0.37     6    3    4     0      88%
  ALL         141    0.44    55   43   34     9      83%
  no chords   124    0.47    45   40   30     9      83%
  plan 91      91    0.42    38   30   16     7      85%   (the 2026-12-18 board: 0.42; 37/31/16/7)
  goal (mean < 0.25, none beyond 1): not yet
  furthest 8:  measure                      dist   dealt  records  (p10-p90)  inside
     end_owners                          +4.00     3.7     0.6  (0.0-2.0)      9%
     sn_last16                           +2.97    13.8     1.8  (0.0-5.7)      5%
     str_b4                              +1.72    25.1    11.9  (2.9-21.4)     40%
     drum_fill                           +1.61   180.7   113.9  (77.8-164.4)     33%
     dev_at_turn                         +1.54    53.1    32.2  (17.3-50.0)     48%
     dev_b4                              +1.25    92.3    55.4  (20.0-100.0)    100%
     tm_keys                             +1.20     9.8     0.8  (-6.0-7.6)     32%
     hk_leap                             +1.06    36.1    16.7  (0.0-42.9)     69%

== LIVE: 50 grooves vs 83 records, 142 scored measures
                n    mean <=.25 <=.5  <=1    >1   inside
  shape        14    0.86     2    1    5     6      81%
  interplay    18    0.59     4    8    4     2      74%
  hook         15    0.40     6    4    5     0      80%
  feel         11    0.36     4    3    4     0      86%
  harmony      13    0.34     3    7    3     0      80%
  bassline     14    0.29     6    5    3     0      85%
  registers     7    0.31     4    1    2     0      87%
  placement    37    0.62    11   10   10     6      74%
  notes        13    0.39     7    2    3     1      82%
  ALL         142    0.50    47   41   39    15      79%
  no chords   124    0.53    40   33   36    15      79%
  goal (mean < 0.25, none beyond 1): not yet
  furthest 8:  measure                      dist   dealt  records  (p10-p90)  inside
     sn_last16                           +3.56    14.2     1.8  (0.0-5.7)      2%
     end_owners                          +3.35     3.4     0.7  (0.0-2.0)     18%
     dev_at_turn                         +1.98    54.0    32.1  (21.8-44.1)     24%
     str_b4                              +1.81    27.6    11.6  (0.0-17.4)     22%
     loop_lead                           -1.33     3.8     6.7  (4.0-8.0)     92%
     beat_keys                           -1.32    22.4    55.2  (24.8-93.3)     44%
     and_keys                            +1.32    51.2    25.9  (0.0-49.1)     58%
     dev_other                           -1.31    28.2    49.3  (27.8-66.7)     50%

== BOOGIE: 48 grooves vs 49 records, 142 scored measures
                n    mean <=.25 <=.5  <=1    >1   inside
  shape        14    0.75     3    3    4     4      87%
  interplay    18    0.47    10    4    3     1      77%
  hook         15    0.39     8    2    4     1      82%
  feel         11    0.69     4    1    3     3      64%
  harmony      13    0.39     4    5    4     0      79%
  bassline     14    0.32     7    3    4     0      86%
  registers     7    0.21     4    3    0     0      92%
  placement    37    0.61    10   13    7     7      72%
  notes        13    0.38     4    7    1     1      87%
  ALL         142    0.50    54   41   30    17      79%
  no chords   124    0.52    47   34   26    17      79%
  goal (mean < 0.25, none beyond 1): not yet
  furthest 8:  measure                      dist   dealt  records  (p10-p90)  inside
     end_owners                          +3.34     3.8     0.7  (0.0-2.0)      4%
     sn_last16                           +2.79    12.5     1.5  (0.0-5.0)      0%
     drum_fill                           +2.54   184.7   108.6  (83.6-146.9)     19%
     str_b4                              +2.30    25.7    11.3  (4.3-19.1)     27%
     swing                               +2.12     9.3    -0.9  (-4.9-3.4)     17%
     str_b8                              +2.03    26.0    12.2  (0.5-20.7)     25%
     dev_at_turn                         +1.56    55.3    32.7  (16.0-50.0)     35%
     tm_keys                             +1.54    10.4    -1.4  (-6.3-4.5)     17%

== ITALO: 48 grooves vs 42 records, 139 scored measures
                n    mean <=.25 <=.5  <=1    >1   inside
  shape        14    0.71     6    2    1     5      79%
  interplay    17    0.62    10    5    1     1      85%
  hook         15    0.45     6    5    2     2      86%
  feel         11    0.38     4    3    4     0      74%
  harmony      13    0.56     5    0    5     3      79%
  bassline     14    0.33     5    7    2     0      92%
  registers     6    0.27     3    3    0     0      92%
  placement    36    0.55    11   11   11     3      77%
  notes        13    0.49     5    3    3     2      84%
  ALL         139    0.51    55   39   29    16      82%
  no chords   121    0.51    48   36   24    13      82%
  goal (mean < 0.25, none beyond 1): not yet
  furthest 8:  measure                      dist   dealt  records  (p10-p90)  inside
     end_owners                          +6.87     4.2     0.5  (0.0-1.0)      0%
     sn_last16                           +3.90    15.8     1.5  (0.0-5.3)      0%
     drum_fill                           +2.10   174.2   112.6  (90.3-150.0)     27%
     dev_b4                              +1.76    97.9    48.9  (2.5-80.0)     10%
     str_b4                              +1.35    22.0    12.2  (5.3-21.8)     42%
     dev_at_turn                         +1.28    52.4    31.7  (13.3-50.0)     48%
     turn_dens                           +1.26   123.2   103.0  (82.9-125.1)     52%
     med_hstr                            +1.26    77.4    69.6  (60.0-77.0)     48%

== HOUSE (french): 54 grooves vs 43 records, 142 scored measures
                n    mean <=.25 <=.5  <=1    >1   inside
  shape        14    0.63     6    2    1     5      78%
  interplay    18    0.64     2   11    4     1      77%
  hook         15    0.44     4    4    7     0      79%
  feel         11    0.54     7    0    2     2      63%
  harmony      13    0.48     5    2    6     0      77%
  bassline     14    0.44     6    4    3     1      87%
  registers     7    0.39     2    3    2     0      92%
  placement    37    0.60    13    4   14     6      72%
  notes        13    0.42     5    4    2     2      84%
  ALL         142    0.53    50   34   41    17      77%
  no chords   124    0.55    44   28   35    17      77%
  goal (mean < 0.25, none beyond 1): not yet
  furthest 8:  measure                      dist   dealt  records  (p10-p90)  inside
     end_owners                          +4.86     3.4     0.4  (0.0-1.0)      4%
     bs_on_one                           -2.12    65.3    95.1  (87.5-100.0)     63%
     tm_keys                             +2.08    11.7     0.6  (-2.6-4.4)      9%
     str_b8                              +2.01    26.6    14.2  (6.4-20.9)     32%
     sn_last16                           +1.98    12.9     2.4  (0.0-6.0)      6%
     tm_bass                             +1.80     6.8     0.6  (-2.0-2.8)     15%
     str_b4                              +1.75    25.1    12.4  (4.5-20.1)     34%
     and_hstr                            +1.63    35.4    12.2  (0.0-31.2)     43%
```

## What stage 0 found

- **The shape of the gap is the same in every world.** Pooled 0.44, live 0.50, boogie 0.50, italo 0.51, house 0.53: no
  world is far ahead of another, and mostly the same measures lead: `end_owners` (parts with a new rhythm at a
  phrase end: dealt 3.4-4.2, records 0.4-0.7), `sn_last16` (snare pickups: 13-16% against 2%), `str_b4`/`str_b8` (strings
  piled into bars 4 and 8), `drum_fill`, `dev_at_turn`. That is stage A, per world, as planned. Stage A's target
  can be set per world from `tools/lab/bands_world.json`.
- **Per-world records differ where the plan said they would.** The world-specific furthest measures: boogie `swing` (+2.1)
  and `tm_keys` (+1.5); house `bs_on_one` (-2.1: dealt house basses start on beat one in 65% of bars, house records 95%) and
  `tm_bass`; italo `dev_b4`, `turn_dens`, `med_hstr` (+1.3: strings sit high); live `and_keys` / `beat_keys` (keys on the
  "and" 51% against 26% in live records) and `dev_other`. A pooled band would have hidden these.
- **The new placement measures matter.** 37 measures added (`detail.py`, set `placement`): per part range, median pitch,
  share of starts, share on the beats / the "and" / the in-between 16ths; keys-guitar median gap; share of starts below C2;
  strings' share of starts in bars 4 and 8; hook and strings evenness over the bars; snare pickups. Mean distance 0.54 pooled,
  the largest group after `shape` (0.71): stages C and D are measured by them.

## Is the part naming trustworthy? (checked by hand on 20 records and by count on all 227 readable records)

`python3 tools/lab/corpus_naming_check.py CORPUS/midi [--n=20 --seed=3] [--all]` prints, per track, the label and why.

- **The main layers are mostly right.** Where a track carries a name or a GM program (bass 32-39, strings 40-51, guitar
  24-31, piano/organ) the label is the instrument's, and melodies come from tracks called MELODY / LEAD / VOCAL. Misses seen
  in the 20: *Rockets - Cosmic Race*: a track with a bass program that plays high (72-81) note for note with the lead, so it
  is counted as a second bass; *Pointer Sisters - Neutron Dance*: the 'SYNTH LEAD' track sits at bass pitch (median E3), so
  the lead is not the melody; *Chicane - Offshore*: the track names are credits ('E-mail: ...'), so every label comes from
  the program alone; *Cameo - Word Up*: the lead is a 30-note flute line while a 321-note brass line is left out as 'other'.
- **Weak spots, counted over all records:** 44% have two or more tracks called bass (a doubled or layered bass); 44% have
  no lead track by name or program, so the lead is the highest leftover part (a flute, a bell, a brass line: usually the
  top melodic line, but not always "the hook"); 30% have a bass found by register alone (median below C3); 9% have keys
  from GM program 0 only; 33% have no guitar and 36% no strings track (those records simply lack the part: the measure
  counts only records that have it, `records_n`); 19% of all notes are left out as brass/pads/other.
- **Fixed now:** two tracks playing the same part note for note were both kept, so a doubled bass counted twice (12% of all
  bass rows, 21 records with over 30% duplicates). `corpus_sections.py` now keeps such notes once; `sections8.json` was
  re-cut (98,372 -> 94,497 rows). The board barely moves (pooled 0.45 -> 0.44), so no earlier conclusion changes.
- **Not fixed:** the lead fallback and the 'bass from register alone' guess. Measures on the hook (`hk_*`) and on the
  hook-strings pairs already carry the caution that a record's lead is usually a sung melody. Stage F (hook) reads only
  measures where records and Wim's 4-star grooves agree, which is the right guard.

## Chord reading: decision

The chord per half bar is read from the notes, the same way for records and dealt grooves. Checked against the chord
the dealer actually played (known for dealt grooves): the reader names the root in **65.5%** of 3,200 half bars; its
misses are the fifth (15%), the minor third (8%) and the major third (5%) above the real root (a m7 chord read as the major
triad a minor third up). A template reader that knows 7th chords (root + maj / min / dom7 / maj7 / min7, bass bonus on the
downbeat) gets **75%**. Not adopted: it would change every harmony number on both sides and the earlier baselines for a
10-point gain. Instead the scoreboard shows two rows, ALL and `no chords` (the 17 measures built on the reading
are left out of the second), and marks them `!chords`. Stage E can measure on the dealer's true chords for the dealt
side if it wants the better ruler (the rows carry the chord index).
