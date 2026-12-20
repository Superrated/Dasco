/* PATCH DATA (split from 45-sounds.js in the v1.821 data split): the hook patch
   table (HOOK2), the old-sound map (HOOK_MAP, HOOK_DROPPED), the preset lists
   (SOUNDS), the guitar and string rigs (GTRP, STRP), the level trims (TRIM) and
   the hook synth voices (HOOK_SYN). Pure data — the voice engine that plays it
   stays in 45-sounds.js. The hook patches themselves moved to 44f-entries.js
   (SOUND BANKS stage 1, 2026-12-20): HOOK2 is a view of those entries. */
/* v1.0 HOOK SOUNDS: 12 classics (70s-80s) and 12 modern ones, all on the new two-layer hook engine (mi-worklet.js HookVoice).
   L = the two layers: w wave (saw, sq pulse, tri, sin, fm, sync, noise), o octave shift in semitones, u unison voices, det detune in cents, wid stereo spread, g level, pw/pwm pulse width, fr/fi/fie FM ratio/index/index envelope.
   cut filter Hz at middle C, kt key tracking, res resonance, drv drive, fe/fa/fd/fs filter envelope (octaves, attack, decay, sustain), a d s r amp envelope,
   vel velocity on the filter, vib/vd/vr vibrato, gl glide, drift analog drift, cho chorus, pl plate, lp how far the hook's low-pass opens, fb the old sound used when the engine can't run.
   ev even velocity (house piano), hol the hollow middle of a house piano.
   Research: Minimoog glide leads, Prophet-5 brass (filter envelope snaps open then clamps), OB-X micro detune, Juno-60 chorus (BBD, 0.5 Hz), Kraftwerk's LFO on the filter, hard sync swept by an envelope, layering at a few cents for width. */
/* HOOK2 is built from the sound entries (44f-entries.js, SOUND BANKS stage 1): edit a hook sound there. */

/* old hook sounds -> the nearest new one (old songs and cards keep working) */
const HOOK_MAP = {
  synclead: 'minilead',
  whistle: 'spacelead',
  lfosaw: 'frenchfilter',
  bleep: 'lofisq',
  talk: 'talkbox',
  stab: 'polystab',
  piano: 'housepiano',
  rhodes: 'glasskeys',
  vabrass: 'obbrass',
  vasaw: 'minilead',
  vasync: 'minilead',
  vaoct: 'italosq',
  vamini: 'minilead',
  vaobstab: 'polystab',
  vasquare: 'italosq',
  vawhistle: 'spacelead',
  vapluck: 'junopluck',
  vafat: 'frenchfilter',
  vaspace: 'spacelead',
  fmpiano: 'glasskeys',
  fmbell: 'dxbell',
  fmstab: 'widestab',
  fmhorn: 'p5brass',
  fmclav: 'nupluck',
  fmmarimba: 'pluckbell',
  fmorgan: 'lofisq',
  fmvibes: 'pluckbell',
  wah: 'talkbox',
  fourths: 'polystab',
  voxhum: 'voxsynth',
  harp: 'pluckbell',
  reese: 'sublead',
  ravesaw: 'supersaw',
  fmbrass: 'p5brass',
  filter: 'frenchfilter',
  pwm: 'junopluck',
  fmpluck: 'nupluck',
  chip: 'lofisq',
  sync: 'minilead',
  juno: 'junopluck',
  moog: 'minilead',
  oct: 'italosq',
  section: 'obbrass',
  strings: 'spacelead',
  guitar: 'nupluck',
  vibes: 'pluckbell',
  saw: 'minilead',
  square: 'italosq',
  brass: 'p5brass',
  bell: 'dxbell',
  sine: 'spacelead',
  pluck: 'nupluck',
  clav: 'nupluck',
  organ: 'lofisq',
  acid: 'acidline',
  arp: 'moroder'
};

/* v1.323 DROPPED (Wim: bad, cheesy or cheap; and the two toy-like ones): old grooves and cards that used them play the replacement */
const HOOK_DROPPED = {}; /* v1.324 Wim: refine weak sounds rather than cut them, so nothing is dropped */

