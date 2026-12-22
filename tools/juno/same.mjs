/* JUNO LANE gate: render every hook patch (tools/hook-params/hook2.json, the post-load table) through two worklet
   files and compare the samples bit for bit. A new optional patch param must leave every patch that does not use it
   exactly as it was.

     cp mi-worklet.js /tmp/worklet-old.js   # before the change
     node tools/juno/same.mjs /tmp/worklet-old.js [mi-worklet.js]

   Also: OVR=file.json adds/overrides patches ({id: patch}) on both sides; MEASURE=1 prints a short brightness line per
   patch (new side) instead of the comparison, for checking what a new param does. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SR = 48000;
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/hook-params/hook2.json'), 'utf8'));
if (process.env.OVR) Object.assign(D.HOOK2, JSON.parse(fs.readFileSync(process.env.OVR, 'utf8')));
const SVF = fs.readFileSync(path.join(ROOT, 'svf_shift.txt'), 'utf8').trim();

function render(file, kind, notes, secs) {
  let rs = 4242;
  const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const procs = {};
  const sb = { sampleRate: SR, currentTime: 0, currentFrame: 0, console, __rnd: rnd,
    AudioWorkletProcessor: class { constructor() { this.port = { onmessage: null, postMessage() {} }; } },
    registerProcessor: (n, c) => (procs[n] = c) };
  const ctx = vm.createContext(sb);
  new vm.Script('Math.random = __rnd').runInContext(ctx);
  new vm.Script(fs.readFileSync(file, 'utf8').replace('__SVF_SHIFT__', SVF)).runInContext(ctx);
  const e = new procs['disco-engine']();
  const send = m => e.port.onmessage({ data: m });
  send({ ev: 'cfg', hkP: JSON.parse(JSON.stringify(D.HOOK2)), bpm: 120 });
  for (const [t, m, len, vel, slide] of notes) send({ t, ev: 'hook2', m, vel, cut: 1, kind, slide: !!slide, len, id: 1 });
  const N = Math.ceil(secs * SR / 128), L = new Float32Array(N * 128);
  for (let b = 0; b < N; b++) {
    const mk = c => Array.from({ length: c }, () => new Float32Array(128));
    const outs = [mk(1), mk(2), mk(2), mk(2), mk(1), mk(2)];
    sb.currentTime = b * 128 / SR;
    sb.currentFrame = b * 128;
    e.process([], outs);
    L.set(outs[3][0], b * 128);
  }
  return L;
}
/* overlapping notes (two voices at once), a slide, a long held note, a low and a high note */
const PHRASE = [[0, 48, 0.3, 0.8], [0.25, 55, 0.5, 0.9], [0.5, 60, 0.4, 0.7], [0.75, 64, 0.2, 1, 1], [1.0, 72, 1.2, 0.8], [1.5, 67, 0.3, 0.6]];
const ids = Object.keys(D.HOOK2).filter(k => D.HOOK2[k].L);
const [oldF, newF = path.join(ROOT, 'mi-worklet.js')] = process.argv.slice(2);
let bad = 0;
for (const id of ids) {
  const b = render(newF, id, PHRASE, 3);
  if (process.env.MEASURE) {
    let s = 0, d = 0, p = 0;
    for (let i = 1; i < b.length; i++) { s += b[i] * b[i]; d += (b[i] - b[i - 1]) ** 2; }
    for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i]));
    console.log(id.padEnd(14), 'rms', Math.sqrt(s / b.length).toFixed(4), 'bright', Math.sqrt(d / (s || 1)).toFixed(4), 'peak', p.toFixed(3));
    continue;
  }
  const a = render(oldF, id, PHRASE, 3);
  let diff = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { diff++; }
  if (diff) { bad++; console.log('DIFFERENT', id, diff + ' samples'); }
}
if (!process.env.MEASURE) console.log(bad ? bad + ' of ' + ids.length + ' patches changed' : 'all ' + ids.length + ' patches bit-identical');
process.exit(bad ? 1 : 0);
