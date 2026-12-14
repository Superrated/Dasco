/* ---------- drum machines: TR-808, TR-909, TR-707/727 ----------
   Each kit is rendered once into one-shot buffers (tuned parts follow the key).
   808: fully analogue recipes. 909: analogue drums, 6-bit cymbals. 707/727: 8-bit samples, gated room. */
const pcNear = (pc, target) => target + ((((pc - target) % 12) + 18) % 12) - 6;
const kitName = () => S.kit || ERA[S.era].kit;
/* v1.797 LIGHT runs at 36 kHz, but hats and percussion built AT 36 kHz came out 3-9 dB different on top. So the drum sounds are still
   built at 48 kHz and then converted down properly (windowed sinc; 36/48 = 3/4, so only 3 different filter phases) */
const kitSr = () => (ctx.sampleRate === LIGHT_SR ? 48000 : ctx.sampleRate);
let KIT_FIR = null;
const KIT_AIR = 0.065;
function kitDown(x) {
  const H = 32;
  if (!KIT_FIR) {
    const fc = (2 * 17300) / 48000;
    KIT_FIR = [0, 1, 2].map(ph => {
      const t = new Float32Array(2 * H);
      let sum = 0;
      for (let k = 0; k < 2 * H; k++) {
        const d = k - H + 1 - ph / 3,
          a = Math.PI * fc * d,
          w = 0.42 + 0.5 * Math.cos((Math.PI * d) / H) + 0.08 * Math.cos((2 * Math.PI * d) / H);
        t[k] = fc * (d ? Math.sin(a) / a : 1) * w;
        sum += t[k];
      }
      return t.map(v => v / sum);
    });
  }
  const n = x.length,
    y = new Float32Array(Math.ceil((n * 3) / 4));
  for (let i = 0; i < y.length; i++) {
    const j = Math.floor((i * 4) / 3),
      t = KIT_FIR[(i * 4) % 3],
      from = j - H + 1;
    let v = 0;
    if (from >= 0 && from + 2 * H <= n) {
      /* the middle of the sound: no edges to watch, four taps at a time */
      for (let k = 0; k < 2 * H; k += 4)
        v = v + t[k] * x[from + k] + t[k + 1] * x[from + k + 1] + t[k + 2] * x[from + k + 2] + t[k + 3] * x[from + k + 3];
    } else for (let k = Math.max(0, -from), K = Math.min(2 * H, n - from); k < K; k++) v += t[k] * x[from + k];
    y[i] = v;
  }
  /* make up what the engine loses on top at 36 kHz (Chrome's low-passes lift less near the edge, and hits played a touch faster or slower
     lose more): about +2 dB at 9 kHz and +4 dB at 12 kHz, next to nothing below 5 kHz. Measured against the 48 kHz engine */
  const z = y.slice(),
    m = y.length,
    at = i => (i < 0 || i >= m ? 0 : y[i]),
    air = i => (z[i] += KIT_AIR * (at(i - 2) - 4 * at(i - 1) + 6 * at(i) - 4 * at(i + 1) + at(i + 2)));
  for (let i = 0; i < Math.min(2, m); i++) air(i);
  for (let i = 2; i < m - 2; i++) z[i] += KIT_AIR * (y[i - 2] - 4 * y[i - 1] + 6 * y[i] - 4 * y[i + 1] + y[i + 2]);
  for (let i = Math.max(2, m - 2); i < m; i++) air(i);
  return z;
}
/* a drum sound made at kitSr() as a buffer at the engine's own rate */
function kitBuffer(data) {
  const d = ctx.sampleRate === kitSr() ? data : kitDown(data),
    b = ctx.createBuffer(1, d.length, ctx.sampleRate);
  b.getChannelData(0).set(d);
  return b;
}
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
const CYM808 = [205.3, 304.4, 369.6, 522.7, 540, 800];
/* more machines, as recipes: k kick [start pitch, end pitch, sweep time, decay] (x the key's root), s snare tone [start Hz, end Hz, decay, level],
   sn snare noise decay, c clap [band Hz, tail], h hats [metal ratio, closed decay, open decay, metal vs noise, high-pass], room gated room, bits sample crunch */
const KITX = {
  /* v0.178: kick, snare and hats from the Plaits drum models (41-plaits.js); claps, toms and the rest stay Disco Dasco's */
  /* v1.1 ITALO: an 808-style kick, a noisy synth snare and synthetic toms with a big pitch sweep */
  ITALO: {
    k: [2.8, 1.05, 0.012, 0.14],
    ksat: 1.2,
    s: [190, 160, 0.04, 0.5],
    sn: 0.34,
    sl: 8500,
    sh: 1300,
    c: [1150, 0.16],
    h: [2.0, 0.012, 0.12, 0.6, 8000],
    t: [1.95, 0.32]
  },
  P808: {
    k: [2.6, 1.05, 0.012, 0.11],
    s: [250, 200, 0.04, 0.5],
    sn: 0.09,
    sh: 1800,
    c: [1200, 0.14],
    h: [2.2, 0.012, 0.11, 0.75, 8000],
    pl: {
      k: { tone: 0.55, decay: 0.52, afm: 0.6, sfm: 0.3, len: 0.6 },
      s: { hz: 185, tone: 0.4, decay: 0.45, snappy: 0.6, len: 0.35 },
      h: { hz: 400, tone: 0.72, chd: 0.26, ohd: 0.62, noise: 0.15 }
    }
  },
  PDISCO: {
    k: [3.2, 1.1, 0.015, 0.16],
    s: [200, 180, 0.05, 0.6],
    sn: 0.16,
    sl: 7000,
    sh: 900,
    c: [1100, 0.18],
    h: [1.5, 0.03, 0.3, 0.3, 6000],
    pl: {
      k: { tone: 0.42, decay: 0.4, afm: 0.75, sfm: 0.15, len: 0.4 },
      s: { hz: 215, tone: 0.8, decay: 0.55, snappy: 0.5, len: 0.4 },
      h: { hz: 470, tone: 0.82, chd: 0.2, ohd: 0.55, noise: 0.3 }
    }
  },
  606: {
    k: [2.6, 1.05, 0.012, 0.11],
    kn: 0.15,
    s: [250, 200, 0.04, 0.5],
    sn: 0.09,
    sh: 1800,
    c: [1200, 0.12],
    h: [2.2, 0.012, 0.11, 0.75, 8000]
  },
  CR78: {
    k: [1.6, 1, 0.01, 0.09],
    kn: 0.05,
    s: [330, 300, 0.03, 0.4],
    sn: 0.05,
    sl: 9000,
    sh: 3000,
    c: [1300, 0.08],
    h: [2.6, 0.008, 0.09, 0.5, 9000],
    t: [1.1, 0.12]
  },
  LINN: {
    k: [3.2, 1.1, 0.015, 0.16],
    kn: 0.3,
    ksat: 1.3,
    s: [200, 180, 0.05, 0.6],
    sn: 0.16,
    sl: 7000,
    sh: 900,
    c: [1100, 0.18],
    h: [1.5, 0.03, 0.3, 0.3, 6000],
    bits: 10,
    cg: 0.2
  },
  DMX: {
    k: [3.6, 1.15, 0.012, 0.18],
    ksat: 1.6,
    s: [180, 160, 0.06, 0.6],
    sn: 0.14,
    sh: 700,
    sl: 6000,
    c: [1000, 0.2],
    h: [1.4, 0.025, 0.25, 0.3, 6000],
    bits: 8,
    cg: 0.18
  },
  LIVE: {
    k: [2.1, 1.15, 0.018, 0.12],
    kn: 0.45,
    kc: 2500,
    s: [200, 175, 0.05, 0.45],
    sn: 0.17,
    sh: 400,
    sl: 5500,
    snm: 0.8,
    c: [1100, 0.16],
    h: [1.2, 0.02, 0.35, 0.15, 5000],
    room: 0.18,
    roomLen: 0.18,
    t: [1.08, 0.15]
  },
  ROOM: {
    k: [2.1, 1.15, 0.018, 0.14],
    kn: 0.4,
    kc: 2500,
    s: [200, 175, 0.06, 0.45],
    sn: 0.2,
    sh: 400,
    sl: 5000,
    snm: 0.8,
    c: [1100, 0.2],
    h: [1.2, 0.02, 0.4, 0.15, 5000],
    room: 0.45,
    roomLen: 0.35,
    t: [1.15, 0.28]
  },
  SP12: {
    k: [3, 1.08, 0.015, 0.2],
    ksat: 1.8,
    s: [210, 180, 0.05, 0.6],
    sn: 0.12,
    c: [1150, 0.16],
    h: [1.6, 0.02, 0.2, 0.35, 6000],
    bits: 12
  },
  /* contemporary */
  NUDISCO: {
    k: [3.4, 1, 0.012, 0.11],
    kn: 0.35,
    ksat: 1.8,
    s: [200, 170, 0.06, 0.5],
    sn: 0.14,
    sl: 9000,
    sh: 1500,
    c: [1300, 0.2],
    h: [1.8, 0.025, 0.22, 0.4, 7500]
  },
  FRENCH: {
    k: [3, 1.05, 0.02, 0.085],
    kn: 0.3,
    ksat: 2.6,
    s: [190, 165, 0.06, 0.55],
    sn: 0.13,
    sl: 6500,
    sh: 900,
    snm: 0.9,
    c: [1000, 0.24],
    h: [1.3, 0.03, 0.3, 0.25, 6000],
    sat: 1.8,
    bits: 12
  },
  LOFI: {
    k: [2.2, 1, 0.015, 0.2],
    kn: 0.25,
    ksat: 1.5,
    s: [210, 180, 0.05, 0.5],
    sn: 0.12,
    sl: 5000,
    sh: 700,
    c: [1100, 0.17],
    h: [1.2, 0.02, 0.2, 0.2, 5000],
    room: 0.2,
    roomLen: 0.2,
    bits: 10,
    hold: 3
  },
  MINIMAL: {
    k: [4, 1.1, 0.008, 0.15],
    kn: 0.5,
    ksat: 1.4,
    s: [300, 260, 0.025, 0.3],
    sn: 0.05,
    sl: 9000,
    sh: 2500,
    c: [1600, 0.07],
    h: [2.4, 0.006, 0.06, 0.6, 9000],
    t: [1.2, 0.1]
  }
};
/* v1.806 RESPONSIVE: a kit is built in steps (a generator). One long build froze the screen for 100-400 ms; the warm-up now works
   a few ms at a time, and a drum that needs the kit right now just runs the steps that are left. Same maths, same order, same sound */