/* ---------- sound presets: 10 per part ----------
   SOUNDS lists them as [id, name]. sndId(part) gives the current one, setSnd(part, id) switches.
   Drum kits live in 41-drums.js (KITX), bass and hook tones in mi-worklet.js (BENV, LEADP),
   the rest is here: percussion sets, guitar rigs, keyboard voices and string presets.
   To add a preset: add it to SOUNDS and give it a recipe in the matching table below. */
const SOUNDS = {
  drums: [
    ['ITALO', 'ITALO'],
    ['808', 'TR-808'],
    ['909', 'TR-909'],
    ['707', 'TR-707'],
    ['606', 'TR-606'],
    ['CR78', 'CR-78'],
    ['LINN', 'LINNDRUM'],
    ['DMX', 'DMX'],
    ['LIVE', 'LIVE KIT'],
    ['ROOM', 'BIG ROOM'],
    ['SP12', 'SP-1200'],
    ['NUDISCO', 'NU-DISCO'],
    ['FRENCH', 'FRENCH TOUCH'],
    ['LOFI', 'LO-FI HOUSE'],
    ['MINIMAL', 'MINIMAL'],
    ['P808', 'PLAITS 808'],
    ['PDISCO', 'PLAITS DISCO']
  ],
  perc: [
    ['727', 'TR-727'],
    ['congas', 'CONGAS'],
    ['bongos', 'BONGOS'],
    ['808', '808 CONGAS'],
    ['timbales', 'TIMBALES'],
    ['agogo', 'AGOGO'],
    ['claves', 'CLAVES & BLOCK'],
    ['cabasa', 'CABASA'],
    ['tamb', 'TAMBOURINE'],
    ['syndrum', 'SYNDRUM'],
    ['triangle', 'TRIANGLE'],
    ['snaps', 'FINGER SNAPS'],
    ['vibra', 'VIBRASLAP'],
    ['gclaps', 'GROUP CLAPS'],
    ['whistle', 'WHISTLE']
  ],
  bass: bankRows('bass') /* SOUND BANKS: the bass bank (44f-entries.js) */,
  chank: bankRows('chank') /* SOUND BANKS: the chank bank (44f-entries.js) */,
  keys: bankRows('keys') /* SOUND BANKS: the keys bank (44f-entries.js) */,
  /* v1.110 ACID LINE is dropped (Wim): not dealt or offered any more; grooves saved with it still play it */
  lead: Object.entries(HOOK2)
    .filter(([k]) => bankHas('hook', k) && !HOOK_DROPPED[k]) /* SOUND BANKS: offered = in the HOOK bank */
    .map(([k, v]) => [k, v.n]),
  hstr: bankRows('hstr') /* SOUND BANKS: the hstr bank (44f-entries.js) */
}; /* v0.223: the Plaits string voices are listed (they went silent because the engine thought nothing was playing) */

/* STRAT (the shared strat string settings the guitar rigs spread) moved to 44f-entries.js with the guitar entries */

/* v1.0: pu = pickup comb [delay ms, amount] (minus = bridge-like thin, plus = neck-like warm); dbl = double-track level */
const GTRP = sndView('chank', 'rig');

/* ---------- string presets: registration (organ-like to brassy), attack, ensemble, the high line, and special stabs ---------- */
/* sh = sheen: held chords on the four soft/glassy voices are doubled an octave up at this level (one saw per note is all fundamental; the string machines get their brightness the same way) */
const STRP = sndView('hstr', 'rig');

