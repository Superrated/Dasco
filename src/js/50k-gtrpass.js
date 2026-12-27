/* ---------- THE SIMPLIFICATION, STEP 6: THE GUITAR MIGRATES (2026-12-17) ----------
   Spec: the simplification spec (moves 3-4) + docs/archive/handoffs/handoff-next-chat-2026-12-18.md. Templates: 50j-basspass.js, 50i-strpass.js.
   Lab census before the pass (tools/lab/gtr_legal.mjs, 200 seeds, 22,529 guitar tones): under the law the guitar's
   dealt strokes are clean at the attack — 0 of 21,268 chop / ring / pop / line tones attack on a tone legal() calls
   illegal, and the CHANK CHORD GUARD (gtrGuard, v1.887) moved not one note in those 200 grooves. What is left is
   the fault gtrGuard cannot see, because it judges a pitch once, against the chord the figure was pitched from:
     - a RING struck on the last 8th or 16th of a bar keeps ringing over the bar line into the next chord, and a
       tone of the old chord that the new chord does not have rings on against it (21 tones in 7 of 200 grooves:
       OFFBEAT RING, CHOP & RING, ROLLING THREES, PUSH THE ONE, UPSTROKES).

   THE PASS. chankHit is the guitar's funnel. For the dealt strokes of PLAY.chank (strokes, fills, the single-note
   figure — the call sites that used gtrGuard) it hands the pass the pitches that will SOUND, after the register
   fold, and the stroke's ring length, and the pass judges every tone at every step it rings against the chord
   track (hpassVerdict: legal() + the flourish turn window's benefit of the doubt):
     - illegal at its attack, and legal in the chord that arrives within two steps: an ANTICIPATION. Stays;
     - illegal at its attack otherwise: the tone steps a semitone onto a spelled tone (gtrGuard's own move, down
       first), else to the nearest tone the law allows within a tone; a landing the stroke already holds drops
       the tone instead (a stroke never loses its last tone);
     - legal at its attack, illegal where it rings (ring strokes and line notes only — a muted chop does not
       ring): the stroke is muted at that change. A guitar cannot slide one string of a ringing chord; the hand
       comes down on the one.
   This replaces gtrGuard at those call sites: one law, read from the track, for the whole life of the stroke.

   GATES, ABSOLUTE. The call sites only ask for the pass behind mayAlterPat('chank') / mayAlter(e), exactly where
   they asked for gtrGuard: a locked or MINE-owned guitar and a user's own event are never judged. The band devices
   keep their old path, gtrGuard included: the synergy band hit, the flourish figures, the synergy answer, the
   guitar double of the bass (the bass pass owns that pitch) and the ghost scratches. Emissions outside a scheduled
   step (previews) never see the pass (KPASSCTX is armed per step). CLEANUP STAGE 2 (2026-12-20): GTRPASS_OLD
   and the gtrGuard-at-the-call-sites restore are deleted — the pass is the only path for dealt strokes.
   gtrGuard itself stays: the band devices (50b/50c and the line/pedal post in 50-sequencer) use it by design.
   NAMED, not smoothed: no semitone-neighbour test here — rubGuard / secVoice own the guitar's inter-part brief in
   chankHit, after the pass, as before. Deterministic: no dice are drawn here. */
function gpassLog(rec) {
  try {
    if (typeof window !== 'undefined' && Array.isArray(window.__gpassLog)) window.__gpassLog.push(rec);
  } catch (e) {
    /* the log is an instrument, never load-bearing */
  }
}
/* THE PASS for one guitar stroke. t: attack time; notes: the pitches that will sound (after the register fold);
   kind: the stroke kind chankHit got; lenSec: its explicit ring length, if any. Returns null (the stroke plays as
   handed over) or {notes, cut}: cut = seconds from the attack at which the stroke is muted (null: it rings out). */
function gtrPassStroke(t, notes, kind, lenSec) {
  if (!KPASSCTX || !Array.isArray(notes) || !notes.length || kind === 'g') return null;
  const ctx = KPASSCTX,
    d = ctx.d;
  if (!(d > 0)) return null;
  if (t < ctx.t - 0.05 || t > ctx.t + 1.5 * d) return null; /* not an emission of the step being scheduled */
  const aF = ctx.v + (t - ctx.t) / d,
    s0 = Math.round(aF),
    e0 = chordAt(s0);
  if (!e0 || e0.ci == null) return null;
  let seam = null;
  for (let A = s0 + 1; A <= s0 + 2; A++)
    if (chordAt(A).ci !== e0.ci) {
      seam = A;
      break;
    }
  const pc = q => ((Math.round(q) % 12) + 12) % 12,
    out = [];
  let acted = false;
  for (const m of notes) {
    if (!isFinite(m) || hpassVerdict(s0, m) !== 'illegal' || (seam != null && hpassVerdict(seam, m) !== 'illegal')) {
      out.push(m);
      continue;
    }
    const alt = hpassWindow(s0) ? hpassAltEntry(s0) : null,
      ok = q => hpassIn(e0, q) !== 'illegal' && !(alt && hpassIn(alt, q) === 'illegal');
    let q = [m - 1, m + 1].find(x => e0.spelled.includes(pc(x)) && ok(x));
    if (q == null) q = [m - 1, m + 1, m - 2, m + 2].find(ok);
    acted = true;
    if (q == null || notes.includes(q) || out.includes(q)) {
      gpassLog({ kind: 'drop', cls: 'attack', step: s0, from: m });
      continue;
    }
    gpassLog({ kind: 'move', cls: 'attack', step: s0, from: m, to: q });
    out.push(q);
  }
  if (!out.length) return null; /* a stroke never loses its last tone: it plays as handed over */
  /* the ring: only strokes that ring are judged past their attack (ring strokes, and line notes with a length) */
  const ring = kind === 'R' || kind === 'r' || kind === true,
    L = ring ? (lenSec > 0 ? lenSec : 0.22) / d : kind === 'l' && lenSec > 0 ? lenSec / d : 0;
  let cut = null;
  if (L > 0) {
    const lastA = Math.ceil(aF + L - 0.25) - 1;
    for (let A = s0 + 1; A <= lastA && cut == null; A++)
      if (out.some(m => isFinite(m) && hpassVerdict(A, m) === 'illegal')) {
        cut = Math.max(0.5, A - aF) * d;
        gpassLog({ kind: 'cut', cls: 'held', step: A, at: s0 });
      }
  }
  if (!acted && cut == null) return null;
  return { notes: out, cut };
}
