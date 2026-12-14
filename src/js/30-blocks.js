/* ---------- Track step: blocks ----------
   Eight 8-bar blocks built from your hook. Tap a block and it takes over at the next 4-bar line.
   AUTO plays the blocks as a song (SONG). The moves are live: they act on the next bars, wherever you are.

   To add a block: add an entry to BLOCKS.
     parts:  parts that play          groove: 'A' or 'B'
     sweep:  [start, end] music low-pass across the 8 bars (0 closed, 1 open)
     moves:  [[bar, 'move', bars, option]] from MOVES, inside the block
   To add a move: add a function to MOVES (gets plan, at, bars, option) and, for a live button, an entry in LIVE. */
const CORE = ['drums', 'perc', 'bass', 'chank', 'keys'];
const BLOCKS = [
  {
    id: 'intro',
    name: 'INTRO',
    parts: ['drums'],
    groove: 'A',
    sweep: [1, 1],
    moves: [
      [0, 'kickHP', 4],
      [7, 'tomFill']
    ]
  },
  {
    id: 'ride',
    name: 'RIDE',
    parts: ['drums', 'perc', 'bass'],
    groove: 'A',
    sweep: [0.7, 1],
    moves: [
      [3, 'dub'],
      [7, 'bassOut', 1]
    ]
  },
  {
    id: 'grvA',
    name: 'VERSE A',
    parts: CORE,
    groove: 'A',
    sweep: [1, 1],
    moves: [
      [0, 'stab'],
      [6, 'hatDrop'],
      [7, 'dub']
    ]
  },
  {
    id: 'grvB',
    name: 'VERSE B',
    parts: CORE,
    groove: 'B',
    sweep: [1, 1],
    moves: [
      [0, 'sweep', 8],
      [7, 'tomFill']
    ]
  },
  {
    id: 'hook',
    name: 'HOOK',
    parts: CORE,
    groove: 'A',
    sweep: [1, 1],
    moves: [
      [0, 'crash'],
      [0, 'hook', 8],
      [7, 'dub']
    ]
  },
  {
    id: 'break',
    name: 'BREAK',
    parts: ['perc', 'keys'],
    groove: 'A',
    sweep: [0.45, 0.9],
    moves: [
      [0, 'strings', 4, 'swell'],
      [2, 'vox', 2],
      [4, 'riser', 4],
      [4, 'roll', 4],
      [7, 'hush']
    ]
  },
  {
    id: 'peak',
    name: 'PEAK',
    parts: CORE,
    groove: 'B',
    sweep: [1, 1],
    moves: [
      [0, 'crash'],
      [0, 'hook', 8],
      [0, 'strings', 8, 'line'],
      [4, 'vox', 4],
      [7, 'tomFill']
    ]
  },
  {
    id: 'outro',
    name: 'OUTRO',
    parts: ['drums', 'perc', 'bass'],
    groove: 'A',
    sweep: [1, 0.6],
    moves: [
      [3, 'dub'],
      [4, 'kickDrop', 2]
    ]
  },
  /* research: bring in one element at a time — the guitar joins before the keys */
  {
    id: 'gtrIn',
    name: 'GUITAR IN',
    parts: ['drums', 'perc', 'bass', 'chank'],
    groove: 'A',
    sweep: [0.85, 1],
    moves: [
      [6, 'hatDrop'],
      [7, 'tomFill']
    ]
  }
];
/* the song AUTO plays: block numbers, 8 bars each (about 5–6 minutes). 16 bars of drums to mix in, then one new part every 8 bars,
   the main breakdown near the middle, 16 bars of drums to mix out. */
const SONG = [0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 6, 6, 3, 3, 6, 6, 7, 7];

