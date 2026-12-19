# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first. Keep it under ~15 KB: replace lines, never add a per-version
section — batch reports go in commit messages and `docs/todo/`. History: `docs/handoff-archive/`
(`HANDOFF-until-2026-12-15.md`, `HANDOFF-until-2026-12-17.md` = PRIORITY 1 notes + every "Now" up to v1.895,
`HANDOFF-until-2026-12-18.md` = every beta batch v1.897-v1.953 with its flags, numbers and Wim's ear).
Grep them, don't read them whole. Code state only here — no listening results or ratings in this repo.

## Now (main v1.897 · beta v1.958)

Main publishes in batches; **beta** (/beta/, `build.py --beta`) carries everything below. Direction: `docs/plan-of-attack.md`
(from "sometimes cool" to "consistently awesome"; the BUILD groove is the song's max moment), `docs/master-plan.md`,
`docs/music-guide.md`. Per-batch detail lives in the lane files and commit messages; older batches in the archive.

**Lanes in flight (each has a lane file: read its NEXT CHAT STARTS HERE first)**
- **THE GLUE** (`docs/handoffs/glue.md`): pieces 1-3 on beta v1.958: a bed in every groove (`BED_OFF`, 47-groove.js
  `bedStep`: two holding keys cards in every deal, all strings cards hold when the keys stab; stabs stay stabs), shared
  pushes owned by the talk map (`PUSH_OFF`, 24b-talk.js `talkPushes`/`pushPat`: keys and guitar land the lines into bars 2
  and 3 together, the bass keeps beat one), the bass holds into short gaps (`BASSHOLD_OFF`, `bassHold`). 200 deals: thin
  56 -> 35 % (records 38), keys sounding 31 -> 55 % (59), bass silent 39 -> 31 % (26), no groove without a bed (was 88).
  THE LOCK PASS on beta v1.960 (`LOCKPASS_OFF`, 24b-talk.js `lockPat`, read in shapePatPass before the push track): each
  layer adapts the earlier ones, timing and lengths only (shared starts + ends lock); interlock distance to the records
  0.140 -> 0.094. **Next: Wim's ear (8 `glue-*` + 3 `lock-*` items).**
- **THE HOOK GENERATOR** (`docs/handoffs/hook-generator.md`, `tools/hookgen/`): **on hold until the glue is done** (Wim
  2026-12-19: nothing goes in the library yet). Batch 1 on TODAY (21 unrated `hookgen-*`, f33..f47, candidates in
  `21b-hook-gen.js`, never dealt); batch 2's rules measured in the lab, not on TODAY.
- **ANSWER step** (`docs/handoffs/answer-step.md`): the strings step is ANSWER: one responder, the newest lead has the floor.
  Stages 1-4 on beta: talk map, fitter (`ANSFIT_OFF`), the step (`ANSWER_OLD`), the seats BRASS STABS (v1.952,
  `BRASS_SEAT_OFF`) and ORGAN STABS / GUITAR LICK / SYNTH ARP (v1.953, `strSeat`, `SEATS_OFF`): every seat can be dealt in
  all four styles (Wim), each style's home seat first; a seat plays no strings flourish or strings echo (v1.954), ORGAN
  STABS in the 3-3-2 figure; seat cards are never twins (v1.955). Stage 5 on beta v1.956: THE VOCAL HAS THE FLOOR
  (`VOXFLOOR_OFF`, `voxFloorRest`): the hook rests or plays whole phrases around a vocal (answering in its gaps), an answer
  card holds one note under it. Test vocals Wim generates: `docs/vocal-test-pack.md`. **Next: Wim's ear, then the later ideas.**
- **RECORD FIT** (`docs/handoffs/record-fit.md`): the corpus-trained judge `tools/lab/recordfit.py` (diagnostic). Stage 2
  (v1.951: `KEYSUP_OFF`, `STRVOX_OFF`, `HOOKOCT_OFF`) and stage 3 (v1.955: the dealer's interlock `RFIT_LOCK_OFF` and
  whole-groove syncopation `RFIT_SYNC_OFF` and the hook's looser pentatonic rule `RFIT_PENTA_OFF` on; strict harmony
  `RFIT_HARM_OFF` built, measured inert, off). Stage 4 step 1 on beta v1.959: the judge in JS (`47e-record-fit.js`,
  = Python on the frozen grooves; nothing calls it yet). Next: step 2, the hook deal scored by it (the live-capture problem
  is in the lane file), then REDEAL ON RETURN.
- **Bass cards** (`docs/handoffs/bass-cards.md`): rewrite kept (v1.940), pins off, ITALO AIR on moving pulses.
- **Align-to-corpus** (`docs/align-to-corpus-plan.md`, stages A-G, ended v1.932): A one owner per phrase end, B eight
  bars, E the layers agree (`HARM`), F the hook moves by step, G guitar variety on; C off by Wim's ear; D bass/chords spread
  on, strings lowered since v1.942 (`STRLOW_OFF`). Gate tool `sh tools/lab/board.sh` (needs Dascopriv).
- **Wrong-notes programme** (simplification spec): every part on its resolution pass (keys, hook, strings, bass, guitar;
  `*PASS_OLD` flags). The score engine is parked; Wim's ear follows sound and balance more than note fixes.
- Sound on beta: hook filter 2 / wander / oversampled dirt (v1.945), FILTER moves the ladder (v1.947), mix voiced to the
  analyzer corpus (v1.948, `MIXC_OLD`), hook patch upgrades (`THICK_WON`), BIG MIC for phone takes (v1.924).

**Records through Dasco (2026-12-19, `docs/listening/records-through-dasco-2026-12-19.md`):** real records' notes on Dasco's
sounds and mix sound good; Dasco's own notes are picked out blind three of three. Wim: the give-away is **the hook and the parts
not locking together**. The ceiling is the notes, not the sound. Tool: `tools/records-test/render.py` (private corpus).

**Waiting for Wim's ear (TODAY queue, MENU › DEV › TODAY; `TODAY_NOW` in 48a-today-items.js)**
THE HOOK GENERATOR (21 `hookgen-*`, first in the queue) · THE GLUE (8 `glue-*`: bed f52/f53, pushes
f49/f50/f48, bass f55/f38/f51) · THE LOCK PASS (3 `lock-*`: f40 LIVE, f56 ITALO, f30 HOUSE) · THE SEATS (5: brass f25/f32, organ f27, lick f4, arp f31) · VOCALS `vox-floor-f29-italo` (needs a vocal) · THE ANSWER STEP (5 `answay-*`/`ansstep-*`) · THE FITTER (3
`ansfit-*`) · RECORD FIT (6 stage-2 items + 3 `rfdeal-gtr-*`) · SOUND QUALITY (4 `snd-*`) · FILTER LADDER (2) · MIX (3
`mixc-*`) · STRING SOUND (15 `strsnd-*`, decides which sounds the answer may use) · spacings still to deal (ONE AND ONE,
FOUR AND FOUR: slight wins, `deal: false` in `TALK_SPACE`). Listening results go to `docs/listening/`.

**Tools (fast testing, v1.949)**: `sh tools/quickcheck.sh` (harness, changed tests, core, Node scorecard vs origin/beta);
`scorecard.py ab 'FLAG=true'`; strings deal gate `node tools/lab/strdeal.mjs --n=50 | python3 tools/lab/fitgate.py`; deal lab
`node tools/lab/deal.mjs --n=200` + `scoreboard.py` / `recordfit.py score` / `rfit3.py`; `tools/lab/pick_fresh.py` picks TODAY
grooves; `tools/lab/notes.mjs saved:fN` = any groove's note roll. Fresh grooves left: f13, f19, f40 (LIVE), f30 (FRENCH),
f41 (ITALO), f54 (FRENCH); append a batch (`fresh_grooves.mjs --seed0 --from`, `--pre=` deals with flags set).

**Known gaps (not fixed):** the audio voices draw from the same `Math.random` as the note decisions, so NOTE_ONLY plans re-dice
notes vs playback (Chrome scorecard is the ruler for a main publish); a re-applied saved groove rewrites perc/hook bars 5-8
once (`grooveApply`), so TODAY's cache is what keeps an item identical. Failing on beta before v1.953 too (not these lanes):
`today_listening_sheet` (resume at first unrated), `warmer_values_are_the_defaults`, `honesty_batch`,
`magic_button_varies_written_notes`, `hunt_fix_editor_copy_identity`; `written_over_and_progfit` is flaky (unseeded deals).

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

- The queue on `beta` (v1.915) is 43 items in batches of six; Wim rated 42 on 2026-12-18 (export above); only
  `str-room-above` is unrated. Earlier exports: `docs/listening/`; the 2026-12-13 chat ratings: `docs/handoff-archive/`.
- **The queue on `beta` (v1.924) is 10 items** (Wim 2026-12-18: "remove everything except this and the edited sounds"):
  group PHRASE ENDS (five `pown-*`, `drum-pickup-ghost`, all rated), the three unrated sound upgrades, and
  `vox-big-mic` (BIG MIC, v1.924: needs a recorded vocal on a pad; it plays Wim's own pads). The twelve rated
  sound items are retired (`TODAY_DECIDED`); every other item is PARKED by `TODAY_NOW` (48a-today-items.js): definition,
  flag, ratings and tests stay.
  Parked and unrated: the six `hook-snd-*` calibration pairs, the `dom-*` chord items, `str-room-above`. The 42 items
  rated on 2026-12-18: `docs/listening/today-2026-12-18-v1.914.txt`. Earlier exports: `docs/listening/`.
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

- **Library entries may be renumbered or removed (Wim, 2026-12-17: "Disregard compatibility with previous
  versions").** Saved grooves no longer have to keep playing as before; ONE note system, no old path kept for old
  saves. A/B flags for the listening test stay until Wim has judged.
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

