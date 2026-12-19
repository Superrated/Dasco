# Lane: THE GLUE (2026-12-19)

## NEXT CHAT STARTS HERE

Pieces 1-3 are on beta v1.958, each behind its own flag, with 8 TODAY items on fresh grooves (group THE GLUE). **Next: Wim's
ear on those items, then THE LOCK PASS** (Wim 2026-12-19: "not changing cards but adapting cards"; see the bottom of this
file). Piece 4 (the hook's share) stays with the hook generator. The hook generator is on hold until the glue is done.

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/listening/records-through-dasco-2026-12-19.md`, `src/js/24b-talk.js`.
Gauges: `python3 tools/lab/glue.py DEAL.json [--vs OTHER.json]` (records: `../dascopriv/sections/sections8.json`) plus
`tools/lab/scoreboard.py`. Tests: `node tools/harness/run.mjs glue_`.

## What was missing (200 deals vs 217 records' 8-bar sections)

The band almost never sounded as one block: all pitched parts together on 2.5 % of the 16ths (records 29 %), two parts or
fewer on 56 % (38 %), 2.3 parts sounding at once (2.8). Keys sounded 31 % of the loop (59 %), the bass rested 39 % (26 %),
and 88 grooves of 200 had nothing held under the band. Shared pushes: 22 % (39 %).

## What is built (v1.958)

1. **A bed in every groove** (`47-groove.js` `bedStep`, `bedCov`, `BED`; `BED_OFF`). Keys step: at least two of the four
   chord cards hold (a held-chord rhythm or a pad); a missing one comes from the minted candidates or a fresh held card
   (only on sounds that can hold: no clav or squelch). Strings (ANSWER) step: when the picked keys hold nothing, every card
   on offer holds (HOLDS, THEN ANSWERS / WITH THE HOOK / COUNTERS THE HOOK, else the best holding library card); held keys
   leave the deal as it was. Stabs stay stabs: no card is ever stretched. A bed = notes of a quarter or longer covering
   half the four bars. Side effect: the short seats (lick, arp, brass, organ) now come up mostly when the keys hold.
2. **Shared pushes, owned by the talk map** (`24b-talk.js` `talkPushes`, `pushPat`; read in `shapePatPass`; `PUSH_OFF`).
   The lines into bar 2 (16th 15) and bar 3 (31) are pushed where two or more of bass / keys / guitar land them together:
   keys and guitar move their downbeat a 16th early and hold it into the bar (next chord, `gpush`). **The bass keeps beat
   one**: it joins only when it already plays that 16th. The first lab run moved the bass too: push_shared rose to 36 %,
   but bass-on-one fell from +0.18 to -0.97 sd, and pushing into bar 4 cost turn density. Never the phrase end (one owner,
   50a-phrase-own.js). The keys card's own PUSH knob is no longer dealt (`46a-cards.js`, dice still drawn). Groove only;
   song mode keeps its arranger.
3. **The bass holds longer** (`22-pattern-libraries.js` `bassHold`, `BASS_HOLD`; `BASSHOLD_OFF`). A dealt note before a gap
   of up to 1 16th (HOUSE 2) holds into the next note. Never across a bar line or the middle of a split bar, never an
   approach, ghost or dead note, never a written line, never HOUSE BOUNCE. 8th pumps follow ITALO AIR's rule in every world:
   a moving pulse is a dotted 16th, a repeat stays clipped (Wim's ear, v1.939).

## Numbers (same 200 seeds, `glue.py`, all three on vs v1.957; records in brackets)

| | before | glue | records |
|---|---|---|---|
| thin (two parts or fewer) | 56 % | 35 % | 38 % |
| parts sounding at once | 2.3 | 2.9 | 2.8 |
| keys sounding | 31 % | 55 % | 59 % |
| bass silent | 39 % | 31 % | 26 % (HOUSE 31 vs 20) |
| held (some part holds) | 59 % | 92 % | 77 % (overshoot: strings 69 vs 50) |
| grooves without a bed | 88 | 0 | |
| bar-line 16ths shared (lines 1-3) | 15 % | 43 % | |
| push_shared (all beat pushes) | 22 % | 25 % | 39 % |
| wall (every part at once) | 2.5 % | 4.8 % | 29 % |

Scoreboard mean distance: pooled 0.35 -> 0.31; LIVE 0.42 -> 0.38; BOOGIE 0.42 -> 0.40; ITALO 0.35 -> 0.34; HOUSE 0.46 ->
0.38. Furthest moves the wrong way: keys share and loop (-0.15 sd), LIVE hook-step measures (the strings bed changes
which hook cards fit), ITALO sounding (+0.50: now slightly over). The wall stays far: Dasco plays five pitched parts and
the hook sounds 33 % (records 53 %). That gap is the hook generator's (piece 4), not a stretch.

The overshoot in "held" comes from the strings rule (every strings card holds when the keys stab). If Wim's ear says too
much pad, the lever is: three of the four strings cards hold instead of four.

## TODAY items (fresh grooves dealt before the glue, f48..f56 in `48e-fresh-grooves-48.js`, plus f38)

- `glue-bed-f52-live`, `glue-bed-f53-italo`: the dealt strings card (a seat) against a holding card (answay swap).
- `glue-push-f49-live`, `glue-push-f50-italo`, `glue-push-f48-french`: PUSH_OFF per side, live.
- `glue-bass-f55-live`, `glue-bass-f38-italo`, `glue-bass-f51-french`: BASSHOLD_OFF per side, the bass rebuilt.
Every older seeded item deals and plays without the glue (tnSetup); tnResetAB turns all three on.

## THE LOCK PASS (next; Wim 2026-12-19)

Each new layer adapts the earlier ones: timing and lengths only (shared starts, holding into a push, stepping out of the
new part's way), never their pitches and never which card they are; audible as each layer lands. The push track already
works this way (bass/keys/guitar read one track). Prototype in the lab first: the same 200 seeds forward-only against the
lock pass, measured on lone / pile3 / push_shared / thin against the records; to TODAY only if the numbers move.
Open: whether the dealer's interlock term (RECORD FIT stage 3) folds into it.
