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

**Done (2026-12-19 late, v1.984): the full suite's standing reds.** CI's 4 shards had been red on every push (report only,
so the run said success). Of the 8 that failed every run: 5 tests predated decisions already made and now check the
decided behaviour (`warmer_values` reads the pre-tad base under HOOKCUT_MUL; `palette_follow_colour` step-3 written hook;
`magic_button` opens 🧰 TOOLS; `house_bounce_dodges_kick` allows the v1.935 beat-one root, seeded; `chank_chord_guard`
allows the pass's anticipations, key pinned, manipulation check on chord 9). 2 were app bugs: fast EXPORT stems ~2.5 dB hot
(read `M.master.gain.value` before the offline ramp ran; `masterGainWant()` now) and the booth comp screen at 360x640
(★/☆ fallback-font line height; fixed line height + 5 px gap, headroom 11 -> 29 px). Flakes: `today_listening_sheet` was an
app race (star then DONE within the 100 ms fade dealt the TODAY groove over your session; tnPlay's fade callback now bails
when the sheet closed or another item took over); `honesty_batch` (test's fake vocal reached playVox); `anchor_marks`
(360 px pixel overlap).

**Still red, on purpose:**
- `hunt_fix_editor_copy_identity`: a REAL gap. START FROM WHAT I HAVE on a bass card loses or moves 12-29 notes: the
  play-time devices added since v1.857 (PHRASE_OWN, SPREAD, bed, pushes, longer bass, the one-note pump pins) change a
  dealt card but skip an own line, and the copy does not bake them. Needs its own lane (bake each device, or let the
  devices run on a copy made from a card); Wim's call.
- `no_strong_beat_clashes`: plays 6 s real time; the logged rare clash it is meant to find (docs/todo/hook-layer-todo.md).
