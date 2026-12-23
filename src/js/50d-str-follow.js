/* v1.475 STRINGS WITH THE CHORDS (Wim: the strings arrived a beat late or an 8th early, or held over the chord change before resolving).
   1. A held string note moves to the new chord exactly on the change: it glides to the nearest note of the new chord (no new bow),
      the Mutable strings through 'strMv', the high line (hsNote) with a slide. Passing chords (the half step before a change) are skipped:
      the strings hold their chord and move on the real change; chords and bass still play the passing chord.
   2. A hit or stab within an 8th before a change plays the new chord (a push lands on the chord it pushes to).
   3. A swell written on a change starts an 8th early with the new chord, so it is full on the change instead of fading in late.
   4. Every string chord is voiced as close as it can to the one before (the voices move a little, not as a block).
   S.strFollowOff (dev, MENU) switches 1-4 off for the A/B. The new cards below always work the same way. */
const STRF = { held: [], last: null, lastV: null, id: 0, skipAt: -1, pad: null, cm: null };
const strfOn = () => !S.strFollowOff;
const strPc = m => ((m % 12) + 12) % 12;
/* the strings' chord now: a passing chord (CH[14]) keeps the chord before it */
function strCi(x) {
  return x.ci === 14 ? (STRF.last ?? x.nci) : x.ci;
}
/* the chord k steps ahead, worked out without touching the step being played (setCi rewrites CH[14] for passing chords) */
function strChordAhead(x, k) {
  const keep = CH[14] ? { ...CH[14] } : null,
    /* v1.751 ENGINE CONFLICTS 2: setCi also writes the globals S.ciNow/S.bsNow ("the chord
       sounding now"), and only CH[14] was restored — so after any strings lookahead, the
       keys, guitar and hook scheduled later in the same step judged their FOLLOW/chordFix/
       rub decisions against the LOOKAHEAD chord. The full chord state is restored now */
    keepNow = [S.ciNow, S.bsNow],
    y = { bar: x.bar, bs: x.bs + k, track: x.track, b: x.b };
  if (y.bs >= 16) {
    y.bar++;
    y.bs -= 16;
  }
  try {
    setCi(y);
  } catch (e) {
    quiet(e);
    return x.ci;
  } finally {
    if (keep) CH[14] = keep;
    [S.ciNow, S.bsNow] = keepNow;
  }
  if (y.ci === 14) return null;
  /* TURN SEAM FIX 2: a probe landing inside the band turnaround's window reads
     as the bar's own slot chord for the strings — setCi turned that step to the
     V (chord 10) for bass and chords, and the strings keep their written chord
     there (the same exemption PLAY.hstr applies to the current step), so a stab
     never pushes onto the turn chord and a swell never jumps early for it. */
  if (S.flTurn === y.bar && y.bs >= 8 && !S.turnaround) return slotAt(y.bar);
  return y.ci;
}
/* the notes of a chord nearest to each note, each voice on its own note where it can (voice leading) */
function strLeadTo(notes, ci) {
  const pcs = [...new Set(chordNotes(ci, 60, true).map(strPc))],
    out = [];
  for (const m of notes) {
    const C = [];
    for (let q = m - 6; q <= m + 6; q++) if (pcs.includes(strPc(q))) C.push(q);
    C.sort((a, b) => Math.abs(a - m) - Math.abs(b - m) || a - b);
    out.push(C.find(q => !out.includes(q)) ?? C[0] ?? m);
  }
  return out;
}
/* 4. a chord voiced as close as it can be to the last string chord: same notes, the inversion and octave that move least */
function strVoiceLead(n) {
  const P = STRF.lastV;
  if (!strfOn() || !P || !P.length || !n || n.length < 2) {
    if (n && n.length) STRF.lastV = n;
    return n;
  }
  const srt = a => [...a].sort((x, y) => x - y),
    p = srt(P),
    cost = c => {
      const a = srt(c);
      let s = 0;
      for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - p[Math.min(p.length - 1, Math.round((i * (p.length - 1)) / Math.max(1, a.length - 1)))]);
      return s;
    },
    top0 = Math.max(...n);
  let v = srt(n),
    best = n,
    bc = 1e9;
  for (let r = 0; r < v.length; r++) {
    for (const sh of [-12, 0, 12]) {
      const c = v.map(m => m + sh),
        lo = Math.min(...c),
        hi = Math.max(...c);
      if (lo < 55 || hi > 93) continue;
      const k = cost(c) + Math.abs(hi - top0) * 0.15; /* a little pull back to where the card voiced it, so it never wanders off */
      if (k < bc) {
        bc = k;
        best = c;
      }
    }
    v = [...v.slice(1), v[0] + 12];
  }
  STRF.lastV = best;
  return best;
}
/* a held chord on the strings that can follow the changes: keysNote with an id, remembered until it ends */
function strHeld(t, notes, len, o, stagger) {
  if (!MI || !strfOn()) return keysNote(t, notes, len, o);
  const id = 's' + ++STRF.id;
  STRPLAN_LAST = null;
  keysNote(t, notes, len, { ...o, sid: id, sstag: !!stagger });
  /* SIMPLIFICATION STEP 4 part 2: a chord the strings pass planned carries its moves in the plan (planned entries
     are skipped by strFollow); its notes here are the pitches at the end of its life */
  const pl = STRPLAN_LAST && STRPLAN_LAST.sid === id ? STRPLAN_LAST : null,
    fin = pl ? pl.finals : notes;
  const end = t + len * (stagger ? 1 : 0.95);
  STRF.held.push({ kind: 'mi', id, notes: fin.slice(), end, stagger, planned: !!pl });
  if (o.swell && strP().pk && strP().sh)
    STRF.held.push({ kind: 'mi', id: id + 'h', notes: fin.map(m => m + 12), end, stagger, planned: !!pl });
  return id;
}
/* a held note on the high line, remembered so it can follow the change */
function strHeldLine(t, notes, len, vels) {
  if (!strfOn()) return;
  STRF.held.push({ kind: 'hs', notes: notes.slice(), vels, end: t + len * 0.9 * Math.min(1, kn('hstr', 'len', 1)) });
}
/* nothing carries over from an earlier play: a new sound engine (an export, a restart) or a gap in the steps (stop, then play) starts afresh */
function strFresh(t) {
  if (STRF.ctx === ctx && STRF.lastT != null && t >= STRF.lastT - 0.01 && t - STRF.lastT < 1) {
    STRF.lastT = t;
    return;
  }
  Object.assign(STRF, { ctx, lastT: t, held: [], last: null, lastV: null, skipAt: -1, pad: null, cm: null });
}
/* called by the string player every step, before the step's own note: on a chord change, the held notes move to the new chord */
function strFollow(x, t, d) {
  strFresh(t);
  const c = strCi(x);
  if (STRF.last == null || !S.playing) {
    STRF.last = c;
    return false;
  }
  STRF.held = STRF.held.filter(h => h.end > t + d);
  if (c === STRF.last) return false;
  STRF.last = c;
  const P = STRF.pad;
  for (const h of STRF.held) {
    if (h.planned) continue; /* the strings pass planned this chord's moves when it was struck (50i-strpass.js) */
    const nn = strLeadTo(h.notes, c);
    if (h.kind === 'mi') {
      if (h.stagger) {
        /* GLIDING PAD: the voices that move go one after another, an 8th apart, the smallest move first */
        const mv = nn.map((m, i) => [i, m, Math.abs(m - h.notes[i])]).filter(a => a[2]).sort((a, b) => a[2] - b[2]);
        mv.forEach(([i, m], k) => miPost({ t: t + k * 2 * d, ev: 'strMv', id: h.id, i, m, g: 0.09 }));
      } else nn.forEach((m, i) => m !== h.notes[i] && miPost({ t, ev: 'strMv', id: h.id, i, m, g: 0.025 }));
    }
    /* SIMPLIFICATION STEP 4 + CLEANUP STAGE 2 (2026-12-20): a high-line note was judged at every step it rings
       when it was posted (50i-strpass.js) and re-voiced at the changes there. The strFollow re-post that used to
       move it here (the STRPASS_OLD restore path) is deleted with the flag — re-posting it would double it */
    h.notes = nn;
  }
  if (P && P.end > t) P.notes = (STRF.held.find(h => h.id === P.id) || P).notes;
  return true;
}
/* the step's chord for a string note: a hit or stab within an 8th before a change pushes to the new chord */
function strCiFor(x, e) {
  const c = strCi(x);
  if (!strfOn() || !e || !(e.t === 'hit' || e.t === 'stab' || e.t === 'trem')) return c;
  for (const k of [1, 2]) {
    const a = strChordAhead(x, k);
    if (a != null && a !== c) return a;
  }
  return c;
}
/* a swell written on a change, an 8th from now: start it now with the new chord. Returns true when it did */
function strSwellEarly(x, t, d) {
  if (!strfOn()) return false;
  const P = x.pat('hstr'),
    e = P && P.length ? P[(x.s + 2) % P.length] : null;
  if (!e || e.t !== 'swell') return false;
  const c = strCi(x),
    a1 = strChordAhead(x, 1),
    a2 = strChordAhead(x, 2);
  if (a2 == null || a2 === c || (a1 != null && a1 !== c)) return false;
  STRF.skipAt = S.abs + 2;
  playStr({ ...e, len: (e.len || 8) + 2 }, t, d, a2, a2);
  return true;
}

