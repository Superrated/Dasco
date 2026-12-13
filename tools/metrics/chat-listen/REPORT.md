# Listening tests in chat — prototype renderer: PROVEN

True in-chat audio for Disco Dasco TODAY items works. The prototype drives the
app's own offline renderer (`exportFast('devloop')`) headless, per TODAY item
and per side, and writes real A/B audio files (WAV + MP3) that can be dropped
straight into chat. Two items are rendered and verified below: `brass-fix`
(the strict proof: identical note patterns, only the horn patch swaps) and
`arp-paris` (a deal-time-flag item: the sides re-deal).

App version: v1.777 (tree copied from `~/workspace/dasco-source`, read-only —
nothing in the app source was changed, nothing pushed).

## How to run it for any item

```sh
cd ~/workspace/dasco-chat-listen
PYTHONPATH=$HOME/.local/lib/python3.12/site-packages \
  python3 render.py brass-fix                 # one item, both sides
  python3 render.py brass-fix arp-paris       # several items, one page load
  python3 render.py t3-moog-house --lineix 1  # a 'lines' item, stepped line
  python3 render.py brass-fix --bars 4 --pre 2  # quick mode (see Speed work)
```

- Item ids are the TODAY ids from `src/js/48b-tonight.js` (31 items). Any id
  works; an unknown id fails loudly with the valid list.
- Output lands in `out/`, named `<id>-<sideIndex>-<SIDE LABEL>.wav` plus a
  192 kbps MP3 of the same name. Side labels come from the app's own
  `tnSide()` (FIXED / OLD BRASS, NEW CELLS / OLD CLIMB, …).
- Per side it runs the canonical test sequence in the page
  (`TN.side=k; TN.lineIx; TN.cur=null; tnSetup(x); tnApply(x,k)`), awaits
  `exportFast('devloop')`, pulls the mix tap's WAV bytes out as chunked
  base64, and resets with `tnResetAB()` — the same pattern as `devWavSheet()`
  and the app's own devloop tests.
- It fails loudly on: page errors, a missing/short render, a file-size
  mismatch against the in-page blob, and — after the first prototype bug
  below — an effectively silent render (ffmpeg `volumedetect` mean < −50 dB).

## The one real bug found (and fixed)

The first version opened the TODAY sheet (`todaySheet()`) to initialise
`TN`. While any REVIEW/TODAY sheet is open, `revBlocksStart()` blocks the
sequencer's `start()` ("one owner of the sound", v1.480), so `exportFast`
rendered an idle graph: flat −59.7 dB mean, −33 dB peak of master-chain
noise, no notes at all — on every file. Fix: set
`TN = {i:0, side:0, lineIx:0, cur:null, say:''}` directly, exactly like the
app's own dub-growl devloop test in `tests/run.py`. The loudness guard in
`render.py` now makes this class of failure impossible to ship silently.
(A second, dumber bug: base64 chunks of 32768 bytes are not a multiple of 3,
so each chunk carried its own `=` padding and the decoder stopped after
chunk 1 — 32 KB files. Chunk size is now 49152.)

## Verification (ffmpeg 8.1 + sample-level diff in Python)

All four files: **19.200 s, 48 kHz, 24-bit, stereo, 5,529,676 bytes WAV /
461,997 bytes MP3** (8 bars at the dealt 100 BPM). MP3s: 19.200 s, 192 kbps.

### brass-fix — the strict proof (drums+bass+lead bed, horn patch only)

| | side 0 · FIXED | side 1 · OLD BRASS |
|---|---|---|
| in-page tap crc | f3950859 | 1956e3cc |
| WAV md5 | 701cbf164cecb9929ca35b9510aaa336 | 575b1ff32463f4e2f6b7e59eb7b34416 |
| pattern hash (all parts) | e38a92d6 | e38a92d6 — **identical** |
| mean volume | −13.2 dB | −13.0 dB |
| peak | −1.0 dB | −1.0 dB |
| RMS level | −13.06 dB | −12.83 dB |

Band RMS (1-octave bandpass, dB) — the old patch sits hotter in the low-mids,
exactly the honk the fix opened up:

