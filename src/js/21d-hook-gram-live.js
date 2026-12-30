/* ---------- GRAMMAR HOOKS IN THE APP (2026-12-21, Wim: "Do both. Add 50 hooks.") ----------
   Two halves of one decision (docs/listening, TODAY v2.029: the grammar hooks won both ITALO items and the LIVE line,
   lost both HOUSE items and the LIVE riff):

   1. DEALT CARDS. 50 grammar-written cards were appended to data/hooks.json (HOOK_LIB 94 -> 144): 25 for ITALO
      (10 riffs, 15 sung-style melodies / lines) and 25 sung-style lines for LIVE, the best of
      tools/hookgram/out/ranked-weighted-{italo,live}.json (main). Each card carries w (its world), gram: 1 and
      fill: 1 (it plays through the shape filler, 47h-shapefill.js, the way the cards were ranked and heard).
      Wim, same morning: "The new hooks should show up in all genres": all 50 deal in every world (gramDealOk) and
      together take about one hook pick in four (GRAM_SHARE 0.12 per draw, measured 21-27 % of library picks over
      60 deals per world; the deal draws several cards, so the per-draw share sits under the target).
      GRAM_DEAL_OFF = true: the library deals exactly as before (the cards stay in HOOK_LIB, so saves keep working).

   2. NEW NOTES WRITES A FRESH LINE. In ITALO and LIVE grooves the hook's NEW NOTES writes a whole new line from the
      records' grammar (data/hookgram.json, numbers only: forms, onset cells, lengths, degree over the chord, steps,
      slips) — rhythm and notes — instead of new notes on the old rhythm. Port of tools/hookgram/gen.mjs (main):
      form -> cells per new bar -> lengths -> all pitches at once (forward filtering, backward sampling) -> slips.
      The pitches are written over the chord (chord-mode events), so the line follows this groove's chords.
      Quick check on the phone: 24 candidates, the app's own landing rule and repeat rule (as gen.mjs), then the
      catchiest by hookCatch (22-pattern-libraries.js) plays. Every world writes with its own grammar (HOUSE with
      gen.mjs's HOUSE avoid notes); LIVE writes sung-style lines only (its riff lost the ear test).
      GRAM_NEWNOTES_OFF = true: NEW NOTES as before everywhere. */
let GRAM_DEAL_OFF = false,
  GRAM_NEWNOTES_OFF = false;
const GRAM_SHARE = 0.12;
let HOOKGRAM = null; /* data/hookgram.json, landed by 05-data.js */
/* the world a grammar card or line belongs to, for the world now playing (null = no grammar here) */
function gramWorld() {
  /* 2026-12-21 (Wim: "The new hooks should show up in all genres"): every world writes with its own grammar */
  const w = typeof worldId === 'function' ? worldId() : null;
  return { italo: 'italo', cosmic: 'italo', live: 'live', french: 'french', ny: 'french', boogie: 'boogie' }[w] || 'live';
}
/* may this library card be dealt now? (every non-grammar card: yes; the grammar cards in every world) */
function gramDealOk(H) {
  if (!H || !H.gram) return true;
  return !GRAM_DEAL_OFF;
}

