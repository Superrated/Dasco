/* ---------- v0.231 BLOCK SETTINGS: shape each block of the song. Tap a block, pick a group, pick an option. ----------
   Everything starts at PACK (v1.818: one name for 'leave it to the pack' on every page; was AUTO / AS PLANNED / FULL / AS THE FORM / NO SOLO) (what the block, the pack and the song form already do). Your choices are kept per block in S.blkSet[block id]
   and applied when the block's 8 bars are planned (blockPlan → blkApply). The vocal roles from the VOCALS step stay as they are:
   the VOCALS group here only says how they behave inside this block. */
const BS_PARTS = [
  ['drums', 'DRUMS'],
  ['perc', 'PERC'],
  ['bass', 'BASS'],
  ['chank', 'GUITAR'],
  ['keys', 'CHORDS'],
  ['lead', 'HOOK'],
  ['hstr', 'ANSWER'],
  ['smp', 'SAMPLE'],
  ['vox', 'VOCALS']
];
/* v1.1 the ten groups sit behind four doors */
/* EDIT TILE in four tabs (2026-12-23; six before, SOLO and REPEAT each had one for a single page): who plays, how it sounds, how it comes and goes,
   and the rest. The pages and their names; PACK MOVES only stands there when the pack does something on this tile. */
/* v2.141 QUICK in front (Wim, 2026-12-24: "EDIT TILE with four big buttons: Yes"): LESS, MORE, BREAK, SURPRISE; the rest one tap further */
const BS_DOORS = [
  ['quick', 'QUICK', ['quick']],
  ['who', 'WHO', ['main', 'solo', 'hook', 'vox']],
  ['snd', 'SOUND', ['filt', 'fx', 'bass', 'drums']],
  ['io', 'IN + OUT', ['build', 'end', 'trans']],
  ['rep', 'EXTRAS', ['rep', 'chd', 'key', 'party', 'moves']]
];
const BS_PAGE = { quick: 'QUICK', main: 'PARTS', solo: '★ SOLO', moves: 'PACK MOVES', party: 'CLAPS' };
const BS_GROUPS = [
  [
    'chd',
    'CHORDS',
    [
      ['auto', 'PACK'],
      ['bridge', 'BRIDGE']
    ]
  ],
  [
    'key',
    'KEY',
    [
      ['auto', 'PACK'],
      ['up', 'UP A WHOLE TONE'],
      ['home', 'HOME KEY']
    ]
  ],
  [
    'party',
    'PARTY',
    [
      ['auto', 'PACK'],
      ['clap', 'CLAP-ALONG'],
      ['off', 'OFF']
    ]
  ],
  [
    'fx',
    'FX',
    [
      ['auto', 'PACK'],
      ['flanger', 'FLANGER SWEEP'],
      ['phaser', 'PHASER'],
      ['hatsph', 'PHASED HATS'],
      ['off', 'OFF']
    ]
  ],
  ['parts', 'PARTS'],
  [
    'vox',
    'VOCALS',
    [
      ['auto', 'PACK'],
      ['none', 'NO VOCALS'],
      ['hookonly', 'HOOK VOCAL ONLY'],
      ['chop', 'CHOPPED'],
      ['echo', 'ECHO THROW'],
      ['rev', 'REVERSED INTO NEXT']
    ]
  ],
  [
    'filt',
    'FILTER',
    [
      ['auto', 'PACK'],
      ['open', 'OPEN'],
      ['closed', 'MUFFLED'],
      ['up', 'OPENS UP'],
      ['down', 'CLOSES DOWN'],
      ['wobble', 'WOBBLE'],
      ['hpup', 'HIGH-PASS UP'],
      ['hpdown', 'HIGH-PASS DOWN'],
      ['hpthin', 'THIN (HIGH-PASS)']
    ]
  ],
  [
    'bass',
    'BASS',
    [
      ['auto', 'PACK'],
      ['lastout', 'OUT LAST BAR'],
      ['oct', 'OCTAVE DOWN'],
      ['late', 'ENTERS HALFWAY'],
      ['off', 'OUT']
    ]
  ],
  [
    'drums',
    'DRUMS',
    [
      ['auto', 'PACK'],
      ['thin', 'THIN'],
      ['hats', 'HATS ONLY'],
      ['half', 'HALF TIME'],
      ['nokick', 'NO KICK'],
      ['four', 'KICK ONLY'],
      ['ride', 'RIDE ADDED']
    ]
  ],
  [
    'hook',
    'HOOK',
    [
      ['auto', 'PACK'],
      ['off', 'OFF'],
      ['on', 'ON'],
      ['alt', 'EVERY OTHER BAR'],
      ['oct', 'OCTAVE UP'],
      ['bloom', 'BLOOM']
    ]
  ],
  [
    'build',
    'BUILD',
    [
      ['auto', 'PACK'],
      ['none', 'NONE'],
      ['loopShrink', 'LOOP SHRINKS'],
      ['chime', 'CHIME SHIMMER'],
      ['timp', 'TIMPANI ROLL'],
      ['riser', 'RISER'],
      ['snareBuild', 'SNARE BREAK'],
      ['kickDrop', 'KICK DROP'],
      ['sweepUp', 'FILTER OPENS'],
      ['stripDown', 'STRIP TO HATS'],
      ['crash4', 'CRASH ON EVERY BEAT'],
      ['hookTease', 'HOOK TEASE'],
      ['stringSwell', 'STRING SWELL'],
      ['halfTime', 'HALF TIME'],
      ['lighten', 'BEAT THINS OUT']
    ]
  ],
  [
    'end',
    'ENDING',
    [
      ['auto', 'PACK'],
      ['tom', 'TOM FILL'],
      ['roll', 'SNARE ROLL'],
      ['clap', 'CLAP ROLL'],
      ['kick', 'KICK DROP'],
      ['crash4', 'CRASH ON EVERY BEAT'],
      ['gap', 'SILENCE GAP'],
      ['riser', 'RISER'],
      ['rev', 'REVERSE CYMBAL']
    ]
  ],
  [
    'trans',
    'INTO NEXT',
    [
      ['auto', 'PACK'],
      ['cut', 'HARD CUT'],
      ['filter', 'FILTER OUT'],
      ['echo', 'ECHO OUT'],
      ['fade', 'FADE']
    ]
  ],
  [
    'rep',
    'REPEAT',
    [
      ['auto', 'PACK'],
      ['1', '1×'],
      ['2', '2×'],
      ['3', '3×']
    ]
  ]
];
const blkSetType = id => (S.blkSet && S.blkSet[id]) || {};
/* v1.431 PER TILE: a tile is one block at one place in the song. Its settings are kept as S.tileSet['peak#2'] (the 2nd PEAK of the song: that
   survives a change of pack or length better than a position would) and go on top of the block's own settings from before (S.blkSet, which
   now only holds REPEAT and what older songs had). blkSet(id) gives the two together for the block being planned or played, so every reader
   of a block's settings (blkApply, the builds, the key) follows the tile without knowing about it.
   On top of the old groups a tile has mv (a pack move switched off: mv.hook = 0) and sw (a move swapped: sw.in = 'snareBuild') */
function tileKey(pos) {
  const F = songOrder(),
    k = F[pos];
  if (k == null) return null;
  let n = 0;
  for (let i = 0; i <= pos; i++) if (F[i] === k) n++;
  return BLOCKS[k].id + '#' + n;
}
const tileAt = pos => (pos != null && S.tileSet && S.tileSet[tileKey(pos)]) || {};
/* the place in the song of the block being planned or played: the song position while AUTO plays, the selected tile while one loops */
function tileNow(k) {
  if (S._tilePos != null) return S._tilePos;
  const F = songOrder();
  if (S.mode === 'track' && S.auto && F[S.songPos] === k) return S.songPos;
  const p = S.selAt != null ? S.selAt + (S.selJ || 0) : null;
  return p != null && F[p] === k ? p : null;
}
const tileMv = k => tileAt(tileNow(k)).mv || {};
const tileOn = (k, id) => tileMv(k)[id] !== 0;
function blkSet(id) {
  const T = blkSetType(id),
    k = BLOCKS.findIndex(B => B.id === id),
    X = tileAt(tileNow(k));
  if (!Object.keys(X).length) return T;
  const o = { ...T, ...X };
  if (T.mute || X.mute) o.mute = { ...(T.mute || {}), ...(X.mute || {}) };
  return o;
}
/* v0.232: what a block already plays, before your changes (so PARTS shows the truth) */
function blkDefOn(k, p) {
  const B = BLOCKS[k],
    mv = n => B.moves.some(m => m[1] === n);
  /* the verses play pattern B's hook and answer: PARTS said HOOK · OFF while it sounded (2026-12-24) */
  if ((p === 'lead' || p === 'hstr') && pbVerse(B.id) && pbTileOf(B.id, blkSet(B.id)) === 'B' && pbPayload(p)) return true;
  if (p === 'lead') return mv('hook');
  if (p === 'hstr') return mv('strings');
  if (p === 'smp') return loopWith(pbTileOf(B.id, blkSet(B.id)), () => !!SMP && S.smp.on) && smpInBlk(k);
  if (p === 'vox' && VOX_O && pbTileOf(B.id, blkSet(B.id)) !== VOX_SLOT) return voxWith(pbTileOf(B.id, blkSet(B.id)), () => blkDefOn(k, p));
  if (p === 'vox') {
    if (!S.vox.some(q => q.buf)) return false;
    const was = S.mode;
    S.mode = 'track';
    try {
      const P = BLOCKS[k] && blockPlanRaw(k);
      return P.some(x => voxFires(x).length || x.vox);
    } catch (e) {
      return false;
    } finally {
      S.mode = was;
    }
  }
  return (typeof packParts === 'function' ? packParts(k) : B.parts).includes(p);
}
/* the block's own settings (REPEAT and what older songs had), without any tile's */
const blkChanged = id =>
  Object.keys(blkSetType(id)).some(k =>
    k === 'mute' ? Object.keys(blkSetType(id).mute || {}).length : k !== 'rep' && blkSetType(id)[k] !== 'auto'
  );
