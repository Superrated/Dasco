/* ---------- TEMPO FIT + KEY MATCH ----------
   Each 16th slice plays at (slice length / your 16th): the loop always locks to your BPM, like a turntable pitch fader.
   KEY MATCH adds the shift that moves the record's key onto your groove's key (major keys count as their relative minor). */
/* onset strength every hop: energy rise of the drums/bass band (low-passed, so held chords that wobble don't count) over the last 50 ms */
function onsetEnv(a, s0, s1, hop) {
  const env = [],
    hist = [];
  let lp = 0,
    lp2 = 0;
  const k = 0.02;
  for (let i = s0; i + hop <= s1; i += hop) {
    let e = 0;
    for (let j = i; j < i + hop; j++) {
      lp += k * (a[j] - lp);
      lp2 += k * (lp - lp2);
      e += lp2 * lp2;
    }
    e = Math.sqrt(e / hop);
    const ref = hist.length ? Math.max(...hist) : e;
    env.push(Math.max(0, e - ref * 1.05));
    hist.push(e);
    if (hist.length > 5) hist.shift();
  }
  return env;
}
/* onset strength over the whole range: three bands, each against its own loudness, so a snare or a piano counts as well as a kick */
function onsetEnvAll(a, s0, s1, hop, sr, W) {
  W = W || [1, 0.8, 0.7];
  const n = Math.max(0, Math.floor((s1 - s0) / hop)),
    E = [new Float32Array(n), new Float32Array(n), new Float32Array(n)],
    k1 = 1 - Math.exp((-2 * Math.PI * 150) / sr),
    k2 = 1 - Math.exp((-2 * Math.PI * 1500) / sr);
  let l1 = 0,
    l2 = 0,
    m1 = 0;
  for (let f = 0, i = s0; f < n; f++) {
    let x = 0,
      y = 0,
      z = 0;
    for (let j = 0; j < hop; j++, i++) {
      const v = a[i];
      l1 += k1 * (v - l1);
      l2 += k1 * (l1 - l2);
      m1 += k2 * (v - m1);
      const m = m1 - l1,
        h = v - m1;
      x += l2 * l2;
      y += m * m;
      z += h * h;
    }
    E[0][f] = Math.sqrt(x / hop);
    E[1][f] = Math.sqrt(y / hop);
    E[2][f] = Math.sqrt(z / hop);
  }
  const out = new Float32Array(n);
  E.forEach((e, b) => {
    let mean = 0;
    for (let f = 0; f < n; f++) mean += e[f];
    mean = mean / Math.max(1, n) + 1e-6;
    const back = Math.max(3, Math.round((0.03 * sr) / hop)),
      v = new Float32Array(n);
    for (let f = 0; f < n; f++) {
      v[f] = Math.log(1 + (3 * e[f]) / mean);
      let p = 0;
      for (let k = 1; k <= back; k++) if (f - k >= 0) p = Math.max(p, v[f - k]);
      if (f >= back && v[f] > p) out[f] += (v[f] - p) * W[b];
    }
  });
  return out;
}
/* v2.095 THE TEMPO FINDER, new (Wim: "Fix all 4"): the old one listened to the kick only and took one and two beats back, so a jazz trio at 129 read as 86 and drum and
   bass at 136 as 90, and the dig then said "no steady beat". This one hears the whole range and asks 1, 2, 4 and 8 beats back: 85 of 85 test records right
   (old: 49). TEMPO_OLD = the old way. conf: how steadily the pulse comes back, times 10 (a band 2.4 to 9, strings 0.7, speech 1.1). */
