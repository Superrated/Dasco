# Lane: SAMPLER (SAMPLE IT) — Wim 2026-12-21

Wim's pains: samples not lining up right, a confusing interface; wants more versatility ("multiple cue points like DJ software",
resampling his own groove). Code: `49h-align-cues.js` (new), `46h-sample-screen.js` (top rows, tabs), `46d-tweak.js` (tab panels),
`49a-sampler.js` (`drawSample` calls `alignOverlay`, `smpStep` calls `alignClick`), `49b-crate-dig.js` (`digShow` calls `cuesInit`).

## NEXT CHAT STARTS HERE

**Built, beta v2.022 (Wim's ear owed; not A/B-able in TODAY: a TODAY item has no record loop, the crates are online):**
- ALIGN tab (dug records and song files): the loop's hits are read against the 16th grid (`alignRead`, same onset envelope as `cutFit`),
  drawn on the main wave (ticks: green < 10 ms, amber < 25, red; line = the grid) and put in words (`alignWords`: "14 ms LATE · 5 of 6 main
  hits on a line"). Buttons: ◂ BEAT / ◂ NUDGE (5 ms) / NUDGE ▸ / BEAT ▸, − BPM / half-double / + BPM, 🔔 CLICK (a click on the groove's
  beats while the tab is open), ✨ AUTO-ALIGN (`alignAuto`: shifts the start by the median offset, bends the tempo when the offset grows
  along the loop, up to 3 passes, says what it moved), WHOLE RECORD ▸ (the old ADJUST sheet). A tap on a hit snaps it to its nearest line
  (`alignTap`). The old ✂ ADJUST button is now ✂ ALIGN and opens the tab. Flag `ALIGN_OFF`.
- CUES tab: whole-record overview with lettered markers (tap = move the cut, snapped to a hit), eight pads A-H (tap a lit pad = jump,
  tap an empty pad = set it here), ＋ CUE HERE / ↻ SAVE HERE / ✕ CLEAR. The dig's three cuts are cues A-C until you save your own;
  cues are kept per record id in localStorage `discodasco_cues` (seconds + tempo + kind) and come back with the stash. Flag `CUES_OFF`.
- 🧱 BUILD (v2.023, CUES tab; Wim: half bars, slots): the 2-bar loop is four half bars; tap a slot, then a cue pad, and that half bar plays from the cue
  (same place inside the cue's own two bars, tempo-stretched to the loop, 2 ms fades at the joins); an empty slot plays the current cut;
  ✕ BACK TO ONE CUT clears. `cuesBuild` is called from `digCut` (49b) when `DIG.slots` is set; slots live on `DIG` only (the built loop itself is
  stored like any loop). Loop records only (beatless records keep one cut). ALIGN's nudge moves only the empty slots (a cue keeps its own alignment).
- v2.024 EASY + GOOD-SOUNDING (Wim: "easy to use and sounding good a priority"): (1) every cut arrives aligned: `alignQuiet` runs after a cut is picked
  (`digPick`, and the first jump to a seeded cue A-C) and moves it when the hits sit more than 6 ms off the grid (max 45 ms, tempo max 2 %; further
  off stays yours, the ALIGN tab says so); your own cues keep their exact place. (2) LOUDNESS MATCH (`LOUDM_OFF`, in `digCut`): the cut's level follows its
  loudness (RMS, target 0.22 at a 0.9 peak), not only its peak: sparse records come up, over-compressed ones come down, at most 6 dB, peak <= 0.95. The
  target is an estimate from typical dense disco cuts: judge it by ear on real records and move the 0.22. (3) PITCH and PUMP moved from RHYTHM to SOUND:
  everything that changes how the loop sounds is on SOUND. Not A/B-able in TODAY (no record loops there).
- MY SONG is now RESAMPLE (it already records the band or one layer: FROM: BAND ▸).
- Tests: `sampler_align_and_cues` (Chrome), the ADJUST strings in `dig_ahead_variety_and_stash` and `song_file_cut_like_a_record`.

**Not built (Wim's picks first):** longer cuts (8 bars) and one-shots that play once at a song moment, a cue per song block, splitting a cut
by frequency band onto layers, re-pitching a cut to the chords (a record-key match to the chords shipped separately in v2.021, FIT TO THE CHORDS),
beat swap. Interface: LENGTH and PITCH still sit under RHYTHM, KEEP PITCH under TOOLS; BEAT REPEAT / 16THS names are unchanged.
SGT_HINTS has no ALIGN/CUES lines yet: the hints test only sees the first (DIG) page of the step, so a tab hint would fail it; add them with a
test that digs a record first.
