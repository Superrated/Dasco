# Bass cards against the records (2026-12-18)

Wim: "Compare current cards with corpus first", before any bass card rewrite. Tools: `tools/lab/bass_cards.mjs` (every
BASS_LIB line put into the same 5 dealt grooves per world, all other parts unchanged, 8 bars planned in Node) and
`tools/lab/bass_cards.py` (look.metrics, the scoreboard's ruler, against the 8-bar full-action sections of the private
corpus). Beta v1.933 + the v1.935 redeal / call-and-response work, which does not touch the bass. Numbers only.

## The short version

The library is mostly inside the records' middle 80% line by line (60-100% of lines per measure). Where it leans
off, it leans the same way in every world:

1. **Octave jumps.** About 1 move in 5 is an octave (LIVE 20.7%, ITALO 20.5%). LIVE records: median 0%, p90 23%. It's
   not one style: STRUT (chic) 20%, TIGHT FUNK 19%, OCTAVE 34%, ITALO 60%. LIVE's biggest gap (0.9 spreads).
2. **Beat one.** Records play beat one in nearly every bar (LIVE p10 37%, ITALO p10 76%, both medians 100%). The
   OFFBEAT HOUSE, AFTER THE KICK and HOUSE BOUNCE lines (34 of 104) never do, and those styles are 22% of LIVE bass
   deals and 19% of ITALO deals. ITALO's biggest gap.
3. **Root-heavy, few walking notes in LIVE.** Roots 70% of starts (records 52%), other notes (3rds, 7ths, passing)
   14% (records 26%), steps of 1-2 semitones 12% (records 19%), chord tones on the beat 95% (records 81%). The
   records' bass walks more and jumps less.
4. **ITALO is too sparse and too long.** Records median 8 starts a bar (p90 15.6), note length 1.3 16ths; the library
   averages 5.6 starts and 2.0 16ths. Only the ITALO and MOOG styles (10 lines) play 7.5-9 a bar, and they are 31% of
   ITALO deals.
5. **On the kick a bit low** (LIVE 31% vs 40%, ITALO 35% vs 42%), mostly the offbeat styles again. Register sits
   ~4 semitones above the records' median (40 vs 36 in LIVE), even with the stage D lower bass.

Fine: notes a bar and rests in LIVE, the fifth, range, approach notes into a chord change, loop length.

Deal shares per world (60 deals x 4 cards): LIVE chic 24, funk 22, one 11, after 10, dub 9, bounce 8, offbeat 4,
moog 4, octave 3, evolve 3, italo 2 (%). ITALO moog 18, octave 18, italo 13, one 10, after 10, funk 9, bounce 6, chic
5, dub 4, offbeat 3, evolve 3.

Per style, LIVE grooves (starts a bar / note length / beat one % / on kick % / octave moves % / roots %):
chic 5.3/1.6/92/38/20/66 · funk 5.5/1.7/95/33/19/62 · octave 5.5/1.9/100/41/35/82 · italo 9.1/0.9/100/37/60/82 ·
one 5.2/1.9/100/48/9/90 · moog 7.5/1.1/100/40/19/48 · offbeat 5.0/2.0/10/13/26/76 · after 5.4/2.0/7/15/14/69 ·
dub 4.0/2.1/100/47/14/70 · evolve 4.4/3.0/100/51/12/69 · bounce 7.0/1.3/0/8/15/61.

Caveats: HOUSE is not a corpus target (Wim) and BOOGIE is parked; their tables are below for completeness. Where the
records' p10 and p90 are equal (beat one in ITALO and HOUSE), z is in plain percentage points / 100 and overstates.
Every line is measured in every world, dealt there or not; the deal shares above say what a player meets.

---

# Every bass card against the records (2026-12-18)

Each BASS_LIB line was put into the same dealt grooves (5 per world, all other parts unchanged) and planned for 8 bars; the records are the 8-bar full-action sections of the private corpus (live = philly+sunset+classic, boogie = rink+garage, italo = italo+cosmic+munich). z = (line - records median) / (records p90 - p10), so |z| over 0.5 sits outside the records' middle 80%. Library = every dealable line weighed once (skipped lines left out).


## LIVE: 83 record sections, 104 dealable lines (20 skipped)

| measure | records p10 | p50 | p90 | library mean | library p10-p90 | lines inside the records' middle 80% |
|---|---|---|---|---|---|---|
| bs_notes_bar | 3.8 | 6.4 | 9.0 | **5.6** | 4.0-8.0 | 84% |
| bs_len | 0.9 | 1.7 | 3.1 | **1.8** | 0.9-2.5 | 86% |
| bs_rest | 4.1 | 27.3 | 51.6 | **40.5** | 25.6-52.3 | 88% |
| bs_on_one | 37.5 | 100.0 | 100.0 | **67.3** | 0.0-100.0 | 67% |
| bass_on_kick | 25.0 | 40.4 | 67.5 | **31.3** | 7.9-51.8 | 67% |
| bs_offbeat | 0.0 | 23.7 | 48.9 | **24.0** | 0.9-52.9 | 88% |
| bs_8th_off | 9.9 | 32.8 | 50.0 | **44.1** | 21.4-71.9 | 73% |
| bs_root | 30.0 | 52.3 | 83.6 | **69.7** | 52.1-85.4 | 88% |
| bs_fifth | 0.0 | 9.5 | 26.1 | **9.3** | 3.1-17.8 | 100% |
| bs_other | 7.9 | 25.7 | 45.3 | **14.4** | 5.2-23.2 | 81% |
| bs_octave | 0.0 | 0.0 | 23.0 | **20.7** | 1.0-41.7 | 62% |
| bs_step | 6.0 | 19.0 | 47.9 | **12.3** | 3.1-23.3 | 72% |
| bs_same | 8.9 | 30.8 | 67.9 | **29.2** | 4.4-54.1 | 79% |
| bs_range | 7.0 | 14.0 | 27.0 | **17.9** | 15.8-19.8 | 99% |
| rng_bass | 7.0 | 12.0 | 24.8 | **15.7** | 11.6-18.6 | 97% |
| med_bass | 31.0 | 36.0 | 45.0 | **39.9** | 37.2-43.0 | 92% |
| bs_approach | 12.5 | 46.4 | 78.0 | **44.7** | 26.2-64.3 | 96% |
| loop_bass | 1.0 | 2.0 | 8.0 | **4.4** | 1.6-6.4 | 100% |
| tone_bass | 57.4 | 80.6 | 100.0 | **95.0** | 85.4-100.0 | 100% |

Furthest from the records (library mean, in records spreads): bs_octave 0.90, bs_on_one 0.52, loop_bass 0.34, tone_bass 0.34, bs_root 0.33, bs_other 0.30

