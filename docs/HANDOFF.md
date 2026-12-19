# Disco Dasco — handoff: where the app is NOW

Short on purpose: every session reads this first. Keep it under ~15 KB: replace lines, never add a per-version
section — batch reports go in commit messages and `docs/todo/`. History: `docs/handoff-archive/`
(`HANDOFF-until-2026-12-15.md`, `HANDOFF-until-2026-12-17.md` = PRIORITY 1 notes + every "Now" up to v1.895).
Grep them, don't read them whole. Code state only here — no listening results or ratings in this repo.

## Now (main v1.897 · beta v1.952)

**Lane RECORD FIT (2026-12-18, evening; Wim chose all four stages):** `tools/lab/recordfit.py` (v2: 74%) scores how record-like each layer sits with its band (diagnostic, not a gate). **Beta v1.951: stage 2 built**, three A/B items on by default: KEYS UP (`KEYSUP_OFF`: keys above C4, out of the guitar's octave), STRING VOICINGS (`STRVOX_OFF`, 50i2-strvox.js: chord tones under long line notes), HOOK OCTAVES (`HOOKOCT_OFF`: an undoubled hook plays in octaves, audio only). TODAY group RECORD FIT, six items (fresh f10 f17 f28 f26 f14 f24; f25..f32 appended). **Next: stage 3 (dealer rules). Lane file `docs/handoffs/record-fit.md`, section NEXT CHAT STARTS HERE.**

**Beta v1.948 (2026-12-18, evening): MIX VOICED TO THE ANALYZER CORPUS** (`docs/mix-corpus-2026-12-18.md`). The 20 frozen grooves
rendered and measured against the Song Analyzer's 28 records: kick sub owned the low end, the bass's octave and 120-250 thin, low mids
thick, top bright, mids wide; the bass's compressor ate bass lifts. `MIXC` offsets in 40-audio.js (bass level now after its compressor,
kick 55 Hz shelf, master shelves/peaks, side cut, loudness-matched), A/B flag `MIXC_OLD` / `mixcSet`, TODAY `mixc-live`, `mixc-italo`,
`mixc-french` (fresh grooves f1, f11, f21) at the end of the queue. Tools: `tools/mix-corpus/`.
**Beta v1.954 (2026-12-19): the seats' open issues fixed.** No strings echo (`synAnswer`) under a seat card: it played on the
seat's sound as extra stabs between its answers (seats' inside 0.0-0.5 %, hand-overs 4.7-6.0). ORGAN STABS in the house 3-3-2
figure (two or three a gap, was often one).

**Beta v1.953 (2026-12-19): THE SEATS II: ORGAN STABS, GUITAR LICK, SYNTH ARP**, beside BRASS STABS; every seat can be dealt in
all four styles (Wim), each style's home seat first (`ANS_WORLD`: FRENCH organ, LIVE / BOOGIE brass and guitar, ITALO arp).
`strSeat` (24-generators.js): organ = short chord stabs on offbeat 8ths; lick = a single-note 16th lick on chord tones (`bt`,
from E4); arp = the chord in 16ths up and back; bars 5-8 come home. Sounds on the strings' voices (`porgstab`, `pgtrlick`,
`parpsyn`, mi-worklet.js). A seat card plays no strings flourish (`flRuns`; brass inside 2.2 -> 0.6 %) and its licks / arps skip
the lane octave move. `SEATS_OFF` = not dealt. Lab: every seat rub 0.0 %, inside 0.0-0.9 %, hand-overs 5-7. TODAY:
`seat-keys-f27-french`, `seat-lick-f4-live`, `seat-arp-f31-live`.

