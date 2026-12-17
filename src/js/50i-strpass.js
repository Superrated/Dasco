/* ---------- THE SIMPLIFICATION, STEP 4: THE STRINGS MIGRATE — THE HIGH LINE (2026-12-17) ----------
   Spec: the simplification spec (moves 3-4) + the handover brief "STRINGS MIGRATION" (the CREEP specimen:
   strFollow judged MODEL pitches — its own strLeadTo outputs — while hsNote's chordFix bent the sounded
   pitch a semitone, so the books said "legal" while a B5 rang unjudged into Dm9; and re-posts were never
   registered as voices of their own). Template: 50h-hookpass.js.

   THE PASS (high line). hsNote is the strings line's funnel: written line notes, runs, drips, falls, the
   counter melody, verse lines and the follow re-posts all commit there. With the pass on, hsNote hands the
   pass the pitch that will SOUND (written pitch + OCTAVE) and its sounding length, and the pass judges that
   tone at EVERY step it rings against the chord track (legal(): spelled ∪ the colour grammar):
     - illegal at its attack: a short note (≤ 1 step) stepping off the previous settled line tone by a tone
       or less is PASSING and stays; anything else moves to the nearest spelled/colour tone (the smaller move
       wins, down on a tie — strings resolve down), never onto a semitone neighbour another part holds;
     - legal at its attack but illegal where it rings (the held-over-the-change fault): the continuation is
       re-voiced at the change with a slide (one bow, as strFollow did) or the note ends there;
     - the strings × hook seam: a held tone (> 1 step) that would ring a semitone (pitch class, within two
       octaves) from a hook tone already scheduled at that step is treated the same way — the strings move.
   This replaces chordFix in hsNote (a private table: CH.v with a scale filter) and strFollow's re-posts for
   high-line notes (strFollow skips 'hs' entries while the pass is on: the pass already planned each note's
   whole life, so the voice that rings is the voice that was judged). Re-voiced continuations are exempt
   from the pedal-vs-pedal rule (it was written for new long notes, not corrections — evidence (iii)).

   CHORD REFERENCE. The strings' own rules are kept: a passing chord (CH[14]) is skipped (the strings hold
   their chord and move on the real change), and in the flourish turn window the strings keep the bar's slot
   chord (TURN SEAM FIX 2) — a tone there is acted on only when illegal under BOTH the track and the bar's
   chord, and a landing must be legal under both.

   GATES, ABSOLUTE. mayAlterPat('hstr') (a locked / MINE-owned strings part), FOLLOW OFF/HOME, and raw notes
   (the doubled bass, RUN-UP climbs — figures computed from a played pitch) keep their old path exactly.
   The CREEP lift (raw 'lift') is kept as dealt unless CREEPLIFT_LAND (Wim, 2026-12-17: the lift decision is
   parked). Emissions outside a scheduled step (previews) never see the pass (KPASSCTX is armed per step).
   STRPASS_OLD restores chordFix + strFollow re-posts: the v1.897 strings line, note for note.

   NOT YET (named): the held chord voices (strHeld → keysNote with forceStr/swell, moved by strFollow's
   strMv glides) are the next half of this step; their moves are not recorded in the note log yet (MT keeps
   the struck pitches), which is why the lab's "strings held over a change" over-counts them.
   Deterministic: no dice are drawn here. */
let STRPASS_OLD = false;
let CREEPLIFT_LAND = false;
/* the line so far: the last settled high-line tone (for the passing rule); reset when time runs backwards */
let SPASSLINE = { t: -9, m: null, ok: false, s: -99 };
function spassLog(rec) {
  try {
    if (typeof window !== 'undefined' && Array.isArray(window.__spassLog)) window.__spassLog.push(rec);
  } catch (e) {
    /* the log is an instrument, never load-bearing */
  }
}
/* the strings' chord at absolute step A: a passing chord keeps the chord before it */
function spassEntry(A) {
  let e = chordAt(A);
  for (let k = 1; e && e.ci === 14 && k <= 16; k++) e = chordAt(A - k);
  return e;
}
function spassVerdict(A, m) {
  const v = hpassIn(spassEntry(A), m);
  if (v !== 'illegal' || !hpassWindow(A)) return v;
  return hpassIn(chtrackEntry(slotAt(Math.floor(A / 16))), m) === 'illegal' ? 'illegal' : 'window';
}
/* another part's held tone sounding at time tX a semitone (pitch class) from m, within two octaves */
function spassNeighbourAt(tX, m, onlyLead) {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  for (const q of SOUNDING) {
    if (q[0] === 'hstr' || q[0] === 'drums' || q[0] === 'perc') continue;
    if (onlyLead && q[0] !== 'lead') continue;
    if (!(q[1] <= tX + 0.03 && q[2] > tX + 0.005)) continue;
    const dpc = Math.abs((((Math.round(q[3]) % 12) + 12) % 12) - pc);
    if ((dpc === 1 || dpc === 11) && Math.abs(q[3] - m) <= 25) return q[3];
  }
  return null;
}
/* THE PASS for one high-line emission. t: attack time; m: the pitch that will sound; lenSec: its sounding
   length; raw: hsNote's raw argument; fol: FOLLOW OFF/HOME. Returns null (the old path decides), [] (the
   note drops whole) or segments [{off (steps), m, len (seconds)}]. */