/* apply one block's settings to its 8 planned bars */
function blkApply(P, k) {
  const B = BLOCKS[k],
    X = blkSet(B.id);
  if (!Object.keys(X).length) return;
  const L = P.length - 1,
    at = i => P[Math.max(0, Math.min(L, i))];
  /* PARTS: off or thin (thin = every other bar; vocals: every 4th bar only) */
  const mu = X.mute || {};
  P.forEach((b, i) => {
    b.mute = b.mute || {};
    for (const p in mu) {
      if (mu[p] === 'on') {
        if (CORE.includes(p) && !b.parts.includes(p)) b.parts = b.parts.concat(p);
        if (p === 'lead') b.hook = true;
        if (p === 'hstr') b.strings = b.strings || 'line';
        if (p === 'vox') b.voxForce = true;
      }
      if (mu[p] === 'off' || (mu[p] === 'thin' && i % 2 === 1 && p !== 'vox')) b.mute[p] = true;
      if (mu[p] === 'thin' && i % 2 === 0) {
        if (CORE.includes(p) && !b.parts.includes(p)) b.parts = b.parts.concat(p);
        if (p === 'lead') b.hook = true;
        if (p === 'hstr') b.strings = b.strings || 'line';
      }
    }
    if (mu.vox === 'thin') b.voxThin = true;
    if (mu.vox === 'off') b.voxMode = 'none';
    if (mu.smp === 'off') b.smp = false;
    if (mu.smp === 'on') b.smp = true;
  });
  if (X.vox && X.vox !== 'auto' && mu.vox !== 'off') P.forEach(b => (b.voxMode = X.vox));
  /* v1.519 SOLO (Wim): one band member steps forward on this tile. The band drops to a vamp
     (drums + bass, or drums + chords when the bass solos), the soloist flourishes every bar
     after quoting the groove in bar 1. */
  if (X.solo && X.solo !== 'none')
    P.forEach((b, i) => {
      b.solo = X.solo;
      if (i > 0) {
        const vamp = X.solo === 'bass' ? ['drums', 'perc', 'keys'] : ['drums', 'perc', 'bass'];
        b.parts = [...new Set([...vamp, X.solo])].filter(p => CORE.includes(p));
        b.hook = X.solo === 'lead';
        b.strings = X.solo === 'hstr' ? 'line' : false;
        if (X.solo === 'drums') {
          b.tomFill = i % 2 === 1;
          b.roll = i === 7 ? 0.8 : false;
          b.ghost = true;
        }
        if (X.solo === 'keys') b.stab4 = i % 2 === 0;
      }
    });
  /* BRIDGE (brgSlots, 00-core.js): other chords of the same scale; hook, strings and sample loop rest */
  const mu0 = X.mute || {};
  if (X.chd === 'bridge')
    P.forEach(b => {
      b.vb = b.brg = 1;
      b.hook = b.vLead = b.vAns = b.smp = false;
      b.strings = null;
      b.hookDev = null;
      /* a bridge without chords is no bridge: chords and bass play, unless you took them out here */
      b.parts = [...new Set([...b.parts, ...['keys', 'bass'].filter(p => mu0[p] !== 'off' && CORE.includes(p))])];
      b.bassOut = false;
    });
  if (X.party === 'off')
    P.forEach(b => {
      b.clapAlong = b.clapLand = b.whistle = false;
    });
  else if (X.party === 'clap')
    P.forEach(b => {
      b.clapAlong = true;
    });
  else if (X.party === 'whistle') {
    P[3].whistle = true;
    P[P.length - 1].whistle = true;
  }
  if (X.fx === 'off')
    P.forEach(b => {
      b.fx = null;
    });
  else if (X.fx && X.fx !== 'auto') fxMark(P, X.fx);
  /* v1.757 CONFLICTS 21: a tile's filter choice is stamped filtTile, so the playback
     build layer (packOpen/applyBuild, which can only Math.min the sweep closed) knows
     this bar's sweep is the user's and does not re-close what the tile opened. */
  if (X.filt) P.forEach(b => (b.filtTile = true));
  if (X.filt === 'open') P.forEach(b => (b.sweep = 1));
  else if (X.filt === 'closed') P.forEach(b => (b.sweep = 0.38));
  else if (X.filt === 'up') P.forEach((b, i) => (b.sweep = 0.32 + (0.68 * i) / L));
  else if (X.filt === 'down') P.forEach((b, i) => (b.sweep = 1 - (0.62 * i) / L));
  else if (X.filt === 'wobble') P.forEach(b => (b.wobble = true));
  else if (X.filt === 'hpup')
    P.forEach((b, i) => {
      b.hp = i / L;
      b.hpTo = (i + 1) / L;
    });
  else if (X.filt === 'hpdown')
    P.forEach((b, i) => {
      b.hp = 1 - i / L;
      b.hpTo = 1 - (i + 1) / L;
    });
  else if (X.filt === 'hpthin')
    P.forEach(b => {
      b.hp = 0.55;
      b.hpTo = 0.55;
    });
  if (X.bass === 'lastout') at(L).bassOut = true;
  else if (X.bass === 'oct') P.forEach(b => (b.bassOct = -12));
  else if (X.bass === 'late')
    P.forEach((b, i) => {
      if (i < 4) b.bassOut = true;
    });
  else if (X.bass === 'off') P.forEach(b => (b.bassOut = true));
  if (X.drums === 'ride') P.forEach(b => (b.ridePk = true));
  else if (X.drums === 'thin') P.forEach(b => (b.thin = true));
  else if (X.drums === 'hats') P.forEach(b => (b.hatsOnly = true));
  else if (X.drums === 'half') P.forEach(b => (b.halfTime = true));
  else if (X.drums === 'nokick') P.forEach(b => (b.noKick = true));
  else if (X.drums === 'four') P.forEach(b => (b.kickOnly = true));
  if (X.hook === 'off') P.forEach(b => (b.hook = false));
  else if (X.hook === 'on') P.forEach(b => (b.hook = true));
  else if (X.hook === 'alt') P.forEach((b, i) => (b.hook = i % 2 === 0));
  else if (X.hook === 'oct')
    P.forEach(b => {
      b.hook = true;
      b.hookOct = true;
    });
  else if (X.hook === 'bloom')
    P.forEach((b, i) => {
      b.hook = true;
      b.bloom = i / L;
    });
  if (X.build && X.build !== 'auto' && X.build !== 'none') {
    S._bsBuild = 1;
    try {
      applyBuild(X.build, at);
    } finally {
      S._bsBuild = 0;
    }
  }
  if (X.end && X.end !== 'auto') {
    const b = at(L);
    b.tomFill = false;
    b.fill = null;
    b.roll = 0;
    if (X.end === 'tom') b.tomFill = true;
    else if (X.end === 'roll') {
      at(L - 1).roll = 0.45;
      b.roll = 0.95;
    } else if (X.end === 'clap') b.fill = 'clapRoll';
    else if (X.end === 'kick') b.noKick = true;
    else if (X.end === 'crash4') b.crash4 = true;
    else if (X.end === 'gap') b.hush = true;
    else if (X.end === 'riser') at(L - 1).riser = 2;
    else if (X.end === 'rev') b.revIn = true;
  }
  if (X.trans === 'cut') at(L).hush = true;
  else if (X.trans === 'filter') {
    at(L - 1).sweep = Math.min(at(L - 1).sweep, 0.6);
    at(L).sweep = 0.3;
  } else if (X.trans === 'echo') {
    at(L).hush = true;
    at(L).dub = true;
  } else if (X.trans === 'fade') at(L).powerDown = true;
  P.forEach(b => (b.blkSet = 1));
}
/* the song order with REPEAT applied: each run of the same block becomes 1, 2 or 3 of it */
function repOrder(F) {
  const out = [];
  for (let i = 0; i < F.length;) {
    let j = i;
    while (j < F.length && F[j] === F[i]) j++;
    const r = blkSetType(BLOCKS[F[i]].id).rep,
      n = r && r !== 'auto' ? +r : j - i;
    for (let q = 0; q < n; q++) out.push(F[i]);
    i = j;
  }
  return out;
}
/* ---------- the panel under the blocks ---------- */
/* ---------- v1.431 THE TILE EDITOR ---------- */
/* the selected tile, and which time round of it (a tile ×2 is two blocks in a row: 1ST / 2ND) */
function tileSel() {
  const runs = songRuns(),
    r = runs.find(x => x.at === S.selAt) || runs[0],
    j = Math.min(S.selJ || 0, r.n - 1);
  return { r, j, pos: r.at + j, k: r.k };
}
/* a block's own settings (old songs had them per block) become settings of every one of its tiles, the first time one is edited */
function tileMigrate(id) {
  const T = blkSetType(id),
    keys = Object.keys(T).filter(q => q !== 'rep');
  if (!keys.length) return;
  const F = songOrder(),
    k = BLOCKS.findIndex(B => B.id === id);
  S.tileSet = S.tileSet || {};
  F.forEach((q, pos) => {
    if (q !== k) return;
    const key = tileKey(pos),
      X = (S.tileSet[key] = S.tileSet[key] || {});
    keys.forEach(g => {
      if (g === 'mute') X.mute = { ...T.mute, ...(X.mute || {}) };
      else if (X[g] == null) X[g] = T[g];
    });
  });
  keys.forEach(g => delete T[g]);
}
function tileEdit(pos) {
  const F = songOrder(),
    id = BLOCKS[F[pos]].id;
  tileMigrate(id);
  S.tileSet = S.tileSet || {};
  const key = tileKey(pos);
  return (S.tileSet[key] = S.tileSet[key] || {});
}
const tileBusy = X =>
  Object.keys(X).some(q =>
    q === 'mute' || q === 'mv' || q === 'sw' ? Object.keys(X[q] || {}).length : X[q] !== 'auto'
  );
const tileChanged = pos =>
  tileBusy(tileAt(pos)) || (BLOCKS[songOrder()[pos]] && blkChanged(BLOCKS[songOrder()[pos]].id));