**Beta v1.952 (2026-12-18, night): THE SEATS, stage 4 of the ANSWER lane: BRASS STABS.** A new answer card: short, close,
harmonised horn stabs in some of the hook's gaps, a 16th ahead of the beat, one or two a gap, the last stab of the eight bars falls
(`strBrass`, 24-generators.js). Its own sound BRASS STAB (`pbrstab`, mi-worklet.js) on the strings' voices: the strings are silent
while it answers, so it swaps rather than adds a voice (Wim: "if they don't play at the same time they don't need a new voice").
Dealt in LIVE / BOOGIE / ITALO (`ANS_WORLD`), not COSMIC / FRENCH; a seat keeps its sound in the deal. `BRASS_SEAT_OFF` = not dealt.
Lab: BRASS STABS 42 cards, rub 0.0 %, inside 2.2 % (the hook's bar-8 phrase end fills its last gap), hand-overs 6.8. TODAY: `seat-brass-f25-live`,
`seat-brass-f32-italo`. Flaky, not this lane: `written_over_and_progfit` (unseeded deals); failing on beta before: `warmer_values_are_the_defaults` too.

**Beta v1.950 (2026-12-18, night): THE ANSWER STEP, stage 3 (lane file `docs/handoffs/answer-step.md`).** The strings step is called
ANSWER. Its deal: the best library card first, then three WAYS OF RESPONDING made from the hook, the world's first ways most often
(`ANS_WORLD`, `ansWaysPick` in 24b-talk.js): new HOLDS, THEN ANSWERS / SHADOWS THE HOOK / TRADES, THEN JOINS beside ANSWERS, RUNS BACK,
STABS. Not every gap is answered (`ansGapsPick`: a share per world, one answer per two bars at most, the last gap always). Bars 5-8 of an
answer card are its own second version (`makeB`, played in the groove by `ansHalfB`): bars 1-4 end open on the fifth, bars 5-8 come home
turned the other way. `ANSWER_OLD` = the strings step as before. Lab 200 x 4: inside 1.4 -> 1.0 %, rub 1.8 -> 1.3 %, hand-overs 4.3 -> 4.4,
cards with a fault 16.9 -> 13.6 %. Scorecard (20 frozen) unchanged: no frozen groove regenerates its strings. TODAY group THE ANSWER STEP:
`answay-hold-f22-live`, `answay-shadow-f23-italo`, `answay-stabs-f18-french`, `answay-trade-f7-live`, `ansstep-f15-french`.
Tests: `tools/harness/tests/answer-step.test.mjs`. Failing on beta before this change as well (not this lane): `honesty_batch`,
`magic_button_varies_written_notes`, `chank_chord_guard_moves_only_unspelled_neighbours`, `hunt_fix_editor_copy_identity`.

**Beta v1.947 (2026-12-18, evening): FILTER MOVES THE LADDER (Wim: "Yes that seems like the way to go").** On a hook sound that
plays through the worklet ladder, the TWEAK FILTER knob now moves the ladder's own cutoff (`fladOn`/`fladMul`/`lpfChan`/`hkCutPost`
in 43-mi.js: knob ratio to its home, x0.2..x4, times the section's `S.hkOpen`), so resonance and the filter envelope ride along; the
channel low-pass follows gently (ratio^0.35). DX, clav and house piano hooks keep the channel filter only. `FLAD_OLD` = as before.
TODAY: `snd-flad-dark` (f6, knob at 0.35x), `snd-flad-open` (f3, 2.5x). Guard: `flad_filter_moves_the_ladder`.

**Beta v1.946 (2026-12-18): THE FITTER, the ANSWER step's stage 2 (lane file `docs/handoffs/answer-step.md`).** Every strings card
plays around the hook: an entry never starts inside a sounding hook note (`ansFit` in patFor, 24b-talk.js), the TRILL holds under the
hook, a held tone a semitone or a tone from a held hook note moves to a chord tone (`ansFitClash` in the strings pass). `ANSFIT_OFF`
= as before. Lab: inside 2.2 -> 1.4 %, rub 3.4 -> 1.8 %, hand-overs unchanged; scorecard strings clash -0.6, hook clash -0.6, strings
chord tone on the beat -2.0. TODAY (fresh grooves): `ansfit-f20-italo`, `ansfit-f9-french`, `ansfit-f16-live` (listen on v1.949+: strChordMoves fix).
**Beta v1.949: faster testing:** queue tests read `TODAY_NOW`; `scorecard.py ab` / `vs` in Node (~6 s, quickcheck runs `vs`); `tools/lab/pick_fresh.py` picks TODAY grooves; lab `--n=50` while building.

**Beta v1.945 (2026-12-18, evening): SOUND QUALITY, three engine changes (Wim: "quick ways to upgrade the sound quality").**
HOOK FILTER 2 (`mi-worklet.js` `Ladder2`, `HKZDF_OLD`): the hook's 24 dB ladder rebuilt zero-delay (TPT), 2x oversampled, same
knobs and resonance make-up. HOOK WANDER (`HK_WALK`, `HKWALK_OLD`): a slow random walk of pitch (d*5 cents rms) and cutoff
(d*8 %) on held hook notes, scaled by the patch's drift. DIRT OVERSAMPLED (`ovsMode`/`ovsSync`, `OVS_OLD`): the bass bite and
master tape drives at 2x on RICH. All three on by default on beta; TODAY group SOUND QUALITY: `snd-hkzdf-melody`,
`snd-hkzdf-italo`, `snd-hkwalk`, `snd-ovs`. Notes untouched. Headless numbers (`tools/hook-params/perf-snd.mjs`, `perf-snd.txt`,
`perf-snd-alias.txt`): hook voice work +12 % (filter) and +6 % more (wander); the two 2x shapers ~9 ms per audio second in
Chrome on the build box; hook levels within 0.6 dB, a touch brighter, fold-back only slightly lower (it was small).

**Beta v1.942 (2026-12-18): STRINGS LOWER (Wim: "lower the string register").** The strings spread is back on with the guards
stage D lacked: a high card's lines and held notes go one octave down at most (`strLift` caps CARD ROOM + spread), only when
its lowest note stays at or above C4, the lane lifts stay, chords keep their octave (`voiceOctChord`). `STRLOW_OFF` = as before.
Strings middle LIVE +1.12 -> +0.53, ITALO +1.34 -> +0.48. **Decided by Wim without rating ("I know it will be good"): shipped on, the three `strlow-*` items parked.** His other string notes (SOFT HIGH STRINGS too quiet, GLASS too upfront): leave for now. `docs/listening/strings-lower-2026-12-18.md`.

**Beta v1.941 (2026-12-18, evening): ONE AND ONE and FOUR AND FOUR,** the two spacings from the timing research (lane file
`docs/handoffs/answer-step.md`): `one` = the answer a beat after the call ends (bars 1+2, 3+4), `eight` = hook bars 1-4, answer
bars 5-8 (`talkAnsBar`, by the running bar count). TODAY only, not dealt: `wide-one-r7`, `wide-eight-r5` (after the three `wide-*`).
Wim's ear on the first three (v1.939 sheet): A BAR APART and TWO AND TWO the same as dealt, THE LAST BAR a slight win.
His ear on these two (`docs/listening/today-2026-12-18-v1.941-spacings-strings.txt`): ONE AND ONE and FOUR AND FOUR both slight wins.
**Fresh grooves (v1.944, Wim: "I really cant hear them anymore"): f1..f24 (`48e-fresh-grooves.js`, LIVE / ITALO / FRENCH) are the
listening set for every new TODAY item; the worn r/g/w grooves are retired from new items (CLAUDE.md, guard `today_fresh`).**
Open for the strings lane: `today_listening_sheet` failed from v1.942 to v1.943; it passes on v1.950.
**ANSWER lane: stages 3 and 4 (brass) are on beta v1.950 / v1.952 (see the top); next: the other seats, then the vocal. Handover: `docs/handoffs/answer-step.md`.**

**Beta v1.940 (2026-12-18): bass decisions from Wim's ear** (`docs/listening/today-2026-12-18-v1.939-bass-cards-air.txt`, the whole
v1.939 sheet, all 34 rated, including the ANSWER-lane and STRING SOUND items). The bass line rewrite stays (5 slight wins, 2 draws).
The pins are off (`BASSPIN_OFF` true: lost strongly). ITALO AIR now applies only to a pulse note that moves to another note (the
octave pump got fuller, the root pump stays clipped: strong). The bass items are parked. String notes from the sheet: "lower
register" (HIGH VIOLINS, CELESTA), SOFT HIGH STRINGS too quiet, GLASS too upfront.