| line | deck | mean abs z | furthest out (z) |
|---|---|---|---|
| TIGHT FUNK 14 | main | 0.15 | bs_rest +0.43, bs_len -0.31, loop_bass +0.26 |
| STRUT GROOVE 13 | main | 0.15 | bs_rest +0.53, loop_bass +0.43, bs_fifth +0.37 |
| EVOLVING 4 | main | 0.17 | bs_octave +0.73, bs_step -0.40, bs_approach -0.36 |
| DUB HOLD 6 | main | 0.19 | bs_rest +0.72, bs_notes_bar -0.66, loop_bass +0.29 |
| DUB HOLD 7 | main | 0.20 | bs_octave +0.77, tone_bass +0.46, bs_root +0.38 |
| TIGHT FUNK 11 | ok | 0.20 | loop_bass +0.51, bs_same -0.45, bs_rest +0.44 |
| TIGHT FUNK 15 | main | 0.21 | bs_notes_bar +0.89, bs_offbeat +0.56, bass_on_kick -0.48 |
| TIGHT FUNK 2 | main | 0.21 | loop_bass +0.51, bs_8th_off +0.50, rng_bass +0.30 |
| STRUT GROOVE 15 | main | 0.22 | bs_approach +0.51, bs_rest +0.38, bs_offbeat -0.38 |
| ONE-NOTE PUMP 3 | main | 0.23 | bs_same +0.63, bs_root +0.44, bs_rest +0.43 |
| MOOG SEQUENCE 8 | main | 0.23 | loop_bass +0.63, bs_rest +0.53, bs_fifth +0.49 |
| STRUT GROOVE 14 | main | 0.23 | bs_on_one -1.20, bs_rest +0.58, bs_approach +0.42 |
| TIGHT FUNK 16 | main | 0.25 | bs_on_one -1.20, bs_rest +0.46, bass_on_kick -0.45 |
| TIGHT FUNK 5 | main | 0.25 | bs_octave +0.76, tone_bass +0.43, loop_bass +0.43 |
| STRUT GROOVE 5 | main | 0.26 | bs_octave +1.16, bs_offbeat -0.45, bs_8th_off +0.36 |
| TIGHT FUNK 1 | main | 0.26 | bs_octave +1.09, bs_same -0.47, med_bass +0.43 |
| DUB HOLD 2 | main | 0.26 | bs_octave +0.99, loop_bass +0.51, bs_root +0.46 |
| TIGHT FUNK 9 | main | 0.26 | bs_octave +1.07, tone_bass +0.46, loop_bass +0.40 |
| MOOG SEQUENCE 7 | main | 0.27 | bs_octave +0.79, bs_rest +0.47, med_bass +0.47 |
| EVOLVING 2 | main | 0.27 | bs_len +0.69, bs_offbeat -0.49, bs_notes_bar -0.43 |
| STRUT GROOVE 7 | main | 0.27 | bs_octave +0.93, bs_8th_off +0.62, tone_bass +0.37 |
| DUB HOLD 4 | main | 0.27 | bs_octave +1.07, loop_bass +0.46, bs_rest +0.44 |
| OCTAVE DISCO 6 | main | 0.27 | bs_octave +0.85, med_bass +0.65, loop_bass +0.57 |
| TIGHT FUNK 4 | main | 0.27 | bs_octave +0.95, loop_bass +0.63, bs_rest +0.49 |
| STRUT GROOVE 6 | main | 0.27 | bs_octave +1.06, bs_8th_off +0.47, tone_bass +0.46 |
| TIGHT FUNK 3 | main | 0.27 | loop_bass +0.63, bs_octave +0.60, bs_rest +0.49 |
| EVOLVING 3 | main | 0.27 | bs_octave +0.87, bs_offbeat -0.45, bs_root +0.43 |
| STRUT GROOVE 3 | main | 0.27 | bs_octave +0.89, loop_bass +0.46, tone_bass +0.46 |
| EVOLVING 5 | ok | 0.27 | bs_len +0.96, bs_notes_bar -0.57, bass_on_kick +0.53 |
| DUB HOLD 1 | main | 0.27 | bs_octave +0.81, bs_rest +0.54, bs_notes_bar -0.52 |
| STRUT GROOVE 2 | main | 0.28 | bs_octave +0.75, bs_rest +0.48, bs_root +0.41 |
| MOOG SEQUENCE 1 | main | 0.28 | bs_octave +0.89, med_bass +0.51, bs_fifth +0.51 |
| STRUT GROOVE 1 | main | 0.28 | bs_octave +1.14, bs_root +0.50, bs_rest +0.50 |
| TIGHT FUNK 6 | main | 0.28 | bs_octave +1.32, loop_bass +0.74, tone_bass +0.41 |
| DUB HOLD 3 | main | 0.29 | bs_notes_bar -0.62, bs_rest +0.60, loop_bass +0.51 |
| OCTAVE DISCO 14 | main | 0.29 | bs_octave +1.69, med_bass +0.49, bs_root +0.46 |
| ONE-NOTE PUMP 5 | main | 0.29 | bs_same +0.79, bs_root +0.73, bs_other -0.56 |
| EVOLVING 7 | ok | 0.29 | bs_len +0.75, bs_notes_bar -0.57, bs_octave +0.47 |
| ONE-NOTE PUMP 1 | main | 0.29 | bs_same +0.80, bs_root +0.64, loop_bass +0.63 |
| STRUT GROOVE 8 | main | 0.30 | bs_octave +0.88, loop_bass +0.63, bs_rest +0.46 |
| HOUSE BOUNCE 10 | main | 0.30 | bs_on_one -1.60, bass_on_kick -0.75, bs_offbeat +0.45 |
| HOUSE BOUNCE 9 | main | 0.30 | bs_on_one -1.60, bass_on_kick -0.77, bs_rest +0.47 |
| TIGHT FUNK 13 | ok | 0.30 | bs_octave +1.08, loop_bass +0.51, bs_8th_off +0.49 |
| EVOLVING 8 | ok | 0.31 | bs_octave +0.97, rng_bass +0.58, bs_other -0.51 |
| MOOG SEQUENCE 4 | main | 0.31 | bs_octave +1.33, bs_rest +0.47, bs_same -0.46 |
| STRUT GROOVE 10 | ok | 0.31 | bs_octave +0.99, bs_8th_off +0.68, loop_bass +0.51 |
| STRUT GROOVE 11 | ok | 0.31 | bs_octave +1.17, bs_rest +0.68, bs_same -0.48 |
| EVOLVING 6 | ok | 0.31 | bs_8th_off +0.94, bs_len +0.50, rng_bass +0.48 |
| EVOLVING 1 | main | 0.31 | bs_len +1.12, loop_bass +0.63, bs_notes_bar -0.62 |
| AFTER THE KICK 10 | main | 0.31 | bs_on_one -1.60, bs_offbeat +0.84, bass_on_kick -0.77 |
| DUB HOLD 5 | main | 0.32 | bass_on_kick +0.60, bs_notes_bar -0.59, bs_rest +0.54 |
| STRUT GROOVE 9 | main | 0.32 | bs_octave +1.40, loop_bass +0.54, bs_root +0.49 |
| AFTER THE KICK 7 | main | 0.32 | bs_on_one -1.60, loop_bass +0.63, med_bass +0.40 |
| ONE-NOTE PUMP 2 | main | 0.32 | bs_root +0.84, bs_same +0.79, bs_other -0.64 |
| AFTER THE KICK 9 | main | 0.32 | bs_on_one -1.60, bass_on_kick -0.49, bs_other -0.44 |
| TIGHT FUNK 7 | main | 0.32 | bs_octave +1.14, bs_rest +0.49, bs_8th_off +0.49 |
| ONE-NOTE PUMP 6 | main | 0.33 | bs_same +0.82, bs_root +0.79, bs_other -0.56 |
| TIGHT FUNK 10 | main | 0.33 | bs_octave +1.23, bs_8th_off +0.50, bs_same -0.48 |
| OCTAVE DISCO 13 | main | 0.33 | bs_octave +1.83, med_bass +0.76, bs_root +0.50 |
| ONE-NOTE PUMP 4 | main | 0.34 | bs_same +0.97, bs_root +0.72, bs_other -0.57 |
| AFTER THE KICK 14 | ok | 0.34 | bs_octave +1.06, bass_on_kick +0.62, bs_len +0.54 |
| OFFBEAT HOUSE 13 | main | 0.34 | bs_octave +1.46, bs_8th_off +1.00, bs_root +0.55 |
| AFTER THE KICK 15 | main | 0.35 | bs_on_one -1.60, bs_offbeat +1.32, bass_on_kick -0.84 |
| ONE-NOTE PUMP 8 | main | 0.35 | bs_octave +0.82, bs_root +0.79, bs_same +0.66 |
| OFFBEAT HOUSE 4 | main | 0.35 | bs_on_one -1.60, bass_on_kick -0.71, bs_8th_off +0.65 |
| STRUT GROOVE 4 | main | 0.35 | bs_octave +0.92, bs_on_one -0.80, bs_8th_off +0.64 |
| ITALO OCTAVES 5 | main | 0.35 | bs_octave +2.45, bs_notes_bar +0.51, med_bass +0.42 |
| OCTAVE DISCO 11 | main | 0.35 | bs_octave +1.75, med_bass +0.76, loop_bass +0.63 |
| STRUT GROOVE 12 | ok | 0.36 | bs_octave +1.35, loop_bass +0.74, bs_rest +0.65 |
| OCTAVE DISCO 5 | main | 0.36 | bs_octave +1.44, med_bass +0.79, bs_approach +0.65 |
| AFTER THE KICK 16 | main | 0.36 | bs_on_one -1.60, bs_offbeat +1.20, loop_bass +0.86 |
| OFFBEAT HOUSE 3 | main | 0.37 | bs_on_one -1.60, bass_on_kick -0.76, bs_8th_off +0.73 |
| ITALO OCTAVES 7 | main | 0.37 | bs_octave +2.12, med_bass +0.76, bs_root +0.68 |
| HOUSE BOUNCE 8 | main | 0.37 | bs_on_one -1.60, bs_8th_off +0.84, bass_on_kick -0.70 |
| HOUSE BOUNCE 1 | main | 0.37 | bs_on_one -1.60, bass_on_kick -0.83, bs_offbeat +0.80 |
| OFFBEAT HOUSE 7 | ok | 0.37 | bs_on_one -1.60, bs_8th_off +0.79, bass_on_kick -0.70 |
| OFFBEAT HOUSE 2 | main | 0.39 | bs_on_one -1.60, bs_8th_off +1.23, bs_octave +0.73 |
| HOUSE BOUNCE 2 | main | 0.39 | bs_on_one -1.60, bs_8th_off +1.15, bass_on_kick -0.68 |
| TIGHT FUNK 12 | ok | 0.40 | bs_octave +1.59, loop_bass +0.86, med_bass +0.49 |
| ITALO OCTAVES 8 | main | 0.40 | bs_octave +2.58, bs_root +0.56, bs_other -0.55 |
| OFFBEAT HOUSE 9 | main | 0.40 | bs_on_one -1.60, bs_8th_off +1.06, loop_bass +0.86 |
| HOUSE BOUNCE 3 | main | 0.40 | bs_on_one -1.60, bs_octave +1.13, bass_on_kick -0.75 |
| OCTAVE DISCO 12 | main | 0.40 | bs_octave +1.70, med_bass +0.76, bs_8th_off +0.63 |
| ITALO OCTAVES 1 | main | 0.41 | bs_octave +2.47, bs_approach -0.58, bs_other -0.56 |
| AFTER THE KICK 8 | main | 0.41 | bs_on_one -1.60, bs_octave +0.92, bass_on_kick -0.72 |
| OCTAVE DISCO 1 | main | 0.41 | bs_octave +1.25, bs_8th_off +1.00, med_bass +0.76 |
| HOUSE BOUNCE 6 | main | 0.42 | bs_on_one -1.60, bs_8th_off +0.84, bs_step +0.82 |
| AFTER THE KICK 2 | main | 0.42 | bs_on_one -1.60, bs_offbeat +1.20, bass_on_kick -0.84 |
| ITALO OCTAVES 9 | main | 0.42 | bs_octave +3.01, bs_root +0.64, bs_other -0.59 |
| AFTER THE KICK 11 | main | 0.43 | bs_octave +2.00, bs_on_one -1.60, bs_offbeat +0.55 |
| TIGHT FUNK 8 | main | 0.43 | bs_octave +2.14, bs_offbeat +0.61, loop_bass +0.51 |
| AFTER THE KICK 5 | main | 0.43 | bs_on_one -1.60, bs_offbeat +1.12, bs_octave +0.93 |
| HOUSE BOUNCE 7 | main | 0.43 | bs_on_one -1.60, bs_octave +1.24, bass_on_kick -0.84 |
| AFTER THE KICK 1 | main | 0.43 | bs_on_one -1.60, bs_offbeat +1.22, bass_on_kick -0.84 |
| ITALO OCTAVES 6 | main | 0.44 | bs_octave +3.06, bs_root +0.62, bs_other -0.59 |
| AFTER THE KICK 13 | ok | 0.45 | bs_on_one -1.60, bs_8th_off +1.50, bass_on_kick -0.66 |
| AFTER THE KICK 4 | main | 0.47 | bs_on_one -1.60, bs_offbeat +1.23, bs_octave +1.01 |
| HOUSE BOUNCE 4 | main | 0.47 | bs_on_one -1.60, bs_octave +0.88, bass_on_kick -0.75 |
| OFFBEAT HOUSE 10 | main | 0.50 | bs_octave +1.78, bs_on_one -1.60, bs_8th_off +1.10 |
| HOUSE BOUNCE 5 | main | 0.51 | bs_octave +2.36, bs_on_one -1.60, bass_on_kick -0.78 |
| OFFBEAT HOUSE 12 | main | 0.51 | bs_on_one -1.60, bs_8th_off +1.50, bs_octave +1.06 |
| OFFBEAT HOUSE 11 | main | 0.52 | bs_on_one -1.60, bs_8th_off +1.50, bs_octave +1.11 |
| AFTER THE KICK 12 | ok | 0.56 | bs_on_one -1.60, bs_octave +1.53, bs_8th_off +1.37 |
| OFFBEAT HOUSE 5 | ok | 0.61 | bs_octave +2.83, bs_on_one -1.60, bs_8th_off +1.27 |