const MOVES = {
  kickDrop: (P, at, n) => span(P, at, n, b => (b.noKick = true)),
  bassOut: (P, at, n) => span(P, at, n, b => (b.bassOut = true)),
  kickHP: (P, at, n) => span(P, at, n, b => (b.kickHP = true)),
  roll: (P, at, n) => span(P, at, n, (b, i) => (b.roll = (i + 1) / n)),
  hook: (P, at, n) => span(P, at, n || 8, b => (b.hook = true)),
  vox: (P, at, n) =>
    span(P, at, n || 4, (b, i) => {
      if (i % 2 === 0) b.vox = true;
    }),
  strings: (P, at, n, kind) => span(P, at, n || 8, b => (b.strings = kind || 'line')),
  sweep: (P, at, n) => {
    n = n || 8;
    const h = n / 2;
    span(P, at, n, (b, i) => {
      const k = i < h ? i / h : 1 - (i - h) / h;
      b.sweep = Math.min(b.sweep, 1 - 0.62 * k);
    });
  },
  tomFill: (P, at) => span(P, at, 1, b => (b.tomFill = true)),
  dub: (P, at) => span(P, at, 1, b => (b.dub = true)),
  stab: (P, at) => span(P, at, 1, b => (b.stab = true)),
  crash: (P, at) => span(P, at, 1, b => (b.crash = true)),
  hush: (P, at) => span(P, at, 1, b => (b.hush = true)),
  riser: (P, at, n) => span(P, at, 1, b => (b.riser = n || 8)),
  /* a micro-break: the hats sit out one bar so the ear resets */
  hatDrop: (P, at) => span(P, at, 1, b => (b.noHat = true))
};
function span(P, at, n, fn) {
  for (let i = 0; i < (n || 1); i++) {
    const b = P[at + i];
    if (b) fn(b, i);
  }
}
/* v0.211: the sample loop has its own place in the arrangement. Default: it plays where the hook would (it replaces the hook), in GROOVE B and the BREAK. Tap LOOP on a block to change it */
const SMP_BLK_DEF = ['grvB', 'hook', 'break', 'peak'];
/* v1.0: LOOP in SONG mode: WHOLE SONG (default) plays the loop in every block, HOOK PARTS only where the hook would. A block's own LOOP ON/OFF still wins */
function smpInBlk(k) {
  const id = BLOCKS[k].id,
    o = S.smpBlk && S.smpBlk[id];
  return o != null ? !!o : S.smpWhole !== false || SMP_BLK_DEF.includes(id);
}
function blockPlanRaw(k) {
  const B = BLOCKS[k],
    P = [];
  for (let i = 0; i < 8; i++)
    P.push({ sec: B.name, secId: B.id, blk: k, i, parts: B.parts.slice(), groove: B.groove, sweep: 1 });
  B.moves.forEach(([at, mv, n, opt]) => MOVES[mv](P, at, n, opt));
  return P;
}
function blockPlan(k, v) {
  const B = BLOCKS[k],
    P = [];
  for (let i = 0; i < 8; i++)
    P.push({
      sec: B.name,
      secId: B.id,
      blk: k,
      i,
      smp: smpInBlk(k),
      parts: B.parts.slice(),
      groove: B.groove,
      sweep: B.sweep[0] + ((B.sweep[1] - B.sweep[0]) * i) / 7
    });
  B.moves.forEach(([at, mv, n, opt]) => MOVES[mv](P, at, n, opt));
  if (v > 0 && (S._tileBare || tileOn(k, 'vary'))) varyPlan(P, k, v);
  /* v1.751 ENGINE CONFLICTS 3: claims, tier 1 — the moves the block itself (and its repeat
     variation) asked for by name, and the strings state at this point. coherencePass may
     tidy unclaimed moves, but a claimed move is the section's signature and survives */
  P.forEach(b => {
    b.blkClaim = MOVE_PRIO.filter(m => b[m]);
    b.blkStrings = b.strings;
  });
  packPlan(P, k, v || 0);
  try {
    packMove(P, k, v || 0);
    packWild(P, k, v || 0);
  } catch (e) {
    quiet(e);
  }
  /* v1.185 B: the warm-up blocks (INTRO, RIDE, GROOVE IN) never stand still for 8 bars: halfway, the next part joins */
  /* v1.731 plateau's intro is chords + cymbals for its whole length: no part joins halfway */
  if ((k === 0 || k === 1 || k === 8) && P[4] && !P[4].kickOnly && !P[4].hush && !(k === 0 && curPack() && curPack().id === 'plateau')) {
    const nx = ['bass', 'perc', 'keys', 'chank'].find(
      q => !P[4].parts.includes(q) && !(S.players[q] && S.players[q].mute)
    );
    if (nx) for (let i = 4; i < 8; i++) if (P[i] && !P[i].parts.includes(nx)) P[i].parts = P[i].parts.concat(nx);
  }
  /* the BASS BREAK has the last word over the pack's own break moves */
  if (k === 5 && typeof packBassBrk === 'function' && packBassBrk()) bassBreak(P);
  /* v1.435 HOOK TEASE (packPlan): the break's last bar is the hook alone behind a closed filter */
  if (P[7] && P[7].teaseHook)
    Object.assign(P[7], {
      parts: ['lead'],
      hook: true,
      strings: false,
      hush: false,
      eswell: false /* v1.451 no string swell under the tease: it fought the hook (7.6% notes out of key) */,
      strRun: false,
      sweep: Math.min(P[7].sweep, 0.42)
    });
  /* claims, tier 2: everything the pack layer added on top (packPlan/packMove/packWild, the
     bass break, the hook tease) outranks tier 1, and a strings state the pack layer changed
     is the pack's arrangement, not coherence's to clear */
  P.forEach(b => {
    b.pkClaim = MOVE_PRIO.filter(m => b[m]);
    b.pkStrings = b.strings;
  });
  coherencePass(P, k);
  lvlPlan(P, k, v || 0);
  try {
    blkApply(P, k); /* the user's tile edits still win over the level pass */
  } catch (e) {
    quiet(e);
  }
  /* ARRANGER BATCH: every plan bar carries its visit (0 = the block's first
     occurrence in the song); the sequencer's sibling transform reads it */
  P.forEach(b => (b.visit = v || 0));
  /* ARRANGER #2: band articulation marks, stamped on the plan like lvl is; the
     sequencer's arrPat applies them to the played notes (ARTIC_OLD in
     47-groove.js keeps them inert for the TODAY old side) */
  if (B.id === 'peak') {
    if (P[3]) P[3].artic = 'hit';
    if (P[7]) P[7].artic = 'hit';
  }
  if (B.id === 'break' && P[0]) P[0].artic = 'cut';
  if (B.id === 'outro' && P[0]) P[0].artic = 'hold';
  return P;
}
/* v1.747 VARIATION LEVELS at plan time (the level itself lives in 50c-synergy.js, with the section energy):
   the fill policy and the density step, deterministic per block and visit (seeded rng), so the same song
   always varies the same way. Fills: only the planned phrase-end fills (bars 3 and 7, where the coherence
   pass leaves them) are policy fills; a level keeps its share of them (the LVL table's fill share, times
   the pack factor packPlan stamped on the bar — one merged roll in lvlPlan, CONFLICTS 21). Density: at A
   the perc sits out every other bar, at B one bar in the second half; C and D play everything planned.
   Blocks without a level (BREAK, OUTRO) are stamped null; their fills keep only the pack factor. */
