/* ---------- STAGE 3: ARP ON TOP (2026-12-22, design ~/workspace/dasco-b-hook-arp/DESIGN.md,
   Feature 2; Stages 3a+3b combined at Wim's word — the switch ships on BOTH hook layers in
   one publish) ----------
   A melodic hook with a second, generated voice on top of it. The existing arp IS a hook
   kind (it replaces the line); this is the combination that did not exist: the lead keeps
   its written figure and an arp voice plays in its air, above it.

   STORAGE: the layer's own spec carries it — spec.arpTop = { on, v: [ordI, rhyI, rngI,
   phrI, gateI, tonesI] } (indices into the ARP_* lists, the same six controls the arp hook
   has). The generated top pattern itself is NEVER stored; it is rebuilt from the spec at
   plan time, so it follows the lead it sits on. Absent = OFF: songs without it plan
   byte-identical, on either layer (vLayer carries spec whole, so B travels like A).

   THE FLOOR (design's priority, highest first): vocal > lead > answer > arp. The arp
   starts only on steps where the lead is silent AND the answer is not starting or sounding
   its response (occupancy from talkOccCalc on the as-played patterns — the talk spacing
   applied, the app's own talk model), and never on a step where the vocal sounds. A
   starting lead note cuts a ringing arp note; the answer's entrance and the vocal's next
   singing step cut it too. Combined lead+arp starts per bar are capped at the BUSY
   table's lead figure (BUSY_AT.lead = 9 starts per bar).

   REGISTER: each arp note is the arp hook's own math (arpPool for the sounding chord,
   arpIndex/arpWalk for ORDER, RANGE/PHRASE as dealt) folded into the register rule: above
   the lead's sounding note at that moment — read at emission from M.lastLead, the last
   lead note AS PLAYED (the hook pass's own output; the plan's dealNotes anchor is only
   the fallback before the song's first lead note) — never more than an octave-and-a-bit
   (19 semitones) over it, and under the arp's hard ceiling — 84 (C6), the lead register
   machinery's own cap. No legal pitch = the arp rests that step. The lead's peak gate
   keeps reading the lead only.

   LEGALITY: the arp note goes through leadNote like a written one, so the hook pass
   judges it (and may reshape it freely — never the written lead under it). VOXF and
   HPASSLINE are saved and restored around the call: the arp follows the hook's vocal
   floor without extending its phrase, and never becomes the line the pass continues.
   FALLBACK (the design's "shorter gates, not hope"): where the pass cannot judge the
   arp — the lead is locked or MINE (mayAlterPat false) or its follow mode is off/home —
   the builder ALSO caps arp lengths at the next chord-change step, so no arp note can
   ring across a chord change unjudged. Where the pass judges, lengths may ring and the
   pass segments them.

   VOCALS (the design's open call 3, shipped as recorded): the arp follows its hook
   version's floor — never a start on a singing step, lengths cut at the next singing
   step, and leadNote's own phrase floor applies on top — PLUS in hook sections it stays
   out of the vocal's open bars by default (a take exists and sings nowhere in the bar:
   no arp starts in that bar).

   LOOP: the arp gets no build of its own. Bars 5–8 it re-reads the second-half lead's
   air, because the plan is rebuilt bar by bar from the as-played patterns, in each
   bar's own shaping (shapePatPass varies by bar: phrase8, ebPat, the phrase ends). */
const ARPTOP_CEIL = 84; /* C6 — voiceLeadRegister's cap for the lead itself */
const ARPTOP_VEL = 0.54; /* ≈ 0.6 of a written note's 0.9 (the strings' verse-line level) */

const arpTopSpec = () => {
  const P = S.players && S.players.lead;
  return P && P.spec ? P.spec.arpTop || null : null;
};
/* the six values as resolved control names, from stored indices (or a supplied store) */
const arpTopCfgOf = t => {
  const v = (t && t.v) || [2, 1, 1, 0, 0, 2];
  return {
    ord: ARP_ORD[v[0]] || ARP_ORD[2],
    rhy: ARP_RHY[v[1]] || ARP_RHY[0],
    rng: Math.max(0, Math.min(4, v[2] | 0)),
    phr: ARP_PHR[v[3]] || ARP_PHR[0],
    gate: ARP_GATE[v[4]] || ARP_GATE[0],
    tones: ARP_TONES[v[5]] || ARP_TONES[2]
  };
};
/* is the top live on the layer that is live right now? (an arp-kind hook IS an arp —
   there is no melodic line to sit on; CHORD TOP hooks read their pitches from the
   chords' stabs, not from a pattern the builder can anchor to) */
