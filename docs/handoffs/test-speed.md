# Lane handoff: faster test runs (opened 2026-12-19 22:47)

Wim: "Things seem to be moving very slow" -> "How can we speed up test runs?" -> picked 3 (CI), 2 (no fixed waits), 4 (batching).

**Done (2026-12-19):**
- 3. CI already existed: `.github/workflows/tests.yml` runs the core gate (22) and the full suite in 4 shards (report only) on
  every push, ~8 min. New: `sh tools/quickcheck.sh beta` (Node harness + Node scorecard, ~1.5 min, no Chrome) for beta
  pushes, and `sh tools/ci.sh [watch]` to read the run's jobs and FAIL lines with `gh`. Rule in CLAUDE.md.
- 4. Batching rule in CLAUDE.md: small fixes from one chat go out in one push.

**Open: 2. Fixed waits in the Chrome tests** (tests/run.py has ~460 `await w(ms)` / `wait_for_timeout`). On a slow box a
fixed wait makes a test fail by chance (2026-12-19: `today_listening_sheet` failed 4 of 5 runs on its 900 / 200 ms waits after
a star and a close; polling fixed it, v1.980). The job:
1. From the CI shard logs (`gh run view <id> --log`) and `tests-nightly.yml` history, list the tests that flip (pass on a
   rerun with no code change). Start with those.
2. Replace each fixed wait that waits for a STATE (playing, a sheet open, an item advanced, a groove restored, a render done)
   with a poll: `for(let k=0;k<N&&!ready();k++)await w(100)` (cap = old wait x3), same check after. Waits that sample over
   time on purpose (level meters, 'it stays silent for 1 s') stay fixed.
3. Do not change what a test checks. Run each edited test 3 times locally, then let CI confirm.
4. Known red on v1.976+: `palette_follow_colour` ("follow home" gives [60,60,60]): fails on origin/beta too, not a timing
   flake; look at it separately.