function* renderKitSteps(name) {
  const sr = kitSr(),
    N = s => Math.floor(sr * s),
    K = {},
    key = S.key;
  const kf = 440 * Math.pow(2, (pcNear(key, 31) - 69) / 12);
  const tom = (m, dec, sweep) => {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    return DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(dec * 2.5), f * sweep, f, 0.03), t => Math.exp(-t / dec)), 1],
        [DSP.env(DSP.lp(DSP.noise(N(0.05)), 3000), t => Math.exp(-t / 0.01)), 0.25]
      ),
      0.9
    );
  };
  const conga = (m, dec) => {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    return DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(dec * 3), f * 1.08, f, 0.01), t => Math.exp(-t / dec)), 1],
        [DSP.env(DSP.bp(DSP.noise(N(0.02)), 2200, 1.2), t => Math.exp(-t / 0.004)), 0.3]
      ),
      0.9
    );
  };
  const cowbell = () =>
    DSP.norm(
      DSP.env(DSP.lp(DSP.bp(DSP.metal(N(0.5), [540, 800]), 2640, 0.7), 9000), t =>
        t < 0.012 ? 1 : 0.35 * Math.exp(-(t - 0.012) / 0.11) + 0.0
      ),
      0.8
    );
  const shaker = () =>
    DSP.norm(
      DSP.env(DSP.hp(DSP.bp(DSP.noise(N(0.09)), 7800, 1.4), 5000), t => Math.min(1, t / 0.012) * Math.exp(-t / 0.025)),
      0.7
    );
  const tamb = bits => {
    const a = DSP.norm(
      DSP.env(
        DSP.hp(DSP.mix([DSP.metal(N(0.25), [3100, 4400, 5700, 7300, 8200]), 0.7], [DSP.noise(N(0.25)), 0.5]), 5500),
        t => Math.exp(-t / 0.05) + 0.4 * Math.exp(-Math.max(0, t - 0.02) / 0.08) * (t > 0.02)
      ),
      0.7
    );
    return bits ? DSP.crush(a, bits, 2) : a;
  };
  const clap = (bf, tail) => {
    const n = DSP.bp(DSP.noise(N(tail + 0.2)), bf, 1.1);
    return DSP.norm(
      DSP.env(n, t => {
        /* v1.436 Wim: claps too smeared. Three hand hits inside 16 ms (were four over 31 ms) and a 30% shorter tail: it snaps, it does not ring */
        const b = [0, 0.008, 0.016].reduce(
          (s, o) => s + (t >= o && t < o + 0.007 ? Math.exp(-(t - o) / 0.0025) : 0),
          0
        );
        return b + (t >= 0.016 ? 0.85 * Math.exp(-(t - 0.016) / (tail * 0.7)) : 0);
      }),
      0.9
    );
  };
  const crash = bits => {
    const a = DSP.norm(
      DSP.env(
        DSP.hp(
          DSP.mix(
            [
              DSP.metal(
                N(1.6),
                CYM808.map(f => f * 2.1)
              ),
              0.6
            ],
            [DSP.noise(N(1.6)), 0.6]
          ),
          3800
        ),
        t => Math.exp(-t / 0.45)
      ),
      0.75
    );
    return bits ? DSP.crush(a, bits, 2) : a;
  };
  const X = KITX[name];
  if (X) {
    const pad = (a, n) => {
      if (a.length >= n) return a;
      const b = new Float32Array(n);
      b.set(a);
      return b;
    };
    yield;
    const kk = DSP.mix(
      [DSP.env(DSP.tone(N(X.k[3] * 5), kf * X.k[0], kf * X.k[1], X.k[2]), t => Math.exp(-t / X.k[3])), 1],
      [DSP.env(DSP.lp(DSP.noise(N(0.008)), X.kc || 5000), t => Math.max(0, 1 - t / 0.008)), X.kn || 0.2]
    );
    yield;
    K.kick = DSP.norm(X.ksat ? DSP.sat(kk, X.ksat) : kk, 0.95);
    yield;
    K.snare = DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(0.3), X.s[0], X.s[1], 0.02, X.stri ? 'tri' : 0), t => Math.exp(-t / X.s[2])), X.s[3]],
        [DSP.env(DSP.hp(DSP.lp(DSP.noise(N(0.5)), X.sl || 8000), X.sh || 1200), t => Math.exp(-t / X.sn)), X.snm || 0.7]
      ),
      0.9
    );
    yield;
    K.clap = clap(X.c[0], X.c[1]);
    yield;
    K.rim = DSP.norm(
      DSP.env(
        DSP.bp(
          DSP.mix([DSP.tone(N(0.05), X.r || 1600, X.r || 1600, 1), 0.6], [DSP.tone(N(0.05), 480, 480, 1), 0.5]),
          1500,
          2
        ),
        t => Math.exp(-t / 0.008)
      ),
      0.8
    );
    const cym = n =>
      DSP.hp(
        DSP.mix(
          [
            DSP.metal(
              N(n),
              CYM808.map(f => f * X.h[0])
            ),
            X.h[3]
          ],
          [DSP.noise(N(n)), 1 - X.h[3]]
        ),
        X.h[4] || 6500
      );
    yield;
    K.ch = DSP.norm(
      DSP.env(cym(0.15), t => Math.exp(-t / X.h[1])),
      0.6
    );
    yield;
    K.oh = DSP.norm(
      DSP.env(cym(0.9), t => Math.exp(-t / X.h[2])),
      0.6
    );
    const tf = X.t || [1.3, 0.18];
    yield;
    K.tomL = tom(pcNear(key, 45), tf[1] * 1.15, tf[0]);
    yield;
    K.tomM = tom(pcNear(key, 50), tf[1], tf[0]);
    yield;
    K.tomH = tom(pcNear(key, 57), tf[1] * 0.9, tf[0]);
    yield;
    K.congaL = conga(pcNear(key, 55), 0.16);
    yield;
    K.congaH = conga(pcNear(key, 62), 0.12);
    yield;
    K.cb = cowbell();
    yield;
    K.sh = shaker();
    yield;
    K.tb = tamb(0);
    yield;
    K.crash = crash(0);
    if (X.room)
      ['kick', 'snare', 'clap', 'tomL', 'tomM', 'tomH'].forEach(
        k => (K[k] = DSP.norm(DSP.gate(pad(K[k], N(0.6)), X.roomLen || 0.25, X.room), 0.9))
      );
    if (X.cg) K.clap = DSP.norm(DSP.gate(pad(K.clap, N(0.5)), X.cg, 0.55), 0.9);
    if (X.sat) for (const k in K) K[k] = DSP.norm(DSP.sat(K[k], X.sat), 0.9);
    if (X.bits) for (const k in K) K[k] = DSP.crush(K[k], X.bits, X.hold || 2);
  } else if (name === '808') {
    yield;
    K.kick = DSP.norm(
      DSP.sat(
        DSP.mix(
          [DSP.env(DSP.tone(N(1.4), kf * 2.2, kf, 0.012), t => Math.exp(-t / 0.135)), 1],
          [DSP.env(DSP.hp(DSP.noise(N(0.004)), 3000), t => 1 - t / 0.004), 0.3]
        ),
        1.25
      ),
      0.95
    );
    yield;
    K.snare = DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(0.25), 190, 182, 0.02), t => Math.exp(-t / 0.08)), 0.55],
        [DSP.env(DSP.tone(N(0.25), 335, 330, 0.02), t => Math.exp(-t / 0.05)), 0.4],
        [DSP.env(DSP.hp(DSP.bp(DSP.noise(N(0.3)), 6000, 0.6), 1500), t => Math.exp(-t / 0.11)), 0.75]
      ),
      0.9
    );
    yield;
    K.clap = clap(1050, 0.16);
    yield;
    K.rim = DSP.norm(
      DSP.env(
        DSP.bp(DSP.mix([DSP.tone(N(0.06), 1667, 1667, 1), 0.7], [DSP.tone(N(0.06), 455, 455, 1), 0.6]), 1700, 2),
        t => Math.exp(-t / 0.009)
      ),
      0.8
    );
    yield;
    K.ch = DSP.norm(
      DSP.env(DSP.hp(DSP.bp(DSP.metal(N(0.12), CYM808), 10000, 1), 7000), t => Math.exp(-t / 0.018)),
      0.6
    );
    yield;
    K.oh = DSP.norm(
      DSP.env(DSP.hp(DSP.bp(DSP.metal(N(0.7), CYM808), 10000, 1), 7000), t => Math.exp(-t / 0.17)),
      0.6
    );
    yield;
    K.tomL = tom(pcNear(key, 43), 0.22, 1.08);
    yield;
    K.tomM = tom(pcNear(key, 48), 0.2, 1.08);
    yield;
    K.tomH = tom(pcNear(key, 55), 0.17, 1.08);
    yield;
    K.congaL = conga(pcNear(key, 55), 0.16);
    yield;
    K.congaH = conga(pcNear(key, 62), 0.12);
    yield;
    K.cb = cowbell();
    yield;
    K.sh = shaker();
    yield;
    K.tb = tamb(0);
    yield;
    K.crash = crash(0);
  } else if (name === '909') {
    yield;
    const body = DSP.env(DSP.tone(N(0.8), kf * 5.5, kf * 1.05, 0.018), t => Math.exp(-t / 0.11));
    yield;
    K.kick = DSP.norm(
      DSP.sat(
        DSP.mix(
          [body, 1],
          [DSP.env(DSP.lp(DSP.noise(N(0.006)), 7000), t => 1 - t / 0.006), 0.35],
          [DSP.env(DSP.tone(N(0.01), 2200, 1200, 0.002, 'tri'), t => 1 - t / 0.01), 0.25]
        ),
        1.8
      ),
      0.95
    );
    yield;
    K.snare = DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(0.25), 260, 185, 0.02, 'tri'), t => Math.exp(-t / 0.06)), 0.6],
        [DSP.env(DSP.tone(N(0.25), 440, 330, 0.02, 'tri'), t => Math.exp(-t / 0.04)), 0.35],
        [DSP.env(DSP.hp(DSP.lp(DSP.noise(N(0.35)), 8000), 1200), t => Math.exp(-t / 0.15)), 0.8]
      ),
      0.9
    );
    yield;
    K.clap = clap(1250, 0.22);
    yield;
    K.rim = DSP.crush(
      DSP.norm(
        DSP.env(
          DSP.mix(
            [DSP.tone(N(0.05), 500, 500, 1), 0.5],
            [DSP.tone(N(0.05), 1700, 1700, 1), 0.6],
            [DSP.noise(N(0.05)), 0.15]
          ),
          t => Math.exp(-t / 0.007)
        ),
        0.8
      ),
      6,
      2
    );
    const cym = n =>
      DSP.hp(
        DSP.mix(
          [
            DSP.metal(
              N(n),
              CYM808.map(f => f * 1.7)
            ),
            0.7
          ],
          [DSP.noise(N(n)), 0.45]
        ),
        6500
      );
    yield;
    K.ch = DSP.crush(
      DSP.norm(
        DSP.env(cym(0.12), t => Math.exp(-t / 0.022)),
        0.6
      ),
      6,
      2
    );
    yield;
    K.oh = DSP.crush(
      DSP.norm(
        DSP.env(cym(0.8), t => Math.exp(-t / 0.2)),
        0.6
      ),
      6,
      2
    );
    yield;
    K.tomL = tom(pcNear(key, 45), 0.18, 1.6);
    yield;
    K.tomM = tom(pcNear(key, 50), 0.16, 1.6);
    yield;
    K.tomH = tom(pcNear(key, 57), 0.14, 1.6);
    yield;
    K.congaL = conga(pcNear(key, 55), 0.16);
    yield;
    K.congaH = conga(pcNear(key, 62), 0.12);
    yield;
    K.cb = cowbell();
    yield;
    K.sh = shaker();
    yield;
    K.tb = tamb(6);
    yield;
    K.crash = crash(6);
  } else {
    /* 707 + 727 */
    yield;
    const kick = DSP.norm(
      DSP.sat(
        DSP.mix(
          [DSP.env(DSP.tone(N(0.7), kf * 3.2, kf * 1.08, 0.015), t => Math.exp(-t / 0.16)), 1],
          [DSP.env(DSP.lp(DSP.noise(N(0.01)), 6000), t => 1 - t / 0.01), 0.35]
        ),
        1.3
      ),
      0.9
    );
    yield;
    K.kick = DSP.norm(kick, 0.95);
    yield;
    const sn = DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(0.3), 230, 190, 0.015), t => Math.exp(-t / 0.05)), 0.5],
        [DSP.env(DSP.hp(DSP.noise(N(0.3)), 1500), t => Math.exp(-t / 0.08)), 0.7]
      ),
      0.9
    );
    yield;
    K.snare = DSP.crush(DSP.norm(sn, 0.9), 10, 1);
    yield;
    K.clap = DSP.crush(clap(1150, 0.14), 8, 2);
    yield;
    K.rim = DSP.crush(
      DSP.norm(
        DSP.env(
          DSP.bp(DSP.mix([DSP.tone(N(0.05), 1600, 1600, 1), 0.6], [DSP.tone(N(0.05), 480, 480, 1), 0.5]), 1500, 2),
          t => Math.exp(-t / 0.008)
        ),
        0.8
      ),
      8,
      2
    );
    const cym = n =>
      DSP.hp(
        DSP.mix(
          [
            DSP.metal(
              N(n),
              CYM808.map(f => f * 1.45)
            ),
            0.6
          ],
          [DSP.noise(N(n)), 0.5]
        ),
        6000
      );
    yield;
    K.ch = DSP.crush(
      DSP.norm(
        DSP.env(cym(0.12), t => Math.exp(-t / 0.02)),
        0.55
      ),
      8,
      2
    );
    yield;
    K.oh = DSP.crush(
      DSP.norm(
        DSP.env(cym(0.6), t => Math.exp(-t / 0.14)),
        0.55
      ),
      8,
      2
    );
    yield;
    K.tomL = DSP.crush(tom(pcNear(key, 45), 0.2, 1.25), 8, 2);
    yield;
    K.tomM = DSP.crush(tom(pcNear(key, 50), 0.18, 1.25), 8, 2);
    yield;
    K.tomH = DSP.crush(tom(pcNear(key, 57), 0.16, 1.25), 8, 2);
    yield;
    K.congaL = DSP.crush(conga(pcNear(key, 57), 0.15), 8, 2);
    yield;
    K.congaH = DSP.crush(conga(pcNear(key, 64), 0.11), 8, 2);
    yield;
    K.cb = DSP.crush(cowbell(), 8, 2);
    yield;
    K.sh = DSP.crush(shaker(), 8, 2);
    yield;
    K.tb = tamb(8);
    yield;
    K.crash = crash(8);
  }
  /* every kit also gets: pedal hat (foot 'chick'), half-open hat, a ride, and a reversed snare */
  if (X && X.pl) {
    yield;
    plaitsKit(K, X.pl, sr, kf);
  }
  yield;
  yield* drumUp(K, name, sr, X);
  {
    const cut = (a, dec, len) => {
      const n = Math.min(a.length, N(len)),
        o = new Float32Array(n);
      for (let i = 0; i < n; i++) o[i] = a[i] * Math.exp(-i / sr / dec);
      return o;
    };
    yield;
    K.ph = DSP.norm(DSP.lp(cut(K.ch, 0.009, 0.06), 5500), 0.45);
    yield;
    K.ho = DSP.norm(cut(K.oh, 0.075, 0.35), 0.6);
    const rf = X && X.h ? X.h[0] : 1.5;
    yield;
    K.rd = DSP.norm(
      DSP.mix(
        [
          DSP.env(
            DSP.hp(
              DSP.metal(
                N(1.4),
                CYM808.map(f => f * rf * 0.62)
              ),
              2500
            ),
            t => Math.exp(-t / 0.55)
          ),
          0.55
        ],
        [DSP.env(DSP.bp(DSP.metal(N(0.6), [2350, 3520]), 3000, 1.5), t => Math.exp(-t / 0.18)), 0.35],
        [DSP.env(DSP.hp(DSP.noise(N(1.2)), 7000), t => Math.exp(-t / 0.3)), 0.25]
      ),
      0.5
    );
    yield;
    const sn = K.snare,
      rl = Math.min(sn.length, N(0.45)),
      rv = new Float32Array(rl);
    for (let i = 0; i < rl; i++) rv[i] = sn[rl - 1 - i] * Math.min(1, i / (rl * 0.15));
    yield;
    K.rs = DSP.norm(DSP.hp(rv, 600), 0.7);
  }
  {
    const bl = DBAL[name];
    if (bl)
      for (const k in bl)
        if (K[k]) {
          const f = bl[k],
            o = new Float32Array(K[k].length);
          for (let i = 0; i < o.length; i++) o[i] = K[k][i] * f;
          K[k] = o;
        }
  }
  /* v1.335 Wim: the long kick decay muddied the bassline. Every kit's kick tail fades out after 160 ms (time constant 50 ms) */
  if (K.kick) {
    const o = Float32Array.from(K.kick),
      t0 = Math.round(0.16 * sr),
      tc = 0.05 * sr;
    for (let i = t0; i < o.length; i++) o[i] *= Math.exp(-(i - t0) / tc);
    yield;
    K.kick = o.subarray(0, Math.min(o.length, t0 + Math.round(6 * tc)));
  }
  const B = {};
  for (const k in K) {
    yield;
    B[k] = kitBuffer(K[k]);
  }
  return B;
}
/* drum balance: every kit measured through the real chain (v0.134) and corrected to one mix, relative to the kick:
   snare -4 dB, clap -5, closed hat -13, pedal -17, half-open -10, open -9, ride -12, rim -12, toms -6, crash -12, reverse snare -11.
   The kick itself is levelled across kits so switching kits does not jump in volume. */
