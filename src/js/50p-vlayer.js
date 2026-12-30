/* ---------- A/B PATTERNS (2026-12-22, replacing the Stage 1 B-layer model) ----------
   Design: ~/workspace/dasco-b-pattern/DESIGN.md — Wim's decisions of 2026-12-22 evening.
   B IS A PATTERN, not a mode and not a section: a full second pattern beside A — every
   layer has B state (card, sound, knobs/tweaks, mix, writer pattern, arp top) — with its
   own pages, born by DERIVATION from A (DEAL NEW stays as the alternative birth), and
   independent from birth on: editing A never reaches into B, editing B never reaches
   into A. Progression, key, scale, tempo and pack are locked at song level — B never
   stores or overrides any of them; B changes the figure, never the ground.

   STORAGE. The pattern object is S.patB ({born, aSig}) plus one slot per part on the
   player: S.players[p].vLayer is a full layer payload (the Stage 1 shape), the string
   'ref', or absent. Absent = no pattern B at all. 'ref' = this part of B IS A's part,
   exactly (copy-on-write): the hook and answer are real payloads from birth (derived or
   dealt — they are the point of B); the accompaniment starts as 'ref' and materialises
   into a real payload the first time a hand touches it on B's side. A save writes any
   payload that is still byte-identical to A's back as 'ref' (pbRefCanon), so a fresh B
   costs almost nothing in a snapshot, and "back to A's" for a part is dropping its slot
   back to 'ref' — a reset, not a restore.

   HOW IT PLUGS IN. The app has exactly one live state per part, and every page, writer,
   tweak and voice reads it — so a pattern binds by EXCHANGE (vlGrab/vlPut/vlSwap, the
   Stage 1 plumbing): the stored payload of the pattern that is not live sits in the
   slot, the live one sits in the player's fields. What the old model got wrong was the
   FOCUS: a per-part pointer flipped from a row on A's own page, so the two pair parts
   could sit in different patterns and A's page secretly became B's. That is deleted.
   There is now ONE pattern context — pbCtx(), 'A' or 'B' — entered and left by
   NAVIGATION (the song board's PATTERN entry; B's pages are their own pages), and a
   per-part record of which pattern is live (PB_LIVE) that the context keeps true.
   Playback does its own scoped exchange per step (vlStepBegin/vlStepEnd inside
   schedStep): a verse bar sounds pattern B, a hook bar pattern A, whatever the editing
   context is — which is also why every render path (REVIEW, the arranger, exports; all
   drive schedStep) plays B sections exactly as live play does. snapshot() canonicalises
   first (A in the main fields, B in the slots), so a save can never store the pair
   swapped. */
const VL_PAIR = ['lead', 'hstr'];
/* every layer of the pattern (the players, in strip order) */
const PB_PARTS = ['drums', 'perc', 'bass', 'chank', 'keys', 'lead', 'hstr'];
/* the player fields that make up a layer (the cache _c is dropped on every exchange) */
const VL_PLF = ['pat', 'patB', 'spec', 'dens', 'rs', 'lock', 'mute', 'kept', 'mor', 'base', 'baseB', 'pend', 'prevKind', 'noPhrase', 'f'];
/* the part's own globals that belong to the layer (its sound and its card-derived switches).
   Song-level things — progression, key, scale, tempo, pack — are deliberately NOT here:
   a pattern never carries them (the design's locks). */
const VL_G = {
  drums: ['kit'],
  perc: ['percSnd'],
  bass: ['bassTone', 'bassStyle', 'bassMode'],
  keys: ['keysSound'],
  chank: ['gtrSnd', 'gtrShape', 'gtrAmp', 'wah'],
  lead: ['hookTone', 'hookEvery', 'hookKind', 'leadDbl', 'hookDbl', 'hookTop', 'hookOne', 'penta'],
  hstr: ['strSnd', 'hsOct']
};
/* ---------- the pattern object ---------- */
const pbOn = () => !!S.patB;
/* a part's B slot: a payload object, 'ref' (B's part is A's part), or undefined (no B) */
const pbSlot = p => (S.players[p] ? S.players[p].vLayer : undefined);
const pbPayload = p => {
  const s = pbSlot(p);
  return s && typeof s === 'object' ? s : null;
};
/* B exists for a part: the pattern is born (the pair always carry payloads then;
   an accompaniment part may still be a 'ref' — that IS its B state) */
const vlOn = p => pbOn();
/* the pair's B state, kept in vMeta outside the exchanged payload so it describes B
   whichever pattern is live: 'derived' | 'dealt' | 'mine'. Accompaniment parts have no
   vMeta state — theirs is read off the slot ('ref' = A's copy, payload = B's own). */
const vlBState = p => (pbOn(p) ? (S.players[p].vMeta && S.players[p].vMeta.stB) || S.patB.born || 'dealt' : 'off');
function vlSetBState(p, st) {
  const P = S.players[p];
  if (!P) return;
  P.vMeta = P.vMeta || {};
  P.vMeta.stB = st;
}
/* ---------- the payload exchange (Stage 1 plumbing, unchanged semantics) ---------- */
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
/* exchange the live layer with the stored one. Only for parts holding a real payload —
   a 'ref' part has nothing to exchange (its B is A's live state by definition).
   PB_LIVE[p] flips with it, so the record of what is live stays true. */
let PB_LIVE = {};
function vlSwap(p) {
  const P = S.players[p];
  if (!P || !pbPayload(p)) return false;
  const cur = vlGrab(p),
    stored = P.vLayer;
  vlPut(p, stored);
  P.vLayer = cur;
  PB_LIVE[p] = PB_LIVE[p] === 'B' ? 'A' : 'B';
  return true;
}
/* A's payload for a part, whichever pattern is live (the slot holds A while B is live) */
function pbPayA(p) {
  return PB_LIVE[p] === 'B' ? pbPayload(p) || vlGrab(p) : vlGrab(p);
}
/* B's payload for a part (a 'ref' part's B payload IS A's payload) */
function pbPayB(p) {
  if (PB_LIVE[p] === 'B') return vlGrab(p);
  return pbPayload(p) || vlGrab(p);
}
/* is this part on NONE in that pattern, whichever pattern the pages are in */
function pbMuted(p, pat) {
  const P = S.players[p];
  if (!P) return false;
  const other = pat && pbOn() && (PB_LIVE[p] === 'B' ? 'B' : 'A') !== pat && pbPayload(p);
  return !!(other ? other.pl.mute : P.mute);
}
/* does B's part sound different from A's: other notes, another card or sound, one of them on NONE, or (the chords) another progression */
function pbDiffers(p) {
  if (!pbOn() || pbSlot(p) === 'ref') return false;
  const f = pay => JSON.stringify([pay.pl.pat, pay.pl.spec, pay.pl.rs, !!pay.pl.mute, pay.g]);
  if (f(pbPayA(p)) !== f(pbPayB(p))) return true;
  return p === 'keys' && JSON.stringify(chWith('A', chGrab)) !== JSON.stringify(chWith('B', chGrab));
}
/* a deep copy of a payload (payloads are save-shaped data — the snapshot JSON-clones
   them wholesale — so a JSON round trip is a true copy) */
const pbDeep = pay => JSON.parse(JSON.stringify(pay));
/* copy-on-write: a 'ref' (or missing) slot becomes a real payload, copied from A.
   Does not touch the live state; the slot now holds an independent copy of A that the
   next exchange can swap in. Returns the payload. */
function pbMaterialise(p) {
  const cur = pbPayload(p);
  if (cur) return cur;
  if (!pbOn()) return null;
  const pay = pbDeep(pbPayA(p));
  S.players[p].vLayer = pay;
  return pay;
}
/* "back to A's" for one part: the slot drops to 'ref'. If B is live on that part, A's
   payload goes live first (the exchange stores B's, then the slot is dropped and A is
   put back live as the pattern's own state). */
