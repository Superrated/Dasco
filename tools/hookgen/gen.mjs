#!/usr/bin/env node
/* THE HOOK GENERATOR, stage 1 step 1-3 (2026-12-19, docs/handoffs/hook-generator.md). Writes candidate hook cards in
   today's card format (data/hooks.json: ev = [16th step 0-63, chord-tone number, length in 16ths, flags, scale steps
   from that chord tone]); nothing here touches the app. Pure JS, seeded: the same --seed gives the same cards.

     node tools/hookgen/gen.mjs --world=live --n=400 [--seed=1] > tools/hookgen/out/raw-live.json

   How a card is built (the records' shapes, not their notes; never a copied melody):
   1. a phrase skeleton per role (the library's r values):
      MELODY  call (3-7 beats, bars 1-2) + rest + the answer on the call's rhythm in bars 3-4 that ends differently
              (one ends open on the 3rd / 5th, the other at home), so bar 3 echoes bar 1 and bar 4 turns
      LINE    one long line (9-14 beats) from bar 1, a rest, and a short tag in bar 4 (or nothing)
      RIFF    a one-bar (or two-beat) cell played in bars 1-3, bar 4 turns; half stay at home while the chords move (stay)
      ARP     the chord broken up in 16ths or 8ths, following the chords (nf), bar 4 climbs or falls
   2. rhythm cells per beat, density drawn per role and world (on-beat landings, offbeat 8ths and pushes, 16th pickups)
   3. pitches as steps of the key (degree 7 = the root an octave up; 9 the third, 11 the fifth), turned into the card's
      chord-tone number + scale steps exactly like tools/cards/rewrite.py; a note on a quarter beat and every long note
      is a chord note (root, third, fifth: the shared landing rule), the notes between walk by step with a few leaps,
      range at most 10 degrees (about an octave and a half), the register drawn so the hook is not always on top.
   Distinctness (filter e) and the planned filters (a-d) live in plan.mjs / filter.py. */
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const WORLD = arg('world') || 'live',
  N = +(arg('n') || 300),
  SEED = +(arg('seed') || 1);
let s0 = (SEED * 7919 + { live: 11, italo: 23, french: 37, boogie: 51 }[WORLD]) % 2147483647 || 1;
const R = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
const pick = (xs, ws) => {
  const t = ws.reduce((a, b) => a + b, 0);
  let r = R() * t;
  for (let i = 0; i < xs.length; i++) if ((r -= ws[i]) < 0) return xs[i];
  return xs[xs.length - 1];
};
const wpick = obj => pick(Object.keys(obj), Object.values(obj));

/* role mix per world. BATCH 3 (2026-12-19, the records' hooks unguessed: docs/corpus-hooks-unguessed-2026-12-19.md):
   two families. The RIFF family (RIFF, ARP, HORN, LOOP) is what the records' instrumental hooks are; the VOICE family
   (MELODY, LINE) is what their sung melodies are: Dasco must sound great without a vocal, so some hooks do the singer's
   job. The share follows the records: an instrumental hook line in 22 % of LIVE records (a short horn riff when there is
   one), 17 % of BOOGIE, 50 % of ITALO (synth riffs, arps), 33 % of HOUSE (one long looping phrase). Dasco always has a
   hook, so the riff family gets more than those shares; the voice family keeps LIVE's majority. */
