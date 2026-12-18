/* ---------- STRING VOICINGS (RECORD FIT stage 2, 2026-12-18; lane docs/handoffs/record-fit.md) ----------
   RECORD FIT: where the records voice a string line in two or three parts (a third or a sixth under the tune, a chord
   tone under that), Dasco's line cards play one note. A written line note of an 8th or longer now brings one chord tone
   under it, a quarter or longer a second one under that. Pads, swells and stabs (the chord voices, 50i-strpass.js
   strChordPlan) stay as they are; so do pedals (ped), the AUTO ⚓ notes, trills, runs (16ths), MOTION's moving notes
   and the CREEP lift: those are single lines on purpose.
   An under tone is only taken when it is a spelled chord tone at EVERY step it rings (spassEntry: the chord track, the
   turn window included), the ANSWER step's fitter has no clash with it (ansFitClash), no other part holds a note a
   semitone from it, it does not rub a colour of the chord (strVoxRubs), and it stays at or above STRVOX.floor. Otherwise the line plays alone, as before. Each under tone
   rides hsNote like the line, so the strings pass and the note log see it.
   STRVOX_OFF = the lines as before (reset by tnResetAB). */
let STRVOX_OFF = false;
const STRVOX = {
  ivs: [3, 4, 8, 9, 5] /* the first under tone: a third or a sixth below, else a fourth */,
  ivs2: [3, 4, 5] /* the second, under the first */,
  two: 2 /* steps: an 8th or longer gets one under tone */,
  three: 4 /* a quarter or longer gets two */,
  floor: 57 /* A3: nothing lower (STRINGS LOWER keeps the lines at C4 and up; an under voice may sit a third lower) */,
  vel: 0.6 /* the under voices' level against the line */
};
/* a chord tone a semitone from another tone of the chord (the root under a major 7th, the minor third under a 9th):
   the band's keys and guitar voice those colours, so an under voice there rubs (RECORD FIT, first try: strings clash +3 points) */
function strVoxRubs(E, q) {
  const pc = ((Math.round(q) % 12) + 12) % 12;
  return [...(E.spelled || []), ...(E.colour || [])].some(
    x => x !== pc && ((x - pc + 12) % 12 === 1 || (pc - x + 12) % 12 === 1)
  );
}
/* the under tones (written pitches, like m) for a line note at t, lenSec long; [] when none fits */
function strVoxUnder(t, m, lenSec) {
  if (STRVOX_OFF || STRPASS_OLD || !KPASSCTX || !isFinite(m) || !mayAlterPat('hstr')) return [];
  if (['off', 'home'].includes(followMode('hstr'))) return [];
  const ctx = KPASSCTX,
    d = ctx.d;
  if (!(d > 0) || !(lenSec > 0)) return [];
  const steps = lenSec / d;
  if (steps < STRVOX.two - 0.01) return [];
  const A0 = Math.round(ctx.v + (t - ctx.t) / d),
    n = Math.max(1, Math.min(64, Math.round(steps))),
    oct = voiceOct('hstr');
  const ok = q => {
    if (q + oct < STRVOX.floor) return false;
    for (let A = A0; A < A0 + n; A++) {
      const E = spassEntry(A);
      if (hpassIn(E, q + oct) !== 'spelled') return false;
      if (strVoxRubs(E, q + oct)) return false;
      if (ansFitClash(A, q + oct)) return false;
    }
    return spassNeighbourAt(t, q + oct, false) == null;
  };
  const pick = (top, ivs, not) => {
    for (const k of ivs) {
      const q = top - k;
      if (not.some(x => (((x - q) % 12) + 12) % 12 === 0)) continue; /* a new pitch class, not a doubling */
      if (ok(q)) return q;
    }
    return null;
  };
  const u1 = pick(m, STRVOX.ivs, [m]);
  if (u1 == null) return [];
  if (steps < STRVOX.three - 0.01) return [u1];
  const u2 = pick(u1, STRVOX.ivs2, [m, u1]);
  return u2 == null ? [u1] : [u1, u2];
}
/* the line note and its under voices, sounded. The under tones are worked out before the line sounds (so they are
   judged against the band, not against the line itself); the pass's memory of the line (SPASSLINE: a passing note
   follows the previous LINE note) is kept as the line left it. */
function strVoxNote(t, m, L, slide, v) {
  const ux = strVoxUnder(t, m, L);
  hsNote(t, m, L, slide, v);
  if (!ux.length) return [m];
  const keep = SPASSLINE;
  try {
    ux.forEach(u => hsNote(t, u, L, slide, (v ?? 1) * STRVOX.vel));
  } finally {
    SPASSLINE = keep;
  }
  return [m, ...ux];
}