**Beta v1.939 (2026-12-18): ITALO AIR (Wim: "fix ITALO air", while the bass cards wait for his ear).** In ITALO a dealt 8th-pulse
bass note (a 16th, the next note one 8th later) holds a dotted 16th (`BASS_AIR_LEN` 1.5, GEN.bass; `BASSAIR_OFF` = as before).
Same notes. ITALO bs_rest +0.71 -> +0.15 (39.8% -> ~28%, records 25%), bs_len -0.06 -> +0.18; scorecard (frozen grooves forced
to ITALO, bass rebuilt both sides): clash +0.1 (noise). TODAY: `bassair-octave-italo`, `bassair-one-italo`. Every world rests
~40% vs records 20-30% (HOUSE worst, +1.1): not touched, ITALO only. Lane file `docs/handoffs/bass-cards.md`.

**Beta v1.938 (2026-12-18, evening): CALL, AIR, RESPONSE and the STRING SOUND session.** Wim rated v1.936 (`docs/listening/today-2026-12-18-v1.936-one-answer.txt`):
the answer phrase card the same as the dealt card ("too busy"), the echo fix a draw, and "the timing of call and response should be wider: the call, a bar
nothing, then the response in bar 3 for example. But do add a few options depending". Built: an answer card may carry a SPACING (`spec.space`, `TALK_SPACE`
in `24b-talk.js`: `bar` = call bar 1, air, answer bar 3, air; `two` = two and two; `last` = the answer takes bar 4). The hook plays only its call bars
(`TALK_REST`, read by `leadNote`; `talkHookBar` in the pocket map and the yield), the strings echo the call bar's own notes, at most four a bar
(`strFromHook(kind, r, space)`); the dealer picks the spacing by the hook's first phrase (`talkSpacePick`; `WIDE_OLD` = none). TODAY: `wide-bar-r1`,
`wide-two-italo`, `wide-last-r22`, and 15 `strsnd-*` items (every strings sound against SOLINA or PIZZICATO, kind `strsnd`). The queue: the five rated CALL AND RESPONSE /
ONE ANSWER items (the sheet opens past them), the nine bass items, then these 18: 32 in six batches. Lane file: `docs/handoffs/answer-step.md`.

**Beta v1.937 (2026-12-18): THE BASS CARD REWRITE (Wim: fix all four leans, look at pinned notes for pedal bass).**
`BASS_LIB2` (data/patterns.json, same indexes + ITALO OCTAVES 10-11), `bassPatSet` / `BASSPAT_OLD` swaps lines, decks, world
vote and the LIVE pedal rule together; `BASSPIN_OFF` = the pins (`k` flag, a safe pin) off. Chic/funk octaves -> 5ths/7ths
below, 3rds, passing notes (cells kept); octave/one-note pumps -> 8th pulses; 11 kick-avoiding lines get a downbeat root;
beat-one weighting outside HOUSE (`BASS_ONE_W`); no automatic pedal bar in LIVE. LIVE octave moves 9.6 -> 5.7%, beat one
71 -> 96%, root 60 -> 55%; ITALO 6.7 -> 7.7 starts a bar, length 1.7 -> 1.4. TODAY: nine `basscards-*` / `basspin-*` items.
Lane file `docs/handoffs/bass-cards.md`, results `docs/listening/bass-cards-rewrite-2026-12-18.md`.

