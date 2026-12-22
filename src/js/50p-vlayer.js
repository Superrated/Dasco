/* ---------- STAGE 1 (2026-12-22): B LAYERS — a second full layer for the hook and the answer ----------
   Design: ~/workspace/dasco-b-hook-arp/DESIGN.md, Feature 1. A song's verses can carry their own
   hook (Lola) and their own answer (Odette): a FULL layer each — own card and pattern, own sound
   slot, own tweak pages, knobs and mix — stored as ONE complete layer state (vLayer) on the lead
   and hstr players. Absent vLayer = the layer is OFF and the app behaves exactly as before (the
   scorecard's +0.0 on old grooves is the proof). The A | B switch exists in SONG MODE ONLY (a
   pack is chosen, so sections exist): on Lola's and Odette's pages, and from a verse tile. In
   plain GROOVE play there is no switch and everything edits A exactly as today.
   HOW IT PLUGS IN: the app has exactly one live state per part, and every page, writer, tweak
   and voice reads it. So a layer is an EXCHANGE: focusing B swaps the live state with the stored
   vLayer, and every existing screen then edits B untouched. Playback does the same swap scoped
   to one step (vlStepBegin/vlStepEnd inside schedStep): a verse bar whose plan carries vLead /
   vAns sounds that pair's B layer, whatever the editing focus is — which is also why the render
   paths (REVIEW, the arranger, exports — all of them drive schedStep) play B sections exactly
   as live play does. snapshot() canonicalises first (A in the main fields, B in vLayer), so a
   save can never store the pair swapped. */
const VL_PAIR = ['lead', 'hstr'];
/* the player fields that make up a layer (the cache _c is dropped on every exchange) */
const VL_PLF = ['pat', 'patB', 'spec', 'dens', 'rs', 'lock', 'mute', 'kept', 'mor', 'base', 'baseB', 'pend', 'prevKind', 'noPhrase', 'f'];
/* the part's own globals that belong to the layer (its sound and its card-derived switches) */
const VL_G = {
  lead: ['hookTone', 'hookEvery', 'hookKind', 'leadDbl', 'hookDbl', 'hookTop', 'hookOne', 'penta'],
  hstr: ['strSnd', 'hsOct']
};
const vlOn = p => !!(S.players[p] && S.players[p].vLayer);
/* focus is a session pointer: it only means anything while B exists (a groove without B
   loaded mid-session must not leave the pointer claiming B is live) */
const vlFocus = p => (vlOn(p) && S.vFocus && S.vFocus[p]) || 'A';
/* B's state (OFF is vlOn false): DEALT by the pair deal, MINE once a hand has touched it.
   Kept in vMeta, outside the exchanged payload, so it describes B whichever layer is live. */
