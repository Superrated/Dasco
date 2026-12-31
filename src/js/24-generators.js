/* THE GENERATORS: GEN.<part>(seed, density, rng) writes a part's pattern from its card; also parseBass, the arp,
   pitch helpers and shaping. */
/* BATCH 4 (Package D Batch 3, chords sound shape): KEYS GATE — every dealt keys stab
   gate used to be 1 step (0.25 beats); the corpus has a real 0.5–1 beat band (18.6% of
   groups) Dasco lacked. RING — RING-family chank cards' ringing strokes were cut at the
   patch's short ring (~0.4 beats on the plan ruler); the records sustain ~5% of chank
   groups past a beat. */
/* v1.778 CORPUS FIX: chank density is world-shaped on the records (paris 12/bar, cosmic 1,
   munich 3, sunset 4) but the library dealt 11-20 everywhere. A dealt pattern over its
   pack's target loses muted/dead strokes first, then plain single notes — ringing strokes
   and beat strokes are the last to go, so the chank worlds keep their level (Wim's rule:
   the chank is the signature) and the sparse worlds keep their rings. Targets are tempered
   from the corpus medians, not equal to them: data is a guardrail, not a cage. */
const GTR_PACK_T = {
    paris: 12,
    modern: 8,
    philly: 8.5,
    munich: 4,
    italo: 8.5,
    cosmic: 3,
    garage: 12,
    jack: 8,
    rink: 7.5,
    sunset: 5,
    plateau: 12,
    lateroom: 12,
    blackout: 12,
    afterhours: 12,
    firstlight: 12
  },
  GTR_WORLD_T = { live: 8.5, boogie: 8, italo: 6, cosmic: 3, french: 12, ny: 10 };
