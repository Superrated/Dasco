# Disco Dasco: rules for every chat that works on this repo

- Read README.md first: build, tests, publishing and the file map are there.
- Several chats push to main in parallel: always pull and rebase before you start and before you push; a version clash takes the next number.
- Every publish bumps the version by .001 (`python3 build.py --bump`).
- Run only the tests that cover what you changed (`python3 tests/run.py <names>`), never the full suite.
- No scrolling anywhere in the app; every screen fits the phone. No artist or track names in the app.
- **Sgt. Groove's hints:** when you add, rename or remove a button on a layer, update `SGT_HINTS` in `src/js/46i-hints.js` in the same change, and run `python3 tests/run.py sgt_hints`.
