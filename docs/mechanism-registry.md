# Mechanism registry — every mechanism that alters a pattern's notes

The map for the 5-stage merge (Claude's Priority-1 plan, step 3). Rebuilt
2026-12-15 from the **v1.863** source, re-verifying every row of the v1.857
pipeline census (`~/workspace/dasco-note-pipeline/MAP.md`, workspace-only):
mechanisms the 42-flag deletion and v1.860–862 removed are gone from the
tables and listed at the end; mechanisms those versions rewrote are corrected.
**Refreshed 2026-12-20 (CLEANUP STAGE 2):** the five resolution passes
(keys 50g, hook 50h, strings 50i, bass 50j, guitar 50k) are now the ONLY
paths for their parts — their `*_PASS_OLD` restore flags and the paths
behind them (`hookReshape`/`hookFitSet`, `gtrGuard` at the dealt call
sites, the `strFollow` high-line re-posts) are deleted, and the pass rows
in FIT below are corrected and completed. The patch-cutoff flags
`VOXCUT_OLD` / `DWELL_OLD` / `HPIANO_OLD` are folded the same way (Wim's
2026-12-17 picks are the only values; `DXSTR_OLD` remains). Everything
else below still describes v1.863 unless a row says otherwise. The pass
order lives in one place: the table at the top of 50-sequencer.js.

**Stages** (fixed order — a note passes through them in this sequence):

| Stage | What it owns |
|---|---|
| **DEAL** | Which notes a card plays: card selection, generation, phrase assembly |
| **SHAPE** | Fills, turns, siblings, articulation, approaches — pattern transforms at build/playback |
| **FIT** | The shared chord spelling and every rub rule at resolution/posting |
| **VOICE** | Octave/register at posting, and sounding pitch inside the engine |
| **FEEL** | Swing, push/lay-back, accents — timing, velocity and length at posting |

**The merge gate, per stage:** DEAL/SHAPE/VOICE/FEEL refactors keep the 20
frozen grooves **note-identical** (scorecard fixtures + the LIGHT capture,
diffs only inside the documented pristine noise pool) and `--core` green;
only FIT may change sound, and only behind a TODAY A/B. One stage at a time.

**Merge order:** FEEL first (`work/stage-feel`, shipped in v1.865 — proof
of method), DEAL second (`work/stage-deal`, built 2026-12-16, held for
publish), SHAPE third (`work/stage-shape`, built 2026-12-16 on top of
DEAL, held), VOICE fourth (`work/stage-voice`, built 2026-12-16, held),
FIT last (`work/stage-fit`, built 2026-12-16 on top of VOICE, held) —
report-only on Wim's word, so all five stages are now built and no stage
changed the sound; FIT enforcement is a separate, undecided ear call.

**User-notes column:** *No* = never sees a user-written pattern (deal-time /
card-only; a MINE spec bypasses generation via `mineOwnSpec`). *Guarded* =
consults `mayAlter`/`mayAlterPat` or the ⚓/fix/lock exemptions before moving
a note. *User* = machinery that exists to serve/protect user notes.

## Cross-cutting (consulted by every stage)

| Mechanism | File · function | User notes |
|---|---|---|
| `mayAlter(e)` / `mayAlterPat(p)` — the one shared answer to "may a transform move this note?" (fix/anch/lock are untouchable; a locked or MINE part is never reshaped). Fault hunt 2026-12-15: song-mode siblings had moved 40.6% of written bass / 43.8% of written lead notes. | 50-sequencer.js | User |
| `x.on(p, mus)` gates — per-step removal gates (block plan, walk, sampler, hit rests). The `mus` form reads a part's *musical* presence ignoring its mute/solo: cross-part note reads must use it, so muting a part changes only its audibility, never any part's notes. | 50-sequencer.js `schedStep` | Guarded |

## DEAL — which notes a card plays

**The stage pass: `dealPass(p)`** (47-groove.js) — the whole dealer for
one part in ONE pass, fixed internal order: (1) **candidates** — 22 cards
minted by `card()`, previewed, fit-scored, busy-vetoed; (2) **selection**
— rank, quota-gated passes, the wild card; (3) **insertions** — the
memory card, hook-fresh, bass-made hooks, GROWN, HOLDS THE BASS and the
counter-melody, each through `dealInsert`'s floor, then the no-repeat
memory updates; (4) **guarantees** — the KEEP cap, off-beat comping, bold
colour, flourish stamps, rest bars + presence floor, the bars 5–8 answer;
(5) **sounds** — the world signature, five different sounds; (6)
**no-twins**; (7) **names** — titles, keeper names, stars, kit warm-up,
feel words, drummers; (8) **re-score + best-first rank**. Generation
(GEN / hookShape / hookAnswer / grown / shadow / from-bass) feeds step 1
through `card()` + `previewPat`; `patFor`/`makeB` assemble the chosen
card when it is applied (`regen`). The step bodies are the pre-merge
dealer statements verbatim and in order, so the random-draw sequence
through a deal is unchanged — proven by a deterministic deal sweep
(seeded PRNG over a frozen fixture groove's state: 42 scenarios, 882
part-deals, every dealt card's spec, scores and preview pattern
bit-identical against v1.865; the base build against itself is likewise
identical, so the sweep itself is sound). `--core` 22/22; the frozen
scorecard vs the same-day base run differs only on the hook row
(+0.3 out-of-key / −0.3 chord-tone / +0.1 clash — the same spread the
hook row shows between two runs of unmodified code; frozen playback
never deals, so no dealt note can have moved).

| Mechanism | File · function | User notes | Keeper flag |
|---|---|---|---|
| Dealer ranking (dealPass steps 1–2, re-score at 8): `fitScore`/`fitScoreIn`/`fitScore0` + `pickBonus`/`pickPersonal`/`DEAL_CUR`; `busyClash` vetoes a card whose odd-16th onsets collide with a busy part's | 47-groove.js; 50c-synergy.js | No | — |
| Presence/density terms (step 1 scoring, step 4 floor) + dealt rest-bar stamp (step 4) + presence floor (all inside the dealer) | 47-groove.js | No | `HOOKCORP_OLD` (no TODAY item, by design) |
| Deal quotas: `dealQuotaOk` (step 2) / `dealQuotaFix` (steps 3, 4, 6) (max 1 ARP, max 2 STAB+CALL, MELODY/LINE guaranteed, presence repair) | 47b-hookfit.js | No | — |
| No-twin rule (step 6): `dealNoTwins`/`dealSig`/`dealInsert` — since v1.859 a detected twin *must* be replaced: `dealInsert(cands, c, must)` relaxes its floor stepwise instead of silently keeping the twin | 47-groove.js | No | `DEALSAME_OLD` |
| KEEP cap (step 4): one KEEP card per chord deal | 47-groove.js | No | `KEEP2_OLD` |
| Dealer insertions (step 3): memory chord card, hook-fresh card, bass-made hook (`bassCard`), GROWN card, HOLDS THE BASS, counter-melody — all through `dealInsert`'s scored floor | 47-groove.js | No | — |
| Card generation `GEN[p]` (incl. the ARP algorithm and `bassCardPat`) — feeds dealPass step 1 via `previewPat`, assembles the chosen card in `regen` | 24-generators.js + data files | No | — |
| `hookShape(H)` — motif ×3 + the card's own ending | 24-generators.js | No | — |
| `hookAnswer(ev, H)` — the ANSWER chip copies bars 1–2 to 3–4, moves the question/answer notes | 24-generators.js | No | — |
| GROWN hooks: `grownEv`/`grownArpEv` generated from the bassline | 47b-hookfit.js | No | — |
| Shadow materialisation: `shadowMat()`/`shadowRemat` — a bass-made hook derived once at generation from the played bass pattern, written as plain events | 47-groove.js | No | — (live path's flag deleted, see Dead) |
| Phrase assembly: `patFor(p, which)` — LOOP tiling, MORPH per-step mixing | 47-groove.js | No | — |
| Groove B: `makeB(p)` / `B_LIFT` — the song strip's lifted variant | 24-generators.js | No | — |
| Parts made from the bassline: `gtrFromBass` / `strFromBass` | 24-generators.js | No | — |
| Generation variations: keys stab gates in the 0.5–1 beat band; RING-family chank cards carry real sustain lengths (`e.ring`) | 24-generators.js | No | — (flags deleted v1.863, unconditional) |

## SHAPE — fills, turns, siblings, articulation, approaches

**The stage passes, by timing domain** (SHAPE acts at three moments, so
it consolidates as one named pass per domain, step bodies verbatim and
in the pre-merge order — the draw sequence is unchanged):

- **Regen/build:** `shapeRegenPass(p, o)` (24-generators.js) — (1) card
  dials `SHAPE[p]` ('fresh' via `shapeIt`, from kept base via
  `reshape`), (2) `balance()`, (3) `dirty()`, (4) shadow-hook remat;
  each caller keeps its historical subset (`regenAll` stays a dials loop
  + one band-wide `balance()` — per-part would change the outcome).
  Bar-4 writers enter through `shapeBar4Pass(p, out, r)` (47-groove.js;
  `patFor` for dealt patterns, `vbBass` for the vamp line).
- **Pattern fetch / block visit:** `shapePatPass(p, x)` (50-sequencer.js,
  behind `x.pat`) — (1) VERSE B bass swap or `patFor`, (2) pack
  half-shift + refit (track) or LOOP 8 second half `phrase8Pat`/
  `str8Answer` (off track), (3) `arrPat`, the block pass: siblings
  (2nd+ visit) then articulation, `mayAlterPat`/`mayAlter` gated.
- **Per step:** `shapeStepSetup(x)` — synergy bar/step (section levels,
  pocket/room, band-hit place), pad erase (not SHAPE, kept in place),
  flourish slot `flBar`; then `shapeStepPlay(x, rest)` — parts in
  PLAY_ORDER (own PLAY or `flOwns`/`flPlay`), band hit + synergy
  answer, verse line, break melody, solo. Two calls because
  schedStep's rest/song-end/HIT-crash machinery posts its own notes
  between them.

**Resisted, with reasons:** the per-part SHAPE inside `PLAY[p]` (bass
approach + PLAY.bass figures, keys PUSH/LIFT, chank FILLS/GHOSTS,
strings behaviours + counter-melody, drum/perc additions, lead
LN-stack items, `hkdNote` — 9 rows below) is interleaved note-by-note
with FIT resolution, VOICE register and FEEL posting, and later parts
read what earlier parts played; extracting it would reorder draws and
posted notes, so it stays dispatched by `shapeStepPlay` step 1 until
FIT reorders that stack. The substitute chord acts inside `setCi`
(chord context is decided before pattern fetch) and section levels are
plan-time data (`lvlPlan`/`lvlOf`, applied via `synBar`/`x.on`) — both
documented at `arrPat`, not moved.

**Gate evidence (2026-12-16):** deterministic played-note capture
(seeded PRNG + carried-state reset, 6 frozen grooves × groove-16-bars /
LOOP 8 / stamped-plan song-64-bars / regen-reshape-nudge serialisation;
29,449 notes; flourish, band hit, siblings, articulation, phrase8,
VERSE B, verse line, solo, counter-melody all firing): regen patterns
bit-identical, 19/24 scenarios note-identical at quarter-step
projection, the rest inside the base-vs-base envelope measured the
same night (pitch-multiset sym-diff 35 vs 48 base-vs-base; the pool is
FEEL jitter boundary flips + ≤2 probabilistic notes per song).
`--core` 22/22; arranger/loop8/reshape/approach/TODAY subset 8/8;
scorecard vs same-session base within its base-vs-base spread (hook
+0.4 out-of-key / −0.8 chord-tone vs +0.3 / −1.3 base-vs-base).

| Mechanism | File · function | User notes | Keeper flag |
|---|---|---|---|
| Card dials (shapeRegenPass step 1): `SHAPE[p]` via `shapeIt`/`reshape` — BUSY/PUSH/VARY, keys CHOP/VOICE, bass WALK/MOVE rewrite the pattern at (re)generation | 24-generators.js | No (MINE writer open = plays as written) | — |
| Bar-4 writers (shapeBar4Pass): `PHRASE[p]` — drum fill figures, perc hi/lo hits (skip guitar rings), bass approach stamp, chank down-strokes, keys stab, lead VARY lift | 47-groove.js | No | — |
| `balance()` (shapeRegenPass step 2) — cross-part pattern hygiene at regen (perc vs guitar rings, shaker thinning, busy-band thinning) | 24-generators.js | No | — |
| LOOP 8 second half (shapePatPass step 2): `phrase8Pat` (walk mode, bars 5–8: lead bar-6 removal/MAGNET thinning, bar-8 landing; bass bar-8 approaches) | 47b-hookfit.js | Guarded | — (flag deleted v1.863) |
| Strings LOOP 8 answer (inside phrase8Pat): `str8Answer` (bars 6–8 scale-step moves, pickups added, bar-8 landing) | 47b-hookfit.js | Guarded | — (flag deleted v1.863) |
| Arranger siblings (arrPat step 1): `sibPat`/`sibEvent` — on a block's 2nd+ visit ~38% of eligible notes move one degree | 50-sequencer.js `arrPat` | Guarded (mayAlter per event) | — (flag deleted v1.863) |
| Arranger articulation (arrPat step 2): `articPat` — HIT caps lengths/raises velocity, CUT nulls pitched events, HOLD extends the first event to the bar end | 50-sequencer.js `arrPat` | Guarded (mayAlter per event) | — (flag deleted v1.863) |
| Arranger substitute chord (RESISTED — acts inside `setCi`, see stage block): `subChordActive` — final hook block, last cycle, slot 3 → home chord | 50-sequencer.js | No | — (flag deleted v1.863) |
| Phrase ends, one owner (2026-12-18, the groove only): `pownOwner`/`pownMay`/`pownUsual` — at bars 4/8 one part owns the phrase end; every other part's pattern fetch returns its usual bar (bar 2 again, no bar-8 answer; the hook's line is exempt) and its PLAY-internal phrase-end figures, the flourish, the band hit and the room for the fill stand down | 50a-phrase-own.js; gates in 50-sequencer.js, 50b-flourish.js, 50c-synergy.js | Guarded (a pattern that is four bars long by itself is left as written) | `PHRASE_OWN_OLD`, `PICKUP_OLD` |
| Flourish slot (shapeStepSetup step 3 + shapeStepPlay step 1): `flBar`/`flOwns`/`flPlay` — at bars 4/8 one part's own notes are suppressed on the steps the flourish emits on | 50b-flourish.js | Guarded | — |
| Flourish transforms (via flPlay): the `XFORM` table (pickups, grace, leap, enclosure, chromatic passing, triplet, gliss, slide…) | 50b-flourish.js | Guarded | — (vocabulary restriction flag deleted v1.863) |
| Band hit (shapeStepSetup step 1 places it, shapeStepPlay step 2 plays it): `synStep`/`bandHit` + `x.hitRest` — bar 4 of 8, the band anticipates the next chord together, pitched parts rest around it | 50c-synergy.js | No | `SYN('hits')` gate |
| Synergy answer (shapeStepPlay step 2): `synAnswer` — strings/guitar answer a 6+ step hook gap with the hook's last notes (answering part chosen by musical presence — mute door 4) | 50c-synergy.js | No | `SYN('hits')` gate |
| Pocket map + room rules (shapeStepSetup step 1, via synBar): `pocketBar`/`synMelody` — while the hook/vocal sings, keys/chank in-between 16ths are removed, stab lengths ×0.7, perc thins (hook read via mus form — mute door 3) | 50c-synergy.js | No | `SYN('room')`/`SYN('energy')` |
| Section levels (RESISTED — plan-time data, applied via synBar/x.on): `lvlOf`/`lvlPlan` — a block's role sets fill policy and perc density per bar (its velocity arm `lvlVel` is FEEL) | 50c-synergy.js, 30-blocks.js | No | — (flag deleted v1.863) |
| VERSE B: `vbBass` pattern swap (shapePatPass step 1) + `vbPair` chord-pair lean (in setCi/barStart, resisted with the substitute chord) | 50-sequencer.js | No | — |
| Solo & break lines (shapeStepPlay steps 5/4): `soloStep` (random-walk soloist, own `rubsOn` repair), `breakMel` (pack transforms of the hook) | 50-sequencer.js | No | — |
| (PLAY-internal, resisted) Bass approach insertion: `bassApproach`/`bassApproachTakes` — step-14 approach into the next root, rate 0.68, seeded; shipped **unchecked** (Wim's FREE ruling) | 50-sequencer.js | Guarded (never on own-written lines) | — (rate/off flags deleted v1.863) |
| (PLAY-internal, resisted) Bass figures in PLAY.bass: synergy BUILD replacement, TOGETHER ending walk, THE LOCK gap fills, BASS ANSWER removals, ghost-vs-snare drop | 50-sequencer.js | Mixed (LOCK/ANSWER read the hook; ghost reads drums) | — |
| (PLAY-internal, resisted) Keys PUSH (next chord stabbed early at steps 14/15) + LIFT bar figures (rest/hit/up) | 50-sequencer.js | No | — |
| (PLAY-internal, resisted) Chank FILLS replacement (last beat of every 4th/8th bar), GHOSTS addition, ring→mute conversion (reads the keys pattern) | 50-sequencer.js | No | — |
| (PLAY-internal, resisted) Strings event behaviours: hit/stab/trem removal vs hook/vocal, trill note additions, `strMoves` gesture replacement of held line notes | 50-sequencer.js | No | — |
| (PLAY-internal, resisted) Strings counter-melody: `strCounter` — live line that moves while the hook rests, steps against the hook's last move | 50d-str-follow.js | No | — |
| (PLAY-internal, resisted) Drum/perc additions: `tomFill`/`snFill`/`miniFill`, GHOSTS knob ghosts (unseeded `Math.random`), OPEN HATS, `tamb16`, pack section moves, TOGETHER ending, fill crashes | 50-sequencer.js | No | — |
| (PLAY-internal, resisted) Lead arrangement items in the LN stack: ANSWER VARIATION (`hookVar`), GAP HOOKS (`hookDodge` vs keys), SKETCH removal, `hookEvery`/`hook4` whole-bar gates, grace note `e.g` | 50-sequencer.js | Guarded (written/anchored exemptions) | — |
| (PLAY-internal, resisted) Derived-hook bar-4 lift: `hkdNote` (bar % 4 == 3, steps ≥ 8 step up to the next chord tone) | 50-sequencer.js | No | — |

## FIT — the shared spelling and the rub rules

**The stage realisation (stage 5, built 2026-12-16 on `work/stage-fit`,
stacked on VOICE, held for publish): REPORT-ONLY, on Wim's word
(2026-12-16 02:51: "Fit report only").** The 19 rows below stay exactly
where they are — they are FIT's distributed form, per-part rules inside
each part's own resolution — and this stage adds the one thing the
pipeline never had (the census's structural finding): a JOINT pass over
all parts together, `src/js/50e-fit-report.js`. `fitTap` taps the MT
posting stream while explicitly switched on (the Tier B capture point —
the posted pitch is the final pitch, after DEAL/SHAPE, the rows below
and VOICE; FEEL's millisecond timing never enters, the classification is
on the step grid), copies numbers out of each post, and restores MT
untouched; `fitJointPass(notes, spell, cis)` is a pure classifier of
plain data with no write path back — it cannot move, nudge or drop a
note, by construction. It classifies every cross-part semitone contact
(|Δm| = 1, the Tier B definition) by the three-rules doctrine, NOT the
raw clash metric: LEGAL = both pitches spelled by the sounding chord at
every overlap step (spelled set = CH tones ∪ colourIntervals, the
`spellFor` recipe); OFFENDER = an unspelled pitch in a contact involving
a held note (sustains ≥ a beat, or sounds across a chord change), with
`offenderHard` for the strictest reading (the unspelled note is itself
the held one); PASSING = the rest. User-written notes are counted and
flagged (the `spec.ownN` MINE test — `spec.own` alone is not the test:
keys library rhythms carry an `own` string field). Wired into the
scorecard as a report-only FIT section (RUN_JS untouched); no TODAY/dev
surface. **Frozen-20 run:** 56 held contacts (overlap ≥ 1 step, the Tier
B yardstick — Tier B counted 30 unfiltered over its nine fixtures):
**legal 32, passing 21, offender 3** — all 3 offenders one event, groove
9227 bar 4 steps 62–64.5, chank E4 × keys F4 ringing across the seam
chord change, both sides unspelled and held. 17 further offender-class
contacts are brief grazes (< 1 step), two of them systematic figures
(8572 chank×keys at step 5.9 of even bars; 8703 strings×hook at ~7.2 of
odd bars). Bass: 12 contacts, all legal. Enforcement remains undecided —
it is Wim's ear call on this list, exactly as the stage was specced.
**Gates:** deterministic VOICE capture (42 scenarios, MT notes +
worklet posts) base vs branch **bit-identical 42/42** (base vs base
also 42/42 same session); scorecard vs stage-voice base within the
same-build run spread (hook chord-tone 81.3 vs 80.5, inside the
78.9–81.3 spread of two runs of this build); `--core` 22/22; the
covering test `fit_report_only_never_moves_a_note` proves the doctrine
classes on synthetic pairs, runs the pass over frozen (deep-frozen)
input unchanged, and deep-compares patterns + snapshot across
`fitTap.report()` on a real plan. Full run: `~/workspace/dasco-stage-fit/REPORT.md`.

| Mechanism | File · function | User notes | Keeper flag |
|---|---|---|---|
| Chord context: `setCi(x)` — split bars, band turnaround (`S.flTurn`), the CH[14] passing-chord scratch slot, VERSE B leans, substitute chord. Decides which chord every resolver below sees | 50-sequencer.js | No | — |
| The band colour: `chordColour()`/`colourIntervals()`/`keysChord(ci)` — the keys card's colour defines every part's chord-tone set; added colour notes are built from the chord's own tones and snapped into the scale (`colourSnap`) | 00-core.js | No | — (flag deleted v1.865) |
| Hook stays in key: `hookReshape(e, ci, s)` (v1.862) — **DELETED in CLEANUP STAGE 2 (2026-12-20)** with `hookFitSet` and the `HOOKPASS_OLD` restore: `hookPitchOf` returns the un-judged written pitch over the home chord, and the hook resolution pass (below) judges it at emission | 50-sequencer.js | Guarded (written pitch is the base) | — (was `HOOKFIX_OLD`, deleted v1.865) |
| Keys resolution pass: `keysPassSegs` (keysNote's funnel, step 2 of the simplification) — judges every keys tone at every step it sounds against the chord track; a tone that turns illegal mid-life is re-voiced at the change (spelled M2 / colour M3) or its continuation drops; an anticipation held against a semitone neighbour drops (M1); a tone illegal at its attack is observed, never acted on | 50g-keypass.js, 42-voices.js | Guarded (mayAlter / mayAlterPat absolute) | — (`KEYPASS_OLD` deleted in cleanup stage 2; the pass is the only path) |
| Hook resolution pass: `hookPassSegs` (leadNote's funnel, step 3) — judges every hook tone of the following/reshaping population at every step it sounds against the chord track; a tone illegal at its attack is re-voiced to the nearest legal tone keeping the line's contour, a short stepwise note off a settled legal tone is the passing class and stays, a tone that turns illegal mid-life is re-voiced at the change or ends there | 50h-hookpass.js, 42-voices.js | Guarded (mayAlter / mayAlterPat absolute; FOLLOW OFF/HOME keep chordFix) | — (`HOOKPASS_OLD` deleted in cleanup stage 2; the pass is the only path) |
| Strings resolution pass: `strPassLine` / `strChordPlan` (hsNote's and keysNote's funnels, step 4) — judges the high line per emission and held chords per chord against the chord track; a held tone that turns wrong at a change moves exactly there, a legal colour tone stays; voicings ride it (`strVoxSegs`, 50i2) | 50i-strpass.js, 50i2-strvox.js, 42-voices.js | Guarded (mayAlter / mayAlterPat absolute; raw figures and FOLLOW OFF/HOME keep the funnel fallback) | — (`STRPASS_OLD` deleted in cleanup stage 2; the pass is the only path) |
| FOLLOW: `followMode(p)`/`followPitch(p, m, ci, m0)` — off/home/scale/snap/chord/reshape per part; STAY cards force home, RESHAPE cards force reshape | 00-core.js, 50-sequencer.js | Guarded | — (player setting; A/B flags deleted v1.863) |
| AUTO ⚓ family: `autoPin`/`autoW`/`wcOf`/`autoHeld` — editor notes remember their written-at chord; ⚓ keeps the pitch, AUTO keeps it unless a held/on-beat avoid note or outside key+chord; held AUTO notes split at chord changes | 50-sequencer.js, 00-core.js | User | — |
| Lead resolution: `hookPitchOf(e, ci, s)` — chord-mode `hookCPitch`, `arpPitch`, motive snap, `leadPitch` | 50-sequencer.js | Guarded | — |
| Bass resolution: `bassPitchAt` — next-chord resolution for pushed/approach/leading events, tone snapping, **strong-beat rub drop** (semitone above a chord tone drops 1 at bs % 4 == 0), slash-bass membership check | 50-sequencer.js | Guarded (fixed/anchored/approach/leading/written exempt from the drop) | — |
| Bass resolution pass: `bassPassSegs` (bassNote's funnel, step 5 of the simplification) — judges the SOUNDED bass pitch at every step it rings against the chord track; a long illegal attack moves to the nearest chord tone proper, a note held over a change is re-voiced there, a pushed note is an anticipation, one-step figure tones stay FREE; replaces `chordFix` in `bassNote`; reports the attack move to the doubles (`BPASS_MV`) | 50j-basspass.js, 42-voices.js | Guarded (locked / MINE / own-written / fixed / anchored / AUTO, approach vocabulary, ghosts, raw band devices, pedal bars, FOLLOW OFF/HOME) | — (`BASSPASS_OLD` deleted in cleanup stage 2; the pass is the only path) |
| Bass pedal bars: `bassPedalBar` + `bassCiEff`/`bassNciEff` — the bass resolves against the home chord; the pedal engages only if the home root fits the sounding chord (in scale, no semitone rub) | 00-core.js, 50-sequencer.js | No | — (off flag deleted v1.863) |
| Pentatonic snap: `pentaSnap(m)` — degrees 2 and 6 snap when `S.penta` is on | 50-sequencer.js | Guarded (tp notes skip) | — (player setting) |
| Playback rub repair: `chordFix(m, ci)` — a scale note a semitone from an outside-scale chord tone becomes that chord note; applied in `leadNote`, `hsNote`, to synergy answers | 00-core.js | Guarded (tp notes and FOLLOW-off skip) | — |
| LN stack rub rules (PLAY.lead): strong-beat rub drop; not-the-same-note-as-bass (reads the bass via mus form); held-note segmentation `ciSegs` with re-voice only when `rubsOn` | 50-sequencer.js | Guarded (tp/shadow/off/home exemptions per rule) | — (rescue flag deleted v1.863) |
| Strings line resolution: `hsPitch`/`hsPitchRaw` — pedal keeps its pitch unless a half step from a chord tone; line notes land on the nearest chord tone only to avoid a rub; `e.lean` rubs on purpose, then resolves | 42-voices.js | Guarded | — |
| Strings pedal-vs-pedal guard (v1.859): in `hsNote`, a new long strings note does not start while a ringing long note sits a semitone away | 42-voices.js | No | — (flag deleted v1.865) |
| Strings chord chain guards (run last, on final pitches): `strNotes` keys filter (a strings note a semitone from an unshared keys note is dropped if ≥2 remain), `strSpread` internal-semitone guard, `rubGuard`, `secVoice` | 50-sequencer.js | No | — |
| Strings seam cut (v1.859): in `playStr`, a long-gate strings note is cut at the phrase seam when the next bar starts a semitone away | 50-sequencer.js | Guarded (AUTO ⚓ exempt) | — (flag deleted v1.865) |
| Strings follow: `strFollow`/`strLeadTo` — held strings CHORD voices glide to the new chord at a change; `strCiFor` pushes (hit/stab within 2 steps plays the new chord); `strSwellEarly`. The high-line (hs) re-post was the `STRPASS_OLD` restore path — **deleted in CLEANUP STAGE 2**; the strings pass re-voices the line at posting | 50d-str-follow.js | No | `S.strFollowOff` (dev switch) |
| Keys voicing construction: `keysChord(ci)` → `voiceNotes` → `pedalTop` (a pedal top a semitone from a chord tone moves to the nearest chord tone) — chord tones by construction | 50-sequencer.js, 00-core.js | No | — |
| Guitar voicing: `gtrVoicing(ci)`; line notes via `chordTone` (follow) or `gtrHoldFix` (home) | 50-sequencer.js, 42-voices.js | No | — (register flag deleted v1.863) |
| Guitar resolution pass: `gtrPassStroke` (chankHit's funnel, step 6 of the simplification) — judges every tone of a dealt stroke at every step it rings against the chord track; an illegal attack steps onto a spelled tone (gtrGuard's move), a ring or held line note is muted at the change it turns illegal on, a pushed stroke is an anticipation; replaces `gtrGuard` at the PLAY.chank call sites (strokes, fills, the single-note figure) | 50k-gtrpass.js, 42-voices.js, 50-sequencer.js | Guarded (the call sites ask behind mayAlterPat / mayAlter; band hit, flourish, synergy answer, bass double and ghosts keep gtrGuard / their old path) | — (`GTRPASS_OLD` deleted in cleanup stage 2; the pass is the only path for dealt strokes) |
| Passing chord gate: `x.kci` is never set — no part plays the passing chord and the keys stay on the band's chord (the v1.182 keys-only slide-in was retired by the fix; its A/B flag was deleted in v1.865) | 50-sequencer.js `setCi` | No | — (flag deleted v1.865) |

## VOICE — octave/register, and sounding pitch in the engine

**The stage entries, by domain** (VOICE acts in two places, so it
consolidates as named entries per mechanism in the first and documented
funnels in the second — step bodies verbatim, at their historical points,
draw order unchanged):

- **Register at posting** (42-voices.js header + entries): `voiceOct(p)`
  is the one reader of the OCTAVE chip for every playback and
  deal-preview site; `voiceFloor`/`voiceCeil` (with `voiceLeadFloor`,
  `voiceBassFloor`) carry every register floor/ceiling;
  `voiceLeadRegister(m, hk)` is the per-patch drop + C6 ceiling inside
  `leadNote`; `voiceStrLineLane(m, hm)` is the strings-line lane at both
  `playStr` sites (the note and the seam-cut prediction — one definition
  now, they cannot drift apart); `voiceAdded(x, t, mm, …)`
  (50-sequencer.js) posts HARMONY then the strings double from the LN
  tail, reading the final registered pitch. The strings chord register
  was already one funnel since v1.751 — `strVoiceChain`/`strChain`:
  `strNotes` (OCTAVE chip, WIDTH spread, keys filter) → `strLane` →
  `strVoiceLead` → `strSpread` → FIT guards last — documented, not
  moved. `keysFloor`, `strOct`/`strTop` likewise already single entries.
- **Sounding pitch** — already single funnels, documented in the
  42-voices.js VOICE header, not restructured: `leadNote` (drift,
  `perfNote`, partner/layer doubling), `hsNote` (OCTAVE chip, drift,
  WIDTH double), `bassNote` (floor, drift ×0.5), `keysNote` (C5 ceiling,
  drift ×0.8), `pullDown`, `miCfg`'s `hsSnap` flag → worklet
  `StrVoice.on`, and inside mi-worklet.js the ensemble detune/intonation
  wander, the perf twin/vibrato/scoop, and the chosen glides. The
  worklet is deliberately untouched: one application point per voice
  class, and moving audio-thread code could not be proven
  note-identical from the page.

**Resisted, with reasons:** the LN-stack order itself (the register
floor sits between `followPitch` and the FIT rub rules — reordering the
stack is FIT's job, pending Wim's ear; the floor is extracted, its
position is not); `keysNote`'s C5 ceiling (interleaved with
`underHook`/`secVoice` FIT guards inside that funnel); `strGlidePad`'s
voicing bypass (`strNotes` → `strVoiceLeadPad` → `strSpread`, no
`strLane` — routing it through `strVoiceChain` would change its
register); the editor/audition OCTAVE reads (46g-roll-feel, 55-strip,
56-mine — not playback posting); worklet internals (above).

**Gate evidence (2026-12-16):** deterministic capture extended from the
SHAPE stage (seeded PRNG + carried-state reset, 6 frozen grooves ×
groove-16 / LOOP 8 / stamped-plan song-64 / regen serialisation /
voice-oct chips+WIDTH / voice-dbl strDbl+leadDbl+LEAD_OCT patch /
direct voice-probe; 42 scenarios, 42,592 MT notes + 8,137 worklet
posts, so the final registered lead pitch, partner dbl, hs WIDTH flag
and strMv/pull posts are compared, not just MT): regen patterns
bit-identical, branch inside the same-night base-vs-base envelope on
every projection (pitch-multiset sym-diff 6 vs 17 base-vs-base, post
sym-diff 20 vs 165; draws identical except the song scenarios that
flip base-vs-base too). Firing: `voiceOct` 13,261 calls, `voiceAdded`
2,122, `voiceLeadRegister` 2,598, `voiceLeadFloor` 273,
`voiceStrLineLane` 266, `strLane` changed its input 1,272×,
`keysFloor` 952×, `strVoiceLead` 749×, `strOct`/`strTop` via probe,
`perfNote` non-null 1,694×, `pullDown` 41×. Not isolated by the
fixtures: HARMONY (stamped into the song plan; the branch lives in
`voiceAdded` verbatim and strDbl firing is evidenced, the harm branch
itself is not separately counted). `--core` 22/22; register/strings/
TODAY subset 8/8; frozen scorecard vs same-session base within its
base-vs-base spread (hook rub −0.1 / clash −0.1 vs hook out-of-key
+0.3 / chord-tone +1.2 base-vs-base, all other rows ≤0.1).

Register at posting:

| Mechanism | File · function | User notes | Keeper flag |
|---|---|---|---|
| Lead register floor (`voiceLeadFloor`, floor 60, in the LN stack at its historical point) | 50-sequencer.js, 42-voices.js | Guarded (tp/nf/shd and FOLLOW off/home exemptions) | — |
| OCTAVE chip (`voiceOct(p)` — the one playback reader: PLAY.bass figures + approach + guitar double, LN `lo` + CHORD TOP + TOGETHER + derived-hook return, `strNotes`/`strOct`/`hsNote`/`strSwellNotes`, flourish/synergy bass, deal-preview bass pitch; editor/audition reads resisted, see stage block) | 42-voices.js; callers in 50/50b/50c/47/45 | No | — (player chip) |
| Per-patch octave + ceiling (`voiceLeadRegister`: `LEAD_OCT` drop, nothing posts above 84) | 42-voices.js `leadNote` | No | — |
| Bass floor (`voiceBassFloor`, nothing under E1/28 — found unlisted in this stage) | 42-voices.js `bassNote` | No | — |
| Keys floor: `keysFloor` — voicing notes under the bass's top go +12 (floor A3–C4); callers PLAY.keys + band hit | 50-sequencer.js, 50c-synergy.js | No | — |
| Keys ceiling (found unlisted; RESISTED extraction — inside the `keysNote` funnel with FIT guards): with the guitar playing, keys notes above C5 (72) go −12 | 42-voices.js `keysNote` | No | — |
| Strings register lane (inside `strVoiceChain`): `strLane` — notes below the lane edge (74) go +12 when the guitar is present; `strVoiceLead` voice-leads inside the lane | 50-sequencer.js, 50d-str-follow.js | No | — (pad flag deleted v1.863) |
| Strings line lane (`voiceStrLineLane`: +12 when within 7 st of the hook's register, cap 93) + WIDTH > 0.66 posts the line +12 in `playStr`; `strOct` adds the fifth under at WIDTH > 0.66 | 50-sequencer.js, 42-voices.js | No | — |
| Added voices (`voiceAdded`, LN tail, fixed order): HARMONY third-above (peak `hookDev='harm'`), `strDbl` hook note +12 into the strings; UNISON RIFF (`BASS_NOW` + 24 clamped 55–79 via `voiceFloor`/`voiceCeil`, `HS_RAW`) in `playStr` | 50-sequencer.js | No | — |

Sounding pitch (the plan never changes; what the ear gets can) — documented funnels, not moved:

| Mechanism | File · function | User notes | Keeper flag |
|---|---|---|---|
| Strings start-on-pitch: `hsSnap` posted by `miCfg` (the page's single application point) to the worklet — no glide-up from the previous pitch | 43-mi.js, mi-worklet.js `StrVoice.on` | No | — (glide flag deleted v1.863, snap unconditional) |
| Strings ensemble detune + StrVoice intonation wander (measured −16¢…+13¢ smear on a held drone — by design) | mi-worklet.js | No | — |
| Vintage drift: `drift(m, t, k)` — up to ~±10¢ slow wander, applied in the posting funnels (bass ×0.5, keys/strings-chord ×0.8, lead + strings line ×1) | 45-sounds.js; callers 42-voices.js | No | `S.vint` setting |
| Performance voice side: `perfNote` decides accent/timing on the page; the growing vibrato, attack scoop and detuned section twin render in the worklet from `post.perf` (full/brass profiles) | 42-voices.js, mi-worklet.js | No | — (flag deleted v1.863, unconditional) |
| Voice doubling: `leadNote`'s partner (LEAD_PARTNER/LEAD_LAYER, `dbl`/`pk` on the post), `hsNote` WIDTH double at +12 (WIDTH > 0.33, `oct` flag on the hs post / second line voice) | 42-voices.js | No | LAYER/WIDTH knobs |
| Chosen glides and falls: bass/hook GLIDE knobs set the slide flags the worklet glides on, `pullDown` falls, `strMv` glide rendering (0.025–0.09 s) | mi-worklet.js, 42-voices.js, 50d-str-follow.js | No | — (player knobs) |

## FEEL — swing, push/lay-back, accents (timing, velocity, length)

| Mechanism | File · function | User notes | Keeper flag |
|---|---|---|---|
| Drummer tables: `DRUMMERS` (per-style feel/human/swing/ghost/fill, calibrated v1.746) + `drummerOf`/`drummer`/`worldDrummer` selection; a user's own FEEL values win per part (`feelSet`/`feelHandBack`) | 47-groove.js | No | — |
| Pocket: `feelMs(k)`/`feelT(k)` — drummer offsets ×3 (×1.5 under the old feel), disco/house hats use `hat2` (ahead-push) on the new feel, `S.drBreath` added for hat/snare/perc | 47-groove.js | No | `FEEL_OLD` |
| HUMAN scaling: `human()` — the HUMAN knob wins over the drummer's looseness | 47-groove.js | No | — |
| Swing amount: `swing()` — the pack's swing wins over the era base, the drummer's swing ×1.5 on top (cap 0.67), your SWING knob (`swingSet`) wins over all | 00-core.js | No | — |
| **The stage pass: `feelPass(x, d)`** — built once per step in `schedStep`, in this fixed order: (1) swing offset `x.sw`, (2) HUMAN `hu` for the step, (3) pocket + per-note looseness `x.f` (its own dice `feelRnd`, so playing never shifts the dealer's random stream), (4) drum/perc jitter `x.jit`, (5) velocity humanisation `x.hv`. Every part's posted notes read their timing/velocity from these four fields — this function is the FEEL stage's single application point (merged on `work/stage-feel`) | 50-sequencer.js | No | `FEEL_OLD` (branches inside the pass, both behaviours preserved) |
| On-kick tightness: `synDrum` timing — bass notes on a kick step play at 0.35× feel offset (the band hit's bass likewise) | 50c-synergy.js, 50-sequencer.js | No | `SYN('lock')` |
| `flyIn` — a part's bar-start step can play up to one step early | 50-sequencer.js `schedStep` | No | — |
| Section yield: `yieldBar` — keys/strings/guitar gains dip while the hook/vocal sings; sets the drummer's breath `S.drBreath` | 50-sequencer.js | No | — |
| Section velocity: `lvlVel` folded into `synGain` and the drums' dynamics | 50c-synergy.js, 40-audio.js | No | — |
| Velocity ducks: `fitPass` `fv` stamps (keys stab on snare/clap 0.72, off-beat kick 0.86; bass on snare step 0.6 — never reads the drums mute, mute door 2); PLAY.bass hook-collision duck ×0.55; keys hook right-of-way ×0.75; chank lead-register duck ×0.6 | 50c-synergy.js, 50-sequencer.js | No | — |
| Length scalers: `kn(p, 'len')` per part, `S.hookLenMul`, `bloomLen(t, k)` section length scaling | 42-voices.js, 31-packs.js | No | — |
| Performance accents: `perfNote`'s note-level half — melody-placed accents (leap arrivals, held notes, phrase peaks; accents only ever add) + phrase-shaped human timing offsets | 42-voices.js | No | — (flag deleted v1.863) |
| LAY BACK: a LINE note (len ≥ 2.5) starting with a bass note is delayed one 16th and shortened | 50-sequencer.js (LN stack) | Guarded (chord/tp/shadow notes skip) | — |
| Pack shift: `halfShifted(pat)` — some packs shift bass/keys patterns +2 steps; `fitPass` re-runs on the shifted pattern so the `fv` ducks land on their own steps | 50-sequencer.js | No | — |

## Sheet-only (TODAY machinery — never app behaviour)

| Mechanism | File · function | Notes |
|---|---|---|
| `tnResetAB()` — at every item setup, resets the six keeper flags + tastes to shipped defaults and re-posts `miCfg()` | 48b-tonight.js | The A/B state-cleanliness guarantee |
| `tnApply(x, side)` — flips the item kind's flag(s) per side; deal-time kinds re-deal the same seed | 48b-tonight.js | |
| `tnMerge(A, B, parts)` — the transplant (judged part from deal B into deal A) | 48b-tonight.js | Its two broken exhibits (percw-italo, breathe-sunset) are retired |
| `fitToBassPat` (FIT the feature) — survives only as a TODAY audition (`TN_HF`) | 47b-hookfit.js | The player feature was removed 2026-12-14, measured redundant |
| Snap machinery: `tnSnapGet`/`tnSnapPut`/`TN_CACHE` — an item keeps its groove across sessions | 48b-tonight.js | The v1.864 guard (epoch stamp + validate-on-restore) is being built on `work/snap-guard`; this row is updated when it lands |

## Fixed or removed since the census (v1.857 → v1.863)

- **The 42-flag deletion (v1.863):** every `*_OLD`/`*_OFF` A/B flag whose TODAY
  item was reset is deleted, old path and all. Mechanisms that died with
  them: the live shadow-derivation flag path, the `CF2_OLD` stack-order
  variants, the TODAY taste overrides (`VOICE_TASTE`, `PROG_TASTE`), the
  dealer-weight flags, the vocabulary restriction on flourishes. The six
  keepers are in the tables above (`HOOKCORP_OLD`, `DEALSAME_OLD`,
  `KEEP2_OLD` also survive — deal-time, no reset item owned them).
- **Dead code (present, uncalled):** `bassDerived` (50-sequencer.js — its
  only caller was the deleted live shadow path; `hookDials` still lives,
  called by `hkdNote`) and `bassChkTone` (50-sequencer.js — the bass
  approach check; its only caller was the deleted `BASSCHK_OLD` branch of
  `bassPitchAt`). Candidates for a future tidy, not this merge.
- **`dealInsert` silent-null hole — fixed v1.859** (must-fallback, above).
- **`stop()` bleed — fixed v1.859:** `stop()` now posts the MI panic (and
  the ps pool is in the panic branch), the fix the ear-proof pair confirmed
  ("gone in B"). The census row that called it unbuilt is superseded.
- **The five mute doors — fixed in source v1.859:** the mute-coupled reads
  in `fitScoreIn` (door 5a), the deal busy check (5b), `fitPass` (2),
  `pocketBar` (3) and `synAnswer`'s part choice (4) now read musical
  presence, each with its fix comment in place. Caveat on record: the
  regression test flips on unrepeatable deals, so the fixes are
  source-verified, test-unproven.
- **The three rules (Priority 1 steps 1+2)** — `spellFor`/`avoidCheck`/
  held-plan + the safety net — live on `work/three-rules` only, **not in
  this tree**; the branch is parked for re-scope over v1.862's
  `hookReshape`. When it lands, its rows join FIT here.
- **CLEANUP STAGE 2 (2026-12-20)** — the flag-fold: `KEYPASS_OLD`,
  `HOOKPASS_OLD`, `STRPASS_OLD`, `BASSPASS_OLD`, `GTRPASS_OLD` deleted
  with the paths they restored (`hookReshape` + `hookFitSet`, `gtrGuard`
  at the dealt call sites and the `gtrPassOn` switch, the `strFollow`
  high-line re-posts; `chordFix` remains the funnel fallback where a pass
  returns null). Their TODAY items went too (kinds strpass / basspass /
  gtrpass) — the kind `kpass` is NOT among them: it is the v1.182 keys
  passing chord, a different mechanism whose item and guard tests stay.
  Same treatment for the patch cutoffs `VOXCUT_OLD` / `DWELL_OLD`
  (old sounds kept) and `HPIANO_OLD` (fix kept); `DXSTR_OLD` remains.
  Note-identical by the frozen-groove plan diff and the scorecard.
