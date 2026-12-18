/* SOUND QUALITY perf + sanity (2026-12-18): the hook voice engine (mi-worklet.js) run headless in Node, old ladder vs
   HOOK FILTER 2 (hkZdf) vs HOOK FILTER 2 + HOOK WANDER (hkWalk). A diagnostic, never a gate (CLAUDE.md).
   1. CPU: a busy hook (3-note stabs every 8th, partner layer on, the 6-voice pool full) for 8 s, best of 5 runs,
      reported as ms of work per second of audio and as the ratio to the old engine.
   2. Sound: a held note per patch at C4 / C6, level (dB), brightness (centroid / f0) and the share of energy that is
      NOT on a harmonic of the note (aliasing + noise; high driven notes are where the old ladder folds back).
   node tools/hook-params/perf-snd.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)),
  ROOT = path.resolve(HERE, '..', '..');
const D = JSON.parse(fs.readFileSync(path.join(HERE, 'hook2.json'), 'utf8'));
const SR = 48000;
const SRC = fs
  .readFileSync(path.join(ROOT, 'mi-worklet.js'), 'utf8')
  .replace('__SVF_SHIFT__', fs.readFileSync(path.join(ROOT, 'svf_shift.txt'), 'utf8').trim());
function engine() {
  let rs = 4242;
  const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const procs = {};
  const sb = {
    sampleRate: SR,
    currentTime: 0,
    currentFrame: 0,
    console,
    __rnd: rnd,
    AudioWorkletProcessor: class {
      constructor() {
        this.port = { onmessage: null, postMessage() {} };
      }
    },
    registerProcessor: (n, c) => (procs[n] = c)
  };
  const ctx = vm.createContext(sb);
  new vm.Script('Math.random = __rnd').runInContext(ctx);
  new vm.Script(SRC, { filename: 'mi-worklet.js' }).runInContext(ctx);
  return { e: new procs['disco-engine'](), sb };
}
const MODES = {
  old: { hkZdf: false, hkWalk: false },
  zdf: { hkZdf: true, hkWalk: false },
  'zdf+walk': { hkZdf: true, hkWalk: true }
};
function run(kind, mode, notes, secs, keep) {
  const { e, sb } = engine();
  const send = m => e.port.onmessage({ data: m });
  send(Object.assign({ ev: 'cfg', hkP: JSON.parse(JSON.stringify(D.HOOK2)), bpm: 120 }, MODES[mode]));
  const part = process.env.NOPART ? null : D.LEAD_PARTNER[kind];
  for (const [t, m, len, vel] of notes)
    send({
      t,
      ev: 'hook2',
      m,
      vel,
      cut: 1,
      kind,
      slide: false,
      len,
      id: 1,
      dbl: part ? part[1] : 0,
      dl: part ? part[2] : 0.55,
      pk: part ? part[0] : null
    });
  const N = Math.ceil((secs * SR) / 128),
    L = keep ? new Float32Array(N * 128) : null;
  const mk = c => Array.from({ length: c }, () => new Float32Array(128));
  const t0 = process.hrtime.bigint();
  for (let b = 0; b < N; b++) {
    const outs = [mk(1), mk(2), mk(2), mk(2), mk(1), mk(2)];
    sb.currentTime = (b * 128) / SR;
    sb.currentFrame = b * 128;
    e.process([], outs);
    if (keep) for (let i = 0; i < 128; i++) L[b * 128 + i] = 0.5 * (outs[3][0][i] + outs[3][1][i]);
  }
  return { ms: Number(process.hrtime.bigint() - t0) / 1e6, L };
}
/* ---- 1. CPU ---- */
const PATCHES = [
  'supersaw',
  'italosq',
  'widestab',
  'warmbrass',
  'spacelead',
  'voxsynth',
  'velvetstab',
  'ridestab'
].filter(k => D.HOOK2[k]);
const busy = [];
for (let i = 0; i < 32; i++)
  for (const m of [67, 71, 74]) busy.push([0.05 + i * 0.25, m + (i % 4 === 3 ? 2 : 0), 0.2, 0.9]);
