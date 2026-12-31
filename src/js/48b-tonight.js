/* ---------- TODAY (dev): every listening test in one sheet ----------
   Wim, 2026-12-13: "tonight 2 was already tonight 3. Put every listening test
   under today 1 test." So the proliferating names (TONIGHT, TONIGHT TWO,
   TONIGHT 3) are gone: one sheet, one queue, one progress count, one COPY
   RESULTS. The queue holds every unrated item: calibrated drummers, curation
   and melody-guarantee deal A/Bs, variation levels, the bass batch's world
   vote / generated approaches / LOOP 8 bar-8 ending, the engine-conflicts
   fixes, the drum-weights batch's items, the arp rebuild's per-world recipes,
   the Impro-Visor batch's flourish vocabulary, the strings batch's written
   conversational lines + world-weighted dealing, the chords-taste items
   (stay vs oscillate, plain vs rich, sus2, the italo
   rotation), the brass fix (the retuned VA brass values, confirmed by ear
   2026-12-15 and baked into the patches — the item is retired), the phrase-end merge
   audition (one phraseEnd owner vs the shipped five-writer stack, behind
   PEND_OLD) and the TONIGHT 3 bassline groups (old line vs new line on a
   drums+bass-only bed, with their line stepper — properties of those items,
   not of a separate sheet). Same groove every visit, sides switch live while
   it plays; one plain question per item; stars advance and auto-play the
   next. Ratings live in localStorage 'dd_today'; on load, any ratings still
   sitting in the old stores ('dd_tonight', 'dd_tonight3') are migrated in —
   item ids are stable, so every already-rated item stays rated with its
   stars and comments, and the old stores are left untouched as a backup.
   (The first TONIGHT's 26 items were all rated on v1.750 and exported; their
   ratings migrate too but those ids are not in this queue, so they are never
   shown or copied.) COPY gives plain text to paste back. Reuses REVIEW's
   owner rules: the groove you had is put back on leaving (revTake/revGive
   via revClosed), one owner of the sound.
   v1.769: Wim's v1.763 verdicts applied — the decided items (drummers,
   curation, melody guarantee, approaches, bar-8 ending, four-floor LIVE, tom
   fills, arp italo, chic+funk/italo lines) left the queue and their A/B
   scaffolding was deleted from the engine; the inconclusive ones were
   rewritten with isolated beds / the fixed brass / plain words, and the
   cabasa, italo-line and dub-growl fixes got their own items. Ratings for
   removed ids stay in dd_today untouched.
   v1.857: the sheet walks the queue in labelled batches of 6 (tdOrder
   below) — navigation stays inside a batch, a finished batch opens
   the next with NEXT BATCH ▸.
   2026-12-16: the retired queue was deleted outright under the saved-groove
   compatibility suspension (Wim: "As you say") — the 75 retired item
   definitions and the tnSetup/tnApply machinery that existed only for their
   kinds are gone. What remains is the six live items (pedalguard, seamcut,
   colour, kpass, feel, hookfix) and the generic sheet machinery. Ratings
   for deleted ids stay in dd_today, untouched and never shown.
   2026-12-16 (later): strturn joined the queue, then the four PATCH CUTOFF
   items (voxcut, dxstr, dwell, hpiano) — playback-time A/Bs on their *_OLD
   flags, landed by patchCutSync (45-sounds.js); their setups pin the judged
   hook sound (x.tone in 48a), a property of those items.
   2026-12-20: CLEANUP STAGE 2 deleted the strpass / basspass / gtrpass items
   and the voxcut / dwell / hpiano items with the flags they A/B'd (the five
   resolution passes are the only paths; Wim's 2026-12-17 cutoff picks are
   the only values). dxstr remains — its item is still open. The kpass kind
   and its item stay: that kind is the keys passing chord (v1.182), not the
   keys resolution pass, and its guard tests pin it as parked, not deleted. */
const TN_KEY = 'dd_tonight'; /* legacy store, migrated into dd_today on load */
const TN3_KEY = 'dd_tonight3'; /* legacy store, migrated into dd_today on load */
const TD_KEY = 'dd_today';
/* TODAY's ratings: the dd_today store, with any rating still only present in
   one of the legacy stores filled in (dd_today wins on conflict) and the
   merged result written back, so the migration happens once and sticks. */
function tdLoad() {
  const R = revStore(TD_KEY);
  let grew = false;
  for (const k of [TN_KEY, TN3_KEY]) {
    const O = revStore(k);
    for (const id in O)
      if (!(id in R)) {
        R[id] = O[id];
        grew = true;
      }
  }
  if (grew) revPut(TD_KEY, R);
  return R;
}
const tdSave = R => revPut(TD_KEY, R);
const TN_SIDE = {
  pedalguard: v => (v ? 'PEDALS CHECKED' : 'AS SHIPPED'),
  seamcut: v => (v ? 'SEAM CUT' : 'AS SHIPPED'),
  colour: v => (v ? 'IN KEY' : 'OLD COLOURS'),
  kpass: v => (v ? 'NO PASSING' : 'KEYS SLIDE IN'),
  strwin: v => (v ? 'FITS BOTH CHORDS' : 'KEEPS THE BAR CHORD'),
  arr: v => (v ? 'ARRANGED TOGETHER' : 'AS DEALT'),
  tune: v => (v ? 'DEAD IN TUNE' : 'AS SHIPPED'),
  hkwalk: v => (v ? 'NOTES WANDER' : 'AS IT WAS'),
  flad: v => (v ? 'THE SYNTH FILTER MOVES' : 'TONE FILTER ONLY'),
  touch: v => (v ? 'NEW' : 'AS IT WAS') /* TOUCH (43b-touch.js) */,
  hookair: v => (v ? 'A BAR OF AIR' : 'NO PAUSE') /* CALL, AIR, RESPONSE for the hook */,
  anckey: v => (v ? 'HANGS ON THE KEY' : 'HANGS ON CHORD 1') /* THE HOME ANCHOR (00-core.js) */,
  seamrub: v => (v ? 'PARTS STEP ASIDE' : 'AS IT WAS') /* THE LONG RUB (00-core.js) */,
  kshape: v => (v ? 'THREE NOTES' : 'AS IT WAS') /* A HELD CHORD KEEPS ITS SHAPE (00-core.js) */,
  stays: v => (v ? 'STAYS / RIDES' : 'AS IT WAS') /* STAYS / RIDES (00-core.js) */,
  rock: (v, x) => (v ? 'ROCKS · ' + ROCK_NAME[x.rock] : 'AS DEALT') /* ROCKS OVER THE BASS (50o-keys-rock.js) */,
  hookpat: v => (v ? 'REWRITTEN MELODY' : 'AS IT WAS'),
  hookgen: v => (v ? 'A NEW HOOK' : 'THE DEALT HOOK') /* THE HOOK GENERATOR */,
  mutate: v => (v ? 'MUTATE UP' : 'AS DEALT') /* FUN FIRST batch one: the MUTATE dial on one part (50n-mutate.js) */,
  ansfit: v => (v ? 'AROUND THE HOOK' : 'AS BEFORE'),
  answay: (v, x) => (v ? (STR_HOOK[x.str.fromHook] || {}).n || 'THE ANSWER' : 'AS DEALT') /* THE ANSWER STEP */,
  ansstep: v => (v ? 'OPEN, THEN HOME' : 'AS BEFORE'),
  brphys: v => (v ? 'PHYSICAL HORN' : 'SYNTH BRASS') /* PHYSICAL BRASS (2026-12-20) */,
  keysup: v => (v ? 'KEYS ABOVE THE GUITAR' : 'AS BEFORE'),
  strvox: v => (v ? 'LINE IN PARTS' : 'ONE NOTE'),
  hookoct: v => (v ? 'HOOK IN OCTAVES' : 'WITH ITS PARTNER'),
  rfdeal: v => (v ? 'LOCKS WITH THE BAND' : 'AS DEALT BEFORE'),
  rfhook: v => (v ? 'HOOK JUDGED BY THE RECORDS' : 'HOOK AS DEALT BEFORE'),
  rfredeal: v => (v ? 'REDEALT BY THE RECORDS' : 'REDEALT AS BEFORE') /* RECORD FIT stage 4 step 3 */,
  glupush: v => (v ? 'THE BAND PUSHES TOGETHER' : 'AS DEALT') /* THE GLUE piece 2 */,
  basshold: v => (v ? 'THE BASS HOLDS ON' : 'AS DEALT') /* THE GLUE piece 3 */,
  lockpass: v => (v ? 'THE BAND LOCKS' : 'AS DEALT') /* THE LOCK PASS */,
  shapefill: v => (v ? 'NOTES WRITTEN FOR THIS GROOVE' : 'NOTES AS ON THE CARD') /* PHASE 4b SHAPE FILLER */,
  kanchor: v => (v ? 'THE CHORDS LAND ON THE ONE' : 'AS DEALT BEFORE') /* CHORDS BATCH 2 stage B */,
  kdens: v => (v ? 'FOUR HITS A BAR' : 'THINNED AS BEFORE'),
  kone: v => (v ? 'SOME SINGLE NOTES' : 'CHORDS ONLY'),
  kbedsnd: v => (v ? 'A PAD UNDER THE STABS' : 'STABS ALONE'),
  keysfx: (v, x) => (v ? x.on : 'AS BEFORE') /* CHORDS stage D: one keys effect (50m-keys-fx.js) */,
  keyslv: v => (v ? 'KEYS +4 DB' : 'KEYS AS BEFORE'),
  vapoly: v => (v ? 'VA POLY IN TUNE' : 'VA POLY AS BEFORE'),
  progh: (v, x) => (v ? x.prog : 'ITS OWN CHORDS'),
  hharm: (v, x) => (v ? (x.only === 'dom' ? 'THE PULL CHORD PLAIN' : 'M7 / MAJ7 STABS') : 'HOUSE AS BEFORE'),
  progdim: v => (v ? 'CHORDS THAT FIT THE SCALE' : 'AS DEALT') /* SCALE DEAL stage 1 */,
  scalew: v => (v ? 'THE WORLD DEALS ITS SCALES' : 'AS DEALT BEFORE') /* SCALE DEAL stage 2: two whole grooves, one seed */,
  majhome: v => (v ? 'A MAJOR-HOME PROGRESSION' : 'AS DEALT BEFORE') /* SCALE DEAL stage 2 */,
  strcard: (v, x) => (v ? x.strName : 'AS DEALT'),
  grownflav: (v, x) => (v ? x.flavName : 'THE LINE'),
  strroom: v => (v ? 'STRINGS AN OCTAVE AWAY' : 'AS IT WAS'),
  triad: v => (v ? 'PLAIN TRIADS' : '7TH + 9TH CHORDS'),
  domsoft: v => (v === 'sus' ? 'SUS CHORDS' : v ? 'NO 7TH' : 'DOMINANT 9THS'),
  pown: v => (v ? 'ONE OWNER' : 'EVERYONE (OLD)'),
  drumways: v => (v ? 'LIKE THE RECORDS' : 'AS BEFORE'),
  pickup: v => (v ? 'NO PICKUP GHOST' : 'PICKUP GHOST (AS SHIPPED)'),
  eight: v => (v ? 'EIGHT BARS' : 'TWO BARS OVER AND OVER'),
  eighthook: v => (v ? 'THE HOOK ANSWERS' : 'THE HOOK AS WRITTEN'),
  echostack: v => (v ? 'ONE ANSWER' : 'ANSWER PLUS ECHO'),
  strsnd: v => (SOUNDS.hstr.find(s => s[0] === v) || [0, String(v).toUpperCase()])[1],
  harm: v => (v ? 'THE LAYERS AGREE' : 'AS IT WAS'),
  dxstr: v => (v ? 'CEILING 4.8K' : 'AS SHIPPED (11K)'),
  sndmatch: v => (v ? 'SOUND THAT HOLDS' : 'AS DEALT'),
  ceilfold: v => (v ? 'WHOLE LINE DOWN' : 'AS SHIPPED'),
  darksnd: (v, x) => (SOUNDS[x.part].find(s => s[0] === v) || [0, v])[1] /* DARK HOUSE SOUNDS */,
  hooksnd: v => (HOOK2[v] && HOOK2[v].n) || v,
  hkmove: v => (v ? 'IT MOVES' : 'STANDS STILL'),
  padmove: (v, x) => (v ? { both: 'BREATHES AND PUMPS', breathe: 'BREATHES', pump: 'PUMPS' }[x.what] : 'STANDS STILL') /* PADS MOVE (46j-lfo.js) */,
  thick: (v, x) => (v ? x.newName || 'THICKER' : 'AS SHIPPED'),
  bigmic: v => (v ? 'BIG MIC' : 'PHONE MIC'),
  voxfloor: v => (v ? 'PHRASE BY PHRASE' : 'NOTE BY NOTE'),
  mixc: v => (v ? 'VOICED TO THE RECORDS' : 'AS IT WAS')
};
const tnSide = (x, k) => (x.sideNames ? x.sideNames[k] : TN_SIDE[x.kind](x.sides[k], x));
let TN = null;
/* every A/B flag back to the shipped behaviour; an item sets only its own flag.
   Called on every setup and on leaving the sheet (revClosed), so a flag can never
   leak into the app: the app always plays the current, rated-or-unrated build. */