| band | FIXED | OLD BRASS | Δ |
|---|---|---|---|
| 200 Hz | −23.69 | −23.24 | +0.44 |
| 500 Hz | −20.75 | −20.43 | +0.32 |
| 1000 Hz | −22.01 | −21.66 | +0.36 |
| 2000 Hz | −24.44 | −24.29 | +0.15 |
| 4000 Hz | −25.44 | −25.36 | +0.07 |
| 8000 Hz | −28.53 | −28.50 | +0.02 |

Sample-level difference between the two WAVs: **difference RMS −12.88 dBFS —
only 0.34 dB below the full mix level — with correlation 0.471.** Same notes,
same durations, same file size; the audio itself is unmistakably different.

### arp-paris — deal-time-flag proof (kind `arp`, sides re-deal in tnSetup)

| | side 0 · NEW CELLS | side 1 · OLD CLIMB |
|---|---|---|
| in-page tap crc | 2a139475 | 90a258e7 |
| WAV md5 | e7bef890d762203aedefdb08673b3bab | 399dd036e2aeff01844d14d4caa808e4 |
| pattern hash | 24a20853 | b60566f9 — differ (re-deal, as designed) |
| mean volume | −12.0 dB | −12.3 dB |
| RMS level | −12.22 dB | −12.32 dB |

Difference RMS −8.17 dBFS, correlation −0.246: completely different audio,
as expected when the arp pattern itself changes. Spectrally the new cells
carry far more top end (4 kHz: −24.18 vs −28.86 dB; 8 kHz: −28.01 vs
−33.32 dB).

## Timings (this machine, headless Chromium)

| render | wall time |
|---|---|
| brass-fix side 0 | 40.5 s |
| brass-fix side 1 | 30.2 s |
| arp-paris side 0 | 50.7 s |
| arp-paris side 1 | 63.4 s |

≈ 30–65 s per side, ~3 min per 2-sided item including page load. A full
31-item queue (≈ 65 sides) is therefore a ~45–70 min batch run, not an
interactive wait — plan chat sessions around pre-rendered items.
(Superseded by the Speed work section below: those timings came from a
loaded first session; current estimates are ~30–40 min default,
~13–15 min in quick mode.)

## Speed work (2026-12-13, second pass)

