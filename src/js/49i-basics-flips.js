/* ---------- v2.093 SAMPLE IT: the basics and the flip cards (Wim, 2026-12-23: "Start with basics first … Flip cards great idea") ----------
   LOOP page: pitch, the loop's own BPM, timestretch, how much of the loop plays, and three EQ cuts.
   FLIPS page: four ready versions of the loop (a chop, a filter move, a pump, a bit of dirt), dealt like the other layers' cards. */
const smpPg = () => S.smpPage || 'basic';
const smpBtn = (t, f, c) => {
    const b = el('button', 'ksmp ' + (c || 'kset'), t);
    b.addEventListener('click', f);
    return b;
  },
  smpRow = (cls, ...xs) => {
    const r = el('div', 'srow2 ' + cls);
    r.append(...xs);
    return r;
  };
/* write one or more of the loop's settings (S.kn.sample) and hear them */
function smpKnSet(o) {
  S.kn = S.kn || {};
  S.kn.sample = { ...(S.kn.sample || {}), ...o };
  if (ctx) smpApply();
  saveSoon();
}

/* ---- PLAYS: the whole loop, or only a piece of it round and round (one bar, two beats, one beat) ---- */
const smpHasBeat = () => !!SMP && !(SMP.from === 'rec' && SMP.kind && SMP.kind !== 'loop');
const smpEvery2 = () => !!(S.kn && S.kn.sample && S.kn.sample.every2);
/* a STAB (one hit on beat 1 of each bar, from a record without a beat): on every bar, or once every 2 bars. A switched one keeps its row
   after a reload too, when the app no longer knows it was a stab */
function smpHits(redo) {
  if (!SMP || !(SMP.kind === 'stab' || smpEvery2())) return [];
  const e2 = smpEvery2(),
    b = (t, v) =>
      smpBtn(
        t,
        () => {
          ensureAudio();
          smpKnSet({ every2: v });
          if (S.smp.on && !S.playing) start();
          redo();
        },
        'kset' + (e2 === !!v ? ' on' : '')
      );
  return [smpRow('playsrow', el('span', 'olab', 'HITS'), b('EVERY BAR', 0), b('EVERY 2 BARS', 1))];
}
function smpPlays(redo) {
  const out = [],
    big = smpB() === 2,
    names = big ? ['4 BARS', '2 BARS', '1 BAR', '2 BEATS'] : ['2 BARS', '1 BAR', '2 BEATS', '1 BEAT'],
    len = smpLen(),
    hear = () => {
      ensureAudio();
      if (S.smp.on && !S.playing) start();
      saveSoon();
      redo();
    };
  out.push(
    smpRow(
      'playsrow',
      el('span', 'olab', 'PLAYS'),
      ...SMP_LEN.map(([n], i) =>
        smpBtn(
          names[i],
          () => {
            S.smpStart = n >= 32 ? 0 : Math.floor((S.smpStart || 0) / n) * n;
            S.smpLen = n;
            hear();
          },
          'kset' + (len === n ? ' on' : '')
        )
      )
    )
  );
  if (len < 32) {
    const xs = [];
    for (let s = 0; s < 32; s += len) {
      const x = smpBtn(
        String(s / len + 1),
        () => {
          S.smpStart = s;
          hear();
        },
        'kset' + (smpStart() === s ? ' on' : '')
      );
      x.setAttribute('aria-label', 'Play piece ' + (s / len + 1) + ' of ' + 32 / len);
      xs.push(x);
    }
    out.push(smpRow('piecerow', el('span', 'olab', 'PIECE'), ...xs));
  }
  return out;
}

