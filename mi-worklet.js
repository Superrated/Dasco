/*
 Disco Dasco voice engine (AudioWorklet).

 The string model, state-variable filter, variable-shape oscillator,
 string-machine oscillator and ensemble below are JavaScript ports of
 code from Mutable Instruments Plaits, Rings and stmlib; the guitar pick
 is built from the Rings plucker and the Elements plectrum exciter:

   Copyright 2014-2016 Emilie Gillet (emilie.o.gillet@gmail.com)

   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal
   in the Software without restriction, including without limitation the rights
   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   copies of the Software, and to permit persons to whom the Software is
   furnished to do so, subject to the following conditions:

   The above copyright notice and this permission notice shall be included in
   all copies or substantial portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
   FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
   AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
   LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
   THE SOFTWARE.

 Voice wrappers, envelopes, scheduling and the palm-mute loop loss are
 Disco Dasco's own additions.
*/
const SR = sampleRate;
const LUT_SVF_SHIFT = new Float32Array([__SVF_SHIFT__]);
const SINE = new Float32Array(4097);
for (let i = 0; i <= 4096; i++) SINE[i] = Math.sin(2 * Math.PI * i / 4096);
const semis = x => Math.pow(2, x / 12);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mtoh = m => 440 * Math.pow(2, (m - 69) / 12);
function lutInterp(lut, x) { const n = lut.length - 1; let i = Math.floor(x); if (i < 0) return lut[0]; if (i >= n) return lut[n]; const f = x - i; return lut[i] + (lut[i + 1] - lut[i]) * f; }

/* stmlib::Svf */
class Svf {
  constructor() { this.g = 0; this.r = 1; this.h = 1; this.s1 = 0; this.s2 = 0; }
  set(f, q) { f = clamp(f, 1e-5, 0.497); this.g = Math.tan(Math.PI * f); this.r = 1 / q; this.h = 1 / (1 + this.r * this.g + this.g * this.g); }
  lp(x) { const hp = (x - this.r * this.s1 - this.g * this.s1 - this.s2) * this.h, bp = this.g * hp + this.s1; this.s1 = this.g * hp + bp; const lp = this.g * bp + this.s2; this.s2 = this.g * bp + lp; return lp; }
  bp(x) { const hp = (x - this.r * this.s1 - this.g * this.s1 - this.s2) * this.h, bp = this.g * hp + this.s1; this.s1 = this.g * hp + bp; const lp = this.g * bp + this.s2; this.s2 = this.g * bp + lp; return bp; }
  reset() { this.s1 = this.s2 = 0; }
}

/* plaits::DelayLine */
class DelayLine {
  constructor(n) { this.n = n; this.b = new Float32Array(n); this.w = 0; this.m = n - 1; /* v1.797 PERF: n is always a power of two, so & m replaces % n */ }
  write(x) { this.b[this.w] = x; this.w = (this.w - 1) & this.m; }
  read(d) { const i = Math.floor(d), f = d - i, m = this.m; const a = this.b[(this.w + i) & m], b = this.b[(this.w + i + 1) & m]; return a + (b - a) * f; }
  readHermite(d) { const i = Math.floor(d), f = d - i, n = this.n, m = this.m, B = this.b, t = this.w + i + n;
    const xm1 = B[(t - 1) & m], x0 = B[t & m], x1 = B[(t + 1) & m], x2 = B[(t + 2) & m];
    const c = (x1 - xm1) * 0.5, v = x0 - x1, w = c + v, a = w + v + (x2 - x0) * 0.5, bn = w + a; return (((a * f) - bn) * f + c) * f + x0; }
  allpass(x, d, g) { d = Math.floor(d); const r = this.b[(this.w + d) & this.m]; const wv = x + g * r; this.write(wv); return -wv * g + r; }
  reset() { this.b.fill(0); this.w = 0; }
}

/* plaits::String (Karplus-Strong with dispersion / curved bridge) */
class MIString {
  constructor() { this.str = new DelayLine(1024); this.stretch = new DelayLine(256); this.damp = new Svf(); this.delay = 100; this.dn = 0; this.cb = 0; this.src = 0; this.o0 = 0; this.o1 = 0; this.dcx = 0; this.dcy = 0; this.pole = 1 - 20 / SR; this.loss = 1; this.p = {}; }
  reset() { this.str.reset(); this.stretch.reset(); this.damp.reset(); this.dn = 0; this.cb = 0; this.o0 = this.o1 = 0; this.src = 0; this.dcx = this.dcy = 0; }
  // control-rate setup for the next n samples
  setup(f0, nl, bright, damping, n) {
    const p = this.p; p.disp = nl > 0; const amt = Math.abs(nl);
    let delay = clamp(1 / f0, 4, 1020); let srcRatio = delay * f0; if (srcRatio >= 0.9999) { this.src = 1; srcRatio = 1; } p.srcRatio = srcRatio;
    let dc = Math.min(12 + damping * damping * 60 + bright * 24, 84); let df = Math.min(f0 * semis(dc), 0.499);
    if (damping >= 0.95) { const ti = 20 * (damping - 0.95); bright += ti * (1 - bright); df += ti * (0.4999 - df); dc += ti * (128 - dc); }
    this.damp.set(df, 0.5);
    const comp = lutInterp(LUT_SVF_SHIFT, dc);
    p.step = (delay * comp - this.delay) / Math.max(1, n * srcRatio);
    p.sp = amt * (2 - amt) * 0.225; p.sc = clamp((160 / SR) * delay, 1, 2.1);
    const ns = amt > 0.75 ? 4 * (amt - 0.75) : 0; p.na = ns * ns * 0.1; p.nf = 0.06 + 0.94 * bright * bright;
    p.bc = amt * amt * 0.01; p.apg = -0.618 * amt / (0.15 + amt);
  }
  tick(inp) {
    const p = this.p; this.src += p.srcRatio;
    if (this.src > 1) {
      this.src -= 1; this.delay += p.step; let d = this.delay, s;
      if (p.disp) { this.dn += p.nf * ((Math.random() - 0.5) - this.dn); d *= 1 + this.dn * p.na;
        const apd = d * p.sp, md = d - apd * (0.408 - p.sp * 0.308) * p.sc;
        if (apd >= 4 && md >= 4) { s = this.str.read(md); s = this.stretch.allpass(s, apd, p.apg); } else s = this.str.readHermite(d); }
      else { d *= 1 - this.cb * p.bc; s = this.str.readHermite(d); const v = Math.abs(s) - 0.025, sign = s > 0 ? 1 : -1.5; this.cb = (Math.abs(v) + v) * sign; }
      s += inp; if (s > 20) s = 20; else if (s < -20) s = -20;
      const y = s - this.dcx + this.pole * this.dcy; this.dcx = s; this.dcy = y; s = y;
      s = this.damp.lp(s) * this.loss;
      this.str.write(s); this.o1 = this.o0; this.o0 = s;
    }
    return this.o1 + (this.o0 - this.o1) * this.src;
  }
}

/* The pick. Built from rings::Plucker and elements::Exciter::ProcessPlectrum, adapted for a guitar:
   - Elements' plectrum: the pick first pushes the string a little the wrong way, holds it, then lets go (one sharp impulse).
   - Rings' plucker: a very short noise burst (the scrape of the pick) and a comb filter set by WHERE on the string the pick lands.
   Disco Dasco's change: Rings feeds the comb back (a ringing, resonant colour); here it is a plain subtract-the-echo comb,
   which leaves the gaps in the harmonics that a real pick position leaves (pick at 1/5 of the string: every 5th harmonic is weak). */
class Plucker {
  constructor() { this.comb = new DelayLine(256); this.rem = 0; this.cp = 8; this.cg = 0; this.hold = 0; this.imp = 0; this.amp = 0; this.nz = 0; this.len = 0; this.rs = 22222; }
  rnd() { this.rs = (this.rs * 1664525 + 1013904223) >>> 0; return this.rs / 4294967296; }
  /* f0 = pitch / sample rate, pos = pick position (0 bridge .. 1 middle), amp = impulse level, noise = scrape energy next to the impulse (1 = equal), holdS = samples the pick holds the string */
  trigger(f0, pos, amp, noise, holdS) {
    const ratio = pos * 0.9 + 0.05; let cp = ratio / f0; this.rem = Math.floor(cp); this.nz = amp * noise * Math.sqrt(3 / Math.max(1, cp)); while (cp >= 255) cp *= 0.5; this.cp = Math.max(2, cp);
    this.cg = -0.85; this.amp = amp; this.imp = -amp * (0.05 + 0.2 * this.rnd()); this.hold = Math.max(1, Math.round(holdS));
    this.len = Math.max(this.hold, this.rem) + Math.ceil(this.cp) + 96; this.comb.reset();
  }
  tick() {
    let x = this.imp; this.imp = 0;
    if (this.rem > 0) { this.rem--; x += this.nz * (2 * this.rnd() - 1); }
    if (this.hold > 0 && --this.hold === 0) x += this.amp;
    const y = x + this.cg * this.comb.read(this.cp); this.comb.write(x); return y;
  }
}

/* plaits::StringVoice: an exciter through an SVF into the string.
   Exciter = the plaits noise burst (bass), or the Plucker above when pos is set (guitar). */
class StringVoice {
  constructor() { this.s = new MIString(); this.ex = new Svf(); this.rem = 0; this.f0 = 0.01; this.bright = 0.5; this.damping = 0.7; this.structure = 0.3; this.accent = 0.8; this.pend = false; this.lossT = 1; this.exT = 0; this.aux = 0; this.pl = null; this.pos = 0.2; this.pnz = 0.25; this.phold = 0.002; this.pgain = 1; }
  pluck(f0, accent) { this.f0 = f0; this.accent = accent; this.pend = true; }
  setup(n) {
    const b = this.bright + 0.25 * this.accent * (1 - this.bright), d = this.damping + 0.25 * this.accent * (1 - this.damping);
    if (this.pend) { this.pend = false; const f = 4 * this.f0; const cut = Math.min(f * semis((b * (2 - b) - 0.5) * 72), 0.499); this.ex.set(cut, 0.5);
      if (this.pl) { this.rem = 0; /* impulse level follows the string length, so low and high strings come out equally loud (the noise burst did this by lasting one period) */
        this.pl.trigger(this.f0, this.pos, this.pgain * Math.sqrt(1 / this.f0), this.pnz, this.phold * SR); this.exT = this.pl.len; }
      else this.rem = Math.floor(1 / this.f0); }
    const st = this.structure, nl = st < 0.24 ? (st - 0.24) * 4.166 : (st > 0.26 ? (st - 0.26) * 1.35135 : 0);
    this.s.setup(this.f0, nl, b, d, n);
  }
  tick() { let x = 0;
    if (this.pl) { if (this.exT > 0) { this.exT--; x = this.ex.lp(this.pl.tick()); } }
    else { if (this.rem > 0) { this.rem--; x = 2 * Math.random() - 1; this.exT = 96; } if (this.exT > 0) { this.exT--; x = this.ex.lp(x); } else x = 0; }
    this.aux = x; this.s.loss += (this.lossT - this.s.loss) * 0.01; return this.s.tick(x); }
}

/* stmlib polyBLEP helpers */
const thisBlep = t => 0.5 * t * t, nextBlep = t => { t = 1 - t; return -0.5 * t * t; };
const nextIBlep = t => { const t1 = 0.5 * t, t2 = t1 * t1, t4 = t2 * t2; return 0.1875 - t1 + 1.5 * t2 - t4; }, thisIBlep = t => nextIBlep(1 - t);

/* plaits::VariableShapeOscillator (no sync): shape 0 = triangle, 0.5 = saw, 1 = square */
class VSO {
  constructor() { this.ph = Math.random(); this.next = 0; this.ppw = 0.5; this.high = false; this.sync = 1; this.cSh = NaN; this.cSq = 0; this.cTri = 0; this.cPw = NaN; this.cSu = 0; this.cSd = 0; }
  tick(freq, pw, shape) {
    if (freq >= 0.25) { freq = 0.25; pw = 0.5; } else pw = clamp(pw, freq * 2, 1 - 2 * freq);
    /* v1.425 the first sample: the random start phase may already be past the pulse edge. Saying so here stops a false edge correction
       (it came out hundreds of times too big: a loud click on the first note after every engine start, now and then) */
    if (this.sync) { this.sync = 0; this.ppw = pw; this.high = this.ph >= pw; }
    /* v1.471 the shape and pulse-width terms are only worked out again when they change (the same numbers, two divisions a sample saved) */
    if (shape !== this.cSh) { this.cSh = shape; this.cSq = Math.max(shape - 0.5, 0) * 2; this.cTri = Math.max(1 - shape * 2, 0); }
    if (pw !== this.cPw) { this.cPw = pw; this.cSu = 1 / pw; this.cSd = 1 / (1 - pw); }
    const sq = this.cSq, tri = this.cTri, su = this.cSu, sd = this.cSd;
    let ths = this.next; let next = 0; this.ph += freq;
    for (;;) {
      if (!this.high) { if (this.ph < pw) break; const t = (this.ph - pw) / (this.ppw - pw + freq), ts = (su + sd) * freq * tri;
        ths += sq * thisBlep(t); next += sq * nextBlep(t); ths -= ts * thisIBlep(t); next -= ts * nextIBlep(t); this.high = true; }
      if (this.high) { if (this.ph < 1) break; this.ph -= 1; const t = this.ph / freq, ts = (su + sd) * freq * tri;
        ths -= (1 - tri) * thisBlep(t); next -= (1 - tri) * nextBlep(t); ths += ts * thisIBlep(t); next += ts * nextIBlep(t); this.high = false; }
    }
    const ph = this.ph; let saw = ph; const square = ph < pw ? 0 : 1, triangle = ph < pw ? ph * su : 1 - (ph - pw) * sd;
    saw += (square - saw) * sq; saw += (triangle - saw) * tri; next += saw;
    this.ppw = pw; this.next = next; return 2 * ths - 1;
  }
}

/* rings::StringSynthOscillator: dark square (fundamental) or bright square (octaves), plus saw */
class SSO {
  constructor() { this.ph = Math.random(); this.next = 0; this.nextSaw = 0; this.fs = 0; this.high = this.ph >= 0.5; /* v1.425 see VSO */ }
  tick(inc, g, gs, dark) {
    if (inc >= 0.17) { g *= 1 - (inc - 0.17) * 12.5; if (inc >= 0.25) return 0; }
    let ths = this.next, thsS = this.nextSaw; this.next = 0; this.nextSaw = 0; this.ph += inc;
    if (!this.high && this.ph >= 0.5) { const t = (this.ph - 0.5) / inc; ths += thisBlep(t); this.next += nextBlep(t); this.high = true; }
    if (this.ph >= 1) { this.ph -= 1; const t = this.ph / inc, a = thisBlep(t), b = nextBlep(t); ths -= a; this.next -= b; thsS -= a; this.nextSaw -= b; this.high = false; }
    this.next += this.ph < 0.5 ? 0 : 1; this.nextSaw += this.ph;
    let s; const ic = inc * 2;
    if (dark) { const x = 4 * (ths - 0.5); this.fs += ic * (x - this.fs); s = this.fs; }
    else { const x = 2 * ths - 1; this.fs += ic * (x - this.fs); s = (x - this.fs) * 0.5; }
    return s * g + (2 * thsS - 1) * gs;
  }
}
/* rings string synth registrations (fundamental, octave, two octaves; square + saw each) */
const REG = [[1,0,0,0,0,0],[1,1,0,0,0,0],[1,0,1,0,0,0],[1,.1,0,0,1,0],[1,.5,1,0,1,0],[1,1,1,1,1,1],[0,1,1,1,1,0],[0,.5,1,0,1,0],[0,0,1,0,1,0],[0,0,0,0,1,0],[0,0,0,0,0,1]];
function registration(r, out) { r = r >= 0 && r <= 1 ? r : 0.6; /* never trust the caller: a missing value used to stop the engine */ r *= 10 - 0.001; const i = Math.floor(r), f = r - i; let tot = 0; for (let k = 0; k < 6; k++) { out[k] = REG[i][k] + (REG[i + 1][k] - REG[i][k]) * f; tot += out[k]; } for (let k = 0; k < 6; k++) out[k] /= tot; }

/* rings::Ensemble (three modulated taps per side) */
class Ensemble {
  constructor() { this.L = new Float32Array(4096); this.R = new Float32Array(4096); this.w = 0; this.p1 = 0; this.p2 = 0; this.amount = 0.6; this.depth = 0.6 * 128; this.k = SR / 48000; this.ol = 0; this.or = 0; this.c = 0; }
  set(amount, depth) { this.amount = amount; this.depth = depth * 128; }
  tick(l, r) {
    if ((this.c = (this.c + 1) & 31) === 0 || this.d1 === undefined) {
      this.p1 += 32 * 1.57e-05 / this.k; if (this.p1 >= 1) this.p1 -= 1; this.p2 += 32 * 1.37e-04 / this.k; if (this.p2 >= 1) this.p2 -= 1;
      const q1 = Math.floor(this.p1 * 4096), q2 = Math.floor(this.p2 * 4096), a = this.depth, b = this.depth * 0.1, k = this.k;
      this.d1 = (SINE[q1 & 4095] * a + SINE[q2 & 4095] * b + 1024) * k; this.d2 = (SINE[(q1 + 1365) & 4095] * a + SINE[(q2 + 1365) & 4095] * b + 1024) * k; this.d3 = (SINE[(q1 + 2730) & 4095] * a + SINE[(q2 + 2730) & 4095] * b + 1024) * k;
    }
    const L = this.L, R = this.R, w = this.w = (this.w - 1 + 4096) & 4095; L[w] = l; R[w] = r;
    let p = w + this.d1, i = p | 0, f = p - i; const l1 = L[i & 4095] + (L[(i + 1) & 4095] - L[i & 4095]) * f, r1 = R[i & 4095] + (R[(i + 1) & 4095] - R[i & 4095]) * f;
    p = w + this.d2; i = p | 0; f = p - i; const l2 = L[i & 4095] + (L[(i + 1) & 4095] - L[i & 4095]) * f, r2 = R[i & 4095] + (R[(i + 1) & 4095] - R[i & 4095]) * f;
    p = w + this.d3; i = p | 0; f = p - i; const l3 = L[i & 4095] + (L[(i + 1) & 4095] - L[i & 4095]) * f, r3 = R[i & 4095] + (R[(i + 1) & 4095] - R[i & 4095]) * f;
    const dry = 1 - this.amount * 0.5;
    this.ol = 0.33 * (l1 + l2 + r3) * this.amount + l * dry; this.or = 0.33 * (r1 + r2 + l3) * this.amount + r * dry;
  }
}

/* envelope (Disco Dasco): exponential attack/decay/sustain/release, levels per sample */
class Env {
  constructor() { this.v = 0; this.stage = 0; this.a = 0.01; this.d = 0.2; this.s = 0.7; this.r = 0.2; this.peak = 1; }
  on(a, d, s, r, peak) { this.a = a; this.d = d; this.s = s; this.r = r; this.peak = peak == null ? 1 : peak; this.stage = 1; this.ka = 1 - Math.exp(-1 / (Math.max(a, 0.0005) * SR / 2.5)); this.kd = 1 - Math.exp(-1 / (Math.max(d, 0.001) * SR / 3)); }
  off() { if (this.stage) { this.stage = 3; this.kr = 1 - Math.exp(-1 / (Math.max(this.r, 0.002) * SR / 3)); } }
  tick() { const st = this.stage;
    if (st === 1) { this.v += (this.peak * 1.15 - this.v) * this.ka; if (this.v >= this.peak) { this.v = this.peak; this.stage = 2; } }
    else if (st === 2) this.v += (this.s * this.peak - this.v) * this.kd;
    else if (st === 3) { this.v -= this.v * this.kr; if (this.v < 1e-5) { this.v = 0; this.stage = 0; } }
    return this.v; }
}

/* ---------- voices ---------- */
const BASSM = { finger: { b: .35, st: .3, damp: .78, open: 5, q: .8, top: .42, v: .55 }, pick: { b: .62, st: .32, damp: .8, open: 8, q: 1.1, top: .55, v: .52 }, slap: { b: .9, st: .36, damp: .82, open: 14, q: 2.6, top: .68, v: .5 } };
/* bass envelopes per tone: attack, decay, sustain, filter-envelope decay */
let BPM = 120; /* the groove's tempo, sent with cfg: the WOBBLE bass locks its filter to it */
const BENV = { flat: [.004, .25, .55, .08] /* v1.429 FLATWOUND */, seq: [.002, .16, .4, .08], wobble: [.004, .4, .85, .25], sh101: [.002, .18, .45, .09], boogie: [.004, .35, .7, .16], obx: [.008, .4, .75, .35], muted: [.002, .12, .2, .05], sync: [.003, .3, .6, .25], odyssey: [.003, .3, .6, .2], round: [.006, .3, .65, .1], steel: [.003, .3, .65, .1], moog: [.003, .3, .65, .18], fm: [.003, .18, .45, .1], saw: [.003, .25, .6, .2], juno: [.004, .35, .7, .22], organ: [.004, .1, 1, .05], taurus: [.012, .6, .7, .45], sub: [.004, .35, .85, .08] };
/* v1.429 BASS STRINGS (BASS A/B in dev mode; FLATWOUND always): the guitar's ideas on a bass. Four modelled strings (E A D G), each note on the
   string a bassist would use (it stays on the string it is on while the note is within 9 frets), plucked by the guitar's Plucker: a finger near the
   neck (round, thumpy) or a pick near the bridge (clacky). A hard note starts a few cents sharp and settles (the string stretched), a note that ends
   gets the soft thump of the fretting hand, and a short comb is the pickup (P-bass in the middle: the honk; a bridge pickup: tighter).
   The body, sub and levels of each bass sound stay as they were: only its string layer is new */
