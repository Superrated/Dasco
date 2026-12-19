# Lane handoff: the chords layer, batch 2 (opened 2026-12-19 evening)

Read first: CLAUDE.md, `docs/HANDOFF.md` "Now", `docs/todo/chords-layer-todo.md`, `docs/packages/package-d-progression-chords.md`
("Batch 2 — Keys alignment", the stabs study numbers), `docs/engine-map.md` for stage D/E. Work on `beta` (or a
`work/chords-b2` branch, then beta); every sound change behind a flag, reset by `tnResetAB()`, with TODAY items on fresh
grooves in the same commit (CLAUDE.md rules).

**Wim's decision (2026-12-19, 18:55):** "1. 2. 3. 4 5 yes go ahead. Beware of processing power though. 6: park that for
the song mode." The seven gaps were the chords layer against chord parts on records:

1. **Single-note comping** (records ~36% of keys groups are 1-2 notes, Dasco ~3%; arp worlds 54-70% on records).
2. **Anchor the bar** (a chord on step 0 in ~62% of record bars, Dasco ~14%; quarter-grid 42% vs 24%; odd-16ths 25% vs 52%).
3. **Density** (records median ~4 keys groups a bar, Dasco 2).
4. **Two instruments together**: a quieter bed sound under the stabs (piano / Rhodes stabs over a string or organ pad,
   clav + Rhodes).
5. **Playing feel**: Rhodes bark (brighter, grittier when hit hard), piano sustain pedal (chords ringing into each other).
6. PARKED for song mode (`docs/todo/song-mode-todo.md`): the chords open up / thin out per section.
7. Not chosen: bigger harmony moves (Package D Batch 1c).

The 1-3 numbers are from the 2026-12-12 stabs study (50 grooves). Dasco has moved since (glue v1.958: keys sounding
31 -> 55 %; lock pass v1.960; keys above the guitar v1.951; eight bars v1.925): **re-measure before building.**

## Stages (one fresh chat per stage, Wim's usage rule)

**A. Step 0, measure (no sound change).** Package D's Batch 2 step 0, on today's tree: KEYS_LIB as written vs dealt card
patterns vs as played (Node lab, `tools/lab/deal.mjs` / `notes.mjs`, 200 fresh deals per world, same group classes as the
stabs study: group size, step-0 share, quarter-grid share, odd-16th share, groups/bar). Find where hits and the step-0
anchor are lost: library, deal, or the play path (suspects: lead avoidance, the talk map / ANSWER floor rules, the lock
pass, `bedStep`, phrase-end ownership). Write the finding with numbers here before any fix.

**B. Fixes for 1-3**, where stage A says (dealer / card content / play path), general rules per world, not per-card
curation. Flags e.g. `KONE_OFF` (single-note comping), `KANCHOR_OFF` (bar anchor), `KDENS_OFF`. Lab numbers before/after
per world, scorecard `ab` per flag, TODAY items: single-note comping in one arp world (ITALO) and one stab world (LIVE),
anchor + density in one item each.

**C. The bed (4).** A second, quieter chords voice under the stabs: held chord tones (a pad / organ / strings bed) on the
chords' own bus. **Processing power is the constraint (Wim):** reuse voices that exist and are idle where possible (the
v1.953 seats reused the strings' voices when they never sound together; check whether the answer/strings layer is busy),
cap the bed's voices (e.g. 3 notes, one held chord per chord change, no per-16th retriggers), measure with the headless
perf test (RICH line, everything playing) before/after and keep the cost under a stated budget (e.g. +5 % of the RICH
render time; report the number). Off by default per card first; TODAY item in two worlds.

