/* ---------- v1.830 CHOIR: one take becomes a small group (Wim: "Choir. Address the shortfalls.") ----------
   A SUNG take gets three more voices that follow the CHORD of each bar (not just the key): one above, one below, one an octave down,
   each a little late, filtered differently and spread left to right. A SHOUTED or SPOKEN take becomes a crowd instead: the same words
   at three other voice sizes (the formants move with the pitch, so it reads as other people).
   A CHOIR pad is a backing pad: it plays together with the lead vocal instead of cutting it off. */
const isChoir = q => !!q && q.fx === 'choir';
const CHOIR_SUNG = [
  /* gain, pan, seconds late, tone (Hz, dB) */
  [0.42, -0.55, 0.018, 900, 3],
  [0.42, 0.55, 0.029, 2300, -4],
  [0.3, 0.18, 0.012, 500, 3]
];
const CHOIR_CROWD = [
  [0.5, -0.7, 0.021, 1800, 3],
  [0.5, 0.7, 0.038, 800, 3],
  [0.4, -0.3, 0.055, 1200, -3]
];
const CHOIR_SIZES = [2, -2.5, -4];
function choirCrowd(v) {
  if (v.name === 'CHANT' || v.name === 'SPOKEN') return true;
  const f0 = voxF0(v.buf),
    d = v.buf.getChannelData(0),
    hop = Math.round(v.buf.sampleRate * 0.01);
  let loud = 0,
    pitched = 0;
  for (let k = 0; k < f0.length; k++) {
    let e = 0;
    for (let i = k * hop; i < (k + 1) * hop && i < d.length; i++) e += d[i] * d[i];
    if (e / hop < 4e-4) continue;
    loud++;
    if (f0[k]) pitched++;
  }
  return loud > 0 && pitched / loud < 0.35;
}
/* the chords under a take that starts at bar0, one per bar */
function choirChords(v, bar0) {
  const rate = Math.pow(2, (v.tune || 0) / 12),
    n = Math.max(1, Math.min(16, Math.ceil(v.buf.duration / rate / (240 / S.bpm) - 0.05)));
  return Array.from({ length: n }, (_, j) => slotAt(bar0 + j));
}
/* the first note of chord ci at or past `from`, going up (dir 1) or down (dir -1) */
function choirTone(ci, from, dir) {
  const pcs = CH[ci].t.slice(0, 3).map(t => (S.key + CH[ci].off + t) % 12);
  for (let k = from; Math.abs(k - from) < 12; k += dir) if (pcs.includes(((k % 12) + 12) % 12)) return k;
  return from;
}
/* three pitch plans: each sung note moves to the chord's note above, below and an octave down. The singer's own vibrato stays. */
function choirPlans(v, cis) {
  const f0 = voxF0(v.buf),
    rate = Math.pow(2, (v.tune || 0) / 12),
    bar = 240 / S.bpm,
    plans = [[], [], []],
    last = [null, null, null];
  let held = null;
  for (let k = 0; k < f0.length; k++) {
    if (!f0[k]) continue;
    const m = hzMidi(f0[k]) + (v.tune || 0);
    if (held == null || Math.abs(m - held) > 0.7) held = Math.round(m);
    const ci = cis[Math.floor((k * 0.01) / rate / bar + 0.04) % cis.length],
      to = [choirTone(ci, held + 3, 1), choirTone(ci, held - 3, -1), choirTone(ci, held - 12, 1)];
    to.forEach((t, j) => {
      const semi = t - held + [0.07, -0.08, 0.1][j];
      if (last[j] == null) plans[j].push([0, semi]);
      else if (Math.abs(semi - last[j]) > 0.01) plans[j].push([k * 0.01, semi]);
      last[j] = semi;
    });
  }
  return plans;
}
/* the extra voices for these chords: the cache entry (b stays null until rendered). e.p resolves when it is ready. */
function choirGet(v, cis) {
  if (!ssOk() || !v || !v.buf) return null;
  const buf = v.buf;
  if (!v.choir || v.choir.src !== buf) v.choir = { src: buf, m: new Map() };
  const M2 = v.choir.m,
    crowd = choirCrowd(v),
    tag = crowd ? 'crowd' : [S.key, S.bpm, v.tune || 0, cis.join('.')].join('|');
  let e = M2.get(tag);
  if (e) return e;
  if (M2.size > 11) M2.delete(M2.keys().next().value);
  e = { b: null, crowd };
  M2.set(tag, e);
  const plans = crowd ? CHOIR_SIZES.map(s => [[0, s]]) : choirPlans(v, cis),
    d = buf.getChannelData(0);
  e.p = Promise.all(plans.map(p => ssRender([d], buf.sampleRate, 1, voxLead(p), !crowd, true)))
    .then(b => (e.b = b))
    .catch(err => {
      quiet(err);
      M2.delete(tag);
    });
  return e;
}
/* render ahead for every place in the progression a take can start (card tap, and before an export) */
function choirWarm(v) {
  if (!v || !v.buf || !isChoir(v)) return Promise.resolve();
  const n = S.chordRate === 2 ? 8 : 4;
  return Promise.all(Array.from({ length: n }, (_, r) => (choirGet(v, choirChords(v, r)) || {}).p));
}
/* called by playVox: add the extra voices next to the take */
function choirPlay(v, BUF, rate, t, g) {
  const bar0 = S.playing || OFFCTX ? Math.floor(S.vstep / 16) : 0,
    e = choirGet(v, choirChords(v, bar0));
  /* until the render is ready: two quiet late copies, so the first pass is not bare */
  const ready = e && e.b,
    V = ready ? (e.crowd ? CHOIR_CROWD : CHOIR_SUNG) : CHOIR_SUNG.slice(0, 2);
  V.forEach(([lv, pan, late, hz, db], j) => {
    const s = ctx.createBufferSource(),
      f = BQ('peaking', hz, 0.9),
      lg = G(ready ? lv : lv * 0.6),
      pp = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    s.buffer = ready ? e.b[j] : BUF;
    s.playbackRate.value = rate;
    f.gain.value = db;
    s.connect(f).connect(lg);
    if (pp) {
      pp.pan.value = pan;
      lg.connect(pp).connect(g);
    } else lg.connect(g);
    s.start(t + late);
    v.live.push(s);
  });
}
