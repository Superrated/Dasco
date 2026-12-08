/* ---------- v1.137 STUDIO: every microphone take is cleaned up like a studio vocal, automatically, no buttons ----------
   1 NOISE: the hiss and hum are learned from the quiet moments between words and taken out (spectral gate, gentle, never below -18 dB)
   2 ROOM: the room's echo between words is pushed down (a soft downward expander)
   3 AUTO-EQ: the take's average tone is measured in 8 bands and moved part of the way towards a studio vocal's (less boxy, clearer, more air)
   4 TOP END: a phone call or Bluetooth mic cuts everything above ~4-8 kHz; when that is the case the missing sparkle is rebuilt from the voice's own harmonics
   5 TWO COMPRESSORS and a touch of warmth, like a studio vocal chain
   It returns the cleaned take and what it found, so Sgt. Groove can give one tip about the recording. */
function stFFT(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len,
      wr = Math.cos(a),
      wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1,
        ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ur = re[i + k],
          ui = im[i + k],
          xr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci,
          xi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + xr;
        im[i + k] = ui + xi;
        re[i + k + len / 2] = ur - xr;
        im[i + k + len / 2] = ui - xi;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}
/* the studio vocal's average tone: dB per band, relative to 1 kHz (a polished pop/house vocal: full, clear, with air) */
const ST_BANDS = [125, 250, 500, 1000, 2000, 4000, 8000, 12000],
  ST_TARGET = [-5, -1.5, -0.5, 0, -2.5, -5, -9, -13];