/* level trims in dB, measured so every preset sits at about the same loudness in its part */
/* v0.195 levels re-matched: every sound measured on the same pattern, then set to the middle of its part */
const TRIM = {
  drums: {
    606: 2,
    707: -2.5,
    808: -3.0,
    909: -0.9,
    CR78: 3.5,
    LINN: 1,
    DMX: -2.9,
    LIVE: 3.5,
    ROOM: 3,
    SP12: -3.4,
    NUDISCO: -2,
    FRENCH: -2.5,
    LOFI: -2.7,
    P808: 1.2,
    PDISCO: 2.8
  },
  perc: {
    808: -3,
    bongos: 6,
    timbales: 4.8,
    agogo: 2.6,
    claves: 7,
    cabasa: -2,
    tamb: 0.3,
    syndrum: -2.8,
    727: 1.9,
    congas: 1.3,
    triangle: 2 /* v1.785: the v1.783 fix-tri cut (6 -> 0) was a tad too silent by ear: -4 dB */,
    guiro: 8,
    snaps: 8,
    vibra: 6.5,
    gclaps: 7,
    whistle: 2
  } /* v1.1 by ear: the guiro was too upfront. Measured: guiro, triangle, snaps, vibraslap and group claps peaked 6-8 dB over the conga sets (at full scale): guiro -5 dB, triangle -6, snaps -4, vibra -3.5, group claps -4, cabasa -3.7, whistle -3 */,
  bass: sndView('bass', 'trim'),
  chank: sndView('chank', 'trim'),
  /* by ear (Dec 2026): chords were sometimes too loud. Measured on the same stabs, five sounds stood above the rest: CLAVINET -4, FM CLAV -3.5, SYNC STAB -2, M1 ORGAN -1.5, FM E.PIANO -1.2 dB */
  keys: sndView('keys', 'trim'),
  lead: {
    /* the hook sounds' own trims live on their entries (44f-entries.js trim); these are the old fallback sounds */
    wah: -4.5,
    fourths: 0.2,
    voxhum: 0,
    bleep: 4.4,
    talk: 0,
    harp: -2,
    reese: 3.5,
    ravesaw: 4.7,
    fmbrass: -1.8,
    filter: -0.5,
    stab: -3.2,
    pwm: -1.5,
    chip: 6,
    sync: 2,
    juno: -0.5,
    moog: -1.5, /* v1.552 MOOG bass 2.4 stars: presence up */
    oct: 1,
    section: 9,
    vabrass: 3.5,
    vasaw: 9,
    vasync: 5.8,
    vaoct: 4.6,
    fmpiano: 0.4,
    fmbell: 6.5,
    fmstab: 9.9,
    fmhorn: -0.1,
    strings: 7,
    piano: 2.6,
    rhodes: 0.2,
    guitar: 7,
    vibes: 3,
    vamini: 3.3,
    vaobstab: 10,
    vasquare: 9.3,
    vawhistle: 11.3,
    vapluck: 9,
    vafat: 4.6,
    vaspace: 8.8,
    fmclav: 12.7,
    fmmarimba: 11.1,
    fmorgan: 1.7,
    fmvibes: 3.8
  },
  /* v0.191: re-levelled now that all of the strings go through the strings channel (they were up to 12 dB apart) */ hstr: sndView('hstr', 'trim')
};