/* the settings that act on the tile at pos (the block's own plus the tile's) */
function blkSetAt(pos) {
  const was = S._tilePos;
  S._tilePos = pos;
  try {
    return blkSet(BLOCKS[songOrder()[pos]].id);
  } finally {
    S._tilePos = was;
  }
}
/* names for the pack's moves, as a musician would say them */
const MV_NAME = {
  sweepRiser: 'filter opens + riser',
  loopShrink: 'the loop shrinks',
  sweepUp: 'filter opens',
  rollRiser: 'snare roll + riser',
  strRun: 'string run',
  crash4: 'crash on every beat',
  stripDown: 'strip to the hats',
  riser: 'riser',
  stringSwell: 'string swell',
  washBuild: 'reverb wash',
  lighten: 'the beat thins out',
  kickDrop: 'the kick drops out',
  revSnare: 'reverse snare',
  snareBuild: 'snare break',
  bigFilter: 'big filter + kick out',
  hookTease: 'hook tease',
  halfTime: 'half time',
  chime: 'chime shimmer',
  timp: 'timpani roll',
  kickHook: 'kick out, hook alone',
  filterSlam: 'filter slams open',
  clapStack: 'clap stack',
  stab: 'string stab',
  seqIn: 'the sequencer alone first',
  octDrop: 'bass an octave down',
  dubDrop: 'dub drop',
  boom: 'sub boom',
  kickClap: 'kick + clap',
  bassUp: 'the bass up front',
  chordHit: 'chord hit',
  softLand: 'soft landing',
  crash: 'crash',
  voxHit: 'vocal hit',
  gap: 'a beat of silence',
  dub: 'echo throw',
  filterDown: 'filter closes',
  powerDown: 'band stop' /* v1.451 the tape stop is gone: the band stops together */,
  thinOut: 'thins out',
  stutter: 'a breath' /* v1.451 the stutter chop is gone: a breath before the bar */,
  hatRoll: 'hat roll',
  pickup: 'pickup',
  tom: 'tom fill',
  laser: 'laser',
  conga: 'conga fill',
  cowbell: 'cowbell',
  clapRoll: 'clap roll',
  kickRoll: 'kick roll',
  rimRoll: 'rim roll',
  snareRoll: 'snare roll',
  noKick: 'kick out',
  thin: 'thinner beat',
  ghost: 'ghost notes',
  flip: 'groove B half',
  midFill: 'a fill halfway',
  rollEnd: 'a roll at the end',
  hatBreak: 'the hats rest',
  hookUp: 'hook an octave up'
};
const mvName = id =>
  MV_NAME[id] ||
  String(id)
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase();
const PART_NAME = {
  bass: 'bass',
  keys: 'chords',
  chank: 'guitar',
  lead: 'hook',
  hstr: 'answer' /* the layer's one name (UI audit Phase 1): move lines read "answer in", "answer solo" */,
  perc: 'percussion',
  drums: 'drums'
};
/* every pack's own builds, landings, ways down and fills: a swap offers the pack's own first, then the others' */
function mvPool(kind, mine) {
  const all = [];
  PACKS.forEach(p => (p[kind] || []).forEach(x => x && !all.includes(x) && all.push(x)));
  return [...new Set([...(mine || []).filter(Boolean), ...all])];
}
/* what the pack does on the tile at pos: planned once with nothing switched off, so a move you switched off still shows (unticked).
   Each row: id (the switch in mv / sw), what it says, and for a swappable one the choices and the pack's own pick */
function tileMoves(pos) {
  const F = songOrder(),
    k = F[pos],
    pk = curPack();
  if (!pk || k == null || S.packMoves === false) return [];
  const keep = { mode: S.mode, auto: S.auto, songPos: S.songPos, visits: S.visits },
    vis = {};
  for (let i = 0; i <= pos; i++) vis[F[i]] = (vis[F[i]] || 0) + 1;
  let P = [];
  S.mode = 'track';
  S.auto = true;
  S.songPos = pos;
  S.visits = vis;
  S._tilePos = pos;
  S._tileBare = 1;
  try {
    P = blockPlan(k, vis[k] - 1);
  } catch (e) {
    quiet(e);
  } finally {
    Object.assign(S, keep);
    S._tilePos = null;
    S._tileBare = 0;
  }
  const rows = [],
    add = (id, text, pool, def) => rows.push({ id, text, pool, def }),
    has = f => P.some(b => b[f]),
    one = f => (P.find(b => b[f]) || {})[f];
  /* the way in, from the block before */
  const k0 = pos > 0 ? F[pos - 1] : null;
  if (k0 != null && k0 !== k) {
    const up = k === 6 && k0 !== 5 ? 1 : blockEnergy(k) - blockEnergy(k0),
      big = k === 6 || (k0 === 5 && k === 4);
    if (up > 0) {
      add(
        'in',
        'Way in',
        mvPool('build', pk.build),
        k0 === 5 ? pk.build[1] || pk.build[0] : (big && pk.build[1]) || pk.build[0]
      );
      add('land', 'Landing', mvPool('drop', pk.drop), (big && pk.drop[1]) || pk.drop[0]);
    } else if (up < 0) add('in', 'Way down', mvPool('down', pk.down), (k !== 5 && pk.down[1]) || pk.down[0]);
  }
  const dev = one('hookDev');
  if (dev)
    add(
      'hook',
      {
        sketch: 'Hook: a sketch, the first time',
        grow: 'Hook grows behind the filter',
        harm: 'Hook: harmony and echo throws'
      }[dev] || 'Hook develops'
    );
  const run = one('run');
  if (run)
    add(
      'run',
      run === 'add'
        ? 'This time: the other verse and strings'
        : k === 4 || k === 6
          ? 'This time: hook rests 4 bars, strings play'
          : 'This time: percussion rests, groove switches halfway'
    );
  if (has('verseLine') && S.walk.cur.hstr && S.walk.cur.lead) add('verse', 'Strings play the hook, simplified');
  if ((k === 2 || k === 3) && P.slice(4).some(b => b.hook)) add('vhook', 'Hook comes in halfway');
  if (has('arpE') && hookKind() === 'arp') add('arp', 'Arp follows the song');
  if (has('bassLock')) add('lock', 'Bass locks onto the hook');
  const hs = one('halfShift');
  if (hs) add('shift', (PART_NAME[hs] || hs).replace(/^./, c => c.toUpperCase()) + ' half a beat late');
  if (has('strDbl')) add('strdbl', 'Strings double the hook');
  if (has('soloLead')) add('solo', 'A solo instead of the hook');
  const hd = one('hand');
  if (hd) add('hand', 'Filter ride on the ' + (PART_NAME[hd.p] || hd.p));
  if (has('fx')) add('fx', 'Effect: ' + ((BS_GROUPS.find(q => q[0] === 'fx')[2].find(o => o[0] === one('fx')) || [])[1] || mvName(one('fx'))).toLowerCase());
  if (has('clapAlong') || has('clapLand')) add('party', 'Clap-along');
  if (has('midMv')) add('mid', 'The beat breathes once: ' + mvName(Array.isArray(pk.mid) ? pk.mid[0] : pk.mid));
  const va = one('vary');
  if (va) add('vary', 'Repeat details: ' + va.split('+').map(mvName).join(' + '));
  if (k === 7 && has('echoOut')) add('echo', 'Echo out at the end');
  if (k === 5 && P[3] && P[3].hush && P[2] && P[2].riser) add('falseDrop', 'A false drop in bar 4');
  if (k === 5 && P[7] && P[7].teaseHook) add('tease', 'Hook teased alone in the last bar');
  const fl = P.find(b => b.tomFill || b.fill);
  if (fl) add('fill', 'Fill', mvPool('fill', pk.fill), fl.tomFill ? 'tom' : fl.fill);
  if (k === 6 && vis[6] >= 2 && (pk.sig === 'keyUp' || PACK_KEYUP[pk.id])) add('key', 'Key up a whole tone');
  return rows;
}
/* the song screen stays clean: under the tiles only the selected tile, LOOP and EDIT; the editor is its own screen (tileSheet) */
function blkPanel() {
  const box = $('#blkPanel');
  if (!box) return;
  box.textContent = '';
  pbPanelRefresh();
  if (!songOrder().length) return;
  const { r, pos, k } = tileSel(),
    B = BLOCKS[k];
  if (!B) return;
  const head = el('div', 'bshead'),
    /* FIX BATCH 3 (test drive, 2026-12-22): the state in words — the button's 'on' tint in this
       panel is a 10% wash (style.css), which read as no state at all; the word carries it now */
    lp = btn(S.loopBlk ? '↻ LOOPING' : '↻ LOOP TILE', () => loopBlkToggle()),
    ed = btn('✎ EDIT TILE', () => tileSheet(), 'gold');
  if (S.loopBlk) lp.classList.add('on');
  let ch = false;
  for (let q = 0; q < r.n; q++) ch = ch || tileChanged(r.at + q);
  if (ch) ed.classList.add('has');
  /* BAND B: who plays in the selected tile, as a faces row under the tile's
     name (the tiles themselves keep their letter chips — faces at chip size
     would be blobs). Lola covers hook and vocals, Mambo covers perc + loop. */
  const bsfaces = el('div', 'bsfaces'),
    seenF = new Set();
  /* the same players as on the tile itself (its own plan): the row left out a part that comes in halfway */
  const wl = tileWhoL(tileWho(k, tilePlanAt(k, r.at)));
  (wl.length ? wl.map(q => [q]) : tileParts(k)).forEach(([q]) => {
    const fp = BAND_FACE[q];
    if (!fp || seenF.has(fp)) return;
    seenF.add(fp);
    bsfaces.append(bandFaceEl(q, 'bsface'));
  });
  head.append(el('b', '', S.selName || B.name), lp, ed);
  const brow = el('div', 'bshead brow');
  brow.append(
    btn('MOVES ' + Math.round(((S.bAB === 'A' ? S.bLiftSaved : S.bLift) ?? 1) * 100) + '%', () => {
      songPushHist(); /* UI audit Phase 5: a song edit */
      const steps = [1, 0.75, 0.5, 0.25, 0],
        cur = (S.bAB === 'A' ? S.bLiftSaved : S.bLift) ?? 1,
        next = steps[(steps.indexOf(cur) + 1) % steps.length];
      if (S.bAB === 'A') S.bLiftSaved = next;
      else S.bLift = next;
      refreshB();
      saveSoon();
      blkPanel();
    }),
    btn(
      {
        ALL: 'IN: ALL PARTS',
        DRUMS: 'IN: ONLY DRUMS',
        BASS: 'IN: ONLY BASS',
        CHORDS: 'IN: ONLY CHORDS'
      }[S.bPartMode || 'ALL'],
      () => {
        songPushHist(); /* UI audit Phase 5: a song edit */
        const m = ['ALL', 'DRUMS', 'BASS', 'CHORDS'];
        S.bPartMode = m[(m.indexOf(S.bPartMode || 'ALL') + 1) % m.length];
        S.bParts =
          S.bPartMode === 'ALL'
            ? null
            : {
                drums: S.bPartMode === 'DRUMS',
                perc: S.bPartMode === 'DRUMS',
                bass: S.bPartMode === 'BASS',
                keys: S.bPartMode === 'CHORDS',
                chank: S.bPartMode === 'CHORDS'
              };
        refreshB();
        saveSoon();
        blkPanel();
      }
    ),
    btn('MOVES: ' + ((S.bAB || 'B') === 'B' ? 'ON' : 'OFF'), () => {
      if ((S.bAB || 'B') === 'B') {
        S.bLiftSaved = S.bLift ?? 1;
        S.bLift = 0;
        S.bAB = 'A';
      } else {
        S.bLift = S.bLiftSaved ?? 1;
        S.bAB = 'B';
      }
      refreshB();
      saveSoon();
      blkPanel();
    }),
    btn('🎲 OTHER MOVES', () => {
      S.bSeed = (S.bSeed || 0) + 1;
      refreshB();
      saveSoon();
      blkPanel();
    })
  );
  /* v1.723 the song's shape, real plan heights in section colours (was a rainbow bar) */
  const shape = songShape();
  const bSay =
    'What this verse does differently: extra moves' +
    ((S.bPartMode || 'ALL') === 'ALL'
      ? ', in every part.'
      : '; only ' +
        { DRUMS: 'drums and perc', BASS: 'the bass', CHORDS: 'chords and guitar' }[S.bPartMode] +
        ' get them.') +
    ((S.bAB || 'B') === 'A' ? ' They are off now.' : '');
  box.append(
    shape,
    el('p', 'laddersay', shape.dataset.say || ''),
    head,
    bsfaces,
    /* v1.818 the B controls only under a VERSE B tile: they change nothing anywhere else */
    ...(k === 3 ? [brow, el('p', 'bsay', bSay)] : [])
  );
  songTilesTick();
}
function tileSheet(tab) {
  ensureAudio();
  S.tileEd = true;
  S.tileTab = tab || 'quick';
  S.loopBlk = true; /* v1.627 tile loops while editing */
  sheet(b => {
    const w = el('div');
    w.id = 'tileEd';
    b.append(w);
    tileEditor(w);
  });
}
/* the tile editor: PARTS and what the pack does here on the first page; MORE opens the other settings */
/* EDIT TILE pictures: every option draws what it does to this tile's 8 bars, in the
   skyline language of the arrange tiles (one column per bar, part colours, gold = the
   thing that changes). A label alone never has to carry the meaning. */
