# Handoff: align-to-corpus, STAGE D (the part spread: registers). Start a fresh chat from this file.

Suggested model: Opus (voicing and register changes in known places; moderate risk). Branch: `beta` (v1.926 or later); work
on a branch off it, behind a flag (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/align-to-corpus-plan.md` (Stage D + decisions), `docs/listening/scoreboard-2026-12-18-stage-c.md` (where the
board stands, and the noise note), `docs/HANDOFF.md`, CLAUDE.md rules.

**Where stage C left it (pooled, dealt / records / distance):** keys range `rng_keys` 10.3 / 17.9 / -0.79, guitar range
`rng_chank` 10.7 / 12.3 / -0.25, keys centre `med_keys` 61.3 / 64.3 / -0.42, guitar centre `med_chank` 61.9 / 61.7, strings
centre `med_hstr` 77.5 / 70.3 / +0.98 (the strings sit a fifth high), bass share of starts `share_bass` 18.6 / 25.4 / -0.45,
guitar share `share_chank` 35.8 / 35.8. Per world: `tools/lab/bands_world.json`; HOUSE is shown, not steered (decision 4).

**The job (plan, stage D):** wider and separate homes. Keys voicings spread wider and move with the chord (top note moves
1.2 semitones at a change, records 3.4); the guitar keeps its own centre away from the keys; the strings' home comes down
and widens; the bass uses its low octave more. Fix the voicing or register code itself, never a layer on top.

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` on beta BEFORE any change; after, `--vs /tmp/before.json`. Needs
the private corpus repo next to the checkout (`Superrated/Dascopriv`, or `DASCO_RECORDS=.../sections/sections8.json`).
Register changes move notes on saved grooves too, so the 20-groove scorecard WILL see this stage
(`SC_PRE='FLAG=true' python3 tools/note-faults/scorecard.py run`): a wider voicing must stay legal. 3-5 TODAY items on
saved grooves.

**Lessons from stage C (read them):**
- `board.sh --seed0=N` does NOT change the seeds (the script puts `--seed0=50000` first and the deal reads the first one).
  For a second seed set run `node tools/lab/deal.mjs --n=200 --seed0=N > f.json` and `python3 tools/lab/scoreboard.py f.json
  RECORDS --save out.json`.
- Per-world board moves below about 0.4 are noise when the deal changes (a control on other seeds moves 10-23 measures per
  world by 0.2+). Read the pooled board; for a playback-only change (no new deal) the dice stay put and per world is fine.
- `build.py` checks library sizes against `DATA_MANIFEST`; a failing build leaves the old `dist/`, and the Chrome scorecard
  then measures the old build. Read the build's last line.
- A keys rhythm index (3000 + i) wraps by its library's length; never make an existing keys library longer.

**Known:** quickcheck on beta has failing tests that predate this work (`magic_button_varies_written_notes`,
`hunt_fix_retired_sheet_items`, `hunt_fix_editor_copy_identity`, and `no_strong_beat_clashes` now seeded: a real hook clash).
Run quickcheck in the background (about 13 minutes on a 2-core machine).