const HOOK_SYN = {
  /* supersaw: seven detuned saws plus a sub saw, through a filter that blooms open */
  supersaw(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.6,
      lp = BQ('lowpass', f * 2, 0.7);
    lp.frequency.setValueAtTime(f * 2, t);
    lp.frequency.linearRampToValueAtTime(f * 10, t + 0.012);
    lp.frequency.setTargetAtTime(f * 4, t + 0.02, 0.3);
    lp.connect(hookAmp(t, len, 0.006, 0.11, 0.65, 0.09));
    [-26, -15, -6, 0, 7, 16, 25].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(lp);
      o.start(t);
      o.stop(end);
    });
    const s = osc('sawtooth', f / 2, t),
      sg = G(0.5);
    s.connect(sg).connect(lp);
    s.start(t);
    s.stop(end);
  },
  /* French filter: a root-fifth-octave saw stab, resonant filter snapping open */
  filter(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      lp = BQ('lowpass', f, 7);
    lp.frequency.setValueAtTime(f * 0.9, t);
    lp.frequency.exponentialRampToValueAtTime(f * 12, t + 0.06);
    lp.frequency.setTargetAtTime(f * 2.4, t + 0.07, 0.16);
    lp.connect(hookAmp(t, len, 0.004, 0.09, 0.7, 0.07));
    [m - 12, m - 5, m].forEach(n =>
      [-8, 8].forEach(c => {
        const o = osc('sawtooth', mtof(n), t);
        o.detune.value = c;
        o.connect(lp);
        o.start(t);
        o.stop(end);
      })
    );
  },
  /* PWM: a pulse wave whose width drifts, made from a saw minus a delayed copy of itself */
  pwm(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      out = hookAmp(t, len, 0.01, 0.13, 0.75, 0.1),
      lp = BQ('lowpass', f * 5, 0.9);
    lp.connect(out);
    [-6, 6].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      const d = ctx.createDelay(0.05);
      d.delayTime.value = 0.5 / f;
      const l = osc('sine', 0.8, t),
        lg = G(0.32 / f);
      l.connect(lg).connect(d.delayTime);
      const inv = G(-1);
      o.connect(lp);
      o.connect(d).connect(inv).connect(lp);
      [o, l].forEach(x => {
        x.start(t);
        x.stop(end);
      });
    });
  },
  /* FM pluck: bright two-operator pluck, cosmic-disco style */
  fmpluck(t, m, len) {
    const f = mtof(m),
      end = t + Math.max(len, 0.3) + 0.8,
      c = osc('sine', f, t),
      mo = osc('sine', f * 2, t),
      mg = G(0);
    mg.gain.setValueAtTime(f * 6, t);
    mg.gain.setTargetAtTime(f * 0.4, t + 0.001, 0.07);
    mo.connect(mg).connect(c.frequency);
    const g = G(0);
    g.gain.setValueAtTime(0.2, t);
    g.gain.setTargetAtTime(0, t + 0.002, 0.28);
    g.gain.setTargetAtTime(0, t + Math.max(len, 0.1), 0.06);
    const sub = osc('sine', f / 2, t),
      sg = G(0.3);
    sub.connect(sg).connect(g);
    c.connect(g).connect(M.lead);
    [c, mo, sub].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  },
  /* chip: a square lead crushed to 4 bits, with a late vibrato */
  chip(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.3,
      o = osc('square', f, t),
      v = osc('sine', 6, t),
      vg = G(0);
    vg.gain.setValueAtTime(0, t + 0.15);
    vg.gain.linearRampToValueAtTime(f * 0.012, t + 0.35);
    v.connect(vg).connect(o.frequency);
    if (!M.crushCurve) {
      const c = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = i / 127.5 - 1;
        c[i] = Math.round(x * 7) / 7;
      }
      M.crushCurve = c;
    }
    const sh = ctx.createWaveShaper();
    sh.curve = M.crushCurve;
    const pre = G(0.8),
      lp = BQ('lowpass', 7000, 0.7);
    o.connect(pre)
      .connect(sh)
      .connect(lp)
      .connect(hookAmp(t, len, 0.002, 0.07, 0.85, 0.04));
    [o, v].forEach(x => {
      x.start(t);
      x.stop(end);
    });
  },
  /* sync lead: a saw with a screaming resonant sweep, the hard-sync zap */
  sync(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      lp = BQ('lowpass', f * 9, 12);
    lp.frequency.setValueAtTime(f * 9, t);
    lp.frequency.setTargetAtTime(f * 2.2, t + 0.004, 0.09);
    lp.connect(hookAmp(t, len, 0.004, 0.1, 0.7, 0.08));
    [0, 9].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(lp);
      o.start(t);
      o.stop(end);
    });
  },
  /* house stab: a quartal chord (fourths) stab, the classic deep house organ hit */
  stab(t, m, len) {
    const l = Math.min(Math.max(len, 0.12), 0.32),
      end = t + l + 0.4,
      lp = BQ('lowpass', mtof(m) * 4, 1);
    lp.connect(hookAmp(t, l, 0.003, 0.075, 0.35, 0.05));
    [m - 12, m - 7, m - 2, m].forEach(n => {
      ['square', 'sawtooth'].forEach((w, i) => {
        const o = osc(w, mtof(n), t);
        o.detune.value = i ? 7 : -7;
        o.connect(lp);
        o.start(t);
        o.stop(end);
      });
    });
  }
};