/* ---- the loop's own BPM: how much of the sound counts as two bars. Too high or low and the loop drifts against the drums ---- */
const smpBpmBase = () => (SMP && SMP.clean ? (8 * (SMP.bars === 4 ? 2 : 1) * 60 * SMP.buf.sampleRate) / SMP.clean.L.length : S.bpm);
function smpBpmMove(d, mult) {
  if (!SMP) return;
  ensureAudio();
  if (SMP.from === 'rec' && DIG) {
    DIG.bpm = clamp(mult ? DIG.bpm * mult : DIG.bpm + d, 50, 220);
    digCut();
    SMP.mangled = null;
  } else {
    /* no record behind it (RESAMPLE, a short file, a saved loop): the window over the loop's own sound gets shorter or longer */
    const base = smpBpmBase(),
      to = clamp((SMP.bpmAt || base) + d, base * 0.8, base * 1.25),
      C = SMP.clean,
      N = Math.max(64, Math.round((C.L.length * base) / to)),
      cut = a => {
        const x = new Float32Array(N);
        x.set(a.subarray(0, Math.min(N, a.length)));
        return x;
      },
      keep = { bars: SMP.bars, kind: SMP.kind, name: SMP.name, bpmAt: Math.abs(to - base) < 0.05 ? null : to };
    smpSet(cut(C.L), cut(C.R || C.L), SMP.buf.sampleRate, SMP.bpm, SMP.kroot, true);
    Object.assign(SMP, keep);
    smpStore();
  }
  saveSoon();
}
const smpBpmShown = () => (SMP.from === 'rec' && DIG ? DIG.bpm : SMP.bpmAt || smpBpmBase());

/* ---- three cuts: LOW, MID, HIGH. LOW also goes by itself while your bass plays (smpApply); a tap says otherwise ---- */
const smpLowAuto = () =>
    !['bass', 'alone', 'dp', 'kick'].includes(smpMix()) &&
    !S.smpSolo &&
    !(S.players.bass && S.players.bass.mute) &&
    !(SMP && SMP.src && SMP.src !== 'band'),
  smpEq = k => {
    const v = S.kn && S.kn.sample ? S.kn.sample['eq' + k] : null;
    return v == null ? (k === 'L' ? smpLowAuto() : false) : !!v;
  };
function smpEqApply(t) {
  if (!M.smpEqL) return;
  const own = S.kn && S.kn.sample && S.kn.sample.eqL === 1;
  M.smpEqL.gain.setTargetAtTime(own ? -30 : 0, t, 0.03);
  M.smpEqM.gain.setTargetAtTime(smpEq('M') ? -20 : 0, t, 0.03);
  M.smpEqH.gain.setTargetAtTime(smpEq('H') ? -30 : 0, t, 0.03);
}

