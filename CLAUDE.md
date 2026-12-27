# Groove (repo: Dasco): rules for every chat that works here

Wim is the owner: on a phone, not a developer. Tell him in simple words what he sees and hears, result first.

**Read first:** `docs/HANDOFF.md` (where the app is now, how Wim works, the traps), then the lane file or to-do list of what you touch.
`docs/README.md` is the index of everything else, `docs/code-map.md` says what each source file holds, `README.md` how to build and how a note gets played.

## Working
- **Work on `main`** (Wim, 2026-12-23): it is the live app, live before GitHub has tested it. The beta channel (branch `beta`, `/beta/`,
  `build.py --beta`, own phone storage) only when Wim wants to try something apart.
- Several chats push to main in parallel. Pull and rebase before you start and before you push. Stop when a rebase conflicts. A version clash takes the next number.
- Every publish bumps the version by .001: `python3 build.py --bump`.
- **Batch:** small fixes asked in one chat go out in one push.
- After a push: update the to-do list in `docs/todo/`, and `docs/HANDOFF.md` when the state changed (replace lines, keep it under 15 KB; reports go in
  the commit message). Files added, split or removed: `python3 tools/codemap.py`.
- Do not run Prettier over whole existing files: the diff buries your change.

## Rules for the app
- No scrolling anywhere; every screen fits the phone (his window is about 360x702). No artist or track names in the app.
- **Sgt. Groove's hints:** a button added, renamed or removed on a layer = update `SGT_HINTS` (`src/js/46i-hints.js`) in the same change, then
  `python3 tests/run.py sgt_hints`. The same goes for HOW IT WORKS (`HELP`, `70-sheets.js`) and the manual (`tools/manual.py`, served at `/manual/`):
  `python3 tests/run.py help_and_manual`.
- Never an empty `catch`: write `catch (e) { quiet(e); }`. Every new key of `S` goes in `SONG_KEYS` or `SESSION_KEYS` (`46f-grooves.js`).

## Tests (Wim, 2026-12-19 and 2026-12-23: "let's make the tests faster")
- Before a push: `sh tools/quickcheck.sh push` (Node, ~1.5 min) plus the Chrome tests you wrote or know you touched, by name
  (`python3 tests/run.py <names>`). Not `--core`, never the full suite: GitHub runs everything on every push.
- After the push: `sh tools/ci.sh wait`. Red = a failure that is not in `tests/known-reds.txt`: fix it in the next push. Fixed a known red? Take its line out.
  `python3 tools/ci-times.py` when one part takes clearly longer. The full `sh tools/quickcheck.sh` is for a big merge.
- New Chrome tests poll for the state they check (`for(...;k<30&&!ready;...)await w(100)`), never a fixed wait.
- **One ruler for sound:** every change to dealt or generated sound is measured with `tools/note-faults/scorecard.py` on its 20 frozen grooves, before and
  after: `scorecard.py ab 'FLAG_OLD=true'` (one flag, ~10 s) or `scorecard.py vs origin/main`. The Chrome `run` (~3 min) is for changes to the voices, with
  `tools/lab/parity.py`. Other harnesses are diagnostics, never gates.
- Tests that judge notes use saved grooves, not fresh deals (those flip).

## Listening tests
- **In the chat** (Wim, 2026-12-23), one at a time, blind (A / B shuffled, you keep the key until he has answered), equally loud, as MP3, discussed before the
  next one. Do not ask him to open the TODAY sheet.
- **Every test has vocals in it, the same take on both sides** (Wim, 2026-12-24: "rule from now on"). The singer: `docs/ROADMAP.md`, lanes, rule 4. She stays in the private repo.
- Render: `python3 build.py && DD_TREE=$PWD python3 tools/metrics/chat-listen/render.py <TODAY id> --out DIR`. Results go in `docs/listening/` (public, Wim 2026-12-17).
- **What gets rendered is a TODAY item** (`src/js/48a-today-items.js`, machinery in `48b-tonight.js`). A batch that changes dealt or generated sound adds its items
  in the same commit:
  - Side B is the old way behind a flag (`SOMETHING_OLD` / `_OFF`), reset in `tnResetAB()`. The old path goes only after Wim has judged.
  - Ids are append-only; `off: 'retired'` or `off: 'parked'` keeps an item but skips it. Existing ratings stay untouched.
  - Deal-time kinds in `TN_TRANS` change only the judged part (test `today_ab_changes_only_the_judged_part`).
  - Cannot be compared in one groove (a share across deals)? Say so in the commit message; do not invent an item.
- **Fresh grooves for every new item** (Wim, 2026-12-18): from `src/js/48e-fresh-grooves*.js`, each used for one batch, listed in `TODAY_FRESH_USED` in the same
  commit. Pick with `python3 tools/lab/pick_fresh.py 'FLAG_OLD=true' --part=hstr` (from the top, one world per item). Running low: append a batch
  (`tools/lab/fresh_grooves.mjs --seed0 --from`), never regenerate. Guard: `node tools/harness/run.mjs today_fresh`.
- Lab runs while building: `--n=50`; `--n=200` once for the commit's numbers.
