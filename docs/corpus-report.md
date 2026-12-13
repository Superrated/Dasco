# Disco reference MIDI analysis (2026-12-12)

## Corpus

67 usable MIDI files downloaded from MIDI Collection (midicollection.com,
public archive, direct `.mid` downloads; source list in `sources.json`,
files in `midi/`). Artists: Chic, Donna Summer, Bee Gees, Earth Wind & Fire,
Sister Sledge, ABBA, Boney M, Gloria Gaynor, Diana Ross, Barry White,
Heatwave, Hot Chocolate, Average White Band, Anita Ward, Chaka Khan,
Cheryl Lynn, George McCrae, Harold Melvin, Isley Brothers, Blondie, Cher,
Elton John (up to 6 songs each; some non-disco titles included, e.g. ballads).
All files verified `MThd` header; no duplicates by hash; none broken.
Median length 103 bars, 9 pitched parts.

Analyzer: `analyzer/analyze.py` (see `analyzer/README.md`). Same method as
Forget Me Nots: 16th-step binning, cross-part semitone pairs, drums excluded.
Per-file numbers: `metrics.csv` / `metrics.json`; Dasco render:
`dasco-render-metrics.json`.

## Numbers (median [IQR])

| metric | reference 67 | Dasco 50 grooves | Forget Me Nots |
|---|---|---|---|
| clash total % | 2.71 [1.33..3.78] | 2.60 [2.09..4.58] | 6.31 |
| clash close % | 2.93 [1.31..4.21] | 3.08 [1.63..5.42] | 4.86 |
| held close % | 1.04 [0.09..3.24] | 0.00 [0.00..0.26] | 1.02 |
| held exact half-step % | 0.10 [0.00..0.52] | 0.00 [0.00..0.00] | 0.00 |
| notes/bar (pitched) | 39.9 [28.1..55.5] | 40.3 [31.5..45.3] | 20.7 |
| bass notes/bar | 5.57 [4.04..7.60] | 6.00 [5.25..7.12] | 7.71 |
| lead notes/bar | 2.26 [0.92..4.46] | 4.31 [2.85..5.97] | 1.64 |
| lead in bass gaps % | 45.0 [27..58] | 61.3 [50..78] | 42.5 |
| lead rest bars % | 54.1 [22..80] | 0.0 | — |
| bass rest bars % | 3.3 [1.1..6.2] | 0.0 | — |
| onset grid (4 16ths) | 46.7 / 8.2 / 29.7 / 11.7 | 24.0 / 25.6 / 24.2 / 23.9 | — |
| register median | 62 | 65 | — |

## Conclusions / implied targets

1. **Clash is not Dasco's problem.** Median total clash matches references
   (2.6 vs 2.7%); held rubs are *lower* than references. No zero target.
   Only worst-groove outliers (Dasco max ~12% vs reference IQR top 3.8%)
   deserve guarding.
2. **Hook density/rest is the real gap.** Reference lead ~2.3 notes/bar with
   ~54% of bars silent; Dasco hook 4.3 notes/bar, never rests. Target:
   hook 2-3 notes/bar, regular empty bars/phrase rests.
3. **Onset grid:** references put 47% of onsets on the beat, 30% on the
   offbeat 8th, only ~20% on the two inner 16ths. Dasco spreads uniformly
   over all 16ths (~24% each). Target: shared 8th/anticipation grid.
4. **Bass-gap fit is over-optimised:** references 45% (chance-like),
   Dasco 61%. Records lock to shared grid and leave space instead.
5. Bass density and total density already match. Register slightly high (+3).

## Caveats

Transcriptions vary: duplicate tracks, harp/gliss artefacts (worst file
13.9% clash), ballads mixed in, lead identification heuristic (GM program /
track name / register fallback). Medians robust; single files not.
Reference songs include verses/breaks (hence lead rests); Dasco render is
8-bar full groove, so rest comparison is directional, not exact.

## Groove + hook metrics, main bars, arrangement (added 2026-12-12)

