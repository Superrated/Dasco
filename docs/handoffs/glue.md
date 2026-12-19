# Lane: THE GLUE (2026-12-19)

## NEXT CHAT STARTS HERE

**THE GLUE IS CLOSED** (Wim 2026-12-19, after the v1.961 TODAY export, `docs/listening/today-2026-12-19-v1.961-glue-lock-hookgen.txt`):
"glue done, go to the hook". Every piece rated a draw by ear: bed (ITALO bed slight, LIVE same), pushes (LIVE push slight,
ITALO as dealt slight, HOUSE same), longer bass (ITALO and HOUSE as dealt slight, LIVE same), lock pass (HOUSE lock slight,
ITALO as dealt slight, LIVE same). Wim is "really unsure" per piece, so **all four stay as shipped on beta (on), undecided**;
flags and TODAY items stay, nothing deleted. Decide them later (by ear on new grooves, or when the hook work changes the
picture). His notes again point at the hook ("hook doesn't fit the genre", "both bad"): the ceiling is the hook. The only
across-the-board win in the export: the records-judged hook deal (`rfhook-*`, 3 slight wins, 1 same). Next lane: the hook
(master plan Phase 4b SHAPE CARDS, RECORD FIT hook judge), not this file.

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

## THE LOCK PASS (v1.960; Wim 2026-12-19: "not changing cards but adapting cards")

Each new layer adapts the layers dealt before it: timing and lengths only, never a pitch, never which card; audible as
each layer lands (in the walk a layer pulls only once it is on). `24b-talk.js` `lockPat` (`LOCK_PULL`, `LOCK_HOLD`,
`LOCKPASS_OFF`), read in `shapePatPass` before the push track; groove only, a locked or user-written part plays as written.

- **SHARED STARTS**: a note starting one 16th next to a later part's start (where the later part does not start on the
  note's own 16th) moves onto it. Who pulls whom: keys pull the bass; guitar and hook pull the keys; the hook pulls the
  guitar. The hook never moves (it has the floor), the strings pull nobody (the fitter already fits them). Never: a note on
  the beat, a bass note on a kick, across a bar line or a half bar, into or out of the last half beat of a bar (it leans
  into the next chord: bass approaches, the keys' step-14 push, the push track), anything in the last half of bar 4 (one
  phrase-end owner). A held note keeps its end, a short one its length; moving earlier trims the note before.
- **ENDS LOCK**: a keys or guitar note that stops one 16th before a later part's start, with nothing of its own there,
  holds to it.
- Prototype first: `tools/lab/lock.py` (on captured notes, rules switchable by env: SKIPNEW, SKIPOLD, SKIPPAIR, HOLDGAP,
  HOLDSKIP). Tried and dropped: OUT OF THE WAY (a held note ends where a later part starts within a fifth) halved the keys
  bed (55 -> 25 % sounding, records 59); the hook or guitar pulling the bass overshot (hook on bass 74 % vs 67).
- Side effect to know: the keys (and guitar) voice a chord thinner or fuller by its step and length, so a moved or held
  chord can carry one chord tone more or less (lockpass.test.mjs allows chord tones only).

Numbers (same 200 seeds, v1.958 -> v1.960; records in brackets): lone 46 -> 43 % (41), pile3 21 -> 24 (27), push_shared
25 -> 26 (39), guitar on bass 54 -> 56 (61), keys on guitar 56 -> 62 (65), comp on kick 34 -> 37 (37), keys sounding 55 ->
57 (59); every world moves the same way. Interlock distance (11 measures, `tools/lab/lockdist.py`) 0.140 -> 0.094
(the unconstrained prototype reached 0.075; the app's safety rules cost the rest). Scorecard vs v1.959: no clash number
worse (bass -0.3, guitar -0.6, hook -0.4).

TODAY: `lock-f40-live`, `lock-f56-italo`, `lock-f30-french` (kind `lockpass`, LOCKPASS_OFF per side, live). Every older
item plays without it (tnSetup), the hookgen items too; tnResetAB turns it on.
Open: whether the dealer's interlock term (RECORD FIT stage 3, `RFIT_LOCK_OFF`) is still needed with the pass on.
If Wim wants more: the prototype's free version (moves into the last half beat, the hook pulling the guitar onto beats
less) is the lever; push_shared is the measure still furthest off (26 vs 39).
