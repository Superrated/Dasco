# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first. Keep it under ~15 KB: replace lines, never add a per-version
section — batch reports go in commit messages and `docs/todo/`. History: `docs/handoff-archive/`
(`HANDOFF-until-2026-12-15.md`, `HANDOFF-until-2026-12-17.md` = PRIORITY 1 notes + every "Now" up to v1.895).
Grep them, don't read them whole. Code state only here — no listening results or ratings in this repo.

## Now (v1.897)

**Direction set 2026-12-17 (Wim + Claude): `docs/plan-of-attack.md`** — the plan from "sometimes cool" to
"consistently awesome", resting on the MIDI diagnosis (`docs/diagnosis-2026-12-17.md`), the premise review
(`docs/premise-faults.md`), the music guide (`docs/music-guide.md`) and `docs/master-plan.md`. Wim's decisions:
- The BUILD groove is the song's **max moment**: every layer plays; song mode subtracts.
- **Hooks become scale melodies** (steps of the key, landing notes on strong beats fit the chord, passing notes
  stay), in the card data, with one shared landing rule in code; **hook keypad counts from the key** (bass keypad
  keeps counting from the chord). The pin stays for pedal notes.
- **Hooks from the bassline expand** in four types (answer, shared cell, counter-line, unison stab): the bass's
  rhythm and space, never its pitches.
- **Park the weakest hook cards** after the portability test (every card × every scale × the dealer's progressions).
- **Chord qualities**: prepare an A/B (today's 7th+9th chords vs triad/sus/add9 where a chord isn't pulling home).
- **CREEP lift: parked** — the strings migration leaves it as it plays.
- **Beta channel**: branch `beta` builds to /beta/ (`build.py --beta`: own phone storage, β tag). Lanes may push
  experiments there freely; main still publishes in batches.
- **Ratings and listening findings are public**: `docs/listening/` (reverses the earlier workspace-only rule).
- Groove lab: `tools/lab/` (deal + measure 1,000 grooves in Node, deterministic per seed).


**Main line: the wrong-notes programme = the simplification spec** (`~/workspace/dasco-simplification/SPEC.md`,
mechanism census in `docs/mechanism-registry.md`). One chord track + one legality function, then each part
migrates onto a resolution pass, one part per step, old path behind a flag until judged:
- step 1 shared core (v1.890, `50f-chordtrack.js`, pure addition) · step 2 keys (v1.891, `50g-keypass.js`,
  `KEYPASS_OLD`) · step 3 hook (v1.894, `50h-hookpass.js`, `HOOKPASS_OLD`; peak gate `HOOKDOWN_GATE` /
  `HOOKDOWN_OLD`; `FOLD_OLD`) · **step 4 strings = built on branch `work/strings-migration` (line pass + chord-voice pass,
  `50i-strpass.js`, `STRPASS_OLD`; on `beta` for Wim's ear, not on main)** · then bass, guitar.
- Stage merge (DEAL → SHAPE → FIT → VOICE → FEEL): FEEL merged (`feelPass`, 50-sequencer.js, `FEEL_OLD`).
- Other recent code: world deals the tempo (v1.889) · strings tables in `data/strings.json` (v1.892, cards out
  of code phase 3) · RATE GROOVES 📋 COPY SMALL compact export (v1.895, `grateSmallText`, 48c-groove-rating.js).

**Fast lane (v1.896):** the whole app runs in Node — `loadWholeApp()` (tools/harness/harness.mjs) loads every
src/js file but 70-sheets/80-main, reads data/*.json from disk, runs initState. `styleApply(c)` is the STYLE
card's state change without audio/screen (pickStyle = styleApply + preview). `PLAN_ONLY()` (00-core.js:
NOTE_ONLY with no audio context) lets the planning path step around audio-only work, so a deal + 8-bar note
plan runs with no browser (~30 ms; `tools/fastlane/plan.mjs`). Harness suites: `node tools/harness/run.mjs`
(~1 s; quickcheck runs it). `scorecard.py run-node` = the scorecard table in ~4 s.
- **Known gap (not fixed, it is a sound change):** the audio voices draw from the same `Math.random` as the
  note decisions (34 draws in 40/41/42/45: drift, noise offsets, voice humanising), so the NOTES-ONLY planner
  (NOTE_ONLY: REVIEW, song MIDI export, Node) re-dices notes vs real playback. Node matches Chrome's NOTE_ONLY
  capture within page noise (≤0.5 pt) but not the voiced capture (≤2.3 pt). So `run` (Chrome, voiced) stays
  the ruler; `run-node` is a diagnostic. Fix = give the audio its own dice (one re-roll of every groove's
  notes, distributions unchanged) — needs its own batch + scorecard before/after.
- Chrome scorecard is itself not repeatable on ~5/20 frozen grooves (pool: 7393, 8179, 8703, 9096, 9227);
  "note-identical" means identical outside that pool, with a base-vs-base control.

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
  until Wim has rated it. Listening results and ratings live in
  `docs/listening/` (public since 2026-12-17, Wim's call).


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

This repo is public. Strategy and commercial documents — the roadmap and
the monetisation game plan — live in Wim's private workspace, not here.
(Listening results and ratings are public since 2026-12-17: `docs/listening/`.) (The per-layer to-do lists
are NOT in this category: they live in `docs/todo/`.) If a document
seems missing, ask Wim rather than reconstructing it.

