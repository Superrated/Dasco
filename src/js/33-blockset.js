/* ---------- v0.231 BLOCK SETTINGS: shape each block of the song. Tap a block, pick a group, pick an option. ----------
   Everything starts at AUTO (what the block, the pack and the song form already do). Your choices are kept per block in S.blkSet[block id]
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
const doorOf = g => BS_DOORS.find(d => d[2].includes(g)) || BS_DOORS[0];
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
      ['auto', 'AS PLANNED'],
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
      ['auto', 'AUTO'],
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
      ['auto', 'AUTO'],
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
      ['auto', 'FULL'],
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
      ['auto', 'AUTO'],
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
    'NEXT',
    [
      ['auto', 'AUTO'],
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
      ['auto', 'AS THE FORM'],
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
        ? 'This time: GROOVE B and strings'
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
  head.append(el('b', '', S.selName || B.name), lp, ed);
  const brow = el('div', 'bshead brow');
  brow.append(
    btn('B LIFT ' + Math.round((S.bLift ?? 0.5) * 100) + '%', () => {
      S.bLift = ((S.bLift ?? 0.5) + 0.25) % 1.25;
      refreshB();
      saveSoon();
      blkPanel();
    }),
    btn('B: ' + (S.bPartMode || 'ALL'), () => {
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
    }),
    btn('A/B: ' + (S.bAB || 'B'), () => {
      if ((S.bAB || 'B') === 'B') {
        S.bLiftSaved = S.bLift ?? 0.5;
        S.bLift = 0;
        S.bAB = 'A';
      } else {
        S.bLift = S.bLiftSaved ?? 0.5;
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
  /* v1.490 (handoff) what the letters on the tiles mean: the parts in their colours, the loop and vocals once there are some */
  const lg = el('div', 'tilelegend');
  TILE_L.filter(([q]) => (q === 'smp' ? !!SMP : q === 'vox' ? S.vox.some(v => v.buf) : true)).forEach(([q, l]) => {
    const i = el('i', '', l);
    i.style.background = q === 'smp' ? '#f3e6d0' : COL[q] || COL.vox;
    lg.append(el('span', '', ''), i);
    lg.lastChild.after(
      el(
        'span',
        '',
        {
          drums: 'drums',
          perc: 'perc',
          bass: 'bass',
          chank: 'guitar',
          keys: 'chords',
          lead: 'hook',
          hstr: 'strings',
          smp: 'loop',
          vox: 'vocals'
        }[q]
      )
    );
  });
  /* v1.723 the song's shape, real plan heights in section colours (was a rainbow bar) */
  const shape = songShape();
  box.append(lg, shape, el('p', 'laddersay', shape.dataset.say || ''), head, el('p', 'browlab', 'GROOVE B'), brow);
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
  /* the tabs: MAIN (parts + pack) and the other settings */
  const chg = id =>
    id === 'main'
      ? Object.keys(X.mute || {}).length + Object.keys(T.mv || {}).length + Object.keys(T.sw || {}).length
      : X[id] && X[id] !== 'auto';
  const DOORS = [
      ['main', '🎛 PARTS', ['main']],
      ...BS_DOORS.map(d => [d[0], { who: '🎤 VOCALS', io: '↔ IN/OUT' }[d[0]] || d[1], d[2].filter(q => q !== 'parts')])
    ],
    D = DOORS.find(d => d[2].includes(g)) || DOORS[0],
    tabs = el('div', 'bstabs bsdoors');
  DOORS.forEach(([id, l, gs]) => {
    /* v1.541 hide gated doors in SIMPLE */
    const x = btn(l, () => {
      S.tileTab = gs[0];
      tileEditor(box);
    });
    if (id === D[0]) x.classList.add('on');
    if (gs.some(chg)) x.classList.add('has');
    tabs.append(x);
  });
  box.append(tabs);
  box.append(
    el(
      'p',
      'minehint',
      {
        main: '↻ Looping this tile. Tap parts on/off, pick a solo, pack moves below.',
        who: '🎤 ↻ Looping — hear it. Vocals/hook in this tile.',
        snd: '🔊 ↻ Looping — hear it. How this tile sounds.',
        io: '↔ ↻ Looping — hear it. How tile comes in/out.',
        rep: '🔁 ↻ Looping — hear it. How tile repeats.'
      }[D[0]] || '↻ Looping this tile.'
    )
  ); /* v1.628 hints */
  if (D[2].length > 1) {
    const sub = el('div', 'bstabs bssub');
    sub.style.gridTemplateColumns = 'repeat(' + D[2].length + ',minmax(0,1fr))';
    D[2].forEach(id => {
      const G = BS_GROUPS.find(x => x[0] === id);
      const x = btn(G[1], () => {
        S.tileTab = id;
        tileEditor(box);
      });
      if (id === g) x.classList.add('on');
      if (chg(id)) x.classList.add('has');
      sub.append(x);
    });
    box.append(sub);
  }
  /* v1.487 PHASE 4 SIMPLE: only PARTS + PACK here; the producer tabs say where they are */
  const gated = false;
  if (gated)
    box.append(
      el('p', 'bslab', 'AVAILABLE IN FULL'),
      el(
        'p',
        'minehint',
        'Who plays, the sound, the way in and out and the repeats are producer tools. Switch to FULL to use them.'
      ),
      row(
        btn('SWITCH TO FULL', () => {
          setView('full');
          modeChip();
          tileEditor(box);
        })
      )
    );
  else if (g === 'main') {
    /* PARTS: tap for ON, OFF or THIN (every other bar) */
    box.append(el('p', 'bslab', 'PARTS'));
    const opts = el('div', 'bsopts'),
      mu = X.mute || {};
    BS_PARTS.forEach(([p, l]) => {
      const def = blkDefOn(k, p) ? 'on' : 'off',
        st = mu[p] || def,
        x = btn(l + (st === 'off' ? ' · OFF' : st === 'thin' ? ' · THIN' : ' · ON'), () =>
          edit(Y => {
            Y.mute = Y.mute || {};
            const nx = (def === 'on' ? { on: 'off', off: 'thin', thin: 'on' } : { off: 'on', on: 'thin', thin: 'off' })[
              st
            ];
            if (nx === def) delete Y.mute[p];
            else Y.mute[p] = nx;
          })
        );
      x.classList.add(st === 'off' ? 'bsoff' : st === 'thin' ? 'bsthin' : 'bson');
      if (mu[p]) x.classList.add('bschg');
      /* v1.723 the part's letter in its colour, same as on the arrange tiles */
      const chip = el('i', 'partchip', (TILE_L.find(q => q[0] === p) || ['', ''])[1]);
      chip.style.background = p === 'smp' ? '#f3e6d0' : COL[p] || COL.vox;
      x.prepend(chip);
      opts.append(x);
    });
    box.append(opts);
    /* v1.519 SOLO: tap to cycle who steps forward on this tile */
    box.append(el('p', 'bslab', '★ SOLO'));
    {
      const SOLOS = [
          ['none', 'NO SOLO'],
          ['bass', 'SERGEANT GROOVE · BASS'],
          ['drums', 'OTTO · DRUMS'],
          ['chank', 'FOXY · GUITAR'],
          ['keys', 'PROF. RHODES · KEYS'],
          ['lead', 'LOLA · HOOK'],
          ['hstr', 'ODETTE · STRINGS']
        ],
        cur = X.solo || 'none',
        rowEl = el('div', 'bsopts');
      SOLOS.forEach(([id, l]) => {
        const x = btn(l, () =>
          edit(Y => {
            if (id === 'none') delete Y.solo;
            else Y.solo = id;
          })
        );
        if (id === cur) x.classList.add('on');
        rowEl.append(x);
      });
      box.append(rowEl);
    }
    /* WHAT THE PACK DOES HERE: tap to switch a move off or on, ⇄ swaps it for another of its kind */
    box.append(el('p', 'bslab', 'WHAT THE PACK DOES HERE'));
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
        t = btn((off ? '○ ' : '✓ ') + m.text + (m.pool ? ': ' + mvName(cur) : ''), () =>
          edit(Y => {
            Y.mv = Y.mv || {};
            if (off) delete Y.mv[m.id];
            else Y.mv[m.id] = 0;
          })
        );
      if (off) t.classList.add('bsoff');
      if (off || sw[m.id]) t.classList.add('bschg');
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
      opts = el('div', 'bsopts bsfill');
    if (G[2].length > 9) opts.classList.add('bs4');
    G[2]
      .filter(([v]) => v !== 'loopShrink' || (typeof SMP !== 'undefined' && !!SMP))
      .forEach(([v, l]) => {
        const x = btn(l, () => {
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
    if (g === 'rep')
      opts.append(el('p', 'minehint', 'REPEAT counts for every ' + name + ' tile: it changes the song itself.'));
    box.append(opts);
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
  foot.append(
    btn(
      'NEXT ▸',
      () => {
        const order = ['main', 'vox', 'filt', 'build', 'rep'];
        const i = order.indexOf(g);
        S.tileTab = order[(i + 1) % order.length];
        tileEditor(box);
      },
      'gold'
    )
  ); /* v1.660 wizard */
  foot.append(
    btn('DONE', () => {
      S.tileEd = false;
      closeSheet();
    })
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
