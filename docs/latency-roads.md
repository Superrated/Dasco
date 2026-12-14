# Latency roads + the per-phone latency self-test (audit + design, 2026-12-14)

Audit on the v1.820 tree (a213c24); no app code changed. Box numbers
price mechanisms (headless Chromium, dummy sink, shared VM — medians
of interleaved rounds). Phone numbers are Wim's own v1.820 PERF
sheet: interactive 29 ms, playback 64 ms, balanced 77 ms; everyday
taps block 3–14 ms.

**One-sentence version:** everyday latency is already good; the
remaining wins are one bad tap (a cold build hiding inside a groove
load), one standing main-thread tax (the meter tap), and one number
no heuristic can guess (the smallest buffer *this* phone can hold) —
so measure it on the phone and keep it.

## The roads, ranked

| # | Road | Gain | Risk | Effort |
|---|------|------|------|--------|
| 1 | Numeric buffer probe, chosen by the phone (Part 2) | 0–14 ms off tap-to-sound where hardware allows; mechanism measured: −31 ms vs 'interactive' on the box | stalls if the phone can't hold it — the existing ladder catches it | small–medium |
| 2 | Pre-warm the incoming groove + paint the tap's answer first | up to ~100 ms of unresponsive time off the one bad tap (groove load: 110 ms blocked on the phone); ~0 elsewhere | none to sound | small |
| 3 | Metering out of the ScriptProcessor (worklet metering; cheap version: unplug off-MASTER + fix the re-attach bug) | ~2–6 ms/s main thread while playing (phone estimate; box 5–13 ms/s) + removes a per-block main-thread coupling | meter must stay the export's number — verifiable to 0.1 LUFS | small (partial) / medium (full) |

### (a) The 110 ms tap block is a cold build, not the deal

The PERF sheet's GROOVE step (`stop(); grooveApply(G1); start()`)
times the synchronous handler. Warm groove swaps on the box:
3.1–8.1 ms (median 3.7). First-ever swap: 564 ms, of which chunk
timers attribute ~500 ms to `kit()` — first construction of the
incoming groove's kit/sound caches. Largest warm chunk is
`applySounds` ~8.5 ms; `refreshB` ~0.1 ms — the DOM is innocent.
Fix order: (1) paint first (pressed state + Sergeant's line, yield
one frame, then swap — fixes the *answer*, not the hitch); (2)
pre-warm the likely next groove during playback / while the library
is open (extends `kitWarmGroove`); (3) chunking `prePlan`/
`applySounds` — real surgery, least gain, not recommended now.
**Mirage: splitting the deal.** The deal is 3–14 ms warm.

### (b) The meter tap — and a known bug