const BS_SAY = {
  'vox:auto': 'as the song planned',
  'vox:none': 'no singing here',
  'vox:hookonly': 'only the hook vocal',
  'vox:chop': 'voice cut into chops',
  'vox:echo': 'last word echoes out',
  'vox:rev': 'swells reversed into next',
  'hook:auto': 'as the song planned',
  'hook:off': 'hook rests this tile',
  'hook:on': 'hook plays every bar',
  'hook:alt': 'hook every other bar',
  'hook:oct': 'hook an octave higher',
  'hook:bloom': 'longer, opens, more echo',
  'filt:auto': 'the pack rides it',
  'filt:open': 'bright, all the way open',
  'filt:closed': 'muffled, underwater',
  'filt:up': 'opens up over the tile',
  'filt:down': 'closes down over the tile',
  'filt:wobble': 'filter wobbles in time',
  'filt:hpup': 'bass thins away upward',
  'filt:hpdown': 'bass comes back down',
  'filt:hpthin': 'thin, no low end',
  'fx:auto': 'the pack decides',
  'fx:flanger': 'a sweeping whoosh',
  'fx:phaser': 'a swirling shimmer',
  'fx:hatsph': 'hats shimmer and phase',
  'fx:off': 'no effect here',
  'chd:auto': 'the groove’s own chords',
  'chd:bridge': 'other chords, same key; hook and strings rest',
  'party:auto': 'the pack decides',
  'party:clap': 'claps join the beat',
  'party:off': 'no clap-along',
  'bass:auto': 'bass as planned',
  'bass:lastout': 'bass drops the last bar',
  'bass:oct': 'bass an octave lower',
  'bass:late': 'bass enters halfway',
  'bass:off': 'no bass this tile',
  'drums:auto': 'the kit as the pack plays it',
  'drums:thin': 'a thinner beat',
  'drums:hats': 'only the hats tick',
  'drums:half': 'half-time, wide and slow',
  'drums:nokick': 'kick out, beat floats',
  'drums:four': 'kick alone, four on floor',
  'drums:ride': 'ride cymbal on top',
  'build:auto': 'the pack builds it',
  'build:none': 'no build, straight in',
  'build:loopShrink': 'loop shrinks to a buzz',
  'build:chime': 'chimes sparkle upward',
  'build:timp': 'timpani roll grows',
  'build:riser': 'a riser lifts into it',
  'build:snareBuild': 'snare roll builds up',
  'build:kickDrop': 'kick drops, then lands',
  'build:sweepUp': 'filter opens into it',
  'build:stripDown': 'strips down to the hats',
  'build:crash4': 'crash on every beat',
  'build:hookTease': 'hook teased at the end',
  'build:stringSwell': 'strings swell into it',
  'build:halfTime': 'half-time before it lands',
  'build:lighten': 'beat thins out, then lands',
  'end:auto': 'the pack ends it',
  'end:tom': 'tom fill rolls down',
  'end:roll': 'snare roll into the next',
  'end:clap': 'clap roll at the end',
  'end:kick': 'kick drops the last bar',
  'end:crash4': 'crash on every beat',
  'end:gap': 'a beat of silence',
  'end:riser': 'riser into the next tile',
  'end:rev': 'reverse cymbal sucks in',
  'trans:auto': 'as the song planned',
  'trans:cut': 'hard cut, no tail',
  'trans:filter': 'filter closes into next',
  'trans:echo': 'echo throws into next',
  'trans:fade': 'band stops, tape-style',
  'key:auto': 'the pack decides',
  'key:up': 'everything up a whole tone',
  'key:home': 'back to the home key',
  'rep:auto': 'as many as the form says',
  'rep:1': 'this tile once',
  'rep:2': 'this tile twice in a row',
  'rep:3': 'this tile three times'
};
/* v1.819 TILE EDITOR PICTURES v2 (Wim: "a good starting point, not there yet"): one language for every
   option — a faint strip of the tile's 8 bars along the bottom, and ONE clear symbol above it for what the option
   does (filter curves, a microphone, kick circles, hat crosses, crash stars, toms falling, a key step). Lookalikes
   split apart (RISER vs FILTER OPENS, STRIP TO HATS vs BEAT THINS OUT, TIMPANI vs SNARE); PACK is a small disco
   ball; shapes keep their proportions (no preserveAspectRatio none). Mockup: tools/tile-icons/. */
