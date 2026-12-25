/* v1.130 phones and small devices: a shorter hall and plate and lighter oversampling on the guitar drive (the engine ran near a phone's limit) */
const LIGHT_DEV =
  /Android|iPhone|iPad|iPod|Mobile/i.test((typeof navigator !== 'undefined' && navigator.userAgent) || '') ||
  ((typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 8) <= 4;
/* v1.312 ENGINE: RICH (everything), LIGHT (for budget and older phones: every voice stays, only the heavy effects get lighter:
   the hall, plate and drum room in mono and shorter, the chord ensemble with one voice instead of three, the guitar drive without oversampling,
   and (until v1.429) the planner a little further ahead) and LIGHTEST (the old LIGHT: no Mutable Instruments voices at all, for the weakest phones).
   S.lite = LIGHT, S.light = LIGHTEST (v1.427 no longer offered; only the PERF TEST switches it on, to measure). Never while rendering: an export (OFFCTX) always uses the full engine.
   A phone with 4 cores or less, or 3 GB of memory or less, starts on LIGHT until you pick yourself (S.engSet).
   v1.429 every phone starts on LIGHT until you pick (ecoFx); WEAK_DEV is no longer used for the engine, and the planner's lookahead is adaptive for both. */
/* v1.821 WEAK_DEV is deleted: the device check was defined here and read nowhere
   since v1.429 (the comments above already said so). Same fate as SYN_GROUPS. */
/* v1.429 LIGHT is the default engine: a phone that never picked one plays LIGHT (was: only weak phones); picking RICH in SETTINGS keeps RICH */
/* v1.562 auto RICH on capable phones (8 cores, enough memory: Galaxy A56 class); LIGHT default only below that */
const CAPABLE_DEV =
  ((typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 8) >= 8 &&
  ((typeof navigator !== 'undefined' && navigator.deviceMemory) || 8) >= 4;
/* v2.085 the phone test (70e-phone-test.js) measured this phone: its answer replaces the count of cores */
let CAL_RES = null,
  ENG_AUTO = null; /* 'RICH' | 'LIGHT' | null = never tested */
try {
  CAL_RES = JSON.parse(localStorage.getItem('dd_engAuto') || 'null');
  ENG_AUTO = (CAL_RES && CAL_RES.eng) || null;
} catch (e) {
  CAL_RES = null;
}
const ecoFx = () =>
  !offFull() && !!(LIGHT_AB || SHED || S.lite || S.light || (!S.engSet && (ENG_AUTO ? ENG_AUTO !== 'RICH' : !CAPABLE_DEV)));
const curScene = () => S.fx;
/* ---------- audio ---------- */
let ctx = null;
const M = {};
/* v1.011 how loud the bass overtones are (see BASS BITE in ensureAudio) */
let BASS_BITE = 0.52; /* v1.528 bass reads on small speakers */ /* v1.101: was 0.65, the growl was too much */
/* the deep sub basses keep most of their purity: less bite; the basses that already have midrange (pick, slap, FM) need less too */
const BITE_SND = {};
const biteFor = () => BASS_BITE * (BITE_SND[sndId('bass')] ?? 1);
/* MIX VOICING FROM THE ANALYZER CORPUS (2026-12-18, docs/mix-corpus-2026-12-18.md). The 20 frozen grooves rendered and measured
   the Song Analyzer's way against its 28 records: the kick's deep sub (20-60 Hz) was the loudest band and the bass's own octave
   (60-120) 4.7 dB under it (records: 60-120 loudest, the sub 1 dB under), 120-250 5.8 dB thin, 250 Hz-1 kHz ~3 dB thick, the top
   octave ~2.5 dB bright, the sides 0.21 wide at 1-4 kHz (records 0.14). Offsets in dB on the existing stages. Steered toward the records,
   not onto them. Shipped (Wim, blind, strong in all three worlds, 2026-12-19); the old mix and its A/B (mixcSet) are gone. */
const MIXC = {
  bassShelf: 2.5,
  sub: -3.7 /* was -2.5; 2026-12-23: 20-60 Hz still over the records' range in 6 of 20 grooves */,
  loMid: -1,
  mid: 0,
  pres: 0.5,
  top: -1,
  kickLo: -7,
  bass: 2.8,
  bassThr: -17,
  bassRat: 3,
  bassLM: 1.5,
  warm: 3,
  side: -1.5,
  trim: -1.7
};
/* SOUND TEN 1 and 2 (2026-12-23, docs/handoffs/sound-ten.md). Measured per layer: all of the extra 20-60 Hz was the KICK's (the bass 10 dB
   under it), all of the missing 60-250 Hz the BASS's.
   KICK SUB: its shelf under 55 Hz -4 -> -7 dB. KSUB_OLD = as it was.
   BASS WEIGHT: its compressor held every note to one size and ate what was put in, so it lets go a little (-20 dB 4:1 -> -17 dB 3:1) and
   the level after it is +0.3 dB (Wim's loops: +0.8 put it over the drums); the master comes down 0.4 dB so both sides are as loud. BWGT_OLD = as it was. */
/* ON since 2026-12-23 evening (Wim: "Fix all", after the deep bass was named as the next balance point); true = as it was */
let KSUB_OLD = false;
let BWGT_OLD = false;
const MIXC_KSUB = { kickLo: -4 },
  MIXC_BWGT = { bass: 2.5, bassThr: -20, bassRat: 4, trim: -1.6 };
/* LOW MIDS (2026-12-23, Wim picked it blind in the chat): 20 fresh grooves sat 4.8 dB over the 28 reference records at 250-500 Hz, bumps at
   315 and 500 Hz, a third of it the chords, then strings and hook; now 2.8. The cut sits on the layers that cause it, not on the master (a
   master cut thins the kick and bass too): dB at 380 Hz per layer, plus 1 dB at 500 Hz on the master (`master`).
   KEYS_LEVEL: all 19 chord sounds played the same notes in three grooves; the ones far off the middle moved about two thirds of the way.
   Numbers: docs/mix-corpus-2026-12-18.md, LOW MIDS */
const LMID = { keys: -4.5, hstr: -4, lead: -2.5, chank: -2, master: -1 };
const KEYS_LEVEL = { pad: -3, fmep: -2, strings: -1.5, m1piano: -1.5, choir: 2.5, bitstr: 2.5, vibes: 3, vasyncs: 1.5, vapoly: 1.5 };
/* the same test for the hook and string sounds (57 + 18 sounds, same notes): only the far-off ones move. RIDE STAB stays (Wim's pick) */
const HOOK_LEVEL = { spacelead: 2, widestab: -1.5, tapekeys: 2, whistle: 2, dxclav3: -1.5, dxepiano: -1 };
const STR_LEVEL = { pstr: -2.5, pfmstr: -3.5, pbrstab: 6, celesta: 4, glass: 3, harp: 2.5, spicc: 1.5, pgtrlick: 3, solina: 1 }; /* the horn gets a different tone, not louder, from velocity: so its level is here */
/* 2026-12-24: all 183 sounds solo on one groove, loudest tenth of the time against the middle of their layer; the far-off ones moved
   about half way (also celesta, glass, harp, spiccato, CLAV 3 and FM E.PIANO above) */
const BASS_LEVEL = { muted: 1.5, seq: 1 };
const GTR_LEVEL = { twelve: 1.2, phasechorus: 1.2, jazz: -1 };
const PERC_LEVEL = { timbales: -1.5, snaps: 1.5, vibra: 1.5, triangle: 1, cabasa: 3, tamb: 2 }; /* cabasa and tambourine sat 13 and 11 dB under the drums in fifty dealt grooves, the others 8 */
const LAYER_LEVEL = { keys: KEYS_LEVEL, lead: HOOK_LEVEL, hstr: STR_LEVEL, bass: BASS_LEVEL, chank: GTR_LEVEL, perc: PERC_LEVEL };
/* per bass: where its own colour sits (Hz), how wide, how much. Only the ones that are nothing but low end, or each other's twin */
let BCHAR_OFF = true;
const BASS_CHAR = {
  round: [650, 1, 0.3],
  flat: [380, 1.4, 0.48],
  mutedx: [1100, 1.2, 0.42],
  muted: [850, 1, 0.24],
  fm: [1500, 2, 0.48],
  sub: [300, 1.2, 0.3],
  organ: [520, 3, 0.36],
  vabass: [450, 1, 0.24],
  juno: [900, 0.9, 0.18],
  obx: [600, 0.8, 0.18],
  saw: [1300, 0.9, 0.18],
  boogie: [750, 2, 0.24],
  moog: [420, 1.6, 0.24]
};
const HOOK_UP_DB = 1; /* the LOW MIDS cut took about 1 dB off the hook against the drums */
const mixc = k => {
  if (typeof window !== 'undefined' && window.MIXC_TRY && k in window.MIXC_TRY) return window.MIXC_TRY[k];
  if (KSUB_OLD && k in MIXC_KSUB) return MIXC_KSUB[k];
  if (BWGT_OLD && k in MIXC_BWGT) return MIXC_BWGT[k];
  return MIXC[k];
};
const bassOutG = () => 0.62 * Math.pow(10, mixc('bass') / 20);
/* the running desk follows the two flags (TODAY switches sides while it plays) */
function lowApply() {
  if (!ctx || !M.kickLo || !M.bassCp) return;
  const t = ctx.currentTime;
  M.kickLo.gain.setTargetAtTime(mixc('kickLo'), t, 0.02);
  M.bassOut.gain.setTargetAtTime(bassOutG(), t, 0.02);
  M.bassCp.threshold.setTargetAtTime(mixc('bassThr'), t, 0.02);
  M.bassCp.ratio.setTargetAtTime(mixc('bassRat'), t, 0.02);
  applyMaster();
}
function G(v) {
  const g = ctx.createGain();
  g.gain.value = v;
  return g;
}
let ENG_BUILD = false; /* true while ensureAudio builds the desk */
function BQ(type, f, q) {
  const b = ctx.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  if (q) b.Q.value = q;
  /* v1.797 PERF, LIGHT only: a swept filter reads its settings once per 128 samples (2.7 ms), not every sample. RICH and exports unchanged */
  /* v2.088 on RICH too for the filters that are part of the desk (built once, moved by knobs and slow sweeps); a note's own filter, with its fast
     envelope, keeps every sample. Exports unchanged */
  if (ecoFx() || (ENG_BUILD && !offFull())) {
    kRate(b.frequency);
    kRate(b.Q);
    kRate(b.gain);
    kRate(b.detune);
  }
  return b;
}
/* v1.433 a param moved by a slow LFO is read once per 128 samples (2.7 ms) instead of every sample: a chorus, doubler, phaser or wobble this
   slow cannot be told apart, and the browser skips its per-sample path (a phaser's filter was about 7 times the work of a still one) */
function kRate(p) {
  try {
    p.automationRate = 'k-rate';
  } catch (e) {
    quiet(e);
  }
  return p;
}
function osc(type, f, t) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  return o;
}
/* v1.001 FAST EXPORT: while OFFCTX is set the whole engine is built on an offline context (it renders as fast as the phone can, not in real time) */
let OFFCTX = null;
/* v1.424 PERF TEST: PERF_OFF.live renders offline with the live engine's settings (LIGHT, the phone's shorter reverbs) instead of the
   full export engine; PERF_OFF.noVerb leaves the reverbs empty, to time what they cost */
let PERF_OFF = null;
/* PERF STAGE 2 variant pack: PERF_OFF.cut names one subgraph (PERF_CUTS, 70-sheets.js) to rewire out of
   the graph at the end of the build below, so one PERF sheet can price every wire at phone fidelity.
   If a cut fails to apply, the hook records it here and perfRender fails that row rather than print a
   number for a graph that was never cut. PERF_OFF is only ever set by perfRender, so in normal playing
   the hook costs one null check per engine build and never runs */
let PERF_CUT_ERR = null;
/* v1.748 PERF PROTOTYPE levers (PERF TEST only, never in normal playing): { park (L1 idle parking), str (L2 strings trim), hk (L3 hook light) }.
   perfRender sets it from its options before the engine is built; miCfg forwards it into the worklet as lpPark/lpStr/lpHk */
let PERF_LEV = null;
/* v1.425 the audio buffer size the browser is asked for: 'playback' (largest, safest), 'balanced' or 'interactive' (smallest). The PERF TEST
   tries all three (perfLatency) to see how low it can safely go.
   v1.426 LOW LATENCY: 'interactive' (on Wim's phone 29 ms instead of 64 ms from tap to sound, no stutters), except on a weak phone or when this
   phone already had to fall back (latWatch, dd_lat in localStorage) */
/* v1.427 your choice in SETTINGS (dd_latpref: auto, fast, safe) decides; AUTO is fast unless the phone has 4 cores or fewer or has had to fall
   back (dd_lat). The memory check (WEAK_DEV) no longer counts here: Chrome rounds the memory down, so strong phones were treated as weak.
   Returns [buffer, why] */
/* one hiccup used to keep a phone on the slow buffer for good (Wim's: 64 ms where 29 ran clean, his sheet of 2026-12-23). Now it keeps
   it for 2 days, a second time for 4, then 8, up to 30; an old flag ('playback') has served its time */
function latFallback() {
  try {
    const f = JSON.parse(localStorage.getItem('dd_latfb') || 'null');
    return !!(f && f.at && Date.now() - f.at < Math.min(30, Math.pow(2, f.n || 1)) * 864e5);
  } catch (e) {
    return false;
  }
}
function latHiccup() {
  let n = 0;
  try {
    n = (JSON.parse(localStorage.getItem('dd_latfb') || 'null') || {}).n || 0;
  } catch (e) {
    n = 0;
  }
  localStorage.setItem('dd_latfb', JSON.stringify({ n: n + 1, at: Date.now() }));
}
function latPick() {
  let pref = 'auto',
    fb = false;
  try {
    pref = localStorage.getItem('dd_latpref') || 'auto';
    /* v1.428 a new key: the first watcher (v1.426-1.427) also fired when the engine was restarted while playing, so old flags are ignored */
    fb = latFallback();
  } catch (e) {
    quiet(e);
  }
  const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 8;
  if (pref === 'fast') return ['interactive', 'your choice'];
  if (pref === 'safe') return ['playback', 'your choice'];
  if (cores <= 4) return ['playback', 'auto, ' + cores + ' cores'];
  if (fb) return ['playback', 'auto, after a hiccup'];
  let slow = false;
  try {
    slow = localStorage.getItem('dd_latslow') === '1'; /* v1.806 kitTime */
  } catch (e) {
    quiet(e);
  }
  if (slow) return ['playback', 'auto, a slower phone'];
  return ['interactive', 'auto'];
}
let [LAT_HINT, LAT_WHY] = latPick();
let LAT_PERF = false; /* the PERF TEST's latency probe sets the size itself */
/* v1.426 SAFE FALLBACK: while playing, the audio clock is compared with the wall clock every planner tick. When the sound engine runs late
   the audio clock stands still. v1.808: one such hiccup on the small buffer (FAST by AUTO) and the app moves to the safe one for good on
   this phone. Losing SOUND takes far more (Wim: not too soon): four on the safe buffer within 30 s, never in the first 10 s of an engine.
   Then SHED takes load off for this visit, first RICH drops to LIGHT, after four more the reverbs go off */
let LIGHT_AB = null; /* TODAY's light items: 'new' (the shipped rate), 'old' (the phone's own rate) or 'old36' (36 kHz) */
let SHED = 0; /* 0 nothing, 1 LIGHT whatever SETTINGS says, 2 LIGHT without reverb. Not saved: a new visit starts whole again */
/* RICH by the test or the core count, and still choppy on two visits: this phone starts on LIGHT from now on (TEST AGAIN in SETTINGS undoes it) */
function engDropped() {
  try {
    const n = 1 + +(localStorage.getItem('dd_engDrops') || 0);
    localStorage.setItem('dd_engDrops', n);
    if (n < 2) return;
    ENG_AUTO = 'LIGHT';
    CAL_RES = { eng: 'LIGHT', tier: 'light', score: (CAL_RES && CAL_RES.score) || null, v: VERSION, live: 1 };
    localStorage.setItem('dd_engAuto', JSON.stringify(CAL_RES));
  } catch (e) {
    quiet(e);
  }
}
function latWatch() {
  const W = latWatch,
    grow = LAT_HINT === 'interactive' && LAT_WHY === 'auto',
    shed = LAT_HINT === 'playback' && SHED < 2;
  if ((!grow && !shed) || W.off || LAT_PERF || !ctx || OFFCTX || document.hidden || ctx.state !== 'running') {
    W.w = null;
    return;
  }
  const w = performance.now() / 1000,
    a = ctx.currentTime;
  /* v1.428 only the same engine counts (a restarted engine has a new clock), and not in its first 2 s (the clock settles) */
  if (W.cx !== ctx) {
    W.cx = ctx;
    W.t0 = w;
    W.w = null;
    W.n = [];
  }
  if (W.w != null && w - W.w < 0.5 && w - W.t0 > (grow ? 2 : 10)) {
    const lag = w - W.w - (a - W.a);
    /* a stall: the audio clock stood still for 60 ms or more; over 2 s is a suspended engine, not a stall */
    if (lag > 0.06 && lag < 2) {
      W.n = (W.n || []).filter(x => w - x < 30).concat([w]);
      if (W.n.length >= (grow ? 1 : 4)) {
        W.n = [];
        W.w = null;
        let say;
        if (grow) {
          LAT_HINT = 'playback';
          LAT_WHY = 'auto, after a hiccup';
          try {
            latHiccup();
          } catch (e) {
            quiet(e);
          }
          say = 'The sound hiccuped, so I gave the engine a bigger buffer.';
        } else {
          SHED = ecoFx() ? 2 : 1;
          if (SHED === 1 && !S.engSet) engDropped();
          say =
            SHED === 1
              ? 'Still choppy, so I switched to LIGHT sound for now.'
              : 'Still choppy, so I turned the reverb off for now. It is back next time.';
        }
        const was = S.playing;
        resetAudio(true, true);
        if (was) setTimeout(start, 250); /* the music carries on */
        if (typeof sgtSay === 'function') sgtSay(say);
        return;
      }
    }
  }
  W.w = w;
  W.a = a;
}
/* v1.823 LIGHT's rate drops 36 -> 32 kHz: about a ninth less work again (top end to about 15 kHz).
   36 stays reachable as TODAY light-32k's OLD side; lightRate() is the rate a new LIGHT engine asks for */
const LIGHT_SR = 32000;
const LIGHT_SR36 = 36000;
const lightRate = () => (LIGHT_AB === 'old36' ? LIGHT_SR36 : LIGHT_SR);
const isLightRate = sr => sr === LIGHT_SR || sr === LIGHT_SR36;
const offFull = () => !!OFFCTX && !(PERF_OFF && PERF_OFF.live);
/* v1.821 iOS: Safari runs Web Audio on the ambient session, which the Ring/Silent switch mutes, so an
   iPhone on silent hears nothing. Ask for the playback session instead (Safari 16.4+; feature-detected,
   a no-op everywhere else). While a page holds 'playback', WebKit refuses the microphone, so micStart
   hands the session back ('auto') before a take and takes it again when the take ends. */
function iosSession(type) {
  try {
    if (navigator.audioSession) navigator.audioSession.type = type;
  } catch (e) {
    quiet(e);
  }
}
function ensureAudio() {
  /* v1.427 LIGHTEST is gone: a phone that had it plays LIGHT */
  if (S.light && !OFFCTX) {
    S.light = false;
    S.lite = true;
    S.engSet = true;
  }
  if (ctx) {
    if (!OFFCTX && ctx.state !== 'running') ctx.resume().catch(() => {});
    return;
  }
  ENG_BUILD = true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (OFFCTX) ctx = OFFCTX;
  else {
    /* v1.797 PERF, LIGHT only: the engine runs at LIGHT's own rate (32 kHz since v1.823), fewer samples to work out.
       RICH and exports stay as they were; a phone that refuses the rate gets its own */
    try {
      ctx = new AC(ecoFx() && LIGHT_AB !== 'old' ? { latencyHint: LAT_HINT, sampleRate: lightRate() } : { latencyHint: LAT_HINT });
    } catch (e) {
      quiet(e);
      ctx = new AC({ latencyHint: LAT_HINT });
    }
    ctx.resume().catch(() => {});
    iosSession('playback'); /* v1.821 the live engine takes the playback session (see iosSession) */
  }
  /* v1.797 the engine's rate can differ now (LIGHT at lightRate(), exports 48 kHz): sounds built for one rate are built again for the other,
     or an export would use LIGHT's drum kits (and LIGHT would play 48 kHz ones, losing top) */
  if (ensureAudio.sr && ensureAudio.sr !== ctx.sampleRate) {
    for (const k in KITS) delete KITS[k];
    for (const k in PKITS) delete PKITS[k];
    ksCache.clear();
    NOTE_CACHE.clear();
    NC_SEEN.clear();
    hit.lastD = hit.lastP = null;
  }
  ensureAudio.sr = ctx.sampleRate;
  /* master: glue compressor, tape, then a limiter (M.comp) */
  const DC = (th, ra, kn, at, re) => {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = th;
    c.ratio.value = ra;
    c.knee.value = kn;
    c.attack.value = at;
    c.release.value = re;
    return c;
  };
  /* v0.174 PUNCHY master: the tape stage used to add ~6 dB and clip (crest 6 dB). Less level in, gentler curve: crest ~10 dB */ M.master =
    G(0.31); /* v1.511 make-up gain after the sub restraint (RMS fell ~0.9 dB in the WAV render) */
  M.glue = DC(
    -11.5,
    2.1,
    8,
    0.02,
    0.25
  ); /* v1.337 less glue squash (was -13 dB, 2.3:1) */ /* v1.168 GLUE a touch more (was -11 dB, 2:1): the parts press together like one record */
  M.comp = DC(-2, 20, 0, 0.002, 0.1);
  M.tapeSh = ctx.createWaveShaper();
  M.tapeSh.oversample = ovsMode(); /* DIRT OVERSAMPLED (TODAY ovs): the tape stage at 2x on RICH */
  M.tapeLP = BQ('lowpass', 15000, 0.5);
  M.wow = ctx.createDelay(0.05);
  M.wow.delayTime.value = 0.006;
  [
    [0.55, 0.00028],
    [6.3, 0.00004]
  ].forEach(([r, d]) => {
    const l = osc('sine', r, 0),
      lg = G(d);
    l.connect(lg).connect(kRate(M.wow.delayTime));
    l.start();
  });
  M.sweepHP = BQ('highpass', 20, 0.7);
  /* v1.132 SUB CUT (Wim): everything below 35 Hz goes, 24 dB/oct (two Butterworth stages), before the glue compressor: rumble a PA or
     headphones can't use, which only ate headroom. The kick tuning never lands below 42 Hz, so the kick's body stays above the cut. */
  M.subCut1 = BQ('highpass', 35, 0.541);
  M.subCut2 = BQ('highpass', 35, 1.307);
  M.master.connect(M.subCut1).connect(M.subCut2).connect(M.sweepHP).connect(monoLows(M.glue));
  /* v1.174 TAPE: a head bump (+1.5 dB around 95 Hz) and a slightly softer top, the record sound */
  M.tapeBump = BQ('peaking', 95, 0.9);
  M.tapeBump.gain.value = 0.5;
  M.tapeLP.frequency.value = 14000;
  /* v0.238: the high-pass sweep for the block FILTER options */ M.tapeIn = G(1); /* room above full scale for the clean curve (setGrit) */
  M.glue
    .connect(M.wow)
    .connect(M.tapeIn)
    .connect(M.tapeSh)
    .connect(M.tapeBump)
    .connect(M.tapeLP)
    .connect(M.comp);
  M.out = G(1);
  /* v1.429 FADE-OUT: the song's own ending fade sits before the output, so the export has it too (fadeBar in 50-sequencer.js) */
  M.fade = G(1);
  M.comp.connect(M.fade).connect(M.out);
  /* v0.171 air: +1.5 dB from 9 kHz up (a 100-groove bot run found the mix a little dull) */ M.air = BQ(
    'highshelf',
    9000,
    0.7
  );
  M.air.gain.value = 2; /* v1.508 above 8 kHz measured ~0% energy in the WAV render: the air shelf was at 0 */
  /* v0.185: +3 dB, the top end still measured dull */ M.tapeLP.disconnect();
  M.mBass = BQ('lowshelf', 110, 0.7);
  M.mBass.gain.value = -2;
  /* v1.0 mastering: the lows sat 3-4 dB too far above the mids and highs */ /* v1.0 reference check: +2 dB of deep sub below ~55 Hz */ M.mSub =
    BQ('lowshelf', 55, 0.7);
  M.mSub.gain.value =
    -0.5; /* v1.508 10 WAV grooves: 20-60 Hz was 19-50% of energy; the tuned kick (root/fifth, >=42 Hz) and bass already own the sub, the +2 shelf only fed the limiter */ /* v1.0 MASTERING, matched to the 23 reference songs:
     - mid/side: the sides 3 dB quieter between about 300 Hz and 3 kHz (the mix was 0.2-0.25 wide there, the references 0.12-0.15), +2 dB of side air above 8 kHz; the middle untouched
     - the lows 2 dB down (below 110 Hz), +1 dB around 500 Hz, +1.5 dB around 900 Hz, +2.5 dB of presence around 5 kHz, the air 5 dB down at the knob's centre
     - 1.2 dB more into the limiter: crest 11 dB -> about 9.5 dB, as dense as a mastered club track */
  {
    const sp = ctx.createChannelSplitter(2),
      mg = ctx.createChannelMerger(2),
      mid = G(0.5),
      side = (M.sideG = G(0.5)),
      inv = G(-1),
      inv2 = G(-1),
      seq = BQ('peaking', 1000, 0.45),
      shi = BQ('highshelf', 8000, 0.7);
    seq.gain.value = -1.5 + mixc('side'); /* v1.508 stereo measured narrow (corr 0.82-0.94): half the side cut */
    shi.gain.value = 2;
    M.mMid = BQ('peaking', 900, 0.6);
    M.mMid.gain.value = 1.5 + mixc('mid');
    M.mLoMid = BQ('peaking', 500, 0.9);
    M.mLoMid.gain.value = 1 + mixc('loMid') + LMID.master;
    M.mPres = BQ('peaking', 5000, 0.6);
    M.mPres.gain.value = 2.5 + mixc('pres');
    /* v1.561 LIGHT master chain: skip mid/side EQ path (Pixel 6 class phones); RICH/export keep it */
    if (typeof ecoFx === 'function' && ecoFx()) {
      M.mSub.connect(M.mLoMid).connect(M.mPres).connect(mg, 0, 0);
      M.mPres.connect(mg, 0, 1);
    } else M.mSub.connect(M.mLoMid).connect(M.mMid).connect(M.mPres).connect(sp);
    sp.connect(mid, 0);
    sp.connect(mid, 1);
    sp.connect(side, 0);
    sp.connect(inv, 1);
    inv.connect(side);
    side.connect(seq).connect(shi);
    mid.connect(mg, 0, 0);
    mid.connect(mg, 0, 1);
    shi.connect(mg, 0, 0);
    shi.connect(inv2).connect(mg, 0, 1);
    M.msOut = mg;
    M.sideEQ = seq;
  }
  /* MIX VOICING (2026-12-18): a broad lift around 160 Hz, the bass's upper octave and the records' warmth (120-250 measured 5.8 dB thin) */
  M.mWarm = BQ('peaking', 160, 0.9);
  M.mWarm.gain.value = mixc('warm');
  M.tapeLP.connect(M.mBass).connect(M.mWarm).connect(M.mSub);
  /* v1.105 TOP LIFT: some packs a little brighter on top (PACK_TOP), and the PEAK blocks brighter and a touch fuller (topLiftSet) */
  M.topLift = BQ('highshelf', 6500, 0.7);
  M.topLift.gain.value = 0;
  M.peakGain = G(1);
  /* v1.433 TOP LIFT is only in the path while it lifts (topLiftRoute): at 0 dB it is a filter doing nothing */
  M.msOut.connect(M.air);
  M.air.connect(M.peakGain);
  M.topLift.connect(M.peakGain);
  M.topLiftIn = false;
  M.peakGain.connect(M.comp);
  M.out.connect(ctx.destination);
  tplSetup();
  M.hiss = G(0);
  {
    const hb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      hd = hb.getChannelData(0);
    let y = 0;
    for (let i = 0; i < hd.length; i++) {
      y += 0.3 * (ARND() * 2 - 1 - y);
      hd[i] = y;
    }
    const hs = ctx.createBufferSource();
    hs.buffer = hb;
    hs.loop = true;
    hs.connect(M.hiss).connect(M.comp);
    hs.start();
  }
  const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = ARND() * 2 - 1;
  M.noise = nb;
  M.drumBus = G(1);
  M.musicBus = G(1);
  M.cut = G(1);
  M.pump = G(1);
  M.cut.connect(M.drumBus);
  M.sweepLP = BQ('lowpass', 20000, 0.7);
  M.lmCut = BQ('peaking', 320, 0.9);
  M.lmCut.gain.value = -4;
  M.pump.connect(M.sweepLP).connect(M.lmCut).connect(M.musicBus);
  /* every part: its own low-pass (LPF slider), a high-pass so only kick and bass own the low end, and a fixed place in the stereo field */
  /* v0.178 width (genre doc): guitar left, keys a little right, strings right */ const HPF = {
      perc: 120,
      chank: 220,
      keys: 260,
      lead: 180 /* v1.166 kept (Wim): the low cut keeps the lower registers clean */,
      hstr: 240
    } /* v1.1 chords 200 -> 260 Hz: they buried the bass in the low mids */,
    PAN = { chank: -0.5, keys: 0.25, lead: 0.05, hstr: 0.5 };
  /* channel strip per part: GRIT (tape-style drive), low-pass with a slow drift, high-pass, place in the stereo field, SPACE sends (echo and plate) */
  M.lpf = {};
  M.post = {};
  M.drv = {};
  M.drvOut = {};
  PL.forEach(p => {
    M[p] = G(1);
    /* v2.139: the hook channel is always stereo. Sounds played on the page are mono, and every time something stereo joined or left
       (the chorus, an answer), the filters behind it went from one channel to two and back: a tick inside the note, about one a bar on
       the DARK sounds and the clavinets (test hook_channel_stays_stereo) */
    /* 2026-12-24 the strings too: PIZZICATO, HARP, GLASS and the other one-channel sounds stood 5 dB lower than when anything stereo shared their channel
       (a one-channel sound and a stereo one pass the pan at different levels), and jumped up and down as the engine's output came and went */
    if (p === 'lead' || p === 'hstr') {
      M[p].channelCount = 2;
      M[p].channelCountMode = 'explicit';
    }
    M.drv[p] = ctx.createWaveShaper();
    M.drvOut[p] = G(1);
    setDrive(p);
    M.lpf[p] = BQ('lowpass', lpfChan(p), lpfQ(p)); /* v1.979 PEAK (32-shape.js): 0.62 until the knob turns */
    /* v1.425 the slow filter drift is stepped once a beat from the sequencer (driftStep), not an LFO: a filter moved by an LFO is recomputed
       every sample (about 7 times the work), a step every beat is inaudible on a drift this slow */
    if (DRIFT[p]) (M.drift = M.drift || {})[p] = { f: DRIFT[p][0], depth: DRIFT[p][1], ph: 0, t: 0 };
    /* v1.429 the part's GATE: a mute or a solo closes it at once (gateSync), so notes already planned stop now instead of after the lookahead */
    (M.gate = M.gate || {})[p] = G(1);
    let n = M[p].connect(M.gate[p]);
    /* v1.437 YIELDING: the chords and the strings step back a little (-1.5 dB, a touch darker) in the bars where the hook or a vocal plays */
    /* v1.438 DYNAMICS: the drummer plays softer in the verses and the break, and digs in on the PEAK (dynSet) */
    if (p === 'drums') n = n.connect((M.dyn = G(1)));
    if (p === 'keys' || p === 'hstr' || p === 'chank') {
      (M.yld = M.yld || {})[p] = { g: G(1), sh: BQ('highshelf', 2500, 0.7) };
      n = n.connect(M.yld[p].g).connect(M.yld[p].sh);
    }
    /* v1.441 SYNERGY: the band follows the section's dynamics with the drums (synGain in
       50c-synergy.js drives these nodes; the drums use DRUM_DYN) */
    if (p === 'bass' || p === 'keys' || p === 'chank' || p === 'perc')
      n = n.connect(((M.bdyn = M.bdyn || {})[p] = G(1)));
    if (p === 'keys') n = kfxDrive(n); /* CHORDS stage D: AMP's drive (50m-keys-fx.js) */
    n = n.connect(M.drv[p]).connect(M.drvOut[p]).connect(M.lpf[p]);
    if (SND_SHAPE[p]) n = shapeNodes(p, n);
    if (HPF[p]) n = n.connect(BQ('highpass', HPF[p], 0.6));
    if (p === 'bass') {
      /* BASS CHARACTER (2026-12-24, Wim: "Maybe a little"): the darkest basses keep 97% of their energy under 250 Hz, so a phone plays them all
         alike. Beside the untouched low end runs a small path of its own overtones (a soft curve), heard only around one place per sound */
      const hp = BQ('highpass', 60, 0.6),
        sh = ctx.createWaveShaper(),
        c = new Float32Array(1025),
        out = G(1);
      for (let i = 0; i < 1025; i++) {
        const v = (i - 512) / 512;
        c[i] = Math.tanh(9 * v + 0.35) - Math.tanh(0.35);
      }
      sh.curve = c;
      M.bchF = BQ('bandpass', 700, 1);
      M.bch = G(0);
      n.connect(out);
      n.connect(hp).connect(sh).connect(M.bchF).connect(M.bch).connect(out);
      n = out;
    }
    if (p in LMID) {
      const lq = BQ('peaking', 380, 0.8); /* LOW MIDS: see LMID */
      lq.gain.value = LMID[p];
      n = n.connect(lq);
    }
    if (p === 'hstr') n = n.connect((M.strRun = G(1))); /* the string runs' own lift, after the drive (runLift, 50-sequencer.js) */
    /* v1.1 chords -2 dB around 500 Hz: they buried guitar and bass in 400 Hz-1 kHz */ if (p === 'keys') {
      const dp = BQ('peaking', 500, 1);
      dp.gain.value = -2;
      M.keysBody = BQ('peaking', 230, 0.9);
      M.keysDuck = G(1);
      /* v1.409 a small dip at 3 kHz makes room for the hook in front of the chords */
      const hk = BQ('peaking', 3000, 1);
      hk.gain.value = -1.5;
      n = n.connect(dp).connect(M.keysBody).connect(hk).connect(M.keysDuck);
      n = kfxComp(n); /* CHORDS stage D: the house piano compressor */
    }
    /* v1.1 the renders came out dark and woolly: a gentle lift above 4.5 kHz brings guitar, chords and hook forward (strings stay as they are) */ if (
      ['chank', 'keys', 'lead'].includes(p)
    ) {
      const sh = BQ('highshelf', 4500, 0.7);
      sh.gain.value = p === 'lead' ? 0.5 : 2.5; /* v1.166 the hook less bright, less thin */
      n = n.connect(sh);
      /* v1.1 26 reference songs: 500 Hz-2 kHz sat 7 dB lower in ours than in real tracks, so guitar, chords and hook sounded buried. +3 dB there */ const md =
        BQ('peaking', 1100, 0.7);
      md.gain.value =
        p === 'keys'
          ? 2.5
          : p === 'chank'
            ? 1
            : 1.5; /* v1.166 hook +3 -> +1.5: it made the hooks hard and thin */ /* v1.105 guitar +1 (was +3): the three lifts stacked into a boxy bump at 1 kHz */
      n = n.connect(md);
    }
    /* GUITAR DOWN (2026-12-21, 43b-touch.js GDOWN_OFF): the guitar's weight sat at 2 kHz, its loudest partial over an octave above
       its notes. A shelf down above 1.8 kHz and a little body at 380 Hz, so the chord's own pitch speaks. gdApply sets the gains */
    if (p === 'chank') {
      M.gdSh = BQ('highshelf', 1800, 0.7);
      M.gdLo = BQ('peaking', 380, 0.9);
      n = n.connect(M.gdLo).connect(M.gdSh);
      gdApply();
    }
    /* v1.1 the deep sub (20-60 Hz) was our loudest band, in real tracks 60-120 Hz is: sub -3.5 dB on bass, -2.5 dB on the drums (kick). Drums +2.5 dB: they had 15% of the energy, real tracks 40% */ if (
      p === 'bass'
    ) {
      const ls = BQ('lowshelf', 60, 0.7);
      ls.gain.value = -3.5;
      n = n.connect(ls);
    }
    if (p === 'drums') {
      const ls = BQ('lowshelf', 55, 0.7);
      ls.gain.value =
        -4.5; /* v1.478 Wim: the kick's deep sub a bit less (20 renders: 20-60 Hz was the loudest band, 94% of it the kick) */
      {
        /* v1.334 Wim: kick too much, its 85 Hz lift removed (-2 dB). v1.433 the 0 dB filter that was left is gone too */
        n = n.connect(ls).connect(G(1.33));
      } /* v1.1 the kick's punch (60-120 Hz) +2 dB: in real tracks the drums carry 40% of the energy and the kick owns the low end, not the held bass notes */
    }
    if (p === 'perc') n = n.connect(G(1.19)); /* v1.182 perc -1.5 dB, v1.420 +1.5 dB again (Wim) */
    if (p === 'drums') {
      const pc = ctx.createDynamicsCompressor();
      pc.threshold.value = -32;
      pc.ratio.value = 8;
      pc.attack.value = 0.002;
      pc.release.value = 0.09;
      pc.knee.value = 4;
      M.drumPar = G(0.3); /* v1.337 Wim: overall too gritty: less parallel drum crush (was 0.42) */
      M.drumParIn = pc;
      M.drumPar.connect(M.cut || M.musicBus);
      pc.connect(M.drumPar);
    }
    if (p === 'bass') {
      const lo = BQ('peaking', 90, 0.9),
        pr = BQ('peaking', 700, 1),
        cp = ctx.createDynamicsCompressor();
      lo.gain.value = 1;
      /* v1.1 was +2.5: 60-120 Hz towered 8 dB over the mids compared with real tracks */ pr.gain.value = 4.5; /* v1.528 bass presence forward */ /* v1.406 +0.75 dB more upfront */ /* v1.334 Wim: the bassline not audible enough on top: its upper growl +2.25 dB, so it reads on small speakers */
      /* v0.174 IN-BETWEEN balance: less bass growl at 700 Hz (it was as loud as the keys there), bass and kick 1 dB down, guitar 1 dB up */ M.bassPr =
        pr;
      M.bassLo = lo;
      cp.threshold.value = mixc('bassThr');
      cp.ratio.value = mixc('bassRat');
      M.bassCp = cp;
      cp.attack.value = 0.006;
      cp.release.value = 0.14;
      cp.knee.value = 6;
      M.bassMove = BQ('lowpass', 20000, 1.2);
      M.bassDuck = G(1);
      M.bassSub = G(1);
      M.subDec = G(1); /* the sub joins after the channel's own envelope, so DECAY closes it here (32-shape.js decOn) */
      M.bassSub.connect(M.subDec).connect(lo);
      const lm = BQ('peaking', 250, 1.1);
      lm.gain.value = -3 + mixc('bassLM');
      M.bassLM = lm;
      /* v1.011 BASS BITE: a phone speaker plays almost nothing below 120 Hz, and 15 of the 19 basses had 85% or more of their sound down there.
        A copy of the bass, high-passed and driven, adds overtones between 400 Hz and 2.8 kHz, so the ear hears the bassline on a small speaker
        (the low end itself is untouched). It goes through the same compressor and duck as the bass */
      {
        const h1 = BQ('highpass', 220, 0.7),
          sh = ctx.createWaveShaper(),
          h2 = BQ('highpass', 400, 0.7),
          l2 = BQ('lowpass', 1500, 0.7),
          c = new Float32Array(1024);
        for (let i = 0; i < 1024; i++) {
          const x = i / 511.5 - 1;
          c[i] = Math.tanh(1.6 * x) / Math.tanh(1.6);
        }
        sh.curve = c;
        sh.oversample = ovsMode(); /* DIRT OVERSAMPLED (TODAY ovs): the bite's drive at 2x on RICH */
        M.biteSh = sh;
        M.bassBite = G(BASS_BITE);
        M.bitePre = G(1.5); /* v1.101: soft warmth, no fuzz (was 6 into a hard curve) */
        lm.connect(h1).connect(M.bitePre).connect(sh).connect(h2).connect(l2).connect(M.bassBite).connect(cp);
      }
      n = n
        .connect(lo)
        .connect(lm)
        .connect(pr)
        .connect(cp)
        .connect(M.bassMove)
        .connect(M.bassDuck)
        .connect(
          (M.bassOut = G(bassOutG()))
        ); /* MIX VOICING (2026-12-18): the bass level lives after its compressor (a lift before it was squashed to +0.3 dB) */ /* v1.528 Wim: basslines too in the back (+1.4 dB) */ /* v1.1 stem balance (the analyzer's own measure, rebuilt and averaged over 4 grooves): held bass notes carried 60-72% of the energy, real tracks 48%: bass another 2.4 dB down */ /* v1.1 bass -2 dB: it held 76-79% of the energy, real tracks 48% */
    }
    /* v1.105 the hook: a second high-pass (24 dB/oct from ~170 Hz), so low hook sounds stay off the bass; then HOOK LIFT, which keeps the hook at least as loud as the chords (hookRide) */
    if (p === 'lead') {
      n = n.connect(BQ('highpass', 170, 0.7));
      /* v1.106 the hook owned 40-75% of the muddy 200-500 Hz band in a test: -3 dB around 320 Hz, its overtones carry it.
         kept at -3 dB in the v1.166 HUGE pass, so the low mids stay clean */
      const hm = BQ('peaking', 320, 0.9);
      hm.gain.value = -3;
      n = n.connect(hm);
      /* v1.168 the hook's own compressor: notes even out and the sound gets dense, like a synth recorded through a desk */
      n = n.connect(DC(-20, 3, 6, 0.008, 0.12));
      M.leadPre = n;
      M.hookLift = G(1);
      n = n.connect(M.hookLift);
      /* v1.166 WIDE: like a doubled synth on a record, a second copy 16 ms later with a slow pitch wobble sits right, the hook itself a touch left */
      if (ctx.createStereoPanner) {
        const W = G(1),
          pl = ctx.createStereoPanner(),
          pr = ctx.createStereoPanner(),
          dd = ctx.createDelay(0.05),
          lf = osc('sine', 0.31, 0),
          lg = G(0.0006),
          dg = G(0.34);
        pl.pan.value = -0.28;
        pr.pan.value = 0.8;
        dd.delayTime.value = 0.016;
        lf.connect(lg).connect(kRate(dd.delayTime));
        lf.start();
        n.connect(pl).connect(W);
        n.connect(dd).connect(dg).connect(pr).connect(W);
        M.leadWide = dg;
        n = W;
      }
    }
    if (p === 'keys') n = kfxRotor(kfxPhase(n)); /* CHORDS stage D: the phaser in tempo; the wild organ's speaker (50r-showtime.js) */
    if (PAN[p] != null && ctx.createStereoPanner) {
      const pn = ctx.createStereoPanner();
      pn.pan.value = PAN[p];
      n = n.connect(pn);
      if (p === 'keys') kfxPan(pn); /* CHORDS stage D: AMP's tremolo swings this panner */
    }
    n = lfoVolNode(p, n); /* the LFO's level, for GATE, PUMP, BLOOM and the late tremolo (46j-lfo.js) */
    M.post[p] = n;
    if (p === 'keys') kfxEcho(n, M.pump); /* CHORDS stage D: the keys' own echo */
    if (p === 'drums') n.connect(M.drumParIn);
    /* v1.0 the hook has a pump of its own on top of the band's (its PUMP knob): it ducks a little deeper under every kick */ if (
      PUMP_OWN[p] != null
    ) {
      M.pPump = M.pPump || {};
      M.pPump[p] = G(1);
      if (p === 'lead') M.leadPump = M.pPump[p];
      n.connect(M.pPump[p]).connect(M.pump);
    } else
      n.connect(
        p === 'drums' ? M.cut : p === 'perc' ? monoLows(M.cut) : M.pump
      ); /* v1.105 the percussion's lows in mono: they sat wide and thinned out on mono systems */
  });
  bpBuild();
  /* v0.176: the bass hit its shaper at +2 dB and came out almost square (crest 4.7 dB). Half the level in. */ M.bassIn =
    G(0.8);
  M.bassSh = ctx.createWaveShaper();
  {
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      c[i] = Math.tanh(1.8 * x) / Math.tanh(1.8);
    }
    M.bassSh.curve = M.bassShC = c;
  }
  M.bassIn.connect(M.bassSh).connect(M.bass);
  M.kickSh = ctx.createWaveShaper();
  M.kickSh.curve = M.bassSh.curve;
  M.kickOut = G(0.85);
  /* MIX VOICING (2026-12-18): the kick's deep sub a touch down so the bass owns 60-120 Hz, as on the records */
  M.kickLo = BQ('lowshelf', 55, 0.7);
  M.kickLo.gain.value = mixc('kickLo');
  M.kickSh.connect(M.kickOut).connect(M.kickLo).connect(M.drums);
  M.ensIn = G(1);
  M.ensOut = G(1);
  M.ensIn.connect(M.ensOut);
  /* v1.312 LIGHT engine: one ensemble voice instead of three */
  [
    [0.007, 0.53],
    [0.011, 0.81],
    [0.015, 1.23]
  ]
    .slice(0, ecoFx() ? 1 : 3)
    .forEach(([d, r]) => {
      const dl = ctx.createDelay(0.05);
      dl.delayTime.value = d;
      const l = osc('sine', r, 0),
        lg = G(0.0022);
      l.connect(lg).connect(kRate(dl.delayTime));
      l.start();
      /* v1.1 three copies at 55% notched the synth chords up to 50 dB deep: the phasey, hollow sound. 30% keeps the ensemble shimmer
       (v1.312 one copy alone at 50%, about as much shimmer as three) */ const wg = G(ecoFx() ? 0.5 : 0.3);
      M.ensIn.connect(dl).connect(wg).connect(M.ensOut);
    });
  M.ensOut.connect(M.keys);
  {
    const l = osc('sine', 0.32, 0),
      lg = G(700);
    l.connect(lg);
    l.start();
    let pr = M.ensOut;
    for (let i = 0; i < 4; i++) {
      const a = BQ('allpass', 800, 0.6);
      lg.connect(kRate(a.frequency));
      pr.connect(a);
      pr = a;
    }
    M.keysPh = G(0);
    M.keysPh.connect(M.keys);
    fxGate('keysPh', pr, M.keysPh);
  }
  M.chankIn = G(1);
  {
    /* a clean guitar compressor evens out the strings and brings up the muted strums */ const gc = DC(
        -26,
        4.5,
        6,
        0.006,
        0.09
      ),
      mk = G(0.34);
    /* dirt pass: squashed less, so hard strokes stay harder than soft ones and hit the amp harder */ M.gComp = gc;
    M.gMk =
      mk; /* v1.0: squashed harder, like the Dyna Comp on disco records: every chick equally loud and plucky */ /* v0.171: 15 ms attack lets the pick's snap through before it clamps (research: slow attack for funk cleans) */ /* v0.188 AMP + CABINET: a light valve-style drive (a little asymmetric, so it adds even harmonics), then a speaker cabinet:
   cut the boom below 90 Hz, scoop the boxy mids, lift the presence, and roll off the fizz above 5 kHz like a 12-inch speaker */
    const amp = ctx.createWaveShaper();
    {
      const c = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) {
        const x = i / 1023.5 - 1,
          y = 1.7 * x + 0.3 * x * x;
        c[i] = Math.tanh(y) / Math.tanh(1.7);
      }
      amp.curve = c;
      amp.oversample = ecoFx()
        ? 'none'
        : '2x'; /* v1.312 none on the LIGHT engine; v1.193 2x everywhere (was 4x on computers): inaudible on a dirty amp, half the work */
    } /* dirt pass: more lopsided, like a valve (warm even harmonics) */
    const pre = G(1.25),
      cHP = BQ('highpass', 90, 0.7),
      cScoop = BQ('peaking', 450, 1),
      cPres = BQ('peaking', 2300, 1.2),
      cLP1 = BQ('lowpass', 5200, 0.7),
      cLP2 = BQ('lowpass', 6800, 0.5),
      post = G(0.6);
    cScoop.gain.value = -3;
    cPres.gain.value = 3;
    M.gAmp = amp;
    M.gCurveSoft = amp.curve;
    M.gLP2 = cLP2;
    M.gPre = pre;
    M.gScoop = cScoop;
    M.gPres = cPres;
    M.gLP1 = cLP1;
    M.chankIn
      .connect(gc)
      .connect(mk)
      .connect(pre)
      .connect(amp)
      .connect(cHP)
      .connect(cScoop)
      .connect(cPres)
      .connect(cLP1)
      .connect(cLP2)
      .connect(post);
    /* v1.0 DOUBLE: like two takes on a record: the guitar sits a bit left, a second copy 21 ms later with a slow pitch wobble sits right */
    {
      const sp = v => {
        if (!ctx.createStereoPanner) return M.chank;
        const q = ctx.createStereoPanner();
        q.pan.value = v;
        q.connect(M.chank);
        return q;
      };
      M.gPost = post;
      const pL = sp(0),
        pR = sp(0),
        dd = ctx.createDelay(0.05);
      dd.delayTime.value = 0.021;
      const lf = osc('sine', 0.23, 0),
        lg = G(0.0007);
      lf.connect(lg).connect(kRate(dd.delayTime));
      lf.start();
      const dg = G(0);
      post.connect(pL);
      post.connect(dd).connect(dg);
      /* v1.433 the double is unplugged while it is at 0 (fxGate) */
      fxGate('gDbl', dg, pR);
      M.gDblG = dg;
      M.gPanL = pL;
      M.gPanR = pR;
    }
  }
  {
    const dl = ctx.createDelay(0.05);
    dl.delayTime.value = 0.006;
    const l = osc('sine', 0.7, 0),
      lg = G(0.0015);
    l.connect(lg).connect(kRate(dl.delayTime));
    l.start();
    const wg = G(0.45);
    /* v1.0: the chorus now sits after the compressor and amp, like a pedal into the desk */ M.gPost
      .connect(dl)
      .connect(wg)
      .connect(M.chank);
    M.gChD = lg;
    M.gChW = wg;
  }
  M.room = ctx.createConvolver();
  irSet(M.room, 'room', () =>
    makeRoomIR(0.45, [6.5, 4.8, 3.1], 0.002, 0.5, irEnergy(makeIR(0.5, 0.004, 0.35, 7000, 2400)))
  );
  /* v1.0: a modelled drum room, about 6.5 x 4.8 m */ M.roomSend = G(0.16);
  if (SHED < 2 || offFull())
    M.roomSend
      .connect(M.room)
      .connect(BQ('highpass', 180, 0.6))
      .connect(M.drums); /* v1.409 no drum-room boom under 180 Hz */
  M.vox = G(0.9);
  /* v1.0 VOCAL POLISH, always on: rumble cut, gentle compression so every word sits level, a little presence, softer S-sounds */ {
    const hp = BQ('highpass', 100, 0.7),
      cp = ctx.createDynamicsCompressor(),
      pr = BQ('peaking', 3200, 0.9),
      ds = BQ('highshelf', 7500, 0.7),
      mk = G(1);
    cp.threshold.value = -22;
    cp.ratio.value = 3.5;
    cp.attack.value = 0.005;
    cp.release.value = 0.12;
    cp.knee.value = 6;
    pr.gain.value = 3;
    ds.gain.value = -3;
    mk.gain.value = 1.26;
    M.voxComp = cp;
    M.voxMake = mk;
    /* v1.748 L1 (PERF prototype only): the polish chain is left out of the graph, the vocal bus goes straight to the music bus.
       In a groove render nothing ever feeds M.vox, so the chain (compressor + 3 filters) only ever processes silence */
    if (PERF_LEV && PERF_LEV.park) M.vox.connect(M.musicBus);
    else M.vox.connect(hp).connect(cp).connect(pr).connect(ds).connect(mk).connect(M.musicBus);
  }
  /* v0.174 sound check: keys and strings were 12 dB under the mix, too quiet for the AI ear to notice them */ /* v0.176 GAIN STAGING: every part enters its drive stage 6 dB lower (it was clipping there: chords and bass grew distortion in the mids) and gets the 6 dB back after it */ M.BG =
    {
      drums: 0.425,
      perc: 0.374 /* v1.457 Wim: perc +1 dB */,
      bass: 0.63 /* v1.335/406/407 Wim: bassline louder (+1.1, +0.5, +1.5 dB) */,
      chank: 0.4 /* v1.617; 2026-12-21 Wim: the guitar a bit louder (+1.7 dB, was 0.33) */,
      keys: 0.69 /* v1.333/401 Wim: chords a bit less (-1.5 dB, then -1 dB) */,
      lead: 0.428 /* v1.457 Wim: hooks another 1 dB lower. v1.436 every hook 1.5 dB lower, so it sits in the band (was 0.57). v1.166 the HUGE pass (drive + width) made the hook 4 dB louder: matched back */,
      hstr: 0.94 /* v1.433 Wim: a touch louder (+1.5 dB) */
    }; /* v1.182 Wim's groove ratings: the strings sat too far back (+2.5 dB) */ /* v0.226 part balance: measured in grooves, guitar −3.4 dB, chords +2.7 dB, strings +2 dB */
  const mkPan = (v, dest) => {
    if (!ctx.createStereoPanner) return dest;
    const p = ctx.createStereoPanner();
    p.pan.value = v;
    p.connect(dest);
    return p;
  };
  /* v1.409 Wim's mix pass: hats +1.25 dB (his notes: too quiet, too far back) */
  M.hatLift = G(1.155);
  M.hatLift.connect(M.drums);
  M.hatBus = mkPan(0.15, M.hatLift);
  M.hatBus.channelCount = 2;
  {
    const hb = G(1.7);
    hb.connect(M.hatBus);
    M.hatIn = hb;
  }
  /* v0.174: percussion panned wide (genre doc); the shaker alternates hard left and right */ /* v1.0 reference check: the mids measured wider than real records, so percussion sits a bit closer */ M.bgL =
    mkPan(-0.45, M.perc);
  M.bgR = mkPan(0.45, M.perc);
  M.cbBus = mkPan(0.3, M.perc);
  M.tbBus = mkPan(-0.35, M.perc);
  M.shk = G(1);
  M.shk.connect(mkPan(0, M.perc));
  M.rhodes = G(1);
  {
    const rp = mkPan(0, M.keys);
    if (rp.pan) {
      const l = osc('sine', 3.2, 0),
        lg = G(0.35);
      l.connect(lg).connect(kRate(rp.pan));
      l.start();
      M.rhodesLfo = l;
      M.rhodesLfoDep = lg; /* CHORDS stage D: AMP's trem takes over (kfxRhodesPan) */
    }
    M.rhodes.connect(rp);
  }
  M.miBass = G(0.85);
  M.miBass.connect(M.bassIn);
  M.miStr = G(0.9);
  M.miStr.connect(M.keys);
  /* v0.185: the Plaits keys voices */ M.miKeys = G(1);
  M.miKeys.connect(M.keys);
  /* v0.191: the strings layer's own output goes into the strings channel (it used to land in the keys) */ M.miHs =
    G(0.9);
  /* v1.0 BODY: a violin section's wooden body, for the orchestral strings sounds only (strBody sets it): the air resonance around 280 Hz, less nasal 1.1 kHz, the bridge hill around 2.8 kHz, a softer top */ M.hsBody =
    [BQ('peaking', 280, 1), BQ('peaking', 1100, 1.4), BQ('peaking', 2800, 1.1), BQ('highshelf', 9000, 0.7)];
  M.hsBody.reduce((a, b) => a.connect(b), M.miHs);
  /* v1.426 the body EQ is only in the path for the orchestral strings (strBody switches it); the others go straight in, four filters less */
  M.miHs.connect(M.hstr);
  M.hsBodyOn = false;
  M.miLead = G(0.55);
  M.miLead.connect(M.lead);
  /* hook chorus: two slowly moving delays, left and right, so a mono synth hook sounds like a section */
  /* v1.0 hook chorus, Juno-60 style: one slow LFO (0.5 Hz) sweeps two short delays in opposite directions, darkened like a BBD, one side left and one right. Its level comes from the hook sound (hookFx) */
  {
    M.hkCho = G(0);
    M.hkChoSw = [];
    const lfo = osc('sine', 0.5, 0),
      lp = BQ('lowpass', 8000, 0.5),
      mix = G(1);
    /* v1.426 unplugged while the hook sound has no chorus (fxGate) */
    M.hkChoW = G(1);
    M.hkChoW.connect(M.lead);
    fxGate('hkCho', mix, M.hkChoW);
    M.miLead.connect(M.hkCho).connect(lp);
    [
      [1, -1],
      [-1, 1]
    ].forEach(([sg, pn]) => {
      const dl = ctx.createDelay(0.03);
      dl.delayTime.value = 0.0035;
      const lg = G(0.0017 * sg);
      M.hkChoSw.push([lg, sg]);
      lfo.connect(lg).connect(kRate(dl.delayTime));
      lp.connect(dl).connect(mkPan(pn, mix));
    });
    M.hkChoLfo = lfo;
    lfo.start();
  }
  M.kickHP = BQ('highpass', 20, 0.7);
  M.kickHP.connect(G(0.89)).connect(M.drums);
  M.strEcho = G(0);
  M.miStr.connect(M.strEcho);
  /* open hats sit left of the closed ones */ if (ctx.createStereoPanner) {
    const op = ctx.createStereoPanner();
    op.pan.value = -0.45;
    M.ohIn = G(1.7);
    M.ohIn.connect(op).connect(M.drums);
  }
  M.bEchoD = ctx.createDelay(1);
  M.bassEcho = G(0);
  {
    const bp = mkPan(0.55, M.bass);
    /* only the bright part of the echo goes to the side: the low end stays in the middle */ const hp =
      ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 240;
    M.bassIn.connect(M.bEchoD);
    M.bEchoD.connect(hp).connect(M.bassEcho).connect(bp);
  }
  M.chankPost = G(0.4);
  {
    const hp = BQ('highpass', 300, 0.7),
      pk = BQ('peaking', 2600, 1.2),
      lp = BQ('lowpass', 7500);
    pk.gain.value = 5;
    M.wahF = BQ('bandpass', 1200, 3.5);
    M.wahDry = G(1);
    M.wahWet = G(0);
    M.gHP = hp;
    M.gPk = pk;
    M.gLP = lp;
    /* v1.0 PICKUP: a short comb filter, like where the pickup sits under the strings: bridge = thin and twangy, neck = round and warm */
    {
      const co = G(1),
        cd = ctx.createDelay(0.01),
        cg = G(0);
      M.chankPost.connect(co);
      M.chankPost.connect(cd).connect(cg).connect(co);
      M.gPuD = cd;
      M.gPuG = cg;
      co.connect(hp);
    }
    hp.connect(pk).connect(lp);
    lp.connect(M.wahDry).connect(M.chankIn);
    lp.connect(M.wahF);
    M.wahWet.connect(M.chankIn);
    fxGate('wah', M.wahF, M.wahWet); /* v1.426 unplugged while the wah is off */
    /* guitar phaser (Phase 90 style), off unless a preset turns it on */
    M.gPhW = G(0);
    const pl = osc('sine', 0.45, 0),
      pg = G(1100);
    M.gPhL = pl;
    pl.connect(pg);
    pl.start();
    let pr = lp;
    for (let i = 0; i < 4; i++) {
      const a = BQ('allpass', 1100, 0.5);
      pg.connect(kRate(a.frequency));
      pr.connect(a);
      pr = a;
    }
    M.gPhW.connect(M.chankIn);
    fxGate('gPh', pr, M.gPhW);
  }
  M.fxIn = G(1);
  M.dDry = G(0);
  M.dFx = G(1);
  M.mDry = G(0);
  M.mFx = G(1);
  M.drumBus.connect(M.dDry).connect(M.master);
  M.drumBus.connect(M.dFx).connect(M.fxIn);
  M.musicBus.connect(M.mDry).connect(M.master);
  /* v0.185 WIDTH (fed from the effects output, so sweeps still apply): the side signal (left minus right) above 300 Hz is boosted, so guitar, keys and strings spread wider. The lows stay mono. */
  {
    const sp = ctx.createChannelSplitter(2),
      side = G(1),
      neg = G(-1),
      hp = BQ('highpass', 300, 0.7),
      hp2 = BQ('highpass', 300, 0.7),
      w = G(0.3),
      wn = G(-1),
      mg = ctx.createChannelMerger(2);
    side.channelCount = 1;
    side.channelCountMode = 'explicit';
    M.wideIn = sp;
    sp.connect(side, 0);
    sp.connect(neg, 1);
    neg.connect(side);
    side.connect(hp).connect(hp2).connect(w);
    w.connect(mg, 0, 0);
    w.connect(wn).connect(mg, 0, 1);
    mg.connect(M.master);
    M.widen = w;
  }
  M.musicBus.connect(M.mFx).connect(M.fxIn);
  /* v1.174 FATTER, three cheap tricks on the band (not the drums):
     NEW YORK: a hard-squashed copy of the band blended in underneath (denser, louder, the punch stays);
     WARMTH: only the 150-600 Hz band, saturated and blended in low (body without mud);
     ROOM: four short early reflections (11-29 ms, darkened) around chords, strings, hook and guitar, as if played in a room */
  {
    const ny = DC(-34, 8, 6, 0.006, 0.16);
    M.nyWet = G(0.12); /* v1.175 Wim: too much, about half */
    M.musicBus.connect(ny).connect(M.nyWet).connect(M.master);
    const h1 = BQ('highpass', 150, 0.7),
      l1 = BQ('lowpass', 600, 0.7),
      sh = ctx.createWaveShaper(),
      h2 = BQ('highpass', 150, 0.7),
      c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      c[i] = Math.tanh(3 * x + 0.15 * x * x) / Math.tanh(3);
    }
    M.warmWet = G(0.04);
    /* THE CLEAN MASTER: WARMTH is now the band's own 150-600 Hz, lifted without a shaper (the shaper bent whole chords at once) */
    if (GRIT_OLD) {
      sh.curve = c;
      M.musicBus.connect(h1).connect(l1).connect(G(2.2)).connect(sh).connect(h2).connect(M.warmWet).connect(M.master);
    } else M.musicBus.connect(h1).connect(l1).connect(G(2.6)).connect(M.warmWet).connect(M.master);
    const rin = G(1),
      rlp = BQ('lowpass', 3800, 0.6),
      rhp = BQ('highpass', 250, 0.6);
    M.roomWet = G(0.4);
    rin.connect(rhp).connect(rlp);
    [
      [0.011, -0.7, 0.5],
      [0.017, 0.6, 0.42],
      [0.023, -0.3, 0.34],
      [0.029, 0.8, 0.27]
    ].forEach(([d, pn, g]) => {
      const dl = ctx.createDelay(0.05),
        gg = G(g);
      dl.delayTime.value = d;
      let n = rlp.connect(dl).connect(gg);
      if (ctx.createStereoPanner) {
        const pp = ctx.createStereoPanner();
        pp.pan.value = pn;
        n = n.connect(pp);
      }
      n.connect(M.roomWet);
    });
    M.roomWet.connect(M.musicBus);
    [
      ['keys', 0.2],
      ['hstr', 0.22],
      ['lead', 0.16],
      ['chank', 0.14]
    ].forEach(([p, g]) => M.post[p] && M.post[p].connect(G(g)).connect(rin));
    mixLabApply();
  }
  // jet flanger
  M.flSum = G(1);
  M.flDelay = ctx.createDelay(0.05);
  M.flDelay.delayTime.value = 0.004;
  M.flWet = G(0);
  M.flFb = G(0.2);
  M.fxIn.connect(M.flSum);
  M.fxIn.connect(M.flDelay);
  M.flWet.connect(M.flSum);
  M.flDelay.connect(M.flFb).connect(M.flDelay);
  fxGate('fl', M.flDelay, M.flWet);
  const l1 = osc('sine', 0.28, 0),
    l1g = G(0.0026);
  l1.connect(l1g).connect(kRate(M.flDelay.delayTime));
  l1.start();
  // phaser
  M.phSum = G(1);
  M.phWet = G(0);
  M.phFb = G(0.45);
  M.flSum.connect(M.phSum);
  const l2 = osc('sine', 0.42, 0),
    l2g = G(750);
  l2.connect(l2g);
  l2.start();
  let prev = M.flSum;
  M.ap = [];
  for (let i = 0; i < 4; i++) {
    const a = BQ('allpass', 1100, 0.6);
    l2g.connect(kRate(a.frequency));
    prev.connect(a);
    prev = a;
    M.ap.push(a);
  }
  M.phWet.connect(M.phSum);
  prev.connect(M.phFb).connect(M.ap[0]);
  fxGate('ph', prev, M.phWet);
  // sweep filters
  M.lp = BQ('lowpass', 20000, 0.8);
  M.hp = BQ('highpass', 20, 0.8);
  M.fxOut = G(1);
  /* v1.433 the FILTER effect's two filters are only in the path while the filter is turned (fxFiltRoute) */
  M.lp.connect(M.hp).connect(M.fxOut).connect(M.master);
  M.phSum.connect(M.fxOut);
  M.fiIn = false;
  if (M.wideIn) M.fxOut.connect(M.wideIn);
  // tape echo + spring-ish reverb
  M.echoIn = G(1);
  M.echoSend = G(0);
  M.echo = ctx.createDelay(2);
  M.echoFb = G(0.4);
  M.echoLp = BQ('lowpass', 2800);
  M.echoOut = G(0.8);
  M.fxOut.connect(M.echoSend).connect(M.echoIn);
  M.echoIn.connect(M.echo);
  M.echo.connect(M.echoLp).connect(M.echoFb).connect(M.echo);
  M.echo.connect(M.echoOut).connect(M.master);
  M.verbSend = G(0);
  M.verb = ctx.createConvolver();
  /* v1.436 every way into the reverb meets here; verbPick sends it to the convolution reverb or to the plate (LIGHT) */
  M.verbIn = G(1);
  if (SHED < 2 || offFull()) M.verbIn.connect(M.verb);
  M.verbOn = 'conv';
  /* v1.425 ONE REVERB: the hall and the plate were two long stereo reverbs, a quarter of all the sound engine's work. Now one: its impulse is the
     hall with the plate's bright shimmer on top (spaceIR), and everything that fed the plate feeds it through M.plateIn (the plate's level) */
  irSet(M.verb, 'space', spaceIR);
  /* v1.0: a modelled hall, about 24 x 17 m */ M.fxOut.connect(M.verbSend).connect(M.verbIn);
  M.verb
    .connect(BQ('highpass', 240, 0.6))
    .connect((M.verbRet = G(1)))
    .connect(
      M.master
    ); /* v1.409 no hall below 200 Hz: a clean bottom (v1.425 240 Hz: the plate's sources sat higher) */
  /* v1.0: the strings always sit a little in the hall, like a real section on a stage */ if (M.post && M.post.hstr) {
    M.hsHall = G(0.1);
    M.post.hstr.connect(M.hsHall).connect(M.verbIn);
  }
  /* space: slapback on the guitar (opposite side), a bright plate on chords, strings and hook */
  {
    const sl = ctx.createDelay(0.2);
    sl.delayTime.value = 0.095;
    const lp = BQ('lowpass', 3500, 0.6),
      g = G(0.2),
      pn = mkPan(0.5, M.pump);
    M.chankIn.connect(sl).connect(lp).connect(g).connect(pn);
    M.slapPan = pn;
  }
  /* v1.425 the plate is the way into the one reverb: M.plate is its input, M.plateOut (was after the plate) its level, the 380 Hz cut its own */
  {
    const hp = BQ('highpass', 380, 0.6),
      g = G(0.45);
    M.plate = G(1);
    M.plateOut = g;
    M.plate.connect(hp).connect(g).connect(M.verbIn);
  }
  /* v0.178: the snare and clap feed the long plate (short dry kick against a big reverb backbeat) */ M.snSend = G(0.6);
  M.snSend.connect(M.plate);
  {
    M.plSend = {};
    M.ecSend = {};
    PL.forEach(p => {
      if (p === 'bass') return;
      M.plSend[p] = G(0);
      M.ecSend[p] = G(0);
      /* CHORDS stage D, KEYS SPACE: the keys' reverb send goes through a short pre-delay (kspacePre, 50m-keys-fx.js) */
      if (p === 'keys') M.post[p].connect(M.plSend[p]).connect(kspacePreNode()).connect(M.plate);
      else M.post[p].connect(M.plSend[p]).connect(M.plate);
    });
    setSpace();
    M.hkPl = G(0);
    M.miLead.connect(M.hkPl).connect(M.plate);
  }
  {
    M.lPP = G(0);
    const dl = ctx.createDelay(2),
      dr = ctx.createDelay(2),
      fb = G(0.38),
      lp = BQ('lowpass', 4000, 0.6),
      pl = mkPan(-0.75, M.musicBus),
      pr = mkPan(0.75, M.musicBus);
    M.lead.connect(M.lPP);
    M.lPP.connect(lp);
    lp.connect(dl);
    lp.connect(dr);
    dl.connect(pl);
    dr.connect(pr);
    dl.connect(fb);
    fb.connect(lp);
    M.lppPan = [pl, pr];
    M.lppL = dl;
    M.lppR = dr;
  }
  M.leadEcho = G(ERA[S.era].le * 0.5);
  /* v1.168 the hook's echo is darkened before it repeats (300 Hz-2.6 kHz), like a tape echo on a record: the tail sits behind the hook, not on top of it */
  M.lead
    .connect(M.leadEcho)
    .connect(BQ('highpass', 300, 0.6))
    .connect(BQ('lowpass', 2600, 0.6))
    .connect(M.echoIn);
  PL.forEach(p => {
    if (M.ecSend[p]) M.post[p].connect(M.ecSend[p]).connect(M.echoIn);
  });
  M.strEcho.connect(M.echoIn);
  lfoSends(); /* the LFO's own echo and reverb sends (46j-lfo.js) */
  PL.forEach(p => (M[p].gain.value = M.BG[p]));
  setWah();
  setTempoNodes();
  setGrit();
  /* v1.207 the drum kit is built when the phone is idle, not while the engine starts (an export builds it straight away) */
  if (OFFCTX) kit();
  else kitWarmGroove();
  applyScene(curScene(), 0.01);
  applySounds();
  initMI();
  smpRestore();
  vinylOn();
  try {
    applyMaster();
  } catch (e) {
    quiet(e);
  }
  /* PERF STAGE 2 variant pack: the bypass hook — one subgraph rewired out of the graph just built */
  PERF_CUT_ERR = null;
  if (PERF_OFF && PERF_OFF.cut && typeof PERF_CUTS !== 'undefined' && PERF_CUTS[PERF_OFF.cut]) {
    try {
      PERF_CUTS[PERF_OFF.cut]();
    } catch (e) {
      PERF_CUT_ERR = PERF_OFF.cut + ': ' + e;
    }
  }
  ENG_BUILD = false;
}
/* v1.1 PHASED HATS: the drums and percussion above 5 kHz through a 4-stage phaser that sweeps once per bar, added on top */
function hatPhaserInit() {
  if (!ctx || M.hph || !M.post || !M.post.drums) return;
  const hp = BQ('highpass', 5200, 0.7),
    hp2 = BQ('highpass', 5200, 0.7),
    wet = G(0),
    lfo = osc('sine', 1 / (16 * sd()), 0),
    dep = G(2400),
    ap = [];
  lfo.connect(dep);
  let prev = hp2;
  for (let i = 0; i < 4; i++) {
    const a = BQ('allpass', 3200, 0.7);
    dep.connect(kRate(a.frequency));
    prev.connect(a);
    prev = a;
    ap.push(a);
  }
  M.post.drums.connect(hp);
  if (M.post.perc) M.post.perc.connect(hp);
  hp.connect(hp2);
  wet.connect(M.cut);
  M.hph = { wet, lfo, ap };
  fxGate('hph', prev, wet);
}
/* v1.425 FX GATES: an effect whose level is zero is unplugged, so the browser stops computing it (a phaser moves four filters every sample,
   silent or not). fxGate(k, out, wet): out = the effect's last node, wet = its level. fxGateSet(k, v, t, tc) before every level change:
   above zero it plugs in at once (the level itself still rises at t), at zero it unplugs once the fade (from t, time constant tc) is over */