**D. Playing feel (5).** Rhodes bark: velocity opens the voice's own drive / brightness (a per-note parameter, no new
node per note). Piano pedal: a held chord rings into the next instead of stopping at its gate (gate lengthened to the
next chord when the card's feel is legato; no extra voices beyond the polyphony cap). Same perf check. TODAY items.

## Stage A finding (2026-12-19, beta 357e8b5, no sound change)

Tool: `node tools/lab/keys_layers.mjs --world=W --n=200` + `python3 tools/lab/keys_layers.py out*.json`: 200 deals
per world, the keys at every layer of their path (written rhythm, GEN.keys, the card's knobs, the stored pattern
after `balance()`, `patFor` fit, what `PLAY.keys` reads through `shapePatPass`, the MT log), with a reason for every
read hit that stayed silent. Groups = one 16th step of the keys (the stabs study's 0.06-beat onset groups). Ablations
were run at `--n=60` with `--pre`, on LIVE and ITALO. The ruler is the 2026-12-12 stabs study: records 62 % step-0 bars,
41.7 % quarter grid, 25 % odd 16ths, 4 groups a bar, 36 % 1-2-note groups.

**Which kind of card gets picked matters most.** THE GLUE's bed rule (`bedStep`) puts 2 beds among the 4 keys cards in
97-100 % of deals. A user picking at random then gets a stab card in only 26-37 % of grooves:

| world | stab / held / pad picked | played: groups a bar median (mean) | step-0 bars | quarter | odd 16ths | 1-note / 1-2-note groups |
|---|---|---|---|---|---|---|
| LIVE | 53 / 113 / 34 | 2 (2.1) | 38 % | 36 % | 20 % | 0.2 / 21 % |
| ITALO | 70 / 60 / 70 | 2 (2.2) | 50 % | 43 % | 18 % | 0.2 / 23 % |
| HOUSE | 63 / 87 / 50 | 2 (1.9) | 46 % | 39 % | 21 % | 0.1 / 13 % |
| BOOGIE | 73 / 102 / 25 | 2 (2.2) | 39 % | 34 % | 23 % | 0.1 / 19 % |

Since the study (step 0 at 14 %), the beds have lifted the anchor to 38-50 %, but they keep density at a median of 2.

**Stab cards, layer by layer** (step-0 bars · mean groups a bar):

| world | library (stab sounds) | written (dealt) | stored (after balance) | sequencer reads | played |
|---|---|---|---|---|---|
| LIVE | 34 % · 3.8 | **8 %** · 4.0 | 8 % · **2.8** | 9 % · 2.7 | 7 % · 2.5 |
| ITALO | 34 % · 3.8 | 24 % · 3.9 | 24 % · **3.1** | 18 % · 2.9 | 18 % · 2.7 |
| HOUSE | 35 % · 3.8 | 30 % · 3.9 | 30 % · **2.7** | 25 % · 2.6 | 22 % · 2.4 |
| BOOGIE | 35 % · 3.8 | 20 % · 4.0 | 20 % · **2.7** | 16 % · 2.7 | 15 % · 2.5 |

Held cards (KEYS_HELD; the library starts 77 % of its bars on step 0): written 59-69 %, played 42-52 %. Pads: stored
100 %, played 71-80 %.

**Where the hits and the anchor get lost**

1. **The anchor is lost first in the deal, through the keys' fit score.** `fitScore0` takes 0.8 × the overlap of the
   keys' onsets with the bass's onsets (v1.460). The rewritten bass lands on beat one, so any rhythm that plays step 0
   scores lower. Turning the keys' fit score off took LIVE stab cards from 4 % to **38 %** step-0 (ITALO 23 → 29 %).
   With the RECORD FIT sync/lock terms off: no change. When the keys are dealt the hook isn't chosen yet, and the kick
   term skips step 0, so the bass term is the cause. That last step is inferred: the term wasn't switched off on its own.
2. **The glue's shared pushes take step 0 from held cards and pads.** `pushPat` moves the one to the "a" of beat 4
   before it. With `PUSH_OFF`: held cards 43 → 63 % (LIVE) and 46 → 57 % (ITALO), pads 75 → 100 % and 85 → 96 %;
   all classes played 38 → 53 % and 48 → 56 %.
3. **Density is lost in `balance()`**, the busyness rule (24-generators.js). With more than 4 busy parts, the keys keep only
   steps 0/4/8/12 and 6/14. The stab median falls from 4 to 2-3 groups a bar. With `BUSY_AT.keys=999`, stab cards play a
   mean of 3.5 (LIVE) and 3.4 (ITALO) groups a bar instead of 2.6, and all classes 2.4 / 2.5 instead of 2.0.
4. **The library writes the anchor too rarely.** Its stab rhythms play step 0 in 34 % of bars, the quarter grid at 21 %
   and the offbeat 8th at 50 %. 17 of 18 Rhodes rhythms are ≥ 60 % off the quarter. 92-100 % of dealt stab cards play
   ≥ 55 % off the quarter, so the v1.477 rule that forces off-beat cards has nothing left to change (`keysDealOff`
   off: no change). Density as written (median 4) already matches the records.
5. **The suspect, lead avoidance, is real but small.** The room for the hook (`s%4==3` and odd 16ths while the hook
   plays) silences 7-10 % of the stab hits the sequencer reads, almost never step 0. "Step 0 already pushed" accounts
   for 1-2 % of held hits. The talk map, phrase-end owner and eight bars (`PHRASE_OWN_OLD`, `EIGHT_OLD`) change nothing.
   **The lock pass helps:** it moves stab hits onto the quarter grid (with it off: quarter 30 → 19 %, odd 16ths
   24 → 37 %, LIVE stab step 0 6 → 1 %).
6. **Single notes are never written.** 1-note groups make up 0.1-0.3 % at every layer: no library figure, generator or voicing
   writes one. This is a gap in what exists, not a loss along the path. The 2-note groups (13-23 %) come from the
   voicing funnel (`underHook`, the cap), not from comping. Single notes need new content in stage B.

**What follows for stage B** (to decide there; general rules per world):
- Anchor (`KANCHOR_OFF`): in the keys' fit score, drop the penalty for sharing step 0 with the bass (records land the keys
  with the bass on the one; RECORD FIT's interlock says the same). Let the glue's pushes leave step 0 to the part that
  anchors the bar (a held keys card or a pad) instead of pushing every part. The pushes are a shipped-but-undecided
  glue piece, so this goes behind a flag. Optionally lean the stab deal toward library rhythms that play step 0.
- Density (`KDENS_OFF`): `balance()` stops thinning dealt keys below about 4 groups a bar; perc or the hook take the
  cut instead. The bed share is a separate question: measured as comping, a bed counts 1-2 groups a bar by design. So
  judge density on stab cards against the records' 4, or deal 1 bed in 4 rather than 2. This one needs Wim (it changes
  a glue rule).
- Single notes (`KONE_OFF`): new grammar. In the arp worlds (ITALO), a stab card plays the top voice alone on the
  in-between 16ths. In the stab worlds (LIVE), a few one-note figures go in among the rhythms.

## State

- 2026-12-19: lane opened, nothing built.
- 2026-12-19 evening: **stage A done** (finding above, tool `tools/lab/keys_layers.mjs` / `.py`).
- **Wim's decision (2026-12-19, 19:21), "yes as you say":** stage B builds all four, each behind its own flag with TODAY items:
  1. **Beds per world:** 1 bed among the 4 keys cards in LIVE, BOOGIE and HOUSE. ITALO keeps 2, because string-synth
     pads are part of its genre. The PHILLY pack also keeps 2: its strings play lines, never blocks of held chords, so
     the bed has to come from the keys. When stab keys are picked, the strings step's holding cards stay the bed
     (`bedStep`). Reasons: one part per role (the pad is the keys OR the strings), and some part holds on 92 % of the
     16ths against 59 % on records (the glue overshoot).
  2. **Anchor:** the keys' fit score stops penalising a chord that lands with the bass on step 0. The glue pushes leave
     step 0 to at least one part, the one that anchors the bar.
  3. **Density:** `balance()` stops thinning dealt keys below about 4 groups a bar.
  4. **Single notes:** ITALO stab cards play the top voice alone on the 16ths between chords. LIVE gets a few one-note
     figures.
  Next: stage B in a fresh chat.
- 2026-12-19 evening: **stage B built, beta v1.975** (below). Next: Wim's ear on the four TODAY items, then stage C (the bed sound) in a
  fresh chat.

## Stage B (beta v1.975, 2026-12-19): what was built

Four flags, all on, all reset by `tnResetAB()`:

| flag (= old path) | where | what |
|---|---|---|
| `KBED_OLD` | `47-groove.js` `bedKeysN()` in `bedStep` | 1 bed among the 4 keys cards in LIVE / BOOGIE / HOUSE; 2 in ITALO (with its cosmic pack) and the PHILLY pack |
| `KANCHOR_OFF` | `47-groove.js` `fitScore0` (keys); `24b-talk.js` `pushMovable` / `keysAnchors()` | a stab rhythm's chord on step 0 with the bass is no longer a clash (shared starts off the one still count; held cards and pads keep the old term, or the anchor dealt more beds: HOUSE held 87 -> 108 of 200); a held keys card / pad keeps its one out of the glue's pushes (joins only where it already plays) |
| `KDENS_OFF` | `24-generators.js` `keysBusy` / `keysThin` in `balance()` | the keys count as busy only above 4 hits a bar; a thinned part keeps 0/4/8/12 + 6/14 and then the rest back in order up to 4 a bar |
| `KONE_OFF` | `24-generators.js` `keysOneNotes` (in `GEN.keys`), `42-voices.js` `keysNote`, `50-sequencer.js` | `e.one` plays the chord's top voice after the funnel. ITALO / cosmic: on empty 8th-grid steps between two chords of a bar, up to 2 a bar (`e.fill`: rests where the hook plays a note, ignored by the hook's dodge and by `keysBusy`, dropped first by `keysThin`). LIVE: half the stab cards (player seed) play every 2nd off-8th hit of a bar as a single note |

