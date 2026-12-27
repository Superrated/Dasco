/* THE HOOK'S PASS: the one place where a hook card's notes are fitted to the chords and the scale before they play. */
/* ---------- THE SIMPLIFICATION, STEP 3: THE HOOK MIGRATES — THE RESOLUTION PASS + WIM'S HOOK RULE (2026-12-17) ----------
   Spec: ~/workspace/dasco-simplification/SPEC.md (moves 3-4 + the migration
   rule). Step 1 built the shared core (50f-chordtrack.js: the step->chord
   track + legal()); step 2 migrated the keys (50g-keypass.js, the template
   this file follows). This step migrates the hook and retires the two
   hook-path guards the step-1 drift map convicted:
     - chordFix (in leadNote): 2,614 decisions, 50 moves, 43 of them on notes
       the shared law calls spelled/colour. Its rule is a private table (a
       scale note a semitone from an out-of-scale chord tone becomes that
       tone) that knows nothing of colour, passing, or the line.
     - hookReshape (in hookPitchOf, the v1.862 hook-in-key scoring): 45
       moves, 32 on law-legal notes; its ok-set (key ∪ chord tones minus
       avoid notes) excludes 59 grammar-legal pitches and blesses 17 the law
       calls illegal — its avoid-note rule is a second private law.
   Both retire HERE, for the hook's path only. chordFix the function stays:
   bassNote (42-voices.js) and hsNote (the strings' re-posts) and the
   synergy answer (50c-synergy.js) still call it — those parts migrate in
   their own steps, and their callers are untouched.

   THE PASS. leadNote is the hook's funnel: every lead-voiced tone (the dealt
   line through LN, answers, ornaments, solo and chord-top material) commits
   there, after dealing, flourish and song-mode assembly — plan finalisation
   for this part, exactly as keysNote was for the keys. The pass sits where
   chordFix sat, the funnel's first pitch operation, and re-judges the tone
   at EVERY step it sounds (legal() against the chord track):
     - a tone illegal AT its attack is re-voiced to the nearest spelled/
       colour tone that preserves the line's contour (the search runs
       toward the side the line was travelling — a note the line rose into
       is landed upward first), skipping any landing that would sit a
       semitone from a held tone of another part; a short note that steps
       off the previous settled tone by a tone or less is the index card's
       PASSING class and is left alone;
     - a tone spelled/colour at its attack that turns illegal mid-life is
       re-voiced at the change (the continuation moves; the attack sounds
       as dealt) or ends there when no clean landing exists;
     - the flourish turn window is judged against BOTH candidate chords
       (the step-2 rule): the track chord and — while the flourish has not
       decided — the V, or — once it has — the bar's own chord, which the
       hook keeps in the window by design (the v1.807 turn-seam fix). A
       tone is acted on only when illegal under both, and a landing must
       be legal under both.
   What the pass replaces in hookPitchOf: the scored pitch for the default
   population is now hookReshape's own BASE — the written pitch over the
   home chord — with no judgement applied; the judgement happens here, at
   emission, against the track, once. (hookPitchOf's other readers — the
   booth fit, the plan approximation, the ceiling lever — read the same
   base, as they read hookReshape's output before.)

   GATES, ABSOLUTE. mayAlterPat('lead') (a locked or MINE-owned lead part)
   and the event gate (an anchored, AUTO, fixed or locked pattern event —
   carried to the funnel as op.ev by the line's call site) close the pass
   entirely: user material is never judged, let alone moved. FOLLOW OFF
   (the user's "never touch the pitch") and FOLLOW HOME (the stay cards'
   device — a stayed hook is the home key's, not the sounding chord's)
   keep their v1.893 behaviour exactly, chordFix included: leadNote only
   dispatches the pass for the following/reshaping population chordFix
   used to guard. CLEANUP STAGE 2 (2026-12-20): HOOKPASS_OLD and the two
   retired mechanisms it restored (hookReshape's judgement in hookPitchOf,
   chordFix at the lead funnel) are deleted — the pass is the only hook
   path for the following/reshaping population. Emissions outside a scheduled step (MINE previews, tasters) never
   see the pass: schedStep arms HPASSCTX for exactly the step it schedules
   and advance() clears it, the step-2 pattern.

   WHAT STAYS, AND WHY. The LN stack upstream (pentaSnap, followPitch for
   the explicit FOLLOW modes, the register floor, the variation, the
   strong-beat rub drop, the bass-doubling move) is the line's shaping, not
   its legality law, and is untouched. The FA2 held segmentation (v1.797,
   in LN) also stays: it runs identically in both flag arms, so it is not
   part of this migration's diff — but its table (rubsOn: spelled tones
   only, no colour) is narrower than the law, so a held COLOUR tone can
   still be flattened by FA2 before the pass ever sees it. That residual
   is named here, not hidden: subsuming FA2 is a later step's call.
   rubGuard/secVoice are the keys' and chords' inter-part brief (step 2).

   WIM'S HOOK RULE rides this opening (decided 2026-12-16 21:26, ear-judged
   on three grooves — SPACE THEME and STRUT STAB picked the octave down,
   CALL & LICK the darker patch; his ruling took both): hook lines deal an
   octave down, and the hook patch's cutoff goes a tad lower at the same
   time. Both live behind HOOKDOWN_OLD. RE-CUT AS DROP-TO-BAND
   (2026-12-17): the blanket octave overshot — Wim judged the step-3
   pair A AS DEALT, its line already home at median 66 / peak 69. The
   register half now drops the line only when its sounded peak rises
   above HOOKDOWN_GATE (74) — the full reasoning and the four judged
   points are in the rule's comment in 42-voices.js.
     - The register half is in 42-voices.js, inside the ceiling fix's
       whole-line lever (leadLineShift): judged on the line's SOUNDED
       peak (plan pitch + LEAD_OCT), so the two FM-string hook sounds
       are measured where they actually sound and drop further only
       when they still peak over the gate. The contour ceiling stays
       as the safety net above it: it now fires only when the line
       still crosses C6 after the rule (and FOLD_OLD narrows
       leadLineShift to that ceiling arm alone, its post-rule
       meaning). Exempt by name — HOOKDOWN_EXEMPT in 42-voices.js:
       OCTAVE SHADOW and HIGH WHISTLE, the two colour cards whose
       height IS their function (Check B's classification); every
       other written-high card (SPACE THEME, FUNKY MELODY) takes the
       drop when its peak crosses the gate, as Wim's ear ruled on both.
     - The filter half is in 45-sounds.js: every HOOK2 patch's cut is
       scaled by HOOKCUT_MUL (×0.7 — a tad set against the ear test's
       judged steps, ×0.5 on the warm frenchfilter and ×0.35 on
       glasskeys) from its post-polish base, through hookCutSync(), the
       patchCutSync() pattern. */
