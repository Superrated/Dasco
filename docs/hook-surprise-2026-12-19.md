# Hook surprise check (2026-12-19)

Wim: "a good hook is so difficult to write ... it's a math problem". Test: does an expectation model (IDyOM manner:
information content per note, interval x onset-gap viewpoints, long-term memory = the records' sung melodies and hook
tracks of 156 songs / 65k notes, short-term memory = the melody so far) separate the hooks Wim picked from the ones he
did not? Tools: `tools/lab/hook_pairs.mjs` (both sides of TODAY items, each item's own path), `tools/lab/hook_surprise.py`
(needs the private corpus; records' sections scored with their own song left out). Numbers only.

## The records vs Dasco (medians, 8-bar sections)

| | notes | surprise / note (bits) | style-unusual (LTM) | drop on the repeat | total information |
|---|---|---|---|---|---|
| records: real hooks (n=35) | 38 | 3.35 | 5.52 | 2.23 | 126 |
| records: sung melodies (n=125) | 35 | 4.75 | 5.12 | 0.88 | 159 |
| Dasco: rated sides (n=58) | 36 | 4.14 | 6.19 | 1.47 | 146 |

A real hook is more predictable per note than Dasco's, teaches itself faster (the second four bars far less surprising
than the first) and uses more of the style's usual moves.

## Wim's 20 decisive blind picks (hookgen, shape, rfhook items; winner minus loser)

No measure separates them: style-typical moves 12 / 8 (strong picks 4 / 1), less total information 14 / 6, surprise per
note 11 / 9, drop on the repeat 12 / 8. With 20 pairs none is better than chance, and the pairs also differ in density,
sound and rhythm. Verdict: a description of the records' hooks (a target band), not a ruler for picking hooks; do not gate
on it. Possible use: pre-sorting candidates for an ear audition toward the records' band.
