# Lane handoff: the chords layer, batch 2 (opened 2026-12-19 evening)

Read first: CLAUDE.md, `docs/HANDOFF.md` "Now", `docs/todo/chords-layer-todo.md`, `docs/archive/packages/package-d-progression-chords.md`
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

**C2. HOUSE harmony (Wim 2026-12-19 21:51: "Before" stage D).** Wim's checklist (house chord shapes, progressions, habits)
against the code (checked 2026-12-19, beta v1.977); build in this order, each behind a flag with TODAY items on fresh grooves:
1. **The HOUSE colour palette** (his Dec 17 decision "HOUSE m7/m9 stabs", never built): `00c-harmony.js` `HARM.worlds` leaves
   'french' out, so HOUSE keeps the old `wcol` weights in `46a-cards.js` (~line 997: nine 0.42, quartal 0.18, sus 0.14,
   seven 0.12, six 0.05, spread 0.06). Wanted: m7 / maj7 stabs, 9ths as "sauce" on some chords, a triad mixed in ("strip the
   7th off one chord if the stack gets syrupy"). Add 'french' (and 'ny'?) to `HARM` with its own `col` row.
2. **Soften the dominant in HOUSE**: `HARM.dom` per world (`harmDom` / `domSoften`); in aeolian the bVII is still a full
   dominant 9th in HOUSE; his list plays a plain triad there (Am7 - G - Fmaj7 - G). Likely 'six' (= no 7th) for HOUSE.
3. **Progression cards for HOUSE** (`VIBES` in 46a-cards.js; the HOUSE world's `vibes` list in 46-cards-data.js ~line 603,
   CH 0..5 = i, III, iv, v, VI, VII in aeolian):
   - i7-VI-III-VII = MIDNIGHT DRIVE [0,4,1,5]: exists, dealt in ITALO only: add to HOUSE.
   - i7-VII-VI-VII = MIDNIGHT RUN [0,5,4,5]: exists, in no world's list: add to HOUSE.
   - ii7-V7-Imaj7(-Imaj7), relative major = iv-VII-III-III [2,5,1,1]: missing (TWO-FIVE [11,10,0,0] is the major-key
     shape, LIVE/BOOGIE). Append a card.
   - VI-v7-i7 [4,3,0,0]: missing. Append a card.
   Cards are appended, never renumbered. Check `vibePick`'s guards (chordOutside, the minor-7 weighting) still deal them.
4. Already fine, no work: voice leading (`vlead`; but stage D's top line / open voicing skip HOUSE, `SPREAD.worlds`), short
   stab tails (gate band), the sound swap (HOUSE PIANO, M1 piano, organs, pads, EPs).
Measure: `chordlook.py` / `harmlook.py` on lab deals per world (7ths share, tritones), scorecard `ab` per flag.

**D. Playing feel (5).** Rhodes bark: velocity opens the voice's own drive / brightness (a per-note parameter, no new
node per note). Piano pedal: a held chord rings into the next instead of stopping at its gate (gate lengthened to the
next chord when the card's feel is legato; no extra voices beyond the polyphony cap). Same perf check. TODAY items.

**D, extended with keys effects (Wim 2026-12-20 02:29: rated the chords layer 6/10; "Combine 1 2 if not covered by grit
already; 3 4 and 5 these with stage d").** Checked: GRIT is the mixer screen's master bit-crusher (`S.grit`, `setGrit`), not a
warm drive, and `rhodesChord` already scales a little bark with velocity; so 1+2 are not covered. Build in stage D:
- **AMP (1+2 in one knob):** the Suitcase-Rhodes amp, on the keys' MIX tab: turning it up adds a tempo-synced stereo tremolo
  (autopan, 8ths or quarters by tempo) and a soft tube-style drive (one waveshaper on the keys channel; the bass/tape drive
  curves exist). Defaults per sound: Rhodes / Wurli / EPs on, piano a little drive and no trem, organs keep their rotating
  speaker (no AMP trem), pads off.
- **ECHO (3):** a tempo-synced, low-passed, low-level delay on the keys bus (dotted 8th or 8th), so stabs trail into the
  gaps; house piano and French-touch stabs default on, others low.
- **House piano compression (4):** a pumpy, bright compressor on the HOUSE PIANO / M1 piano sound (a DynamicsCompressor on the
  keys channel, set per sound), on top of PUMP.
- **Phaser in tempo (5):** the existing keys phaser (`M.keysPh`, 45-sounds.js) sweeps once per bar (or 2 bars) instead of
  its fixed 0.42 Hz.
Each behind its own flag with a blind TODAY item on fresh grooves; perf on the RICH line per effect (budget +5 % total);
the TWEAK knob slots must fit the phone (no scrolling): AMP and ECHO take MIX-tab slots, 4 and 5 are per-sound settings.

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
- 2026-12-19 evening: **stage C built, beta v1.976** (the bed sound, below), off by default. Next: Wim's ear on the six TODAY items
  (B and C), then stage D (playing feel) in a fresh chat.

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

## Stage C (beta v1.976, 2026-12-19): the bed sound

`src/js/50l-keys-bed.js`, flag `KBEDSND` (false = as before; **off by default**: Wim's ear decides first), reset by `tnResetAB()`.
`kbedStep(x)` is called from `PLAY.keys` every step the keys play.

- **When:** the keys card is a stab card (its stored pattern holds under `BED.T`, `bedCov`) on a stab sound (not pad / strings /
  choir), and no strings card holds (one part per role, stage B). Not in the LIGHT prototype engine. A card can refuse it with
  `spec.bed === 0`. In the saved and fresh grooves (86) it plays in 34: LIVE 13 of 27, ITALO 13 of 27, HOUSE 8 of 25.
- **What:** the chord's triad (its first three tones as `applyScale` built them, so a softened dominant gives 1-3-5 or 1-4-5), 3 notes
  between F3 and E4 (under the stabs, which sit above C4 since KEYS UP; over the bass). A triad tone a semitone or a major 7th from a
  colour tone the band plays on that chord (the root under a maj7, the minor 3rd under a 9th) steps aside: another band tone that
  rubs with nothing takes its place, else the bed holds 2 notes (21 % of bed chords). The colour stays with the stabs.
- **The voices (processing power):** the worklet's string machine (`ev:'str'`, bus 0 = the chords' own output and ensemble),
  registration 0.1 (the 8' footage only: one oscillator per voice instead of three at 0.25), gain 0.32 (about -10 dB under a pad
  chord), attack 0.3 s, release 0.55 s. ONE bow of 3 voices from the pool of 10; at a chord change the same voices glide to the
  nearest tone (`strMv`, 0.08 s), at every bar line their hold is extended (`strMv` with `len`); the hold always ends 2 16ths past
  the bar, so a bed left behind dies within a bar. The worklet steals a bed voice (sid `kb..`) last (`strOn`, mi-worklet.js). Stop,
  the song path's panic and `dropMI` clear the bed; a new audio clock (offline render) bows a new one.
- **The note log:** the bed goes into MT (export, lab) but not into SOUNDING (`MT_NOSND`, 00-core.js), so no other part's play-time
  guard steps around it. A first try with 3rd-5th-7th in SOUNDING made the guitar drop or move notes in 25 of 86 grooves; now
  `notes.mjs` (86 grooves, bed on vs off) shows only keys notes changing. Calling the feel offset `x.f()` or a play-time view
  `x.pat()` from the bed also moved other parts (they draw dice); the bed uses `x.t + x.sw` and the stored patterns.

**Processing power** (Chrome, offline RICH renders of 8 bars, `perfRender`, the audio thread's ms per second of music, 10 runs each,
alternating; a 2-core headless machine, so read the medians):

| groove | bed off: best / median | bed on: best / median | change |
|---|---|---|---|
| f13 (LIVE, Rhodes stabs) | 379.1 / 388.1 | 392.1 / 401.5 | +3.4 % / +3.4 % |
| f68 (ITALO) | 503.1 / 507.8 | 504.6 / 521.5 | +0.3 % / +2.7 % |

Inside the budget (+5 %). With registration 0.25 (all three footages) f13 measured +6.7-8.1 % in 6 runs: over the budget, so the bed
plays the single footage. The planner's cost is two cached pattern looks a step.

**Scorecard** (`ab 'KBEDSND=true'`, 20 frozen fixtures, bed on vs off): keys chord tone on beat +2.4; clash (overlaps a semitone,
major 7th or minor 9th away) keys +0.8, guitar +0.7, hook +1.9, bass +2.4, strings +0.2; out-of-key and rub unchanged. A held chord
overlaps every passing and approach note: the clash rise is what any held part brings (before the rub rule above, guitar +3.8).

**TODAY** (group THE CHORDS, kind `kbedsnd`, a live flip): `kbed-f13-live`, `kbed-f68-italo` (fresh f13, f68: the two free grooves
where the bed plays). Test: `node tools/harness/run.mjs chords_c` (only keys notes added, held, F3-E4, chord tones, reset).

Open for after Wim's ear: the bed's level and register by ear; a second bed colour (organ: the same voices at another registration,
or the Plaits keys voices) per world; whether the bed should also play under a held-strings LINE card (today it only checks holding).

## Stage C v2 (beta v1.977, 2026-12-19)

Wim on v1 (`docs/listening/chat-2026-12-19-v1.976-keys-bed.md`): "they all overdid it", "maybe the length was too much as
well". v2: a short soft swell, not a held bed: `KBED.n` 2 notes (the triad's upper two; the bass has the root), `KBED.gain`
0.13 (about 8 dB under v1's 0.32), `KBED.hold` 6 16ths with attack 0.12 s and release 0.45 s, where a chord starts and on each
bar line. One bow per chord or bar, no glides. Lab: still plays in the same 34 of 86 saved grooves, still only keys notes change.
Perf not re-measured: fewer voices (2 vs 3) for less time than v1, which measured +0.3-3.4 %.

**Found while picking grooves:** 15 new fresh grooves (dealt on today's tree, not kept) gave the pad nowhere to play. With stab
keys picked, the glue's bed rule makes every strings card on offer a holding one, and the keys pad stays out of a holding
strings card's way. So in a new deal the strings are the bed under stabs; the keys pad only plays when the user swaps the
strings card for one that doesn't hold. The v2 items reuse f13 and f68 (the only fresh grooves where it plays), not fresh ones.
If Wim likes the swell: decide whether the strings step should still be forced to hold under stab keys (one part per role).

Next (Wim 2026-12-19 21:51): **stage C2, HOUSE harmony** (spec above, under Stages), before stage D. Fresh chat.

## Stage C2 step 3, house progressions (beta v1.982, 2026-12-19, Wim: "Onto progressions")

`46a-cards.js`: two cards appended, dealt only in HOUSE (`house: 1`): TWO-FIVE HOME iv-VII-III-III (the relative major's
ii-V-I, last chord held) and DEEP DESCENT VI-v-i-i. `PROGH` adds them plus MIDNIGHT DRIVE (i-VI-III-VII, ITALO's) and MIDNIGHT
RUN (i-VII-VI-VII, in no list) to the HOUSE world's list when `S.world === 'french'`; `PROGH_OFF` = as before (the house cards
weigh 0 everywhere then). The records' shape shares (`progTargets`) still rule.
vibePick, 3000 draws, HOUSE, as before -> now (share of deals): the four together paris 1.9 -> 21.3 % (aeolian), garage
1.6 -> 14.7 %, jack 1.5 -> 18.6 %, plateau 0.7 -> 16.2 %; they mostly take from FRENCH FILTER and PEDAL DEEP (the 3-chord
peers). ONE-CHORD TRANCE keeps its share. Other worlds: unchanged (the house cards weigh 0 there).
TODAY (group HOUSE CHORDS, kind `progh`, live: `tnProgh` swaps the slots and the keys card's chords): `progh-f54-french`
(TWO-FIVE HOME), `progh-f60-french` (DEEP DESCENT), `progh-f66-french` (MIDNIGHT RUN). Test: harness `chords_c2`.

## Stage C2 steps 1-2, HOUSE colours and the softened dominant (beta v1.983, 2026-12-19, Wim: "Continue here")

`00c-harmony.js`: HOUSE ('french') joins the `col` and `dom` switches (`HARM.house`), not `root` (rootless deep-house voicings
stay). Palette: seven 0.40 (m7 / maj7), nine 0.25, triad 0.14, quartal 0.11, sus 0.05, spread 0.05. Dominant: 'six'.
`HARM_HOUSE_OFF` = HOUSE as before.
Lab (deal.mjs 200 deals, seed0 20000, 53 HOUSE grooves; before = HARM_HOUSE_OFF + PROGH_OFF, after = both on; chordlook.py):

| HOUSE | before | after |
|---|---|---|
| colour dealt | nine 51, quartal 15, sus 11, seven 8, six 8, thirteen 8 % | seven 30, nine 23, triad 23, quartal 15, sus 4, spread 4, six 2 % |
| cross-part tritones (grooves over 3 %) | 2.5 % (40 %) | 1.0 % (6 %) |
| steps under a dominant 7th | 20 % | 0 % |
| keys notes on the 7th / 9th | 26 / 11 % | 19 / 5 % |
| semitone rubs | 2.1 % | 2.3 % |

Scorecard: the 20 frozen fixtures carry no Sound World, so it cannot move (HARM_ANYWORLD is lab only).
TODAY (kind `hharm`, live: `harmHouseSide`): `hharm-col-f78-french` (m7/maj7 vs the old rootless 9ths, colour only),
`hharm-dom-f75-french` (TWO-FIVE HOME's VII with / without its 7th). Fresh f72..f80 appended (`48e-fresh-grooves-72.js`).
Stage C2 is built; next: Wim's ear, then stage D (Rhodes bark, piano pedal).

## Stage D (beta v1.985, 2026-12-20): the keys' feel and effects

`src/js/50m-keys-fx.js`, six flags (true / OFF = as before), all on, reset by `tnResetAB()`. Hooks: `40-audio.js` keys channel
strip (`kfxDrive` after the band dynamics, `kfxComp` after the keys EQ, `kfxPhase` before the pan, `kfxPan` on the pan,
`kfxEcho` off the post-fader into the pump), `45-sounds.js` applySounds (`kfxApply`), `50-sequencer.js` barStart (`kfxBar`)
and PLAY.keys (`pedalLen`), `42-voices.js` rhodesChord (`rhodesBark`).

| flag | what | where you meet it |
|---|---|---|
| `KAMP_OFF` | AMP: a soft valve drive (one waveshaper, no oversampling since v1.991) + a stereo tremolo in 8ths (quarters above 140 BPM) on the channel's panner, restarted on the bar. Defaults: Rhodes 0.5, Wurli / DX / PHASER E.PIANO 0.4, pianos 0.25-0.3 drive only, clavs 0, organs / pads not touched. The Rhodes' fixed 3.2 Hz autopan steps aside while AMP plays a Rhodes. Level-matched on keys-solo renders (within ~0.5 dB). | knob AMP on the chords' PATTERN page, in TREMOLO's slot, for EPs and pianos |
| `KECHO_OFF` | ECHO: a dotted-8th send (HP 450, LP 2.6 k, feedback 0.3, a touch left), unplugged at 0. Default 0.35 in HOUSE and on the pianos, 0.12 elsewhere. | knob ECHO on the chords' MIX page (TONE, PUMP, ECHO, SPACE) |
| `KCOMP_OFF` | HOUSE PIANO / M1 PIANO through a fast compressor (-28 dB, 5:1, 4 ms / 120 ms) and +2.5 dB shelf at 4.8 k, level-matched; unplugged for every other sound. | per sound, no knob |
| `KPHASE_OLD` | the phaser in the keys channel (4 k-rate allpasses), per-sound depths (strings .75, pad .4, rhodes .3, wurli .25, PHASER E.PIANO 1, DIRTY CLAV .2), one sweep per 2 bars from the bar line; the MOVE page's PHASER knob one per bar. | per sound; PHASER knob |
| `KBARK_OLD` | Rhodes FM index 1.4 + 1.3 v -> 0.9 + 2.3 v^1.6 (v = vel / 0.07, 0.4-1.7), bell ping v^2. | velocity |
| `KPEDAL_OFF` | a held (non-stab) piano chord rings to the chord change (split or bar line). | HOUSE PIANO / M1 PIANO held cards |

**Found while building:** (1) `M.keysPh` sat on the page voices' ensemble path only; the worklet keys, the Rhodes bus and the
string machine never passed it, so on RICH the per-sound phaser was silent (PHASER E.PIANO had none). With stage D on, the old
one is muted and the channel phaser carries its depths. (2) `keysMove` built the MOVE page's LFOs and never started them:
PHASER, TREMOLO and WAH stood still. TREMOLO and WAH are started now (a plain fix, no flag: a saved groove with those knobs up
now moves); PHASER's sweep starts in tempo with `KPHASE_OLD` off.

**Renders** (Chrome, RICH offline, keys solo, 4 bars; run-to-run noise ±0.3 dB, the worklet's phases differ per render):
AMP on vs off f97 Rhodes +0.2 dB, f80 Wurli +0.6, f74 piano +0.35, f70 M1 +0.4 (side channel up ~5 dB on the Rhodes: the trem);
compression f74 +0.2; echo f72 +0.1 (it lives in the gaps). **Perf** (RICH, 8 bars, all six on vs all off, 12 alternating runs
each): best-of f97 349 -> 356 ms/s (+1.8 %), f74 357 -> 364 (+1.8 %); medians inside the noise (-5 to +3 %). Under the +5 % budget.
Nothing is built on the LIGHT engine except the drive (no oversampling there).

**Scorecard** vs origin/beta: all +0.0 (sound only; the pedal lengthens notes but the frozen fixtures carry no held piano cards).
**Knobs:** checked at 384x748, 360x640, 384x700 for Rhodes, piano, pad and clav: every page one row, no scroll.

**TODAY** (group THE CHORDS, kind `keysfx`, live flips, `x.fx`; `x.ks` plays the keys on the sound the effect is for, both sides):
`kfx-amp-f97-live` (Rhodes), `kfx-bark-f80-italo` (Rhodes on f80), `kfx-comp-f74-italo` (HOUSE PIANO on f74), `kfx-pedal-f70-live`
(M1 PIANO, held), `kfx-echo-f72-french` (HOUSE PIANO on f72), `kfx-phase-f77-italo` (JUNO PAD). Fresh batch f81..f104 appended
(`48e-fresh-grooves-81.js`; f81..f89 came out as the same deals as f72..f80, the dealer repeats with these seeds: use f90 on).

**KEYS SPACE (beta v1.987, Wim: "How about reverb?" -> "1 and 2"):** no second reverb (the shared one is among the heaviest
nodes). `KSPACE_OFF` (= one 0.4 for every keys sound, no wait): (1) the keys' SPACE default per sound (`KSPACE_DEF`: pianos 0.25,
clavs / SQUELCH 0.2, brass 0.3, DEEP STAB 0.25, POLY 0.35, Rhodes / DX / PHASER E.PIANO 0.4, Wurli / organ 0.35, MEAN ORGAN 0.3,
vibes 0.45, 8-BIT STRINGS 0.5, pad / string machine 0.55, choir 0.6; a SPACE set by hand wins; the knob's double-tap reset follows);
(2) the keys' reverb send waits a 32nd (35-60 ms, 60 at 116-124 BPM) before the plate (`kspacePreNode`, one DelayNode). Renders,
keys solo: f94 clav send 0.4 -> 0.2, f102 string machine 0.4 -> 0.55 (+1.2 dB: the extra reverb), f97 Rhodes unchanged.
TODAY `kfx-space-f94-live`, `kfx-space-f102-french` (fresh f94, f102).

**PLAYED, NOT SEQUENCED (beta v1.991, Wim: "Other things we are missing? Suggest 5" -> "1.2.3. 4."):** `kPlay` in
`50m-keys-fx.js` wraps the piano, M1, Rhodes, the KEYFN sounds and the Plaits keys.
- `KROLL_OFF` ROLLED CHORDS: piano, M1, Rhodes, Wurli, DX, PHASER E.PIANO, clav, DIRTY CLAV, vibes: notes low to high, 3.5 ms
  apart on a stab, 11 ms on a held chord, wider when soft, 40 ms cap per chord. Fixed numbers (no dice drawn).
- `KVEL_OFF` VELOCITY LAYERS: HOUSE PIANO and M1 PIANO cache three layers per note (soft: upper partials down to -45 %,
  shorter; hard: up to +60 %, longer), picked at vel/0.07 < 0.85 / > 1.15.
- `KWIDE_OFF` STEREO BY REGISTER: piano, M1, Rhodes, one panner per note, pan = (note - 62) / 18 x 0.45, +0.9 dB make-up.
- `KREL_OFF` RELEASE NOISES: piano damper (300 Hz), Rhodes / Wurli / DX knock (1.2-1.5 kHz), clav mute (2.5 kHz), one per
  chord where it lets go.
Renders, keys solo, on vs off: roll -0.1 dB, layers -0.1, spread +0.0 after the make-up (the side channel +0.8 dB), release +0.0
(the click lives in the side channel, +0.7). TODAY `kfx-roll-f101-italo` (Rhodes), `kfx-vel-f98-italo` (HOUSE PIANO),
`kfx-wide-f100-live` (HOUSE PIANO), `kfx-rel-f96-french` (clav). Fresh f101, f98, f100, f96.
**Perf, whole stage D** (Chrome RICH offline, f97 Rhodes, 8 bars, the audio thread's ms per second of music for the WHOLE
groove): first build of this batch +9 % median (451 vs 414). Profiled per piece (4 rounds each): one panner per ringing note for
the register spread ~4 %, AMP's 2x-oversampled drive ~3 %, phaser / echo / roll / release ~1 % each. Trimmed: seven shared
register panners per destination (`kwideBus`) instead of one per note, and AMP's drive without oversampling (a gentle curve).
After: 426 vs 425 median over 7 alternating runs each (+0.3 %); best-of swings with single outliers on this 2-core box. Worth
a PERF test on the A56 (MENU › DEV) before a main publish.

Next: Wim's ear on the twelve; then per-sound defaults by ear, and whether the AMP should reach the organs / clavs.
