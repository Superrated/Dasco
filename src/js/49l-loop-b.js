/* ---------- PATTERN B HAS A LOOP OF ITS OWN (2026-12-25, Wim: "make pattern b a full pattern like pattern a") ----------
   Until you pick another recording in B, A and B share the loop (B only its card, 49i-basics-flips.js). Picking one in B makes it B's own: recording, card, length,
   pitch, volume, key match, ON / OFF and the part it replaces. The loop of the pattern that is NOT on the screen waits in LOOP_O; S.smpSlot says which one is on the screen,
   S.loopOwn that there are two, and S.smpOther carries the waiting one's settings into a save. Playing a bar of the other pattern swaps the two for that one step
   (loopStepBegin / loopStepEnd), so every reader of SMP and of the sample knobs is right without knowing about it. */
let LOOP_O = null /* {smp, dig, full, on, kn, len, st, key, fix} */,
  LOOP_NOW = null /* the pattern whose loop the song plays now */,
  LOOP_SW = false;
const loopOwn = () => !!(S.loopOwn && LOOP_O);
function loopGrab() {
  return { smp: SMP, dig: DIG, full: FULLSRC, on: !!S.smp.on, kn: (S.kn && S.kn.sample) || {}, len: S.smpLen || 32, st: S.smpStart || 0, key: S.smpKey, keep: S.smpKeep, fix: S.smpFix };
}
function loopPut(o) {
  SMP = o.smp;
  DIG = o.dig || null;
  FULLSRC = o.full || null;
  S.smp.on = !!o.on && !!o.smp;
  S.kn = S.kn || {};
  S.kn.sample = o.kn || {};
  S.smpLen = o.len || 32;
  S.smpStart = o.st || 0;
  S.smpKey = o.key;
  S.smpKeep = o.keep;
  S.smpFix = o.fix;
}
const loopMeta = o => JSON.parse(JSON.stringify({ kn: o.kn, len: o.len, st: o.st, on: o.on, key: o.key, keep: o.keep }));
/* the two change places */
function loopX() {
  const now = loopGrab();
  loopPut(LOOP_O);
  LOOP_O = now;
  S.smpSlot = slotNow() === 'B' ? 'A' : 'B';
}
/* run fn with this pattern's loop in place */
function loopWith(pat, fn) {
  if (!loopOwn() || pat === slotNow()) return fn();
  loopX();
  try {
    return fn();
  } finally {
    loopX();
  }
}
/* from here on B's loop is B's own. A keeps what it had */
function loopFork() {
  if (pbCtx() !== 'B' || slotNow() !== 'B' || S.loopOwn || !pbOn()) return;
  const now = loopGrab(),
    o = S.smpOther || { kn: {}, len: now.len, st: now.st },
    kn = JSON.parse(JSON.stringify(now.kn));
  CARD_KEYS.forEach(q => (o.kn[q] == null ? delete kn[q] : (kn[q] = o.kn[q])));
  LOOP_O = { ...now, kn, len: o.len, st: o.st };
  S.loopOwn = true;
  S.smpOther = loopMeta(LOOP_O);
  if (DIG) DIG = { ...DIG }; /* B moves its cut without moving A's */
}
/* back to one recording for both: B takes A's loop and card */
function loopJoin() {
  if (!loopOwn()) return;
  const inB = slotNow() === 'B';
  if (inB) loopX();
  loopClear();
  if (inB) slotGo('B');
  if (ctx) smpApply();
  smpStore();
}
function loopClear() {
  LOOP_O = null;
  LOOP_NOW = null;
  S.loopOwn = null;
  S.smpOther = null;
  S.smpSlot = null;
}
function loopStepBegin(b) {
  if (LOOP_SW || !loopOwn()) return;
  const want = b && b.vPat ? 'B' : 'A';
  if (want !== slotNow()) {
    loopX();
    LOOP_SW = true;
  }
  if (LOOP_NOW !== want) {
    LOOP_NOW = want;
    S._swLab = null;
    S.smpRun = 0;
    if (ctx) smpApply();
  }
}
function loopStepEnd() {
  if (!LOOP_SW) return;
  LOOP_SW = false;
  loopX();
}
/* both loops as records for the phone's storage: {A, B} */
function loopRecs() {
  const one = p =>
    loopWith(p, () => {
      if (!SMP) return null;
      const r = smpPack();
      r.set = smpRecipe();
      r.on = !!S.smp.on;
      r.slot = p;
      r.keep = S.smpKeep;
      return r;
    });
  return { A: one('A'), B: one('B') };
}
/* ... and back: A on the screen, B waiting */
function loopFromRecs(a, b) {
  const one = v => {
    SMP = null;
    DIG = null;
    FULLSRC = null;
    S.kn = S.kn || {};
    S.kn.sample = {};
    S.smp.on = false;
    if (!v) return loopGrab();
    smpUnpack(v);
    if (v.set) smpRecipeApply(v.set);
    S.smp.on = v.on !== false;
    S.smpKeep = v.keep;
    return loopGrab();
  };
  LOOP_O = null;
  S.loopOwn = null;
  const B = one(b);
  one(a);
  LOOP_O = B;
  S.loopOwn = true;
  S.smpSlot = 'A';
  S.smpOther = loopMeta(B);
  LOOP_NOW = null;
  if (ctx) smpApply();
}
const loopAny = () => !!(SMP || (loopOwn() && LOOP_O.smp)),
  /* the records to thank: both loops' */
  loopCredits = () => [...new Set([SMP, loopOwn() ? LOOP_O.smp : null].filter(q => q && q.credit && !q.credit.file).map(q => q.credit))];