## BOOGIE (parked): 49 record sections, 104 dealable lines (20 skipped)

| measure | records p10 | p50 | p90 | library mean | library p10-p90 | lines inside the records' middle 80% |
|---|---|---|---|---|---|---|
| bs_notes_bar | 4.0 | 6.6 | 8.5 | **5.8** | 4.2-8.2 | 84% |
| bs_len | 1.0 | 1.8 | 3.0 | **2.1** | 1.1-3.0 | 89% |
| bs_rest | 0.0 | 25.8 | 49.4 | **32.7** | 13.9-48.9 | 96% |
| bs_on_one | 47.5 | 100.0 | 100.0 | **67.3** | 0.0-100.0 | 67% |
| bass_on_kick | 22.8 | 38.2 | 55.8 | **34.7** | 9.7-58.4 | 59% |
| bs_offbeat | 0.0 | 23.1 | 50.0 | **23.8** | 1.2-52.2 | 88% |
| bs_8th_off | 18.4 | 35.8 | 56.7 | **44.5** | 21.9-71.1 | 73% |
| bs_root | 34.4 | 56.0 | 93.8 | **69.9** | 52.4-86.6 | 95% |
| bs_fifth | 0.0 | 4.0 | 19.2 | **9.5** | 1.0-17.6 | 95% |
| bs_other | 0.0 | 23.5 | 45.4 | **13.5** | 2.9-23.3 | 100% |
| bs_octave | 0.0 | 0.0 | 23.8 | **19.6** | 0.8-42.3 | 71% |
| bs_step | 0.0 | 25.5 | 52.4 | **12.5** | 2.9-23.0 | 99% |
| bs_same | 0.0 | 25.9 | 80.1 | **29.2** | 6.4-53.4 | 99% |
| bs_range | 4.8 | 12.0 | 21.2 | **17.9** | 14.8-20.1 | 92% |
| rng_bass | 4.8 | 10.0 | 20.4 | **16.0** | 13.0-19.1 | 97% |
| med_bass | 30.0 | 38.0 | 45.2 | **40.4** | 36.4-44.7 | 92% |
| bs_approach | 0.0 | 46.7 | 73.3 | **46.8** | 25.5-67.9 | 98% |
| loop_bass | 1.0 | 1.0 | 8.0 | **4.1** | 1.0-6.4 | 100% |
| tone_bass | 52.9 | 92.4 | 100.0 | **95.0** | 86.1-100.0 | 100% |

Furthest from the records (library mean, in records spreads): bs_octave 0.82, bs_on_one 0.62, loop_bass 0.45, rng_bass 0.38, bs_range 0.36, bs_fifth 0.29

