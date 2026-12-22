/* ---------- THE SIMPLIFICATION, STEP 2: THE KEYS MIGRATE — THE RESOLUTION PASS (2026-12-16) ----------
   Spec: ~/workspace/dasco-simplification/SPEC.md (moves 3-4 + the migration
   rule). Diagnosis: ~/workspace/dasco-keys-fault/REPORT.md. Step 1 built the
   shared core (50f-chordtrack.js: the step->chord track + legal()); this step
   is the first part migrated onto it, and the first step of the programme
   that changes a note.

   THE FAULT IT REPLACES. The keys player voices every chord correctly at the
   moment it is struck — and nothing ever looks at a keys tone again. Keys
   tones are held a lot, so a tone legal at its attack becomes a liar in three
   ways (the keys report's classes):
     M2 HOLD-THROUGH: a pad struck legally rings across the next chord change
        (above all into the bar-8 turnaround). The strings were cured of this
        by strFollow; the keys never got a change-time re-check at all.
     M3 HELD COLOUR: a voicing's colour tone (legal at its attack under the
        grammar) is held into a chord it no longer belongs to. The remedy is
        movement, never deletion of the colour idea: the attack segment is
        untouched; only the continuation moves.
     M1 ANTICIPATIONS: the designed pushes (the last-16th stab, the bar-4
        turn push, the synergy band hit) voice the NEXT chord early. They are
        judged under the index card's PASSING category — legal while they
        behave as pushes. The fault line is narrow: a next-chord tone that is
        illegal under the still-sounding chord AND sits a semitone from a
        tone another part is holding across the seam. Only that tone drops;
        the pushes' rhythm is never touched.

   THE PASS. In this app a plan exists only at emission: notes are final when
   the keys funnel (keysNote, 42-voices.js) commits them, after dealing,
   flourish and song-mode assembly have all had their say — so the funnel is
   where plan finalisation happens, and the pass sits there. For every keys
   emission it re-judges every tone at EVERY step the tone sounds (legal()
   against the chord track, never just the attack step):
     - a tone spelled/colour at its attack that turns illegal mid-life is
       RE-VOICED at the first illegal step: the emission is segmented there
       and the continuation moves to the nearest spelled/colour tone of the
       sounding chord (the strFollow rule-1 analogue), skipping a pitch the
       voicing already has there, and skipping any landing that would sit a
       semitone from a held tone of another part — if no clean landing
       exists, the continuation drops and the tone simply ends at the change;
     - an anticipation tone (the emission's o.ci is not the track's chord at
       its attack) is left alone unless it fails the M1 fault line above, in
       which case it drops whole;
     - a tone already illegal AT its attack (and not an anticipation) is
       observed, not acted on: attack-instant law stays with the funnel's
       existing guards (underHook / rubGuard / secVoice). This pass replaces
       only the re-check that was missing, nothing else.
   User material is absolute: mayAlterPat('keys') (a locked or MINE-owned
   keys part) and mayAlter (a written/anchored/locked event) both gate the
   pass off entirely. Emissions outside a scheduled step (MINE card previews,
   pack tasters) never see it: schedStep arms KPASSCTX for exactly the step
   it schedules and advance() clears it, so the pass can only ever run on
   plan emissions. CLEANUP STAGE 2 (2026-12-20): KEYPASS_OLD and the
   step-1 restore it switched to are deleted — the pass is the only keys
   path (Wim judged the pass itself in chat; it never had a TODAY item).

   THE FLOURISH WINDOW — the stated rule. The track cannot know S.flTurn at
   finalisation: flBar chooses the bar-8 turnaround (the second half of every
   8th bar turns to the V, chord 10) only when that bar starts. A tone
   attacked BEFORE that bar whose life crosses the window is therefore
   judged against BOTH candidate chords at window steps: it is acted on only
   when illegal under both, and a re-voice landing must be legal under both.
   Consequence, named not smoothed: a window tone that is illegal only under
   the chord that actually sounds is left ringing (the benefit of the doubt
   goes to the note, exactly once per 8 bars, for at most 8 steps). A tone
   attacked INSIDE the bar is judged normally — by then flBar has run, the
   track's fingerprint has absorbed the choice, and the track is the truth.

   WHAT STAYS, AND WHY. rubGuard and secVoice keep their inter-part brief
   (same-step contact between chord parts at the attack instant) — the drift
   map treats that brief separately from chord law, and this pass does not
   subsume it. underHook and the register fold are voicing shape, untouched.
   What the pass SUBSUMES is the thing that did not exist: any chord-law
   judgement of a keys tone after its attack step. No keys guard retires in
   this step, because the keys never had one to retire. */