/* the session's dealSeen, stashed by the first tnSetup of a visit and put back by
   tnResetAB (revClosed calls it on leaving): dealSeen is session scratch that the groove
   snapshot does NOT carry, so clearing it in tnSetup would otherwise leak out of the
   sheet and reset the dealer's anti-repeat memory for the rest of the session. */
let TN_SEEN = null;
/* CHORDS BATCH 2 stage C2: a HOUSE groove with its own progression (side A) or one of the house cards (x.prog): the slots
   and the keys card's chords change, every part reads them at play, nothing else moves */
let TN_PROG0 = null;
function tnProgh(x, on) {
  const K = S.players.keys && S.players.keys.spec;
  if (!TN_PROG0) TN_PROG0 = { slots: S.slots.slice(), ch: K && K.chords ? K.chords.slice() : null, rate: S.chordRate };
  const v = VIBES.find(q => q.n === x.prog),
    c = on && v ? v.c.slice() : TN_PROG0.slots.slice();
  S.slots = c;
  if (K) K.chords = on && v ? c.slice() : TN_PROG0.ch ? TN_PROG0.ch.slice() : c.slice();
  S.chordRate = on ? 1 : TN_PROG0.rate;
  PL.forEach(q => dropCache(q));
}
/* TOUCH: one side of a touch item. x.only = 'vel' (velocity moves the tone) | 'var' (per-note variation) | none = both */
function touchSide(x, on) {
  if (x.only === 'body' || x.only === 'gdown') {
    if (x.only === 'body') BODY_OFF = !on;
    else {
      GDOWN_OFF = !on;
      gdApply();
    }
    return;
  }
  TOUCH_OFF = !on || x.only === 'var';
  NVAR_OFF = !on || x.only === 'vel';
  touchReset();
}
/* DRUM WAYS: the same beat number, only the way it is played changes */
function drumWaySide(v) {
  DRUMWAYS_OFF = false;
  const P = S.players.drums;
  P.spec = { ...P.spec, vary: v ? 1 : 0 };
  P.kept = false;
  dropCache('drums');
  regen('drums');
}
function tnResetAB() {
  GRIT_OLD = false; /* the clean master (40-audio.js); warmth and drives follow at the next engine start */
  DEALMEM_OFF = false;
  DRUMWAYS_OFF = false;
  BODY_OFF = false; /* BASS BODY (43b-touch.js): the bass's own overtones; beta, waits for Wim's ear (body-*) */
  GDOWN_OFF = false;
  if (typeof gdApply === 'function') gdApply(); /* GUITAR DOWN (43b-touch.js): the guitar less bright; beta, waits for Wim's ear (gdown-*) */
  SEAMRUB_OFF = false; /* THE LONG RUB (00-core.js); waits for Wim's ear (seamrub-*) */
  KSHAPE_OFF = false; /* A HELD CHORD KEEPS ITS SHAPE (00-core.js keysShape); waits for Wim's ear (kshape-*) */
  PADMOVE_OFF = false; /* PADS MOVE (46j-lfo.js): dealt on; the old way = padmove-* side B */
  ANCKEY_OFF = ANCKEY_ALL = false; /* THE HOME ANCHOR (00-core.js); waits for Wim's ear (anckey-*) */
  WALKORD_OLD = false; /* chords before bass: Wim's decision, no listening item (the order of the steps) */
  RIDES_OLD = false; /* STAYS / RIDES (00-core.js): the hook's two ways over the chords; beta, waits for Wim's ear (stays-*) */
  HOOKAIR_OLD = false; /* CALL, AIR, RESPONSE for the hook (24-generators.js hookAnswer); beta, waits for Wim's ear (hookair-*) */
  TOUCH_OFF = true; /* TOUCH (43b-touch.js): off, his pick of 2026-12-24 */
  NVAR_OFF = false; /* TOUCH: every note's brightness a little different; beta, waits for Wim's ear */
  RIDE_OLD = false; /* RIDE OUT (2026-12-20): Wim's decision, no listening item (a deal share and song-mode peaks) */
  MUTATE_OFF = false; /* FUN FIRST (50n-mutate.js): the shipped default is MUTATE live; mutate items set their side below */
  MUT_TODAY = null; /* FUN FIRST: no TODAY override outside a mutate item */
  BRPHYS_OLD = false; /* PHYSICAL BRASS (42-voices.js): BRASS STAB on the physical horn (beta, waits for Wim's ear) */
  PROGDIM_OLD = false; /* SCALE DEAL stage 1: progressions that would loop a half-diminished chord are not dealt; beta, waits for Wim's ear */
  SCALEW_OLD = false; /* SCALE DEAL stage 2: one weighted scale table per world (46a-cards.js SCALE_W); beta, waits for Wim's ear */
  MAJHOME_OFF = false; /* SCALE DEAL stage 2: the eight major-home progression cards deal in ionian / mixolydian; beta */
  RFIT_HOOK_OFF = false; /* RECORD FIT stage 4 step 2 (47g-rfit-hook.js): the judge ranks the hook deal; beta, waits for Wim's ear */
  RFIT_REDEAL_OFF = false; /* RECORD FIT stage 4 step 3 (47i-rfit-parts.js): the judge ranks a redeal of the other parts; beta, waits for Wim's ear */
  VOXFLOOR_OFF = false; /* THE VOCAL HAS THE FLOOR (24b-talk.js): beta, waits for Wim's ear */
  STRCH_OFF = false;
  STRWIN_BOTH = false; /* the turn-window third option: off = TURN SEAM FIX 2 as shipped */
  TRIAD_TEST = false; /* CHORD QUALITY TEST: the shipped default is today's 7th + 9th chords */
  HARM_OLD = false; /* THE LAYERS AGREE (align-to-corpus stage E): on beta for Wim's ear, the old chords stay reachable */
  HARM_ONLY = HARM_COLFORCE = null;
  domSoftSet(0); /* DOMINANT CHORDS SOFTENED by hand: off; the world's default (stage E) re-applies with the scale */
  STRROOM_OLD = true; /* CARD ROOM: off by default until Wim has judged it */
  hookPatSet(false); /* HOOK PATTERNS REWRITTEN: the shipped default is the rewritten card */
  PHRASE_OWN_OLD = false; /* PHRASE ENDS, ONE OWNER (align-to-corpus stage A): on beta for Wim's ear, the old phrase ends stay reachable */
  PICKUP_OLD = true; /* THE SOFT SNARE PICKUP: stays until Wim has judged it (ghost notes are not steered on the corpus) */
  EIGHT_OLD = false; /* EIGHT BARS (align-to-corpus stage B): on beta for Wim's ear, the bars as before stay reachable */
  EB_HOOK = true;
  ANSWERS_OLD = false; /* CALL AND RESPONSE: the strings' answer phrase is dealt (beta, waits for Wim's ear) */
  ECHO_STACK_OLD = false; /* THE TALK MAP (24b-talk.js): the live echo stays out of a gap the strings card answers */
  ARPSEAT_OFF = true; /* SYNTH ARP seat not dealt outside ITALO (Wim's ear: LIVE lost strong, ITALO kept 2026-12-20) */
  ANSFIT_OFF = false; /* THE FITTER (24b-talk.js): every answer card fits around the hook (beta, waits for Wim's ear) */
  RFIT_SYNC_OFF = RFIT_LOCK_OFF = RFIT_PENTA_OFF = false; /* RECORD FIT stage 3: the dealer rules on */
  RFIT_HARM_OFF = true; /* ... strict harmony built and measured inert (the parts already sit on chord tones): off */
  LOCKPASS_OFF = false; /* THE LOCK PASS (24b-talk.js): each new layer adapts the earlier ones (beta, waits for Wim's ear) */
  VAPOLY_OLD = false; /* VA POLY IN TUNE (45-sounds.js) */
  PROGH_OFF = false; /* CHORDS BATCH 2 stage C2: the house progressions (46a-cards.js) */
  HARM_HOUSE_OFF = false; /* stage C2: the HOUSE colour palette and softened dominant (00c-harmony.js) */
  KEYSDB_OLD = false; /* KEYS LOUDER (45-sounds.js): the chords +4 dB, shipped on beta; TODAY keyslv */
  KBEDSND = true; /* CHORDS BATCH 2 stage C: the bed sound under stab keys, on since Wim's ear 2026-12-20 (50l-keys-bed.js) */
  KECHO_OFF = true; /* the chords' echo lost (Wim's ear 2026-12-20): off by default */
  KAMP_OFF =
    KCOMP_OFF =
    KPHASE_OLD =
    KBARK_OLD =
    KPEDAL_OFF =
    KSPACE_OFF =
    KROLL_OFF =
    KVEL_OFF =
    KWIDE_OFF =
    KREL_OFF =
      false; /* CHORDS stage D: the keys' feel and effects (50m-keys-fx.js; beta, wait for Wim's ear) */
  KONE_OFF = true; /* v1.979: single notes off by default (Wim: no gain) */
  KBED_OLD = KANCHOR_OFF = KDENS_OFF = false; /* CHORDS BATCH 2 stage B: beds per world, the bar anchor, keys density, single notes (beta, wait for Wim's ear) */
  SHAPEFILL_ON = false; /* PHASE 4b SHAPE FILLER (47h-shapefill.js): off until Wim has judged it; its items set their side */
  GRAM_DEAL_OFF = GRAM_NEWNOTES_OFF = GRAMANS_OFF = ROCK_DEAL_OFF = false; /* 2026-12-21 GRAMMAR HOOKS dealt + NEW NOTES lines (21d-hook-gram-live.js), shipped on beta */
  BED_OFF = PUSH_OFF = BASSHOLD_OFF = false; /* THE GLUE: a bed in every groove, the band's shared pushes, the longer bass (beta, wait for Wim's ear) */
  STRVOX_OFF = HOOKOCT_OFF = false; /* RECORD FIT stage 2: string voicings, hook octaves (KEYS UP shipped, flag gone) */
  SPACE3_OLD = false; /* ONE AND ONE and FOUR AND FOUR are dealt (2026-12-30) */
  WIDE_OLD = false; /* CALL, AIR, RESPONSE: the answer card is dealt with a spacing (beta, waits for Wim's ear) */
  if (typeof hookEchoSet === 'function') hookEchoSet();
  TUNE_TIGHT = false; /* TUNING TEST: the shipped default is the human tuning (drift, strings intonation, pick bend) */
  ARR_ON = false; /* SCORE ENGINE prototype (52-arranger.js): the shipped default plays as dealt */
  ARR_MAP = null;
  ARR_WANT = false;
  arrDiceOff();
  DXSTR_OLD = false; /* PATCH CUTOFF FIX 2: the only cutoff flag left (CLEANUP STAGE 2 folded VOXCUT_OLD / DWELL_OLD / HPIANO_OLD on Wim's 2026-12-17 picks) */
  FILT_OLD = false; /* UI AUDIT PHASE 3: the new filter ranges ship (bass top ~5 kHz, drums bottom ~200 Hz); filtrange items flip it */
  AIR_OLD = false; /* UI AUDIT PHASE 3: AIR's new −6..+4 dB curve ships (centre still the −5 dB reference); airrange items flip it */
  SPLITNCI_OLD = true; /* SPLIT NEXT-CHORD FIX: the shipped default stays the old push (Wim, slight preference, 2026-12-17) */
  patchCutSync(); /* land the reset on HOOK2/LPMUL and re-post the patch table */
  HKMOVE_OFF = false; /* HOOK MOVE (45-sounds.js), live; old way = hkmove-* side B */
  hkMoveApply(); /* the thickSync below sends the patches */
  THICK_ON = false; /* THIN LEADS THICKENED: the shipped default is the patches as they were */
  thickSync();
  SNDMATCH_OLD = false; /* BASICS FIX 1: sustain matching is the shipped dealing */
  COPYCARD_OLD = false; /* COPY STAYS A CARD (2026-12-20): an unedited copy still plays like the card */
  FOLD_OLD = false; /* BASICS FIX 3: the whole-line ceiling shift is the shipped behaviour */
  BIGMIC_AB = null; /* BIG MIC: each pad's own setting again */
  if (typeof miCfg === 'function') miCfg(); /* re-post the worklet state (strings snap, vibrato taper) with the reset */
  if (TN_SEEN) {
    S.dealSeen = TN_SEEN;
    TN_SEEN = null;
  }
}
/* one dealt groove per item per session, kept: the dealer reads incumbent groove
   state in more places than any reset list can enumerate (measured: even a full
   clone/restore of S still dealt one item differently — a close call deep in
   dealPass flips on state outside S), so the first setup of an item deals it once
   and every later setup in the session puts that exact groove back from the
   snapshot. The one deal-time kind left (colour) caches per side; the
   playback-time kinds cache the single groove. */
