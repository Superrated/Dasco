/* ---------- HOOK SPACE: FIT TO BASS + GROWN (corpus-informed, 67 disco MIDIs) ----------
   Records: lead 2.26 notes/bar, rest bars 54%, 84% onsets on beat/offbeat, register
   just above strings. Dasco dealt hooks were 5+/bar, no rest bars, buried under
   strings. FIT tailors the hook you picked around this bassline (explicit amount,
   undoable, editable); GROWN grows one card from the bassline itself. Corpus sets
   target ranges only, never melodies. Pitch step is local SNAP/CHORD+SCALE until
   FOLLOW lands, then it can delegate to FOLLOW semantics. */
const dealHookRole = c => {
  if (!c || c.p !== 'lead') return null;
  if (c.f && c.f.grown) return 'LINE';
  if (c.f && c.f.kind === 'arp') return 'ARP';
  const H = c.f && hookOf(c.f);
  return H ? H.r : null;
};
const percFamily = c => {
  if (!c || c.p !== 'perc' || !c.f) return null;
  const sndFam =
    c.snd === 'tamb'
      ? 'tamb'
      : c.snd === 'cabasa'
        ? 'cabasa'
        : c.snd === 'congas' || c.snd === 'bongos'
          ? 'hand'
          : c.snd;
  return (c.f.main || '?') + ':' + (c.f.main === 'hand' ? sndFam : c.f.main);
};
/* batch 2 quotas: a hook deal always offers a melody, never three stabs and an arp;
   a perc deal spreads families instead of three tambourines */
function dealQuotaOk(p, out, c) {
  if (p === 'lead') {
    const roles = out.map(dealHookRole),
      r = dealHookRole(c);
    if (r === 'ARP' && roles.filter(x => x === 'ARP').length >= 1) return false;
    if ((r === 'STAB' || r === 'CALL') && roles.filter(x => x === 'STAB' || x === 'CALL').length >= 2) return false;
  }
  if (p === 'perc') {
    const f = percFamily(c);
    if (f && out.filter(x => percFamily(x) === f).length >= 2) return false;
  }
  return true;
}
/* Honesty II: the melody guarantee is hard, and the caps survive insertions.
   MELODY/LINE is the guarantee; PIANO/CHOP are melodic choices too (a piano hook
   sings, a chop answers), so they satisfy it only when no MELODY/LINE can be had.
   Runs last in dealPass, after bass-made/GROWN/fresh insertions, and also repairs
   ARP>1 / STAB+CALL>2 that an insertion may have created. */
function dealQuotaFix(p, out, C) {
  if (p !== 'lead' || out.length < 4) return;
  const role = dealHookRole,
    isMel = c => ['MELODY', 'LINE'].includes(role(c)),
    isMelEq = c => ['MELODY', 'LINE', 'PIANO', 'CHOP'].includes(role(c)),
    swappable = c => c && !c.mine && !c.mem && !(c.f && c.f.grown),
    sndFree = c => !out.some(o => o !== c && o.snd === c.snd);
  /* v1.751 ENGINE CONFLICTS 5: presence is an invariant of this repair, not a hope.
     A candidate the dealer vetoed (busyClash) never comes back through the pool branch
     (the fresh-draw branch already checked _clash; the pool branch did not), and no swap
     may remove the deal's only presence card (>=2 onsets/bar) for a card without it. */
  const presOf = c => {
      if (!c || c.mine || c.mem) return false;
      try {
        const pv = previewPat(c);
        return pv && pv.length ? onsets(pv).size / (pv.length / 16) >= (HOOKCORP_OLD ? 2 : 4) : false; /* v1.787 */
      } catch (e) {
        quiet(e);
        return false;
      }
    },
    solePres = () => {
      const ps = out.filter(presOf);
      return ps.length === 1 ? ps[0] : null;
    };
  const findCand = pred => {
    let cand = (C || []).find(c => !out.includes(c) && pred(c) && !c.mine && !c.mem && !c._clash && sndFree(c));
    if (cand) return cand;
    /* the candidate pool can run dry: draw fresh written hooks until one fits */
    for (let t = 0; t < 80 && !cand; t++) {
      const c = card('lead', false);
      if (pred(c) && !out.some(o => o.title === c.title) && sndFree(c) && !dealDemoted(c)) {
        dealScore(c);
        if (!c._clash) cand = c;
      }
    }
    return cand || null;
  };
  const swapIn = (cand, avoid) => {
    if (!cand) return false;
    const sp = solePres();
    let k = -1;
    for (let i = out.length - 1; i >= 0; i--)
      if (swappable(out[i]) && !(avoid && avoid(out[i])) && !(sp && out[i] === sp && !presOf(cand))) {
        k = i;
        break;
      }
    if (k < 0) return false;
    out[k] = cand;
    return true;
  };
  /* caps first: an excess ARP/STAB/CALL goes, a melodic card comes in its place */
  for (let guard = 0; guard < 4; guard++) {
    const roles = out.map(role),
      arpN = roles.filter(r => r === 'ARP').length,
      stabN = roles.filter(r => r === 'STAB' || r === 'CALL').length;
    if (arpN <= 1 && stabN <= 2) break;
    const excess = arpN > 1 ? 'ARP' : null;
    const cand = findCand(c => isMelEq(c) && role(c) !== 'ARP');
    if (!cand) break;
    const sp = solePres();
    let k = -1;
    for (let i = out.length - 1; i >= 0; i--)
      if (
        swappable(out[i]) &&
        (excess ? role(out[i]) === 'ARP' : ['STAB', 'CALL'].includes(role(out[i]))) &&
        !(sp && out[i] === sp && !presOf(cand))
      ) {
        k = i;
        break;
      }
    if (k < 0) break;
    out[k] = cand;
  }
  if (!out.some(isMel)) {
    /* prefer a true MELODY/LINE; PIANO/CHOP already in the deal satisfies the guarantee */
    const cand = findCand(isMel);
    if (cand) swapIn(cand, isMelEq);
  }
  /* v1.751 presence repair runs LAST (it used to run in dealPass, before two more quota
     calls and the rest-bar stamping, either of which could undo it) */
  if (!out.some(presOf)) {
    const cand = findCand(c => presOf(c));
    if (cand) swapIn(cand, c => isMel(c));
  }
}
const hookCi = bar => {
  const slots = S.slots && S.slots.length ? S.slots : [0];
  return slots[((bar % slots.length) + slots.length) % slots.length] ?? 0;
};
const hookChordPcs = ci => {
  /* FOLLOW semantics (v1.736): chord tones are the colour's tones, passing notes
     come from the sounding chord's own scale */
  const rp = (((S.key + CH[ci].off) % 12) + 12) % 12,
    tones = typeof colourIntervals === 'function' ? colourIntervals(ci) : CH[ci].t,
    sc = typeof chordScale === 'function' ? chordScale(ci) : SCALE;
  return {
    root: rp,
    chord: new Set(tones.map(t => (rp + t) % 12)),
    scale: new Set(sc.map(t => (rp + t) % 12))
  };
};
/* sounding notes of the other pitched parts, 64 steps (held pads/swells included) */
function hookOthers() {
  const by = Array.from({ length: 64 }, () => []);
  for (const q of ['bass', 'keys', 'chank', 'hstr']) {
    const P = S.players[q];
    if (!P || !P.pat || P.mute || !reached(q)) continue;
    try {
      const snd = dealSounding(dealNotes(q, P.pat, null), P.pat);
      snd.forEach((ns, s) => by[s].push(...ns));
    } catch (e) {
      quiet(e);
    }
  }
  return by;
}
const hookRubAt = (m, s, len, others) => {
  for (let q = s; q < Math.min(64, s + Math.max(1, len || 1)); q++)
    if (
      (others[q] || []).some(o => (Math.abs(m - o) % 12 === 1 || Math.abs(m - o) % 12 === 11) && Math.abs(m - o) <= 13)
    )
      return true;
  return false;
};
/* midi -> written hook note [chord-note index, scale-step offset] for this bar */
function hookCOf(midi, ci, s) {
  let best = [4, 0],
    bd = 1e9;
  for (let c = -4; c <= 12; c++)
    for (const sd of [0, -1, 1, -2, 2]) {
      const d = Math.abs(hookPitchOf({ c, sd }, ci, s % 16) - midi) + Math.abs(sd) * 0.1;
      if (d < bd) {
        bd = d;
        best = [c, sd];
      }
    }
  return best;
}
const hookBarWeight = (s, bassOn, prevEnd) => {
  const pos = s % 16;
  let w = { 0: 8, 8: 6, 4: 5, 12: 5, 2: 3, 6: 3, 10: 3, 14: 4 }[pos] ?? 1;
  if (pos === 15) w = 5;
  if ([3, 7, 11].includes(pos)) w = 3;
  if (bassOn.has(s)) w += 2;
  if (prevEnd != null && s - prevEnd >= 4) w += 2;
  return w;
};
/* arp by world: straight disco gets the record gesture (8ths, ~5 notes, holes,
   then rest); italo/cosmic/house worlds may run fuller arp texture. Corpus is a
   guardrail, not a cage (Wim loves arp, and it belongs in those worlds). */