/* the step being scheduled right now ({v: absolute step, t: its time, d: step
   seconds}); armed by schedStep after setCi, cleared by advance() — so it is
   live exactly while one step's emissions happen, and null everywhere else */
let KPASSCTX = null;
/* the bench log: every action the pass takes, with its class, so a census
   diff can prove each moved/dropped note was illegal at a sounding step.
   Inert unless a bench installs window.__kpassLog. */
function kpassLog(rec) {
  try {
    if (typeof window !== 'undefined' && Array.isArray(window.__kpassLog)) window.__kpassLog.push(rec);
  } catch (e) {
    /* the log is an instrument, never load-bearing */
  }
}
/* spelled / colour / illegal of a pitch inside one track entry — legal()
   without the passing rule: a held chord tone is never a passing note */
function kpassIn(entry, m) {
  if (!entry || entry.ci == null || !isFinite(m)) return 'illegal';
  const pc = ((Math.round(m) % 12) + 12) % 12;
  if (entry.spelled.includes(pc)) return 'spelled';
  if (entry.colour.includes(pc)) return 'colour';
  return 'illegal';
}
/* is absolute step A inside the undecided flourish window? (the second half
   of an 8th bar, the flourish not yet committed to it, no fixed turnaround) */
function kpassWindow(A) {
  if (S.turnaround) return false;
  const bar = Math.floor(A / 16);
  return A % 16 >= 8 && bar % 8 === 7 && S.flTurn !== bar;
}
/* the pass's verdict for a tone at absolute step A: legal()'s answer, with
   the window rule applied — 'window' means illegal on the track but legal on
   the V: not actionable, the note keeps the benefit of the doubt */
function kpassVerdict(A, m) {
  const v = legal(A, m);
  if (v !== 'illegal' || !kpassWindow(A)) return v;
  return kpassIn(chtrackEntry(10), m) === 'illegal' ? 'illegal' : 'window';
}
/* a held tone of another part sounding at time tX, a semitone (pitch class)
   from m within two octaves and a semitone — rubGuard's span. The neighbour
   the index card's fault clause names. Keys' own tones don't count: the
   doctrine's offenders are cross-part. */
function kpassNeighbourAt(tX, m) {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  for (const q of SOUNDING) {
    if (q[0] === 'keys' || q[0] === 'drums' || q[0] === 'perc') continue;
    if (!(q[1] <= tX + 0.03 && q[2] > tX + 0.005)) continue;
    const dpc = Math.abs((((Math.round(q[3]) % 12) + 12) % 12) - pc);
    if ((dpc === 1 || dpc === 11) && Math.abs(q[3] - m) <= 25) return q[3];
  }
  return null;
}
/* the same neighbour, overlapping any part of the span [t0, t1) */
function kpassNeighbourSpan(t0, t1, m) {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  for (const q of SOUNDING) {
    if (q[0] === 'keys' || q[0] === 'drums' || q[0] === 'perc') continue;
    if (!(q[1] < t1 - 0.005 && q[2] > t0 + 0.005)) continue;
    const dpc = Math.abs((((Math.round(q[3]) % 12) + 12) % 12) - pc);
    if ((dpc === 1 || dpc === 11) && Math.abs(q[3] - m) <= 25) return q[3];
  }
  return null;
}
/* THE RESOLUTION PASS for one keys emission. t/notes/lenSec are the funnel's
   final values (post guards, post length scaling); o is the emission's
   options (o.ci names the chord the voicing was built on, when the caller
   knows it). Returns null — emit exactly as dealt — or a list of segments
   [{off (steps from the attack), notes, len (seconds)}] that replaces the
   single emission. Deterministic: no dice are drawn here, so a flag flip
   never shifts a deal's random stream. */