const TN_CACHE = {};
/* v1.858 STABLE TODAY GROOVES (Wim: "start there" — stop chasing gremlins): TN_CACHE used to live for one
   session only, so the same item could deal a different groove every time the app opened (the dealer reads
   state outside S) and a rating could compare grooves the item was never built for. The cache is now kept in
   localStorage too (dd_today_snap), keyed by the item's id, seed, pack and kind plus the side key, so an
   item plays the same groove on every visit until its definition changes. Oldest entries go first when the
   phone's storage is full. tnSnapClear() forgets them all. */
const TN_STORE = 'dd_today_snap';
/* v1.864 SNAP GUARD: stored grooves carry an epoch stamp and are only trusted from the current
   epoch. The store had no version gate, so a groove frozen by an old build was restored forever —
   a v1.859 str-pedal-guard snap came back running-but-silent under v1.863 (the ▶ lit, the setup
   ran, nothing sounded) while fresh deals of the same item played. dd_review already purges
   cross-version entries on sight; dd_today_snap now does the same by epoch. Bump SNAP_EPOCH only
   when playback/restore semantics change, so an item's groove still survives ordinary updates. */
const SNAP_EPOCH = 1;
const tnSnapKey = (x, k) => k + '#' + [x.seed, x.pack, x.kind].join('/');
function tnSnapEvict(x, k) {
  /* forget ONE stored groove (tnSnapClear is all-or-nothing): this item deals fresh next setup */
  delete TN_CACHE[k];
  try {
    const L = JSON.parse(localStorage.getItem(TN_STORE) || '{}');
    if (L[tnSnapKey(x, k)]) {
      delete L[tnSnapKey(x, k)];
      localStorage.setItem(TN_STORE, JSON.stringify(L));
    }
  } catch (e) {
    quiet(e);
  }
}
function tnSnapGet(x, k) {
  if (TN_CACHE[k]) return TN_CACHE[k];
  try {
    const L = JSON.parse(localStorage.getItem(TN_STORE) || '{}'),
      e = L[tnSnapKey(x, k)];
    if (e && e.s) {
      if (e.v !== SNAP_EPOCH) {
        /* a groove frozen by another epoch (or before the stamp existed): never restore it */
        tnSnapEvict(x, k);
        return undefined;
      }
      TN_CACHE[k] = e.s;
      return e.s;
    }
  } catch (e) {
    quiet(e);
  }
  return undefined;
}
function tnSnapPut(x, k, s) {
  TN_CACHE[k] = s;
  let L = {};
  try {
    L = JSON.parse(localStorage.getItem(TN_STORE) || '{}');
  } catch (e) {
    quiet(e);
  }
  L[tnSnapKey(x, k)] = { s, t: Date.now(), v: SNAP_EPOCH };
  for (let tries = 0; tries < 200; tries++) {
    try {
      localStorage.setItem(TN_STORE, JSON.stringify(L));
      return;
    } catch (e) {
      /* storage full: drop the oldest other entry and try again */
      const old = Object.keys(L)
        .filter(q => q !== tnSnapKey(x, k))
        .sort((a, b) => L[a].t - L[b].t)[0];
      if (!old) {
        quiet(e);
        return;
      }
      delete L[old];
    }
  }
}
function tnSnapClear() {
  for (const k of Object.keys(TN_CACHE)) delete TN_CACHE[k];
  try {
    localStorage.removeItem(TN_STORE);
  } catch (e) {
    quiet(e);
  }
}
/* v1.864 SNAP GUARD (validate-on-restore): a restored groove is trusted only if it can sound —
   every part the preview plays carries a spec and a pattern with notes in it. A same-epoch entry
   that restores empty (a corrupt or half-written store) is evicted by tnSetup and dealt fresh
   instead of previewing silence. Reads the state grooveApply just put back, so it runs after it. */
function tnSnapAudible() {
  for (const p of REV_PARTS) {
    const P = S.players[p];
    if (!P || !P.spec || !(P.pat || []).some(Boolean)) return false;
  }
  return true;
}
/* deal the item's groove and capture what the sides switch between */
/* v1.813 FAIR DEAL-TIME A/Bs (Wim: a rating must compare one change, not two grooves).
   The deal-time kinds below re-dealt the whole groove per side, and the flag bends the
   seeded stream, so side B differed in far more than the flag (other cards, sounds and
   notes). Now side B is side A's groove with ONLY the judged part(s) taken from B's own
   deal: what changes is exactly what the flag changes in that part. */
const TN_RFIT = { keysup: 1, strvox: 1, hookoct: 1 }; /* RECORD FIT stage 2 kinds (playback-time) */
const TN_TRANS = {
    colour: ['keys', 'chank'],
    sndmatch: ['hstr'] /* BASICS FIX 1: the deal's strings part alone carries the matched sound */,
    rfdeal: ['chank'] /* RECORD FIT stage 3: the guitar the dealer picks with or without the interlock / syncopation rules */,
    rfhook: ['lead'] /* RECORD FIT stage 4 step 2: the hook the dealer picks with or without the judge (47g-rfit-hook.js) */,
    kanchor: ['keys'] /* CHORDS BATCH 2 stage B: the keys the dealer picks with or without the bar anchor */
  },
  TN_KB = {
    kanchor: 1,
    kdens: 1,
    kone: 1,
    kbedsnd: 1,
    keysfx: 1,
    brphys: 1
  } /* CHORDS BATCH 2 stage B kinds (and stage D's keysfx, PHYSICAL BRASS's brphys: judged on the band as it ships) */,
  TN_PART_KEYS = {
    keys: ['keysSound', 'keysTop', 'keysLift', 'keysRock', 'parallel', 'passing', 'slotBass'],
    chank: ['gtrSnd', 'gtrDbl', 'wah'],
    hstr: ['strSnd'],
    lead: ['hookTone', 'hookKind', 'hookDbl', 'hookTop', 'hookOne', 'penta', 'leadDbl']
  };
function tnMerge(A, B, parts) {
  const o = JSON.parse(JSON.stringify(A));
  parts.forEach(p => {
    if (B.players && B.players[p]) o.players[p] = B.players[p];
    if (B.kn && B.kn[p]) (o.kn = o.kn || {})[p] = B.kn[p];
    (TN_PART_KEYS[p] || []).forEach(k => {
      if (k in B) o[k] = B[k];
      else delete o[k];
    });
  });
  return o;
}
/* the playing bass rebuilt from its card (a TODAY side that changes how a bass card is read), the rest of the groove stays */
/* CALL, AIR, RESPONSE for the hook: CALL & ANSWER on, the same card, only the timing differs */
function tnHookAir(air) {
  HOOKAIR_OLD = !air;
  S.hookAns = true;
  S.players.lead.kept = false;
  dropCache('lead');
  regen('lead');
}
function tnBassRebuild() {
  if (S.players && S.players.bass && S.players.bass.spec) {
    dropCache('bass');
    regen('bass');
  }
}
/* PADS MOVE (46j-lfo.js padMoveDeal): side A = what a deal on this held sound gives now (x.what: both, or only the breathing, or only the pump),
   side B = the pad as it stood. Through the dealer's own function, then the half that is not judged is taken off again */
