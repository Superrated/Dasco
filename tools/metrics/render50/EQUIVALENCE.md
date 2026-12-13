# Equivalence report — Node harness vs Chromium harness

Date: 2026-12-13. Harness: `~/workspace/render-node/`. Canonical analyzer:
`~/workspace/bf-data/analyze.py` (definitions follow
`render50-comparison-2026-12-13.md`).

## Reference material (and a substitution, documented)

The brief pointed at the saved v1.762 A/B runs behind
`~/workspace/user/files/render50-comparison-2026-12-13.md`. Their raw
note-plan JSONs (`/tmp/r50_now_a.json`, `/tmp/r50_now_b.json`) no longer
exist — /tmp was wiped. Substitute reference, arguably stricter:
`dasco-harmony2-work/base1.json` + `base2.json`, two independent Chromium
runs (extended render50 driver, same `revSetup`/`revPlanNotes` path) of
pristine **v1.765**; that tree survives intact at
`~/workspace/dasco-brass-restore` (git f28e5fc). All same-tree gate work
therefore runs on v1.765, plus a pinned 10-groove check on v1.770
(`render-node/tree-1770`, origin/main at the time).

## Finding 0 — the old instrument does not reproduce itself

- base1 vs base2 (same v1.765 build, unpinned): **cards differ on 50/50
  grooves**; bpm identical 50/50. Per-part card diffs: hstr 46, perc/bass/
  lead/chank 42, keys 30, drums 18.
- Two fresh unpinned 10-groove probes: cards differ on 8/10 grooves,
  step-notes on 10/10. Whole grooves come out transposed (bass shifts of
  −8/−5/+10 semitones) because the deal reads session state accumulated
  through unseeded boot/plan activity, not only `revDeal`'s LCG.
- Conclusion: "same seeds" for the old harness do not exist. The gate was
  therefore rebuilt on a **pinned stream** (mulberry32, seed 987654321,
  installed pre-load, reseeded before the groove loop) applied to BOTH
  harnesses — this changes nothing about what is measured, it only makes
  the measurement repeatable.

## Finding 1 — where Chromium's remaining jitter lives

With the pin, Chromium-vs-Chromium is exact through groove 4. Draw-count
attribution (per segment of `revPlanNotes`) shows the planning pump is
bit-stable; the first divergence appears inside **groove 5's finally**
(stop → `revGive` → `ensureAudio`): the live-graph rebuild consumes
~1.2M draws with a ±~19k timing-dependent wobble (async audio-graph
state), which shifts the shared stream for later grooves' `rint()`-seeded
generation — mostly velocities, some fills/voicings. Deals stay anchored
(cards identical 10/10 across pinned Chromium runs). The Node harness has
no such channel (stubbed audio draws nothing asynchronously) and is
deterministic by construction — verified: two separate Node processes
produce byte-identical output for grooves 1–10.

## Finding 2 — three environment facts the shims must reproduce

Each was isolated by segment draw-counts and caller histograms of the
pinned stream, groove by groove, until Node's counts matched Chromium's
**to the draw** (groove 1: deal 0, pump bars 325291/7225/7481/9093/6236/
7149/7474/8869, finally 1,199,794, total 1,578,612 — identical):