const vlBState = p => (vlOn(p) ? (S.players[p].vMeta && S.players[p].vMeta.stB) || 'dealt' : 'off');
function vlSetBState(p, st) {
  const P = S.players[p];
  if (!P) return;
  P.vMeta = P.vMeta || {};
  P.vMeta.stB = st;
}
/* a hand touched the layer that is live: if that layer is B, B is MINE now (no silent state) */
function vlTouch(p) {
  if (VL_PAIR.includes(p) && vlOn(p) && vlFocus(p) === 'B' && vlBState(p) !== 'mine') vlSetBState(p, 'mine');
}
/* the whole live layer, as one payload object */
function vlGrab(p) {
  const P = S.players[p],
    pay = { pl: {}, kn: null, lpf: null, follow: null, dealt: null, pgrit: null, pspace: null, lfo: null, cur: null, g: {} };
  VL_PLF.forEach(f => (pay.pl[f] = P[f]));
  pay.kn = S.kn && S.kn[p] ? { ...S.kn[p] } : null;
  pay.lpf = S.lpf && S.lpf[p] != null ? S.lpf[p] : null;
  pay.follow = S.follow && S.follow[p] != null ? S.follow[p] : null;
  pay.dealt = S.dealt && S.dealt[p] ? S.dealt[p] : null;
  pay.pgrit = S.pgrit && S.pgrit[p] != null ? S.pgrit[p] : null;
  pay.pspace = S.pspace && S.pspace[p] != null ? S.pspace[p] : null;
  pay.lfo = S.lfo && S.lfo[p] ? { ...S.lfo[p] } : null;
  pay.cur = S.walk && S.walk.cur ? S.walk.cur[p] || null : null;
  (VL_G[p] || []).forEach(k => (pay.g[k] = S[k]));
  return pay;
}
/* a payload becomes the live layer */
function vlPut(p, pay) {
  const P = S.players[p];
  VL_PLF.forEach(f => {
    if (pay.pl[f] === undefined) delete P[f];
    else P[f] = pay.pl[f];
  });
  delete P._c;
  S.kn = S.kn || {};
  if (pay.kn) S.kn[p] = { ...pay.kn };
  else delete S.kn[p];
  S.lpf = S.lpf || {};
  if (pay.lpf != null) S.lpf[p] = pay.lpf;
  else delete S.lpf[p];
  S.follow = S.follow || {};
  if (pay.follow != null) S.follow[p] = pay.follow;
  else delete S.follow[p];
  S.dealt = S.dealt || {};
  if (pay.dealt) S.dealt[p] = pay.dealt;
  else delete S.dealt[p];
  if (S.pgrit) {
    if (pay.pgrit != null) S.pgrit[p] = pay.pgrit;
    else delete S.pgrit[p];
  }
  if (S.pspace) {
    if (pay.pspace != null) S.pspace[p] = pay.pspace;
    else delete S.pspace[p];
  }
  if (S.lfo) {
    if (pay.lfo) S.lfo[p] = { ...pay.lfo };
    else delete S.lfo[p];
  }
  if (S.walk && S.walk.cur) S.walk.cur[p] = pay.cur || null;
  (VL_G[p] || []).forEach(k => {
    if (pay.g[k] === undefined) delete S[k];
    else S[k] = pay.g[k];
  });
  try {
    dropCache(p);
  } catch (e) {
    quiet(e);
  }
}
/* exchange the live layer with the stored one. Returns false when there is no B to exchange with. */
function vlSwap(p) {
  const P = S.players[p];
  if (!P || !P.vLayer) return false;
  const cur = vlGrab(p),
    stored = P.vLayer;
  vlPut(p, stored);
  P.vLayer = cur;
  return true;
}
/* run fn with B live on part p (no-op wrapper when B is already the focus, or B is off) */
function vlWithB(p, fn) {
  if (!vlOn(p) || vlFocus(p) === 'B') return fn();
  vlSwap(p);
  try {
    return fn();
  } finally {
    vlSwap(p);
  }
}
/* the tweak page is cached by part + step (the #wknobs dataset key in refreshWalkNow), which
   a focus swap does not change — invalidate it, or the page keeps showing the layer just left
   (its card and its sound) under the newly lit tab (test drive, 2026-12-22) */
function vlKnobsInvalidate() {
  const kb = typeof document !== 'undefined' && document.querySelector('#wknobs');
  if (kb) kb.dataset.k = '';
}
/* the switch itself: focus A or B for editing. B must exist. Playback is unaffected (it swaps
   per bar on its own); this only chooses which layer the pages show. */
function vlSetFocus(p, f) {
  if (!VL_PAIR.includes(p)) return;
  if (f === vlFocus(p)) return;
  if (f === 'B' && !vlOn(p)) return;
  if (vlSwap(p)) {
    S.vFocus = S.vFocus || {};
    S.vFocus[p] = f;
    vlKnobsInvalidate();
    /* a kept vocal keeps the floor rules per layer; the talk map is fed per section at plan
       time, so nothing else moves: the pages simply show the other layer now */
    try {
      refreshWalk();
    } catch (e) {
      quiet(e);
    }
    saveSoon();
  }
}
/* snapshot() canonical form: A in the main fields, B in vLayer, whichever the focus is.
   Returns the parts it swapped; vlUncanon puts the focus back. */
function vlCanon() {
  const sw = [];
  VL_PAIR.forEach(p => {
    if (vlOn(p) && vlFocus(p) === 'B' && vlSwap(p)) sw.push(p);
  });
  return sw;
}
function vlUncanon(sw) {
  (sw || []).forEach(p => vlSwap(p));
}
/* a song exists (a pack is chosen, so the song has sections) — the only place B lives */
const vlSongCtx = () => !!(S.pack && typeof songOrder === 'function' && songOrder().length);
/* turn B off for a part: the stored layer goes away; A is untouched. If B was focused, focus
   returns to A first (the exchange puts A live, then the store is dropped). */
function vlOff(p) {
  if (!vlOn(p)) return;
  if (vlFocus(p) === 'B') vlSwap(p);
  delete S.players[p].vLayer;
  if (S.players[p].vMeta) delete S.players[p].vMeta.stB;
  S.vFocus = S.vFocus || {};
  S.vFocus[p] = 'A';
  vlKnobsInvalidate(); /* the page may be showing the B layer that just went away */
  S.plan = null;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
}