const FXG = {};
function fxGate(k, out, wet) {
  FXG[k] = { out, wet, on: false, n: 0 };
}
function fxGateSet(k, v, t, tc) {
  const g = FXG[k];
  if (!g || !ctx) return;
  const n = ++g.n;
  if (v > 1e-4) {
    if (!g.on) {
      g.on = true;
      try {
        g.out.connect(g.wet);
      } catch (e) {
        quiet(e);
      }
    }
    return;
  }
  /* an export keeps it plugged in: its clock is not the wall clock */
  if (!g.on || (OFFCTX && !(PERF_OFF && PERF_OFF.live))) return;
  const wait = Math.max(0, (t || ctx.currentTime) - ctx.currentTime) + 7 * (tc || 0.05) + 0.1;
  setTimeout(() => {
    if (g.n !== n || !g.on || FXG[k] !== g) return;
    g.on = false;
    try {
      g.out.disconnect(g.wet);
    } catch (e) {
      quiet(e);
    }
  }, wait * 1000);
}
/* v1.425 the slow filter drift (was an LFO on each filter): one step a beat, called by schedStep */
function driftStep(t) {
  if (!M.drift || !M.lpf) return;
  for (const p in M.drift) {
    const D = M.drift[p],
      f = M.lpf[p];
    if (!f) continue;
    if (D.t) D.ph += D.f * Math.max(0, t - D.t);
    D.t = t;
    try {
      f.detune.setValueAtTime(D.depth * Math.sin(2 * Math.PI * D.ph), t);
    } catch (e) {
      quiet(e);
    }
  }
}
/* v1.425 the one reverb's impulse: the hall, plus the plate (brighter, shorter) at half its level, so both characters are there.
   v1.426 SHORTER while playing (a reverb's work grows with its length): on phones the hall 1.6 -> 1.1 s and the plate 1.3 -> 0.9 s, on computers
   2.2 -> 1.6 s and 1.9 -> 1.3 s; an export keeps the full 2.2 s hall and 1.9 s plate */
