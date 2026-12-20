/* 2026-12-20 PHYSICAL BRASS (beta, TODAY brphys): BRASS STAB plays on the physical horn (PhysBrass, mi-worklet.js,
   after Rubato Lab's Plaits Palette Brass engine) instead of the VA stab. BRPHYS_OLD = the VA stab as before, reset by
   tnResetAB(). Only the worklet voice changes: the card, its notes, the sound's name, TRIM and fall stay BRASS STAB's. */
let BRPHYS_OLD = false;
const psKind = k => (k === 'pbrstab' && !BRPHYS_OLD ? 'pbrphys' : k);
/* plucked string (Karplus-Strong), rendered once per note and cached */
const ksCache = new Map();
function ks(midi, bright, loss, secs) {
  const key = midi + '|' + bright + '|' + loss;
  let b = ksCache.get(key);
  if (b) return b;
  const sr = ctx.sampleRate,
    N = Math.max(2, Math.round(sr / mtof(midi) - 0.5)),
    len = Math.floor(sr * secs);
  b = ctx.createBuffer(1, len, sr);
  const d = b.getChannelData(0);
  let lp = 0,
    mean = 0;
  for (let i = 0; i < N; i++) {
    lp += bright * (ARND() * 2 - 1 - lp);
    d[i] = lp;
    mean += lp;
  }
  mean /= N;
  for (let i = 0; i < N; i++) d[i] -= mean;
  for (let i = N; i < len; i++) d[i] = loss * 0.5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
  let pk = 0;
  for (let i = 0; i < len; i++) {
    const a = Math.abs(d[i]);
    if (a > pk) pk = a;
  }
  if (pk > 0) for (let i = 0; i < len; i++) d[i] *= 0.9 / pk;
  ksCache.set(key, b);
  return b;
}
/* steel string: bright plucked string with a pick-position comb, slow high-end loss so the metal rings */
function ksSteel(midi, bright, blend) {
  const key = 's' + midi + '|' + bright + '|' + blend;
  let b = ksCache.get(key);
  if (b) return b;
  const sr = ctx.sampleRate,
    N = Math.max(4, Math.round(sr / mtof(midi) - blend)),
    len = Math.floor(sr * 2.2);
  b = ctx.createBuffer(1, len, sr);
  const d = b.getChannelData(0);
  const ex = new Float32Array(N);
  let lp = 0;
  for (let i = 0; i < N; i++) {
    lp += bright * (ARND() * 2 - 1 - lp);
    ex[i] = lp;
  }
  const pp = Math.max(1, Math.round(N * 0.14));
  let mean = 0;
  for (let i = 0; i < N; i++) {
    d[i] = ex[i] - ex[(i - pp + N) % N];
    mean += d[i];
  }
  mean /= N;
  for (let i = 0; i < N; i++) d[i] -= mean;
  const loss = 0.9992;
  for (let i = N; i < len; i++) d[i] = loss * ((1 - blend) * d[i - N] + blend * (i - N - 1 >= 0 ? d[i - N - 1] : 0));
  let pk = 0;
  for (let i = 0; i < len; i++) {
    const a = Math.abs(d[i]);
    if (a > pk) pk = a;
  }
  if (pk > 0) for (let i = 0; i < len; i++) d[i] *= 0.9 / pk;
  ksCache.set(key, b);
  return b;
}
const BASSM = {
  finger: { b: 0.55, bl: 0.3, pres: 3, lp: 3200, open: 5, q: 0.8, top: 0.34, v: 0.5 },
  pick: { b: 1, bl: 0.2, pres: 7, lp: 5200, open: 8, q: 1.1, top: 0.48, v: 0.47 },
  slap: { b: 1, bl: 0.12, pres: 10, lp: 7500, open: 14, q: 3, top: 0.6, v: 0.45 }
};
/* bass = round body (saw through a closing filter + sine fundamental) with the steel string layered on top */
/* sub layer: a clean sine under the bass (an octave down when the note is high), gliding with slides */
function subNote(t, m, len, o) {
  if (!M.bassSub || o.ghost || bassTone() === 'sub') return null;
  let f = mtof(m < 50 ? m : m - 12);
  const v = (o.v ?? 1) * 0.2 * (S.pack === 'rink' ? 2.2 : 1); /* v1.511 rink measured 1% sub: its kit/bass combo has almost no sub content, so the sub sine carries it */
  if (o.slide && M.subO && M.subEnd > t) {
    /* CLAUDE NOTE-FAULTS #6: on a slide the sub follows the bass, not the raw
       note number. Near the 50 border the octave is the one nearer the sub
       that is still ringing (a slide up across 50 used to glide the sub DOWN
       an octave), and the glide constant matches the worklet bass, whose
       per-sample approach settles in roughly 20-30 ms — the old 0.03 constant
       needs about 90 ms to arrive, flat for most of a 16th. */
    const cur = M.subO.frequency.value;
    if (cur > 0) {
      const alt = mtof(m < 50 ? m - 12 : m);
      if (Math.abs(Math.log(alt / cur)) < Math.abs(Math.log(f / cur))) f = alt;
    }
    M.subO.frequency.setTargetAtTime(f, t, 0.008);
    if (len != null) {
      M.subG.gain.setTargetAtTime(0, t + len, 0.03);
      M.subEnd = t + len + 0.2;
      try {
        M.subO.stop(t + len + 0.3);
      } catch (e) {
        quiet(e);
      }
    }
    return {
      stop(at) {
        M.subG && M.subG.gain.setTargetAtTime(0, at, 0.03);
      }
    };
  }
  const o2 = osc('sine', f, t),
    g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.006);
  if (len != null) g.gain.setTargetAtTime(0, t + len, 0.035);
  o2.connect(g).connect(M.bassSub);
  o2.start(t);
  const end = len != null ? t + len + 0.3 : t + 30;
  o2.stop(end);
  M.subO = o2;
  M.subG = g;
  M.subEnd = end;
  return {
    stop(at) {
      g.gain.setTargetAtTime(0, at, 0.035);
      try {
        o2.stop(at + 0.3);
      } catch (e) {
        quiet(e);
      }
    }
  };
}
function bassNote(t, m, len, o) {
  /* SIMPLIFICATION STEP 5: the bass resolution pass (50j-basspass.js) judges the pitch that will SOUND at every
     step it rings and replaces chordFix here; null = the pass is off for this note (the old path, chordFix) */
  const segs = bassPassSegs(t, m, len, o);
  if (segs) {
    const d = KPASSCTX.d,
      hs = segs.map((sg, k) => bassVoice(t + sg.off * d, sg.m, sg.len, k ? { ...o, slide: 1, v: (o.v ?? 1) * 0.9 } : o));
    return { stop: at => hs.forEach(h => h && h.stop && h.stop(at)) };
  }
  return bassVoice(t, chordFix(m, S.ciNow), len, o);
}
/* one bass note, sounded: the floor, the note record (MT) and the voice. bassNote above owns the legality (the
   bass pass, or chordFix on BASSPASS_OLD and for the notes the pass leaves alone). */
function bassVoice(t, m, len, o) {
  if (M.bassBite) M.bassBite.gain.setTargetAtTime(biteFor(), t, 0.02);
  o = o || {};
  /* v1.003: nothing under E1 (41 Hz): below it phones and most speakers play nothing, it only eats loudness */
  m = voiceBassFloor(m);
  if (window.NLOG) NLOG.push(['bass', m, S.ciNow, S.bsNow]);
  MT('bass', t, m, len || 0.2, o.v ?? 1);
  if (NOTE_ONLY) return { stop() {} };
  if (!o.slide) attOn('bass', t);
  if (!o.ghost && !o.slide) pluckOn('bass', t);
  m = drift(m, t, 0.5);
  if (MI && PBASS[bassTone()]) {
    miPost({
      t,
      ev: 'pb',
      m,
      vel: (o.v ?? 1) * (o.acc ? 1.08 : 1) * (o.ghost ? 0.45 : 1) * 2.7,
      kind: PBASS[bassTone()],
      slide: !!o.slide,
      len: len == null ? 0.25 : o.ghost ? 0.045 : len
    });
    return { stop() {} };
  }
  if (MI) {
    const bt = bassTone();
    /* wrongness-fixes (ghost bass pitch): subNote() gives a ghost NO sub of its own, and
       nothing stopped the PREVIOUS note's sub — its sine kept ringing through the ghost's
       whole 45 ms slot at the previous pitch while the ghost's own string sound is a
       whisper, so the ghost was HEARD at the previous note's pitch (audio-proven on the
       perf-line deal: written 35 sounded ≈42, the step before it). A ghost now silences a
       still-ringing sub at its own start; legato sub overlap between real notes is
       untouched. (The PBASS branch above has no page-side sub — nothing to cut there.) */
    if (o.ghost && M.subG && M.subO && M.subEnd > t) {
      try {
        M.subG.gain.cancelScheduledValues(t);
        M.subG.gain.setTargetAtTime(0, t, 0.004);
        M.subO.stop(t + 0.05);
      } catch (e) {
        quiet(e);
      }
      M.subEnd = t;
    }
    const sub = subNote(t, m, len, o);
    miPost({
      t,
      ev: 'bass',
      m,
      vel: (o.v ?? 1) * (o.acc ? 1.08 : 1),
      mode:
        (o.pop || bt === 'slap') && (bt === 'steel' || bt === 'slap') ? 'slap' : bt === 'steel' ? 'pick' : S.bassMode,
      tone: bt === 'slap' ? 'steel' : bt,
      slide: !!o.slide,
      ghost: !!o.ghost,
      len: len == null ? null : o.ghost ? 0.045 : len
    });
    M.lastBass = m;
    return {
      stop(at) {
        miPost({ t: at, ev: 'bassOff' });
        if (sub) sub.stop(at);
      }
    };
  }
  const bm = BASSM[S.bassMode],
    f0 = mtof(m);
  const saw = osc('sawtooth', f0, t),
    sub = osc('sine', f0, t),
    src = ctx.createBufferSource();
  src.buffer = ksSteel(m, bm.b, bm.bl);
  if (o.slide && M.lastBass && M.lastBass !== m) {
    const fp = mtof(M.lastBass);
    [saw, sub].forEach(x => {
      x.frequency.setValueAtTime(fp, t);
      x.frequency.exponentialRampToValueAtTime(f0, t + 0.08);
    });
    src.playbackRate.setValueAtTime(fp / f0, t);
    src.playbackRate.exponentialRampToValueAtTime(1, t + 0.08);
  }
  M.lastBass = m;
  const bf = BQ('lowpass', Math.min(9000, f0 * (o.ghost ? 2 : bm.open)), bm.q);
  bf.frequency.setTargetAtTime(f0 * 2.2, t + 0.005, o.ghost ? 0.02 : 0.07);
  const pres = BQ('peaking', 2300, 1);
  pres.gain.value = o.ghost ? 0 : bm.pres;
  const sf = BQ('lowpass', o.ghost ? 700 : bm.lp, 0.7),
    shp = BQ('highpass', 220);
  const sg = G(0.7),
    tg = G(o.ghost ? 0.12 : bm.top),
    g = G(0),
    vel = o.ghost ? 0.22 : bm.v;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.004);
  g.gain.setTargetAtTime(vel * 0.7, t + 0.012, 0.1);
  saw.connect(bf).connect(g);
  sub.connect(sg).connect(g);
  src.connect(shp).connect(pres).connect(sf).connect(tg).connect(g);
  g.connect(M.bassIn);
  [saw, sub, src].forEach(x => x.start(t));
  const h = {
    stop(at) {
      g.gain.cancelScheduledValues(at);
      g.gain.setTargetAtTime(0, at, 0.03);
      [saw, sub, src].forEach(x => {
        try {
          x.stop(at + 0.3);
        } catch (e) {
          quiet(e);
        }
      });
    }
  };
  if (len != null) h.stop(t + (o.ghost ? 0.045 : len));
  return h;
}
/* guitar chank: steel strings strummed fast, palm-muted unless accented, with a pick scratch and a light chorus */
/* guitar voicing: bright single-coil chord shapes, top notes kept between E4 and E5 */
/* GUITAR VOICINGS (v0.171): small 3-note fragments on the top strings, above the chords (research: disco guitar plays partial
   chords in its own register to stay out of the way), moving as little as possible from the last chord (voice leading).
   sus: the 3rd becomes a 4th for one stroke, the classic minor-7 sus4 flick. */
