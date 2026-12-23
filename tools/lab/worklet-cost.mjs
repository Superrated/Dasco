/* WHAT DOES THE SYNTH ENGINE COST? (2026-12-23, Wim: "it seems we have worsened the performance") RICH had crept up 20 % between v1.820
   and v2.087, a little with every sound change, and nobody saw it. This plays the notes of the PERF TEST's song peak (worklet-cost-notes.json,
   captured from the app) through mi-worklet.js in plain Node, this tree and a commit in turn, and compares ms of work per second of music.
     node tools/lab/worklet-cost.mjs [ref, default origin/main]      exit 1 when this tree is more than 6 % heavier
   Steady to about 2 %. It weighs the synths only: the browser's own filters, reverbs and shapers need the PERF TEST (MENU > DEV) or perfRender. */
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
const ROOT = new URL('../../', import.meta.url).pathname,
  ref = process.argv[2] || 'origin/main',
  SR = 48000,
  SEC = 4.2,
  shift = fs.readFileSync(ROOT + 'svf_shift.txt', 'utf8').trim(),
  notes = JSON.parse(fs.readFileSync(ROOT + 'tools/lab/worklet-cost-notes.json'));
function engine(src) {
  let Engine = null,
    seed = 1;
  const g = vm.createContext({
    sampleRate: SR,
    currentTime: 0,
    currentFrame: 0,
    console,
    __rnd: () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648,
    AudioWorkletProcessor: class {
      constructor() {
        this.port = { postMessage() {}, onmessage: null };
      }
    },
    registerProcessor: (n, c) => n === 'disco-engine' && (Engine = c)
  });
  vm.runInContext('Math.random = __rnd', g);
  vm.runInContext(src.replace('__SVF_SHIFT__', shift), g);
  return () => {
    seed = 1;
    const e = new Engine(),
      send = m => e.port.onmessage({ data: { ...m } }),
      out = [1, 2, 2, 2, 1, 2].map(n => Array.from({ length: n }, () => new Float32Array(128)));
    notes.filter(m => m.ev === 'cfg').forEach(send);
    notes.filter(m => m.ev !== 'cfg').forEach(send);
    const t = performance.now();
    for (let b = 0; b < (SEC * SR) / 128; b++) {
      g.currentTime = (b * 128) / SR;
      g.currentFrame = b * 128;
      for (const o of out) for (const c of o) c.fill(0);
      e.process([], out);
    }
    return (performance.now() - t) / SEC;
  };
}
const now = engine(fs.readFileSync(ROOT + 'mi-worklet.js', 'utf8')),
  was = engine(execFileSync('git', ['-C', ROOT, 'show', ref + ':mi-worklet.js'], { encoding: 'utf8' }));
let a = 1e9,
  b = 1e9;
for (let i = 0; i < 7; i++) {
  a = Math.min(a, now());
  b = Math.min(b, was());
}
const d = 100 * (a / b - 1);
console.log(`synth engine: ${a.toFixed(0)} ms per second of music, ${ref} ${b.toFixed(0)} (${d >= 0 ? '+' : ''}${d.toFixed(0)} %)${d > 6 ? '  HEAVIER: find out why before you push' : ''}`);
process.exit(d > 6 ? 1 : 0);