function spaceIR() {
  const live = !offFull(),
    h = makeRoomIR(
      live ? (LIGHT_DEV ? (ecoFx() ? 0.8 : 0.95) : 1.25) : 2.2 /* v1.559 perf: reverb 117ms/s, shorter live impulse */,
      [24, 17, 11],
      0.02,
      0.45,
      irEnergy(makeIR(2.6, 0.025, 0.8, 9000, 1500))
    ),
    p = makeIR(live ? (LIGHT_DEV ? (ecoFx() ? 0.65 : 0.8) : 1.0) : 1.9, 0.012, 0.15, 12000, 3500);
  for (let c = 0; c < 2; c++) {
    const a = h.getChannelData(c),
      b = p.getChannelData(Math.min(c, p.numberOfChannels - 1)),
      n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) a[i] += 0.5 * b[i];
  }
  return h;
}
/* v1.429 INSTANT MUTE: each part's gate follows its mute (NONE, CHORDS MUTE, SOLO, the writer's solo). Closing takes 10 ms, so no click;
   the reverb and echo tails ring out. Called by dirty(), at every bar and at start, so no way of muting can leave a gate shut by mistake */
function gateSync() {
  if (!ctx || !M.gate) return;
  const t = ctx.currentTime;
  PL.forEach(p => {
    const g = M.gate[p];
    if (!g) return;
    const open = !(S.players[p] && S.players[p].mute);
    if (g._open === open) return;
    g._open = open;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(open ? 1 : 0, t, 0.01);
    /* the bass's sub layer joins after the gate (subNote), so it closes with it */
    if (p === 'bass' && M.bassSub) {
      M.bassSub.gain.cancelScheduledValues(t);
      M.bassSub.gain.setTargetAtTime(open ? 1 : 0, t, 0.01);
    }
  });
}
/* v1.429 the audio time you hear right now: the speaker is behind the sound engine by the output latency (29 ms on the fast buffer, 64 ms on
   the safe one on a mid-range phone). The screen follows this, so the playhead and the flashes land with the sound, not before it */