const arpFullWorld = () =>
  ['italo', 'cosmic', 'french', 'ny'].includes(typeof worldId === 'function' ? worldId() : null);
/* MAGNET: bar-weight order first (records thin/fill a known mask by weight),
   seeded chance only as spice on top. Deterministic per groove seed. */
const magnetScore = (n, bassOn, prevEnd, seed) =>
  hookBarWeight(n.s, bassOn, prevEnd) +
  Math.min(n.e.len || 1, 4) * 0.5 +
  (n.e.acc ? 1 : 0) +
  hash01(seed + n.s * 7) * 1.5;
const hookSeed = () => ['lead', 'bass'].reduce((a, p) => a + ((S.players[p] && S.players[p].rs) || 0), 0);
/* LADDER SPREAD: climb chord-tone steps (3-4 st at a time) toward strings +0..+7
   instead of the blunt octave; octave stays TIGHT-only, and only if still buried. */
function ladderSpread(notes, amount, others) {
  const med = a => (a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : null),
    hm = med(notes.map(n => n.m)),
    sm =
      S.players.hstr && S.players.hstr.pat && reached('hstr')
        ? med(dealNotes('hstr', S.players.hstr.pat, null).flat())
        : null;
  if (hm == null || sm == null || hm >= sm) return notes;
  const rubFrac = ns => ns.filter(n => hookRubAt(n.m, n.s, n.e.len, others)).length / Math.max(1, ns.length),
    base = rubFrac(notes);
  /* v1.751 Wim's ear (TONIGHT): FIT GENTLE rewrote too much of the line. GENTLE only ever
     takes the smallest lift (3-4 semitones); the bigger climbs stay TIGHT-only */
  for (const shift of amount === 1 ? [3, 4] : [3, 4, 7, 8, 11]) {
    if (hm + shift < sm || hm + shift > sm + 7 || hm + shift > 86) continue;
    const up = notes.map(n => ({ ...n, m: n.m + shift }));
    if (rubFrac(up) <= base + 0.05) return up;
  }
  if (amount >= 2 && hm < sm - 2 && hm + 12 <= 86) {
    const up = notes.map(n => ({ ...n, m: n.m + 12 }));
    if (rubFrac(up) <= base + 0.02) return up;
  }
  return notes;
}
/* FIT-arp transform: a dense arp card is reshaped, not thinned into a line.
   Straight worlds: 8th-clock up-down/down-up gesture with holes. Full worlds:
   16ths kept, converge/diverge contour seeded. Chord tones, register kept. */
function arpTransform(notes, others) {
  const full = arpFullWorld(),
    seed = hookSeed(),
    med = notes.map(n => n.m).sort((a, b) => a - b)[Math.floor(notes.length / 2)],
    out = [];
  for (let b = 0; b < 4; b++) {
    let ns = notes.filter(n => Math.floor(n.s / 16) === b);
    if (!ns.length) continue;
    if (!full) {
      ns = ns.filter(n => n.s % 2 === 0);
      const cap = b === 1 ? 3 : 6;
      if (ns.length > cap) ns = ns.filter((_, i) => i % Math.ceil(ns.length / cap) === 0).slice(0, cap);
    }
    const ci = hookCi(b),
      { chord } = hookChordPcs(ci),
      ladder = [];
    for (let m = med - 12; m <= med + 14; m++) if (chord.has(((m % 12) + 12) % 12)) ladder.push(m);
    /* the ladder step nearest the card's middle note (the line was lost in v1.760: FIT on a dense arp threw) */
    const mid = ladder.reduce((bi, m, i) => (Math.abs(m - med) < Math.abs(ladder[bi] - med) ? i : bi), 0);
    /* v1.760 the reshaped arp wears its world's shape (EXTRACT-ALL lane 5): italo falls,
       munich pulses on one tone, paris dips and climbs back (down-up) */
    const wk = full && typeof arpWorldKey === 'function' ? arpWorldKey() : null,
      shape = full
        ? wk === 'italo'
          ? [6, 5, 3, 1, 0, 2, 4, 3]
          : wk === 'munich'
            ? [2, 2, 2, 4, 2, 2, 2, 4]
            : wk === 'paris'
              ? [4, 2, 0, 2, 4, 6, 4, 2]
              : hash01(seed + b) < 0.5
                ? [3, 1, 4, 0, 5, -1, 4, 1]
                : [-2, 0, 2, 4, 6, 4, 2, 0]
        : b === 3
          ? [4, 2, 0, 2, 4]
          : [0, 2, 4, 6, 4, 2];
    ns.forEach((n, i) => {
      if (!full && hash01(seed + n.s) < 0.18 && i > 0) return; /* holes ~30% with the 8th clock */
      let m = ladder[Math.max(0, Math.min(ladder.length - 1, mid + shape[i % shape.length] - 2))];
      if (hookRubAt(m, n.s, 1, others)) {
        const alt = ladder.find(x => Math.abs(x - m) <= 4 && !hookRubAt(x, n.s, 1, others));
        if (alt != null) m = alt;
      }
      out.push({ ...n, m, e: { ...n.e, len: full ? 1 : 2 } });
    });
  }
  return out.length >= 4 ? out : null;
}
const hookPat64 = pat => {
  const out = Array(64).fill(null);
  if (!pat || !pat.length) return out;
  for (let s = 0; s < 64; s++) out[s] = pat[s % pat.length] ? { ...pat[s % pat.length] } : null;
  return out;
};
/* FIT TO BASS: amount 1 GENTLE (identity first), 2 TIGHT (corpus first).
   SPREAD octave is TIGHT-only: it changes brightness as much as register. */