function bsPic(g, v) {
  const GOLD = '#e9b949', RED = '#e4572e', INK = 'rgba(243,230,208,0.82)', DIM = 'rgba(243,230,208,0.26)',
    C = (typeof COL !== 'undefined' && COL) || {};
  let s = '';
  const P = (d, c, w, o) => (s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round"${o ? ` stroke-opacity="${o}"` : ''}/>`);
  const F = (d, c, o) => (s += `<path d="${d}" fill="${c}" fill-opacity="${o == null ? 0.95 : o}"/>`);
  const R = (x, y, w, h, c, o, r) => (s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 1.4 : r}" fill="${c}" fill-opacity="${o == null ? 0.95 : o}"/>`);
  const O = (x, y, r, c, o) => (s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity="${o == null ? 0.95 : o}"/>`);
  const ring = (x, y, r, c, w) => (s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w || 1.8}"/>`);
  const star = (x, y, r, c) => { let d = ''; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; d += `M${x - r * Math.cos(a)},${y - r * Math.sin(a)}L${x + r * Math.cos(a)},${y + r * Math.sin(a)}`; } P(d, c, 1.8); };
  const tile = (on, c) => { for (let i = 0; i < 8; i++) R(i * 10 + 1.5, 27, 7, 3, on && on[i] ? c || INK : DIM, on && on[i] ? 0.9 : 1, 1); };
  const bars = (hs, c, o) => hs.forEach((h, i) => h > 0 && R(i * 10 + 1.5, 25 - h, 7, h, Array.isArray(c) ? c[i] : c, o));
  const arrow = (x1, y1, x2, y2, c) => { P(`M${x1},${y1}L${x2},${y2}`, c); const a = Math.atan2(y2 - y1, x2 - x1), L = 5; P(`M${x2 - L * Math.cos(a - 0.55)},${y2 - L * Math.sin(a - 0.55)}L${x2},${y2}L${x2 - L * Math.cos(a + 0.55)},${y2 - L * Math.sin(a + 0.55)}`, c); };
  const cross = () => { P('M26,5L54,23M54,5L26,23', RED, 2.6); };
  const mic = (x, c) => { R(x - 3.5, 3, 7, 12, c, 0.95, 3.5); P(`M${x - 6},11Q${x - 6},19 ${x},19Q${x + 6},19 ${x + 6},11M${x},19L${x},23`, c, 1.8); };
  const sine = (y, a, n, c, w, x0, x1) => { x0 = x0 || 4; x1 = x1 || 76; let d = ''; for (let k = 0; k <= 60; k++) { const x = x0 + ((x1 - x0) * k) / 60; d += (k ? 'L' : 'M') + x.toFixed(1) + ',' + (y + a * Math.sin((k / 60) * n * 2 * Math.PI)).toFixed(1); } P(d, c, w); };
  const lp = (knee, c, w) => P(`M4,8L${knee},8Q${knee + 8},8 ${knee + 14},22L${Math.min(knee + 18, 76)},24`, c, w); /* low-pass: flat, then falls */
  const hp = (knee, c, w) => P(`M${Math.max(knee - 18, 4)},24L${knee - 14},22Q${knee - 8},8 ${knee},8L76,8`, c, w); /* high-pass: rises, then flat */
  const k = g + ':' + v;
  if (v === 'auto') { /* the pack decides: the tile with a small disco-ball sparkle */
    tile([1, 1, 1, 1, 1, 1, 1, 1], DIM);
    ring(40, 13, 8, GOLD, 1.8); P('M32,13L48,13M40,5L40,21', GOLD, 1.2, 0.7); P('M34.5,8.5Q40,11 45.5,8.5M34.5,17.5Q40,15 45.5,17.5', GOLD, 1.1, 0.7);
    star(55, 6, 3, GOLD); star(25, 20, 2.4, GOLD);
  } else if (g === 'rep') {
    const n = +v;
    tile(null);
    for (let j = 0; j < n; j++) R(40 - (n * 22 - 4) / 2 + j * 22, 5, 18, 16, GOLD, 0.9, 3);
    for (let j = 0; j < n - 1; j++) { const x = 40 - (n * 22 - 4) / 2 + j * 22 + 18; P(`M${x + 0.5},13L${x + 3.5},13`, INK, 1.6); }
  } else if (['vox:none', 'hook:off', 'bass:off', 'fx:off', 'party:off'].includes(k)) {
    tile(null);
    if (g === 'vox') mic(40, INK); else if (g === 'hook') bars([0, 10, 14, 10, 14, 10, 14, 0], C.lead || GOLD, 0.5); else if (g === 'bass') bars([8, 8, 8, 8, 8, 8, 8, 8], C.bass || GOLD, 0.45); else sine(13, 5, 2, INK, 2);
    cross();
  } else if (g === 'chd') {
    bars([9, 9, 9, 9, 9, 9, 9, 9], DIM);
    if (v !== 'auto') bars([15, 20, 12, 18, 15, 20, 12, 18], GOLD, 0.95);
    else bars([12, 12, 12, 12, 12, 12, 12, 12], INK, 0.8);
  } else if (g === 'key') {
    tile(null);
    if (v === 'up') { P('M6,20L38,20L38,8L74,8', GOLD, 2.6); arrow(32, 18, 37, 10, GOLD); }
    else { P('M6,8L38,8L38,20L74,20', GOLD, 2.6); F('M58,20L66,13L74,20L74,24L58,24Z', GOLD, 0.9); } /* back down to the home key: a little house */
  } else if (g === 'party') {
    tile([0, 1, 0, 1, 0, 1, 0, 1], GOLD);
    [15, 35, 55, 75].forEach(x => { O(x, 13, 3, GOLD); for (let a = 0; a < 6; a++) { const t = (a * Math.PI) / 3; P(`M${x + 5 * Math.cos(t)},${13 + 5 * Math.sin(t)}L${x + 8 * Math.cos(t)},${13 + 8 * Math.sin(t)}`, GOLD, 1.5); } });
  } else if (g === 'fx') {
    tile(null);
    if (v === 'flanger') { sine(13, 7, 1.5, GOLD, 2.8, 4, 76); sine(13, 7, 1.5, INK, 1.4, 12, 84); F('M4,13L76,13', GOLD, 0); } /* the jet: the sound and its own delayed copy sweeping past each other */
    else if (v === 'phaser') { sine(13, 7, 2, GOLD, 2.2); [13, 31, 49, 67].forEach(x => O(x, 13 + 7 * Math.sin(((x - 4) / 72) * 4 * Math.PI), 3, GOLD)); }
    else if (v === 'hatsph') { sine(13, 6, 1, GOLD, 1.6, 4, 76); [8, 18, 28, 38, 48, 58, 68, 76].forEach(x => { const y = 13 + 6 * Math.sin(((x - 4) / 72) * 2 * Math.PI); P(`M${x - 2.6},${y - 2.6}L${x + 2.6},${y + 2.6}M${x + 2.6},${y - 2.6}L${x - 2.6},${y + 2.6}`, C.perc || INK, 2); }); } /* the hats ride the phaser's sweep */
  } else if (g === 'vox') {
    tile(null);
    if (v === 'hookonly') { mic(16, INK); bars([0, 0, 0, 14, 0, 14, 0, 14], C.lead || GOLD); }
    else if (v === 'chop') { mic(14, INK); [30, 42, 54, 66].forEach(x => R(x, 6, 7, 14, INK, 0.9)); }
    else if (v === 'echo') { mic(14, INK); [[34, 1], [50, 0.6], [66, 0.32]].forEach(([x, o]) => R(x - 3, 8, 6, 12, INK, o)); }
    else if (v === 'rev') { mic(66, INK); F('M8,20L52,6L52,20Z', INK, 0.55); arrow(50, 23, 10, 23, GOLD); }
  } else if (g === 'hook') {
    const L = C.lead || GOLD;
    if (v === 'on') { tile([1, 1, 1, 1, 1, 1, 1, 1], L); sine(12, 5, 2.5, L, 2.6); }
    else if (v === 'alt') { tile([1, 0, 1, 0, 1, 0, 1, 0], L); [6, 26, 46, 66].forEach(x => sine(12, 5, 0.6, L, 2.4, x, x + 14)); }
    else if (v === 'oct') { tile([1, 1, 1, 1, 1, 1, 1, 1], L); sine(17, 3, 2.5, L, 1.6, 4, 48); sine(7, 3, 2.5, L, 2.6, 32, 76); arrow(44, 18, 44, 6, GOLD); }
    else if (v === 'bloom') { tile([1, 1, 1, 1, 1, 1, 1, 1], L); F('M4,13L30,9L76,3L76,23L30,17Z', L, 0.35); sine(13, 2.5, 3, L, 2.2); }
  } else if (g === 'filt') {
    tile(null);
    if (v === 'open') lp(64, GOLD, 2.6);
    else if (v === 'closed') lp(14, GOLD, 2.6);
    else if (v === 'up') { lp(14, DIM, 1.8); lp(58, GOLD, 2.6); arrow(22, 16, 52, 16, GOLD); }
    else if (v === 'down') { lp(58, DIM, 1.8); lp(14, GOLD, 2.6); arrow(56, 16, 26, 16, GOLD); }
    else if (v === 'wobble') { lp(36, DIM, 1.6); sine(12, 6, 3, GOLD, 2.4); }
    else if (v === 'hpup') { hp(20, DIM, 1.8); hp(62, GOLD, 2.6); arrow(26, 18, 54, 18, GOLD); }
    else if (v === 'hpdown') { hp(62, DIM, 1.8); hp(20, GOLD, 2.6); arrow(54, 18, 26, 18, GOLD); }
    else if (v === 'hpthin') hp(46, GOLD, 2.6);
  } else if (g === 'bass') {
    const B = C.bass || GOLD;
    if (v === 'lastout') { bars([10, 10, 10, 10, 10, 10, 10, 0], B); P('M74,8L74,24', RED, 2.4); }
    else if (v === 'oct') { tile([1, 1, 1, 1, 1, 1, 1, 1], B); P('M4,7L30,7', B, 2.6, 0.4); P('M30,7L36,20L76,20', B, 2.8); arrow(52, 4, 52, 15, GOLD); }
    else if (v === 'late') { bars([0, 0, 0, 0, 12, 12, 12, 12], B); arrow(6, 13, 36, 13, GOLD); }
  } else if (g === 'drums') {
    const D = C.drums || GOLD, H = C.perc || GOLD;
    tile(null);
    const kick = (x, o) => O(x, 17, 6, D, o), sn = (x) => R(x - 5, 8, 10, 4, INK, 0.9, 2), hat = (x, o) => P(`M${x - 4},5L${x + 4},5`, H, 2.4, o);
    if (v === 'thin') { kick(15); kick(55); }
    else if (v === 'hats') [6, 16, 26, 36, 46, 56, 66, 75].forEach(x => P(`M${x - 2.6},10L${x + 2.6},16M${x + 2.6},10L${x - 2.6},16`, H, 2));
    else if (v === 'half') { kick(15); sn(55); [15, 35, 55, 75].forEach(x => hat(x, 0.7)); }
    else if (v === 'nokick') { sn(30); sn(70); [10, 50].forEach(x => { ring(x, 15, 6, D, 1.4); P(`M${x - 6},21L${x + 6},9`, RED, 2.2); }); }
    else if (v === 'four') [10, 30, 50, 70].forEach(x => kick(x));
    else if (v === 'ride') { s += `<ellipse cx="14" cy="10" rx="11" ry="3.2" transform="rotate(-12 14 10)" fill="${GOLD}" fill-opacity="0.9"/>`; P('M14,12L14,24', INK, 1.6); [30, 36, 42, 48, 54, 60, 66, 72].forEach((x, i) => O(x, i % 2 ? 9 : 7, 2, GOLD)); [34, 54].forEach(x => O(x, 19, 4.5, D, 0.55)); } /* the ride cymbal and its 8ths over the beat */
  } else if (g === 'build') {
    tile(null);
    if (v === 'none') P('M6,14L74,14', DIM, 2); /* nothing: a flat line, straight in */
    else if (v === 'riser') F('M4,23L76,3L76,23Z', GOLD, 0.85); /* noise riser: a rising wedge */
    else if (v === 'sweepUp') { lp(10, DIM, 1.6); lp(60, GOLD, 2.6); arrow(18, 18, 54, 18, GOLD); }
    else if (v === 'stringSwell') { F('M4,14L76,3L76,23Z', C.hstr || GOLD, 0.85); }
    else if (v === 'snareBuild') { let x = 4, gap = 12; while (x < 77) { R(x, 9, 2.2, 10, INK, 0.9, 0.8); x += gap; gap = Math.max(2.6, gap * 0.72); } } /* hits get closer: a roll */
    else if (v === 'clap') { let x = 4, gap = 13; while (x < 75) { F(`M${x},18L${x + 2},8L${x + 4},18Z`, GOLD); x += gap; gap = Math.max(4.5, gap * 0.75); } }
    else if (v === 'timp') [6, 16, 26, 36, 46, 56, 66, 74].forEach((x, i) => O(x, 14, 1.6 + i * 0.75, C.drums || GOLD, 0.5 + i * 0.06));
    else if (v === 'kickDrop') { [8, 22, 36, 50].forEach(x => O(x, 15, 5, C.drums || GOLD)); arrow(66, 4, 66, 22, RED); }
    else if (v === 'stripDown') { [[C.hstr, 22], [C.keys, 38], [C.bass, 54]].forEach(([c, x2], i) => P(`M4,${5 + i * 5}L${x2},${5 + i * 5}`, c || INK, 2.6)); [58, 64, 70, 76].forEach(x => P(`M${x - 2},18L${x + 2},22M${x + 2},18L${x - 2},22`, C.perc || INK, 1.6)); }
    else if (v === 'lighten') { [[C.hstr, 44], [C.keys, 56], [C.bass, 76], [C.drums, 76]].forEach(([c, x2], i) => P(`M4,${5 + i * 5}L${x2},${5 + i * 5}`, c || INK, 2.6, i < 2 ? 0.5 : 1)); }
    else if (v === 'crash4') [10, 30, 50, 70].forEach(x => star(x, 12, 7, GOLD));
    else if (v === 'hookTease') { P('M6,14L56,14', DIM, 2); sine(12, 5, 1, C.lead || GOLD, 2.6, 60, 76); }
    else if (v === 'halfTime') { O(12, 15, 6, C.drums || INK); R(46, 12, 14, 5, INK, 0.95, 2); P('M24,15L40,15', DIM, 1.6); P('M64,15L76,15', DIM, 1.6); } /* one kick, one snare: the beat at half speed */
    else if (v === 'chime') [8, 22, 36, 50, 64, 76].forEach((x, i) => star(x, 21 - i * 3.3, 2.6 + i * 0.25, GOLD));
    else if (v === 'loopShrink') { R(4, 8, 32, 12, INK, 0.85, 2); R(39, 8, 16, 12, INK, 0.85, 2); R(58, 8, 8, 12, INK, 0.85, 2); R(69, 8, 4, 12, INK, 0.85, 1); R(75, 8, 2, 12, INK, 0.85, 0.6); }
  } else if (g === 'end' || g === 'trans') {
    const tail = on => tile(on || [1, 1, 1, 1, 1, 1, 1, 0]);
    if (v === 'none') { tail([1, 1, 1, 1, 1, 1, 1, 1]); P('M6,14L74,14', DIM, 2); }
    else if (v === 'tom') { tail(); [[50, 8], [58, 11], [66, 14], [74, 17]].forEach(([x, y]) => O(x, y, 3.6, C.drums || GOLD)); P('M6,14L40,14', DIM, 2); }
    else if (v === 'roll') { tail(); P('M6,14L44,14', DIM, 2); let x = 48, gap = 7; while (x < 77) { R(x, 9, 2, 10, INK, 0.95, 0.8); x += gap; gap = Math.max(2.4, gap * 0.7); } }
    else if (v === 'clap') { tail(); P('M6,14L44,14', DIM, 2); [48, 56, 63, 69, 74].forEach(x => F(`M${x},18L${x + 2},8L${x + 4},18Z`, GOLD)); }
    else if (v === 'kick') { tail(); P('M6,14L50,14', DIM, 2); O(68, 14, 7, C.drums || GOLD); }
    else if (v === 'crash4') { tail([1, 1, 1, 1, 1, 1, 1, 1]); [10, 30, 50, 70].forEach(x => star(x, 12, 7, GOLD)); }
    else if (v === 'gap') { tail(); P('M6,14L56,14', INK, 2.6); R(60, 4, 16, 20, RED, 0.25, 2); P('M60,4L60,24', RED, 2); }
    else if (v === 'riser') { tail(); F('M36,23L76,3L76,23Z', GOLD, 0.85); P('M6,14L32,14', DIM, 2); }
    else if (v === 'rev') { tail(); F('M36,3L76,23L36,23Z', GOLD, 0.0); F('M36,23L76,4L76,23Z', GOLD, 0.25); P('M36,23Q60,22 76,4', GOLD, 2.4); P('M6,14L32,14', DIM, 2); }
    else if (v === 'cut') { tail([1, 1, 1, 1, 1, 1, 1, 1]); P('M6,14L66,14', INK, 2.6); P('M70,2L70,26', RED, 3); }
    else if (v === 'filter') { tail(); lp(54, DIM, 1.6); lp(14, GOLD, 2.6); arrow(56, 16, 26, 16, GOLD); }
    else if (v === 'echo') { tail(); [[44, 1, 16], [56, 0.6, 12], [66, 0.38, 9], [74, 0.2, 6]].forEach(([x, o, h]) => R(x - 3, 14 - h / 2, 6, h, GOLD, o)); P('M6,14L36,14', DIM, 2); }
    else if (v === 'fade') { tail(); F('M4,4L76,22L76,24L4,24Z', INK, 0.4); P('M4,4L76,22', INK, 2.2); }
    if (g === 'trans') arrow(64, 2, 78, 2, DIM);
  } else tile(null);
  return '<svg viewBox="0 0 80 32" aria-hidden="true">' + s + '</svg>';
}

