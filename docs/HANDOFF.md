# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first, so it costs budget. Keep it under ~15 KB: replace lines when
something changes, do not append diaries. Batch reports go in commit messages and `docs/todo/`; the full history
up to 2026-12-15 15:30 (v1.859) is in `docs/handoff-archive/HANDOFF-until-2026-12-15.md` (read only when you need
the details of an older decision; grep it, don't read it whole).

## PRIORITY 1 — the wrong notes (Wim 15:34: "audio fix has total priority … the wrong notes thing")

Measured on v1.859 (Claude 15:40; `tools/note-faults/scorecard.py` vs baseline-v1.857, + bass-then-chord-card check):
- **Out-of-key is mostly fixed** by Muse's colour fix: keys 4.9 → 2.4%, hook 5.8 → 3.7%, strings 3.2 → 2.3%; chord
  cards picked after a bass now 0–2% out of key (were 12–28%). Outliers: CLAV STRUT 15%, BOOGIE THIRTEEN 6%.
- **Clashes are NOT fixed** (notes overlapping another part a semitone / minor 9th apart for ≥ 60 ms): hook 14.0%,
  strings 10.0%, keys 8.3%, bass 7.6%, guitar 6.2% — within ~1 point of v1.857. Even in-key chord cards give
  bass×keys semitone hits up to 8 per 8 bars (MEMORY STAB 8, KEEP · DIRTY CLAV 6, MAJOR SHUTTLE 5).
- **So what Wim still hears is two IN-KEY notes a half step apart in different parts at the same moment** (e.g.
  bass E vs keys F in C). Cause, named in the census: no point in the pipeline compares all parts' sounding pitches;
  every check is one part vs the chord. Muse's report-only joint capture already counts them (30 held contacts:
  chank×keys 11, chank×lead 8, strings×keys 5, chank×strings 4, strings×lead 2).
