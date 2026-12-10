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
  ['snd', 'SOUND', ['filt', 'fx', 'party', 'bass', 'drums']],
  ['io', 'IN AND OUT', ['build', 'end', 'trans', 'key']],
  ['rep', 'REPEAT', ['rep']]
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
      ['whistle', 'WHISTLE'],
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
const blkChanged = id =>
  Object.keys(blkSet(id)).some(k =>
    k === 'mute' ? Object.keys(blkSet(id).mute || {}).length : blkSet(id)[k] !== 'auto'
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
  for (let i = 0; i < F.length; ) {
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
function blkPanel() {
  const box = $('#blkPanel');
  if (!box) return;
  box.textContent = '';
  const k = S.selBlk ?? S.blk,
    B = BLOCKS[k];
  if (!B) return;
  const X = blkSet(B.id),
    g = S.bsMore ? S.bsGroup || 'parts' : 'parts';
  /* v1.0: PARTS is what you see; LOOP keeps this block going; MORE opens the other settings */
  const head = el('div', 'bshead'),
    twins = typeof songRuns === 'function' ? songRuns().filter(q => q.k === k).length : 1,
    more = Object.keys(X).some(q => q !== 'mute' && X[q] !== 'auto');
  const lp = btn('↻ LOOP TILE', () => loopBlkToggle());
  if (S.loopBlk) lp.classList.add('on');
  const mb = btn(S.bsMore ? 'LESS' : 'MORE', () => {
    S.bsMore = !S.bsMore;
    blkPanel();
  });
  if (more && !S.bsMore) mb.classList.add('has');
  head.append(
    el('b', '', (S.selName || B.name) + (S.bsMore ? '' : ' · parts')),
    lp,
    mb,
    ...(blkChanged(B.id)
      ? [
          btn('RESET', () => {
            delete S.blkSet[B.id];
            blkRedo();
          })
        ]
      : [])
  );
  box.append(head);
  const chg = id => (id === 'parts' ? Object.keys(X.mute || {}).length : X[id] && X[id] !== 'auto'),
    D = doorOf(g);
  const tabs = el('div', 'bstabs bsdoors');
  BS_DOORS.forEach(([id, l, gs]) => {
    const x = btn(l, () => {
      S.bsGroup = gs[0];
      blkPanel();
    });
    if (id === D[0]) x.classList.add('on');
    if (gs.some(chg)) x.classList.add('has');
    tabs.append(x);
  });
  if (S.bsMore) {
    box.append(tabs);
    if (D[2].length > 1) {
      const sub = el('div', 'bstabs bssub');
      sub.style.gridTemplateColumns = 'repeat(' + D[2].length + ',minmax(0,1fr))';
      D[2].forEach(id => {
        const G = BS_GROUPS.find(x => x[0] === id);
        const x = btn(G[1], () => {
          S.bsGroup = id;
          blkPanel();
        });
        if (id === g) x.classList.add('on');
        if (chg(id)) x.classList.add('has');
        sub.append(x);
      });
      box.append(sub);
    }
  }
  const opts = el('div', 'bsopts');
  if (g === 'parts') {
    const mu = X.mute || {};
    BS_PARTS.forEach(([p, l]) => {
      const def = blkDefOn(k, p) ? 'on' : 'off',
        st = mu[p] || def,
        x = btn(l + (st === 'off' ? ' · OFF' : st === 'thin' ? ' · THIN' : ' · ON'), () => {
          S.blkSet = S.blkSet || {};
          const Y = (S.blkSet[B.id] = S.blkSet[B.id] || {});
          Y.mute = Y.mute || {};
          const nx = (def === 'on' ? { on: 'off', off: 'thin', thin: 'on' } : { off: 'on', on: 'thin', thin: 'off' })[
            st
          ];
          if (nx === def) delete Y.mute[p];
          else Y.mute[p] = nx;
          blkRedo();
        });
      x.classList.add(st === 'off' ? 'bsoff' : st === 'thin' ? 'bsthin' : 'bson');
      if (mu[p]) x.classList.add('bschg');
      opts.append(x);
    });
    opts.append(
      el(
        'p',
        'minehint',
        '' +
          (twins > 1
            ? 'The dashed tile' +
              (twins > 2 ? 's are' : ' is') +
              ' this same block: a change here changes ' +
              (twins > 2 ? 'them all' : 'both') +
              '. '
            : '') +
          'Tap a part: ON, OFF or THIN (every other bar).'
      )
    );
  } else {
    const G = BS_GROUPS.find(x => x[0] === g);
    if (G[2].length > 9) opts.classList.add('bs4');
    G[2]
      .filter(([v]) => v !== 'loopShrink' || (typeof SMP !== 'undefined' && !!SMP))
      .forEach(([v, l]) => {
        const x = btn(l, () => {
          S.blkSet = S.blkSet || {};
          const Y = (S.blkSet[B.id] = S.blkSet[B.id] || {});
          if (v === 'auto') delete Y[g];
          else Y[g] = v;
          blkRedo();
        });
        if ((X[g] || 'auto') === v) x.classList.add('on');
        opts.append(x);
      });
  }
  box.append(opts);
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
  saveSoon();
}