| line | deck | mean abs z | furthest out (z) |
|---|---|---|---|
| TIGHT FUNK 14 | main | 0.16 | bs_rest +0.41, loop_bass +0.37, bs_approach +0.32 |
| DUB HOLD 7 | main | 0.17 | bs_octave +0.69, bs_range +0.40, rng_bass +0.37 |
| STRUT GROOVE 13 | main | 0.17 | bs_fifth +0.74, loop_bass +0.49, bs_rest +0.48 |
| EVOLVING 4 | main | 0.22 | bs_octave +0.70, bs_fifth +0.48, bs_range +0.44 |
| MOOG SEQUENCE 8 | main | 0.22 | bs_fifth +0.90, bs_range +0.48, bs_rest +0.47 |
| TIGHT FUNK 15 | main | 0.23 | bs_notes_bar +1.01, bs_fifth +0.58, bs_offbeat +0.57 |
| TIGHT FUNK 2 | main | 0.23 | loop_bass +0.89, bs_range +0.50, rng_bass +0.49 |
| ONE-NOTE PUMP 3 | main | 0.23 | loop_bass +0.66, bs_same +0.49, bs_root +0.42 |
| TIGHT FUNK 11 | ok | 0.24 | rng_bass +0.54, bs_fifth +0.48, bs_range +0.48 |
| STRUT GROOVE 15 | main | 0.24 | bs_fifth +0.73, bs_range +0.59, bs_offbeat -0.38 |
| DUB HOLD 2 | main | 0.24 | bs_octave +0.92, loop_bass +0.60, bs_notes_bar -0.42 |
| TIGHT FUNK 5 | main | 0.24 | bs_octave +0.79, bs_range +0.50, rng_bass +0.47 |
| DUB HOLD 6 | main | 0.25 | bs_notes_bar -0.83, bass_on_kick +0.63, bs_rest +0.56 |
| TIGHT FUNK 1 | main | 0.26 | bs_octave +0.95, bs_range +0.48, rng_bass +0.46 |
| DUB HOLD 4 | main | 0.26 | bs_octave +0.95, bs_notes_bar -0.49, rng_bass +0.49 |
| TIGHT FUNK 4 | main | 0.26 | bs_octave +0.83, loop_bass +0.69, rng_bass +0.53 |
| OCTAVE DISCO 14 | main | 0.26 | bs_octave +1.63, loop_bass +0.49, rng_bass +0.37 |
| STRUT GROOVE 2 | main | 0.27 | loop_bass +0.77, bs_octave +0.66, rng_bass +0.60 |
| TIGHT FUNK 13 | ok | 0.27 | bs_octave +0.97, loop_bass +0.60, rng_bass +0.56 |
| STRUT GROOVE 6 | main | 0.27 | bs_octave +0.87, loop_bass +0.60, bs_fifth +0.53 |
| STRUT GROOVE 8 | main | 0.27 | bs_octave +0.76, loop_bass +0.66, rng_bass +0.60 |
| TIGHT FUNK 9 | main | 0.27 | bs_octave +0.83, rng_bass +0.54, bass_on_kick +0.49 |
| STRUT GROOVE 3 | main | 0.29 | loop_bass +0.71, bs_octave +0.68, bass_on_kick +0.56 |
| DUB HOLD 1 | main | 0.29 | bs_octave +0.73, bs_range +0.65, bs_notes_bar -0.61 |
| TIGHT FUNK 6 | main | 0.29 | bs_octave +1.24, loop_bass +0.77, bs_range +0.48 |
| TIGHT FUNK 3 | main | 0.29 | loop_bass +0.80, bs_fifth +0.57, rng_bass +0.55 |
| EVOLVING 5 | ok | 0.29 | bs_len +1.35, bass_on_kick +0.84, bs_notes_bar -0.72 |
| STRUT GROOVE 7 | main | 0.29 | loop_bass +0.89, bs_octave +0.83, bs_8th_off +0.56 |
| STRUT GROOVE 1 | main | 0.30 | bs_octave +0.88, loop_bass +0.69, bs_range +0.48 |
| STRUT GROOVE 14 | main | 0.30 | bs_on_one -1.43, loop_bass +1.00, bs_fifth +0.77 |
| ONE-NOTE PUMP 5 | main | 0.30 | bs_root +0.66, bs_octave +0.64, bs_same +0.61 |
| STRUT GROOVE 5 | main | 0.30 | bs_octave +1.14, loop_bass +0.51, bs_range +0.45 |
| OCTAVE DISCO 6 | main | 0.30 | bs_octave +0.85, bass_on_kick +0.50, med_bass +0.49 |
| STRUT GROOVE 9 | main | 0.30 | bs_octave +1.33, loop_bass +0.69, rng_bass +0.59 |
| TIGHT FUNK 16 | main | 0.31 | bs_on_one -1.43, loop_bass +0.66, bs_fifth +0.53 |
| ONE-NOTE PUMP 1 | main | 0.31 | loop_bass +0.89, bass_on_kick +0.71, bs_same +0.64 |
| TIGHT FUNK 7 | main | 0.31 | bs_octave +0.91, rng_bass +0.54, loop_bass +0.49 |
| STRUT GROOVE 10 | ok | 0.31 | loop_bass +1.00, bs_octave +0.87, bs_8th_off +0.59 |
| TIGHT FUNK 10 | main | 0.31 | bs_octave +1.04, bs_fifth +0.64, bs_notes_bar -0.55 |
| MOOG SEQUENCE 7 | main | 0.32 | bs_fifth +0.77, bs_octave +0.74, bs_range +0.48 |
| OCTAVE DISCO 11 | main | 0.32 | bs_octave +1.59, med_bass +0.58, bs_rest +0.47 |
| EVOLVING 3 | main | 0.32 | bs_octave +0.78, bass_on_kick +0.66, bs_range +0.55 |
| ONE-NOTE PUMP 6 | main | 0.32 | loop_bass +0.71, bs_root +0.67, bs_same +0.64 |
| MOOG SEQUENCE 1 | main | 0.32 | bs_fifth +1.00, bs_octave +0.89, med_bass +0.47 |
| STRUT GROOVE 12 | ok | 0.33 | bs_octave +1.23, loop_bass +0.77, bs_notes_bar -0.64 |
| EVOLVING 8 | ok | 0.33 | rng_bass +0.81, bs_range +0.78, bs_octave +0.75 |
| ITALO OCTAVES 5 | main | 0.33 | bs_octave +2.30, bs_notes_bar +0.57, bs_step -0.38 |
| EVOLVING 6 | ok | 0.33 | bs_8th_off +0.92, rng_bass +0.74, bs_len +0.73 |
| ITALO OCTAVES 7 | main | 0.33 | bs_octave +2.04, bs_notes_bar +0.61, med_bass +0.58 |
| OCTAVE DISCO 13 | main | 0.33 | bs_octave +1.62, loop_bass +0.66, med_bass +0.57 |
| ONE-NOTE PUMP 2 | main | 0.33 | bass_on_kick +0.81, bs_root +0.66, bs_same +0.63 |
| AFTER THE KICK 7 | main | 0.34 | bs_on_one -1.90, loop_bass +0.77, bs_fifth +0.65 |
| STRUT GROOVE 4 | main | 0.34 | bs_on_one -0.95, bs_octave +0.88, bs_8th_off +0.56 |
| EVOLVING 2 | main | 0.34 | bs_len +0.99, rng_bass +0.64, bs_range +0.57 |
| DUB HOLD 3 | main | 0.34 | bs_notes_bar -0.74, rng_bass +0.65, loop_bass +0.60 |
| EVOLVING 7 | ok | 0.34 | bs_len +1.06, bs_notes_bar -0.72, bass_on_kick +0.66 |
| HOUSE BOUNCE 10 | main | 0.35 | bs_on_one -1.90, bass_on_kick -0.88, bs_fifth +0.54 |
| STRUT GROOVE 11 | ok | 0.35 | bs_octave +1.07, loop_bass +0.69, bs_rest +0.55 |
| ONE-NOTE PUMP 8 | main | 0.35 | bs_octave +0.80, bass_on_kick +0.78, bs_8th_off -0.72 |
| OFFBEAT HOUSE 4 | main | 0.35 | bs_on_one -1.90, bass_on_kick -0.78, loop_bass +0.77 |
| TIGHT FUNK 12 | ok | 0.35 | bs_octave +1.30, loop_bass +0.71, rng_bass +0.60 |
| AFTER THE KICK 9 | main | 0.35 | bs_on_one -1.90, rng_bass +0.47, bass_on_kick -0.47 |
| EVOLVING 1 | main | 0.36 | bs_len +1.47, bass_on_kick +0.92, bs_notes_bar -0.77 |
| ONE-NOTE PUMP 4 | main | 0.36 | bs_same +0.83, bs_root +0.68, bs_approach -0.64 |
| ITALO OCTAVES 1 | main | 0.37 | bs_octave +2.36, bs_notes_bar +0.57, bs_step -0.48 |
| MOOG SEQUENCE 4 | main | 0.37 | bs_octave +1.29, bs_fifth +0.84, bs_range +0.48 |
| AFTER THE KICK 10 | main | 0.37 | bs_on_one -1.90, bass_on_kick -0.84, bs_offbeat +0.77 |
| OFFBEAT HOUSE 13 | main | 0.37 | bs_octave +1.41, bs_8th_off +0.92, loop_bass +0.51 |
| HOUSE BOUNCE 9 | main | 0.37 | bs_on_one -1.90, bass_on_kick -0.89, bs_offbeat +0.47 |
| DUB HOLD 5 | main | 0.37 | bass_on_kick +0.88, bs_notes_bar -0.74, rng_bass +0.62 |
| OFFBEAT HOUSE 7 | ok | 0.38 | bs_on_one -1.90, loop_bass +0.89, bass_on_kick -0.75 |
| OFFBEAT HOUSE 3 | main | 0.38 | bs_on_one -1.90, bass_on_kick -0.81, bs_8th_off +0.68 |
| OCTAVE DISCO 5 | main | 0.38 | bs_octave +1.48, bass_on_kick +0.96, med_bass +0.64 |
| ITALO OCTAVES 8 | main | 0.39 | bs_octave +2.50, bs_notes_bar +0.58, bs_root +0.49 |
| TIGHT FUNK 8 | main | 0.39 | bs_octave +2.02, bs_offbeat +0.59, rng_bass +0.53 |
| ITALO OCTAVES 9 | main | 0.39 | bs_octave +2.90, bs_notes_bar +0.57, bs_root +0.57 |
| AFTER THE KICK 15 | main | 0.39 | bs_on_one -1.90, bs_offbeat +1.28, bass_on_kick -0.92 |
| AFTER THE KICK 14 | ok | 0.40 | bass_on_kick +1.22, bs_octave +0.93, bs_len +0.74 |
| ITALO OCTAVES 6 | main | 0.40 | bs_octave +2.95, bs_notes_bar +0.58, bs_root +0.57 |
| OCTAVE DISCO 12 | main | 0.41 | bs_octave +1.64, med_bass +0.58, bs_8th_off +0.56 |
| AFTER THE KICK 8 | main | 0.41 | bs_on_one -1.90, bs_octave +0.87, bass_on_kick -0.65 |
| AFTER THE KICK 16 | main | 0.41 | bs_on_one -1.90, bs_offbeat +1.16, loop_bass +1.00 |
| OFFBEAT HOUSE 9 | main | 0.42 | bs_on_one -1.90, loop_bass +1.00, bs_8th_off +0.96 |
| HOUSE BOUNCE 8 | main | 0.42 | bs_on_one -1.90, bass_on_kick -0.88, bs_8th_off +0.76 |
| HOUSE BOUNCE 6 | main | 0.43 | bs_on_one -1.90, bass_on_kick -0.76, bs_8th_off +0.76 |
| AFTER THE KICK 2 | main | 0.43 | bs_on_one -1.90, bs_offbeat +1.13, bass_on_kick -0.81 |
| OCTAVE DISCO 1 | main | 0.43 | bs_octave +1.07, bs_8th_off +0.92, med_bass +0.64 |
| HOUSE BOUNCE 3 | main | 0.44 | bs_on_one -1.90, bs_octave +1.07, bass_on_kick -0.88 |
| HOUSE BOUNCE 2 | main | 0.44 | bs_on_one -1.90, bs_8th_off +1.17, bass_on_kick -0.87 |
| AFTER THE KICK 11 | main | 0.45 | bs_octave +1.94, bs_on_one -1.90, bs_offbeat +0.54 |
| HOUSE BOUNCE 1 | main | 0.45 | bs_on_one -1.90, bs_fifth +0.93, bass_on_kick -0.89 |
| OFFBEAT HOUSE 2 | main | 0.46 | bs_on_one -1.90, bs_8th_off +1.19, bass_on_kick -0.84 |
| AFTER THE KICK 1 | main | 0.47 | bs_on_one -1.90, bs_offbeat +1.17, bass_on_kick -0.85 |
| HOUSE BOUNCE 7 | main | 0.47 | bs_on_one -1.90, bs_octave +1.11, loop_bass +0.89 |
| AFTER THE KICK 5 | main | 0.49 | bs_on_one -1.90, bs_offbeat +1.06, bass_on_kick -1.01 |
| AFTER THE KICK 4 | main | 0.49 | bs_on_one -1.90, bs_offbeat +1.18, bs_octave +0.93 |
| HOUSE BOUNCE 4 | main | 0.53 | bs_on_one -1.90, bs_fifth +0.98, bass_on_kick -0.88 |
| AFTER THE KICK 13 | ok | 0.53 | bs_on_one -1.90, bs_8th_off +1.46, bass_on_kick -0.79 |
| HOUSE BOUNCE 5 | main | 0.53 | bs_octave +2.27, bs_on_one -1.90, bass_on_kick -0.93 |
| OFFBEAT HOUSE 12 | main | 0.55 | bs_on_one -1.90, bs_8th_off +1.46, bs_octave +0.94 |
| OFFBEAT HOUSE 11 | main | 0.55 | bs_on_one -1.90, bs_8th_off +1.46, bs_octave +1.04 |
| OFFBEAT HOUSE 10 | main | 0.56 | bs_on_one -1.90, bs_octave +1.84, bs_8th_off +1.08 |
| AFTER THE KICK 12 | ok | 0.57 | bs_on_one -1.90, bs_8th_off +1.36, bs_octave +1.02 |
| OFFBEAT HOUSE 5 | ok | 0.61 | bs_octave +2.44, bs_on_one -1.90, bs_8th_off +1.14 |

