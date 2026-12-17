# Strings editor plan

- [x] v1.896: playStr's `'line'` branch assigned undeclared `L`/`v` (strict-mode ReferenceError on the line path; found by the Node fast lane). Declared; note-neutral except the crash path. Regression: harness `strings_line_events_plan_without_throwing`.
- [x] v1.887: SUSTAIN MATCH — a sustained-class strings card is never dealt a decaying sound at deal time (`stepSustain` in dealPass, `SNDMATCH_OLD` restores the shipped dealing; the audit's Check C FAULT was 33% of sustained deals, census re-run 47/152 → 0/148). Dealer-only rule: a sound the player picks on the STYLE knob afterwards is never re-checked. TODAY item str-sustain-match (ONE HELD NOTE × harp vs philly) waits for Wim's ear. Shipped in v1.887; Wim rates the item.
- [x] v1.881: CREEP / RUN-UP MARKS — creeps and run-ups are articulation marks on ordinary notes (`e.creep` / `e.runup`), generated at play time from the note's own played pitch (creep: the last stretch lifts a half step off the played pitch and comes home; run-up: four half steps counted back from the landing pitch, so the arrival is exact even when a chord change moves the landing note). The `cr` offset field and the `HS_RAW` global are deleted; each figure note carries its own chordFix exemption (hsNote's `raw` argument). The creep card is re-expressed as a marked held pedal at its existing dealing weight; the chromup card is retired from dealing (`STR_SKIP` — corpus: the chromatic run-up is a ~zero-rate gesture at phrase starts) and lives on as the user-placed RUN-UP mark: strings keypad CREEP / RUN-UP slim keys (flag letters at ev[3], tag in the bar picture, readout names them, SGT_HINTS updated). Gates on the branch: figure specimen diff vs pristine v1.879 — 28/30 deals identical, the 2 differences both the old independent resolution moving the lift's base (named in the lane report); scorecard within the pristine tree's own rerun noise (no frozen groove carries creep/chromup/cr material); --core 22/22; new covering test strings_marks_creep_and_runup (placement + exact arrival under a moved landing + both phone sizes). Publish = merge the branch. NOT built, named per the brief: an edges-only dealt run-up (bar-8 / LOOP-8 ending) — the mark machinery makes it a small dealer addition when Wim wants it.
- [x] v1.883: STRINGS VIBRATO TAPER — Wim ratified the corrected item2b bench pair ("B is good", 2026-12-16); the bench VIBTAP edit is ported faithfully (law: depth 1 at MIDI ≤80, linear to 0.5 at ≥89; the hs/hsx/hs2 depth assignments only — pad and str paths untouched) behind VIBTAP_OLD via the miCfg vibTap post, with TODAY item str-vib-taper for the record (italo 5151 deal — the bench specimen was constructed, no seed deals it; its bar-4 F6 is where the taper bites hardest). Render check: the shipped build's item2b plan equals the bench B plan (0 differing events) and the F6 smear halves through the item. Publish = merge the branch, then Wim rates the item.
- [ ] HELD on branch work/strings-turn-fix (base v1.871, not published): TURN SEAM FIX 2 — the strings keep their written notes at the band turnaround (PLAY.hstr plays the flTurn window under the slot chord, the lead's v1.807 exemption mirrored; strChordAhead likewise; STRTURN_OLD + TODAY item str-turn-landing await Wim's ear ratification). Publish = merge the branch, then Wim rates the item.
- [x] v1.865: Wim rated both strings items "same" (2026-12-15) — the PEDAL_OLD and SEAM_OLD old paths are deleted; the pedal guard and seam cut are the only path. Both TODAY items stay on the sheet. (His rating comment stands as a Phase 1 patch note: the high held strings note sounds bad on both sides.)
- [x] v1.864 SNAP GUARD: str-pedal-guard's v1.859-frozen groove restored running-but-silent on Wim's phone — dd_today_snap now epoch-stamps stored grooves (SNAP_EPOCH), evicts legacy/empty restores per key and re-deals (48b-tonight.js; test today_snap_guard). The item itself is unchanged; Wim rated it on v1.864 (see the v1.865 line above).
- [x] v1.859 fault-hunt batch: pedal guard (PEDAL_OLD, TODAY str-pedal-guard) and seam ring cut (SEAM_OLD, TODAY str-seam-cut) shipped; ensemble width unchanged per Wim's ruling. Held-line copy residue (OCTAVE ANSWER / SEESAW / HIGH HELD NOTE / GLIDING PAD, BORROWED beat-8) still open.

## Phase 1 badly located
- [x] Swell/bow visible (SWELL figure/kind)
- [x] Register plain (LOW/HIGH ladder)
- [x] Line vs pad clear (keep absolute scale, Wim 2026-12-12)
- [x] Sound/magic/hum consistent

## Phase 2 editor completeness
- [x] Ostinato chords in editor (OST v1.698)
- [x] Runs detailed (v1.697)
- [x] Fall pitch control (kind + pitch ladder)

## Phase 2 quality (no new cards)
- [ ] Harshness audit patches
- [ ] Pattern variety dealer
- [ ] Chord independence guard

## Phase 3 verify
- [x] Browser editor (54 buttons busy)
- [ ] Groove rating

