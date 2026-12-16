/* ---------- Tier 3 stage 5: FIT, REPORT-ONLY (Wim 2026-12-16: "Fit report only") ----------
   The joint pass the pipeline never had. Every earlier FIT row in the registry is a
   per-part rule inside that part's own resolution (hookReshape, chordFix, the strings
   guards, the bass rub drop...): each part checks ITSELF against the chord, and no
   point in the pipeline ever compared the full set of pitches sounding together
   (the note-pipeline census's structural finding). This pass does exactly that —
   and nothing else. It classifies; it cannot move, nudge or drop a note:

   - fitJointPass(notes, spell, cis) is a pure function of plain data. It reads its
     arguments, builds a fresh report object, and holds no reference to any pattern,
     player or state object, so there is nothing it could write back into.
   - fitTap, the collector, is the only part that touches the app, and it only
     READS: it wraps MT (the one funnel every part's sounding pitch passes, the
     Tier B capture point) while explicitly switched on, copies numbers out of
     each post (part, time, pitch, length, the sounding chord, a user-written
     flag read off the part's spec), and restores MT untouched when switched off.
     Normal playback never switches it on; the scorecard and the tests do.

   WHERE IT SITS: over the posting stream — after DEAL, SHAPE, the per-part FIT
   resolution and VOICE have all had their say, because the posted pitch IS the
   final pitch. FEEL moves posts by milliseconds; the classification is on the
   step grid (posts quantised back to steps), so feel timing never enters it.

   THE DOCTRINE (the three rules, docs/HANDOFF.md item 1 — NOT the raw clash
   metric): a cross-part semitone contact is
   - LEGAL when both pitches are spelled by the sounding chord at every step of
     the overlap (the spelled set is the chord's own tones UNION the colour's
     intervals as the keys voice them — the spellFor recipe from the three-rules
     build; root vs maj7 is the classic legal pair, wrong by the old metric,
     legal by this doctrine);
   - an OFFENDER when at least one pitch is not spelled AND the contact is held:
     either note sustains >= a beat (4 steps), the overlap itself lasts >= a
     beat, or the overlap crosses a chord change (rule 3: a held note over a
     change must belong to both chords);
   - PASSING otherwise (a short, in-chord contact with an unspelled pitch —
     rule 2's spice: allowed short, counted, never an offence).
   Each offender also records which side is unspelled and which side is held;
   offenderHard counts the strictest reading — the unspelled note is itself
   the held one — so both readings of the class stay visible in the numbers.
   A contact is a pair of notes from DIFFERENT parts a semitone apart (|dm| = 1,
   the Tier B definition) whose sounding spans overlap. The report also keeps
   the Tier B-comparable subset (overlap >= 1 step) as its own line, so this
   run reads against the fix batch's 30 held contacts over its nine fixtures.
   User-written notes are counted like any other (it is a report) and flagged:
   a note is user-written when its part is playing a MINE pattern — spec.ownN,
   the mineOwnSpec test. (spec.own alone is NOT the test: keys library rhythms
   carry an `own` string field of their own, and the bass generator reads its
   line from spec.own whether the library or the player put it there; a written
   bass line always arrives with ownN set beside it.) */

function fitSpellPcs(ci) {
  /* the spelled pitch-class set for one chord: CH tones ∪ colourIntervals, as
     absolute pitch classes in the groove's key. Read-only; mirrors spellFor. */
  if (ci == null || !CH[ci]) return null;
  const C = CH[ci],
    rp = (((S.key + C.off) % 12) + 12) % 12,
    set = new Set();
  for (const iv of [...C.t, ...colourIntervals(ci)]) set.add((((rp + iv) % 12) + 12) % 12);
  return [...set];
}

