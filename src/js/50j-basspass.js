/* ---------- THE SIMPLIFICATION, STEP 5: THE BASS MIGRATES (2026-12-17) ----------
   Spec: the simplification spec (moves 3-4) + docs/archive/handoffs/handoff-next-chat-2026-12-18.md. Templates: 50h-hookpass.js, 50i-strpass.js.
   Lab census before the pass (tools/lab/bass_legal.mjs, 200 seeds, 9,859 bass notes): the bass is the cleanest
   part under the law — 4.75% of its notes attack on a tone legal() calls illegal, and almost all of those are the
   approach vocabulary Wim's ear ruled FREE (2026-12-15: the chord check lost both exhibits). What is left:
     - the sequencer styles (MOOG / PULSE: one fixed shape moved with the chord root) put the shape's third or
       seventh on a chord that has the other one, on a long note, while the keys play the chord's own;
     - written long figure tones that miss the sounding chord (STRUT / FUNK / EVOLVING, a handful);
     - a long note held over a change (the open item of v1.846: "split long held bass notes at a chord change like
       hook/strings do").
   And bassNote's first pitch operation was chordFix against S.ciNow — the private table step 3 convicted on the
   hook path (a scale note a semitone from an out-of-scale chord tone becomes that tone; it knows nothing of
   colour, of the line, or of a pushed note that already belongs to the next chord).

   THE PASS. bassNote is the bass's funnel. With the pass on it hands over the pitch that will SOUND and its
   sounding length, and the pass judges the tone at every step it rings against the chord track (hpassVerdict:
   legal() + the flourish turn window's benefit of the doubt):
     - illegal at its attack, and legal in the chord that arrives within two steps: an ANTICIPATION (the pushed
       note). It stays, and is judged from the change on;
     - illegal at its attack and short (a written length of one step): a figure tone, FREE by Wim's ruling. Stays;
     - illegal at its attack and long: it moves to the nearest chord tone proper (root, third, fifth, seventh —
       CH.t; the bass states the chord, so a ninth is not a landing while a third is as near), down on a tie;
       only when no chord tone lies within two semitones, to the nearest tone the law allows;
     - legal at its attack, illegal where it rings: the continuation is re-voiced at the change with a slide (one
       note, one pluck), or — when less than three quarters of a step is left — the note ends there.
   This replaces chordFix for every tone the pass judges. NAMED, not smoothed: no semitone-neighbour test — the
   bass is the reference the other parts' passes are judged against, it does not step aside for them.

   GATES, ABSOLUTE (null = the old path, chordFix included, note for note):
     - a locked / MINE-owned bass (mayAlterPat), an own-written line (spec.own / ownN), a fixed, anchored, locked
       or AUTO-pinned event (mayAlter, e.auto), FOLLOW OFF / HOME, and the bass before chords are picked
       (bassFollows(): it holds the first chord by design);
     - the approach vocabulary (e.ap, e.ln, e.lnTo, the generated step-14 approach) and ghosts: FREE;
     - raw emissions (o.raw): the band hit, the turnaround walk, the flourish figures, the song's end hit — the
       whole-band next-chord devices bassChkTone's note already names as not the bass's to re-voice alone;
     - pedal bars (bassPedalBar: the bass plays the home chord under the moving chords on purpose), and the last
       beat of the bar before one;
     - emissions outside a scheduled step (previews, PLAY IN, the strip): KPASSCTX is armed per step.
   CLEANUP STAGE 2 (2026-12-20): BASSPASS_OLD and the chordFix-only path it restored are deleted — the pass is the only bass path (chordFix remains the funnel fallback for the notes the pass leaves alone).

   THE DOUBLES. The guitar double, UNISON RIFF and the bass-made hooks read the bass pitch from PLAY.bass, not
   from the funnel. The pass reports the attack move in BPASS_MV, and PLAY.bass hands the moved pitch on, so a
   double never plays the note the bass just left.
   Deterministic: no dice are drawn here. */
let BPASS_MV = 0; /* semitones the pass moved the attack of the last judged emission (0: as dealt) */
function bpassLog(rec) {
  try {
    if (typeof window !== 'undefined' && Array.isArray(window.__bpassLog)) window.__bpassLog.push(rec);
  } catch (e) {
    /* the log is an instrument, never load-bearing */
  }
}
/* the nearest landing for a bass tone at absolute step A: a chord tone proper within two semitones first (down on
   a tie), then the nearest tone the law allows; in the turn window a landing must be legal under both chords */
