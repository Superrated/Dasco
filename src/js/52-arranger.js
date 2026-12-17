/* ---------- THE SCORE ENGINE, PIECE 1: THE ARRANGER (prototype, 2026-12-17) ----------
   Design: docs/score-engine.md. NOT WIRED INTO PLAYBACK: nothing in the app calls this file yet. It is a pure
   function on a finished score — every pitched note of the 8-bar loop, all parts — and the lab runs it on dealt
   grooves (tools/lab/arrange.mjs) to answer one question before any playback work: do tension-note rules, applied
   with the whole band in view, move the between-parts numbers that track Wim's stars?

   Why a new place: the five resolution passes (50g-50k) judge one part against the CHORD while that part plays.
   88% of the semitone rubs and 89% of the tritones left between layers are two notes that are each legal against
   the chord (review, 2026-12-17). Only something that sees all parts at once can settle those.

   THE RULES (v0; sources in docs/score-engine.md):
   Q  CHORD QUALITY. A dominant 7th that does not pull (its root does not fall a fifth to the next chord) is a
      triad for the harmony layers: keys, strings and guitar give up its flat 7th (to the root or the fifth).
      Today every degree is built as a 7th + 9th chord, and these accidental dominants carry 60% of the tritones.
   T  NO TRITONE BETWEEN PARTS, except the one that IS the chord: a real (pulling) dominant's 3rd and 7th.
   W  A NOTE NEVER YIELDS TO A WEAKER NOTE (v0.1): root 4, third and fifth 3, seventh 2, anything else 1.
   N  NO MINOR NINTH BETWEEN PARTS. A note a semitone (any octave) ABOVE another part's note is the avoid-note
      clash; a major 7th (the upper note a semitone BELOW the octave) is a chord sound and stays.
   P  PASSING NOTES ARE FREE. A note of one step or less off the 8th grid is never judged.
   RANK. Parts settle in order — bass, hook, keys, strings, guitar — and a part only ever yields to the parts
      settled before it: the bass sets the notes, the hook is the star, the comping makes room.
   HOW A PART YIELDS. The tone moves to the nearest pitch (within a major third) that the chord allows (legal())
      and that clashes with nothing settled for as long as it sounds; among those it prefers doubling a settled
      part's pitch class (the records double 79% of hook notes), then the chord's root or fifth. No such pitch:
      a chord tone of a voicing is left out (never the voicing's last tone); a line note stays as written.
   Deterministic: no dice. */
const ARR_RANK = ['bass', 'lead', 'keys', 'hstr', 'chank'];
/* the steps a note sounds on: the lab's own definition (tools/lab/coh.py), so what is arranged is what is measured */
function arrCover(n) {
  const a = Math.round(n.s),
    b = Math.max(a + 1, Math.round(n.s + Math.max(n.l, 0.5)));
  return [a, b];
}
/* is the chord at this step a dominant 7th, and does it pull (its root falls a fifth to the next chord)? */
function arrDominant(step) {
  const e = chordAt(step);
  if (!e || e.ci == null || !CH[e.ci]) return null;
  const t = CH[e.ci].t;
  if (!(t.includes(4) && t.includes(10))) return null;
  let pulls = false;
  for (let k = 1; k <= 64; k++) {
    const n = chordAt(step + k);
    if (n && n.ci != null && n.root !== e.root) {
      pulls = n.root === (e.root + 5) % 12;
      break;
    }
  }
  return { root: e.root, pulls };
}
/* arrangeScore(notes, opt): notes = [{p, s, l, m, v, ...}] (s = step, l = length in steps, m = MIDI pitch).
   Returns {notes, log}: the same objects, with m changed or the note removed; log = [{rule, p, s, from, to}].
   opt: {q, t, n} switch each rule off when false (for the lab's rule-by-rule table). */