function heardT() {
  if (!ctx) return 0;
  const now = ctx.currentTime;
  try {
    if (ctx.getOutputTimestamp) {
      const o = ctx.getOutputTimestamp();
      if (o && o.contextTime > 0)
        return Math.min(now, o.contextTime + Math.max(0, performance.now() - o.performanceTime) / 1000);
    }
  } catch (e) {
    quiet(e);
  }
  return now - (ctx.outputLatency || 0) - (ctx.baseLatency || 0);
}
function setWah() {
  if (!M.wahDry) return;
  const t = ctx.currentTime,
    w = wahMode() ? wahAmt() * (wahMode() === 'env' ? 0.6 : 1) : 0;
  M.wahDry.gain.setTargetAtTime(1 - w, t, 0.02);
  fxGateSet('wah', w, t, 0.02);
  M.wahWet.gain.setTargetAtTime(2.2 * w, t, 0.02);
}
function setTempoNodes() {
  try {
    miPost({ ev: 'cfg', bpm: S.bpm });
  } catch (e) {
    quiet(e);
  }
  if (typeof smpPlayBuf === 'function' && SMP && ctx)
    setTimeout(() => {
      try {
        smpPlayBuf(false);
      } catch (e) {
        quiet(e);
      }
    }, 0);
  try {
    syncMotion();
  } catch (e) {
    quiet(e);
  }
  if (ctx) {
    M.echo.delayTime.setTargetAtTime((60 / S.bpm) * 0.75, ctx.currentTime, 0.05);
    if (M.bEchoD) M.bEchoD.delayTime.setTargetAtTime(60 / S.bpm / 4, ctx.currentTime, 0.05);
    lppTimes(); /* v1.115: the hook's echo times follow its role */
  }
}
/* THE CLEAN MASTER (Wim 2026-12-24, blind with a vocal: everything clean beat the app, "is clean"). The tape stage bent every sample and was pushed so
   hard that 12 % of the 2.5-8 kHz was distortion on a full groove, also at GRIT 0. Now everything under a knee passes straight, 4.5 dB lower (about -14 LUFS), so only
   the highest peaks bend and the limiter behind it rests. GRIT above its middle brings the old curve and its push back in.
   true: the tape stage as it was up to v2.161 */
