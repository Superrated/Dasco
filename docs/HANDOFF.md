# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first. Keep it under ~15 KB: replace lines, never add a per-version
section — batch reports go in commit messages and `docs/todo/`. History: `docs/handoff-archive/`
(`HANDOFF-until-2026-12-15.md`, `HANDOFF-until-2026-12-17.md` = PRIORITY 1 notes + every "Now" up to v1.895,
`HANDOFF-until-2026-12-18.md` = every beta batch v1.897-v1.953 with its flags, numbers and Wim's ear,
`HANDOFF-until-2026-12-23.md` = this file before the 2026-12-23 trim (fix batches v2.061-64, the UI work per version), `HANDOFF-until-2026-12-20.md` = this file before the 2026-12-20 trim: the old Who does what, the TODAY gate history,
the measurement infrastructure notes, the v1.978-v1.983 TODAY lines).
Grep them, don't read them whole. Code state only here — no listening results or ratings in this repo.


**THE BAND MOVES (2026-12-24, `src/js/50s-band-moves.js`, `docs/listening/chat-2026-12-24-boring.txt`)**: a finished groove (VOCALS / SAMPLE / MIX steps, not DARK
HOUSE, not the loop export) builds over 8 bars: percussion + strings from bar 5, hook + chords filter opens, drum breath, bass out in bar 8 every second round. Wim, blind:
"a spot on". Switch in MENU > FLOURISHES (`dd_moves`), flag `GMOVE_OFF`. Same push: `hook4` sees FRESH / GROWN hooks (`spec.hookEv`), their second half never played
(`HOOK4_OLD`). Open from the same tests: lower register + a worn hook sound for FRENCH / LIVE (not ITALO), less busy ITALO deals (percussion, guitar, trill together).

**SHOWTIME + WILD (v2.148, 2026-12-24, `src/js/50r-showtime.js`)**: WILD (OFF / A BIT / CRAZY, CHORDS › PATTERN, pianos, electric pianos, clavinets, organs) is live, off until tapped. The band's
show moves at bar 8 (huge before a PEAK): the relay is ON (Wim, blind), so are harm (three voices) and hookrun (half as often), fall and small lost (`SHOW_OUT`); `S.showForce='harm'` plays one every time. Run levels
per strings sound: `SHOW_SND` (measured). Blind pairs go in the chat, one move at a time.

## Direction (Wim, 2026-12-20): FUN FIRST

**Dasco is a groovebox first: fun first, happy accidents, an idea generator.** This sits above "consistently awesome"
(`docs/master-plan.md`, top). Wim chose four things: (1) a MUTATE dial per layer (as dealt -> wild, landing back on the
chord at the bar line), (2) SURPRISE ME (one change somewhere in the band), (4) keep an accident as a card (MY CARDS),
(5) listening tests also ask "did it spark an idea?", not only "which side is more record-like". **No performance pads.**
Lane file: `docs/handoffs/fun-first.md`. Star ratings are not a target (Wim, 2026-12-19).