function fitToBassPat(base, amount) {
  const pat = hookPat64(base);
  let notes = [];
  pat.forEach((e, s) => {
    if (e && (e.c != null || e.i != null || e.mo != null))
      notes.push({ s, e: { ...e }, m: hookPitchOf(e, hookCi(Math.floor(s / 16)), s % 16) });
  });
  if (!notes.length) return null;
  const bass = (S.players.bass && S.players.bass.pat) || [],
    bassOn = new Set(bass.map((e, s) => (e && !e.ghost ? s : -1)).filter(s => s >= 0)),
    others = hookOthers(),
    med = a => (a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : null);
  notes = ladderSpread(notes, amount, others);
  /* dense arp card: transform its shape instead of thinning it into a line */
  const dense = notes.length / 4 >= 8;
  if (dense) {
    const at = arpTransform(notes, others);
    if (at) notes = at;
  }
  /* a deliberate FOLLOW OFF/HOME is the user's call: FIT then touches only
     rhythm, density and register, never pitch. FIT reads the EXPLICIT setting
     (followModeSet): a RIFF card's stay-by-default is a playback behaviour,
     so FIT still prepares the card exactly as it did before HOOK STAY. */
  const pitchOff = ['off', 'home'].includes(followModeSet('lead')),
    fMode = followModeSet('lead');
  for (const n of pitchOff ? [] : notes) {
    const ci = hookCi(Math.floor(n.s / 16)),
      { chord, scale } = hookChordPcs(ci),
      strong = n.s % 4 === 0,
      rubs = hookRubAt(n.m, n.s, n.e.len, others);
    /* v1.751 Wim's ear (TONIGHT): even GENTLE was too aggressive (the offline prototype kept
       59% of the line and that still rewrote too much). GENTLE now moves only HELD notes
       that actually rub — short passing notes are the line's character and stay put */
    if (amount === 1 && !(rubs && (n.e.len || 1) >= 2)) continue;
    if (amount >= 2 && !(rubs || (strong && !chord.has(((n.m % 12) + 12) % 12)))) continue;
    /* v1.751 ENGINE CONFLICTS 6: FIT proposes in FOLLOW's pitch space. Under FOLLOW SNAP the
       player snaps every note to chordPcs, so a FIT move to a colour tone outside that set
       was moved again at playback (FIT and FOLLOW did not commute). Under SNAP, FIT's pool
       IS the snap set. (CHORD mode already targets colourIntervals — hookChordPcs' set;
       SCALE keeps chord tones and the chord's own scale, the same pool as below.) */
    const pool =
      fMode === 'snap'
        ? new Set(chordPcs(ci).map(x => (S.key + x) % 12))
        : amount >= 2 && strong
          ? chord
          : new Set([...chord, ...scale]);
    const cand = [];
    for (let d = -4; d <= 4; d++) {
      if (!d) continue;
      const m = n.m + d;
      if (pool.has(((m % 12) + 12) % 12) && !hookRubAt(m, n.s, n.e.len, others)) cand.push(m);
    }
    if (cand.length) n.m = cand.sort((a, b) => Math.abs(a - n.m) - Math.abs(b - n.m) || a - b)[0];
  }
  const taken = new Set(notes.map(n => n.s));
  /* v1.751 Wim's ear: GENTLE does not move notes in time at all — identity first means the
     rhythm you wrote is the rhythm you keep. Step shifts are a TIGHT tool now */
  for (const n of dense || amount === 1 ? [] : notes) {
    if (n.s % 4 !== 1 && n.s % 4 !== 3) continue;
    for (const d of [-1, 1]) {
      const t = n.s + d;
      if (t < 0 || t >= 64 || taken.has(t)) continue;
      if (amount < 2 && !bassOn.has(t) && t % 16 !== 0) continue;
      taken.delete(n.s);
      taken.add(t);
      n.s = t;
      break;
    }
  }
  notes.sort((a, b) => a.s - b.s);
  const cap = amount === 1 ? 7 : 5,
    keep = [];
  for (let b = 0; b < 4; b++) {
    const ns = notes.filter(n => Math.floor(n.s / 16) === b);
    if (ns.length <= cap) {
      keep.push(...ns);
      continue;
    }
    let prevEnd = null;
    const scored = ns.map(n => {
      const w = magnetScore(n, bassOn, prevEnd, hookSeed());
      prevEnd = n.s + (n.e.len || 1);
      return [w, n];
    });
    scored.sort((a, b) => b[0] - a[0]);
    keep.push(...scored.slice(0, cap).map(x => x[1]));
  }
  notes = keep.sort((a, b) => a.s - b.s);
  if (amount >= 2) {
    const counts = [0, 1, 2, 3].map(b => notes.filter(n => Math.floor(n.s / 16) === b).length);
    if (!counts.includes(0) && counts[0] && counts[2]) {
      const rest = counts[1] <= counts[3] ? 1 : 3;
      notes = notes.filter(n => Math.floor(n.s / 16) !== rest);
    }
  }
  const out = Array(64).fill(null);
  for (const n of notes) {
    const [c, sd] = hookCOf(n.m, hookCi(Math.floor(n.s / 16)), n.s),
      e = { ...n.e, c };
    delete e.i;
    delete e.mo;
    if (sd) e.sd = sd;
    else delete e.sd;
    out[n.s] = e;
  }
  return out;
}
/* FIT button removed (Wim, 2026-12-14) — fitCycle went with it. fitToBassPat
   above stays: the TODAY auditions still run it. */