/* v1.433 Wim compared them: the new strings won on FINGER P-BASS, PICK BASS and SLAP, so they are the sound now (BASS_MODE 1).
   MUTED PICK keeps its old sound; the new one with its string in front is a sound of its own, REAL MUTED PICK ('mutedx').
   COMPARE (dev) can still switch back: 0 = old, 2 = string in front */
let BASS_MODE = 1,
  BS_MIX = 1,
  BS_PG = 0.5; /* the pluck's level, matched so each bass sound keeps its old loudness */
const BS_OPEN = [28, 33, 38, 43];
class BassStrings {
  constructor() { this.st = BS_OPEN.map(() => { const v = new StringVoice(); v.pl = new Plucker(); v.on = false; v.quiet = 0; v.fb = 0.001; v.bend = 0; return v; }); this.cur = -1; this.pu = new DelayLine(128); this.puD = 15; this.puG = 0; this.nz = 0; this.nzA = 0; this.nf = new Svf(); this.nf.set(260 / SR, 0.7); this.rs = 4711; }
  rnd() { this.rs = (this.rs * 1664525 + 1013904223) >>> 0; return this.rs / 4294967296; }
  string(m) { if (this.cur >= 0 && m >= BS_OPEN[this.cur] && m - BS_OPEN[this.cur] <= 9) return this.cur; let k = 0; for (let i = 0; i < 4; i++) if (m >= BS_OPEN[i]) k = i; return k; }
  rig(T, P) { const R = { b: P.b, st: P.st, damp: P.damp, pos: 0.32, nz: 0.12, hold: 0.004, sus: 1.4, puD: 0.35, puG: 0.28 };
    if (P === BASSM.pick) Object.assign(R, { pos: 0.12, nz: 0.35, hold: 0.001, sus: 1.1, puD: 0.22, puG: -0.3 });
    if (P === BASSM.slap) Object.assign(R, { pos: 0.08, nz: 0.5, hold: 0.0005, sus: 0.9, puD: 0.22, puG: -0.25 });
    if (T === 'muted') Object.assign(R, { b: 0.3, st: 0.28, damp: 0.42, sus: 0.12 });
    if (T === 'flat') Object.assign(R, { b: 0.22, st: 0.25, damp: 0.5, pos: 0.36, nz: 0.06, hold: 0.005, sus: 0.4, puD: 0.4, puG: 0.34 });
    return R; }
  on(m, hz, vel, T, P, ghost, br) {
    const k = this.string(m), v = this.st[k], R = this.rig(T, P);
    if (this.cur >= 0 && this.cur !== k) { const o = this.st[this.cur]; o.lossT = Math.exp(-1 / (0.025 * (o.hzN || 60))); }
    this.cur = k; this.puD = Math.max(1, R.puD * SR / 1000); this.puG = R.puG;
    const fret = m - BS_OPEN[k];
    v.bright = Math.min(0.95, (R.b * (0.88 + 0.04 * k) + fret * 0.006) * (br || 1)); v.damping = ghost ? 0.3 : R.damp; v.structure = R.st;
    v.pos = R.pos; v.pnz = R.nz; v.phold = R.hold; v.pgain = BS_PG; v.hzN = hz;
    v.s.loss = 1; v.lossT = ghost ? 0.9 : Math.exp(-1 / (R.sus * hz));
    v.fb = hz / SR; v.bend = ghost ? 0 : vel > 1 ? 0.0045 : 0.0018;
    v.pluck(v.fb * (1 + v.bend), ghost ? 0.25 : Math.min(1, 0.55 + 0.35 * vel)); v.setup(64); v.on = true; v.quiet = 0; }
  glide(f0) { const v = this.st[this.cur]; if (v) v.fb = f0; }
  off(ring) { const v = this.st[this.cur]; if (!v || !v.on) return; v.lossT = Math.exp(-1 / ((ring || 0.03) * (v.hzN || 60))); this.nz = Math.round(0.006 * SR); this.nzA = 0.05; }
  setup(n) { for (const v of this.st) if (v.on) { v.f0 = v.fb * (1 + v.bend); if (v.bend > 1e-5) v.bend *= 0.93; v.setup(n); } }
  quiet() { return this.nz <= 0 && !this.st.some(v => v.on); }
  tick() { let y = 0;
    for (const v of this.st) { if (!v.on) continue; const x = v.tick(); y += x; if (Math.abs(x) < 1e-4 && v.exT <= 0) { if (++v.quiet > 4096) { v.on = false; v.quiet = 0; v.s.reset(); } } else v.quiet = 0; }
    if (this.nz > 0) { this.nz--; y += this.nf.lp((this.rnd() * 2 - 1) * this.nzA); }
    if (this.puG) { this.pu.write(y); y += this.puG * this.pu.read(this.puD); }
    return y; }
}
class BassVoice {
  constructor() { this.bk = 1; this.tone = 'round'; this.osc2 = new VSO(); this.f2 = new Svf(); this.mph = 0; this.sv = new StringVoice(); this.osc = new VSO(); this.f = new Svf(); this.env = new Env(); this.fenv = new Env(); this.hz = 110; this.target = 110; this.sub = 0; this.mode = 'finger'; this.vel = 1; this.ghost = false; this.cnt = 0; this.bs = new BassStrings(); }
  v2() { const T = this.tone; return T === 'muted' ? !!this.strong : T === 'flat' || (T !== 'sub' && BASS_MODE > 0); }
  on(m, vel, mode, slide, ghost, tone, br, body) {
    this.br = br || 1;
    this.bk = body ? 1.6 : 1; /* BASS BODY (43b-touch.js, BODY_OFF): every tone's filter sits 1.6x higher, so the string's own overtones (200 Hz-1 kHz) carry the line; 1 = as before */ /* TOUCH (43b-touch.js): the note's brightness, 1 = as before */
    if (tone) { this.strong = tone === 'mutedx' ? 1 : 0; this.tone = tone === 'mutedx' ? 'muted' : tone; } const P = BASSM[mode] || BASSM.finger; this.P = P; this.mode = mode; this.vel = vel; this.ghost = ghost; this.target = mtoh(m);
    if (slide && this.env.stage) { this.slide = true; return; }
    this.slide = false; this.wph = 0; this.hz = this.target; const T = this.tone, E = BENV[T] || BENV.round; this.env.on(E[0], ghost ? 0.04 : E[1], ghost ? 0 : E[2], 0.05, ghost ? 0.4 : 1); this.fenv.on(0.001, ghost ? 0.03 : E[3], 0, 0.05); if (this.dec && !ghost) { const M = { att: 0, dec: this.dec }; EMOD(this.env, M, 1); EMOD(this.fenv, M, 0); } this.mph = 0;
    this.sv.bright = Math.min(0.95, P.b * this.br); this.sv.structure = P.st; this.sv.damping = ghost ? 0.3 : P.damp; this.sv.lossT = ghost ? 0.9 : 1; this.sv.s.loss = 1; if (T === 'muted') { this.sv.damping = 0.42; this.sv.bright = 0.3 * this.br; this.sv.structure = 0.28; } this.sv.pluck(this.hz / SR, ghost ? 0.2 : 0.8); this.sv.f0 = this.hz / SR; this.sv.setup(64); this.sp = 0;
    if (this.v2() && T !== 'sub') this.bs.on(m, this.hz, vel, T, P, ghost, this.br);
  }
  off() { const y = this.ghost ? 0 : this.dec || 0, ring = 0.03 * Math.pow(40, y); /* the fretting hand lets the string ring on */ this.env.off(); this.sv.lossT = Math.exp(-1 / (ring * this.hz)); if (this.v2()) this.bs.off(ring); }
  setup(n) { if (this.v2()) { this.bs.glide(this.hz / SR); this.bs.setup(n); return; } if (this.tone === 'steel' || this.tone === 'muted') { this.sv.f0 = this.hz / SR; this.sv.setup(n); } }
  tick() {
    const T = this.tone;
    const V2 = this.v2();
    if (T !== 'steel' && T !== 'muted' && !this.env.stage && !(V2 && !this.bs.quiet())) return 0;
    if ((T === 'steel' || T === 'muted') && !this.env.stage && this.env.v === 0 && (V2 ? this.bs.quiet() : Math.abs(this.sv.s.o0) < 1e-5)) return 0;
    if (this.hz !== this.target) { this.hz += (this.target - this.hz) * 0.004; if (Math.abs(this.hz - this.target) < 0.05) this.hz = this.target; }
    const P = this.P || BASSM.finger, f0 = this.hz / SR, fe = this.fenv.tick() * (this.br || 1), e = this.env.tick();
    this.sub += f0; if (this.sub >= 1) this.sub -= 1; const sub = SINE[Math.floor(this.sub * 4096)];
    if (T === 'sh101') { /* Roland SH-101: saw with a square sub-oscillator an octave down, one resonant filter, snappy envelope */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (1.6 + 13 * fe)), 2.4);
      const x = this.osc.tick(f0, 0.5, 0.5) * 0.65 + this.osc2.tick(f0 * 0.5, 0.5, 1.0) * 0.45;
      return (this.f.lp(x) * 0.8 + sub * 0.25) * e * this.vel * 0.62; }
    if (T === 'boogie') { /* boogie Minimoog: three oscillators, 24 dB ladder-ish low-pass, rubbery filter envelope, a little drive */
      if ((this.cnt++ & 15) === 0) { const c = Math.min(0.45, f0 * this.bk * (1.2 + 7.5 * fe)); this.f.set(c, 1.3); this.f2.set(c, 1.3); }
      const x = this.osc.tick(f0, 0.5, 0.5) + this.osc2.tick(f0 * 1.004, 0.5, 0.0) * 0.8 + sub * 0.5;
      return Math.tanh(this.f2.lp(this.f.lp(x)) * 1.4) * 0.8 * e * this.vel * 0.62; }
    if (T === 'obx') { /* Oberheim OB-X: two wide-detuned saws through a soft 12 dB filter that opens slowly, warm and fat */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (2.6 + 4.5 * fe)), 0.75);
      const x = this.osc.tick(f0 * 1.0035, 0.5, 0.5) + this.osc2.tick(f0 * 0.9965, 0.5, 0.5);
      return (Math.tanh(this.f.lp(x) * 0.9) * 0.7 + sub * 0.45) * e * this.vel * 0.6; }
    if (T === 'sync') { /* hard-sync growl: a slave saw reset by the root, its ratio swept by the envelope (space disco, Italo) */
      const pm = this.sub; if (this.lastM != null && pm < this.lastM) this.sp = 0; this.lastM = pm;
      this.sp += f0 * (1.4 + 2.8 * fe); this.sp -= Math.floor(this.sp); const sl = this.sp * 2 - 1;
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.42, f0 * this.bk * 11), 0.8);
      return (this.f.lp(sl) * 0.5 + sub * 0.5) * e * this.vel * 0.7; }
    if (T === 'odyssey') { /* ARP Odyssey (Cerrone's Supernature synth): saw through a resonant 2-pole with a fast envelope and a breath of noise */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (1.3 + 10 * fe)), 3.6);
      const x = this.osc.tick(f0, 0.5, 0.5) + (Math.random() * 2 - 1) * 0.04 * fe;
      return (this.f.lp(x) * 0.55 + sub * 0.4) * e * this.vel * 0.65; }
    if (T === 'seq') { /* SEQUENCER BASS: a bright saw with a square an octave up through a 24 dB filter with a very fast envelope: every note clicks open and shuts again */
      if ((this.cnt++ & 15) === 0) { const c = Math.min(0.45, f0 * this.bk * (1.2 + 16 * fe * fe)); this.f.set(c, 1.6); this.f2.set(c, 0.75); }
      const x = this.osc.tick(f0, 0.5, 0.5) + this.osc2.tick(f0 * 2.004, 0.5, 1.0) * 0.3;
      return (this.f2.lp(this.f.lp(x)) * 0.7 + sub * 0.35) * e * this.vel * 0.55; }
    if (T === 'moog') { /* saw + square through a 24 dB low-pass with a filter envelope */
      if ((this.cnt++ & 15) === 0) { const c = Math.min(0.45, f0 * this.bk * (1.4 + 9 * fe)); this.f.set(c, 0.75); this.f2.set(c, 0.75); }
      const x = this.osc.tick(f0, 0.5, 0.5) + this.osc2.tick(f0 * 1.003, 0.5, 1.0) * 0.6;
      return (this.f2.lp(this.f.lp(x)) * 0.75 + sub * 0.35) * e * this.vel * 0.55; }
    if (T === 'round') { /* finger-style electric bass body: sine + soft triangle, gently filtered */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (2.2 + 3 * fe)), 0.6);
      /* v1.429 BASS A/B: a soft finger-plucked string over the round body (the body stays as it was) */
      return (sub * (this.bk > 1 ? 0.88 : 0.75) + this.f.lp(this.osc.tick(f0, 0.5, this.bk > 1 ? 0.4 : 0.0)) * 0.45) * e * this.vel * 0.9 + (V2 ? this.bs.tick() * 0.2 * (this.bk > 1 ? 2.5 : 1) * BS_MIX * this.vel : 0); } /* BASS BODY: the body morphs toward a saw (its 2nd-5th harmonics), the finger string 2.5x */
    if (T === 'flat') { /* v1.429 FLATWOUND: the round body, darker and shorter, with a dull flatwound string on it (the 70s soul and disco bass) */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (1.8 + 2 * fe)), 0.6);
      return (sub * 0.7 + this.f.lp(this.osc.tick(f0, 0.5, this.bk > 1 ? 0.3 : 0.0)) * 0.5) * e * this.vel * 0.88 + this.bs.tick() * 0.3 * (this.bk > 1 ? 2 : 1) * BS_MIX * this.vel; }
    if (T === 'fm') { /* plucky two-operator FM bass over a sine sub */
      this.mph += f0; if (this.mph >= 1) this.mph -= 1; const idx = 0.25 + 2.2 * fe;
      const mod = SINE[Math.floor(this.mph * 4096)] * idx; let ph = this.sub + mod / (2 * Math.PI); ph -= Math.floor(ph);
      return (SINE[Math.floor(ph * 4096)] * 0.7 + sub * 0.4) * e * this.vel * 0.85; }
    if (T === 'saw') { /* Italo: one bright saw through a 12 dB filter with a snappy envelope */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (2 + 14 * fe)), 0.9);
      return (this.f.lp(this.osc.tick(f0, 0.5, 0.5)) * 0.8 + sub * 0.3) * e * this.vel * 0.6; }
    if (T === 'juno') { /* Juno-style pulse with a square sub an octave down */
      if ((this.cnt++ & 15) === 0) this.f.set(Math.min(0.45, f0 * this.bk * (3 + 5 * fe)), 0.6);
      const x = this.osc.tick(f0, 0.35, 1.0) * 0.6 + this.osc2.tick(f0 * 0.5, 0.5, 1.0) * 0.5;
      return (this.f.lp(x) + sub * 0.25) * e * this.vel * 0.55; }
    if (T === 'wobble') { /* v1.0 WOBBLE: a saw with a square an octave down through a resonant filter that closes and opens again every 8th note, locked to the tempo.
         It starts open on every note (so short notes still speak) and wobbles while a note is held */
      this.wph = (this.wph || 0) + BPM / 30 / SR; const l = 0.5 + 0.5 * Math.cos(6.2831853 * this.wph);
      if ((this.cnt++ & 15) === 0) { const c = Math.min(0.45, f0 * this.bk * (1.5 + 8 * l + 3 * fe)); this.f.set(c, 1.5); this.f2.set(c, 0.8); }
      const x = this.osc.tick(f0, 0.5, 0.5) * 0.8 + this.osc2.tick(f0 * 0.5, 0.5, 1.0) * 0.45;
      return (Math.tanh(this.f2.lp(this.f.lp(x)) * 1.5) * 0.7 + sub * 0.4) * e * this.vel * 0.6; }
    if (T === 'organ') { /* M1-style house organ bass: drawbar sines 1, 2, 3, 4 with a key click */
      this.op = this.op || [0, 0, 0]; let y = sub; const dr = [0.55, 0.3, 0.22];
      for (let k = 0; k < 3; k++) { this.op[k] += f0 * (k + 2); this.op[k] -= Math.floor(this.op[k]); y += SINE[Math.floor(this.op[k] * 4096)] * dr[k]; }
      return Math.tanh(y * 0.9 + fe * 0.15 * (Math.random() * 2 - 1)) * e * this.vel * 0.7; }
    if (T === 'taurus') { /* Moog Taurus pedals: two detuned saws, deep, slow filter */
      if ((this.cnt++ & 15) === 0) { const c = Math.min(0.45, f0 * this.bk * (1.6 + 4 * fe)); this.f.set(c, 1.1); this.f2.set(c, 1.1); }
      const x = this.osc.tick(f0, 0.5, 0.5) + this.osc2.tick(f0 * 1.006, 0.5, 0.5);
      return (this.f2.lp(this.f.lp(x)) * 0.6 + sub * 0.55) * e * this.vel * 0.6; }
    if (T === 'sub') { /* deep house sub: sine with a touch of drive for small speakers */
      return Math.tanh(sub * 1.7) / Math.tanh(1.7) * e * this.vel * 0.9; }
    if (T === 'muted') { /* palm-muted pick bass: thumpy body, the string choked almost at once (nu-disco, Chic-style picking) */
      if ((this.cnt++ & 15) === 0) { this.f.set(Math.min(0.45, f0 * this.bk * (1.8 + 4 * fe)), 0.9); this.sv.f0 = f0; }
      const body = this.f.lp(this.osc.tick(f0, 0.5, 0.3)) * 0.7;
      return (body + sub * 0.6) * e * this.vel * 0.62 + (V2 ? this.bs.tick() * (this.strong ? 1.58 : Math.sqrt(BS_MIX)) : this.sv.tick()) * 0.32 * this.vel * (this.ghost ? 0.4 : 1); }
    /* steel: round body with the plucked steel string on top */
    if ((this.cnt++ & 15) === 0) { this.f.set(Math.min(0.45, f0 * this.bk * (2.2 + (P.open - 2.2) * fe)), P.q); this.sv.f0 = f0; }
    const body = this.f.lp(this.osc.tick(f0, 0.5, 0.5)) * 0.8;
    const top = V2 ? this.bs.tick() * (this.ghost ? 0.15 : P.top * 0.6) : this.sv.tick() * (this.ghost ? 0.15 : P.top * 0.6) + (this.sv.aux || 0) * 0.08;
    return (body + sub * 0.55) * e * this.vel * P.v + top * this.vel;
  }
}
class ChankVoice { // Chic-style rhythm guitar on 5 Rings strings. Strokes: R ring, m palm-muted, d dead (fret-hand muted scratch)
  constructor() { this.st = []; for (let i = 0; i < 5; i++) { const v = new StringVoice(); v.bright = 0.85; v.structure = 0.27; v.damping = 0.72; v.plk = v.pl = new Plucker(); v.plk.rs = 777 + i * 9131; this.st.push(v); } this.q = []; this.cnt = 0; this.pan = [.22, .38, .5, .62, .78]; this.l = 0; this.r = 0;
    this.nz = 0; this.nzA = 0; this.nzF = new Svf(); this.nzF.set(2600 / SR, 1.4); this.pk = 0; this.pkA = 0; this.pkF = new Svf(); this.pkF.set(4300 / SR, 0.9); this.rs = 1234567; this.G = { b: 0.88, mb: 0.7, damp: 0.78, ring: 0.16, mute: 0.035, st: 0.27, pos: 0.2, pnz: 0.25, pgain: 0.42, bend: 1, tune: 1 }; this.cents = [-3, 2, -1.5, 3, -2]; /* no guitar is perfectly in tune with itself */ }
  rnd() { this.rs = (this.rs * 1664525 + 1013904223) >>> 0; return this.rs / 4294967296; }
  strum(notes, kind, up, vel, frame, len, br, gd) {
    br = br || 1; const pkG = gd ? 0.85 : 1; /* GUITAR DOWN (43b-touch.js, GDOWN_OFF): strings 20 % less bright (br carries the 0.8), pick click about -3.4 dB */ /* TOUCH (43b-touch.js): this stroke's brightness, 1 = as before */
    kind = kind === true ? 'R' : kind === false ? 'm' : (kind || 'm'); vel = vel == null ? 1 : vel;
    /* v1.0 LINE note: one string that rings for its own length (single-note lines) */
    let ringT = null; if (kind === 'l') { notes = [notes[notes.length - 1]]; kind = 'R'; ringT = Math.max(0.06, Math.min(1.2, len || 0.2)); vel *= 1.6; }
    if (kind === 'n') { notes = [notes[notes.length - 1]]; kind = 'm'; vel *= 2.1; } else if (kind === 'r') { notes = notes.slice(-3); kind = 'R'; }
    /* BATCH 4 (3c): a ringing stroke the page marked with an explicit length (GEN.chank's
       e.ring on the RING-family cards) rings for that length instead of the patch's short
       G.ring mute — the fretting hand lands when the ring is over, not at ~0.16 s */
    if (kind === 'R' && len && ringT == null) ringT = Math.max(0.06, Math.min(2.5, len));
    let ord = up ? notes.slice().reverse() : notes; if (up && kind !== 'R') ord = ord.slice(0, 3); // upstrokes catch the top strings
    /* v0.188 STRUM: a harder stroke is a faster sweep; upstrokes are quicker and lighter; every string lands a little unevenly;
       a ringing downstroke first brushes a muted low string, like a real rhythm player */
    const base = (kind === 'R' ? 0.0085 : kind === 'm' ? 0.0055 : 0.0035) * (up ? 0.72 : 1) * (1.2 - 0.35 * Math.min(1, vel));
    let at = frame;
    if (kind === 'R' && !up && notes.length) { this.q.push({ at, k: 0, m: notes[0] - 5, kind: 'd', v: vel * 0.28, br }); at += Math.round(base * 0.9 * SR); }
    ord.forEach((m, i) => { const sv = vel * (0.84 + 0.26 * this.rnd()) * (1 - i * (up ? 0.07 : 0.05)); this.q.push({ at: at + Math.round((i * base + (i ? (this.rnd() - 0.5) * 0.0022 : 0)) * SR), k: (up ? 4 - i : i + 1) % 5, m, kind, v: sv, ringT, up, br }); });
    this.nz = Math.round((kind === 'd' ? 0.022 : kind === 'R' ? 0.012 : 0.008) * SR); this.nzA = (kind === 'd' ? 0.5 : 0.22) * vel;
    /* v1.0 PICK: a 3 ms bright click of the plectrum on the strings, harder on full strums */
    this.pk = Math.round(0.003 * SR); this.pkA = (kind === 'R' ? 0.42 : kind === 'd' ? 0.3 : 0.32) * vel * (this.G.pick != null ? this.G.pick : 1) * br * pkG;
  }
  tick(frame) {
    if (this.q.length) for (let j = this.q.length - 1; j >= 0; j--) { const e = this.q[j]; if (frame >= e.at) { const v = this.st[e.k], hz = mtoh(e.m), R = e.kind === 'R', D = e.kind === 'd';
      const G = this.G; v.structure = G.st; v.bright = Math.min(0.98, (R ? G.b : D ? 0.95 : G.mb * 0.86) * (e.br || 1)); v.damping = R ? G.damp : 0.52; /* v1.0: palm mutes are darker and thud more */ v.s.loss = 1;
      /* PICK (Rings plucker + Elements plectrum): where the pick lands moves a little on every stroke and sits nearer the bridge on upstrokes; muted and dead strokes are scrapier and let go sooner. pos 0 = the old noise-burst pluck */
      v.pl = G.pos > 0 ? v.plk : null; if (v.pl) { v.pos = clamp(G.pos + (this.rnd() - 0.5) * 0.06 - (e.up ? 0.03 : 0), 0.05, 0.6); v.pnz = (G.pnz != null ? G.pnz : 0.25) * (R ? 1 : D ? 2.6 : 1.5); v.phold = R ? 0.002 : D ? 0.0006 : 0.0012; v.pgain = (G.pgain != null ? G.pgain : 1) * (D ? 0.7 : 1); }
      v.lossT = Math.exp(-1 / ((R ? (G.sus || 0.9) : D ? 0.006 : 0.04) * hz)); /* v1.0: a ringing string sustains like an electric guitar */
      /* BEND: a string picked hard starts a few cents sharp and settles in about 40 ms (the pick stretches it) */ v.fb = hz * Math.pow(2, this.cents[e.k] * (TUNE_TIGHT ? 0 : G.tune || 0) / 1200) / SR; v.bend = (G.bend || 0) * (R ? 0.004 : 0.002) * Math.min(1, e.v); v.wasR = R; v.f0 = v.fb * (1 + v.bend); v.pluck(v.f0, Math.min(1, (R ? 0.95 : D ? 0.5 : 0.62) * e.v)); v.quiet = 0; v.setup(128);
      v.muteAt = frame + Math.round((R ? (e.ringT != null ? e.ringT : G.ring) : D ? 0.009 : G.mute) * SR); v.hz = hz; v.g = D ? 0.55 * e.v : e.v; this.q.splice(j, 1); } }
    let l = 0, r = 0;
    for (let k = 0; k < 5; k++) { const v = this.st[k]; if (!v.hz) continue; if (v.muteAt && frame >= v.muteAt) { v.lossT = Math.exp(-1 / (0.012 * v.hz)); v.muteAt = 0; /* the fretting hand landing on a ringing string makes a tiny 'tk' */ if (v.wasR && this.nz <= 0) { this.nz = Math.round(0.005 * SR); this.nzA = 0.05 * (v.g || 1); } }
      const x = (v.tick() + (v.aux || 0) * 0.25) * (v.g || 1); l += x * (1 - this.pan[k]); r += x * this.pan[k];
      if (!v.muteAt && v.rem === 0 && Math.abs(x) < 1e-4) { if (++v.quiet > 2048) { v.hz = 0; v.quiet = 0; v.s.reset(); } } else v.quiet = 0; }
    if (this.pk > 0) { this.pk--; const c = this.pkF.bp(2 * this.rnd() - 1) * this.pkA; this.pkA *= 0.982; l += c * 0.5; r += c * 0.5; }
    if (this.nz > 0) { this.nz--; const n = this.nzF.bp(2 * this.rnd() - 1) * this.nzA; this.nzA *= 0.9993; l += n * 0.5; r += n * 0.5; }
    this.l = l; this.r = r;
  }
  setup(n) { for (const v of this.st) if (v.hz) { if (v.bend > 1e-5) { v.f0 = v.fb * (1 + v.bend); v.bend *= 0.93; } v.setup(n); } }
}
/* v1.429 STRINGS A/B (dev, dd_strv2): the orchestral strings (PHILLY STRINGS, HIGH VIOLINS) as bowed players instead of an organ of footages.
   Each player is one bright saw (a bowed string is close to a saw; the 4' and 2' octaves were what made it an organ, and dropping them pays for the rest),
   its pitch wanders a few cents and back on its own (a player's intonation, not a fixed detune), the tone opens with the bow (SWELL on every note),
   and the bow's scrape is made here, one filtered noise per line note, instead of three Web Audio nodes per note */
