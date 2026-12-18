# Scoreboard after stage B (eight bars instead of four plus four), 2026-12-18

Align-to-corpus plan, stage B. Built on branch `work/align-stage-b` off beta v1.922, landed on beta as v1.925. Code:
`src/js/50a2-eight-bars.js`, flags `EIGHT_OLD` (true = the bars as before) and `EB_HOOK` (false = the hook as written).
Measured with the gate of the plan: the 200 fixed seeds (`sh tools/lab/board.sh`) against the 217 record sections, Node
both sides, the board saved on beta before any change.

## What changed in the groove

- **Bass, chords and guitar each change a start in two of bars 2, 3, 6 and 7** (three of the four in the LIVE world, whose
  records vary most). A change is of the part's own rhythm: one start moves a 16th or an 8th, one is left out, or one is
  added (a copy of the start before it). A busy bass bar (five starts or more) takes two changes. The bars are dealt so
  the parts take turns: no bar gets all three outside LIVE.
- **Bars 5-8 answer bars 1-4**: the first half leans to moving and leaving out, the second half to adding, so the second
  four bars are a little busier.
- **The hook plays bars 1-4 as written, always.** In bar 6 or 7 it repeats one of its notes once more or moves one
  unaccented start. It never leaves a note out, and an empty bar stays empty. This part has its own switch (`EB_HOOK`)
  and its own TODAY item, because the hook is the part Wim criticises most.
- **Never touched**: the phrase ends (bars 4 and 8 keep their one owner), the first beat of a bar, accents, approach
  notes, ghosts, pinned notes, a locked part, a part the user wrote, the strings, the drums, the percussion. Written
  patterns are copied, never edited; the editor and the piano roll show the pattern as written.
- Decided from the groove's own numbers: the same on every pass. Scope: the groove; the song's sections are not changed.
- A moved or added note keeps its written tone (relative to the chord), so the part's own pass lands it on a legal note.

## The numbers (before → **after** · records)

