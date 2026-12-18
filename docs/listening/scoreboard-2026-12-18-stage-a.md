# Scoreboard after stage A (phrase ends: one owner), 2026-12-18

Align-to-corpus plan, stage A. Built on branch `work/phrase-own` off beta v1.919, landed on beta. Code:
`src/js/50a-phrase-own.js`, flag `PHRASE_OWN_OLD` (true = the phrase ends as before). Measured with the gate of the plan:
the 200 fixed seeds (`sh tools/lab/board.sh`) against the 217 record sections, Node both sides, baseline saved before any
change (`scoreboard-2026-12-18-baseline.md`).

## What changed in the groove

- At the end of bars 4 and 8 **one part owns the phrase end**; the drummer by default. A pitched part owns it in about 1 in 5
  grooves at bar 4 and 2 in 5 at bar 8: the part whose card asks for runs (or a keys card with a LIFT), else the world's own
  part. A card that plays (mostly) at the phrase end, like TWO STABS or RUNS BACK TO THE HOOK, always owns the ends it
  plays in, and gets no run on top. The owner is picked from the groove's own numbers: the same on every pass.
- **Every other part plays its usual bar.** A two-bar pattern written out over four bars plays bar 2 again in bar 4 (the
  written ending is left out) and skips its bar-8 answer. Standing down unless the part owns the end: the bass's written
  turn and bar-8 approaches, the keys' push and LIFT, the guitar's FILLS and bar-8 ghost hand, the strings' bar-8
  pickups, the flourish, the drummer's written bar-4 figure, tom fill and the crash after it, the TOGETHER ending.
- **The band hit is out of the groove** (bar 4: every part hits the next chord together). It is every part at once.
- **The hook's written line is not touched**: its fourth bar is the melody. The hook only gives up its run.
- The rest for the drum fill (keys, guitar and percussion silent on the last three 16ths of bar 8) now happens only when
  the drummer owns that phrase end. Before, it happened in every groove, under whoever was filling.
- Scope: the groove (BUILD / walk and loop play). **The song's sections are not changed**: there the arranger's fill plan
  decides, as before.

## The numbers (before → **after** (after, without the snare pickup ghost) · records)

| measure | target | pooled | live | boogie | italo | house |
|---|---|---|---|---|---|---|
| mean distance, 141 measures | under 0.25 | 0.44 → **0.40** (0.38) | 0.50 → **0.47** (0.45) | 0.50 → **0.45** (0.43) | 0.51 → **0.45** (0.41) | 0.53 → **0.47** (0.45) |
| measures beyond one spread | none | 9 → **5** (4) | 15 → **11** (10) | 17 → **13** (11) | 16 → **6** (4) | 17 → **8** (6) |
| `end_owners` parts with a fill at the phrase ends | ~1 | 3.7 → **0.9** (0.9) · rec 0.6 | 3.4 → **0.8** (0.8) · rec 0.7 | 3.8 → **1.1** (1.1) · rec 0.7 | 4.2 → **0.9** (0.9) · rec 0.5 | 3.4 → **0.9** (0.9) · rec 0.4 |
| `dev_b4` parts leaving their usual bar in bar 4, % | ~60 | 92.3 → **53.3** (53.4) · rec 55.4 | 91.6 → **50.4** (50.4) · rec 63.7 | 91.2 → **55.4** (55.4) · rec 56.3 | 97.9 → **49.6** (49.6) · rec 48.9 | 88.9 → **57.4** (57.8) · rec 44.5 |
| `dev_b8` the same in bar 8, % | ~60 | 91.7 → **61.1** (61.2) · rec 62.9 | 91.2 → **60.4** (60.4) · rec 71.9 | 93.3 → **63.8** (63.8) · rec 60.6 | 93.8 → **56.7** (57.1) · rec 57.6 | 88.9 → **63.3** (63.3) · rec 53.4 |
| `drum_fill` kick + snare in the last half of bars 4 and 8, % of the usual half bar | 110-130 | 180.7 → **154.9** (129.6) · rec 113.9 | 175.1 → **146.3** (121.6) · rec 117.8 | 184.7 → **152.0** (127.9) · rec 108.6 | 174.2 → **155.5** (122.3) · rec 112.6 | 188.2 → **165.1** (145.2) · rec 113.4 |
| `sn_last16` snare hits on the last 16th of a bar, % | ~2 | 13.8 → **13.3** (0.9) · rec 1.8 | 14.2 → **13.9** (0.8) · rec 1.8 | 12.5 → **12.2** (0.6) · rec 1.5 | 15.8 → **14.7** (1.0) · rec 1.5 | 12.9 → **12.6** (1.3) · rec 2.4 |
| `str_b4` strings: % of starts in bar 4 | 13-15 | 25.1 → **12.7** (12.9) · rec 11.9 | 27.6 → **14.5** (14.5) · rec 11.6 | 25.7 → **12.7** (12.7) · rec 11.3 | 22.0 → **10.4** (10.4) · rec 12.2 | 25.1 → **13.0** (13.8) · rec 12.4 |
| `str_b8` strings: % of starts in bar 8 | 13-15 | 24.8 → **17.0** (16.7) · rec 15.0 | 24.8 → **18.1** (18.1) · rec 16.8 | 26.0 → **21.4** (21.4) · rec 12.2 | 21.5 → **14.7** (14.5) · rec 15.2 | 26.6 → **14.0** (13.0) · rec 14.2 |
| `dev_at_turn` of all bars that differ, % in bar 4 or 8 | ~32 | 53.1 → **41.7** (41.6) · rec 32.2 | 54.0 → **43.0** (42.7) · rec 32.1 | 55.3 → **44.7** (44.6) · rec 32.7 | 52.4 → **37.6** (37.8) · rec 31.7 | 51.0 → **41.4** (41.4) · rec 32.1 |