/* ---------- research-based lead synths (v0.137) ---------- */
Object.assign(HOOK_SYN, {
  /* fuzz fourths: two saws a perfect fourth apart, band-passed and driven like a guitar pedal */
  fourths(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.4,
      bp = BQ('bandpass', f * 3, 0.9),
      sh = ctx.createWaveShaper();
    sh.curve = driveCurve(6);
    const pre = G(1.6),
      lp = BQ('lowpass', 4200, 0.7);
    bp.connect(pre)
      .connect(sh)
      .connect(lp)
      .connect(hookAmp(t, len, 0.004, 0.12, 0.8, 0.06));
    [
      [m, 0],
      [m + 5, -6],
      [m + 5, 6]
    ].forEach(([n, c]) => {
      const o = osc('sawtooth', mtof(n), t);
      o.detune.value = c;
      o.connect(bp);
      o.start(t);
      o.stop(end);
    });
  },
  /* vox humana: a soft brass/choir pad, detuned saws swelling through a slow filter, a little vibrato */
  voxhum(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.9,
      lp = BQ('lowpass', f * 1.5, 0.8);
    lp.frequency.setValueAtTime(f * 1.5, t);
    lp.frequency.linearRampToValueAtTime(f * 4.5, t + 0.12);
    lp.frequency.setTargetAtTime(f * 3, t + 0.15, 0.4);
    lp.connect(hookAmp(t, len, 0.06, 0.1, 0.8, 0.35));
    const v = osc('sine', 5.2, t),
      vg = G(0);
    vg.gain.setValueAtTime(0, t + 0.2);
    vg.gain.linearRampToValueAtTime(7, t + 0.6);
    v.connect(vg);
    [-14, -4, 5, 13].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      vg.connect(o.detune);
      o.connect(lp);
      o.start(t);
      o.stop(end);
    });
    v.start(t);
    v.stop(end);
  },
  /* bleep: a bright narrow pulse with a short decay, the classic disco bleep */
  bleep(t, m, len) {
    const f = mtof(m),
      l = Math.min(len, 0.35),
      end = t + l + 0.3,
      hp = BQ('highpass', f * 0.8, 0.7),
      lp = BQ('lowpass', f * 8, 1.2);
    hp.connect(lp).connect(hookAmp(t, l, 0.002, 0.09, 0.45, 0.06));
    const o = osc('square', f, t),
      o2 = osc('square', f * 2.002, t),
      g2 = G(0.25);
    o.connect(hp);
    o2.connect(g2).connect(hp);
    [o, o2].forEach(x => {
      x.start(t);
      x.stop(end);
    });
  },
  /* talk box: a saw through two vowel formants that move from 'ah' to 'oo', with a little drive */
  talk(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.4,
      out = hookAmp(t, len, 0.01, 0.15, 0.8, 0.08),
      sh = ctx.createWaveShaper();
    sh.curve = driveCurve(2.5);
    sh.connect(out);
    const fA = BQ('bandpass', 800, 6),
      fB = BQ('bandpass', 1250, 7),
      gB = G(0.7);
    fA.connect(sh);
    fB.connect(gB).connect(sh);
    fA.frequency.setValueAtTime(800, t);
    fA.frequency.linearRampToValueAtTime(380, t + Math.max(0.15, len * 0.8));
    fB.frequency.setValueAtTime(1250, t);
    fB.frequency.linearRampToValueAtTime(850, t + Math.max(0.15, len * 0.8));
    const o = osc('sawtooth', f, t),
      g = G(3);
    o.connect(g);
    g.connect(fA);
    g.connect(fB);
    o.start(t);
    o.stop(end);
  },
  /* FM harp: digital FM pluck with a long ringing decay, for arpeggios and sequences */
  harp(t, m, len) {
    const f = mtof(m),
      end = t + 1.6,
      c = osc('sine', f, t),
      mo = osc('sine', f, t),
      mg = G(0);
    mg.gain.setValueAtTime(f * 2.4, t);
    mg.gain.setTargetAtTime(f * 0.15, t + 0.001, 0.12);
    mo.connect(mg).connect(c.frequency);
    const c2 = osc('sine', f * 2, t),
      g2 = G(0.18),
      g = G(0);
    g.gain.setValueAtTime(0.17, t);
    g.gain.setTargetAtTime(0, t + 0.002, 0.45);
    c2.connect(g2).connect(g);
    c.connect(g).connect(M.lead);
    [c, mo, c2].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  }
});