function lvlPlan(P, k, v) {
  const lv = typeof lvlOf === 'function' ? lvlOf(k, v || 0) : null;
  P.forEach(b => (b.lvl = lv));
  const r = rng(k * 331 + (v || 0) * 17 + 5);
  /* v1.762+ CONFLICTS 21 (fill-accounting merge): the ONE fill roll lives here. A
     pack-planned fill carries its pack factor on the bar (b._fillPk, stamped by
     packPlan's fill loop: the pack's fillRate x its MOVES factor); the keep chance is
     the level share times that factor, rolled once, in this one place. Blocks with no
     level (BREAK, OUTRO) keep just the pack factor — the old packPlan roll, now
     accounted here. Fills from other writers carry no stamp and face the level share
     alone, as before. The stamps are deleted again so plan bars stay clean. */
  P.forEach(b => {
    const pkF = b._fillPk != null ? b._fillPk : null;
    if (!(b.tomFill || b.fill || pkF != null)) return;
    const keep = (lv && typeof LVL !== 'undefined' && LVL[lv] ? LVL[lv].fill : 1) * (pkF != null ? pkF : 1);
    if (r() >= keep) {
      b.tomFill = false;
      b.fill = null;
      if (b._fillRoll) b.roll = 0;
    }
    delete b._fillPk;
    delete b._fillRoll;
  });
  if (!lv || typeof LVL === 'undefined') return;
  /* v1.757 CONFLICTS 17: a cumulative perc ledger. Coherence, pack moves and this
     level pass each mute perc on their own bars with no layer knowing the total —
     stacked, perc could sound in only 3 of 8 bars. Count the bars already perc-less
     (not in parts, or already muted), keep counting this pass's own mutes, and add
     no level mutes once half the block is without perc. */
  let percOut = P.filter(b => !b.parts.includes('perc') || (b.mute && b.mute.perc)).length;
  P.forEach((b, i) => {
    if (percOut >= 4) return;
    if (lv === 'A' && i % 2 === 1 && b.parts.includes('perc')) {
      b.mute = b.mute || {};
      b.mute.perc = true;
      percOut++;
    }
    if (lv === 'B' && i === 5 && b.parts.includes('perc')) {
      b.mute = b.mute || {};
      b.mute.perc = true;
      percOut++;
    }
  });
}
/* v1.509 COHERENCE PASS 1-3 (measured on the pack-songs render): a dozen layers mutate this plan and a bar could
   stack moves none of which knew about the others; sections lost their identity between repeats, the BREAK hook
   was denser than the PEAK, subtraction was by notes not parts. One pass at the end, before user tile edits:
   (1) ONE MOVE AT A TIME per bar, by priority. (2) ENERGY: warm-up/outro blocks carry no hook or strings, the
   verse hook waits for the second half. (3) SUBTRACTION CEILINGS: the break keeps at most bass + one pitched
   voice (hook or chords), strings sit out under a break hook; peak fills only at the phrase ends. */
