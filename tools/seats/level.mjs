/* THE SEATS (2026-12-19): level-match a seat's patch to the strings patch it stands in for, from the app's own voice
   engine (mi-worklet.js) in Node. Plays the same figure on both patches ('ps' events, the strings voice) and prints
   the RMS over the figure in dB. The TRIM.hstr entry (44f-patch-data.js) of the seat is then set so the two match.
   Stabs: a three-note chord, four 0.16 s hits. Lines: eight 16th notes at 118 BPM. Voice only (no channel/master). */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), SR = 48000;
function render(kind, evs, secs) {
  let rs = 4242; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647, procs = {};
  const sb = { sampleRate: SR, currentTime: 0, currentFrame: 0, console, __rnd: rnd,
    AudioWorkletProcessor: class { constructor() { this.port = { onmessage: null, postMessage() {} }; } }, registerProcessor: (n, c) => (procs[n] = c) };
  const ctx = vm.createContext(sb); new vm.Script('Math.random = __rnd').runInContext(ctx);
  new vm.Script(fs.readFileSync(path.join(ROOT, 'mi-worklet.js'), 'utf8').replace('__SVF_SHIFT__', fs.readFileSync(path.join(ROOT, 'svf_shift.txt'), 'utf8').trim())).runInContext(ctx);
  const e = new procs['disco-engine'](); e.port.onmessage({ data: { ev: 'cfg', bpm: 118 } });
  for (const [t, notes, len] of evs) e.port.onmessage({ data: { t, ev: 'ps', notes, len, kind, vel: 1 } });
  const N = Math.ceil(secs * SR / 128); let ss = 0, n = 0;
  for (let b = 0; b < N; b++) {
    const outs = [1, 2, 2, 2, 1, 2].map(c => Array.from({ length: c }, () => new Float32Array(128)));
    sb.currentTime = b * 128 / SR; sb.currentFrame = b * 128; e.process([], outs);
    for (const o of outs) for (const ch of o) for (const v of ch) { ss += v * v; n++; }
  }
  return 10 * Math.log10(ss / (N * 128) + 1e-30);
}
const d = 60 / 118 / 4, stab = [0, 1, 2, 3].map(i => [0.05 + i * 0.5, [64, 67, 71], 0.16]),
  line = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [0.05 + i * d, [[67, 69, 71, 74, 76, 74, 71, 69][i]], d * 0.85]);
const R = {};
for (const [k, f] of [['pbrsec', stab], ['pbrstab', stab], ['porgstab', stab], ['pbrsec', line], ['pstr', line], ['pgtrlick', line], ['parpsyn', line]])
  R[k + (f === stab ? ' stab' : ' line')] = +render(k, f, 2.4).toFixed(2);
console.log(JSON.stringify(R, null, 1));