Median [IQR], reference 67 vs Dasco 50 grooves (8-bar render):

| metric | reference | Dasco |
|---|---|---|
| onset grid concentration | 0.38 [0.30..0.44] | 0.25 |
| beat+offbeat onsets % | 80.0 | 50.3 |
| bass octave jumps/bar | 0.21 | 1.38 |
| chord-change rate | 0.91 | 1.00 |
| root-change rate | 0.69 | 0.71 |
| register separation | 12.0 | 12.5 |
| lead-bass register gap | 36.0 | 27.0 |
| section density CV | 0.35 | 0.31 |
| repeat bars % | 11.8 | 0.0 |
| bar similarity (consec) | 0.26 | 0.13 |
| syncopation % / inner-16th % | 53.3 / 20.0 | 76.0 / 49.8 |
| lead phrase gap beats | 3.52 | 1.86 |
| intro/peak density | 0.31 | 0.75 |
| hook notes/bar (active bar) | 2.26 (4.98) | 4.31 (4.44) |
| hook rest bars % | 54.1 | 0.0 |
| hook grid concentration | 0.40 | 0.26 |
| hook beat+offbeat % / inner % | 84.0 / 16.0 | 53.1 / 46.9 |
| hook register median | 74 | 67 |
| hook minus strings / guitar | +1.0 / +13.0 | -8.8 / 0.0 |
| hook rub vs held % | 1.33 | 0.00 |
| hook step % / leap % / repeat % | 28.8 / 16.8 / 10.1 | 14.3 / 31.1 / 8.3 |
| hook interval median abs | 2 | 3 |
| hook direction change % | 59.4 | 64.1 |
| hook motif repeat bars % | 42.9 | 0.0 |
| hook interval 3-gram repeat % | 64.7 | 31.0 |
| hook in bass gaps % | 45.0 | 61.3 |
| hook density arc 4-bar | 2.27/2.15/2.37/2.00 | 4.50/3.75/4.75/4.75 |
| hook arc bar4/bar1 | 0.92 | 1.21 |

Main bars: reference lead median 15 main bars/file, main density 7.4/bar,
top bar fingerprint repeats x5; bass 35.5 main bars, top pattern x12.5.
Dasco 8-bar grooves: 1-2 main bars/part, top fingerprint x1 (no exact bar
repetition in render — fingerprints are pitch-class exact, chord movement
breaks them; directional only).

Arrangement: reference median 10 sections/file (verse 300, peak 156,
hook 131, intro 64, outro 37, break 36 across corpus). Dasco render is a
single 8-bar groove, median 4 pseudo-sections — not comparable as song form;
use `--arrangement` on pack-song renders for that.

