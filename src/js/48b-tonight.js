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
   v1.857: the sheet walks the queue in labelled batches of 6 (tdOrder /
   TD_SET1 below) — navigation stays inside a batch, a finished batch opens
   the next with NEXT BATCH ▸. */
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
/* the pre-v1.754 strings of the 11 rewritten BASS_LIB cards (exact library values from git
   commit 21d4973^, the tree before the bass batch landed, evaluated as the old app built them —
   the library's own BASS_ANSWER transform included). They live only here; BASS_LIB is never
   renumbered or touched. GEN.bass reads them only while BASS_OLD3 is on (24-generators.js),
   and tnResetAB turns the flag off on leaving, so they can never sound outside TODAY. */
const TN3_OLD = {
  chic: {
    6: '0 0 2 A,3 o 1,6 0 1,8 5 2 A,13 b 1,16 0 2 A,19 o 1,22 0 1,24 3 2 A,30 o 1,32 0 2 A,35 o 1,38 0 1,40 5 2 A,45 b 1,48 0 2 A,51 o 1,54 0 1,56 5 1 A,58 b 1,59 o 1,60 x,61 5 1,62 4 1,63 <0 1'
  },
  funk: {
    2: '0 l 1 A,1 o 1 p,4 o 1 p,9 o 1 p,12 o 1 p,16 l 1 A,17 o 1 p,20 o 1 p,25 o 1 p,30 3 1,32 l 1 A,33 o 1 p,36 o 1 p,41 o 1 p,44 o 1 p,48 l 1 A,49 o 1 p,52 o 1 p,56 l 1 A,57 o 1 p,58 x,59 5 1,60 o 1 p,61 b 1,62 5 1,63 <0 1'
  },
  italo: {
    0: '0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 5 1 A,25 5 1 5,26 o 1,27 o 1 5,28 3 1 A,29 3 1 5,30 o 1,31 <0 1'
  },
  one: {
    2: '0 l 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 l 2 A,18 o 1,22 o 1,24 l 1,25 0 1,26 o 1,27 0 1,28 l 1,29 5 1,30 o 1,31 <0 1'
  },
  moog: {
    0: '0 0 2 A,2 o 2,4 5 2,6 b 2,8 0 2 A,10 o 2,12 5 2,14 b 2,16 0 2 A,18 o 2,20 5 2,22 b 2,24 4 2 A,26 5 2,28 b 2,30 o 2 /'
  },
  offbeat: {
    11: '2 o 2 A,6 o 2,10 0 2,14 o 2,18 o 2 A,22 o 2,26 5 2,30 o 2,34 o 2 A,38 o 2,42 0 2,46 o 2,50 o 2 A,54 b 2,58 5 2,62 o 2'
  },
  dub: {
    4: '0 0 4 A,4 x,6 0 1 q,8 o 2 p,11 x,12 0 2,14 x,16 0 4 A,20 x,22 0 1 q,24 5 2,27 x,28 b 2,30 x,32 0 4 A,36 x,38 0 1 q,40 o 2 p,43 x,44 0 2,46 x,48 0 4 A,52 x,54 0 1 q,56 o 1 p,57 x,58 5 1,60 b 1,61 x,62 <0 2',
    5: '0 l 3 A,3 x,4 0 1,6 o 1 p,8 x,10 0 2,13 x,14 0 1 q,16 l 3 A,19 x,20 0 1,22 o 1 p,24 x,26 5 2,29 x,30 b 1 q,32 l 3 A,35 x,36 0 1,38 o 1 p,40 x,42 0 2,45 x,46 0 1 q,48 l 3 A,51 x,52 0 1,54 o 1 p,56 x,57 0 1,58 5 1,59 x,60 b 1,61 o 1,62 <0 2'
  },
  after: {
    3: '0 0 1 A,1 o 1 A,4 0 1 A,5 o 1 A,8 0 1 A,9 o 1 A,12 0 1 A,13 o 1 A,16 0 1 A,17 o 1 A,20 0 1 A,21 o 1 A,24 0 1 A,25 o 1 A,28 0 1 A,29 5 1 A,32 0 1 A,33 o 1 A,36 0 1 A,37 o 1 A,40 0 1 A,41 o 1 A,44 0 1 A,45 o 1 A,48 5 1,49 o 1 A,52 5 1,53 o 1 A,56 b 1,57 5 1 A,60 o 1,61 5 1 A,63 <0 1 q'
  },
  bounce: {
    1: '2 0 1 A,3 o 1 6,6 0 1 A,7 o 1 6,10 0 1 A,11 o 1 6,14 5 1 A,15 b 1 6,18 0 1 A,19 o 1 6,22 0 1 A,23 o 1 6,26 3 1 A,27 o 1 6,30 5 1 A,31 o 1 6,34 0 1 A,35 o 1 6,38 0 1 A,39 o 1 6,42 0 1 A,43 o 1 6,46 5 1 A,47 b 1 6,50 0 1 A,51 o 1 6,54 0 1 A,55 o 1 6,58 5 1 A,59 o 1 6,62 b 1 A,63 <0 1 q',
    3: '1 0 1,2 o 1 A,3 0 1 6,5 5 1,6 o 1 A,7 5 1 6,9 0 1,10 o 1 A,11 0 1 6,13 b 1,14 o 1 A,15 b 1 6,17 0 1,18 o 1 A,19 0 1 6,21 5 1,22 o 1 A,23 5 1 6,25 3 1,26 o 1 A,27 3 1 6,29 4 1,30 o 1 A,31 4 1 6,33 0 1,34 o 1 A,35 0 1 6,37 5 1,38 o 1 A,39 5 1 6,41 0 1,42 o 1 A,43 0 1 6,45 b 1,46 o 1 A,47 b 1 6,49 0 1,50 o 1 A,51 0 1 6,53 5 1,54 o 1 A,55 5 1 6,57 b 1,58 o 1 A,59 b 1 6,61 5 1,62 o 1 A,63 <0 1 q'
  }
};
/* the polite v1.754 italo line (BASS_LIB.italo[0] before v1.769 put the bite back):
   the italo-bite item swaps it into TN3_OLD.italo at setup, so its OLD LINE side
   plays this string through the same BASS_OLD3 path as the other line groups. */
