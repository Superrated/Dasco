/* ---------- PATTERN LIBRARIES (cards-out-of-code, phase 2: the patterns are data) ----------
   The pattern tables of this file — PERC_T / PERC_VAR / PERC_MAIN / PERC_G / PERC_FIT,
   BASS_LIB, GTR_LIB / GTR_LINES, KEYS_LIB / KEYS_HELD / KEYS_NEW — live in
   data/patterns.json now and land here through loadPatterns(), which 05-data.js
   calls once the data files have landed (the boot sits behind that barrier, so
   no dealer ever reads a table that has not arrived). What stays in this file
   is the code that acts on them: the dealers, the skip lists, the decks and
   the weight tables. Provenance of the data file: tools/extract-phase2.mjs —
   it evaluates the pre-extraction file once and writes the finished tables
   (the v1.0 pushes, the BASS_ADD merge, the v1.109 BASS_ANSWER rewrite, the
   v1.812 BASS_CLOSE appends and the sound aliases are all baked in); the
   comments that lived with the patterns are in that script's header and in
   this file's git history. Design: dasco-cards-data/DESIGN.md §1.2.
   The formats the data is written in:
   - percussion: lane strings per pattern (sh/hi/lo/tb/cb), a digit is a
     velocity, '.' is a rest; PERC_FIT values are sound NAMES, resolved at
     play time — never kit data.
   - bass: one string per line, a comma list of 'step degree len [flags]'
     tokens relative to the chord (the format parseBass reads): 'o' octave,
     'b' flat-side, 'x' ghost, '<'/'<<' falls, 'A' accent, trailing letters
     are articulations.
   - guitar: 64 chars over 'd m R r n .' (down / mute / ring / ring on the
     top 3 strings / noise / rest); GTR_LINES are picked chord tones
     (0 root, 1 3rd, 2 5th, 3 7th, 4 root up, 5 3rd up).
   - keys: rhythm strings, a digit is a velocity, '.' is a rest; strings
     over 32 chars are written 4-bar comps. The sound aliases the old code
     shared by reference (wurli/dxep/vibes/fmep read the rhodes rows, organ
     the piano rows, ...) are written out in full in the data — equal
     copies, and nothing in the engine mutates them. */
let PERC_T = null,
  PERC_VAR = null,
  PERC_MAIN = null,
  PERC_G = null,
  PERC_FIT = null,
  BASS_LIB = null,
  BASS_LIB_OLD = null,
  BASS_LIB_NEW = null,
  GTR_LIB = null,
  GTR_LINES = null,
  KEYS_LIB = null,
  KEYS_HELD = null,
  KEYS_NEW = null,
  KEYS_BEAT = null;
function loadPatterns(d) {
  PERC_T = d.PERC_T;
  PERC_VAR = d.PERC_VAR;
  PERC_MAIN = d.PERC_MAIN;
  PERC_G = d.PERC_G;
  PERC_FIT = d.PERC_FIT;
  /* THE BASS CARD REWRITE (2026-12-18): data/patterns.json carries the library as it was (BASS_LIB) and as rewritten
     (BASS_LIB2); bassPatSet picks one (BASSPAT_OLD) */
  BASS_LIB_OLD = d.BASS_LIB;
  BASS_LIB_NEW = d.BASS_LIB2 || d.BASS_LIB;
  BASS_LIB = BASSPAT_OLD ? BASS_LIB_OLD : BASS_LIB_NEW;
  GTR_LIB = d.GTR_LIB;
  GTR_LINES = d.GTR_LINES;
  KEYS_LIB = d.KEYS_LIB;
  KEYS_HELD = d.KEYS_HELD;
  KEYS_NEW = d.KEYS_NEW;
  KEYS_BEAT = d.KEYS_BEAT || {}; /* ON THE BEAT (stage C): the keys rhythms that state the beat, indexes 4000 + i */
}
/* ---------- THE BASS CARD REWRITE (2026-12-18, Wim: fix all four leans, look at pinned notes for pedal bass) ----------
   Measured against the records (docs/listening/bass-cards-vs-corpus-2026-12-18.md) the cards leaned four ways: too many
   octave moves in LIVE, lines that never play beat one dealt in LIVE and ITALO, LIVE too root-heavy, ITALO too sparse and
   long. The rewrite (BASS_LIB2 in data/patterns.json, same indexes, two lines appended to ITALO OCTAVES):
   - STRUT GROOVE 1-12 and TIGHT FUNK 1, 3-10, 12-13: the rhythm cells stay, the octaves become fifths and sevenths below
     the root, thirds and passing notes, mostly off the beat (a slap line keeps one pop a bar or less);
   - OCTAVE DISCO 1, 5, 6, 11-14 and ONE-NOTE PUMP 2, 4, 6, 8: 8th-note pulses (about 8 short notes a bar), the octave on
     some offbeats only, root pulses for the Munich side;
   - AFTER THE KICK 2, 5, 8, 10, 15, OFFBEAT HOUSE 3, 9, 11, HOUSE BOUNCE 2, 5, 9: a short root on each downbeat (the
     "one and the offbeats" cell); the other kick-avoiding lines stay as they were, for HOUSE;
   - ITALO OCTAVES 10-11 (new, rest pool): the pump with its offbeats pinned to the home root (flag k, below).
   The deal changes with it (BASS_WORLD_NEW, BASS_ONE_W) and LIVE has no automatic pedal bar any more (bassPedalBar,
   00-core.js). BASSPAT_OLD = everything as it was; reset by tnResetAB. Old saved grooves need not keep
   playing (Wim, 2026-12-17): a saved style + line plays the rewritten line. */