let STR_V2 = true; /* v1.433 the new bowed strings are the sound now (HIGH VIOLINS won, PHILLY STRINGS sounded the same and costs less) */
let HS_SNAP = false; /* wrongness-fixes batch: when the page posts hsSnap (the default), StrVoice starts every hs note ON its pitch instead of gliding in from the previous note (60 ms) — the hunt's audio proof: every strings note started on the previous pitch, up to 3.1 st off. STRGLIDE_OLD (TODAY strsnap-start) restores the glide. */
/* TUNING TEST (Wim 2026-12-17: grooves sound "almost there but not quite, note wise" / "out of tune"): the page posts
   tight in cfg. While it is on, the deliberate pitch imprecision of the voices is off: the strings players' intonation
   walk and the section's per-player detune (3-9 cents each way), and the guitar's hard-pick bend. Vibrato and a
   patch's own unison detune stay. Default off = the shipped, "human" tuning. */
let TUNE_TIGHT = false;
let VIBTAP_ON = true; /* STRINGS VIBRATO TAPER (ear-ratified 2026-12-16 on the item2b bench pair): the page posts vibTap in cfg — VIBTAP_OLD (TODAY str-vib-taper) posts it off and the strings vibrato is the pre-taper full depth at every pitch */
const VIBTAP = m => m <= 80 ? 1 : m >= 89 ? 0.5 : 1 - 0.5 * (m - 80) / 9; /* the taper law: depth 1 at MIDI 80 and below, falling linearly to 0.5 at MIDI 89 and above (0.78 at C6/84, 0.5 at F6/89) */
const ORC_G = 0.5; /* the single saw, matched to the old registration's loudness */
class StrVoice { // rings string-synth voice: fundamental + 2 octaves
  constructor() { this.o = [new SSO(), new SSO(), new SSO()]; this.env = new Env(); this.amp = new Float32Array(6); this.hz = 220; this.target = 220; this.bend = 0; this.bendT = 0; this.bk = 0; this.vib = 0; this.vibPh = Math.random(); this.age = 0; this.pan = 0.5; this.gain = 1; this.vibDepth = 0; this.vibRate = 5.2; this.det = 0; this.sw = 0; this.lpz = 0; }
  on(m, a, d, s, r, reg, gain, glide, orc) { if (HS_SNAP) glide = false; this.sw = 0; this.lpz = 0; this.target = mtoh(m); if (!glide || !this.env.stage) this.hz = this.target; this.glide = glide ? 1 - Math.exp(-1 / (0.06 * SR)) : 1; this.env.on(a, d, s, r); this.gain = gain; this.bend = 0; this.bendT = 0; this.age = 0;
    this.orc = orc ? 1 : 0; this.nz = 0; if (orc) { this.amp.fill(0); this.amp[1] = 1; this.gain = gain * ORC_G; this.sw = 1; if (this.dn == null) { this.dn = 0; this.dt = 0; } } else registration(reg, this.amp); }
  bow(v) { this.nz = v; this.nzL = this.nzL || 0; this.nzM = this.nzM || 0; }
  off(fallSemis, fallTime) { this.env.off(); if (fallSemis) { this.bendT = -fallSemis; this.bk = 1 - Math.exp(-1 / (fallTime * SR / 3)); } }
  tick() { if (!this.env.stage) return 0; if (this.wait > 0) { this.wait--; return 0; } this.age++;
    if (this.hz !== this.target) this.hz += (this.target - this.hz) * this.glide;
    if (this.bendT !== this.bend) this.bend += (this.bendT - this.bend) * this.bk;
    this.vibPh += this.vibRate / SR; if (this.vibPh >= 1) this.vibPh -= 1;
    if (this.orc && (this.age & 15) === 1) { /* intonation: a slow walk to a new spot within about 8 cents every half second or so */ if (Math.random() < 16 / (0.5 * SR)) this.dt = (Math.random() - 0.5) * 0.16; this.dn += (this.dt - this.dn) * 0.004; if (TUNE_TIGHT) { this.dt = 0; this.dn = 0; } }
    if ((this.age & 15) === 1) { const vd = this.vibDepth * Math.min(1, Math.max(0, (this.age / SR - 0.3) * 2)); this.inc = this.hz * Math.pow(2, (this.bend + this.det + (this.orc ? this.dn : 0) + vd * SINE[Math.floor(this.vibPh * 4096)]) / 12) / SR; }
    const inc = this.inc;
    const ev = this.env.tick(), e = ev * 0.25 * this.gain, A = this.amp;
    let y = 0; if (A[0] + A[1] > 0) y += this.o[0].tick(inc, A[0] * e, A[1] * e, true); if (A[2] + A[3] > 0) y += this.o[1].tick(inc * 2, A[2] * e, A[3] * e, false); if (A[4] + A[5] > 0) y += this.o[2].tick(inc * 4, A[4] * e, A[5] * e, false);
    /* SWELL: a rising bow gets brighter as well as louder (a one-pole filter that opens with the envelope) */
    if (this.sw) { const k = 0.035 + 0.965 * ev * ev; this.lpz += k * (y - this.lpz); y = this.lpz; }
    if (this.nz) { /* the bow's scrape: noise between two one-pole filters (about 1.4 to 3.2 kHz), a 50 ms bite that settles to a hiss under the note */
      const w = Math.random() * 2 - 1, a = this.age / SR, en = (a < 0.05 ? a * 20 : 0.22 + 0.78 * Math.exp((0.05 - a) * 8.3)) * ev; this.nzL += 0.34 * (w - this.nzL); this.nzM += 0.17 * (w - this.nzM); y += (this.nzL - this.nzM) * this.nz * en; }
    return y;
  }
}

/* ---------- PLAITS VIRTUAL ANALOG + FM (v0.184) ----------
   Ports of plaits/dsp/oscillator/variable_shape_oscillator.h (with hard sync), variable_saw_oscillator.h,
   engine/virtual_analog_engine.cc (VA_VARIANT 2, the OUT path) and engine/fm_engine.cc, Copyright 2016 Emilie Gillet, MIT.
   Parameters as on the module: h = HARMONICS, t = TIMBRE, m = MORPH, all 0..1. Frequencies are normalised (Hz / sample rate). */