const ROLE_MIX = {
  live: { MELODY: 35, LINE: 15, HORN: 35, RIFF: 10, ARP: 5 },
  italo: { RIFF: 30, ARP: 30, MELODY: 30, LINE: 10 },
  french: { LOOP: 35, RIFF: 25, MELODY: 25, ARP: 10, LINE: 5 },
  boogie: { HORN: 30, RIFF: 25, MELODY: 30, LINE: 10, ARP: 5 }
}[WORLD];
/* sounds per role: the library's own pools (data/hooks.json HOOK_SND), a few per card */
const SND = {
  RIFF: ['quack', 'minilead', 'frenchfilter', 'garageorgan', 'italosq', 'odyssey', 'sublead', 'dxclav', 'dxclav3'],
  ARP: ['steelpan', 'silkpoly', 'moroder', 'pluckbell', 'junopoly', 'junopluck', 'nupluck', 'dxbell', 'tapekeys', 'dxepiano'],
  LINE: ['breathlead', 'softhorns', 'spacelead', 'odyssey', 'supersaw', 'hornens', 'minilead', 'sublead', 'solinalead', 'dxtrumpet'],
  MELODY: ['minilead', 'italosq', 'supersaw', 'hornens', 'sublead', 'tapekeys', 'odyssey', 'solinalead', 'dxtrumpet'],
  HORN: ['hornens', 'dxtrumpet', 'softhorns', 'obbrass', 'p5brass', 'dxbrass'],
  LOOP: ['frenchfilter', 'garageorgan', 'minilead', 'sublead', 'dxclav', 'm1organ', 'italosq']
};

/* beat cells: onsets inside a beat (0-3) and the weight per role. A push = the and of the beat, held over the next */
const CELLS = {
  q: [0],
  ee: [0, 2],
  e_: [0],
  re: [2],
  ess: [0, 2, 3],
  sse: [0, 1, 2],
  ssss: [0, 1, 2, 3],
  dot: [0, 3],
  rs: [3]
};
/* BATCH 3: more starts on the off 16ths for the voice family (sung melodies 20 %, Dasco 10 %) and the LIVE horn riffs (36 %) */
const CELL_W = {
  MELODY: { q: 3, ee: 6, e_: 2, re: 3, ess: 2, sse: 2, ssss: 0.5, dot: 3.5, rs: 2 },
  LINE: { q: 5, ee: 5, e_: 2, re: 2, ess: 1, sse: 1.5, ssss: 0.3, dot: 3, rs: 1 },
  RIFF: { q: 1, ee: 5, e_: 1, re: 4, ess: 3, sse: 2, ssss: 1.5, dot: 3, rs: 2 }, /* as batch 2: more off 16ths raised the riffs' portability trouble (ITALO 12.9 -> 16.8) and the records' ITALO / HOUSE hooks are not syncopated (20 % / 0 %) */
  /* a horn riff: short syncopated figures, pushes on the a of the beat */
  HORN: { q: 0.3, ee: 3, e_: 0.5, re: 2, ess: 3, sse: 3, ssss: 1, dot: 4.5, rs: 2 },
  /* a loop: an even, legato walk with an off-16th lift now and then */
  LOOP: { q: 3, ee: 5, e_: 1, re: 1, ess: 2, sse: 2, ssss: 1, dot: 3, rs: 0.5 }
};
const dens = { live: 1, italo: 1.1, french: 1.05, boogie: 1.05 }[WORLD];

/* key degree -> [chord-tone number, scale steps] (tools/cards/rewrite.py cs) and back */
const cs = d => {
  const o = Math.floor(d / 7),
    r = ((d % 7) + 7) % 7;
  return r === 6 ? [4 * (o + 1), -1] : [4 * o + (r >> 1), r % 2];
};
const isCT = d => [0, 2, 4].includes(((d % 7) + 7) % 7);
const rOf = d => ((d % 7) + 7) % 7;
/* BATCH 2 (2026-12-19): which notes of the key a hook may use, measured on batch 1's 900 cards planned in the dealer's
   grooves (tools/hookgen/README.md, "batch 2"): a hook note on the 6th clashed with the band 44-48 % of the time in HOUSE
   (33-43 % in dorian everywhere), the 3rd 27-31 % in HOUSE, a passing 2nd 12 % in the own scale and 32-63 % in the
   aeolian / dorian / harmonic / phrygian contexts; root, 4th, 5th and the 7th stayed under 6 %. So: passing notes of an
   8th or longer avoid the 2nd and the 6th (skip by a third or repeat instead), 16th passing notes keep them (banning them
   there cut the melodies' steps from 47 to 29 %), and HOUSE lands on root, 5th and 7th, with the 3rd rare, never the 6th. */