/* ---- the writer (tools/hookgram/gen.mjs, same knobs: k 8, catw 1, landw 1, avlen 2, rep 0.35) ---- */
function gramWriter(world, R) {
  const G = HOOKGRAM;
  if (!G || !G.hook || !G.vocal) return null;
  const KS = 8,
    CATW = 1,
    LANDW = 1,
    AVLEN = 2,
    REP = 0.35;
  const pick = (xs, ws) => {
    const t = ws.reduce((a, b) => a + b, 0);
    if (!(t > 0)) return xs[Math.floor(R() * xs.length)];
    let r = R() * t;
    for (let i = 0; i < xs.length; i++) if ((r -= ws[i]) < 0) return xs[i];
    return xs[xs.length - 1];
  };
  const DC = {};
  function dist(fam, table, ctx, back) {
    const key = fam + '|' + table + '|' + ctx;
    if (DC[key]) return DC[key];
    const W = (G[fam][world] || {})[table] || {},
      P = (G[fam]['*'] || {})[table] || {};
    const w = W[ctx] || {},
      p = P[ctx] || {};
    if (!Object.keys(p).length && back) return (DC[key] = dist(fam, back[0], back[1]));
    const pt = Object.values(p).reduce((a, b) => a + b, 0) || 1,
      out = {};
    for (const k of new Set([...Object.keys(w), ...Object.keys(p)])) out[k] = (w[k] || 0) + (KS * (p[k] || 0)) / pt;
    return (DC[key] = out);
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
  const cs = d => {
    const o = Math.floor(d / 7),
      r = rOf(d);
    return r === 6 ? [4 * (o + 1), -1] : [4 * o + (r >> 1), r % 2];
  };
  const evOf = (s, d, l) => {
    const [c, sd] = cs(d);
    const e = [s, c, l];
    if (sd) e.push('', sd);
    return e;
  };
  const AVOID = world === 'french' ? [1, 2, 5] : [1, 5],
    LANDPEN = world === 'french' ? { 0: 0, 4: 0, 6: 0.4, 2: 2.5 } : { 0: 0, 2: 0, 4: 0, 6: 0.6 };
  function cellsFor(fam, prev) {
    for (let t = 0; t < 30; t++) {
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
  const onsetsOf = cells => cells.flatMap((c, b) => [...c.slice(0, 4)].map((x, k) => (x === '1' ? b * 4 + k : -1)).filter(x => x >= 0));
  const CATALL = {};
  function catAll(fam) {
    if (CATALL[fam]) return CATALL[fam];
    const o = {};
    for (const tb of [(G[fam][world] || {}).cat || {}, (G[fam]['*'] || {}).cat || {}])
      for (const d of Object.values(tb)) for (const [k, v] of Object.entries(d)) o[k] = (o[k] || 0) + v;
    return (CATALL[fam] = o);
  }
  function emit(fam, s, l, x, last) {
    const r = rOf(x),
      quarter = s % 4 === 0;
    if (quarter && ![0, 2, 4, 6].includes(r)) return 0;
    if (!quarter && l >= AVLEN && AVOID.includes(r)) return 0;
    let w = Math.pow((pr(dist(fam, 'cat', mpos(s) + '|' + lcls(l)), String(r)) + 0.02) / (pr(catAll(fam), String(r)) + 0.02), CATW);
    if (quarter || l >= 4) w *= Math.exp(-LANDW * (LANDPEN[r] ?? 1.5));
    if (last && ![0, 2, 4].includes(r)) w *= 0.3;
    return w;
  }
  function sampleLine(fam, notes, lo, hi, fixed) {
    const X = [];
    for (let x = lo; x <= hi; x++) X.push(x);
    const n = notes.length,
      K = X.length,
      NONE = K;
    const mvP = {};
    const mvd = ctx => mvP[ctx] || (mvP[ctx] = dist(fam, 'move', String(ctx), ['move', 'start']));
    const tr = (p, x, y) => {
      const ctx = p === NONE ? 'start' : Math.max(-4, Math.min(4, X[x] - X[p]));
      const m = X[y] - X[x];
      return (
        pr(mvd(ctx), String(Math.max(-4, Math.min(4, m)))) *
          (Math.abs(m) > 4 ? Math.pow(0.5, Math.abs(m) - 3) : Math.abs(m) === 4 ? 0.5 : 1) *
          (m === 0 ? REP : 1) +
        0.002
      );
    };
    const E = notes.map((o, i) => X.map(x => (fixed[i] != null ? (x === fixed[i] ? 1 : 0) : emit(fam, o.s, o.l, x, o.last))));
    const SZ = (K + 1) * K,
      A = [];
    for (let i = 0; i < n; i++) {
      const a = new Float64Array(SZ);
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
      for (let k = 0; k < SZ; k++) a[k] /= t;
      A.push(a);
    }
    const st = Array(n);
    st[n - 1] = pick([...A[n - 1].keys()], [...A[n - 1]]);
    for (let i = n - 1; i > 0; i--) {
      const p = Math.floor(st[i] / K),
        x = st[i] % K;
      if (notes[i].fresh || i === 0) {
        st[i - 1] = pick([...A[i - 1].keys()], [...A[i - 1]]);
        continue;
      }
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
    let form;
    for (let t = 0; t < 40; t++) {
      form = draw(dist(fam, 'form', 'all')).split(' ');
      const rests = form.filter(x => x === '-').length,
        rep = form.some(x => x[0] === '=' || x[0] === '~');
      if (rests > 2) continue;
      if (fam === 'hook' && !rep) continue;
      break;
    }
    const span = Math.max(3, Math.min(10, +draw(dist(fam, 'span', 'all')))),
      mid = pick([5, 7, 9, 10], fam === 'hook' ? [3, 4, 2, 1] : [2, 4, 3, 1]),
      lo = mid - Math.ceil(span / 2),
      hi = lo + span;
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
        const SB = bars[src[f[1]]];
        if (!SB) return null;
        const cells = SB.cells.slice(),
          slip = [0, 1, 2, 3].map(() => (f[0] === '=' ? 'kept' : null));
        for (let k = 0; k < 4; k++) if (!slip[k]) slip[k] = draw(slipD(k));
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
    const on = [];
    bars.forEach((B, b) => onsetsOf(B.cells).forEach(x => on.push(b * 16 + x)));
    if (on.length < 4) return null;
    const held = new Set();
    bars.forEach((B, b) => B.cells.forEach((c, k) => c.endsWith('h') && held.add(b * 16 + k * 4)));
    const len = on.map((s, i) => {
      const nx = i + 1 < on.length ? on[i + 1] : 64 + on[0];
      const l = pick(LVAL[draw(dist(fam, 'len', mpos(s)))] || [1], [1, 1, 1]);
      let e = s + l;
      for (let t = Math.ceil((s + 1) / 4) * 4; t < nx; t += 4) if (held.has(t % 64) && t >= e - 4) e = Math.max(e, t + 1);
      return Math.max(1, Math.min(e - s, nx - s, 16));
    });
    const deg = Array(on.length).fill(null),
      at = new Map(on.map((s, i) => [s, i]));
    const notes = on.map((s, i) => ({
      s,
      l: len[i],
      fresh: !i || s - (on[i - 1] + len[i - 1]) >= 8,
      last: i + 1 === on.length || on[i + 1] - (s + len[i]) >= 8
    }));
    const srcOf = on.map(s => {
      const B = bars[s >> 4],
        k = (s % 16) >> 2;
      if (B.copy == null || (B.slip && B.slip[k] !== 'kept')) return null;
      const j = at.get(B.copy * 16 + (s % 16));
      return j == null ? null : j;
    });
    const own = on.map((_, i) => bars[on[i] >> 4].copy == null),
      idx = on.map((_, i) => i).filter(i => own[i]);
    if (idx.length) {
      const sub = sampleLine(
        fam,
        idx.map((i, k) => ({ ...notes[i], fresh: !k || notes[i].fresh })),
        lo,
        hi,
        idx.map(() => null)
      );
      if (!sub) return null;
      idx.forEach((i, k) => (deg[i] = sub[k]));
    }
    const fixed = on.map((_, i) => (own[i] ? deg[i] : srcOf[i] != null ? deg[srcOf[i]] : null));
    const full = sampleLine(fam, notes, lo, hi, fixed);
    if (!full) return null;
    full.forEach((d, i) => (deg[i] = d));
    return { ev: on.map((s, i) => evOf(s, deg[i], len[i])), form: form.join(' ') };
  }
  function repeats(E) {
    const bar = b =>
      E.filter(e => e[0] >> 4 === b)
        .map(e => (e[0] % 16) + ':' + e[1] + ':' + (e[4] || 0))
        .join(' ');
    const B = [0, 1, 2, 3].map(bar);
    return B[0] === B[1] || B[0] === B[2] || B[2] === B[3] || B[1] === B[3];
  }
  const landingOk = E => E.every(e => e[0] % 4 || !e[4] || (e[1] % 4 === 0 && e[4] === -1));
  /* THE GRAMMAR ANSWERS (2026-12-21): a short phrase for one of the hook's gaps, st..end (16ths, end exclusive): the
     grammar's own onset cells for every bar the gap touches, its lengths, its pitches over the chord (forward filter,
     backward sample), at most nMax notes, the last one fixed on goal (4 = the fifth, open; 7 = the root, home).
     Returns [[step, degree over the chord, length]] or null. */
  const phrase = (fam, st, end, nMax, goal) => {
    const on = [];
    let prev = 'none';
    for (let b = st >> 4; b <= (end - 1) >> 4; b++) {
      const cells = cellsFor(fam, prev);
      prev = cells[3];
      onsetsOf(cells).forEach(x => {
        const s = b * 16 + x;
        if (s >= st && s < end - 1) on.push(s);
      });
    }
    let O = on.slice(0, nMax);
    /* at least three notes (two made a bare fifth-to-fifth): the grammar's onsets, topped up on the free 8ths */
    for (let x = st; O.length < 3 && x < end - 1; x += 2) if (!O.includes(x)) O.push(x);
    O.sort((x, y) => x - y);
    if (O.length < 3) return null;
    const len = O.map((s, i) => {
      const nx = i + 1 < O.length ? O[i + 1] : end;
      const l = pick(LVAL[draw(dist(fam, 'len', mpos(s)))] || [1], [1, 1, 1]);
      return Math.max(1, Math.min(l, nx - s));
    });
    const notes = O.map((s, i) => ({ s, l: len[i], fresh: !i, last: i === O.length - 1 }));
    const deg = sampleLine(fam, notes, 2, 11, O.map((_, i) => (i === O.length - 1 ? goal : null)));
    return deg ? O.map((s, i) => [s, deg[i], len[i]]) : null;
  };
  /* one checked card of the family (null when the dice gave nothing usable) */
  const W = fam => {
    const g = card(fam);
    if (!g) return null;
    const E = g.ev.filter(e => e[0] >= 0 && e[0] < 64);
    if (E.length < 4) return null;
    const rep = repeats(E),
      r = fam === 'hook' ? 'RIFF' : rep ? 'MELODY' : 'LINE';
    if (r === 'RIFF' && !rep) return null;
    if (!landingOk(E)) return null;
    return { r, mode: 'chord', ev: E, form: g.form };
  };
  W.phrase = phrase;
  return W;
}
/* the family a fresh line comes from: riffs as often as gen.mjs HOOK_SHARE says per world, LIVE sung-style lines only
   (the LIVE riff lost its ear test, the line won) */
const GRAM_RIFF = { italo: 0.55, french: 0.7, boogie: 0.6, live: 0 };
const gramFam = (world, R) => (R() < (GRAM_RIFF[world] ?? 0.5) ? 'hook' : 'vocal');
/* write the best of n candidate lines for this world, or null */
function gramBestLine(world, n, R) {
  R = R || Math.random;
  const W = gramWriter(world, R);
  if (!W) return null;
  let best = null,
    bs = -1,
    got = 0;
  for (let t = 0; t < n * 6 && got < n; t++) {
    const c = W(gramFam(world, R));
    if (!c) continue;
    got++;
    const sc = typeof hookCatch === 'function' ? hookCatch(c) : R();
    if (sc > bs) {
      bs = sc;
      best = c;
    }
  }
  return best;
}
/* NEW NOTES in a grammar world: a whole new line (rhythm and notes) on the hook, kept like a hummed or written hook.
   Returns false when there is no grammar here (the caller falls back to the old NEW NOTES). */
function gramNewNotes() {
  const w = gramWorld(),
    P = S.players && S.players.lead;
  if (GRAM_NEWNOTES_OFF || !w || !P || !HOOKGRAM) return false;
  const L = gramBestLine(w, 24);
  if (!L) return false;
  pushHist('lead');
  const pat = Array(64).fill(null);
  L.ev.forEach(([s, c, len, fl, sd]) => {
    if (s < 0 || s >= 64) return;
    const e = { c, len: len || 1 };
    if (sd) e.sd = sd;
    if (fl && fl.includes('a')) e.acc = 1;
    pat[s] = e;
  });
  P.pat = pat;
  P.patB = pat.slice();
  P.kept = true;
  P.gramLine = L.form;
  dropCache('lead');
  dirty();
  saveSoon();
  if (typeof drawRoll === 'function') drawRoll();
  return true;
}
/* ---- 3. THE FRESH CARD (2026-12-21, Wim: "I want a generated grammar hook card") ----
   Every hook deal holds one card written on the spot by the grammar for this world: FRESH RIFF or FRESH LINE. It plays
   as written events (spec.hookEv, like GROWN), so it saves, edits and replays like a card; 🎲 ANOTHER on
   its tweak page writes another (gramRegrow). Its notes sit over the chord, so it follows this groove's chords. */
function gramFreshSnd(used) {
  const W = typeof worldNow === 'function' ? worldNow() : null,
    all = SOUNDS.lead.map(x => x[0]).filter(x => ((DEAL_CUR.lead || {})[x] || 0) > -0.3 && !(typeof LEAD_SKIP !== 'undefined' && LEAD_SKIP.includes(x))),
    free = L => L.filter(x => all.includes(x) && !(used || []).includes(x)),
    pool = W && W.lead && free(W.lead).length && Math.random() < 0.75 ? free(W.lead) : free(all);
  return rnd(pool.length ? pool : all);
}
const gramFreshTitle = L => (L.r === 'RIFF' ? 'FRESH RIFF' : 'FRESH LINE');
const gramFreshSub = (L, snd) =>
  (L.r === 'RIFF' ? 'a riff' : 'a sung line') +
  ' written just now for your chords · ' +
  ((SOUNDS.lead.find(x => x[0] === snd) || [0, snd])[1]);
function gramCard(used) {
  if (GRAM_DEAL_OFF || !HOOKGRAM) return null;
  const L = gramBestLine(gramWorld(), 16);
  if (!L) return null;
  const snd = gramFreshSnd(used);
  return {
    p: 'lead',
    rs: rint(),
    dens: 0.45,
    snd,
    f: { kind: 'riff', gram: 1, gramR: L.r, gramForm: L.form, hookEv: L.ev, kn: { echo: L.r === 'RIFF' ? 0.1 : 0.25 } },
    title: gramFreshTitle(L),
    tags: [],
    sub: gramFreshSub(L, snd)
  };
}
/* 🎲 ANOTHER on a FRESH card: a new line, same sound */
function gramRegrow(c) {
  const L = gramBestLine(gramWorld(), 16);
  if (!L) return;
  c.f = { ...c.f, gramR: L.r, gramForm: L.form, hookEv: L.ev };
  c.title = gramFreshTitle(L);
  c.sub = gramFreshSub(L, c.snd);
  c.rs = rint();
  delete c._pv;
  pushHist('lead');
  applyCard(c);
  S.players.lead.kept = true;
}

/* ---------- THE GRAMMAR ANSWERS (2026-12-21, Wim: "Grammar strings answer first") ----------
   A new way on the ANSWER step, WRITES ITS OWN ANSWER (STR_HOOK.gram, 47-groove.js): in some of the hook's gaps (the
   gaps and the share as ANSWERS THE HOOK: a gap of six 16ths or more after a hook phrase, ansGapsPick) the records'
   sung-line grammar writes a short phrase of its own: its rhythm cells, lengths and its pitches over the chord, the
   world's note count (ANS_WORLD.notes) plus one. Bars 1-4 end open on the fifth, bars 5-8 come home on the root (makeB,
   ANS_HALF), like every answer card. Not a string voice (Wim 2026-12-19: "the answer in a string like voice was a weak
   choice"): it plays on a seat's voice, the world's own (GRAM_ANS_SND): the guitar in LIVE and BOOGIE, the synth in
   ITALO and COSMIC, the organ in HOUSE; so the notes are seat notes (their own shape, no string lane, no flourishes).
   GRAMANS_OFF = not dealt (the step as v2.030); the card stays buildable for its TODAY items. */
let GRAMANS_OFF = false,
  /* 2026-12-24 (Wim, after "the strings were not noticeable in both cases"): it played three to seven notes of a 16th in four bars, in the guitar's
     octave, now and then one pitch three times. Now: every gap of six 16ths or more (at most four), an octave higher, notes that ring towards the
     next one, the last one held until just before the hook returns, and a phrase that moves (three pitches, a fourth wide). true = as it was */
  GRAMANS_THIN = false;
const GRAM_ANS_SND = { live: 'pgtrlick', boogie: 'pgtrlick', ny: 'pgtrlick', italo: 'parpsyn', cosmic: 'parpsyn', french: 'porgstab' };
const gramAnsSnd = () => GRAM_ANS_SND[(typeof worldId === 'function' && worldId()) || 'live'] || 'pgtrlick';
const GRAM_BT = ['R', '2', '3', '4', '5', '6', '7'];
/* o: hookOcc() (1 = a hook note starts, 2 = rings, 0 = silent); rr: the card's dice; isB: bars 5-8 */
function strGram(o, rr, isB, T) {
  const q = Array(64).fill(null);
  if (!HOOKGRAM || !o.some(Boolean)) return q;
  const W = gramWriter(gramWorld(), rr);
  if (!W) return q;
  const G = T ? talkSpaceGaps(T, o) : []; /* T: a spacing (24b-talk.js), its answer bars are the gaps */
  for (let a = T ? 64 : 0; a < 64; ) {
    if (o[a]) {
      a++;
      continue;
    }
    let b = a;
    while (b < 64 && !o[b]) b++;
    if (a > 0 && b - a >= 6) G.push([a, b]);
    a = b;
  }
  if (!G.length) return q;
  const lastGap = G[G.length - 1],
    nMax = (typeof ansWorld === 'function' ? ansWorld().notes : 4) + 1;
  for (const [a, b] of GRAMANS_THIN ? ansGapsPick(G, rr) : G.slice(-4)) {
    const st = a + 1 + ((a + 1) % 2),
      end = b === 64 ? 64 : b - 1;
    if (end - st < 3) continue;
    const home = isB && a === lastGap[0];
    let P = null;
    if (GRAMANS_THIN) for (let t = 0; t < 4 && !P; t++) P = W.phrase('vocal', st, end, nMax, home ? 7 : 4);
    else {
      /* the liveliest of twelve: different pitches, a real width, no note three times */
      let best = -1;
      for (let t = 0; t < 12; t++) {
        const c = W.phrase('vocal', st, end, nMax, home ? 7 : 4);
        if (!c) continue;
        const D = c.map(e => e[1]),
          w = Math.max(...D) - Math.min(...D),
          same = D.filter((d, i) => i && d === D[i - 1]).length,
          sc = Math.min(3, new Set(D).size) * 2 + Math.min(4, w) - 2 * same - Math.max(0, w - 6);
        if (sc > best) {
          best = sc;
          P = c;
        }
      }
    }
    if (!P) continue;
    if (!GRAMANS_THIN)
      P = P.map(([s, d, l], k) => {
        const nx = k + 1 < P.length ? P[k + 1][0] : end;
        return [s, d, Math.max(l, Math.min(k + 1 < P.length ? 4 : 6, nx - s))];
      });
    P.forEach(([s, d, l], k) => {
      const bt = GRAM_BT[((d % 7) + 7) % 7] + '+'.repeat(Math.max(0, Math.floor(d / 7)));
      q[s] = { t: 'line', bt, base: GRAMANS_THIN ? 55 : 67, len: Math.max(0.8, l * 0.9), resp: 1, seat: 1, gram: 1, v: GRAMANS_THIN ? (k === 0 ? 0.9 : 0.75) : k === 0 || k === P.length - 1 ? 1 : 0.88 };
    });
  }
  return q;
}