let TEMPO_OLD = false;
function detectBpm(buf) {
  if (TEMPO_OLD) {
    const r = detectBpmOld(buf);
    detectBpm.conf = detectBpmOld.conf;
    return r;
  }
  const sr = buf.sampleRate,
    a = buf.getChannelData(0),
    hop = Math.round(sr * 0.01),
    fr = sr / hop,
    s0 = Math.floor(Math.max(0, a.length / 2 - 15 * sr)),
    s1 = Math.min(a.length, s0 + 30 * sr),
    env = onsetEnvAll(a, s0, s1, hop, sr),
    n = env.length;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += env[i];
  mean /= Math.max(1, n);
  /* spread each hit over a few hundredths, so a band that breathes still lines up with itself */
  const e = new Float32Array(n);
  for (let i = 0; i < n; i++) e[i] = 0.25 * (env[i - 1] || 0) + 0.5 * env[i] + 0.25 * (env[i + 1] || 0) - mean;
  const M = Math.min(Math.floor(n * 0.6), Math.ceil(16 * 0.8 * fr)),
    ac = new Float32Array(M + 2);
  for (let l = 0; l <= M; l++) {
    let c = 0;
    for (let i = 0; i + l < n; i++) c += e[i] * e[i + l];
    ac[l] = c / (n - l);
  }
  const z = ac[0] || 1,
    at = (x, w) => {
      let m = -1;
      for (let k = Math.max(0, Math.floor(x - w)); k <= Math.ceil(x + w); k++) if (k <= M) m = Math.max(m, ac[k] / z);
      return m > -1 ? m : 0;
    },
    score = b => {
      const L = (60 / b) * fr;
      return (at(L, 0.5) + at(2 * L, 1) + 1.4 * at(4 * L, 1.5) + 0.8 * at(8 * L, 2) + 0.5 * at(L / 2, 0.5)) / 4.7;
    },
    prior = b => Math.exp(-0.5 * Math.pow(Math.log2(b / 112) / 0.75, 2));
  let best = -9,
    bpm = 120,
    raw = 0;
  for (let b = 75; b <= 165; b += 0.5) {
    const s = score(b);
    if (s * prior(b) > best) {
      best = s * prior(b);
      bpm = b;
      raw = s;
    }
  }
  /* to a tenth: over eight and sixteen beats a small error shows */
  let fb = bpm,
    fv = -9;
  for (let b = bpm - 1.2; b <= bpm + 1.21; b += 0.1) {
    const L = (60 / b) * fr,
      lin = x => { const k = Math.floor(x), u = x - k; return k + 1 <= M ? (ac[k] * (1 - u) + ac[k + 1] * u) / z : 0; },
      v = lin(4 * L) + lin(8 * L) + 0.7 * lin(16 * L);
    if (v > fv) { fv = v; fb = b; }
  }
  bpm = Math.round(fb * 10) / 10;
  detectBpm.conf = raw * 10;
  const far = x => Math.abs(Math.log(x / S.bpm)) + (detectBpm.old && x > 132 ? 0.22 : 0);
  return [bpm, bpm * 2, bpm / 2].sort((x, y) => far(x) - far(y))[0];
}
function detectBpmOld(buf) {
  const sr = buf.sampleRate,
    a = buf.getChannelData(0),
    hop = Math.round(sr * 0.01),
    s0 = Math.floor(Math.max(0, a.length / 2 - 12 * sr)),
    s1 = Math.min(a.length, s0 + 24 * sr),
    env = onsetEnv(a, s0, s1, hop);
  let best = -1,
    bpm = 120;
  for (let b = 80; b <= 160; b += 0.5) {
    const lag = 6000 / b;
    let c = 0,
      n = 0;
    for (let i = 0; i + 2 * lag + 1 < env.length; i++, n++)
      c +=
        env[i] *
        (Math.max(env[Math.floor(i + lag)], env[Math.ceil(i + lag)]) +
          0.5 * Math.max(env[Math.floor(i + 2 * lag)], env[Math.ceil(i + 2 * lag)]));
    c /= Math.max(1, n);
    if (c > best) {
      best = c;
      bpm = b;
    }
  }
  /* v1.0: how sure is that tempo? The best beat spacing against the average of all spacings tried: a steady beat stands far out, a choir does not */
  let sum = 0,
    cnt = 0;
  for (let b = 80; b <= 160; b += 2) {
    const lag = 6000 / b;
    let c = 0,
      n = 0;
    for (let i = 0; i + lag + 1 < env.length; i += 2, n++)
      c += env[i] * Math.max(env[Math.floor(i + lag)], env[Math.ceil(i + lag)]);
    sum += c / Math.max(1, n);
    cnt++;
  }
  {
    const lag = 6000 / bpm;
    let c = 0,
      n = 0;
    for (let i = 0; i + lag + 1 < env.length; i += 2, n++)
      c += env[i] * Math.max(env[Math.floor(i + lag)], env[Math.ceil(i + lag)]);
    detectBpmOld.conf = sum > 0 ? c / Math.max(1, n) / (sum / cnt) : 0;
  }
  /* v1.148 old records (78s, jazz, gospel, film strings, anything before 1965) are more likely 75 BPM than 150: a fast reading counts as further away */
  const far = x => Math.abs(Math.log(x / S.bpm)) + (detectBpm.old && x > 132 ? 0.22 : 0);
  return [bpm, bpm * 2, bpm / 2].sort((x, y) => far(x) - far(y))[0];
}
/* move the cut to the strongest hit within one beat, so the loop starts on a beat */
function onsetSnap(buf, st, beat) {
  const a = buf.getChannelData(0),
    hop = Math.round(buf.sampleRate * 0.005),
    env = onsetEnv(a, Math.max(0, st), Math.min(a.length, st + beat), hop);
  let bi = 0;
  env.forEach((v, i) => {
    if (v > env[bi]) bi = i;
  });
  return Math.max(0, st + bi * hop - hop);
}
const KK_MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17],
  KK_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