/* ---------- playback: the per-step exchange inside schedStep ----------
   schedStepPlan calls vlStepBegin right after barStart has settled the step's bar (barStart
   sets S.curBar on bar lines; mid-bar it already holds the sounding bar), before playLanes
   and the part loop post notes — so a section's first step already reads the NEW block's
   bar, never a stale S.curBar from a previous block or playback. schedStep's finally calls
   vlStepEnd. A-only songs never enter here (no vLayer). */
let VL_SW = null;
function vlStepBegin() {
  VL_SW = null;
  if (S.mode !== 'track' || !S.plan || !S.plan.length) return;
  const b = S.curBar || S.plan[S.pbar] || S.plan[0];
  if (!b) return;
  for (const p of VL_PAIR) {
    if (!vlOn(p)) continue;
    const wantB = p === 'lead' ? !!b.vLead : !!b.vAns;
    if (wantB !== (vlFocus(p) === 'B')) {
      if (vlSwap(p)) (VL_SW = VL_SW || []).push(p);
    }
  }
}
function vlStepEnd() {
  if (VL_SW) {
    for (const p of VL_SW) vlSwap(p);
    VL_SW = null;
  }
}
/* the strings' ghost of the hook in verse bars steps aside when the bar carries a B hook —
   unless the song says the ghost stays (S.vGhost === 'on': both behaviours ship, Stage 1's
   ear pair decides the default). Everywhere else the ghost plays exactly as before. */
const vlGhostPlays = b => !!b && (!b.vLead || S.vGhost === 'on');
/* plan stamping (blockPlan, verse blocks only): the bar carries the B pair when the layers
   exist. A-only songs get no flags and plan byte-identical. */
function vlStamp(P, secId) {
  if (secId !== 'grvA' && secId !== 'grvB') return;
  const lb = vlOn('lead'),
    ab = vlOn('hstr');
  if (!lb && !ab) return;
  P.forEach(b => {
    if (lb) b.vLead = true;
    if (ab) b.vAns = true;
  });
}

/* ---------- the pair deal ----------
   B hook + B answer dealt TOGETHER, one pair score, through the RECORD FIT judge (47g/47e):
   candidates are minted from the same hook pool the dealer uses, put on the part inside a
   silent capture of the standing band, and scored as a pair. Two ceilings are HARD (a deal
   that breaks one is rejected, never landed): the register ceiling — B's sounded peak sits
   below A's — and the similarity ceiling — a figure ≥0.85 similar to A's is a copy, and
   copies are not dealt (variations are: 0.55–0.85 is the corpus's variation band). Verse
   weight (no busier than A) is the filter the pool is preferred by. B's sound slot starts
   as a copy of A's sound; from the deal on, the two are independent. */
function vlFigCells(rows) {
  const s = new Set();
  (rows || []).forEach(r => s.add((r[1] | 0) + ':' + (((r[3] % 12) + 12) % 12)));
  return s;
}
function vlFigSim(rowsA, rowsB) {
  const A = vlFigCells(rowsA),
    B = vlFigCells(rowsB);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  B.forEach(c => {
    if (A.has(c)) inter++;
  });
  const un = A.size + B.size - inter;
  return un ? inter / un : 0;
}
const vlRowsPeak = rows => (rows && rows.length ? Math.max(...rows.map(r => r[3])) : -1);
const vlRowsOf = (rows, p) => (rows || []).filter(r => r[0] === p);
/* the answer card for a B hook candidate: made from that hook when the A answer is a
   made-from-the-hook card (the same derivation, run while the candidate stands on the lead);
   otherwise the dealer's best-fitting answer card from the pool. Runs INSIDE a capture setup
   or a vlWithB exchange — it only writes the hstr player. */
function vlPutAnswerFor() {
  const A = S.players.hstr.spec || {};
  if (A.fromHook) {
    const P = S.players.hstr;
    P.mor = null;
    P.kept = false;
    P.lock = false;
    P.spec = { ...A };
    P.rs = S.players.hstr.rs;
    regen('hstr');
    return { fromHook: A.fromHook };
  }
  let best = null;
  for (let k = 0; k < 10; k++) {
    const c = card('hstr', k >= 5);
    const pv = previewPat(c);
    const f = fitScore(c, pv);
    if (busyClash(c, pv)) continue;
    if (!best || f > best._fit) {
      c._fit = f;
      best = c;
    }
  }
  if (best) rfitPutPart('hstr', best);
  return best;
}
/* deal the B pair. opts.mode: 'variation' prefers the corpus's variation band, 'new' prefers a
   new figure (the TODAY distance pair deals one of each). Returns a report object; on failure
   (no candidate under both ceilings) nothing is installed and report.ok is false. */