let BASSPAT_OLD = false;
/* the pin in a card (flag k): a SAFE pin — the note keeps its home-chord pitch while the chords move, and moves only
   where it would rub (a half step above a chord note, on any beat, or out of the key; autoPin). BASSPIN_OFF plays a k
   note as an ordinary note that follows the chord (the TODAY A/B of the pinned pump) */
/* Wim's ear (2026-12-18, docs/listening/today-2026-12-18-v1.939-bass-cards-air.txt): the pinned octave pump lost strongly,
   the pinned root pulse a draw — pins in cards are OFF; the k notes follow the chords. BASSPIN_OFF = false = the pins again */
let BASSPIN_OFF = true;
/* ITALO AIR (GEN.bass, 24-generators.js): in ITALO an 8th-pulse bass note that moves to another note (the octave pump)
   holds BASS_AIR_LEN 16ths instead of one; a repeated note stays clipped (Wim's ear, v1.939: the octave pump fuller, the
   one-note root pump clipped, strongly). BASSAIR_ALL = the v1.939 rule (every pulse note longer);
   BASSAIR_OFF = the short pump as before (the TODAY A/B) */
let BASSAIR_OFF = false,
  BASSAIR_ALL = false;
const BASS_AIR_LEN = 1.5;
/* THE GLUE, piece 3: THE BASS HOLDS LONGER (2026-12-19, docs/handoffs/glue.md). On 200 lab grooves the bass was silent on
   39 % of the 16ths in every world (records: LIVE 30, BOOGIE 25, ITALO 25, HOUSE 20); only ITALO AIR had touched it.
   Now a dealt bass note followed by a short gap (up to BASS_HOLD[world] 16ths) holds into the next note. Never across a
   chord change (a bar line, the middle of a split bar), never an approach, ghost or dead note, never a line you wrote.
   The pumps keep their air where Wim chose it: an 8th-note pump follows ITALO AIR's rule in every world (a moving pulse
   note a dotted 16th, a repeated one clipped, Wim's ear v1.939-940), never held through; HOUSE BOUNCE keeps its short
   notes out of the kick's way. BASSHOLD_OFF = as
   before (the TODAY A/B rebuilds the bass from its card). */
let BASSHOLD_OFF = false;
const BASS_HOLD = { live: 1, boogie: 1, italo: 1, cosmic: 1, french: 2, ny: 1 }; /* lab, 200 deals: bass silent 39 -> 24 % (records 26; HOUSE 25, its target from the genre research: offbeat notes end as the next kick starts) */
function bassHold(p, st) {
  const w = typeof worldId === 'function' ? worldId() : null,
    G = BASS_HOLD[w] || 2,
    L = p.length,
    dead = e => !e || e.ghost || e.tone === 'x';
  if (st === 'bounce') return;
  for (let s = 0; s < L; s++) {
    const e = p[s];
    if (dead(e) || e.ap != null || e.ln || e.lnTo != null) continue;
    let n = s + 1;
    while (n < L && !p[n]) n++;
    const len = e.len || 1,
      gap = n - (s + len);
    if (gap < 1 || gap > G) continue;
    /* never across a chord change: the next bar line, or the middle of a split bar */
    const bar = Math.floor(s / 16),
      edge = (splitBar(bar % 4) && s % 16 < 8 ? bar * 16 + 8 : (bar + 1) * 16);
    if (n > edge) continue;
    /* an 8th-note pump (a short note, the next one an 8th later): ITALO AIR's rule in every world (Wim's ear, v1.939:
       the moving octave pump fuller, a dotted 16th; the one-note root pump clipped, strongly) */
    if (n - s === 2 && len <= 1.5) {
      const nx = n < L ? p[n] : null;
      if (nx && !(nx.tone === e.tone && !nx.dn === !e.dn && nx.ap == null)) e.len = Math.max(len, BASS_AIR_LEN);
      continue;
    }
    e.len = n - s;
  }
}
/* not dealt any more (0-based): same rhythm as a sibling, 16 notes in every bar, or three notes and every bar the same */
const BASS_SKIP = {
  octave: [1, 2, 3, 6, 7, 8, 9],
  italo: [1, 2, 3],
  moog: [1, 2, 4, 5],
  offbeat: [0, 5, 7],
  after: [2, 5],
  one: [6]
};
/* THE BASS DECKS (deck collapse, Wim's yes 2026-12-16): ONE deck definition for every path that picks a
   bass line. The card dealer (bassDealLine) and the song generator (bassLinePick) used to read three
   load-order markers (BASS_TIER / BASS_N0 / BASS_N1) and disagreed: the generator's pool stopped at the
   pre-append library edge, so the v1.0 BASS_ADD lines and the v1.812 CLOSE lines were main-deck for the
   dealer but unreachable or rest-only for the generator — and the generator never honoured BASS_SKIP, so
   retired lines could surface in generated songs. Now the deck is data: one character per line of the
   style's library — M = main deck (the 4-in-5 pool), R = rest pool (the 1-in-5 pool only), S = skipped
   (BASS_SKIP; never picked anywhere). Generated once from the old markers under the dealer's semantics
   by tools/bass-deck-gen.py and checked in; the dealer's classes are unchanged by construction, the
   generator now deals the same decks. If you append a line to a library, extend its string here in the
   same commit — bass_deck_one_definition and libraries_have_their_sizes guard the lengths. */
