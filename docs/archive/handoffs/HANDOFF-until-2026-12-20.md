# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first. Keep it under ~15 KB: replace lines, never add a per-version
section — batch reports go in commit messages and `docs/todo/`. History: `docs/archive/handoffs/`
(`docs/archive/handoffs/HANDOFF-until-2026-12-15.md`, `docs/archive/handoffs/HANDOFF-until-2026-12-17.md` = PRIORITY 1 notes + every "Now" up to v1.895,
`docs/archive/handoffs/HANDOFF-until-2026-12-18.md` = every beta batch v1.897-v1.953 with its flags, numbers and Wim's ear).
Grep them, don't read them whole. Code state only here — no listening results or ratings in this repo.

## Now (main v1.964 = beta v1.964)

Main publishes in batches; **beta** (/beta/, `build.py --beta`) carries everything below. Direction: `docs/plan-of-attack.md`
(from "sometimes cool" to "consistently awesome"; the BUILD groove is the song's max moment), `docs/master-plan.md`,
`docs/music-guide.md`. Per-batch detail lives in the lane files and commit messages; older batches in the archive.

**Lanes in flight (each has a lane file: read its NEXT CHAT STARTS HERE first)**
- **SOUND BANKS** (`docs/handoffs/sound-banks.md`, Wim 2026-12-20): **next.** One entry per sound (all its data in one place, keys never move),
  one bank per layer (a list of up to 64 entry keys, a sound can sit in several), engines as adapters, no percussion. Start: stage 1, hook sounds as entries.
- **JUNO** (`docs/handoffs/juno.md`, Wim 2026-12-20: the Juno sound + Juno patch compatibility): stage 1 on beta: the hook
  voice's Juno features (PWM `pws`/`pwd`, the shared LFO `jl`, `jenv`, `gate`, `hpf`, chorus `chm` I/II/I+II, `frel`), three
  undealt Dasco patches (`junopoly2`, `junopluck2`, `junolead`), TODAY `juno-*` (3). **Stage 2b on beta v1.989:** the TAL reader (`tools/juno/tal.mjs`) and 11 hook sounds
  upgraded from TAL-U-NO-LX references (`<id>T`, `44g-tal-upgrades.js`, undealt), TODAY `juno-up-*` (11). **Stage 1+:** `dco`, triangle/trig LFO (`jl.w`, `jl.t`), negative `fe`; gate `tools/juno/same.mjs`. Next: Wim's ear.
- **PHYSICAL BRASS** (beta v1.990, Wim 2026-12-20 "Brass stab yes"): BRASS STAB plays on `PhysBrass` (mi-worklet.js,
  after Rubato Lab's Plaits Palette Brass engine: lip valve + waveguide bore, breath = brightness) via `psKind` (42-voices.js);
  `BRPHYS_OLD` = the VA stab. Tuning (`PB_TUNE`, mean 0.6 c at the held breath) and per-note level vs BRASS STAB (`PB_LVL`)
  from `tools/brass/phys.mjs --write`; `--chords` checks the level. TODAY `brphys-*` (3, f103 f92 f87). Next: Wim's ear.
- **MAIN PUBLISH: done, v1.964** (`docs/archive/lanes/main-publish.md`, `docs/archive/reports/main-publish-v1.964.md`): main = beta.
  Shipped as defaults, old paths deleted: MIX VOICED TO THE RECORDS (`MIXC_OLD`, `mixcSet`), KEYS ABOVE THE GUITAR
  (`KEYSUP_OFF`), THE HOOK WANDERS (`HKWALK_OLD`, worklet `HK_WALK`), the FILTER knob on the synth voice's own ladder only
  (`FLAD_OLD`; the channel low-pass stays at the sound's home cutoff), THE ANSWER STEP (`ANSWER_OLD`). The SYNTH ARP seat
  is no longer dealt (`ARPSEAT_OFF`, card still buildable). Undecided pieces stay on and switchable. Their items are retired.
- **TAP THE HOOK** (`docs/handoffs/tap-hook.md`, Wim 2026-12-19): **next.** You tap the hook's rhythm and shape,
  the shape filler writes the notes for the groove; hum later.
- **THE GLUE: closed** (Wim 2026-12-19, v1.961 export in `docs/listening/`): bed, pushes, longer bass and the lock pass all
  rated draws; Wim unsure per piece, so all four stay on as shipped on beta, undecided (`BED_OFF`, `PUSH_OFF`,
  `BASSHOLD_OFF`, `LOCKPASS_OFF` kept with their items). Next: the hook (Phase 4b SHAPE CARDS, the records-judged hook deal
  `rfhook-*` won 3 of 4 slight). Lane file `docs/archive/lanes/glue.md`.
- **THE HOOK GENERATOR** (`docs/handoffs/hook-generator.md`, `tools/hookgen/`): batch 1 rated (dealt hook 13, generated 3,
  5 draws), so raw generated cards stay off the library. **Phase 4b SHAPE CARDS step 1 on beta v1.962:** the shape filler
  (`47h-shapefill.js`, `SHAPEFILL_ON` off by default) writes an eligible library card's pitches for the groove's own scale
  and chords, rhythm and contour kept: hook trouble roughly halved in every world, HOUSE portability no longer the
  bottleneck, ruler hook chord-tone-on-beat 79.8 -> 88.8, rub 5.9 -> 2.9. Wim's ear (v1.962): f69 HOUSE filled slight, f41 and
  f65 ITALO same, f67 unrated: not yet a win. Next: see the lane file.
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
  `RFIT_HARM_OFF` built, measured inert, off). Stage 4: the judge in JS (v1.959, `47e-record-fit.js`, = Python); step 2 on beta v1.961: the hook deal judged
  (`RFIT_HOOK_OFF`, `47g-rfit-hook.js`: the top 8 hook cards planned silently with the band, never stopping it, and scored;
  shown cards 0.57 -> 0.67, lab hook median 0.64 -> 0.73, hook clash median 9.3 -> 5.1 %; 4 `rfhook-*` items; not timed on
  the A56 yet). v1.970: REDEAL ON RETURN moved onto NEW CARDS (Wim: "leave redeal for when you press the redeal button";
  going back no longer redeals by itself, `REDEAL_AUTO`); on the hook it judges 12 candidates with the whole band
  (1.5 s cap). v1.969: judge ~22 % faster (talk memo). Next: judged redeal for the other parts (each needs its own put).
- **CHORDS BATCH 2** (`docs/handoffs/chords-batch2.md`, Wim 2026-12-19: gaps 1-5 go, mind processing power): stage A
  measured (`tools/lab/keys_layers.mjs`): anchor lost in the deal (keys fit score vs the bass's one) and to the glue pushes,
  density to `balance()` and the 2-in-4 beds; lead avoidance small. **Stage B on beta v1.975**: beds per world (`KBED_OLD`), the bar
  anchor (`KANCHOR_OFF`), keys density (`KDENS_OFF`), single notes (`KONE_OFF`); lab: stab step 0 7-22 -> 19-34 %, stab median 2 -> 3-4
  groups a bar, ITALO 1-note groups 21 %. 4 TODAY items (THE CHORDS). **Stage C on beta v1.976**, the bed sound (`KBEDSND`, OFF
  by default, `50l-keys-bed.js`): under a stab keys card, when no strings card holds. v1 (3 notes held through) "overdid it"
  (Wim); **v1.977 v2**: a short soft swell, 2 notes, -8 dB, where a chord starts and each bar line. No other part's notes move.
  Found: a groove dealt today pairs stab keys with a holding strings card (the glue), so the pad plays in none of 15 new
  deals, only when the user swaps the strings card. TODAY `kbed2-*`. Next: **stage C2, HOUSE harmony** (m7/m9 palette, softened dominant, 3-4 progression cards; spec in
  the lane file), then stage D (Rhodes bark, piano pedal). **Stage D on beta v1.985** (`50m-keys-fx.js`): AMP (`KAMP_OFF`), ECHO
  (`KECHO_OFF`), house-piano compression (`KCOMP_OFF`), phaser in tempo (`KPHASE_OLD`), Rhodes bark (`KBARK_OLD`), piano pedal
  (`KPEDAL_OFF`), all on; v1.987 keys reverb per sound + send pre-delay (`KSPACE_OFF`); v1.991 rolled chords, piano velocity layers, stereo by register,
  release noises (`KROLL_OFF`, `KVEL_OFF`, `KWIDE_OFF`, `KREL_OFF`); TODAY `kfx-*` (12). Next: Wim's ear.
- **Bass cards** (`docs/archive/lanes/bass-cards.md`): rewrite kept (v1.940), pins off, ITALO AIR on moving pulses.
- **Align-to-corpus** (`docs/archive/reports/align-to-corpus-plan.md`, stages A-G, ended v1.932): A one owner per phrase end, B eight
  bars, E the layers agree (`HARM`), F the hook moves by step, G guitar variety on; C off by Wim's ear; D bass/chords spread
  on, strings lowered since v1.942 (`STRLOW_OFF`). Gate tool `sh tools/lab/board.sh` (needs Dascopriv).
- **Wrong-notes programme** (simplification spec): every part on its resolution pass (keys, hook, strings, bass, guitar;
  `*PASS_OLD` flags). The score engine is parked; Wim's ear follows sound and balance more than note fixes.
- Sound (main v1.964): hook filter 2 and oversampled dirt switchable (`HKZDF_OLD`, `OVS_OLD`: slight / same), wander,
  FILTER on the ladder and the mix voicing shipped without flags; hook patch upgrades (`THICK_WON`), BIG MIC (v1.924).

**Test speed** (`docs/archive/lanes/test-speed.md`, Wim 2026-12-19): beta pushes run `sh tools/quickcheck.sh beta` (Node only) and
read GitHub's Chrome run with `sh tools/ci.sh`; batch small fixes. Open: replace fixed waits in Chrome tests with polls.

**Records through Dasco (2026-12-19, `docs/listening/records-through-dasco-2026-12-19.md`):** real records' notes on Dasco's
sounds and mix sound good; Dasco's own notes are picked out blind three of three. Wim: the give-away is **the hook and the parts
not locking together**. The ceiling is the notes, not the sound. Tool: `tools/records-test/render.py` (private corpus).

**Waiting for Wim's ear (TODAY queue, MENU › DEV › TODAY; `TODAY_NOW` in 48a-today-items.js)**
**Now (beta v1.979): 2 items, THE CHORDS**: `kbed3-f68-italo`, `kbed3-f13-live` (the swell on the stabs' timing). The v1.978 seven
are rated (`docs/listening/today-2026-12-19-v1.978-chords.txt`): single notes OFF (`KONE_OFF` true), density and anchor stay,
keys +2 dB ("in between"), swell won slightly twice but timing was off (fixed). f71 "keys sound wrong notes": the VA POLY patch's second oscillator was +43.5 cents sharp; v1.981 +12 cents (`VAPOLY_OLD`), TODAY
`vapoly-f71-italo` first in the queue.
v1.982 stage C2 step 3, HOUSE PROGRESSIONS (`PROGH`, `PROGH_OFF`): TWO-FIVE HOME and DEEP DESCENT appended, MIDNIGHT DRIVE / RUN
added to HOUSE; TODAY `progh-*` (3). v1.983 C2 steps 1-2: HOUSE colours (m7/maj7 lead, 9ths, triads; `HARM_HOUSE_OFF`) and softened dominant; HOUSE
tritones 2.5 -> 1.0 %. TODAY `hharm-*` (2). C2 done; v1.985 stage D built (see the lane line above; Wim rated the chords layer 6/10). Also offered: a keys-only blind test (records' parts vs Dasco's on Dasco's sounds). v1.978 KEYS LOUDER (Wim: "keys too silent in the mix.
Cant really judge anything"): the chords +4 dB (`KEYSDB_OLD`, `KEYS_UP_DB` in 45-sounds.js), shipped on beta.
v1.979 DRIFT FOLDED INTO THE LFO (Wim: "Yes. And find a fitting new knob"): the EVOLVE/DRIFT knob is gone; an old setting
becomes the FILTER LFO lane on load (`evoMigrate`, 46j-lfo.js; new LFO shape WANDER, centred); PEAK (filter resonance, `kn reso`,
`lpfQ`) takes its slot on every part. No A/B: same filter, now drawn (breathe/open up/wander mapped, not note for note). BAND ENDING moved from SETTINGS to the SONG LENGTH tab (v1.977). Before them the queue was cleared (Wim, 2026-12-19 11:43, beta v1.963): every item parked after the v1.962 export
(`docs/listening/today-2026-12-19-v1.962-shape-cards.txt`, 95/97 rated; `shape-f67-live` and `seat-lick-f4-live` left
unrated). Definitions, flags and ratings stay; add an id to `TODAY_NOW` to bring an item back. The sheet tests always put
the v1.962 queue in place of the live one inside their own page (`TD_FIX` in tests/run.py, since v1.975).

**Tools (fast testing, v1.949)**: `sh tools/quickcheck.sh` (harness, changed tests, core, Node scorecard vs origin/beta);
`scorecard.py ab 'FLAG=true'`; strings deal gate `node tools/lab/strdeal.mjs --n=50 | python3 tools/lab/fitgate.py`; deal lab
`node tools/lab/deal.mjs --n=200` + `scoreboard.py` / `recordfit.py score` / `rfit3.py`; `tools/lab/pick_fresh.py` picks TODAY
grooves; `tools/lab/notes.mjs saved:fN` = any groove's note roll. Fresh grooves left: f13, f58, f61, f64, f70 (LIVE),
f59, f62, f68 (ITALO), f54, f57, f60, f66 (FRENCH); append a batch (`fresh_grooves.mjs --seed0 --from`, `--pre=` deals with flags set).

**Known gaps (not fixed):** the audio voices draw from the same `Math.random` as the note decisions, so NOTE_ONLY plans re-dice
notes vs playback (Chrome scorecard is the ruler for a main publish; at v1.964 it equalled beta's and `parity.py` gave 23/24 on both); a re-applied saved groove rewrites perc/hook bars 5-8
once (`grooveApply`), so TODAY's cache is what keeps an item identical. Failing on beta before v1.953 too (not these lanes):
`today_listening_sheet` (resume at first unrated), `warmer_values_are_the_defaults`, `honesty_batch`,
`magic_button_varies_written_notes`, `hunt_fix_editor_copy_identity`, `chank_chord_guard_moves_only_unspelled_neighbours`
(checked on beta v1.963 too); `written_over_and_progfit` is flaky (unseeded deals).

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
  `str-room-above` is unrated. Earlier exports: `docs/listening/`; the 2026-12-13 chat ratings: `docs/archive/handoffs/`.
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
- **Corpus hook numbers, unguessed (2026-12-19, `docs/corpus-hooks-unguessed-2026-12-19.md`).** Every track of the
  227 admitted files labelled from the MIDI evidence and reviewed file by file (vocal / instrumental hook / other,
  with confidence; labels private in Dascopriv/roles). Of 156 trusted records only 45 have an instrumental hook line;
  the old "lead" was mostly the sung melody. Real-hook bands per world: `tools/lab/bands_hook_real.json` (small n:
  directions). Use those, not the old guessed lead numbers; hook density still follows Wim's ears.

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