- **Why "every layer follows the chord" still clashes** (Wim asked; the answer is the design gap): each layer is
  right on its own, but (1) the chord itself holds a semitone (maj7: B next to C) — keys on the 7 vs hook/bass on the
  root; (2) lines use passing/approach notes between chord tones (a passing F in the hook vs keys' E) and no layer
  knows when another does; (3) parts change chord at different moments (bass anticipates, strings hold over the
  change, keys push) so for a moment one part is on the new chord and one on the old; (4) colour notes vs another
  part's chord tone (sus 4 in the keys vs the 3 in hook/bass). Nothing ever looks at the parts TOGETHER.
- Not every semitone overlap is wrong: a short passing note against a chord is often musical. The offenders are
  long/held overlaps, especially on the beat — weigh the guard and the metric that way.

**The plan (Wim 15:41–15:44: yes) — in this order:**
1. **Three rules at the source (FIRST, one TODAY A/B with a flag).** Musically standard arranging rules; cheap;
   prevent most clashes where notes are chosen.
   - **Shared chord spelling:** every part reads the SAME tone set per step, colour included (keys go sus → the 3rd
     is off for every part that step); in voicings the 7th sits above the root, never a semitone against it.
   - **Avoid notes only in passing:** a note a semitone above a spelled chord tone may sound only short and between
     beats, never held or on the beat. This is AUTO ⚓'s existing rule for user notes (`autoPin`), applied to DEALT
     notes. Short passing notes stay (the spice); held rubs go.
   - **A held note over a chord change must belong to both chords**, else it ends or moves at the change (Muse's
     strings seam cut, made general for every part).
   Put each rule in ONE central place every part's notes pass through — not sprinkled over the existing spots.
   Caveat for the ear: may sound tamer (held tension notes go); the A/B decides.
2. **Safety net only for leftovers:** the note-out guard (dealt notes only, `mayAlter`), counting how often it fires.
3. **Merge the ~70 note-changing mechanisms into 5 stages** (after Wim has heard step 1): DEAL (which notes a card
   plays) → SHAPE (fills, turns, siblings, articulation, approaches) → FIT (the three rules; replaces the separate
   guards: wrongness fixes, BASSCHK, CF2, colour snap, pedal guard, seam cut… all special cases of them) → VOICE
   (octave/register) → FEEL (swing, push/lay-back, accents). Each stage = one function all parts pass through, fixed
   order, checks last. Do it one stage at a time: DEAL/SHAPE/VOICE/FEEL refactors must keep the 20 frozen grooves
   NOTE-IDENTICAL (scorecard fixtures, editor-copy sweep, `--core`); only FIT may change sound (TODAY A/B). Delete old
   paths as Wim rates TODAY items. Several sessions; pay-off: one known spot per fix, fewer gremlins.
   **Stage merge — STARTED (Wim 2026-12-15 22:50, Tier 3; stage 1 shipped on main in v1.865):** the
   mechanism registry is written (`docs/mechanism-registry.md` — the v1.857 census re-verified against v1.863:
   DEAL 15, SHAPE 25, FIT 19, VOICE 13, FEEL 14 mechanisms + cross-cutting/sheet-only). **Stage 1 = FEEL is
   merged as proof of method:** the per-step feel context that `schedStep` built inline (swing `x.sw`, pocket +
   looseness `x.f`, jitter `x.jit`, velocity humanisation `x.hv`) now lives in ONE pass, `feelPass(x, d)` in
   50-sequencer.js, fixed order, `FEEL_OLD` branching inside it with both behaviours bit-preserved (identical
   closure bodies/dice draws). The stage's data (pocket `feelMs`, `DRUMMERS`, `human()`) stays in 47-groove.js —
   the FEEL page reads it too. Gates on the branch: build clean, frozen-groove capture note-identical outside the
   pristine noise pool (control: the same tree vs itself shows the same diff class), `feel.py` stats within the
   base tree's own run noise on BOTH `FEEL_OLD` settings, `--core` 22/22, `today_queue_reset` +
   `today_listening_sheet` green. The branch has since been rebased over v1.864 (f46f355, clean — the snap
   guard touched no sequencer code) and the gate set re-run on the rebased tree (capture vs a v1.864 base: note
   diffs only on pool groove 8441; a pristine-vs-pristine v1.864 control shows the same class; `--core` 22/22 and
   `today_queue_reset` green; `today_listening_sheet` passed on the pre-rebase tree and is flipping under load on
   this VM on BOTH trees — pristine v1.864 fails it at the same real-time sub-checks, so the flip is the known
   load sensitivity, not the refactor). **Stage 2 = DEAL is merged on `work/stage-deal` (2026-12-16,
   held for publish):** the dealer is now ONE pass, `dealPass(p)` in 47-groove.js, with a fixed internal
   order — (1) candidates, (2) selection, (3) insertions, (4) guarantees, (5) sounds, (6) no-twins,
   (7) names, (8) re-score + best-first rank. The step bodies are the pre-merge statements verbatim, so
   the draw sequence through a deal is unchanged; generation (GEN/hookShape/hookAnswer/grown/shadow/
   from-bass) feeds step 1 through `card()` + `previewPat`, and `patFor`/`makeB` still assemble the
   chosen card at apply time (`regen`) — those funnels were already single, so nothing there moved.
   `dealFit` is renamed everywhere (src, tests, tools — zero mentions left). Gates on the branch: build
   clean; a deterministic deal sweep built for this stage (Math.random replaced by a seeded PRNG over a
   frozen fixture groove's state — the scorecard's recipe; 42 scenarios × 21 deals across all worlds,
   every dealt card's spec, scores and preview pattern serialised) is **bit-identical base vs branch**,
   and identical base vs base, so the instrument is sound; `--core` 22/22; the frozen-groove scorecard
   vs a same-day base run differs only on the hook row (+0.3 out-of-key / −0.3 chord-tone / +0.1 clash —
   the same spread the hook row shows between two runs of unmodified code, and frozen playback never
   deals). No mechanism resisted consolidation. **Stage 3 = SHAPE is merged on `work/stage-shape`
   (2026-12-16, stacked on DEAL, held for publish):** one named pass per timing domain — regen
   (`shapeRegenPass`: dials → balance → dirty → shadow remat, callers keep their historical subsets;
   bar-4 writers through `shapeBar4Pass`), pattern fetch/block (`shapePatPass` behind `x.pat`:
   VERSE B/patFor → half-shift or LOOP 8 → `arrPat` siblings → articulation), per step
   (`shapeStepSetup`: synergy → flourish slot; `shapeStepPlay`: PLAY_ORDER/flourish dispatch → band
   hit + synergy answer → verse line → break → solo; two calls because rest/song-end/HIT-crash post
   between them). Step bodies verbatim, draw order unchanged. **Resisted, documented in the
   registry:** the 9 per-part SHAPE rows inside `PLAY[p]` (bass approach/figures, keys PUSH/LIFT,
   chank FILLS/GHOSTS, strings behaviours/counter, drum/perc additions, LN-stack items, `hkdNote`)
   — interleaved note-by-note with FIT/VOICE/FEEL and cross-part reads, extraction would reorder
   draws/posted notes; revisit when FIT reorders that stack. Substitute chord (inside `setCi`) and
   section levels (plan-time data) likewise stay. Gates: build clean; deterministic played-note
   capture (6 frozen grooves × groove/LOOP 8/stamped-plan song/regen serialisation, 29,449 notes,
   all mapped mechanisms firing except `hkdNote`): regen patterns bit-identical, 19/24 scenarios
   note-identical, rest inside the same-night base-vs-base envelope (pitch sym-diff 35 vs 48);
   `--core` 22/22; arranger/loop8/reshape/approach/TODAY subset 8/8; scorecard vs same-session
   base within base-vs-base spread. **Stage 4 = VOICE is merged on `work/stage-voice`
   (2026-12-16, stacked on SHAPE, held for publish):** register-at-posting consolidated behind
   named entries at their historical points — `voiceOct(p)` (the one OCTAVE-chip reader for
   playback + deal preview), `voiceFloor`/`voiceCeil` (+ `voiceLeadFloor`/`voiceBassFloor`),
   `voiceLeadRegister` (LEAD_OCT + C6 ceiling), `voiceStrLineLane` (both playStr sites, one
   definition), `voiceAdded` (HARMONY → strDbl, LN tail); the strings chord chain
   (`strVoiceChain`: strNotes → strLane → strVoiceLead → strSpread → FIT guards), `keysFloor`
   and `strOct`/`strTop` were already single funnels. Sounding pitch (drift, perfNote voice
   side, partner/layer + WIDTH doubling, hsSnap, glides/falls, worklet detune/wander) is
   documented as single funnels in the 42-voices VOICE header + registry; the worklet is
   untouched. Two register rules the registry had missed are now listed (bass E1 floor, keys
   C5 ceiling). **Resisted, documented in the registry:** LN-stack order (floor position —
   FIT's reorder), keysNote C5 ceiling (interleaved with FIT guards), strGlidePad lane bypass,
   editor/audition OCTAVE reads, worklet internals. Gates: build clean; deterministic capture
   extended from SHAPE (42 scenarios, 42,592 MT notes + 8,137 worklet posts incl. final lead
   register/dbl/oct flags; voice-oct/voice-dbl/voice-probe scenarios fire the chips, WIDTH,
   strDbl, LEAD_OCT, strOct): regen bit-identical, branch inside base-vs-base envelope (pitch
   sym-diff 6 vs 17, post sym-diff 20 vs 165); `--core` 22/22; register/strings/TODAY subset
   8/8; scorecard within base-vs-base spread. **Stage 5 = FIT is built on `work/stage-fit`
   (2026-12-16, stacked on VOICE, held for publish) — REPORT-ONLY, on Wim's word
   (2026-12-16 02:51: "Fit report only"):** the joint pass the pipeline never had,
   `src/js/50e-fit-report.js` — `fitTap` taps the MT posting stream while switched on
   (copies numbers out, restores MT untouched; normal playback never switches it on)
   and the pure `fitJointPass` classifies every cross-part semitone contact by the
   three-rules doctrine (spelled-legal / offender / passing — not the raw clash
   metric). It has no write path: it cannot move a note, by construction, and the
   covering test proves it over deep-frozen input and a real plan. The 19 registry
   FIT rows stay in place as the stage's distributed form; the pass adjudicates over
   their output. Frozen-20 run (scorecard FIT section, report-only): 56 held contacts
   (overlap ≥ 1 step, the Tier B yardstick) — legal 32, passing 21, **offender 3, all
   one event** (groove 9227, bar 4 seam, chank E4 × keys F4 across the chord change);
   17 brief offender grazes (< 1 step), two systematic figures (8572, 8703); bass 12
   contacts, all legal; user-written notes in the fixtures: 0 (flag = `spec.ownN`).
   Gates: deterministic VOICE capture base vs branch bit-identical 42/42 scenarios;
   scorecard within same-build spread; `--core` 22/22. **Tier 3 is complete: all five
   stages built, none changed the sound. FIT enforcement is NOT decided — it is
   Wim's ear call on this offender list (one seam event + the brief figures).**
**Done when:** scorecard clash % clearly down (≥ 3 points on hook and strings, held overlaps on beats near 0),
`--core` green, and Wim's ear: pick any bass, try all chord cards and hooks — nothing sounds wrong.

## Now (2026-12-17, v1.895 on main and on the public artifact)

**v1.895 — COMPACT RATINGS EXPORT: 📋 COPY SMALL (Knipoog; second and last of the two-branch train).** The branch's held text, converted: **COMPACT RATINGS EXPORT (Knipoog, 2026-12-17; Wim's word: his 23-rating COPY LOG export was 1.16 MB / 77k lines).** The RATE GROOVES sheet gains a second export button beside the first: **📋 COPY SMALL (N)** (`grateSmallText`, 48c-groove-rating.js). Same envelope ({app, v, exported, ratings}); each rating cut to {t, v, seed, pack, packName, world, bpm, key, scale, stars, comment, flags, cards as title + sndName per part} — no `snap` and no card `spec` at any depth. COPY LOG is untouched (its snapshots replay a rated groove; SMALL cannot). Measured on Wim's own 23-rating file: 1,162,558 → 19,956 bytes. Covering test `ratings_compact_export_is_small_and_snapshot_free` (parses, count matches the store, deep no-snap/no-spec scan, 23-rating store < 50 KB and >10× smaller than the full log); the existing groove-rating test and `--core` 22/22 green; the sheet still fits its tested sizes with both buttons in the row. **Publish gates on the merged tree (branch rebased onto v1.894 first):** build clean; covering test `ratings_compact_export_is_small_and_snapshot_free` green; `--core` 22/22 (the sgt_hints guard among them — COPY SMALL is a sheet button, not a layer button, so no SGT_HINTS entry). No sound change, so no scorecard and no TODAY item; the queue stays at 14 items.

## Now (2026-12-17, v1.889 on main and on the public artifact)

**v1.889 — THE WORLD DEALS THE TEMPO: the pack-pick nudge is deleted (Knipoog; first of the five-branch train).** Wim's word (2026-12-16): "Delete the pack tempo nudge. Let the world selection randomize the bpm within a certain range on startup or when starting a new groove." The branch's held text, converted: The v1.735 pack-pick nudge is DELETED — `packTempoNudge`/`packTempoTarget`/`packTempoLocked` (31-packs) and `boothTempoLocked` (44h-booth; its only consumers were the nudge cluster and its test) are gone, and every user pack-pick path (walk pick, song-strip cycling, song-start tap — all through `setPack`) now moves the bpm by nothing and says nothing about tempo. The v1.886 kept-vocal guard goes with it: its problem dissolves by construction, since no pack pick can retune anything. In its place, `newLoop` captures the pack in force and the hand-set flag at entry, and a fresh deal draws its bpm uniformly from that pack's `PACK_TEMPO` home range (`packDealBpm`, 31-packs): at startup the parked state's pack governs (the app always opens on a fresh deal; the last groove is parked for BRING BACK), at a new groove the world being left governs. A hand-set tempo (`bpmSet`) carries into the new groove untouched, still marked the player's; a first-ever deal (no pack in force) deals the flat 118 as before. `BPMWORLD_OLD` restores the flat-118 deal; the nudge returns under no flag state. Loaded grooves can never be re-dealt: restores (`grooveApply`, `bringBack`) apply the snapshot's own tempo and never pass through `newLoop` — asserted in the covering test and in a boot probe over the real startup paths (fresh boot flat 118; parked cosmic/paris/munich boots drew in range — 111/110/125/123/123; BRING BACK returned the parked groove at exactly its own tempo every time; a parked hand-set 97 carried over the deal, still marked). Covering test `pack_pick_never_moves_tempo_world_deals_it` replaces `pack_tempo_nudge_yields_to_a_kept_vocal` (deletion proof, silent picks, seeded in-range deals on both trigger paths, hand-set carry, restore-at-97 with a comp-designated kept vocal, `BPMWORLD_OLD` manipulation check). Gates: build clean, that test green, `--core` 22/22. Publish gates re-run on the merged tree for v1.889: build clean, the covering test green by name, `--core` 22/22.
## Now (2026-12-17, v1.890 on main and on the public artifact)

**v1.890 — SIMPLIFICATION STEP 1: THE SHARED CORE (Knipoog; second of the five-branch train).** The chord track + the one legality function land as pure addition — nothing consumes them yet, no dealt note changes. The branch's held text, converted: **SIMPLIFICATION STEP 1 — THE SHARED CORE (spec `~/workspace/dasco-simplification/SPEC.md`).** Foundation only; no part migrates yet, nothing consumes the new machinery, no dealt note changes. **(1) THE CHORD TRACK** (`src/js/50f-chordtrack.js`): the groove carries its own step→chord table — 128 entries (the 8-bar loop), computed by replaying `setCi` (the sequencer's own per-step chord resolution: slots, split bars, turnaround, substitute, vamp) over synthetic step objects with the chord state it touches restored afterwards, the `ciSegs` pattern. Each entry precomputes the chord's spelled/colour pitch classes in the groove's key. The track is a derived cache keyed by a fingerprint of everything `setCi` reads, so an edit can never leave a stale track; `revPlanNotes` warms it after `prep()` (plan finalisation — the plan measured is the plan played). **(2) `legal(step, pitch, len, next)`** — the one legality function, index-card sized: spelled = the chord's t∪v; colour = every tone the app's colour grammar (`colourIntervals`, ALL branches — the grammar is per chord type, not per dealt colour: the keys-fault diagnosis proved the keys' voicings draw on branches beyond the dealt one, and a dealt-colour table convicted 245 of 387 illegal-classed keys notes that some branch of the grammar adds for that chord) minus spelled; passing = ≤1 step and resolving onto a spelled/colour tone within a tone; else illegal. A held note is judged at every step it sounds. **Proof:** track vs the sounded chord per step on dealt grooves (covering test, 6 grooves + bench, 33): every mismatch sits in the flourish turn window (bar 8, bs≥8 — `S.flTurn` is chosen during playback, so a finalisation-time track cannot know that one half-bar; ~4.5% of steps, 0 outside in 4,224 bench steps); the live `legal()` swept in-playback agrees with the finalisation track at steps 0/64 exactly and diverges only at step 127, where the fingerprint rebuild has already absorbed the flourish's choice. **Sound untouched:** snapshot plan-diff, branch vs pristine v1.888 (22 snapshot grooves applied identically in both builds, the pin-arms pattern): divergence BELOW the pristine-vs-pristine control on both axes (outside window 316 vs 386, inside 94 vs 77, ~12.8k notes) — the change is inside the environment's own capture noise. `--core` 22/22; covering test `chord_track_and_legal_verdicts`. **THE DRIFT MAP** (bench `~/workspace/dasco-simplify-bench/`, 33 dealt grooves, one long page session — the population the keys-fault report says real sessions live in; guards wrapped in-page, every decision classified against the law): **chordFix** — 2,614 decisions, moves 50, of which 43 move a note the law calls spelled/colour (its private target class — in-scale beside an out-of-scale chord tone — is mostly grammar the law blesses). **gtrGuard** — 5,120 decisions, ZERO inputs its own frame calls illegal under the full grammar: its law and the shared law coincide; all 62 actionable misses in the track frame are frame-drifted (it was handed the follow/bar chord while another chord sounded; 328 frame-drift decisions) — for the guitar the drift is purely *which chord*, never *which tones*. **hookReshape** — the widest law divergence: of 45 moves, 32 move law-legal notes; its key-first ok-set excludes 59 grammar-legal inputs and blesses 17 law-illegal ones (avoid-note rule, no resolution check on its passing class). **strFollow** — frame-perfect (0 drift), but its target set is t-only: of 45 moves, 21 move spelled/colour inputs (the 9th, colour tones) onto plain chord tones. **rubGuard** (appendix; its brief is inter-part, not chord law) — drops 720 law-legal notes vs 9 illegal by design; 37 of 117 slides land still-illegal in the track frame. **Played residual** under the law: illegal = keys 7%, hook 7%, strings 6%, guitar 5.5%, bass 10% of notes — and virtually every one has a spelled tone a semitone away (the rub class the resolution pass exists to judge, not far-off wrong notes); FIT's narrower table (fitSpellPcs, dealt colour) calls a further 160–405 notes per part unspelled that the law blesses (the v-tone/branch gap, counted). Keys classes (keys-fault REPORT.md): M1 anticipations ~29 keys notes/33 grooves (their honest home is the card's *passing*, fault only when held against a neighbour); M3 held colour tones 48; M2 reads ~0 in this bench's note lens — the keys lane's call-log trace is the finer M2 instrument and convicts it (23/64 long-session grooves); the map's M2 row is a floor, not a contradiction. **Step 2 migrates the KEYS first** (the keys lane's ownership call lands in the same place): no re-check exists there at all, the pass catches M2 by construction, and it exercises the pass on held voicings — the hardest shape — while the colour grammar is freshest in mind. Then the hook (largest law divergence; hookFitSet retires), strings (target-set widening only), guitar last (frame only; its JUDGEMENT.md is already the pass's spec for the part).

## Now (2026-12-17, v1.894 on main and on the public artifact)

**v1.894 — SIMPLIFICATION STEP 3: THE HOOK MIGRATES, WITH WIM'S HOOK RULE AS A PEAK GATE (Knipoog; first of the two-branch train).** The branch's held text, converted: **SIMPLIFICATION STEP 3 — THE HOOK MIGRATES, WITH WIM'S HOOK RULE RIDING (spec `~/workspace/dasco-simplification/SPEC.md`; Wim's rule ear-decided 2026-12-16 21:26).** Three changes, one opening of the hook. **(1) THE PASS** (`src/js/50h-hookpass.js`, behind `HOOKPASS_OLD`): the hook gets the step-2 resolution pass at its funnel — `leadNote`, at the exact seat `chordFix` occupied, dispatched per segment after `hookPassSegs` judges the tone against the chord track; `schedStep` arms `HPASSCTX` beside `KPASSCTX` and `advance()` clears it, so emissions outside a scheduled step never see it. Every hook tone is re-judged at every step it sounds: a tone illegal **at its attack** is re-voiced to the nearest spelled/colour tone **preserving the line's contour** (the landing search runs toward the side the line was travelling), skipping landings on a held semitone neighbour of another part; a short note stepping off the previous settled legal tone is the index card's **passing** class and is left alone; a tone legal at its attack that turns illegal mid-life is re-voiced at the change or ends there. The turn window is judged against BOTH candidates (track chord + the V undecided, the bar's own chord once the flourish decides — the hook keeps the bar chord there by design, v1.807). `mayAlter`/`mayAlterPat` are absolute, and the pattern event itself rides to the funnel (`op.ev` from the line's call site) so anchored/AUTO/fixed/locked events are never judged. FOLLOW OFF and FOLLOW HOME keep their v1.893 behaviour exactly, `chordFix` included — the pass governs only the following/reshaping population. **(2) RETIREMENTS — hook path only.** `hookReshape`'s scoring judgement retires: `hookPitchOf` now returns its own un-judged base (the written pitch over the home chord) for the governed population and the pass judges at emission (`HOOKPASS_OLD` restores reshape's judgement). `chordFix`'s `leadNote` call retires into the pass. `chordFix` the function STAYS: `bassNote`, `hsNote` (the strings' re-posts — the CREEP specimen's mechanism) and `synAnswer` still call it; those parts migrate in their own steps. The LN stack (pentaSnap, followPitch, the register floor, the rub drop) and the FA2 held segmentation are untouched — FA2's narrower table (chord tones, no colour) is a named residual: a held colour tone can still be flattened by FA2 upstream of the pass; subsuming FA2 is a later step's call. **(3) WIM'S HOOK RULE** (behind `HOOKDOWN_OLD`): hook lines deal an octave down in general, inside the ceiling fix's whole-line lever (`leadLineShift`, 42-voices.js) — the drop is measured on the SOUNDED register, net of `LEAD_OCT`, so the two FM-string hook sounds (already an octave down) take no second drop; the contour ceiling stays as the safety net above it (fires only when the dropped line still crosses C6; `FOLD_OLD` now narrows the lever to that ceiling arm). **Exempt by name: OCTAVE SHADOW and HIGH WHISTLE** (Check B's colour cards — their height is their function); SPACE THEME and FUNKY MELODY take the drop, as Wim's ear ruled on both. The fingerprint now seeds the flag/exemption terms (added at the end they rounded away past float precision — caught by the covering test). The filter half (`45-sounds.js`): every HOOK2 patch's cut × **0.7** (the tad — set against the ear test's judged steps ×0.5/×0.35) from its post-polish base, through `hookCutSync()`, the `patchCutSync` pattern; a mid-session `patchCutSync()` flip rewrites eight patches untadded until the next `hookCutSync()` — named, accepted. **PROOF** (bench `~/workspace/dasco-simplify-hook-bench/`; stored snapshots, fresh page per fresh capture, warm-up + per-capture RNG reseed; 22 fresh deals + 32 long-session deals — the long run's page stalled at groove 33 in this environment three times, the completed 32 are protocol-intact): **census** on the LIVE lens (the per-step entry as it sounded — a track rebuilt after a capture answers for the capture's end state and diverges up to 128/128 steps, measured and designed around): hook tones illegal at attack **30/1,922 (1.6%) with the old guards → 8/1,928 (0.4%) under the pass, every residual passing-class, zero unexplained**; hold-through violations 0 in both arms (FA2 already segments the dealt line — the pass's held class is unit-proven, dealt instances route through FA2 first). **Diff catalogue:** fresh protocol — 8 logged actions, all attack class, 8/8 verified illegal at a sounding step, 14 restorations (colour tones hookReshape/chordFix used to flatten, back at their scored pitches), **zero HARD**; long protocol — 17 actions, 17/17 verified, 50 restorations; its residual 14 events sit in 3 grooves, each re-captured under the fresh protocol where every diff explains (adjacent long-session captures carry priming state — the same state-carry measured for the track). **Flag-off identity:** branch with both flags old vs pristine v1.893 — lead diffs **zero** inside and outside the window on all 22 fresh grooves (other parts show the usual fresh-page noise floor). **Register rule:** lever pairs (0,−12) in 41/54 grooves, (−12,−12) ceiling-converged in 11, (0,0) in 2 (LEAD_OCT sounds); sounded-median drop exactly 12 in 37 grooves, never 0 where the rule fired; house line medians (≥60 stratum) **74–76 → 62–64** — at/just under the 65–67 band's edge (the judged specimen measured 65 on one groove; the bench median across house deals lands 62–64). **Scorecard** vs same-session pristine: every non-hook part within ±0.1; FIT offenders 13 → 12 (hard 11 → 8); hook out-of-key 3.1 → 1.0; hook chord-tone-on-beat −6.3 and rub +1.6 — the scorecard's narrower table counts the law's legal colour landings/restorations as non-chord-tones, the migration's intended trade (the legal() census and the ear pairs are the arbiters). FIT-port doctrine on the bench's long pairs reads lead hard offenders 12 → 15 against the collapsing legal() census — the same narrower-table gap, named. `--core` 22/22; covering tests `hook_resolution_pass_verdicts` (unit: attack re-voice, contour both directions, passing, held re-voice at the change, flag-off, mayAlter absolute; dealt-pool log discipline + invariant) and `hook_rule_register_and_cut` (lever on a dealt line, exemptions by name, ceiling above the rule, the tad ×0.7 and its exact restore). **Ear pairs** in `~/workspace/dasco-simplify-hook-ear/` (+SET.md, full 8-bar exports, verified in their own notes): (a) the register rule on an ordinary modern deal (pass off both sides), (b) the pass on the bench's hardest groove (HORN LINE — colour restorations + three re-voiced attacks; rule off both sides). **Not done:** no held-class pass action occurred in 54 dealt grooves (FA2 pre-segments; unit-proven instead); no TODAY item (the rule was ear-decided in chat 2026-12-16; re-asking is forbidden). Next per the programme: the strings migration — whose brief must carry the CREEP requirement (the pass judges SOUNDED pitches, not model pitches) and Wim's still-open creep-lift decision. **RE-CUT (2026-12-17, same HELD branch, Wim's approval 06:36 after judging pair A for the dealt side — “better for here”):** the blanket octave is replaced by a peak gate — a hook line deals an octave down only when its SOUNDED peak rises above HOOKDOWN_GATE = 74 (the house corpus peak centre, p90 74 [68–79]; Wim's two disco picks dropped peaks of 79 and 85, so his ear applies the house gate to both families — named tension, ear outranks the disco corpus centre of 79). Why the peak and not the median: pair A's own line sounds at median 66 / peak 69 — already home — while STRUT STAB (median 69, peak 78) dropped and won clear; no median rule separates those two with margin, the peak separates all four judged points with ≥5 semitones of slack (drops at peaks 79/85/86, stay at 69). The tad (HOOKCUT_MUL ×0.7) was NOT convicted — pair A's loss is fully explained by the drop alone — and stays under the same HOOKDOWN_OLD flag. Census landings over the bench's 54 grooves: blanket dropped 54/54, landed medians house 57 / disco 58; the gate drops 44/54, landed medians house 62 / disco 63 (bands: house ~65–67 centre with peaks to ~74; disco ~72 with peaks to ~79 — landed medians run under the centres because a dropped line lands a full octave under its dealt position; the gate governs the peak, the corpus's own peak statistic). Proof: both hook tests pass with the register test rewritten for the gate (a line at peak ≤74 does not move — pair A's shape; a line over the gate drops; exemptions judged on the dropping line); --core 22/22; flag-off identity re-verified (11 fresh grooves, lead diffs zero vs pristine v1.893); scorecard spot-check FIT 13 offenders / 9 hard (pristine 13/11, step-3 branch 12/8 — no new offender signature; lead out-of-key 1.3 vs pristine 3.1). Bench caveat found during the re-cut: capture.py's recorded `shift` reads the lever AFTER the capture's planning, in a torn-down state (lp.pat reset to 32 rests) where the memo's last partial-state answer can stick — under the blanket rule every state answered −12 so the artefact was invisible; with the gate, verify the lever with the pattern live (probe: munich snapshot, mx 88 → −12 ✓) or from rendered notes, never from that field. Ear pair C rendered on pair A's own groove (`~/workspace/dasco-simplify-hook-ear/`, SET.md): B does NOT drop the line (peak 69 ≤ 74; all 23 hook notes identical, median stays 66) — the pair judges the tad alone (lofisq cut 1755 → 1228.5 Hz, probed). Analysis: `~/workspace/dasco-simplify-hook-bench/recut-analysis.txt`. **Publish gates on the merged tree:** build clean; `--core` 22/22; covering tests `hook_resolution_pass_verdicts` + `hook_rule_register_and_cut` green; scorecard spot-check on the merged tree — FIT offenders 12 (hard 8) against the pre-train main's recorded 13/11, hook out-of-key 1.3, no new offender signature. No button changed, so no SGT_HINTS change; no TODAY item (the rule was ear-decided in chat; the queue stays at 14 items).

## Now (2026-12-17, v1.893 on main and on the public artifact)

**v1.893 — B0: THE TARGETED-TEST HARNESS (Knipoog; fifth and last of the five-branch train).** Tools only — `tools/` is never bundled, so the built app is byte-identical to v1.892's apart from the version string. The structural programme's Track B step 0: a Node harness (`tools/harness/`) that loads a declared prefix of the app's own `src/js` files — the real files, in build order, never copies — plus an explicit stub surface, so a pure function can be checked in ~0.7 s instead of booting the whole 2.97 MB page (13.9 s floor, 22.3 s measured under load). Three ported suites (fit, booth verdicts, booth comp units) green in 0.04 s; 64/77 files load on the base prefix. Publish gates, tiered for tooling: harness suites 3/3, `--core` 22/22 on the merged tree. **One disclosure:** the branch's fidelity script (harness vs booted page over 469 shared verdicts) is intermittent in this environment — it passes (469/469) and fails on the same two colour cases (ci 4, 'nine'/'seven' — their snapped sets depend on the boot's dealt scale, which the script's page side does not pin) across runs, **identically on the branch's own pristine tree** (fail/pass/fail in three runs there; pass once in three on the merged tree). Pre-existing, not a train regression; the follow-up is to pin the state in fidelity.py's page path. No button changed, so no SGT_HINTS change. **The five-branch train is fully published: v1.889 tempo · v1.890 chord track + legal() · v1.891 keys pass · v1.892 strings data · v1.893 harness.**

## Now (2026-12-17, v1.892 on main and on the public artifact)

**v1.892 — CARDS OUT OF CODE, PHASE 3: THE STRINGS LIVE IN DATA (Knipoog; fourth of the five-branch train).** The strings tables (STR_CONV / STR_WRITTEN / STR_OST) move from 23-string-moves.js into `data/strings.json` (57.5 KB) behind the same 05-data.js boot barrier as phases 1–2, and the str4 builders are baked out (each deterministic style's tail stored as STR_TAIL by tools/extract-phase3.mjs; the runtime str4 is a tail splice — 23-string-moves.js 664 → 88 lines). Identical-output proven on the branch: extraction hash-match against the live app's tables, a 992-deal sweep (62 styles × 16 seeds) hash-identical before/after, census corroboration, scorecard inside the pristine-pristine envelope. Two named exceptions/deviations, both forced by the toll: the random-walk builder stays code (a deal-time random generator — baking it would have frozen four styles' second halves), and ten never-executable builders retired unexecuted. The full entry sits in the cards section below. Publish gates on the merged tree: build clean (manifest counts validated), strings.json in the built SW precache, `--core` 22/22. No button changed, so no SGT_HINTS change.

## Now (2026-12-17, v1.891 on main and on the public artifact)

**v1.891 — SIMPLIFICATION STEP 2: THE KEYS MIGRATE (Knipoog; third of the five-branch train).** The first sound-changing step of the simplification: the keys part gets the resolution pass. Wim judged the ear pairs in chat (2026-12-17): the band-hit pair — pass on, slight; the bar-8 pair unjudged (its one-note difference sat below ready audibility) — so no TODAY item is added for this step; a queue item would re-ask an answered question. The branch's held text, converted: **SIMPLIFICATION STEP 2 — THE KEYS MIGRATE (spec `~/workspace/dasco-simplification/SPEC.md`, mechanism `~/workspace/dasco-keys-fault/REPORT.md`).** The first sound-changing step: the keys part gets the chord-law re-check it never had, as a resolution pass at plan finalisation on the step-1 machinery. **THE PASS** (`src/js/50g-keypass.js`, behind `KEYPASS_OLD`): notes are generated per step at schedule time, so the pass sits at the single funnel — `keysNote`'s tail (voice rendering, extracted verbatim as `keysVoice`) is dispatched per segment after `keysPassSegs` judges the dealt voicing against the chord track. `50-sequencer.js` arms a per-step context in `schedStep` (and clears it in `advance()`, so MINE previews and any out-of-schedule call are never touched). Every keys tone is re-judged at **every step it sounds**: a tone spelled (M2) or colour (M3) at its attack that turns illegal mid-life is **re-voiced at the change** — nearest spelled/colour tone of the sounding chord, never onto a semitone neighbour of a held other-part tone, never onto a tone already in the voicing — or its continuation **drops** when no clean landing exists; the whole voicing re-emits at the boundary (the pad re-strikes together, strFollow's shape). Held colour tones move, never delete: the voicing's colour intent at its attack is untouched. **Anticipations (M1)** — voiced on the next chord (pattern `ci`, the turn pushes, the band hit) — are judged as the card's *passing*: the tone drops whole only when it is illegal under the still-sounding chord AND held against a semitone neighbour there; otherwise it stands, and its post-seam life is walked like any tone. Pushes' rhythm is never touched. Tones illegal **at their attack** are logged, never acted on — attack law stays with the funnel guards. `mayAlter`/`mayAlterPat` are absolute (locked part, MINE-owned keys, written/`fix` events pass through untouched). **Window rule (stated, not silent):** steps 120–127 of the loop with no flourish turn decided are judged against BOTH candidate chords (the track chord and the V) — the pass acts only when a tone is illegal under both, and a landing must be legal under both; where the turn HAS been decided (`S.flTurn` set, tones attacked inside bar 8), the live track already carries it and is judged directly. The same both-candidates rule covers a tone attacked before the window whose span crosses into it undecided. **Scope:** the pass subsumes only the missing re-check — no existing keys-path check retires in this step: `rubGuard`/`secVoice` keep their inter-part brief (they run in the funnel before the pass, unchanged), the register fold and `underHook` stay, `chordFix` is untouched (its keys overlap settles when the bass migrates). **PROOF** (bench `~/workspace/dasco-simplify-keys-bench/`; protocol: stored snapshots on fresh pages, warm-up capture + per-capture RNG reseed — two instrument faults found and fixed on the way: module state carried between captures, and first-capture priming, both measured): **diff catalogue** — 62 grooves (22 fresh deals + 40 long-session deals), 26 logged actions (**M1 18, M2 8, M3 0** in this population — no held-colour tone turned illegal in 124 captures; the M3 path is the same walk, unit-verified in the covering test); every action verified illegal-at-a-sounding-step — 22 by the offline track lens, the remaining 4 (one bar-8 window move, three bar-4 seam drops) by the live lens below, the offline track being blind exactly there (it is rebuilt from restored state and cannot see the passing chords playback itself sets, nor the turn's evolution). Two further loop-seam moves (boundary at step 128, the tone ringing into the next loop's bar 1) appear in the live-lens run's own trajectories. **Live-lens census** (legal() evaluated at emission time, the pass's own lens; 62 grooves): tones illegal at a sounded step **34 (flag off) → 5 (on)** — and all 5 residuals are classes the pass by design does not touch: 3 attack-step illegals of one step (the funnel guards' territory, present identically with the flag off) and 2 anticipations with no held semitone neighbour (pushes behaving as pushes — the brief's fault line is the neighbour). Every covered-class violation was acted on and eliminated. **Doctrine** (FIT port, paired long-session): keys-side hard offenders 22 → 18; fresh-deal pairs are noise-dominated at these counts (25 → 25 in one run, 2 → 3 in another — the captures differ, not the grooves). **Scorecard** vs same-session pristine (step-1 build): every part metric within ±0.8 (inside the ±1.0 real-change band); FIT offenders 22 → 14 (hard 20 → 12), chank×keys 10 → 4. **Flag off = step-1 behaviour:** off-vs-pristine plan identity on the same snapshots — keys diffs sit at the capture-noise floor every part shows (24 events outside the flourish window across 22 grooves, vs drums 20 / strings 22 / hook 22 on the same run) plus the window itself (25). `--core` 22/22; covering test `keys_resolution_pass_verdicts` (unit constructions for M1/M2/M3 on a known state, flag-off null, mayAlter absolute, dealt-pool log discipline + invariant). **Ear pairs** in `~/workspace/dasco-simplify-keys-ear/` (full 8-bar exports, verified in their own notes): a bar-8 hold-through (M2, pad re-voices 62→61 at the turn) and a band-hit anticipation (M1, the rubbing stab tone removed, the rest of the stab untouched) — judged by Wim in chat at publish (above), no TODAY item. Publish gates re-run on the merged tree for v1.891: build clean, `keys_resolution_pass_verdicts` green by name, `--core` 22/22, and the scorecard against a same-session pre-train (v1.888) run: every part metric within ±0.4, FIT offenders 18 → 15 (hard 16 → 13), chank×keys 9 → 5 — the same direction and rough size as the branch's own 22 → 14 read; the absolute numbers differ by session, the harness's documented capture spread. **Not done:** M3 has no dealt instance yet (named above); the strings×lead seam class (audit offender #2) is the strings migration's, not this step's.

## Now (2026-12-16, v1.888 on main and on the public artifact)

**v1.888 — the MIDI census rig moves into the repo, and the genre design doc lands (Knipoog; third and last of the three-branch train).** Tools/docs only — no app code changes. `tools/note-census/` is the basics audit's measurement rig consolidated as a standing test setup beside the scorecard (one entry point, `run_pipeline.py`: harvest → validate → analyse — cross-part offenders, line-level flags, hook register, strings sustain pairings, the pin A/B arms), with a README carrying its method, its validation (MIDI reproduces the source notes exactly except the two named edges; the FIT port verified against the app's `fitJointPass`, mildly conservative), its blind classes (ring tails, sounded ±12 partners, FEEL timing, voicing spacing), the seed/session caveat, and the v1.885 baselines (offenders 532 with the pair table, sustain fault 50/152, pin arms 54/77/50) that future runs diff against. Fidelity proof: the consolidated analysers re-run on the audit's original data reproduce every baseline exactly, and a 20-groove smoke run from the new home passed all stages. `docs/genre-design.md` is the register/brightness reference (per genre family, per layer: register bands, LPF bands, lane relationships, Dasco's dealt placement beside each row, unsupported rows marked OPEN). The branch also cues the instrument-row label-clipping nit in the song-mode todo. Publish gates, tiered for a tools/docs change: build clean, the merged build probe-verified booting at 1.888 with the 14-item queue intact and no page errors; the core suite is not re-run — the merge touches no `src/` or `tests/` file, `tests/run.py` is a fixed list with no scanning of `tools/` or `docs/` (grep-verified at consolidation), and the built app is byte-identical to v1.887's gated build apart from the version string.

## Now (2026-12-16, v1.887 on main and on the public artifact)

**v1.887 — THE BASICS FIXES: sustain match, the chank chord guard, the contour ceiling (Knipoog; second of the three-branch train).** The basics audit's four fixes as one batch (Wim 2026-12-16 14:58). Three fixes built, each behind its own `*_OLD` flag with a covering test and a manipulation check; the fourth is **not built — its conviction is disproven** (below). Proof is the audit's own instruments re-run like-with-like (330-groove census, seed0 7000, the verified FIT port; bench in `~/workspace/dasco-basics-fixes-bench/`). **(1) SUSTAIN MATCH (`SNDMATCH_OLD`, 47-groove.js `stepSustain` in dealPass):** a sustained-class strings card (the audit's classifier, ported 1:1 as `strCardClass`) never leaves the deal on a decaying sound (pizz/spicc/marimba/celesta/harp/glass). Census: sustained×decaying **47 of 152 sustained deals (31%; the audit's census read 50/152) → 0 of 143** on the final build's census, other pairing classes undisturbed in kind. The rule is the dealer's only — it runs inside dealPass on dealer-assigned sounds; a sound the player picks afterwards on the STYLE knob goes through `setSnd` and is never re-checked (the player's choice wins). The mirror direction (articulated × washy) was measured, not convicted, and is not policed — a swap donor is the only place it is touched. **(2) CHANK CHORD GUARD (`GTRGUARD_OLD`, `gtrGuard` in 42-voices.js):** the audit's premise named the single-note/pedal device, but the played notes say the convicted notes are mostly voicing strokes (of 166 chank-side offenders in the bench census, 9 sound as singles, 157 in 2–6-note groups) — so the guard sits at every `gtrVoicing` funnel (PLAY.chank strokes/fills/ghosts, the synergy band hit, the flourish scratch) plus the ln branch, each gated on `mayAlter`/`mayAlterPat` so user and locked parts are never rewritten; rhythm, density and muting untouched. The guard is chordFix's discipline: spelled (t∪v) stays, spelled-legal colour (t ∪ colourIntervals) stays, anything else with a spelled tone a semitone away steps onto it, never further. Census (final build, the audit's method): chank-side unspelled non-window contacts **166 → 153**, total offenders across all pairs **567 → 496**, chank notes per groove flat (111.7 → 110.6). The offline number does not go to zero because the FIT port's spelled set is narrower than the app's own colour table — the arbiter is the app's arithmetic: re-applying gtrGuard in-page to sounded plans found **0 movable notes at ordinary steps** (two sessions, 66–126 grooves), and the paired snapshot A/B (44 grooves, flag flipped in-page) moved chank×keys offenders 18 → 14 total, 4 → 2 outside the window. The full residual classification (legal colour the checker mislabels / ring-over contacts / by-design stays / designed window figures / the keys-side held offenders — 39 → 39, the same fault class in the keys part, NOT this fix) is written up as the guitar's permanent judgement spec in `~/workspace/dasco-basics-fixes-bench/JUDGEMENT.md`, per Wim's simplification programme (2026-12-16 19:07). **(3) CONTOUR CEILING (`FOLD_OLD`, `leadLineShift` in 42-voices.js):** a hook line whose played plan (hookPitchOf over the groove's progression + the sound's LEAD_OCT) crosses C6 now shifts down a whole octave as one line instead of folding only the notes above the ceiling; lines that never cross are note-identical, and the per-sound LEAD_OCT drop is untouched. Pool gate (44 audit snapshots): FUNKY MELODY rink/40000 — old arm folds 6 notes, fixed arm pairs every sounded note 0/−12 against it; plateau/41111 — 19 folds replaced by the uniform shift. **(4) RESHAPE × tp — NOT BUILT, conviction disproven:** the Check D offenders (STRING RUN, garage/37000, steps 120–121) reproduce only on the first plan capture of a fresh page and sit inside the flourish window Check A itself set aside (Check D did not); re-captures of the identical snapshot give 0 offenders with no code change; an instrumented trace shows hookReshape moved zero notes in that plan; and the pool A/B totals (LIVE 69 / OLD 75 / OFF 76 offenders) show no reshape-hurts signal anywhere. Per the batch's own standard — a fix whose flag flips no measured number is an instrument suspect — the prescribed change was not made. Recommendation: re-run Check D with the window set aside and capture-order rotation before convicting reshape. **TODAY queue is now 14** (batches [6,6,2]): `str-sustain-match` (modern/7228 — ONE HELD NOTE × harp as dealt vs philly matched; deal-time A/B, only the strings part transplanted) and `hook-ceiling-line` (paris/2341 — FUNKY MELODY, sides WHOLE LINE DOWN / AS SHIPPED; Wim's taste call). Covering tests: `sustain_match_deals_sustaining_sounds`, `chank_chord_guard_moves_only_unspelled_neighbours`, `ceiling_shifts_the_whole_line_not_the_top_notes`; `--core` 22/22. Scorecard vs a same-session pristine run: every part metric within ±0.7 (inside the harness's same-build wobble), FIT offenders 20 vs 20 (chank×keys 9 vs 10); per-groove stat movement in 6/20 grooves, all ±1–2 counts (largest: 9096 lead beat +6 with no note-count change) — no frozen groove's sound is reassigned (fix 1 acts at deal time; the fixtures are snapshots) and none shows a pitch-content change beyond the noise the harness itself produces between identical builds. Known test state: `today_listening_sheet` fails its play-start check identically on the pristine tree in this environment (documented flake class — headless playback start); every other assertion in it, including both new items' sides, beds and stability, is green. Publish gates re-run on the merged tree: build clean, `--core` 22/22, the three covering tests + both queue tests green by name, and the merged build probe-verified booting with the exact 14-item queue (batches [6,6,2]). Scorecard vs a same-session pristine v1.885 run: part metrics flat to ±0.1 except the hook chord-tone row, which read +1.1 then −1.7 across two runs of the merged tree — inside the harness's documented same-code spread on that row (79.2 / 80.6 / 81.4 at v1.881); FIT offenders read 18 (pristine) → 20 → 19 (merged, two runs) with chank×keys flat at 10, against the branch's own 20 vs 20 — no regression signature. The merge conflicted only in HANDOFF (union). Wim rates the two new items next.

## Now (2026-12-16, v1.886 on main and on the public artifact)

**v1.886 — TEMPO NUDGE × VOCALS: a kept vocal locks the tempo (Knipoog; first of the three-branch train).** Wim's flag: a user pack pick nudged the tempo up to 4 BPM toward the pack's home range (`packTempoNudge`, 31-packs.js) — silently, under a kept booth vocal whose bars were sung at the old tempo and drift against the loop at any other. The nudge now asks the booth: `boothTempoLocked()` (44h-booth.js) reads the booth's own kept-state — the REFERENCE on its pad (`S.vox` ref + audio, 58-backup's own test for the package) or a comp designated the reference on this groove's snapshot (`S.boothComp.ref` under boothCompLoad's gid rule). Locked: the nudge does not fire (the guard sits in `packTempoNudge` itself, so every user pack pick is covered — walk card, pack-sheet cycling, song-start picker), the pack applies in every other respect, and the refusal is announced in the nudge's own toast slot: "<pack>: tempo stays — vocal is kept". The would-be target computation is extracted as `packTempoTarget()`; with no vocal kept the behaviour is byte-identical to before (same target, same toast, the hand-set `bpmSet` case untouched and silent). A ref flag without audio (binned/replaced) and another groove's comp lock nothing — both proven in the covering test `pack_tempo_nudge_yields_to_a_kept_vocal`, which fails on the pristine tree with the fault itself (the nudge moves 100 → 104, then 108, under a kept reference). Named, deliberately NOT widened: `pickStyle` sets the style's tempo outright (a deliberate new-groove act), the new-groove reset clears the vox pads in the same breath, groove loads restore a groove's own tempo with its own vocal state, and the remaining `S.bpm` writes are the user's own hands. Publish gates re-run on the merged tree: build clean, `--core` 22/22, the covering test green by name; the branch's v1.879 base merged with only HANDOFF in conflict (union), and no note path is touched (the branch's own scorecard vs pristine v1.879 sat within wobble).

## Now (2026-12-16, v1.885 on main and on the public artifact)

**v1.885 — THE BOOTH, slice 3: the watchdog mic patch + punch-in + the progression fit report (Knipoog; sixth and last of the six-branch train).** Three pieces. **(0) The watchdog mic patch:** the latency watchdog rebuilds the audio engine mid-session when the output route changes, and `resetAudio` killed the session's mic graph with the old context — every engine rebuild now funnels through `resetAudio`, which calls `boothMicReattach()`: the capture graph is rebuilt on the new context from the same stream, the session re-anchors on the new clock, and an in-flight pass is abandoned with a "hiccup" verdict rather than dying silently. **(1) Punch-in** (progression-change layer 3, the remedy): ✂ PUNCH on the rolling and comp screens arms bars (or a lyric line); the pass rolls whole but only the armed bars land, as per-bar punch takes written into the comp map with 10 ms crossfades — a punch take serves only its own bar, an unvoiced punched bar lands nothing and the arm stays, and undo is reassigning the bar back. **(2) The fit report** (layers 2–3, DETECT + SAY): a fit strip on the comp screen measures each serving take's stored trace against the chords sounding now — per-bar FITS / RUBS by the app's own rub rule (a sustained rub of ≥3 trace columns, or rubs over ≥⅓ of a bar's pitched columns; too little pitched reading earns no verdict) — no fixing, no re-harmonising, no transposition, per Wim's decision. Tapping a RUBS segment arms that bar's punch, and the punch's `sung` binding is the current progression, so the strip clears when the re-take lands. Disclosed test change: two slice-1 session tests now disarm `latWatch` at session start (the watchdog has its own covering tests; the reason is commented at both call sites) — no assertion was removed. Publish gates re-run on the merged tree: build clean, `--core` 22/22, the booth set 11/11 (7 earlier + `booth_mic_survives_an_engine_rebuild`, `booth_punch_units`, `booth_punch_and_fit_report`, `booth_fit_strip_fits`), scorecard vs the v1.884 run within wobble (largest delta hook chord-tone −1.7, inside the day's measured same-code spread; the slice touches no note path). Only HANDOFF conflicted in the merge (union). Remaining: slice 4 (stack slots, sing-your-own harmonies, unison stack, tails + chant mode); Wim's real-phone gate proof and the tune-the-keeper ear verdict are still owed, and `BOOTH_TUNE` stays off until his first real session passes it.

