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
/* the two verses by what they play (2026-12-25): fuller than the other one = BIG VERSE, thinner = LIGHT VERSE, the same = VERSE */
function verseName() {
  const n = k => {
      const keep = S._tilePos;
      try {
        S._tilePos = -1; /* the pack's own plan, no tile's settings */
        return blockPlan(k).reduce((a, b) => a + ['bass', 'keys', 'chank'].filter(p => b.parts.includes(p) && !(p === 'bass' && b.bassOut)).length, 0);
      } catch (e) {
        return 0;
      } finally {
        S._tilePos = keep;
      }
    },
    d = n(3) - n(2);
  return d > 1 ? 'BIG VERSE' : d < -1 ? 'LIGHT VERSE' : 'VERSE';
}
function runNames(runs) {
  const V3 = runs.some(r => r.k === 3) ? verseName() : 'VERSE',
    /* what verse B really plays: SUNSET's tile said GUITAR IN while its plan leaves the guitar out */
    P3 = runs.some(r => r.k === 3) ? new Set(blockPlan(3).flatMap(b => b.parts)) : null,
    partsOf = k => packParts(k).filter(p => k !== 3 || P3.has(p));
  return runs.map((r, j) => {
    const k = r.k;
    if (k === 0) return 'INTRO';
    if (k === 5) return packBassBrk() ? 'BASS BREAK' : 'BREAK';
    if (k === 6) return 'PEAK';
    if (k === 4) return 'HOOK';
    if (k === 7) return 'OUTRO';
    const prev = j ? runs[j - 1].k : null,
      pp = prev == null ? [] : partsOf(prev),
      np = partsOf(k),
      add = ['bass', 'drums', 'chank', 'keys', 'perc'].filter(q => np.includes(q) && !pp.includes(q));
    if (k === 3 && packVamp() && !(S.patB && S.patB.ch)) return 'NEW CHORDS';
    if ((k === 2 || k === 3) && (prev === 5 || !add.length)) return k === 3 ? V3 : 'VERSE';
    if (add.length) return RUN_IN[add[0]];
    return np.length < pp.length ? 'WIND DOWN' : k === 3 ? V3 : 'VERSE';
  });
}
/* v1.723 the tile's 8 bars as a skyline: one column per bar, height = how much of the band
   plays, stacked in the tile's colour with the hook (lime) and strings (pink) on top, so a
   tile shows its shape — build, strip, answer — before you tap it. Real plan, not a label. */