const arpTopLive = () => {
  const t = arpTopSpec();
  return !!(t && t.on) && hookKind() !== 'arp' && !S.hookTop;
};

/* the arp hook's pitch math (arpPitch, 24-generators.js) with the six values taken from
   the layer's own store instead of the live lead knobs, then the register fold */
function arpTopPitch(cfg, ci, s, n, anchor) {
  const base = arpPool(ci, cfg.tones);
  if (!base.length) return null;
  const b = base.length,
    RI = ARP_RNG[cfg.rng] || ARP_RNG[1],
    R = Math.max(1, Math.min(3, RI[0])),
    full = [];
  for (let o = 0; o < R; o++) base.forEach(m => full.push(m + 12 * o + RI[1]));
  const L = full.length,
    bar = Math.floor(s / 16);
  let i =
    cfg.ord === 'walk'
      ? arpWalk(n, L, ci * 131 + bar * 17)
      : arpIndex(cfg.ord, n, L, b, n * 7919 + ci * 131 + bar * 17);
  if (cfg.phr === 'answer' && bar % 2) i = L - 1 - i;
  else if (cfg.phr === 'climb') {
    i += bar;
    while (i >= L) i -= b;
  } else if (cfg.phr === 'turnaround' && bar === 3 && s % 16 >= 8)
    i = Math.round(((15 - (s % 16)) / 7) * (L - 1));
  let m = full[Math.max(0, Math.min(L - 1, i))];
  if (anchor == null) anchor = 55;
  while (m <= anchor) m += 12;
  while (m > anchor + 19 || m > ARPTOP_CEIL) m -= 12;
  return m > anchor && m <= ARPTOP_CEIL ? m : null;
}

/* the answer's occupancy AS IT SOUNDS. Two corrections over a raw talkOccCalc:
   (1) NO talk-spacing zeroing — a spaced answer's pattern already lives in its own
   bars (the spacing zeroes the HOOK outside its call bars, which is right for the
   hook and wrong for the answer; FOUR AND FOUR's silencing arrives via the shaped
   pattern itself, TALK_SILENT).
   (2) The strings' played lengths are the VOICE's, not the pattern's len field
   (50-sequencer.js playStr): a counter-melody event (cm) sustains until the next
   event — the line sounds continuously; a gliding pad (gpad) holds a full bar and
   renews; a stab rings ~3 steps (stringStab's own envelope); a hit's held form
   rings with the tempo and the pad stretch; an octave line defaults to 4 steps
   where len is unwritten; a line rings its pad-world stretch (strPadMul); a drip
   drops a second note a step later; a fall sounds ~4 steps; a unison riff sounds
   for the bass note's own length. talkOccCalc's len||1 understates all of these,
   and an understated floor is a floor the arp walks through. */