Hook targets implied: sparser with rest bars (active-bar density already
matches: 4.98 vs 4.44 — rest, don't thin phrases); lock onsets to
beat/offbeat grid (84% vs 53%); raise hook register above strings/guitar
(+1/+13 vs -8.8/0); more steps, fewer leaps; repeat motifs (43% bars,
65% 3-grams vs 0%/31%); longer phrase gaps (3.5 vs 1.9 beats); flat 4-bar
arc, no bar-4 pile-up. Hook rub vs held already below reference.

## Hook-generation extraction (added 2026-12-12)

`analyzer/hookgen.py ../midi /tmp/render50.json --json > hookgen.json`
64 reference files with usable lead (1,264 phrases) vs 48 Dasco grooves
(236 phrases; 8-bar render, phrases truncated by loop). Abstract shapes /
distributions only, no copied melodies. Pooled numbers:

| metric | reference | Dasco |
|---|---|---|
| phrase length beats median [IQR] | 4.18 [2.59..7.49] | 1.84 [0.98..4.75] |
| phrase notes median | 6 | 3 |
| rest before phrase beats median | 2.60 | 1.90 |
| phrase start step 0 / 4 / 12 % | 33.0 / 15.7 / 8.1 | 8.9 / 11.9 / 5.5 |
| phrase end step 12 / 15 / 0 % | 15.0 / 11.4 / 11.1 | 4.7 / 10.2 / 4.2 |
| motif repeat coverage % | 87.3 | 70.3 |
| top rhythm shape | 8th-8th (9.9% windows) | 8th-8th 5.9%, quarter-quarter 5.6% |
| strong-beat degree root/5/3 % | 27.6 / 15.1 / 12.9 | 16.4 / 19.7 / 9.8 (b7 26.2) |
| cadence degree root/5 % | 30.1 / 22.5 | 16.9 / 20.3 (b7 22.9) |
| cadence interval median [IQR] | 0 [-2..2] | 0 [-2..3], p10 -9 |
| anticipation notes/root change | 0.60 | 1.00 |
| anticipation offset -2 / -4 16ths % | 37.0 / 36.0 | 28.2 / 21.8 |
| anticipation target next chord/root % | 57.2 / 17.0 | 59.4 / 10.7 |
| interval step % (beat/off/inner) | 42.9 / 39.4 / 37.0 | 16.5 / 17.8 / 13.2 |
| interval leap>=5 % (beat/off/inner) | 10.8 / 12.4 / 10.9 | 25.7 / 25.5 / 30.7 |
| bar onset-mask repeat % | 89.5 | 33.7 |
| onset steps 0/8/12/14 % | 14.6/10.0/9.2/9.2 | ~6 uniform |

Generation parameters implied (target ranges/weights):
- Phrase: 1 bar median (IQR ~0.65-1.9 bars), 4-10 notes, then rest
  1.5-4.5 beats before next phrase. Start phrases on step 0 (33%) or 4
  (16%); end around step 12/15/0.
- Motif: build from 8th-note rhythm cells (gaps of 2 16ths dominate top
  shapes), repeat shape with variation; aim repeat coverage >80% of
  3-5 note windows, bar onset-mask repeat >70% within a groove.
- Strong beats: root 28%, 5th 15%, 3rd 13%, 9/11/b7/13 ~7% each,
  b9 <1%. Dasco over-uses b7 on strong beats (26%) and cadences (23%).
- Cadence: land root (30%) or 5th (23%), approach by step/repeat
  (interval IQR -2..+2), avoid big final leaps.
- Anticipation: ~0.6 notes per root change, mostly -2 or -4 16ths
  (offbeat/beat before), 74% already next-chord tone/root.
- Contour by position: steps ~40% everywhere, leaps >=5 only ~11%;
  Dasco leaps 26-31%, steps 13-18% — main contour gap.
- Syncopation masks: sparse bars common (single onset step 0 = 10.7% of
  active bars), then (0,8), (2), (0,12), full 8ths; Dasco masks denser
  and rarely repeat.

Caveats: lead ID heuristic, key/root approx, reference phrases include
verses; Dasco phrases cut by 8-bar loop so length/rest directional.

## Other worlds corpus (added 2026-12-12)

322 admitted / 349 rejected across 11 worlds (staged first, quality-reviewed per file: MThd, multi-track, parts identifiable, length, notes/bar + tempo sanity, duplicate/transcription artefacts, world fit, clash outliers; cross-world exact duplicates admitted to one world only). Files in `midi/<world>/`, rejects in `staging/rejected-<world>/` with reasons in `sources-rejected.json` + lane `sources-*.json`. `sources.json` now carries `world` tags (classic = original 67). Per-world data: `metrics-<world>.json`, `hookgen-<world>.json`, summary `world-summary.json`.

World mapping caveats: paris = French + Euro-disco (core French disco scarce on sources); plateau = Dasco DEEP PLATEAU (deep/french/filter house) but true deep-house MIDIs are absent from sources, so admitted plateau is vocal/euro/filter-house proxy — upper bound on density/arp/octave jumps; garage/jack/modern house MIDIs scarce and transcription-heavy (garage 65 rejected, jack only 16 admitted); munich 18 admitted.

| world | n | rej | clash% | held% | hook/bar | hook rest% | hook grid% | hook reg | bass/bar | bass oct/bar | arp proxy% | phrase beats/notes | motif% |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| paris | 26 | 23 | 1.2 | 0.33 | 2.13 | 51.1 | 88.0 | 74.0 | 8.64 | 0.42 | 62 | 4.72/7.0 | 97.1 |
| modern | 30 | 42 | 3.12 | 1.47 | 3.5 | 45.85 | 80.65 | 67.75 | 6.79 | 1.58 | 37 | 5.0/8 | 90.7 |
| philly | 30 | 28 | 2.02 | 1.29 | 3.14 | 41.55 | 83.1 | 74.5 | 6.17 | 0.1 | 10 | 5.48/9.0 | 90.5 |
| munich | 18 | 11 | 2.15 | 0.6 | 3.02 | 36.35 | 84.8 | 70.0 | 6.71 | 0.53 | 50 | 5.94/9.0 | 97.0 |
| italo | 44 | 16 | 1.35 | 0.78 | 2.74 | 36.7 | 88.05 | 74.0 | 8.16 | 1.04 | 34 | 3.0/5.0 | 94.7 |
| cosmic | 33 | 22 | 2.57 | 1.18 | 2.08 | 56.0 | 94.4 | 72 | 7.22 | 0.64 | 24 | 6.71/8 | 92.9 |
| garage | 21 | 65 | 3.22 | 1.57 | 3.26 | 39.1 | 84.6 | 67 | 5.95 | 1.18 | 48 | 3.71/5 | 97.5 |
| jack | 16 | 34 | 3.45 | 1.43 | 1.33 | 71.2 | 85.1 | 70.0 | 8.59 | 1.5 | 50 | 7.0/10.0 | 96.2 |
| rink | 37 | 39 | 2.39 | 0.29 | 2.68 | 44.5 | 77.8 | 74.0 | 6.35 | 0.18 | 38 | 2.75/4.0 | 92.6 |
| sunset | 42 | 22 | 3.48 | 2.54 | 2.25 | 53.3 | 69.25 | 72.0 | 6.27 | 0.26 | 24 | 4.69/7.0 | 87.4 |
| plateau | 25 | 47 | 2.77 | 0.0 | 2.95 | 57.9 | 69.3 | 71 | 8.35 | 1.04 | 76 | 5.34/8.0 | 99.1 |
| classic | 67 | — | 2.71 | 1.04 | 2.26 | 54.1 | 84.0 | 74.0 | 5.57 | 0.21 | — | —/— | — |
| dasco | 50 | — | 2.6 | 0.0 | 4.31 | 0.0 | 53.1 | 67.0 | 6.0 | 1.38 | — | —/— | — |

Arp proxy = % files with repeat bars >=25% and inner-16th onsets >=15% (regular ostinato/arp texture; directional, catches string/guitar ostinatos too). Hook grid% = hook onsets on beat+offbeat 8ths.

Reading vs classic/Dasco: clash is record-level in every world (1.2 paris/italo .. 3.5 sunset/jack; Dasco 2.6) — still not the problem. Every world has hook rest bars 36-71% (Dasco 0) and hook grid lock 69-94% (Dasco 53). Bass octave jumps are world-defining: philly/rink/sunset/classic 0.1-0.26 vs modern/jack/garage/italo/plateau 1.0-1.6 (Dasco 1.38 = house/italo behaviour everywhere). Hook register 67-74.5 (Dasco 67, low end). Phrase length: rink/italo short (2.75/3.0 beats), cosmic/jack/munich long (6.7/7.0/5.9). Repeat bars highest plateau/garage/jack/paris (39-50%), lowest philly/classic (12).

## Pop contamination cleanup (2026-12-12)

Reviewed every admitted file by artist/title/world fit. Removed 124 files
to `staging/rejected-<world>/` with per-file reasons in
`sources-rejected.json` (reason prefix `pop contamination cleanup
2026-12-12:`): classic 24 (pop ballads, pre-disco, duplicate song variants),
italo 27 (a-ha, Aqua, ABC, Ace of Base, Alphaville, Depeche Mode, Duran
Duran, Eurythmics, Madonna dance-pop, synth-pop/eurodance), plateau 20
(eurodance/trance/techno, not deep/filter house), cosmic 16 (Alan Parsons,
Bowie rock, synth-pop, Vangelis film score), garage 10 + jack 10
(eurodance/big-beat/rave), modern 9 (R&B/EDM pop), munich 4 (ABBA pop),
paris 2, philly 2 (60s Motown). Rink and sunset unchanged.
Corpus now 265 admitted (43 classic + 222 worlds); `sources.json` and
`world-summary.json` updated; analyzer + hookgen re-run per affected world
(`metrics-<world>.json`, `hookgen-<world>.json`, classic `metrics.json/csv`).

Before→after medians:

| world | n | clash% | held% | hook/bar | hook rest% | hook grid% | bass oct/bar | arp% |
|---|---|---|---|---|---|---|---|---|
| paris | 26→24 | 1.2→1.1 | 0.33→0.33 | 2.13→2.13 | 51.1→51.1 | 88.0→89.85 | 0.42→0.42 | 62→62 |
| modern | 30→21 | 3.12→3.11 | 1.47→1.49 | 3.5→2.31 | 45.85→51.9 | 80.65→78.5 | 1.58→1.75 | 37→48 |
| philly | 30→28 | 2.02→2.02 | 1.29→1.01 | 3.14→2.93 | 41.55→45.2 | 83.1→81.4 | 0.1→0.1 | 10→11 |
| munich | 18→14 | 2.15→2.15 | 0.6→0.74 | 3.02→3.21 | 36.35→32.4 | 84.8→84.8 | 0.53→1.39 | 50→64 |
| italo | 44→17 | 1.35→1.1 | 0.78→0.62 | 2.74→2.61 | 36.7→35.5 | 88.05→80.0 | 1.04→4.14 | 34→35 |
| cosmic | 33→17 | 2.57→3.52 | 1.18→1.09 | 2.08→2.45 | 56.0→52.2 | 94.4→91.6 | 0.64→0.21 | 24→35 |
| garage | 21→11 | 3.22→4.12 | 1.57→3.04 | 3.26→2.52 | 39.1→59.8 | 84.6→91.5 | 1.18→0.03 | 48→45 |
| jack | 16→6 | 3.45→4.76 | 1.43→0.82 | 1.33→1.33 | 71.2→59.4 | 85.1→86.55 | 1.5→1.17 | 50→50 |
| rink | 37→37 | 2.39→2.39 | 0.29→0.29 | 2.68→2.68 | 44.5→44.5 | 77.8→77.8 | 0.18→0.18 | 38→38 |
| sunset | 42→42 | 3.48→3.48 | 2.54→2.54 | 2.25→2.25 | 53.3→53.3 | 69.25→69.25 | 0.26→0.26 | 24→24 |
| plateau | 25→5 | 2.77→1.43 | 0.0→1.64 | 2.95→0.12 | 57.9→87.6 | 69.3→99.5 | 1.04→0.0 | 76→100 |
| classic | 67→43 | 2.71→2.98 | 1.04→1.37 | 2.26→2.26 | 54.1→54.8 | 84.0→76.8 | 0.21→0.41 | —→30 |

Reading: cleanup sharpens world identity — italo bass octave jumps
1.04→4.14 (Modern Talking/Lime octave bass was diluted by synth-pop),
munich 0.53→1.39, modern hook density 3.5→2.31 with rest 45.9→51.9,
garage/jack/plateau now very small (11/6/5) so their medians are noisy
and clash rose (garage 3.22→4.12, jack 3.45→4.76 — transcription-heavy
house files remain). Classic clash 2.71→2.98 after removing ballads/
duplicates: ballads were diluting groove clash, so 2.98 is the honest
classic-disco number. Hook rest/grid gaps vs Dasco hold in every world.

Borderline kept (listed, not removed): cosmic Bowie Fame/Let's Dance/
Modern Love (disco-funk), Gary Numan Cars, Soft Cell Tainted Love,
Vangelis Alpha/Voices, Chicane Offshore; italo Bananarama Venus, Madonna
Holiday/Into the Groove, Pet Shop Boys Go West, Dead or Alive (hi-NRG
adjacent); jack New Order, Fatboy Slim Praise You, 808 State; modern
Beyoncé/Bruno Mars/Kylie disco-pop; sunset Toto/Steely Dan/Sade
(yacht/sophisti — world definition); classic Elton John Benny/Bitch,
Cher Believe, ABBA Name of the Game, Chaka Khan. Revisit if world
definitions tighten; garage/jack/plateau need more genuine house MIDIs
before their numbers are trusted.

## Weak-world fill round (2026-12-12, evening)

Hunt for genuine house MIDI for the three thinnest worlds. Sources
searched: freemidi.org, midicollection.com, bitmidi.com and the **Lakh
MIDI Dataset cleaned subset** (19,458 files, grepped by artist/title) —
~250 search queries across the archives plus the full LMD listing.
Dead ends: midiworld.com search (returns unrelated uploads), hamienet
(now a JS app), Utrecht MIDI archive (gone), LMD matched subset (not
mined — 1.4 GB metadata cost). Same review gate as before, with one
correction: format-0 files with parts split over ≥3 channels count as
multi-track (the gate's original failure pattern was single-channel
files); single-channel still rejects.

**Garage 11 → 16.** Admitted: Inner City — Good Life (LMD), Nightcrawlers
— Push The Feeling On (MK Dub, LMD), Robin S — Luv 4 Luv (LMD), Sandy B —
Make The World Go Round (BitMidi), Ultra Naté — New Kind of Medicine
(BitMidi). Rejected: Inner City — Whatcha Gonna Do With My Lovin' (tempo
meta 200 on a ~120 BPM track), Crystal Waters — 100% Pure Love ×3
transcriptions (clash 10.53% ×2 identical-family, one 176-note sketch).
New medians (n=16): clash 3.62, held-close 1.57, hook 2.74/bar, hook
rest 41.1%, hook grid 82.9%, bass 4.77/bar, bass octave 0.02/bar,
arp-proxy 62%, hookgen phrases 446, motif coverage 92.9%. The world is
now the best-covered vocal-house sample after the big worlds; medians
still move with single files but n=16 is usable.

