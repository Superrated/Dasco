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
   CLEANUP STAGE 2 (2026-12-20): STRPASS_OLD and the paths it restored (chordFix at the funnel, the strFollow re-posts in 50d) are deleted — the pass is the only strings path.

   PART 2 (below, "THE CHORD VOICES"): the held chord voices (strHeld → keysNote with forceStr/swell) ride the
   same pass: judged per tone at every step they ring, the moves posted as strMv glides and written to the note
   log (MT), strFollow skips the entries the pass planned. STRCH_OFF = part 1 only (the A/B for part 2).
   Deterministic: no dice are drawn here. */
let CREEPLIFT_LAND = false;
/* THE HELD RUB (2026-12-23, Wim's loops #5 and #17; 39 of 200 dealt grooves had a string note a half step or a 9th from another part). Two gaps:
   (1) heldAvoid was asked at the attack only: a long note that was fine in bar 1 rang on as an avoid note once the chord changed under it (a C# over
       a chord with a C, bars 3 and 7). Now it is asked again at every chord change the note rings through.
   (2) a string note of half a bar or longer on the ROOT of a chord with a major 7th: the bass and the chords keep stepping onto the 7th right
       under it. It takes another chord tone (the bass has the root).
   (3) a held note that is not in the chord as the band voices it, a half step UNDER one of its notes (the major 7th over a 6th chord): the guitar and
       the chords play that note right above it. At the attack and at every chord change.
   STRHOLD_OLD = as before. Written, pinned, locked and MUTATE notes never reach this (the pass's own gates). */
let STRHOLD_OLD = false;
function strRootRub(m, ci, L) {
  if (ci == null || !CH[ci] || !(L >= 8)) return false;
  const pc = ((Math.round(m) % 12) + 12) % 12;
  return pc === (((S.key + CH[ci].off) % 12) + 12) % 12 && chordNotes(ci, 48, true).some(q => (((q % 12) + 12) % 12) === (pc + 11) % 12);
}
function strUnderRub(m, ci, L) {
  if (ci == null || !CH[ci] || !(L >= 3.4)) return false;
  const pc = ((Math.round(m) % 12) + 12) % 12,
    ct = chordNotes(ci, 48, true).map(q => ((q % 12) + 12) % 12);
  return !ct.includes(pc) && ct.includes((pc + 1) % 12);
}
const strHoldBad = (A, m, ci, L) => !STRHOLD_OLD && (heldAvoid(m, ci, A, L) || strRootRub(m, ci, L) || strUnderRub(m, ci, L));
/* the nearest tone that is spelled in the chord, no avoid note, no root rub, free of the other parts and of the hook's plan */
function strHoldLand(A, cur, tA, L, taken) {
  const root = strRootRub(cur, (spassEntry(A) || {}).ci, L); /* off the root: onto the 3rd or the 5th */
  const e = spassEntry(A),
    alt = hpassWindow(A) ? chtrackEntry(slotAt(Math.floor(A / 16))) : null;
  for (let dist = 1; dist <= 7; dist++)
    for (const q of [cur - dist, cur + dist]) {
      if (hpassIn(e, q) !== 'spelled' || (alt && hpassIn(alt, q) === 'illegal') || (taken && taken.has(q))) continue;
      if (root && seamColour(q, e.ci)) continue;
      if (strHoldBad(A, q, e.ci, L) || spassNeighbourAt(tA, q, false) != null || ansFitClash(A, q)) continue;
      return q;
    }
  return null;
}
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
/* STRWIN_BOTH (2026-12-17, Wim unsure whether the strings should follow the turn): the third option. In the flourish
   turn window the strings keep the bar's chord (TURN SEAM FIX 2), so a held tone legal under the bar chord but
   illegal under the V the band turns to ('window') rang on against the band — 103 per 1,000 lab grooves. With the
   flag on, such a HELD tone is treated as wrong there: it moves to the nearest tone legal under BOTH chords (the
   landing rule already demands both inside the window), and with none close it ends. Attacks and short notes keep
   the window's benefit of the doubt. Off = TURN SEAM FIX 2 as shipped; A/B item str-turn-both. */
let STRWIN_BOTH = false;
function spassHeldBad(A, m) {
  const v = spassVerdict(A, m);
  return v === 'illegal' || (STRWIN_BOTH && v === 'window');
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
   length; raw: hsNote's raw argument; fol: FOLLOW OFF/HOME. Returns null (the funnel fallback decides), [] (the
   note drops whole) or segments [{off (steps), m, len (seconds)}]. */
