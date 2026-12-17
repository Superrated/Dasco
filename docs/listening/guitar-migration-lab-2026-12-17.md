# Guitar migration — lab proof (2026-12-17)

Branch `work/guitar-migration`, beta v1.904. Step 6 of the simplification: `src/js/50k-gtrpass.js`, flag `GTRPASS_OLD`.
All numbers from tools in this repo; lab seeds 1000 + 7919·i, i < 200. Nothing here is a listening result.

## 1. The guitar under the law, before (`node tools/lab/gtr_legal.mjs --n=200`, 22,529 guitar tones)

| class | tones | illegal at the attack | rings illegal after a legal attack |
|---|---|---|---|
| muted chops | 7,688 | 0 | 1 (a chop does not ring: the note log's fixed length) |
| ringing chords | 6,449 | 0 | **20** |
| single picked notes | 4,715 | 0 | 0 |
| single-note figures | 2,416 | 0 | 0 |
| flourish figures | 139 | 0 | 0 |
| band hit | 1,122 | 4 (+17 only in the turn window, +8 pushed) | 3 |

The dealt guitar was already clean at the attack. `gtrGuard` (v1.887) moved not one note in these 200 grooves:
`GTRGUARD_OLD` on and off give identical notes in 200/200.

The one fault: a ring struck on the last 8th or 16th of a bar rings over the bar line, and a tone of the old chord
that the new chord does not have rings on against it. 21 tones in 7 grooves: OFFBEAT RING 3, CHOP & RING,
ROLLING THREES, PUSH THE ONE, UPSTROKES. `gtrGuard` cannot see it: it judges a pitch once, at the attack.

## 2. What the pass does

| the stroke | what happens |
|---|---|
| a ring or held line note that turns wrong at a change | muted at that change |
| a tone illegal at its attack | steps a semitone onto a spelled tone, else the nearest legal tone within a tone |
| pushed (legal in the chord that arrives within two steps) | stays: an anticipation |
| muted chops | judged at the attack only |
| band hit, flourish, synergy answer, bass double, ghosts | untouched, old path |
| locked, MINE, a user's own event | untouched, old path |

## 3. After (same seeds)

- rings illegal after a legal attack: 20 → **0**. Illegal attacks: 0 → 0.
- Flag identity: with `GTRPASS_OLD` on, all 200 grooves equal the pre-change code note for note.
- 193/200 grooves note-identical; changed per part: guitar 7, keys 2, strings 2, hook 1, bass 0.
- Guitar held over a change (strict, pooled, `beforeafter.py`): 2.16% → 1.93%. Out-of-key, rubs, tritones: unchanged.

The keys, strings and hook change because they had been reacting to the ringing tone: with it muted they play
the notes they aimed for. Traced in lab groove 1141336 (bars 3 and 7): the ring hung an E flat into a D9 chord;
the hook pass landed a tone low to avoid it (C, now D), the keys dropped a chord tone (C, now kept) and the
strings sat a tone lower.

## 4. Frozen-groove scorecard

Unchanged, every column, every part (Chrome `scorecard.py run`). The pass changes none of the 20 frozen grooves
and none of Wim's four rated grooves, so **the scorecard cannot see this change**. The evidence is section 3.
`tools/lab/parity.py`: Node = Chrome 24/24, and 2/2 on the two new specimens.

## 5. TODAY

Two saved grooves frozen from lab deals (no frozen fixture shows the fault):
`gtr-pass-ring` (1077984: guitar only, into bars 2 and 6) and `gtr-pass-knock` (1141336: the ring, and the hook,
keys and strings in bars 3 and 7).

## 6. Not done

- The other way to fix it: voice a ring on the last 8th from the next chord, as a push. Not built; Wim's call.
- The band hit's guitar and the guitar's rubs against keys and hook are untouched (not legality faults of the line).