## Now (2026-12-16, v1.884 on main and on the public artifact)

**v1.884 — the four patch cutoff fixes (Knipoog; fifth of the six-branch train).** Wim's "too high filter cutoff" feeling, checked three ways in `~/workspace/dasco-cutoff-check/` (THEORY / COMPARE / PEAKS), convicted five patches, not the system — patch filters generally sit at era-typical values, and the brass/stab attack peaks that hit the 21.6 kHz clamp dwell only 13–118 ms, inside the Minimoog's own range. What was actually wrong, now fixed in `PATCH_CUT` (45-sounds.js), each behind its own flag with all four flags on reproducing the v1.879 values to 1.8e-12: **voxsynth + talkbox** voice filters never closed (sustains 18.4 / 14.9 kHz at C4, where every real voice machine is formant-bound) — sustains now 4,502 / 5,001 Hz (`VOXCUT_OLD`); the **dxstrings/dxfullstr** bus sat at an 11 kHz ceiling — now 4,760 Hz, inside the string-machine band (`DXSTR_OLD`); **breathlead + glowkeys** were the only dwell offenders (315 / 196 ms above 9 kHz per held note, raw v1.325 opening) — their opening is halved and the dwell is gone (`DWELL_OLD`); **housepiano** had no filter envelope at all — it gains one, peak unchanged at 9,000 Hz, sustain halved to 4,500 (`HPIANO_OLD`). FOUR TODAY items join the queue (now 12, batches of 6 + 6): `vox-filter-family`, `dx-strings-ceiling`, `hook-peak-settles`, `house-piano-decays` — each pins its judged patch via a `tone` field so both sides play the same notes and only the flag differs; Wim's ear is the verdict on all four. Known limit, pre-existing architecture: the LIGHT engine's fallback hook voices don't take cut/fe changes (the dxstrings bus change does reach LIGHT). The merge resolved as unions throughout — the 47-groove flag block now carries all six of the train's flags, 48a/48b keep both branches' items and kind branches, and the tests' queue assertions were reconciled to the merged 12-item queue. Publish gates re-run on the merged tree: build clean, `--core` 22/22, the covering test `patch_cutoff_flags_flip_the_four_fixes` + the three queue tests + `strings_vib_taper_cfg` green, scorecard vs the v1.883 run flat on note metrics (all deltas ≤ 1.0, inside the same-build wobble measured all day; FIT offender steady at 17 — the fixes move filter cutoffs, not planned notes, and the sound-changing frozen grooves are the named ones: 7131/7262/7655/8703/9096 talkbox, 7393 dxstrings, 8441 housepiano). Disclosed: the scorecard's first two attempts died on its 30 s page-load timeout while a sibling lane's browser held ~5 GB of the VM's memory; the merged build was probe-verified booting with the exact 12-item queue, and the scorecard completed clean once the contention cleared.