let GRIT_OLD = false;
const tapeCurve = (x, g) => {
  const dr = 1 + g * 0.85,
    q = clamp(x, -1, 1),
    old = Math.tanh(dr * q + 0.08 * g * q * q) / Math.tanh(dr);
  if (GRIT_OLD) return old;
  const k = clamp((g - 0.35) / 0.65, 0, 1),
    kn = 0.8 - 0.6 * Math.max(0, g - 0.3),
    y = Math.abs(x) * 0.88,
    soft = Math.sign(x) * (y <= kn ? y : kn + (1 - kn) * Math.tanh((y - kn) / (1 - kn)));
  return k * old + (1 - k) * soft;
};
function setGrit() {
  if (!M.tapeSh) return;
  const g = S.grit,
    n = GRIT_OLD ? 1024 : 4096,
    c = new Float32Array(n),
    /* the curve covers twice full scale: a shaper cuts off flat whatever goes over its edge */
    top = GRIT_OLD ? 1 : 2,
    off = nightOn() && g < 0.005;
  for (let i = 0; i < n; i++) c[i] = tapeCurve(((2 * i) / (n - 1) - 1) * top, g);
  M.tapeSh.curve = off ? null : c;
  M.tapeIn.gain.value = off ? 1 : 1 / top;
  M.tapeLP.frequency.setTargetAtTime(18500 - g * 5000, ctx.currentTime, 0.05);
  M.hiss.gain.setTargetAtTime(g * 0.006, ctx.currentTime, 0.1);
}
const held = {};
function setFx(n, v, tc) {
  if (!ctx) return;
  const t = ctx.currentTime;
  tc = tc || 0.03;
  if (n === 'fl') {
    fxGateSet('fl', v, t, tc);
    M.flWet.gain.setTargetAtTime(v * 0.9, t, tc);
    M.flFb.gain.setTargetAtTime(0.2 + 0.6 * v, t, tc);
  } else if (n === 'ph') {
    fxGateSet('ph', v, t, tc);
    M.phWet.gain.setTargetAtTime(v * 0.9, t, tc);
  } else if (n === 'fi') {
    const lp = v < 0 ? 20000 * Math.pow(0.011, -v) : 20000,
      hp = v > 0 ? 20 * Math.pow(160, v) : 20,
      q = 0.8 + Math.abs(v) * 5;
    fxFiltRoute(v, t, tc);
    M.lp.frequency.setTargetAtTime(lp, t, tc);
    M.hp.frequency.setTargetAtTime(hp, t, tc);
    M.lp.Q.setTargetAtTime(v < 0 ? q : 0.8, t, tc);
    M.hp.Q.setTargetAtTime(v > 0 ? q : 0.8, t, tc);
  } else if (n === 'ec') {
    M.echoSend.gain.setTargetAtTime(v * 0.7, t, tc);
    M.echoFb.gain.setTargetAtTime(0.35 + 0.35 * v, t, tc);
  } else if (n === 'rv') {
    M.verbSend.gain.setTargetAtTime(v * 0.8, t, tc);
  }
  S.fxNow = S.fxNow || {};
  S.fxNow[n] = v;
}
function setTarget(g) {
  if (!ctx) return;
  const t = ctx.currentTime,
    d = g !== 'music' ? 1 : 0,
    m = g !== 'drums' ? 1 : 0;
  M.dFx.gain.setTargetAtTime(d, t, 0.02);
  M.dDry.gain.setTargetAtTime(1 - d, t, 0.02);
  M.mFx.gain.setTargetAtTime(m, t, 0.02);
  M.mDry.gain.setTargetAtTime(1 - m, t, 0.02);
}
function applyScene(sc, tc) {
  FXN.forEach(n => {
    if (!held[n]) setFx(n, sc[n] || 0, tc);
  });
  setTarget(sc.target);
}