let HOOKDOWN_OLD = false;
/* the step being scheduled right now ({v: absolute step, t: its time, d:
   step seconds}); armed by schedStep after setCi, cleared by advance() —
   live exactly while one step's emissions happen, null everywhere else */
let HPASSCTX = null;
/* the line so far, for contour and the passing rule: the last settled
   (sounded, post-pass) lead tone and whether it was legal at its attack.
   Passing notes do not move the reference — it stays the last legal tone
   the line settled on. Reset whenever time runs backwards (a new pass). */
let HPASSLINE = { t: -9, m: null, ok: false };
/* the bench log: every action the pass takes, with its class, so a census
   diff can prove each moved/dropped note was illegal at a sounding step.
   Inert unless a bench installs window.__hpassLog. */
function hpassLog(rec) {
  try {
    if (typeof window !== 'undefined' && Array.isArray(window.__hpassLog)) window.__hpassLog.push(rec);
  } catch (e) {
    /* the log is an instrument, never load-bearing */
  }
}
/* spelled / colour / illegal of a pitch inside one track entry — legal()
   without the passing rule: a held chord tone is never a passing note */
function hpassIn(entry, m) {
  if (!entry || entry.ci == null || !isFinite(m)) return 'illegal';
  const pc = ((Math.round(m) % 12) + 12) % 12;
  if (entry.spelled.includes(pc)) return 'spelled';
  if (entry.colour.includes(pc)) return 'colour';
  return 'illegal';
}
/* is absolute step A inside the flourish turn window? (the second half of
   an 8th bar, no fixed turnaround) */
