/* HOOK MOVE (45-sounds.js HKMOVE): does the movement cost the phone anything? The real engine file, headless, every moved sound with the movement
   on and off: ms of work per second of sound (fastest of N turns, on and off by turns), and how far the brightness and the level swing in a held note.
   node tools/hook-params/perf-move.mjs [turns] [the engine file to compare against, for the 'off' side] */
import fs from 'node:fs';
import vm from 'node:vm';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const ROOT = new URL('../../', import.meta.url).pathname,
  SR = 48000,
  N = +(process.argv[2] || 9);
const app = await loadWholeApp();
const D = JSON.parse(evalIn(app, `(()=>{const c=()=>JSON.parse(JSON.stringify(Object.fromEntries(Object.keys(HKMOVE).map(k=>[k,HOOK2[k]]))));const on=c();HKMOVE_OFF=true;hkMoveApply();const off=c();HKMOVE_OFF=false;hkMoveApply();return JSON.stringify({on,off})})()`));
const load = f => fs.readFileSync(f, 'utf8').replace('__SVF_SHIFT__', fs.readFileSync(ROOT + 'svf_shift.txt', 'utf8').trim()),
  NEW = load(ROOT + 'mi-worklet.js'),
  OLD = process.argv[3] ? load(process.argv[3]) : NEW;
function render(P, kind, notes, secs, keep, SRC = NEW) {
  let rs = 4242;
  const procs = {},
    sb = { sampleRate: SR, currentTime: 0, currentFrame: 0, console, __rnd: () => (rs = (rs * 16807) % 2147483647) / 2147483647, AudioWorkletProcessor: class { constructor() { this.port = { postMessage() {} }; } }, registerProcessor: (n, c) => (procs[n] = c) };
  const c = vm.createContext(sb);
  new vm.Script('Math.random=__rnd').runInContext(c);
  new vm.Script(SRC).runInContext(c);
  const e = new procs['disco-engine'](),
    send = m => e.port.onmessage({ data: m });
  send({ ev: 'cfg', hkP: JSON.parse(JSON.stringify(P)), bpm: 120, hkZdf: true });
  for (const [t, m, len] of notes) send({ t, ev: 'hook2', m, vel: 0.9, cut: 1, kind, slide: false, len, id: 1, dbl: 0, dl: 0.5, pk: null });
  const B = Math.ceil((secs * SR) / 128),
    L = keep ? new Float32Array(B * 128) : null,
    mk = n => Array.from({ length: n }, () => new Float32Array(128)),
    t0 = process.hrtime.bigint();
  for (let b = 0; b < B; b++) {
    const o = [mk(1), mk(2), mk(2), mk(2), mk(1), mk(2)];
    sb.currentTime = (b * 128) / SR;
    e.process([], o);
    if (keep) L.set(o[3][0], b * 128);
  }
  return { ms: Number(process.hrtime.bigint() - t0) / 1e6 / secs, L };
}
const busy = [];
for (let i = 0; i < 16; i++) for (const m of [60, 64, 67]) busy.push([0.05 + i * 0.5, m, 0.45]);
/* level and brightness per 100 ms (high-passed against whole) */
function track(L) {
  const w = SR / 10, out = [];
  for (let a = SR / 2; a + w < 7.5 * SR; a += w) {
    let e = 0, h = 0;
    for (let i = a; i < a + w; i++) { e += L[i] * L[i]; const d = L[i] - L[i - 1]; h += d * d; }
    out.push([10 * Math.log10(e / w + 1e-12), Math.sqrt(h / (e + 1e-12))]);
  }
  return out;
}
const sd = x => { const m = x.reduce((a, b) => a + b) / x.length; return [m, Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length)]; };
console.log('sound        ms/s off   on   cost   | held note: level off/on (dB)  brightness swing off/on (%)  level swing off/on (dB)');
let A = 0, C = 0;
for (const k of Object.keys(D.on)) {
  let on = 1e9, off = 1e9;
  for (let i = 0; i < N; i++) { off = Math.min(off, render(D.off, k, busy, 8, false, OLD).ms); on = Math.min(on, render(D.on, k, busy, 8).ms); }
  A += off; C += on;
  const t = ['off', 'on'].map(q => { const T = track(render(D[q], k, [[0.05, 60, 7.8]], 8, true, q === 'off' ? OLD : NEW).L), l = sd(T.map(x => x[0])), b = sd(T.map(x => x[1])); return { l: l[0], ls: l[1], b: (100 * b[1]) / b[0] }; });
  console.log(k.padEnd(12), off.toFixed(1).padStart(6), on.toFixed(1).padStart(6), ((100 * on) / off - 100).toFixed(1).padStart(5) + '%', ' |', t.map(x => x.l.toFixed(1)).join(' / '), '  ', t.map(x => x.b.toFixed(1)).join(' / '), '  ', t.map(x => x.ls.toFixed(2)).join(' / '));
}
if (process.argv[3]) {
  let w = -999;
  for (const k of Object.keys(D.off)) { const a = render(D.off, k, busy, 8, true, OLD).L, b = render(D.off, k, busy, 8, true, NEW).L; let e = 0, d = 0; for (let i = 0; i < a.length; i++) { e += a[i] * a[i]; d += (a[i] - b[i]) ** 2; } w = Math.max(w, 10 * Math.log10(d / e + 1e-20)); }
  console.log('the two engines, movement off: loudest difference', w.toFixed(0), 'dB');
}
console.log('ALL', A.toFixed(1), C.toFixed(1), ((100 * C) / A - 100).toFixed(1) + '%');
process.exit(0);