function pbResetPart(p) {
  if (!pbOn()) return;
  if (PB_LIVE[p] === 'B') vlSwap(p); /* A live now; B's payload sits in the slot */
  delete S.players[p].vLayer;
  S.players[p].vLayer = 'ref';
  if (S.players[p].vMeta) delete S.players[p].vMeta.stB;
  /* the live state holds A's payload, which is now also B's part for p — true in
     both contexts, so nothing else moves */
  try {
    dropCache(p);
  } catch (e) {
    quiet(e);
  }
  saveSoon();
}
/* pattern B whole, as data, for the song's UNDO (33-blockset songPushPatB); taken with A live */
function pbSnap() {
  const sw = vlCanon(),
    o = { patB: S.patB || null, slots: {}, smp: S.smpOther || null, own: S.loopOwn || null };
  try {
    PB_PARTS.forEach(p => {
      const P = S.players[p];
      if (P && P.vLayer) o.slots[p] = { v: P.vLayer, st: (P.vMeta && P.vMeta.stB) || null };
    });
    const r = JSON.parse(JSON.stringify(o));
    if (voxDiffer()) Object.defineProperty(r, 'vo', { value: VOX_SLOT === 'B' ? voxGrab() : VOX_O });
    if (loopOwn()) Object.defineProperty(r, 'lo', { value: slotNow() === 'B' ? loopGrab() : LOOP_O }); /* the recording itself: never written out */
    return r;
  } finally {
    vlUncanon(sw);
  }
}
function pbRestore(o) {
  if (PB_CTX === 'B') pbEnter('A');
  chToA();
  slotGo('A');
  voxHome();
  VOX_O = o.vo || null;
  const lo = o.lo || null;
  o = JSON.parse(JSON.stringify(o));
  PB_PARTS.forEach(p => {
    const P = S.players[p],
      x = o.slots[p];
    if (!P) return;
    if (x) {
      P.vLayer = x.v;
      if (x.st) vlSetBState(p, x.st);
      else if (P.vMeta) delete P.vMeta.stB;
    } else {
      delete P.vLayer;
      if (P.vMeta) delete P.vMeta.stB;
    }
  });
  if ('smp' in o) S.smpOther = o.smp;
  LOOP_O = lo;
  S.loopOwn = lo ? true : null;
  PB_HAND_B = null;
  if (o.patB) S.patB = o.patB;
  else delete S.patB;
  vlKnobsInvalidate();
  pbPanelRefresh();
}
/* a tap that replaces pattern B: UNDO is armed only when something really changed */
function pbUndoable(fn) {
  const before = pbSnap(),
    rep = fn();
  if (!rep || rep.ok !== false) songPushPatB(before);
  return rep;
}
/* turn pattern B off entirely: every slot goes away; A is untouched. If the context is
   B, A goes live first (the context entry in reverse). */
function pbOff() {
  if (!pbOn()) return;
  if (PB_CTX === 'B') pbEnter('A');
  PB_PARTS.forEach(p => {
    delete S.players[p].vLayer;
    if (S.players[p].vMeta) delete S.players[p].vMeta.stB;
  });
  delete S.patB;
  PB_HIST = null;
  voxHome();
  slotGo('A');
  loopClear();
  S.plan = null;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
}
/* a groove ends here: the pattern object and every slot go away, so the NEXT groove
   starts with no pattern B. Called by the fresh-groove reset (newLoop — the groove
   being left is tucked away by its caller first) and at TODAY setup (vlTnSetup — the
   sheet holds the incumbent groove in its take and puts it back on leaving). NOT
   called by revDeal/revNeutral: a test deal must never destroy the incumbent groove's
   B as a side effect (measured: it broke the TODAY sheet's own visit bookkeeping —
   the pair an item had just been dealt was wiped by the next item's deal). If pattern
   B is open, A goes live first — clearing the record without the exchange would
   strand B's payloads as the live state and delete A's. */
function pbClear() {
  if (PB_CTX === 'B') pbEnter('A');
  PB_PARTS.forEach(p => {
    if (S.players[p]) {
      delete S.players[p].vLayer;
      if (S.players[p].vMeta) delete S.players[p].vMeta.stB;
    }
  });
  delete S.patB;
  pbResetCtx();
}
/* ---------- the pattern context: ONE context, entered by navigation ----------
   PB_CTX is where the pages are: 'A' (the app as it always was) or 'B' (every layer
   page is pattern B's own page). Entering B materialises the 'ref' parts (so a hand in
   B can never write through into A) and exchanges every payload part in; leaving
   exchanges them all back out. Session state only — a loaded groove always lands on A. */
let PB_CTX = 'A';
const pbCtx = () => PB_CTX;
/* ... and its own UNDO: with A and B one tap apart, UNDO on B's bass must never bring A's back */
let PB_HIST = null;
function pbHist() {
  const now = { h: {}, a: {} };
  S.hist = S.hist || {};
  S.alt = S.alt || {};
  PB_PARTS.forEach(p => {
    now.h[p] = S.hist[p];
    now.a[p] = S.alt[p];
    if (PB_HIST && PB_HIST.h[p]) S.hist[p] = PB_HIST.h[p];
    else delete S.hist[p];
    if (PB_HIST && PB_HIST.a[p]) S.alt[p] = PB_HIST.a[p];
    else delete S.alt[p];
  });
  PB_HIST = now;
}
function pbResetCtx() {
  CH_A = null;
  CH_STEP = false;
  voxHome();
  PB_HIST = null;
  PB_HAND_A = PB_HAND_B = null;
  PB_CTX = 'A';
  PB_LIVE = {};
}
/* each pattern has its own hand of cards: B starts from a copy of A's, so a verse card taking a
   seat in B never shows up on A's page. Session state, like the hands themselves. */
let PB_HAND_A = null,
  PB_HAND_B = null;
function pbHands(f) {
  if (!S.walk) return;
  if (f === 'B') {
    PB_HAND_A = S.walk.cards || {};
    S.walk.cards = PB_HAND_B || Object.fromEntries(Object.entries(PB_HAND_A).map(([p, c]) => [p, Array.isArray(c) ? c.slice() : c]));
  } else {
    PB_HAND_B = S.walk.cards;
    if (PB_HAND_A) S.walk.cards = PB_HAND_A;
    PB_HAND_A = null;
  }
}
function pbEnter(f) {
  if (f === PB_CTX) return true;
  if (f === 'B' && !pbOn()) return false;
  if (f === 'B') {
    PB_PARTS.forEach(p => pbMaterialise(p));
    PB_PARTS.forEach(p => {
      if (PB_LIVE[p] !== 'B' && pbPayload(p)) vlSwap(p);
    });
    PB_CTX = 'B';
    pbHands('B');
  } else {
    PB_PARTS.forEach(p => {
      if (PB_LIVE[p] === 'B') vlSwap(p);
    });
    PB_CTX = 'A';
    pbHands('A');
  }
  pbHist();
  chPages(PB_CTX);
  voxTo(PB_CTX);
  slotGo(PB_CTX); /* v2.099 the sample loop's card goes along */
  vlKnobsInvalidate();
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
  try {
    refresh();
  } catch (e) {
    quiet(e);
  }
  return true;
}
/* run fn with pattern `target` live on part p (a scoped exchange for installs and
   derivations; a 'ref' part's B is A's live state, so there is nothing to swap) */
function pbWithPattern(p, target, fn) {
  if ((PB_LIVE[p] || 'A') === target) return fn();
  if (target === 'B') pbMaterialise(p);
  if (!pbPayload(p)) return fn();
  vlSwap(p);
  try {
    return fn();
  } finally {
    vlSwap(p);
  }
}
/* the Stage 1 name for the same scoped exchange, kept for its callers */
const vlWithB = (p, fn) => pbWithPattern(p, 'B', fn);
/* the mixer's name for it (a row built against the pattern that is not live) */
const vlWithFocus = (p, foc, fn) => pbWithPattern(p, foc, fn);
/* a hand touched the layer that is live: in B context that touch is B's — a 'ref' part
   materialises (copy-on-write) and a pair part's B becomes MINE (no silent state) */