function strPassLine(t, m, lenSec, raw, fol) {
  if (STRPASS_OLD || !KPASSCTX || !isFinite(m) || fol) return null;
  if (raw && !(raw === 'lift' && CREEPLIFT_LAND)) return null;
  if (!mayAlterPat('hstr')) return null;
  const ctx = KPASSCTX,
    d = ctx.d;
  if (!(d > 0) || !(lenSec > 0)) return null;
  if (t < ctx.t - 0.05 || t > ctx.t + 17.5 * d) return null; /* not an emission of the step being scheduled */
  const aF = ctx.v + (t - ctx.t) / d,
    s0 = Math.round(aF);
  if (Math.abs(aF - s0) > 0.51) return null;
  const e0 = spassEntry(s0);
  if (!e0 || e0.ci == null) return null;
  const L = lenSec / d,
    lastA = Math.ceil(s0 + L) - 1;
  if (t < SPASSLINE.t - 0.05) SPASSLINE = { t: -9, m: null, ok: false, s: -99 };
  const prev = SPASSLINE.m,
    prevOk = SPASSLINE.ok && prev != null && s0 - SPASSLINE.s <= 16;
  const bad = (A, q, held) => {
    if (spassVerdict(A, q) === 'illegal') return true;
    return held && spassNeighbourAt(t + (A - s0) * d, q, true) != null; /* the strings × hook seam */
  };
  const landing = (A, cur) => {
    const tA = t + (A - s0) * d,
      win = hpassWindow(A),
      alt = win ? chtrackEntry(slotAt(Math.floor(A / 16))) : null;
    for (let dist = 1; dist <= 7; dist++)
      for (const q of [cur - dist, cur + dist]) {
        if (hpassIn(spassEntry(A), q) === 'illegal') continue;
        if (alt && hpassIn(alt, q) === 'illegal') continue;
        if (spassNeighbourAt(tA, q, false) != null) continue;
        return q;
      }
    return null;
  };
  let cur = m,
    acted = false;
  const held = L > 1;
  if (bad(s0, m, held)) {
    if (!held && prevOk && Math.abs(m - prev) <= 2 && spassVerdict(s0, m) === 'illegal') {
      spassLog({ kind: 'passing', step: s0, from: m });
      SPASSLINE = { t, m: prev, ok: true, s: s0 };
      return [{ off: 0, m, len: lenSec }];
    }
    const q = landing(s0, m);
    if (q == null) {
      spassLog({ kind: 'drop', cls: 'attack', step: s0, from: m });
      return [];
    }
    spassLog({ kind: 'move', cls: 'attack', step: s0, from: m, to: q });
    cur = q;
    acted = true;
  }
  const segs = [];
  let segK = 0;
  for (let A = s0 + 1; A <= lastA; A++) {
    if (!bad(A, cur, true)) continue;
    const q = landing(A, cur);
    segs.push({ k0: segK, k1: A - s0, m: cur });
    if (q == null) {
      spassLog({ kind: 'drop', cls: 'held', step: A, from: cur });
      SPASSLINE = { t, m: segs[0].m, ok: true, s: s0 };
      return segs.map(sg => ({ off: sg.k0, m: sg.m, len: (sg.k1 - sg.k0) * d }));
    }
    spassLog({ kind: 'move', cls: 'held', step: A, from: cur, to: q });
    cur = q;
    segK = A - s0;
    acted = true;
  }
  segs.push({ k0: segK, k1: L, m: cur });
  SPASSLINE = { t, m: segs[0].m, ok: true, s: s0 };
  if (!acted) return [{ off: 0, m, len: lenSec }];
  return segs.map(sg => ({ off: sg.k0, m: sg.m, len: (sg.k1 - sg.k0) * d }));
}
