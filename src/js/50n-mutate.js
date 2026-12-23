/* ---------- FUN FIRST, BATCH ONE: MUTATE (2026-12-20) ----------
   Wim (2026-12-20): "I want it to be a groovebox first. Fun first. Happy
   accidents and idea generator." Lane file: docs/handoffs/fun-first.md;
   design: the four settle-questions are answered there and in the design
   note (MUTATE = a fifth knob on the PLAY page of the pitched layers).

   WHAT IT IS. One dial per pitched layer (bass, keys, chank, lead, hstr),
   stored like every knob (S.kn[p].mut, 0 = as dealt). Turning it up lets
   that layer break its own rules on purpose: a dropped beat, a moved or
   extra onset, an odd accent — and, higher up the dial, an off-scale
   passing note or a jump instead of a step. Non-destructive: the card
   stays as written, dial back to 0 and the groove is untouched. KEEP
   THESE (the usual knob rule) is what makes an accident real.

   WHERE IT RUNS. As the LAST pattern transform in shapePatPass
   (50-sequencer.js), after the sibling / articulation / phrase / lock /
   push transforms — so it mutates what will actually play, and the
   correctness passes downstream see the accident the way they see any
   written note, with one difference: it is marked.

   THE MARK. A mutated event carries mut: 1, and mayAlter (the one shared
   "may a transform move this note?") treats mut like fix/anch/lock: no
   pass ever re-voices, cuts or reshapes an accident — it is the player's.
   The two passes that judge pitches without holding the event (the hook
   pass at its funnel, the strings pass in hsNote) consult the registry
   below instead: every lead/hstr accident is registered by (loop step,
   pitch) as it is built, and the passes stand down for exactly those
   emissions. The registry is fingerprinted against the groove state and
   both dials, so a stale entry can never protect a note it did not make.

   SEEDED. The draws are a pure function of the groove (part + card
   identity + the part's deal seed, the sibSeed recipe): the same dial
   position plays the same accident every loop, so Wim can judge it.
   The dial itself is NOT in the seed — each event owns fixed draws and
   the dial only sets how many of them fire, so turning up adds accidents
   around the ones already there instead of reshuffling them.

   THE GUARD RAIL (the lane file's, kept). An off-scale accident is built
   as a PASSING note or not at all: the pitch check below resolves the
   mutated pitch and the line's next pitch with the app's own resolvers
   and the one legality function (50f-chordtrack.js legal()), and a pitch
   mutation only lands when the result is spelled, colour, or passing —
   a short note stepping to a spelled/colour tone that arrives by the
   next bar line or chord change. An accident resolves; it never clashes
   for a whole bar. Rhythm accidents keep the event's own pitch and stay
   inside their bar, on the same chord wherever a resolver can check.

   MUTATE_OFF restores the pre-feature behaviour whole (the dial does
   nothing, no event is ever marked). TODAY's mutate items ride
   MUT_TODAY (48b-tonight.js): one part's dial, set by the side, with the
   player's own knob untouched underneath. */

let MUTATE_OFF = false;
let MUT_TODAY = null; /* {p, v} while a TODAY mutate item plays, else null */
const MUT_PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr'];
/* the dial for one part: a TODAY side wins, else the player's knob */
const mutAmt = p =>
  MUTATE_OFF ? 0 : MUT_TODAY && MUT_TODAY.p === p ? MUT_TODAY.v : typeof kn === 'function' ? kn(p, 'mut', 0) : 0;

/* the groove seed for a part's accidents: the sibSeed recipe (part + card
   identity + the part's own deal seed), so a re-deal re-rolls the accidents
   and a kept groove keeps its own */