function smpBasics(p) {
  const box = el('div', 'smpbasic'),
    redo = () => drawKnobs(p),
    st = Math.round(smpK('pitch', 0.5) * 24 - 12),
    inKey = S.smpKey !== false && smpKeep(),
    /* v2.095 with IN KEY on, − and + go to the next step that still fits your chords */
    pitch = d => () => {
      ensureAudio();
      let to = st + d;
      while (inKey && Math.abs(to) < 12 && !pitchFits(to)) to += d;
      setKn('sample', 'pitch', (clamp(to, -12, 12) + 12) / 24);
      saveSoon();
      redo();
    },
    val = (t, s) => {
      const x = el('span', 'stepval');
      x.append(el('b', '', t), el('small', '', s));
      return x;
    };
  box.append(
    smpRow(
      'steprow',
      el('span', 'olab', 'PITCH'),
      smpBtn('−', pitch(-1)),
      val(st === 0 ? 'ORIGINAL' : (st > 0 ? '+' : '−') + Math.abs(st), st === 0 ? 'pitch' : Math.abs(st) === 1 ? 'half step' : 'half steps'),
      smpBtn('+', pitch(1)),
      smpBtn(
        inKey ? 'IN KEY ✓' : 'IN KEY',
        () => {
          S.smpKey = !inKey;
          if (S.smpKey) S.smpKeep = true; /* in key needs the stretch: a turntable cannot do both */
          sgtSay(S.smpKey ? 'In key: the loop is tuned to your chords, and PITCH steps to what fits.' : 'The loop plays in its own key.');
          saveSoon();
          redo();
        },
        'kset' + (inKey ? ' on' : '')
      )
    )
  );
  if (smpHasBeat()) {
    const rec = SMP.from === 'rec' && DIG,
      b = smpBpmShown(),
      mv = (d, m) => () => {
        smpBpmMove(d, m);
        redo();
      };
    box.append(
      smpRow(
        'steprow',
        el('span', 'olab', 'BPM'),
        smpBtn('−', mv(-0.5)),
        val(b.toFixed(1), "the loop's own"),
        smpBtn('+', mv(0.5)),
        rec
          ? smpBtn(b > 110 ? '÷ 2' : '× 2', mv(0, b > 110 ? 0.5 : 2))
          : smpBtn(
              'RESET',
              mv(smpBpmBase() - b)
            )
      )
    );
  }
  box.append(...smpHits(redo), ...smpPlays(redo));
  box.append(
    smpRow(
      'eqrow',
      el('span', 'olab', 'EQ CUT'),
      ...[
        ['L', 'LOW'],
        ['M', 'MID'],
        ['H', 'HIGH']
      ].map(([k, l]) => {
        const cut = smpEq(k),
          x = smpBtn(
            '',
            () => {
              ensureAudio();
              smpKnSet({ ['eq' + k]: cut ? 0 : 1 });
              redo();
            },
            'kset eqb' + (cut ? ' cut' : '')
          ),
          auto = k === 'L' && cut && !(S.kn && S.kn.sample && S.kn.sample.eqL === 1);
        x.append(el('b', '', l), el('small', '', auto ? 'cut for your bass' : cut ? 'cut' : 'in'));
        return x;
      })
    )
  );
  const keep = smpKeep(),
    sbtn = smpBtn(
      '',
      () => {
        S.smpKeep = !keep;
        /* VINYL SPEED is the bare turntable: IN KEY goes off with it, and comes back with the stretch */
        if (keep) {
          S.smpKeyWas = S.smpKey !== false;
          S.smpKey = false;
        } else if (S.smpKeyWas) S.smpKey = true;
        saveSoon();
        redo();
      },
      'kset stretchb' + (keep ? ' on' : '')
    );
  sbtn.append(
    el('b', '', keep ? 'TIMESTRETCH ✓' : 'VINYL SPEED'),
    el('small', '', keep ? 'follows your tempo, keeps its pitch' : 'follows your tempo, the pitch moves along')
  );
  box.append(smpRow('stretchrow', sbtn));
  return box;
}

/* ---- FLIP CARDS ---- */
/* the loop's eight beats: which notes sound in each, and how hard it starts. Read once per loop */
function smpBeats() {
  if (!SMP || !SMP.buf) return null;
  if (SMP._beats && SMP._beats.buf === SMP.buf) return SMP._beats.B;
  const a = SMP.buf.getChannelData(0),
    sr = SMP.buf.sampleRate,
    n = a.length / 8,
    e = (i0, i1) => {
      let s = 0;
      for (let i = Math.max(0, i0 | 0); i < i1 && i < a.length; i++) s += a[i] * a[i];
      return s / Math.max(1, i1 - i0);
    },
    B = [];
  for (let b = 0; b < 8; b++) {
    const c = chromaOf(a, sr, b * n, (b + 1) * n),
      tot = c.reduce((x, y) => x + y, 0) || 1,
      w = sr * 0.05;
    B.push({ c: c.map(x => x / tot), on: Math.min(1, e(b * n, b * n + w) / (e(b * n, (b + 1) * n) * 3 + 1e-9)) });
  }
  SMP._beats = { buf: SMP.buf, B };
  return B;
}
/* how well eight beats in this order sit on your chords and your kick (0 to about 1.3) */
function flipScore(ord8) {
  const B = smpBeats();
  if (!B) return 0;
  const sh = ((Math.round(smpSemi()) % 12) + 12) % 12,
    kick = (S.players.drums && S.players.drums.pat) || [];
  let v = 0;
  for (let i = 0; i < 8; i++) {
    const q = B[ord8[i]];
    let f = 0;
    for (const h of [0, 2]) {
      const pcs = chordPcs(slotAtS(h + (i >> 2), (i % 4) * 4));
      for (let k = 0; k < 12; k++) if (pcs.includes((k + sh) % 12)) f += q.c[k] / 2;
    }
    const d = kick.length ? kick[(i * 4) % kick.length] : null;
    v += f + (d && d.k ? 0.3 : 0.12) * q.on;
  }
  return v / 8;
}
/* v2.093 FLIP picks with ears: 30 random orders, one of the four that sit best on your chords and kick (it used to take the first one) */
let FLIPBEST_OFF = false;
function flipBest() {
  if (FLIPBEST_OFF) return flipDeal();
  const L = [];
  for (let i = 0; i < 30; i++) {
    /* no beat an octave up any more: on a voice it squeaks */
    const ord = flipDeal(),
      oct = Array(8).fill(0);
    L.push({ ord, oct, v: flipScore(Array.from({ length: 8 }, (_, b) => ord[b * 4] >> 2)) });
  }
  L.sort((a, b) => b.v - a.v);
  const w = L[Math.floor(Math.random() * 4)];
  S.kn.sample = { ...S.kn.sample, flip: w.ord, flipOct: w.oct };
  return w.ord;
}
/* the two beats (0, 8, 16 or 24) that sit best on your chords all the way through */
function bestPair() {
  let bi = 0,
    bv = -9;
  for (let k = 0; k < 4; k++) {
    const v = flipScore([0, 1, 0, 1, 0, 1, 0, 1].map(x => k * 2 + x));
    if (v > bv) {
      bv = v;
      bi = k;
    }
  }
  return bi * 8;
}
/* [family, name, what you hear, chop, settings]. sweep: the number in SMP_SW; len 8 = two beats round and round; turn 2 = only in the last bar of 8; db = make-up,
   measured on three records so every card is about as loud as the clean loop. Each deal takes one of every family.
   v2.095 retuned: the filter moves follow 8-bar phrases, less ringing, and the special moves (backwards, stutter) are one bar of punctuation, not two */
