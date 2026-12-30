/* ---------- groove tools: 4-bar phrases, cards that fit, improvise, undo and A/B, morph, recorded knob moves, feel ----------
   Patterns are written as 2 bars (32 steps). patFor() turns them into a 4-bar phrase (64 steps) for playback:
   bar 3 repeats bar 1, bar 4 is bar 2 with an ending (fill, answer, pickup) from PHRASE. MORPH blends in a neighbour card first. */

/* ---------- 4-bar phrases ---------- */
const hash01 = n => {
  let x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const PHRASE = {
  drums(o, r) {
    const k = [0, 1, 1, 2, 3][Math.floor(r() * 5)],
      at = s => (o[48 + s] = o[48 + s] ? { ...o[48 + s] } : {});
    if (k === 3) {
      at(11).gh = 0.45;
      return;
    }
    if (k === 0)
      [
        [13, 0.35],
        [14, 0.5],
        [15, 0.7]
      ].forEach(([s, v]) => {
        at(s).gh = v;
      });
    else if (k === 1) {
      at(14).oh = 0.95;
      if (o[60]) delete at(12).k;
    } else {
      for (let s = 12; s < 16; s++) if (o[48 + s]) delete at(s).k;
      at(15).cp = 0.55;
    }
  },
  perc(o, r) {
    /* v1.757 CONFLICTS 17: balance() deletes perc cb/hi on steps where the guitar
       rings (k:'R'); this writer used to re-add hi/lo across bar 4 steps 8-15 with no
       reference to that ring map, undoing balance on exactly the steps it cleared.
       It respects the same ring map now. */
    const g = (S.players.chank && S.players.chank.pat) || [];
    for (let s = 8; s < 16; s++) {
      const gs = g.length ? g[(48 + s) % g.length] : null;
      if (gs && gs.k === 'R') continue;
      const e = (o[48 + s] = o[48 + s] ? { ...o[48 + s] } : {});
      if (s % 2 === 0) e[s % 4 === 0 ? 'hi' : 'lo'] = 0.5 + (s - 8) * 0.06;
    }
  },
  bass(o, r) {
    if (!o[60] && !o[61] && !o[62] && !o[63]) o[63] = { ap: '0', dir: -1, len: 1, v: 0.7 };
  },
  chank(o, r) {
    for (let s = 12; s < 16; s++) if (s !== 14) o[48 + s] = { k: 'd', up: s % 2, v: 0.7 };
  },
  keys(o, r) {
    if (!o[48 + 11]) o[48 + 11] = { len: 1, stab: 1, v: 0.6 };
  },
  lead(o, r) {
    /* the bar-4 lift of the shipped phrase-end stack (the v1.782 merge that briefly
       shared this job was deleted in v1.821 — see the note below PHRASE). */
    const vary = kn('lead', 'vary', 0.3);
    if (vary < 0.2 || S.hookOne) return;
    let last = -1;
    for (let s = 48; s < 64; s++) if (o[s]) last = s;
    if (last < 0) return;
    const e = { ...o[last] },
      k = e.c != null ? 'c' : e.i != null ? 'i' : null;
    if (k) {
      e[k] += vary > 0.6 ? 2 : 1;
      o[last] = e;
    } else if (vary > 0.6) o[last] = null;
  },
  hstr() {}
};
/* v1.821 the phrase-end merge is DELETED (it was v1.782's phraseEnd owner, held behind
   PEND_OLD as an audition). Wim judged pend-answer "both sound good" and the other three
   pend items played note-identical on both sides; v1.813 retired the items and kept the
   shipped five-writer stack as the default, and HANDOFF licensed deleting the merged
   path. What remains is exactly the stack that always shipped: hookAnswer's moves in
   24-generators.js, SHAPE's VARY, PHRASE.lead's lift above, phrase8Pat's bar-8 answer. */
/* the published phrase end (dead data for now): the assembled pattern's last hook
   onset and its length, kept on the player. Finding 12's other half — the corpus
   call-response retarget — will consume this instead of guessing where the phrase
   ends. phrase8Pat's bar-8 answer publishes pend8 the same way. */
const pendMark = (P, pat) => {
  let ls = -1;
  for (let s = Math.min(64, pat.length) - 1; s >= 0; s--)
    if (pat[s]) {
      ls = s;
      break;
    }
  P.pend = ls >= 0 ? { s: ls, l: pat[ls].len || 1 } : null;
};
/* SHAPE stage, build domain: the bar-4 writers' one entry. PHRASE[p]
   rewrites bar 4 of the assembled 64-step pattern (drum fill figures,
   perc hi/lo hits, bass approach stamp, chank down-strokes, keys stab,
   lead VARY lift). patFor is the funnel for dealt patterns (seeded by
   the card, skipped for noPhrase parts); vbBass (50-sequencer.js) routes
   its vamp line through the same entry with its own seed. */
function shapeBar4Pass(p, out, r) {
  PHRASE[p](out, r);
}
function patFor(p, which) {
  const P = S.players[p];
  let src = which === 'B' && P.patB ? P.patB : P.pat;
  if (!src) return [];
  const m = P.mor && P.mor.m > 0 ? P.mor : null,
    LP = kn(p, 'loop', 32),
    key = (which || 'A') + (m ? m.m.toFixed(2) : '') + 'L' + LP;
  const C = P._c || (P._c = {}),
    dsrc =
      (p === 'keys' || p === 'bass') && S.players.drums
        ? S.players.drums.pat
        : P.spec && P.spec.fromBass && S.players.bass
          ? S.players.bass.pat /* v1.462 a part made from the bassline follows it when the bass changes */
          : P.spec && P.spec.fromHook && S.players.lead
            ? S.players.lead.pat /* strings made from the hook: the same when the hook changes */
            : ansFitOn(p)
              ? which === 'B' && S.players.lead.patB && S.players.lead.patB.length
                ? S.players.lead.patB
                : S.players.lead.pat /* the answer fitter (24b-talk.js) reads the hook: made again when it changes */
              : null;
  if (C[key] && C[key].src === src && C[key].dr === dsrc && C[key].on === SYN('lock')) return shapeOut(p, C[key].out);
  let base = src;
  if (m && m.pat) base = src.map((e, s) => (hash01(s + ((P.rs || 1) % 97)) < m.m ? m.pat[s] || null : e));
  if (LP === 33) {
    /* REPEATS 2 BARS: the first two bars tile over the whole pattern (the
       knob value 33 keeps 32 meaning ALL BARS, as every saved groove has it) */
    const b0 = base.slice(0, 32);
    base = Array.from({ length: Math.max(64, base.length) }, (_, s) => {
      const x = b0[s % 32];
      return x && x.len ? { ...x, len: Math.min(x.len, 32 - (s % 32)) } : x;
    });
  } else if (LP < 32) {
    const b0 = base.slice(0, 32);
    base = b0.map((e, s) => {
      const x = b0[s % LP];
      return x && x.len ? { ...x, len: Math.min(x.len, LP - (s % LP)) } : x;
    });
  }
  if (base.length >= 64) {
    base = ansFit(p, fitPass(p, base), which);
    if (p === 'lead') pendMark(P, base);
    C[key] = { src, out: base, dr: dsrc, on: SYN('lock') };
    return shapeOut(p, base);
  }
  let out = Array(64);
  for (let s = 0; s < 32; s++) out[s] = base[s];
  for (let s = 0; s < 16; s++) {
    out[32 + s] = base[s];
    out[48 + s] = base[16 + s];
  }
  if (PHRASE[p] && !P.noPhrase) {
    shapeBar4Pass(p, out, rng((P.rs || 1) + 911));
  }
  if (p === 'lead') pendMark(P, out);
  const fo = ansFit(p, fitPass(p, out), which);
  C[key] = { src, out: fo, dr: dsrc, on: SYN('lock') };
  return shapeOut(p, fo);
}
/* PHASE 4b SHAPE FILLER (47h-shapefill.js): the hook's finished pattern, its pitches written for this groove's own
   scale and chords when SHAPEFILL_ON (cached against the chord track there); every other part passes through */
/* 2026-12-21 shapeFill decides itself: SHAPEFILL_ON for every card, or a card marked fill (the 50 grammar cards) */
const shapeOut = (p, out) => (p === 'lead' && typeof shapeFill === 'function' ? shapeFill(out) : out);
const dropCache = p => {
  if (S.players[p]) S.players[p]._c = null;
};
/* v1.762+ CONFLICTS 15: SHADOW HOOK MATERIALISATION. A hook made from the bassline
   (about 1 in 5) used to be derived live at playback (the PLAY.bass doubling branch and
   bassDerived), with its own busy/push/vary re-implementation in hookDials — so SHAPE's
   dials did nothing for it in the SHAPE path, and the two implementations drifted.
   Now the derivation runs ONCE, here, at generation time: walk the played bass pattern
   step by step, resolve each bass pitch with bassPitchAt (the sequencer's own code,
   shared verbatim), and write the shadow's notes as plain { m, len } events. The
   pattern then goes through SHAPE.lead like every other hook — one dial implementation
   for all hooks. Baked: the derivation itself (which steps, which octave, the smoother
   line and its post-lift memory). NOT baked: hkdNote's bar-4 lift (PLAY.lead applies it
   to lv events at playback, against the sounding chord), the lead
   len/oct knobs (playback applies them, as for written hooks) and the hookEvery gate
   (PLAY.lead still applies it per bar). Known edges, accepted: the LOOP 8 bar-8 bass approach, song-mode
   vamp chords and the bass-muted shadowOnly pass (in a strip-down the old live path
   still doubled a step-14 note the approach would have taken in a full pass) are
   playback-time states, so a materialised shadow does not follow them. */
function shadowMat() {
  const out = Array(64).fill(null);
  const H = hookOf(S.players.lead && S.players.lead.spec),
    k = (H && H.shadow) || 1;
  const BP = patFor('bass'),
    DP = patFor('drums');
  let cur = null /* the bass note sounding: { m, abs, len, glow } */,
    harm = null,
    callQ = null,
    lastM = null,
    lastAbs = -99,
    cs = 0;
  const hist = new Map();
  const up = (m, min) => {
    while (m < min) m += 12;
    /* the octave nearest the hook's last note, as in bassDerived's up() */
    const L = lastM != null && cs - lastAbs < 32 ? lastM : null;
    if (L != null) {
      while (m + 12 <= min + 14 && Math.abs(m + 12 - L) < Math.abs(m - L)) m += 12;
      while (m - 12 >= min - 5 && Math.abs(m - 12 - L) < Math.abs(m - L)) m -= 12;
    }
    return m;
  };
  const put = (s, m, len, vel) => {
    /* derived kinds carry lv: PLAY.lead applies hkdNote's bar-4 lift to them at
       playback, against the sounding chord (a flourish turnaround can change it) */
    out[s] = vel != null ? { m, len, v: vel, lv: 1 } : { m, len, lv: 1 };
    /* the old path's smoothing memory (HKD) held the post-lift note: keep the same
       memory here, lifted against the pattern chord */
    let lm = m;
    if ((s >> 4) % 4 === 3 && s % 16 >= 8) {
      const pcs = chordNotes(slotAt(s >> 4), 60, true).map(q => ((q % 12) + 12) % 12);
      for (let q = m + 1; q <= m + 5; q++)
        if (pcs.includes(((q % 12) + 12) % 12)) {
          lm = q;
          break;
        }
    }
    lastM = lm;
    lastAbs = s;
  };
  for (let s = 0; s < 64; s++) {
    cs = s;
    const bar = s >> 4,
      bs = s % 16;
    let ci = slotAt(bar),
      nci = slotAt(bar + 1);
    const hc = typeof halfCi === 'function' ? halfCi(bar) : null;
    if (hc != null) {
      if (bs >= 8) ci = hc;
      else nci = hc;
    } else if (!VB && S.chordRate !== 2 && typeof splitOld === 'function' && splitOld(bar % 4) && bs >= 8) {
      ci = nci;
      nci = SPLITNCI_OLD ? slotAt(bar + 2) : slotAt(bar + 1); /* SPLIT NEXT-CHORD FIX: as setCi (50-sequencer.js) */
    }
    const slot =
        ci === slotAt(bar) || (typeof splitBar === 'function' && splitBar(bar % 4) && bs >= 8) ? slotIx(bar, bs) : null,
      nslot = hc != null && bs < 8 ? null : slotIx(bar + 1, 0),
      e = BP[s];
    /* bassApproach's step-14 takeover (PLAY.bass calls it before BASS_NOW and the
       doubling, and returns): a plain short note at step 14 — or an empty step — is
       replaced by the generated approach when the chord changes, so the written note
       never sounds and the shadow neither follows it nor doubles the approach. The
       decision itself is the sequencer's own bassApproachTakes, asked with a bare
       step context, so the two can never drift apart */
    const taken =
      bs === 14 &&
      bassApproachTakes({ bs, s, bar, ci, nci, pat: () => BP, track: false, b: null, shadowOnly: false }, e);
    if (e && !taken) {
      /* the bass gives way: a dead note that lands on the clap is left out (as PLAY.bass) */
      let dropped = false;
      if (e.ghost) {
        const dr = DP[s];
        if (dr && (dr.cp || dr.sn)) dropped = true;
      }
      if (!dropped) {
        const bm = bassPitchAt(e, bs, ci, nci, slot, nslot);
        if (!e.ghost) {
          cur = { m: bm, abs: s, len: e.len || 1, glow: 0 };
          hist.set(s, bm);
          /* the doubling kinds shadow the bass note by note (SHADOW_DBL) */
          if (SHADOW_DBL.has(k) && !(k === 'stab' && s % 2)) {
            let sh = k === 'high' ? 24 : 12;
            while (bassRoot(holdCi()) + sh < (k === 'high' ? 69 : 57)) sh += 12;
            out[s] = { m: bm + sh, len: k === 'stab' ? 0.9 : Math.min((e.len || 1) * 0.8, 4) };
          }
        }
      }
    }
    if (SHADOW_DBL.has(k) || !cur || s - cur.abs > 32) continue;
    const B = cur;
    if (k === 'answer') {
      /* UPSTAIRS PUMP: the offbeat 8ths, where a pulse bass leaves its gaps */
      if (s % 4 === 2) put(s, up(B.m + 24, 69), 1.1);
    } else if (k === 'glow') {
      /* BASS GLOW: one long note when the bass moves */
      if (s - B.abs <= 1 && !B.glow) {
        B.glow = 1;
        put(s, up(B.m + 24, 64), Math.min(B.len, 16) * 0.95);
      }
    } else if (k === 'twinkle') {
      /* BASS TWINKLE: root, octave, fifth, octave in 16ths, the in-between ones softer */
      put(s, up(B.m + 24, 64) + [0, 12, 7, 12][s % 4], 0.7, s % 2 ? 0.55 : 0.85);
    } else if (k === 'third') {
      /* BASS HARMONY: a chord tone a third or so above the bass, on the 8ths, held not repeated */
      if (B.abs === s && s % 2 === 0) {
        const base = up(B.m + 24, 64),
          ch = CH[ci],
          pc = q => ((q % 12) + 12) % 12;
        let m = base + 3;
        if (ch) {
          const rp = S.key + ch.off,
            tones = ch.t.map(v => pc(rp + v)),
            c = [];
          for (let q = base + 2; q <= base + 9; q++) if (tones.includes(pc(q))) c.push(q);
          if (c.length) {
            const want = harm && s - harm.abs < 32 ? harm.m : base + 3.5;
            c.sort(
              (a, b2) =>
                Math.abs(a - want) - Math.abs(b2 - want) || Math.abs(a - base - 3.5) - Math.abs(b2 - base - 3.5)
            );
            m = c[0];
          }
        }
        const len = Math.min(8, Math.max(2, B.len));
        if (!(harm && harm.m === m && s < harm.end && s % 16 !== 0)) {
          harm = { m, abs: s, end: s + len };
          put(s, m, len * 0.92, s % 4 === 0 ? 0.8 : 0.68);
        } else harm.end = Math.max(harm.end, s + len);
      }
    } else if (k === 'gaps') {
      /* IN THE GAPS: on the 8ths where no bass note starts and the last one has ended */
      if (s % 2 === 0 && s - B.abs >= Math.max(1, Math.round(B.len)) && s - B.abs <= 8)
        put(s, up(B.m + 24, 66), 0.9, s % 4 === 0 ? 0.85 : 0.7);
    } else if (k === 'octpop') {
      /* OCTAVE POP: the bass note up high on every new bass note on the 8ths */
      if (B.abs === s && s % 2 === 0) put(s, up(B.m + 24, 62) + (s % 4 === 2 ? 12 : 0), 0.8);
    } else if (k === 'call') {
      /* BASS CALL: every second bar plays the bar before back, on the 8ths where the bass rests */
      if (bar % 2 === 1 && s % 2 === 0 && s - B.abs >= Math.max(1, Math.round(B.len))) {
        const bar0 = s - bs;
        if (!callQ || callQ.bar !== bar0) {
          const list = [];
          for (let a = bar0 - 16; a < bar0; a++) {
            const hm = hist.get(a);
            if (hm != null && hm !== list[list.length - 1]) list.push(hm);
          }
          callQ = { bar: bar0, list: list.slice(0, 4), i: 0 };
        }
        const cm = callQ.list[callQ.i];
        if (cm != null) {
          callQ.i++;
          put(s, up(cm + 24, 64), 1.8);
        }
      }
    } else if (k === 'echo') {
      /* BASS ECHO: the second half of every second bar repeats the bass of the half bar before */
      const em = bar % 2 === 1 && bs >= 8 ? hist.get(s - 8) : null;
      if (em != null) put(s, up(em + 24, 64), 0.9);
    }
  }
  return out;
}
/* re-deal the shadow hook when the bass it shadows changes (a new bass card, a bass
   reshape, a groove restore): the materialised pattern derives from the bass pattern */
function shadowRemat() {
  try {
    const H = hookOf(S.players.lead && S.players.lead.spec);
    if (H && H.shadow) regen('lead');
  } catch (e) {
    quiet(e);
  }
}

/* ---------- cards that fit what you already have ---------- */
const HOOK_FRESH = [
  'CHORD TOP',
  'ONE NOTE PUSH',
  'ONE NOTE STAB',
  'ONE NOTE GALLOP',
  'AND OF FOUR',
  'PUSH RIFF',
  'ANTICIPATE',
  'PUSHED STAB',
  'IN THE GAPS',
  'GAP RIFF'
];
const WARM_BASS = [
  'vabass',
  'plfm',
  'round',
  'steel',
  'moog',
  'taurus',
  'sub',
  'boogie',
  'sh101',
  'obx',
  'muted',
  'odyssey'
];
/* v1.424 HOOKS MADE FROM THE BASSLINE. The bass decides which fit: 'riff', 'pulse' or 'long' (held, dub, evolving); null when there is no bass
   to follow (none picked, muted, or fewer than four notes). pulse: ONE-NOTE PUMP and MOOG SEQUENCE; long: DUB HOLD and EVOLVING */
function bassGroup() {
  const B = S.players.bass;
  if (!(B && B.spec && !B.mute) || (B.pat || []).filter(e => e && !e.ghost).length < 4) return null;
  const st = bassStyle();
  /* bassStyle() already maps the old names (held = dub, pulse = one) */
  return ['one', 'moog'].includes(st) ? 'pulse' : ['dub', 'evolve'].includes(st) ? 'long' : 'riff';
}
const fromBass = c =>
  !!(c && c.f && (c.f.fromBass || c.f.fromHook || (c.p === 'lead' && c.f.hook != null && (hookOf(c.f) || {}).shadow)));
/* one card made from the bassline that fits the bass: not the one you are playing now, on a hook sound the other cards in the deal do not use */
function bassCard(g, used) {
  const cur = hookOf(S.players.lead && S.players.lead.spec),
    ids = HOOK_LIB.map((H, i) => i).filter(
      i =>
        HOOK_LIB[i].shadow &&
        !HOOK_LIB[i].own &&
        (HOOK_LIB[i].fits || ['riff']).includes(g) &&
        !(cur && cur.n === HOOK_LIB[i].n)
    );
  if (!ids.length) return null;
  const h = rnd(ids),
    H = HOOK_LIB[h],
    W = worldNow(),
    all = SOUNDS.lead
      .map(x => x[0])
      .filter(x => !WARM_SND.includes(x) && !LEAD_SKIP.includes(x)) /* v1.429; v1.780 LEAD_SKIP honoured too */,
    free = L => L.filter(x => all.includes(x) && !(used || []).includes(x)),
    pkPool = typeof packPool === 'function' ? packPool('lead') : null,
    pool =
      pkPool && free(pkPool).length && Math.random() < 0.85
        ? free(pkPool)
        : W && W.lead && free(W.lead).length && Math.random() < 0.75
          ? free(W.lead)
          : free(all),
    snd = rnd(pool.length ? pool : all);
  return {
    p: 'lead',
    rs: rint(),
    dens: 0.45,
    snd,
    f: {
      kind: 'riff',
      hook: h,
      hookN: H.n,
      stay: H.stay ? 1 : 0,
      reshape: H.reshape ? 1 : 0,
      kn: { echo: H.echo ?? 0.2 }
    },
    title: H.n,
    tags: H.tags || [],
    sub: (H.r || 'riff').toLowerCase() + ' · ' + H.d + ' · ' + (SOUNDS.lead.find(x => x[0] === snd) || [0, snd])[1]
  };
}
/* the picture of a card made from the bassline: what it plays over the first two bars of the bass, higher for higher chord tones */
function bassCardPat(H) {
  const T = { 0: 0, l: 0, L: 1, 2: 1, m: 2, 3: 2, 4: 3, d: 3, 5: 4, 6: 5, b: 5, o: 6, h: 7 },
    B = (S.players.bass && S.players.bass.pat) || [],
    k = H.shadow,
    at = s => {
      for (let i = s; i >= 0; i--) if (B[i] && !B[i].ghost) return T[B[i].tone] ?? 3;
      return 3;
    },
    on = s => B[s] && !B[s].ghost;
  return Array.from({ length: 32 }, (_, s) => {
    if (k === 'answer') return s % 4 === 2 ? { c: Math.min(7, at(s) + 2) } : null;
    if (k === 'twinkle') return { c: Math.min(7, at(s) + [0, 3, 2, 3][s % 4]) };
    if (k === 'glow') return on(s) ? { c: Math.min(7, at(s) + 2) } : null;
    if (k === 'echo') return s >= 24 && on(s - 8) ? { c: Math.min(7, at(s - 8) + 2) } : null;
    /* v1.463 */
    if (k === 'third') return on(s) && s % 2 === 0 ? { c: Math.min(7, at(s) + 3) } : null; /* v1.468 on the 8ths only */
    if (k === 'gaps') return s % 2 === 0 && !on(s) && !on(s - 1) ? { c: Math.min(7, at(s) + 2) } : null;
    if (k === 'octpop') return on(s) && s % 2 === 0 ? { c: Math.min(7, at(s) + (s % 4 === 2 ? 3 : 1)) } : null;
    if (k === 'call') {
      /* v1.477 in the second bar, on the 8ths where the bass rests, the bar before's notes one by one (at most four) */
      if (s < 16 || s % 2 || on(s) || on(s - 1)) return null;
      const gaps = [];
      for (let q = 16; q <= s; q += 2) if (!on(q) && !on(q - 1)) gaps.push(q);
      const notes = [];
      for (let q = 0; q < 16; q++) if (on(q)) notes.push(at(q));
      const i = gaps.length - 1;
      return i < 4 && notes[i] != null ? { c: Math.min(7, notes[i] + 2) } : null;
    }
    if (!on(s) || (k === 'stab' && s % 2)) return null;
    return { c: at(s) + (k === 'high' ? 1 : 0) };
  }).map((e, i, A) => {
    /* v1.513 card audit: bass-generated hooks inherited bassline leaps; smooth the contour to at most
       3 chord tones from the previous hook note, so the shadow sings instead of jumping with the bass */
    if (!e) return e;
    const prev = A.slice(0, i)
      .reverse()
      .find(q => q);
    if (prev && Math.abs(e.c - prev.c) > 3) e = { c: Math.max(0, Math.min(7, prev.c + (e.c > prev.c ? 3 : -3))) };
    return e;
  });
}
function previewPat(c) {
  /* v1.424 a card made from the bassline shows what it plays over the real bass */
  /* your own line in play has a card without a recipe (mineStart): its picture is what plays. Without this the redraw threw and WRITE did not open (2026-12-25) */
  if (!c.f) return (S.players[c.p] && S.players[c.p].pat) || Array.from({ length: 64 }, () => null);
  if (fromBass(c) && c.p === 'lead') return bassCardPat(hookOf(c.f));
  const P = S.players[c.p],
    keep = { spec: P.spec, rs: P.rs, dens: P.dens, bs: S.bassStyle, hk: S.hookKind };
  /* v1.847 a chord card is drawn (and scored by the dealer) with its OWN sound: the keys generator picks pads vs
     stab rhythms by the sound, and it used to read the sound playing now, so a pad card looked like the stab card
     next to it. KPREV_OLD keeps the old picture. */
  const kSnd = S.keysSound,
    kSwap = c.p === 'keys' && !KPREV_OLD && c.snd;
  if (kSwap) S.keysSound = c.snd;
  P.spec = c.f;
  P.dens = c.dens;
  if (c.p === 'bass') S.bassStyle = c.f.style;
  if (c.p === 'lead') S.hookKind = c.f.kind;
  /* v1.429 an arp card draws with its own arp settings */
  const kk = c.p === 'lead' && c.f.kind === 'arp' && c.f.kn ? (S.kn && S.kn.lead) || null : undefined;
  if (kk !== undefined) {
    S.kn = S.kn || {};
    S.kn.lead = { ...(kk || {}), ...c.f.kn };
  }
  let pat;
  try {
    pat = GEN[c.p](S.seed, c.dens, rng(c.rs));
  } catch (e) {
    pat = [];
  }
  if (kk !== undefined) {
    if (kk) S.kn.lead = kk;
    else delete S.kn.lead;
  }
  if (kSwap) S.keysSound = kSnd;
  P.spec = keep.spec;
  P.rs = keep.rs;
  P.dens = keep.dens;
  S.bassStyle = keep.bs;
  S.hookKind = keep.hk;
  /* v1.455 the card shows the pattern as it will play, fitted to the drums */
  return c.f && c.f.own ? pat : fitPass(c.p, pat);
}
const onsets = (pat, f) => {
  const o = new Set();
  (pat || []).forEach((e, s) => {
    if (e && (!f || f(e))) o.add(s);
  });
  return o;
};
const overlap = (a, b) => {
  if (!a.size) return 0;
  let n = 0;
  a.forEach(s => {
    if (b.has(s)) n++;
  });
  return n / a.size;
};
/* REDEAL ON RETURN (47d-redeal.js): while a return deal is scored, every layer already picked counts as reached, the
   later ones too, so the new cards fit the whole band and not only the layers before this step. Only true inside
   redealReturn's synchronous deal. */
let REACH_ALL = false;
/* the walk's order until 2026-12-23 (bass before chords): the TODAY items dealt from a seed were rated on it */
let WALKORD_OLD = false;
const WALK_WAS = ['style', 'drums', 'bass', 'keys'];
const reached = p => {
  if (WALKORD_OLD && !REACH_ALL && WALK_WAS.includes(p) && WALK_WAS.includes(WALK[S.walk.step])) return WALK_WAS.indexOf(p) < WALK_WAS.indexOf(WALK[S.walk.step]);
  const i = WALK.indexOf(p);
  return i < S.walk.step || (REACH_ALL && i !== S.walk.step && !!(S.walk.cur && S.walk.cur[p] && S.walk.cur[p].title));
};

/* v1.497 COHERENT DEALING (20-groove MIDI test): the dealer scored rhythm only, never pitch. dealNotes gives the
   approximate pitches a pattern will play (chord voicings for keys/guitar/strings, hookPitchOf for the hook), so
   fitScore can weigh half-step rubs against the parts already chosen, register lanes, a band density budget and
   (for the hook) whether the line is singable. Approximation is fine: it ranks candidates, it does not play them. */
function dealNotes(p, pat, cand) {
  const out = [];
  if (!pat || !pat.length) return out;
  const slots = S.slots && S.slots.length ? S.slots : [0];
  const keepSpec = cand && S.players[p] ? S.players[p].spec : undefined;
  if (cand && S.players[p]) S.players[p].spec = cand.f;
  /* v1.787: the guitar voice-leads from the last shape it PLAYED (gtrLast) — right for playback,
     wrong for a deal-time measure, which then depended on what happened to play before. The
     measure starts from a clean slate and leaves the playing voice-leading untouched. */
  const keepGtr = typeof gtrLast !== 'undefined' ? gtrLast : null;
  if (typeof gtrLast !== 'undefined') gtrLast = null;
  try {
    for (let s = 0; s < 64; s++) {
      const e = pat[s % pat.length];
      if (!e) {
        out.push([]);
        continue;
      }
      const ci = slots[Math.floor(s / 16) % slots.length] ?? 0;
      let n = [];
      try {
        if (p === 'keys') n = keysChord(ci, 60);
        else if (p === 'chank') {
          if (e.k === 'R' || e.k === 'r') n = gtrVoicing(ci); /* v1.721 the real shape */
          else if (e.ln != null) {
            const v = chordNotes(ci, 64);
            n = [v[e.ln % v.length] + 12 * Math.floor(e.ln / v.length)];
          }
        } else if (p === 'lead') n = [hookPitchOf(e, ci, s % 16)];
        else if (p === 'hstr') {
          /* v1.787: every string note here reads the lane lift from the groove itself, never
             from whatever the playing sequencer last left in S.strLift (lines and swells used
             to read the live value, so a deal-time measure changed with playback state) */
          const lift = S.strLift;
          S.strLift = !!(S.players.chank && S.players.chank.pat); /* wrongness-fixes: no mute in the lift (see PLAY.hstr) */
          try {
            if (e.t === 'line') n = [hsPitch(e, ci, ci)]; /* v1.880 written pitch only — marks are played figures, not exported pitches */
            else if (e.t === 'arp') {
              const cn = chordNotes(ci, 64);
              n = [cn[e.k % cn.length] + 12 * Math.floor(e.k / cn.length)];
            } else if (e.t === 'uni')
              n = []; /* v1.829 the unison riff is the bass's own notes, two octaves up: exported with the bass */
            else if (e.t === 'swell') n = strSwellNotes(ci);
            else if (e.t) n = strLane(strNotes(ci, kn('hstr', 'width', 0.3)));
          } finally {
            S.strLift = lift;
          }
        } else if (p === 'bass') {
          const nci = slots[(Math.floor(s / 16) + 1) % slots.length] ?? ci,
            push = !e.anch && (e.nx || (s % 16 === 15 && ['0', 'o', 'l'].includes(e.tone))),
            cc = e.anch ? wcOf(e, slots) : push ? nci : ci;
          let m;
          if (e.auto && !e.anch && e.tone != null && e.ap == null && !e.ln && e.lnTo == null)
            m = autoPin(autoW('bass', e, s % 16, slots), ci, s % 4 === 0 || !!e.kp); /* v1.848 AUTO ⚓ as it plays (kp: a card's safe pin) */
          else if (e.ap != null)
            m =
              bassRoot(push || s % 16 >= 12 ? nci : ci) +
              bassOff(e.ap, push || s % 16 >= 12 ? nci : ci) +
              (e.dir || -1);
          else if (e.ln) m = nci !== ci ? bassRoot(nci) - 1 : bassRoot(ci) + 11;
          else if (e.lnTo != null) m = bassRoot(ci) - 1;
          else if (e.tone != null) m = bassDn(e, bassRoot(cc) + bassOff(e.tone, cc));
          else m = bassRoot(cc) + (e.off || 0);
          if (!e.anch && (e.tone === '0' || e.tone === 'o'))
            m += slashDelta(cc, slotIx(Math.floor(s / 16) + (push ? 1 : 0), s % 16));
          n = [m + voiceOct('bass')];
        }
      } catch (err) {
        n = [];
      }
      out.push(n.filter(m => Number.isFinite(m)));
    }
  } finally {
    if (cand && S.players[p]) S.players[p].spec = keepSpec;
    if (typeof gtrLast !== 'undefined') gtrLast = keepGtr; /* v1.787 */
  }
  return out;
}
const dealMedian = notes => {
  const a = notes.flat().sort((x, y) => x - y);
  return a.length ? a[Math.floor(a.length / 2)] : null;
};
/* v1.732 SOUNDING-AWARE DEALING: dealNotes only sees onsets, so a held keys pad or string swell was
   nearly invisible to the dealer and hooks got dealt over a held half-step rub (worst groove: 48% of hook
   note-steps rubbing). dealSounding stretches each onset over its event length so fitScore can weigh the
   rub exposure the ear actually hears. RENDER 50 on v1.731: clash 3.43->3.12%, hook rub 7.71->6.09%,
   worst hook rub 41.7->20.0% (renders vary run to run; v1.730 sample was flat-to-worse on mean). */
const dealSounding = (notes, pat) => {
  const by = Array.from({ length: 64 }, () => []);
  for (let s = 0; s < 64; s++) {
    const e = pat[s % pat.length];
    if (!e || !notes[s] || !notes[s].length) continue;
    const len = Math.min(16, Math.max(1, Math.round(e.len || 1)));
    for (let q = s; q < Math.min(64, s + len); q++) by[q].push(...notes[s]);
  }
  return by;
};
/* v1.460 SHARPER DEALING: on top of each part's own fit, every card after the bass is weighed on two more things:
   rhythm (a guitar or string card that plays on the bass's 16ths fits less), and the band's busyness (a busy groove gets calmer cards,
   a sparse one livelier ones) */
/* Card tags: dealer scoring reads explicit tags, not card titles, so renaming a card cannot
   silently change dealing. Library cards carry their tags (HOOK_TAGS in 21-hook-library.js,
   BASS/GTR/STR/VIBE/MEM_TAGS in 46a-cards.js, generated once from the old title rules);
   TAG_RULES below is only the fallback for cards without tags (your own, generated ones).
   v1.743 BUG FIX: the rules used to test c.t, a field cards never had, so every 't' rule was
   dead — the hook cull, SPACE ARP demotion and the bass/strings/keys curation bonuses had
   not fired since v1.729 (the hook-cull ones never fired at all). The fallback now tests the
   title, and the explicit tables carry the intended tags, so curation scores as written. */
/* the three hook-cull lists, shared: soft (26) and mid (69) are disjoint, hard is both plus the extras */
const HOOK_CULL_SOFT = [
  'FRENCH CHOP',
  'BRASS FALL',
  'DUB STAB',
  'ORGAN STABS',
  'PARTY HITS',
  'HORN SHOTS',
  'GRIT LINE',
  'SKIP RIFF',
  'BELL ARP',
  'SOARING LINE',
  'GLIDE LINE',
  'BRASS LINE',
  'TALK BACK',
  'GAP FILLER',
  'SHOUT BACK',
  'STRING THEME',
  'SUNNY TUNE',
  'NIGHT MELODY',
  'ITALO MELODY',
  'OCTAVE LICK',
  'BLUES GRACE',
  'GLISS DROP',
  'SEVENTH SWING',
  'LONG RISE',
  'SLOW SIGH',
  'QUESTION ANSWER'
];

const HOOK_CULL_MID = [
  'SUNDAY BEST',
  'STARLIGHT',
  'ONE-TWO ANSWER',
  'SLOW SIGNAL',
  'PUSHED THIRDS',
  'DOTTED SPACE',
  'WHISTLE TUNE',
  'CHOP IT',
  'OCTAVE HICCUP',
  'STAMMER',
  'GLASS RAIN',
  'ROLL AND HOLD',
  'BASS SHADOW',
  'ONE NOTE PUSH',
  'MOTIF TWO',
  'MOTIF THREE',
  'AND OF FOUR',
  'PUSH RIFF',
  'PUSHED STAB',
  'IN THE GAPS',
  'TRESILLO',
  'OCTAVE PICKUP',
  'SEQUENCE',
  'ANTICIPATED ONE',
  'OCTAVE ANSWER',
  'BASS TWINKLE',
  'BASS ECHO',
  'PHILLY LINE',
  'MIRROR BALL',
  'VELVET ROPE',
  'SATIN STAIRS',
  'CHAMPAGNE$',
  'LAST DANCE',
  'WARM RIFF',
  'BRASS SWELL',
  'SLOW RIDE',
  'BASS HARMONY',
  'FILTER LOOP',
  'MEMORY PIANO',
  'FRENCH TOUCH',
  'CLUB STAIRS',
  'DISCO FILTER',
  'LOFT',
  'SALS',
  'MUTANT',
  'NIGHT BUS',
  'VELVET',
  'CHAMPAGNE',
  'DISCO STAIRS',
  'STRING ANSWER',
  'BASS CALL BACK',
  'HOUSE MEMORY',
  'CLUB ANSWER',
  'PHILLY',
  'UNDERGROUND',
  'MIRROR ANSWER',
  'SATIN ANSWER',
  'GROOVE ANSWER',
  'HOOK STAIRS',
  'SING BACK',
  'CALL HOME',
  'DISCO ANSWER',
  'NIGHT ANSWER',
  'NIGHT LINE',
  'DISCO LINE',
  'STRING LINE',
  'HOUSE LINE',
  'FRENCH LINE',
  'CLUB LINE'
];

const HOOK_CULL_EXTRA = [
  'ONE-TWO',
  'ANTICIPATED',
  'PUSHED HITS',
  'FUNK RIFF',
  'BASS ANSWER',
  'SPACE LEAD',
  'HEY CALL',
  'DISCO HOOK',
  'PUSH STAB',
  'BLEEP PAIRS',
  'AFTER THE BEAT',
  'THREE-NOTE',
  'MONTUNO',
  'ONE NOTE GALLOP',
  'MOTIF ONE',
  'ANTICIPATE$',
  'UPSTAIRS'
];
const rxOf = list => new RegExp(list.join('|'));
const TAG_RULES = [
  ['str-classic', 'title', /SWELL|STAB|HELD|SLOW BLOOM|HIGH HELD/],
  ['bass-melodic', 'title', /STRUT|FUNK|OCTAVE|AFTER THE KICK/],
  ['gtr-scratch', 'title', /SCRATCH|TIGHT 16THS|CHOP LINE/],
  ['bass-rhythm', 'title', /STRUT|FUNK|OCTAVE|AFTER/],
  ['str-counter', 'title', /COUNTER/] /* v1.751 HOLDS THE BASS is a deliberate insertion, not a counter card */,
  ['bass-written', 'title', /STRUT|FUNK|OCTAVE|WALKING|AFTER/],
  ['keys-piano', 'title', /PIANO|MEMORY|STATEMENT|GOSPEL/],
  ['keys-pad', 'title', /CHOIR|PAD/],
  ['gtr-ring', 'title', /RING|LAZY|THIRDS|POPS/],
  ['bass-sparse', 'title', /ONE|PUMP|HOLD/],
  [
    'hook-cull-hard',
    'title',
    rxOf([...HOOK_CULL_SOFT.filter(x => x !== 'GAP FILLER'), ...HOOK_CULL_MID, ...HOOK_CULL_EXTRA])
  ],
  ['hook-cull', 'title', rxOf(HOOK_CULL_MID)],
  ['hook-winner', 'title', /GOSPEL ROLLS|ITALO TRIPLETS|GAP CHOP|MOTIF FOUR|REPEAT AND LEAP|HIGH SHADOW/],
  ['hook-cull-soft', 'title', rxOf(HOOK_CULL_SOFT)],
  [
    'hook-arp-win',
    'title',
    /SLAP POPS|SPACE ARP|BROKEN ARP|DOWN ARP|PULSE ARP|TWO NOTE|FUNKY MELODY|GOSPEL FILL|ROLLED CHORDS/
  ],
  ['hook-space-arp', 'title', /SPACE ARP/],
  ['bass-tight-funk', 'title', /TIGHT FUNK/],
  ['hook-written', 'title', /LOFT|SOUL STAB|MUTANT|VELVET|PHILLY|HOUSE|FRENCH/],
  ['str-answer', 'title', /ANSWER|ECHO|STAB/],
  ['str-big-four', 'title', /HELD OCTAVES|^SWELL$|SWELL \+ DROP|SLOW BLOOM/],
  ['house-bass', 'title', /OFFBEAT|AFTER THE KICK|OCTAVE/],
  ['house-keys', 'title', /MEMORY|PIANO|STAB/],
  ['house-str', 'title', /STAB/],
  ['house-hook', 'title', /STAB|CALL|MOTIF/],
  ['keys-funk', 'titlesub', /CLAV|WURLI|FUNK|CALL AND REST/],
  ['str-stab-echo', 'exact', 'STAB + ECHO'],
  ['str-slow-bloom', 'exact', 'SLOW BLOOM']
];
/* v1.757 CONFLICTS 23: the explicit per-part tag tables carry cross-part tags
   (BASS_TAGS['moog'] held hook-cull-hard, STR_TAGS['held'] held bass tags...). Every
   hasTag call site today is part-gated, so they are inert — but any future un-gated
   call would fire them on the wrong part. cardTags now drops a tag whose prefix
   belongs to a different part than the card's own, so the assertion lives in the one
   place every tag read goes through. */
const TAG_PART = [
  ['bass-', 'bass'],
  ['hook-', 'lead'],
  ['str-', 'hstr'],
  ['gtr-', 'chank'],
  ['keys-', 'keys'],
  ['perc-', 'perc'],
  ['drum-', 'drums'],
  ['house-bass', 'bass'],
  ['house-keys', 'keys'],
  ['house-str', 'hstr'],
  ['house-hook', 'lead'],
  ['house-gtr', 'chank'],
  ['house-perc', 'perc']
];
const tagForPart = (tag, p) => {
  if (!p) return true;
  for (const [pre, owner] of TAG_PART) if (tag.startsWith(pre)) return owner === p;
  return true;
};
function cardTags(c) {
  if (c._tags) return c._tags;
  if (Array.isArray(c.tags)) return (c._tags = new Set(c.tags.filter(t => tagForPart(t, c.p))));
  const tags = new Set();
  if (typeof HOOK_FRESH !== 'undefined' && HOOK_FRESH.includes(c.title)) tags.add('hook-fresh');
  for (const [tag, field, re] of TAG_RULES) {
    const v = field === 'titlesub' ? (c.title || '') + (c.sub || '') : c.title || '';
    if (field === 'exact' ? v === re : re.test(v)) tags.add(tag);
  }
  return (c._tags = tags);
}
const hasTag = (c, tag) => cardTags(c).has(tag);
/* v1.848 PROGRESSIONS THAT FIT THE PARTS (Wim, 2026-12-15: "the pattern and the progression are interrelated").
   A chord card used to be scored against the chords already playing, never its own, so every progression looked the
   same to the dealer next to your bassline. Now a chord card is measured under ITS chords (fitScore swaps them in
   for the measure), and progFit adds what the parts already on the groove would do over them: the share of their
   notes that sit a half step from a chord note (a rub), plus half a point for each AUTO ⚓ note that would have to
   move. A part you wrote yourself (or locked) weighs more than three times as much (PROGFIT_OWN) — the dealer bends the chords to your line, not the
   other way round. */
const PART_OWN = q => {
  const P = S.players[q],
    w = S.walk && S.walk.cur && S.walk.cur[q];
  return !!(P && (P.lock || (w && w.sub === 'yours')));
};
let PROGFIT_OWN = 5; /* v1.848 measured: 3 → top-3 chord cards misfit -12%, 6 → -17%, 9 starts to thin chord variety */
function progFit() {
  const pl = S.players,
    slots = S.slots && S.slots.length ? S.slots : [0];
  let x = 0;
  for (const q of ['bass', 'lead', 'hstr']) {
    if (!reached(q) || !pl[q] || !pl[q].pat || pl[q].mute) continue;
    const pat = pl[q].pat,
      notes = dealNotes(q, pat, null);
    let n = 0,
      bad = 0;
    notes.forEach((ns, s) => {
      const ci = slots[Math.floor(s / 16) % slots.length] ?? 0,
        e = pat[s % pat.length];
      ns.forEach(m => {
        n++;
        if (rubsOn(m, ci)) bad++;
        else if (e && e.auto && !e.anch) {
          const w = autoW(q, e, s % 16, slots);
          if (w != null && Math.abs(w - m) % 12 !== 0) bad += 0.5;
        }
      });
    });
    if (n) x -= (PART_OWN(q) ? PROGFIT_OWN : 1.5) * (bad / n);
  }
  return x;
}
function fitScore(c, pat) {
  if (c && c.p === 'keys' && c.f && Array.isArray(c.f.chords) && c.f.chords.length) {
    const keep = [S.slots, S.slotBass, S.half];
    S.half = c.f.half || null;
    S.slots = c.f.chords.slice();
    S.slotBass = (c.f.slash || [null, null, null, null]).slice();
    try {
      return fitScoreIn(c, pat) + progFit();
    } finally {
      [S.slots, S.slotBass, S.half] = keep;
    }
  }
  return fitScoreIn(c, pat);
}
/* RECORD FIT stage 3 (2026-12-19, lane docs/handoffs/record-fit.md): three dealer rules from the corpus judge and the
   research, one table, each behind its own flag. Measured on 200 deals against 217 records' 8-bar sections
   (tools/lab/rfit3.py):
   harm  STRICT HARMONY for keys, guitar, strings: a share of their notes ON THE BEAT that are chord tones (the chord's
         own tones, its colour included) under T loses w per 10 points. Records 72-84 % (triad), dealt keys 69 / strings
         74; the judge's harmony measures carry its picks. A hook whose notes all sit in the key's pentatonic gets half
         the chord-rub weight (pentaW): a pentatonic melody may float over the chords.
   sync  WHOLE-GROOVE SYNCOPATION, not per part: the share of the band's starts off the beat (keys, guitar, strings,
         bass, hook, with the candidate) more than `free` from `mid` loses w per 10 points. Records 59 % (middle half
         52-67), dealt 65 %: Witek's inverted U, medium syncopation moves most.
   lock  INTERLOCK: of the 16ths where a pitched part starts, records have 41 % with one part alone and 27 % with three
         or more together; dealt 48 / 19 (the parts take turns too much, land together too little: keys with guitar 48
         against 65 %, shared pushes 22 against 39). Distance past `free` from those loses w per 10 points; the guitar's
         old penalty for starting with the bass waits while this rules.
   Not HOUSE (FRENCH): the MIDI corpus is not its target (Wim), as in stages D and E. Only when at least two other
   pitched parts are chosen (a band to fit). Flags: RFIT_HARM_OFF, RFIT_SYNC_OFF, RFIT_LOCK_OFF (tnResetAB: sync and lock
   on). HARM IS OFF: counted against the chord the app really plays (its colour included), keys / guitar / strings already
   sit on chord tones 86-92 % of their beat notes (200 deals); the judge's gap was its triad estimate, so the rule only
   moved deal noise. It stays reachable (RFIT_HARM_OFF = false) for a later look. The hook's half has its own flag,
   RFIT_PENTA_OFF, and is ON: Wim (2026-12-19, record-fit.md): the hook first, its clash against the chords scored with
   the looser rule, not ignored. */
let RFIT_PENTA_OFF = false /* the hook's looser rule: on (Wim, 2026-12-19: the hook first, its clash scored with the looser rule) */,
  RFIT_HARM_OFF = true /* off: measured inert, see above */,
  RFIT_SYNC_OFF = false,
  RFIT_LOCK_OFF = false;
const RFIT3 = {
  harm: { T: 80, w: 0.35, pentaW: 0.5 },
  sync: { mid: 60, free: 6, w: 0.35 },
  lock: { lone: 41, pile: 27, free: 6, w: 0.3 }
};
const rfit3On = k =>
  !(k === 'harm' ? RFIT_HARM_OFF : k === 'penta' ? RFIT_PENTA_OFF : k === 'sync' ? RFIT_SYNC_OFF : RFIT_LOCK_OFF) && S.world !== 'french' /* the Sound World, as SPREAD / HARM read it */;
/* every note of the hook in the key's pentatonic (major or minor by the scale's third) */
function rfitPenta(N) {
  const P = SCALE[2] === 4 ? [0, 2, 4, 7, 9] : [0, 3, 5, 7, 10];
  let n = 0;
  for (const ns of N || []) for (const m of ns || []) if (isFinite(m)) {
    n++;
    if (!P.includes((((Math.round(m) - S.key) % 12) + 12) % 12)) return false;
  }
  return n >= 3;
}
function rfit3Terms(p, mineN, pat, pitched) {
  const pl = S.players;
  let x = 0;
  if (pitched.length < 2) return 0;
  if (rfit3On('harm') && mineN) {
    const slots = S.slots && S.slots.length ? S.slots : [0];
    let on = 0,
      ok = 0;
    for (let s = 0; s < mineN.length; s += 4) {
      const ns = (mineN[s] || []).filter(isFinite);
      if (!ns.length) continue;
      const ci = slots[Math.floor(s / 16) % slots.length] ?? 0;
      if (!CH[ci]) continue;
      const ct = chordNotes(ci, 48, true).map(q => ((q % 12) + 12) % 12);
      for (const m of ns) {
        on++;
        if (ct.includes(((Math.round(m) % 12) + 12) % 12)) ok++;
      }
    }
    if (on >= 3) x -= (RFIT3.harm.w * Math.max(0, RFIT3.harm.T - (100 * ok) / on)) / 10;
  }
  if (rfit3On('sync') || rfit3On('lock')) {
    const grids = [onsets(pat), ...pitched.map(q => onsets(pl[q].pat))].map(g => new Set([...g].map(i => i % 64))),
      cnt = Array(64).fill(0);
    grids.forEach(g => g.forEach(i => cnt[i]++));
    let all = 0,
      off = 0;
    grids.forEach(g => g.forEach(i => {
      all++;
      if (i % 4) off++;
    }));
    if (rfit3On('sync') && all >= 12) {
      const o = (100 * off) / all;
      x -= (RFIT3.sync.w * Math.max(0, Math.abs(o - RFIT3.sync.mid) - RFIT3.sync.free)) / 10;
    }
    const st = cnt.filter(v => v > 0);
    if (rfit3On('lock') && st.length >= 8) {
      const lone = (100 * st.filter(v => v === 1).length) / st.length,
        pile = (100 * st.filter(v => v >= 3).length) / st.length,
        L = RFIT3.lock;
      x -= (L.w * (Math.max(0, Math.abs(lone - L.lone) - L.free) + Math.max(0, Math.abs(pile - L.pile) - L.free))) / 10;
    }
  }
  return x;
}
/* the register lane a bass candidate is scored against: null (no lane, the score NaN) everywhere except
   inside a judged bass redeal, whose mint (stepCandidates) and final re-score (stepRank) lend it 38 and
   restore it after (see there and 47i-rfit-parts.js). Wim (2026-12-21): the bass joins the judged redeal
   only — a first deal keeps scoring the bass exactly as it has since v1.722. */
let RFIT_BASS_LANE = null;
function fitScoreIn(c, pat) {
  const base = fitScore0(c, pat);
  if (!['bass', 'keys', 'chank', 'lead', 'hstr', 'perc'].includes(c.p) || !pat || !pat.length) return base;
  const pl = S.players,
    per = P => (P && P.length ? [...onsets(P)].length / Math.max(1, P.length / 16) : 0),
    mine = per(pat),
    parts = ['bass', 'keys', 'chank', 'perc', 'lead'].filter(
      p => p !== c.p && reached(p) && pl[p] && pl[p].pat /* FAULT HUNT 2026-12-15 (mute door 5a): no mute term — the fit comparison must not change when a part is muted */
    ),
    band = parts.length ? parts.reduce((a, p) => a + per(pl[p].pat), 0) / parts.length : 5;
  let x = 0;
  if ((c.p === 'chank' || c.p === 'hstr') && reached('bass') && pl.bass.pat) {
    const b16 = new Set([...onsets(pl.bass.pat)].map(i => i % 16)),
      m = [...onsets(pat)].map(i => i % 16);
    /* RECORD FIT stage 3 (interlock): records land the guitar ON the bass (61 % of its starts, dealt 51 %), so this
       guitar penalty waits while the interlock term below rules; the strings keep theirs (they answer) */
    if (c.p === 'hstr' || !rfit3On('lock')) x -= (c.p === 'hstr' ? 0.6 : 0.3) * (m.length ? m.filter(i => b16.has(i)).length / m.length : 0);
  }
  /* v1.497 (2) BAND DENSITY BUDGET: total pitched onsets a bar, not an average that never triggers. The 20-groove
     test averaged 3.4 pitched parts sounding per 16th with the hook buried (3.8 notes/bar against guitar 18.5).
     Over budget, busy cards lose; a thin band deals livelier ones. The hook is protected: it is never the part
     asked to thin out, the others make room for it. */
  const pitched = ['bass', 'keys', 'chank', 'lead', 'hstr'].filter(
      q => q !== c.p && reached(q) && pl[q] && pl[q].pat /* mute door 5a: no mute term */
    ),
    bandTotal = pitched.reduce((a, q) => a + per(pl[q].pat), 0),
    total = bandTotal + mine;
  /* the hook and the chank are exempt: the guitar IS the disco chank track, dense by purpose (Wim). The pressure
     to thin out falls on keys and strings, who make room for it */
  /* v1.513 card audit: ARP-role hooks are comping (up to 16 notes/bar), not melody; they count in the budget */
  const arpHook = c.p === 'lead' && c.f && hookOf(c.f) && hookOf(c.f).r === 'ARP';
  if ((c.p !== 'lead' || arpHook) && c.p !== 'chank' && total > 20)
    x -= 0.1 * (total - 20); /* v1.529 Wim: grooves try to do too much at once; budget 24->20 */
  /* v1.619 Wim: chord stabs stay when guitar plays */
  if (total < 13 && mine < 4 && c.p !== 'lead') x -= 0.05 * (4 - mine); /* hook space: sparse is not a fault */
  /* v1.505 PER-PART CEILINGS: the budget capped the total, not a part going wild (bass >9/bar in 8 of 50 grooves,
     keys >10 in 5, strings >10 in 3). The chank is exempt, dense by purpose. */
  const ceil = { bass: 11, keys: 8, hstr: 10, perc: 14 }[
    c.p
  ]; /* v1.533 perc restraint: hats/shaker carry, congas answer */
  if (ceil && mine > ceil) x -= 0.06 * (mine - ceil);
  /* v1.527 DEALER REWEIGHTED ON WIM'S 50 GROOVE RATINGS (mean 2.72, no 5-star dealt groove):
     bass density +0.26, hook-in-bass-gaps +0.24, keys density -0.14, clash ~0, stepwise -0.22, variation -0.24.
     Sergeant carries: present bass scores up. Keys leave room. Hooks may leap. */
  if (c.p === 'bass') x += 0.08 * Math.min(mine, 8) - (mine < 5 ? 0.15 * (5 - mine) : 0);
  /* v1.751 keys density is paid once, by the ceiling above (was also -0.05/note over 5 here) */
  /* v1.531 Wim: string patterns bad (used to be better), hook takes the rating down.
     Classic string gestures (swell/stab/held) deal first; line/counter-melody cards wait.
     Melodic hooks deal first; sparse one-note calls wait. */
  if (c.p === 'hstr')
    x += hasTag(c, 'str-classic') ? 0.2 : 0; /* v1.534 strings still not good; v1.762 the classic boost is cut to 0.2: at 0.55 the big swells crowded out every line the corpus says the worlds actually play */
  /* v1.532 Wim: bassline too much in the back, guitar more interesting.
     Melodic bass styles (strut/funk/octave with movement) deal first; ringing guitar figures
     (ring/lazy/thirds/pops) over pure scratch. */
  if (c.p === 'bass') x += hasTag(c, 'bass-melodic') ? 0.3 : 0; /* sequencer bass stays (Wim) */
  /* THE DENSE CHANK COUNTS (Wim, 2026-12-18: "I do like the dense chank"): the scratch cards lost 0.2 here and missed the
     ring cards' 0.3 in pickBonus, so TIGHT 16THS, SCRATCH and CHOP LINE sat half a point under the pack and were never
     dealt in 200 grooves. The penalty is gone and they get the ring cards' bonus. */
  /* v1.533 SHARED RHYTHM MOTIF: the band lands together on the and-of-2 / and-of-4 figure */
  if (['keys', 'chank', 'lead'].includes(c.p)) {
    const fig = new Set([6, 14, 22, 30, 38, 46, 54, 62]),
      my = [...onsets(pat)];
    if (my.length) x += 0.25 * (my.filter(s => fig.has(s)).length / my.length);
  }
  if (c.p === 'lead' && c.f && hookOf(c.f)) {
    x +=
      hookOf(c.f).r === 'MELODY' || hookOf(c.f).r === 'LINE'
        ? 0.3
        : hookOf(c.f).r === 'CALL'
          ? -0.25
          : hookOf(c.f).r === 'RIFF'
            ? -0.2
            : 0; /* v1.550 RIFF waits */
    /* v1.548 Wim: hook sound aligned with its pattern. Short-envelope sounds (stab/pluck) play
       stab/call/arp patterns; sustaining sounds (pad/lead/brass) play melody/line. Mismatch waits. */
    try {
      const P = typeof HOOK2 !== 'undefined' && HOOK2[c.snd],
        role = hookOf(c.f).r;
      if (P) {
        const short = (P.s != null && P.s < 0.35) || /stab|pluck|clav|piano|bell|kalimba|steel/.test(c.snd),
          long = (P.s != null && P.s > 0.55) || /pad|poly|strings|brass|horn|lead|sax|flute|breath/.test(c.snd);
        if (short && ['CALL', 'ARP', 'RIFF'].includes(role)) x += 0.4;
        if (long && ['MELODY', 'LINE'].includes(role)) x += 0.4;
        if (short && ['MELODY', 'LINE'].includes(role)) x -= 0.3;
        if (long && ['CALL', 'ARP'].includes(role)) x -= 0.3;
      }
    } catch (e) {
      quiet(e);
    }
  }
  /* v1.505 HOOK INTERLOCK, batch 2: the density reward is gone (records play 2.26
     notes/bar with rest bars; busy is not better).
     v1.751 ENGINE CONFLICTS 6/9: the gap payment is gone too. It was the same fact paid
     three times (here +0.8 for off-bass onsets, fitScore0 -1.6 for on-bass onsets, and the
     pool's gap weight), and it pointed the wrong way: the corpus says hooks land ON the
     bass's onsets (57% on Forget Me Nots; gaps measured chance-level), which is what
     FIT and GROWN already prefer. One policy now, everywhere: landings are good, rubs are
     policed by the rub terms below, not by onset avoidance. Bar 4 keeps its explicit
     landing reward: the band lands together at the phrase end. */
  if (c.p === 'lead') {
    /* v1.787: the presence/density reward is back (the pre-v1.737 terms) unless HOOKCORP_OLD */
    if (!HOOKCORP_OLD) {
      const mine = pat && pat.length ? onsets(pat).size / (pat.length / 16) : 0;
      x += 0.1 * Math.min(mine, 6);
      if (mine < 3) x -= 0.25 * (3 - mine);
    }
    if (reached('bass') && pl.bass.pat) {
      const bOn = onsets(pl.bass.pat),
        myOn = [...onsets(pat)];
      /* v1.522 HOOK+BASS PAIR: in bar 4 the hook and bass share a rhythm figure (the band lands together).
         Score the pair as a sentence, not two parts. */
      const bar4 = myOn.filter(s => s >= 48);
      if (bar4.length) x += 0.4 * (bar4.filter(s => bOn.has(s)).length / bar4.length);
    }
  }
  /* v1.497 (1) PITCH RUBS + (3) REGISTER LANES: a candidate whose notes sit a half step from a chosen part's notes
     (close register weighs full, across octaves a third) loses; so does one whose median pitch crowds another
     part's lane. Guitar against chords was 594 rub step-pairs in the test, 320 of them close. */
  if (['bass', 'keys', 'chank', 'lead', 'hstr'].includes(c.p)) {
    const mineN = dealNotes(c.p, pat, c),
      myMed = dealMedian(mineN);
    let lane = { keys: 64, chank: 70, lead: 74, hstr: 79 }[c.p];
    /* the bass has no lane of its own: only a judged redeal's mint lends it one (RFIT_BASS_LANE), so the
       whole score below runs for that redeal pool and nowhere else */
    if (lane == null && c.p === 'bass' && RFIT_BASS_LANE != null) lane = RFIT_BASS_LANE;
    if (myMed != null) x -= Math.min(0.35, 0.025 * Math.abs(myMed - lane));
    /* STAGE F: a hook card pays for its own leaps past one move in five and for a span past an octave */
    if (c.p === 'lead') {
      const K = hookContour(mineN);
      if (K)
        x -=
          HOOKSTEP.leapW * Math.max(0, K.leap - HOOKSTEP.leapFree) +
          HOOKSTEP.rngW * Math.max(0, (K.range - HOOKSTEP.rngFree) / 12);
    }
    /* v1.751 ENGINE CONFLICTS 9: the onset-pair rub term that stood here (-2.5) counted the
       sounding-rub fact a second time — every onset step of a held note is also a sounding
       step in the exposure term below. Rub is now paid exactly twice, for two different
       facts: sounding exposure (what actually rings together, below) and the chord rub
       after it (a note against the bar's chord, sounding or not). The register-proximity
       term stays: crowding a lane is a different fact from rubbing a note. */
    for (const q of pitched) {
      const other = dealNotes(q, pl[q].pat, null),
        oMed = dealMedian(other);
      if (myMed != null && oMed != null && Math.abs(myMed - oMed) < 6) x -= 0.3 * (1 - Math.abs(myMed - oMed) / 6);
    }
    /* sounding rub exposure: share of this card's sounding note-steps a half step from a sounding note
       of another part (held pads/swells included). The hook weighs most, it is the exposed melody. */
    try {
      const mineS = dealSounding(mineN, pat),
        othersS = pitched.map(q => dealSounding(dealNotes(q, pl[q].pat, null), pl[q].pat));
      let bad = 0,
        sounding = 0;
      for (let s = 0; s < 64; s++)
        for (const m of mineS[s]) {
          sounding++;
          if (
            othersS.some(by =>
              by[s].some(o => (Math.abs(m - o) % 12 === 1 || Math.abs(m - o) % 12 === 11) && Math.abs(m - o) <= 13)
            )
          )
            bad++;
        }
      if (sounding) x -= (c.p === 'lead' ? 3 : 1.5) * (bad / sounding);
    } catch (e) {
      quiet(e);
    }
    /* single-note parts also answer to the chord itself */
    if (c.p === 'lead' || c.p === 'hstr') {
      const slots = S.slots && S.slots.length ? S.slots : [0];
      let bad = 0,
        nn = 0;
      mineN.forEach((ns, s) =>
        ns.forEach(m => {
          nn++;
          if (rubsOn(m, slots[Math.floor(s / 16) % slots.length] ?? 0)) bad++;
        })
      );
      /* RECORD FIT stage 3: a pentatonic hook may float over the chords (Temperley's melodic-harmonic divorce): its
         chord rubs weigh half */
      if (nn) x -= (c.p === 'lead' && rfit3On('penta') && rfitPenta(mineN) ? RFIT3.harm.pentaW : 1) * 1.5 * (bad / nn);
    }
    if (['keys', 'chank', 'hstr'].includes(c.p)) x += rfit3Terms(c.p, mineN, pat, pitched);
  }
  /* v1.497 (4) A SINGABLE HOOK: stepwise motion and a motif that repeats (bar 2 echoing bar 1) score up. The test
     hooks moved stepwise only 40% of the time; the dealer never rewarded melody, only avoiding the bass. */
  if (c.p === 'lead') {
    const seq = dealNotes('lead', pat, c).map(ns => (ns.length ? ns[0] : null)),
      notes = seq.filter(m => m != null);
    if (notes.length > 2) {
      /* v1.751 the stepwise payment is gone: its own evidence said the opposite
         (v1.527 ratings: stepwise correlated -0.22 with stars; leaps have character) */
      const range = Math.max(...notes) - Math.min(...notes);
      if (range > 14) x -= 0.03 * (range - 14); /* a hook you can hum stays in a singable range */
      if (typeof rubsOn === 'function' && !rubsOn(notes[notes.length - 1], (S.slots || [0])[3] || 0))
        x += 0.15; /* phrase ends clear of a rub */
      const b1 = seq.slice(0, 16).filter(m => m != null),
        b2 = seq.slice(16, 32).filter(m => m != null);
      if (b1.length && b2.length) {
        const same = b2.filter((m, i) => b1[i] === m).length;
        x += 0.3 * (same / Math.max(b1.length, b2.length));
      }
    }
  }
  return base + x;
}
/* CHORDS BATCH 2 stage B: the keys anchor the bar (fitScore0 below, and the glue's pushes in 24b-talk.js) */
let KANCHOR_OFF = false;
function fitScore0(c, pat) {
  const on = onsets(pat),
    pl = S.players,
    ref = p => (reached(p) ? onsets(pl[p].pat) : new Set());
  if (c.p === 'bass') {
    if (!reached('drums')) return 0;
    const kick = onsets(pl.drums.pat, e => e.k),
      off = 1 - overlap(on, kick);
    return -Math.abs(off - 0.6);
  }
  /* v1.107 out of the way of the chord stabs: a hook on the very rhythm of the chords can't stand out (7 of 10 clashing test grooves).
     v1.751: the -1.6 bass-overlap term is gone — it paid the gap fact against fitScore (see the
     interlock note there); the shared policy is landings on the bass, not avoidance of it */
  if (c.p === 'lead') return -1.2 * overlap(on, ref('keys')) - (on.size > 10 ? 0.3 : 0);
  if (c.p === 'chank')
    return -overlap(
      onsets(pat, e => e.k === 'R' || e.ln != null) /* v1.108 single-note lines ring too */,
      ref('keys')
    );
  if (c.p === 'keys') {
    /* v1.737 half-diminished is turnaround spice: one iiø late in the loop is welcome,
       a loop built on it (or starting on it) still scores down */
    const hd = c.f.chords.map((i, k) => (CH[i].n === 'm7♭5' ? k : -1)).filter(k => k >= 0),
      bad = hd.length > 1 || hd[0] === 0 ? 1 : hd.length ? 0.15 : 0;
    /* v1.444 SYNERGY: stabs on the kick (off the one) fight the drums: chords that play between the kicks fit better (pads are left alone) */
    let onK = 0;
    if (reached('drums') && !SUSTAIN.has(keysKind())) {
      const k16 = new Set([...onsets(pl.drums.pat, e => e.k)].map(i => i % 16)),
        st = [...on].filter(i => i % 16 !== 0);
      onK = st.length ? st.filter(i => k16.has(i % 16)).length / st.length : 0;
    }
    /* CHORDS BATCH 2 stage B, THE BAR ANCHOR (KANCHOR_OFF): a chord landing with the bass on the one is no longer
       a clash. The rewritten bass plays beat one in nearly every bar, so the 0.8 bass term had made every rhythm that
       anchors the bar score lower: dealt LIVE stab cards played step 0 in 8 % of bars (their library 34 %, records
       62 %). Shared starts off the one still count, as before. Stab rhythms only: a held card or a pad keeps the old
       term, or the anchor would deal more beds (lab: HOUSE held cards picked 87 -> 108 of 200) against BEDS PER WORLD. */
    const bOn = ref('bass'),
      bOv =
        KANCHOR_OFF || bedCov(pat) >= BED.T
          ? overlap(on, bOn)
          : on.size
            ? [...on].filter(i => bOn.has(i) && i % 16 !== 0).length / on.size
            : 0;
    return (
      -bad -
      0.8 * bOv -
      1.2 * overlap(on, ref('lead')) -
      1.1 * onK /* v1.460 the bass weighs double: chords dealt to fit the bassline */
    ); /* v1.107 chords dealt after the hook leave its 16ths free */
  }
  if (c.p === 'perc')
    return -overlap(
      onsets(pat, e => e.hi || e.lo || e.cb),
      onsets(pl.chank.pat, e => e && e.k === 'R')
    );
  if (c.p === 'hstr') {
    const lead = reached('lead') ? onsets(pl.lead.pat).size : 0;
    return -(lead / 16) * (on.size / 16);
  }
  return 0;
}
/* deal: twelve candidates, the three that fit best plus one wild card */
/* v1.0 DEAL MEMORY: a layer does not deal a card you saw in its last 2 deals (when there is enough to choose from) */
/* v1.187 YOUR PICKS: the dealer remembers the cards you pick (pattern and sound, per layer) and deals them and their kind more often, marked ★ */
/* v1.719 YOUR PICKS, fixed: only the card you KEEP counts (the one still on the layer when you move on), not every card you tap to hear.
   Since v1.480 nothing was saved at all (pickRemember read the removed rateFull and threw), so phones dealt from an old, frozen set of
   audition taps. Those old counts move to dd_picks2 at 1 each, so an old favourite keeps a small nudge and nothing more. */
const PICKS_KEY = 'dd_picks2';
let _picks = null;
let PICK_PEND = {}; /* layer -> the card picked last; counted once, when you leave that layer with it still chosen */
function picksGet() {
  if (!_picks) {
    try {
      _picks = JSON.parse(localStorage.getItem(PICKS_KEY));
    } catch (e) {
      quiet(e);
    }
    if (!_picks) {
      _picks = {};
      try {
        const old = JSON.parse(localStorage.getItem('dd_picks') || '{}');
        Object.entries(old).forEach(([p, L]) => {
          _picks[p] = {};
          Object.keys(L || {}).forEach(k => (_picks[p][k] = 1));
        });
        localStorage.setItem(PICKS_KEY, JSON.stringify(_picks));
      } catch (e) {
        quiet(e);
      }
    }
  }
  return _picks;
}
function pickRemember(c) {
  if (!c || !c.p || c.mine || c.loop || c.none || c.p === 'bpm' || c.p === 'key' || c.p === 'pack') return;
  PICK_PEND[c.p] = c;
}
/* called when you leave a layer: the card still chosen there is the one you kept */
function pickCommit() {
  const P = picksGet();
  let changed = false;
  const yay = []; /* BAND B: parts whose kept card earns its ★ with this commit (title count 1 -> 2) */
  Object.entries(PICK_PEND).forEach(([p, c]) => {
    const cur = S.walk && S.walk.cur ? S.walk.cur[p] : null;
    if (!cur || cur.title !== c.title) return;
    const L = (P[p] = P[p] || {});
    [c.title, 'snd:' + c.snd].forEach(k => {
      if (!k) return;
      const was = L[k] || 0;
      L[k] = Math.min(9, was + 1);
      if (k === c.title && was === 1) yay.push(p);
    });
    changed = true;
  });
  PICK_PEND = {};
  /* BAND B: a ★ earned is the band's one celebration moment (Wim, 2026-12-13) */
  if (yay.length && typeof bandYay === 'function') yay.forEach(p => bandYay(p));
  if (changed)
    try {
      localStorage.setItem(PICKS_KEY, JSON.stringify(P));
    } catch (e) {
      quiet(e);
    }
}
/* v1.719 YOUR TASTE IS A NUDGE, NOT A VETO: picks and REVIEW stars together move a card at most +0.2 / -0.25.
   Before, a tapped card could get +0.6 and a starred one +0.4, more than the whole fit score, so the same few cards came back on a
   phone that was used a lot, clashing ones included (50-groove render: half-step clashes 3.0% fresh vs 6.1% on the phone). */
function pickPersonal(c) {
  const L = picksGet()[c.p];
  let x = L ? 0.04 * Math.min(3, L[c.title] || 0) + 0.03 * Math.min(3, L['snd:' + c.snd] || 0) : 0;
  try {
    const R = JSON.parse(localStorage.getItem('dd_review') || '{}'),
      slug = String(c.title)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
      rs = (R['sound:' + c.p + ':' + c.snd] || {}).stars,
      rp = (R['pattern:' + c.p + ':' + slug] || {}).stars;
    if (rs) x += (rs - 3) * 0.05;
    if (rp) x += (rp - 3) * 0.06;
  } catch (e) {
    quiet(e);
  }
  return Math.max(-0.25, Math.min(0.2, x));
}
/* v1.535 curation by ear, one table: pickBonus reads it as a nudge for scored cards, the insertion floor
   (dealInsert) reads it as a hard demotion for cards that bypass the ranking */
const DEAL_CUR = {
  lead: {
    tapekeys: -0.4,
    fmsax: -0.35,
    warmsax: -0.35,
    polystab: -0.35,
    minilead: -0.35,
    italosq: -0.35,
    warmbrass: 0.35,
    housepiano: 0.35
  },
  hstr: sndView('hstr', 'lean'),
  bass: sndView('bass', 'lean'),
  chank: sndView('chank', 'lean'),
  keys: sndView('keys', 'lean')
};
/* v1.778 CORPUS FIX: REST_P holds the per-world chances of resting a first,
   second and third bar of a dealt hook — expectations tuned to each sound world's record
   share of hook rest bars (live 45%, boogie 52%, italo 34%, cosmic 52%, french 55%,
   ny 50% of bars; the corpus medians include song-form bars, so the stamp aims a little
   under them). */
/* v1.787 HOOK RULES UNDONE (Wim, 2026-12-13). The 2026-12-13 corpus check showed the corpus
   "lead" is a guess in 63% of files (the highest part, or any GM synth-lead program), so its
   sparse hook numbers (2.26 notes/bar, ~50% rest bars, beat/offbeat grid) measured strings, pads
   and flutes, not hooks — and Wim wants busy arps and piano hooks, and rules the corpus out for
   feel. Four corpus-only hook rules are undone: the dealt rest-bar stamp (v1.738/v1.778), the
   grid-lock dealer bias (v1.778), the presence floor 2+/bar (back to 4+, v1.738), and the
   removed density reward (back, v1.737). HOOKCORP_OLD = true brings all four back (a deal-time
   change across deals, so no single-groove TODAY item). GROWN keeps its own ear-set thinning. */
var HOOKCORP_OLD = false; /* var: read by fitScore/dealQuotaFix at deal time */
const REST_P = {
  live: [0.88, 0.62, 0.45],
  boogie: [0.92, 0.7, 0.5],
  italo: [0.78, 0.42, 0.18],
  cosmic: [0.92, 0.7, 0.5],
  french: [0.95, 0.8, 0.55],
  ny: [0.92, 0.7, 0.5]
};
function pickBonus(c) {
  let x = 0; /* v1.719 the code's own curation only; your picks and stars are pickPersonal */
  /* v1.535 CURATION BY EAR (50 rated grooves x deal record): specific offenders demoted, winners boosted.
     Hook sounds TAPE KEYS/FM WARM SAX/POLY STAB/MINI LEAD/ITALO SQUARE 2.5-2.7; WARM BRASS/HOUSE PIANO 3.8-4.0.
     Strings JUNO/POLYSIX/SOLINA 2.5-2.9, STAB+ECHO 2.8; SOFT/HARP/SLOW BLOOM 3.6-3.8.
     Bass MOOG sound 2.4; FINGER P-BASS/DEEP SUB 3.6-3.7. Guitar WAH/ENVELOPE 2.8; PHASE 90 3.5. CHOIR PAD chords 2.8. */
  if (DEAL_CUR[c.p] && DEAL_CUR[c.p][c.snd]) x += DEAL_CUR[c.p][c.snd];
  if (c.p === 'hstr' && hasTag(c, 'str-stab-echo')) x -= 0.35;
  if (c.p === 'hstr' && hasTag(c, 'str-slow-bloom')) x += 0.3;
  /* v1.570 cull weakest half from dealing (archived hook-library-archive-v1569.js, recoverable):
     RIFF/CALL/ARP excess, counter/holds strings, choir/juno/polysix sounds wait behind.
     v1.751 ENGINE CONFLICTS 9: the RIFF/CALL/ARP -0.6 that stood here is gone — hook role is
     paid once, in fitScore (MELODY/LINE +0.3, CALL -0.25, RIFF -0.2), and capped structurally
     by the deal quotas; this was the third payment of the same fact.
     The bass style fact is likewise paid once, in fitScore (bass-melodic +0.3): the flat
     +0.25 for every bass, +0.15 bass-rhythm and +0.45 bass-written that stood here stacked
     to +1.15 for the single fact "written melodic bass style". Total effective now: +0.3. */
  if (c.p === 'hstr' && hasTag(c, 'str-counter'))
    x -= 0.25; /* v1.762 -0.8 -> -0.25: counter-lines are real corpus behaviour in philly/munich, and the -0.8 fought the countermel insertion below (it had to clear a floor its own tag had lowered). A mild wait stays (v1.570: counter cards rated low). */
  /* v1.576 rewrite batches: melodic bass + written piano deal first, weak comping waits */
  if (c.p === 'keys' && hasTag(c, 'keys-piano')) x += 0.3;
  /* v1.586 wild funky keyboard progression cards deal first */
  if (c.p === 'keys' && hasTag(c, 'keys-funk')) x += 0.4;
  if (c.p === 'keys' && hasTag(c, 'keys-pad')) x -= 0.3;
  /* v1.578 rewrite: ringing guitar + melodic bass first, scratch/one-note waits */
  if (c.p === 'chank' && (hasTag(c, 'gtr-ring') || hasTag(c, 'gtr-scratch'))) x += 0.3;
  if (c.p === 'bass' && hasTag(c, 'bass-sparse')) x -= 0.3;
  /* v1.607 Wim: remove 1-2 star hooks, 3-star no-comment remove, 3-star comment rewrite pending.
     v1.751 ENGINE CONFLICTS 9: the cull tiers are exclusive now. hook-cull-hard is DEFINED as
     soft+mid+extra, so a mid card used to collect -2 (hard) -0.6 (cull) -0.45 (soft) = -2.6 for
     one fact. One tier, one payment: hard -2, else cull -0.6, else soft -0.45. */
  try {
    if (c.p === 'lead' && hasTag(c, 'hook-cull-hard')) x -= 2;
    else if (c.p === 'lead' && hasTag(c, 'hook-cull')) x -= 0.6;
    else if (c.p === 'lead' && hasTag(c, 'hook-cull-soft')) x -= 0.45;
    /* v1.606 full hook rating: rewrite melodies 1-star, arp/stab/gospel winners */
    if (c.p === 'lead' && hasTag(c, 'hook-winner')) x += 0.35;
    /* v1.605 hook card stars: melodic lines weak, arp/stab/piano strong */
    if (c.p === 'lead' && hasTag(c, 'hook-arp-win')) x += 0.35;
  } catch (e) {
    quiet(e);
  }
  /* v1.603 restore interlock/density: dense lead penalised hard.
     v1.751 ENGINE CONFLICTS 8: this read c.notes, a field no card has ever had — dens was
     always 0 and all three terms were dead since v1.603. Density now comes from the card's
     own preview pattern (the onsets fitScore sees), cached on the card. Only the lead term
     survives: perc and keys density are already paid by fitScore's per-part ceilings, and
     one fact gets one term. */
  try {
    if (c.p === 'lead') {
      const dens = c._dens ?? (c._dens = onsets(previewPat(c)).size / 4);
      if (dens > 8) x -= (dens - 8) * 0.15;
    }
  } catch (e) {
    quiet(e);
  }
  /* v1.778 CORPUS FIX: hook grid lock. On the records 69-99% of hook onsets sit on the
     beat/offbeat 8th grid in every world; the app's hooks live on inner 16ths (measured
     57-89% on-grid once the render's phase is aligned, still 15-20 points under in philly,
     munich, garage and rink). A mild dealer bias toward grid-locked cards — a nudge in the
     score, never a rewrite of a written hook. */
  try {
    if (c.p === 'lead' && HOOKCORP_OLD) {
      const pv = previewPat(c);
      if (pv && pv.length) {
        let on = 0,
          ev = 0;
        pv.forEach((e, s) => {
          if (e) {
            on++;
            if (s % 2 === 0) ev++;
          }
        });
        if (on >= 4) x += Math.max(-0.1, Math.min(0.3, (ev / on - 0.6) * 0.75));
      }
    }
  } catch (e) {
    quiet(e);
  }
  /* v1.602 v1.601 stars: SPACE ARP/JUNO PLUCK/TIGHT FUNK concentration in 2-star grooves */
  try {
    if (c.p === 'lead' && hasTag(c, 'hook-space-arp')) x -= 0.5;
    if (c.snd === 'junopluck') x -= 0.4;
    if (c.p === 'bass' && hasTag(c, 'bass-tight-funk')) x -= 0.25;
  } catch (e) {
    quiet(e);
  }
  /* v1.593 beam-lite in real dealer: whole-combination bonus when bass+hook+strings already present */
  try {
    if (S.walk && S.walk.cur && S.walk.cur.bass && S.walk.cur.lead && (c.p === 'hstr' || c.p === 'keys')) x += 0.2;
  } catch (e) {
    quiet(e);
  }
  /* v1.580 rewrite: written hook lines deal first */
  if (c.p === 'lead' && hasTag(c, 'hook-written')) x += 0.35;
  if (c.p === 'hstr' && hasTag(c, 'str-answer')) x += 0.15;
  /* v1.536 Wim: string patterns sound alike and should follow the progression 1-on-1.
     Line pitches already snap to the sounding chord (hsPitch); the alike-ness is concentration:
     HELD OCTAVES/SWELL/SWELL+DROP/SLOW BLOOM were 34 of 50 deals. Cap the big four, lift the rest. */
  if (c.p === 'hstr') x += hasTag(c, 'str-big-four') ? -0.25 : 0.2;
  /* v1.537 Wim: not a lot sounded like disco house. In house worlds the genre grammar deals first:
     offbeat bass, piano/memory stabs, looped hook figures, stab strings. */
  if (S.world === 'french' || S.world === 'ny') {
    if (c.p === 'bass') x += hasTag(c, 'house-bass') ? 0.6 : 0; /* v1.565 house vibes missing */
    if (c.p === 'keys') x += hasTag(c, 'house-keys') ? 0.6 : 0; /* v1.565 house vibes missing */
    if (c.p === 'hstr') x += hasTag(c, 'house-str') ? 0.5 : 0;
    if (c.p === 'lead') x += hasTag(c, 'house-hook') ? 0.45 : 0;
  }
  /* v1.533 hook sound era-lock: a hook patch from the groove's era deals first */
  try {
    if (c.p === 'lead' && typeof HOOK2 !== 'undefined' && HOOK2[c.snd] && S.era)
      x +=
        (HOOK2[c.snd].era === 'c') === (S.era === 'disco')
          ? 0.45
          : -0.35; /* v1.534 hook sound not fitting, twice in comments */
  } catch (e) {
    quiet(e);
  }
  /* v1.517 TOP GROOVES (your REVIEW stars) moved to pickPersonal in v1.719 */
  return x;
}
/* Honesty batch: cards inserted after the ranking (memory chords, fresh hook, bass-made hook, HOLDS THE BASS,
   counter melody) used to bypass the scoring entirely, so demoted sounds and clashing patterns walked in
   unscored. Now an insertion is scored the same way as a dealt card and must clear a floor: no busy clash,
   no demoted sound, and a score within 0.6 of the card it replaces. Callers reroll a few instances and keep
   the best passing one; if none passes, the dealt card stays. */
function dealScore(c) {
  const pv = previewPat(c);
  c._fit = fitScore(c, pv);
  c._score = c._fit + pickBonus(c) + pickPersonal(c);
  if (busyClash(c, pv)) c._clash = 1;
  return c;
}
let DEALSAME_OLD = false,
  KPREV_OLD = false,
  KEEP2_OLD = false; /* v1.855 the two-keeper chord deal, kept reachable like DEALSAME_OLD */
/* the rhythm a card plays, as a string of onset steps over its first two bars */
function dealSig(c) {
  try {
    delete c._pv;
    delete c._feel;
    /* chord cards: the chords and how they feel in plain words, so two cards never read the same */
    if (c.p === 'keys' && c.f && Array.isArray(c.f.chords) && typeof cardFeel === 'function')
      return c.f.chords.join('.') + '|' + (c.f.rate || 1) + '|' + cardFeel(c);
    /* THE SEATS (2026-12-19): a card made from the hook is its way of answering; two ways are never twins. The rhythm of
       bars 1-2 alone called two answers that both wait for the hook's first gap the same card ('' and ''), and the twin
       rule swapped a seat for a library card the fitter never saw (GUITAR LICK -> LOFT STAB: 8 seat cards in 50 deals).
       SEATS_OFF = as before. */
    if (!SEATS_OFF && c.p === 'hstr' && c.f && c.f.fromHook) return 'hook|' + c.f.fromHook + '|' + (c.f.space || '');
    /* the FRESH grammar card (21d) is written on the spot: never a twin of a library card, and kept in its place */
    if (c.p === 'lead' && c.f && c.f.gram && c.f.hookEv) return 'fresh|' + c.f.gramForm + '|' + c.rs;
    const pv = previewPat(c) || [];
    /* chord cards: the rhythm AND the chords (other chords on the same rhythm are a real choice) */
    return (
      [...onsets(pv.slice(0, 32), e => Object.keys(e).some(k => e[k]))].sort((x, y) => x - y).join(',') +
      (c.p === 'keys' && c.f && Array.isArray(c.f.chords) ? '|' + c.f.chords.join('.') + '|' + (c.f.rate || 1) : '')
    );
  } catch (e) {
    return String(Math.random());
  }
}
function dealNoTwins(p, out, C, setSnd) {
  const live = c => c && !c.mine && !c.mem && !c.none,
    sigs = [],
    /* percussion: two cards that share four hits in five are the same card to the ear (2026-12-24); the other parts: the same rhythm exactly */
    near = (a, b) => {
      if (a === b) return true;
      if (p !== 'perc' || DEALMEM_OFF) return false;
      const A = new Set(a.split(',')),
        B = new Set(b.split(',')),
        both = [...A].filter(x => B.has(x)).length;
      return both / (A.size + B.size - both) >= 0.8;
    },
    twin = sg => sigs.some(x => near(x, sg));
  out.forEach((c, i) => {
    if (!live(c)) return;
    let sg = dealSig(c);
    if (twin(sg)) {
      if (p === 'perc' && !DEALMEM_OFF) for (let t = 0; t < 24; t++) C.push(card(p, true)); /* fresh candidates: the check used to give up when the 22 held no other rhythm */
      if (p === 'keys' && c.f && Array.isArray(c.f.chords)) {
        const heldUsed = out.map(o => o && o.f && o.f.heldN).filter(Boolean);
        for (let t = 0; t < 10 && sigs.includes(sg); t++) {
          const h = KEYS_HELD.filter(x => !heldUsed.includes(x.n)),
            useHeld = !SUSTAIN.has(c.snd) && h.length && t % 2 === 1;
          if (useHeld) {
            const x = keysHeldPick(h); /* ON THE BEAT (stage C) */
            c.f.own = x.own;
            c.f.ownLen = x.len;
            c.f.heldN = x.n;
          } else {
            delete c.f.own;
            delete c.f.ownLen;
            delete c.f.heldN;
            const l = keysDealL(c.snd);
            if (l != null) c.f.l = l;
          }
          /* a pad holds whole bars whatever its rhythm: a pad twin becomes a stab sound */
          if (SUSTAIN.has(c.snd)) {
            const used = new Set(out.map(o => o && o.snd)),
              st = SOUNDS.keys.map(x => x[0]).filter(x => !SUSTAIN.has(x) && !used.has(x) && !dealDemoted({ p, snd: x }));
            if (st.length && setSnd) setSnd(c, rnd(st));
          }
          if (c.f.kn && c.f.kn.push && !keysPushable(c.snd, c.f.l)) delete c.f.kn.push;
          sg = dealSig(c);
        }
      } else {
        const titles = new Set(out.map(o => o && o.title)),
          snds = new Set(out.filter(o => o && o !== c).map(o => o.snd)),
          cands = C.filter(
            x => x && !out.includes(x) && !titles.has(x.title) && !snds.has(x.snd) && !twin(dealSig(x))
          ),
          rep0 = dealInsert(cands, c, true); /* must: a detected twin never stays silently (fault hunt 2026-12-15) */
        let rep = rep0;
        /* SCALE DEAL stage 2 (a twin the new scale dice exposed: perc, every other-sound candidate clashing): before a
           detected twin stays, a candidate on a sound already in the deal may replace it (a different pattern is still
           not a twin) */
        if (!rep)
          rep = dealInsert(
            C.filter(x => x && !out.includes(x) && !titles.has(x.title) && !twin(dealSig(x)) && x.snd !== c.snd),
            c,
            true
          );
        if (rep) {
          out[i] = rep;
          sg = dealSig(rep);
        }
      }
    }
    sigs.push(sg);
  });
}
const dealDemoted = c => ((DEAL_CUR[c.p] || {})[c.snd] || 0) <= -0.3;
function dealInsert(cands, replaced, must) {
  /* RECORD FIT on the hook deal (47g-rfit-hook.js) re-ranks the library cards only: the floor an inserted card (GROWN,
     made from the bass) must clear is the replaced card's score without the judge's move, as before */
  const floor0 = ((replaced && replaced._score) ?? 0) - ((replaced && replaced._rfitAdd) || 0) - 0.6;
  const pick = (floor, demoted) => {
    let best = null;
    for (const c of cands) {
      if (!c || (!demoted && dealDemoted(c))) continue;
      dealScore(c);
      if (c._clash || c._score < floor) continue;
      if (!best || c._score > best._score) best = c;
    }
    return best;
  };
  let best = pick(floor0, false);
  if (!best && must) {
    /* FAULT HUNT 2026-12-15: dealNoTwins detected a twin and every replacement
       was gated out (score floor / demote / clash), so the twin silently stayed
       (italo seed-202: a lead twin and a strings twin in one deal). A detected
       twin must never stay silently: relax the score floor stepwise, then the
       demote gate (a taste ranking, never a clash), and say so in the console.
       Deterministic: same candidates, same order, no draws. Callers that pass
       no `must` (dealPass's insertions) keep the strict behaviour — there, no
       insertion is a legitimate answer. */
    for (const f of [floor0 - 0.6, floor0 - 1.4, -Infinity]) {
      best = pick(f, false);
      if (best) break;
    }
    if (!best) best = pick(-Infinity, true);
    if (best) console.warn('[dealNoTwins] twin replaced via fallback:', replaced && replaced.title, '->', best.title);
    else console.warn('[dealNoTwins] twin stays: every candidate clashes:', replaced && replaced.title);
  }
  return best;
}
/* DEAL stage pass (Tier 3 stage 2): the whole dealer for one part in ONE
   pass, with a fixed internal order — (1) candidates, (2) selection,
   (3) insertions, (4) guarantees, (5) sounds, (6) no-twins, (7) names,
   (8) re-score + best-first rank. Every dealt card in the app comes
   through here (the walk, the cards screen, REVIEW, TODAY). The stage's
   generation funnel feeds step 1: card() (46a-cards.js) mints the specs
   and previewPat materialises their patterns via GEN (24-generators.js)
   — hookShape/hookAnswer, the grown hooks, shadowMat and gtrFromBass all
   run inside that funnel, and patFor/makeB assemble the chosen card when
   it is applied (regen). The stage's helpers and data stay where they
   were (fitScore family, dealScore, dealInsert, dealNoTwins here;
   dealQuotaOk/dealQuotaFix and grownCard in 47b-hookfit.js; busyClash in
   50c-synergy.js), exactly as FEEL's data stayed in this file. Keeper
   flags branch inside the steps that own them (HOOKCORP_OLD in step 4,
   KEEP2_OLD in step 4, DEALSAME_OLD in step 6), both behaviours
   preserved. The step bodies are the pre-merge dealer statements
   verbatim and in the same order, so the random-draw sequence through a
   deal is unchanged: for the same random stream the deal is identical. */
/* SUSTAIN MATCH (basics audit Check C, 2026-12-16): the strings patches split
   by what a LINE note does after the bow — the audit's table, from the patch
   sources (44f STRP, the hs voice, the Plaits strings): sustaining voices
   honour the written length; the decaying ones ignore it and die on their own
   envelope (seconds: pizz .45, spicc .37, marimba 1.1, celesta 1.4, harp 2.2,
   glass 2.5). A card is sustained-class by its written length profile: at
   least half of its line/swell/ost steps are notes of 8+ steps (the audit's
   classifier, ported 1:1). */
const STR_SUSTAINING = sndList('hstr', 'sus'),
  STR_DECAYING = sndList('hstr', 'decay');
function strCardClass(pat) {
  if (!pat || !pat.length) return 'no-line';
  let held = 0,
    long = 0,
    maxLen = 0,
    cm = 0;
  for (const e of pat) {
    if (!e) continue;
    if (e.t === 'cm') cm++;
    if (e.t === 'line' || e.t === 'swell' || e.t === 'ost') {
      const l = e.len || 0;
      held += l;
      if (l > maxLen) maxLen = l;
      if (l >= 8) long += l;
    }
  }
  if (cm) return 'countermelody';
  if (!held) return 'no-line';
  const share = long / held;
  if (share >= 0.5) return 'sustained';
  if (share <= 0.1 && maxLen <= 6) return 'articulated';
  return 'mixed';
}
/* HOOK x STRINGS BY THE CARD (2026-12-17, Wim: clashes "solved by dealing compatible cards"). Every hook card
   carries `av`: the strings cards measured to get in its way, in notes (they rub or crowd it) or in timing (they
   start inside its notes). tools/cards: pair-matrix.json -> convert.mjs -> avoid-to-app.py -> data/hooks.json.
   On the strings step an avoided card goes to the back of the deal, like a busy clash (shown only when fewer than
   four cards fit); the same on the hook step when the strings were chosen first. Wim rated both 2026-12-18
   (export docs/listening/today-2026-12-18-v1.914.txt: str-pair-avoid a strong win, the hook-made cards three wins
   of five), so both are ON. */
let ANSWERS_OLD = false; /* CALL AND RESPONSE (2026-12-18): true = the answer phrase card is not dealt (as before) */
/* the strings cards made from the hook (strFromHook): name, the card's line, short = stabs or runs (any strings
   sound fits; the long-note kinds take a sound that holds) */
const STR_HOOK = {
  answer: { n: 'ANSWERS THE HOOK', d: 'a phrase back in every gap your hook leaves' } /* call and response, 2026-12-18 */,
  with: { n: 'WITH THE HOOK', d: 'under each hook phrase' },
  counter: { n: 'COUNTERS THE HOOK', d: 'a slow line by step, moving against your hook' },
  stabs: { n: 'STABS IN THE GAPS', d: 'offbeat stabs only where your hook is silent', short: 1 },
  run: { n: 'RUNS BACK TO THE HOOK', d: 'silent, then a run up to where your hook returns', short: 1 },
  /* THE ANSWER STEP (2026-12-18, stage 3, 24b-talk.js) */
  hold: { n: 'HOLDS, THEN ANSWERS', d: 'a long note under your hook, a short answer in some gaps' },
  shadow: { n: 'SHADOWS THE HOOK', d: "your hook's long notes, a third or a sixth below" },
  trade: { n: 'TRADES, THEN JOINS', d: 'answers your hook, then plays with it at the end' },
  /* THE SEATS (stage 4): a seat plays its own sound */
  brass: { n: 'BRASS STABS', d: 'horn stabs answer your hook in its gaps', short: 1, snd: 'pbrstab', sndN: 'BRASS STAB' },
  keys: { n: 'ORGAN STABS', d: "organ stabs on the offbeats in your hook's gaps", short: 1, snd: 'porgstab', sndN: 'ORGAN STAB' },
  lick: { n: 'GUITAR LICK', d: "a single-note guitar lick in your hook's gaps", short: 1, snd: 'pgtrlick', sndN: 'GUITAR LICK' },
  arp: { n: 'SYNTH ARP', d: "the chord broken up in 16ths in your hook's gaps", short: 1, snd: 'parpsyn', sndN: 'SYNTH ARP' },
  /* THE GRAMMAR ANSWERS (2026-12-21, 21d-hook-gram-live.js): its seat voice is the world's own */
  gram: {
    n: 'WRITES ITS OWN ANSWER',
    d: "a phrase of its own in some of your hook's gaps",
    short: 1,
    get snd() {
      return gramAnsSnd();
    },
    get sndN() {
      return { pgtrlick: 'GUITAR', parpsyn: 'SYNTH', porgstab: 'ORGAN' }[gramAnsSnd()];
    }
  }
};
const partChosen = p => !!(S.players[p] && S.players[p].pat && S.players[p].pat.some(Boolean)) && (reached(p) || !!(S.walk && S.walk.cur && S.walk.cur[p]));
function pairAvoid(c) {
  if (!c || !c.f) return false;
  if (c.p === 'hstr' && c.f.style && partChosen('lead')) {
    const H = hookOf(S.players.lead.spec);
    return !!(H && H.av && H.av.includes(c.f.style));
  }
  if (c.p === 'lead' && c.f.hook != null && partChosen('hstr')) {
    const H = hookOf(c.f),
      st = S.players.hstr.spec && S.players.hstr.spec.style;
    return !!(H && H.av && st && H.av.includes(st));
  }
  return false;
}
/* the TODAY kind 'strcard': one saved groove, the strings card as dealt on one side and the item's own card
   (x.str) on the other. Only the strings' pattern changes: sound, level and every other part stay. The dealt
   side is put back from the saved groove itself, note for note. */
function strCardSide(x, on) {
  const P = S.players && S.players.hstr,
    G = typeof TODAY_GROOVES !== 'undefined' && TODAY_GROOVES[x.grv],
    P0 = G && G.players && G.players.hstr;
  if (!P || !P0) return;
  /* THE SEATS (stage 4): a seat's card brings its own sound (BRASS STABS: the brass section); the dealt side gets the
     groove's own sound back */
  /* THE GRAMMAR ANSWERS: its seat voice from the item's own world (the frozen groove's label) */
  const seat =
    x.str && x.str.fromHook === 'gram'
      ? GRAM_ANS_SND[G.world] || gramAnsSnd()
      : x.str && STR_HOOK[x.str.fromHook] && STR_HOOK[x.str.fromHook].snd;
  if (seat && typeof setSnd === 'function') setSnd('hstr', on ? seat : G.strSnd);
  if (on) {
    P.spec = { ...x.str };
    P.kept = false;
    P.mor = null;
    P.rs = 20261217;
    dropCache('hstr');
    regen('hstr');
  } else {
    const c = JSON.parse(JSON.stringify(P0));
    ['pat', 'patB', 'spec', 'rs', 'dens', 'kept', 'mor'].forEach(k => (P[k] = c[k]));
    dropCache('hstr');
  }
  dirty();
}
/* THE HOOK GENERATOR (stage 2, TODAY kind 'hookgen'): a frozen groove with its dealt hook card (off) or with a lab
   candidate (on, x.cand = a HOOK_GEN name). The hook keeps the groove's own sound and echo knob, so the notes are the
   one change; a strings card made from the hook (fromHook) is made again from the hook that plays, as it would be
   dealt: judge the hook and its answer together. */
function hookGenSide(x, on) {
  const P = S.players && S.players.lead,
    G = typeof TODAY_GROOVES !== 'undefined' && TODAY_GROOVES[x.grv],
    P0 = G && G.players && G.players.lead,
    H = on && (HOOK_GEN.find(c => c.n === x.cand) || HOOK_LIB.find(c => c.gram && c.n === x.cand));
  if (!P || !P0 || (on && !H)) return;
  if (on) {
    const kn = (P0.spec && P0.spec.kn) || {};
    const li = H.gram ? HOOK_LIB.indexOf(H) : -1;
    P.spec =
      li >= 0
        ? { kind: 'riff', hook: li, hookN: H.n, stay: H.stay ? 1 : 0, reshape: H.reshape ? 1 : 0, kn: { ...kn } }
        : { kind: 'riff', hook: 0, hookN: H.n, hookGen: H.n, stay: H.stay ? 1 : 0, reshape: H.reshape ? 1 : 0, kn: { ...kn } };
    P.kept = false;
    P.mor = null;
    dropCache('lead');
    regen('lead');
  } else {
    const c = JSON.parse(JSON.stringify(P0));
    ['pat', 'patB', 'spec', 'rs', 'dens', 'kept', 'mor'].forEach(k => (P[k] = c[k]));
    dropCache('lead');
  }
  const Q = S.players.hstr,
    Q0 = G.players && G.players.hstr;
  if (Q && Q0 && Q0.spec && Q0.spec.fromHook) {
    const c = JSON.parse(JSON.stringify(Q0));
    ['pat', 'patB', 'spec', 'rs', 'dens', 'kept', 'mor'].forEach(k => (Q[k] = c[k]));
    if (on && !Q.kept) regen('hstr');
    dropCache('hstr');
  }
  dirty();
}
/* ---------- THE GLUE, piece 1: A BED IN EVERY GROOVE (2026-12-19, docs/archive/lanes/glue.md) ----------
   On 200 lab grooves the band almost never sounded as one block: all pitched parts together on 2.5 % of the 16ths
   (records 29 %), keys sounding 31 % of the loop (59 %), and 88 grooves of 200 had no part holding anything under
   the band (keys + strings held notes on under 40 % of the 16ths). The dealer now makes sure one part sustains:
     - THE KEYS STEP: at least BED.keys of the four chord cards are a bed (a held-chord rhythm or a pad), the best
       such card from the minted candidates, else a fresh one. A dealt stab card is never stretched: stabs stay stabs
       (standing rule; longer stabs failed in RECORD FIT stage 2, ringing over the chord changes).
     - THE STRINGS (ANSWER) STEP: with stab keys picked, every card on offer holds (HOLDS, THEN ANSWERS / WITH THE
       HOOK / COUNTERS THE HOOK, or the best holding library card); with held keys picked the deal stays as it was
       (three of its four places are ways of answering already).
   A bed = a part's notes of a quarter or longer cover BED.T of the four bars (bedCov). BED_OFF = the deal as before
   (no extra dice drawn, every deal identical to v1.957). */
let BED_OFF = false;
const BED = { T: 0.5, keys: 2, hold: ['hold', 'with', 'counter'] };
/* CHORDS BATCH 2 stage B, BEDS PER WORLD (2026-12-19, docs/handoffs/chords-batch2.md; Wim: "yes as you say"): the 2-in-4
   rule overshot the records (some part held on 92 % of the 16ths, records 59 %) and left a user a stab card in only a
   quarter to a third of grooves. One part per role: the pad is the keys OR the strings. So 1 bed among the 4 keys cards
   in LIVE, BOOGIE and HOUSE; ITALO keeps 2 (string-synth pads are its genre; its cosmic pack with it) and so does the
   PHILLY pack (its strings play lines, never held blocks, so the bed must come from the keys). With stab keys picked
   the strings step still offers holding cards (bedStep below). KBED_OLD = 2 in every world, as before. A share across
   deals: no single-groove TODAY item can hear it (the test deal plays the first card, never a replaced one). */
let KBED_OLD = false;
const bedKeysN = () => (KBED_OLD || S.world === 'italo' || S.world === 'cosmic' || S.pack === 'philly' ? BED.keys : 1);
/* share of the 64 steps a pattern holds with notes of a quarter or longer; the counter line's 'cm' entries carry no
   length and last to the next entry, any other entry without one is a 16th */
function bedCov(P) {
  if (!P || !P.length) return 0;
  const L = P.length,
    on = s => {
      const e = P[s % L];
      return e && typeof e === 'object' && Object.keys(e).length && !e.ghost;
    },
    o = Array(64).fill(0);
  for (let s = 0; s < 64; s++) {
    if (!on(s)) continue;
    const e = P[s % L];
    let len = typeof e.len === 'number' ? e.len : 1;
    if (e.t === 'cm' && typeof e.len !== 'number') while (len < 64 && !on(s + len)) len++;
    if (len >= 4) for (let k = 0; k < Math.round(len) && s + k < 64; k++) o[s + k] = 1;
  }
  return o.reduce((a, b) => a + b, 0) / 64;
}
const bedOf = c => !!c && bedCov(c._bedPv || (c._bedPv = previewPat(c))) >= BED.T;
/* the sounds a held chord may be dealt on (a held clav or squelch stab is not a bed) */
const BED_KEYS_SND = ['rhodes', 'wurli', 'dxep', 'fmep', 'piano', 'm1piano', 'organ', 'meanorgan', 'vapoly', 'bitstr', 'pad', 'choir', 'strings'];
function bedStep(p, out, C, setCardSnd) {
  if (BED_OFF || (p !== 'keys' && p !== 'hstr') || !out.length) return;
  const free = c => c && !c.mine && !c.mem && !c.keepChords;
  if (p === 'keys') {
    let need = bedKeysN() - out.filter(bedOf).length;
    if (need <= 0) return;
    const titles = new Set(out.map(c => c.title)),
      pool = C.filter(c => !out.includes(c) && !c._clash && !titles.has(c.title) && bedOf(c)).sort((a, b) => b._score - a._score);
    /* too few holding cards among the minted ones: deal held-chord cards (as card() deals them, a third of the time) */
    for (let t = 0; pool.length < need && t < 40; t++) {
      const c = card('keys', t >= 20);
      if (!SUSTAIN.has(c.snd) && !c.f.heldN) {
        if (!BED_KEYS_SND.includes(c.snd)) continue;
        const L = KEYS_HELD.filter(h => KEYS_HELD.indexOf(h) < KEYS_HELD_N0),
          h = L[Math.floor(Math.random() * L.length)];
        c.f.own = h.own;
        c.f.ownLen = h.len;
        c.f.heldN = h.n;
        if (c.f.kn) {
          delete c.f.kn.push;
          delete c.f.kn.busy;
        }
        c.f.lift = null;
      }
      if (titles.has(c.title) || !bedOf(c)) continue;
      c._fit = fitScore(c, c._bedPv);
      c._score = c._fit;
      pool.push(c);
      titles.add(c.title);
    }
    /* replace from the back (the wild card, then the third...), never the first card */
    for (let i = out.length - 1; i >= 1 && need > 0 && pool.length; i--) {
      if (!free(out[i]) || bedOf(out[i])) continue;
      const c = pool.shift(),
        used = new Set(out.filter((o, j) => j !== i).map(o => o.snd));
      if (used.has(c.snd)) {
        const ok = BED_KEYS_SND.filter(x => !used.has(x) && !sndSkipped('keys', x) && (SUSTAIN.has(x) || !SUSTAIN.has(c.snd)));
        if (ok.length) {
          setCardSnd(c, ok[Math.floor(Math.random() * ok.length)]);
          delete c._bedPv;
        }
      }
      out[i] = c;
      need--;
    }
    return;
  }
  /* the strings step: a bed only matters when the keys hold nothing (stab keys, or no keys playing) */
  const K = S.players.keys;
  if (partChosen('keys') && K && K.pat && bedCov(patFor('keys', 'A')) >= BED.T) return;
  const has = k => strFromHook(k, rng(1)).filter(Boolean).length >= 2,
    used = () => new Set(out.map(c => (c.f && c.f.fromHook) || c.title)),
    lib = C.filter(c => !out.includes(c) && !c._clash && !c._avoid && !(c.f && (c.f.fromHook || c.f.fromBass)) && bedOf(c)).sort((a, b) => b._score - memCost(b) - a._score + memCost(a));
  /* too few holding library cards among the minted ones: deal more strings cards and keep the ones that hold */
  for (let t = 0; lib.length < 4 && t < 40; t++) {
    const c = card('hstr', t >= 20);
    if ((c.f && (c.f.fromHook || c.f.fromBass)) || pairAvoid(c) || lib.some(l => l.title === c.title) || !bedOf(c)) continue;
    c._fit = fitScore(c, c._bedPv);
    c._score = c._fit;
    lib.push(c);
  }
  for (let i = 0; i < out.length; i++) {
    const c0 = out[i];
    if (!free(c0) || bedOf(c0)) continue;
    let c = null;
    const libC = () => {
      const k = lib.findIndex(l => !used().has(l.title) && !out.some((o, j) => j !== i && strRole(o) === strRole(l)));
      return k >= 0 ? lib.splice(k, 1)[0] : null;
    };
    /* 2026-12-24 (46n-dealmem.js): the same three holding ways were tried in the same order in every deal, so they were 40% of all strings cards. The
       one that waited longest goes first, and when all of them are fresh a holding library card takes the place */
    const wayT = k => memT('hstr', STR_HOOK[k].n),
      ways = [...BED.hold].sort((a, b) => wayT(a) - wayT(b));
    if (wayT(ways[0]) >= 0.35) c = libC();
    if (!c && partChosen('lead'))
      for (const k of ways) {
        if (used().has(k) || !has(k)) continue;
        const others = new Set(out.filter((o, j) => j !== i).map(o => o.snd)),
          L = STR_SUSTAINING.filter(x => !others.has(x) && !sndSkipped(p, x) && ((DEAL_CUR[p] || {})[x] || 0) > -0.3),
          snd = L.length ? L[Math.floor(Math.random() * L.length)] : c0.snd;
        const n = { p, rs: rint(), dens: 0.6, snd, f: { fromHook: k }, title: STR_HOOK[k].n, tags: [], sub: STR_HOOK[k].d + ' · ' + (SOUNDS[p].find(x => x[0] === snd) || [0, snd])[1] };
        if (bedOf(n)) {
          c = n;
          break;
        }
      }
    if (!c) c = libC();
    if (c) out[i] = c;
  }
}
function dealPassRun(p) {
  if (nightOn()) {
    /* DARK HOUSE deals its own lines, arps and chords; the drums and percussion are the ordinary deal */
    const D = nightDeal(p);
    if (D) return D;
    if (p === 'drums') return nightDrums(dealPassAll(p));
  }
  return dealPassAll(p);
}
function dealPassAll(p) {
  const C = [],
    seen = memInit()[p] || []; /* 46n-dealmem.js: the titles of the last two deals, and the longer memory beside them */
  let out = null;
  /* Honesty II: whenever a dealt card's sound is reassigned, its words follow.
     The sub used to keep naming the old sound (perc titles lied outright). */
  const setCardSnd = (c, ns) => {
    if (!c || !ns || c.snd === ns) return;
    /* THE SEATS (stage 4): a seat's card keeps its own sound, and no other card takes it */
    const seatOf = x => x && x.f && x.f.fromHook && STR_HOOK[x.f.fromHook] && STR_HOOK[x.f.fromHook].snd;
    if (p === 'hstr' && (seatOf(c) || Object.values(STR_HOOK).some(h => h.snd === ns))) return;
    const oldNm = (SOUNDS[p].find(x => x[0] === c.snd) || [0, c.snd])[1],
      nm = (SOUNDS[p].find(x => x[0] === ns) || [0, ns])[1];
    c.snd = ns;
    if (p === 'perc') percSync(c);
    else if (p === 'bass') c.sub = nm + ' · ' + c.sub.split(' · ').slice(1).join(' · ');
    else if (p === 'drums') c.sub = 'on a ' + nm;
    else if (c.sub && c.sub.includes(oldNm)) c.sub = c.sub.split(oldNm).join(nm);
  };

  /* (1) CANDIDATES: 22 cards minted, previewed and scored; a busy-clashing card is vetoed, and if enough cards fit, only the fit ones stay in the pool */
  const stepCandidates = () => {
    /* RECORD FIT, the bass joins the judged redeal (2026-12-21, Wim: redeal only — first deals stay as
       they are): a judged bass redeal mints its 22 candidates with the register lane in place
       (RFIT_BASS_LANE in fitScoreIn), so their deal scores are real numbers the judge in 47i can rank.
       The lane is restored the moment the mint ends; a first deal, and a blind redeal, never see it. */
    const bassLane = REACH_ALL && p === 'bass' && (typeof RFIT_REDEAL_OFF === 'undefined' || !RFIT_REDEAL_OFF);
    const laneKeep = RFIT_BASS_LANE;
    if (bassLane) RFIT_BASS_LANE = 38; /* the dealt and candidate median (bass-lane prep, 2026-12-21) */
    try {
      for (let k = 0; k < 22; k++) {
        const c = card(p, k >= 10);
        const pv = previewPat(c);
        c._fit = fitScore(c, pv);
        c._pers = pickPersonal(c);
        /* GUITAR VARIETY (stage G): the guitar's cards take turns. Its top three used to be the three best fits plus a
           quarter point of dice, so the same few cards won nearly every deal (five cards carried 45% of 200 deals). The
           dice now weigh like the fit does: a card is drawn with a chance that falls off with its distance from the
           best fit (GTRVAR.T), from the same single random number. A clashing card is still vetoed below. */
        const u = Math.random();
        c._score = c._fit + (p === 'chank' ? -GTRVAR.T * Math.log(-Math.log(Math.min(1 - 1e-9, Math.max(1e-9, u)))) : u * 0.25) + pickBonus(c) - memCost(c);
        /* v1.441 SYNERGY: only cards that fit are dealt (a busy card on another busy part's 16ths goes to the back, never shown if there are enough) */
        if (busyClash(c, pv)) c._clash = 1;
        if (pairAvoid(c)) c._avoid = 1;
        C.push(c);
      }
    } finally {
      RFIT_BASS_LANE = laneKeep;
    }
    const fit = C.filter(c => !c._clash);
    if (fit.length >= 4) C.splice(0, C.length, ...fit);
    /* HOOK x STRINGS BY THE CARD: the avoided cards leave the pool when what stays can still fill the deal (nine
       cards, four different roles or hooks); otherwise they stay and go to the back of the ranking */
    const clear = C.filter(c => !c._avoid);
    if (clear.length < C.length) {
      const kinds = new Set(clear.map(c => (c.p === 'hstr' ? strRole(c) : (c.f.hook ?? c.title))));
      if (clear.length >= 9 && kinds.size >= 4) C.splice(0, C.length, ...clear);
      else C.forEach(c => c._avoid && (c._score -= 2));
    }
    /* RECORD FIT stage 4 step 2 (47g-rfit-hook.js): the best few hook cards are planned with the band and judged */
    if (p === 'lead' && typeof rfitHookRank === 'function') rfitHookRank(C);
    /* RECORD FIT stage 4 step 3 (47i-rfit-parts.js): on a redeal (REACH_ALL, from redealReturn) the other pitched
       parts' candidates are planned with the whole band and judged the same way; a first deal is not judged */
    if (p !== 'lead' && REACH_ALL && typeof rfitPartRank === 'function') rfitPartRank(p, C);
  };
  /* (2) SELECT: a favourite is only nudged when it fits nearly as well as the best; three cards by rank (quotas and the no-repeat memory hold in the early passes), then the wild card */
  const stepSelect = () => {
    /* v1.719 a favourite only gets its nudge when it fits about as well as the best card here: taste picks between good cards, it never
       pulls a clashing one to the front */
    const bestFit = Math.max(...C.map(c => c._fit));
    C.forEach(c => (c._score += c._pers > 0 && c._fit < bestFit - 0.3 ? 0 : c._pers));
    C.sort((a, b) => b._score - a._score);
    out = [];
    const used = new Set(),
      usedTitle = new Set() /* v1.585 no two SAME CHORDS cards */,
      key = c =>
        c.p === 'bass'
          ? c.f.style
          : c.p === 'lead'
            ? (c.f.hook ?? c.title)
            : c.p === 'hstr'
              ? strRole(c) /* v1.475 four string cards, four different roles */
              : c.p === 'perc'
                ? c.title + c.sub
                : c.title;
    for (const pass of [0, 1, 2])
      for (const c of C) {
        if (out.length >= 3) break;
        /* v0.215: 3 best + 1 wild = 4 cards, then NONE and MINE. Batch 2 quotas
           (hook roles, perc families) hold in the first passes, then relax. */ if (
          used.has(key(c)) ||
          usedTitle.has(c.title) ||
          (!pass && seen.includes(c.title)) ||
          (pass < 2 && !dealQuotaOk(p, out, c))
        )
          continue;
        used.add(key(c));
        usedTitle.add(c.title);
        out.push(c);
      }
    const wild =
      C.slice(8).find(c => !used.has(key(c)) && !seen.includes(c.title) && dealQuotaOk(p, out, c)) ||
      C.slice(8).find(c => !used.has(key(c)) && dealQuotaOk(p, out, c)) ||
      C.slice(8).find(c => !used.has(key(c)) && !seen.includes(c.title)) ||
      C.slice(8).find(c => !used.has(key(c))) ||
      C.at(-1);
    out.push(wild);
  };
  /* (3) INSERTIONS: quota repair, then the dealt-in cards — the memory chord card, a hook-fresh card, the bass-made hooks, a GROWN hook, HOLDS THE BASS, the counter-melody — each through dealInsert's scored floor; the no-repeat memory is updated here, before the guarantees read the deal as dealt */
  const stepInsert = () => {
    dealQuotaFix(p, out, C);
    if (p === 'keys' && typeof memCard === 'function' && Math.random() < 0.5) {
      const mc = dealInsert(
        /* SCALE DEAL stage 1: a memory card that would loop a half-diminished chord in this scale is not dealt
           (drawn first, filtered after, so the dice stay the same) */
        Array.from({ length: 8 }, () => memCard()).filter(c => PROGDIM_OLD || !progDim(c.f.chords)),
        out[out.length - 1]
      );
      if (mc) out[out.length - 1] = mc;
    }
    /* v1.102 the newest hook cards (CHORD TOP, the ONE NOTE cards, BASS SHADOW) were about 1 card in 50; now about 1 deal in 4 holds one (they also come up on their own) */
    if (p === 'lead' && !out.some(c => hasTag(c, 'hook-fresh')) && Math.random() < 0.1) {
      const fresh = [];
      for (let t = 0; t < 400 && fresh.length < 6; t++) {
        const c = card('lead', false);
        if (hasTag(c, 'hook-fresh') && !out.some(o => o.title === c.title)) fresh.push(c);
      }
      const fc = dealInsert(fresh, out[out.length - 1]);
      if (fc) out[out.length - 1] = fc;
    }
    /* v1.424 every hook deal holds one card made from the bassline that fits the bass (it takes the third best card's place, the wild card stays) */
    const bg = p === 'lead' ? bassGroup() : null;
    if (bg && out.length >= 3) {
      const bc = dealInsert(
        Array.from({ length: 8 }, () =>
          bassCard(
            bg,
            out.map(c => c.snd)
          )
        ),
        out[2]
      );
      /* v1.478 Wim: a bit less (100 grooves: the dealt hooks were sparser and less melodic than the library's): one in about 7 deals in 10,
         a second one in about 3 in 10 (was always one, and a second 2 in 3) */
      const useBc = bc && Math.random() < 0.7;
      if (useBc) out[2] = bc;
      /* v1.463 Wim: deal them more often: two of the four hook cards are made from the bassline (two different ones) about 2 deals in 3 */
      if (useBc && Math.random() < 0.3) {
        const b2 = dealInsert(
          Array.from({ length: 8 }, () =>
            bassCard(
              bg,
              out.map(c => c.snd)
            )
          ).filter(c => c && c.title !== bc.title),
          out[1]
        );
        if (b2) out[1] = b2;
      }
    }
    /* GROWN: one card grown from this bassline in every hook deal with a bass to grow
       from. It must clear the same insertion floor as every inserted card.
       Honesty II: GROWN used to eat the wild slot in every deal (wild kept 0/100).
       Now it alternates: half the deals it takes the wild slot, half it takes the
       third card's place and the true wild card (surprise outside the ranking) stays. */
    /* 2026-12-24: not in two deals running most of the time, so the library's own hooks come through (GROWN and FRESH were 54% of all hooks) */
    if (p === 'lead' && bg && out.length >= 4 && !(memT('lead', 'GROWN') >= 0.4 && Math.random() < 0.6)) {
      const gSlot = Math.random() < 0.5 ? 3 : 2;
      const gc = dealInsert(
        Array.from({ length: 6 }, () => grownCard(out.map(c => c.snd))),
        out[gSlot]
      );
      if (gc) out[gSlot] = gc;
    }
    /* 2026-12-21 FRESH (Wim: "I want a generated grammar hook card"): one card written on the spot by the grammar in
       every hook deal (21d-hook-gram-live.js), in the second card's place, never over a GROWN card */
    if (p === 'lead' && out.length >= 2 && typeof gramCard === 'function') {
      const fSlot = out[1] && out[1].f && out[1].f.grown ? 0 : 1,
        fc = gramCard(out.map(c => c.snd));
      if (fc) out[fSlot] = fc;
    }
    dealQuotaFix(p, out, C);
    /* v1.462 MADE FROM THE BASSLINE, for guitar and strings too: every deal holds one card that plays off your bass (in the third card's place).
       Guitar: DOUBLES THE BASS (the bassline as single notes, two octaves up, the classic disco unison) or BASS CHOPS (muted strokes on the bass's
       rhythm, a ring on the one). Strings: HOLDS THE BASS (the bass's notes on the beat, held until its next note on a beat, two octaves up) */
    /* Wim: not for the guitar (the strings only; gtrFromBass stays for later) */
    if (
      p === 'hstr' &&
      bassGroup() &&
      out.length >= 3 &&
      Math.random() < 0.5 /* v1.477 in about half the deals (it was in all of them) */
    ) {
      const kind = 'hold',
        used = out.map(c => c.snd),
        /* never a sound kept out by ear: pfmstr came back in through this card (DEALMEM_OFF: a rated item keeps its deal) */
        L = dealSnds(p).map(x => x[0]).filter(x => !used.includes(x) && (DEALMEM_OFF || !sndSkipped(p, x)) && ((DEAL_CUR[p] || {})[x] || 0) > -0.3),
        W = worldNow(),
        wl = W && W[p] ? W[p].filter(x => L.includes(x)) : [],
        snd = rnd(wl.length ? wl : L.length ? L : dealSnds(p).map(x => x[0]));
      const hold = {
        p,
        rs: rint(),
        dens: 0.6,
        snd,
        f: { fromBass: kind },
        title: { double: 'DOUBLES THE BASS', chops: 'BASS CHOPS', hold: 'HOLDS THE BASS' }[kind],
        tags: [] /* v1.751 ENGINE CONFLICTS 10: no str-counter tag — pickBonus charged it -0.8 (v1.762: -0.25), so the deliberate HOLDS THE BASS insertion kept failing its own insertion floor and silently not happening */,
        sub:
          {
            double: 'your bassline up high, note for note',
            chops: 'muted strokes on the bass rhythm',
            hold: 'long notes on the bass notes'
          }[kind] +
          ' · ' +
          (SOUNDS[p].find(x => x[0] === snd) || [0, snd])[1]
      };
      if (dealInsert([hold], out[2])) out[2] = hold;
    }
    /* v1.475 COUNTER MELODY scores low on the fit (its picture is a few long notes), so about one string deal in three holds it in the line's place.
       v1.762 kept, and it goes through dealInsert like every insertion: with the str-counter charge cut to -0.25 it now clears the floor on merit instead of fighting its own tag */
    if (p === 'hstr' && !out.some(c => c.f && c.f.style === 'countermel') && Math.random() < 0.33) {
      const k = out.findIndex(c => strRole(c) === 'line' && !c.mem && !c.mine);
      if (k >= 0) {
        const counters = [];
        for (let t = 0; t < 300 && counters.length < 6; t++) {
          const c = card('hstr', false);
          if (c.f && c.f.style === 'countermel' && !pairAvoid(c)) counters.push(c);
        }
        const cc = dealInsert(counters, out[k]);
        if (cc) out[k] = cc;
      }
    }
    /* STRINGS FROM THE HOOK: two of the four strings cards are built from the hook that is playing (the last two
       places: the wild card and the third card), the first two stay library cards. They are put in directly: the
       fit score reads a picture of long notes as a poor fit, and the point is that they are always on offer. The
       third place gets a sustained kind (with / counter), the fourth the run when the hook leaves a gap for it,
       else the other sustained kind. A HOLDS THE BASS in the third place gives way. ANSWERS and STABS lost Wim's
       blind test (2026-12-18); STABS is no longer dealt. ANSWERS was rebuilt as call and response (the strings answer
       each hook phrase with a phrase) and is dealt again (ANSWERS_OLD = not dealt). */
    if (p === 'hstr' && partChosen('lead') && out.length >= 4) {
      /* CALL, AIR, RESPONSE (Wim, 2026-12-18): the answer card is dealt with the spacing that suits the hook
         (talkSpacePick); a hook the spaced answer finds nothing in keeps the answer in its gaps, as v1.935 */
      const notes = (k, sp) => strFromHook(k, rng(1), sp).filter(Boolean).length >= 2,
        spWant = ANSWERS_OLD ? null : talkSpacePick(),
        ansSpace = spWant && notes('answer', spWant) ? spWant : null,
        /* the seats and the grammar answer (2026-12-30): two in three with a spacing of their own pick, the rest right away in the hook's gaps */
        spFor = (kind, rs) => {
          if (kind === 'answer') return ansSpace;
          const r = rng((rs ^ 0x5bace) >>> 0); /* the card's own dice: the deal's stay as they were */
          if (!ANS_SPACED.includes(kind) || ANSWERS_OLD || r() >= 0.65) return null;
          const s = talkSpacePick(r);
          return s && notes(kind, s) ? s : null;
        },
        has = k => (k === 'answer' ? !ANSWERS_OLD && (ansSpace ? true : notes(k)) : notes(k)) /* ANSWERS_OLD: no answer phrase, in the ANSWER step too */,
        pick = L => {
          const A = L.filter(has);
          return A.length ? A[Math.floor(Math.random() * A.length)] : null;
        },
        k1 = pick(['with', 'counter']),
        /* CALL AND RESPONSE (Wim, 2026-12-18): the fourth place is the run or the answer phrase, whichever the hook
           leaves room for (both: a coin), else the other sustained kind (ANSWERS_OLD: the run only) */
        k2 = pick(ANSWERS_OLD ? ['run'] : ['run', 'answer']) || pick(['with', 'counter'].filter(k => k !== k1)),
        mk = (kind, slot) => {
          if (!kind) return;
          const used = out.filter((c, i) => i !== slot).map(c => c.snd),
            all = dealSnds(p).map(x => x[0]),
            L = (STR_HOOK[kind].short ? all : STR_SUSTAINING).filter(x => !used.includes(x) && !sndSkipped(p, x) && ((DEAL_CUR[p] || {})[x] || 0) > -0.3),
            W = worldNow(),
            wl = W && W[p] ? W[p].filter(x => L.includes(x)) : [],
            seat = STR_HOOK[kind].snd && !sndSkipped(p, STR_HOOK[kind].snd) ? STR_HOOK[kind].snd : null,
            snd = seat || (wl.length ? memRnd(p, wl) : L.length ? memRnd(p, L) : out[slot].snd),
            rs = rint(),
            space = spFor(kind, rs);
          out[slot] = {
            p,
            rs,
            dens: 0.6,
            snd,
            f: space ? { fromHook: kind, space } : { fromHook: kind },
            title: STR_HOOK[kind].n,
            tags: [],
            sub:
              (space ? TALK_SPACE[space].d : STR_HOOK[kind].d) +
              ' · ' +
              (SOUNDS[p].find(x => x[0] === snd) || [0, STR_HOOK[kind].sndN || snd])[1]
          };
        };
      /* THE ANSWER STEP (stage 3, 24b-talk.js): the best library card stays first, the other three places are ways
         of responding, the world's first ways most often (ansWaysPick); a favourite or MINE card keeps its place */
      const slots = [1, 2, 3].filter(i => out[i] && !out[i].mem && !out[i].mine),
        W = ansWaysPick(slots.length, has);
      /* 2026-12-24: only a handful of ways per world, so three of them in every deal came back all the time (half of what was offered had just been
         offered). A way that is fresh in the memory leaves its place to the library card half of the time; the first way always stays */
      slots.forEach((i, k) => {
        if (k && W[k] && memT('hstr', (STR_HOOK[W[k]] || {}).n) >= 0.4 && Math.random() < 0.6) return;
        mk(W[k], i);
      });
    }
    S.dealSeen[p] = [...out.map(c => c.title), ...seen].slice(0, 8);
  };
  /* (4) GUARANTEES: what every deal of this part must hold — the KEEP chord cap, off-beat comping, a bold chord colour, the flourish stamps, the hook rest bars + presence floor, the bars 5-8 answer */
  const stepGuarantee = () => {
    /* v1.460 THE BASS LEADS THE CHORDS: the bass already moves through a progression, so one of the four chord cards keeps it (it chooses the
       chords' colour and rhythm), the others offer a new progression (the bass follows whichever you pick).
       v1.855 ONE KEEPER (Wim's chosen five): it was two until now — the same progression twice, only the sound
       different (KEEP · M1 PIANO / KEEP · M1 ORGAN), a wasted slot in every chord deal. */
    if (p === 'keys' && S.walk.cur.bass)
      out
        .filter(c => c.f && Array.isArray(c.f.chords) && !c.mem && !c.mine)
        .slice(0, KEEP2_OLD ? 2 : 1)
        .forEach(c => {
          c.f.chords = S.slots.slice();
          c.f.rate = S.chordRate || 1;
          if (S.half) c.f.half = S.half.slice();
          c.keepChords = 1; /* named below, once sounds settle: KEEP · <sound>, never two SAME CHORDS */
          c.sub = 'keeps the bass chords · ' + c.sub.split(' · ').slice(1).join(' · ');
        });
    /* v1.477 OFF-BEAT COMPING (100 grooves test: the chords hit on the beat in 9 of 11): every chord deal holds at least two stab cards that comp
       mostly off the beat. A card below that gets an off-beat rhythm of its own sound; pads and held chords keep theirs */
    if (p === 'keys') {
      const isOff = c => c.f && c.f.l != null && keysOffFrac(c.snd, c.f.l) >= 0.55,
        canStab = c => c.f && c.f.chords && !c.mine && !c.mem && !c.f.heldN && !SUSTAIN.has(c.snd);
      let need = 2 - out.filter(isOff).length;
      for (const c of out) {
        if (need <= 0) break;
        if (isOff(c) || !canStab(c)) continue;
        const l = keysDealOff(c.snd);
        if (l == null) continue;
        c.f.l = l;
        if (c.f.kn && c.f.kn.push && !keysPushable(c.snd, l)) delete c.f.kn.push;
        delete c._pv;
        need--;
      }
    }
    /* v1.187 BOLD CHORDS: every chord deal holds one card with a striking colour (quartal, spread, a pedal note or slide-ins) */
    if (
      p === 'keys' &&
      !out.some(c => c.f && (['quartal', 'spread'].includes(c.f.col) || c.f.pedal != null || c.f.pass))
    ) {
      const c = out.find(c => c.f && !c.mem && c.f.chords);
      if (c) {
        c.f.col = rnd(['quartal', 'spread']);
        c.sub = c.sub + ' · ' + c.f.col;
      }
    }
    /* v1.194 RUNS: about one card in three (bass, hook, chords, guitar, strings) plays a little run or flourish at the end of its phrases */
    if (['bass', 'lead', 'chank', 'hstr'].includes(p))
      out.forEach(c => {
        if (c.f && !c.mem && !c.mine && !fromBass(c) && Math.random() < 0.3) {
          c.f.runs = 1;
          c.sub += ' · ✨ flourish';
        }
      });
    /* Batch 2 HOOK SPACE: presence guarantee is 2+ onsets/bar (was 4+; records sit
       near 2.26 with rest bars), and dealt written hooks may carry a rest bar
       (bar 2 or 4 empty, a deal-time variant in the spec — library untouched). */
    if (p === 'lead' && out.length >= 4) {
      const perBar = c => {
        const pv = previewPat(c);
        return pv && pv.length ? onsets(pv).size / (pv.length / 16) : 0;
      };
      /* v1.751 ENGINE CONFLICTS 5: rest bars are stamped FIRST and presence is measured after,
         on the pattern as it will play — the rest assignment used to run after the presence
         insertion and could empty a bar of the very card inserted for presence. Presence is
         the last repair in this block, and dealQuotaFix below is presence-aware, so nothing
         after this point can undo it. */
      for (const c of out) {
        if (!HOOKCORP_OLD) break; /* v1.787: no stamped rest bars — written hooks play as written */
        if (!c.f || c.mine || c.mem || c.f.grown || c.f.gram || fromBass(c) || c.f.kind === 'arp') continue;
        if (perBar(c) < 3) continue;
        {
          /* v1.778 CORPUS FIX: hook rest bars were the single biggest gap in the app — 3-18%
             of bars against the records' 32-78% in EVERY world (the pre-v1.778 stamp rested one bar
             on a third of cards = ~8%). The stamp now rests one to three bars (never bar 1:
             a loop starts with its hook) with per-world chances whose expectation is the
             world's record share of rest bars (REST_P below). The presence repair after
             this loop still measures the pattern as it will play, rests included. */
          const P = REST_P[typeof worldId === 'function' ? worldId() : null] || REST_P.live,
            bars = [];
          const order = Math.random() < 0.5 ? [1, 2, 3] : [2, 1, 3];
          if (Math.random() < P[0]) bars.push(order[0]);
          if (Math.random() < P[1]) bars.push(order[1]);
          if (bars.length === 2 && Math.random() < 0.3) bars[1] = 3; /* sometimes the turnaround bar rests instead */
          if (Math.random() < P[2] && bars.length >= 2 && !bars.includes(3)) bars.push(3);
          if (!bars.length) continue;
          c.f = { ...c.f, restBars: bars };
        }
        if (!c.sub.includes('rest bar')) c.sub += ' · rest bar';
        delete c._pv;
        delete c._dens;
      }
      const PRES = HOOKCORP_OLD ? 2 : 4; /* v1.787: the presence floor is 4+ onsets/bar again */
      if (!out.some(c => !c.mine && !c.mem && perBar(c) >= PRES)) {
        const cand = C.find(c => !out.includes(c) && !c.mine && !c.mem && !c._clash && perBar(c) >= PRES);
        if (cand) out[out.length - 1] = cand;
      }
      dealQuotaFix(p, out, C);
    }
    /* v1.497 (5) AN ANSWER FOR BARS 5-8: bars 5-8 differed from 1-4 by only 0.17 in the test. One dealt hook or
       string card always carries the flourish (the bar-8 answer), so the loop ends written, not just looped. */
    if ((p === 'lead' || p === 'hstr') && out.length && !out.some(c => c.f && c.f.runs)) {
      const c = out.find(c => c.f && !c.mem && !c.mine && !fromBass(c));
      if (c) {
        c.f.runs = 1;
        if (!c.sub.includes('flourish')) c.sub += ' · ✨ flourish';
      }
    }
  };
  /* (5) SOUNDS: the world signature lands on one card, then five cards, five different sounds (a cold bass is warmed, a duplicate sound is re-dealt from its pool) */
  const stepSounds = () => {
    /* v1.187 WORLD SIGNATURE: one card per deal plays the world's own sound (the first in its list: the wah for PHILLY, the filter loop for FRENCH TOUCH...)
       v1.744: with a pack picked it is the pack's signature (first in its pool), so twins don't share it */
    try {
      const W = worldNow(),
        /* a skipped sound is never a signature: the first one in the list that may be dealt */
        sig = ((typeof packPool === 'function' && packPool(p)) || (W && W[p]) || []).find(x => !sndSkipped(p, x));
      if (sig && p !== 'keys' && memS(p, sig) < 0.9 /* just played: the signature can wait a deal */ && !out.some(c => c.snd === sig) && SOUNDS[p].some(x => x[0] === sig)) {
        const c = out[1] || out[0];
        /* a perc signature only lands if the pattern is written for that instrument */
        if (p !== 'perc' || !c.f || !PERC_FIT[c.f.pv] || PERC_FIT[c.f.pv].includes(sig)) setCardSnd(c, sig);
      }
    } catch (e) {
      quiet(e);
    }
    /* five cards (v0.183), five different sounds. Honesty II: a replacement must
       avoid every other card's sound, not just the ones already walked past —
       the old sequential set let a replacement collide with a later card
       (two FM FUNK PLUCK hooks in one deal). */
    const snds = new Set();
    out.forEach(c => {
      const others = new Set(out.filter(o => o !== c).map(o => o.snd));
      /* v1.102: the warm basses lead, but the other basses (SEQUENCER, WOBBLE, ITALO SAW, DX, ORGAN, JUNO, SLAP) get dealt too, about 1 card in 4;
         HOUSE BOUNCE keeps its own short house bass */
      /* v1.744 a pack-pool bass (munich seq, jack sub...) is identity, not a cold bass to warm up */
      if (
        p === 'bass' &&
        !WARM_BASS.includes(c.snd) &&
        !(typeof packPool === 'function' && (packPool('bass') || []).includes(c.snd)) &&
        c.f.style !== 'bounce' &&
        Math.random() < 0.55
      ) {
        const warm = WARM_BASS.filter(x => !others.has(x));
        if (warm.length) setCardSnd(c, memRnd(p, warm));
      }
      if (snds.has(c.snd)) {
        let pool =
          p === 'perc' && c.f && PERC_FIT[c.f.pv]
            ? PERC_FIT[c.f.pv].slice() /* perc stays in the family its pattern is written for */
            : p === 'bass' && c.f.style !== 'bounce'
              ? WARM_BASS.slice()
              : p === 'bass'
                ? ['organ', 'fm', 'juno', 'plfm']
                : dealSnds(p).map(x => x[0]);
        const poolFree = typeof packPool === 'function' ? (packPool(p) || []).filter(x => pool.includes(x)) : [];
        if (poolFree.length && Math.random() < 0.85) pool = poolFree;
        const free = pool.filter(x => !others.has(x) && !sndSkipped(p, x));
        /* a replacement sound is not a back door for a demoted one */
        const okFree = free.filter(x => ((DEAL_CUR[p] || {})[x] || 0) > -0.3);
        if (free.length) setCardSnd(c, memRnd(p, okFree.length ? okFree : free));
      }
      if (p === 'perc') percSync(c);
      snds.add(c.snd);
    });
  };
  /* (6) NO TWINS: two cards in one deal never play the same rhythm; quota repair runs again after the swap */
  const stepNoTwins = () => {
    /* v1.847 NO TWINS (Wim's app review: "KEEP · RHODES and KEEP · WURLI, same chords, only the sound differs"):
       two cards in one deal never play the same rhythm. A chord card that copies another's rhythm gets a rhythm of its
       own; any other part swaps the copy for the best unused candidate that plays something else. DEALSAME_OLD keeps
       the old deal. A share across deals, so it cannot be judged as one A/B groove in TODAY. */
    if (!DEALSAME_OLD && p !== 'drums') dealNoTwins(p, out, C, setCardSnd);
    /* Honesty II: quota repair runs last, after every insertion and reassignment */
    dealQuotaFix(p, out, C);
  };
  /* (7) NAMES: no two cards share a title, keepers are named by their sound, stars are marked, the dealt kits are warmed, the drum cards get their feel words and their drummers */
  const stepNames = () => {
    /* Honesty II: no two cards in a deal share a title (perc dealt two ANSWER HITS);
       the second one is named by the sound that tells it apart */
    {
      const seenT = new Set();
      out.forEach(c => {
        if (seenT.has(c.title)) {
          /* v1.826 perc: name it by the instrument its sub says plays (the kit name could
             say TIMBALES on a cowbell pattern — honesty2_deals' perc title rule) */
          const nm =
            p === 'perc' && c.sub
              ? c.sub.split(' · ')[0].split(' + ')[0].toUpperCase()
              : (SOUNDS[p].find(x => x[0] === c.snd) || [0, c.snd])[1];
          c.title = c.title + ' · ' + nm;
          if (seenT.has(c.title)) c.title += ' 2';
        }
        seenT.add(c.title);
      });
    }
    /* keeper chord cards are named by what differs between them (their sound, then their figure), so a deal
       never shows two cards with the same title (the v1.585 dedupe used to be undone by the SAME CHORDS rename) */
    if (p === 'keys') {
      const taken = new Set(out.filter(c => !c.keepChords).map(c => c.title));
      out
        .filter(c => c.keepChords)
        .forEach(c => {
          const nm = (SOUNDS.keys.find(x => x[0] === c.snd) || [0, c.snd])[1];
          c.title = 'KEEP · ' + nm;
          if (taken.has(c.title))
            c.title += ' · ' + ((c.f.tags || '').split(' · ')[0] || c.f.col || 'stabs').toUpperCase();
          if (taken.has(c.title)) c.title += ' 2';
          taken.add(c.title);
        });
    }
    out.forEach(c => (c.fav = ((picksGet()[c.p] || {})[c.title] || 0) >= 2)); /* v1.719 ★ = kept at least twice */
    /* v1.207 the dealt kits are built ahead, so tapping a card plays at once */
    if (p === 'drums' || p === 'perc') out.forEach(c => kitWarm(p === 'drums' ? 'd' : 'p', c.snd));
    /* v1.102 every beat card says its feel: STRAIGHT, LIGHT SWING, SHUFFLE, KICK SKIPS, BROKEN or HALF-TIME */
    if (p === 'drums')
      out.forEach(c => {
        try {
          const f = drumFeel(c, previewPat(c));
          if (f && !c.sub.includes(f)) c.sub += ' · ' + f;
        } catch (e) {
          quiet(e);
        }
      });
    /* v1.460 THE FOUR DRUMMERS ARE THE DRUM CARDS: each drum card is played by its own drummer, matched to the pattern (the busiest, with the
       most ghost notes, goes to BOOGIE, the straightest to ITALO); the drummer of the Sound World comes first */
    if (p === 'drums' && out.length) {
      const busy = c => {
          const P = previewPat(c) || [];
          return P.filter(e => e && (e.ch || e.oh || e.gh || e.sn)).length + 2 * P.filter(e => e && e.gh).length;
        },
        order = [...out].sort((a, b) => busy(b) - busy(a)),
        ids = ['boogie', 'disco', 'house', 'italo'];
      order.forEach((c, k) => {
        if (c.mine || c.mem) return;
        c.drummer = ids[Math.min(k, ids.length - 1)];
        c.sub = DRUMMERS[c.drummer].n + ' · ' + c.sub;
      });
      const wd = worldDrummer();
      const wi = out.findIndex(c => c.drummer === wd);
      if (wi > 0) out.unshift(out.splice(wi, 1)[0]);
    }
  };
  /* (8) RANK: every dealt card is re-scored on the card as it will actually play (the guarantees mutated some), then the deal is ranked best-first, the wild card last */
  const stepRank = () => {
    /* v1.757 CONFLICTS 18: the dealer scored every card, then mutated some of them —
       KEEP-chords overwrote c.f.chords, off-beat comping overwrote c.f.l, BOLD CHORDS
       overwrote c.f.col, rest bars replaced c.f — and ranked by the pre-mutation scores.
       BOLD changes the pitch set after the rub score, off-beat changes the rhythm after
       the stab score. Re-score every dealt card now, on the card as it will actually
       play, before the best-first ranking reads _score. */
    /* the bass's redeal lane covers this re-score too (stepCandidates lent it for the mint): a judged
       bass redeal ranks its four offered cards by real scores here, exactly as the other parts do.
       Everywhere else the lane is null at this point and a bass re-score stays NaN, as dealt. */
    const bassLane = REACH_ALL && p === 'bass' && (typeof RFIT_REDEAL_OFF === 'undefined' || !RFIT_REDEAL_OFF);
    const laneKeep = RFIT_BASS_LANE;
    if (bassLane) RFIT_BASS_LANE = 38;
    try {
      for (const c of out) if (c && !c.mine && !c.mem) dealScore(c);
    } finally {
      RFIT_BASS_LANE = laneKeep;
    }
    /* v1.503 BEST CARD FIRST: the fit cards are dealt best-first (the wild card stays last), so the first card a
       beginner taps is the safest coherent choice, not an arbitrary one */
    if (out.length > 2) {
      /* v1.517 dealing discipline (50-loop render): ARP hooks dealt first at 10.8 notes/bar, HOLDS THE BASS in the
         worst grooves. ARP is demoted below melodic hooks for first place; unscored cards stay behind. */
      const rank = c =>
        (c._score ?? -999) /* v1.525 unscored truly last: scored cards can go below -1 */ -
        (c.p === 'lead' && c.f && hookOf(c.f) && hookOf(c.f).r === 'ARP' ? 0.6 : 0) -
        /* v1.523 HIGH WHISTLE took 22% of first cards: sparse high calls score well on every term.
           A title dealt in the last deal cannot deal first again. */
        (((S.dealSeen && S.dealSeen[p]) || []).includes(c.title) ? 0.5 : 0);
      const head = out.slice(0, -1).sort((a, b) => rank(b) - rank(a));
      out.splice(0, out.length - 1, ...head);
    }
  };
  /* (6b) SUSTAIN MATCH: a sustained-class strings card never leaves the deal
     on a decaying sound — its long lines would die under the bow a fraction of
     a second in (Check C: 33% of sustained deals, worst in cosmic/rink/munich/
     italo). Runs after every sound assignment above (signature, twins, quota),
     before the names are written from the sounds. The rule is the DEALER's
     only: it runs here, inside dealPass, on the sounds the dealer itself
     assigned. A sound the player picks afterwards on the STYLE knob goes
     through setSnd and is never re-checked — the player's choice wins.
     The mirror case (articulated card, washy sound) was measured but not
     convicted, so it is not policed; a swap donor is the only place it is
     touched, and only to keep the deal's sounds distinct. */
  const stepSustain = () => {
    if (SNDMATCH_OLD || p !== 'hstr') return;
    for (const c of out) {
      if (!c || c.mine || c.mem || !STR_DECAYING.includes(c.snd)) continue;
      if (strCardClass(previewPat(c)) !== 'sustained') continue;
      const others = new Set(out.filter(o => o !== c).map(o => o.snd)),
        free = STR_SUSTAINING.filter(x => !others.has(x) && !sndSkipped(p, x) && ((DEAL_CUR[p] || {})[x] || 0) > -0.3);
      if (free.length) {
        setCardSnd(c, memRnd(p, free));
        continue;
      }
      /* every sustaining sound is already dealt: swap with a card that is not
         sustained-class, so the distinct-sounds rule survives */
      const donor = out.find(o => o !== c && !o.mine && !o.mem && STR_SUSTAINING.includes(o.snd) && strCardClass(previewPat(o)) !== 'sustained');
      if (donor) {
        const dSnd = donor.snd;
        setCardSnd(donor, c.snd);
        setCardSnd(c, dSnd);
      }
    }
  };
  stepCandidates();
  stepSelect();
  stepInsert();
  stepGuarantee();
  stepSounds();
  stepNoTwins();
  bedStep(p, out, C, setCardSnd); /* THE GLUE piece 1: a bed in every groove (before the sustain match, which gives a held card a sound that holds) */
  stepSustain();
  stepNames();
  stepRank();
  if (p === 'drums') drumPicTwins(out);
  memDeal(p, out);
  return out;
}
/* v2.127 (Wim's drums review): two drum cards of a hand never draw the same picture (56 % of the hands had such a pair). The later one gets another
   beat with the same kind of kick (four on the floor or not), its kit stays. Off with DRUMWAYS_OFF: the older listening items deal as they were built */
const drumPicKey = pat =>
  [...Array(16).keys()].map(s => ((e = pat[s] || {}) => (e.k ? 'k' : '') + (e.sn || e.gh ? 's' : '') + (e.cp ? 'c' : '') + (e.oh || e.ho ? 'o' : e.ch || e.ph || e.rd ? 'h' : ''))()).join('.');
function drumPicTwins(out) {
  if (DRUMWAYS_OFF) return;
  const four = P => [0, 4, 8, 12].every(s => P[s] && P[s].k),
    seen = new Set();
  out.forEach((c, i) => {
    const P = previewPat(c),
      k = drumPicKey(P);
    if (seen.has(k) && !c.mem && !c.mine)
      for (let t = 0; t < 40; t++) {
        const n = card('drums', false),
          Q = previewPat(n),
          q = drumPicKey(Q);
        if (seen.has(q) || four(Q) !== four(P) || out.some((o, j) => j !== i && o.title === n.title)) continue;
        c.f = n.f;
        c.rs = n.rs;
        c.dens = n.dens;
        c.title = n.title;
        c.sub = 'on a ' + (SOUNDS.drums.find(x => x[0] === c.snd) || [0, c.snd])[1];
        delete c.tag;
        delete c._pv;
        delete c._dens;
        seen.add(q);
        return;
      }
    seen.add(k);
  });
}

/* ---------- undo and A/B, per part, for this session ---------- */
S.hist = {};
S.alt = {};
/* what a card sets besides its pattern: UNDO brings these back too (test drive 4, 2026-12-30) */
const SNAP_G = {
  drums: ['drummer'],
  keys: ['parallel', 'keysTop', 'passing', 'keysLift', 'keysRock'],
  lead: ['leadDbl', 'hookDbl', 'hookTop', 'hookOne', 'penta']
};
/* the snapshot also remembers which card it was: a reference, kept out of the JSON (UNDO brought the sound back, but the outline and the save
   summary stayed on the undone card) */
function snapPart(p) {
  const s = snapPart0(p);
  if (p !== 'feel') Object.defineProperty(s, 'cur', { value: (S.walk && S.walk.cur && S.walk.cur[p]) || null, enumerable: false });
  return s;
}
function snapPart0(p) {
  if (p === 'feel') return JSON.parse(JSON.stringify({ feel: S.feel || {} }));
  const P = S.players[p];
  return JSON.parse(
    JSON.stringify({
      pat: P.pat,
      patB: P.patB,
      base: P.base,
      baseB: P.baseB,
      spec: P.spec,
      rs: P.rs,
      dens: P.dens,
      kept: P.kept,
      kn: (S.kn && S.kn[p]) || null,
      snd: sndId(p),
      slots: p === 'keys' ? S.slots : null,
      harm: p === 'keys' ? { slotBass: S.slotBass, half: S.half || null, split: S.split || 0, chordRate: S.chordRate || 1 } : null,
      bassStyle: S.bassStyle,
      hookKind: S.hookKind,
      hookEvery: S.hookEvery,
      mor: P.mor ? { m: P.mor.m, pat: P.mor.pat, snd: P.mor.snd, title: P.mor.title, a: P.mor.a } : null,
      feel: p === 'feel' ? S.feel : null,
      g: (SNAP_G[p] || []).map(k => S[k] ?? null),
      follow: (S.follow && S.follow[p]) ?? null,
      swing: p === 'drums' ? S.swing ?? null : null
    })
  );
}
function restorePart(p, x) {
  if (p === 'feel') {
    S.feel = x.feel || {};
    return;
  }
  const P = S.players[p];
  Object.assign(P, {
    pat: x.pat,
    patB: x.patB,
    base: x.base,
    baseB: x.baseB,
    spec: x.spec,
    rs: x.rs,
    dens: x.dens,
    kept: x.kept,
    mor: x.mor
  });
  S.kn = S.kn || {};
  if (x.kn) S.kn[p] = x.kn;
  else delete S.kn[p];
  if (x.slots) S.slots = x.slots;
  if (x.harm) Object.assign(S, x.harm); /* undo brings back the slash bass, the split bars and the rate too */
  if (p === 'bass') S.bassStyle = x.bassStyle;
  if (p === 'lead') {
    S.hookKind = x.hookKind;
    S.hookEvery = x.hookEvery;
  }
  if (x.g) {
    (SNAP_G[p] || []).forEach((k, i) => (S[k] = x.g[i]));
    if (x.follow == null) S.follow && delete S.follow[p];
    else (S.follow = S.follow || {})[p] = x.follow;
    if (p === 'drums' && x.swing != null && !S.pack && !S.swingSet) S.swing = x.swing; /* the same fence as a drum card's own swing */
  }
  if ('cur' in x && S.walk && S.walk.cur) {
    if (x.cur) S.walk.cur[p] = x.cur;
    else delete S.walk.cur[p];
  }
  setSnd(p, x.snd);
  if (x._all) Object.entries(JSON.parse(JSON.stringify(x._all))).forEach(([q, pay]) => vlPut(q, pay)); /* a whole layer (pbSame, 50p-vlayer.js) */
  dropCache(p);
  dirty();
  saveSoon();
}
function pushHist(p) {
  if (!S.players[p] && p !== 'feel') return;
  const s = snapPart(p);
  (S.hist[p] = S.hist[p] || []).push(s);
  if (S.hist[p].length > 30) S.hist[p].shift();
  S.alt[p] = s;
}
function undoPart(p) {
  const H = S.hist[p];
  /* a card still waiting for the bar line: UNDO takes the pick back, nothing has changed yet */
  if (S.qCard && S.qCard.p === p) {
    const n = dispName(S.qCard.title);
    S.qCard = null;
    if (H && H.length) H.pop();
    sgtSay(n.charAt(0) + n.slice(1).toLowerCase() + ' stays out.');
    return;
  }
  if (!H || !H.length) {
    sgtSay('Nothing to undo, soldier.');
    return;
  }
  /* FIX BATCH 3 (test drive, 2026-12-22): a knob touch pushes a snapshot on pointerdown
     (46d-tweak.js), even when the touch changed nothing — and UNDO answered such a snapshot
     'Rewind!' over a state that never moved. When the snapshot on top IS the current state,
     the honest line is that there is nothing to rewind. */
  if (JSON.stringify(H[H.length - 1]) === JSON.stringify(snapPart(p))) {
    H.pop();
    sgtSay('Nothing to rewind.');
    return;
  }
  S.alt[p] = snapPart(p);
  restorePart(p, H.pop());
  sgtSay(rnd(['Back it up!', 'As you were.', 'Rewind!']));
}
function abPart(p) {
  if (!S.alt[p]) {
    sgtSay('Change something first, then flip A/B to compare.');
    return;
  }
  const cur = snapPart(p);
  restorePart(p, S.alt[p]);
  S.alt[p] = cur;
  S.abSide = S.abSide === 'B' ? 'A' : 'B';
  sgtSay('Now playing ' + S.abSide + '. Listen... then flip again.');
}

/* ---------- SGT. IMPROVISES: small twists that keep the feel ---------- */
function improvise(p) {
  pushHist(p);
  const P = S.players[p],
    r = Math.random,
    ri = n => Math.floor(r() * n);
  const twist = (pat, n, fn) => {
    const o = pat.map(e => (e ? { ...e } : null));
    for (let k = 0; k < n * (o.length >= 64 ? 2 : 1); k++) fn(o, ri(o.length >= 64 ? 64 : 32));
    return o;
  }; /* v1.0: on a 4-bar card IMPROVISE touches all 4 bars (with as many changes per bar as before) */
  if (p === 'drums' || p === 'perc' || p === 'chank') {
    P.pat = twist(P.pat, 3, (o, s) => {
      if (p === 'drums') {
        const e = o[s] || {};
        const opt = pick(r, ['gh', 'rim', 'oh', 'k']);
        if (opt === 'k' && s % 4 === 0) return;
        if (e[opt]) delete e[opt];
        else e[opt] = opt === 'gh' ? 0.35 : opt === 'rim' ? 0.6 : opt === 'oh' ? 0.8 : 0.7;
        o[s] = e;
      } else if (p === 'perc') {
        const e = o[s] || {};
        const opt = pick(r, ['hi', 'lo', 'cb']);
        if (e[opt]) delete e[opt];
        else e[opt] = 0.6 + 0.3 * r();
        o[s] = e;
      } else {
        const e = o[s];
        o[s] = e
          ? r() < 0.3
            ? null
            : { ...e, k: pick(r, ['R', 'm', 'd']) }
          : { k: pick(r, ['m', 'd']), up: s % 2, v: 0.7 };
      }
    });
    P.patB = P.pat;
    P.kept = true;
  } else if (SHAPE[p] && P.base) {
    P.base = twist(P.base, 2, (o, s) => {
      const e = o[s];
      if (p === 'bass') {
        if (e && e.tone) o[s] = { ...e, tone: pick(r, ['0', 'o', '5', 'b', '3']) };
        else if (!e && s % 2 === 0) o[s] = { tone: pick(r, ['0', 'o', '5']), len: 1 };
        else if (e && s < 31 && !o[s + 1]) {
          o[s + 1] = e;
          o[s] = null;
        }
      } else if (p === 'lead') {
        const k = e && (e.c != null ? 'c' : e.i != null ? 'i' : null);
        if (k) o[s] = { ...e, [k]: e[k] + pick(r, [-2, -1, 1, 2]) };
        else if (!e) {
          const prev = o
            .slice(0, s)
            .reverse()
            .find(x => x && (x.i != null || x.c != null));
          if (prev) o[s] = { ...prev, len: 1 };
        }
      } else if (p === 'keys') {
        if (e && s < 31 && !o[s + 1]) {
          o[s + 1] = e;
          o[s] = null;
        } else if (!e && s % 2 === 0) o[s] = { len: 1, stab: 1, v: 0.6 };
      }
    });
    P.baseB = P.base;
    reshape(p);
  } else {
    P.rs = rint();
    P.kept = false;
    regen(p);
  }
  dropCache(p);
  dirty();
  saveSoon();
  sgtSay(rnd(['Sgt. Groove improvises!', 'Little twist. Trust the dog.', 'How about... this?', 'Freestyle, baby.']));
}

/* ---------- MORPH: a groove saved with two cards blended still plays that way (the dial that made them is gone) ---------- */
/* drums and percussion blend their two kits for real: each hit plays both, crossfaded */
const morphKit = p => {
  const P = S.players[p];
  return P && P.mor && P.mor.m > 0.02 && P.mor.snd !== P.mor.a ? P.mor : null;
};

/* ---------- FEEL: timing per part (ms; minus = pushed ahead, plus = laid back) and a human touch ---------- */
S.feel = S.feel || {};
/* v1.001 WITHOUT (on the FEEL step): hear the groove dead on the grid for a moment, to judge what the feel adds */
const feelOff = () => !!S.feelOff && S.mode === 'walk' && WALK[S.walk.step] === 'feel';
/* v1.438 DRUMMERS: the FEEL step is gone; a drummer trained in one style sets the pocket for the whole band.
   feel: ms per part (minus = ahead, plus = laid back); human: looseness; sw: swing added to the beat's own;
   ghost: how often a soft snare ghost note slips in; fill: the fill they play where no song pack decides.
   The band follows: the same offsets and swing reach bass, chords, guitar and hook. A groove saved with its own FEEL keeps it (no drummer)
   v1.746 the hat/snare/perc offsets, swing and ghost rates are calibrated on the Groove MIDI Dataset (Google/Magenta, CC BY 4.0):
   dance/funk/soul/afrobeat human drumming, offsets measured relative to the kick (the kick never moves). The closed hat sits
   behind the kick in every style (the old negative hat feel had the sign backwards), the disco snare is with the kick, not laid
   back, and the open hat pushes ahead, which the perc offset carries. House has no separable subset in the data, so it is the
   disco pocket tightened. Bass/chank/keys/lead offsets have no witness in drum data and stay hand-set. */
const DRUMMERS = {
  disco: {
    n: 'DISCO',
    feel: { hat: 3, sn: 1, bass: 2, chank: -4, keys: 4, perc: -4, lead: 3 },
    hat2: -2 /* v1.860 the looser band: disco hats push slightly AHEAD (≈ -6 ms) */,
    human: 0.2,
    sw: 0.02,
    ghost: 0.35,
    fill: 'tom'
  },
  boogie: {
    n: 'BOOGIE',
    feel: { hat: 5, sn: 4, bass: 4, chank: -3, keys: 6, perc: -2, lead: 5 },
    human: 0.28,
    sw: 0.02,
    ghost: 0.55,
    fill: 'pickup'
  },
  italo: {
    n: 'ITALO',
    feel: { hat: 0, sn: 1, bass: 0, chank: 0, keys: 1, perc: 0, lead: 0 },
    human: 0.05,
    sw: 0,
    ghost: 0,
    fill: 'tom'
  },
  house: {
    n: 'HOUSE',
    feel: { hat: 2, sn: 2, bass: 1, chank: -2, keys: 3, perc: -4, lead: 2 },
    hat2: -2 /* v1.860 house hats push slightly ahead too */,
    human: 0.12,
    sw: 0.03,
    ghost: 0.2,
    fill: 'tom'
  }
};
/* v1.759 EXTRACT-ALL lane 3 (fills): fills in the records are rare (1.6% of bars) and tom-led —
   garage fills carry toms in 91.7% of fill bars (hats are 8.5% of fill notes) and italo fills in
   70.3% (kick is 12.4% of fill notes), so the house hatRoll and italo kickRoll above became tom
   fills. Only the fill field changed: the v1.746 calibrated feel/human/swing/ghost numbers are
   untouched. Boogie's pickup has no boogie world in this corpus to test against and stays.
   v1.766 TODAY verdicts: Wim rated the tom fills (house 5, italo 4) and the calibrated
   pocket (disco 4, boogie 3, house 5), so the old hatRoll/kickRoll fills and the
   pre-v1.746 hand-set pocket table are gone — the calibrated table is the only pocket. */
/* v1.762+ CONFLICTS 15: shadow hooks materialise a pattern at deal time and go
   through SHAPE like every other hook. */
/* v1.797 FAULT-CHECK F2: a lead note held across a chord change is segmented at
   the boundary and its ringing continuation re-voiced to the new chord (the
   ciSegs rescue, PLAY.lead in 50-sequencer.js) — the held rub was a proven
   defect (GOSPEL PUSH's changeover hold, fault check 2026-12-13). */
/* v1.807 PERFORMANCE LAYER (bench-approved by Wim's ear 2026-12-13 — the
   trumpet/brass A/B rounds): lead performance per patch profile —
   melody-placed accents that only add, phrase-shaped human timing, growing
   vibrato + attack scoop, a detuned section twin, slower/wider hook chorus. */
/* v1.822 LOOP 8 STRINGS: in the second half a string LINE answers itself — bar 5
   as written, the line steps up or down a scale step in bar 6, lifts in bar 7 and
   comes home on a chord tone in bar 8, with a pickup note or two in bars 7-8
   (records: 123 of 154 string tracks repeat an 8-bar block, bar 5 echoes bar 1
   in 53%, bars 7-8 run ~3.9 notes a bar against ~2.9 in bars 1-2). */
/* v1.762+ CONFLICTS 21: the fill accounting is one merged roll in lvlPlan
   (level share x pack factor). */
/* ARRANGER BATCH (JJazzLab / Band-in-a-Box deep dive): three playback-time
   transforms on the sequencer path (50-sequencer.js arrPat / setCi), the dealt
   groove is identical on both sides. 2nd and later occurrences of a block play
   a deterministic sibling of the pitched patterns; band articulation marks
   (HIT at PEAK bars 4/8, CUT at BREAK bar 1, HOLD at OUTRO bar 1) reshape the
   marked bars; in the final HOOK block's last cycle the 4th chord is swapped
   for a chord already in the song's progression. */
/* v1.865: the four FAULT HUNT / CLAUDE NOTE-FAULTS A/B flags that lived here
   (strings pedal guard, strings seam cut, chord colours, keys passing chord)
   are deleted — Wim rated all four TODAY items (pedal guard and seam cut
   "same", colours IN KEY slight, passing NO PASSING strong), so the shipped
   behaviour of each is now the only path. */
let _feelSeed = 917;
/* v1.860 BAND FEEL: the pitched parts' looseness has its own dice, so playing never shifts the dealer's Math.random stream */
const feelRnd = () => (_feelSeed = (_feelSeed * 16807) % 2147483647) / 2147483647;
let KEYFIX_OLD = false; /* KEY FIX TIMED: true = the pre-fix KEY FIX / TUNE schedule — queued plan entries dropped, only the last shift heard (the v1.830 vendor behaviour) */
let DXSTR_OLD = false; /* PATCH CUTOFF FIX 2: true = the FM strings on v1.328's 11 kHz bus (lp 5.5) instead of the strings' own 4.8 kHz ceiling. CLEANUP STAGE 2 (2026-12-20) folded the other three cutoff flags on Wim's 2026-12-17 picks: VOXCUT_OLD and DWELL_OLD deleted with the OLD values kept (the open VOX SYNTH / TALK BOX, the held BREATH LEAD / GLOW KEYS peaks), HPIANO_OLD deleted with the fix kept (the M1-style decaying envelope) — see 45-sounds.js. This flag stays: its TODAY item is still open. */
let THICK_ON = false; /* HOOK SOUNDS UPGRADED (45-sounds.js THICK_NEW): true = all fifteen upgrades; false = the seven Wim kept (THICK_WON) and the shipped rest; off until Wim has rated the TODAY items (group HOOK SOUND) */
let SNDMATCH_OLD = false; /* SUSTAIN MATCH (basics audit Check C, 2026-12-16): true = the pre-fix dealer, which could deal a decaying strings sound (harp, spiccato…) on a card written as long held lines, so the line died a fraction of a second after each bow. The shipped default reassigns the sound at deal time (stepSustain in dealPass). */
const DRUMMER_IDS = Object.keys(DRUMMERS);
const FEEL_KEYS = ['hat', 'sn', 'bass', 'chank', 'keys', 'perc', 'lead'];
/* v1.751 ENGINE CONFLICTS 1: the FEEL page was dead whenever a drummer was set, which is the
   default (a drum card or the world always names one), and TIGHT could never work at all: its
   all-zero timing is falsy, so the old check read it as "no feel set". One owner per fact now:
   a FEEL value the user set (preset, HUMAN/BAND knob, pocket drag) wins for that part, zero
   included — presence is the test, never truthiness. The drummer keeps what FEEL does not
   name: the other parts' timing, the swing, the ghosts, the fills. Picking a drummer (the
   DRUMMER button or a drum card) hands the pocket back: feelHandBack clears the FEEL values. */
const feelSet = k => S.feel && S.feel[k] != null;
const feelHandBack = () => {
  if (!S.feel) return;
  FEEL_KEYS.forEach(k => delete S.feel[k]);
  delete S.feel.human;
};
/* the drummer that fits the beat's world, until you pick one */
const drummerOf = () => {
  if (S.drummer === 'own') return null;
  if (DRUMMERS[S.drummer]) return S.drummer;
  /* a groove saved with its own FEEL timing keeps it (no drummer named: its FEEL is the pocket) */
  if (S.feel && FEEL_KEYS.some(k => feelSet(k))) return null;
  const w = (typeof KIT_WORLD !== 'undefined' && KIT_WORLD[sndId('drums')]) || S.world;
  return (
    { live: 'disco', boogie: 'boogie', italo: 'italo', cosmic: 'italo', french: 'house', ny: 'house' }[w] || 'disco'
  );
};
const drummer = () => DRUMMERS[drummerOf()] || null;
/* the Sound World's own drummer */
const worldDrummer = () =>
  ({ live: 'disco', boogie: 'boogie', italo: 'italo', cosmic: 'italo', french: 'house', ny: 'house' })[S.world] ||
  'disco';
/* TIMING THAT BREATHES: the drummer pushes a little in the bars that build into something, and sits back in the groove */
S.drBreath = 0;
const feelMs = k => {
  if (feelOff()) return 0;
  if (feelSet(k)) return S.feel[k]; /* your FEEL wins for this part, zero included (TIGHT) */
  const D = drummer();
  if (!D) return 0;
  /* v1.458 Wim: the synergy was too subtle: each drummer's push and lay-back is 1.5x stronger, so the four sound clearly apart */
  /* v1.860 BAND FEEL: the pocket doubles again (3–6 ms was below what the ear hears as feel) */
  const v = k === 'hat' && D.hat2 != null ? D.hat2 : D.feel[k] || 0;
  return 3 * v + (k === 'hat' || k === 'sn' || k === 'perc' ? S.drBreath : 0);
};
const feelT = k => feelMs(k) / 1000;
/* v0.174: a little looseness by default (genre doc: a dead-steady kick, everything else slightly loose); the kick never moves.
   v1.751: your HUMAN knob wins over the drummer's looseness, like every other FEEL value */
const human = () =>
  feelOff()
    ? 0
    : S.feel && S.feel.human != null
      ? S.feel.human
      : drummer()
        ? Math.min(0.45, drummer().human * 1.3)
        : 0.15;

/* ---------- REC MOVES: knob moves recorded over 4 bars, then replayed in the loop ---------- */
S.lanes = {};
S.recMv = null; /* v1.0: knob automation is gone; recorded moves from older saves are not played */
const PAT_KNOBS = new Set([
  'BUSY',
  'PUSH',
  'WALK',
  'VARY',
  'CHOP',
  'VOICE',
  'STYLE',
  'RUNS',
  'OCTAVE',
  'TEMPO',
  'SWING',
  'HATS'
]);
function recWrite(p, label, v) {
  const R = S.recMv;
  if (!R || R.p !== p || !S.playing) return;
  const s = (((S.ui.v ?? 0) % 64) + 64) % 64;
  if (R.from == null) R.from = S.ui.v || 0;
  const L = (S.lanes[p] = S.lanes[p] || {});
  const lane = L[label] || (L[label] = Array(64).fill(null));
  lane[s] = v;
}
function recTick() {
  const R = S.recMv;
  if (!R || R.from == null || !S.playing) return;
  if ((S.ui.v || 0) - R.from >= 64) {
    S.recMv = null;
    sgtSay('Got it. Your moves now loop every 4 bars.');
    refreshWalk();
    saveSoon();
  }
}
/* called every 16th by the sequencer: replay the lanes (pattern knobs only on the downbeat of a bar) */
function playLanes(step) {
  return;
  const L = S.lanes;
  if (!L) return;
  S.lastLane = S.lastLane || {};
  for (const p in L) {
    if (S.recMv && S.recMv.p === p) continue;
    const K = knobsFor(p),
      LL = S.lastLane[p] || (S.lastLane[p] = {});
    for (const label in L[p]) {
      const lane = L[p][label];
      let v = null;
      for (let k = 0; k < 64 && v == null; k++) {
        const s = (step - k + 64) % 64;
        if (lane[s] != null) v = lane[s];
      }
      if (v == null || LL[label] === v) continue;
      if (PAT_KNOBS.has(label) && step % 16 !== 0) continue;
      const kb = K.find(x => x.l === label);
      if (kb) {
        kb.set(v);
        LL[label] = v;
      }
    }
  }
}
