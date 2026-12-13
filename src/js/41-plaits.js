/* ---------- PLAITS DRUM MODELS (v0.178) ----------
   JavaScript ports of the analog bass drum, analog snare drum and hi-hat models from Mutable Instruments Plaits
   (plaits/dsp/drums/*.h), Copyright 2016 Emilie Gillet, MIT licence (the full notice is in mi-worklet.js and LICENSE.md).
   They are rendered once into the kit's buffers, like every other Disco Dasco drum. Frequencies are normalised (Hz / sample rate),
   and every constant that the original writes in samples at 48 kHz is scaled to the real sample rate. */
const PLAITS = (() => {
  const semi = x => Math.pow(2, x / 12),
    diode = x => (x >= 0 ? x : ((x *= 2), (0.7 * x) / (1 + Math.abs(x))));
  const tanD = f => f * (Math.PI + 0.3736 * Math.PI * Math.PI * Math.PI * f * f),
    tanX = f => Math.tan(Math.PI * Math.min(f, 0.497));
  const softClip = x => (x < -3 ? -1 : x > 3 ? 1 : (x * (27 + x * x)) / (27 + 9 * x * x));
  class Svf {
    constructor() {
      this.s1 = 0;
      this.s2 = 0;
      this.g = 0.03;
      this.r = 0.01;
      this.h = 1;
    }
    set(g, q) {
      this.g = g;
      this.r = 1 / q;
      this.h = 1 / (1 + this.r * g + g * g);
    }
    step(x) {
      const hp = (x - this.r * this.s1 - this.g * this.s1 - this.s2) * this.h,
        bp = this.g * hp + this.s1;
      this.s1 = this.g * hp + bp;
      const lp = this.g * bp + this.s2;
      this.s2 = this.g * bp + lp;
      this.hp = hp;
      this.bp = bp;
      this.lp = lp;
    }
  }
  /* analog_bass_drum.h: a trigger pulse through a diode shaper excites a resonant filter whose pitch is bent by the attack and by its own output */
  function bassDrum(sr, o, secs) {
    const n = Math.floor(sr * secs),
      out = new Float32Array(n),
      f0 = o.hz / sr,
      tone = o.tone,
      decay = o.decay,
      accent = o.accent == null ? 1 : o.accent,
      aFm = o.attackFm,
      sFm = o.selfFm;
    const kTrig = Math.floor(0.001 * sr),
      kFm = Math.floor(0.006 * sr),
      kPulseDecay = 0.0002 * sr,
      kPulseFilter = 0.0001 * sr,
      kRetrig = 0.05 * sr;
    const scale = 0.001 / f0,
      q = 1500 * semi(decay * 80),
      toneF = Math.min(4 * f0 * semi(tone * 108), 1),
      leak = 0.08 * (tone + 0.25),
      res = new Svf();
    let pr = kTrig,
      fr = kFm,
      pulse_ = 0,
      ph = 3 + 7 * accent,
      plp = 0,
      flp = 0,
      retrig = 0,
      lpOut = 0,
      tlp = 0;
    for (let i = 0; i < n; i++) {
      let pulse;
      if (pr) {
        --pr;
        pulse = pr ? ph : ph - 1;
        pulse_ = pulse;
      } else {
        pulse_ *= 1 - 1 / kPulseDecay;
        pulse = pulse_;
      }
      plp += (1 / kPulseFilter) * (pulse - plp);
      pulse = diode(pulse - plp + pulse * 0.044);
      let fm = 0;
      if (fr) {
        --fr;
        fm = 1;
        retrig = fr ? 0 : -0.8;
      } else retrig *= 1 - 1 / kRetrig;
      flp += (1 / kPulseFilter) * (fm - flp);
      const punch = 0.7 + diode(10 * lpOut - 1);
      let f = f0 * (1 + flp * 1.7 * aFm + punch * 0.08 * sFm);
      f = Math.max(0, Math.min(0.4, f));
      res.set(tanD(f), 1 + q * f);
      res.step((pulse - retrig * 0.2) * scale);
      lpOut = res.lp;
      tlp += toneF * (pulse * leak + res.bp - tlp);
      out[i] = tlp;
    }
    return out;
  }
  /* analog_snare_drum.h: up to five tuned shell modes plus rectified noise through a band-pass (the 808 snare, with extra modes) */
  function snareDrum(sr, o, secs) {
    const n = Math.floor(sr * secs),
      out = new Float32Array(n),
      f0 = o.hz / sr,
      decay = o.decay,
      accent = o.accent == null ? 1 : o.accent;
    let tone = o.tone,
      snappy = o.snappy;
    const dxt = decay * (1 + decay * (decay - 1)),
      kTrig = Math.floor(0.001 * sr),
      kPulseDecay = 0.0001 * sr,
      q = 2000 * semi(dxt * 84),
      nDecay = 1 - 0.0017 * (48000 / sr) * semi(-decay * (50 + snappy * 10)),
      leak = snappy * (2 - snappy) * 0.1;
    snappy = Math.max(0, Math.min(1, snappy * 1.1 - 0.05));
    const MF = [1, 2, 3.18, 4.16, 5.62],
      f = [],
      gain = [0, 0, 0, 0, 0],
      R = [];
    for (let i = 0; i < 5; i++) {
      f[i] = Math.min(f0 * MF[i], 0.499);
      R[i] = new Svf();
      R[i].set(tanX(f[i]), 1 + f[i] * (i === 0 ? q : q * 0.25));
    }
    if (tone < 0.666667) {
      tone *= 1.5;
      gain[0] = 1.5 + (1 - tone) * (1 - tone) * 4.5;
      gain[1] = 2 * tone + 0.15;
    } else {
      tone = (tone - 0.666667) * 3;
      gain[0] = 1.5 - tone * 0.5;
      gain[1] = 2.15 - tone * 0.7;
      for (let i = 2; i < 5; i++) {
        gain[i] = tone;
        tone *= tone;
      }
    }
    const fn = Math.min(f0 * 16, 0.499),
      nf = new Svf();
    nf.set(tanX(fn), 1 + fn * 1.5);
    let pr = kTrig,
      pulse_ = 0,
      ph = 3 + 7 * accent,
      plp = 0,
      nEnv = 2;
    for (let s = 0; s < n; s++) {
      let pulse;
      if (pr) {
        --pr;
        pulse = pr ? ph : ph - 1;
        pulse_ = pulse;
      } else {
        pulse_ *= 1 - 1 / kPulseDecay;
        pulse = pulse_;
      }
      plp += 0.75 * (pulse - plp);
      let shell = 0;
      for (let i = 0; i < 5; i++) {
        if (!gain[i]) continue;
        const ex = i === 0 ? pulse - plp + 0.006 * pulse : 0.026 * pulse;
        R[i].step(ex);
        shell += gain[i] * (R[i].bp + ex * leak);
      }
      shell = softClip(shell);
      let noise = 2 * Math.random() - 1;
      if (noise < 0) noise = 0;
      nEnv *= nDecay;
      noise *= nEnv * snappy * 2;
      nf.step(noise);
      out[s] = nf.bp + shell * (1 - snappy);
    }
    return out;
  }
  /* hi_hat.h: six detuned square waves (the 808's metallic noise), coloured by a resonant band-pass, a "swing" VCA and a high-pass */
  function hiHat(sr, o, secs) {
    const n = Math.floor(sr * secs),
      out = new Float32Array(n),
      f0 = o.hz / sr,
      tone = o.tone,
      decay = o.decay,
      accent = o.accent == null ? 1 : o.accent;
    let noisy = o.noise || 0;
    const k = 48000 / sr,
      envDecay = 1 - 0.003 * k * semi(-decay * 84),
      ratios = [1, 1.304, 1.466, 1.787, 1.932, 2.536],
      inc = ratios.map(r => Math.min(2 * f0 * r, 0.499)),
      ph = [0, 0, 0, 0, 0, 0];
    let env = (1.5 + 0.5 * (1 - decay)) * (0.3 + 0.7 * accent);
    const cutoff = Math.min((150 / sr) * semi(tone * 72), 16000 / sr),
      col = new Svf(),
      hpf = new Svf();
    col.set(tanX(cutoff), 3 + 3 * tone);
    hpf.set(tanX(cutoff), 0.5);
    noisy *= noisy;
    const nfq = Math.min(f0 * (16 + 16 * (1 - noisy)), 0.5);
    let clock = 0,
      nS = 0;
    for (let i = 0; i < n; i++) {
      let m = 0;
      for (let j = 0; j < 6; j++) {
        ph[j] += inc[j];
        if (ph[j] >= 1) ph[j] -= 1;
        if (ph[j] >= 0.5) m++;
      }
      col.step(0.33 * m - 1);
      let x = col.bp;
      clock += nfq;
      if (clock >= 1) {
        clock -= 1;
        nS = Math.random() - 0.5;
      }
      x += noisy * (nS - x);
      env *= envDecay;
      x *= x > 0 ? 4 : 0.1;
      x = x / (1 + Math.abs(x));
      x = (x + 0.1) * env;
      hpf.step(x);
      out[i] = hpf.hp;
    }
    return out;
  }
  return { bassDrum, snareDrum, hiHat };
})();
/* fill a kit's kick, snare and hats from the Plaits models (pl = the knob positions, as on the module: tone = TIMBRE, decay = MORPH) */
function plaitsKit(K, pl, sr, kf) {
  const nrm = (a, p) => DSP.norm(a, p),
    fade = a => {
      const n = Math.min(a.length, Math.floor(sr * 0.01));
      for (let i = 0; i < n; i++) a[a.length - 1 - i] *= i / n;
      return a;
    };
  if (pl.k)
    K.kick = nrm(
      fade(
        PLAITS.bassDrum(
          sr,
          { hz: kf * (pl.k.oct || 1), tone: pl.k.tone, decay: pl.k.decay, attackFm: pl.k.afm, selfFm: pl.k.sfm },
          pl.k.len || 0.5
        )
      ),
      0.95
    );
  if (pl.s)
    K.snare = nrm(
      fade(
        PLAITS.snareDrum(sr, { hz: pl.s.hz, tone: pl.s.tone, decay: pl.s.decay, snappy: pl.s.snappy }, pl.s.len || 0.4)
      ),
      0.9
    );
  if (pl.h) {
    K.ch = nrm(fade(PLAITS.hiHat(sr, { hz: pl.h.hz, tone: pl.h.tone, decay: pl.h.chd, noise: pl.h.noise }, 0.12)), 0.5);
    K.oh = nrm(fade(PLAITS.hiHat(sr, { hz: pl.h.hz, tone: pl.h.tone, decay: pl.h.ohd, noise: pl.h.noise }, 0.7)), 0.5);
  }
}
/* ---------- v0.189 DRUM UPGRADE: snares, claps and hats on every kit (kicks stay as they are) ----------
   Snares and hats come from the Plaits models above, tuned per kit. The clap is a new model: four uneven noise bursts
   through two resonances (body and crack), a decaying tail and two early room reflections, like the 808/909 clap circuit. */
