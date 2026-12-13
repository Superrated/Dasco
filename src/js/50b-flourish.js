/* ---------- v1.194 RUNS & EMBELLISHMENTS ----------
   At the end of a phrase (bar 4 or 8) one or two parts play a little flourish instead of their own last beat(s):
     HOOK    a pickup run of 3-4 notes up (or down) into the next phrase, plus grace notes and turns on its long notes
     STRINGS a scale run up into the next chord, or a harp-style glissando over the next chord
     BASS    a walk-up into the next root, or octave jumps
     GUITAR  a chord slide from a semitone below, or a single-note hammer-on lick
   Cards marked "runs" do it often; the sound world adds its own signature flourish now and then (string runs in PHILLY, bass walks in NY...).
   Never more than two parts at once, and never over a drum break, a gap or a hush. Always in key. */
/* v1.216 after Wim's review: the chord flourishes are gone (nobody could hear what they added), the rest louder and clearer; bass in 8ths from beat 3 */
const FL_PARTS = ['lead', 'hstr', 'bass', 'chank'],
  FL_FROM = { lead: 12, hstr: 8, bass: 8, chank: 8 },
  FL_WORLD = { live: 'hstr', boogie: 'bass', italo: 'lead', cosmic: 'hstr', french: 'chank', ny: 'bass' };
const flRuns = p => (S.players[p] && S.players[p].spec && S.players[p].spec.runs) || 0,
  flCard = p => flRuns(p) > 0;
/* at every bar start: which parts flourish at the end of this bar */
/* v1.465 Wim: upgrade the runs, embellishments and turnarounds.
   BAND TURNAROUND at the end of 8 bars: ONE part leads the fill (the card part first, then the world's part), the others hold back, the
   drummer's fill comes under it and the band hit on the and-of-4 punctuates it, so everything lands on the one together. Most of those bars
   (6 in 10) also get a TURNAROUND CHORD: the second half of the bar turns to the V chord, bass and chords together, pulling back to the first
   chord. At the end of 4 bars: a small one, one part, the last beat only, about half the time.
   BIGGER VOCABULARY: four kinds per part (was two). HOOK: pickup run up or down, grace notes, octave leap. STRINGS: scale run, glissando,
   fall-off, tremolo swell. BASS: walk-up, octave bounce, chromatic approach, octave drop. GUITAR: chord slide, hammer-on lick, scratch run,
   double-stop slide */