const cpu = {};
for (const k of process.env.SND_ONLY ? [] : PATCHES) {
  cpu[k] = {};
  for (const mode of Object.keys(MODES)) {
    let best = 1e9;
    for (let r = 0; r < 5; r++) best = Math.min(best, run(k, mode, busy, 8).ms);
    cpu[k][mode] = best / 8;
  }
}
/* ---- 2. sound ---- */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len)
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(a * k),
          wi = Math.sin(a * k),
          ur = re[i + k],
          ui = im[i + k],
          vr = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi,
          vi = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr;
        re[i + k] = ur + vr;
        im[i + k] = ui + vi;
        re[i + k + len / 2] = ur - vr;
        im[i + k + len / 2] = ui - vi;
      }
  }
}
function measure(L, from, f0) {
  const n = 16384,
    re = new Float64Array(n),
    im = new Float64Array(n);
  let e = 0;
  for (let i = 0; i < n; i++) {
    const x = L[from + i] || 0;
    e += x * x;
    re[i] = x * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
  }
  fft(re, im);
  let tot = 0,
    off = 0,
    cn = 0;
  for (let i = 1; i < n / 2; i++) {
    const f = (i * SR) / n,
      p = re[i] * re[i] + im[i] * im[i];
    if (f < 20 || f > 20000) continue;
    tot += p;
    cn += p * f;
    const h = f / f0,
      d = Math.abs(h - Math.round(h)) * f0;
    if (Math.round(h) < 1 || d > Math.max(25, f0 * 0.03)) off += p;
  }
  return { db: 10 * Math.log10(e / n + 1e-30), bright: cn / tot / f0, offHarm: (100 * off) / tot };
}
const mtoh = m => 440 * Math.pow(2, (m - 69) / 12);
const NOTES = process.env.SND_ONLY ? [84, 96] : [60, 84];
const snd = {};
for (const k of PATCHES) {
  snd[k] = {};
  for (const m of NOTES) {
    snd[k][m] = {};
    for (const mode of ['old', 'zdf']) {
      const { L } = run(k, mode, [[0.05, m, 1.2, 0.9]], 1.0, true);
      snd[k][m][mode] = measure(L, Math.round(0.45 * SR), mtoh(m));
    }
  }
}
/* ---- report ---- */
const f = (x, d = 2) => x.toFixed(d);
let out = 'SOUND QUALITY perf (Node, one core of the build box; the phone is slower, read the RATIOS)\n\n';
out +=
  'CPU: busy hook, ms of work per second of audio (real time = 1000)\npatch        old    zdf  zdf+walk   zdf/old  walk/zdf\n';
if (process.env.SND_ONLY) out = 'SOUND only' + (process.env.NOPART ? ', no partner layer' : '') + '\n';
let so = 0,
  sz = 0,
  sw = 0;
for (const k of process.env.SND_ONLY ? [] : PATCHES) {
  const c = cpu[k];
  so += c.old;
  sz += c.zdf;
  sw += c['zdf+walk'];
  out += `${k.padEnd(11)} ${f(c.old, 1).padStart(5)} ${f(c.zdf, 1).padStart(6)} ${f(c['zdf+walk'], 1).padStart(8)}   ${f(c.zdf / c.old).padStart(6)}x  ${f(c['zdf+walk'] / c.zdf).padStart(6)}x\n`;
}
out += `ALL         ${f(so, 1).padStart(5)} ${f(sz, 1).padStart(6)} ${f(sw, 1).padStart(8)}   ${f(sz / so).padStart(6)}x  ${f(sw / sz).padStart(6)}x\n\n`;
out += 'SOUND: held note, old -> zdf. level dB / brightness (centroid / f0) / energy off the harmonics %\n';
for (const k of PATCHES)
  for (const m of NOTES) {
    const a = snd[k][m].old,
      b = snd[k][m].zdf;
    out += `${k.padEnd(11)} ${'C' + (m / 12 - 1)}  ${f(a.db, 1)} -> ${f(b.db, 1)} dB   bright ${f(a.bright)} -> ${f(b.bright)}   off-harm ${f(a.offHarm)} -> ${f(b.offHarm)} %\n`;
  }
fs.writeFileSync(path.join(HERE, process.env.SND_ONLY ? 'perf-snd-alias.txt' : 'perf-snd.txt'), out);
console.log(out);