let gtrLast = null;
/* BATCH 4 (Package D 3b, register half only) TODAY A/B flag (48b-tonight.js, reset by
   tnResetAB): true = the pre-batch voicing band. Measured 2026-12-14 (chank-register
   report): Dasco's chank chord hits sat at median 68 against the records' comping
   guitar at 63 — a 5-semitone gap in every well-sampled world. The band below moves
   down 5 (top-note window 66–75 → 61–70, centre 71 → 66). Chord SIZES do not change:
   the size half of 3b was killed by the same measurement (comping size-3 is 33.3%
   on the records vs Dasco's 39.3% — Claude's dispute was right). */
/* v1.721 down here the guitar shares the keyboard's octave: a shape with a note a semitone from the keys' voicing (their 9ths, sus and
   7ths) costs more, so the guitar picks the inversion that does not rub */
let RUBK = null;
function rubKeys(f) {
  /* wrongness-fixes: the guitar's inversion choice reads the keys' written chord (RUBK),
     never their mute switch — muting the keys used to change the guitar's notes */
  if (!RUBK || !(S.players.keys && S.players.keys.spec)) return 0;
  return f.reduce((a, m) => a + (RUBK.some(q => Math.abs(m - q) === 1) ? 8 : 0), 0);
}
function gtrFrag(ci, sus) {
  try {
    RUBK = typeof keysChord === 'function' ? keysChord(ci, 60) : null;
  } catch (e) {
    RUBK = null;
    quiet(e);
  }
  const rp = (S.key + CH[ci].off) % 12,
    /* v1.737 the guitar shape wears the band colour too (triads chop triads, six chops 6/9) */
    iv = colourIntervals(ci).slice(),
    pcs = iv.map(t => (rp + t) % 12);
  if (sus) {
    const t3 = CH[ci].t[1];
    pcs[pcs.indexOf((rp + t3) % 12)] = (rp + 5) % 12;
  }
  const all = [];
  for (let m = 57; m <= 84; m++) if (pcs.includes(((m % 12) + 12) % 12)) all.push(m);
  let best = null,
    bc = 1e9;
  for (let i = 0; i + 2 < all.length; i++) {
    const f = [all[i], all[i + 1], all[i + 2]];
    /* v1.721 GUITAR UNDER THE HOOK: the chord shapes sat above the hook in 73% of 150 rendered grooves (guitar middle note B4, hook G4)
       and in the string pads' octave. Top note now 66-75 (around B4, was 73-84 around F#5): the chank sits under the melody, as on the records */
    /* BATCH 4: the band moves down 5 semitones (window 61–70, centre 66) toward the records'
       comping register (median 63) */
    const bandLo = 61,
      bandHi = 70,
      bandC = 66;
    if (f[2] - f[0] > 10 || f[2] < bandLo || f[2] > bandHi) continue;
    /* v0.242: tight triads, smooth moves */ const c =
      (gtrLast ? f.reduce((a, m, k) => a + Math.abs(m - gtrLast[k]), 0) : 0) + Math.abs(f[2] - bandC) * 0.6 + rubKeys(f);
    if (c < bc) {
      bc = c;
      best = f;
    }
  }
  return best || chordNotes(ci, 67).slice(-3);
}
/* v1.0 SHAPES: AUTO (from the guitar), 9THS (the 9th instead of the root, silky), OCTAVES, SUS (a sus4 flick on every other beat) */
const GTR_SHAPES = ['auto', '9th', 'oct', 'sus'],
  GTR_SHAPE_N = { auto: 'SHAPES: AUTO', '9th': 'SHAPES: 9THS', oct: 'SHAPES: OCTAVES', sus: 'SHAPES: SUS FLICKS' };
/* FOLLOWS CHORDS / HOLDS ONE CHORD (S.gtrFollow, same idea as the bass): when holding, the guitar stays on the first chord's shape while the chords move
   underneath (hypnotic). A note that would rub a semitone above a note of the chord underneath steps down onto that note. Works with every SHAPE */
const gtrFollows = () => S.gtrFollow !== false;
function gtrBase(ci, sus) {
  if (gtrFollows()) return gtrFrag(ci, sus);
  const sv = gtrLast;
  gtrLast = null;
  const h = gtrFrag(S.slots[0], sus);
  gtrLast = sv;
  return h.map(m => gtrHoldFix(m, ci));
}
function gtrHoldFix(m, ci) {
  const rp = (S.key + CH[ci].off) % 12,
    ct = CH[ci].v.map(t => (rp + t) % 12),
    pc = x => ((x % 12) + 12) % 12;
  return !ct.includes(pc(m)) && ct.includes(pc(m - 1)) ? m - 1 : !ct.includes(pc(m)) && ct.includes(pc(m + 1)) ? m + 1 : m; /* v1.504 both sides */
}
/* CHANK CHORD GUARD (basics audit Check A fault #1, 2026-12-16): the guitar's
   figures are pitched from the FOLLOW chord (or the bar-start chord, under
   HOLD), but the band can sit on a different chord when the figure sounds —
   and nothing re-checked the note against the chord that is actually
   sounding, so a dealt chank note could rub a semitone against the keys'
   held chord for whole bars (153 chank×keys offenders in the audit census).
   The guard is the chordFix discipline for the guitar: a note the sounding
   chord spells (t∪v) stays; a spelled-legal colour (t ∪ colourIntervals —
   the same set chordFix keeps) stays; anything else with a spelled tone a
   semitone away steps onto it, never further. It is applied where dealt
   figures are voiced (the gtrVoicing funnels + the ln branch in PLAY.chank),
   always behind mayAlter/mayAlterPat, so user notes are never rewritten;
   rhythm, density and the muted chopping itself are untouched. */
let GTRGUARD_OLD = false;
function gtrGuard(m, ci) {
  if (GTRGUARD_OLD) return m;
  const c = CH[ci];
  if (!c) return m;
  const rp = (S.key + c.off) % 12,
    pc = ((m % 12) + 12) % 12,
    tones = new Set([...c.t, ...c.v].map(t => (rp + t) % 12));
  if (tones.has(pc)) return m;
  const iv = ((pc - rp) % 12 + 12) % 12;
  if (colourIntervals(ci).map(x => ((x % 12) + 12) % 12).includes(iv)) return m; /* spelled-legal colour: chordFix's keep — the app's own colour table for this chord */
  if (tones.has(((pc + 11) % 12))) return m - 1;
  if (tones.has((pc + 1) % 12)) return m + 1;
  return m;
}
function gtrVoicing(ci, sus) {
  const gv = S.gtrShape && S.gtrShape !== 'auto' && S.gtrShape !== 'hold' ? S.gtrShape : null,
    v = gv === 'oct' ? 'oct' : gv ? null : gtrP().voicing;
  if (gv === 'sus' && (S.abs >> 2) & 1) sus = true;
  if (gv === '9th') {
    const n = gtrBase(ci, sus),
      rp = (S.key + CH[gtrFollows() ? ci : S.slots[0]].off) % 12;
    let k = n.findIndex(m => ((m % 12) + 12) % 12 === rp);
    if (k < 0) k = 0;
    const o = n.slice();
    o[k] = n[k] + ((((rp + 2 - n[k]) % 12) + 12) % 12);
    return o.sort((a, b) => a - b);
  }
  if (v === 'oct') {
    const n = gtrBase(ci),
      top = n.at(-1);
    return [top - 12, top];
  }
  const n = gtrBase(ci, sus);
  if (!sus && gtrFollows()) gtrLast = n;
  if (v === 'twelve') return [...n, n.at(-1) + 12, n.at(-2) + 12].slice(0, 5);
  return n;
}
function chankHit(t, notes, kind, up, vel, len, o) {
  if (vel != null && typeof hookHitAt === 'function' && hookHitAt(t)) vel *= 0.79; /* v1.321 steps aside for the hook */
  notes = notes.map(m => {
    while (m < 52) m += 12;
    /* v1.003: the guitar stays under C6 (it crowded the top with the strings); v1.721 chords under G5 */ while (m > (notes.length > 1 ? 79 : 84)) m -= 12;
    return m;
  });
  /* SIMPLIFICATION STEP 6: the guitar resolution pass (50k-gtrpass.js) judges the pitches that will SOUND at every
     step the stroke rings; only the dealt strokes ask for it (o.pass, where they used to ask for gtrGuard) */
  const gp = o && o.pass ? gtrPassStroke(t, notes, kind, len) : null;
  if (gp) notes = gp.notes;
  if (notes.length > 1 || !len || len > 0.2)
    notes = secVoice(
      'chank',
      t,
      rubGuard('chank', t, notes, S.ciNow)
    ); /* v1.451 single held line notes too (short passing notes stay) */
  if (len) len *= bloomLen(t, 0.5);
  if (gp && gp.cut != null && (!len || gp.cut < len)) len = gp.cut; /* the pass mutes the ring at the change it turns wrong on */
  /* BATCH 4 (3c): a ringing stroke carrying an explicit length (GEN.chank's e.ring on the
     RING-family cards, passed by the sequencer) sustains for that length — the plan ruler,
     the worklet (it reads len for R strokes) and the fallback envelope all follow it —
     instead of the fixed ~0.4-beat cut every ring used to get */
  const ringSec = (kind === 'R' || kind === 'r') && len ? len : 0;
  /* 'g' = ghost scratch: the strumming hand brushing the muted strings between strokes (never written to MIDI) */ const ghost =
    kind === 'g';
  if (ghost) {
    if (!MI) return;
    kind = 'd';
  }
  /* v1.0 BODY: a full ringing chord also catches the string below the three-note shape, so accents have weight while the chops stay small */ if (
    (kind === 'R' || kind === true) &&
    notes.length === 3 &&
    GW.body
  )
    notes = [notes[1] - 12, ...notes];
  if (!ghost) {
    attOn('chank', t);
    MT('chank', t, notes, ringSec || (kind === 'm' || kind === 'n' || kind === true ? 0.07 : 0.22), vel ?? 0.8);
  if (NOTE_ONLY) return;
  }
  if (ARR_ON && !ghost) {
    notes = arrLookN('chank', t, notes); /* SCORE ENGINE prototype: the arranged pitches sound */
    if (!notes.length) return;
  }
  if (TRIAD_TEST && notes.length > 1) notes = triadMap(t, notes); /* CHORD QUALITY TEST: guitar chords as plain triads */
  if (kind === true) kind = 'R';
  else if (!kind) kind = 'm';
  if (!MI) {
    if (kind === 'n') {
      notes = [notes.at(-1)];
      kind = 'm';
    } else if (kind === 'r') {
      notes = notes.slice(-3);
      kind = 'R';
    }
  }
  const acc = kind === 'R' || kind === 'r';
  vel = vel == null ? 1 : vel;
  const wm = wahMode();
  if (wm === 'env' && M.wahF) {
    /* v0.242: hard strokes open the wah further and close slower, muted chops just flick it */ const hard =
      (kind === 'R' || kind === 'r' ? 1 : kind === 'n' ? 0.7 : 0.45) * (vel ?? 1);
    M.wahF.frequency.cancelScheduledValues(t);
    M.wahF.frequency.setValueAtTime(650, t);
    M.wahF.frequency.linearRampToValueAtTime(900 + 1900 * hard, t + 0.012);
    M.wahF.frequency.setTargetAtTime(620, t + 0.02, 0.03 + 0.07 * hard);
  } else if (wm === 'sync' && M.wahF) {
    /* v1.0 SYNC wah: down strokes open it, up strokes close it, in time with the 16ths */ const f = M.wahF.frequency;
    f.cancelScheduledValues(t);
    f.setValueAtTime(up ? 2300 : 520, t);
    f.linearRampToValueAtTime(up ? 520 : 2300, t + sd() * 0.9);
  } else if (wm && M.wahF) M.wahF.frequency.setTargetAtTime(700 + 1500 * (0.5 + 0.5 * Math.sin(S.abs * 0.39)), t, 0.01);
  if (kind === 'm' || kind === 'd')
    notes = notes
      .slice()
      .sort((a, b) => a - b)
      .slice(-2);
  /* muted chops on the top two strings, like a real disco player */ if (MI) {
    miPost({ t, ev: 'chank', notes: notes.slice().sort((a, b) => a - b), kind, up: !!up, vel, len });
    return;
  }
  /* v1.621 Wim: full guitar path restored */
  const g = G(0),
    vv = (acc ? 0.28 : kind === 'd' ? 0.12 : 0.18) * vel;
  g.gain.setValueAtTime(vv, t);
  if (acc) {
    g.gain.setTargetAtTime(vv * 0.5, t + 0.02, 0.03);
    /* BATCH 4 (3c): a ring stroke's mute lands at its ring length, not at the fixed chop point */
    if (ringSec) g.gain.setTargetAtTime(0, t + Math.max(0.11, ringSec * 0.8), 0.06);
    else g.gain.setTargetAtTime(0, t + 0.11, 0.04);
  } else g.gain.setTargetAtTime(0, t + 0.012, 0.016);
  const hp = BQ('highpass', 320),
    pr = BQ('peaking', 2600, 1.2),
    lp = BQ('lowpass', 7500);
  pr.gain.value = 6;
  const voi = notes.map(m => (m < 62 ? m + 12 : m)).sort((a, b) => a - b),
    ord = up ? voi.slice().reverse() : voi;
  ord.forEach((m, i) => {
    const s = ctx.createBufferSource();
    s.buffer = ksSteel(m, 1, 0.18);
    s.connect(hp);
    s.start(t + i * 0.005);
    s.stop(t + (ringSec ? ringSec + 0.3 : 0.5));
  });
  const n = noiseSrc(t, 0.03),
    nb = BQ('bandpass', 3000, 0.8),
    ng = G(0);
  ng.gain.setValueAtTime(acc ? 0.06 : 0.045, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.014);
  n.connect(nb).connect(ng).connect(g);
  hp.connect(pr).connect(lp);
  if (S.wah) {
    const w = BQ('bandpass', 700 + 1500 * (0.5 + 0.5 * Math.sin(S.abs * 0.39)), 3.5),
      wg = G(2.2);
    lp.connect(w).connect(wg).connect(g);
  } else lp.connect(g);
  g.connect(M.chankIn);
}
/* house piano: additive tone with a slightly stretched overtone series and a hammer tick */
/* v1.193 PRE-RENDERED NOTES: the piano-type voices (PIANO, M1 PIANO, HOUSE PIANO, RHODES) build 15-30 oscillators per note.
   The first time a note plays it is built live AND rendered once, offline, into a small sample; after that the sample plays (one node instead of 30).
   Same sound: these voices only scale with velocity, so one render per note, length and side serves every velocity. About 64 MB at most.
   VOICE CAP: when more than 28 live-built notes still ring, new ones wait for the cached copy (they would be buried anyway) */
