# Handoff for the next chat (2026-12-17, beta v1.901)

Read first: CLAUDE.md, docs/HANDOFF.md (lines 26-36), docs/plan-of-attack.md.

## State
- `beta` v1.901 (66c405c) holds everything below; main is untouched at 4bfac16. All unheard.
- Strings migration (step 4) done, parts 1+2: `src/js/50i-strpass.js`, flags `STRPASS_OLD`, `STRCH_OFF`.
  TODAY items `str-resolution-pass`, `str-pass-live`, `str-pass-italo`, `str-pass-house` wait for Wim's ear.
  `str-resolution-pass` (italo 5151) is not verified to differ audibly; if Wim hears no difference, repin it.
  Reason: `tnSetup` needs an audio context, so it can't run in Node. Lab seeds 135623 and 309841 (italo) show the most pass actions.
- Hooks A4 done: `data/hooks.json`, output byte-identical (`tools/fastlane/hooks-proof.mjs`).
- Note-judging tests are in Node: `tools/harness/tests/note-faults.test.mjs`.
- 10 stale tests fixed on beta; quickcheck fast was 47/47, harness 30/30, core 22/22.
- Branches on origin: `work/strings-migration`, `work/hooks-data`, `work/test-fixes` (all merged into beta).

## Next: step 5, the bass migration (then guitar)
Same shape as strings: a resolution pass that judges each sounded bass pitch against the chord track and `legal()`.
1. Read `docs/mechanism-registry.md` (bass mechanisms), `docs/todo/bass-layer-todo.md`, and `50i-strpass.js` as the pattern.
2. Branch `work/bass-migration` from beta. Old path behind a flag (`BASSPASS_OLD`), reset in `tnResetAB()`.
3. Lab gate first (`tools/lab/deal.mjs`, 200 seeds, pass on vs off), then scorecard on the 20 frozen grooves, before and after.
4. Add TODAY items in the same commit (append-only ids). Push to beta, bump .001, run `sh tools/quickcheck.sh fast`.
5. Update `docs/todo/bass-layer-todo.md`; keep HANDOFF under 15 KB.

## Rules that bit this time
- Another chat may push to beta meanwhile: pull and rebase before pushing; a version clash takes the next number.
- Tests that judge notes use saved-groove fixtures, never fresh deals.
- Background commands get killed; run scorecards in the foreground.
- No publish to main without Wim's word.
