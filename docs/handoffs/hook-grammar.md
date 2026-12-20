# Lane: HOOK GRAMMAR (2026-12-20, Wim: "make it its own thing")

Read first: CLAUDE.md, docs/HANDOFF.md, this file, `tools/hookgram/README.md`. The sibling lane THE HOOK GENERATOR
(`docs/handoffs/hook-generator.md`, `tools/hookgen/`) owns the shape filler, the planning and the filters; this lane only
adds a second way to write the cards they judge. Nothing here changes what users are dealt.

## Why

After a look at open-source melody tools (2026-12-20), Wim picked two ideas to try as their own generator:
- **Impro-Visor** (Harvey Mudd, GPL v2): lick generation from a probabilistic grammar that draws the rhythm first and
  then each pitch by its tone category over the chord, with grammars learned from transcribed solos. Here: learned from
  the records' real hooks (`docs/corpus-hooks-unguessed-2026-12-19.md`) and sung melodies.
- **Turing Machine / Marbles** (lock and slip): a loop that repeats and lets a few notes slip. Here: a varied repeat
  copies its bar and, beat by beat, keeps it, re-draws its notes or re-draws its rhythm, in the records' own proportions.
Ideas only: no code from those projects (both GPL / CC BY-SA).

The hand-written generator (`tools/hookgen/gen.mjs`) builds each role from skeletons Claude wrote; the grammar draws
every choice from counts taken from the records. The question this lane answers: does a records-learned grammar
write hook shapes that sound more like a hook than the hand-written skeletons, once the shape filler writes the pitches?

## NEXT CHAT STARTS HERE

**State (2026-12-20, lab only, not on beta):** stage 1 (learn) and stage 2 (generate) built and measured; no TODAY items yet.
- `tools/hookgram/learn.py` reads Dascopriv `sections/sections8-roles.json` (trusted records: 35 with an instrumental hook,
  125 with a sung melody) and writes `tools/hookgram/grammar.json`: token counts only (4-bar forms, onset cells per beat,
  length class, degree over the chord per metric place, step to the next note, slip kind per beat). No pitch, no key,
  order-1 chains: no record's line can be read back out.
- `tools/hookgram/gen.mjs` writes cards in the library format (role RIFF for the hook family, MELODY / LINE for the voice
  family, `gen.type: 'GRAM'`), judged by `tools/hookgen/plan.mjs` + `filter.py` + `compare.py` unchanged.
- What the records taught, the run's numbers and the knobs: `tools/hookgram/README.md`. In short: hook forms are loops
  (`A ~A ~A ~A`, `A =A =A =A`, `A ~A =A ~A`), sung melodies mostly `A B C D`; a hook's varied repeat keeps the rhythm and
  changes the notes (kept 87, notes 115, rhythm 66 per beat).
- Filled survivors (300 per world): LIVE 27, ITALO 40, HOUSE 43 (batch 3 the same way: 101 / 45 / 65). The grammar matches
  the records' phrase shape for the sung family in every world and for the hook in LIVE and ITALO, and steps like the
  records (hook 24-54 %, sung 32-47 %); batch 3's LOOP still wins HOUSE's one long phrase; LIVE survives portability less.

**Open gaps:**
- LIVE portability: stepping through the 2nd and 6th costs trouble in some scales (27 of 300 survive). Try `--avlen=4`
  vs 2, or `--rep` 0.5 in LIVE only, and see which loses less record likeness.
- HOUSE hook phrase: 17 beats / 1.9 phrases against the records' one 31-beat phrase (7 records, the pool dominates).
  Try `--k=2` for french, or forms without rest bars for HOUSE's hook family.
- Phrases on beat one: LIVE hooks 47 % (records 21 %), others 0-18 % (records 7-31 %).

**Re-ranked 2026-12-20 with the weighted scale test** (beta v2.003 code, both generators in one ranking,
`out/ranked-weighted-*.json`, table in the README): grammar kept LIVE 74, ITALO 69, HOUSE 57 (batch 3 94 / 29 / 90); top 30
grammar / batch 3: LIVE 27 / 3, ITALO 26 / 4, HOUSE 10 / 20. The LIVE portability gap is closed by the corrected test.

**First ear test ON BETA v2.009 (2026-12-20):** six TODAY items, the best grammar card per family per world vs the
groove's own premade hook card, both through the shape filler (`fill: true`): `gram-f124-live-252` / `-219` (vs OPEN
WINDOW), `gram-f125-italo-099` / `-200` (vs LATE SUMMER), `gram-f132-french-070` / `-040` (vs ARCH MOTIF). Cards in beta's
`src/js/21c-hook-gram.js` (pushed into HOOK_GEN, never dealt). Waits for Wim's ear.

**Next steps (a fresh chat per stage, from this file):**
1. DONE (six items above). Was: shortlist `tools/hookgen/pick.py` with role caps from `out/ranked-weighted-*.json` (both families, both generators), listen-check none;
   then 6-8 TODAY items on fresh grooves (kind `hookgen`, SHAPEFILL on the grammar side), grammar card vs the dealt hook,
   with `TODAY_FRESH_USED` updated. That is the first ear test of the lane.
2. Close the gaps above only if Wim's ear says the grammar cards are worth it.
3. Only Wim's ear decides whether grammar cards join HOOK_LIB.

## Commands

    python3 tools/hookgram/learn.py ~/dascopriv/sections/sections8-roles.json --check > tools/hookgram/grammar.json
    for w in live italo french; do node tools/hookgram/gen.mjs --world=$w --n=300 > tools/hookgram/out/raw-$w.json; done
    for w in live italo french; do node tools/hookgen/plan.mjs --world=$w --cands=tools/hookgram/out/raw-$w.json --pre='SHAPEFILL_ON=true' > /tmp/gf-$w.jsonl; done
    for w in live italo french; do python3 tools/hookgen/filter.py $w /tmp/gf-$w.jsonl tools/hookgram/out/raw-$w.json > tools/hookgram/out/ranked-filled-$w.json; done
    for w in live italo french; do python3 tools/hookgen/compare.py $w tools/hookgram/out/raw-$w.json tools/hookgram/out/ranked-filled-$w.json; done

Planning takes ~5 min per world on two cores (16 contexts x 376 cards).
