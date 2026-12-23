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
let FLIPBEST_OFF = false;
/* ---- v2.096 THE CARDS PLAY TO YOUR CHORDS (Wim: "Refine all cards for musical usability") ----
   Every card that cuts the loop up used to do so blindly: the same pieces whatever your chords did, two bars long. Now the pieces are chosen for your four bars:
   - the notes in a piece have to fit the chord that is playing where it lands;
   - a kick beat goes where a kick beat was and a snare beat where a snare was (1 and 3, 2 and 4), so the drums in the loop keep walking;
   - the fourth bar answers or runs out into the next round, so it is a phrase and not a tic. */
/* the loop in eighths: its notes, its strength without the lows, and how hard it starts. Read once per loop */
function smpBits8() {
  if (!SMP || !SMP.buf) return null;
  if (SMP._b8 && SMP._b8.buf === SMP.buf) return SMP._b8.B;
  const a = SMP.buf.getChannelData(0),
    sr = SMP.buf.sampleRate,
    n = a.length / 16,
    w = 1 - Math.exp((-2 * Math.PI * 300) / sr),
    B = [];
  let lp = 0;
  for (let b = 0; b < 16; b++) {
    const i0 = Math.floor(b * n),
      i1 = Math.min(a.length, Math.floor((b + 1) * n)),
      h = Math.floor(sr * 0.05);
    let hp = 0,
      e = 0,
      on = 0;
    for (let i = i0; i < i1; i++) {
      lp += w * (a[i] - lp);
      hp += (a[i] - lp) * (a[i] - lp);
      e += a[i] * a[i];
      if (i < i0 + h) on += a[i] * a[i];
    }
    const c = chromaOf(a, sr, i0, i1),
      tot = c.reduce((x, y) => x + y, 0) || 1;
    B.push({ c: c.map(x => x / tot), hp: hp / n, e: e / n, on: Math.min(1, on / h / (e / n + 1e-9) / 3) });
  }
  const top = Math.max(...B.map(x => x.hp), 1e-9),
    all = B.reduce((x, y) => x + y.e, 0) / 16 || 1e-9;
  B.forEach(x => {
    x.loud = Math.min(1, Math.sqrt(x.hp / top));
    x.share = x.hp / all;
  });
  SMP._b8 = { buf: SMP.buf, B };
  return B;
}
/* how well eighth b of the loop sounds on 16th `at` of your four bars: its notes in the chord there count for it, notes outside your scale against it */
function bitFit(b, at) {
  const B = smpBits8();
  if (!B) return 0;
  const ci = slotAtS((at >> 4) & 3, at & 15),
    pcs = chordPcs(ci),
    sc = (SCALES[S.scale] || SCALES.aeolian).s,
    sh = ((Math.round(smpSemi()) % 12) + 12) % 12;
  let v = 0;
  for (let k = 0; k < 12; k++) {
    const q = (((k + sh - S.key) % 12) + 12) % 12;
    v += B[b].c[k] * (pcs.includes(q) ? 1 : sc.includes(q) ? 0.25 : -0.6);
  }
  return v;
}
/* a whole beat (0-7) on beat `at` (0-15) */
const beatFit = (b, at) => (bitFit(b * 2, at * 4) + bitFit(b * 2 + 1, at * 4 + 2)) / 2;
/* how well a beat order (8 or 16 beats) sits on your four bars, on average */
function flipScore(o) {
  if (!smpBits8()) return 0;
  let v = 0;
  for (let i = 0; i < 16; i++) v += beatFit(o[i % o.length], i);
  return v / 16;
}
const beats16 = o => o.flatMap(b => [0, 1, 2, 3].map(k => (b < 0 ? -1 : b * 4 + k))),
  /* one of the best: the top few of a list, sometimes the second or third, so NEW CARDS stays a surprise */
  goodPick = (L, n) => {
    const T = L.slice().sort((x, y) => y.v - x.v);
    const near = T.filter(x => x.v > T[0].v - 0.06).slice(0, n || 3);
    return near[Math.floor(Math.random() * near.length)];
  },
  bestBeat = (at, from) => from.reduce((m, b) => (beatFit(b, at) > beatFit(m, at) + 0.02 ? b : m), from[0]);