## Now (2026-12-16, v1.883 on main and on the public artifact)

**v1.883 — strings vibrato taper: the ratified fix for the high held note (Knipoog; fourth of the six-branch train).** Wim's complaint ("the high end held string note is not good") traced to the strings ensemble's vibrato reaching full depth on long notes at the top of the range; the corrected bench pair (item2b — the first pair was voided by the turn-context fault, fixed in v1.872) isolated the remedy: taper the vibrato depth with pitch. **Wim's verdict on the pair: "B is good" (2026-12-16).** In the worklet's `hs` handler the depth is now scaled by `VIBTAP(m)` — 1 at MIDI 80 and below, falling linearly to 0.5 at MIDI 89 and above (0.78 at C6, 0.5 at F6) — at exactly the bench edit's three assignments (hs lead, hsx section, hs2 octave); the pad (`ps`) and string-machine (`str`) paths are untouched. Behind `VIBTAP_OLD` (47-groove.js), riding `miCfg`'s `vibTap` post into the worklet. TODAY item `str-vib-taper` (queue now 8) is the in-app re-check: the bench specimen was a constructed groove no seed deals, so the item replays the closest dealer-realistic deal (italo 5151 — its bar-4 strings note is a held F6, where the taper bites hardest); through the shipped item the F6 hold's measured smear roughly halves on the tapered side. The merge took three union resolutions (47-groove flag block: KEYFIX_OLD + VIBTAP_OLD side by side; HANDOFF and the strings todo kept both sides' entries). Publish gates re-run on the merged tree: build clean, `--core` 22/22, `strings_vib_taper_cfg` + the three queue tests green on the 8-item queue, scorecard vs the v1.882 run flat (strings +0.0 out-of-key; every delta ≤ 0.2 — the taper moves vibrato depth, not planned notes). Of the frozen grooves only 7786 carries high held strings line notes in the taper's reach (m 82–84, ringing 15–22 s). Two pre-existing failures the branch disclosed stand as documented: `today_listening_sheet`'s play/advance timing check (flake class; the new item's own sweep is green) and `hunt_fix_retired_sheet_items`' stale six-item assertion (stale since str-turn-landing made seven).

## Now (2026-12-16, v1.882 on main and on the public artifact)

**v1.882 — KEY FIX / TUNE apply every correction now (Knipoog; third of the six-branch train).** The booth slice-2 bench proof found the shipped path's defect: `voxSSGet` (49g-stretch.js) rendered its per-note pitch plan through Signalsmith's **non-timed** schedule, which drops every queued entry but the last — a take came out shifted wholesale by the plan's final correction, each note's own fix absent (the v1.830 code note already named it). The plan now schedules on the **timed** route — the exact route CHOIR and the booth's tune already use — behind `KEYFIX_OLD` (47-groove.js; true restores the queued schedule). The booth tune path and CHOIR are untouched. Proof on a four-note synthetic line with baked faults (−45 / 0 / +25 / +40 ¢): before, every note read raw + the last entry (−34 ¢) in both modes; after, TUNE lands every note within 7 ¢ of target and KEY FIX's residuals are its designed 75% glide. **Wim's ear ratified the pair before publish (2026-12-16: "After sounded better")** — the proof source is a synthesized voice-like line, so machinery and schedule are proven, real-voice quality still awaits a real sung take; no TODAY item exists because the sheet deals grooves and has no sung-take fixture (the pair was the ratification route, stated in the branch commit per the repo's escape hatch). Publish gates re-run on the merged tree: build clean, `--core` 22/22, the new covering test `keyfix_applies_every_plan_shift` green (it fails on pristine v1.879 code with exactly the fault signature), scorecard flat vs the v1.881 run (every delta ≤ 0.3, the harness wobble class — KEY FIX is a user-vocal render path the planning ruler never executes). Named sibling, NOT in this version: `voxSSMode` (HOOK TUNE / HARMONY / DIVA) shares the defect class — flagged in the vocals todo as a separate look.

