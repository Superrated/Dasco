/* LOAD BANK (SOUND BANKS stage 5, 2026-12-20; lane docs/handoffs/sound-banks.md). Your own synth patches as a second
   hook bank, BANK B: pick TAL-U-NO-LX preset files (.pjunoxl / .pref, the free Juno-60 plugin's format; a Juno-106
   .syx reader comes later) and each becomes a sound entry 'u/<name>' on the hook engine, levelled against JUNO POLY by
   an offline render of the real voice, kept in this browser (localStorage dd_bankB: 64 patches are ~30 KB, and the
   bank must be there at boot before a saved groove reads its sound). BANK B is never dealt: you pick it in the SOUND
   sheet (TWEAK, MY CARDS). A groove that names a B sound which is not loaded plays the default hook sound (hkMap).
   Dasco ships none of these files: they stay yours (licences). */

/* TAL READER START: the same code as tools/juno/tal.mjs reads (it evaluates this block), so the lab and the app map a
   preset the same way. Knob laws and sources: see tools/juno/tal.mjs. */
const lerp = (tab, x) => { x = Math.min(1, Math.max(0, x)) * (tab.length - 1); const i = Math.min(tab.length - 2, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };
const T = {
  lfoRate: [0.3, 0.85, 3.39, 11.49, 22.22],
  lfoDelay: [0.0, 0.0639, 0.85, 1.2, 2.685],
  hpf: [140, 250, 520, 1220],
  attack: [0.001, 0.03, 0.24, 0.65, 3.25],
  decay: [0.002, 0.096, 0.984, 4.449, 19.783]
};
const r3 = v => Math.round(v * 1000) / 1000;

function readTal(xml) {
  const m = xml.match(/<program\b([\s\S]*?)\/?>/);
  if (!m) return null;
  const raw = {};
  for (const a of m[1].matchAll(/(\w+)="([^"]*)"/g)) raw[a[1]] = isNaN(+a[2]) ? a[2] : +a[2];
  return raw;
}

function toJuno(k) {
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
function toPatch(J) {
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
/* TAL READER END */

const BANKB_MAX = 64;
const bankB = { order: [] };
/* one stored patch -> a live entry: the hook rule's cut (x0.7, HOOKCUT_BASE) as every hook sound, trim from the render */
function bankBAdd(k, rec) {
  const v = JSON.parse(JSON.stringify(rec.v));
  if (isFinite(v.cut)) {
    HOOKCUT_BASE[k] = v.cut;
    v.cut = typeof HOOKDOWN_OLD !== 'undefined' && HOOKDOWN_OLD ? v.cut : v.cut * HOOKCUT_MUL;
  }
  SND[k] = { e: 'hook', user: 1, v, trim: rec.trim || 0 };
  HOOK2[k] = v;
  if (rec.trim) LEAD_TRIM_323[k] = rec.trim;
  else delete LEAD_TRIM_323[k];
  if (!bankB.order.includes(k)) bankB.order.push(k);
}
function bankBGroups() {
  const g = [];
  for (let i = 0; i < 8; i++) g.push([String(i * 8 + 1) + '-' + String(i * 8 + 8), bankB.order.slice(i * 8, i * 8 + 8).concat(Array(8).fill(null)).slice(0, 8)]);
  return g;
}
function bankBSave() {
  try {
    const ents = {};
    for (const k of bankB.order) ents[k] = { v: bankB.raw[k], trim: SND[k].trim || 0 };
    localStorage.setItem('dd_bankB', JSON.stringify({ order: bankB.order, ents }));
  } catch (e) {
    quiet(e);
  }
}
function bankBLoadStored() {
  bankB.raw = {};
  try {
    const d = JSON.parse(localStorage.getItem('dd_bankB') || 'null');
    if (!d || !Array.isArray(d.order)) return;
    for (const k of d.order.slice(0, BANKB_MAX)) {
      if (!d.ents[k] || !d.ents[k].v || !/^u\//.test(k)) continue;
      bankB.raw[k] = d.ents[k].v;
      bankBAdd(k, d.ents[k]);
    }
  } catch (e) {
    quiet(e);
  }
}
bankBLoadStored();
BANKS.hookB = bankBGroups();
const bankBSlug = n =>
  'u/' +
  String(n || 'patch')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
/* level: render each patch and JUNO POLY on the same phrase through the worklet's own HookVoice (an offline audio
   context), set out so the early level matches JUNO POLY's, and take JUNO POLY's trim. Without an offline context
   (old browsers, the Node lab) the patch keeps out 0.5. */
const BANKB_PHRASE = [[0, 48, 0.3, 0.8], [0.25, 55, 0.5, 0.9], [0.5, 60, 0.4, 0.7], [0.75, 64, 0.2, 1], [1.0, 72, 0.6, 0.8]];
async function bankBLevel(patches) {
  const src = (document.getElementById('mi-src') || {}).textContent;
  if (!src || typeof OfflineAudioContext === 'undefined') return {};
  const keys = Object.keys(patches),
    ref = HOOK2.junopoly,
    all = ['__ref', ...keys],
    SEG = 1.6,
    sr = 48000;
  const oc = new OfflineAudioContext(2, Math.ceil(sr * SEG * all.length), sr);
  await oc.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
  const node = new AudioWorkletNode(oc, 'disco-engine', { numberOfInputs: 0, numberOfOutputs: 6, outputChannelCount: [1, 2, 2, 2, 1, 2] });
  node.connect(oc.destination, 3);
  const hkP = { __ref: ref };
  keys.forEach(k => (hkP[k] = patches[k]));
  node.port.postMessage({ ev: 'cfg', hkP, bpm: 120 });
  let id = 1;
  all.forEach((k, i) =>
    BANKB_PHRASE.forEach(([t, m, len, vel]) => node.port.postMessage({ t: 0.05 + i * SEG + t, ev: 'hook2', m, vel, cut: 1, kind: k, slide: false, len, id: id++ }))
  );
  await new Promise(r => setTimeout(r, 30));
  const buf = await oc.startRendering(),
    d = buf.getChannelData(0),
    rms = i => {
      let s = 0;
      const a = Math.floor(i * SEG * sr),
        b = Math.floor((i * SEG + 1.2) * sr);
      for (let j = a; j < b; j++) s += d[j] * d[j];
      return Math.sqrt(s / (b - a));
    };
  const r0 = rms(0),
    out = {};
  keys.forEach((k, i) => {
    const r = rms(i + 1);
    out[k] = r0 > 1e-6 && r > 1e-6 ? Math.min(4, Math.max(0.05, patches[k].out * (r0 / r))) : patches[k].out;
  });
  return out;
}
/* files -> BANK B (a name already there is replaced, so loading the same files again keeps every groove's sound) */
async function bankBLoadFiles(files) {
  const got = {};
  for (const f of files) {
    if (!/\.(pjunoxl|pref|xml)$/i.test(f.name)) continue;
    const raw = readTal(await f.text());
    if (!raw) continue;
    const J = toJuno(raw);
    if (!J.name) J.name = f.name.replace(/\.[^.]+$/, '');
    const P = toPatch(J);
    got[bankBSlug(J.name)] = P;
  }
  const keys = Object.keys(got);
  if (!keys.length) return 0;
  let lv = {};
  try {
    lv = await bankBLevel(got);
  } catch (e) {
    quiet(e);
  }
  for (const k of keys) {
    if (lv[k]) got[k].out = Math.round(lv[k] * 1000) / 1000;
    if (!bankB.order.includes(k) && bankB.order.length >= BANKB_MAX) continue;
    bankB.raw[k] = got[k];
    bankBAdd(k, { v: got[k], trim: (SND.junopoly && SND.junopoly.trim) || 0 });
  }
  BANKS.hookB = bankBGroups();
  bankBSave();
  try {
    miCfg();
  } catch (e) {
    quiet(e);
  }
  return keys.length;
}
/* empty BANK B (grooves that use one of its sounds fall back to the default hook sound) */
function bankBClear() {
  for (const k of bankB.order) {
    delete SND[k];
    delete HOOK2[k];
    delete LEAD_TRIM_323[k];
    delete HOOKCUT_BASE[k];
  }
  bankB.order = [];
  bankB.raw = {};
  BANKS.hookB = bankBGroups();
  bankBSave();
}
