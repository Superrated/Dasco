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
/* THE SEATS (24b-talk.js): a seat card (brass, organ, guitar lick, arp on the strings' voices) plays no strings
   flourish: a string run, gliss or tremolo on an organ stab was heard as a fault */
const flRuns = p =>
    p === 'hstr' && typeof ansSeatNow === 'function' && ansSeatNow() ? -1 : (S.players[p] && S.players[p].spec && S.players[p].spec.runs) || 0,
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
  if (nightOn()) return; /* DARK HOUSE: nothing decorates the line */
  /* v1.757 CONFLICTS 12: seeded like the rest of the pipeline (was unseeded Math.random,
     so renders were not reproducible on flourish bars). Same bar, same choices. */
  let _fc = 0;
  const frnd = () => hash01((x.bar + 1) * 7919 + ++_fc * 131);
  const b = x.b,
    pos = x.track && b ? b.i : x.bar % 8;
  /* v1.519 SOLO: bar 1 quotes the groove, then the soloist flourishes every bar, bigger at the end */
  if (b && b.solo && pos >= 1 && x.on(b.solo)) {
    if (!FL_PARTS.includes(b.solo)) return; /* drums/keys solo through fills and stabs in the plan */
    S.flNow = { [b.solo]: XF_CLASSIC[b.solo][pos % 4] }; /* the soloist cycles the classic four */
    S.flSmall = pos < 7;
    return;
  }
  if (pos !== 7 && pos !== 3) return;
  /* the dev FLOURISH review: one part, one kind, every 4 bars ('orn' = only the hook's grace notes and turns) */
  if (S.flForce) {
    /* a number names a classic kind (the REVIEW list), a string names a transform directly */
    if (S.flForce.k !== 'orn' && x.on(S.flForce.p))
      S.flNow = { [S.flForce.p]: typeof S.flForce.k === 'number' ? XF_CLASSIC[S.flForce.p][S.flForce.k] : S.flForce.k };
    return;
  }
  if (b && (b.hush || b.gap8 || b.eroll || b.roll || b.strRun || b.bandStop || b.echoOut || b.halfTime)) return;
  /* PHRASE ENDS, ONE OWNER (50a-phrase-own.js): in the groove only the part that owns this phrase end flourishes
     (small at bar 4); under the drummer's fill nobody does. The turnaround chord keeps its 6 in 10 at bar 8. */
  if (pownLive(x)) {
    const o = pownOwner(x);
    /* a card that plays at the phrase end by itself is the figure: no run on top of it */
    if (FL_PARTS.includes(o) && !POWN.card && x.on(o) && flRuns(o) >= 0) {
      S.flSmall = pos !== 7;
      S.flNow = { [o]: xformPick(o, x, frnd) };
    }
    if (pos === 7 && S.chordRate !== 2 && !VB && frnd() < 0.6 && !(S.slots || []).includes(10)) S.flTurn = x.bar;
    return;
  }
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
  S.flNow = { [L[0]]: xformPick(L[0], x, frnd) };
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
  let k = S.flNow[p];
  /* v1.760 union: flNow holds transform NAMES since the Impro-Visor batch; a classic
     name maps back to its old index for the step map below, a new transform owns the
     whole slot (its play self-gates per step, as flOwns alone did before this map) */
  if (typeof k === 'string') {
    const e = XFORM.find(q => q.part === p && q.name === k);
    if (!e || e.old < 0) return true;
    k = e.old;
  }
  const from = flFrom(p),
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
/* the generated approach notes around the chord tone of ci that m is (00-core.js chordApproaches):
   the scale steps and the chromatic neighbours that walk into it, as absolute pitches near m */
