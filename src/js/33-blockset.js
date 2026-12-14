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
  ['hstr', 'STRINGS'],
  ['smp', 'SAMPLE'],
  ['vox', 'VOCALS']
];
/* v1.1 the ten groups sit behind four doors */
const BS_DOORS = [
  ['who', 'WHO PLAYS', ['parts', 'vox', 'hook']],
  ['snd', '🔊 SOUND', ['filt', 'fx', 'party', 'bass', 'drums']],
  ['io', 'IN AND OUT', ['build', 'end', 'trans', 'key']],
  ['rep', '🔁 REPEAT', ['rep']]
];
const BS_GROUPS = [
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
      ['bloom', 'BLOOM: LONGER + OPENS + REVERB']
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
  if (p === 'lead') return mv('hook');
  if (p === 'hstr') return mv('strings');
  if (p === 'smp') return !!SMP && smpInBlk(k);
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
  hstr: 'strings',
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
        ? 'This time: VERSE B and strings'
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
  if (has('fx')) add('fx', 'Effect: ' + mvName(one('fx')));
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
  if (!songOrder().length) return;
  const { r, pos, k } = tileSel(),
    B = BLOCKS[k];
  if (!B) return;
  const head = el('div', 'bshead'),
    lp = btn('↻ LOOP TILE', () => loopBlkToggle()),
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
  tileParts(k).forEach(([q]) => {
    const fp = BAND_FACE[q];
    if (!fp || seenF.has(fp)) return;
    seenF.add(fp);
    bsfaces.append(bandFaceEl(q, 'bsface'));
  });
  head.append(el('b', '', S.selName || B.name), lp, ed);
  const brow = el('div', 'bshead brow');
  brow.append(
    btn('B LIFT ' + Math.round(((S.bAB === 'A' ? S.bLiftSaved : S.bLift) ?? 1) * 100) + '%', () => {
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
        ALL: 'B CHANGES: ALL PARTS',
        DRUMS: 'B CHANGES: ONLY DRUMS',
        BASS: 'B CHANGES: ONLY BASS',
        CHORDS: 'B CHANGES: ONLY CHORDS'
      }[S.bPartMode || 'ALL'],
      () => {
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
    btn('HEAR: ' + (S.bAB || 'B'), () => {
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
    btn('🎲 ROLL B', () => {
      S.bSeed = (S.bSeed || 0) + 1;
      refreshB();
      saveSoon();
      blkPanel();
    })
  );
  /* v1.723 the song's shape, real plan heights in section colours (was a rainbow bar) */
  const shape = songShape();
  const bSay =
    'The verse one notch up. LIFT is how many extra moves happen' +
    ((S.bPartMode || 'ALL') === 'ALL'
      ? ', in every part.'
      : '; only ' +
        { DRUMS: 'drums and perc', BASS: 'the bass', CHORDS: 'chords and guitar' }[S.bPartMode] +
        ' change, the rest plays A.') +
    ((S.bAB || 'B') === 'A' ? ' You are hearing A (no lift).' : '');
  box.append(
    shape,
    el('p', 'laddersay', shape.dataset.say || ''),
    head,
    bsfaces,
    /* v1.818 the B controls only under a VERSE B tile: they change nothing anywhere else */
    ...(k === 3 ? [el('p', 'browlab', 'VERSE B'), brow, el('p', 'bsay', bSay)] : [])
  );
  songTilesTick();
}
function tileSheet() {
  ensureAudio();
  S.tileEd = true;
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
function bsPic(g, v) {
  const GOLD = '#e9b949',
    DIM = 'rgba(243,230,208,0.28)',
    INK = 'rgba(243,230,208,0.75)';
  let s = '';
  const bar = (i, h, fill, op) => {
    if (h <= 0) return;
    s +=
      '<rect x="' +
      (i * 10 + 1.5) +
      '" y="' +
      (30 - h).toFixed(1) +
      '" width="7" rx="1.5" height="' +
      h.toFixed(1) +
      '" fill="' +
      fill +
      '" fill-opacity="' +
      (op == null ? 0.9 : op) +
      '"/>';
  };
  const dot = (x, y, r, fill, op) => {
    s +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r +
      '" fill="' +
      fill +
      '" fill-opacity="' +
      (op == null ? 0.95 : op) +
      '"/>';
  };
  const line = (pts, fill, w) => {
    s +=
      '<polyline points="' +
      pts +
      '" fill="none" stroke="' +
      fill +
      '" stroke-width="' +
      (w || 2) +
      '" stroke-linecap="round"/>';
  };
  const base = (h, fill) => {
    for (let i = 0; i < 8; i++) bar(i, h == null ? 13 : h, fill || DIM, 0.55);
  };
  const ramp = (a, b, fill) => {
    for (let i = 0; i < 8; i++) bar(i, a + ((b - a) * i) / 7, fill || GOLD);
  };
  const key = g + ':' + v;
  if (g === 'rep') {
    const n = v === 'auto' ? 2 : +v;
    for (let j = 0; j < n; j++) {
      const x = 6 + j * 26;
      s +=
        '<rect x="' +
        x +
        '" y="8" width="20" height="18" rx="3" fill="' +
        GOLD +
        '" fill-opacity="' +
        (v === 'auto' ? 0.35 : 0.85) +
        '"/>';
      if (j < n - 1) line(x + 21 + ',17 ' + (x + 25) + ',17', INK, 2);
    }
    if (v === 'auto') line('6,4 52,4', DIM, 1.6);
  } else if (v === 'auto') {
    base(12);
    line('2,22 22,16 42,19 62,11 78,14', GOLD);
    dot(78, 14, 2.4, GOLD);
  } else if (
    key === 'vox:none' ||
    key === 'hook:off' ||
    key === 'bass:off' ||
    key === 'fx:off' ||
    key === 'party:off'
  ) {
    base(10);
    line('8,6 72,26', '#e4572e', 2.4);
    line('72,6 8,26', '#e4572e', 2.4);
  } else if (g === 'vox') {
    base(9);
    if (v === 'hookonly') [1, 3, 5, 7].forEach(i => bar(i, 24, COL.lead));
    else if (v === 'chop')
      for (let i = 0; i < 8; i++) {
        bar(i, 8 + (i % 3) * 5, COL.vox);
      }
    else if (v === 'echo') {
      bar(1, 26, COL.vox);
      bar(3, 18, COL.vox, 0.65);
      bar(5, 12, COL.vox, 0.45);
      bar(7, 7, COL.vox, 0.3);
    } else if (v === 'rev') {
      ramp(4, 26, COL.vox);
      line('66,6 78,6 74,2', GOLD);
    }
  } else if (g === 'hook') {
    base(9);
    if (v === 'on') for (let i = 0; i < 8; i++) bar(i, 24, COL.lead);
    else if (v === 'alt') [0, 2, 4, 6].forEach(i => bar(i, 24, COL.lead));
    else if (v === 'oct') {
      for (let i = 0; i < 8; i++) bar(i, 27, COL.lead);
      line('70,12 70,3 66,7', GOLD);
      line('70,3 74,7', GOLD);
    } else if (v === 'bloom') {
      ramp(10, 27, COL.lead);
      dot(72, 5, 3.4, GOLD, 0.8);
      dot(60, 9, 2.2, GOLD, 0.6);
    }
  } else if (g === 'filt') {
    if (v === 'open') {
      base(24, INK);
      line('2,7 78,7', GOLD);
    } else if (v === 'closed') {
      base(7, INK);
      line('2,25 78,25', GOLD);
    } else if (v === 'up') ramp(5, 26, INK);
    else if (v === 'down') ramp(26, 9, INK);
    else if (v === 'wobble') {
      base(14, INK);
      line('2,20 12,9 22,20 32,9 42,20 52,9 62,20 72,9 78,14', GOLD);
    } else if (v === 'hpup' || v === 'hpdown' || v === 'hpthin') {
      for (let i = 0; i < 8; i++) {
        const cut = v === 'hpthin' ? 13 : v === 'hpup' ? 2 + i * 2.2 : 17 - i * 2.2;
        s +=
          '<rect x="' +
          (i * 10 + 1.5) +
          '" y="6" width="7" rx="1.5" height="' +
          (24 - cut).toFixed(1) +
          '" fill="' +
          INK +
          '" fill-opacity="0.85"/>';
      }
      line(v === 'hpdown' ? '2,15 78,28' : v === 'hpup' ? '2,28 78,15' : '2,19 78,19', GOLD);
    }
  } else if (g === 'fx') {
    base(12);
    if (v === 'flanger') line('2,24 20,8 40,22 60,8 78,20', GOLD, 2.4);
    else if (v === 'phaser') {
      line('2,16 16,7 30,16 44,25 58,16 72,7 78,12', GOLD);
      [16, 44, 72].forEach(x => dot(x, x === 44 ? 25 : 7, 2.4, GOLD));
    } else if (v === 'hatsph') for (let i = 0; i < 8; i++) dot(i * 10 + 5, 8 + (i % 2) * 7, 2.6, GOLD);
  } else if (g === 'party') {
    base(11);
    [0, 2, 4, 6].forEach(i => {
      dot(i * 10 + 5, 7, 3.2, GOLD);
      dot(i * 10 + 5, 7, 1.4, '#2a1d22');
    });
  } else if (g === 'bass') {
    base(8);
    if (v === 'lastout') for (let i = 0; i < 7; i++) bar(i, 22, COL.bass);
    else if (v === 'oct') {
      for (let i = 0; i < 8; i++) bar(i, 10, COL.bass);
      line('70,20 70,27 66,24', GOLD);
      line('70,27 74,24', GOLD);
    } else if (v === 'late') for (let i = 4; i < 8; i++) bar(i, 22, COL.bass);
  } else if (g === 'drums') {
    if (v === 'thin') [0, 2, 4, 6].forEach(i => bar(i, 16, COL.drums));
    else if (v === 'hats') for (let i = 0; i < 8; i++) dot(i * 10 + 5, 6, 2.4, COL.perc);
    else if (v === 'half')
      [0, 4].forEach(i => {
        bar(i, 26, COL.drums);
        bar(i + 2, 15, COL.perc);
      });
    else if (v === 'nokick') {
      for (let i = 0; i < 8; i++) bar(i, 12, COL.perc);
      [2, 6].forEach(i => bar(i, 20, COL.drums));
    } else if (v === 'four') [0, 2, 4, 6].forEach(i => bar(i, 24, COL.drums));
    else if (v === 'ride') {
      base(15, COL.drums);
      line('2,5 78,5', GOLD);
      [10, 30, 50, 70].forEach(x => dot(x, 5, 2, GOLD));
    }
  } else if (g === 'build' || g === 'end' || g === 'trans') {
    const endish = g !== 'build';
    if (v === 'none') base(14, INK);
    else if (v === 'riser' || v === 'sweepUp') ramp(5, 27, GOLD);
    else if (v === 'stringSwell') ramp(6, 25, COL.hstr);
    else if (v === 'snareBuild' || v === 'roll' || v === 'timp' || v === 'clap') {
      base(9);
      for (let i = 0; i < 8; i++) bar(i, 6 + i * 2.8, v === 'timp' ? COL.drums : GOLD, 0.45 + i * 0.07);
    } else if (v === 'kickDrop' || v === 'kick') {
      base(18, INK);
      bar(7, 3, '#e4572e');
    } else if (v === 'stripDown' || v === 'lighten') {
      ramp(24, 8, INK);
      [5, 6, 7].forEach(i => dot(i * 10 + 5, 6, 2.2, COL.perc));
    } else if (v === 'crash4') {
      base(12);
      [0, 2, 4, 6].forEach(i => {
        dot(i * 10 + 5, 6, 3.4, GOLD);
      });
    } else if (v === 'hookTease') {
      base(8);
      bar(7, 25, COL.lead);
    } else if (v === 'halfTime')
      [0, 4].forEach(i => {
        bar(i, 25, INK);
        bar(i + 2, 14, DIM);
      });
    else if (v === 'chime') {
      base(10);
      [8, 26, 44, 62, 76].forEach((x, i) => dot(x, 20 - i * 3.4, 2.6, GOLD));
    } else if (v === 'loopShrink') [0, 2, 4, 5, 6, 7].forEach((i, j) => bar(i, 20 - j * 2, COL.smp || INK));
    else if (v === 'tom') {
      base(10);
      [16, 20, 15, 10].forEach((h, j) => bar(4 + j, h, COL.drums));
    } else if (v === 'gap' || v === 'cut') {
      for (let i = 0; i < 7; i++) bar(i, 18, INK);
      line('76,4 76,28', '#e4572e', 2.6);
    } else if (v === 'rev') ramp(24, 6, GOLD);
    else if (v === 'filter') ramp(22, 7, INK);
    else if (v === 'echo') {
      bar(4, 24, GOLD);
      bar(6, 15, GOLD, 0.6);
      bar(7, 9, GOLD, 0.4);
    } else if (v === 'fade') ramp(24, 3, INK);
    else base(14, INK);
    if (endish) line('78,2 78,30', DIM, 1.4);
  } else if (g === 'key') {
    if (v === 'up') {
      [0, 1, 2, 3].forEach(i => bar(i, 13, INK));
      [4, 5, 6, 7].forEach(i => bar(i, 23, GOLD));
    } else if (v === 'home') {
      [0, 1, 2, 3].forEach(i => bar(i, 22, DIM));
      [4, 5, 6, 7].forEach(i => bar(i, 13, GOLD));
    }
  } else base(14, INK);
  return '<svg viewBox="0 0 80 32" preserveAspectRatio="none" aria-hidden="true">' + s + '</svg>';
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
function tileEditor(box) {
  box.textContent = '';
  const { r, j, pos, k } = tileSel(),
    B = BLOCKS[k];
  if (!B) return;
  const X = blkSetAt(pos),
    T = tileAt(pos),
    g = S.tileTab || 'main',
    name = S.selName || B.name,
    plural = name.replace(/S$/, '') + 'S';
  const edit = fn => {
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
    id === 'main'
      ? Object.keys(X.mute || {}).length
      : id === 'moves'
        ? Object.keys(T.mv || {}).length + Object.keys(T.sw || {}).length
        : id === 'solo'
          ? X.solo && X.solo !== 'none'
          : X[id] && X[id] !== 'auto';
  const DOORS = [
      ['main', 'PARTS', ['main', 'moves']],
      ['solo', '★ SOLO', ['solo']],
      ...BS_DOORS.map(d => [
        d[0],
        { who: 'VOCALS', snd: 'SOUND', io: 'IN/OUT', rep: 'REPEAT' }[d[0]] || d[1],
        d[2].filter(q => q !== 'parts')
      ])
    ],
    D = DOORS.find(d => d[2].includes(g)) || DOORS[0],
    tabs = el('div', 'bstabs bsdoors');
  DOORS.forEach(([id, l, gs]) => {
    const x = btn(l, () => {
      S.tileTab = gs[0];
      tileEditor(box);
    });
    if (id === D[0]) x.classList.add('on');
    if (gs.some(chg)) x.classList.add('has');
    tabs.append(x);
  });
  box.append(tabs);
  /* v1.628 hints. v1.818 one short line, and none where the page has its own heading (PARTS, PACK MOVES, SOLO) */
  const hint = {
    who: '↻ Looping. How the vocals and hook behave here.',
    snd: '↻ Looping. Each picture: the sound over these 8 bars.',
    io: '↻ Looping. How this tile builds, ends and hands over.',
    rep: '↻ Looping. How many times this tile plays in a row.'
  }[D[0]];
  if (hint) box.append(el('p', 'minehint', hint));
  if (D[2].length > 1) {
    const sub = el('div', 'bstabs bssub');
    sub.style.gridTemplateColumns = 'repeat(' + D[2].length + ',minmax(0,1fr))';
    D[2].forEach(id => {
      const G = BS_GROUPS.find(x => x[0] === id);
      const x = btn({ main: 'PARTS', moves: 'PACK MOVES' }[id] || G[1], () => {
        S.tileTab = id;
        tileEditor(box);
      });
      if (id === g) x.classList.add('on');
      if (chg(id)) x.classList.add('has');
      sub.append(x);
    });
    box.append(sub);
  }
  if (g === 'main') {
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
  } else if (g === 'solo') {
    /* SOLO: the band as dots — soloist ringed in gold, vamp behind, rest dim */
    box.append(el('p', 'bslab', 'WHO STEPS FORWARD?'));
    const SOLOS = [
        ['none', 'PACK', 'the whole band, as the pack plays it'],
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
        const c = el('i', q === k ? 'here' : '', BLOCKS[q].name.slice(0, 4));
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
  const order = [
      'main',
      'moves',
      'solo',
      'vox',
      'hook',
      'filt',
      'fx',
      'party',
      'bass',
      'drums',
      'build',
      'end',
      'trans',
      'key',
      'rep'
    ],
    nxt = order[(order.indexOf(g) + 1) % order.length],
    nxtName =
      { main: 'PARTS', moves: 'PACK MOVES', solo: 'SOLO' }[nxt] ||
      (BS_GROUPS.find(x => x[0] === nxt) || [])[1] ||
      nxt.toUpperCase();
  foot.append(
    btn('NEXT: ' + nxtName + ' ▸', () => {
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
