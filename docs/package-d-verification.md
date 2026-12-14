# Package D — independent verification of the progression evidence (Claude, 2026-12-14)

Wim: "Start research work on progressions. Verify or dispute what Muse has put together."
Scope: Package D's Evidence 1–3 (progressions). Evidence 4 (stabs/comping) not re-measured yet.
Code: `tools/prog-verify/` (run against the same 271-file corpus; the corpus itself is not in the repo).

## Method (independent of Muse's code)

- Bars follow the files' own time-signature events (Muse's method text does not say it does; 21 files change meter).
- Two root readers per bar: **A** = duration-weighted bass pitch class (Muse's reader); **B** = triad templates over all pitched parts, bass weighted ×1.5. They agree on 64% of bars, yet every distribution below comes out within a few points on both — the conclusions are reader-robust.
- Dasco side: 1,320 real deals (120 per pack, `revDeal`, v1.824 tree), slots read as played (chordRate respected), same 4-bar-block terms.

## Corpus health (new findings)

- 232 of 271 files are plain 4/4; 39 carry meter changes (2/4, 3/4, 6/4 bars) — counting every bar as 4 beats would shift the bar grid after each odd bar.
- 21 files (~8%) sit on neither the 16th nor the triplet grid (unquantized playing), so bar lines are approximate there.
- The corpus is "disco-adjacent", not pure disco: sunset is yacht-rock/boogie (Sailing, What a Fool Believes), cosmic includes Vangelis and YMO, italo+paris hold 14 Modern Talking songs (several twice), plateau and jack share Praise You. Fine for steering, but "disco" numbers partly describe 80s pop.

## Verdicts

| Claim (Package D) | Muse | Claude | Verdict |
|---|---|---|---|
| Chords last 1 bar mostly | 77.6% 1-bar spans, 15.8% 2-bar | 78–79% / 15% | **Verified** |
| Hold-continuation bars | 34.7% | 30.5–31.7% | **Verified** (a few points lower) |
| 2 chords is the favourite unit | 38.3% of classified units | 36–43% of units; 38–40% of all 4-bar blocks | **Verified** |
| Exact 4-chords-over-4-bars as a song's dominant unit is rare | 5% of songs | 0–1 songs | **Verified, but misleading**: as 4-bar *blocks*, ABCD is 13–14% of all blocks (the top shape under reader B). Rare as a song's backbone, common as a passage. |
| 3-chord units | 17.7% | 22–29% of units; **33–37% of 4-bar blocks** | **Disputed**: 3-chord blocks are almost as common as 2-chord ones. Package target "toward 18%" is too low. |
| Vamp (1 chord) | 20.6% of classified units | 23–31% of units, but only 11–15% of 4-bar blocks | **Partly verified**: vamp songs exist at that rate; as a share of dealt 4-bar time, 11–15% is the honest target, not 21%. |
| Sectioned songs (no dominant loop) | 48% | 76–95% depending on tolerance | **Method-dependent**: the "dominant unit" classification swings with its parameters; don't steer on its unit mix. Use per-block shares (stable). |
| One-progression (Chic) wing | 28% (called a floor) | 7–15% (blocks with no new root in ≥85% of the song) | **Disputed in size, verified in direction**: whole-song one-progression is a clear minority; contrast is the norm. |
| Literature: de Clercq chord durations mode 1.00 / median 1.23 / tonic 1.59 / non-tonic 1.00 | — | Found: de Clercq 2017 JMT, Table 11 (RS 200 rock corpus) | **Verified** (it is a rock corpus) |
| Spicer 2017: Good Times over repeating i–IV; late-70s funk/disco "built squarely on Dorian loops and shuttles" | — | Found in MTO article | **Verified** (Spicer does not call Good Times itself "Dorian") |
| Chander & Quinn 2023: 53.7% → 70.5% of chords in loops | — | Found (ICMPC17 preprint; loop = 2–8 chords repeated) | **Verified** |
| Faraldo et al. 2017 quote on 2/4-bar loops, 8-bar = 4-bar + variation | — | Paper exists (TENOR 2017); the quote could not be read (PDF unreadable / fetch limit) | **Unverified**, plausible |
| Nobile / Doll / Richards (pop loop = 4 chords) | — | Not checked in detail | **Unverified** |

## Dasco today vs the corpus (same terms: distinct chords per 4-bar block)

| | 1 chord | 2 chords | 3 chords | 4 chords | Hold-continuation bars |
|---|---|---|---|---|---|
| Corpus (readers A/B) | 11–15% | 38–40% | 33–37% | 13–14% | 30–32% |
| Dasco, 1,320 deals | **2.8%** | 34.4% | 26.9% | **35.9%** | **13.2%** |

- chordRate 2 (2 bars per chord) is dealt in 11 of 1,320 deals (0.8%).
- Worst worlds for 4-chord blocks: munich Dasco 48% vs corpus 4%; italo 46% vs 12%; philly/rink 43% vs 14–18%; cosmic 40% vs 14%. Garage Dasco 31% vs corpus 4%.
- Vamps: philly corpus 21% vs Dasco 2%; plateau 35% vs 8%; cosmic 23% vs 3%.

## What this means for Batch 1 (proposed target changes)

1. Direction of Package D is right: Dasco deals far too many 4-chord blocks (36% vs ~14%), almost no vamps, and holds chords half as often as the records.
2. Steer on **per-4-bar-block shares**, not on "dominant unit per song" (that classifier is unstable). Pooled targets: 1 chord ~12%, 2 chords ~39%, **3 chords ~35%** (not 18%), 4 chords ~14%; hold-continuation ~31%.
3. 2 bars per chord should be dealt at a real rate (corpus 15% of spans), not 0.8% of deals.
4. Per-world bends from the block table (`tools/prog-verify/blocks.py`): garage/munich/jack almost never 4-chord; italo leans 3-chord (55%); modern keeps the most 4-chord (25%).

## Batch 0 additions (Claude, 2026-12-14 evening)

### Evidence 4 (keys and guitar comping) — corpus side re-measured (`tools/prog-verify/comp*.py`)

Same group rule (onsets within 0.06 beats). Two readings: all keys/guitar parts, and **comping parts only** — parts that are more than 80% single notes are left out (76 of 355 keys parts, **159 of 337 guitar parts**). In these MIDI covers the piano or guitar track often carries the melody or a lead line, so Muse's "all parts" numbers count melody lines as comping.

| Measure | Muse (corpus) | Claude, all parts | Claude, comping parts only | Dasco (Muse's numbers, not re-measured) |
|---|---|---|---|---|
| Keys single-note groups | 35.9% | 44.2% | **30.6%** | 2.8% |
| Keys on the quarter grid | 41.7% | 42.7% | 42.4% | 23.7% |
| Keys on odd 16ths | 25.1% | 24.1% | 24.4% | 52.1% |
| Keys bars with a hit on step 0 | 62.2% | 52.1% | **52.8%** | 13.9% |
| Keys median groups/bar | 4.0 | 3 | 3 | 2.0 |
| Keys 0.5–1 beat groups | 18.6% | 18.6% | 18.5% | 2.2% |
| Guitar single-note groups | 48.4% | 57.3% | **27.2%** | 18.4% |
| Guitar 3-note groups | 20.6% | 19.6% | **33.8%** | 39.3% |
| Guitar median groups/bar | 6.0 | 4 | 4 | 6.0 |
| Guitar ≥1 beat (ringing) | 5.0% | 5.4% | 6.5% | 0.0% |
| Chord-hit register (median MIDI) | guitar 62 | keys 63 / guitar 63 | — | chank 68 |

Verdicts:
- **Keys gaps verified** (singles, step 0, grid, odd 16ths, mid-length band) — with smaller targets: singles ~31% (not 36%), step-0 bars ~53% (not 62%), density ~3 groups/bar (not 4).
- **Chank "smaller chords" DISPUTED.** On comping guitar parts the records play 3-note chords 34% of the time and single notes 27% — Dasco's chank (39% / 18%) is already close. Package D's 3b target (size-3 → 21%, singles → 48%) comes from lead-guitar lines, not from comping. Keep the register move (68 → ~63) and RING; drop the voicing-size target.
- Guitar density: comping parts median 4 groups/bar vs Muse's 6.0 — the "density agreed at 6.0" claim does not reproduce; chank density stays untouched anyway (settled rule).

### Half-bar chord changes

Three readers give 49% (bass), 51% (templates + bass) and 56% (upper parts only) of bars with a different root in the second half — but each has a known bias (bass figuration on beat 3; voicing noise). Not pinned down; **do not steer on it**. Dasco's own split/passing-chord behaviour stays as is in this run.