const BASS_DECK_OLD = {
  chic: 'MMMMMMMMMRRRMMM',
  funk: 'MMMMMMMMMMRRRMMM',
  octave: 'MSSSMMSSSSMMMM',
  italo: 'MSSSMMMMM',
  one: 'MMMMMMSM',
  moog: 'MSSMSSMM',
  offbeat: 'SMMMRSRSMMMMM',
  dub: 'MMMMMMM',
  evolve: 'MMMMRRRR',
  after: 'MMSMMSMMMMMRRRMM',
  bounce: 'MMMMMMMMMM'
};
/* the rewrite's decks: the same, plus the two pinned pumps appended to ITALO OCTAVES — in the rest pool (one deal in
   five) until Wim has heard the pin: the TODAY items play them on purpose */
const BASS_DECK_NEW = { ...BASS_DECK_OLD, italo: BASS_DECK_OLD.italo + 'RR' };
/* the deck in use (bassPatSet fills it in place, so every reader keeps the same object) */
const BASS_DECK = { ...(BASSPAT_OLD ? BASS_DECK_OLD : BASS_DECK_NEW) };
/* the two pools of each style, split from BASS_DECK (again on every bassPatSet) */
const BASS_POOLS = {};
function bassPoolsBuild() {
  for (const st in BASS_DECK) {
    const main = [],
      ok = [];
    [...BASS_DECK[st]].forEach((c, i) => {
      if (c === 'S') return;
      ok.push(i);
      if (c === 'M') main.push(i);
    });
    BASS_POOLS[st] = { main, ok };
  }
}
bassPoolsBuild();
/* an unknown style picks from its whole library, as it did before the collapse */
const bassPools = st => {
  if (BASS_POOLS[st]) return BASS_POOLS[st];
  const all = (BASS_LIB[st] || BASS_LIB.chic).map((_, i) => i);
  return { main: all, ok: all };
};
/* each style's base weight in the world style vote (wst in 46a-cards.js), which BASS_WORLD multiplies
   per world. These numbers were BASS_TIER's second life — the tier count doubled as the vote weight —
   so they stay as their own table, unchanged (bass_deck_one_definition pins them): weights, not decks. */
const BASS_STYLE_W = { chic: 9, funk: 10, octave: 10, italo: 6, one: 8, moog: 6, offbeat: 4, dub: 7, evolve: 4, after: 11, bounce: 8 };
/* v1.754 bass batch: the world votes on the bass style (used by wst in 46a-cards.js). On the records, octave
   bounce, density and colour are world traits — italo bounces, the live worlds stay low — but the base
   weights alone dealt every style everywhere. These multipliers bend the style weights per sound world;
   a bias, never a ban */
const BASS_WORLD_OLD = {
  live: {
    chic: 2,
    funk: 2,
    octave: 0.25,
    italo: 0.2,
    one: 0.7,
    moog: 0.45,
    offbeat: 0.6,
    dub: 0.5,
    evolve: 0.5,
    after: 0.6,
    bounce: 0.5
  },
  boogie: {
    chic: 1.2,
    funk: 1.4,
    octave: 0.4,
    italo: 0.25,
    one: 1.6,
    moog: 0.7,
    offbeat: 0.8,
    dub: 0.7,
    evolve: 0.6,
    after: 0.9,
    bounce: 0.9
  },
  italo: {
    chic: 0.5,
    funk: 0.5,
    octave: 1.8,
    italo: 2.2,
    one: 0.7,
    moog: 1,
    offbeat: 0.5,
    dub: 0.4,
    evolve: 0.5,
    after: 0.5,
    bounce: 0.6
  },
  cosmic: {
    chic: 0.7,
    funk: 0.7,
    octave: 0.6,
    italo: 0.6,
    one: 0.6,
    moog: 2,
    offbeat: 0.5,
    dub: 1,
    evolve: 1.2,
    after: 0.5,
    bounce: 0.5
  },
  french: {
    chic: 0.8,
    funk: 0.8,
    octave: 0.35,
    italo: 0.3,
    one: 1.2,
    moog: 0.7,
    offbeat: 1.1,
    dub: 1.6,
    evolve: 1.4,
    after: 1.1,
    bounce: 1.1
  },
  ny: {
    chic: 0.6,
    funk: 0.7,
    octave: 0.3,
    italo: 0.25,
    one: 1.5,
    moog: 0.6,
    offbeat: 1.7,
    dub: 1,
    evolve: 0.8,
    after: 1.7,
    bounce: 1.6
  }
};
/* THE BASS CARD REWRITE: the world vote as rewritten. LIVE: the kick-avoiding styles and ONE-NOTE PUMP (the root-heavy
   pedal) less; ITALO: the 8th-pulse styles (ITALO OCTAVES, MOOG, OCTAVE DISCO, ONE-NOTE PUMP) more, the sparse and
   kick-avoiding ones less; COSMIC (the sunset and cosmic packs): the kick-avoiding styles less. BOOGIE is parked and
   HOUSE (french, ny) is not steered on the corpus: both as they were. */
const BASS_WORLD_NEW = {
  ...BASS_WORLD_OLD,
  live: { ...BASS_WORLD_OLD.live, one: 0.35, offbeat: 0.35, after: 0.4, bounce: 0.35 },
  italo: {
    chic: 0.4,
    funk: 0.4,
    octave: 1.6,
    italo: 2.4,
    one: 1.4,
    moog: 1.6,
    offbeat: 0.3,
    dub: 0.3,
    evolve: 0.35,
    after: 0.3,
    bounce: 0.3
  },
  cosmic: { ...BASS_WORLD_OLD.cosmic, offbeat: 0.3, after: 0.3, bounce: 0.3 }
};
/* the vote in use (filled in place by bassPatSet: tools/brute-force bends it in place too) */
const BASS_WORLD = JSON.parse(JSON.stringify(BASSPAT_OLD ? BASS_WORLD_OLD : BASS_WORLD_NEW));
/* BEAT ONE (the rewrite): records play beat one in nearly every bar outside house (LIVE p10 37%, ITALO p10 76%). A line
   that leaves beat one out in some bars is dealt less in these worlds, by the share of bars it leaves out: weight x
   (f + (1 - f) x the share of bars that play beat one). HOUSE (french, ny): offbeat bass is the house idiom, no bend. */
