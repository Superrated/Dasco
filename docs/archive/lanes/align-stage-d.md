# Handoff: align-to-corpus, STAGE D (the part spread: registers). Start a fresh chat from this file.

Suggested model: Opus (voicing and register changes in known places; moderate risk). Branch: `beta` (v1.926 or later); work
on a branch off it, behind a flag (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage D + decisions), `docs/listening/scoreboard-2026-12-18-stage-c.md` (where the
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
Run quickcheck in the background. Since 38cfd3b it counts `--changed` against origin/beta on a beta branch, so it is much
shorter than the old 13 minutes.

**Passed on from the quick-wins pass (2026-12-18, held back so they would not land in stage C's before/after; Wim: hand them
to stage D).** Do them on their own commits, each with its own before/after, so stage D's own board stays readable. They are
note changes, so do them either BEFORE you save stage D's board baseline, or after stage D lands; never in between.
1. **Hook `stay` bug** (`docs/todo/hook-layer-todo.md`, first line; `docs/archive/reports/note-system-check-2026-12-17.md`): the 18 RIFF cards
   marked `stay` follow the chord. `followPitch` mode `'home'` (00-core.js, about line 658) snaps the pitch worked out over the
   CURRENT chord (`m`) into the key; it should start from the home-chord pitch (`m0`) and snap that, as `'reshape'` does.
   About 5 lines, behind a flag (`STAY_OLD`, reset by `tnResetAB`), plus a TODAY item on a saved groove with a stay riff, and
   the 20-groove scorecard before/after.
2. **The real hook clash the seeded test found** (`no_strong_beat_clashes`, fails every run since it was seeded and pinned to
   A minor): on strong beats the hook holds a note a semitone above a dominant 7th's third, A over E7 (TWO-HAND BOUNCE), G
   over D7 (GOSPEL ROLLS), 5-7 per run in song mode, and the hook pass lets it through. Check whether fix 1 already removes
   it (both are riff cards). If not: `DOMSOFT='sus'` would turn it into a chord tone (waiting for Wim's ear on the `dom-*`
   items), or the hook pass treats the 4th over a dom7 as an avoid note on the beat. Bring the choice to Wim; don't pick it.
3. **The three stale queue tests**: `hunt_fix_retired_sheet_items` (expects the pre-v1.922 queue order, `str-pedal-guard`
   first), `magic_button_varies_written_notes`, `hunt_fix_editor_copy_identity`. Update them to what the app does now, AFTER
   stage D adds its TODAY items, so the queue lists are edited once. Check first that each is stale and not a real fault (the
   clash test above was "flaky" and turned out real).