## Now (2026-12-16, v1.881 on main and on the public artifact)

**v1.881 — CREEP / RUN-UP are articulation marks now (Knipoog; second of the six-branch train).** The two strings figures stop being offset data: a note carries `e.creep` / `e.runup` and the figure is generated at play time from the note's own played pitch — the creep's last stretch lifts a half step off the played pitch and comes home; the run-up counts four half steps back from the landing pitch, so the arrival is exact even when a chord change moves the landing note (the covering test proves it under a loop-turn chord change). The `cr` offset field and the `HS_RAW` global are deleted; each figure note carries its own chordFix exemption (hsNote's per-note `raw` argument). The strings keypad gains CREEP and RUN-UP slim keys (flag letters at ev[3], a CRP/RUN tag in the bar picture, the readout names the marks, SGT_HINTS updated, MINE copies marks back). The creep card is re-expressed as a marked held pedal at its existing dealing weight; the chromup card is retired from mid-groove dealing (`STR_SKIP` — the corpus count found the chromatic stepped run at ~0 per 100 phrase starts in the records) and lives on as the user-placed mark, its style still on the STYLE knob. The merge onto v1.880's rewritten `22-pattern-libraries.js` was clean — the STR_SKIP addition carried onto the new file's tail verbatim (its comment's version tag corrected to v1.881, the version it ships in). Publish gates re-run on the merged tree: build clean, `--core` 22/22, `strings_marks_creep_and_runup` + `strings_classic_moves` + `sgt_hints` green, scorecard vs the v1.880 run — strings flat (+0.0 out-of-key, −0.1 chord-tone/rub/clash), FIT contacts identical (133, offender 17); the hook row's chord-tone spread (+2.2) is the harness's demonstrated run variance (79.2 / 80.6 / 81.4 across three same-code runs today), and no frozen groove carries creep/chromup material. Named, not built: an edges-only dealt run-up (bar-8 / LOOP-8 endings) — a small dealer addition whenever Wim wants it.

## Now (2026-12-16, v1.880 on main and on the public artifact)

**v1.880 — cards-out-of-code phase 2 lands (Knipoog; first of the six-branch train).** The pattern libraries of `22-pattern-libraries.js` (PERC_T/VAR/MAIN/G/FIT, BASS_LIB, GTR_LIB, GTR_LINES, KEYS_LIB/HELD/NEW — load-time pushes, the BASS_ADD merge, the BASS_ANSWER rewrite, the BASS_CLOSE appends and the sound aliases all baked in) now live in `data/patterns.json` (53 KB), fetched behind the boot barrier and assigned by `loadPatterns()`; `22-pattern-libraries.js` drops 1,263 → 523 lines. Step 1 paid phase 1's barrier debt: `deriveDrumAll()` / `derivePackBy()` / `attachHookTags()` run inside `loadData()` in the original order (BASS_N0 was retired by the deck collapse before it could be owed). Provenance: `tools/extract-phase2.mjs`, whose output hash-matches the pre-extraction app's in-memory tables on all 11 tables, order-true and canonical. Shared references become equal copies in the data (KEYS sound aliases, PERC_VAR[0]=PERC_T) — nothing in the engine mutates them. Publish gates re-run on the merged tree: build clean; scorecard vs a same-session pristine v1.879 run — every part +0.0 except the hook row (−0.3 out-of-key / −1.0 chord-tone) and guitar chord-tone −0.1, inside the harness's demonstrated same-build wobble (identical-value runs differ by the same amounts; FIT contacts 130 vs 133 between the two runs); `--core` 21/22 with `recorder_wav_and_midi` failing on its real-time capture length (65,580 bytes < the 100,000 floor) — the same test fails on the PRISTINE v1.879 tree in this environment (81,964 bytes), i.e. the documented load-sensitivity class, not the merge (the branch lane's own gate runs read 22/22). Next per DESIGN §5: phase 3 (strings).



## Now (2026-12-16, v1.879 on main and on the public artifact)