function keysPassSegs(t, notes, lenSec, o) {
  if (!KPASSCTX || !Array.isArray(notes) || !notes.length) return null;
  if (o && (o.forceStr || o.swell)) return null; /* strings ride the funnel; they have strFollow */
  if (!mayAlterPat('keys') || !mayAlter(o)) return null; /* user / MINE material is never touched */
  const ctx = KPASSCTX,
    d = ctx.d;
  if (!(d > 0) || !(lenSec > 0)) return null;
  if (t < ctx.t - 0.05 || t > ctx.t + 17.5 * d) return null; /* not an emission of the step being scheduled */
  const aF = ctx.v + (t - ctx.t) / d,
    s0 = Math.round(aF);
  if (Math.abs(aF - s0) > 0.51) return null;
  const L = lenSec / d;
  if (!(L > 1)) return null; /* a tone of a step or less cannot hold; attack law is the funnel's */
  const e0 = chordAt(s0);
  if (!e0 || e0.ci == null) return null;
  const oCi = o && o.ci != null ? o.ci : null,
    anticip = oCi != null && oCi !== 14 && oCi !== e0.ci,
    lastA = Math.ceil(s0 + L) - 1; /* the last step the tones sound in */
  /* per-tone results: {segs: [{k0, k1, m}], acted} or {drop: true} (M1) */
  const results = [];
  let acted = false;
  /* what the voicing sounds at absolute step A, from the tones settled so
     far (tone i's own segments once processed, the dealt pitch before) */
  const pitchAt = (i, A) => {
    const r = results[i];
    if (!r) return notes[i];
    if (r.drop) return null;
    const sg = r.segs.find(s2 => A - s0 >= s2.k0 && A - s0 < s2.k1);
    return sg ? sg.m : null;
  };
  const takenAt = (self, A) => {
    const s = new Set();
    for (let j = 0; j < notes.length; j++) {
      if (j === self) continue;
      const p = pitchAt(j, A);
      if (p != null) s.add(p);
    }
    return s;
  };
  /* the landing for a tone that turns illegal at step A: the nearest pitch
     spelled/colour under the chord at A (under BOTH chords in the window),
     not already sounding in the voicing there, not landing on a held
     semitone neighbour of another part. null = no clean landing. */
  const landing = (A, cur, self) => {
    const e = chordAt(A),
      win = kpassWindow(A),
      ev = win ? chtrackEntry(10) : null,
      taken = takenAt(self, A),
      tA = t + (A - s0) * d;
    for (let dist = 1; dist <= 6; dist++)
      for (const q of [cur - dist, cur + dist]) {
        if (taken.has(q) || kpassIn(e, q) === 'illegal') continue;
        if (ev && kpassIn(ev, q) === 'illegal') continue;
        if (kpassNeighbourAt(tA, q) != null) continue;
        return q;
      }
    return null;
  };
  /* walk one tone from step s0+fromK with pitch m0 and class cls: segment it
     at every step where it turns illegal, re-voicing or ending it there */
  const walk = (i, m0, fromK, cls) => {
    const segs = [];
    let cur = m0,
      segK = fromK;
    for (let A = s0 + fromK + 1; A <= lastA; A++) {
      if (kpassVerdict(A, cur) !== 'illegal') continue;
      const q = landing(A, cur, i);
      segs.push({ k0: segK, k1: A - s0, m: cur });
      if (q == null) {
        kpassLog({ kind: 'drop', cls, step: A, from: cur, why: 'no clean landing at the change' });
        return { segs, acted: true };
      }
      kpassLog({ kind: 'move', cls, step: A, from: cur, to: q });
      cur = q;
      segK = A - s0;
      cls = kpassVerdict(A, cur) === 'colour' ? 'M3' : 'M2';
    }
    segs.push({ k0: segK, k1: L, m: cur });
    return { segs, acted: segs.length > 1 };
  };
  for (let i = 0; i < notes.length; i++) {
    const m = notes[i];
    if (!isFinite(m)) {
      results.push({ segs: [{ k0: 0, k1: L, m }], acted: false });
      continue;
    }
    if (anticip) {
      /* M1: find the seam — the first step where the voiced chord sounds */
      let seamK = Infinity;
      for (let A = s0 + 1; A <= lastA; A++)
        if (chordAt(A).ci === oCi) {
          seamK = A - s0;
          break;
        }
      const preEnd = Math.min(seamK, L);
      let bad = false;
      for (let A = s0; A < s0 + preEnd; A++)
        if (kpassVerdict(A, m) === 'illegal') {
          bad = true;
          break;
        }
      if (bad && kpassNeighbourSpan(t, t + preEnd * d, m) != null) {
        kpassLog({ kind: 'drop', cls: 'M1', step: s0, from: m, why: 'anticipation held against a semitone neighbour' });
        results.push({ drop: true });
        acted = true;
        continue;
      }
      if (seamK === Infinity || seamK >= L) {
        results.push({ segs: [{ k0: 0, k1: L, m }], acted: false }); /* never lands, or lands as it ends: as dealt */
        continue;
      }
      const vS = kpassVerdict(s0 + seamK, m);
      if (vS === 'illegal' || vS === 'window') {
        results.push({ segs: [{ k0: 0, k1: L, m }], acted: false }); /* the track still disagrees after the seam (window): benefit of the doubt */
        continue;
      }
      const rest = walk(i, m, seamK, vS === 'colour' ? 'M3' : 'M2');
      results.push({ segs: [{ k0: 0, k1: seamK, m }, ...rest.segs], acted: rest.acted });
      acted = acted || rest.acted;
      continue;
    }
    const v0 = kpassVerdict(s0, m);
    if (v0 === 'illegal') {
      /* attack-instant law is the funnel guards' brief, not this pass's:
         observed for the migration catalogue, never acted on */
      kpassLog({ kind: 'attack-illegal', cls: 'none', step: s0, from: m, why: 'illegal at its attack; left to the funnel guards' });
      results.push({ segs: [{ k0: 0, k1: L, m }], acted: false });
      continue;
    }
    if (v0 === 'window') {
      /* attacked inside the undecided window on the benefit of the doubt;
         its later steps are judged normally by the walk */
      const r = walk(i, m, 0, 'M2');
      results.push(r);
      acted = acted || r.acted;
      continue;
    }
    const r = walk(i, m, 0, v0 === 'colour' ? 'M3' : 'M2');
    results.push(r);
    acted = acted || r.acted;
  }
  if (!acted) return null;
  /* assemble the segments: the union of every tone's boundaries; each
     interval sounds the tones alive in it, at their settled pitches */
  const edges = new Set([0, L]);
  for (const r of results) if (r.segs) for (const sg of r.segs) (edges.add(sg.k0), edges.add(sg.k1));
  const es = [...edges].sort((a, b) => a - b),
    out = [];
  for (let j = 0; j + 1 < es.length; j++) {
    const k0 = es[j],
      k1 = es[j + 1];
    if (k1 - k0 < 1e-6) continue;
    const ns = [];
    results.forEach((r, i) => {
      if (r.drop) return;
      const sg = r.segs.find(s2 => k0 >= s2.k0 - 1e-9 && k0 < s2.k1 - 1e-9);
      if (sg) ns.push(sg.m);
    });
    if (ns.length) out.push({ off: k0, notes: ns.sort((a, b) => a - b), len: (k1 - k0) * d });
  }
  return out; /* possibly empty: every tone dropped — the emission sounds nothing */
}