/* key of a stretch of audio: Goertzel energy of every note from G2 to B5, folded into 12 pitch classes, matched to major/minor profiles */
/* v1.0: the 12 pitch classes of a stretch of audio, and the key they point at (with how clearly) */
function chromaOf(a, sr, s0, s1, cents, frame) {
  /* cents (2026-12-21): read the notes this far off concert pitch (a record that plays sharp or flat). frame: read in slices
     of this many samples (at the ~5.5 kHz rate) and add them up: one long read is so narrow that a note a few cents off
     barely registers; slices of 2048 (~0.37 s) hear within ~20 cents in the chords' range, as an ear does. */
  s0 = Math.max(0, Math.floor(s0));
  s1 = Math.min(a.length, Math.floor(s1));
  const f = Math.max(1, Math.round(sr / 5500)),
    r = sr / f,
    n = Math.max(0, Math.floor((s1 - s0) / f)),
    x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < f; j++) s += a[s0 + i * f + j] || 0;
    x[i] = s / f;
  }
  const ch = new Array(12).fill(0);
  for (let m = 43; m <= 83; m++) {
    const w = (2 * Math.PI * 440 * Math.pow(2, (m - 69 + (cents || 0) / 100) / 12)) / r,
      c = 2 * Math.cos(w);
    const F = frame && frame < n ? frame : n;
    for (let i0 = 0; i0 + F <= n; i0 += F) {
      let p1 = 0,
        p2 = 0;
      for (let i = i0; i < i0 + F; i++) {
        const p = x[i] + c * p1 - p2;
        p2 = p1;
        p1 = p;
      }
      ch[m % 12] += Math.sqrt(Math.max(0, p1 * p1 + p2 * p2 - c * p1 * p2));
    }
  }
  return ch;
}
function keyOfChroma(ch) {
  const corr = (prof, root) => {
    let s = 0;
    for (let i = 0; i < 12; i++) s += prof[i] * ch[(root + i) % 12];
    return s;
  };
  let best = -1,
    kr = 0,
    all = 0;
  for (let k = 0; k < 12; k++) {
    const mi = corr(KK_MIN, k),
      ma = corr(KK_MAJ, k);
    all += mi + ma;
    if (mi > best) {
      best = mi;
      kr = k;
    }
    if (ma > best) {
      best = ma;
      kr = (k + 9) % 12;
    }
  }
  return { kr, conf: all > 0 ? best / (all / 24) : 0 };
}
function detectKey(a, sr, s0, s1) {
  return keyOfChroma(chromaOf(a, sr, s0, s1)).kr;
}
/* v1.0 BEAT 1: a cut that starts on a beat can still start on beat 2, 3 or 4. The bar line is where the harmony changes and the low end hits hardest:
   try the four possible starts and keep the one whose two bar lines show the biggest change of notes plus the strongest low hit */
