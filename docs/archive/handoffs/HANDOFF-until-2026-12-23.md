# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first. Keep it under ~15 KB: replace lines, never add a per-version
section — batch reports go in commit messages and `docs/todo/`. History: `docs/archive/handoffs/`
(`docs/archive/handoffs/HANDOFF-until-2026-12-15.md`, `docs/archive/handoffs/HANDOFF-until-2026-12-17.md` = PRIORITY 1 notes + every "Now" up to v1.895,
`docs/archive/handoffs/HANDOFF-until-2026-12-18.md` = every beta batch v1.897-v1.953 with its flags, numbers and Wim's ear,
`docs/archive/handoffs/HANDOFF-until-2026-12-20.md` = this file before the 2026-12-20 trim: the old Who does what, the TODAY gate history,
the measurement infrastructure notes, the v1.978-v1.983 TODAY lines).
Grep them, don't read them whole. Code state only here — no listening results or ratings in this repo.

## Direction (Wim, 2026-12-20): FUN FIRST

**Dasco is a groovebox first: fun first, happy accidents, an idea generator.** This sits above "consistently awesome"
(`docs/master-plan.md`, top). Wim chose four things: (1) a MUTATE dial per layer (as dealt -> wild, landing back on the
chord at the bar line), (2) SURPRISE ME (one change somewhere in the band), (4) keep an accident as a card (MY CARDS),
(5) listening tests also ask "did it spark an idea?", not only "which side is more record-like". **No performance pads.**
Lane file: `docs/handoffs/fun-first.md`. Star ratings are not a target (Wim, 2026-12-19).

## Now (main v1.969, beta v2.079)