function arpTopAnsOcc(ansPat, bassPat) {
  const o = talkOccCalc(ansPat, null);
  if (!ansPat || !ansPat.length) return o;
  const stepSec = 60 / ((typeof S !== 'undefined' && S.bpm) || 120) / 4,
    padMul = typeof strPadMul === 'function' ? strPadMul() : 1;
  const evAt = s => {
    const e = ansPat[s % ansPat.length];
    return e && !e.ghost && Object.keys(e).length ? e : null;
  };
  const playedLen = (e, s) => {
    const l = e.len || 0;
    switch (e.t) {
      case 'cm':
      case 'gpad':
        return 64; /* sustains to the next event; the pass below stops there */
      case 'stab':
        return Math.max(l, 3);
      case 'hit':
        /* the held form rings (0.08 + 0.2 x motion) seconds x the pad stretch */
        return Math.max(l, Math.ceil((0.28 * padMul) / stepSec));
      case 'oct':
        return Math.max(l, 4);
      case 'ost':
      case 'arp':
        return Math.max(l, 2);
      case 'fall':
        return Math.max(l, 4); /* pullDown: the fall and its decay, ~0.45 s */
      case 'drip':
        return Math.max(l, 2); /* the note and the one it drops to, a step later */
      case 'uni': {
        /* UNISON RIFF: sounds for the bass note's own length (playStr reads BASS_NOW) */
        const be = bassPat && bassPat.length ? bassPat[s % bassPat.length] : null;
        const bl = be && !be.ghost && Object.keys(be).length ? Math.max(1, Math.round(be.len || 1)) : 1;
        return Math.max(l, Math.ceil(bl * 0.88));
      }
      case 'line':
        return Math.max(l, Math.ceil(l * padMul));
      default:
        return Math.max(l, 1);
    }
  };
  const starts = [];
  for (let s = 0; s < 64; s++) if (evAt(s)) starts.push(s);
  starts.forEach((s, i) => {
    const e = evAt(s);
    let len = playedLen(e, s);
    if (e.t === 'cm' || e.t === 'gpad') {
      const nx = i + 1 < starts.length ? starts[i + 1] : 64;
      len = Math.min(len, Math.max(e.t === 'gpad' ? 16 : 0, nx - s));
    }
    for (let k = 1; k < len && s + k < 64; k++) if (!o[s + k]) o[s + k] = 2;
  });
  return o;
}

/* one bar of the top pattern: cycle step -> {n, len (steps), dt (step fraction), ak}.
   leadPat/ansPat are the AS-PLAYED patterns AS SHAPED FOR THIS BAR (shapePatPass varies
   by bar — phrase8, ebPat, the phrase-end owner — so the plan is built per bar, from the
   bar's own shaping, never one bar's shaping stretched over four). vox is null (the
   page's and the dealer's question — does this hook have air at all?) or the bar's vocal
   picture {singing[16] (bar steps), hookBar, openBar}. nBase/anchorIn carry the arp's
   sequence and the lead's register in from the cycle's earlier bars. */
