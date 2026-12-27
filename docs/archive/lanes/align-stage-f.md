# Handoff: align-to-corpus, STAGE F (the hook). Start a fresh chat from this file.

Suggested model: Opus (small, but the part Wim criticises most). Branch: `beta` (v1.930 or later); work on a branch off it,
behind a flag (old behaviour reachable, reset by `tnResetAB()`), land on beta.

**Read:** `docs/archive/reports/align-to-corpus-plan.md` (Stage F + decisions), `docs/listening/scoreboard-2026-12-18-stage-e.md`,
`docs/HANDOFF.md`, CLAUDE.md, `docs/todo/hook-layer-todo.md`.

**Where stage E left it:** harmony is one table, `HARM` in `src/js/00c-harmony.js` (`HARM_OLD` reverts, `HARM_ONLY` one switch):
the Sound World picks the band's chord colour, dominants soften per world, rootless keys voicings state the root. HOUSE not
steered. Wim's ear (blind, 2026-12-18, `docs/listening/today-2026-12-18-v1.930-layers-agree.txt`): stage E won all five items, 1 strong (#5: the home dominant without its 7th) and 4 slight (the whole stage on ITALO, the LIVE sus chord, the root in the keys, 7ths instead of rootless 9ths). Every switch stays on; `HARM_OLD` and the items stay until the next batch parks them. BIG MIC: unjudged (no vocals). Park the 5 `harm-*` items when stage F adds its own (edit the queue tests once). Save the board on v1.930 as
stage F's baseline.

**The job (plan, stage F):** 36% of hook moves are leaps of a fourth or more (records 17%, his 4 stars 20%), range 15.5
semitones (11.6, his 4 stars 12), 6 short phrases in 8 bars (3.4), phrases end on their longest note 69% (43%). Only the measures
where records AND his 4 stars agree are targets: fewer leaps, a smaller range. The written cards were rewritten on 2026-12-17;
the arps and the grown hooks still leap. Target: leaps about 20%, range about 12. Do NOT re-propose a new hook note language
(Wim, 2026-12-17).

**Gate:** `sh tools/lab/board.sh --save /tmp/before.json` on beta BEFORE any change; after, `--vs /tmp/before.json` (private
corpus repo `Superrated/Dascopriv` cloned next to the checkout). Changes that move saved grooves: 20-groove scorecard both sides.

**Lessons from stage E:**
- A change that touches `CH` (the dominants) or the colour moves every later deal decision: the same seed deals other cards.
  Measure the stage's own effect on the SAME cards: deal under the old flag, switch on in `deal.mjs --post` (re-apply the
  scale, drop the caches). A straight before/after on 200 seeds moved unrelated measures by up to 0.6 spreads.
- In `tools/fastlane/plan.mjs` (harness tests, `run-node`) the pre code runs AFTER the groove has loaded: anything read when
  the scale is applied needs `applyScale()` in the pre. The scorecard's `SC_PRE` runs before the load.
- The scorecard's 20 fixtures carry no Sound World: world-steered code leaves them alone. `HARM_ANYWORLD='live'` (lab only)
  steers them as a world; stage F may want the same for the hook if it steers per world.
- `worldId()` is the PACK's world tag; steer on `S.world` (`spreadWorld()`, `harmWorld()`).
- The hook reads the chord through `colourIntervals` (47b-hookfit.js) and `hookChordPcs`: stage E's colour is band-wide, so
  a triad groove already gives the hook fewer 7th targets.
- Tests, state after stage E: the queue tests are updated to the 6-item queue (`today_listening_sheet`,
  `today_batches_of_six`, `today_ratings_migration`, the queue-order checks). From stage D, still open and NOT queue tests:
  `hunt_fix_editor_copy_identity` and `magic_button_varies_written_notes` (the v1.927 UI pass changed the writers).