function gtrTarget() {
  if (typeof S !== 'undefined' && S.pack && GTR_PACK_T[S.pack]) return GTR_PACK_T[S.pack];
  const w = typeof worldId === 'function' ? worldId() : null;
  return w ? GTR_WORLD_T[w] || null : null;
}
function gtrThin(p) {
  const T = gtrTarget();
  if (!T) return p;
  const bars = p.length / 16;
  let hits = 0;
  p.forEach(e => {
    if (e) hits++;
  });
  if (hits / bars <= T) return p;
  const rank = e => (e.k === 'm' || e.k === 'd' ? 0 : e.k === 'n' ? 1 : 2) /* R/r ring: last */,
    srank = s => (s % 4 === 0 ? 3 : s % 4 === 2 ? 2 : s % 2 === 0 ? 1 : 0) /* beats keep longest */,
    cand = [];
  p.forEach((e, s) => {
    if (e) cand.push(s);
  });
  cand.sort((a, b) => rank(p[a]) - rank(p[b]) || srank(a) - srank(b) || b - a);
  let ix = 0;
  while (hits / bars > T && ix < cand.length) {
    const s = cand[ix++];
    if (rank(p[s]) === 2 && s % 4 === 0) continue; /* a ringing beat stroke always stays */
    p[s] = null;
    hits--;
  }
  return p;
}
const GEN = {
  drums(seed, d, r) {
    const sp = spec('drums'),
      ways = !!(sp && sp.vary && !sp.ownT && !DRUMWAYS_OFF) /* DRUM WAYS (24a-drum-ways.js): a dealt card plays its beat one of the ways of the records */,
      T0 = sp && sp.ownT ? sp.ownT : sp && sp.tpl != null ? DRUM_ALL[sp.tpl] : pick(r, DRUM_T[S.era]),
      T = ways ? drumWays(T0, r) : T0,
      own = !!(sp && sp.ownT),
      a = accents(seed),
      p = [],
      N4 = Object.values(T).some(q => typeof q === 'string' && q.length > 32) ? 64 : 32;
    /* v1.211 OPEN HATS: the rule below keeps open hats only on the and of 2 and 4, so beats that wrote theirs on the and of 1 and 3 (BALEARIC, ORBIT, DEEP)
       lost every one, and 7 beats had none at all (the groove score's hats fell from 0.85 to 0.72). Now those move a beat later, and a beat without
       open hats gets a light one on the and of 2 and 4, like the 26 reference songs */
    const ohLen = T.oh ? T.oh.length : 16,
      ohAt = s => (T.oh ? vel(T.oh, s) : 0),
      ohLate =
        !own &&
        T.oh &&
        [...Array(ohLen).keys()].some(s => s % 8 === 2 && ohAt(s)) &&
        ![...Array(ohLen).keys()].some(s => s % 8 === 6 && ohAt(s)),
      ohNone = !own && !T.oh;
    for (let s = 0; s < N4 && ways; s++) {
      const e = drumWayStep(T, s, d, seed);
      if (sp.gh !== false && !e.k && !e.sn && !e.gh && s % 32 === 31 && d >= 0.5) e.gh = 0.3; /* one ghost into the next loop, as before */
      for (const k in e) if (!e[k]) delete e[k];
      p.push(e);
    }
    for (let s = 0; s < N4 && !ways; s++) {
      const e = { k: vel(T.k, s) };
      if (T.sn) e.sn = vel(T.sn, s);
      if (T.cp) e.cp = vel(T.cp, s);
      if (d > 0.15 && T.oh) e.oh = ohLate ? (s % 8 === 6 ? ohAt(s - 4) : 0) : vel(T.oh, s);
      else if (d > 0.3 && ohNone && s % 8 === 6) e.oh = 0.65;
      if (d > 0.25) {
        if (T.ph) e.ph = vel(T.ph, s);
        if (T.ho) e.ho = vel(T.ho, s);
        if (T.rd) e.rd = vel(T.rd, s);
      }
      if (d > 0.2) {
        if (T.rs) e.rs = vel(T.rs, s);
        if (T.lz) e.lz = vel(T.lz, s);
      }
      if (T.ch && d > 0.3) {
        const v = vel(T.ch, s);
        /* v1.216 the hats sat too far back (Wim's review): written ones a fifth louder, never under 0.5 */
        if (v && (d > 0.62 || s % 2 === 0)) e.ch = Math.min(1, Math.max(0.5, v * 1.2));
      }
      /* v1.1 26 reference songs: about 3.5 closed hats and 2.7 open hats a bar (ours had 2 and 4.3). Open hats only on the and of 2 and 4 (all four offbeats only when busy), the others and the empty 8ths become closed hats */
      if (!own && e.oh && s % 8 === 2 && d < 0.75) {
        e.ch = Math.max(e.ch || 0, 0.62);
        delete e.oh;
      }
      if (!own && d > 0.3 && s % 2 === 0 && !e.oh && !e.ch) e.ch = s % 4 === 0 ? 0.6 : 0.5;
      if (d > 0.6 && T.gh && s % 16 >= 8) e.gh = vel(T.gh, s);
      /* v1.1 template ghosts only in the second half of the bar, and only when busy */ if (d > 0.3 && T.rim)
        e.rim = vel(T.rim, s);
      /* v1.1 snare/clap ran at 6.4 hits a bar against 3.9 in real songs: the seed rim shots are now at most one a bar, and no extra open hat at the end of the loop */ if (
        !own &&
        d > 0.4 &&
        seed[s % 32] &&
        s % 16 === 10 &&
        !e.k &&
        !e.sn &&
        !e.cp
      )
        e.rim = a[s % 32] ? 0.7 : 0.5;
      if (sp) {
        if (sp.oh === false) delete e.oh;
        if (sp.cs === 'clap') {
          if (e.sn && !e.cp) e.cp = e.sn;
          delete e.sn;
        } else if (sp.cs === 'snare') {
          if (e.cp && !e.sn) e.sn = e.cp;
          delete e.cp;
        }
        if (sp.gh === false) delete e.gh;
        else if (sp.gh && !e.k && !e.sn && s % 32 === 31)
          e.gh = 0.3; /* v1.1: one ghost into the next loop, not two a bar */
      }
      for (const k in e) if (!e[k]) delete e[k];
      p.push(e);
    }
    return p;
  },
  perc(seed, d, r) {
    const a = accents(seed),
      p = [],
      sq = spec('perc'),
      al = sq && sq.main && !sq.ownT ? new Set([...PERC_G[sq.main], ...(sq.help ? PERC_G[sq.help] : [])]) : null,
      PT =
        spec('perc') && spec('perc').ownT
          ? { ...spec('perc').ownT, rest: 1 }
          : PERC_VAR[(spec('perc') && spec('perc').pv) || 0] || PERC_T,
      N4 = Object.values(PT).some(q => typeof q === 'string' && q.length > 32) ? 64 : 32;
    for (let s = 0; s < N4; s++) {
      const e = {};
      if (d > 0.2) e.sh = vel(PT.sh, s);
      if (d > 0.15 && (vel(PT.hi, s) || (!PT.rest && seed[s % 32] && s % 2 === 1 && !a[s % 32])))
        e.hi = vel(PT.hi, s) || 0.65;
      if (d > 0.15 && vel(PT.lo, s)) e.lo = vel(PT.lo, s);
      if (PT.cb) {
        if (d > 0.3 && !(spec('perc') && spec('perc').cb === false)) e.cb = vel(PT.cb, s);
      } else if (d > 0.35 && a[s] && s % 4 !== 0 && !(spec('perc') && spec('perc').cb === false))
        e.cb = s % 8 === 6 ? 0.9 : 0.7;
      if (d > 0.6 || (PT.tbAll && d > 0.25)) e.tb = vel(PT.tb, s);
      for (const k in e) if (!e[k] || (al && !al.has(k))) delete e[k];
      /* v1.483 BUSY under every card's own setting (0.3) thins the pattern too, so the low end of the dial is heard on every card:
         first the 16ths between the 8ths go, then the 8ths between the beats */
      if (d < 0.3) {
        const h = ((Math.imul(s + 7, 2654435761) >>> 0) % 1000) / 1000;
        if ((s % 2 === 1 && h < (0.3 - d) / 0.18) || (s % 4 === 2 && h < (0.18 - d) / 0.18))
          for (const k in e) delete e[k];
      }
      p.push(e);
    }
    /* v1.778 CORPUS FIX: the v1.764 corpus weights only choose WHICH variant deals — every
       variant in the pool is a full layer, so the renders still ran 12-18 perc notes/bar in
       worlds whose records carry 0.7-10 (cosmic 0.73!). A dealt variant is now thinned to
       its world's record density (PERC_WORLD, the card's own dens dial still scales it):
       beat hits keep, offbeat 8ths next, inner 16ths go first, the loudest of a class
       survives. Deterministic, and a pattern you wrote yourself (ownT) is never thinned. */
    if (!(sq && sq.ownT) && typeof PERC_WORLD !== 'undefined') {
      const w = typeof worldId === 'function' ? worldId() : null,
        T = w ? PERC_WORLD[w] : null;
      if (T) {
        const bars = N4 / 16,
          scale = d <= 0.4 ? 0.75 : d >= 0.7 ? 1.25 : 1,
          target = Math.round(T.dens * bars * scale),
          hits = [];
        p.forEach((e, s) => {
          for (const k in e) if (e[k]) hits.push([s, k, e[k]]);
        });
        if (hits.length > target) {
          const cls = s => (s % 4 === 0 ? 0 : s % 4 === 2 ? 1 : s % 2 === 0 ? 2 : 3);
          hits.sort((a, b) => cls(a[0]) - cls(b[0]) || b[2] - a[2] || a[0] - b[0]);
          const keep = new Set(hits.slice(0, target).map(([s, k]) => s + ':' + k));
          p.forEach((e, s) => {
            for (const k in e) if (e[k] && !keep.has(s + ':' + k)) delete e[k];
          });
        }
      }
    }
    return p;
  },
  bass(seed, d, r) {
    const st = bassStyle(),
      lib = BASS_LIB[st] || BASS_LIB.chic,
      sp = spec('bass');
    if (sp && sp.own && sp.ownEmpty) return new Array(64).fill(null); /* your own line with every bar cleared: silence (56-mine.js mineSpec) */
    const line =
      sp && sp.own ? sp.own : sp && sp.line != null ? lib[sp.line % lib.length] : lib[bassLinePick(st, r)];
    /* v1.754 bass batch: italo and bounce lines deal at 10.5-16 notes a bar against record worlds of about 8.7 (italo)
       and 6 (garage); a style ceiling in parseBass thins the plainest inner 16ths back toward the record density.
       A line you wrote yourself (sp.own) is never thinned. */
    const ceil = !(sp && sp.own) && (st === 'italo' || st === 'bounce') ? (d > 0.75 ? 11 : 9) : 0;
    /* v0.216: sp.own = a line you wrote */ const p = parseBass(line, d, ceil);
    if (sp && sp.own && sp.ownAuto) p.forEach(e => e && !e.anch && (e.auto = 1)); /* v1.846 AUTO ⚓ */
    /* v1.778 CORPUS FIX: the held-note tail. The records hold 1-33% of bass notes for a beat
       or more; the app's median length matched but the tail was ~0% — the written lens are
       short and nothing ever rang into a gap. A dealt line's root/fifth tones now ring into
       a following gap of a beat or more (never past the bar line, never an approach, ghost
       or a line you wrote yourself). */
    if (!(sp && sp.own))
      for (let s = 0; s < p.length; s++) {
        const e = p[s];
        if (!e || e.ap != null || e.ghost || !['0', 'o', 'l', '5'].includes(e.tone)) continue;
        let gap = 0;
        while (s + gap + 1 < p.length && !p[s + gap + 1]) gap++;
        const room = Math.min(gap + 1, 16 - (s % 16), 6);
        if (room >= 4 && (e.len || 1) < room) e.len = room;
      }
    /* ITALO AIR (2026-12-18, Wim: "fix ITALO air"): ITALO's 8th-note pump lines played every 8th as a 16th, so the bass
       was silent on half the bar (bs_rest ~50% in those lines, records 25%; tools/lab/board.sh). In ITALO a dealt pulse
       note (a 16th followed by the next note one 8th later) holds for a dotted 16th: the same notes, a fuller pump.
       A repeated note stays clipped (Wim's ear, v1.939). */
    if (!(sp && sp.own) && typeof worldId === 'function' && worldId() === 'italo')
      for (let s = 0; s < p.length; s++) {
        const e = p[s],
          nx = p[(s + 2) % p.length];
        if (!e || e.ghost || (e.len || 1) > 1 || p[(s + 1) % p.length] || !nx) continue;
        if (nx.tone === e.tone && !nx.dn === !e.dn && nx.ap == null) continue; /* a repeat stays clipped */
        e.len = BASS_AIR_LEN;
      }
    if (!(sp && sp.own) && !BASSHOLD_OFF) bassHold(p, st);
    return p;
  },
  chank(seed, d, r) {
    /* v1.462 made from the bassline (see dealPass) */
    {
      const fb = spec('chank') && spec('chank').fromBass;
      if (fb) return gtrFromBass(fb);
    }
    {
      const sl = spec('chank');
      if (sl && sl.line != null && !sl.own) {
        const Ln = GTR_LINES[sl.line % GTR_LINES.length],
          q = Array(64).fill(null);
        for (let bar = 0; bar < 4; bar++) {
          const B = bar === 3 ? Ln.a : Ln.b;
          B.forEach(([s, c], i) => {
            if (d < 0.3 && s % 4) return;
            const nx = i + 1 < B.length ? B[i + 1][0] : 16;
            q[bar * 16 + s] = {
              k: 'n',
              ln: c,
              len: Math.max(1, Math.min(4, nx - s)),
              up: s % 2,
              v: s % 4 === 0 ? 0.95 : s % 2 ? 0.7 : 0.82
            };
          });
        }
        return gtrThin(q); /* v1.778 corpus fix: single-note lines thin to the world too */
      }
    }
    const sp = spec('chank'),
      g = sp && sp.own ? sp.own : sp && sp.g != null ? GTR_LIB[sp.g % GTR_LIB.length] : pick(r, GTR_LIB.filter((_, i) => gtrReach(i))) /* ON THE BEAT: the old flag draws as before; stage G's candidates only when dealt */,
      N = Math.max(32, g.length),
      p = Array(N).fill(null);
    for (let s = 0; s < N; s++) {
      const k = g[s % g.length];
      if (k === '.') continue;
      if (d < 0.3 && k !== 'R' && k !== 'r') continue;
      if (d < 0.6 && k === 'd' && s % 2) continue;
      p[s] = {
        k,
        up: s % 2,
        v:
          k === 'R'
            ? 0.92
            : k === 'r'
              ? 0.86
              : k === 'n'
                ? s % 2
                  ? 0.75
                  : 0.9
                : k === 'm'
                  ? s % 2
                    ? 0.6
                    : 0.74
                  : s % 2
                    ? 0.44
                    : 0.56
      };
      /* v1.0 FUNK PASS: scratches and mutes sit further under the chords, so the accents pop */ /* v1.0: strokes you wrote keep their VEL */ if (
        sp &&
        sp.own &&
        sp.ownVel
      ) {
        const q = sp.ownVel.find(x => x[0] === s % g.length);
        if (q) p[s].v *= VEL_GAIN[q[1]] / 0.9;
      }
      /* v1.0: a single picked note you wrote (which chord note) */ if (sp && sp.own && sp.ownLn && k === 'n') {
        const q = sp.ownLn.find(x => x[0] === s % g.length);
        if (q) {
          p[s].ln = q[1];
          p[s].len = 2;
        }
      }
    }
    /* v1.0 ACCENTS (funk pass): the backbeat (2 and 4) is hit harder; a chord on an off 16th with air after it is a push and gets leaned on;
     the chop right after a chord is softer (the hand relaxes); a chord on the one sits back a little. Strokes with their own VEL are left alone */
    if (!(sp && sp.own && sp.ownVel))
      for (let s = 0; s < N; s++) {
        const e = p[s];
        if (!e) continue;
        const nx = p[(s + 1) % N],
          pv = p[(s + N - 1) % N],
          ring = e.k === 'R' || e.k === 'r';
        let a = 1;
        if (s % 8 === 4) a *= 1.12;
        if (ring && s % 4 && !nx) a *= 1.1;
        if (!ring && pv && (pv.k === 'R' || pv.k === 'r')) a *= 0.82;
        if (ring && s % 16 === 0) a *= 0.94;
        e.v = Math.min(1.1, e.v * a);
      }
    /* v1.778 corpus fix: thin the dealt chank to its world's density (never your own pattern) */
    if (!(sp && sp.own)) gtrThin(p);
    /* BATCH 4 (3c) RING THAT RINGS: on the RING-family cards (GTR_NAMES with RING in the name:
       CHOP & RING, RING BOUNCE, OFFBEAT RING, RING & RUSH) a ringing stroke with air after it
       is marked to sustain into that air — e.ring steps, at least a beat when the gap allows,
       capped at 2 beats — instead of being cut at ~0.4 beats. Strokes with no air stay chops:
       ring stays the exception (~1 group in 20 on the records), never a texture. Dealt library
       cards only: your own patterns and the single-note lines keep their written lengths. */
    if (!(sp && sp.own) && sp && sp.g != null && (GTR_NAMES[sp.g % GTR_LIB.length] || '').includes('RING'))
      for (let s = 0; s < N; s++) {
        const e = p[s];
        if (!e || (e.k !== 'R' && e.k !== 'r')) continue;
        let gap = 1;
        while (s + gap < N && !p[s + gap]) gap++;
        if (s + gap >= N) gap = N - s;
        if (gap >= 2) e.ring = Math.min(gap, 8); /* fills its own air: 2–3 steps = the 0.5–1 beat band, 4+ = a beat or more */
      }
    return p;
  },
  keys(seed, d, r) {
    const kk = keysKind(),
      p = Array(32).fill(null);
    if (SUSTAIN.has(kk)) {
      p[0] = { len: 15, fall: kk === 'strings' && r() < 0.4 ? 1 : 0 };
      p[16] = { len: 15, fall: kk === 'strings' && r() < 0.6 ? 1 : 0 };
      return p;
    }
    const lib = KEYS_LIB[kk] || KEYS_LIB.piano,
      sp = spec('keys'),
      L = sp && sp.own ? sp.own : sp && sp.l != null ? keysRhy(kk, sp.l) : pick(r, lib);
    if (L.length > 32) ((p.length = 64), p.fill(null));
    for (let s = 0; s < p.length; s++) {
      const v = vel(L, s);
      if (!v) continue;
      if (d < 0.35 && s % 8 !== 2 && s % 8 !== 6) continue;
      p[s] = { len: kk === 'piano' && r() < 0.25 ? 2 : 1, stab: 1, v };
      /* v1.0: chords you wrote keep their lengths (LONG holds the chord) */ if (sp && sp.own) {
        const q = sp.ownLen && sp.ownLen.find(x => x[0] === s % L.length);
        p[s].len = q ? q[1] : 1;
        if (p[s].len > 2) p[s].stab = 0;
      }
    }
    /* BATCH 4 (3a) KEYS GATE VARIATION: every dealt stab used to gate at exactly 1 step
       (0.25 beats); the records keep that short centre (39.1% of groups under 0.25 beats)
       but also hold a real 0.5–1 beat band (18.6%) Dasco almost never played (2.2%).
       A stab with air after it now sometimes rings into the air: a deterministic quarter
       of the roomy stabs (hash of the player's seed + step, so a groove's gates are stable
       across regens) get 2–3 steps, capped by the gap to the next hit. The stab centre
       stays: most stabs still gate at 1 step, and nothing is lengthened past its gap.
       Dealt library rhythms only — your own written lengths (own/ownLen, incl. the HELD
       cards) are never re-gated. */
    if (!(sp && sp.own)) {
      const N2 = p.length,
        rs = S.players.keys.rs || 1;
      for (let s = 0; s < N2; s++) {
        const e = p[s];
        if (!e || !e.stab) continue;
        let gap = 1;
        while (s + gap < N2 && !p[s + gap]) gap++;
        if (s + gap >= N2) gap = N2 - s;
        if (gap < 3) continue;
        let hsh = (rs ^ Math.imul(s + 1, 0x9E3779B1)) >>> 0; hsh = Math.imul(hsh ^ (hsh >>> 16), 0x85EBCA6B) >>> 0; hsh ^= hsh >>> 13;
        const u = ((hsh >>> 0) % 1000) / 1000;
        if (u < 0.24) e.len = Math.max(e.len || 1, Math.min(u < 0.12 ? 3 : 2, gap));
      }
    }
    if (!(sp && sp.own)) keysOneNotes(p);
    return p;
  },
  lead(seed, d, r) {
    /* v1.762+ CONFLICTS 15: a shadow hook materialises from the bass pattern (shadowMat,
       47-groove.js), so SHAPE shapes it like every other hook. */
    const spS = spec('lead');
    if (spS) {
      const HS = hookOf(spS);
      if (HS && HS.shadow) return shadowMat();
    }
    const k = hookKind(),
      p = Array(32).fill(null);
    /* ARP: RATE sets 8ths, 16ths or triplets (three notes per beat, placed between the 16ths); SHAPE and RANGE are read as it plays */
    if (k === 'arp') {
      /* v1.429 four bars, so a PHRASE can answer and turn around; the ARP DESIGNER's mask (16 characters, . = rest) still says which steps play */
      const R = arpRate(d),
        am = spec('lead') && spec('lead').mask,
        open = s => !am || am[s % 16] !== '.';
      const q = Array(64).fill(null);
      let n = 0;
      arpSteps(R).forEach(([s, len, dt, acc]) => {
        if (s % 32 === 0 && !dt) n = 0; /* the order starts again every 2 bars, as it always did */
        if (!open(s)) return;
        q[s] = { arp: n++, len, bar: s >> 4, st: s % 16 };
        if (dt) q[s].dt = dt;
        if (acc) q[s].ak = 1;
      });
      return q;
    }
    if (k === 'acid') {
      const set = [0, 3, 10, 5, 8, 12, 0, 15],
        a = accents(seed);
      let last = 0;
      for (let s = 0; s < 32; s++) {
        if (s % 16 === 0) continue;
        if (!(seed[s] || r() < 0.35 + d * 0.5)) continue;
        last = pick(r, set);
        p[s] = { ac: last + (a[s] && r() < 0.4 ? 12 : 0), len: 1, acc: a[s] ? 1 : 0, slide: r() < 0.25 ? 1 : 0 };
      }
      return p;
    }
    /* riff: a short disco motif on the seed's rhythm; bar 2 answers by changing the last note */
    const sp = spec('lead');
    /* GROWN: a hook grown from this bassline, kept as written events in the spec
       ([step, chord note, length, flags, scale-step offset]) so it saves, edits and
       replays like a card. restBar: a dealt variant with bar 2 or 4 left empty. */
    if (sp && sp.hookEv) {
      p.length = 64;
      p.fill(null);
      /* v1.778 corpus fix: rest BARS (plural) — the dealer stamps one to three empty bars
         per world (47-groove.js); the single restBar of the older deals still reads */
      /* CALL & ANSWER did nothing on a grown or generated hook until 2026-12-22; with it on, the air is its own rest bars */
      const airy = S.hookAns && !HOOKAIR_OLD,
        restSet = airy ? null : sp.restBars ? new Set(sp.restBars) : sp.restBar != null ? new Set([sp.restBar]) : null;
      (airy ? hookAnswer(sp.hookEv, { mode: 'chord' }) : sp.hookEv).forEach(([s, i, len, fl, sd, , bt, wc]) => {
        if (s < 0 || s >= 64 || (restSet && restSet.has(Math.floor(s / 16)))) return;
        const e = { c: i, len: len || 1 };
        if (sd) e.sd = sd;
        if (bt) e.bt = bt; /* v1.833 the keypad's R 2 3 4 5 6 7 key */
        if (wc != null) e.wc = wc; /* v1.848 */
        if (fl && fl.includes('a')) e.acc = 1;
        if (fl && fl.includes('k')) e.anch = 1;
        if (fl && fl.includes('v')) e.ride = 1; /* STAYS / RIDES: this note rides the chords */
        if (fl && fl.includes('s')) e.slide = 1;
        p[s] = e;
      });
      return p;
    }
    if (sp && sp.hook != null) {
      const H = hookOf(sp);
      if (H.ev.some(e => e[0] >= 32) || (H.bars && H.bars < 4)) {
        p.length = 64;
        p.fill(null);
      }
      hookAnswer(hookShape(H), H).forEach(([s, i, len, fl, sd, vl, bt, wc]) => {
        const e = H.mode === 'chord' ? { c: i, len } : { i: i + 3, len };
        if (sd) e.sd = sd;
        if (bt && H.mode === 'chord') e.bt = bt; /* v1.833 the keypad's R 2 3 4 5 6 7 key */
        if (wc != null && H.mode === 'chord') e.wc = wc; /* v1.848 the chord it was written over */
        if (vl != null) e.vl = vl;
        if (fl && fl.includes('h')) e.h = 1;
        if (H.r === 'PIANO') e.pi = 1;
        if (H.nf) e.nf = 1;
        if (H.osw) e.fix = 1;
        if (fl && fl.includes('r')) e.r = 1;
        if (fl && fl.includes('k')) e.anch = 1;
        if (fl && fl.includes('v') && H.mode === 'chord') e.ride = 1; /* STAYS / RIDES: this note rides the chords */
        if (H.auto && H.mode === 'chord' && !e.anch && !e.ride) e.auto = 1; /* v1.846 AUTO ⚓ = STAYS */
        if (fl && fl.includes('g')) e.g = 1;
        if (fl && fl.includes('s')) e.slide = 1;
        if (fl && fl.includes('a')) e.acc = 1;
        p[s] = e;
      });
      const restSet2 = S.hookAns && !HOOKAIR_OLD && H.r !== 'ARP' ? null : sp.restBars ? new Set(sp.restBars) : sp.restBar != null ? new Set([sp.restBar]) : null;
      if (restSet2) {
        if (p.length < 64) {
          const q = Array(64).fill(null);
          for (let s = 0; s < 64; s++) q[s] = p[s % p.length] ? { ...p[s % p.length] } : null;
          p.length = 0;
          p.push(...q);
        }
        for (const b of restSet2) for (let s = b * 16; s < b * 16 + 16; s++) p[s] = null;
      }
      return p;
    }
    const mo = sp && sp.mo != null ? MOTIFS[sp.mo] : pick(r, MOTIFS),
      hits = [];
    for (let s = 0; s < 12; s++) if (seed[s] && (s % 2 === 0 || d > 0.6)) hits.push(s);
    while (hits.length < mo.length) hits.push(Math.min(11, (hits.at(-1) ?? -3) + 3));
    const use = hits.slice(0, Math.max(mo.length, Math.round(2 + d * 3)));
    use.forEach((s, k) => {
      const g = Math.max(1, Math.min(3, (use[k + 1] ?? 12) - s));
      p[s] = { mo: mo[k % mo.length], len: g };
      p[s + 16] = {
        mo: k === use.length - 1 ? pick(r, [mo[k % mo.length], mo[k % mo.length] - 2, mo[0]]) : mo[k % mo.length],
        len: g
      };
    });
    return p;
  },
  hstr(seed, d, r) {
    if (spec('hstr') && spec('hstr').fromBass) return strFromBass(); /* v1.462 made from the bassline */
    if (spec('hstr') && spec('hstr').fromHook) return strFromHookOwn(spec('hstr').fromHook, r, spec('hstr').space); /* made from the hook (its own layer's hook, stage 2) */
    {
      const so = spec('hstr');
      if (so && so.ownEv) {
        /* v0.228: a string line you wrote */ const q = Array(64).fill(null);
        const off = so.ownV === 2 ? 2 : 7;
        so.ownEv.forEach(([st, i, len, mk, , vl, kd, bt, pin, wc]) => {
          if (st >= 64) return;
          /* v1.0 kd: 1 stab, 2 swell, 3 tremolo, 4 fall (chord moves, the chord decides the notes) */ const g =
            vl != null ? Math.min(1, VEL_GAIN[vl] / 0.9) : null;
          if (kd === 1) q[st] = { t: 'hit', v: g ?? 0.9 };
          else if (kd === 2) q[st] = { t: 'swell', len: Math.max(2, len) };
          else if (kd === 3) q[st] = { t: 'trem', v: g ?? 0.8 };
          else if (kd === 4) q[st] = { t: 'fall' };
          else if (kd === 5) q[st] = { t: 'ost', c: Math.max(0, Math.min(2, i - 7)), len };
          else if (kd === 6) q[st] = { t: 'run', i: off + i, len: Math.max(1, len) };
          else {
            q[st] = { t: 'line', i: off + i, len };
            /* v1.880 the keypad's articulation marks ride at ev[3] as flag letters, like the hook's */
            if (typeof mk === 'string') {
              if (mk.includes('c')) q[st].creep = 1;
              if (mk.includes('u')) q[st].runup = 1;
            }
            if (vl != null) q[st].vl = vl;
            if (bt) q[st].bt = bt; /* v1.843 the keypad's R 2 3 4 5 6 7 key, read from the chord */
            if (bt && wc != null) q[st].wc = wc; /* v1.848 the chord it was written over */
            if (bt && pin) q[st].anch = 1; /* ⚓ pinned on the home chord */
            else if (bt && so.ownAuto) {
              q[st].auto = 1; /* v1.846 AUTO ⚓ */
              q[st].sib = st % 16;
              if (st % 4 === 0) q[st].strong = 1;
            }
          }
        });
        return q;
      }
    }
    let p = Array(32).fill(null);
    const sp = spec('hstr'),
      ks = kn('hstr', 'style', null);
    const st = ks != null ? strByK(ks) : sp && sp.style ? sp.style : d < 0.3 ? 'stab' : d < 0.6 ? 'swell' : 'line';
    if (st === 'swell') {
      p[0] = { t: 'swell', len: 14 };
      p[16] = { t: 'swell', len: 14 };
    } else if (st === 'stab') {
      p[0] = { t: 'stab' };
      p[30] = { t: 'hit' };
    } else if (st === 'offbeat') {
      /* v1.0: the busiest styles breathe (a gap at the end of the bar, accents that lead somewhere) */
      [2, 6, 10, 18, 22, 26, 30].forEach((s, k) => {
        p[s] = { t: 'hit', v: k === 2 || k === 6 ? 1 : 0.7 };
      });
    } else if (st === 'trem') {
      /* v1.0: the tremolo shimmers for half a bar and then lets go (it filled three beats of every bar) */
      for (let s = 0; s < 32; s++) if (s % 16 < 8) p[s] = { t: 'trem', v: s % 4 === 0 ? 1 : 0.6 };
    } else if (st === 'falls') {
      /* research: fast falling notes on every beat, high octave notes held through the chord changes, a long swell with quick repeats on top */
      [0, 4, 8, 12, 16, 20, 24, 28].forEach((s, k) => {
        p[s] = { t: 'drip', v: k % 4 === 0 ? 1 : 0.8 };
      });
    } else if (st === 'held') p = strWritten('held', r);
    else if (st === 'susrep') {
      p[0] = { t: 'swell', len: 15 };
      for (let s = 2; s < 32; s += 2) if (s !== 16) p[s] = { t: 'trem', v: s % 4 === 2 ? 0.8 : 0.55 };
      p[16] = { t: 'swell', len: 15 };
    } else if (st === 'bloom') {
      /* v0.148: 23 more styles, built from the same string moves */
      p[0] = { t: 'swell', len: 30 };
    } else if (st === 'pushed') {
      [6, 14, 22, 30].forEach((s, k) => {
        p[s] = { t: 'hit', v: k % 2 ? 1 : 0.75 };
      });
    } else if (st === 'dotted') {
      [0, 3, 16, 19].forEach((s, k) => {
        p[s] = { t: 'hit', v: k % 2 ? 0.75 : 1 };
      });
    } else if (st === 'clave') {
      [0, 3, 6, 10, 12, 16, 19, 22, 26, 28].forEach((s, k) => {
        p[s] = { t: 'hit', v: s % 16 === 0 ? 1 : 0.7 };
      });
    } else if (st === 'answer') p = strWritten('answer', r);
    else if (st === 'climb') p = strWritten('climb', r);
    else if (st === 'descend') p = strWritten('descend', r);
    else if (st === 'octpulse') {
      for (let s = 0; s < 32; s += 2) if (s % 16 < 12) p[s] = { t: 'line', i: s % 4 ? 14 : 7, len: 1 };
    } else if (st === 'tremrise') {
      for (let s = 0; s < 32; s++) p[s] = { t: 'trem', v: 0.25 + (0.75 * s) / 31 };
    } else if (st === 'tremgate') {
      for (let s = 0; s < 32; s++) if (s % 4 < 2) p[s] = { t: 'trem', v: s % 8 === 0 ? 1 : 0.7 };
    } else if (st === 'rain') {
      for (let s = 0; s < 32; s += 2)
        if (s % 16 < 12) p[s] = { t: 'drip', v: s % 8 === 0 ? 1 : 0.85 - 0.04 * (s % 16) };
    } else if (st === 'offfalls') {
      [2, 6, 10, 14, 18, 22, 26, 30].forEach((s, k) => {
        p[s] = { t: 'drip', v: k % 2 ? 0.75 : 0.95 };
      });
    } else if (st === 'swellhit') {
      p[0] = { t: 'swell', len: 12 };
      p[14] = { t: 'hit' };
      p[16] = { t: 'swell', len: 12 };
      p[30] = { t: 'hit' };
    } else if (st === 'fastost' || st === 'slowost' || st === 'ost') p = strOst(st, r);
    else if (st === 'twostabs') {
      p[0] = { t: 'stab' };
      p[16] = { t: 'stab' };
    } else if (st === 'roll') {
      p[0] = { t: 'stab' };
      p[16] = { t: 'hit', v: 0.8 };
      [26, 27, 28, 29, 30, 31].forEach((s, k) => {
        p[s] = { t: 'hit', v: 0.75 + k * 0.05 };
      });
    } else if (st === 'runs') {
      for (let k = 0; k < 4; k++) {
        p[12 + k] = { t: 'run', i: 7 + k };
        p[28 + k] = { t: 'run', i: 9 + k };
      }
      p[0] = { t: 'stab' };
    } else if (st === 'swelldrop') {
      p[0] = { t: 'swell', len: 12 };
      p[12] = { t: 'fall' };
      p[16] = { t: 'swell', len: 12 };
      p[28] = { t: 'fall' };
    } else if (st === 'counter') p = strWritten('counter', r);
    else if (st === 'quarter') {
      for (let s = 0; s < 28; s += 4) p[s] = { t: 'hit', v: s % 16 === 0 ? 1 : s % 8 === 4 ? 0.75 : 0.55 };
    } else if (st === 'discooct') {
      [2, 6, 10, 14, 18, 22, 26, 30].forEach((s, k) => {
        p[s] = { t: 'line', i: k % 2 ? 14 : 7, len: 2 };
      });
    } else if (st === 'callswell') {
      p[0] = { t: 'stab' };
      [4, 6, 8].forEach((s, k) => {
        p[s] = { t: 'line', i: 11 + k, len: 2 };
      });
      p[16] = { t: 'swell', len: 14 };
    } else if (st === 'soar') {
      /* v1.413 SOARING OCTAVES: the Philly sound. A long high note, a move up on beat 3, and in bar 2 a climb that settles */
      p[0] = { t: 'oct', len: 10, hi: 1 };
      p[10] = { t: 'oct', len: 6, mv: 1, hi: 1, v: 0.9 };
      p[16] = { t: 'oct', len: 6, mv: 1, hi: 1 };
      p[22] = { t: 'oct', len: 4, mv: -1, hi: 1, v: 0.85 };
      p[26] = { t: 'oct', len: 6, mv: -1, hi: 1, v: 0.9 };
    } else if (st === 'octanswer') {
      /* OCTAVE ANSWER: quiet while the hook speaks, then three notes back in the gap, up in bar 1 and down in bar 2 */
      [
        [8, 1],
        [10, 1],
        [12, 1],
        [24, -1],
        [26, -1],
        [28, -1]
      ].forEach(([s, mv], k) => (p[s] = { t: 'oct', len: k % 3 === 2 ? 4 : 2, mv, v: k % 3 === 2 ? 1 : 0.8 }));
    } else if (st === 'onenote') {
      /* v1.822 ONE HELD NOTE (Wim: the classic house move): a single string note rings for the whole loop, never struck
         again. A true pedal (ped): it stays put through the chord changes and only moves when it would sit a half step
         above a chord note. Mostly the fifth of the key, now and then the root; both fit nearly every chord of the key. */
      p = Array(64).fill(null);
      p[0] = { t: 'line', i: r() < 0.3 ? 7 : 11, len: 64, pk: 1, ped: 1 };
    } else if (['trill', 'sigh', 'seesaw', 'creep', 'strarp', 'unison', 'octlift', 'chromup'].includes(st)) {
      p = strClassic(st, r); /* v1.829 eight classic string moves */
    } else if (st === 'highhold') {
      /* HIGH HELD NOTE: one note in octaves over the groove, struck again on each chord, gently moving to the nearest note */
      p[0] = { t: 'oct', len: 15, hi: 1 };
      p[16] = { t: 'oct', len: 15, hi: 1, v: 0.9 };
    } else if (st === 'octwalk') {
      /* WALKING OCTAVES: quarter notes in octaves stepping up the chord, then back down */
      [0, 4, 8, 12, 16, 20, 24, 28].forEach(
        (s, k) => (p[s] = { t: 'oct', len: 3, mv: k < 4 ? (k ? 1 : 0) : -1, v: s % 16 === 0 ? 1 : 0.8 })
      );
    } else if (st === 'pedal') {
      /* v1.0 PEDAL AND PICKUPS, measured on a deep house record: the fifth of the key held and struck again high up, a three-note climb (1-2-3) into bars 2 and 4,
     and at the end a fall from the fifth down the scale onto a long note. The climbing and falling notes are passing notes that lead to the chord note they land on (see hsPitch) */
      p = Array(64).fill(null);
      const L = (s, i, len, o) => {
        p[s] = Object.assign({ t: 'line', i, len, pk: 1 }, i === 11 ? { ped: 1 } : {}, o || {});
      };
      /* the pickups (ap -2, -1) are counted from the note they land on in the next bar; the fall (ap +2, +1) from the long note it lands on, the ninth where that fits */
      L(2, 11, 6);
      L(9, 11, 2);
      L(13, 9, 1, { ap: -2, nx: 1 });
      L(14, 9, 1, { ap: -1, nx: 1 });
      L(16, 9, 4);
      L(21, 11, 3);
      L(26, 11, 2);
      L(29, 11, 3);
      L(34, 11, 6);
      L(41, 11, 2);
      L(45, 9, 1, { ap: -2, nx: 1 });
      L(46, 9, 1, { ap: -1, nx: 1 });
      L(48, 9, 3);
      L(52, 11, 2);
      L(54, 8, 1, { ap: 2, nine: 1 });
      L(55, 8, 1, { ap: 1, nine: 1 });
      L(56, 8, 8, { nine: 1, slide: 1 });
    } else if (STR_CONV.includes(st))
      /* v1.762 the conversational cards are written 4-bar lines now (STR_WRITTEN) */
      p = strWritten(st, r);
    else if (st === 'glidepad') {
      /* v1.475 GLIDING PAD: one held chord, kept going bar by bar; on a change its voices move one at a time (strGlidePad) */
      p[0] = { t: 'gpad' };
      p[16] = { t: 'gpad' };
    } else if (st === 'countermel') {
      /* v1.475 COUNTER MELODY: a slow stepwise line in whole and half notes against the hook (strCounter decides each note) */
      [0, 8, 16, 24].forEach(s => (p[s] = { t: 'cm', strong: s % 16 === 0 }));
    } else if (st === 'pizzost')
      p = strOst('ost', r); /* v1.475 PIZZICATO PATTERN: the ostinato, plucked (the card's sound) */
    else if (st === 'phraseruns') {
      /* v1.475 RUNS AT PHRASE ENDS: nothing else, a short run up into bar 3 and a long one into the next phrase */
      p = Array(64).fill(null);
      for (let k = 0; k < 4; k++) p[28 + k] = { t: 'run', i: 9 + k };
      for (let k = 0; k < 8; k++) p[56 + k] = { t: 'run', i: 7 + k };
    } else p = strWritten('line', r, true);
    if (p.length < 64) p = str4(st, p, r);
    /* RUNS: a 16th scale run up into the next phrase, and a falling string drop at the end */
    const run = kn('hstr', 'runs', 0);
    /* v1.0: off unless you turn RUNS up (every card used to end on the same run) */ if (run > 0.15) {
      const n = run < 0.5 ? 4 : 6;
      for (let k = 0; k < n; k++) p[64 - n + k] = { t: 'run', i: 7 + k };
      if (run > 0.6) {
        const m = 4;
        for (let k = 0; k < m; k++) p[32 - m + k] = { t: 'run', i: 9 + k };
      }
    }
    if (run > 0.85) p[60] = { t: 'fall' };
    return p;
  }
};
/* bass tone letter -> semitones above the chord root, using the chord's own third, fifth and seventh */
/* a written bass line -> 32 steps. Notes: 'step tone length flags', comma separated.
   tones: 0 root, o octave, 5 fifth, 3 third, b seventh, 4 fourth, 2 second, 6 sixth, l low root, h high fifth, x dead note, <T approach T from a semitone below.
   flags: A accent, q quiet, / slide into, p slap pop */