const BASS_ONE_W = { live: 0.15, italo: 0.1, cosmic: 0.2, boogie: 0.3 },
  BASS_ONE_C = {};
function bassLineOne(st, i) {
  const K = st + ':' + i;
  if (BASS_ONE_C[K] == null) {
    const on = new Set();
    let bars = 2;
    (BASS_LIB[st][i] || '').split(',').forEach(tk => {
      const t = tk.trim().split(' '),
        s0 = +t[0];
      if (s0 >= 32) bars = 4;
      if (t[1] && t[1] !== 'x' && Math.abs(s0 - Math.round(s0)) < 1e-6 && Math.round(s0) % 16 === 0) on.add(Math.round(s0) / 16);
    });
    BASS_ONE_C[K] = Math.min(1, on.size / bars);
  }
  return BASS_ONE_C[K];
}
/* switch the whole rewrite: the library, the decks and pools, the world vote, and every cache decoded from the lines.
   force (the TODAY item only): the playing bass is rebuilt from its card, the rest of the groove stays. */
function bassPatSet(old, force) {
  BASSPAT_OLD = !!old;
  if (BASS_LIB_OLD) BASS_LIB = BASSPAT_OLD ? BASS_LIB_OLD : BASS_LIB_NEW;
  const D = BASSPAT_OLD ? BASS_DECK_OLD : BASS_DECK_NEW,
    W = BASSPAT_OLD ? BASS_WORLD_OLD : BASS_WORLD_NEW;
  for (const st in D) BASS_DECK[st] = D[st];
  bassPoolsBuild();
  for (const w in W) BASS_WORLD[w] = { ...W[w] };
  for (const C of [BASS_JUMPS, BASS_DENS_C, BASS_ONE_C]) for (const k in C) delete C[k];
  if (force && typeof regen === 'function' && typeof S !== 'undefined' && S.players && S.players.bass && S.players.bass.spec) {
    if (typeof dropCache === 'function') dropCache('bass');
    regen('bass');
  }
}
/* v1.754 each style's record octave-jump rate (main bars, jumps a bar) and every line's own rate, decoded once:
   within a style, a line that bounces over its own world's rate is dealt less, in any world */
const BASS_JUMP_T = {
    chic: 0.25,
    funk: 0.25,
    octave: 0.75,
    italo: 4.25,
    one: 0.05,
    moog: 0.15,
    offbeat: 0,
    dub: 0,
    evolve: 0,
    after: 0,
    bounce: 0
  },
  BASS_JUMPS = {};
function bassLineJumps(st, i) {
  const K = st + ':' + i;
  if (BASS_JUMPS[K] == null) {
    const seq = [];
    let bars = 2;
    (BASS_LIB[st][i] || '').split(',').forEach(tk => {
      const t = tk.trim().split(' ');
      if (+t[0] >= 32) bars = 4;
      if (!t[1] || t[1][0] === '<' || t[1][0] === '^') return;
      seq.push(t[1] === 'x' ? 0 : bassOff(t[1], 0) - (/d/.test(t[3] || '') ? 12 : 0));
    });
    let j = 0;
    for (let k = 1; k < seq.length; k++) if (Math.abs(seq[k] - seq[k - 1]) === 12) j++;
    BASS_JUMPS[K] = j / bars;
  }
  return BASS_JUMPS[K];
}
/* v1.778 CORPUS FIX: the v1.754 vote bent the STYLE weights and penalised a line for bouncing
   over its own style's record rate, but the pooled render still landed per world wrong in both
   directions (italo 1.46 jumps/bar against its records' 4.26, philly 1.24 against 0.01, cosmic
   2.02 against 0.14) and bass density stayed world-flat (5.8-6.4 everywhere against record main
   bars of 6.0-8.7, the machine worlds ~2 notes lean). The line pick now also reads the PACK's
   own record targets — density (notes/bar) and bounce (jumps/bar) from BASS-ANALYSIS main bars,
   tempered toward the extracted loops — as a gaussian kernel over each line's decoded density
   and jump rate: a bias on the pick, never a ban. */
const BASS_PACK_T = {
    paris: [7.4, 0.35],
    modern: [6.6, 0.1],
    philly: [6.6, 0.05],
    munich: [8.2, 0.7],
    italo: [8.3, 3.0],
    cosmic: [7.6, 0.15],
    garage: [5.8, 0.05],
    jack: [7.0, 0.3],
    rink: [6.9, 0.1],
    sunset: [6.6, 0.2],
    plateau: [6.9, 0.05]
  },
  BASS_WORLD_T = {
    live: [6.6, 0.08],
    boogie: [6.6, 0.12],
    italo: [8.2, 1.6],
    cosmic: [7.6, 0.15],
    french: [7.4, 0.35],
    ny: [6.2, 0.15]
  },
  BASS_DENS_C = {};
/* a line's density as GEN.bass actually builds it (the italo/bounce ceiling included), cached */
function bassLineDens(st, i) {
  const K = st + ':' + i;
  if (BASS_DENS_C[K] == null) {
    const p = parseBass(BASS_LIB[st][i], 0.6, st === 'italo' || st === 'bounce' ? 9 : 0);
    BASS_DENS_C[K] = p.filter(Boolean).length / (p.length / 16);
  }
  return BASS_DENS_C[K];
}
/* the pick weights of a style's lines under a target T ([notes a bar, jumps a bar] or null): one function for the
   dealer and the lab (tools/lab/bass_cards.mjs reads it for the deal shares) */
