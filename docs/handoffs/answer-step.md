# Lane: the ANSWER step (2026-12-18, started on beta v1.936)

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/music-guide.md` 6.3 (who leads, who answers, who holds),
`docs/listening/interplay-2026-12-18.md` (the hook x strings numbers). Code: `src/js/24b-talk.js` (the talk map),
`strFromHook` (24-generators.js), the hook-made strings deal (47-groove.js, `STR_HOOK`), `synAnswer` (50c-synergy.js).

## NEXT CHAT STARTS HERE (handover 2026-12-18, after beta v1.946)

State: stages 1 (talk map) and 2 (the fitter, first version) are on beta; five spacings exist (A BAR APART, TWO AND TWO,
THE LAST BAR dealt; ONE AND ONE, FOUR AND FOUR TODAY only). Next phase = **stage 3: the ANSWER step** (spec in Stages below).

Waiting for Wim's ear (do not build on them as if decided):
- THE FITTER: `ansfit-f20-italo`, `ansfit-f9-french`, `ansfit-f16-live` (`ANSFIT_OFF` = as before). Listen on v1.949 or later:
  v1.946-948 could throw in the strings' step with real audio when a chord voice ended (strChordMoves, fixed in v1.949).
- Which spacings are dealt and how often: his blind ear so far: THE LAST BAR slight win; ONE AND ONE, FOUR AND FOUR slight wins
  (`docs/listening/today-2026-12-18-v1.941-spacings-strings.txt`); A BAR APART, TWO AND TWO the same as dealt. To deal the two new
  ones, drop `deal: false` in `TALK_SPACE` and re-weight `talkSpacePick` (now 60 / 25 / 15 over three).
- The STRING SOUND sheet (15 `strsnd-*`): decides which sounds the answer part may use.

Decided in the chat of 2026-12-18 evening:
- Hook flourishes at phrase ends are GOOD; they cause most of the fitter's leftover timing faults (bars 4 and 8, ~1 strings
  note in 100) because they are played, not written. Wim: not a problem now. Build "the strings hold while the hook
  flourishes" ONLY if he hears clutter at bar 4 / 8 in the fitter items.
- Stabs under a held hook note keep their rhythm for now (`ansFitEntry`); open question for after his ear.

Stage 3 in one line: the strings step is renamed ANSWER and deals four cards, each an instrument plus a way of responding
(answer phrase, hold and answer, shadow in thirds/sixths, trade then join, run back, stabs), with a per-world table like
`SPREAD` / `HARM` (which ways first, phrase length, how often a gap is answered), every card through `ansFit`. Not every gap
answered; the last answer of the eight bars differs from bar 4's. UI rules: no scrolling, `SGT_HINTS` in the same change,
the UI pass names (BAND, GROOVE, MY CARDS). Then stage 4 (seats: brass stabs first) and stage 5 (the vocal joins the talk map).

Tools: gate `node tools/lab/strdeal.mjs --n=50 > a.jsonl && python3 tools/lab/fitgate.py a.jsonl` while building (~15 s;
--n=200 once for the commit); scorecard `python3 tools/note-faults/scorecard.py ab 'FLAG_OLD=true'` (~10 s, = Chrome); TODAY
grooves `python3 tools/lab/pick_fresh.py 'FLAG_OLD=true' --part=hstr` (free ones for the fitter's next item: french f21, italo
f23, live f22); the queue tests read TODAY_NOW, so new items need no test edits. Parallel chats push to beta often: fetch and rebase before you push.

## The design Wim chose (2026-12-18, evening)

He wants more interplay between the hook and the strings, with each other and with the vocal. After trying a duet
inside every hook card, he asked for something more elegant. The design is two rules:

1. **One step, one responder.** The hook cards stay exactly as they are. The strings step becomes the ANSWER step:
   it deals four cards, each one an instrument plus a way of responding (strings answer, brass stabs, piano stabs, a
   held pad ...). The favourite library string cards are simply cards on this step.
2. **The newest lead has the floor.** Everyone before it moves into its gaps or holds: the hook plays freely, the
   answer fits around the hook, a vocal pushes the hook into the vocal's gaps and the answer down to a hold.

What falls out: one voice = skip the step; one voice and a string = pick a strings card; two melodic voices at most =
automatic (one responder step); old grooves keep playing (their strings card is their answer card).

His wishes on record: stabby brass responses; other seats to start with: piano or organ stabs (HOUSE), a guitar lick
(LIVE, BOOGIE), a synth arpeggio (ITALO); old grooves may break if needed (not needed in this design).

## Coherence: every card on the step passes one fitter (stage 2)

- **Timing:** an answer note starts where the hook is silent or exactly on a hook start, never inside a sounding hook
  note (`talkMap().inside` = 0). This is the timing number that follows Wim's stars (pairtime.py: 1 / 3 / 28 %).
- **Notes:** the answer starts from where the call ended and lands on the chord; while a hook note sounds, the answer is
  not a semitone or a tone away from it. Both read the same chord track.
- **Following:** the answer is made again when the hook changes (already so for `fromHook` cards, applyCard).
- Library cards keep their rhythm; a start inside a hook note is nudged to the nearest free step or dropped (the way
  COUNTERS THE HOOK already moves its starts). A card that needs heavy fitting is not dealt (the avoid list).

## What the evidence says (do not design against it)

- Hand-overs hook alone / strings alone per 8 bars: records 2.9, Wim's 4-star grooves 2, his low grooves 11, dealt 4.2.
  So: no trading every bar; about one exchange per two bars; do not answer every gap.
- His 4-star grooves are the sparser ones (33 notes a bar against 40-41). The responder must not add busyness.
- Music guide 6.3: while the hook sounds, strings hold notes of 2 beats or more or rest; lines move in its gaps.
- Arranging practice (Owsinski): fills answer the lead in its gaps; four elements at once at most. Perception research:
  the ear follows one stream, different timbres help, the highest voice wins. Horn stabs are harmonised, close voicings,
  often pushed ahead of the beat. Sources are listed in the chat of 2026-12-18; add them to music-guide when used.
- HOUSE: the MIDI corpus is not the target; the hook sits inside the filtered loop, so the answer there is stabs only.

## Stages

- **Stage 1: the talk map. DONE, beta v1.936.** `24b-talk.js`: `talkOcc(p)`, `talkMap()` (hook, ans, floor, inside),
  `talkWritten(x, gap)`; `hookOcc()` reads it (note-identical). First user: the live echo (`synAnswer`) stays out of a
  gap the strings card answers (`ECHO_STACK_OLD`). Found on the way: under ANSWERS THE HOOK every echo of the eight
  bars landed on a written answer phrase (r1, g1141336, r20: 6 of 6, 6 of 6, 5 of 5), so the three `callresp-*` items
  were playing two answers at once; they now play one. TODAY: `echo-stack-r1`, `echo-stack-italo`. Tests:
  `tools/harness/tests/talk-map.test.mjs`.
- **Wim's ear on stage 1 and on the answer card (blind, 2026-12-18, `docs/listening/today-2026-12-18-v1.936-one-answer.txt`):**
  the answer phrase card = the dealt card three of three (not a win): "too busy" in groove #1, "doesn't fit with a
  string" in groove #22. The echo kept out: the same in #1, the echo on top slightly preferred in ITALO. And: "the
  timing of call and response should be wider". For stage 3: a sparser answer further from the call; the hook's own
  notes echoed back as a card of its own; phrases on brass and the other seats, strings rather holding. Whether
  `ECHO_STACK_OLD` stays off is Wim's open call.
- **CALL, AIR, RESPONSE. DONE as a first version, beta v1.937 (Wim: "the call, a bar nothing, then the response in bar 3 for
  example. But do add a few options depending").** An answer card carries a spacing (`spec.space`; `TALK_SPACE`: `bar`, `two`, `last`).
  The hook plays only its call bars: `TALK_REST` is set per planned step and read by `leadNote`, so every hook path rests (pattern,
  flourish, fill); a note the user plays is never held back. The answer is the call bar's own notes echoed in the answer bar (at most
  four a bar, the ones on the 8ths first; whole octaves into the strings' lane; one deal in three a third lower; open on the fifth
  mid-loop, home on the root at the end). The live echo stays out. The dealer picks by where the hook's first phrase ends
  (`talkSpacePick`: 60 / 25 / 15 over the three). `WIDE_OLD` = no spacing. TODAY `wide-bar-r1`, `wide-two-italo`, `wide-last-r22`.
  Open after his ear: which spacings stay, a chip to change the spacing on the card's tweak page (`SGT_HINTS` then), the same in
  song mode (a section without strings keeps the whole hook: the gate asks `x.on('hstr', 1)`), 8-bar spacings (call 1-2, answer 7-8).
- **ONE AND ONE and FOUR AND FOUR. DONE, beta v1.941, TODAY only (`deal: false`: `talkSpacePick` still offers the three
  first ones until Wim has rated these).** `one`: call [0, 2], answer [1, 3], `gap: 4`: each answer starts a beat after the call's
  last note ends (rounded up to the 8th, so 4-5 16ths of air; in the call bar's own tail when the call ends early) and ends with
  the answer bar; a call too long for what is left echoes its last notes. `eight`: `per: 8`, the answer written bar for bar from
  the hook's four bars; `talkHookBar(x.bar)` reads the running bar % 8 (callers now pass `x.bar`, same as before for the 4-bar
  spacings), `talkAnsBar` silences the strings in bars 1-4 (`shapePatPass` returns `TALK_SILENT`). Measured on six saved
  grooves: hook and strings only in their own bars, nothing starts inside a hook note. TODAY `wide-one-r7`, `wide-eight-r5`;
  test `talk_spacing_one_and_one_four_and_four`. Open: with the 8-BARS toggle on, `str8Answer`/`phrase8Pat` may vary
  FOUR AND FOUR's answer in bars 5-8 (not checked by ear); after his ear: which spacings are dealt and how often.
  Wim's blind ear on the first three (`docs/listening/today-2026-12-18-v1.939-bass-cards-air.txt`): `wide-bar-r1` the same,
  `wide-two-italo` the same, `wide-last-r22` THE LAST BAR slight (4 stars). So far nothing beats the dealt groove clearly;
  the dealer's 60 / 25 / 15 split (bar first for a one-bar phrase) may lean to `last` after these two are rated.
  **Wim's ear on these two (blind, `docs/listening/today-2026-12-18-v1.941-spacings-strings.txt`): ONE AND ONE slight win
  (4 stars), FOUR AND FOUR slight win (4 stars).** He also said he can no longer hear the saved grooves: every later
  item runs on the fresh grooves (CLAUDE.md, `48e-fresh-grooves.js`). Still open: which spacings are dealt, and how often.
- **The timing research behind them (2026-12-18 evening):**
  Research (sources in the chat of 2026-12-18): gap length shapes the feel: up to half a beat reads as displacement, half
  to one beat urgent, 1-2 beats anticipation with momentum, more than 2 beats a dramatic pause; one guide claims an
  exact one-beat gap locks hardest in funk at 98-115 BPM; defaults 1-2 beats, about one beat after a vocal, a full bar
  only at the arrangement level. Phrases are 1, 2 or 4 bars; 2+2 and 4+4 feel settled, 3+1 urgent; the call sits in the
  first half of a 2-bar or the first bar of a 4-bar phrase. Answer selectively (one example: only gaps of 1.5 bars or
  more, shorter ones left empty); bass or guitar, not both. Later, song mode: shrink the exchange toward the chorus
  (2-bar in the verse, 1-bar in the pre-chorus, half a bar in the chorus). Where this sits against the built spacings:
  A BAR APART (Wim's example) = the dramatic end; TWO AND TWO = the default; THE LAST BAR = uneven, urgent. These are
  arrangers' rules of thumb from one production guide plus theory basics, not studies: his ear decides.
- **STRING SOUND session, beta v1.937 (Wim: "some are not really good string sounds"):** 15 `strsnd-*` TODAY items, each strings
  sound against one reference on a saved groove (the ten that hold against SOLINA, the five short ones against PIZZICATO). After
  his picks: retire or fix the losers (`SOUNDS.hstr`, `STRP` in 45-sounds.js, `STR_SUSTAINING` in 47-groove.js); this decides which
  sounds the answer part may use.
- **Stage 2: the fitter. FIRST VERSION, beta v1.946 (`ANSFIT_OFF` = as before; TODAY `ansfit-f20-italo`, `ansfit-f9-french`,
  `ansfit-f16-live`; tests `tools/harness/tests/answer-fit.test.mjs`; gate `tools/lab/fitgate.py`).**
  Timing (`ansFit`, 24b-talk.js, run by `patFor` on both versions against the hook as played): a strings ENTRY (`ansFitEntry`:
  line, counter, swell, held note of an 8th or more) never starts inside a sounding hook note: moved an 8th (16th notes a
  16th) onto a hook start or into silence (never onto the step before a hook start), else left out; the cache follows the
  hook. Accompaniment figures keep their rhythm (hits, stabs, pizzicato ostinatos, runs): the first version fitted every
  start and cost the pizz ostinato its beat notes and runs their first half (scorecard -3.1). The TRILL holds under the
  hook and shakes in its gaps (`talkHookBusy`). Notes (`ansFitClash`, read by the strings pass for line notes and chord
  voices, attack included): a held tone a semitone, tone or minor 9th from a hook note held an 8th or more moves to the
  nearest tone that rubs nothing, a chord tone within a major third first; the hook never moves. The hook's pitches come
  from its plan (`talkHookNotes`: dealNotes on the played pattern), moved to the hook's octave once from a sounding note
  that agrees (`ansFitOct`).
  Lab, 200 grooves x 4 strings cards (`node tools/lab/strdeal.mjs --n=200 | python3 tools/lab/fitgate.py`): inside 2.2 ->
  1.4 %, rub 3.4 -> 1.8 %, hand-overs 4.3 -> 4.3, cards with a fault 23 -> 17 % (LIVE 26 -> 15, FRENCH 24 -> 17, ITALO
  25 -> 21, BOOGIE 17 -> 15). Scorecard (20 frozen, Chrome = Node): strings clash 4.3 -> 3.7, hook clash 10.8 -> 10.2,
  strings chord tone on the beat 90.7 -> 88.7 (-2.0: timing -1.2, entries moved off the beat; notes -0.8). Fresh grooves:
  8 of 24 change; f8 rub 88 -> 19 %, f20 inside 23 -> 11, rub 11 -> 0, f9 inside 31 -> 0 %, f16 inside 14 -> 0, rub 13 -> 9.
  **Not zero yet, and why:** the plan matches the played hook pitch on ~77 % of notes (a hook pass / octave knob can
  change it); phrase-end flourishes and pickups (bars 4 and 8) are played, not in the pattern; short accompaniment
  figures are left as they are by design; GLIDING PAD's stagger lets a voice ring up to 2-4 16ths after the clash.
  Open: a card that needs heavy fitting not dealt (`ansFit` counts moved / dropped on the pattern: `pat.fit`); whether
  stabs under a held hook note should wait too (Wim's ear); the 16th passing notes of the hook are not chased.

- **Stage 3: the step.** Name ANSWER in the step row and hints (`SGT_HINTS`, `46i-hints.js`; no-scroll rule); the
  ways of responding as cards: answer phrase, hold and answer, shadow (the hook's long notes in thirds or sixths),
  trade then join (together in bars 7-8), run back, stabs. Not every gap answered. The last answer of the eight bars
  differs from the one in bar 4. A per-world table (like `SPREAD`, `HARM`): which cards are dealt first, phrase length
  (music guide: 2.75 beats to 6.7 in COSMIC), answer rhythm, how the answer is made, how often a gap is answered.
- **Stage 4: the seats.** Brass stabs first (Wim's wish), then piano / organ stabs, guitar lick, synth arpeggio. The
  good stab patches live in the hook synth (hornens, velvetstab, widestab ...); the strings player has one brass
  section sound (`pbrsec`). Open engineering question: let the answer player use a hook-synth patch (one more voice
  when it does; the strings are silent then, so the RICH cost should swap, not add: measure on the A56).
- **Stage 5: the vocal.** The vocal joins the talk map (it is audio placed while playing: `voxAct`, `voxSinging`, the
  hook / answer roles in 57-library.js). Today the hook is muted note by note under a vocal (`leadNote`), which chops
  its phrases; the floor rule should move the hook into the vocal's gaps as an answer and the answer part to a hold.
  The vocal's own answer take and the instrumental answer take turns.
- **Later ideas Wim liked "as a plan":** the answer a little quieter and panned off the call; a swap (the answer part
  takes the call); in song mode the hook alone the first time round, the answer joins on the repeat; "save this pair".

## Rules that hold

Every sound change behind a flag with TODAY items on saved grooves; scorecard before / after; lab gates before
listening; HANDOFF and `docs/todo/strings-layer-todo.md` updated in the same push. The bass card lane
(`docs/handoffs/bass-cards.md`) runs beside this one and also edits 24-generators.js: rebase before pushing. The hook
is dealt into the bass's gaps, so new bass lines change what the answer is dealt on: judge answer items on saved grooves.