const PL_INTERVALS = [0, 7.01, 12.01, 19.01, 24.01], plSquash = x => x * x * (3 - 2 * x);
function plDetune(d) { d = clamp(2.05 * d - 1.025, -1, 1); const s = d < 0 ? -1 : 1; d = d * s * 3.9999; const i = Math.floor(d), f = d - i; return (PL_INTERVALS[i] + (PL_INTERVALS[i + 1] - PL_INTERVALS[i]) * plSquash(plSquash(f))) * s; }
const st2r = s => Math.pow(2, s / 12);
class PlVSO { /* VariableShapeOscillator, sync enabled */
  constructor() { this.mp = 0; this.sp = 0; this.next = 0; this.ppw = 0.5; this.high = false; }
  tick(mf, f, pw, shape) { mf = Math.min(mf, 0.25); f = Math.min(f, 0.25); if (f >= 0.25) pw = 0.5; else pw = clamp(pw, f * 2, 1 - 2 * f);
    let reset = false, trans = false, rt = 0, ths = this.next, next = 0;
    const sq = Math.max(shape - 0.5, 0) * 2, tri = Math.max(1 - shape * 2, 0), su = 1 / pw, sd = 1 / (1 - pw);
    const naive = ph => { let saw = ph; const s = ph < pw ? 0 : 1, t = ph < pw ? ph * su : 1 - (ph - pw) * sd; saw += (s - saw) * sq; saw += (t - saw) * tri; return saw; };
    this.mp += mf;
    if (this.mp >= 1) { this.mp -= 1; rt = this.mp / mf; let at = this.sp + (1 - rt) * f; reset = true; if (at >= 1) { at -= 1; trans = true; } if (!this.high && at >= pw) trans = true; const v = naive(at); ths -= v * thisBlep(rt); next -= v * nextBlep(rt); }
    this.sp += f;
    while (trans || !reset) {
      if (!this.high) { if (this.sp < pw) break; const t = (this.sp - pw) / (this.ppw - pw + f), ts = (su + sd) * f * tri; ths += sq * thisBlep(t); next += sq * nextBlep(t); ths -= ts * thisIBlep(t); next -= ts * nextIBlep(t); this.high = true; }
      if (this.high) { if (this.sp < 1) break; this.sp -= 1; const t = this.sp / f, ts = (su + sd) * f * tri; ths -= (1 - tri) * thisBlep(t); next -= (1 - tri) * nextBlep(t); ths += ts * thisIBlep(t); next += ts * nextIBlep(t); this.high = false; }
    }
    if (reset) { this.sp = rt * f; this.high = false; }
    next += naive(this.sp); this.ppw = pw; this.next = next; return 2 * ths - 1; }
}
class PlVSaw { /* VariableSawOscillator */
  constructor() { this.ph = Math.random(); this.next = 0; this.ppw = 0.5; this.high = false; this.sync = 1; }
  tick(f, pw, shape) { const N = 0.2; f = Math.min(f, 0.25); if (f >= 0.25) pw = 0.5; else pw = clamp(pw, f * 2, 1 - 2 * f);
    if (this.sync) { this.sync = 0; this.ppw = pw; this.high = this.ph >= pw; } /* v1.425 see VSO: no false edge on the first sample */
    let ths = this.next, next = 0; const tri = shape, notch = 1 - shape, su = 1 / pw, sd = 1 / (1 - pw);
    this.ph += f;
    if (!this.high && this.ph >= pw) { const ts = (su + sd) * f * tri, n = (N + 1 - pw) * notch, t = (this.ph - pw) / (this.ppw - pw + f); ths += n * thisBlep(t); next += n * nextBlep(t); ths -= ts * thisIBlep(t); next -= ts * nextIBlep(t); this.high = true; }
    else if (this.ph >= 1) { this.ph -= 1; const ts = (su + sd) * f * tri, n = (N + 1) * notch, t = this.ph / f; ths -= n * thisBlep(t); next -= n * nextBlep(t); ths += ts * thisIBlep(t); next += ts * nextIBlep(t); this.high = false; }
    const ph = this.ph, ns = ph < pw ? ph : 1 + N, tr = ph < pw ? ph * su : 1 - (ph - pw) * sd; next += ns * notch + tr * tri;
    this.ppw = pw; this.next = next; return (2 * ths - 1) / (1 + N); }
}
class PlVA { /* virtual_analog_engine VA_VARIANT 2, OUT: a variable square (pulse width and hard sync from TIMBRE) plus a variable saw (MORPH), detuned by HARMONICS */
  constructor() { this.sync = new PlVSO(); this.saw = new PlVSaw(); }
  tick(f0, h, t, m) { const det = plDetune(h), auxF = f0 * st2r(det);
    const spw = clamp(1.3 * t - 0.15, 0.005, 0.5), sr = t < 0.5 ? 0 : (t - 0.5) * (t - 0.5) * 4 * 48, sg = Math.min(t * 8, 1);
    let wpw = m < 0.5 ? m + 0.5 : 1 - (m - 0.5) * 2; wpw = clamp(wpw * 1.1, 0.005, 1); const ws = clamp(10 - 21 * m, 0, 1), wg = clamp(8 * (1 - m), 0.02, 1), nrm = 1 / Math.max(sg, wg);
    const a = this.sync.tick(f0, f0 * st2r(sr), spw, 1), b = this.saw.tick(auxF, wpw, ws);
    return b * wg * 0.5 * nrm + a * sg * 0.3 * nrm; }
}
const PL_FMQ = [-12,-12,-12,-11.84,-11.84,-11.84,-11.11,-10.38,-9.65,-8.92,-8.19,-7.46,-6.73,-6,-6,-6,-5.545511612,-5.091023223,-4.636534835,-4.182046446,-4.182046446,-4.182046446,-3.659290641,-3.136534835,-2.613779029,-2.091023223,-1.568267417,-1.045511612,-0.5227558058,0,0,0,0.16,0.16,0.16,0.89,1.62,2.35,3.08,3.81,4.54,5.27,6,6,6,6.454488388,6.908976777,7.363465165,7.817953554,7.817953554,7.817953554,8.285529931,8.753106309,9.220682687,9.688259065,9.688259065,9.688259065,10.2661943,10.84412953,11.42206477,12,12,12,12.16,12.16,12.16,12.629775,13.09955001,13.56932501,14.03910002,14.03910002,14.03910002,14.90761987,15.77613972,16.64465957,17.51317942,17.51317942,17.51317942,18,18,18,18.509775,19.01955001,19.01955001,19.01955001,19.81795355,19.81795355,19.81795355,20.66386428,21.509775,21.509775,21.509775,22.13233125,22.7548875,23.37744375,24,24,24,24.509775,25.01955001,25.01955001,25.01955001,25.4740384,25.92852679,26.38301517,26.83750356,26.83750356,26.83750356,27.35032035,27.86313714,27.86313714,27.86313714,28.39735285,28.93156857,29.46578428,30,30,30,30.75,31.5,32.25,33,33.75,34.5,35.25,36,36,36,36,36];
const sinePM = (ph, pm) => { let p = ph + pm; p -= Math.floor(p); return SINE[Math.floor(p * 4096)]; };
class PlFM { /* fm_engine: two sine operators, 4x oversampled. HARMONICS = frequency ratio (quantised), TIMBRE = FM index, MORPH = feedback (left of noon: phase feedback, right: self-FM) */
  constructor() { this.cp = 0; this.mp = 0; this.prev = 0; }
  tick(f0, h, t, m, rt) { const hi = clamp(h, 0, 1) * 127, i = Math.min(126, Math.floor(hi)), ratio = PL_FMQ[i] + (PL_FMQ[i + 1] - PL_FMQ[i]) * (hi - i);
    const note = 12 * Math.log2(f0 * SR / 8.1758) - 24 + ratio; let mf = Math.min(f0 / 4 * st2r(ratio), 0.5); let tame = clamp(1 - (note - 72) * 0.025, 0, 1); tame *= tame;
    let amt = 2 * t * t * tame;
    /* v1.783 register discipline (per-kind, LEADP rt): the built-in tame keys on the modulator note (carrier - 24),
       so it never bites for a 1:1 patch in the high strings register; rt tames the index on the CARRIER note instead */
    if (rt) { const cn = 12 * Math.log2(f0 * SR / 8.1758); amt *= Math.pow(2, (-rt * Math.max(0, cn - 74)) / 12); }
    const fb = 2 * m - 1, phfb = fb < 0 ? 0.5 * fb * fb : 0, mfb = fb > 0 ? 0.25 * fb * fb : 0, ci = f0 / 4; let acc = 0;
    for (let j = 0; j < 4; j++) { this.mp += mf * (1 + this.prev * phfb); this.mp -= Math.floor(this.mp); this.cp += ci; this.cp -= Math.floor(this.cp);
      const mod = sinePM(this.mp, mfb * this.prev), car = sinePM(this.cp, amt * mod); this.prev += 0.05 * (car - this.prev); acc += car; }
    return acc / 4; }
}
const LEADP = { brass: { s1: .5, s2: .5, dt: 1.004, m2: .9, cut: 1.25, env: 3.5, q: .9, a: .03, d: .3, sus: .8, vib: .12 }, sine: { s1: .5, s2: .05, dt: 2.0, m2: .5, cut: 2.2, env: 7, q: 3.5, a: .008, d: .25, sus: .8, vib: .2 }, pluck: { s1: .85, s2: .5, dt: 1.003, m2: .7, cut: 1.1, env: 7, q: 1.6, a: .002, d: .18, sus: .3, vib: .05 },
  juno: { s1: .5, s2: .5, dt: 1.008, m2: .7, cut: 1.3, env: 1.2, q: .6, a: .02, d: .4, sus: .75, vib: .05 },
  square: { s1: 1, s2: 1, dt: 1.002, m2: .25, cut: 1.8, env: 1.5, q: .7, a: .008, d: .25, sus: .7, vib: .06 },
  saw: { s1: .5, s2: .5, dt: 1.006, m2: .8, cut: 1.4, env: 2, q: .7, a: .015, d: .3, sus: .7, vib: .08 },
  bell: { s1: .5, s2: .5, dt: 1, m2: 0, cut: 6, env: 0, q: .5, a: .002, d: .6, sus: 0, vib: 0, fm: 1 },
  acid: { s1: .5, s2: .5, dt: 1, m2: 0, cut: 1.3, env: 9, q: 9, a: .002, d: .14, sus: .25, vib: 0 },
  arp: { s1: .7, s2: .5, dt: 2.0, m2: .35, cut: 1.2, env: 3, q: 2.2, a: .001, d: .09, sus: .15, vib: 0 },
  moog: { s1: .5, s2: 1, dt: 1.003, m2: .6, cut: 1.0, env: 4, q: 2.2, a: .005, d: .4, sus: .55, vib: .1 },
  wah: { s1: 1, s2: 1, dt: 1.003, m2: .3, cut: .9, env: 5, q: 6, a: .002, d: .2, sus: .4, vib: 0 },
  oct: { s1: .5, s2: .5, dt: 2.0, m2: .6, cut: 1.5, env: 2.5, q: .8, a: .004, d: .3, sus: .7, vib: .05 },
  /* v0.184 Plaits voices: va / pfm = engine, h t m = the module's knobs, tE = how far the filter envelope also opens TIMBRE */
  vabrass: { va: 1, h: .52, t: .62, m: .2, tE: .15, cut: 2.2, env: 5, q: .8, a: .03, d: .4, sus: .75, vib: .08 },
  vasaw: { va: 1, h: .505, t: .0, m: .08, tE: 0, cut: 2.6, env: 4, q: .7, a: .006, d: .35, sus: .7, vib: .05 },
  vasync: { va: 1, h: .5, t: .72, m: .45, tE: .25, cut: 5, env: 3, q: .6, a: .004, d: .3, sus: .7, vib: .06 },
  vaoct: { va: 1, h: .755, t: .3, m: .15, tE: .1, cut: 2.4, env: 3.5, q: .8, a: .005, d: .3, sus: .7, vib: .04 },
  fmpiano: { pfm: 1, h: .235, t: .3, m: .5, tE: .35, cut: 8, env: 0, q: .5, a: .002, d: .9, sus: .15, vib: 0 },
  fmbell: { pfm: 1, h: .764, t: .38, m: .5, tE: .3, cut: 9, env: 0, q: .5, a: .002, d: 1.4, sus: 0, vib: 0 },
  fmstab: { pfm: 1, h: .48, t: .5, m: .72, tE: .3, cut: 5, env: 3, q: .6, a: .002, d: .22, sus: .25, vib: 0 },
  /* v0.185 keys (polyphonic) and bass voices on the same Plaits engines */
  kfmep: { pfm: 1, h: .235, t: .39, m: .56, tE: .4, cut: 7.5, env: 0, q: .5, a: .002, d: 1.1, sus: .22, vib: 0, rt: .8 }, /* 2026-12-23 FM EDGE: less glass up high (was t .42 tE .45 cut 10); the DX hooks' side is rg in 44f-entries.js */
  kfmclav: { pfm: 1, h: .48, t: .58, m: .78, tE: .35, cut: 5, env: 2, q: .7, a: .001, d: .28, sus: .12, vib: 0 }, /* Wim 2026-12-15: DIRTY CLAV too bright — filter cut 7 -> 5 (the sweep now peaks at 7x the note instead of 9x) */
  kvapoly: { va: 1, h: .53, t: .12, m: .1, tE: .1, cut: 1.9, env: 4, q: .8, a: .005, d: .35, sus: .6, vib: 0 },
  kvasync: { va: 1, h: .5, t: .74, m: .4, tE: .2, cut: 4, env: 3, q: .6, a: .002, d: .22, sus: .3, vib: 0 },
  /* v1.0 MOTION KEYS (took SYNC STAB's place): a soft two-oscillator stab whose colour and filter drift slowly, one sweep every 2 bars, locked to the tempo.
     mo = how far it drifts; all notes of a chord move together because the sweep follows the clock, not the note */
  /* v1.0 SQUELCH STAB: two detuned saws behind a resonant filter that OPENS during each note (fa = how long the opening takes), the chord stab of early-90s deep house.
     Measured on a reference record: the stab starts around 2.5 kHz and is at 3.8 kHz a 16th later */
  ksquelch: { s1: .5, s2: .5, dt: 1.007, m2: .75, cut: 2.4, env: 5, q: 2.4, a: .004, d: .45, sus: .55, vib: 0, fa: .1 },
  /* v1.162 DEEP STAB (took MOTION KEYS' place, Wim: garbled): the classic deep house chord stab. Two slightly detuned saws, a dark filter
     that snaps open on the hit and closes fast, a short body, no sustain to speak of: it plays the rhythm, the echo does the rest */
  kdeep: { s1: .55, s2: .45, dt: 1.005, m2: .55, cut: 1.5, env: 3.4, q: 1.3, a: .003, d: .3, sus: .16, vib: 0 },
  kevolve: { va: 1, h: .56, t: .3, m: .3, tE: .15, cut: 2.3, env: 2.5, q: .9, a: .006, d: .5, sus: .65, vib: .03, mo: 1 },
  bva: { va: 1, h: .5, t: .36, m: .15, tE: .1, cut: 1.1, env: 5, q: 1.3, a: .001, d: .22, sus: .45, vib: 0 },
  bvasync: { va: 1, h: .5, t: .66, m: .3, tE: .25, cut: 1.6, env: 4, q: 1, a: .001, d: .2, sus: .4, vib: 0 },
  bfm: { pfm: 1, h: .235, t: .34, m: .52, tE: .2, cut: 2.6, env: 1.2, q: .8, /* v1.786: the v1.783 fix-bass-low values baked in (was t .5 m .62 tE .4 cut 3.5 env 2) */ a: .001, d: .22, sus: .35, vib: 0 },
  /* v0.191 Plaits strings (strings layer, polyphonic, through the strings ensemble) */
  /* v1.0: the four string voices open up (they were filtered at about 3x the note, which left a dull organ pad) */
  pstr: { va: 1, h: .515, t: .2, m: .88, tE: 0, cut: 4.2, env: 2, q: .6, a: .42, d: .6, sus: .85, vib: .1 },
  pstrhi: { va: 1, h: .512, t: .2, m: .9, tE: 0, cut: 6, env: 2, q: .5, a: .18, d: .5, sus: .8, vib: .08 },
  pbrsec: { va: 1, h: .52, t: .55, m: .45, tE: .3, cut: 2, env: 9, q: 1, a: .045, d: .5, sus: .68, vib: .06 },
  /* 2026-12-18 BRASS STAB (the ANSWER step's first seat, 24b-talk.js): BRASS SECTION's voice made a horn stab, on the
     strings' own voices (the strings are silent while the brass card answers, so no extra voice: Wim, "if they don't
     play at the same time they don't need a new voice"). A fast blat (a 4 ms attack, the filter opening hard and
     closing in a 16th), brighter harmonics, a short body and little sustain: the stab is the rhythm. */
  pbrstab: { va: 1, h: .52, t: .62, m: .5, tE: .35, cut: 2.2, env: 8, q: 1.15, a: .004, d: .2, sus: .22, vib: 0 },
  /* 2026-12-20 PHYSICAL BRASS STAB (PhysBrass above; the page plays it for BRASS STAB unless BRPHYS_OLD): the same stab
     envelope, the tone from the horn itself. t = held breath, tE = how much harder the attack blows (the blat: breath
     peaks at 0.72, below the 0.75+ where notes 44-54 start to crack sharp, tools/brass/phys.mjs), bv = breath from
     velocity, bell/buzz = MORPH/TWIST at the author's defaults, g = level matched to BRASS STAB on three-note stabs (PB_LVL matches single notes; a chord of horns sums 4.6 dB hotter than a chord of VA stabs, so g takes it back: tools/brass/phys.mjs --chords).
     The filter is left wide open (cut 14x the note, no envelope): the brightness is the breath's. */
  pbrphys: { phys: 1, t: .58, tE: .14, bv: .08, bell: .5, buzz: .5, g: .59, cut: 14, env: 0, q: .5, a: .004, d: .2, sus: .22, vib: 0 },
  /* 2026-12-19 THE SEATS, on the strings' voices like BRASS STAB (no extra voice while the strings rest):
     ORGAN STAB: near-square (SQUARE LEAD's oscillator), the filter open and barely moving, a short body: the house
     organ / piano stab. GUITAR LICK: PLUCK's snap with a touch more body, no sustain: a muted single-note guitar.
     SYNTH ARP: OB STAB's resonant two-oscillator voice, the filter snapping open on each 16th and a short tail. */
  porgstab: { va: 1, h: .5, t: .05, m: .05, tE: 0, cut: 3.2, env: 1.5, q: .5, a: .003, d: .18, sus: .3, vib: 0 },
  pgtrlick: { va: 1, h: .51, t: .2, m: .45, tE: .2, cut: 1.6, env: 7, q: 1.3, a: .001, d: .16, sus: .05, vib: 0 },
  parpsyn: { va: 1, h: .525, t: .15, m: .55, tE: .15, cut: 1.7, env: 6, q: 1.5, a: .002, d: .2, sus: .15, vib: 0 },
  pfmstr: { pfm: 1, h: .235, t: .34, m: .64, tE: .15, cut: 10, env: 1, q: .5, a: .3, d: .6, sus: .9, vib: .1, rt: 1.8 }, /* v1.786: rt (register tame, v1.783 fix-fm) baked in */
  /* v0.196 hook sounds: 7 VA + 4 FM */
  vamini: { va: 1, h: .51, t: .35, m: .6, tE: .1, cut: 1.5, env: 6, q: 1.4, a: .004, d: .4, sus: .6, vib: .1 },
  vaobstab: { va: 1, h: .525, t: .1, m: .5, tE: .1, cut: 1.8, env: 5, q: .7, a: .002, d: .25, sus: .2, vib: 0 },
  vasquare: { va: 1, h: .5, t: .0, m: .0, tE: 0, cut: 3, env: 2, q: .5, a: .003, d: .3, sus: .65, vib: .08 },
  vawhistle: { va: 1, h: .5, t: .0, m: .0, tE: 0, cut: 1.05, env: .5, q: .5, a: .04, d: .3, sus: .9, vib: .22 },
  vapluck: { va: 1, h: .51, t: .15, m: .4, tE: .2, cut: 1.3, env: 8, q: 1.6, a: .001, d: .18, sus: 0, vib: 0 },
  vafat: { va: 1, h: .5, t: .3, m: .9, tE: .1, cut: 2, env: 3, q: .8, a: .005, d: .4, sus: .75, vib: .06 },
  vaspace: { va: 1, h: .51, t: .0, m: .7, tE: 0, cut: 1.4, env: 1, q: .5, a: .12, d: .5, sus: .85, vib: .1 },
  fmclav: { pfm: 1, h: .622, t: .6, m: .6, tE: .3, cut: 6, env: 2, q: .7, a: .001, d: .2, sus: .08, vib: 0 },
  fmmarimba: { pfm: 1, h: .756, t: .35, m: .1, tE: .4, cut: 9, env: 0, q: .5, a: .001, d: .3, sus: 0, vib: 0 },
  fmorgan: { pfm: 1, h: .48, t: .25, m: .15, tE: 0, cut: 6, env: 0, q: .5, a: .005, d: .2, sus: 1, vib: .05 },
  fmvibes: { pfm: 1, h: .654, t: .22, m: .2, tE: .3, cut: 9, env: 0, q: .5, a: .002, d: 1.3, sus: 0, vib: .06 },
  fmhorn: { pfm: 1, h: .235, t: .42, m: .66, tE: .25, cut: 3, env: 3, q: .7, a: .03, d: .4, sus: .75, vib: .07 } };
/* v1.758 the Plaits string cuts above are the PATCH PREVIEW B side promoted (pstr 6 -> 4.2, pstrhi
   11 -> 6; pfmstr left alone, its B cut measured worse in v1.751). LEADP_B / PATCH_B_W are gone. */
/* 2026-12-20 PHYSICAL BRASS (beta, TODAY brphys; BRPHYS_OLD plays the old VA stab): Rubato Lab's Brass engine for
   Plaits Palette (alt_firmwares, plaits/dsp/engine2/brass_engine.cc, Lyle Mills after Perry R. Cook and Gary P. Scavone's
   STK, MIT). A lip valve (an outward-striking mass-spring) blows into a waveguide bore; breath pressure makes it speak and
   brighter (the bore's wavefront steepens: about +28 dB above the 4th harmonic at full breath), so a hard stab blats.
   The bore is tuned an octave below the note (the note is its 2nd partial, as on a real horn); HARMONICS stays at 0 (the
   played note, no climbing the partials). Constants as measured at 48 kHz by the author; every rate in them is per sample
   and was checked here at 44.1 and 48 kHz (tools/brass/phys.mjs). Disco Dasco adds: PB_TUNE, the cents each note plays
   off after the author's pull compensation, measured by tools/brass/phys.mjs and nulled by the bore length, and PB_LVL,
   the level each note loses up the keyboard, made up. Output = the pressure in the mouthpiece (OUT), DC-blocked. */
const PB_TUNE = [-6.8, -7.1, -7.3, -7.7, -7.9, -8.3, -8.6, -9.1, -9.7, -6.1, -6, -6.6, -6.7, -7, -7.3, -7.7, -7.9, -8.3, -8.6, -9.1, -9.7, -10.5, -11.6, -13, -14.4, -15.7, -16.9, -17.9, -18.7, -19.3, -19.7, -20, -20, -20, -19.6, -19.5, -19.1, -18.8, -18.4, -17.9, -17.4, -17.3, -16.5, -16.5, -15.8, -15, -15.3, -14.8, -15.1, -14.3, -15.3, -15.1, -14.4, -15, -14.1, -15.7, -14.3, -14.6, -15.2, -14, -13.1, -14.1, -13.6, -14.7, -14.9, -14.5, -13.4, -12.8, -12.7, -10.7, -13.1, -9.8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], PB_LVL = [8.4, 7.9, 8.1, 8.1, 7.9, 8.3, 8.1, 8, 7.4, 9.4, 8.8, 8.4, 8, 7.2, 7.2, 7.1, 7, 7.7, 7.8, 7.2, 6.8, 5.6, 5.6, 5.4, 6.2, 6.4, 5.3, 5.3, 4.2, 5.2, 4.9, 4.5, 4.2, 4.6, 4.3, 3.5, 4.3, 3.7, 3.4, 4.3, 3.2, 4.1, 3.4, 3.8, 3.5, 3.6, 3, 3.9, 2.8, 3.2, 3, 2.6, 2.5, 2.3, 1.4, 1.4, 0.9, 0.6, 0.6, 0.4, 0.9, 0.8, -0.4, -0.4, -0.9, -1.1, -1.8, -1.1, -1.6, -2.5, -1.9, -3, -2.7, -3.9, -4.5, -4.8, -4.9, -6, -6.8, -7.5, -8.7, -9.2, -10.6, -10.2, -11.4]; /* per MIDI note 24..108, filled by tools/brass/phys.mjs */
const pbTab = (T, m) => { if (!T.length) return 0; const x = Math.max(0, Math.min(T.length - 1.001, m - 24)), i = Math.floor(x), f = x - i; return T[i] + (T[i + 1] - T[i]) * f; };
class PhysBrass {
  constructor() { this.N = Math.ceil(SR / 27.5 * 1.6) + 8; this.d = new Float32Array(this.N); this.reset(); this.cf = -1; }
  reset() { this.d.fill(0); this.w = 0; this.lx = 0; this.lv = 0; this.bl = 0; this.pa = 0; this.jn = 0; this.dx = 0; this.dy = 0; this.ox = 0; this.oy = 0; }
  setup(f, m, bell, buzz, tune) { /* f = Hz/SR of the played note, m = MIDI note (for the tables) */
    let hz = f * SR; while (hz < 55) hz *= 2; hz = Math.min(2000, Math.max(20, hz));
    const bore = hz * 0.5, P = 2 /* HARMONICS 0: the played note */, pull = -4.8 + 67.2 / P + (tune ? pbTab(PB_TUNE, m) : 0);
    let len = SR / bore * Math.pow(2, pull / 1200); len = Math.min(this.N - 2, Math.max(8, len));
    this.len = len; this.lw = 2 * Math.PI * Math.min(0.4 * SR, (SR / len) * P * 0.935) / SR;
    this.damp = Math.min(0.9, Math.max(0.02, 2 * Math.PI * (4 + 22 * bell) * hz / SR)); this.rest = 0.6 * (0.5 + buzz); this.lim = 0.25 * len; this.cf = f; }
  tick(breathK) { /* breathK = TIMBRE 0..1 */
    const d = this.d, N = this.N, mouth = 0.18 + 0.5 * breathK;
    let st = 112 * this.pa; if (st > this.lim) st = this.lim; else if (st < -this.lim) st = -this.lim;
    let rp = this.w - (this.len - st); while (rp < 0) rp += N; const a = rp | 0, fr = rp - a, a0 = a % N, b0 = (a + 1) % N;
    const arr = d[a0] + (d[b0] - d[a0]) * fr; this.pa = arr; this.bl += this.damp * (arr - this.bl); const pm = 0.995 * this.bl;
    const br = mouth * (1 + 0.02 * (2 * Math.random() - 1)), del = br - this.jn, lw = this.lw;
    this.lv += lw * lw * (del / 3 - this.lx) - 0.08 * lw * this.lv; this.lx += this.lv;
    let op = this.rest + this.lx; if (op < 0) { op = 0; if (this.lv < 0) this.lv = 0; } else if (op > 1.8) op = 1.8;
    const fl = op * (del >= 0 ? Math.sqrt(del) : -Math.sqrt(-del)), pp = pm + 0.15 * fl; this.jn = pp + pm;
    const bk = pp - this.dx + 0.9995 * this.dy; this.dx = pp; this.dy = bk; d[this.w] = bk; this.w = (this.w + 1) % N;
    const o = this.jn - this.ox + 0.9995 * this.oy; this.ox = this.jn; this.oy = o;
    const y = o * 1.6; return y < -3 ? -1 : y > 3 ? 1 : (y * (27 + y * y)) / (27 + 9 * y * y); }
}
class LeadVoice {
  constructor() { this.o1 = new VSO(); this.o2 = new VSO(); this.f = new Svf(); this.env = new Env(); this.fenv = new Env(); this.hz = 440; this.target = 440; this.age = 0; this.vibPh = 0; this.cnt = 0; this.kind = 'brass'; this.scoop = 0; }
  on(m, vel, kind, slide, cut, tb) { const P = LEADP[kind] || LEADP.brass; this.P = P; this.kind = kind; this.vel = vel; this.target = mtoh(m); this.cm = cut || 1; this.tb = tb ? 0.3 * Math.log(tb) : 0; /* TOUCH (43b-touch.js): how hard the note was played opens the engine's timbre too */
    if (slide && this.env.stage) { this.glide = 1 - Math.exp(-1 / ((kind === 'acid' ? 0.04 : 0.025) * SR)); if (this.env.stage === 3) this.env.stage = 2; return; }
    this.glide = 1; this.hz = this.target; this.age = 0; this.m = m; if (P.phys) { this.cnt = 0; (this.pb || (this.pb = new PhysBrass())).reset(); this.pb.cf = -1; } this.scoop = kind === 'brass' ? -0.35 : 0; this.env.on(P.a, P.d, P.sus, 0.12); if (P.fa) this.fenv.on(P.fa, 0.4, 0.6, 0.2); else this.fenv.on(kind === 'brass' ? 0.06 : kind === 'wah' ? 0.035 : 0.001, kind === 'pluck' ? 0.15 : 0.3, kind === 'pluck' ? 0 : 0.35, 0.2); }
  off() { this.env.off(); this.fenv.off(); }
  tick() { if (!this.env.stage) return 0; const P = this.P; this.age++;
    if (this.hz !== this.target) this.hz += (this.target - this.hz) * this.glide;
    if (this.scoop) { this.scoop *= 1 - 1 / (0.02 * SR); if (Math.abs(this.scoop) < 1e-3) this.scoop = 0; }
    this.vibPh += 5.3 / SR; if (this.vibPh >= 1) this.vibPh -= 1;
    const fe = this.fenv.tick();
    if ((this.cnt++ & 15) === 0) { const vd = P.vib * Math.min(1, Math.max(0, (this.age / SR - 0.22) * 2.5)); this.f0 = this.hz * Math.pow(2, (this.scoop + vd * SINE[Math.floor(this.vibPh * 4096)]) / 12) / SR; this.mv = P.mo ? P.mo * Math.sin(6.2831853 * currentTime * BPM / 480) : 0; this.f.set(Math.min(0.45, this.f0 * (P.cut + P.env * fe) * (this.cm || 1) * (1 + 0.55 * this.mv)), P.q); }
    const f0 = this.f0;
    let x;
    if (P.phys) { const pb = this.pb; if (pb.cf !== f0) { pb.setup(f0, this.m, P.bell, P.buzz, true); pb.g = P.g * Math.pow(10, pbTab(PB_LVL, this.m) / 20); } x = pb.tick(Math.max(0, Math.min(1, P.t + P.tE * fe + P.bv * (this.vel - 1)))) * pb.g; }
    else if (P.va || P.pfm) { const mv = this.mv || 0, tt = Math.max(0, Math.min(1, P.t + P.tE * fe + 0.24 * mv + (this.tb || 0))); x = P.va ? (this.va || (this.va = new PlVA())).tick(f0, P.h, tt, Math.max(0, Math.min(1, P.m + 0.18 * mv))) : (this.pf || (this.pf = new PlFM())).tick(f0, P.h, tt, P.m, P.rt) * 0.9; }
    else if (P.fm) { this.mp = (this.mp || 0) + f0 * 3.5; this.mp -= Math.floor(this.mp); this.cp = (this.cp || 0) + f0; this.cp -= Math.floor(this.cp); const idx = 0.2 + 3 * fe; let ph = this.cp + SINE[Math.floor(this.mp * 4096)] * idx / 6.283; ph -= Math.floor(ph); x = SINE[Math.floor(ph * 4096)] * 0.9; }
    else x = this.o1.tick(f0, 0.5, P.s1) + this.o2.tick(f0 * P.dt, 0.4, P.s2) * P.m2;
    return this.f.lp(x) * this.env.tick() * 0.32 * this.vel; }
}