/* FLIP: a new order of the beats. Beat 1 stays, kicks stay kicks and snares snares, bars 1-2 come back in 3-4 with another ending */
function flipBest() {
  if (FLIPBEST_OFF) return flipDeal();
  const L = [],
    R = Math.random,
    any = p => [0, 2, 4, 6].map(x => x + p)[Math.floor(R() * 4)];
  for (let k = 0; k < 60; k++) {
    const a = [0];
    for (let i = 1; i < 8; i++) a.push(R() < 0.3 ? (a[i - 1] + 1) % 8 : any(i % 2));
    if (a.filter((b, i) => b !== i).length < 3 || a.some((b, i) => i > 1 && b === a[i - 1] && b === a[i - 2])) continue;
    const o = a.concat(a);
    for (let i = 12; i < 16; i++) o[i] = bestBeat(i, [a[i - 8], any(i % 2), any(i % 2)]);
    if (R() < 0.6) o[15] = 7; /* the loop's own last beat leads back to the start */
    L.push({ o, v: flipScore(o) + 0.02 * new Set(a).size });
  }
  const w = goodPick(L, 5).o,
    ord = beats16(w);
  S.kn = S.kn || {};
  S.kn.sample = { ...(S.kn.sample || {}), flip: ord, flipOct: Array(8).fill(0) };
  return ord;
}
/* the makers: each gives the 64 sixteenths of your four bars (which 16th of the loop, or -1 for silence) */
const FLIP_MAKE = {
  fresh: () => flipBest(),
  /* the two beats that suit your chords best, round and round; bars 3-4 may take another pair */
  pair: () => {
    const h = b0 => [0, 2, 4, 6].map(p => ({ p, v: [0, 2, 4, 6].reduce((v, i) => v + beatFit(p, b0 + i) + beatFit(p + 1, b0 + i + 1), 0) / 8 })),
      A = goodPick(h(0), 2).p,
      Z = h(8).sort((x, y) => y.v - x.v)[0],
      B = Z.v > h(8).find(x => x.p === A).v + 0.05 ? Z.p : A;
    return beats16([0, 1, 2, 3, 4, 5, 6, 7].map(i => A + (i % 2)).concat([0, 1, 2, 3, 4, 5, 6, 7].map(i => B + (i % 2))));
  },
  /* one beat per bar, a beat with the kick; the very last beat lets go */
  stuck: () => {
    const o = [];
    for (let bar = 0; bar < 4; bar++) {
      const b = [0, 2, 4, 6].map(q => ({ q, v: [0, 1, 2, 3].reduce((v, i) => v + beatFit(q, bar * 4 + i), 0) / 4 + (bar && q === o[bar * 4 - 1] ? 0.02 : 0) })).sort((x, y) => y.v - x.v)[0].q;
      o.push(b, b, b, b);
    }
    o[15] = 7;
    return beats16(o);
  },
  /* three times the same two beats, then the end of the phrase */
  hold: () => {
    const half = b0 => {
      const p = [0, 2, 4].map(q => ({ q, v: [0, 2, 4].reduce((v, i) => v + beatFit(q, b0 + i) + beatFit(q + 1, b0 + i + 1), 0) / 6 })).sort((x, y) => y.v - x.v)[0].q;
      return [p, p + 1, p, p + 1, p, p + 1, 6, 7];
    };
    return beats16(half(0).concat(half(8)));
  },
  /* every bar says its first half twice: the half that suits that bar's chord */
  half: () => {
    const o = [];
    for (let bar = 0; bar < 4; bar++) {
      const own = (bar % 2) * 4,
        q = [own, own + 2].map(p => ({ p, v: [0, 2].reduce((v, i) => v + beatFit(p, bar * 4 + i) + beatFit(p + 1, bar * 4 + i + 1), 0) / 4 })).sort((x, y) => y.v - x.v)[0].p;
      o.push(q, q + 1, q, q + 1);
    }
    return beats16(o);
  },
  /* two beats trade places, kick for kick or snare for snare: the swap that sits best */
  swap: () => {
    const L = [];
    for (let a = 1; a < 8; a++)
      for (let b = a + 2; b < 8; b += 2) {
        const o = [0, 1, 2, 3, 4, 5, 6, 7];
        [o[a], o[b]] = [o[b], o[a]];
        L.push({ o, v: flipScore(o) });
      }
    return beats16(goodPick(L, 3).o);
  },
  /* the loop started from another place: 2, 4 or 6 beats in, whichever suits your chords */
  late: () => beats16(goodPick([2, 4, 6].map(r => ({ o: [0, 1, 2, 3, 4, 5, 6, 7].map(i => (i + r) % 8), v: flipScore([0, 1, 2, 3, 4, 5, 6, 7].map(i => (i + r) % 8)) })), 2).o),
  /* stabs: in every bar the one eighth of the loop that rings best on that chord. hits: where it falls; the fourth bar takes its second choice at the end */
  stabs: hits => {
    const B = smpBits8(),
      o = Array(64).fill(-1);
    for (let bar = 0; bar < 4; bar++) {
      const T = B.map((x, b) => ({ b, v: bitFit(b, bar * 16) * 0.8 + x.loud * 0.9 + x.on * 0.15 })).sort((x, y) => y.v - x.v);
      hits.forEach(([at, len], i) => {
        const b = (bar === 3 && i === hits.length - 1 ? T[1] : T[0]).b;
        for (let k = 0; k < len; k++) o[bar * 16 + at + k] = b * 2 + k;
      });
    }
    return o;
  },
  offbeat: () => FLIP_MAKE.stabs([[2, 2], [6, 2], [10, 2], [14, 2]]),
  pushed: () => FLIP_MAKE.stabs([[0, 2], [3, 2], [6, 2], [8, 2], [11, 2], [14, 2]]),
  /* one whole beat at the start of each bar, on the chord */
  air: () => {
    const B = smpBits8(),
      o = Array(64).fill(-1);
    for (let bar = 0; bar < 4; bar++) {
      const b = [0, 2, 4, 6].map(q => ({ q, v: beatFit(q, bar * 4) + 0.5 * B[q * 2].loud })).sort((x, y) => y.v - x.v)[0].q;
      for (let k = 0; k < 4; k++) o[bar * 16 + k] = b * 4 + k;
    }
    return o;
  }
};
/* [family, name, what you hear, chop, settings]. make: its maker above. sweep: the number in SMP_SW; turn 2 = only in the last bar of 8; soft = a softer end to each
   stab (seconds); db = make-up, measured on three records so every card is about as loud as the clean loop. Each deal takes one of every family */