/* line format: "step tone len flags", comma separated. step may be fractional (6.5 = half a 16th late; 0, 1.33, 2.67 = triplets).
   steps 32-63 make it a 4-bar line. tone: 0 root, o octave, l low octave, h 10th, 3/5/b chord tones, 2 4 6 scale, m minor 3rd, d flat 5th (blue notes),
   x dead note, <0 a semitone below the root, <<0 two below, ^0 a semitone above. flags: A accent, q quiet, 1-9 exact loudness, / slide in,
   p pop, n take the NEXT chord (a pushed note), + late, - early */
/* v1.0 note velocity in the writer: 0 ghost, 1 soft, 2 mid, 3 accent (kept as the 6th value of a written note) */
/* v1.0: a written line can be 1, 2 or 4 bars long; shorter lines repeat to fill the 4 bars */
function evLoop(ev, bars) {
  if (!bars || bars >= 4) return ev;
  const L = bars * 16,
    o = [];
  ev.forEach(e => {
    if (e[0] < L)
      for (let k = 0; k < 64; k += L) {
        const c = e.slice();
        c[0] = e[0] + k;
        o.push(c);
      }
  });
  return o.sort((a, b) => a[0] - b[0]);
}
const VEL_GAIN = [0.35, 0.6, 0.9, 1.15],
  VEL_NAME = ['GHOST', 'SOFT', 'MID', 'ACCENT'];
function parseBass(line, d, ceil) {
  const toks = line.split(',').map(t => t.trim().split(' ')),
    N = toks.some(t => +t[0] >= 32) ? 64 : 32,
    p = Array(N).fill(null);
  d = d == null ? 0.6 : d;
  toks.forEach(([st, tone, len, fl, wcT]) => {
    const s0 = +st,
      s = Math.floor(s0 + 1e-6),
      f = fl || '';
    let e;
    const ap = /^([<^]+)(.+)$/.exec(tone);
    if (tone === 'x') e = { tone: '0', len: 1, ghost: 1, v: 0.42 };
    else if (ap) e = { ap: ap[2], dir: (ap[1][0] === '^' ? 1 : -1) * ap[1].length, len: +len || 1, v: 0.7 };
    else e = { tone, len: +len || 1, v: f.includes('A') ? 1 : f.includes('q') ? 0.5 : 0.78 };
    if (f.includes('g')) {
      e.ghost = 1;
      e.v = 0.42;
    }
    if (f.includes('A')) e.acc = 1;
    if (f.includes('/')) e.slide = 1;
    if (f.includes('p')) {
      e.pop = 1;
      e.acc = 1;
      e.v = 1;
    }
    if (f.includes('n')) e.nx = 1;
    if (f.includes('a')) e.anch = 1; /* ANCHOR (editor v2): this note holds its home pitch while the chords move */
    /* THE BASS CARD REWRITE (2026-12-18): k marked a pin in a card; the pinned pump lost Wim's ear, so a k note is an
       ordinary note that follows the chord */
    if (wcT && /^c\d+$/.test(wcT)) e.wc = +wcT.slice(1); /* v1.848 the chord it was written over */
    if (f.includes('d')) e.dn = 1; /* v1.812 CLOSE BASS: this note an octave down (a fifth or seventh BELOW the root) */
    const dg = /[1-9]/.exec(f);
    if (dg) e.v = +dg[0] / 9;
    const dt = s0 - s + (f.includes('+') ? 0.22 : 0) - (f.includes('-') ? 0.22 : 0);
    if (Math.abs(dt) > 1e-3) e.dt = dt;
    if (d < 0.3 && !e.acc && s % 4 !== 0) return;
    if (s >= 0 && s < N) p[s] = e;
  });
  /* v1.754 style density ceiling (GEN.bass passes it for italo/bounce): a bar over the ceiling loses its plainest
     notes first — inner 16ths, then offbeat 8ths, last in the bar first. Accents, approaches, ghosts and beat
     notes are never dropped, so the line keeps its shape; deterministic, no rng */
  if (ceil)
    for (let b0 = 0; b0 < N; b0 += 16) {
      let c = 0;
      for (let s = b0; s < b0 + 16; s++) if (p[s]) c++;
      const drop = s => {
        const e = p[s];
        if (e && !e.acc && e.ap == null && !e.ghost && s % 4 !== 0) {
          p[s] = null;
          return 1;
        }
        return 0;
      };
      for (let s = b0 + 15; s >= b0 && c > ceil; s -= 2) c -= drop(s);
      for (let s = b0 + 14; s >= b0 && c > ceil; s -= 4) c -= drop(s);
    }
  return p;
}
/* bass tone letter -> semitones above the chord root */
/* v1.0: 2 and 6 are the key's own notes; 4 is the plain 4th (the 11th, soft over minor chords), or the key's raised 4th over a major chord so it does not rub against the 3rd. between the chord notes (never out of key). A chord rooted outside the key keeps the plain distances */
function bassScaleStep(ci, want, alt) {
  const r = CH[ci].off % 12;
  if (!SCALE.includes(r)) return want;
  const ds = SCALE.map(x => (((x - r) % 12) + 12) % 12);
  return ds.includes(want) ? want : ds.includes(alt) ? alt : want;
}
/* v1.812 CLOSE BASS: a note flagged d plays an octave lower, never under B0 (MIDI 23 is the floor) */
const bassDn = (e, m) => (e && e.dn && m - 12 >= 24 ? m - 12 : m);
function bassOff(tone, ci) {
  const t = CH[ci].t;
  return tone === 'o'
    ? 12
    : tone === '3'
      ? t[1]
      : tone === '5'
        ? t[2]
        : tone === 'b'
          ? t[3]
          : tone === '4'
            ? CH[ci].t[1] === 4
              ? bassScaleStep(ci, 6, 5)
              : 5
            : tone === '2'
              ? bassScaleStep(ci, 2, 1)
              : tone === '6'
                ? bassScaleStep(ci, 9, 8)
                : tone === 'l'
                  ? -12
                  : tone === 'h'
                    ? 12 + t[2] /* v1.834 the chord's own fifth an octave up (was a fixed 19: a rub over m7♭5) */
                    : tone === 'm'
                      ? 3
                      : tone === 'd'
                        ? 6
                        : 0;
}
/* v1.025 SAME, SAME, DIFFERENT: a hook card whose four bars never repeat is reshaped the way most dance hooks are built: one motif, played again, then
   changed at the end. Riffs and piano hooks repeat their first bar three times and end bar 4 with the card's own last half bar; melodies repeat their
   first two bars, again with the card's own ending. Cards that already repeat, arps and long lines (they evolve on purpose) and your own hooks stay as written */
const SHAPE_KIND = { RIFF: 1, MELODY: 2, PIANO: 1 };
function hookShape(H) {
  /* your own hooks change in place while you write them: never cached, never reshaped */
  if (H.own) return evLoop(H.ev, H.bars);
  if (H._shaped && H._shapedFrom === H.ev) return H._shaped;
  const ev = evLoop(H.ev, H.bars).map(e => e.slice()),
    bar = b =>
      ev
        .filter(e => Math.floor(e[0] / 16) === b)
        .map(e => (e[0] % 16) + ':' + e[1] + ':' + (e[4] || 0))
        .join(' '),
    B = [0, 1, 2, 3].map(bar),
    rep = B[0] === B[1] || B[0] === B[2] || B[2] === B[3] || B[1] === B[3],
    L = SHAPE_KIND[H.r];
  let out = ev;
  if (!H.own && L && !rep && ev.length) {
    const motif = ev.filter(e => e[0] < 16 * L),
      end = ev.filter(e => e[0] >= 56);
    out = [];
    for (let o = 0; o < 64; o += 16 * L) motif.forEach(e => out.push([e[0] + o, ...e.slice(1)]));
    out = out.filter(e => e[0] < 56).concat(end.map(e => e.slice()));
    out.sort((a, b) => a[0] - b[0]);
  }
  H._shaped = out;
  H._shapedFrom = H.ev;
  return out;
}
/* ANSWER (the hook chip): bars 3 and 4 play bars 1 and 2 again, but bar 2 ends on an open note (the third or the fifth: a question) and bar 4 comes home
   to the root (the answer). Arps keep their own shape */
/* CALL, AIR, RESPONSE for the hook itself (Wim, 2026-12-22: "hook call and response timing is too dense as well"; his timing
   of 2026-12-18 for the answer cards: the call, a bar nothing, the response in bar 3). The two asking bars played on without a
   breath, so nothing sounded like a question. Now the call is one bar (it may land on the next downbeat), the bar after it
   rests, and the answer does the same from bar 3. A hook that enters in bar 2 calls there. HOOKAIR_OLD = two full bars each. */