**Beta v1.936 (2026-12-18, evening): the ANSWER step lane, stage 1 (lane file `docs/handoffs/answer-step.md`, start there).** Wim's design:
the hook cards stay as they are, the strings step becomes the ANSWER step (one responder: strings, brass stabs, piano stabs ...), and one
rule decides who speaks: the newest lead has the floor, everyone before it moves into its gaps or holds. Built: THE TALK MAP
(`24b-talk.js`: `talkOcc`, `talkMap`, `talkWritten`; `hookOcc` reads it, note-identical) and its first user: the live echo (`synAnswer`)
stays out of a gap the strings card answers (`ECHO_STACK_OLD`). Under ANSWERS THE HOOK every echo landed on a written answer phrase, so the
three `callresp-*` items were playing two answers at once; they now play one. TODAY: `echo-stack-r1`, `echo-stack-italo` (queue of 5).
Tests: `tools/harness/tests/talk-map.test.mjs`. **Next: stage 2, the fitter every answer card passes** (the bass card lane runs beside it).

**Direction set 2026-12-17 (Wim + Claude): `docs/plan-of-attack.md`** — the plan from "sometimes cool" to
"consistently awesome", resting on the MIDI diagnosis (`docs/diagnosis-2026-12-17.md`), the premise review
(`docs/premise-faults.md`), the music guide (`docs/music-guide.md`) and `docs/master-plan.md`. Wim's decisions:
- The BUILD groove is the song's **max moment**: every layer plays; song mode subtracts.
- **(Superseded 2026-12-17 evening, Wim: a new note language is not needed, see `docs/handoff-next-chat.md`; the hook PATTERNS get rewritten in today's format.)** Hooks become scale melodies (steps of the key, landing notes on strong beats fit the chord, passing notes
  stay), in the card data, with one shared landing rule in code; **hook keypad counts from the key** (bass keypad
  keeps counting from the chord). The pin stays for pedal notes.
- **Hooks from the bassline expand** in four types (answer, shared cell, counter-line, unison stab): the bass's
  rhythm and space, never its pitches.