let HALF_BIAS = 1.07;
function downbeatShift(buf, st, beat) {
  const a = buf.getChannelData(0),
    sr = buf.sampleRate,
    N = Math.round(8 * beat),
    hop = Math.round(sr * 0.005);
  let best = -1,
    bk = 0;
  const dist = (x, y) => {
    let sx = 0,
      sy = 0,
      d = 0;
    for (let i = 0; i < 12; i++) {
      sx += x[i];
      sy += y[i];
    }
    for (let i = 0; i < 12; i++) d += Math.abs(x[i] / (sx + 1e-9) - y[i] / (sy + 1e-9));
    return d;
  };
  /* v2.095 half beats too: when the music hits hardest between the beats (funk, latin), the chord change tells where the bar really starts */
  for (let k = 0; k < 4; k += TEMPO_OLD ? 1 : 0.5) {
    const s = Math.round(st + k * beat);
    if (s + N > a.length) break;
    let sc = 0,
      nj = 0;
    for (const j of TEMPO_OLD ? [0, 4] : [-8, -4, 0, 4, 8, 12]) {
      const t = Math.round(s + j * beat);
      if (t - beat < 0 || t + beat > a.length) continue;
      nj++;
      sc += dist(chromaOf(a, sr, t - beat, t), chromaOf(a, sr, t, t + beat));
      const e = onsetEnv(a, Math.max(0, t - hop * 6), Math.min(a.length, t + hop * 10), hop),
        all = onsetEnv(a, Math.max(0, t - Math.round(beat * 2)), Math.min(a.length, t + Math.round(beat * 2)), hop);
      sc += (0.5 * Math.max(0, ...e)) / Math.max(1e-9, ...all);
    }
    if (!TEMPO_OLD) sc /= Math.max(1, nj);
    if (sc > best * (k % 1 ? HALF_BIAS : 1.08)) {
      best = sc;
      bk = k;
    }
  }
  return Math.round(st + bk * beat);
}
/* v1.0: tempo with a confidence, the key of the whole record as a fallback, and whether the record has a beat at all */
const BEAT_CONF = 1.9,
  SOFT_CRATES = ['SPEECH', 'CHOIR', 'STRINGS & FILM'];
function digAnalyse(D) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const b = D.buf,
    sr = b.sampleRate,
    a = b.getChannelData(0);
  detectBpm.old = /78s|JAZZ|GOSPEL|STRINGS/.test(D.genre || '') || (+((D.credit && D.credit.year) || 0) > 1800 && +D.credit.year < 1965);
  D.bpm = detectBpm(b);
  detectBpm.old = false;
  D.conf = detectBpm.conf || 0;
  const s0 = Math.floor(Math.max(0, a.length / 2 - 8 * sr));
  D.kroot = detectKey(a, sr, s0, Math.min(a.length, s0 + 16 * sr));
  D.found = null;
  D.cands = null;
  {
    const nl = findLoops().length,
      soft = SOFT_CRATES.includes(D.genre);
    /* a beat counts when steady 2-bar stretches exist (two of them, and a clearer tempo, in the choir, speech and orchestra crates) */ D.beatless =
      nl < (soft ? 2 : 1) || D.conf < (soft ? BEAT_CONF * 1.5 : BEAT_CONF);
  }
  D.stretch = Math.abs(D.bpm / S.bpm - 1);
}
const grooveRoot = () => (S.key + (S.scale === 'ionian' || S.scale === 'mixolydian' ? 9 : 0)) % 12;
/* total pitch shift in semitones on top of the tempo fit: PITCH knob + key match */
/* FIT TO THE CHORDS (Wim 2026-12-21, "a better way of getting it right the first time" -> "try it out"): KEY MATCH no
   longer guesses the record's key name and moves it onto the groove's key (a short cut can read another key, and a
   major / mode record mapped onto a minor groove lands wrong). It plays the loop's own notes (one chroma of the whole
   loop) against the groove's chords at all 12 shifts and keeps the one that fits best: notes in the groove's scale (or the chord)
   count, a note outside counts twice against, and the chord tones and root break ties. Cached per loop and per progression. FITKEY_OLD = the key
   name way, as before. */
