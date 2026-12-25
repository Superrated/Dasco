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
      /* BLOCK-DESIGN (c)/(d) FLAGGED EXCEPTION: the written last-bar bass-out is a
         phrase-end breath — retiming it to the seam would gut the ride (four bassless
         bars) and deleting it removes the shape's point. It stays as written; the
         walk's material gate names and counts it (27 in the 66-song walk) */
      [7, 'bassOut', 1]
    ]
  },
  {
    id: 'grvA',
    name: 'VERSE',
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
    name: 'VERSE', /* 2026-12-25: it was VERSE B; its tile says BIG or LIGHT VERSE by what it plays (verseName, 34-songstrip.js) */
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
/* ---------- STAGE 0 R3 — ONE MATERIAL CHANGE PER BLOCK (pack fences, 2026-12-22) ----------
   A bar's MATERIAL is what the pack walk measures: the parts actually sounding (parts minus
   mutes and bassOut), the groove, the hook on/off, the hook's development stage, the strings
   state. Fills, dubs, rolls and the other one-bar gestures are phrase events, not material.
   The measured fault: six independent systems each chose "halfway" to change material, so
   88.2% of a song's material changes landed mid-section. blockPlan snapshots the material
   after each writing stage; a stage CLAIMS an inside-the-block change when its output
   changes material at a bar where its input didn't (or changed it differently). Per block,
   only the winning stage's claims stand. Priority, per the design: the block's own design
   first (the warm-up join, the bass break's staircase, the hook tease — one named design,
   however many bars it spans), then the pack layer (packPlan / packMove / packWild / run
   shaping), then the tidy passes (coherence, then the level's density step). Losing stages
   keep their whole-block states (a re-cast, a bar-0 state — boundary facts) but their
   inside-the-block steps are flattened back to the standing material. The block's own
   written moves (the base trajectory) are never arbitrated. blkApply (user tile edits)
   runs after this pass and still wins over everything.
   AMENDED by BLOCK-DESIGN (c)/(d) (Wim, 2026-12-22, after the block-design measurement):
   the arbitrated material is the CORE only (the strings state left the signature — the
   topping is a gesture class, capped per block by stringsGestureCap), and a stage's step
   stands only at the halfway seam (bar 4): the corpus discipline is rate and who — one
   change, the core band stays put — not the join's address, and the seam is an ordinary
   join in the records. The named inside-phrase shapes were retimed to the seam at the
   source (see 31-packs.js: bassBreak, hookRest, chordsOut, the break's hook entry). Two
   last-bar shapes are flagged exceptions, left as written: the RIDE's written bass-out
   on bar 8 (the base trajectory, never arbitrated) and the garage/rink bar-8 solo bars
   (packWild) — phrase-end punctuation the retiming would destroy; the solo bars stand
   through the mechanical form of the exception (matLastBarStrip: a last-bar change
   that only takes away), and the walk's material gate names and counts both. */
function matSnap(P) {
  return P.map(b => ({
    parts: b.parts.slice(),
    groove: b.groove,
    hook: !!b.hook,
    hookDev: b.hookDev || null,
    strings: b.strings || null,
    mute: b.mute ? { ...b.mute } : null,
    bassOut: !!b.bassOut
  }));
}
/* BLOCK-DESIGN (c)/(d) (Wim, 2026-12-22): the signature the claims arbitrate is the CORE
   material only — parts sounding, groove, hook, hook stage. The strings state is no longer
   material: it is the topping, and the corpus lets the topping come and go inside a section
   while the core band stays put. A strings-only change is a GESTURE — it claims nothing,
   it is never flattened here, and it is fenced separately by stringsGestureCap below
   (phrase period: at most one excursion — two state changes — per block). */
function matEffParts(s) {
  const ps = new Set(s.parts);
  if (s.mute)
    Object.keys(s.mute).forEach(p => {
      if (s.mute[p]) ps.delete(p);
    });
  if (s.bassOut) ps.delete('bass');
  return ps;
}
function matSigCore(s) {
  return [...matEffParts(s)].sort().join(',') + '|' + s.groove + '|' + (s.hook ? 1 : 0) + '|' + (s.hookDev || '');
}
/* BLOCK-DESIGN (c)/(d) FLAGGED EXCEPTION, mechanical form: a change on the block's LAST
   bar that only takes away — the sounding parts shrink (or hold), the hook may switch
   off, the groove and hook stage hold. That is phrase-end punctuation, the family the
   two flagged shapes belong to (garage's and rink's written bar-8 solo bars in
   packWild); a stage may write it without claiming the block's one material change.
   Anything that ADDS a part, switches the hook on, or changes groove/stage on the last
   bar is material and arbitrates as usual. */
function matLastBarStrip(fin, i, cur) {
  if (i !== 7) return false;
  const a = fin[cur],
    b = fin[i];
  if (b.groove !== a.groove || (b.hookDev || '') !== (a.hookDev || '')) return false;
  if (b.hook && !a.hook) return false;
  const pa = matEffParts(a),
    pb = matEffParts(b);
  for (const p of pb) if (!pa.has(p)) return false;
  return true;
}
function materialClaims(P, snaps) {
  const T = snaps.length - 1,
    sigs = snaps.map(s => s.map(matSigCore)),
    claims = [];
  for (let t = 0; t < T; t++) {
    const c = new Set(),
      inp = sigs[t],
      out = sigs[t + 1];
    for (let i = 1; i < 8; i++)
      if (out[i] !== out[i - 1] && !(inp[i] !== inp[i - 1] && inp[i] === out[i] && inp[i - 1] === out[i - 1]))
        c.add(i);
    claims.push(c);
  }
  /* BLOCK-DESIGN (c): a stage's inside-the-block step stands only at a LEGAL JOIN — the
     block boundary (a bar-0 state, never arbitrated) or the halfway seam (bar 4, where the
     block's two 4-bar halves join). Stage 0 let the winning stage's steps stand wherever
     they landed; the block-design measurement showed the surviving inside-phrase steps
     were a handful of named shapes, each retimed to the seam at the source (the BREAK
     staircase, hookRest, chordsOut, the break's hook entry). A step claimed inside a
     phrase half now flattens like any losing step — the seam is the one inside join, and
     a legal join outranks a higher-tier inside step. The block's own written trajectory
     (snaps[0]) is still never arbitrated. */
  const allowed = new Set();
  for (let i = 1; i < 8; i++) if (sigs[0][i] !== sigs[0][i - 1]) allowed.add(i);
  if (claims.some(c => c.has(4))) allowed.add(4);
  const fin = snaps[T],
    finSig = sigs[T];
  let cur = 0;
  for (let i = 1; i < 8; i++) {
    if (finSig[i] === finSig[cur]) continue;
    if (allowed.has(i) || matLastBarStrip(fin, i, cur)) {
      cur = i;
      continue;
    }
    const src = fin[cur],
      b = P[i];
    b.parts = src.parts.slice();
    b.groove = src.groove;
    b.hook = src.hook;
    if (src.hookDev) b.hookDev = src.hookDev;
    else delete b.hookDev;
    /* strings NOT restored: the strings state is a gesture (see matSigCore) and passes
       through as the last writer left it, fenced by stringsGestureCap */
    if (src.mute) b.mute = { ...src.mute };
    else delete b.mute;
    b.bassOut = src.bassOut;
  }
}
/* BLOCK-DESIGN (d): the topping allowance, enforced. The strings may change state inside
   a block at phrase period — one excursion (out and back, or one step that stays) — which
   is two state changes per block at most. The post-fence walk never exceeds two; anything
   beyond flattens to the standing strings state, so the topping can breathe but not strobe. */
function stringsGestureCap(P) {
  let prev = P[0].strings || '',
    n = 0;
  for (let i = 1; i < 8; i++) {
    const s = P[i].strings || '';
    if (s === prev) continue;
    if (n >= 2) {
      P[i].strings = prev || false;
      continue;
    }
    n++;
    prev = s;
  }
}
/* a tile that plays pattern B is planned with B's loop in place (49l-loop-b.js) */
let PKVERSE_OLD = false;
function blockPlan(k, v) {
  return loopWith(pbTileOf(BLOCKS[k].id, blkSet(BLOCKS[k].id)), () => blockPlanIn(k, v));
}
function blockPlanIn(k, v) {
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
  /* STAGE 0 R3: material snapshots per writing stage, arbitrated by materialClaims below */
  const ms0 = matSnap(P);
  packPlan(P, k, v || 0);
  try {
    packMove(P, k, v || 0);
    packWild(P, k, v || 0);
  } catch (e) {
    quiet(e);
  }
  const ms1 = matSnap(P);
  /* v1.185 B: the warm-up blocks (INTRO, RIDE, GROOVE IN) never stand still for 8 bars: halfway, the next part joins.
     STAGE 0 R2: the join fires on the block's FIRST visit only — a RIDE block late in the song
     no longer "warms up" again (99 measured bar-4 joins on repeat visits alone). */
  /* v1.731 plateau's intro is chords + cymbals for its whole length: no part joins halfway */
  if ((v || 0) === 0 && (k === 0 || k === 1 || k === 8) && P[4] && !P[4].kickOnly && !P[4].hush && !(k === 0 && curPack() && curPack().id === 'plateau')) {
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
  const ms2 = matSnap(P);
  coherencePass(P, k);
  const ms3 = matSnap(P);
  lvlPlan(P, k, v || 0);
  /* STAGE 0 R3: one material change per block — the claims arbitration (see materialClaims).
     BLOCK-DESIGN (c)/(d): the arbitration now runs on the core material only, a stage step
     stands only at the halfway seam, and the strings (the topping, a gesture class) are
     fenced by their own per-block cap */
  materialClaims(P, [ms0, ms1, ms2, ms3, matSnap(P)]);
  stringsGestureCap(P);
  /* STAGE 0 R6: the transition build into the next block is decided HERE, at plan time,
     rationed to the song's two biggest steps (planTransBuild in 31-packs.js) — so the plan
     the tiles show is the plan that plays. User tile edits below still win over it. */
  try {
    if (typeof planTransBuild === 'function') planTransBuild(P, k, v || 0);
  } catch (e) {
    quiet(e);
  }
  contrastPlan(P, k, v || 0); /* a smaller verse, a last PEAK that keeps something back (30c-contrast.js) */
  try {
    blkApply(P, k); /* the user's tile edits still win over the level pass */
  } catch (e) {
    quiet(e);
  }
  /* ARRANGER BATCH: every plan bar carries its visit (0 = the block's first
     occurrence in the song); the sequencer's sibling transform reads it */
  P.forEach(b => (b.visit = v || 0));
  /* ARRANGER #2: band articulation marks, stamped on the plan like lvl is; the
     sequencer's arrPat applies them to the played notes */
  if (B.id === 'peak') {
    if (P[3]) P[3].artic = 'hit';
    if (P[7]) P[7].artic = 'hit';
  }
  if (B.id === 'break' && P[0]) P[0].artic = 'cut';
  if (B.id === 'outro' && P[0]) P[0].artic = 'hold';
  /* STAGE 1 B LAYERS: verse bars carry the B pair when the layers exist (50p-vlayer.js).
     Stamped last, after the tile edits, so nothing arbitrates it away; A-only songs get
     no flags and plan exactly as before. */
  if (typeof vlStamp === 'function') vlStamp(P, B.id);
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
  /* STAGE 0 R4 (pack fences, 2026-12-22): the density step lands at phrase period, not bar
     period. Level A used to mute perc on every odd bar and B on bar 5 alone — the perc left
     and returned inside the block (the walk's biggest flicker source, and 681 of its mid-block
     material changes). Now the step is one move: A thins the block's second half, B its last
     three bars. The ledger below still caps the total: never more than half the block without
     perc from this pass. The step is a material change like any other — materialClaims in
     blockPlan arbitrates it against the block's other claims. */
  let percOut = P.filter(b => !b.parts.includes('perc') || (b.mute && b.mute.perc)).length;
  P.forEach((b, i) => {
    if (percOut >= 4) return;
    if (((lv === 'A' && i >= 4) || (lv === 'B' && i >= 5)) && b.parts.includes('perc')) {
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
    /* STAGE 0 R2 (pack fences, 2026-12-22): the old line here — VERSE A's hook waits for the
       second half — is deleted. It was the other half of the mid-block hook switch: verseHook
       now applies from bar 0 of a verse block or not at all, so nothing may cut the hook
       halfway through the block either. */
    /* v1.518 coherence 4-6 (pack-songs v1.516): VERSE B was denser than HOOK, and runShape 'add' switched the
       whole block to groove B (repeat variation 0.99: a section sharing nothing with itself).
       Verse B ceiling: strings sit out the first half, so HOOK is where the band steps forward.
       Identity: groove B answers in the second half only; the first half stays the section you know. */
    /* 2026-12-25 (measured on 66 songs with a singer): in nine of the eleven packs the VERSE had as many notes as the PEAK and more than the HOOK (records: about 0.7 of the peak).
       Outside the live-band packs, where Wim chose the guitar in ("guitar stays"), the guitar waits for the second half of the VERSE */
    if (!PKVERSE_OLD && id === 'grvA' && i < 4 && S.pack && !['philly', 'rink'].includes(S.pack) && b.parts.includes('keys')) b.parts = b.parts.filter(p => p !== 'chank');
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
          /* fuller band answers, tempered so B stays under HOOK: perc returns at the halfway
             bar (STAGE 0 R4: family part moves land on bar 0 or bar 4, claimed under R3 — the
             old bar-3 return was a mid-phrase entry), guitar stays under the hook, strings
             answer in the last bar only */
          if (i >= 4) add('perc');
          add('chank');
          if (i === 7) b.strings = 'line';
        } else if (fam === 'space') {
          /* spacier: no guitar, perc thins as one step (STAGE 0 R4: the old every-other-bar
             thinning strobed the perc in and out — now it steps out for the second half),
             strings swell in the second half; plateau also thins the chords in the second
             half (patient — one step at bar 4, not odd bars) */
          drop('chank');
          if (i >= 4) drop('perc');
          if (S.pack === 'plateau' && i >= 4) drop('keys');
          if (i >= 4 && !b.hook) b.strings = 'swell';
        } else if (fam === 'machine') {
          /* sequencer variation: bass + drums carry the first half, chords/hook answer late */
          drop('chank');
          if (i < 4) drop('keys');
          else add('keys');
          if (i === 7 && b.hook) b.hookOct = true;
        } else if (fam === 'boogie') {
          /* bass-led: perc returns at the halfway bar (STAGE 0 R4, as 'live' above), guitar
             waits for the second half */
          if (i >= 4) add('perc');
          if (i < 4) drop('chank');
          else add('chank');
        }
      }
    }
    /* v1.723 HOOK steps forward: strings were peak-only in practice (HOOK 18% of bars, all in
       the first half; VERSE B and BREAK 0%). They join the hook's second half, so HOOK is
       fuller than the verses and PEAK still adds the rest. STAGE 0 R4: the old bar-7
       exclusion (the phrase-arc space) is gone here — the arc below no longer fires at bar 7
       outside PEAK, so the join runs through the whole second half instead of blinking out
       for one bar. */
    if (id === 'hook' && i >= 4 && b.hook && !b.strings) b.strings = 'line';
    /* STAGE 0 R2: the rule that forced an 'add' block's first half back to groove A is
       DELETED. It was the mechanism that split 114 blocks into groove A in one half and
       groove B in the other; run shaping now picks one groove per block and the block
       plays it whole. */
    /* v1.522 PHRASE ARC: bar 3 of each 4 strips the strings under the hook, bar 4 answers (flourish).
       The loop breathes: statement, statement, space, answer.
       STAGE 0 R4 + P2: the arc fires ONCE per block — the old code fired it at bar 3 AND
       bar 7 of every hook block (960 of the walk's remaining strings changes were PEAK's
       two dips alone). In HOOK and VERSE B the one dip is bar 3's; PEAK's one dip is its
       bar-7 answer (out at 7, back at 8), the landing gesture P2 keeps for PEAK only.
       BLOCK-DESIGN (c)/(d): the dip is a strings-only change — a gesture, not material —
       so it no longer claims the block's one material change; stringsGestureCap fences
       it to the one excursion per block the arc already writes. */
    if (((i === 2 && id !== 'peak') || (i === 6 && id === 'peak')) && b.hook && (id === 'hook' || id === 'peak' || id === 'grvB') && b.pkStrings === b.blkStrings)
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
    if (id === 'break' && nightOn()) {
      /* DARK HOUSE: the break belongs to the pad, all of it; the arp over it is what the pack says */
      b.parts = [...b.parts.filter(p => p !== 'chank' && p !== 'keys'), ...(b.hush ? [] : ['keys'])];
    } else if (id === 'break' && !b.teaseHook) {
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
  /* STAGE 0 R1 (pack fences, 2026-12-22): ONE named variation per block per song. The old
     ladder picked a fresh gesture per visit (and two of them from the third statement), so a
     block never came back as itself. Now the pick is seeded by the block and the groove —
     the same variation on every repeat of that block in this song. The set is gesture-only
     (ghosts, fills, rolls, hats, the hook's octave): a repeat's MATERIAL is fenced elsewhere
     (packMove, runShape, the hook ladder, the level), and this set never touches it. */
  const r = rng(k * 977 + ((S.seed && S.seed[0]) || 0) * 131 + 7),
    ids = VARY_IDS.filter(id => id !== 'hookUp' || P.some(b => b.hook)),
    a = ids[Math.floor(r() * ids.length)];
  VARY[a](P);
  P.forEach(x => (x.vary = a));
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
  ['strings', 'ANSWER', 8],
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