## ITALO: 42 record sections, 104 dealable lines (20 skipped)

| measure | records p10 | p50 | p90 | library mean | library p10-p90 | lines inside the records' middle 80% |
|---|---|---|---|---|---|---|
| bs_notes_bar | 4.1 | 8.0 | 15.6 | **5.6** | 3.9-8.1 | 88% |
| bs_len | 0.7 | 1.3 | 2.4 | **2.0** | 1.0-2.8 | 72% |
| bs_rest | 0.0 | 25.0 | 49.9 | **38.2** | 21.2-50.2 | 88% |
| bs_on_one | 76.2 | 100.0 | 100.0 | **66.0** | 0.0-100.0 | 66% |
| bass_on_kick | 24.3 | 41.8 | 60.5 | **35.2** | 8.5-61.8 | 60% |
| bs_offbeat | 0.0 | 19.3 | 50.0 | **25.1** | 1.1-55.1 | 88% |
| bs_8th_off | 20.5 | 38.2 | 50.0 | **43.3** | 19.5-72.4 | 66% |
| bs_root | 43.5 | 79.4 | 100.0 | **60.7** | 45.3-72.7 | 93% |
| bs_fifth | 0.0 | 0.4 | 20.6 | **9.2** | 3.1-14.9 | 99% |
| bs_other | 0.0 | 10.9 | 41.9 | **22.8** | 14.6-31.0 | 99% |
| bs_octave | 0.0 | 3.0 | 77.9 | **20.5** | 0.1-40.0 | 100% |
| bs_step | 0.0 | 8.8 | 32.3 | **12.6** | 5.4-23.0 | 99% |
| bs_same | 0.3 | 37.1 | 86.4 | **29.4** | 6.0-56.7 | 100% |
| bs_range | 5.2 | 12.0 | 21.0 | **17.2** | 14.8-18.2 | 96% |
| rng_bass | 5.2 | 12.5 | 21.0 | **15.5** | 11.0-17.6 | 99% |
| med_bass | 32.5 | 38.2 | 45.8 | **40.1** | 37.4-43.1 | 95% |
| bs_approach | 12.5 | 46.1 | 83.3 | **41.2** | 23.4-57.3 | 97% |
| loop_bass | 1.0 | 1.0 | 8.0 | **2.7** | 1.0-5.2 | 100% |
| tone_bass | 55.6 | 90.5 | 100.0 | **85.9** | 74.2-94.3 | 100% |

Furthest from the records (library mean, in records spreads): bs_on_one 1.43, bs_len 0.43, bs_fifth 0.43, bs_root 0.33, bs_range 0.33, bs_other 0.28