const NOTE_CACHE = new Map();
let NC_BYTES = 0,
  NC_LIVE = [];
const NC_SEEN = new Map();
function cachedVoice(key, dur, t, gain, dest, build) {
  const hit = NOTE_CACHE.get(key);
  if (hit && hit !== 1) {
    NOTE_CACHE.delete(key);
    NOTE_CACHE.set(key, hit);
    const s = ctx.createBufferSource(),
      g = G(gain);
    s.buffer = hit;
    s.connect(g).connect(dest);
    s.start(t);
    return;
  }
  const now = ctx.currentTime;
  NC_LIVE = NC_LIVE.filter(e => e > now);
  if (NC_LIVE.length < 28 || OFFCTX) {
    NC_LIVE.push(t + dur);
    const g = G(gain);
    g.connect(dest);
    build(t, g);
  }
  if (hit || OFFCTX || !window.OfflineAudioContext) return;
  /* only notes that come back get rendered (a one-off is not worth it) */
  const seen = (NC_SEEN.get(key) || 0) + 1;
  NC_SEEN.set(key, seen);
  if (NC_SEEN.size > 4000) NC_SEEN.clear();
  if (seen < 2) return;
  NOTE_CACHE.set(key, 1);
  try {
    const sr = ctx.sampleRate,
      oc = new OfflineAudioContext(2, Math.ceil(sr * dur), sr),
      keep = ctx;
    ctx = oc;
    try {
      build(0, oc.destination);
    } finally {
      ctx = keep;
    }
    oc.startRendering()
      .then(b => {
        NOTE_CACHE.set(key, b);
        NC_BYTES += b.length * 8;
        while (NC_BYTES > 64e6 && NOTE_CACHE.size) {
          const [k, v] = NOTE_CACHE.entries().next().value;
          NOTE_CACHE.delete(k);
          if (v && v.length) NC_BYTES -= v.length * 8;
        }
      })
      .catch(() => NOTE_CACHE.delete(key));
  } catch (e) {
    quiet(e);
    NOTE_CACHE.delete(key);
  }
}
/* lengths in steps (25 ms short, 100 ms medium, 250 ms long) so the same note finds its copy again */
/* pitch in 4-cent steps: the tape drift stays, the copies get reused */
const ncPitch = m => Math.round(m * 25) / 25;
const ncLen = len => (len = Math.min(len, 4)) < 0.5 ? Math.round(len * 40) / 40 : len < 2 ? Math.round(len * 10) / 10 : Math.round(len * 4) / 4;
function pianoChord(t, notes, len, vel) {
  const pk = (vel || 0.07) * 0.5,
    ly = kvLayer(vel); /* CHORDS stage D, VELOCITY LAYERS: -1 soft (darker), 0 as made, 1 hard (brighter) */
  len = ncLen(len);
  notes.forEach(m0 => {
    const m = ncPitch(m0);
    cachedVoice('pn|' + m + '|' + len + (ly ? '|' + ly : ''), len + 0.65, t, pk, M._dest || M.keys, (t, out) => {
    const f0 = mtof(m),
      g = G(0),
      pk = 1;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.003);
    g.gain.setTargetAtTime(pk * 0.4, t + 0.005, 0.25);
    g.gain.setTargetAtTime(0, t + len, 0.08);
    [1, 0.55, 0.36, 0.24, 0.14, 0.09, 0.05].forEach((amp, i) => {
      const n = i + 1,
        fr = f0 * n * (1 + 0.00008 * n * n); /* v1.412 same too-strong stretch as the house piano: 7th partial was +34 cents */
      if (fr > 15000) return;
      const lv = kvPartial(ly, n, 7);
      [1, 1.0011].forEach((dt, j) => {
        const o = osc('sine', fr * (j ? dt : 1 / dt), t),
          og = G(amp * 0.55 * lv.a);
        og.gain.setTargetAtTime(0, t + 0.002, (0.6 / n) * lv.d);
        o.connect(og).connect(g);
        o.start(t);
        o.stop(t + len + 0.6);
      });
    });
    g.connect(out);
  });
  });
  if (KSPLIT && !KSPLIT.first) return; /* CHORDS stage D, a rolled chord: one hammer noise per chord */
  const n = noiseSrc(t, 0.03),
    nb = BQ('bandpass', 2500, 1),
    ng = G(0);
  ng.gain.setValueAtTime(0.03, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
  n.connect(nb)
    .connect(ng)
    .connect(M._dest || M.keys);
}
/* 8-BIT STRINGS (v1.013): the grainy string stab of an early 8-bit sampler (late-80s Detroit): a bright ensemble of saws, a fast bowed attack and a short fall,
   then crushed to a few amplitude steps (the grain) and darkened like a low sample rate */
let bitCurve = null;
function bitStrChord(t, notes, len, vel) {
  const pk = (vel || 0.07) * 0.5,
    out = M._dest || M.keys,
    g = G(0),
    pre = G(2.2),
    cr = ctx.createWaveShaper(),
    post = G(0.42),
    lp = BQ('lowpass', 5200, 0.8),
    hp = BQ('highpass', 180, 0.7);
  /* GRAIN (the TONE knob): 30 steps is nearly clean, 14 as made, 5 crushed */
  const tn = kn('keys', 'tone', 0.5),
    steps = Math.round(tn < 0.5 ? 30 - 32 * tn : 14 - 18 * (tn - 0.5));
  bitCurve = bitCurve || {};
  if (!bitCurve[steps]) {
    const c = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) {
      const x = i / 1023.5 - 1,
        y = Math.tanh(1.4 * x) / Math.tanh(1.4);
      c[i] = Math.round(y * steps) / steps;
    }
    bitCurve[steps] = c;
  }
  cr.curve = bitCurve[steps];
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pk, t + 0.012);
  g.gain.setTargetAtTime(pk * 0.55, t + 0.03, 0.12);
  g.gain.setTargetAtTime(0, t + Math.max(len, 0.16), 0.06);
  notes.forEach(m => {
    [-9, -3, 4, 10].forEach((ct, j) => {
      const o = osc('sawtooth', mtof(m) * Math.pow(2, ct / 1200), t),
        og = G(0.25);
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + Math.max(len, 0.16) + 0.5);
    });
  });
  g.connect(hp).connect(pre).connect(cr).connect(post).connect(lp).connect(out);
}
/* M1 PIANO: the bright, hard piano of 90s piano house. Compared with HOUSE PIANO: a harder hammer, twelve partials that ring longer, a strong 2nd and 3rd with a thinner 4th
   (the hollow, slightly honky middle of the classic workstation piano), two layers a few cents apart and spread left and right, and the top note doubled an octave up, quietly */
function m1PianoChord(t, notes, len, vel) {
  const pk = (vel || 0.07) * 0.42,
    top = Math.max(...notes),
    out = M._dest || M.keys,
    L = [1, 0.8, 0.62, 0.22, 0.4, 0.3, 0.2], /* v1.182 7 partials (was 12): half the work, the top partials were barely audible */
    ly = kvLayer(vel); /* CHORDS stage D, VELOCITY LAYERS */
  len = ncLen(len);
  const voice = (m, lev, pan) => (
    (m = ncPitch(m)),
    cachedVoice('m1|' + m + '|' + pan + '|' + len + (ly ? '|' + ly : ''), len + 0.55, t, pk * lev, out, (t, out) => {
    const f0 = mtof(m),
      pk = 1,
      lev = 1,
      g = G(0),
      pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk * lev, t + 0.002);
    g.gain.setTargetAtTime(pk * lev * 0.45, t + 0.004, 0.12);
    g.gain.setTargetAtTime(pk * lev * 0.2, t + 0.2, 0.6);
    g.gain.setTargetAtTime(0, t + len, 0.07);
    L.forEach((amp, i) => {
      const n = i + 1,
        fr = f0 * n * (1 + 0.00008 * n * n); /* v1.411 Wim: out of tune against the guitar. The piano stretch was 6x too strong (8th partial +55 cents); now a real piano's (+9 cents) */
      if (fr > 16000) return;
      const lv = kvPartial(ly, n, 7),
        o = osc('sine', fr * (pan < 0 ? 0.9988 : 1.0012), t), /* v1.411 the two sides ±2 cents (was ±4) */
        og = G(amp * 0.5 * lv.a);
      og.gain.setTargetAtTime(amp * 0.5 * 0.35 * lv.a, t + 0.003, (1.4 / n) * lv.d);
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + len + 0.5);
    });
    if (pn) {
      pn.pan.value = pan;
      g.connect(pn).connect(out);
    } else g.connect(out);
  }));
  notes.forEach(m => {
    voice(m, 1, -0.35);
    voice(m, 0.85, 0.35);
  });
  /* SPARKLE (the TONE knob): the octave on top and the hammer, from none to ringing */
  const sp = kn('keys', 'tone', 0.5);
  if (sp > 0.08 && (!KSPLIT || KSPLIT.top === top)) voice(top + 12, 0.6 * sp, 0); /* a rolled chord: the octave on its top note only */
  if (KSPLIT && !KSPLIT.first) return; /* ... and one hammer noise per chord */
  const n = noiseSrc(t, 0.02),
    nb = BQ('bandpass', 3800, 0.8),
    ng = G(0);
  ng.gain.setValueAtTime(0.02 + 0.08 * sp, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
  n.connect(nb).connect(ng).connect(out);
}
/* keys: disco string section, space pad, or house piano, all through a three-voice ensemble */
const PKEYS = { fmep: 'kfmep', fmclav: 'kfmclav', vapoly: 'kvapoly', vasyncs: 'kdeep', squelch: 'ksquelch' },
  PBASS = { vabass: 'bva', vasyncb: 'bvasync', plfm: 'bfm' };