const DBAL = {
  606: {
    kick: 0.924,
    snare: 1.222,
    clap: 1.511,
    ch: 1.146,
    ph: 1.057,
    ho: 1.172,
    oh: 1.151,
    rd: 0.734,
    rim: 0.833,
    tomL: 0.547,
    tomM: 0.547,
    tomH: 0.547,
    crash: 1.245,
    rs: 0.785
  },
  707: {
    kick: 0.916,
    snare: 1.328,
    clap: 1.897,
    ch: 0.616,
    ph: 0.857,
    ho: 0.937,
    oh: 0.938,
    rd: 0.805,
    rim: 0.991,
    tomL: 0.673,
    tomM: 0.673,
    tomH: 0.673,
    crash: 1.125,
    rs: 0.898
  },
  808: {
    kick: 1.143,
    snare: 1.783,
    clap: 2.312,
    ch: 2.109,
    ph: 1.71,
    ho: 1.905,
    oh: 2.163,
    rd: 1.189,
    rim: 1.387,
    tomL: 1.023,
    tomM: 1.023,
    tomH: 1.023,
    crash: 1.787,
    rs: 1.521
  },
  909: {
    kick: 1.045,
    snare: 2.163,
    clap: 2.449,
    ch: 1.253,
    ph: 1.0,
    ho: 1.286,
    oh: 1.545,
    rd: 1.254,
    rim: 1.675,
    tomL: 0.818,
    tomM: 0.818,
    tomH: 0.818,
    crash: 2.033,
    rs: 1.479
  },
  CR78: {
    kick: 0.713,
    snare: 0.935,
    clap: 1.234,
    ch: 0.895,
    ph: 0.78,
    ho: 0.776,
    oh: 0.682,
    rd: 0.632,
    rim: 0.629,
    tomL: 0.492,
    tomM: 0.492,
    tomH: 0.492,
    crash: 0.977,
    rs: 0.644
  },
  LINN: {
    kick: 0.853,
    snare: 1.309,
    clap: 1.758,
    ch: 0.662,
    ph: 0.811,
    ho: 0.693,
    oh: 0.895,
    rd: 0.76,
    rim: 1.059,
    tomL: 0.662,
    tomM: 0.662,
    tomH: 0.662,
    crash: 1.137,
    rs: 1.002
  },
  DMX: {
    kick: 1.074,
    snare: 1.23,
    clap: 2.455,
    ch: 0.932,
    ph: 1.021,
    ho: 1.017,
    oh: 1.037,
    rd: 1.169,
    rim: 1.592,
    tomL: 0.855,
    tomM: 0.855,
    tomH: 0.855,
    crash: 1.803,
    rs: 1.153
  },
  LIVE: {
    kick: 0.918,
    snare: 0.881,
    clap: 1.06,
    ch: 0.526,
    ph: 0.65,
    ho: 0.724,
    oh: 0.703,
    rd: 0.592,
    rim: 0.766,
    tomL: 0.57,
    tomM: 0.57,
    tomH: 0.57,
    crash: 0.998,
    rs: 0.704
  },
  ROOM: {
    kick: 1.186,
    snare: 1.052,
    clap: 1.167,
    ch: 0.731,
    ph: 0.762,
    ho: 0.857,
    oh: 0.771,
    rd: 0.65,
    rim: 0.82,
    tomL: 0.611,
    tomM: 0.611,
    tomH: 0.611,
    crash: 1.367,
    rs: 0.921
  },
  SP12: {
    kick: 1.054,
    snare: 1.446,
    clap: 2.229,
    ch: 0.908,
    ph: 1.076,
    ho: 1.136,
    oh: 1.016,
    rd: 1.316,
    rim: 1.374,
    tomL: 0.877,
    tomM: 0.877,
    tomH: 0.877,
    crash: 1.75,
    rs: 1.306
  },
  NUDISCO: {
    kick: 1.052,
    snare: 1.714,
    clap: 2.536,
    ch: 1.371,
    ph: 1.574,
    ho: 1.186,
    oh: 1.618,
    rd: 1.257,
    rim: 1.559,
    tomL: 0.942,
    tomM: 0.942,
    tomH: 0.942,
    crash: 1.648,
    rs: 1.33
  },
  FRENCH: {
    kick: 1.169,
    snare: 1.336,
    clap: 2.223,
    ch: 0.6,
    ph: 1.282,
    ho: 1.236,
    oh: 0.762,
    rd: 1.397,
    rim: 1.219,
    tomL: 0.867,
    tomM: 0.867,
    tomH: 0.867,
    crash: 1.563,
    rs: 1.707
  },
  LOFI: {
    kick: 1.089,
    snare: 1.458,
    clap: 1.91,
    ch: 0.755,
    ph: 0.942,
    ho: 1.047,
    oh: 1.023,
    rd: 0.998,
    rim: 1.286,
    tomL: 0.859,
    tomM: 0.859,
    tomH: 0.859,
    crash: 1.734,
    rs: 1.315
  },
  MINIMAL: {
    kick: 0.918,
    snare: 1.596,
    clap: 1.968,
    ch: 1.31,
    ph: 1.074,
    ho: 1.465,
    oh: 1.298,
    rd: 0.851,
    rim: 1.069,
    tomL: 0.792,
    tomM: 0.792,
    tomH: 0.792,
    crash: 1.85,
    rs: 1.104
  }
};
const KITS = {};
DBAL.P808 = { snare: 1.7, oh: 1.25, ch: 0.8 };
DBAL.PDISCO = { snare: 1.3, oh: 1.25, ch: 0.8 };
/* v1.769: kit and perc renders run on their own random stream, seeded by the kit
   id. They used to draw from Math.random, so the same kit rendered differently
   every time — and any render that happened while a seeded deal (REVIEW / TODAY /
   RENDER 50) had swapped its own stream in ate that stream and bent the deal.
   Wim heard the visible end of this class of bug as the DUB HOLD line "sometimes"
   losing its growl between visits. Renders are now byte-identical in every
   session (proven in the dub_growl test), and a deal's own stream is never eaten
   by a render. */