let HOOKAIR_OLD = false;
/* the hook is written as call, air, answer, air */
const hookAirOn = () => {
  const P = S.players.lead;
  return !!S.hookAns && !HOOKAIR_OLD && !!(P && P.spec && (P.spec.hookEv || P.spec.hook != null)) && hookKind() !== 'arp';
};
function hookCallBar(ev) {
  const inBar = b => ev.filter(e => e[0] >= b * 16 && e[0] < b * 16 + 16).length,
    b = inBar(0) >= 2 || inBar(1) < 2 ? 0 : 1,
    z = b * 16 + 16;
  return ev
    .filter(e => e[0] >= b * 16 && (e[0] < z || (b === 0 && e[0] === z)))
    .map(e => {
      const c = e.slice();
      c[2] = Math.max(1, Math.min(c[2] || 1, z + 4 - c[0]));
      return c;
    });
}
function hookAnswer(ev, H) {
  if (!S.hookAns || H.r === 'ARP' || !ev.length) return ev;
  const A = HOOKAIR_OLD ? ev.filter(e => e[0] < 32).map(e => e.slice()) : hookCallBar(ev),
    out = A.concat(A.map(e => [e[0] + 32, ...e.slice(1)])),
    chord = H.mode === 'chord',
    lastIn = (a, z) => out.filter(e => e[0] >= a && e[0] < z).at(-1);
  /* the two note moves below are the shipped stack's own (the v1.782 phraseEnd merge
     that briefly owned them was deleted in v1.821, after the pend verdicts). */
  const q = lastIn(HOOKAIR_OLD ? 16 : 0, 32),
    r = lastIn(HOOKAIR_OLD ? 48 : 32, 64);
  /* chord mode: 1 = third, 2 = fifth, 0 = root (4 = root an octave up); scale mode: the value + 3 is a scale step, so 1 / -1 are third / fifth, and 4 is the root an octave up */
  if (q) q[1] = chord ? (q[1] >= 4 ? 5 : 1) : q[1] + 3 >= 7 ? 6 : 1;
  /* v1.833 a keypad note (bt) names its key: the moved note is the third (or the third an octave up), plain */
  if (q && chord && q[6]) {
    q[6] = q[1] === 5 ? '3+' : '3';
    q[4] = 0;
  }
  if (r) {
    r[1] = chord ? (r[1] >= 3 ? 4 : 0) : r[1] + 3 >= 5 ? 4 : -3;
    r[4] = 0;
    if (chord && r[6]) r[6] = r[1] === 4 ? 'R+' : 'R';
  }
  return out.filter(e => chord || e[1] >= -3);
}
const leadBase = () => pcNear(S.key, 57);
function chordTone(ci, c, base) {
  /* v1.737 the hook's chord tones wear the band colour: triads land on 1-3-5-9, six on 1-3-6-9 */
  const col = typeof chordColour === 'function' ? chordColour() : 'nine',
    C = CH[ci],
    /* CLAUDE NOTE-FAULTS #1: this table once duplicated colourIntervals'
       fixed intervals for the hook's chord-tone index, so a hook note aimed
       at the colour's 6th/9th/13th landed out of key exactly like the keys
       did. The rebuilt table snaps the same added notes the same way
       (colourSnap). */
    t =
      col === 'triad'
        ? [0, C.t[1], C.t[2], colourSnap(ci, 14)]
        : col === 'six'
          ? [0, C.t[1] === 5 ? 5 : C.t[1], colourSnap(ci, 9), colourSnap(ci, 14)]
          : col === 'thirteen'
            ? [0, C.t[1], C.t[3], C.t[1] === 3 ? colourSnap(ci, 17) : colourSnap(ci, 21)]
            : col === 'sus'
              ? [0, colourSnap(ci, C.t[1] === 3 ? 2 : 5), C.t[2], C.t[3]]
              : col === 'quartal'
                ? [0, colourSnap(ci, 5), C.t[3], 12 + C.t[1]]
                : C.t,
    root = pcNear((S.key + CH[ci].off) % 12, base || 62);
  return root + t[((c % 4) + 4) % 4] + 12 * Math.floor(c / 4);
}
const leadPitch = e =>
  e.m != null
    ? e.m
    : e.mo != null
      ? leadBase() + 12 + e.mo
      : e.ac != null
        ? pcNear(S.key, 45) + e.ac
        : leadBase() + SCALE[e.i % 7] + 12 * Math.floor(e.i / 7);
/* ARP knobs on the HOOK step: SHAPE (the order the chord notes come in), RATE, RANGE (how many octaves it climbs) */
const ARP_SHAPES = ['up', 'down', 'up & down', 'in from the edges', 'random'],
  ARP_RATES = ['8', '16', 'trip'],
  ARP_RATE_NAME = {
    8: '8ths',
    16: '16ths',
    trip: 'triplets',
    dot: 'dotted',
    off: 'offbeat',
    broken: 'broken',
    roll: 'roll & hold'
  };
const arpShape = () => ARP_SHAPES[Math.min(4, Math.floor(kn('lead', 'arpShape', 0) * 5))];
/* v1.429 THE ARP IS AN ALGORITHM: six controls make every arp, the 16 written ARP hooks included (ARP_PRESETS). Each control's first
   options are the old ones in the old order, and a groove saved before only has the old knobs (arpShape, arpRate, arpRange), which the
   new ones fall back on: so an old arp plays exactly as it did.
   ORDER   the order the notes come in             RHYTHM  where they fall in the bar
   RANGE   how many octaves, and how high           PHRASE  what happens over 4 bars (loop, answer, a turnaround, a climb)
   GATE    how long they are, and accents           TONES   which notes of the chord it uses
   No clashes: every note is a note of the chord that is sounding (CH t / v, the flat 9th is already out of v), the SUS tone is a whole
   step above the root (it never sits a half step above a chord note) and falls back on POWER where the scale has no whole step there */
const ARP_ORD = ['up', 'down', 'up & down', 'in from the edges', 'random', 'pedal', 'octaves', 'cells of 3', 'cascade'],
  ARP_RHY = ['8', '16', 'trip', 'dot', 'off', 'broken', 'roll'],
  ARP_RNG = [
    [1, 0, '1 octave'],
    [2, 0, '2 octaves'],
    [3, 0, '3 octaves'],
    [1, 12, '1 octave high'],
    [2, 12, '2 octaves high']
  ],
  ARP_PHR = ['loop', 'answer', 'turnaround', 'climb'],
  ARP_GATE = ['as made', 'short', 'long', 'accents'],
  ARP_TONES = ['rootless 9th', 'triad', 'seventh', 'power', 'sus'];
const arpI = (k, n, d) => {
  const v = kn('lead', k, null);
  return v == null ? d : Math.max(0, Math.min(n - 1, Math.floor(v * n)));
};
/* v1.760 ARP REBUILD (EXTRACT-ALL lane 5: 271 corpus files, 8,073 detected passages). Pure "up" is
   at most 13% of the records' locked arp passages, so it stops being the default. The corpus arp is
   a 3 pitch-class cell (median pc set 3, cycle 3-4 notes, range 5-8 st) cycled up-down / down-up /
   ostinato / random-walk, and each world has its own flavour: italo synth lines FALL at 8ths (the
   synth subset is 60% down, 3 pcs, ~5 st), munich is a 16th repeated-note pulse (57% ostinato,
   1-2 pcs), paris bounces down-up first (36%, chord purity .90), cosmic keeps ~20% dotted/triplet
   rates, modern walks (37% random-walk, the riff-arp). These are DEFAULTS only: a knob the player
   turned, a written arp's preset and a saved groove's old knobs all win over the world, so old
   grooves play exactly as they did. Corpus is a guardrail, not a cage: weights are rounded from
   the lane's locked non-bass table, not fitted to the decimal. */
const ARP_WORLD = {
  /* ord/rhy: [value, weight] pairs ('down & up', 'walk' and 'pulse' are internal orders the knobs
     never name; 'pulse' and 'pedal' split the corpus ostinato share). rng/tones: ARP_RNG/ARP_TONES idx */
  italo: {
    ord: [
      ['down', 32],
      ['up & down', 23],
      ['walk', 20],
      ['pulse', 8],
      ['pedal', 8],
      ['down & up', 7],
      ['up', 2]
    ],
    rhy: [
      ['8', 61],
      ['16', 39]
    ],
    rng: 0,
    tones: 2
  },
  munich: {
    ord: [
      ['pulse', 34],
      ['pedal', 23],
      ['up & down', 19],
      ['down', 10],
      ['walk', 9],
      ['down & up', 5]
    ],
    rhy: [
      ['16', 70],
      ['8', 30]
    ],
    rng: 0,
    tones: 1
  },
  paris: {
    ord: [
      ['down & up', 36],
      ['walk', 18],
      ['pulse', 17],
      ['pedal', 15],
      ['up & down', 13],
      ['up', 1]
    ],
    rhy: [
      ['16', 55],
      ['8', 45]
    ],
    rng: 0,
    tones: 2
  },
  cosmic: {
    ord: [
      ['walk', 29],
      ['down & up', 20],
      ['up & down', 16],
      ['pulse', 14],
      ['pedal', 14],
      ['down', 4],
      ['up', 3]
    ],
    rhy: [
      ['8', 53],
      ['16', 28],
      ['trip', 12],
      ['dot', 7]
    ],
    rng: 0,
    tones: 2
  },
  modern: {
    ord: [
      ['walk', 37],
      ['down & up', 24],
      ['up & down', 21],
      ['pulse', 8],
      ['pedal', 7],
      ['down', 3]
    ],
    rhy: [
      ['16', 58],
      ['8', 42]
    ],
    rng: 1,
    tones: 0
  },
  classic: {
    ord: [
      ['up & down', 29],
      ['walk', 24],
      ['pulse', 14],
      ['pedal', 13],
      ['down', 11],
      ['down & up', 9]
    ],
    rhy: [
      ['8', 58],
      ['16', 42]
    ],
    rng: 1,
    tones: 2
  }
};
/* the recipe follows the pack where packs split a world (munich and paris are their own recipes,
   modern is the house riff-arp), else the sound world; straight disco falls back to classic */
const arpWorldKey = () => {
  const p = S.pack;
  if (p === 'munich' || p === 'paris' || p === 'modern') return p;
  const w = typeof worldId === 'function' ? worldId() : null;
  if (w === 'italo') return 'italo';
  if (w === 'cosmic') return 'cosmic';
  if (w === 'french') return 'paris';
  return w === 'ny' ? 'modern' : 'classic';
};
const arpWorld = () => ARP_WORLD[arpWorldKey()];
/* one stable weighted pick per groove (seeded by the parts' card rolls), so a groove's arp
   flavour is the same every time it plays and only changes when the groove is re-dealt */
const arpPick = pairs => {
  const seed = ['lead', 'bass'].reduce((a, p) => a + ((S.players[p] && S.players[p].rs) || 0), 0);
  /* rng (mulberry), not hash01: the card rolls run to 1e9, and the sin hash loses its
     fractional precision at that magnitude, which clustered the picks on real grooves */
  let t = rng(seed * 31 + 7)() * pairs.reduce((a, x) => a + x[1], 0);
  for (const [v, w] of pairs) if ((t -= w) < 0) return v;
  return pairs[pairs.length - 1][0];
};
const arpOrd = () => {
  if (kn('lead', 'arpOrd', null) != null || kn('lead', 'arpShape', null) != null)
    return ARP_ORD[arpI('arpOrd', 9, ARP_SHAPES.indexOf(arpShape()))];
  return arpPick(arpWorld().ord);
};
const arpRate = d => {
  const r = kn('lead', 'arpRhy', null);
  if (r != null) return ARP_RHY[arpI('arpRhy', 7, 0)];
  const v = kn('lead', 'arpRate', null);
  if (v != null) return ARP_RATES[Math.min(2, Math.floor(v * 3))];
  return arpPick(arpWorld().rhy);
};
const arpRngI = () => {
  if (kn('lead', 'arpRng', null) == null && kn('lead', 'arpRange', null) == null) return arpWorld().rng;
  return arpI('arpRng', 5, Math.min(2, Math.floor(kn('lead', 'arpRange', 0.5) * 3)));
};
/* v1.821 the arpRange helper is deleted: defined here, called nowhere (arpRngI
   above reads the knob inline). */
const arpPhr = () => ARP_PHR[arpI('arpPhr', 4, 0)];
const arpGate = () => ARP_GATE[arpI('arpGate', 4, 0)];
const arpTones = () => {
  if (kn('lead', 'arpTones', null) == null) return ARP_TONES[arpWorld().tones];
  return ARP_TONES[arpI('arpTones', 5, 0)];
};
/* the knob value that picks option i of n (the middle of its slice) */
const arpV = (i, n) => +((i + 0.5) / n).toFixed(3);
/* [ORDER, RHYTHM, RANGE, PHRASE, GATE, TONES] for the written arps: they are dealt as arps with these settings, ready to turn */
const ARP_PRESETS = {
  'MACHINE ARP': [5, 1, 1, 2, 1, 3],
  'SPACE ARP': [2, 0, 1, 0, 0, 2],
  /* v1.760 the three presets that ran pure "up" now bounce up & down (order 2): up alone is
     at most 13% of the records' arps (EXTRACT-ALL lane 5) */
  'BROKEN ARP': [2, 5, 1, 1, 3, 2],
  'BELL ARP': [3, 3, 3, 1, 2, 0],
  'DOTTED ARP': [2, 3, 1, 2, 3, 2],
  'DOWN ARP': [1, 0, 1, 1, 0, 2],
  'PULSE ARP': [5, 0, 1, 2, 0, 1],
  'ROLLING ARP': [7, 1, 1, 3, 3, 1],
  CASCADE: [8, 1, 1, 2, 3, 2],
  'LONG CLIMB': [2, 1, 1, 0, 3, 2],
  'THREE AGAINST FOUR': [7, 1, 1, 2, 3, 3],
  'BROKEN OCTAVES': [6, 1, 0, 3, 3, 1],
  'PEDAL ARP': [5, 1, 1, 0, 0, 2],
  'GLASS RAIN': [4, 3, 3, 0, 2, 0],
  'OFFBEAT RUN': [2, 4, 1, 2, 3, 1],
  'ROLL AND HOLD': [2, 6, 1, 2, 0, 2]
};
const ARP_KEYS = ['arpOrd', 'arpRhy', 'arpRng', 'arpPhr', 'arpGate', 'arpTones'],
  ARP_N = [9, 7, 5, 4, 4, 5];
const arpKn = P => Object.fromEntries(ARP_KEYS.map((k, i) => [k, arpV(P[i], ARP_N[i])]));
/* the chord notes the arp uses, in one octave from G below middle C (where the old arp sat) */
function arpPool(ci, tones) {
  const C = CH[ci],
    rp = (S.key + C.off) % 12,
    up = t => 55 + ((((rp + t - 55) % 12) + 12) % 12);
  tones = tones || arpTones();
  /* the rootless 9th voicing as the old arp had it, less a note a half step above a chord note (the 11th that stands in for a flat 9th
     on the harmonic minor's V chord rubbed against its major 3rd) */
  if (tones === 'rootless 9th') {
    const ct = C.t.map(t => (rp + t) % 12);
    return chordNotes(ci, 55).filter(m => ct.includes(m % 12) || !ct.includes((m + 11) % 12));
  }
  let T;
  if (tones === 'triad') T = C.t.slice(0, 3);
  else if (tones === 'seventh') T = C.t.slice(0, 4);
  else if (tones === 'power') T = [C.t[0], C.t[2]];
  else {
    /* SUS: the scale's step above the root, only when it is a whole step (a sus2: open, and never a half step above a chord note) */
    const r = pcNear(rp, 60),
      st = scStep(r, 1) - r;
    T = st === 2 ? [C.t[0], 2, C.t[2]] : [C.t[0], C.t[2]];
  }
  return [...new Set(T.map(up))].sort((a, b) => a - b);
}
/* where note n of the arp sits in a list of L notes (b = notes per octave) */
function arpIndex(ord, n, L, b, seed) {
  if (ord === 'down') return L - 1 - (n % L);
  /* v1.760 DOWN & UP (the paris bounce): fall through the cell, climb back from the bottom */
  if (ord === 'down & up') {
    const P = Math.max(1, 2 * L - 2),
      q = n % P;
    return q < L ? L - 1 - q : q - L + 1;
  }
  /* v1.760 PULSE (the munich ostinato): one note holds the bed, every 8th note steps to the next tone */
  if (ord === 'pulse') return n % 8 === 7 ? Math.min(L - 1, 1) : 0;
  if (ord === 'up & down') {
    const P = Math.max(1, 2 * L - 2),
      q = n % P;
    return q < L ? q : P - q;
  }
  if (ord === 'in from the edges') {
    const q = n % L;
    return q % 2 === 0 ? q / 2 : L - 1 - (q - 1) / 2;
  }
  if (ord === 'random') return Math.floor(rng(seed)() * L);
  if (L < 3) return n % L;
  /* PEDAL: the top note stays, every other note climbs underneath it */
  if (ord === 'pedal') return n % 2 ? L - 1 : Math.floor(n / 2) % (L - 1);
  /* OCTAVES: each note, then the same note an octave up, walking up the chord */
  if (ord === 'octaves') {
    const k = Math.floor(n / 2) % Math.max(1, L - b);
    return n % 2 ? Math.min(L - 1, k + b) : k;
  }
  /* CELLS OF 3: a three-note figure that keeps landing somewhere else in the bar */
  if (ord === 'cells of 3') return n % 3;
  /* CASCADE: runs of four falling notes, each run starting a note lower */
  if (ord === 'cascade') {
    const g = Math.floor(n / 4) % Math.max(1, L - 3);
    return Math.max(0, L - 1 - g - (n % 4));
  }
  return n % L;
}
/* v1.760 WALK: a stepwise wander over the cell (the modern/cosmic riff-arp) — mostly one tone at a
   time, now and then two, turning round at the edges. Simulated from the bar's first note with a
   bar-seeded rng, so every play of the bar walks the same way */
