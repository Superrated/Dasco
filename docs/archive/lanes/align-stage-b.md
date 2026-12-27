# Handoff: align-to-corpus, STAGE B (eight bars instead of four plus four). Start a fresh chat from this file.

Suggested model: Fable (new variation machinery across all parts: a design job, likely two chats). Branch: `beta` (v1.921 or
later); work on a branch off it, behind a flag (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Why B now (Wim, 2026-12-18: "Stage b"):** stage A took the variation out of the phrase ends. Every part but the owner plays
bar 2 again in bar 4, so the parts loop over two bars (`loop_keys` 1.9, records 4.8) and the groove repeats more than before.
B puts the variation back, spread over the eight bars. It goes before C (the plan's order was C first).

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage B + decisions), `docs/listening/scoreboard-2026-12-18-stage-a.md` (where the
board stands, what stage A cost), `src/js/50a-phrase-own.js`, `docs/HANDOFF.md`, CLAUDE.md rules.

**The job:** small changes inside bars 2, 3, 6, 7, one part at a time, and bars 5-8 as an answer to bars 1-4. Not at the
phrase ends: those have one owner (`pownOwner`), keep it that way. A variation is of the part's own rhythm (a start moved,
dropped or added), generated at pattern fetch like `pownUsual` / `phrase8Pat` (47b-hookfit.js already does bars 5-8 for hook,
strings and bass: build on it or replace it, do not stack a second mechanism on top). Seeded per groove: the same on every pass.
Never edit a written pattern in place; a locked part and a part the user wrote play as written (`mayAlterPat`); the hook's
written line is the melody (decide with Wim's rule in mind: the hook is the part he criticises most; hook phrase shape is stage F).
Per world; HOUSE is not steered on the records.

**Targets (per world, `tools/lab/bands_world.json`; pooled now -> records):** `dev_other` 29 -> ~40 (records 43), `rhythm_58`
94 -> ~75 (records 72), `repeat_58` 82 -> the records' 52 is far, aim under 70, `loop_keys` / `loop_chank` / `loop_bass` 1.9 / 1.7 / 1.5 ->
3 or more (records 4.8 / 3.9 / 3.2), `loop_mean` 2.6 -> ~4, `dev_at_turn` 42 -> ~32 (it falls by itself when the other bars
vary), `bar_shape` 11.8 -> ~14, `build` -0.8 -> ~0.5, the hook's starts even across the bars.
**Must hold from stage A:** `end_owners` ~0.9, `dev_b4` / `dev_b8` 53 / 61, `str_b4` 13, `drum_fill` no higher.

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` on beta BEFORE any change; after, `--vs /tmp/before.json`. Needs
`DASCO_RECORDS` (clone `Superrated/Dascopriv` next to the checkout). No other measure worse by 0.3+; say so plainly if one is.
The 20-groove scorecard before and after (`SC_PRE='FLAG=true' python3 tools/note-faults/scorecard.py run`; `run-node` ignores
SC_PRE): a moved start must still land on a legal note, the passes judge it. 3-5 TODAY items on saved grooves; the sheet
loops FOUR bars (`S.loop8 = false` in `tnSetup`), so an eight-bar answer is not heard there unless the item sets loop 8.

**Stage A by ear (Wim, 2026-12-18, blind): a draw.** One owner won slightly on the two LIVE items, the old phrase ends won
slightly on HOUSE (`r1`) and ITALO with the hook (`r7`), the strings item and the pickup ghost were the same. One owner stays on,
the ghost stays. Use `r1` and `r7` for B's TODAY items: if the extra variation is what was missing, B should turn those two. Not built: the band
hit as an owner of its own (shared accents fell 37 -> 28%, records 41), the owner rotating from pass to pass, one owner in the
song's sections.

**Known:** quickcheck on beta has 3 failing tests that predate this work (`magic_button_varies_written_notes`,
`hunt_fix_retired_sheet_items`, `hunt_fix_editor_copy_identity`). Three more fail now and then on dice the test does not seed:
`engine_conflicts_fixed`, `no_strong_beat_clashes`, `tweak_page_honesty_batch`. `quickcheck.sh` takes 13 minutes on a 2-core
cloud machine: run it in the background. The lab captures sustained keys pads only by their stabs (a pad card shows few keys notes).
