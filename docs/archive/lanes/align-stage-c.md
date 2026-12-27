**DONE 2026-12-18, beta v1.926: `docs/listening/scoreboard-2026-12-18-stage-c.md`. Next: `docs/archive/lanes/align-stage-d.md`.**

# Handoff: align-to-corpus, STAGE C (where in the bar the chord parts play). Start a fresh chat from this file.

Suggested model: Opus (library work; counting to Sonnet helpers). Branch: `beta` (v1.921 or later); work on a branch off it,
behind a flag (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage C + decisions), `docs/listening/scoreboard-2026-12-18-stage-a.md` (where the
board stands now), `docs/HANDOFF.md`, CLAUDE.md rules.

**Stage B has landed (beta v1.925,** `docs/listening/scoreboard-2026-12-18-stage-b.md`**).** Save the board baseline now. B moves and
adds starts in bars 2, 3, 6, 7 with a landing preference per part (`EB_LAND` in `50a2-eight-bars.js`: keys to the beat, guitar to
the in-between 16ths); it moved `and_keys` 0.92 -> 0.72 and `inb_chank` -0.43 -> -0.26 by itself. C's library work comes on top.
**Wim, 2026-12-18, after rating B (a draw by ear): "C".** Stage B stays as built, not turned up; C starts now.

**The job (plan, stage C):** keys start on the beats 24% and on the "and" 51% (records 44 / 32); guitar and strings lean the
same way; guitar and hook use the in-between 16ths less than the records. Count each rhythm library's patterns by where
they start, then add and re-weight; add 16th-note guitar figures. Card work, per world (HOUSE is not steered on the records).
**Targets (per world, `tools/lab/bands_world.json`):** `beat_keys` ~40, `and_keys` ~32, `inb_chank` ~30, `beat_hstr` ~50.

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` on beta BEFORE any change; after, `--vs /tmp/before.json`. Needs
`DASCO_RECORDS` (clone `Superrated/Dascopriv` next to the checkout). The 20-groove scorecard before and after
(`SC_PRE='FLAG=true' python3 tools/note-faults/scorecard.py run`; `run-node` ignores SC_PRE). 3-5 TODAY items on saved grooves.

**Known:** quickcheck on beta has 3 failing tests that predate this work (`magic_button_varies_written_notes`,
`hunt_fix_retired_sheet_items`, `hunt_fix_editor_copy_identity`). Three more fail now and then on dice the test does not
seed, on untouched beta too: `engine_conflicts_fixed` (GROWN arp pitch over 80 random cards), `no_strong_beat_clashes` (random
songs; about 1 run in 5), `tweak_page_honesty_batch` (the boot's random key and scale: G ionian gives vamp marks). `quickcheck.sh` takes 13 minutes on a 2-core cloud machine (`--changed` against main
picks 117 tests while beta is far ahead of main): run it in the background. Phrase ends: `50a-phrase-own.js`; a part that
does not own bar 4 / 8 plays bar 2 again there, so a new rhythm pattern is heard in bars 1-3 and 5-7 mostly.
