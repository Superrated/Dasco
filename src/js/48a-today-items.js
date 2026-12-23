/* TODAY ITEMS (split from 48b-tonight.js in the v1.821 data split): the
   listening-test queue, pure config. The sheet and the A/B machinery stay in
   48b-tonight.js. Ids are stable; saved ratings live in dd_today and survive.
   kind: pedalguard (the strings pedal rule replaying the xform-hook deal),
   seamcut (the bar-4/8 seam cut replaying the arp-paris deal), colour (the
   chord colours built in key — a deal-time A/B merged by TN_TRANS), kpass
   (the keys passing chord, retired by default), the patch-cutoff item dxstr (a playback-time
   A/B on DXSTR_OLD via patchCutSync in 45-sounds.js — the voxcut / dwell / hpiano items and their
   flags were deleted in CLEANUP STAGE 2, Wim's 2026-12-17 picks being the only path), sndmatch (sustain matching at deal time — a deal-time A/B on
   SNDMATCH_OLD merged by TN_TRANS) and ceilfold (the contour ceiling, a
   playback-time A/B on FOLD_OLD), bigmic (the BIG MIC vocal colour, a
   playback-time A/B on BIGMIC_AB over your own vocal pads). An item may carry tone: the hook sound its setup pins
   (S.hookTone), so the judged patch is the one playing on both sides.
   hooksnd (two hook sounds on one saved groove: sides = the two patch ids, set live by setSnd) and
   thick (the thin leads thickened, a playback-time A/B on THICK_ON via thickSync in 45-sounds.js).
   seed+pack deal the same groove every visit. */
