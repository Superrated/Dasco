# Strings editor plan

- [x] 2026-12-23 STRING RUNS LOUDER (Wim, hook test: "note runs are too low in volume"): `RUN_UP` in 50-sequencer.js, +4.5 dB on `t: 'run'` notes, all string sounds.
- [x] 2026-12-23, KEYS SAY SAME (Wim): in the bass, hook and strings writers a key that plays the same note as another dims and says SAME (a sus chord's second 4 did; now also the 7 of a chord with a 6, and of a plain triad); a chord's own 6 lights gold. Test `keys_say_same` reads all 19 chords.

- [x] 2026-12-23 THE HELD RUB: built, lost Wim's blind test (he prefers the held note that rubs over one that moves), not shipped. Branch work/held-rub, `docs/listening/chat-2026-12-23-space.txt`, CLASH TEST. Do not re-propose without new ears.
- [ ] 2026-12-23: with stab keys every dealt strings card should hold (`glue_bed_in_every_deal`), but 1 to 5 of 48 seeded deals keep one card that does not (v2.105: 1, v2.115: 3, v2.116: 5; seeds `7000+i*7919`). Not the drums' doing: any change in the dice moves it.
- [x] 2026-12-23 beta v2.079, the long list (styles / strums / rhythms) opens as groups with a short list (Wim)
- [x] 2026-12-23 beta v2.072, ROOM FOR THE NOTES (Wim): OVER CHORDS off the screen, LFO on MIX, FLOURISH in the menu

- [ ] 2026-12-21 beta v2.031, THE GRAMMAR ANSWERS (`strGram` in `21d-hook-gram-live.js`, `GRAMANS_OFF`): a new ANSWER-step way, WRITES ITS OWN ANSWER: in the gaps ANSWERS THE HOOK uses, the records' sung-line grammar writes a phrase of its own (3 to notes+1 notes, open on the fifth in bars 1-4, home on the root in bars 5-8), on the world's seat voice, never strings (guitar LIVE/BOOGIE, synth ITALO/COSMIC, organ HOUSE; answers Wim's "string-like voice was a weak choice"). Dealt second in every world's ways. TODAY `gramans-f115-live`, `gramans-f116-italo`, `gramans-f108-french`. 2026-12-24: made audible (`GRAMANS_THIN`), won blind in the chat.
- [x] main v1.964: THE ANSWER STEP shipped (`ANSWER_OLD` deleted, Wim strong for OPEN, THEN HOME); the SYNTH ARP seat no longer dealt (`ARPSEAT_OFF`, AS DEALT strong); other seats, the fitter, call and response and spacings stay switchable (slight/same). `ANSWERS_OLD` also keeps the answer phrase out of the ANSWER step's ways.
- [ ] 2026-12-19 beta v1.958, THE GLUE piece 1 (`bedStep`, `BED_OFF`): with stab keys picked (or none), every strings card on the ANSWER step holds (HOLDS, THEN ANSWERS / WITH THE HOOK / COUNTERS THE HOOK / a holding library card); with held keys the deal stays. The seats now come up mostly over held keys. "held" overshoots the records (92 vs 77 %): lever = three of four strings cards hold. TODAY `glue-bed-f52-live`, `glue-bed-f53-italo`. Waits for Wim's ear.

- [x] 2026-12-18 beta v1.942, ONE AND ONE and FOUR AND FOUR (the timing research): two more spacings, TODAY only (`deal: false`, not dealt): `one` = the answer a beat after the call ends, bars 1+2 and 3+4; `eight` = the hook bars 1-4, the strings answer in bars 5-8 (`talkAnsBar`, the running bar count, no 8-BARS toggle needed). TODAY `wide-one-r7`, `wide-eight-r5`. Waits for his ear.
- [x] 2026-12-18 beta v1.937, CALL, AIR, RESPONSE (Wim: "the call, a bar nothing, then the response in bar 3 ... a few options"): the answer card carries a spacing (`bar`, `two`, `last`; `TALK_SPACE`, `WIDE_OLD`), the hook rests outside its call bars, the strings echo the call bar's notes. TODAY `wide-bar-r1`, `wide-two-italo`, `wide-last-r22`. Waits for his ear.
- [ ] 2026-12-19 Wim, hearing fresh f13 / f68 (`docs/listening/chat-2026-12-19-v1.976-keys-bed.md`): "the answer in a string like voice was a weak choice" (ANSWERS THE HOOK on a string sound). Look at which seat / sound the ANSWER step deals for answers, and whether string-voiced answers should lose ground to brass / keys / guitar seats.
- [ ] STRING SOUND session (beta v1.937, 15 `strsnd-*` items): after Wim's picks retire or fix the strings sounds that lose.
- [x] 2026-12-18 beta v1.936, THE TALK MAP (the ANSWER step lane, stage 1; `docs/handoffs/answer-step.md`): `24b-talk.js` is the one reading of who speaks on each 16th (hook, answer part, floor, answer starts inside a hook note); the live echo (`synAnswer`) no longer plays on top of a written answer (`ECHO_STACK_OLD`; under ANSWERS THE HOOK it did in every gap). TODAY `echo-stack-r1`, `echo-stack-italo`.
- [x] 2026-12-18 beta v1.950, THE ANSWER STEP (stage 3; `ANSWER_OLD`): the step is named ANSWER; the deal is the best library card + three ways of responding per world (`ANS_WORLD`); new ways HOLDS, THEN ANSWERS / SHADOWS THE HOOK / TRADES, THEN JOINS; not every gap answered (`ansGapsPick`, stabs too); bars 5-8 of an answer card come home, bars 1-4 end open (`makeB`, `ansHalfB`); answer and shadow notes no longer stretched in the pad worlds. TODAY: five THE ANSWER STEP items on fresh grooves. Waits for Wim's ear.
- [x] 2026-12-18 beta v1.952, THE SEATS: BRASS STABS (`strBrass`, BRASS STAB `pbrstab` on the strings' voices, `BRASS_SEAT_OFF`; TODAY `seat-brass-f25-live`, `seat-brass-f32-italo`).
- [x] 2026-12-19 beta v1.953, THE SEATS II: ORGAN STABS, GUITAR LICK, SYNTH ARP, every seat in all four styles (`SEATS_OFF`; TODAY `seat-keys-f27-french`, `seat-lick-f4-live`, `seat-arp-f31-live`); seat cards play no strings flourish.
- [x] 2026-12-19 beta v1.956, THE VOCAL HAS THE FLOOR (stage 5, `VOXFLOOR_OFF`): the hook rests or plays whole phrases around a vocal; an answer card holds under it. TODAY `vox-floor-f29-italo`. Test vocals: `docs/vocal-test-pack.md`.
- [x] 2026-12-19 beta v1.954: no strings echo (`synAnswer`) under a seat card; ORGAN STABS in the 3-3-2 figure.
- [ ] 2026-12-20 queued: CALL & RESPONSE EDITOR (master plan): call / answer / vocal lanes on the ANSWER tweak screen, the vocal as a third voice answering the answer (Wim's choice). Goes with stage 5.
- [ ] ANSWER step: then the vocal in the talk map (stage 5). Earlier note: stage 2: the fitter every dealt answer card passes (no start inside a sounding hook note, no semitone or tone against it); then the step's cards, the seats (brass stabs first), the vocal on the map.
- [x] v1.942 STRINGS LOWER (decided on by Wim without rating, v1.943): the stage D lowering back on with its faults fixed (one octave max, C4 floor, lane lifts kept, chords keep their octave; `STRLOW_OFF`). Celesta groove g1077984 does not move (its lowest note would go under C4). `docs/listening/strings-lower-2026-12-18.md`.
- [ ] v1.928 (beta): THE PART SPREAD (align-to-corpus stage D, `00b-spread.js`, `SPREAD_OLD`): a strings card whose middle note in its groove is at or above the world's gate (`SPREAD.hstr.gate`: LIVE 79, BOOGIE 82, ITALO 78) plays an octave lower; the lifts out of the guitar's and the hook's lane rest (`lanes`); section chords open (`width`). Strings F5 -> B flat 4 as on the records; clash on the 20 grooves 3.2 -> 4.2%. Open: the range inside a groove got narrower (13.2, records 18.1). **v1.929: OFF (`SPREAD.hstr.on: false`), Wim's ear 2026-12-18:** CELLO ANSWER two octaves down was "just noise", the held note slightly better high. If tried again: one octave at most (keep the lane lifts or cap the total), nothing under about C4, and check the sound itself low down.
- [x] v1.915 (beta): Wim's ratings (2026-12-18) switch on the hook x strings avoid list (`PAIRAVOID_OLD`) and the strings cards made from the hook (`HOOKSTR_OLD`), dealing only the three that won (WITH, COUNTERS, RUNS BACK; ANSWERS and STABS lost). Lab: starts inside a hook note >10% 25% -> 13%. Tweak page / MINE tried 2026-12-18 (branch `work/lab-walk-step`): page opens and fits, no errors; ANOTHER always swaps a hook-made card for a library card (never a new take: Wim, 2026-12-18: leave for now); MINE copies, not note for note (`cm` events, like COUNTER MELODY); the five chips not tried. Open: whether the avoid list is still needed now; cutting the decided old paths.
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
- PART 2 DONE on the branch (2026-12-17): the CHORD-VOICE half (`strChordPlan/Emit/Extend`, 50i-strpass.js, behind `STRPASS_OLD`;
  `STRCH_OFF` = part 1 only). A held strings chord (strHeld → keysNote forceStr/swell) is judged per tone at every step it rings:
  a tone that turns illegal at a change moves exactly there to the nearest legal tone (not onto a pitch the voicing has, not onto
  a semitone neighbour another part holds; none clean → the tone ends); a tone that stays legal (common tone, grammar colour) is
  NOT moved (strLeadTo moved every voice); the voicing's own chord `o.sci` ≠ the track chord at the attack = anticipation, left
  as dealt until the track reaches that chord. Moves go out as strMv glides (GLIDING PAD keeps its stagger: one voice an 8th
  apart, smallest move first; its extension bar is judged per bar), and every interval is written to the note log (MT), so the
  lab/scorecard see what rings. strFollow skips `planned` entries. No-MI engines and Node emit one segment per interval.
- Gates: flag-off identity (STRCH_OFF = part 1: 200/200 lab grooves note-identical; STRPASS_OLD = the v1.897 line); Chrome scorecard,
  same session, 20 frozen grooves — part 2 vs part 1 alone: every strings/hook/keys/bass/guitar cell within ±0.1 (hook beat +1.9 is
  the known 5-groove noise pool); whole pass vs pristine: strings clash 8.9 → 7.9, hook clash 13.5 → 12.1, FIT offenders 12 → 10
  (hard 8 → 6), strings out-of-key 1.7 → 1.5. Lab 200 seeds, whole pass: 63 actions (39 line-attack moves, 18 line held re-voices,
  6 chord-voice moves) in 26 grooves; strings notes differ in 53 grooves — the 27 without a logged action are chordFix retired on
  the line (a legal note is no longer nudged), 18 grooves change a non-strings part through the guards that read SOUNDING.
  Chord voices rarely turn illegal in a spelled voicing, so part 2 is small by design; the ruler there is the note log (what rings).
- Tests: harness `strings_line_pass_*` (8) and `strings_chord_pass_*` (7): sounded pitch, passing stays, held across a change,
  colour kept, strings×hook seam, anticipation, gliding stagger, note log, locked part, flag identities, turn window,
  strFollow skip. TODAY item `str-resolution-pass` (STRPASS_OLD A/B, the italo 5151 specimen — NOT verified to differ audibly:
  no specimen deal searched through tnSetup showed a pass action; judge it on RATE GROOVES grooves instead).
- NAMED, not smoothed: (1) no strings×hook seam test for chord tones (rubGuard owns the attack); (2) the stagger lets an illegal
  tone ring up to 2×(voices−1) steps after a change, as strFollow did; (3) Node plans the chord voices as re-struck intervals, the
  MI engine glides them — same notes in the log, different bow; (4) not heard yet: Wim's ear gates the whole pass (beta first).
- 2026-12-17, step 1 landed (on beta): ARND finished (Node = Chrome 24/24, `tools/lab/parity.py`); anticipations and attack-illegal
  chord tones are judged from the first change (`strChordPlan`). Stage 2 gate met in the lab: strings held over a change, illegal by
  `legal()`, 0.80% → 0.36% of held notes (outside the turn window 0.43% → 0.02%; `tools/lab/strings_held.mjs`). Full report:
  `docs/listening/strings-migration-lab-2026-12-17.md`. TODAY items on Wim's own grooves: `str-pass-live` (#22), `str-pass-italo`
  (#23), `str-pass-house` (#21).
- Third option built (beta): `STRWIN_BOTH` — a held window tone moves to one that fits both chords, or ends; TODAY `str-turn-both`
  on #23. Lab: window illegal 103 → 25 per 1,000 grooves. Rate it with `str-turn-landing` (follow vs stay).
- OPEN for Wim: the turn window. 103 held strings tones per 1,000 grooves are wrong against the V the band turns to and right
  against the bar's own chord (TURN SEAM FIX 2 keeps the bar chord). #21 "wrong notes on the turnover" may be this.
- NEXT (decided, later stages): one chord palette per world, following the world not the pack (LIVE jazzy 7ths, ITALO triads
  with a major V, HOUSE m7/m9 stabs), each its own A/B against today's 7th+9th chords.

- 2026-12-17 card format v2 (stage 2, data only): every strings card declared in `data/v2/strings.json` (12 roles, `rel` to the hook, `tones`). Open: verify `tones` style by style in the code; the dealer reads the hook's `avoid` list (stage 3). `docs/card-format-v2.md`.
- 2026-12-17 evening, on beta since v1.913 (both off by default):
  - HOOK x STRINGS BY THE CARD: every hook card carries `av` (data/hooks.json), the strings cards measured to get in
    its way in notes or timing; `pairAvoid` (47-groove.js) keeps them out of the strings deal when nine cards and four
    roles stay, else sends them to the back. `PAIRAVOID_OLD`. TODAY `str-pair-avoid` (groove #7).
  - STRINGS FROM THE HOOK: `strFromHook` (24-generators.js) builds ANSWERS THE HOOK (a long note in every gap) and
    WITH THE HOOK (one held note under each phrase, a fifth or more from the hook); the dealer puts them in the last
    two places. `HOOKSTR_OLD`. TODAY `str-from-hook-with` (#5), `str-from-hook-answer` (#1).
  - Lab, 400 grooves x 4 strings cards (`tools/lab/strdeal.mjs`), cards whose own starts land inside hook notes more
    than 10% of the time: 25% as it was, 22% with the list, 16% with both. Notes only.
  - Open: the band's own string hits (played with any strings card) land inside hook notes too, and no strings card
    controls them; the hook's phrase-end flourish is not read by the generator; WITH THE HOOK often sits an octave
    under the hook (Wim rejected "strings below the hook" as a blanket rule: his ear decides for this card);
    the tweak page and MINE have not been tried on the two generated cards.
- v1.913 (beta, 2026-12-18) three more strings kinds from the hook, same flag `HOOKSTR_OLD`: COUNTERS THE HOOK (the
  counter melody with its starts moved off the hook's notes and a third from the sounding hook note: `cm` events
  with `clear`, strCounter), STABS IN THE GAPS (`hit` on the offbeats of each gap), RUNS BACK TO THE HOOK (`run`
  into the hook's return, the two longest gaps). The dealer offers one sustained kind and one rhythmic kind.
  WITH THE HOOK now chooses its note again at play time against the hook notes that sound (`far`,
  strFarFromHook): a chord hook sounds two octaves the pattern does not show (crowding 6.9% -> 2.2%).
  Lab per kind (ontop / note trouble; library 5.3 / 4.9): answers 1.6 / 3.1, with 1.9 / 2.6, counters 1.7 / 3.6,
  stabs 3.3 / 2.6, runs 1.2 / 1.4. TODAY `str-from-hook-counter` (r23), `-stabs` (g1141336), `-run` (s7393).
- [x] 2026-12-18 beta v1.921, PHRASE ENDS ONE OWNER: a strings card that plays (mostly) at the phrase end (TWO STABS, RUNS BACK TO THE HOOK, phrase runs) owns the phrase ends it plays in, with no run on top; any other strings card runs only as the owner and otherwise skips its bar-8 pickups. Lab: strings' starts in bar 4 / 8 25% -> 13% / 17% (records 12 / 15); range 17 -> 13 semitones (records 18, stage D). `PHRASE_OWN_OLD` = before.
- [x] 2026-12-18 beta v1.935, CALL AND RESPONSE (Wim: the strings play the response, replacing ANSWERS THE HOOK): `strFromHook('answer')` now answers each hook phrase in the gap it leaves with a phrase ('line' events: the call's rhythm, contour turned over or echoed a third lower, open on the 5th mid-loop, home on the root at the end; no start inside a hook note). Dealt in the 4th hook-made slot beside RUNS BACK (`ANSWERS_OLD` = not dealt). TODAY `callresp-*` (r1, g1141336, r22). Waits for Wim's ear.

## The ANSWER step: the fitter (stage 2, beta v1.946, 2026-12-18)

- [x] Timing: no strings entry starts inside a sounding hook note (`ansFit`, 24b-talk.js; figures keep their rhythm; TRILL holds under the hook)
- [x] Notes: a held tone a semitone / tone / minor 9th from a held hook note moves to a chord tone (`ansFitClash`, 50i-strpass.js)
- [ ] Wim's ear: `ansfit-f20-italo`, `ansfit-f9-french`, `ansfit-f16-live` (`ANSFIT_OFF` = as before)
- [ ] The rest to zero: hook pitch plan (77 % agree), phrase-end flourishes, GLIDING PAD stagger
- [ ] A card that needs heavy fitting is not dealt (the pattern's `fit` counts)

- [x] 2026-12-18 beta v1.951, RECORD FIT STRING VOICINGS (`STRVOX_OFF`, 50i2-strvox.js): line notes of an 8th+ bring one or two chord tones under them (legal every step, no rub with the chord's colours, no ansFitClash, A3+); not pedals/AUTO/trills/runs. TODAY strvox-f28-live, strvox-f26-italo.

- [ ] PHYSICAL BRASS (beta v1.990): Wim rates `brphys-*` (modelled horn vs the VA stab on the brass seat). Win: delete
  `BRPHYS_OLD` and the `pbrstab` worklet entry's use by the seat. Loss: delete `PhysBrass`, `pbrphys`, `psKind`.
  Known: breath above ~0.75 cracks notes 44-54 sharp (kept below); notes above ~95 are clamped by the model (2 kHz).
- [x] v2.068 (2026-12-22) roll shows the counter melody and DOUBLES HOOK; FILTER / DECAY / ATTACK / TONE on MAIN, RUNS / VOICING / MOTION / OCTAVE on PATTERN; FILTER down to 250 Hz; ANSWER COMES chip on answer cards.
- [x] v2.070 (2026-12-23) DECAY (envelope), CHORUS, ATTACK's left half on the melody notes; LENGTH on PATTERN.