/* GROWN: motif / rest-or-sparse / motif / bar-4 answer, onsets from bass accents,
   chord tones strong, chord-scale passing weak, corpus contour with spice
   (inner-16th pushes and leaps, grid near 84% not 100%). */
/* v1.757 GROWN GRAMMAR KNOBS (the Impro-Visor steal, reimplemented): the line and arp
   generators used to scatter their probabilities and weights through the scoring code;
   they are named here, in one place, in Impro-Visor's grammar-parameter shape. The values
   are the ones the code already used, so a grown line deals exactly as before: ctW/colW
   the strong-step bonus for a chord tone / penalty for the 7th (a colour tone) on a strong
   step; scaleW 0 — on weak steps scale tones earn no bonus, they win on distance and
   interval alone; leapP/leapW — a step is a leap step with this chance, and a leap of
   leapLo..maxInt earns this; restP the chance bar 2 rests; maxInt/wideW the interval
   ceiling and what lies past it; ivW the interval weights, whose ivW[0] is the repeat
   weight: +1.4 — where Impro-Visor's avoid-repeats switch says no, the motif grammar
   says yes. arpRest/arpDrop are the arp flavour's bar-rest and step-dropout chances
   (F = the full 16th worlds). */
const GROWN_G = {
  ctW: 1.2,
  colW: -1.2,
  scaleW: 0,
  distW: 0.6,
  jitW: 1.6,
  rubW: 8,
  ivW: { 0: 1.4, 1: 0.5, 2: 1.4, 3: 1.3, 4: 1, 5: 1.6, 7: 1.9, 9: 1.2, 12: 2 },
  leapP: 0.2,
  leapW: 3,
  leapLo: 5,
  maxInt: 12,
  wideW: -2,
  restP: 0.55,
  withBass: 1,
  agBass: -0.5,
  cadW: 4,
  cadOffW: -2,
  cadDownW: 1,
  arpRestF: 0.35,
  arpRest: 0.6,
  arpDropF: 0.18,
  arpDrop: 0.3
};
/* GROWN MELODIC (2026-12-17, Wim: the hooks grown from the bass belong to the hook rewrite; earlier: "more
   melodic"). The line flavour's interval weights favoured the leap (a fifth 1.9, an octave 2, a fourth 1.6, a
   semitone 0.5) and every 8th had to be a chord tone, so grown lines played step 12% / leap 47% (360 dealt
   grooves) where the records' instrument leads step 43% and leap 15%. GROWN_G2 turns the weights round: steps
   first, thirds next, leaps rare, and grownEv lets the notes between the landing notes walk through the key.
   Measured on 400 grown lines per side (the generator's own notes): step 12% -> 40%, leap of a fourth or more
   28% -> 17%, repeat 47% -> 32%. Same dice, same rhythm, same cadence rule. GROWN_OLD = true grows as before.
   The arp flavours are untouched. */
let GROWN_OLD = false;
const GROWN_G2 = {
  ...GROWN_G,
  ivW: { 0: 0.9, 1: 1.9, 2: 2.1, 3: 1.2, 4: 1.1, 5: 0.5, 7: 0.6, 9: 0.2, 12: 0.5 },
  leapP: 0.15,
  leapW: 4.5
};
/* GROWN arp flavour: straight worlds get the record gesture (8ths, up-down,
   holes, rest bar); italo/cosmic/house get fuller 16th texture with
   converge/diverge spice. Flavour 2 is the down-up answer shape. */
function grownArpEv(r, flav) {
  const full = arpFullWorld(),
    others = hookOthers(),
    med = a => (a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : null),
    sm =
      S.players.hstr && S.players.hstr.pat && reached('hstr')
        ? med(dealNotes('hstr', S.players.hstr.pat, null).flat())
        : 76,
    target = Math.max(70, Math.min(82, (sm ?? 76) + 3)),
    ev = [];
  for (let b = 0; b < 4; b++) {
    if (b === 1 && r() < (full ? GROWN_G.arpRestF : GROWN_G.arpRest))
      continue; /* rest bar (v1.751: oftener — Wim's ear: GROWN was way too busy) */
    const ci = hookCi(b),
      { chord } = hookChordPcs(ci),
      ladder = [];
    for (let m = target - 14; m <= target + 14; m++) if (chord.has(((m % 12) + 12) % 12)) ladder.push(m);
    /* v1.760 GROWN arp wears its world too (EXTRACT-ALL lane 5): italo falls at 8ths over its
       3-pc cell, munich pulses one tone at 16ths, paris dips then climbs (down-up) */
    const wk = full && typeof arpWorldKey === 'function' ? arpWorldKey() : null,
      mid = ladder.reduce((bi, m, i) => (Math.abs(m - target) < Math.abs(ladder[bi] - target) ? i : bi), 0),
      shape =
        flav === 2
          ? [5, 3, 1, 3, 5, 3]
          : wk === 'italo'
            ? [6, 4, 2, 0, 2, 4, 6, 4]
            : wk === 'munich'
              ? [3, 3, 3, 5, 3, 3, 3, 5, 3, 3]
              : wk === 'paris'
                ? [6, 4, 2, 0, 2, 4, 6, 4, 2, 0]
                : full
                  ? r() < 0.35
                    ? [4, 1, 5, 0, 6, -1, 5, 1, 4, 2]
                    : [0, 2, 4, 6, 8, 6, 4, 2, 4, 6]
                  : [0, 2, 4, 6, 4, 2],
      steps =
        full && wk !== 'italo'
          ? Array.from({ length: 16 }, (_, i) => b * 16 + i).filter(() => r() > GROWN_G.arpDropF)
          : [0, 2, 4, 6, 8, 10, 12, 14].map(s => b * 16 + s).filter(() => r() > GROWN_G.arpDrop);
    if (!steps.includes(b * 16)) steps.unshift(b * 16);
    /* STAGE F: the shape walks NEIGHBOURING chord notes (half the index around its middle: it skipped every other one), never below
       the lowest ladder note at 65 or above, so no single note folds up an octave in the middle of the line */
    const near = !HOOKSTEP_OLD,
      lo = Math.max(0, ladder.findIndex(m => m >= 65));
    steps.slice(0, full && wk !== 'italo' ? 9 : wk === 'italo' ? 8 : 5).forEach((s, i) => {
      let m = near
        ? ladder[Math.max(lo, Math.min(ladder.length - 1, mid + Math.round((shape[i % shape.length] - 3) / 2)))]
        : ladder[Math.max(0, Math.min(ladder.length - 1, mid + shape[i % shape.length] - 3))];
      /* v1.752 Wim's ear (TONIGHT, GROWN ARP 4★): muddy in the low end — the ladder's bottom
         notes ring in the bass's register. Anything under 65 folds up an octave (same chord
         tone, the arp's own register), so the arp stays off the bass's turf */
      if (m < 65 && ladder.includes(m + 12)) m += 12;
      if (hookRubAt(m, s, 1, others)) {
        const alt = ladder.find(x => Math.abs(x - m) <= 4 && !hookRubAt(x, s, 1, others));
        if (alt != null) m = alt;
      }
      const [c, sd] = hookCOf(m, ci, s);
      ev.push([s, c, full ? 1 : 2, s % 16 === 0 ? 'a' : '', sd || 0]);
    });
  }
  return ev.sort((a, b2) => a[0] - b2[0]);
}
/* MORE KINDS OF GROWN HOOK (2026-12-18, Wim: "more generated string and hook variety?"). Two more flavours next
   to the line (0) and the arps (1, 2). Wim's blind test (2026-12-18): CALL won, MOTIF lost to the line. So
   GROWNVAR_OLD defaults to false and deals CALL; MOTIF is built only for its TODAY item (not dealt, not in the
   tap-again cycle). GROWNVAR_OLD = true deals as it was:
     3 MOTIF  one idea of three or four notes: stated in bar 1, played again on the next chord in bar 2 (or bar 2
              rests), a chord note higher in bar 3, and in bar 4 its first two notes and a long note home. The SHAPE
              repeats (the line flavour repeats only its rhythm and picks fresh notes each bar).
     4 CALL   two bars ask, two bars answer: the call ends on a long note that is not the root, the answer has the
              call's rhythm and shape and ends on a long root or fifth; six 16ths or more of silence after each.
   Same rules as the line: a note on a quarter beat is a chord note, a note of the key is reached by step, a note
   that rubs another part moves a step. Rhythm from a small set of disco motif rhythms, the one sharing most
   starts with the bassline preferred. */
