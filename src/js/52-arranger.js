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
   T  ONE OWNER FOR THE GUIDE TONES. The 3rd and 7th define a chord and are not doubled across parts as a
      tritone: two different parts never sound a tritone together. Only the keys (the chord instrument) may keep
      a real dominant's 3rd and 7th against the hook or the bass.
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
  /* does pitch m, sounding as note n, clash with a settled note? returns the rule letter or null */
  const clash = (n, m) => {
    const [a, b] = arrCover(n);
    for (let s = a; s < b; s++) {
      const L = settled.get(s);
      if (!L) continue;
      for (const y of L) {
        if (y.p === n.p || passing(y)) continue;
        const d = m - y.m,
          ic = ((d % 12) + 12) % 12;
        if (opt.t !== false && ic === 6) {
          const dom = arrDominant(s),
            guide = dom && dom.pulls && [pcOf(m), pcOf(y.m)].every(q => q === (dom.root + 4) % 12 || q === (dom.root + 10) % 12);
          if (!(guide && n.p === 'keys' && (y.p === 'lead' || y.p === 'bass'))) return 'T';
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
            const sc = (dbl.has(pcOf(q)) ? 20 : 0) + (rf.includes(pcOf(q)) ? 10 : 0) + (reach - dist);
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