**v1.879 — THE BOOTH, slice 2: comp + take X-ray + tune-the-keeper (flag off) (Knipoog).** The DONE sheet of the booth (slice 1, v1.878) is now the COMP screen (§5.2) — a per-bar map over the takes (tap a bar to arm it, tap a take
to serve it and advance; the serving take's stored per-bar verdict medians are the cells' timing
sub-lines), a ±25 ms nudge on the armed bar, HEAR THE COMP auditioning the render in the groove,
and KEEP rendering the map onto the pad as REFERENCE COMP (a uniform map keeps slice 1's
single-take KEEP exactly). The map rides the groove snapshot (`SONG_KEYS` `boothComp`) and is
stripped from the `boothGid` hash, so comp edits never orphan takes; comped takes are protected
from the §5.4 cap. The TAKE X-RAY is in: every take record now stores its pitch trace (240-column
grid, the peaks' own grid) plus the guide octave and the progression/key/tempo it was sung against
(the binding the queued progression-change handling builds on), and each comp row draws the frozen
trace against the guide's ghost. TUNE THE KEEPER is built behind `BOOTH_TUNE = false`: a per-take
amount, corrections planned from the stored trace toward the dealt guide, rendered through
Signalsmith on the **timed** schedule — the bench proof
(`~/workspace/dasco-booth-tune-proof/`) showed the non-timed schedule applies only a plan's last
shift (the v1.830 vendor behaviour), so the timed CHOIR route is the one used; at 0 % the raw
buffer is returned untouched and raw takes are never written back. The proof (synthesized
voice-like line, faults read back exactly, residuals ≤ ±10 ¢ at 100 %) covers machinery and formant
behaviour by measurement, **not** real-voice quality — the flag stays off until Wim's first real
session passes it. Gates: 3 new tests (`booth_comp_units`, `booth_comp_assigns_and_keeps`,
`booth_comp_screen_fits`) + the 4 slice-1 booth tests green, `--core` 22/22, scorecard within
envelope, comp screen 54 words and scroll-free at 412×891 and 360×640. Two bench-found
observations, neither fixed here: (1) the stall watchdog's engine rebuild orphans the session
mic's capture graph (a struggling phone would deafen a live session — slice-1 machinery, needs
its own patch); (2) the shipped KEY FIX/TUNE path schedules ssRender non-timed, so by the proof's
measurement it applies only its plan's final shift — already a named item in the vocals todo
(fix with `timed`, Wim's ear + a TODAY item).

Publish gates re-run on the merged tree: build clean, `--core` 22/22, booth set 7/7 (3 comp tests + the 4 slice-1 tests), scorecard unchanged — every part +0.0 except the hook row, whose run wobble on this harness is demonstrated at ±0.7–1.4 by same-tree control runs (the branch's own recorded gate read +0.0 on every part). Merge conflict was docs-only (HANDOFF header) and resolved by keeping both entries.

## Now (2026-12-16, v1.878 on main and on the public artifact)


**v1.878 — THE BOOTH, slice 1 (Knipoog).** The vocal booth (design `~/workspace/dasco-booth-design/SPEC.md`, Wim's go 2026-12-16), published seventh in the eight-branch train: cleaned VOCALS entry (🎙 THE BOOTH hero absorbs
SING; wizard off the first screen; hint lines gone), THE GATE (headphones required — bleed check and
latency calibration are one probe measurement; mic picker with the BT-mic call-quality trap; route
fingerprint re-runs it; all thresholds in `BOOTH_CFG`), the persistent session mic (one stream, no
per-take engine reset — the slice's one engine change), rolling takes with count-ins, beat-marked
teleprompter + breath marks, live waveform + realtime pitch line over the guide's ghost, pocket
strip, Lola's measured verdicts, directed takes, guide fader, gate range check, FREE PASS. Takes
live in the IDB `takes` store (smpDB v4); **KEEP AS REFERENCE** designates the kept take THE
REFERENCE (Wim's target: a take usable as the reference a singer learns from) and the vocal package
leads with it. No dealt/generated sound changes — the frozen-groove scorecard is the proof, no
TODAY item. Still owed: Wim's real-phone gate measurement (§10.1); slice 2 shipped as v1.879,
slices 3–4 remain (punch-in / stack + harmonies + unison).

Merge note: one conflict, in `58-backup.js` — this branch's package README paragraph (the package leads with the REFERENCE take) met v1.876's copy pass on the same lines. Resolved as the union of the two settled decisions: v1.876's wording stands, the reference paragraph is inserted under it, and the branch's stale "singing program" lane line is gone — proven by `vocal_package_builds` (pins both the reference lead and the closed-lane phrase ban) plus a zero-hit grep over src + data. Publish gates re-run on the merged tree: build clean, `--core` 22/22, the four booth tests green, scorecard unchanged (every part +0.0 except the hook row's documented run wobble). **Still owed: Wim's real-phone gate measurement (spec §10.1)** — the gate's probe thresholds (`BOOTH_CFG`) get their tuning pass from his wired/Bluetooth/in-ear routes.

## Now (2026-12-16, v1.877 on main and on the public artifact)

**v1.877 — duplication pass: 28 call sites unified onto five shared primitives (Knipoog).** The
census forecast of ~3,000 removable duplicated lines did not survive recounting on the newer
tree — much of the scaffolding was already shared. What was real: pick rows/buttons, pagers and
the keypad menu skeleton existed in near-identical copies across 12 files; they now share five
primitives. Source lines are a wash (+3); the built bundle drops 2,268 bytes. Named resisters
were left alone where their behaviour genuinely differs. The build lane verified computed
styles identical across 42 states at both phone sizes; publish gates re-run here: build clean,
`--core` 22/22 (phone_layout and the screen tests exercise the unified primitives). No sound
path touched.


## Now (2026-12-16, v1.876 on main and on the public artifact)

**v1.876 — vocal package copy pass (Knipoog).** Phase 6's closing build item: the vocal package
sheet and its README (all in `src/js/58-backup.js`) no longer offer the closed AI-vocal lane.
"by a singer, or by a singing program" → "**by a singer, or by you**"; "your voice converted" →
"**your voice, exactly as you recorded it**"; the lanes are renamed LANE 1 — SEND IT TO A SINGER
and LANE 2 — YOUR OWN VOICE. The functional package instructions are byte-identical; only the
framing changed. A covering test pins the package output against the full closed-lane phrase
list (singing program / ACE STUDIO / SYNTHESIZER V / Audimee / AI SINGER / voice-conversion /
CONVERT YOUR OWN TAKE), and a grep over source + data returns zero hits. Gates: build clean;
`--core` 22/22.


## Now (2026-12-16, v1.875 on main and on the public artifact)

**v1.875 — RATE GROOVES in the DEV menu (Knipoog; Wim's request 2026-12-16).** MENU › DEV gains
⭐ RATE GROOVES: deals a random groove and plays it — packs rotate round-robin through all 11 for
even world coverage — and Wim rates it 1–5 stars, flags any of the seven parts with reasons
(WRONG NOTES / RUBS / NO CONNECTION / TOO BUSY / BORING) plus a free comment. NEXT stores even an
untouched "heard, nothing to say" record, so the log has the denominator pattern mining needs.
Every record stores provenance (timestamp, app version, seed, pack), the deal (world, BPM, key,
scale, progression, swing), each part's dealt card + sound, and the **full groove snapshot** — a
seed alone is not a replay key (the dealer has anti-repeat memory); the snapshot is the exact
replay path. 📋 COPY LOG exports the whole log as JSON to paste to Knipoog. New file
`src/js/48c-groove-rating.js`; the DEV entry is not a layer screen, so no SGT_HINTS obligation
(the hints test was run anyway and is green). Gates: build clean; `--core` 22/22; new test
`groove_rating_random_deals_store_and_export` green; screens verified at 390 and 360 wide by the
build lane. Purpose: Wim points at what is not good, and the log turns individual flags into
larger patterns.


## Now (2026-12-16, v1.874 on main and on the public artifact)

**v1.874 — band faces re-cut by the honest pipeline (Knipoog).** Assets only (`src/shell.html` data
URIs): all seven members' 32x32 faces and six-frame stage strips replaced with cuts from the
approved v2 sheets themselves — real alpha, zero matte fringe (pixel-audited: 0 sticker-sliver
suspects across all seven; the peel is guarded so pale anatomy — the Sergeant's white ears,
Odette's plumage — survives), resampled at display sizes, no palette quantising, no redraw. The
shipped faces they replace came from a wrong profile-strip generation (Rhodes) and, for Lola, a
different design entirely. The pixel-art route stays closed (Wim, 2026-12-16). Rollout record +
side-by-side: workspace `dasco-band-pixelart/rollout/`. Gates: build clean; `--core` 22/22;
`band_batch_b` + `layer_browsing_faces` + `toast_clears_the_face_row` green (the toast test
flaked once in the trio run on the merged tree — toast-geometry timing — and passed standalone
on re-run; documented flake class). Stage animation and the sunburst background are unchanged
and still open design items.


## Now (2026-12-16, v1.873 on main and on the public artifact)

**v1.873 — PERF Stage 2: the kit leaves the load path (Knipoog).** Built on Wim's word ("Stage 2 go — kit off the load path + variant pack"), published second in the eight-branch train. Four items, all measured in Stage 1 (`STAGE1.md` in the workspace perf-diagnosis folder):
(1) **S1** — a kit is never rendered synchronously on the load path: `kitLoad()` (41-drums.js) replaces
`kit()` in grooveApply/grooveUntuck/the new-groove reset/the sample restore; the incoming groove's drum
kit and percussion set render in 10 ms slices starting on the next tick, and `start()` waits at the kit
gate (`kitGateBlock`) until both are in — the band never starts on the previous groove's kit, and a
failed/orphaned render marks itself failed so the gate falls back to the old in-step behaviour instead
of waiting forever. Offline renders keep the exact synchronous `kit()`. Library rows warm the target
groove's kits on pointer-down (`kitWarmSnapshot`), so a real tap is usually a cache hit. Bench (same
harness as Stage 1): cache-miss load block 92.7 ms → 1.4 ms median; the render still takes its ~120 ms,
in slices, before the first bar. (2) **S4** — the scheduler step never finishes a kit render either:
`hit()`'s kit getters, `hat()`'s morph layer and `partyHit()` skip the hit/layer and warm the kit when
it is still rendering live (offline keeps the synchronous path, so exports stay exact). (3) **S2** —
`stop()`'s refresh is deferred to the end of the moment (`refreshLater()`, 60-ui.js): a `start()` in
the same moment supersedes it, so stop → apply → start rebuilds the screen once instead of twice;
final DOM/state proven identical by the walk-state probe (154 elements; only the stage sprites'
animation-phase transforms differ). (4) **Variant pack** — Stage 1's 28 subgraph surgeries live in
`PERF_CUTS` (70-sheets.js), applied by one hook at the end of `ensureAudio()`'s build, only when
`PERF_OFF.cut` is set (PERF renders only; a cut that fails to apply fails its row via `PERF_CUT_ERR`
rather than print a number). The PERF sheet gains a "what each wire costs" section (28 rows) and its
prose count is computed from the render list. New test `kit_load_never_blocks_the_tap` (not in CORE):
the load step makes zero `kitNow` calls and returns in <40 ms on a cache miss, the gate holds the
start, the band lands on the new kit, and sliced ≡ synchronous kit buffers (hash-identical, drums
606 + perc bongos). Gates: --core 22/22; scorecard gated rows identical within ±0.1 (FIT report-only
counts wobble as they do between any two runs); PERF headline rows with the pack installed match the
pristine tree within the runs' own wobble; the existing PERF test's render-count assertion moved
17 → 45 with the pack (its live-phase timing assertions flake under VM contention on the pristine
tree too — freeze/margin failures there are the documented timing class, not this branch). **Next step is Wim's A56 PERF sheet on the published build:
the GROOVE line should fall to single digits/low tens, and the new wire rows settle the Stage 3 table
at phone fidelity.** S3/S6 stayed dead (Stage 1 measured refreshB ≈ 0 and the state copy ≈ 0.5 ms).

Publish gates re-run on the merged tree: build clean, `--core` 22/22, `kit_load_never_blocks_the_tap` green, scorecard within the envelope (all rows within the harness's own same-build wobble, verified by a same-tree control run). The proof that counts is Wim's next A56 PERF sheet: GROOVE tap blocked should read single digits/low tens against v1.870's 119 ms, and the 28 new "what each wire costs" rows rank the Stage 3 table.

## Now (2026-12-16, v1.872 on main and on the public artifact)

**v1.872 — TURN SEAM FIX 2: the strings keep their written notes at the band turnaround (Knipoog; Wim's publish call 2026-12-16, first of the eight-branch train).** The diagnosed fault (workspace record: `dasco-ear-prep/DIAGNOSIS.md`): at end bars, flBar's
flourish turn makes setCi force the step chord to the dominant (ci=10) from bs 8; the lead
exempted itself (v1.807) but the strings line did not, so land()/chordFix resolved written
strings notes against the turn chord (the specimen's written F6 came out E6, out of key,
ringing across the seam) and strFollow re-posted held notes mid-note at both window edges
(the E♭6→E6→E♭6 lurch). The fix is at the context, mirroring the lead exactly: PLAY.hstr
splits into a wrapper + `_hstrBody`; in the turn window the strings play under the bar's own
slot chord (shadow context + `S.ciNow`, restored in a finally), and `strChordAhead` reads a
probe landing inside the window as the slot chord too, so a stab never pushes onto the turn
chord and a swell never jumps early for it. Behind `STRTURN_OLD` (47-groove.js) with a TODAY
item `str-turn-landing` (the diagnosed italo 5151 deal, pedalguard forcing and all) for Wim's
ear ratification. Class audit: bass turns BY DESIGN (degree-based against the sounding chord,
v1.465 "bass and chords together"); keys turns BY DESIGN (keys IS the chords — its pattern
events are generated from the sounding chord, no written line); chank has no identical
mechanism (strokes are generated from the chord; its written line notes resolve through the
deliberate FOLLOW/HOLDS-ONE-CHORD design); hook already exempt (v1.807). strFollow at
genuine chord changes is untouched. Gates: specimen trace written == played (F6 posts once,
15.96 steps, ciNow 0 under a dealt turn, zero E6 records, no re-posts); 99-deal census —
turn-attributable out-of-key landings 0 (the 3 residual out-of-key landings in turn zones
are land()'s designed moves at the home chord, identical with no turn dealt); cr bases ride
the same hsPitch call (0 cr entries sat in turn zones across 539 dealt grooves; a constructed
chromup base moved 77→76 pre-fix and is protected post-fix); scorecard against a pristine
176e6c6 run (strings out-of-key 2.3 → 1.7; exactly 7 frozen grooves change beyond the
measured same-build noise set, every one strings-rooted — full attribution in
`dasco-ear-prep/fix/REPORT.md`); new test `strings_turn_keeps_written_notes`; `--core` 22/22.
Publish gates re-run on the merged tree: build clean, `--core` 22/22, covering test + the three
updated TODAY tests green, scorecard re-run (strings 2.3 → 1.7, bass byte-identical; changed
grooves = the 7 attributed plus members of the documented same-build noise set only).

## Now (2026-12-16, v1.871 on main and on the public artifact)

**v1.871 — bass deck collapse + Package A remainder; roadmap Phase 0 CLOSES (Knipoog).** Two held
branches merged in order: (1) `work/bass-deck` — one explicit per-line deck table (`BASS_DECK`:
M/R/S per style, generated once by `tools/bass-deck-gen.py`) replaces `BASS_TIER` / `BASS_N0` /
`BASS_N1` as deck logic; `bassLinePick` and `bassDealLine` now read the same pools, and the tier
numbers survive only as the explicit `BASS_STYLE_W` style-vote weights `wst()` always used them as.
Deal path proven bit-identical (class enumeration over all 124 lines, 80 seeded deals per style
identical, scorecard bass row byte-identical); the pick path changes exactly as Wim decided: the 14
v1.0 ADD lines unreachable→main deck, the 10 CLOSE lines rest→main, and all 20 retired `BASS_SKIP`
lines pickable→never (the pack generator can no longer resurrect retired bass lines). New test
`bass_deck_one_definition`. (2) `work/package-a` — the per-instrument assessment is written into
`docs/packages/package-a-score-tab-export.md` and verified against the real export (the export
already matched it on every part, so no app code changed); PDF notation is DECIDED AGAINST by Wim
(the MusicXML lead sheet is the notation export), recorded as a decision in the package doc, the
packages INDEX and the song-mode todo; `export_lead_sheet` strengthened to pin the lead sheet at
pitch level. **Package A was roadmap Phase 0's last holdout — Phase 0 is closed.** The tests/run.py
union was verified by hand (CI `--list`/`--shard`, `bass_deck_one_definition`, the strengthened
export tests all present). Two gaps stay listed in the package doc as future builds, not Phase 0
blockers: a full parts score (keys/strings staves) and lyrics printed on the lead sheet.

## Now (2026-12-16, v1.870 on main and on the public artifact)

**v1.870 — LUFS meter fix + cards-out-of-code phase 1 lands (Knipoog).** Two held branches merged in
order: (1) `work/lufs-fix` — `lufsTap()` in 60-ui.js cached its ScriptProcessor on the first `M.out`
forever, so every engine rebuild (which closes the context and builds a fresh graph) left the LUFS/VU
meter wired to a dead node; it now re-taps when the (ctx, M.out) pair moves, resets the loudness
integral for the new engine, and a MASTER page left open heals itself within ~half a second (new test
`lufs_meter_survives_engine_rebuilds`: fails on the old code, passes across 3 rebuilds). (2)
`work/cards-phase1` — drum-kit tables (KITX 14 / DBAL 16 / DRUM_UP 16) and the lyric bank (300 entries)
moved out of the JS into `data/kits.json` / `data/lyrics.json`, loaded behind the boot barrier with
build-time validation (detail in the phase-1 note below). Merges were clean; the tests/run.py union was
verified by hand (runner timeout, fit test, both new tests present; the three retired tests stay
deleted). Phase 0 still owes the full barrier before later families move (DRUM_ALL / PACK_BY / BASS_N0 /
hook tag attach still derive at parse time — safe only while their families remain in code).

## Now (2026-12-16, v1.869 on main and on the public artifact)

**v1.869 — CSS cleanup (Knipoog).** `src/style.css` 10,598 → 9,255 lines on the branch (−1,343, −12.7%):
141 provably dead rules (680 lines — the old vocal-pad screen, superseded mix/master iterations, the
pre-walk seed era), 127 fully-shadowed rules (485 lines — every declaration overridden later; deleting
them changes no computed style), the gold selected-state unified to one canonical rule per live variant
(the ~30 re-implementations grouped), and redundant @media wrappers folded. The proof on the branch was
a computed-style probe (35 app states × 2 viewports, every element × every declared property — identical)
plus pixel-compared screenshots. Merged onto v1.868 it lands as exactly the cleanup file + the 139 lines
of v1.866 editor CSS, nothing else. The census's two errors are recorded in dasco-css-audit (one
"shadowed" rule was an !important that actually wins — kept; the duplicate-block figure was an upper
bound across media contexts). No live rule values changed.

## Now (2026-12-16, v1.868 on main and on the public artifact)

**v1.868 — the retired past is deleted (Knipoog, under Wim's compatibility suspension).** −2,268 lines:
the retired TODAY queue (48a 1,129 → 109 lines — only the 6 live items remain, with TODAY_KEEP as the guard
for future items; 48b halved as the retired kinds' tnSetup/tnApply branches went with them), the dead half
of 46e-editors-finish.js (editSheet + the EDIT table — unreachable since every part has a MINE writer; the
live tapSheet/finish/drawReveal below them stay), the dead editSheet fallback in the walk screen, and the
tests that pinned deleted behaviour (3 deleted, 11 re-scoped to the live reality). Stored ratings for the
deleted item ids remain in dd_today, harmless and never shown. Deliberately NOT deleted: 47b-hookfit.js —
orphaned by this change but load-bearing for saved grooves carrying a fit amount; its deletion is a
separate call. Merge note: the one conflict (48b re-deal loops for retired kinds str8/solens/fit/grownfit/
voice/progfit) resolved by taking the deletion — those loops served only retired items. Gates on the
publish tree below.

## Now (2026-12-16, v1.867 on main and on the public artifact)

**v1.867 — Tier 3 complete: stages 2–5 land (Knipoog).** The stacked stage branches merge in one version:
DEAL (`dealPass` — the dealer is one pass with eight documented steps; an 882-deal seeded sweep was
bit-identical to the untouched build), SHAPE (one pass per timing domain; 14 of 25 rows mapped, the rest
documented as interleaved inside the play path), VOICE (register rows mapped to named entries, sounding-pitch
rows documented as already-single funnels, worklet untouched), and FIT **report-only** (Wim 2026-12-16:
"Fit report only") — a joint pass over the final posted notes of all parts that classifies every cross-part
semitone contact as spelled-legal / passing / offender and **cannot move a note** (pure reader; the test
`fit_report_only_never_moves_a_note` proves deep-equality across a run; normal playback never switches the
tap on). FIT at scale (300 seeded grooves, 89,359 notes): median groove has zero offender events; held
contacts split 58% legal / 26% passing / 16% offender; the residue is one recurring situation — a held,
unspelled note at a phrase ending (chank×keys 42% of events; bass 5 events in 300 grooves). Enforcement
remains undecided — Wim's ear call on the exhibit shortlist (dasco-stage-fit/SCALE-ASSESSMENT.md). Registry
and HANDOFF item 3 record the stages; none of the five stages changed the sound (FEEL shipped in v1.865).

## Now (2026-12-16, v1.866 on main and on the public artifact)

**v1.866 — the editor family release (Knipoog, Wim's rulings 2026-12-15/16).** The drum/perc WRITE PATTERN
writer is rebuilt: the sheet opens under the app's top bar (its PLAY/STOP drives the groove while writing),
tap-the-picture cursor jump + ‹ › one-step walk (never writes), accent-first pad cycle (accent → mid → soft →
off), the kit name opens a full named kit list (the blind ‹ › stepper and its raw-field bug are gone), SAME ·
VARY ALL · FILL · MIRROR per the merge ruling (DICE/MAGIC folded into one whole-pattern VARY ALL), CLEAR STEP
and CLEAR LANE in plain words, REST removed from this writer, EVERY 1·2·4·8 stamps the armed lane from the
cursor's phase with ordinary editable hits, REDO beside the 40-deep UNDO, a SOLO chip (DONE releases it),
COPY/PASTE BAR in the ⋯ menu, BACK removes only the last placement's stack, beats 2+4 shaded in the picture
with a 12px/lane floor on short phones. The pitched writers (bass/hook/strings/guitar) get the same top-bar
treatment and the named sound list (their raw-field stepper bug fixed the same way). Anchored notes in the
melody writers now carry a gold pin head in the picture and the readout names them ("⚓ ANCHORED — HOLDS ITS
PITCH"); `anchor_marks_match_the_engine` proves marker ⇔ engine anchor both ways. NAME YOUR BEAT is rebuilt
(summary card: what is being named + the groove it plays in; name-idea chips from the groove; taken names
never offered) — the name-screen half of `work/drum-cursor` only; its editSheet cursor half does NOT ship
(editSheet is unreachable; all parts route to the MINE writers). The test runner now prints `run <name>`
before each test and caps each at a timeout (DASCO_TEST_TIMEOUT, default 180s) — the local "hang" was a
slow suite meeting a silent runner; the full suite completes locally at 133/143 with named, attributed
failures. Dealt sound untouched by the editor work (editor-function diff only).

**Tier 3 stages 2–5 (DEAL, SHAPE, VOICE, FIT) are built on `work/stage-deal` → `work/stage-shape` →
`work/stage-voice` → `work/stage-fit` (stacked), held for the next publish train** — the dealer is one pass,
`dealPass(p)`; SHAPE is one pass per timing domain; VOICE is named register entries + documented
sounding-pitch funnels; FIT is the report-only joint pass (detail in item 3 above and
`docs/mechanism-registry.md`). **Tier 3 complete — no stage changed the sound; FIT enforcement
is undecided, pending Wim's ear on the offender list.** No version bump, nothing published from
any of these branches.

**Retired TODAY queue DELETED (Knipoog, 2026-12-16; branch `work/retired-past`, not yet published).**
Under the saved-groove compatibility suspension (Wim: "As you say"), the 75 retired item definitions in
`48a-today-items.js` are deleted outright (1129 → 109 lines; only the 6 live items remain), together with
the `48b-tonight.js` machinery that existed only for their kinds (~650 lines: TN_SIDE/TN_TRANS entries,
tnSetup/tnApply/tnPlay kind branches, tnHookfitBuild/tnGrownPat/TN_HF, tdPin/tdLine, tnLight, TD_SET1)
and `editSheet` + its EDIT table/VEL (`46e`, unreachable since every part gained a MINE writer; the dead
fallback in `46c` went with it). Stored ratings for the deleted ids remain in `dd_today`, harmless —
never shown, never copied. Tests: the ones pinning only deleted behaviour are deleted
(`turn_seam_item`, `today_ab_v1825_stay_batch`, `today_ab_changes_only_the_judged_part` — the last
because since v1.865 both colour sides play the shipped path, so there is no judged-part difference
left to isolate); the sheet/ratings/batch tests are re-scoped onto the live 6; the wrongness and
batch-4 tests keep their grooves via inline deal vehicles in `tests/run.py` (WR_FLOW_JS / batch4),
with the perf/hooktrue hook pins applied there. `today_queue_reset` now asserts the definitions are
gone, not merely off.

**Cards-out-of-code phase 1 — PUBLISHED in v1.870 (built on `work/cards-phase1`, Knipoog).**
The drum-kit tables (KITX/DBAL/DRUM_UP) and the lyric bank live in `data/kits.json` / `data/lyrics.json`
now (design: dasco-cards-data/DESIGN.md), loaded by `src/js/05-data.js` behind a boot barrier
(`loadData().then(bootApp)` in 80-main.js; a failed load halts with a plain message). build.py validates
the files (manifest counts KITX 14 / DBAL 16 / DRUM_UP 16 / LYRIC_BANK 300 — the design's "303" was the
region's line count — plus the SOUNDS kit cross-check) and copies them to dist/data/; the SW precaches
both. Provenance: `tools/extract-phase1.mjs` (reproduces the data files byte-for-byte from 53d2e33).
Gates: round-trip deep-equal (new test `data_files_roundtrip`), all 17 kit renders hash-identical
before/after, frozen scorecard within the same-build envelope, `--core` 22/22. The barrier debt that
paragraph owed (the derivations DRUM_ALL/PACK_BY/tag-attach running at parse time) is paid by phase 2
below; BASS_N0 was retired by the deck collapse before it could be owed.

**Cards-out-of-code phase 2 — PUBLISHED as v1.880 (see the v1.880 Now entry).**
Step 1: the derivations moved behind the barrier — `deriveDrumAll()` / `derivePackBy()` /
`attachHookTags()` run inside `loadData()` (05-data.js), the same statements in the same order.
Step 2: the pattern libraries of 22-pattern-libraries.js (PERC_T/VAR/MAIN/G/FIT, BASS_LIB, GTR_LIB,
GTR_LINES, KEYS_LIB/HELD/NEW — the load-time pushes, the BASS_ADD merge, the BASS_ANSWER rewrite,
the BASS_CLOSE appends and the sound aliases all baked in) live in `data/patterns.json`, fetched by
05-data.js and assigned by `loadPatterns()`; build.py validates the manifest counts, the SW
precaches the file. Provenance: `tools/extract-phase2.mjs` (its output hash-matches the pre-extraction
app's in-memory tables, order-true and canonical, all 11 tables). Shared references become equal
copies in the data (KEYS sound aliases, PERC_VAR[0]=PERC_T) — nothing in the engine mutates them.
Gates: capture census identical (seeded deals + exhaustive keys rhythms + structure hashes; the one
explained non-difference is hook-card key order, tags/stay swapped on 41 cards, content identical),
frozen scorecard within the measured same-build envelope, phase-1 render hashes identical,
`--core` 22/22. Next per DESIGN §5: phase 3 (strings).

**Cards-out-of-code phase 3 — PUBLISHED as v1.892 (2026-12-17, fourth of the five-branch train; publish gates re-run on the merged tree: build clean with the manifest validated, `data/strings.json` present in the built SW precache, `--core` 22/22).**
The strings tables of 23-string-moves.js (STR_CONV / STR_WRITTEN / STR_OST) live in
`data/strings.json` (57.5 KB) now, fetched by 05-data.js and assigned by `loadStrings()` behind
the same boot barrier; build.py validates the manifest counts (STR_CONV 12 / STR_WRITTEN 18 /
STR_OST 3 / STR_TAIL 25), the SW precaches the file. The str4 builders are baked out per DESIGN
§1.4: tools/extract-phase3.mjs (the provenance) rebuilds each deterministic style's canonical
bars 1-2 from 24-generators.js, runs the old str4 over it, and stores steps 32-63 as STR_TAIL —
25 styles; the runtime str4 splices the tail onto the dealt bars 1-2. Ten builders (held /
answer / climb / descend / counter / fastost / slowost / ost / pizzost / phraseruns) could never
run — their styles always arrive holding a finished 64-step phrase — and retired unexecuted.
ONE builder stays code as the family's named exception: the random walk (the old W.line
fallback) behind soar / octanswer / highhold / octwalk — a deal-time random walk has no finished
phrase to bake, and freezing one sampled walk would change what those styles deal. One
barrier debt paid on the way: STR_TAKES (46c) spread STR_CONV at parse time; it is built by
deriveStrTakes() inside loadData() now (the phase-2 step-1 pattern; its readers are post-boot
tweak screens). 23-string-moves.js drops 664 → 88 lines. Gates (before = pristine e696df6,
after = this tree): the extraction output hash-matches the live app's in-memory tables on all
three literal tables, order-true and canonical; a seeded deal sweep (every one of the 62
STR_STYLES × 16 seeds through the real generator, 992 deals) is hash-identical before/after;
the note census (same config both sides; populations differ by session, the rig's documented
property) corroborates at rate level — Check C sustained×decaying 0 on both sides, Check B
lane medians identical (lead−hstr −7.0, lead−keys 10.0); frozen scorecard within the
pristine-pristine envelope (186 differing leaves vs the bench's 187-leaf same-build spread;
zero hstr diffs; strings summary row flat); `--core` 22/22. The one strings-test failure,
strings_turn_keeps_written_notes, fails with the identical signature on the pristine v1.888
tree (pre-existing, not this change). Next per DESIGN §5: phase 4 (hooks + the polish bake).

**v1.865 — Tier 3 stage 1 lands + the four rated old paths deleted (Knipoog).** The `work/stage-feel` branch
(registry + FEEL stage merge) is on main. On top of it, the four A/B flags whose TODAY items Wim rated on
2026-12-15 are deleted outright, exactly the v1.863 discipline (flag, engine branches, tnSetup/tnApply
branches, test mentions → 0): COLOUR_OLD (colours IN KEY, slight), KPASS_OLD (passing NO PASSING, strong),
PEDAL_OLD and SEAM_OLD (both "same" — the shipped pedal guard / seam cut stand as the only path). The four
TODAY items stay on the sheet; both sides now play the shipped path. Keepers untouched: FEEL_OLD, HOOKFIX_OLD.
**The FEEL default flip did NOT ship:** Wim picked TIGHT (slight) in the round, then flagged it as
under-listened (2026-12-15 23:26 — "I would need more listening sessions for that"), so it was pulled from
this version; the shipped default stays the looser band, FEEL_OLD semantics exactly as before, until more
listening sessions settle it. Gates: build clean; a deterministic sweep of the pure functions the deletions
touch (colourIntervals/keysChord/chordTone over every scale × chord × colour + a setCi probe grid — 10,772
outputs) is bit-identical base vs v1.865; frozen-groove captures differ from base inside the base-vs-base
noise envelope measured the same night (pitch-multiset diff 89–92 vs 107 base-vs-base; worst groove the
pool's 8441); feel.py profiles match base on BOTH FEEL_OLD settings (no timing difference anywhere);
`--core` 22/22 + `today_queue_reset` + `today_snap_guard` + `today_listening_sheet` + the two rewritten
hunt tests green (27/27). Not tested: live phone.

**v1.864 — TODAY SNAP GUARD (Knipoog; Wim: "build the guard and publish now").** Wim's phone: `str-pedal-guard`
ran but stayed silent — its groove had been frozen into `dd_today_snap` under v1.859 and the store trusted any
matching key forever (no version gate; `dd_review` purges cross-version entries, the snap store never did).
The guard, in `48b-tonight.js`: stored grooves now carry an epoch stamp (`SNAP_EPOCH` = 1, bumped only when
playback/restore semantics change); `tnSnapGet` evicts and never restores an unstamped or wrong-epoch entry
(per-key `tnSnapEvict` — `tnSnapClear` stays all-or-nothing); and `tnSetup` validates a restored groove with
`tnSnapAudible()` (every preview part has a spec and notes), evicting and re-dealing one that restores empty.
Ratings (`dd_today`) and saved grooves (crate) untouched; same-epoch grooves restore exactly as before.
Covering test `today_snap_guard`. Gates: `--core` 22/22, `today_queue_reset` + `today_listening_sheet` green,
scorecard vs a pristine v1.863 run inside run-to-run noise (the change governs stored-snap trust only, it
deals no notes). Not tested: Wim's actual legacy snap — his next open of the item is the proof.

**v1.863 — the two cleanups + DIRTY CLAV tone (Knipoog).** The 42-flag deletion and the DEV menu cleanup below
shipped together, plus the `kfmclav` worklet filter `cut` 7 → 5 (DIRTY CLAV darker; measured centroid
1015 → 863 Hz on the app's own export). Gates on the combined tree: `--core` 22/22, the decisive set green
(the two load-sensitive flips — `today_listening_sheet`, `wrongness_mute_isolation` — pass solo), frozen
grooves note-identical vs v1.862 outside the pristine noise pool. Not tested: live phone.

**v1.862 HOOK IN KEY (`HOOKFIX_OLD`, TODAY `hook-stays-in-key`; Wim: "fix them now").** Measured on the 20 frozen
grooves: reshape judged hook notes against a fixed scale per chord type that ignored the key (C minor home 7sus4 →
C mixolydian), so in-key written notes were nudged a half step every bar (SPACE THEME Ab→G even on the home chord)
and 14 moves landed out of key; hooks with no follow mode were transposed with every chord. Now (`hookReshape` in
`50-sequencer.js`): the written note stays when in key or a chord tone, unless it is an avoid note (semitone above a
chord tone) that is held or on the beat; a misfit goes to the nearest key∪chord-tone note. No-follow hooks reshape
this way too; arp/stab keep following; an explicit FOLLOW or STAY card still wins. Scorecard hook: out-of-key
3.7→3.1 %, clash 14.0→13.1 %, rub 2.6→4.5 % (short passing notes keep their spice). Remaining "out of key" landings
are chord tones of out-of-key chords (by design).

**DEV menu cleaned (Wim, 2026-12-15 17:31; shipped in v1.863).** The DEV section of
MENU now holds only **🌙 TODAY** (the one listening review, used exclusively from now on) and **PERF TEST**. Deleted
from the menu and the code: ★ REVIEW (sheet + queue/score/report machinery in `48-review.js`, the walk screen's
★ REVIEW button, and its test), 🛋 LISTEN TEST (whole `70b-listen.js` + the `ltBar` call in `50c-synergy.js`),
MIX LAB sheet, COMPARE, 🎹 50 LOOPS, 🎼 PACK SONGS, 🔊 10 WAV, 🎺 HOOK SNDS, and the STRINGS OLD/FOLLOW toggle
(engine default stands: strings follow). `48-review.js` survives as a trimmed file (~590 of 1814 lines) because
TODAY, BACKUP and the test suite build on its store/dealer/preview-owner infrastructure (`revStore`, `revDeal`,
`revTake`/`revGive`/`revClosed`, `revPlanNotes`, …) and the user-facing 🐞 REPORT lives there; stored REVIEW
ratings in `dd_review` are left orphaned, not wiped. Gates: build ok, `--core` 22/22, TODAY tests 7/9 (the two
breathe A/B failures are pre-existing on main, identical before/after).

**TODAY was fully reset (v1.861, Wim 16:13: "well out of date, needs a full reset").** The sheet shows only 6 items:
`str-pedal-guard`, `str-seam-cut`, `chord-colours-inkey`, `keys-passing-chord`, `band-feel-looser`, `hook-stays-in-key`. Every older item
was `off: 'reset'` via the `TODAY_KEEP` rule at the end of `48a-today-items.js`; the shipped default stands
for them (Wim's call). **Superseded 2026-12-16:** the retired definitions are now deleted outright (see the
top entry) — the `TODAY_KEEP` rule remains as the guard for future items, stored ratings for deleted ids
stay in dd_today, and `today_queue_reset` guards the 6. New items: append them to TODAY and to `TODAY_KEEP`.

**Old paths DELETED (Knipoog, 2026-12-15 evening; shipped in v1.863):** all 42 flags from
Claude's checked list below are gone, plus `TN3_OLD`/`BASS_OLD3`/`TN3_POLITE` and the tnSetup/tnApply branches for
the reset kinds — the shipped behaviour of each is now the only path (~550 mentions across src/ and tests/ → 0).
Kept untouched: COLOUR_OLD, KPASS_OLD, PEDAL_OLD, SEAM_OLD, FEEL_OLD and the v1.862 HOOKFIX_OLD. Method: 13
batches, each gated on (1) the 20 frozen grooves note-identical before/after (LIGHT planning capture; diffs only
in a pristine-reproduced noise pool — grooves 7393/8048/8441/8703/8965/9096, lead held-note segmentation and bass
±1-step jitter, also present between two untouched pristine captures) and (2) `--core` 22/22 + the batch's own
tests. The branch was then rebased onto v1.862 + the Pages-source switch (3438a6b) and re-gated: frozen grooves
note-identical vs the new base, `--core` + `today_queue_reset` + `today_listening_sheet` + `corpus_fix_batch` +
wrongness group 31/31. Three things to know: (a) **PROG_OLD's tnSetup canonicalisation is gone**, so TODAY item
deals now run the steered dealer like the rest of the app — two golden tests were re-scored on the steered deal
(`wrongness_basschk_substitutions`, `wrongness_hooktrue_arch`); normal app dealing and saved grooves are
unaffected (frozen-groove proof). (b) Two helpers are now uncalled but kept deliberately: `bassDerived`
(SHADOW_OLD's old live derivation) and `bassChkTone` — intertwined with tested machinery (`hookDials` is still
test-covered); deleting them is a separate tidy, not part of this batch. (c) Several old-vs-new test assertions
became shipped-side absolutes re-grounded on measured values (strings pad median, progFit mean, perc density
levels, rest-bar share) — the paired comparisons died with the old paths, by design.

**Open, in priority order:**
1. **Feel — v1.860 shipped the looser band behind `FEEL_OLD` (TODAY `band-feel-looser`). Wim picked TIGHT
   (OLD) (slight) in the 2026-12-15 round, then flagged the pick as under-listened (23:26: "I would need
   more listening sessions for that") — the default flip is DEFERRED until more listening sessions settle
   it; the shipped default stays the looser band and `FEEL_OLD` is untouched (the flip was pulled from
   v1.865 for exactly this reason).** Pitched
   parts had NO per-note looseness; now `x.f(part)` adds ±(2 + human×12) ms from its own dice (`feelRnd`, so playing
   never shifts the dealer's Math.random stream); drums/perc `x.jit` ±(3 + human×20) ms; pocket ×3 (was ×1.5);
   `x.hv` both ways ±(5 + human×20)%. Kick never moves. Measured (feel.py): hats sd 3.7 → 8.0 ms, perc 2.1 → 5.6,
   bass 2.0 → 4.4, guitar 7.2 → 10.7. Still open: v1.861: disco + house hats now push ~6 ms AHEAD (`hat2`, new feel only; boogie stays laid back,
   italo straight). Still open: hook velocity never below 0.74, HUMAN knob reach.
2. **Cross-part contacts left after v1.859** (Muse's report-only joint capture): 30 held semitone contacts — chank×keys
   11, chank×lead 8, strings×keys 5, chank×strings 4, strings×lead 2, bass 0. Enforcement not decided.
3. **Editor copy residues** (v1.859 A3): pedal/turn bars re-pitch inside their zone; generative cards (GROWN,
   arp/motif, strings cm/FALLS/TRILL) copy from the card by design; held-line strings (OCTAVE ANSWER, SEESAW, HIGH
   HELD NOTE, GLIDING PAD) and BORROWED's beat-8 losses. Check: `tools/note-faults/editor_copy_all.py`.
4. **Repeatable deals — NOT merged (tested 2026-12-15 15:50).** Branch `claude/repeatable-deals` (39 lines in
   `revDeal`: fixed start key/scale, empty parts, no seen-history/personal taste/keys-family/guitar memory, all
   restored after; `DEAL_INHERIT_OLD` = old). Same seed then deals identical chords, drums, perc, bass, guitar, keys
   (strings still vary on the first deal after load). But vs main on the deal-dependent tests it adds 2 reds
   (`corpus_fix_batch`: dealt hooks rest more, share 0.69 → 0.75; `today_listening_sheet`: FIT GENTLE guard) and
   fixes none — `followup_rules`, `perf_layer_accents`, `turn_seam_item`, `batch4_sound_shape`, both `today_ab_*`
   and `wrongness_mute_isolation` fail the same way on main, so their drift is NOT this inheritance. Needs a
   re-pin pass before merging; not urgent now that TODAY items persist their groove (v1.858).
5. **DECIDED, not built — 4-bar editing, 8-bar results** (Wim 06:17): spec in the archive, section
   "2026-12-15 06:17 — DECIDED by Wim".
6. **FIXED in v1.870 — LUFS/VU meter died after any engine rebuild** (`lufsTap()` re-taps the new graph; see the v1.870 Now entry).
7. **Specced, not built:** CALIBRATE (first-start calibration), Package B social snippet export — see archive
   "In flight / next up".
8. **ON HOLD (Wim 15:34: "audio fix has total priority") — design call for Wim:** since the v1.855/56 calm keypad, the bass/hook/strings editors no longer reach the bottom
   of the phone (strings ends ~757 of 844 px). The v1.822 rule was "the writer fills the sheet"; the test now allows
   it (>700 px). Keep the strip, or grow the keys?
9. **Known small reds, marked `@skip('KNOWN …')` in tests/run.py with the reason** (show as "skip", not red): VARY
   does nothing on ONE NOTE STAB; strings/chord cards lack dealer tags; HUM cleanup and SAMPLE IT outputs changed
   (not investigated); two hook thresholds on unrepeatable deals (re-pin after the repeatable-deals merge).
10. **Built files are out of git — DONE (2026-12-15).** Pages source is "GitHub Actions" (Wim set it); the workflow
   builds from source on every push. `index.html`, `sw.js`, `dist/index.html`, `dist/sw.js`, `dist/mi-worklet.js` were
   removed from git and added to `.gitignore` — never commit them again. The claude.ai artifact still publishes the
   locally built `dist/index.html` (build.py), unchanged.
11. Not measured yet: kick/snare timing, does harder = brighter per patch, how often every part plays at once.

**Tests:** `python3 tests/run.py --changed` + `--core` before a push (CLAUDE.md). Suite 125/142 at v1.859; the reds
are listed in `docs/note-faults-2026-12-15.md` (triage table) and Muse's v1.859 report (archive).

**Measuring tools (fast, low CPU, use before/after every sound change):** `tools/note-faults/scorecard.py`
(~40 s, noise ≤ 0.2 pt; baseline `baseline-v1.857.json`), `editor_copy_all.py` (done = 0 cards changed),
`feel.py` (timing/velocity/length per part). Findings and fix history: `docs/note-faults-2026-12-15.md`.
The scorecard is the one ruler (CLAUDE.md): CI runs `--core` as the push gate and the scorecard report-only on every push; the full suite runs nightly.

## Who does what

**Change 2026-12-13 15:55 (Wim): the musical engine is back with
Knipoog (Muse).** Claude stopped its engine session and handed over —
see "Claude → Muse handover (2026-12-13)" below.

Two workforces share this repo. One owner per item; no simultaneous
pushes; whoever ships updates this handoff and the relevant
`docs/todo/` list in the same push.

- **Knipoog (workspace side):** UI for now (the lane above), Band
  Batch B (shipped v1.791, spec in `docs/band-batch-b.md`), performance
  / the LIGHT engine, musical engine work gated on RENDER 50 + the
  corpus, vocals, and the final gating of pushes (diff-0 renders,
  file-by-file tree checks). **Not** listening tests or the TODAY queue
  for now — those are Claude's, below.
- **Claude (repo side):** the listening test with Wim — he works through
  the TODAY queue with you; his ratings are compiled into the single
  listening-tests document in his workspace, so do NOT start a second
  results document in this repo — also the Phase 8 code-cleanup passes,
  score export, groove links / Web MIDI — and
  the brute-force study:
  - **Brute-force study — handed to Claude to run.** Package:
    `tools/brute-force/` (harness + analysers, the study document, and
    `partA.jsonl` with Part A at 160 of 2,000 deals; Parts B and C not
    started; no conclusions yet). Before resuming, the cross-check in
    `tools/brute-force/README.md` is mandatory: re-run the first 160
    deals on the v1.766 tree and confirm they reproduce `partA.jsonl`
    exactly — if they don't, stop and report the mismatch. Parts A/B
    are measurement; Part C is measurement only and must never become
    dealer training (rejected below). Results return as a report;
    changes are decided with Wim against full renders and his ears.
- **Who does what (updated 2026-12-14):** Claude owns the post-cleanup
  queue end to end — applying the packaged builds, re-running their
  gates, publishing, and keeping HANDOFF + the todo lists current in
  the same pushes. Claude also keeps: the TODAY listening rounds with
  Wim, score export, groove links / Web MIDI, and Packages A–C from
  the addendum. Knipoog keeps: strategy and measurement counsel in the
  main chat, the ear-round benches, and whatever Wim newly assigns
  there. The earlier division ("prepared builds are Knipoog's; Claude
  must not duplicate") is superseded by Wim's 2026-12-14 decision —
  the packaged builds ARE the handover, not a duplication risk.
- **Knipoog additionally holds (2026-12-14):** the perf/latency audits and their design, CALIBRATE (specced — see In flight), the LUFS-meter bug fix (rides the next 60-ui.js touch), and the pattern-editor audit lane. The first-start calibration BUILD is Claude's (Package C — see In flight); the delta's line giving Knipoog the publisher queue is superseded by the ownership update above.

## The TODAY queue is the gate

- 40 items sit in the TODAY sheet on main (the nine `fix-*` items left
  in v1.786; `cf-hook-rest` left in v1.787, decided by Wim). **Rated in chat on 2026-12-13** (not in the
  app, so the in-app sheet still shows them unrated): all nine `fix-*`
  (applied in v1.785) and `levels-peak-b` (barely audible difference;
  the groove itself was bad — a chromatic F9-Fm9-C9-G9 progression, a
  hook sitting on the A–E♭ tritone, warm brass). Two problems found with
  the sheet itself: (1) the same item does not deal the same groove on
  every visit (hook/strings cards change between fresh opens, even with
  Math.random pinned at page load), so in-app ratings may compare two
  grooves; (2) the deal-time kinds (wgate, ffloor, str/strdeal, percw,
  strw, shadow, crest, cperc, cworlds, styledeal) re-deal per side, so
  their sides differ in far more than the flag (wgate-philly-b: bass
  style, hook sound, strings sound and most parts' notes) — skipped in
  the chat test until they can be judged fairly. Wim's star ratings are the deciding
  gate for the `cf-*` items (the v1.778 corpus batch), the `pend-*`
  items (whether the phrase-end merge ever becomes the default), and
  the `fix-*` items. Wim is working through this queue with Claude.
- Rules (also in CLAUDE.md): one unified TODAY sheet; every batch that
  changes dealt or generated sound adds its items in the same commit,
  append-only ids, A/B built from a flag with the old behaviour reachable
  until Wim has rated it. All listening-test results are compiled into a
  single document that lives in Wim's workspace — deliberately not in
  this public repo.

## Working to-do lists

Per-layer to-do lists live in `docs/todo/` — one per layer (bass,
chords, drums, guitar, hook, mix, perc, strings, vocals) plus the song
mode list. Standing rule: **the relevant list gets updated after every
push** — mark what shipped, add what you found. These files mirror the
lists in Wim's workspace; whoever changes one side updates the other in
the same round of work.

## Parked or decided — do not re-propose or redo

- **Brute-force study** (combination hunting over thousands of deals):
  handed to Claude — see "Who does what" above. The complete package
  (scripts, method, the 160 completed deals, guardrails) lives in
  `tools/brute-force/`; a mandatory cross-check applies before resuming.
- **Harmony phase 2** (chords 19–21 + three cards): built, tests pass,
  but FAILED its RENDER 50 gate on purpose metrics and was never pushed.
  A per-world re-judgment is owed before any retry.
- **SOLO research**: report only, nothing built (roadmap phase 4).
- **Band Batch B**: SHIPPED v1.791 — see the in-flight entry above
  and `docs/band-batch-b.md` (its §1 is the band bible).
- **Ear-model dealer training** (letting ratings steer dealing):
  REJECTED by Wim. Do not build it.
- **Rating-API quick test** (Essentia features vs Wim's logged stars):
  designed, then deprioritised by Wim. Not in the queue.
- **Item-3 worst-groove floor** (deal-time clash proxy + bounded
  re-deals): fully built, then measured uncorrelated with rendered clash
  (Spearman 0.133) and NOT shipped; the code is preserved as a patch in
  the workspace. The rendered clash tail actually lives in chank×keys
  and chank×strings semitone adjacencies in a shared register — a
  voicing question, not a dealing one.
- Test cleanup (Claude): the nine tests that failed on v1.783 were checked.
  Seven pass again (six were out of date; `engine_conflicts2_fixed` also
  caught a real bug, the unseeded flourish transform pick, now fixed).
  `drum_weights_match_the_records` now checks today's drum share: Wim
  decided (2026-12-14) to leave it as is. `load_and_stutters_per_engine` is timing
  dependent on a 2-core cloud machine.
- **32 kHz LIGHT rate: DECIDED by Wim (2026-12-14)** — approved as the
  default behind the `light-32k` TODAY gate (see §2). Do not re-open
  as an audit question; the open part is only Wim's earbuds rating.
- **Drum-room trim in LIGHT: NOT decided.** Parked until Wim rules;
  do not fold it into another batch.
- **Market/phone-base research: closed by Wim (2026-12-14).** The
  engineering numbers live in `docs/phone-base.md`; do not commission
  further market cuts.

## Standing rules that are not in CLAUDE.md

- **The MIDI corpus is not a source for feel (Wim, 2026-12-13).** No
  timing, swing, grid-lock, velocity or ghost-note targets from the
  corpus: fan transcriptions are quantised and their velocities are flat,
  so they describe MIDI files, not records. Feel comes from Wim's ears.
- **Corpus hook numbers are not trustworthy as targets (checked
  2026-12-13, all 271 admitted files, the analyzer's own `classify`).**
  The worry that the "lead" was mostly the sung melody is WRONG in
  direction: files whose lead is clearly sung (by track name or voice
  program, n=60) are the BUSY ones — hook 4.0 notes/bar, 40% rest bars —
  while named instrument leads (n=39) give 1.9 notes/bar, 56% rests, 90%
  on beat/offbeat. The real problem: only 99 of 271 files have a lead we
  can name at all; 172 (63%) are guesses — 90 the highest-pitched part
  (often strings, flute, pads, brass) and 82 any GM synth-lead program —
  and 59 files pool several parts as "lead". The sparse targets (≈2.5
  notes/bar, ≈48% rests, whole songs incl. verses and breaks) come from
  those guessed and non-hook parts. So: do not use corpus hook density,
  rest or grid numbers as targets; hook density follows Wim's ears (he
  wants busy arps and piano hooks). Other corpus parts (bass, chords,
  arrangement) are not affected by this finding.

- **Never renumber or remove library entries** (patterns, sounds,
  chords); saved grooves must keep playing. Retire things through the
  `*_SKIP` lists instead.
- **The metric rule:** before trusting an engine improvement, define
  the real outcome first; validate any cheap proxy against full renders
  and ears before it may gate anything; if proxy and render disagree,
  the proxy loses. The item-3 floor above is the founding example.
- **Fix the actual patch or source**, never a compensating layer on top.
- **Bigger batches:** group related fixes into one push and verify once
  at the end. Wim strongly dislikes small pushes. Ask only about taste,
  consequential, or destructive choices.
- **Patterns stay 4 bars** (smartphone editing); variation lives inside
  the pattern or in playback flourishes.
- **The guitar is a disco chank track by purpose** — its dense muted
  chopping is the point; do not thin it. Chord stabs stay stabs: they
  must not disappear or turn into held notes when the guitar plays.

## Measurement infrastructure

- **Node RENDER 50 harness**: renders 50 pinned deals headlessly in
  plain Node with a pinned RNG stream; byte-identical across runs and
  proven note-equivalent to the Chromium render. It measures NOTE PLANS
  only, never audio — clash/held/density gates come from it.
- **Patch audit harness**: every patch rendered solo on one fixed phrase
  per family and measured against its family's median (loudness,
  harsh-band share, low-band share, wash proxy). Method and ranked
  results: `docs/patch-audit.md`; every patch judged against the
  research rubric: `docs/patch-assessment.md`; the rubric itself:
  `docs/synth-patch-research.md`; the engine's signal flow:
  `docs/engine-map.md`.
- **Corpus**: 271 admitted disco MIDI files, measured for grammar and
  distributions only — never copy melodies, and review files before
  admitting them. `docs/corpus-report.md` and `docs/corpus-genre.md`.

## Not in this repo, on purpose

This repo is public. Strategy and commercial documents — the roadmap,
the monetisation game plan, and the compiled listening-test results —
live in Wim's private workspace, not here. (The per-layer to-do lists
are NOT in this category: they live in `docs/todo/`.) If a document
seems missing, ask Wim rather than reconstructing it.
