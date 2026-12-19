/* ---------- CHORDS BATCH 2 stage C: THE BED SOUND (2026-12-19, docs/handoffs/chords-batch2.md) ----------
   Records often put a second, quieter chords instrument under the stabs: piano or Rhodes stabs over a string or organ
   pad. Dasco's keys play one instrument. With a stab card picked, KBEDSND adds a held chord under the stabs on the
   chords' own bus (bus 0 of the voice engine's string machine), quiet (about -10 dB under a pad chord), mellow
   registration.

   Processing power (Wim: "beware of processing power"): no new voice type and no per-16th retriggers. The bed is ONE
   bow of 3 string-machine voices from the existing pool of 10; after that the same three voices glide to the next
   chord (strMv, the smallest move each, as the strings do since v1.475) and have their hold extended at every bar
   line. The worklet never steals a bed voice while another voice is free to take (mi-worklet.js strOn). So the cost
   is 3 string voices sounding, at most, while the keys play stabs.

   When it plays: the keys card is a stab card (its pattern holds under BED.T, 47-groove.js bedCov) on a stab sound,
   and no other part already holds: not the strings step with a holding card (one part per role, stage B). Never in
   the LIGHT prototype engine (`S.light`).

   Voicing: the chord's triad (its first three tones as applyScale built them, so a softened dominant gives 1-3-5 or
   1-4-5), 3 notes between F3 and E4: under the stabs, which sit above C4 since KEYS UP, and over the bass. The colour
   (7ths, 9ths) stays with the stabs on top. Each voice moves to the nearest tone of the next chord.

   The bed is written to the note log (MT: the export and the lab) but NOT to SOUNDING (MT_NOSND): the other parts' play-time guards
   (rubGuard and friends) do not step around it, so switching it on changes no other part's notes (lab, 86 saved
   grooves: only keys notes differ). A first try with 3rd-5th-7th in SOUNDING made the guitar drop notes in 25 of them.

   KBEDSND: false = as before (off by default first, Wim's ear decides; TODAY group THE CHORDS). A card can refuse
   the bed with `spec.bed === 0`. */
let KBEDSND = false;
const KBED = { lo: 53, hi: 64, gain: 0.32, reg: 0.1, glide: 0.08, id: 0, cur: null, cov: new WeakMap() };
/* bedCov of a pattern, remembered per pattern array (patterns are rebuilt, never edited in place, when a card changes) */
function kbedCov(P) {
  if (!P || !P.length) return 0;
  let v = KBED.cov.get(P);
  if (v == null) KBED.cov.set(P, (v = bedCov(P)));
  return v;
}
/* should the bed sound now? read once per step, cheap: two cached pattern lookups */
function kbedOn(x) {
  if (!KBEDSND || !(MI || NOTE_ONLY) || S.light)
    return false; /* NOTE_ONLY (the Node lab): notes logged, nothing posted */
  const K = S.players.keys;
  if (!K || (K.spec && K.spec.bed === 0) || SUSTAIN.has(keysKind())) return false;
  /* the stored patterns, not x.pat(): a play-time view built on demand can draw dice and move other parts' notes */
  if (kbedCov(K.pat) >= BED.T) return false;
  const H = S.players.hstr;
  if (H && !H.mute && x.on('hstr', 1) && kbedCov(H.pat) >= BED.T) return false;
  return true;
}
/* the bed's pitch classes for chord ci: the triad, minus any tone a semitone or a major 7th from a colour tone the band
   plays on this chord (the root under a maj7, the minor 3rd under a 9th): the quiet newcomer steps aside, the 5th or
   the colour tone itself takes the place, else the bed holds two notes */