let GROWNVAR_OLD = false;
/* the GROWN card's tap-again cycle: line, arp, answer arp (and call) */
const grownCycle = () => (GROWNVAR_OLD ? [0, 1, 2] : [0, 1, 2, 4]);
const GROWN_RH3 = [[0, 3, 6], [0, 4, 6], [0, 2, 4], [0, 6, 8], [2, 4, 8], [0, 3, 8], [4, 6, 8], [0, 4, 10]],
  GROWN_RH4 = [[0, 2, 4, 8], [0, 3, 6, 8], [0, 4, 6, 10], [2, 4, 6, 8], [0, 3, 6, 10]],
  GROWN_SH3 = [[0, 1, 2], [0, 2, 1], [0, 1, -1], [0, -1, 1], [0, 0, 2], [0, -1, -2], [0, 2, 4]],
  GROWN_SH4 = [[0, 1, 2, 1], [0, 2, 1, 0], [0, -1, 0, 2], [0, 1, 0, -1], [0, 0, 1, 2], [0, 2, 1, 2]];
function grownFormEv(r, flav) {
  const bass = (S.players.bass && S.players.bass.pat) || [],
    bassOn = new Set(bass.map((e, s) => (e && !e.ghost ? s % 16 : -1)).filter(s => s >= 0)),
    others = hookOthers(),
    pcOf = m => ((m % 12) + 12) % 12,
    n = r() < 0.7 ? 3 : 4,
    /* the rhythm that shares most starts with the bass, a little dice on top */
    RH = (n === 3 ? GROWN_RH3 : GROWN_RH4).map(R => [R.filter(s => bassOn.has(s)).length + r() * 1.5, R]).sort((a, b) => b[0] - a[0])[0][1],
    SH = (n === 3 ? GROWN_SH3 : GROWN_SH4)[Math.floor(r() * (n === 3 ? GROWN_SH3 : GROWN_SH4).length)],
    target = 74 + Math.floor(r() * 5),
    ladder = (ci, chordOnly) => {
      const { chord, scale } = hookChordPcs(ci),
        L = [];
      for (let m = 60; m <= 90; m++) if (chordOnly ? chord.has(pcOf(m)) : chord.has(pcOf(m)) || scale.has(pcOf(m))) L.push(m);
      return L;
    },
    nearest = (L, m) => L.reduce((b, x) => (Math.abs(x - m) < Math.abs(b - m) ? x : b), L[0]),
    /* the shape on one chord, from a start note: scale steps from the start; a note on a quarter beat goes to the
       nearest chord note (the way the shape is moving first); a rub with another part moves a scale step */
    place = (bar, start, steps, shape) => {
      const ci = hookCi(bar),
        Lk = ladder(ci, false),
        Lc = ladder(ci, true),
        i0 = Lk.indexOf(nearest(Lk, nearest(Lc, start))),
        out = [];
      steps.forEach((st, k) => {
        const s = bar * 16 + st;
        let m = Lk[Math.max(0, Math.min(Lk.length - 1, i0 + shape[k]))];
        if (st % 4 === 0 || k === 0) {
          const dir = k && shape[k] < shape[k - 1] ? -1 : 1,
            c = Lc.filter(x => Math.abs(x - m) <= 2).sort((a, b) => Math.abs(a - m) - Math.abs(b - m) || (b - a) * dir)[0];
          m = c ?? nearest(Lc, m);
        }
        if (hookRubAt(m, s, 2, others)) {
          const alt = [1, -1, 2, -2].map(q => Lk[Lk.indexOf(m) + q]).find(x => x != null && !hookRubAt(x, s, 2, others) && (st % 4 !== 0 || Lc.includes(x)));
          if (alt != null) m = alt;
        }
        out.push([s, m]);
      });
      return out;
    },
    /* the long last note: a chord note near the note before it; home = root or fifth, at or below it; open = not
       the root, at or above it */
    last = (bar, prev, home, not) => {
      const ci = hookCi(bar),
        { root } = hookChordPcs(ci),
        Lc = ladder(ci, true).filter(m => m !== not && (home ? [root, (root + 7) % 12].includes(pcOf(m)) : pcOf(m) !== root)),
        /* home: the nearest at or below (within a sixth); open: the nearest above (within a fourth), else the same note */
        side = home ? Lc.filter(m => m <= prev && prev - m <= 9) : Lc.filter(m => m > prev && m - prev <= 5);
      return side.length ? (home ? side.at(-1) : side[0]) : nearest(Lc.length ? Lc : ladder(ci, true), prev);
    },
    start = nearest(ladder(hookCi(0), true), target),
    N = [];
  let long = [];
  if (flav === 3) {
    N.push(...place(0, start, RH, SH));
    if (r() >= 0.4) N.push(...place(1, start, RH, SH));
    /* bar 3 a chord note higher; where that would climb past E6, a chord note lower */
    const L2 = ladder(hookCi(2), true),
      hiShape = Math.max(...SH),
      up = L2.find(m => m > start + 1) ?? start,
      dn = L2.filter(m => m < start - 1).at(-1) ?? start;
    N.push(...place(2, up + hiShape * 2 > 86 ? dn : up, RH, SH));
    const b4 = place(3, start, RH.slice(0, 2), SH.slice(0, 2)),
      ls = 48 + Math.max(8, RH[2]);
    N.push(...b4, [ls, last(3, b4.at(-1)[1], true)]);
    long = [ls];
  } else {
    /* the call: the motif in bar 1 and a long open note on bar 2's first beat; the answer the same in bars 3-4 with
       its long note home */
    const call = place(0, start, RH, SH),
      ans = place(2, start, RH, SH);
    const open = last(1, call.at(-1)[1], false);
    N.push(...call, [16, open], ...ans, [48, last(3, ans.at(-1)[1], true, open)]);
    long = [16, 48];
  }
  N.sort((a, b) => a[0] - b[0]);
  const ev = N.map(([s, m], i) => {
    const nxt = N[i + 1] ? N[i + 1][0] : 64,
      len = long.includes(s) ? Math.min(6, nxt - s) : Math.max(1, Math.min(s % 4 === 0 ? 2 : 1, nxt - s)),
      [c, sd] = hookCOf(m, hookCi(Math.floor(s / 16)), s);
    return [s, c, len, s % 16 === RH[0] || long.includes(s) ? 'a' : '', sd || 0];
  });
  return ev;
}
function grownEv(r, flav) {
  if (flav === 1 || flav === 2) return grownArpEv(r, flav);
  if (flav === 3 || flav === 4) return grownFormEv(r, flav);
  const G = GROWN_OLD ? GROWN_G : GROWN_G2;
  const bass = (S.players.bass && S.players.bass.pat) || [],
    bassOn = new Set(bass.map((e, s) => (e && !e.ghost ? s : -1)).filter(s => s >= 0)),
    bassAt = {};
  try {
    dealNotes('bass', bass, null).forEach((ns, s) => {
      if (ns.length) bassAt[s] = ns[0];
    });
  } catch (x) {
    quiet(x);
  }
  const others = hookOthers(),
    med = a => (a.length ? a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] : null),
    sm =
      S.players.hstr && S.players.hstr.pat && reached('hstr')
        ? med(dealNotes('hstr', S.players.hstr.pat, null).flat())
        : 76,
    gm =
      S.players.chank && S.players.chank.pat && reached('chank')
        ? med(dealNotes('chank', S.players.chank.pat, null).flat())
        : 65,
    target = Math.max(70, Math.min(82, (sm ?? 76) + 1, (gm ?? 65) + 13));
  const pickSteps = (b, count, motif) => {
    if (motif) return motif.map(s => b * 16 + (s % 16));
    const cands = [];
    for (let s = b * 16; s < b * 16 + 16; s++) {
      const pos = s % 16;
      let w = r();
      if (pos % 4 === 0 || pos % 4 === 2) w += 3;
      if (pos === 14) w += 2.2;
      if (pos === 15) w += 2.4;
      if (pos % 2 === 1) w += 1.7; /* spice: records sit 84% on grid, not 100 */
      if (bassOn.has(s)) w += 1.4;
      if (pos === 0) w += b === 0 ? 5 : 2; /* records start phrases on step 0/4 */
      if (pos === 4) w += 2.5;
      cands.push([w, s]);
    }
    cands.sort((a, b2) => b2[0] - a[0]);
    const chosen = [];
    for (const [, s] of cands) {
      if (chosen.every(c => Math.abs(s - c) >= 2)) chosen.push(s);
      if (chosen.length >= count) break;
    }
    return chosen.sort((a, b2) => a - b2);
  };
  /* v1.751 Wim's ear (TONIGHT): GROWN was "way too busy most of the time" — the density was
     the failure, not the direction. The corpus target is 2-3 notes/bar with real rest bars
     (records: lead 2.26/bar, 54% rest bars), so the line flavour now grows 3-4 note motifs,
     rests bar 2 more than half the time, and answers with 2: 8-12 notes over the 4 bars */
  const motif = pickSteps(0, r() < 0.5 ? 3 : 4),
    plan = [motif, r() < G.restP ? [] : pickSteps(1, r() < 0.5 ? 1 : 2), pickSteps(2, 0, motif), pickSteps(3, 2)];
  if (r() < 0.35 && plan[2].length > 2) {
    const k = 1 + Math.floor(r() * (plan[2].length - 1));
    plan[2][k] = Math.min(47, plan[2][k] + (r() < 0.5 ? 1 : -1));
    plan[2] = [...new Set(plan[2])].sort((a, b) => a - b);
  }
  const steps = [...new Set(plan.flat())].sort((a, b) => a - b),
    ev = [];
  let prev = null;
  steps.forEach((s, i) => {
    const b = Math.floor(s / 16),
      ci = hookCi(b),
      { root, chord, scale } = hookChordPcs(ci),
      strong = s % 4 === 0 || s % 4 === 2,
      last = i === steps.length - 1,
      /* GROWN MELODIC: the notes on the quarter beats, the first and the last note must be chord tones (no_strong_beat_clashes).
         Every step between the beats may take a note of the key, but only as a step away from the note before it (passOk). */
      land = GROWN_OLD ? strong : s % 4 === 0 || last || prev == null,
      pool = land ? chord : new Set([...chord, ...scale]);
    let best = null,
      bs = -1e9;
    const leapNow = prev != null && r() < G.leapP;
    for (let m = 62; m <= 88; m++) {
      if (!pool.has(((m % 12) + 12) % 12)) continue;
      let sc = -Math.abs(m - target) * G.distW + r() * G.jitW;
      const pc = ((m % 12) + 12) % 12;
      if (strong)
        sc += [root, (root + 7) % 12, (root + 3) % 12, (root + 4) % 12].includes(pc)
          ? G.ctW
          : pc === (root + 10) % 12
            ? G.colW
            : 0;
      if (hookRubAt(m, s, 2, others)) sc -= G.rubW;
      if (!GROWN_OLD && !land && !chord.has(pc) && (prev == null || Math.abs(m - prev) > 2)) continue; /* a note outside the chord only by step */
      if (prev != null) {
        const iv = Math.abs(m - prev);
        sc += G.ivW[iv] ?? (iv > G.maxInt ? G.wideW : 0);
        if (leapNow && iv >= G.leapLo && iv <= G.maxInt)
          sc += G.leapW; /* spice: leap ~17% on records */
        /* STAGE F: outside the leap dice a move of a fourth or more pays (it used to win on the jitter alone) */
        if (!HOOKSTEP_OLD && !GROWN_OLD && !leapNow && iv >= G.leapLo) sc -= HOOKSTEP.growLeapW;
        const bl = Object.keys(bassAt)
          .map(Number)
          .filter(x => x <= s)
          .slice(-2);
        if (bl.length === 2 && bassAt[bl[1]] !== bassAt[bl[0]] && m !== prev)
          sc += (m - prev) * (bassAt[bl[1]] - bassAt[bl[0]]) < 0 ? G.withBass : G.agBass;
      }
      if (last) {
        sc += [root, (root + 7) % 12].includes(((m % 12) + 12) % 12)
          ? G.cadW
          : G.cadOffW; /* cadence root/5 */
        if (prev != null && m < prev) sc += G.cadDownW;
      }
      if (sc > bs) {
        bs = sc;
        best = m;
      }
    }
    const nxt = steps[i + 1] ?? s + 4,
      len = Math.max(1, Math.min(s % 4 === 0 ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2), nxt - s)),
      [c, sd] = hookCOf(best, ci, s);
    ev.push([s, c, len, s % 4 === 0 ? 'a' : '', sd || 0]);
    prev = best;
  });
  /* v1.752 Wim's ear (TONIGHT, GROWN LINE 4★ "pretty good"): the highest note's volume was
     too forward — a peak note that also lands on a downbeat carries the accent, so it plays
     double-forward. The line's top notes lose their accent; register alone gives presence.
     (ev stores degree codes, so the peak is judged on the decoded pitch) */
  const pitchOf = e => hookPitchOf({ c: e[1], sd: e[4] }, hookCi(Math.floor(e[0] / 16)), e[0] % 16),
    top = Math.max(...ev.map(pitchOf));
  ev.forEach(e => {
    if (pitchOf(e) === top) e[3] = '';
  });
  return ev;
}
/* GROWN MELODIC A/B (TODAY kind 'grownmel'): grow a line for the playing groove from one fixed seed, the old way or
   the new. Same dice and same rhythm on both sides (the rhythm is drawn before the pitches); the hook keeps its
   sound. Bass, keys and drums are the same on both sides; the guitar and the strings listen to the hook and may
   answer it differently. */