**Lab, 200 deals a world, all four on vs all four old** (`keys_layers.mjs`; stab cards played: step-0 bars · groups a bar median (mean) ·
1-note groups; then all classes step-0 bars · mean groups a bar; then stab cards picked of 200):

| world | stab step 0 | stab groups | stab 1-note | all step 0 | all groups | stab picked | keys pitches a bar |
|---|---|---|---|---|---|---|---|
| LIVE | 7 -> 19 % | 2 (2.5) -> 4 (3.4) | 0.3 -> 9.8 % | 38 -> 49 % | 2.1 -> 2.5 | 53 -> 66 | 6.5 -> 7.7 |
| ITALO | 18 -> 25 % | 3 (2.7) -> 4 (3.7) | 0.3 -> 20.6 % (1-2 notes 44 %) | 50 -> 62 % | 2.2 -> 2.6 | 70 -> 67 | 6.7 -> 7.1 |
| HOUSE | 22 -> 34 % | 2 (2.4) -> 3 (3.2) | 0.2 -> 0.1 % | 46 -> 53 % | 1.9 -> 2.6 | 63 -> 81 | 6.3 -> 8.5 |
| BOOGIE | 15 -> 29 % | 2 (2.5) -> 4 (3.4) | 0 -> 0 % | 39 -> 46 % | 2.2 -> 2.9 | 73 -> 100 | 7.0 -> 9.0 |

