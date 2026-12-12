/* ---------- THE SONG SCREEN (v1.0): the tiles ARE the song ----------
   One picture instead of two: the tiles are laid out in playing order, one tile per stretch of the song (a run of the same block).
   Each tile is named after what happens there under the current pack (BASS IN, GUITAR IN, GROOVE, HOOK, BREAK, PEAK ...),
   shows its parts as dots and how many blocks it lasts (×2). The tile that plays fills up in gold.
   Tap a tile: it is selected for the parts below. PLAY (top right) plays the song from the selected tile; LOOP keeps that one block going.
   A block that comes back later in the song is the same block: its twins get a dashed edge, and a change to one changes them all.
   The line above the tiles (pack · length) opens one sheet: switch packs, hear the pack's four big moments, choose the song length. */
const BLK_HUE = {
  intro: '#8d8791',
  ride: '#3fa7a0',
  gtrIn: '#3fa7a0',
  grvA: '#a79be0',
  grvB: '#a79be0',
  hook: '#e8743b',
  break: '#5b8fd6',
  peak: '#e9b949',
  outro: '#8d8791'
};
/* the song as runs: [{k: block, at: first position, n: how many}] */
function songRuns() {
  const F = songOrder(),
    out = [];
  F.forEach((k, i) => {
    const L = out[out.length - 1];
    if (L && L.k === k) L.n++;
    else out.push({ k, at: i, n: 1 });
  });
  return out;
}
/* a tile is named after what happens there: the part that comes in, or the role the block has in the song */
const RUN_IN = { bass: 'BASS IN', drums: 'BEAT IN', chank: 'GUITAR IN', keys: 'CHORDS IN', perc: 'PERC IN' };
function runNames(runs) {
  return runs.map((r, j) => {
    const k = r.k;
    if (k === 0) return 'INTRO';
    if (k === 5) return packBassBrk() ? 'BASS BREAK' : 'BREAK';
    if (k === 6) return 'PEAK';
    if (k === 4) return 'HOOK';
    if (k === 7) return 'OUTRO';
    const prev = j ? runs[j - 1].k : null,
      pp = prev == null ? [] : packParts(prev),
      np = packParts(k),
      add = ['bass', 'drums', 'chank', 'keys', 'perc'].filter(q => np.includes(q) && !pp.includes(q));
    if (k === 3 && packVamp()) return 'NEW CHORDS';
    if ((k === 2 || k === 3) && (prev === 5 || !add.length)) return k === 3 ? 'GROOVE B' : 'GROOVE';
    if (add.length) return RUN_IN[add[0]];
    return np.length < pp.length ? 'WIND DOWN' : k === 3 ? 'GROOVE B' : 'GROOVE';
  });
}
/* v1.723 the tile's 8 bars as a skyline: one column per bar, height = how much of the band
   plays, stacked in the tile's colour with the hook (lime) and strings (pink) on top, so a
   tile shows its shape — build, strip, answer — before you tap it. Real plan, not a label. */
function tilePlanAt(k, at) {
  const keep = S.songPos;
  try {
    S.songPos = at;
    const F = songOrder();
    let v = 0;
    for (let i = 0; i < at; i++) if (F[i] === k) v++;
    return blockPlan(k, v);
  } catch (e) {
    quiet(e);
    return null;
  } finally {
    S.songPos = keep;
  }
}
function tileSky(k, at, cls) {
  const P = tilePlanAt(k, at),
    box = el('span', 'tilesky' + (cls ? ' ' + cls : ''));
  if (!P) return box;
  const hue = BLK_HUE[BLOCKS[k].id] || '#8d8791';
  let svg = '<svg viewBox="0 0 80 30" preserveAspectRatio="none" aria-hidden="true">';
  P.forEach((b, i) => {
    const base = Math.min(5, b.parts.length),
      hk = b.hook ? 1 : 0,
      st = b.strings ? 1 : 0,
      unit = 30 / 7.4,
      x = (i * 10 + 1.5).toFixed(1);
    let y = 30;
    const seg = (n, fill, op) => {
      if (!n) return;
      const h = n * unit;
      y -= h;
      svg +=
        '<rect x="' +
        x +
        '" y="' +
        y.toFixed(1) +
        '" width="7" rx="1.5" height="' +
        h.toFixed(1) +
        '" fill="' +
        fill +
        '" fill-opacity="' +
        op +
        '"/>';
    };
    seg(base, hue, 0.85);
    seg(st, '#e889a8', 0.95);
    seg(hk, '#a7c957', 0.95);
    if (b.hush || b.bandStop)
      svg += '<rect x="' + x + '" y="27" width="7" rx="1.5" height="3" fill="#f3e6d0" fill-opacity="0.7"/>';
  });
  box.innerHTML = svg + '</svg>';
  return box;
}
/* v1.723 the whole song's shape in one strip: one column per block in playing order, height =
   how full that block really plans, in the section colours, with a marker for the selected
   tile (gold) that the playhead takes over while playing. Replaces the old rainbow bar. */