function vlTouch(p) {
  if (PB_CTX !== 'B' || !pbOn()) return;
  if (!pbPayload(p)) pbMaterialise(p);
  if (VL_PAIR.includes(p) && vlBState(p) !== 'mine') vlSetBState(p, 'mine');
}
/* the tweak page is cached by part + step (the #wknobs dataset key in refreshWalkNow),
   which a pattern exchange does not change — invalidate it, or the page keeps showing
   the layer just left (its card and its sound) under the new pattern (test drive,
   2026-12-22) */
function vlKnobsInvalidate() {
  const kb = typeof document !== 'undefined' && document.querySelector('#wknobs');
  if (kb) kb.dataset.k = '';
}
/* snapshot() canonical form: A in the main fields, B in the slots, whichever pattern
   the pages are in. Returns the parts it swapped; vlUncanon puts the context back. */
function vlCanon() {
  const sw = [];
  if (CH_A && PB_CTX === 'B') {
    chToA();
    sw.ch = 1;
  }
  PB_PARTS.forEach(p => {
    if (PB_LIVE[p] === 'B' && vlSwap(p)) sw.push(p);
  });
  return sw;
}
function vlUncanon(sw) {
  if (sw.ch) chToB();
  (sw || []).forEach(p => vlSwap(p));
}
/* save-form copy-on-write: on the snapshot object, a B payload still byte-identical to
   A's payload is written as 'ref' (a fresh B costs almost nothing in a save, and a part
   reset to A's reads back as what it is). Runs on the deep clone snapshot() took. */
function pbPayFromSnap(o, p) {
  const P = o.players[p] || {},
    pay = { pl: {}, kn: null, lpf: null, follow: null, dealt: null, pgrit: null, pspace: null, lfo: null, cur: null, g: {} };
  VL_PLF.forEach(f => (pay.pl[f] = P[f]));
  pay.kn = o.kn && o.kn[p] ? o.kn[p] : null;
  pay.lpf = o.lpf && o.lpf[p] != null ? o.lpf[p] : null;
  pay.follow = o.follow && o.follow[p] != null ? o.follow[p] : null;
  pay.dealt = o.dealt && o.dealt[p] ? o.dealt[p] : null;
  pay.pgrit = o.pgrit && o.pgrit[p] != null ? o.pgrit[p] : null;
  pay.pspace = o.pspace && o.pspace[p] != null ? o.pspace[p] : null;
  pay.lfo = o.lfo && o.lfo[p] ? o.lfo[p] : null;
  /* the snapshot object carries no walk (walk is not a SONG_KEY), so A's current card is
     read from the live state — pbRefCanon runs inside snapshot()'s canonical window,
     where A is live, so S.walk.cur[p] IS A's card at this moment */
  pay.cur = S.walk && S.walk.cur ? S.walk.cur[p] || null : null;
  (VL_G[p] || []).forEach(k => (pay.g[k] = o[k]));
  return pay;
}
function pbRefCanon(o) {
  if (!o.patB || !o.players) return;
  PB_PARTS.forEach(p => {
    const P = o.players[p];
    if (!P || !P.vLayer || typeof P.vLayer !== 'object') return;
    if (JSON.stringify(P.vLayer) === JSON.stringify(pbPayFromSnap(o, p))) P.vLayer = 'ref';
  });
}
/* a song exists (it has sections) — where B plays. Not "a pack is picked": on the DEFAULT pack S.pack is empty, and the whole PATTERN B row was
   hidden there (Wim's phone, 2026-12-24: "how can you access and edit pattern b in song mode?") */
const vlSongCtx = () => typeof songOrder === 'function' && songOrder().length > 0;

/* ---------- playback: the per-step exchange inside schedStep ----------
   schedStepPlan calls vlStepBegin right after barStart has settled the step's bar,
   before playLanes and the part loop post notes — so a section's first step already
   sounds the new block's pattern, and every note path (live, REVIEW, the arranger,
   exports) agrees by construction. schedStep's finally calls vlStepEnd, which puts
   the editing context's patterns back. A-only songs never enter here (no patB). */
let VL_SW = null;
function vlStepBegin() {
  VL_SW = null;
  if (!pbOn() || S.mode !== 'track' || !S.plan || !S.plan.length) return;
  const b = S.curBar || S.plan[S.pbar] || S.plan[0];
  if (!b) return;
  loopStepBegin(b);
  if (VOX_O && barPat(b) !== VOX_SLOT) {
    voxX();
    VOX_SW = true;
  }
  for (const p of PB_PARTS) {
    if (!pbPayload(p)) continue; /* a 'ref' part: B's part is A's — nothing to exchange */
    const wantB = p === 'lead' ? !!b.vLead : p === 'hstr' ? !!b.vAns : !!b.vPat;
    if (wantB !== (PB_LIVE[p] === 'B')) {
      if (vlSwap(p)) (VL_SW = VL_SW || []).push(p);
    }
  }
}
function vlStepEnd() {
  chStepEnd();
  if (VOX_SW) {
    VOX_SW = false;
    voxX();
  }
  loopStepEnd();
  if (VL_SW) {
    for (const p of VL_SW) vlSwap(p);
    VL_SW = null;
  }
}
/* the strings' ghost of the hook in verse bars steps aside when the bar carries a B
   hook — unless the song says the ghost stays (S.vGhost === 'on': both behaviours
   shipped, the Stage 1 ear pair decides the default). Everywhere else the ghost
   plays exactly as before. */
const vlGhostPlays = b => !!b && (!b.vLead || S.vGhost === 'on');
/* plan stamping (blockPlan, verse blocks only): the bar carries pattern B when the
   pattern exists. vPat drives the whole pattern's exchange; vLead / vAns stay as the
   pair's own flags for the readers that speak about the pair (tiles, the ghost gate).
   A-only songs get no flags and plan byte-identical. */
/* 2026-12-25 (Wim: "make pattern b a full pattern like pattern a"): EVERY tile can play A or B (tile setting `pat`); untouched, the verses play B
   and the rest A, as before. In a verse B brings its hook and answer along; on any other tile they play where that tile plays a hook or strings */
const pbVerse = id => id === 'grvA' || id === 'grvB',
  pbTileOf = (id, X) => (pbOn() && ((X && X.pat) || (pbVerse(id) ? 'B' : 'A')) === 'B' ? 'B' : 'A');
function vlStamp(P, secId) {
  if (!pbOn() || pbTileOf(secId, blkSet(secId)) !== 'B') return;
  const verse = pbVerse(secId),
    lb = !!pbPayload('lead'),
    ab = !!pbPayload('hstr');
  P.forEach(b => {
    b.vPat = true;
    if (b.brg) return; /* a BRIDGE rests the hook and the strings, B's too */
    if (lb && (verse || b.hook)) b.vLead = true;
    if (ab && (verse || b.strings)) b.vAns = true;
  });
}

/* ---------- birth bookkeeping ----------
   Both births (DERIVE and DEAL NEW) run through here: the pattern object is created,
   every accompaniment slot starts as 'ref', and A's signature is taken — the signature
   is what the re-derive offer later compares against (it lives on the pattern, and the
   offer lives on the song board's pattern panel; there is no banner anywhere). */
function pbBirth(born) {
  PB_HAND_B = null; /* a new B deals its own hand */
  if (!S.patB) {
    S.patB = { born, aSig: '' };
    PB_PARTS.forEach(p => {
      if (S.players[p].vLayer === undefined) S.players[p].vLayer = 'ref';
    });
  }
  S.patB.born = born;
  S.patB.aSig = vlASig('lead');
}
/* a light signature of A's hook figure, built ONLY from what a save carries (the
   layer's own spec, pattern and deal seed — never session state, so a fresh-session
   load can match it; the Stage 1 banner bug was a signature that couldn't) */