function bpassLanding(A, cur) {
  const e = chordAt(A),
    alt = hpassWindow(A) ? hpassAltEntry(A) : null;
  if (!e || e.ci == null || !CH[e.ci]) return null;
  const pc = q => ((Math.round(q) % 12) + 12) % 12,
    own = CH[e.ci].t.map(iv => pc(e.root + iv)),
    ok = q => hpassIn(e, q) !== 'illegal' && !(alt && hpassIn(alt, q) === 'illegal');
  for (let dist = 1; dist <= 2; dist++) for (const q of [cur - dist, cur + dist]) if (own.includes(pc(q)) && ok(q)) return q;
  for (let dist = 1; dist <= 6; dist++) for (const q of [cur - dist, cur + dist]) if (ok(q)) return q;
  return null;
}
/* THE PASS for one bass emission. t: attack time; m: the pitch that will sound; lenSec: its sounding length; o:
   bassNote's options (the pattern event itself for a line note). Returns null (the funnel fallback decides) or segments
   [{off (steps), m, len (seconds)}]. */
function bassPassSegs(t, m, lenSec, o) {
  if (!KPASSCTX || !isFinite(m) || !(lenSec > 0)) return null;
  o = o || {};
  if (o.raw || o.ghost || o.auto || o.ap != null || o.ln || o.lnTo != null || !mayAlter(o)) return null;
  if (!mayAlterPat('bass') || ['off', 'home'].includes(followMode('bass'))) return null;
  if (!bassFollows() && !VB) return null;
  const sp = S.players.bass && S.players.bass.spec;
  if (ownHeld(sp)) return null;
  const ctx = KPASSCTX,
    d = ctx.d;
  if (!(d > 0)) return null;
  if (t < ctx.t - 0.05 || t > ctx.t + 1.5 * d) return null; /* not an emission of the step being scheduled */
  const s0 = Math.round(ctx.v + (t - ctx.t) / d),
    bar = Math.floor(s0 / 16),
    bs = ((s0 % 16) + 16) % 16;
  if (bassPedalBar(bar) || (bs >= 12 && bassPedalBar(bar + 1))) return null;
  const e0 = chordAt(s0);
  if (!e0 || e0.ci == null) return null;
  const L = lenSec / d,
    lastA = Math.ceil(s0 + L - 0.25) - 1, /* a tail of under a quarter step is not a step it rings */
    short = o.len != null ? o.len <= 1 : L <= 1.3;
  let cur = m,
    from = s0 + 1;
  if (hpassVerdict(s0, m) === 'illegal') {
    let seam = null;
    for (let A = s0 + 1; A <= s0 + 2; A++)
      if (chordAt(A).ci !== e0.ci) {
        seam = A;
        break;
      }
    if (seam != null && hpassVerdict(seam, m) !== 'illegal') {
      bpassLog({ kind: 'anticipation', step: s0, from: m });
      from = seam + 1;
    } else if (short) {
      bpassLog({ kind: 'free', step: s0, from: m });
      return [{ off: 0, m, len: lenSec }];
    } else {
      const q = bpassLanding(s0, m);
      if (q == null) return [{ off: 0, m, len: lenSec }]; /* no landing: a wrong bass note beats a hole in the bass */
      bpassLog({ kind: 'move', cls: 'attack', step: s0, from: m, to: q });
      cur = q;
      BPASS_MV = q - m;
    }
  }
  /* THE LONG RUB (seamRub, 00-core.js): a held 7th under a root the band holds. A long one takes the root itself, a shorter one is played
     short: it stays the passing note it is */
  if (cur === m && seamColour(cur, e0.ci)) {
    const o = seamRub('bass', t, cur, lenSec, d);
    if (o != null) {
      const up = cur + ((((o - cur) % 12) + 12) % 12 === 1 ? 1 : -1);
      if (L > 3 && !seamColour(up, e0.ci)) {
        bpassLog({ kind: 'move', cls: 'seam', step: s0, from: m, to: up });
        cur = up;
        BPASS_MV = up - m;
      } else {
        bpassLog({ kind: 'cut', cls: 'seam', step: s0, from: m });
        return [{ off: 0, m, len: 1.4 * d }];
      }
    }
  }
  const segs = [];
  let segK = 0;
  for (let A = Math.max(from, s0 + 1); A <= lastA; A++) {
    if (hpassVerdict(A, cur) !== 'illegal') continue;
    const k = A - s0,
      q = L - k < 0.75 ? null : bpassLanding(A, cur);
    segs.push({ off: segK, m: cur, len: (k - segK) * d });
    if (q == null) {
      bpassLog({ kind: 'cut', cls: 'held', step: A, from: cur });
      return segs;
    }
    bpassLog({ kind: 'move', cls: 'held', step: A, from: cur, to: q });
    cur = q;
    segK = k;
  }
  segs.push({ off: segK, m: cur, len: (L - segK) * d });
  return segs;
}
