/* ---------- v1.0 FIND LOOPS: scan the whole dug record for the 3 steadiest 2-bar stretches ----------
   A good loop has its strongest hits on the beat grid and no gaps or breakdowns inside. */
function findLoops() {
  if (!DIG) return [];
  if (DIG.found && DIG.foundBpm === DIG.bpm) return DIG.found;
  const buf = DIG.buf,
    sr = buf.sampleRate,
    a = buf.getChannelData(0),
    hop = Math.round(sr * 0.005),
    beat = (60 / DIG.bpm) * sr,
    N = Math.round(8 * beat);
  if (buf.length < N * 1.2) return [];
  const E = onsetEnv(a, 0, a.length, hop),
    F = E.length,
    bf = beat / hop,
    R = new Float32Array(Math.ceil(a.length / hop));
  for (let f = 0; f < R.length; f++) {
    let e = 0;
    const i0 = f * hop;
    for (let j = i0; j < i0 + hop && j < a.length; j += 4) e += a[j] * a[j];
    R[f] = e;
  }
  const pk = f => {
    let m = 0;
    for (let d = -2; d <= 2; d++) {
      const k = Math.round(f) + d;
      if (k >= 0 && k < F) m = Math.max(m, E[k]);
    }
    return m;
  };
  const cands = [];
  /* v1.0 fix: the beat of a record does not start at sample 0. Each stretch is first slid along (up to one beat) until its 8 beat lines
     sit on the hits; before, only two fixed positions were tried, so most real loops were missed. Stretches with no hits at all no longer count */
  let gmax = 0;
  for (let f = 0; f < F; f++) if (E[f] > gmax) gmax = E[f];
  for (let s0 = 0; s0 + N + beat < a.length; s0 += Math.round(beat)) {
    let bd = 0,
      bon = -1;
    for (let d = 0; d < bf; d += 2) {
      let on = 0;
      for (let b = 0; b < 8; b++) on += pk(s0 / hop + d + b * bf);
      if (on > bon) {
        bon = on;
        bd = d;
      }
    }
    const s = Math.round(s0 + bd * hop),
      f0 = s / hop;
    let on = bon,
      all = 0,
      cnt = 0;
    for (let f = Math.floor(f0); f < Math.floor(f0 + 8 * bf) && f < F; f++) {
      all += E[f];
      cnt++;
    }
    const hits = [...Array(8)].map((_, b) => pk(f0 + b * bf)),
      hm = Math.max(...hits);
    if (hm < gmax * 0.08 || hits.filter(h => h >= hm * 0.25).length < 7) continue;
    const grid = on / 8 / (all / Math.max(1, cnt) + 1e-9);
    let mn = 1e9,
      mx = 0;
    for (let b = 0; b < 8; b++) {
      let e = 0;
      for (let f = Math.floor(f0 + b * bf); f < Math.floor(f0 + (b + 1) * bf) && f < R.length; f++) e += R[f];
      mn = Math.min(mn, e);
      mx = Math.max(mx, e);
    }
    const steady = mx > 0 ? mn / mx : 0;
    if (steady < 0.25 || mx < 1e-6) continue;
    cands.push({ s, score: grid * (0.5 + steady) });
  }
  cands.sort((x, y) => y.score - x.score);
  const out = [];
  for (const c of cands) {
    if (out.every(o => Math.abs(o.s - c.s) > N)) out.push(c);
    if (out.length === 3) break;
  }
  /* the stretch already sits on the beat: only settle on the exact hit, a few milliseconds either way */ out.forEach(
    o => (o.s = onsetSnap(buf, Math.max(0, Math.floor(o.s - sr * 0.012)), Math.round(sr * 0.036)))
  );
  DIG.found = out;
  DIG.foundBpm = DIG.bpm;
  return out;
}
function findLoopsSheet(after) {
  if (!DIG) {
    sgtSay('FIND LOOPS works on a dug record. Dig one first.');
    return;
  }
  ensureAudio();
  const L = findLoops(),
    sr = DIG.buf.sampleRate,
    mmss = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0');
  sheet(b => {
    b.append(
      el('h3', '', 'FIND LOOPS'),
      el(
        'p',
        '',
        L.length
          ? 'The 3 steadiest 2-bar stretches in this record. Tap one to hear it in your groove.'
          : 'No steady stretch found in this record. Dig another one.'
      )
    );
    const cv = el('canvas', 'dview');
    cv.width = 600;
    cv.height = 60;
    b.append(cv);
    const draw = () => {
      const g = cv.getContext('2d'),
        W = cv.width,
        H = cv.height,
        n = DIG.buf.length,
        p = digPeaks(W),
        N = ((8 * 60) / DIG.bpm) * sr;
      g.fillStyle = '#261a1f';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#bfae9a';
      for (let x = 0; x < W; x++) {
        const h = p[x] * H * 0.9;
        g.fillRect(x, H / 2 - h / 2, 1, Math.max(1, h));
      }
      L.forEach((o, i) => {
        g.fillStyle = Math.abs(o.s - DIG.st) < sr * 0.05 ? 'rgba(232,197,71,.6)' : 'rgba(47,168,154,.45)';
        g.fillRect((o.s / n) * W, 0, Math.max(3, (N / n) * W), H);
        g.fillStyle = '#fff';
        g.font = 'bold 16px sans-serif';
        g.fillText(String(i + 1), (o.s / n) * W + 3, 16);
      });
    };
    const bs = el('div', 'frow');
    L.forEach((o, i) => {
      const x = btn('LOOP ' + (i + 1) + ' · ' + mmss(o.s / sr), () => {
        DIG.st = o.s;
        digCut();
        SMP.mangled = null;
        if (!S.playing) start();
        [...bs.children].forEach(c => c.classList.remove('on'));
        x.classList.add('on');
        draw();
        after && after();
      });
      if (Math.abs(o.s - DIG.st) < sr * 0.05) x.classList.add('on');
      bs.append(x);
    });
    b.append(bs);
    b.append(
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            after && after();
          },
          'gold'
        )
      )
    );
    draw();
  });
}