function noiseSrc(t, dur) {
  const n = ctx.createBufferSource();
  n.buffer = M.noise;
  n.loop = true;
  n.start(t, ARND() * 0.5);
  n.stop(t + dur);
  return n;
}
/* bass duck on every kick: how low it dips (gain), how long it stays down (s), how fast it comes back (time constant) */
/* measured v0.154: below 110 Hz the kick is 4-9 dB above every bass sound, so a light duck is enough. DEEP SUB sits within 4 dB: it ducks deeper. */
const DUCK = {
  g: 0.42 /* v1.409 the louder bass ducks a bit deeper on each kick (was 0.5) */,
  hold: 0.035,
  rel: 0.08,
  sub: { g: 0.38, hold: 0.05, rel: 0.09 }
}; /* v1.1 deeper: -6 dB (deep sub -8.4 dB), held a bit longer, so kick and bass stop fighting below 150 Hz */
/* v1.0 PUMP per part: hook, chords, strings and guitar each duck under the kick by their own amount, on top of the band's pump (as on current disco house records, where every pad and pluck has its own ducking). The number is where each PUMP knob starts */
const PUMP_OWN = {
  lead: 0.3,
  keys: 0.15,
  hstr: 0.19,
  chank: 0.07
}; /* by ear: chords, strings and guitar a tad lower than they started */
function pumpAt(t) {
  if (PLAN_ONLY()) return;
  try {
    smpPumpAt(t);
  } catch (e) {
    quiet(e);
  }
  /* v0.227: shakers duck under the kick too, so they breathe with it */ if (M.shk) {
    M.shk.gain.cancelScheduledValues(t);
    M.shk.gain.setTargetAtTime(0.5, t, 0.003);
    M.shk.gain.setTargetAtTime(1, t + 0.025, 0.07);
  }
  const d = S.pump;
  if (d > 0) {
    M.pump.gain.setTargetAtTime(1 - d * 0.85, t, 0.004);
    M.pump.gain.setTargetAtTime(1, t + 0.03, 0.08);
  }
  if (M.pPump && typeof kn === 'function')
    for (const p in PUMP_OWN) {
      const hp = kn(p, 'pump', PUMP_OWN[p]),
        g = M.pPump[p];
      if (g && hp > 0) {
        g.gain.setTargetAtTime(1 - hp * 0.75, t, 0.004);
        g.gain.setTargetAtTime(1, t + 0.035, 0.09);
      }
    }
  if (M.bassDuck && bassStyle() !== 'pulse') {
    const D = sndId('bass') === 'sub' ? DUCK.sub : DUCK;
    /* v1.0 the bass PUMP knob: half-way is the duck as it always was */ M.bassDuck.gain.setTargetAtTime(
      Math.max(0.05, 1 - (1 - D.g) * 2 * (typeof kn === 'function' ? kn('bass', 'pump', 0.5) : 0.5)),
      t,
      0.003
    );
    M.bassDuck.gain.setTargetAtTime(1, t + D.hold, D.rel);
  }
  if (M.shk) {
    M.shk.gain.setTargetAtTime(0.25, t, 0.003);
    M.shk.gain.setTargetAtTime(1, t + 0.02, 0.077);
  }
}

/* GRIT and SPACE per part (mixer sliders), with gritty defaults */
/* v1.160 chords get a warm tape drive by default (0.15 -> 0.3) */
/* v1.166 the hook gets a real tape/valve drive (0.15 -> 0.4), the cleanest hook sounds more (LEAD_GRIT) */
const GRIT_DEF = { drums: 0.12, perc: 0.08, bass: 0.15, chank: 0.12, keys: 0.17, lead: 0.4, hstr: 0.1 };
const LEAD_GRIT = {
  dxclav: 0.6,
  dxclav3: 0.6,
  dxbrass: 0.55,
  dxtrumpet: 0.55,
  p5brass: 0.55,
  frenchfilter: 0.6,
  supersaw: 0.6,
  talkbox: 0.55,
  junopluck: 0.5,
  nupluck: 0.5,
  wornsampler: 0.5,
  polystab: 0.5,
  widestab: 0.5,
  garageorgan: 0.55,
  sublead: 0.55,
  minilead: 0.5,
  lofisq: 0.6,
  dxhammond: 0.6,
  dxstrings: 0.45,
  dxfullstr: 0.45,
  italosq: 0.55,
  pluckbell: 0.45,
  voxsynth: 0.55,
  dxbell: 0.3,
  glasskeys: 0.35
};
const SPACE_DEF = { drums: 0.08, perc: 0.25, bass: 0, chank: 0.3, keys: 0.4, lead: 0.5, hstr: 0.75 };
const DRIFT = { chank: [0.11, 180], keys: [0.07, 260], lead: [0.09, 300], hstr: [0.05, 350] };
/* v1.161 Wim's chord sound check ("tame, too clean, needs drive and body"): every chord sound gets its own warm drive and low-mid body.
   [drive, body dB at 230 Hz]. The pad stays as it was (great), 8-BIT STRINGS gets less crunch */
const KEYS_CHAR = {};
const gritDef = p =>
  p === 'keys' && KEYS_CHAR[sndId('keys')]
      ? KEYS_CHAR[sndId('keys')][0] *
        0.45 /* v1.336/338 Wim: less drive on the chords (twice); v1.424 a tad less again (0.55 -> 0.45) */
      : p === 'lead' && LEAD_GRIT[sndId('lead')] != null
        ? Math.min(0.85, LEAD_GRIT[sndId('lead')] + 0.07) /* v1.327 Wim: more warm distortion on every hook sound */
        : p === 'lead'
          ? 0.47
          : GRIT_DEF[p];
const gritOf = p => (S.pgrit && S.pgrit[p] != null ? S.pgrit[p] : gritDef(p));
/* straight up to 0.8, only what goes over it bends */
const softTop = v => Math.sign(v) * (Math.abs(v) <= 0.8 ? Math.abs(v) : 0.8 + 0.2 * Math.tanh((Math.abs(v) - 0.8) / 0.2));
function keysBodySet() {
  if (!M.keysBody) return;
  const c = KEYS_CHAR[sndId('keys')];
  M.keysBody.gain.setTargetAtTime(c ? c[1] : 0, ctx.currentTime, 0.05);
  setDrive('keys');
}
const spaceOf = p =>
  S.pspace && S.pspace[p] != null
    ? S.pspace[p]
    : p === 'keys' && !KSPACE_OFF
      ? kspaceDef()
      : SPACE_DEF[p]; /* CHORDS stage D: the keys' SPACE default per sound (50m-keys-fx.js) */
function setDrive(p) {
  if (!M.drv || !M.drv[p]) return;
  const g = gritOf(p),
    k = 1 + g * 2.5,
    c = new Float32Array(2048);
  for (let i = 0; i < 2048; i++) {
    const x = i / 1023.5 - 1,
      y = x + 0.18 * g * x * x;
    c[i] = Math.tanh(k * y) / Math.tanh(k);
  }
  const clean = nightClean(p); /* DARK HOUSE, dirt at zero: straight through, at the shaper's own small-signal level */
  /* THE CLEAN MASTER: a channel is clean as it comes (this shaper bends whole chords at once); turning GRIT up past where the sound puts it brings the drive in */
  const own = S.pgrit && S.pgrit[p] != null ? S.pgrit[p] - gritDef(p) : 0,
    d = GRIT_OLD ? 1 : clamp(own / 0.25, 0, 1);
  if (d < 1) for (let i = 0; i < 2048; i++) c[i] = d * c[i] + (1 - d) * (k / Math.tanh(k)) * softTop(i / 1023.5 - 1);
  M.drv[p].curve = clean ? null : c;
  M.drvOut[p].gain.value = clean ? 2.6 : 2 / (1 + g * 0.4);
  if (p === 'bass') nightBus();
}
/* ROOM of the drums (2026-12-23: fully open it stood 23 dB under the snare, nobody heard it). Up to where it was made (0.32) it is what it was,
   above that the send climbs evenly in dB: fully open it stands about 7 dB under the snare */
