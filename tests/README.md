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
  `origin/main` (committed and uncommitted), plus `first_start_and_autosave`. Names nearly every test touches
  (e.g. `stop`) are ignored; they are covered by `--core`. Other base: `TEST_BASE=<commit>`.
- `python3 tests/run.py --core` — 22 fast tests guarding what a user touches: start, walk, saving, settings, layout,
  hints, export, recorder, limiter, song start, bass follows chords, parts fit, editor copy, TODAY, dealing. ~2 min.
- `python3 tests/run.py <names>` — as before, by (part of) a test name.
- The full suite (142 tests, ~15+ min) is for occasional health checks only.