/* ---------- v1.0 KEEP PITCH: stretch the loop in time to your tempo (WSOLA), so it keeps its own pitch ----------
   Each 43 ms grain is placed where it best continues the previous one; the loop wraps around, so the stretched loop is seamless too. */
function wsola(L, R, ratio) {
  const N = L.length,
    M = Math.round(N * ratio),
    W = 2048,
    Hs = 512,
    Ha = Hs / ratio,
    tol = 384,
    rd = (a, i) => a[((i % N) + N) % N];
  const oL = new Float32Array(M),
    oR = new Float32Array(M),
    nm = new Float32Array(M),
    win = new Float32Array(W);
  for (let j = 0; j < W; j++) win[j] = 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / W);
  let prev = 0;
  for (let k = 0; k * Hs < M; k++) {
    const nom = Math.round(k * Ha);
    let best = nom;
    if (k > 0) {
      const ref = prev + Hs;
      let bc = -1e18;
      for (let d = -tol; d <= tol; d += 8) {
        const c = nom + d;
        let sc = 0;
        for (let j = 0; j < W / 2; j += 8) sc += rd(L, c + j) * rd(L, ref + j) + rd(R, c + j) * rd(R, ref + j);
        if (sc > bc) {
          bc = sc;
          best = c;
        }
      }
    }
    const o = k * Hs;
    for (let j = 0; j < W; j++) {
      const q = (o + j) % M,
        w = win[j];
      oL[q] += w * rd(L, best + j);
      oR[q] += w * rd(R, best + j);
      nm[q] += w;
    }
    prev = best;
  }
  for (let i = 0; i < M; i++) {
    const n = nm[i] > 1e-3 ? nm[i] : 1;
    oL[i] /= n;
    oR[i] /= n;
  }
  return [oL, oR];
}
const smpKeep = () => S.smpKeep !== false;
function smpPlayBuf(rev) {
  if (!SMP || !smpKeep()) return rev ? SMP.rev : SMP.buf;
  if (typeof smpSSWarm === 'function') smpSSWarm();
  const want = smpSpan(),
    src = SMP.buf;
  if (Math.abs(src.duration - want) < 0.002) return rev ? SMP.rev : SMP.buf;
  const k = SMP.kp;
  if (!k || k.src !== src || Math.abs(k.want - want) > 0.002) {
    const [l, r2] = wsola(src.getChannelData(0), src.getChannelData(1), want / src.duration),
      b = ctx.createBuffer(2, l.length, src.sampleRate),
      rb = ctx.createBuffer(2, l.length, src.sampleRate);
    b.getChannelData(0).set(l);
    b.getChannelData(1).set(r2);
    rb.getChannelData(0).set(l.slice().reverse());
    rb.getChannelData(1).set(r2.slice().reverse());
    SMP.kp = { src, want, buf: b, rev: rb };
  }
  return rev ? SMP.kp.rev : SMP.kp.buf;
}