function vlASig(p) {
  const pay = pbPayA(p);
  if (!pay) return '';
  return JSON.stringify([pay.pl.spec, (pay.pl.pat || []).length, pay.pl.rs || 0]);
}
/* A changed materially since B was born: the pattern panel offers a re-derive.
   An offer, never an action — nothing about B changes without the press. */
const pbAChanged = () => pbOn() && !!S.patB.aSig && S.patB.aSig !== vlASig('lead');

/* ---------- the pair deal (DEAL NEW — the alternative birth) ----------
   B hook + B answer dealt TOGETHER, one pair score, through the RECORD FIT judge
   (47g/47e): candidates are minted from the same hook pool the dealer uses, put on
   the part inside a silent capture of the standing band, and scored as a pair. Two
   ceilings are HARD: the register ceiling — B's sounded peak sits below A's — and
   the similarity ceiling — a figure ≥0.85 similar to A's is a copy, and copies are
   not dealt. Verse weight (no busier than A) is the filter the pool is preferred by.
   B's sound slot starts as a copy of A's sound; from the deal on, independent. */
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
   made-from-the-hook card (the same derivation, run while the candidate stands on the
   lead); otherwise the dealer's best-fitting answer card from the pool. Runs INSIDE a
   capture setup or a B exchange — it only writes the hstr player. */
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
/* deal the B pair. opts.mode: 'variation' prefers the corpus's variation band, 'new'
   prefers a new figure (the TODAY distance pair deals one of each). Returns a report
   object; on failure (no candidate under both ceilings) nothing is installed and
   report.ok is false. */
/* a birth judges candidates against the GROOVE — the standing band playing its loop —
   never against the song's block position: in track mode schedStep follows the plan,
   and a capture that starts in an intro or break hears a silent hook and refuses every
   birth. The old deal only ever ran from walk pages, so it never faced this; the panel
   runs births from the song board, so the births normalise the context themselves and
   hand the caller's mode and plan back untouched. */
