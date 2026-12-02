# Tests

`python3 tests/run.py` builds the app, serves it locally and runs headless Chromium checks
(about 1.5 minutes). `python3 tests/run.py packs roll` runs only the tests whose names contain those words.

Setup once: `pip install playwright && python3 -m playwright install chromium`

What is checked: every walkthrough step without errors, card library sizes, MY SONGS save/load,
settings surviving a reload, all 16 packs, piano-roll edit + lock + re-roll, WAV and MIDI export,
the -1 dB limiter ceiling, no strong-beat note clashes in random songs, and phone layouts at
360, 390 and 430 px wide.
