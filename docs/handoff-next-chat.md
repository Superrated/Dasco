# Handoff for the next chat (2026-12-17, beta v1.904)

Read first: CLAUDE.md, docs/HANDOFF.md (lines 26-42), docs/plan-of-attack.md.

## State
- `beta` v1.904 holds everything below; main is untouched at 4bfac16. All unheard.
- The simplification's part migrations are all built: keys, hook, strings, bass (`50j-basspass.js`, `BASSPASS_OLD`),
  guitar (`50k-gtrpass.js`, `GTRPASS_OLD`). Reports: `docs/listening/{strings,bass,guitar}-migration-lab-2026-12-17.md`.
- TODAY on beta: 23 items. New: `bass-pass-root`, `bass-pass-italo`, `gtr-pass-ring`, `gtr-pass-knock` — all four
  replay saved grooves (`48d-today-grooves.js`) whose two sides are verified to differ in Node.
- Another chat works on `work/strings-migration` in parallel (v1.902: `STRWIN_BOTH`, TODAY `str-turn-both`).
- Checks: harness 47/47, core 22/22, parity Node = Chrome 24/24.
- Browser tests that fail or flake on beta without these changes: `editor_rerate_fixes` (390: guitar keypad fit),
  `hunt_fix_editor_copy_identity` (lead/hstr copy), `arranger_substitute_chord`, `today_listening_sheet` ("groove restored").

## Waiting for Wim (do not decide alone)
- Ratings of every migration item; only then may an old path and its flag be deleted.
- Lock/copy seam (all parts): a locked part or an editor copy plays the old law. `docs/todo/bass-layer-todo.md`.
- Guitar: mute the ring at the change (built) or voice a late ring from the next chord (a push)?
- Strings: the turn window (`str-turn-both`). Bass: a MOOG specimen for TODAY (+20 KB).

## Next (pick with Wim)
1. After ratings: delete the rated-out old paths (`KEYPASS_OLD`, `HOOKPASS_OLD`, `STRPASS_OLD`, `STRCH_OFF`,
   `BASSPASS_OLD`, `GTRPASS_OLD`, gtrGuard, chordFix where nothing calls it).
2. One mover: the five passes share the law but each moves notes its own way. A shared landing function is the
   next simplification, if Wim wants it — not in the plan as a step yet.
3. The plan of attack's next stage (hooks as scale melodies, bassline hooks): `docs/plan-of-attack.md`.

## Rules that bit this time
- Measure before designing: the guitar had no attack faults, and its guard did nothing; the real fault was the ring.
- The scorecard's 20 grooves can miss a change entirely. Say so, and freeze a lab specimen for TODAY.
- A lab wrapper around a funnel must pass every argument through (a dropped 7th argument hid the pass).
- A Node script that loads the app must end with `process.exit(0)`.
- Pull and rebase before pushing; a version clash takes the next number. Re-pin the TODAY counts in tests/run.py
  (six places: grep `== 23` and `/23 rated`).
- No publish to main without Wim's word.