function songShape() {
  const F = songOrder(),
    box = el('div', 'songshape');
  if (!F.length) return box;
  const W = 210,
    H = 34,
    full = F.map((k, i) => {
      const P = tilePlanAt(k, i);
      let f = blockEnergy(k);
      if (P) f = P.reduce((a, b) => a + b.parts.length + (b.hook ? 1 : 0) + (b.strings ? 1 : 0), 0) / 8;
      /* B LIFT shows in the strip: full lift (100%, the default) is the planned height, less lift stands shorter */
      if (k === 3) f += (((S.bAB === 'A' ? S.bLiftSaved : S.bLift) ?? 1) - 1) * 1.6;
      return f;
    });
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
  F.forEach((k, i) => {
    const h = Math.max(3, (full[i] / 7) * (H - 4)),
      w = W / F.length,
      sel = S.selAt != null && i >= S.selAt && i < S.selAt + (songRuns().find(r => r.at === S.selAt) || { n: 1 }).n;
    svg +=
      '<rect rx="1.5" x="' + (i * w + 0.5).toFixed(1) + '" y="' + (H - h).toFixed(1) + '" width="' +
      (w - 1).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' +
      (BLK_HUE[BLOCKS[k].id] || '#8d8791') + '" fill-opacity="' + (k === 5 ? 0.55 : 0.9) + '"' +
      (sel ? ' stroke="#e8c547" stroke-width="1.4"' : '') + '/>';
  });
  box.innerHTML = svg + '</svg>';
  box.append(el('i', 'shapemark'));
  box.dataset.n = F.length;
  /* tap a bar, select that tile (same as tapping the tile itself) */
  box.addEventListener('click', e => {
    const r = box.getBoundingClientRect(),
      i = Math.min(F.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * F.length))),
      run = songRuns().find(q => i >= q.at && i < q.at + q.n);
    if (!run) return;
    ensureAudio();
    if (S.selAt !== run.at) S.selJ = 0;
    S.selAt = run.at;
    S.selBlk = run.k;
    if (S.playing) songPlaySel();
    else pickBlock(run.k);
    songTilesBuild();
    saveSoon();
  });
  /* the ladder in plain words, from the same numbers the strip draws */
  const avg = id => {
    const L = F.map((k, i) => (BLOCKS[k].id === id ? full[i] : null)).filter(x => x != null);
    return L.length ? L.reduce((a, x) => a + x, 0) / L.length : null;
  };
  const hook = avg('hook'),
    verseB = avg('grvB'),
    peak = avg('peak'),
    brk = avg('break');
  let say = 'Ladder OK — break dips, hook steps up, peak biggest';
  if (verseB != null && hook != null && verseB > hook + 0.15) say = 'Verse B is fuller than the hook';
  else if (peak != null && hook != null && peak < hook) say = 'The peak is not the biggest part';
  else if (brk != null && hook != null && brk > hook - 1) say = 'The break is not much of a dip';
  box.dataset.say = say;
  return box;
}
function songTilesBuild() {
  const g = $('#blocks');
  if (!g) return;
  g.textContent = '';
  const runs = songRuns(),
    names = runNames(runs),
    n = runs.length,
    cols = n <= 9 ? 3 : n <= 16 ? 4 : 5;
  g.style.gridTemplateColumns = 'repeat(' + cols + ',minmax(0,1fr))';
  g.style.gridTemplateRows = 'repeat(' + Math.ceil(n / cols) + ',minmax(0,1fr))';
  if (S.selAt == null || !runs.some(r => r.at === S.selAt))
    S.selAt = (runs.find(r => r.k === (S.selBlk ?? S.blk)) || runs[0]).at;
  const sel = runs.find(r => r.at === S.selAt);
  S.selBlk = sel.k;
  S.selName = names[runs.indexOf(sel)];
  runs.forEach((r, j) => {
    const B = BLOCKS[r.k],
      b = el('button', 'blk');
    b.dataset.k = r.k;
    b.dataset.at = r.at;
    b.dataset.n = r.n;
    b.style.setProperty('--hue', BLK_HUE[B.id] || '#8d8791');
    const parts = el('span', 'bp bpl');
    tileParts(r.k).forEach(([q, l]) => {
      const i = el('i', '', l);
      i.style.background = q === 'smp' ? '#f3e6d0' : q === 'vox' ? COL.vox : COL[q];
      parts.append(i);
    });
    b.append(
      el('b', '', names[j]),
      parts,
      tileSky(r.k, r.at),
      el('em', '', r.n > 1 ? '×' + r.n : ''),
      el('span', 'fill')
    );
    b.setAttribute('aria-label', names[j] + ', ' + r.n + (r.n > 1 ? ' blocks' : ' block'));
    /* v1.431 the dot: this tile (one of its blocks) has settings of its own */
    for (let q = 0; q < r.n; q++) if (tileChanged(r.at + q)) b.classList.add('bsset');
    if (r.at === S.selAt) b.classList.add('bssel');
    else if (r.k === sel.k) b.classList.add('twin');
    b.addEventListener('click', () => {
      ensureAudio();
      if (S.selAt !== r.at) S.selJ = 0;
      S.selAt = r.at;
      S.selBlk = r.k;
      if (S.playing) songPlaySel();
      else pickBlock(r.k);
      songTilesBuild();
      blkPanel();
      saveSoon();
    });
    g.append(b);
  });
  {
    const L = $('#songLine');
    if (L && !L._on) {
      L._on = 1;
      L.addEventListener('click', () => songStartSheet(1)); /* v1.485 */
    }
  }
  try {
    blkPanel();
  } catch (e) {
    quiet(e);
  }
  songTilesTick();
}
/* v1.1 the parts a tile plays, as letters: D drums, P perc, B bass, G guitar, C chords, H hook, S strings, L loop, V vocals */
const TILE_L = [
  ['drums', 'D'],
  ['perc', 'P'],
  ['bass', 'B'],
  ['chank', 'G'],
  ['keys', 'C'],
  ['lead', 'H'],
  ['hstr', 'S'],
  ['smp', 'L'],
  ['vox', 'V']
];
function tileParts(k) {
  const core = packParts(k);
  let P = null;
  try {
    P = blockPlan(k);
  } catch (e) {
    quiet(e);
  }
  const any = f => !!(P && P.some(f));
  return TILE_L.filter(([q]) =>
    q === 'lead'
      ? any(b => b.hook)
      : q === 'hstr'
        ? any(b => b.strings)
        : q === 'smp'
          ? any(b => b.smp) && typeof smpOn === 'function' && !!SMP
          : q === 'vox'
            ? any(b => b.vox) && S.vox.some(v => v.buf)
            : core.includes(q)
  );
}
/* v1.1 the name a block has on its tile (CHORDS IN, BREAK...), for the block playing or selected */
function tileNameOf(k) {
  try {
    const runs = songRuns(),
      names = runNames(runs),
      pos = S.playing && S.auto ? S.songPos || 0 : S.selAt;
    let j = runs.findIndex(r => r.k === k && pos >= r.at && pos < r.at + r.n);
    if (j < 0) j = runs.findIndex(r => r.k === k);
    return j < 0 ? BLOCKS[k].name : names[j];
  } catch (e) {
    return BLOCKS[k] ? BLOCKS[k].name : 'this block';
  }
}
/* every screen refresh: which tile plays, how far through it, and the pack · length line */
function songTilesTick() {
  const on = S.playing && S.mode === 'track',
    pos = S.songPos || 0,
    pb = clamp((S.ui && S.ui.pbar) || 0, 0, 7),
    cur = (S.ui && S.ui.blk) ?? S.blk;
  document.querySelectorAll('#blocks .blk').forEach(b => {
    const at = +b.dataset.at,
      n = +b.dataset.n,
      now = on && (S.auto ? pos >= at && pos < at + n : +b.dataset.k === cur && at === S.selAt);
    b.classList.toggle('now', now);
    b.lastChild.style.width = now ? (S.auto ? (pos - at + (pb + 1) / 8) / n : (pb + 1) / 8) * 100 + '%' : '0';
  });
  /* v1.723 the shape strip's marker: the playhead while playing, else the selected tile */
  const mk = document.querySelector('#blkPanel .shapemark');
  if (mk) {
    const n = +(mk.parentElement.dataset.n || 1),
      at = on && S.auto ? pos + (pb + 1) / 8 : (S.selAt || 0) + 0.5;
    mk.style.left = 'calc(' + ((at / n) * 100).toFixed(2) + '% - 1px)';
    mk.classList.toggle('playing', !!(on && S.auto));
  }
  const L = $('#songLine');
  if (L) {
    const pk = curPack(),
      f = formOf(),
      t = (pk ? pk.n : 'PICK A PACK') + ' · ' + (FORMS.find(x => x[0] === f) || ['', 'SONG'])[1] + ' ' + formMins(f);
    if (L.firstChild.textContent !== t) L.firstChild.textContent = t;
  }
}
/* PLAY: the song from the selected tile, or with LOOP on just that block, round and round */
function songPlaySel() {
  const runs = songRuns(),
    r = runs.find(x => x.at === S.selAt) || runs[0];
  clearTimeout(_audT);
  if (S.loopBlk) {
    const go = () => {
      S.mode = 'track';
      S.auto = false;
      pickBlock(r.k);
      start();
    };
    if (S.playing && S.mode !== 'track') return hushThen(go); /* v1.414 coming from the groove: silence first */
    if (S.playing) stop();
    go();
  } else songJump(r.at);
}
function loopBlkToggle() {
  S.loopBlk = !S.loopBlk;
  if (S.playing) songPlaySel();
  else S.auto = false;
  try {
    blkPanel();
    refresh();
  } catch (e) {
    quiet(e);
  }
}
/* play the song from block i (o.fromBar: start inside that block; o.bars: stop again after that many bars) */
let _audT = null;
/* v1.414 Wim: going from the groove into the song, the groove's tails (reverbs, ringing notes, echoes) ran over the song's first bar.
   HUSH: the output fades out in 15 ms, every voice in the synth engine is cut, and the song starts 400 ms later after a moment of silence */