function pbBirthContext(fn) {
  const wasB = PB_CTX === 'B';
  if (wasB) pbEnter('A');
  const keepMode = S.mode,
    keepPlan = S.plan,
    /* v2.099 (Wim's phone: "derive from a or deal new b … didn't work"): the sample loop REPLACES THE HOOK, so with it on the band was judged without its hook
       and every birth was refused ("the A hook is silent in the capture"). The loop, a muted hook and a SOLO step aside while the birth listens */
    L = S.players.lead,
    keepOn = S.smp.on,
    keepMute = L && L.mute,
    keepSolo = S.walkSolo;
  S.mode = 'walk';
  S.plan = null;
  S.smp.on = false;
  if (L) L.mute = false;
  S.walkSolo = null;
  try {
    return fn();
  } finally {
    S.smp.on = keepOn;
    S.walkSolo = keepSolo;
    if (S.players.lead) S.players.lead.mute = keepMute;
    S.mode = keepMode;
    /* the pre-birth plan was built without the pattern that was just born — drop it;
       the sequencer re-plans the current block on its next step (50-sequencer.js) */
    S.plan = keepMode === 'track' ? null : keepPlan;
    if (wasB) pbEnter('B');
  }
}
function vlDealPair(opts) {
  opts = opts || {};
  /* a hook picked a moment ago may still be waiting for its bar line (it only queues
     while the music plays) — land it first, or the deal judges a hook the player never
     picked and answers "no A hook yet" over a hook that is sitting right there
     (test drive, 2026-12-22) */
  if (typeof landQueuedCard === 'function') landQueuedCard();
  const rep = { ok: false };
  if (!S.players.lead.spec || !(S.players.lead.pat || []).length) {
    rep.why = 'no A hook yet';
    return rep;
  }
  /* the A reference: the band as it stands, captured once (the judge's own machinery).
     The deal judges on A's chair: if the pages are in B context, A goes live for the
     judging and the context is restored after. */
  return pbBirthContext(() => vlDealPairInA(opts, rep));
}
function vlDealPairInA(opts, rep) {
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
  /* the whole non-clash pool is judged in dealer order (the ceilings are constraints,
     not preferences, so a lower-ranked low card can be the right B); a live tap stops
     early once a light passer is in and eight are judged, or at sixteen — the judge's
     own budget pattern (47i). A seeded deal (tests, TODAY, the lab) always judges the
     same pool. */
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
    /* judge the candidate as dealt; if it sounds at or above A's peak, judge it once
       more an octave down (the app's own register knob) — a low A hook still gets a B
       under it */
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
  /* verse weight is a filter, not a garnish: a sparser-or-equal B wins whenever one
     passes the ceilings; a busier B is dealt only when nothing lighter passes */
  const rank = x => (x.modeFit ? 4 : 0) + x.pair;
  const light = judged.filter(x => x.light).sort((a, b) => rank(b) - rank(a));
  const best = light[0] || judged.sort((a, b) => rank(b) - rank(a))[0] || null;
  if (!best) {
    rep.why = 'no hook in the pool sits under the hook and differs from it';
    rep.peakA = peakA;
    return rep;
  }
  /* install: seed both B layers from A (the whole layer — sound included), then put
     the winning cards on inside the B exchange. The sound slot is seeded from A on
     the FIRST deal only; a re-deal keeps B's own sound (independent after). */
  const aSndLead = pbPayA('lead').g.hookTone,
    aSndHstr = pbPayA('hstr').g.strSnd,
    fresh = { lead: !pbPayload('lead'), hstr: !pbPayload('hstr') };
  pbBirth('dealt');
  pbWithPattern('lead', 'B', () => {
    rfitPutHook(best.c);
    if (best.octDown) setKn('lead', 'oct', aOct - 1); /* the register the judge approved */
    if (fresh.lead) S.hookTone = aSndLead; /* seeded from A; independent from here */
    S.dealt = S.dealt || {};
    S.dealt.lead = null;
  });
  pbWithPattern('lead', 'B', () =>
    pbWithPattern('hstr', 'B', () => {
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
  pbBirth('dealt'); /* the signature is taken AFTER the install: A is untouched, B is born */
  /* the dealer may put an arp on top of the new B hook (the fences live in
     50q-arptop.js: arp worlds only, and only where the B hook has air). TODAY's
     pre-Stage-3 setups pass arpTop:false so their shipped fragments never change. */
  if (opts.arpTop !== false) {
    try {
      pbWithPattern('lead', 'B', () => pbWithPattern('hstr', 'B', () => arpTopAutoDeal()));
    } catch (e) {
      quiet(e);
    }
  }
  S.plan = null;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
  return { ok: true, peakA, peakB: best.peakB, sim: best.sim, densA, densB: best.densB, pair: best.pair, title: best.c.title };
}
/* v2.099 the two buttons never come back empty-handed: when no variation of this hook passes, a dealt pair; when that fails too (or there is no hook at all), B is
   simply A, ready to be changed. born: which button. Gives {ok, via: 'derived' | 'dealt' | 'copy'} */
function pbBirthAny(born) {
  const first = born === 'dealt' ? () => vlDealPair({}) : () => vlDerivePair({}),
    second = born === 'dealt' ? () => vlDerivePair({}) : () => vlDealPair({});
  let rep = born === 'copy' ? { ok: false } : first();
  if (rep.ok) return { ...rep, via: born };
  const why = rep.why;
  if (born !== 'copy') rep = second();
  if (rep.ok) return { ...rep, via: born === 'dealt' ? 'derived' : 'dealt' };
  pbBirth(born);
  PB_PARTS.forEach(p => pbMaterialise(p));
  vlSetBState('lead', 'mine');
  vlSetBState('hstr', 'mine');
  S.plan = null;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
  return { ok: true, via: 'copy', why };
}
const pbBornSay = v =>
  (v === 'copy' ? 'Pattern B is a copy of A.' : v === 'dealt' ? 'Pattern B has a new hook and answer.' : 'Pattern B has its own hook, made from yours.') +
  ' It plays in the verses; every tile can choose A or B.';
/* re-deal B (the pair deal always deals both: they are one conversation) */
function vlRedealPair() {
  const rep = vlDealPair({});
  if (rep.ok) pbSay('A new verse pair: the hook sits under the main hook and answers it. Hear it in the verses.');
  else pbSay('No verse hook in the pool fits under this hook — ' + (rep.why || 'try again') + '.');
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
  return rep;
}

/* ---------- DERIVATION — the default birth ----------
   B is born from A: the hook's figure is TRANSFORMED — same rhythm skeleton, same
   contour family, a new figure — and the answer is re-derived from the new hook.
   Candidates are generated from A's own written events (in written-pitch space, the
   home-chord reading hookPitchRaw gives), re-encoded as hookEv events (the grown
   cards' own format), and judged exactly like the pair deal: a silent capture of the
   standing band per candidate, the RECORD FIT judge scoring the pair, and the same
   two HARD fences — sounded peak strictly below A's, and the DIFFERENCE FLOOR: a
   derivation ≥0.85 similar to A is a copy, and a copy is not a B. If no candidate
   passes, the derivation fails honestly and says why; no fence is ever relaxed to
   force a birth. Accompaniment is not transformed at birth — it starts as A's,
   by the corpus's posture and by the design. */
function vlDeriveSrc() {
  const P = S.players.lead;
  if (!P || !P.pat || !P.spec || !S.slots) return null;
  const kind = (typeof hookKind === 'function' && hookKind()) || P.spec.kind || '';
  if (kind === 'arp') return { arp: true };
  const home = ancCi(),
    evs = [];
  let bad = false;
  P.pat.forEach((e, s) => {
    if (!e || !(e.len > 0)) return;
    if (e.arp != null || e.ac != null || e.mo != null) {
      bad = true;
      return;
    }
    let m;
    try {
      m = hookPitchRaw(e, home, s);
    } catch (err) {
      bad = true;
      return;
    }
    if (!isFinite(m)) {
      bad = true;
      return;
    }
    evs.push({ s, m, len: e.len || 1, acc: e.acc ? 1 : 0, anch: e.anch ? 1 : 0, ride: e.ride ? 1 : 0, slide: e.slide ? 1 : 0 });
  });
  if (bad || evs.length < 4) return null;
  return { evs };
}
/* the transform family: each keeps the rhythm skeleton (onsets and lengths) and moves
   the pitches as one gesture — a reflection, a drop, a per-bar neighbour shift, a
   thinning, a call-and-answer ending. Contour family is the construction, not a hope. */
function vlDeriveTransforms(evs, seedBase) {
  const med = xs => {
    const a = xs.map(e => e.m).sort((x, y) => x - y);
    return a[a.length >> 1];
  };
  const axis = med(evs),
    cp = f => evs.map(e => ({ ...e, m: f(e) })),
    T = [
      { name: 'reflect', evs: cp(e => 2 * axis - e.m) },
      { name: 'drop2', evs: cp(e => scStep(e.m, -2)) },
      { name: 'drop3', evs: cp(e => scStep(e.m, -3)) }
    ];
  for (const sd of [seedBase + 11, seedBase + 47]) {
    const r = rng(sd),
      sh = [0, 1, 2, 3].map(() => (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 2)));
    T.push({ name: 'neighbour', evs: cp(e => scStep(e.m, sh[(e.s >> 4) % 4])) });
  }
  {
    const r = rng(seedBase + 23),
      seen = new Set(),
      out = [];
    evs.forEach(e => {
      const b = e.s >> 4,
        first = !seen.has(b);
      seen.add(b);
      if (!first && r() < 0.35) return;
      out.push({ ...e, m: scStep(e.m, -2) });
    });
    if (out.length >= 4) T.push({ name: 'thin', evs: out });
  }
  {
    const first = evs.filter(e => e.s < 32),
      rest = evs.filter(e => e.s >= 32);
    if (first.length && rest.length) {
      const ax2 = med(first),
        ans = first.map(e => ({ ...e, s: e.s + 32, m: 2 * ax2 - e.m }));
      T.push({
        name: 'answerback',
        evs: evs.filter(e => e.s < 32).map(e => ({ ...e, m: scStep(e.m, -2) })).concat(ans)
      });
    }
  }
  return T;
}
/* an arp hook's figure is its mask: the derivations are the mask's own gestures
   (rotations and the inverse), judged by the same fences as any other derivation */
function vlDeriveArpSpecs() {
  const sp = S.players.lead.spec || {},
    mask = sp.mask || '';
  if (!mask) return [];
  const rot = k => mask.slice(k) + mask.slice(0, k),
    inv = mask
      .split('')
      .map(ch => (ch === '.' ? 'x' : '.'))
      .join('');
  return [4, 8, 12]
    .map(k => ({ ...sp, mask: rot(k) }))
    .concat([{ ...sp, mask: inv }])
    .filter(f => f.mask !== mask);
}
/* re-encode one transformed note as a hookEv event: search (chord tone, scale-step
   offset) for the pair whose written pitch is exactly the target, chord tones first.
   Null when the pitch cannot be spelled in the home chord's terms — the note drops. */
function vlEncodeEv(e) {
  const home = S.slots && ancCi();
  if (home == null) return null;
  for (const sd of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, -6, 6]) {
    for (let c = -6; c <= 20; c++) {
      let m;
      try {
        m = hookPitchRaw({ c, sd: sd || undefined }, home, e.s);
      } catch (err) {
        continue;
      }
      if (m === e.m) {
        const fl = (e.acc ? 'a' : '') + (e.anch ? 'k' : '') + (e.ride ? 'v' : '') + (e.slide ? 's' : ''),
          ev = [e.s, c, e.len, fl];
        if (sd) ev[4] = sd;
        return ev;
      }
    }
  }
  return null;
}
function vlDerivePair(opts) {
  opts = opts || {};
  if (typeof landQueuedCard === 'function') landQueuedCard();
  const rep = { ok: false };
  if (!S.players.lead.spec || !(S.players.lead.pat || []).length) {
    rep.why = 'no A hook yet';
    return rep;
  }
  return pbBirthContext(() => vlDerivePairInA(opts, rep));
}
function vlDerivePairInA(opts, rep) {
  const seed = ((S.players.lead.rs || 1) >>> 0) + 41;
  const rowsA = rfitCapture(null, seed);
  const aLead = vlRowsOf(rowsA, 'lead');
  if (!aLead.length) {
    rep.why = 'the A hook is silent in the capture';
    return rep;
  }
  const peakA = vlRowsPeak(aLead),
    densA = aLead.length / 8,
    aTitle = (S.walk && S.walk.cur && S.walk.cur.lead && S.walk.cur.lead.title) || 'THE HOOK',
    rsBase = (S.players.lead.rs || 1) >>> 0;
  const src = vlDeriveSrc();
  let cands = [];
  if (src && src.arp) {
    cands = vlDeriveArpSpecs().map((f, i) => ({
      name: 'arpmask' + i,
      card: { p: 'lead', f, rs: rsBase + 977 + i * 131, dens: S.players.lead.dens, snd: S.hookTone, title: aTitle }
    }));
  } else if (src) {
    cands = vlDeriveTransforms(src.evs, rsBase)
      .map((t, i) => {
        const evs = t.evs.map(vlEncodeEv).filter(Boolean);
        if (evs.length < Math.max(4, t.evs.length * 0.6)) return null;
        return {
          name: t.name,
          card: {
            p: 'lead',
            f: { hookEv: evs, kind: S.players.lead.spec.kind, dFrom: aTitle },
            rs: rsBase + 977 + i * 131,
            dens: S.players.lead.dens,
            snd: S.hookTone,
            title: 'DERIVED FROM ' + aTitle
          }
        };
      })
      .filter(Boolean);
  }
  if (!cands.length) {
    rep.why = 'this hook gives the derivation nothing to hold on to';
    return rep;
  }
  const judged = [];
  /* the rub census of a candidate pair, on the capture's own rows: a lead or answer
     note STARTING a semitone over a chord tone of the bar's chord (hookCi/hookChordPcs —
     the hook machinery's own chord map). Not a hard fence — the RECORD FIT score leads,
     as it does for a dealt pair — but among near-equal candidates the cleaner pair wins:
     a transform that lands its notes on rubs should not beat one that doesn't on a
     coin-flip of fit. (A dealt pair is judged by the same score with no census at all;
     this is the derivation being held to the fence its design names.) */
  const rubCount = rows => {
    let n = 0;
    for (const r of rows) {
      if (r[0] !== 'lead' && r[0] !== 'hstr') continue;
      const { chord } = hookChordPcs(hookCi(Math.floor(r[1] / 16)));
      const pc = ((r[3] % 12) + 12) % 12;
      if (chord.has(pc)) continue;
      for (const t of chord)
        if (((pc - t) % 12 + 12) % 12 === 1) {
          n++;
          break;
        }
    }
    return n;
  };
  for (const cand of cands) {
    let ans = null;
    const rows = rfitCapture(() => {
      rfitPutHook(cand.card);
      ans = vlPutAnswerFor();
    }, (cand.card.rs >>> 0) + 7);
    if (!rows.length) continue;
    const bLead = vlRowsOf(rows, 'lead');
    if (!bLead.length) continue;
    const peakB = vlRowsPeak(bLead),
      sim = vlFigSim(aLead, bLead),
      densB = bLead.length / 8;
    if (!(peakB < peakA)) continue; /* the register ceiling is hard */
    if (sim >= 0.85) continue; /* the difference floor is hard: a copy is not a B */
    const sc = rfitScore(rows);
    const pair = (sc.lead == null ? -1 : sc.lead) + (sc.hstr == null ? -1 : sc.hstr);
    judged.push({ ...cand, ans, peakB, sim, densB, pair, rubs: rubCount(rows), light: densB <= densA });
  }
  const rank = x => (x.light ? 4 : 0) + x.pair;
  const best = judged.sort((a, b) => rank(b) - rank(a) || a.rubs - b.rubs)[0] || null;
  if (!best) {
    rep.why = 'no derivation of this hook sits under it and differs from it';
    rep.peakA = peakA;
    return rep;
  }
  /* install: the same shape as the pair deal's — B seeded from A's layers, the winning
     figure put on inside the B exchange, the answer made from the new hook. The derived
     pattern is a fixed artefact (its events are the judgement), so the layer is kept:
     a regen would re-shape what was judged. */
  const aSndLead = pbPayA('lead').g.hookTone,
    aSndHstr = pbPayA('hstr').g.strSnd,
    fresh = { lead: !pbPayload('lead'), hstr: !pbPayload('hstr') };
  pbBirth('derived');
  pbWithPattern('lead', 'B', () => {
    rfitPutHook(best.card);
    S.players.lead.kept = true;
    if (fresh.lead) S.hookTone = aSndLead;
    S.dealt = S.dealt || {};
    S.dealt.lead = null;
  });
  pbWithPattern('lead', 'B', () =>
    pbWithPattern('hstr', 'B', () => {
      if (best.ans && best.ans.fromHook) vlPutAnswerFor();
      else if (best.ans) rfitPutPart('hstr', best.ans);
      if (fresh.hstr) S.strSnd = aSndHstr;
      S.dealt = S.dealt || {};
      S.dealt.hstr = null;
    })
  );
  vlSetBState('lead', 'derived');
  vlSetBState('hstr', 'derived');
  pbBirth('derived');
  if (opts.arpTop !== false) {
    try {
      pbWithPattern('lead', 'B', () => pbWithPattern('hstr', 'B', () => arpTopAutoDeal()));
    } catch (e) {
      quiet(e);
    }
  }
  S.plan = null;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
  return { ok: true, peakA, peakB: best.peakB, sim: best.sim, densA, densB: best.densB, pair: best.pair, rubs: best.rubs, via: best.name };
}
/* derive again (the pattern panel's answer to A having changed): a fresh derivation
   against the A that stands now. The press is the user's; nothing calls this alone. */
function pbRederive() {
  const rep = vlDerivePair({});
  if (rep.ok) pbSay('Pattern B is derived from the hook as it stands now — hear it in the verses.');
  else pbSay('This hook has no good variation to derive. Try DEAL NEW instead.');
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
  return rep;
}

/* ---------- hearing B: PLAY on B's pages plays the verse bars, then the hook's
   entrance — a fragment, not a loop. songJump's bars option is the app's own
   audition machinery (the tile editor's WAY IN). ---------- */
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
  if (pos < 0) return pbSay('This song has no verse block to hear pattern B in.');
  songJump(pos, { bars: 9 });
}
/* the pair's mixer row (and its step-strip seat) binds to the pattern the context is
   in while stopped, and to the pattern actually sounding while a song plays */