**Plateau 5 → 6.** Admitted: Daft Punk — One More Time (LMD; the track
is a filter-house record built on a disco sample, fits the world).
Rejected: Daft Punk — Da Funk (the only transcription in circulation —
identical bytes on freemidi, BitMidi and a prior modern-lane reject —
has no identifiable lead/hook part, lead 0.01 notes/bar), Eric Prydz —
Call On Me (15-bar partial). New medians (n=6): clash 1.86, hook
0.82/bar, hook rest 77.8%, bass 5.51/bar, arp-proxy 83%, phrases 122.
Still small — treat plateau numbers as indicative, not settled.

**Jack: identity problem STILL OPEN.** No genuine Chicago jackin'/acid
house MIDI exists on any source searched — no Mr Fingers/Larry Heard,
Frankie Knuckles, Marshall Jefferson, Phuture, Adonis, Steve "Silk"
Hurley, Lil Louis, Joe Smooth, Cajmere or Todd Terry files anywhere in
freemidi, midicollection, BitMidi or the LMD cleaned subset. Nearest
miss: S'Express — Theme From S'Express (UK acid house 1988; the only
copy is an 8-bar single-channel sketch — rejected on quality AND fit).
Per the standing rule the 6 wrong-identity files (808 State, Fatboy
Slim, New Order ×2, Technotronic ×2) are LEFT in place but remain
**flagged: jack corpus numbers describe UK acid/rave/synth-pop, not
Chicago jackin' house — do not use them as Chicago targets.** Jack's
world-summary entry is unchanged except rejected count 44→45.

Corpus total: 265 → **271 admitted**, 483 rejected logged.
