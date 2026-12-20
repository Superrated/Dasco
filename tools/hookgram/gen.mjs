#!/usr/bin/env node
/* HOOK GRAMMAR, stage 2: write hook cards from the grammar (2026-12-20, docs/handoffs/hook-grammar.md). Its own
   generator, beside tools/hookgen/gen.mjs (hand-written phrase skeletons): here every choice is drawn from the counts
   tools/hookgram/learn.py took from the records (grammar.json). Same card format and output, so tools/hookgen's
   plan.mjs / filter.py / compare.py judge these cards unchanged. Nothing here touches the app.

     node tools/hookgram/gen.mjs --world=live --n=300 [--seed=1] [--fam=mix|hook|vocal] > tools/hookgram/out/raw-live.json

   How a card (4 bars, played twice over the 8) is built, Impro-Visor style (rhythm first, then pitches by category):
   1. FORM   one of the records' 4-bar forms (A ~A =A ~A, A B =A C, ...): a new bar, an exact repeat, a varied repeat, rest
   2. CELLS  each new bar beat by beat from the order-1 chain of onset masks (given the cell before and the beat)
   3. LENGTHS from the length classes per metric place, cut at the next onset, stretched over held beats
   4. PITCHES each note scored by P(move | move before) x P(degree over the chord | metric place, length), the
              shared landing rule on top (a note on a quarter beat is a chord note) and Dasco's measured avoid notes
   5. SLIP   a varied repeat copies its bar and, beat by beat, keeps it / re-draws its notes / re-draws its rhythm in
              the records' own proportions (Turing Machine / Marbles: lock the loop, let a few notes slip)
   Each world is smoothed toward the pooled counts (5-12 hooks per world). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const WORLD = arg('world') || 'live',
  N = +(arg('n') || 300),
  SEED = +(arg('seed') || 1),
  FAM = arg('fam') || 'mix',
  KS = +(arg('k') || 8), /* smoothing: pseudo-counts of the pooled distribution */
  CATW = +(arg('catw') || 1),
  LANDW = arg('landw') === '' ? 1 : +arg('landw'), /* how hard Dasco's measured landing penalties weigh (0 = the records' counts alone) */
  AVLEN = +(arg('avlen') || 2),
  /* repeated-note damping. The landing rule, the avoid notes, short phrases (each starting on the 'start' counts, 46 % repeats)
     and the narrow ranges stack up: undamped, the written lines repeat a note 45-65 % of the time against the records'
     19-26 % (tools/lab/bands_hook_real.json hk_same). Calibrated 2026-12-20 so the written cards land near the records. */
  REP = arg('rep') === '' ? 0.35 : +arg('rep'); /* passing notes this long or longer keep off Dasco's avoid notes (2nd / 6th) */ /* how hard the degree-over-chord counts weigh against the step counts (1 = equal: too many repeats) */
const G = JSON.parse(fs.readFileSync(arg('grammar') || path.join(HERE, 'grammar.json'), 'utf8'));
let s0 = (SEED * 7919 + { live: 13, italo: 29, french: 41, boogie: 53 }[WORLD]) % 2147483647 || 1;
const R = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
const pick = (xs, ws) => {
  const t = ws.reduce((a, b) => a + b, 0);
  if (!(t > 0)) return xs[Math.floor(R() * xs.length)];
  let r = R() * t;
  for (let i = 0; i < xs.length; i++) if ((r -= ws[i]) < 0) return xs[i];
  return xs[xs.length - 1];
};

/* the share of the riff family per world: tools/hookgen/gen.mjs ROLE_MIX without the arps (the grammar has none) */
const HOOK_SHARE = { live: 0.5, italo: 0.55, french: 0.7, boogie: 0.6 }[WORLD];

