# How each world should deal its scales (research, 2026-12-20)

Wim, 2026-12-20: "each world deals its own likely scales instead of all six at random: yes", then "do a research based on
the genre docs on how you will deal the scales". Sources: `docs/corpus-genre.md`, `docs/music-guide.md` Part 5,
`docs/plan-of-attack.md`, the code, a rough scale count over the records (Dascopriv sections8, 217 records minus the 44
excluded) and a 400-groove deal in the Node harness. Nothing built yet.

## 1. What the app does today (corrected)

- **The STYLE card already deals key and scale per world** (v1.779, `styleDealKeyScale`, 46a-cards.js): each world has two
  scales, the home one twice as often as the variant, and four favourite keys (twice as likely; all twelve possible).
  LIVE ionian / mixolydian, BOOGIE dorian / mixolydian, ITALO aeolian / dorian, HOUSE aeolian / dorian. Harmonic minor and
  phrygian are never dealt; they are scale pills the user can tap.
- Leftovers that no longer decide a dealt groove: the flat six-scale draw in `newLoop` (46e, overwritten by the STYLE card)
  and `WORLD_SCALES` (46-cards-data, read only by `dealKeys`, the old KEY step, still used by REVIEW and the sheets).
- The lab's portability test plays every card in all six scales equally (`tools/hookgen/plan.mjs`), so phrygian and
  harmonic minor, which are never dealt, weigh as much as the home scales.

## 2. What the genre docs say

- Groove music runs on modal loops, Dorian and Mixolydian named (music-guide 5.1, [N38] Tagg, moderate weight); the
  commonest melodic sets are the major scale and the "pentatonic union" with b7 (more common than 7) ([N19]).
- **ITALO**: minor-key melancholy; i–VI–III–VII and i–VII–VI–V loops; **a major V at cadences** ([R23][R24]). That is a
  borrowed chord in natural minor, not a harmonic-minor scale: Dasco already has the major V7 (CH[10]) in any scale and
  "borrowed chords bring their scale" (`chordScale`) for the layers while it sounds.
- **HOUSE**: deep house 73 % minor, m7 vamps i–iv, the modal cycle i–iv–VII–III ([R12][R11]); filter house loops jazz
  turnarounds I–vi–ii–V with maj7 / m7 ([R10]), i.e. major.
- **LIVE** (classic, philly, sunset): jazz-leaning 7ths, maj7, m9, sus ([N32], [R21][R28]); no scale named.
- **BOOGIE** (rink, garage): horn and clav stabs (inference), gospel voicings in garage ([R2]); no scale named.
- Wim's chord palettes (2026-12-17): LIVE jazzy 7ths, ITALO triads with a major V, HOUSE m7 / m9 stabs.

## 3. What the records say (rough count)

Key by Krumhansl, the relative major / minor settled by the bass, then the mode from the 2nd, 6th and 7th degrees over
the whole section. Crude: dorian is likely undercounted (one raised 6th test over 8 bars), so read these as directions.

| world | ionian | mixolydian | aeolian | dorian | phrygian | harmonic | n |
|---|---|---|---|---|---|---|---|
| LIVE | 31 | 25 | 23 | 8 | 6 | 6 | 83 |
| BOOGIE | 18 | 22 | 51 | 4 | 4 | 0 | 49 |
| ITALO | 17 | 21 | 40 | 10 | 10 | 2 | 42 |
| HOUSE | 33 | 14 | 42 | 7 | 2 | 2 | 43 |

By pack: classic and philly lean major (ionian 41 / 47 %), sunset and rink spread wide, garage and paris lean minor (62 /
50 % aeolian), munich has the most phrygian (21 %). Harmonic minor as a scale is rare everywhere (2-6 %).

Gaps against today's deal: LIVE never deals a minor scale (records about 37 % minor modes); BOOGIE never deals aeolian
(records about half); HOUSE never deals major (records a third); ITALO and HOUSE deal dorian a third of the time, more
than the records show.

## 4. The problem the scale deal exposes: progressions are written from a minor home

Every progression card (`VIBES`, 72 cards) is written as degrees of a minor key (i, III, iv, v, VI, VII...). In another
scale `applyScale` builds each degree's chord from that scale's own notes, so a card can land a **half-diminished chord as
a loop chord**: the 6th degree in dorian (ITALO DRAMA i–VI–VII becomes i–viø–VII), the 7th in ionian (DEEP GROOVE i–bVII
becomes I–viiø), the 3rd in mixolydian. The guard in `vibePick` only counts notes outside the scale, and these chords are
inside it.

