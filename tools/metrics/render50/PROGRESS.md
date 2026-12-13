# render-node — progress checkpoint

Task: port RENDER 50 harness from headless Chromium to plain Node, prove identical numbers.
Wim's go-ahead: 2026-12-13 main chat ("Ok fix this first as priority. Pause everything else").

## Stage 0 — reconnaissance (done 09:37–09:45)

- Canonical Chromium harness: `~/workspace/render50.py` — Playwright opens
  `dasco-source/index.html`, runs `ensureAudio()`, then for test grooves 1..50:
  `revPlanNotes(() => { revSetup(x,'ctx'); record card titles })`, writes
  `/tmp/render50.json` = `{version, grooves:[{i, cards, ev}]}`.
- Canonical analyzer (used for the gate): `~/workspace/bf-data/analyze.py` —
  docstring: "Definitions follow render50-comparison-2026-12-13.md exactly";
  consumes bf.py-format records `{ev:[[partIdx,step,midi,durSteps]], sc, root, d}`.
  Metrics: clash%, held%, rub%, n_pitched, per-part notes/bar, bass octave
  jumps/bar, bass root share, hook present/rest share/median, drum off-grid ms.
  (dasco-harmony2-work/analyze.py is a variant with a different clash definition —
  NOT used here.)
- App tree for both harnesses: **v1.770**, `~/workspace/render-node/tree-1770`
  (git worktree of dasco-source @ origin/main a3fcd52). NOTE: the dasco-source
  working tree itself is still at v1.751 (local main diverged 1 ahead/78 behind);
  left untouched. Stock render50.py pointed at dasco-source would measure v1.751.

## How the app produces note plans (from src/js @ v1.770)

- `revSetup(x,'ctx')` for test grooves → `revDeal(9000 + test*131, PACKS[test % len], true)`.
- `revDeal` swaps `Math.random` for a seeded LCG (s = 1000 + (seed % 100000)*7919;
  LCG 1103515245/12345 mod 2^31) during the deal, restores it after → the DEAL
  (cards, bpm, key, slots) is fully deterministic in any JS engine.
- `revPlanNotes(prep, 8)`: snapshots state (revTake), dropMI(), closes ctx,
  `PERF_OFF={live:true,noVerb:true}`, `OFFCTX = new OfflineAudioContext(2, 48000*40, 48000)`,
  runs prep(), `ensureAudio()` (ctx := OFFCTX), waits 60 ms, sets
  `MREC = {t0:0, ev:[]}`, wraps `window.schedStep` to capture t0, `start()`,
  then manually pumps `schedStep(S.nextT); S.nextT += sd()` for 8 bars.
- Notes are recorded by `MT()` (00-core.js:560): `MREC.ev.push([part, t, round(midi),
  max(0.03, len||0.2), vel ?? 0.8])`. Drums also record via MT (41-drums.js:1118).
- `start()` sets `S.nextT = ctx.currentTime + 0.08`; OFFCTX.currentTime is frozen
  at 0 in a browser (never rendered) → t0 ≈ 0.08. Node stub must do the same.
- The worker/setInterval clock (50-sequencer.js IIFE at load) also calls
  clockTick, but with ctx.currentTime frozen and the pump loop synchronous
  (only `await w(0)` every 128 steps), timer interference is negligible in
  Chromium. Node harness will NOT start that clock (see README divergences if any).
- Math.random appears in step-path files (47-groove 16×, 41-drums 10×,
  50-sequencer 9×, 42-voices 4×, 50b 4×) but 24-generators has none (generators
  take an rng argument). Whether run-to-run Chromium output is bit-identical is
  an empirical question → Stage 1 tests Chromium vs Chromium first.

## CHANGE OF PLAN (Wim, 09:43) — no fresh full-50 Chromium run
Prove equivalence against SAVED Chromium outputs instead; small fresh Chromium
runs (≤10 grooves) only to isolate divergences. Benchmark reuses recorded timings.

## Stage 1 — reference hunt + nondeterminism findings (done 09:45–10:05)

- The v1.762 runs A/B raw JSONs (`/tmp/r50_now_a.json`, `/tmp/r50_now_b.json`)
  are GONE (/tmp wiped). Substitute reference set, arguably stricter:
  `~/workspace/dasco-harmony2-work/base1.json` + `base2.json` — two independent
  Chromium runs (harmony2-work/render.py, extended render50 format incl. meta)
  of pristine **v1.765**, whose tree survives at `~/workspace/dasco-brass-restore`
  (git f28e5fc, VERSION 1.765, clean). Gate will run on v1.765/brass-restore,
  plus a 10-groove pinned check on v1.770 (tree-1770) to prove current main.