/* one option card: picture, name, plain sentence */
function bsCard(g, v, label, fn) {
  const x = btn('', fn);
  x.classList.add('bscard');
  const pic = el('span', 'bspic');
  pic.innerHTML = bsPic(g, v);
  x.append(pic, el('b', 'bsname', label), el('small', 'bssay', BS_SAY[g + ':' + v] || ''));
  return x;
}
/* a part on this tile: its 8 bars in its colour — full, every other, or silent */
function bsPartPic(p, st) {
  let s = '';
  for (let i = 0; i < 8; i++) {
    const on = st === 'on' || (st === 'thin' && i % 2 === 0);
    s +=
      '<rect x="' +
      (i * 10 + 1.5) +
      '" y="' +
      (on ? 6 : 24) +
      '" width="7" rx="1.5" height="' +
      (on ? 20 : 3) +
      '" fill="' +
      (p === 'smp' ? '#f3e6d0' : COL[p] || COL.vox) +
      '" fill-opacity="' +
      (on ? 0.95 : 0.3) +
      '"/>';
  }
  return '<svg viewBox="0 0 80 32" preserveAspectRatio="none" aria-hidden="true">' + s + '</svg>';
}
/* the band as dots in part colours: the vamp behind medium, everyone else small
   and dim — and since v1.751 (BAND A) the soloist steps forward as their drawn
   face over their dot, gold-ringed: who solos, at a glance */
function bsSoloPic(id) {
  const band = ['drums', 'perc', 'bass', 'chank', 'keys', 'lead', 'hstr'],
    vamp = id === 'bass' ? ['drums', 'perc', 'keys'] : ['drums', 'perc', 'bass'];
  let s = '';
  band.forEach((p, i) => {
    const x = 8 + i * 11,
      solo = p === id,
      back = id !== 'none' && vamp.includes(p);
    s +=
      '<circle cx="' +
      x +
      '" cy="16" r="' +
      (solo ? 6.4 : back || id === 'none' ? 4.6 : 3) +
      '" fill="' +
      COL[p] +
      '" fill-opacity="' +
      (id === 'none' || solo || back ? 0.95 : 0.35) +
      '"/>';
  });
  let h = '<svg viewBox="0 0 80 32" aria-hidden="true">' + s + '</svg>';
  if (id !== 'none' && band.includes(id)) {
    const i = band.indexOf(id);
    h += '<span class="bandface soloface sf' + i + '"><img src="' + bandSrc(id) + '" alt=""></span>';
  }
  return '<span class="solopic">' + h + '</span>';
}
/* where in the tile a pack move happens: start, all through, or the last bar */
function bsMovePic(id) {
  const GOLD = '#e9b949',
    DIM = 'rgba(243,230,208,0.3)';
  let s = '';
  const bar = (i, h, fill, op) => {
    s +=
      '<rect x="' +
      (i * 10 + 1.5) +
      '" y="' +
      (30 - h) +
      '" width="7" rx="1.5" height="' +
      h +
      '" fill="' +
      fill +
      '" fill-opacity="' +
      (op == null ? 0.95 : op) +
      '"/>';
  };
  const all = (h, fill) => {
    for (let i = 0; i < 8; i++) bar(i, h, fill || GOLD);
  };
  if (id === 'in') for (let i = 0; i < 8; i++) bar(i, i < 3 ? 8 + i * 7 : 22, i < 3 ? GOLD : DIM);
  else if (id === 'land') {
    bar(0, 26, GOLD);
    for (let i = 1; i < 8; i++) bar(i, 16, DIM);
  } else if (id === 'fill') {
    for (let i = 0; i < 7; i++) bar(i, 14, DIM);
    bar(7, 26, GOLD);
  } else if (id === 'mid') for (let i = 0; i < 8; i++) bar(i, i === 4 ? 5 : 20, i === 4 ? GOLD : DIM);
  else if (id === 'vary') for (let i = 0; i < 8; i++) bar(i, i < 6 ? 16 : 24, i < 6 ? DIM : GOLD);
  else if (id === 'run') for (let i = 0; i < 8; i++) bar(i, i < 4 ? 15 : 24, i < 4 ? DIM : GOLD);
  else if (id === 'hook' || id === 'solo') all(22, COL.lead);
  else if (id === 'vhook' || id === 'tease')
    for (let i = 0; i < 8; i++)
      bar(i, i >= (id === 'tease' ? 7 : 4) ? 24 : 10, i >= (id === 'tease' ? 7 : 4) ? COL.lead : DIM);
  else if (id === 'verse' || id === 'strdbl') all(22, COL.hstr);
  else if (id === 'lock') {
    all(14, COL.bass);
    for (let i = 0; i < 8; i++) bar(i, 24, COL.lead, 0.55);
  } else if (id === 'fx' || id === 'hand') {
    all(13, DIM);
    s +=
      '<polyline points="2,22 20,8 40,20 60,8 78,18" fill="none" stroke="' +
      GOLD +
      '" stroke-width="2.4" stroke-linecap="round"/>';
  } else if (id === 'falseDrop') for (let i = 0; i < 8; i++) bar(i, i === 3 ? 3 : 20, i === 3 ? '#e4572e' : DIM);
  else if (id === 'echo') {
    bar(4, 24, GOLD);
    bar(6, 15, GOLD, 0.6);
    bar(7, 9, GOLD, 0.4);
  } else if (id === 'party') {
    all(12, DIM);
    [0, 2, 4, 6].forEach(i => {
      s += '<circle cx="' + (i * 10 + 5) + '" cy="7" r="3.2" fill="' + GOLD + '"/>';
    });
  } else if (id === 'key') for (let i = 0; i < 8; i++) bar(i, i < 4 ? 13 : 23, i < 4 ? DIM : GOLD);
  else if (id === 'shift') for (let i = 0; i < 8; i++) bar(i, i % 2 ? 24 : 14, i % 2 ? GOLD : DIM);
  else all(20, GOLD);
  return '<svg viewBox="0 0 80 32" preserveAspectRatio="none" aria-hidden="true">' + s + '</svg>';
}
/* ---------- QUICK: a tile in one tap ----------
   Each button writes the same settings the other pages show, so nothing is hidden and RESET takes it all back.
   LESS takes the next part out, MORE brings one in (the parts LESS took first), BREAK clears the floor and builds back, SURPRISE
   tries one trick at a time. */
