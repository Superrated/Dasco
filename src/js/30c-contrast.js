/* ---------- CONTRAST IN A SONG (roadmap phase 1, 2026-12-24) ----------
   Measured on six exported songs: verse and hook sat about 1 dB apart, and the last PEAK was exactly as loud and as full as the first. Two stamps on
   the plan, so the tiles and the player read the same thing; the player's side is contrastBar / contrastStep below. No written note changes.

   A SMALLER VERSE (b.vsm, 0..1): VERSE waits with the guitar until halfway, the closed hats step back, the open hats go, the bass sits behind a soft
     filter that opens in the last bar, so the hook block feels like an arrival. VERSE B has half of it and keeps its guitar.
   THE LAST PEAK (b.big): only the last PEAK of a song that has more than one. A second clap on the backbeat, a tambourine on the offbeats, the hook
     wider, and one high string note over every two bars. None of these is heard before it.

   User tile edits still win (blkApply runs after contrastPlan). Flags for the blind tests in the chat. */
let VSMALL_OFF = true,
  LASTPEAK_OFF = true;
function lastPeak(k, v) {
  if (k !== 6 || !v) return false;
  const n = songOrder().filter(q => q === 6).length;
  return n > 1 && v === n - 1;
}
function contrastPlan(P, k, v) {
  if (!VSMALL_OFF && (k === 2 || k === 3))
    P.forEach(b => {
      if (b.hush || b.solo || b.bandStop) return;
      b.vsm = k === 2 ? 1 : 0.5;
      /* the guitar joins halfway, unless the bar would be left with too few players */
      if (k === 2 && b.i < 4 && b.parts.includes('chank') && b.parts.length >= 4 && !P[0].solo) b.parts = b.parts.filter(p => p !== 'chank');
    });
  /* the last PEAK is big; the ones before it are held back a little (b.held), so there is room above them */
  if (!LASTPEAK_OFF && k === 6) {
    const last = lastPeak(k, v),
      more = songOrder().filter(q => q === 6).length > 1;
    P.forEach(b => (last ? (b.big = 1) : more && (b.held = 1)));
  }
}
/* the band's level in this bar (lvlVel, 50c-synergy.js: the drums and the band follow it): -3.5 dB in VERSE, -1 dB in a PEAK that is not the last */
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
    M.leadWide.gain.setTargetAtTime(big ? 0.62 : 0.34, t, 0.2);
    M.leadWide._big = big;
  }
}
function contrastStep(x) {
  const b = x.b;
  if (!x.track || !b || !b.big || b.hush || b.roll || b.halfTime) return;
  const t = x.t + x.sw;
  if (x.on('drums') && !b.hatsOnly && !b.kickOnly) {
    if (x.bs % 8 === 4) clap(t + 0.012, 0.85, x.bs === 4 ? -0.35 : 0.35);
    if (x.bs % 4 === 2) tamb(t, 0.85);
  }
  if (x.bs === 0 && b.i % 2 === 0 && x.on('hstr') && !(S.show && S.show.own.hstr)) {
    const m = flTarget(x.ci, 86);
    /* over both bars when the next chord likes it too */
    runLift(x.t, 14 * x.d, 1.6);
    hsNote(x.t, m - voiceOct('hstr'), (flSafe(m, x.nci ?? slotAt(x.bar + 1)) === m ? 30 : 15) * x.d, 0, 0.85);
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
