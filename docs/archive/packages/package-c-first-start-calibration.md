# Package C — First-start calibration build (owner: Claude)

**Status 2026-12-23: the quality half is built (beta v2.085, `src/js/70e-phone-test.js`), without the dev-flag phone round first: the A56's 822 is
the only anchor, a second phone is still wanted. The latency half is open.**

Build package; stops before pushing (see `INDEX.md`). This package
**supersedes the owner** on the "Latency self-test build" line in
the morning TODO deltas: the design was Knipoog's audit work; the
build is Claude's. Knipoog keeps CALIBRATE and the LUFS-meter bug —
different items, do not fold them in.

## Outcome

ONE first-start calibration with two halves, replacing the
cores/RAM guess:

1. **Quality half** — a small silent performance test renders the
   real engine and picks RICH or LIGHT for this phone (or says,
   plainly and once, that the phone is too slow).
2. **Latency half** — on the chosen engine, the phone probes buffer
   sizes safest-first and keeps the smallest it can hold.

Both halves store their result per device, both are re-runnable
from SETTINGS (TEST AGAIN), and a manual pick by the user always
wins over any stored result.

## Why the guess has to go

Current rule (v1.562, `40-audio.js`): `CAPABLE_DEV = cores >= 8 &&
deviceMemory >= 4` → auto-RICH, else LIGHT, until the user picks
(`S.engSet`). Known failures: a Pixel 6 passes the rule (8 cores)
but its Tensor G1 is weaker per-core than a Galaxy A56 — core count
does not predict DSP cost; `deviceMemory` is Chrome-only, rounded/
capped, and missing in Safari, where the code defaults it to 8, so
unknown phones can be misread as capable. House metric rule: a
render of the real engine measures the real outcome; a proxy
(cores/RAM) loses to a render every time.

## The corrected PERF picture — read this before touching thresholds

The auto-quality spec on file predates two corrections from
2026-12-14. **Its threshold section is formally ON HOLD (Wim:
"let's hold on, I think the numbers have changed") and its
T_RICH = 800 would already demote a known-good phone. Do not build
to the old numbers.**

- **The LIGHT sample-rate change arrived in v1.808, not v1.797.**
  (An earlier spec draft says v1.797; the double-check corrected
  it: the v1.803 tree has no `LIGHT_SR` at all.) Since then LIGHT
  plays at 36 kHz; every pre-v1.808 LIGHT number was measured at
  the phone's native rate and overstates LIGHT's cost.