| line | deck | mean abs z | furthest out (z) |
|---|---|---|---|
| ONE-NOTE PUMP 5 | main | 0.15 | bs_rest +0.46, bs_same +0.44, bs_range +0.28 |
| DUB HOLD 7 | main | 0.17 | bs_fifth +0.50, bs_rest +0.36, bs_range +0.33 |
| ITALO OCTAVES 7 | main | 0.17 | bs_octave +0.58, med_bass +0.53, bs_fifth +0.38 |
| STRUT GROOVE 2 | main | 0.18 | bs_rest +0.48, bs_fifth +0.44, bs_range +0.35 |
| ITALO OCTAVES 6 | main | 0.20 | bs_octave +0.85, bs_rest +0.36, bs_range +0.35 |
| STRUT GROOVE 8 | main | 0.20 | bs_rest +0.44, bs_range +0.35, rng_bass +0.32 |
| EVOLVING 4 | main | 0.20 | bs_root -0.47, bs_other +0.46, bs_len +0.44 |
| OCTAVE DISCO 14 | main | 0.20 | bs_fifth +0.46, bs_octave +0.45, bs_range +0.35 |
| ONE-NOTE PUMP 6 | main | 0.20 | loop_bass +0.49, bs_len +0.49, bs_same +0.44 |
| ITALO OCTAVES 9 | main | 0.21 | bs_octave +0.82, bs_rest +0.36, bs_range +0.35 |
| ITALO OCTAVES 8 | main | 0.21 | bs_octave +0.69, bs_rest +0.36, bs_fifth +0.36 |
| STRUT GROOVE 9 | main | 0.21 | bass_on_kick -0.45, bs_len +0.42, bs_octave +0.38 |
| TIGHT FUNK 9 | main | 0.21 | bs_8th_off -0.42, bs_len +0.39, bs_fifth +0.35 |
| TIGHT FUNK 14 | main | 0.21 | bs_root -0.48, bs_other +0.47, bs_rest +0.45 |
| ONE-NOTE PUMP 1 | main | 0.22 | bs_8th_off -0.69, bass_on_kick +0.64, bs_len +0.64 |
| ONE-NOTE PUMP 4 | main | 0.22 | bs_len +0.76, bs_same +0.55, rng_bass -0.44 |
| ONE-NOTE PUMP 3 | main | 0.22 | loop_bass +0.77, bs_rest +0.43, bs_other +0.42 |
| ONE-NOTE PUMP 8 | main | 0.23 | bs_8th_off -0.97, bs_len +0.62, bass_on_kick +0.61 |
| TIGHT FUNK 4 | main | 0.23 | bs_rest +0.47, loop_bass +0.40, bs_other +0.39 |
| DUB HOLD 4 | main | 0.23 | bs_len +0.57, bs_fifth +0.44, bs_rest +0.39 |
| ITALO OCTAVES 5 | main | 0.23 | bs_octave +0.66, bs_fifth +0.37, bs_rest +0.36 |
| TIGHT FUNK 13 | ok | 0.23 | bs_len +0.76, bs_8th_off +0.46, bass_on_kick -0.36 |
| ONE-NOTE PUMP 2 | main | 0.24 | bs_len +0.69, bass_on_kick +0.67, bs_same +0.46 |
| STRUT GROOVE 1 | main | 0.24 | bs_fifth +0.78, loop_bass +0.60, bs_rest +0.47 |
| TIGHT FUNK 15 | main | 0.24 | bs_offbeat +0.66, bass_on_kick -0.53, bs_root -0.49 |
| STRUT GROOVE 15 | main | 0.24 | bs_fifth +0.61, bs_root -0.57, bs_range +0.56 |
| DUB HOLD 2 | main | 0.25 | loop_bass +0.60, bs_len +0.47, bs_rest +0.43 |
| OCTAVE DISCO 11 | main | 0.25 | med_bass +0.56, bs_rest +0.55, bs_octave +0.44 |
| STRUT GROOVE 13 | main | 0.25 | bs_fifth +0.80, bs_root -0.66, bs_rest +0.54 |
| OCTAVE DISCO 13 | main | 0.25 | med_bass +0.57, bs_len +0.53, loop_bass +0.49 |
| STRUT GROOVE 7 | main | 0.25 | bs_8th_off +0.60, bs_fifth +0.43, loop_bass +0.40 |
| ITALO OCTAVES 1 | main | 0.25 | bs_octave +0.68, bs_rest +0.36, bs_range +0.35 |
| TIGHT FUNK 3 | main | 0.26 | bs_fifth +0.68, bs_root -0.54, bs_rest +0.47 |
| STRUT GROOVE 3 | main | 0.26 | bs_len +0.60, bass_on_kick +0.49, loop_bass +0.49 |
| TIGHT FUNK 6 | main | 0.26 | loop_bass +0.60, bs_offbeat +0.53, bass_on_kick -0.43 |
| TIGHT FUNK 7 | main | 0.27 | loop_bass +0.66, bs_rest +0.50, bs_8th_off +0.39 |
| OCTAVE DISCO 5 | main | 0.27 | bass_on_kick +0.82, bs_len +0.78, med_bass +0.72 |
| STRUT GROOVE 6 | main | 0.27 | bs_fifth +0.60, loop_bass +0.54, bass_on_kick -0.43 |
| EVOLVING 3 | main | 0.27 | bs_len +0.79, bs_range +0.65, bass_on_kick +0.56 |
| TIGHT FUNK 10 | main | 0.27 | bs_len +0.59, bs_fifth +0.54, bs_root -0.42 |
| OCTAVE DISCO 6 | main | 0.27 | loop_bass +0.60, bs_fifth +0.55, med_bass +0.41 |
| EVOLVING 8 | ok | 0.27 | bs_len +0.80, bs_range +0.70, rng_bass +0.60 |
| TIGHT FUNK 11 | ok | 0.27 | bs_fifth +0.64, bs_root -0.57, bs_len +0.48 |
| DUB HOLD 1 | main | 0.27 | bs_len +0.62, bs_range +0.61, bs_rest +0.50 |
| TIGHT FUNK 5 | main | 0.28 | bs_8th_off -0.60, bs_root -0.55, bs_step +0.44 |
| STRUT GROOVE 12 | ok | 0.29 | bs_rest +0.63, bs_len +0.53, bs_notes_bar -0.40 |
| TIGHT FUNK 2 | main | 0.29 | loop_bass +0.71, bs_other +0.70, bs_len +0.61 |
| EVOLVING 7 | ok | 0.29 | bs_len +1.60, bass_on_kick +0.61, loop_bass +0.43 |
| DUB HOLD 5 | main | 0.29 | bs_len +0.85, bass_on_kick +0.74, bs_rest +0.50 |
| STRUT GROOVE 10 | ok | 0.29 | bs_8th_off +0.72, loop_bass +0.66, bs_fifth +0.48 |
| MOOG SEQUENCE 1 | main | 0.30 | bs_fifth +0.74, bs_root -0.63, bs_other +0.49 |
| OCTAVE DISCO 1 | main | 0.30 | bs_8th_off +1.17, bs_len +0.83, med_bass +0.74 |
| OCTAVE DISCO 12 | main | 0.31 | bs_8th_off +0.78, bs_len +0.77, med_bass +0.60 |
| EVOLVING 2 | main | 0.32 | bs_len +1.45, bass_on_kick +0.56, bs_range +0.47 |
| OFFBEAT HOUSE 13 | main | 0.32 | bs_8th_off +1.18, bs_len +0.78, loop_bass +0.60 |
| TIGHT FUNK 8 | main | 0.32 | bs_offbeat +0.74, bs_8th_off -0.68, bs_octave +0.57 |
| TIGHT FUNK 1 | main | 0.32 | bs_fifth +0.74, bs_len +0.72, bs_root -0.51 |
| MOOG SEQUENCE 8 | main | 0.32 | bs_fifth +0.82, bs_root -0.71, bs_step +0.59 |
| MOOG SEQUENCE 4 | main | 0.32 | bs_fifth +0.69, bs_root -0.59, tone_bass -0.50 |
| STRUT GROOVE 5 | main | 0.33 | loop_bass +0.83, bs_len +0.43, bass_on_kick +0.43 |
| DUB HOLD 3 | main | 0.33 | bs_len +0.92, loop_bass +0.71, bs_rest +0.55 |
| MOOG SEQUENCE 7 | main | 0.34 | bs_root -0.79, bs_other +0.74, tone_bass -0.69 |
| TIGHT FUNK 12 | ok | 0.34 | bs_len +0.69, med_bass +0.48, bs_step +0.47 |
| DUB HOLD 6 | main | 0.34 | bs_len +0.79, bs_rest +0.68, bs_root -0.62 |
| STRUT GROOVE 11 | ok | 0.34 | bs_fifth +0.64, bs_rest +0.63, bs_step +0.47 |
| EVOLVING 6 | ok | 0.35 | bs_8th_off +1.13, bs_len +1.10, bs_range +0.68 |
| AFTER THE KICK 14 | ok | 0.35 | bass_on_kick +1.24, bs_len +1.13, bs_8th_off -0.94 |
| EVOLVING 5 | ok | 0.36 | bs_len +1.83, bass_on_kick +0.73, bs_step +0.53 |
| STRUT GROOVE 4 | main | 0.38 | bs_on_one -2.21, bs_fifth +0.63, bs_8th_off +0.62 |
| EVOLVING 1 | main | 0.39 | bs_len +2.20, bass_on_kick +1.03, bs_8th_off -0.46 |
| AFTER THE KICK 9 | main | 0.42 | bs_on_one -4.21, bass_on_kick -0.48, bs_range +0.38 |
| STRUT GROOVE 14 | main | 0.43 | bs_on_one -3.26, bs_fifth +0.76, bs_root -0.76 |
| AFTER THE KICK 8 | main | 0.44 | bs_on_one -4.21, bass_on_kick -0.68, bs_offbeat +0.52 |
| HOUSE BOUNCE 3 | main | 0.45 | bs_on_one -4.21, bass_on_kick -0.91, bs_offbeat +0.54 |
| TIGHT FUNK 16 | main | 0.46 | bs_on_one -3.26, tone_bass -0.75, bs_root -0.67 |
| OFFBEAT HOUSE 3 | main | 0.47 | bs_on_one -4.21, bass_on_kick -0.93, bs_8th_off +0.87 |
| OFFBEAT HOUSE 7 | ok | 0.48 | bs_on_one -4.21, bass_on_kick -0.85, bs_8th_off +0.84 |
| HOUSE BOUNCE 10 | main | 0.48 | bs_on_one -4.21, bass_on_kick -0.91, bs_offbeat +0.54 |
| OFFBEAT HOUSE 4 | main | 0.49 | bs_on_one -4.21, bass_on_kick -0.84, bs_8th_off +0.69 |
| AFTER THE KICK 11 | main | 0.51 | bs_on_one -4.21, bs_8th_off -0.65, bs_offbeat +0.63 |
| HOUSE BOUNCE 9 | main | 0.51 | bs_on_one -4.21, bass_on_kick -0.89, bs_other +0.62 |
| AFTER THE KICK 7 | main | 0.51 | bs_on_one -4.21, bs_fifth +1.06, bs_len +0.56 |
| AFTER THE KICK 10 | main | 0.53 | bs_on_one -4.21, bs_fifth +0.94, bass_on_kick -0.90 |
| OFFBEAT HOUSE 9 | main | 0.53 | bs_on_one -4.21, bs_8th_off +1.27, bass_on_kick -0.87 |
| HOUSE BOUNCE 8 | main | 0.53 | bs_on_one -4.21, bs_8th_off +0.92, bass_on_kick -0.89 |
| AFTER THE KICK 5 | main | 0.54 | bs_on_one -4.21, bs_offbeat +1.20, bass_on_kick -1.01 |
| HOUSE BOUNCE 1 | main | 0.55 | bs_on_one -4.21, bass_on_kick -0.94, bs_offbeat +0.91 |
| HOUSE BOUNCE 2 | main | 0.55 | bs_on_one -4.21, bs_8th_off +1.46, bass_on_kick -0.90 |
| HOUSE BOUNCE 7 | main | 0.55 | bs_on_one -4.21, bass_on_kick -0.98, bs_offbeat +0.85 |
| HOUSE BOUNCE 5 | main | 0.55 | bs_on_one -4.21, bass_on_kick -0.99, bs_offbeat +0.74 |
| HOUSE BOUNCE 4 | main | 0.56 | bs_on_one -4.21, bass_on_kick -0.91, bs_fifth +0.70 |
| AFTER THE KICK 1 | main | 0.57 | bs_on_one -4.21, bs_offbeat +1.38, bass_on_kick -1.03 |
| OFFBEAT HOUSE 2 | main | 0.58 | bs_on_one -4.21, bs_8th_off +1.56, bass_on_kick -0.93 |
| AFTER THE KICK 2 | main | 0.59 | bs_on_one -4.21, bs_offbeat +1.35, bs_8th_off -0.97 |
| AFTER THE KICK 4 | main | 0.59 | bs_on_one -4.21, bs_offbeat +1.39, bass_on_kick -1.05 |
| OFFBEAT HOUSE 11 | main | 0.60 | bs_on_one -4.21, bs_8th_off +1.93, bs_len +1.02 |
| OFFBEAT HOUSE 12 | main | 0.60 | bs_on_one -4.21, bs_8th_off +1.93, bs_len +1.02 |
| AFTER THE KICK 15 | main | 0.62 | bs_on_one -4.21, bs_offbeat +1.46, bs_8th_off -1.13 |
| OFFBEAT HOUSE 5 | ok | 0.62 | bs_on_one -4.21, bs_8th_off +1.53, bs_len +0.86 |
| OFFBEAT HOUSE 10 | main | 0.62 | bs_on_one -4.21, bs_8th_off +1.42, bass_on_kick -0.87 |
| AFTER THE KICK 16 | main | 0.63 | bs_on_one -4.21, bs_offbeat +1.37, bs_8th_off -1.00 |
| HOUSE BOUNCE 6 | main | 0.66 | bs_on_one -4.21, bs_step +1.10, bs_root -0.93 |
| AFTER THE KICK 13 | ok | 0.67 | bs_on_one -4.21, bs_8th_off +1.93, bs_len +0.96 |
| AFTER THE KICK 12 | ok | 0.73 | bs_on_one -4.21, bs_8th_off +1.81, bs_len +1.10 |

