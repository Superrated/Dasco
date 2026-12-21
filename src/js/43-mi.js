/* ---------- Mutable Instruments engine (audio thread) ---------- */
let MI = null,
  miId = 0;
/* v1.433 QUIET OUTPUTS: the engine's 6 outputs, where they go, and which are unplugged because they went quiet (the engine says so).
   miPost plugs an output back in the moment a note for it is planned (notes are planned ahead, so the connection is there before it sounds).
   The output map is the engine's own MI_OUT_OF; seq makes sure a 'quiet' report that crossed a new note in the post is ignored */
const MI_OUT = {
  bass: 0,
  bassOff: 0,
  pb: 0,
  chank: 1,
  pull: 2,
  hk: 2,
  hkOff: 2,
  lead: 3,
  leadOff: 3,
  hkcut: 3,
  pk: 4,
  hs: 5,
  hsOff: 5,
  ps: 5
};
let miSeq = 0,
  miDest = [],
  miOff = [],
  miLast = [];
function miPlug(k) {
  if (!MI || !miOff[k]) return;
  /* v1.758 the flag clears only after the connect lands: a failed connect used to leave the output
     marked plugged while physically dead, and no later note ever retried the connection */
  try {
    MI.connect(miDest[k], k);
    miOff[k] = false;
  } catch (e) {
    quiet(e);
  }
}
const miPost = o => {
  if (!MI) return;
  if (o.ev !== 'cfg') {
    miSeq++;
    if (o.ev !== 'panic') {
      const k = o.ev === 'str' ? (o.bus ? 5 : 2) : MI_OUT[o.ev];
      if (k == null) for (let q = 0; q < 6; q++) ((miLast[q] = miSeq), miPlug(q));
      else ((miLast[k] = miSeq), miPlug(k));
    }
  }
  if (typeof touchNote === 'function') touchNote(o); /* TOUCH (43b-touch.js): velocity and per-note brightness */
  MI.port.postMessage(o);
};
function miQuiet(m) {
  const k = m.quiet;
  if (!MI || miOff[k] || !miDest[k] || (miLast[k] || 0) > m.seq) return;
  miOff[k] = true;
  try {
    MI.disconnect(miDest[k], k);
  } catch (e) {
    miOff[k] = false;
  }
}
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
  if (!ok) return;
  /* v1.436 the plate reverb (LIGHT) */
  try {
    /* v1.472 only on LIGHT: RICH never uses the plate, but the browser still called it 375 times a second (switching the engine restarts the audio) */
    if (M.verbRet && !M.plateR && ecoFx() && SHED < 2) {
      M.plateR = new AudioWorkletNode(ctx, 'dd-plate', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2]
      });
      M.plateR.connect(M.verbRet);
      verbPick();
    }
  } catch (e) {
    quiet(e);
  }
  if (S.light) return;
  try {
    const n = new AudioWorkletNode(ctx, 'disco-engine', {
      numberOfInputs: 0,
      numberOfOutputs: 6,
      outputChannelCount: [1, 2, 2, 2, 1, 2]
    });
    miDest = [M.miBass, M.chankPost, M.miStr, M.miLead, M.miKeys, M.miHs];
    miOff = [];
    miLast = [];
    miSeq = 0;
    miDest.forEach((d, k) => d && n.connect(d, k));
    n.port.onmessage = e => e.data && e.data.quiet != null && miQuiet(e.data);
    MI = n;
    miCfg();
  } catch (e) {
    MI = null;
  }
}
function dropMI() {
  if (typeof KBED !== 'undefined') KBED.cur = null; /* the keys bed's voices go with the engine */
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
  disco: { strCut: 5600, hsCut: 6800, ens: [0.6, 0.55], lfo: 0 },
  space: { strCut: 2600, hsCut: 3600, ens: [0.85, 0.85], lfo: 0.8 },
  house: { strCut: 5000, hsCut: 6400, ens: [0.5, 0.4], lfo: 0 }
}; /* hsCut: the strings layer's own filter, brighter than the chords' string pad */
/* v1.758 the cuts are the PATCH PREVIEW B side promoted (the v1.751 MICFG_B table is deleted):
   disco hsCut 10000 -> 6800 / strCut 7000 -> 5600, house 9000 -> 6400 / 6000 -> 5000, space hsCut 5200 -> 3600 */
