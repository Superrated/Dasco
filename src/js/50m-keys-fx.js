/* CHORDS BATCH 2 stage D (Wim 2026-12-20, docs/handoffs/chords-batch2.md): THE KEYS' PLAYING FEEL AND EFFECTS.
   Wim rated the chords layer 6/10 and asked what makes chord parts on records sound great. Six pieces, each behind its own
   flag (true / OFF = as before), all reset by tnResetAB(), each with a blind TODAY item (kind 'keysfx', x.fx names it):

   - AMP (KAMP_OFF): the Suitcase Rhodes amp in one knob. A soft tube-style drive on the keys channel (one waveshaper) and a
     tempo-synced stereo tremolo (the channel's own panner swung by one LFO, 8ths, quarters above 140 BPM, restarted on the bar
     so it breathes with the groove). It takes the TREMOLO knob's place on the chords' SOUND page (the MOVE knobs), shown for the
     electric pianos and the two pianos (no-scroll rule: the MIX page is full). Defaults per sound: Rhodes / Wurli / EPs on,
     the pianos a little drive and no trem, organs keep their rotating speaker, pads and the rest off. The Rhodes' own fixed
     3.2 Hz autopan steps aside while AMP plays (AMP's trem takes its place at the groove's speed).
   - ECHO (KECHO_OFF): a dotted-8th echo on the keys, low-passed and high-passed, low level, so stabs trail into the gaps. On
     the chords' MIX page between PUMP and SPACE. HOUSE grooves and the two pianos default higher, everything else low.
   - HOUSE PIANO COMPRESSION (KCOMP_OFF): HOUSE PIANO and M1 PIANO through a fast, pumpy compressor with a bright shelf after it,
     on top of PUMP. Per sound, no knob. Unplugged for every other sound (fxGate).
   - PHASER IN TEMPO (KPHASE_OLD): found while building: the per-sound keys phaser (M.keysPh, 40-audio.js) only sits on the
     page voices' ensemble path; the worklet keys (PHASER E.PIANO, DX, POLY ...), the Rhodes bus and the string machine never pass
     it, so on the RICH engine it was silent (PHASER E.PIANO had no phaser). New: one phaser in the keys channel itself, the same
     per-sound depths, sweeping once every 2 bars, restarted on the bar; the MOVE page's PHASER knob sweeps once a bar.
   - RHODES BARK (KBARK_OLD): a harder hit opens the tine's FM more steeply (soft hits rounder, hard hits barkier) and lights the
     bell ping; the AMP drive downstream then grits the loud ones more by itself.
   - PIANO PEDAL (KPEDAL_OFF): on HOUSE PIANO / M1 PIANO a held (non-stab) chord rings until the chord changes (the next
     split or bar line) instead of stopping at its gate: chords ring into each other like a sustain pedal, lifted on the
     change. Stabs stay short. No extra voices beyond the overlap (the pianos play pre-rendered notes).

   Processing power (Wim: "beware"): nothing is built on the LIGHT engine except the drive (no oversampling there); the
   compressor and the echo are unplugged while at zero; the phaser's filters are k-rate. Measured on the RICH line, see the
   lane file. */
let KAMP_OFF = false,
  KECHO_OFF = false,
  KCOMP_OFF = false,
  KPHASE_OLD = false,
  KBARK_OLD = false,
  KPEDAL_OFF = false,
  KSPACE_OFF = false;
/* KEYS SPACE (Wim 2026-12-20, "How about reverb?" -> "1 and 2"): no second reverb (the shared one is among the engine's heaviest
   nodes). (1) The keys' SPACE default follows the sound: stab instruments drier and in front, pads and string machines wetter,
   electric pianos in between (a SPACE you set yourself still wins). (2) The keys' reverb send waits a 32nd (35-60 ms) before
   the reverb: the attack stays dry and in front, the tail blooms behind it. KSPACE_OFF = one 0.4 for every sound, no wait. */