function bassLineW(st, i, T, wid) {
  const kern = (v, tgt, wdt) => Math.exp(-0.5 * Math.pow((v - tgt) / wdt, 2));
  /* the excess allowance is the style's own record rate OR the pack's target, whichever
     is higher: a line bouncing under the WORLD's measured rate is never excess in that
     world (with the style rate alone, the v1.754 penalty crushed exactly the bouncy
     lines the italo target needs to favour) */
  const ex = Math.max(0, bassLineJumps(st, i) - Math.max(BASS_JUMP_T[st] || 0, T ? T[1] : 0));
  let w = 1 / (1 + ex) / (1 + ex);
  if (T) w *= (0.3 + 0.7 * kern(bassLineDens(st, i), T[0], 1.7)) * (0.3 + 0.7 * kern(bassLineJumps(st, i), T[1], 1.0));
  const f = BASSPAT_OLD ? null : BASS_ONE_W[wid === undefined && typeof worldId === 'function' ? worldId() : wid];
  if (f != null) w *= f + (1 - f) * bassLineOne(st, i);
  return w;
}
const bassDealT = () =>
  (typeof S !== 'undefined' && S.pack && BASS_PACK_T[S.pack]) ||
  (typeof worldId === 'function' ? BASS_WORLD_T[worldId()] : null) ||
  null;
function bassDealLine(st) {
  /* the decks come from BASS_DECK (the v1.812 close lines are main-deck there) — one definition,
     shared with the song generator's bassLinePick */
  const { main, ok } = bassPools(st),
    P = Math.random() < 0.8 && main.length ? main : ok;
  /* v1.754 weighted pick: the excess-bounce lines of a deck come up less (weight falls with the square of the excess) */
  const T = bassDealT();
  let tw = 0;
  const W = P.map(i => {
    const w = bassLineW(st, i, T);
    tw += w;
    return w;
  });
  let r = Math.random() * tw;
  for (let k = 0; k < P.length; k++) {
    r -= W[k];
    if (r < 0) return P[k];
  }
  return P[P.length - 1];
}
const keysAll = k => (KEYS_LIB[k] || KEYS_LIB.piano).concat(KEYS_NEW[k] || KEYS_NEW.piano);
/* ---------- ON THE BEAT (align-to-corpus stage C, 2026-12-18) ----------
   On the 200 lab grooves the keys started 37% of their chords on the beat and 45% on the "and" (records 51 / 30), the
   guitar 26% / 48% (37 / 32). The written rhythms were the cause: the EP library starts 14% on the beat, 59% on the "and".
   New keys rhythms that state the beat live in their own table, KEYS_BEAT (chords on 1 and 3, backbeat stabs, pumping
   quarters, clav pickups into the beat, brass that lands with the drums), with their own indexes (4000 + i): keysAll
   and every 3000 index stay exactly as they were, because a 3000 index wraps by its library's length when a card's
   sound moves to another library, and a longer library would change what a saved groove plays. Held-chord rhythms are
   appended to KEYS_HELD (a card keeps the rhythm itself, not an index) and 16th chank with the accent on the beat to
   GTR_LIB (a guitar index never wraps), so every saved groove plays as before. The deal then leans toward rhythms that state the beat, per world:
   weight = exp(tilt x (beat share - "and" share)) over the whole deck, so every rhythm stays in it. HOUSE is not tilted
   (decision 4: its records are not the target); the new rhythms are dealt there at their plain share.
   CARDC_OLD = the deal as before (the new rhythms never dealt, no tilt); reset by tnResetAB. */
let CARDC_OLD = true; /* Wim's ear, 2026-12-18 (docs/listening/today-2026-12-18-v1.928-part-spread.txt): its own rhythm 4 of 5, so stage C is OFF (plan rule 2); false = the beat-leaning deal */
/* GUITAR VARIETY (stage G): three rhythms appended after stage C's (indexes 33-35). GTRNEW_ON = they are dealt and shown
   in the STRUM sheet. Wim's ear, 2026-12-18 (docs/listening/today-2026-12-18-v1.932-hook-step-guitar.txt): each the
   same as the groove's own rhythm, blind: good enough to be dealt, so ON. false = the deck as before. */
let GTRNEW_ON = true;
const GTR_N1 = 33; /* GTR_LIB entries before stage G */
/* may the dealer (and the STRUM sheet) reach guitar rhythm i? */
const gtrReach = i => i < GTR_N0 || (i < GTR_N1 ? !CARDC_OLD : GTRNEW_ON);
const GTR_N0 = 26 /* GTR_LIB entries before stage C */,
  CARDC_TILT = { keys: { live: 3, boogie: 0.5, italo: 1, cosmic: 1 }, chank: { live: 2.4, boogie: 2.6, italo: 3, cosmic: 2 } };
/* a rhythm's lean: (starts on the beat - starts on the "and") / starts; the guitar's muted and dead strokes count half */
function cardcLean(q) {
  let n = 0,
    b = 0,
    a = 0;
  for (let i = 0; i < q.length; i++) {
    const c = q[i];
    if (!c || c === '.' || c === ' ') continue;
    const w = c === 'm' || c === 'd' ? 0.5 : 1;
    n += w;
    if (i % 4 === 0) b += w;
    else if (i % 4 === 2) a += w;
  }
  return n ? (b - a) / n : 0;
}
const cardcTilt = part => {
  if (CARDC_OLD) return 0;
  const w = typeof worldId === 'function' ? worldId() : null;
  return (w && CARDC_TILT[part][w]) || 0;
};
/* a held-chord card for a new deal, from the given KEYS_HELD entries: under CARDC_OLD exactly the pick from before (the first
   nine entries, a plain rnd), otherwise every entry, leaned toward the beat per world like the rhythms */