function arpWalk(n, L, seed) {
  if (L < 2) return 0;
  const rr = rng(seed + 1);
  let i = Math.floor(rr() * L),
    dir = 1;
  for (let k = 0; k < n; k++) {
    if (rr() < 0.3) dir = -dir;
    i += dir * (rr() < 0.18 ? 2 : 1);
    if (i >= L) {
      i = Math.max(0, 2 * (L - 1) - i);
      dir = -1;
    } else if (i < 0) {
      i = Math.min(L - 1, -i);
      dir = 1;
    }
  }
  return i;
}
function arpPitch(e, ci, s, dr) {
  const base = arpPool(ci),
    b = base.length,
    RI = ARP_RNG[arpRngI()],
    R = Math.max(1, Math.min(3, RI[0] + (dr || 0))),
    full = [];
  for (let o = 0; o < R; o++) base.forEach(m => full.push(m + 12 * o + RI[1]));
  const L = full.length,
    n = e.arp,
    bar = e.bar || 0,
    ph = arpPhr(),
    ord = arpOrd();
  let i =
    ord === 'walk'
      ? arpWalk(n, L, ci * 131 + bar * 17)
      : arpIndex(ord, n, L, b, n * 7919 + ci * 131 + ((s || 0) >> 4) * 17);
  /* PHRASE: ANSWER turns bars 2 and 4 upside down, CLIMB starts each bar a note higher, TURNAROUND runs down from the top to the root in the last half bar */
  if (ph === 'answer' && bar % 2) i = L - 1 - i;
  else if (ph === 'climb') {
    i += bar;
    while (i >= L) i -= b;
  } else if (ph === 'turnaround' && bar === 3 && e.st >= 8) i = Math.round(((15 - e.st) / 7) * (L - 1));
  return full[Math.max(0, Math.min(L - 1, i))];
}
/* v1.429 the arp's rhythm over 4 bars (64 16ths): which steps play and how long each note is */
function arpSteps(R) {
  const out = [];
  if (R === 'trip') {
    for (let i = 0; i < 48; i++) {
      const pos = (i * 4) / 3,
        s = Math.floor(pos);
      out.push([s, 4 / 3, pos - s, i % 3 === 0]);
    }
    return out;
  }
  for (let s = 0; s < 64; s++) {
    const q = s % 16;
    if (R === '8') s % 2 || out.push([s, 2, 0, q % 4 === 0]);
    else if (R === '16') out.push([s, 1, 0, q % 4 === 0]);
    else if (R === 'dot') q % 3 || out.push([s, q === 15 ? 1 : 3, 0, q % 6 === 0]);
    else if (R === 'off') q % 4 && out.push([s, 1, 0, q % 4 === 2]);
    else if (R === 'broken') [0, 3, 4, 7, 8, 11, 12, 14].includes(q) && out.push([s, 1, 0, q === 12 || q === 0]);
    else if (R === 'roll')
      q < 4 || q === 14 || q === 15 ? out.push([s, 1, 0, q === 0]) : q === 4 && out.push([s, 8, 0, 1]);
  }
  return out;
}
/* v1.429 SONG BUILD-UPS shape the arp (packs, AUTO): sparse and short in the INTRO, the RIDE and the first time the hook comes in, opening up bar
   by bar where the hook grows or the PEAK is next, wider and longer in the PEAK, held on the beat in the BREAK, thinning out in the OUTRO.
   packPlan writes it on each bar as arpE; nothing changes outside a song */
function arpFx(b) {
  const E = b && b.arpE;
  if (!E) return null;
  const i = b.i || 0;
  if (E === 'thin') return { thin: 1, dr: -1, gate: 0.7 };
  if (E === 'hold') return { hold: 1 };
  if (E === 'rise') return { thin: i < 2 ? 1 : 0, dr: i >= 6 ? 1 : 0, gate: 0.8 + 0.06 * i };
  if (E === 'peak') return { dr: 1, gate: 1.25, acc: 1 };
  if (E === 'fade') return { thin: i >= 4 ? 1 : 0, gate: 0.8 };
  return null;
}
/* switch the hook between its written hook and the arp, keeping which hook it was */
function toggleArp() {
  const P = S.players.lead;
  if (hookKind() === 'arp') {
    S.hookKind = P.prevKind && P.prevKind !== 'arp' ? P.prevKind : 'riff';
    if (P.spec) P.spec.kind = S.hookKind;
  } else {
    P.prevKind = hookKind();
    S.hookKind = 'arp';
    P.spec = { ...(P.spec || {}), kind: 'arp' };
  }
  P.kept = false;
  regen('lead');
  saveSoon();
}

/* ---------- CHORDS BATCH 2 stage B, SINGLE NOTES (KONE_OFF; 2026-12-19, docs/handoffs/chords-batch2.md) ----------
   On records about 36 % of the keys' hits are one or two notes (54-70 % in the arp worlds); Dasco wrote none (0.1-0.3 %
   1-note groups at every layer of the path: no library figure, generator or voicing wrote one). A one-note hit is
   marked e.one: it plays the top voice of the chord as it would sound (keysNote keeps the top note after the funnel).
     ITALO (and its cosmic pack): the top voice alone on the empty 8th-grid 16ths between two chords of a bar, up to two
     a bar (e.fill: it rests where the hook plays a note, and the hook's dodge ignores it).
     LIVE: half the stab cards (by the player's own seed, so a groove keeps its figure) answer their chords with the top
     note alone: every second off-8th hit of a bar (the 2nd and 4th) plays a single note, the rest stay chords.
   Dealt library rhythms only (never a card you wrote). Read in GEN.keys: the stored pattern carries it. */
let KONE_OFF = true; /* v1.979 Wim's ear (docs/listening/today-2026-12-19-v1.978-chords.txt): ITALO same, LIVE chords only slightly: off by default */
const KONE = { max: 2 };
function keysOneNotes(p) {
  if (KONE_OFF || !p || !p.length) return;
  const w = S.world,
    hit = s => p[s] && p[s].stab && !p[s].one;
  if (w === 'italo' || w === 'cosmic') {
    for (let b = 0; b < p.length; b += 16) {
      let n = 0;
      for (let s = b + 2; s < b + 16 && n < KONE.max; s += 2) {
        if (p[s]) continue;
        let a = -1;
        for (let q = s - 1; q >= Math.max(b, s - 3); q--)
          if (p[q]) {
            a = q;
            break;
          }
        if (a < 0 || !hit(a) || (p[a].len || 1) > s - a) continue;
        let z = false;
        for (let q = s + 1; q < b + 16; q++)
          if (hit(q)) {
            z = true;
            break;
          }
        if (!z) continue;
        p[s] = { len: 1, stab: 1, v: p[a].v, one: 1, fill: 1 };
        n++;
      }
    }
    return;
  }
  if (w !== 'live') return;
  let h = ((S.players.keys.rs || 1) ^ 0x5bd1e995) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  if ((h ^ (h >>> 12)) % 2) return;
  for (let b = 0; b < p.length; b += 16) {
    let k = 0;
    for (let s = b + 1; s < b + 16; s += 2) if (hit(s) && k++ % 2 === 1) p[s] = { ...p[s], one: 1, len: 1 };
  }
}
/* interlock and busyness: parts make room for each other; at most 4 busy parts at once */
const hits = pat => (pat || []).filter(e => e && Object.keys(e).length).length;
/* ---------- CHORDS BATCH 2 stage B, KEYS DENSITY (KDENS_OFF) ----------
   The records' keys play a median of 4 hits a bar; balance() thinned dealt stab cards from 4 to 2-3 (any keys part of 9
   or more hits counted busy, and a thinned part kept only steps 0/4/8/12 and 6/14). Now the keys count as busy only
   above 4 hits a bar, and when they are thinned they keep at least 4 a bar: the 0/4/8/12 and 6/14 hits first, then
   the rest back in order (8th-grid hits before the 16ths, a single note last). KDENS_OFF = as before. */
let KDENS_OFF = false;
const KDENS = { bar: 4 };
/* an ITALO in-between single note (e.fill) is an extra that rests under the hook: it never makes the keys busy, and a
   thinned part drops it first */
const keysBusy = pat => {
  const n = (pat || []).filter(e => e && Object.keys(e).length && !e.fill).length;
  return KDENS_OFF ? n >= BUSY_AT.keys : n > KDENS.bar * Math.max(1, Math.round((pat || []).length / 16));
};
function keysThin(pat) {
  const core = (e, s) => e && !e.fill && (s % 4 === 0 || s % 8 === 6);
  if (KDENS_OFF) return pat.map((e, s) => (core(e, s) ? e : null));
  const o = pat.slice();
  for (let b = 0; b < o.length; b += 16) {
    const idx = [];
    for (let s = b; s < Math.min(b + 16, o.length); s++) if (o[s] && Object.keys(o[s]).length) idx.push(s);
    const keep = new Set(idx.filter(s => core(o[s], s))),
      rank = s => (o[s].fill ? 3 : o[s].one ? 2 : s % 2 ? 1 : 0);
    idx
      .filter(s => !keep.has(s))
      .sort((a, c) => rank(a) - rank(c) || a - c)
      .forEach(s => keep.size < KDENS.bar && keep.add(s));
    idx.forEach(s => !keep.has(s) && (o[s] = null));
  }
  return o;
}
/* the keys rebuilt from their card on the band as it stands (a TODAY side): GEN, the card's knobs, and the busy-part
   thinning of the keys alone (balance() with the keys free would also thin the perc and the hook again) */
function keysRebuild() {
  const P = S.players.keys;
  if (!P || !P.spec || P.lock || P.kept) return;
  if (typeof dropCache === 'function') dropCache('keys');
  P.pat = GEN.keys(S.seed, P.dens, rng(P.rs));
  P.patB = makeB('keys');
  shapeIt('keys');
  const busy = PL.filter(p => p !== 'drums' && (p === 'keys' ? keysBusy(P.pat) : hits(S.players[p].pat) >= BUSY_AT[p]));
  if (busy.length > 4 && (KDENS_OFF || keysBusy(P.pat))) P.pat = keysThin(P.pat);
  dirty();
}
const BUSY_AT = { drums: 99, perc: 20, bass: 14, chank: 14, keys: 9, lead: 9, hstr: 5 };
/* v1.119 SILENT HOOK fix: thinning a busy hook kept only notes on the beat or the third 8th, and a hook written on the off-16ths
   (HIGH WHISTLE, GAP FILLER) lost every note. Now: keep the accents and the first note of every phrase, keep at least half
   the notes (3 at the least), and fill up with the on-beat notes before the rest. */
function thinHook(pat) {
  if (!pat) return pat;
  const idx = [];
  pat.forEach((e, s) => e && idx.push(s));
  const keep = new Set(
    idx.filter(s => pat[s].acc || s % 4 === 0 || s % 8 === 6 || !pat[(s + pat.length - 1) % pat.length])
  );
  const need = Math.max(3, Math.ceil(idx.length / 2));
  for (const s of idx) {
    if (keep.size >= need) break;
    if (s % 2 === 0) keep.add(s);
  }
  for (const s of idx) {
    if (keep.size >= need) break;
    keep.add(s);
  }
  return pat.map((e, s) => (e && keep.has(s) ? e : null));
}
function balance(pk) {
  const P = S.players,
    g = P.chank.pat || [],
    free = p => p !== pk && !P[p].kept && !P[p].lock;
  const ring = s => g[s] && g[s].k === 'R';
  /* congas and cowbell stay off the guitar's ringing chords; Rhodes and piano stabs too */
  /* v1.177 no more removing chord stabs where the guitar rings (Wim). Congas and cowbell still stay off the guitar's ringing chords.
     ROLE SWAP instead: when the guitar is busy (rings a lot, or strums most 16ths), a stab chord card plays held chords (two per bar)
     under it, the disco way. The chords also stay under the guitar's register and duck a little on a clash (see keysNote and the guitar) */
  for (const which of ['pat', 'patB']) {
    if (free('perc') && P.perc[which])
      P.perc[which] = P.perc[which].map((e, s) => {
        if (!e || !ring(s)) return e;
        const o = { ...e };
        delete o.cb;
        delete o.hi;
        return o;
      });
  }
  /* v1.620 Wim: chord stabs stay stabs when guitar busy */
  /* v1.0: busy drum hats (16ths) -> the shaker drops to 8ths and the tambourine to beats 2 and 4, so they don't fight the hats */
  const dh = (P.drums.pat || []).slice(0, 32).filter(e => e && (e.ch || e.ph || e.ho)).length;
  if (dh >= 12 && free('perc'))
    for (const which of ['pat', 'patB']) {
      if (!P.perc[which]) continue;
      P.perc[which] = P.perc[which].map((e, s) => {
        if (!e || !(e.sh || e.tb)) return e;
        const o = { ...e };
        if (s % 2) delete o.sh;
        if (s % 8 !== 4) delete o.tb;
        return o;
      });
    }
  /* busyness: thin perc, then keys, then lead until only 4 parts are busy.
     FAULT HUNT 2026-12-15 (mute door 5a): busyness counts the patterns as
     written, mute or not — muting a part must not thin the others. */
  const busy = () => PL.filter(p => p !== 'drums' && (p === 'keys' ? keysBusy(P[p].pat) : hits(P[p].pat) >= BUSY_AT[p]));
  for (const p of ['perc', 'keys', 'lead']) {
    if (busy().length <= 4) break;
    if (!free(p)) continue;
    if (p === 'lead') {
      P.lead.pat = thinHook(P.lead.pat);
      continue;
    }
    if (p === 'keys') {
      if (KDENS_OFF || keysBusy(P.keys.pat)) P.keys.pat = keysThin(P.keys.pat);
      continue;
    }
    P[p].pat = P[p].pat.map((e, s) =>
      e && s % 4 !== 0 && s % 8 !== 6 ? (p === 'perc' && e.sh ? { sh: e.sh } : null) : e
    );
  }
}

/* groove B: a related variation of groove A (same seed, nudged), used by the Track step */
function mutSeed(seed, a, r) {
  const o = seed.slice();
  if (a <= 0) return o;
  for (let s = 0; s < 32; s++) {
    if (seed[s] && s % 16 !== 0) {
      const x = r();
      if (x < a * 0.15) o[s] = false;
      else if (x < a * 0.5) {
        o[s] = false;
        o[(s + (r() < 0.5 ? -1 : 1) + 32) % 32] = true;
      }
    } else if (!seed[s] && r() < a * 0.08) o[s] = true;
  }
  return o;
}
/* v1.430 GROOVE B is written from A, one notch up, so it sounds like the same band lifting rather than a different one: the hats open on the
   offbeats and fill in the 16ths, the percussion answers on the last 16th of each beat, the bass pops up an octave on empty offbeats, the chord
   on the 1 of bars 2 and 4 is pushed a 16th early, the guitar digs in a little. The hook and the strings stay as they are (their own variety lives in the song).
   Honesty batch: B LIFT % is the fraction of those moves that happen (it used to be a label: every % above 0 gave the same B, while the song
   strip drew it taller). 100% is the old full lift and stays the default, so existing grooves sound the same; lower % keeps fewer moves.
   ROLL B (bSeed) picks WHICH moves and their variants, so it changes B at every % — it used to do nothing for these five parts. */
