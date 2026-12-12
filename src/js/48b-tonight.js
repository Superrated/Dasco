/* ---------- TONIGHT (dev): one sitting of listening for what just shipped ----------
   Wim, 2026-12-12: "a nice easy to use test suite" = to LISTEN in the app tonight.
   A short queue over today's unheard work (FIT, GROWN flavours, LOOP 8, ladder
   SPREAD, MAGNET, fresh deals, FOLLOW/COLOUR), then CHORDS & PACKS (the new
   progression cards, slash bass, pack break/intro/outro, HEAR THE MOVES). Same groove, sides switch live
   while it plays; one plain question per item; stars advance and auto-play the
   next; results in localStorage 'dd_tonight', version-stamped, COPY gives plain
   text to paste back. Reuses REVIEW's owner rules: the groove you had is put
   back on leaving (revTake/revGive via revClosed), one owner of the sound. */
const TN_KEY = 'dd_tonight';
/* kind: fit (sides = FIT amounts), grown (sides = flavours), loop (sides = loop8),
   ladder (buried vs GENTLE), follow (sides = modes), colour (sides = colours),
   groove (as dealt, no sides), prog (sides = VIBES card names on the same groove),
   slash (DESCENDING BASS, slash on/off), packsec (a pack section, stripped vs new),
   moves (the pack's HEAR THE MOVES, one side per move), drums (calibrated drummer
   table vs the old pocket, live), curate (same seed dealt with card-tag curation
   on/off), quota (same seed dealt with the melody guarantee on/off), levels (a song
   section with variation levels on/off). seed+pack deal the same
   groove every visit. Ids are stable: append only, saved ratings survive. */