const TODAY = [
  /* FAULT HUNT 2026-12-15: two playback-time A/Bs for the strings faults the hunt
     proved and Wim ruled on from the ear-proof pairs (both "better, not good" —
     these items are the in-app re-check of the shipped rules). pedalguard replays
     the xform-hook deal; seamcut replays the arp-paris deal. */
  {
    id: 'str-pedal-guard',
    g: 'STRINGS',
    t: 'STRINGS PEDALS · CHECKED',
    q: 'Same groove both sides. On one side a new long strings note no longer starts while a ringing long note sits a semitone away — the slow grind under the hook is gone. Hear it in the strings bed, bars 4 to 8.',
    kind: 'pedalguard',
    sides: [true, false],
    seed: 5151,
    pack: 'italo',
    xf: 'lead'
  },
  {
    id: 'str-seam-cut',
    g: 'STRINGS',
    t: 'STRINGS · SEAM CUT',
    q: 'Same groove both sides. On one side a long strings note is cut at the bar-4 seam when the next bar starts a semitone away, instead of ringing into it. Hear it at the bar 4 and bar 8 joins, under the arp.',
    kind: 'seamcut',
    sides: [true, false],
    seed: 4111,
    pack: 'paris'
  },
  /* CLAUDE NOTE-FAULTS 2026-12-15 #1 (his biggest core fault): the chord
     colours were built from fixed intervals that ignore the chord and the
     scale — quartal put a flat 3rd and flat 7th on major chords, six and
     thirteen always added a major 6th/9th — so the keys and guitar played
     notes outside the key (his measure: keys 10.2%, guitar 8.1% of notes).
     One side builds each colour from the chord's own notes, added notes
     snapped into the scale; the other plays the colours as shipped. */
  {
    id: 'chord-colours-inkey',
    g: 'CHORDS',
    t: 'CHORD COLOURS · IN KEY',
    q: 'The keys and guitar chord colours: one side builds them from each chord’s own notes, kept in key; the other uses the old fixed recipes, which could put notes outside the key. Which side sits in the song?',
    kind: 'colour',
    sides: [true, false],
    seed: 4113,
    pack: 'philly'
  },
  /* CLAUDE NOTE-FAULTS 2026-12-15 #2: since v1.182 only the keys slide into
     the passing chord in the last beat before a chord change — the bass,
     hook and guitar stay on the old chord, so the keys clash with the whole
     band at every change (his measure: clashes 7.3% → 1.2% with it off).
     Wim has NOT ruled on this one: one side retires the passing chord (the
     keys stay on the band's chord), the other keeps the keys' slide-in. */
  {
    id: 'keys-passing-chord',
    g: 'CHORDS',
    t: 'KEYS · THE PASSING CHORD',
    q: 'Just before each chord change, the keys alone used to slide into a chord a half step below the next one. One side keeps that slide; the other changes chord with the band. Which side sounds together?',
    kind: 'kpass',
    sides: [true, false],
    seed: 4111,
    pack: 'paris'
  },
  /* CLEANUP STAGE 2 (2026-12-20): the four STRINGS resolution-pass items (str-resolution-pass, str-pass-live,
     str-pass-italo, str-pass-house) are deleted with STRPASS_OLD — the strings pass (50i-strpass.js) is the only
     path, so there is no second side left to judge. Their grooves stay in 48d (other items replay them). */
  /* THE TURN, third option (2026-12-17, Wim unsure whether the strings should follow the turn; str-turn-landing is the
     follow-vs-stay pair): STRWIN_BOTH. In the turn window a held strings tone that is right for the bar's chord but
     wrong for the V the band turns to moves to a tone that fits both, or ends. #23 is the frozen groove where it
     acts (bar 8: the held A moves to a G#, a semitone down, at the turn); of the 24 frozen grooves only #23 and
     scorecard groove 8834 change. */
  {
    id: 'str-turn-both',
    g: 'STRINGS',
    t: 'STRINGS · ITALO #23 · THE TURN FITS BOTH CHORDS',
    q: 'Your own rated groove, replayed exactly. In the second half of bar 8 the band turns to the next chord. On one side a held strings note stays on the old chord and rubs against the turn; on the other it moves to a note that fits both. Hear it at the very end of the loop.',
    kind: 'strwin',
    sides: [true, false],
    grv: 'r23'
  },
  /* PATCH CUTOFF FIXES (2026-12-16): Wim rated all four items on 2026-12-17. CLEANUP STAGE 2 (2026-12-20)
     deleted the voxcut / dwell / hpiano items with their flags (VOXCUT_OLD / DWELL_OLD kept the old sounds,
     HPIANO_OLD kept the fix — see 45-sounds.js); only the dxstr item below remains, its flag still live. */
  /* Fix 2: the FM strings have no voice filter (the DX7 has none either), so their bus is the
     patch — and v1.328 set it to 11 kHz, 2.3x the strings part's own 4.8 kHz cap. lp 1.7 puts
     the heard ceiling at ~4.8 kHz, the strings' own ceiling. A playback-time A/B on DXSTR_OLD. */
  {
    id: 'dx-strings-ceiling',
    g: 'HOOK',
    t: 'FM STRINGS · THE STRINGS’ CEILING',
    q: 'Same groove, the hook on FM STRINGS both sides. On one side its top end runs free to 11 kHz — over twice the ceiling of the app’s own strings. On the other it stops at the strings’ own 4.8 kHz. Which sounds like strings?',
    kind: 'dxstr',
    sides: [true, false],
    seed: 4242,
    pack: 'paris',
    tone: 'dxstrings'
  },
  /* BASICS AUDIT Check C (2026-12-16): a third of sustained strings cards were
     dealt a decaying sound, so their long lines died under the bow (worst:
     ONE HELD NOTE on the harp — gone in about two seconds of an eight-bar
     hold). The dealer now matches the sound's class to the card's at deal
     time. A deal-time A/B on SNDMATCH_OLD, merged by TN_TRANS (only the
     strings part changes). This deal is the audit's named conviction: ONE
     HELD NOTE on the harp. */
  {
    id: 'str-sustain-match',
    g: 'STRINGS',
    t: 'STRINGS · A HELD NOTE GETS A SOUND THAT HOLDS',
    q: 'Same groove both sides, and the strings play ONE HELD NOTE. On one side the dealer gives the card a sound that holds for the whole note. On the other it deals the harp, which dies away in a couple of seconds — the note is written long but you only hear its start. Hear it in the strings bed, all the way through.',
    kind: 'sndmatch',
    sides: [true, false],
    seed: 7228,
    pack: 'modern'
  },
  /* BASICS AUDIT Check B (2026-12-16): a hook line that crossed the C6 ceiling
     had only its top notes folded down an octave, sawing the line's shape in
     half (FUNKY MELODY: 16 of 38 notes folded mid-phrase). The whole line now
     plays an octave lower instead, keeping its shape. A playback-time A/B on
     FOLD_OLD. This deal plays FUNKY MELODY, the audit's named folding case. */
  {
    id: 'hook-ceiling-line',
    g: 'HOOK',
    t: 'HOOK · THE WHOLE LINE MOVES, NOT JUST THE TOP NOTES',
    q: 'Same groove both sides, the hook plays FUNKY MELODY. The line climbs above the band’s top note. On one side only the notes above that line drop an octave, so the melody zig-zags. On the other the whole line plays an octave lower and keeps its shape. Hear it in the hook, where the line climbs highest.',
    kind: 'ceilfold',
    sides: [true, false],
    seed: 2341,
    pack: 'paris'
  },
  /* CLEANUP STAGE 2 (2026-12-20): the bass-pass items (bass-pass-root, bass-pass-italo, bass-pass-moog) and the
     guitar-pass items (gtr-pass-ring, gtr-pass-knock) are deleted with BASSPASS_OLD / GTRPASS_OLD — the bass
     (50j-basspass.js) and guitar (50k-gtrpass.js) resolution passes are the only paths, so there is no second
     side left to judge. Their grooves stay in 48d (other items replay them). */
  /* THE SCORE ENGINE, FIRST EAR TEST (2026-12-17, docs/score-engine.md). One side is the groove as the engine
     plays it today. On the other the arranger (52-arranger.js) has read the whole 8 bars, all parts at once, and
     settled the pitches: a dominant 7th that does not pull is a triad for keys / strings / guitar, two parts never
     sound a tritone together, no part sits a semitone above another; the bass never moves, the hook only for the
     bass. Rhythm, sounds and every note decision are identical on both sides (same dice); only the sounded pitch
     of the arranged notes differs. Saved grooves (x.grv) from Wim's own ratings. Rules v0.1 (a note never yields to
     a weaker note: root > third/fifth > seventh > colour); Node plan, notes changed: w1 15, w18 1, w10 22, r23 8.
     w18 is the control: the arranger finds almost nothing to do there, so if it still sounds "not coherent",
     pitch clashes were not its problem. A playback-time A/B on ARR_ON.
     Prototype limits: only the first pass of the loop is planned; the strings' chord glides keep their written
     targets. */
  {
    id: 'arr-notcoherent-1',
    g: 'BAND',
    t: 'BAND · #1 “NOT COHERENT” · ARRANGED TOGETHER',
    q: 'Your own rated groove (2 stars, “Not coherent”), replayed. On one side the band plays as dealt. On the other, the same parts were arranged together first: keys, strings and guitar give up the notes that clash with another part. Same rhythm, same sounds. Does one side sound more like one band? Did it lose anything?',
    kind: 'arr',
    sides: [true, false],
    grv: 'w1'
  },
  {
    id: 'arr-notcoherent-18',
    g: 'BAND',
    t: 'BAND · #18 “NOT COHERENT” · ARRANGED TOGETHER',
    q: 'Your own rated groove (2 stars, “Not coherent”), replayed. One side as dealt, the other arranged together. Here the arranger found almost nothing to change (one strings note in bar 8), so the sides should sound nearly the same: if this groove is still not coherent, say so — then clashing notes were not its problem.',
    kind: 'arr',
    sides: [true, false],
    grv: 'w18'
  },
  {
    id: 'arr-rubbing-10',
    g: 'BAND',
    t: 'BAND · #10 “NOTES RUBBING” · ARRANGED TOGETHER',
    q: 'Your own rated groove (0 stars, “something weird note wise … some notes rubbing”), replayed. One side as dealt, the other arranged together: about 20 notes changed, mostly strings and guitar in bars 2, 4, 6 and 8. Is the rubbing gone? Is the idea you liked still there?',
    kind: 'arr',
    sides: [true, false],
    grv: 'w10'
  },
  {
    id: 'arr-italo-23',
    g: 'BAND',
    t: 'BAND · ITALO #23 “STILL SOMETHING OFF” · ARRANGED TOGETHER',
    q: 'Your own rated groove (4 stars, “Good idea I like. Still something’s off.”), replayed. One side as dealt, the other arranged together: 8 notes changed — the long strings note in bars 2 and 6, and a keys and strings colour note in bar 4. Is the “something off” gone, and is the good idea intact?',
    kind: 'arr',
    sides: [true, false],
    grv: 'r23'
  },
  /* TUNING TEST (2026-12-17). Wim after rating the queue: "the grooves sound off ... almost there but not quite,
     note wise", "out of tune". Every note fix and the arranger were measured on rounded pitches; the engine's
     deliberate detuning is invisible there: each part drifts up to ~5 cents on its own (drift, VINTAGE 0.35), the
     strings players wander within ~8 cents and the section's four extra players sit 3-9 cents off each way, the
     guitar's hard strokes start sharp. One side is the shipped tuning; on the other all of that is off and every
     part plays exactly on pitch (vibrato and a patch's own unison detune stay). Same notes, same rhythm, same
     sounds. A playback-time A/B on TUNE_TIGHT (45-sounds.js drift + mi-worklet.js via miCfg). On groove #1, which
     Wim called not coherent. (The same item on #18 left the queue in v1.914: Wim, no more ear pairs on #18.) */
  {
    id: 'tune-notcoherent-1',
    g: 'BAND',
    t: 'BAND · #1 · EVERY PART DEAD IN TUNE',
    q: 'Your own rated groove (“Not coherent”). Same notes on both sides. One side has the human tuning: parts drift a few cents apart, the strings players more. On the other every part is exactly in tune. Does one side stop sounding “off”?',
    kind: 'tune',
    sides: [true, false],
    grv: 'w1'
  },
  /* CARD ROOM (2026-12-17, card upgrade stage 1; 47c-room.js). Wim: "the card should be compatible". In 1,000 dealt
     grooves hook and strings collide as often as two parts dealt blind to each other; the cause is register (nearly
     every strings card and every melodic hook live at 75-83). Each card now carries its home register, and a strings
     card that shares the hook's plays an octave away: under a high hook, above a low one. Lab, 300 fresh grooves:
     hook x strings flagged 35% -> 31% (40 -> 31 where the strings moved down), the hook on top 51% -> 61%, but close
     rubs against keys and guitar 1.12% -> 1.25%. A trade, so it is OFF by default until judged here.
     A playback-time A/B on STRROOM_OLD (read at every strings note through voiceOct). */
  {
    id: 'str-room-under',
    g: 'BAND',
    t: 'BAND · STRINGS UNDER A HIGH HOOK',
    q: 'The hook and the strings share the same high register here. On one side the strings play an octave lower, under the hook. Same notes otherwise. Which side sounds more like one band?',
    kind: 'strroom',
    sides: [true, false],
    grv: 's7393'
  },
  {
    id: 'str-room-above',
    g: 'BAND',
    t: 'BAND · STRINGS ABOVE A LOW HOOK',
    q: 'The hook is low here and the strings sat right on top of it. On one side the strings play an octave higher, clear of the hook. Which side sounds more like one band?',
    kind: 'strroom',
    sides: [true, false],
    grv: 'r21'
  },
  /* HOOK PATTERNS REWRITTEN, batch 1 (2026-12-17; tools/cards/rewrite.py). Wim: "Rewrite all patterns. Use corpus
     reference and our musical design document." Thirty-one cards (29 melodic, the single notes of two piano cards) keep their rhythm and get new pitches that walk
     through the key (steps 8% -> 53% of their intervals; the records' leads 43%), with a chord note on every quarter beat, each phrase an arch, call and
     answer, long notes on root, third or fifth. The old pattern stays in the card (ev0) behind HOOKPAT_OLD.
     Notes only: same sound, level, timing and echo on both sides. */
  {
    id: 'hook-pat-vocal',
    g: 'HOOK',
    t: 'HOOK · VOCAL HOOK REWRITTEN',
    q: 'Same groove, same hook rhythm and sound. On one side the hook plays its old notes, which jump between chord notes. On the other it is rewritten to walk through the key like a sung line. Which hook would you rather hear again?',
    kind: 'hookpat',
    sides: [true, false],
    grv: 's7393'
  },
  /* HOOK x STRINGS BY THE CARD (2026-12-17). The lab's one timing number that follows Wim's stars: strings that
     start inside a sounding hook note (1 / 3 / 28 % of the strings' starts at 4 / 3 / 2 stars or fewer, n = 6 / 9 /
     7). Every hook card now carries the strings cards measured to get in its way (notes or timing), and the dealer
     can leave them out (PAIRAVOID_OLD). This is Wim's rated groove #7 ("String not fitting"): its strings card is
     on its hook's list. The other side plays the first card the dealer offers here with the list on. Same strings
     sound both sides; only the strings card changes. */
  {
    id: 'str-pair-avoid',
    g: 'STRINGS',
    t: 'STRINGS · A CARD THAT STAYS OUT OF THE HOOK',
    q: 'Your groove #7, the one where the strings did not fit. On one side the strings play the card you were dealt, which keeps starting in the middle of hook notes. On the other they play a card the dealer would now offer instead. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r7',
    str: { style: 'onenote' },
    strName: 'ONE HELD NOTE'
  },
  /* STRINGS FROM THE HOOK (2026-12-17, Wim: "perhaps just use generated strings based on the hook?"; strFromHook,
     24-generators.js, HOOKSTR_OLD). Two strings cards are built from the hook that is playing, so they cannot start
     inside one of its notes. WITH THE HOOK holds one note under each hook phrase, a fifth or more away from it.
     Groove #5 ("String too windy"): its strings card starts inside the hook's notes in 29% of its own starts. */
  {
    id: 'str-from-hook-with',
    g: 'STRINGS',
    t: 'STRINGS · MADE FROM THE HOOK: ONE NOTE UNDER EACH PHRASE',
    q: 'Your groove #5, where the strings were too windy. On one side the strings play the card you were dealt. On the other they are made from the hook: one long note that starts with each hook phrase and ends with it. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r5',
    str: { fromHook: 'with' },
    strName: 'WITH THE HOOK'
  },
  /* ANSWERS THE HOOK plays a long note in every gap the hook leaves. Groove #1 ("Not coherent"). */
  {
    id: 'str-from-hook-answer',
    g: 'STRINGS',
    t: 'STRINGS · MADE FROM THE HOOK: ANSWERS IN ITS GAPS',
    q: 'Your groove #1. On one side the strings play the card you were dealt. On the other they are made from the hook: they wait while it plays and hold a long note in each gap it leaves. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r1',
    str: { fromHook: 'answer' },
    strName: 'ANSWERS THE HOOK'
  },
  /* MORE STRINGS FROM THE HOOK (2026-12-18, Wim picked: counter line, stabs in the gaps, run at phrase end).
     COUNTERS THE HOOK is the counter melody (whole and half notes by step, against the hook's direction) with its
     note starts moved off the hook's sounding notes and kept a third from the hook note that sounds. */
  {
    id: 'str-from-hook-counter',
    g: 'STRINGS',
    t: 'STRINGS · MADE FROM THE HOOK: A SLOW LINE AGAINST IT',
    q: 'On one side the strings play the card that was dealt. On the other they are made from the hook: a slow line in long notes that moves by step, the other way to the hook, and never starts in the middle of a hook note. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r23',
    str: { fromHook: 'counter' },
    strName: 'COUNTERS THE HOOK'
  },
  /* STABS IN THE GAPS: short offbeat chord stabs, only where the hook is silent (one as the gap opens, one before
     the hook comes back when the gap is long). */
  {
    id: 'str-from-hook-stabs',
    g: 'STRINGS',
    t: 'STRINGS · MADE FROM THE HOOK: STABS IN ITS GAPS',
    q: 'On one side the strings play the card that was dealt. On the other they are made from the hook: short offbeat stabs, only in the places where the hook is silent. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'g1141336',
    str: { fromHook: 'stabs' },
    strName: 'STABS IN THE GAPS'
  },
  /* RUNS BACK TO THE HOOK: nothing while the hook plays, then a 16th run up that lands where the hook returns. */
  {
    id: 'str-from-hook-run',
    g: 'STRINGS',
    t: 'STRINGS · MADE FROM THE HOOK: A RUN BACK INTO IT',
    q: 'On one side the strings play the card that was dealt. On the other they are made from the hook: they stay silent while it plays, then run up and land where the hook comes back. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 's7393',
    str: { fromHook: 'run' },
    strName: 'RUNS BACK TO THE HOOK'
  },
  /* MORE KINDS OF GROWN HOOK (2026-12-18; grownFormEv, 47b-hookfit.js, GROWNVAR_OLD). Both sides are grown from
     this groove's bassline with the same dice; one side is the line as it is dealt today, the other the new kind.
     MOTIF: one idea of three or four notes, said again on each chord, a chord note higher in bar 3, a new ending. */
  {
    id: 'hook-grown-motif',
    g: 'HOOK',
    t: 'HOOK · GROWN FROM THE BASS: ONE IDEA THAT DEVELOPS',
    q: 'Both hooks are grown from this bassline. One is the line as it is grown today, with fresh notes in every bar. The other takes one small idea, repeats it on each chord, lifts it in bar 3 and gives it a new ending. Which one would you hum?',
    kind: 'grownflav',
    sides: [true, false],
    grv: 'm238570',
    flav: 3,
    flavName: 'ONE IDEA THAT DEVELOPS'
  },
  /* CALL: two bars ask (ending on a long note that is not the root), two bars answer (the same shape, ending home). */
  {
    id: 'hook-grown-call',
    g: 'HOOK',
    t: 'HOOK · GROWN FROM THE BASS: CALL AND ANSWER',
    q: 'Both hooks are grown from this bassline. One is the line as it is grown today. The other asks a question in two bars and answers it in the next two, with air after each. Which one would you hum?',
    kind: 'grownflav',
    sides: [true, false],
    grv: 'w10',
    flav: 4,
    flavName: 'CALL AND ANSWER'
  },
  /* DOMINANT CHORDS SOFTENED (2026-12-18, lane chord palettes, DOMSOFT in 00-core.js). Dominant-type chords carry 65% of
     the tritones between layers in lab deals, and records rarely play one bare. One side is today's chord; the other
     leaves the 7th out ('six': 6/9, or the plain major chord where the scale has no 6th for it) or swaps the 3rd for
     the 4th ('sus': 9sus4). A playback-time A/B: the chord table is built again, the dealt cards stay. Three saved
     grooves, one per world, each with both variants. Lab, the same 480 deals: tritones 2.7-3.8% of cross-part pairs
     -> 0.9-1.6% (six), 0.8-1.3% (sus). Notes AND sound: chord colour is audible. */
  {
    id: 'dom-six-italo',
    g: 'CHORDS',
    t: 'CHORDS · ITALO: THE DOMINANT CHORDS WITHOUT THEIR 7TH',
    q: 'A saved ITALO groove, the same cards on both sides. Bars 2 and 3 of every four sit on dominant chords: first the chord a step under home, then the major chord that pulls back home. On one side that chord plays as today: a full dominant chord, with its 3rd and its flat 7th both sounding somewhere in the band. On the other the 7th is left out, so the chord is plainer and brighter. Hear it in the keys, the guitar and the strings in bars 2 and 3. Which groove would you rather hear again?',
    kind: 'domsoft',
    sides: [0, 'six'],
    grv: 'g1141336'
  },
  {
    id: 'dom-six-house',
    g: 'CHORDS',
    t: 'CHORDS · HOUSE: THE DOMINANT CHORDS WITHOUT THEIR 7TH',
    q: 'A saved HOUSE groove, the same cards on both sides. Your groove #1. The first half of bars 2 and 4 is a dominant chord. On one side that chord plays as today: a full dominant chord, with its 3rd and its flat 7th both sounding somewhere in the band. On the other the 7th is left out, so the chord is plainer and brighter. Hear it in the guitar and the keys at the start of bars 2 and 4. Which groove would you rather hear again?',
    kind: 'domsoft',
    sides: [0, 'six'],
    grv: 'r1'
  },
  {
    id: 'dom-six-live',
    g: 'CHORDS',
    t: 'CHORDS · LIVE DISCO: THE DOMINANT CHORDS WITHOUT THEIR 7TH',
    q: 'A saved LIVE DISCO groove, the same cards on both sides. The first half of bars 2 and 4 is a dominant chord. On one side that chord plays as today: a full dominant chord, with its 3rd and its flat 7th both sounding somewhere in the band. On the other the 7th is left out, so the chord is plainer and brighter. Hear it in the keys and the guitar at the start of bars 2 and 4. Which groove would you rather hear again?',
    kind: 'domsoft',
    sides: [0, 'six'],
    grv: 'g1077984'
  },
  {
    id: 'dom-sus-italo',
    g: 'CHORDS',
    t: 'CHORDS · ITALO: THE DOMINANT CHORDS AS SUS CHORDS',
    q: 'A saved ITALO groove, the same cards on both sides. Bars 2 and 3 of every four sit on dominant chords: first the chord a step under home, then the major chord that pulls back home. On one side that chord plays as today: a full dominant chord. On the other its 3rd becomes a 4th, so the chord hangs open and never quite lands. Hear it in the keys, the guitar and the strings in bars 2 and 3. Which groove would you rather hear again?',
    kind: 'domsoft',
    sides: [0, 'sus'],
    grv: 'g1141336'
  },
  {
    id: 'dom-sus-house',
    g: 'CHORDS',
    t: 'CHORDS · HOUSE: THE DOMINANT CHORDS AS SUS CHORDS',
    q: 'A saved HOUSE groove, the same cards on both sides. Your groove #1. The first half of bars 2 and 4 is a dominant chord. On one side that chord plays as today: a full dominant chord. On the other its 3rd becomes a 4th, so the chord hangs open and never quite lands. Hear it in the guitar and the keys at the start of bars 2 and 4. Which groove would you rather hear again?',
    kind: 'domsoft',
    sides: [0, 'sus'],
    grv: 'r1'
  },
  {
    id: 'dom-sus-live',
    g: 'CHORDS',
    t: 'CHORDS · LIVE DISCO: THE DOMINANT CHORDS AS SUS CHORDS',
    q: 'A saved LIVE DISCO groove, the same cards on both sides. The first half of bars 2 and 4 is a dominant chord. On one side that chord plays as today: a full dominant chord. On the other its 3rd becomes a 4th, so the chord hangs open and never quite lands. Hear it in the keys and the guitar at the start of bars 2 and 4. Which groove would you rather hear again?',
    kind: 'domsoft',
    sides: [0, 'sus'],
    grv: 'g1077984',
    off: 'retired' /* v1.917: in a major scale the borrowed IV7 takes the no-7th form on the sus side too (its 4th and 7th are outside the scale), so on this groove both sides of this item equal dom-six-live */
  },
  /* HOOK SOUND PAIRS (v1.918, 2026-12-18): calibration for tools/hook-params — the tool that renders every
     hook patch from its parameters and measures it. Its thresholds are guesses until Wim's ear has spoken:
     six pairs, twelve sounds, each pair the same saved groove with only the hook sound swapped (kind hooksnd,
     sides = the two patch ids). Each pair sets one measured contrast: a full warm-recipe sound against a
     measured-thin one (1, 2, 3, 6), the string machine against the FM strings the tool calls harsh (4), a long
     tail against a short one (5). The picks fit the thresholds; nothing ships from these items by itself. */
  {
    id: 'hook-snd-brass-soft',
    g: 'HOOK SOUND',
    t: 'HOOK SOUND · WARM BRASS OR FAT SOFT LEAD',
    q: 'A saved groove, the same notes on both sides. Only the hook sound changes. Which sound do you want to hear on a hook? Pick the strong one if the other should not be dealt at all.',
    kind: 'hooksnd',
    sides: ['warmbrass', 'fatsoft'],
    grv: 'g1077984'
  },
  {
    id: 'hook-snd-horns-flute',
    g: 'HOOK SOUND',
    t: 'HOOK SOUND · OB BRASS OR FLUTE',
    q: 'A saved groove, the same notes on both sides. Only the hook sound changes. Which sound do you want to hear on a hook? Pick the strong one if the other should not be dealt at all.',
    kind: 'hooksnd',
    sides: ['obbrass', 'flute'],
    grv: 'm238570'
  },
  {
    id: 'hook-snd-space-sax',
    g: 'HOOK SOUND',
    t: 'HOOK SOUND · SPACE LEAD OR FM WARM SAX',
    q: 'A saved groove, the same notes on both sides. Only the hook sound changes. Which sound do you want to hear on a hook? Pick the strong one if the other should not be dealt at all.',
    kind: 'hooksnd',
    sides: ['spacelead', 'fmsax'],
    grv: 'g1141336'
  },
  {
    id: 'hook-snd-solina-fmstr',
    g: 'HOOK SOUND',
    t: 'HOOK SOUND · STRING MACHINE OR FM STRINGS',
    q: 'A saved groove, the same notes on both sides. Only the hook sound changes. Which sound do you want to hear on a hook? Pick the strong one if the other should not be dealt at all.',
    kind: 'hooksnd',
    sides: ['solinalead', 'dxstrings'],
    grv: 's7393'
  },
  {
    id: 'hook-snd-filter-square',
    g: 'HOOK SOUND',
    t: 'HOOK SOUND · FRENCH FILTER OR ITALO SQUARE',
    q: 'A saved groove, the same notes on both sides. Only the hook sound changes. Which sound do you want to hear on a hook? Pick the strong one if the other should not be dealt at all.',
    kind: 'hooksnd',
    sides: ['frenchfilter', 'italosq'],
    grv: 'r21'
  },
  {
    id: 'hook-snd-odyssey-growl',
    g: 'HOOK SOUND',
    t: 'HOOK SOUND · ODYSSEY LEAD OR FM SOFT GROWL',
    q: 'A saved groove, the same notes on both sides. Only the hook sound changes. Which sound do you want to hear on a hook? Pick the strong one if the other should not be dealt at all.',
    kind: 'hooksnd',
    sides: ['odyssey', 'fmgrowl'],
    grv: 'r23'
  },
  /* THIN LEADS THICKENED (v1.918): the four held-note leads the tool measures as one undetuned voice with
     next to nothing above the 5th harmonic, each with its new patch (THICK_NEW, 45-sounds.js) against the
     shipped one, level-matched. A playback-time A/B on THICK_ON; the hook sound is pinned (x.tone). */
  {
    id: 'hook-thick-fatsoft',
    g: 'HOOK SOUND',
    t: 'FAT SOFT LEAD · THICKER',
    q: 'A saved groove, the hook on FAT SOFT LEAD on both sides. On one side the sound is as it ships. On the other it is thicker: one saw wave becomes three, a few cents apart, and the filter opens a little. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'g1077984',
    tone: 'fatsoft'
  },
  {
    id: 'hook-thick-fmgrowl',
    g: 'HOOK SOUND',
    t: 'FM SOFT GROWL · THICKER',
    q: 'A saved groove, the hook on FM SOFT GROWL on both sides. On one side the sound is as it ships. On the other it is thicker: two voices a few cents apart and more growl in the tone. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'r23',
    tone: 'fmgrowl'
  },
  {
    id: 'hook-thick-fmwah',
    g: 'HOOK SOUND',
    t: 'FM WAH LEAD · THICKER',
    q: 'A saved groove, the hook on FM WAH LEAD on both sides. On one side the sound is as it ships. On the other it is thicker: two voices a few cents apart, more edge in the tone and a quiet note an octave under. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'm238570',
    tone: 'fmwah'
  },
  {
    id: 'hook-thick-fmsax',
    g: 'HOOK SOUND',
    t: 'FM WARM SAX · THICKER',
    q: 'A saved groove, the hook on FM WARM SAX on both sides. On one side the sound is as it ships. On the other it is thicker: two voices a few cents apart and more reed in the tone. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'g1141336',
    tone: 'fmsax'
  },
  /* HOOK SOUNDS UPGRADED (v1.919): eleven more of the fifteen weakest hook sounds (THICK_NEW, 45-sounds.js),
     each new patch against the shipped one on a saved groove with the sound pinned. Same flag as the four
     thickened leads above (THICK_ON); newName is the side's name when the sheet is not blind. */
  {
    id: 'hook-up-lofisq',
    g: 'HOOK SOUND',
    t: 'LO-FI SQUARE · THICKER',
    q: 'A saved groove, the hook on LO-FI SQUARE on both sides. On one side the sound is as it ships. On the other it is thicker: two square waves a few cents apart instead of one. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'g1141336',
    tone: 'lofisq',
    newName: 'THICKER'
  },
  {
    id: 'hook-up-steelpan',
    g: 'HOOK SOUND',
    t: 'STEEL DRUM · SOFTER',
    q: 'A saved groove, the hook on STEEL DRUM on both sides. On one side the sound is as it ships. On the other it is softer: less of the hard metallic ring in the tone and at the start of each note. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'w1',
    tone: 'steelpan',
    newName: 'SOFTER'
  },
  {
    id: 'hook-up-dxstrings',
    g: 'HOOK SOUND',
    t: 'FM STRINGS · DARKER',
    q: 'A saved groove, the hook on FM STRINGS on both sides. On one side the sound is as it ships. On the other it is darker: the bright top is rolled off and the quiet bell layer above it becomes soft strings. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 's7393',
    tone: 'dxstrings',
    newName: 'DARKER'
  },
  {
    id: 'hook-up-dxfullstr',
    g: 'HOOK SOUND',
    t: 'FM FULL STRINGS · DARKER',
    q: 'A saved groove, the hook on FM FULL STRINGS on both sides. On one side the sound is as it ships. On the other it is darker: the bright top is rolled off and the quiet bell layer above it becomes soft strings. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'g1077984',
    tone: 'dxfullstr',
    newName: 'DARKER'
  },
  {
    id: 'hook-up-silkpoly',
    g: 'HOOK SOUND',
    t: 'SILK POLY · DARKER',
    q: 'A saved groove, the hook on SILK POLY on both sides. On one side the sound is as it ships. On the other it is darker: the filter sits lower, so less buzz on the held notes. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'r22',
    tone: 'silkpoly',
    newName: 'DARKER'
  },
  {
    id: 'hook-up-odyssey',
    g: 'HOOK SOUND',
    t: 'ODYSSEY LEAD · LESS NASAL',
    q: 'A saved groove, the hook on ODYSSEY LEAD on both sides. On one side the sound is as it ships. On the other it is less nasal: the whistling peak of the filter is turned down. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'r23',
    tone: 'odyssey',
    newName: 'LESS NASAL'
  },
  {
    id: 'hook-up-obbrass',
    g: 'HOOK SOUND',
    t: 'OB BRASS · SWELLS',
    q: 'A saved groove, the hook on OB BRASS on both sides. On one side the sound is as it ships. On the other it is different in shape: each note swells open and closes slowly, instead of snapping open and shut, and it is a little darker. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 's7393',
    tone: 'obbrass',
    newName: 'SWELLS'
  },
  {
    id: 'hook-up-hornens',
    g: 'HOOK SOUND',
    t: 'HORN ENSEMBLE · SWELLS',
    q: 'A saved groove, the hook on HORN ENSEMBLE on both sides. On one side the sound is as it ships. On the other it is different in shape: each note swells open and closes slowly, instead of snapping open and shut, and it is a little darker. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'm238570',
    tone: 'hornens',
    newName: 'SWELLS'
  },
  {
    id: 'hook-up-softhorns',
    g: 'HOOK SOUND',
    t: 'SOFT HORNS · SWELLS',
    q: 'A saved groove, the hook on SOFT HORNS on both sides. On one side the sound is as it ships. On the other it is different in shape: each note swells open and closes slowly, instead of snapping open and shut, and it is a little darker. Same loudness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'g1077984',
    tone: 'softhorns',
    newName: 'SWELLS'
  },
  {
    id: 'hook-up-ridestab',
    g: 'HOOK SOUND',
    t: 'RIDE STAB · LOUDER',
    q: 'A saved groove, the hook on RIDE STAB on both sides. On one side the sound is as it ships. On the other it is louder (it measured 6 dB under the other hook sounds). Nothing else changes. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'r21',
    tone: 'ridestab',
    newName: 'LOUDER'
  },
  {
    id: 'hook-up-velvetstab',
    g: 'HOOK SOUND',
    t: 'VELVET STAB · LOUDER, OPEN ON TOP',
    q: 'A saved groove, the hook on VELVET STAB on both sides. On one side the sound is as it ships. On the other it is louder (it measured 4 dB under the other hook sounds) and its high notes keep their brightness. Which one is the better hook sound?',
    kind: 'thick',
    sides: [true, false],
    grv: 'w10',
    tone: 'velvetstab',
    newName: 'LOUDER, OPEN ON TOP'
  },
  /* PHRASE ENDS: ONE OWNER (2026-12-18, align-to-corpus stage A, 50a-phrase-own.js, PHRASE_OWN_OLD). At the end of
     bars 4 and 8 nearly four of the five pitched parts played a new rhythm (records: under one), the drummer filled
     at 1.8x his usual half bar (1.1x) and the snare put 14% of its hits on the last 16th (2%). Now one part owns
     each phrase end (the drummer by default); the others play their usual bar; the band hit and the snare's soft
     pickup ghost are gone. Playback-time flag: the same saved groove, the same cards, both sides. The sheet loops
     4 bars, so the two phrase ends of the eight come by in turn. Lab, 200 grooves: parts with a fill 3.7 -> 0.7,
     drum fill 1.8x -> 1.3x, snare on the last 16th 13.8% -> 0.9%, strings' starts in bar 4 25% -> 12%. */
  {
    id: 'pown-live-drummer',
    g: 'PHRASE ENDS',
    t: 'PHRASE ENDS · LIVE: THE DRUMMER TAKES THE FILL',
    q: 'A saved LIVE groove, the same cards on both sides. Listen to the last bar of every four. On one side the whole band does something there: the bass turns, the chords push, the guitar and the hook change, the band hits together. On the other only the drummer plays a fill and everyone else plays their usual bar. Which groove would you rather hear again?',
    kind: 'pown',
    sides: [true, false],
    grv: 'm238570'
  },
  {
    id: 'pown-house-drummer',
    g: 'PHRASE ENDS',
    t: 'PHRASE ENDS · HOUSE: THE DRUMMER TAKES THE FILL',
    q: 'Your groove #1, a HOUSE groove, the same cards on both sides. Listen to the last bar of every four. On one side the bass, the chords, the guitar and the hook all change there, with a soft snare pickup into the next bar. On the other only the drummer marks the end and the rest keep their loop going. Which groove would you rather hear again?',
    kind: 'pown',
    sides: [true, false],
    grv: 'r1'
  },
  {
    id: 'pown-italo-strings',
    g: 'PHRASE ENDS',
    t: 'PHRASE ENDS · ITALO: THE STRINGS TAKE THE FILL',
    q: 'A saved ITALO groove, the same cards on both sides. Its strings card plays at the end of the phrase. On one side the drummer fills under it and the bass, chords and hook change as well. On the other the strings have the phrase end to themselves: the drummer plays straight through and the others play their usual bar. Which groove would you rather hear again?',
    kind: 'pown',
    sides: [true, false],
    grv: 'g1141336'
  },
  {
    id: 'pown-live-keys',
    g: 'PHRASE ENDS',
    t: 'PHRASE ENDS · LIVE: THE DRUMMER, THEN THE CHORDS',
    q: 'A saved LIVE groove, the same cards on both sides. On one side every part changes at the end of every four bars. On the other the phrase ends take turns: one time the drummer fills, the next time the chords play their extra hit and push, and the rest of the band plays its usual bar. Which groove would you rather hear again?',
    kind: 'pown',
    sides: [true, false],
    grv: 'g1077984'
  },
  {
    id: 'pown-italo-hook',
    g: 'PHRASE ENDS',
    t: 'PHRASE ENDS · ITALO: THE DRUMMER, THEN THE HOOK',
    q: 'Your groove #7, the same cards on both sides. On one side every part changes at the end of every four bars. On the other the phrase ends take turns: one time the drummer fills, the next time the hook plays its ending with a small run, and the rest of the band plays its usual bar. Which groove would you rather hear again?',
    kind: 'pown',
    sides: [true, false],
    grv: 'r7'
  },
  /* THE SOFT SNARE PICKUP (PICKUP_OLD, 50a-phrase-own.js). Most beats play one soft ghost snare on the very last
     16th of every second bar, into the next bar: 88% of the lab grooves, and four fifths of the snare's hits on a
     last 16th (ours 13.8%, records 1.8%). Ghost notes are not steered on the corpus (standing rule), so this is
     Wim's call by ear: both sides play the new phrase ends, only the ghost differs. Off by default. */
  {
    id: 'drum-pickup-ghost',
    g: 'PHRASE ENDS',
    t: 'DRUMS · THE SOFT SNARE PICKUP INTO EVERY SECOND BAR',
    q: 'A saved LIVE groove, the same cards and the same phrase ends on both sides. Listen to the very end of bars 2 and 4: on one side the drummer plays one soft ghost snare on the last 16th, a pickup into the next bar, as he does today. On the other he leaves it out. Which groove would you rather hear again?',
    kind: 'pickup',
    sides: [true, false],
    grv: 'm238570'
  },
  /* BIG MIC (2026-12-18): the large-diaphragm condenser colour on a phone take (44-vocals.js),
     RMS-matched to the plain take so loudness can't win. A playback-time A/B on BIGMIC_AB, which
     overrides every pad's own BIG MIC setting while the item plays; tnResetAB puts it back to null.
     It judges YOUR vocal pads (S.vox is session state, not part of the dealt groove): record a
     take first. The setup un-silences the vocals for this item only. */
  {
    id: 'vox-big-mic',
    g: 'VOCALS',
    t: 'VOCALS · BIG MIC',
    q: 'Record a vocal on a pad first (THE BOOTH or SING). Same groove and same take both sides, same loudness. On one side your voice is as the phone heard it. On the other it is coloured like a big studio condenser: more body, more presence, a bit of air. Which sounds like a studio vocal?',
    kind: 'bigmic',
    sides: [true, false],
    grv: 'r22'
  },
  /* THE LAYERS AGREE ON THE CHORD (2026-12-18, align-to-corpus stage E, 00c-harmony.js, HARM_OLD). On the records keys
     and guitar sit on the chord's root about 27-39% of the time and on the flat 7th 4-9%; ours 16-21% and 10-16%, and a
     7th sounded in 60% of ITALO half bars (records 37%). The Sound World now picks the band's chord colour, the
     dominants soften the way records play them, and a rootless voicing states the root. Playback-time A/B on saved
     grooves (harmSide: the scale re-applied, the plans dropped), one switch at a time (x.only), then the whole stage. */
  {
    id: 'harm-italo-g1141336',
    g: 'THE LAYERS AGREE',
    t: 'THE LAYERS AGREE · AN ITALO GROOVE: PLAIN CHORDS',
    q: 'A saved ITALO groove, the same cards on both sides. On one side the band plays soft, jazzy chords with 7ths and 9ths everywhere, as before. On the other it plays plain three-note chords, the way most Italo records do, and the chord that pulls back home loses its 7th. Hear it in the chords, the guitar and the strings. Which groove would you rather hear again?',
    kind: 'harm',
    col: 'triad',
    sides: [true, false],
    grv: 'g1141336'
  },
  {
    id: 'harm-dom-r5',
    g: 'THE LAYERS AGREE',
    t: 'THE LAYERS AGREE · YOUR GROOVE #5: THE HOME CHORD',
    q: 'Your groove #5, everything the same but the chords. Its home chord is a dominant chord: a major chord with a flat 7th on top. On one side it plays as before. On the other the 7th is left out, so the home chord is plainer and brighter. Which groove would you rather hear again?',
    kind: 'harm',
    only: 'dom',
    sides: [true, false],
    grv: 'r5'
  },
  {
    id: 'harm-dom-live',
    g: 'THE LAYERS AGREE',
    t: 'THE LAYERS AGREE · A LIVE GROOVE: THE SUS CHORD',
    q: 'A saved LIVE groove, everything the same but the chords in bars 2 and 4. On one side that chord is a full dominant chord, as before. On the other its 3rd is lifted to the 4th, the open, floating chord of a lot of Philly and Chic records. Which groove would you rather hear again?',
    kind: 'harm',
    only: 'dom',
    sides: [true, false],
    grv: 'g1077984'
  },
  {
    id: 'harm-root-r23',
    g: 'THE LAYERS AGREE',
    t: 'THE LAYERS AGREE · YOUR GROOVE #23: THE ROOT IN THE CHORDS',
    q: 'Your groove #23, everything the same but the chords. On one side they leave the chord\'s bottom note to the bass, as before: soft and floating. On the other the chords play that note too, in place of their 5th, so they sound fuller and more settled. Which groove would you rather hear again?',
    kind: 'harm',
    only: 'root',
    sides: [true, false],
    grv: 'r23'
  },
  {
    id: 'harm-col-r20',
    g: 'THE LAYERS AGREE',
    t: 'THE LAYERS AGREE · YOUR GROOVE #20: 7THS INSTEAD OF 9THS',
    q: 'Your groove #20, the same cards on both sides. On one side the band plays soft 9th chords with the chord\'s bottom note left out, as before. On the other it plays plain 7th chords, bottom note included: the funk and boogie sound. Hear it in the chords, the guitar and the strings. Which groove would you rather hear again?',
    kind: 'harm',
    only: 'col',
    col: 'seven',
    sides: [true, false],
    grv: 'r20'
  },
  /* EIGHT BARS, NOT FOUR PLUS FOUR (2026-12-18, align-to-corpus stage B, 50a2-eight-bars.js, EIGHT_OLD). After stage A
     every part but the phrase-end owner looped over two bars. Now bass, chords and guitar each change one start (move it,
     leave it out, add one) in two of bars 2, 3, 6, 7 (three in LIVE), and the hook repeats or moves one note in bar 6 or
     7 (EB_HOOK). Both sides play the new phrase ends; playback-time flags, the same saved groove and cards. The loop
     runs eight bars on both sides. Lab, 200 grooves: parts leaving their usual bar outside the phrase ends 29 -> 44%
     (records 43), bars 5-8 against 1-4 94 -> 84% alike (72), loop length of keys / guitar / bass 1.9 / 1.7 / 1.5 ->
     4.4 / 3.8 / 3.1 bars (4.8 / 3.9 / 3.2). r1 and r7 are the two grooves where Wim picked the OLD phrase ends. */
  {
    id: 'eight-house-r1',
    g: 'EIGHT BARS',
    t: 'EIGHT BARS · YOUR GROOVE #1: SMALL CHANGES IN BARS 2, 3, 6, 7',
    q: 'Your groove #1, the same cards on both sides. Let it play at least eight bars. On one side the bass, the chords and the guitar play the same two bars over and over, and only the phrase end changes. On the other each of them changes a note or two in the bars in between: a start moves, one is left out, one is added, and the second four bars are not the same as the first four. Which groove would you rather hear again?',
    kind: 'eight',
    sides: [true, false],
    grv: 'r1'
  },
  {
    id: 'eight-italo-r7',
    g: 'EIGHT BARS',
    t: 'EIGHT BARS · YOUR GROOVE #7: SMALL CHANGES IN BARS 2, 3, 6, 7',
    q: 'Your groove #7, the same cards on both sides. Let it play at least eight bars. On one side every part repeats its two bars and only the phrase end changes. On the other the bass adds a note or two in bars 6 and 7, the chords move a stab in bars 2 and 3, the guitar adds a stroke here and there and the hook adds a note in bar 7. Which groove would you rather hear again?',
    kind: 'eight',
    sides: [true, false],
    grv: 'r7'
  },
  {
    id: 'eight-live-busy',
    g: 'EIGHT BARS',
    t: 'EIGHT BARS · LIVE, A BUSY BASS: SMALL CHANGES IN BARS 2, 3, 6, 7',
    q: 'A saved LIVE groove with a busy bassline, the same cards on both sides. Let it play at least eight bars. On one side the band repeats its two bars and only the phrase end changes. On the other the bass and the guitar change a note or two in the bars in between, and the second four bars are a little busier than the first. Which groove would you rather hear again?',
    kind: 'eight',
    sides: [true, false],
    grv: 'm238570'
  },
  {
    id: 'eight-italo-strings',
    g: 'EIGHT BARS',
    t: 'EIGHT BARS · ITALO, A QUIET ONE: SMALL CHANGES IN BARS 2, 3, 6, 7',
    q: 'A saved ITALO groove, the same cards on both sides. Let it play at least eight bars. The change is small here: on one side the bass and the guitar repeat exactly, on the other the bass adds a note in bars 6 and 7 and the guitar moves a stroke in bar 3. Can you hear it, and which groove would you rather hear again?',
    kind: 'eight',
    sides: [true, false],
    grv: 'g1141336'
  },
  /* THE HOOK'S ANSWER on its own (EB_HOOK): both sides play the eight bars with the changes in bass, chords and guitar;
     only the hook's one change in bar 6 or 7 differs. The hook is the part Wim criticises most: this one is his call. */
  {
    id: 'eight-hook-r7',
    g: 'EIGHT BARS',
    t: 'EIGHT BARS · YOUR GROOVE #7: THE HOOK ANSWERS ITSELF',
    q: 'Your groove #7, the same cards and the same bass, chords and guitar on both sides. Listen to the hook in bar 7, the second time its phrase comes round. On one side it plays exactly what it played the first time. On the other it adds a note there, a small answer to itself. Which hook would you rather hear again?',
    kind: 'eighthook',
    sides: [true, false],
    grv: 'r7'
  },
  /* CALL AND RESPONSE ON TWO INSTRUMENTS (Wim, 2026-12-18: the strings play the response, replacing ANSWERS THE HOOK,
     whose long held notes lost his blind test). The hook calls; in every gap it leaves after a phrase the strings answer
     with a phrase of their own: the call's rhythm, its contour turned over (one deal in three echoed a third lower), open
     on the fifth mid-loop, home on the root at the end of the four bars (strFromHook 'answer', 24-generators.js). Only the
     strings' pattern changes: the strings sound, the level and every other part stay. ANSWERS_OLD = not dealt. Three
     saved grooves whose hook leaves room for it, one per world. */
  {
    id: 'callresp-french-r1',
    g: 'CALL AND RESPONSE',
    t: 'CALL AND RESPONSE · YOUR GROOVE #1: THE STRINGS ANSWER THE HOOK',
    q: 'Your groove #1, everything the same but the strings. On one side they play the card you were dealt. On the other they wait while the hook plays and answer each hook phrase with a short phrase of their own in the gap it leaves. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r1',
    str: { fromHook: 'answer' },
    strName: 'ANSWERS THE HOOK'
  },
  {
    id: 'callresp-italo',
    g: 'CALL AND RESPONSE',
    t: 'CALL AND RESPONSE · ITALO: THE STRINGS ANSWER THE HOOK',
    q: 'A saved ITALO groove, everything the same but the strings. On one side they play the runs they were dealt. On the other they answer the hook: a short phrase in each gap after a hook phrase, the last one coming home. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'g1141336',
    str: { fromHook: 'answer' },
    strName: 'ANSWERS THE HOOK'
  },
  {
    id: 'callresp-cosmic-r22',
    g: 'CALL AND RESPONSE',
    t: 'CALL AND RESPONSE · YOUR GROOVE #22: THE STRINGS ANSWER THE HOOK',
    q: 'Your groove #22, everything the same but the strings. On one side they hold the long note they were dealt. On the other they answer each hook phrase with a short phrase in the gap it leaves. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r22',
    str: { fromHook: 'answer' },
    strName: 'ANSWERS THE HOOK'
  },
  /* THE TALK MAP (2026-12-18, the ANSWER step stage 1; 24b-talk.js, ECHO_STACK_OLD). The band's live echo (synAnswer,
     50c-synergy.js) answered every hook gap of a dotted quarter with the hook's last notes on the strings, whatever the
     strings card had written in that gap: under ANSWERS THE HOOK two answers sounded at once (in r1 and g1141336 all six
     echoes of the eight bars landed on a written answer phrase). Now the written answer has the floor. Both sides play
     ANSWERS THE HOOK on the same saved groove; only the live echo differs. */
  {
    id: 'echo-stack-r1',
    g: 'ONE ANSWER',
    t: 'ONE ANSWER · YOUR GROOVE #1: THE ECHO STAYS OUT OF THE STRINGS\' ANSWER',
    q: 'Your groove #1 with the strings answering the hook, the same notes on both sides. On one side the band also echoes the hook\'s last notes on the strings in the same gap, on top of the answer. On the other only the answer plays. Which groove would you rather hear again?',
    kind: 'echostack',
    sides: [true, false],
    grv: 'r1',
    str: { fromHook: 'answer' },
    strName: 'ANSWERS THE HOOK'
  },
  {
    id: 'echo-stack-italo',
    g: 'ONE ANSWER',
    t: 'ONE ANSWER · ITALO: THE ECHO STAYS OUT OF THE STRINGS\' ANSWER',
    q: 'A saved ITALO groove with the strings answering the hook, the same notes on both sides. On one side the band also echoes the hook\'s last notes in the same gap, on top of the answer. On the other only the answer plays. Which groove would you rather hear again?',
    kind: 'echostack',
    sides: [true, false],
    grv: 'g1141336',
    str: { fromHook: 'answer' },
    strName: 'ANSWERS THE HOOK'
  },
  /* CALL, AIR, RESPONSE (Wim, 2026-12-18, after rating the answer phrase the same as the dealt card, "too busy": "the
     timing of call and response should be wider: the call, a bar nothing, then the response in bar 3 for example. But do
     add a few options depending"). An answer card with a spacing (24b-talk.js TALK_SPACE; strFromHook): the hook plays
     only its call bars, the strings echo the call bar's own notes in the answer bar, the bars between are air. Three
     spacings, one per saved groove. Kind strcard: the card as dealt against the spaced answer card; on the spaced side
     the hook rests outside its call bars, which is part of what is judged. WIDE_OLD = no spacing is dealt.
     STRING SOUND (Wim, 2026-12-18: "add a string patch listening session, some are not really good string sounds"):
     every strings sound against one reference on a saved groove, only the sound swapped (kind strsnd, sides = the
     two sound ids, set live by setSnd): the ten sounds that hold against SOLINA on a groove with a held or moving
     strings line, the five short sounds against PIZZICATO on a pizzicato card. Nothing ships from these by itself. */
  {
    id: 'wide-bar-r1',
    g: 'CALL, AIR, RESPONSE',
    t: 'CALL, AIR, RESPONSE · YOUR GROOVE #1: THE CALL, A BAR OF AIR, THE ANSWER',
    q: 'Your groove #1. On one side it plays as you were dealt it. On the other the hook plays only bar 1, bar 2 is left open, the strings answer with the hook\'s own notes in bar 3, and bar 4 is open again. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r1',
    str: { fromHook: 'answer', space: 'bar' },
    strName: 'A BAR APART'
  },
  {
    id: 'wide-two-italo',
    g: 'CALL, AIR, RESPONSE',
    t: 'CALL, AIR, RESPONSE · ITALO: TWO BARS OF HOOK, TWO BARS OF ANSWER',
    q: 'A saved ITALO groove. On one side it plays as it was dealt. On the other the hook plays bars 1 and 2, then rests while the strings answer with the hook\'s own notes in bars 3 and 4. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'g1141336',
    str: { fromHook: 'answer', space: 'two' },
    strName: 'TWO AND TWO'
  },
  {
    id: 'wide-last-r22',
    g: 'CALL, AIR, RESPONSE',
    t: 'CALL, AIR, RESPONSE · YOUR GROOVE #22: THE ANSWER TAKES THE LAST BAR',
    q: 'Your groove #22. On one side it plays as you were dealt it. On the other the hook plays three bars and rests in the fourth, where the strings answer with the hook\'s own notes. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r22',
    str: { fromHook: 'answer', space: 'last' },
    strName: 'THE LAST BAR'
  },
  /* ONE AND ONE and FOUR AND FOUR (Wim, 2026-12-18 evening: "add it to the handover"): the two spacings from the
     timing research, TODAY only (not dealt until he has rated them). ONE AND ONE: the call, a beat of air, the answer,
     twice in four bars (the research's groove lock, a one-beat gap). FOUR AND FOUR: the hook bars 1-4, the answer
     bars 5-8 (the 8-bar period; the strings are silent in bars 1-4). Kind strcard as the wide-* items. */
  {
    id: 'wide-one-r7',
    g: 'CALL, AIR, RESPONSE',
    t: 'CALL, AIR, RESPONSE · YOUR GROOVE #7: THE CALL, A BEAT OF AIR, THE ANSWER',
    q: 'Your groove #7. On one side it plays as you were dealt it. On the other the hook plays bar 1 and rests in bar 2: a beat after its last note the strings answer with the hook\'s own notes. Bars 3 and 4 do the same. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r7',
    str: { fromHook: 'answer', space: 'one' },
    strName: 'ONE AND ONE'
  },
  {
    id: 'wide-eight-r5',
    g: 'CALL, AIR, RESPONSE',
    t: 'CALL, AIR, RESPONSE · YOUR GROOVE #5: FOUR BARS OF HOOK, FOUR BARS OF ANSWER',
    q: 'Your groove #5. Listen to at least eight bars. On one side it plays as you were dealt it. On the other the hook plays bars 1 to 4 and the strings are quiet, then the hook rests and the strings answer with the hook\'s own notes in bars 5 to 8. Which groove would you rather hear again?',
    kind: 'strcard',
    sides: [true, false],
    grv: 'r5',
    str: { fromHook: 'answer', space: 'eight' },
    strName: 'FOUR AND FOUR'
  },
  {
    id: 'strsnd-philly',
    g: 'STRING SOUND',
    t: 'STRING SOUND · PHILLY STRINGS OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['philly', 'solina'],
    grv: 'r1'
  },
  {
    id: 'strsnd-obx',
    g: 'STRING SOUND',
    t: 'STRING SOUND · OB-X OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['obx', 'solina'],
    grv: 'r21'
  },
  {
    id: 'strsnd-juno',
    g: 'STRING SOUND',
    t: 'STRING SOUND · JUNO STRINGS OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['juno', 'solina'],
    grv: 'm238570'
  },
  {
    id: 'strsnd-polysix',
    g: 'STRING SOUND',
    t: 'STRING SOUND · POLYSIX OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['polysix', 'solina'],
    grv: 'r23'
  },
  {
    id: 'strsnd-violins',
    g: 'STRING SOUND',
    t: 'STRING SOUND · HIGH VIOLINS OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['violins', 'solina'],
    grv: 'w10'
  },
  {
    id: 'strsnd-orch',
    g: 'STRING SOUND',
    t: 'STRING SOUND · ORCH HIT OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['orch', 'solina'],
    grv: 'r7'
  },
  {
    id: 'strsnd-pstr',
    g: 'STRING SOUND',
    t: 'STRING SOUND · SOFT STRINGS OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['pstr', 'solina'],
    grv: 'r1'
  },
  {
    id: 'strsnd-pstrhi',
    g: 'STRING SOUND',
    t: 'STRING SOUND · SOFT HIGH STRINGS OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['pstrhi', 'solina'],
    grv: 'r21'
  },
  {
    id: 'strsnd-pbrsec',
    g: 'STRING SOUND',
    t: 'STRING SOUND · BRASS SECTION OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['pbrsec', 'solina'],
    grv: 'm238570'
  },
  {
    id: 'strsnd-pfmstr',
    g: 'STRING SOUND',
    t: 'STRING SOUND · GLASSY STRINGS OR SOLINA',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['pfmstr', 'solina'],
    grv: 'r23'
  },
  {
    id: 'strsnd-harp',
    g: 'STRING SOUND',
    t: 'STRING SOUND · HARP OR PIZZICATO',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['harp', 'pizz'],
    grv: 'g1077984'
  },
  {
    id: 'strsnd-glass',
    g: 'STRING SOUND',
    t: 'STRING SOUND · GLASS OR PIZZICATO',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['glass', 'pizz'],
    grv: 'g1077984'
  },
  {
    id: 'strsnd-spicc',
    g: 'STRING SOUND',
    t: 'STRING SOUND · SPICCATO OR PIZZICATO',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['spicc', 'pizz'],
    grv: 'g1077984'
  },
  {
    id: 'strsnd-marimba',
    g: 'STRING SOUND',
    t: 'STRING SOUND · MARIMBA OR PIZZICATO',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['marimba', 'pizz'],
    grv: 'g1077984'
  },
  {
    id: 'strsnd-celesta',
    g: 'STRING SOUND',
    t: 'STRING SOUND · CELESTA OR PIZZICATO',
    q: 'A saved groove, the same notes on both sides. Only the strings sound changes. Which sound do you want to hear on the strings? Pick the strong one if the other should not be dealt at all.',
    kind: 'strsnd',
    sides: ['celesta', 'pizz'],
    grv: 'g1077984'
  },
  /* SOUND QUALITY (2026-12-18, Wim: "quick ways to upgrade the sound quality"). Three engine changes, same notes on both
     sides, playback-time A/Bs. HOOK FILTER 2: the hook's ladder rebuilt zero-delay and 2x oversampled (mi-worklet.js
     Ladder2, HKZDF_OLD). HOOK WANDER: a slow random walk of pitch and cutoff on held hook notes, scaled by the patch's
     drift (HK_WALK, HKWALK_OLD). DIRT OVERSAMPLED: the bass bite and master tape drives at 2x (ovsSync, OVS_OLD).
     Headless numbers: tools/hook-params/perf-snd.txt. */
  {
    id: 'snd-hkwalk',
    g: 'SOUND QUALITY',
    t: 'SOUND QUALITY · THE HOOK WANDERS',
    q: 'A fresh groove, the same notes on both sides. On one side every held hook note sits still. On the other it wanders a tiny bit in pitch and brightness while it is held, like an old analog synth. Which hook sounds more alive?',
    kind: 'hkwalk',
    sides: [true, false],
    grv: 'f8'
  },
  /* THE FITTER (2026-12-18, the ANSWER step, stage 2; 24b-talk.js ansFit / ansFitClash, 50i-strpass.js). kind ansfit: a
     fresh groove, the band as it ships; with ANSFIT_OFF the strings play as before, without it a strings entry never
     starts inside a sounding hook note (moved an 8th or left out), the TRILL holds under the hook and shakes in its
     gaps, and a held strings tone a semitone or a tone from a held hook note moves to a chord tone. Only the strings differ. */
  {
    id: 'ansfit-f20-italo',
    g: 'THE FITTER',
    t: 'THE FITTER · ITALO: THE STRINGS AROUND THE HOOK',
    q: 'A new ITALO groove. The hook is the same on both sides. On one side the strings play as before. On the other they fit around the hook: a string note never starts in the middle of a hook note, and a held string note moves off a note right next to the hook\'s. Which groove would you rather hear again?',
    kind: 'ansfit',
    sides: [true, false],
    grv: 'f20'
  },
  {
    id: 'ansfit-f9-french',
    g: 'THE FITTER',
    t: 'THE FITTER · FRENCH: THE VIOLIN RISE WAITS FOR THE HOOK',
    q: 'A new FRENCH groove. The hook is the same on both sides. On one side the strings play as before. On the other a string note never starts in the middle of a hook note: it waits an 8th, or starts together with the hook. Which groove would you rather hear again?',
    kind: 'ansfit',
    sides: [true, false],
    grv: 'f9'
  },
  {
    id: 'ansfit-f16-live',
    g: 'THE FITTER',
    t: 'THE FITTER · LIVE: THE ANSWER FALL AROUND THE HOOK',
    q: 'A new LIVE groove. The hook is the same on both sides. On one side the strings play as before. On the other they fit around the hook: no string note starts in the middle of a hook note, and a held string note moves off a note right next to the hook\'s. Which groove would you rather hear again?',
    kind: 'ansfit',
    sides: [true, false],
    grv: 'f16'
  },
  /* THE ANSWER STEP (2026-12-18, stage 3; 24b-talk.js ANS_WORLD / ansGapsPick / ansHalfB, strFromHook's new ways, lane
     file docs/handoffs/answer-step.md). Four items swap the strings card on a fresh groove: as dealt on one side, a way
     of responding on the other (kind 'answay', the card made from the hook, through the fitter; the rest of the
     groove as dealt). One judges the step's two rules on the answer card the groove was dealt (kind 'ansstep',
     ANSWER_OLD): bars 1-4 end open and bars 5-8 come home turned the other way, not every gap answered. */
  {
    id: 'answay-hold-f22-live',
    g: 'THE ANSWER STEP',
    t: 'THE ANSWER STEP · LIVE: HOLDS, THEN ANSWERS',
    q: "A new LIVE groove. On one side the strings play the card it was dealt. On the other they hold one long note under each hook phrase and answer it once, at the end of the four bars, with the hook's own notes. Which groove would you rather hear again?",
    kind: 'answay',
    sides: [true, false],
    grv: 'f22',
    str: { fromHook: 'hold' }
  },
  {
    id: 'answay-shadow-f23-italo',
    g: 'THE ANSWER STEP',
    t: 'THE ANSWER STEP · ITALO: SHADOWS THE HOOK',
    q: "A new ITALO groove. On one side the strings play the card it was dealt. On the other they play under the hook's longer notes, a third below, and rest when it rests; in bars 7 and 8 they move to a sixth below. Which groove would you rather hear again?",
    kind: 'answay',
    sides: [true, false],
    grv: 'f23',
    str: { fromHook: 'shadow' }
  },
  {
    id: 'answay-stabs-f18-french',
    g: 'THE ANSWER STEP',
    t: 'THE ANSWER STEP · FRENCH: STABS IN SOME GAPS',
    q: "A new FRENCH groove. On one side the strings play the card it was dealt. On the other they play two short stabs, only in the hook's last gap of the four bars (before, they stabbed in every gap). Which groove would you rather hear again?",
    kind: 'answay',
    sides: [true, false],
    grv: 'f18',
    str: { fromHook: 'stabs' }
  },
  {
    id: 'answay-trade-f7-live',
    g: 'THE ANSWER STEP',
    t: 'THE ANSWER STEP · LIVE: TRADES, THEN JOINS',
    q: 'A new LIVE groove. On one side the strings play the card it was dealt. On the other they answer the hook once in bar 2, then play together with it in bar 4 (in bars 7 and 8 the second time round). Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f7',
    str: { fromHook: 'trade' }
  },
  {
    id: 'ansstep-f15-french',
    g: 'THE ANSWER STEP',
    t: 'THE ANSWER STEP · FRENCH: THE ANSWER IN BAR 8 COMES HOME',
    q: 'A new FRENCH groove. The strings answer the hook in bar 4 on both sides. On one side they answer the same way in bar 8 and end on the home note both times. On the other the answer in bar 4 stays open (it ends on the fifth), and the one in bar 8 turns the other way and comes home. Which groove would you rather hear again?',
    kind: 'ansstep',
    sides: [true, false],
    grv: 'f15',
    str: { fromHook: 'answer', space: 'last' }
  },
  /* THE SEATS (2026-12-18, stage 4; 24b-talk.js ANS_SEATS, strBrass in 24-generators.js): BRASS STABS, the first seat,
     against the card each fresh groove was dealt (kind 'answay': the brass card brings the BRASS SECTION sound, the
     dealt side keeps the groove's own strings sound; the rest of the groove as dealt). */
  {
    id: 'seat-brass-f25-live',
    g: 'THE SEATS',
    t: 'THE SEATS · LIVE: BRASS STABS ANSWER THE HOOK',
    q: 'A new LIVE groove. On one side the strings play the card it was dealt. On the other a brass section answers the hook instead: short stabs, a 16th ahead of the beat, in the hook\'s gaps; the last stab of the eight bars falls off. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f25',
    str: { fromHook: 'brass' }
  },
  {
    id: 'seat-brass-f32-italo',
    g: 'THE SEATS',
    t: 'THE SEATS · ITALO: BRASS STABS ANSWER THE HOOK',
    q: 'A new ITALO groove. On one side the strings play the card it was dealt. On the other a brass section answers the hook instead: short stabs, a 16th ahead of the beat, in the hook\'s gaps; the last stab of the eight bars falls off. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f32',
    str: { fromHook: 'brass' }
  },
  /* THE SEATS II (2026-12-19; 24b-talk.js ANS_SEATS / SEATS_OFF, strSeat in 24-generators.js): ORGAN STABS, GUITAR
     LICK and SYNTH ARP, each able to appear in all four styles (Wim), each against the card its fresh groove was dealt
     (kind 'answay', the seat card bringing its own sound). The arp is heard in LIVE here: no free ITALO groove has
     gaps (f29 has none). */
  {
    id: 'seat-keys-f27-french',
    g: 'THE SEATS',
    t: 'THE SEATS · FRENCH: ORGAN STABS ANSWER THE HOOK',
    q: 'A new FRENCH groove. On one side the strings play the card it was dealt. On the other an organ answers the hook instead: two short chord stabs, a dotted 8th apart, in the hook\'s last gap of the four bars. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f27',
    str: { fromHook: 'keys' }
  },
  {
    id: 'seat-lick-f4-live',
    g: 'THE SEATS',
    t: 'THE SEATS · LIVE: A GUITAR LICK ANSWERS THE HOOK',
    q: 'A new LIVE groove. On one side the strings play the card it was dealt. On the other a single-note guitar lick answers the hook in its gaps (three 16ths on the chord\'s notes); the last lick of the eight bars ends on the home note. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f4',
    str: { fromHook: 'lick' }
  },
  {
    id: 'seat-arp-f31-live',
    g: 'THE SEATS',
    t: 'THE SEATS · LIVE: A SYNTH ARP ANSWERS THE HOOK',
    q: 'A new LIVE groove. On one side the strings play the card it was dealt. On the other a synth plays the chord broken up in 16ths in the hook\'s gaps; the last one of the eight bars runs down to the home note. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f31',
    str: { fromHook: 'arp' }
  },
  /* THE SYNTH ARP IN ITALO (Wim, 2026-12-20: "Italo test"). The arp seat lost its one blind test on a LIVE groove
     (seat-arp-f31-live) and ARPSEAT_OFF switched it off in every style, but ITALO is the style it was built for (its
     home seat there). Two fresh ITALO grooves, one per pack: a win puts the arp back in the ITALO deal, a loss deletes
     the seat. */
  {
    id: 'seat-arp-f107-italo',
    g: 'THE SEATS',
    t: 'THE SEATS · ITALO: A SYNTH ARP ANSWERS THE HOOK',
    q: 'A new ITALO groove (MUNICH). On one side the strings play the card it was dealt. On the other a synth plays the chord broken up in 16ths in the hook\'s gaps; the last one of the eight bars runs down to the home note. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f107',
    str: { fromHook: 'arp' }
  },
  {
    id: 'seat-arp-f110-italo',
    g: 'THE SEATS',
    t: 'THE SEATS · ITALO: A SYNTH ARP ANSWERS THE HOOK (2)',
    q: 'Another new ITALO groove (ITALO pack). On one side the strings play the card it was dealt. On the other a synth plays the chord broken up in 16ths in the hook\'s gaps. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f110',
    str: { fromHook: 'arp' }
  },
  /* RECORD FIT stage 3 (2026-12-19; 47-groove.js RFIT3, rfit3Terms): the dealer's interlock and whole-groove syncopation
     rules. A deal-time A/B (TN_TRANS: side B = side A's groove with only the guitar from B's own deal); seeded deals where
     the rules change the dealt guitar only (keys and hook the same; found through tnSetup's own deal, checked by
     record_fit_stage3_dealer_rules): philly 11 (LIVE), rink 24 (BOOGIE), munich 31 (ITALO). A dealt item, not a saved groove: the fresh-groove rule does not apply. */
  {
    id: 'rfdeal-gtr-live',
    g: 'RECORD FIT',
    t: 'RECORD FIT · LIVE: THE GUITAR LOCKS WITH THE BAND',
    q: 'A new LIVE groove. Only the guitar differs. On one side the dealer picked it as before; on the other it also asked how the guitar lands with the band (records land more parts together and play a little less off the beat). Which groove would you rather hear again?',
    kind: 'rfdeal',
    sides: [true, false],
    seed: 11,
    pack: 'philly'
  },
  {
    id: 'rfdeal-gtr-boogie',
    g: 'RECORD FIT',
    t: 'RECORD FIT · BOOGIE: THE GUITAR LOCKS WITH THE BAND',
    q: 'A new BOOGIE groove. Only the guitar differs. On one side the dealer picked it as before; on the other it also asked how the guitar lands with the band (records land more parts together and play a little less off the beat). Which groove would you rather hear again?',
    kind: 'rfdeal',
    sides: [true, false],
    seed: 24,
    pack: 'rink'
  },
  {
    id: 'rfdeal-gtr-italo',
    g: 'RECORD FIT',
    t: 'RECORD FIT · ITALO: THE GUITAR LOCKS WITH THE BAND',
    q: 'A new ITALO groove. Only the guitar differs. On one side the dealer picked it as before; on the other it also asked how the guitar lands with the band (records land more parts together and play a little less off the beat). Which groove would you rather hear again?',
    kind: 'rfdeal',
    sides: [true, false],
    seed: 31,
    pack: 'munich'
  },
  /* RECORD FIT stage 4 step 2 (2026-12-19; 47g-rfit-hook.js): the judge on the hook deal. Deal-time A/B (TN_TRANS: side B =
     side A's groove with only the hook from B's own deal), dealt on the band as it ships. Seeds where the judge changes the
     first hook card and nothing else, every part sounding (tools/harness/tests/record-fit-hook.test.mjs; Node, a fresh app):
     philly 11 LIVE (MOVE STAB -> HOUSE PIANO STABS), philly 32 BOOGIE (STRING RUN -> GROWN), philly 13 ITALO (FUNKY MELODY
     -> HOUSE PIANO STABS), paris 23 FRENCH (GROWN -> CALL LICK SPARSE). They deal from a neutral desk (tnSetup), so the same cards
     come back on every visit. A dealt item, not a saved groove: the fresh-groove rule does not apply. */
  {
    id: 'rfhook-live',
    g: 'RECORD FIT',
    t: 'RECORD FIT · LIVE: THE RECORDS PICK THE HOOK',
    q: 'A new LIVE groove. Only the hook differs. On one side the dealer picked the hook as before; on the other it first played its best few hook cards with your band and asked the records which one sits most like a real record. (A strings card made from the hook follows whichever hook plays.) Which groove would you rather hear again?',
    kind: 'rfhook',
    sides: [true, false],
    seed: 11,
    pack: 'philly'
  },
  {
    id: 'rfhook-boogie',
    g: 'RECORD FIT',
    t: 'RECORD FIT · BOOGIE: THE RECORDS PICK THE HOOK',
    q: 'A new BOOGIE groove. Only the hook differs. On one side the dealer picked the hook as before; on the other it first played its best few hook cards with your band and asked the records which one sits most like a real record. (A strings card made from the hook follows whichever hook plays.) Which groove would you rather hear again?',
    kind: 'rfhook',
    sides: [true, false],
    seed: 32,
    pack: 'philly'
  },
  {
    id: 'rfhook-italo',
    g: 'RECORD FIT',
    t: 'RECORD FIT · ITALO: THE RECORDS PICK THE HOOK',
    q: 'A new ITALO groove. Only the hook differs. On one side the dealer picked the hook as before; on the other it first played its best few hook cards with your band and asked the records which one sits most like a real record. (A strings card made from the hook follows whichever hook plays.) Which groove would you rather hear again?',
    kind: 'rfhook',
    sides: [true, false],
    seed: 13,
    pack: 'philly'
  },
  {
    id: 'rfhook-french',
    g: 'RECORD FIT',
    t: 'RECORD FIT · FRENCH: THE RECORDS PICK THE HOOK',
    q: 'A new FRENCH groove. Only the hook differs. On one side the dealer picked the hook as before; on the other it first played its best few hook cards with your band and asked the records which one sits most like a real record. (A strings card made from the hook follows whichever hook plays.) Which groove would you rather hear again?',
    kind: 'rfhook',
    sides: [true, false],
    seed: 23,
    pack: 'paris'
  },
  /* RECORD FIT stage 4 step 3 (2026-12-21; 47i-rfit-parts.js): the judge on a REDEAL of the other parts. The dealt groove
     stands; each item then redeals one part exactly as NEW CARDS does (the real redealReturn, dice reseeded from the item,
     so both sides mint the same candidates) and plays the top new card: side A with the judge ranking the candidates
     against the whole band, side B blind. Seeds where the judge changes the top new card and nothing else, every part
     sounding (tools/lab/rfredeal-find.mjs through the real tnSetup; guard record-fit-redeal.test.mjs): KEYS munich 4 FRENCH
     (TENSION -> MOODY), GUITAR philly 5 COSMIC (ON THE AND -> STAB & SPACE), STRINGS philly 2 ITALO (BORROWED ->
     COUNTERS THE HOOK), BASS munich 5 COSMIC (TIGHT FUNK 8 -> STRUT GROOVE 13). THE BASS ITEM IS A BUNDLE
     (2026-12-21, Wim: judged redeal only, first deals untouched): a bass deal score is NaN everywhere else
     (fitScoreIn's register-lane table has no bass entry), so the bass's judged side is the fit ranking of the
     redeal pool AND the records judge together, where the other three items isolate the judge alone — the
     item's question says so. They deal from a neutral desk
     (tnSetup), so the same cards come back on every visit.
     A dealt item, not a saved groove: the fresh-groove rule does not apply. */
  {
    id: 'rfredeal-keys',
    g: 'RECORD FIT',
    t: 'RECORD FIT · FRENCH: THE RECORDS REDEAL THE CHORDS',
    q: 'A new FRENCH groove, and its chords were dealt again, the way NEW CARDS deals them when you go back to a part. On one side the first new chords card was dealt as before; on the other the dealer first played its best few chords cards with your band and asked the records which one sits most like a real record. Only the chords card differs — the rest of the band plays its own cards over whichever chords come up, as it does in the app. Which groove would you rather hear again?',
    kind: 'rfredeal',
    sides: [true, false],
    seed: 4,
    pack: 'munich',
    part: 'keys'
  },
  {
    id: 'rfredeal-chank',
    g: 'RECORD FIT',
    t: 'RECORD FIT · COSMIC: THE RECORDS REDEAL THE GUITAR',
    q: 'A new COSMIC groove, and its guitar was dealt again, the way NEW CARDS deals it when you go back to a part. On one side the first new guitar card was dealt as before; on the other the dealer first played its best few guitar cards with your band and asked the records which one sits most like a real record. Only the guitar differs. Which groove would you rather hear again?',
    kind: 'rfredeal',
    sides: [true, false],
    seed: 5,
    pack: 'philly',
    part: 'chank'
  },
  {
    id: 'rfredeal-hstr',
    g: 'RECORD FIT',
    t: 'RECORD FIT · ITALO: THE RECORDS REDEAL THE STRINGS',
    q: 'A new ITALO groove, and its strings were dealt again, the way NEW CARDS deals them when you go back to a part. On one side the first new strings card was dealt as before; on the other the dealer first played its best few strings cards with your band and asked the records which one sits most like a real record. Only the strings differ. Which groove would you rather hear again?',
    kind: 'rfredeal',
    sides: [true, false],
    seed: 2,
    pack: 'philly',
    part: 'hstr'
  },
  {
    id: 'rfredeal-bass',
    g: 'RECORD FIT',
    t: 'RECORD FIT · COSMIC: THE RECORDS REDEAL THE BASS',
    q: 'A new COSMIC groove, and its bass was dealt again, the way NEW CARDS deals it when you go back to a part. On one side the first new bass card was dealt as before — a blind pick, the way the bass is always dealt. On the other the dealer first scored its bass cards for how they fit this band — a fit score the bass only ever gets here, on a redeal, never on a first deal — and let the records judge the best few. Only the bass differs. Which groove would you rather hear again?',
    kind: 'rfredeal',
    sides: [true, false],
    seed: 5,
    pack: 'munich',
    part: 'bass'
  },
  /* THE VOCAL HAS THE FLOOR (2026-12-19, ANSWER lane stage 5; 24b-talk.js voxFloorRest, playStr's hold, VOXFLOOR_OFF). A
     playback-time A/B over YOUR vocal pads (S.vox is session state, not part of the groove; as BIG MIC): record or dig a
     vocal first. Fresh groove f29 (ITALO, its strings card HOLDS, THEN ANSWERS). */
  {
    id: 'vox-floor-f29-italo',
    g: 'VOCALS',
    t: 'VOCALS · THE HOOK MAKES ROOM FOR YOUR VOCAL',
    q: 'Put a vocal on a pad first (THE BOOTH, SING or the crate). Same groove and same vocal both sides. On one side the hook goes quiet note by note wherever you sing, and the strings keep answering over you. On the other the hook rests or plays whole phrases, answering you in your gaps, and the strings hold one note under your voice. Which sounds more like one band?',
    kind: 'voxfloor',
    sides: [true, false],
    grv: 'f29'
  },
  /* FILTER MOVES THE LADDER (2026-12-18, 43-mi.js fladOn/fladMul/lpfChan, FLAD_OLD). Both sides have the hook's FILTER knob
     at the same spot; on one it closes/opens only the tone filter after the voice (as before), on the other it moves the
     synth's own ladder (resonance and envelope ride along). lpfR = the knob's position as a ratio of its home. */
  {
    id: 'snd-flad-dark',
    g: 'SOUND QUALITY',
    t: 'SOUND QUALITY · HOOK FILTER TURNED DOWN',
    q: "A fresh groove, the same notes on both sides, the hook's FILTER knob turned down to dark on both. One side darkens it with a tone filter after the synth (as before); on the other the synth's own filter closes, like on a real synth. Which dark hook sounds better?",
    kind: 'flad',
    sides: [true, false],
    lpfR: 0.35,
    grv: 'f6'
  },
  {
    id: 'snd-flad-open',
    g: 'SOUND QUALITY',
    t: 'SOUND QUALITY · HOOK FILTER TURNED UP',
    q: "A fresh groove, the same notes on both sides, the hook's FILTER knob turned up to bright on both. One side only opens a tone filter after the synth (as before); on the other the synth's own filter opens, so the sweep and the resonance move up too. Which bright hook sounds better?",
    kind: 'flad',
    sides: [true, false],
    lpfR: 2.5,
    grv: 'f3'
  },
  /* MIX VOICED TO THE ANALYZER CORPUS (2026-12-18, Wim: "reassess the mix levels by using the analyzer corpus";
     docs/mix-corpus-2026-12-18.md). The 20 frozen grooves measured the Song Analyzer's way against its 28 records: the
     kick's sub owned the low end, the bass's octave and the warmth band thin, the low mids thick, the top bright, the
     sides wide. One set of offsets (MIXC in 40-audio.js), loudness-matched. Playback-time A/B on MIXC_OLD (mixcSet).
     Same notes both sides, one fresh groove per world. */
  {
    id: 'mixc-live',
    g: 'MIX',
    t: 'MIX · VOICED TO THE RECORDS (LIVE)',
    q: 'A fresh groove, same notes, same loudness. One side is the mix as it was. On the other the bass is fuller and owns the low end (the kick’s deepest sub a little lower), the low mids are cleaner, the top a touch darker and the stereo a little narrower, as measured on the reference records. Which mix sounds more like a record you love?',
    kind: 'mixc',
    sides: [true, false],
    grv: 'f1'
  },
  {
    id: 'mixc-italo',
    g: 'MIX',
    t: 'MIX · VOICED TO THE RECORDS (ITALO)',
    q: 'A fresh ITALO groove, the same change: the mix as it was against the mix voiced to the records (fuller bass, less kick sub, cleaner low mids, slightly darker and narrower). Which would you rather hear again?',
    kind: 'mixc',
    sides: [true, false],
    grv: 'f11'
  },
  {
    id: 'mixc-french',
    g: 'MIX',
    t: 'MIX · VOICED TO THE RECORDS (FRENCH)',
    q: 'A fresh FRENCH groove, the same change. Listen on the speaker you use most (earbuds or the phone itself): which mix carries the bassline and the band better?',
    kind: 'mixc',
    sides: [true, false],
    grv: 'f21'
  },
  /* RECORD FIT, stage 2 (2026-12-18; lane docs/handoffs/record-fit.md): three moves toward what the records do, each a
     playback-time A/B on a fresh groove, same notes elsewhere. KEYS UP (00b-spread.js keysUpVoice, KEYSUP_OFF): the keys'
     chords close up above C4, out of the guitar's octave. STRING VOICINGS (50i2-strvox.js, STRVOX_OFF): a strings line
     note of an 8th or longer brings one or two chord tones under it. HOOK OCTAVES (42-voices.js hookOctAuto, HOOKOCT_OFF):
     a hook card without a double plays itself an octave up (down when it sits high), level-matched. */
  {
    id: 'keysup-f10-live',
    g: 'RECORD FIT',
    t: 'RECORD FIT · LIVE: THE KEYS ABOVE THE GUITAR',
    q: "A fresh LIVE groove. Only the keys differ. On one side the chords sit where they were, in the same octave as the guitar. On the other they sit higher, closed up above it, still under the hook. Which groove sounds more like a record?",
    kind: 'keysup',
    sides: [true, false],
    grv: 'f10'
  },
  {
    id: 'keysup-f17-italo',
    g: 'RECORD FIT',
    t: 'RECORD FIT · ITALO: THE KEYS ABOVE THE GUITAR',
    q: "A fresh ITALO groove, the same change: the keys where they were, or higher and closed up, out of the guitar's way. Which would you rather hear again?",
    kind: 'keysup',
    sides: [true, false],
    grv: 'f17'
  },
  {
    id: 'strvox-f28-live',
    g: 'RECORD FIT',
    t: 'RECORD FIT · LIVE: THE STRING LINE IN PARTS',
    q: "A fresh LIVE groove. Only the strings differ. On one side the string line plays one note at a time, as before. On the other its longer notes are voiced: a third or a sixth (sometimes one more chord note) plays under the tune, like a string section. Which groove sounds better?",
    kind: 'strvox',
    sides: [true, false],
    grv: 'f28'
  },
  {
    id: 'strvox-f26-italo',
    g: 'RECORD FIT',
    t: 'RECORD FIT · ITALO: THE STRING LINE IN PARTS',
    q: "A fresh ITALO groove, the same change: the string line on its own, or with chord notes under its longer notes. Which would you rather hear again?",
    kind: 'strvox',
    sides: [true, false],
    grv: 'f26'
  },
  {
    id: 'hookoct-f14-italo',
    g: 'RECORD FIT',
    t: 'RECORD FIT · ITALO: THE HOOK IN OCTAVES',
    q: "A fresh ITALO groove, the same notes and the same loudness. On one side the hook plays with its quiet partner sound, as before. On the other it plays itself in octaves, like two players on the record. Which hook sounds better?",
    kind: 'hookoct',
    sides: [true, false],
    grv: 'f14'
  },
  {
    id: 'hookoct-f24-french',
    g: 'RECORD FIT',
    t: 'RECORD FIT · FRENCH: THE HOOK IN OCTAVES',
    q: "A fresh FRENCH groove, the same change: the hook with its partner sound, or doubled an octave by itself. Which would you rather hear again?",
    kind: 'hookoct',
    sides: [true, false],
    grv: 'f24'
  },
  /* THE HOOK GENERATOR, batch 1 (2026-12-19, docs/handoffs/hook-generator.md, tools/hookgen): hook cards written in the lab
     (phrase skeletons, rhythm cells, key-step pitches with chord notes on the beats), filtered for portability across
     every scale, note faults, the records' phrase numbers and RECORD FIT, then put on fresh grooves f33..f47 where they
     measured no worse than the dealt hook (tools/hookgen/assign.py). Side B = the frozen groove with only its hook card
     swapped for the candidate (hookGenSide); the hook keeps the groove's sound and echo. The candidates live in
     21b-hook-gen.js and are never dealt: nothing changes for users until Wim picks. */
  {
    id: 'hookgen-f34-live-172',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: RIFF',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f34',
    cand: 'GEN LIVE 172'
  },
  {
    id: 'hookgen-f34-live-208',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: LINE',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: one long line over three bars, then a short tag. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f34',
    cand: 'GEN LIVE 208'
  },
  {
    id: 'hookgen-f37-live-210',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: MELODY',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f37',
    cand: 'GEN LIVE 210'
  },
  {
    id: 'hookgen-f37-live-215',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: MELODY',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f37',
    cand: 'GEN LIVE 215'
  },
  {
    id: 'hookgen-f43-live-194',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: RIFF',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f43',
    cand: 'GEN LIVE 194'
  },
  {
    id: 'hookgen-f43-live-253',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: RIFF',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f43',
    cand: 'GEN LIVE 253'
  },
  {
    id: 'hookgen-f46-live-111',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: MELODY',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f46',
    cand: 'GEN LIVE 111'
  },
  {
    id: 'hookgen-f46-live-135',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · LIVE: MELODY',
    q: 'A new LIVE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f46',
    cand: 'GEN LIVE 135'
  },
  {
    id: 'hookgen-f35-italo-248',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · ITALO: RIFF',
    q: 'A new ITALO groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f35',
    cand: 'GEN ITALO 248'
  },
  {
    id: 'hookgen-f35-italo-029',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · ITALO: RIFF',
    q: 'A new ITALO groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f35',
    cand: 'GEN ITALO 029'
  },
  {
    id: 'hookgen-f44-italo-007',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · ITALO: LINE',
    q: 'A new ITALO groove. One side plays the hook card it was dealt; the other a new hook written by the generator: one long line over three bars, then a short tag. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f44',
    cand: 'GEN ITALO 007'
  },
  {
    id: 'hookgen-f47-italo-151',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · ITALO: RIFF',
    q: 'A new ITALO groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f47',
    cand: 'GEN ITALO 151'
  },
  {
    id: 'hookgen-f47-italo-089',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · ITALO: ARP',
    q: 'A new ITALO groove. One side plays the hook card it was dealt; the other a new hook written by the generator: the chord broken up in a running figure that follows the chords. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f47',
    cand: 'GEN ITALO 089'
  },
  {
    id: 'hookgen-f33-french-092',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: MELODY',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f33',
    cand: 'GEN FRENCH 092'
  },
  {
    id: 'hookgen-f33-french-103',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: MELODY',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f33',
    cand: 'GEN FRENCH 103'
  },
  {
    id: 'hookgen-f36-french-166',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: MELODY',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f36',
    cand: 'GEN FRENCH 166'
  },
  {
    id: 'hookgen-f36-french-227',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: RIFF',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f36',
    cand: 'GEN FRENCH 227'
  },
  {
    id: 'hookgen-f39-french-212',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: RIFF',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f39',
    cand: 'GEN FRENCH 212'
  },
  {
    id: 'hookgen-f39-french-074',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: RIFF',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a one-bar riff played three times; the fourth bar turns. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f39',
    cand: 'GEN FRENCH 074'
  },
  {
    id: 'hookgen-f42-french-198',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: MELODY',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: a call in bars 1-2 and its answer on the same rhythm in bars 3-4, ending differently. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f42',
    cand: 'GEN FRENCH 198'
  },
  {
    id: 'hookgen-f45-french-269',
    g: 'THE HOOK GENERATOR',
    t: 'NEW HOOK · HOUSE: LINE',
    q: 'A new HOUSE groove. One side plays the hook card it was dealt; the other a new hook written by the generator: one long line over three bars, then a short tag. Same sound, same band (strings that answer the hook answer whichever hook plays). Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f45',
    cand: 'GEN FRENCH 269'
  },
  /* THE GLUE (2026-12-19, docs/handoffs/glue.md; fresh grooves f48..f56 dealt before the glue, 48e-fresh-grooves-48.js).
     Piece 1, A BED IN EVERY GROOVE (47-groove.js bedStep, BED_OFF): a deal-time rule, judged on a frozen groove whose keys
     hold nothing and whose strings card holds nothing: the dealt strings card against a holding card the dealer now offers
     there (the answay swap, as the seats were judged). */
  {
    id: 'glue-bed-f52-live',
    g: 'THE GLUE',
    t: 'THE GLUE · LIVE: A BED UNDER THE BAND',
    q: 'A new LIVE groove where the keys only stab and nothing holds under the band. On one side the strings part plays the card it was dealt (a guitar lick in the hook\'s gaps). On the other it holds a long note under the hook and answers in some gaps, so something always sustains. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f52',
    str: { fromHook: 'hold' }
  },
  {
    id: 'glue-bed-f53-italo',
    g: 'THE GLUE',
    t: 'THE GLUE · ITALO: A BED UNDER THE BAND',
    q: 'A new ITALO groove where the keys only stab and nothing holds under the band. On one side the strings part plays the card it was dealt (a synth arp in the hook\'s gaps). On the other the strings hold one long note under each hook phrase, so something always sustains. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f53',
    str: { fromHook: 'with' }
  },
  /* Piece 2, SHARED PUSHES (24b-talk.js talkPushes / pushPat, PUSH_OFF): playback-time, read per step. */
  {
    id: 'glue-push-f49-live',
    g: 'THE GLUE',
    t: 'THE GLUE · LIVE: THE BAND PUSHES TOGETHER',
    q: 'A new LIVE groove. On one side every part plays its bar lines as dealt. On the other, about once every two bars, bass, keys and guitar land the next bar\'s first note a 16th early, together, and hold it into the bar (the same notes, an anticipation). Which groove would you rather hear again?',
    kind: 'glupush',
    sides: [true, false],
    grv: 'f49'
  },
  {
    id: 'glue-push-f50-italo',
    g: 'THE GLUE',
    t: 'THE GLUE · ITALO: THE BAND PUSHES TOGETHER',
    q: 'A new ITALO groove. On one side every part plays its bar lines as dealt. On the other, about once every two bars, bass, keys and guitar land the next bar\'s first note a 16th early, together, and hold it into the bar (the same notes, an anticipation). Which groove would you rather hear again?',
    kind: 'glupush',
    sides: [true, false],
    grv: 'f50'
  },
  {
    id: 'glue-push-f48-french',
    g: 'THE GLUE',
    t: 'THE GLUE · HOUSE: THE BAND PUSHES TOGETHER',
    q: 'A new HOUSE groove. On one side every part plays its bar lines as dealt. On the other, about once every two bars, bass, keys and guitar land the next bar\'s first note a 16th early, together, and hold it into the bar (the same notes, an anticipation). Which groove would you rather hear again?',
    kind: 'glupush',
    sides: [true, false],
    grv: 'f48'
  },
  /* Piece 3, THE BASS HOLDS LONGER (22-pattern-libraries.js bassHold, BASSHOLD_OFF): the bass rebuilt from its card. */
  {
    id: 'glue-bass-f55-live',
    g: 'THE GLUE',
    t: 'THE GLUE · LIVE: THE BASS HOLDS ON',
    q: 'A new LIVE groove, the same bass notes on both sides. On one side the bass leaves its short gaps (silent about half the time). On the other a note before a short gap holds into the next note, never past a chord change. Which groove would you rather hear again?',
    kind: 'basshold',
    sides: [true, false],
    grv: 'f55'
  },
  {
    id: 'glue-bass-f38-italo',
    g: 'THE GLUE',
    t: 'THE GLUE · ITALO: THE BASS HOLDS ON',
    q: 'A new ITALO groove, the same bass notes on both sides. On one side the bass leaves its short gaps. On the other a note before a short gap holds into the next note, never past a chord change; a repeated pump note stays clipped. Which groove would you rather hear again?',
    kind: 'basshold',
    sides: [true, false],
    grv: 'f38'
  },
  {
    id: 'glue-bass-f51-french',
    g: 'THE GLUE',
    t: 'THE GLUE · HOUSE: THE BASS HOLDS ON',
    q: 'A new HOUSE groove, the same bass notes on both sides. On one side the bass leaves its short gaps. On the other a note before a gap of up to an 8th holds into the next note, never past a chord change. Which groove would you rather hear again?',
    kind: 'basshold',
    sides: [true, false],
    grv: 'f51'
  },
  /* THE LOCK PASS (24b-talk.js lockPat, LOCKPASS_OFF): playback-time, read per step. */
  {
    id: 'lock-f40-live',
    g: 'THE LOCK PASS',
    t: 'THE LOCK PASS · LIVE: THE BAND LOCKS',
    q: "A new LIVE groove, the same cards and notes on both sides. On one side every part plays its card's timing as dealt. On the other, each layer adapts the ones before it: a note a 16th next to a later part's start moves onto it (the keys onto the guitar and the hook, the bass onto the keys), and a keys or guitar note holds up to the next part's entry. Never a pitch, never a note on the beat. Which groove would you rather hear again?",
    kind: 'lockpass',
    sides: [true, false],
    grv: 'f40'
  },
  {
    id: 'lock-f56-italo',
    g: 'THE LOCK PASS',
    t: 'THE LOCK PASS · ITALO: THE BAND LOCKS',
    q: "A new ITALO groove, the same cards and notes on both sides. On one side every part plays its card's timing as dealt. On the other, each layer adapts the ones before it: a note a 16th next to a later part's start moves onto it (the keys onto the guitar and the hook, the bass onto the keys), and a keys or guitar note holds up to the next part's entry. Never a pitch, never a note on the beat. Which groove would you rather hear again?",
    kind: 'lockpass',
    sides: [true, false],
    grv: 'f56'
  },
  {
    id: 'lock-f30-french',
    g: 'THE LOCK PASS',
    t: 'THE LOCK PASS · HOUSE: THE BAND LOCKS',
    q: "A new HOUSE groove, the same cards and notes on both sides. On one side every part plays its card's timing as dealt. On the other, each layer adapts the ones before it: a note a 16th next to a later part's start moves onto it (the keys onto the guitar and the hook, the bass onto the keys), and a keys or guitar note holds up to the next part's entry. Never a pitch, never a note on the beat. Which groove would you rather hear again?",
    kind: 'lockpass',
    sides: [true, false],
    grv: 'f30'
  },
  /* PHASE 4b SHAPE CARDS, step 1 (47h-shapefill.js, SHAPEFILL_ON): the library card's pitches written for the groove, playback-time. */
  {
    id: 'shape-f67-live',
    g: 'SHAPE CARDS',
    t: 'SHAPE CARDS · LIVE: THE HOOK WRITTEN FOR THIS GROOVE',
    q: "A new LIVE groove, the same cards on both sides, the hook card VOCAL HOOK. On one side the hook plays the notes written on the card. On the other it keeps the card's rhythm and shape (where it goes up, down or repeats, where it lands) and its notes are written again for this groove's own scale and chords: landing notes on the chord the band plays, steps where the card skipped and the scale allows, no note held into a chord it rubs against. Strings that answer the hook answer whichever plays. Which groove would you rather hear again?",
    kind: 'shapefill',
    sides: [true, false],
    grv: 'f67'
  },
  {
    id: 'shape-f41-italo',
    g: 'SHAPE CARDS',
    t: 'SHAPE CARDS · ITALO: THE HOOK WRITTEN FOR THIS GROOVE',
    q: "A new ITALO groove, the same cards on both sides, the hook card HORN LINE. On one side the hook plays the notes written on the card. On the other it keeps the card's rhythm and shape (where it goes up, down or repeats, where it lands) and its notes are written again for this groove's own scale and chords: landing notes on the chord the band plays, steps where the card skipped and the scale allows, no note held into a chord it rubs against. Strings that answer the hook answer whichever plays. Which groove would you rather hear again?",
    kind: 'shapefill',
    sides: [true, false],
    grv: 'f41'
  },
  {
    id: 'shape-f65-italo',
    g: 'SHAPE CARDS',
    t: 'SHAPE CARDS · ITALO: THE HOOK WRITTEN FOR THIS GROOVE',
    q: "A new ITALO groove, the same cards on both sides, the hook card PING PONG. On one side the hook plays the notes written on the card. On the other it keeps the card's rhythm and shape (where it goes up, down or repeats, where it lands) and its notes are written again for this groove's own scale and chords: landing notes on the chord the band plays, steps where the card skipped and the scale allows, no note held into a chord it rubs against. Strings that answer the hook answer whichever plays. Which groove would you rather hear again?",
    kind: 'shapefill',
    sides: [true, false],
    grv: 'f65'
  },
  {
    id: 'shape-f69-french',
    g: 'SHAPE CARDS',
    t: 'SHAPE CARDS · HOUSE: THE HOOK WRITTEN FOR THIS GROOVE',
    q: "A new HOUSE groove, the same cards on both sides, the hook card LATE CHOP. On one side the hook plays the notes written on the card. On the other it keeps the card's rhythm and shape (where it goes up, down or repeats, where it lands) and its notes are written again for this groove's own scale and chords: landing notes on the chord the band plays, steps where the card skipped and the scale allows, no note held into a chord it rubs against. Strings that answer the hook answer whichever plays. Which groove would you rather hear again?",
    kind: 'shapefill',
    sides: [true, false],
    grv: 'f69'
  },
  /* CHORDS BATCH 2 stage B (2026-12-19, docs/handoffs/chords-batch2.md): the keys against the records. Every side plays the
     band as it ships (the glue, the lock pass, the record-fit rules and the other stage B pieces on); only the judged piece
     differs. Single notes and density rebuild the keys from their card on a fresh groove (keysRebuild); the bar anchor is a
     deal-time rule (the keys' fit score), so its item is a seeded deal and side B takes only the keys from its own deal
     (TN_TRANS). BEDS PER WORLD changes the odds of what is offered, not the first card the test deal plays: no item. */
  {
    id: 'kone-f71-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: SINGLE NOTES BETWEEN THE CHORDS',
    q: 'A new ITALO groove, the same cards on both sides. On one side the keys play only full chords. On the other, on the empty 8ths between two chords of a bar, they play the chord\'s top note alone (up to two a bar, resting wherever the hook plays a note), the way an arp-world keys part moves. Which groove would you rather hear again?',
    kind: 'kone',
    sides: [true, false],
    grv: 'f71'
  },
  {
    id: 'kone-f19-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: A FEW SINGLE NOTES',
    q: 'A new LIVE groove, the same cards and rhythm on both sides. On one side every keys hit is a full chord. On the other the keys answer their chords with the top note alone on every second off-beat hit of a bar. Which groove would you rather hear again?',
    kind: 'kone',
    sides: [true, false],
    grv: 'f19'
  },
  {
    id: 'kdens-f63-french',
    g: 'THE CHORDS',
    t: 'THE CHORDS · HOUSE: THE STABS KEEP THEIR HITS',
    q: 'A new HOUSE groove, the same cards on both sides. On one side the chord stabs are thinned as before when the band is busy (about two a bar left). On the other they keep the card\'s rhythm up to four hits a bar, as on the records. Which groove would you rather hear again?',
    kind: 'kdens',
    sides: [true, false],
    grv: 'f63'
  },
  {
    id: 'kanchor-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: THE CHORDS LAND ON THE ONE',
    q: 'A new ITALO groove. Only the keys differ. On one side the dealer picked the chords as before (a chord landing with the bass on the one counted as a clash, so the chords play around the one). On the other a chord on the one with the bass is welcome, and a held chord keeps its one when the band pushes into the next bar. Which groove would you rather hear again?',
    kind: 'kanchor',
    sides: [true, false],
    seed: 10,
    pack: 'sunset'
  },
  /* CHORDS BATCH 2 stage C (2026-12-19, docs/handoffs/chords-batch2.md): THE BED SOUND. A quiet held chord under the stab
     keys, on the chords' own bus (50l-keys-bed.js, KBEDSND). Read per step: the side switches live. Fresh f13, f68 (stab keys,
     strings not holding: the two free grooves where the bed plays). */
  {
    id: 'kbed-f13-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: A QUIET PAD UNDER THE STABS',
    q: 'A new LIVE groove, the same cards and notes on both sides. On one side the keys play their stabs alone. On the other a second, quieter keyboard holds the chord underneath (a soft string-machine pad, gliding to the next chord), the way records put a pad under the piano or Rhodes stabs. Which groove would you rather hear again?',
    kind: 'kbedsnd',
    sides: [true, false],
    grv: 'f13'
  },
  {
    id: 'kbed-f68-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: A QUIET PAD UNDER THE STABS',
    q: 'A new ITALO groove, the same cards and notes on both sides. On one side the keys play their stabs alone. On the other a second, quieter keyboard holds the chord underneath (a soft string-machine pad, gliding to the next chord), the way records put a pad under the piano or Rhodes stabs. Which groove would you rather hear again?',
    kind: 'kbedsnd',
    sides: [true, false],
    grv: 'f68'
  },
  /* stage C v2 (Wim 2026-12-19 on the two items above: "they all overdid it", "maybe the length was too much as well"):
     2 notes, a short swell, -8 dB. Same grooves on purpose: f13 and f68 are the only fresh grooves where the bed can play
     (a groove dealt today pairs stab keys with a holding strings card, the glue's bed rule, and the keys pad stays out of
     the way of a holding strings card), and the A/B compares the new pad with none, as before. */
  {
    id: 'kbed2-f13-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: A SHORT SOFT SWELL UNDER THE STABS',
    q: 'A LIVE groove you heard with the first pad, the same cards and notes on both sides. On one side the keys play their stabs alone. On the other a second keyboard adds a short, soft swell under the stabs where a chord starts and on each bar line (two notes, about 8 dB quieter than last time, gone after a dotted 8th). Which groove would you rather hear again?',
    kind: 'kbedsnd',
    sides: [true, false],
    grv: 'f13'
  },
  {
    id: 'kbed2-f68-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: A SHORT SOFT SWELL UNDER THE STABS',
    q: 'A ITALO groove you heard with the first pad, the same cards and notes on both sides. On one side the keys play their stabs alone. On the other a second keyboard adds a short, soft swell under the stabs where a chord starts and on each bar line (two notes, about 8 dB quieter than last time, gone after a dotted 8th). Which groove would you rather hear again?',
    kind: 'kbedsnd',
    sides: [true, false],
    grv: 'f68'
  },
  /* KEYS LOUDER (Wim 2026-12-19 21:56: "keys too silent in the mix. Cant really judge anything"): the chords +4 dB, shipped
     on beta (every other item plays them louder too). This item checks the step itself. Fresh f57 (HOUSE, Rhodes stabs). */
  {
    id: 'keyslv-f57-french',
    g: 'THE CHORDS',
    t: 'THE CHORDS · HOUSE: THE KEYS LOUDER IN THE MIX',
    q: 'A new HOUSE groove, the same notes on both sides. On one side the chords sit as loud as before. On the other they are 4 dB louder in the mix. Which groove would you rather hear again?',
    kind: 'keyslv',
    sides: [true, false],
    grv: 'f57'
  },
  /* stage C v3 (Wim on kbed2: "Pad under the stab sounds good but the timing seems wrong"): the swell rides a stab, at its time */
  {
    id: 'kbed3-f68-italo',
    g: 'THE CHORDS',
    t: "THE CHORDS · ITALO: THE SWELL ON THE STABS' TIMING",
    q: "The ITALO groove again, the same cards and notes on both sides. On one side the keys play their stabs alone. On the other the soft swell plays under the stabs, now starting together with a stab (the first stab of each chord and of each bar), on the stab's own timing. Which groove would you rather hear again?",
    kind: 'kbedsnd',
    sides: [true, false],
    grv: 'f68'
  },
  {
    id: 'kbed3-f13-live',
    g: 'THE CHORDS',
    t: "THE CHORDS · LIVE: THE SWELL ON THE STABS' TIMING",
    q: "The LIVE groove again, the same cards and notes on both sides. On one side the keys play their stabs alone. On the other the soft swell plays under the stabs, now starting together with a stab (the first stab of each chord and of each bar), on the stab's own timing. Which groove would you rather hear again?",
    kind: 'kbedsnd',
    sides: [true, false],
    grv: 'f13'
  },
  /* CHORDS BATCH 2 stage C2, HOUSE PROGRESSIONS (Wim: "Onto progressions"): one fresh HOUSE groove per new house card, its
     own progression vs the card (tnProgh: slots + the keys card's chords, live). MIDNIGHT DRIVE (i-VI-III-VII) already deals
     in ITALO and is not asked again. */
  {
    id: 'progh-f54-french',
    g: 'HOUSE CHORDS',
    t: 'HOUSE CHORDS · TWO-FIVE HOME',
    q: 'A new HOUSE groove, the same cards on both sides. On one side the band plays the chords it was dealt. On the other it plays TWO-FIVE HOME: iv – VII – III – III (the ii – V – I of the relative major, the last chord held two bars). Which groove would you rather hear again?',
    kind: 'progh',
    prog: 'TWO-FIVE HOME',
    sides: [true, false],
    grv: 'f54'
  },
  {
    id: 'progh-f60-french',
    g: 'HOUSE CHORDS',
    t: 'HOUSE CHORDS · DEEP DESCENT',
    q: 'A new HOUSE groove, the same cards on both sides. On one side the band plays the chords it was dealt. On the other it plays DEEP DESCENT: VI – v – i – i (moody deep house). Which groove would you rather hear again?',
    kind: 'progh',
    prog: 'DEEP DESCENT',
    sides: [true, false],
    grv: 'f60'
  },
  {
    id: 'progh-f66-french',
    g: 'HOUSE CHORDS',
    t: 'HOUSE CHORDS · MIDNIGHT RUN',
    q: 'A new HOUSE groove, the same cards on both sides. On one side the band plays the chords it was dealt. On the other it plays MIDNIGHT RUN: i – VII – VI – VII (the hypnotic minimal loop). Which groove would you rather hear again?',
    kind: 'progh',
    prog: 'MIDNIGHT RUN',
    sides: [true, false],
    grv: 'f66'
  },
  /* stage C2 steps 1-2, HOUSE CHORD COLOURS (harmHouseSide, live). Fresh f78 (paris, i-iv-VI-VII), f75 (modern, TWO-FIVE HOME) */
  {
    id: 'hharm-col-f78-french',
    g: 'HOUSE CHORDS',
    t: 'HOUSE CHORDS · MINOR 7TH AND MAJOR 7TH STABS',
    q: 'A new HOUSE groove, the same cards on both sides. On one side the chords are soft rootless 9ths, the colour most house grooves got before. On the other they are plain minor 7ths and major 7ths (Am7, Fmaj7), the classic house stab. Hear it in the chords, the guitar and the strings. Which groove would you rather hear again?',
    kind: 'hharm',
    only: 'col',
    col: 'seven',
    colOld: 'nine',
    sides: [true, false],
    grv: 'f78'
  },
  {
    id: 'hharm-dom-f75-french',
    g: 'HOUSE CHORDS',
    t: 'HOUSE CHORDS · THE PULL CHORD WITHOUT ITS 7TH',
    q: 'A new HOUSE groove on TWO-FIVE HOME, everything the same but one chord: the second one, which pulls to the next. On one side it is a full dominant chord with its flat 7th, as before. On the other the 7th is left out, so it pulls more gently (G instead of G7 or G9). Which groove would you rather hear again?',
    kind: 'hharm',
    only: 'dom',
    sides: [true, false],
    grv: 'f75'
  },
  /* VA POLY IN TUNE (Wim on f71: "Keys sound wrong notes"): the same groove he flagged, on purpose (the only fresh groove on
     VA POLY keys); the notes are identical, only the patch's second oscillator moves from +43.5 to +12 cents */
  {
    id: 'vapoly-f71-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: THE VA POLY KEYS IN TUNE',
    q: 'The ITALO groove where you heard wrong notes in the keys, the same notes on both sides. On one side the VA POLY keys play as before: each note has a second oscillator almost a quarter tone sharp. On the other that oscillator is only slightly detuned, as on an analog poly. Which groove would you rather hear again?',
    kind: 'vapoly',
    sides: [true, false],
    grv: 'f71'
  },
  /* CHORDS BATCH 2 stage D (2026-12-20, docs/handoffs/chords-batch2.md, Wim: "Combine 1 2 if not covered by grit already;
     3 4 and 5 these with stage d"): THE KEYS' FEEL AND EFFECTS (50m-keys-fx.js), one piece per item, live flips (kind
     keysfx, x.fx). Every other stage D piece plays as it ships on both sides. Fresh f97 (new batch f81..f104), f80, f74,
     f70, f72, f77; x.ks plays the keys on the sound the effect is built for where the groove dealt another. */
  {
    id: 'kfx-amp-f97-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: THE RHODES THROUGH ITS AMP',
    q: 'A new LIVE groove on Rhodes stabs, the same notes on both sides. On one side the Rhodes plays as before (clean, with its own slow fixed autopan). On the other it goes through a suitcase amp: a little valve drive, and a stereo tremolo swinging in 8ths with the groove. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'amp',
    on: 'THROUGH THE AMP',
    sides: [true, false],
    grv: 'f97'
  },
  {
    id: 'kfx-bark-f80-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: THE RHODES BARKS WHEN HIT HARD',
    q: 'A new ITALO groove, its stabs played on a Rhodes, the same notes on both sides. On one side every stab has about the same tone. On the other the soft stabs are rounder and the accented ones bark (brighter, a little bell on top), the way a Rhodes answers how hard it is hit. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'bark',
    on: 'BARKS ON THE ACCENTS',
    ks: 'rhodes',
    sides: [true, false],
    grv: 'f80'
  },
  {
    id: 'kfx-comp-f74-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: THE HOUSE PIANO COMPRESSED',
    q: 'A new ITALO groove, its stabs played on the HOUSE PIANO, the same notes on both sides. On one side the piano as before. On the other it goes through a fast, pumpy compressor with a little extra top, the squashed piano of house records. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'comp',
    on: 'COMPRESSED',
    ks: 'piano',
    sides: [true, false],
    grv: 'f74'
  },
  {
    id: 'kfx-pedal-f70-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: THE PIANO ON ITS PEDAL',
    q: 'A new LIVE groove on M1 PIANO chords, the same notes on both sides. On one side each chord stops where it was written. On the other the sustain pedal is down: a chord rings on until the chord changes, so the chords ring into each other, and the pedal lifts on the change. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'pedal',
    on: 'ON THE PEDAL',
    sides: [true, false],
    grv: 'f70'
  },
  {
    id: 'kfx-echo-f72-french',
    g: 'THE CHORDS',
    t: 'THE CHORDS · HOUSE: AN ECHO ON THE CHORDS',
    q: 'A new HOUSE groove, its chords played on the HOUSE PIANO, the same notes on both sides. On one side the chords are dry, as before. On the other a quiet, dark echo a dotted 8th behind lets each chord trail into the gaps. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'echo',
    on: 'WITH AN ECHO',
    ks: 'piano',
    sides: [true, false],
    grv: 'f72'
  },
  {
    id: 'kfx-phase-f77-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: A PHASER IN TEMPO ON THE PAD',
    q: 'A new ITALO groove on a JUNO PAD, the same notes on both sides. On one side the pad as before (its phaser never reached it). On the other a phaser sweeps the pad slowly, once every two bars, in time with the groove. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'phase',
    on: 'PHASER IN TEMPO',
    sides: [true, false],
    grv: 'f77'
  },
  /* KEYS SPACE (Wim 2026-12-20, "How about reverb?" -> "1 and 2"): the keys' reverb per sound and a pre-delay on its send
     (KSPACE_OFF). One stab groove (drier) and one string-machine groove (wetter). Fresh f94, f102. */
  {
    id: 'kfx-space-f94-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: THE CLAV DRIER AND IN FRONT',
    q: 'A new LIVE groove on clavinet stabs, the same notes on both sides. On one side the keys sit in the reverb as before. On the other a stab instrument gets less reverb, and the reverb starts a 32nd after each stab, so the attack stays dry and in front and the tail blooms behind it. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'space',
    on: 'DRIER, TAIL BEHIND',
    sides: [true, false],
    grv: 'f94'
  },
  {
    id: 'kfx-space-f102-french',
    g: 'THE CHORDS',
    t: 'THE CHORDS · HOUSE: THE STRING MACHINE WETTER',
    q: 'A new HOUSE groove on a string machine, the same notes on both sides. On one side the keys sit in the reverb as before. On the other a held string sound gets more reverb, and the reverb starts a 32nd after each chord, so the chord stays clear and the room opens behind it. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'space',
    on: 'WETTER, TAIL BEHIND',
    sides: [true, false],
    grv: 'f102'
  },
  /* PLAYED, NOT SEQUENCED (Wim 2026-12-20, "Suggest 5" -> "1.2.3. 4."): rolled chords, piano velocity layers, stereo by
     register, release noises (50m-keys-fx.js kPlay / kvLayer / kRelease). Live flips (kind keysfx). Fresh f101, f98, f100, f96
     (f81..f89 skipped: they repeat f72..f80). */
  {
    id: 'kfx-roll-f101-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: THE RHODES CHORDS ROLLED',
    q: 'A new ITALO groove, its held chords played on a Rhodes, the same notes on both sides. On one side every note of a chord starts at exactly the same moment. On the other the chord is rolled low to high, a few milliseconds per note, the way a player\'s fingers land. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'roll',
    on: 'ROLLED',
    ks: 'rhodes',
    sides: [true, false],
    grv: 'f101'
  },
  {
    id: 'kfx-vel-f98-italo',
    g: 'THE CHORDS',
    t: 'THE CHORDS · ITALO: THE PIANO SOFTER AND HARDER',
    q: 'A new ITALO groove, its stabs played on the HOUSE PIANO, the same notes on both sides. On one side a soft stab is just a quieter loud stab. On the other the soft stabs are darker and the hard ones brighter and ringing longer, like a real piano hit softer or harder. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'vel',
    on: 'SOFT DARK, HARD BRIGHT',
    ks: 'piano',
    sides: [true, false],
    grv: 'f98'
  },
  {
    id: 'kfx-wide-f100-live',
    g: 'THE CHORDS',
    t: 'THE CHORDS · LIVE: THE PIANO SPREAD WIDE',
    q: 'A new LIVE groove, its stabs played on the HOUSE PIANO, the same notes on both sides. On one side the chords sit in one spot. On the other they spread like a miked piano: low notes to the left, high notes to the right. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'wide',
    on: 'SPREAD BY REGISTER',
    ks: 'piano',
    sides: [true, false],
    grv: 'f100'
  },
  {
    id: 'kfx-rel-f96-french',
    g: 'THE CHORDS',
    t: 'THE CHORDS · HOUSE: THE CLAV LETS GO',
    q: 'A new HOUSE groove, its stabs played on a clavinet, the same notes on both sides. On one side each stab simply stops. On the other you hear the string being muted as each stab lets go, a small click the real instrument makes. Which groove would you rather hear again?',
    kind: 'keysfx',
    fx: 'rel',
    on: 'WITH ITS RELEASE',
    ks: 'clav',
    sides: [true, false],
    grv: 'f96'
  },
  /* JUNO LANE stage 1 (2026-12-20, beta): the hook voice's Juno features (PWM from the LFO or the envelope, the 4-step
     HPF, chorus I / II / I+II, one ADSR for filter and amp) heard in Dasco's own Juno-106-style sounds, each against
     the sound it would replace. Same notes on both sides, only the hook sound changes. Fresh f84, f83, f61. */
  {
    id: 'juno-poly-f84-french',
    g: 'JUNO',
    t: 'JUNO · FRENCH: JUNO POLY OR THE 106 VERSION',
    q: 'A new FRENCH groove, the same notes on both sides. Only the hook sound changes: JUNO POLY as it is, or a version built like a real Juno-106 (saw plus a pulse whose width breathes slowly, a square sub, one envelope for filter and volume, chorus II). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['junopoly2', 'junopoly'],
    grv: 'f84'
  },
  {
    id: 'juno-pluck-f83-italo',
    g: 'JUNO',
    t: 'JUNO · ITALO: JUNO PLUCK OR THE 106 VERSION',
    q: 'A new ITALO groove, the same notes on both sides. Only the hook sound changes: JUNO PLUCK as it is, or a Juno-106 pluck (the pulse narrows with each pluck, the bass thinned by the HPF, chorus I). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['junopluck2', 'junopluck'],
    grv: 'f83'
  },
  {
    id: 'juno-lead-f61-live',
    g: 'JUNO',
    t: 'JUNO · LIVE: FAT SOFT LEAD OR A JUNO WARM LEAD',
    q: 'A new LIVE groove, the same notes on both sides. Only the hook sound changes: FAT SOFT LEAD as it is, or a Juno warm lead (saw, pulse and sub on one oscillator, delayed vibrato, chorus II). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['junolead', 'fatsoft'],
    grv: 'f61'
  },
  /* JUNO LANE stage 2b (2026-12-20, beta): eleven hook sounds upgraded from TAL-U-NO-LX reference presets (<id>T,
     44f-entries.js, cand), each against the sound it would replace. Fresh f81 f86 f79 f90 f64 f58 f76 f59 f73 f62 f89. */
  {
    id: 'juno-up-junopoly-f81-french',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · FRENCH: JUNO POLY',
    q: 'A new FRENCH groove, the same notes on both sides. Only the hook sound changes: JUNO POLY as it is, or JUNO POLY rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['junopolyT', 'junopoly'],
    grv: 'f81'
  },
  {
    id: 'juno-up-junopluck-f86-italo',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · ITALO: JUNO PLUCK',
    q: 'A new ITALO groove, the same notes on both sides. Only the hook sound changes: JUNO PLUCK as it is, or JUNO PLUCK rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['junopluckT', 'junopluck'],
    grv: 'f86'
  },
  {
    id: 'juno-up-polystab-f79-live',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · LIVE: POLY STAB',
    q: 'A new LIVE groove, the same notes on both sides. Only the hook sound changes: POLY STAB as it is, or POLY STAB rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['polystabT', 'polystab'],
    grv: 'f79'
  },
  {
    id: 'juno-up-frenchfilter-f90-french',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · FRENCH: FRENCH FILTER',
    q: 'A new FRENCH groove, the same notes on both sides. Only the hook sound changes: FRENCH FILTER as it is, or FRENCH FILTER rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['frenchfilterT', 'frenchfilter'],
    grv: 'f90'
  },
  {
    id: 'juno-up-fatsoft-f64-live',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · LIVE: FAT SOFT LEAD',
    q: 'A new LIVE groove, the same notes on both sides. Only the hook sound changes: FAT SOFT LEAD as it is, or FAT SOFT LEAD rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['fatsoftT', 'fatsoft'],
    grv: 'f64'
  },
  {
    id: 'juno-up-warmbrass-f58-live',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · LIVE: WARM BRASS',
    q: 'A new LIVE groove, the same notes on both sides. Only the hook sound changes: WARM BRASS as it is, or WARM BRASS rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['warmbrassT', 'warmbrass'],
    grv: 'f58'
  },
  {
    id: 'juno-up-softhorns-f76-live',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · LIVE: SOFT HORNS',
    q: 'A new LIVE groove, the same notes on both sides. Only the hook sound changes: SOFT HORNS as it is, or SOFT HORNS rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['softhornsT', 'softhorns'],
    grv: 'f76'
  },
  {
    id: 'juno-up-silkpoly-f59-italo',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · ITALO: SILK POLY',
    q: 'A new ITALO groove, the same notes on both sides. Only the hook sound changes: SILK POLY as it is, or SILK POLY rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['silkpolyT', 'silkpoly'],
    grv: 'f59'
  },
  {
    id: 'juno-up-velvetstab-f73-live',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · LIVE: VELVET STAB',
    q: 'A new LIVE groove, the same notes on both sides. Only the hook sound changes: VELVET STAB as it is, or VELVET STAB rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['velvetstabT', 'velvetstab'],
    grv: 'f73'
  },
  {
    id: 'juno-up-nupluck-f62-italo',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · ITALO: NU PLUCK',
    q: 'A new ITALO groove, the same notes on both sides. Only the hook sound changes: NU PLUCK as it is, or NU PLUCK rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['nupluckT', 'nupluck'],
    grv: 'f62'
  },
  {
    id: 'juno-up-italosq-f89-italo',
    g: 'JUNO UPGRADE',
    t: 'JUNO UPGRADE · ITALO: ITALO SQUARE',
    q: 'A new ITALO groove, the same notes on both sides. Only the hook sound changes: ITALO SQUARE as it is, or ITALO SQUARE rebuilt as a Juno patch from a reference sound (one oscillator with saw, pulse and sub, the Juno filter and envelope, its chorus mode). Which hook sound do you want?',
    kind: 'hooksnd',
    sides: ['italosqT', 'italosq'],
    grv: 'f89'
  },
  /* PHYSICAL BRASS (2026-12-20, beta): BRASS STAB on a modelled horn (PhysBrass in mi-worklet.js, after Rubato Lab's
     Plaits Palette Brass engine) against the VA stab (BRPHYS_OLD), the brass seat card on both sides. Fresh f103 f92 f87
     (the free grooves with the most brass stabs per world; tools/lab/notes.mjs with the seat forced). */
  {
    id: 'brphys-f103-live',
    g: 'PHYSICAL BRASS',
    t: 'PHYSICAL BRASS · LIVE: BRASS STABS',
    q: 'A new LIVE groove with the brass section answering the hook, the same stabs on both sides. Only the horn changes: the synth brass stab as it is, or a modelled horn (lips buzzing into a tube: a hard stab blows harder and comes out brighter and rougher). Which brass do you want?',
    kind: 'brphys',
    sides: [true, false],
    grv: 'f101',
    str: { fromHook: 'brass' }
  },
  {
    id: 'brphys-f92-italo',
    g: 'PHYSICAL BRASS',
    t: 'PHYSICAL BRASS · ITALO: BRASS STABS',
    q: 'A new ITALO groove with the brass section answering the hook, the same stabs on both sides. Only the horn changes: the synth brass stab as it is, or a modelled horn (lips buzzing into a tube: a hard stab blows harder and comes out brighter and rougher). Which brass do you want?',
    kind: 'brphys',
    sides: [true, false],
    grv: 'f92',
    str: { fromHook: 'brass' }
  },
  {
    id: 'brphys-f87-french',
    g: 'PHYSICAL BRASS',
    t: 'PHYSICAL BRASS · FRENCH: BRASS STABS',
    q: 'A new FRENCH groove with the brass section answering the hook, the same stabs on both sides. Only the horn changes: the synth brass stab as it is, or a modelled horn (lips buzzing into a tube: a hard stab blows harder and comes out brighter and rougher). Which brass do you want?',
    kind: 'brphys',
    sides: [true, false],
    grv: 'f87',
    str: { fromHook: 'brass' }
  },
  {
    id: 'progdim-f111-french',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · HOUSE: CHORDS THAT FIT',
    q: "A new HOUSE groove, the same cards on both sides. One side keeps its chords as dealt: a tense chord, made for a turnaround, loops every bar. On the other the dealer picks chords that fit the scale (DEEP GROOVE) and the band follows. Which groove would you rather hear again?",
    kind: 'progdim',
    sides: [false, true],
    prog: [0, 5, 0, 5],
    grv: 'f111'
  },
  {
    id: 'progdim-f114-french',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · HOUSE: CHORDS THAT FIT',
    q: "A new HOUSE groove, the same cards on both sides. One side keeps its chords as dealt: a tense chord, made for a turnaround, loops every bar. On the other the dealer picks chords that fit the scale (DEEP GROOVE) and the band follows. Which groove would you rather hear again?",
    kind: 'progdim',
    sides: [false, true],
    prog: [0, 5, 0, 5],
    grv: 'f114'
  },
  {
    id: 'progdim-f112-live',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · LIVE: CHORDS THAT FIT',
    q: "A new LIVE groove, the same cards on both sides. One side keeps its chords as dealt: a tense chord, made for a turnaround, loops every bar. On the other the dealer picks chords that fit the scale (ONE-CHORD TRANCE) and the band follows. Which groove would you rather hear again?",
    kind: 'progdim',
    sides: [false, true],
    prog: [0, 0, 0, 0],
    grv: 'f112'
  },
  /* SCALE DEAL stage 2 (2026-12-20; 46a-cards.js SCALE_W, the major-home VIBES): a scale deal changes the WHOLE groove (the
     progression, and every card scored against it), so these items cannot judge one part. Each plays two whole fresh
     grooves dealt like a user from ONE seed: f129..f140 with SCALEW_OLD and MAJHOME_OFF (today's deal), f141..f152 as it
     ships (same seeds, same worlds, same keys). Picked where the scale differs. Side false = x.grvA, side true = x.grv. */
  {
    id: 'scalew-f145-live',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · LIVE: THE WORLD DEALS ITS SCALES',
    q: 'Two new LIVE grooves from the same dice. One was dealt the way the app does today (mixolydian here); the other with the new scale table, where LIVE can also land in a minor scale like the records do (aeolian here), so its cards differ too. Which groove would you rather hear again?',
    kind: 'scalew',
    sides: [false, true],
    grvA: 'f133',
    grv: 'f145'
  },
  {
    id: 'scalew-f149-italo',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · ITALO: THE WORLD DEALS ITS SCALES',
    q: 'Two new ITALO grooves from the same dice. One was dealt the way the app does today (dorian here); the other with the new scale table, where ITALO lands in plain minor most of the time (aeolian here), so its cards differ too. Which groove would you rather hear again?',
    kind: 'scalew',
    sides: [false, true],
    grvA: 'f137',
    grv: 'f149'
  },
  {
    id: 'scalew-f150-french',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · HOUSE: THE WORLD DEALS ITS SCALES',
    q: 'Two new HOUSE grooves from the same dice. One was dealt the way the app does today (minor here); the other with the new scale table, where HOUSE can also land in a major scale like filter house does (major here), so its cards differ too. Which groove would you rather hear again?',
    kind: 'scalew',
    sides: [false, true],
    grvA: 'f138',
    grv: 'f150'
  },
  /* the major-home cards on their own: fresh f142 (LIVE, major) was dealt RADIO DAYS (I - vi - IV - V); today's dealer gave
     the same seed in the same key and scale FUNKY KEYS' chords ([0, 8, 0, 10], f130). Only the progression differs. */
  {
    id: 'majhome-f142-live',
    g: 'SCALE DEAL',
    t: 'SCALE DEAL · LIVE: A PROGRESSION FROM A MAJOR HOME',
    q: 'A new LIVE groove in a major key, the same cards on both sides. One side plays chords written from a minor home, as the app deals them today; the other a progression written for major (I - vi - IV - V), and the band follows. Which groove would you rather hear again?',
    kind: 'majhome',
    sides: [false, true],
    prog: [0, 8, 0, 10],
    grv: 'f142'
  },
  {
    id: 'gram-f124-live-252',
    g: 'HOOK GRAMMAR',
    t: 'GRAMMAR HOOK · LIVE: RIFF',
    q: 'A new LIVE groove. One side plays its own premade hook card; the other a hook written by the new grammar (learned from real records): a one-bar riff that comes back four times, two of them slightly changed. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    fill: true,
    grv: 'f124',
    cand: 'GRAM LIVE 252'
  },
  {
    id: 'gram-f124-live-219',
    g: 'HOOK GRAMMAR',
    t: 'GRAMMAR HOOK · LIVE: LINE',
    q: 'A new LIVE groove. One side plays its own premade hook card; the other a hook written by the new grammar (learned from real records): a short sung-style line that comes back four times, each a little changed. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    fill: true,
    grv: 'f124',
    cand: 'GRAM LIVE 219'
  },
  {
    id: 'gram-f125-italo-099',
    g: 'HOOK GRAMMAR',
    t: 'GRAMMAR HOOK · ITALO: RIFF',
    q: 'A new ITALO groove. One side plays its own premade hook card; the other a hook written by the new grammar (learned from real records): a riff whose second bar becomes the one that repeats. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    fill: true,
    grv: 'f125',
    cand: 'GRAM ITALO 099'
  },
  {
    id: 'gram-f125-italo-200',
    g: 'HOOK GRAMMAR',
    t: 'GRAMMAR HOOK · ITALO: MELODY',
    q: 'A new ITALO groove. One side plays its own premade hook card; the other a hook written by the new grammar (learned from real records): a sung-style melody: a phrase, a second, the first again, then a new ending. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    fill: true,
    grv: 'f125',
    cand: 'GRAM ITALO 200'
  },
  {
    id: 'gram-f132-french-070',
    g: 'HOOK GRAMMAR',
    t: 'GRAMMAR HOOK · HOUSE: RIFF',
    q: 'A new HOUSE groove. One side plays its own premade hook card; the other a hook written by the new grammar (learned from real records): one long looping riff, changing a little each bar. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    fill: true,
    grv: 'f132',
    cand: 'GRAM FRENCH 070'
  },
  {
    id: 'gram-f132-french-040',
    g: 'HOOK GRAMMAR',
    t: 'GRAMMAR HOOK · HOUSE: MELODY',
    q: 'A new HOUSE groove. One side plays its own premade hook card; the other a hook written by the new grammar (learned from real records): a sung-style melody of three phrases, the second coming back at the end. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    fill: true,
    grv: 'f132',
    cand: 'GRAM FRENCH 040'
  },
  /* FUN FIRST batch one: MUTATE (2026-12-20, docs/handoffs/fun-first.md; 50n-mutate.js). One side plays the
     groove as dealt; the other turns that one part's MUTATE dial up (0.7): seeded happy accidents — dropped,
     moved and extra notes, odd accents, and (higher tier) a note stepped off the line that lands back on the
     chord by the bar line. The pick says which side plays better; the spark row underneath is the lane's own
     metric: did it spark an idea? Grooves picked from the free fresh pool by the accident census in
     tools/harness/tests/mutate.test.mjs (accidents counted per part at 0.7 before choosing). */
  {
    id: 'mut-f131-bass',
    g: 'FUN FIRST',
    t: 'MUTATE · BASS',
    q: 'A new groove. One side plays it as dealt; on the other the BASS has MUTATE up: extra notes in bar 1, drops in bars 1, 2 and 4, odd accents — and twice (bars 3 and 4) a bass note steps off the line and lands back on the chord by the bar line. Listen to the bass all through. Which groove would you rather hear again — and did the accidents spark an idea? (The spark answer sits under the pick.)',
    kind: 'mutate',
    sides: [0, 0.7],
    mutPart: 'bass',
    spark: 1,
    grv: 'f131'
  },
  {
    id: 'mut-f88-keys',
    g: 'FUN FIRST',
    t: 'MUTATE · CHORDS',
    q: 'A new groove. One side plays it as dealt; on the other the CHORDS have MUTATE up: extra stabs in bar 1, drops in bars 1 and 3, a moved hit and an odd accent in bar 4 — the same chord tones, tripped over. Listen to the chord stabs. Which groove would you rather hear again — and did the accidents spark an idea? (The spark answer sits under the pick.)',
    kind: 'mutate',
    sides: [0, 0.7],
    mutPart: 'keys',
    spark: 1,
    grv: 'f88'
  },
  {
    id: 'mut-f91-chank',
    g: 'FUN FIRST',
    t: 'MUTATE · GUITAR',
    q: 'A new groove. One side plays it as dealt; on the other the GUITAR has MUTATE up: chops dropped, doubled and moved all through — and a few chord tones stepped off the shape (bars 1 and 3) that land back by the bar line. Listen to the guitar chops. Which groove would you rather hear again — and did the accidents spark an idea? (The spark answer sits under the pick.)',
    kind: 'mutate',
    sides: [0, 0.7],
    mutPart: 'chank',
    spark: 1,
    grv: 'f91'
  },
  {
    id: 'mut-f113-lead',
    g: 'FUN FIRST',
    t: 'MUTATE · HOOK TRIPS',
    q: 'A new groove. One side plays it as dealt; on the other the HOOK has MUTATE up: notes dropped, extra notes slipped in, accents in odd places, all through the four bars — the line keeps its notes but trips over its own rhythm. Listen to the hook. Which groove would you rather hear again — and did the accidents spark an idea? (The spark answer sits under the pick.)',
    kind: 'mutate',
    sides: [0, 0.7],
    mutPart: 'lead',
    spark: 1,
    grv: 'f113'
  },
  {
    id: 'mut-f91-lead',
    g: 'FUN FIRST',
    t: 'MUTATE · HOOK BENDS',
    q: 'A new groove. One side plays it as dealt; on the other the HOOK has MUTATE up and twice the line itself bends: a note steps off the scale at the top of bar 2, and another steps down in bar 4 — both land back on the chord by the bar line. Listen to the hook in bars 2 and 4. Which groove would you rather hear again — and did the accidents spark an idea? (The spark answer sits under the pick.)',
    kind: 'mutate',
    sides: [0, 0.7],
    mutPart: 'lead',
    spark: 1,
    grv: 'f91'
  },
  {
    id: 'mut-f117-hstr',
    g: 'FUN FIRST',
    t: 'MUTATE · STRINGS',
    q: 'A new groove. One side plays it as dealt; on the other the STRINGS have MUTATE up: an accent on the first note, a line note stepped off in bar 2 that lands back by the bar line, another accent in bar 3 and a drop in bar 4. Listen to the string line. Which groove would you rather hear again — and did the accidents spark an idea? (The spark answer sits under the pick.)',
    kind: 'mutate',
    sides: [0, 0.7],
    mutPart: 'hstr',
    spark: 1,
    grv: 'f117'
  },
  /* TOUCH (2026-12-21, 43b-touch.js; Wim: "a little too clean, a bit like a bad GM MIDI player"). Playback-time A/B, same
     notes both sides. TOUCH: a harder note is brighter, a softer one darker, on bass, guitar, keys and strings (the hook
     already did it). NOTE VARIATION: every note's brightness a few per cent different. Pitch and level are not touched. */
  {
    id: 'touch-vel-f148-live',
    g: 'SOUND · TOUCH',
    t: 'TOUCH · HOW HARD A NOTE IS PLAYED',
    q: 'A fresh groove, the same notes on both sides. On one side the bass, guitar, keys and strings get brighter when a note is played harder and darker when it is soft, like a real player. Which sounds more played, less like a MIDI file?',
    kind: 'touch',
    only: 'vel',
    sides: [true, false],
    grv: 'f148'
  },
  {
    id: 'touch-var-f143-italo',
    g: 'SOUND · TOUCH',
    t: 'TOUCH · NO TWO NOTES THE SAME',
    q: 'A fresh groove, the same notes on both sides. On one side every note of the bass, guitar, keys and strings comes out a little brighter or darker than the last, like a real instrument. Which sounds less stamped out?',
    kind: 'touch',
    only: 'var',
    sides: [true, false],
    grv: 'f143'
  },
  {
    id: 'touch-both-f144-french',
    g: 'SOUND · TOUCH',
    t: 'TOUCH · BOTH TOGETHER',
    q: 'A fresh groove, the same notes on both sides. One side has both: harder notes brighter, and no two notes quite the same. Which sounds more like a band and less like a MIDI player?',
    kind: 'touch',
    sides: [true, false],
    grv: 'f144'
  },
  /* BASS BODY + GUITAR DOWN (2026-12-21, 43b-touch.js; Wim: "everything sounds pitched a bit too high"). Playback-time A/B,
     same notes both sides. */
  {
    id: 'body-f141-french',
    g: 'SOUND · LOW END',
    t: 'BASS BODY · THE STRING SPEAKS',
    q: 'A fresh groove, the same notes on both sides. On one side the bass keeps its own overtones (a finger bass with a round sine body here), so you hear the bass line in the middle of the mix, not only as a low boom. Which one sits better, and does the whole groove sound less high-pitched?',
    kind: 'touch',
    only: 'body',
    sides: [true, false],
    grv: 'f141'
  },
  {
    id: 'body-f151-live',
    g: 'SOUND · LOW END',
    t: 'BASS BODY · ON A SYNTH BASS',
    q: 'A fresh groove, the same notes on both sides. On one side the synth bass keeps more of its overtones when its filter closes. Which one sits better? Listen on the speakers if you can.',
    kind: 'touch',
    only: 'body',
    sides: [true, false],
    grv: 'f151'
  },
  /* DRUM WAYS (v2.110, 2026-12-23) */
  {
    id: 'drumways-f157-live',
    g: 'DRUMS',
    t: 'THE SAME BEAT, PLAYED LIKE THE RECORDS · LIVE',
    q: 'A fresh groove, the same cards, the same beat by name. One side plays the hats every beat got until now, the other the hats, kick pickups and claps the records use (24a-drum-ways.js). Which drums would you keep?',
    kind: 'drumways',
    sides: [true, false],
    grv: 'f157'
  },
  {
    id: 'drumways-f170-italo',
    g: 'DRUMS',
    t: 'THE SAME BEAT, PLAYED LIKE THE RECORDS · ITALO',
    q: 'A fresh groove, the same cards, the same beat by name. One side plays the hats every beat got until now, the other the hats, kick pickups and claps the records use (24a-drum-ways.js). Which drums would you keep?',
    kind: 'drumways',
    sides: [true, false],
    grv: 'f170'
  },
  {
    id: 'drumways-f174-french',
    g: 'DRUMS',
    t: 'THE SAME BEAT, PLAYED LIKE THE RECORDS · HOUSE',
    q: 'A fresh groove, the same cards, the same beat by name. One side plays the hats every beat got until now, the other the hats, kick pickups and claps the records use (24a-drum-ways.js). Which drums would you keep?',
    kind: 'drumways',
    sides: [true, false],
    grv: 'f174'
  },
  {
    id: 'gdown-f152-italo',
    g: 'SOUND · LOW END',
    t: 'GUITAR DOWN · LESS TOP',
    q: 'A fresh groove, the same notes on both sides. On one side the guitar is a little less bright with a softer pick, so its chord sounds instead of its sparkle. Which one sounds right, and does the groove still sound too high?',
    kind: 'touch',
    only: 'gdown',
    sides: [true, false],
    grv: 'f152'
  },
  /* SOUND TEN 1, 2 and 5 (2026-12-23, docs/handoffs/sound-ten.md): the kick's sub, the bass's weight, the FM sounds' top. Playback-time A/B,
     same notes, same loudness. */
  {
    id: 'ksub-f172-live',
    off: 'parked',
    g: 'SOUND · LOW END',
    t: 'KICK SUB · LESS BOOM UNDER IT',
    q: 'A fresh LIVE groove, the same notes on both sides. On one side the kick has less of the very deep boom, so the bass line has more room under it. Which low end sounds tighter? Best on the big speakers or headphones.',
    kind: 'touch',
    only: 'ksub',
    sides: [true, false],
    grv: 'f172'
  },
  {
    id: 'bwgt-f173-italo',
    off: 'parked',
    g: 'SOUND · LOW END',
    t: 'BASS WEIGHT · ITALO',
    q: 'A fresh ITALO groove, the same notes and the same loudness on both sides. On one side the bass is heavier and its notes are squeezed less. Which one sits better with the kick? Best on the big speakers or headphones.',
    kind: 'touch',
    only: 'bwgt',
    sides: [true, false],
    grv: 'f173'
  },
  {
    id: 'bwgt-f159-french',
    off: 'parked',
    g: 'SOUND · LOW END',
    t: 'BASS WEIGHT · FRENCH',
    q: 'A fresh FRENCH groove, the same notes and the same loudness on both sides. On one side the bass is heavier and its notes are squeezed less. Which one sits better with the kick? Best on the big speakers or headphones.',
    kind: 'touch',
    only: 'bwgt',
    sides: [true, false],
    grv: 'f159'
  },
  /* SHARP THREE (2026-12-23, docs/handoffs/sharp-three.md): the three sharpest sounds that are not FM; judged in the chat, one at a time */
  {
    id: 'sharp-pizz-f160',
    g: 'SOUND · TOP END',
    t: 'PIZZICATO · ROUNDER PLUCK',
    q: 'A fresh groove, the same notes and loudness on both sides. One side has a rounder pluck with some wood in it. Which one sounds better?',
    kind: 'touch',
    only: 'pizz',
    pin: ['hstr', 'pizz'],
    sides: [true, false],
    grv: 'f160'
  },
  {
    id: 'sharp-funkclav-f175',
    g: 'SOUND · TOP END',
    t: 'FUNK CLAV · CLEANER',
    q: 'A fresh groove, the same notes and loudness on both sides. On one side the clav is driven less and its wah stays lower. Which one sounds better?',
    kind: 'touch',
    only: 'clavhk',
    pin: ['lead', 'dxclav'],
    sides: [true, false],
    grv: 'f175'
  },
  {
    id: 'sharp-clavphase-f135',
    g: 'SOUND · TOP END',
    t: 'CLAV PHASE · A FILTER INSTEAD OF DRIVE',
    q: 'A fresh groove, the same notes and loudness on both sides. On one side the clav is driven less and a resonant filter opens on every note. Which one sounds better?',
    kind: 'touch',
    only: 'clavhk',
    pin: ['lead', 'dxclav3'],
    sides: [true, false],
    grv: 'f135'
  },
  /* GRAMMAR HOOKS DEALT (2026-12-21, Wim: "Do both. Add 50 hooks." / "in all genres"): 50 grammar cards joined HOOK_LIB
     and deal in every world about one hook pick in four (21d-hook-gram-live.js, GRAM_DEAL_OFF). Each item: one of the
     new library cards (it fills itself, fill: 1) vs the groove's own dealt hook, fresh f146 f128 f127 f93. */
  {
    id: 'gramdeal-f146-italo',
    g: 'GRAMMAR HOOKS',
    t: 'GRAMMAR CARD · ITALO: CHROME RIFF',
    q: 'A fresh ITALO groove. One side plays its own dealt hook; the other one of the 50 new grammar cards, a riff that comes back with a few notes slipping. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f146',
    cand: 'CHROME RIFF'
  },
  {
    id: 'gramdeal-f128-italo',
    g: 'GRAMMAR HOOKS',
    t: 'GRAMMAR CARD · ITALO: CASSETTE LINE',
    q: 'A fresh ITALO groove. One side plays its own dealt hook; the other a new grammar card, a sung-style line. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f128',
    cand: 'CASSETTE LINE'
  },
  {
    id: 'gramdeal-f127-live',
    g: 'GRAMMAR HOOKS',
    t: 'GRAMMAR CARD · LIVE: VELVET LINE',
    q: 'A fresh LIVE groove. One side plays its own dealt hook; the other a new grammar card, a sung-style line. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f127',
    cand: 'VELVET LINE'
  },
  {
    id: 'gramdeal-f93-french',
    g: 'GRAMMAR HOOKS',
    t: 'GRAMMAR CARD · HOUSE: GOLDEN LINE',
    q: 'A fresh HOUSE groove (the grammar cards now deal in every style). One side plays its own dealt hook; the other a new grammar card written for live disco, a sung-style line. Same sound, same band. Which groove would you rather hear again?',
    kind: 'hookgen',
    sides: [true, false],
    grv: 'f93',
    cand: 'GOLDEN LINE'
  },
  /* THE GRAMMAR ANSWERS (2026-12-21, Wim: "Grammar strings answer first"): WRITES ITS OWN ANSWER (21d-hook-gram-live.js,
     GRAMANS_OFF) vs the strings card the groove was dealt; on the world's seat voice; fresh f115 f116 f108 */
  {
    id: 'gramans-f115-live',
    g: 'THE GRAMMAR ANSWERS',
    t: 'THE GRAMMAR ANSWERS · LIVE: A GUITAR WRITES ITS OWN ANSWER',
    q: 'A fresh LIVE groove. Listen to at least eight bars. On one side the strings play the card it was dealt. On the other a guitar answers the hook in its gaps with a phrase of its own, written by the records\' grammar: open in bars 1 to 4, coming home in bars 5 to 8. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f115',
    str: { fromHook: 'gram' }
  },
  {
    id: 'gramans-f116-italo',
    g: 'THE GRAMMAR ANSWERS',
    t: 'THE GRAMMAR ANSWERS · ITALO: A SYNTH WRITES ITS OWN ANSWER',
    q: 'A fresh ITALO groove. Listen to at least eight bars. On one side the strings play the card it was dealt. On the other a synth answers the hook in its gaps with a phrase of its own, written by the records\' grammar. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f116',
    str: { fromHook: 'gram' }
  },
  {
    id: 'gramans-f108-french',
    g: 'THE GRAMMAR ANSWERS',
    t: 'THE GRAMMAR ANSWERS · HOUSE: AN ORGAN WRITES ITS OWN ANSWER',
    q: 'A fresh HOUSE groove. Listen to at least eight bars. On one side the strings play the card it was dealt. On the other an organ answers the hook in its gaps with a phrase of its own, written by the records\' grammar. Which groove would you rather hear again?',
    kind: 'answay',
    sides: [true, false],
    grv: 'f108',
    str: { fromHook: 'gram' }
  },
  /* ROCKS OVER THE BASS (2026-12-21, 50o-keys-rock.js; Wim's piano house clip): playback-time A/B, the groove's own
     cards both sides, only S.keysRock differs; fresh f120 f121 f147 */
  {
    id: 'rock-last-f120-french',
    g: 'ROCKS OVER THE BASS',
    t: 'ROCKS OVER THE BASS · HOUSE: THE LAST CHORD',
    q: 'A fresh HOUSE groove, the same notes everywhere but the chords. On one side, on the last chord of the four, the hand rocks over the bass note: sus, the four over the bass, home (the piano house clip). On the other the chords play as dealt. Which groove would you rather hear again?',
    kind: 'rock',
    sides: [true, false],
    grv: 'f120',
    rock: 'last'
  },
  {
    id: 'rock-last-f121-live',
    g: 'ROCKS OVER THE BASS',
    t: 'ROCKS OVER THE BASS · LIVE: THE LAST CHORD',
    q: 'A fresh LIVE groove. On one side the last chord of the four rocks over its bass note: sus, the four over the bass, home. On the other the chords play as dealt. Which groove would you rather hear again?',
    kind: 'rock',
    sides: [true, false],
    grv: 'f121',
    rock: 'last'
  },
  {
    id: 'rock-all-f147-french',
    g: 'ROCKS OVER THE BASS',
    t: 'ROCKS OVER THE BASS · HOUSE: EVERY CHORD',
    q: 'A fresh HOUSE groove. On one side every chord rocks over its own bass note. On the other the chords play as dealt. Is every chord too much, or is this the sound?',
    kind: 'rock',
    sides: [true, false],
    grv: 'f147',
    rock: 'all'
  },
  /* THE HOME ANCHOR (Wim 2026-12-23: "do we use the scale notes or better the first chord notes?"), 00-core.js: a staying hook hangs on the key,
     not on the loop's first chord. Playback A/B on saved grooves whose loop does not start at home */
  {
    id: 'anckey-f104-italo',
    g: 'THE HOME ANCHOR',
    t: 'THE HOME ANCHOR · ITALO: WHERE THE TUNE HANGS',
    q: 'A fresh ITALO groove whose chords do not start on the home chord. On one side the tune hangs on the key. On the other it hangs on the first chord (as before). Which tune would you rather hear again?',
    kind: 'anckey',
    sides: [true, false],
    grv: 'f104'
  },
  {
    id: 'anckey-f139-live',
    g: 'THE HOME ANCHOR',
    t: 'THE HOME ANCHOR · LIVE: WHERE THE TUNE HANGS',
    q: 'A fresh LIVE groove whose chords do not start on the home chord. On one side the tune hangs on the key. On the other it hangs on the first chord (as before). Which tune would you rather hear again?',
    kind: 'anckey',
    sides: [true, false],
    grv: 'f139'
  },
  /* THE LONG RUB (2026-12-23, 00-core.js seamRub, heldAvoid): a held colour note gives way to the note another part already holds */
  {
    id: 'seamrub-f155-italo',
    g: 'THE LONG RUB',
    t: 'THE LONG RUB · ITALO: PARTS THAT STEP ASIDE',
    q: 'A fresh ITALO groove, all parts. On one side a held note moves when it would rub against a note another part is holding. On the other both notes sound (as before). Which band sounds cleaner to you, or do you miss the rub?',
    kind: 'seamrub',
    sides: [true, false],
    grv: 'f155'
  },
  /* STAYS / RIDES (2026-12-21, 00-core.js; plan stage 4): the six OVER CHORDS modes become two. Playback A/B, the
     groove's own cards both sides, only RIDES_OLD differs; fresh f156 f167 (f153..f176 appended in 48e-fresh-grooves-153.js) */
  {
    id: 'stays-riff-f156-french',
    g: 'STAYS / RIDES',
    t: 'STAYS / RIDES · HOUSE: A RIFF THAT STAYS PUT',
    q: 'A fresh HOUSE groove with a wah riff that keeps its tune while the chords move. On one side a riff note on a strong beat that clashes with the chord lands on a note that fits. On the other the riff plays its notes exactly as written. Which groove would you rather hear again?',
    kind: 'stays',
    sides: [true, false],
    grv: 'f156'
  },
  {
    id: 'stays-chop-f167-italo',
    g: 'STAYS / RIDES',
    t: 'STAYS / RIDES · ITALO: A CHOP THAT RIDES THE CHORDS',
    q: 'A fresh ITALO groove with a ping-pong chop hook. On one side every note rides the chords: the figure moves whole onto each new chord, like an arp. On the other it keeps its notes while the chords move under it (as before). Which groove would you rather hear again?',
    kind: 'stays',
    sides: [true, false],
    grv: 'f167'
  },
  /* UI AUDIT PHASE 3 (2026-12-21): the knob ranges grew — the bass FILTER opens to ~5 kHz
     (was 2.5 kHz), the drums FILTER closes to ~200 Hz (was 500 Hz) and master AIR reaches
     +4 dB (was 0). Playback-time A/Bs: the item parks the control where the ranges differ
     (x.filtPin / x.mstAir, applied in tnSetup) and FILT_OLD / AIR_OLD clamps it back to the
     old range on the other side. Wim's ear decides whether the new extremes stay */
  {
    id: 'filt-bass-top',
    g: 'BASS',
    t: 'BASS FILTER · WIDE OPEN',
    q: 'Same groove both sides, the bass FILTER parked wide open for the whole play. On one side it opens to 5 kHz — the click and string top on the bass. On the other it stops where it used to, at 2.5 kHz. Listen to the top of the bass: which side sits better?',
    kind: 'filtrange',
    sides: [true, false],
    sideNames: ['OPEN TO 5K', 'STOPS AT 2.5K'],
    seed: 4242,
    pack: 'french',
    filtPin: { p: 'bass', hz: 5000 }
  },
  {
    id: 'filt-drums-bottom',
    g: 'DRUMS',
    t: 'DRUM FILTER · UNDERWATER',
    q: 'Same groove both sides, the drum FILTER parked at the very bottom for the whole play. On one side it closes to 200 Hz — the filter-house underwater kit. On the other it stops where it used to, at 500 Hz. Listen to the kit sink: which side would you use?',
    kind: 'filtrange',
    sides: [true, false],
    sideNames: ['DOWN TO 200', 'STOPS AT 500'],
    seed: 5151,
    pack: 'paris',
    filtPin: { p: 'drums', hz: 200 }
  },
  {
    id: 'air-top',
    g: 'MASTER',
    t: 'MASTER AIR · PAST THE REFERENCE',
    q: 'Same groove both sides, MASTER AIR pushed near the top for the whole play. On one side AIR can add sparkle past the reference tune, up to +4 dB. On the other it stops at the reference, as it used to. Listen over the whole mix: which top end do you want?',
    kind: 'airrange',
    sides: [true, false],
    sideNames: ['ADDS AIR', 'AS BEFORE'],
    seed: 4113,
    pack: 'philly',
    mstAir: 0.92
  },
  /* STAGE 1 B LAYERS (2026-12-22): the ear gates judge 16-bar SONG FRAGMENTS (a verse block,
     then the hook), never isolated grooves — B only exists where sections exist. The pair is
     dealt per side inside tnSetup (kind vlsong, 48b-tonight.js + 50p-vlayer.js). */
  {
    id: 'vl-arrival-french',
    g: 'B LAYERS',
    t: 'B LAYERS · THE HOOK ARRIVES',
    q: 'A 16-bar song fragment: a verse, then the hook. On one side the verse has its own hook and answer — a B pair, dealt as a pair to sit under the main hook — and the main hook arrives over them. On the other the verse has no hook of its own: the strings ghost the main hook, as songs play today. Listen to Lola in the verse, then to the moment the hook lands: which arrival works?',
    kind: 'vlsong',
    variant: 'arrival',
    sides: [true, false],
    sideNames: ['VERSE HOOK', 'GHOST ONLY'],
    seed: 6121,
    pack: 'french'
  },
  {
    id: 'vl-distance-italo',
    g: 'B LAYERS',
    t: 'B LAYERS · HOW FAR SHOULD B STAND FROM A?',
    q: 'The same 16-bar fragment both sides, each with its own verse pair. On one side the verse hook is a VARIATION of the main hook — the same figure, moved. On the other it is a NEW figure that only shares the band. Both sit under the main hook. Listen to the verse hook against the hook you know is coming: which distance feels right?',
    kind: 'vlsong',
    variant: 'distance',
    sides: [true, false],
    sideNames: ['VARIATION', 'NEW FIGURE'],
    seed: 7231,
    pack: 'italo'
  },
  {
    id: 'vl-ghost-live',
    g: 'B LAYERS',
    t: 'B LAYERS · THE STRINGS GHOST UNDER B',
    q: 'The same fragment, the same verse pair both sides. On one side the strings ALSO keep ghosting the main hook through the verse, under the verse hook. On the other the ghost steps aside and the verse hook has the line alone. Listen to Odette in the verse: does the ghost help the verse, or crowd it?',
    kind: 'vlsong',
    variant: 'ghost',
    sides: [true, false],
    sideNames: ['GHOST ON', 'GHOST OFF'],
    seed: 8341,
    pack: 'live'
  },
  {
    id: 'vl-ghostnotes-write',
    g: 'B LAYERS',
    t: 'GHOST NOTES · WRITE AGAINST THE BAND',
    q: 'A writing task, not a listen. This item deals a verse pair and opens pattern B: go to Lola’s page in pattern B (the song board’s PATTERNS panel opens it), WRITE — the picture shows the band’s real notes under yours, each part in its own colour, with GHOSTS on. Write a few notes of a verse hook against them. Then say it plainly: did seeing the band’s notes change a note you wrote?',
    kind: 'vlghost',
    sides: [true, false],
    sideNames: ['CHANGED A NOTE', 'CHANGED NOTHING'],
    seed: 9451,
    pack: 'french'
  },
  /* STAGE 2 (2026-12-22): the B pair's conversation, judged on the same 16-bar fragments.
     The talk lane's spacing, dealt on the VERSE pair only: Odette's verse answers are made
     from Lola's verse hook on both sides; only the spacing changes (vlTnSetup 'talkspace').
     The hook sections play the A pair exactly as dealt — the spacing is the verse pair's. */
  {
    id: 'vl-talk-close-munich',
    g: 'B LAYERS',
    t: 'B LAYERS · THE VERSE PAIR TALKS: CLOSE OR FAR APART',
    q: 'A 16-bar song fragment: a verse, then the hook. The verse has its own hook and answer both sides, and Odette’s verse answers are made from Lola’s verse hook both sides. On one side the answer comes a beat after the call, twice in every four bars. On the other the hook plays a bar, leaves a bar of air, and the answer takes the third bar. Listen to Odette against Lola in the verse: which distance makes the verse feel like one conversation?',
    kind: 'vlsong',
    variant: 'talkspace',
    spaces: ['one', 'bar'],
    sides: [true, false],
    sideNames: ['A BEAT LATER', 'A BAR LATER'],
    seed: 4242,
    pack: 'munich'
  },
  {
    id: 'vl-talk-long-italo',
    g: 'B LAYERS',
    t: 'B LAYERS · THE VERSE PAIR TALKS: SHORT OR LONG RANGE',
    q: 'The same fragment idea, a different song. Odette’s verse answers are made from Lola’s verse hook both sides. On one side the pair swaps every two bars: two bars of hook, then two bars of answer. On the other the hook holds the verse for three bars and the answer takes the last bar alone. Listen to the verse only: which range keeps the verse moving?',
    kind: 'vlsong',
    variant: 'talkspace',
    spaces: ['two', 'last'],
    sides: [true, false],
    sideNames: ['TWO AND TWO', 'THE LAST BAR'],
    seed: 7231,
    pack: 'italo'
  },
  {
    id: 'vl-vox-verse-philly',
    g: 'B LAYERS',
    t: 'B LAYERS · ODETTE UNDER YOUR VERSE VOCAL',
    q: 'Put a vocal on a pad first (THE BOOTH or SING) and set it to sing through the song (EVERY). Same fragment and same vocal both sides. In the verse, on one side Odette answers in your gaps and holds one note under your voice, the way she already does under the hook. On the other she plays no answers in the verse at all — her first answer comes with the hook. Listen to the verse: which side serves the take?',
    kind: 'vlsong',
    variant: 'voxfloor',
    sides: [true, false],
    sideNames: ['IN YOUR GAPS', 'RESTS THROUGHOUT'],
    seed: 5151,
    pack: 'philly'
  },
  /* STAGE 3 (2026-12-22): ARP ON TOP on both layers — a quiet generated arp voice above the
     melodic hook, playing only in the hook's own air (nobody's floor: not the lead's steps,
     not the answer's, not the vocal's). Judged per layer on the same 16-bar fragments: the
     A items play the main hook through verse and hook (no verse pair — the A arp is the
     subject); the B items pair-deal and the arp lives on the verse hook only. Seeds probed
     in-page over repeated loads for their character (deals vary per load): the airy seeds
     gave the arp room on most loads, the busy ones almost none — which is the design. */
  {
    id: 'arptop-a-airy-cosmic',
    g: 'ARP ON TOP',
    t: 'ARP ON TOP · THE MAIN HOOK, WITH AIR',
    q: 'A 16-bar song fragment, the main hook playing through verse and hook. On one side a quiet arp voice plays above Lola’s hook, only in the gaps her line leaves. On the other the hook plays alone, as today. Listen to Lola’s line: does the sparkle on top add life without changing her shape?',
    kind: 'vlsong',
    variant: 'arptop',
    layer: 'A',
    topV: [2, 1, 1, 0, 0, 2],
    sides: [true, false],
    sideNames: ['ARP ON', 'ARP OFF'],
    seed: 6121,
    pack: 'cosmic'
  },
  {
    id: 'arptop-a-busy-italo',
    g: 'ARP ON TOP',
    t: 'ARP ON TOP · THE MAIN HOOK, BUSY',
    q: 'The same idea on a busy main hook: Lola’s line leaves almost no gaps. On one side the arp on top is switched on anyway — it may only use what little air there is. On the other it is off. Listen to the hook: does the busy line stay clean, or does the decoration crowd it?',
    kind: 'vlsong',
    variant: 'arptop',
    layer: 'A',
    topV: [2, 1, 1, 0, 0, 2],
    sides: [true, false],
    sideNames: ['ARP ON', 'ARP OFF'],
    seed: 7231,
    pack: 'italo'
  },
  {
    id: 'arptop-b-airy-italo',
    g: 'ARP ON TOP',
    t: 'ARP ON TOP · THE VERSE HOOK, WITH AIR',
    q: 'A 16-bar fragment with its own verse pair. In the verse, on one side a quiet arp voice plays above the VERSE hook, in its gaps; the main hook arrives plain. On the other the verse hook plays alone. Listen to the verse hook, then to the join: does the verse gain sparkle without stealing the hook’s entrance?',
    kind: 'vlsong',
    variant: 'arptop',
    layer: 'B',
    topV: [2, 1, 1, 0, 0, 2],
    sides: [true, false],
    sideNames: ['ARP ON', 'ARP OFF'],
    seed: 7231,
    pack: 'italo'
  },
  {
    id: 'arptop-b-busy-french',
    g: 'ARP ON TOP',
    t: 'ARP ON TOP · THE VERSE HOOK, BUSY',
    q: 'A verse pair whose verse hook is busy — it leaves the arp only a few gaps. On one side the arp on top is on for the verse hook; on the other it is off. The main hook plays the same both sides. Listen to the verse: does the little the arp plays sit right, or should a busy verse hook be left alone?',
    kind: 'vlsong',
    variant: 'arptop',
    layer: 'B',
    topV: [2, 1, 1, 0, 0, 2],
    sides: [true, false],
    sideNames: ['ARP ON', 'ARP OFF'],
    seed: 6121,
    pack: 'french'
  },
  {
    id: 'arpdeal-cosmic',
    g: 'ARP ON TOP',
    t: 'ARP ON TOP · THE DEALER’S PICK',
    q: 'This groove is one the dealer itself chose to put an arp on top of — the switch and its settings are the dealer’s, in a world where it is allowed to deal them. On one side you hear its pick as dealt. On the other the arp is taken back off. Listen to the whole groove: does the dealer’s pick belong on this one?',
    kind: 'vlsong',
    variant: 'arpdeal',
    sides: [true, false],
    sideNames: ['DEALT ON', 'LEFT OFF'],
    seed: 2024,
    pack: 'cosmic'
  },
  /* CALL, AIR, RESPONSE for the hook (2026-12-22, 24-generators.js hookAnswer): Wim: "hook call and response timing is too
     dense as well". Fresh f169 f158 */
  {
    id: 'hookair-f169-live',
    g: 'CALL AND RESPONSE',
    t: 'THE HOOK CALLS, THEN BREATHES · LIVE',
    q: "A fresh LIVE groove with the hook's CALL & ANSWER on. On one side the hook calls in bar 1, leaves bar 2 empty, answers in bar 3 and leaves bar 4 empty. On the other it plays two full bars for the call and two for the answer, no pause (as before). Which one feels like a question and an answer?",
    kind: 'hookair',
    sides: [true, false],
    grv: 'f169'
  },
  {
    id: 'hookair-f158-italo',
    g: 'CALL AND RESPONSE',
    t: 'THE HOOK CALLS, THEN BREATHES · ITALO',
    q: "A fresh ITALO groove with the hook's CALL & ANSWER on. On one side the hook calls in bar 1, leaves bar 2 empty, answers in bar 3 and leaves bar 4 empty. On the other it plays two full bars for the call and two for the answer, no pause (as before). Which one feels like a question and an answer?",
    kind: 'hookair',
    sides: [true, false],
    grv: 'f158'
  },
  /* A/B PATTERNS (2026-12-22): the two births of pattern B, judged on the same 16-bar
     fragments. One side's verse pair is DERIVED from the main hook (the new default birth:
     same rhythm skeleton, new pitches, sitting under the hook); the other's is DEALT NEW
     (the old pair deal). The question on every item: does the derived verse feel like it
     belongs to THIS song — and which birth serves the verse better? */
  {
    id: 'pb-derive-french',
    g: 'A/B PATTERNS',
    t: 'A/B PATTERNS · FRENCH — THE VERSE HOOK (LOLA): DERIVED B OR DEALT B?',
    q: 'A 16-bar song fragment: a verse, then the hook. Both sides have their own verse hook and answer. On one side the verse hook is DERIVED from the main hook — same rhythm, new pitches, sitting under it. On the other it is DEALT NEW, a stranger judged to fit under the hook. Listen to Lola in the verse, then to the moment the main hook lands: which verse hook belongs to this song?',
    kind: 'vlsong',
    variant: 'derivebirth',
    sides: [true, false],
    sideNames: ['DERIVED FROM A', 'DEALT NEW'],
    seed: 6121,
    pack: 'french'
  },
  {
    id: 'pb-derive-italo',
    g: 'A/B PATTERNS',
    t: 'A/B PATTERNS · ITALO — THE VERSE HOOK (LOLA): DERIVED B OR DEALT B?',
    q: 'A 16-bar song fragment: a verse, then the hook. Both sides have their own verse hook and answer. On one side the verse hook is DERIVED from the main hook — same rhythm, new pitches, sitting under it. On the other it is DEALT NEW, a stranger judged to fit under the hook. Listen to Lola in the verse, then to the moment the main hook lands: which verse hook belongs to this song?',
    kind: 'vlsong',
    variant: 'derivebirth',
    sides: [true, false],
    sideNames: ['DERIVED FROM A', 'DEALT NEW'],
    seed: 7231,
    pack: 'italo'
  },
  {
    id: 'pb-derive-munich',
    g: 'A/B PATTERNS',
    t: 'A/B PATTERNS · MUNICH — THE VERSE ANSWER (ODETTE): DERIVED B OR DEALT B?',
    q: 'A 16-bar song fragment: a verse, then the hook. Both sides have their own verse hook and answer. On one side the verse answer is DERIVED — made from the derived verse hook, the way answers are made from hooks. On the other the pair is DEALT NEW together. Listen to Odette answering Lola in the verse: which answer converses better?',
    kind: 'vlsong',
    variant: 'derivebirth',
    sides: [true, false],
    sideNames: ['DERIVED FROM A', 'DEALT NEW'],
    seed: 4242,
    pack: 'munich'
  },
  {
    id: 'pb-derive-philly',
    g: 'A/B PATTERNS',
    t: 'A/B PATTERNS · PHILLY — THE VERSE HOOK (LOLA): DERIVED B OR DEALT B?',
    q: 'A 16-bar song fragment: a verse, then the hook. Both sides have their own verse hook and answer. On one side the verse hook is DERIVED from the main hook — same rhythm, new pitches, sitting under it. On the other it is DEALT NEW, a stranger judged to fit under the hook. Listen to Lola in the verse, then to the moment the main hook lands: which verse hook belongs to this song?',
    kind: 'vlsong',
    variant: 'derivebirth',
    sides: [true, false],
    sideNames: ['DERIVED FROM A', 'DEALT NEW'],
    seed: 5151,
    pack: 'philly'
  },
  {
    id: 'pb-derive-cosmic',
    g: 'A/B PATTERNS',
    t: 'A/B PATTERNS · COSMIC — THE WHOLE VERSE (LOLA + ODETTE): DERIVED B OR DEALT B?',
    q: 'A 16-bar song fragment: a verse, then the hook. Both sides have their own verse hook and answer. On one side the whole verse pair is DERIVED from the main hook; on the other it is DEALT NEW. Listen to the verse as a whole — hook, answer, and how the hook section lands after it: which birth makes the song feel like one song?',
    kind: 'vlsong',
    variant: 'derivebirth',
    sides: [true, false],
    sideNames: ['DERIVED FROM A', 'DEALT NEW'],
    seed: 3141,
    pack: 'cosmic'
  },
  {
    id: 'pb-derive-live',
    g: 'A/B PATTERNS',
    t: 'A/B PATTERNS · LIVE — THE VERSE HOOK (LOLA): DERIVED B OR DEALT B?',
    q: 'A 16-bar song fragment: a verse, then the hook. Both sides have their own verse hook and answer. On one side the verse hook is DERIVED from the main hook — same rhythm, new pitches, sitting under it. On the other it is DEALT NEW, a stranger judged to fit under the hook. Listen to Lola in the verse, then to the moment the main hook lands: which verse hook belongs to this song?',
    kind: 'vlsong',
    variant: 'derivebirth',
    sides: [true, false],
    sideNames: ['DERIVED FROM A', 'DEALT NEW'],
    seed: 8341,
    pack: 'live'
  }
];