## HOUSE (not a corpus target): 43 record sections, 104 dealable lines (20 skipped)

| measure | records p10 | p50 | p90 | library mean | library p10-p90 | lines inside the records' middle 80% |
|---|---|---|---|---|---|---|
| bs_notes_bar | 4.7 | 7.1 | 12.8 | **5.5** | 4.0-8.0 | 67% |
| bs_len | 0.9 | 1.5 | 3.5 | **2.0** | 1.0-2.8 | 96% |
| bs_rest | 0.0 | 17.2 | 49.5 | **38.2** | 21.5-50.6 | 81% |
| bs_on_one | 87.5 | 100.0 | 100.0 | **67.3** | 0.0-100.0 | 66% |
| bass_on_kick | 23.1 | 39.0 | 70.9 | **36.4** | 7.6-62.1 | 65% |
| bs_offbeat | 0.0 | 21.6 | 47.8 | **25.0** | 1.2-54.9 | 88% |
| bs_8th_off | 22.9 | 37.7 | 50.0 | **43.5** | 19.5-73.6 | 58% |
| bs_root | 29.7 | 70.8 | 98.4 | **64.6** | 45.1-78.9 | 98% |
| bs_fifth | 0.0 | 3.1 | 24.6 | **6.9** | 1.6-12.6 | 100% |
| bs_other | 0.0 | 11.3 | 43.0 | **18.4** | 8.1-30.6 | 98% |
| bs_octave | 0.0 | 0.0 | 58.0 | **21.9** | 0.6-45.3 | 96% |
| bs_step | 0.0 | 9.5 | 31.4 | **10.2** | 1.6-23.4 | 98% |
| bs_same | 0.0 | 34.6 | 84.1 | **27.6** | 3.2-54.7 | 99% |
| bs_range | 7.0 | 16.0 | 37.6 | **16.3** | 14.3-17.2 | 99% |
| rng_bass | 7.0 | 13.0 | 24.0 | **14.6** | 10.9-16.3 | 97% |
| med_bass | 32.0 | 38.0 | 44.9 | **44.2** | 41.0-48.4 | 62% |
| bs_approach | 0.0 | 46.2 | 83.3 | **28.1** | 12.1-44.5 | 100% |
| loop_bass | 1.0 | 1.0 | 8.0 | **2.8** | 1.0-5.2 | 100% |
| tone_bass | 56.7 | 95.0 | 100.0 | **90.5** | 78.8-99.3 | 100% |

Furthest from the records (library mean, in records spreads): bs_on_one 2.62, med_bass 0.48, bs_rest 0.42, bs_octave 0.38, loop_bass 0.25, bs_approach 0.22