function arpTopPlanBar(leadPat, ansPat, cfg, vox, barIdx, nBase, anchorIn, echoIn) {
  const out = new Map();
  const done = { map: out, nNext: nBase, anchorOut: anchorIn, echoOut: 0 };
  if (!leadPat || !leadPat.length) return done;
  const T = talkSpace(),
    leadOcc = talkOccCalc(leadPat, T),
    ansOcc = arpTopAnsOcc(ansPat, typeof patFor === 'function' ? patFor('bass', 'A') : null),
    notes = dealNotes('lead', leadPat, null),
    b0 = barIdx * 16;
  /* the register anchor per step: the lead's line around it — the higher of the last
     start's pitch and the next start's (the arp sits above the line, not above one
     neighbour the hook pass may have moved) */
  const pitchAt = s => {
    const ns = notes[s];
    return ns && ns.length ? ns[0] : null;
  };
  let lastP = anchorIn,
    anchorOut = anchorIn;
  const anchor = new Array(64).fill(null);
  for (let s = 0; s < 64; s++) {
    const p = pitchAt(s);
    if (p != null) {
      lastP = p;
      if (s < b0 + 16) anchorOut = p;
    }
    anchor[s] = lastP;
  }
  let nextP = null;
  const anchorNext = new Array(64).fill(null);
  for (let s = 63; s >= 0; s--) {
    const p = pitchAt(s);
    if (p != null) nextP = p;
    anchorNext[s] = nextP;
  }
  const anchorAt = s => {
    const a = anchor[s],
      b = anchorNext[s];
    return a == null ? b : b == null ? a : Math.max(a, b);
  };
  if (anchorAt(b0) == null && anchorAt(b0 + 15) == null) return done; /* a silent hook has no line to sit on */
  const cap = (typeof BUSY_AT !== 'undefined' && BUSY_AT.lead) || 9;
  let leadStarts = 0,
    arpStarts = 0;
  for (let s = b0; s < b0 + 16; s++) if (leadOcc[s] === 1) leadStarts++;
  /* can the hook pass judge the arp's notes on this layer? (else the fallback caps) */
  let judge = false;
  try {
    judge = mayAlterPat('lead') && !['off', 'home'].includes(followMode('lead'));
  } catch (e) {
    quiet(e);
  }
  const ciOf = s => {
    const sl = S.slots && S.slots.length ? S.slots : [0];
    return sl[Math.floor(s / 16) % sl.length] ?? 0;
  };
  /* GATE, the arp hook's own length factors (50-sequencer.js: as made .7, short .35,
     long .97, accents .85 on the beat / .5 off it) */
  const gateF = ak => (cfg.gate === 'short' ? 0.35 : cfg.gate === 'long' ? 0.97 : cfg.gate === 'accents' ? (ak ? 0.85 : 0.5) : 0.7);
  /* THE SYNERGY ECHO (50c-synergy.js synAnswer): the answer part's play-time echo into a
     hook gap of 6+ steps — not in any pattern, but it IS the answer sounding its response,
     so the floor covers the window it can land in: the first qualifying gap of the bar
     (it fires at most once a bar), unless the written answer covers the gap, a talk
     spacing or a seat card already owns the answering, or the vocal holds the step. */
  let echoWin = null;
  if (ansPat && ansPat.length && !talkSpace() && !(typeof ansSeatNow === 'function' && ansSeatNow())) {
    for (let f = b0 + 1; f <= b0 + 9 && !echoWin; f++) {
      if (!leadOcc[f - 1] || leadOcc[f]) continue;
      let gap = 0;
      while (f + gap < b0 + 16 && !leadOcc[f + gap]) gap++;
      if (gap < 6) continue;
      let covered = false;
      for (let k = 0; k < gap; k++)
        if (ansOcc[f + k] === 1) {
          covered = true;
          break;
        }
      if (covered) continue;
      if (vox && vox.singing[f - b0]) continue;
      /* the window runs to the gap's end PLUS the last stab's ring (~3 steps): the
         echo's notes land inside the gap but ring past it — and past the bar end.
         The tail is carried into the next bar's plan as echoOut/echoIn; capping the
         window at the bar line left the next bar's first steps unfloored (measured:
         arp starts at cycle steps 16/144/208, each inside the previous bar's echo) */
      echoWin = [f + 1, f + gap + 3];
    }
  }
  if (echoWin) done.echoOut = echoWin[1];
  let n = nBase;
  for (const [s, rlen, dt, ak] of arpSteps(cfg.rhy)) {
    if (s < b0 || s >= b0 + 16) continue;
    if (echoIn && s < echoIn) continue; /* last bar's echo is still ringing */
    if (leadOcc[s] || ansOcc[s]) continue; /* the floor: lead and answer own their steps */
    if (echoWin && s >= echoWin[0] && s < echoWin[1]) continue; /* the answer's echo owns its window */
    if (vox && vox.singing[s - b0]) continue; /* the vocal owns its steps */
    if (vox && vox.hookBar && vox.openBar) continue; /* the vocal's open bars in hook sections */
    if (leadStarts + arpStarts >= cap) continue; /* the BUSY cap */
    let len = Math.max(1, Math.round(rlen * gateF(ak)));
    const cutAt = occ => {
      for (let k = 1; k <= len && s + k < 64; k++)
        if (occ[s + k] === 1) {
          len = k;
          return;
        }
    };
    cutAt(leadOcc); /* a starting lead note cuts a ringing arp note */
    cutAt(ansOcc); /* the answer's entrance cuts it too */
    if (echoWin)
      for (let k = 1; k <= len && s + k < 64; k++)
        if (s + k === echoWin[0]) {
          len = k;
          break;
        }
    if (vox)
      for (let k = 1; k <= len && s + k < 64; k++)
        if (vox.singing[s + k - b0]) {
          len = k;
          break;
        }
    if (!judge) {
      /* the fallback: no unjudged ringing across a chord change */
      const ci = ciOf(s);
      for (let k = 1; k <= len && s + k < 64; k++)
        if (ciOf(s + k) !== ci) {
          len = k;
          break;
        }
    }
    if (len < 1) continue;
    out.set(s, { n: n++, len, dt: dt || 0, ak: !!ak, anchor: anchorAt(s) });
    arpStarts++;
  }
  done.nNext = n;
  done.anchorOut = anchorOut;
  return done;
}