| measure | target | pooled | live | boogie | italo | house |
|---|---|---|---|---|---|---|
| mean distance, all measures | under 0.25 | 0.40 → **0.36** | 0.47 → **0.42** | 0.45 → **0.41** | 0.45 → **0.41** | 0.47 → **0.43** |
| measures beyond one spread | none | 5 → **3** | 11 → **3** | 13 → **13** | 6 → **6** | 8 → **8** |
| `dev_other` parts leaving their usual bar in the other six bars, % | ~40 | 28.7 → **43.6** · rec 43.0 | 27.6 → **47.3** · rec 49.3 | 26.2 → **41.5** · rec 42.3 | 31.1 → **43.1** · rec 38.8 | 29.7 → **42.7** · rec 36.0 |
| `rhythm_58` rhythm of bars 5-8 against 1-4, % alike | ~75 | 94.0 → **84.3** · rec 71.6 | 94.6 → **83.2** · rec 64.9 | 93.4 → **83.8** · rec 74.4 | 94.9 → **86.0** · rec 74.8 | 93.3 → **84.3** · rec 78.3 |
| `repeat_58` same notes in bars 5-8 as in 1-4, % | under 70 | 82.1 → **73.1** · rec 51.8 | 84.9 → **74.1** · rec 44.5 | 84.1 → **74.9** · rec 60.4 | 82.2 → **73.8** · rec 48.5 | 77.6 → **70.1** · rec 59.4 |
| `loop_keys` keys: loop length, bars | 3+ | 1.9 → **4.4** · rec 4.8 | 1.8 → **5.1** · rec 5.2 | 1.8 → **4.0** · rec 4.9 | 2.0 → **3.8** · rec 4.4 | 2.1 → **4.5** · rec 4.0 |
| `loop_chank` guitar: loop length, bars | 3+ | 1.7 → **3.8** · rec 3.9 | 1.6 → **4.7** · rec 4.2 | 1.7 → **3.6** · rec 4.0 | 2.2 → **3.9** · rec 3.6 | 1.5 → **3.2** · rec 3.0 |
| `loop_bass` bass: loop length, bars | 3+ | 1.5 → **3.1** · rec 3.2 | 1.4 → **4.2** · rec 4.2 | 1.6 → **3.2** · rec 2.6 | 1.3 → **2.0** · rec 2.6 | 1.8 → **2.9** · rec 2.6 |
| `loop_mean` loop length, mean of the parts | ~4 | 2.6 → **3.9** · rec 4.5 | 2.6 → **4.5** · rec 5.2 | 2.5 → **3.7** · rec 4.3 | 2.6 → **3.6** · rec 4.1 | 2.7 → **3.8** · rec 3.7 |
| `dev_at_turn` of all bars that differ, % in bar 4 or 8 | ~32 | 41.7 → **28.8** · rec 32.2 | 43.0 → **26.3** · rec 32.1 | 44.7 → **30.5** · rec 32.7 | 37.6 → **28.1** · rec 31.7 | 41.4 → **30.0** · rec 32.1 |
| `bar_shape` starts per bar, spread % | ~14 | 11.8 → **12.5** · rec 14.5 | 12.0 → **13.0** · rec 16.8 | 11.5 → **11.9** · rec 14.8 | 12.1 → **12.7** · rec 12.5 | 11.6 → **12.4** · rec 11.8 |
| `build` build over the eight bars | ~0.5 | -0.8 → **-0.1** · rec 0.6 | -1.0 → **-0.2** · rec 0.5 | -0.1 → **0.6** · rec 0.4 | -0.8 → **-0.2** · rec 0.8 | -1.1 → **-0.6** · rec 0.7 |
| `end_owners` parts with a fill at the phrase ends (stage A) | ~0.9 | 0.9 → **0.9** · rec 0.6 | 0.8 → **0.7** · rec 0.7 | 1.1 → **1.1** · rec 0.7 | 0.9 → **0.9** · rec 0.5 | 0.9 → **0.8** · rec 0.4 |
| `dev_b4` parts leaving their usual bar in bar 4, % (stage A) | 53 | 53.3 → **48.9** · rec 55.4 | 50.4 → **47.2** · rec 63.7 | 55.4 → **50.0** · rec 56.3 | 49.6 → **47.1** · rec 48.9 | 57.4 → **51.1** · rec 44.5 |
| `dev_b8` the same in bar 8, % (stage A) | 61 | 61.1 → **56.4** · rec 62.9 | 60.4 → **54.4** · rec 71.9 | 63.8 → **58.3** · rec 60.6 | 56.7 → **55.0** · rec 57.6 | 63.3 → **57.8** · rec 53.4 |
| `str_b4` strings: % of starts in bar 4 (stage A) | 13 | 12.7 → **12.7** · rec 11.9 | 14.5 → **14.5** · rec 11.6 | 12.7 → **12.4** · rec 11.3 | 10.4 → **10.3** · rec 12.2 | 13.0 → **13.4** · rec 12.4 |
| `drum_fill` drum fill, % of the usual half bar (stage A) | no higher | 154.9 → **154.7** · rec 113.9 | 146.3 → **149.4** · rec 117.8 | 152.0 → **152.5** · rec 108.6 | 155.5 → **153.2** · rec 112.6 | 165.1 → **162.8** · rec 113.4 |

Read: the six bars between the phrase ends now vary about as much as on the records, the parts loop over three to five
bars instead of two, and the phrase ends hold 29% of the bars that differ (records 32%). Stage A's measures hold.

## What is not met

1. **`rhythm_58` 84, target about 75; `repeat_58` 73, target under 70.** Per part the rhythm of bars 5-8 against 1-4 is
   now: bass 85, keys 81, guitar 84, strings 82, hook 91 (it was 97). Reaching 75 means three or more changed starts per
   part in each half. That is no longer a small change, and the hook would have to change much more. Not done; the
   knobs are in the file (bars per part, changes per bar) if the ear asks for more.