Read: the phrase-end measures are inside or next to the records' numbers in every world. Three things are not met.

1. **`sn_last16` and `drum_fill` need a decision that is Wim's.** 88% of the grooves play one soft ghost snare (0.3) on
   the very last 16th of every second bar, written by the beat card, not by a fill. It is four fifths of the snare's
   last-16th hits, and because half of those bars are phrase ends it is worth 25 points of `drum_fill`. The standing
   rule (HANDOFF, 2026-12-13) says ghost notes are not steered on the corpus, because fan transcriptions rarely write
   them. So the ghost **stays** by default; leaving it out is built behind `PICKUP_OLD` and has its own TODAY item
   (`drum-pickup-ghost`). The numbers in brackets are with the ghost out: `sn_last16` 0.9%, `drum_fill` 130.
2. **`dev_at_turn` 42, target 32.** It is a share: the phrase ends still hold 42% of all the bars that differ, because the
   other six bars barely vary (`dev_other` 29, records 43). That is stage B.
3. **`str_b8` in BOOGIE 21** (records 12). When the strings own bar 8 their run is 40% of their starts in that groove.
   BOOGIE is parked; the other worlds are at 14 to 18.

## What got worse by 0.3 or more (the gate asked for none)

pooled: loop_keys -0.17->-0.90 (4.3->1.9, rec 4.8), loop_mean -0.38->-0.89 (3.7->2.6, rec 4.5), acc_shared -0.20->-0.70 (36.9->27.6, rec 40.7), rng_hstr -0.07->-0.47 (17.4->13.3, rec 18.1), loop_chank -0.36->-0.69 (2.7->1.7, rec 3.9)
   closer by 0.3+: 12   further by 0.3+: 5
live: loop_keys -0.31->-1.08 (4.2->1.8, rec 5.2), acc_shared -0.25->-0.80 (37.6->26.7, rec 42.6), loop_mean -0.78->-1.29 (3.6->2.6, rec 5.2), rng_hstr -0.19->-0.68 (17.6->13.3, rec 19.3), loop_hstr -0.20->-0.51 (5.2->4.3, rec 5.8), tone_bass +0.33->+0.64 (84.2->89.9, rec 78.0), comp_on_kick -0.02->-0.32 (35.2->30.7, rec 35.6)
   closer by 0.3+: 11   further by 0.3+: 7
boogie: loop_keys -0.27->-0.97 (4.1->1.8, rec 4.9), loop_mean -0.33->-0.89 (3.6->2.5, rec 4.3), acc_shared -0.52->-1.06 (33.9->25.2, rec 42.3), rng_hstr +0.01->-0.45 (17.0->12.8, rec 16.9), loop_hstr -0.07->-0.45 (5.2->4.0, rec 5.4), loop_chank -0.40->-0.76 (2.8->1.7, rec 4.0), m2_close -0.26->-0.62 (1.3->0.8, rec 1.6), loop_bass -0.09->-0.40 (2.4->1.6, rec 2.6)
   closer by 0.3+: 12   further by 0.3+: 8