function vlMixTarget(p) {
  if (!pbPayload(p)) return PB_LIVE[p] || 'A';
  if (S.mode === 'track' && S.playing && S.plan && S.plan.length) {
    const b = S.curBar || S.plan[S.pbar] || S.plan[0];
    if (b) return (p === 'lead' ? !!b.vLead : p === 'hstr' ? !!b.vAns : !!b.vPat) ? 'B' : 'A';
  }
  return PB_CTX;
}

/* ---------- the song board's PATTERN panel ----------
   Pattern B's home on the song board (the ARRANGE tab, under the pack bar): its
   state, its births, its door. This is the ONLY place B is born, offered a re-derive,
   or switched off — A's pages carry nothing about B, and B's pages are reached from
   here (or from a verse tile's seat). */
/* what pattern B has to say, where the player can see it: the Sergeant's bubble lives on the walk
   screens, so on the song board his line went to a hidden page and a failed birth looked like a dead button */
function pbSay(t) {
  if (S.mode === 'track' && typeof toast === 'function') toast(t);
  else sgtSay(t);
}
function pbPanelRefresh() {
  try {
    pbPanelDraw();
  } catch (e) {
    quiet(e);
  }
}
/* 2026-12-25: which pattern does the tile you tapped play? The way to B's own pages is the A | B switch at the top of the screen */
function pbPanelDraw() {
  const box = typeof document !== 'undefined' && document.querySelector('#patPanel');
  if (!box) return;
  const show = S.mode === 'track' && (S.songView || 'arr') === 'arr' && vlSongCtx();
  box.hidden = !show;
  if (!show) return;
  box.textContent = '';
  const { pos, k } = tileSel(),
    now = BLOCKS[k] ? pbTileOf(BLOCKS[k].id, blkSetAt(pos)) : 'A',
    a = btn('PATTERN A', () => pbTileSet('A')),
    b = btn(pbOn() ? 'PATTERN B' : '＋ PATTERN B', () => (pbOn() ? pbTileSet('B') : pbNewSheet(() => pbTileSet('B', true))));
  (now === 'B' ? b : a).classList.add('on');
  a.setAttribute('aria-pressed', now === 'A');
  b.setAttribute('aria-pressed', now === 'B');
  box.append(el('span', 'pbstate', 'THIS TILE PLAYS'), a, b);
  if (pbOn()) {
    const m = btn('⋯', () => pbSheet());
    m.classList.add('pbmore');
    m.setAttribute('aria-label', 'Pattern B: hear, change or remove');
    box.append(m);
  }
}
/* the tile you tapped, all its times round */
function pbTileSet(w, born) {
  const { r, k } = tileSel(),
    id = BLOCKS[k].id,
    dflt = pbVerse(id) ? 'B' : 'A';
  if (!born) songPushHist(); /* made for this tile: one UNDO takes both back */
  for (let q = 0; q < r.n; q++) {
    const X = tileEdit(r.at + q);
    if (w === dflt) delete X.pat;
    else X.pat = w;
    if (!Object.keys(X).length) delete S.tileSet[tileKey(r.at + q)];
  }
  blkRedo();
  songTilesBuild();
}
/* there is no B yet: how does it start? then() runs once it is there */
function pbNewSheet(then) {
  const go = born => () => {
    closeSheet();
    const via = pbUndoable(() => pbBirthAny(born)).via;
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    saveSoon();
    if (then) then();
    pbPanelRefresh();
    refresh();
    toast(pbBornSay(via));
  };
  sheet(b =>
    b.append(
      el('h2', '', 'MAKE PATTERN B'),
      el('p', '', 'A second groove for this song: other drums, other bass, another hook. How should it start?'),
      btn('MY HOOK, CHANGED A BIT', go('derived'), 'gold'),
      btn('A NEW HOOK', go('dealt')),
      btn('A COPY OF A', go('copy')),
      btn('CANCEL', closeSheet)
    )
  );
  $('#box').classList.add('pbbox');
}
/* everything that is about B as a whole */
function pbSheet() {
  const run = fn => () => {
    closeSheet();
    fn();
    pbPanelRefresh();
    refresh();
  };
  sheet(b => {
    b.append(
      el('h2', '', 'PATTERN B'),
      el('p', '', pbAChanged() ? 'Your main hook changed since you made this one.' : 'The second groove of this song. Tap B at the top to change it.'),
      btn('✎ EDIT PATTERN B', run(() => patGo('B', 'lead')), 'gold'),
      btn('▶ HEAR IT IN THE SONG', run(() => vlHearB())),
      btn('REMAKE ITS HOOK FROM MINE', run(() => pbUndoable(pbRederive))),
      btn('GIVE IT A NEW HOOK', run(() => pbUndoable(vlRedealPair))),
      btn('MAKE ALL OF B THE SAME AS A', run(pbSameAll)),
      btn('REMOVE PATTERN B', run(() => {
        pbUndoable(pbOff);
        pbSay('Pattern B is gone. Every tile plays pattern A. UNDO brings it back.');
      })),
      btn('CLOSE', closeSheet)
    );
  });
  $('#box').classList.add('pbbox');
}
/* THE A | B SWITCH (top of every screen): the same page of the other pattern, an open editor included, while it plays. From the song: that pattern's page */
function patGo(to, part) {
  if (S.digging || S.smpRec) return toast('One moment: a loop is on its way.');
  if (to === 'B' && !pbOn()) return pbNewSheet(() => patGo('B', part));
  const fromSong = S.mode === 'track';
  if (!fromSong && PB_CTX === to) return;
  let tab = null;
  if (S.smpPicking) {
    /* choosing a cut: the one you hear is the one that stays */
    S.smpPicking = false;
    S.smpSolo = !!S.smpSoloWas;
  }
  if (fromSong) songLeave();
  else {
    try {
      landQueuedCard();
      pickCommit();
    } catch (e) {
      quiet(e);
    }
    if (S.mineMode) {
      tab = S.mineTab || 'write';
      mineClosed();
      S.mineMode = null;
      closeSheet();
    }
  }
  const tweak = !fromSong && S.wTweak;
  let i = part ? WALK.indexOf(part) : S.walk.step || 0;
  if (to === 'B' && !pbPage(WALK[i])) i = WALK.indexOf('drums'); /* STYLE is the whole song's */
  pbEnter(to);
  S.mode = 'walk';
  if (fromSong || part || i !== S.walk.step) goStep(i);
  else if (tab) tab === 'write' ? mineOpen(WALK[i]) : mineSheet(WALK[i], tab);
  else {
    S.wTweak = tweak;
    refreshWalk();
  }
  refresh();
  sizeLater();
}
/* ---------- a part of B that you changed: one small button beside Sgt. Groove puts A's back ---------- */
function pbDrawBar() {
  const box = typeof document !== 'undefined' && document.querySelector('#wvl');
  if (!box) return;
  const p = typeof WALK !== 'undefined' && S.walk ? WALK[S.walk.step] : null,
    vox = p === 'vox' && voxDiffer(),
    show = PB_CTX === 'B' && S.mode === 'walk' && !S.mineMode && (vox || (PB_PARTS.includes(p) && pbPayload(p) && vlBDiverged(p)));
  box.hidden = !show;
  $('#walk').classList.toggle('patb', PB_CTX === 'B');
  if (!show) return;
  box.textContent = '';
  box.append(
    btn('SAME AS A', () => {
      if (vox) return voxSame();
      pbSame(p);
    })
  );
}
/* SAME AS A for one layer, with pattern B open (Wim 2026-12-25: "is there an easy way to reset groove b to be like groove a? Or per layer?"): B's own copy becomes A's again,
   card, sound, knobs, mix and written notes. It stays B's copy, so what you change next is B's too (dropping it to 'ref' here left A live, and the next change went into A) */
