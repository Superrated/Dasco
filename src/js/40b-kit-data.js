/* KIT DATA (split from 41-drums.js in the v1.821 data split): the drum synth
   parameters (DSP) — code (filter primitives), despite the file's name.
   The machine recipes (KITX) and the per-kit balance (DBAL) moved to
   data/kits.json in the cards-out-of-code extraction — see the note at the
   end of this file. The kit builders that play them stay in 41-drums.js. */
const DSP = {
  lp(a, f) {
    const sr = kitSr(),
      k = 1 - Math.exp((-2 * Math.PI * f) / sr);
    let y = 0;
    for (let i = 0; i < a.length; i++) {
      y += k * (a[i] - y);
      a[i] = y;
    }
    return a;
  },
  hp(a, f) {
    const sr = kitSr(),
      k = 1 - Math.exp((-2 * Math.PI * f) / sr);
    let y = 0;
    for (let i = 0; i < a.length; i++) {
      y += k * (a[i] - y);
      a[i] -= y;
    }
    return a;
  },
  bp(a, f, q) {
    const sr = kitSr(),
      w = (2 * Math.PI * f) / sr,
      al = Math.sin(w) / (2 * q),
      b0 = al,
      b2 = -al,
      a0 = 1 + al,
      a1 = -2 * Math.cos(w),
      a2 = 1 - al;
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    for (let i = 0; i < a.length; i++) {
      const x = a[i],
        y = (b0 * x + b2 * x2 - a1 * y1 - a2 * y2) / a0;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      a[i] = y;
    }
    return a;
  },
  crush(a, bits, hold) {
    const q = Math.pow(2, bits - 1);
    let h = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % hold === 0) h = Math.round(a[i] * q) / q;
      a[i] = h;
    }
    return a;
  },
  norm(a, pk) {
    let m = 0;
    for (const x of a) m = Math.max(m, Math.abs(x));
    if (m > 0) for (let i = 0; i < a.length; i++) a[i] *= pk / m;
    return a;
  },
  sat(a, d) {
    const n = Math.tanh(d);
    for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * d) / n;
    return a;
  },
  noise(n) {
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1;
    return a;
  },
  metal(n, freqs) {
    const sr = kitSr(),
      a = new Float32Array(n),
      ph = freqs.map(() => Math.random());
    for (let i = 0; i < n; i++) {
      let x = 0;
      for (let k = 0; k < freqs.length; k++) {
        ph[k] += freqs[k] / sr;
        if (ph[k] >= 1) ph[k] -= 1;
        x += ph[k] < 0.5 ? 1 : -1;
      }
      a[i] = x / freqs.length;
    }
    return a;
  },
  env(a, fn) {
    const sr = kitSr();
    for (let i = 0; i < a.length; i++) a[i] *= fn(i / sr);
    return a;
  },
  tone(n, f0, f1, tau, shape) {
    const sr = kitSr(),
      a = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr,
        f = f1 + (f0 - f1) * Math.exp(-t / tau);
      ph += f / sr;
      a[i] = shape === 'tri' ? 4 * Math.abs((ph % 1) - 0.5) - 1 : Math.sin(2 * Math.PI * ph);
    }
    return a;
  },
  mix(...ps) {
    const n = Math.max(...ps.map(p => p[0].length)),
      a = new Float32Array(n);
    for (const [p, g] of ps) for (let i = 0; i < p.length; i++) a[i] += p[i] * g;
    return a;
  },
  gate(a, len, room) {
    const sr = kitSr(),
      n = a.length,
      out = new Float32Array(n),
      N = Math.floor(sr * len);
    const r = DSP.lp(DSP.noise(n), 3500);
    let e = 0;
    for (let i = 0; i < n; i++) {
      e = Math.max(Math.abs(a[i]), e * 0.9996);
      out[i] = a[i] + (i < N ? r[i] * e * room : 0);
    }
    return out;
  }
};

/* KIT DATA MOVED OUT OF THE CODE (cards-out-of-code phase 1, 2026-12-16): the machine recipes
   (KITX) and the per-kit balance (DBAL) live in data/kits.json now, loaded by src/js/05-data.js
   before boot. Edit the data file, not the code. Provenance: tools/extract-phase1.mjs. */