const KEYS_HELD_N0 = 9;
function keysHeldPick(list) {
  if (CARDC_OLD) return rnd(list.filter(x => KEYS_HELD.indexOf(x) < KEYS_HELD_N0));
  const t = cardcTilt('keys');
  if (!t) return rnd(list);
  const W = list.map(x => Math.exp(t * cardcLean(x.own)));
  let r = Math.random() * W.reduce((a, b) => a + b, 0);
  for (let j = 0; j < list.length; j++) if ((r -= W[j]) < 0) return list[j];
  return list[list.length - 1];
}
const keysBeat = k => KEYS_BEAT[k] || KEYS_BEAT.piano || [];
/* the guitar's rhythm for a new card: every pattern but the skipped ones, leaned toward the beat per world */
function gtrDealG() {
  const ok = [];
  for (let i = 0; i < GTR_LIB.length; i++) if (!GTR_SKIP.includes(i) && gtrReach(i)) ok.push(i);
  const t = cardcTilt('chank');
  if (!t) return ok[Math.floor(Math.random() * ok.length)];
  const W = ok.map(i => Math.exp(t * cardcLean(GTR_LIB[i])));
  let r = Math.random() * W.reduce((x, y) => x + y, 0);
  for (let j = 0; j < ok.length; j++) if ((r -= W[j]) < 0) return ok[j];
  return ok[ok.length - 1];
}
/* v1.005 can PUSH move anything in this rhythm? It needs a chord on the one of a bar with a free (or soft) 16th before it */
function keysPushable(kk, l) {
  if (l == null) return false;
  const q = keysRhy(kk, l);
  for (let b = 0; b < q.length / 16; b++) {
    const s = b * 16,
      pv = (s - 1 + q.length) % q.length;
    if (q[s] && q[s] !== '.' && (!q[pv] || q[pv] === '.' || +q[pv] < 7)) return true;
  }
  return false;
}
function keysRhy(kk, l) {
  if (l >= 4000) {
    const B = keysBeat(kk);
    if (B.length) return B[(l - 4000) % B.length];
  }
  if (l >= 3000) {
    const A = keysAll(kk);
    return A[(l - 3000) % A.length];
  }
  const lib = KEYS_LIB[kk] || KEYS_LIB.piano,
    four = lib.filter(q => q.length > 32);
  return l >= 1000 && four.length ? four[l % four.length] : lib[l % lib.length];
}
/* not dealt: the 9-hit clavinet bar (as busy as a guitar) and the single hit per bar of the brass family */
const KEYS_SKIP = { clav: [7], fmclav: [7], brass: [6], vapoly: [6], vasyncs: [6] };
/* v1.780 not dealt as hook sounds: widestab and minilead (Wim rated both 2 stars in PATCH PREVIEW;
   their WARMER values stay baked into the patches — the patches themselves are what he rejected).
   Nothing is removed or renumbered: both stay in HOOK2, SOUNDS and every pool list, saved grooves
   keep playing them and the sound editor still offers them; only the dealers skip them — card()'s
   lead branch and bassCard() filter on this list, and DEAL_BAN (46a-cards.js) folds it in so
   worldPick/pickSnd never deal them either. */
/* LEAD_SKIP is a view now: the entries with nodeal (44f-entries.js, SOUND BANKS stage 2) */
/* synclead (Wim 2026-12-14 21:25, the wrongness-fixes batch): DELETED as a dealt/offered sound —
   his ear verdict on the perf-line exhibit ("I really dont like the sound of the lead"; the patch
   layers a sub-octave square at written-note level). It is also excluded from SOUNDS.lead (the
   picker/editor list, the acidline precedent) and from the HOOK_SND / WORLDS / PACK_POOL pools,
   and its PERF_PROF 'line' mapping is retired. The patch data itself stays in HOOK2 (with its
   hkSet/LEAD_PARTNER playback settings), so a groove saved with synclead still loads and plays
   the real sound — it is simply never dealt or offered again. */
/* v1.785 not dealt as a string sound: pfmstr (GLASSY STRINGS, the FM string machine). Wim's blind A/B of
   fix-hstr (2026-12-13): on a high line both the old patch and the fixed one were "plainly unusable
   musically". Same rule as LEAD_SKIP: it stays in SOUNDS.hstr, LEADP and every world/pack pool,
   saved grooves keep playing it and the sound editor still offers it; DEAL_BAN folds this list in,
   so worldPick/pickSnd never deal it. */
