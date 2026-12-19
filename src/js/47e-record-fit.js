/* RECORD FIT IN THE APP (record-fit lane, stage 4 step 1, 2026-12-19; Wim: "Lets start with the record fit then").
   The corpus-trained judge of tools/lab/recordfit.py, ported line for line: does a layer sound like it came from the
   same record as the rest of the band? 81 measures of a layer against its band (clashes, chord tones, notes held over a
   change, onsets against kick / snare / band, doubling, register, density, the intervals its onsets make with the bass
   and the band, where in the bar it starts and where it starts together with the bass and the band) + the part as one
   of five, into the logistic model in 47f-rfit-model.js (generated from tools/lab/recordfit.json). A score is 0..1.
   Guard: tools/harness/tests/record-fit-js.test.mjs (the JS scores equal Python's on the 20 frozen grooves).
   Nothing reads it yet: it changes no deal and no sound. Python's rounding (half to even) and modulo (never negative)
   are copied, so the 16th a note lands on is the same in both. */
const RFIT_STEPS = 128,
  RFIT_PITCHED = ['bass', 'chank', 'hstr', 'keys', 'lead'],
  RFIT_CONS = new Set([0, 3, 4, 5, 7, 8, 9]);
/* Python's modulo: fmod, moved into [0, n) only when negative (((a % n) + n) % n would add rounding to every float) */
const rfMod = (a, n) => {
  const r = a % n;
  return r < 0 ? r + n : r;
};
/* Python's round(): halves go to the even neighbour */
const rfRound = x => {
  const f = Math.floor(x),
    d = x - f;
  if (d > 0.5) return f + 1;
  if (d < 0.5) return f;
  return f % 2 === 0 ? f : f + 1;
};
/* rows [part, step, len, midi, ...] -> {part: [[step mod 128, len >= 0.25, midi]]}, perc left out */
function rfitParts(notes) {
  const p = {};
  for (const n of notes) {
    const part = n[0];
    if (part === 'perc') continue;
    const t = Number(n[1]),
      d = Number(n[2]),
      m = Math.trunc(Number(n[3]));
    if (!isFinite(t) || !isFinite(d) || !isFinite(m)) continue;
    (p[part] = p[part] || []).push([rfMod(t, RFIT_STEPS), Math.max(d, 0.25), m]);
  }
  return p;
}
function rfitRoll(notes) {
  const snd = Array.from({ length: RFIT_STEPS }, () => new Set()),
    ons = Array.from({ length: RFIT_STEPS }, () => new Set());
  for (const [t, d, p] of notes || []) {
    const s = rfMod(rfRound(t), RFIT_STEPS);
    ons[s].add(p);
    const e = Math.max(s + 1, rfRound(t + d));
    for (let k = s; k < e; k++) snd[k % RFIT_STEPS].add(p);
  }
  return [snd, ons];
}
function rfitMedian(xs) {
  const v = xs.slice().sort((a, b) => a - b),
    n = v.length;
  if (!n) return 60;
  return n % 2 ? v[n >> 1] : (v[n / 2 - 1] + v[n / 2]) / 2;
}
function rfitCorr(a, b) {
  const n = a.length,
    ma = a.reduce((x, y) => x + y, 0) / n,
    mb = b.reduce((x, y) => x + y, 0) / n;
  let va = 0,
    vb = 0,
    c = 0;
  for (let i = 0; i < n; i++) {
    va += (a[i] - ma) ** 2;
    vb += (b[i] - mb) ** 2;
    c += (a[i] - ma) * (b[i] - mb);
  }
  if (va < 1e-12 || vb < 1e-12) return 0;
  return c / Math.sqrt(va * vb);
}
const rfPcs = s => new Set([...s].map(p => rfMod(p, 12)));
function rfitChanges(snd) {
  const pcs = snd.map(rfPcs),
    out = new Set();
  for (let i = 0; i < RFIT_STEPS; i++) {
    const a = pcs[(i - 1 + RFIT_STEPS) % RFIT_STEPS],
      b = pcs[i];
    if (!b.size) continue;
    let sym = 0,
      add = 0;
    for (const x of a) if (!b.has(x)) sym++;
    for (const x of b)
      if (!a.has(x)) {
        sym++;
        add++;
      }
    if (sym >= 2 && add >= 1) out.add(i);
  }
  return out;
}
function rfitPosh(ons) {
  const h = Array(16).fill(0);
  for (let i = 0; i < RFIT_STEPS; i++) if (ons[i].size) h[i % 16] += 1;
  return h;
}
/* the 17 measures (recordfit.py features) */
function rfitFeatures(X, band) {
  const pband = [];
  for (const k in band) if (RFIT_PITCHED.includes(k)) pband.push(...band[k]);
  const [xs, xo] = rfitRoll(X),
    [cs, co] = rfitRoll(pband),
    ko = rfitRoll(band.kick || [])[1],
    so = rfitRoll(band.snare || [])[1],
    [bs, bo] = rfitRoll(band.bass || []);
  let m2 = 0,
    tt = 0,
    tot = 0;
  for (let i = 0; i < RFIT_STEPS; i++) {
    if (!xs[i].size || !cs[i].size) continue;
    tot++;
    const ivs = new Set();
    for (const a of xs[i]) for (const b of cs[i]) ivs.add(rfMod(a - b, 12));
    if (ivs.has(1) || ivs.has(11)) m2++;
    if (ivs.has(6)) tt++;
  }
  tot = Math.max(tot, 1);
  const xOn = [];
  for (let i = 0; i < RFIT_STEPS; i++) if (xo[i].size) xOn.push(i);
  const nOn = Math.max(xOn.length, 1);
  let inPcs = 0,
    consB = 0,
    nb = 0;
  for (const i of xOn) {
    if (cs[i].size) {
      const c = rfPcs(cs[i]);
      if ([...rfPcs(xo[i])].every(x => c.has(x))) inPcs++;
    }
    if (bs[i].size) {
      nb++;
      let ok = true;
      for (const a of xo[i]) for (const b of bs[i]) if (!RFIT_CONS.has(rfMod(a - b, 12))) ok = false;
      if (ok) consB++;
    }
  }
  nb = nb || 1;
  const cps = rfitChanges(cs);
  let held = 0,
    heldTot = 0,
    longs = 0,
    longsOn = 0;
  for (const [t, d, p] of X) {
    const s = rfMod(rfRound(t), RFIT_STEPS),
      e = rfRound(t + d);
    if (d >= 4) {
      longs++;
      if ([-1, 0, 1].some(o => cps.has(rfMod(s + o, RFIT_STEPS)))) longsOn++;
    }
    for (const c of cps) {
      const cc = c > s ? c : c + RFIT_STEPS;
      if (s < cc && cc < e) {
        heldTot++;
        if (!rfPcs(cs[c]).has(rfMod(p, 12))) held++;
      }
    }
  }
  const kOn = new Set(),
    sOn = new Set(),
    cOn = new Set();
  for (let i = 0; i < RFIT_STEPS; i++) {
    if (ko[i].size) kOn.add(i);
    if (so[i].size) sOn.add(i);
    if (co[i].size) cOn.add(i);
  }
  const xset = new Set(xOn);
  let dbl = 0;
  for (const i of xOn) if ([...xo[i]].some(p => co[i].has(p))) dbl++;
  const pitched = Object.keys(band).filter(k => RFIT_PITCHED.includes(k) && band[k].length),
    meds = pitched.map(k => rfitMedian(band[k].map(n => n[2]))),
    mx = rfitMedian(X.map(n => n[2])),
    regGap = meds.length ? Math.min(...meds.map(m => Math.abs(mx - m))) : 24,
    regBand = mx - (meds.length ? meds.reduce((a, b) => a + b, 0) / meds.length : 60),
    counts = pitched.map(k => rfitRoll(band[k])[1].filter(o => o.size).length),
    dens = counts.length ? Math.log((xOn.length + 1) / (counts.reduce((a, b) => a + b, 0) / counts.length + 1)) : 0,
    xp = rfitPosh(xo);
  let kx = 0,
    sx = 0,
    cx = 0,
    xNotC = 0;
  for (const i of xset) {
    if (kOn.has(i)) kx++;
    if (sOn.has(i)) sx++;
    if (cOn.has(i)) cx++;
    else xNotC++;
  }
  const union = new Set([...xset, ...cOn]).size;
  return [m2 / tot, tt / tot, inPcs / nOn, consB / nb, held / Math.max(heldTot, 1), kx / nOn, sx / nOn, cx / nOn, cx / Math.max(union, 1), xNotC / nOn, dbl / nOn, regGap, regBand, dens, longsOn / Math.max(longs, 1), rfitCorr(xp, rfitPosh(ko)), rfitCorr(xp, rfitPosh(bo))];
}
/* the 64 more (recordfit.py extra) */
function rfitExtra(X, band) {
  const pband = [];
  for (const k in band) if (RFIT_PITCHED.includes(k)) pband.push(...band[k]);
  const xo = rfitRoll(X)[1],
    [cs, co] = rfitRoll(pband),
    [bs, bo] = rfitRoll(band.bass || []),
    ivb = Array(12).fill(0),
    ivc = Array(12).fill(0);
  for (let i = 0; i < RFIT_STEPS; i++)
    for (const a of xo[i]) {
      for (const b of bs[i]) ivb[rfMod(a - b, 12)] += 1;
      for (const b of cs[i]) ivc[rfMod(a - b, 12)] += 1;
    }
  const sb = ivb.reduce((a, b) => a + b, 0) || 1e-9,
    sc = ivc.reduce((a, b) => a + b, 0) || 1e-9,
    px = rfitPosh(xo).map(x => x / 8),
    pb = rfitPosh(bo).map(x => x / 8),
    pc = rfitPosh(co).map(x => x / 8);
  return ivb.map(x => x / sb).concat(ivc.map(x => x / sc), px, px.map((a, i) => a * pb[i]), px.map((a, i) => a * pc[i]));
}
function rfitPredict(part, f) {
  const M = RFIT_MODEL,
    x = f.concat(RFIT_PITCHED.map(q => (q === part ? 1 : 0)));
  let z = M.b;
  for (let i = 0; i < M.w.length; i++) z += (M.w[i] * (x[i] - M.mu[i])) / M.sd[i];
  return 1 / (1 + Math.exp(-Math.max(-30, Math.min(30, z))));
}
/* every pitched layer with a band around it -> {part: score}; one layer only when `only` names it */
function rfitScore(notes, only) {
  const p = rfitParts(notes),
    out = {};
  for (const part of RFIT_PITCHED) {
    if (only && part !== only) continue;
    const X = p[part] || [];
    if (X.length < 4) continue;
    const band = {};
    let nb = 0;
    for (const k in p)
      if (k !== part) {
        band[k] = p[k];
        if (RFIT_PITCHED.includes(k)) nb += p[k].length;
      }
    if (nb < 4) continue;
    out[part] = rfitPredict(part, rfitFeatures(X, band).concat(rfitExtra(X, band)));
  }
  return out;
}