const FLIP_CARDS = [
  ['move', 'SLOW OPEN', 'the filter opens over 8 bars', 'straight', { db: -1, filter: 0.88, res: 0.35, sweep: 1 }],
  ['move', 'TIDE', 'in and out like the sea', 'straight', { db: -1, filter: 0.8, res: 0.3, sweep: 2 }],
  ['move', 'JET STREAM', 'a slow whoosh passes through', 'straight', { filter: 0.95, phaser: 0.6, phSlow: 1, pump: 0.6 }],
  ['move', 'THIN AIR', 'the low end drains, then drops back', 'straight', { ftype: 0.9, filter: 0.42, res: 0.2, sweep: 1 }],
  ['move', 'WAH CLUB', 'the filter opens on every beat', 'straight', { db: -1.5, filter: 0.72, res: 0.45, sweep: 9 }],
  ['loop', 'TWO-BEAT TRANCE', 'the best two beats, round and round', 'flip', { make: 'pair', filter: 0.75, res: 0.35, sweep: 2, pump: 0.6 }],
  ['loop', 'STUCK GROOVE', 'one beat per bar, on your chords', 'flip', { make: 'stuck', filter: 0.75, res: 0.35, sweep: 2, pump: 0.6 }],
  ['loop', 'HOLD AND GO', 'it holds, then lets go', 'flip', { make: 'hold', filter: 0.88, vinyl: 0.12 }],
  ['loop', 'HALF AND HALF', 'every bar says it twice', 'flip', { make: 'half', pump: 0.6, vinyl: 0.12 }],
  ['flip', 'FRESH FLIP', 'a new order, the drums keep walking', 'flip', { make: 'fresh', pump: 0.55 }],
  ['flip', 'DUSTY FLIP', 'a new order, off an old sampler', 'flip', { make: 'fresh', vinyl: 0.55, filter: 0.85, pump: 0.6 }],
  ['flip', 'SWAP SHOP', 'two beats trade places', 'flip', { make: 'swap', phaser: 0.25 }],
  ['flip', 'LATE START', 'starts further into the loop', 'flip', { make: 'late', filter: 0.92, pump: 0.6 }],
  ['flip', 'BACKSPIN', 'the last bar of 8 runs backwards', 'reverse', { turn: 2, vinyl: 0.12 }],
  ['gate', 'OFFBEAT STABS', 'chord stabs between the kicks', 'flip', { make: 'offbeat', db: 1.5, soft: 0.03, filter: 0.9, eqL: 1 }],
  ['gate', 'PUSHED STABS', 'chord stabs, three-three-two', 'flip', { make: 'pushed', soft: 0.03, phaser: 0.25, eqL: 1 }],
  ['gate', 'BIG AIR', 'one hit per bar, lots of space', 'flip', { make: 'air', db: 2, soft: 0.06, vinyl: 0.12 }],
  ['gate', 'HICCUP', 'the last bar of 8 stutters', 'beat stutter', { turn: 2, pump: 0.55 }]
];
/* how loud the pieces of an order are against the whole loop, the LOW cut counted in (1 = the same) */
function ordSound(ord, noLow) {
  const B = smpBits8(),
    on = ord.filter(i => i >= 0);
  if (!B || !on.length) return 0;
  const all = B.reduce((x, y) => x + y.e, 0) / 16 || 1e-9;
  return on.reduce((x, i) => x + (noLow ? B[i >> 1].hp : B[i >> 1].e), 0) / on.length / all;
}
/* deal one card of the list: its pieces are chosen here, for this loop and these chords */
function flipMake(c) {
  const o = { fam: c[0], n: c[1], say: c[2], chop: c[3], set: c[4] };
  if (c[4].make) {
    const was = S.kn && S.kn.sample ? { flip: S.kn.sample.flip, flipOct: S.kn.sample.flipOct } : {};
    o.flip = FLIP_MAKE[c[4].make]();
    o.flipOct = Array(8).fill(0);
    /* dealing changes nothing you hear: the flip that was playing stays */
    if (S.kn && S.kn.sample) S.kn.sample = { ...S.kn.sample, ...was };
  }
  return o;
}
let SMP_DECK = null; /* {id, L: the four cards, seen} */
const smpDeckId = () => (SMP ? (SMP.title || '') + '|' + Math.round(SMP.buf.length / 2000) + '|' + (SMP.from === 'rec' && DIG ? Math.round(DIG.st / 2000) : '') + '|' + S.key + S.scale + (S.slots || []).join() : ''); /* other chords: other pieces, so new cards */
function flipDeck(fresh) {
  const id = smpDeckId();
  if (!fresh && SMP_DECK && SMP_DECK.id === id) return SMP_DECK.L;
  const seen = SMP_DECK && SMP_DECK.id === id ? SMP_DECK.seen : [];
  const L = ['move', 'loop', 'flip', 'gate'].map(fam => {
    const all = FLIP_CARDS.filter(c => c[0] === fam),
      left = all.filter(c => !seen.includes(c[1])),
      c = (left.length ? left : all)[Math.floor(Math.random() * (left.length || all.length))];
    if (!left.length) all.forEach(x => seen.splice(seen.indexOf(x[1]), 1));
    seen.push(c[1]);
    return flipMake(c);
  });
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
  for (const k of ['soft', 'phSlow'])
    if (s[k]) K[k] = s[k];
    else delete K[k];
  if (s.sweep) K.sweep = (s.sweep + 0.5) / SMP_SW.length;
  else delete K.sweep;
  if (s.eqL) K.eqL = 1;
  else if (K.card && K.cardEq) delete K.eqL;
  K.cardEq = s.eqL ? 1 : 0;
  K.chopN = c ? c.chop : 'straight';
  K.chopTurn = s.turn || false;
  /* a stab card on a loop with little between the beats gets a bit more, up to 15 dB */
  const db = (s.db || 0) + (c && c.fam === 'gate' && c.flip ? clamp(-10 * Math.log10(Math.max(0.012, ordSound(c.flip, s.eqL))), 0, 15) : 0);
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
  const n = ord.length === 64 ? 64 : 32; /* four bars, or two */
  for (let i = 0; i < n; i++) {
    const turn = s.turn && i < 24;
    let o = turn ? i : ord[i];
    if (o < 0) continue;
    o = (st + (o % ln)) % 32;
    if (c.chop === 'reverse' && !turn) o = 31 - (i - 24) * 2;
    const h = 3 + (o / 31) * 11;
    g += '<rect x="' + ((i * 64) / n + 0.1) + '" y="' + (19 - h).toFixed(1) + '" width="' + (n === 64 ? 0.85 : 1.6) + '" height="' + h.toFixed(1) + '" fill="currentColor"/>';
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