/* QUEUE ORDER (v1.914, Wim 2026-12-18: "Why at the end of the TODAY queue?"). The sheet reopens on the first
   unrated item and a batch only opens when the one before it is rated, so what Wim has not heard yet should come
   in the order he wants to hear it: the eight v1.913 items first (strings by the card, strings from the hook, the
   new grown hooks), then the two v1.912 hook items, then the older unrated ones. The 26 items he rated on
   2026-12-17 (docs/listening/today-2026-12-17-v1.907.txt) keep their places in front. The ids below move to the
   end of the list in this order; a new item is written before them in the array or added here. */
const TODAY_LATE = [
  'hook-pat-vocal',
  'arr-rubbing-10',
  'arr-italo-23',
  'tune-notcoherent-1',
  'str-room-under',
  'str-room-above'
];
TODAY_LATE.forEach(id => {
  const i = TODAY.findIndex(x => x.id === id);
  if (i >= 0) TODAY.push(TODAY.splice(i, 1)[0]);
});
/* v1.861 FULL RESET (Wim, 2026-12-15): every item from before the 2026-12-15 fix batches was retired
   from the sheet; only the items that judge the current changes remained. On 2026-12-16, under the
   saved-groove compatibility suspension, the retired definitions were DELETED outright (Wim: "As you
   say") — they are not coming back by editing this rule. Stored ratings for the deleted ids stay in
   dd_today, untouched and never shown. TODAY_KEEP remains as the sheet's guard: a future item that
   is not listed here is switched off ('reset') until it is added. */