const MOVE_PRIO = [
  'bandStop',
  'hush',
  'gap8',
  'echoOut',
  'strRun',
  'roll',
  'eroll',
  'tomFill',
  'dub',
  'halfTime',
  'stab4',
  'fill'
];
/* v1.751 ONE MOVE PER BAR, with claims (ENGINE CONFLICTS 3): a move the pack layer asked
   for by name (in pkClaim, not in blkClaim) beats a block move, which beats an unclaimed
   one. Within the pack tier every move stays — FALSE DROP is a roll INTO a hush, both are
   the gesture, and the old priority race deleted the roll every time. Within the lower
   tiers the old rule stands: first by MOVE_PRIO wins. Shared with the sequencer: barStart
   re-applies this after packBuild writes bars 4-7 at playback time */
function oneMovePerBar(b) {
  const pk = b.pkClaim || [],
    blk = b.blkClaim || [],
    tier = m => (pk.includes(m) && !blk.includes(m) ? 2 : blk.includes(m) ? 1 : 0),
    moves = MOVE_PRIO.filter(m => b[m]);
  if (moves.length < 2) return;
  const top = Math.max(...moves.map(tier));
  moves.forEach(m => {
    if (tier(m) < top) b[m] = false;
  });
  if (top < 2)
    MOVE_PRIO.filter(m => b[m])
      .slice(1)
      .forEach(m => (b[m] = false));
}
function coherencePass(P, k) {
  const id = BLOCKS[k].id;
  P.forEach((b, i) => {
    const claimedM = m => (b.pkClaim || []).includes(m) || (b.blkClaim || []).includes(m);
    oneMovePerBar(b);
    if (id === 'intro' || id === 'ride' || id === 'outro') {
      b.hook = false;
      b.strings = false;
    }
    if (id === 'grvA' && i < 4) b.hook = false;
    /* v1.518 coherence 4-6 (pack-songs v1.516): VERSE B was denser than HOOK, and runShape 'add' switched the
       whole block to groove B (repeat variation 0.99: a section sharing nothing with itself).
       Verse B ceiling: strings sit out the first half, so HOOK is where the band steps forward.
       Identity: groove B answers in the second half only; the first half stays the section you know. */
    if (id === 'grvB') {
      /* v1.751 a strings state the pack layer set is claimed (Plateau's VERSE B strings
         were erased here on every plan); the ceiling below still applies to the rest */
      b.strings = b.pkStrings !== b.blkStrings ? b.pkStrings : false;
      /* v1.523 VERSE B ceiling: max 4 pitched parts, chank sits out so HOOK is the step forward */
      if (b.hook) b.parts = b.parts.filter(p => p !== 'chank');
      /* v1.723 measured (11 packs, classic, note plan): VERSE B was again denser than HOOK
         (68-71 vs 61-65 notes/bar) because groove B's drums/keys/perc patterns are busier.
         Percussion rests the first half and joins with the hook: verse B builds inside itself
         instead of out-shouting the hook. */
      if (i < 4) b.parts = b.parts.filter(p => p !== 'perc');
      /* v1.744 PACK B CHARACTER (packs audit 7): groove B used to lift the same way in every pack.
         Now Verse B has a family shape. User B PARTS choice wins: only when B is ALL (default).
         Tile edits (blkApply) still run after this and win over everything here. */
      if (!S.bPartMode || S.bPartMode === 'ALL') {
        const fam = {
          paris: 'house',
          garage: 'house',
          jack: 'house',
          philly: 'live',
          rink: 'live',
          cosmic: 'space',
          sunset: 'space',
          plateau: 'space',
          munich: 'machine',
          italo: 'machine',
          modern: 'boogie'
        }[S.pack];
        const add = q => {
          if (!b.parts.includes(q)) b.parts = b.parts.concat(q);
        };
        const drop = q => {
          b.parts = b.parts.filter(p => p !== q);
        };
        if (fam === 'house') {
          /* stripped loop: drums/perc/bass, chords join for the second half, filter opens across B */
          drop('chank');
          if (i < 4) drop('keys');
          else add('keys');
          b.sweep = Math.min(b.sweep, 0.55 + (0.45 * i) / 7);
        } else if (fam === 'live') {
          /* fuller band answers, tempered so B stays under HOOK: perc returns bar 3, guitar stays
             under the hook, strings answer in the last bar only */
          if (i >= 2) add('perc');
          add('chank');
          if (i === 7) b.strings = 'line';
        } else if (fam === 'space') {
          /* spacier: no guitar, perc thins to every other bar, strings swell in the second half;
             plateau also thins the chords in the second half (patient) */
          drop('chank');
          if (i % 2 === 1) drop('perc');
          if (S.pack === 'plateau' && i >= 4 && i % 2 === 1) drop('keys');
          if (i >= 4 && i !== 6 && !b.hook) b.strings = 'swell';
        } else if (fam === 'machine') {
          /* sequencer variation: bass + drums carry the first half, chords/hook answer late */
          drop('chank');
          if (i < 4) drop('keys');
          else add('keys');
          if (i === 7 && b.hook) b.hookOct = true;
        } else if (fam === 'boogie') {
          /* bass-led: perc returns bar 3, guitar waits for the second half */
          if (i >= 2) add('perc');
          if (i < 4) drop('chank');
          else add('chank');
        }
      }
    }
    /* v1.723 HOOK steps forward: strings were peak-only in practice (HOOK 18% of bars, all in
       the first half; VERSE B and BREAK 0%). They join the hook's second half (bar 7 keeps the
       phrase-arc space), so HOOK is fuller than the verses and PEAK still adds the rest. */
    if (id === 'hook' && i >= 4 && i !== 6 && b.hook && !b.strings) b.strings = 'line';
    if (b.run === 'add' && i < 4) b.groove = 'A';
    /* v1.522 PHRASE ARC: bar 3 of each 4 strips the strings under the hook, bar 4 answers (flourish).
       The loop breathes: statement, statement, space, answer. */
    if (i % 4 === 2 && b.hook && (id === 'hook' || id === 'peak' || id === 'grvB') && b.pkStrings === b.blkStrings)
      b.strings = false;
    /* v1.563 Wim arrangement/transitions: packs keep distinct shapes (arc = guardrails only),
       peak count follows track length (form), fills consistent per pack at phrase ends only,
       no noise sweeps (string fall/tremolo/filter joins), drop gap by pack. */
    /* v1.751 claimed fills keep their bars: the stock BREAK roll spans bars 4-7 by name in
       the block definition, and this position rule used to erase bars 4-6 of it */
    if (i !== 3 && i !== 7) {
      if (!claimedM('tomFill')) b.tomFill = false;
      if (!claimedM('roll')) b.roll = false;
    }
    if (id === 'peak' && i !== 3 && i !== 7) {
      if (!claimedM('tomFill')) b.tomFill = false;
      if (!claimedM('roll')) b.roll = false;
      if (!claimedM('eroll')) b.eroll = false;
    }
    if (id === 'break' && !b.teaseHook) {
      if (b.hook) {
        b.strings = false;
        b.parts = b.parts.filter(p => p !== 'chank' && p !== 'keys');
      } else {
        /* v1.731 paris's break IS the guitar + chords loop behind the filter: the chank stays */
        if (!(curPack() && curPack().brk === 'filterLoop')) b.parts = b.parts.filter(p => p !== 'chank');
        /* v1.723 the break keeps its string swell (measured 0% of break bars: the keys always
           won). One pitched voice still: the chords sit out under the swell instead. */
        if (b.strings && b.parts.includes('keys')) b.parts = b.parts.filter(p => p !== 'keys');
      }
    }
  });
}
/* VARIATION ON REPEATS: the 2nd, 3rd... time a block plays, two of these change, picked per block and per visit
   so a repeat never sounds like a copy-paste, but the same song always varies the same way. */