function mutateSeed(p) {
  const P = S.players[p],
    sp = (P && P.spec) || {};
  let h = 2166136261;
  const str = 'mut|' + p + '|' + (sp.title || sp.name || sp.style || '') + '|' + ((P && P.rs) || 0);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* ---------- the registry the two event-less passes consult ---------- */
const MUTREG = { fp: '', lead: new Map(), hstr: new Map() };
function mutFp() {
  const P = S.players || {};
  const id = q => {
    const pl = P[q];
    return pl ? (pl.rs || 0) + '/' + ((pl.spec && (pl.spec.title || pl.spec.style)) || '') : '';
  };
  return [
    typeof chtrackFingerprint === 'function' ? chtrackFingerprint() : '',
    mutAmt('lead'),
    mutAmt('hstr'),
    id('lead'),
    id('hstr')
  ].join('|');
}
function mutRegReset() {
  const fp = mutFp();
  if (MUTREG.fp !== fp) {
    MUTREG.fp = fp;
    MUTREG.lead.clear();
    MUTREG.hstr.clear();
  }
}
/* step: a step of the 128-step loop; lead matches the exact pitch, the
   strings match the pitch class (their lane/width machinery moves octaves) */
function mutRegistered(part, step, m) {
  if (MUTATE_OFF || !isFinite(m)) return false;
  if (mutFp() !== MUTREG.fp) return false;
  const ls = ((Math.round(step) % 128) + 128) % 128;
  if (part === 'lead') return MUTREG.lead.has(ls + '|' + Math.round(m));
  if (part === 'hstr') return MUTREG.hstr.has(ls + '|' + (((Math.round(m) % 12) + 12) % 12));
  return false;
}
/* the loop step a pattern index sounds at, for the bar being fetched */
const mutLoopStep = (s, bar) => (((bar - (bar % 4) + Math.floor(s / 16)) % 8) + 8) % 8 * 16 + (s % 16);

/* ---------- the parts' own pitch resolvers ----------
   Each returns the pitch the part's machinery will sound for an event at a
   step (pre register/octave cosmetics), or null when this build cannot
   resolve that event shape — an unresolvable event never gets a pitch
   mutation, and its rhythm mutations fall back to the same-chord rule. */
function mutPitch(p, e, s) {
  if (!e || typeof e !== 'object') return null;
  const en = chordAt(s);
  if (!en || en.ci == null) return null;
  const ci = en.ci;
  if (p === 'bass') {
    /* the app's own bass pitch resolution (50-sequencer.js bassPitchAt, shared verbatim with
       PLAY.bass): the last-16th root push to the next chord, the on-beat 2/6 snap, slash bass
       and the strong-beat guard are all in it, so the check judges the pitch that will sound.
       The slot arguments mirror setCi's own computation. */
    if (e.tone == null && e.ap == null && !e.ln && e.lnTo == null && e.off == null) return null;
    const bar = Math.floor(s / 16),
      bs = ((s % 16) + 16) % 16;
    /* PLAY.bass's own effective chords: a pedal bar (and a non-following bass) plays the
       home slot, and the next-chord index aims at home before a pedalled bar */
    const ciE = !bassFollows() && !VB ? holdCi() : bassPedalBar(bar) ? holdCi() : ci,
      nciE = !bassFollows() && !VB ? holdCi() : bs < 8 && halfCi(bar) != null ? halfCi(bar) : bassPedalBar(bar + 1) ? holdCi() : chordAt((bar + 1) * 16).ci;
    let slot = ci === slotAt(bar) || (splitBar(bar % 4) && bs >= 8) ? slotIx(bar, bs) : null;
    if (S.turnaround && bar % 8 === 7) slot = null;
    if (bassPedalBar(bar)) slot = null;
    const m = bassPitchAt(e, bs, ciE, nciE, slot, slotIx(bar + 1, 0));
    return isFinite(m) ? m : null;
  }
  if (p === 'lead') {
    if (e.c != null || e.m != null || e.mo != null || e.ac != null || e.arp != null) return null; /* scored/motive/literal events keep their pitch */
    return e.i != null ? leadPitch(e) - 12 : null; /* the PLAY path's own pitch for a scale hook (50-sequencer) */
  }
  if (p === 'chank') return e.ln != null ? chordTone(ci, e.ln, 52) : null;
  if (p === 'hstr') return e.t === 'line' && e.i != null && !e.ped ? hsPitch(e, ci, chordAt(s + 16).ci) : null;
  return null; /* keys: inversion moves are chord tones by construction, no pitch check */
}
/* THE GUARD RAIL as a check: a mutated pitch at absolute step ls (a loop
   step; legal()/chordAt() fold it mod 128) is allowed when it is
   spelled/colour at ls, or passing — short, stepping to a spelled/colour
   tone that arrives by the next bar line or chord change (whichever the
   line reaches first). resolve(idx, e) gives the line's pitch for the
   event at absolute pattern index idx (the pattern wraps; idx may run
   past its end into the next cycle). len is the event's length in steps. */
function mutPitchOK(p, pat, s, ls, m, len, resolve) {
  const cls = legal(ls, m, len, null);
  if (cls === 'spelled' || cls === 'colour') return true;
  if (len > 1) return false; /* the law's passing class is a note of one step */
  let nx = null;
  for (let k = 1; k <= pat.length; k++) {
    const e = pat[(s + k) % pat.length];
    if (!e || typeof e !== 'object') continue;
    const m2 = resolve(s + k, e);
    if (m2 != null) {
      nx = { s: ls + k, m: m2 };
      break;
    }
  }
  if (!nx) return false;
  const barEnd = (Math.floor(ls / 16) + 1) * 16;
  let limit = barEnd;
  for (let c = ls + 1; c <= barEnd; c++)
    if (chordAt(c).ci !== chordAt(ls).ci) {
      limit = c; /* a chord change inside the bar: resolve by the change */
      break;
    }
  if (nx.s > limit && ls + len > barEnd) return false; /* rings unresolved past the bar line */
  return legal(ls, m, len, nx.m) === 'passing' && legal(nx.s, nx.m, null, null) !== 'illegal';
}

/* ---------- the transform ----------
   Per event, four fixed draws from the groove seed: t (does it fire),
   k (which kind), and two kind draws. The amount curve is t < amt^1.5 *
   0.55 — a little at a low dial, about half the line at full. Kinds by
   tier: accent / drop / move / extra at any setting; the pitch kinds
   (a degree step, a jump at the top of the dial) only from amt >= 0.45,
   per the design (low = rhythm, high = pitch). */
const MUT_CACHE = new WeakMap();
function mutApply(p, pat, x) {
  if (MUTATE_OFF || !pat || !pat.length || !MUT_PARTS.includes(p)) return pat;
  const amt = mutAmt(p);
  if (!(amt > 0)) return pat;
  if (!mayAlterPat(p)) return pat; /* the player's own pattern is never reshaped */
  const fp = typeof chtrackFingerprint === 'function' ? chtrackFingerprint() : '';
  let byAmt = MUT_CACHE.get(pat);
  if (byAmt && byAmt.has(amt + '|' + fp)) return byAmt.get(amt + '|' + fp);
  const out = mutBuild(p, pat, amt, x && x.bar ? x.bar : 0);
  if (!byAmt) {
    byAmt = new Map();
    MUT_CACHE.set(pat, byAmt);
  }
  byAmt.set(amt + '|' + fp, out);
  return out;
}
function mutBuild(p, pat, amt, bar) {
  mutRegReset();
  const r = rng(mutateSeed(p)),
    share = Math.pow(amt, 1.5) * 0.55,
    L = pat.length;
  /* fixed draws per event index, taken before anything is applied, so the
     stream cannot depend on what an earlier accident did */
  const draws = pat.map(e => {
    if (!e || typeof e !== 'object' || Array.isArray(e) || !mayAlter(e) || e.ghost || e.ap != null) return null;
    return [r(), r(), r(), r()];
  });
  const barCount = new Array(Math.ceil(L / 16)).fill(0);
  pat.forEach((e, s) => {
    if (e && typeof e === 'object') barCount[Math.floor(s / 16)]++;
  });
  /* pattern index -> absolute step: the window offset of this fetch, so the
     chord track is read at the step the event actually sounds at */
  const W = mutLoopStep(0, bar),
    resolve = (idx, e) => mutPitch(p, e, W + idx);
  let out = null;
  const cp = () => (out = out || pat.slice());
  const reg = (s, e2) => {
    /* lead/hstr accidents are registered for the event-less passes, at both
       halves of the loop: the progression repeats every four bars, so the
       same accident sounds at ls and ls + 64 (and a cache hit on the second
       window's fetch must not leave its half unregistered) */
    if (p !== 'lead' && p !== 'hstr') return;
    const m = mutPitch(p, e2, W + s);
    if (m == null) return;
    const ls = (((W + s) % 128) + 128) % 128;
    for (const q of [ls, (ls + 64) % 128]) {
      if (p === 'lead') MUTREG.lead.set(q + '|' + Math.round(m), 1);
      else MUTREG.hstr.set(q + '|' + (((Math.round(m) % 12) + 12) % 12), 1);
    }
  };
  const pitchOK = (s, e2, fromPat) => {
    const m = mutPitch(p, e2, W + s);
    if (m == null) return chordAt(W + s) != null; /* unresolvable shape: the same-chord rule is the caller's */
    return mutPitchOK(p, fromPat, s, W + s, m, e2.len || 1, resolve);
  };
  for (let s = 0; s < L; s++) {
    const dr = draws[s];
    if (!dr || dr[0] >= share) continue;
    const e = pat[s],
      kind = dr[1] < 0.28 ? 'accent' : dr[1] < 0.48 ? 'drop' : dr[1] < 0.68 ? 'move' : dr[1] < 0.84 ? 'extra' : amt >= 0.45 ? 'pitch' : 'accent';
    if (kind === 'accent') {
      cp();
      const n = { ...e, mut: 1, acc: 1 };
      if (typeof e.v === 'number') n.v = Math.min(1.3, e.v * 1.3);
      out[s] = n;
      reg(s, n);
    } else if (kind === 'drop') {
      if (s % 16 === 0) continue; /* a bar's first note never drops */
      if (barCount[Math.floor(s / 16)] <= 1) continue; /* never a bar's only note */
      cp();
      out[s] = null;
      barCount[Math.floor(s / 16)]--;
    } else if (kind === 'move' || kind === 'extra') {
      if ((e.len || 1) > (kind === 'extra' ? 2 : 4)) continue;
      const cands = kind === 'move' ? [s - 1, s + 1] : [s - 2, s - 1, s + 1, s + 2];
      if (dr[2] < 0.5) cands.reverse();
      let done = false;
      for (const s2 of cands) {
        if (s2 < 0 || s2 >= L || Math.floor(s2 / 16) !== Math.floor(s / 16)) continue; /* inside its bar */
        if (pat[s2] != null || (out && out[s2] != null)) continue; /* an empty step */
        const n = kind === 'move' ? { ...e, mut: 1 } : { ...e, mut: 1, len: Math.min(e.len || 1, 2) };
        const mp = mutPitch(p, n, W + s2);
        const ok =
          mp != null
            ? mutPitchOK(p, pat, s2, W + s2, mp, n.len || 1, resolve)
            : chordAt(W + s2).ci != null && chordAt(W + s2).ci === chordAt(W + s).ci; /* same chord, same pitch */
        if (!ok) continue;
        cp();
        if (kind === 'move') out[s] = null;
        out[s2] = n;
        reg(s2, n);
        done = true;
        break;
      }
      if (!done && kind === 'move') continue;
    } else {
      /* pitch: a degree step (a jump of two at the top of the dial), built
         per part on the same safe fields the song-mode siblings use */
      const big = amt >= 0.75 && dr[3] < 0.5,
        d = (dr[2] < 0.5 ? -1 : 1) * (big ? 2 : 1);
      let n = null;
      if (p === 'bass') {
        const LAD = ['2', '3', '4', '5', '6', 'b'],
          i = LAD.indexOf(e.tone);
        if (i >= 0 && LAD[i + d] != null) n = { ...e, tone: LAD[i + d], mut: 1 };
      } else if (p === 'lead') {
        if (e.i != null && e.c == null && e.m == null && e.mo == null && e.ac == null && e.arp == null) {
          const ni = e.i + d;
          if (ni >= 0 && ni <= 20) n = { ...e, i: ni, mut: 1 };
        }
      } else if (p === 'chank') {
        if (e.ln != null) n = { ...e, ln: e.ln + d, mut: 1 };
      } else if (p === 'hstr') {
        if (e.t === 'line' && e.i != null && !e.ped) {
          const ni = e.i + d;
          if (ni >= 0 && ni <= 17) n = { ...e, i: ni, mut: 1 };
        }
      } else if (p === 'keys') {
        if (e.inv != null) {
          const ni = Math.max(0, Math.min(3, e.inv + d));
          if (ni !== e.inv) n = { ...e, inv: ni, mut: 1 };
        }
      }
      if (!n) {
        cp();
        out[s] = { ...e, mut: 1, acc: 1 }; /* no safe pitch field: the accident is an accent */
        reg(s, out[s]);
        continue;
      }
      if (p !== 'keys' && !pitchOK(s, n, pat)) continue; /* the guard rail decides */
      cp();
      out[s] = n;
      reg(s, n);
    }
  }
  return out || pat;
}
/* the accidents a dial position builds on a pattern, for tests and the lab:
   a list of {s, kind, from, to} pitch/onset accounts (pitches resolved) */
function mutAccount(p, pat, amt) {
  if (!pat || !pat.length || !(amt > 0)) return [];
  const save = MUT_TODAY;
  MUT_TODAY = { p, v: amt };
  try {
    const out = mutBuild(p, pat, amt, 0),
      acc = [];
    for (let s = 0; s < pat.length; s++) {
      const a = pat[s],
        b = out[s];
      if (a === b) continue;
      acc.push({ s, from: a ? mutPitch(p, a, s) : null, to: b ? mutPitch(p, b, s) : null, mut: !!(b && b.mut) });
    }
    return acc;
  } finally {
    MUT_TODAY = save;
  }
}