Main publishes in batches; **beta** (/beta/, `build.py --beta`) carries everything below. Direction: `docs/plan-of-attack.md`
(from "sometimes cool" to "consistently awesome"; the BUILD groove is the song's max moment), `docs/master-plan.md`,
`docs/music-guide.md`. Per-batch detail lives in the lane files and commit messages; older batches in the archive.

**Lanes in flight (each has a lane file: read its NEXT CHAT STARTS HERE first; full per-batch detail in the lane files and the 2026-12-20 archive)**
- **FIX BATCH** (2026-12-22, beta v2.061): the hands-on test-drive defects in one grouped publish — VERSE B tiles read the
  vLead/vAns flags the sequencer sounds; the A|B state line is readable (was painted in the background colour); a hook
  picked while playing lands before the pair deal / SONG tab / TO SONG; B focus marks its card and the tweak page follows
  a focus swap; the A CHANGED signature is built from saved state only; the ARP TOP refusal toasts at the control; dig
  fit words are capped by the weakest aspect; BACK leaves the dig pick page first; the sample-replacement claim waits for
  KEEP. Detail: the v2.061 commit + the FIX BATCH entry in `docs/todo/song-mode-todo.md`. The two unseeded-deal core
  flakes were pinned by the test-hardening batch (beta v2.060).
- **FIX BATCH 2** (2026-12-22, beta v2.062): the second test drive's defects — a ＋ NEW card is marked yours
  (X.made) and mineTidy no longer deletes it silently when its first notes were only played along; the first
  play-along key tap of a playing stretch now says via the Sergeant that the keys only sound. The drive's TOOLS
  and kept-sample findings did not reproduce in-tree (full path matrix in the commit + the todo entry). Detail:
  the v2.062 commit + the FIX BATCH 2 entry in `docs/todo/song-mode-todo.md`.
- **DIG OVERWRITE FIX** (2026-12-22, beta v2.063): a new dig no longer silently destroys the kept loop —
  digShow puts a settled kept loop aside in MY LOOPS first (full audio + recipe, loopLoad restores it) and the
  Sergeant line says so; auditions still being picked are fenced out (smpPicking). CORE 46/46, harness 149/149,
  scorecard +0.0 vs v2.062. Detail: the v2.063 commit + the DIG OVERWRITE entry in `docs/todo/song-mode-todo.md`.
- **FIX BATCH 3** (2026-12-22, beta v2.064): the third test drive's (italo run) defects — the four keypad writers'
  readout drops the beat.sub element that duplicated STEP as a second bar·step pair (one position now); LOOP TILE
  reads '↻ LOOPING' when on and the looping tile wears a ↻ badge (a CSS override was washing the 'on' gold out to
  a 10% tint); UNDO says 'Nothing to rewind.' when the popped snapshot is identical to the current state, and the
  gold-dot/double-tap reset line is standing text under the knob grid instead of a once-per-session toast; the
  backup progress toast is dismissed by completion, not only by its start timer; the ARP DESIGNER opens as one
  copy in the sheet on short phones (its ≤700px branch keyed on state only set during the first draw, so it drew
  in-page under the bottom bar, then forked a second copy) and its step squares say what they are, with dead steps
  toasting why. The drive's GROOVE/SONG-switch and KEY & TEMPO first-tap findings did not reproduce in-tree (real
  hit-tested clicks; likely the drive browser's tap pipeline); the drum GRID's tap-to-keypad jump is Wim's
  2026-12-20 pick — the grid now says so in a standing hint line. Six CORE tests fixbatch3_* (verified failing on
  the base build, passing here); CORE 52/52, harness 149/149, scorecard +0.0 vs v2.063. Detail: the v2.064 commit +
  the FIX BATCH 3 entry in `docs/todo/song-mode-todo.md`.
- **A/B PATTERNS** (2026-12-22, beta v2.065): Wim's evening redesign — B is a PATTERN, not a mode (design
  `~/workspace/dasco-b-pattern/DESIGN.md`; replaces the Stage 1–3 focus model of v2.054–v2.058). B is a full
  pattern object: `S.patB {born, aSig}` + a per-part slot on all seven players (`vLayer` = payload | 'ref');
  accompaniment is born as exact copies of A stored copy-on-write ('ref' until first edited on B's side; entering
  B materialises the refs; BACK TO A'S per part drops the slot to 'ref'). Progression/key/scale/tempo/pack are
  locked at song level — no pattern state carries them. The default birth is DERIVATION (`vlDerivePair`: the A
  hook's written events transformed — reflect/drop/neighbour/thin/answerback, arp hooks by mask rotation —
  candidates judged by the RECORD FIT pair score, hard fences peakB < peakA and similarity < 0.85, rub census as
  tiebreak, the answer re-derived from the new hook); DEAL NEW stays as the alternative birth. One-way: A changed
  after birth only raises a DERIVE AGAIN offer on the panel — the A-CHANGED banner is gone. The focus model is
  DELETED (S.vFocus, the A|B row, vlAChanged — grep: zero vFocus in src/js); B's pages are the ordinary layer
  pages bound by navigation from the song board's new PATTERNS panel, with a PATTERN B bar while B is open; the
  payload exchange stays as plumbing under one pattern context (PB_CTX/PB_LIVE). Old-model saves read forward
  (patB synthesised 'dealt'); no other migration (compatibility suspended). Six derivation specimens appended at
  the END of TODAY (pb-derive-*; derived vs dealt on the same fragment — Wim's ear decides). CORE 55/55, harness
  149/149, scorecard +0.0 vs v2.064. Detail: the v2.065 commit + the A/B PATTERNS entry in
  `docs/todo/song-mode-todo.md`.
- **PATTERN B FIXES** (2026-12-22, beta v2.066): B OFF / DEAL NEW / DERIVE are undoable from the song bar (`pbSnap` /
  `pbRestore`, entry `_patB` on songHist); B's replies show as toasts on the song board (`pbSay`; they went to the hidden walk
  bubble); the B bar and the PATTERNS panel are one row each; B has its own hand (`pbHands`) and its pick
  takes the fourth seat (v2.067, Wim), so the cards keep their size and never cover UNDO. No sound change. CORE test `abpattern_undo_and_short_phone_fit`.
- **SOUND DIALS ON HOOK AND ANSWER** (2026-12-23, beta v2.070, Wim): both have ATTACK, DECAY (the note's own envelope: pluck <-> ring;
  `EMOD` in mi-worklet.js, FM hooks via `DXVoice.shape`, page-played sounds via `decOn`) and PEAK (the hook's own ladder, `hkMod.rz`); strings
  got CHORUS and their ATTACK's left half reaches the melody notes. The old DECAY there was note length: now LENGTH, on PATTERN. WOW works on FM
  hooks, THICK turns the layer partner, a dial that can do nothing on a sound is hidden. At rest every hook and strings voice is
  sample-identical to v2.069. SAVE MY SOUND dropped (Wim). CORE test `hook_and_answer_sound_dials`. v2.071: bass and chords too (left = the
  channel closes, sub included via `M.subDec`; right = the engine rings, `bsDec` / `kyDec`; page-played pianos only close); LENGTH beside it on MAIN.
- **WHAT CAN GO** (2026-12-23, beta v2.078, Wim's yes on 1-5): drums PATTERN lost FILTER / PUNCH / ROOM (they are on MIX; KICK PITCH and KIT SOUND
  stay); the step strip has no arrows and no counter (5+ faces); the menu's second SAVE and SETTINGS' START OVER are gone; bass TOOLS has no
  second UNDO and three rows less. **Scale switch:** `scaleFitSlots` (46a-cards.js) swaps a slot chord that a tapped scale turns half-diminished or
  3+ notes outside for the in-key chord sharing the most notes, and remembers the old progression (harness `scale_switch_leaves_no_sour_chord`:
  547 of 3600 switches before, 0 now). MIX, KIT SOUND and the SONG screens fit from 640 to 844px (`nothing_lies_over_anything_on_his_phone`).
  v2.079: string styles, strums and chord rhythms open as groups + a short list (`groupSheet`, `STR_FAMS`, `STRUM_FAMS`, 46c-walk-screen.js; CORE test
  `long_lists_in_groups`). `STR_GROUPS` still weighs the deal (`strBaseW`): do not regroup it. Open: phrygian shows its own note in 39% of its cards.
- **WRITERS: ONE TOP, BARS, ARROWS** (2026-12-23, beta v2.074, Wim): every writer = one row (LOAD CARD / MY CARDS / WRITE / SOUND), picture, then ONE
  row (v2.075): ‹ BAR n STEP n › · n BARS (tap: 4, 2, 1) · ● PLAY IN, then the keys. The long readout is only `title` now (`kpSay`).
  Exceptions: arps (designer) and scale-note hook cards (`MINE_WS`, the old grid with its own ◀ ▶ and BARS). Sgt. Groove's row hides there unless he asks something. `O.rep` (1 / 2) = the short pattern: notes stay
  written out over 4 bars, `kpTile` copies after each edit, `KP_FULL` brings hidden bars back on 4; the full grid turns it into `O.bars` and back.
  STEP ▸ and the empty RESTs are gone. v2.076: the drum and perc writers end at the pads; EVERY, CLEAR STEP / LANE and MIRROR are in TOOLS, DELETE above the pads. v2.077: the readout is the 🔍 button (`K.zoom`): the picture
  shows one bar, `S.barLoop` loops it, a tap lands on the step, NEXT BAR replaces the length button; PLAY starts on that bar; an export ignores it.
  CORE test `writer_zoom_and_one_bar_loop`. CORE tests `writers_share_bars_and_arrows`, `writer_keys_all_visible`.
- **ROOM FOR THE NOTES** (2026-12-23, beta v2.072, Wim): the tweak page is head (🎲 ANOTHER, SOUND ▾) / tabs / roll / that tab's chips / knobs.
  MAIN = knobs only, every chip stands on PATTERN, LFO and BRASS (and the hook's WOW) on MIX; roll 46 -> 181px on the hook at 360x702. Gone from
  the screen: NEW NOTES (a face of the dice now, `anotherOne`), DOUBLED (cards still bring `S.leadDbl`), FLOURISH (MENU › FLOURISHES), OVER CHORDS
  (Wim: the auto pin replaced it; the card decides, bass and guitar keep their switch on the CHORDS / GUITAR cards; a new hook or answer card clears
  `S.follow`). LENGTH on MAIN for every pitched layer. CORE test `the_note_picture_has_room`. v2.073: the writers' bottom keys fit his phone again (`writer_keys_all_visible`).
- **ONE JOB PER PAGE** (2026-12-22, beta v2.068, Wim on his 360x702 phone): every pitched part's tweak page is MAIN = the sound
  (FILTER, DECAY, LEVEL always there), PATTERN = what it plays, MIX = effects (`TAB_MAIN` / `TAB_MIX`, 46d-tweak.js; reverses the audit's
  Phase 2 "pattern knobs on MAIN"); strings FILTER opens down to 250 Hz; compact rows up to 780px high,
  nothing cut off at 360x640 / 360x702 / 390x844; the strings' roll shows what really plays (`strRollHeard`: counter melody, DOUBLES HOOK);
  the LFO button sits in the chip row when a seat is free. TRIM VOCAL rebuilt (drag by travel, close-ups, nudge). CORE tests
  `tweak_pages_fit_a_short_phone`, `vocal_trim_moves_only_what_you_drag`.
  v2.069: DOUBLES HOOK over an arp or shadow hook silenced the strings; they play their own part now (`hookCanDouble`).
- **CALL, AIR, RESPONSE ON THE HOOK** (v2.068; `HOOKAIR_OLD`, 24-generators.js): CALL & ANSWER = call in bar 1, bar 2 empty, answer in
  bar 3, bar 4 empty; it did nothing on GROWN / generated hooks and HOOK EVERY 4 BARS silenced the answer, both fixed. Answer cards got
  ANSWER COMES (the five `TALK_SPACE` timings). TODAY `hookair-f169-live`, `hookair-f158-italo`. Next: Wim's ear.
- **STAYS / RIDES** (plan stage 4, Wim 2026-12-21; engine batch 1 on beta v2.034): the hook's six OVER CHORDS modes are two
  (`RIDES_OLD` = the six as before; strings and bass keep FOLLOW). STAYS = the default population's path (scored over the
  home chord, the hook pass lands strong misfits); RIDES = the chord-relative pitch. The role sets the start (ARP/STAB/CHOP
  and an arp/stab sound ride; RIFF stay cards and MELODY/LINE reshape cards now take the STAYS path); saved CHORD/SCALE ->
  RIDES, the rest -> STAYS. Scorecard: hook chord tone on beat 79.8 -> 83.1.
  TODAY `stays-riff-f156-french`, `stays-chop-f167-italo` (fresh batch f153..f176); every older item plays RIDES_OLD.
  The first-loop difference is fixed (v2.035): `start()` empties SOUNDING (a plan restarting its clock at 0 saw the last
  playback's notes as held) and `grooveApply` clears the band's running memory (`playMemClear`). **Editor batch on beta v2.038:** in a hook you wrote, the pattern STAYS (the old AUTO ⚓: typed pitch kept, a clash
  nudged) or ⇅ RIDES (every note moves with the chord; was: the home chord's pitch); one note does the other with the
  ⇅ RIDE / ⚓ STAY key (flag `v` = rides). Pitched keypads show the note name big, the degree small. The STAYS / ⇅ RIDES
  switch is the ALL key on the bass and hook keypads (v2.039; strings: TOOLS). Note length (v2.040; Wim: no editing on the
  note roll): the picture is view only (a tap on a note puts the cursor on it); NEW: 16TH/8TH/BEAT/2 BEATS/BAR sets the
  length of typed notes (the cursor moves that far), ⇥ LONGER steps the note under or just behind the cursor. ● PLAY IN
  is in the footer; while the groove plays and PLAY IN is off a key only SOUNDS (play along); recording overdubs loop
  after loop, ✋ HOLD TO ERASE wipes what the playhead passes; the ⇅ / ⚓ key is a SHIFT while recording (v2.041: held, the notes played do the other thing). CHORD LANES: faint lines at the chord notes per bar. Hook AUTO is saved now
  (`mineStore` dropped it). Open: bass and strings keep their stay-one-note key only (no per-note ride yet); the six
  OVER CHORDS modes and the pin retire after Wim's ear.
- **SOUND TEN** (`docs/handoffs/sound-ten.md`, Wim 2026-12-20): ten sound improvements queued for the roadmap, none built — kick sub, bass weight, punchier bass notes, guitar level, FM 2-5 kHz, strings up high, hook trumpet, narrower mids, depth, loudness calibration. Start with 1, 2, 5.
- **FUN FIRST** (`docs/handoffs/fun-first.md`, Wim 2026-12-20): **batch one (MUTATE) on beta v2.011** — the accidents
  dial on the pitched layers' PLAY page (`50n-mutate.js`, flag `MUTATE_OFF`), TODAY `mut-*` items ask the pick plus
  "did it spark an idea?". Next: Wim's ear, then batch two (SURPRISE ME, keep an accident as a card).
- **SCALE DEAL** (`docs/handoffs/scale-deal.md`, Wim 2026-12-20): stage 1 (the progression guard `PROGDIM_OLD`, won 3/3),
  stage 2 on beta v2.007: one weighted scale table per world (`SCALE_W`, 46a-cards.js; `SCALEW_OLD`) for the STYLE card,
  dealKeys and newLoop, and eight major-home progression cards dealt only in ionian / mixolydian (`MAJHOME_OFF`). TODAY
  `scalew-*` (two whole grooves, one seed), `majhome-f142-live`. Next: Wim's ear, then stage 3 (the lab's portability test).
- **CLEANUP** (`docs/handoffs/cleanup.md`, Wim 2026-12-20): note-identical code cleanup for faster iterating. Stage 1 on beta
  v1.999 (22 decided flags, their old paths and 29 rated TODAY items gone; 6 dead functions), 1b v2.000 (SPREAD_OLD, BASSPAT_OLD and
  the old bass library gone), stage 2 on v2.019 (the five *PASS_OLD restores + VOXCUT_OLD / DWELL_OLD / HPIANO_OLD folded, 12 TODAY
  items gone; the kpass kind stays — it is the passing chord, not the keys pass). Next: stage 3 (faster, steadier Chrome tests).
- **SOUND BANKS** (`docs/handoffs/sound-banks.md`, Wim 2026-12-20): one entry per sound, one bank per layer (up to 64 entry
  keys), engines as adapters, no percussion. **Stage 1 on beta v1.993:** the 75 hook sounds are entries (`44f-entries.js`
  `SND`; HOOK2 / LEAD_PARTNER / PERF_PROF ... are views), sound bit-identical. **Stage 2 v1.994:** `BANKS.hook` (8 x 8 by role) is the offered list. **Stage 3 v1.995:** strings, guitar, bass, keys as entries `'part/id'` with their banks; 41 tables are views. **Stage 4 v1.996:** the SOUND sheet shows the bank (groups + 8 slots). **Stage 5 v1.997:** LOAD BANK: TAL presets into the hook's BANK B (yours, never dealt). **Left:** stage 6 waits for the `juno-up-*` ratings.
- **JUNO** (`docs/handoffs/juno.md`): stage 1/1+ (the hook voice's Juno features: PWM, LFO `jl`, `jenv`, HPF, chorus, `dco`)
  and 2b (TAL reader `tools/juno/tal.mjs`, 11 hook sounds upgraded `<id>T`, entries with `cand: 1` in `44f-entries.js`, undealt) on beta; TODAY
  `juno-*`. Next: Wim's ear.
- **PHYSICAL BRASS** (v1.990): BRASS STAB on `PhysBrass` (mi-worklet.js), `BRPHYS_OLD` = the VA stab; TODAY `brphys-*`. Next: Wim's ear.
- **CHORDS BATCH 2** (`docs/handoffs/chords-batch2.md`): stages B (beds per world, bar anchor, density; `KONE_OFF` true by
  Wim's ear), C (the soft swell bed `KBEDSND`, off by default), C2 (HOUSE colours `HARM_HOUSE_OFF`, house progressions
  `PROGH_OFF`) and D (keys FX `50m-keys-fx.js`: AMP, ECHO, compression, phaser, bark, pedal, SPACE, rolled chords, velocity
  layers, stereo by register, release; each with its `K*_OFF`/`_OLD` flag) on beta; keys +4 dB shipped. Next: Wim's ear.
- **RECORD FIT** (`docs/handoffs/record-fit.md`): the judge in JS (`47e-record-fit.js`), the hook deal judged
  (`RFIT_HOOK_OFF`, `47g-rfit-hook.js`), REDEAL only on NEW CARDS (v1.970), and the other parts' redeals judged
  (`RFIT_REDEAL_OFF`, `47i-rfit-parts.js`, beta 2026-12-21; TODAY `rfredeal-*`). The bass joins the judged
  redeal only (2026-12-21, Wim: first deals untouched — its deal score is NaN elsewhere; the lane is lent
  inside the redeal by `RFIT_BASS_LANE`, `47-groove.js`). The wider bass-score repair stays declined. Next: Wim's ear.
- **ANSWER step** (`docs/handoffs/answer-step.md`): stages 1-5 on beta (talk map, fitter, the step, the seats, THE VOCAL HAS
  THE FLOOR `VOXFLOOR_OFF`). Next: Wim's ear; CALL & RESPONSE EDITOR queued in the master plan.
- **THE HOOK GENERATOR / SHAPE CARDS** (`docs/handoffs/hook-generator.md`): raw generated cards stay off the library; the
  shape filler (`47h-shapefill.js`, `SHAPEFILL_ON` off) not yet a win by ear.
- **SAMPLER** (`docs/handoffs/sampler.md`, Wim 2026-12-21): beta v2.022: ALIGN tab (hit report, nudge, AUTO-ALIGN, click, tap-to-snap) and CUES tab
  (A-H start points per record) on the SAMPLE IT screen; RESAMPLE rename. Waits for Wim's ear on real records; next: his picks from the lane file.
- **TAP THE HOOK** (`docs/handoffs/tap-hook.md`): **parked** (Wim 2026-12-19 afternoon: "leave it for now").
- **Closed or done:** MAIN PUBLISH v1.964 (`docs/archive/lanes/main-publish.md`); THE GLUE (bed, pushes, longer bass, lock pass:
  draws, on as shipped, flags kept); bass cards (rewrite kept v1.940); align-to-corpus A-G (C off, D strings lowered
  `STRLOW_OFF`); wrong-notes programme (every part on its resolution pass, `*PASS_OLD`). Guitar pass re-verified on
  v2.011 (2026-12-20): census ring-held 18 -> 0 over 200 grooves, action catalogue cuts-only (26/200 grooves), warm-page
  session same signature; MUTATE `mut` notes proven untouchable by the guitar pass (forced-case test, mutate.test.mjs).

**Test speed** (`docs/archive/lanes/test-speed.md`, Wim 2026-12-19): beta pushes run `sh tools/quickcheck.sh beta` (Node only) and
read GitHub's Chrome run with `sh tools/ci.sh`; batch small fixes. Open: replace fixed waits in Chrome tests with polls.

**Records through Dasco (2026-12-19, `docs/listening/records-through-dasco-2026-12-19.md`):** real records' notes on Dasco's
sounds and mix sound good; Dasco's own notes are picked out blind three of three. Wim: the give-away is **the hook and the parts
not locking together**. The ceiling is the notes, not the sound. Tool: `tools/records-test/render.py` (private corpus).

**Waiting for Wim's ear (TODAY queue, MENU › DEV › TODAY; `TODAY_NOW` in 48a-today-items.js):** the four SCALE DEAL stage 2
items (v2.007: `scalew-f145-live`, `scalew-f149-italo`, `scalew-f150-french`, `majhome-f142-live`). The v2.002 forty were rated 40/40 on 2026-12-20 (`docs/listening/today-2026-12-20-v2.002-chords-juno-brass.txt`)
and acted on in v2.004: wins stay or became defaults (VA POLY in tune strong; pad under the stabs `KBEDSND` now ON; DEEP DESCENT;
m7/maj7 house stabs; AMP; bark; phaser in tempo strong; SPACE both; rolled chords; piano velocity layers; JUNO PLUCK = the
106 pluck now; PHYSICAL BRASS x3; SCALE DEAL x3), losses switched off (the chords' echo `KECHO_OFF` true, lost strongly;
TWO-FIVE HOME and MIDNIGHT RUN no longer added to HOUSE), the TAL upgrades lost 7 of 11 to the originals (they stay `cand`,
undealt; Wim on WARM BRASS: "too much tremolo"; ITALO SQUARE: "in between would be good"), draws stay as shipped (softened
dominant, compression, pedal, spread wide, clav release, JUNO POLY/LEAD 106).

**Tools (fast testing, v1.949)**: `sh tools/quickcheck.sh` (harness, changed tests, core, Node scorecard vs origin/beta);
`scorecard.py ab 'FLAG=true'`; strings deal gate `node tools/lab/strdeal.mjs --n=50 | python3 tools/lab/fitgate.py`; deal lab
`node tools/lab/deal.mjs --n=200` + `scoreboard.py` / `recordfit.py score` / `rfit3.py`; `tools/lab/pick_fresh.py` picks TODAY
grooves; `tools/lab/notes.mjs saved:fN` = any groove's note roll. Fresh grooves left: f13, f58, f61, f64, f70 (LIVE),
f59, f62, f68 (ITALO), f54, f57, f60, f66 (FRENCH); append a batch (`fresh_grooves.mjs --seed0 --from`, `--pre=` deals with flags set).

**Known gaps (checked 2026-12-20 on beta v1.992):**
- The audio has its own dice (`ARND`, 00-core.js, since 2026-12-17): `parity.py` gives 23/24 grooves equal Node vs Chrome; the
  one gap is a single hook note one step apart (seed 8179, steps 67/68), not the shared-random problem.
- A re-applied saved groove rewrites perc/hook bars 5-8 once (`grooveApply`), so TODAY's cache keeps an item identical.
- **COPY STAYS A CARD (v1.998, Wim 2026-12-20 "B and fix"):** an unedited START FROM WHAT I HAVE copy carries `spec.ownCopy`
  (56-mine.js `copyEv` / `mineCopyUntouched`) and plays like the card: `ownHeld()` (00-core.js) lets the lock pass, phrase
  ends, eight bars, pushes, the bass pass, approaches and pedal bars keep working on it; the first edit drops the mark.
  Not for the strings (their copy is another representation; the passes made it worse). `COPYCARD_OLD` = as before.
  Test `copy_stays_a_card_until_edited`. `hunt_fix_editor_copy_identity` is still red on a residue: bass copies went from
  0 of 15 identical to 13 of 15; what is left is 1-4 notes on ONE-NOTE PUMP / a few cards at step-14 approaches next to
  pedal bars and phrase ends (62/126). Its card set also changes run to run (the boot key is random).
  Flaky, not reds: `no_strong_beat_clashes` (fresh random deals by design, about 1
  run in 2 locally), and on CI only `today_listening_sheet` and `editor_keypad_v2` (both pass 2/2 locally on v1.993).

## Who does what

Claude works the repo with Wim (Knipoog/Muse may also push). One owner per item; whoever ships updates this handoff and
the relevant `docs/todo/` list in the same push. The 2026-12-13/14 ownership notes: the 2026-12-20 archive.

## Working to-do lists

Per-layer to-do lists live in `docs/todo/` — one per layer (bass,
chords, drums, guitar, hook, mix, perc, strings, vocals) plus the song
mode list. Standing rule: **the relevant list gets updated after every
push** — mark what shipped, add what you found. These files mirror the
lists in Wim's workspace; whoever changes one side updates the other in
the same round of work.


## Parked or decided — do not re-propose or redo

- **Brute-force study** (combination hunting over thousands of deals):
  handed to Claude — see "Who does what" above. The complete package
  (scripts, method, the 160 completed deals, guardrails) lives in
  `tools/brute-force/`; a mandatory cross-check applies before resuming.
- **Harmony phase 2** (chords 19–21 + three cards): built, tests pass,
  but FAILED its RENDER 50 gate on purpose metrics and was never pushed.
  A per-world re-judgment is owed before any retry.
- **SOLO research**: report only, nothing built (roadmap phase 4).
- **Band Batch B**: SHIPPED v1.791 — see the in-flight entry above
  and `docs/band-batch-b.md` (its §1 is the band bible).
- **Ear-model dealer training** (letting ratings steer dealing):
  REJECTED by Wim. Do not build it.
- **Rating-API quick test** (Essentia features vs Wim's logged stars):
  designed, then deprioritised by Wim. Not in the queue.
- **Item-3 worst-groove floor** (deal-time clash proxy + bounded
  re-deals): fully built, then measured uncorrelated with rendered clash
  (Spearman 0.133) and NOT shipped; the code is preserved as a patch in
  the workspace. The rendered clash tail actually lives in chank×keys
  and chank×strings semitone adjacencies in a shared register — a
  voicing question, not a dealing one.
- Test cleanup (Claude): the nine tests that failed on v1.783 were checked.
  Seven pass again (six were out of date; `engine_conflicts2_fixed` also
  caught a real bug, the unseeded flourish transform pick, now fixed).
  `drum_weights_match_the_records` now checks today's drum share: Wim
  decided (2026-12-14) to leave it as is. `load_and_stutters_per_engine` is timing
  dependent on a 2-core cloud machine.
- **32 kHz LIGHT rate: DECIDED by Wim (2026-12-14)** — approved as the
  default behind the `light-32k` TODAY gate (see §2). Do not re-open
  as an audit question; the open part is only Wim's earbuds rating.
- **Drum-room trim in LIGHT: NOT decided.** Parked until Wim rules;
  do not fold it into another batch.
- **Market/phone-base research: closed by Wim (2026-12-14).** The
  engineering numbers live in `docs/phone-base.md`; do not commission
  further market cuts.


## Standing rules that are not in CLAUDE.md

- **The MIDI corpus is not a source for feel (Wim, 2026-12-13).** No
  timing, swing, grid-lock, velocity or ghost-note targets from the
  corpus: fan transcriptions are quantised and their velocities are flat,
  so they describe MIDI files, not records. Feel comes from Wim's ears.
- **Corpus hook numbers, unguessed (2026-12-19, `docs/corpus-hooks-unguessed-2026-12-19.md`).** Every track of the
  227 admitted files labelled from the MIDI evidence and reviewed file by file (vocal / instrumental hook / other,
  with confidence; labels private in Dascopriv/roles). Of 156 trusted records only 45 have an instrumental hook line;
  the old "lead" was mostly the sung melody. Real-hook bands per world: `tools/lab/bands_hook_real.json` (small n:
  directions). Use those, not the old guessed lead numbers; hook density still follows Wim's ears.

- **Library entries may be renumbered or removed (Wim, 2026-12-17: "Disregard compatibility with previous
  versions").** Saved grooves no longer have to keep playing as before; ONE note system, no old path kept for old
  saves. A/B flags for the listening test stay until Wim has judged.
- **The metric rule:** before trusting an engine improvement, define
  the real outcome first; validate any cheap proxy against full renders
  and ears before it may gate anything; if proxy and render disagree,
  the proxy loses. The item-3 floor above is the founding example.
- **Fix the actual patch or source**, never a compensating layer on top.
- **Bigger batches:** group related fixes into one push and verify once
  at the end. Wim strongly dislikes small pushes. Ask only about taste,
  consequential, or destructive choices.
- **Patterns stay 4 bars** (smartphone editing); variation lives inside
  the pattern or in playback flourishes.
- **The guitar is a disco chank track by purpose** — its dense muted
  chopping is the point; do not thin it. Chord stabs stay stabs: they
  must not disappear or turn into held notes when the guitar plays.


## Measurement infrastructure

Node lab and scorecard (`tools/lab/README.md`, CLAUDE.md "one ruler"), patch audit (`docs/patch-audit.md`,
`docs/patch-assessment.md`, `docs/engine-map.md`), the corpus (`docs/corpus-report.md`, private in Dascopriv).

## Not in this repo, on purpose

This repo is public. Strategy and commercial documents — the roadmap and
the monetisation game plan — live in Wim's private workspace, not here.
(Listening results and ratings are public since 2026-12-17: `docs/listening/`.) (The per-layer to-do lists
are NOT in this category: they live in `docs/todo/`.) If a document
seems missing, ask Wim rather than reconstructing it.