let AVOID = WORLD === 'french' ? [1, 2, 5] : [1, 5], /* passing notes of an 8th or longer */
  AVOID_SHORT = WORLD === 'french' ? [5] : []; /* 16th passing notes: only HOUSE's 6th (48 % clashes) stays out */
const LAND = WORLD === 'french' ? { 0: 0, 4: 0, 6: 0.4, 2: 2.5 } : { 0: 0, 2: 0, 4: 0 }; /* landing degree -> penalty */
const isLand = d => rOf(d) in LAND;

/* a phrase's rhythm: onsets (absolute steps) over L beats from a0; the last note lands long */
function rhythm(role, a0, L, endLong = true) {
  const W = CELL_W[role],
    on = [];
  for (let b = 0; b < L; b++) {
    const last = b === L - 1;
    if (last && endLong) {
      /* the end: on the beat, or pushed in on the and before it (then the last cell is empty) */
      const prev = on.length && on[on.length - 1];
      if (!(prev && prev === a0 + 4 * b - 2 && R() < 0.8)) on.push(a0 + 4 * b);
      break;
    }
    let c = CELLS[wpick(W)];
    if (dens > 1 && c.length < 2 && R() < dens - 1) c = CELLS.ee;
    for (const x of c) on.push(a0 + 4 * b + x);
    /* a push into the final beat, sometimes */
    if (b === L - 2 && endLong && R() < 0.3 && !on.includes(a0 + 4 * b + 2)) on.push(a0 + 4 * b + 2);
  }
  return [...new Set(on)].sort((a, b) => a - b);
}
/* lengths: legato up to the next onset (a little short of it for riffs), the last note to the phrase end */
function lengths(on, end, role) {
  return on.map((s, i) => {
    const nx = i + 1 < on.length ? on[i + 1] : end;
    let l = Math.max(1, nx - s);
    if (role === 'RIFF' && i + 1 < on.length) l = Math.min(l, R() < 0.5 ? 1 : 2);
    if (role === 'HORN' && i + 1 < on.length && l > 2) l = 2; /* a horn figure: legato inside, no held notes */
    return Math.min(l, 16);
  });
}
/* pitches for one phrase: landing notes (quarter beats, long notes) are chord tones along an arch, the rest walk */
function pitches(on, len, lo, hi, start, endType, landLen = 4) {
  const n = on.length,
    land = on.map((s, i) => s % 4 === 0 || len[i] >= landLen || i === n - 1),
    peakAt = Math.floor(n * (0.35 + 0.4 * R())),
    peak = Math.min(hi, start + 2 + Math.floor(R() * 4)),
    d = Array(n).fill(null);
  /* the landing notes first: an arch (up to the peak, down after), each the chord tone nearest the arch's line,
     moving by a step or a third mostly */
  let prev = start;
  for (let i = 0; i < n; i++) {
    if (!land[i]) continue;
    const t = i <= peakAt ? start + ((peak - start) * i) / Math.max(1, peakAt) : peak + ((endTarget(endType, lo, hi, start) - peak) * (i - peakAt)) / Math.max(1, n - 1 - peakAt);
    let best = null,
      bw = -1e9;
    for (let x = lo; x <= hi; x++) {
      if (!isLand(x)) continue;
      if (i === n - 1 && !endOk(x, endType)) continue;
      const jump = Math.abs(x - prev),
        w = -Math.abs(x - t) * 1.3 - (jump > 4 ? 4 : jump > 2 ? 1.2 : 0) - (jump === 0 ? 0.6 : 0) - LAND[rOf(x)] + R() * 1.6;
      if (w > bw) {
        bw = w;
        best = x;
      }
    }
    d[i] = best ?? prev;
    prev = d[i];
  }
  /* the notes between: passing steps toward the next landing, neighbour notes, a repeat now and then */
  for (let i = 0; i < n; i++) {
    if (d[i] != null) continue;
    const a = i > 0 ? d[i - 1] : start;
    let j = i;
    while (j < n && d[j] == null) j++;
    const b = j < n ? d[j] : a,
      left = j - i,
      dir = Math.sign(b - a);
    let x;
    if (dir && Math.abs(b - a) > left) x = a + dir;
    else if (dir && R() < 0.75) x = a + dir;
    else x = R() < 0.35 ? a : a + (R() < 0.5 ? 1 : -1) * (Math.abs(b - a) <= 1 && R() < 0.5 ? 2 : 1);
    if (i === 0 && j < n) x = b - (R() < 0.6 ? 1 : 2); /* a pickup comes from below by step */
    /* a passing note on the 2nd or 6th (HOUSE: the 3rd too) moves on to the next note of the way instead, or repeats */
    const AV = len[i] >= 2 ? AVOID : AVOID_SHORT;
    if (AV.includes(rOf(x))) {
      const alt = [x + (dir || 1), x - (dir || 1), a].filter(y => !AV.includes(rOf(y)) && Math.abs(y - a) <= 3);
      x = alt.length ? alt[0] : a;
    }
    d[i] = Math.max(lo, Math.min(hi, x));
  }
  return d;
}
function endOk(x, t) {
  const r = ((x % 7) + 7) % 7;
  return t === 'home' ? r === 0 : t === 'open' ? (WORLD === 'french' ? r === 4 || r === 6 : r === 2 || r === 4) : isLand(x);
}
function endTarget(t, lo, hi, start) {
  return t === 'home' ? Math.max(lo, start - 1) : start + 2;
}
const ev = (s, d, l, f) => {
  const [c, sd] = cs(d);
  const e = [s, c, l];
  if (f || sd) e.push(f || '');
  if (sd) e.push(sd);
  return e;
};