const TODAY_KEEP = [
  'drumways-f157-live',
  'drumways-f170-italo',
  'drumways-f174-french',
  'str-pedal-guard',
  'str-seam-cut',
  'chord-colours-inkey',
  'keys-passing-chord',
  'str-resolution-pass',
  'str-pass-live',
  'str-pass-italo',
  'str-pass-house',
  'str-turn-both',
  'vox-filter-family',
  'dx-strings-ceiling',
  'hook-peak-settles',
  'house-piano-decays',
  'str-sustain-match',
  'hook-ceiling-line',
  'bass-pass-root',
  'bass-pass-italo',
  'gtr-pass-ring',
  'gtr-pass-knock',
  'bass-pass-moog',
  'arr-notcoherent-1',
  'arr-notcoherent-18',
  'arr-rubbing-10',
  'arr-italo-23',
  'tune-notcoherent-1',
  'str-room-under',
  'str-room-above',
  'hook-pat-vocal',
  'str-pair-avoid',
  'str-from-hook-with',
  'str-from-hook-answer',
  'str-from-hook-counter',
  'str-from-hook-stabs',
  'str-from-hook-run',
  'hook-grown-motif',
  'hook-grown-call',
  'dom-six-italo',
  'dom-six-house',
  'dom-six-live',
  'dom-sus-italo',
  'dom-sus-house',
  'dom-sus-live',
  'hook-snd-brass-soft',
  'hook-snd-horns-flute',
  'hook-snd-space-sax',
  'hook-snd-solina-fmstr',
  'hook-snd-filter-square',
  'hook-snd-odyssey-growl',
  'hook-thick-fatsoft',
  'hook-thick-fmgrowl',
  'hook-thick-fmwah',
  'hook-thick-fmsax',
  'hook-up-lofisq',
  'hook-up-steelpan',
  'hook-up-dxstrings',
  'hook-up-dxfullstr',
  'hook-up-silkpoly',
  'hook-up-odyssey',
  'hook-up-obbrass',
  'hook-up-hornens',
  'hook-up-softhorns',
  'hook-up-ridestab',
  'hook-up-velvetstab',
  'pown-live-drummer',
  'pown-house-drummer',
  'pown-italo-strings',
  'pown-live-keys',
  'pown-italo-hook',
  'drum-pickup-ghost',
  'vox-big-mic',
  'harm-italo-g1141336',
  'harm-dom-r5',
  'harm-dom-live',
  'harm-root-r23',
  'harm-col-r20',
  'callresp-french-r1',
  'callresp-italo',
  'callresp-cosmic-r22',
  'echo-stack-r1',
  'echo-stack-italo',
  'wide-bar-r1',
  'wide-two-italo',
  'wide-last-r22',
  'wide-one-r7' /* ONE AND ONE and FOUR AND FOUR (2026-12-18, evening): the two spacings from the timing research */,
  'wide-eight-r5',
  'strsnd-philly',
  'strsnd-obx',
  'strsnd-juno',
  'strsnd-polysix',
  'strsnd-violins',
  'strsnd-orch',
  'strsnd-pstr',
  'strsnd-pstrhi',
  'strsnd-pbrsec',
  'strsnd-pfmstr',
  'strsnd-harp',
  'strsnd-glass',
  'strsnd-spicc',
  'strsnd-marimba',
  'strsnd-celesta',
  'snd-hkwalk',
  'ansfit-f20-italo',
  'ansfit-f9-french',
  'ansfit-f16-live',
  'answay-hold-f22-live' /* THE ANSWER STEP (2026-12-18, stage 3): fresh grooves f22, f23, f18, f7, f15 */,
  'answay-shadow-f23-italo',
  'answay-stabs-f18-french',
  'answay-trade-f7-live',
  'ansstep-f15-french',
  'seat-brass-f25-live' /* THE SEATS (2026-12-18, stage 4): fresh grooves f25, f32 */,
  'seat-brass-f32-italo',
  'seat-keys-f27-french' /* THE SEATS II (2026-12-19): fresh grooves f27, f4, f31 */,
  'seat-lick-f4-live',
  'seat-arp-f31-live',
  'vox-floor-f29-italo' /* THE VOCAL HAS THE FLOOR (2026-12-19): fresh groove f29 */,
  'snd-flad-dark',
  'snd-flad-open',
  'mixc-live' /* MIX VOICED TO THE ANALYZER CORPUS (2026-12-18) */,
  'mixc-italo',
  'mixc-french',
  'keysup-f10-live',
  'keysup-f17-italo',
  'strvox-f28-live',
  'strvox-f26-italo',
  'hookoct-f14-italo',
  'hookoct-f24-french',
  'rfdeal-gtr-live' /* RECORD FIT stage 3 (2026-12-19) */,
  'rfdeal-gtr-boogie',
  'rfdeal-gtr-italo',
  'rfhook-live' /* RECORD FIT stage 4 step 2 (2026-12-19): the judge picks the hook */,
  'rfhook-boogie',
  'rfhook-italo',
  'rfhook-french',
  'rfredeal-keys' /* RECORD FIT stage 4 step 3 (2026-12-21): the judge redeals the other parts */,
  'rfredeal-chank',
  'rfredeal-hstr',
  'rfredeal-bass' /* the bass joins the judged redeal only (2026-12-21, Wim: first deals untouched; see 47i) */,
  'hookgen-f34-live-172', /* THE HOOK GENERATOR batch 1 (2026-12-19) */
  'hookgen-f34-live-208',
  'hookgen-f37-live-210',
  'hookgen-f37-live-215',
  'hookgen-f43-live-194',
  'hookgen-f43-live-253',
  'hookgen-f46-live-111',
  'hookgen-f46-live-135',
  'hookgen-f35-italo-248',
  'hookgen-f35-italo-029',
  'hookgen-f44-italo-007',
  'hookgen-f47-italo-151',
  'hookgen-f47-italo-089',
  'hookgen-f33-french-092',
  'hookgen-f33-french-103',
  'hookgen-f36-french-166',
  'hookgen-f36-french-227',
  'hookgen-f39-french-212',
  'hookgen-f39-french-074',
  'hookgen-f42-french-198',
  'hookgen-f45-french-269',
  'glue-bed-f52-live' /* THE GLUE (2026-12-19) */,
  'glue-bed-f53-italo',
  'glue-push-f49-live',
  'glue-push-f50-italo',
  'glue-push-f48-french',
  'glue-bass-f55-live',
  'glue-bass-f38-italo',
  'glue-bass-f51-french',
  'lock-f40-live' /* THE LOCK PASS (2026-12-19) */,
  'lock-f56-italo',
  'lock-f30-french',
  'shape-f67-live' /* PHASE 4b SHAPE CARDS step 1 (2026-12-19): the library card's pitches written for the groove; fresh f67, f41, f65, f69 */,
  'shape-f41-italo',
  'shape-f65-italo',
  'shape-f69-french',
  'kone-f71-italo' /* CHORDS BATCH 2 stage B (2026-12-19): single notes, density, the bar anchor; fresh f71, f19, f63 */,
  'kone-f19-live',
  'kdens-f63-french',
  'kanchor-italo',
  'kbed-f13-live' /* CHORDS BATCH 2 stage C (2026-12-19): the bed sound; fresh f13, f68 */,
  'kbed-f68-italo',
  'kbed2-f13-live' /* stage C v2: the short swell, -8 dB, 2 notes (same grooves: the only ones where it plays) */,
  'kbed2-f68-italo',
  'keyslv-f57-french' /* KEYS LOUDER (2026-12-19): fresh f57 */,
  'kbed3-f68-italo' /* stage C v3: the swell on the stabs' timing */,
  'kbed3-f13-live',
  'vapoly-f71-italo' /* VA POLY IN TUNE (2026-12-19): f71 again, the groove Wim flagged */,
  'progh-f54-french' /* stage C2 house progressions: fresh f54, f60, f66 */,
  'progh-f60-french',
  'progh-f66-french',
  'hharm-col-f78-french' /* stage C2 steps 1-2: fresh f78, f75 */,
  'hharm-dom-f75-french',
  'kfx-amp-f97-live' /* CHORDS stage D: the keys feel and effects */,
  'kfx-bark-f80-italo',
  'kfx-comp-f74-italo',
  'kfx-pedal-f70-live',
  'kfx-echo-f72-french',
  'kfx-phase-f77-italo',
  'kfx-space-f94-live',
  'kfx-space-f102-french',
  'kfx-roll-f101-italo',
  'kfx-vel-f98-italo',
  'kfx-wide-f100-live',
  'kfx-rel-f96-french',
  'juno-poly-f84-french' /* JUNO LANE stage 1 (2026-12-20): fresh f84, f83, f61 */,
  'juno-pluck-f83-italo',
  'juno-lead-f61-live',
  'juno-up-junopoly-f81-french',
  'juno-up-junopluck-f86-italo',
  'juno-up-polystab-f79-live',
  'juno-up-frenchfilter-f90-french',
  'juno-up-fatsoft-f64-live',
  'juno-up-warmbrass-f58-live',
  'juno-up-softhorns-f76-live',
  'juno-up-silkpoly-f59-italo',
  'juno-up-velvetstab-f73-live',
  'juno-up-nupluck-f62-italo',
  'juno-up-italosq-f89-italo',
  'brphys-f103-live',
  'brphys-f92-italo',
  'brphys-f87-french',
  'eight-house-r1',
  'eight-italo-r7',
  'eight-live-busy',
  'eight-italo-strings',
  'eight-hook-r7',
  'progdim-f111-french',
  'progdim-f114-french',
  'progdim-f112-live' /* SCALE DEAL stage 1 (2026-12-20): the progression guard; fresh f111, f114, f112 */,
  'seat-arp-f107-italo',
  'seat-arp-f110-italo' /* v2.002 THE SYNTH ARP IN ITALO: listed so they park (judged in the chat) instead of reset */,
  'scalew-f145-live' /* SCALE DEAL stage 2 (2026-12-20): the scale table (f133/f145, f137/f149, f138/f150) and a major-home card (f142) */,
  'scalew-f149-italo',
  'scalew-f150-french',
  'majhome-f142-live',
  'gram-f124-live-252',
  'gram-f124-live-219',
  'gram-f125-italo-099',
  'gram-f125-italo-200',
  'gram-f132-french-070',
  'gram-f132-french-040' /* HOOK GRAMMAR (2026-12-20): grammar card vs the groove's premade hook, f124 f125 f132 */,
  'mut-f131-bass',
  'mut-f88-keys',
  'mut-f91-chank',
  'mut-f113-lead',
  'mut-f91-lead',
  'mut-f117-hstr' /* FUN FIRST batch one (2026-12-20): MUTATE, one part's dial per item, f131 f88 f91 f113 f117 */,
  'touch-vel-f148-live',
  'touch-var-f143-italo',
  'touch-both-f144-french' /* TOUCH (2026-12-21): velocity moves the tone, no two notes the same; f148 f143 f144 */,
  'body-f141-french',
  'body-f151-live',
  'gdown-f152-italo' /* BASS BODY + GUITAR DOWN (2026-12-21): f141 f151 f152 */,
  'ksub-f172-live',
  'bwgt-f173-italo',
  'bwgt-f159-french' /* SOUND TEN 1, 2 (2026-12-23, parked): f172 f173 f159 */,
  'sharp-pizz-f160',
  'sharp-funkclav-f175',
  'sharp-clavphase-f135' /* SHARP THREE (2026-12-23): f160 f175 f135 */,
  'gramdeal-f146-italo',
  'gramdeal-f128-italo',
  'gramdeal-f127-live',
  'gramdeal-f93-french' /* GRAMMAR HOOKS DEALT (2026-12-21): f146 f128 f127 f93 */,
  'gramans-f115-live',
  'gramans-f116-italo',
  'gramans-f108-french' /* THE GRAMMAR ANSWERS (2026-12-21): f115 f116 f108 */,
  'rock-last-f120-french',
  'rock-last-f121-live',
  'rock-all-f147-french' /* ROCKS OVER THE BASS (2026-12-21): f120 f121 f147 */,
  'hookair-f169-live',
  'hookair-f158-italo' /* CALL, AIR, RESPONSE for the hook (2026-12-22): f169 f158 */,
  'anckey-f104-italo',
  'anckey-f139-live' /* THE HOME ANCHOR (2026-12-23): f104 f139 */,
  'seamrub-f155-italo' /* THE LONG RUB (2026-12-23): f155 */,
  'stays-riff-f156-french',
  'stays-chop-f167-italo' /* STAYS / RIDES (2026-12-21): f156 f167 */,
  'filt-bass-top',
  'filt-drums-bottom',
  'air-top' /* UI AUDIT PHASE 3 (2026-12-21): the new filter / AIR extremes */
];
/* THE QUEUE NOW (2026-12-18): the three CALL AND RESPONSE items, then THE BASS CARD REWRITE (seven old-line vs new-line
   items, two pinned-pump items). The six v1.932 items (THE HOOK MOVES BY STEP, A NEW GUITAR
   RHYTHM) are rated (docs/listening/today-2026-12-18-v1.932-hook-step-guitar.txt) and parked. Before: stages F and G; BIG MIC parked. The five THE LAYERS AGREE
   items (stage E) are rated (docs/listening/today-2026-12-18-v1.930-layers-agree.txt) and parked. The 15 items of v1.928 (ON THE
   BEAT, THE PART SPREAD, the stay riff, three hook sounds) are rated (docs/listening/today-2026-12-18-v1.928-part-spread.txt) and parked.
   Before that (Wim, 2026-12-18: "remove everything except this and the edited sounds"): the ON
   THE BEAT items first (stage C), then THE PART SPREAD (stage D) and the stay riff, then the hook sounds and BIG MIC still open. The phrase-end (stage A) and EIGHT BARS
   (stage B) items are rated (docs/listening/today-2026-12-18-v1.925-eight-bars.txt) and parked. Every other item is PARKED: its definition, flag,
   ratings and tests stay, the sheet skips it. The 42 items he rated on 2026-12-18 are in docs/listening/; the six
   hook-snd calibration pairs, the dominant-chord items and str-room-above are unrated: take an id out of the parking
   by adding it here. */
