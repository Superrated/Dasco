# Hook layer to-do

- [x] 2026-12-27 v2.198: a second tap on FRESH RIFF / FRESH LINE and GROWN opens the knobs like every card; "write another" is the 🎲 on the tweak page (`writtenAnother`).
- [x] 2026-12-23, KEYS SAY SAME (Wim): in the bass, hook and strings writers a key that plays the same note as another dims and says SAME (a sus chord's second 4 did; now also the 7 of a chord with a 6, and of a plain triad); a chord's own 6 lights gold. Test `keys_say_same` reads all 19 chords.
- [x] 2026-12-23 main v2.102, HUM IT (Wim): one big HUM button, tools after a take; the ear rewritten (`humNotes`: late phone, flat singing, soft hums, vibrato, quick notes, half steps; `tools/hum-bench/`: 69 -> 98 of 100 on generated hums); takes 2 and 3 are recorded whole (the recorder stopped at 12 s); EDIT opens the hum, not the old card
- [x] 2026-12-23 beta v2.072, ROOM FOR THE NOTES (Wim): ANOTHER writes new melodies too (NEW NOTES gone), DOUBLED and OVER CHORDS off the screen, WOW and LFO on MIX, FLOURISH in the menu

- [ ] 2026-12-21 beta v2.038 ONE EDITOR batch: STAYS / ⇅ RIDES per pattern and per note in the hook writer, note names on the keys. Bass/strings per-note ride still to do.

- [ ] 2026-12-21 beta v2.034 STAYS / RIDES engine batch 1 (`RIDES_OLD`): TODAY stays-riff-f156-french, stays-chop-f167-italo wait for Wim's ear. Batch 2: the one editor (STAYS/RIDES per note, pin retired).

- [ ] 2026-12-20 HOOK GRAMMAR first ear test (beta v2.009): 6 TODAY items `gram-f124-live-*`, `gram-f125-italo-*`, `gram-f132-french-*`, the best grammar card per family per world (weighted re-rank, `tools/hookgram/out/ranked-weighted-*.json` on main) vs the groove's own premade hook card (OPEN WINDOW, LATE SUMMER, ARCH MOTIF), both through the shape filler (`fill: true`), same sound. Cards in `src/js/21c-hook-gram.js` (HOOK_GEN, never dealt). Lane: `docs/handoffs/hook-grammar.md` on main.

- [x] JUNO lane stage 1 (2026-12-20, beta, `docs/handoffs/juno.md`): Juno features on HookVoice (PWM, shared LFO, one ADSR / gate, 4-step HPF, chorus I/II/I+II, filter release) + 3 undealt Juno patches; TODAY `juno-*`.
- [x] JUNO lane stage 2b (2026-12-20, beta v1.989): TAL reader + 11 hook sounds upgraded from TAL references (`<id>T`), TODAY `juno-up-*`.
- [ ] JUNO lane: after the juno-up ratings, winners replace the old values (same ids); then .syx reader and LOAD BANK.

- [x] main v1.964: the hook wanders and the FILTER knob moves the synth voice's own ladder only (both shipped, flags deleted); the shape filler stays off (`SHAPEFILL_ON`), the records-judged hook deal stays on (3 of 4 slight).

- [x] HOOK GRAMMAR stages 1-2 (2026-12-20, lab only, `tools/hookgram/`): grammar learned from 35 records' hooks + 125 sung melodies, cards via joint sampling + lock-and-slip; filled survivors LIVE 27 / ITALO 40 / HOUSE 43 of 300 (batch 3: 101 / 45 / 65), steps and phrase shape closer to the records except HOUSE's long loop.
- [ ] HOOK GRAMMAR: shortlist and 6-8 TODAY items on fresh grooves (grammar card filled vs the dealt hook); then LIVE portability, HOUSE loop length, phrases on beat one.

- [x] PHASE 4b SHAPE CARDS step 1, THE SHAPE FILLER (2026-12-19, beta v1.962, `47h-shapefill.js`, `SHAPEFILL_ON` off by default): an eligible library card (MELODY / LINE / CALL / RIFF / CHOP, not stay, arp, stab, piano, GROWN) keeps its rhythm, contour and landings; its pitches are written for the groove's scale and chords. Lab: trouble roughly halved in every world, portability gate 44 -> 100 card-world passes, steps 30-35 %. Ruler: hook chord tone on beat 79.8 -> 88.8, rub 5.9 -> 2.9, clash 9.9 -> 8.8. TODAY `shape-*` (f67, f41, f65, f69): Wim's ear v1.962: HOUSE filled slight, two ITALO same, LIVE unrated; parked (queue cleared).
- [ ] SHAPE FILLER follow-ups: strings made from the hook and the answer fitter read the card as written (`lead.pat`), not the filled notes; the deal's scoring reads the card as written; stay cards / arps / GROWN not filled; a user edit while filling stores the filled pitches.
- [x] HOOK GENERATOR batch 1 rated (v1.961): dealt hook 13, generated 3, draws 5. Raw generated notes lose to the hand-written cards: the generator moves on to writing shapes for the filler (Phase 4b step 2).
- [x] THE HOOK GENERATOR stages 1-2 (2026-12-19, beta v1.957, `tools/hookgen/`): 900 lab candidates, 153 past the filters, 21 on TODAY (`hookgen-*`, f33..f47). Survivors vs the library in the same grooves: phrase length 10-17 vs 4-6 beats (records 13-15), 2-2.6 vs 6 phrases per 8 bars (3.1-3.4), trouble 1.4-6.1 vs 6-9. Waiting for Wim's ear.
- [ ] HOOK GENERATOR batch 2: more steps in the played line (14-29 % vs records 32-41 %), fewer ITALO leaps (48 %), HOUSE portability (9 of 300 pass); fold in what batch 1's losers share.

- [x] STAGE F, THE HOOK MOVES BY STEP (2026-12-18, beta v1.931, `HOOKSTEP_OLD`): grown arp on neighbouring chord notes inside about an octave, grown line leaps only on its dice, the dealer weighs a hook card's leaps and span. 200 deals: leaps 34.1% -> 25.4% (records 16.7), span 13.0 -> 11.7. TODAY `hookstep-arp-italo/-live/-cosmic`. `docs/listening/scoreboard-2026-12-18-stage-f.md`.
- [ ] FOUND in stage F: hooks jump a fourth or more across a silence 45.7% of the time (records 30.2%): the second phrase of a written card starts back at the top, and CALL AND ANSWER's answer starts where the call started. Not touched (card notes / saved grooves).
- [ ] FOUND in stage F: the grown arps sit very high as grown (86-93 before the whole-line drop); the written arp cards (kind `arp`) still leap 32% with a span of 14.8 (4% of deals), untouched.

- [x] STAY FIX (2026-12-18, beta, `STAY_OLD`): the 18 RIFF cards marked `stay` keep their home-chord pitch (`followPitch` mode 'home' snapped the pitch over the CURRENT chord). TODAY `stay-riff-r20`. Scorecard, 20 grooves: hook out-of-key 0.3 -> 0.1, rub 5.8 -> 6.0, clash 10.7 -> 10.8 (inside the 0.2 noise). Of the 37 rated and saved grooves one changes (#20, STRING RUN EARLY, 16 of 34 hook notes).
- [ ] FOUND 2026-12-18 (test `no_strong_beat_clashes`, now seeded + A minor pinned so it fails every run): the hook holds a note a semitone above a dominant 7th's third on strong beats — A (the tonic) over E7 (G#) with TWO-HAND BOUNCE, G over D7 (F#) with GOSPEL ROLLS; 5-7 clashes per run, song mode. The hook pass lets it through. Candidates: `DOMSOFT='sus'` (9sus4 turns the clash into a chord tone; waiting for Wim's ear), or the hook pass treating the 4th over a dom7 as an avoid note on the beat. Decide after stage C lands (note change).
- [x] v1.911 (beta): HOOK ROOM keeps the hook's echoes (ping-pong, tape echo, throws). Wim: "Hook doesn't play dry. That's just a bad idea." `HOOKDRY_OLD`/`hookDry()` deleted; 3 dB down and on the grid stay (TODAY hook-room-*).
- **A4 done (2026-12-17, branch work/hooks-data):** hook cards out of code into `data/hooks.json` (HOOK_LIB 94 cards in final order, HOOK_SND, HOOK_TAGS, HOOK_OLD/NEW; provenance `tools/extract-phase4.mjs`, `20b-hook-data.js` retired). Proof, before = after: `node tools/fastlane/hooks-proof.mjs | sha256sum` = 27c3ca6a482ea6a54e22b4cff74786e1bdfb62e5e7c4ee78f38779dd67b096a8 (every card, hookOf x4 paths, hookCatchAt); `node tools/lab/deal.mjs --n=300 --seed0=1000 2>/dev/null | sha256sum` = 95d52ec654c9726645b4640c6dc41267800b11db6fca651261abc372e1595dda (deal + 8-bar note plan, 300 seeds). No sound change.
- [x] v1.887: CONTOUR CEILING — a hook line that would cross C6 plays a whole octave lower as one line (`leadLineShift`, `FOLD_OLD` restores the per-note folding); lines that never cross are note-identical. TODAY item hook-ceiling-line (FUNKY MELODY, paris/2341) is Wim's taste call. Shipped in v1.887; Wim rates the item.
- [ ] Check D's reshape conviction (STRING RUN offenders) is DISPROVEN on re-measurement (first-capture artifact inside the flourish window; hookReshape moved zero notes in the traced plan; pool A/B shows no reshape-hurts signal) — no fix built on work/basics-fixes. Re-run Check D with the window set aside and capture-order rotation before convicting reshape again.
- [x] v1.862 HOOK IN KEY (`HOOKFIX_OLD`): reshape judged against key ∪ chord tones (was a key-blind chord scale → half-step nudges, out-of-key moves); no-follow hooks reshape instead of transposing; arp/stab still follow. Waits for Wim's ear: TODAY `hook-stays-in-key`.
- [x] v1.859: mayAlter guard — siblings/artic/arranger no longer move written notes; editor copy carries pi/nf marks and no longer re-spells scale copies (both conversion sites).

## Phase 1 badly located
- [x] Shadow octave visible/plain label (BASS SHADOW cards)
- [x] Echo/octave consistent editor/tweak
- [x] Cards show sound fit (sound sublabel)
- [x] Hum consistent

## Phase 2 quality (no new cards for now)
- [ ] Sound brightness/level audit
- [ ] Rhythmic/shadow dealer weight
- [x] Sounding-aware dealer shipped v1.732/v1.733 (gap terms kept; RENDER 50 v1.731 clash 3.43->3.12, hook rub 7.71->6.09)
- [x] FIT TO BASS v1.738 (OFF/GENTLE/TIGHT, SPREAD tight-only): tailor written hook card to bassline, corpus-informed, user amount/undo/edit
- [x] Generated hook v1.738 GROWN card grown from bassline, corpus-informed density/rests/grid/register
- [ ] Bass-gap interlock (gap terms kept for now; corpus says records lock to grid, not gaps)
- [x] Batch 2 v1.738 + LOOP 4/8 8-bar phrase hook space + honest deals (Wim via review chat 2026-12-12): role quota per deal (>=1 MELODY/LINE, <=1 ARP, <=2 stab/call), presence guarantee 4+ -> 2+/bar, density reward removed, rest bars allowed (bar 2/4 empty), perc family quota, preview row labels shown. Gap terms stay. RENDER 50 before/after, clash not worse, density/rest toward corpus. One grouped push with prototype outcome.

- [x] Arp flavours by world + MAGNET + ladder SPREAD v1.739 (GROWN re-tap line/arp/answer, straight gesture vs italo/cosmic/house fuller; FIT arp transform; ladder 3-4st, octave TIGHT only; MAGNET thin FIT+LOOP8; RENDER50 clash 3.38->3.25, hook 3.79->3.13/bar, rub 7.35->6.31)

## Phase 3 verify
- [x] Browser editor test PASS
- [ ] Groove rating
- [ ] TONIGHT listening queue v1.740 (MENU › DEV › 🌙 TONIGHT, 16 items: FIT/GROWN/LOOP8/ladder/FOLLOW/COLOUR/fresh deals, live side switch, stars+comment, COPY RESULTS) — awaiting Wim's ears tonight; paste results back
- [x] ENGINE CONFLICTS v1.751 (2026-12-12): dealer/FIT/GROWN one direction (land ON bass onsets; gap payments removed ×3, landFit in the pool, bar-4 landing kept); FIT proposes in FOLLOW's pitch space (commutes under SNAP); FIT groove B fitted from its own base; presence guarantee is invariant (rest bars first, dealQuotaFix presence-aware, repair last — 100/100 deals in test)
- [x] TONIGHT ear verdicts folded in v1.752 (2026-12-12): GROWN thinned toward records (line 3-4-note motifs, rest bar >half the time, ~8-12 notes/4 bars; arp caps 9/5 per bar) — density was the failure; FIT GENTLE keeps the line (only held rubbing notes move, no step shifts, ladder 3-4 st only; ear-confirmed 4★ "sounds the same hook", GENTLE is the FIT identity, TIGHT never a default — verified nothing sets TIGHT but the button); GROWN LINE peak note de-accented (4★, top note was too forward); GROWN ARP low end folded up an octave out of the bass's register (4★, was muddy)
- [ ] TONIGHT part 2 CHORDS & PACKS v1.742 (10 more items, 26 total: shuttle vs journey, PHILLY FALL/GOSPEL PULL, HOUSE/DORIAN HOLD, BOOGIE THIRTEEN/TRIAD, FIFTHS HOME/HALF-DIM, slash bass, pack break/intro/outro, HEAR THE MOVES; append-only ids, old ratings survive) — awaiting Wim's ears tonight

## Listening tests
- [x] TODAY unification shipped v1.763 (2026-12-13): TONIGHT TWO (25 items) + TONIGHT 3 basslines (4) + chords-taste (4, landed here) = one 33-item TODAY sheet; ratings migrated from dd_tonight/dd_tonight3 into dd_today (legacy stores kept as backup); future sound-changing batches append items to TODAY only
- [x] brass-fix listening item restored v1.765 (2026-12-13, remote verified): lost in the v1.763 three-lane interleave (TODAY unification overwrote the queue; its retune + BRASS_OLD had shipped intact), re-appended verbatim (seed 4108, philly, hornens) with its harness pieces; queue 36 after union over Impro-Visor part 2's percw/strw items (v1.764)
- [ ] Wim's ear judgements on the 36 TODAY items pending (incl 2 xform, 3 strings, 4 chords, 4 bassline groups, brass-fix)
- [x] FIT/GROWN second-take TODAY items shipped v1.770 (2026-12-13, remote verified): fit-gentle-2, grown-line-2, grown-arp-2, fit-grown appended after the v1.769 verdicts rebuild (queue 27 -> 31, append-only); new kinds fit/grown/grownfit, pats built per setup in TN_HF from fitToBassPat/grownEv (seeded r), drums+bass+hook beds, tnResetAB clears the stash; tests today_listening_sheet + today_ratings_migration PASS (incl. second-open stability for the 4 new items). Measured deviation from the spec: at the spec seeds the fit sides were byte-identical (4220 deals a SHADOW hook FIT cannot move; 4223's grown line never rubs), so tnSetup re-deals those two items (seed + k*999, the sparse-hook remedy) until FIT GENTLE audibly touches the judged hook — fit-gentle-2 lands on the k=1 groove, fit-grown on k=4
- [ ] Wim's ear judgements on the 4 new FIT/GROWN TODAY items pending (in the 31-item queue)

## Patch fix lane (built v1.783, 2026-12-13 — push pending approval)
- [x] Rated by Wim in chat 2026-12-13 (v1.785): fix-fm KEPT (slightly better), fix-sync KEPT (he heard it as MORE aggressive, and liked it), fix-wash KEPT (old wash 'a bit too piercing'). Was: fix-fm (DX clav register discipline: rg index backoff + rc ceiling; harsh 0.354 -> 0.275 high-register), fix-sync (synclead sweep sy 1.35/sye 0.6; harsh 0.147 -> 0.073), fix-wash (steelpan/silkpoly/spacelead release+chorus trims; envelope floor ~0.10 -> ~0.04) — FIXSET flags stay until rated, then old paths can come out.
- [x] fix-fm did not read harsh to Wim (kept); DX7 revoicing not needed for now. Was: If fix-fm still reads harsh to Wim: remainder is the DX7 voice data's carrier structure — revoicing raw voice data is a taste call, not yet done.

## v1.787 hook rules undone + determinism (2026-12-13, Claude's branch finished by Knipoog)
- [x] Four corpus-only hook rules undone behind `HOOKCORP_OLD` (true = old rules): rest-bar stamp (v1.738/v1.778), grid-lock dealer bias (v1.778), presence floor 2+ -> back to 4+ onsets/bar (dealFit + dealQuotaFix presOf), density reward restored in fitScore. Kept: 1-ARP-per-deal quota, GROWN's ear-set thinning. `cf-hook-rest` TODAY item removed (decided; queue 41 -> 40). No new TODAY item — a deal-time change across deals cannot be A/B'd in one groove.
- [x] TODAY/seeded-deal determinism: prePlan/clockCalm run on `NATIVE_RANDOM`; dealNotes canonicalises `S.strLift` for all string notes and starts `gtrLast` clean. RENDER 50 v1.786 -> v1.787 verified the stream change (draw counts diverge from groove 1; 5/50 identical cards, 0/50 identical note plans — a different deal set, not an A/B): hook density 3.17 -> 5.64/bar, rest share 0.085 -> 0.050, clash mean 3.27 -> 4.28 (tail better: p90 9.18 -> 8.33), held flat.
- [x] `engine_conflicts2_fixed` failure diagnosed as a test assumption (random scale from newLoop; phrygian snaps the written {mo} note 50 -> 49 on every tree incl. pristine main) — test now pins aeolian; no engine change.

## Open: phrase-end guard misses the new rest bars
- [x] FIXED: `phrase8Pat` now honours `spec.restBars` as well as `spec.restBar`. Only mattered for grooves dealt v1.778-v1.786 with `PEND_OLD=false`; new deals stamp no rest bars since v1.787.
- [x] HUM IT reading refined v1.790 (Wim: "Refine hum it"): a note-level clean-up in humNotes repairs the per-step tracker's three surviving mistakes — a short note a full octave from two agreeing neighbours folds back (tracker jump, not the singer), a lone far-off step between agreeing neighbours is dropped as a blip, and neighbouring notes within 1.5 semitones merge into one (glides and wide vibrato no longer split a held note, and the bass stops retriggering fragments); hook notes too high for the writer fold down a scale octave instead of clamping flat onto the top step; a near-tie between takes now goes to the take with more notes (an almost empty take fits the chords trivially); voxPitch's analysis cache respects maxHz (HUM's 1000 Hz read no longer leaks into the 500 Hz singing read). New test hum_cleanup_repairs_tracker_mistakes proves each repair on a synthetic hum; hum_reads_a_melody unchanged and green. Not done: microphone latency calibration — the ◂ ▸ arrows remain the manual fix, automatic alignment needs a real phone to measure against
- [x] Band B (v1.791): Lola speaks the hook hints; a card earning its ★ (kept twice) celebrates its owner in the header — the only celebration trigger (Wim)
- [x] Fault-check follow-up shipped v1.806 (2026-12-13): two general rules, no card edited (Wim: rules over curated cards) — hookOf plays the exact card when a spec's number+name agree (ECHO CALL #31 / second IN THE GAPS were unreachable under duplicate names); PLAY.lead segments a hold at chord boundaries and re-voices only rubbing continuations (HOLD_OLD, default = rescue; TODAY hold-gospel, queue 41). Wim's ear on the A/B: difference heard, no preference.
- [ ] GROWN rebuild (branch work/grown2-rebuild, unpublished): grown-line-3's rebuilt side deals as a 4-note bar-1 fragment on its own item groove (bars 2-4 empty) — diagnose grownEv2's thinning on that bass before any publish; Wim has not heard it.
- [x] FIXED: FIT TO BASS on a dense arp hook threw `mid is not defined` (`arpTransform`, declaration lost in v1.760).
- [x] FIXED: skipped hook sounds (WIDE STAB, minilead) could still be dealt through the signature-sound step and the duplicate-sound swap; `sndSkipped` now guards both (test `skipped_sounds_never_dealt`).
- [x] PERFORMANCE LAYER shipped v1.820 (2026-12-14): the bench port — perfNote (melody accents B5-M + human timing B4) per patch profile (PERF_PROF: full/brass/line/organ/off), voices add from the accent only, vibrato/scoop/twin on full+brass, both brass switches, chorus widen + trumpet plate 0.40 under the layer, clavs via timing + velocity tilt; PERF_OLD restores the shipped behaviour. TODAY perf-trumpet/perf-brass/perf-flute/perf-line (queue 50). Tests perf_layer_accents + today_listening_sheet green. The TURN SEAM FIX rode along as its own flag/item (TURN_OLD; turn-seam item pins the bench bed; exactly one lead diff on the exhibit — step 120, 83→74, bass identical; test turn_seam_item). No RENDER 50 number claimed: an old-vs-old control diverges in the flourish regions on its own (EQUIVALENCE.md finding 0); the layer moves no pitches by construction.

- [x] v1.827 (Claude): TODAY A/B items for the v1.825 hook STAY / RESHAPE / breathing cards (stay-arch, stay-gap, reshape-stairs, breathe-sunset, breathe-paris) — waiting for Wim's ratings; hook keypad labels name the chord note each key plays; keypads fit 360x640.

## Editor (v1.833, Wim 2026-12-14: "make bassline and hook editor coherent, make colour notes stand out")
- [x] Hook keypad = the bass's ladder: R 2 3 4 5 6 7 R↑ counted from the chord, slim 2↑ 3↑ 5↑ + ⚓ PIN. Same pitch rules as the bass (bassOff + snap on 2/6) via `hookBtPitch`; a key stores e[6]=bt beside the old chord-tone index/scale step, so older readers still hear the right note.
- [x] Colour notes (2 4 6) violet on the bass and hook keys and in the picture.
- [x] SCALE NOTES retired: new hooks are chord-mode; a scale-note card (MOTIF FOUR, older own hooks, ONE NOTE) opens on the keypad as pinned keys playing what you heard.
- [x] Roll draws hook notes as they play (scale step, bt, pinned on the home chord).
- [x] v1.834 Over a sus4 chord the 3 key says 4 (the chord's own note) and the 4 key, the same note, dims and says SAME — bass and hook alike.
- [x] v1.834 Bass 5↑ (tone 'h') is the chord's own fifth an octave up (♭5 over m7♭5; every other chord unchanged).
- [x] v1.834 On a keypad the toast sits at the top over the part faces, clear of the keys.

- [x] v1.844 keypad pictures: 72px on short phones (630px and up), tighter margins; Sgt. Groove explains → and ⚓ once (KP_HINTS in 46i-hints.js — his layer hints skip the editor sheet).

- v1.846 AUTO ⚓ done (own hook, chord mode): keep/resolve/move rule + held-note resolution.

- v1.848 hook notes remember the chord they were written over (e[7]); ⚓/AUTO read from it.

- v1.851 ● PLAY IN on the keypad (playhead step, held length, keys follow the bar's chord); orange = rub colour; tension strip; long-press drag length. Open: Captain Melody ideas (MORE LIKE THIS, step/leap + density for MAGIC, FIRST NOTE).

- v1.854 🎲 ANOTHER — the one dice on the tweak page (replaces ↻ RE-ROLL): a new take or a sibling card of the same family; your sound/knobs/chords kept.

- 2026-12-17 card format v2 (stage 2, data only): every hook card in `data/v2/hooks.json` (`follow`, scale-step notes, landing marks, measured `avoid` list). Open: stage 3 reader + 6-8 hand-rewritten cards; three cards cannot be paired clean (LONG NOTE, FRENCH STAIRS, SPACE THEME); the piano family stays and keeps its string pads (Wim). `docs/card-format-v2.md`.

- v1.912 (beta) HOOK REWRITE: 31 cards re-pitched by hand on their old rhythm (`tools/cards/rewrite.py`, `HOOKPAT_OLD`), grown hooks walk through the key (`GROWN_OLD`), LONG NOTE / FRENCH STAIRS / SPACE THEME out of the deal. Rule: a chord note on every quarter beat. TODAY `hook-pat-vocal`, `hook-grown-line`. Open: Wim's ear; arps; how often grown hooks are dealt; the avoid lists re-measured on the new cards.
- v1.913 (beta, 2026-12-18) MORE KINDS OF GROWN HOOK, off by default (`GROWNVAR_OLD`): MOTIF (flav 3: one idea of 3-4 notes, the same shape on each chord, a chord note higher in bar 3, a long note home in bar 4) and CALL (flav 4: two bars ask, two answer, six silent 16ths after each long note). `grownFormEv`, 47b-hookfit.js. Same rules as the line (beat notes on the chord, key notes by step, a rub moves a step). 120 of each in Node: steps 34 / 37%, leaps 18%, 11.5 / 8.6 notes per 4 bars (line 9.7), rubs 2.0 / 3.9% (line 3.2%). A second tap on GROWN cycles line, arp, answer arp, motif, call. TODAY `hook-grown-motif` (m238570), `hook-grown-call` (w10). No ear test yet.
- v1.915 (beta) GROWN deals CALL AND ANSWER (`GROWNVAR_OLD` on; Wim's blind pick 2026-12-18), MOTIF lost and is not dealt. Walking grown line confirmed. Open: hook sounds Wim calls horrible (`str-room-under`, `hook-pat-vocal` comments); the dry-vs-echo question his two blind hook-room picks raise.

## Hook patch sound (v1.918 BETA, 2026-12-18)

- Tool: `tools/hook-params/` renders every hook patch from its parameters in Node and measures it (README there; table in `assess.txt`). Uncalibrated.
- Waits for Wim's ear in TODAY (group HOOK SOUND, 10 items): six sound pairs on saved grooves (`hook-snd-*`, calibration: warm-recipe vs measured-thin, string machine vs FM strings, long tail vs short) and four thickened leads (`hook-thick-*`, flag `THICK_ON`, off): fatsoft, fmgrowl, fmwah, fmsax.
- Fixed: a fresh app started on the four PATCH CUTOFF fixes although Wim picked the old VOX SYNTH / BREATH LEAD (the load-time call ignored `VOXCUT_OLD` / `DWELL_OLD`); and a TODAY visit left those eight patches without the x0.7 hook rule. Load, flip and reset now agree.
- Next, after the picks: fit the thresholds; then the harsh group (dxstrings, dxfullstr, steelpan), the tails that fill 8th-note gaps (most warm sounds, gap < 10 dB down), flute (no parameter fix found: a sine stays a sine — deal it or not), and the order of the world pools.
- To check: widestab was dealt in a v1.893 rated groove (#14, GROWN hook) although it is in LEAD_SKIP.
- Reference from a real patch bank (Juno-106 factory brass on the same ruler): `docs/hook-patch-reference.md`. Our brass is 1.5-2x more open and snaps where the Juno median rises; candidates for an A/B are listed there, not built.

## Fifteen weakest hook sounds upgraded (v1.919 BETA, 2026-12-18)

- Behind `THICK_ON` (off), one TODAY item per sound (group HOOK SOUND, `hook-thick-*` and `hook-up-*`), old against new on a saved groove with the sound pinned. Values and reasons: `THICK_NEW` in 45-sounds.js; before/after measurements: `tools/hook-params/upgrade-before-after.txt`.
- Thin: fatsoft, fmgrowl, fmwah, fmsax, lofisq. Harsh: steelpan, dxstrings, dxfullstr, silkpoly, odyssey. Brass that snaps -> swells: obbrass, hornens, softhorns. Level: ridestab, velvetstab.
- Left out on purpose: flute (two parameter attempts changed nothing measurable), tapekeys (a second detuned voice made the level wobble), talkbox / voxsynth / breathlead / glowkeys (Wim's 2026-12-17 picks), p5brass (the snapping brass school, kept as the contrast).
- One flag for all fifteen: after the ratings, the picked ones stay in THICK_NEW and become the patch values, the rejected ones leave the table.
- Known flake: `today_listening_sheet` "groove restored" fails about one run in two on beta, with or without this change (two strings notes differ after the sheet closes); its message now prints the difference.
- [x] 2026-12-18 beta v1.921, PHRASE ENDS ONE OWNER: the hook's written line is NOT touched (its fourth bar is the melody); the hook plays its phrase-end run only when it owns the phrase end. `PHRASE_OWN_OLD` = before.
- [x] 2026-12-18 beta v1.923, HOOK SOUNDS UPGRADED, Wim's blind picks: kept FM SOFT GROWL, FM WAH LEAD, FM WARM SAX (thicker), STEEL DRUM (softer), FM STRINGS + FM FULL STRINGS (darker), HORN ENSEMBLE (swells) = `THICK_WON`, shipped. Old sound won: LO-FI SQUARE, ODYSSEY LEAD, OB BRASS; same: FAT SOFT LEAD, SILK POLY (kept as shipped). Open: SOFT HORNS, RIDE STAB, VELVET STAB on TODAY.
- [x] 2026-12-18 beta v1.925, EIGHT BARS (`50a2-eight-bars.js`, `EIGHT_OLD`, align-to-corpus stage B): the hook plays bars 1-4 as written; in bar 6 or 7 it repeats one note once more or moves one unaccented start (`EB_HOOK`, TODAY `eight-hook-r7`: Wim's call). A real answer phrase is stage F. Waiting for Wim's ear (TODAY, group EIGHT BARS).
- [x] 2026-12-18 beta v1.951, RECORD FIT HOOK OCTAVES (`HOOKOCT_OFF`, `hookOctAuto` 42-voices.js): a hook without a double plays itself an octave up (down from C5), level-matched, audio only. TODAY hookoct-f14-italo, hookoct-f24-french. If kept: move to the deal (applyCard) so TWEAK DOUBLED NO works again.

- [x] 2026-12-19 beta v1.961, RECORD FIT ON THE HOOK DEAL (`RFIT_HOOK_OFF`, 47g-rfit-hook.js): the dealer plans its best 8 hook cards silently with the band and lets the corpus judge move their rank (w 6). Shown cards' judge mean 0.57 -> 0.67; lab hook clash median 9.3 -> 5.1 %. TODAY rfhook-live / -boogie / -italo / -french. Check on the A56 that the hook step does not stutter while the band plays.

- 2026-12-20 SOUND BANKS stage 1 (beta v1.993): hook sounds are entries in `src/js/44f-entries.js` (`SND`); edit a hook sound there (patch values, trim, partner, layer, oct, perf profile). Next: the HOOK bank list (stage 2, `docs/handoffs/sound-banks.md`).
- [x] v2.068 (2026-12-22) CALL, AIR, RESPONSE on the hook: CALL & ANSWER leaves bars 2 and 4 empty (`HOOKAIR_OLD`), works on GROWN and generated hooks, HOOK EVERY 4 BARS no longer rests the answer; DECAY dial on MAIN. Wim's ear: hookair-*.
- [x] v2.070 (2026-12-23) ATTACK, DECAY (envelope), PEAK (ladder) on MAIN; LENGTH on PATTERN; WOW on FM hooks, THICK on the layer partner.