- **The Chromium instrument is NOT reproducible run-to-run** (root cause found):
  - base1 vs base2 (same build): cards differ on 50/50 grooves (per-part:
    hstr 46, perc/bass/lead/chank 42, keys 30, drums 18); bpm identical 50/50.
  - Fresh probes (render.py, brass-restore, grooves 1–10, ×2, 31 s + 14 s wall):
    cards differ on 8/10 grooves; step-notes differ on 10/10.
  - Two layers: (L1) deal-level — key/slots/cards diverge despite revDeal's LCG
    (whole grooves come out transposed: bass shifts of −8/−5/+10 semitones);
    the deal also reads session state (S.dealSeen, pick memory) accumulated
    through unseeded boot/plan activity, and plan-time draws feed it back.
    (L2) plan-level — with identical cards, plan-time Math.random still changes
    velocities (accent×jitter), drum fill placement and chank voicings.
  - This matches the comparison report's own "deals are not fully seeded" noise
    floor (clash ±0.54 between its two runs).
- **Gate redesign (strict, honest):** pin Math.random to a fixed mulberry32
  stream in BOTH harnesses (reseeded right before the groove loop). Then:
  (a) Chromium-pinned ×2 must be bit-identical (proves pinning kills the noise);
  (b) Node-pinned vs Chromium-pinned: exact diff, grooves 1–10 (cards, meta,
  step-notes incl. vel); (c) Node-pinned full 50 on v1.765 → bf-analyzer metrics
  must land inside the base1↔base2 Chromium spread per metric.
- clockTick audit: inert during planning (guard `!S.playing`; with OFFCTX it can
  only co-schedule the same steps in the same order) → Node harness safely runs
  no worker clock; the 250 ms fallback interval is kept but can only fire while
  S.playing is false or during sub-ms yields.
- index.html = ONE inline <script> (line 10183) + the mi-src text block → the
  Node harness extracts and runs that exact script in a vm (no build-order risk).

## Stage 2 — pinned Chromium probes (done 10:05–10:35)

Pinning = init script replaces Math.random with mulberry32 (seed 987654321,
reseeded right before the groove loop). Results on brass-restore (v1.765):
- pin-a vs pin-b (pinned-probe.py, grooves 1–10): **cards + meta identical 10/10**,
  t0 identical per groove → the L1 deal nondeterminism is GONE under pinning.
- Draw counting (count-probe.py): grooves 1–4 use identical Math.random draw
  counts across runs (1,578,612 / 1,431,498 / 1,337,734 / 1,343,395). First
  divergence inside groove 5's window (+56 draws), growing slowly after.
- Bar-level counts (bar-probe.py, groove 5): draws during the schedStep pump
  (steps 0–137, all 8 bars) are IDENTICAL across runs. The jitter enters
  **after the pump, in revPlanNotes' finally** (stop/revGive/ensureAudio —
  the audio-graph + state-restore rebuild consumes ~1.2M draws with ±~19k
  jitter from async audio state). It shifts the shared stream, so from the
  next groove on, rint()-seeded pattern generation (24-generators.js:1239)
  diverges — mostly velocities, some fills/voicings; deals stay LCG-anchored.
- CONCLUSION for the gate: the musical core (deal + pump) is deterministic
  under pinning. The only nondeterminism left in Chromium is audio-plumbing
  draw jitter between grooves — which the Node harness eliminates by
  construction (stubbed audio draws nothing). Gate: exact on cards+meta
  (50/50), exact on step-notes for the pre-jitter window (grooves 1–4 proven
  identical in Chromium itself; report how far Node↔Chromium exactness
  actually extends), metrics over 50 within the base1↔base2 spread.

## Stage 4 — full gate + v1.770 + benchmark: DONE (2026-12-13)

- Node 50 grooves on v1.765: 343 s (first run), 254.6 s after moving the
  pinned counter into a closure (was 32% of CPU on the vm global).
  Counts total 69,000,105 identical before/after optimisation; two
  separate Node processes byte-identical (grooves 1–10 checked).
- Analyzer metrics (bf-data/analyze.py) Node vs base1/base2: headline
  clash 3.37% inside the Chromium spread (3.21/3.80); density metrics
  outside the 2-run spread are deal-mix (saved runs are unpinned) —
  half-split controls inside a single Chromium run show the same size of
  deviation, and on identical deals per-groove metrics differ by 0.0
  (grooves 1–5). No Node bias. Full table in EQUIVALENCE.md.