/* how many arp starts the LIVE layer's hook would get with these values — the one gap
   check the page and the dealer share. Vocal-free, and built from patFor's patterns (the
   overview's shaping, the same approximation the ghost lists live with): the question is
   whether the hook itself has air. Cached on the pattern pair + values + focus. */
let ARPTOP_AIR = null;
function arpTopAirCount(cfg) {
  try {
    const lp = patFor('lead', 'A'),
      ap = patFor('hstr', 'A');
    const sig = JSON.stringify([cfg.ord, cfg.rhy, cfg.rng, cfg.phr, cfg.gate, cfg.tones]) + '|' + (typeof pbCtx === 'function' ? pbCtx() : 'A');
    if (ARPTOP_AIR && ARPTOP_AIR.lp === lp && ARPTOP_AIR.ap === ap && ARPTOP_AIR.sig === sig) return ARPTOP_AIR.n;
    let n = 0,
      nBase = 0,
      anchor = null,
      echo = 0;
    for (let k = 0; k < 4; k++) {
      const bar = arpTopPlanBar(lp, ap, cfg, null, k, nBase, anchor, echo);
      n += bar.map.size;
      nBase = bar.nNext;
      anchor = bar.anchorOut;
      echo = bar.echoOut;
    }
    ARPTOP_AIR = { lp, ap, sig, n };
    return n;
  } catch (e) {
    quiet(e);
    return 0;
  }
}

/* one arp note, through the hook's own funnel: the vocal floor and the hook pass judge
   it exactly as they judge a written note, but it leaves no trace in the hook's own
   state (its phrase tracking, its line, its recent-notes memory) */
function arpTopEmit(t, m, lenSec, ak) {
  const keepF = { ...VOXF },
    keepLine = HPASSLINE;
  try {
    leadNote(t, m, lenSec, 0, { kind: hookTone(), nodbl: 1, ghost: 1, top: 1, vel: ARPTOP_VEL * (ak ? 1.15 : 1) });
  } finally {
    Object.assign(VOXF, keepF);
    HPASSLINE = keepLine;
  }
}

let ARPTOP_CYCLE = null; /* {key, bars: {barIdx: {map, lp, ap}}, nBase: [], anchorIn: []} */
function arpTopStep(x) {
  if (!arpTopLive()) return;
  if (typeof togOn === 'function' && togOn(x)) return; /* TOGETHER hooks walk with the bass; no pattern to sit on */
  if (x.s !== ((S.vstep || 0) % 64)) return; /* the BREAK tease borrows other steps (breakHook) — they are not this cycle's */
  const spec = arpTopSpec(),
    cfg = arpTopCfgOf(spec),
    leadPat = x.pat('lead'),
    /* a user-muted answer sounds nothing, so it floors nothing; block-level answer
       variation stays in the pattern (the talk machinery's own floor) */
    ansPat = S.players.hstr && S.players.hstr.mute ? [] : x.pat('hstr'),
    barIdx = Math.floor(x.s / 16),
    cycBar = x.bar - barIdx,
    key = cycBar + '|' + (S.mode || '') + '|' + JSON.stringify(spec.v || []);
  if (!ARPTOP_CYCLE || ARPTOP_CYCLE.key !== key) ARPTOP_CYCLE = { key, bars: {}, nBase: [0, 0, 0, 0, 0], anchorIn: [null, null, null, null, null], echoIn: [0, 0, 0, 0, 0] };
  const C = ARPTOP_CYCLE;
  let slot = C.bars[barIdx];
  if (!slot || (x.bs === 0 && (slot.lp !== leadPat || slot.ap !== ansPat))) {
    /* (re)build this bar's plan from the bar's own shaping; the sequence count and the
       register carry come from the cycle's earlier bars as first built */
    let vox = null;
    if (S.vox && S.vox.some(q => q && q.buf)) {
      const t0 = x.t - x.s * x.d,
        singing = new Array(16).fill(false);
      for (let k = 0; k < 16; k++) singing[k] = !!voxSinging(t0 + (barIdx * 16 + k) * x.d);
      let hookBar = false,
        openBar = false;
      if (S.mode === 'track' && S.plan && S.plan.length) {
        /* the build runs on a step of this very bar, so the current plan bar is its bar */
        const pb = S.plan[((S.pbar % S.plan.length) + S.plan.length) % S.plan.length];
        hookBar = !!(pb && pb.hook);
        openBar = !singing.some(Boolean);
      }
      vox = { singing, hookBar, openBar };
    }
    const built = arpTopPlanBar(leadPat, ansPat, cfg, vox, barIdx, C.nBase[barIdx], C.anchorIn[barIdx], C.echoIn[barIdx]);
    C.nBase[barIdx + 1] = built.nNext;
    C.anchorIn[barIdx + 1] = built.anchorOut;
    C.echoIn[barIdx + 1] = built.echoOut;
    slot = C.bars[barIdx] = { map: built.map, lp: leadPat, ap: ansPat };
  }
  if (showOwns('hstr', x)) return; /* SHOWTIME (50r-showtime.js): the strings run here, the arp has no air */
  const ent = slot.map.get(x.s);
  if (!ent) return;
  /* the register anchor at the note's own moment: the last lead note AS PLAYED
     (M.lastLead — the pass's own output; the arp's op.top keeps its own notes out of
     it). The plan's anchor (dealNotes' model of the line) is only the fallback for
     before the first lead note of the song has sounded. */
  const anchor = typeof M !== 'undefined' && isFinite(M.lastLead) ? M.lastLead : ent.anchor;
  const m = arpTopPitch(cfg, x.ci, x.s, ent.n, anchor);
  if (m == null) return;
  const t = x.t + (x.f('lead') || 0) + x.sw + ent.dt * x.d;
  if (S.vox && S.vox.some(q => q && q.buf) && voxSinging(t)) return; /* the floor, at the note's own time */
  arpTopEmit(t, m, ent.len * x.d, ent.ak);
}

