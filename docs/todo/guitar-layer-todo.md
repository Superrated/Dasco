# Guitar editor usable
- [ ] 2026-12-23: a few single guitar notes next to the chord (neither spelled, colour nor anticipation): `revDeal(1000+11*137, PACKS[0])` 7 of its notes, 1 in 28 grooves with that seed row, 0 in 28 with another; same with the old and the new drum deck. Seen by the scan in `chank_chord_guard_moves_only_unspelled_neighbours`, which stops before it.
- [x] 2026-12-23 beta v2.079, the long list (styles / strums / rhythms) opens as groups with a short list (Wim)
- [x] 2026-12-23 beta v2.072, ROOM FOR THE NOTES (Wim): OVER CHORDS off the tweak page (switch stays on the GUITAR cards), LFO on MIX, FLOURISH in the menu

- [ ] OPEN for Wim (main v1.964): `rfdeal-gtr-boogie` AS DEALT BEFORE strong (LIVE, ITALO same). The interlock/syncopation rules stay on: switching them off (everywhere or BOOGIE only) cost the hook judge its gain and broke the glue's bed guarantee. See `docs/archive/reports/main-publish-v1.964.md`.

- [ ] 2026-12-19 beta v1.958, THE GLUE piece 2 (`talkPushes`/`pushPat`, `PUSH_OFF`): the guitar's downbeat stroke lands the lines into bars 2 and 3 a 16th early with the keys (next chord, held into the bar; the in-between rest rule lets it through). Bar-line 16ths shared 15 -> 43 %. TODAY `glue-push-*`. Waits for Wim's ear.

- [x] GUITAR VARIETY (align-to-corpus stage G, 2026-12-18, beta v1.932, `GTRVAR_OLD`): the guitar's cards take turns in the deal (fit-weighted dice, `GTRVAR.T` 0.4). 200 deals: all 31 cards dealt (27), top five 45% -> 28%, different rhythms per 100 28.5 -> 41.0. `docs/listening/scoreboard-2026-12-18-stage-g.md`.
- [x] v1.933: Wim rated the three the same as the grooves' own (blind), so they are dealt (`GTRNEW_ON` on; alike 34.7% -> 31.2%, records 28.3%). Was: Three candidate rhythms wait for Wim's ear (`GTRNEW_ON` off; GTR_LIB 33-35 BROKEN SIXTEENTHS, OFFBEAT BURSTS, HALF-BAR ANSWER; TODAY `gtrnew-*`). A win or a draw: move the rhythm under `GTR_N1` / switch it on.
- [x] v1.934 THE DENSE CHANK COUNTS (Wim, 2026-12-18: "I do like the dense chank"; `CHANK_OLD`): the scratch penalty (-0.2, v1.532) is gone and the scratch cards get the ring cards' +0.3. The five scratch cards: 17 -> 37 of 200 deals (fair share about 30). No single-groove item (a share across deals). Was: FOUND: TIGHT 16THS, SCRATCH and CHOP LINE sit 0.5 below the pack on fit and were never dealt in 200 grooves before the turn-taking deal (Wim: the dense chank is the point). OFFBEAT POP and SINGLE-NOTE POPS sit 0.45 above it: their pops do not count as ringing against the keys in `fitScore0`.
- [ ] FOUND: in ITALO `gtrThin` reduces BROKEN SIXTEENTHS to the off-beat ring alone.
- [x] RECORD FIT stage 3 (2026-12-19, beta v1.955, `RFIT_LOCK_OFF` / `RFIT_SYNC_OFF`): the dealer asks how the guitar (and keys, strings) lands with the band: records land more parts together (keys with guitar 65 %, guitar with bass 62 %); the old penalty for a guitar starting with the bass waits while the interlock term rules. 200 deals: keys with guitar 43 -> 56 %, guitar RECORD FIT +0.044. TODAY `rfdeal-gtr-live`, `rfdeal-gtr-boogie`, `rfdeal-gtr-italo` (only the guitar differs).
- [ ] OPEN (stage 3): the guitar's 8th "and" share drifted up (and_chank +0.58 -> +0.72 from the records); a per-part term is stage C ground (switched off by Wim's ear).