function grownSide(old, flav) {
  GROWN_OLD = !!old;
  flav = flav || 0; /* TODAY kind 'grownflav': the same dice grow another kind (3 motif, 4 call) */
  const P = S.players && S.players.lead;
  if (!P) return;
  const keep = Math.random;
  let s0 = 20261217;
  Math.random = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  let ev;
  try {
    ev = grownEv(Math.random, flav);
  } finally {
    Math.random = keep;
  }
  S.hookKind = 'riff';
  P.spec = { kind: 'riff', grown: 1, grownFlav: flav, hookEv: ev, kn: (P.spec && P.spec.kn) || { echo: 0.2 } };
  P.kept = false;
  regen('lead');
  P.kept = true;
}
function grownCard(used) {
  const W = worldNow(),
    all = SOUNDS.lead.map(x => x[0]).filter(x => ((DEAL_CUR.lead || {})[x] || 0) > -0.3),
    free = L => L.filter(x => all.includes(x) && !(used || []).includes(x)),
    pool = W && W.lead && free(W.lead).length && Math.random() < 0.75 ? free(W.lead) : free(all),
    snd = rnd(pool.length ? pool : all),
    nm = (SOUNDS.lead.find(x => x[0] === snd) || [0, snd])[1],
    /* arp by world: full worlds deal the arp flavour often, straight worlds
       mostly the line, sometimes the gesture */
    dice = Math.random(),
    flav = dice < (arpFullWorld() ? 0.55 : 0.2) ? 1 : !GROWNVAR_OLD && dice > 0.78 ? 4 : 0;
  return {
    p: 'lead',
    rs: rint(),
    dens: 0.45,
    snd,
    f: { kind: 'riff', grown: 1, grownFlav: flav, hookEv: grownEv(Math.random, flav), kn: { echo: 0.2 } },
    title: 'GROWN',
    tags: [],
    sub: grownSub(flav, nm)
  };
}
const grownSub = (flav, nm) =>
  (flav === 1
    ? 'arp grown from this bassline'
    : flav === 2
      ? 'answer arp from this bassline'
      : flav === 3
        ? 'one idea that develops, from this bassline'
        : flav === 4
          ? 'call and answer, from this bassline'
          : 'grown from this bassline') +
  ' · tap again for another flavour · ' +
  nm;
