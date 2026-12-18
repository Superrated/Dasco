/* Render every hook patch straight from its parameters: the app's own voice engine (mi-worklet.js)
   run in Node, no browser. Fixed phrase, fixed dice. Output: per-patch measurements (JSON).
   Covers the voice + its partner layer + the hook bus low-pass. NOT covered: chorus, plate, echo,
   channel strip, master chain (page-side Web Audio nodes) and the three off-engine patches. */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..', '..');
const D = JSON.parse(fs.readFileSync(path.join(HERE, 'hook2.json'), 'utf8'));
/* OVR=file.json: patch overrides {id:{...}} merged over the table; only those ids render, to measure-ovr.json */
const OVR = process.env.OVR ? JSON.parse(fs.readFileSync(process.env.OVR, 'utf8')) : null; if (OVR) for (const k in OVR) { const o = { ...OVR[k] }; if ('partner' in o) { D.LEAD_PARTNER[k] = o.partner; delete o.partner; } Object.assign(D.HOOK2[k], o); if (o.lp != null) D.LPMUL[k] = Math.min(5.5, o.lp * 1.4); }
const SR = 48000, LPF_LEAD = +(process.env.LPF || 2000);
function engine() {
  let rs = 4242; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  const procs = {}; const sb = { sampleRate: SR, currentTime: 0, currentFrame: 0, console, __rnd: rnd,
    AudioWorkletProcessor: class { constructor() { this.port = { onmessage: null, postMessage() {} }; } },
    registerProcessor: (n, c) => (procs[n] = c) };
  const ctx = vm.createContext(sb); new vm.Script('Math.random = __rnd').runInContext(ctx);
  new vm.Script(fs.readFileSync(path.join(ROOT, 'mi-worklet.js'), 'utf8').replace('__SVF_SHIFT__', fs.readFileSync(path.join(ROOT, 'svf_shift.txt'), 'utf8').trim()), { filename: 'mi-worklet.js' }).runInContext(ctx);
  const e = new procs['disco-engine'](); return { e, sb };
}
function render(kind, notes, secs, withPartner = true) {
  const { e, sb } = engine(); const send = m => e.port.onmessage({ data: m });
  send({ ev: 'cfg', hkP: JSON.parse(JSON.stringify(D.HOOK2)), bpm: 120 });
  const part = withPartner ? D.LEAD_PARTNER[kind] : null;
  for (const [t, m, len, vel] of notes) send({ t, ev: 'hook2', m, vel, cut: 1, kind, slide: false, len, id: 1, dbl: part ? part[1] : 0, dl: part ? part[2] : 0.55, pk: part ? part[0] : null });
  const N = Math.ceil(secs * SR / 128), L = new Float32Array(N * 128), R = new Float32Array(N * 128);
  for (let b = 0; b < N; b++) {
    const mk = c => Array.from({ length: c }, () => new Float32Array(128));
    const outs = [mk(1), mk(2), mk(2), mk(2), mk(1), mk(2)];
    sb.currentTime = b * 128 / SR; sb.currentFrame = b * 128; e.process([], outs);
    L.set(outs[3][0], b * 128); R.set(outs[3][1], b * 128);
  }
  return { L, R };
}
/* 2-pole low-pass (the hook bus filter, 12 dB/oct, Q .707) */
function lp(x, hz) { const w = 2 * Math.PI * hz / SR, c = Math.cos(w), al = Math.sin(w) / (2 * 0.7071), b0 = (1 - c) / 2 / (1 + al), b1 = (1 - c) / (1 + al), a1 = -2 * c / (1 + al), a2 = (1 - al) / (1 + al);
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const wr = Math.cos(a * k), wi = Math.sin(a * k), ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi, vi = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; } } }
function spectrum(x, from, n = 8192) { const re = new Float64Array(n), im = new Float64Array(n); for (let i = 0; i < n; i++) re[i] = (x[from + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); fft(re, im); const p = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) p[i] = re[i] * re[i] + im[i] * im[i]; return p; }
const band = (p, lo, hi) => { let s = 0; const n = p.length * 2; for (let i = Math.max(1, Math.floor(lo * n / SR)); i < Math.min(p.length, Math.ceil(hi * n / SR)); i++) s += p[i]; return s; };
function measure(L, R, t0, f0) {
  const M = new Float32Array(L.length); for (let i = 0; i < L.length; i++) M[i] = 0.5 * (L[i] + R[i]);
  const i0 = Math.round(t0 * SR), p = spectrum(M, i0), tot = band(p, 20, 20000) || 1e-30;
  let cn = 0; for (let i = 1; i < p.length; i++) cn += p[i] * (i * SR / (p.length * 2));
  let sm = 0, ss = 0, ll = 0, rr = 0, lr = 0; for (let i = i0; i < i0 + 8192; i++) { const m = 0.5 * (L[i] + R[i]), s = 0.5 * (L[i] - R[i]); sm += m * m; ss += s * s; ll += L[i] * L[i]; rr += R[i] * R[i]; lr += L[i] * R[i]; }
  return { rmsDb: 10 * Math.log10((ll + rr) / 2 / 8192 + 1e-30), centroid: cn / tot, cRatio: cn / tot / f0,
    sub: band(p, 20, f0 * 0.75) / tot, fund: band(p, f0 * 0.75, f0 * 1.5) / tot, body: band(p, 150, 800) / tot, mid: band(p, 800, 2000) / tot, harsh: band(p, 2000, 5000) / tot, air: band(p, 5000, 20000) / tot,
    h12: band(p, f0 * 0.75, f0 * 2.5) / tot, hUp: band(p, f0 * 5.5, 20000) / tot, k3: band(p, 3000, 20000) / tot, side: ss / (sm + ss + 1e-30), corr: lr / Math.sqrt(ll * rr + 1e-30) };
}
const attackMs = (L, R) => { const w = 48; let pk = 0; const env = []; for (let i = 0; i + w < SR * 0.25; i += w) { let s = 0; for (let k = 0; k < w; k++) s += L[i + k] * L[i + k] + R[i + k] * R[i + k]; env.push(Math.sqrt(s / w)); pk = Math.max(pk, env[env.length - 1]); } const a = env.findIndex(v => v > 0.1 * pk), b = env.findIndex(v => v > 0.7 * pk); return (b - a) * w / SR * 1000; };
const mtoh = m => 440 * Math.pow(2, (m - 69) / 12);
const out = {};
for (const k of Object.keys(D.HOOK2)) {
  if (['pStr', 'pSub', 'pWide', 'pBell', 'pClick'].includes(k) || (OVR && !OVR[k])) continue;
  try {
    const one = (m, vel, part = true, lpOn = true) => { let { L, R } = render(k, [[0.05, m, 0.9, vel]], 1.6, part); const hz = Math.min(18000, LPF_LEAD * (D.LPMUL[k] || 1)); if (lpOn) { L = lp(L, hz); R = lp(R, hz); } return { L, R }; };
    const r = {};
    for (const m of [60, 72, 84]) { const { L, R } = one(m, 0.9); r['m' + m] = { early: measure(L, R, 0.06, mtoh(m)), sus: measure(L, R, 0.55, mtoh(m)) }; if (m === 72) r.attackMs = attackMs(L, R); }
    /* tremolo: how far the level swings on a held note (detuned unison beating), 50 ms windows 0.3-0.9 s, dB */
    for (const m of [72, 84]) { const { L, R } = one(m, 0.9); const w = Math.round(0.05 * SR); let lo = 1e9, hi = 0; for (let i = Math.round(0.3 * SR); i + w < 0.9 * SR; i += w >> 1) { let e = 0; for (let k = 0; k < w; k++) { const x = 0.5 * (L[i + k] + R[i + k]); e += x * x; } lo = Math.min(lo, e); hi = Math.max(hi, e); } r['trem' + m] = 10 * Math.log10(hi / (lo + 1e-30)); }
    { const { L, R } = one(72, 0.5); r.soft = measure(L, R, 0.06, mtoh(72)); }
    { const { L, R } = one(72, 0.9, false); r.noPartner = measure(L, R, 0.55, mtoh(72)); }
    { const { L, R } = one(72, 0.9, true, false); r.noBusLp = measure(L, R, 0.06, mtoh(72)); }
    /* short notes: an 8th-note line, how much sound is left in the gaps (smear) */
    { const { L, R } = render(k, [0, 1, 2, 3].map(i => [0.05 + i * 0.25, 72, 0.11, 0.9]), 1.2); let on = 0, gap = 0; for (let i = 0; i < 4; i++) { for (let s = 0; s < 0.11 * SR; s++) { const j = Math.round((0.05 + i * 0.25) * SR) + s; on += L[j] * L[j] + R[j] * R[j]; } for (let s = 0; s < 0.08 * SR; s++) { const j = Math.round((0.05 + i * 0.25 + 0.16) * SR) + s; gap += L[j] * L[j] + R[j] * R[j]; } } r.gapDb = 10 * Math.log10((gap / 0.08) / (on / 0.11) + 1e-30); }
    r.busHz = Math.min(18000, LPF_LEAD * (D.LPMUL[k] || 1)); out[k] = r;
  } catch (e) { out[k] = { err: String(e) }; }
}
fs.writeFileSync(path.join(HERE, OVR ? 'measure-ovr.json' : 'measure.json'), JSON.stringify(out));
console.log(Object.keys(out).length, 'patches;', Object.entries(out).filter(([, v]) => v.err).map(([k, v]) => k + ': ' + v.err).join(' | '));