const flFrom = p => (S.flSmall ? 12 : FL_FROM[p]);
function flBar(x) {
  S.flNow = null;
  S.flSmall = false;
  S.flTurn = null;
  /* v1.757 CONFLICTS 12: seeded like the rest of the pipeline (was unseeded Math.random,
     so renders were not reproducible on flourish bars). Same bar, same choices. */
  let _fc = 0;
  const frnd = () => hash01((x.bar + 1) * 7919 + ++_fc * 131);
  const b = x.b,
    pos = x.track && b ? b.i : x.bar % 8;
  /* v1.519 SOLO: bar 1 quotes the groove, then the soloist flourishes every bar, bigger at the end */
  if (b && b.solo && pos >= 1 && x.on(b.solo)) {
    if (!FL_PARTS.includes(b.solo)) return; /* drums/keys solo through fills and stabs in the plan */
    S.flNow = { [b.solo]: pos % 4 };
    S.flSmall = pos < 7;
    return;
  }
  if (pos !== 7 && pos !== 3) return;
  /* the dev FLOURISH review: one part, one kind, every 4 bars ('orn' = only the hook's grace notes and turns) */
  if (S.flForce) {
    if (S.flForce.k !== 'orn' && x.on(S.flForce.p)) S.flNow = { [S.flForce.p]: S.flForce.k };
    return;
  }
  if (b && (b.hush || b.gap8 || b.eroll || b.roll || b.strRun || b.bandStop || b.echoOut || b.halfTime)) return;
  const end = pos === 7,
    w = typeof worldId === 'function' ? worldId() : null,
    L = [];
  FL_PARTS.forEach(p => {
    if (!x.on(p) || flRuns(p) < 0) return;
    const pr = flCard(p) ? (end ? 0.85 : 0.2) : w && FL_WORLD[w] === p ? (end ? 0.3 : 0.05) : 0; /* v1.589 flourish restraint + call-response: bar4 rarer, bar8 answer leads */
    if (pr && frnd() < pr) L.push(p);
  });
  /* v1.497 (5) the end of 8 bars always answers: if no card or world part volunteered, the hook (else strings,
     guitar, bass) leads the turnaround, so bars 5-8 never just copy bars 1-4 */
  if (!L.length && end) {
    /* v1.505 the answer lands on a part that is actually playing: the busiest eligible part leads, so the
       variation is audible even when the hook is sparse (7 of 50 grooves still measured flat) */
    const dens = q => {
      const P = S.players[q] && S.players[q].pat;
      return P && P.length ? P.filter(e => e).length / P.length : 0;
    };
    /* v1.532 the turnaround answer rotates through bass and guitar first: Sergeant and Foxy lead */
    const ans =
      ['bass', 'chank', 'lead', 'hstr'].filter(q => x.on(q) && flRuns(q) >= 0)[Math.floor(frnd() * 2)] ||
      FL_PARTS.filter(q => x.on(q) && flRuns(q) >= 0).sort((a, c) => dens(c) - dens(a))[0];
    if (ans) L.push(ans);
  }
  if (!L.length) return;
  /* one part leads (the card ones first); at bar 4 it is small (the last beat) and only about half the time */
  L.sort(() => frnd() - 0.5).sort((a, c) => flCard(c) - flCard(a));
  if (!end && frnd() < 0.5) return;
  S.flSmall = !end;
  S.flNow = { [L[0]]: Math.floor(frnd() * 4) };
  if (end && S.chordRate !== 2 && !VB && frnd() < 0.6 && !(S.slots || []).includes(10)) S.flTurn = x.bar;
}
/* does the flourish own this part on this step (its own notes rest) */
/* v1.757 CONFLICTS 12: the flourish used to own EVERY step from flFrom to 15, but flPlay
   only emits on some of them per kind (bass k=0/3 silent on odd steps, lead k=2 only at
   bs 14, chank k=0 only at bs 14...) — the written notes on the other steps were muted
   by deletion and nothing played in their place. flEmits mirrors flPlay's step map, so
   the flourish owns only the steps it actually plays; the rest fall through to the
   part's own player. */
function flEmits(p, bs) {
  const k = S.flNow[p],
    from = flFrom(p),
    i = bs - from;
  if (p === 'lead') {
    if (k <= 1) return !(k === 1 && i === 0);
    if (k === 2) return bs === 14;
    return bs === 12 || bs === 14;
  }
  if (p === 'hstr') {
    if (k === 0 || k === 1) return true;
    if (k === 2) return bs === 12;
    return bs >= 12;
  }
  if (p === 'bass') {
    if (k === 2) return bs === from || bs >= 13;
    return i % 2 === 0;
  }
  if (p === 'chank') {
    if (k === 2) return true;
    if (k === 3) return bs === 14 || bs === 15;
    if (k === 0) return bs === 14;
    return i % 2 === 0;
  }
  return true;
}
const flOwns = (p, x) => !!(S.flNow && S.flNow[p] != null && x.bs >= flFrom(p) && flEmits(p, x.bs));
/* v1.402 Wim: the embellishments clashed like the strings did. Runs stepped through the scale, but the chord under them can hold notes
   outside it (MOODY's iv m9 has A-flat in a dorian key whose scale has A). The run's steps now use the scale with the chord's own notes
   swapped in: a scale note a semitone from a note of the sounding chord is replaced by that chord note */
function flPcs(ci) {
  const pc = m => ((m % 12) + 12) % 12,
    C = [...new Set(chordNotes(ci, 60, true).concat(typeof keysChord === 'function' ? keysChord(ci, 60) : []).map(pc))],
    sc = SCALE.map(x => (x + S.key) % 12).filter(q => !C.some(c => c !== q && ((c - q + 12) % 12 === 1 || (q - c + 12) % 12 === 1)));
  return [...new Set(sc.concat(C))];
}
function scStepC(m, n, ci) {
  if (!n || ci == null) return scStep(m, n);
  const pcs = flPcs(ci),
    d = n > 0 ? 1 : -1;
  for (let k = 0; k < Math.abs(n); k++) {
    m += d;
    let g = 0;
    while (!pcs.includes(((m % 12) + 12) % 12) && g++ < 3) m += d;
  }
  return m;
}
/* the next phrase's target note near m: the nearest tone of the next chord */
/* v1.494 a next-chord note played early (octave leap, tremolo, glissando) must not rub the chord still sounding:
   if it sits a half step from a sounding chord note, it becomes the nearest tone of the sounding chord instead */