function kbedPcs(ci) {
  const C = CH[ci],
    rp = (S.key + C.off) % 12,
    t = C.t || [0, 4, 7],
    band = [...new Set([...t, ...colourIntervals(ci)].map(i => ((i % 12) + 12) % 12))],
    rub = (a, b) => (((a - b) % 12) + 12) % 12 === 1 || (((b - a) % 12) + 12) % 12 === 1,
    free = i => !band.some(j => rub(i, j)),
    out = t
      .slice(0, 3)
      .map(i => i % 12)
      .filter(free);
  for (const i of band) if (out.length < 3 && !out.includes(i) && free(i)) out.push(i);
  return out.map(i => (rp + i) % 12);
}
/* 3 notes in KBED.lo..hi; from a held chord every voice takes the nearest tone still free (one voice per tone; with
   two tones for three voices one tone is doubled in another octave of the range, never in unison) */
function kbedVoice(ci, prev) {
  const pcs = kbedPcs(ci),
    used = new Set(),
    near = (pc, m) => {
      let best = null;
      for (let n = KBED.lo; n <= KBED.hi; n++)
        if (n % 12 === pc && !used.has(n) && (best == null || Math.abs(n - m) < Math.abs(best - m))) best = n;
      return best;
    },
    take = (pc, m) => {
      const n = near(pc, m) ?? near(pc, m + 12) ?? m;
      used.add(n);
      return n;
    };
  if (!prev) return pcs.map(pc => take(pc, 58)).sort((a, b) => a - b);
  const left = pcs.slice(),
    out = [];
  while (left.length < prev.length) left.push(pcs[left.length % pcs.length]);
  for (const m of prev) {
    let bi = 0;
    for (let k = 1; k < left.length; k++) {
      const a = near(left[k], m),
        b = near(left[bi], m);
      if (a != null && (b == null || Math.abs(a - m) < Math.abs(b - m))) bi = k;
    }
    out.push(take(left.splice(bi, 1)[0], m));
  }
  return out;
}
/* called by PLAY.keys every step the keys play. A new bow when nothing is held, a glide on a chord change, a longer
   hold at every bar line; the hold always runs to 2 16ths past the bar's end, so a bed left behind (keys dropped by
   a song block, playback stopped) dies within a bar */
const kbedPost = m => !NOTE_ONLY && MI && miPost(m);
/* the note log for the export and the lab, kept out of SOUNDING (see the header) */
function kbedLog(t, notes, len) {
  MT_NOSND = true;
  try {
    MT('keys', t, notes, len, 0.35);
  } finally {
    MT_NOSND = false;
  }
}
function kbedStep(x) {
  const B = KBED.cur;
  if (!kbedOn(x)) {
    if (B && B.till > x.t) {
      kbedPost({ t: x.t, ev: 'strOff', id: B.id });
      KBED.cur = null;
    }
    return;
  }
  /* live: a bed still held on this timeline (a new audio context starts its clock at 0 again: a bed from before is gone) */
  const ci = x.ci,
    live = B && B.till > x.t + x.d * 0.25 && x.t >= B.t0 - 0.01;
  if (live && B.ci === ci && x.bs !== 0) return;
  const len = (18 - x.bs) * x.d,
    t = x.t + x.sw /* no x.f(): the feel draws dice, and the bed must not move any other part's notes */,
    vel = kn('keys', 'vel', 1);
  if (!live) {
    const notes = kbedVoice(ci, null),
      id = 'kb' + ++KBED.id;
    kbedPost({
      t,
      ev: 'str',
      id,
      bus: 0,
      notes,
      a: 0.3,
      d: 1,
      s: 0.9,
      r: 0.55,
      reg: KBED.reg,
      gain: KBED.gain * vel,
      len,
      fall: 0,
      sw: 0,
      orc: 0
    });
    kbedLog(t, notes, len);
    KBED.cur = { id, ci, notes, t0: x.t, till: x.t + len };
    return;
  }
  if (B.ci !== ci) {
    const notes = kbedVoice(ci, B.notes);
    notes.forEach((m, i) => kbedPost({ t, ev: 'strMv', id: B.id, i, m, g: KBED.glide, len }));
    kbedLog(t, notes, len);
    B.ci = ci;
    B.notes = notes;
  } else B.notes.forEach((m, i) => kbedPost({ t, ev: 'strMv', id: B.id, i, m, g: 0.002, len }));
  B.till = x.t + len;
}
