/* KIT DATA (split from 41-drums.js in the v1.821 data split): the drum synth
   parameters (DSP), the machine recipes (KITX) and the per-kit balance (DBAL).
   Pure data — the kit builders that play them stay in 41-drums.js. */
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