function rngFor(id) {
  let s = 2166136261;
  for (let i = 0; i < id.length; i++) s = Math.imul(s ^ id.charCodeAt(i), 16777619);
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function renderRng(id, fn) {
  const keep = Math.random;
  Math.random = rngFor(id);
  try {
    return fn();
  } finally {
    Math.random = keep;
  }
}
/* kits being built right now: each keeps its own random stream and key between steps */
const KIT_JOBS = {};
function kitJob(n, key, kind = 'd') {
  const id = n + '|' + key,
    jid = kind + id;
  if (!KIT_JOBS[jid] || KIT_JOBS[jid].ctx !== ctx)
    KIT_JOBS[jid] = { jid, id, n, key, kind, ctx, ms: 0, rnd: rngFor(id), gen: null };
  return KIT_JOBS[jid];
}
/* v1.806 SLOW PHONE: the first drum kit of a visit is timed (only the work, not the gaps between steps). Over 400 ms (a fast computer
   takes about 150) this phone gets the SAFE sound buffer from the next start: fewer stutters, a touch more delay. Counting cores missed
   old 8-core phones. SETTINGS FAST or SAFE still wins */
const KIT_SLOW_MS = 400;
let kitTimed = false;
function kitTime(ms) {
  if (kitTimed || OFFCTX || document.hidden) return;
  kitTimed = true;
  try {
    if (ms > KIT_SLOW_MS) localStorage.setItem('dd_latslow', '1');
    else localStorage.removeItem('dd_latslow');
  } catch (e) {
    quiet(e);
  }
}
/* one step; the finished kit after the last one, else null */
function kitStep(J) {
  const keep = Math.random,
    k0 = S.key,
    t = performance.now();
  S.key = J.key;
  Math.random = J.rnd;
  let done = false;
  try {
    if (!J.gen) J.gen = J.kind === 'p' ? percSteps(J.n) : renderKitSteps(J.n);
    const r = J.gen.next();
    J.ms += performance.now() - t;
    done = r.done;
    if (!done) return null;
    if (J.kind === 'p') return (PKITS[J.id] = r.value);
    kitTime(J.ms);
    /* v1.207 keep up to 12 kits (was: one per kit name), so going back to a kit or a key is instant */
    const ks = Object.keys(KITS);
    if (ks.length >= 12) delete KITS[ks[0]];
    return (KITS[J.id] = r.value);
  } catch (e) {
    done = true;
    throw e;
  } finally {
    Math.random = keep;
    S.key = k0;
    if (done) delete KIT_JOBS[J.jid];
  }
}
function kitNow(n, kind) {
  const J = kitJob(n, S.key, kind);
  let K = null;
  while (!K) K = kitStep(J);
  return K;
}
function kitBy(n) {
  return KITS[n + '|' + S.key] || kitNow(n);
}
/* v1.806 start building a kit in the background, unless it is there or on its way */
const kitRunning = {};
function kitSoon(n = kitName()) {
  const key = S.key,
    id = n + '|' + key;
  if (!ctx || KITS[id] || kitRunning[id]) return;
  kitRunning[id] = true;
  setTimeout(() => kitSlices(n, key, () => delete kitRunning[id]), 0);
}
let kitLast = null;
function kit() {
  const n = kitName(),
    id = n + '|' + S.key;
  if (!KITS[id]) {
    /* v1.806 a new kit picked while the band plays: the old one plays on for the fraction of a second the new one takes, no freeze */
    if (S.playing && !OFFCTX && kitLast && kitLast.ctx === ctx) {
      kitSoon(n);
      return kitLast.K;
    }
    kitNow(n);
  }
  kitLast = { K: KITS[id], ctx };
  return KITS[id];
}
/* v1.207 KIT WARM-UP: a drum kit or percussion set is built (50-150 ms) the first time it plays, right in the middle of the beat.
   Now the kits on the cards you are dealt, and the ones in your groove, are built ahead, one at a time, when the phone is idle */
const KIT_Q = [];
let kitQBusy = false;
function kitWarm(kind, n, key) {
  if (!n || !ctx) return;
  key = key == null ? S.key : key;
  const id = n + '|' + key;
  if ((kind === 'd' ? KITS : PKITS)[id] || KIT_Q.some(q => q[0] === kind && q[1] === n && q[2] === key)) return;
  KIT_Q.push([kind, n, key]);
  kitPump();
}
/* run a kit's steps for a few ms, then let the screen have a turn; done() when the kit is there */
function kitSlices(n, key, done, budget = 6, kind = 'd') {
  const J = kitJob(n, key, kind),
    store = kind === 'p' ? PKITS : KITS,
    run = () => {
      try {
        if (!store[J.id] && J.ctx === ctx && KIT_JOBS[J.jid] === J) {
          const t = performance.now();
          let K = null;
          do K = kitStep(J);
          while (!K && performance.now() - t < budget);
          if (!K) return void setTimeout(run, 4);
        }
      } catch (e) {
        quiet(e);
      }
      done();
    };
  run();
}
function kitPump() {
  if (kitQBusy || !KIT_Q.length || !ctx) return;
  kitQBusy = true;
  const next = () => {
    kitQBusy = false;
    kitPump();
  };
  heavyRun(() => {
    const [k, n, key] = KIT_Q.shift();
    if (!ctx) return next();
    /* built for that key (a song's KEY UP needs the kit two semitones up ready before the drop) */
    kitSlices(n, key, next, 6, k);
  });
}
const kitWarmGroove = () => {
  try {
    kitWarm('d', kitName());
    kitWarm('p', percKind());
    idleRun(() => {
      if (ctx && (!TAMBS || TAMBS._ctx !== ctx)) {
        TAMBS = renderTambs();
        TAMBS._ctx = ctx;
      }
    });
    /* v1.216 in a song, the key-up kits too (the stutter on some drops was the kit being built for the new key right there) */
    if (S.mode === 'track') {
      kitWarm('d', kitName(), (S.key + 2) % 12);
      kitWarm('p', percKind(), (S.key + 2) % 12);
    }
  } catch (e) {
    quiet(e);
  }
};
/* play a drum hit: name, time, velocity, pan (-1..1), bus, room send */
const KITGAIN = {
  707: 1.3,
  808: 1.15,
  909: 1,
  606: 1.1,
  CR78: 1.2,
  LINN: 1,
  DMX: 0.95,
  LIVE: 1.05,
  ROOM: 1,
  SP12: 0.95,
  NUDISCO: 0.95,
  FRENCH: 0.85,
  LOFI: 1,
  MINIMAL: 1.1,
  P808: 1,
  PDISCO: 1
};
/* round robin: no two hits are identical, like a real machine's analog circuits (tiny pitch and level drift) */
let rr = 0;
const RR = [
  [1, 1],
  [1.008, 0.96],
  [0.994, 1.02],
  [1.004, 0.97],
  [0.997, 1.01]
];
/* v1.014 TUNED KICK: every kit's kick had a fixed pitch between A and B, whatever the key. Now the kick is retuned to the key's root, or its fifth
   when that is closer, by 3 semitones at most (more would change its length and punch). The acoustic kits (LIVE, ROOM) have no clear pitch and stay as they are */
const KICK_UNTUNED = {}; /* v1.106 LIVE and ROOM measured a clear pitch (46-53 Hz) and sat 2-3 semitones off the key: tuned too now */
function kickHz(b) {
  if (b._hz !== undefined) return b._hz;
  const d = b.getChannelData(0),
    sr = b.sampleRate,
    a = Math.floor(sr * 0.06),
    z = Math.min(d.length, Math.floor(sr * 0.22)),
    zc = [];
  /* v1.106 the kick's own low end only: a 4-pole low-pass at ~110 Hz first, so clicks, noise and overtones (LO-FI HOUSE measured its 2nd harmonic) are not counted */
  const k = 1 - Math.exp((-2 * Math.PI * 110) / sr),
    y = new Float32Array(z);
  let p1 = 0,
    p2 = 0,
    p3 = 0,
    p4 = 0;
  for (let i = 0; i < z; i++) {
    p1 += k * (d[i] - p1);
    p2 += k * (p1 - p2);
    p3 += k * (p2 - p3);
    p4 += k * (p3 - p4);
    y[i] = p4;
  }
  for (let i = a + 1; i < z; i++) if (y[i - 1] < 0 && y[i] >= 0) zc.push(i);
  const f = zc.length > 2 ? (sr * (zc.length - 1)) / (zc[zc.length - 1] - zc[0]) : 0;
  b._hz = f > 30 && f < 120 ? f : 0;
  return b._hz;
}
function kickRate(b) {
  const kt = Math.pow(2, Math.round((kn('drums', 'ktune', 0.5) - 0.5) * 8) / 12); /* v1.132 KICK PITCH */
  if (KICK_UNTUNED[kitName()] || S.kickTune === false) return kt;
  const f = kickHz(b);
  if (!f) return kt;
  const m = 69 + 12 * Math.log2(f / 440),
    root = ((S.key % 12) + 12) % 12;
  let best = 0,
    bc = 1e9;
  [
    [root, 0],
    [(root + 7) % 12, 0.6]
  ].forEach(([pc, pen]) => {
    let d = (((pc - m) % 12) + 12) % 12;
    if (d > 6) d -= 12;
    if (Math.abs(d) <= 3.1 && Math.abs(d) + pen < bc && f * Math.pow(2, d / 12) >= 42) {
      bc = Math.abs(d) + pen;
      best = d;
    }
  });
  return Math.pow(2, best / 12) * kt;
}
/* KIT SOUND: every kit drum has its own TONE, SNAP and DECAY (knobs tone_/snap_/dec_<id> on the drums part, centre 0.5 = the kit
   as made). At centre every path below is a no-op, so a groove that never opened KIT SOUND sounds exactly as before. The kick is
   never retuned here: kickRate() keeps it on the key, so its DECAY past centre only lets it ring a touch longer (the snare trick,
   v1.410, kept small so the pitch barely moves). */
const KS_HIT = { kick: 'kick', snare: 'sn', clap: 'clap', rd: 'ride' };
const ksVal = (id, kind) => {
  try {
    return kn('drums', kind + '_' + id, 0.5);
  } catch (e) {
    quiet(e);
    return 0.5;
  }
};
const ksDecF = v => (v <= 0.5 ? 0.5 + v : 1 + (v - 0.5) * 1.2); /* multiplies the snare/clap tail cuts; exactly 1 at centre */
function ksToneNode(g, id) {
  const v = ksVal(id, 'tone');
  if (v === 0.5) return g;
  const f = ctx.createBiquadFilter();
  if (v < 0.5) {
    f.type = 'lowpass';
    f.frequency.value = 2500 * Math.pow(5.6, v * 2);
    f.Q.value = 0.4;
  } else {
    f.type = 'highshelf';
    f.frequency.value = 3200;
    f.gain.value = (v - 0.5) * 14;
  }
  g.connect(f);
  return f;
}
function ksDecay(g, s, b, t, id, strong) {
  const v = ksVal(id, 'dec');
  if (v === 0.5) return;
  if (v < 0.5) {
    const f = 0.3 + 1.4 * v,
      dur = b.duration / Math.abs(s.playbackRate.value);
    g.gain.setTargetAtTime(0, t + dur * f * 0.35, Math.max(0.004, dur * f * 0.15));
  } else if (strong) s.playbackRate.value /= 1 + (v - 0.5) * 0.2;
  else s.playbackRate.value /= 1 + (v - 0.5) * 0.8;
}
function ksSnap(g, t, vel, id) {
  const v = ksVal(id, 'snap');
  if (v === 0.5 || !M.noise) return;
  if (v < 0.5) {
    const gv = g.gain.value;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gv), t + (0.5 - v) * 0.07);
  } else {
    const cs = ctx.createBufferSource();
    cs.buffer = M.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = id === 'kick' ? 3800 : 5200;
    bp.Q.value = 1.1;
    const cg = G(vel * (v - 0.5) * 1.1);
    cs.connect(bp).connect(cg).connect(M.drums);
    cs.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
    cs.stop(t + 0.03);
  }
}
function ksChain(g, s, b, t, id) {
  ksDecay(g, s, b, t, id, false);
  return ksToneNode(g, id);
}
function hit(name, t, vel, pan, bus, room) {
  if (MREC && !hit.inner && GM_DRUM[name]) MT(PERC_GM.has(name) ? 'perc' : 'drums', t, GM_DRUM[name], 0.1, vel);
  if (NOTE_ONLY) return;
  /* v1.414 Wim: stutter in song mode on block changes. A block that changes the kit (pack kits per block, MORPH, a key change) built the new kit
     right then, in the middle of playback (100-170 ms each, several at once). While playing, a kit that is not ready yet is now built in the
     background (kitWarm) and the kit that was playing carries on for those few notes */
  const isP = PERC_V.has(name),
    ready = (kind, n) => (kind === 'p' ? PKITS : KITS)[n + '|' + S.key],
    live = S.playing && !OFFCTX,
    dK = () => {
      const n = kitName();
      if (live && !ready('d', n) && hit.lastD) {
        kitWarm('d', n);
        return hit.lastD;
      }
      return (hit.lastD = kit());
    },
    pK = () => {
      const n = percKind();
      if (live && !ready('p', n) && hit.lastP) {
        kitWarm('p', n);
        return hit.lastP;
      }
      return (hit.lastP = percKit());
    },
    b = (isP && pK()[name]) || dK()[name];
  if (!b || vel <= 0) return;
  const mk = morphKit(isP ? 'perc' : 'drums');
  const mkReady = mk && (isP ? ready('p', mk.snd) : ready('d', mk.snd));
  if (mk && !mkReady && live) kitWarm(isP ? 'p' : 'd', mk.snd);
  if (mk && !hit.inner && (mkReady || !live)) {
    const b2 = (isP && percKitBy(mk.snd)[name]) || kitBy(isP ? kitName() : mk.snd)[name];
    if (b2) {
      hit.inner = 1;
      const keep = KITS;
      try {
        const s2 = ctx.createBufferSource();
        s2.buffer = b2;
        const g2 = G(vel * mk.m * (KITGAIN[mk.snd] || 1));
        s2.connect(g2).connect(bus || M.drums);
        s2.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
      } finally {
        hit.inner = 0;
      }
    }
    vel *= 1 - mk.m;
  }
  const s = ctx.createBufferSource();
  s.buffer = b;
  const q = RR[rr++ % 5];
  /* v1.136 PERC knobs: PITCH (the whole percussion kit up to 4 semitones down or up) and WIDTH (tight to wide) */
  if (isP) pan = (pan || 0) * kn('perc', 'width', 0.5) * 2;
  if (name !== 'kick') s.playbackRate.value = q[0] * (isP ? Math.pow(2, Math.round((kn('perc', 'ptune', 0.5) - 0.5) * 8) / 12) : 1);
  else s.playbackRate.value = kickRate(b);
  const g = G(vel * q[1] * (KITGAIN[kitName()] || 1));
  s.connect(g);
  /* v1.410 Wim: the SNARE knob also sets the snare's length. Below half-way the tail is cut shorter (down to 40%),
     above it the snare rings a little longer (played up to 9% slower) and sends more to the plate (in snare()) */
  if (name === 'clap' && !isP && typeof kn === 'function') {
    /* v1.414 CLAP knob: tone (played up to 3 semitones lower or higher) and length (the tail cut to 35%, or rung out with more plate in clap()) */
    const v = kn('drums', 'clap', 0.5);
    s.playbackRate.value *= Math.pow(2, ((v - 0.5) * 6) / 12);
    const dur = b.duration / s.playbackRate.value,
      /* v1.457 Wim: claps sometimes too long. Every clap is now cut to 55% of its sample (the knob still shortens it, or lets it ring longer) */
      f = (v < 0.48 ? 0.35 + 0.65 * (v / 0.48) : 1 + (v - 0.48) * 0.8) * 0.55 * ksDecF(ksVal('clap', 'dec'));
    if (f < 0.98) g.gain.setTargetAtTime(0, t + dur * f * 0.3, dur * f * 0.12);
  }
  if (name === 'snare' && !isP && typeof kn === 'function') {
    /* v1.448 Wim: the snares rang too long. Every snare is now cut to 60% of its sample (the knob still shortens it further, or lets it ring) */
    const v = kn('drums', 'sn', 1),
      f = (v < 1 ? 0.4 + 0.6 * v : 1 + (v - 1) * 0.6) * 0.6 * ksDecF(ksVal('sn', 'dec')),
      dur = b.duration / s.playbackRate.value;
    if (f < 0.98) g.gain.setTargetAtTime(0, t + dur * f * 0.35, dur * f * 0.15);
    if (v > 1) s.playbackRate.value /= 1 + (v - 1) * 0.15;
  }
  /* KIT SOUND on the way out: DECAY for the kick and ride (snare and clap fold theirs into their tail cuts above),
     SNAP for kick and snare, TONE as a filter the hit plays through. All no-ops at centre. */
  let ksNode = null;
  const ksId = !isP && typeof kn === 'function' ? KS_HIT[name] : null;
  if (ksId) {
    if (name === 'kick') ksDecay(g, s, b, t, 'kick', true);
    if (name === 'rd') ksDecay(g, s, b, t, 'ride', false);
    if (name === 'kick' || name === 'snare') ksSnap(g, t, vel, ksId);
    const tn = ksToneNode(g, ksId);
    if (tn !== g) ksNode = tn;
  }
  const B = bus || M.drums;
  let out = ksNode || g;
  if (pan && ctx.createStereoPanner) {
    if (M.panCtx !== ctx) {
      M.panC = new Map();
      M.panCtx = ctx;
    }
    const key = pan.toFixed(2) + (room ? 'r' : ''),
      PC = M.panC;
    let pm = PC.get(B);
    if (!pm) {
      pm = new Map();
      PC.set(B, pm);
    }
    let p = pm.get(key);
    if (!p) {
      p = ctx.createStereoPanner();
      p.pan.value = pan;
      p.connect(B);
      if (room) p.connect(M.roomSend);
      pm.set(key, p);
    }
    (ksNode || g).connect(p);
    s.onended = () => {
      try {
        g.disconnect();
      } catch (e) {
        quiet(e);
      }
    };
    s.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
    return;
  }
  out.connect(B);
  if (room) out.connect(M.roomSend);
  s.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
}
/* wrappers used across the app */
/* g: the KICK knob (the pump still follows the kick as written) */ function kick(t, vel, g) {
  hit('kick', t, vel * (g == null ? 1 : g), 0, M.kickHP);
  if (vel > 0.7) pumpAt(t);
}
function hat(t, open, vel) {
  MT('drums', t, open ? 46 : 42, 0.1, vel);
  if (NOTE_ONLY) return;
  if (M.oh) {
    try {
      M.oh.gain.setTargetAtTime(0, t, 0.006);
    } catch (e) {
      quiet(e);
    }
    M.oh = null;
  }
  const mk = morphKit('drums');
  if (mk) {
    const s2 = ctx.createBufferSource();
    s2.buffer = kitBy(mk.snd)[open ? 'oh' : 'ch'];
    const g2 = G(vel * 0.8 * mk.m);
    s2.connect(g2).connect(M.hatIn || M.hatBus);
    s2.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
    vel *= 1 - mk.m;
  }
  const b = kit()[open ? 'oh' : 'ch'];
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.playbackRate.value = RR[rr++ % 5][0];
  const g = G(vel * 0.8 * (open ? 0.84 : 1) * (KITGAIN[kitName()] || 1));
  s.connect(g);
  ksChain(g, s, b, t, open ? 'ohat' : 'hat').connect(open && M.ohIn ? M.ohIn : M.hatIn || M.hatBus);
  s.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
  if (open) M.oh = g;
}
/* pedal hat, half-open hat (it chokes and is choked like the open one), ride, and a reversed snare that swells INTO time t */
function hatX(t, kind, vel) {
  MT('drums', t, kind === 'ph' ? 44 : 46, 0.1, vel);
  if (NOTE_ONLY) return;
  if (M.oh) {
    try {
      M.oh.gain.setTargetAtTime(0, t, 0.006);
    } catch (e) {
      quiet(e);
    }
    M.oh = null;
  }
  const b = kit()[kind];
  if (!b) return;
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.playbackRate.value = RR[rr++ % 5][0];
  const g = G(vel * 0.8 * (kind === 'ho' ? 0.84 : 1) * (KITGAIN[kitName()] || 1));
  s.connect(g);
  ksChain(g, s, b, t, kind === 'ho' ? 'ohat' : 'hat').connect(M.hatIn || M.hatBus);
  s.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
  if (kind === 'ho') M.oh = g;
}
function ride(t, vel) {
  hit('rd', t, vel * 0.39, 0.28, M.hatIn || M.hatBus);
}
/* v1.133 REVERSED CRASH: the kit's own crash played backwards, swelling into the downbeat at tEnd (a real cymbal, not noise) */
const _revBuf = new WeakMap();
function revCrash(tEnd, vel) {
  const b0 = kit().crash;
  if (!b0) return;
  let b = _revBuf.get(b0);
  if (!b) {
    b = ctx.createBuffer(b0.numberOfChannels, b0.length, b0.sampleRate);
    for (let c = 0; c < b0.numberOfChannels; c++) b.getChannelData(c).set(b0.getChannelData(c).slice().reverse());
    _revBuf.set(b0, b);
  }
  const s = ctx.createBufferSource();
  s.buffer = b;
  const g = G(vel * 0.3 * (KITGAIN[kitName()] || 1)),
    st = tEnd - b.duration,
    now = ctx.currentTime;
  s.connect(g).connect(M.drums);
  if (M.plate) g.connect(G(0.4)).connect(M.plate);
  if (st >= now) s.start(st);
  else s.start(now, Math.min(b.duration - 0.01, now - st));
}
function revSnare(t, vel) {
  const b = kit().rs;
  if (!b) return;
  const s = ctx.createBufferSource();
  s.buffer = b;
  const g = G(vel * 0.4 * (KITGAIN[kitName()] || 1)),
    st = t - b.duration,
    now = ctx.currentTime;
  s.connect(g).connect(M.drums);
  g.connect(M.roomSend);
  if (st >= now) s.start(st);
  else s.start(now, Math.min(b.duration - 0.01, now - st));
}
/* v1.1 by ear: some kits had the snare and clap too upfront and too wide. Measured against each kit's own kick: the hot ones come down so the snare sits about 9.5 dB and the clap about 9 dB under the kick;
   the clap's second layer sits closer to the middle (pan 0.3 -> 0.15) and both send a third less to the long plate reverb */