const KSPACE_DEF = {
  piano: 0.25,
  m1piano: 0.25,
  clav: 0.2,
  fmclav: 0.2,
  brass: 0.3,
  vasyncs: 0.25,
  squelch: 0.2,
  vapoly: 0.35,
  rhodes: 0.4,
  wurli: 0.35,
  dxep: 0.4,
  fmep: 0.4,
  vibes: 0.45,
  organ: 0.35,
  meanorgan: 0.3,
  bitstr: 0.5,
  pad: 0.55,
  choir: 0.6,
  strings: 0.55
};
const kspaceDef = () => KSPACE_DEF[keysKind()] ?? 0.4;
const kspacePre = () => (KSPACE_OFF ? 0 : clamp(sd() / 2, 0.035, 0.06));
function kspacePreNode() {
  const d = ctx.createDelay(0.2);
  d.delayTime.value = kspacePre();
  (M.kfx || (M.kfx = {})).spPre = d;
  return d;
}
const KFX_EP = new Set(['rhodes', 'wurli', 'dxep', 'fmep']),
  KFX_PIANO = new Set(['piano', 'm1piano']);
/* AMP default per sound: [knob default, how much of the knob is trem (0..1), how much is drive (0..1)] */
const KAMP_DEF = {
  rhodes: [0.5, 1, 0.7],
  wurli: [0.4, 0.45, 0.8] /* it has its own valve tremolo (tremBus): AMP adds less swing */,
  dxep: [0.4, 1, 0.6],
  fmep: [0.4, 1, 0.6],
  piano: [0.3, 0, 0.6],
  m1piano: [0.25, 0, 0.6],
  fmclav: [0, 0, 0.8],
  clav: [0, 0, 0.8]
};
/* the per-sound phaser depth (the table M.keysPh always had, 45-sounds.js) */
const KPH_DEF = { strings: 0.75, pad: 0.4, rhodes: 0.3, wurli: 0.25, fmep: 1, fmclav: 0.2 };
const kampDef = () => (KAMP_DEF[keysKind()] || [0, 0, 0])[0];
/* AMP shows a knob where it does something by ear: the electric pianos and the pianos */
const kampKnob = () => !KAMP_OFF && (KFX_EP.has(keysKind()) || KFX_PIANO.has(keysKind()));
function kampAmt() {
  if (KAMP_OFF) return 0;
  return clamp(kn('keys', 'kamp', kampDef()), 0, 1);
}
function kechoDef() {
  return S.world === 'french' || KFX_PIANO.has(keysKind()) ? 0.35 : 0.12;
}
function kechoAmt() {
  if (KECHO_OFF) return 0;
  return clamp(kn('keys', 'kecho', kechoDef()), 0, 1);
}
/* ---------- the nodes, built once with the engine (40-audio.js calls these in the keys channel strip) ---------- */
/* AMP drive: after the band dynamics, before GRIT. null curve = a straight wire */
function kfxDrive(n) {
  const sh = ctx.createWaveShaper(),
    pre = G(1),
    post = G(1);
  sh.oversample =
    'none'; /* a gentle curve (k <= 2.1 at the defaults): 2x measured ~3 % of the RICH render, inaudible here */
  M.kfx = { sh, pre, post };
  return n.connect(pre).connect(sh).connect(post);
}
/* the house piano compressor: input gated (unplugged for every other sound), a dry path that closes while it plays */
function kfxComp(n) {
  const K = M.kfx || (M.kfx = {}),
    out = G(1);
  K.cDry = G(1);
  n.connect(K.cDry).connect(out);
  if (ecoFx()) return out;
  const c = ctx.createDynamicsCompressor();
  c.threshold.value = -28;
  c.ratio.value = 5;
  c.knee.value = 3;
  c.attack.value = 0.004;
  c.release.value = 0.12;
  const br = BQ('highshelf', 4800, 0.7);
  br.gain.value = 2.5;
  K.cWet = G(0);
  c.connect(br).connect(K.cWet).connect(out);
  fxGate('kcomp', n, c);
  return out;
}
/* the phaser in the channel: four k-rate allpasses, one LFO (restarted on the bar by kfxBar) */
function kfxPhase(n) {
  const K = M.kfx || (M.kfx = {});
  if (ecoFx()) return n;
  const out = G(1),
    dep = G(700),
    wet = G(0);
  n.connect(out);
  K.phAp = [];
  let pr = null;
  for (let i = 0; i < 4; i++) {
    const a = BQ('allpass', 800, 0.6);
    kRate(a.frequency);
    dep.connect(a.frequency);
    if (pr) pr.connect(a);
    K.phAp.push(a);
    pr = a;
  }
  pr.connect(wet).connect(out);
  K.phDep = dep;
  K.phWet = wet;
  /* the input is gated: with no phaser on this sound the four filters get nothing and are not computed */
  fxGate('kphase', n, K.phAp[0]);
  return out;
}
/* the echo: a send from the keys' post-fader, dotted 8th, darkened, fed back a little, a touch left of the keys */
function kfxEcho(n, dest) {
  const K = M.kfx || (M.kfx = {});
  if (ecoFx()) return;
  const send = G(0),
    dl = ctx.createDelay(1.5),
    hp = BQ('highpass', 450, 0.6),
    lp = BQ('lowpass', 2600, 0.6),
    fb = G(0.3),
    out = G(1);
  dl.delayTime.value = 0.28;
  dl.connect(hp).connect(lp).connect(fb).connect(dl);
  let tail = lp.connect(out);
  if (ctx.createStereoPanner) {
    const pn = ctx.createStereoPanner();
    pn.pan.value = -0.2;
    tail = out.connect(pn);
  }
  tail.connect(dest);
  K.ecSend = send;
  K.ecDl = dl;
  fxGate('kecho', send, dl);
  n.connect(send);
}
/* the channel's panner (PAN 0.25) gets the AMP tremolo's LFO on its pan */
function kfxPan(pn) {
  const K = M.kfx || (M.kfx = {});
  K.pan = pn;
  K.trDep = G(0);
  K.trDep.connect(kRate(pn.pan));
}
/* ---------- the settings: per sound, per knob, per flag (applySounds and the knobs call this) ---------- */
function kfxCurve(a) {
  if (a < 0.02) return null;
  const k = 1 + 3 * a,
    c = new Float32Array(2048);
  for (let i = 0; i < 2048; i++) {
    const x = i / 1023.5 - 1,
      y = x + 0.12 * a * x * x; /* a little lopsided, like a valve: warm even harmonics */
    c[i] = Math.tanh(k * y) / Math.tanh(k);
  }
  return c;
}
function kfxApply(t) {
  if (!ctx || !M.kfx) return;
  const K = M.kfx,
    kk = keysKind(),
    tt = t || ctx.currentTime;
  /* AMP: drive and trem */
  {
    const a = kampAmt(),
      d = KAMP_DEF[kk] || [0, 0, 0],
      dr = a * d[2],
      tr = a * d[1];
    if (K.sh) {
      if (K.drAt !== Math.round(dr * 100) + 1000 * Math.round(tr * 100)) {
        K.drAt = Math.round(dr * 100) + 1000 * Math.round(tr * 100);
        K.sh.curve = kfxCurve(dr);
        /* level kept (a blind A/B must not hear "louder"): the curve lifts quiet signals by up to k / tanh(k); the make-up
           takes back (tanh(k) / k) ^ e, e fitted on keys-solo renders (Rhodes f97 and Wurli f80 at their default were
           +2.3 dB, the pianos f74 / f70 +0.5 dB with half of it taken back; this lands both within the renders' 0.3 dB) */
        const k = 1 + 3 * dr,
          pre = 1 + 0.4 * dr;
        /* ... and a trim measured on the same renders: the drive's remainder (2.6 dB per unit) and the tremolo's (0.9 dB per
           unit: the panner sums the keys' correlated left and right as it swings, so a swinging chord reads louder) */
        const trim = Math.pow(10, -(2.6 * dr + 0.9 * tr) / 20);
        K.post.gain.setTargetAtTime(
          (dr < 0.02 ? 1 : Math.pow(Math.tanh(k) / k, 0.3 + 1.1 * dr) / pre) * trim,
          tt,
          0.03
        );
        K.pre.gain.setTargetAtTime(pre, tt, 0.03);
      }
    }
    if (K.trDep) K.trDep.gain.setTargetAtTime(Math.min(0.75, tr * 0.6), tt, 0.05);
    /* the Rhodes' own fixed 3.2 Hz autopan steps aside while AMP swings (AMP's trem replaces it, in tempo) */
    kfxRhodesPan(tt, !KAMP_OFF && kk === 'rhodes');
  }
  /* house piano compression */
  if (K.cWet) {
    const on = !KCOMP_OFF && KFX_PIANO.has(kk) ? 1 : 0;
    fxGateSet('kcomp', on, tt, 0.03);
    K.cWet.gain.setTargetAtTime(on * 1.39, tt, 0.03); /* +2.9 dB make-up: level-matched on keys-solo renders (f74) */
    K.cDry.gain.setTargetAtTime(1 - on, tt, 0.03);
  } else if (K.cDry) K.cDry.gain.setTargetAtTime(1, tt, 0.03);
  /* phaser: the channel's in tempo, the old one on the ensemble path stays as it was when KPHASE_OLD */
  {
    const v = KPHASE_OLD ? 0 : KPH_DEF[kk] || 0;
    if (K.phWet) {
      fxGateSet('kphase', v, tt, 0.05);
      K.phWet.gain.setTargetAtTime(v, tt, 0.05);
    }
    if (M.keysPh && !KPHASE_OLD) {
      fxGateSet('keysPh', 0, tt, 0.05);
      M.keysPh.gain.setTargetAtTime(0, tt, 0.05);
    }
  }
  /* echo */
  if (K.ecSend) {
    const v = kechoAmt() * 0.6; /* at the HOUSE default 0.35: a send about 13.5 dB down */
    fxGateSet('kecho', v, tt, 0.05);
    K.ecSend.gain.setTargetAtTime(v, tt, 0.05);
  }
  kfxTimes(tt);
  setSpace(); /* KEYS SPACE: the keys' send follows the sound's default */
}
/* the Rhodes autopan's depth: its own LFO keeps running, its depth node goes to 0 while AMP plays a Rhodes */
function kfxRhodesPan(t, quiet0) {
  if (!M.rhodesLfo || !M.rhodesLfoDep) return;
  M.rhodesLfoDep.gain.setTargetAtTime(quiet0 ? 0 : 0.35, t, 0.05);
}
/* tempo: the echo's time follows the BPM (set when it changes) */
function kfxTimes(t) {
  const K = M.kfx;
  if (K && K.spPre && Math.abs(K.spPre.delayTime.value - kspacePre()) > 1e-4)
    K.spPre.delayTime.setTargetAtTime(kspacePre(), t, 0.02);
  if (!K || !K.ecDl) return;
  const v = Math.min(1.4, 3 * sd()); /* a dotted 8th */
  if (Math.abs(K.ecDl.delayTime.value - v) > 1e-4) K.ecDl.delayTime.setTargetAtTime(v, t, 0.02);
}
/* ---------- the LFOs in tempo, phase-locked to the bar (barStart calls this every bar) ---------- */
function kfxLfo(name, hz, t, targets) {
  const K = M.kfx,
    L = (K.lfo = K.lfo || {}),
    o = L[name],
    bar = 16 * sd();
  /* a running LFO stays if it has the right speed and this bar starts where its cycle says */
  if (o && Math.abs(o.hz - hz) < 1e-6 && o.next != null && Math.abs(o.next - t) < 0.003) {
    o.next = t + bar;
    return;
  }
  if (o) {
    try {
      o.n.stop(t);
    } catch (e) {
      quiet(e);
    }
  }
  const n = osc('sine', hz, t);
  targets.forEach(g => n.connect(g));
  n.start(t);
  L[name] = { n, hz, next: t + bar };
}
function kfxBar(t) {
  if (!ctx || !M.kfx) return;
  const K = M.kfx,
    bar = 16 * sd();
  try {
    if (K.trDep && !KAMP_OFF) kfxLfo('trem', 1 / (S.bpm > 140 ? 4 * sd() : 2 * sd()), t, [K.trDep]);
    if (K.phDep && !KPHASE_OLD) kfxLfo('phase', 1 / (2 * bar), t, [K.phDep]);
    /* the MOVE page's PHASER knob (keysMove): once a bar */
    if (M.kmv && M.kmv.lfo && !KPHASE_OLD) {
      const hz = 1 / bar;
      if (Math.abs(M.kmv.lfoHz - hz) > 1e-6 || M.kmv.lfoNext == null || Math.abs(M.kmv.lfoNext - t) > 0.003) {
        try {
          M.kmv.lfo.stop(t);
        } catch (e) {
          quiet(e);
        }
        const n = osc('sine', hz, t);
        n.connect(M.kmv.dep);
        n.start(t);
        M.kmv.lfo = n;
        M.kmv.lfoHz = hz;
      }
      M.kmv.lfoNext = t + bar;
    }
    kfxTimes(t);
  } catch (e) {
    quiet(e);
  }
}
/* ---------- the notes: Rhodes bark, piano pedal ---------- */
/* the Rhodes tine's FM index and bell ping for a velocity (rhodesChord, 42-voices.js) */
function rhodesBark(vel) {
  const b = clamp((vel || 0.07) / 0.07, 0.5, 1.5);
  if (KBARK_OLD) return { idx: 1.4 + 1.3 * b, ping: 0.05 * b };
  const v = clamp((vel || 0.07) / 0.07, 0.4, 1.7);
  return { idx: 0.9 + 2.3 * Math.pow(v, 1.6), ping: 0.05 * v * v };
}
/* the piano's held chords ring to the chord change (PLAY.keys, 50-sequencer.js) */
function pedalLen(x, e, len) {
  if (KPEDAL_OFF || !e || e.stab || !KFX_PIANO.has(keysKind())) return len;
  const end = !VB && S.chordRate !== 2 && splitBar(x.bar % 4) && x.bs < 8 ? 8 : 16;
  return Math.max(len, (end - x.bs) * x.d * 0.97);
}
/* TODAY (kind 'keysfx'): one piece on or off, live */
function keysFxSet(fx, on) {
  const off = !on;
  if (fx === 'amp') KAMP_OFF = off;
  if (fx === 'echo') KECHO_OFF = off;
  if (fx === 'comp') KCOMP_OFF = off;
  if (fx === 'phase') KPHASE_OLD = off;
  if (fx === 'bark') KBARK_OLD = off;
  if (fx === 'pedal') KPEDAL_OFF = off;
  if (fx === 'space') KSPACE_OFF = off;
  if (fx === 'roll') KROLL_OFF = off;
  if (fx === 'vel') KVEL_OFF = off;
  if (fx === 'wide') KWIDE_OFF = off;
  if (fx === 'rel') KREL_OFF = off;
  if (ctx) {
    try {
      applySounds();
      keysMove();
    } catch (e) {
      quiet(e);
    }
    if (M.kfx && M.kfx.lfo) {
      /* a switched trem / phaser restarts on the next bar */
      for (const k in M.kfx.lfo) M.kfx.lfo[k].next = null;
    }
  }
}
/* ---------- PLAYED, NOT SEQUENCED (Wim 2026-12-20, "Other things we are missing? Suggest 5" -> "1.2.3. 4.") ----------
   - ROLLED CHORDS (KROLL_OFF): a chord's notes start low to high, a few ms apart on a stab, wider on a soft or held chord
     (capped at 40 ms for the whole chord). Fixed numbers, no dice: the groove's other decisions draw the same random as before.
   - VELOCITY LAYERS (KVEL_OFF): HOUSE PIANO and M1 PIANO play pre-rendered notes that ignored velocity for tone (a soft hit was
     a quieter hard hit). Now three layers per note: soft (upper partials down, shorter), as made, hard (upper partials up,
     ringing longer), picked by the hit's velocity. Memory: up to 3 cached notes where there was 1 (the cache cap stays 64 MB).
   - STEREO BY REGISTER (KWIDE_OFF): HOUSE PIANO, M1 PIANO and RHODES spread like a miked keyboard, low notes left, high right
     (one small panner per note). The worklet and ensemble-path sounds have no per-note output, so they stay as they were.
   - RELEASE NOISES (KREL_OFF): where a chord lets go, the piano's damper thud, the Rhodes / Wurli / DX key-off knock, the
     clav's string mute: one short filtered noise per chord, quiet, scaled with velocity. */