italo: loop_keys -0.00->-0.76 (4.4->2.0, rec 4.4), loop_mean -0.16->-0.69 (3.8->2.6, rec 4.1), build -0.23->-0.64 (0.2->-0.8, rec 0.8), loop_chank -0.06->-0.46 (3.4->2.2, rec 3.6), loop_bass -0.18->-0.51 (2.2->1.3, rec 2.6), rng_hstr -0.21->-0.52 (16.9->13.9, rec 18.9), repeat_58 +0.67->+0.98 (71.6->82.2, rec 48.5)
   closer by 0.3+: 17   further by 0.3+: 7
french: acc_shared -0.13->-0.68 (34.1->24.2, rec 36.5), loop_mean -0.01->-0.52 (3.7->2.7, rec 3.7), loop_keys +0.09->-0.60 (4.3->2.1, rec 4.0), build -0.24->-0.70 (0.1->-1.1, rec 0.7), m2_close +0.03->-0.37 (1.3->0.8, rec 1.3)
   closer by 0.3+: 12   further by 0.3+: 5


Three families, all a direct result of the decision, none a side effect that can be tuned away inside stage A:

- **The loops got shorter** (`loop_keys`, `loop_chank`, `loop_bass`, `loop_mean`, `repeat_58`, `build`): a part that plays
  bar 2 again in bar 4 is a two-bar loop. The records' parts loop over 4 to 5 bars. This is the variation stage B puts
  back, spread over the eight bars instead of piled on the phrase ends. Until stage B the groove repeats more than before.
- **The band hit is gone** (`acc_shared`, `push_shared`, `comp_on_kick`, `bass_on_kick`): shared accents and pushes were
  mostly that one hit. Records have more shared accents than we do now (41% against 28%). If the hit is missed by ear, it
  can come back as an owner of its own ("the band" owns bar 4); not built.
- **The strings' range** (`rng_hstr` 17 → 13 semitones, records 18): fewer runs. Stage D widens the strings' home.

## The 20 frozen grooves (the scorecard, Chrome, same build both sides, `SC_PRE='PHRASE_OWN_OLD=true'` for before)

```
             out-of-key % | chord tone on beat % | rub % | clash %      (after, change from before)
  bass       7.4 (+0.3) |  95.9 (+0.6) |   2.9 (+0.3) |   7.6 (+1.0)
  keys       1.6 (-0.3) |  80.3 (+2.5) |   0.4 (-0.9) |   6.0 (-1.5)
  guitar     3.1 (+0.1) |  78.1 (+0.0) |   0.1 (+0.1) |   5.2 (-0.8)
  hook       0.3 (-0.8) |  80.0 (+1.4) |   5.9 (-0.5) |  10.8 (-1.4)
  strings    1.7 (+0.2) |  90.9 (+6.1) |   0.0 (-3.5) |   3.4 (-2.4)
  cross-part contacts 109 -> 83, hard offenders 5 -> 4
```

One number is worse by a point: the bass's clash share, 6.6 -> 7.6% (not traced; the bass plays fewer notes at the
phrase ends, so the same clashes weigh more, or its plain bar meets a chord the written turn stepped around). The
strings land on chord tones more and rub less (their runs were the rubs); keys, guitar and hook clash less. Without the
pickup ghost the table is the same (drums are not scored).

## TODAY (group PHRASE ENDS, six items, saved grooves, same cards both sides)

`pown-live-drummer` (m238570), `pown-house-drummer` (r1, his groove #1), `pown-italo-strings` (g1141336: the strings card
owns), `pown-live-keys` (g1077984: the drummer, then the keys' LIFT), `pown-italo-hook` (r7, his groove #7: the drummer,
then the hook's run), `drum-pickup-ghost` (m238570: the soft snare pickup in or out, new phrase ends both sides). The
sheet loops four bars, so the two phrase ends of the eight come by in turn. Every older item plays its phrase ends as
they were when it was built (`tnSetup`).

## Wim's ear (2026-12-18, blind)

(`docs/listening/today-2026-12-18-v1.922-phrase-ends.txt`: a draw. One owner won
slightly twice (`pown-live-drummer`, `pown-live-keys`), the old phrase ends won slightly twice (`pown-house-drummer`,
`pown-italo-hook`), two were the same (`pown-italo-strings`, `drum-pickup-ghost`). Not rejected, so one owner stays on
(rule 2); the pickup ghost stays (same by ear). Read with stage B: the parts now loop over two bars, which may be what
the two OLD picks heard.

## Not done, on purpose

- The song's sections (arranger fills, pack fills, the build) keep their phrase ends.
- The bass's step-14 approach into a new root stays in every bar: it is an every-bar habit, not a fill. Where the root
  only changes at the phrase end it still counts as a new start there.
- The owner does not rotate from pass to pass.