const roomGain = v => (v <= 0.32 ? v * 0.5 : 0.16 * Math.pow(10, ((v - 0.32) / 0.68) * 1.3));
function setSpace() {
  if (!M.plSend) return;
  const t = ctx.currentTime;
  PL.forEach(p => {
    if (!M.plSend[p]) return;
    const v = spaceOf(p) * (p === 'perc' ? kn('perc', 'pspace', 0.5) * 2 : 1); /* v1.136 perc SPACE knob */
    M.plSend[p].gain.setTargetAtTime(v * 0.5, t, 0.05);
    M.ecSend[p].gain.setTargetAtTime(v * (p === 'drums' ? 0.15 : 0.32), t, 0.05);
  });
}

/* RESET AUDIO: close the audio engine and start a fresh one (fixes stutter after the phone hiccups) */
function resetAudio(keep, hush) {
  /* a render (the phone test, an export) has the sound engine in its hands: closing it there broke both. A tap that needs a fresh
     engine ends the phone test instead, and the engine comes back fresh after it anyway */
  if (OFFCTX && ctx === OFFCTX) {
    if (typeof CAL !== 'undefined' && CAL.busy) CAL.quit = true;
    return;
  }
  const was = S.playing;
  if (was) stop();
  try {
    dropMI();
  } catch (e) {
    quiet(e);
  }
  try {
    if (ctx) ctx.close();
  } catch (e) {
    quiet(e);
  }
  ctx = null;
  for (const k in M) delete M[k];
  /* v1.443 the new engine's clock starts at 0: a vocal's end time from the old clock made every vocal wait (minutes) before it could sing again */
  voxAll().forEach(q => {
    q.liveEnd = 0;
    q.liveT = 0;
    q.live = [];
    q.liveG = null;
  });
  if (!keep) {
    for (const k in KITS) delete KITS[k];
    for (const k in PKITS) delete PKITS[k];
    ksCache.clear();
  }
  ensureAudio();
  /* the booth's session mic hangs off the context this reset just replaced: re-attach its
     capture graph to the new one, or a live session records silence while Lola keeps
     asking for a take (the lufsTap lesson, one layer down — see boothMicReattach) */
  if (typeof boothMicReattach === 'function') boothMicReattach();
  if (was && !hush) setTimeout(start, 250);
  if (!hush) toast('Audio reset');
}
/* STOP: fade out, then start the sound engine fresh (sample buffers are kept, so it is quick). Clears any stutter or stuck notes. */
function stopAndReset() {
  S.landEpic = null;
  stop();
  if (!ctx) return;
  try {
    M.master.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
  } catch (e) {
    quiet(e);
  }
  clearTimeout(S.rsT);
  S.rsT = setTimeout(() => {
    if (!S.playing) resetAudio(true, true);
  }, 160);
}
/* coming back to the app: see clockWake in 50-sequencer.js */

/* reverb impulses that behave like hardware: early reflections, a pre-delay, and a tail whose highs die faster than its lows.
   sec length, pre pre-delay, er early-reflection level, hi starting brightness (Hz), lo brightness at the end (Hz) */
/* v1.0 ROOM MODEL: a reverb built like a real room instead of plain noise.
   Early reflections from the walls, floor and ceiling of a box room (image sources up to 2 bounces, each bounce a bit duller),
   heard by two ears 17 cm apart, then a dense tail that builds up over the first ~40 ms and dies faster in the highs than in the lows
   (low, mid and high bands each with their own decay time). Scaled to the same energy as the old reverb so the levels stay put. */
/* v1.207 the three reverbs (drum room, hall, plate) took a few hundred ms to compute every time the engine started (first tap, after a
   recording, after an export). Now each is computed once per sample rate and kept; the first time it is made when the phone is idle
   (the reverb joins a moment later). An export builds it straight away, it needs it from the first note */
const IR_CACHE = {};
function irSet(cv, k, make) {
  if (PERF_OFF && PERF_OFF.noVerb) {
    cv.buffer = null;
    return;
  }
  /* v1.312 LIGHT engine: the reverb works on one channel (half the work), with a mono impulse; an export always gets the full stereo one */
  const mono = ecoFx(),
    key =
      k +
      '|' +
      ctx.sampleRate +
      '|' +
      (LIGHT_DEV && !offFull() ? 1 : 0) +
      (mono ? 'm' : '') +
      (offFull() ? 'x' : ''); /* v1.426 a full export never reuses a live (shorter) impulse */
  if (mono) {
    cv.channelCount = 1;
    cv.channelCountMode = 'explicit';
  }
  const fin = b => {
    if (!mono || b.numberOfChannels === 1) return b;
    const m = ctx.createBuffer(1, b.length, b.sampleRate),
      d = m.getChannelData(0),
      l = b.getChannelData(0),
      r = b.getChannelData(1);
    for (let i = 0; i < d.length; i++) d[i] = (l[i] + r[i]) * 0.5;
    return m;
  };
  if (IR_CACHE[key]) {
    cv.buffer = IR_CACHE[key];
    return;
  }
  const go = () => {
    try {
      if (!IR_CACHE[key]) IR_CACHE[key] = fin(make());
      cv.buffer = IR_CACHE[key];
    } catch (e) {
      quiet(e);
    }
  };
  if (OFFCTX) go();
  else {
    const c0 = ctx;
    idleRun(() => {
      if (ctx === c0) go();
    });
  }
}
function makeRoomIR(rt, dim, pre, hiDamp, refE) {
  const sr = ctx.sampleRate,
    n = Math.floor(
      sr * Math.min(rt * 1.05, 3.2)
    ) /* v1.130: the tail is ~-60 dB by rt; computing 25% past it cost work for nothing */,
    ir = ctx.createBuffer(2, n, sr),
    [X, Y, Z] = dim,
    src = [X * 0.5, Y * 0.68, 1.3],
    p0 = Math.floor(sr * pre);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c),
      ear = [X * 0.5 + (c ? 0.085 : -0.085), Y * 0.3, 1.2],
      rnd = () => ARND() * 2 - 1;
    let first = 1e9;
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        for (let k = -1; k <= 1; k++) {
          const ord = Math.abs(i) + Math.abs(j) + Math.abs(k);
          if (!ord || ord > 2) continue;
          const im = [
              i * X + (i % 2 ? X - src[0] : src[0]),
              j * Y + (j % 2 ? Y - src[1] : src[1]),
              k * Z + (k % 2 ? Z - src[2] : src[2])
            ],
            dist = Math.hypot(im[0] - ear[0], im[1] - ear[1], im[2] - ear[2]),
            at = p0 + Math.floor((dist / 343) * sr);
          if (at >= n) continue;
          first = Math.min(first, at);
          const g = (Math.pow(0.78, ord) / Math.max(1, dist)) * 1.6,
            w = 1 + ord * 2;
          for (let q = 0; q < w && at + q < n; q++) d[at + q] += (((c && ord === 1 ? 0.9 : 1) * g) / w) * (q ? 0.6 : 1);
        }
    const t0 = Math.min(first, p0 + Math.floor(sr * 0.012)),
      RT = [rt * 1.15, rt, rt * hiDamp];
    let lo = 0,
      hp = 0,
      hx = 0;
    for (let i = t0; i < n; i++) {
      const t = (i - t0) / sr,
        x = rnd();
      lo += 0.06 * (x - lo);
      hp = 0.65 * (hp + x - hx);
      hx = x;
      const mid = x - lo - hp * 0.6;
      const v =
        lo * 1.6 * Math.exp((-6.9 * t) / RT[0]) +
        mid * 0.55 * Math.exp((-6.9 * t) / RT[1]) +
        hp * 0.35 * Math.exp((-6.9 * t) / RT[2]);
      d[i] += v * Math.min(1, t / 0.04) * 0.22;
    }
  }
  if (refE) {
    let e = 0;
    for (let c = 0; c < 2; c++) for (const v of ir.getChannelData(c)) e += v * v;
    const g = Math.sqrt(refE / Math.max(e, 1e-12));
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < d.length; i++) d[i] *= g;
    }
  }
  return ir;
}
const irEnergy = ir => {
  let e = 0;
  for (let c = 0; c < ir.numberOfChannels; c++) for (const v of ir.getChannelData(c)) e += v * v;
  return e;
};
function makeIR(sec, pre, er, hi, lo) {
  const sr = ctx.sampleRate,
    n = Math.floor(sr * sec),
    ir = ctx.createBuffer(2, n, sr),
    p0 = Math.floor(sr * pre);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let y = 0;
    for (let i = p0; i < n; i++) {
      const x = (i - p0) / (n - p0),
        fc = hi * Math.pow(lo / hi, x),
        a = 1 - Math.exp((-2 * Math.PI * fc) / sr);
      y += a * (ARND() * 2 - 1 - y);
      d[i] = y * Math.pow(1 - x, 2.2) * Math.exp(-x * 2.5);
    }
    for (let k = 0; k < 9; k++) {
      const at = p0 + Math.floor(sr * (0.002 + ARND() * 0.03));
      if (at < n) d[at] += (ARND() < 0.5 ? -1 : 1) * er * (1 - k / 10);
    }
  }
  return ir;
}
/* everything under 120 Hz in mono (the kick and bass stay centred, like on a record); above it stays stereo */
/* plug TOP LIFT in before it lifts; take it out once it has settled back at 0 dB (a 0 dB shelf changes nothing, so the swap is silent) */
let topLiftN = 0;
function topLiftRoute(tg, tt) {
  if (!M.topLift || !M.air) return;
  const n = ++topLiftN;
  if (tg !== 0) {
    if (M.topLiftIn) return;
    M.topLiftIn = true;
    try {
      M.air.connect(M.topLift);
      M.air.disconnect(M.peakGain);
    } catch (e) {
      quiet(e);
    }
    return;
  }
  if (!M.topLiftIn || OFFCTX) return;
  setTimeout(
    () => {
      if (n !== topLiftN || !M.topLiftIn) return;
      M.topLiftIn = false;
      try {
        M.air.connect(M.peakGain);
        M.air.disconnect(M.topLift);
      } catch (e) {
        quiet(e);
      }
    },
    Math.max(0, tt - ctx.currentTime) * 1000 + 3500
  );
}
/* plug a pair of filters in before they move; take them out once they are back at rest (open, so they change nothing) */
let fiN = 0;
function fxFiltRoute(v, t, tc) {
  if (!M.lp || !M.phSum) return;
  const n = ++fiN;
  if (Math.abs(v) > 1e-3) {
    if (M.fiIn) return;
    M.fiIn = true;
    try {
      M.phSum.connect(M.lp);
      M.phSum.disconnect(M.fxOut);
    } catch (e) {
      quiet(e);
    }
    return;
  }
  if (!M.fiIn || OFFCTX) return;
  setTimeout(
    () => {
      if (n !== fiN || !M.fiIn) return;
      M.fiIn = false;
      try {
        M.phSum.connect(M.fxOut);
        M.phSum.disconnect(M.lp);
      } catch (e) {
        quiet(e);
      }
    },
    (Math.max(0, (t || ctx.currentTime) - ctx.currentTime) + 7 * (tc || 0.05)) * 1000 + 200
  );
}
/* v1.436 THE PLATE on LIGHT (the engine's dd-plate, made in initMI): the convolution reverb is then out of the path, so the browser skips it.
   COMPARE can switch back in this browser (dd_verbab = 0). RICH and export keep the convolution reverb */
const verbNew = () => {
  try {
    return localStorage.getItem('dd_verbab') !== '0';
  } catch (e) {
    return true;
  }
};
function verbPick() {
  if (!M.verbIn || (SHED > 1 && !offFull())) return;
  const want = M.plateR && ecoFx() && verbNew() ? 'plate' : 'conv';
  if (want === M.verbOn) return;
  try {
    if (want === 'plate') {
      M.verbIn.connect(M.plateR);
      M.verbIn.disconnect(M.verb);
    } else {
      M.verbIn.connect(M.verb);
      if (M.plateR) M.verbIn.disconnect(M.plateR);
    }
    M.verbOn = want;
  } catch (e) {
    quiet(e);
  }
}
function monoLows(dest) {
  /* v1.433 the lows in mono, done on the side signal only: below 120 Hz the side (L-R) is filtered out (24 dB/oct, one channel),
     the middle passes untouched. Same result as the old crossover (lows summed to mono, highs left as they were) with two one-channel
     filters instead of four two-channel ones, and no crossover phase shift on the middle */
  const inp = G(1),
    sp = ctx.createChannelSplitter(2),
    mg = ctx.createChannelMerger(2),
    sL = G(0.5),
    sR = G(-0.5),
    side = G(1),
    l1 = BQ('lowpass', 120, 0.707),
    l2 = BQ('lowpass', 120, 0.707),
    neg = G(-1);
  [side, l1, l2, neg].forEach(n => {
    n.channelCount = 1;
    n.channelCountMode = 'explicit';
  });
  inp.connect(sp);
  sp.connect(sL, 0);
  sp.connect(sR, 1);
  sL.connect(side);
  sR.connect(side);
  side.connect(l1).connect(l2);
  sp.connect(mg, 0, 0);
  sp.connect(mg, 1, 1);
  l2.connect(neg).connect(mg, 0, 0);
  l2.connect(mg, 0, 1);
  mg.connect(dest);
  return inp;
}

/* DIRT OVERSAMPLED (2026-12-18): the two drive stages that alias most, the bass bite (a high-passed copy of the bass driven into tanh)
   and the master tape stage, at 2x. Wim rated it "same" by ear, and it cost 5 % of the whole engine on RICH, so since v2.088 only an
   export gets it (nobody waits for that one in real time). ovsSync re-applies it to the live nodes when the engine switches. */
function ovsMode() {
  return offFull() ? '2x' : 'none';
}
function ovsSync() {
  if (!ctx) return;
  const v = ovsMode();
  [M.biteSh, M.tapeSh].forEach(n => {
    if (n && n.oversample !== v) n.oversample = v;
  });
}
/* ---------- the master limiter from Gliss: looks 3 ms ahead and catches true peaks (also the ones between samples) ----------
   The browser compressor before it reacts after a peak has started, so fast hits slipped through. This one sits last,
   just before the speakers and the recorder, with its ceiling at -1 dB. If the browser cannot run it, nothing changes. */
