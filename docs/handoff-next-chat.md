# Handoff for the next chat (2026-12-17, beta v1.903)

Read first: CLAUDE.md, docs/HANDOFF.md (lines 26-40), docs/plan-of-attack.md.

## State
- `beta` v1.903 holds everything below; main is untouched at 4bfac16. All unheard.
- Bass migration (step 5) done: `src/js/50j-basspass.js`, flag `BASSPASS_OLD`. Replaces chordFix in `bassNote`
  (split into `bassNote` = legality, `bassVoice` = sound). Report: `docs/listening/bass-migration-lab-2026-12-17.md`.
  TODAY items `bass-pass-root` (saved groove s7393) and `bass-pass-italo` (Wim's #23) wait for Wim's ear; both
  replay saved grooves, so the two sides are verified to differ in Node (`tools/harness/tests/bass-pass.test.mjs`).
- Another chat works on `work/strings-migration` in parallel (v1.902: `STRWIN_BOTH`, TODAY `str-turn-both`).
- Strings migration (step 4): TODAY `str-resolution-pass`, `str-pass-live/italo/house` still wait for Wim's ear.
  `str-resolution-pass` (italo 5151) is not verified to differ audibly; if Wim hears no difference, repin it.
- Checks on this branch: harness 38/38, core 22/22, parity Node = Chrome 24/24, Chrome scorecard before/after.
- 3 browser tests fail on beta v1.901 itself in this environment, before the bass work: `editor_rerate_fixes`
  (390: guitar keypad fit), `hunt_fix_editor_copy_identity` (lead/hstr copy), `arranger_substitute_chord` (flaky).
  `today_listening_sheet` is flaky on "groove restored" (2 of 5 runs fail on the v1.902 strings commit alone).
- Branches on origin: `work/bass-migration` (merged into beta), plus the earlier `work/*` ones.

## Open for Wim (do not decide alone)
- Lock/copy seam, all migrated parts: a locked part or an editor copy is gated out of its pass and plays the old
  law, so lock/copy can change a few notes. See `docs/todo/bass-layer-todo.md`.
- A MOOG SEQUENCE specimen for TODAY (where the bass pass acts most in fresh deals) needs a frozen groove (+20 KB).

## Next: step 6, the guitar migration
Same shape: a resolution pass at the guitar's funnel (`chankHit`), judging each sounded pitch against the chord track.
1. Read `docs/mechanism-registry.md` (gtrGuard, the chank guard, guitar double), `docs/todo/guitar-layer-todo.md`,
   and `50j-basspass.js` + `50i-strpass.js` (chord voices) as patterns.
2. Measure first: a `tools/lab/bass_legal.mjs`-style census of the guitar under `legal()`, by class, before designing.
3. Branch `work/guitar-migration` from beta. Old path behind a flag, reset in `tnResetAB()`.
4. Lab gate (200 seeds, pass on vs off, flag arm = old code note for note), then the Chrome scorecard on the 20
   frozen grooves before and after (`git stash` for the before run), then `tools/lab/parity.py`.
5. TODAY items in the same commit, on saved grooves where the Node plan shows the sides differ (`x.grv`).
   Re-pin the queue counts in tests/run.py (now 21 items, batches 6/6/6/3; six places, grep `== 21` and `/21 rated`).
6. Push to beta, bump .001, `sh tools/quickcheck.sh fast`; update the guitar to-do; keep HANDOFF under 15 KB.

## Rules that bit this time
- Another chat may push to beta meanwhile: pull and rebase before pushing; a version clash takes the next number.
- Tests that judge notes use saved-groove fixtures, never fresh deals.
- A Node script that loads the app must end with `process.exit(0)`, or it hangs.
- The pass moves the attack: anything that doubles the part (guitar double, UNISON RIFF) must read the moved pitch.
- Check what the old private guard was really doing before trusting it: chordFix moved the bass's root.
- No publish to main without Wim's word.