function melody(role) {
  /* register: the hook is the top part on 59 % of the records' steps, so the middle of the line is drawn, not fixed */
  const mid = pick([5, 7, 9, 10], [2, 4, 3, 1]),
    lo = mid - 4,
    hi = mid + 5,
    start = pick([mid - 2, mid, mid + 2], [1, 2, 1]);
  let st = start;
  while (!isLand(st) || LAND[rOf(st)] > 1) st++;
  if (role === 'MELODY') {
    const Lc = pick([3, 4, 5, 6, 7], [1, 3, 3, 2, 1]),
      a0 = pick([0, 2, 4, -2], [2, 3, 1, 3]), /* -2: a pickup in bar 2's last beat... of the turn before (wraps). BATCH 3: records' phrases start on beat one 11-14 %, Dasco's 50 %: fewer on the one */
      first = Math.max(0, a0);
    const on = rhythm('MELODY', first, Lc).filter(s => s < 30),
      end = Math.min(30, first + 4 * Lc),
      len = lengths(on, end, 'MELODY'),
      openFirst = R() < 0.65,
      A = pitches(on, len, lo, hi, st, openFirst ? 'open' : 'home');
    /* the answer: the call's rhythm a bar pair later; its first part the same notes, the ending new */
    const keep = Math.max(1, Math.floor(on.length * (0.45 + 0.25 * R()))),
      tail = pitches(on.slice(keep), len.slice(keep), lo, hi, A[keep - 1], openFirst ? 'home' : 'open'),
      B = A.slice(0, keep).concat(tail);
    const out = [];
    on.forEach((s, i) => out.push(ev(s, A[i], len[i], i === 0 || s % 16 === 0 ? 'a' : '')));
    on.forEach((s, i) => out.push(ev(s + 32, B[i], len[i] + (i === on.length - 1 && R() < 0.4 ? 2 : 0), i === 0 || s % 16 === 0 ? 'a' : '')));
    /* a pickup into the next call (bar 4's last beat), sometimes */
    if (a0 === -2) {
      const p = A[0] - 1;
      out.push(ev(62, p, 2, ''));
    }
    return { ev: out.sort((a, b) => a[0] - b[0]), skel: `call ${Lc}b, answer ${openFirst ? 'home' : 'open'}` };
  }
  /* LINE: one long phrase, then a short tag in bar 4 */
  const L = pick([9, 10, 11, 12, 13, 14], [1, 2, 3, 3, 2, 1]),
    on = rhythm('LINE', 0, L),
    end = 4 * L,
    len = lengths(on, end, 'LINE'),
    D = pitches(on, len, lo, hi, st, R() < 0.5 ? 'home' : 'open'),
    out = on.map((s, i) => ev(s, D[i], len[i], i === 0 ? 'a' : ''));
  if (end <= 52 && R() < 0.7) {
    const t0 = pick([52, 54, 56], [1, 1, 2]),
      ton = rhythm('MELODY', t0, Math.max(1, Math.floor((64 - t0) / 4))).filter(s => s < 64),
      tl = lengths(ton, 64, 'MELODY'),
      T = pitches(ton, tl, lo, hi, D[D.length - 1], 'any');
    ton.forEach((s, i) => out.push(ev(s, T[i], tl[i], '')));
  }
  return { ev: out, skel: `line ${L}b` };
}
function riff() {
  /* a cell of one bar or two beats, low (degrees 0-8), played three times; bar 4 turns */
  const cellBeats = pick([4, 2], [3, 1]);
  let on = rhythm('RIFF', 0, cellBeats, false);
  if (on.length < 2) on = [0, 2, 3, 6].filter(s => s < 4 * cellBeats);
  /* batch 1: riffs walking through the whole key measured the worst trouble of every role (24 vs 12 for melodies);
     root / fifth / octave riffs fixed that but leapt; batch 2 walks the safe ladder (riffPitches) */
  const len = lengths(on, 4 * cellBeats, 'RIFF'),
    D = riffPitches(on, len),
    out = [];
  for (let o = 0; o < 48; o += 4 * cellBeats) on.forEach((s, i) => out.push(ev(s + o, D[i], len[i], s % 8 === 0 ? 'a' : '')));
  /* bar 4: the cell's first half, then a turn up or down to an open note */
  const half = on.filter(s => s < 8),
    tOn = rhythm('RIFF', 56, 2, true).filter(s => s < 64),
    tl = lengths(tOn, 64, 'RIFF'),
    T = riffPitches(tOn, tl, true);
  half.forEach(s => {
    const i = on.indexOf(s);
    out.push(ev(48 + s, D[i], len[i], s % 8 === 0 ? 'a' : ''));
  });
  tOn.forEach((s, i) => out.push(ev(s, T[i], tl[i], i === tOn.length - 1 ? 'a' : '')));
  return { ev: out.sort((a, b) => a[0] - b[0]), skel: `riff ${cellBeats}b cell` };
}
/* BATCH 3: HORN, the LIVE / BOOGIE instrumental hook (records: phrases of 3.4 beats, 4.5 per 8 bars, 36 % on the off 16ths,
   steps 44 %, call 59-97 %): a one-bar call of 2-3 beats, a short rest, the answer in bar 2 on the same rhythm with a new
   ending; bars 3-4 play bars 1-2 again, bar 4's last note turns. Narrow range (a horn section's figure), mostly steps,
   a note on a beat or a long note on a chord tone (the landing rule). Card role RIFF (the app's hook roles), gen.type HORN. */
