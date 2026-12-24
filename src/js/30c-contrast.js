/* ---------- CONTRAST IN A SONG (roadmap phase 1, 2026-12-24) ----------
   Measured on six exported songs: verse and hook sat about 1 dB apart, and the last PEAK was exactly as loud and as full as the first. Two stamps on
   the plan, so the tiles and the player read the same thing; the player's side is contrastBar / contrastStep below. No written note changes.

   A SMALLER VERSE (b.vsm, 0..1): the band and the hats step back, the bass sits behind a soft filter that opens in the last bar, so the hook block
     feels like an arrival. VERSE B has half of it.
   THE LAST PEAK (b.big): only the last PEAK of a song that has more than one. A second clap on the backbeat, a tambourine on the offbeats, the hook
     wider, and a high string chord that swells in. None of these is heard before it.

   User tile edits still win (blkApply runs after contrastPlan). Flags for the blind tests in the chat. */
let VSMALL_OFF = false,
  LASTPEAK_OFF = false; /* Wim, 2026-12-24: "B new yes" */
function lastPeak(k, v) {
  if (k !== 6 || !v) return false;
  const n = songOrder().filter(q => q === 6).length;
  return n > 1 && v === n - 1;
}
function contrastPlan(P, k, v) {
  if (!VSMALL_OFF && (k === 2 || k === 3))
    P.forEach(b => {
      if (b.hush || b.solo || b.bandStop) return;
      b.vsm = k === 2 ? 0.5 : 0.25; /* Wim, blind: "In between a and b would be best" (b = 1, and the guitar out until halfway) */
    });
  /* the last PEAK is big; the ones before it are held back a little (b.held), so there is room above them */
  if (!LASTPEAK_OFF && k === 6) {
    const last = lastPeak(k, v),
      more = songOrder().filter(q => q === 6).length > 1;
    P.forEach(b => (last ? (b.big = 1) : more && (b.held = 1)));
  }
}
/* the band's level in this bar (lvlVel, 50c-synergy.js: the drums and the band follow it): -1.6 dB in VERSE, -1 dB in a PEAK that is not the last */
const contrastVel = b => (!b ? 1 : b.vsm ? 1 - 0.33 * b.vsm : b.held ? 0.88 : b.big ? 1.05 : 1);
/* how much of a hat is left in this bar */
const vsmHat = (b, open) => (b && b.vsm ? 1 - (open ? 0.75 : 0.4) * b.vsm : 1);
function contrastBar(x) {
  const b = x.b,
    t = x.t;
  if (NOTE_ONLY || !x.track) return;
  if (M.bassMove && bassStyle() !== 'evolve') {
    const v = b && b.vsm ? b.vsm : 0;
    if (v || M.bassMove._vsm) {
      const f = M.bassMove.frequency,
        hz = v ? 20000 * Math.pow(900 / 20000, Math.sqrt(v)) : 20000;
      f.setTargetAtTime(hz, t, 0.05);
      /* the last bar opens it, on the way to the next block */
      if (v && b.i === 7) f.setTargetAtTime(6000, t + 8 * x.d, 4 * x.d);
      M.bassMove._vsm = v;
    }
  }
  const big = !!(b && b.big);
  if (M.leadWide && big !== !!M.leadWide._big) {
    M.leadWide.gain.setTargetAtTime(big ? 0.62 : 0.34, t, big ? 1.2 : 0.2);
    M.leadWide._big = big;
  }
}
function contrastStep(x) {
  const b = x.b;
  if (!x.track || !b || !b.big || b.hush || b.roll || b.halfTime) return;
  const t = x.t + x.sw;
  if (x.on('drums') && !b.hatsOnly && !b.kickOnly) {
    if (x.bs % 8 === 4) clap(t + 0.012, 0.85, x.bs === 4 ? -0.35 : 0.35);
    if (x.bs % 4 === 2) tamb(t, 0.85 * Math.min(1, (b.i * 16 + x.bs + 6) / 32)); /* fades in over two bars */
  }
  /* the high strings: the string ensemble, not the groove's own sound (its bow hissed over the peak: "too windy"), and they swell in over the first
     two bars instead of being there at once ("the transition into the strings was too abrupt") */
  if (x.bs === 0 && b.i % 2 === 0 && x.on('hstr') && !(S.show && S.show.own.hstr)) {
    const m = flTarget(x.ci, 84),
      two = flSafe(m, x.nci ?? slotAt(x.bar + 1)) === m,
      len = (two ? 31 : 15) * x.d,
      first = b.i === 0;
    MT('hstr', x.t, [m - 12, m], len, 0.6);
    if (!NOTE_ONLY && MI)
      miPost({ t: x.t, ev: 'str', bus: 1, notes: [m - 12, m], a: first ? len * 0.8 : 8 * x.d, d: 0.4, s: 0.95, r: 1.1, reg: 0.36, gain: first ? 0.36 : 0.55, len, fall: 0, sw: 1, orc: 0 });
  }
}
/* stop / a new song: everything back */
function contrastReset() {
  if (!ctx) return;
  if (M.bassMove && M.bassMove._vsm) {
    M.bassMove.frequency.setTargetAtTime(20000, ctx.currentTime, 0.05);
    M.bassMove._vsm = 0;
  }
  if (M.leadWide && M.leadWide._big) {
    M.leadWide.gain.setTargetAtTime(0.34, ctx.currentTime, 0.05);
    M.leadWide._big = false;
  }
}