Beds offered among the 4: LIVE 2 in 199 deals -> 1 in 118 / 2 in 81 (PHILLY is a third of LIVE deals); HOUSE 1 in 181; BOOGIE 1 in
194; ITALO 2 in 197. Records: step 0 62 %, 4 groups a bar, 36 % 1-2-note groups. Still short: the stab step-0 share (19-34 %) is
capped by the library (its stab rhythms play step 0 in 34 % of bars); leaning the stab deal toward step-0 rhythms was not chosen.

**Scorecard** (20 frozen fixtures): `ab` per flag all within 0.4 points: the fixtures are v1.857 saved grooves with no world and
stored keys patterns, so the deal-time and regen-time pieces are inert there. Rebuilt keys (`keysRebuild` after load) with the world
forced: KONE ITALO keys chord tone on beat +1.3, clash -0.5; LIVE all within 0.5; KDENS within 0.8 (guitar clash +0.8).

**Processing power:** no new voices or nodes. Keys note-ons rise 6-35 % (the table's last column), single notes play one pitch.

**TODAY** (group THE CHORDS): `kone-f71-italo`, `kone-f19-live`, `kdens-f63-french` (fresh grooves, the keys rebuilt from their card
per side: `keysRebuild`), `kanchor-italo` (a seeded deal, TN_TRANS: side B takes only the keys from its own deal; seed 10, pack
sunset, wurli both sides, around the one vs on the one). BEDS PER WORLD has no item: it changes the odds of what is offered, and the
test deal plays the first card, which the bed rule never replaces.