function horn() {
  /* lab runs 1-2: answering in bar 2 made 8 phrases of 2.5 beats per 8 bars (records 4.5 of 3.4), and the safe-note
     ladder made them leap (steps 17 %, records 44 %). Now: 7 in 10 answer a bar apart (call in bar 1, answer in bar 3,
     bars 2 and 4 rest: about 4 phrases per 8 bars, sounding ~40 %), 3 in 10 answer in bar 2 (call and answer in each
     bar pair); pitches step through the notes that measured safe (root, 3rd, 4th, 5th, 7th: no 2nd or 6th even as a
     16th), chord notes on the beats */
  const L = pick([3, 4], [2, 1]),
    apart = R() < 0.7,
    a0 = pick([0, 1, 2, 3], [1.5, 1, 2, 2]); /* where the call starts: often after the one (records 11 % on beat one) */
  const on = rhythm('HORN', 0, L, true)
    .map(x => x + a0)
    .filter(x => x < 15);
  if (on.length < 3) return { ev: [], skel: 'horn' };
  const end = Math.min(16, on[on.length - 1] + 2),
    len = lengths(on, end, 'HORN'),
    mid = pick([6, 7, 8, 9], [2, 3, 3, 1]),
    lo = mid - 2,
    hi = mid + 3;
  let st = mid;
  while (!isLand(st) || LAND[rOf(st)] > 1) st++;
  const av0 = [AVOID, AVOID_SHORT];
  AVOID_SHORT = AVOID; /* no 2nd or 6th as a passing 16th in a horn figure */
  const open = R() < 0.6,
    A = pitches(on, len, lo, hi, st, open ? 'open' : 'home'),
    keep = Math.max(1, on.length - pick([1, 2], [2, 1])),
    B = A.slice(0, keep).concat(pitches(on.slice(keep), len.slice(keep), lo, hi, A[keep - 1], open ? 'home' : 'open'));
  [AVOID, AVOID_SHORT] = av0;
  const out = [],
    put = (o, D) => on.forEach((s, i) => out.push(ev(s + o, D[i], len[i], i === 0 || (s + o) % 16 === 0 ? 'a' : '')));
  if (apart) {
    put(0, A);
    put(32, B);
  } else {
    put(0, A);
    put(16, B);
    put(32, A);
    put(48, B);
  }
  return { ev: out.sort((a, b) => a[0] - b[0]), skel: `horn ${L}b call from 16th ${a0}, answer ${apart ? 'a bar apart' : 'in bar 2'}` };
}
/* BATCH 3: LOOP, the HOUSE instrumental hook (records: one phrase over the 8 bars, 89 % of the loop sounding, steps 61 %,
   call 87 %): a two-bar (sometimes four-bar) legato phrase with no rest of a beat, played twice, the second time with its
   last note or two changed half the time; narrow and stepwise. Card role RIFF, gen.type LOOP. */