/* smoothed distribution of a table / context: world counts + KS x the pooled shares */
function dist(fam, table, ctx, back) {
  const W = (G[fam][WORLD] || {})[table] || {},
    P = (G[fam]['*'] || {})[table] || {};
  let w = W[ctx] || {},
    p = P[ctx] || {};
  if (!Object.keys(p).length && back) return dist(fam, back[0], back[1]);
  const pt = Object.values(p).reduce((a, b) => a + b, 0) || 1,
    out = {};
  for (const k of new Set([...Object.keys(w), ...Object.keys(p)])) out[k] = (w[k] || 0) + (KS * (p[k] || 0)) / pt;
  return out;
}
const draw = d => pick(Object.keys(d), Object.values(d));
const pr = (d, k) => {
  const t = Object.values(d).reduce((a, b) => a + b, 0);
  return t ? (d[k] || 0) / t : 0;
};

const mpos = s => (s % 16 === 0 ? 'one' : s % 4 === 0 ? 'beat' : s % 2 === 0 ? 'and' : 'e');
const lcls = l => (l <= 1 ? 's' : l <= 2 ? '8' : l <= 4 ? 'q' : l <= 8 ? 'h' : 'w');
const LVAL = { s: [1], 8: [2], q: [3, 4, 4], h: [6, 8, 8], w: [12, 16] };
const rOf = d => ((d % 7) + 7) % 7;
/* key degree over the chord -> [chord-tone number, scale steps] (tools/hookgen/gen.mjs cs, tools/cards/rewrite.py) */
const cs = d => {
  const o = Math.floor(d / 7),
    r = rOf(d);
  return r === 6 ? [4 * (o + 1), -1] : [4 * o + (r >> 1), r % 2];
};
const ev = (s, d, l) => {
  const [c, sd] = cs(d);
  const e = [s, c, l];
  if (sd) e.push('', sd);
  return e;
};
/* Dasco's measured avoid notes (tools/hookgen batch 2: what clashed with the band across the six scales) */
const AVOID = WORLD === 'french' ? [1, 2, 5] : [1, 5]; /* passing notes of an 8th or longer */
const LANDPEN = WORLD === 'french' ? { 0: 0, 4: 0, 6: 0.4, 2: 2.5 } : { 0: 0, 2: 0, 4: 0, 6: 0.6 };

/* one bar of cells (4 beats) from the chain, given the cell before; a bar with no onset is re-drawn */
function cellsFor(fam, prev, tries = 30) {
  for (let t = 0; t < tries; t++) {
    const out = [];
    let p = prev;
    for (let b = 0; b < 4; b++) {
      const c = draw(dist(fam, 'cell', p + '|' + b, ['cell1', String(b)]));
      out.push(c);
      p = c;
    }
    if (out.some(c => c.slice(0, 4).includes('1'))) return out;
  }
  return ['1000', '0000', '1010', '0000'];
}
/* onsets of a bar's cells (steps inside the bar) */
const onsetsOf = cells => cells.flatMap((c, b) => [...c.slice(0, 4)].map((x, k) => (x === '1' ? b * 4 + k : -1)).filter(x => x >= 0));

/* a family's degree-over-chord shares over every place */
const CATALL = {};
function catAll(fam) {
  if (CATALL[fam]) return CATALL[fam];
  const o = {};
  for (const tb of [(G[fam][WORLD] || {}).cat || {}, (G[fam]['*'] || {}).cat || {}]) for (const d of Object.values(tb)) for (const [k, v] of Object.entries(d)) o[k] = (o[k] || 0) + v;
  return (CATALL[fam] = o);
}
/* the emission weight of degree x for a note at step s, length l: P(degree over the chord | place, length)^CATW, the
   shared landing rule (a note on a quarter beat is a chord note), Dasco's avoid notes, a phrase end on the chord */
function emit(fam, s, l, x, last) {
  const r = rOf(x),
    quarter = s % 4 === 0;
  if (quarter && ![0, 2, 4, 6].includes(r)) return 0;
  if (!quarter && l >= AVLEN && AVOID.includes(r)) return 0;
  /* as a ratio to the category's overall share, so the chain of steps decides the line and the place only bends it
     (plain shares made every note want the root: 50-65 % repeated notes against the records' 19-26 %) */
  let w = Math.pow((pr(dist(fam, 'cat', mpos(s) + '|' + lcls(l)), String(r)) + 0.02) / (pr(catAll(fam), String(r)) + 0.02), CATW);
  if (quarter || l >= 4) w *= Math.exp(-LANDW * (LANDPEN[r] ?? 1.5));
  if (last && ![0, 2, 4].includes(r)) w *= 0.3;
  return w;
}
/* all pitches of a line at once (forward filtering, backward sampling over states (degree before, degree)): the step
   counts P(move | move before) as transitions, emit() per note, notes in `fixed` held to their degree. Unlike one note
   at a time this looks ahead, so a passing note steps between two landings the way the records do. A new phrase
   (fresh[i]) forgets the move before it. */
