/* ---------- Mutable Instruments engine (audio thread) ---------- */
let MI = null,
  miId = 0;
const miPost = o => {
  if (MI) MI.port.postMessage(o);
};
async function initMI() {
  if (MI || S.light || !ctx || !ctx.audioWorklet || !window.AudioWorkletNode) return;
  let ok = false;
  try {
    const src = document.getElementById('mi-src').textContent;
    const url = URL.createObjectURL(new Blob([src], { type: 'application/javascript' }));
    await ctx.audioWorklet.addModule(url);
    ok = true;
  } catch (e) {
    quiet(e);
  }
  if (!ok) {
    try {
      await ctx.audioWorklet.addModule('mi-worklet.js');
      ok = true;
    } catch (e) {
      quiet(e);
    }
  }
  if (!ok || S.light) return;
  try {
    const n = new AudioWorkletNode(ctx, 'disco-engine', {
      numberOfInputs: 0,
      numberOfOutputs: 6,
      outputChannelCount: [1, 2, 2, 2, 1, 2]
    });
    n.connect(M.miBass, 0);
    n.connect(M.chankPost, 1);
    n.connect(M.miStr, 2);
    n.connect(M.miLead, 3);
    if (M.miKeys) n.connect(M.miKeys, 4);
    if (M.miHs) n.connect(M.miHs, 5);
    MI = n;
    miCfg();
  } catch (e) {
    MI = null;
  }
}
function dropMI() {
  if (MI) {
    try {
      MI.port.postMessage({ t: 0, ev: 'panic' });
      MI.disconnect();
    } catch (e) {
      quiet(e);
    }
    MI = null;
  }
}
const MICFG = {
  disco: { strCut: 7000, hsCut: 10000, ens: [0.6, 0.55], lfo: 0 },
  space: { strCut: 2600, hsCut: 5200, ens: [0.85, 0.85], lfo: 0.8 },
  house: { strCut: 6000, hsCut: 9000, ens: [0.5, 0.4], lfo: 0 }
}; /* hsCut: the strings layer's own filter, brighter than the chords' string pad */
/* v1.429 BASS A/B (dev): the new four-string bass model (mi-worklet.js BassStrings) on or off, kept in this browser until it is approved */
const bassV2 = () => {
  try {
    return ['1', '2'].includes(localStorage.getItem('dd_bassv2'));
  } catch (e) {
    return false;
  }
};
/* v1.431 C STRONG (COMPARE): the new bass with its string in front */
const bassStrong = () => {
  try {
    return localStorage.getItem('dd_bassv2') === '2';
  } catch (e) {
    return false;
  }
};
/* v1.429 STRINGS A/B (dev): PHILLY STRINGS and HIGH VIOLINS as bowed players (mi-worklet.js STR_V2); the string machines and synth strings stay as they are */
const strV2 = () => {
  try {
    return localStorage.getItem('dd_strv2') === '1';
  } catch (e) {
    return false;
  }
};
const STR_ORC = ['philly', 'violins'];
const strOrc = () => (strV2() && STR_ORC.includes(sndId('hstr')) ? 1 : 0);
function miCfg() {
  if (!MI) return;
  MI.port.postMessage(
    Object.assign(
      {
        ev: 'cfg',
        bpm: S.bpm,
        lead: ERA[S.era].lead,
        hkP: HOOK2,
        bassV2: bassV2(),
        bsMix: bassStrong() ? 2.5 : 1,
        strV2: strV2()
      },
      MICFG[S.era]
    )
  );
  applySounds();
}
/* gentle low-pass per part: defaults darker for the melodic parts */
const LPF_DEF = {
  drums: 16000,
  perc: 12000,
  bass: 1200,
  chank: 2800,
  keys: 2400,
  lead: 2000,
  hstr: 4800
}; /* v1.1: eased to 4.8 kHz: at 7.5 kHz the strings sat too far forward and edgy */ /* v1.0: strings open to 7.5 kHz (was 3 kHz): the silk of disco strings lives above 4 kHz */
/* a groove saved before the strings pass keeps its darker strings (kn.hstr.v1, see strKeepOld) */
const lpfHz = p => (S.lpf && S.lpf[p]) || (p === 'hstr' && S.kn && S.kn.hstr && S.kn.hstr.v1 ? 3000 : LPF_DEF[p]);
/* the brightest presets get a darker filter on top */
const LPMUL = {
  drums: { 909: 0.8, CR78: 0.8, 606: 0.85, SP12: 0.9 },
  perc: { agogo: 0.8, claves: 0.8, tamb: 0.85 },
  bass: { saw: 0.7, steel: 0.85, slap: 0.9, fm: 0.85 },
  chank: { tele: 0.8, twelve: 0.85, env: 1.2, wah: 1.2 },
  keys: { m1piano: 2.4, bitstr: 2, brass: 0.6, clav: 0.8, dxep: 0.8, organ: 0.75, wurli: 0.9 },
  lead: {
    saw: 0.6,
    square: 0.6,
    brass: 0.6,
    moog: 0.7,
    oct: 0.65,
    bell: 0.75,
    juno: 0.8,
    section: 1.7,
    piano: 1.9,
    guitar: 1.8,
    rhodes: 1.6,
    vibes: 1.9,
    strings: 1.3,
    supersaw: 2.2,
    filter: 2.2,
    pwm: 1.6,
    fmpluck: 1.8,
    chip: 2,
    sync: 1.6,
    stab: 1.8,
    reese: 1.6,
    ravesaw: 1.8,
    fmbrass: 2.2
  },
  hstr: { obx: 0.75, polysix: 0.85, glass: 0.9, orch: 0.9 }
};
/* v1.013 AIR: the contemporary packs sound brighter than the classic ones (the 2019-2023 disco and house hits are shinier): chords, hook, strings and guitar open their filters further */
const PACK_AIR = packTab('air'),
  packAir = p =>
    S.pack && PACK_AIR[S.pack] && (p === 'keys' || p === 'lead' || p === 'hstr' || p === 'chank')
      ? PACK_AIR[S.pack]
      : 1;
const lpfEff = p => Math.round(Math.min(18000, lpfHz(p) * ((LPMUL[p] || {})[sndId(p)] || 1) * packAir(p)));
function setLPF(p) {
  if (M.lpf && M.lpf[p]) M.lpf[p].frequency.setTargetAtTime(lpfEff(p), ctx.currentTime, 0.03);
}
const keysKind = () => S.keysSound || ERA[S.era].keys;