2. **`build` -0.1, target about 0.5** (it was -0.8). The second half adds, but one or two notes in a groove of 190.
3. **`bar_shape` 12.5, target about 14** (it was 11.8). Same reason: the changes are small.
4. **BOOGIE keeps 13 measures beyond one spread, ITALO 6, HOUSE 8**: those are not shape measures (placement in the bar,
   registers, the hook's leaps: stages C, D, F). LIVE went from 11 to 3.

## What moved away from the records (the gate asked for none by 0.3 or more: there is none)

Smaller moves, 0.15 or more: `dev_b8` pooled 61 → 56 (records 63), LIVE 60 → 54 (72); `dev_b4` BOOGIE 55 → 50 (56);
`tone_keys` BOOGIE 70 → 67 (73). The two `dev` moves are how the measure counts, not a change at the phrase ends (no
note in bar 4 or 8 is touched): a part's "usual bar" is its most common bar, and when a part's first-bar rhythm is
varied twice, its second-bar rhythm becomes the usual one, so bar 4 (which plays bar 2 again) no longer counts as leaving.

## The 20 frozen grooves (the scorecard, Chrome, same build both sides, `SC_PRE='EIGHT_OLD=true'` for before)

```
             out-of-key % | chord tone on beat % | rub % | clash %      (after, change from before)
  bass       7.2 (-0.2) |  96.4 (+0.5) |   2.9 (+0.0) |   7.5 (-0.1)
  keys       1.5 (-0.1) |  80.1 (-0.2) |   0.4 (+0.0) |   5.9 (-0.1)
  guitar     3.1 (+0.0) |  78.1 (+0.0) |   0.1 (+0.0) |   5.1 (-0.1)
  hook       0.3 (+0.0) |  79.3 (-0.7) |   5.8 (-0.1) |  10.7 (-0.1)
  strings    1.7 (+0.0) |  91.0 (+0.1) |   0.0 (+0.0) |   3.3 (-0.1)
```

No number moves by a point (the scorecard's own threshold for a real change). Contacts between parts 83 → 78, offenders 9 → 7.

## Side effect to know

A changed bass, chord or guitar bar changes how many notes are played, and the engine's note decisions share one
dice stream with everything else (the known gap in `docs/HANDOFF.md`). So a few dice-made details of the hook (a
doubled note, an ornament) can fall differently between the two sides of an item, outside the bars that were changed.
It is the same re-dicing every flag A/B has; it is not the hook's own answer, which `EB_HOOK` switches alone.

## TODAY items (group EIGHT BARS, first in the queue; the phrase-end items stay behind them)

`eight-house-r1` and `eight-italo-r7` (the two grooves where Wim picked the OLD phrase ends in stage A: if the missing
variation is what he heard, these two should turn), `eight-live-busy`, `eight-italo-strings` (a quiet one: can it be
heard at all), `eight-hook-r7` (only the hook's answer differs). Both sides play the new phrase ends.

## Wim's ear

**Wim's ear, 2026-12-18 (blind, `docs/listening/today-2026-12-18-v1.925-eight-bars.txt`): a draw.** Eight bars won slightly on
`eight-house-r1`, the two bars over and over won slightly on `eight-italo-r7`, three were the same (`eight-live-busy`,
`eight-italo-strings`, `eight-hook-r7`: the hook's answer is not heard). Not rejected, so stage B stays on, the hook's answer too
(rule 2). Read: `r1` turned (old phrase ends in stage A, eight bars now), `r7` did not (he picks the more repeating side both times).
One note per bar is at the edge of what is heard: three of five items sound the same. The phrase-end items, rated again in the
same sitting, came out exactly as before.

## Not built

- Strings and percussion get no rhythm changes (the strings' cards are long notes; their loop is already 4 bars).
- The band hit as an owner of its own, the owner rotating from pass to pass (open since stage A).
- A real hook answer (new phrase shape in bars 5-8) is stage F.