function arrangeScore(notes, opt) {
  opt = opt || {};
  const pcOf = m => ((Math.round(m) % 12) + 12) % 12,
    log = [],
    out = notes.filter(n => !ARR_RANK.includes(n.p)),
    byPart = p => notes.filter(n => n.p === p && isFinite(n.m)).sort((a, b) => a.s - b.s || a.m - b.m),
    settled = new Map() /* step -> the notes sounding there, of the parts already settled */,
    settle = n => {
      const [a, b] = arrCover(n);
      for (let s = a; s < b; s++) (settled.get(s) || settled.set(s, []).get(s)).push(n);
    },
    passing = n => n.l <= 1.1 && Math.round(n.s) % 2 === 1;
  /* W  THE NOTE'S WEIGHT IN THE CHORD (v0.1, after reading v0's output note by note): root 4, third and fifth 3,
     seventh 2, anything else (colour, approach, chromatic) 1. A note never yields to a WEAKER note of another part,
     whatever the parts' rank: v0 moved the fifth out of guitar, keys and hook to dodge a chromatic bass approach,
     took the chord's third from the guitar to keep a colour sixth in the keys, and moved roots off the root
     (389 of 4,431 comping moves in 200 grooves started on a root, 503 on a fifth). Rank only decides between
     notes of equal weight. */
  const weight = (step, m) => {
    const e = chordAt(step);
    if (!e || e.ci == null || !CH[e.ci]) return 1;
    const i = CH[e.ci].t.indexOf((((pcOf(m) - e.root) % 12) + 12) % 12);
    return i === 0 ? 4 : i === 1 || i === 2 ? 3 : i === 3 ? 2 : 1;
  },
    inKey = m => typeof SCALE !== 'undefined' && SCALE.map(q => (q + S.key) % 12).includes(pcOf(m));
  /* does pitch m, sounding as note n, clash with a settled note? returns the rule letter or null */
  const clash = (n, m) => {
    const [a, b] = arrCover(n);
    for (let s = a; s < b; s++) {
      const L = settled.get(s);
      if (!L) continue;
      for (const y of L) {
        if (y.p === n.p || passing(y)) continue;
        if (opt.w !== false && weight(s, y.m) < weight(s, m)) continue; /* W: never yield to a weaker note */
        const d = m - y.m,
          ic = ((d % 12) + 12) % 12;
        if (opt.t !== false && ic === 6) {
          /* a real dominant's third and seventh ARE its sound: that tritone stays, between any two parts */
          const dom = arrDominant(s),
            guide = dom && dom.pulls && [pcOf(m), pcOf(y.m)].every(q => q === (dom.root + 4) % 12 || q === (dom.root + 10) % 12);
          if (!guide) return 'T';
        }
        if (opt.n !== false && ((d > 0 && ic === 1) || (d < 0 && ic === 11))) return 'N';
      }
    }
    return null;
  };
  for (const p of ARR_RANK) {
    const mine = byPart(p),
      comp = p !== 'bass' && p !== 'lead',
      kept = [];
    /* the notes struck together are one voicing: a tone never lands on a pitch its own voicing holds */
    const group = n => kept.filter(x => Math.abs(x.s - n.s) < 0.26).concat(mine.filter(x => x !== n && Math.abs(x.s - n.s) < 0.26));
    for (const n of mine) {
      const s0 = Math.round(n.s),
        e = chordAt(s0);
      if (!e || e.ci == null) {
        kept.push(n);
        continue;
      }
      /* Q: an accidental dominant's flat 7th, in a harmony layer */
      if (opt.q !== false && comp && !passing(n)) {
        const dom = arrDominant(s0);
        if (dom && !dom.pulls && pcOf(n.m) === (dom.root + 10) % 12) {
          const G = group(n).map(x => x.m),
            q = [n.m + 2, n.m - 3].find(x => !G.includes(x) && !clash(n, x));
          if (q != null) {
            log.push({ rule: 'Q', p, s: s0, from: n.m, to: q });
            n.m = q;
          } else if (G.length) {
            log.push({ rule: 'Q', p, s: s0, from: n.m, to: null });
            continue;
          }
        }
      }
      const why = p === 'bass' || passing(n) ? null : clash(n, n.m);
      if (why) {
        const G = group(n).map(x => x.m),
          L = settled.get(s0) || [],
          dbl = new Set(L.map(y => pcOf(y.m))),
          rf = [e.root, (e.root + 7) % 12],
          reach = p === 'lead' ? 2 : 4;
        let best = null,
          bestScore = -1;
        for (let dist = 1; dist <= reach; dist++)
          for (const q of [n.m - dist, n.m + dist]) {
            if (G.includes(q) || hpassIn(e, q) === 'illegal' || clash(n, q)) continue;
            /* the landing: a chord tone proper first (by weight), then a tone of the key, then doubling a settled
               part — but only on a chord tone (v0 doubled the hook's flat ninth with the guitar's root) — then near */
            const wq = weight(s0, q),
              sc = wq * 10 + (inKey(q) ? 4 : 0) + (dbl.has(pcOf(q)) && wq >= 2 ? 5 : 0) + (reach - dist) * 4; /* a step beats a leap: the held D flat over F minor falls to C, it does not jump to F */
            if (sc > bestScore) {
              bestScore = sc;
              best = q;
            }
          }
        if (best != null) {
          log.push({ rule: why, p, s: s0, from: n.m, to: best });
          n.m = best;
        } else if (comp && G.length) {
          log.push({ rule: why, p, s: s0, from: n.m, to: null });
          continue;
        } else log.push({ rule: why, p, s: s0, from: n.m, to: n.m, stuck: 1 });
      }
      kept.push(n);
    }
    kept.forEach(settle);
    out.push(...kept);
  }
  return { notes: out, log };
}