function sampleLine(fam, notes, lo, hi, fixed) {
  const X = [];
  for (let x = lo; x <= hi; x++) X.push(x);
  const n = notes.length,
    K = X.length,
    NONE = K; /* prev index K = no note before (a phrase start) */
  const mvP = {};
  const mvd = ctx => mvP[ctx] || (mvP[ctx] = dist(fam, 'move', String(ctx), ['move', 'start']));
  const tr = (p, x, y) => {
    const ctx = p === NONE ? 'start' : Math.max(-4, Math.min(4, X[x] - X[p]));
    const m = X[y] - X[x];
    /* learn.py clamps moves to +-4: '4' means 4 or more, so the share is spread over the bigger leaps, halving per step */
    return pr(mvd(ctx), String(Math.max(-4, Math.min(4, m)))) * (Math.abs(m) > 4 ? Math.pow(0.5, Math.abs(m) - 3) : Math.abs(m) === 4 ? 0.5 : 1) * (m === 0 ? REP : 1) + 0.002;
  };
  const E = notes.map((o, i) => X.map(x => (fixed[i] != null ? (x === fixed[i] ? 1 : 0) : emit(fam, o.s, o.l, x, o.last))));
  /* alpha[i][p*K + x]: state (prev p in 0..K, cur x) */
  const S = (K + 1) * K,
    A = [];
  for (let i = 0; i < n; i++) {
    const a = new Float64Array(S);
    if (i === 0 || notes[i].fresh) {
      const prevSum = i ? A[i - 1].reduce((u, v) => u + v, 0) : 1;
      for (let y = 0; y < K; y++) a[NONE * K + y] = prevSum * E[i][y];
    } else {
      const B = A[i - 1];
      for (let p = 0; p <= K; p++)
        for (let x = 0; x < K; x++) {
          const v = B[p * K + x];
          if (!v) continue;
          for (let y = 0; y < K; y++) if (E[i][y]) a[x * K + y] += v * tr(p, x, y) * E[i][y];
        }
    }
    const t = a.reduce((u, v) => u + v, 0);
    if (!(t > 0)) return null;
    for (let k = 0; k < S; k++) a[k] /= t;
    A.push(a);
  }
  /* backward: draw the last state, then each earlier one given the one after it */
  const st = Array(n);
  st[n - 1] = pick([...A[n - 1].keys()], [...A[n - 1]]);
  for (let i = n - 1; i > 0; i--) {
    const p = Math.floor(st[i] / K),
      x = st[i] % K;
    if (notes[i].fresh || i === 0) {
      st[i - 1] = pick([...A[i - 1].keys()], [...A[i - 1]]);
      continue;
    }
    /* the state before is (q, p) with p = this state's prev; weight alpha x transition into x */
    const ks = [],
      ws = [];
    for (let q = 0; q <= K; q++) {
      const v = A[i - 1][q * K + p];
      if (v) {
        ks.push(q * K + p);
        ws.push(v * tr(q, p, x));
      }
    }
    st[i - 1] = ks.length ? pick(ks, ws) : pick([...A[i - 1].keys()], [...A[i - 1]]);
  }
  return st.map(k => X[k % K]);
}