function vlDealPair(opts) {
  opts = opts || {};
  /* a hook picked a moment ago may still be waiting for its bar line (it only queues while
     the music plays) — land it first, or the deal judges a hook the player never picked and
     answers "no A hook yet" over a hook that is sitting right there (test drive, 2026-12-22) */
  if (typeof landQueuedCard === 'function') landQueuedCard();
  const rep = { ok: false };
  if (!S.players.lead.spec || !(S.players.lead.pat || []).length) {
    rep.why = 'no A hook yet';
    return rep;
  }
  /* the A reference: the band as it stands, captured once (the judge's own machinery) */
  const seed = ((S.players.lead.rs || 1) >>> 0) + 41;
  const rowsA = rfitCapture(null, seed);
  const aLead = vlRowsOf(rowsA, 'lead');
  if (!aLead.length) {
    rep.why = 'the A hook is silent in the capture';
    return rep;
  }
  const peakA = vlRowsPeak(aLead),
    densA = aLead.length / 8;
  /* the candidate pool: the dealer's own mint, clash-vetoed, dealer-ranked */
  const C = [];
  for (let k = 0; k < 22; k++) {
    const c = card('lead', k >= 10);
    const pv = previewPat(c);
    c._fit = fitScore(c, pv);
    if (busyClash(c, pv)) c._clash = 1;
    c._score = (c._fit || 0) + pickBonus(c);
    C.push(c);
  }
  /* the whole non-clash pool is judged in dealer order (the ceilings are constraints, not
     preferences, so a lower-ranked low card can be the right B); a live tap stops early
     once a light passer is in and eight are judged, or at sixteen — the judge's own budget
     pattern (47i). A seeded deal (tests, TODAY, the lab) always judges the same pool. */
  const pool = C.filter(c => !c._clash).sort((a, b) => b._score - a._score);
  const aOct = kn('lead', 'oct', 0);
  const judged = [];
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now(),
    timed = typeof NATIVE_RANDOM !== 'undefined' && Math.random === NATIVE_RANDOM;
  let nJudged = 0;
  for (const c of pool) {
    if (nJudged >= 16) break;
    if (timed && nJudged >= 8 && judged.some(x => x.light)) break;
    if (timed && nJudged >= 2 && (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0 > 2500) break;
    nJudged++;
    /* judge the candidate as dealt; if it sounds at or above A's peak, judge it once more
       an octave down (the app's own register knob) — a low A hook still gets a B under it */
    for (const octDown of [false, true]) {
      let ans = null;
      const rows = rfitCapture(() => {
        rfitPutHook(c);
        if (octDown) setKn('lead', 'oct', aOct - 1);
        ans = vlPutAnswerFor();
      }, (c.rs >>> 0) + 7 + (octDown ? 5000 : 0));
      if (!rows.length) continue;
      const bLead = vlRowsOf(rows, 'lead');
      if (!bLead.length) continue;
      const peakB = vlRowsPeak(bLead),
        sim = vlFigSim(aLead, bLead),
        densB = bLead.length / 8;
      if (!(peakB < peakA)) continue; /* the register ceiling is hard */
      if (sim >= 0.85) continue; /* the similarity ceiling is hard: a copy is not a B */
      const sc = rfitScore(rows);
      const pair = (sc.lead == null ? -1 : sc.lead) + (sc.hstr == null ? -1 : sc.hstr);
      const inBand = sim >= 0.55 && sim < 0.85;
      const modeFit = opts.mode === 'variation' ? inBand : opts.mode === 'new' ? sim < 0.55 : true;
      judged.push({ c, ans, peakB, sim, densB, pair, modeFit, light: densB <= densA, octDown });
      break; /* dealt register is the first choice; the octave is the fallback */
    }
  }
  /* verse weight is a filter, not a garnish: a sparser-or-equal B wins whenever one passes
     the ceilings; a busier B is dealt only when nothing lighter passes */
  const rank = x => (x.modeFit ? 4 : 0) + x.pair;
  const light = judged.filter(x => x.light).sort((a, b) => rank(b) - rank(a));
  const best = light[0] || judged.sort((a, b) => rank(b) - rank(a))[0] || null;
  if (!best) {
    rep.why = 'no hook in the pool sits under the hook and differs from it';
    rep.peakA = peakA;
    return rep;
  }
  /* install: seed both B layers from A (the whole layer — sound included), then put the
     winning cards on inside the B context. The sound slot is seeded from A on the FIRST deal
     only; a re-deal keeps B's own sound (independent after, as designed). */
  const aPay = p => (vlFocus(p) === 'B' && S.players[p].vLayer ? S.players[p].vLayer : vlGrab(p)),
    aSndLead = aPay('lead').g.hookTone,
    aSndHstr = aPay('hstr').g.strSnd,
    fresh = {};
  VL_PAIR.forEach(p => {
    fresh[p] = !vlOn(p);
    if (fresh[p]) S.players[p].vLayer = vlGrab(p);
  });
  vlWithB('lead', () => {
    rfitPutHook(best.c);
    if (best.octDown) setKn('lead', 'oct', aOct - 1); /* the register the judge approved */
    if (fresh.lead) S.hookTone = aSndLead; /* seeded from A; independent from here */
    S.dealt = S.dealt || {};
    S.dealt.lead = null;
  });
  vlWithB('lead', () =>
    vlWithB('hstr', () => {
      /* the answer derives from the B hook while it stands on the lead */
      if (best.ans && best.ans.fromHook) vlPutAnswerFor();
      else if (best.ans) rfitPutPart('hstr', best.ans);
      if (fresh.hstr) S.strSnd = aSndHstr;
      S.dealt = S.dealt || {};
      S.dealt.hstr = null;
    })
  );
  vlSetBState('lead', 'dealt');
  vlSetBState('hstr', 'dealt');
  /* STAGE 3: the dealer may put an arp on top of the new B hook (the fences live in
     50q-arptop.js: arp worlds only, and only where the B hook has air). TODAY's
     pre-Stage-3 setups pass arpTop:false so their shipped fragments never change. */
  if (opts.arpTop !== false) {
    try {
      vlWithB('lead', () => vlWithB('hstr', () => arpTopAutoDeal()));
    } catch (e) {
      quiet(e);
    }
  }
  /* A has not changed since this deal (the flag the design asks for when it later does) */
  VL_PAIR.forEach(p => {
    S.players[p].vMeta = S.players[p].vMeta || {};
    S.players[p].vMeta.aSig = vlASig(p);
  });
  S.plan = null;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
  return { ok: true, peakA, peakB: best.peakB, sim: best.sim, densA, densB: best.densB, pair: best.pair, title: best.c.title };
}
/* a light signature of A's figure, so a later A change can be flagged against the B deal
   (design open call: flag it and offer a re-deal — never auto-fix). Built ONLY from what a
   save carries — the layer's own spec and pattern. It used to include S.walk.cur's title,
   but the walk is session state that never travels with the groove, so after a load in a
   fresh session the title was missing and the flag fired on an A nobody had touched
   (test drive, 2026-12-22: the banner was back after reload behind a fresh NEW PAIR) */
function vlASig(p) {
  const P = S.players[p];
  if (!P) return '';
  const pay = vlFocus(p) === 'B' && P.vLayer ? P.vLayer : vlGrab(p);
  return JSON.stringify([pay.pl.spec, (pay.pl.pat || []).length, pay.pl.rs || 0]);
}
const vlAChanged = p => vlOn(p) && S.players[p].vMeta && S.players[p].vMeta.aSig && S.players[p].vMeta.aSig !== vlASig(p);
/* re-deal B for one pair part (the pair deal always deals both: they are one conversation) */
function vlRedealPair() {
  const rep = vlDealPair({});
  if (rep.ok) sgtSay('A new verse pair: the hook sits under the main hook and answers it. Hear it in the verses.');
  else sgtSay('No verse hook in the pool fits under this hook — ' + (rep.why || 'try again') + '.');
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
  return rep;
}

/* ---------- the A | B switch (song mode only, on Lola's and Odette's pages) ----------
   Drawn into #wvl by refreshWalkNow. Hidden unless a song exists and the page is one of the
   pair. With B off it offers the pair deal; with B on it is a two-way switch plus the pair's
   shared actions (hear the fragment, re-deal the pair, turn B off) — the deal is a pair on
   both pages, because the two B layers are one conversation. */
function vlDrawRow() {
  const box = typeof document !== 'undefined' && document.querySelector('#wvl');
  if (!box) return;
  const p = typeof WALK !== 'undefined' && S.walk ? WALK[S.walk.step] : null;
  /* hidden while a writer is open on the page: the writer is a full-height editor and the
     row would squeeze its action row off small phones (measured: hstr writer +95px at
     390x844 in the seeded UI audit); the row returns when the writer closes */
  const show = !!p && VL_PAIR.includes(p) && S.mode === 'walk' && !S.mineMode && vlSongCtx();
  box.hidden = !show;
  if (!show) return;
  box.textContent = '';
  box.style.setProperty('--c', COL[p] || '#e9b949');
  const on = vlOn(p),
    foc = vlFocus(p),
    other = p === 'lead' ? 'hstr' : 'lead',
    nm = p === 'lead' ? 'HOOK' : 'ANSWER';
  const seg = el('div', 'vlseg');
  const aB = btn('A' + (p === 'lead' ? ' · HOOK' : ' · ANSWER'), () => vlSetFocus(p, 'A'));
  aB.classList.toggle('on', foc === 'A');
  seg.append(aB);
  if (on) {
    const bB = btn('B · VERSE', () => vlSetFocus(p, 'B'));
    bB.classList.toggle('on', foc === 'B');
    seg.append(bB);
  }
  box.append(seg);
  const st = el('span', 'vlstate');
  if (!on) {
    st.textContent = vlOn(other) ? 'NO VERSE ' + nm + ' YET' : 'THE VERSES HAVE NO HOOK OF THEIR OWN YET';
    box.append(
      st,
      btn('DEAL THE VERSE PAIR', () => {
        const rep = vlDealPair({});
        sgtSay(
          rep.ok
            ? 'The verses have their own hook and answer now — dealt as a pair, under the hook. Tap B · VERSE to work on them.'
            : 'No verse pair fits under this hook — ' + (rep.why || 'try again') + '.'
        );
        refreshWalk();
      }, 'gold')
    );
    return;
  }
  st.textContent =
    (foc === 'B' ? 'YOU ARE EDITING THE VERSE ' + nm : 'THE VERSE ' + nm + ' IS ' + (vlBState(p) === 'mine' ? 'YOURS' : 'DEALT')) +
    (vlAChanged(p) ? ' · A CHANGED SINCE THE DEAL' : '');
  box.append(st);
  if (foc === 'B')
    box.append(
      btn('▶ HEAR B', () => vlHearB()),
      btn('NEW PAIR', () => vlRedealPair()),
      btn('B OFF', () => {
        vlOff(p);
        sgtSay('The verse ' + nm.toLowerCase() + ' is off. The verses play as before.');
        refreshWalk();
      })
    );
  if (p === 'hstr' && vlOn('lead'))
    box.append(
      btn('STRINGS GHOST IN VERSES: ' + (S.vGhost === 'on' ? 'ON' : 'OFF'), () => {
        S.vGhost = S.vGhost === 'on' ? null : 'on';
        sgtSay(
          S.vGhost === 'on'
            ? 'The strings keep ghosting the main hook through the verses, under the verse hook.'
            : 'The strings ghost steps aside in the verses — the verse hook has the line.'
        );
        saveSoon();
        refreshWalk();
      })
    );
}
/* the verse tile's seat for the pair (33-blockset PARTS tab): shows B's state on a verse tile
   and opens the part's page with B active */
function vlTileSeat(box, p) {
  const nm = p === 'lead' ? 'HOOK' : 'ANSWER',
    on = vlOn(p);
  const b = btn(
    (on ? 'B · VERSE ' + nm + ': ' + (vlBState(p) === 'mine' ? 'YOURS' : 'DEALT') : 'VERSE ' + nm + ': OFF') + ' — OPEN',
    () => {
      if (on) {
        S.vFocus = S.vFocus || {};
        if (vlFocus(p) !== 'B') vlSetFocus(p, 'B');
      }
      S.mode = 'walk';
      goStep(WALK.indexOf(p));
      try {
        refresh();
      } catch (e) {
        quiet(e);
      }
    }
  );
  b.classList.add('vlseat');
  if (on) b.classList.add('on');
  box.append(b);
}
/* PLAY on B's page: the verse bars, then the hook's entrance — a fragment, not a loop.
   songJump's bars option is the app's own audition machinery (the tile editor's WAY IN). */
function vlHearB() {
  const F = songOrder();
  const isVerse = i => ['grvA', 'grvB'].includes(BLOCKS[F[i]].id),
    isHook = i => ['hook', 'peak'].includes(BLOCKS[F[i]].id);
  let pos = -1;
  for (let i = 0; i + 1 < F.length; i++)
    if (isVerse(i) && isHook(i + 1)) {
      pos = i;
      break;
    }
  if (pos < 0) pos = F.findIndex((_, i) => isVerse(i));
  if (pos < 0) return sgtSay('This song has no verse block to hear the verse pair in.');
  songJump(pos, { bars: 9 });
}
/* the pair's mixer row (and its step-strip seat) binds to the layer the switch has active
   while stopped, and to the layer actually sounding while a song plays */
function vlMixTarget(p) {
  if (S.mode === 'track' && S.playing && S.plan && S.plan.length) {
    const b = S.curBar || S.plan[S.pbar] || S.plan[0];
    if (b) return (p === 'lead' ? !!b.vLead : !!b.vAns) ? 'B' : 'A';
  }
  return vlFocus(p);
}

/* ---------- TODAY: the song-fragment items (kind 'vlsong' / 'vlghost') ----------
   tnSetup deals the item's groove, deals the B pair on it (per side), and pins a two-block
   order — VERSE then HOOK — so what plays is a 16-bar song fragment, not a loop. */
let VLFRAG_T = null;
/* the writing task's context: B focused, ghosts on, the A hook among them. Session state,
   so a cached TODAY restore re-applies it after the groove lands (tnSetup's cached path). */
function vlTnContext() {
  if (vlOn('lead')) vlSetFocus('lead', 'B');
  S.ghOn = true;
  S.ghParts = { bass: 1, leadA: 1 };
}
function vlTnSetup(x) {
  const side = x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'vlghost') {
    /* the context for the writing task: a B pair dealt, B focused, the A hook ghosted */
    vlDealPair({ arpTop: false });
    vlTnContext();
  } else if (x.variant === 'ghost') {
    vlDealPair({ arpTop: false });
    S.vGhost = side ? 'on' : null;
  } else if (x.variant === 'distance') {
    vlDealPair({ mode: side ? 'new' : 'variation', arpTop: false });
  } else if (x.variant === 'talkspace') {
    /* STAGE 2: the talk lane's spacing, dealt on the verse pair. The B hook is pair-dealt as
       usual; the B answer is then re-made as the talk lane's own answer card (made from the
       B hook, strCardSide's synthetic-spec pattern) with this side's spacing, inside the
       both-pair context so the derivation reads the B hook. The A pair keeps its own deal:
       the spacing lives on the B spec, and the per-step swap feeds it to the talk readers
       in verse bars only. */
    vlDealPair({ arpTop: false });
    const sp = x.spaces[TN && TN.side ? 1 : 0];
    vlWithB('lead', () =>
      vlWithB('hstr', () => {
        const P = S.players.hstr;
        P.spec = { fromHook: 'answer', space: sp };
        P.kept = false;
        P.mor = null;
        P.rs = 20261222;
        dropCache('hstr');
        regen('hstr');
      })
    );
  } else if (x.variant === 'voxfloor') {
    /* STAGE 2: the verse vocal. The pair is dealt; on the RESTS side the B answer's layer is
       muted, so Odette rests for the whole verse and answers only when the hook (A) arrives.
       On the GAPS side she plays her floor behaviour under the take. The take itself is the
       player's own pad (tnSetup un-silences the pads for this variant). */
    vlDealPair({ arpTop: false });
    if (!side)
      vlWithB('hstr', () => {
        S.players.hstr.mute = true;
      });
  } else if (x.variant === 'arptop') {
    /* STAGE 3: ARP ON TOP judged per layer on the same fragments. The item names its layer
       (x.layer 'A' | 'B') and its six values (x.topV); the sides differ ONLY in the switch.
       The B items pair-deal first (arpTop suppressed in the deal itself, then set by hand);
       the A items need no pair — the verse plays A when no B exists, and the A arp sounds
       through verse and hook alike, which is the point of judging it on a fragment. */
    if (x.layer === 'B') vlDealPair({ arpTop: false });
    const put = () => {
      const P = S.players.lead;
      P.spec = { ...(P.spec || {}), arpTop: { on: side ? 1 : 0, v: (x.topV || [2, 1, 1, 0, 0, 2]).slice() } };
    };
    if (x.layer === 'B') vlWithB('lead', put);
    else put();
  } else if (x.variant === 'arpdeal') {
    /* STAGE 3: the dealer item — the ON side is whatever the dealer itself did with this
       groove (arpTopAutoDeal, the walk-in's own fence); the OFF side takes it back off.
       Judged as a world fit: is this a groove the arp belongs on? */
    let dealt = false;
    try {
      dealt = arpTopAutoDeal();
    } catch (e) {
      quiet(e);
    }
    if (!side) {
      const P = S.players.lead;
      if (P.spec && P.spec.arpTop) {
        const sp = { ...P.spec };
        delete sp.arpTop;
        P.spec = sp;
      }
    }
    x._dealt = dealt;
  } else {
    /* hook arrival: one side with the verse pair, one without */
    if (side) vlDealPair({ arpTop: false });
  }
  vlTnOrder();
}
/* the fragment's two-block order: VERSE A, then HOOK (also all a cached item needs) */
function vlTnOrder() {
  const vi = BLOCKS.findIndex(b => b.id === 'grvA'),
    hi = BLOCKS.findIndex(b => b.id === 'hook');
  S.revOrder = [vi, hi];
}
function vlTnArm(x) {
  /* (re)start the fragment at the verse, and stop after its 16 bars */
  const F = songOrder();
  S.mode = 'track';
  S.auto = true;
  S.songPos = 0;
  S.blk = F[0];
  S.qBlk = null;
  S.visits = {};
  S.plan = blockPlan(F[0], 0);
  S.pbar = 0;
  if (VLFRAG_T) clearTimeout(VLFRAG_T);
  const id = x.id;
  VLFRAG_T = setTimeout(
    () => {
      VLFRAG_T = null;
      if (typeof REV !== 'undefined' && REV && REV.open && REV.playing === id && S.playing) {
        try {
          stop();
        } catch (e) {
          quiet(e);
        }
        S.auto = false;
      }
    },
    16 * 16 * sd() * 1000 + 150
  );
}