function fitJointPass(notes, spell, cis) {
  /* notes: [{p, m, s, e, u}] on the step grid (s/e in steps, e > s);
     spell: per-step spelled pitch classes (array per step, or null);
     cis:   per-step chord index (for the change test; may be sparse/null).
     Returns a fresh report object. Mutates nothing it was given. */
  const pc = m => ((m % 12) + 12) % 12,
    N = notes.slice().sort((a, b) => a.s - b.s || a.p.localeCompare(b.p) || a.m - b.m),
    maxStep = N.reduce((a, n) => Math.max(a, n.e), 0),
    spellAt = k => {
      if (!spell) return null;
      for (let j = Math.min(k, spell.length - 1); j >= 0; j--) if (spell[j]) return spell[j];
      return null;
    },
    ciAt = k => {
      if (!cis) return null;
      for (let j = Math.min(k, cis.length - 1); j >= 0; j--) if (cis[j] != null) return cis[j];
      return null;
    },
    pairKey = (p, q) => [p, q].sort().join('×'),
    byPair = {},
    out = {
      notes: N.length,
      steps: Math.ceil(maxStep),
      contacts: 0,
      legal: 0,
      offender: 0,
      offenderHard: 0,
      passing: 0,
      brief: 0,
      tierB: { contacts: 0, legal: 0, offender: 0, passing: 0 },
      byPair: {},
      offenders: [],
      userNotes: 0,
      userOffenders: 0
    };
  out.userNotes = N.filter(n => n.u).length;
  for (let i = 0; i < N.length; i++) {
    const A = N[i];
    for (let j = i + 1; j < N.length; j++) {
      const B = N[j];
      if (B.s >= A.e && B.s - A.e > 1) break;
      if (B.p === A.p || Math.abs(B.m - A.m) !== 1) continue;
      const os = Math.max(A.s, B.s),
        oe = Math.min(A.e, B.e),
        ov = oe - os;
      if (ov <= 0) continue;
      /* every step the overlap touches, for the spelling + change tests */
      const k0 = Math.floor(os),
        k1 = Math.max(k0, Math.ceil(oe) - 1),
        spansChange = n => {
          const a = Math.floor(n.s),
            b = Math.max(a, Math.ceil(n.e) - 1);
          for (let k = a + 1; k <= b; k++) if (ciAt(k) !== ciAt(a)) return true;
          return false;
        };
      let unspA = false,
        unspB = false,
        change = false,
        ciPrev = ciAt(k0);
      for (let k = k0; k <= k1; k++) {
        const sp = spellAt(k),
          ci = ciAt(k);
        if (ci !== ciPrev) change = true;
        ciPrev = ci;
        if (!sp || !sp.includes(pc(A.m))) unspA = true;
        if (!sp || !sp.includes(pc(B.m))) unspB = true;
      }
      /* held is a property of a NOTE (sustains >= a beat, or sounds across a
         chord change); a contact is an offender when an unspelled pitch takes
         part in a contact involving a held note. hard = the unspelled note is
         itself the held one (the three-rules decomposition's offender class). */
      const heldA = A.e - A.s >= 4 || spansChange(A),
        heldB = B.e - B.s >= 4 || spansChange(B),
        spelled = !unspA && !unspB,
        cls = spelled ? 'legal' : heldA || heldB ? 'offender' : 'passing',
        hard = cls === 'offender' && ((unspA && heldA) || (unspB && heldB)),
        pk = pairKey(A.p, B.p),
        bp = (byPair[pk] = byPair[pk] || { contacts: 0, legal: 0, offender: 0, passing: 0 });
      bp.contacts++;
      bp[cls]++;
      out.contacts++;
      out[cls]++;
      if (ov < 1) out.brief++;
      else {
        out.tierB.contacts++;
        out.tierB[cls]++;
      }
      if (cls === 'offender') {
        const user = !!(A.u || B.u);
        if (user) out.userOffenders++;
        if (hard) out.offenderHard++;
        out.offenders.push({
          pair: pk,
          parts: [A.p, B.p],
          m: [A.m, B.m],
          bar: Math.floor(os / 16) + 1,
          step: Math.round(os * 10) / 10,
          at: Math.round((os % 16) * 10) / 10,
          dur: Math.round(ov * 10) / 10,
          change,
          hard,
          unspelled: [unspA, unspB],
          heldSide: [heldA, heldB],
          user,
          userParts: [A.p, B.p].filter((p, x) => (x === 0 ? A.u : B.u))
        });
      }
    }
  }
  out.byPair = byPair;
  out.offenders.sort((a, b) => a.step - b.step || (a.pair < b.pair ? -1 : 1));
  return out;
}

/* The collector. Off by default; begin() wraps MT, end() restores it exactly.
   It records copies (numbers and a boolean), never event or pattern objects. */
const fitTap = {
  on: false,
  ev: [],
  _keep: null,
  begin() {
    if (fitTap.on) return;
    fitTap.on = true;
    fitTap.ev = [];
    const keep = MT;
    fitTap._keep = keep;
    MT = function (p, t, m, len, vel) {
      if (p !== 'drums' && p !== 'perc') {
        const sp = S.players && S.players[p] ? S.players[p].spec : null,
          u = !!(sp && sp.ownN) ? 1 : 0,
          ci = S.ciNow == null ? -1 : S.ciNow,
          a = Array.isArray(m) ? m : [m];
        for (const x of a) if (isFinite(x)) fitTap.ev.push([p, t, Math.round(x), Math.max(0.03, len || 0.2), ci, u]);
      }
      return keep(p, t, m, len, vel);
    };
  },
  end() {
    if (!fitTap.on) return;
    MT = fitTap._keep;
    fitTap._keep = null;
    fitTap.on = false;
  },
  /* cis (optional): the chord index planned at each step, read by the driver
     after each schedStep — exact, where the per-note ci is only a fallback. */
  report(cis) {
    const ev = fitTap.ev;
    if (!ev.length) return fitJointPass([], [], []);
    const sdv = sd(),
      t0 = Math.min(...ev.map(e => e[1])),
      notes = ev.map(e => ({
        p: e[0],
        m: e[2],
        s: (e[1] - t0) / sdv,
        e: (e[1] - t0) / sdv + e[3] / sdv,
        u: !!e[5]
      })),
      last = Math.ceil(Math.max(...notes.map(n => n.e))),
      cisArr = new Array(last).fill(null),
      spell = new Array(last).fill(null);
    if (cis) for (let k = 0; k < Math.min(last, cis.length); k++) cisArr[k] = cis[k];
    else for (const e of ev) {
      const k = Math.round((e[1] - t0) / sdv);
      if (k >= 0 && k < last && cisArr[k] == null && e[4] >= 0) cisArr[k] = e[4];
    }
    for (let k = 0; k < last; k++) {
      const ci = cisArr[k] != null ? cisArr[k] : k ? cisArr[k - 1] : null;
      cisArr[k] = ci;
      spell[k] = ci == null ? null : fitSpellPcs(ci);
    }
    return fitJointPass(notes, spell, cisArr);
  }
};