- [x] v1.887: CHANK CHORD GUARD — dealt guitar notes the sounding chord neither spells nor colours step one semitone onto a spelled tone (`gtrGuard`, `GTRGUARD_OLD` restores); applied at the gtrVoicing funnels (strokes/fills/ghosts, synergy hit, flourish scratch) and the ln figure, always behind mayAlter/mayAlterPat so user notes are never rewritten; the chopping itself is untouched. Basics audit Check A fault #1 (chank×keys 153): final-build census chank-side unspelled non-window 166 → 153 (the offline port's spelled set is narrower than the app's colour table — in-page, the app's own guard finds 0 movable notes at ordinary steps; paired snapshot A/B 4 → 2 non-window); the residual classification and the guard's rules are the guitar's permanent judgement spec in ~/workspace/dasco-basics-fixes-bench/JUDGEMENT.md. The keys-side held offenders (39 → 39) are a separate fault line in the keys part, not built. Shipped in v1.887.
## Phase 1 clear
- [x] SCRATCH duplicate rename figure (FULL SCRATCH v1.699)
- [ ] Group headings / order
- [x] Plain labels COPY TO ALL BARS/BARS/LOOP BAR (v1.700)
- [x] DELETE vs CLEAR clear (note vs bar)

## Phase 2 quality
- [ ] Solo phrases/rests
- [ ] Figure variety

## Phase 3 verify
- [x] Browser editor PASS labels
- [x] Band B (v1.791): Foxy speaks the guitar hints in her own voice

## Editor (v1.844)
- [x] POP NOTE key in the guitar keypad's empty sixth slot: TOP / R 3 5 7 R↑ 3↑, retunes the POP just typed and every POP after; keys fill the tall phone.

- v1.854 🎲 ANOTHER — the one dice on the tweak page (replaces ↻ RE-ROLL): a new take or a sibling card of the same family; your sound/knobs/chords kept.

## v1.904 BETA — the guitar migration (Claude, 2026-12-17, step 6 of the simplification)
- [x] `50k-gtrpass.js`: chankHit hands the dealt strokes (strokes, fills, the single-note figure) to the guitar pass, judged per tone at every step the stroke rings against the chord track. A ring (or held line note) is muted at the chord change it turns wrong on; an illegal attack steps onto a spelled tone; a pushed stroke is an anticipation. Replaces gtrGuard at those call sites. `GTRPASS_OLD` = the v1.903 guitar, note for note (200 lab grooves identical).
- [x] Measured first (`tools/lab/gtr_legal.mjs`): the dealt guitar had 0 illegal attacks in 21,268 tones, and gtrGuard moved not one note in 200 grooves. The one fault was the ring held over a bar line (21 tones, 7 grooves) — now 0. Report: `docs/listening/guitar-migration-lab-2026-12-17.md`. Tests: `tools/harness/tests/gtr-pass.test.mjs`.
- [ ] TODAY: rate `gtr-pass-ring` (guitar only) and `gtr-pass-knock` (the ring plus the hook/keys/strings notes that had moved out of its way). `GTRPASS_OLD` and gtrGuard at the call sites come out only after Wim rates.
- [ ] Open question for Wim: mute the ring at the change (built), or voice a ring struck on the last 8th from the NEXT chord, as a push (the records' move; changes every tone of those strokes)?
- [ ] Not touched, named: the band hit's guitar (17 tones wrong only in the turn window, 4 outside), the guitar's inter-part rubs (scorecard guitar clash 6.0%, FIT chank×keys 5 offenders) — rubGuard / secVoice territory, not this step.
- [x] 2026-12-18 beta v1.921, PHRASE ENDS ONE OWNER: the guitar's FILLS and its bar-8 ghost hand play only when the guitar owns the phrase end; otherwise bar 4 is bar 2 again. `PHRASE_OWN_OLD` = before.
- [x] 2026-12-18 beta v1.925, EIGHT BARS (`50a2-eight-bars.js`, `EIGHT_OLD`, align-to-corpus stage B): the guitar moves or adds one stroke in two of bars 2, 3, 6, 7 (it never leaves one out; a new stroke prefers the in-between 16ths). Loop length 1.7 -> 3.8 bars (records 3.9). Waiting for Wim's ear (TODAY, group EIGHT BARS).
- [x] 2026-12-18 beta v1.926, ON THE BEAT (`22-pattern-libraries.js`, `CARDC_OLD`, align-to-corpus stage C): seven 16th chank figures with the accent on the beat (ON THE BEAT 16THS, QUARTER CHOP, FLOOR CHANK, DOWNSTROKE PUMP, ONE AND THREE, BEAT POPS, BACKBEAT RAKE; GTR_LIB 26-32) and a per-world lean in the deal (HOUSE not leaned). Guitar on the beat / "and" 26 / 48 -> 33 / 37 (records 37 / 32). Waiting for Wim's ear (TODAY, group ON THE BEAT).
- v1.960 THE LOCK PASS (24b-talk.js lockPat): guitar strokes a 16th next to a hook start move onto it (the chank keeps its density: nothing added or removed). LOCKPASS_OFF, TODAY lock-*.