/* ---------- ghost notes in the writers (Feature 3) ----------
   The other pitched parts' real notes under the writer's own: resolved played notes
   (rollNotes — the same list the picture already trusts for the bass), each part in its
   own app colour at one shared alpha, full height. The set is per writer: the other
   version's row appears in a B writer (A HOOK in Lola's B writer, B HOOK in her A
   writer) — judged against the version that will share the song. Drums and percussion
   never ghost: their picture is lanes, and a hit is not a pitch. */
const VL_GHOST_PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr'];
const vlGhostName = q => ({ bass: 'BASS', keys: 'KEYS', chank: 'GUITAR', lead: 'HOOK', hstr: 'ANSWER' })[q] || q.toUpperCase();
function vlGhostRows(p) {
  /* the rows the GHOSTS sheet offers on part p's writer: [key, label, partToRead, focusToRead] */
  const rows = [];
  VL_GHOST_PARTS.filter(q => q !== p).forEach(q => rows.push([q, vlGhostName(q), q, null]));
  if (VL_PAIR.includes(p) && vlOn(p)) {
    if (vlFocus(p) === 'B') rows.push([p + 'A', 'A ' + vlGhostName(p), p, 'A']);
    else rows.push([p + 'B', 'B ' + vlGhostName(p), p, 'B']);
  }
  return rows;
}
function vlGhostWant(p) {
  /* the effective per-part toggles for p's writer (S.ghParts once a hand has set them;
     before that, the defaults: BASS · HOOK — in a B writer, BASS · A HOOK) */
  if (S.ghParts) return S.ghParts;
  const want = {};
  vlGhostRows(p).forEach(([key, , q, foc]) => {
    if (q === 'bass') want[key] = 1;
    if (p !== 'lead' && q === 'lead' && !foc) want[key] = 1;
    if (p === 'lead' && foc === 'A') want[key] = 1;
  });
  return want;
}
function vlGhostSet(p) {
  /* the enabled ghost note sets for p's writer: [{q, col, ns}] — resolved notes, ready to draw */
  if (S.ghOn === false) return [];
  const want = vlGhostWant(p);
  const out = [];
  vlGhostRows(p).forEach(([key, , q, foc]) => {
    if (!want[key]) return;
    try {
      const ns =
        foc && foc !== vlFocus(q)
          ? vlWithFocus(q, foc, () => rollNotes(q))
          : rollNotes(q);
      if (ns && ns.length) out.push({ q, col: COL[q] || '#f3e6d0', ns });
    } catch (e) {
      quiet(e);
    }
  });
  return out;
}
/* run fn with part p focused on layer foc ('A'|'B'), whatever the current focus is */
function vlWithFocus(p, foc, fn) {
  if (vlFocus(p) === foc || !vlOn(p)) return fn();
  vlSwap(p);
  try {
    return fn();
  } finally {
    vlSwap(p);
  }
}
/* STAGE 2 — the derivation follows the pair. A made-from-the-hook answer is derived from
   the hook of the layer the ANSWER belongs to: strFromHook reads the live lead, so a plain
   regen('hstr') with split focuses (the answer on B, the hook page left on A — or a new
   hook card applied on the B page, whose follow-the-hook regen at 46a-cards.js then ran
   with the B hook live over the A answer) derived the live answer from the WRONG hook and
   stored it in its layer (measured on the base: the A answer changed under a B-live regen
   in 3/3 fromHook deals). vlDerive runs a derivation with the lead swapped to the answer's
   own layer; with no B layers, or matching focuses, it is the live hook exactly as before.
   The pair deal's own vlWithB('lead') wrapper now simply agrees with it. */
function vlDerive(fn) {
  return vlWithFocus('lead', vlFocus('hstr'), fn);
}