function loop() {
  const bars = pick([2, 4], [3, 1]),
    beats = 4 * bars - 1,
    on = rhythm('LOOP', 0, beats, true).filter(x => x < 16 * bars),
    end = 16 * bars,
    /* legato, but never across a half bar: the chord may change there (a held note over the change rubbed: the first run's
       LOOPs failed portability 96 of 109) */
    len = on.map((s, i) => Math.max(1, Math.min(16, (i + 1 < on.length ? on[i + 1] : end) - s, 8 - (s % 8)))),
    mid = pick([5, 6, 7, 8], [2, 3, 3, 1]),
    lo = mid - 3,
    hi = mid + 3;
  let st = mid;
  while (!isLand(st) || LAND[rOf(st)] > 1) st++;
  /* every note of an 8th or longer is a chord note (the first LOOP runs: held passing 4ths rubbed the chord's 3rd and
     96 of 108 failed portability) */
  const D = pitches(on, len, lo, hi, st, 'any', 2),
    out = [];
  for (let o = 0; o < 64; o += end) {
    const last = o + end >= 64 && R() < 0.5;
    on.forEach((s, i) => {
      let d = D[i];
      if (last && i >= on.length - 2 && !(s % 4 === 0)) d = Math.max(lo, Math.min(hi, d + pick([1, -1], [1, 1])));
      out.push(ev(s + o, d, len[i], i === 0 || (s + o) % 16 === 0 ? 'a' : ''));
    });
  }
  return { ev: out.sort((a, b) => a[0] - b[0]), skel: `loop ${bars} bars` };
}
/* BATCH 2: a riff walks a ladder of the notes that measured safe under the band in every scale (5th and 7th below the
   root, root, 3rd, 4th, 5th, 7th, octave, written an octave up so no chord-tone number goes below 0; HOUSE without the 3rd): a step or a repeat mostly, a skip now and then, never the
   octave leaps of batch 1's root / fifth / octave riffs (ITALO hooks leapt on 48 % of their moves, riffs 64 %).
   A note on a beat or a long note stands on root, 5th or 7th (a chord note: the shared landing rule). */