const KIT_BACK = {
  606: [-1, -2.2],
  808: [-1, -2.2],
  909: [-2.1, -3.2],
  LINN: [-1.8, -1.9],
  LIVE: [-1.8, 0],
  NUDISCO: [-2.1, 0],
  LOFI: [-1.2, 0],
  PDISCO: [-0.9, 0],
  707: [0, -0.5],
  FRENCH: [0, -0.6],
  DMX: [0, -3] /* by ear: the DMX clap sounded good but too upfront */
};
const kitBack = i => {
  let id = '';
  try {
    id = sndId('drums');
  } catch (e) {
    quiet(e);
  }
  const k = KIT_BACK[id];
  return k ? Math.pow(10, k[i] / 20) : 1;
};
/* v1.448 Wim: the snare was too present: -2.5 dB (0.64 -> 0.48), and the clap leads where both play (see PLAY.drums) */
function snare(t, vel) {
  vel *= kitBack(0);
  hit('snare', t, vel * 0.48, 0, M.drums, true);
  if (M.snSend && vel > 0.3) {
    hit.inner = 1;
    try {
      hit('snare', t, vel * 0.48 * 0.33 * Math.max(0.6, kn('drums', 'sn', 1)), 0, M.snSend);
    } finally {
      hit.inner = 0;
    }
  }
}
/* v0.178 genre doc: a doubled clap a hair after the beat (flam), a little to one side, and the backbeat gets its own big reverb against the dry kick */
function clap(t, vel, pan) {
  vel *= kitBack(1);
  hit('clap', t, vel * 0.6, pan || 0, M.drums, true);
  hit.inner = 1;
  try {
    /* v1.436 Wim: claps sometimes too wide. The second clap only on an accented one (about 1 in 4), 12 ms later, 3 dB softer, nearly centred */
    if (vel > 0.85 && Math.random() < 0.3)
      hit('clap', t + 0.012, vel * 0.6 * 0.39, (pan || 0) + (Math.random() < 0.5 ? 0.05 : -0.05), M.drums, true);
    if (M.snSend) hit('clap', t, vel * 0.6 * 0.33 * 0.7 * (0.4 + 1.4 * kn('drums', 'clap', 0.5)), 0, M.snSend); /* v1.457 less plate tail (-3 dB) */ /* v1.414 CLAP: more plate when long */
  } finally {
    hit.inner = 0;
  }
}
/* TODAY A/B only (48b-tonight.js, reset by tnResetAB): true = the cabasa kit's
   shaker renders with the pre-v1.769 bands (all high dust, no body). */
