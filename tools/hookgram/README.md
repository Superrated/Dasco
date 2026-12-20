# HOOK GRAMMAR (lab only)

Its own generator of hook cards, beside `tools/hookgen/` (Wim 2026-12-20: "make it its own thing"). Lane file:
`docs/handoffs/hook-grammar.md`. Impro-Visor's idea (a probabilistic grammar: rhythm first, then each pitch by its tone
category over the chord, learned from transcriptions) plus the Turing Machine / Marbles "lock and slip", learned from the
records' real hooks and sung melodies. Same card format as hookgen, so its planning and filters judge these cards
unchanged. Nothing here changes what users are dealt.

| file | what |
|---|---|
| `learn.py` | Dascopriv `sections/sections8-roles.json` (trusted records) -> `grammar.json`: counts of abstract tokens per world and pooled, two families (`hook` = instrumental hook lines, `vocal` = sung melodies, top line): 4-bar forms (`A ~A =A -`), onset cells per beat (order 1, given the cell before and the beat), length class per metric place, degree over the chord per place and length (key by Krumhansl, chords by `tools/lab/detail.py chords`), step to the next note given the step before (scale steps, clamped to +-4), slip kind per beat of a varied repeat (kept / notes / rhythm). No pitches, no keys, order-1: no record's line can be read back out. `--check` prints the forms, slips and the likeliest cell chain. |
| `grammar.json` | the counts (public: numbers only, like `tools/lab/bands_hook_real.json`) |
| `gen.mjs` | cards from the grammar: form -> cells per new bar -> lengths -> all pitches at once by forward filtering / backward sampling over (degree before, degree) states, P(step given step) x P(degree over chord given place)^`catw` as a ratio to its overall share, the shared landing rule, Dasco's avoid notes (`avlen`) and landing penalties (`landw`), repeated notes damped (`rep`); varied repeats copy their bar and slip beat by beat in the records' proportions. Each world smoothed toward the pool (`k`). |

    python3 tools/hookgram/learn.py ~/dascopriv/sections/sections8-roles.json --check > tools/hookgram/grammar.json
    for w in live italo french; do node tools/hookgram/gen.mjs --world=$w --n=300 > tools/hookgram/out/raw-$w.json; done
    # then tools/hookgen's planning (filled, the way a shape card plays), filters and comparison:
    for w in live italo french; do node tools/hookgen/plan.mjs --world=$w --cands=tools/hookgram/out/raw-$w.json --pre='SHAPEFILL_ON=true' > /tmp/gf-$w.jsonl
      python3 tools/hookgen/filter.py $w /tmp/gf-$w.jsonl tools/hookgram/out/raw-$w.json > tools/hookgram/out/ranked-filled-$w.json
      python3 tools/hookgen/compare.py $w tools/hookgram/out/raw-$w.json tools/hookgram/out/ranked-filled-$w.json; done

## What the records say (grammar.json, pooled)

- Records: 35 with a trusted instrumental hook (LIVE 12, ITALO 11, HOUSE 7, BOOGIE 5), 125 with a sung melody.
- Hook forms are loops: `A ~A ~A ~A` 9, `A =A =A =A` 8, `A ~A =A ~A` 6, `A B =A =B` 5, `A B =A C` 4, `A B C D` 4 (of 70 4-bar
  halves). Sung melodies: `A B C D` 61, `A B ~A C` 20, `A ~A ~A ~A` 18.
- A hook's varied repeat keeps the rhythm and changes the notes more than it changes the rhythm (per beat: kept 87, notes
  115, rhythm 66); beat 4 changes rhythm most (the turn). Marbles' "rhythm locked, notes free".
- Steps in the counts: hook 33 % (ITALO 19, LIVE 40, HOUSE 46), sung 39 %; repeated notes 26 % / 32 %.

## First run (2026-12-20, 300 cards per world, seed 1, filled: `plan.mjs --pre='SHAPEFILL_ON=true'`)

Batch 3 (`tools/hookgen/gen.mjs --seed=3`) planned the same way for a fair comparison. Survivors of the filters, then the
top 14 per family, played numbers (records in brackets, `tools/lab/bands_hook_real.json`):

| world | survive grammar / batch 3 | hook phrase beats / phrases / steps: grammar, batch 3 (records) | sung-family phrase beats / phrases / steps: grammar, batch 3 (records) |
|---|---|---|---|
| LIVE | 27 / 101 | 3.2 / 6.0 / 54 %, 2.6 / 6.0 / 33 % (3.4 / 4.5 / 44 %) | 6.9 / 3.9 / 47 %, 9.3 / 3.0 / 32 % (5.8 / 4.0 / 44 %) |
| ITALO | 40 / 45 | 3.3 / 3.5 / 24 %, 26.9 / 1.2 / 24 % (7.3 / 3.0 / 22 %) | 5.2 / 4.1 / 42 %, 11.2 / 2.2 / 38 % (5.9 / 4.0 / 33 %) |
| HOUSE | 43 / 65 | 17.2 / 1.9 / 44 %, 29.6 / 1.1 / 41 % (31.5 / 1.0 / 61 %) | 4.8 / 5.5 / 32 %, 11.0 / 2.1 / 28 % (8.0 / 3.0 / 41 %) |

Read: the grammar gets the records' phrase shape for the sung family in every world, and the hook's in LIVE and ITALO,
and steps like the records; the hand-written LOOP type still wins HOUSE's one long phrase. It survives the portability
gate less often in LIVE (stepping through the 2nd and 6th costs trouble in some scales). Enough survivors for a shortlist.

Built along the way (kept as knobs, measured): one note at a time had no look-ahead and repeated notes 45-65 %; a
clamped "+-4" step bin was counted once per leap size (leaps over-weighted); the joint sampler plus `rep` 0.35 brings the
written repeats to 11-28 % (records 19-26 %) and steps to 32-57 %. Before damping, the filled survivors were 53 / 68 / 56
with steps 12-26 %.

## Re-rank with the weighted scale test (2026-12-20, Wim: "re rank all")

Both generators' cards together (grammar seed 1 + batch 3 seed 3, 600 per world + the library), planned on beta v2.003's
code (the progression guard on) with `plan.mjs --weighted --pre='SHAPEFILL_ON=true'`: the portability contexts are only the
scales the world deals, 4 grooves each, the progression dealt for that scale, and `filter.py` weighs the mean by the
decided deal shares (LIVE ionian 35 / mixolydian 25 / dorian 20 / aeolian 20, ITALO aeolian 70 / dorian 15 / ionian 10 /
mixolydian 5, HOUSE aeolian 40 / dorian 30 / ionian 25 / mixolydian 5); the worst context is an outlier check only
(library p90). Output: `out/ranked-weighted-{live,italo,french}.json` (one ranking across both generators).

| world | kept (grammar / batch 3) | top 30 (grammar / batch 3) | grammar in the top 30: sung / hook family |
|---|---|---|---|
| LIVE | 74 / 94 (was 27 / 101) | 27 / 3 | 19 / 8 |
| ITALO | 69 / 29 (was 40 / 45) | 26 / 4 | 23 / 3 |
| HOUSE | 57 / 90 (was 43 / 65) | 10 / 20 | 8 / 2 |

Read: with the scales the app really deals, the grammar's LIVE cards stop failing (27 -> 74 kept) and the grammar takes
most of the top 30 in LIVE and ITALO, mostly sung-family lines; batch 3 still leads HOUSE (its LOOP type). The hook family
(riffs) of the grammar ranks lower than its sung family everywhere: the ranking rewards record-like phrase shape, where the
sung family is closest.