/* ---------- v1.0 hook engine: two layers per sound, unison spread in stereo, a 4-pole ladder filter with drive,
   velocity on the filter, a little analog drift per note, an optional talk-box vowel filter ---------- */
const HK_MOD0 = { cut: 1, fe: 1, drv: 0, gl: 0 };
/* ATTACK and DECAY dials of the hook and the strings (2026-12-23): they bend the patch's own envelope as a note starts.
   md.att -1..1: left of 0 the attack shortens to a fifth, right of 0 it is at least att^2 * 0.6 s (the page's swell).
   md.dec -1..1: left of 0 decay and release close down toward a tenth and a twentieth of a second and the held level goes
   to nothing (any sound becomes a pluck); right of 0 the decay stretches up to six times and the release rings up to 1.8 s.
   0 / 0 leaves the envelope exactly as the patch has it. */
const EMOD = (E, md, amp) => {
  const at = (md && md.att) || 0, dc = (md && md.dec) || 0;
  if (!at && !dc) return;
  let a = E.a, d = E.d, s = E.s, r = E.r;
  if (at < 0) a *= 1 + 0.8 * at; else if (at > 0.04) a = Math.max(a, at * at * 0.6);
  if (dc < 0) { const x = -dc; d = d > 0.1 ? Math.pow(d, 1 - x) * Math.pow(0.1, x) : d; s *= 1 - x; r = r > 0.05 ? Math.pow(r, 1 - x) * Math.pow(0.05, x) : r; }
  else if (dc > 0) { d *= Math.pow(2, 2.6 * dc); if (amp && r < 1.8) r = Math.pow(Math.max(r, 0.05), 1 - dc) * Math.pow(1.8, dc); else if (r < 1.8) r *= 1 + 4 * dc; }
  E.on(a, d, s, r, E.peak);
};
/* v1.413 Wim: runs and embellishments glided too far. The glide time scales with the note: a 16th in a run gets a short touch, a held note the full glide */
let HK_GS = 1;
/* v1.748 PERF PROTOTYPE (L3, set by cfg lpHk, PERF TEST only): the hook voice runs one shared ladder and caps unison at 2 */
let HK_LIGHT = false;
const blep = (t, dt) => { if (t < dt) { const x = t / dt; return x + x - x * x - 1; } if (t > 1 - dt) { const x = (t - 1) / dt; return x * x + x + x + 1; } return 0; };
const ftanh = x => { if (x > 3) return 1; if (x < -3) return -1; const x2 = x * x; return x * (27 + x2) / (27 + 9 * x2); };
class Ladder {
  constructor() { this.s1 = this.s2 = this.s3 = this.s4 = 0; this.g = 0.1; this.k = 0; this.dr = 1; this.sdr = 1; }
  set(fn, res, drive) { this.g = Math.min(0.92, 1 - Math.exp(-2 * Math.PI * Math.min(fn, 0.45))); this.k = res * 3.9; this.dr = 1 + drive * 3; this.sdr = Math.sqrt(this.dr); /* v1.471 once per setting, not per sample */ }
  run(x) { const u = ftanh((x - this.k * this.s4) * this.dr) / this.sdr, g = this.g;
    this.s1 += g * (u - this.s1); this.s2 += g * (this.s1 - this.s2); this.s3 += g * (this.s2 - this.s3); this.s4 += g * (this.s3 - this.s4);
    return this.s4 * (1 + this.k * 0.45); }
}
/* HOOK FILTER 2 (2026-12-18, TODAY hkzdf): the same 24 dB ladder rebuilt as a zero-delay-feedback (TPT) design and run
   twice per sample (2x oversampled, linear up, two-tap average down). The old cascade above lags at high cutoffs and runs
   its tanh drive at the plain rate, so bright driven notes alias. Same knobs (cut, res k = res*3.9, drive), same resonance
   make-up, same drive inside the loop (on a linear estimate of the resolved feedback). HK_ZDF picks it; the page posts hkZdf. */
let HK_ZDF = false;
class Ladder2 {
  constructor() { this.s1 = this.s2 = this.s3 = this.s4 = 0; this.G = 0.1; this.k = 0; this.dr = 1; this.sdr = 1; this.xp = 0; this.G4 = 1e-4; this.mk = 1; this.iv = 1; this.id = 1; }
  set(fn, res, drive) { const g = Math.tan(Math.PI * Math.min(fn, 0.45) * 0.5); this.G = g / (1 + g); this.k = res * 3.9; this.dr = 1 + drive * 3; this.sdr = Math.sqrt(this.dr);
    const G = this.G; this.G4 = G * G * G * G; this.mk = 1 + this.k * 0.45; this.iv = 1 / (1 + this.k * this.G4); this.id = 1 / this.sdr; }
  /* v2.088 both half-steps in one go: the state is read once and written once, the division by the loop gain is worked out in set() (it was
     done at every half-step). Same filter, same numbers (to the last few bits) at under half the work */
  run(x) { const G = this.G, a = 1 - G, k = this.k, G4 = this.G4, iv = this.iv, dr = this.dr, id = this.id; let s1 = this.s1, s2 = this.s2, s3 = this.s3, s4 = this.s4;
    const h = 0.5 * (this.xp + x); this.xp = x;
    let q = (h - k * (G4 * h + a * (G * (G * (G * s1 + s2) + s3) + s4)) * iv) * dr, q2 = q * q, u = (q > 3 ? 1 : q < -3 ? -1 : q * (27 + q2) / (27 + 9 * q2)) * id;
    let v = (u - s1) * G, y = v + s1; s1 = y + v; v = (y - s2) * G; y = v + s2; s2 = y + v; v = (y - s3) * G; y = v + s3; s3 = y + v; v = (y - s4) * G; y = v + s4; s4 = y + v;
    const y1 = y;
    q = (x - k * (G4 * x + a * (G * (G * (G * s1 + s2) + s3) + s4)) * iv) * dr; q2 = q * q; u = (q > 3 ? 1 : q < -3 ? -1 : q * (27 + q2) / (27 + 9 * q2)) * id;
    v = (u - s1) * G; y = v + s1; s1 = y + v; v = (y - s2) * G; y = v + s2; s2 = y + v; v = (y - s3) * G; y = v + s3; s3 = y + v; v = (y - s4) * G; y = v + s4; s4 = y + v;
    this.s1 = s1; this.s2 = s2; this.s3 = s3; this.s4 = s4; return 0.5 * (y1 + y) * this.mk; }
  copy(o) { this.s1 = o.s1; this.s2 = o.s2; this.s3 = o.s3; this.s4 = o.s4; this.xp = o.xp; this.G = o.G; this.k = o.k; this.dr = o.dr; this.sdr = o.sdr; this.G4 = o.G4; this.mk = o.mk; this.iv = o.iv; this.id = o.id; }
  clear() { this.s1 = this.s2 = this.s3 = this.s4 = this.xp = 0; }
}
/* HOOK WANDER (2026-12-18, TODAY hkwalk): a slow random walk of pitch and cutoff while a note is held (an analog voice
   never sits still), on top of the per-note drift. Scaled by the patch's own drift: d*5 cents and d*8 % of cutoff rms,
   about 1.2 s to wander; a patch with drift 0 stays put. Shipped on (Wim, blind, strong, 2026-12-19). */
const WALK_E = Math.exp(-16 / (SR * 1.2)), WALK_N = Math.sqrt(1 - WALK_E * WALK_E);
const HPF_C = [1 - Math.exp(-2 * Math.PI * 120 / SR), 0, 1 - Math.exp(-2 * Math.PI * 250 / SR), 1 - Math.exp(-2 * Math.PI * 700 / SR)];
const VOWEL = { u: [300, 870, 0.6], o: [470, 900, 0.7], a: [740, 1150, 0.9], e: [450, 1900, 0.8] };
class HookVoice {
  constructor() { this.env = new Env(); this.fenv = new Env(); this.fl = new Ladder(); this.fr = new Ladder(); this.zl = new Ladder2(); this.zr = new Ladder2(); this.wp = 0; this.wc = 0; this.v1 = new Svf(); this.v2 = new Svf(); this.v3 = new Svf(); this.v4 = new Svf(); this.v5 = new Svf(); this.v6 = new Svf(); this.n1 = new Svf(); this.n2 = new Svf(); this.hpL = 0; this.hpR = 0; this.pwJ = 0; this.pwE = 0; this.jlG = 1;
    this.ph = new Float64Array(12); this.sp = new Float64Array(12); this.hz = 440; this.target = 440; this.age = 0; this.cnt = 0; this.l = 0; this.r = 0; this.lfo = 0; this.vib = 0; this.perf = 0; this.accP = 0; this.detC = 0; this.perfCut = 1; }
  on(m, vel, P, slide, layer, mod, fromHz, perf) { this.P = P; this.vel = P.ev ? 0.85 : vel; this.layer = layer == null ? 1 : layer; this.mod = mod || HK_MOD0; this.target = mtoh(m); const gl = (this.mod.gl > 0.005 ? this.mod.gl : P.gl) * HK_GS;
    if (slide && this.env.stage) { this.glide = 1 - Math.exp(-1 / ((gl || 0.05) * SR)); if (this.env.stage === 3) this.env.stage = 2; if (this.mod.dec < 0) this.env.stage = this.fenv.stage = 1; /* a short DECAY would leave the slid-to note silent */ return; }
    /* v1.0: glide starts from the last hook note played (not from whatever this voice played before) */
    this.glide = gl ? 1 - Math.exp(-1 / (gl * 0.35 * SR)) : 1; this.hz = gl && fromHz ? fromHz : this.target; this.age = 0;
    const d = P.drift || 0; this.dc = Math.pow(2, (Math.random() - 0.5) * d * 12 / 1200); this.dcut = 1 + (Math.random() - 0.5) * d * 0.25;
    if (!this.env.stage) { for (let i = 0; i < 12; i++) { this.ph[i] = Math.random(); this.sp[i] = 0; } this.fl.s1 = this.fl.s2 = this.fl.s3 = this.fl.s4 = 0; this.fr.s1 = this.fr.s2 = this.fr.s3 = this.fr.s4 = 0; this.zl.clear(); this.zr.clear();
      /* JUNO LANE stage 1+ (2026-12-20): dco = the layers are ONE oscillator, as a Juno's DCO: saw, pulse and sub start in phase (the sub at half the
         phase, so it flips where the saw resets), every note the same blend instead of a random comb between the layers. Unison copies (k > 0) and noise stay free. */
      if (P.dco) { const r = this.ph[0]; for (let li = 0, oi = 0; li < P.L.length; li++) { const Ly = P.L[li]; if (Ly.w !== 'noise') { const x = r * (Ly.mul || 1); this.ph[oi] = x - Math.floor(x); } oi += Ly.u || 1; } } }
    /* JUNO LANE (2026-12-20): jenv = one ADSR for filter and amp, as on a Juno (the filter envelope copies the amp's a/d/s/r); gate = the amp is a plain gate (the Juno's VCA GATE), the filter keeps its envelope; frel = the filter envelope's own release (else the amp's) */
    if (P.gate) this.env.on(0.003, 0.05, 1, 0.012); else this.env.on(P.a, P.d, P.s, P.r || 0.15);
    if (P.jenv) this.fenv.on(P.a, P.d, P.s, P.r || 0.15); else this.fenv.on(P.fa || 0.002, P.fd || 0.3, P.fs || 0, P.frel || P.r || 0.15);
    EMOD(this.env, this.mod, 1); EMOD(this.fenv, this.mod, 0);
    this.velCut = Math.pow(2, (P.vel || 0) * (vel - 0.75));
    /* PACK PERF (dev A/B flag; perf is null on every shipped note): the performance layer for the
       layer-engine voices — accent gain + filter brightness (accP clamped at 0: accents only ADD),
       the growing vibrato + scoop in tick(), the twin's detune/gain (passed by the hook2 handler) */
    if (perf) { this.perf = 1; this.accP = Math.max(0, perf.acc || 0); this.detC = perf.det || 0;
      this.perfV = perf.v ? 1 : 0; this.perfFl = perf.fl ? 1 : 0;
      this.vel *= (1 + 0.1 * this.accP) * (perf.g != null ? perf.g : 1); this.perfCut = 1 + 0.5 * this.accP; }
    else { this.perf = 0; this.accP = 0; this.detC = 0; this.perfCut = 1; this.perfV = 0; this.perfFl = 0; } }
  off() { this.env.off(); this.fenv.off(); }
  osc(L, k, f, i) { // one oscillator of a layer, f = normalized frequency
    let t = this.ph[i] + f; if (t >= 1) t -= 1; this.ph[i] = t; const w = L.w;
    if (w === 'saw') return 2 * t - 1 - blep(t, f);
    if (w === 'sq') { const pw = L.pwN; let v = t < pw ? 1 : -1; v += blep(t, f); let t2 = t + 1 - pw; if (t2 >= 1) t2 -= 1; v -= blep(t2, f); return v * 0.8; }
    if (w === 'tri') return (t < 0.5 ? 4 * t - 1 : 3 - 4 * t);
    if (w === 'sin') return SINE[Math.floor(t * 4096)];
    if (w === 'fm') { let mp = this.sp[i] + f * L.fr; mp -= Math.floor(mp); this.sp[i] = mp; let p = t + SINE[Math.floor(mp * 4096)] * this.fmI * L.fi / 6.283; p -= Math.floor(p); return SINE[Math.floor(p * 4096)]; }
    if (w === 'sync') { let s = this.sp[i] + f * this.syR; if (t < f) s = t * this.syR; s -= Math.floor(s); this.sp[i] = s; return 2 * s - 1; }
    return Math.random() * 2 - 1;
  }
  tick() { if (!this.env.stage) { this.l = this.r = 0; return; } const P = this.P; this.age++;
    if (this.hz !== this.target) this.hz += (this.target - this.hz) * this.glide;
    const fe = this.fenv.tick();
    if ((this.cnt++ & 15) === 0) {
      this.lfo += 16 * (P.vr || 5.2) / SR; if (this.lfo >= 1) this.lfo -= 1;
      let vd = (P.vib || 0) * Math.min(1, Math.max(0, (this.age / SR - (P.vd || 0.25)) * 2.5));
      let pb = 0, pcF = this.perfCut || 1;
      if (this.perf) { const as = this.age / SR;
        /* the layer's vibrato replaces the patch's own only on vibrato profiles
           (organs and line sounds keep theirs — no pitch bend at all) */
        if (this.perfV) { const r = Math.min(1, as / 0.3);
          pb = Math.sin(6.28319 * 5.3 * as) * 0.29 * r * r * (3 - 2 * r) - 0.2 * Math.exp(-as / 0.06) + this.detC * 0.01; vd = 0; }
        /* brass switch B (front-loaded accent), the layer-engine analogue of the
           DX path's nv/bright surge: the accent's brightness share peaks at the
           attack (x2.25) and settles to the sustained share with tau = 50 ms */
        if (this.perfFl && this.accP > 0) pcF = 1 + (pcF - 1) * (1 + 1.25 * Math.exp(-as / 0.05)); }
      let wf = 0, wcut = 1, jf = 0;
      if (P.drift) { const e = WALK_E, n = (Math.random() + Math.random() + Math.random() - 1.5) * 2 * WALK_N; this.wp = this.wp * e + n * P.drift * 5;
        const n2 = (Math.random() + Math.random() + Math.random() - 1.5) * 2 * WALK_N; this.wc = this.wc * e + n2 * P.drift * 0.08; wf = this.wp / 100; /* semitones: goes into the pitch's own power below (2026-12-30, one power less) */ wcut = 1 + Math.max(-0.5, this.wc); }
      /* JUNO LANE: the Juno LFO (P.jl = { r rate Hz, d delay s, p pitch semitones, f filter octaves, w pulse-width depth 0..1 }). One LFO shared by
         every voice (its phase runs on the clock, like the Juno's single LFO); its depth fades in over the delay after each note starts. */
      let jv = 0, jp = 0;
      /* stage 1+: jl.w 'tri' = the Juno's triangle LFO (default: sine, as stage 1 shipped); jl.t = LFO TRIG, each note starts the LFO at zero (its own phase) */
      if (P.jl) { const J = P.jl, ph = J.t ? (this.age / SR * (J.r || 5)) % 1 : (currentTime * (J.r || 5)) % 1, ramp = J.d ? Math.min(1, Math.max(0, this.age / SR / J.d)) : 1; jv = (J.w === 'tri' ? (ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4) : SINE[Math.floor(ph * 4096)]) * ramp; jp = (J.p || 0) * jv; jf = J.f ? J.f * jv : 0; /* octaves: goes into the filter's own power below */ this.pwJ = (jv + 1) * 0.5 * ramp; }
      this.pwE = fe;
      this.f0 = this.hz * this.dc * Math.pow(2, (vd * SINE[Math.floor(this.lfo * 4096)] + pb + jp + wf) / 12) / SR;
      let lf = P.flfo ? Math.pow(2, P.flfo * SINE[Math.floor(((this.age / SR * (P.flr || 0.5)) % 1) * 4096)]) : 1;
      /* v1.429 RIDE: the filter opens and closes slowly over 16 bars, on the song's clock (not per note), P.ride octaves deep */
      if (P.ride) lf *= Math.pow(2, P.ride * (0.5 - 0.5 * SINE[(Math.floor(((currentTime * BPM) / 3840) * 4096) + 1024) & 4095]));
      if (this.hz !== this.kH || P !== this.kP) { this.kH = this.hz; this.kP = P; this.kG = Math.pow(this.hz / 261.6, P.kt == null ? 0.5 : P.kt); } /* key tracking only changes with the note */
      const md = this.mod, cut = md.cut * (P.cut || 2000) * this.kG * Math.pow(2, ((P.fe || 0) * md.fe + Math.max(0, md.fe - 1) * 0.75) * fe + jf) * this.velCut * this.dcut * pcF * lf * wcut / SR;
      const dv = Math.min(1, (P.drv || 0) + md.drv); const FS = HK_ZDF ? this.zl : this.fl; const rz = md.rz ? (P.res || 0) + md.rz * Math.max(0, (P.vow || P.jenv ? 0.55 : 0.88) - (P.res || 0)) : P.res || 0; /* PEAK dial; the vowel and Juno-envelope patches jumped 10 dB at the full reach */ FS.set(cut, rz, dv); if (!HK_LIGHT && !(HK_ZDF && P.mono)) (HK_ZDF ? this.zr : this.fr).set(cut, rz, dv); /* HOOK FILTER 2: the flag picks the ladder pair */ /* v1.748 L3: one shared ladder */
      this.fmI = 1 + (P.L[0].fie || P.L[1] && P.L[1].fie || 0) * fe; this.syR = (P.sy || 1.5) * Math.pow(2, (P.sye || 0) * fe);
      if (P.hol) { this.n1.set(1250 / SR, 0.8); this.n2.set(1250 / SR, 0.8); }
      if (P.vow) { const A = VOWEL[P.vow[0]], B = VOWEL[P.vow[1]], m = Math.min(1, fe); this.v1.set((A[0] + (B[0] - A[0]) * m) / SR, 6); this.v2.set((A[1] + (B[1] - A[1]) * m) / SR, 8); this.v3.set((A[0] + (B[0] - A[0]) * m) / SR, 6); this.v4.set((A[1] + (B[1] - A[1]) * m) / SR, 8); this.v5.set((P.f3 || 2600) / SR, 4); this.v6.set((P.f3 || 2600) / SR, 4); }
    }
    const f0 = this.f0; let L = 0, R = 0, oi = 0;
    /* v1.474 each oscillator's frequency only changes with f0 (every 16 samples): worked out then, not every sample (the same numbers) */
    if (f0 !== this.cF0 || P !== this.cP) { this.cF0 = f0; this.cP = P; const F = this.cF || (this.cF = new Float64Array(64)); let q = 0;
      for (let li = 0; li < P.L.length; li++) { const Ly = P.L[li], fl = f0 * Ly.mul; for (let k = 0; k < Ly.u; k++) F[q++] = Math.min(0.45, fl * Ly.dm[k]); } }
    const F = this.cF;
    for (let li = 0; li < P.L.length; li++) { const Ly = P.L[li]; const g = Ly.g * (li ? this.layer : 1); if (!g) { oi += Ly.u; continue; }
      /* v1.474 x - floor(x) is exactly x % 1 for x >= 0, without the slow float modulo */
      if (Ly.w === 'sq') { if (Ly.pws) { /* JUNO LANE: PWM from the Juno LFO ('lfo'), the envelope ('env') or a fixed width ('man'); pwd 0..1 narrows the pulse from 50 % towards 5 % (as the Juno's PWM slider) */
          const m = Ly.pws === 'lfo' ? this.pwJ : Ly.pws === 'env' ? Math.min(1, this.pwE || 0) : 1; Ly.pwN = 0.5 - 0.45 * (Ly.pwd || 0) * m; }
        else { const y = this.age / SR * 0.7 + li * 0.3; Ly.pwN = (Ly.pw || 0.5) + (Ly.pwm || 0) * SINE[Math.floor((y - Math.floor(y)) * 4096)]; } }
      const ku = HK_LIGHT ? Math.min(Ly.u, 2) : Ly.u, gn = ku === Ly.u ? g : g * Math.sqrt(Ly.u / ku); /* v1.748 L3: unison capped at 2, level made up */
      /* v1.797 PERF: the common waves run in their own loops (no per-oscillator call or wave test each sample); the maths is osc()'s */
      const w = Ly.w, ph = this.ph, pl = Ly.pl, pr = Ly.pr;
      if (w === 'saw') { for (let k = 0; k < ku; k++) { const i = oi + k, f = F[i]; let t = ph[i] + f; if (t >= 1) t -= 1; ph[i] = t; let v = 2 * t - 1;
          if (t < f) { const x = t / f; v -= x + x - x * x - 1; } else if (t > 1 - f) { const x = (t - 1) / f; v -= x * x + x + x + 1; }
          v *= gn; L += v * pl[k]; R += v * pr[k]; } }
      else if (w === 'sq') { const pw = Ly.pwN; for (let k = 0; k < ku; k++) { const i = oi + k, f = F[i]; let t = ph[i] + f; if (t >= 1) t -= 1; ph[i] = t;
          let v = t < pw ? 1 : -1; if (t < f) { const x = t / f; v += x + x - x * x - 1; } else if (t > 1 - f) { const x = (t - 1) / f; v += x * x + x + x + 1; }
          let t2 = t + 1 - pw; if (t2 >= 1) t2 -= 1; if (t2 < f) { const x = t2 / f; v -= x + x - x * x - 1; } else if (t2 > 1 - f) { const x = (t2 - 1) / f; v -= x * x + x + x + 1; }
          v = v * 0.8 * gn; L += v * pl[k]; R += v * pr[k]; } }
      else for (let k = 0; k < ku; k++) { const x = this.osc(Ly, k, F[oi + k], oi + k) * gn; L += x * pl[k]; R += x * pr[k]; }
      oi += Ly.u; }
    /* JUNO LANE: the Juno's HPF before the VCF (P.hpf: 0 = a little bass boost, 1 = flat, 2 = thinner, 3 = thin; a gentle one-pole, ~250 / ~700 Hz) */
    if (P.hph || (P.hpf != null && P.hpf !== 1)) { const c = P.hph ? (P.hpC || (P.hpC = 1 - Math.exp(-2 * Math.PI * P.hph / SR))) : HPF_C[P.hpf] || 0; /* hph = the HPF in Hz (an imported Juno-60 slider), else the 4 steps */ this.hpL += c * (L - this.hpL); this.hpR += c * (R - this.hpR);
      if (P.hpf === 0 && !P.hph) { L += 0.4 * this.hpL; R += 0.4 * this.hpR; } else { L -= this.hpL; R -= this.hpR; } }
    let ol, or;
    const FL = HK_ZDF ? this.zl : this.fl, FR = HK_ZDF ? this.zr : this.fr;
    if (HK_LIGHT) ol = or = FL.run((L + R) * 0.5); /* v1.748 L3: the shared ladder runs the mono sum (the unison pan weights are symmetric, so the level holds) */
    else if (HK_ZDF && P.mono) { ol = or = FL.run(L); this.zrOld = true; } /* v2.088 a patch without spread is the same left and right: one ladder, not two */
    else { if (this.zrOld) { this.zr.copy(this.zl); this.zrOld = false; } ol = FL.run(L); or = FR.run(R); }
    if (P.vow) { /* v1.114: a third formant (~2.6 kHz, P.f3g) and a little more of the dry sound: the voice speaks clearly on good speakers instead of sounding muffled */ const g3 = P.f3g == null ? 0.9 : P.f3g, dr = P.vdry == null ? 0.28 : P.vdry; ol = this.v1.bp(ol) * 1.6 + this.v2.bp(ol) * 1.1 + this.v5.bp(ol) * g3 + ol * dr; if (HK_LIGHT) or = ol; else or = this.v3.bp(or) * 1.6 + this.v4.bp(or) * 1.1 + this.v6.bp(or) * g3 + or * dr; }
    if (P.hol) { ol -= P.hol * this.n1.bp(ol); if (HK_LIGHT) or = ol; else or -= P.hol * this.n2.bp(or); } /* house piano: the hollow middle (less 800 Hz - 2 kHz) */
    /* v1.429 SAMPLER: hold every P.srd-th sample and round it to P.bits bits, the grain of an old 12-bit sampler */
    if (P.bits) { if (((this.shc = (this.shc || 0) + 1) % (P.srd || 2)) === 1 || P.srd === 1) { const q = Math.pow(2, P.bits - 1); this.shl = Math.round(ol * q) / q; this.shr = Math.round(or * q) / q; } ol = this.shl || 0; or = this.shr || 0; }
    const a = this.env.tick() * this.vel * (P.out || 0.3);
    this.l = ol * a; this.r = or * a; }
}
/* turns a preset from the page into what the voice needs (unison detune and pan per oscillator) */

