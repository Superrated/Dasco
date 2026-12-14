# CALIBRATE — one-time loudness calibration for the MASTER page (spec summary)

Wim's idea, 2026-12-14. **Specced, not built.** A button on the
mastering page that is NOT auto-gain — a one-time calibration. Press
it once; it measures the track and sets the level so the LUFS lands
where it needs to be. Afterwards the fader is the user's again.
Nothing rides the music. Build sequencing: after the cleanup batch
and the auto-quality batch (all three touch 40-audio.js / 60-ui.js /
70-sheets.js). One small batch, own version, MASTER-page screenshot
at 360 + 390 in the report.

## Why it fits what already exists

- The MASTER page (`masterView`, 60-ui.js) already measures
  honestly: the v1.800 meter is the export's own BS.1770 (`loudNew` /
  `loudPush` / `loudDone` in 58-backup.js, verified within 0.1 LUFS;
  returns `{ lufs, tp, pk }`) fed from a tap on M.out, post-limiter,
  post-fade — the number on the page is the number the export
  prints. Today the user reads it and nudges the LOUDNESS slider by
  hand; CALIBRATE closes that loop.
- The master chain is M.comp → M.fade → M.out (40-audio.js). The
  calibration writes the SAME parameter the LOUDNESS slider drives,
  through the slider's own path (`mixLabApply` + `dd_mixlab`
  persistence), so the slider visibly moves and the value survives
  like any other MASTER setting. A calibration is a value, not a
  mode: no flag, no ongoing process, nothing to switch off.

## Behaviour

1. Tap **CALIBRATE** (loudness group, under the meter row). A target
   seg beside it holds one word: **STREAMING** (−14 LUFS, default),
   **CLUB** (−9), **SOFT** (−16). Words, not numbers, per the UI
   rule; the numbers live in the spec.
2. The app renders the track OFFLINE and silently — the export's own
   render path and engine settings, so the measurement is the export
   number. Groove mode: the current 8-bar loop. Song mode: the whole
   arrangement. One-word progress state on the button (MEASURING…);
   a song takes a few seconds, a loop under one.
3. Measure integrated LUFS + true peak with
   `loudNew`/`loudPush`/`loudDone`.
4. Gain needed = target − measured LUFS, clamped to ±12 dB. Peak
   rule: after the gain, true peak must stay ≤ −1 dBTP; if the
   target would break the ceiling, the gain stops at the highest
   clean value.
5. Write the gain to the LOUDNESS parameter; state the result in ONE
   plain line under the button:
   - "Set to STREAMING loudness."
   - "Already at STREAMING loudness." (within ±0.5 dB — no change)
   - "As loud as it goes without clipping." (peak rule capped it)
   - The quieter direction is always reachable; the peak rule only
     ever limits going louder.

## Edge cases

- Nothing dealt / no groove yet: button disabled, plain reason in
  the say line ("Make a groove first").
- Render or measurement fails: no value changes; the say line states
  it plainly ("Could not measure — nothing changed").
- The user moves LOUDNESS afterwards: that is the point. Nothing
  reverts or re-corrects it. Re-tapping CALIBRATE re-measures fresh.
- LIGHT vs RICH: the measurement render always uses the export's
  engine settings, so the calibrated value matches an export
  regardless of the live engine choice.

## UI placement (the settled MASTER design is not reopened)

MASTER page only, inside the loudness group, under `mstMeterRow()`.
Full-width plain treatment like the page's other rows; the button
wears the LEVEL group's gold accent. Controls added: the CALIBRATE
button + the 3-word target seg — no new page, no new sliders, no
numbers shown. The page must still fit one screen at 360/390 (the
v1.805 short-phone compression rules apply to the new row too).

## Tests

- Calibration maths on synthetic renders: a buffer of known LUFS →
  the exact expected gain written; the peak-cap case (loud target +
  hot peaks → ceiling-limited gain + the capped result line); the
  already-there case (±0.5 dB → no write).
- Persistence: the calibrated value is in `dd_mixlab` after a reload
  and the LOUDNESS slider shows it.
- Neighbours green: `master_own_page`, `song_master_finish` (or its
  current equivalent), `phone_layout` at both widths with the new row.
- No TODAY item: unpressed, nothing changes; pressed, it only moves
  a slider the user could already move. No dealt sound changes.