/* ---------- the dealer ----------
   May deal ARP ON TOP on for a layer only in the italo/cosmic/house worlds (the design's
   fence: worldId italo/cosmic/french — paris is the french world — plus the two house
   packs whose worldId reads otherwise, jack and modern), only on a melodic hook, and
   only where that hook actually has air (the page's own gap check) — never a silent
   no-op. The six values come from the world's own arp recipe, the way the written
   arps are dealt (arpWorld + arpPick, seeded per groove), with ORDER kept to the
   named ARP_ORD entries the controls can show. */
const arpTopWorldOk = () => {
  try {
    const w = worldId();
    return w === 'italo' || w === 'cosmic' || w === 'french' || S.pack === 'jack' || S.pack === 'modern';
  } catch (e) {
    quiet(e);
    return false;
  }
};
function arpTopDealValues() {
  const W = arpWorld() || {},
    named = (W.ord || []).filter(([nm]) => ARP_ORD.includes(nm)),
    ord = named.length ? arpPick(named) : 'up & down',
    rhy = W.rhy && W.rhy.length ? arpPick(W.rhy) : '8';
  return [
    Math.max(0, ARP_ORD.indexOf(ord)),
    Math.max(0, ARP_RHY.indexOf(rhy)),
    Math.max(0, Math.min(4, W.rng || 0)),
    0, /* PHRASE and GATE keep the arp's own defaults (loop / as made) */
    0,
    Math.max(0, Math.min(4, W.tones != null ? W.tones : 2))
  ];
}
/* deal it on for the LIVE layer (the A seams call it directly; the B seam calls it
   inside the vlWithB exchange, where the live layer is B). Returns true when dealt. */
function arpTopAutoDeal() {
  try {
    if (!arpTopWorldOk()) return false;
    if (hookKind() === 'arp' || S.hookTop) return false;
    const P = S.players.lead;
    if (!P || !P.spec || !(P.pat || []).length) return false;
    if (P.spec.arpTop && P.spec.arpTop.on) return true; /* already on (a re-deal keeps the player's values) */
    const v = arpTopDealValues();
    if (arpTopAirCount(arpTopCfgOf({ v })) <= 0) return false; /* no air: never a silent no-op */
    P.spec = { ...P.spec, arpTop: { on: 1, v } };
    saveSoon();
    return true;
  } catch (e) {
    quiet(e);
    return false;
  }
}