const TQ_LESS = ['perc', 'chank', 'hstr', 'lead', 'keys', 'bass', 'drums'],
  TQ_MORE = ['bass', 'drums', 'perc', 'keys', 'chank', 'lead', 'hstr'],
  TQ_BREAK = { drums: 'nokick', bass: 'off', end: 'riser' },
  TQ_TRICKS = [
    ['end', 'gap'],
    ['end', 'tom'],
    ['end', 'crash4'],
    ['end', 'rev'],
    ['build', 'stripDown'],
    ['build', 'snareBuild'],
    ['drums', 'half'],
    ['drums', 'ride'],
    ['filt', 'up'],
    ['filt', 'wobble'],
    ['bass', 'late'],
    ['hook', 'oct'],
    ['hook', 'alt'],
    ['party', 'clap'],
    ['trans', 'echo'],
    ['solo', 'bass'],
    ['solo', 'chank'],
    ['solo', 'drums']
  ];
const tqHas = p => !(S.players[p] && S.players[p].mute),
  tqOn = (k, X, p) => tqHas(p) && ((X.mute || {})[p] || (blkDefOn(k, p) ? 'on' : 'off')) !== 'off',
  tqBroken = X => Object.keys(TQ_BREAK).every(g => X[g] === TQ_BREAK[g]);
function tqNext(k, X, up) {
  if (up) return TQ_MORE.find(p => tqHas(p) && !tqOn(k, X, p)) || null;
  const on = TQ_LESS.filter(p => tqOn(k, X, p));
  return on.length > 1 ? on[0] : null;
}
/* the trick SURPRISE put on this tile, if it is still there */
const tqTrick = (pos, X) => {
  const t = tqNext.t;
  return t && t.key === tileKey(pos) && X[t.g] === t.v ? t : null;
};
function tqSet(Y, k, p, on) {
  Y.mute = Y.mute || {};
  if (blkDefOn(k, p) === on) delete Y.mute[p];
  else Y.mute[p] = on ? 'on' : 'off';
}
function tileQuick(box, edit, k, pos, X) {
  const dn = tqNext(k, X, false),
    up = tqNext(k, X, true),
    br = tqBroken(X),
    tr = tqTrick(pos, X),
    opts = el('div', 'bsopts bs2 bsquick'),
    nm = p => TILE_W[p].toLowerCase(),
    card = (l, say, pic, fn, on) => {
      const x = btn('', fn || (() => {}));
      x.classList.add('bscard');
      if (on) x.classList.add('on');
      if (!fn) x.disabled = true;
      const s = el('span', 'bspic');
      s.innerHTML = pic;
      x.append(s, el('b', 'bsname', l), el('small', 'bssay', say));
      opts.append(x);
    };
  card('LESS', dn ? 'takes the ' + nm(dn) + ' out' : 'only one part left', bsPic('drums', 'thin'), dn && (() => edit(Y => tqSet(Y, k, dn, false))));
  card('MORE', up ? 'brings the ' + nm(up) + ' in' : 'everybody plays', bsPartPic(up || 'hstr', 'on'), up && (() => edit(Y => tqSet(Y, k, up, true))));
  card(
    'BREAK',
    br ? 'on: tap to undo' : 'no kick, no bass, then a rise',
    bsPic('build', 'stripDown'),
    () =>
      edit(Y =>
        Object.entries(TQ_BREAK).forEach(([g, v]) => {
          if (br) delete Y[g];
          else Y[g] = v;
        })
      ),
    br
  );
  const lab = t => (t.g === 'solo' ? TILE_W[t.v].toLowerCase() + ' solo' : (BS_GROUPS.find(q => q[0] === t.g)[2].find(o => o[0] === t.v) || ['', ''])[1].toLowerCase());
  card(
    'SURPRISE',
    tr ? 'now: ' + lab(tr) : 'one trick, another every tap',
    tr && tr.g !== 'solo' ? bsPic(tr.g, tr.v) : bsPic('build', 'chime'),
    () =>
      edit(Y => {
        if (tr) {
          if (tr.was === undefined) delete Y[tr.g];
          else Y[tr.g] = tr.was;
        }
        const L = TQ_TRICKS.filter(
            ([g, v]) =>
              !(tr && tr.g === g && tr.v === v) &&
              (g === 'solo' ? tqOn(k, Y, v) : g === 'hook' ? tqOn(k, Y, 'lead') : g === 'drums' ? tqOn(k, Y, 'drums') : g === 'bass' ? tqOn(k, Y, 'bass') : 1) &&
              !(br && TQ_BREAK[g])
          ),
          [g, v] = L[Math.floor(Math.random() * L.length)];
        tqNext.t = { key: tileKey(pos), g, v, was: Y[g] };
        Y[g] = v;
      }),
    !!tr
  );
  box.append(opts);
}
function tileEditor(box) {
  box.textContent = '';
  const { r, j, pos, k } = tileSel(),
    B = BLOCKS[k];
  if (!B) return;
  const X = blkSetAt(pos),
    T = tileAt(pos),
    hasMoves = tileMoves(pos).length > 0,
    g = !hasMoves && S.tileTab === 'moves' ? 'quick' : S.tileTab || 'quick',
    name = S.selName || B.name,
    plural = name.replace(/S$/, '') + 'S';
  const edit = fn => {
    songPushHist(); /* UI audit Phase 5: every tile edit is undoable from the song bar */
    fn(tileEdit(pos));
    blkRedo();
  };
  /* head: the tile, which time round, hear the way in */
  const head = el('div', 'bshead');
  head.append(el('b', '', name + ' · tile ' + (songRuns().findIndex(q => q.at === r.at) + 1)));
  if (r.n > 1)
    for (let q = 0; q < r.n; q++) {
      const x = btn(['1ST', '2ND', '3RD', '4TH'][q] || q + 1 + 'TH', () => {
        S.selJ = q;
        blkRedo();
      });
      if (q === j) x.classList.add('on');
      head.append(x);
    }
  head.append(
    btn('▶ WAY IN', () => {
      S.loopBlk = false;
      songJump(Math.max(0, pos - 1), pos > 0 ? { fromBar: 5 } : {});
    })
  );
  box.append(head);
  /* v1.723 this tile's 8 bars, same skyline as the arrange tiles: you edit what you see */
  box.append(tileSky(k, pos, 'big'));
  /* live preview in words: what your choices do to THIS tile, updated on every tap */
  {
    const bits = [];
    Object.entries(X.mute || {}).forEach(([q, st]) =>
      bits.push((PART_NAME[q] || q) + (st === 'off' ? ' out' : st === 'thin' ? ' every other bar' : ' in'))
    );
    if (X.solo && X.solo !== 'none') bits.push((PART_NAME[X.solo] || X.solo) + ' solo');
    BS_GROUPS.forEach(([id, , opts]) => {
      if (opts && X[id] && X[id] !== 'auto') {
        const o = opts.find(q => q[0] === X[id]);
        if (o) bits.push(o[1].toLowerCase());
      }
    });
    const off = Object.keys(T.mv || {}).length,
      swp = Object.keys(T.sw || {}).length;
    if (off) bits.push(off + ' pack move' + (off > 1 ? 's' : '') + ' off');
    if (swp) bits.push(swp + ' swapped');
    box.append(el('p', 'bsnow', 'THIS TILE NOW: ' + (bits.length ? bits.join(' · ') : 'as the pack planned it')));
  }
  /* the tabs: MAIN (parts + pack) and the other settings */
  const chg = id =>
    id === 'quick'
      ? false
      : id === 'main'
      ? Object.keys(X.mute || {}).length
      : id === 'moves'
        ? Object.keys(T.mv || {}).length + Object.keys(T.sw || {}).length
        : id === 'solo'
          ? X.solo && X.solo !== 'none'
          : X[id] && X[id] !== 'auto';
  const DOORS = BS_DOORS.map(d => [d[0], d[1], d[2].filter(q => q !== 'moves' || hasMoves)]),
    D = DOORS.find(d => d[2].includes(g)) || DOORS[0],
    tabs = pickRow(
      'bstabs bsdoors',
      DOORS.map(([id, l]) => [id, l]),
      D[0],
      id => {
        S.tileTab = DOORS.find(d => d[0] === id)[2][0];
        tileEditor(box);
      },
      {
        each: (x, id) => {
          if (DOORS.find(d => d[0] === id)[2].some(chg)) x.classList.add('has');
        }
      }
    );
  box.append(tabs);
  if (D[2].length > 1) {
    const sub = pickRow(
      'bstabs bssub',
      D[2].map(id => [id, BS_PAGE[id] || BS_GROUPS.find(x => x[0] === id)[1]]),
      g,
      id => {
        S.tileTab = id;
        tileEditor(box);
      },
      {
        each: (x, id) => {
          if (chg(id)) x.classList.add('has');
        }
      }
    );
    sub.style.gridTemplateColumns = 'repeat(' + D[2].length + ',minmax(0,1fr))';
    box.append(sub);
  }
  if (g === 'quick') tileQuick(box, edit, k, pos, X);
  else if (g === 'main') {
    /* PARTS: each card draws the part's 8 bars. Tap cycles ON → OFF → THIN (every other bar) */
    box.append(el('p', 'bslab', 'TAP A PART: ON → OFF → EVERY OTHER BAR'));
    const opts = el('div', 'bsopts bs3'),
      mu = X.mute || {};
    BS_PARTS.forEach(([p, l]) => {
      const def = blkDefOn(k, p) ? 'on' : 'off',
        st = mu[p] || def,
        x = btn('', () =>
          edit(Y => {
            Y.mute = Y.mute || {};
            const nx = (def === 'on' ? { on: 'off', off: 'thin', thin: 'on' } : { off: 'on', on: 'thin', thin: 'off' })[
              st
            ];
            if (nx === def) delete Y.mute[p];
            else Y.mute[p] = nx;
          })
        );
      x.classList.add('bscard', st === 'off' ? 'bsoff' : st === 'thin' ? 'bsthin' : 'bson');
      if (mu[p]) x.classList.add('bschg');
      const pic = el('span', 'bspic');
      pic.innerHTML = bsPartPic(p, st);
      const chip = el('i', 'partchip', (TILE_L.find(q => q[0] === p) || ['', ''])[1]);
      chip.style.background = p === 'smp' ? '#f3e6d0' : COL[p] || COL.vox;
      const nm = el('b', 'bsname');
      nm.append(chip, document.createTextNode(l + ' · ' + st.toUpperCase()));
      x.append(
        pic,
        nm,
        el('small', 'bssay', st === 'on' ? 'plays every bar' : st === 'thin' ? 'every other bar' : 'silent here')
      );
      opts.append(x);
    });
    box.append(opts);
    /* A/B PATTERNS: a tile that plays pattern B says so and opens B's own pages for the pair (50p-vlayer.js) */
    if (pbTileOf(B.id, blkSetAt(pos)) === 'B') {
      box.append(el('p', 'bslab', 'THIS TILE PLAYS PATTERN B'));
      const seats = el('div', 'row pbseats');
      vlTileSeat(seats, 'lead');
      vlTileSeat(seats, 'hstr');
      if (pbVerse(B.id)) seats.append(vlGhostBtn());
      box.append(seats);
    }
  } else if (g === 'solo') {
    /* SOLO: the band as dots — soloist ringed in gold, vamp behind, rest dim */
    box.append(el('p', 'bslab', 'WHO STEPS FORWARD?'));
    const SOLOS = [
        ['none', 'PACK', 'the band as planned'],
        ['bass', 'SERGEANT GROOVE', 'bass solo, band vamps'],
        ['drums', 'OTTO', 'drums solo, fills + rolls'],
        ['chank', 'FOXY', 'guitar solo over the vamp'],
        ['keys', 'PROF. RHODES', 'keys solo, stabs answer'],
        ['lead', 'LOLA', 'hook solo, front and centre'],
        ['hstr', 'ODETTE', 'strings solo, long lines']
      ],
      cur = X.solo || 'none',
      opts = el('div', 'bsopts bs2');
    SOLOS.forEach(([id, l, say]) => {
      const x = btn('', () =>
        edit(Y => {
          if (id === 'none') delete Y.solo;
          else Y.solo = id;
        })
      );
      x.classList.add('bscard', 'bssolo');
      if (id === cur) x.classList.add('on');
      const pic = el('span', 'bspic');
      pic.innerHTML = bsSoloPic(id);
      x.append(pic, el('b', 'bsname', l), el('small', 'bssay', say));
      opts.append(x);
    });
    box.append(opts);
  } else if (g === 'moves') {
    /* WHAT THE PACK DOES HERE: picture shows where in the tile it happens.
       Tap switches a move off/on, ⇄ swaps it for another of its kind */
    box.append(el('p', 'bslab', 'TAP TO SWITCH OFF · ⇄ SWAPS IT'));
    const mvs = el('div', 'bsopts bsmv'),
      R = tileMoves(pos),
      mv = T.mv || {},
      sw = T.sw || {};
    if (!R.length)
      mvs.append(el('p', 'minehint', curPack() ? 'Nothing special on this tile.' : 'Pick a song pack first.'));
    R.forEach(m => {
      const off = mv[m.id] === 0,
        cur = sw[m.id] || m.def,
        w = el('div', 'bsmvrow'),
        t = btn('', () =>
          edit(Y => {
            Y.mv = Y.mv || {};
            if (off) delete Y.mv[m.id];
            else Y.mv[m.id] = 0;
          })
        );
      t.classList.add('bsmvbtn');
      if (off) t.classList.add('bsoff');
      if (off || sw[m.id]) t.classList.add('bschg');
      const pic = el('span', 'bspic bsmvpic');
      pic.innerHTML = bsMovePic(m.id);
      t.append(
        pic,
        el(
          'span',
          'bsmvtext',
          (off ? '○ ' : '✓ ') + m.text + (m.pool ? ': ' + mvName(cur) : '') + (off ? ' — off' : '')
        )
      );
      w.append(t);
      if (m.pool && !off) {
        const x = btn('⇄', () =>
          edit(Y => {
            Y.sw = Y.sw || {};
            const L = m.pool,
              nx = L[(L.indexOf(cur) + 1) % L.length];
            if (nx === m.def) delete Y.sw[m.id];
            else Y.sw[m.id] = nx;
          })
        );
        x.setAttribute('aria-label', 'swap ' + m.text);
        w.append(x);
      }
      mvs.append(w);
    });
    box.append(mvs);
  } else {
    const G = BS_GROUPS.find(x => x[0] === g),
      list = G[2].filter(([v]) => v !== 'loopShrink' || (typeof SMP !== 'undefined' && !!SMP)),
      opts = el('div', 'bsopts ' + (list.length <= 4 ? 'bs2' : list.length > 9 ? 'bs3 bscompact' : 'bs3'));
    list.forEach(([v, l]) => {
      const x = bsCard(g, v, l, () => {
        /* REPEAT changes the song's order: it stays with the block */
        if (g === 'rep') {
          S.blkSet = S.blkSet || {};
          const Y = (S.blkSet[B.id] = S.blkSet[B.id] || {});
          if (v === 'auto') delete Y.rep;
          else Y.rep = v;
          blkRedo();
          return;
        }
        edit(Y => {
          if (v === 'auto') delete Y[g];
          else Y[g] = v;
        });
      });
      if ((X[g] || 'auto') === v) x.classList.add('on');
      opts.append(x);
    });
    box.append(opts);
    if (g === 'rep') {
      /* the song around this tile, with the repeat applied: see the form change */
      const F = songOrder(),
        strip = el('div', 'bsrepstrip');
      F.forEach((q, i) => {
        const c = el('i', q === k ? 'here' : '', (q === 3 ? 'V' : BLOCKS[q].name[0]));
        c.title = BLOCKS[q].name;
        c.style.background = BLK_HUE[BLOCKS[q].id] || '#8d8791';
        if (i === pos) c.classList.add('sel');
        strip.append(c);
      });
      box.append(
        el('p', 'bslab', 'THE SONG WITH THIS REPEAT'),
        strip,
        el('p', 'minehint', 'REPEAT counts for every ' + name + ' tile: it changes the song itself.')
      );
    }
  }
  /* foot: copy to the other tiles of this kind, reset, done */
  const twins = songOrder().filter(q => q === k).length,
    foot = el('div', 'bsfoot');
  if (twins > 1 && tileBusy(T))
    foot.append(
      btn('SAME FOR ALL ' + plural, () => {
        const F = songOrder(),
          src = JSON.stringify(tileAt(pos));
        F.forEach((q, i) => {
          if (q !== k || i === pos) return;
          tileEdit(i);
          S.tileSet[tileKey(i)] = JSON.parse(src);
        });
        toast('Every ' + name + ' tile is the same now');
        blkRedo();
      })
    );
  if (tileChanged(pos))
    foot.append(
      btn('RESET', () => {
        tileEdit(pos);
        delete S.tileSet[tileKey(pos)];
        blkRedo();
      })
    );
  /* v1.737 NEXT walks every door in order and names where it goes (it used to skip nine groups);
     DONE is the gold primary: it is the way out */
  const order = DOORS.flatMap(d => d[2]),
    nxt = order[(order.indexOf(g) + 1) % order.length],
    nxtName = (BS_PAGE[nxt] || BS_GROUPS.find(x => x[0] === nxt)[1]).replace('★ ', '');
  foot.append(
    btn((foot.children.length ? '' : 'NEXT: ') + nxtName + ' ▸', () => {
      S.tileTab = nxt;
      tileEditor(box);
    })
  );
  foot.append(
    btn(
      'DONE',
      () => {
        S.tileEd = false;
        closeSheet();
      },
      'gold'
    )
  );
  box.append(foot);
}
/* ---------- UI audit Phase 5 (2026-12-21): UNDO on the SONG screens ----------
   The song's own shaping — pack, length, per-tile settings, the B-side settings and the
   song end — gets the same one-tap way back the parts have on the walk. Every SONG-screen
   action that changes the song pushes the state it is about to replace (songPushHist,
   deduped against the top of the stack); UNDO in the song bar pops it back whole. Part
   levels and knobs are NOT in here: they are the parts' own, undone on their pages. */