const TONIGHT = [
  {
    id: 'fit-gentle-1',
    g: 'FIT',
    t: 'FIT GENTLE',
    q: 'Still your hook, just tidier?',
    kind: 'fit',
    sides: [0, 1],
    seed: 711,
    pack: 'philly'
  },
  {
    id: 'fit-tight-1',
    g: 'FIT',
    t: 'FIT TIGHT',
    q: 'Too far, or just right?',
    kind: 'fit',
    sides: [1, 2],
    seed: 711,
    pack: 'philly'
  },
  {
    id: 'fit-all-2',
    g: 'FIT',
    t: 'FIT, ANOTHER HOOK',
    q: 'Which one would you keep?',
    kind: 'fit',
    sides: [0, 1, 2],
    seed: 1234,
    pack: 'modern'
  },
  {
    id: 'grown-line',
    g: 'GROWN',
    t: 'GROWN LINE',
    q: 'Can you sing it back?',
    kind: 'grown',
    sides: [0],
    seed: 902,
    pack: 'rink'
  },
  {
    id: 'grown-arp-straight',
    g: 'GROWN',
    t: 'GROWN ARP, STRAIGHT DISCO',
    q: 'A gesture, not a texture — right?',
    kind: 'grown',
    sides: [0, 1],
    seed: 902,
    pack: 'rink'
  },
  {
    id: 'grown-cosmic',
    g: 'GROWN',
    t: 'GROWN IN COSMIC',
    q: 'Line, arp or answer — which lives here?',
    kind: 'grown',
    sides: [0, 1, 2],
    seed: 555,
    pack: 'cosmic'
  },
  {
    id: 'grown-italo-arp',
    g: 'GROWN',
    t: 'GROWN ARP, ITALO',
    q: 'Full arp texture: too much, or home?',
    kind: 'grown',
    sides: [1, 2],
    seed: 818,
    pack: 'italo'
  },
  {
    id: 'loop-8',
    g: 'LOOP',
    t: 'LOOP 4 vs 8',
    q: 'More alive in 8?',
    kind: 'loop',
    sides: [false, true],
    seed: 640,
    pack: 'paris'
  },
  {
    id: 'loop-magnet',
    g: 'LOOP',
    t: 'LOOP 8, SECOND HALF',
    q: 'Bar 6 breathes — musical, or a hole?',
    kind: 'loop',
    sides: [true],
    seed: 640,
    pack: 'paris'
  },
  {
    id: 'ladder',
    g: 'REGISTER',
    t: 'LADDER SPREAD',
    q: 'Hook climbs out of the strings?',
    kind: 'ladder',
    sides: [0, 1],
    seed: 711,
    pack: 'philly'
  },
  {
    id: 'follow',
    g: 'CHORDS',
    t: 'FOLLOW',
    q: 'Hook over moving chords: written, home or snap?',
    kind: 'follow',
    sides: [null, 'home', 'snap'],
    seed: 1234,
    pack: 'modern'
  },
  {
    id: 'colour',
    g: 'CHORDS',
    t: 'COLOUR',
    q: 'Triads, 6/9 or 9ths for this groove?',
    kind: 'colour',
    sides: ['triad', 'six', 'nine'],
    seed: 902,
    pack: 'rink'
  },
  {
    id: 'fresh-1',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 1',
    q: 'Space to breathe, or too empty?',
    kind: 'groove',
    sides: [0],
    seed: 2001,
    pack: 'philly'
  },
  {
    id: 'fresh-2',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 2',
    q: 'Does the hook sit with the bass?',
    kind: 'groove',
    sides: [0],
    seed: 2002,
    pack: 'cosmic'
  },
  {
    id: 'fresh-3',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 3',
    q: 'Would you keep building on this?',
    kind: 'groove',
    sides: [0],
    seed: 2003,
    pack: 'paris'
  },
  {
    id: 'fresh-4',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 4',
    q: 'Anything rubbing or cheezy?',
    kind: 'groove',
    sides: [0],
    seed: 2004,
    pack: 'modern'
  },
  /* ---- CHORDS & PACKS: the new progressions and corpus packs, unheard ---- */
  {
    id: 'prog-shuttle',
    g: 'CHORDS & PACKS',
    t: 'SHUTTLE vs JOURNEY',
    q: 'Staying on two chords — hypnotic or samey?',
    kind: 'prog',
    sides: ['SIX SHUTTLE', 'PHILLY FALL'],
    seed: 3101,
    pack: 'paris'
  },
  {
    id: 'prog-philly-gospel',
    g: 'CHORDS & PACKS',
    t: 'PHILLY FALL vs GOSPEL PULL',
    q: 'Which one would you keep building on?',
    kind: 'prog',
    sides: ['PHILLY FALL', 'GOSPEL PULL'],
    seed: 3102,
    pack: 'philly'
  },
  {
    id: 'prog-house-hold',
    g: 'CHORDS & PACKS',
    t: 'HOUSE HOLD vs DORIAN HOLD',
    q: 'Two bars each — house, or just slow?',
    kind: 'prog',
    sides: ['HOUSE HOLD', 'DORIAN HOLD'],
    seed: 3103,
    pack: 'garage'
  },
  {
    id: 'prog-boogie',
    g: 'CHORDS & PACKS',
    t: 'BOOGIE THIRTEEN vs TRIAD SHUTTLE',
    q: 'Rich 13ths or plain triads?',
    kind: 'prog',
    sides: ['BOOGIE THIRTEEN', 'TRIAD SHUTTLE'],
    seed: 3104,
    pack: 'sunset'
  },
  {
    id: 'prog-pull',
    g: 'CHORDS & PACKS',
    t: 'FIFTHS HOME vs HALF-DIM TURN',
    q: 'The pull chords — spice or wrong note?',
    kind: 'prog',
    sides: ['FIFTHS HOME', 'HALF-DIM TURN'],
    seed: 3105,
    pack: 'modern'
  },
  {
    id: 'slash-bass',
    g: 'CHORDS & PACKS',
    t: 'SLASH BASS · DESCENDING BASS',
    q: 'Bass sits on the 3rd — smooth or lost?',
    kind: 'slash',
    sides: [false, true],
    seed: 3107,
    pack: 'philly'
  },
  {
    id: 'pack-break',
    g: 'CHORDS & PACKS',
    t: 'PACK BREAK · PHILLY',
    q: 'Break keeps the rhythm section — floor stays?',
    kind: 'packsec',
    sec: 'break',
    sides: [false, true],
    seed: 3108,
    pack: 'philly'
  },
  {
    id: 'pack-intro',
    g: 'CHORDS & PACKS',
    t: 'PACK INTRO · MODERN',
    q: 'Band in early — keen, or no build?',
    kind: 'packsec',
    sec: 'intro',
    sides: [false, true],
    seed: 3109,
    pack: 'modern'
  },
  {
    id: 'pack-outro',
    g: 'CHORDS & PACKS',
    t: 'PACK OUTRO · RINK',
    q: 'Outro plays out — ending, or just stops?',
    kind: 'packsec',
    sec: 'outro',
    sides: [false, true],
    seed: 3110,
    pack: 'rink'
  },
  {
    id: 'pack-moves',
    g: 'CHORDS & PACKS',
    t: 'HEAR THE MOVES · PARIS',
    q: "This pack's moves on the groove — do they fit?",
    kind: 'moves',
    sides: [0, 1, 2],
    seed: 3111,
    pack: 'paris'
  },
  /* ---- SINCE v1.742 (part 3): everything audible that shipped after the first queue.
     Standing rule (CLAUDE.md): a batch that changes dealt/generated sound adds its
     items here in the same commit, A/B built from a flag that keeps the previous
     behaviour reachable until Wim rates it (DRUM_OLD, CURATE_OFF, QUOTA_OFF, LVL_OFF).
     GROWN/wild 50-50 (v1.745) has no item: it is a share across deals, not a sound
     one groove can judge. ---- */
  {
    id: 'drums-disco',
    g: 'DRUMMERS',
    t: 'CALIBRATED POCKET · DISCO',
    q: 'Hat behind the kick, snare with it — tighter, or did the old pocket swing more?',
    kind: 'drums',
    drum: 'disco',
    sides: [true, false],
    seed: 4101,
    pack: 'philly',
    p3: 1
  },
  {
    id: 'drums-boogie',
    g: 'DRUMMERS',
    t: 'CALIBRATED POCKET · BOOGIE',
    q: 'More ghosts, less swing — funkier, or busier?',
    kind: 'drums',
    drum: 'boogie',
    sides: [true, false],
    seed: 4102,
    pack: 'modern',
    p3: 1
  },
  {
    id: 'drums-house',
    g: 'DRUMMERS',
    t: 'CALIBRATED POCKET · HOUSE',
    q: 'The house pocket, tightened — club-tight or stiff?',
    kind: 'drums',
    drum: 'house',
    sides: [true, false],
    seed: 4103,
    pack: 'paris',
    p3: 1
  },
  {
    id: 'curate-deals',
    g: 'DEALING',
    t: 'CURATION ON / OFF',
    q: 'Same seed with the curation off — does the deal feel worse?',
    kind: 'curate',
    sides: [true, false],
    seed: 4104,
    pack: 'philly',
    p3: 1
  },
  {
    id: 'quota-melody',
    g: 'DEALING',
    t: 'MELODY GUARANTEE',
    q: 'Guarantee off — is the hook still a melody?',
    kind: 'quota',
    sides: [true, false],
    seed: 4105,
    pack: 'rink',
    p3: 1
  },
  {
    id: 'levels-verse',
    g: 'SONG LEVELS',
    t: 'VARIATION LEVELS · VERSE',
    q: 'The verse at level A — space, or just emptier?',
    kind: 'levels',
    sec: 'grvA',
    sides: [true, false],
    seed: 4106,
    pack: 'modern',
    p3: 1
  },
  {
    id: 'levels-peak',
    g: 'SONG LEVELS',
    t: 'VARIATION LEVELS · PEAK',
    q: 'The peak at level D — does it lift, or just get louder?',
    kind: 'levels',
    sec: 'peak',
    sides: [true, false],
    seed: 4107,
    pack: 'philly',
    p3: 1
  },
  /* the bass batch (v1.754): the rewritten cards cannot be A/B'd (the library itself changed),
     but the three behaviour changes can — world vote, generated approaches, bar-8 ending */
  {
    id: 'wgate-philly',
    g: 'BASS',
    t: 'WORLD-GATED BASS · PHILLY',
    q: 'The sound world votes on the bass style — same seed without the vote: does philly bounce more?',
    kind: 'wgate',
    sides: [true, false],
    seed: 4108,
    pack: 'philly',
    p3: 1
  },
  {
    id: 'appr-bass',
    g: 'BASS',
    t: 'BASS APPROACHES',
    q: 'Chromatic approaches into the next root at the bar ends — does the bass walk like the records, or is it fuss?',
    kind: 'appr',
    sides: [true, false],
    seed: 4109,
    pack: 'philly',
    p3: 1
  },
  {
    id: 'bar8-ending',
    g: 'BASS',
    t: 'LOOP 8 · BAR-8 ENDING',
    q: "Bar 8 doubles the card's own approach — a livelier second pass, or too much walking?",
    kind: 'bar8',
    sides: [true, false],
    seed: 4202,
    pack: 'rink',
    p3: 1
  }
];
const TN_SIDE = {
  fit: a => ['OFF', 'GENTLE', 'TIGHT'][a],
  grown: f => ['LINE', 'ARP', 'ANSWER'][f],
  loop: v => (v ? 'LOOP 8' : 'LOOP 4'),
  ladder: a => (a ? 'GENTLE (LADDER)' : 'BURIED'),
  follow: m => (m ? FOLLOW_N[m] : 'AS WRITTEN'),
  colour: c => COLOUR_N[c] || c,
  groove: () => 'PLAY',
  prog: n => n,
  slash: v => (v ? 'SLASH ON' : 'ROOTS'),
  packsec: (v, x) =>
    v
      ? { break: 'RHYTHM STAYS', intro: 'BAND EARLY', outro: 'PLAYS OUT' }[x.sec]
      : { break: 'STRIPPED', intro: 'DRUMS ONLY', outro: 'STRIPPED' }[x.sec],
  moves: (v, x) => (TN && TN.cur && TN.cur.id === x.id && TN.cur.moves[v] ? TN.cur.moves[v].label : 'MOVE ' + (v + 1)),
  drums: v => (v ? 'CALIBRATED' : 'OLD POCKET'),
  curate: v => (v ? 'CURATION ON' : 'CURATION OFF'),
  quota: v => (v ? 'MELODY KEPT' : 'NO GUARANTEE'),
  levels: v => (v ? 'LEVELS ON' : 'LEVELS OFF'),
  wgate: v => (v ? 'WORLD VOTES' : 'NO WORLD VOTE'),
  appr: v => (v ? 'APPROACHES ON' : 'APPROACHES OFF'),
  bar8: v => (v ? 'DOUBLE APPROACH' : 'PLAIN ENDING')
};
const tnSide = (x, k) => TN_SIDE[x.kind](x.sides[k], x);
let TN = null;
const tnLoad = () => revStore(TN_KEY);
const tnSave = R => revPut(TN_KEY, R);
function tnRng(seed) {
  let s = 1000 + (seed % 100000) * 7919;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}