const HSTR_SKIP = ['pfmstr'];
/* v1.477 how much of a chord rhythm comps off the beat (hits not on a quarter note), 0..1 */
function keysOffFrac(kk, l) {
  const q = keysRhy(kk, l) || '';
  let n = 0,
    off = 0;
  for (let i = 0; i < q.length; i++)
    if (q[i] && q[i] !== '.') {
      n++;
      if (i % 4) off++;
    }
  return n ? off / n : 0;
}
/* v1.477 a rhythm for this sound that mostly comps off the beat (the disco keys push the off-beat 16ths), or null if it has none */
function keysDealOff(snd) {
  const A = keysAll(snd),
    skip = KEYS_SKIP[snd] || [],
    ok = A.map((_, i) => i).filter(i => !skip.includes(i) && keysOffFrac(snd, 3000 + i) >= 0.6);
  return ok.length ? 3000 + ok[Math.floor(Math.random() * ok.length)] : null;
}
function keysDealL(snd) {
  /* the deck as rhythm indexes: 3000 + i (keysAll), and with stage C 4000 + j (KEYS_BEAT) */
  const A0 = keysAll(snd),
    skip = KEYS_SKIP[snd] || [],
    ok = A0.map((_, i) => 3000 + i)
      .filter(l => !skip.includes(l - 3000))
      .concat(CARDC_OLD ? [] : keysBeat(snd).map((_, j) => 4000 + j)),
    A = l => keysRhy(snd, l),
    four = ok.filter(l => A(l).length > 32),
    one = ok.filter(l => A(l).length <= 32),
    P = Math.random() < 0.6 && four.length ? four : one.length ? one : ok;
  /* v1.778 CORPUS FIX: philly's records carry the richest keys in the corpus (13 notes/bar)
     while the app under-dealt them (10.3) — in the live world the rhythm pick now leans
     toward the denser comping rhythms (a kernel on the rhythm's own hits/bar, blended with
     the uniform pick; every rhythm stays in the deck). Other worlds keep the plain pick. */
  /* ON THE BEAT (stage C): the tilt toward rhythms that state the beat, per world; it multiplies the live kernel below */
  const tilt = cardcTilt('keys'),
    lean = l => (tilt ? Math.exp(tilt * cardcLean(A(l))) : 1);
  if (typeof worldId === 'function' && worldId() === 'live' && P.length > 1) {
    const hits = l => {
        const q = A(l);
        let n = 0;
        for (let s = 0; s < q.length; s++) if (q[s] && q[s] !== '.') n++;
        return n / (q.length / 16);
      },
      K = P.map(i => Math.exp(-0.5 * Math.pow((hits(i) - 4.3) / 1.1, 2)));
    let tw = 0,
      j0 = 0;
    const W = K.map(k => {
      const w = (0.35 + 0.65 * k) * lean(P[j0++]);
      tw += w;
      return w;
    });
    let r = Math.random() * tw;
    for (let j = 0; j < P.length; j++) {
      r -= W[j];
      if (r < 0) return P[j];
    }
  }
  if (tilt && P.length > 1) {
    const W = P.map(lean);
    let r = Math.random() * W.reduce((x, y) => x + y, 0);
    for (let j = 0; j < P.length; j++) if ((r -= W[j]) < 0) return P[j];
  }
  return P[Math.floor(Math.random() * P.length)];
}
const GTR_SKIP = [
    21, 5
  ] /* v1.719 RING BOUNCE dropped: its high ringing colour notes sat a half step from the string pads (50-groove render) */,
  GTR_LINE_SKIP = [2],
  dealIdx = (n, skip) => {
    const ok = [];
    for (let i = 0; i < n; i++) if (!skip.includes(i)) ok.push(i);
    return ok[Math.floor(Math.random() * ok.length)];
  };
/* HOOKS: a hook that is in the library twice is dealt once; FIFTH BOUNCE (WAH RIFF's rhythm), SLAP POPS (FUNK RIFF's) and PUSH STAB (one note, every bar the same) rest */
/* v1.320 CHORD TOP and ROLLED CHORDS rest too: the lowest catchiness of the riffs and piano hooks, and Wim gave the rolled chord one star */
/* v1.912 (Wim 2026-12-17, "Drop the hooks then"): LONG NOTE, FRENCH STAIRS, SPACE THEME pair clean with almost no strings card (docs/card-format-v2.md) */
const HOOK_DROP3 = ['LONG NOTE', 'FRENCH STAIRS', 'SPACE THEME'];
const HOOK_REST = ['FIFTH BOUNCE', 'SLAP POPS', 'PUSH STAB', 'CHORD TOP', 'ROLLED CHORDS'].concat(HOOK_DROP3);
/* v1.319 HOOKS THAT GRAB YOU: a catchiness score from 0 to 1 for a written hook. v1.320 rebuilt on the research:
   - repetition predicts how fast a melody is recognized (Van Balen, Burgoyne et al., ISMIR 2015), and a repeated interval pattern is
     remembered better than a repeated contour: rep (the rhythm of bar 1 comes back) and intRep (the same four-note interval figure twice);
   - earworms have a common shape, climbing then falling, plus one distinctive interval: a leap or repeated notes (Jakubowski et al. 2016): arch, odd;
   - medium syncopation makes people want to move most (Witek et al. 2014): sync; the 3+3+2 tresillo and the note pushed before the bar: tres;
   - and from Wim's ratings: a handful of notes with air around them, a compact range with one top note.
   Arps and chops are busy by nature, stabs and calls sparse by nature, so their ranges are their own. The deal weighs every hook by its score
   to the 4th power: the catchiest come round far more often, the rest still now and then */