## Now (main v2.101; harmony and screen changes of 2026-12-23 afternoon: `docs/handoff-next-chat.md`)
- **PATTERN B is a full pattern (v2.186 to v2.188, 2026-12-25)**: `PATTERN A | B | SONG` in the header (`patGo`), tile setting `pat` (`pbTileOf`, `vlStamp`), its own loop (`src/js/49l-loop-b.js`), its own UNDO (`pbHist`), SAME AS A (`pbSame`, `pbSameAll`). Its own vocals: `src/js/49m-vocal-b.js` (opening B copies A's set, unchanged = one set again). Its own chords: `src/js/49n-chords-b.js` (`S.patB.ch`; checked note for note against the same chords as A's own, 35 songs). Shared on purpose: style, key, scale, tempo, swing.
- **SONG PACKS measured and refined (2026-12-25)**: whole songs note by note, with a singer. `PKRET_OLD` (band stays after the BREAK), `PKVERSE_OLD` (guitar waits half a VERSE, not in the live-band packs), `PKORD_OLD` (SUNSET walks up to its drop). Wim said go ahead without a listening test: not yet judged by his ear. LONGER LENGTHS measured the same day (210 songs): `PKLONG_OLD` / `longStory` (no verse inside a mix-in or mix-out, SUNSET's 48-bar verse broken by a late PEAK, mix-in at most 48 bars); only the order of blocks changed. Left on purpose: PHILLY's full verses, PLATEAU's late first peak, long DJ CUT outros.
- **DARK HOUSE (v2.122, `src/js/46l-night.js`, `docs/listening/chat-2026-12-23-space.txt`)**: HOUSE has a second character (`S.dark`), swapped by DARKER / BRIGHTER in the bubble on STYLE. Own cards (15 lines, 6 rolls, 8 hook ways, 12 arps, 15 progressions, append only; `spec.night`), 24 page-played sounds (`dark: 1` in the entries, voices in 46l and `46m-night-sounds.js`, deal lists `NIGHT_SNDS`; dealt nowhere else) and four song packs (`DARK_PACKS`: LATE ROOM, BLACKOUT, AFTER HOURS, FIRST LIGHT; `packsOn()`), played by `nightStep` past every pass that re-voices or decorates. Clean channels (`nightClean`). Guitar off by default in HOUSE. Recipe approved in chat tests 1-15; the 20 later sounds are judged (all stay, `NIGHT_W`), the second batch of cards and the packs not yet; idea left: vocal chop.
- **RADIO (v2.104, `src/js/49j-radio.js`)**: SAMPLE IT > RADIO: 9 styles, live stations from Radio Browser, GRAB = last 12-32 s through the dig machinery; station, time and song stay in `credit` (radio:1). Wim 2026-12-23: works on his phone and starts fast.
- PUNCH shapes the hits (`drPunch`, store `pun`; Wim picked it 2 of 2). GHOSTS goes up to 0.6 of a snare (`ghostVel`; Wim picked it blind). Drums layer done; next: chords (rate and review first; when the hook plays chords, the guitar gets single notes: f162 "horrible").
- **DRUM WAYS (v2.111, `24a-drum-ways.js`, `docs/drum-corpus-2026-12-23.md`)**: dealt drum cards (`spec.vary`) pick hats, kick pickups and claps by the counts of 223 records; 13 new beats; BUSY in steps; ROOM audible; no PATTERN tab and no grids on the drums. Wim picked the OLD hats three times of three (`docs/listening/chat-2026-12-23-drums.txt`): they are the home hats again on three cards in four (`HAT_HOME`, v2.116).
- **MOVE (v2.105, `src/js/49k-move-loop.js`)**: one page to move the loop in its recording (drag = whole beats, tap a hit = the ONE, BEAT/NUDGE/BPM/AUTO/CLICK), before KEEP and after it. Replaces FIX TIMING, the ALIGN tab and the ADJUST sheet. Needs the recording in memory: after closing the app only the loop is left, so no MOVE.

**WORK HAPPENS ON MAIN AGAIN (Wim, 2026-12-23: "push everything to main branch and continue working on main").** Main has everything of
beta v2.085 plus its own NEXT CHORD picker glow (`48-rolledit.js`), which beta never had. Beta stands at the same commit; use it only when
Wim asks to try something apart. Report: `docs/todo/main-publish-v2.086.md`.

**The working plan since 2026-12-24: `docs/ROADMAP.md`, two agents side by side (SOUND and SONG).** Direction: `docs/plan-of-attack.md`
(from "sometimes cool" to "consistently awesome"; the BUILD groove is the song's max moment), `docs/master-plan.md`,
`docs/music-guide.md`. Per-batch detail lives in the lane files and commit messages; older batches in the archive.

**New here? Read `docs/handoff-next-chat.md` first: how Wim works, what is next, the traps.**

**The screens now (beta v2.066-v2.079, Wim 2026-12-22/23; full detail per version: `docs/handoff-archive/HANDOFF-until-2026-12-23.md`)**
- **Tweak page** (46d-tweak.js): head (🎲 ANOTHER, SOUND ▾) / tabs / note picture / that tab's chips / knobs. MAIN = the sound, knobs only
  (`TAB_MAIN`); PATTERN = what it plays; MIX = effects, LFO, WOW (`TAB_MIX`). NEW NOTES is a face of the dice (`anotherOne`). Gone: DOUBLED (cards
  still bring `S.leadDbl`), OVER CHORDS (the card decides), SAVE MY SOUND. FLOURISHES is in the menu.
- **DECAY is an envelope, LENGTH is note length**, on bass, chords, hook, answer (`addDecay`, `EMOD` / `bsDec` / `kyDec` in mi-worklet.js, `decOn` for
  sounds the page plays, `M.subDec` for the sub; page-played pianos only get shorter). At rest every voice is sample-identical.
- **Writers** (56b-keypad.js): one top row, picture, then ‹ · 🔍 BAR/STEP · › · n BARS · ● PLAY IN (`kpNavRow`), then the keys. `O.rep` 1 / 2 = short
  pattern, notes stay written out over 4 bars (`kpTile`, `KP_FULL`); 🔍 = `K.zoom` + `S.barLoop` (an export ignores it). Drums end at the pads,
  extras in TOOLS. Exceptions: the arp designer and scale-note hook cards (`MINE_WS`, old grid).
- **Long lists in groups** (`groupSheet`, `STR_FAMS`, `STRUM_FAMS`, 46c-walk-screen.js). `STR_GROUPS` also weighs the deal (`strBaseW`): leave it.
- **Scale tapped after the chords**: `scaleFitSlots` (46a-cards.js) swaps a chord that turns sour and remembers the old progression.
- **A/B PATTERNS** (v2.065-67): B is a pattern object (`S.patB`, `vLayer` = payload | 'ref'), born by `vlDerivePair`; undoable (`pbSnap`), own hand
  (`pbHands`). TODAY `pb-derive-*`. Detail: `docs/todo/song-mode-todo.md`.
- **CALL, AIR, RESPONSE** (v2.068, `HOOKAIR_OLD`): call in bar 1, answer in bar 3, air between. TODAY `hookair-f169-live`, `hookair-f158-italo`.
- CORE tests guarding this: `the_note_picture_has_room`, `writers_share_bars_and_arrows`, `writer_keys_all_visible`, `writer_zoom_and_one_bar_loop`,
  `drum_writer_extras_live_in_tools`, `long_lists_in_groups`, `nothing_lies_over_anything_on_his_phone`, `bass_and_chords_have_a_real_decay`,
  `hook_and_answer_sound_dials`; harness `scale_switch_leaves_no_sour_chord`. Look yourself: `tools/ui-walk/`.

- **v2.141-142 (Wim, 2026-12-24 05:41, answers to the night assessment)**: MP3 320 (`58d-mp3.js`, `vendor/lame`), EDIT TILE's QUICK page (`tileQuick`), BRIDGE tile (`brgSlots`,
  tile setting `chd`, by hand only), names under all steps, words on song tiles (`tileWho`), `HOUSE_GTR` 1 in 4, PLAITS DISCO snare. **Waits for his ear, one at a time in the chat:** pattern B by itself in the verses
  (same rhythm, a third lower; only when B is not busier than A), (BASS CHARACTER lost its blind test 2026-12-24: stays off). Automatic balance: tested with a singer 2026-12-24, lost, not built.

**Lanes in flight (each has a lane file: read its NEXT CHAT STARTS HERE first)**
- **STAYS / RIDES** (v2.034-41, `RIDES_OLD`): a hook keeps its tune over the chords (STAYS) or moves with them (RIDES); the card's role picks, in the
  writer the ALL key flips it and OTHER WAY does one note. TODAY `stays-riff-f156-french`, `stays-chop-f167-italo`. After Wim's ear: the six old modes
  go. Bass and strings have no per-note ride yet.
- **SOUND TEN** (`docs/handoffs/sound-ten.md`): 5 FM edge won Wim's ear 2026-12-23, permanent. 1 kick sub and 2 bass weight are ON since 2026-12-23 late evening (Wim: "Fix all"), see docs/mix-corpus-2026-12-18.md, last section.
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
- **SAMPLER** (`docs/handoffs/sampler.md`, Wim 2026-12-21): beta v2.022: ALIGN page, behind ⋯ (hit report, nudge, AUTO-ALIGN, click, tap-to-snap) and CUES tab
  (A-H start points per record) on the SAMPLE IT screen; RESAMPLE rename. Waits for Wim's ear on real records; next: his picks from the lane file.
- **TAP THE HOOK** (`docs/handoffs/tap-hook.md`): **parked** (Wim 2026-12-19 afternoon: "leave it for now").
- **Closed or done:** MAIN PUBLISH v1.964 (`docs/handoffs/main-publish.md`), THE GLUE, bass cards, align-to-corpus A-G, the wrong-notes programme
  (every part on its resolution pass, `*PASS_OLD`).

**Test speed** (`docs/handoffs/test-speed.md`, Wim 2026-12-19): beta pushes run `sh tools/quickcheck.sh beta` (Node only) and
read GitHub's Chrome run with `sh tools/ci.sh`; batch small fixes. Open: replace fixed waits in Chrome tests with polls.

**Records through Dasco (2026-12-19, `docs/listening/records-through-dasco-2026-12-19.md`):** real records' notes on Dasco's
sounds and mix sound good; Dasco's own notes are picked out blind three of three. Wim: the give-away is **the hook and the parts
not locking together**. The ceiling is the notes, not the sound. Tool: `tools/records-test/render.py` (private corpus).

**Waiting for Wim's ear** (`TODAY_NOW` in 48a-today-items.js): two items, the home anchor again (`anckey-f139-live`, `anckey-f123-french`); in ITALO he
slightly preferred the tune hanging on chord 1 (2026-12-24). If these agree: `S.ancV = 0` for new grooves (46e newLoop, 10-state). His 27 picks of 2026-12-24
are in `docs/listening/today-2026-12-24-v2.141-dark-sounds.txt`, all SAME or slight; applied: dark deal weights (`NIGHT_W`), TOUCH off, CHOP stays
(`RIDE_ROLES`), rocking last chord 1 in 4 in LIVE. Open question to him: all five dark basses came out SAME (too alike?). SURPRISE ME waits for his go.

**Tools (fast testing, v1.949)**: `sh tools/quickcheck.sh` (harness, changed tests, core, Node scorecard vs origin/beta);
`scorecard.py ab 'FLAG=true'`; strings deal gate `node tools/lab/strdeal.mjs --n=50 | python3 tools/lab/fitgate.py`; deal lab
`node tools/lab/deal.mjs --n=200` + `scoreboard.py` / `recordfit.py score` / `rfit3.py`; `tools/lab/pick_fresh.py` picks TODAY
grooves; `tools/lab/notes.mjs saved:fN` = any groove's note roll. Fresh grooves left: f13, f58, f61, f64, f70 (LIVE),
f59, f62, f68 (ITALO), f54, f57, f60, f66 (FRENCH); append a batch (`fresh_grooves.mjs --seed0 --from`, `--pre=` deals with flags set).

**Known gaps (checked 2026-12-20 on beta v1.992):**
- The audio has its own dice (`ARND`, 00-core.js, since 2026-12-17): `parity.py` gives 23/24 grooves equal Node vs Chrome; the
  one gap is a single hook note one step apart (seed 8179, steps 67/68), not the shared-random problem.
- A re-applied saved groove rewrites perc/hook bars 5-8 once (`grooveApply`), so TODAY's cache keeps an item identical.
- **COPY STAYS A CARD (v1.998):** an unedited copy of a card plays like the card (`spec.ownCopy`, `ownHeld()`; not the strings; `COPYCARD_OLD`).
  `hunt_fix_editor_copy_identity` is still red on 1-4 notes of a few bass cards at step-14 approaches.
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