/* v1.108 the time of the last chord stab: the guitar (which now plays after the chords) answers it with a muted chop */
let keysStabT = -1;
function keysNote(t, notes, len, o) {
  /* v1.321 the chords step aside for a hook note that starts with them (about 2 dB), not the strings */
  if (o && o.vel && !o.forceStr && !o.swell && typeof hookHitAt === 'function' && hookHitAt(t)) o = { ...o, vel: o.vel * 0.79 };
  if (o && o.stab && !SUSTAIN.has(keysKind())) keysStabT = t;
  /* v1.003: the chords stay under the hook, and leave out a colour note that would rub against another part */
  if (Array.isArray(notes) && notes.length > 1) {
    const str = o && (o.forceStr || o.swell);
    if (!str && !(o && o.noCap)) notes = underHook(notes);
    /* v1.177 REGISTER (VOICE, resisted extraction: interleaved with underHook/secVoice FIT guards in this funnel): with the guitar playing, the chords stay at or below C5, under the guitar's chords */
    if (!str && S.players.chank && (S.players.chank.pat || []).some(Boolean)) {
      const kcap = (spreadCfg('keys') || { cap: 72 }).cap; /* THE PART SPREAD: the keys' home is above the guitar's now */
      notes = [...new Set(notes.map(m => (m > kcap ? m - 12 : m)))].sort((a, b) => a - b);
    }
    notes = secVoice(
      str ? 'hstr' : 'keys',
      t,
      rubGuard(str ? 'hstr' : 'keys', t, notes, o && o.ci != null ? o.ci : S.ciNow)
    );
  }
  /* CHORDS BATCH 2 stage B, SINGLE NOTES (24-generators.js keysOneNotes): a one-note hit plays the chord's top voice as it
     would sound, after the funnel (under the hook, under the guitar's cap, the rub guard) */
  if (o && o.one && !KONE_OFF && Array.isArray(notes) && notes.length > 1) notes = [notes[notes.length - 1]];
  {
    const str = o && (o.forceStr || o.swell);
    len = (len || 0.3) * kn(str ? 'hstr' : 'keys', 'len', 1) * bloomLen(t, str ? 1 : 1.2);
    if (!str) attOn('keys', t);
    else {
      o = { ...o, a: strAtt(o.a ?? (o.swell ? 0.35 : 0.14)), reg: strReg(o.reg ?? 0.42) };
    }
  }
  /* SIMPLIFICATION STEP 2: the resolution pass (50g-keypass.js) re-judges
     every keys tone at every step it sounds and may re-voice this emission
     into segments; null = emit exactly as dealt (always, when KEYPASS_OLD) */
  /* SIMPLIFICATION STEP 4 part 2: a held strings chord rides the strings pass (50i-strpass.js, THE CHORD VOICES) */
  if (o && (o.forceStr || o.swell)) {
    const splan = strChordPlan(t, notes, len, o, false);
    if (splan) {
      strChordEmit(t, notes, len, o, splan);
      return;
    }
  }
  const ksegs = keysPassSegs(t, notes, len, o);
  if (!ksegs) {
    keysVoice(t, notes, len, o);
    return;
  }
  for (const sg of ksegs) keysVoice(t + sg.off * sd(), sg.notes, sg.len, o);
}
/* one keys emission, sounded: the note record (MT) and the voice rendering.
   keysNote above owns the funnel (the attack guards, the length, the
   resolution pass); this is the tail it always had, callable once per
   pass segment. */
function keysVoice(t, notes, len, o) {
  /* o.noMT: the strings chord pass writes the note log itself, per interval (50i-strpass.js strChordEmit) */
  if (!(o && o.noMT))
    MT(
      o && (o.forceStr || o.swell) ? 'hstr' : 'keys',
      t,
      notes,
      len || 0.3,
      o && o.vel ? Math.min(1, o.vel / 0.09) : 0.75
    );
  if (NOTE_ONLY) return;
  /* SCORE ENGINE prototype (52-arranger.js): the arranged pitch is what sounds; the note log above keeps the
     written pitch, so every later decision of this bar is the one the arranger planned around */
  if (ARR_ON) {
    notes = arrLookN(o && (o.forceStr || o.swell) ? 'hstr' : 'keys', t, notes);
    if (!notes.length) return;
  }
  if (TRIAD_TEST) notes = triadMap(t, notes); /* CHORD QUALITY TEST: plain triads (52-arranger.js) */
  notes = notes.map(m => drift(m, t, 0.8));
  o = o || {};
  const E = o.forceStr ? 'strings' : keysKind(),
    stab = !!o.stab;
  if (E === 'piano') {
    kPlay(pianoChord, E, t, notes, stab ? Math.max(len, 0.18) : len, o.vel, stab); /* kPlay: CHORDS stage D, rolled / spread / released */
    return;
  }
  if (E === 'bitstr') {
    bitStrChord(t, notes, stab ? Math.max(len, 0.18) : len, o.vel);
    return;
  }
  if (E === 'm1piano') {
    kPlay(m1PianoChord, E, t, notes, stab ? Math.max(len, 0.2) : len, o.vel, stab);
    return;
  }
  if (E === 'rhodes') {
    kPlay(rhodesChord, E, t, notes, Math.max(len, stab ? 0.22 : len), o.vel, stab);
    return;
  }
  /* v0.191 Plaits strings on the strings layer */
  if ((o.forceStr || o.swell) && MI && strP().pk) {
    if (o.swell && strP().sh)
      miPost({
        t,
        ev: 'ps',
        id: o.sid ? o.sid + 'h' : undefined /* v1.475 */,
        notes: notes.map(m => m + 12),
        len,
        kind: psKind(strP().pk),
        vel: 0.75 * (o.lv || 1) * strP().sh,
        a: o.a,
        cm: strCm()
      });
    miPost({
      t,
      ev: 'ps',
      id: o.sid /* v1.475 */,
      notes,
      len: Math.max(len, stab ? 0.16 : len),
      kind: psKind(strP().pk),
      vel: Math.min(1.6, (o.vel || 0.07) / 0.07) * (stab ? 0.9 : 0.75) * (o.lv || 1),
      a: o.swell ? o.a : o.trem ? 0 : attSecs('hstr'),
      cm: strCm()
    });
    return;
  }
  /* v0.185 Plaits FM / VA keys, played polyphonically in the voice engine */
  if (PKEYS[E] && MI) {
    const pkv = (tt, nn, ll, vv) =>
      miPost({ t: tt, ev: 'pk', notes: nn, len: ll, kind: PKEYS[E], vel: Math.min(1.6, (vv || 0.07) / 0.07) * 0.42 });
    kPlay(pkv, E, t, notes, Math.max(len, stab ? 0.18 : len), o.vel, stab); /* CHORDS stage D: the EPs and clavs roll */
    return;
  }
  if (KEYFN[E]) {
    kPlay(KEYFN[E], E, t, notes, Math.max(len, stab ? 0.2 : len), o.vel || 0.07, stab);
    return;
  }
  if (MI) {
    const k = (o.vel || (stab ? 0.07 : 0.05)) / (stab ? 0.07 : 0.05);
    const pad = E === 'pad';
    const bus = o.forceStr || o.swell ? 1 : 0;
    const LV = o.lv || 1;
    miPost(
      stab
        ? {
            t,
            ev: 'str',
            id: o && o.sid /* v1.475 */,
            bus,
            notes,
            a: o.trem ? 0.02 : o.forceStr ? strAtt(0.006) : 0.006,
            d: 0.15,
            s: o.trem ? 0.8 : 0.5,
            r: o.trem ? 0.07 : 0.12,
            reg: o.reg ?? 0.5,
            gain: 1.25 * k * LV,
            len: Math.max(len, 0.12),
            fall: 0
          }
        : {
            t,
            ev: 'str',
            id: o && o.sid /* v1.475 */,
            bus,
            notes,
            a: o.a ?? (pad ? 0.45 : o.swell ? 0.35 : E === 'strings' && !o.forceStr ? 0.22 : 0.14),
            d: pad ? 1 : 0.4,
            s: 0.9,
            r: pad ? 0.8 : 0.38,
            /* v1.205 the STRING MACHINE on chords: a brighter registration (more of the 4' and 2' footages), slower bow, the classic string-machine sheen */
            reg: o.reg ?? (pad ? 0.25 : E === 'strings' && !o.forceStr ? 0.66 : 0.42),
            gain: k * LV,
            len,
            fall: o.fall ? 1 : 0,
            sw: o.swell && o.forceStr ? 1 : 0,
            orc: bus ? strOrc() : 0
          }
    );
    return;
  }
  const pad = E === 'pad',
    att = stab ? 0.012 : pad ? 0.22 : 0.14,
    rel = stab ? 0.12 : pad ? 0.5 : 0.38,
    end = t + Math.max(len, att) + rel * 3 + 0.2;
  const f = BQ('lowpass', stab ? 4200 : pad ? 2000 : 3000, 0.6);
  if (stab) {
    f.frequency.setValueAtTime(5200, t);
    f.frequency.setTargetAtTime(1800, t + 0.02, 0.1);
  } else if (pad) {
    const l = osc('sine', 0.13, t),
      lg = G(700);
    l.connect(lg).connect(f.frequency);
    l.start(t);
    l.stop(end);
  }
  const hs = BQ('highshelf', 5000);
  hs.gain.value = -6;
  const g = G(0),
    pk = o.vel || (stab ? 0.07 : 0.05);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pk, t + att);
  g.gain.setTargetAtTime(0, t + Math.max(len, att), rel / 3);
  const vib = osc('sine', 5.1, t),
    vg = G(0);
  vg.gain.setValueAtTime(0, t + 0.25);
  vg.gain.linearRampToValueAtTime(stab ? 0 : 5, t + 0.8);
  vib.connect(vg);
  vib.start(t);
  vib.stop(end);
  const det = pad ? [-9, 0, 9] : [-11, 0, 12];
  notes.forEach(m =>
    det.forEach((dt, i) => {
      const os = osc(pad && i === 1 ? 'square' : 'sawtooth', mtof(m), t);
      os.detune.setValueAtTime(dt, t);
      if (o.fall && len > 0.3) {
        os.detune.setValueAtTime(dt, t + len - 0.1);
        os.detune.linearRampToValueAtTime(dt - 700, t + len + 0.35);
      }
      vg.connect(os.detune);
      const sg = G(0.34);
      os.connect(sg).connect(f);
      os.start(t);
      os.stop(end);
    })
  );
  f.connect(hs).connect(g).connect(M.ensIn);
}
/* lead: disco brass with a swell and a small scoop, space glide lead, or house pluck. Vibrato only comes in on held notes */
const LEADP = {
  brass: {
    w: ['sawtooth', 'sawtooth'],
    dt: [-7, 7],
    f1: 1.6,
    f2: 6,
    f3: 3.5,
    fa: 0.07,
    q: 1.2,
    g: 0.11,
    att: 0.03,
    sus: 0.8,
    vib: 8,
    scoop: -35
  },
  sine: {
    w: ['sawtooth', 'triangle'],
    dt: [-4, 1200],
    f1: 2,
    f2: 9,
    f3: 3,
    fa: 0.04,
    q: 5,
    g: 0.1,
    att: 0.008,
    sus: 0.8,
    vib: 14,
    scoop: 0
  },
  pluck: {
    w: ['square', 'sawtooth'],
    dt: [0, 7],
    f1: 12,
    f2: 12,
    f3: 1.6,
    fa: 0.002,
    q: 2,
    g: 0.11,
    att: 0.003,
    sus: 0.35,
    vib: 4,
    scoop: 0
  }
};
/* hook instruments played as octaves on the hook channel (piano, guitar, brass section, Rhodes, vibes) */
const HOOK_INST = {
  /* v0.177: instrument hooks double an octave BELOW the note, not above (hooks were too high) */ section: (t, m, l) =>
    brassChord(t, [m - 12, m], l, 0.085),
  piano: (t, m, l) => pianoChord(t, [m - 12, m], Math.max(l, 0.2), 0.1),
  rhodes: (t, m, l) => rhodesChord(t, [m - 12, m], Math.max(l, 0.25), 0.08),
  vibes: (t, m, l) => vibesChord(t, [m - 12, m], l, 0.08),
  guitar: (t, m, l) => gtrLine(t, m, l)
};
const HOOK_DBL = { juno: -12, moog: -12, sine: 12 };
function gtrLine(t, m, len) {
  MT('chank', t, [m, m + 12], len || 0.2, 0.8);
  if (NOTE_ONLY) return;
  [m, m + 12].forEach((n, i) => {
    const s = ctx.createBufferSource();
    s.buffer = ksSteel(n, 0.9, 0.15);
    const hp = BQ('highpass', 250, 0.7),
      pk = BQ('peaking', 2400, 1.2),
      g = G(0);
    pk.gain.value = 5;
    g.gain.setValueAtTime(i ? 0.11 : 0.16, t);
    g.gain.setTargetAtTime(0, t + Math.max(len, 0.12), 0.05);
    s.connect(hp).connect(pk).connect(g).connect(M.lead);
    s.start(t + i * 0.004);
    s.stop(t + len + 0.5);
  });
}
let leadHitT = -1;
/* CLAVINET: a plucked string (Karplus, cached per note), a pickup comb (the hollow clav bark), a low cut, and either an auto-wah that
   snaps open on every note (FUNK CLAV) or a slow 4-stage phaser shared by all notes (CLAV PHASE). The damper cuts the note off when it ends */