function tnPadMove(x, v) {
  PADMOVE_OFF = !v;
  padMoveDeal();
  if (v && x.what === 'breathe' && S.kn.keys && S.kn.keys.pump === PADMOVE.pump) {
    const { pump, ...rest } = S.kn.keys;
    S.kn.keys = rest;
  }
  if (v && x.what === 'pump' && S.lfo.keys && S.lfo.keys.auto) delete S.lfo.keys;
  PADMOVE_OFF = false;
  try {
    if (ctx && !(S.lfo.keys && S.lfo.keys.on)) {
      delete LFO_NOW.keys;
      lfoRest('keys', ctx.currentTime);
      if (LFO_LIVE.keys && M.lpf && M.lpf.keys) {
        delete LFO_LIVE.keys;
        M.lpf.keys.frequency.cancelScheduledValues(ctx.currentTime);
        setLPF('keys');
      }
    }
  } catch (e) {
    quiet(e);
  }
}
function tnSetup(x) {
  tnResetAB();
  /* HOOK REWRITE (v1.912): the dealer scores hooks by their notes, so the rewritten cards re-deal most seeded
     grooves. Every item from before the rewrite therefore deals from the hook library as it was (old patterns, the
     three dropped hooks, the old grown lines): it keeps playing the groove it was built to show. tnResetAB puts the
     rewritten library back on leaving. The two rewrite items set their own sides below. */
  if (x.kind !== 'hookpat' && x.kind !== 'grownflav') hookPatSet(true);
  ANSWERS_OLD = true;
  DRUMWAYS_OFF = true; /* DRUM WAYS (v2.109): every item deals the drum deck it was built on; the drumways items play a frozen groove and set the mark themselves */ /* CALL AND RESPONSE: no item before it dealt the answer phrase */
  /* THE TALK MAP: every item from before it plays the live echo as it did when it was built. Two exceptions: the
     echostack items set their own side, and the unrated CALL AND RESPONSE items play ONE answer (their question is the
     answer card; the echo on top of it was a fault, measured on r1 and g1141336: six echoes on six answer phrases) */
  ECHO_STACK_OLD = x.kind === 'echostack' ? !x.sides[TN && TN.side ? TN.side : 0] : !(x.kind === 'strsnd' || x.kind === 'answay' || x.kind === 'ansstep' || x.kind === 'brphys' || (x.kind === 'strcard' && x.str && x.str.fromHook === 'answer'));
  /* PHRASE ENDS, ONE OWNER: every item from before it plays its phrase ends as they were when it was built; the
     pown items set their own side */
  PHRASE_OWN_OLD = x.kind === 'pown' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'pickup';
  if (x.kind === 'pickup') PICKUP_OLD = !x.sides[TN && TN.side ? TN.side : 0]; /* judged on the new phrase ends, both sides */
  /* EIGHT BARS: every item from before it plays its bars as they were when it was built; the eight items are judged
     on the new phrase ends, and set their own side ('eight' the whole thing, 'eighthook' only the hook's answer) */
  if (x.kind === 'eight' || x.kind === 'eighthook') PHRASE_OWN_OLD = false;
  EIGHT_OLD = x.kind === 'eight' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'eighthook';
  EB_HOOK = x.kind === 'eighthook' ? !!x.sides[TN && TN.side ? TN.side : 0] : true;
  /* THE LAYERS AGREE (stage E): every item from before it plays its chords as they were when it was built */
  HARM_OLD = x.kind !== 'harm';
  HARM_ONLY = HARM_COLFORCE = null;
  /* these items are judged on the band as it ships today: every switch above back to its shipped setting */
  if (x.kind === 'ansfit' || x.kind === 'answay' || x.kind === 'ansstep' || x.kind === 'glupush' || x.kind === 'basshold' || x.kind === 'lockpass' || x.kind === 'shapefill' || x.kind === 'rfhook' || x.kind === 'rfredeal' || x.kind === 'vlsong' || x.kind === 'vlghost' || TN_RFIT[x.kind] || TN_KB[x.kind]) tnResetAB();
  DRUMWAYS_OFF = x.kind !== 'drumways';
  /* THE FITTER: every item from before it plays its strings as they were; its own items set their side */
  ANSFIT_OFF = x.kind === 'ansfit' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'answay' && x.kind !== 'ansstep' && x.kind !== 'brphys';
  /* THE ANSWER STEP shipped (main publish 2026-12-19): every item plays the step as it ships; the old step is gone */
  /* RECORD FIT stage 2: every item from before it plays as it was built; its own items set their side (all read per note) */
  STRVOX_OFF = x.kind === 'strvox' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  HOOKOCT_OFF = x.kind === 'hookoct' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  /* RECORD FIT stage 3 (dealer rules): every seeded item from before deals as it was built; its own items set their side
     before the deal (strict harmony stays off: built, measured inert) */
  RFIT_SYNC_OFF = RFIT_LOCK_OFF = x.kind === 'rfdeal' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  RFIT_PENTA_OFF = true; /* the hook's looser rule (on in the app): every item, the rfdeal ones too, deals its hook as built */
  RFIT_HARM_OFF = true;
  /* RECORD FIT stage 4 step 2 (the judge on the hook deal): every item from before deals its hook as it was built; its own
     items set their side before the deal and are dealt on the band as it ships (the stage 3 rules, the hook's looser rule,
     the glue's bed, pushes and longer bass on; see below) */
  RFIT_HOOK_OFF = x.kind === 'rfhook' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  if (x.kind === 'rfhook') RFIT_SYNC_OFF = RFIT_LOCK_OFF = RFIT_PENTA_OFF = false;
  /* THE GLUE (2026-12-19): every seeded item deals its keys and strings as it was built (no bed rule); the glue's own
     items replay fresh saved grooves, never a deal. The band's shared pushes and the longer bass: every item from
     before plays without them; their own items set their side (pushes are read per step, the bass is rebuilt below) */
  BED_OFF = true;
  PUSH_OFF = x.kind === 'glupush' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  BASSHOLD_OFF = x.kind === 'basshold' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  /* THE LOCK PASS: every item from before plays without it; its own items set their side (read per step) */
  LOCKPASS_OFF = x.kind === 'lockpass' ? !x.sides[TN && TN.side ? TN.side : 0] : true;
  if (x.kind === 'rfhook') BED_OFF = PUSH_OFF = BASSHOLD_OFF = false; /* the judge's items: the glue as it ships */
  /* RECORD FIT stage 4 step 3 (the judge on a redeal of the other parts): its own items set their side before the
     deal and are dealt on the band as it ships, like the hook judge's; the flag is read after the deal, when the
     item redeals its part (below). Every other item never redeals, so the flag is inert for them. */
  RFIT_REDEAL_OFF = x.kind === 'rfredeal' ? !x.sides[TN && TN.side ? TN.side : 0] : false;
  if (x.kind === 'rfredeal') {
    RFIT_SYNC_OFF = RFIT_LOCK_OFF = RFIT_PENTA_OFF = false;
    BED_OFF = PUSH_OFF = BASSHOLD_OFF = false; /* the judge's items: the glue as it ships */
  }
  /* CHORDS BATCH 2 stage B: every item from before deals and plays its keys as it was built; its own items play the band
     as it ships (the glue, the lock pass and the record-fit rules on, the other stage B pieces on) with their own side set */
  KBED_OLD = KANCHOR_OFF = KDENS_OFF = !TN_KB[x.kind];
  KONE_OFF = true; /* v1.979 single notes ship off: only the kone items switch them on (below) */
  KBEDSND = false;
  /* GRAMMAR HOOKS DEALT (2026-12-21): every seeded item deals its hook as it was built, without the 50 grammar cards and
     the FRESH card (their own gramdeal items swap the hook by hand on frozen grooves) */
  GRAM_DEAL_OFF = true;
  ROCK_DEAL_OFF = true; /* ROCKS OVER THE BASS: every seeded item deals its chord cards as built (rock items set it by hand) */
  GRAMANS_OFF = true; /* THE GRAMMAR ANSWERS: every seeded item deals its answer step as built (gramans items set the card by hand) */
  if (TN_KB[x.kind]) {
    BED_OFF = PUSH_OFF = BASSHOLD_OFF = LOCKPASS_OFF = false;
    RFIT_SYNC_OFF = RFIT_LOCK_OFF = RFIT_PENTA_OFF = RFIT_HOOK_OFF = false;
    const off = !x.sides[TN && TN.side ? TN.side : 0];
    if (x.kind === 'kanchor') KANCHOR_OFF = off;
    if (x.kind === 'kdens') KDENS_OFF = off;
    if (x.kind === 'kone') KONE_OFF = off;
    if (x.kind === 'kbedsnd') KBEDSND = !off; /* stage C: read per step, the side switches live */
  }
  /* CHORDS stage D: every item plays the keys' effects as tnResetAB leaves them (on); a keysfx item sets its one piece */
  if (x.kind === 'keysfx') keysFxSet(x.fx, !!x.sides[TN && TN.side ? TN.side : 0]);
  /* PHASE 4b SHAPE FILLER: every item from before plays its hook as written; its own items set their side (patFor re-fills) */
  SHAPEFILL_ON = x.kind === 'shapefill' ? !!x.sides[TN && TN.side ? TN.side : 0] : false;
  MUT_TODAY = x.kind === 'mutate' ? { p: x.mutPart, v: x.sides[TN && TN.side ? TN.side : 0] } : null; /* FUN FIRST: one part's MUTATE dial, set by the side */
  /* THE HOOK GENERATOR: its items judge a frozen groove's hook against a lab candidate on the band as it ships */
  /* SCALE DEAL stage 1: every seeded item from before deals its progression as it was built (saved grooves keep theirs) */
  PROGDIM_OLD = true;
  RIDE_OLD = true; /* RIDE OUT: likewise their beats and peaks */
  WALKORD_OLD = true;
  SEAMRUB_OFF = true;
  ANCKEY_OFF = true; /* dealt and heard on the old anchor */
  /* SCALE DEAL stage 2: every seeded item from before deals its scale (dealKeys) and progression as it was built */
  SCALEW_OLD = MAJHOME_OFF = true;
  if (x.kind === 'darksnd') tnResetAB(); /* DARK HOUSE: judged on the band as it ships */
  if (x.kind === 'kshape' || x.kind === 'padmove') tnResetAB(); /* A HELD CHORD KEEPS ITS SHAPE, PADS MOVE: judged on the band as it ships */
  if (x.kind === 'progdim' || x.kind === 'scalew' || x.kind === 'majhome') tnResetAB(); /* SCALE DEAL: judged on the band as it ships */
  if (x.kind === 'hookgen') {
    tnResetAB();
    LOCKPASS_OFF = true; /* built before THE LOCK PASS: a swapped hook would re-adapt the keys and guitar too */
    /* HOOK GRAMMAR (2026-12-20): x.fill = both sides through the shape filler (the grammar cards are shapes, ranked filled),
       so the two hook cards are the one change */
    if (x.fill) SHAPEFILL_ON = true;
  }
  /* the deal must be the same every open (Wim caught an item changing between opens).
     Four things made the same seed deal a different groove the second time, all canonicalised
     here: dealPass reads S.dealSeen (grows with every deal in the session); fitScore's band
     terms read the incumbent groove's patterns for the parts REV_PARTS deals after perc;
     applyCard ends in a Sgt tip whose chain (bandTip/sgtHint/theoryBite) draws a different
     number of randoms per card depending on hint state, bending the seeded sequence; and
     revDeal's vibePick weighs progressions by chordOutside, which reads the INCUMBENT
     S.scale (and the CH offsets applyScale built from it) before the deal picks its own
     key — so the scale of whatever groove was open bent the slots, and everything after
     them; and previewPat's GEN reads the incumbent SPECS of the parts not yet dealt
     (plus several GEN paths read the incumbent walk.cur card), so specs and walk.cur are
     canonicalised too, with bassStyle/hookKind at their fresh nulls; and two more
     incumbent reads: fitScore's hook-era term and GEN.drums' template pool read S.era
     (revDeal never sets it — a style pick does), and GEN reads the incumbent S.kn
     knobs of the part being previewed. These resets make the session's FIRST deal of
     an item the canonical one; the identity guarantee itself is TN_CACHE above (the
     resets alone were measured not to suffice — one close call in the lead deal
     still flipped on state outside S). Pats, specs, seed flags, key, scale, era and
     kn ride in the groove snapshot (revGive puts them back on leaving); dealSeen
     does not, so it is stashed here and tnResetAB restores it on leaving. Sgt
     speaks again the moment the setup ends. */
  if (!TN_SEEN) TN_SEEN = S.dealSeen || {};
  S.dealSeen = {};
  DEALMEM_OFF = true; /* a rated item keeps the deal it was rated on (46n-dealmem.js); tnResetAB puts it back */
  S.key = 9;
  S.scale = 'aeolian';
  S.era = 'disco';
  S.kn = {};
  S.bassStyle = null;
  S.hookKind = null;
  /* the applyCard mirrors of the incumbent keys/lead cards: GEN reads slotBass while the
     bass is dealt (before this deal's own keys card can set it), and the keys/lead previews
     read parallel/passing/keysTop/keysLift and the hook doubles — all back to fresh nulls */
  S.slotBass = [null, null, null, null];
  S.parallel = false;
  S.passing = false;
  S.keysTop = null;
  S.keysLift = null;
  S.keysRock = null;
  S.leadDbl = 0;
  S.hookDbl = false;
  S.hookTop = false;
  S.hookOne = false;
  S.penta = false;
  /* the incumbent SOUNDS: pickSnd/sndId read the tone mirrors (kit, percSnd, bassTone,
     gtrSnd, keysSound, hookTone, strSnd) while candidates are drawn — the lead deal was
     the one still flipping on them. Fresh-app nulls, assigned directly (setSnd would
     regen and warm kits mid-setup). All are groove-saved, so revGive restores Wim's. */
  S.kit = null;
  S.percSnd = null;
  S.bassTone = null;
  S.gtrSnd = null;
  S.keysSound = null;
  S.hookTone = null;
  S.strSnd = null;
  /* keysFamLast (46a-cards.js) is a module-level anti-repeat queue for keys sound
     families: its content changes how many randoms keysSndDeal draws, which shifts
     the seeded sequence for every part dealt after keys — the last leak, found by
     elimination (a full S clone/restore still dealt differently). Fresh-app empty. */
  keysFamLast = [];
  if (S.walk) S.walk.cur = {};
  try {
    applyScale();
  } catch (e) {
    quiet(e);
  }
  PL.forEach(p => {
    S.players[p].pat = [];
    S.players[p].spec = null;
    S.players[p].mute = false;
  });
  S.seed.fill(false);
  DEFSEED.forEach(s => (S.seed[s] = true));
  if (x.kind === 'harm') harmSide(x, x.sides[TN && TN.side ? TN.side : 0]); /* THE LAYERS AGREE: before the groove loads */
  if (x.kind === 'strwin')
    /* the turn-window third option: playback-time A/B, strPassLine / strChordPlan read STRWIN_BOTH per emission */
    STRWIN_BOTH = !!x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'triad') TRIAD_TEST = !!x.sides[TN && TN.side ? TN.side : 0]; /* CHORD QUALITY TEST: read at every chord voice */
  if (x.kind === 'domsoft') DOMSOFT = x.sides[TN && TN.side ? TN.side : 0] || 0; /* DOMINANT CHORDS SOFTENED: set before the groove loads (applyScale reads it) */
  if (x.kind === 'strroom') STRROOM_OLD = !x.sides[TN && TN.side ? TN.side : 0]; /* CARD ROOM: read at every strings note */
  TN_PROG0 = null;
  PROGH_OFF = true; /* stage C2: every seeded item deals its chords as it was built (the progh items swap them by hand) */
  if (x.kind === 'progh') tnProgh(x, !!x.sides[TN && TN.side ? TN.side : 0]);
  if (x.kind === 'hharm') harmHouseSide(x, !!x.sides[TN && TN.side ? TN.side : 0]);
  vapolySet(x.kind === 'vapoly' ? !!x.sides[TN && TN.side ? TN.side : 0] : true); /* VA POLY IN TUNE: as shipped elsewhere */
  keysLvSet(x.kind === 'keyslv' ? !!x.sides[TN && TN.side ? TN.side : 0] : true); /* KEYS LOUDER: every other item plays the keys as shipped (+4 dB) */
  if (x.kind === 'touch') touchSide(x, !!x.sides[TN && TN.side ? TN.side : 0]);
  /* STAYS / RIDES: set before the groove loads; every older item plays its hook as it was built and rated (RIDES_OLD) */
  RIDES_OLD = x.kind === 'stays' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'anckey' && x.kind !== 'seamrub' && x.kind !== 'kshape' && x.kind !== 'padmove';
  ANCKEY_ALL = x.kind === 'anckey';
  SEAMRUB_OFF = x.kind === 'seamrub' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'anckey' && x.kind !== 'kshape' && x.kind !== 'padmove';
  KSHAPE_OFF = x.kind === 'kshape' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'padmove'; /* every older item plays its chords as they were built and rated */
  ANCKEY_OFF = x.kind === 'anckey' ? !x.sides[TN && TN.side ? TN.side : 0] : x.kind !== 'kshape' && x.kind !== 'padmove'; /* THE HOME ANCHOR: every older item on slot 1, as it was rated */
  HOOKAIR_OLD = x.kind !== 'hookair'; /* every older item plays CALL & ANSWER as it was built; the hookair items set theirs after the groove */
  if (x.kind === 'tune') {
    /* TUNING TEST: playback-time A/B — drift() reads TUNE_TIGHT per note, and the flag rides miCfg into the worklet */
    TUNE_TIGHT = !!x.sides[TN && TN.side ? TN.side : 0];
    if (typeof miCfg === 'function') miCfg();
  }
  if (x.kind === 'dxstr') {
    /* PATCH CUTOFF FIX 2: playback-time A/B — the side's flag goes on, then patchCutSync lands
       it on the patch table and the lead bus before anything plays */
    DXSTR_OLD = !x.sides[TN && TN.side ? TN.side : 0];
    patchCutSync();
  }
  /* UI AUDIT PHASE 3 (2026-12-21): the filter-range A/Bs — playback-time, read in lpfEff
     (43-mi.js) whenever a filter lands; the item parks its part's FILTER where the old and
     new ranges differ (x.filtPin, applied after the deal below). Every other item plays the
     ranges as they now ship */
  if (x.kind === 'filtrange') FILT_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* the master AIR A/B: AIR_OLD puts the old −10..0 curve back in applyMaster (60-ui.js);
     the item parks the AIR slider near the top on both sides (x.mstAir, after the deal) */
  if (x.kind === 'airrange') AIR_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* BASICS FIX 1: deal-time A/B — the flag is set BEFORE the deal, like the colour items */
  if (x.kind === 'sndmatch') SNDMATCH_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* BASICS FIX 3: playback-time A/B — leadLineShift reads FOLD_OLD as the line plays */
  if (x.kind === 'ceilfold') FOLD_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* BIG MIC: playback-time A/B — playVox reads BIGMIC_AB at every vocal it fires */
  if (x.kind === 'bigmic') BIGMIC_AB = !!x.sides[TN && TN.side ? TN.side : 0];
  /* THE VOCAL HAS THE FLOOR: playback-time A/B over your own vocal pads; every other item plays the floor as it ships */
  VOXFLOOR_OFF = x.kind === 'voxfloor' ? !x.sides[TN && TN.side ? TN.side : 0] : false;
  const cacheKey = x.id + '|' + (x.kind === 'colour' || x.kind === 'sndmatch' || x.kind === 'rfdeal' || x.kind === 'rfhook' || x.kind === 'rfredeal' || x.kind === 'scalew' || x.kind === 'vlsong' || x.kind === 'vlghost' ? (TN && TN.side ? TN.side : 0) : '');
  let cached = tnSnapGet(x, cacheKey);
  if (cached) {
    /* this item was already dealt this session: put that exact groove back */
    grooveApply({ s: cached, name: '' });
    if (!tnSnapAudible()) {
      /* v1.864 SNAP GUARD: the stored groove restored to silence — forget it and deal
         fresh below instead of previewing a running-but-silent groove */
      tnSnapEvict(x, cacheKey);
      cached = undefined;
    }
  }
  if (!cached) {
    const _tips = [bandTip, sgtHint, theoryBite];
    bandTip = sgtHint = theoryBite = () => '';
    try {
      if (x.grv && typeof TODAY_GROOVES !== 'undefined' && TODAY_GROOVES[x.grv])
        /* a saved groove (48d-today-grooves.js): replayed exactly, never re-dealt. SCALE DEAL stage 2 (scalew): side false
           replays x.grvA, the same seed dealt with SCALEW_OLD and MAJHOME_OFF (two whole grooves, one seed) */
        grooveApply({ s: JSON.parse(JSON.stringify(TODAY_GROOVES[x.grvA && !x.sides[TN && TN.side ? TN.side : 0] ? x.grvA : x.grv])), name: '' });
      else {
        /* RECORD FIT stage 4 step 2: the judge plans the hook cards with the band as it stands, so its items deal from a
           neutral desk (no loop of 8, no follow mode, no knobs, no cards or no-repeat memory left by the last groove):
           the same cards on every visit, whatever was open before. Stage 4 step 3 (rfredeal): the same desk — one
           side's redeal must not leave its no-repeat memory in the other side's deal */
        if (x.kind === 'rfhook' || x.kind === 'rfredeal') {
          S.loop8 = false;
          S.follow = {};
          S.kn = {};
          S.dealSeen = {};
          if (S.walk) S.walk.cur = {};
          /* ... and no patterns: the busy-part balance counts the last groove's hook and strings while the earlier parts
             are dealt (a busy leftover hook thinned this groove's keys to nothing) */
          PL.forEach(q => {
            const P = S.players[q];
            P.pat = [];
            P.patB = [];
            P.kept = P.lock = false;
            delete P.base;
            delete P.baseB;
            delete P.pend;
          });
        }
        revDeal(x.seed, PACK_BY[x.pack]);
      }
      /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
      for (let k = 1; !x.grv && k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
        revDeal(x.seed + k * 999, PACK_BY[x.pack]);
    } finally {
      [bandTip, sgtHint, theoryBite] = _tips;
    }
    if (x.kind === 'seamcut') {
      /* the question is the arp itself: the dealt hook becomes the algorithmic arp with every
         arp knob cleared, so what plays is pure defaults — the world's recipe (the arp-paris
         deal of ear-proof pair 2). */
      S.hookKind = 'arp';
      const LP = S.players.lead;
      LP.spec = { ...(LP.spec || {}), kind: 'arp' };
      delete LP.spec.mask;
      if (S.kn && S.kn.lead) for (const k of ARP_KEYS.concat(['arpShape', 'arpRate', 'arpRange'])) delete S.kn.lead[k];
      regen('lead');
    }
    if (!x.grv && x.kind === 'pedalguard')
      /* a flourish needs a ✨ FLOURISH run card: force runs on the judged parts, rests off,
         so the vocabulary is actually heard inside the preview loop (the deal of
         ear-proof pair 1). strturn and vibtap replay that same diagnosed deal (italo 5151),
         so they take the same forcing. */
      ['lead', 'hstr', 'bass', 'chank'].forEach(q => {
        const on = x.xf === 'band' ? q !== 'lead' : q === 'lead';
        S.players[q].spec = { ...(S.players[q].spec || {}), runs: on ? 1 : -1 };
      });
    if (!x.grv && x.kind === 'rfredeal') {
      /* RECORD FIT stage 4 step 3: the dealt groove stands; this side now redeals the item's part exactly as the
         NEW CARDS button does (redealReturn, 47d) and plays the top new card. The dice are reseeded from the
         item first, so both sides mint the same candidates from the same band and only the judge's ranking
         (RFIT_REDEAL_OFF, set per side above) differs — a rating compares one change. The redeal's own captures
         draw from their seeded stream, so the same cards come back on every visit. */
      const p = x.part,
        cur = S.walk && S.walk.cur ? S.walk.cur[p] : null;
      if (cur && cur.title) {
        S.walk.cards = S.walk.cards || {};
        if (!S.walk.cards[p]) S.walk.cards[p] = [cur];
        const _tips2 = [bandTip, sgtHint, theoryBite];
        bandTip = sgtHint = theoryBite = () => '';
        const r0 = Math.random;
        let s = 5000 + (x.seed % 100000) * 7919 + (WALK_WAS.includes(p) ? WALK_WAS : WALK).indexOf(p) * 131; /* the seed as rated: the old step order */
        Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
        try {
          const offers = redealReturn(p);
          const top = offers && offers.find(c => c && c.title !== cur.title);
          if (top) applyCard(top);
        } catch (e) {
          quiet(e);
        } finally {
          Math.random = r0;
          [bandTip, sgtHint, theoryBite] = _tips2;
        }
      }
    }
  }
  /* v1.813: side B = side A's groove + B's judged part (see tnMerge). Side A is dealt (or
     taken from the cache) by a nested setup with TN.side 0; then this side's flags go back. */
  if (!cached && TN_TRANS[x.kind] && TN && TN.side) {
    const B = snapshot(),
      sd = TN.side;
    let A = tnSnapGet(x, x.id + '|0');
    if (!A) {
      TN.side = 0;
      try {
        tnSetup(x);
      } finally {
        TN.side = sd;
      }
      A = tnSnapGet(x, x.id + '|0');
      tnResetAB();
    }
    if (A) grooveApply({ s: tnMerge(A, B, TN_TRANS[x.kind]), name: '' });
  }
  if (x.tone)
    /* an item may pin the hook sound it judges (the PATCH CUTOFF items): the dealt groove's
       notes stay exactly as dealt — only the sound is set to the named patch, on both sides,
       so the flag is the only difference the ear is asked about. Set after the deal/cache/
       merge on every setup, so a cached groove pins the same way. */
    S.hookTone = x.tone;
  /* HOOK SOUND PAIRS (calibration): the two sides are two hook sounds on the same saved groove — nothing
     else differs. THIN LEADS THICKENED: the pinned sound (x.tone) with its patch old or new. */
  if (x.lpfR) {
    /* FILTER MOVES THE LADDER: both sides hear the hook's FILTER knob at the same position (ratio to its home), only where
       that knob acts differs; set after the deal/cache on every setup, then applied to the channel and the ladder */
    S.lpf = Object.assign({}, S.lpf, { lead: Math.round(LPF_DEF.lead * x.lpfR) });
    if (ctx) setLPF('lead');
  }
  if (x.filtPin) {
    /* UI AUDIT PHASE 3: park one part's FILTER at the effective Hz where the old and new
       ranges differ, the same on both sides — the FILT_OLD flag is the only difference */
    const fp = x.filtPin,
      fm = ((LPMUL[fp.p] || {})[sndId(fp.p)] || 1) * packAir(fp.p);
    S.lpf = Object.assign({}, S.lpf, { [fp.p]: Math.max(40, Math.round(fp.hz / Math.max(0.2, fm))) });
    if (ctx) setLPF(fp.p);
  }
  if (x.mstAir != null) {
    /* UI AUDIT PHASE 3: park MASTER AIR near the top, where the old and new curves differ */
    S.mst = Object.assign({}, S.mst, { air: x.mstAir });
    applyMaster();
  }
  if (x.kind === 'darksnd') setSnd(x.part, x.sides[TN && TN.side ? TN.side : 0]); /* DARK HOUSE SOUNDS: one layer's sound, the notes stay */
  if (x.kind === 'hooksnd') S.hookTone = x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'strsnd') S.strSnd = x.sides[TN && TN.side ? TN.side : 0]; /* STRING SOUND: two strings sounds on one saved groove */
  if (x.kind === 'hkmove') {
    HKMOVE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
    hkMoveSync();
  }
  if (x.kind === 'padmove') tnPadMove(x, !!x.sides[TN && TN.side ? TN.side : 0]); /* PADS MOVE: the frozen groove gets or loses the dealt movement */
  if (x.kind === 'thick') {
    THICK_ON = !!x.sides[TN && TN.side ? TN.side : 0];
    thickSync();
  }
  S.mode = 'walk';
  /* a saved groove (x.grv) is a whole band: in walk mode a part only plays once the walk has reached it, and
     grooveApply does not move the walk — opened from a fresh app (walk step 0) a saved-groove item played with
     most of its parts silent. revDeal sets the same for dealt items; leaving the sheet puts the step back (revGive). */
  if (x.grv && S.walk && typeof WALK !== 'undefined') S.walk.step = WALK.length - 1;
  /* CHORDS stage D: an item may play its groove's keys on a named sound, both sides (x.ks: the effect it judges lives on
     that sound; fresh grooves rarely deal a Rhodes or a piano) */
  if (x.ks) {
    S.keysSound = x.ks;
    if (ctx)
      try {
        applySounds();
      } catch (e) {
        quiet(e);
      }
  }
  /* HOOK PATTERNS REWRITTEN: after the groove is in, this side's card pattern is set and the hook rebuilt from it */
  if (x.kind === 'hookpat') hookPatSet(!x.sides[TN && TN.side ? TN.side : 0], true);
  if (x.kind === 'hookgen') hookGenSide(x, !!x.sides[TN && TN.side ? TN.side : 0]);
  /* SCALE DEAL stage 1: the saved groove's progression (it loops a half-diminished chord in its scale) vs the one the guard
     deals in its place (x.prog, a seeded vibePick under the guard); everything else as saved */
  if (x.kind === 'progdim') {
    x._s0 = S.slots.slice();
    progDimSide(x, !!x.sides[TN && TN.side ? TN.side : 0]);
  }
  /* SCALE DEAL stage 2: the fresh groove's own major-home progression (side true) vs the one today's dealer gave the same
     seed (x.prog, side false); everything else as saved */
  if (x.kind === 'majhome') {
    x._s0 = S.slots.slice();
    progDimSide(x, !x.sides[TN && TN.side ? TN.side : 0]);
  }
  /* THE BASS CARD REWRITE: an item may put a named line on its groove (x.bass = [style, line]); then this side's library
     (basspat) or pins (basspin) are set and the bass rebuilt from its card, the rest of the groove stays */
  if (x.bass) {
    const P = S.players.bass;
    P.spec = { ...(P.spec || {}), style: x.bass[0], line: x.bass[1], pedal: BASS_PEDAL[x.bass[0]] ? 1 : 0 };
    delete P.spec.own;
    S.bassStyle = x.bass[0];
  }
  if (x.bass || x.kind === 'basshold') tnBassRebuild();
  if (x.kind === 'hookair') tnHookAir(!!x.sides[TN && TN.side ? TN.side : 0]);
  if (x.kind === 'domsoft') domSoftSet(x.sides[TN && TN.side ? TN.side : 0] || 0); /* the chords are built again for this side, the dealt cards stay */
  if (x.kind === 'strcard' || x.kind === 'answay') strCardSide(x, !!x.sides[TN && TN.side ? TN.side : 0]);
  if (x.kind === 'rock') S.keysRock = x.sides[TN && TN.side ? TN.side : 0] ? x.rock : null; /* ROCKS OVER THE BASS, after the groove loads */
  if (x.kind === 'ansstep') strCardSide(x, true); /* the answer card on both sides: only ANSWER_OLD differs */
  if (x.kind === 'brphys') {
    strCardSide(x, true); /* PHYSICAL BRASS: the brass card on both sides, only the horn's voice differs */
    BRPHYS_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  }
  if (x.kind === 'echostack') strCardSide(x, true); /* the answer card on both sides: only the live echo differs */
  if (x.kind === 'grownflav') grownSide(x.sides[TN && TN.side ? TN.side : 0] ? x.flav : 0);
  if (x.kind === 'kdens' || x.kind === 'kone') keysRebuild(); /* CHORDS BATCH 2 stage B: the keys rebuilt from their card for this side */
  S.loop8 = false;
  S.follow = {};
  if (x.follow) S.follow = { lead: x.follow }; /* an item may pin the hook's follow mode */
  S.revOrder = null;
  S.packMoves = true;
  PL.forEach(q => (S.players[q].mute = false));
  /* only the BIG MIC item plays your vocal pads; every other item judges the band alone
     (set here, not only by revNeutral: a cached groove skips the deal). STAGE 2: the
     verse-vocal B item (vlsong/voxfloor) plays them too — its question is about the take. */
  S.voxSilent = x.kind !== 'bigmic' && x.kind !== 'voxfloor' && !(x.kind === 'vlsong' && x.variant === 'voxfloor');
  if ((x.kind === 'bigmic' || x.kind === 'voxfloor' || (x.kind === 'vlsong' && x.variant === 'voxfloor')) && !S.vox.some(q => q.buf))
    sgtSay('No vocal yet — record a take on a pad (SING), then come back to this one.');
  if (x.kind === 'vlsong' || x.kind === 'vlghost') {
    /* STAGE 1 B LAYERS: the verse pair is dealt on this side's groove BEFORE the snapshot,
       so the cached groove carries it and every open deals the same pair; the fragment's
       two-block order (VERSE, then HOOK) is pinned on both paths (50p-vlayer.js) */
    if (!cached) vlTnSetup(x);
    else {
      vlTnOrder();
      /* the pair and the ghost switch ride in the cached groove, but the writing task's
         focus + ghost toggles are session state — a cached restore lands on A, so the
         B-writer context is re-applied here (50p-vlayer.js) */
      if (x.kind === 'vlghost' && typeof vlTnContext === 'function') vlTnContext();
    }
  }
  if (!cached) {
    try {
      tnSnapPut(x, cacheKey, snapshot());
    } catch (e) {
      quiet(e);
    }
  }
  if (x.bed) revKeepOnly(x.bed); /* an item may name its own isolated bed */
  if (x.kind === 'arr') {
    /* SCORE ENGINE prototype: plan this groove silently, arrange the score, keep the difference as the lookup the
       voices read (arrPlan, 52-arranger.js). Both sides play the same notes decisions with the same dice; the
       arranged side only sounds the arranged pitches. A playback-time A/B on ARR_ON. */
    ARR_SEED = 4242;
    ARR_MAP = null;
    ARR_WANT = true; /* planned at the band's next real start (arrAtStart): the kits must be in first */
    ARR_ON = !!x.sides[TN && TN.side ? TN.side : 0];
  }
  const cur = { id: x.id, pos: 0, fromBar: 0 };
  TN.cur = cur;
}

