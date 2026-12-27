# CLEANUP lane

Goal: fast testing and iterating. Every stage leaves the notes and the sound exactly as they were.

## NEXT CHAT STARTS HERE

Done: stages 1, 1b and 2 (decided switches and the old note paths; full report in `docs/archive/lanes/cleanup-stages-1-2.md`) and stages 4 and 5 (2026-12-27, below).
Left: stage 3.

**Proof for every stage** (numbers in the commit message):
1. The note plan is byte-identical: `node tools/fastlane/plan.mjs tools/note-faults/fixtures/grooves.json > new.json`, and the same in a
   `git worktree add --detach ../base origin/main` (build both first).
2. No undefined names over all source files joined (a per-file check misses them), `node tools/harness/run.mjs` green, and the Chrome tests you touched by name.

## Stage 3: faster, steadier Chrome tests
- Hundreds of fixed waits (`await w(ms)`) in tests/run.py: poll for the state instead. First numbers: `docs/archive/lanes/test-speed.md`.
- Split tests/run.py by area with a shared helpers module; keep `--changed`, `--core`, `--shard`.
- Move Chrome tests that only check notes or data to the Node harness.

## Stage 4: ship less to the phone (2026-12-27, v2.197, done)
- The TODAY sheet, its items, RATE GROOVES and all test grooves (48a-48e) are `dev.js`, fetched when one is opened from MENU > DEV (`devOpen`, 48-review.js). Nothing was deleted
  (Wim: "keep the functionality for later work"). The test browser gets the file at the start; `#nodev` in the address = an ordinary phone.
- Unpacked code 7.0 -> 2.8 MB, download 1.17 -> 0.93 MB. Stays in the app: 70d (the phone test at first start plays it), 52-arranger and 21b/21c (small, wired into the voices and the hooks).
- `revClosed` ran `tnResetAB` at every closed sheet; without the tools `shippedSync` does its side work (caches, engine settings).
- Switches that may be folded now: `TOUCH_OFF` (lost 2026-12-24; shares code with `NVAR_OFF`), `KEYFIX_OLD` (a test still uses it).

## Stage 5: code, repo and docs (2026-12-27, done; Wim: "clean up code, clean up documentation")
- Code: the vocal wizard and the old SING sheet (nothing opened them), 20 other unused functions and tables, the decided switches `KSUB_OLD`, `BWGT_OLD`, `BCHAR_OFF` with their old
  sides and three parked TODAY items, 235 style rules for screens that no longer exist.
- Kept although the app itself never calls them, because tests or tools do: `fitToBassPat`, `revPlanNotes`, `renderRng`, `crateLoad`, `chopSet`, `fitWord`, `shiftCost`, `voxOwn`,
  `alignNudge`, `hookDials`, `pbResetPart`, `vlOn`, `vlWithB`, `ladderSpread`, `tnSnapClear`. `HUM_ON` stays: "set aside for now".
- Repo: 25 unused images, the shipped patches in docs/builds, the old editor mockup. The public site gets only the app (pages.yml).
- Docs: one HANDOFF, an index, a generated code map, finished work in `docs/archive/`.
- Not done: finished studies in tools/ (they do no harm); pointers to `~/workspace/...` specs that are not in the repo.