const DRUM_UP = {
  808: {
    s: { hz: 185, tone: 0.4, decay: 0.45, snappy: 0.55 },
    h: { hz: 400, tone: 0.72, chd: 0.26, ohd: 0.62, noise: 0.12 },
    c: [1050, 0.16]
  },
  909: {
    s: { hz: 215, tone: 0.85, decay: 0.5, snappy: 0.75 },
    h: { hz: 520, tone: 0.9, chd: 0.2, ohd: 0.58, noise: 0.55 },
    c: [1150, 0.2]
  },
  707: {
    s: { hz: 225, tone: 0.7, decay: 0.42, snappy: 0.65 },
    h: { hz: 500, tone: 0.85, chd: 0.18, ohd: 0.55, noise: 0.45 },
    c: [1200, 0.18]
  },
  606: {
    s: { hz: 240, tone: 0.3, decay: 0.3, snappy: 0.65 },
    h: { hz: 430, tone: 0.8, chd: 0.16, ohd: 0.5, noise: 0.2 },
    c: [1250, 0.12]
  },
  CR78: {
    s: { hz: 310, tone: 0.15, decay: 0.22, snappy: 0.45 },
    h: { hz: 450, tone: 0.88, chd: 0.12, ohd: 0.42, noise: 0.25 },
    c: [1350, 0.08]
  },
  LINN: {
    s: { hz: 200, tone: 0.8, decay: 0.55, snappy: 0.55 },
    h: { hz: 480, tone: 0.75, chd: 0.22, ohd: 0.55, noise: 0.6 },
    c: [1100, 0.18]
  },
  DMX: {
    s: { hz: 185, tone: 0.75, decay: 0.55, snappy: 0.6 },
    h: { hz: 460, tone: 0.72, chd: 0.22, ohd: 0.55, noise: 0.6 },
    c: [1000, 0.2]
  },
  LIVE: {
    s: { hz: 195, tone: 0.97, decay: 0.55, snappy: 0.72 },
    h: { hz: 420, tone: 0.7, chd: 0.24, ohd: 0.6, noise: 0.8 },
    c: [1100, 0.16]
  },
  ROOM: {
    s: { hz: 195, tone: 0.97, decay: 0.6, snappy: 0.7 },
    h: { hz: 420, tone: 0.7, chd: 0.26, ohd: 0.62, noise: 0.8 },
    c: [1100, 0.2]
  },
  SP12: {
    s: { hz: 205, tone: 0.75, decay: 0.5, snappy: 0.58 },
    h: { hz: 470, tone: 0.75, chd: 0.2, ohd: 0.55, noise: 0.55 },
    c: [1150, 0.16]
  },
  NUDISCO: {
    s: { hz: 205, tone: 0.65, decay: 0.48, snappy: 0.72 },
    h: { hz: 500, tone: 0.85, chd: 0.2, ohd: 0.55, noise: 0.35 },
    c: [1300, 0.2]
  },
  FRENCH: {
    s: { hz: 190, tone: 0.7, decay: 0.55, snappy: 0.62 },
    h: { hz: 460, tone: 0.75, chd: 0.22, ohd: 0.6, noise: 0.5 },
    c: [1000, 0.24]
  },
  LOFI: {
    s: { hz: 210, tone: 0.6, decay: 0.45, snappy: 0.55 },
    h: { hz: 440, tone: 0.7, chd: 0.2, ohd: 0.5, noise: 0.6 },
    c: [1100, 0.17]
  },
  MINIMAL: {
    s: { hz: 300, tone: 0.25, decay: 0.22, snappy: 0.45 },
    h: { hz: 520, tone: 0.9, chd: 0.12, ohd: 0.4, noise: 0.2 },
    c: [1600, 0.07]
  },
  P808: { c: [1050, 0.16] },
  PDISCO: { c: [1150, 0.2] }
};
function clapModel(sr, f, tail) {
  const N = s => Math.floor(sr * s),
    len = N(0.04 + tail * 4),
    out = new Float32Array(len);
  const nz = () => {
      const a = new Float32Array(len);
      for (let i = 0; i < len; i++) a[i] = Math.random() * 2 - 1;
      return a;
    },
    body = DSP.bp(nz(), f, 1.3),
    crack = DSP.bp(nz(), f * 2.1, 1.1),
    tl = DSP.bp(nz(), f * 1.05, 0.9);
  const offs = [0, 0.0092 + Math.random() * 0.0015, 0.0181 + Math.random() * 0.002, 0.0275 + Math.random() * 0.0015],
    amp = [0.72, 0.9, 0.78, 1];
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let b = 0;
    for (let k = 0; k < 4; k++) {
      const d = t - offs[k];
      if (d >= 0 && d < 0.012) b += amp[k] * Math.exp(-d / 0.0026);
    }
    const tt = t - offs[3],
      tE = tt > 0 ? 0.8 * Math.exp(-tt / tail) : 0;
    out[i] = (body[i] * 0.75 + crack[i] * 0.45) * b + tl[i] * tE;
  }
  const r = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const a = i - N(0.011),
      c = i - N(0.023);
    r[i] = out[i] + (a >= 0 ? out[a] * 0.18 : 0) + (c >= 0 ? out[c] * 0.1 : 0);
  }
  return DSP.norm(r, 0.9);
}
function* drumUp(K, name, sr, X) {
  const U = DRUM_UP[name];
  if (!U || S.drumsV2 === false) return;
  const N = s => Math.floor(sr * s),
    fade = a => {
      const n = Math.min(a.length, N(0.01));
      for (let i = 0; i < n; i++) a[a.length - 1 - i] *= i / n;
      return a;
    };
  const fx = a => {
    if (X && X.room) {
      const p = new Float32Array(Math.max(a.length, N(0.6)));
      p.set(a);
      a = DSP.norm(DSP.gate(p, X.roomLen || 0.25, X.room), 0.9);
    }
    if (X && X.sat) a = DSP.norm(DSP.sat(a, X.sat), 0.9);
    if (X && X.bits) a = DSP.crush(a, X.bits, X.hold || 2);
    return a;
  };
  const rms = (a, ms) => {
    const n = Math.min(a.length, N(ms));
    let q = 0;
    for (let i = 0; i < n; i++) q += a[i] * a[i];
    return Math.sqrt(q / n) + 1e-9;
  };
  /* the new hit gets the old hit's loudness, so the kit's balance does not change */
  const sc = (a, old, ms) => {
    const g = rms(old, ms) / rms(a, ms);
    for (let i = 0; i < a.length; i++) a[i] *= g;
    return a;
  };
  if (U.s) {
    yield;
    const b = PLAITS.snareDrum(sr, { hz: U.s.hz, tone: U.s.tone, decay: U.s.decay, snappy: U.s.snappy }, 0.45);
    const n = N(0.004);
    /* a short stick click on top */ for (let i = 0; i < n; i++) b[i] += (Math.random() * 2 - 1) * 0.35 * (1 - i / n);
    K.snare = sc(fx(DSP.norm(fade(b), 0.9)), K.snare, 0.15);
  }
  if (U.h) {
    yield;
    K.ch = sc(
      fx(DSP.norm(fade(PLAITS.hiHat(sr, { hz: U.h.hz, tone: U.h.tone, decay: U.h.chd, noise: U.h.noise }, 0.15)), 0.5)),
      K.ch,
      0.15
    );
    K.oh = sc(
      fx(DSP.norm(fade(PLAITS.hiHat(sr, { hz: U.h.hz, tone: U.h.tone, decay: U.h.ohd, noise: U.h.noise }, 0.8)), 0.5)),
      K.oh,
      0.4
    );
  }
  if (U.c) {
    yield;
    let c = clapModel(sr, U.c[0], U.c[1]);
    if (X && X.cg) {
      const p = new Float32Array(Math.max(c.length, N(0.5)));
      p.set(c);
      c = DSP.norm(DSP.gate(p, X.cg, 0.55), 0.9);
    }
    K.clap = sc(fx(c), K.clap, 0.15);
  }
}