function strPassLine(t, m, lenSec, raw, fol) {
  if (!KPASSCTX || !isFinite(m) || fol) return null;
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
    if (held ? spassHeldBad(A, q) : spassVerdict(A, q) === 'illegal') return true;
    if (held && ansFitClash(A, q)) return true; /* the answer fitter: no tone or semitone against the hook's plan */
    return held && spassNeighbourAt(t + (A - s0) * d, q, true) != null; /* the strings × hook seam */
  };
  const landing = (A, cur) => {
    const tA = t + (A - s0) * d,
      win = hpassWindow(A),
      alt = win ? chtrackEntry(slotAt(Math.floor(A / 16))) : null;
    /* the answer fitter on: a chord tone within a major third is taken before a nearer colour tone */
    const cf = ansFitOn('hstr');
    for (let pass = cf ? 0 : 1; pass < 2; pass++)
    for (let dist = 1; dist <= (pass ? 7 : 4); dist++)
      for (const q of [cur - dist, cur + dist]) {
        const vq = hpassIn(spassEntry(A), q);
        if (vq === 'illegal' || (!pass && vq !== 'spelled')) continue;
        if (alt && hpassIn(alt, q) === 'illegal') continue;
        if (spassNeighbourAt(tA, q, false) != null) continue;
        if (ansFitClash(A, q)) continue;
        return q;
      }
    return null;
  };
  /* FUN FIRST (50n-mutate.js): a registered MUTATE accident is the player's, not a fault — play it
     exactly as dealt (the as-is segment also keeps chordFix off it, as for any judged-clean tone) */
  if (typeof mutRegistered === 'function' && mutRegistered('hstr', s0, m)) {
    SPASSLINE = { t, m, ok: true, s: s0 };
    return [{ off: 0, m, len: lenSec }];
  }
  let cur = m,
    acted = false;
  const held = L > 1;
  /* THE LONG RUB (seamRub, 00-core.js): as the hook's */
  if (held && !bad(s0, m, held) && spassVerdict(s0, m) !== 'window' && (heldAvoid(m, e0.ci, s0, L) || (seamColour(m, e0.ci) && seamRub('hstr', t, m, lenSec, d) != null))) {
    let q = landing(s0, m);
    if (q != null && heldAvoid(q, e0.ci, s0, L)) q = spassNeighbourAt(t, m - 1, false) == null ? m - 1 : null;
    if (q != null && Math.abs(q - m) <= 2) {
      spassLog({ kind: 'move', cls: 'seam', step: s0, from: m, to: q });
      cur = q;
      acted = true;
    }
  } else if (bad(s0, m, held)) {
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
  if (held && spassVerdict(s0, cur) !== 'window' && !STRHOLD_OLD && (strRootRub(cur, e0.ci, L) || strUnderRub(cur, e0.ci, L))) {
    const q = strHoldLand(s0, cur, t, L);
    if (q != null) {
      spassLog({ kind: 'move', cls: 'rub', step: s0, from: cur, to: q });
      cur = q;
      acted = true;
    }
  }
  const segs = [];
  let segK = 0;
  for (let A = s0 + 1; A <= lastA; A++) {
    let q = null;
    if (!bad(A, cur, true)) {
      const e = spassEntry(A);
      if (e.ci === spassEntry(A - 1).ci || hpassWindow(A) || !strHoldBad(A, cur, e.ci, s0 + L - A)) continue;
      q = strHoldLand(A, cur, t + (A - s0) * d, s0 + L - A);
      if (q == null) continue; /* no better tone near: it rings on, as before */
    } else q = landing(A, cur);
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

/* ---------- PART 2: THE CHORD VOICES (held strings chords, 2026-12-17) ----------
   The held string chords (pads, swells, bowed hits, tremolo: strHeld → keysNote with forceStr/swell) were moved
   at changes by strFollow's strLeadTo — to the NEAREST CHORD NOTE of the new chord, judged by no law, and the
   note log kept only the struck pitches. With the pass on, every tone of a held voicing is judged like a keys
   tone (50g-keypass.js, the template) against the chord track at every step it rings:
     - a tone that turns illegal at a change moves to the nearest legal tone of the sounding chord (down on a
       tie), never onto a pitch the voicing already has, never onto a semitone neighbour another part holds;
       no clean landing: the tone ends there. A tone that stays legal (a common tone, a colour the grammar
       keeps) is NOT moved — the pass moves what is wrong, strLeadTo moved everything;
     - the voicing's own chord (o.sci) not being the track's chord at the attack is an anticipation (a swell
       started early, a push): left as dealt until the track reaches that chord, judged from there on;
     - the moves are posted as strMv glides at their steps (the MI engine; GLIDING PAD keeps its one-voice-at-a-time
       stagger, an 8th apart, smallest move first) and written to the note log, so the book says what rings;
       engines without strMv (and the Node plan) emit one segment per interval, like the keys pass;
     - strFollow skips the entries the pass planned (`planned`); a GLIDING PAD extension is judged per bar.
   Passing chords are skipped (spassEntry) and the flourish turn window keeps the benefit of the doubt (spassVerdict),
   as for the line. Gates: strfOn() (FOLLOW dev switch), followMode off/home, mayAlterPat('hstr'), L <= 1 step.
   NAMED, not smoothed: no strings x hook seam test for chord tones (rubGuard owns the attack; the seam is the
   line's); the stagger lets an illegal tone ring up to 2 x (voices - 1) steps after a change, as strFollow did. */
let STRCH_OFF = false;
let STRPLAN_LAST = null; /* the last chord emission the pass planned: {sid, finals} — strHeld reads it */
/* the plan for one held chord emission (or, cont, one bar of a held pad's extension: the tones are already
   sounding, so the first step is judged too). Returns null (emit as dealt) or
   {L, s0, tones: [{segs: [{k0, k1, m}]}], finals: [pitch at the end of each tone's life]} */
function strChordPlan(t, notes, lenSec, o, cont) {
  if (STRCH_OFF || !KPASSCTX || !Array.isArray(notes) || !notes.length) return null;
  if (!strfOn() || ['off', 'home'].includes(followMode('hstr')) || !mayAlterPat('hstr')) return null;
  const ctx = KPASSCTX,
    d = ctx.d;
  if (!(d > 0) || !(lenSec > 0)) return null;
  if (t < ctx.t - 0.05 || t > ctx.t + 17.5 * d) return null;
  const aF = ctx.v + (t - ctx.t) / d,
    s0 = Math.round(aF);
  if (Math.abs(aF - s0) > 0.51) return null;
  const L = lenSec / d;
  if (!(L > 1)) return null;
  const e0 = spassEntry(s0);
  if (!e0 || e0.ci == null) return null;
  const sci = o && o.sci != null ? o.sci : null,
    anticip = !cont && sci != null && sci !== 14 && sci !== e0.ci,
    stag = !!(o && o.sstag);
  /* a gliding pad is judged per bar: its extension (the next bar's plan) takes the change that follows */
  const lastA = Math.min(Math.ceil(s0 + L) - 1, stag ? s0 + 15 : 1e9);
  const results = [];
  let acted = false;
  const pitchAt = (i, A) => {
    const r = results[i];
    if (!r) return notes[i];
    const sg = r.segs.find(s2 => A - s0 >= s2.k0 && A - s0 < s2.k1);
    return sg ? sg.m : null;
  };
  const takenAt = (self, A) => {
    const set = new Set();
    for (let j = 0; j < notes.length; j++) {
      if (j === self) continue;
      const p = pitchAt(j, A);
      if (p != null) set.add(p);
    }
    return set;
  };
  const landing = (A, cur, self) => {
    const e = spassEntry(A),
      win = hpassWindow(A),
      alt = win ? chtrackEntry(slotAt(Math.floor(A / 16))) : null,
      taken = takenAt(self, A),
      tA = t + (A - s0) * d;
    const cf = ansFitOn('hstr'); /* the answer fitter on: a chord tone within a major third first */
    for (let pass = cf ? 0 : 1; pass < 2; pass++)
    for (let dist = 1; dist <= (pass ? 6 : 4); dist++)
      for (const q of [cur - dist, cur + dist]) {
        const vq = hpassIn(e, q);
        if (taken.has(q) || vq === 'illegal' || (!pass && vq !== 'spelled')) continue;
        if (alt && hpassIn(alt, q) === 'illegal') continue;
        if (spassNeighbourAt(tA, q, false) != null) continue;
        if (ansFitClash(A, q)) continue;
        return q;
      }
    return null;
  };
  const walk = (i, m0, fromK, first) => {
    const segs = [];
    let cur = m0,
      segK = fromK,
      moved = false;
    /* the answer fitter judges the attack too: a voice that would start against a held hook note lands at once */
    const atk = first || (fromK === 0 && ansFitClash(s0, m0));
    for (let A = s0 + fromK + (atk ? 0 : 1); A <= lastA; A++) {
      let q = null;
      if (!spassHeldBad(A, cur) && !ansFitClash(A, cur)) {
        const e = spassEntry(A);
        if (STRHOLD_OLD || A === s0 || e.ci === spassEntry(A - 1).ci || hpassWindow(A) || !(heldAvoid(cur, e.ci, A, s0 + L - A) || strUnderRub(cur, e.ci, s0 + L - A))) continue;
        q = strHoldLand(A, cur, t + (A - s0) * d, s0 + L - A, takenAt(i, A));
        if (q == null) continue;
      } else q = landing(A, cur, i);
      /* zero-length when it moves at the very first step: the stagger needs it */
      segs.push({ k0: segK, k1: A - s0, m: cur });
      moved = true;
      if (q == null) {
        spassLog({ kind: 'drop', cls: 'chord', step: A, from: cur });
        return { segs, acted: true };
      }
      spassLog({ kind: 'move', cls: 'chord', step: A, from: cur, to: q });
      cur = q;
      segK = A - s0;
    }
    segs.push({ k0: segK, k1: L, m: cur });
    return { segs, acted: moved };
  };
  for (let i = 0; i < notes.length; i++) {
    const m = notes[i];
    if (!isFinite(m)) {
      results.push({ segs: [{ k0: 0, k1: L, m }], acted: false });
      continue;
    }
    /* An anticipation (a voicing built on a chord the track has not reached) and a tone illegal at its attack
       (the funnel's law: rubGuard / secVoice own the attack instant) are both left as dealt AT THE ATTACK, and
       judged from the track's first change on, like any held tone. Until the lab run of 2026-12-17 they were left
       as dealt for their whole life: an early swell whose chord never came (strSwellEarly reads the pattern's
       chord, the track can differ) rang unjudged into the next chord — 16 of the 55 illegal holdovers in 300
       grooves. The excuse lasts until the chord moves, not longer. */
    const atkIllegal = !cont && !anticip && spassVerdict(s0, m) === 'illegal';
    if (anticip || atkIllegal) {
      if (atkIllegal) spassLog({ kind: 'attack-illegal', cls: 'chord', step: s0, from: m });
      let seamK = Infinity;
      for (let A = s0 + 1; A <= lastA; A++)
        if (spassEntry(A).ci !== e0.ci) {
          seamK = A - s0;
          break;
        }
      if (seamK >= L) {
        results.push({ segs: [{ k0: 0, k1: L, m }], acted: false });
        continue;
      }
      const rest = walk(i, m, seamK, true);
      if (!rest.acted) {
        results.push({ segs: [{ k0: 0, k1: L, m }], acted: false });
        continue;
      }
      results.push({ segs: [{ k0: 0, k1: seamK, m }, ...rest.segs.filter(sg => sg.k1 - sg.k0 > 1e-9 || sg.k0 > seamK)], acted: true });
      acted = true;
      continue;
    }
    const r = walk(i, m, 0, !!cont);
    results.push(r);
    acted = acted || r.acted;
  }
  if (!acted) return null;
  if (stag) {
    /* GLIDING PAD: the voices that move at one change go one after another, an 8th apart, the smallest move first */
    const at = {};
    results.forEach((r, i) =>
      r.segs.forEach((sg, b) => {
        if (!b || r.segs[b - 1].m === sg.m) return;
        (at[sg.k0] = at[sg.k0] || []).push({ i, b, mv: Math.abs(sg.m - r.segs[b - 1].m) });
      })
    );
    for (const K in at)
      at[K]
        .sort((a, b) => a.mv - b.mv || a.i - b.i)
        .forEach((x, rank) => {
          const sgs = results[x.i].segs,
            sh = 2 * rank;
          if (!sh || sgs[x.b].k1 - sgs[x.b].k0 <= sh + 1e-6) return;
          sgs[x.b].k0 += sh;
          sgs[x.b - 1].k1 += sh;
        });
  }
  const finals = results.map(r => (r.segs.length ? r.segs[r.segs.length - 1].m : null));
  return { L, s0, d, tones: results, finals };
}
/* the notes sounding in each interval of a plan (the union of every tone's boundaries) */
function strChordIntervals(plan) {
  const edges = new Set([0, plan.L]);
  for (const r of plan.tones) for (const sg of r.segs) (edges.add(sg.k0), edges.add(sg.k1));
  const es = [...edges].sort((a, b) => a - b),
    out = [];
  for (let j = 0; j + 1 < es.length; j++) {
    const k0 = es[j],
      k1 = es[j + 1];
    if (k1 - k0 < 1e-6) continue;
    const ns = [];
    plan.tones.forEach(r => {
      const sg = r.segs.find(s2 => k0 >= s2.k0 - 1e-9 && k0 < s2.k1 - 1e-9);
      if (sg) ns.push(sg.m);
    });
    if (ns.length) out.push({ off: k0, notes: ns.sort((a, b) => a - b), len: (k1 - k0) * plan.d });
  }
  return out;
}
/* the strMv posts of a plan for the voice id (and its octave-up twin): where a tone changes pitch, and where
   a tone ends. skipFirst: the pitch the voice already has at the start (a fresh emission) */
function strChordMoves(plan, t, id, twin, g) {
  const posts = [];
  plan.tones.forEach((r, i) => {
    r.segs.forEach((sg, b) => {
      if (!b || sg.k1 - sg.k0 < 1e-6 || r.segs[b - 1].m === sg.m) return;
      posts.push({ t: t + sg.k0 * plan.d, i, m: sg.m });
    });
    const end = r.segs.length ? r.segs[r.segs.length - 1].k1 : 0;
    if (end < plan.L - 1e-6) posts.push({ t: t + end * plan.d, i, m: plan.finals[i] /* was r.finals: a tone result has no finals, so a voice that ENDS (no clean landing) threw here; reached first by the answer fitter (v1.946) */, len: 0.05, end: true });
  });
  if (NOTE_ONLY || !MI) return;
  for (const p of posts) {
    miPost({ t: p.t, ev: 'strMv', id, i: p.i, m: p.m, g: p.end ? 0.02 : g, len: p.len });
    if (twin) miPost({ t: p.t, ev: 'strMv', id: id + 'h', i: p.i, m: p.m + 12, g: p.end ? 0.02 : g, len: p.len });
  }
}
/* sound a planned held chord: the engine with strMv glides plays it as ONE voice and the moves are posted;
   without (no sid / no MI) every interval is its own emission, like the keys pass. The note log (MT) always
   gets the intervals — what rings, not just what was struck. */
function strChordEmit(t, notes, lenSec, o, plan) {
  const ivs = strChordIntervals(plan),
    vel = o && o.vel ? Math.min(1, o.vel / 0.09) : 0.75;
  if (MI && o.sid) {
    keysVoice(t, notes, lenSec, { ...o, noMT: true });
    const d = plan.d;
    for (const iv of ivs) MT('hstr', t + iv.off * d, iv.notes, iv.len, vel);
    strChordMoves(plan, t, o.sid, !!(o.swell && strP().pk && strP().sh), o.sstag ? 0.09 : 0.025);
    STRPLAN_LAST = { sid: o.sid, finals: plan.finals.map((m, i) => (m == null ? notes[i] : m)) };
    return;
  }
  for (const iv of ivs) keysVoice(t + iv.off * plan.d, iv.notes, iv.len, { ...o, sid: undefined });
}
/* the extension of a held GLIDING PAD for one more bar (strGlidePad): the pad is judged from this step on, its moves
   posted on the voice that already rings, the moved pitches written to the note log. Returns true when it did. */
function strChordExtend(t, P, len) {
  const plan = strChordPlan(t, P.notes, len, { sci: null, sstag: true }, true);
  if (!plan) return false;
  const d = plan.d;
  plan.tones.forEach((r, i) => {
    const first = r.segs.find(sg => sg.k1 - sg.k0 > 1e-6);
    if (!first) return;
    if (MI && !NOTE_ONLY) miPost({ t, ev: 'strMv', id: P.id, i, m: first.m, g: 0.09, len: len + 0.05 });
    r.segs.forEach((sg, b) => {
      const prev = b ? r.segs[b - 1].m : P.notes[i];
      if (sg.k1 - sg.k0 > 1e-6 && sg.m !== prev) MT('hstr', t + sg.k0 * d, sg.m, (sg.k1 - sg.k0) * d, 0.75);
    });
  });
  strChordMoves(plan, t, P.id, false, 0.09);
  P.notes = plan.finals.map((m, i) => (m == null ? P.notes[i] : m));
  P.end = t + len;
  const h = STRF.held.find(x => x.id === P.id);
  if (h) {
    h.end = P.end;
    h.notes = P.notes.slice();
  }
  return true;
}