## Patch fix lane (built v1.783, 2026-12-13 — push pending approval)
- [x] Rated by Wim in chat 2026-12-13, applied v1.785: pfmstr on a high line unusable on BOTH sides -> HSTR_SKIP (never dealt, kept in library). Was: fix-hstr (hsCut register tracking hsReg 0.55 oct/oct above MIDI 69 + pfmstr PlFM carrier tame rt 1.8; pfmstr harsh 0.918 -> 0.058 — the audit's only absolute FAIL). Family high-line harsh down across solina/orch/violins/pstr/glass; celesta share rose (bell identity, watch only).
- [x] Band B (v1.791): Odette speaks the strings hints in her own voice

## 8-bar string lines: corpus vs cards (Claude, 2026-12-14, measured, nothing built)
Corpus, 4/4 files with a strings part: 154; a repeating 8-bar block in 123; a repeating
8-bar MOVING line in 89 (top voice, >=1.5 notes/bar, 4+ pitches, 6 of 8 bars repeat).
Cards: 24 line cards with written notes, 12 seeds, v1.817 (4 bars, so compared doubled).
- Notes/bar: records 2.75, cards 2.5. Median note length: records an 8th, cards ~dotted 8th.
- Odd 16ths: records 11% of onsets (median loop), most cards none.
- 3+ different bar rhythms: records 72% of loops, cards 24%.
- Bar 5 has bar 1's rhythm in 53%; all four of bars 5-8 echo 1-4 in only 24%.
- Records get busier late: ~2.9 notes in bars 1-2, ~3.9 in bars 7-8 (mean).
- Families: steady melody 42%, long notes 30%, phrases with gaps 19%, busy riff 9%.
- Step/leap mix is about the same (cards measured on written degrees, not played pitch).
Limits: fan transcriptions, automatic loop detection. Strings are 64 steps today, so
8-bar cards need a code change.

- [x] v1.827 (Claude): strings keypad last two keys labelled 2↑ / 3↑ (were blank).

## LOOP 8 answer + nine classic cards (shipped v1.831, 2026-12-14)
- [x] LOOP 8: written string lines answer themselves in bars 5–8 (str8Answer, STR8_OLD A/B flag) — built by Claude, published by Knipoog, covering tests 9/9
- [x] Nine classic string cards: onenote, trill, sigh, seesaw, creep, strarp, unison, octlift, chromup (strClassic) — hstr library 53 → 62, all pickable in the STYLE sheet
- [ ] Ear check by Wim: the nine new cards + TODAY `str8-answer` A/B (keep the STR8_OLD path until rated)
- [ ] Card tweak page review: visual pass on a phone + usefulness of each parameter (inventory done by Claude; strings lacks RE-ROLL, two FOLLOW buttons, STYLE/RHYTHM/STRUM naming split, per-layer chip order)

## Editor (v1.844, Wim 2026-12-15: "all five" from the re-rate)
- [x] Strings keypad on the bass/hook ladder: R 2 3 4 5 6 7 counted from the chord (was from the key), violet colour notes, slim 2↑ 3↑ 5↑ + ⚓ PIN. A key stores its name in e[7] (bt, read by hsPitchRaw at register 76) and the nearest old scale step in e[1]; ⚓ = e[8] (anch, on the home chord). Older string notes (no e[7]) play exactly as before.

- v1.846 AUTO ⚓ done for own strings lines (written on the ladder).

- v1.848 string notes remember the chord they were written over (e[9]); ⚓/AUTO read from it.

- v1.851 ● PLAY IN on the keypad (playhead step, held length, keys follow the bar's chord); orange = rub colour; tension strip; long-press drag length. Open: Captain Melody ideas (MORE LIKE THIS, step/leap + density for MAGIC, FIRST NOTE).

- v1.854 🎲 ANOTHER — the one dice on the tweak page (replaces ↻ RE-ROLL): a new take or a sibling card of the same family; your sound/knobs/chords kept.

## Strings migration (simplification step 4) — branch `work/strings-migration` (2026-12-17, held, not published)
- DONE on the branch: the audio's own dice (`ARND`, 00-core.js) so Node planning = playback decisions; the HIGH-LINE pass
  (`src/js/50i-strpass.js`, `strPassLine`, behind `STRPASS_OLD`): hsNote judges the sounded pitch at every step it rings
  (attack move / passing / held re-voice at the change / strings×hook seam); chordFix and strFollow's hs re-posts retire for
  the line while the pass is on; CREEP lift kept as dealt (`CREEPLIFT_LAND`, Wim: parked). `--core` 22/22, harness 5/5.
- Lab (200 identical seeds, pass off vs on): 150/200 grooves note-identical; strings out-of-key 2.03 → 1.71 (grooves 41 → 36),
  held-over-change 5.49 → 4.96, close semitone rubs 1.39 → 1.33, tritones 2.73 → 2.66. Small, because most string notes are
  CHORD voices (strHeld → keysNote forceStr/swell, moved by strFollow's strMv glides) — not covered yet.
- NEXT (same branch): (1) the chord-voice half: judge strHeld chords at emission (per-tone segments, the keys-pass shape),
  post the moves as strMv glides at the changes, record them in MT (today the note log keeps struck pitches, so the lab
  over-counts strings held over changes), strFollow skips pass-planned entries, GLIDING PAD extensions judged per bar;
  (2) diff catalogue via `window.__spassLog`; (3) scorecard Chrome before/after on a same-session pristine tree;
  (4) TODAY item (`STRPASS_OLD` A/B: a held-tone pair); covering tests (sounded-pitch, held-across-change, colour kept,
  seam, mayAlter, flag-off identity, turn window); then publish to `beta` for Wim's ear.