function tilePlanAt(k, at) {
  const keep = S.songPos,
    keepT = S._tilePos;
  try {
    S.songPos = at;
    S._tilePos = at; /* this tile's own settings, also while the song is stopped (it read the selected tile's) */
    const F = songOrder();
    let v = 0;
    for (let i = 0; i < at; i++) if (F[i] === k) v++;
    return blockPlan(k, v);
  } catch (e) {
    quiet(e);
    return null;
  } finally {
    S.songPos = keep;
    S._tilePos = keepT;
  }
}
function tileSky(k, at, cls, plan) {
  const P = plan || tilePlanAt(k, at),
    box = el('span', 'tilesky' + (cls ? ' ' + cls : ''));
  if (!P) return box;
  const hue = BLK_HUE[BLOCKS[k].id] || '#8d8791';
  let svg = '<svg viewBox="0 0 80 30" preserveAspectRatio="none" aria-hidden="true">';
  P.forEach((b, i) => {
    const base = Math.min(5, b.parts.length),
      hk = b.hook || b.vLead ? 1 : 0,
      st = b.strings || b.vAns ? 1 : 0,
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
      '<rect rx="1.5" x="' +
      (i * w + 0.5).toFixed(1) +
      '" y="' +
      (H - h).toFixed(1) +
      '" width="' +
      (w - 1).toFixed(1) +
      '" height="' +
      h.toFixed(1) +
      '" fill="' +
      (BLK_HUE[BLOCKS[k].id] || '#8d8791') +
      '" fill-opacity="' +
      (k === 5 ? 0.55 : 0.9) +
      '"' +
      (sel ? ' stroke="#e9b949" stroke-width="1.4"' : '') +
      '/>';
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
  let say = 'Good shape: the break dips, each hook lifts, the peak is biggest.'; /* v1.818 plain words */
  if (verseB != null && hook != null && verseB > hook + 0.15) say = 'Check the shape: a verse is fuller than the hook.';
  else if (peak != null && hook != null && peak < hook) say = 'Check the shape: the peak is not the biggest part.';
  else if (brk != null && hook != null && brk > hook - 1) say = 'Check the shape: the break hardly dips.';
  box.dataset.say = say;
  return box;
}
/* v1.898 UI pass A5: a tile name is one line (VERSE B, BASS BREAK, CHORDS IN used to wrap or be cut): shrink the font
   until it fits the tile, never below 9px */
function songTileFit(g) {
  g.querySelectorAll('.blk > b').forEach(t => {
    t.style.fontSize = '';
    t.style.whiteSpace = '';
    let fs = parseFloat(getComputedStyle(t).fontSize) || 14;
    while (t.scrollWidth > t.clientWidth && fs > 9) {
      fs -= 0.5;
      t.style.fontSize = fs + 'px';
    }
    /* 5-column songs: a long name cannot fit one line even at 9px, so it wraps to two lines instead of sticking out */
    if (t.scrollWidth > t.clientWidth + 2) {
      t.style.fontSize = '9px';
      t.style.whiteSpace = 'normal';
    }
  });
}
let tileTapAt = 0,
  tileTapPos = null; /* UI audit Phase 5: the last tile tap, for the double-tap loop */
function songTilesBuild() {
  const g = $('#blocks');
  if (!g) return;
  if (typeof pbPanelDraw === 'function') pbPanelDraw(); /* A/B PATTERNS: the pattern panel rides the board's build */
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
    /* words instead of letters (Wim, 2026-12-24): who plays, or who is missing when nearly everybody does */
    const who = tileWho(r.k, tilePlanAt(r.k, r.at)),
      whoL = /^ALL BUT/.test(who) ? [] : tileWhoL(who),
      parts = el('span', 'blkwho', whoL.length > 3 ? '' : who.replace(/^ALL BUT /, 'NO ').replace(/^(NO .*) · /, '$1 OR '));
    /* more than three names did not fit a tile and were cut: the players' faces instead (2026-12-30) */
    if (whoL.length > 3) {
      parts.classList.add('faces');
      parts.setAttribute('aria-label', who);
      whoL.forEach(q => parts.append(pxFaceEl(q === 'smp' ? 'sample' : q, 'whoface')));
    }
    if (pbOn() && pbTileOf(B.id, blkSetAt(r.at)) === 'B') {
      parts.prepend(el('i', 'patchip', 'B')); /* this tile plays pattern B */
      b.classList.add('patB');
    }
    /* v1.737 one plain line in the tile's empty middle, from the same plan the skyline draws */
    const P = tilePlanAt(r.k, r.at);
    let say = '';
    /* v1.747 the tile's variation level leads the line, when the block has one (breaks and outros have none) */
    /* v1.847 plain words instead of 'level A..D' (Wim's app review: the card text was technical) */
    if (P && P.length && P[0].lvl) say = { A: 'soft', B: 'warmer', C: 'stronger', D: 'full power' }[P[0].lvl] || '';
    if (P && P.length) {
      /* a verse bar's B hook / B answer are stamped vLead / vAns (vlStamp, 50p-vlayer.js) and the
         sequencer sounds them on exactly those flags (50-sequencer.js) — the tile reads the same
         flags the player does, or a VERSE B tile could never say its hook plays */
      const hk = P.filter(x => x.hook || x.vLead).length,
        st = P.filter(x => x.strings || x.vAns).length,
        full = P.reduce((a, x) => a + x.parts.length, 0) / P.length;
      const what =
        hk >= 6 && st >= 6
          ? 'hook + strings'
          : hk >= 6
            ? 'hook plays'
            : st >= 6
              ? 'strings play'
              : hk === 0 && st === 0
                ? full <= 2.5
                  ? 'stripped back'
                  : 'no hook, no strings'
                : hk > 0 && hk < 6
                  ? 'hook comes and goes'
                  : 'strings come and go';
      say = say ? say + ' · ' + what : what;
    }
    b.append(
      el('b', '', names[j]),
      parts,
      el('small', 'blksay', say),
      tileSky(r.k, r.at, '', P),
      el('em', '', r.n > 1 ? '×' + r.n : ''),
      el('span', 'fill')
    );
    b.setAttribute('aria-label', names[j] + ', ' + r.n + (r.n > 1 ? ' blocks' : ' block'));
    /* v1.431 the dot: this tile (one of its blocks) has settings of its own */
    for (let q = 0; q < r.n; q++) if (tileChanged(r.at + q)) b.classList.add('bsset');
    if (r.at === S.selAt) b.classList.add('bssel');
    else if (r.k === sel.k) b.classList.add('twin');
    /* FIX BATCH 3: the looping tile wears the ↻ (style.css .bsloop) — the state lives on the
       tile itself, not only in the panel under it */
    if (S.loopBlk && r.at === S.selAt) b.classList.add('bsloop');
    tileHands(b, j, g); /* drag = move, hold = copy or remove (34c-tile-hands.js) */
    b.addEventListener('click', () => {
      if (handsAte()) return;
      ensureAudio();
      /* UI audit Phase 5 (2026-12-21): double-tap a tile = loop it (the ↻ LOOP TILE button
         in the panel stays — the visible way to the same switch) */
      const now = Date.now(),
        dbl = S.selAt === r.at && tileTapPos === r.at && now - tileTapAt < 320;
      tileTapAt = now;
      tileTapPos = r.at;
      if (S.selAt !== r.at) S.selJ = 0;
      S.selAt = r.at;
      S.selBlk = r.k;
      if (dbl) {
        loopBlkToggle();
        songTilesBuild();
        return;
      }
      if (S.playing) songPlaySel();
      else pickBlock(r.k);
      songTilesBuild();
      blkPanel();
      saveSoon();
    });
    g.append(b);
  });
  g.dataset.fit = '';
  songTileFit(g);
  /* the display font may arrive after the first draw: fit again once it is in */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => songTileFit(g));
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
/* v1.1 the parts a tile plays, as letters: D drums, P perc, B bass, G guitar, C chords, H hook, A answer, S sample, V vocals.
   A is the answer's letter and S the sample's since the UI audit Phase 1 (2026-12-21) — before that S meant
   strings, which said the wrong thing next to SAMPLE IT. */