/* v1.0 CRATE menu: big genre tiles; tapping one picks the crate and digs right away */
const CRATE_IC = {
  'DISCO & BOOGIE': '🪩',
  'FUNK & SOUL': '🎸',
  'JAZZ-FUNK': '🎷',
  'LATIN & AFRO': '🪇',
  GOSPEL: '🎹',
  'STRINGS & FILM': '🎻',
  'SYNTH & ITALO': '🎛',
  SPEECH: '🗣',
  CHOIR: '🎶',
  'OLD 78s': '📻',
  'A CAPPELLAS': '🎤'
};
function digCrateSheet(after, again) {
  const ic = CRATE_IC;
  sheet(b => {
    b.append(
      el('h3', '', again ? 'ANOTHER RECORD' : 'PICK A CRATE'),
      el(
        'p',
        '',
        again
          ? 'Same crate (lit up) or a new one: tap it and it digs straight away.'
          : 'Tap a crate: it digs a record from it straight away.'
      )
    );
    const g = el('div', 'crategrid');
    const tile = (k, lab, icon) => {
      const x = el('button', 'cratetile' + (digIx() === k ? ' on' : ''));
      x.append(el('i', '', icon), el('b', '', lab));
      x.addEventListener('click', async () => {
        S.digG = k < 0 ? -1 : 100 + k;
        S._anyG = null;
        saveSoon();
        closeSheet();
        after && after();
        if (S.digging) return;
        S.digging = true;
        after && after();
        try {
          await crateDig();
        } finally {
          S.digging = false;
          after && after();
        }
      });
      g.append(x);
    };
    DIG_GENRES.forEach(([n], k) => tile(k, n, ic[n] || '💿'));
    tile(-1, 'ANY CRATE', '🎲');
    const n = stashAll().length;
    b.append(
      g,
      n
        ? row(
            btn('★ MY STASH (' + n + ')', () => {
              closeSheet();
              stashSheet(after);
            }),
            btn('CLOSE', closeSheet)
          )
        : row(btn('CLOSE', closeSheet))
    );
  });
}

/* ---------- v1.0 SAMPLE IT screen pieces ---------- */
/* CHOP PICKER (RHYTHM page): one tile per chop with a small picture of it. Left to right is the two bars; the height of each bar is
   which part of the loop plays there (a ramp = straight through, a sawtooth = a repeat, a gap = silence) */