- **Park the weakest hook cards** after the portability test (every card × every scale × the dealer's progressions).
- **Chord qualities**: prepare an A/B (today's 7th+9th chords vs triad/sus/add9 where a chord isn't pulling home).
- **CREEP lift: parked** — the strings migration leaves it as it plays.
- **Beta channel**: branch `beta` builds to /beta/ (`build.py --beta`: own phone storage, β tag). Lanes may push
  experiments there freely; main still publishes in batches.
- **Ratings and listening findings are public**: `docs/listening/` (reverses the earlier workspace-only rule).
- Groove lab: `tools/lab/` (deal + measure 1,000 grooves in Node, deterministic per seed).


**Beta v1.935 (2026-12-18): the master plan's two queued ideas, built (Wim's answers: keep the pick as the 4th card, flag
on a bass change, strings play the response, it replaces ANSWERS).** REDEAL ON RETURN (`47d-redeal.js`, `REDEAL_OFF`,
`REACH_ALL` in `reached()`): back on a picked layer whose band changed since its deal, 3 new cards scored against every
picked layer + your pick as the 4th (a MINE pick: 4 new); drums keep four drummers; a changed bass dots chords, guitar,
hook, strings (`S.walk.stale`, `#wsteps .stale`). No TODAY item: it changes what is offered, not a groove's sound.
CALL AND RESPONSE (`strFromHook('answer')`, `ANSWERS_OLD`): the strings answer each hook phrase in its gap with a phrase
(the call's rhythm, contour turned over or echoed, open on the 5th mid-loop, home on the root at the end), dealt in the
4th hook-made slot beside the run. TODAY: `callresp-french-r1`, `callresp-italo`, `callresp-cosmic-r22` (the six v1.932
items parked). Tests: `tools/harness/tests/{redeal,call-response}.test.mjs`. (The bass card rewrite followed in v1.937, above.)
Pre-existing failures on unchanged beta v1.933: `magic_button_varies_written_notes`, `arranger_articulation_marks`,
`hunt_fix_editor_copy_identity`.

**Align-to-corpus programme (2026-12-18, plan: `docs/align-to-corpus-plan.md`): stage 0 done** (scoreboard per world, per-world
bands, placement measures; baseline in `docs/listening/scoreboard-2026-12-18-baseline.md`). `sh tools/lab/board.sh` is the gate for
every later stage (needs the private corpus repo's `sections8.json`). **Stage A (phrase ends: one owner) is on beta v1.921**
(`50a-phrase-own.js`, `PHRASE_OWN_OLD`; the groove only, the song's sections unchanged; results and what it cost in
`docs/listening/scoreboard-2026-12-18-stage-a.md`). Wim's ear (blind, 2026-12-18): a draw, 2 slight wins each way and 2 the same;
one owner stays on, the soft snare pickup stays (`PICKUP_OLD`). Export: `docs/listening/today-2026-12-18-v1.922-phrase-ends.txt`. **Next: stage B** (Wim, 2026-12-18:
B before C). **Stage B (eight bars instead of four plus four) is on beta v1.925** (`50a2-eight-bars.js`, `EIGHT_OLD`, `EB_HOOK`:
bass, chords and guitar change a start in two of bars 2, 3, 6, 7, the hook one note in bar 6 or 7; results and what is not met in
`docs/listening/scoreboard-2026-12-18-stage-b.md`). Wim's ear (blind, `docs/listening/today-2026-12-18-v1.925-eight-bars.txt`): a draw, 1 for, 1 against (`r7`), 3 the same; it stays on. **Stage C (where in the
bar the chord parts play) is on beta v1.926** (`22-pattern-libraries.js`, `CARDC_OLD`: keys and guitar rhythms that state the beat,
`KEYS_BEAT` at indexes 4000 + i; `docs/listening/scoreboard-2026-12-18-stage-c.md`). **Switched OFF in v1.929 by Wim's ear** (own rhythm 4 of 5; `CARDC_OLD` true by default).
**Stage D (the part spread: registers) is on beta v1.928** (`00b-spread.js`: ONE settings table `SPREAD`, `SPREAD_OLD` reverts,
`SPREAD_ONLY` = one part; keys wider with a moving top note, strings an octave down where a card sits high in its groove, the bass's
key note F1-E2; HOUSE not steered; `docs/listening/scoreboard-2026-12-18-stage-d.md`). Wim's ear (blind, `docs/listening/today-2026-12-18-v1.928-part-spread.txt`): the lower bass wins
strongly, the chords the same, the strings rejected ("just noise" two octaves down). **v1.929: bass and chords on, strings OFF
(`SPREAD.hstr.on: false`)**; the STAY FIX (`STAY_OLD`) won slightly and stays; SOFT HORNS (swells) and VELVET STAB (louder) ship
(`THICK_WON`), RIDE STAB as shipped. The 15 rated items are parked (v1.930). **v1.934: THE DENSE CHANK COUNTS (`CHANK_OLD`; Wim: "I do like the dense chank"): the scratch cards' penalty is gone and they get the ring cards' bonus, 17 -> 37 of 200 deals.** **v1.933: Wim's ear on v1.932 (blind, `docs/listening/today-2026-12-18-v1.932-hook-step-guitar.txt`): stage F's arp won 3 of 3 (slight), stays on; the three new guitar rhythms the same as the grooves' own, so they are dealt (`GTRNEW_ON` on). The six items stay on the sheet until the next batch parks them.** **Stage G, re-scoped to the guitar, is on beta v1.932** (`GTRVAR_OLD`: the guitar's cards take turns in the deal, top five 45% -> 28%; `GTRNEW_ON`, off: three candidate rhythms GTR_LIB 33-35, dealt only after Wim's ear; `docs/listening/scoreboard-2026-12-18-stage-g.md`; TODAY = three `hookstep-arp-*` + three `gtrnew-*`, BIG MIC parked; the align-to-corpus plan ends here, next = the master plan's next phase). **Stage F (the hook moves by step) is on beta v1.931** (`HOOKSTEP_OLD`, weights `HOOKSTEP` in 00-core.js: grown arp on neighbouring chord notes, grown line leaps only on its dice, the dealer weighs a hook card's leaps and span; leaps 34.1% -> 25.4%, span 13.0 -> 11.7; `docs/listening/scoreboard-2026-12-18-stage-f.md`; the five `harm-*` parked). **Stage E (the layers agree on the chord: harmony) won 5 of 5 by ear and stays on, beta v1.930** (`00c-harmony.js`: ONE table `HARM`, `HARM_OLD` reverts, `HARM_ONLY` = one switch; the Sound World picks the band's chord colour (the keys card asked the PACK's world tag, so the per-world weights never ran and 40% of grooves got the rootless 9th), dominants soften per world (LIVE sus, ITALO / BOOGIE six), a rootless keys voicing plays the root in place of its 5th, strings hold the triad in a triad groove; HOUSE not steered; a groove without a Sound World keeps its chords; `docs/listening/scoreboard-2026-12-18-stage-e.md`). TODAY: 5 `harm-*` items + BIG MIC. Wim's ear (blind, 2026-12-18, `docs/listening/today-2026-12-18-v1.930-layers-agree.txt`): stage E won all five items, 1 strong (#5: the home dominant without its 7th) and 4 slight (the whole stage on ITALO, the LIVE sus chord, the root in the keys, 7ths instead of rootless 9ths). Every switch stays on; `HARM_OLD` and the items stay until the next batch parks them. BIG MIC: unjudged (no vocals). **Next: stage F (the hook)** (`docs/handoffs/align-stage-f.md`).

**Main line: the wrong-notes programme = the simplification spec** (`~/workspace/dasco-simplification/SPEC.md`,
mechanism census in `docs/mechanism-registry.md`). One chord track + one legality function, then each part
migrates onto a resolution pass, one part per step, old path behind a flag until judged:
- step 1 shared core (v1.890, `50f-chordtrack.js`, pure addition) · step 2 keys (v1.891, `50g-keypass.js`,
  `KEYPASS_OLD`) · step 3 hook (v1.894, `50h-hookpass.js`, `HOOKPASS_OLD`; peak gate `HOOKDOWN_GATE` /
  `HOOKDOWN_OLD`; `FOLD_OLD`) · **step 4 strings = built on branch `work/strings-migration` (line pass + chord-voice pass,
  `50i-strpass.js`, `STRPASS_OLD`; on `beta` for Wim's ear, not on main; lab gate met, report in
  `docs/listening/strings-migration-lab-2026-12-17.md`)** · **step 5 bass (`50j-basspass.js`, `BASSPASS_OLD`, beta v1.903; replaces chordFix in
  bassNote; TODAY `bass-pass-root`, `bass-pass-italo`)** · **step 6 guitar (`50k-gtrpass.js`, `GTRPASS_OLD`, beta v1.904;
  replaces gtrGuard at the dealt strokes, mutes a ring at the change it turns wrong on; TODAY `gtr-pass-ring`,
  `gtr-pass-knock`)**. Reports: `docs/listening/{bass,guitar}-migration-lab-2026-12-17.md`. All five parts are on a
  pass now; every old path waits for Wim's ear.
  Open seam (all parts): a locked part or an editor copy plays the old law (`docs/todo/bass-layer-todo.md`).
  **2026-12-17 evening: the score engine is PARKED. Blind WAV tests showed Wim's ear responds to sound and balance
  (hook level), not to note fixes. Next stage: the mix, starting with the hook level — `docs/handoff-next-chat.md`.**
  **Hook rewrite landed on beta (v1.912, Wim: "Rewrite all patterns", "no new note language"): 31 hook cards have new
  pitches on their old rhythm (`tools/cards/rewrite.py`; old pattern in `ev0`, `HOOKPAT_OLD` / `hookPatSet`), the
  hooks grown from the bass walk through the key (`GROWN_G2`, `GROWN_OLD`, 47b-hookfit.js), LONG NOTE, FRENCH STAIRS
  and SPACE THEME are out of the deal. Rule: a note on a quarter beat is a chord note. TODAY `hook-pat-vocal`,
  `hook-grown-line`. Every older TODAY item deals from the hook library as it was (`tnSetup`), so it still plays its
  groove. Waits for Wim's ear.**
  **Beta v1.915 (2026-12-18): Wim rated 42 of 43 TODAY items (`docs/listening/today-2026-12-18-v1.914.txt`) and
  the three v1.913 flags are ON by default:** the dealer reads the hook x strings avoid list (`PAIRAVOID_OLD`,
  str-pair-avoid a strong win); three strings cards made from the hook are dealt (`HOOKSTR_OLD`: WITH, COUNTERS,
  RUNS BACK won; ANSWERS and STABS lost and are no longer dealt, `strFromHook` still builds them for their items);
  GROWN deals CALL AND ANSWER (`GROWNVAR_OLD`; MOTIF lost, built only for its item, not dealt, not in the tap-again
  cycle). Every TODAY item deals with the three flags as it was (`tnSetup`). Lab, 200 grooves x 4 strings cards:
  starts inside a hook note >10% of the time 25% -> 13%, note trouble >10 20% -> 11%. Scorecard unchanged (saved
  grooves carry their cards). The ratings' wider message: most note fixes rated "same" / "too much going on", the
  comments point at the lead sound and the hook/strings balance. Detail: `docs/handoff-next-chat.md`.
  **Beta v1.917 (2026-12-18), master plan Phase 1b, lane `docs/handoffs/chords.md`: DOMINANT CHORDS SOFTENED, off by
  default.** `DOMSOFT` (00-core.js, read by `applyScale`; `domSoftSet(mode)` flips it on a playing groove): `'six'` =
  dominant-type chords lose their 7th (6/9, or the plain major chord where the scale has no 6th), `'sus'` = 9sus4.
  Covers the scale-made chords and the borrowed IV9, IV13, major V9; the pull chords 16/17 keep theirs. Five TODAY
  items (`dom-six-*`, `dom-sus-*`: italo g1141336, house r1, live g1077984; `dom-sus-live` retired). v1.917: a softened
  chord never adds a tone from outside the scale, all six scales checked. Lab, the same 480 deals: cross-part
  tritones 2.7-3.8% -> 0.9-1.6% (six) / 0.8-1.3% (sus). Scorecard: no number worse by 1 point. Waits for Wim's ear.
  **Card upgrade: stage 1 (measure) and stage 2 (card format v2, `docs/card-format-v2.md`, `data/v2/`, `tools/cards/`;
  not read by the app) are done. Next = stage 3, see `docs/handoff-next-chat.md`.**
- Stage merge (DEAL → SHAPE → FIT → VOICE → FEEL): FEEL merged (`feelPass`, 50-sequencer.js, `FEEL_OLD`).
- Other recent code: world deals the tempo (v1.889) · strings tables in `data/strings.json` (v1.892, cards out
  of code phase 3) · RATE GROOVES 📋 COPY SMALL compact export (v1.895, `grateSmallText`, 48c-groove-rating.js).

**Fast lane (v1.896):** the whole app runs in Node — `loadWholeApp()` (tools/harness/harness.mjs) loads every
src/js file but 70-sheets/80-main, reads data/*.json from disk, runs initState. `styleApply(c)` is the STYLE
card's state change without audio/screen (pickStyle = styleApply + preview). `PLAN_ONLY()` (00-core.js:
NOTE_ONLY with no audio context) lets the planning path step around audio-only work, so a deal + 8-bar note
plan runs with no browser (~30 ms; `tools/fastlane/plan.mjs`). Harness suites: `node tools/harness/run.mjs`
(~1 s; quickcheck runs it). `scorecard.py run-node` = the scorecard table in ~4 s.
- **Tests on beta (2026-12-18):** `quickcheck.sh` now counts `--changed` against origin/beta when HEAD is closer to it than to
  main (it picked ~117 tests against main); set `TEST_BASE` to override. Seeded/pinned: `engine_conflicts_fixed`,
  `tweak_page_honesty_batch` (stable now) and `no_strong_beat_clashes`, which now FAILS EVERY RUN instead of 1 in 5 — a real
  fault, not flakiness: the hook holds the key's 4th/tonic over a dominant 7th a semitone above its 3rd (A over E7, G over D7;
  TWO-HAND BOUNCE, GOSPEL ROLLS). `DOMSOFT='sus'` would fix that case; see docs/todo/hook-layer-todo.md.
- **Node = playback (2026-12-17, branch `work/strings-migration`, on beta):** the audio has its own dice (`ARND`) and the four
  leaks between the planners and playback are closed (hook bookkeeping on the note path, ornaments without a ctx, the LIGHT
  stab fallback, the scorecard's own storage/dice). `tools/lab/parity.py`: Node = Chrome 24/24 frozen grooves. Once on main,
  `run-node` can be the ruler.
- The Chrome scorecard is repeatable on all 20 frozen grooves (compare runs of the same tool version only).

**Hook patch sound (beta v1.923, Wim's blind picks 2026-12-18, `docs/listening/today-2026-12-18-v1.922-sounds.txt`):**
seven upgrades are the shipped patches now (`THICK_WON`, 45-sounds.js): FM SOFT GROWL, FM WAH LEAD, FM WARM SAX thicker;
STEEL DRUM softer; FM STRINGS and FM FULL STRINGS darker; HORN ENSEMBLE swells. Kept as shipped: LO-FI SQUARE, ODYSSEY LEAD,
OB BRASS (the old sound won), FAT SOFT LEAD, SILK POLY (the same). Still on TODAY: SOFT HORNS, RIDE STAB, VELVET STAB (`THICK_ON`).
The six `hook-snd-*` calibration pairs are parked, unrated. `tools/hook-params/` = the parameter ruler.

- **BIG MIC (beta v1.924, 44-vocals.js `bigMicChain`):** a phone take coloured like a large-diaphragm condenser at
  playback (body, presence, air, soft clip, light compression; RMS-matched, `BIGMIC_MAKEUP` measured). On by default for
  takes from your own mic (`v.mic='big'`), off for dug/loaded vocals; per-pad switch in FINE TUNE › ROOM & MIC. Waits
  for Wim's ear (TODAY `vox-big-mic`).
- **UI pass (beta, UI only, no sound change):** v1.920 bugs A1-A9 of the 2026-12-18 UI audit. v1.927: the layout test
  `layout_four_phones` (29 screens at 360x640 / 384x700 / 384x780 / 384x800; small buttons the audit lists sit in
  `LAYOUT_SMALL_OK`, polish B empties it; not in --core, ~65 s); tap the tweak roll = the writer on that bar with what you
  hear; no START chooser for the player (`mineOpen` / `mineStart`; the chooser stays reachable for tests via
  `S.mineNew` + `mineSheet(p,'write')`); DONE = `mineDoneLand`: no naming sheet, a copy is "<card> · YOURS", the tweak title
  shows it. Next in the UI pass doc: polish B-F, compare + band row, knobs non-destructive (decided).

## Who does what

**Change 2026-12-13 15:55 (Wim): the musical engine is back with
Knipoog (Muse).** Claude stopped its engine session and handed over —
see "Claude → Muse handover (2026-12-13)" below.

Two workforces share this repo. One owner per item; no simultaneous
pushes; whoever ships updates this handoff and the relevant
`docs/todo/` list in the same push.

- **Knipoog (workspace side):** UI for now (the lane above), Band
  Batch B (shipped v1.791, spec in `docs/band-batch-b.md`), performance
  / the LIGHT engine, musical engine work gated on RENDER 50 + the
  corpus, vocals, and the final gating of pushes (diff-0 renders,
  file-by-file tree checks). **Not** listening tests or the TODAY queue
  for now — those are Claude's, below.
- **Claude (repo side):** the listening test with Wim — he works through
  the TODAY queue with you; his ratings are compiled into the single
  listening-tests document in his workspace, so do NOT start a second
  results document in this repo — also the Phase 8 code-cleanup passes,
  score export, groove links / Web MIDI — and
  the brute-force study:
  - **Brute-force study — handed to Claude to run.** Package:
    `tools/brute-force/` (harness + analysers, the study document, and
    `partA.jsonl` with Part A at 160 of 2,000 deals; Parts B and C not
    started; no conclusions yet). Before resuming, the cross-check in
    `tools/brute-force/README.md` is mandatory: re-run the first 160
    deals on the v1.766 tree and confirm they reproduce `partA.jsonl`
    exactly — if they don't, stop and report the mismatch. Parts A/B
    are measurement; Part C is measurement only and must never become
    dealer training (rejected below). Results return as a report;
    changes are decided with Wim against full renders and his ears.
- **Who does what (updated 2026-12-14):** Claude owns the post-cleanup
  queue end to end — applying the packaged builds, re-running their
  gates, publishing, and keeping HANDOFF + the todo lists current in
  the same pushes. Claude also keeps: the TODAY listening rounds with
  Wim, score export, groove links / Web MIDI, and Packages A–C from
  the addendum. Knipoog keeps: strategy and measurement counsel in the
  main chat, the ear-round benches, and whatever Wim newly assigns
  there. The earlier division ("prepared builds are Knipoog's; Claude
  must not duplicate") is superseded by Wim's 2026-12-14 decision —
  the packaged builds ARE the handover, not a duplication risk.
- **Knipoog additionally holds (2026-12-14):** the perf/latency audits and their design, CALIBRATE (specced — see In flight), the LUFS-meter bug fix (rides the next 60-ui.js touch), and the pattern-editor audit lane. The first-start calibration BUILD is Claude's (Package C — see In flight); the delta's line giving Knipoog the publisher queue is superseded by the ownership update above.


## The TODAY queue is the gate

- The queue on `beta` (v1.915) is 43 items in batches of six; Wim rated 42 on 2026-12-18 (export above); only
  `str-room-above` is unrated. Earlier exports: `docs/listening/`; the 2026-12-13 chat ratings: `docs/handoff-archive/`.
- **The queue on `beta` (v1.924) is 10 items** (Wim 2026-12-18: "remove everything except this and the edited sounds"):
  group PHRASE ENDS (five `pown-*`, `drum-pickup-ghost`, all rated), the three unrated sound upgrades, and
  `vox-big-mic` (BIG MIC, v1.924: needs a recorded vocal on a pad; it plays Wim's own pads). The twelve rated
  sound items are retired (`TODAY_DECIDED`); every other item is PARKED by `TODAY_NOW` (48a-today-items.js): definition,
  flag, ratings and tests stay.
  Parked and unrated: the six `hook-snd-*` calibration pairs, the `dom-*` chord items, `str-room-above`. The 42 items
  rated on 2026-12-18: `docs/listening/today-2026-12-18-v1.914.txt`. Earlier exports: `docs/listening/`.
- Rules (also in CLAUDE.md): one unified TODAY sheet; every batch that
  changes dealt or generated sound adds its items in the same commit,
  append-only ids, A/B built from a flag with the old behaviour reachable
  until Wim has rated it. Listening results and ratings live in
  `docs/listening/` (public since 2026-12-17, Wim's call).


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
- **Corpus hook numbers are not trustworthy as targets (checked
  2026-12-13, all 271 admitted files, the analyzer's own `classify`).**
  The worry that the "lead" was mostly the sung melody is WRONG in
  direction: files whose lead is clearly sung (by track name or voice
  program, n=60) are the BUSY ones — hook 4.0 notes/bar, 40% rest bars —
  while named instrument leads (n=39) give 1.9 notes/bar, 56% rests, 90%
  on beat/offbeat. The real problem: only 99 of 271 files have a lead we
  can name at all; 172 (63%) are guesses — 90 the highest-pitched part
  (often strings, flute, pads, brass) and 82 any GM synth-lead program —
  and 59 files pool several parts as "lead". The sparse targets (≈2.5
  notes/bar, ≈48% rests, whole songs incl. verses and breaks) come from
  those guessed and non-hook parts. So: do not use corpus hook density,
  rest or grid numbers as targets; hook density follows Wim's ears (he
  wants busy arps and piano hooks). Other corpus parts (bass, chords,
  arrangement) are not affected by this finding.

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

- **Node RENDER 50 harness**: renders 50 pinned deals headlessly in
  plain Node with a pinned RNG stream; byte-identical across runs and
  proven note-equivalent to the Chromium render. It measures NOTE PLANS
  only, never audio — clash/held/density gates come from it.
- **Patch audit harness**: every patch rendered solo on one fixed phrase
  per family and measured against its family's median (loudness,
  harsh-band share, low-band share, wash proxy). Method and ranked
  results: `docs/patch-audit.md`; every patch judged against the
  research rubric: `docs/patch-assessment.md`; the rubric itself:
  `docs/synth-patch-research.md`; the engine's signal flow:
  `docs/engine-map.md`.
- **Corpus**: 271 admitted disco MIDI files, measured for grammar and
  distributions only — never copy melodies, and review files before
  admitting them. `docs/corpus-report.md` and `docs/corpus-genre.md`.


## Not in this repo, on purpose

This repo is public. Strategy and commercial documents — the roadmap and
the monetisation game plan — live in Wim's private workspace, not here.
(Listening results and ratings are public since 2026-12-17: `docs/listening/`.) (The per-layer to-do lists
are NOT in this category: they live in `docs/todo/`.) If a document
seems missing, ask Wim rather than reconstructing it.

