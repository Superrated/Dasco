/* ---------- PHASE 4b: SHAPE CARDS, STEP 1 — THE SHAPE FILLER (2026-12-19, Wim: "the middling way") ----------
   Master plan Phase 4b: a hook card's identity is its rhythm, its contour and where its landing notes fall; the
   pitches are written for each groove's own scale and chords. Step 1 tests the FILLER alone, on the library cards
   as they are: each eligible card's played notes are read as a shape and the pitches written again for the groove
   it plays in. Nothing else moves (same deal, same rhythm, same sound, same band), so a TODAY A/B hears one thing:
   written notes vs filled notes. The generator's shape cards come after Wim's ear on this.

   WHERE. patFor('lead') (47-groove.js) hands its finished 4-bar pattern (after fitPass / the answer fitter) to
   shapeFill. The fill is cached against the chord track's fingerprint (key, scale, progression, colour, ...), so
   a change of key, scale or chords re-writes it and the shape stays. The deal never sees it (deal-time scoring
   reads the card as written), and the hook pass (50h-hookpass.js) still judges every emission after it.

   WHO. Only the population the hook pass already reads as "written over the home chord": a dealt library (or
   TODAY candidate) card of role MELODY / LINE / CALL / RIFF / CHOP, chord-mode events (e.c), no FOLLOW setting,
   not a stay card, not an arp / stab kind, not GROWN (hookEv), not an own card, the lead part alterable
   (mayAlterPat). Inside a card, chord hits (h / r / pi) and user material (anch, auto, fix, lock, a keypad bt or
   a written-over chord wc) are FIXED: they keep their pitch and the line is written around them.

   HOW (one best-path search over the card's notes, deterministic, no dice):
   - candidates: the pitches the card's own index format can reach over the home chord (chord tone + scale step,
     so the result is written back exactly as {c, sd}), within ten semitones of the card's own middle;
   - each note is judged under BOTH chords it meets (the 4-bar pattern plays twice in the 8-bar chord track):
     a landing note (beats 1 and 3, a quarter or longer, an accented beat, a phrase end) wants a chord tone; a note
     of an 8th or more must be spelled or colour and off the avoid note (a semitone above a chord tone: the rubs
     the lab counts on the 2nd and 6th); a 16th may pass if it steps straight onto a legal note; a held note must
     not turn illegal at a change inside its life;
   - the line keeps the card's contour in scale steps (up / down / repeat, about as far), prefers a step where the
     card skipped, softens the contour pull across a rest of half a bar (a new phrase), stays near the card's own
     register, and a card that ended home ends on the chord's root.
   SHAPEFILL_ON = false is today's behaviour exactly (no call does anything); TODAY's `shape-*` items set it. */
let SHAPEFILL_ON = false;
/* how hard the line is pulled toward steps where the card skipped (0 = the card's own contour sizes, 1 = mostly steps; 0.5 measured best 2026-12-19: trouble halved, steps 34-44 % like the records, ~40 % of notes moved) */
let SHAPEFILL_STEP = 0.5;
const SHAPEFILL_ROLES = new Set(['MELODY', 'LINE', 'CALL', 'RIFF', 'CHOP']);
/* the fill memo, keyed by the pattern object. Runtime-only state, so it lives OUTSIDE the saved
   state like every other cache in the app (PHRASE8_CACHE, TALK_OCC_MEMO): it used to sit on the
   lead player as players.lead._sf, where a snapshot serialised the WeakMap as {} and the restored
   groove threw 'M.get is not a function' on its next fill (2026-12-22; grooves saved by those
   versions carry the dead {} — nothing reads it now, and grooveApply drops it on load) */
const SHAPE_FILL_CACHE = new WeakMap();
/* the card the lead plays, when the filler may write it (else null) */
function shapeFillCard() {
  const P = S.players && S.players.lead,
    sp = P && P.spec;
  /* a stay riff is never filled, except a grammar card (fill: 1, ranked and heard filled; RIFF cards carry stay) */
  if (!sp || sp.hook == null || sp.hookEv || sp.kind !== 'riff' || (sp.stay === 1 && !(hookOf(sp) || {}).fill)) return null;
  if (typeof followModeSet === 'function' && followModeSet('lead')) return null;
  if (typeof hookKind === 'function' && ['arp', 'stab'].includes(hookKind())) return null;
  if (typeof mayAlterPat === 'function' && !mayAlterPat('lead')) return null;
  const H = hookOf(sp);
  if (!H || H.own || (H.stay && !H.fill) || H.mode !== 'chord' || !SHAPEFILL_ROLES.has(H.r) || !H.ev || !H.ev.length) return null;
  return H;
}
/* a pattern event the filler may re-pitch (the rest of the card's pitched events stay fixed) */
const shapeFree = e => e.c != null && !e.h && !e.r && !e.pi && !e.anch && !e.auto && !e.fix && !e.lock && !e.bt && e.wc == null;
/* a deterministic 0..1 from a string and two numbers (tie-breaks only) */
function shapeHash(str, a, b) {
  let h = 2166136261;
  const s = str + '|' + a + '|' + b;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}