/* v1.1 what each chop does, said by Sgt. Groove when you tap it */
const CHOP_SAY = {
  'start on 2': 'Start on 2: the loop starts one beat later. Same sound, a whole new groove.',
  'bar swap': 'Bar swap: the second bar plays first.',
  straight: 'Straight: the loop plays as it is.',
  'half-bar repeat': 'Half-bar: the first half of each bar repeats. Tighter, more hypnotic.',
  'one-beat loop': 'One beat: a single beat loops round and round. Pure trance.',
  'hold + release': 'Hold and go: it holds one beat, then lets the loop run.',
  'beat flip': 'Beat swap: two beats trade places. Same sound, new groove.',
  'beat stutter': 'Stutter: little repeats that hiccup at the end of the bar.',
  'french chop': 'French chop: the loop is cut and rearranged, filter-house style.',
  flip: 'Flip: the beats of the loop in a new order. Tap FLIP again for another one.',
  reverse: 'Reverse: the loop plays backwards.',
  'offbeat stabs': 'Offbeats: only short hits between the beats, like a house stab.',
  '3-3-2 stabs': '3-3-2: three, three, two. The classic pushed rhythm.',
  'bar hits': 'Bar hits: one hit at the start of each bar, lots of air.',
  'end roll': 'End roll: the loop rolls faster at the end of the phrase.'
};
const FLIP_DEMO = [
  0, 1, 2, 3, 20, 21, 22, 23, 8, 9, 10, 11, 4, 5, 6, 7, 16, 17, 18, 19, 28, 29, 30, 31, 12, 13, 14, 15, 12, 13, 12, 13
];
function chopGrid(p) {
  const g = el('div', 'chopgrid'),
    cur = CHOPS[chopIdx()][0];
  CHOP_PICK.forEach(([n, l, fam]) => {
    const C = CHOPS.find(c => c[0] === n);
    if (!C) return;
    /* FLIP: before your first flip the tile shows an example of one (it would look like STRAIGHT); once it plays, the tile says AGAIN */
    const ord = n === 'flip' && !(S.kn && S.kn.sample && S.kn.sample.flip) ? FLIP_DEMO : C[1](),
      b = el('button', 'ksmp choptile fam-' + fam + (cur === n ? ' on' : ''));
    let svg = '<svg viewBox="0 0 32 8" preserveAspectRatio="none" aria-hidden="true">';
    for (let i = 0; i < 32; i++) {
      const o = ord[i];
      if (o < 0) continue;
      const v = n === 'reverse' ? 31 - o : o,
        h = 1.2 + (v / 31) * 6.6;
      svg += '<rect x="' + (i + 0.12) + '" y="' + (8 - h).toFixed(2) + '" width=".76" height="' + h.toFixed(2) + '"/>';
    }
    b.innerHTML = svg + '</svg>';
    b.append(el('b', '', n === 'flip' && cur === n ? '🎲 AGAIN' : l));
    b.addEventListener('click', () => {
      ensureAudio();
      if (n === 'flip' && (cur === n || !(S.kn && S.kn.sample && S.kn.sample.flip))) flipDeal();
      chopSet(n);
      if (!S.playing) start();
      if (CHOP_SAY[n]) sgtSay(CHOP_SAY[n]);
      drawKnobs(p);
    });
    g.append(b);
  });
  return g;
}
/* what the loop does in the band: every choice of the old REPLACES knob, as a list */
function smpRoleSheet(after) {
  sheet(b => {
    b.append(
      el('h2', '', 'WHAT THE LOOP REPLACES'),
      el('p', '', 'The loop takes the place of a part of your band, or plays on top of everything.')
    );
    const L = el('div', 'rolegrid');
    SMP_MIX.forEach(([k, n]) => {
      const x = btn(k === 'full' ? 'ON TOP (NOTHING)' : n.toUpperCase(), () => {
        smpMixSet(k);
        try {
          smpApply();
        } catch (e) {
          quiet(e);
        }
        saveSoon();
        closeSheet();
        after && after();
      });
      if (smpMix() === k) x.classList.add('on');
      L.append(x);
    });
    b.append(L, row(btn('CLOSE', closeSheet)));
  });
}