function card(fam) {
  /* 1. form */
  let form;
  for (let t = 0; t < 40; t++) {
    form = draw(dist(fam, 'form', 'all')).split(' ');
    const rests = form.filter(x => x === '-').length,
      rep = form.some(x => x[0] === '=' || x[0] === '~');
    if (rests > 2) continue;
    if (fam === 'hook' && !rep) continue; /* a riff-family card repeats (the app's hookShape rewrites one that never does) */
    break;
  }
  /* register: the records' span in scale steps, at most 10 (an octave and a half); the middle drawn like hookgen */
  const span = Math.max(3, Math.min(10, +draw(dist(fam, 'span', 'all')))),
    mid = pick([5, 7, 9, 10], fam === 'hook' ? [3, 4, 2, 1] : [2, 4, 3, 1]),
    lo = mid - Math.ceil(span / 2),
    hi = lo + span;
  /* 2. cells per bar; copies keep their source's cells (a rhythm slip re-draws one beat) */
  const bars = [],
    src = {};
  let prev = 'none';
  const slipD = b => dist(fam, 'slip', String(b));
  for (let b = 0; b < 4; b++) {
    const f = form[b];
    if (f === '-') {
      bars.push({ cells: ['0000', '0000', '0000', '0000'], copy: null });
      prev = '0000';
      continue;
    }
    if (f[0] === '=' || f[0] === '~') {
      const S = bars[src[f[1]]];
      const cells = S.cells.slice(),
        slip = [0, 1, 2, 3].map(k => (f[0] === '=' ? 'kept' : draw(slipD(k))));
      for (let k = 0; k < 4; k++)
        if (slip[k] === 'rhythm') {
          for (let t = 0; t < 8; t++) {
            const c = draw(dist(fam, 'cell', (k ? cells[k - 1] : prev) + '|' + k, ['cell1', String(k)]));
            if (c !== cells[k]) {
              cells[k] = c;
              break;
            }
          }
        }
      bars.push({ cells, copy: src[f[1]], slip });
    } else {
      src[f] = b;
      bars.push({ cells: cellsFor(fam, prev), copy: null });
    }
    prev = bars[b].cells[3];
  }
  /* 3. onsets and lengths over the 4 bars (the card loops: bar 4 runs into bar 1) */
  const on = [];
  bars.forEach((B, b) => onsetsOf(B.cells).forEach(x => on.push(b * 16 + x)));
  if (on.length < 4) return null;
  const held = new Set();
  bars.forEach((B, b) => B.cells.forEach((c, k) => c.endsWith('h') && held.add(b * 16 + k * 4)));
  const len = on.map((s, i) => {
    const nx = i + 1 < on.length ? on[i + 1] : 64 + on[0];
    let l = pick(LVAL[draw(dist(fam, 'len', mpos(s)))], [1, 1, 1]);
    /* stretch over beats marked held right after it */
    let e = s + l;
    for (let t = Math.ceil((s + 1) / 4) * 4; t < nx; t += 4) if (held.has(t % 64) && t >= e - 4) e = Math.max(e, t + 1);
    return Math.max(1, Math.min(e - s, nx - s, 16));
  });
  /* 4. pitches; 5. copies keep their source's notes, a pitch / rhythm slip re-draws that beat's notes */
  const deg = Array(on.length).fill(null),
    at = new Map(on.map((s, i) => [s, i]));
  const notes = on.map((s, i) => ({ s, l: len[i], fresh: !i || s - (on[i - 1] + len[i - 1]) >= 8, last: i + 1 === on.length || on[i + 1] - (s + len[i]) >= 8 }));
  /* which notes copy an earlier note (an exact repeat, or a kept beat of a varied repeat) */
  const srcOf = on.map(s => {
    const B = bars[s >> 4],
      k = (s % 16) >> 2;
    if (B.copy == null || (B.slip && B.slip[k] !== 'kept')) return null;
    const j = at.get(B.copy * 16 + (s % 16));
    return j == null ? null : j;
  });
  /* pass 1: the new bars' notes as one line; pass 2: the whole card, copies held to their source, slipped notes free */
  const own = on.map((_, i) => bars[on[i] >> 4].copy == null),
    idx = on.map((_, i) => i).filter(i => own[i]);
  if (idx.length) {
    const sub = sampleLine(fam, idx.map((i, k) => ({ ...notes[i], fresh: !k || notes[i].fresh })), lo, hi, idx.map(() => null));
    if (!sub) return null;
    idx.forEach((i, k) => (deg[i] = sub[k]));
  }
  const fixed = on.map((_, i) => (own[i] ? deg[i] : srcOf[i] != null ? deg[srcOf[i]] : null));
  const full = sampleLine(fam, notes, lo, hi, fixed);
  if (!full) return null;
  full.forEach((d, i) => (deg[i] = d));
  const E = on.map((s, i) => ev(s, deg[i], len[i]));
  return { ev: E, form: form.join(' '), span, mid };
}