/* ---------- v1.118 SIX-OPERATOR FM (DX7 style), ported from Mutable Instruments Plaits 1.2 (plaits/dsp/fm: voice, operator, envelope,
   algorithms, dx_units, lfo; MIT, (c) Emilie Gillet). Plays the classic 128-byte DX7 patches from Plaits' built-in banks
   (CLAVINET, BRASS 1, STRINGS ...) as hook sounds. One change from the original: the algorithms run one sample at a time over three
   buses instead of Plaits' fused block renderers (same result, simpler). Envelopes and levels update every 16 samples, like Plaits' blocks. */
const DX_ALG = [[113,17,17,20,1,20],[1,17,17,20,113,20],[113,17,20,1,17,20],[49,17,84,1,17,20],[113,20,1,20,1,20],[49,84,1,20,1,20],[113,17,5,20,1,20],[1,17,117,20,1,20],[1,17,5,20,113,20],[1,5,20,113,17,20],[113,5,20,1,17,20],[1,5,5,20,113,20],[113,5,5,20,1,20],[113,5,17,20,1,20],[1,5,17,20,113,20],[113,17,2,37,5,20],[1,17,2,37,117,20],[1,17,17,117,5,20],[113,20,20,1,17,20],[1,5,20,113,20,20],[1,20,20,113,20,20],[113,20,20,20,1,20],[113,20,20,1,20,4],[113,20,20,20,4,4],[113,20,20,4,4,4],[113,5,20,1,20,4],[1,5,20,113,20,4],[4,113,17,20,1,20],[113,20,1,20,4,4],[4,113,17,20,4,4],[113,20,4,4,4,4],[116,4,4,4,4,4]];
const DX_COARSE = [-12,0,12,19.01955,24,27.863137,31.01955,33.688259,36,38.0391,39.863137,41.51318,43.01955,44.405276,45.688259,46.882687,48,49.049554,50.0391,50.97513,51.863137,52.707809,53.51318,54.282743,55.01955,55.726274,56.405276,57.05865,57.688259,58.295772,58.882687,59.450356];
const DX_AMS = [0, 0.2588, 0.4274, 1], DX_PMS = [0, 0.078125, 0.15625, 0.2578125, 0.4296875, 0.71875, 1.1953125, 2];
const dxOpLevel = l => (l < 20 ? (l < 15 ? (l * (36 - l)) >> 3 : 27 + l) : l + 28);
const dxPitchLevel = l => { const x = (l - 50) / 32, tail = Math.max(Math.abs(x + 0.02) - 1, 0); return x * (1 + tail * tail * 5.3056); };
const dxOpInc = r => { const rs = (r * 41) >> 6; return ((4 + (rs & 3)) * Math.pow(2, 2 + (rs >> 2))) / 16777216; };
const dxPitchInc = r => { const x = r * 0.01; return (1 + 192 * x * (x * x * x * x + 0.3333)) / (21.3 * 44100); };
function dxUnpack(d) {
  const P = { op: [], pe: { rate: [], level: [] } };
  for (let i = 0; i < 6; i++) {
    const o = d.slice(i * 17, i * 17 + 17), op = { rate: [], level: [] };
    for (let j = 0; j < 4; j++) { op.rate[j] = Math.min(o[j] & 127, 99); op.level[j] = Math.min(o[4 + j] & 127, 99); }
    op.bp = Math.min(o[8] & 127, 99); op.ld = Math.min(o[9] & 127, 99); op.rd = Math.min(o[10] & 127, 99); op.lc = o[11] & 3; op.rc = (o[11] >> 2) & 3;
    op.rs = o[12] & 7; op.ams = o[13] & 3; op.vs = (o[13] >> 2) & 7; op.lvl = Math.min(o[14] & 127, 99);
    op.mode = o[15] & 1; op.coarse = (o[15] >> 1) & 31; op.fine = Math.min(o[16] & 127, 99); op.det = Math.min((o[12] >> 3) & 15, 14);
    P.op.push(op);
  }
  for (let j = 0; j < 4; j++) { P.pe.rate[j] = Math.min(d[102 + j] & 127, 99); P.pe.level[j] = Math.min(d[106 + j] & 127, 99); }
  P.alg = d[110] & 31; P.fb = d[111] & 7; P.reset = (d[111] >> 3) & 1;
  P.lfo = { rate: Math.min(d[112] & 127, 99), delay: Math.min(d[113] & 127, 99), pmd: Math.min(d[114] & 127, 99), amd: Math.min(d[115] & 127, 99), wave: Math.min((d[116] >> 1) & 7, 5), pms: d[116] >> 4 };
  /* derived, as in Voice::Setup */
  const esc = 44100 / SR;
  P.ratio = P.op.map(op => {
    const det = op.mode === 0 && op.fine ? 1 + 0.01 * op.fine : 1;
    let base = op.mode === 0 ? DX_COARSE[op.coarse] : ((op.coarse & 3) * 100 + op.fine) * 0.39864;
    base += (op.det - 7) * 0.015;
    return (op.mode === 0 ? 1 : -1) * Math.pow(2, base / 12) * det;
  });
  P.head = P.op.map(op => 127 - dxOpLevel(op.lvl));
  P.env = P.op.map(op => {
    const gl = dxOpLevel(op.lvl), lv = [], inc = [];
    for (let i = 0; i < 4; i++) { let s = dxOpLevel(op.level[i]); s = (s & ~1) + gl - 133; lv[i] = 0.125 * (s < 1 ? 0.5 : s); }
    for (let i = 0; i < 4; i++) {
      let n = dxOpInc(op.rate[i]); let f = lv[(i + 3) % 4], t = lv[i];
      if (f === t) { n *= 0.6; if (i === 0 && !op.level[i]) n *= 20; }
      else if (f < t) { f = Math.max(6.7, f); t = Math.max(6.7, t); n = f === t ? 1 : n * 7.2 / (t - f); }
      else n *= 1 / (f - t);
      inc[i] = n * esc;
    }
    return { lv, inc, reshape: true };
  });
  { const lv = P.pe.level.map(dxPitchLevel), inc = [];
    for (let i = 0; i < 4; i++) { const f = lv[(i + 3) % 4], t = lv[i]; let n = dxPitchInc(P.pe.rate[i]); if (f !== t) n *= 1 / Math.abs(f - t); else if (i !== 3) n = 0.2; inc[i] = n * esc; }
    P.penv = { lv, inc, reshape: false }; }
  { const L = P.lfo, rs0 = L.rate === 0 ? 1 : (L.rate * 165) >> 6, rs = rs0 * (rs0 < 160 ? 11 : 11 + ((rs0 - 160) >> 4)), k = 0.005865;
    L.f = rs * k / SR;
    if (L.delay === 0) L.di = [100000 / SR, 100000 / SR]; else { let dd = 99 - L.delay; dd = (16 + (dd & 15)) << (1 + (dd >> 4)); L.di = [dd * k / SR, Math.max(0x80, dd & 0xff80) * k / SR]; }
    L.pd = L.pmd * 0.01 * DX_PMS[L.pms]; L.ad = L.amd * 0.01; }
  return P;
}
class DXEnv {
  constructor() { this.st = 3; this.ph = 1; this.start = 0; this.S = null; }
  set(S) { this.S = S; }
  val(stage, ph, start) { const S = this.S; let from = start === -100 ? S.lv[(stage + 3) % 4] : start, to = S.lv[stage];
    if (S.reshape && from < to) { from = Math.max(6.7, from); to = Math.max(6.7, to); ph *= (2.5 - ph) * 0.666667; } return ph * (to - from) + from; }
  render(gate, rate) { const S = this.S;
    if (gate) { if (this.st === 3) { this.start = this.val(this.st, this.ph, this.start); this.st = 0; this.ph = 0; } }
    else if (this.st !== 3) { this.start = this.val(this.st, this.ph, this.start); this.st = 3; this.ph = 0; }
    this.ph += S.inc[this.st] * rate;
    if (this.ph >= 1) { if (this.st >= 2) this.ph = 1; else { this.ph = 0; this.st++; } this.start = -100; }
    return this.val(this.st, this.ph, this.start); }
}
class DXVoice {
  constructor() { this.P = null; this.ph = new Float64Array(6); this.amp = new Float32Array(6); this.ai = new Float32Array(6); this.fr = new Float64Array(6);
    this.oe = [0, 1, 2, 3, 4, 5].map(() => new DXEnv()); this.pe = new DXEnv(); this.fb = [0, 0]; this.gate = false; this.note = 60; this.nv = 10; this.rg = 0; this.rc = 0; this.lpS = 0; this.lpK = 1;
    this.env = { stage: 0 }; this.age = 0; this.ttl = 0; this.l = 0; this.r = 0; this.cnt = 0; this.out = 0; this.bright = 0.5; this.lp = 0; this.lfoD = 0; this.quiet = 0; this.gain = 1; this.pan = 0.5; this.perf = 0; this.accV = 0; this.detC = 0; }
  on(m, vel, P, slide, layer, mod, fromHz, perf) {
    const D = P.dxP; if (!D) return;
    this.md = mod || null; this.gz = mod && mod.att > 0.04 ? 0 : 1; this.ge = 1; this.slow = 1;
    if (this.P !== D) { this.P = D; for (let i = 0; i < 6; i++) this.oe[i].set(D.env[i]); this.pe.set(D.penv); }
    this.note = m + (P.tr || 0); this.gate = true; this.age = 0; this.quiet = 0; this.cnt = 0;
    this.nv = 16 * (Math.cbrt(Math.max(0.001, Math.min(1, vel * (P.vel != null ? P.vel : 0.8)))) - 0.918);
    if (D.reset) this.ph.fill(0);
    if (D.lfo) { this.lfoD = 0; }
    this.bright = 0.5 + (P.br || 0) + 0.12 * Math.log2(Math.max(0.2, (mod && mod.cut) || 1));
    this.rg = P.rg || 0; /* v1.783 register discipline: modulator index scaling per octave above MIDI 60 (patch field, set by the fix lane) */
    this.rc = P.rc || 0; /* v1.783 and a register-tracking ceiling (kHz at MIDI 69, halving per octave above) for the fixed-ratio carrier partials the index cannot reach */
    this.gain = P.out || 0.3; this.env.stage = 1; this.cnt = 0;
    /* TRUMPET PERF (dev A/B flag; perf is null on every shipped note): breath from the metrical accent —
       velocity sensitivity and modulator brightness follow it; det/g exist for the section twin */
    this.perf = perf ? 1 : 0; this.accV = perf ? perf.acc || 0 : 0; this.detC = perf ? perf.det || 0 : 0;
    this.perfV = perf && perf.v ? 1 : 0; this.perfFl = perf && perf.fl ? 1 : 0;
    if (this.perf) { const accP = Math.max(0, this.accV); this.nv += 2.4 * accP; this.bright += 0.09 * accP; this.gain *= perf.g != null ? perf.g : 1 + 0.1 * accP; } } /* B2: accent clamped at 0 — accents only ADD, never duck (Wim: non-accented notes went silenter without reason) */
  off() { this.gate = false; }
  /* ATTACK / DECAY dials on an FM patch (2026-12-23): its six envelopes are the sound, so the dials work around them: a gain that
     swells in (att) or closes after the hit (dec left), and the envelopes run slower after the hit (dec right) */
  shape(n) { const md = this.md, dt = n / SR; if (!md || (!md.att && !md.dec)) { this.ge = 1; this.slow = 1; return; }
    const t = this.age / SR, x = -Math.min(0, md.dec || 0), y = Math.max(0, md.dec || 0), at = md.att > 0.04 ? md.att * md.att * 0.6 : 0;
    this.slow = t < 0.06 ? (md.att < 0 ? 1 - 4 * md.att : 1) : Math.pow(2, -2.6 * y);
    let g = at ? Math.min(1, t / at) : 1; if (x) g *= Math.exp(-Math.max(0, t - 0.02) * x * x / 0.12);
    this.ge = g; }
  block() { const D = this.P, n = 16, L = D.lfo; this.shape(n);
    this.lp += n * L.f; if (this.lp >= 1) this.lp -= 1;
    const lv = L.wave === 0 ? 2 * (this.lp < 0.5 ? 0.5 - this.lp : this.lp - 0.5) : L.wave === 4 ? 0.5 + 0.5 * Math.sin(2 * Math.PI * (this.lp + 0.5)) : L.wave === 1 ? 1 - this.lp : L.wave === 2 ? this.lp : L.wave === 3 ? (this.lp < 0.5 ? 0 : 1) : 0.5;
    this.lfoD = Math.min(1, this.lfoD + n * L.di[this.lfoD < 0.5 ? 0 : 1]);
    const ramp = this.lfoD < 0.5 ? 0 : (this.lfoD - 0.5) * 2, pmod = (lv - 0.5) * ramp * L.pd, amod = (1 - lv) * ramp * L.ad;
    const pe = this.pe.render(this.gate, n);
    /* TRUMPET PERF: a vibrato that grows in over 0.3 s (5.3 Hz, ~29 cents) and a -20-cent scoop settling in
       ~60 ms, plus the twin's detune. bend is in semitones and stays exactly 0 on shipped notes */
    let bend = 0;
    if (this.perf && this.perfV) { const as = this.age / SR, r = Math.min(1, as / 0.3); bend = Math.sin(6.28319 * 5.3 * as) * 0.29 * r * r * (3 - 2 * r) - 0.2 * Math.exp(-as / 0.06) + this.detC * 0.01; }
    const f0 = (55 / SR) * 0.25 * Math.pow(2, (this.note - 9 + (pe + pmod) * 12 + bend) / 12);
    /* BRASS SWITCH B (front-loaded accent, bench B3 combined): the accent's nv/bright
       boost peaks AT the attack and settles to the sustained level — extra = 1.25x the
       sustained contribution (nv +3.0*acc, bright +0.1125*acc), tau = 50 ms. accV <= 0
       adds exactly nothing — the floor rule holds. */
    let nvE = this.nv, brE = this.bright;
    if (this.perf && this.perfFl && this.accV > 0) { const fl = this.accV * Math.exp(-(this.age / SR) / 0.05); nvE += 3.0 * fl; brE += 0.1125 * fl; }
    { const w = this.md ? this.md.fe - 1 : 0; if (w) { const e = Math.exp(-(this.age / SR) / 0.22); brE += w > 0 ? 0.45 * w * e : 0.3 * w * e; } } /* WOW on an FM patch: its modulators open on the hit (left of centre: held back) */
    const rgA = this.rg * Math.max(0, this.note - 60) / 12; /* v1.783: level units per octave over 60, modulators only */
    if (this.rc) this.lpK = 1 - Math.exp((-2 * Math.PI * Math.min(16000, this.rc * 1000 * Math.pow(2, -Math.max(0, this.note - 69) / 12))) / SR); else this.lpK = 1;
    let alive = false;
    for (let i = 0; i < 6; i++) {
      const op = D.op[i]; this.fr[i] = D.ratio[i] < 0 ? -D.ratio[i] / SR : D.ratio[i] * f0;
      const rsc = Math.pow(2, op.rs * (this.note * 0.33333 - 7) * 0.03125);
      let level = this.oe[i].render(this.gate, n * rsc * this.slow);
      const x = this.note - op.bp - 15, crv = x > 0 ? op.rc : op.lc; let t = Math.abs(x);
      if (crv === 1 || crv === 2) { t = Math.min(t * 0.010467, 1); t = t * t * t * 96; } if (crv < 2) t = -t;
      const kb = t * (x > 0 ? op.rd : op.ld) * 0.02677, vs = nvE * op.vs, br = DX_ALG[D.alg][i] & 3 ? (brE - 0.5) * 32 : 0;
      level += 0.125 * Math.min(kb + vs + br, D.head[i]);
      if (rgA && (DX_ALG[D.alg][i] & 3)) level -= rgA; /* v1.783: high notes get a smaller index, so the top stops turning to glass */
      const lm = 1 - Math.pow(2, 6.4 * (DX_AMS[op.ams] * amod - 1));
      const a = Math.min(4, Math.pow(2, -14 + level * lm));
      this.ai[i] = (a - this.amp[i]) / n;
      if (a > 1e-4 || this.amp[i] > 1e-4) alive = true;
    }
    if (!this.gate && !alive) this.env.stage = 0; }
  tick() {
    if ((this.cnt++ & 15) === 0) this.block();
    const D = this.P, O = DX_ALG[D.alg], fs = D.fb ? Math.pow(2, D.fb) / 512 : 0, ph = this.ph, amp = this.amp;
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < 6; i++) {
      const oc = O[i], src = (oc >> 4) & 3, dst = oc & 3;
      ph[i] += this.fr[i]; if (ph[i] >= 1) ph[i] -= Math.floor(ph[i]);
      const inp = src === 0 ? 0 : src === 3 ? (this.fb[0] + this.fb[1]) * fs : src === 1 ? b1 : b2;
      let x = ph[i] + inp; x -= Math.floor(x); const fi = x * 4096, k = fi | 0;
      const v = (SINE[k] + (SINE[k + 1] - SINE[k]) * (fi - k)) * amp[i];
      amp[i] += this.ai[i];
      if (oc & 64) { this.fb[1] = this.fb[0]; this.fb[0] = v; }
      if (oc & 4) { if (dst === 0) b0 += v; else if (dst === 1) b1 += v; else b2 += v; } else { if (dst === 0) b0 = v; else if (dst === 1) b1 = v; else b2 = v; }
    }
    this.age++;
    let y = b0 * 0.25; y = y < -3 ? -1 : y > 3 ? 1 : (y * (27 + y * y)) / (27 + 9 * y * y); /* stmlib SoftClip, as in the Plaits engine */
    this.gz += (this.ge - this.gz) * 0.02; y *= this.gain * this.gz; if (this.lpK < 1) { this.lpS += this.lpK * (y - this.lpS); y = this.lpS; } this.l = y; this.r = y; }
}