function hookCatch(H) {
  const busy = H.r === 'ARP' || H.r === 'CHOP',
    few = H.r === 'STAB' || H.r === 'CALL' || /ONE NOTE|TWO NOTE/.test(H.n || '');
  const ev = (H.ev || [])
    .filter(e => e && e[0] != null)
    .slice()
    .sort((a, b) => a[0] - b[0]);
  if (ev.length < 2) return 0;
  const bell = (x, lo, hi, w) => (x >= lo && x <= hi ? 1 : Math.exp(-Math.pow((x < lo ? lo - x : x - hi) / w, 2)));
  const L = Math.max(32, Math.ceil((Math.max(...ev.map(e => e[0])) + 1) / 16) * 16),
    nb = L / 16;
  const bars = [...Array(nb)].map((_, b) => new Set(ev.filter(e => Math.floor(e[0] / 16) === b).map(e => e[0] % 16)));
  const jac = (a, b) => {
    const u = new Set([...a, ...b]);
    if (!u.size) return 0;
    let i = 0;
    a.forEach(x => b.has(x) && i++);
    return i / u.size;
  };
  /* repetition (the strongest predictor of a recognizable melody): the rhythm of bar 1 comes back */
  const rep = Math.max(
    nb > 1 ? jac(bars[0], bars[1]) : 0,
    nb > 2 ? jac(bars[0], bars[2]) : 0,
    nb > 3 ? jac(bars[1], bars[3]) : 0
  );
  const n = ev.length / nb;
  const slots = new Set(ev.map(e => e[0] >> 1)),
    empty = 1 - slots.size / (L / 2);
  /* medium syncopation (the inverted U of groove research) */
  const sync = ev.filter(e => e[0] % 4 !== 0).length / ev.length;
  const d = ev.map(e => e[1] + (e[4] || 0) * 0.5),
    rg = Math.max(...d) - Math.min(...d);
  const top = Math.max(...d),
    peak = d.filter(x => x === top).length / d.length;
  const iv = d.slice(1).map((x, i) => x - d[i]),
    av = iv.map(Math.abs),
    steps = av.length ? av.filter(x => x <= 2).length / av.length : 1;
  /* a repeated INTERVAL pattern (four notes moving the same way twice) is remembered better than a repeated contour */
  const grams = {};
  for (let i = 0; i + 2 < iv.length; i++) {
    const k = iv.slice(i, i + 3).join(',');
    grams[k] = (grams[k] || 0) + 1;
  }
  const gN = Math.max(1, iv.length - 2),
    intRep = Object.values(grams).reduce((a, c) => a + (c > 1 ? c : 0), 0) / gN;
  /* the common shape: the first half climbs, the second comes down (an arch) */
  const half = L / 2,
    A = ev.filter(e => e[0] < half).map(e => e[1]),
    B = ev.filter(e => e[0] >= half).map(e => e[1]),
    up = A.length > 1 && Math.max(...A.slice(1)) >= A[0] && A.at(-1) >= A[0],
    dn = B.length > 1 && B.at(-1) <= Math.max(...B),
    arch = up && dn ? 1 : up || dn ? 0.75 : 0.5;
  /* one thing that stands out: a leap of a 4th or more, or the same note three times running */
  let rr = 0,
    run3 = false;
  for (let i = 1; i < d.length; i++) {
    rr = d[i] === d[i - 1] ? rr + 1 : 0;
    if (rr >= 2) run3 = true;
  }
  const odd = av.some(x => x >= 3) || run3 ? 1 : 0.6;
  /* a 3+3+2 (tresillo) cell or a note pushed just before the bar: the most common syncopations in pop and house */
  const tres = bars.some(b => (b.has(0) && b.has(3) && b.has(6)) || (b.has(3) && b.has(6)) || b.has(14) || b.has(15))
    ? 1
    : 0.7;
  const pitches = new Set(d).size;
  const parts = {
    rep: bell(rep, 0.45, 0.95, 0.2),
    intRep: few ? 1 : bell(intRep, 0.25, 1, 0.2),
    notes: busy ? bell(n, 2.5, 16, 3) : few ? bell(n, 0.5, 6, 1.5) : bell(n, 2.5, 7, 2.5),
    space: busy ? 1 : bell(empty, 0.35, 0.85, 0.15),
    /* stabs and calls may sit entirely between the beats (an off-beat call against four on the floor is the groove itself) */
    sync: few ? bell(sync, 0.25, 1, 0.15) : bell(sync, 0.25, 0.8, 0.15),
    tres,
    range: few ? 1 : bell(rg, 2, busy ? 14 : 8, 3),
    peak: few || busy ? 1 : bell(peak, 0, 0.3, 0.15),
    arch: few || busy ? 1 : arch,
    steps: few ? 1 : bell(steps, 0.5, 0.95, 0.2),
    odd: busy || few ? 1 : odd,
    pitches: few || busy ? bell(pitches, 1, 8, 2) : bell(pitches, 2, 6, 2)
  };
  const W = {
    rep: 1.5,
    intRep: 1,
    notes: 1,
    space: 1.2,
    sync: 1,
    tres: 0.5,
    range: 0.6,
    peak: 0.5,
    arch: 0.8,
    steps: 0.6,
    odd: 0.6,
    pitches: 0.7
  };
  let sm = 0,
    w = 0;
  for (const k in parts) {
    sm += parts[k] * W[k];
    w += W[k];
  }
  return +(sm / w).toFixed(3);
}
const HOOK_CATCH = [];
const hookCatchAt = i => (HOOK_CATCH[i] ??= hookCatch(HOOK_LIB[i]));
function hookDealOk(i) {
  const H = HOOK_LIB[i];
  if (H.own) return H.ev.length > 3;
  /* the three hooks dropped with the rewrite (v1.912) stay dealable while HOOKPAT_OLD asks for the library as it was */
  if (HOOK_REST.includes(H.n) && !(HOOKPAT_OLD && HOOK_DROP3.includes(H.n))) return false;
  for (let k = 0; k < i; k++) if (!HOOK_LIB[k].own && HOOK_LIB[k].n === H.n) return false;
  return true;
}
/* STRINGS: OFFBEAT FALLS and QUARTER HITS (the rhythm of DISCO OCTAVES and FALLS) are no longer dealt.
   v1.881: CHROMATIC RUN-UP joins them — the corpus count (dasco-strings-corpus) found the chromatic
   stepped run at ~0 per 100 phrase starts in the records, so the dealer no longer deals it mid-groove;
   the RUN-UP lives on as a mark the player places (and the style stays on the STYLE knob). */
const STR_SKIP = ['offfalls', 'quarter', 'chromup'];
