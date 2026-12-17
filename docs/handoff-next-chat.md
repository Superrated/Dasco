# Handoff for the next chat (2026-12-17 17:10, beta v1.909, no app change since)

Read first: CLAUDE.md, this file, `tools/lab/ears/README.md`, `docs/listening/today-2026-12-17-v1.907-digest.md`,
`docs/listening/groove18-analysis-2026-12-17.md`. `docs/score-engine.md` is PARKED.

## What the ear tests found (blind WAV pairs on saved groove #18, full mix, levels within 0.3 dB)
Wim's ear responds to SOUND, BALANCE and TIMING, not to note fixes (every note-level change earlier today was "same"
or "slight" = noise). Clear blind results so far:
- hook ~3 dB quieter: best of four; hook with its scoop / vibrato / twin off: worst;
- **strings an octave lower beat shipped** ("less in your face wrong");
- **no strings at all beat shipped**;
- **the hook on the grid beat shipped**: its notes on even 16ths sit 0.07-0.17 step (9-21 ms) late, a different amount
  each time, while strings and bass sit on the grid. Wim called shipped #18 "timing still off" before this test;
- strings only in the hook's rests: WORSE ("timings sound off");
- one held strings note per chord: no clear verdict (ask again only if it matters).
- **Pending: pair 6** = shipped vs (hook on the grid + strings an octave lower). Key and all verdicts:
  `tools/lab/ears/keys/strings-role-2026-12-17.json` (Wim does not open it before answering).

## Next (one stage per chat)
1. **Take Wim's pair 6 verdict**, and whether the timing still sounds off in the better side.
2. **Hook timing, in the app.** Find where the lead's lateness on even 16ths comes from (not found yet; the swing on
   odd 16ths, 0.57, is separate and stays). Put "hook on the grid" behind a flag (reset by `tnResetAB()`), TODAY item,
   scorecard before/after on the 20 saved grooves, quickcheck, bump, push to beta. Say in the commit it was ear-tested
   in chat. Check two other saved grooves by ear pair first: #18 is one groove.
3. **Strings register.** In #18 the strings sit in the hook's register (E5-B5) and echo its notes an 8th later; records
   have the hook above the strings. Rule to try: strings below the hook's lowest note (an octave down when they
   overlap). Same flag / TODAY / scorecard routine. The harp's chord hits go through `SP.stab`: lower them via
   `secVoice('hstr', ...)`, not hsVoice / keysVoice (`strChain` is a const and cannot be wrapped).
4. **Hook level** (the earlier stage 1): remove the x1.5 boost on BREATH LEAD and FLUTE (45-sounds.js ~line 72), measure
   every hook sound with `tools/lab/ears/hooklevel.py`, trim so each hook sits ~6-7 dB under the band. Blind pairs.
5. Then the rest of the mix (#18 solo levels: hook -16.6, drums -15.3, strings -23.3, bass -22.2, keys -24.5,
   guitar -32.5 dBFS), then hook sounds ("cheesy", "boring" recur). Roles at deal time and the score engine only if an
   ear test asks for them.

## State
- `beta` v1.909 + lab commits (56161c3 and after). Main untouched at 4bfac16 (no publish without Wim's word).
- Kept: bass pass (50j) and guitar pass (50k) on; arranger prototype (52) only inside TODAY `arr-*` items; test flags
  TUNE_TIGHT, TRIAD_TEST (off), SPLITNCI_OLD (true = old). VOX SYNTH and BREATH LEAD keep their OLD sounds
  (VOXCUT_OLD / DWELL_OLD default true); the HOUSE PIANO brightness fix stays.
- Known bug left on purpose: after a split half bar "next chord" points one chord too far (setCi); fix behind
  SPLITNCI_OLD=false; inaudible to Wim.
- Hook re-timed test (one rhythm per bar, `render_hook_retime.py`): sent earlier, never judged; superseded by the
  grid test above unless Wim asks.

## How to render here
- `python3 build.py`, then `CHROME=/usr/bin/google-chrome python3 tools/lab/ears/render_strings_role.py [outdir]`
  (`ONLY=name,name` picks jobs; ~14 s per render). Modes: low, answer, hold, tight (hook on the grid), `low+tight`,
  and a no-strings job. Playwright's own Chromium is not installed in the cloud workspace; system Chrome works.
- #18's chord track has split bars: C#m | F#m C#m | C#m | F#m C#m | ..., so a chord lasts 16, 8 or 24 steps.
- Blind protocol: seeded coin, key committed under `tools/lab/ears/keys/` (the /tmp key got lost once).

## Rules that bit
- Measure Wim's complaint, not my mechanism: he said "timing" three times before I tested timing.
- Run renders in the foreground in batches under ~100 s; long commands get moved to the background.
- Re-pin TODAY counts in tests/run.py after adding items (grep `== 30` and `/30 rated`).