function clavPhaser() {
  if (M.clavPh && M.clavPh._ctx === ctx) return M.clavPh;
  const inp = G(1),
    out = G(1),
    l = osc('sine', S.bpm / 60 / 4, 0),
    lg = G(700);
  l.connect(lg);
  l.start();
  let pr = inp;
  for (let i = 0; i < 4; i++) {
    const a = BQ('allpass', 900, 0.7);
    lg.connect(a.frequency);
    pr.connect(a);
    pr = a;
  }
  inp.connect(out);
  pr.connect(G(0.9)).connect(out);
  out.connect(M.lead);
  inp._ctx = ctx;
  M.clavPh = inp;
  return inp;
}
function clavHookNote(t, m, len, vel, phase) {
  const s = ctx.createBufferSource();
  s.buffer = ks(m, 0.95, 0.994, 1.2);
  const g = G(0),
    dl = ctx.createDelay(0.02),
    cm = G(-0.65),
    sum = G(1),
    hp = BQ('highpass', 160, 0.7);
  dl.delayTime.value = (1 / mtof(m)) * 0.14;
  s.connect(sum);
  s.connect(dl).connect(cm).connect(sum);
  let n = sum.connect(hp);
  if (!phase) {
    const w = BQ('bandpass', 600, 3.2),
      dry = G(0.35),
      mix = G(1);
    w.frequency.setValueAtTime(450, t);
    w.frequency.exponentialRampToValueAtTime(2600, t + 0.05);
    w.frequency.setTargetAtTime(800, t + 0.06, 0.12);
    n.connect(w).connect(mix);
    n.connect(dry).connect(mix);
    n = mix;
  }
  /* not clean (Wim): the clav is pushed into a valve curve, like a clav through an amp */
  const pre = G(3.2),
    sh = ctx.createWaveShaper(),
    post = G(0.31) /* level matched to the other hooks */;
  sh.curve = gtrCurve('tube');
  n.connect(pre).connect(sh).connect(post).connect(g).connect(phase ? clavPhaser() : M.lead);
  g.gain.setValueAtTime(vel * 0.55, t);
  g.gain.setTargetAtTime(0, t + len, 0.025);
  s.start(t);
  s.stop(t + len + 0.2);
}
function housePianoNote(t, m, len, vel) {
  len = ncLen(len);
  m = ncPitch(m);
  cachedVoice('hp|' + m + '|' + len, len + 0.45, t, vel, M.lead, (t, out) => housePianoBuild(t, m, len, out));
}
function housePianoBuild(t, m, len, out) {
  const pk = 0.16,
    L = [1, 0.7, 0.55, 0.3, 0.32, 0.18, 0.1];
  [
    [m, 1, -0.25],
    [m + 12, 0.62, 0.25]
  ].forEach(([n, lev, pan]) => {
    const f0 = mtof(n),
      g = G(0),
      pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk * lev, t + 0.002);
    g.gain.setTargetAtTime(pk * lev * 0.4, t + 0.004, 0.1);
    g.gain.setTargetAtTime(pk * lev * 0.16, t + 0.18, 0.5);
    g.gain.setTargetAtTime(0, t + len, 0.06);
    L.forEach((a, i) => {
      const h = i + 1,
        fr = f0 * h * (1 + 0.0001 * h * h); /* v1.412 stretch was 6x too strong (out of tune with the guitar) */
      if (fr > 15000) return;
      const o = osc('sine', fr, t),
        og = G(a * 0.5);
      og.gain.setTargetAtTime(a * 0.15, t + 0.003, 1.2 / h);
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + len + 0.4);
    });
    if (pn) {
      pn.pan.value = pan;
      g.connect(pn).connect(out);
    } else g.connect(out);
  });
}
/* ---------- Tier 3 stage 4: VOICE (octave/register at posting, sounding pitch) ----------
   VOICE has two domains and consolidates differently in each:
   (a) REGISTER AT POSTING — one named entry per mechanism, called at the exact
       point the inline code used to run (step bodies verbatim, draw order
       unchanged): voiceOct (the OCTAVE chip, every playback/deal-preview read),
       voiceFloor/voiceCeil (bass E1 floor in bassNote, lead floor in the LN
       stack, CHORD TOP / TOGETHER / guitar-double floors, UNISON RIFF clamp),
       voiceLeadRegister (per-patch LEAD_OCT drop + the C6 ceiling, in leadNote),
       voiceStrLineLane (strings line out of the hook's register, both playStr
       sites), keysFloor (keys voicing above the bass), the strings chord chain
       strVoiceChain/strChain (50-sequencer.js: strNotes -> strLane ->
       strVoiceLead -> strSpread -> FIT guards), strOct/strTop (strings line
       register), voiceAdded (HARMONY + strDbl, LN tail in 50-sequencer.js).
   (b) SOUNDING PITCH — already single funnels, documented here, not restructured:
       leadNote (drift, perfNote, LEAD_PARTNER/LEAD_LAYER doubling), hsNote
       (OCTAVE chip, drift, WIDTH +12 double), bassNote (floor, drift x0.5),
       keysNote (keys C5 ceiling under the guitar, drift x0.8), pullDown falls,
       miCfg's hsSnap flag -> worklet StrVoice.on (start on pitch), and inside
       mi-worklet.js the ensemble detune/intonation wander, perf twin/vibrato/
       scoop, and the chosen glides (slide flags from the bass/hook GLIDE knobs,
       strMv 0.025-0.09 s). The worklet is deliberately untouched by this stage:
       its sounding-pitch code has one application point per voice class, and
       moving it could not be proven note-identical from the page.
   Resisted, with reasons in docs/mechanism-registry.md: the LN-stack order
   (floor between followPitch and the FIT rub rules), keysNote's C5 ceiling
   (interleaved with underHook/secVoice), strGlidePad's lane bypass, and the
   editor/audition OCTAVE reads (46g/55/56 — not playback posting). */
function voiceOct(p) {
  return 12 * (kn(p, 'oct', 0) + (p === 'hstr' ? strLift() : 0)); /* CARD ROOM (47c-room.js): the strings clear the hook's register */
}
/* the strings' automatic octave: CARD ROOM (clear the hook) + THE PART SPREAD (the card's home on the records). STRINGS LOWER:
   together never more than one octave down (CARD ROOM -1 plus the spread -1 made CELLO ANSWER two octaves low, "just noise") */
function strLift() {
  const v = strRoom() + spreadStrOct();
  return STRLOW_OFF ? v : Math.max(-1, v);
}
/* STRINGS LOWER: the section's chords (pads, swells, stabs, voiced around C4 by strNotes) never take the spread's octave down:
   an octave under C4 a string chord is mud (stage D's "just noise"). Only the lines and held notes come down. */
function voiceOctChord() {
  return 12 * (kn('hstr', 'oct', 0) + (STRLOW_OFF ? strLift() : strRoom()));
}
function voiceFloor(m, lo) {
  while (m < lo) m += 12;
  return m;
}
function voiceCeil(m, hi) {
  while (m > hi) m -= 12;
  return m;
}
function voiceLeadFloor(m) {
  return voiceFloor(m, 60);
}
function voiceBassFloor(m) {
  return voiceFloor(m, 28);
}
/* CONTOUR CEILING (basics audit Check B, 2026-12-16): voiceCeil folds only the
   notes above C6 down an octave, so a high hook line gets its top sawed off
   mid-phrase while the rest of the phrase stays up (FUNKY MELODY: 16 of its
   38 notes folded in the audit census). When the line's plan crosses the
   ceiling at all, the whole line plays one octave lower instead and keeps its
   shape; lines that never cross are note-identical. The shift is computed
   from the same plan the player sounds (hookPitchOf over the groove's own
   progression, LEAD_OCT applied — the per-sound octave drop is a separate
   mechanism and stays), memoised on the line's fingerprint. */
let FOLD_OLD = false;
const _ceilMemo = { k: null, v: 0 };
/* WIM'S HOOK RULE (2026-12-16, ear-judged; rides the simplification
   step-3 opening, design in 50h-hookpass.js) — RE-CUT AS DROP-TO-BAND
   (2026-12-17): the first cut dropped EVERY line an octave in general,
   and Wim judged its pair A (an ordinary modern deal) AS DEALT, "better
   for here" — that groove's line already sounded at median 66, peak 69,
   and the blanket drop took it to ~54, into the bass's lap. The re-cut
   places the line by its peak instead: a hook line deals an octave down
   iff its SOUNDED peak (mx below — plan pitch + LEAD_OCT, the register
   the listener actually hears) rises above HOOKDOWN_GATE; a line whose
   top never leaves the 60s/low 70s is already home and does not move.
   The gate is 74, the house corpus's peak centre (GENRE-DESIGN: house
   lead peaks p90 74 [68–79]; disco peaks centre 79 — Wim's two disco
   picks dropped lines peaking 79 and 85, so his ear applies the lower
   gate to both families and the corpus's disco peak band does not
   override it). The four judged points the gate reproduces: SPACE
   THEME peak 85 → dropped (won), STRUT STAB peak 79 → dropped (won,
   clear case — a low-median line, 69, whose stabs live at 78–79: the
   peak, not the median, is what read as too high), the house specimen
   peak 86 → dropped to median 65 (won, slight), pair A's line peak 69
   → stays (as dealt won). FUNKY MELODY (peak 91+) drops, as Wim ruled.
   The shift is a plain −12 on the sounded register: a sound with a
   built-in LEAD_OCT drop is judged on where it sounds, and drops
   further only when it still peaks over the gate. Exempt by name: the
   colour cards whose height IS their function (Check B's
   classification) — OCTAVE SHADOW (the octave effect) and HIGH WHISTLE
   (the whistle). The tad (the patch cut ×0.7, 45-sounds.js) stays
   under the same flag: pair A's verdict is fully explained by the drop
   alone — the line was already home — and the tad was never judged on
   a groove where the drop was right, so it is not convicted. */
const HOOKDOWN_GATE = 74;
const HOOKDOWN_EXEMPT = ['OCTAVE SHADOW', 'HIGH WHISTLE'];
function hookDownExempt() {
  const P = S.players && S.players.lead,
    sp = P && (P.spec || P.f),
    n = (sp && (sp.hookN || sp.title || sp.name)) || (P && P.title) || '';
  return HOOKDOWN_EXEMPT.indexOf(n) >= 0;
}
function leadLineShift(hk) {
  const lp = S.players.lead;
  if (!lp || !lp.pat || !lp.pat.length) return 0;
  /* the memo must see every switch that changes the answer — the rule's
     flag, the TODAY ceilfold flip, the dealt card (which decides the
     exemption) — so they go in the SEED: the loops below multiply the
     fingerprint past float precision, and a term added at the end would
     round away to nothing */
  let fp = (HOOKDOWN_OLD ? 1 : 0) + (FOLD_OLD ? 2 : 0) + (hookDownExempt() ? 4 : 0) + 8 * (S.key * 1000 + (S.scale === 'ionian' ? 1 : 2) + (S.chordRate || 0) * 10 + (LEAD_OCT[hk] || 0));
  for (let b = 0; b < 4; b++) fp = fp * 31 + (S.slots[b * (S.chordRate || 1)] || 0);
  for (const e of lp.pat) fp = fp * 31 + ((e && e.c != null ? e.c : 0) * 3 + (e && e.i != null ? e.i : 0) + (e && e.mo ? 500 : 0) + (e && e.m ? 900 : 0) + (e && e.bt ? 1300 : 0));
  if (_ceilMemo.k === fp) return _ceilMemo.v;
  let mx = -1;
  for (let bar = 0; bar < 4; bar++) {
    const ci = hookCi(bar);
    for (let s = 0; s < 16; s++) {
      const e = lp.pat[bar * 16 + s];
      if (!e || (e.c == null && e.i == null) || e.m || e.bt) continue;
      const p = hookPitchOf(e, ci, s) + (LEAD_OCT[hk] || 0);
      if (p > mx) mx = p;
    }
  }
  /* the rule (re-cut): the whole line deals an octave down when its
     sounded peak rises above the gate, unless the rule is off or the
     card is exempt — a plain −12 on the sounded register */
  const rule = !HOOKDOWN_OLD && !hookDownExempt() && mx > HOOKDOWN_GATE ? -12 : 0;
  /* the ceiling stays as the safety net above the rule: it fires only
     when the line STILL crosses C6 after the rule (a peak over 96, or
     the rule off) — FOLD_OLD now narrows this lever to that ceiling
     arm alone */
  const ceil = !FOLD_OLD && mx + rule > 84 ? -12 : 0;
  _ceilMemo.k = fp;
  _ceilMemo.v = rule + ceil;
  return _ceilMemo.v;
}
function voiceLeadRegister(m, hk) {
  if (LEAD_OCT[hk]) m += LEAD_OCT[hk];
  m += leadLineShift(hk); /* WIM'S HOOK RULE + CONTOUR CEILING: the whole line moves, not just its top notes */
  return voiceCeil(m, 84); /* v1.183 nothing above C6: the shrill high tunes sounded cheesy */
}
/* v1.504 LANE: a string line in the hook's register moves up an octave, so strings
   and hook do not rub note against note (strings-vs-hook 4.7% in the 50-groove test) */
