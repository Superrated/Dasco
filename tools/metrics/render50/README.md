# render-node — RENDER 50 without a browser

A Node port of the Chromium/Playwright RENDER 50 measurement harness
(`~/workspace/render50.py` + `dasco-harmony2-work/render.py`). It loads the
app's built `index.html` script into a Node `vm` context with minimal
browser shims, deals the 50 REVIEW test grooves through the app's own
`revSetup`/`revPlanNotes` path, and writes the same note-plan JSON the
Chromium harness writes. The metrics were always MIDI-level (pitch, step,
length, velocity) — no audio is ever rendered, in either harness.

## Run it

```sh
node render-node.js <treeDir> <out.json> [N] [seed] [bootWaitMs]
# e.g. the full gate on the current tree:
node render-node.js ~/workspace/dasco-source out.json 50
```

- `<treeDir>` — any Dasco checkout with a built `index.html` (the harness
  extracts the inline app script + the `mi-src` worklet text from it).
- `N` — grooves to deal (default 50). `seed` — pinned RNG seed (default
  987654321). Output format is identical to the Chromium driver's:
  `{version, counts, grooves:[{i, cards, meta, ev, t0, d}]}`.
- Feed the analyzer: `python3 convert.py out.json out.jsonl` converts to
  the bf.py record format consumed by `~/workspace/bf-data/analyze.py`
  (the canonical analyzer; definitions per
  `render50-comparison-2026-12-13.md`). `compare.py` runs the metric
  table across three converted runs.

## The pinned RNG (read this before trusting any render)

The stock Chromium harness is **not reproducible**: it never seeds
`Math.random`, so the boot groove, session state (`S.dealSeen`, pick
memory) and every plan-time draw differ per run. Two Chromium runs of the
same build deal different cards on 50/50 grooves. On top of that, each
`revPlanNotes` finally (stop → restore snapshot → rebuild the live audio
graph) consumes a timing-dependent number of draws, so even with a pinned
stream Chromium stops agreeing with itself partway through a run (in the
v1.765 reference runs: exact through groove 4, jitter from groove 5).

Both harnesses here therefore pin `Math.random` to a mulberry32 stream
(seed 987654321), installed before the app loads and **reseeded
immediately before the groove loop**. Under the pin:

- deals are reproducible (the deal itself uses `revDeal`'s own LCG, but it
  also reads session state accumulated through the pinned stream);
- the Node harness is **fully deterministic** — separate processes produce
  byte-identical output;
- Chromium is deterministic until its finally jitter starts.

`pinned-probe.py <treeDir> <out.json> [N] [seed]` is the Chromium twin
(same pin, same driver) used for the equivalence gate.

## What the shims fake, and why (shims.js)

The deal/plan path is pure JS and runs untouched. Everything else is a
sink that absorbs calls without throwing and without consuming pinned
draws — except where Chromium's real behaviour consumes draws, which the
shims reproduce exactly:

- **Audio graph**: universal stub nodes/params. Buffer channel data is
  cached per channel (the app fills buffers via `getChannelData` and reads
  them back). `OfflineAudioContext.currentTime` is frozen at 0, like a
  never-rendered offline context in Chromium.
- **Sample rate**: the live `AudioContext` stub runs at **44100 Hz** —
  headless Chromium's default device rate. Buffer-fill draw counts scale
  with it (the vinyl-noise buffer differs by ~94k draws between 44100 and
  48000); the offline context keeps the 48000 the app asks for.
- **AudioWorklet**: `addModule` always rejects. Verified in Chromium: on a
  `file://` page the worklet module (blob URL and `mi-worklet.js` alike)
  fails to load, so `initMI()` never creates the MI engine in a harness
  session and every MI-routed part (bass, chank, …) uses its **fallback
  voice** during planning. This was the single biggest divergence source.
  (On the live https site MI does load — RENDER 50 numbers are harness
  numbers, and the harness never runs there.)
- **Idle callbacks**: `requestIdleCallback` never fires. The app defers
  kit-warm renders through it; under the busy Chromium harness they never
  fire inside the measured window either (verified empirically — a queued
  warm-up render that fires in Node bends the stream by ~19k draws and
  desynchronises every later groove). Dropping them matches the reference.
- **DOM**: element stubs with the handful of real values the boot path
  reads (`mi-src` text, viewport, `navigator.webdriver: true` to mirror
  the Playwright environment). One app boot error remains, caught by the
  app's own handler exactly as a null-DOM quirk: `songTilesTick` reads
  `dataset` of a null element during `buildUI`. It does not touch engine
  state (verified: full state loads, all gate numbers reproduce).
- **Storage**: in-memory `localStorage` = a fresh profile, same as the
  harness's fresh Chromium context.

## Equivalence (summary; full report in EQUIVALENCE.md)

On the v1.765 tree (the tree the saved Chromium reference runs used), with
the pin: cards+meta identical 10/10 grooves; note plans **exact** (part,
step, pitch, length, velocity) for grooves 1–5, and for grooves 6–10 the
Node↔Chromium differences are the same size as Chromium↔Chromium
differences (the reference's own jitter). On the v1.770 tree: 10/10
grooves note-exact. Over 50 grooves, the canonical analyzer's headline
metrics land inside the two saved Chromium runs' spread; remaining
deviations are deal-mix (the saved runs are unpinned, so they deal
different grooves), proven unbiased on identical deals.

## Benchmark (this VM, 1.5 CPU)

| run | wall clock | peak RSS |
|---|---|---|
| Node, 50 grooves (v1.765) | **255 s** | ~291 MB (10-groove run) |
| Node, 10 grooves | 64–68 s | 291 MB |
| Chromium pinned, 10 grooves (incl. launch+load) | 21–27 s | — |
| Chromium render50, recorded (bf-data) | ~55–75 s per 20 deals | — |
| Chromium under parallel-lane load (2026-12-13) | one render took ~57 min; a harness held ~3.1 GB and pushed load to 30–40 | ~3.1 GB |

Honest read: a single healthy Chromium run is ~2–3× faster per groove
than this Node port (the app's synth-buffer renders dominate, and
Chromium's V8 tiers them well). The Node harness wins on the things that
actually hurt: it is deterministic (Chromium is not), it has no browser
process tree to balloon or collide with other lanes, its worst case is
its only case (~5 s/groove, every time), and it can run anywhere Node
runs. If raw speed is ever needed, the remaining fat is in the app's own
render functions, not the shims (profile in EQUIVALENCE.md).

## Files

- `render-node.js` — the harness (extraction, pin, driver).
- `shims.js` — the browser environment described above.
- `pinned-probe.py` — Chromium twin of the harness for gate checks.
- `convert.py`, `compare.py` — analyzer conversion + metric table.
- `outputs/` — the runs behind EQUIVALENCE.md.
- `probes/` — one-off diagnostic probes from the divergence hunt
  (segment/caller/stack attribution); kept as evidence, not maintained.
- `tree-1770/` — git worktree of `dasco-source` at v1.770 used for the
  current-main check (the main clone's working tree is older; untouched).