let CB_BODY_OLD = false;
function cowbell(t, vel) {
  /* v1.759 EXTRACT-ALL lane 3: in the records the cabasa IS the shaker — the continuous
     subdivision voice in most worlds, filed under other_perc, not a bell accent. Dasco's
     cb lane fell through to the drum kit's cowbell voice even when the perc sound was the
     cabasa, so a cabasa card's bell hits rang as cowbell. Under the cabasa sound they now
     play the kit's own shaker voice; every other perc sound keeps the cowbell.
     v1.769: Wim's first TODAY listen heard no difference (1 star) — the routing was
     already right, but the cabasa kit's shaker was all high dust (nothing under 5 kHz),
     so in a groove it read as the same faint tick either way. The voice itself got
     body in renderPerc (45-sounds.js); the old cowbell split is gone. */
  if (typeof percKind === 'function' && percKind() === 'cabasa') {
    shaker(t, vel, 0.5);
    return;
  }
  hit('cb', t, vel * 0.45, 0.5, M.perc);
}
function shaker(t, vel, pan) {
  hit('sh', t, vel * 0.5, pan == null ? -0.3 : pan, M.shk);
}
function tamb(t, vel) {
  hit('tb', t, vel * 0.4, -0.5, M.perc);
}
function bongo(t, hi, vel) {
  hit(hi ? 'congaH' : 'congaL', t, vel * 0.7, hi ? -0.85 : 0.85, M.perc);
}
function tomHit(t, which, vel) {
  hit(which, t, vel * 0.75, which === 'tomH' ? -0.35 : which === 'tomL' ? 0.35 : 0, M.drums, true);
}
function crash(t, vel) {
  hit('crash', t, vel * 0.36, 0.1, M.drums);
}
function pew(t) {
  const a = mtof(pcNear(S.key, 86)),
    b = mtof(pcNear(S.key, 45)),
    o = osc('triangle', a, t);
  o.frequency.exponentialRampToValueAtTime(b, t + 0.36);
  const lp = BQ('lowpass', 6000, 2),
    g = G(0);
  g.gain.setValueAtTime(0.24, t);
  g.gain.setTargetAtTime(0, t + 0.05, 0.12);
  o.connect(lp).connect(g);
  g.connect(M.perc);
  g.connect(M.echoIn);
  o.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
  o.stop(t + 0.7);
}
/* v1.131 (Wim: the white-noise risers sounded cheap) softer: a wide band that stops at 4.5 kHz, darkened, half the level,
   part of it in the plate so it sounds like air in a room instead of raw hiss; and only every other time a riser is asked for */