function grownRegrow(c) {
  const C = grownCycle(),
    flav = C[(C.indexOf(c.f.grownFlav || 0) + 1) % C.length];
  c.f = { ...c.f, grownFlav: flav, hookEv: grownEv(Math.random, flav) };
  c.sub = grownSub(flav, (SOUNDS.lead.find(x => x[0] === c.snd) || [0, c.snd])[1]);
  c.rs = rint();
  delete c._pv;
  pushHist('lead');
  applyCard(c);
  S.players.lead.kept = true;
  if (!S.playing) start();
  sgtSay(
    flav === 1
      ? 'GROWN ARP: chord tones climbing around the bassline. Tap again for the answer shape.'
      : flav === 2
        ? GROWNVAR_OLD
          ? 'GROWN ANSWER: starts high, dips, comes back. Tap again for the line.'
          : 'GROWN ANSWER: starts high, dips, comes back. Tap again for call and answer.'
        : flav === 4
            ? 'GROWN CALL: two bars ask, two bars answer, with air in between. Tap again for the line.'
            : 'GROWN again, a new take from the same bassline. FIT can tailor it, WRITE can change it.'
  );
  refreshWalk();
}

/* 8-BAR PHRASE: patterns stay 4 bars; playback's second half plays them
   differently, seeded per groove so every pass is the same. Bars 1-4 as
   written; bar 6 hook rests (or bar 8 answers to root/5), strings join late
   or drop, bass turns around in bar 8. Song mode already has its blocks. */
const PHRASE8_CACHE = new WeakMap();
/* v1.822 LOOP 8 STRINGS: the second half of a written string line (pb 4-7 = bars 5-8) answers the first. Same rhythm, new
   notes: bar 5 as written, bar 6 a scale step away from the register's edge, bar 7 two steps (a third) with a pickup,
   bar 8 the written line with up to two pickups and its last note on a chord degree (root, third or fifth). Pedals stay
   put. Events are copied, never edited in place. Returns false when the card is not a line (the caller keeps the old
   breath) or the step would leave the string register. */