- **The v1.820 phone sheet (Galaxy A56, Wim's own run):** RICH
  **822** ms/s, LIGHT **454**, PEAK **794** (now *below* the RICH
  groove, −3%), wobble 8%, live on RICH GOOD, 0 stutters/stalls,
  min margin 64 ms. The same phone's v1.803 sheet read RICH 703.
  **Session-to-session spread is ~17%** — any hard line near a
  known-good phone's range is fragile.
- **Double-check verdict (same box, interleaved, each version's
  own `perfRender`):** RICH v1.820 is −3.9% vs v1.803 (no
  regression); LIGHT −23.1% is real (−18.4 pts rate, ~−6 pts
  per-sample savings). The phone sheets' difference was run
  conditions, not code.
- **There is currently NO measured borderline phone for LIGHT.**
  The old Pixel 6 anchor was pre-36 kHz and is stale: at most the
  Pixel is still a RICH question. Thresholds are therefore
  absolute, set from the score with headroom — not a split between
  two known phones.

**Provisional thresholds (re-derive at build time; see the
calibration protocol below):** T_RICH ≈ 900 (the A56 passes at both
703 and 822 + wobble; SHED is the live net), T_LIGHT = 850 (LIGHT
at 850 still holds ~15% margin under the realtime wall).

**Lessons that survive the hold:**

1. Spread beats any tidy line (above).
2. **Bias the decision to RICH.** A false RICH is corrected live
   (SHED drops a stalling visit to LIGHT; the user can pick
   LIGHT). A false LIGHT is a silent, permanent quality loss the
   user never discovers. Asymmetric costs, asymmetric line.
3. **Grey-band second render.** One RICH render decides clear
   cases; a score in the grey band pays for a second render and
   takes the faster (the PERF test itself counts the faster of
   two). Borderline phones get the fairer number; fast phones
   don't wait.
4. **No too-slow shortcut.** The LIGHT/RICH cost ratio measured
   0.79 on one sheet pair and 0.55 on the other — a RICH score of
   1500 can mean LIGHT ≈ 825, a pass. When RICH fails, the LIGHT
   render always runs; correctness over a few saved seconds, and
   only on slow phones.

## Quality half — build spec

Reuse the PERF machinery; do not invent a JS benchmark (PERF
showed the cost lives in reverbs, the idle graph, the hook and the
MI worklet — none of which a JS loop touches).

- **Instrument:** `perfRender()` in `70-sheets.js`, with
  `PERF_OFF.live = true` (live engine settings, the phone's
  shorter reverbs). Since v1.802 it renders each engine at the
  rate that engine really plays at (48000 forced for RICH,
  `LIGHT_SR` for LIGHT) — keep that property; see the light32
  interplay below.
- **Mini test:** 1 warm-up bar, not counted (the first render
  builds kits/caches and always reads slow — the full PERF test
  warms up for the same reason), then ONE measured render: 2 bars,
  all seven parts, fixed seed. Score = wall time per second of
  music (PERF's ms/s unit). Target total test time under ~3 s on
  a mid phone. Silent (OfflineAudioContext; no gesture needed).
- **When it runs:** only when the user has never picked an engine
  (`!S.engSet`) and no stored auto result exists. On the welcome
  screen, after first paint, in idle time — the one clean window
  (no live engine exists yet; `perfRender` tears its context
  down, which is fine pre-start and not mid-groove). No spinner;
  at most a small line "Tuning the sound for your phone…" if it
  takes >1 s. If the user taps PLAY first: start LIGHT, abandon
  the test, retry next launch (max 3 attempts, then stay LIGHT).
- **Decision (three outcomes):** score_rich ≤ T_RICH → RICH.
  Above → render LIGHT: score_light ≤ T_LIGHT → LIGHT; above →
  TOO SLOW (still LIGHT). Errors / no OfflineAudioContext →
  LIGHT, silently: only a *measured* LIGHT failure earns the
  too-slow statement.
- **Too slow — Wim's wording (2026-12-14), one sentence + one
  button, shown once:**
  > "This phone's processor is too slow for Disco Dasco — the
  > music will stutter. You can try anyway, but it will sound
  > better on a newer phone."
  [TRY ANYWAY] plays LIGHT. Stored with the result so it never
  nags twice; reappears only after a re-test.
- **Storage / override:** `dd_engAuto = RICH|LIGHT|TOOSLOW`,
  `dd_engScore`, and an engine-version stamp in localStorage.
  The result sets the starting engine but does **not** set
  `S.engSet` — a manual SETTINGS pick always wins, forever.
  `ecoFx()` changes: `CAPABLE_DEV` stops deciding; replace with
  "auto result is not RICH" (cores may stay as a pre-filter:
  ≤2 cores skips straight to the LIGHT check, saving test time).
- **SETTINGS surface:** SETTINGS > PHONE AUDIO gains one line —
  "Tested on first start: RICH (score)" — and a TEST AGAIN
  button (shared with the latency half). A re-test also runs when
  the engine-version stamp changes (a heavier engine shouldn't
  inherit an old pass).
- **Field learning:** if an auto-RICH phone later stalls
  repeatedly (the `latWatch` hiccup machinery already counts
  this), downgrade the stored auto result to LIGHT and say so
  once — Sergeant's existing hiccup line is the pattern.
- **Fail-safe:** any doubt → LIGHT, never RICH. Error, timeout,
  battery-saver throttling, private-mode storage failure: LIGHT,
  no message, unless the LIGHT render itself failed the bar.
- **Size:** ~100 lines new (mini test + decision + storage), the
  `ecoFx` one-liner, one SETTINGS line + button, one welcome
  message. No new screens.

## Latency half — build spec

Design adopted 2026-12-14 (the full audit + design is in
`docs/latency-roads.md`, which lands in the repo with this
handover). Condensed build shape:

- **Protocol — `perfLatency()` promoted, not reinvented**
  (`70-sheets.js`, ~line 1028). Candidates safest-first, so an
  aborted test still leaves a sane pick: 'playback',
  'interactive', up to two numeric probes (≈0.006 s, ≈0.003 s).
  A numeric hint below 'interactive' is requestable and honoured
  (measured on the bench: 0.0027 s cut the reported total from
  42 ms to 10.9 ms), but hints quantise non-monotonically — no
  desk table can predict a phone, which is the whole point of
  probing on the device. Expected gain per phone: 0–14 ms.
- **Per size, on the fixed paris groove:** the gain
  (`baseLatency + outputLatency`, the PERF sheet's own number),
  the price (~5 s played under `perfMeter()`: stalls, stutters,
  planner margin, worst frame), and the seven-card tap burst
  (worst single tap block). **Pass bar:** zero stalls, zero
  stutters, margin never under ~30 ms, worst tap < ~50 ms.
  Winner = smallest passing size; ties go to the safer size.
  Budget ≈ 25–30 s for this half (≈20 s with one probe).
- **Storage / application:** `dd_latcal = { size, ms, v (app
  version), when }`. `latPick()` precedence: **explicit user pref
  → stored calibration → today's heuristics** (the fallback for
  phones that never ran or finished the test).
- **`latWatch()` generalisations (the guard already exists):**
  today it compares audio vs wall clock every planner tick; one
  stall on the aggressive setting falls back and remembers
  (`dd_latfb`); on the safe setting, four stalls in 30 s sheds
  load. Two changes: the aggressive/safe test (currently string
  equality) becomes a size class, and the fallback lands on the
  phone's **own tested ladder**, one rung per failure, instead of
  jumping straight to 'playback'. A fallen-back phone never
  re-probes uninvited. Buffer choice and load shedding (SHED)
  stay orthogonal.
- **UX — words, not numbers:** "Checking what your phone can
  handle…" while running; then one sentence ("Your phone runs the
  fast sound easily." / "Your phone is happiest with the safe
  sound."). No sentence if skipped or interrupted. Milliseconds
  stay in the dev PERF sheet. SETTINGS keeps AUTO/FAST/SAFE;
  AUTO's caption can state the measured result in words.
- **Edges:** Bluetooth/route change (the test measures the route
  at test time; the ladder guards drift; no auto re-test);
  backgrounded or screen off (abort, store nothing — the same
  `document.hidden` rule `latWatch` and `kitTime` already use);
  a phone failing every aggressive size keeps 'playback' and
  that *is* a passing outcome; a refused numeric hint records the
  probe as failed (context creation is already try/caught);
  app updates (version stored; a re-test may be *offered* in
  SETTINGS, never forced); manual engine switch (the stored
  latency result still applies; the ladder guards any mismatch).

## The loopback upgrade (from the field research, 2026-12-14)

The design above trusts Chrome's reported latency for the *gain*
number. The field research says the serious apps don't — and the
spec should prefer the acoustic measurement where it can:

- **BandLab ("Latency Fix"), FL Studio Mobile ("Calibrate"),
  Audio Evolution ("Determine latency") and n-Track ("latency
  calibration") all ship a speaker→microphone loopback test**:
  the phone plays a burst out of its own speaker, records it with
  its own mic, and stores one compensation value per device,
  paired with a manual offset override. The per-phone self-test
  is the industry standard, not an experiment.
- **Chrome quantises `outputLatency` to 8 ms steps** for privacy
  (Chromium source) — the reported number is a staircase, not a
  ruler. An acoustic loopback measures reality. (Dasco already
  compensates the OS-reported "known part" by subtracting
  `outputLatency + baseLatency` from heard time; the loopback's
  job is the unknown remainder.)
- **Audio Evolution's lesson:** the field's most latency-serious
  DAW defaults to a buffer factor of **2× — one notch above the
  minimum, deliberately**, because the lowest buffer costs the
  most CPU. Apply the same lean in winner selection: the pass bar
  plus tie-to-safer already bends this way; don't chase the
  absolute smallest size at a thin margin.
- **Loopback mechanics, if built:** WebAudio + getUserMedia can
  do it in Chrome, but the mic must run with echo cancellation,
  noise suppression and auto-gain **off**, or the measurement is
  garbage. It fixes alignment, not monitoring delay. It needs a
  quiet room and the speaker route — which is why it belongs in
  the calibration as the preferred gain measurement with the
  reported-latency number as fallback, and why every field app
  pairs the test with a **manual offset trim**: build the trim
  beside it.
- Native context, for scale: AAudio/Oboe EXCLUSIVE/MMPA reaches
  ~10 ms output / ~20 ms round-trip on good hardware; Dasco's
  29 ms interactive on the A56 is Chrome's shared-stream cost
  (~15–20 ms structural, no page can close it) — but native often
  doesn't win on mid-range hardware (EXCLUSIVE refused; Google's
  2021 top-20 round-trip average ≈ 39 ms). The calibration is
  about each phone's truth, not the native floor.

## Interplay and sequencing — read before starting

- **light32 (Knipoog's prepared batch, publisher queue #4) may
  land first** and change `LIGHT_SR` from 36000 to 32000. The
  calibration must **read the rate from the engine at runtime**
  (`perfRender` already renders LIGHT at `LIGHT_SR`) and never
  hardcode 36000 or 32000 in thresholds, test setup, or copy.
  Thresholds are in ms/s of wall time, which is rate-agnostic —
  but any comment or caption naming a rate is a bug waiting to
  happen.
- **Shared files:** this build lives in `40-audio.js` +
  `70-sheets.js` — the same files as the cleanup batch (lands
  first; rebase onto its head) and Knipoog's CALIBRATE (queued
  after cleanup; touches MASTER/SETTINGS surfaces). Build after
  the cleanup lands; if CALIBRATE's SETTINGS/MASTER work and this
  package's SETTINGS work collide, flag it in HANDOFF rather
  than merging silently.
- **The recent-phone SETTINGS caption** ("Runs best on a recent
  phone…") ships with Knipoog's light32 batch in the same
  PHONE AUDIO area — place TEST AGAIN and the tested-on line so
  the two read as one block; don't duplicate the caption.
- **Not in this package:** the LUFS-meter re-attach bug (owner
  Knipoog, rides his next `60-ui.js` touch) and the meter-tap
  worklet move. If the latency half's SETTINGS work touches
  `60-ui.js` near `lufsTap()`, leave `MSTL` alone and flag it.

## Calibration protocol — required before thresholds ship

The mini score is a proxy until checked against live playing
(house metric rule):

1. Build the mini test behind the dev flag first (alongside PERF
   TEST). Run it on the Galaxy A56 (known good RICH at native
   rate, known good LIGHT) and on a Pixel 6 as the post-36 kHz
   data point — expecting LIGHT comfortable, RICH the open
   question.
2. Compare mini score vs full PERF TEST LIVE result (stutters,
   stalls, planning margin) on the same phones.
3. Set T_RICH from the score with headroom: RICH live must stay
   well under 1.0× realtime on a song PEAK block, not just the
   test groove. Set T_LIGHT the same way: the score where LIVE
   on LIGHT starts stalling, wherever that lands. If no
   available phone reaches the too-slow line, that tier ships
   set conservatively from the ratio alone and is labelled
   untested-by-device.
4. If mini score and LIVE disagree on a phone, **LIVE wins and
   the thresholds move** — not the other way round.

## Acceptance

1. Fresh profile: the calibration runs end-to-end unprompted —
   quality half picks the engine, latency half probes on that
   engine — and stores `dd_engAuto` / `dd_engScore` / `dd_latcal`.
   The PERF sheet and the latency sheet afterwards show the
   chosen engine and buffer size actually in effect.
2. A manual SETTINGS pick overrides every stored result, always;
   stored results never set `S.engSet`.
3. TEST AGAIN in SETTINGS re-runs both halves; the too-slow path
   (forced score) shows Wim's sentence exactly once, with
   TRY ANYWAY playing LIGHT.
4. Abort paths (PLAY tapped mid-test, tab hidden, error) store
   nothing and leave a sane default (LIGHT / 'playback').
5. Suite green, and **RENDER 50 diff-0**: the decision code must
   not change rendered sound — this batch changes which engine
   and buffer a *new* phone starts on, nothing about the music.
6. The thresholds in the shipped build are the ones the
   calibration protocol produced, with the A56 + Pixel data
   points recorded in the closing report.