function hpassWindow(A) {
  if (S.turnaround) return false;
  return A % 16 >= 8 && Math.floor(A / 16) % 8 === 7;
}
/* the second candidate chord in the window: the bar's own chord once the
   flourish has decided to turn (the track already sounds the V there, and
   the hook keeps the bar chord by design); the V while it has not */
function hpassAltEntry(A) {
  const bar = Math.floor(A / 16);
  return S.flTurn === bar ? chtrackEntry(slotAt(bar)) : chtrackEntry(10);
}
/* the pass's verdict for a tone at absolute step A: legal()'s answer, with
   the window rule applied — 'window' means illegal on the track but legal
   on the other candidate: not actionable, the note keeps the doubt */
function hpassVerdict(A, m) {
  const v = legal(A, m);
  if (v !== 'illegal' || !hpassWindow(A)) return v;
  return hpassIn(hpassAltEntry(A), m) === 'illegal' ? 'illegal' : 'window';
}
/* a held tone of another part sounding at time tX, a semitone (pitch
   class) from m — the neighbour the index card's fault clause names. The
   lead's own tones don't count: the doctrine's offenders are cross-part. */
function hpassNeighbourAt(tX, m) {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  for (const q of SOUNDING) {
    if (q[0] === 'lead' || q[0] === 'drums' || q[0] === 'perc') continue;
    if (!(q[1] <= tX + 0.03 && q[2] > tX + 0.005)) continue;
    const dpc = Math.abs((((Math.round(q[3]) % 12) + 12) % 12) - pc);
    if ((dpc === 1 || dpc === 11) && Math.abs(q[3] - m) <= 25) return q[3];
  }
  return null;
}
/* THE RESOLUTION PASS for one lead emission. t/m/len are the funnel's
   values as chordFix used to see them (post the LN stack, pre register);
   op is the emission's options (op.ev, when the line's call site set it,
   is the pattern event itself). Returns null — emit exactly as dealt — an
   empty list — the tone drops whole — or a list of segments [{off
   (steps from the attack), m, len (seconds)}] replacing the emission —
   the keys pass's segment shape.
   Deterministic: no dice are drawn here, so a flag flip never shifts a
   deal's random stream. */