/* ---------- v1.475 four new string cards (the cards before stay as they are) ---------- */
/* GLIDING PAD: a held chord the whole time; on a change the voices that move go one at a time, an 8th apart, gliding.
   VOICE note (stage 4, resisted): the pad voices via strNotes -> strVoiceLeadPad -> strSpread, bypassing
   strLane/strVoiceLead — routing it through strVoiceChain would change its register, so it stays. */
function strGlidePad(t, d, ci) {
  const P = STRF.pad,
    len = 16 * d * 1.04 + 0.05,
    SP = strP(),
    w = kn('hstr', 'width', 0.3);
  if (P && P.end > t && MI) {
    if (strChordExtend(t, P, len)) return; /* the strings pass judged the extension bar (50i-strpass.js) */
    /* the pad is still held: keep it going for one more bar (the notes stay, the chord change already moved them) */
    P.notes.forEach((m, i) => miPost({ t, ev: 'strMv', id: P.id, i, m, g: 0.09, len: len + 0.05 }));
    P.end = t + len;
    const h = STRF.held.find(h => h.id === P.id);
    if (h) h.end = P.end;
    return;
  }
  let n = strSpread(strVoiceLeadPad(strNotes(ci, w), ci), ci); /* v1.721 */
  /* v1.751 the pad no longer forces S.strFollowOff off for its own duration: a deliberate
     FOLLOW OFF (the dev A/B) is the user's call, and with it the pad is a plain held chord */
  if (!strfOn()) {
    keysNote(t, n, len, { forceStr: 1, reg: SP.reg, a: 0.35, lv: strLv('sw') });
    STRF.pad = null;
    return;
  }
  const id = strHeld(t, n, len, { forceStr: 1, reg: SP.reg, a: 0.35, lv: strLv('sw'), sci: ci }, true);
  STRF.pad = { id, notes: n, end: t + len };
}
function strVoiceLeadPad(n, ci) {
  const P = STRF.pad;
  if (!P || !P.notes) return n;
  const c = strLeadTo(P.notes, ci);
  return c.length === n.length ? c : n;
}
/* COUNTER MELODY: a slow line of its own, whole and half notes, moving by step against the hook. On the bar a chord note; it moves while the
   hook rests and holds while the hook plays, going the other way to the hook's last move. Played on the high line (one bowed section) */