function flAppr(ci, m) {
  const A = chordApproaches(ci);
  if (!A.length) return null;
  const rp = (((S.key + CH[ci].off) % 12) + 12) % 12,
    rel = (((m - rp) % 12) + 12) % 12,
    e = A.find(a => (((a.tone % 12) + 12) % 12) === rel) || A[0];
  return {
    target: m,
    stepHi: m + (e.step[1] - e.tone),
    stepLo: m + (e.step[0] - e.tone),
    semiHi: m + (e.semi[1] - e.tone),
    semiLo: m + (e.semi[0] - e.tone)
  };
}
/* ---------- v1.757 THE TRANSFORM TABLE (the Impro-Visor steal, reimplemented) ----------
   Every flourish kind is now a named transform in one table, in the shape Impro-Visor's
   transforms use: {name, type (embellishment | motif), part, old (the classic kind index it
   ports, -1 when new), w (weight in the pick), guard (a context test, or null), play}.
   The four classics per part are ported behaviour-first (old 0-3, weight 1 each, no pick
   guard); the new vocabulary the format makes cheap stands behind them at lower weights:
   enclosure (around the target, from the generated approach lists), passing (a chromatic
   climb into the target), triplet (an arpeggio in triplets), split (the run compressed
   into the last beat). Transforms only ever play inside a flourish slot (flBar decides
   where those are, with all its restraint rules) and never touch a written note.
   The full vocabulary is the only pool now (the classics-only A/B retired with the
   v1.861 TODAY reset). */