/* every A/B flag back to the shipped behaviour; an item sets only its own flag.
   Called on every setup and on leaving the sheet (revClosed), so a flag can never
   leak into the app: the app always plays the current, rated-or-unrated build. */
function tnResetAB() {
  CURATE_OFF = false;
  QUOTA_OFF = false;
  DRUM_OLD = false;
  LVL_OFF = false;
  WGATE_OFF = false;
  APPR_OFF = false;
  BAR8_OLD = false;
}
/* deal the item's groove and capture what the sides switch between */
function tnSetup(x) {
  tnResetAB();
  /* deal-time A/Bs: the flag must be set before the deal reads it */
  if (x.kind === 'curate') CURATE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'quota') QUOTA_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'wgate') WGATE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  revDeal(x.seed, PACK_BY[x.pack]);
  if (x.kind === 'drums') S.drummer = x.drum; /* the named pocket plays, whatever kit the deal picked */
  /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
  for (let k = 1; k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
    revDeal(x.seed + k * 999, PACK_BY[x.pack]);
  S.mode = 'walk';
  S.loop8 = false;
  S.follow = {};
  S.revOrder = null;
  S.packMoves = true;
  PL.forEach(q => (S.players[q].mute = false));
  const P = S.players.lead,
    base = hookPat64(P.pat),
    cur = { id: x.id, base, evs: {}, buried: null, col: (S.players.keys.spec || {}).col || 'nine', moves: [], pos: 0, fromBar: 0 };
  if (x.kind === 'grown') x.sides.forEach(f => (cur.evs[f] = grownEv(tnRng(x.seed + f * 131), f)));
  if (x.kind === 'ladder') cur.buried = base.map(e => (e && e.c != null ? { ...e, c: e.c - 4 } : e ? { ...e } : null));
  if (x.kind === 'packsec' || x.kind === 'moves' || x.kind === 'levels') {
    /* the pack section / moves / levels play in the song, on this item's dealt groove */
    if (x.kind === 'levels') LVL_OFF = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: lvlPlan reads it */
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    if (x.kind === 'moves') {
      cur.moves = packMovesList().slice(0, x.sides.length);
      if (cur.moves[0]) {
        cur.pos = cur.moves[0].pos;
        cur.fromBar = cur.moves[0].fromBar;
      }
    } else {
      const O = songOrder(),
        ix = O.map((k, i) => (BLOCKS[k] && BLOCKS[k].id === x.sec ? i : -1)).filter(i => i >= 0);
      cur.pos = ix.length ? (x.sec === 'outro' ? ix[ix.length - 1] : ix[0]) : 0;
      /* break/outro: two bars of groove first, so the change is heard landing */
      if (x.sec !== 'intro' && cur.pos > 0) {
        cur.pos -= 1;
        cur.fromBar = 6;
      }
    }
  }
  TN.cur = cur;
}
function tnApply(x, side) {
  const P = S.players.lead,
    cur = TN.cur;
  if (!cur || cur.id !== x.id) tnSetup(x);
  const v = x.sides[side];
  if (x.kind === 'fit' || x.kind === 'ladder') {
    const from = x.kind === 'ladder' ? TN.cur.buried : TN.cur.base;
    P.pat = v ? fitToBassPat(from, v) || hookPat64(from) : hookPat64(from);
    P.patB = P.pat;
    P.kept = true;
  } else if (x.kind === 'grown') {
    P.spec = { ...(P.spec || {}), kind: 'riff', grown: 1, grownFlav: v, hookEv: TN.cur.evs[v] };
    P.kept = true;
    dropCache('lead');
    regen('lead');
  } else if (x.kind === 'loop') {
    S.loop8 = !!v;
  } else if (x.kind === 'follow') {
    S.follow = v ? { lead: v, hstr: v } : {};
    dropCache('lead');
    dropCache('hstr');
  } else if (x.kind === 'colour') {
    const K = S.players.keys;
    K.spec = { ...(K.spec || {}), col: v };
    ['keys', 'chank', 'hstr', 'lead'].forEach(dropCache);
  } else if (x.kind === 'prog' || x.kind === 'slash') {
    const vb = VIBES.find(y => y.n === (x.kind === 'slash' ? 'DESCENDING BASS' : v)) || VIBES[0],
      K = S.players.keys;
    S.slots = vb.c.slice();
    S.slotBass = (x.kind === 'slash' && !v ? [null, null, null, null] : vb.slash || [null, null, null, null]).slice();
    S.chordRate = vb.rate === 2 ? 2 : 1;
    K.spec = { ...(K.spec || {}), col: vb.col || TN.cur.col };
    PL.forEach(dropCache);
  } else if (x.kind === 'packsec') {
    /* stripped side mutes the rhythm section the corpus break/intro/outro now keeps */
    const strip = { break: ['drums', 'perc', 'bass', 'chank'], intro: ['perc', 'bass', 'chank', 'keys', 'hstr', 'lead'], outro: ['bass', 'chank', 'keys', 'hstr', 'lead'] }[x.sec] || [];
    PL.forEach(q => (S.players[q].mute = !v && strip.includes(q)));
  } else if (x.kind === 'moves') {
    const m = TN.cur.moves[v];
    if (m) {
      TN.cur.pos = m.pos;
      TN.cur.fromBar = m.fromBar;
    }
    PL.forEach(q => (S.players[q].mute = false));
  } else if (x.kind === 'drums') {
    /* the whole drummer table is read live by the sequencer (feel, swing, ghosts),
       so the pocket switches on the playing groove, like-for-like */
    DRUM_OLD = !v;
  } else if (x.kind === 'curate' || x.kind === 'quota' || x.kind === 'wgate') {
    /* a deal-time A/B: the side is a fresh deal of the same seed with the flag set */
    TN.side = side;
    tnSetup(x);
  } else if (x.kind === 'appr') {
    /* bassApproach reads the flag live at every bar end, so the pocket switches on the playing groove */
    APPR_OFF = !v;
  } else if (x.kind === 'bar8') {
    /* both sides loop 8; the flag picks which bar-8 ending phrase8Pat builds (dropCache: its cache ignores flags) */
    S.loop8 = true;
    BAR8_OLD = !v;
    dropCache('bass');
  }
  dirty();
}
function tnPlay(x, side) {
  ensureAudio();
  TN.side = side;
  const live =
    S.playing && REV.playing === x.id && TN.cur && TN.cur.id === x.id && !['moves', 'curate', 'quota', 'levels', 'wgate'].includes(x.kind);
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
    if (x.kind === 'packsec' || x.kind === 'moves' || x.kind === 'levels') {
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
function tnText() {
  const R = tnLoad(),
    done = TONIGHT.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TONIGHT v' + VERSION + ' — ' + done.length + '/' + TONIGHT.length + ' rated'];
  TONIGHT.forEach((x, i) => {
    if (i === 0) lines.push('— TONIGHT (part 1) —');
    if (x.g === 'CHORDS & PACKS' && TONIGHT[i - 1].g !== 'CHORDS & PACKS') lines.push('— CHORDS & PACKS (part 2) —');
    if (x.p3 && !TONIGHT[i - 1].p3) lines.push('— SINCE v1.742 (part 3) —');
    const r = R[x.id] || {};
    lines.push(
      x.id +
        ' | ' +
        (r.st ? r.st + '★' : '-') +
        ' | ' +
        x.t +
        ' — ' +
        x.q +
        (r.side ? ' | heard last: ' + r.side : '') +
        (r.c ? ' | ' + r.c : '')
    );
  });
  return lines.join('\n');
}
function tonightSheet() {
  ensureAudio();
  const R = tnLoad(),
    first = TONIGHT.findIndex(x => !(R[x.id] && R[x.id].st));
  TN = { i: first < 0 ? 0 : first, side: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, tonight: true };
  if (S.playing) revFadeStop();
  tnDraw();
}
function tnDraw() {
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = tnLoad(),
      x = TONIGHT[TN.i],
      r = R[x.id] || {},
      done = TONIGHT.filter(y => R[y.id] && R[y.id].st).length,
      playing = S.playing && REV.playing === x.id,
      put = o => {
        const R2 = tnLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        tnSave(R2);
      },
      go = (d, play) => {
        const n = TN.i + d;
        if (n < 0) return;
        if (n >= TONIGHT.length) {
          TN.i = TONIGHT.length - 1;
          TN.say = 'That was the last one. COPY RESULTS and paste it to me.';
          return revFadeStop(tnDraw);
        }
        TN.i = n;
        TN.side = 0;
        TN.cur = null;
        if (play) {
          tnPlay(TONIGHT[n], 0);
          setTimeout(tnDraw, 200);
        } else revFadeStop(tnDraw);
      };
    b.append(
      el('h2', '', '🌙 TONIGHT'),
      el(
        'p',
        'revcov',
        TN.i + 1 + ' / ' + TONIGHT.length + ' · ' + done + ' rated · ' +
          (x.p3 ? 'SINCE v1.742 · part 3 · ' + x.g : x.g === 'CHORDS & PACKS' ? 'CHORDS & PACKS · part 2' : 'TONIGHT · part 1 · ' + x.g)
      ),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + (r.st ? ' · ' + '★'.repeat(r.st) : ''))
    );
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    const sideRow = el('div', 'frow revplay tnplay');
    x.sides.forEach((v, k) => {
      const bt = btn((playing && TN.side === k ? '▶ ' : '') + tnSide(x, k), () => {
        if (x.kind === 'moves' && (!TN.cur || TN.cur.id !== x.id)) tnSetup(x); /* so the saved side is the move's name */
        put({ side: tnSide(x, k) });
        tnPlay(x, k);
        setTimeout(tnDraw, 200);
      });
      if (playing && TN.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(tnDraw)));
    b.append(sideRow);
    const starRow = el('div', 'frow revstars');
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
          revCopy(tnText(), t => {
            TN.say = t;
            tnDraw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(nav, el('p', 'revsay', TN.say || 'Tap a side to hear it. A star moves on and plays the next.'));
  });
}
