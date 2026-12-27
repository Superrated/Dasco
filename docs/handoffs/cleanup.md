# CLEANUP lane

Goal: fast testing and iterating. Every stage leaves the notes and the sound exactly as they were.

## NEXT CHAT STARTS HERE

Done: stages 1, 1b and 2 (decided switches and the old note paths; full report in `docs/archive/lanes/cleanup-stages-1-2.md`) and stage 5 (2026-12-27, below).
Left: stage 3 and stage 4, in either order, one per chat.

**Proof for every stage** (numbers in the commit message):
1. The note plan is byte-identical: `node tools/fastlane/plan.mjs tools/note-faults/fixtures/grooves.json > new.json`, and the same in a
   `git worktree add --detach ../base origin/main` (build both first).
2. No undefined names over all source files joined (a per-file check misses them), `node tools/harness/run.mjs` green, and the Chrome tests you touched by name.

## Stage 3: faster, steadier Chrome tests
- Hundreds of fixed waits (`await w(ms)`) in tests/run.py: poll for the state instead. First numbers: `docs/archive/lanes/test-speed.md`.
- Split tests/run.py by area with a shared helpers module; keep `--changed`, `--core`, `--shard`.
- Move Chrome tests that only check notes or data to the Node harness.

## Stage 4: ship less to the phone
Measured 2026-12-27 (v2.195, comments stripped): the phone unpacks 7.0 MB of code and downloads 1.17 MB. 4.06 MB of that (192 KB packed) is the test grooves
(48d, 48e), in lazy.js, fetched by everybody after the start although only the listening tests read them. The other test code is 0.23 MB (46 KB packed). Loading both only in
dev mode or for a render: 7.0 -> 2.7 MB, download -20 %; the part needed before the start gets only about 8 % smaller.
- Developer code in the start-up bundle: 48a / 48b / 48c / 48-review (TODAY), 70d-perf-groove, 50e-fit-report, 52-arranger: to lazy.js (build.py LAZY) or a dev.js
  loaded when MENU > DEV opens.
- Archive rated TODAY items out of 48a-today-items.js (ids stay reserved).
- Switches that may be folded now: `TOUCH_OFF` (lost 2026-12-24; shares code with `NVAR_OFF`), `KEYFIX_OLD` (a test still uses it).

## Stage 5: code, repo and docs (2026-12-27, done; Wim: "clean up code, clean up documentation")
- Code: the vocal wizard and the old SING sheet (nothing opened them), 20 other unused functions and tables, the decided switches `KSUB_OLD`, `BWGT_OLD`, `BCHAR_OFF` with their old
  sides and three parked TODAY items, 235 style rules for screens that no longer exist.
- Kept although the app itself never calls them, because tests or tools do: `fitToBassPat`, `revPlanNotes`, `renderRng`, `crateLoad`, `chopSet`, `fitWord`, `shiftCost`, `voxOwn`,
  `alignNudge`, `hookDials`, `pbResetPart`, `vlOn`, `vlWithB`, `ladderSpread`, `tnSnapClear`. `HUM_ON` stays: "set aside for now".
- Repo: 25 unused images, the shipped patches in docs/builds, the old editor mockup. The public site gets only the app (pages.yml).
- Docs: one HANDOFF, an index, a generated code map, finished work in `docs/archive/`.
- Not done: finished studies in tools/ (they do no harm); pointers to `~/workspace/...` specs that are not in the repo.