const TN3_POLITE = {
  italo: {
    0: '0 0 1 A,2 o 1,4 0 1 A,6 o 1,8 0 1 A,10 o 1,12 0 1 A,14 o 1,16 0 1 A,18 o 1,20 0 1 A,22 o 1,24 5 1 A,26 o 1,28 3 1 A,30 o 1,32 0 1 A,34 o 1,36 0 1 A,38 o 1,40 0 1 A,42 o 1,44 0 1 A,46 o 1,48 0 1 A,50 o 1,52 0 1 A,54 o 1,56 3 1 A,57 5 1,58 b 1,60 o 1,62 5 1,63 <0 1'
  }
};
const TN_SIDE = {
  levels: v => (v ? 'LEVELS ON' : 'LEVELS OFF'),
  wgate: v => (v ? 'WORLD VOTES' : 'NO WORLD VOTE'),
  cf2live: v => (v ? 'FIXED' : 'OLD WAY'),
  ffloor: v => (v ? 'WORLD WEIGHTS' : 'OLD DEAL'),
  cabasa: v => (v ? 'SHAKER WITH BODY' : 'THIN SHAKER'),
  arp: v => (v ? 'NEW CELLS' : 'OLD CLIMB'),
  xform: v => (v ? 'NEW VOCABULARY' : 'CLASSICS ONLY'),
  str: v => (v ? 'WRITTEN LINE' : 'OLD STUB'),
  strdeal: v => (v ? 'WORLD WEIGHTS' : 'OLD DEALER'),
  percw: v => (v ? 'CORPUS WEIGHTS' : 'OLD DEAL'),
  bclose: v => (v ? 'CLOSE BASS' : 'OLD BASS'),
  strw: v => (v ? 'CORPUS WEIGHTS' : 'OLD WEIGHTS'),
  crest: v => (v ? 'REST BARS' : 'OLD FLOW'),
  stay: v => (v ? 'STAYS IN KEY' : 'FOLLOWS CHORDS'),
  reshape: v => (v ? 'RESHAPED' : 'FOLLOWS CHORDS'),
  pedal: v => (v ? 'PEDAL BAR' : 'NO PEDAL'),
  breathe: v => (v ? 'BREATHING HOOKS' : 'OLD DECK'),
  cperc: v => (v ? 'THINNED' : 'OLD DENSITY'),
  cworlds: v => (v ? 'WORLD SHAPES' : 'FLAT DEAL'),
  cstr: v => (v ? 'PADS DOWN' : 'OLD STRINGS'),
  cappr: v => (v ? 'MORE APPROACHES' : 'OLD RATE'),
  prog: v => ({ stay: 'ONE CHORD', osc: 'OSCILLATE', rot: 'ROTATION' })[v],
  voice: v => ({ plain: 'PLAIN', sus2: 'SUS2', rich: 'RICH' })[v],
  lines: v => (v ? 'OLD LINE' : 'NEW LINE'),
  brass: v => (v ? 'FIXED' : 'OLD BRASS'),
  fix: v => (v ? 'FIXED' : 'OLD'),
  styledeal: v => (v ? 'DEALT BY THE CARD' : 'OLD WAY'),
  shadow: v => (v ? 'ONE PATH' : 'OLD LIVE'),
  fills21: v => (v ? 'ONE ROLL' : 'TWO ROLLS'),
  solens: v => (v ? 'LESS WASH' : 'OLD WASH'),
  fit: v => (v ? 'FIT GENTLE' : 'AS WRITTEN'),
  grown: v => (v === 'written' ? 'WRITTEN CARD' : v === 'arp' ? 'GROWN ARP' : 'GROWN LINE'),
  grownfit: v => (v ? 'GROWN + FIT' : 'GROWN RAW'),
  pend: v => (v ? 'MERGED' : 'OLD STACK'),
  hold: v => (v ? 'RESCUED' : 'AS WRITTEN'),
  light: v => (v ? 'NEW LIGHT' : 'OLD LIGHT'),
  light32: v => (v ? '32 KHZ' : '36 KHZ'),
  progdeal: v => (v ? 'NEW CHORDS' : 'OLD CHORDS'),
  progfit: v => (v ? 'CHORDS FIT THE BASS' : 'OLD CHORD DEAL'),
  perf: v => (v ? 'PERFORMED' : 'AS SHIPPED'),
  turn: v => (v ? 'FIXED' : 'OLD TURN'),
  str8: v => (v ? 'ANSWERS ITSELF' : 'ONE BAR OUT'),
  siblings: v => (v ? 'SIBLING REPEATS' : 'EXACT REPEATS'),
  artic: v => (v ? 'BAND MARKS' : 'NO MARKS'),
  subchord: v => (v ? 'NEW LAST CHORD' : 'AS SHIPPED'),
  kgate: v => (v ? 'VARIED GATES' : 'EVERY GATE A 16TH'),
  greg: v => (v ? 'DOWN FIVE' : 'OLD REGISTER'),
  gring: v => (v ? 'RINGS SUSTAIN' : 'RINGS CUT SHORT'),
  basschk: v => (v ? 'APPROACHES CHECKED' : 'APPROACHES FREE'),
  strsnap: v => (v ? 'STARTS ON PITCH' : 'GLIDES IN'),
  hooktrue: v => (v ? 'PLAYED AS SCORED' : 'PLAYED AS REPAIRED'),
  pedalguard: v => (v ? 'PEDALS CHECKED' : 'AS SHIPPED'),
  seamcut: v => (v ? 'SEAM CUT' : 'AS SHIPPED'),
  colour: v => (v ? 'IN KEY' : 'OLD COLOURS'),
  kpass: v => (v ? 'NO PASSING' : 'KEYS SLIDE IN'),
  feel: v => (v ? 'LOOSER BAND' : 'TIGHT (OLD)'),
  hookfix: v => (v ? 'HOOK IN KEY' : 'HOOK (OLD)')
};
const tnSide = (x, k) => (x.sideNames ? x.sideNames[k] : TN_SIDE[x.kind](x.sides[k], x));
let TN = null;
/* v1.770 the fit/grown items' hook pats, built once per setup by tnHookfitBuild
   and stashed here by item id: the dealt written pat (base), its FIT GENTLE
   version, and the grown line/arp grown from the groove's bassline. tnApply
   swaps the lead pat between the stash entries live; tnResetAB clears the
   stash, so a fit/grown pat can never leak into the app. */
const TN_HF = {};
/* grown events ([step, chord note, length, flags, scale-step offset], the
   grownEv shape) -> a lead pattern, the same conversion GEN.lead applies
   to a grown card's hookEv (24-generators.js) */
function tnGrownPat(ev) {
  if (!ev || !ev.length) return null;
  const out = Array(64).fill(null);
  ev.forEach(([s, c, len, fl, sd]) => {
    if (s < 0 || s >= 64) return;
    const e = { c, len: len || 1 };
    if (sd) e.sd = sd;
    if (fl && fl.includes('a')) e.acc = 1;
    if (fl && fl.includes('s')) e.slide = 1;
    out[s] = e;
  });
  return out.some(Boolean) ? out : null;
}
/* build the fit/grown pats for one item on its just-dealt groove. The grown
   lines use a seeded r (rng of the item's own seed), so the same line is
   grown every open; FIT runs fitToBassPat(amount 1, GENTLE) on the written
   base or on the grown line, exactly as the FIT button would. */
function tnHookfitBuild(x) {
  const base = hookPat64(S.players.lead.pat),
    hf = { base };
  if (x.kind === 'fit') hf.fit = fitToBassPat(base, 1) || base;
  if (x.kind === 'grown' || x.kind === 'grownfit') {
    hf.line = tnGrownPat(grownEv(rng(x.seed * 31 + 7), 0)) || base;
    if (x.kind === 'grown') hf.arp = tnGrownPat(grownEv(rng(x.seed * 31 + 8), 1)) || hf.line;
    if (x.kind === 'grownfit') hf.fit = fitToBassPat(hf.line, 1) || hf.line;
  }
  TN_HF[x.id] = hf;
}
/* every A/B flag back to the shipped behaviour; an item sets only its own flag.
   Called on every setup and on leaving the sheet (revClosed), so a flag can never
   leak into the app: the app always plays the current, rated-or-unrated build. */
/* the session's dealSeen, stashed by the first tnSetup of a visit and put back by
   tnResetAB (revClosed calls it on leaving): dealSeen is session scratch that the groove
   snapshot does NOT carry, so clearing it in tnSetup would otherwise leak out of the
   sheet and reset the dealer's anti-repeat memory for the rest of the session. */
let TN_SEEN = null;
/* v1.808 the LIGHT A/B: forces the LIGHT engine for the item, at the shipped rate ('new'), the phone's own
   rate ('old', light-36k) or 36 kHz ('old36', light-32k's OLD side); SETTINGS are not touched */