function hushThen(fn) {
  if (!ctx || !M.out || !(S.playing || songJump.ringing)) return fn();
  if (S.playing) stop();
  const g = M.out.gain,
    t = ctx.currentTime;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(0, t, 0.015);
  try {
    if (MI) MI.port.postMessage({ t: 0, ev: 'panic' });
  } catch (e) {
    quiet(e);
  }
  setTimeout(() => {
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(1, ctx.currentTime);
    fn();
  }, 400);
}
function songJump(i, o) {
  if (!songJump.inner && S.playing && S.mode !== 'track') {
    songJump.ringing = 1;
    return hushThen(() => {
      songJump.inner = 1;
      songJump.ringing = 0;
      try {
        songJump(i, o);
      } finally {
        songJump.inner = 0;
      }
    });
  }
  prePlan(); /* v1.205 heavy: plan ahead first */
  ensureAudio();
  const F = songOrder();
  i = clamp(i, 0, F.length - 1);
  clearTimeout(_audT);
  if (S.playing) stop();
  S.mode = 'track';
  S.auto = true;
  S.jumpPos = i;
  S.blk = F[i];
  S.qBlk = null;
  S.visits = {};
  for (let j = 0; j <= i; j++) S.visits[F[j]] = (S.visits[F[j]] || 0) + 1;
  start();
  S.plan = blockPlan(F[i], S.visits[F[i]] - 1);
  if (o && o.fromBar) S.pbar = o.fromBar - 1;
  if (o && o.bars) {
    _audT = setTimeout(
      () => {
        if (S.playing) stop();
        S.auto = false;
        try {
          refresh();
        } catch (e) {
          quiet(e);
        }
      },
      o.bars * 16 * sd() * 1000 + 120
    );
  }
  try {
    refresh();
  } catch (e) {
    quiet(e);
  }
}