const TODAY_NOW = [
  /* SHARP THREE (2026-12-23), judged in the chat */
  'sharp-pizz-f160',
  'sharp-funkclav-f175',
  'sharp-clavphase-f135',
  /* CLEARED (Wim, 2026-12-19 11:43: "Please clear today list"): every item is parked after the v1.962 export
     (docs/listening/today-2026-12-19-v1.962-shape-cards.txt, 95/97 rated; shape-f67-live and seat-lick-f4-live left
     unrated). Definitions, flags, ratings and tests stay; add an id here to bring an item back. */
  /* the v1.978 seven are rated (docs/listening/today-2026-12-19-v1.978-chords.txt) and parked */
  /* the v2.002 forty (chords, HOUSE harmony, keys FX, JUNO, PHYSICAL BRASS, SCALE DEAL) are rated, 40/40
     (docs/listening/today-2026-12-20-v2.002-chords-juno-brass.txt) and parked */
  /* THE SYNTH ARP IN ITALO (2026-12-20): judged as blind WAV pairs in the chat instead (1-1 split,
     docs/listening/chat-2026-12-20-italo-synth-arp-blind.txt): parked */
  /* WIM'S EAR ORDER (2026-12-22): the six gates of the B-layer / ARP ON TOP programme first —
     the hook's arrival, B's distance from A, the strings ghost under B, the verse-pair talk
     spacing, the arp on the airy main hook, the dealer's own arp pick. Everything else keeps
     its order behind them. */
  'vl-arrival-french',
  'vl-distance-italo',
  'vl-ghost-live',
  'vl-talk-close-munich',
  'arptop-a-airy-cosmic',
  'arpdeal-cosmic',
  /* SCALE DEAL stage 2: the scale table (whole grooves, one seed) and a major-home progression */
  'scalew-f145-live',
  'scalew-f149-italo',
  'scalew-f150-french',
  'majhome-f142-live',
  /* HOOK GRAMMAR: grammar card vs premade hook */
  'gram-f124-live-252',
  'gram-f124-live-219',
  'gram-f125-italo-099',
  'gram-f125-italo-200',
  'gram-f132-french-070',
  'gram-f132-french-040',
  /* FUN FIRST batch one (2026-12-20): MUTATE — the pick plus "did it spark an idea?" */
  'mut-f131-bass',
  'mut-f88-keys',
  'mut-f91-chank',
  'mut-f113-lead',
  'mut-f91-lead',
  'mut-f117-hstr',
  /* TOUCH (2026-12-21): velocity moves the tone, no two notes the same */
  'touch-vel-f148-live',
  'touch-var-f143-italo',
  'touch-both-f144-french',
  /* BASS BODY + GUITAR DOWN (2026-12-21) */
  'body-f141-french',
  'body-f151-live',
  'gdown-f152-italo',
  /* GRAMMAR HOOKS DEALT (2026-12-21): a new grammar card vs the dealt hook */
  'gramdeal-f146-italo',
  'gramdeal-f128-italo',
  'gramdeal-f127-live',
  'gramdeal-f93-french',
  /* THE GRAMMAR ANSWERS (2026-12-21): a grammar-written answer vs the dealt strings card */
  'gramans-f115-live',
  'gramans-f116-italo',
  'gramans-f108-french',
  /* ROCKS OVER THE BASS (2026-12-21) */
  'rock-last-f120-french',
  'rock-last-f121-live',
  'rock-all-f147-french',
  /* CALL, AIR, RESPONSE for the hook (2026-12-22) */
  'anckey-f104-italo',
  'anckey-f139-live',
  'seamrub-f155-italo',
  'hookair-f169-live',
  'hookair-f158-italo',
  /* STAYS / RIDES (2026-12-21) */
  'stays-riff-f156-french',
  'stays-chop-f167-italo',
  /* UI AUDIT PHASE 3 (2026-12-21): the new filter and AIR extremes, Wim's ear */
  'filt-bass-top',
  'filt-drums-bottom',
  'air-top',
  /* STAGE 1 B LAYERS (2026-12-22): the ghost-notes writing task (the three fragment gates
     sit at the front of the queue) */
  'vl-ghostnotes-write',
  /* STAGE 2 (2026-12-22): the B pair's conversation — the long-spacing item + the verse-vocal
     item (the close-spacing item sits at the front of the queue) */
  'vl-talk-long-italo',
  'vl-vox-verse-philly',
  /* STAGE 3 (2026-12-22): ARP ON TOP — busy hooks on both layers + the B-side airy hook
     (the airy A hook and the dealer's pick sit at the front of the queue) */
  'arptop-a-busy-italo',
  'arptop-b-airy-italo',
  'arptop-b-busy-french',
  /* A/B PATTERNS (2026-12-22): the two births of pattern B — derived vs dealt, six packs.
     Appended at the END at Wim's standing order: the six gates at the front stay first. */
  'pb-derive-french',
  'pb-derive-italo',
  'pb-derive-munich',
  'pb-derive-philly',
  'pb-derive-cosmic',
  'pb-derive-live',
  'drumways-f157-live',
  'drumways-f170-italo',
  'drumways-f174-french'
];
/* the twelve hook-sound items Wim rated on 2026-12-18 are decided (THICK_WON, 45-sounds.js): retired, ratings kept */
const TODAY_DECIDED = ['hook-thick-fatsoft', 'hook-thick-fmgrowl', 'hook-thick-fmwah', 'hook-thick-fmsax', 'hook-up-lofisq', 'hook-up-steelpan', 'hook-up-dxstrings', 'hook-up-dxfullstr', 'hook-up-silkpoly', 'hook-up-odyssey', 'hook-up-obbrass', 'hook-up-hornens',
  /* main publish (2026-12-19): Wim's strong blind wins, shipped as defaults with their old paths deleted (MIXC_OLD,
     KEYSUP_OFF, HKWALK_OLD, FLAD_OLD, ANSWER_OLD); both sides of these items now play the same */
  'drumways-f157-live', 'drumways-f170-italo', 'drumways-f174-french' /* the old hats won, v2.115 */,
  'mixc-live', 'mixc-italo', 'mixc-french', 'keysup-f10-live', 'keysup-f17-italo', 'snd-hkwalk', 'snd-flad-dark', 'snd-flad-open', 'ansstep-f15-french'];
TODAY.forEach(x => {
  if (!TODAY_KEEP.includes(x.id) && !TODAY_NOW.includes(x.id) && !x.off) x.off = 'reset'; /* 2026-12-23: 18 items of TODAY_NOW were missing from the sheet, never added to TODAY_KEEP */
});
TODAY.forEach(x => {
  if (!x.off && TODAY_DECIDED.includes(x.id)) x.off = 'retired';
});
TODAY.forEach(x => {
  if (!x.off && !TODAY_NOW.includes(x.id)) x.off = 'parked';
});
TODAY.sort((a, b) => {
  const i = TODAY_NOW.indexOf(a.id),
    j = TODAY_NOW.indexOf(b.id);
  return (i < 0) - (j < 0) || (i >= 0 ? i - j : 0);
});