function tnLight(side) {
  if (LIGHT_AB === side) return;
  LIGHT_AB = side;
  if (ctx) resetAudio(true, true);
}
function tnResetAB() {
  LVL_OFF = false;
  BCLOSE_OFF = false;
  STAY_OFF = false;
  RESHAPE_OFF = false;
  PEDAL_OFF = false;
  BREATH_OFF = false;
  BASSPROG_OLD = false;
  WGATE_OFF = false;
  CF2_OLD = false;
  DRUMW_OFF = false;
  CB_BODY_OLD = false;
  /* the cabasa kit may have been rendered with the old thin shaker while the
     cabasa-b item's B side was up: drop it, so the app never keeps that voice */
  for (const k in PKITS) if (k.startsWith('cabasa|')) delete PKITS[k];
  ARP_OLD = false;
  XFORM_OFF = false;
  STR_OLD = false;
  PERCW_OFF = false;
  STRW_OFF = false;
  REST_OFF = false;
  PTHIN_OFF = false;
  GTRW_OFF = false;
  STR_PAD_OFF = false;
  APPR_RATE_OLD = false;
  STYLEDEAL_OFF = false;
  APPR_OFF = false;
  SHADOW_OLD = false;
  HOLD_OLD = false; /* v1.797: the shipped default is the held-note rescue */
  tnLight(null);
  PERF_OLD = false; /* v1.807: the shipped default is the performance layer */
  TURN_OLD = false; /* v1.807: the shipped default is the seam fix */
  STR8_OLD = false; /* v1.822: the shipped default is the written second half for string lines */
  SIB_OLD = false; /* ARRANGER: the shipped default is sibling repeats */
  ARTIC_OLD = false; /* ARRANGER: the shipped default is the band articulation marks */
  SUBCH_OLD = false; /* ARRANGER: the shipped default is the final-hook substitute chord */
  PEDAL_OLD = false; /* FAULT HUNT: the shipped default is the pedal-vs-pedal rule */
  SEAM_OLD = false; /* FAULT HUNT: the shipped default is the seam ring cut */
  COLOUR_OLD = false; /* CLAUDE NOTE-FAULTS #1: the shipped default is scale-true chord colours */
  KPASS_OLD = false; /* CLAUDE NOTE-FAULTS #2: the shipped default is no keys-only passing chord */
  FEEL_OLD = false; /* v1.860 BAND FEEL: the shipped default is the looser band */
  HOOKFIX_OLD = false; /* v1.862 HOOK IN KEY: the shipped default keeps the hook in key */
  KEYS_GATE_OLD = false; /* BATCH 4: the shipped default is the varied keys gate */
  GTR_REG_OLD = false; /* BATCH 4: the shipped default is the lower chank band */
  GTR_RING_OLD = false; /* BATCH 4: the shipped default is the ringing RING family */
  BASSCHK_OLD = false; /* 2026-12-15 flip: the shipped default is FREE bass approaches; the flag restores the v1.843–v1.855 chord check */
  STRGLIDE_OLD = false; /* wrongness-fixes: the shipped default is the strings snap */
  if (typeof miCfg === 'function') miCfg(); /* re-post the strings-snap state with the reset */
  FILLACC_OLD = false;
  PROG_TASTE = null;
  PROG_OLD = false;
  PROGFIT_OFF = false;
  VOICE_TASTE = null;
  BASS_OLD3 = false;
  SOLENS_OLD = false;
  for (const k in TN_HF) delete TN_HF[k]; /* fit/grown pats are TODAY-only: never leak into the app */
  if (TN_SEEN) {
    S.dealSeen = TN_SEEN;
    TN_SEEN = null;
  }
}
/* one dealt groove per item per session, kept: the dealer reads incumbent groove
   state in more places than any reset list can enumerate (measured: even a full
   clone/restore of S still dealt one item differently — a close call deep in
   dealFit flips on state outside S), so the first setup of an item deals it once
   and every later setup in the session puts that exact groove back from the
   snapshot. Deal-time-flag kinds (wgate/ffloor/arp) cache per side,
   lines items per stepped line; levels items are not cached (their song build
   must re-run per side) and rely on the canonicalisation below. */
const TN_CACHE = {};
/* v1.858 STABLE TODAY GROOVES (Wim: "start there" — stop chasing gremlins): TN_CACHE used to live for one
   session only, so the same item could deal a different groove every time the app opened (the dealer reads
   state outside S) and a rating could compare grooves the item was never built for. The cache is now kept in
   localStorage too (dd_today_snap), keyed by the item's id, seed, pack and kind plus the side/line key, so an
   item plays the same groove on every visit until its definition changes. Oldest entries go first when the
   phone's storage is full. tnSnapClear() forgets them all. */