/* SCALE DEAL stage 1: this side's progression on the playing groove (the saved one, or the guard's pick), chord track
   rebuilt and every part's plan dropped so bass, keys, guitar, hook and strings follow it */
function progDimSide(x, on) {
  if (!x._s0) x._s0 = S.slots.slice();
  S.slots = (on ? x.prog : x._s0).slice();
  try {
    buildChordTrack();
  } catch (e) {
    quiet(e);
  }
  PL.forEach(q => dropCache(q));
}
function tnApply(x, side) {
  const cur = TN.cur;
  if (!cur || cur.id !== x.id) tnSetup(x);
  const v = x.sides[side];
  if (x.kind === 'colour' || x.kind === 'sndmatch' || x.kind === 'rfdeal' || x.kind === 'rfhook' || x.kind === 'kanchor' || x.kind === 'scalew' || x.kind === 'vlsong' || x.kind === 'vlghost') {
    /* a deal-time A/B: the side is a fresh deal of the same seed with the flag set */
    TN.side = side;
    tnSetup(x);
  } else if (x.kind === 'darksnd') {
    setSnd(x.part, v); /* DARK HOUSE SOUNDS: swaps live */
    if (x.part === 'keys') nightPadCut(); /* a pad rings for two bars: the old one goes, the new one starts on the next beat */
  } else if (x.kind === 'hooksnd') {
    /* HOOK SOUND PAIRS: the hook sound swaps live (setSnd lands the sound's chorus, plate and bus) */
    setSnd('lead', v);
  } else if (x.kind === 'hkmove') {
    HKMOVE_OFF = !v; /* live: the engine gets the patches again */
    hkMoveSync();
  } else if (x.kind === 'padmove') {
    tnPadMove(x, !!v); /* live: the LFO and the PUMP knob are read while it plays */
  } else if (x.kind === 'thick') {
    THICK_ON = !!v;
    thickSync();
  } else if (x.kind === 'ceilfold') {
    /* BASICS FIX 3: a live flag flip — the line's shift is computed as it plays */
    FOLD_OLD = !v;
  } else if (x.kind === 'bigmic') {
    /* BIG MIC: the next vocal that fires plays the side */
    BIGMIC_AB = !!v;
  } else if (x.kind === 'voxfloor') {
    /* THE VOCAL HAS THE FLOOR: the next hook phrase and answer note play the side */
    VOXFLOOR_OFF = !v;
  } else if (x.kind === 'strsnd') {
    setSnd('hstr', v); /* STRING SOUND: the strings sound swaps live */
  } else if (x.kind === 'echostack') {
    ECHO_STACK_OLD = !v; /* THE TALK MAP: synAnswer reads it in every gap, so the side switches live */
  } else if (x.kind === 'harm') {
    harmSide(x, v); /* THE LAYERS AGREE: the scale is re-applied and the plans dropped, so the side switches live */
  } else if (x.kind === 'progdim') {
    progDimSide(x, !!v); /* SCALE DEAL stage 1: the progression swaps, the plans are dropped, so the side switches live */
  } else if (x.kind === 'majhome') {
    progDimSide(x, !v); /* SCALE DEAL stage 2: x.prog is today's pick, the groove's own slots the major-home card */
  } else if (x.kind === 'triad') {
    TRIAD_TEST = !!v; /* CHORD QUALITY TEST: read at every chord voice, so the side switches live */
  } else if (x.kind === 'strroom') {
    STRROOM_OLD = !v; /* CARD ROOM: read at every strings note, so the side switches live */
  } else if (x.kind === 'grownflav') {
    grownSide(v ? x.flav : 0); /* MORE KINDS OF GROWN HOOK: the hook is grown again, the rest of the groove stays */
  } else if (x.kind === 'strcard' || x.kind === 'answay') {
    strCardSide(x, !!v); /* THE ANSWER STEP's answay: the same swap, the card a way of responding */
  } else if (x.kind === 'brphys') {
    BRPHYS_OLD = !v; /* PHYSICAL BRASS: read at every strings note, so the side switches live */
  } else if (x.kind === 'ansstep') {
    strCardSide(x, true); /* HOOK x STRINGS: the strings card swaps, the rest of the groove stays */
  } else if (x.kind === 'drumways') {
    drumWaySide(!!v);
  } else if (x.kind === 'pickup') {
    PICKUP_OLD = !v; /* THE SOFT SNARE PICKUP: read at the drums' pattern fetch, so the side switches live */
  } else if (x.kind === 'eight') {
    EIGHT_OLD = !v; /* EIGHT BARS: read at the pattern fetch, so the side switches live at the next bar */
  } else if (x.kind === 'eighthook') {
    EB_HOOK = !!v; /* THE HOOK'S ANSWER: the same, only the hook's own change in bar 6 or 7 */
  } else if (x.kind === 'pown') {
    PHRASE_OWN_OLD = !v; /* PHRASE ENDS, ONE OWNER: read per step and per pattern fetch, so the side switches live at the next bar */
  } else if (x.kind === 'domsoft') {
    domSoftSet(v || 0); /* DOMINANT CHORDS SOFTENED: the chord table is built again, every part reads it at its next note */
  } else if (x.kind === 'hookgen') {
    hookGenSide(x, !!v); /* THE HOOK GENERATOR: the hook card swaps (its strings answer made again), the rest of the groove stays */
  } else if (x.kind === 'hookpat') {
    hookPatSet(!v, true); /* HOOK PATTERNS REWRITTEN: the card's notes swap and the hook is rebuilt, the rest of the groove stays */
  } else if (TN_RFIT[x.kind]) {
    /* RECORD FIT stage 2: keys up / string voicings / hook octaves, read per note: the side switches live */
    if (x.kind === 'strvox') STRVOX_OFF = !v;
    if (x.kind === 'hookoct') HOOKOCT_OFF = !v;
  } else if (x.kind === 'ansfit') {
    ANSFIT_OFF = !v; /* THE FITTER: the strings pattern is fitted again (patFor) and the pass reads the flag per note */
    dropCache('hstr');
  } else if (x.kind === 'hharm') {
    harmHouseSide(x, !!v); /* stage C2: the HOUSE palette / dominant, live */
  } else if (x.kind === 'progh') {
    tnProgh(x, !!v); /* stage C2: the groove's own progression or the house card, live */
  } else if (x.kind === 'vapoly') {
    vapolySet(!!v); /* VA POLY IN TUNE: the patch, live */
  } else if (x.kind === 'keyslv') {
    keysLvSet(!!v); /* KEYS LOUDER: the channel gain, live */
  } else if (x.kind === 'keysfx') {
    keysFxSet(
      x.fx,
      !!v
    ); /* CHORDS stage D: one keys effect, live (the sound settings re-applied, the pedal and bark read per note) */
  } else if (x.kind === 'kbedsnd') {
    KBEDSND = !!v; /* CHORDS BATCH 2 stage C: the bed is read per step (kbedStep), so the side switches live */
  } else if (x.kind === 'kdens' || x.kind === 'kone') {
    /* CHORDS BATCH 2 stage B: the keys rebuilt from their card with or without the piece, the rest of the groove stays */
    if (x.kind === 'kdens') KDENS_OFF = !v;
    if (x.kind === 'kone') KONE_OFF = !v;
    keysRebuild();
  } else if (x.kind === 'glupush') {
    PUSH_OFF = !v; /* THE GLUE piece 2: the push track is read per step, so the side switches live */
  } else if (x.kind === 'lockpass') {
    LOCKPASS_OFF = !v; /* THE LOCK PASS: the adapted view is read per step, so the side switches live */
  } else if (x.kind === 'shapefill') {
    SHAPEFILL_ON = !!v; /* PHASE 4b SHAPE FILLER: patFor('lead') fills (or not) at its next read; the hook-made strings follow */
    dropCache('lead');
    dropCache('hstr');
  } else if (x.kind === 'basshold') {
    BASSHOLD_OFF = !v; /* THE GLUE piece 3: the bass rebuilt from its card with or without the held gaps, the rest stays */
    tnBassRebuild();
  } else if (x.kind === 'rock') {
    S.keysRock = v ? x.rock : null; /* ROCKS OVER THE BASS: read per step, so the side switches live */
  } else if (x.kind === 'seamrub') {
    SEAMRUB_OFF = !v; /* THE LONG RUB: read per note */
  } else if (x.kind === 'kshape') {
    KSHAPE_OFF = !v; /* A HELD CHORD KEEPS ITS SHAPE: read per note */
  } else if (x.kind === 'anckey') {
    ANCKEY_OFF = !v; /* THE HOME ANCHOR: read per note */
    try {
      PL.forEach(q => dropCache(q));
    } catch (e) {
      quiet(e);
    }
  } else if (x.kind === 'stays') {
    RIDES_OLD = !v; /* STAYS / RIDES: the hook's pitches are read per note; the cached line is rebuilt */
    try {
      dropCache('lead');
    } catch (e) {
      quiet(e);
    }
  } else if (x.kind === 'hookair') {
    tnHookAir(!!v); /* CALL, AIR, RESPONSE: the hook is rebuilt from its card with or without the bar of air */
  } else if (x.kind === 'touch') {
    touchSide(x, !!v); /* TOUCH: read at every note posted, so the side switches live */
  } else if (x.kind === 'tune') {
    /* TUNING TEST: read per note; re-post the cfg so the worklet switches live too */
    TUNE_TIGHT = !!v;
    if (typeof miCfg === 'function') miCfg();
  } else if (x.kind === 'arr') {
    /* SCORE ENGINE prototype: read at every keys / strings / guitar / hook note, so the side switches live */
    ARR_ON = !!v;
  } else if (x.kind === 'dxstr') {
    /* PATCH CUTOFF FIX 2: patchCutSync re-posts the patch table and re-sets the lead bus, so
       the side switches live on the playing groove like the other playback-time kinds */
    DXSTR_OLD = !v;
    patchCutSync();
  } else if (x.kind === 'filtrange') {
    /* UI AUDIT PHASE 3: lpfEff reads FILT_OLD live; re-land the pinned part's filter */
    FILT_OLD = !v;
    if (x.filtPin && ctx) setLPF(x.filtPin.p);
  } else if (x.kind === 'airrange') {
    /* UI AUDIT PHASE 3: applyMaster reads AIR_OLD, so the side switches live */
    AIR_OLD = !v;
    applyMaster();
  }
  if (x.kind === 'vlsong' || x.kind === 'vlghost') vlTnArm(x); /* STAGE 1: (re)start the 16-bar fragment at the verse */
  dirty();
}
function tnPlay(x, side) {
  ensureAudio();
  TN.side = side;
  const live = S.playing && REV.playing === x.id && TN.cur && TN.cur.id === x.id;
  if (live) {
    /* instant switch on the same groove, short dip so the change is the music */
    try {
      const g = M.out.gain,
        now = ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0.0001, now + 0.05);
      g.linearRampToValueAtTime(1, now + 0.16);
    } catch (e) {
      quiet(e);
    }
    setTimeout(() => REV && REV.open && REV.playing === x.id && tnApply(x, side), 55);
    return;
  }
  REV.playing = x.id;
  revFadeStop(() => {
    /* the fade takes ~100 ms: a DONE (closeSheet -> revClosed put your groove back) or another item tapped in that
       window must win, or this callback dealt the TODAY groove over your session and started it (2026-12-19, the
       today_listening_sheet flake) */
    if (!REV || !REV.open || REV.playing !== x.id) return;
    tnSetup(x);
    tnApply(x, side);
    revStart();
  });
}
/* an item with off stays defined but leaves the sheet: not shown, not counted,
   not copied ('retired' = decided or empty, 'parked' = waiting on work, 'reset' =
   switched off by the TODAY_KEEP rule in 48a). Since the 2026-12-16 deletion the
   queue holds only the six live items, none of them off; the flag remains so a
   future item can be parked without deleting it. */