const bRank = (step, seed, salt) => {
  let h = (Math.imul(step + 1, 2654435761) ^ Math.imul((seed || 0) + 1, 40503) ^ Math.imul(salt, 97)) >>> 0;
  h ^= h >> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
};
const B_LIFT = {
  drums: (A, lift, seed) =>
    A.map((e, s) => {
      const x = { ...(e || {}) };
      if (s % 4 === 2 && !x.sn && !x.cl && bRank(s, seed, 1) < lift) {
        x.oh = Math.max(x.oh || 0, 0.55 + 0.27 * lift);
        delete x.ch;
      } else if (s % 2 === 1 && !x.ch && !x.oh && bRank(s, seed, 2) < lift) x.ch = 0.3 + 0.12 * lift;
      return x;
    }),
  perc: (A, lift, seed) =>
    A.map((e, s) => {
      const x = { ...(e || {}) };
      if (s % 4 === 3 && !Object.keys(x).length && bRank(s, seed, 3) < lift)
        x[(s % 8 === 7) !== !!(seed % 2) ? 'lo' : 'hi'] = 0.45 + 0.17 * lift;
      return x;
    }),
  bass: (A, lift, seed) =>
    A.map((e, s) => {
      if (e) return e;
      const pv = A[(s + A.length - 1) % A.length],
        lp = A[(s + A.length - 2) % A.length];
      return s % 4 === 2 && s % 16 >= 8 && !(pv && pv.len > 1) && !(lp && lp.len > 2) && bRank(s, seed, 4) < lift
        ? { tone: 'o', len: 1, v: 0.55 + 0.17 * lift }
        : null;
    }),
  keys: (A, lift, seed) => {
    const B = A.slice();
    /* v1.751 the second push-early was gated lift > 0.5, so B LIFT 25% and 50% did exactly
       the same thing for keys. Both moves are graded by bRank like every other part:
       at lift 1 both always apply (the default is unchanged), below that they thin out */
    (seed % 2 ? [32, 48] : [16, 48]).forEach(s => {
      if (B[s] && !B[s - 1] && !B[s - 2] && bRank(s, seed, 9) < lift) {
        B[s - 1] = { ...B[s], len: (B[s].len || 1) + 1 };
        B[s] = null;
      }
    });
    return B;
  },
  chank: (A, lift) => A.map(e => (e && e.v ? { ...e, v: Math.min(1, e.v * (1 + 0.08 * lift)) } : e))
};
function makeB(p) {
  const P = S.players[p],
    lift = S.bLift ?? 1;
  if (lift < 0.05) return P.pat;
  if (S.bParts && S.bParts[p] === false) return P.pat;
  if (P.kept) return P.pat;
  /* THE ANSWER STEP (24b-talk.js): bars 5-8 of an answer card end differently from bars 1-4 (home, not open) */
  const ansB = p === 'hstr' && P.spec && ANS_HALF.includes(P.spec.fromHook) && S.players.lead;
  if (ansB && S.players.lead.pat)
    return strFromHookOwn(P.spec.fromHook, rng(P.rs), P.spec.space, 'B');
  if (B_LIFT[p] && P.pat && P.pat.length) return B_LIFT[p](P.pat, lift, S.bSeed || 0);
  if (p === 'lead' || p === 'hstr') return P.pat;
  const dens = clamp(P.dens + (p === 'perc' ? 0.15 : p === 'drums' ? 0.08 : 0), 0, 1);
  const cand = GEN[p](mutSeed(S.seed, 0.35, rng(P.rs + 7 + (S.bSeed || 0) * 101)), dens, rng(P.rs + 13)),
    r = rng(P.rs + 29);
  if (p === 'drums' || p === 'chank') return cand; /* a whole different beat / strum for B */
  return P.pat.map((e, s) => (r() < 0.45 * lift ? cand[s] : e));
}
function refreshB() {
  PL.forEach(p => {
    S.players[p].patB = makeB(p);
  });
}
function regen(p) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const P = S.players[p];
  if (P.kept) return;
  P.pat = GEN[p](S.seed, P.dens, rng(P.rs));
  P.patB = makeB(p);
  if (nightSpec(p)) return nightSeal(p); /* DARK HOUSE: played as written (46l-night.js) */
  shapeRegenPass(p, { dials: 'fresh', balance: 1, shadow: 1 });
}
function regenAll(force) {
  PL.forEach(p => {
    const P = S.players[p];
    if ((force || !P.lock) && !P.kept) {
      P.pat = GEN[p](S.seed, P.dens, rng(P.rs));
      P.patB = makeB(p);
      if (nightSpec(p)) nightSeal(p);
      else shapeIt(p);
    }
  });
  balance();
  dirty();
}
function nudge(p) {
  const P = S.players[p];
  const cand = GEN[p](S.seed, P.dens, rng(rint()));
  const r = rng(rint());
  P.pat = (P.base || P.pat).map((e, s) => (r() < 0.2 ? cand[s] : e));
  P.kept = false;
  P.patB = makeB(p);
  shapeIt(p);
}

/* ---------- shaping: the bass and hook knobs rewrite the card's line ----------
   The card's own line is kept in P.base (and P.baseB for groove B); the knobs turn it into P.pat.
   kn(part, name, default) reads a knob (46d-tweak.js). Seeded, so the same knob setting always gives the same line. */
/* v1.0: while you write a part (MINE → WRITE is open) it plays exactly as written; once you close the writer, BUSY, PUSH and WALK work on it again */
const mineOwnSpec = p => {
  const sp = S.players[p] && S.players[p].spec;
  return !!(sp && sp.ownN && !sp.asCard) && S.mineWriting === p; /* asCard: an unedited copy plays the card, the writer open or not */
};
const mineOwnSpecAny = p => {
  const sp = S.players[p] && S.players[p].spec;
  return !!(sp && sp.ownN) && S.mineWriting !== p;
};
function mineWritingEnd() {
  const p = S.mineWriting;
  if (!p) return;
  S.mineWriting = null;
  try {
    regen(p);
    dirty();
  } catch (e) {
    quiet(e);
  }
}
/* ---------- SHAPE STAGE PASS, regen domain (Tier 3 stage 3: SHAPE) ----------
   The pattern-build transforms for one part, in ONE pass with a fixed
   order: (1) the card dials — SHAPE[p] rewrites the card's line (BUSY/
   PUSH/VARY, keys CHOP/VOICE, bass WALK/MOVE) into pat/patB, either
   'fresh' (the just-generated pattern becomes the base first: shapeIt)
   or from the kept 'base' (a knob turned: reshape); (2) balance(), the
   cross-part pattern hygiene; (3) dirty(); (4) the shadow-hook
   rematerialisation when the bass moved. Each caller keeps exactly the
   subset it ran before the merge, in this order: regen = dials +
   balance + shadow (balance runs even when the dials no-op on a part
   being written — that asymmetry is historical and kept), reshape =
   dials-from-base + balance + dirty + shadow behind its guard, nudge =
   dials only. regenAll stays a loop of dials with ONE balance() for the
   whole band afterwards: balance reads the other parts, so folding it
   per part would change the outcome. The bar-4 PHRASE writers and the
   LOOP 8 second half are the build domain's other two funnels
   (shapeBar4Pass in 47-groove.js, phrase8Pat via shapePatPass in
   50-sequencer.js). Step bodies are the pre-merge statements verbatim. */
function shapeRegenPass(p, o) {
  const P = S.players[p];
  /* (1) card dials */
  if (o.dials === 'fresh') {
    if (SHAPE[p] && !P.kept && !mineOwnSpec(p)) {
      P.base = P.pat;
      P.baseB = P.patB;
      P.pat = SHAPE[p](P.base, 0);
      P.patB = SHAPE[p](P.baseB, 1);
    }
  } else if (o.dials === 'base') {
    P.pat = SHAPE[p](P.base, 0);
    P.patB = SHAPE[p](P.baseB || P.base, 1);
  }
  /* (2) cross-part hygiene */
  if (o.balance) balance(p);
  /* (3) */
  if (o.dirty) dirty();
  /* (4) v1.762+ CONFLICTS 15: a shadow hook follows its bass */
  if (o.shadow && p === 'bass') shadowRemat();
}
function shapeIt(p) {
  shapeRegenPass(p, { dials: 'fresh' });
}
function reshape(p) {
  const P = S.players[p];
  if (!SHAPE[p] || P.kept || !P.base || mineOwnSpec(p)) return;
  shapeRegenPass(p, { dials: 'base', balance: 1, dirty: 1, shadow: 1 });
}
const relen = (o, max) => {
  const N = o.length;
  for (let s = 0; s < N; s++) {
    if (!o[s]) continue;
    let g = 1;
    while (g < max && s + g < N && !o[s + g]) g++;
    o[s].len = Math.max(1, Math.min(o[s].len > g ? g : o[s].len, g));
  }
  return o;
};
const stretch = (o, max) => {
  const N = o.length;
  for (let s = 0; s < N; s++) {
    if (!o[s]) continue;
    let g = 1;
    while (g < max && s + g < N && !o[s + g]) g++;
    o[s].len = g;
  }
  return o;
};
const SHAPE = {
  /* chords: BUSY thins to one hit a bar or fills in comping; PUSH anticipates; CHOP gates hits into French-house stutters; VOICE rolls through inversions and opens the voicing */
  keys(base, salt) {
    const P = S.players.keys,
      r = rng((P.rs || 1) + 211 + salt * 19),
      b = kn('keys', 'busy', 0.5),
      push = kn('keys', 'push', 0),
      chop = kn('keys', 'chop', 0),
      voice = kn('keys', 'voice', 0.15);
    let o = base.map(e => (e ? { ...e } : null));
    /* v1.004: the knobs work on all bars of a 4-bar chord rhythm (they used to stop after bar 2) */ const N = o.length;
    const sus = SUSTAIN.has(keysKind());
    if (b < 0.5) {
      const t = (0.5 - b) * 2;
      let first = { 0: 0, 1: 0 };
      for (let s = 0; s < N; s++) {
        if (!o[s]) continue;
        const bar = s >> 4;
        if (!first[bar]) {
          first[bar] = 1;
          continue;
        }
        if (r() < t * 1.1) o[s] = null;
      }
      stretch(o, sus ? 16 : t > 0.5 ? 6 : 2);
    } else {
      const t = (b - 0.5) * 2;
      for (let s = 0; s < N; s++) {
        if (o[s]) continue;
        if (
          (s % 4 === 2 && r() < t * 0.75) ||
          (s % 2 === 1 && o[s - 1] && r() < t * 0.45) ||
          (s % 4 === 3 && t > 0.6 && r() < t * 0.35)
        )
          o[s] = { len: 1, stab: 1, v: 0.55 + 0.3 * r() };
      }
      if (sus) stretch(o, 16);
    } /* v0.226: pads hold to the next chord (they were cut to 1 beat) */
    /* v1.004 PUSH aims at the chord change (on records the chords often land a 16th before the new bar): the hit on the one moves to the last 16th
       of the bar before (also from bar 1 to the end of the loop); hits on the other beats move less often */
    if (push > 0.05) {
      for (let s = N - 1; s >= 0; s--) {
        const e = o[s],
          pv = (s - 1 + N) % N;
        if (!e || s % 4 !== 0) continue;
        if (
          (!o[pv] || (o[pv].v || 1) < 0.7) &&
          r() < Math.min(0.95, push * (s % 16 === 0 ? 1.6 : 0.85)) /* v1.483 to most hits at the top (was half) */
        ) {
          o[pv] = { ...e, v: Math.min(1, (e.v || 0.8) + 0.1) };
          o[s] = null;
        }
      }
    }
    if (chop > 0.05) {
      const reps = chop < 0.35 ? 2 : chop < 0.65 ? 3 : 4,
        gate = 1 - chop * 0.6;
      for (let s = N - 1; s >= 0; s--) {
        const e = o[s];
        if (!e || r() > 0.35 + chop * 0.65) continue;
        e.len = Math.max(0.35, (e.len || 1) * gate);
        e.stab = 1;
        for (let k = 1; k < reps && s + k < N; k++)
          if (!o[s + k]) o[s + k] = { len: 0.5, stab: 1, v: (e.v || 0.8) * (1 - 0.15 * k), chop: 1 };
      }
    }
    let k = 0;
    for (let s = 0; s < N; s++)
      if (o[s]) {
        o[s].inv = voice < 0.2 ? 0 : voice < 0.45 ? k++ % 3 : voice < 0.7 ? (k++ % 2) + 1 : 3;
        o[s].open = voice >= 0.45 ? 1 : 0;
      }
    return o;
  },
  bass(base, salt) {
    const P = S.players.bass,
      r = rng((P.rs || 1) + 97 + salt * 13),
      b = kn('bass', 'busy', 0.5),
      push = kn('bass', 'push', 0),
      longS = ['evolve', 'pulse', 'held'].includes(bassStyle()),
      walk = longS ? 0 : kn('bass', 'walk', 0),
      N = base.length;
    let o = base.map(e => (e ? { ...e } : null));
    /* BUSY: under the middle the line thins to roots on the beat and holds them; over it, ghost 16ths and octave pops fill in */
    if (b < 0.5) {
      const t = (0.5 - b) * 2;
      for (let s = 0; s < N; s++) {
        if (!o[s] || s % 16 === 0) continue;
        if (s % 8 === 0 && t < 0.8) continue;
        if (r() < t) o[s] = null;
      }
      if (t > 0.7) {
        (N > 32 ? [0, 16, 32, 48] : [0, 16]).forEach(s => {
          o[s] = { tone: '0', len: 8, acc: 1 };
        });
        if (t > 0.9) o = o.map((e, s) => (s % 16 === 0 ? e : null));
      }
      stretch(o, t > 0.5 ? 8 : 4);
    } else {
      const t = (b - 0.5) * 2;
      for (let s = 0; s < N; s++) {
        if (o[s]) continue;
        const prev = o[(s + N - 1) % N];
        if (s % 4 === 2 && r() < t * 0.6) o[s] = { tone: 'o', len: 1, acc: 1 };
        else if (s % 2 === 1 && prev && !prev.ghost && r() < t * 0.7) o[s] = { tone: '0', len: 1, ghost: 1 };
      }
      relen(o, longS ? 16 : 4);
    }
    /* MOVE (long styles): the notes drift through the chord and glide into each other */
    if (longS) {
      const mv = kn('bass', 'move', 0.5),
        cyc = ['0', '3', '5', 'b', 'o', '5'];
      let k = 0;
      for (let s = 0; s < N; s++) {
        const e = o[s];
        if (!e || e.ap) continue;
        if (mv < 0.25) delete e.slide;
        else if (s % 16 !== 0 && mv > 0.25) e.slide = 1;
        if (mv > 0.55 && s >= 16 && e.tone && r() < mv - 0.4)
          e.tone = cyc[(cyc.indexOf(e.tone) + 1 + k++) % cyc.length];
      }
      return o;
    }
    /* WALK: repeated roots start moving through the chord, with walk-ups and leading notes into each new bar */
    if (walk > 0.05) {
      const cyc = ['0', '5', 'o', 'b', '5'];
      let k = 0;
      for (let s = 0; s < N; s++) {
        const e = o[s];
        if (!e || e.ghost || e.ln || s % 16 === 0) continue;
        if (e.tone === '0' && r() < walk * 0.8) e.tone = cyc[++k % cyc.length];
      }
      (N > 32 ? [14, 30, 46, 62] : [14, 30]).forEach(s => {
        if (r() < walk) {
          o[s - 2] = o[s - 2] || (walk > 0.5 ? { tone: '5', len: 1 } : null);
          o[s] = { tone: walk > 0.6 ? 'b' : '5', len: 1 };
          if (s + 1 < N) o[s + 1] = { ln: 1, len: 1, slide: walk > 0.75 ? 1 : 0 };
        }
      });
    }
    /* PUSH: notes on the beat jump in a 16th early (anticipation), offbeat 8ths slip onto the 'e' */
    if (push > 0.05) {
      for (let s = N - 1; s >= 1; s--) {
        const e = o[s];
        if (!e || e.ln || e.ghost) continue;
        const prev = o[s - 1];
        if (s % 4 === 0 && (!prev || prev.ghost || !prev.acc) && r() < push * (s % 16 === 0 ? 0.5 : 0.8)) {
          o[s - 1] = { ...e, acc: 1 };
          o[s] = null;
        } else if (s % 4 === 2 && push > 0.45 && s + 1 < N && r() < (push - 0.45) * 1.4) {
          o[s + 1] = { ...e };
          o[s] = null;
        }
      }
      relen(o, 4);
    }
    return o;
  },
  lead(base, salt) {
    const P = S.players.lead,
      r = rng((P.rs || 1) + 131 + salt * 17),
      b = kn('lead', 'busy', 0.5),
      push = kn('lead', 'push', 0),
      vary = kn('lead', 'vary', 0.3);
    let o = base.map(e => (e ? { ...e } : null));
    const deg = e => e && (e.i != null || e.c != null || e.m != null),
      F = e => (e.c != null ? 'c' : 'i');
    /* v1.762+ CONFLICTS 15: a materialised shadow event carries an absolute pitch (m);
       VARY and BUSY move it the way they move a written note — to the next chord tone */
    const mStep = (e, bar, dir) => {
      const pcs = chordNotes(slotAt(bar), 48, true).map(q => ((q % 12) + 12) % 12);
      for (let q = e.m + dir; Math.abs(q - e.m) <= 6; q += dir) if (pcs.includes(((q % 12) + 12) % 12)) return q;
      return e.m;
    };
    /* VARY: bar 2 answers bar 1. Low: an exact repeat. Middle: the last note changes. High: the answer moves up or turns around.
       v1.483 every pair of bars (bars 3-4 of a 4-bar hook too; the dials used to stop after bar 2) */
    const N = o.length;
    const varied = !!(S.kn && S.kn.lead && S.kn.lead.vary != null); /* as dealt, bars 3-4 stay as the card made them */
    for (let q = 0; q + 32 <= N && !hookAirOn(); q += varied ? 32 : N) {
      const b1 = o.slice(q, q + 16),
        has1 = b1.some(Boolean),
        has2 = o.slice(q + 16, q + 32).some(Boolean);
      if (has1 && deg(b1.find(Boolean)) && !S.hookOne) {
        if (!has2 || vary < 0.2) for (let s = 0; s < 16; s++) o[q + s + 16] = b1[s] ? { ...b1[s] } : null;
        if (vary >= 0.2) {
          let last = -1;
          for (let s = q + 16; s < q + 32; s++) if (o[s]) last = s;
          if (last >= 0 && deg(o[last])) {
            /* the branch's random is drawn either way (stream preserved) */
            if (o[last].m != null) {
              const mv = pick(r, [-1, 1]);
              o[last].m = mStep(o[last], last >> 4, mv);
            } else {
              const mv = pick(r, [-1, 1, 2, -2]);
              o[last][F(o[last])] += mv;
            }
          }
          if (vary > 0.6) {
            const f0 = b1.find(Boolean),
              first = f0.m != null ? f0.m : f0[F(f0)];
            for (let s = q + 16; s < q + 32; s++)
              if (deg(o[s])) {
                if (o[s].m != null) o[s].m = vary > 0.8 ? Math.max(0, 2 * first - o[s].m) : mStep(o[s], s >> 4, 1);
                else {
                  const k = F(o[s]);
                  o[s][k] = vary > 0.8 ? Math.max(0, first - (o[s][k] - first)) : o[s][k] + (k === 'c' ? 1 : 2);
                }
              }
          }
        }
      }
    }
    /* BUSY: fewer, longer notes ... or grace notes and repeats */
    if (b < 0.5) {
      const t = (0.5 - b) * 2;
      let kept = 0;
      for (let s = 0; s < N; s++) {
        if (!o[s]) continue;
        if (kept && s % 8 !== 0 && (o[s].len || 1) < 2 && r() < t) {
          o[s] = null;
          continue;
        }
        kept++;
      }
      stretch(o, t > 0.5 ? 8 : 4);
    } else {
      const t = (b - 0.5) * 2;
      for (let s = 1; s < N; s++) {
        const e = o[s];
        if (!e || !deg(e) || o[s - 1]) continue;
        if (r() < t * 0.6) {
          const k = F(e);
          o[s - 1] = e.m != null ? { m: mStep(e, s >> 4, 1), len: 1 } : { [k]: e[k] + 1, len: 1 };
        }
      }
      for (let s = 0; s < N - 2; s++) {
        const e = o[s];
        if (e && deg(e) && (e.len || 1) >= 2 && !o[s + 2] && r() < t * 0.5) {
          const k = F(e);
          e.len = 2;
          o[s + 2] = e.m != null ? { m: e.m, len: 1 } : { [k]: e[k], len: 1 };
        }
      }
      relen(o, 6);
    }
    /* PUSH */
    if (push > 0.05) {
      for (let s = N - 1; s >= 1; s--) {
        const e = o[s];
        if (!e) continue;
        if (s % 2 === 0 && (!o[s - 1] || (o[s - 1].len || 1) < 2) && r() < push * 0.85) {
          o[s - 1] = { ...e };
          o[s] = null;
        }
      }
      relen(o, 6);
    }
    return o;
  }
};