/* ---------- v0.225 PERCUSSION after Plaits' MODAL and PARTICLE engines (MIT, Emilie Gillet) ----------
   modal: a struck resonator. A bank of decaying partials, spread like Plaits' Resonator::ComputeStructure (stretch grows by
   STIFFNESS each partial; below 0 the partials squeeze together like a membrane, above 0 they spread like a bar or bell),
   higher partials lose Q faster (BRIGHTNESS), the strike POSITION sets each partial's level (cos pattern), plus a short
   mallet: a burst of noise whose brightness follows how hard you hit. Every hit is rendered a little differently.
   particles: random dust (Plaits' particle engine) through resonant bandpass filters: shakers, cabasa, tambourine jingles. */
PLAITS.modal = function (sr, o) {
  const len = Math.floor(sr * (o.len || o.decay * 5)),
    a = new Float32Array(len),
    n = o.modes || 16,
    rnd = () => Math.random();
  let stiff = o.stiff,
    stretch = 1,
    harm = 0,
    amp,
    q = 1;
  const parts = [];
  for (let k = 0; k < n; k++) {
    harm += 1;
    const fr = o.f * harm * stretch;
    if (fr > sr * 0.45) break;
    stretch += stiff;
    stiff *= stiff < 0 ? 0.93 : 0.98;
    amp =
      (Math.abs(Math.cos(Math.PI * (k + 1) * (o.pos ?? 0.25))) * Math.pow(o.bright ?? 0.5, k * 0.6)) / (1 + k * 0.15);
    const dec = o.decay * q * (o.fall ? Math.pow(o.f / fr, o.fall) : 1);
    q *= o.qloss ?? 0.85;
    parts.push([fr * (1 + (rnd() - 0.5) * 0.004), amp, dec, rnd() * 6.283]);
  }
  const bend = o.bend || 0,
    bt = o.bendT || 0.02;
  parts.forEach(([fr, am, dec, ph]) => {
    let p = ph;
    for (let i = 0; i < len; i++) {
      const t = i / sr,
        b = bend ? 1 + bend * Math.exp(-t / bt) : 1;
      p += (2 * Math.PI * fr * b) / sr;
      a[i] += Math.sin(p) * am * Math.exp(-t / dec);
    }
  });
  /* the mallet / hand: a short, filtered noise burst */
  const ml = Math.floor(sr * (o.mallet || 0.004));
  let lp = 0;
  const c = o.click ?? 0.4,
    lpk = Math.min(0.95, ((o.clickHz || 3000) / sr) * 6.3);
  for (let i = 0; i < ml && i < len; i++) {
    lp += (Math.random() * 2 - 1 - lp) * lpk;
    a[i] += lp * c * (1 - i / ml);
  }
  const f = Math.floor(sr * 0.002);
  for (let i = 0; i < f; i++) a[i] *= i / f;
  return a;
};
PLAITS.particles = function (sr, o) {
  const len = Math.floor(sr * o.len),
    a = new Float32Array(len),
    bands = o.bands || [[6000, 4]];
  const st = bands.map(() => [0, 0]);
  for (let i = 0; i < len; i++) {
    const t = i / sr,
      env = Math.min(1, t / (o.att || 0.005)) * Math.exp(-t / o.decay),
      dens = o.density * (o.densEnv ? env : 1);
    const x = Math.random() < (dens / sr) * 1000 ? Math.random() * 2 - 1 : 0;
    let y = 0;
    bands.forEach(([fc, q, g], k) => {
      const w = 2 * Math.sin(Math.PI * Math.min(0.45, fc / sr)),
        s = st[k];
      const hp = x + (Math.random() * 2 - 1) * (o.hiss || 0) - s[0] - s[1] / q;
      s[1] += w * hp;
      s[0] += w * s[1];
      y += s[1] * (g ?? 1);
    });
    a[i] = y * env;
  }
  return a;
};