const VARY = {
  flip: P => {
    for (let i = 4; i < 8; i++) P[i].groove = P[i].groove === 'A' ? 'B' : 'A';
  },
  ghost: P =>
    P.forEach(b => {
      if (b.parts.includes('drums')) b.ghost = true;
    }),
  midFill: P => {
    const b = P[3];
    if (!b.hush && !b.riser && !b.tomFill) b.tomFill = true;
  },
  rollEnd: P => {
    if (!P[7].hush && P[7].parts.includes('drums')) {
      P[7].tomFill = false;
      span(P, 6, 2, (b, i) => (b.roll = 0.4 + 0.5 * i));
    }
  },
  hatBreak: P => {
    if (!P[3].tomFill) P[3].noHat = true;
  },
  hookUp: P => {
    if (P.some(b => b.hook)) for (let i = 4; i < 8; i++) if (P[i].hook) P[i].hookOct = true;
  }
};
/* v1.483 Wim: a block sometimes split in two halves too different, which made the song progression weird. Measured over 693 block plays
   (every pack, 3 grooves each): 22% switched the whole groove (another beat and strum) at bar 5, all of it from 'flip'. A repeat now varies
   details only (ghosts, fills, rolls, the hats, the hook's octave); groove B keeps its own blocks */
const VARY_IDS = Object.keys(VARY).filter(id => id !== 'flip');
function varyPlan(P, k, v) {
  const r = rng(k * 977 + v * 131 + 7),
    ids = VARY_IDS.filter(id => id !== 'hookUp' || P.some(b => b.hook)),
    a = ids[Math.floor(r() * ids.length)];
  let b = a;
  while (b === a) b = ids[Math.floor(r() * ids.length)];
  /* v1.522 REPETITION LADDER: first repeat changes ONE thing, later repeats two. Same, same, same-but-one. */
  (v >= 2 ? [a, b] : [a]).forEach(id => VARY[id](P));
  P.forEach(x => (x.vary = a + '+' + b));
}
/* DENSITY GUARD (research: rarely more than 4 elements at once, 3 often best).
   Elements: the rhythm section (drums, perc, bass) = 1, comping (guitar or stab keys) = 1, a pad (sustained keys), the lead (hook OR vocal), the strings.
   A vocal bar mutes the hook (call and response); above 4 the strings sit out first, then the pad. */