const FLIP_CARDS = [
  ['move', 'SLOW OPEN', 'the filter opens over 8 bars', 'straight', { db: -1, filter: 0.88, res: 0.35, sweep: 1 }],
  ['move', 'TIDE', 'in and out like the sea', 'straight', { db: -1, filter: 0.8, res: 0.3, sweep: 2 }],
  ['move', 'JET STREAM', 'a big whoosh passes through', 'straight', { filter: 0.95, phaser: 0.6, pump: 0.6 }],
  ['move', 'THIN AIR', 'the low end drains, then drops back', 'straight', { ftype: 0.9, filter: 0.5, res: 0.25, sweep: 1 }],
  ['move', 'WAH CLUB', 'the filter opens on every beat', 'straight', { db: -1.5, filter: 0.72, res: 0.5, sweep: 9 }],
  ['loop', 'TWO-BEAT TRANCE', 'the best two beats, round and round', 'straight', { len: 8, filter: 0.75, res: 0.35, sweep: 2, pump: 0.6 }],
  ['loop', 'STUCK GROOVE', 'one beat per bar, hypnotic', 'one-beat loop', { filter: 0.75, res: 0.35, sweep: 2, pump: 0.6 }],
  ['loop', 'HOLD AND GO', 'it holds, then lets go', 'hold + release', { filter: 0.88, vinyl: 0.12 }],
  ['loop', 'HALF AND HALF', 'the first half says it twice', 'half-bar repeat', { pump: 0.6, vinyl: 0.12 }],
  ['flip', 'FRESH FLIP', 'the beats in a new order', 'flip', { pump: 0.55 }],
  ['flip', 'DUSTY FLIP', 'a new order, off an old sampler', 'flip', { vinyl: 0.55, filter: 0.85, pump: 0.6 }],
  ['flip', 'SWAP SHOP', 'two beats trade places', 'beat flip', { phaser: 0.25 }],
  ['flip', 'LATE START', 'starts a beat later', 'start on 2', { filter: 0.92, pump: 0.6 }],
  ['flip', 'BACKSPIN', 'the last bar of 8 runs backwards', 'reverse', { turn: 2, vinyl: 0.12 }],
  ['gate', 'OFFBEAT STABS', 'short hits between the kicks', 'offbeat stabs', { db: 2.5, filter: 0.9, eqL: 1 }],
  ['gate', 'PUSHED STABS', 'three, three, two', '3-3-2 stabs', { db: 2.5, phaser: 0.25, eqL: 1 }],
  ['gate', 'BIG AIR', 'one hit per bar, lots of space', 'bar hits', { db: 2, vinyl: 0.12 }],
  ['gate', 'HICCUP', 'the last bar of 8 stutters', 'beat stutter', { turn: 2, pump: 0.55 }]
];
/* how much of the loop's sound is left after a card's chop (1 = as much as the whole loop), its LOW cut counted in: a stab card on a loop with nothing
   between the beats, or nothing but bass, would be silence */