`lufsTap()` (60-ui.js:801–837) builds a `ScriptProcessor(4096,2,2)`
on M.out the first time the MASTER meter row is built, and never
disconnects it. Before the first MASTER visit it does not exist;
from then on it is in the graph for the session. Handler cost
measured: mean 0.7–2.0 ms, p95 ≤ 2.8 ms per callback (cadence
~114 ms at 36 kHz, ~85 ms at 48 kHz) ≈ 5–13 ms/s of main thread on
the box, phone estimate 2–6 ms/s. A ScriptProcessor also forces the
audio render to synchronise with the main thread every block — the
architectural reason to move metering into the worklet (it posts
K-weighted sums + peaks; same `loud*` maths, so the meter stays the
export's number, checkable to 0.1 LUFS).

> **KNOWN BUG (owner: Knipoog; fix rides the next 60-ui.js touch):**
> `MSTL.proc` is never cleared, and `resetAudio()` closes the
> context — so after **any** engine rebuild (latency fallback,
> engine switch, rate change) the tap belongs to a dead context and
> `lufsTap()` early-returns forever: **the LUFS/VU meter silently
> never re-attaches for the rest of the session.** Three-line fix:
> clear `MSTL.proc` when the context closes / in `resetAudio`.
> Independent of the pricing above — a correctness bug.

### (c) The numeric hint probe

`latPick()` (40-audio.js:78–101) today: the SETTINGS pref
(`dd_latpref` auto/fast/safe) wins; on AUTO it returns 'interactive'
unless cores ≤ 4, a remembered fallback (`dd_latfb`), or a slow
first kit build (`dd_latslow`, >400 ms) — those get 'playback'. It
can only name the three category strings.

Measured on the box (raw contexts, medians): 'playback' 95 ms total,
'balanced' 42, 'interactive' 42, **numeric 0.0027 → 10.9 ms**
(baseLatency 2.9 + outputLatency 8), while 0.005 and 0.01 both
clamped to the 'interactive' quantum (42) and 0.02 gave 84. Three
facts: a numeric hint below 'interactive' is requestable and
honoured (context creation already try/catches a refusal,
40-audio.js:181); the mapping is quantised and non-monotonic, so no
desk table can predict a phone; and the categories are not a ladder
on real hardware — on Wim's phone 'balanced' (77) is *worse* than
'playback' (64). Phone expectation, labelled as expectation: from
interactive's 29 ms, a probe plausibly reaches ~15–24 ms on devices
whose HAL allows a smaller buffer (gain 5–14 ms), 0 ms at the floor.

**The guard already exists:** `latWatch()` (40-audio.js:108)
compares audio vs wall clock every planner tick; one stall on the
aggressive setting falls back and remembers (`dd_latfb`); on the
safe setting, four stalls in 30 s sheds load. A probed size slots
into the same rule once two generalisations are made: the watcher's
aggressive/safe test (currently string equality) becomes a size
class, and the fallback lands on the phone's own tested ladder
instead of jumping straight to 'playback'.

**More mirages:** "the LUFS tap taxes all playing" (it doesn't exist
pre-MASTER); 'balanced' as a middle step (it isn't, on the phone
that matters); paint-first alone (fixes the answer, not the 115 ms
freeze behind it); the engine nap / idle graph (CPU cost, not
latency — see perf-roads.md).

## Part 2 — the per-phone self-test (design, adopted 2026-12-14)

Wim's ask: a self-test of how much latency each setting gains *per
phone*. It is the **second half of the first-start calibration**,
not a second ceremony: the auto-quality half picks the engine
(RICH/LIGHT, from measured speed — its signal today is `kitTime`),
then the latency half probes buffers **on that engine**. Also
re-runnable from SETTINGS via a **TEST AGAIN** button beside
AUTO/FAST/SAFE.

**Protocol — `perfLatency()` promoted, not reinvented**
(70-sheets.js:1028). Candidates, safest first so an aborted test
still leaves a sane pick: 'playback', 'interactive', up to two
numeric probes (≈0.006 s, ≈0.003 s). Per size, on the fixed paris
groove: the **gain** (`baseLatency + outputLatency`, the PERF
sheet's own number), the **price** (~5 s played under `perfMeter()`:
stalls, stutters, planner margin, worst frame), and the seven-card
tap burst (worst single tap block). **Pass bar:** zero stalls and
zero stutters, margin never under ~30 ms, worst tap < ~50 ms.
Winner = smallest passing size; ties go to the safer size. Budget
≈ 25–30 s for the latency half (≈20 s with one probe).

**Loopback upgrade (from the field research):** BandLab ("Latency
Fix"), FL Studio Mobile ("Calibrate"), Audio Evolution ("Determine
latency") and n-Track ("latency calibration") all ship a
speaker→microphone loopback test, store one compensation value per
device, and pair it with a manual offset override — the self-test is
the industry standard, not an experiment. Measuring acoustically
also beats trusting Chrome's reported latency, which Chrome
quantises to 8 ms steps for privacy. Native context: AAudio/Oboe
with EXCLUSIVE/MMPA reaches ~10 ms output / ~20 ms round-trip on
good hardware; Dasco's 29 ms is Chrome's shared-stream cost (a
~15–20 ms structural gap no page can close), but native often
doesn't win on mid-range hardware (EXCLUSIVE refused; Google's 2021
top-20 round-trip average ≈39 ms). Audio Evolution defaults to a
2× buffer — one notch above the minimum, deliberately.

**Storage and application:** `dd_latcal = { size, ms, v (app
version), when }` in localStorage. `latPick()` precedence: explicit
user pref → stored calibration → today's heuristics (fallback for
phones that never ran/finished the test). The stored size is a
starting point only: `latWatch` keeps guarding live and steps down
the phone's **own tested ladder** one rung per failure; a
fallen-back phone never re-probes uninvited. Buffer choice and load
shedding (SHED) stay orthogonal.

**What the user sees — words, not numbers:** "Checking what your
phone can handle…" while running; then one sentence — "Your phone
runs the fast sound easily." / "Your phone is happiest with the
safe sound." No sentence if skipped or interrupted. Milliseconds
stay in the dev PERF sheet. SETTINGS keeps AUTO/FAST/SAFE; AUTO's
caption can state the measured result in words.

**Edges:** Bluetooth/route change (test measures the route at test
time; the ladder guards drift; no auto re-test); backgrounded or
screen off (abort, store nothing — the same `document.hidden` rule
`latWatch` and `kitTime` already use); a phone failing every
aggressive size keeps 'playback' and that *is* a passing outcome;
a refused numeric hint records the probe as failed (creation is
already try/caught); app updates (version stored; a re-test may be
*offered* in SETTINGS, never forced); manual engine switch in
SETTINGS (stored latency result still applies; ladder guards any
mismatch).

**Build shape:** `perfLatency()` parameterised (candidate list +
pass bar; returns the full ladder); `latPick()` reads `dd_latcal`
between pref and heuristics; `latWatch()` aggressive/safe by size
class + step down the stored ladder; SETTINGS TEST AGAIN + AUTO
caption; first start runs it after the quality half, foreground
only, abort-clean. Tests: precedence (pref > calibration >
heuristics), ladder step-down from a numeric size, abort stores
nothing. No TODAY item — no sound changes.