function hookPrep(P) { if (P.dx) { P.dxP = dxUnpack(P.dx); P.L = P.L || []; return P; } P.L.forEach(Ly => { Ly.u = Ly.u || 1; Ly.mul = Math.pow(2, (Ly.o || 0) / 12); const det = Ly.det || 0, w = (Ly.wid == null ? 0.7 : Ly.wid) * 0.6; /* v1.0: kept narrower so the mix stays as wide as the reference songs */
  const offs = Ly.u === 1 ? [0] : Ly.u === 2 ? [-0.5, 0.5] : [-1, 0, 1]; Ly.dm = offs.map(o => Math.pow(2, o * det / 1200));
  Ly.pl = offs.map(o => Math.sqrt(0.5 * (1 - o * w)) / Math.sqrt(Ly.u)); Ly.pr = offs.map(o => Math.sqrt(0.5 * (1 + o * w)) / Math.sqrt(Ly.u)); }); P.mono = P.L.every(Ly => Ly.u === 1); return P; }

/* ---------- processor ---------- */
class DiscoEngine extends AudioWorkletProcessor {
  constructor() {
    super(); this.q = []; this.frame = 0;
    this.bass = new BassVoice(); this.chank = new ChankVoice(); this.str = []; for (let i = 0; i < 10; i++) this.str.push(new StrVoice());
    this.hs = new StrVoice(); this.hs2 = new StrVoice(); /* v1.0 SECTION: two more players on the high line, each a few cents off, with their own vibrato speed and a slower bow */ this.hsx = [new StrVoice(), new StrVoice(), new StrVoice(), new StrVoice()]; /* v1.0: a section of 5 players */ this.hk = new StrVoice(); this.hk2 = new StrVoice(); this.lead = [new LeadVoice(), new LeadVoice(), new LeadVoice(), new LeadVoice()]; this.li = 0; this.hv = Array.from({ length: 6 }, () => new HookVoice()); this.hvi = 0; this.dxv = Array.from({ length: 6 }, () => new DXVoice()); this.dxi = 0; this.hkP = {}; this.hkLayer = 1; this.hkMod = { cut: 1, fe: 1, drv: 0, gl: 0 }; this.hkLastHz = 0; this.pk = Array.from({ length: 12 }, () => new LeadVoice()); this.pki = 0; this.pb = new LeadVoice();
    this.ens = new Ensemble(); this.slpL = new Svf(); this.slpR = new Svf(); /* v0.191: the strings layer has its own bus, ensemble and filter (it used to share the keys' output) */ this.stMod = { att: 0, dec: 0 }; this.bsDec = 0; this.kyDec = 0; /* DECAY right of centre for bass and chords (0..1); its left half is the page's (decOn) */ this.ens2 = new Ensemble(); this.s2L = new Svf(); this.s2R = new Svf(); this.ens2Idle = 99999; this.ps = Array.from({ length: 18 }, () => new LeadVoice()); this.psi = 0; this.strCut = 0.15; this.strQ = 0.7; this.lfo = 0; this.lfoAmt = 0; this.ensIdle = 99999; this.leadKind = 'brass'; this.ids = {};
    this.hsReg = 0.55; this.hsNote = 69; this.hsRegF = 1; /* v1.783: strings filter register tracking; v1.786 the decided slope 0.55 is the default here (cfg hsReg can still set it, 0 = the old fixed cut) */
    this.seq = 0; this.qt = new Int32Array(6); this.gone = new Uint8Array(6); this.port.onmessage = e => { const m = e.data; if (m.ev === 'cfg') this.cfg(m); else { this.seq++; if (m.ev !== 'panic') { const k = MI_OUT_OF(m); if (k < 0) { this.gone.fill(0); this.qt.fill(0); } else { this.gone[k] = 0; this.qt[k] = 0; } } const q = this.q; let i = q.length; while (i > 0 && q[i - 1].t > m.t) i--; q.splice(i, 0, m); } };
    this.cfg({ strCut: 7000, ens: [0.6, 0.55], lfo: 0 });
  }
  cfg(m) { if (m.hsSnap != null) HS_SNAP = !!m.hsSnap; if (m.vibTap != null) VIBTAP_ON = !!m.vibTap; if (m.tight != null) TUNE_TIGHT = !!m.tight; if (m.hkZdf != null) HK_ZDF = !!m.hkZdf; if (m.lpPark != null) this.lpPark = !!m.lpPark; if (m.lpStr != null) this.lpStr = !!m.lpStr; if (m.lpHk != null) HK_LIGHT = !!m.lpHk; /* v1.748 PERF PROTOTYPE levers (PERF TEST only) */ if (m.bpm) BPM = m.bpm; if (m.bassMode != null) BASS_MODE = m.bassMode; if (m.bsMix) BS_MIX = m.bsMix; if (m.strV2 != null) STR_V2 = !!m.strV2; if (m.bsPg) BS_PG = m.bsPg; if (m.hkP) { for (const k in m.hkP) this.hkP[k] = hookPrep(m.hkP[k]); } if (m.hkLayer != null) this.hkLayer = m.hkLayer; if (m.hkMod) Object.assign(this.hkMod, m.hkMod); if (m.stMod) Object.assign(this.stMod, m.stMod); if (m.bsDec != null) this.bass.dec = this.bsDec = m.bsDec; if (m.kyDec != null) this.kyDec = m.kyDec; if (m.ens2) this.ens2.set(m.ens2[0], m.ens2[1]); if (m.gtr) Object.assign(this.chank.G, m.gtr); if (m.hsP) this.hsP = m.hsP; if (m.strCut) this.strCut = m.strCut / SR; /* v1.0: the strings layer has its own, brighter filter (the chords' string pad keeps strCut) */ if (m.hsCut) this.hsCut = m.hsCut / SR; if (m.ens) this.ens.set(m.ens[0], m.ens[1]); if (m.lfo != null) this.lfoAmt = m.lfo; if (m.lead) this.leadKind = m.lead; if (m.hsReg != null) this.hsReg = m.hsReg; if (m.leadP) for (const k in m.leadP) if (LEADP[k]) Object.assign(LEADP[k], m.leadP[k]); /* v1.783: register slope + Plaits patch overrides from the page (the patch fix lane's cfg channel) */ this.slpL.set(this.strCut, this.strQ); this.slpR.set(this.strCut, this.strQ); this.s2L.set((this.hsCut || this.strCut) * this.hsRegF, this.strQ); this.s2R.set((this.hsCut || this.strCut) * this.hsRegF, this.strQ); }
  strOn(notes, a, d, s, r, reg, gain, ttl, fall, bendFrom, bus, sw, orc, sid) {
    orc = STR_V2 && orc && bus; let si = 0;
    for (const m of notes) { let v = this.str.find(x => !x.env.stage); if (!v) { /* stage C: a keys bed voice (sid 'kb..') is stolen last */ const kb = x => typeof x.sid === 'string' && x.sid[0] === 'k' && x.sid[1] === 'b'; const L = this.str.filter(x => !kb(x)); v = (L.length ? L : this.str).reduce((p, c) => c.age > p.age ? c : p); }
      v.on(m, a, d, s, r, reg, gain, false, orc); v.sid = sid; v.si = si++; /* v1.475 a held note the page can move (strMv) */ v.vibDepth = orc ? 0.1 : 0.06; v.pan = 0.25 + 0.5 * ((m * 7) % 12) / 11; v.ttl = ttl; v.fall = fall; v.bus = bus ? 1 : 0; v.sw = sw || orc ? 1 : 0;
      if (!bus && this.kyDec) EMOD(v.env, { att: 0, dec: this.kyDec }, 1);
      if (bus && this.stMod.dec) EMOD(v.env, { att: 0, dec: this.stMod.dec }, 1); /* DECAY dial; the page writes this event's attack */
      if (bendFrom) { v.bend = 0; v.bendT = bendFrom; v.bk = 1 - Math.exp(-1 / (0.45 * SR / 3)); } }
  }
  apply(e) {
    const ev = e.ev;
    if (ev === 'bass') { this.bass.on(e.m, e.vel, e.mode, e.slide, e.ghost, e.tone, e.br, e.body); this.bassOffAt = e.len != null ? this.frame + Math.round(e.len * SR) : 0; }
    else if (ev === 'bassOff') { this.bass.off(); this.bassOffAt = 0; }
    else if (ev === 'chank') this.chank.strum(e.notes, e.kind != null ? e.kind : e.acc, e.up, e.vel, this.frame, e.len, (e.br || 1) * (e.gd ? 0.8 : 1), e.gd);
    else if (ev === 'str') this.strOn(e.notes, e.a, e.d, e.s, e.r, e.reg, e.gain, Math.round(e.len * SR), e.fall, 0, e.bus, e.sw, e.orc, e.id);
    /* v1.475 STRINGS MOVE WITH THE CHORDS: a held string note (str or Plaits strings) glides to a new note in e.g seconds, no new bow;
       e.i picks one voice of the chord (the gliding pad moves them one at a time), e.len (s) sets how much longer it holds */
    else if (ev === 'strMv') { const mv = v => { if (v.sid !== e.id || !v.env.stage || v.env.stage === 3 || (e.i != null && v.si !== e.i)) return; v.target = mtoh(e.m); v.glide = 1 - Math.exp(-1 / (Math.max(0.002, e.g || 0.03) * SR)); if (e.len != null) v.ttl = v.age + Math.max(1, Math.round(e.len * SR)); }; this.str.forEach(mv); this.ps.forEach(mv); }
    else if (ev === 'strOff') { const off = v => { if (v.sid === e.id && v.env.stage) { v.ttl = 0; v.off(); } }; this.str.forEach(off); this.ps.forEach(off); }
    else if (ev === 'ps') { let si = 0; for (const m of e.notes) { if (m > this.hsNote) this.hsNote = m; /* v1.783: the strings filter follows the line's register */ const v = this.ps[this.psi]; this.psi = (this.psi + 1) % 18; v.on(m, e.vel, e.kind, false, (e.cm || 1) * (e.br || 1), e.br); v.sid = e.id; v.si = si++; if (e.a) { /* swell: slow bow, the filter opens with it */ v.env.on(Math.max(v.P.a, e.a), v.P.d, v.P.sus, 0.3); v.fenv.on(e.a * 1.3, 0.5, 0.75, 0.3); } { const M = e.a ? { att: 0, dec: this.stMod.dec } : this.stMod; EMOD(v.env, M, 1); EMOD(v.fenv, M, 0); } v.ttl = v.age + Math.max(1, Math.round((e.len || 0.3) * SR)); v.pan = 0.25 + 0.5 * ((m * 7) % 12) / 11; } }
    else if (ev === 'pull') this.strOn(e.notes, 0.004, 0.25, 0.4, 0.25, 0.55, 1.3, Math.round(0.32 * SR), 0, -12);
    else if (ev === 'hs') { this.hsNote = e.oct ? e.m + 12 : e.m; /* v1.783: the section's top note sets the register */ const H = this.hsP || { a: 0.07, reg: 0.75, vib: 0.18, g: 2.2 }; const orc = STR_V2 && e.orc; this.hs.on(e.m, e.a != null ? e.a : H.a, 0.4, 0.85, 0.35, clamp((e.reg != null ? e.reg : H.reg) + 0.4 * Math.log(e.br || 1), 0, 1), H.g * 0.8 * (e.vel != null ? e.vel : 1), true, orc); const hM = e.a != null ? { att: 0, dec: this.stMod.dec } : this.stMod; EMOD(this.hs.env, hM, 1); this.hs.bow(orc ? 0.08 * (e.vel != null ? e.vel : 1) : 0); this.hs.vibDepth = H.vib * (e.vs || 1) * (VIBTAP_ON ? VIBTAP(e.m) : 1); this.hs.pan = 0.62; this.hs.ttl = e.len != null ? Math.round(e.len * SR) : 0;
      /* v1.0 SECTION: 4 more players, each a little out of tune (a new random few cents every note), a little late (0-30 ms), with its own vibrato speed and depth and its own seat left to right */
      for (let k = 0, KH = this.lpStr ? 1 : 4; k < KH; k++) { const v = this.hsx[k], a0 = e.a != null ? e.a : H.a, ks = k % 2, was = v.env.stage; /* v1.748 L2: LIGHT prototype plays 2 section players instead of 5 (hs + 1 hsx) */ v.on(e.m, a0 * (1.4 + 0.35 * k) + 0.012 * (k + 1), 0.4, 0.85, 0.36 + 0.05 * k, Math.max(0.05, (e.reg != null ? e.reg : H.reg) - 0.05 * (k + 1)), H.g * 0.36 * (e.vel != null ? e.vel : 1), true, orc); EMOD(v.env, hM, 1); v.vibDepth = H.vib * (e.vs || 1) * (0.7 + 0.5 * Math.random()) * (VIBTAP_ON ? VIBTAP(e.m) : 1); v.vibRate = 4.4 + 1.6 * Math.random(); v.vibPh = Math.random(); v.det = TUNE_TIGHT ? 0 : (ks ? -1 : 1) * (0.03 + 0.06 * Math.random()); v.pan = [0.4, 0.88, 0.15, 0.72][k]; v.wait = was ? 0 : Math.floor(Math.random() * 0.03 * SR); v.ttl = this.hs.ttl; }
      if (e.oct) { this.hs2.on(e.m + 12, 0.07, 0.4, 0.85, 0.35, 0.8, 0.7, true, orc); EMOD(this.hs2.env, hM, 1); this.hs2.vibDepth = 0.18 * (VIBTAP_ON ? VIBTAP(e.m + 12) : 1); this.hs2.pan = 0.4; this.hs2.ttl = this.hs.ttl; } }
    else if (ev === 'hsOff') { this.hs.off(); this.hs2.off(); this.hsx.forEach(v => v.off()); }
    else if (ev === 'hk') { const ttl = e.len != null ? Math.round(e.len * SR) : 0;
      this.hk.on(e.m, 0.012, 0.25, 0.75, 0.18, 0.58, 1.7, !!e.slide); this.hk.vibDepth = 0.08; this.hk.pan = 0.44; this.hk.ttl = ttl;
      this.hk2.on(e.m + 12, 0.012, 0.25, 0.75, 0.18, 0.66, 1.0, !!e.slide); this.hk2.vibDepth = 0.08; this.hk2.pan = 0.58; this.hk2.ttl = ttl; }
    else if (ev === 'hkOff') { this.hk.off(); this.hk2.off(); }
    else if (ev === 'lead') { let v = this.lead[this.li]; if (!e.slide) { this.li = (this.li + 1) % 2; v = this.lead[this.li]; } v.on(e.m, e.vel, e.kind || this.leadKind, e.slide, e.cut); v.ttl = e.len != null ? v.age + Math.max(1, Math.round(e.len * SR)) : 0; let v2 = null;
      if (e.dbl) { v2 = this.lead[2 + this.li]; v2.on(e.m + e.dbl, e.vel * (e.dl || 0.55), e.kind || this.leadKind, e.slide, (e.cut || 1) * 0.85); v2.ttl = e.len != null ? v2.age + Math.max(1, Math.round(e.len * SR)) : 0; } /* octave doubling: a fatter hook */
      if (e.id != null) this.ids[e.id] = v2 ? [v, v2] : v; }
    else if (ev === 'hkcut') this.hkMod.cut = e.v; /* v1.115: the hook's filter opening, on the bar line */
    else if (ev === 'hook2') { const P = this.hkP[e.kind]; if (!P) return; HK_GS = e.len ? Math.max(0.1, Math.min(1, (e.len - 0.05) / 0.35)) : 1; const dx = !!P.dxP, pool = dx ? this.dxv : this.hv, ik = dx ? 'dxi' : 'hvi'; const pick = () => { let best = null; for (let j = 0; j < 6; j++) { const c = pool[(this[ik] + j) % 6]; if (!c.env.stage) { best = c; this[ik] = (this[ik] + j + 1) % 6; break; } } if (!best) { best = pool[this[ik]]; this[ik] = (this[ik] + 1) % 6; } return best; };
      let v; if (e.slide && this.hvLast && this.hvLast.env.stage && (this.hvLast instanceof DXVoice) === dx) v = this.hvLast; else v = pick(); if (dx && v === this.hvLast && e.slide && v.gate) { v.note = e.m + (P.tr || 0); if (this.hkMod.dec < 0) v.age = 0; } else v.on(e.m, e.vel, P, e.slide, this.hkLayer, this.hkMod, this.hkLastHz, e.perf != null ? { acc: e.perf.a, v: e.perf.v, fl: e.perf.fl } : null); this.hkLastHz = mtoh(e.m); v.ttl = e.len != null ? v.age + Math.max(1, Math.round(e.len * SR)) : 0; this.hvLast = v; let v2 = null, vt = null;
      /* TRUMPET PERF (dev A/B): the section twin — the same DX patch +7 cents at 0.38 gain, flagged trumpet notes only */
      if (e.perf != null && e.perf.tw && v.age === 0) { for (let j = 0; j < 6; j++) { const c = pool[(this[ik] + j) % 6]; if (c !== v && !c.env.stage) { vt = c; this[ik] = (this[ik] + j + 1) % 6; break; } } if (!vt) { const c = pool[this[ik] % 6]; if (c !== v) { vt = c; this[ik] = (this[ik] + 1) % 6; } } if (vt) { vt.on(e.m, e.vel, P, false, this.hkLayer, this.hkMod, 0, { acc: e.perf.a, det: 7, g: 0.38, v: e.perf.v, fl: e.perf.fl }); vt.ttl = v.ttl ? vt.age + (v.ttl - v.age) : 0; } }
      /* v1.323 the second layer may be a different patch (e.pk, a contrasting partner), from its own voice pool */
      if (e.dbl || e.pk) { const P2 = (e.pk && this.hkP[e.pk]) || P, dx2 = !!P2.dxP, pool2 = dx2 ? this.dxv : this.hv, ik2 = dx2 ? 'dxi' : 'hvi';
        for (let j = 0; j < 6; j++) { const c = pool2[(this[ik2] + j) % 6]; if (!c.env.stage && c !== v) { v2 = c; this[ik2] = (this[ik2] + j + 1) % 6; break; } }
        if (!v2) { v2 = pool2[this[ik2]] === v ? pool2[(this[ik2] + 1) % 6] : pool2[this[ik2]]; this[ik2] = (this[ik2] + 1) % 6; }
        v2.on(e.m + (e.dbl || 0), e.vel * (e.dl || 0.55) * (e.pk ? 0.02 + 0.98 * this.hkLayer : 1) /* THICK turns the layer partner too */, P2, false, this.hkLayer, this.hkMod, 0); v2.ttl = v.ttl ? v2.age + (v.ttl - v.age) : 0; }
      if (e.id != null) { const arr = v2 ? [v, v2] : [v]; if (vt) arr.push(vt); this.ids[e.id] = arr.length > 1 ? arr : v; } }
    else if (ev === 'pk') { for (const m of e.notes) { const v = this.pk[this.pki]; this.pki = (this.pki + 1) % 12; v.on(m, e.vel, e.kind, false, e.br || 1, e.br); if (this.kyDec) { const M = { att: 0, dec: this.kyDec }; EMOD(v.env, M, 1); EMOD(v.fenv, M, 0); } v.ttl = v.age + Math.max(1, Math.round((e.len || 0.2) * SR)); } }
    else if (ev === 'pb') { const v = this.pb; v.on(e.m, e.vel, e.kind, e.slide, e.br || 1, e.br); if (this.bsDec && v.age === 0) { const M = { att: 0, dec: this.bsDec }; EMOD(v.env, M, 1); EMOD(v.fenv, M, 0); } v.ttl = v.age + Math.max(1, Math.round((e.len || 0.2) * SR)); }
    else if (ev === 'leadOff') { const v = this.ids[e.id]; if (v) { (Array.isArray(v) ? v : [v]).forEach(x => x.off()); delete this.ids[e.id]; } }
    else if (ev === 'panic') { this.pb.off(); this.pk.forEach(v => v.off()); this.bass.off(); this.lead.forEach(v => v.off()); this.hv.forEach(v => v.off()); this.dxv.forEach(v => v.off()); this.str.forEach(v => v.off()); this.ps.forEach(v => v.off()); this.hs.off(); this.hs2.off(); this.hsx.forEach(v => v.off()); }
  }
  /* v0.169: nothing sounding? (drums-only intros and breaks) then the whole block is skipped */
  ensLim() { return this.lpPark ? 750 : 6000; } /* v1.748 L1: how long (samples) an ensemble keeps running after its input stops; 6000 = ~125 ms */
  idle() { if (this.bassOffAt) return false; if (this.pb.env.stage) return false; for (const v of this.pk) if (v.env.stage) return false; /* v0.223: the Plaits strings count too (they went silent after one block) */ for (const v of this.ps) if (v.env.stage) return false; if (this.ens2Idle < this.ensLim()) return false; const b = this.bass; if (b.env.stage) return false; if ((b.tone === 'steel' || b.tone === 'muted') && Math.abs(b.sv.s.o0) >= 1e-5) return false;
    const c = this.chank; if (c.q.length || c.nz > 0 || c.pk > 0) return false; for (const v of c.st) if (v.hz) return false;
    for (const v of this.str) if (v.env.stage) return false; if (this.hs.env.stage || this.hs2.env.stage || this.hk.env.stage || this.hk2.env.stage || this.hsx.some(v => v.env.stage)) return false;
    for (const v of this.lead) if (v.env.stage) return false; for (const v of this.hv) if (v.env.stage) return false; for (const v of this.dxv) if (v.env.stage) return false; return this.ensIdle >= this.ensLim(); }
  process(inputs, outputs) {
    const oB = outputs[0][0], oC = outputs[1], oS = outputs[2], oL = outputs[3][0], oL2 = outputs[3][1] || null, oK = outputs[4] ? outputs[4][0] : null, oH = outputs[5] || null, n = oB.length;
    const t0 = currentTime;if ((!this.q.length || this.q[0].t > t0 + n / SR) && this.idle()) { this.frame += n; this.quiet(outputs, true); return true; } /* v1.748 L1: with lpPark, a fully idle bass/chank skips its per-block setup too (the same idle checks as bass.tick/idle) */
    if (!this.lpPark || this.bass.env.stage || this.bassOffAt || (this.bass.v2() && !this.bass.bs.quiet()) || ((this.bass.tone === 'steel' || this.bass.tone === 'muted') && Math.abs(this.bass.sv.s.o0) >= 1e-5)) this.bass.setup(n);
    if (!this.lpPark || this.chank.q.length || this.chank.nz > 0 || this.chank.pk > 0 || this.chank.st.some(v => v.hz)) this.chank.setup(n);
    /* v1.471 ACTIVE LISTS: the sample loop only visits the voices that sound (it checked about 60 every sample). Same voices, same order: the same output */
    this.act();
    for (let i = 0; i < n; i++) {
      const tNow = t0 + i / SR;
      while (this.q.length && this.q[0].t <= tNow) { const m = this.q.shift(); /* v1.192 after a stutter, notes that are more than 60 ms late are dropped (note-offs still apply), so the band never rushes to catch up */
        if (tNow - m.t > 0.06 && !/Off$|^panic$|^hkcut$|^str$|^hs$|^ps$|^strMv$/.test(m.ev)) continue; try { this.apply(m); } catch (e) { /* one bad note must never silence the whole band */ } this.actDirty = true; } /* v1.758 string notes (str/hs/ps/strMv) are exempt from the late drop: one onset per bar or two, so a dropped late note is a whole missing swell, not one hit among hundreds */
      if (this.actDirty) this.act();
      const f = this.frame;
      if (this.bassOffAt && f >= this.bassOffAt) { this.bass.off(); this.bassOffAt = 0; }
      { const v = this.pb; let pbx = 0; if (v.env.stage) { if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } pbx = v.tick(); } oB[i] = this.bass.tick() + pbx; }
      if (oK) { let k = 0; const A = this.aPk; for (let j = 0, J = A.n; j < J; j++) { const v = A[j]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } k += v.tick(); } oK[i] = k; }
      this.chank.tick(f); oC[0][i] = this.chank.l; oC[1][i] = this.chank.r;
      let l = 0, r = 0, l2 = 0, r2 = 0;
      { const A = this.aStr; for (let j = 0, J = A.n; j < J; j++) { const v = A[j]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(v.fall ? 7 : 0, 0.35); } const x = v.tick(); if (v.bus) { l2 += x * (1 - v.pan); r2 += x * v.pan; } else { l += x * (1 - v.pan); r += x * v.pan; } }
      } { const A = this.aH; for (let q = 0, Q = A.n; q < Q; q++) { const h = A.h[q], v = A[q]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } const x = v.tick(); if (h < 2) { l2 += x * (1 - v.pan); r2 += x * v.pan; } else { l += x * (1 - v.pan); r += x * v.pan; } }
      } { const A = this.aHsx; for (let j = 0, J = A.n; j < J; j++) { const v = A[j]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } const x = v.tick(); l2 += x * (1 - v.pan); r2 += x * v.pan; }
      } { const A = this.aPs; for (let j = 0, J = A.n; j < J; j++) { const v = A[j]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } const x = v.tick() * 0.5; l2 += x * (1 - v.pan); r2 += x * v.pan; } }
      if (oH) { if (l2 !== 0 || r2 !== 0) this.ens2Idle = 0; else this.ens2Idle++; if (this.lpStr) { /* v1.748 L2: the second ensemble is bypassed; the strings layer keeps its own filter */ if (this.ens2Idle < 750) { oH[0][i] = this.s2L.lp(l2); oH[1][i] = this.s2R.lp(r2); } else { oH[0][i] = 0; oH[1][i] = 0; } } else if (this.ens2Idle < this.ensLim()) { this.ens2.tick(l2, r2); oH[0][i] = this.s2L.lp(this.ens2.ol); oH[1][i] = this.s2R.lp(this.ens2.or); } else { oH[0][i] = 0; oH[1][i] = 0; } } else { l += l2; r += r2; }
      if (l !== 0 || r !== 0) this.ensIdle = 0; else this.ensIdle++;
      if (this.ensIdle < this.ensLim()) { this.ens.tick(l, r); l = this.slpL.lp(this.ens.ol); r = this.slpR.lp(this.ens.or); } else { l = 0; r = 0; }
      if ((f & 63) === 0 && (this.lfoAmt || this.hsReg)) { if (this.lfoAmt) this.lfo += 64 * 0.13 / SR; const c = this.strCut * Math.pow(2, this.lfoAmt * Math.sin(2 * Math.PI * this.lfo)); this.slpL.set(c, this.strQ); this.slpR.set(c, this.strQ); /* v1.783: the strings cut also tracks the line's register — the higher the line, the darker the fixed cut runs, so the top octave stops turning harsh (the factor is smoothed per block; slope 0 leaves the old fixed cut exact) */ const tgt = this.hsReg ? Math.pow(2, (-this.hsReg * Math.max(0, this.hsNote - 69)) / 12) : 1; this.hsRegF += (tgt - this.hsRegF) * 0.25; { const c2 = c * (this.hsCut || this.strCut) / this.strCut * this.hsRegF; this.s2L.set(c2, this.strQ); this.s2R.set(c2, this.strQ); } }
      oS[0][i] = l; oS[1][i] = r;
      let ld = 0; for (let j = 0; j < 4; j++) { const v = this.lead[j]; if (!v.env.stage) continue; /* v1.471 a silent lead voice adds 0: skipped */ if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } ld += v.tick(); } let hl = 0, hr = 0; { const A = this.aHv; for (let j = 0, J = A.n; j < J; j++) { const v = A[j]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } v.tick(); hl += v.l; hr += v.r; } } { const A = this.aDx; for (let j = 0, J = A.n; j < J; j++) { const v = A[j]; if (!v.env.stage) continue; if (v.ttl && v.age >= v.ttl) { v.ttl = 0; v.off(); } v.tick(); hl += v.l; hr += v.r; } } oL[i] = ld + hl; if (oL2) oL2[i] = ld + hr;
      this.frame++;
    }
    this.quiet(outputs, false);
    return true;
  }
  /* v1.471 the voices that sound right now, in their fixed order (rebuilt at every block and after every note) */
  act() {
    this.actDirty = false;
    if (!this.aPk) { const L = k => { const a = new Array(k); a.n = 0; return a; }; this.aPk = L(12); this.aStr = L(10); this.aH = L(4); this.aH.h = new Int8Array(4); this.aHsx = L(4); this.aPs = L(18); this.aHv = L(6); this.aDx = L(6); }
    const fill = (A, src) => { let k = 0; for (let j = 0; j < src.length; j++) if (src[j].env.stage) A[k++] = src[j]; A.n = k; };
    fill(this.aPk, this.pk); fill(this.aStr, this.str); fill(this.aHsx, this.hsx); fill(this.aPs, this.ps); fill(this.aHv, this.hv); fill(this.aDx, this.dxv);
    const H = this.aH; let k = 0; const hh = [this.hs, this.hs2, this.hk, this.hk2]; for (let h = 0; h < 4; h++) if (hh[h].env.stage) { H[k] = hh[h]; H.h[k] = h; k++; } H.n = k;
  }
  /* v1.433 QUIET OUTPUTS: an output that has stayed at zero for 0.4 s is reported once; the main thread unplugs it, so the filters, chorus
     and effects behind it get real silence and the browser skips them. Any new note for that output plugs it back in before it plays */
  quiet(outputs, idle) {
    const lim = Math.round(0.4 * SR);
    for (let k = 0; k < 6; k++) {
      const o = outputs[k];
      let z = idle;
      if (!z && o) { z = true; for (let c = 0; c < o.length && z; c++) { const a = o[c]; for (let i = 0; i < a.length; i++) if (a[i] > 1e-6 || a[i] < -1e-6) { z = false; break; } } }
      if (!z) { this.qt[k] = 0; this.gone[k] = 0; continue; }
      this.qt[k] += 128;
      if (this.qt[k] >= lim && !this.gone[k]) { /* v1.758 never report an output quiet while a note for it is still queued: the main thread would unplug it before the note sounds (strings after a rest went missing this way — the planner works 0.5-1.2 s ahead, past this 0.4 s window) */
        let pend = false; for (let j = 0; j < this.q.length && !pend; j++) { const ok = MI_OUT_OF(this.q[j]); if (ok === k || ok < 0) pend = true; }
        if (!pend) { this.gone[k] = 1; this.port.postMessage({ quiet: k, seq: this.seq }); } }
    }
  }
}
/* which output an event plays on (-1: any) */
function MI_OUT_OF(m) {
  const e = m.ev;
  if (e === 'bass' || e === 'bassOff' || e === 'pb') return 0;
  if (e === 'chank') return 1;
  if (e === 'str') return m.bus ? 5 : 2;
  if (e === 'pull' || e === 'hk' || e === 'hkOff') return 2;
  if (e === 'lead' || e === 'leadOff' || e === 'hkcut') return 3;
  if (e === 'pk') return 4;
  if (e === 'hs' || e === 'hsOff' || e === 'ps') return 5;
  return -1;
}
registerProcessor('disco-engine', DiscoEngine);
/* v1.436 THE PLATE (LIGHT engine): a Dattorro plate reverb, a few delay lines that feed each other, at a small part of the cost of the
   browser's convolution reverb. Mono in, stereo out: 180 Hz cut, a little pre-delay, input diffusion, a figure-eight tank with damped highs,
   tuned to about 1.1 s. Lengths are the paper's (29761 Hz), scaled to the rate */