function chopSound(name, noLow) {
  const C = CHOPS.find(c => c[0] === name);
  if (!C || !SMP || !SMP.buf) return 1;
  const a = SMP.buf.getChannelData(0),
    n = a.length / 32,
    w = 1 - Math.exp((-2 * Math.PI * 300) / SMP.buf.sampleRate);
  let lp = 0,
    all = 1e-9;
  const E = Array.from({ length: 32 }, (_, i) => {
      let s = 0;
      for (let k = Math.floor(i * n); k < (i + 1) * n && k < a.length; k++) {
        lp += w * (a[k] - lp);
        const v = noLow ? a[k] - lp : a[k];
        s += v * v;
        all += a[k] * a[k] / 32;
      }
      return s;
    }),
    on = C[1]().filter(i => i >= 0);
  return on.length ? on.reduce((x, i) => x + E[i], 0) / on.length / all : 0;
}
let SMP_DECK = null; /* {id, L: the four cards, seen} */
const smpDeckId = () => (SMP ? (SMP.title || '') + '|' + Math.round(SMP.buf.length / 2000) + '|' + (SMP.from === 'rec' && DIG ? Math.round(DIG.st / 2000) : '') : '');
function flipDeck(fresh) {
  const id = smpDeckId();
  if (!fresh && SMP_DECK && SMP_DECK.id === id) return SMP_DECK.L;
  const seen = SMP_DECK && SMP_DECK.id === id ? SMP_DECK.seen : [],
    mine = S.kn && S.kn.sample ? { flip: S.kn.sample.flip, flipOct: S.kn.sample.flipOct } : {};
  const L = ['move', 'loop', 'flip', 'gate'].map(fam => {
    const fit = FLIP_CARDS.filter(c => c[0] === fam && (fam !== 'gate' || chopSound(c[3], c[4].eqL) > 0.02)),
      all = fit.length ? fit : FLIP_CARDS.filter(c => c[0] === fam),
      left = all.filter(c => !seen.includes(c[1])),
      c = (left.length ? left : all)[Math.floor(Math.random() * (left.length || all.length))];
    if (!left.length) all.forEach(x => seen.splice(seen.indexOf(x[1]), 1));
    seen.push(c[1]);
    const o = { fam, n: c[1], say: c[2], chop: c[3], set: c[4] };
    if (c[3] === 'flip') {
      flipBest();
      o.flip = S.kn.sample.flip;
      o.flipOct = S.kn.sample.flipOct;
    }
    if (c[4].len === 8) o.start = bestPair();
    return o;
  });
  /* dealing changes nothing you hear: the flip that was playing stays */
  if (S.kn && S.kn.sample) S.kn.sample = { ...S.kn.sample, ...mine };
  SMP_DECK = { id, L, seen };
  return L;
}
/* put a card on the loop. PITCH, IN KEY, BPM, volume, MID / HIGH and the part it replaces stay yours */
function flipUse(c) {
  const s = (c && c.set) || {},
    K = { ...((S.kn && S.kn.sample) || {}) };
  for (const k of ['filter', 'res', 'ftype', 'phaser', 'vinyl', 'pump']) {
    if (s[k] == null) delete K[k];
    else K[k] = s[k];
  }
  if (s.sweep) K.sweep = (s.sweep + 0.5) / SMP_SW.length;
  else delete K.sweep;
  if (s.eqL) K.eqL = 1;
  else if (K.card && K.cardEq) delete K.eqL;
  K.cardEq = s.eqL ? 1 : 0;
  K.chopN = c ? c.chop : 'straight';
  K.chopTurn = s.turn || false;
  /* a stab card on a loop with little between the beats gets a bit more, up to 10 dB */
  const db = (s.db || 0) + (c && c.fam === 'gate' && !s.turn ? clamp(-8 * Math.log10(Math.max(0.02, chopSound(c.chop, s.eqL))), 0, 10) : 0);
  if (db) K.cardDb = Math.round(db * 10) / 10;
  else delete K.cardDb;
  K.card = c ? c.n : 'CLEAN';
  if (c && c.flip) {
    K.flip = c.flip;
    K.flipOct = c.flipOct;
  }
  S.kn = S.kn || {};
  S.kn.sample = K;
  S.smpLen = s.len || 32;
  S.smpStart = s.len ? c.start || 0 : 0;
  S._swLab = null;
  ensureAudio();
  if (!S.smp.on) S.smp.on = true;
  if (!S.playing) start();
  smpApply();
  saveSoon();
}
/* the picture: which part of the loop plays when (the chop's order), under the filter's movement */
function flipPic(c) {
  const s = c.set,
    ord = c.flip || (CHOPS.find(x => x[0] === c.chop) || CHOPS[0])[1](),
    ln = s.len || 32,
    st = c.start || 0;
  let g = '<svg viewBox="0 0 64 20" preserveAspectRatio="none" aria-hidden="true">';
  for (let i = 0; i < 32; i++) {
    const turn = s.turn && i < 24;
    let o = turn ? i : ord[i];
    if (o < 0) continue;
    o = (st + (o % ln)) % 32;
    if (c.chop === 'reverse' && !turn) o = 31 - (i - 24) * 2;
    const h = 3 + (o / 31) * 11;
    g += '<rect x="' + (i * 2 + 0.2) + '" y="' + (19 - h).toFixed(1) + '" width="1.6" height="' + h.toFixed(1) + '" fill="currentColor"/>';
  }
  const sw = s.sweep ? SMP_SW[s.sweep] : null;
  if (sw || s.phaser) {
    const f = sw ? SW_SHAPE[sw[2]] || SW_SHAPE.wave : SW_SHAPE.wave,
      rounds = sw ? (sw[0] >= 16 ? 1 : Math.min(8, Math.round(16 / sw[0]))) : 2,
      pts = [];
    for (let i = 0; i <= 64; i++) pts.push(i + ',' + (18 - f(((i / 64) * rounds) % 1.0001) * 15).toFixed(1));
    g += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#e9b949" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
  }
  return g + '</svg>';
}
function smpFlips(p) {
  const box = el('div', 'smpflips'),
    redo = () => drawKnobs(p),
    g = el('div', 'flipgrid'),
    cur = S.kn && S.kn.sample && S.kn.sample.card;
  flipDeck().forEach(c => {
    const b = el('button', 'ksmp flipcard fam-' + c.fam + (cur === c.n ? ' on' : ''));
    b.innerHTML = flipPic(c);
    b.prepend(el('b', '', c.n));
    b.append(el('small', '', c.say));
    b.addEventListener('click', () => {
      flipUse(c);
      redo();
    });
    g.append(b);
  });
  box.append(
    g,
    smpRow(
      'fliprow',
      smpBtn(
        'CLEAN LOOP',
        () => {
          flipUse(null);
          redo();
        },
        'kset' + (!cur || cur === 'CLEAN' ? ' on' : '')
      ),
      smpBtn(
        '🎲 NEW CARDS',
        () => {
          flipDeck(true);
          redo();
        },
        'kset'
      )
    )
  );
  return box;
}

/* the start page's crates, all in view: tap one to choose it, DIG digs */
function smpCrates(redo) {
  const g = el('div', 'cratewall');
  [...DIG_GENRES.map(([n], k) => [k, n, CRATE_IC[n] || '💿']), [-1, 'ANY CRATE', '🎲']].forEach(([k, n, ic]) => {
    const x = el('button', 'ksmp' + (digIx() === k ? ' on' : ''));
    x.append(el('i', '', ic), el('b', '', n));
    x.addEventListener('click', () => {
      S.digG = k < 0 ? -1 : 100 + k;
      S._anyG = null;
      saveSoon();
      redo();
    });
    g.append(x);
  });
  return g;
}
