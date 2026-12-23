/* MORE DARK HOUSE SOUNDS (Wim, 2026-12-23: "I like the dark side. Make some more sounds and packs for it"). The same rule as the first
   four (46l-night.js): the sound itself is the interest, a dash of resonance, never drive, nothing sharp above 3 kHz.
   All played on the page; entries in 44f-entries.js with dark: 1 (dealt only by DARK HOUSE's own cards, offered by hand everywhere). */
/* a small helper: oscillators [wave, detune, level, semitones] into one node */
function nightOsc(L, t, m, end, to) {
  return L.map(([w, c, q, st]) => {
    const o = osc(w, mtof(m + (st || 0)), t);
    o.detune.value = c;
    o.connect(G(q)).connect(to);
    o.start(t);
    o.stop(end);
    return o;
  });
}
/* the shape of a held note: up, down to its level, away after its length */
function nightAmp(t, len, pk, a, d, s, r) {
  const g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pk, t + a);
  g.gain.setTargetAtTime(pk * s, t + a + 0.01, d);
  g.gain.setTargetAtTime(0, t + Math.max(a + 0.03, len), r);
  return g;
}
function nightVib(t, os, rate, cents, wait, end) {
  const v = osc('sine', rate, t),
    g = G(0);
  g.gain.setValueAtTime(0, t + wait);
  g.gain.linearRampToValueAtTime(cents, t + wait + 0.35);
  v.connect(g);
  os.forEach(o => g.connect(o.detune));
  v.start(t);
  v.stop(end);
}
/* ---------- hook sounds ---------- */
const NIGHT_LEADS = {
  nightlead: (t, m, len, g) => nightLeadVoice(t, m, len, g),
  /* DARK REED: hollow, two squares through a soft filter, a late vibrato: a clarinet at closing time */
  nightreed(t, m, len, g) {
    const end = t + len + 0.7,
      op = NIGHT_OP,
      lp = BQ('lowpass', 500, 2.5),
      l2 = BQ('lowpass', 2600, -2),
      a = nightAmp(t, len, g * 0.9, 0.035, 0.3, 0.8, 0.09);
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.linearRampToValueAtTime(1050 + 900 * op, t + 0.11);
    lp.frequency.setTargetAtTime(700 + 600 * op, t + 0.13, 0.35);
    lp.connect(l2).connect(a).connect(M.lead);
    nightVib(t, nightOsc([['square', -5, 0.6], ['square', 5, 0.6], ['sine', 0, 0.5, -12]], t, m, end, lp), 4.8, 9, 0.28, end);
  },
  /* DARK VOICE: saws through two vowel bands that move from ooh to oh while the note is held */
  nightvox(t, m, len, g) {
    const end = t + len + 0.8,
      op = NIGHT_OP,
      mid = G(1),
      a = nightAmp(t, len, g * 1.6, 0.06, 0.4, 0.85, 0.12);
    [[340, 480 + 160 * op, 3, 1], [820, 920 + 160 * op, 4, 0.55], [2350, 2450, 4, 0.05 + 0.05 * op]].forEach(([f0, f1, q, l]) => {
      const b = BQ('bandpass', f0, q);
      b.frequency.setValueAtTime(f0, t);
      b.frequency.linearRampToValueAtTime(f1, t + Math.max(0.2, len * 0.7));
      mid.connect(b).connect(G(l)).connect(a);
    });
    mid.connect(BQ('lowpass', 320, 0.5)).connect(G(0.35)).connect(a);
    a.connect(M.lead);
    nightVib(t, nightOsc([['sawtooth', -8, 0.5], ['sawtooth', 3, 0.5], ['sawtooth', 11, 0.4]], t, m, end, mid), 5.1, 14, 0.2, end);
  },
  /* DARK ORGAN: the deep house organ, plain sines, a short knock of the third harmonic in front */
  nightorgan(t, m, len, g) {
    const end = t + len + 0.4,
      a = nightAmp(t, len, g * 1.15, 0.006, 0.25, 0.8, 0.04),
      lp = BQ('lowpass', 1500 + 1500 * NIGHT_OP, 0.5),
      k = nightAmp(t, 0.05, g * 0.55, 0.002, 0.05, 0.1, 0.03);
    lp.connect(a).connect(M.lead);
    nightOsc([['sine', 0, 0.36, -12], ['sine', 0, 0.8], ['sine', 0, 0.42, 12], ['sine', 0, 0.2, 19], ['sine', 2, 0.12, 24]], t, m, end, lp);
    k.connect(M.lead);
    nightOsc([['sine', 0, 0.8, 19]], t, m, t + 0.4, k);
  },
  /* DARK GLASS: one sine bends another, bright for a moment, then only the round note is left; two, slightly apart */
  nightglass(t, m, len, g) {
    const end = t + len + 1.1,
      a = nightAmp(t, len, g * 1.2, 0.005, 0.45, 0.45, 0.2),
      f = mtof(m);
    a.connect(M.lead);
    [-4, 4].forEach((c, i) => {
      const o = osc('sine', f, t),
        mo = osc('sine', f * 2, t),
        mg = G(0),
        p = ctx.createStereoPanner();
      p.pan.value = i ? 0.35 : -0.35;
      o.detune.value = mo.detune.value = c;
      mg.gain.setValueAtTime(f * (3 + 1.5 * NIGHT_OP), t);
      mg.gain.setTargetAtTime(f * (1 + 0.5 * NIGHT_OP), t + 0.01, 0.2);
      mo.connect(mg).connect(o.frequency);
      o.connect(G(0.6)).connect(p).connect(a);
      [o, mo].forEach(x => (x.start(t), x.stop(end)));
    });
    nightOsc([['sine', 0, 0.35, -12]], t, m, end, a);
  }
};
/* DARK BRASS: a horn behind a curtain: it swells into each note and never opens all the way */
NIGHT_LEADS.nightbrass = (t, m, len, g) => {
  const end = t + len + 0.6,
    lp = BQ('lowpass', 360, 1.5),
    l2 = BQ('lowpass', 1500, -2),
    a = nightAmp(t, len, g * 0.95, 0.05, 0.3, 0.85, 0.09),
    top = 950 + 900 * NIGHT_OP;
  lp.frequency.setValueAtTime(300, t);
  lp.frequency.linearRampToValueAtTime(top, t + 0.13);
  lp.frequency.setTargetAtTime(top * 0.55, t + 0.15, 0.3);
  lp.connect(l2).connect(a).connect(M.lead);
  const os = nightOsc([['sawtooth', -7, 0.6], ['sawtooth', 7, 0.6], ['sawtooth', 0, 0.35, -12]], t, m, end, lp);
  os.slice(0, 2).forEach((o, i) => {
    o.detune.setValueAtTime(-45, t);
    o.detune.linearRampToValueAtTime(i ? 7 : -7, t + 0.07);
  });
  nightVib(t, os, 4.6, 7, 0.35, end);
};
/* ---------- arp sounds: each goes to the part and to the ping-pong echo ---------- */
const NIGHT_PLUCKS = {
  nightarp: (t, m, g) => nightArpVoice(t, m, g),
  /* DARK BELL: a small bell an octave down from where a bell sits */
  nightbell(t, m, g) {
    const f = mtof(m),
      out = nightAmp(t, 0.02, g * 1.1, 0.003, 0.12, 0.5, 0.12),
      o = osc('sine', f, t),
      mo = osc('sine', f * 3.01, t),
      mg = G(0),
      lp = BQ('lowpass', 3200 + 1500 * NIGHT_OP, 0.4);
    mg.gain.setValueAtTime(f * (0.8 + 0.9 * NIGHT_OP), t);
    mg.gain.setTargetAtTime(f * 0.04, t, 0.07);
    mo.connect(mg).connect(o.frequency);
    o.connect(lp).connect(out);
    [o, mo].forEach(x => (x.start(t), x.stop(t + 1.2)));
    out.connect(M.hstr);
    out.connect(nightEcho(t));
  },
  /* DARK WOOD: a wooden bar, dry and short; the echo is its room */
  nightwood(t, m, g) {
    const body = nightAmp(t, 0.01, g * 1.5, 0.002, 0.06, 0.4, 0.07),
      tick = nightAmp(t, 0.005, g * 0.4, 0.001, 0.012, 0.1, 0.012),
      out = G(1);
    nightOsc([['sine', 0, 1], ['triangle', 4, 0.25, -12]], t, m, t + 0.6, body);
    nightOsc([['sine', 0, 1, 24]], t, m, t + 0.15, tick);
    body.connect(out);
    tick.connect(out);
    out.connect(M.hstr);
    out.connect(nightEcho(t));
  },
  /* DARK PULSE: hollow squares, a slower filter than DARK ARP's: a sequencer in the next room */
  nightpulse(t, m, g) {
    const lp = BQ('lowpass', 1500, 4),
      l2 = BQ('lowpass', 3200, -2),
      a = nightAmp(t, 0.05, g * 0.8, 0.004, 0.1, 0.5, 0.08),
      top = 1300 * Math.pow(2, NIGHT_OP * 1.5);
    lp.frequency.setValueAtTime(top, t);
    lp.frequency.exponentialRampToValueAtTime(420, t + 0.19);
    lp.connect(l2).connect(a).connect(M.hstr);
    a.connect(nightEcho(t));
    nightOsc([['square', -6, 0.6], ['square', 6, 0.6], ['square', 0, 0.3, -12]], t, m, t + 0.8, lp);
  }
};
/* DARK DROPS: a drop into a full glass: a sine that falls into its note */
NIGHT_PLUCKS.nightdrops = (t, m, g) => {
  const out = nightAmp(t, 0.01, g * 1.5, 0.003, 0.07, 0.4, 0.08),
    f = mtof(m),
    o = osc('sine', f, t);
  o.frequency.setValueAtTime(f * 1.9, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.028);
  o.connect(out);
  o.start(t);
  o.stop(t + 0.7);
  nightOsc([['sine', 5, 0.18, 12]], t, m, t + 0.4, out);
  out.connect(M.hstr);
  out.connect(nightEcho(t));
};
/* DARK KEYS: an electric piano with the lid shut: a round tone, a small tine in front */
NIGHT_PLUCKS.nightkeys = (t, m, g) => {
  const out = nightAmp(t, 0.03, g * 1.2, 0.003, 0.16, 0.5, 0.16),
    f = mtof(m),
    o = osc('sine', f, t),
    mo = osc('sine', f, t),
    mg = G(0),
    tine = nightAmp(t, 0.01, g * 0.22, 0.001, 0.05, 0.2, 0.05),
    lp = BQ('lowpass', 2600 + 1200 * NIGHT_OP, 0.3);
  mg.gain.setValueAtTime(f * (0.7 + 0.8 * NIGHT_OP), t);
  mg.gain.setTargetAtTime(f * 0.15, t, 0.09);
  mo.connect(mg).connect(o.frequency);
  o.connect(lp).connect(out);
  [o, mo].forEach(x => (x.start(t), x.stop(t + 1)));
  nightOsc([['sine', 0, 1, 24]], t, m, t + 0.3, tine);
  [out, tine].forEach(x => (x.connect(M.hstr), x.connect(nightEcho(t))));
};
/* ---------- pads: a long note each, slow in and out, muffled at first and open when the groove is ---------- */
function nightHold(t, len, vel, lv, hpHz, top) {
  const T = Math.max(0.4, len),
    att = Math.min(0.9, T * 0.4),
    pk = lv * (0.62 + 0.38 * NIGHT_OP) * ((vel || 0.07) / 0.07),
    o = G(0),
    lp = BQ('lowpass', top, -2),
    f = top * Math.pow(2, 2 * NIGHT_OP);
  o.gain.setValueAtTime(0.0001, t);
  o.gain.linearRampToValueAtTime(pk, t + att);
  o.gain.setValueAtTime(pk, t + Math.max(att, T - 0.35));
  o.gain.linearRampToValueAtTime(0, t + T + 1.1);
  lp.frequency.setValueAtTime(f, t);
  lp.frequency.linearRampToValueAtTime(f * 1.6, t + T * 0.55);
  lp.frequency.linearRampToValueAtTime(f * 1.1, t + T + 1);
  lp.connect(BQ('highpass', hpHz, 0.6)).connect(o).connect(M._dest || M.keys);
  nightPadKeep(o);
  return { in: lp, end: t + T + 1.3 };
}
/* DARK STRINGS: an old string machine under a blanket: saws at the note and the octave, three slow wobbles side by side */
function nightStringsVoice(t, notes, len, vel) {
  if (PLAN_ONLY()) return;
  const H = nightHold(t, len, vel, 0.05, 170, 620);
  [-0.7, 0, 0.7].forEach((pan, j) => {
    const p = ctx.createStereoPanner(),
      v = osc('sine', [0.55, 0.71, 0.83][j], t),
      vg = G(9);
    p.pan.value = pan;
    p.connect(H.in);
    v.connect(vg);
    v.start(t);
    v.stop(H.end);
    nightOsc(notes.slice(1).flatMap(m => [['sawtooth', [-7, 0, 7][j], 0.3, m], ...(j !== 1 ? [['sawtooth', [4, 0, -4][j], 0.11, m + 12]] : [])]), t, 0, H.end, p).forEach(o => vg.connect(o.detune));
  });
  nightOsc([['triangle', 0, 0.5, notes[0]]], t, 0, H.end, H.in);
}
/* WARM GLOW: no saws at all: round tones that swell in turn, a little breath between them */
function nightGlowVoice(t, notes, len, vel) {
  if (PLAN_ONLY()) return;
  const H = nightHold(t, len, vel, 0.075, 90, 1100);
  notes.forEach((m, i) => {
    const g = G(0.34),
      p = ctx.createStereoPanner(),
      v = osc('sine', 0.17 + 0.043 * i, t),
      vg = G(0.16);
    p.pan.value = i ? (i % 2 ? 1 : -1) * (0.2 + 0.1 * i) : 0;
    v.connect(vg).connect(g.gain);
    v.start(t);
    v.stop(H.end);
    g.connect(p).connect(H.in);
    nightOsc([['triangle', -5, 0.8], ['triangle', 5, 0.8], ['sine', 0, 0.35, 12], ...(i > 2 ? [['sine', 6, 0.12, 24]] : [])], t, m, H.end, g);
  });
}
/* SLOW ORGAN: plain sines, the drawbars pulled one after the other, a slow turning speaker */
function nightSlowVoice(t, notes, len, vel) {
  if (PLAN_ONLY()) return;
  const H = nightHold(t, len, vel, 0.06, 110, 1300);
  [-0.55, 0.55].forEach((pan, j) => {
    const p = ctx.createStereoPanner(),
      trem = G(0.8),
      v = osc('sine', 0.83 + 0.06 * j, t),
      vg = G(j ? -0.18 : 0.18),
      late = G(0);
    p.pan.value = pan;
    v.connect(vg).connect(trem.gain);
    v.start(t);
    v.stop(H.end);
    late.gain.setValueAtTime(0, t);
    late.gain.linearRampToValueAtTime(0.35 + 0.5 * NIGHT_OP, t + Math.min(2.5, len * 0.6));
    trem.connect(p).connect(H.in);
    late.connect(trem);
    nightOsc(notes.map((m, i) => ['sine', j ? 3 : -3, i ? 0.3 : 0.42, m]), t, 0, H.end, trem);
    nightOsc(notes.slice(1).flatMap(m => [['sine', j ? 4 : -4, 0.16, m + 12], ['sine', 0, 0.09, m + 19]]), t, 0, H.end, late);
  });
}
/* DARK BREATH: air blown over the chord: noise through narrow bands on its notes, a faint tone inside */
function nightBreathVoice(t, notes, len, vel) {
  if (PLAN_ONLY()) return;
  const H = nightHold(t, len, vel, 0.07, 120, 1500),
    n = noiseSrc(t, H.end - t),
    air = G(5.5);
  n.connect(air);
  notes.slice(1).forEach((m, i) => {
    const p = ctx.createStereoPanner(),
      b = BQ('bandpass', mtof(m), 45),
      b2 = BQ('bandpass', mtof(m + 12), 60);
    p.pan.value = (i % 2 ? 1 : -1) * (0.2 + 0.12 * i);
    air.connect(b).connect(p);
    air.connect(b2).connect(G(0.6)).connect(p);
    p.connect(H.in);
    nightOsc([['triangle', i % 2 ? 4 : -4, 0.24]], t, m, H.end, p);
  });
  nightOsc([['sine', 0, 0.5]], t, notes[0], H.end, H.in);
}
/* DARK HOLLOW: squares instead of saws, thin in the middle, a wide slow drift between the two sides */
function nightHollowVoice(t, notes, len, vel) {
  if (PLAN_ONLY()) return;
  const H = nightHold(t, len, vel, 0.05, 140, 560);
  [-0.65, 0.65].forEach((pan, j) => {
    const p = ctx.createStereoPanner(),
      v = osc('sine', 0.31 + 0.11 * j, t),
      vg = G(j ? -8 : 8);
    p.pan.value = pan;
    p.connect(H.in);
    v.connect(vg);
    v.start(t);
    v.stop(H.end);
    nightOsc(notes.map((m, i) => ['square', j ? 6 : -6, i ? 0.26 : 0.32, m]), t, 0, H.end, p).forEach(o => vg.connect(o.detune));
  });
}
/* ---------- bass sounds: one note at a time, a new one closes the last ---------- */
const NIGHT_BASSES = {
  /* DARK REESE: two saws that beat slowly against each other, a plain sine underneath */
  nightreese: { a: 0.012, d: 0.4, s: 0.85, r: 0.04, f: [260, 420, 0.3], q: 1, o: [['sawtooth', -7, 0.42], ['sawtooth', 7, 0.42]], sub: 0.75 },
  /* DARK ROUND: a soft pluck, a triangle whose filter falls shut */
  nightround: { a: 0.004, d: 0.18, s: 0.5, r: 0.035, f: [190, 1300, 0.07], q: 3, o: [['triangle', 0, 0.7], ['sawtooth', 4, 0.22]], sub: 0.7 },
  /* DARK KNOCK: a sine with a short knock in front, all weight */
  nightknock: { a: 0.003, d: 0.22, s: 0.6, r: 0.04, f: [240, 1300, 0.035], q: 0.5, o: [['sine', 0, 0.6, 12], ['triangle', 0, 0.3]], sub: 0.8 },
  /* DARK PIPE: the house organ bass, three plain pipes */
  nightpipe: { a: 0.005, d: 0.3, s: 0.8, r: 0.03, f: [520, 700, 0.1], q: 0, o: [['sine', 0, 0.5, 12], ['sine', 0, 0.2, 19]], sub: 0.7 },
  /* DARK RUBBER: a square whose filter bounces once on every note */
  nightrubber: { a: 0.004, d: 0.2, s: 0.6, r: 0.035, f: [170, 760, 0.11], q: 6, o: [['square', 0, 0.42]], sub: 0.62 }
};
function nightBassVoice(k, t, m, len, o) {
  const B = NIGHT_BASSES[k],
    v = (o.v ?? 1) * (o.ghost ? 0.45 : 1),
    L = Math.max(0.04, len || 0.2),
    end = t + L + 0.35,
    last = M.nightB,
    a = nightAmp(t, L, 0.42 * v, B.a, B.d, B.s, B.r),
    lp = BQ('lowpass', B.f[0], B.q),
    l2 = BQ('lowpass', 900, -2);
  if (last && last.end > t) {
    last.g.gain.cancelScheduledValues(t);
    last.g.gain.setTargetAtTime(0, t, 0.006);
  }
  /* a soft note opens the filter less: the rolling notes stay under the line */
  lp.frequency.setValueAtTime(B.f[0] + (B.f[1] - B.f[0]) * Math.min(1, v) * (0.7 + 0.4 * NIGHT_OP), t);
  lp.frequency.setTargetAtTime(B.f[0], t + 0.004, B.f[2]);
  const cut = G(1);
  lp.connect(l2).connect(a).connect(cut).connect(M.bassIn);
  nightOsc(B.o, t, m, end, lp);
  nightOsc([['sine', 0, B.sub]], t, m, end, a);
  M.nightB = { g: cut, end };
  return { stop() {} };
}