function strHookNow(t, d) {
  const L = SOUNDING.filter(o => o[0] === 'lead' && o[1] > t - 8 * d && o[1] <= t + 0.01);
  if (!L.length) return { busy: false, dir: 0 };
  const a = L.at(-1)[3],
    b = L.length > 1 ? L.at(-2)[3] : a;
  return { busy: true, dir: Math.sign(a - b) };
}
/* WITH THE HOOK starts together with the hook, so its note keeps a fifth from it where it can. The card chooses
   its notes from the written hook (strFromHook), but a chord hook (piano stabs, gospel rolls) sounds two octaves
   of notes the pattern does not show: so the choice is made again here, against the hook notes sounding at t.
   Of the chord notes between A3 and D6, the one farthest from all of them (a fifth is far enough); a tie goes to
   the one nearest the last note this card played, the first to the card's own choice. */
function strFarFromHook(t, ci, m0) {
  const vo = voiceOct('hstr'),
    HN = SOUNDING.filter(o => o[0] === 'lead' && o[1] <= t + 0.01 && o[2] > t + 0.01).map(o => o[3]),
    F = STRF.far || (STRF.far = { m: null });
  let best = m0,
    bs = -1e9;
  if (HN.length)
    for (let x = -4; x < 8; x++) {
      const m = chordTone(ci, x) + 12;
      if (m < 57 || m > 86) continue;
      const sc = Math.min(7, ...HN.map(h => Math.abs(h - m - vo))) * 10 - Math.abs(m - (F.m ?? m0)) / 2;
      if (sc > bs) {
        bs = sc;
        best = m;
      }
    }
  F.m = best;
  return best;
}
/* clear (COUNTERS THE HOOK, the card made from the hook): the line also keeps a third or more away from the hook
   note that is sounding. Lab: the library COUNTER MELODY starts within a tone of a sounding hook note in 15% of
   its notes, the most of any strings card; its timing is already clear of the hook. The library card is unchanged. */