/* the app's own checks (tools/hookgen/gen.mjs): a quarter-beat note is a chord note; a RIFF / MELODY card repeats */
function repeats(E) {
  const bar = b =>
    E.filter(e => e[0] >> 4 === b)
      .map(e => (e[0] % 16) + ':' + e[1] + ':' + (e[4] || 0))
      .join(' ');
  const B = [0, 1, 2, 3].map(bar);
  return B[0] === B[1] || B[0] === B[2] || B[2] === B[3] || B[1] === B[3];
}
const landingOk = E => E.every(e => e[0] % 4 || !e[4] || (e[1] % 4 === 0 && e[4] === -1));

const SND = {
  RIFF: { live: ['hornens', 'dxtrumpet', 'softhorns', 'obbrass', 'quack', 'minilead'], boogie: ['hornens', 'dxbrass', 'p5brass', 'quack', 'garageorgan', 'odyssey'], italo: ['italosq', 'minilead', 'odyssey', 'sublead', 'dxclav', 'moroder'], french: ['frenchfilter', 'garageorgan', 'minilead', 'sublead', 'dxclav', 'm1organ'] }[WORLD],
  MELODY: ['minilead', 'italosq', 'supersaw', 'hornens', 'sublead', 'tapekeys', 'odyssey', 'solinalead', 'dxtrumpet'],
  LINE: ['breathlead', 'softhorns', 'spacelead', 'odyssey', 'supersaw', 'hornens', 'minilead', 'sublead', 'solinalead', 'dxtrumpet']
};
SND.RIFF = SND.RIFF.filter(Boolean);

const cards = [],
  seen = new Set(),
  why = {};
let tries = 0;
while (cards.length < N && tries < N * 40) {
  tries++;
  const fam = FAM === 'mix' ? (R() < HOOK_SHARE ? 'hook' : 'vocal') : FAM;
  const g = card(fam);
  const no = w => (why[fam + ' ' + w] = (why[fam + ' ' + w] || 0) + 1);
  if (!g) {
    no('short');
    continue;
  }
  const E = g.ev.filter(e => e[0] >= 0 && e[0] < 64);
  if (E.length < 4) {
    no('short');
    continue;
  }
  const rep = repeats(E),
    role = fam === 'hook' ? 'RIFF' : rep ? 'MELODY' : 'LINE';
  if (role === 'RIFF' && !rep) {
    no('no repeat');
    continue;
  }
  if (!landingOk(E)) {
    no('landing');
    continue;
  }
  const key = JSON.stringify(E.map(e => [e[0], e[1], e[4] || 0]));
  if (seen.has(key)) {
    no('twin');
    continue;
  }
  seen.add(key);
  const S = SND[role],
    snd = [];
  while (snd.length < 3) {
    const x = S[Math.floor(R() * S.length)];
    if (!snd.includes(x)) snd.push(x);
  }
  const H = {
    n: `GRAM ${WORLD.toUpperCase()} ${String(cards.length + 1).padStart(3, '0')}`,
    r: role,
    d: `grammar ${fam}: ${g.form}, span ${g.span}`,
    mode: 'chord',
    ev: E,
    snd,
    echo: role === 'RIFF' ? 0.1 : 0.25,
    gen: { world: WORLD, seed: SEED, type: 'GRAM', fam, form: g.form }
  };
  if (role !== 'RIFF') H.reshape = 1;
  cards.push(H);
}
process.stdout.write(JSON.stringify(cards) + '\n');
process.stderr.write(`${WORLD}: ${cards.length} cards from ${tries} tries; rejected: ${JSON.stringify(why)}\n`);