const LADDER = WORLD === 'french' ? [4, 6, 7, 10, 11, 13, 14] : [4, 6, 7, 9, 10, 11, 13, 14];
function riffPitches(on, len, turn) {
  let k = LADDER.indexOf(pick([7, 11], [3, 1])),
    D = [];
  on.forEach((s, i) => {
    const strong = s % 4 === 0 || len[i] >= 4;
    let mv = pick([0, 1, -1, 2, -2], [2.5, 3, 3, 0.6, 0.6]);
    if (turn && i === on.length - 1) mv = 1;
    let j = Math.max(0, Math.min(LADDER.length - 1, k + mv));
    if (strong) {
      /* the nearest ladder note that is root, 5th or 7th */
      const ok = q => [0, 4, 6].includes(rOf(LADDER[q]));
      let best = null;
      for (let dq = 0; dq < LADDER.length && best == null; dq++) best = ok(j - dq) ? j - dq : ok(j + dq) ? j + dq : null;
      j = best ?? j;
    }
    k = j;
    D.push(LADDER[k]);
  });
  return D;
}
function arp() {
  /* chord-tone numbers (0 root, 1 third, 2 fifth, 3 seventh, +4 an octave) and an optional scale step from it, a figure
     per bar, the chord follows. BATCH 2: close figures (each note a third or a step from the last, the figure's end
     leading back into its start) and short scale runs through the notes that measured safe (3rd -> 4th -> 5th, octave ->
     7th -> 5th); batch 1's figures jumped the octave (ITALO arps leapt on 68 % of their moves). Bar 4 lifts the figure
     by one chord note instead of an octave. */
  const rate = pick([1, 2], [3, 2]), /* 16ths or 8ths */
    figs = [
      [[0], [1], [2], [1]],
      [[2], [1], [0], [1]],
      [[0], [1], [2], [3], [2], [1]],
      [[1], [2], [3], [2]],
      [[0], [1], [1, 1], [2], [1, 1], [1]],
      [[4], [4, -1], [2], [2, -1], [1], [2, -1], [2], [4, -1]],
      [[2], [2, -1], [1], [0], [1], [2, -1]],
      [[0], [1], [2], [4], [2], [1]]
    ],
    f0 = figs[Math.floor(R() * figs.length)],
    rot = Math.floor(R() * f0.length), /* the figure may start anywhere in its cycle */
    f = f0.slice(rot).concat(f0.slice(0, rot)),
    up = R() < 0.3 ? 4 : 0, /* the whole figure an octave up (no leap inside it) */
    lift = pick(['up', 'back', 'none'], [2, 1, 1]), /* bar 4: one chord note higher, the figure backwards, or as is */
    rest = R() < 0.35, /* a breath: the last beat of bars 2 and 4 empty */
    out = [];
  let k = 0;
  for (let s = 0; s < 64; s += rate) {
    const bar = s >> 4,
      inBar = s % 16;
    if (rest && (bar === 1 || bar === 3) && inBar >= 12) continue;
    const late = bar === 3 && inBar >= 8,
      [c0, sd] = late && lift === 'back' ? f[(f.length - 1 - (k++ % f.length) + f.length) % f.length] : f[k++ % f.length],
      c = c0 + up + (late && lift === 'up' ? 1 : 0);
    const e = [s, c, rate, inBar % 8 === 0 ? 'a' : ''];
    if (sd) e.push(sd);
    out.push(e);
  }
  return { ev: out, skel: `arp ${rate === 1 ? '16ths' : '8ths'}${rest ? ' breath' : ''}${up ? ' high' : ''} bar 4 ${lift}, fig ${f.map(x => x.join('')).join('.')}` };
}
/* hookShape (24-generators.js) rewrites a RIFF / MELODY card whose four bars never repeat; ours must repeat */
function repeats(E) {
  const bar = b =>
    E.filter(e => e[0] >> 4 === b)
      .map(e => (e[0] % 16) + ':' + e[1] + ':' + (e[4] || 0))
      .join(' ');
  const B = [0, 1, 2, 3].map(bar);
  return B[0] === B[1] || B[0] === B[2] || B[2] === B[3] || B[1] === B[3];
}
/* the landing rule the rewrite tool enforces: a note on a quarter beat is a chord note (for key cards) */
function landingOk(E, role) {
  if (role === 'ARP') return true;
  return E.every(e => e[0] % 4 || !e[4] || (e[1] % 4 === 0 && e[4] === -1));
}