async function studioVox(buf, rawPeak) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const sr = buf.sampleRate,
    x = Float32Array.from(buf.getChannelData(0)),
    N = 1024,
    H = 256,
    nb = N / 2 + 1,
    win = new Float32Array(N);
  for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N);
  const F = Math.max(1, Math.floor((x.length - N) / H) + 1),
    mags = [],
    en = new Float32Array(F),
    re = new Float32Array(N),
    im = new Float32Array(N);
  for (let f = 0; f < F; f++) {
    for (let i = 0; i < N; i++) {
      re[i] = (x[f * H + i] || 0) * win[i];
      im[i] = 0;
    }
    stFFT(re, im);
    const m = new Float32Array(nb);
    let e = 0;
    for (let k = 0; k < nb; k++) {
      m[k] = Math.hypot(re[k], im[k]);
      e += m[k] * m[k];
    }
    mags.push(m);
    en[f] = e;
  }
  const order = Array.from(en.keys()).sort((a, b) => en[a] - en[b]),
    quiet = order.slice(0, Math.max(4, Math.floor(F * 0.12))),
    loud = order.slice(Math.floor(F * 0.5)),
    db = v => 10 * Math.log10(v + 1e-12),
    qE = quiet.reduce((a, f) => a + en[f], 0) / quiet.length,
    lE = loud.reduce((a, f) => a + en[f], 0) / loud.length,
    snr = db(lE) - db(qE);
  /* what the take sounds like */
  const info = { noisy: snr < 32, thin: false, clipped: rawPeak > 0.985, quiet: rawPeak < 0.06 };
  {
    let hi = 0,
      all = 0;
    loud.forEach(f => {
      const m = mags[f];
      for (let k = 1; k < nb; k++) {
        const p = m[k] * m[k];
        all += p;
        if ((k * sr) / N > 7000) hi += p;
      }
    });
    info.thin = hi / (all + 1e-12) < 0.0015;
  }
  /* 1 NOISE: subtract the quiet frames' spectrum (only when there are real pauses to learn from) */
  const out = new Float32Array(x.length + N),
    wsum = new Float32Array(x.length + N);
  const doNR = snr > 12;
  const noise = new Float32Array(nb);
  if (doNR) quiet.forEach(f => mags[f].forEach((v, k) => (noise[k] += v / quiet.length)));
  const gPrev = new Float32Array(nb).fill(1);
  for (let f = 0; f < F; f++) {
    for (let i = 0; i < N; i++) {
      re[i] = (x[f * H + i] || 0) * win[i];
      im[i] = 0;
    }
    stFFT(re, im);
    if (doNR)
      for (let k = 0; k < nb; k++) {
        const m = mags[f][k] + 1e-9,
          g0 = Math.max(0.12, 1 - (1.6 * noise[k]) / m),
          g = Math.max(g0, gPrev[k] * 0.72);
        gPrev[k] = g;
        re[k] *= g;
        im[k] *= g;
        if (k > 0 && k < N / 2) {
          re[N - k] *= g;
          im[N - k] *= g;
        }
      }
    /* inverse FFT by the conjugate trick */
    for (let i = 0; i < N; i++) im[i] = -im[i];
    stFFT(re, im);
    for (let i = 0; i < N; i++) {
      const v = re[i] / N;
      out[f * H + i] += v * win[i];
      wsum[f * H + i] += win[i] * win[i];
    }
  }
  const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) y[i] = wsum[i] > 1e-3 ? out[i] / wsum[i] : x[i];
  /* 2 ROOM: a soft downward expander on a 10 ms level: what sits 30 dB+ under the loudest parts (room tails, breaths) goes down 2:1 */
  {
    const w = Math.round(sr * 0.01);
    let pk = 0;
    const lv = [];
    for (let i = 0; i < y.length; i += w) {
      let e = 0;
      for (let j = i; j < Math.min(y.length, i + w); j++) e += y[j] * y[j];
      const r = Math.sqrt(e / w);
      lv.push(r);
      pk = Math.max(pk, r);
    }
    const th = pk * 0.0316;
    let g = 1;
    for (let b = 0; b < lv.length; b++) {
      const want = lv[b] < th ? Math.max(0.25, lv[b] / th) : 1;
      for (let j = b * w; j < Math.min(y.length, (b + 1) * w); j++) {
        g += (want - g) * (want < g ? 0.002 : 0.02);
        y[j] *= g;
      }
    }
  }
  /* 3 AUTO-EQ: the voiced frames' average level per band against the studio curve */
  const bandDb = ST_BANDS.map(c => {
    const lo = c / 1.41,
      hi = c * 1.41;
    let p = 0,
      n = 0;
    loud.forEach(f => {
      for (let k = Math.max(1, Math.floor((lo * N) / sr)); k <= Math.min(nb - 1, Math.ceil((hi * N) / sr)); k++) {
        p += mags[f][k] * mags[f][k];
        n++;
      }
    });
    return db(p / Math.max(1, n));
  });
  const ref = bandDb[3],
    corr = bandDb.map((v, i) => {
      let c = (ST_TARGET[i] - (v - ref)) * 0.6;
      c = Math.max(-6, Math.min(5, c));
      if (info.thin && i >= 6) c = Math.min(c, 2); /* nothing there to boost: the exciter rebuilds it */
      return c;
    });
  info.eq = corr.map(c => Math.round(c * 10) / 10);
  /* 4 + 5: the chain, rendered offline */
  const oc = new OfflineAudioContext(1, y.length, sr),
    src = oc.createBufferSource(),
    b = oc.createBuffer(1, y.length, sr);
  b.getChannelData(0).set(y);
  src.buffer = b;
  let n = src;
  const hp = oc.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 85;
  hp.Q.value = 0.7;
  n = n.connect(hp);
  ST_BANDS.forEach((c, i) => {
    const f = oc.createBiquadFilter();
    f.type = i === 0 ? 'lowshelf' : i === ST_BANDS.length - 1 ? 'highshelf' : 'peaking';
    f.frequency.value = c;
    f.Q.value = 1;
    f.gain.value = corr[i];
    n = n.connect(f);
  });
  const c1 = oc.createDynamicsCompressor();
  c1.threshold.value = -24;
  c1.ratio.value = 3;
  c1.attack.value = 0.004;
  c1.release.value = 0.08;
  c1.knee.value = 6;
  const c2 = oc.createDynamicsCompressor();
  c2.threshold.value = -14;
  c2.ratio.value = 2;
  c2.attack.value = 0.03;
  c2.release.value = 0.25;
  c2.knee.value = 8;
  const warm = oc.createWaveShaper();
  {
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const v = i / 511.5 - 1;
      c[i] = Math.tanh(1.3 * v) / Math.tanh(1.3);
    }
    warm.curve = c;
  }
  const sum = oc.createGain();
  n.connect(c1).connect(c2).connect(warm).connect(sum);
  if (info.thin) {
    /* rebuild the top: the 2-4 kHz band driven hard makes harmonics above it; only those (over 6 kHz) are mixed in */
    const b1 = oc.createBiquadFilter(),
      sh = oc.createWaveShaper(),
      h2 = oc.createBiquadFilter(),
      h3 = oc.createBiquadFilter(),
      eg = oc.createGain();
    b1.type = 'bandpass';
    b1.frequency.value = 3000;
    b1.Q.value = 0.9;
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) c[i] = Math.tanh(5 * (i / 511.5 - 1));
    sh.curve = c;
    h2.type = 'highpass';
    h2.frequency.value = 6000;
    h3.type = 'highpass';
    h3.frequency.value = 6000;
    eg.gain.value = 0.16;
    c2.connect(b1).connect(sh).connect(h2).connect(h3).connect(eg).connect(sum);
  }
  sum.connect(oc.destination);
  src.start();
  const r = await oc.startRendering();
  const o = ctx.createBuffer(1, r.length, sr);
  o.getChannelData(0).set(r.getChannelData(0));
  return { buf: o, info };
}
/* one tip after a recording, the most useful one first */
function studioTip(info) {
  if (!info) return '';
  if (info.clipped) return 'That take hit the ceiling and crackles. Sing a step further from the phone, or a little softer.';
  if (info.thin) return 'That sounds like a Bluetooth or call mic: it cuts the highs. The phone\'s own mic or wired earbuds sound much better. I rebuilt some sparkle.';
  if (info.noisy) return 'Some hiss and room in there. I cleaned it up, but a closet full of clothes, or a duvet over your head, beats any software.';
  if (info.quiet) return 'A bit quiet. Hold the phone 10 to 15 cm away and sing just past it, not straight into it.';
  return 'Studio cleanup done: noise out, tone balanced, two compressors. Sounds good, recruit!';
}
