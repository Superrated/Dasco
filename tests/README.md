# Tests

`python3 tests/run.py` builds the app, serves it locally and runs headless Chromium checks
(about 1.5 minutes). `python3 tests/run.py packs roll` runs only the tests whose names contain those words.

Setup once: `pip install playwright && python3 -m playwright install chromium`

What is checked: every walkthrough step without errors, card library sizes, MY SONGS save/load,
settings surviving a reload, all packs, piano-roll edit + lock + re-roll, WAV and MIDI export,
the -1 dB limiter ceiling, no strong-beat note clashes in random songs, and phone layouts at
360, 390 and 430 px wide.


## Running only what matters (2026-12-15)
- `python3 tests/run.py --changed` — the tests that use the functions/constants you changed in `src/js` since
  `origin/main` (committed and uncommitted), plus `first_start_and_autosave`. `tools/quickcheck.sh` passes
  `TEST_BASE=origin/beta` by itself when HEAD is closer to beta than to main (2026-12-18). Names nearly every test touches
  (e.g. `stop`) are ignored; they are covered by `--core`. Other base: `TEST_BASE=<commit>`.
- `python3 tests/run.py --core` — 22 fast tests guarding what a user touches: start, walk, saving, settings, layout,
  hints, export, recorder, limiter, song start, bass follows chords, parts fit, editor copy, TODAY, dealing. ~2 min.
- `python3 tests/run.py <names>` — as before, by (part of) a test name.
- The full suite (142 tests, ~15+ min) is for occasional health checks only.

## Note-judging tests moved to Node (2026-12-17)
`node tools/harness/run.mjs` (suite `tools/harness/tests/note-faults.test.mjs`, ~1 s) runs the probes below under
`loadWholeApp()` (PLAN_ONLY, data from disk). Rule: a test moved only after its probe returned the same result in
Chrome and Node. The Chrome copies stay in `tests/run.py` until the next full-suite health check, then can go.

- **MOVED (Chrome and Node agreed):** `hunt_fix_mute_doors`, `hunt_fix_dealinsert_fallback`, `hunt_fix_colour_in_key`
  (needs an explicit key and scale: Chrome boots dorian, the harness aeolian; all three scales agree), `hunt_fix_kpass_passing`
  (null vs undefined aside), `loop8_strings_answer`, `strings_one_held_note`, `bass_register_matches_the_records`,
  `saved_groove_bass_follows_chords`.
- **DIAGNOSTIC ONLY (not a gate):** the scorecard family. `scorecard.py run-node` against `run` on the 20 frozen grooves differs by
  up to 2.3 points (strings clash -2.3, keys clash -0.9, hook chord-tone-on-beat -1.7) — the HANDOFF known gap: audio voices share
  `Math.random` with note decisions, so the voiced Chrome capture is the ruler and Node is a quick look.
- **STAY IN CHROME, needs the audio context** (`ctx` is null in the harness): `no_strong_beat_clashes` (also fresh random deals, plays 6 s of
  real time), `parts_fit_together`, `chord_track_and_legal_verdicts`, `keys_resolution_pass_verdicts`, `hook_resolution_pass_verdicts`,
  `hook_rule_register_and_cut`, `chank_chord_guard_moves_only_unspelled_neighbours`, `batch4_sound_shape`, `house_bounce_dodges_kick`,
  `corpus_fix_batch`, `improvisor_transforms_and_approaches`, `arranger_articulation_marks`, `hunt_fix_editor_copy_identity`,
  `held_items_15_21_22` (OfflineAudioContext), `bass_pedal_bars`, `hook_reshape_and_breathing`, `followup_rules`, `perf_layer_accents`
  (offline audio render). Their note logic is pure but the probes call `ctx`; porting them means rewriting the probe around the plan capture
  (as `tools/fastlane/plan.mjs` does), then re-proving Chrome == Node.
- **STAY IN CHROME, needs the page/sheets:** the `wrongness_*` family (TODAY sheet + `exportFast`), every test that opens a sheet.
- **STAY IN CHROME, differs from Node on the same probe:** `hunt_fix_mayalter_written_notes` (unseeded dice; Chrome itself varies),
  `arranger_sibling_repeats`, `strings_classic_moves`, `perc_cards`, `arp_rebuild_follows_the_corpus` (diagnostic only until their
  probes are seeded; the Node differences are the known `Math.random` gap), `hunt_fix_sub_slide`, `wrongness_ghost_sub_cut`,
  `wrongness_strsnap_cfg`, `strings_vib_taper_cfg`, `one_dice_tweak` (read the built page / DOM).