function strCounter(t, d, ci, strong, clear, hit) {
  const cm = STRF.cm || (STRF.cm = { m: null, end: 0, dir: -1 }),
    pcs = [...new Set(chordNotes(ci, 60, true).map(strPc))],
    sc = (SCALES[S.scale] || SCALES.aeolian).s.map(q => (q + S.key) % 12),
    H = strHookNow(t, d),
    lo = 62,
    hi = 81,
    tone = q => pcs.includes(strPc(q));
  let m = cm.m;
  if (H.dir) cm.dir = -H.dir; /* against the hook */
  if (m != null && m >= hi - 3) cm.dir = -1; /* and back towards the middle near the edges */
  else if (m != null && m <= lo + 3) cm.dir = 1;
  const HN = clear ? SOUNDING.filter(o => o[0] === 'lead' && o[1] <= t + 0.01 && o[2] > t + 0.01).map(o => o[3]) : [],
    near = q => HN.some(h => Math.abs(q - h) <= 2);
  const step = (from, dir, needTone) => {
    for (let q = from + dir; Math.abs(q - from) <= (clear ? 7 : 4); q += dir)
      if ((needTone ? tone(q) : sc.includes(strPc(q))) && !near(q)) return q;
    return null;
  };
  let play = false;
  if (m == null || m < lo || m > hi) {
    m = strLeadTo([72], ci)[0];
    if (near(m)) m = step(m, -1, true) ?? step(m, 1, true) ?? m;
    play = true;
  } else if (near(m) && cm.end - t < 2 * d) {
    /* about to be bowed again right next to the hook's note: it moves away first */
    const q = step(m, cm.dir, strong) ?? step(m, -cm.dir, strong);
    if (q != null && q >= lo - 5 && q <= hi + 5) m = q;
    play = true;
  } else if (!tone(m) && strong) {
    /* the new chord: onto its nearest note, by step in the line's direction where it can */
    m = step(m, cm.dir, true) ?? strLeadTo([m], ci)[0];
    play = true;
  } else if (!H.busy) {
    /* the hook rests: the line moves, a chord note on the bar, a scale step on beat 3 */
    let q = step(m, cm.dir, strong);
    if (q == null || q < lo || q > hi) {
      cm.dir = -cm.dir;
      q = step(m, cm.dir, strong);
    }
    if (q != null) {
      m = q;
      play = true;
    }
  } else if (!tone(m)) {
    /* a passing note under a busy hook resolves */
    m = strLeadTo([m], ci)[0];
    play = true;
  }
  if (!play && cm.end - t < 2 * d) play = true; /* the held note is about to end: bowed again, smoothly */
  if (!play) return;
  const len = (hit || 16) * d; /* a HIT bar (articPat, 50-sequencer.js): the counter melody stabs with the band; it held on through the hits until 2026-12-23 */
  hsNote(t, m, len, cm.m != null ? 1 : 0, strong ? 0.9 : 0.8);
  cm.m = m;
  cm.end = t + len * 0.9 * Math.min(1, kn('hstr', 'len', 1));
}
/* the roles a string card can have: the four on the strings step are four different ones */
const STR_ROLE = {
  pad: ['swell', 'held', 'bloom', 'susrep', 'swelldrop', 'callswell', 'swellhit', 'trem', 'tremrise', 'tremgate', 'glidepad'],
  high: ['highhold', 'onenote', 'soar', 'pedal', 'trill', 'seesaw', 'creep', 'octlift', 'chromup'],
  stabs: ['stab', 'offbeat', 'pushed', 'dotted', 'clave', 'twostabs', 'quarter', 'octpulse', 'discooct', 'falls', 'offfalls', 'rain'],
  runs: ['runs', 'roll', 'phraseruns'],
  line: ['line', 'answer', 'climb', 'descend', 'counter', 'octanswer', 'octwalk', 'ost', 'fastost', 'slowost', 'countermel', 'sigh', 'strarp', 'unison']
};
function strRole(c) {
  if (!c || !c.f) return 'line';
  if (c.f.fromBass) return 'bass';
  if (c.f.fromHook) return 'hook-' + c.f.fromHook;
  if (c.f.style === 'pizzost' || c.snd === 'pizz') return 'pizz';
  for (const r in STR_ROLE) if (STR_ROLE[r].includes(c.f.style)) return r;
  return 'line';
}