function str8Answer(out, pb, seed) {
  const lines = out.filter(e => e && e.t === 'line' && !e.ped);
  if (lines.length < 3) return false;
  const mean = lines.reduce((a, e) => a + e.i, 0) / lines.length,
    top = Math.max(...lines.map(e => e.i)),
    low = Math.min(...lines.map(e => e.i)),
    pref = mean > 11.5 ? -1 : mean < 10.5 ? 1 : hash01(seed + 19) < 0.5 ? 1 : -1,
    fits = d => (d > 0 ? top + 2 <= 16 : low - 2 >= 0),
    dir = fits(pref) ? pref : fits(-pref) ? -pref : 0,
    b = pb - 4,
    a = b * 16,
    sh = [0, dir, dir * 2, 0][b];
  if (!dir) return false;
  const cov = Array(16).fill(false);
  for (let s = a; s < a + 16; s++) {
    const e = out[s];
    if (!e) continue;
    const n = e.t === 'line' || e.t === 'swell' ? e.len || 1 : e.t === 'trem' ? 1 : 1;
    for (let k = 0; k < n && s + k < a + 16; k++) cov[s + k - a] = true;
  }
  /* ties from the bar before: a note held over the bar line covers the first steps */
  for (let s = Math.max(0, a - 12); s < a; s++) {
    const e = out[s];
    if (e && (e.t === 'line' || e.t === 'swell'))
      for (let k = 0; s + k < a + 4 && k < (e.len || 1); k++) if (s + k >= a) cov[s + k - a] = true;
  }
  const starts = [];
  for (let s = a; s < a + 16; s++) {
    const e = out[s];
    if (e && e.t === 'line' && !e.ped) {
      if (sh) out[s] = { ...e, i: e.i + sh };
      starts.push(s);
    }
  }
  /* bar 8 comes home: the last line note lands on a chord degree of the scale */
  if (b === 3 && starts.length) {
    const s = starts[starts.length - 1],
      e = out[s],
      deg = [0, 2, 4];
    let best = e.i,
      bd = 99;
    for (let i = e.i - 3; i <= e.i + 3; i++)
      if (deg.includes(((i % 7) + 7) % 7) && Math.abs(i - e.i) < bd) {
        bd = Math.abs(i - e.i);
        best = i;
      }
    out[s] = { ...e, i: best };
  }
  /* bars 7-8 run busier: a short pickup (an 8th early) into a line note, only where that space is empty */
  const want = b === 2 ? 1 : b === 3 ? 2 : 0;
  let added = 0;
  for (let k = 0; k < starts.length && added < want; k++) {
    const s = starts[k],
      r = s - a;
    if (r < 2 || cov[r - 1] || cov[r - 2] || out[s - 1] || out[s - 2]) continue;
    if ((k + (hash01(seed + 23) < 0.5 ? 0 : 1)) % 2) continue;
    const e = out[s];
    out[s - 2] = { t: 'line', i: e.i + (e.i <= low + sh ? 1 : -1), len: 2, slide: 0 };
    cov[r - 1] = cov[r - 2] = true;
    added++;
  }
  return true;
}
function phrase8Seed() {
  /* v1.757 CONFLICTS 12: the seed also hashes the bass pattern's CONTENT. It used to be
     only the parts' rs sums, so editing the bass in place (same rs) left the cached
     bar-6 MAGNET thinning computed against the old bass onsets. */
  const bp = (S.players.bass && S.players.bass.pat) || [];
  let bh = 0;
  for (let s = 0; s < bp.length; s++) if (bp[s]) bh += (s + 1) * 7 + ((bp[s].c ?? bp[s].m ?? 3) + 12);
  return ['lead', 'hstr', 'bass'].reduce((a, p) => a + ((S.players[p] && S.players[p].rs) || 0), 0) + bh;
}
function phrase8Pat(p, pat, bar) {
  if (!S.loop8 || !pat || bar % 8 < 4) return pat;
  /* THE ANSWER STEP (24b-talk.js): an answer card's bars 5-8 are its own second version (ansHalfB), not varied again */
  if (p === TALK_ANS && ansHalfB(bar)) return pat;
  const pb = bar % 8,
    hit = PHRASE8_CACHE.get(pat);
  if (hit && hit.pb === pb && hit.seed === phrase8Seed()) return hit.out;
  const seed = phrase8Seed(),
    out = pat.slice(),
    barOf = b => {
      for (let s = b * 16; s < b * 16 + 16; s++) out[s] = null;
    };
  if (p === 'lead') {
    if (hash01(seed + 7) < 0.55) {
      if (pb === 5) barOf(1);
    } else if (pb === 5) {
      /* MAGNET thin: second-half bar 6 keeps its strongest notes, seeded */
      const bass = (S.players.bass && S.players.bass.pat) || [],
        bassOn = new Set(bass.map((e, s) => (e && !e.ghost ? s : -1)).filter(s => s >= 0)),
        ns = [];
      for (let s = 16; s < 32; s++) if (out[s]) ns.push({ s, e: out[s] });
      if (ns.length > 3) {
        const keep = new Set(
          ns
            .map(n => [magnetScore(n, bassOn, null, seed), n.s])
            .sort((a, b) => b[0] - a[0])
            .slice(0, Math.ceil(ns.length / 2))
            .map(x => x[1])
        );
        ns.forEach(n => {
          if (!keep.has(n.s)) out[n.s] = null;
        });
      }
    }
    if (pb === 7 && hash01(seed + 7) >= 0.55) {
      let last = -1;
      for (let s = 48; s < 64; s++) if (out[s] && out[s].c != null) last = s;
      if (last >= 0) {
        const c = out[last].c,
          cand = [Math.floor(c / 4) * 4, Math.floor(c / 4) * 4 + 2, Math.floor(c / 4) * 4 + 4];
        out[last] = { ...out[last], c: cand.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0] };
        delete out[last].sd;
      }
    }
  }
  if (p === 'hstr') {
    /* v1.822: a string LINE answers itself in the second half; any other string card keeps the old breath (one bar out) */
    const answered = str8Answer(out, pb, seed);
    if (!answered && (hash01(seed + 13) < 0.5 ? pb === 4 : pb === 6)) barOf(pb - 4);
  }
  if (p === 'bass' && pb === 7) {
    /* v1.754 bass batch: bar 8 varies ONLY its ending, built from the card's own approach material (on the records
       62% of main loops are 8 bars and bar 8 differs from bar 4 in 85% of them). The usual card ends bar 4 with an
       approach at step 63; bar 8 doubles it — step 62 takes the same approach from twice as far out, landing on the
       card's own step-63 approach — so the second pass walks further home. A plain note at 62 gives way; an accent,
       an approach or a ghost never does. A card with no approach in its last bar keeps the older plain fill */
    const ap63 = out[63] && out[63].ap != null ? out[63] : null,
      o62 = out[62];
    if (ap63 && (!o62 || (o62.ap == null && !o62.acc && !o62.ghost)))
      out[62] = { ap: ap63.ap, dir: (ap63.dir || -1) * 2, len: 1, v: 0.85 };
    else if (!out.some((e, i) => e && e.ap != null && i >= 56 && i < 64)) {
      if (!out[62]) out[62] = { ap: '0', dir: 1, len: 1, v: 0.75 };
      if (!out[63]) out[63] = { ap: '0', dir: -1, len: 1, v: 0.85 };
    }
  }
  PHRASE8_CACHE.set(pat, { pb, seed, out });
  return out;
}
