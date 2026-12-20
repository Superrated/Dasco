/* JUNO LANE stage 2a — read TAL-U-NO-LX presets (.pjunoxl / .pref, XML, every knob 0..1) and turn them into
   HookVoice patches (the Juno params of stage 1: pws/pwd, jl, jenv, gate, hph, chm).

     node tools/juno/tal.mjs <folder-or-files...> [--out=tools/juno/tal-mapped.json]

   Output: { name: { cat, raw: {knobs}, juno: {real units}, patch: {HOOK2 patch} } }. A lab tool: the presets are the
   user's own files and stay out of the repo and the app (licence); only Dasco's own patches derived from them ship.

   Knob laws. TAL-U-NO-LX copies the Juno-60, so the knob positions are read as Juno-60 slider positions, with the
   slider-to-unit curves measured on a real Juno-60 as published in the Hera emulation (github.com/jpcima/hera,
   Source/HeraTables.cpp and Hera.cpp; numbers only, as facts): LFO rate 0.3..22 Hz, LFO delay 0..2.7 s, env attack
   1 ms..3.25 s, decay / release 2 ms..19.8 s, HPF 140..1220 Hz, cutoff 7.8 Hz x 2^(16.67 x slider + resonance / 2) at
   middle C, env depth up to 12 octaves, LFO to filter +-3 octaves, LFO to pitch +-1/4 octave, keyboard 1 = octave
   per octave. Read from the presets themselves: VCA 0 = GATE (every such preset leaves its release at 0), 1 = ENV;
   PWM mode 0 = LFO, 1 = MAN; switches read as on at >= 0.5. Assumed, to calibrate by ear: PWM depth 1 = 5 % pulse,
   unison voices / detune scaling, the hook rule passes in 45-sounds.js (not applied here). */
import fs from 'node:fs';
import path from 'node:path';