/* v1.462 MADE FROM THE BASSLINE: the bass's tone (root, third, fifth, seventh...) becomes the chord degree the guitar or the strings play */
const BASS_DEG = { 0: 0, o: 0, l: 0, h: 0, L: 1, 2: 1, m: 1, 3: 1, 4: 2, d: 2, 5: 2, 6: 3, b: 3, 7: 3 };
function bassEv() {
  const B = (S.players.bass && S.players.bass.pat) || [],
    n = Math.max(64, B.length);
  return Array.from({ length: n }, (_, s) => B[s % (B.length || 1)]).map(e => (e && !e.ghost ? e : null));
}
function gtrFromBass(kind) {
  const B = bassEv(),
    q = Array(64).fill(null);
  for (let s = 0; s < 64; s++) {
    const e = B[s];
    if (!e) continue;
    let nx = s + 1;
    while (nx < 64 && !B[nx]) nx++;
    if (kind === 'chops') q[s] = { k: s % 16 === 0 ? 'R' : 'm', up: s % 2, v: s % 4 === 0 ? 0.95 : 0.75 };
    else
      q[s] = {
        k: 'n',
        ln: BASS_DEG[e.tone] ?? 0,
        len: Math.max(1, Math.min(4, nx - s)),
        up: s % 2,
        v: s % 4 === 0 ? 0.92 : 0.75
      };
  }
  return q;
}
/* v1.829 EIGHT CLASSIC STRING MOVES (Wim, 2026-12-14: "all of them"). Each card is one move, written over the 4-bar loop.
   ped notes are pedals (they stay through the chord changes, see hsPitchRaw); tr = a trill on that note; lean = the scale
   note above where the note lands (a suspension that resolves); creep / runup are ARTICULATION MARKS on a note
   (v1.880, replacing the old cr semitone offsets): the creep's last stretch lifts a half step off the pitch the
   note itself plays, and a run-up climbs four half steps into the marked note, counted back from the pitch it
   lands on — both figures are computed from the played pitch at play time, never resolved on their own;
   'arp' = the k-th note of the sounding chord; 'uni' = the bass note now, two octaves up. */
function strClassic(st, r) {
  const p = Array(64).fill(null),
    P = (s, o) => (p[s] = { t: 'line', len: 16, ...o });
  if (st === 'trill') {
    /* TRILL: the held note shakes with the note above at the peak — the last bar, or the last two */
    const i = r() < 0.3 ? 7 : 11,
      at = r() < 0.5 ? 48 : 32;
    P(0, { i, len: at, pk: 1, ped: 1 });
    P(at, { i, len: 64 - at, pk: 1, ped: 1, tr: 1 });
  } else if (st === 'sigh') {
    /* THE SIGH: once a bar, lean on the note above, then fall into the chord; every other bar a quicker sigh */
    const i = r() < 0.5 ? 9 : 11;
    for (let b = 0; b < 4; b++) {
      const k = b % 2 ? 4 : 8;
      P(b * 16, { i, len: k, lean: 1 });
      P(b * 16 + k, { i, len: 16 - k, slide: 1 });
    }
  } else if (st === 'seesaw') {
    /* SEESAW: the fifth and the note above it rocking slowly, half a bar each (or a bar each) */
    const k = r() < 0.5 ? 8 : 16;
    for (let s = 0, n = 0; s < 64; s += k, n++)
      P(s, n % 2 ? { i: 11, lean: 1, len: k, pk: 1, slide: 1 } : { i: 11, len: k, pk: 1, ped: 1, slide: n ? 1 : 0 }); /* the upper note is the scale step above, even where it rubs */
  } else if (st === 'creep') {
    /* CREEP: one held note carrying the CREEP mark — its last bar lifts a half step off its own
       played pitch (in the middle of the loop, then a plain bar home; or in the last bar, and
       home is the loop turning). The mark replaces the old separate cr notes (v1.880). */
    const i = r() < 0.3 ? 7 : 11;
    if (r() < 0.4) {
      P(0, { i, len: 48, pk: 1, ped: 1, creep: 1 });
      P(48, { i, len: 16, pk: 1, ped: 1, slide: 1 });
    } else {
      P(0, { i, len: 64, pk: 1, ped: 1, creep: 1 });
    }
  } else if (st === 'strarp') {
    /* STRING ARPEGGIO: the chord broken into steady 8ths, up and back down */
    const seq = r() < 0.5 ? [0, 1, 2, 3, 4, 3, 2, 1] : [0, 2, 1, 3, 2, 4, 3, 1];
    for (let s = 0; s < 64; s += 2) p[s] = { t: 'arp', k: seq[(s / 2) % 8], len: 2 };
  } else if (st === 'unison') {
    /* UNISON RIFF: the strings play the bassline itself, two octaves up, note for note */
    for (let s = 0; s < 64; s++) p[s] = { t: 'uni' };
  } else if (st === 'octlift') {
    /* OCTAVE LIFT: the held note jumps an octave for the last bar, then drops back as the loop turns */
    const i = r() < 0.5 ? 4 : 7;
    P(0, { i, len: 48, pk: 1, ped: 1 });
    P(48, { i: i + 7, len: 16, pk: 1, ped: 1 });
  } else if (st === 'chromup') {
    /* CHROMATIC RUN-UP: a held note, and the step-0 note carries the RUN-UP mark — the four
       half steps climb into it at the loop turn, counted back from the pitch it lands on
       (generated at play time by strRunup, v1.880). The CARD is retired from dealing
       (STR_SKIP — the corpus found the gesture at ~zero rate at phrase starts); the style
       stays here for the STYLE knob, where picking it is the player's own choice. */
    const i = r() < 0.3 ? 7 : 11;
    P(0, { i, len: 32, pk: 1, ped: 1, runup: 1 });
    P(32, { i, len: 28, pk: 1, ped: 1 });
  }
  return p;
}
/* STRINGS FROM THE HOOK (2026-12-17, Wim: "perhaps just use generated strings based on the hook?"). The lab's
   one timing number that follows his stars is strings starting INSIDE a sounding hook note (tools/lab/pairtime.py:
   1 / 3 / 28 % of the strings' starts at 4 / 3 / 2 stars or fewer), and the hook card decides most of it: for the
   long-note hooks hardly a library strings card stays clear. So two strings cards are built from the hook that is
   playing, and neither can start inside one of its notes:
     answer  CALL AND RESPONSE (2026-12-18): a phrase of its own in every gap after a hook phrase (a dotted quarter
             or more of silence), the call's rhythm and its contour turned over, ending open mid-loop and home at the end
     with    one held note under every hook phrase: it starts with the phrase's first note and ends with its last
     counter the counter melody (whole and half notes, by step, against the hook's direction: strCounter), with
             every note start moved off the hook's sounding notes: onto a hook start or into silence
     stabs   short chord stabs on the offbeats, only in the hook's gaps: one as the gap opens, one before the hook
             comes back when the gap is long enough
     run     silent until a hook phrase has ended, then a 16th run up that lands where the hook comes back (the two
             longest gaps of the four bars)
   The notes are chord notes ('ost' events: they follow the chords like every held strings note). hookOcc: per step
   of the 4 bars, 1 = a hook note starts, 2 = one is sounding, 0 = silence. Not covered: the hook's flourish at a
   phrase end and the band's own string hits, which are played, not written in the pattern. */
function hookOcc() {
  return talkOcc('lead'); /* the talk map (24b-talk.js): one reading of who speaks where */
}
/* STAGE 2: every derivation of a made-from-the-hook answer goes through the pair's own hook
   (50p-vlayer.js vlDerive: the lead layer that belongs to the answer's layer). Without B
   layers vlDerive is not there / does nothing, and this is strFromHook on the live hook,
   exactly as before. */
const strFromHookOwn = (kind, r, space, half) =>
  typeof vlDerive === 'function' ? vlDerive(() => strFromHook(kind, r, space, half)) : strFromHook(kind, r, space, half);