function pbSame(p) {
  if (PB_CTX !== 'B' || PB_LIVE[p] !== 'B') return;
  pushHist(p);
  /* an answer made from the hook goes back with it, unless you gave B another answer */
  const L = p === 'lead' && PB_LIVE.hstr === 'B' && JSON.stringify(pbPayA('hstr').pl.spec) === JSON.stringify(pbPayB('hstr').pl.spec) ? ['lead', 'hstr'] : [p];
  S.hist[p][S.hist[p].length - 1]._all = Object.fromEntries(L.map(q => [q, pbDeep(vlGrab(q))])); /* UNDO brings all of it back, not only what a card changes */
  L.forEach(q => vlPut(q, pbDeep(pbPayA(q))));
  if (p === 'keys' && CH_A) chSet(JSON.parse(JSON.stringify(CH_A))); /* the progression belongs to the chords */
  pbSameHeard(p);
  toastAct(WLABEL[p] + ': the same as in pattern A.', 'UNDO', () => {
    if (PB_CTX !== 'B') return;
    undoPart(p);
    pbSameHeard(p);
  });
}
function pbSameHeard(p) {
  vlKnobsInvalidate();
  try {
    applySounds();
    if (ctx) setLPF(p);
  } catch (e) {
    quiet(e);
  }
  refreshWalk();
  saveSoon();
}
/* ... and all of it at once, from the song page */
function pbSameAll() {
  if (!pbOn()) return;
  if (PB_CTX === 'B') pbEnter('A');
  slotGo('A');
  pbUndoable(() => {
    PB_PARTS.forEach(p => (S.players[p].vLayer = pbDeep(vlGrab(p))));
    VL_PAIR.forEach(p => vlSetBState(p, 'mine'));
    delete S.patB.ch;
    voxHome();
    loopClear();
    PB_HAND_B = null;
    PB_HIST = null;
    return { ok: true };
  });
  S.plan = null;
  smpStore();
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
  toastAct('Pattern B is the same as A now.', 'UNDO', () => {
    songUndo();
    pbPanelRefresh();
    refresh();
  });
}
/* has this accompaniment part of B actually diverged from A? (its payload differs
   from A's payload — a materialised-but-untouched copy has not diverged) */
function vlBDiverged(p) {
  if (!pbPayload(p)) return false;
  const s = o => JSON.stringify(o, (k, v) => (k[0] === '_' || k === 'pend' ? undefined : v)); /* _pv and friends are drawing caches, pend is worked out from the band as it stands */
  if (p === 'keys' && CH_A && !chSame(CH_A, chGrab())) return true;
  if (p === 'keys' && !CH_A && S.patB && S.patB.ch) return true;
  return s(pbPayB(p)) !== s(pbPayA(p));
}
/* do the strings go on following the MAIN hook under the verse hook? (EDIT TILE on a verse) */
function vlGhostBtn() {
  const name = () => 'STRINGS FOLLOW MY MAIN HOOK: ' + (S.vGhost === 'on' ? 'ON' : 'OFF'),
    b = btn(name(), () => {
      S.vGhost = S.vGhost === 'on' ? null : 'on';
      b.textContent = name();
      b.classList.toggle('on', S.vGhost === 'on');
      pbSay(S.vGhost === 'on' ? 'The strings keep playing along with your main hook, under the verse hook.' : 'The strings leave the verses to the verse hook.');
      saveSoon();
    });
  b.classList.toggle('on', S.vGhost === 'on');
  return b;
}
/* the verse tile's seat for the pair (33-blockset PARTS tab): a verse tile plays
   pattern B — the seat says so plainly and opens B's own page for the part */