function voiceStrLineLane(m, hm) {
  if (!spreadStrLanes()) return m; /* THE PART SPREAD: strings and hook share a register, as on the records */
  return hm != null && Math.abs(m - hm) < 7 && m + 12 <= 93 ? m + 12 : m;
}
/* v1.168 per-sound register and layer partner (see leadNote) */
const LEAD_OCT = { dxstrings: -12, dxfullstr: -12 },
  LEAD_LAYER = {
    dxbrass: [-12, 0.32], dxtrumpet: [-12, 0.28], p5brass: [-12, 0.3], obbrass: [-12, 0.3], dxstrings: [12, 0.22], dxfullstr: [12, 0.2],
    solinalead: [-12, 0.3], dxhammond: [-12, 0.35], minilead: [-12, 0.3], italosq: [-12, 0.16], frenchfilter: [-12, 0.32],
    supersaw: [-12, 0.3], sublead: [-12, 0.25], spacelead: [-12, 0.28], widestab: [-12, 0.3], polystab: [-12, 0.3],
    junopluck: [12, 0.22], nupluck: [12, 0.2], pluckbell: [12, 0.18], lofisq: [-12, 0.3], flute: [-12, 0.22], talkbox: [-12, 0.28],
    dxclav: [-12, 0.3], dxclav3: [-12, 0.3], voxsynth: [-12, 0.3], garageorgan: [-12, 0.3]
  };
/* v1.323 CONTRAST PARTNERS: instead of a quiet copy of itself, a hook sound brings a different second layer that fills what it lacks
   (the layering research: contrast, not copies; its own range and envelope; the main sound in the middle, the support wide).
   [partner patch, semitones, level]: brass get a slow string tail behind them, plucks and bells a soft sine body under them, leads a pair
   of wide detuned saws, organs and pianos a pluck front, strings a bell of air on top */
const LEAD_PARTNER = {
  dxbrass: ['pStr', 12, 0.2], dxtrumpet: ['pStr', 0, 0.22], p5brass: ['pStr', 12, 0.22], obbrass: ['pStr', 12, 0.2], hornens: ['pStr', 12, 0.22],
  dxstrings: ['pBell', 12, 0.12], dxfullstr: ['pBell', 12, 0.12], solinalead: ['pBell', 12, 0.1],
  dxhammond: ['pSub', -12, 0.28], garageorgan: ['pClick', 0, 0.2], m1organ: ['pClick', 12, 0.18], dxepiano: ['pSub', -12, 0.3], glasskeys: ['pSub', -12, 0.3], tapekeys: ['pSub', -12, 0.28],
  junopluck: ['pSub', -12, 0.35], nupluck: ['pSub', -12, 0.35], junopoly: ['pSub', -12, 0.2], dxbell: ['pSub', -12, 0.35],
  polystab: ['pWide', 0, 0.3], widestab: ['pSub', -12, 0.3], lofistab: ['pSub', -12, 0.3],
  minilead: ['pWide', 0, 0.28], odyssey: ['pWide', 0, 0.28], italosq: ['pWide', 0, 0.25], frenchfilter: ['pWide', 0, 0.25], supersaw: ['pSub', -12, 0.3],
  pluckbell: ['pSub', -12, 0.3], kalimba: ['pSub', -12, 0.3], spacelead: ['pBell', 12, 0.1], voxsynth: ['pStr', 0, 0.2],
  lofisq: ['pWide', 0, 0.25],
  dxclav3: ['pSub', -12, 0.28] /* v1.328 harsh and thin: body underneath */,
  silkpoly: ['pBell', 12, 0.1], glowkeys: ['pSub', -12, 0.22], breathlead: ['pStr', 0, 0.18], softhorns: ['pStr', 12, 0.2],
  synclead: ['pWide', 0, 0.22], steelpan: ['pSub', -12, 0.2], quack: ['pSub', -12, 0.25],
  sublead: ['pWide', 12, 0.18], talkbox: ['pWide', 0, 0.22], flute: ['pStr', 0, 0.15], moroder: ['pSub', -12, 0.3],
  /* v1.429 the warm family */
  warmbrass: ['pStr', 12, 0.18],
  velvetstab: ['pSub', -12, 0.25],
  samplerpoly: ['pSub', -12, 0.25],
  ridestab: ['pSub', -12, 0.25]
};
/* HOOK OCTAVES (RECORD FIT stage 2, 2026-12-18; lane docs/handoffs/record-fit.md): on the records a hook is often
   played in octaves; a Dasco hook card without a double of its own plays one line with a quiet contrast partner
   (LEAD_PARTNER / LEAD_LAYER above). With this on, a hook whose card and player chose no double (S.leadDbl 0) plays
   itself an octave up, or down when the hook sits at C5 or higher (hookMid), at the double's level; the partner
   steps aside, as for any chosen double. Not on arps, acid lines or chord hooks (no double there), not on the house
   piano (it already plays octaves). Per note: a double above G6 or under A3 is left out. Audio only: the note log
   keeps one note (as for every TWEAK double). While the flag is on, TWEAK DOUBLED "NO" falls back to this octave; if
   Wim keeps it, it moves to the deal (applyCard sets S.leadDbl) and the knob works as before.
   HOOKOCT_OFF = as before (reset by tnResetAB). */
let HOOKOCT_OFF = false;
function hookOctAuto(hk, m) {
  if (HOOKOCT_OFF || hk === 'housepiano' || !isFinite(m)) return 0;
  const hm = typeof hookMid === 'function' ? hookMid() : null,
    d = hm != null && hm >= 72 ? -12 : 12;
  if (m + d > 91 || m + d < 57) return 0;
  return d;
}
/* v1.807 PERFORMANCE LAYER — per-patch profiles (Wim's bench verdicts
   2026-12-13, generalised "as you say" with FM SAX waved through):
   full = melody accents + human timing + growing vibrato/scoop + section
   twin + slower/wider chorus; brass = full with both brass switches
   (timing follows the accent, front-loaded accent); line = the two rules
   only (accents + timing, no vibrato/twin/chorus); organ = accents +
   timing, NO pitch vibrato. Unlisted = off (bells, pads, chord sounds,
   string sections, bass keep the shipped behaviour). */
const PERF_PROF = {
  dxtrumpet: 'full', dxbrass: 'brass', fmsax: 'full', dxstrings: 'full', dxfullstr: 'full',
  flute: 'full', breathlead: 'full', solinalead: 'full', voxsynth: 'full', talkbox: 'full',
  fatsoft: 'full', glowkeys: 'full',
  hornens: 'brass', p5brass: 'brass', obbrass: 'brass', warmbrass: 'brass',
  dxclav: 'line', dxclav3: 'line', fmpluck: 'line', nupluck: 'line', glasskeys: 'line',
  dxepiano: 'line', frenchfilter: 'line', supersaw: 'line', odyssey: 'line',
  dxhammond: 'organ', garageorgan: 'organ'
};
/* The layer's two rules, read off the played line itself (bench B5-M/B4,
   ported unchanged). Returns {a: accent, off: ms offset, prof} or null.
   ACCENTS (B5-M): placed by the MELODY, not the metre — a new high for the
   phrase arrived by a leap (>= 3 semitones) or held = peak .8; a held note
   (>= 3.5 steps) = .5; a leap arrival = .45; everything else = -.5 (no
   accent — the voices clamp at 0, so the floor holds: accents only ADD).
   A phrase starts after a real rest (silence > 2.5 steps after the previous
   note's end); the contour is judged on rounded semitones. TIMING (B4):
   phrase-shaped micro-offsets off the step in the bar — bar starts +9 ms,
   beats +7, offbeat 8ths +2, the 16th after a beat +1, anticipation 16ths
   -5, a held entrance +4 more (cap +12) — slew-limited against the previous
   real note, settling +1 ms per repeated step+pitch (cap +3). BRASS switch:
   an accented note plays ON the grid. State: real (non-ghost) notes only. */