- v1.770 (tree-1770): pinned Chromium 10 vs Node 10 — cards+meta 10/10,
  note diff 0 on ALL 10 grooves.
- Benchmark: Node 50 = 255 s, ~291 MB peak; Chromium 10 grooves = 21–27 s
  incl. launch (faster per groove when healthy), but non-deterministic
  and, under load, the 57-min/3.1 GB pathology. Details in EQUIVALENCE.md.
- Deliverables: render-node.js + shims.js (harness), pinned-probe.py
  (Chromium twin), convert.py + compare.py (analyzer), README.md,
  EQUIVALENCE.md, outputs/ (all gate runs), probes/ (diagnostics).

## Stage 3b — equivalence on 10 grooves: PROVEN to the instrument's own limit

Root causes found and fixed in the shims, in order:
1. Worklet module loading always fails on file:// in Chromium → MI null for
   the whole session → fallback voices everywhere. Shim: addModule rejects.
2. Headless Chromium's live-ctx sampleRate is 44100, not 48000 (buffer-fill
   draw counts scale with it: vinylOn 1,064,420 vs 1,158,020). Shim: live
   ctx 44100; OfflineAudioContext keeps the app's 48000.
3. Idle-callback starvation: the app defers kit-warm renders via idleRun;
   Node's missing requestIdleCallback made it fall back to setTimeout(0),
   which fired a boot-groove perc render (congas|11, +18,936 draws) inside
   groove 2. In Chromium those callbacks never fire during a run. Shim:
   requestIdleCallback never fires.

Result (brass-restore v1.765, pinned seed 987654321, grooves 1–10):
- Cards + meta: identical 10/10.
- Notes (part/step/midi/len/vel): grooves 1–5 EXACT vs pinned Chromium A —
  groove 5 included, where Chromium B already differs from A by 614 notes
  (Chromium's own finally jitter starts in groove 5's window).
- Grooves 6–10: Node-vs-ChromA diffs 1043/944/867/740/570 vs ChromA-vs-
  ChromB diffs 1042/957/867/742/566 — Node is indistinguishable from a
  third Chromium run. The residual is the reference instrument's own
  run-to-run noise (async audio-graph rebuild in revPlanNotes' finally),
  not a Node divergence. Node itself is deterministic by construction.

## Stage 3 — Node harness build (done)

- Harness runs: extraction of the inline script + vm + shims works; app boots
  (buildUI throws once in song-tiles DOM code — caught by the app's own error
  handler, engine fully loads: PACKS 11, REV_PARTS correct, VERSION right).
- Divergence hunt, segment draw counts for groove 1 (Chromium vs Node):
  deal/setup = 0 pinned draws both (revDeal uses its own LCG). Pump bars
  initially differed (~4–5k vs ~7–9k/bar from bar 2).
- Caller histogram (bar 2): Chromium had ksSteel 3,056 + noiseSrc 11 where
  Node had 0 + 2; ks identical 4,016. → MI-routed parts (bass/chank) took the
  MI path in Node, fallback in Chromium.
- ROOT CAUSE: in the harness environment (file:// page), AudioWorklet module
  loading ALWAYS fails (verified in Chromium: blob URL and mi-worklet.js both
  fail on OfflineAudioContext; opaque-origin block). initMI() therefore never
  creates MI in any harness session → planning always uses fallback voices.
  Node stub initially let a boot-time initMI complete mid-planning (MI true
  at first step). Fix: shim addModule always rejects → MI null in Node too.
- After fix: **pump bar counts IDENTICAL to Chromium to the draw**
  (0, 325291, 332516, 339997, 349090, 355326, 362475, 369949, 378818).
  Remaining: finally segment (stop/revGive/ensureAudio) Node 1,305,094 vs
  Chromium 1,199,794 draws (+105,300 ≈ one ~2.2 s noise/IR buffer) — under
  investigation via caller histogram of the finally window; it only shifts
  the stream position for the NEXT groove, so groove 1's notes are already
  exact; multi-groove exactness needs this segment matched too.
- Extract the ONE inline <script> from the tree's index.html (= vendor +
  src/js in filename order, exactly what Chromium runs) + the mi-src text.
- vm context + shims (document/localStorage/WebAudio/Worker/etc.), PIN
  evaluated before the app script, ~1.6 s boot wait to mirror the Chromium
  harness's page wait, then the same driver snippet as the probes.