let riserN = 0;
function riser(t0, t1) {
  if (riserN++ % 2) return;
  const n = noiseSrc(t0, t1 - t0 + 0.3),
    f = BQ('bandpass', 400, 1.1),
    lp = BQ('lowpass', 5000, 0.6),
    g = G(0);
  f.frequency.setValueAtTime(400, t0);
  f.frequency.exponentialRampToValueAtTime(4500, t1);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(0.1, t1);
  g.gain.setTargetAtTime(0, t1, 0.05);
  n.connect(f).connect(lp).connect(g).connect(M.keys);
  if (M.plate) g.connect(G(0.5)).connect(M.plate);
}
/* string stab with an echo throw: the signpost from the case studies */
function stringStab(t, ci, nn, ec) {
  /* v1.751: the default voicing is the player's own chain (lane, voice leading, spread),
     so a pack/band stab voices the chord the same way a hit does; rubGuard stays last */
  const notes = rubGuard(
    'hstr',
    t,
    nn || (typeof strVoiceChain === 'function' ? strVoiceChain(ci) : chordNotes(ci, 67, true).slice(1)),
    ci
  );
  MT('hstr', t, notes, 0.3, 0.8);
  if (NOTE_ONLY) return;
  const SP = strP(),
    HI = strLv('hi');
  ec = ec ?? 0.7;
  if (SP.stab) {
    SP.stab(t, ci, notes, 1.2 * HI);
    if (M.strEcho) {
      M.strEcho.gain.setValueAtTime(ec * 0.7, t);
      M.strEcho.gain.setTargetAtTime(0, t + 0.2, 0.05);
    }
    return;
  }
  /* v1.0 fix: the VA/FM string sounds have no registration; sending the stab without one stopped the whole voice engine. They now play the stab with their own voice */
  if (MI && SP.pk) miPost({ t, ev: 'ps', notes, len: 0.16, kind: SP.pk, vel: 1.15 * HI });
  else if (MI)
    miPost({
      t,
      ev: 'str',
      notes,
      a: 0.003,
      d: 0.12,
      s: 0.25,
      r: 0.22,
      reg: SP.reg ?? 0.62,
      gain: 1.5 * HI,
      len: 0.16,
      fall: 0
    });
  else keysNote(t, notes, 0.16, { stab: 1, vel: 0.09 });
  if (M.strEcho) {
    M.strEcho.gain.setValueAtTime(ec, t);
    M.strEcho.gain.setTargetAtTime(0, t + 0.2, 0.05);
  }
}

