# Disco Dasco: rules for every chat that works on this repo

- Read README.md first: build, tests, publishing and the file map are there.
- Several chats push to main in parallel: always pull and rebase before you start and before you push; a version clash takes the next number.
- Every publish bumps the version by .001 (`python3 build.py --bump`).
- Run only the tests that cover what you changed (`python3 tests/run.py <names>`), never the full suite.
- No scrolling anywhere in the app; every screen fits the phone. No artist or track names in the app.
- **Sgt. Groove's hints:** when you add, rename or remove a button on a layer, update `SGT_HINTS` in `src/js/46i-hints.js` in the same change, and run `python3 tests/run.py sgt_hints`.
- **TONIGHT 3 is the bassline suite:** `src/js/48d-tonight3.js` holds the v1.754 rewritten BASS_LIB cards as old-line vs new-line items (the pre-batch strings live in `TN3_OLD` there, behind the `BASS_OLD3` flag, reset by `t3ResetAB()`); it is separate from TONIGHT TWO, whose queue and code stay untouched.
- **TONIGHT TWO stays current:** any batch that changes dealt or generated sound adds its listening items to TONIGHT TWO (`src/js/48b-tonight.js`) in the same commit — append-only ids, existing ratings untouched. Build the A/B from a flag, or keep the previous behaviour reachable some other way (the pattern: `DRUM_OLD`, `CURATE_OFF`, `QUOTA_OFF`, `LVL_OFF`, `WGATE_OFF`, `APPR_OFF`, `BAR8_OLD`, `BRASS_OLD`, all reset by `tnResetAB()`), until Wim has rated it; only then may the old path be removed. If a change honestly cannot be A/B'd in a single groove (e.g. a share across deals), say so in the commit message instead of inventing an item that doesn't test sound.