const tdOn = x => !x.off;
/* v1.857 BATCHES OF 6 (Wim, 2026-12-15: the batches must be "clearly labeled as
   6 items per batch" — the sheet showed one long queue, and the set he was sent
   to hear was scattered through it). The sheet now walks the queue in batches
   of six (the listening programme's set 1 led while the old queue existed;
   since the 2026-12-16 deletion the walk is simply the queue order). tdOrder() is that walk
   as TODAY indexes — item data, ids, sides and ratings are untouched, and TN.i
   stays a TODAY index; only the sheet's order, grouping and labels change. */
const TD_BATCH = 6;
function tdOrder() {
  return TODAY.map((x, i) => (tdOn(x) ? i : -1)).filter(i => i >= 0);
}
const tdBlind = () => {
  try {
    return localStorage.getItem('dd_today_blind') !== '0';
  } catch (e) {
    return true;
  }
};
/* a fixed random order per item: the same item always shows its sides the same way round */
const tdFlip = x => {
  let h = 0;
  for (const c of x.id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((h >>> 3) & 1) === 1;
};
function tdText() {
  const R = tdLoad(),
    on = TODAY.filter(tdOn),
    done = on.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TODAY v' + VERSION + ' — ' + done.length + '/' + on.length + ' rated'];
  on.forEach(x => {
    const r = R[x.id] || {};
    lines.push(
      x.id +
        ' | ' +
        (r.st ? r.st + '★' : '-') +
        ' | ' +
        x.t +
        ' — ' +
        x.q +
        (r.pick ? ' | picked: ' + r.pick + ' (' + r.how + ', blind)' : '') +
        (r.side ? ' | heard last: ' + r.side : '') +
        (r.spark ? ' | sparked an idea: ' + r.spark : '') +
        (r.c ? ' | ' + r.c : '')
    );
  });
  return lines.join('\n');
}
function todaySheet() {
  ensureAudio();
  const R = tdLoad(),
    ord = tdOrder(),
    first = ord.find(i => !(R[TODAY[i].id] && R[TODAY[i].id].st));
  TN = { i: first != null ? first : ord.length ? ord[0] : 0, side: 0, lineIx: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, today: true };
  if (S.playing) revFadeStop();
  tdDraw();
}
function tdDraw() {
  /* an empty queue (every item rated and parked, 2026-12-20): a short note instead of a parked item drawn as "0 / 0" */
  if (!tdOrder().length)
    return sheet(b => {
      b.classList.add('revbox', 'tnbox');
      b.append(el('h2', '', '🌙 TODAY'), el('p', 'note', 'Nothing to rate right now. New listening tests land here.'));
      const nav = row(btn('📋 COPY RESULTS', () => revCopy(tdText(), t => ((TN.say = t), tdDraw())), 'gold'), btn('DONE', closeSheet));
      nav.classList.add('revnav');
      b.append(nav);
      if (TN.say) b.append(el('p', 'note', TN.say));
    });
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = tdLoad(),
      x = TODAY[TN.i],
      r = R[x.id] || {},
      done = TODAY.filter(y => tdOn(y) && R[y.id] && R[y.id].st).length,
      nOn = TODAY.filter(tdOn).length,
      /* v1.857: pos is the item's place in the walked queue (tdOrder), so the
         counter and the batch header agree; an off-queue item drawn directly
         (tests do, the sheet never does) keeps the old slice count */
      ord = tdOrder(),
      oi = ord.indexOf(TN.i),
      pos = oi >= 0 ? oi + 1 : TODAY.slice(0, TN.i + 1).filter(tdOn).length,
      bn = oi >= 0 ? Math.floor(oi / TD_BATCH) : 0,
      bk = oi >= 0 ? oi % TD_BATCH : 0,
      bItems = ord.slice(bn * TD_BATCH, bn * TD_BATCH + TD_BATCH),
      bRated = bItems.filter(i => R[TODAY[i].id] && R[TODAY[i].id].st).length,
      bDone = bItems.length > 0 && bRated === bItems.length,
      nBatch = Math.ceil(ord.length / TD_BATCH),
      playing = S.playing && REV.playing === x.id,
      put = o => {
        const R2 = tdLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        tdSave(R2);
      },
      /* v1.857: navigation walks tdOrder and stays inside the current batch —
         the next batch opens from the NEXT BATCH hop below, once this batch is
         fully rated (PREV BATCH walks back the same way) */
      go = (d, play) => {
        const p = ord.indexOf(TN.i);
        if (p < 0) return;
        const lo = Math.floor(p / TD_BATCH) * TD_BATCH,
          hi = Math.min(lo + TD_BATCH, ord.length),
          t = p + d;
        if (t < lo || t >= hi) {
          if (d < 0) return;
          const R2 = tdLoad(),
            left = ord.slice(lo, hi).filter(i => !(R2[TODAY[i].id] && R2[TODAY[i].id].st)).length;
          TN.say = !left
            ? t >= ord.length
              ? 'That was the last one. COPY RESULTS and paste it to me.'
              : 'Batch ' + (bn + 1) + ' done — NEXT BATCH ▸ takes you on.'
            : 'Batch ' +
              (bn + 1) +
              ': ' +
              left +
              ' of ' +
              (hi - lo) +
              ' still to rate — the next batch opens when this one is done.';
          return revFadeStop(tdDraw);
        }
        TN.i = ord[t];
        TN.side = 0;
        TN.lineIx = 0;
        TN.cur = null;
        if (play) {
          tnPlay(TODAY[TN.i], 0);
          setTimeout(tdDraw, 200);
        } else revFadeStop(tdDraw);
      },
      jump = d => {
        const t = (bn + d) * TD_BATCH;
        if (t < 0 || t >= ord.length) return;
        TN.i = ord[t];
        TN.side = 0;
        TN.lineIx = 0;
        TN.cur = null;
        TN.say = '';
        tnPlay(TODAY[TN.i], 0);
        setTimeout(tdDraw, 200);
      };
    b.append(el('h2', '', '🌙 TODAY'));
    if (oi >= 0) {
      /* tap the batch line to step to the next batch (and from the last back to the first), rated or not: a new
         batch at the end of the queue must be reachable without rating everything before it (Wim, 2026-12-17) */
      const hd = el(
          'p',
          'tnbatch',
          'BATCH ' +
            (bn + 1) +
            ' · ' +
            (bk + 1) +
            ' of ' +
            bItems.length +
            ' · ' +
            bRated +
            ' of ' +
            bItems.length +
            ' rated'
      );
      hd.onclick = () => jump(bn < nBatch - 1 ? 1 : -bn);
      b.append(hd);
    }
    b.append(
      el('p', 'revcov', pos + ' / ' + nOn + ' · ' + done + ' rated · TODAY · ' + x.g),
      el('p', 'tnq', x.q),
      el(
        'p',
        'revname',
        x.t + (r.st && !tdBlind() ? ' · ' + '★'.repeat(r.st) : '')
      )
    );
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    /* v1.816 BLIND (Wim): the side buttons named the new side ("CLOSE BASS" vs "OLD BASS"),
       which nudges the ear. With 👁 on (the default, kept in dd_today_blind) the sides are A
       and B in a fixed random order per item (hash of the id), and the stars give way to a
       pick: A++ / A+ / SAME / B+ / B++. The pick is saved as the REAL side name with its
       strength (st 5 strong, 4 slight, 3 same), so COPY RESULTS reads as before plus
       "picked". After a pick the real names show next to the letters. */
    const blind = tdBlind(),
      flip = tdFlip(x),
      shown = r.pick != null,
      order = blind && flip ? [1, 0] : [0, 1],
      lab = (j, k) => (blind ? 'AB'[j] + (shown ? ' · ' + tnSide(x, k) : '') : tnSide(x, k));
    const sideRow = el('div', 'frow revplay tnplay');
    order.forEach((k, j) => {
      const bt = btn((playing && TN.side === k ? '▶ ' : '') + lab(j, k), () => {
        put({ side: tnSide(x, k) });
        tnPlay(x, k);
        setTimeout(tdDraw, 200);
      });
      if (playing && TN.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(tdDraw)));
    {
      const eye = btn(blind ? '👁 BLIND' : '👁 OPEN', () => {
        try {
          localStorage.setItem('dd_today_blind', blind ? '0' : '1');
        } catch (e) {
          quiet(e);
        }
        tdDraw();
      });
      if (blind) eye.classList.add('on');
      sideRow.append(eye);
    }
    b.append(sideRow);
    const starRow = el('div', 'frow revstars');
    if (blind)
      [
        ['A++', 0, 'strong'],
        ['A+', 0, 'slight'],
        ['SAME', -1, 'same'],
        ['B+', 1, 'slight'],
        ['B++', 1, 'strong']
      ].forEach(([t, j, how]) => {
        const real = j < 0 ? 'same' : tnSide(x, order[j]),
          bt = btn(t, () => {
            put({ pick: real, how, blind: 1, st: how === 'strong' ? 5 : how === 'slight' ? 4 : 3 });
            go(1, true);
          });
        if (shown && r.pick === real && r.how === how) bt.classList.add('on');
        starRow.append(bt);
      });
    else
      [1, 2, 3, 4, 5].forEach(n => {
        const bt = btn(n + '★', () => {
          put({ st: n });
          go(1, true);
        });
        if (r.st >= n) bt.classList.add('on');
        starRow.append(bt);
      });
    b.append(starRow);
    /* FUN FIRST: the lane's own metric — did the accident spark an idea? Saved on the
       rating like the pick, and read back in tdText as "sparked an idea: yes/maybe/no" */
    if (x.spark) {
      const sparkRow = el('div', 'frow revstars');
      sparkRow.append(el('span', 'revq', 'DID IT SPARK AN IDEA?'));
      [
        ['YES', 'yes'],
        ['MAYBE', 'maybe'],
        ['NO', 'no']
      ].forEach(([t, v]) => {
        const bt = btn(t, () => {
          put({ spark: v });
          tdDraw();
        });
        if (r.spark === v) bt.classList.add('on');
        sparkRow.append(bt);
      });
      b.append(sparkRow);
    }
    const cm = el('textarea', 'revcm');
    cm.rows = 2;
    cm.maxLength = 300;
    cm.placeholder = 'Comment (saved as you type, then tap a star)';
    cm.value = r.c || '';
    cm.addEventListener('input', () => put({ c: cm.value.trim() }));
    b.append(cm);
    const nav = row(
      btn('◀ BACK', () => go(-1)),
      btn('SKIP ▸', () => go(1, true)),
      btn(
        '📋 COPY RESULTS',
        () =>
          revCopy(tdText(), t => {
            TN.say = t;
            tdDraw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(nav);
    /* v1.857: the batch hop — back a batch any time, on a batch only once it is
       fully rated, so a batch is finished as a set before the next one opens */
    if (oi >= 0 && (bn > 0 || (bDone && bn < nBatch - 1))) {
      const bnav = el('div', 'frow tnbnav');
      if (bn > 0) bnav.append(btn('◀ PREV BATCH', () => jump(-1)));
      if (bDone && bn < nBatch - 1) bnav.append(btn('NEXT BATCH ▸', () => jump(1), 'gold'));
      b.append(bnav);
    }
    b.append(
      el(
        'p',
        'revsay',
        TN.say ||
          (tdBlind()
            ? 'Tap A and B to hear them, then pick. The pick moves on and plays the next.'
            : 'Tap a side to hear it. A star moves on and plays the next.')
      )
    );
  });
}