| line | deck | mean abs z | furthest out (z) |
|---|---|---|---|
| DUB HOLD 7 | main | 0.13 | bs_rest +0.51, med_bass +0.34, bs_octave +0.31 |
| OCTAVE DISCO 14 | main | 0.17 | bs_octave +0.70, med_bass +0.70, bs_rest +0.30 |
| EVOLVING 4 | main | 0.18 | bs_other +0.47, med_bass +0.40, bass_on_kick +0.33 |
| STRUT GROOVE 2 | main | 0.18 | bs_rest +0.67, med_bass +0.57, loop_bass +0.43 |
| STRUT GROOVE 1 | main | 0.18 | bs_rest +0.65, med_bass +0.54, bs_octave +0.44 |
| DUB HOLD 2 | main | 0.18 | bs_rest +0.58, loop_bass +0.43, bs_octave +0.40 |
| ONE-NOTE PUMP 3 | main | 0.19 | bs_rest +0.61, loop_bass +0.54, bs_same +0.39 |
| ONE-NOTE PUMP 5 | main | 0.19 | bs_rest +0.65, bs_same +0.52, loop_bass +0.29 |
| ITALO OCTAVES 7 | main | 0.20 | med_bass +1.05, bs_octave +0.87, bs_approach -0.27 |
| STRUT GROOVE 7 | main | 0.20 | bs_8th_off +0.71, bs_rest +0.55, med_bass +0.47 |
| STRUT GROOVE 9 | main | 0.20 | bs_octave +0.54, loop_bass +0.49, bs_rest +0.39 |
| STRUT GROOVE 13 | main | 0.20 | bs_rest +0.72, bs_fifth +0.46, bs_step +0.43 |
| STRUT GROOVE 8 | main | 0.21 | med_bass +0.66, bs_rest +0.62, loop_bass +0.51 |
| TIGHT FUNK 4 | main | 0.21 | bs_rest +0.68, loop_bass +0.60, med_bass +0.42 |
| ITALO OCTAVES 5 | main | 0.21 | bs_octave +0.99, med_bass +0.64, bs_rest +0.54 |
| TIGHT FUNK 13 | ok | 0.22 | bs_8th_off +0.54, bs_len +0.42, bs_octave +0.41 |
| TIGHT FUNK 9 | main | 0.22 | med_bass +0.57, bs_8th_off -0.51, bs_octave +0.42 |
| TIGHT FUNK 3 | main | 0.22 | bs_rest +0.64, med_bass +0.54, bs_fifth +0.33 |
| TIGHT FUNK 5 | main | 0.22 | bs_8th_off -0.63, bs_rest +0.53, med_bass +0.46 |
| STRUT GROOVE 3 | main | 0.22 | bass_on_kick +0.49, bs_offbeat -0.44, bs_rest +0.44 |
| DUB HOLD 4 | main | 0.22 | bs_rest +0.54, bs_octave +0.42, bs_other +0.38 |
| TIGHT FUNK 14 | main | 0.22 | bs_step +0.70, bs_rest +0.63, tone_bass -0.50 |
| EVOLVING 8 | ok | 0.23 | rng_bass +0.71, bs_len +0.46, bs_offbeat -0.43 |
| STRUT GROOVE 6 | main | 0.23 | loop_bass +0.60, med_bass +0.57, bs_rest +0.47 |
| TIGHT FUNK 10 | main | 0.23 | med_bass +0.60, bs_rest +0.58, bs_8th_off +0.54 |
| STRUT GROOVE 10 | ok | 0.24 | bs_8th_off +0.82, med_bass +0.54, bs_rest +0.52 |
| ONE-NOTE PUMP 6 | main | 0.24 | bs_same +0.52, bs_offbeat -0.41, bs_rest +0.39 |
| EVOLVING 3 | main | 0.24 | rng_bass +0.56, bs_octave +0.53, bass_on_kick +0.50 |
| ITALO OCTAVES 9 | main | 0.24 | bs_octave +1.23, bs_rest +0.54, bs_approach -0.44 |
| TIGHT FUNK 6 | main | 0.24 | loop_bass +0.89, bs_octave +0.52, bs_rest +0.50 |
| ITALO OCTAVES 8 | main | 0.25 | bs_octave +1.07, med_bass +0.64, bs_rest +0.54 |
| OCTAVE DISCO 11 | main | 0.25 | med_bass +1.05, bs_rest +0.72, bs_octave +0.69 |
| ONE-NOTE PUMP 2 | main | 0.25 | bass_on_kick +0.71, bs_same +0.53, bs_offbeat -0.42 |
| TIGHT FUNK 15 | main | 0.25 | bs_offbeat +0.66, bs_step +0.57, bs_notes_bar +0.47 |
| OCTAVE DISCO 6 | main | 0.25 | med_bass +0.91, loop_bass +0.60, bs_approach -0.49 |
| STRUT GROOVE 15 | main | 0.25 | bs_rest +0.57, tone_bass -0.48, bs_fifth +0.46 |
| TIGHT FUNK 11 | ok | 0.25 | med_bass +0.67, bs_rest +0.58, bs_same -0.38 |
| ITALO OCTAVES 6 | main | 0.25 | bs_octave +1.26, bs_rest +0.54, bs_approach -0.49 |
| TIGHT FUNK 1 | main | 0.26 | med_bass +0.71, bs_rest +0.43, bs_octave +0.42 |
| TIGHT FUNK 7 | main | 0.26 | bs_rest +0.67, med_bass +0.59, loop_bass +0.54 |
| ITALO OCTAVES 1 | main | 0.26 | bs_octave +1.00, med_bass +0.71, bs_rest +0.54 |
| ONE-NOTE PUMP 4 | main | 0.26 | bs_same +0.68, rng_bass -0.61, bs_len +0.44 |
| EVOLVING 7 | ok | 0.26 | bs_len +0.97, bass_on_kick +0.50, bs_notes_bar -0.48 |
| OCTAVE DISCO 13 | main | 0.26 | med_bass +1.05, bs_octave +0.75, loop_bass +0.71 |
| EVOLVING 2 | main | 0.26 | bs_len +0.84, rng_bass +0.54, bass_on_kick +0.44 |
| DUB HOLD 1 | main | 0.26 | bs_rest +0.67, bs_octave +0.66, loop_bass +0.49 |
| ONE-NOTE PUMP 8 | main | 0.27 | bs_8th_off -1.16, bass_on_kick +0.60, bs_same +0.46 |
| OCTAVE DISCO 5 | main | 0.27 | med_bass +1.16, bass_on_kick +0.79, bs_8th_off -0.60 |
| STRUT GROOVE 11 | ok | 0.28 | bs_rest +0.80, med_bass +0.65, bs_8th_off +0.50 |
| ONE-NOTE PUMP 1 | main | 0.28 | bs_8th_off -0.86, bass_on_kick +0.65, loop_bass +0.60 |
| MOOG SEQUENCE 1 | main | 0.28 | med_bass +0.84, bs_fifth +0.62, bs_other +0.48 |
| STRUT GROOVE 12 | ok | 0.28 | bs_rest +0.79, med_bass +0.71, loop_bass +0.57 |
| STRUT GROOVE 5 | main | 0.28 | loop_bass +0.60, bs_octave +0.51, med_bass +0.49 |
| DUB HOLD 5 | main | 0.29 | bass_on_kick +0.74, bs_rest +0.63, bs_len +0.51 |
| OFFBEAT HOUSE 13 | main | 0.29 | bs_8th_off +1.35, bs_octave +0.58, bs_approach -0.50 |
| MOOG SEQUENCE 8 | main | 0.29 | bs_rest +0.72, med_bass +0.70, bs_step +0.56 |
| DUB HOLD 6 | main | 0.29 | bs_rest +0.83, bs_notes_bar -0.54, bs_other +0.53 |
| EVOLVING 6 | ok | 0.30 | bs_8th_off +1.26, bs_len +0.63, rng_bass +0.61 |
| TIGHT FUNK 2 | main | 0.30 | loop_bass +0.89, bs_other +0.77, bs_step +0.59 |
| OCTAVE DISCO 12 | main | 0.30 | med_bass +1.15, bs_8th_off +0.77, bs_octave +0.72 |
| MOOG SEQUENCE 4 | main | 0.30 | med_bass +0.68, bs_rest +0.67, bs_octave +0.55 |
| TIGHT FUNK 8 | main | 0.30 | bs_octave +0.85, bs_8th_off -0.75, bs_offbeat +0.73 |
| EVOLVING 1 | main | 0.30 | bs_len +1.26, bass_on_kick +0.78, bs_notes_bar -0.52 |
| AFTER THE KICK 14 | ok | 0.31 | bass_on_kick +1.03, bs_8th_off -1.00, med_bass +0.71 |
| EVOLVING 5 | ok | 0.31 | bs_len +1.14, bass_on_kick +0.68, bs_step +0.64 |
| MOOG SEQUENCE 7 | main | 0.32 | tone_bass -0.77, med_bass +0.76, bs_other +0.72 |
| TIGHT FUNK 12 | ok | 0.32 | med_bass +0.84, bs_octave +0.59, bs_step +0.56 |
| OCTAVE DISCO 1 | main | 0.33 | bs_8th_off +1.35, med_bass +1.16, bs_octave +0.49 |
| DUB HOLD 3 | main | 0.34 | bs_rest +0.73, bs_notes_bar -0.52, rng_bass +0.52 |
| STRUT GROOVE 4 | main | 0.44 | bs_on_one -4.00, bs_8th_off +0.67, loop_bass +0.49 |
| STRUT GROOVE 14 | main | 0.55 | bs_on_one -6.00, bs_rest +0.77, loop_bass +0.66 |
| AFTER THE KICK 9 | main | 0.56 | bs_on_one -8.00, med_bass +0.40, bs_rest +0.33 |
| TIGHT FUNK 16 | main | 0.57 | bs_on_one -6.00, bs_rest +0.67, tone_bass -0.52 |
| AFTER THE KICK 8 | main | 0.62 | bs_on_one -8.00, bass_on_kick -0.51, bs_offbeat +0.49 |
| HOUSE BOUNCE 3 | main | 0.66 | bs_on_one -8.00, bass_on_kick -0.66, bs_offbeat +0.53 |
| AFTER THE KICK 10 | main | 0.66 | bs_on_one -8.00, bs_offbeat +0.89, bass_on_kick -0.64 |
| AFTER THE KICK 11 | main | 0.67 | bs_on_one -8.00, bs_octave +0.85, bs_8th_off -0.69 |
| AFTER THE KICK 7 | main | 0.67 | bs_on_one -8.00, tone_bass -0.87, med_bass +0.60 |
| OFFBEAT HOUSE 3 | main | 0.67 | bs_on_one -8.00, bs_8th_off +0.95, bs_rest +0.65 |
| OFFBEAT HOUSE 4 | main | 0.68 | bs_on_one -8.00, bs_8th_off +0.81, bass_on_kick -0.60 |
| OFFBEAT HOUSE 7 | ok | 0.69 | bs_on_one -8.00, bs_8th_off +0.98, bs_rest +0.66 |
| HOUSE BOUNCE 8 | main | 0.70 | bs_on_one -8.00, bs_8th_off +1.09, med_bass +0.70 |
| HOUSE BOUNCE 10 | main | 0.71 | bs_on_one -8.00, bass_on_kick -0.66, bs_offbeat +0.53 |
| OFFBEAT HOUSE 9 | main | 0.71 | bs_on_one -8.00, bs_8th_off +1.48, bass_on_kick -0.61 |
| AFTER THE KICK 5 | main | 0.71 | bs_on_one -8.00, bs_offbeat +1.23, bs_8th_off -0.78 |
| HOUSE BOUNCE 1 | main | 0.72 | bs_on_one -8.00, bs_offbeat +0.90, bass_on_kick -0.67 |
| HOUSE BOUNCE 9 | main | 0.72 | bs_on_one -8.00, bs_rest +0.67, bs_step +0.63 |
| HOUSE BOUNCE 5 | main | 0.73 | bs_on_one -8.00, med_bass +1.01, bs_octave +0.94 |
| OFFBEAT HOUSE 2 | main | 0.73 | bs_on_one -8.00, bs_8th_off +1.70, bass_on_kick -0.60 |
| HOUSE BOUNCE 7 | main | 0.74 | bs_on_one -8.00, bs_offbeat +0.84, loop_bass +0.77 |
| HOUSE BOUNCE 2 | main | 0.74 | bs_on_one -8.00, bs_8th_off +1.64, bass_on_kick -0.62 |
| AFTER THE KICK 1 | main | 0.75 | bs_on_one -8.00, bs_offbeat +1.37, bs_8th_off -0.98 |
| HOUSE BOUNCE 4 | main | 0.76 | bs_on_one -8.00, med_bass +0.81, bs_rest +0.67 |
| AFTER THE KICK 4 | main | 0.77 | bs_on_one -8.00, bs_offbeat +1.40, bs_8th_off -1.02 |
| AFTER THE KICK 15 | main | 0.78 | bs_on_one -8.00, bs_offbeat +1.47, bs_8th_off -1.18 |
| OFFBEAT HOUSE 11 | main | 0.78 | bs_on_one -8.00, bs_8th_off +2.14, bs_len +0.60 |
| OFFBEAT HOUSE 12 | main | 0.78 | bs_on_one -8.00, bs_8th_off +2.14, bs_len +0.60 |
| AFTER THE KICK 16 | main | 0.78 | bs_on_one -8.00, bs_offbeat +1.42, bs_8th_off -1.08 |
| AFTER THE KICK 2 | main | 0.79 | bs_on_one -8.00, bs_offbeat +1.37, bs_8th_off -1.06 |
| OFFBEAT HOUSE 10 | main | 0.81 | bs_on_one -8.00, bs_8th_off +1.52, bs_octave +0.79 |
| OFFBEAT HOUSE 5 | ok | 0.81 | bs_on_one -8.00, bs_8th_off +1.74, bs_octave +1.08 |
| HOUSE BOUNCE 6 | main | 0.86 | bs_on_one -8.00, bs_step +1.44, bs_8th_off +1.09 |
| AFTER THE KICK 13 | ok | 0.86 | bs_on_one -8.00, bs_8th_off +2.14, med_bass +0.79 |
| AFTER THE KICK 12 | ok | 0.90 | bs_on_one -8.00, bs_8th_off +1.95, loop_bass +0.89 |