function thinBar(b) {
  if (S.dense === false) return b;
  const voxOn = (b.vox && S.vox.some(q => q.buf)) || (typeof voxFires === 'function' && voxFires(b).length > 0);
  if (voxOn && b.hook) b.hook = false;
  const has = p => b.parts.includes(p),
    padKeys = has('keys') && SUSTAIN.has(keysKind()),
    comp = has('chank') || (has('keys') && !padKeys);
  let n =
    (has('drums') || has('perc') || has('bass') ? 1 : 0) +
    (comp ? 1 : 0) +
    (padKeys ? 1 : 0) +
    (b.hook || voxOn ? 1 : 0) +
    (b.strings ? 1 : 0);
  if (n > 4 && b.strings) {
    b.strings = false;
    n--;
  }
  if (n > 4 && padKeys) {
    b.parts = b.parts.filter(p => p !== 'keys');
    n--;
  }
  return b;
}

/* live moves: a counter of bars left; each bar the sequencer applies them on top of the block */
const LIVE = [
  ['kickDrop', 'KICK DROP', 4],
  ['bassOut', 'BASS OUT', 2],
  ['sweep', 'SWEEP', 8],
  ['dub', 'DUB THROW', 1],
  ['hook', 'HOOK', 8],
  ['strings', 'STRINGS', 8],
  ['vox', 'VOCALS', 4],
  ['groove', 'A/B', 8]
];
function applyLive(b) {
  const L = S.live;
  for (const id of Object.keys(L)) {
    if (id === 'sweep') {
      const w = L.sweep,
        h = w.n / 2,
        k = w.i < h ? w.i / h : 1 - (w.i - h) / h;
      b.sweep = Math.min(b.sweep, 1 - 0.62 * k);
      if (++w.i >= w.n) delete L.sweep;
      continue;
    }
    if (id === 'kickDrop') b.noKick = true;
    else if (id === 'bassOut') b.bassOut = true;
    else if (id === 'hook') b.hook = true;
    else if (id === 'strings') b.strings = b.strings || 'line';
    else if (id === 'vox') b.vox = L.vox % 2 === 0;
    else if (id === 'smp') b.smp = !smpInBlk(b.blk);
    else if (id === 'groove') b.groove = b.groove === 'A' ? 'B' : 'A';
    if (--L[id] <= 0) delete L[id];
  }
  return b;
}
/* how full a block is: its parts, plus one if it carries the hook */
const blockEnergy = k =>
  (typeof packParts === 'function' ? packParts(k) : BLOCKS[k].parts).length +
  (BLOCKS[k].moves.some(m => m[1] === 'hook') ? 1 : 0);
/* the block that will play next, without moving the song on */
function peekNext() {
  if (S.qBlk != null) return S.qBlk;
  if (S.auto) {
    const F = songOrder();
    return F[(S.songPos + 1) % F.length];
  }
  return S.blk;
}
/* which block comes after this one */
function nextBlock() {
  if (S.qBlk != null) {
    const k = S.qBlk;
    S.qBlk = null;
    return k;
  }
  if (S.auto) {
    const F = songOrder();
    S.songPos = (S.songPos + 1) % F.length;
    return F[S.songPos];
  }
  return S.blk;
}
function pickBlock(k) {
  if (!S.playing) {
    S.blk = k;
    S.plan = blockPlan(k);
    S.curBar = null;
    S.pbar = 0;
    S.auto = false;
    if (S.mode === 'track' && S.songView === 'mix' && typeof songViewDraw === 'function') songViewDraw();
    return;
  }
  if (k === S.blk && S.qBlk == null) return;
  S.qBlk = k;
  S.auto = false;
}