Question: can rendering be faster than the original 30–65 s per side?
Method: profile first (in-page `performance.now()` marks inside the tree
copy's `exportFast`, Python timestamps around every phase), then measure
each lever on the same items. **Caveat that shapes everything below: this
VM's wall-clock noise is ±40 %** — the identical brass-fix side rendered in
12.7 s and in 36.9 s in the same A/B session, depending on other lanes'
load. Only paired/interleaved comparisons are trustworthy; single timings
are not.

### Profile — where the seconds go (brass-fix side 0, one session)

| phase | time |
|---|---|
| browser launch (once per run) | 6.8 s |
| page load + init (once per run) | 2.4 s |
| tnSetup + tnApply (the deal) | 0.02–2.2 s |
| **exportFast total** | **27.3–29.0 s** |
| — of which `OfflineAudioContext.startRendering` | **25.7–28.4 s (≈ 95 %)** |
| — engine teardown + offline setup (`ensureAudio`, waitFor MI) | 0.3–1.0 s |
| — fixed 250 ms wait | 0.25 s |
| — live-engine restore after the render | 0.15–0.29 s |
| WAV extraction (blob + base64 in page, transfer, decode, write) | ≈ 0.3 s total |
| MP3 conversion (ffmpeg, per side) | 1.0–2.5 s |

The render itself is the whole cost: `exportFast('devloop')` renders
**12 bars of audio to keep 8** (4 bars of lead-in for reverb tails,
discarded), at roughly 1.0–1.9× realtime on this VM. Everything else is
rounding error.

### Levers, measured

1. **Parallel pages — REJECTED.** Two contexts rendering the two sides of
   a pair simultaneously: brass pair wall 67.4 s vs ~62 s sequential;
   arp pair 77.5 s vs ~65 s. Each render roughly doubles in time under
   contention (the work is CPU-bound) and the wall gets slightly *worse*.
2. **Quick mode `--bars 4 --pre 2` — ADOPTED as an option.** Renders
   4 bars with a 2-bar lead-in = 6 bars of audio instead of 12. Paired
   A/B (brass-fix side 0, 5 alternating pairs, exportFast only):
   default mean 23.2 s / median 18.7 s → quick mean 9.0 s / median 8.4 s,
   **quicker in all 5 pairs (≈ 2.2–2.6×)**. Notes/engine identical — only
   the rendered window shrinks (the pattern is 4 bars, so 4 bars is one
   full turn). Separating the bars effect from the pre effect was not
   possible above the noise; they ship as one quick mode.
   Seam check for pre 2 (same groove, same session): first 0.1 s RMS
   −7.60 vs −7.75 dB (direct sound identical), first 0.5 s −9.72 vs
   −8.43 dB (≈ 1.3 dB less tail build-up), converged by 0.5–1.0 s
   (−11.28 vs −11.47 dB). No click or artefact — but because the first
   half-second differs slightly, **the default stays 8 bars / pre 4**;
   quick mode is for fast previews, and both sides of an A/B always use
   the same settings, so judging fairness holds either way.
3. **Cheaper extraction — REJECTED (nothing to gain).** The whole
   base64 path costs ≈ 0.3 s of a ~30 s side. Returning the `Uint8Array`
   directly was tested: Playwright hands it back as a Python list of
   5.5 M ints — slower, not faster. Base64 at 49152 stays.
4. **Skip live-engine restore — REJECTED (nothing to gain).** The restore
   segment measured 0.15–0.29 s per render. Not worth forking
   `exportFast`'s behaviour for.

### Result

- `render.py [--bars N] [--pre N]` — defaults unchanged (8 / 4);
  non-default values suffix the output file names. Quick smoke test with
  the final script: `--bars 4 --pre 2` brass-fix, both sides, pattern
  hash identical per side pair, CRCs differ, 9.60 s files.
- Final default-mode verification with the shipped script: brass-fix
  both sides re-rendered — pattern hash **e466c663 on both**, CRCs
  6a3552eb vs 59283b12, both 19.20 s / 5,529,676 bytes, mean volume
  −12.7 / −12.8 dB, peak −1.0 dB (loudness guard passed).
- **New full-queue estimate (31 items, ≈ 65 sides):** default mode
  ~30–40 min (load-dependent; the original 45–70 min quote came from a
  slower first session), **quick mode ~13–15 min**. Per-side all-in at
  current load: default ~15–26 s, quick ~11 s.

### Tree-copy patches (dasco-source untouched, as before)

All in `tree/src/js/58-backup.js`, `build.py` re-run in the copy:
`window.__DD_BARS` / `window.__DD_PRE` globals consulted only for
`kind === 'devloop'` (unset = original behaviour), and `window.__EF`
timing marks inside `exportFast` (returned as `R.ef`; profiling only,
no behaviour change). Experiment scripts live in `exp/` (profile.py,
levers.py, interleave.py, ab.py).

## Known gaps / out of scope

- **Song-section items are OUT**: `levels-peak-b` (kind `levels`) and
  `fills-one-roll` (kind `fills21`) judge a song section, not the groove —
  they need a song-window render (`exportFast('clip')`-style), not devloop.
  `render.py` refuses them up front with that explanation.
- **`lines` items render at lineIx 0** unless `--lineix N` is passed (the
  in-app stepper equivalent). One render = one line index.
- 3-sided items (`prog`, `voice`, `grown` kinds) are handled generically —
  the side count and labels come from the item itself — but were not part of
  this proof run.
- Repeat renders of the same side were not compared byte-for-byte; the
  pattern identity is guaranteed by TN_CACHE inside one page session, and
  kit/perc sample renders are seeded in-app, but humanise draws mean two
  separate runs may differ in micro-timing. For A/B judging that is fine —
  both sides of a pair come from the same session.
- The tree under `tree/` is a build copy (v1.777, `build.py` already run).
  To re-target a newer app version: re-copy `dasco-source` over it
  (excluding `.git`), run `build.py` in the copy, re-run `render.py`.

## Files

- `render.py` — the renderer (see header for usage and scope limits)
- `out/brass-fix-0-FIXED.wav` / `.mp3`
- `out/brass-fix-1-OLD-BRASS.wav` / `.mp3`
- `out/arp-paris-0-NEW-CELLS.wav` / `.mp3`
- `out/arp-paris-1-OLD-CLIMB.wav` / `.mp3`