/* ---------- MAKING IT AUDIBLE (prototype): the arranged score as a lookup the voices read ----------
   Until the app plays from a score, this is how the arranger is heard: arrPlan() plans the groove's 8 bars
   silently (the scorecard's own stepping loop, NOTE_ONLY), arranges that score, and keeps the difference as a
   table: (part, step of the loop, written pitch) -> arranged pitch, or null = left out. With ARR_ON the keys,
   strings, guitar and hook voices look their pitch up right AFTER writing the note log, so the log (and every
   guard and pass that reads it) still sees the written pitch: the band makes exactly the decisions the plan
   made, and only the sound changes. A note the table does not know plays as written.
   Limits, named: only the first chord-voice glides of the strings are covered (their strMv moves keep the written
   target); a later pass of the loop that differs from the planned one (a flourish) plays as written. */
let ARR_ON = false,
  ARR_MAP = null,
  ARR_STATS = null,
  ARR_ERR = null; /* the last plan's error, for the lab and the tests */
/* the same dice for the plan and for playback: two plans of one groove differed in a few notes (2-22 of 275-437 on
   the frozen grooves) because note decisions draw from Math.random. While ARR_SEED is set, every start() re-seeds
   a private generator, so the plan and each start of the band roll the same numbers. Off: the browser's own. */
let ARR_SEED = null;
const ARR_RND0 = Math.random;
function arrDice() {
  if (ARR_SEED == null) return;
  let s = ARR_SEED;
  Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
}
function arrDiceOff() {
  if (ARR_SEED == null) return;
  ARR_SEED = null;
  Math.random = ARR_RND0;
}
const arrKey = (p, step, m) => p + '|' + (((Math.round(step) % 128) + 128) % 128) + '|' + Math.round(m);
/* the loop step a note attacks on, read the same way in the plan and in playback (the armed step context) */
function arrStepOf(t) {
  const c = KPASSCTX;
  return c && c.d > 0 ? c.v + (t - c.t) / c.d : null;
}
function arrLook(p, t, m) {
  if (!ARR_MAP || !isFinite(m)) return m;
  const s = arrStepOf(t);
  if (s == null) return m;
  const k = arrKey(p, s, m);
  if (!ARR_MAP.has(k)) return m;
  if (ARR_STATS) ARR_STATS.hit++;
  const q = ARR_MAP.get(k);
  return q == null ? null : q + (m - Math.round(m));
}
function arrLookN(p, t, notes) {
  if (!ARR_MAP) return notes;
  const out = [];
  for (const m of notes) {
    const q = arrLook(p, t, m);
    if (q != null && !out.includes(q)) out.push(q);
  }
  return out.length ? out : notes.slice(0, 1); /* a stroke never loses its last tone */
}
/* plan the groove's 8 bars silently and return its score: [{p, s, l, m, v}] */
function arrCapture() {
  const was = { no: NOTE_ONLY, on: ARR_ON, mt: MT, step: S.walk ? S.walk.step : null },
    cap = [];
  if (S.playing) stop();
  NOTE_ONLY = true;
  ARR_ON = false;
  /* the plan is of the WHOLE band: in walk mode a part only plays once the walk has reached it, and a saved groove
     opened in the TODAY sheet sits at walk step 0 until the sheet's own start — a plan made there was empty */
  if (S.walk && typeof WALK !== 'undefined') S.walk.step = WALK.length - 1;
  try {
    const d = sd(),
      keep = MT;
    MT = (p, t, m, len, vel) => {
      const s = arrStepOf(t);
      if (s != null && p !== 'drums' && p !== 'perc')
        for (const x of Array.isArray(m) ? m : [m])
          if (isFinite(x)) cap.push({ p, s: Math.round(s * 100) / 100, l: Math.round(((len || 0.2) / d) * 100) / 100, m: Math.round(x), v: vel == null ? 0.8 : vel });
      return keep(p, t, m, len, vel);
    };
    PL.forEach(q => dropCache(q));
    stop();
    /* a silent plan is not a band start: it passes the two doors that hold start() — the open TODAY/REVIEW sheet
       (only the sheet may start the band) and the kit gate (kits still rendering) */
    const rv = typeof REV !== 'undefined' && REV ? REV : null,
      rs0 = rv ? rv.starting : false,
      kg = typeof kitGateArm !== 'undefined' ? kitGateArm : null;
    if (rv) rv.starting = true;
    if (kg) kitGateArm = null;
    try {
      start();
    } finally {
      if (rv) rv.starting = rs0;
      if (kg) kitGateArm = kg;
    }
    for (let k = 0; k < 128; k++) {
      schedStep(S.nextT);
      S.nextT += d;
    }
    stop();
  } catch (e) {
    ARR_ERR = String(e) + ' ' + String((e && e.stack) || '').split('\n')[1];
    quiet(e);
  } finally {
    MT = was.mt;
    NOTE_ONLY = was.no;
    ARR_ON = was.on;
    if (S.walk && was.step != null) S.walk.step = was.step;
    SOUNDING.length = 0; /* the plan's notes are not sounding: the guards must not read them when the band starts */
    if (typeof hsRing !== 'undefined') hsRing = [];
  }
  return cap;
}
/* plan, arrange, and keep the difference as the lookup table. Returns {notes, moved, out, hit} */
function arrPlan(opt) {
  ARR_MAP = null;
  /* the first plan after a groove loads starts from cold player state (voicing memory, the hook's last note) and
     differs from every later one in a few notes; the second equals what the band then plays (checked in Chrome
     on the frozen grooves: plans 2, 3 and 4 identical). So: one warm-up plan, then the real one. */
  arrCapture();
  const score = arrCapture();
  score.forEach(n => ((n.m0 = n.m), (n.k = arrKey(n.p, n.s, n.m))));
  const r = arrangeScore(score, opt),
    alive = new Set(r.notes),
    map = new Map();
  let moved = 0,
    out = 0;
  for (const n of score) {
    if (!alive.has(n)) {
      map.set(n.k, null);
      out++;
    } else if (n.m !== n.m0) {
      map.set(n.k, n.m);
      moved++;
    }
  }
  ARR_MAP = map;
  ARR_STATS = { notes: score.length, moved, out, hit: 0 };
  return ARR_STATS;
}