const XFORM = [
  /* HOOK classics */
  {
    name: 'pickup-up', type: 'motif', part: 'lead', old: 0, w: 1, guard: null,
    play(p, x) {
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p),
        T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85 + 0.05 * i, orn: 1 };
      leadNote(t, scStepC(T, -(4 - i), x.ci), d * 0.85, false, op);
    }
  },
  {
    name: 'pickup-down', type: 'motif', part: 'lead', old: 1, w: 1, guard: null,
    play(p, x) {
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p);
      if (i === 0) return;
      const T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85 + 0.05 * i, orn: 1 };
      leadNote(t, scStepC(T, 4 - i, x.ci), d * 0.85, false, op);
    }
  },
  {
    name: 'grace', type: 'embellishment', part: 'lead', old: 2, w: 1, guard: null,
    play(p, x) {
      if (x.bs !== 14) return;
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p),
        T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85 + 0.05 * i, orn: 1 };
      /* grace notes: two quick 32nds from below on the last 8th, into the next phrase */
      [-2, -1].forEach((s, j) => leadNote(t + j * d * 0.5, scStepC(T, s, x.ci), d * 0.45, false, { ...op, vel: 0.8 }));
    }
  },
  {
    name: 'leap', type: 'motif', part: 'lead', old: 3, w: 1, guard: null,
    play(p, x) {
      if (x.bs !== 12 && x.bs !== 14) return;
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p),
        T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85 + 0.05 * i, orn: 1 };
      /* octave leap: low, then up */
      leadNote(t, flSafe(T, x.ci) - (x.bs === 12 ? 12 : 0), d * 1.7, x.bs === 14, op);
    }
  },
  /* HOOK new vocabulary */
  {
    name: 'enclosure', type: 'motif', part: 'lead', old: -1, w: 0.6, guard: x => !!CH[x.nci],
    play(p, x) {
      /* around the target before it lands: a scale step above, the chromatic note below
         (both from the generated approach list of the next chord), then the target early */
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs,
        T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85, orn: 1 },
        A = flAppr(x.nci, T);
      if (!A) return;
      if (bs === 13) leadNote(t, A.stepHi, d * 0.85, false, op);
      else if (bs === 14) leadNote(t, flSafe(A.semiLo, x.ci), d * 0.85, false, op);
      else if (bs === 15) leadNote(t, T, d * 0.9, false, { ...op, vel: 0.95 });
    }
  },
  {
    name: 'passing', type: 'motif', part: 'lead', old: -1, w: 0.5, guard: x => !!CH[x.nci],
    play(p, x) {
      /* a chromatic climb into the target, a semitone a step (the bass's chromatic
         approach, stretched over the whole slot) */
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p), span = 16 - flFrom(p),
        T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85 + 0.05 * i, orn: 1 };
      leadNote(t, T - (span - i), d * 0.85, false, op);
    }
  },
  {
    name: 'triplet', type: 'motif', part: 'lead', old: -1, w: 0.5, guard: x => !!CH[x.nci],
    play(p, x) {
      /* the next chord arpeggiated in triplets over the last beat, climbing to its top */
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs;
      if (bs !== 14 && bs !== 15) return;
      const T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.85, orn: 1 },
        j0 = (bs - 14) * 3;
      [0, 1, 2].forEach(j =>
        leadNote(t + (j * d) / 3, flSafe(chordTone(x.nci, j0 + j - 2, T), x.ci), d * 0.3, false, {
          ...op,
          vel: 0.8 + 0.03 * (j0 + j)
        })
      );
    }
  },
  {
    name: 'split', type: 'motif', part: 'lead', old: -1, w: 0.5, guard: x => !!CH[x.nci],
    play(p, x) {
      /* split-half: the first half of the slot rests, the pickup run is compressed
         into the last beat at double speed */
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs;
      if (bs < 14) return;
      const T = flTarget(x.nci, M.lastLead || leadBase() + 12),
        op = { kind: hookTone(), nodbl: 1, vel: 0.9, orn: 1 },
        j0 = (bs - 14) * 2;
      [0, 1].forEach(j => leadNote(t + j * d * 0.5, scStepC(T, j0 + j - 4, x.ci), d * 0.4, false, op));
    }
  },
  /* STRINGS classics */
  {
    name: 'run-up', type: 'motif', part: 'hstr', old: 0, w: 1, guard: null,
    play(p, x) {
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p), span = 16 - flFrom(p),
        T0 = flTarget(x.nci, 74),
        T = SCALE.includes((((T0 - S.key) % 12) + 12) % 12) ? T0 : scStep(T0 - 1, 1);
      /* scale run up over the last beats into the next chord */
      runLift(t, d); /* a string run is heard over the band (50-sequencer.js) */
      hsNote(t, scStepC(T, i - span, x.ci), d * 0.9, 0, 0.8 + 0.04 * i);
    }
  },
  {
    name: 'gliss', type: 'motif', part: 'hstr', old: 1, w: 1, guard: null,
    play(p, x) {
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p);
      /* glissando: two 32nds per step over the next chord's tones, falling from high */
      [0, 0.5].forEach((h, j) => hsNote(t + h * d, flSafe(chordTone(x.nci, 11 - (i * 2 + j) % 12, 62), x.ci), d * 0.6, 0, 0.75));
    }
  },
  {
    name: 'fall', type: 'embellishment', part: 'hstr', old: 2, w: 1, guard: null,
    play(p, x) {
      /* fall-off: a high note that falls away, on the last beat */
      if (x.bs === 12) pullDown(x.t + (x.sw || 0), x.ci);
    }
  },
  {
    name: 'tremolo', type: 'motif', part: 'hstr', old: 3, w: 1, guard: null,
    play(p, x) {
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs,
        T0 = flTarget(x.nci, 74),
        T = SCALE.includes((((T0 - S.key) % 12) + 12) % 12) ? T0 : scStep(T0 - 1, 1);
      /* tremolo swell: the next chord's top note in 32nds, growing into the bar line */
      if (bs >= 12) [0, 0.5].forEach(h => hsNote(t + h * d, flSafe(T, x.ci), d * 0.45, 0, 0.4 + 0.12 * (bs - 12)));
    }
  },
  /* STRINGS new vocabulary */
  {
    name: 'passing', type: 'motif', part: 'hstr', old: -1, w: 0.6, guard: x => !!CH[x.nci],
    play(p, x) {
      /* a chromatic riser into the next chord's top note, kept off the sounding chord by flSafe */
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p), span = 16 - flFrom(p),
        T0 = flTarget(x.nci, 74),
        T = SCALE.includes((((T0 - S.key) % 12) + 12) % 12) ? T0 : scStep(T0 - 1, 1);
      runLift(t, d); /* a string run is heard over the band (50-sequencer.js) */
      hsNote(t, flSafe(T - (span - i), x.ci), d * 0.9, 0, 0.8 + 0.04 * i);
    }
  },
  /* BASS classics */
  {
    name: 'walk-up', type: 'motif', part: 'bass', old: 0, w: 1, guard: null,
    play(p, x) {
      const i = x.bs - flFrom(p);
      if (i % 2) return;
      const t = x.t + (x.sw || 0), d = x.d, span = 16 - flFrom(p), j = i / 2,
        R = bassRoot(x.ci), N = bassRoot(x.nci), o = voiceOct('bass'),
        m = j === 0 ? R : scStepC(N, j - span / 2, x.ci);
      bassNote(t + x.f('bass'), m + o, d * 1.6, { len: 2, v: 1, raw: 1 });
    }
  },
  {
    name: 'octave-bounce', type: 'motif', part: 'bass', old: 1, w: 1, guard: null,
    play(p, x) {
      const i = x.bs - flFrom(p);
      if (i % 2) return;
      const t = x.t + (x.sw || 0), d = x.d, j = i / 2,
        R = bassRoot(x.ci), o = voiceOct('bass');
      bassNote(t + x.f('bass'), (j % 2 ? R + 12 : R) + o, d * 1.6, { len: 2, v: 1, raw: 1 });
    }
  },
  {
    name: 'chrom-approach', type: 'motif', part: 'bass', old: 2, w: 1, guard: null,
    play(p, x) {
      /* chromatic approach: the root, then three 16ths climbing a half step at a time into the next root */
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs,
        R = bassRoot(x.ci), N = bassRoot(x.nci), o = voiceOct('bass');
      if (bs === flFrom(p)) bassNote(t + x.f('bass'), R + o, d * 1.6, { len: 2, v: 1, raw: 1 });
      else if (bs >= 13) bassNote(t + x.f('bass'), N - (16 - bs) + o, d * 0.9, { len: 1, v: 0.95, raw: 1 });
    }
  },
  {
    name: 'octave-drop', type: 'motif', part: 'bass', old: 3, w: 1, guard: null,
    play(p, x) {
      /* octave drop: the octave up, then down the scale in 8ths into the next root */
      const i = x.bs - flFrom(p);
      if (i % 2) return;
      const t = x.t + (x.sw || 0), d = x.d, span = 16 - flFrom(p), j = i / 2, steps = span / 2,
        R = bassRoot(x.ci), N = bassRoot(x.nci), o = voiceOct('bass');
      bassNote(t + x.f('bass'), (j === 0 ? R + 12 : scStepC(N, steps - j, x.ci)) + o, d * 1.6, { len: 2, v: 1, raw: 1 });
    }
  },
  /* BASS new vocabulary */
  {
    name: 'enclosure', type: 'motif', part: 'bass', old: -1, w: 0.6,
    guard: x => !!CH[x.ci] && !!CH[x.nci],
    play(p, x) {
      /* the anchor root, then around the next root from the generated approach list:
         the scale step above, the chromatic note below, the root itself a step early */
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs,
        R = bassRoot(x.ci), N = bassRoot(x.nci), o = voiceOct('bass'),
        A = chordApproaches(x.nci)[0];
      if (!A) return;
      if (bs === flFrom(p)) bassNote(t + x.f('bass'), R + o, d * 1.6, { len: 2, v: 1, raw: 1 });
      else if (bs === 13) bassNote(t + x.f('bass'), N + A.step[1] + o, d * 0.9, { len: 1, v: 0.95, raw: 1 });
      else if (bs === 14) bassNote(t + x.f('bass'), N + A.semi[0] + o, d * 0.9, { len: 1, v: 0.95, raw: 1 });
      else if (bs === 15) bassNote(t + x.f('bass'), N + o, d * 0.9, { len: 1, v: 1, raw: 1 });
    }
  },
  /* GUITAR classics */
  {
    name: 'slide', type: 'motif', part: 'chank', old: 0, w: 1, guard: null,
    play(p, x) {
      /* chord slide: the next chord a semitone below on the "and" of beat 4, then into it on the bar line (the bar plays it) */
      if (x.bs === 14) chankHit(x.t + (x.sw || 0), chordNotes(x.nci, 60).map(m => m - 1), 'R', false, 1, x.d * 1.8);
    }
  },
  {
    name: 'hammer', type: 'motif', part: 'chank', old: 1, w: 1, guard: null,
    play(p, x) {
      /* hammer-on lick in 8ths over beats 3 and 4: the third, a step up, back, and the fifth, louder */
      const i = x.bs - flFrom(p);
      if (i % 2) return;
      const t = x.t + (x.sw || 0), span = 16 - flFrom(p),
        r = chordTone(x.ci, 1, 64),
        L = [r, scStepC(r, 1, x.ci), r, chordTone(x.ci, 2, 64)];
      chankHit(t, [L[(i / 2 + (4 - span / 2)) % 4]], 'n', i === 2, 1);
    }
  },
  {
    name: 'scratch', type: 'embellishment', part: 'chank', old: 2, w: 1, guard: null,
    play(p, x) {
      /* scratch run: muted 16ths, the and-of-4 accented */
      chankHit(x.t + (x.sw || 0), mayAlterPat('chank') ? gtrVoicing(x.ci).map(m => gtrGuard(m, x.ci)) : gtrVoicing(x.ci), 'm', (x.bs - flFrom(p)) % 2 === 1, x.bs === 14 ? 1 : 0.7); /* CHANK CHORD GUARD */
    }
  },
  {
    name: 'dbl-slide', type: 'motif', part: 'chank', old: 3, w: 1, guard: null,
    play(p, x) {
      /* double-stop slide: the next chord's third and fifth, sliding up a whole step into place on the and-of-4 */
      const t = x.t + (x.sw || 0), d = x.d;
      if (x.bs === 14)
        chankHit(t, [chordTone(x.nci, 1, 64), chordTone(x.nci, 2, 64)].map(m => m - 2), 'n', false, 1, d * 0.8);
      if (x.bs === 15) chankHit(t, [chordTone(x.nci, 1, 64), chordTone(x.nci, 2, 64)], 'n', false, 1, d * 1.4);
    }
  },
  /* GUITAR new vocabulary */
  {
    name: 'triplet', type: 'motif', part: 'chank', old: -1, w: 0.4, guard: x => !!CH[x.nci],
    play(p, x) {
      /* the next chord arpeggiated in triplets over the last beat, up and back down */
      const t = x.t + (x.sw || 0), d = x.d, bs = x.bs;
      if (bs !== 14 && bs !== 15) return;
      const V = chordNotes(x.nci, 60),
        seq = [0, 1, 2, 3, 2, 1],
        j0 = (bs - 14) * 3;
      [0, 1, 2].forEach(j =>
        chankHit(t + (j * d) / 3, [V[Math.min(seq[j0 + j], V.length - 1)]], 'n', j0 + j === 3, 0.9, d * 0.3)
      );
    }
  },
  /* KEYS classics (not in FL_PARTS: reached only when a plan or the dev review names them) */
  {
    name: 'gospel-run', type: 'motif', part: 'keys', old: 0, w: 1, guard: null,
    play(p, x) {
      /* gospel run: six notes climbing to the next chord's top, under the hook's middle note */
      const t = x.t + (x.sw || 0), d = x.d, i = x.bs - flFrom(p),
        hm = x.on('lead') ? hookMid() : null,
        T = flTarget(x.nci, hm != null ? Math.min(76, hm - 2) : 76);
      keysNote(t, [scStepC(T, i - 6, x.ci)], d * 0.9, { vel: 0.06 + 0.004 * i, stab: true });
    }
  },
  {
    name: 'rolled', type: 'motif', part: 'keys', old: 1, w: 1, guard: null,
    play(p, x) {
      /* rolled chord: the next chord, one note after the other, 25 ms apart, from the bottom */
      if (x.bs !== 12) return;
      const t = x.t + (x.sw || 0), d = x.d,
        V = chordNotes(x.nci, 55);
      V.forEach((m, j) => keysNote(t + j * 0.025, [m], d * 3.6, { vel: 0.07, stab: true }));
    }
  }
];
/* the classic kind names per part, in the old index order (the solo cycle, the REVIEW list) */
const XF_CLASSIC = {};
XFORM.forEach(e => {
  if (e.old >= 0) (XF_CLASSIC[e.part] = XF_CLASSIC[e.part] || [])[e.old] = e.name;
});
/* one weighted draw over the part's transforms whose guard passes (the classics always pass) */
function xformPick(p, x, rand = Math.random) {
  const pool = XFORM.filter(e => e.part === p && (!e.guard || e.guard(x)));
  let tot = 0;
  pool.forEach(e => (tot += e.w));
  let r = rand() * tot;
  for (const e of pool) {
    r -= e.w;
    if (r < 0) return e.name;
  }
  return pool[pool.length - 1].name;
}
function flPlay(p, x) {
  const e = XFORM.find(q => q.part === p && q.name === S.flNow[p]);
  if (!e) return;
  /* the band hit punctuates the turnaround on the and-of-4 (50c-synergy.js): the fill ends just before it */
  if (!S.flSmall && x.hitNow) return;
  e.play(p, x);
}
/* HOOK ORNAMENTS on a "runs" hook card, also transforms (embellishments in the same table
   shape): the two classics — a grace note from below, a quick turn (note, step above, note) —
   plus the new vocabulary: a mordent (the step above first, very short, then the note), a
   double grace (two steps up from below) and an enclosure (a step above, the chromatic note
   below from the generated approach list, then the note). A guard is a time check: the
   ornament needs room before the note. A picked ornament whose guard fails falls back to
   the classics, grace first — exactly what the old 50/50 roll did when the grace had no room.
   ORN_KIND names the last ornament that fired, for the dev tools. */