| scale | cards holding a ø loop chord | dealt grooves holding one (400-groove harness deal) |
|---|---|---|
| aeolian | 0 of 72 | 0 of 130 |
| dorian | 25 of 72 | 50 of 142 (35 %): BOOGIE 25 / 73, ITALO 14 / 37, HOUSE 11 / 32 |
| ionian | 18 of 72 | 9 of 69 |
| mixolydian | 8 of 72 | 4 of 59 |

So 1 dealt groove in 6 today loops a half-diminished chord (the deliberate ii-half-diminished turnaround, CH[18], left
out of the count). It is a likely source of "notes clashing between layers" and of the six-scale test's trouble.

## 5. Proposal: how Dasco deals the scales

1. **World -> scale, weighted** (replaces the two-scale pick in `styleDealKeyScale`; the pills stay the user's override):

   | world | ionian | mixolydian | dorian | aeolian | phrygian | harmonic |
   |---|---|---|---|---|---|---|
   | LIVE | 35 | 25 | 20 | 20 | 0 | 0 |
   | BOOGIE | 15 | 25 | 30 | 30 | 0 | 0 |
   | ITALO | 10 | 5 | 15 | 60 | 10 | 0 |
   | HOUSE | 25 | 5 | 30 | 40 | 0 | 0 |

   Records first, the genre docs tipping the dorian / mixolydian share up where the detector undercounts them (modal
   loops), and harmonic minor dealt nowhere: ITALO's drama comes from the major V as a borrowed chord in aeolian
   (ITALO STAIRS, DRAMA LIFT, SOUL TURN), which the records agree with (harmonic 2 %). Phrygian only in ITALO (munich).
2. **Scale -> progression that fits it.** `vibePick` deals a card only where none of its slot chords becomes a
   half-diminished loop chord in the dealt scale (the iiø turnaround excepted), so a major or dorian groove picks
   from the cards that really live there. Ionian and mixolydian then have few cards left, so **add a small set written
   from a major home** (I–IV, I–bVII–IV, Imaj7–IVmaj7, I–vi–IV–V, I–vi–ii–V for HOUSE filter, ii–V–I), tagged
   by world through the existing `vibes` lists.
3. **Keys stay as they are** (four favourites per world, all twelve possible): a key moves every part together, so it
   changes register, not clashes. The favourites follow the bass and string registers.
4. **The lab's portability test follows the deal**: each scale weighted by its share in the world (plus a small share for
   the pills), gated on the weighted mean of the filled notes, the worst context an outlier check only (the library's
   90th percentile), 4 grooves per scale.
5. **Leftovers**: `WORLD_SCALES` and the flat `newLoop` draw are replaced by the one table above, so REVIEW, the sheets and
   the STYLE card deal the same way.

## 6. How to test it

- Lab, before / after: the ø-loop count (target 0), the note ruler (`scorecard.py`) and 200 fresh deals per world
  (`tools/lab/deal.mjs`): hook / keys / strings clash, chord tone on the beat.
- TODAY: a scale deal changes the whole groove, so a one-part A/B doesn't fit. Two kinds of items: (a) the progression
  guard alone, on fresh dorian grooves whose card held a ø chord (old card vs the guard's pick, same scale); (b) per
  world, a few fresh grooves dealt with the new table, rated against today's deal as whole grooves (say so in the
  commit message, per the TODAY rule).
- Order: 2 (the guard) first, it is a fault fix and measurable alone; then 1 (the weights) and the major-home cards;
  then 4 (the lab test).

## Decided (Wim, 2026-12-20)

- **Progressions: filter AND add major-home cards** (5.2, option B), in two steps: the guard first (a fault fix), then
  6-8 progressions written from a major home.
- **Weights as suggested**, with harmonic minor and phrygian out of the deal:

  | world | ionian | mixolydian | dorian | aeolian |
  |---|---|---|---|---|
  | LIVE | 35 | 25 | 20 | 20 |
  | BOOGIE | 15 | 25 | 30 | 30 |
  | ITALO | 10 | 5 | 15 | 70 |
  | HOUSE | 25 | 5 | 30 | 40 |

- **Phrygian and harmonic minor: buttons only** (never dealt). ITALO's drama comes from the borrowed major V.
Build lane: `docs/handoffs/scale-deal.md`.
