/* PHYSICAL BRASS (2026-12-20): measures the PhysBrass voice of mi-worklet.js in Node at 44.1 and 48 kHz: per MIDI note the
   steady pitch (cents off) and level at a held breath, and how fast the note speaks.
   node tools/brass/phys.mjs            print the table
   node tools/brass/phys.mjs --chords   three-note stabs, BRASS STAB vs the horn, RMS and peak (the g of LEADP.pbrphys)
   node tools/brass/phys.mjs --write    measure with the tuning off and write PB_TUNE / PB_LVL into mi-worklet.js
   Level (PB_LVL): per note, a 0.16 s stab through the engine ('ps' events, as the strings voice plays it) on BRASS STAB
   (pbrstab) and on the physical horn with no level table; the table makes up the difference, so the horn follows BRASS
   STAB's loudness note for note (and the existing TRIM of the BRASS STAB sound stays right).
   Pitch: autocorrelation over 0.5-0.8 s with a parabolic peak; the period is searched near the expected one (+-40%), so
   an octave error cannot read as a tuning error. */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), WK = path.join(ROOT, 'mi-worklet.js');
export function brassCtx(SR, xf = s => s) {
  let rs = 4242; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, procs = {};
  const sb = { sampleRate: SR, currentTime: 0, currentFrame: 0, console, __rnd: rnd,
    AudioWorkletProcessor: class { constructor() { this.port = { onmessage: null, postMessage() {} }; } }, registerProcessor: (n, c) => (procs[n] = c) };
  const ctx = vm.createContext(sb); new vm.Script('Math.random = __rnd').runInContext(ctx);
  new vm.Script(xf(fs.readFileSync(WK, 'utf8')).replace('__SVF_SHIFT__', fs.readFileSync(path.join(ROOT, 'svf_shift.txt'), 'utf8').trim())).runInContext(ctx);
  return { ctx, sb, procs, run: src => new vm.Script(src).runInContext(ctx) };
}
export function stabRms(SR, kind, m, xf) {
  const C = brassCtx(SR, xf), e = new C.procs['disco-engine'](); e.port.onmessage({ data: { ev: 'cfg', bpm: 118 } });
  for (let i = 0; i < 2; i++) e.port.onmessage({ data: { t: 0.05 + i * 0.5, ev: 'ps', notes: [m], len: 0.16, kind, vel: 1 } });
  const N = Math.ceil(1.1 * SR / 128); let ss = 0;
  for (let b = 0; b < N; b++) { const outs = [1, 2, 2, 2, 1, 2].map(c => Array.from({ length: c }, () => new Float32Array(128))); C.sb.currentTime = b * 128 / SR; C.sb.currentFrame = b * 128; e.process([], outs); for (const o of outs) for (const ch of o) for (const v of ch) ss += v * v; }
  return 10 * Math.log10(ss / (N * 128) + 1e-30);
}
const noLvl = s => s.replace(/PB_LVL = \[[^\]]*\]/, 'PB_LVL = []');
const BELL = 0.5, BUZZ = 0.5, BREATH = 0.58; /* the voice's held breath (LEADP.pbrphys t) */
function note(C, SR, m, breath, tune) {
  const PB = C.run('PhysBrass'), v = new PB(), n = Math.round(0.8 * SR), x = new Float32Array(n), f = 440 * 2 ** ((m - 69) / 12) / SR;
  v.setup(f, m, BELL, BUZZ, tune); for (let i = 0; i < n; i++) x[i] = v.tick(breath);
  const s0 = Math.round(0.5 * SR); let ss = 0; for (let i = s0; i < n; i++) ss += x[i] * x[i]; const rms = Math.sqrt(ss / (n - s0));
  const win = Math.round(0.005 * SR); let sp = -1; for (let i = 0; i + win < n; i += win) { let q = 0; for (let j = 0; j < win; j++) q += x[i + j] ** 2; if (Math.sqrt(q / win) >= 0.5 * rms) { sp = (1000 * i) / SR; break; } }
  const T = SR / (f * SR), seg = x.subarray(s0, n), L = seg.length, cor = k => { let a = 0, e1 = 0, e2 = 0; for (let i = 0; i + k < L; i++) { a += seg[i] * seg[i + k]; e1 += seg[i] ** 2; e2 += seg[i + k] ** 2; } return a / Math.sqrt(e1 * e2 + 1e-12); };
  let bk = 0, bc = -9; for (let k = Math.floor(T * 0.6); k <= Math.ceil(T * 1.4); k++) { const c = cor(k); if (c > bc) { bc = c; bk = k; } }
  const c0 = cor(bk - 1), c2 = cor(bk + 1), off = (0.5 * (c0 - c2)) / (c0 - 2 * bc + c2 || 1e-9);
  return { rms, sp, cents: 1200 * Math.log2(T / (bk + off)), corr: bc };
}
export function measure(SR, notes, breath = BREATH, tune = true) { const C = brassCtx(SR); return notes.map(m => ({ m, ...note(C, SR, m, breath, tune) })); }
function chordDb(SR, kind, ch) {
  const C = brassCtx(SR), e = new C.procs['disco-engine'](); e.port.onmessage({ data: { ev: 'cfg', bpm: 118 } });
  for (let i = 0; i < 4; i++) e.port.onmessage({ data: { t: 0.05 + i * 0.5, ev: 'ps', notes: ch, len: 0.16, kind, vel: 1 } });
  const N = Math.ceil(2.4 * SR / 128); let ss = 0, pk = 0;
  for (let b = 0; b < N; b++) { const outs = [1, 2, 2, 2, 1, 2].map(c => Array.from({ length: c }, () => new Float32Array(128))); C.sb.currentTime = b * 128 / SR; C.sb.currentFrame = b * 128; e.process([], outs); for (const o of outs) for (const c of o) for (const v of c) { ss += v * v; pk = Math.max(pk, Math.abs(v)); } }
  return [10 * Math.log10(ss / (N * 128) + 1e-30), 20 * Math.log10(pk)];
}
if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--chords')) {
  for (const ch of [[52, 55, 59], [64, 67, 71], [72, 76, 79]]) { const a = chordDb(48000, 'pbrstab', ch), b = chordDb(48000, 'pbrphys', ch);
    console.log(ch.join('-'), 'BRASS STAB rms/peak', a.map(x => x.toFixed(1)).join('/'), 'horn', b.map(x => x.toFixed(1)).join('/'), 'rms diff', (b[0] - a[0]).toFixed(1)); }
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const write = process.argv.includes('--write'), M = []; for (let m = 24; m <= 108; m++) M.push(m);
  if (write) {
    /* tuning: the two rates averaged (the per-sample constants move the pitch a little between them); level vs C4 */
    const a = measure(44100, M, BREATH, false), b = measure(48000, M, BREATH, false);
    const tune = M.map((m, i) => (m > 95 ? 0 : +((a[i].cents + b[i].cents) / 2).toFixed(1))); /* above ~2 kHz the voice is clamped: no table */
    const lvl = M.map(m => +Math.min(18, Math.max(-18, stabRms(48000, 'pbrstab', m) - stabRms(48000, 'pbrphys', m, noLvl))).toFixed(1));
    let s = fs.readFileSync(WK, 'utf8');
    s = s.replace(/const PB_TUNE = \[[^\]]*\], PB_LVL = \[[^\]]*\];/, `const PB_TUNE = [${tune.join(', ')}], PB_LVL = [${lvl.join(', ')}];`);
    fs.writeFileSync(WK, s); console.log('written', tune.length, 'notes');
  }
  for (const SR of [44100, 48000]) for (const br of [0.35, BREATH, 0.85]) {
    const R = measure(SR, M.filter(m => m >= 40 && m <= 94 && m % 2 === 0), br, true), c = R.map(r => Math.abs(r.cents));
    console.log(`SR ${SR} breath ${br}: |cents| mean ${(c.reduce((p, q) => p + q, 0) / c.length).toFixed(1)} worst ${Math.max(...c).toFixed(1)}; speaks ${Math.min(...R.map(r => r.sp))}-${Math.max(...R.map(r => r.sp))} ms`);
    console.log('  ' + R.map(r => `${r.m}:${r.cents.toFixed(0)}c/${(20 * Math.log10(r.rms + 1e-9)).toFixed(0)}dB`).join(' '));
  }
}