/* ---------- the four moments ---------- */
const AUD_MOMENTS = [
  ['bass', 'THE BASS COMES IN'],
  ['hook', 'INTO THE HOOK'],
  ['down', 'INTO THE BREAK'],
  ['up', 'OUT OF THE BREAK']
];
/* where in the song a moment happens: the position of the block BEFORE the change (or -1) */
function audAt(m) {
  const F = songOrder(),
    has = (k, p) => packParts(k).includes(p);
  for (let i = 0; i < F.length - 1; i++) {
    const a = F[i],
      b = F[i + 1];
    if (a === b) continue;
    if (m === 'bass' && !has(a, 'bass') && has(b, 'bass') && a !== 5) return i;
    if (m === 'hook' && (b === 4 || b === 6) && a !== 5) return i;
    if (m === 'down' && b === 5) return i;
    if (m === 'up' && a === 5) return i;
  }
  /* a pack whose bass plays from bar one (the sequencer packs): its first moment is the beat coming in */
  if (m === 'bass') for (let i = 0; i < F.length - 1; i++) if (F[i] !== F[i + 1]) return i;
  return -1;
}
const audLabel = (m, l) => (m === 'bass' && packParts(songOrder()[0]).includes('bass') ? 'THE BEAT COMES IN' : l);
/* four bars before the change, four bars after it */
function audPlay(m) {
  const i = audAt(m);
  if (i < 0) {
    toast('This pack has no such moment at this song length');
    return;
  }
  songJump(i, { fromBar: 4, bars: 8 });
}
/* what this pack does on its own, in words, for the pack sheet */
/* what this pack does on its own, as short tags under its description */
const DROP_TAG = {
  filterSlam: 'FILTER SLAM',
  clapStack: 'CLAP STACK',
  stab: 'STRING STAB',
  seqIn: 'SEQUENCER DROP',
  octDrop: 'OCTAVE DROP',
  chime: 'CHIME DROP',
  boom: 'SUB BOOM',
  kickBack: 'KICK SLAM',
  tomFlam: 'TOM DROP',
  chordHit: 'CHORD HIT',
  softLand: 'SOFT LANDING',
  dubDrop: 'DUB DROP',
  kickClap: 'KICK + CLAP',
  bassUp: 'BASS JUMPS UP'
};
function packTags(id) {
  if (S.packMoves === false) return ['PACK MOVES OFF'];
  const L = [];
  /* v1.135 the signature tricks first: they are what makes a pack different (the cards show the first three) */
  /* v1.211 every pack lands its drop its own way: that comes first */
  {
    const D = (PACK_BY[id] || {}).drop;
    if (D && DROP_TAG[D[0]]) L.push(DROP_TAG[D[0]]);
  }
  if (PACK_SOLO[id]) L.push('SOLO');
  if (PACK_KEYUP[id] || (PACK_BY[id] && PACK_BY[id].sig === 'keyUp')) L.push('KEY UP');
  if (PACK_FALSE[id]) L.push('FALSE DROP');
  if (PACK_TEASE[id]) L.push('BASS TEASE');
  if (PACK_ECHOOUT[id]) L.push('ECHO OUT');
  if (PACK_TRANS[id])
    L.push(PACK_TRANS[id] === 'stop' ? 'FULL STOP' : PACK_TRANS[id] === 'rev' ? 'REVERSE CRASH' : 'STOP + CRASH');
  if (PACK_VAMP[id]) L.push('NEW CHORDS');
  if (PACK_BASSBRK[id]) L.push('BASS BREAK');
  if (PACK_STRIP[id]) L.push('KICK + HOOK');
  if (PACK_STRDBL[id]) L.push('STRINGS FINISH');
  if (PACK_HAND[id]) L.push('FILTER RIDES');
  if (PACK_AIR[id]) L.push('BRIGHT');
  if (PACK_FLY[id]) L.push('FLY-IN');
  if (BREAK_MEL[id]) L.push('BREAK MELODY');
  return L;
}
function packSheet() {
  sheet(b => {
    const pk = curPack() || PACKS[0],
      i = PACKS.indexOf(pk);
    if (!curPack()) setPack(pk.id);
    const go = d => {
      clearTimeout(_audT);
      if (S.playing) stop();
      setPack(PACKS[(i + d + PACKS.length) % PACKS.length].id, true);
      if (S.plan)
        try {
          S.plan = blockPlan(S.blk, 0);
        } catch (e) {
          quiet(e);
        }
      S.selAt = null;
      saveSoon();
      try {
        buildBlocks();
      } catch (e) {
        quiet(e);
      }
      packSheet();
    };
    const head = el('div', 'aphead');
    head.append(
      btn('‹', () => go(-1)),
      el('h2', '', pk.n),
      btn('›', () => go(1))
    );
    b.append(
      head,
      el('p', '', pk.d.charAt(0).toUpperCase() + pk.d.slice(1) + '. Pack ' + (i + 1) + ' of ' + PACKS.length + '.')
    );
    /* v1.460 the packs of your STYLE first: one tap each (‹ › still go through all of them) */
    {
      const st = typeof styleNow === 'function' ? styleNow() : null;
      if (st) {
        const r = el('div', 'row');
        st.packs
          .filter(id => PACK_BY[id])
          .forEach(id => {
            const x = btn(PACK_BY[id].n, () => go(PACKS.indexOf(PACK_BY[id]) - i));
            if (id === pk.id) x.classList.add('on');
            r.append(x);
          });
        b.append(r);
      }
    }
    {
      /* v1.630 pack tiles */
      const grid = el('div', 'packgrid');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px';
      PACKS.forEach((q, qi) => {
        const x = btn(q.n, () => go(qi - i));
        x.style.cssText = 'padding:10px 2px;font-size:11px';
        if (q.id === pk.id) x.classList.add('on');
        grid.append(x);
      });
      b.append(grid);
    }
    {
      const tg = el('div', 'packtags');
      /* v1.143 calmer: only the pack's first four tricks (its signature ones) */
      packTags(pk.id)
        .slice(0, 4)
        .forEach(t => tg.append(el('span', '', t)));
      b.append(tg);
    }
    const g = el('div', 'apgrid');
    AUD_MOMENTS.forEach(([m, l]) => {
      const play = btn('▶ ' + audLabel(m, l), () => audPlay(m), 'gold apmom');
      if (audAt(m) < 0) play.disabled = true;
      g.append(play);
    });
    /* PACK MOVES: one switch for everything the pack does on its own (drop-outs, builds, new chords in VERSE B, the strip-down, the big finish) */
    const pmOn = () => S.packMoves !== false,
      pm = btn('PACK MOVES: ' + (pmOn() ? 'ON' : 'OFF'), () => {
        /* v1.487 PHASE 4: ON is the safe way; turning it off asks first (it takes the builds, drops and breaks out of the song) */
        if (pmOn() && !pm.classList.contains('libsure')) {
          pm.classList.add('libsure');
          pm.textContent = 'OFF = NO BUILDS, DROPS OR BREAKS. TAP AGAIN';
          return;
        }
        S.packMoves = !pmOn();
        S.plan = null;
        saveSoon();
        try {
          buildBlocks();
        } catch (e) {
          quiet(e);
        }
        packSheet();
      });
    if (pmOn()) pm.classList.add('on');
    /* v1.143 one LENGTH button instead of eight: it opens the list, then comes back here */
    const fn = (FORMS.find(f => f[0] === formOf()) || FORMS[0])[1],
      lg = btn('LENGTH: ' + fn + ' · ' + formMins(formOf()), () => formSheet(packSheet));
    /* v1.510 MAKE IT YOURS: the four pack knobs (v1.124) with plain names, every step visible, presets first.
       SIMPLE sees ENERGY + SPACE only; FULL all four. AS PACK is the marked middle step. */
    const kr = el('div', 'pktune');
    const TUNE = [
      ['vibe', 'ENERGY', 'how bright and big it feels'],
      ['brk', 'SPACE', 'how empty the break gets'],
      ['build', 'DRAMA', 'how big the builds are'],
      ['moves', 'SURPRISES', 'how often tricks happen']
    ];
    const PRESETS = [
      ['AS PACK', { vibe: 2, brk: 2, build: 2, moves: 2 }],
      ['CLUB', { vibe: 3, brk: 3, build: 3, moves: 2 }],
      ['RADIO', { vibe: 2, brk: 1, build: 1, moves: 1 }],
      ['STRIPPED', { vibe: 1, brk: 4, build: 0, moves: 0 }]
    ];
    const setKn = (k, v) => {
      S.pkKn = S.pkKn || {};
      const o = (S.pkKn[S.pack] = S.pkKn[S.pack] || {});
      o[k] = v;
      S.plan = null;
      saveSoon();
      try {
        buildBlocks();
        topLiftSet();
      } catch (e) {
        quiet(e);
      }
    };
    const drawTune = () => {
      kr.innerHTML = '';
      const pr = el('div', 'row');
      PRESETS.forEach(([n, vals]) => {
        const x = btn(n, () => {
          Object.entries(vals).forEach(([k, v]) => setKn(k, v));
          drawTune();
        });
        if (Object.entries(vals).every(([k, v]) => pkKn(k) === v)) x.classList.add('on');
        pr.append(x);
      });
      kr.append(el('p', 'aphear', 'Make it yours:'), pr);
      TUNE.forEach(([k, cap, desc]) => {
        const W = PK_KN.find(q => q[0] === k)[2],
          rowEl = el('div', '');
        rowEl.style.cssText = 'margin:6px 0';
        const lab = el('div', '', cap + ' · ' + W[pkKn(k)] + ' — ' + desc);
        lab.style.cssText = 'font-size:11px;letter-spacing:.06em;opacity:.85;margin-bottom:3px';
        const seg = el('div', '');
        seg.style.cssText = 'display:grid;grid-template-columns:repeat(5,1fr);gap:4px';
        W.forEach((w, v) => {
          const x = btn(v === 2 ? '• ' + w : w, () => {
            setKn(k, v);
            drawTune();
          });
          x.style.cssText = 'padding:6px 1px;font-size:10px';
          if (pkKn(k) === v) x.classList.add('on');
          seg.append(x);
        });
        rowEl.append(lab, seg);
        kr.append(rowEl);
      });
      if (TUNE.some(([k]) => pkKn(k) !== 2)) {
        const rs = btn('RESET TO AS PACK', () => {
          TUNE.forEach(([k]) => setKn(k, 2));
          drawTune();
        });
        kr.append(rs);
      }
    };
    drawTune();
    b.append(
      /* v1.629 pack screen simple: no previews, no tuning here */
      row(lg),
      row(
        pm,
        btn('CLOSE', () => {
          clearTimeout(_audT);
          if (S.playing) stop();
          closeSheet();
        })
      )
    );
  });
}