/* v1.429 BASS A/B (dev): the new four-string bass model (mi-worklet.js BassStrings) on or off, kept in this browser until it is approved */
/* v1.433 the new bass strings and the bowed strings are the sound now; COMPARE (dev) can switch back in this browser: dd_bassab 0 = old, 1 = new, 2 = string in front; dd_strab 0 = old strings */
const bassMode = () => {
  try {
    const v = localStorage.getItem('dd_bassab');
    return v == null ? 1 : +v;
  } catch (e) {
    return 1;
  }
};
const strV2 = () => {
  try {
    return localStorage.getItem('dd_strab') !== '0';
  } catch (e) {
    return true;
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
        leadP: vapolyP() /* v1.981 VA POLY in tune (45-sounds.js VAPOLY_OLD) */,
        /* wrongness-fixes: the strings voice starts on pitch (hsSnap) — VOICE sounding-pitch funnel: this flag is the page's single application point; StrVoice.on in mi-worklet.js consumes it */
        hsSnap: true,
        vibTap: true /* STRINGS VIBRATO TAPER: the worklet's VIBTAP_ON */,
        hkZdf: true /* HOOK FILTER 2: the worklet's HK_ZDF */,
        tight: typeof TUNE_TIGHT !== 'undefined' && TUNE_TIGHT /* TUNING TEST: the voices' deliberate detune off (mi-worklet.js TUNE_TIGHT) */,
        bpm: S.bpm,
        lead: ERA[S.era].lead,
        hkP: HOOK2,
        bassMode: bassMode(),
        bsMix: bassMode() === 2 ? 2.5 : 1,
        strV2: strV2(),
        /* v1.748 the PERF levers cross into the worklet here (null outside a PERF render, so normal playing is untouched) */
        lpPark: PERF_LEV ? !!PERF_LEV.park : null,
        lpStr: PERF_LEV ? !!PERF_LEV.str : null,
        lpHk: PERF_LEV ? !!PERF_LEV.hk : null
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
  bass: {},
  chank: {},
  keys: {},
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
  hstr: {}
};
/* v1.013 AIR: the contemporary packs sound brighter than the classic ones (the 2019-2023 disco and house hits are shinier): chords, hook, strings and guitar open their filters further */
const PACK_AIR = packTab('air'),
  packAir = p =>
    S.pack && PACK_AIR[S.pack] && (p === 'keys' || p === 'lead' || p === 'hstr' || p === 'chank')
      ? PACK_AIR[S.pack]
      : 1;
/* UI audit Phase 3 (2026-12-21): FILT_OLD is the TODAY A/B switch (filtrange items in
   48b-tonight.js) — it clamps the effective cutoff back to the old ranges (bass top 2.5 kHz,
   drums bottom 500 Hz) so Wim can judge the new extremes against them. Off in the app */
let FILT_OLD = false;
const lpfEff = p => {
  const hz = Math.round(Math.min(18000, lpfHz(p) * ((LPMUL[p] || {})[sndId(p)] || 1) * packAir(p)));
  return FILT_OLD ? (p === 'bass' ? Math.min(hz, 2500) : p === 'drums' ? Math.max(hz, 500) : hz) : hz;
};
/* FILTER MOVES THE LADDER (2026-12-18, Wim: "Yes that seems like the way to go"; TODAY flad). On a hook sound that plays
   through the worklet's ladder, the TWEAK FILTER knob now moves the ladder's own cutoff (the Moog-style sweep: the
   resonance and the filter envelope ride along) instead of only the channel low-pass after the voice. The knob still
   stores S.lpf.lead and shows the same words; its ratio to the sound's home cutoff (1 at the default position) is the
   ladder's multiplier (x0.2 .. x4, on top of the song section's opening S.hkOpen), and the channel low-pass follows
   gently (ratio^0.35) so the far ends still sound finished. DX, clav and house piano hooks keep the channel filter
   only, as before. Main publish (Wim, 2026-12-19: "no just the synth voice filter"): on a ladder hook the knob moves the
   synth voice's own filter only, both directions; the channel low-pass stays at the sound's home cutoff. The old
   channel-only path (FLAD_OLD) is gone. */
const fladOn = () => {
  if (typeof HOOK2 === 'undefined') return false;
  const k = hkMap(hookTone()),
    P = HOOK2[k];
  /* the clavs and the house piano play off the worklet (42-voices.js hookNote), so they have no ladder */
  return !!(P && P.L && P.L.length && !P.dx && k !== 'housepiano' && k !== 'dxclav' && k !== 'dxclav3');
};
const fladRatio = () => lpfHz('lead') / LPF_DEF.lead;
const fladMul = () => (fladOn() ? Math.max(0.2, Math.min(4, fladRatio())) : 1);
/* the cutoff the channel low-pass node plays (lpfEff stays the knob's own reading) */
const lpfChan = p =>
  p === 'lead' && fladOn() ? Math.round(Math.min(18000, lpfEff(p) / fladRatio())) : lpfEff(p);
/* the hook ladder's opening: the song section's (hookOpen) times the FILTER knob's */
function hkCutPost(t) {
  if (typeof miPost !== 'function' || (t == null && !ctx)) return; /* an event without a time would stall the worklet's queue */
  try {
    miPost({ t: t == null ? ctx.currentTime : t, ev: 'hkcut', v: Math.round((S.hkOpen || 1) * fladMul() * 1000) / 1000 });
  } catch (e) {
    quiet(e);
  }
}
function setLPF(p) {
  /* v1.973 with its FILTER LFO on, the knob moves the LFO's centre (lfoKnob re-plans the scheduled swing) */
  if (typeof lfoKnob === 'function' && lfoKnob(p)) {
    if (p === 'lead' && ctx) hkCutPost();
    return;
  }
  if (M.lpf && M.lpf[p]) M.lpf[p].frequency.setTargetAtTime(lpfChan(p), ctx.currentTime, 0.03);
  if (p === 'lead' && ctx) hkCutPost(); /* FILTER MOVES THE LADDER */
}
const keysKind = () => S.keysSound || ERA[S.era].keys;