function flSafe(m, ci) {
  if (ci == null || !CH[ci]) return m;
  const pc = q => ((q % 12) + 12) % 12,
    all = chordNotes(ci, 60, true).concat(chordNotes(ci, 60)).map(pc),
    snd = chordNotes(ci, 60)
      .map(pc)
      .concat(pc(S.key + CH[ci].off));
  return all.includes(pc(m)) || !snd.some(c => (pc(m) - c + 12) % 12 === 1 || (c - pc(m) + 12) % 12 === 1)
    ? m
    : flTarget(ci, m);
}
function flTarget(nci, m) {
  let best = m,
    bd = 99;
  for (let c = -8; c <= 12; c++) {
    const n = chordTone(nci, c, 60);
    if (Math.abs(n - m) < bd) {
      bd = Math.abs(n - m);
      best = n;
    }
  }
  return best;
}
function flPlay(p, x) {
  const k = S.flNow[p],
    t = x.t + (x.sw || 0),
    d = x.d,
    bs = x.bs,
    i = bs - flFrom(p),
    span = 16 - flFrom(p);
  /* the band hit punctuates the turnaround on the and-of-4 (50c-synergy.js): the fill ends just before it */
  if (!S.flSmall && x.hitNow) return;
  if (p === 'lead') {
    /* pickup run: 4 sixteenths (or 3 and a rest) stepping into the next phrase's first chord tone */
    const T = flTarget(x.nci, M.lastLead || leadBase() + 12),
      op = { kind: hookTone(), nodbl: 1, vel: 0.85 + 0.05 * i, orn: 1 },
      n = 4 - i;
    if (k <= 1) {
      if (k === 1 && i === 0) return;
      leadNote(t, scStepC(T, k === 0 ? -n : n, x.ci), d * 0.85, false, op);
    } else if (k === 2) {
      /* grace notes: two quick 32nds from below on the last 8th, into the next phrase */
      if (bs === 14)
        [-2, -1].forEach((s, j) =>
          leadNote(t + j * d * 0.5, scStepC(T, s, x.ci), d * 0.45, false, { ...op, vel: 0.8 })
        );
    } else if (bs === 12 || bs === 14)
      leadNote(t, flSafe(T, x.ci) - (bs === 12 ? 12 : 0), d * 1.7, bs === 14, op); /* octave leap: low, then up */
  } else if (p === 'hstr') {
    /* the run starts from a note of the scale (a chord tone outside the scale made the run sound off key) */
    const T0 = flTarget(x.nci, 74),
      T = SCALE.includes((((T0 - S.key) % 12) + 12) % 12) ? T0 : scStep(T0 - 1, 1);
    if (k === 0) {
      /* scale run up over the last beats into the next chord */
      hsNote(t, scStepC(T, i - span, x.ci), d * 0.9, 0, 0.8 + 0.04 * i);
    } else if (k === 2) {
      /* fall-off: a high note that falls away, on the last beat */
      if (bs === 12) pullDown(t, x.ci);
    } else if (k === 3) {
      /* tremolo swell: the next chord's top note in 32nds, growing into the bar line */
      if (bs >= 12) [0, 0.5].forEach(h => hsNote(t + h * d, flSafe(T, x.ci), d * 0.45, 0, 0.4 + 0.12 * (bs - 12)));
    } else {
      /* glissando: two 32nds per step over the next chord's tones, falling from high */
      [0, 0.5].forEach((h, j) => hsNote(t + h * d, flSafe(chordTone(x.nci, 11 - (i * 2 + j) % 12, 62), x.ci), d * 0.6, 0, 0.75));
    }
  } else if (p === 'keys') {
    if (k === 0) {
      /* gospel run: six notes climbing to the next chord's top */
      /* the run stays under the hook's middle note, like the chords do (when there is a hook) */
      const hm = x.on('lead') ? hookMid() : null,
        T = flTarget(x.nci, hm != null ? Math.min(76, hm - 2) : 76);
      keysNote(t, [scStepC(T, i - 6, x.ci)], d * 0.9, { vel: 0.06 + 0.004 * i, stab: true });
    } else if (bs === 12) {
      /* rolled chord: the next chord, one note after the other, 25 ms apart, from the bottom */
      const V = chordNotes(x.nci, 55);
      V.forEach((m, j) => keysNote(t + j * 0.025, [m], d * 3.6, { vel: 0.07, stab: true }));
    }
  } else if (p === 'bass') {
    const R = bassRoot(x.ci),
      N = bassRoot(x.nci);
    /* in 8ths over beats 3 and 4, so you hear it: the walk-up (root, then three steps up into the next root) or the octave bounce */
    const o = 12 * kn('bass', 'oct', 0);
    if (k === 2) {
      /* chromatic approach: the root, then three 16ths climbing a half step at a time into the next root */
      if (bs === flFrom(p)) bassNote(t + x.f('bass'), R + o, d * 1.6, { len: 2, v: 1 });
      else if (bs >= 13) bassNote(t + x.f('bass'), N - (16 - bs) + o, d * 0.9, { len: 1, v: 0.95 });
      return;
    }
    if (k === 3) {
      /* octave drop: the octave up, then down the scale in 8ths into the next root */
      if (i % 2) return;
      const j = i / 2,
        steps = span / 2;
      bassNote(t + x.f('bass'), (j === 0 ? R + 12 : scStepC(N, steps - j, x.ci)) + o, d * 1.6, { len: 2, v: 1 });
      return;
    }
    if (i % 2) return;
    const j = i / 2;
    let m;
    if (k === 0) m = j === 0 ? R : scStepC(N, j - span / 2, x.ci);
    else m = j % 2 ? R + 12 : R;
    bassNote(t + x.f('bass'), m + o, d * 1.6, { len: 2, v: 1 });
  } else if (p === 'chank') {
    if (k === 2) {
      /* scratch run: muted 16ths, the and-of-4 accented */
      chankHit(t, gtrVoicing(x.ci), 'm', i % 2 === 1, bs === 14 ? 1 : 0.7);
      return;
    }
    if (k === 3) {
      /* double-stop slide: the next chord's third and fifth, sliding up a whole step into place on the and-of-4 */
      if (bs === 14)
        chankHit(
          t,
          [chordTone(x.nci, 1, 64), chordTone(x.nci, 2, 64)].map(m => m - 2),
          'n',
          false,
          1,
          d * 0.8
        );
      if (bs === 15) chankHit(t, [chordTone(x.nci, 1, 64), chordTone(x.nci, 2, 64)], 'n', false, 1, d * 1.4);
      return;
    }
    if (k === 0) {
      /* chord slide: the next chord a semitone below on the "and" of beat 4, then into it on the bar line (the bar plays it) */
      /* one slide only (two hits felt too busy), louder */
      if (bs === 14) chankHit(t, chordNotes(x.nci, 60).map(m => m - 1), 'R', false, 1, d * 1.8);
    } else {
      /* hammer-on lick in 8ths over beats 3 and 4: the third, a step up, back, and the fifth, louder */
      if (i % 2) return;
      const r = chordTone(x.ci, 1, 64),
        L = [r, scStepC(r, 1, x.ci), r, chordTone(x.ci, 2, 64)];
      chankHit(t, [L[(i / 2 + (4 - span / 2)) % 4]], 'n', i === 2, 1);
    }
  }
}
/* HOOK ORNAMENTS on a "runs" hook card: a long note now and then gets a grace note from below, or a quick turn (note, step above, note).
   leadNote asks this first; it returns true when it played the note itself (every note it plays is marked orn, so it never ornaments twice) */
function flOrnament(t, m, len, slide, op) {
  const d = sd();
  if (op.orn || slide || !flCard('lead') || !(len > d * 2.5) || !ctx || Math.random() >= (S.flForce && S.flForce.k === 'orn' ? 0.6 : 0.22)) return false;
  const o = { ...op, orn: 1, nodbl: 1, vel: (op.vel || 0.9) * 0.7 };
  if (Math.random() < 0.5 && t - d * 0.5 > ctx.currentTime + 0.01) {
    leadNote(t - d * 0.5, scStepC(m, -1, S.ciNow), d * 0.45, false, o);
    leadNote(t, m, len, true, { ...op, orn: 1 });
    return true;
  }
  leadNote(t, m, d * 0.5, false, { ...op, orn: 1 });
  leadNote(t + d * 0.5, scStepC(m, 1, S.ciNow), d * 0.45, true, o);
  leadNote(t + d, m, len - d, true, { ...op, orn: 1, nodbl: 1 });
  return true;
}