let FITKEY_OLD = false;
function bandFitScores() {
  if (!SMP || !SMP.buf) return null;
  if (!SMP._ch || SMP._ch.buf !== SMP.buf) {
    /* the record's tuning first: old records often play up to half a semitone sharp or flat (tape, turntable speed),
       and then every note falls between two and the reading smears. Read the loop at 10-cent steps and keep the
       sharpest picture (the most energy in its 7 strongest notes); smpSemi pulls the loop back by that much. */
    const a = SMP.buf.getChannelData(0);
    let best = null;
    for (const c of [0, -10, 10, -20, 20, -30, 30, -40, 40, -50]) {
      /* 0 first: on a tie (a silent or unclear loop) nothing is pulled */
      const ch = chromaOf(a, SMP.buf.sampleRate, 0, a.length, c, 2048),
        tot = ch.reduce((x, y) => x + y, 0) || 1,
        top = ch
          .slice()
          .sort((x, y) => y - x)
          .slice(0, 7)
          .reduce((x, y) => x + y, 0);
      if (!best || top / tot > best.q + 1e-6) best = { q: top / tot, c: ch, t: c };
    }
    SMP._ch = { buf: SMP.buf, c: best.c, t: best.t };
  }
  const slots = S.slots && S.slots.length ? S.slots : [0],
    sig = S.key + '|' + S.scale + '|' + slots.join(',');
  if (SMP._fit && SMP._fit.sig === sig && SMP._fit.ch === SMP._ch) return SMP._fit.sc;
  const ch = SMP._ch.c,
    tot = ch.reduce((x, y) => x + y, 0) || 1,
    scale = (SCALES[S.scale] || SCALES.aeolian).s.map(x => (S.key + x) % 12),
    sc = [];
  for (let k = 0; k < 12; k++) {
    let v = 0;
    for (const ci of slots) {
      const c = CH[ci] || CH[0],
        root = (S.key + c.off) % 12,
        tones = chordPcs(ci).map(x => (S.key + x) % 12);
      for (let p = 0; p < 12; p++) {
        const q = (p + k) % 12;
        v += (ch[p] / tot) * ((scale.includes(q) || tones.includes(q) ? 1 : -2) + (tones.includes(q) ? 0.4 : 0) + (q === root ? 0.2 : 0));
      }
    }
    sc.push(v / slots.length);
  }
  SMP._fit = { sig, ch: SMP._ch, sc };
  return sc;
}
/* v2.095 every half step has to earn its place (Wim: "the indie vocal was pitched too high"): that song fitted your chords at 0.58 as it was and at 0.63 five half
   steps up, and went up. A voice or a guitar sounds wrong long before the notes do, and sooner going up than down. SHIFTCOST_OFF = the best fit at any price */
let SHIFTCOST_OFF = false,
  SHIFT_CAP = 0.12; /* a loop that really clashes may still go far: a gain above this always wins */
const shiftCost = k => {
    if (SHIFTCOST_OFF) return 0;
    const up = k < 6,
      n = up ? k : 12 - k;
    /* past three half steps it adds up twice as fast: on real records one in six was still moved 5 or 6 down */
    return Math.min(SHIFT_CAP, (up ? 0.04 : 0.025) * n + 0.05 * Math.max(0, n - 3));
  },
  bandFitShift = () => {
    const sc = bandFitScores();
    if (!sc) return 0;
    let b = 0;
    for (let k = 1; k < 12; k++) if (sc[k] - shiftCost(k) > sc[b] - shiftCost(b)) b = k;
    return b;
  },
  /* the PITCH steps that still fit your chords while IN KEY is on: a whole octave always, the rest when they fit nearly as well as the best */
  pitchFits = st => {
    if (st % 12 === 0) return true;
    const sc = bandFitScores();
    if (!sc) return true;
    const k = (((bandFitShift() + st) % 12) + 12) % 12;
    return sc[k] >= Math.max(...sc) - 0.22;
  };
function smpSemi() {
  let s = Math.round(smpK('pitch', 0.5) * 24 - 12);
  if (SMP && S.smpKey !== false && (!FITKEY_OLD || SMP.kroot != null)) {
    const tempoSemi = smpKeep() ? 0 : 12 * Math.log2(SMP.buf.duration / 32 / (sd() * smpB()));
    /* v1.147 KEY UP lifts the loop 2 semitones from where it sat (it used to be able to wrap and drop 10 instead) */
    const lift = S.keyLift || 0;
    const d0 = FITKEY_OLD
      ? grooveRoot() - lift - SMP.kroot - tempoSemi
      : bandFitShift() - tempoSemi - (SMP._ch ? SMP._ch.t : 0) / 100; /* the fit, and the record's tuning pulled back */
    let d = (((d0 % 12) + 18) % 12) - 6;
    /* 2026-12-20: the shift is wrapped to within half an octave, so a small tempo change (ADJUST's BPM, the groove's BPM)
       that crossed the wrap point flipped the loop a whole octave. Stay on the octave last used while it is within 7
       semitones; only a bigger move takes the nearer octave. */
    const pv = SMP._kd;
    const kid = FITKEY_OLD ? SMP.kroot : 'fit';
    if (pv != null && pv.k === kid) {
      const near = d0 + 12 * Math.round((pv.d - d0) / 12);
      if (Math.abs(near) <= 7) d = near;
    }
    SMP._kd = { k: kid, d };
    s += d + lift;
  }
  return s;
}
function keyMatchName() {
  if (!SMP || SMP.kroot == null) return null;
  const nm = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  return nm[SMP.kroot] + 'm';
}