1. **Worklet never loads on file://** → `initMI()` never creates MI →
   bass/chank/etc. always use fallback voices in harness sessions.
   (Chromium: both the blob module and `mi-worklet.js` fail to load into
   any context on the file:// page.) Shim: `addModule` rejects.
2. **Live-context sample rate is 44100** in headless Chromium, not 48000.
   Buffer-fill draws scale with it (vinylOn: 1,064,420 vs 1,158,020
   draws). Shim: live ctx 44100; offline ctx keeps the app's 48000.
3. **Idle callbacks starve** under the harness: the app's deferred
   kit-warm renders (via `idleRun`/`heavyRun`) never fire inside the
   measured window in Chromium; with a naive `setTimeout(0)` fallback in
   Node, one fired inside groove 2 (+18,936 draws, a `congas|11` perc
   render) and desynchronised everything after it. Shim:
   `requestIdleCallback` never fires.

## The gate — exact note-plan diff (pinned, same tree, same driver)

Notes compared as (part, step, midi, length-in-steps, velocity):

**v1.765 (brass-restore), grooves 1–10** — `outputs/pin-a.json`,
`outputs/pin-b.json` (Chromium), `outputs/node-10.json` (Node):

| groove | cards+meta | ChromA↔ChromB | Node↔ChromA |
|---|---|---|---|
| 1–4 | identical | 0 | 0 |
| 5 | identical | 614 | **0** |
| 6 | identical | 1042 | 1043 |
| 7 | identical | 957 | 944 |
| 8 | identical | 867 | 867 |
| 9 | identical | 742 | 740 |
| 10 | identical | 566 | 570 |

Node matches Chromium A exactly through groove 5 — one groove past the
point where Chromium stops matching itself — and from groove 6 its
distance to Chromium A is the same size as Chromium B's. There is no
Node-specific divergence left; the residual is the reference instrument's
own noise floor.

**v1.770 (tree-1770), grooves 1–10** — `outputs/pin-1770.json`,
`outputs/node-1770-10.json`: cards+meta identical 10/10, **note diff 0 on
all 10 grooves** (that Chromium run stayed jitter-free throughout).

## The gate — analyzer metrics over 50 grooves

Node (pinned) vs the two saved Chromium runs (unpinned) on v1.765,
canonical analyzer, means over 50 grooves (`compare.py`):

| metric | chromA | chromB | node | verdict |
|---|---|---|---|---|
| clash % | 3.214 | 3.802 | 3.367 | inside spread |
| held % | 1.149 | 1.673 | 1.102 | outside by 0.047 (0.09× spread) |
| rub % | 9.551 | 10.990 | 12.789 | outside by 1.80 (1.25× spread) |
| n_pitched | 292.3 | 280.0 | 296.0 | outside by 3.6 (0.29× spread) |
| bass /bar | 5.940 | 5.857 | 5.935 | inside |
| keys /bar | 7.425 | 7.870 | 9.400 | outside by 1.53 (3.44× spread) |
| chank /bar | 15.387 | 14.342 | 14.383 | inside |
| lead /bar | 3.672 | 2.908 | 2.890 | outside by 0.018 (0.02× spread) |
| hstr /bar | 4.117 | 4.027 | 4.388 | outside by 0.27 (3.00× spread) |
| perc /bar | 17.890 | 15.697 | 16.308 | inside |
| drums /bar | 20.915 | 21.345 | 21.413 | outside by 0.068 (0.16× spread) |
| bass jumps /bar | 1.135 | 1.107 | 1.042 | outside by 0.065 (2.36× spread) |
| bass root share | 0.329 | 0.297 | 0.343 | outside by 0.014 (0.45× spread) |
| hook present | 1.000 | 1.000 | 1.000 | inside |
| hook rest share | 0.077 | 0.075 | 0.080 | outside by 0.003 (1.00× spread) |
| hook median | 67.80 | 67.70 | 67.28 | outside by 0.42 (4.20× spread) |
| drum off-grid ms | 3.641 | 3.579 | 3.619 | inside |

Why the "outside" rows are deal-mix, not harness bias:

- The saved runs are unpinned — they deal a *different set of grooves*
  than the pinned Node run and than each other. Density metrics move with
  the deal mix. Control: splitting one Chromium run into halves (25 vs 25
  grooves) produces deviations of the same size for keys_bar (1.51),
  hook_median (1.20), bass_jumps (0.35), clash (2.06) as the Node
  deviations.
- On **identical deals** (pinned grooves 1–10), per-groove metric
  differences Node↔Chromium are exactly 0.0 for grooves 1–5 and ≤0.5
  (hstr_bar, two grooves) in the jitter zone 6–10 — the same magnitude as
  Chromium↔Chromium there. No systematic bias in any part, including
  strings (hstr) and rub.

## Benchmark

This VM (1.5 shared CPU), sequential, nothing else running:

- Node: 50 grooves in **254.6 s** (v1.765; ~5.1 s/groove marginal after a
  ~4 s boot), peak RSS ~291 MB. Fully deterministic across processes.
- Chromium (pinned probe): 10 grooves in 21–27 s wall including launch
  and page load (~2 s/groove marginal). Recorded render50 throughput
  (bf-data logs): ~55–75 s per 20 deals.
- Chromium under the 2026-12-13 parallel-lane load: a single render took
  ~57 minutes and a harness process held ~3.1 GB (VM load 30–40).

So: on a quiet VM the browser is ~2–3× faster per groove; the Node
harness's win is determinism, footprint (~10× less memory), no process
tree to collide with other lanes, and a worst case equal to its only
case. Profile of the Node run (2 grooves, `--cpu-prof`): the pinned-RNG
wrapper was 32% until its counter moved into a closure (now ~5%); the
rest is the app's own synth-buffer renders (ksSteel 16%, vinylOn 8%,
renderTambs 7%, ks 7%, DSP norm 5%) — the same work Chromium does.

## What resisted Node, and how it was shimmed

- The app is one 52k-line inline script built for a real browser: boot
  runs the full UI build. DOM stubs absorb it; one app error remains at
  boot (`songTilesTick` reading `dataset` of a null element, caught by
  the app's own handler) — cosmetic, state loads fully.
- Everything timing-shaped: worklet loading, sample rate, idle callbacks
  (above) — the three that actually changed numbers.
- `revPlanNotes`' finally rebuilds a *live* audio graph and restores the
  snapshot groove; in Node this is all stubs, which is precisely why the
  Node stream stays in sync where Chromium's jitters.