function strFromHook(kind, r, space, half, opt) {
  /* half: 'B' = the version bars 5-8 play (makeB); opt.notes caps an answer phrase (HOLDS, THEN ANSWERS) */
  const o = hookOcc(),
    q = Array(64).fill(null),
    rr = r || Math.random,
    turn = Math.floor(rr() * 3);
  if (!o.some(Boolean)) return q;
  const isB = half === 'B';
  if (kind === 'hold' || kind === 'trade') return strAnswerMix(kind, rr, isB);
  if (kind === 'shadow') return strShadow(o, isB, [0, 1, 2, 3]);
  if (kind === 'gram') return strGram(o, rr, isB, WIDE_OLD ? null : TALK_SPACE[space]); /* THE GRAMMAR ANSWERS (21d-hook-gram-live.js) */
  if (STR_HOOK_SEAT.includes(kind)) return strSeat(kind, o, rr, half === 'B', WIDE_OLD ? null : TALK_SPACE[space]);
  if (kind === 'answer') {
    /* CALL AND RESPONSE (Wim, 2026-12-18: the response played by the strings, replacing the long notes ANSWERS played,
       which lost his blind test). The hook calls, the strings answer in the gap it leaves with a phrase of their own:
       the call's rhythm (as much of it as fits the gap, from the first 8th after the hook stops to a 16th before it
       returns), its contour turned upside down (or, one deal in three, echoed a third lower), started from where the
       call ended. A response mid-loop ends open on the fifth (the question stays), the last one of the four bars comes
       home to the root. A gap shorter than a dotted quarter, or one no hook phrase came before, gets nothing. The notes
       are scale steps ('line' events, i counted from the key note near E4): one that would rub a chord note lands on
       the chord, a passing step that does not rub stays. */
    let DN = [[]];
    try {
      DN = dealNotes('lead', S.players.lead.pat, null);
    } catch (e) {
      quiet(e);
    }
    if (!DN || !DN.length) DN = [[]];
    const home = pcNear(S.key, 64),
      sci = m => {
        /* nearest scale index (0 = the key note near E4, 7 = an octave up) */
        let best = 0,
          bd = 99;
        for (let i = -7; i < 21; i++) {
          const x = home + SCALE[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7),
            dd = Math.abs(x - m);
          if (dd < bd) {
            bd = dd;
            best = i;
          }
        }
        return best;
      },
      top = st => {
        const ns = (DN[st % DN.length] || []).filter(isFinite);
        return ns.length ? Math.max(...ns) : null;
      },
      G = [];
    /* CALL, AIR, RESPONSE (24b-talk.js): with a spacing the answer is the call bar's own notes echoed back in the
       answer bar, on the same 16ths (Wim's ear: the invented phrase was "too busy", the echo of the hook's notes
       pleased): at most four notes a bar (the ones on the 8ths first), moved by whole octaves into the strings'
       lane, one deal in three a third lower; the last note open on the fifth when the answer ends mid-loop, home on
       the root when it ends the four bars. The hook rests outside its call bars (talkHookBar). */
    const T = !WIDE_OLD && TALK_SPACE[space];
    if (T) {
      const N = [];
      T.src.forEach((sb, k) => {
        let C = [];
        for (let s = sb * 16; s < sb * 16 + 16; s++) if (o[s] === 1 && top(s) != null) C.push([s - sb * 16, sci(top(s))]);
        if (C.length > 4) {
          const ev = C.filter(n => n[0] % 2 === 0);
          C = ev.length >= 2 ? ev : C;
          if (C.length > 4) C = C.filter((_, i) => i % 2 === 0).slice(0, 4);
        }
        /* ONE AND ONE (T.gap): the answer starts T.gap 16ths after the call's last note ends (on the 8th grid; in the
           call bar's own tail when the call ends early), keeps the call's spacing and ends with the answer bar. A call
           too long for what is left echoes its last notes (the longest tail that fits). */
        let off = T.ans[k] * 16;
        if (T.gap && C.length) {
          let e = -1;
          for (let s = sb * 16; s < sb * 16 + 16; s++) if (o[s]) e = s;
          if (e >= 0) while (e + 1 < 64 && o[e + 1] === 2) e++;
          let st = e + 1 + T.gap;
          st += st % 2;
          const W = (T.ans[k] + 1) * 16 - st;
          let j = 0;
          while (j < C.length - 1 && C[C.length - 1][0] - C[j][0] >= W) j++;
          C = C.slice(j);
          off = st - C[0][0];
        }
        C.forEach(([pos, i]) => {
          const s = off + pos;
          if (s < (T.ans[k] + 1) * 16) N.push([s, i - (turn === 1 ? 2 : 0)]);
        });
      });
      if (N.length < 2) return q;
      /* THE ANSWER STEP: bars 1-4 end open, bars 5-8 come home with the last answer bar turned upside down */
      if (isB) {
        const lb = Math.floor(N[N.length - 1][0] / 16),
          LB = N.filter(n => Math.floor(n[0] / 16) === lb),
          mean = Math.round(LB.reduce((x, n) => x + n[1], 0) / LB.length); /* mirrored in its own register */
        LB.forEach(n => (n[1] = 2 * mean - n[1]));
      }
      const mid = N.reduce((x, n) => x + n[1], 0) / N.length,
        sh = Math.round((5 - mid) / 7) * 7,
        goal = isB ? 0 : 4,
        lastI = N[N.length - 1][1] + sh;
      N.forEach(n => (n[1] += sh));
      N[N.length - 1][1] = goal + Math.round((lastI - goal) / 7) * 7;
      /* THE ANSWER STEP: the goal in an octave the strings' range keeps (clamped to -2, an open fifth became a sixth) */
      while (N[N.length - 1][1] < -2) N[N.length - 1][1] += 7;
      while (N[N.length - 1][1] > 12) N[N.length - 1][1] -= 7;
      N.forEach(([s, i], k) => {
        const barEnd = (Math.floor(s / 16) + 1) * 16,
          nx = k + 1 < N.length && N[k + 1][0] < barEnd ? N[k + 1][0] : Math.min(barEnd, s + 8);
        q[s] = { t: 'line', i: Math.max(-2, Math.min(12, i)), len: Math.max(1, (nx - s) * 0.9), resp: 1 };
      });
      return q;
    }
    for (let a = 0; a < 64; ) {
      if (o[a]) {
        a++;
        continue;
      }
      let b = a;
      while (b < 64 && !o[b]) b++;
      if (a > 0 && b - a >= 6) G.push([a, b]);
      a = b;
    }
    const lastGap = G.length ? G[G.length - 1] : null;
    /* THE ANSWER STEP: not every gap is answered (ansGapsPick, 24b-talk.js); the last one always */
    for (const [a, b] of ansGapsPick(G, rr)) {
      const isLast = a === lastGap[0] && b === lastGap[1],
        echo = (turn === 1) !== (isB && isLast);
      /* the call: the hook phrase that ends at a (back to a beat of silence or the pattern start) */
      let ps = a - 1,
        quietRun = 0;
      while (ps > 0 && quietRun < 4) quietRun = o[--ps] ? 0 : quietRun + 1;
      const call = [];
      for (let s = ps; s < a; s++) if (o[s] === 1 && top(s) != null) call.push([s, sci(top(s))]);
      if (!call.length) continue;
      const st = a + 1 + ((a + 1) % 2),
        end = b === 64 ? 64 : b - 1;
      if (end - st < 3) continue;
      /* the response's rhythm: the call's onsets shifted into the gap, at most five notes */
      let on = call.map(([s]) => st + (s - call[0][0])).filter(x => x < end - 1);
      if (on.length < 2) on = [st, st + 2, st + 4].filter(x => x < end - 1);
      on = on.slice(0, (opt && opt.notes) || ansWorld().notes);
      if (on.length < 2) continue;
      const c0 = call[0][1],
        cEnd = call[call.length - 1][1],
        start = cEnd + (cEnd > 4 ? -1 : 1),
        idx = on.map((_, k) => {
          const d = (call[Math.min(k, call.length - 1)][1] - c0) | 0;
          return echo ? start - 2 + d : start - d;
        });
      /* the phrase sits in the strings' lane: moved by whole octaves so its middle is near the A above the key note */
      const mid = idx.reduce((x, y) => x + y, 0) / idx.length,
        sh = Math.round((5 - mid) / 7) * 7;
      for (let k = 0; k < idx.length; k++) idx[k] += sh;
      /* the last note: open on the fifth mid-loop, home on the root at the end of the four bars */
      const goal = isB && isLast ? 0 : 4,
        lastI = idx[idx.length - 1],
        oct = Math.round((lastI - goal) / 7) * 7;
      idx[idx.length - 1] = goal + oct;
      /* the goal kept in the strings' range */
      while (idx[idx.length - 1] < -2) idx[idx.length - 1] += 7;
      while (idx[idx.length - 1] > 12) idx[idx.length - 1] -= 7;
      on.forEach((s, k) => {
        const i = Math.max(-2, Math.min(12, idx[k])),
          nx = k + 1 < on.length ? on[k + 1] : Math.min(end, s + 8);
        q[s] = { t: 'line', i, len: Math.max(1, (nx - s) * 0.9), resp: 1 };
      });
    }
  } else if (kind === 'counter') {
    /* a note on beats 1 and 3 of every bar; where that step falls inside a hook note it moves to the nearest step
       within an 8th that is a hook start or silent (later first), and is left out when there is none */
    for (let h = 0; h < 64; h += 8) {
      const s = [0, 1, 2, -1, -2].map(k => h + k).find(x => x >= 0 && x < 64 && o[x] !== 2 && !q[x]);
      if (s != null) q[s] = { t: 'cm', strong: h % 16 === 0, clear: 1 };
    }
  } else if (kind === 'stabs' || kind === 'run') {
    /* the hook's gaps a..b (silent steps), the wrap from the end of bar 4 into bar 1 counted as one gap's end */
    const G = [];
    for (let a = 0; a < 64; ) {
      if (o[a]) {
        a++;
        continue;
      }
      let b = a;
      while (b < 64 && !o[b]) b++;
      G.push([a, b]);
      a = b;
    }
    if (kind === 'stabs') {
      /* THE ANSWER STEP: stabs in some gaps, not all (ansGapsPick; every gap: 12 hand-overs per 8 bars) */
      for (const [a, b] of ansGapsPick(
        G.filter(g => g[1] - g[0] >= 4),
        rr
      )) {
        if (b - a < 4) continue;
        /* offbeat 8ths (the "and" of a beat): the first one a 16th or more after the hook stopped, and the last
           one that still leaves an 8th before the hook returns */
        const off = [];
        for (let x = a === 0 ? a : a + 1; x <= b - 2; x++) if (x % 4 === 2) off.push(x);
        if (!off.length) continue;
        q[off[0]] = { t: 'hit', v: 1 };
        if (b - a >= 10 && off.at(-1) - off[0] >= 4) q[off.at(-1)] = { t: 'hit', v: 0.85 };
      }
    } else {
      /* only gaps the hook comes back from (the end of bar 4 counts when the hook starts bar 1) */
      const R = G.filter(([a, b]) => b - a >= 6 && (b < 64 ? o[b] === 1 : o[0] === 1))
        .sort((x, y) => y[1] - y[0] - (x[1] - x[0]) || y[1] - x[1])
        .slice(0, 2);
      for (const [a, b] of R) {
        const n = Math.min(6, b - a - 2);
        for (let k = 0; k < n; k++) q[b - n + k] = { t: 'run', i: 13 - n + k };
      }
    }
  } else {
    /* a phrase starts on a hook note with a beat of silence before it (or the pattern's first note) and runs to
       its last sounding step; a phrase longer than a bar is bowed again on the hook note nearest each bar line */
    const C = [1, 2, 1, 0];
    let DN = [[]];
    try {
      DN = dealNotes('lead', S.players.lead.pat, null);
    } catch (e) {
      quiet(e);
    }
    if (!DN || !DN.length) DN = [[]];
    let k = turn,
      prev = null,
      s = 0;
    while (s < 64) {
      if (o[s] !== 1) {
        s++;
        continue;
      }
      let e = s + 1,
        quiet = 0;
      while (e < 64 && quiet < 4) quiet = o[e++] ? 0 : quiet + 1;
      const end = Math.max(s + 4, quiet >= 4 ? e - 4 : e);
      let st = s;
      while (st < end) {
        let nx = end;
        if (end - st > 20) for (let u = st + 14; u <= st + 20 && u < end; u++) if (o[u] === 1) {
          nx = u;
          break;
        }
        /* starting together with the hook, the note keeps its distance: of the chord notes between A3 and D6,
           the one farthest from every hook note it sounds with (a fifth is far enough, so it lands above or
           below the hook, whichever side has room); a tie goes to the note nearest the one before it, the first
           to the one nearest the strings' own middle. Lab, first version without this: the card's note trouble
           was 9.7 against the library's 5.3, all of it from starting a step away from the hook. */
        const slot = u => S.slots[Math.floor(u / 16) % S.slots.length] ?? 0,
          HP = [];
        /* every note the hook plays there: a chord hook (piano stabs, gospel rolls) spans two octaves */
        for (let u = st; u < nx; u++) if (o[u] === 1) for (const m of DN[u % DN.length] || []) if (isFinite(m)) HP.push(m);
        let c = C[k++ % 4];
        if (HP.length) {
          let best = -1;
          for (let x = -4; x < 8; x++) {
            const m = chordTone(slot(st), x) + 12,
              far = Math.min(7, ...HP.map(h => Math.abs(h - m))),
              sc = far * 10 - Math.abs(m - (prev ?? 72)) / 2;
            if (m >= 57 && m <= 86 && sc > best) {
              best = sc;
              c = x;
            }
          }
        }
        prev = chordTone(slot(st), c) + 12;
        q[st] = { t: 'ost', c, len: Math.min(64 - st, nx - st) * 0.95, far: 1 };
        st = nx;
      }
      s = Math.max(e, end);
    }
  }
  return q;
}
/* THE SEATS (stage 4, 24b-talk.js): an instrument answering in the hook's gaps, each in its own idiom. Gaps of a
   dotted quarter or more that ansGapsPick keeps (the last always, the others by the world's share, two bars apart);
   nothing on the step right before the hook returns. Bars 5-8 (isB): the last answer of the eight bars comes home.
   brass   BRASS STABS: one or two short chord stabs on the 16th before a beat (pushed: horns land ahead of the band),
           the second an 8th + a 16th later; the last stab of the eight bars falls (brassFall).
   keys    ORGAN STABS: two or three short chord stabs in the house 3-3-2 figure (a dotted 8th, a dotted 8th, an 8th)
           from the gap's first offbeat 8th (or its first 8th when no offbeat fits): on the offbeat 8ths alone a gap
           of a dotted quarter held one stab, heard as too sparse (v1.953).
   lick    GUITAR LICK: a single-note 16th lick on chord tones (bt, read on the chord that sounds), 16th, 16th, rest,
           16th, 16th from the first offbeat 16th; bars 1-4 end on the fifth, the last lick of bars 5-8 on the root.
   arp     SYNTH ARP: the chord broken up in 16ths from the first 8th of the gap, up and back down, at most half a bar;
           bars 1-4 end on the fifth, the last arp of bars 5-8 turns down to the root.
   Stabs are 'hit' events with short: 1 (a short chord in every world, no pad stretch); licks and arps are 'line'
   events with bt (a chord tone) and base 64 (from E4, the strings' bt read from 76). */
const SEAT_LICKS = [
  ['5', '7', '+R', '5'],
  ['R', '3', '5', '3'],
  ['3', '5', '7', '5']
];
const SEAT_ARP = ['R', '3', '5', '+R', '+3', '+R', '5', '3'];
function strSeat(kind, o, rr, isB, T) {
  const q = Array(64).fill(null),
    G = T ? talkSpaceGaps(T, o) : []; /* with a spacing every answer bar is answered (24b-talk.js) */
  if (T) {
    if (!G.length) return q;
    o = talkSpaceOcc(T, o);
  }
  for (let a = T ? 64 : 0; a < 64; ) {
    if (o[a]) {
      a++;
      continue;
    }
    let b = a;
    while (b < 64 && !o[b]) b++;
    if (b - a >= 6 && (a > 0 || b === 64)) G.push([a, b]);
    a = b;
  }
  const back = b => (b < 64 || T ? b : 64 + o.findIndex(x => x)) /* where the hook returns (the wrap counts) */,
    free = x => x < 64 && !o[x],
    picked = T ? G : ansGapsPick(G, rr);
  let last = [];
  picked.forEach(([a, b], gi) => {
    const end = back(b),
      isLast = gi === picked.length - 1,
      put = [];
    if (kind === 'brass') {
      const x1 = [...Array(Math.max(0, end - 2 - (a + 1)))].map((_, k) => a + 1 + k).find(x => x % 4 === 3 && x < 64);
      if (x1 == null) return;
      put.push([x1, { t: 'hit', v: 0.85, brass: 1, short: 1 }]);
      const x2 = x1 + 4;
      if (x2 <= end - 3 && free(x2) && !o[(x2 + 1) % 64]) put.push([x2, { t: 'hit', v: 1, brass: 1, short: 1 }]);
    } else if (kind === 'keys') {
      const span = [...Array(Math.max(0, end - 2 - (a + 1) + 1))].map((_, k) => a + 1 + k),
        x0 = span.find(x => x % 4 === 2 && x + 3 <= end - 2) ?? span.find(x => x % 2 === 0);
      if (x0 == null) return;
      [0, 3, 6].map(k => x0 + k).forEach(x => {
        if (x <= end - 2 && free(x)) put.push([x, { t: 'hit', v: put.length ? 0.8 : 0.95, short: 1 }]);
      });
    } else if (kind === 'lick') {
      const L = SEAT_LICKS[Math.floor(rr() * SEAT_LICKS.length)].slice(),
        x0 = [...Array(Math.max(0, end - 2 - (a + 1)))].map((_, k) => a + 1 + k).find(x => x % 2 === 1);
      if (x0 == null) return;
      const at = [0, 1, 3, 4].map(k => x0 + k).filter(x => x <= end - 2 && free(x));
      if (at.length < 2) return;
      const n = Math.min(at.length, L.length);
      L[n - 1] = isB && isLast ? 'R' : '5';
      for (let k = 0; k < n; k++) put.push([at[k], { t: 'line', bt: L[k], base: 64, len: 0.8, resp: 1, seat: 1, v: k === 0 ? 0.9 : 0.75 }]);
    } else if (kind === 'arp') {
      let x0 = a + 1 + ((a + 1) % 2);
      const at = [];
      for (let x = x0; x <= end - 2 && free(x) && at.length < 8; x++) at.push(x);
      if (at.length < 3) return;
      let A = SEAT_ARP.slice(0, at.length);
      if (isB && isLast) A = A.slice().reverse().map(x => x);
      A[A.length - 1] = isB && isLast ? 'R' : '5';
      at.forEach((x, k) => put.push([x, { t: 'line', bt: A[k], base: 64, len: 0.85, resp: 1, seat: 1, v: k === 0 ? 0.85 : 0.7 }]));
    }
    put.forEach(([x, ev]) => (q[x] = ev));
    if (put.length) last = put;
  });
  if (kind === 'brass' && isB && last.length) {
    const [x, ev] = last[last.length - 1];
    q[x] = { ...ev, fall: 1 };
  }
  return q;
}
/* THE ANSWER STEP (24b-talk.js): the hook's top pitch per step as a scale index (0 = the key note near E4) */
function strHookIdx() {
  let DN = [[]];
  try {
    DN = dealNotes('lead', S.players.lead.pat, null);
  } catch (e) {
    quiet(e);
  }
  if (!DN || !DN.length) DN = [[]];
  const home = pcNear(S.key, 64);
  return st => {
    const ns = (DN[st % DN.length] || []).filter(isFinite);
    if (!ns.length) return null;
    const m = Math.max(...ns);
    let best = 0,
      bd = 99;
    for (let i = -7; i < 21; i++) {
      const x = home + SCALE[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7),
        dd = Math.abs(x - m);
      if (dd < bd) {
        bd = dd;
        best = i;
      }
    }
    return best;
  };
}
/* SHADOWS THE HOOK: the hook's long notes doubled a third below (or a sixth below, per world), starting with them
   and held as long; never moved above the hook (the highest voice is the one the ear follows). Long = a quarter or
   more; a hook of short notes (most are) gives its dotted 8ths, else its 8ths on the 8th grid: the first length
   that finds four notes (minLen fixes it). Bars 5-8 (isB) swap the interval in their last two bars, so the last
   bars differ from bar 4. bars: the written bars it plays in. */
function strShadow(o, isB, bars, minLen) {
  const q = Array(64).fill(null),
    idx = strHookIdx(),
    third = ansWorld().third,
    N = [],
    len = s => {
      let l = 1;
      while (s + l < 64 && o[s + l] === 2) l++;
      return l;
    },
    ok = (s, L) => o[s] === 1 && bars.includes(Math.floor(s / 16)) && len(s) >= L && (L > 2 || s % 2 === 0),
    count = L => o.filter((_, s) => ok(s, L)).length,
    L = minLen || [4, 3, 2].find(x => count(x) >= 4) || 2;
  /* a chord hook (piano stabs, gospel rolls: two notes or more on most starts) is already harmonised: no shadow */
  const DN0 = (() => {
      try {
        return dealNotes('lead', S.players.lead.pat, null) || [];
      } catch (e) {
        quiet(e);
        return [];
      }
    })(),
    starts = o.map((x, s) => s).filter(s => o[s] === 1),
    chordy = starts.filter(s => ((DN0[s % (DN0.length || 1)] || []).filter(isFinite).length || 0) >= 2).length;
  if (starts.length && chordy * 2 > starts.length) return q;
  for (let s = 0; s < 64; s++) {
    if (!ok(s, L)) continue;
    const l = Math.min(8, len(s)) /* at most half a bar: a held shadow outlasts what the hook really plays */,
      i = idx(s);
    if (i == null) continue;
    const thr = isB && s >= 32 ? !third : third;
    N.push([s, i - (thr ? 2 : 5), l, thr ? 0 : 1, i - (third ? 2 : 5)]);
  }
  if (N.length < 2 && bars.length === 4) return q;
  if (!N.length) return q;
  const mid =
      N.reduce((x, n) => x + n[4], 0) /
      N.length /* the octave from the unswapped interval: bars 5-8 sit where bars 1-4 sit */,
    sh = Math.min(0, Math.round((5 - mid) / 7) * 7);
  N.forEach(
    ([s, i, l, six]) =>
      (q[s] = { t: 'line', i: Math.max(-2, Math.min(12, i + sh)), len: l * 0.95, resp: 1, shadow: 1, six })
  );
  return q;
}
/* HOLDS, THEN ANSWERS: WITH THE HOOK's held notes, and a short answer (the world's phrase, at most three notes) in
   the gaps ansGapsPick keeps. TRADES, THEN JOINS: the answer phrases, and in the last bar of the four (bars 7-8 in
   bars 5-8) the strings stop answering and shadow the hook instead: the two play together at the phrase seam. */
function strAnswerMix(kind, rr, isB) {
  const half = isB ? 'B' : null;
  if (kind === 'hold') {
    const q = strFromHook('with', rr),
      A = strFromHook('answer', rr, null, half, { notes: Math.min(3, ansWorld().notes) });
    for (let s = 0; s < 64; s++) {
      if (!A[s]) continue;
      for (let k = s; k >= 0; k--)
        if (q[k] && q[k].len && k + q[k].len > s) {
          q[k] = { ...q[k], len: Math.max(1, s - k - 0.5) };
          break;
        }
      q[s] = A[s];
    }
    return q.some(Boolean) ? q : Array(64).fill(null);
  }
  const join = isB ? [2, 3] : [3],
    A = strFromHook('answer', rr, null, half),
    J = strShadow(hookOcc(), false, join, 2),
    q = Array(64).fill(null),
    j0 = join[0] * 16;
  for (let s = 0; s < j0; s++) if (A[s]) q[s] = { ...A[s], len: Math.min(A[s].len, j0 - s) };
  for (let s = j0; s < 64; s++) if (J[s]) q[s] = J[s];
  return q;
}
function strFromBass() {
  const B = bassEv(),
    q = Array(64).fill(null),
    beats = [];
  for (let s = 0; s < 64; s++) if (B[s] && s % 4 === 0) beats.push(s);
  if (!beats.length) for (let s = 0; s < 64; s += 16) beats.push(s);
  beats.forEach((s, i) => {
    const nx = beats[i + 1] ?? 64,
      e = B[s] || {};
    q[s] = { t: 'ost', c: BASS_DEG[e.tone] ?? 0, len: Math.max(2, Math.min(16, nx - s)) * 0.95 };
  });
  return q;
}