const TILE_L = [
  ['drums', 'D'],
  ['perc', 'P'],
  ['bass', 'B'],
  ['chank', 'G'],
  ['keys', 'C'],
  ['lead', 'H'],
  ['hstr', 'A'],
  ['smp', 'S'],
  ['vox', 'V']
];
function tileParts(k) {
  const pat = pbTileOf(BLOCKS[k].id, blkSet(BLOCKS[k].id));
  /* a part on NONE in the pattern this tile plays is not on the tile (test drive 4: it listed a guitar that was left out) */
  return patWith(pat, () => tilePartsIn(k)).filter(([q]) => !pbMuted(q, pat));
}
function tilePartsIn(k) {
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
      ? any(b => b.hook || b.vLead)
      : q === 'hstr'
        ? any(b => b.strings || b.vAns)
        : q === 'smp'
          ? any(b => b.smp) && typeof smpOn === 'function' && !!SMP
          : q === 'vox'
            ? S.vox.some(v => v.buf) && any(b => b.vox || voxFires(b).length) /* the vocal plan too: a HOOK said ALL BUT VOCALS while somebody sang */
            : core.includes(q)
  );
}
/* those words back to the parts; FULL BAND and SILENCE give none, ALL BUT gives everybody there is except the ones it names */
function tileWhoL(who) {
  const W = who.replace(/^ALL BUT /, '').split(' · '),
    named = Object.keys(TILE_W).filter(q => W.includes(TILE_W[q]));
  if (!/^ALL BUT/.test(who)) return named;
  return Object.keys(TILE_W).filter(q => !named.includes(q) && (q === 'smp' ? !!SMP : q === 'vox' ? S.vox.some(v => v.buf) : !pbMuted(q, 'A')));
}
/* the parts of a tile in words: DRUMS · BASS, or ALL BUT HOOK, or FULL BAND */
const TILE_W = { drums: 'DRUMS', perc: 'PERC', bass: 'BASS', chank: 'GUITAR', keys: 'CHORDS', lead: 'HOOK', hstr: 'ANSWER', smp: 'SAMPLE', vox: 'VOCALS' };
function tileWho(k, plan) {
  const pat = plan && plan[0] && plan[0].vPat ? 'B' : 'A';
  return patWith(pat, () => tileWhoIn(k, plan, pat));
}
function tileWhoIn(k, plan, pat) {
  /* with the tile's own plan: what LESS, MORE and PARTS changed shows on the tile */
  const out0 = q => pbMuted(q, pat),
    plays = (q, b) =>
      !(b.mute && b.mute[q]) && (q === 'lead' ? b.hook || b.vLead : q === 'hstr' ? b.strings || b.vAns : b.parts.includes(q)),
    old = tileParts(k).map(q => q[0]),
    P =
      plan && plan.length
        ? TILE_L.map(q => q[0]).filter(q => (q === 'smp' || q === 'vox' ? old.includes(q) : !out0(q) && plan.some(b => plays(q, b))))
        : old;
  const all = TILE_L.map(q => q[0]).filter(
      q => (q === 'smp' ? !!SMP : q === 'vox' ? S.vox.some(v => v.buf) : !out0(q)) || P.includes(q)
    ),
    out = all.filter(q => !P.includes(q)),
    say = L => TILE_L.map(q => q[0]).filter(q => L.includes(q)).map(q => TILE_W[q]).join(' · ');
  if (!P.length) return 'SILENCE';
  if (!out.length) return 'FULL BAND';
  return out.length <= 2 && P.length > 3 ? 'ALL BUT ' + say(out) : say(P);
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
    /* UI audit Phase 5 (2026-12-21): the strip's own line names the pack in use too — with
       none picked it is the default pack, not PICK A PACK (§22.1, same fix as #blkInfo) */
    const pk = packInUse(),
      f = formOf(),
      t =
        (pk ? pk.n + (curPack() ? '' : ' · DEFAULT') : 'PICK A PACK') +
        ' · ' +
        (ordOwn() ? 'YOUR ORDER' : (FORMS.find(x => x[0] === f) || ['', 'SONG'])[1]) +
        ' ' +
        ordMins(f);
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
    songTilesBuild(); /* FIX BATCH 3: the tile badge follows the button too, not only the double-tap */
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
    KBED.cur = null; /* the keys bed bows again after a panic */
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
/* v1.737 HEAR THE MOVES (Wim): a quick check of the selected pack's major moves on your own groove.
   One tap plays each move as a 4-bar loop in song order, named big on the button while it plays;
   tap again (or pick another pack, or close) to stop. A check, not the song: selection is unchanged
   and TO THE SONG still starts the song. Moves are read from the pack + the real plan (tileMoves),
   never a hardcoded list, so pack content changes flow through. */
const HM = { on: false, items: [], i: 0, timer: null };
function packMovesList() {
  const pk = curPack();
  if (!pk) return [];
  const F = songOrder(),
    items = [],
    seen = new Set(),
    add = (label, pos, fromBar, key) => {
      if (pos < 0 || seen.has(key || label)) return;
      seen.add(key || label);
      items.push({ label, pos, fromBar });
    };
  /* the way into the break, with what the break is made of */
  const bi = F.findIndex((k, i) => k === 5 && i > 0);
  if (bi > 0) add('THE BREAK · ' + (BRK_NAME[pk.brk] || mvName(pk.brk)), bi - 1, 7);
  /* the pack's signature moves, where the plan actually puts them (each kind once, first time) */
  const MAJOR = ['falseDrop', 'tease', 'hand', 'strdbl', 'solo', 'echo', 'key', 'party', 'shift'];
  F.forEach((k, pos) => {
    let rows = [];
    try {
      rows = tileMoves(pos);
    } catch (e) {
      quiet(e);
    }
    rows
      .filter(r => MAJOR.includes(r.id))
      .forEach(r => add(r.text.toUpperCase(), pos, r.id === 'tease' || r.id === 'echo' ? 5 : 1, r.id));
  });
  /* the drop into the peak (or the hook): the pack's own landing, with two bars of build before it */
  let di = F.findIndex((k, i) => k === 6 && i > 0);
  if (di < 0) di = F.findIndex((k, i) => k === 4 && i > 0 && F[i - 1] !== 5);
  if (di > 0 && pk.drop && pk.drop[0]) add('THE DROP · ' + mvName(pk.drop[0]).toUpperCase(), di - 1, 7);
  items.sort((a, b) => a.pos - b.pos || a.fromBar - b.fromBar);
  const cap = (S.bpm || 120) < 100 ? 5 : 6;
  if (items.length <= cap) return items;
  /* keep the break and the drop whatever else the plan offered */
  const keep = items.filter(x => /^(THE BREAK|THE DROP)/.test(x.label)),
    rest = items.filter(x => !keep.includes(x)).slice(0, cap - keep.length);
  return [...keep, ...rest].sort((a, b) => a.pos - b.pos || a.fromBar - b.fromBar);
}
function hearMovesDraw() {
  document.querySelectorAll('.hearmoves').forEach(b => {
    const big = b.querySelector('b'),
      small = b.querySelector('small');
    if (!big || !small) return;
    if (HM.on && HM.items[HM.i]) {
      big.textContent = '▶ ' + HM.items[HM.i].label;
      small.textContent = 'tap to stop · move ' + (HM.i + 1) + ' of ' + HM.items.length;
      b.classList.add('playing');
    } else {
      const pk = curPack();
      big.textContent = pk ? '▶ HEAR ' + ownS(pk.n) + ' MOVES' : '▶ HEAR THE MOVES';
      small.textContent = pk
        ? ownS(pk.n) + ' tricks on your groove, 4 bars each'
        : "this pack's tricks on your groove, 4 bars each";
      b.classList.remove('playing');
    }
  });
}
function hearMovesStop() {
  if (!HM.on) return;
  HM.on = false;
  clearTimeout(HM.timer);
  clearInterval(HM.sync);
  HM.timer = null;
  if (S.playing) stop();
  S.auto = false;
  hearMovesDraw();
  try {
    refresh();
  } catch (e) {
    quiet(e);
  }
}
function hearMovesNext() {
  if (!HM.on) return;
  HM.i++;
  if (HM.i >= HM.items.length) {
    hearMovesStop();
    toast('That was ' + (curPack() ? curPack().n : 'the pack') + ' — tap a pack, then NEXT');
    return;
  }
  hearMovesPlay();
}
function hearMovesPlay() {
  const it = HM.items[HM.i];
  if (!it) return hearMovesStop();
  songJump(it.pos, { fromBar: it.fromBar, bars: 99 });
  hearMovesDraw();
  clearTimeout(HM.timer);
  HM.timer = setTimeout(hearMovesNext, 4 * 16 * sd() * 1000);
}
function hearMovesToggle() {
  packHearStop();
  if (HM.on) return hearMovesStop();
  if (!curPack()) return toast('Pick a pack first');
  if (S.packMoves === false) return toast('PACK MOVES is off — turn it on in PACK DETAILS to hear them');
  ensureAudio();
  HM.items = packMovesList();
  if (!HM.items.length) return toast('No major moves planned at this song length');
  HM.on = true;
  HM.i = 0;
  /* redraws (refresh, sheet rebuilds) replace the button: keep its label honest */
  HM.sync = setInterval(hearMovesDraw, 400);
  hearMovesPlay();
}
/* PHILLY STRINGS' MOVES, PARIS FILTER'S MOVES */
const ownS = n => n + (/S$/i.test(n) ? "'" : "'S");
function hearMovesBtn() {
  const b = btn('', () => hearMovesToggle());
  b.classList.add('hearmoves');
  const pk = curPack();
  b.append(
    el('b', '', pk ? '▶ HEAR ' + ownS(pk.n) + ' MOVES' : '▶ HEAR THE MOVES'),
    el(
      'small',
      '',
      pk ? ownS(pk.n) + ' tricks on your groove, 4 bars each' : "this pack's tricks on your groove, 4 bars each"
    )
  );
  setTimeout(hearMovesDraw, 0);
  return b;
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
  if (PACK_STRDBL[id]) L.push('ANSWER FINISH');
  if (PACK_HAND[id]) L.push('FILTER RIDES');
  if (PACK_AIR[id]) L.push('BRIGHT');
  if (PACK_FLY[id]) L.push('FLY-IN');
  if (BREAK_MEL[id]) L.push('BREAK MELODY');
  return L;
}
/* a pack tile's shape in miniature: one column per block, taller = fuller, gold line = brighter/open */
function packShapeMini(q) {
  const box = el('span', 'pkshape');
  try {
    const F = packOrder(q),
      W = 100,
      H = 26,
      st = PACK_STORY[q.id];
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    F.forEach((k, i) => {
      const h = Math.max(2, (blockEnergy(k) / 7) * (H - 4)),
        w = W / F.length;
      svg +=
        '<rect rx="1" x="' +
        (i * w + 0.4).toFixed(1) +
        '" y="' +
        (H - h).toFixed(1) +
        '" width="' +
        (w - 0.8).toFixed(1) +
        '" height="' +
        h.toFixed(1) +
        '" fill="' +
        (BLK_HUE[BLOCKS[k].id] || '#8d8791') +
        '" fill-opacity="' +
        (k === 5 ? 0.5 : 0.85) +
        '"/>';
    });
    let d = '';
    F.forEach((k, i) => {
      const x = ((i + 0.5) * W) / F.length,
        y = H - 2 - storyAt(st, F.length > 1 ? i / (F.length - 1) : 0, k) * (H - 6);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    });
    box.innerHTML =
      svg +
      '<path d="' +
      d +
      '" fill="none" stroke="#e9b949" stroke-width="1.6" ' +
      'vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  } catch (e) {
    quiet(e);
  }
  return box;
}
/* one plain sentence for a pack tile: what kind of song, and how it grows */
const packTileSay = q => {
  const genre = (q.d || '').split(':')[0],
    story = STORY_NAME[PACK_STORY[q.id]] || '';
  return (genre.charAt(0).toUpperCase() + genre.slice(1) + (story ? ', ' + story : '') + '.').replace('..', '.');
};
const PACK_SHAPE_SAY = 'Bars: how full each part is. Gold line: how bright and open the sound gets.';
function packSheet() {
  sheet(b => {
    b.classList.add('packbox');
    const PL_ = packsOn().includes(curPack()) || !curPack() ? packsOn() : (PACKS.includes(curPack()) ? PACKS : DARK_PACKS) /* an older song's pack brings its own shelf */,
      pk = curPack() || PL_[0],
      i = PL_.indexOf(pk);
    if (!curPack()) setPack(pk.id);
    const go = d => {
      hearMovesStop();
      clearTimeout(_audT);
      if (S.playing) stop();
      setPack(PL_[(i + d + PL_.length) % PL_.length].id, true);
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
      el(
        'p',
        'pkdesc',
        pk.d.charAt(0).toUpperCase() + pk.d.slice(1) + '. Pack ' + (i + 1) + ' of ' + PL_.length + '.'
      )
    );
    /* v1.737 one grid of all 11 packs (the style row above it only duplicated these tiles);
       each tile shows its shape and says in plain words what kind of song it makes */
    const grid = el('div', 'packgrid');
    PL_.forEach((q, qi) => {
      const x = btn('', () => go(qi - i));
      x.classList.add('pktile');
      if (q.id === pk.id) x.classList.add('on');
      x.append(el('b', '', q.n), packShapeMini(q), el('small', '', packTileSay(q)));
      grid.append(x);
    });
    b.append(grid, el('p', 'pkshape-say', PACK_SHAPE_SAY));
    const tg = el('div', 'packtags');
    packTags(pk.id)
      .slice(0, 4)
      .forEach(t => tg.append(el('span', '', t)));
    b.append(tg, hearMovesBtn());
    /* PACK MOVES: one switch for everything the pack does on its own (drop-outs, builds, new chords in VERSE B, the strip-down, the big finish) */
    const pmOn = () => S.packMoves !== false,
      pm = btn('PACK MOVES: ' + (pmOn() ? 'ON' : 'OFF'), () => {
        if (pmOn() && !pm.classList.contains('libsure')) {
          pm.classList.add('libsure');
          pm.textContent = 'OFF = NO BUILDS, DROPS OR BREAKS. TAP AGAIN';
          return;
        }
        hearMovesStop();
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
    b.append(
      row(
        pm,
        btn('CLOSE', () => {
          hearMovesStop();
          clearTimeout(_audT);
          if (S.playing) stop();
          closeSheet();
        })
      )
    );
  });
}