const SONG_UNDO_KEYS = [
  'pack',
  'form',
  'tileSet',
  'songOrd',
  'blkSet',
  'pump',
  'swing',
  'era',
  'pumpSet',
  'swingSet',
  'fadeOut',
  'turnaround',
  'togEnd',
  'keysLift',
  'bLift',
  'bLiftSaved',
  'bPartMode',
  'bParts'
];
function songSnap() {
  const o = {};
  SONG_UNDO_KEYS.forEach(k => {
    if (S[k] !== undefined) o[k] = S[k];
  });
  return JSON.parse(JSON.stringify(o));
}
/* pattern B's births, re-deals and B OFF replace a whole pattern (a hand-written verse hook
   included), so they are song changes too: the entry carries pattern B as it was (pbSnap),
   and UNDO puts it back. Entries from the other song changes carry no pattern, so undoing a
   pack or a length never rewinds work done inside B. */
function songPushPatB(before) {
  const H = (S.songHist = S.songHist || []);
  H.push({ ...songSnap(), _patB: before });
  if (H.length > 30) H.shift();
  songUndoDraw();
}
function songPushHist() {
  const s = songSnap(),
    H = (S.songHist = S.songHist || []);
  if (H.length && JSON.stringify(H[H.length - 1]) === JSON.stringify(s)) return;
  H.push(s);
  if (H.length > 30) H.shift();
  songUndoDraw();
}
function songUndoDraw() {
  const b = $('#bSongUndo');
  if (b) b.disabled = !(S.songHist && S.songHist.length);
}
function songUndo() {
  const H = S.songHist || [];
  if (!H.length) {
    toast('Nothing to undo on the song.');
    return;
  }
  const o = H.pop();
  SONG_UNDO_KEYS.forEach(k => {
    if (o[k] === undefined) delete S[k];
    else S[k] = o[k];
  });
  if (o._patB) pbRestore(o._patB);
  for (const k in _poCache) delete _poCache[k]; /* the pack order follows the pack, as in setPack */
  if (ctx) {
    ['keys', 'lead', 'hstr', 'chank'].forEach(p => setLPF(p));
    try {
      topLiftSet();
    } catch (e) {
      quiet(e);
    }
  }
  S.plan = null;
  songUndoDraw();
  blkRedo();
  songTabsUI();
  refresh();
  saveSoon();
  toast('Undone.');
}
/* re-plan after a change: the block you hear picks it up at its next bar 1 */
function blkRedo() {
  if (S.plan && S.plan[0] && S.plan[0].blk != null) {
    const k = S.plan[0].blk;
    S.plan = blockPlan(k, S.visit || 0);
  }
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  blkPanel();
  /* the editor redraws itself while it is open */
  const te = document.getElementById('tileEd');
  if (te && !$('#sheet').hidden) tileEditor(te);
  else S.tileEd = false;
  saveSoon();
}