/* the plan is made when the band really starts, not when the item is set up: at set-up a groove that has just
   loaded can still be rendering its kits, and a plan made then came back empty (found in Chrome: 0 notes on the
   first visit of an item, 440 on a later one). start() calls this once its own doors are passed; the plan's inner
   start() is let through by ARR_BUSY. */
let ARR_WANT = false,
  ARR_BUSY = false;
function arrAtStart() {
  if (!ARR_WANT || ARR_BUSY || NOTE_ONLY) return;
  ARR_WANT = false;
  ARR_BUSY = true;
  const on = ARR_ON;
  try {
    arrPlan();
  } catch (e) {
    ARR_ERR = String(e);
  } finally {
    ARR_ON = on;
    ARR_BUSY = false;
  }
}

/* ---------- CHORD QUALITY TEST (Wim 2026-12-17: grooves sound "almost there but not quite, note wise") ----------
   Every degree is built as a 7th chord with a 9th (CH t = 1-3-5-7, v = 3-5-7-9) and keys, guitar and strings each
   voice their own picks from it, colour grammar included. With TRIAD_TEST on, the CHORD voices of keys, guitar and
   strings (keysVoice — keys and the strings' held chords — and chankHit strokes of two notes or more) sound plain
   triads of the chord sounding at the step (chordAt): a tone that is the chord's root, third or fifth stays; any
   other tone (the 7th, the 9th, a colour) moves to the nearest triad tone, down on a tie, and is dropped when the
   voicing already holds that pitch (a voicing never loses its last tone). Bass, hook and the strings' melodic line are
   untouched, so the melodies stay exactly as dealt. Default off = today's chords. TODAY kind 'triad'. */
let TRIAD_TEST = false;
function triadMap(t, notes) {
  if (!TRIAD_TEST || !Array.isArray(notes) || !notes.length) return notes;
  const st = arrStepOf(t),
    e = st != null ? chordAt(Math.round(st)) : chtrackEntry(S.ciNow);
  if (!e || e.ci == null || !CH[e.ci]) return notes;
  const tri = CH[e.ci].t.slice(0, 3).map(iv => (e.root + iv) % 12),
    pc = m => ((Math.round(m) % 12) + 12) % 12,
    out = [];
  for (const m of notes) {
    let q = m;
    if (!tri.includes(pc(m)))
      for (let d = 1; d <= 6; d++) {
        if (tri.includes(pc(m - d))) { q = m - d; break; }
        if (tri.includes(pc(m + d))) { q = m + d; break; }
      }
    if (!out.includes(q)) out.push(q);
  }
  return out.length ? out : notes.slice(0, 1);
}