let ORN_KIND = null;
/* the clock the ornaments' "is there still time before this note" guards read: the audio clock when playing,
   none in the Node plan (PLAN_ONLY, no ctx). Until ARND's batch flOrnament refused outright without a ctx, so the
   planners never dealt an ornament that playback played (and skipped its dice) */
const flNow = () => (ctx && !PLAN_ONLY() ? ctx.currentTime : -1);
const ORN = [
  {
    name: 'grace', type: 'embellishment', old: 0, w: 1,
    guard: t => t - sd() * 0.5 > flNow() + 0.01,
    play(t, m, len, op, o) {
      const d = sd();
      leadNote(t - d * 0.5, scStepC(m, -1, S.ciNow), d * 0.45, false, o);
      leadNote(t, m, len, true, { ...op, orn: 1 });
    }
  },
  {
    name: 'turn', type: 'embellishment', old: 1, w: 1, guard: null,
    play(t, m, len, op, o) {
      const d = sd();
      leadNote(t, m, d * 0.5, false, { ...op, orn: 1 });
      leadNote(t + d * 0.5, scStepC(m, 1, S.ciNow), d * 0.45, true, o);
      leadNote(t + d, m, len - d, true, { ...op, orn: 1, nodbl: 1 });
    }
  },
  {
    name: 'mordent', type: 'embellishment', old: -1, w: 0.6, guard: null,
    play(t, m, len, op, o) {
      const d = sd();
      leadNote(t, scStepC(m, 1, S.ciNow), d * 0.45, false, o);
      leadNote(t + d * 0.5, m, len - d * 0.5, true, { ...op, orn: 1 });
    }
  },
  {
    name: 'grace2', type: 'embellishment', old: -1, w: 0.5,
    guard: t => t - sd() > flNow() + 0.01,
    play(t, m, len, op, o) {
      const d = sd();
      leadNote(t - d, scStepC(m, -2, S.ciNow), d * 0.45, false, o);
      leadNote(t - d * 0.5, scStepC(m, -1, S.ciNow), d * 0.45, false, o);
      leadNote(t, m, len, true, { ...op, orn: 1 });
    }
  },
  {
    name: 'enclosure', type: 'embellishment', old: -1, w: 0.5,
    guard: t => t - sd() > flNow() + 0.01,
    play(t, m, len, op, o) {
      const d = sd(),
        A = flAppr(S.ciNow, m),
        hi = A ? A.stepHi : scStepC(m, 1, S.ciNow),
        lo = A ? flSafe(A.semiLo, S.ciNow) : m - 1;
      leadNote(t - d, hi, d * 0.45, false, o);
      leadNote(t - d * 0.5, lo, d * 0.45, false, o);
      leadNote(t, m, len, true, { ...op, orn: 1 });
    }
  }
];
/* leadNote asks this first; it returns true when it played the note itself (every note it
   plays is marked orn, so it never ornaments twice). One weighted draw picks the ornament
   from the whole table. */
function flOrnament(t, m, len, slide, op) {
  const d = sd();
  if (op.orn || op.top || slide || !flCard('lead') || !(len > d * 2.5) || Math.random() >= (S.flForce && S.flForce.k === 'orn' ? 0.6 : 0.22)) return false;
  const o = { ...op, orn: 1, nodbl: 1, vel: (op.vel || 0.9) * 0.7 },
    pool = ORN;
  let tot = 0;
  pool.forEach(e => (tot += e.w));
  let r = Math.random() * tot,
    pick = pool[pool.length - 1];
  for (const e of pool) {
    r -= e.w;
    if (r < 0) {
      pick = e;
      break;
    }
  }
  if (pick.guard && !pick.guard(t))
    pick = pool.find(e => e.name === 'grace' && !e.guard(t)) || pool.find(e => e.name === 'turn');
  ORN_KIND = pick.name;
  pick.play(t, m, len, op, o);
  return true;
}