const cards = [],
  seen = new Set(),
  why = {};
let tries = 0,
  fails = 0,
  role = wpick(ROLE_MIX);
while (cards.length < N && tries < N * 30) {
  tries++;
  /* a role whose shapes run out (the arps have fewer) gives way after 60 misses in a row */
  if (++fails > 60) {
    role = wpick(ROLE_MIX);
    fails = 0;
  }
  /* the role is drawn once per card and kept through retries, so the mix stays the world's */
  const g = role === 'ARP' ? arp() : role === 'RIFF' ? riff() : role === 'HORN' ? horn() : role === 'LOOP' ? loop() : melody(role),
    E = g.ev.filter(e => e[0] >= 0 && e[0] < 64);
  if (E.length < 4) {
    why.short = (why.short || 0) + 1;
    continue;
  }
  if ((role === 'MELODY' || role === 'RIFF' || role === 'HORN' || role === 'LOOP') && !repeats(E)) {
    why[role + ' no repeat'] = (why[role + ' no repeat'] || 0) + 1;
    continue;
  }
  if (!landingOk(E, role)) {
    why[role + ' landing'] = (why[role + ' landing'] || 0) + 1;
    continue;
  }
  const key = JSON.stringify(E.map(e => [e[0], e[1], e[4] || 0]));
  if (seen.has(key)) {
    why[role + ' twin'] = (why[role + ' twin'] || 0) + 1;
    continue;
  }
  seen.add(key);
  const i = cards.length + 1,
    S = SND[role],
    snd = [];
  while (snd.length < 3) {
    const x = S[Math.floor(R() * S.length)];
    if (!snd.includes(x)) snd.push(x);
  }
  const H = {
    n: `GEN ${WORLD.toUpperCase()} ${String(i).padStart(3, '0')}`,
    r: role === 'HORN' || role === 'LOOP' ? 'RIFF' : role, /* the app's hook roles; the type stays in gen.type */
    d: g.skel,
    mode: 'chord',
    ev: E,
    snd,
    echo: role === 'ARP' ? 0.15 : role === 'RIFF' || role === 'HORN' || role === 'LOOP' ? 0.1 : 0.25,
    gen: { world: WORLD, seed: SEED, skel: g.skel, type: role }
  };
  /* half the riffs stay at home while the chords move, half follow the chord (the filters decide which survive:
     the first batch's HOUSE riffs that stayed broke in most scales) */
  if (role === 'RIFF' && R() < 0.5) {
    H.stay = 1;
    H.d += ', stays';
  }
  if (role === 'MELODY' || role === 'LINE') H.reshape = 1;
  if (role === 'ARP') H.nf = 1;
  cards.push(H);
  role = wpick(ROLE_MIX);
  fails = 0;
}
process.stdout.write(JSON.stringify(cards) + '\n');
process.stderr.write(`${WORLD}: ${cards.length} cards from ${tries} tries; rejected: ${JSON.stringify(why)}\n`);