const TPL_CODE = `
class TPL extends AudioWorkletProcessor{
  constructor(){super();this.L=Math.round(sampleRate*.003);this.ceil=.89;this.rel=Math.exp(-1/(sampleRate*.08));
    this.buf=[new Float32Array(this.L+4),new Float32Array(this.L+4)];this.w=0;
    this.dq=new Int32Array(this.L+8);this.dv=new Float32Array(this.L+8);this.h=0;this.t=0;this.n=0;
    this.box=new Float32Array(this.L);this.bs=this.L;this.bi=0;for(let i=0;i<this.L;i++)this.box[i]=1;
    this.env=1;this.p=[[0,0,0],[0,0,0]];this.grMax=0;this.cnt=0}
  tp(a,b,c,d){let m=Math.max(Math.abs(b),Math.abs(c));if(m<this.ceil*.6)return m;for(const t of [.25,.5,.75]){const t2=t*t,t3=t2*t,
    v=b+.5*t*(c-a)+t2*(a-2.5*b+2*c-.5*d)+t3*(1.5*(b-c)+.5*(d-a));const av=Math.abs(v);if(av>m)m=av}return m}
  process(ins,outs){const I=ins[0],O=outs[0];if(!I||!I.length)return true;const N=I[0].length,L=this.L,cl=this.ceil;
    for(let i=0;i<N;i++){let pk=0;for(let c=0;c<2;c++){const x=(I[c]||I[0])[i],p=this.p[c];const v=this.tp(p[0],p[1],p[2],x);if(v>pk)pk=v;p[0]=p[1];p[1]=p[2];p[2]=x}
      const r=pk>cl?cl/pk:1,n=this.n++;while(this.t>this.h&&this.dv[(this.t-1)%this.dv.length]>=r)this.t--;this.dq[this.t%this.dq.length]=n;this.dv[this.t%this.dv.length]=r;this.t++;
      while(this.dq[this.h%this.dq.length]<=n-L-1)this.h++;const g=this.dv[this.h%this.dv.length];
      this.env=g<this.env?g:g+(this.env-g)*this.rel;this.bs+=this.env-this.box[this.bi];this.box[this.bi]=this.env;this.bi=(this.bi+1)%L;const gs=Math.min(this.env,this.bs/L);
      if(1-gs>this.grMax)this.grMax=1-gs;
      for(let c=0;c<O.length;c++){const B=this.buf[c%2],x=(I[c]||I[0])[i];const y=B[this.w];B[this.w]=x;O[c][i]=y*gs}this.w=(this.w+1)%L}
    if((this.cnt+=N)>=sampleRate*.1){this.port.postMessage(this.grMax);this.grMax=0;this.cnt=0}return true}}
registerProcessor('dasco-tpl',TPL);`;
function tplSetup() {
  if (!ctx || !ctx.audioWorklet || M.tplTry === ctx || S.light) return;
  M.tplTry = ctx;
  M.tpl = null;
  const c = ctx,
    urls = [];
  try {
    urls.push('data:application/javascript;base64,' + btoa(TPL_CODE));
  } catch (e) {
    quiet(e);
  }
  try {
    urls.push(URL.createObjectURL(new Blob([TPL_CODE], { type: 'application/javascript' })));
  } catch (e) {
    quiet(e);
  }
  const load = i => (i >= urls.length ? Promise.reject() : c.audioWorklet.addModule(urls[i]).catch(() => load(i + 1)));
  load(0)
    .then(() => {
      if (c !== ctx || !M.out) return;
      const n = new AudioWorkletNode(c, 'dasco-tpl', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        channelCount: 2,
        channelCountMode: 'explicit'
      });
      M.tplGR = 0;
      n.port.onmessage = e => {
        M.tplGR = Math.max(M.tplGR * 0.7, e.data);
      };
      /* v1.433 ONE LIMITER: this one takes the browser compressor's place completely. The tape hiss went into that compressor and kept it
         running for nothing; and the FADE-OUT sat after it, so with this limiter in place the fade was skipped: limiter -> fade -> out now */
      try {
        M.comp.disconnect();
      } catch (e) {
        quiet(e);
      }
      try {
        M.peakGain.disconnect(M.comp);
      } catch (e) {
        quiet(e);
      }
      try {
        M.hiss.disconnect(M.comp);
        M.hiss.connect(n);
      } catch (e) {
        quiet(e);
      }
      M.peakGain.connect(n);
      n.connect(M.fade);
      M.tpl = n;
    })
    .catch(() => {});
}

/* v0.227 MOVEMENT in time with the song: the Rhodes autopan moves in quarter notes (left-right over 2 beats), the slow filter drifts on guitar, keys, hook and strings take 4, 8, 8 and 16 bars */
function syncMotion() {
  if (!ctx) return;
  const bps = S.bpm / 60,
    t = ctx.currentTime;
  if (M.gPhL) M.gPhL.frequency.setTargetAtTime(bps / 8, t, 0.1);
  /* v0.242: the guitar phaser sweeps once every 2 bars, in time */ if (M.rhodesLfo)
    M.rhodesLfo.frequency.setTargetAtTime(bps / 2, t, 0.1);
  const bars = { chank: 4, keys: 8, lead: 8, hstr: 16 };
  if (M.drift) for (const p in M.drift) M.drift[p].f = bps / (4 * (bars[p] || 8));
}

/* v1.105 HOOK LIFT: the hook's level is measured against the chords on every step; once a bar the hook is lifted (up to +6 dB, never cut) until it is at least as loud */
const HR = { l: 0, k: 0, nl: 0, nk: 0, g: 1, buf: null };
function hookMeter() {
  if (!M.leadPre || !M.post || !M.post.keys) return;
  if (!M.anLead) {
    M.anLead = ctx.createAnalyser();
    M.anKeys = ctx.createAnalyser();
    M.anLead.fftSize = M.anKeys.fftSize = 512;
    /* v1.106 measured above ~700 Hz, where the ear hears the hook: a lift no longer pushes the low mids */
    const h1 = BQ('highpass', 700, 0.7),
      h2 = BQ('highpass', 700, 0.7);
    M.leadPre.connect(h1).connect(M.anLead);
    M.post.keys.connect(h2).connect(M.anKeys);
    HR.buf = new Float32Array(512);
    HR.g = 1;
  }
  const ms = an => {
    an.getFloatTimeDomainData(HR.buf);
    let q = 0;
    for (let i = 0; i < 512; i++) q += HR.buf[i] * HR.buf[i];
    return q / 512;
  };
  const l = ms(M.anLead),
    k = ms(M.anKeys);
  if (l > 1e-7) ((HR.l += l), HR.nl++);
  if (k > 1e-7) ((HR.k += k), HR.nk++);
}
function hookRide(t) {
  if (!M.hookLift) return;
  if (HR.nl >= 4 && HR.nk >= 4) {
    const want = Math.min(2, Math.max(1, Math.sqrt(HR.k / HR.nk / (HR.l / HR.nl))));
    HR.g = HR.g * 0.5 + want * 0.5;
    M.hookLift.gain.setTargetAtTime(HR.g, t, 0.3);
  }
  HR.l = HR.k = HR.nl = HR.nk = 0;
}
/* v1.105 TOP LIFT: dB of extra top per pack, and +2 dB top and +0.6 dB level in the PEAK blocks */
/* v1.113 BARBER POLE: a frequency shifter in the style of Mutable Instruments Warps. The sound is split into two copies 90 degrees apart
   (two chains of allpass filters, Olli Niemitalo's coefficients), each multiplied by a slow sine and cosine, so every frequency moves
   up by the same few tenths of a hertz. Mixed back with the dry sound that gives notches that sweep one way forever, the endless phaser;
   a short feedback loop makes it ring. Left shifts down and right shifts up, so it also spreads wide.
   Built from plain Web Audio nodes, so the fast export renders it too. Chords, hook and guitar each have a send; packs and blocks set them (bpSet). */
const BP_A = [0.6923878, 0.9360654322959, 0.988229522686, 0.9987488452737],
  BP_B = [0.4021921162426, 0.856171088242, 0.9722909545651, 0.9952884791278],
  BP_PARTS = ['keys', 'lead', 'chank'];
function bpBuild() {
  M.bpSend = {};
  M.bpIn = G(1);
  const chain = (co, n) => {
    co.forEach(a => {
      const a2 = a * a;
      n = n.connect(ctx.createIIRFilter([a2, 0, -1], [1, 0, -a2]));
    });
    return n;
  };
  const dl = ctx.createDelay(0.01);
  dl.delayTime.value = 1 / ctx.sampleRate;
  const I = chain(BP_A, M.bpIn).connect(dl) /* the one-sample delay sits on this chain */,
    Q = chain(BP_B, M.bpIn),
    mk = cos => {
      const o = ctx.createOscillator();
      if (cos) o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0, 1]), new Float32Array([0, 0])));
      o.frequency.value = 0.2;
      o.start(0);
      return o;
    };
  M.bpCos = mk(true);
  M.bpSin = mk(false);
  const ic = G(0),
    qs = G(0),
    neg = G(-1),
    L = G(1),
    R = G(1),
    mg = ctx.createChannelMerger(2);
  M.bpCos.connect(ic.gain);
  M.bpSin.connect(qs.gain);
  I.connect(ic);
  Q.connect(qs);
  ic.connect(L);
  ic.connect(R);
  qs.connect(neg).connect(L); /* left: down */
  qs.connect(R); /* right: up */
  L.connect(mg, 0, 0);
  R.connect(mg, 0, 1);
  M.bpOut = G(1);
  mg.connect(M.bpOut);
  /* the ring: a little of the shifted sound goes round again (mono, so the loop stays stable) */
  M.bpFb = G(0.3);
  const fd = ctx.createDelay(0.05);
  fd.delayTime.value = 0.006;
  ic.connect(fd).connect(M.bpFb).connect(M.bpIn);
  M.bpOn = false; /* v1.130: connected only while a pack sends something into it (bpSet), so it costs nothing elsewhere */
  BP_PARTS.forEach(p => {
    if (!M.post[p]) return;
    M.bpSend[p] = G(0);
    M.post[p].connect(M.bpSend[p]).connect(M.bpIn);
  });
}
/* which packs use it, on which parts and how much (0..1); the block scales it: full in the break, half in intro and outro, a touch elsewhere */
const PACK_BP = packTab('bp');
function bpSet(t) {
  if (!M.bpSend) return;
  const tt = t || ctx.currentTime,
    pk = PACK_BP[S.pack] || {},
    id = S.mode === 'track' ? (BLOCKS[S.blk] || {}).id : null,
    f = !id
      ? 0.4
      : id === 'break'
        ? 1
        : id === 'intro' || id === 'outro'
          ? 0.6
          : id === 'peak'
            ? 0 /* v1.473 Wim: off in the PEAK (it was 0.15, barely heard, about 5% of the work on RICH); unplugged after 3 s */
            : 0.3;
  BP_PARTS.forEach(p => M.bpSend[p] && M.bpSend[p].gain.setTargetAtTime((pk[p] || 0) * f, tt, 0.5));
  const want = BP_PARTS.some(p => (pk[p] || 0) * f > 0);
  if (want && !M.bpOn) {
    M.bpOut.connect(M.pump);
    M.bpOn = true;
    clearTimeout(M.bpOffT);
  } else if (!want && M.bpOn) {
    clearTimeout(M.bpOffT);
    M.bpOffT = setTimeout(() => {
      try {
        if (M.bpOn) M.bpOut.disconnect();
      } catch (e) {
        quiet(e);
      }
      M.bpOn = false;
    }, 3000);
  }
  /* in the break it sinks slowly; elsewhere it climbs */
  const hz = id === 'break' ? -0.12 : 0.22;
  M.bpCos.frequency.setTargetAtTime(hz, tt, 0.3);
  M.bpSin.frequency.setTargetAtTime(hz, tt, 0.3);
}
/* v1.115 HOOK OPENS: in a song the hook's filter follows the section. It opens bar by bar through the hook block, sits dark in the break,
   wide open in the peak and closes in the outro (the Daft Punk move). [start, end] over the block's 8 bars; the groove screen stays at 1. */
const HOOK_OPEN = {
  intro: [0.6, 0.75],
  ride: [0.8, 0.85],
  grvA: [0.8, 0.85],
  grvB: [0.75, 1],
  gtrIn: [0.8, 0.9],
  hook: [0.7, 1.05],
  break: [0.62, 0.7],
  peak: [1.15, 1.15],
  outro: [1, 0.6]
};
function hookOpen(t) {
  let v = 1;
  if (S.mode === 'track') {
    const r = HOOK_OPEN[(BLOCKS[S.blk] || {}).id];
    if (r) v = r[0] + (r[1] - r[0]) * Math.min(1, Math.max(0, (S.pbar || 0) / 7));
  }
  v = Math.round(v * 1000) / 1000;
  S.hkOpen = v;
  hkCutPost(t); /* FILTER MOVES THE LADDER: the section's opening times the FILTER knob's */
}
const PACK_TOP = packTab('top');
/* v1.508 per-pack sub trim on the master mSub shelf, from the 10 WAV grooves: rink had 1% sub (its 808 kick
   tunes higher), sunset/garage ~50%. The kick is tuned to root/fifth, so this trims distribution, not pitch. */
const PACK_SUB = {
  rink: 2.5,
  paris: 0,
  modern: -0.5,
  philly: -1,
  munich: -1.5,
  italo: -2.5,
  cosmic: -2.5,
  garage: -3,
  jack: -1.5,
  sunset: -2.5,
  plateau: -0.5,
  lateroom: -0.5,
  blackout: -0.5,
  afterhours: -0.5,
  firstlight: -0.5,
  loft: -1
}; /* v1.538 sub trim from WAV render: garage 54% sub, italo/cosmic/sunset 46% */
function topLiftSet(t) {
  if (!M.topLift) return;
  const peak = S.mode === 'track' && S.blk === 6,
    tt = t || ctx.currentTime;
  const vi =
    typeof pkKn === 'function'
      ? pkKn('vibe') - 2
      : 0; /* v1.124 VIBE: -2 SOFT .. +2 WILD: darker and drier, or brighter and bigger */
  const tg =
    1 +
    (PACK_TOP[S.pack] || 0) +
    (peak ? 2 : 0) +
    vi * 1.2 +
    mixc('top'); /* v1.508 +1 dB base top lift (presence/air measured low) */
  M.topLift.gain.setTargetAtTime(tg, tt, 0.4);
  if (M.mSub) M.mSub.gain.setTargetAtTime(-0.5 + (PACK_SUB[S.pack] || 0) + mixc('sub'), tt, 0.4);
  topLiftRoute(tg, tt);
  if (M.plateOut) M.plateOut.gain.setTargetAtTime(0.45 * (1 + 0.22 * vi), tt, 0.4);
  if (M.echoOut) M.echoOut.gain.setTargetAtTime(0.8 * (1 + 0.18 * vi), tt, 0.4);
  try {
    bpSet(tt);
  } catch (e) {
    quiet(e);
  }
  M.peakGain.gain.setTargetAtTime(peak ? 1.07 : 1, tt, 0.4);
  /* v1.435 A SPACE PER SECTION (song mode, pack moves on): the verses a little drier and narrower, the BREAK wetter, the PEAK wide.
     The song opens and closes without a note changing. [hall return, stereo width] */
  const SP = S.mode === 'track' && S.packMoves !== false ? SEC_SPACE[S.blk] || [1, 1] : [1, 1];
  if (M.verbRet) M.verbRet.gain.setTargetAtTime(SP[0], tt, 0.8);
  /* v1.747 the drums follow the bar's variation level too (lvlVel, 50c-synergy.js) */
  if (M.dyn)
    M.dyn.gain.setTargetAtTime(
      S.mode === 'track' ? (DRUM_DYN[S.blk] || 1) * (typeof lvlVel === 'function' ? lvlVel() : 1) : 1,
      tt,
      0.5
    );
  /* v1.452 the band's level follows the energy curve (synBar, 50c-synergy.js) */
  if (M.sideG) M.sideG.gain.setTargetAtTime(0.56 * SP[1], tt, 0.8); /* v1.508 a touch wider */
}
const DRUM_DYN = { 0: 0.94, 1: 0.94, 2: 0.93, 3: 0.95, 4: 1, 5: 0.9, 6: 1.06, 7: 0.95, 8: 0.94 };
const SEC_SPACE = { 2: [0.85, 0.9], 3: [0.85, 0.9], 5: [1.35, 1.1], 6: [1.1, 1.12] };
