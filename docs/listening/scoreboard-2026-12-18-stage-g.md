# Stage G re-scoped: guitar variety only (2026-12-18)

Align-to-corpus plan, stage G. Built on branch `work/align-stage-g` off beta v1.931, landed on beta as v1.932.
Code: `GTRVAR_OLD` / `GTRVAR.T` (00-core.js, the dice in `dealPass`), `GTRNEW_ON` / `GTR_N1` / `gtrReach`
(22-pattern-libraries.js), three rhythms appended to `GTR_LIB` (33-35).

## Why the stage was cut down (Wim chose "guitar only", 2026-12-18)

The plan's target was "different one-bar rhythms per 100 grooves": bass 36 (records 66), keys 29 (64), guitar 26 (76),
hook 31 (66), strings 24 (45). That count is mostly a library effect: on records 53-69% of the usual-bar rhythms occur
exactly once (every record has its own), ours come from cards and return (10-18% occur once). The fairer measure, how
alike two random grooves are (shared starts of their usual bars), already matches the records in four parts:

| part | alike, dealt | alike, records | different per 100, dealt | records |
|---|---|---|---|---|
| bass | 33% | 41% | 39 | 66 |
| chords | 22% | 23% | 30 | 64 |
| guitar | 35% | 28% | 29 | 76 |
| hook | 17% | 15% | 25 | 66 |
| strings | 24% | 26% | 24 | 45 |

A deal-time change of a start or two per card would hit the count; it is stage B's kind of change (the same by ear on
three of five items) and would alter the rewritten hook cards. Not built.

## The guitar

27 of its 31 cards were dealt in 200 grooves and five carried 45% (LAZY THIRDS 24, OFFBEAT POP 20, SINGLE-NOTE POPS 18,
RING & RUSH 15, THREE-THREE-TWO 13). Cause: the deal takes the three best fits plus a quarter point of dice, and two
cards sit 0.45 above the pack on fit however the band plays (their pops do not count as ringing against the keys),
while TIGHT 16THS, SCRATCH and CHOP LINE sit 0.5 below it and were never dealt.

- **The cards take turns (`GTRVAR_OLD`, on).** The dice weigh like the fit: a card is drawn with a chance that falls
  off with its distance from the best fit (`GTRVAR.T` 0.4), from the same single random number. Vetoes stay.
  200 deals: cards dealt 27 -> 31 (all), top five 45% -> 28%, different rhythms per 100 28.5 -> 41.0, alike
  34.7% -> 33.9%. Board: pooled mean distance 0.33 -> 0.34 (noise), `and_chank` +0.86 -> +0.62, `beat_chank`
  -0.53 -> -0.37, `hs_rub` -0.32 -> -0.10; LIVE beyond one spread 6 -> 2. T 0.25 gives top five 36%, T 0.6 26%.
- **"Alike" hardly moves** because the deck's rhythms share one skeleton (the off-beats 2, 6, 10, 14). That takes new
  rhythms: three candidates, **not dealt until rated** (`GTRNEW_ON`, off): BROKEN SIXTEENTHS (strokes with the ring
  on every off-beat and a breath after it), OFFBEAT BURSTS (two bursts of four strokes, starting off the beat),
  HALF-BAR ANSWER (silent first half, strokes in the second). Stage C's lesson applies: a new rhythm swapped into a
  rated groove lost to the groove's own 4 times of 5, so these are asked as "good enough to be dealt?".

## TODAY

`gtrnew-broken-r21`, `gtrnew-bursts-live`, `gtrnew-answer-r1`: the saved groove's own guitar rhythm against the
candidate. A win or a draw: switch `GTRNEW_ON` on for that rhythm (move it under `GTR_N1`). The turn-taking deal is a
share across deals: no single-groove item. BIG MIC is parked (rated 'same' with no vocals). The queue is one batch of
six with stage F's three arps.

## Wim's ear and v1.933

Blind, 2026-12-18 (`today-2026-12-18-v1.932-hook-step-guitar.txt`): each of the three rhythms the same as the groove's
own. Good enough to be dealt: `GTRNEW_ON` is on from v1.933. 200 deals with them: 34 guitar cards dealt, top five 21%,
different rhythms per 100 44.0, two random grooves alike 31.2% (records 28.3%; it was 34.7%). Stage F's arp won 3 of 3,
each slightly: stays on.

## v1.934: the dense chank counts (Wim, 2026-12-18: "I do like the dense chank")

The five scratch cards lost 0.2 in the fit (v1.532) and missed the ring cards' 0.3: half a point under the pack. Both are
evened out behind `CHANK_OLD`. 200 deals: TIGHT 16THS 1 -> 6, SCRATCH 3 -> 5, CHOP LINE 5 -> 11, GHOST SCRATCH 3 -> 6,
EIGHTH SCRATCH 5 -> 9: together 17 -> 37 (8.5% -> 18.5%). Alike 31.2% -> 33.3%, board pooled 0.33 (unchanged).

## Found, not touched

- BROKEN SIXTEENTHS in an ITALO groove thins to the off-beat ring alone (`gtrThin`): in ITALO it is OFFBEAT POP again.
- `house_bounce_dodges_kick` fails on beta before this stage too (bass on the kick 15-18 of ~170 kicks).