function perfNote(hk, t, m, len, op) {
  const prof = PERF_PROF[hk];
  if (!prof) return null;
  const bs = ((S.bsNow || 0) % 16 + 16) % 16;
  const MA = leadNote._ma || (leadNote._ma = { t: -9, end: -9, prev: null, max: -99, t0: -9, ci0: null });
  if (t < MA.t - 0.05) { MA.t = -9; MA.end = -9; MA.prev = null; MA.max = -99; MA.t0 = -9; MA.ci0 = null; } /* a new pass restarts the line */
  const stmtReset = MA.prev !== null && bs === 0 && MA.ci0 !== null && S.ciNow === MA.ci0 && t - MA.t0 > 60 * sd();
  const newPhr = MA.prev === null || stmtReset || t - MA.end > sd() * 2.5;
  if (newPhr) MA.max = -99;
  const mi = Math.round(m),
    heldN = len != null && len >= 3.5 * sd(),
    leapN = newPhr ? 0 : mi - MA.prev;
  let accM = -0.5;
  if (heldN) accM = 0.5;
  if (leapN >= 3) accM = Math.max(accM, 0.45);
  if (MA.max > -90 && mi >= MA.max && (heldN || leapN >= 3)) accM = 0.8;
  if (!op.ghost) { if (mi > MA.max) MA.max = mi; MA.prev = mi; MA.t = t; MA.end = t + (len || 0); if (MA.ci0 === null) { MA.ci0 = S.ciNow; MA.t0 = t; } else if (stmtReset) MA.t0 = t; }
  const HT = leadNote._ht || (leadNote._ht = { t: -9, off: 0, seen: {} });
  if (t < HT.t - 0.05) { HT.t = -9; HT.off = 0; HT.seen = {}; } /* a new pass restarts the feel */
  let tg = bs === 0 ? 9 : bs % 4 === 0 ? 7 : bs % 2 === 0 ? 2 : bs % 4 === 3 ? -5 : 1;
  if (heldN) tg += 4;
  if (tg > 12) tg = 12;
  const gapSteps = (t - HT.t) / sd();
  let off = tg;
  if (HT.t > -1 && gapSteps < 4) { const md = 4 + 5 * Math.max(1, gapSteps); off = HT.off + Math.max(-md, Math.min(md, tg - HT.off)); }
  const skey = bs + ':' + mi, seen = HT.seen[skey] || 0;
  if (!op.ghost) { HT.seen[skey] = seen + 1; HT.t = t; HT.off = off; }
  const baseOff = off + Math.min(seen, 3);
  /* brass switch A: timing follows the accent — an accented note is on the grid */
  return { a: accM, off: prof === 'brass' && accM > 0 ? 0 : baseOff, prof };
}
function leadNote(t, m, len, slide, op) {
  op = op || {};
  /* v1.449 CALL AND RESPONSE: the hook rests while your vocal sings and answers in its gaps */
  /* THE VOCAL HAS THE FLOOR (24b-talk.js): phrase by phrase, not note by note */
  if (!op.orn && (VOXFLOOR_OFF ? voxSinging(t) : voxFloorRest(t, len))) return;
  if (TALK_REST) return; /* a spaced answer card: the answer has the floor in this bar (24b-talk.js) */
  /* SIMPLIFICATION STEP 3 (2026-12-17): the hook resolution pass
     (50h-hookpass.js) sits where chordFix sat. For the following/reshaping
     population it judges every tone — scored (tp) and unscored alike —
     against the chord track, and hookReshape's scoring judgement retired
     with it (hookPitchOf now returns the un-judged home base for that
     population). FOLLOW OFF (the user's "never touch the pitch") and
     FOLLOW HOME (the stay cards' device) keep their v1.893 behaviour
     exactly, including the line below: chordFix is also HOME's rub repair —
     a stayed note a half-step against the sounding chord nudges to the
     chord tone (HOOK STAY, 2026-12-14) — and a tp note skips even that:
     repairing a scored pitch is exactly the re-voicing the hunt caught
     (stay-arch's Ab played as A; the repair path for scored pitches was
     deleted with HOOKTRUE_OLD's retirement, Wim's verdicts, 2026-12-15).
     HOOKPASS_OLD restores the v1.893 hook path whole. */
  if (!op.hpass) {
    if (!HOOKPASS_OLD && !['off', 'home'].includes(followMode('lead'))) {
      const hsegs = hookPassSegs(t, m, len, op);
      if (hsegs) {
        hsegs.forEach((sg, j) => leadNote(t + sg.off * sd(), sg.m, sg.len, j === 0 ? slide : 0, { ...op, hpass: 1 }));
        return { stop() {} };
      }
    } else if (followMode('lead') !== 'off' && !op.tp) m = chordFix(m, S.ciNow);
  }
  /* v1.194 grace notes and turns on a FLOURISH hook (50b-flourish.js) */
  if (!op.orn && flOrnament(t, m, len, slide, op)) return;
  if (S.hookLenMul && S.hookLenMul !== 1 && len != null) len *= S.hookLenMul;
  if (len != null) len *= bloomLen(t, 0.6);
  if (window.NLOG) NLOG.push(['lead', m, S.ciNow, S.bsNow]);
  MT('lead', t, m, len || 0.3, op.vel ?? 0.9);
  /* What the hook played, for the parts that answer it: written HERE, on the note path, so the NOTE_ONLY planners
     (Node lab, REVIEW, song MIDI) and playback make the same later decisions. Until ARND's batch these lines sat
     after the NOTE_ONLY return, and M.lastLead was set inside some voices only (with drift, and not for the
     HOOK_SYN / HOOK_INST / strings sounds): the planners' flourishes, arps and answers read stale state. */
  const prevLead = M.lastLead;
  if (isFinite(m)) M.lastLead = m;
  /* v1.107 HOOK RIGHT OF WAY: the chords read this and play a stab on the same 16th softer */
  if (!op.ghost) leadHitT = t;
  /* v1.452 the hook's last notes, for the strings' or the guitar's answer (synAnswer) */
  if (!op.ghost && !op.orn && isFinite(m)) {
    HOOK_RECENT.push([t, m, len || 0.2]);
    if (HOOK_RECENT.length > 12) HOOK_RECENT.shift();
  }
  /* v1.139 HOOK TUNE listens here: how often each note name plays in the hook (old notes fade) */
  if (!op.ghost && isFinite(m)) {
    const H = (S._hkPc = S._hkPc || new Array(12).fill(0)),
      pc = ((Math.round(m) % 12) + 12) % 12;
    for (let k = 0; k < 12; k++) H[k] *= 0.995;
    H[pc] += 1;
  }
  if (NOTE_ONLY) return;
  if (!slide) attOn('lead', t);
  const hk = hkMap(op.kind || hookTone());
  if (ARR_ON) {
    m = arrLook('lead', t, m); /* SCORE ENGINE prototype: the arranged pitch sounds (after the NOTE_ONLY return above) */
    if (m == null) return;
  }
  /* v1.168 REGISTER: some sounds sat too high (thin, far away). They play an octave lower, and nothing goes above C6 (VOICE: voiceLeadRegister) */
  m = voiceLeadRegister(m, hk);
  m = drift(m, t);
  /* v1.807 PERFORMANCE LAYER: this note's accent + human-timing offset, read
     off the line (perfNote). Null on unlisted patches. */
  const perf = perfNote(hk, t, m, len, op);
  /* v1.168 LAYER PARTNER: a hook on a record is two sounds stacked. Unless you or the card picked a double, each sound brings its own
     quiet partner an octave down (or up for the plucks and bells); not on fast arps and acid lines */
  const fast = op.kind === 'arp' || op.kind === 'acid' || op.nodbl,
    own = S.leadDbl || (fast ? 0 : hookOctAuto(hk, m)),
    part = !own && !fast && !(typeof ecoFx === 'function' && ecoFx()) && MI && HOOK2[hk] && LEAD_PARTNER[hk] ? LEAD_PARTNER[hk] : null, /* v1.560 LIGHT: no hook partner layer */
    lay = !own && !fast && !part && LEAD_LAYER[hk] ? LEAD_LAYER[hk] : null,
    dbl = fast ? 0 : own || (part ? part[1] : lay ? lay[0] : 0);
  /* HOOK OCTAVES: the octave double (at 0.55) is louder than the quiet partner it replaces (~+0.9 dB): the A/B stays level */
  if (own && !S.leadDbl) op = { ...op, vel: (op.vel ?? 0.9) * 0.9 };
  /* v1.168 LIVING NOTES: the first note after a rest is an accent (louder, the filter a bit more open), every note varies a little */
  const gap = t - (leadNote.lastT ?? -9) > sd() * 2.5;
  if (!op.ghost) leadNote.lastT = t;
  const live = (gap ? 1.12 : 1) * (0.93 + ARND() * 0.12);
  /* v1.170 HOUSE PIANO (Wim: not a good house piano): the hook now plays the real M1-style house piano, in octaves like on the records,
     through the hook's channel. Lighter than the chord piano: 7 partials, one voice per note */
  /* v1.173 the two FM clavs (Wim: cheesy, abrasive, boring) are now a real clavinet: FUNK CLAV (auto-wah) and CLAV PHASE */
  if ((hk === 'dxclav' || hk === 'dxclav3') && ctx) {
    /* v1.807 the clavs play off the worklet path, so the layer reaches them
       here instead: the same timing offset, the accent as a velocity tilt
       (accents only add — the tilt never goes below the shipped level) */
    const ct = perf ? t + perf.off / 1000 : t,
      cv = perf ? 1 + 0.1 * Math.max(0, perf.a) : 1;
    clavHookNote(ct, m, Math.max(0.12, len || 0.2), Math.min(1, (op.vel || 0.9) * live * cv), hk === 'dxclav3');
    if (dbl) clavHookNote(ct, m + dbl, Math.max(0.12, len || 0.2), Math.min(1, (op.vel || 0.9) * live) * (lay ? lay[1] : 0.55), hk === 'dxclav3');
    return { stop() {} };
  }
  if (hk === 'housepiano' && ctx) {
    housePianoNote(t, m, Math.max(0.25, len || 0.3), Math.min(1, (op.vel || 0.9) * live));
    return { stop() {} };
  }
  /* v1.0: the new two-layer hook engine; without the audio worklet the old sound closest to it plays */
  if (MI && HOOK2[hk]) {
    const id = ++miId;
    const post = {
      t,
      ev: 'hook2',
      m,
      vel: Math.min(1, (op.vel || 0.9) * (S.hkVelMul || 1) * live),
      cut: gap ? 1.15 : 0.97 + ARND() * 0.06,
      kind: hk,
      slide: !!slide,
      len,
      id,
      dbl: dbl || 0,
      dl: part ? part[2] : lay ? lay[1] : 0.55,
      pk: part ? part[0] : null
    };
    /* v1.807 PERFORMANCE LAYER: the accent travels to the voice (which adds
       velocity/brightness/vibrato from it — never below the shipped note),
       the human-timing offset moves the whole event (main voice, twin and
       partner together); note-offs keep the sequencer's times. */
    if (perf) {
      post.perf = {
        a: perf.a,
        v: perf.prof === 'full' || perf.prof === 'brass' ? 1 : 0,
        tw: perf.prof === 'full' || perf.prof === 'brass' ? 1 : 0,
        fl: perf.prof === 'brass' ? 1 : 0
      };
      post.t = t + perf.off / 1000;
    }
    miPost(post);
    return {
      stop(at) {
        miPost({ t: at, ev: 'leadOff', id });
      }
    };
  }
  const kind = HOOK2[hk] ? HOOK2[hk].fb : hk;
  if (HOOK_SYN[kind]) {
    HOOK_SYN[kind](t, m, len == null ? 0.4 : len);
    if (dbl) HOOK_SYN[kind](t, m + dbl, len == null ? 0.4 : len);
    return { stop() {} };
  }
  if (HOOK_INST[kind]) {
    M._dest = M.lead;
    try {
      HOOK_INST[kind](t, m, len == null ? 0.4 : len);
      if (dbl) HOOK_INST[kind](t, m + dbl, len == null ? 0.4 : len);
    } finally {
      M._dest = null;
    }
    return { stop() {} };
  }
  if (kind === 'strings') {
    if (MI) {
      miPost({ t, ev: 'hk', m, len, slide: !!slide });
      return {
        stop(at) {
          miPost({ t: at, ev: 'hkOff' });
        }
      };
    }
    hsNote(t, m, len || 0.4, slide);
    return { stop() {} };
  }
  if (MI) {
    const id = ++miId;
    miPost({
      t,
      ev: 'lead',
      m,
      vel: op.vel || 1,
      kind,
      cut: op.cut || 1,
      slide: !!slide,
      len,
      id,
      dbl: dbl || HOOK_DBL[kind] || 0
    });
    return {
      stop(at) {
        miPost({ t: at, ev: 'leadOff', id });
      }
    };
  }
  const k = LEADP[kind] ? kind : 'pluck',
    P = LEADP[k],
    f0 = mtof(m),
    prev = prevLead;
  const f = BQ('lowpass', Math.min(f0 * P.f1, 12000), P.q);
  f.frequency.linearRampToValueAtTime(Math.min(f0 * P.f2, 12000), t + P.fa);
  f.frequency.setTargetAtTime(Math.min(f0 * P.f3, 12000), t + P.fa, k === 'pluck' ? 0.06 : 0.15);
  const lfo = osc('sine', 5.3, t),
    lg = G(0);
  lg.gain.setValueAtTime(0, t + 0.22);
  lg.gain.linearRampToValueAtTime(P.vib, t + 0.6);
  lfo.connect(lg);
  const os = P.w.map((w, i) => {
    const o = osc(w, f0, t);
    o.detune.setValueAtTime(P.dt[i] + (slide ? 0 : P.scoop), t);
    if (P.scoop && !slide) o.detune.linearRampToValueAtTime(P.dt[i], t + 0.06);
    if (slide && prev && prev !== m) {
      o.frequency.setValueAtTime(mtof(prev), t);
      o.frequency.exponentialRampToValueAtTime(f0, t + 0.07);
    }
    lg.connect(o.detune);
    o.connect(f);
    return o;
  });
  const g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(P.g, t + P.att);
  g.gain.setTargetAtTime(P.g * P.sus, t + P.att + 0.02, 0.1);
  f.connect(g).connect(M.lead);
  os.concat([lfo]).forEach(o => o.start(t));
  const h = {
    stop(at) {
      g.gain.setTargetAtTime(0, at, 0.05);
      os.concat([lfo]).forEach(o => {
        try {
          o.stop(at + 0.4);
        } catch (e) {
          quiet(e);
        }
      });
    }
  };
  if (len != null) h.stop(t + len);
  return h;
}
/* high mono string line */
/* a string line note. Plain notes land on the nearest note of the chord. v1.0, so that pickups and falls never clash:
   ap:   a passing note, counted in scale steps from the note the line lands on (ap -2, -1 climb into it, +2, +1 fall onto it). With nx the landing is in the next bar,
         so it is worked out on the next chord: the run always leads to where it is going
   nine: the long note is the chord's ninth where that note is in the key, and the nearest chord note where it is not
   and whatever comes out a half step above a note of the chord that is sounding drops onto that chord note */
function hsPitch(e, ci, nci) {
  /* v1.737 FOLLOW for the string line: default is the written line below, unchanged */
  const mode = followMode('hstr');
  if (!mode || e.auto) return hsPitchRaw(e, ci, nci); /* v1.846 an AUTO ⚓ note already decided where it goes */
  if (mode === 'off') return hsPitchRaw(e, S.slots[0], S.slots[0]);
  if (mode === 'home')
    return e.bt ? hsPitchRaw(e, S.slots[0], S.slots[0]) : pcNear(S.key, e.pk ? 61 : 64) + SCALE[e.i % 7] + 12 * Math.floor(e.i / 7);
  return followPitch('hstr', hsPitchRaw(e, ci, nci), ci);
}
/* SHADOWS THE HOOK (the ANSWER step, 24b-talk.js): the written shadow note was planned from the hook's plan, which
   can differ from what the hook plays (an octave, a pass): measured, 1 shadow note in 25 sounded a tone from the
   hook. So the shadow follows the hook note that starts with it (else the one sounding): a CHORD TONE of the
   sounding chord a third (3-4 semitones) or a sixth (8-9) below its top note, else a fifth or a fourth below (a
   chord tone is never moved by the strings pass, so it stays where it is put), the octave nearest the written note,
   never above the hook. No hook note (a preview): the written note. */