Object.assign(HOOK_SYN, {
  /* big supersaw: nine saws spread left and right, a square an octave down for weight */
  supersaw(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.7,
      lp = BQ('lowpass', f * 3, 0.6);
    lp.frequency.setValueAtTime(f * 3, t);
    lp.frequency.linearRampToValueAtTime(f * 11, t + 0.03);
    lp.frequency.setTargetAtTime(f * 7, t + 0.05, 0.4);
    const out = hookAmp(t, len, 0.01, 0.1, 0.8, 0.14);
    lp.connect(out);
    [-30, -21, -13, -6, 0, 6, 13, 21, 30].forEach((c, i) => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(panTo((i % 2 ? 1 : -1) * Math.min(0.8, Math.abs(c) / 32), lp));
      o.start(t);
      o.stop(end);
    });
    const s = osc('square', f / 2, t),
      sg = G(0.35);
    s.connect(sg).connect(lp);
    s.start(t);
    s.stop(end);
  },
  /* Reese: two saws beating against each other, a sub saw, a slowly moving filter */
  reese(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.6,
      lp = BQ('lowpass', f * 3, 1.2),
      l = osc('sine', 0.45, t),
      lg = G(700);
    l.connect(lg).connect(lp.detune);
    lp.connect(hookAmp(t, len, 0.012, 0.13, 0.85, 0.12));
    [
      [-18, -0.6],
      [18, 0.6]
    ].forEach(([c, pn]) => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(panTo(pn, lp));
      o.start(t);
      o.stop(end);
    });
    const s = osc('sawtooth', f / 2, t),
      sg = G(0.6);
    s.connect(sg).connect(lp);
    s.start(t);
    s.stop(end);
    l.start(t);
    l.stop(end);
  },
  /* rave saw: stacked saws pushed through drive, then filtered: big and hard */
  ravesaw(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      pre = G(0.9),
      sh = ctx.createWaveShaper();
    sh.curve = driveCurve(3);
    const lp = BQ('lowpass', f * 7, 0.8);
    pre
      .connect(sh)
      .connect(lp)
      .connect(hookAmp(t, len, 0.004, 0.08, 0.75, 0.08));
    [-12, 0, 12].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(pre);
      o.start(t);
      o.stop(end);
    });
    const s = osc('square', f / 2, t),
      sg = G(0.5);
    s.connect(sg).connect(pre);
    s.start(t);
    s.stop(end);
  },
  /* FM brass: a brassy swell (FM) over a low saw, a synth horn section */
  fmbrass(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.6,
      c = osc('sine', f, t),
      mo = osc('sine', f, t),
      mg = G(0);
    [c, mo].forEach(o => {
      o.frequency.setValueAtTime(f * 0.95, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    });
    breath(t, M.lead, 0.09);
    mg.gain.setValueAtTime(f * 0.4, t);
    mg.gain.linearRampToValueAtTime(f * 1.8, t + 0.06);
    mg.gain.setTargetAtTime(f * 0.9, t + 0.08, 0.25);
    mo.connect(mg).connect(c.frequency);
    const out = hookAmp(t, len, 0.03, 0.16, 0.8, 0.1);
    c.connect(out);
    const s = osc('sawtooth', f / 2, t),
      lp = BQ('lowpass', f * 2.2, 0.7),
      sg = G(0.35);
    s.connect(lp).connect(sg).connect(out);
    [c, mo, s].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  }
});