function hookPassSegs(t, m, len, op) {
  if (!HPASSCTX || !isFinite(m)) return null;
  if (!mayAlterPat('lead')) return null; /* a locked / MINE-owned lead part is never judged */
  if (!mayAlter(op)) return null; /* an op carrying fix/anch/lock itself is user material */
  const ev = op && op.ev;
  if (ev && (ev.anch || ev.auto || ev.fix || ev.lock)) return null; /* pinned / AUTO / written user notes: absolute */
  const ctx = HPASSCTX,
    d = ctx.d;
  if (!(d > 0)) return null;
  if (t < ctx.t - 0.05 || t > ctx.t + 17.5 * d) return null; /* not an emission of the step being scheduled */
  const aF = ctx.v + (t - ctx.t) / d,
    s0 = Math.round(aF);
  if (Math.abs(aF - s0) > 0.51) return null;
  const lenSec = len == null ? 0.3 : len,
    L = lenSec / d;
  if (!(L > 0)) return null;
  const e0 = chordAt(s0);
  if (!e0 || e0.ci == null) return null;
  if (t < HPASSLINE.t - 0.05) HPASSLINE = { t: -9, m: null, ok: false }; /* a new pass restarts the line */
  /* FUN FIRST (50n-mutate.js): a registered MUTATE accident is the player's, not a fault — the pass
     stands down for exactly that emission and the line settles on it like any written tone */
  if (typeof mutRegistered === 'function' && mutRegistered('lead', s0, m)) {
    HPASSLINE = { t, m, ok: true, s: s0 };
    return null;
  }
  const prev = HPASSLINE.m,
    prevOk = HPASSLINE.ok && prev != null && s0 - HPASSLINE.s <= 16;
  const lastA = Math.ceil(s0 + L) - 1; /* the last step the tone sounds in */
  /* the landing for a tone that must move at step A: the nearest pitch
     spelled/colour under the chord at A (under BOTH candidates in the
     window), searched toward the side the line was travelling when a
     reference is given (ref = the previous settled tone at an attack, the
     tone itself mid-life), and never onto a held semitone neighbour of
     another part. null = no clean landing within an octave. */
  const landing = (A, cur, ref) => {
    const e = chordAt(A),
      alt = hpassWindow(A) ? hpassAltEntry(A) : null,
      upFirst = ref != null && cur > ref,
      tA = t + (A - s0) * d;
    for (let dist = 1; dist <= 12; dist++)
      for (const q of upFirst ? [cur + dist, cur - dist] : [cur - dist, cur + dist]) {
        if (hpassIn(e, q) === 'illegal') continue;
        if (alt && hpassIn(alt, q) === 'illegal') continue;
        if (hpassNeighbourAt(tA, q) != null) continue;
        return q;
      }
    return null;
  };
  let cur = m,
    acted = false;
  const v0 = hpassVerdict(s0, m);
  /* THE LONG RUB (seamRub, 00-core.js): a held colour note a half step from a note another part holds takes the nearest clean one */
  const av0 = v0 !== 'illegal' && v0 !== 'window' && heldAvoid(m, e0.ci, s0, L);
  if (av0 || (v0 !== 'illegal' && seamColour(m, e0.ci) && seamRub('lead', t, m, lenSec, d) != null)) {
    let q = landing(s0, m, null);
    if (q != null && heldAvoid(q, e0.ci, s0, L)) q = hpassNeighbourAt(t, m - 1) == null ? m - 1 : null;
    if (q != null && Math.abs(q - m) <= 2) {
      hpassLog({ kind: 'move', cls: 'seam', step: s0, from: m, to: q, why: 'a held colour note rubbed another part' });
      cur = q;
      acted = true;
    }
  }
  if (v0 === 'illegal') {
    /* the index card's passing class: a short note that steps off the
       previous settled (legal) tone by a tone or less is left alone —
       it is judged by where it lands, and it lands on that tone's line */
    if (L <= 1 && prevOk && Math.abs(m - prev) <= 2) {
      hpassLog({ kind: 'passing', cls: 'passing', step: s0, from: m, why: 'short stepwise note off a legal tone' });
      return null;
    }
    const q = landing(s0, m, prev);
    if (q == null) {
      hpassLog({ kind: 'drop', cls: 'attack', step: s0, from: m, why: 'illegal at its attack, no legal landing within an octave' });
      HPASSLINE = { t, m: null, ok: false, s: s0 };
      return []; /* the tone drops whole */
    }
    hpassLog({ kind: 'move', cls: 'attack', step: s0, from: m, to: q, why: 'illegal at its attack; nearest legal tone preserving contour' });
    cur = q;
    acted = true;
  }
  /* walk the tone's life: segment at every step where it turns illegal,
     re-voicing the continuation or ending the tone there */
  const segs = [];
  let segK = 0;
  if (L > 1) {
    for (let A = s0 + 1; A <= lastA; A++) {
      if (hpassVerdict(A, cur) !== 'illegal') continue;
      const q = landing(A, cur, cur);
      segs.push({ k0: segK, k1: A - s0, m: cur });
      if (q == null) {
        hpassLog({ kind: 'drop', cls: 'held', step: A, from: cur, why: 'turned illegal mid-life, no clean landing at the change' });
        HPASSLINE = { t, m: segs[0] ? segs[0].m : cur, ok: v0 !== 'illegal', s: s0 };
        return segs.map(sg => ({ off: sg.k0, m: sg.m, len: (sg.k1 - sg.k0) * d }));
      }
      hpassLog({ kind: 'move', cls: 'held', step: A, from: cur, to: q, why: 'turned illegal mid-life; re-voiced at the change' });
      cur = q;
      segK = A - s0;
      acted = true;
    }
  }
  segs.push({ k0: segK, k1: L, m: cur });
  HPASSLINE = { t, m: segs[0].m, ok: hpassVerdict(s0, segs[0].m) !== 'illegal', s: s0 };
  if (!acted) return null;
  return segs.map(sg => ({ off: sg.k0, m: sg.m, len: len == null && segs.length === 1 ? null : (sg.k1 - sg.k0) * d }));
}