const lerp = (tab, x) => { x = Math.min(1, Math.max(0, x)) * (tab.length - 1); const i = Math.min(tab.length - 2, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };
const T = {
  lfoRate: [0.3, 0.85, 3.39, 11.49, 22.22],
  lfoDelay: [0.0, 0.0639, 0.85, 1.2, 2.685],
  hpf: [140, 250, 520, 1220],
  attack: [0.001, 0.03, 0.24, 0.65, 3.25],
  decay: [0.002, 0.096, 0.984, 4.449, 19.783]
};
const r3 = v => Math.round(v * 1000) / 1000;

export function readTal(xml) {
  const m = xml.match(/<program\b([\s\S]*?)\/?>/);
  if (!m) return null;
  const raw = {};
  for (const a of m[1].matchAll(/(\w+)="([^"]*)"/g)) raw[a[1]] = isNaN(+a[2]) ? a[2] : +a[2];
  return raw;
}

export function toJuno(k) {
  const on = v => (v || 0) >= 0.5, g = n => +k[n] || 0;
  return {
    name: k.programname,
    saw: on(k.dcosawenabled), pulse: on(k.dcopulseenabled), sub: on(k.dcosuboscenabled) ? g('dcosuboscvolume') : 0, noise: g('dconoisevolume'),
    pwmSrc: on(k.dcopwmmode) ? 'man' : 'lfo', pwm: g('dcopwmvalue'),
    lfoHz: r3(lerp(T.lfoRate, g('lforate'))), lfoDelay: r3(lerp(T.lfoDelay, g('lfodelaytime'))), lfoPitchSemi: r3(g('dcolfovalue') * 3), lfoFilterOct: r3(g('filtermodulationvalue') * 3),
    hpfHz: g('hpfvalue') > 0.02 ? Math.round(lerp(T.hpf, g('hpfvalue'))) : 0,
    cutHz: Math.round(7.8 * Math.pow(2, g('filtercutoff') * (200 / 12) + g('filterresonance') * 0.5)), res: r3(g('filterresonance')),
    envOct: r3(g('filterenvelopevalue') * 12 * (on(k.filterenvelopemode) ? 1 : -1)), kbd: r3(g('filterkeyboardvalue')),
    vca: on(k.vcamode) ? 'env' : 'gate',
    a: r3(lerp(T.attack, g('adsrattack'))), d: r3(lerp(T.decay, g('adsrdecay'))), s: r3(g('adsrsustain')), r: r3(lerp(T.decay, g('adsrrelease'))), /* seconds, Hera's segment durations (attack to full, decay / release to ~0) */
    chorus: (on(k.chorus1enable) ? 1 : 0) + (on(k.chorus2enable) ? 2 : 0),
    unison: k.unisonovoices == null ? 0 : g('unisonovoices'), uniDetune: g('unisonodetune'),
    glide: g('portamentointensity'), volume: g('volume')
  };
}

/* the HookVoice patch: one DCO = up to four layers (saw, pulse, sub square an octave down, noise) */
export function toPatch(J) {
  const L = [], uni = J.unison > 0.05 ? (J.unison > 0.4 ? 3 : 2) : 1, det = uni > 1 ? Math.round(4 + J.uniDetune * 20) : 0;
  const osc = o => (uni > 1 ? Object.assign(o, { u: uni, det, wid: 0.6 }) : o);
  if (J.saw) L.push(osc({ w: 'saw', g: 0.6 }));
  if (J.pulse) L.push(osc(J.pwm > 0.02 ? { w: 'sq', pws: J.pwmSrc, pwd: r3(J.pwm), g: 0.6 } : { w: 'sq', pw: 0.5, g: 0.6 }));
  if (J.sub > 0.02) L.push({ w: 'sq', o: -12, pw: 0.5, g: r3(0.6 * J.sub) });
  if (J.noise > 0.02) L.push({ w: 'noise', g: r3(0.3 * J.noise) });
  if (!L.length) L.push({ w: 'saw', g: 0.6 });
  const P = {
    n: String(J.name || 'TAL').toUpperCase().slice(0, 24), era: 'c', out: 0.5, L,
    cut: Math.min(18000, Math.max(20, J.cutHz)), kt: J.kbd, res: r3(Math.min(0.95, J.res * 0.95)), drv: 0.1,
    /* Dasco's Env reaches full in ~0.82 a and falls with tau d/3; Hera's segments: attack reaches full in its duration,
       decay / release fall with tau duration/3.71 (tco 0.025). So a x1.22, d and r x0.81. */
    jenv: 1, fe: J.envOct, /* stage 1+: a negative (inverted) envelope closes the filter from the slider, as the Juno's ENV polarity switch */ a: r3(J.a * 1.22), d: r3(J.d * 0.81), s: J.s, r: r3(Math.max(0.02, J.r * 0.81)),
    drift: 0.3, cho: J.chorus ? 0.8 : 0.2, pl: 0.25, lp: 3, fb: 'juno', dco: 1 /* stage 1+: saw, pulse and sub are one DCO, in phase */
  };
  if (J.vca === 'gate') P.gate = 1;
  if (J.chorus) P.chm = J.chorus;
  if (J.hpfHz) P.hph = J.hpfHz; else P.hpf = 1;
  if (J.lfoPitchSemi > 0.01 || J.lfoFilterOct > 0.01 || L.some(l => l.pws === 'lfo')) P.jl = { r: J.lfoHz, d: J.lfoDelay, p: J.lfoPitchSemi, f: J.lfoFilterOct, w: 'tri' }; /* the Juno-60/106 LFO is a triangle */
  return P;
}

if (process.argv[1] && process.argv[1].endsWith('tal.mjs')) {
  const args = process.argv.slice(2), outArg = args.find(a => a.startsWith('--out='));
  const out = outArg ? outArg.slice(6) : 'tools/juno/tal-mapped.json', files = [];
  const walk = p => { const st = fs.statSync(p); if (st.isDirectory()) fs.readdirSync(p).forEach(f => walk(path.join(p, f))); else if (/\.(pjunoxl|pref)$/i.test(p)) files.push(p); };
  args.filter(a => !a.startsWith('--')).forEach(walk);
  const res = {};
  for (const f of files) {
    const raw = readTal(fs.readFileSync(f, 'utf8'));
    if (!raw) continue;
    const J = toJuno(raw);
    res[J.name || path.basename(f)] = { cat: path.basename(path.dirname(f)), raw, juno: J, patch: toPatch(J) };
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(files.length + ' presets -> ' + out);
}