/* the scale-step position of a pitch in the groove's scale (an outside note sits halfway between its neighbours) */
function shapeDeg(m) {
  const r = (((m - S.key) % 12) + 12) % 12,
    oct = Math.floor((m - S.key - r) / 12);
  let k = SCALE.indexOf(r);
  if (k < 0) {
    k = 0;
    for (let j = 0; j < 7; j++) if (SCALE[j] < r) k = j;
    k += 0.5;
  }
  return 7 * oct + k;
}
const SHAPE_RANK = { spelled: 0, colour: 1, illegal: 2 };
/* the worse of the two chords' verdicts for a pitch at pattern step s (the pattern plays at s and s + 64) */
function shapeCls(s, m) {
  const a = hpassIn(chordAt(s), m),
    b = hpassIn(chordAt(s + 64), m);
  return SHAPE_RANK[a] >= SHAPE_RANK[b] ? a : b;
}
/* the chord as the band voices it (chordNotes with the dealt colour: a triad holds no 9th), as pitch classes, per
   chord-track entry. This is what the ruler (tools/note-faults/scorecard.py) calls a chord tone, and what a long hook
   note sits against; the legal() sets are wider (every colour any branch could add). */
function shapeVoiced(E) {
  if (!E || E.ci == null || !CH[E.ci]) return [];
  const k = E.ci + '|' + (typeof chordColour === 'function' ? chordColour() : '') + '|' + S.key + '|' + CH[E.ci].t.join(',');
  const C = shapeVoiced.c || (shapeVoiced.c = new Map());
  if (!C.has(k)) C.set(k, [...new Set(chordNotes(E.ci, 0, true).map(x => ((Math.round(x) % 12) + 12) % 12))]);
  return C.get(k);
}
/* both chords a pattern step meets (the pattern plays at s and s + 64) */
const shapeBoth = s => [chordAt(s), chordAt(s + 64)];
/* how many of the two chords voice the pitch class */
function shapeInVoiced(s, m) {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  return shapeBoth(s).filter(E => shapeVoiced(E).includes(pc)).length;
}
/* the avoid note the ruler counts: not a voiced chord tone and a half step above one, under either chord */
function shapeRub(s, m) {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  return shapeBoth(s).some(E => {
    const V = shapeVoiced(E);
    return V.length && !V.includes(pc) && V.includes((pc + 11) % 12);
  });
}
/* THE FILL. pat: patFor's finished lead pattern (64 steps). Returns pat itself when nothing applies. */
function shapeFill(pat) {
  if (!pat || pat.length < 64 || typeof chordAt !== 'function') return pat;
  const H = shapeFillCard();
  /* 2026-12-21 a grammar card (fill: 1) is always filled: it was ranked and heard that way */
  if (!H || !(SHAPEFILL_ON || H.fill)) return pat;
  /* a REPEATS knob (loop under 4 bars, 33 = 2 bars) keeps the repeat as the player set it: no per-chord re-pitching */
  if (typeof kn === 'function' && kn('lead', 'loop', 32) !== 32) return pat;
  const fp = chtrackFingerprint() + '|' + H.n,
    M = SHAPE_FILL_CACHE,
    hit = M.get(pat);
  if (hit && hit.fp === fp) return hit.out;
  let out = pat;
  try {
    out = shapeFillNotes(pat, H);
  } catch (e) {
    if (typeof quiet === 'function') quiet(e);
    out = pat;
  }
  M.set(pat, { fp, out });
  return out;
}
function shapeFillNotes(pat, H) {
  const home = S.slots && S.slots.length ? S.slots[0] : 0,
    raw = (c, sd) => hookPitchRaw(sd ? { c, sd } : { c }, home, 0);
  /* the notes, in order, with their written (played) pitch */
  const N = [];
  for (let s = 0; s < 64; s++) {
    const e = pat[s];
    if (!e || e.c == null) continue;
    N.push({ s, e, L: Math.max(1, Math.round(e.len || 1)), mo: hookPitchRaw(e, home, s), free: shapeFree(e) });
  }
  if (N.filter(n => n.free).length < 2) return pat;
  /* the pitches the card's format can write, and how ({c, sd} with the smallest step offset) */
  const reach = new Map();
  for (let c = -4; c <= 16; c++)
    for (const sd of [0, 1, -1, 2, -2, 3, -3]) {
      const m = raw(c, sd);
      if (!isFinite(m)) continue;
      const w = reach.get(m);
      if (!w || Math.abs(sd) < Math.abs(w.sd)) reach.set(m, { c, sd });
    }
  const mid = Math.round(N.reduce((a, n) => a + n.mo, 0) / N.length),
    pool = [...reach.keys()].filter(m => m >= mid - 10 && m <= mid + 10).sort((a, b) => a - b);
  if (!pool.length) return pat;
  const tonic = ((S.key % 12) + 12) % 12,
    lastI = N.length - 1,
    endsHome = ((N[lastI].mo % 12) + 12) % 12 === tonic,
    tag = H.n + '|' + S.key + '|' + S.scale + '|' + (S.slots || []).join(',');
  N.forEach((n, i) => {
    const nx = N[i + 1],
      gap = nx ? nx.s - (n.s + n.L) : 99;
    n.strong = n.s % 8 === 0 || n.L >= 4 || (!!n.e.acc && n.s % 4 === 0) || gap >= 4;
    n.gapIn = i ? n.s - (N[i - 1].s + N[i - 1].L) : 99;
    n.cand = n.free ? pool : [n.mo];
  });
  /* the cost of one pitch for one note on its own */
  const unary = (n, i, m) => {
    let c = 0;
    const cls = shapeCls(n.s, m),
      vo = shapeInVoiced(n.s, m),
      beat = n.s % 4 === 0;
    n._ill = n._ill || new Map();
    n._ill.set(m, cls === 'illegal');
    if (cls === 'illegal') c += n.L <= 1 && !n.strong ? 1.2 : 8;
    else if (vo < 2) {
      /* not voiced under one or both chords: a landing or a beat wants the voiced chord, a long note at least spelled */
      const miss = (2 - vo) / 2;
      c += miss * (n.strong ? (cls === 'spelled' ? 1.5 : 2.5) : beat ? 1.2 : n.L >= 2 ? (cls === 'spelled' ? 0.3 : 0.7) : 0.15);
    }
    if (shapeRub(n.s, m)) c += n.strong || n.L >= 4 ? 4 : n.L >= 2 || beat ? 2.5 : 1;
    const sc = SCALE.includes((((m - S.key) % 12) + 12) % 12);
    if (!sc && cls !== 'spelled') c += 3;
    /* a held note: judged again at every change inside its life */
    if (n.L > 1)
      for (const off of [0, 64]) {
        let last = chordAt(n.s + off);
        for (let A = n.s + 1; A < n.s + n.L; A++) {
          const E = chordAt(A + off);
          if (E === last) continue;
          last = E;
          const v = hpassIn(E, m);
          if (v === 'illegal') c += 5;
          else if (v === 'colour') c += 0.5;
        }
      }
    c += 0.04 * Math.abs(m - n.mo);
    if (i === lastI && endsHome) {
      const E = chordAt(n.s);
      if (E && E.root != null && ((m % 12) + 12) % 12 === E.root) c -= 0.8;
    }
    return c + 0.03 * shapeHash(tag, i, m);
  };
  /* the cost of moving from pitch a (note i-1) to pitch b (note i) */
  const trans = (pv, n, a, b) => {
    const dO = shapeDeg(n.mo) - shapeDeg(pv.mo),
      dN = shapeDeg(b) - shapeDeg(a),
      w = n.gapIn >= 8 ? 0.35 : 1;
    let c = 0;
    const sO = Math.sign(Math.round(dO * 2)),
      sN = Math.sign(Math.round(dN * 2));
    if (sO !== sN) c += (sO === 0 || sN === 0 ? 1.2 : 2.5) * w;
    c += (0.5 - 0.3 * SHAPEFILL_STEP) * w * Math.abs(dN - dO);
    if (Math.abs(dN) >= 3 && Math.abs(dO) < 3) c += 0.8 * w;
    if (Math.abs(dN) === 1 && Math.abs(dO) >= 2) c -= (0.25 + 0.6 * SHAPEFILL_STEP) * w;
    if (SHAPEFILL_STEP && Math.abs(dN) >= 3) c += 0.5 * SHAPEFILL_STEP * w * (Math.abs(dN) - 2);
    if (Math.abs(b - a) > 12) c += 3;
    /* a passing 16th must step straight onto a legal note */
    if (pv.free && pv._ill && pv._ill.get(a)) {
      if (n.gapIn > 0 || Math.abs(b - a) > 2 || shapeCls(n.s, b) === 'illegal') c += 6;
    }
    return c;
  };
  /* the best path */
  let prev = N[0].cand.map(m => ({ m, cost: unary(N[0], 0, m), back: -1 }));
  const T = [prev];
  for (let i = 1; i < N.length; i++) {
    const n = N[i],
      pv = N[i - 1],
      row = n.cand.map(m => {
        const u = unary(n, i, m);
        let best = Infinity,
          bk = 0;
        prev.forEach((p, k) => {
          const v = p.cost + trans(pv, n, p.m, m);
          if (v < best) {
            best = v;
            bk = k;
          }
        });
        return { m, cost: best + u, back: bk };
      });
    T.push(row);
    prev = row;
  }
  let k = 0;
  prev.forEach((p, j) => {
    if (p.cost < prev[k].cost) k = j;
  });
  const pick = Array(N.length);
  for (let i = N.length - 1; i >= 0; i--) {
    pick[i] = T[i][k].m;
    k = T[i][k].back;
  }
  /* written back in the card's own format */
  const out = pat.slice();
  let moved = 0;
  N.forEach((n, i) => {
    if (!n.free || pick[i] === n.mo) return;
    const w = reach.get(pick[i]);
    if (!w) return;
    const e = { ...n.e, c: w.c };
    if (w.sd) e.sd = w.sd;
    else delete e.sd;
    out[n.s] = e;
    moved++;
  });
  return moved ? out : pat;
}