const TN_STORE = 'dd_today_snap';
const tnSnapKey = (x, k) => k + '#' + [x.seed, x.pack, x.kind].join('/');
function tnSnapGet(x, k) {
  if (TN_CACHE[k]) return TN_CACHE[k];
  try {
    const L = JSON.parse(localStorage.getItem(TN_STORE) || '{}'),
      e = L[tnSnapKey(x, k)];
    if (e && e.s) {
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
  L[tnSnapKey(x, k)] = { s, t: Date.now() };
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
/* pin the groove's bass to a lines group's card k, through the same spec the dealer writes */
function tdPin(x, k) {
  const [st, li] = x.cards[k],
    P = S.players.bass,
    kn = { busy: 0.5, push: 0, walk: 0, len: st === 'bounce' ? 0.7 : 1, oct: 0 };
  P.spec = { style: st, line: li, kn };
  S.kn = S.kn || {};
  S.kn.bass = { ...kn };
  S.bassStyle = st;
  P.kept = false;
  dropCache('bass');
  regen('bass');
}
/* step to another rewritten card of a lines group, same side, without dropping the groove */
function tdLine(x, k) {
  TN.lineIx = k;
  if (S.playing && REV.playing === x.id && TN.cur && TN.cur.id === x.id) tnPlay(x, TN.side);
  else if (TN.cur && TN.cur.id === x.id) tnApply(x, TN.side);
}
/* deal the item's groove and capture what the sides switch between */
/* v1.813 FAIR DEAL-TIME A/Bs (Wim: a rating must compare one change, not two grooves).
   The deal-time kinds below re-dealt the whole groove per side, and the flag bends the
   seeded stream, so side B differed in far more than the flag (other cards, sounds and
   notes). Now side B is side A's groove with ONLY the judged part(s) taken from B's own
   deal: what changes is exactly what the flag changes in that part. */
function tnDealFlags(x, sd) {
  if (x.kind === 'wgate') WGATE_OFF = !x.sides[sd];
  if (x.kind === 'ffloor') DRUMW_OFF = !x.sides[sd];
  if (x.kind === 'arp') ARP_OLD = !x.sides[sd];
  if (x.kind === 'str' || x.kind === 'strdeal') STR_OLD = !x.sides[sd];
  if (x.kind === 'percw') PERCW_OFF = !x.sides[sd];
  if (x.kind === 'bclose') BCLOSE_OFF = !x.sides[sd];
  if (x.kind === 'strw') STRW_OFF = !x.sides[sd];
  if (x.kind === 'crest') REST_OFF = !x.sides[sd];
  if (x.kind === 'breathe') BREATH_OFF = !x.sides[sd];
  if (x.kind === 'cperc') PTHIN_OFF = !x.sides[sd];
  if (x.kind === 'cworlds') {
    WGATE_OFF = !x.sides[sd];
    GTRW_OFF = !x.sides[sd];
  }
  if (x.kind === 'styledeal') STYLEDEAL_OFF = !x.sides[sd];
  if (x.kind === 'shadow') SHADOW_OLD = !x.sides[sd]; /* GEN.lead reads it during the deal: materialise or not */
  if (x.kind === 'progdeal') PROG_OLD = !x.sides[sd];
  if (x.kind === 'progfit') PROGFIT_OFF = !x.sides[sd];
  if (x.kind === 'colour') COLOUR_OLD = !x.sides[sd];
}
const TN_TRANS = {
    wgate: ['bass'],
    bclose: ['bass'],
    ffloor: ['drums'],
    str: ['hstr'],
    strdeal: ['hstr'],
    strw: ['hstr'],
    percw: ['perc'],
    cperc: ['perc'],
    cworlds: ['bass', 'chank'],
    shadow: ['lead'],
    crest: ['lead'],
    breathe: ['lead'],
    styledeal: ['key'],
    progdeal: ['prog'],
    progfit: ['prog'],
    colour: ['keys', 'chank']
  },
  TN_PART_KEYS = {
    bass: ['bassStyle', 'bassTone', 'bassMode', 'bassV', 'slotBass'],
    drums: ['kit', 'drummer', 'feel'],
    perc: ['percSnd'],
    hstr: ['strSnd', 'strV', 'strDbl', 'hsOct'],
    chank: ['gtrSnd', 'gtrDbl', 'wah'],
    keys: ['keysSound', 'keysTop', 'keysLift', 'parallel', 'passing', 'slotBass'],
    lead: ['hookKind', 'hookTone', 'hookEvery', 'leadDbl', 'hookAns', 'hookTop', 'hookOne', 'hookDbl'],
    key: ['key', 'scale'],
    /* v1.828 the progression A/B: only the chords move between the sides */
    prog: ['slots', 'chordRate', 'slotBass']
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
function tnSetup(x) {
  tnResetAB();
  /* v1.828: every item dealt before PROGRESSION STEERING keeps the groove it was rated on — the
     steered dealer draws differently from the seeded stream, so only progdeal items deal with it */
  PROG_OLD = x.kind !== 'progdeal' && x.kind !== 'progfit';
  /* v1.848: likewise only progfit items deal chords with the progression-fit score */
  PROGFIT_OFF = x.kind !== 'progfit';
  /* the deal must be the same every open (Wim caught an item changing between opens).
     Four things made the same seed deal a different groove the second time, all canonicalised
     here: dealFit reads S.dealSeen (grows with every deal in the session); fitScore's band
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
  /* deal-time A/Bs: the flag must be set before the deal reads it */
  tnDealFlags(x, TN && TN.side ? TN.side : 0);
  if (x.kind === 'pend') {
    /* v1.821: the phrase-end merge is deleted, so both sides play the shipped stack;
       the item's ANSWER chip state still goes in before the deal reads it */
    S.hookAns = !!x.chip;
  }
  if (x.kind === 'hold')
    /* v1.797 FAULT-CHECK F2: playback-time A/B — the side's flag only has to be
       right while the groove plays (PLAY.lead reads HOLD_OLD per note) */
    HOLD_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'perf')
    /* v1.807 PERFORMANCE LAYER: playback-time A/B — perfNote and hookFx read
       PERF_OLD per note / per sound application */
    PERF_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'turn')
    /* v1.807 TURN SEAM FIX: playback-time A/B — PLAY.lead reads TURN_OLD per note */
    TURN_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'pedalguard')
    /* FAULT HUNT 2026-12-15: playback-time A/B — hsNote reads PEDAL_OLD per note.
       SEAM_OLD is pinned on for this item: one variable per item (the seam cut
       has its own item, and it would shorten the very pedals being judged) */
    (PEDAL_OLD = !x.sides[TN && TN.side ? TN.side : 0]), (SEAM_OLD = true);
  if (x.kind === 'seamcut')
    /* FAULT HUNT 2026-12-15: playback-time A/B — playStr reads SEAM_OLD per note.
       PEDAL_OLD is pinned on for this item: with the pedal rule live it drops
       the incoming seam note itself, so the ring could never form on either
       side and there would be nothing to judge */
    (SEAM_OLD = !x.sides[TN && TN.side ? TN.side : 0]), (PEDAL_OLD = true);
  if (x.kind === 'kpass')
    /* CLAUDE NOTE-FAULTS #2: playback-time A/B — setCi reads KPASS_OLD per
       step; the item forces S.passing after the deal (below), so the only
       difference between the sides is whether the keys alone slide into the
       passing chord. Wim has not ruled on this one: the ear decides. */
    KPASS_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'hookfix')
    /* v1.862 HOOK IN KEY: playback-time A/B — hookPitchOf reads HOOKFIX_OLD per note */
    HOOKFIX_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'feel')
    /* v1.860 BAND FEEL: playback-time A/B — the step reads FEEL_OLD for every note's timing and loudness */
    FEEL_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* v1.827 the v1.825 stay / reshape / pedal behaviours: playback-time A/Bs, the flag is read per note */
  if (x.kind === 'stay') STAY_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'reshape') RESHAPE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'pedal') PEDAL_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'str8')
    /* v1.822 LOOP 8 STRINGS: playback-time A/B — phrase8Pat reads STR8_OLD per bar (its cache keys on the flag) */
    STR8_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* ARRANGER BATCH: playback-time A/Bs — arrPat / setCi read the flags per note */
  if (x.kind === 'siblings') SIB_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'artic') ARTIC_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'subchord') SUBCH_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* BATCH 4 (chord sound shape): playback/generation-time A/Bs — the flags are read per
     note (register) or at pattern generation (gate, ring), so they are set before the
     deal here and switched in tnApply (per note, or by re-running GEN via regen) */
  if (x.kind === 'kgate') KEYS_GATE_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'greg') GTR_REG_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'gring') GTR_RING_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  /* wrongness-fixes: playback-time A/Bs — the flags are read per note at play time
     (bassPitchAt / the worklet cfg), so they are set before the deal here and
     switched live in tnApply. basschk's polarity flipped at its 2026-12-15
     retirement: the item's CHECKED side (sides[0] = true) is now the flag's ON. */
  if (x.kind === 'basschk') BASSCHK_OLD = !!x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'strsnap') STRGLIDE_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'lines') APPR_OFF = true; /* the written line is judged here; generated approaches stay off */
  const cacheKey =
    x.id +
    '|' +
    ([
      'wgate',
      'ffloor',
      'arp',
      'str',
      'strdeal',
      'percw',
      'bclose',
      'strw',
      'shadow',
      'crest',
      'breathe',
      'cperc',
      'cworlds',
      'styledeal',
      'progdeal',
      'progfit',
      'colour'
    ].includes(x.kind)
      ? TN && TN.side
        ? TN.side
        : 0
      : '') +
    (x.kind === 'lines' ? '|' + (TN && TN.lineIx ? TN.lineIx : 0) : '');
  const cached =
    x.kind !== 'levels' &&
    x.kind !== 'fills21' &&
    x.kind !== 'siblings' &&
    x.kind !== 'artic' &&
    x.kind !== 'subchord' &&
    tnSnapGet(x, cacheKey);
  if (cached) {
    /* this item was already dealt this session: put that exact groove back */
    grooveApply({ s: cached, name: '' });
  } else {
    const _tips = [bandTip, sgtHint, theoryBite];
    bandTip = sgtHint = theoryBite = () => '';
    try {
      revDeal(x.seed, PACK_BY[x.pack]);
      /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
      for (let k = 1; k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
        revDeal(x.seed + k * 999, PACK_BY[x.pack]);
      /* a dealt string part can be just as sparse; the solens question needs strings to judge */
      if (x.kind === 'str8')
        for (let k = 1; k < 12 && (S.players.hstr.pat || []).filter(e => e && e.t === 'line').length < 4; k++)
          revDeal(x.seed + (k + 7) * 999, PACK_BY[x.pack]);
      if (x.kind === 'solens')
        for (let k = 1; k < 6 && (S.players.hstr.pat || []).filter(Boolean).length < 4; k++)
          revDeal(x.seed + (k + 5) * 999, PACK_BY[x.pack]);
      /* v1.770: the fit/grownfit questions need a hook FIT GENTLE actually touches.
         The spec's seeds do not deal one: 4220's hook is a SHADOW LINE (no written
         notes for FIT to move, fitToBassPat returns null) and 4223's grown line is
         rub-free by construction, so both items' sides would be byte-identical —
         the same re-deal remedy as the sparse-hook loop above, bounded, checking
         the exact pats tnHookfitBuild will build on the final groove. Measured:
         fit-gentle-2 lands at k=1 (FRENCH STAIRS), fit-grown at k=4. */
      if (x.kind === 'fit' || x.kind === 'grownfit')
        for (let k = 1; k < 10; k++) {
          const b0 = hookPat64(S.players.lead.pat);
          let touched = false;
          if (x.kind === 'fit') {
            const f0 = fitToBassPat(b0, 1);
            touched = !!f0 && JSON.stringify(f0) !== JSON.stringify(b0);
          } else {
            const l0 = tnGrownPat(grownEv(rng(x.seed * 31 + 7), 0)),
              f0 = l0 && fitToBassPat(l0, 1);
            touched = !!f0 && JSON.stringify(f0) !== JSON.stringify(l0);
          }
          if (touched) break;
          revDeal(x.seed + k * 999, PACK_BY[x.pack]);
        }
      /* v1.778: a voice item's RICH side hands the voicing back to the dealt keys card —
         if that card's own colour is triad, both sides sound plain and the question is a
         dud. The corpus-fix keys pick made seed 4113 deal a triad card; re-deal (the
         sparse-hook remedy, bounded) until the card carries a real colour. */
      if (x.kind === 'voice')
        for (let k = 1; k < 6 && ((S.players.keys.spec || {}).col || 'nine') === 'triad'; k++)
          revDeal(x.seed + k * 999, PACK_BY[x.pack]);
      /* v1.848 PROGRESSIONS THAT FIT: after the bass the chord deal offers two cards that KEEP the bass's chords and
         two NEW progressions. The question is the new progression the dealer puts first — ranked the old way
         (PROGFIT_OFF) or against the bassline already on the groove. Seeded like revDeal, so a side deals the same
         every open; only the progression is taken into side B (TN_TRANS.progfit). */
      if (x.kind === 'progfit') {
        const r0 = Math.random;
        let s = 77 + (x.seed % 100000) * 104729;
        Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
        try {
          if (x.ownBass) {
            /* the item's bass is a line written like yours, AUTO ⚓ on, over the home chord */
            const BP = S.players.bass;
            BP.spec = { ...(BP.spec || {}), own: x.ownBass, ownN: 'TODAY LINE', ownAuto: 1 };
            delete BP.spec.line;
            S.walk.cur.bass = { p: 'bass', title: 'TODAY LINE', sub: 'yours', rs: -1 };
            dropCache('bass');
            regen('bass');
          }
          S.walk.step = WALK.indexOf('keys');
          S.dealSeen = {};
          const c = dealFit('keys').find(q => !q.keepChords && !q.mem && !q.mine && q.f && Array.isArray(q.f.chords));
          if (c) applyCard(c);
        } finally {
          Math.random = r0;
          S.walk.step = WALK.length - 1;
        }
      }
    } finally {
      [bandTip, sgtHint, theoryBite] = _tips;
    }
    if (x.kind === 'arp' || x.kind === 'seamcut') {
      /* the question is the arp itself: the dealt hook becomes the algorithmic arp with every
         arp knob cleared, so what plays is pure defaults — the world's recipe on one side,
         the pre-rebuild climb (ARP_OLD) on the other. seamcut reuses this exact deal
         (the arp-paris groove of ear-proof pair 2) but A/Bs SEAM_OLD, never ARP_OLD:
         tnDealFlags only fires its arp line for kind 'arp'. */
      S.hookKind = 'arp';
      const LP = S.players.lead;
      LP.spec = { ...(LP.spec || {}), kind: 'arp' };
      delete LP.spec.mask;
      if (S.kn && S.kn.lead) for (const k of ARP_KEYS.concat(['arpShape', 'arpRate', 'arpRange'])) delete S.kn.lead[k];
      regen('lead');
    }
    if (x.kind === 'cabasa') {
      /* the judged pattern is a bell-main perc pattern under the cabasa sound, so the
         only thing the sides change is which voice its hits play (sequencer perc) */
      S.percSnd = 'cabasa';
      const P = S.players.perc;
      P.spec = { pv: 8, main: 'bell' };
      P.dens = 0.75;
      dropCache('perc');
      regen('perc');
    }
    if (x.kind === 'str') {
      /* pin the item's conversational style on this groove: the side (STR_OLD) is the only difference */
      const P = S.players.hstr;
      P.spec = { style: x.strStyle };
      P.mor = null;
      dropCache('hstr');
      regen('hstr');
    }
    if (x.kind === 'shadow') {
      /* the judged hook IS the item's bass shadow: force that hook card on the dealt
         groove — with SHADOW_OLD set above, GEN.lead either materialises it into a
         pattern (ONE PATH) or leaves the riff the old live derivation plays from */
      const hi = HOOK_LIB.findIndex(h => h.shadow === x.shk && !h.del && !h.own);
      if (hi >= 0) {
        const H = HOOK_LIB[hi];
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: (SOUNDS.lead.find(s2 => !WARM_SND.includes(s2[0])) || SOUNDS.lead[0])[0],
          f: { kind: 'riff', hook: hi, hookN: H.n, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'hold') {
      /* v1.797 FAULT-CHECK F2: the judged thing is one written hold — GOSPEL PUSH's
         last note of bar 1 rings into bar 2's chord. Pin that card on the dealt
         groove (the shadow kind's applyCard route); the side's HOLD_OLD, set in
         tnPrepAB, is the only difference between the sides. */
      const hi = HOOK_LIB.findIndex(h => h.n === 'GOSPEL PUSH' && !h.del);
      if (hi >= 0) {
        const H = HOOK_LIB[hi];
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: (SOUNDS.lead.find(s2 => !WARM_SND.includes(s2[0])) || SOUNDS.lead[0])[0],
          f: { kind: 'riff', hook: hi, hookN: H.n, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'stay' && x.hookN) {
      /* v1.827: riff cards are rarely dealt, so the stay item pins one (the hold kind's route);
         the card carries stay: 1 as a dealt one would, STAY_OFF is the only difference */
      const hi = HOOK_LIB.findIndex(h => h.n === x.hookN && !h.del);
      if (hi >= 0) {
        const H = HOOK_LIB[hi];
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: x.snd || (H.snd || [])[0] || SOUNDS.lead[0][0],
          f: { kind: 'riff', hook: hi, hookN: H.n, stay: 1, reshape: 0, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'hooktrue' && x.hookN) {
      /* wrongness-fixes: the judged thing is the stay-arch deal itself (same seed) —
         ARCH MOTIF pinned exactly as the stay kind pins it (stay: 1, so the dealer
         scores the hook in the home key via hookPitchOf). Without this pin the
         item silently dealt a seeded hook and exhibited nothing. The item is
         retired (decided 2026-12-15); the pin stays so its deal still sets up. */
      const hi = HOOK_LIB.findIndex(h => h.n === x.hookN && !h.del);
      if (hi >= 0) {
        const H = HOOK_LIB[hi];
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: x.snd || (H.snd || [])[0] || SOUNDS.lead[0][0],
          f: { kind: 'riff', hook: hi, hookN: H.n, stay: 1, reshape: 0, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'perf' || x.kind === 'turn') {
      /* v1.807: the judged thing is one written line (VOCAL HOOK) on the item's
         sound, over the dealt groove — the bench A/B's exact shape. The side's
         flag (PERF_OLD / TURN_OLD, set in tnPrepAB) is the only difference. */
      const H = HOOK_LIB[x.hookIdx];
      if (H) {
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: x.snd,
          f: { kind: 'riff', hook: x.hookIdx, hookN: H.n, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'turn') {
      /* v1.807 TURN SEAM: the transplant only happens on the bench's exhibit
         bed — C aeolian's canonical i-VI-III-VII, drums + bass + the hook, no
         keys (a dealt groove's own progression can dodge the turn entirely;
         seed 4705's deal produced NO difference between the sides). Pin the
         bed, keep the item's dealt drums and bass. */
      S.key = 0;
      S.scale = 'aeolian';
      applyScale();
      S.slots = [0, 8, 3, 10].map(o => {
        const i = CH.findIndex(c => c.off === o);
        return i < 0 ? 0 : i;
      });
      revKeepOnly(['drums', 'bass', 'lead']);
    }
    if (x.kind === 'styledeal') {
      /* the judged thing is the key and scale the style card deals. The deal is seeded from
         the item (the same LCG shape revDeal uses), so the ON side deals the same key and
         scale every open; the OFF side is the old start: A minor, left alone by the card.
         Patterns are scale-relative and the planner reads key/scale live (the KEY row's own
         mechanism), so setting them after the deal re-voices this groove honestly. */
      let sd = 1000 + (x.seed % 100000) * 7919;
      const lcg = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
      if (!STYLEDEAL_OFF) styleDealApply(x.world, lcg);
      else {
        S.key = 9;
        S.scale = 'aeolian';
        try {
          applyScale();
        } catch (e) {
          quiet(e);
        }
      }
    }
    if (x.kind === 'pend') {
      /* the judged thing is the hook's phrase ending, so the item's conditions are
         pinned on the dealt groove and the hook is rebuilt the way the ANSWER toggle
         rebuilds it (dropCache + regenKeep), under the side's PEND_OLD. The deal
         overwrites S.hookAns with the dealt groove's own state, so the chip is
         pinned after the deal — a pre-deal set alone never survives. Two items
         also hunt for the groove their question needs: the bar-8 answer only
         exists on phrase8Pat's >=0.55 seed branch, and the space question needs
         a restBar that really emptied its bar (a motif hook ignores restBar)
         plus a bar 6 the old stack really thins or wipes. */
      const pin = () => {
        S.hookAns = !!x.chip;
        if (x.vary != null) {
          S.kn = S.kn || {};
          S.kn.lead = { ...(S.kn.lead || {}), vary: x.vary };
        }
        const LQ = S.players.lead;
        if (x.restBar != null && LQ.spec) LQ.spec = { ...LQ.spec, restBar: x.restBar };
        dropCache('lead');
        regenKeep('lead');
      };
      const fits = () => {
        const LQ = S.players.lead;
        return (
          !x.need ||
          (LQ.spec &&
            (x.need === 'line'
              ? LQ.spec.hook != null || LQ.spec.hookEv
              : LQ.spec.hook != null && (x.need !== 'long' || (LQ.pat || []).length >= 64)))
        );
      };
      for (let k = 1; k < 6 && !fits(); k++) revDeal(x.seed + k * 999, PACK_BY[x.pack]);
      pin();
      /* v1.821: the pend seed hunts (fits8 / spaceFits) are deleted with the phrase-end
         merge — they hunted for seeds where the merged side differed from the shipped
         stack, and with the merge gone no seed can differ. The retired pend items keep
         their authored seeds. (lastVal above went with them; it had no other caller.) */
    }
    if (x.kind === 'xform' || x.kind === 'pedalguard')
      /* a flourish needs a ✨ FLOURISH run card: force runs on the judged parts, rests off,
         so the vocabulary is actually heard inside the preview loop. pedalguard reuses
         this exact deal (the xform-hook groove of ear-proof pair 1) but A/Bs PEDAL_OLD,
         never XFORM_OFF: tnDealFlags only fires its xform line for kind 'xform'. */
      ['lead', 'hstr', 'bass', 'chank'].forEach(q => {
        const on = x.xf === 'band' ? q !== 'lead' : q === 'lead';
        S.players[q].spec = { ...(S.players[q].spec || {}), runs: on ? 1 : -1 };
      });
    if (x.kind === 'kpass')
      /* the passing chord only exists when the groove deals one (~30% of stab
         keys cards), so the item forces the true passing kind on its dealt
         groove: both sides carry it, KPASS_OLD alone decides whether the keys
         play it. Playback-only state (setCi reads S.passing per step), set
         after the deal so the deal itself is the item's canonical one. */
      S.passing = 'b';
    if (x.kind === 'lines') {
      /* the judged part IS the bass: pin the group's card, drums + bass only.
         A polite item (italo-bite) judges against the pre-bite line instead of the
         pre-v1.754 string: swap it into TN3_OLD for this item's style, so the
         BASS_OLD3 side builds it through the same path. */
      if (x.polite) TN3_OLD[x.cards[0][0]] = TN3_POLITE[x.cards[0][0]];
      tdPin(x, TN && TN.lineIx ? TN.lineIx : 0);
      revKeepOnly(['drums', 'bass']);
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
      tnDealFlags(x, sd);
    }
    if (A) grooveApply({ s: tnMerge(A, B, TN_TRANS[x.kind]), name: '' });
  }
  S.mode = 'walk';
  S.loop8 = x.kind === 'str8';
  S.follow = {};
  if (x.follow) S.follow = { lead: x.follow }; /* cf2-follow-off: the item's groove runs FOLLOW OFF */
  S.revOrder = null;
  S.packMoves = true;
  if (x.kind !== 'lines') PL.forEach(q => (S.players[q].mute = false));
  if (
    !cached &&
    x.kind !== 'levels' &&
    x.kind !== 'fills21' &&
    x.kind !== 'siblings' &&
    x.kind !== 'artic' &&
    x.kind !== 'subchord'
  ) {
    try {
      tnSnapPut(x, cacheKey, snapshot());
    } catch (e) {
      quiet(e);
    }
  }
  /* v1.770: the fit/grown pats are built on the full dealt groove (FIT reads the
     other parts' sounding notes, GROWN grows from this bassline), before the
     bed below mutes everything but drums+bass+hook */
  if (x.kind === 'fit' || x.kind === 'grown' || x.kind === 'grownfit') tnHookfitBuild(x);
  if (x.kind === 'bclose') revKeepOnly(['drums', 'bass', 'keys']); /* the judged part: bass over drums and chords */
  /* v1.827: the hook against the chords it stays over / reshapes to / follows; the pedal bass against the chords */
  if (x.kind === 'stay' || x.kind === 'reshape' || x.kind === 'breathe') revKeepOnly(['drums', 'bass', 'keys', 'lead']);
  if (x.kind === 'pedal') revKeepOnly(['drums', 'bass', 'keys']);
  if (x.kind === 'percw') revKeepOnly(['drums', 'perc']); /* the judged part isolated: percussion over drums only */
  if (x.kind === 'strw')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'str8')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over drums and bass */
  /* BATCH 4: the judged part forward on a minimal bed */
  if (x.kind === 'kgate') revKeepOnly(['drums', 'bass', 'keys']); /* the keys gate against drums and bass */
  if (x.kind === 'greg' || x.kind === 'gring')
    revKeepOnly(['drums', 'bass', 'chank']); /* the chank forward over drums and bass */
  if (x.kind === 'solens')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'cperc') revKeepOnly(['drums', 'perc']); /* the judged part isolated: percussion over drums only */
  if (x.kind === 'cworlds')
    revKeepOnly(['drums', 'bass', 'chank']); /* the judged parts forward: bass and chank over drums */
  if (x.kind === 'cstr')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'cappr') revKeepOnly(['drums', 'bass']); /* the judged part isolated: bass walks over drums only */
  /* wrongness-fixes: the judged part forward on the bed it was hunted on */
  if (x.kind === 'basschk') revKeepOnly(['drums', 'bass', 'keys']); /* the bass approaches against drums and chords */
  if (x.kind === 'strsnap') revKeepOnly(['drums', 'bass', 'hstr']); /* the strings line over a drums+bass bed */
  if (x.kind === 'hooktrue')
    revKeepOnly(['drums', 'bass', 'keys', 'lead']); /* the hook against the chords it was scored over */
  if (x.kind === 'fit' || x.kind === 'grown' || x.kind === 'grownfit')
    revKeepOnly(['drums', 'bass', 'lead']); /* the hook judged against its bass: drums + bass + hook only */
  if (x.bed) revKeepOnly(x.bed); /* an item may name its own isolated bed (the cf2 re-asks, cabasa-b) */
  const cur = { id: x.id, pos: 0, fromBar: 0 };
  if (x.kind === 'levels' || x.kind === 'fills21') {
    /* the level section plays in the song, on this item's dealt groove */
    LVL_OFF = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: lvlPlan reads it */
    if (x.kind === 'fills21')
      FILLACC_OLD = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: packPlan reads it */
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    const O = songOrder(),
      ix = O.map((k, i) => (BLOCKS[k] && BLOCKS[k].id === x.sec ? i : -1)).filter(i => i >= 0);
    cur.pos = ix.length ? ix[0] : 0;
    /* two bars of the previous section first, so the change is heard landing */
    if (cur.pos > 0) {
      cur.pos -= 1;
      cur.fromBar = 6;
    }
  }
  if (x.kind === 'siblings' || x.kind === 'artic' || x.kind === 'subchord') {
    /* ARRANGER BATCH: song items like levels — the transforms are playback-time, so
       the dealt groove is the item's own on both sides and the full band plays;
       only the judged flag follows the side (set in the flag block above) */
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    const O = songOrder(),
      sec = x.kind === 'artic' ? 'break' : 'hook',
      ix = O.map((k, i) => (BLOCKS[k] && BLOCKS[k].id === sec ? i : -1)).filter(i => i >= 0);
    if (x.kind === 'subchord') {
      cur.pos = ix.length ? ix[ix.length - 1] : 0; /* the final hook, from its second half */
      cur.fromBar = 4;
    } else if (x.kind === 'siblings') {
      cur.pos = ix.length > 1 ? ix[1] : ix[0] || 0; /* the second hook: the first repeat */
    } else if (ix.length) {
      /* the break, with two bars of the section before it first */
      cur.pos = ix[0];
      if (cur.pos > 0) {
        cur.pos -= 1;
        cur.fromBar = 6;
      }
    }
  }
  if (x.kind === 'brass') {
    /* the PATCH PREVIEW lesson (v1.755): a full groove buries the patch being judged — drums + bass +
       the judged part only, the patch forced, on the groove whose horn line Wim kept rejecting */
    revKeepOnly(['drums', 'bass', 'lead']);
    setSnd('lead', x.snd);
  }
  if (x.kind === 'shadow')
    revKeepOnly(['drums', 'bass', 'lead']); /* the shadow is judged against its bass: drums + bass + hook only */
  if (x.kind === 'pend')
    /* the ending lands against the bass root, so the bed is drums + bass + the hook itself */
    revKeepOnly(['drums', 'bass', 'lead']);
  if (x.kind === 'solens') {
    /* the solina pinned and the starting side's depth set before anything plays:
       strP() reads SOLENS_OLD when applySounds posts the ensemble depth */
    SOLENS_OLD = !x.sides[TN && TN.side ? TN.side : 0];
    setSnd('hstr', 'solina'); /* after the flag: its applySounds posts this side's depth */
  }
  TN.cur = cur;
}

function tnApply(x, side) {
  const cur = TN.cur;
  if (!cur || cur.id !== x.id) tnSetup(x);
  const v = x.sides[side];
  if (x.kind === 'light') tnLight(v ? 'new' : 'old');
  if (x.kind === 'light32') tnLight(v ? 'new' : 'old36');
  if (
    x.kind === 'wgate' ||
    x.kind === 'ffloor' ||
    x.kind === 'str' ||
    x.kind === 'strdeal' ||
    x.kind === 'percw' ||
    x.kind === 'bclose' ||
    x.kind === 'strw' ||
    x.kind === 'shadow' ||
    x.kind === 'crest' ||
    x.kind === 'breathe' ||
    x.kind === 'cperc' ||
    x.kind === 'cworlds' ||
    x.kind === 'styledeal' ||
    x.kind === 'progdeal' ||
    x.kind === 'colour'
  ) {
    /* a deal-time A/B: the side is a fresh deal of the same seed with the flag set */
    TN.side = side;
    tnSetup(x);
  } else if (x.kind === 'cstr') {
    /* the strings register and pad lengths are read live in playStr/strNotes, so the side switches on the playing groove */
    STR_PAD_OFF = !v;
  } else if (x.kind === 'cappr') {
    /* bassApproachTakes reads the rate flag live at every bar end, so the rate switches on the playing groove */
    APPR_RATE_OLD = !v;
  } else if (x.kind === 'cabasa') {
    /* renderPerc reads CB_BODY_OLD when the cabasa kit is built: drop the cached
       kit so the next hit renders the side's shaker bands */
    CB_BODY_OLD = !v;
    for (const k in PKITS) if (k.startsWith('cabasa|')) delete PKITS[k];
  } else if (x.kind === 'cf2live') {
    /* the gated fixes all read CF2_OLD live at playback; the pattern caches ignore
       flags, so drop them (the half-shift refit and the vamp fit are cached) */
    CF2_OLD = !v;
    dropCache('bass');
    dropCache('keys');
  } else if (x.kind === 'xform') {
    /* the transform pick reads the flag live at every phrase end, so the vocabulary switches on the playing groove */
    XFORM_OFF = !v;
  } else if (x.kind === 'prog') {
    /* slotRaw reads the flag live, so the progression switches on the playing groove.
       The slot numbers are the aeolian scale-built chords (i=0, iv=2, VII=5) both seeds deal. */
    PROG_TASTE = v === 'stay' ? [0, 0, 0, 0] : v === 'rot' ? [0, 2, 5, 0] : [0, 2, 0, 2];
  } else if (x.kind === 'voice') {
    /* chordColour reads the flag live: plain forces the triad colour, sus2 the sus2 colour,
       rich hands the voicing back to the groove's own keys card. The side name is 'plain'
       but the colour is 'triad' — chordColour/colourIntervals only know colour names, and
       an unknown colour falls through to the rich v voicing everywhere but keysChord. */
    VOICE_TASTE = v === 'rich' ? null : v === 'plain' ? 'triad' : v;
  } else if (x.kind === 'pend') {
    /* v1.821: the merge is deleted — both sides are the shipped stack. The rebuild
       stays (dropCache + regenKeep, the ANSWER toggle's own move) so the retired
       items still set up and play exactly as they did on their shipped side; a
       LOOP 8 item also needs the second pass switched on */
    if (x.loop8) S.loop8 = true;
    dropCache('lead');
    regenKeep('lead');
  } else if (x.kind === 'hold') {
    /* v1.797 FAULT-CHECK F2: PLAY.lead reads HOLD_OLD per note, so the side
       switches live on the playing groove — the patterns are identical on both
       sides, only the ringing tail's pitch at a chord boundary differs */
    HOLD_OLD = !v;
  } else if (x.kind === 'perf') {
    /* v1.807: perfNote reads PERF_OLD per note and hookFx per application, so
       the layer switches live; hookFx re-posts the chorus/plate state */
    PERF_OLD = !v;
    hookFx();
  } else if (x.kind === 'stay' || x.kind === 'reshape') {
    /* v1.827: followMode reads the flag per note; the lead cache is dropped so nothing pre-shaped survives */
    if (x.kind === 'stay') STAY_OFF = !v;
    else RESHAPE_OFF = !v;
    dropCache('lead');
  } else if (x.kind === 'pedal') {
    /* v1.827: bassPedalBar reads PEDAL_OFF per bar */
    PEDAL_OFF = !v;
    dropCache('bass');
  } else if (x.kind === 'pedalguard') {
    /* FAULT HUNT 2026-12-15: hsNote reads PEDAL_OLD per note, so the side
       switches live on the playing groove — the patterns are identical, only
       the strings pedal stacking differs. SEAM_OLD pinned on (see tnSetup) */
    PEDAL_OLD = !v;
    SEAM_OLD = true;
  } else if (x.kind === 'seamcut') {
    /* FAULT HUNT 2026-12-15: playStr reads SEAM_OLD per note, so the side
       switches live on the playing groove. PEDAL_OLD pinned on (see tnSetup) */
    SEAM_OLD = !v;
    PEDAL_OLD = true;
  } else if (x.kind === 'kpass') {
    /* CLAUDE NOTE-FAULTS #2: setCi reads KPASS_OLD per step, so the side
       switches live on the playing groove — the patterns are identical, only
       the keys' last-beat chord differs (theirs alone, or the band's) */
    KPASS_OLD = !v;
  } else if (x.kind === 'hookfix') {
    HOOKFIX_OLD = !v;
  } else if (x.kind === 'feel') {
    /* v1.860 BAND FEEL: read per step, so the side switches live on the playing groove */
    FEEL_OLD = !v;
  } else if (x.kind === 'siblings' || x.kind === 'artic' || x.kind === 'subchord') {
    /* ARRANGER BATCH: arrPat / setCi read the flags per note, so the side
       switches live on the playing song */
    if (x.kind === 'siblings') SIB_OLD = !v;
    else if (x.kind === 'artic') ARTIC_OLD = !v;
    else SUBCH_OLD = !v;
  } else if (x.kind === 'turn') {
    /* v1.807: PLAY.lead reads TURN_OLD per note — the side switches live */
    TURN_OLD = !v;
  } else if (x.kind === 'str8') {
    /* v1.822: phrase8Pat reads STR8_OLD per bar, so the side switches live on the playing groove */
    STR8_OLD = !v;
  } else if (x.kind === 'kgate') {
    /* BATCH 4 (3a): GEN.keys reads KEYS_GATE_OLD at generation; regen re-runs GEN on the
       same seed + player seed, so the same dealt rhythm comes back with the side's gates */
    KEYS_GATE_OLD = !v;
    regen('keys');
  } else if (x.kind === 'greg') {
    /* BATCH 4 (3b): gtrFrag reads GTR_REG_OLD per stroke, so the band switches live */
    GTR_REG_OLD = !v;
  } else if (x.kind === 'gring') {
    /* BATCH 4 (3c): GEN.chank reads GTR_RING_OLD at generation; regen re-runs GEN on the
       same seed + player seed, so the same dealt card re-marks (or unmarks) its rings */
    GTR_RING_OLD = !v;
    regen('chank');
  } else if (x.kind === 'basschk') {
    /* 2026-12-15 flip: bassPitchAt reads BASSCHK_OLD per note at play time, and the
       flag now restores the CHECK (the v1.843–v1.855 default) — so the item's
       CHECKED side (v = true) sets it, the FREE side clears it. The bass cache is
       dropped so no pre-checked roll/display state survives the switch */
    BASSCHK_OLD = !!v;
    dropCache('bass');
  } else if (x.kind === 'strsnap') {
    /* wrongness-fixes: miCfg posts hsSnap from STRGLIDE_OLD to the worklet, the way the
       solens side switch re-posts — the strings voice switches live */
    STRGLIDE_OLD = !v;
    if (typeof miCfg === 'function') miCfg();
  } else if (x.kind === 'solens') {
    /* strP() reads the flag when applySounds posts the ensemble depth, so the wash switches live
       on the playing groove (miCfg re-posts, the way the PATCH PREVIEW side switch did) */
    SOLENS_OLD = !v;
    if (typeof miCfg === 'function') miCfg();
  } else if (x.kind === 'lines') {
    /* BASS_OLD3 makes GEN.bass build the pinned card from its pre-batch string instead;
       re-pinning rebuilds the bass pattern from the side's string, live on the same bed.
       A sameLines item (dub-growl) plays the shipped line on both sides and switches
       only the bass sound (x.tones), so the sound is the whole judgement. */
    BASS_OLD3 = x.sameLines ? false : v === true;
    if (x.tones) S.bassTone = x.tones[side];
    tdPin(x, TN && TN.lineIx ? TN.lineIx : 0);
  } else if (x.kind === 'fit' || x.kind === 'grown' || x.kind === 'grownfit') {
    /* the side's hook pat was built at setup (tnHookfitBuild) and stashed in
       TN_HF: fit swaps written <-> FIT GENTLE, grown swaps written / grown
       line / grown arp, grownfit swaps grown raw <-> grown + FIT — all live
       on the same groove, like cf2live (dropCache so the new pat plays) */
    const hf = TN_HF[x.id];
    if (hf) {
      const pat =
        x.kind === 'fit'
          ? v
            ? hf.fit
            : hf.base
          : x.kind === 'grownfit'
            ? v
              ? hf.fit
              : hf.line
            : v === 'written'
              ? hf.base
              : v === 'arp'
                ? hf.arp
                : hf.line;
      if (pat) {
        S.players.lead.pat = pat.map(e => (e ? { ...e } : null));
        dropCache('lead');
      }
    }
  }
  dirty();
}
function tnPlay(x, side) {
  ensureAudio();
  TN.side = side;
  const live =
    S.playing &&
    REV.playing === x.id &&
    TN.cur &&
    TN.cur.id === x.id &&
    ![
      'levels',
      'wgate',
      'ffloor',
      'arp',
      'str',
      'strdeal',
      'percw',
      'bclose',
      'strw',
      'shadow',
      'fills21',
      'crest',
      'breathe',
      'cperc',
      'cworlds',
      'styledeal',
      'progdeal',
      'light',
      'light32'
    ].includes(x.kind);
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
    setTimeout(() => tnApply(x, side), 55);
    return;
  }
  REV.playing = x.id;
  revFadeStop(() => {
    tnSetup(x);
    tnApply(x, side);
    if (
      x.kind === 'levels' ||
      x.kind === 'fills21' ||
      x.kind === 'siblings' ||
      x.kind === 'artic' ||
      x.kind === 'subchord'
    ) {
      REV.starting = true;
      try {
        songJump(TN.cur.pos, { fromBar: TN.cur.fromBar });
        if (!S.playing) revStart();
      } finally {
        REV.starting = false;
      }
    } else revStart();
  });
}
/* v1.813 queue cleanup (Wim, 2026-12-14): an item with off ('retired' = decided or empty,
   'parked' = waiting on work) stays defined — its code, flag and ratings are untouched and
   the tests still reach it — but the sheet skips it: not shown, not counted, not copied.
   Retired: levels-peak-b (rated in chat 2026-12-13, barely different), pend-long / pend-space /
   pend-bar8 (both sides note-identical), pend-answer (Wim: "both sound good" — the shipped
   phrase-end stack stays, PEND_OLD keeps its TRUE default), arp-munich (both sides deal the
   same arp: the munich recipe is the old climb). Parked: grown-line-2, grown-arp-2,
   fit-grown (Wim: the grown hooks still have to be developed). */
const tdOn = x => !x.off;
/* v1.857 BATCHES OF 6 (Wim, 2026-12-15: the batches must be "clearly labeled as
   6 items per batch" — the sheet showed one long queue, and the set he was sent
   to hear was scattered through it). The sheet now walks the queue in batches
   of six: TD_SET1 (the listening programme's set 1, verified judgeable in-app)
   leads, every other active item follows in queue order. tdOrder() is that walk
   as TODAY indexes — item data, ids, sides and ratings are untouched, and TN.i
   stays a TODAY index; only the sheet's order, grouping and labels change. */
const TD_SET1 = ['cabasa-b', 'cf2-bass-ends-b', 'wgate-philly-b', 'ff-cosmic-b', 'italo-bite', 'dub-growl'];
const TD_BATCH = 6;
function tdOrder() {
  const on = TODAY.map((x, i) => (tdOn(x) ? i : -1)).filter(i => i >= 0),
    lead = TD_SET1.map(id => TODAY.findIndex(x => x.id === id)).filter(i => i >= 0 && tdOn(TODAY[i]));
  return lead.concat(on.filter(i => !lead.includes(i)));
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
      lineName =
        x.kind === 'lines' ? BASS_NAMES[x.cards[TN.lineIx || 0][0]] + ' ' + (x.cards[TN.lineIx || 0][1] + 1) : '',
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
    if (oi >= 0)
      b.append(
        el(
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
        )
      );
    b.append(
      el('p', 'revcov', pos + ' / ' + nOn + ' · ' + done + ' rated · TODAY · ' + x.g),
      el('p', 'tnq', x.q),
      el(
        'p',
        'revname',
        x.t + (lineName ? ' · ' + lineName : '') + (r.st && !tdBlind() ? ' · ' + '★'.repeat(r.st) : '')
      )
    );
    /* a lines group with several rewritten cards: step through them, the side stays */
    if (x.kind === 'lines' && x.cards.length > 1) {
      const lineRow = el('div', 'frow revplay tnlines');
      x.cards.forEach(([st, li], k) => {
        const bt = btn(BASS_NAMES[st] + ' ' + (li + 1), () => {
          tdLine(x, k);
          setTimeout(tdDraw, 200);
        });
        if ((TN.lineIx || 0) === k) bt.classList.add('on');
        lineRow.append(bt);
      });
      b.append(lineRow);
    }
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
          (x.kind === 'lines'
            ? tdBlind()
              ? 'You hear drums and bass only, so the line is the whole judgement. Pick the side you like.'
              : x.sameLines
                ? 'You hear drums and bass only. Same line on both sides — only the bass sound changes.'
                : 'You hear drums and bass only, so the line is the whole judgement. OLD LINE is the card before the rewrite, NEW LINE is the card now.'
            : tdBlind()
              ? 'Tap A and B to hear them, then pick. The pick moves on and plays the next.'
              : 'Tap a side to hear it. A star moves on and plays the next.')
      )
    );
  });
}