let KROLL_OFF = false,
  KVEL_OFF = false,
  KWIDE_OFF = false,
  KREL_OFF = false,
  KSPLIT =
    null; /* while one chord is played note by note: { top, first } (the voices keep one hammer / octave per chord) */
const KROLL_SET = new Set(['piano', 'm1piano', 'rhodes', 'wurli', 'dxep', 'fmep', 'clav', 'fmclav', 'vibes']),
  KWIDE_SET = new Set(['piano', 'm1piano', 'rhodes']) /* the voices that honour M._dest per note */,
  KREL_DEF = {
    piano: [300, 1.1, 0.012, 0.06],
    m1piano: [300, 1.1, 0.012, 0.06],
    rhodes: [1200, 2, 0.008, 0.025],
    wurli: [1400, 2, 0.007, 0.022],
    dxep: [1500, 2, 0.006, 0.02],
    clav: [2500, 1.5, 0.01, 0.02]
  }; /* [band Hz, Q, level at vel 0.07, decay s] */
/* the velocity layer of a pre-rendered piano note: -1 soft, 0 as made, 1 hard */
function kvLayer(vel) {
  if (KVEL_OFF) return 0;
  const v = (vel || 0.07) / 0.07;
  return v < 0.85 ? -1 : v > 1.15 ? 1 : 0;
}
/* partial n of N in a layer: amplitude and decay multipliers (the fundamental is untouched, the top partial moves most) */
function kvPartial(ly, n, N) {
  if (!ly) return { a: 1, d: 1 };
  const x = (n - 1) / (N - 1);
  return ly > 0 ? { a: 1 + 0.6 * x, d: 1 + 0.35 * x } : { a: 1 - 0.45 * x, d: 1 - 0.3 * x };
}
/* one keys chord, played: rolled, spread by register, released. fn(t, notes, len, vel) is the sound's own chord voice */
function kPlay(fn, E, t, notes, len, vel, stab) {
  const roll = !KROLL_OFF && KROLL_SET.has(E) && notes.length > 1,
    wide = !KWIDE_OFF && KWIDE_SET.has(E) && !!ctx.createStereoPanner;
  if (!roll && !wide) fn(t, notes, len, vel);
  else {
    const ns = notes.slice().sort((a, b) => a - b),
      v = clamp((vel || 0.07) / 0.07, 0.5, 1.5),
      dt = roll ? Math.min((stab ? 0.0035 : 0.011) * (1.35 - 0.5 * (v - 0.5)), 0.04 / (ns.length - 1)) : 0,
      keep = M._dest,
      base = keep || (E === 'rhodes' ? M.rhodes : M.keys);
    try {
      ns.forEach((m, i) => {
        KSPLIT = { top: ns[ns.length - 1], first: i === 0 };
        if (wide) M._dest = kwideBus(base, clamp((m - 62) / 18, -1, 1) * 0.45);
        fn(t + i * dt, [m], len, vel);
        M._dest = keep;
      });
    } finally {
      M._dest = keep;
      KSPLIT = null;
    }
  }
  kRelease(E, t + len, vel);
}
/* STEREO BY REGISTER: seven shared panners per destination (-0.45 .. 0.45), not one per note: a panner per ringing Rhodes note
   measured about 4 % of the whole RICH render; seven standing ones cost next to nothing */
function kwideBus(base, pan) {
  const K = M.kfx || (M.kfx = {}),
    W = (K.wide = K.wide || new Map()),
    i = Math.round(pan / 0.15) + 3;
  let row = W.get(base);
  if (!row) W.set(base, (row = []));
  if (!row[i]) {
    const pn = ctx.createStereoPanner();
    pn.pan.value = (i - 3) * 0.15;
    pn.connect(G(1.11)).connect(base); /* +0.9 dB: a panned stereo note loses about that (keys-solo renders, f100) */
    row[i] = pn;
  }
  return row[i];
}
/* the noise a keyboard makes as the chord lets go */
function kRelease(E, t, vel) {
  const R = KREL_DEF[E];
  if (KREL_OFF || !R || !M.noise) return;
  const lv = R[2] * clamp((vel || 0.07) / 0.07, 0.5, 1.5),
    n = noiseSrc(t, R[3] * 3),
    bp = BQ('bandpass', R[0], R[1]),
    g = G(0);
  g.gain.setValueAtTime(lv, t);
  g.gain.exponentialRampToValueAtTime(0.0005, t + R[3]);
  n.connect(bp)
    .connect(g)
    .connect(M._dest || M.keys);
}