function shadowPitch(e, ci) {
  if (typeof KPASSCTX === 'undefined' || !KPASSCTX || typeof SOUNDING === 'undefined') return null;
  const t0 = KPASSCTX.t,
    near = 0.6 * (KPASSCTX.d || 0.12);
  let h = null,
    hs = null;
  const all = [];
  for (const o of SOUNDING) {
    if (o[0] !== 'lead') continue;
    const st = Math.abs(o[1] - t0) < near,
      on = o[1] <= t0 + 0.03 && o[2] > t0 + 0.005;
    if (st && (h == null || o[3] > h)) h = Math.round(o[3]);
    if (on && (hs == null || o[3] > hs)) hs = Math.round(o[3]);
    if (st || on) all.push(Math.round(o[3]));
  }
  h = h ?? hs;
  if (h == null) return null;
  /* a chord hook: no tone or semitone against any of its notes, not only the top one */
  const rubs = x => all.some(n => [1, 2, 13].includes(Math.abs(n - x)));
  const w = pcNear(S.key, 64) + SCALE[((e.i % 7) + 7) % 7] + 12 * Math.floor(e.i / 7),
    pc = x => ((x % 12) + 12) % 12,
    ct = chordNotes(ci, 60, true).map(pc),
    D = e.six ? [8, 9, 3, 4, 7, 5] : [3, 4, 8, 9, 7, 5],
    X = D.filter(k => ct.includes(pc(h - k))).map(k => h - k);
  let best = null;
  for (const x of X)
    for (let k = -2; k <= 0; k++) {
      const y = x + 12 * k;
      if (!rubs(y) && (best == null || Math.abs(y - w) < Math.abs(best - w) - 2.5)) best = y;
    }
  return best;
}
function hsPitchRaw(e, ci, nci) {
  /* v1.843 STRINGS ON THE BASS'S KEYS: a note typed on the keypad names its key (bt: R 2 3 4 5 6 7 from the chord, as
     on the bass and the hook); ⚓ pinned (anch) it reads the home chord and stays while the chords move */
  if (e.bt && e.auto && !e.anch) return autoPin(autoW('hstr', e), ci, !!e.strong); /* v1.846 AUTO ⚓ */
  if (e.bt) return hookBtPitch(e.bt, e.anch ? wcOf(e) : ci, e.base || 76) /* base: THE SEATS' licks and arps from E4 */;
  if (e.shadow) {
    const sh = shadowPitch(e, ci);
    if (sh != null) return sh;
  }
  const m = pcNear(S.key, e.pk ? 61 : 64) + SCALE[e.i % 7] + 12 * Math.floor(e.i / 7),
    pc = x => ((x % 12) + 12) % 12,
    tones = c => chordNotes(c, 60, true).map(pc);
  /* ped: a true pedal. The note stays where it is through the chord changes (the fifth of the key fits almost every chord of the key as its root, fifth, seventh, ninth,
     eleventh or thirteenth); it only moves when it would sit a half step above a chord note. pk: the PEDAL style sits a little lower, so its top stays below C#6 in every key */
  if (e.ped) {
    const ct = tones(ci);
    if (ct.includes(pc(m)) || (!ct.includes(pc(m - 1)) && !ct.includes(pc(m + 1)))) return m; /* v1.504 both sides: a pedal a half step BELOW a chord note rubs just as much */
  }
  const land = c => {
    const ct = tones(c);
    let best = m,
      bd = 99;
    for (let x = m - 3; x <= m + 3; x++) {
      if (ct.includes(pc(x)) && Math.abs(x - m) < bd) {
        bd = Math.abs(x - m);
        best = x;
      }
    }
    return best;
  };
  const lc = e.nx && nci != null ? nci : ci;
  /* v1.556 Wim: 1-on-1 chord snapping sounds boring. Keep the scale note when it does not rub
     the sounding chord (passing colour, 9ths/11ths); only land on a chord tone to avoid a rub. */
  const ct0 = tones(lc);
  let out = ct0.includes(pc(m - 1)) || ct0.includes(pc(m + 1)) ? land(lc) : m;
  if (e.nine) {
    const want = pc(S.key + CH[lc].off + 2),
      sc = SCALE.map(x => pc(x + S.key));
    if (sc.includes(want)) {
      let b = out,
        bd = 99;
      for (let x = m - 6; x <= m + 6; x++)
        if (pc(x) === want && Math.abs(x - m) < bd) {
          bd = Math.abs(x - m);
          b = x;
        }
      out = b;
    }
  }
  if (e.lean) return scStep(out, e.lean); /* v1.829 THE SIGH: the scale note above where the line lands — it rubs on purpose, then resolves */
  const ct = tones(ci),
    rub = x => !ct.includes(pc(x)) && (ct.includes(pc(x - 1)) || ct.includes(pc(x + 1))); /* v1.504 both sides */
  /* a passing note: of the four scale steps on that side of the landing note, the two nearest that do not rub (a half step above a note of the chord that is sounding).
     ap 1 is the nearer one, ap 2 the farther, so a run keeps its shape and never repeats a note */
  if (e.ap) {
    const d = e.ap > 0 ? 1 : -1,
      ok = [1, 2, 3, 4].map(k => scStep(out, d * k)).filter(x => !rub(x)),
      w = ok[Math.min(ok.length - 1, Math.abs(e.ap) - 1)];
    return w != null ? w : out;
  }
  if (e.nine && rub(out)) out = land(ci); /* v1.504 the ninth that rubs (either side) lands on the chord instead */
  return out;
}
let hsRing = []; /* FAULT HUNT 2026-12-15: [end, midi, len] of the strings notes posted so far, for the pedal-vs-pedal rule below */
/* v1.880 hsNote's raw argument: a note that plays exactly as written carries its OWN chordFix exemption
   (the doubled bass, a CREEP mark's lift, a RUN-UP mark's climb — figures computed from a played pitch).
   It replaces the v1.829 HS_RAW global, whose flag window exempted whatever was posted inside it. */
function hsNote(t, m, len, slide, vel, raw) {
  const fol = ['off', 'home'].includes(followMode('hstr'));
  len = (len || 0.4) * kn('hstr', 'len', 1) * bloomLen(t, 1);
  /* SIMPLIFICATION STEP 4: the strings resolution pass (50i-strpass.js) judges the pitch that will SOUND
     (after OCTAVE) at every step it rings and replaces chordFix here; null = the pass is off for this note */
  const segs = strPassLine(t, m + voiceOct('hstr'), len, raw, fol);
  if (segs) {
    const d = sd();
    segs.forEach((sg, k) => hsVoice(t + sg.off * d, sg.m, sg.len, k ? 1 : slide, vel, k > 0));
    return;
  }
  /* v1.737 FOLLOW OFF/HOME means it: no chord-fix pulling the line back onto the chord */
  m = (raw || fol ? m : chordFix(m, S.ciNow)) + voiceOct('hstr'); /* v1.483 OCTAVE reaches the lines, runs and the counter melody (it only moved chord hits) */
  hsVoice(t, m, len, slide, vel, false);
}
/* one high-line string note, sounded: the pedal rule, the note record (MT) and the voice. hsNote above owns the
   legality (the strings pass, or chordFix on STRPASS_OLD); cont = a continuation segment the pass re-voiced at a
   chord change, exempt from the pedal rule (that rule is for new written long notes, not corrections). */
function hsVoice(t, m, len, slide, vel, cont) {
  /* FAULT HUNT 2026-12-15 — PEDAL VS PEDAL (ear-proof pair 1, Wim: corrected is
     better): the phrase pedal stacker never checked a new long note against a
     still-ringing one, so G5 could start under a held Ab5 and grind for ~3.7 bars.
     A new long note (>= 8 steps) now does not start while a ringing long note sits
     a semitone away. */
  const LONG = 8 * (60 / S.bpm / 4);
  hsRing = hsRing.filter(p => p[0] > t - 0.001);
  if (!cont && len >= LONG && hsRing.some(p => p[0] > t + 0.01 && Math.abs(p[1] - m) === 1 && p[2] >= LONG)) return;
  hsRing.push([t + len, m, len]);
  MT('hstr', t, m, len, 0.8 * (vel ?? 1));
  if (NOTE_ONLY) return;
  if (ARR_ON) {
    m = arrLook('hstr', t, m); /* SCORE ENGINE prototype: the arranged pitch sounds */
    if (m == null) return;
  }
  m = drift(m, t);
  const SP = strP(),
    LI = strLv('li'),
    wd = kn('hstr', 'width', 0.3) > 0.33,
    mo = kn('hstr', 'motion', 0.3);
  if (!SP.line && !(MI && strOrc()))
    bowNoise(
      t,
      len || 0.4,
      0.8 * LI
    ); /* no bow hiss on plucked or struck sounds (v1.429 STRINGS A/B: the new players make their own) */
  /* v1.0: WIDTH doubles a line an octave up from 'open' on, MOTION sets how much the players shake the note, and ATTACK, TONE and EVOLVE now reach every strings sound */
  if (SP.line) {
    attOn('hstr', t);
    SP.line(t, m, len, (vel ?? 1) * LI);
    if (wd) SP.line(t, m + 12, len, (vel ?? 1) * LI * 0.6);
    return;
  }
  if (MI && SP.pk) {
    miPost({
      t,
      ev: 'ps',
      notes: wd ? [m, m + 12] : [m],
      len: len || 0.4,
      kind: psKind(SP.pk),
      vel: 0.85 * (vel ?? 1) * LI * (wd ? 0.8 : 1),
      a: attSecs('hstr'),
      cm: strCm()
    });
    return;
  }
  if (MI) {
    miPost({
      t,
      ev: 'hs',
      m,
      len,
      vel: (vel ?? 1) * LI,
      vs: 0.4 + 2 * mo,
      orc: strOrc(),
      oct: !!(S.hsOct || SP.oct || wd),
      a: attSecs('hstr') || null,
      reg: kn('hstr', 'tone', 0.5) !== 0.5 || evoMode('hstr') !== 'off' ? strReg(0.75) : null
    });
    return;
  }
  const end = t + len + 0.5,
    f = BQ('lowpass', 3200, 0.7),
    g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.08);
  g.gain.setTargetAtTime(0, t + len, 0.12);
  const vib = osc('sine', 5.2, t),
    vg = G(0);
  vg.gain.setValueAtTime(0, t + 0.3);
  vg.gain.linearRampToValueAtTime(12, t + 0.8);
  vib.connect(vg);
  vib.start(t);
  vib.stop(end);
  (S.hsOct ? [m, m + 12] : [m]).forEach(n =>
    [-7, 7].forEach(dt => {
      const o = osc('sawtooth', mtof(n), t);
      o.detune.value = dt;
      vg.connect(o.detune);
      o.connect(f);
      o.start(t);
      o.stop(end);
    })
  );
  f.connect(g).connect(M.ensIn);
}
/* string pull-down when a new version lands */
function pullDown(t, ci) {
  if (PLAN_ONLY()) return;
  const notes = chordNotes(ci, 72, true).slice(1);
  if (MI) {
    miPost({ t, ev: 'pull', notes });
    return;
  }
  const f = BQ('lowpass', 4000, 0.6),
    g = G(0);
  g.gain.setValueAtTime(0.07, t);
  g.gain.setTargetAtTime(0, t + 0.25, 0.12);
  notes.forEach(m =>
    [-9, 9].forEach(dt => {
      const o = osc('sawtooth', mtof(m), t);
      o.detune.value = dt;
      o.frequency.exponentialRampToValueAtTime(mtof(m - 12), t + 0.45);
      o.connect(f);
      o.start(t);
      o.stop(t + 0.9);
    })
  );
  f.connect(g).connect(M.ensIn);
}
/* rhodes: two-operator FM with a tine ping, through an auto-panner */
/* Rhodes: two-operator FM tine with a velocity "bark", a detuned second tine for width, and the tone bar */
function rhodesChord(t, notes, len, vel) {
  const pk = (vel || 0.07) * 0.8,
    RB = rhodesBark(vel); /* CHORDS stage D: RHODES BARK (50m-keys-fx.js; KBARK_OLD = 1.4 + 1.3 x, ping 0.05 x) */
  notes.forEach((m, k) => {
    const f = mtof(m),
      end = t + len + 0.9;
    [
      [1, 0],
      [1.0018, 0.5]
    ].forEach(([dt, side]) => {
      const c = osc('sine', f * dt, t),
        mo = osc('sine', f * dt, t),
        mg = G(0);
      mg.gain.setValueAtTime(f * RB.idx, t);
      mg.gain.setTargetAtTime(f * 0.12, t + 0.002, 0.18);
      mo.connect(mg).connect(c.frequency);
      const g = G(0),
        amp = pk * (side ? 0.45 : 1);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.002);
      g.gain.setTargetAtTime(amp * 0.55, t + 0.01, 0.5);
      g.gain.setTargetAtTime(0, t + len, 0.1);
      c.connect(g).connect(M._dest || M.rhodes);
      c.start(t);
      mo.start(t);
      c.stop(end);
      mo.stop(end);
    });
    const tb = osc('sine', f * 0.5, t),
      tg = G(0);
    tg.gain.setValueAtTime(pk * 0.18, t);
    tg.gain.setTargetAtTime(0, t + len, 0.12);
    tb.connect(tg).connect(M._dest || M.rhodes);
    tb.start(t);
    tb.stop(end);
    const b = osc('sine', f * 7.1, t),
      bg = G(0);
    bg.gain.setValueAtTime(pk * RB.ping, t);
    bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    b.connect(bg).connect(M._dest || M.rhodes);
    b.start(t);
    b.stop(t + 0.1);
  });
}
/* shaker + bongos */