/* ---------- the disco tambourine: shaken in 16ths, down-strokes heavier than up-strokes ----------
   Each hit: a soft shell knock, a short shake smear (noise), and the jingles (a cluster of metal partials that ring briefly).
   Four takes per stroke, played in turn, so no two hits are the same. */
let TAMBS = null,
  tambI = 0;
function renderTambs() {
  const sr = kitSr(),
    N = s => Math.floor(sr * s),
    out = { down: [], up: [] };
  for (const kind of ['down', 'up'])
    for (let k = 0; k < 4; k++) {
      const n = N(kind === 'down' ? 0.22 : 0.14),
        a = new Float32Array(n),
        r = Math.random,
        heavy = kind === 'down';
      const parts = Array.from({ length: 9 }, () => [3200 + r() * 8800, 0.4 + r() * 0.6, 0.05 + r() * 0.07]);
      const att = Math.floor(sr * (heavy ? 0.006 : 0.012) * (0.8 + r() * 0.4));
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          env = i < att ? i / att : 1;
        let x = 0;
        for (const [f, g, d] of parts) x += Math.sin(2 * Math.PI * f * t + g * 7) * g * Math.exp(-t / d);
        const nz = (r() * 2 - 1) * Math.exp(-t / (heavy ? 0.035 : 0.02)) * 0.9;
        const knock = heavy ? (r() * 2 - 1) * Math.exp(-t / 0.008) * 0.35 : 0;
        a[i] = (x * 0.16 + nz * 0.5 + knock) * env;
      }
      let lp = 0,
        hp = 0;
      for (let i = 0; i < n; i++) {
        hp = a[i] - lp;
        lp += 0.15 * (a[i] - lp);
        a[i] = hp;
      }
      let pk = 0;
      for (const v of a) pk = Math.max(pk, Math.abs(v));
      out[kind].push(kitBuffer(a.map(v => (v / pk) * 0.8)));
    }
  return out;
}
function tamb16(t, vel, up) {
  MT('perc', t, 54, 0.08, vel);
  if (NOTE_ONLY) return;
  if (!TAMBS || TAMBS._ctx !== ctx) {
    TAMBS = renderTambs();
    TAMBS._ctx = ctx;
  }
  const b = TAMBS[up ? 'up' : 'down'][tambI++ % 4],
    s = ctx.createBufferSource(),
    g = G(vel * 0.55);
  s.buffer = b;
  s.playbackRate.value = 0.97 + Math.random() * 0.06;
  s.connect(g).connect(mkPanTo(0.32, M.perc));
  if (M.roomSend) {
    const rs = G(vel * 0.08);
    g.connect(rs).connect(M.roomSend);
  }
  s.start(Math.max(0, t)); /* a humanised hit on the very first step can fall before 0 */
}
const mkPanTo = (v, dest) => {
  if (!ctx.createStereoPanner) return dest;
  const k = 'tpan' + v;
  if (!M[k]) {
    const p = ctx.createStereoPanner();
    p.pan.value = v;
    p.connect(dest);
    M[k] = p;
  }
  return M[k];
};