class DdPlate extends AudioWorkletProcessor {
  constructor() {
    super();
    const k = SR / 29761, L = n => Math.max(1, Math.round(n * k)), D = n => ({ b: new Float32Array(L(n) + 2), n: L(n), i: 0 });
    this.pre = D(330); this.ap = [D(142), D(107), D(379), D(277)]; this.apG = [0.75, 0.75, 0.625, 0.625];
    this.a1 = D(672); this.d1 = D(4453); this.a2 = D(1800); this.d2 = D(3720);
    this.b1 = D(908); this.e1 = D(4217); this.b2 = D(2656); this.e2 = D(3163);
    this.k = k; this.hp = 0; this.hx = 0; this.bw = 0; this.dA = 0; this.dB = 0;
    this.hpA = Math.exp((-2 * Math.PI * 180) / SR);
    this.decay = 0.3; this.damp = 0.42; this.band = 0.62; this.out = 0.32; /* level and length matched to the convolution reverb (1.1 s) */
  }
  static rd(d, o) { let j = d.i - (o % d.n); if (j < 0) j += d.n; return d.b[j]; }
  static wr(d, x) { d.b[d.i] = x; if (++d.i >= d.n) d.i = 0; }
  static ap(d, x, g) { const z = d.b[d.i], v = x + g * z; d.b[d.i] = v; if (++d.i >= d.n) d.i = 0; return z - g * v; }
  process(inputs, outputs) {
    const I = inputs[0], O = outputs[0];
    if (!O || !O[0]) return true;
    const oL = O[0], oR = O[1] || O[0], n = oL.length, inL = I && I[0], inR = I && (I[1] || I[0]);
    /* v1.466 the phone PERF TEST showed the reverbs up 60%: the plate ran all the time, also on RICH (where the big reverb plays) and in
       silence. Now it sleeps (outputs silence, does nothing) once its input has been silent for 4 seconds, the tail long gone */
    let loud = false;
    if (inL) for (let i = 0; i < n; i += 4) if (inL[i] > 1e-6 || inL[i] < -1e-6) { loud = true; break; }
    if (loud) this.qN = 0;
    else if ((this.qN = (this.qN || 0) + 1) > (4 * sampleRate) / n) return true;
    const R = DdPlate.rd, W = DdPlate.wr, A = DdPlate.ap, k = this.k, T = x => Math.round(x * k);
    const { pre, ap, apG, a1, d1, a2, d2, b1, e1, b2, e2 } = this;
    const t = [T(266), T(2974), T(1913), T(1996), T(1990), T(187), T(1066), T(353), T(3627), T(1228), T(2673), T(2111), T(335), T(121)];
    let { hp, hx, bw, dA, dB } = this;
    const hpA = this.hpA, dec = this.decay, dmp = this.damp, band = this.band, g = this.out;
    for (let i = 0; i < n; i++) {
      const x = inL ? 0.5 * (inL[i] + inR[i]) : 0;
      hp = hpA * (hp + x - hx); hx = x; /* 180 Hz high-pass */
      const p = pre.b[pre.i]; W(pre, hp);
      bw += band * (p - bw);
      let y = bw;
      for (let q = 0; q < 4; q++) y = A(ap[q], y, apG[q]);
      /* the tank: two branches, each feeding the other */
      const fa = y + dec * e2.b[e2.i], fb = y + dec * d2.b[d2.i];
      let u = A(a1, fa, -0.7); W(d1, u); u = d1.b[d1.i];
      dA += (1 - dmp) * (u - dA); u = A(a2, dA * dec, 0.5); W(d2, u);
      let v = A(b1, fb, -0.7); W(e1, v); v = e1.b[e1.i];
      dB += (1 - dmp) * (v - dB); v = A(b2, dB * dec, 0.5); W(e2, v);
      oL[i] = g * (R(e1, t[0]) + R(e1, t[1]) - R(b2, t[2]) + R(e2, t[3]) - R(d1, t[4]) - R(a2, t[5]) - R(d2, t[6]));
      oR[i] = g * (R(d1, t[7]) + R(d1, t[8]) - R(a2, t[9]) + R(d2, t[10]) - R(e1, t[11]) - R(b2, t[12]) - R(e2, t[13]));
    }
    Object.assign(this, { hp, hx, bw, dA, dB });
    return true;
  }
}
registerProcessor('dd-plate', DdPlate);
/* v0.198 sample recorder: starts on the exact frame of a bar, so the sample's start point is spot on */
class DdRec extends AudioWorkletProcessor {
  constructor(o) { super(); const p = o.processorOptions; this.t0 = p.t0; this.N = p.n; this.L = new Float32Array(this.N); this.R = new Float32Array(this.N); this.n = 0; this.done = false; }
  process(ins) { if (this.done) return false; const i = ins[0]; if (!i || !i.length) return true; const a = i[0], b = i[1] || a, f0 = currentFrame;
    for (let k = 0; k < a.length && this.n < this.N; k++) { if ((f0 + k) / sampleRate < this.t0) continue; this.L[this.n] = a[k]; this.R[this.n] = b[k]; this.n++; }
    if (this.n >= this.N) { this.done = true; this.port.postMessage({ L: this.L, R: this.R }, [this.L.buffer, this.R.buffer]); return false; } return true; } }
registerProcessor('dd-rec', DdRec);
/* v1.0 stems: a tap that streams its input in 1-second chunks from frame t0 until told to stop (so long songs never sit in one huge buffer) */
class DdTap extends AudioWorkletProcessor {
  constructor(o) { super(); this.t0 = o.processorOptions.t0; this.N = o.processorOptions.n || 1e12; this.got = 0; this.C = Math.round(sampleRate); this.L = new Float32Array(this.C); this.R = new Float32Array(this.C); this.n = 0; this.stop = false; this.port.onmessage = e => { if (e.data === 'stop') this.stop = true; }; }
  flush() { if (this.n) { const L = this.L.slice(0, this.n), R = this.R.slice(0, this.n); this.port.postMessage({ L, R }, [L.buffer, R.buffer]); } this.n = 0; }
  process(ins) { if (this.stop || this.got >= this.N) { this.flush(); this.port.postMessage({ end: true }); return false; } const i = ins[0], f0 = currentFrame; if (!i || !i.length) { /* silence still counts, so every stem keeps the same length */ for (let k = 0; k < 128; k++) { if ((f0 + k) / sampleRate < this.t0) continue; if (this.got >= this.N) break; this.L[this.n] = 0; this.R[this.n] = 0; this.got++; if (++this.n >= this.C) this.flush(); } return true; }
    const a = i[0], b = i[1] || a; for (let k = 0; k < a.length; k++) { if ((f0 + k) / sampleRate < this.t0) continue; if (this.got >= this.N) break; this.got++; this.L[this.n] = a[k]; this.R[this.n] = b[k]; if (++this.n >= this.C) this.flush(); } return true; } }
registerProcessor('dd-tap', DdTap);