function vlTileSeat(box, p) {
  const b = btn('✎ EDIT ITS ' + (p === 'lead' ? 'HOOK' : 'ANSWER'), () => patGo('B', p));
  b.classList.add('vlseat');
  box.append(b);
}

/* ---------- TODAY: the song-fragment items (kind 'vlsong' / 'vlghost') ----------
   tnSetup deals the item's groove, deals the B pair on it (per side), and pins a
   two-block order — VERSE then HOOK — so what plays is a 16-bar song fragment, not
   a loop. The 'derivebirth' variant (A/B PATTERNS, 2026-12-22) deals the same
   fragment with B born the two ways: derived from A on one side, dealt new on the
   other. */
let VLFRAG_T = null;
/* the writing task's context: pattern B open, ghosts on, the A hook among them.
   Session state, so a cached TODAY restore re-applies it after the groove lands
   (tnSetup's cached path). */
function vlTnContext() {
  if (pbOn()) pbEnter('B');
  S.ghOn = true;
  S.ghParts = { bass: 1, leadA: 1 };
}
function vlTnSetup(x) {
  /* every fragment starts pattern-clean: a B the screen's groove carried (or an
     earlier item dealt) never leaks into this item's judging material — the pair
     variants below deal their own. The incumbent groove is safe in the sheet's take. */
  pbClear();
  const side = x.sides[typeof TN !== 'undefined' && TN && TN.side ? TN.side : 0];
  if (x.kind === 'vlghost') {
    /* the context for the writing task: a B pair dealt, pattern B open, the A hook ghosted */
    vlDealPair({ arpTop: false });
    vlTnContext();
  } else if (x.variant === 'derivebirth') {
    /* A/B PATTERNS: the two births of B on the same fragment — DERIVED from A on one
       side, DEALT NEW on the other. Arp-top suppressed both sides: the birth is the
       question, not the topping. */
    if (side) vlDerivePair({ arpTop: false });
    else vlDealPair({ arpTop: false });
  } else if (x.variant === 'ghost') {
    vlDealPair({ arpTop: false });
    S.vGhost = side ? 'on' : null;
  } else if (x.variant === 'distance') {
    vlDealPair({ mode: side ? 'new' : 'variation', arpTop: false });
  } else if (x.variant === 'talkspace') {
    /* STAGE 2: the talk lane's spacing, dealt on the verse pair. The B hook is
       pair-dealt as usual; the B answer is then re-made as the talk lane's own
       answer card (made from the B hook, strCardSide's synthetic-spec pattern)
       with this side's spacing, inside the both-pair exchange so the derivation
       reads the B hook. The A pair keeps its own deal: the spacing lives on the
       B spec, and the per-step swap feeds it to the talk readers in verse bars
       only. */
    vlDealPair({ arpTop: false });
    const sp = x.spaces[typeof TN !== 'undefined' && TN && TN.side ? 1 : 0];
    pbWithPattern('lead', 'B', () =>
      pbWithPattern('hstr', 'B', () => {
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
    /* STAGE 2: the verse vocal. The pair is dealt; on the RESTS side the B answer's
       layer is muted, so Odette rests for the whole verse and answers only when
       the hook (A) arrives. On the GAPS side she plays her floor behaviour under
       the take. The take itself is the player's own pad (tnSetup un-silences the
       pads for this variant). */
    vlDealPair({ arpTop: false });
    if (!side)
      pbWithPattern('hstr', 'B', () => {
        S.players.hstr.mute = true;
      });
  } else if (x.variant === 'arptop') {
    /* STAGE 3: ARP ON TOP judged per layer on the same fragments. The item names
       its layer (x.layer 'A' | 'B') and its six values (x.topV); the sides differ
       ONLY in the switch. The B items pair-deal first (arpTop suppressed in the
       deal itself, then set by hand); the A items need no pair — the verse plays
       A when no B exists, and the A arp sounds through verse and hook alike,
       which is the point of judging it on a fragment. */
    if (x.layer === 'B') vlDealPair({ arpTop: false });
    const put = () => {
      const P = S.players.lead;
      P.spec = { ...(P.spec || {}), arpTop: { on: side ? 1 : 0, v: (x.topV || [2, 1, 1, 0, 0, 2]).slice() } };
    };
    if (x.layer === 'B') pbWithPattern('lead', 'B', put);
    else put();
  } else if (x.variant === 'arpdeal') {
    /* STAGE 3: the dealer item — the ON side is whatever the dealer itself did with
       this groove (arpTopAutoDeal, the walk-in's own fence); the OFF side takes it
       back off. Judged as a world fit: is this a groove the arp belongs on? */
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
   (rollNotes — the same list the picture already trusts for the bass), each part in
   its own app colour at one shared alpha, full height. The set is per writer: the
   OTHER PATTERN's row appears in a pair part's writer (A HOOK while pattern B is
   open, B HOOK while pattern A is) — judged against the version that will share
   the song. Drums and percussion never ghost: their picture is lanes, and a hit
   is not a pitch. */
const VL_GHOST_PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr'];
const vlGhostName = q => ({ bass: 'BASS', keys: 'KEYS', chank: 'GUITAR', lead: 'HOOK', hstr: 'ANSWER' })[q] || q.toUpperCase();
function vlGhostRows(p) {
  /* the rows the GHOSTS sheet offers on part p's writer: [key, label, partToRead, patternToRead] */
  const rows = [];
  VL_GHOST_PARTS.filter(q => q !== p).forEach(q => rows.push([q, vlGhostName(q), q, null]));
  if (VL_PAIR.includes(p) && pbOn()) {
    if (PB_CTX === 'B') rows.push([p + 'A', 'A ' + vlGhostName(p), p, 'A']);
    else rows.push([p + 'B', 'B ' + vlGhostName(p), p, 'B']);
  }
  return rows;
}
function vlGhostWant(p) {
  /* the effective per-part toggles for p's writer (S.ghParts once a hand has set
     them; before that, the defaults: BASS · HOOK — with pattern B open, BASS · A HOOK) */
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
      const ns = foc && foc !== PB_CTX ? pbWithPattern(q, foc, () => rollNotes(q)) : rollNotes(q);
      if (ns && ns.length) out.push({ q, col: COL[q] || '#f3e6d0', ns });
    } catch (e) {
      quiet(e);
    }
  });
  return out;
}
/* STAGE 2 (of the old plan) — the derivation follows the pair. A made-from-the-hook
   answer is derived from the hook of the pattern the ANSWER belongs to: strFromHook
   reads the live lead, so a plain regen('hstr') with the patterns split (the answer
   on B, the hook page left on A — or a new hook card applied on B's page, whose
   follow-the-hook regen at 46a-cards.js then ran with the B hook live over the A
   answer) derived the live answer from the WRONG hook and stored it in its layer.
   vlDerive runs a derivation with the lead exchanged to the answer's own pattern;
   with no pattern B, or both parts in the same pattern, it is the live hook exactly
   as before. The pair deal's own exchanges now simply agree with it. */
function vlDerive(fn) {
  const target = PB_LIVE['hstr'] || 'A';
  if ((PB_LIVE['lead'] || 'A') === target) return fn();
  return pbWithPattern('lead', target, fn);
}
