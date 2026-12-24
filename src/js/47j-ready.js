/* ---------- CARDS READY BEFORE YOU ASK (roadmap phase 4, 2026-12-24) ----------
   NEW CARDS on the chords, bass, guitar and hook took 0.1-0.3 s here and 0.5-1.2 s on a slow phone, the first PLAY 0.6 and 1.7 s: nearly all of it is the judge
   (47g / 47i), which plays 8 to 12 candidates silently for 8 bars each before four are shown.
   Now the app thinks ahead while nobody touches it, one candidate at a time:
   - a live deal draws from a stream of its own, started by one number. That number is chosen beforehand, so the next deal's candidates are known;
   - their marks are kept per card. The deal itself runs as ever when you tap and finds the marks ready;
   - the first band (first PLAY) is dealt whole beforehand, and put on when you press PLAY.
   Anything that changes the band changes readySig, and what was prepared is dropped: the deal then thinks at the tap, as before.
   Nothing here decides anything: same dealer, same judge (more candidates judged on a slow phone, since the clock no longer cuts it off).
   Seeded deals (tests, TODAY, the lab: Math.random is not the browser's own) never come here. READY_OFF = as before. */
let READY_OFF = false;
const READY = { jobs: {}, band: null, live: false, marks: null, stop: null, timer: 0, touch: 0, run: null };
const readyOn = () => !READY_OFF && Math.random === NATIVE_RANDOM && S.mode === 'walk' && !NOTE_ONLY && !OFFCTX && !!S.walk;
const readyKey = c => [c.p, c.title, c.snd, c.rs, c.dens].join('|');
const READY_SKIP = ['players', 'voxPlan', 'boothComp', 'smpPadPat', 'mst', 'blkSet', 'tileSet', 'songOrd', 'form', 'fadeOut', 'swingSet', 'pumpSet'];
/* everything a deal looks at, in one string */
function readySig(p, reach) {
  memInit();
  const o = {};
  SONG_KEYS.forEach(k => {
    if (!READY_SKIP.includes(k) && S[k] !== undefined) o[k] = S[k];
  });
  return JSON.stringify([
    p,
    !!reach,
    S.walk.step,
    o,
    PL.map(q => {
      const P = S.players[q] || {};
      return [P.spec, P.rs, P.dens, P.mute, P.mor && 1];
    }),
    WALK.map(q => (S.walk.cur[q] ? S.walk.cur[q].title || S.walk.cur[q] : 0)),
    p === 'keys' || p === 'band' ? keysFamLast : 0,
    S.dealSeen && S.dealSeen[p],
    S.dealSeen && S.dealSeen._m && S.dealSeen._m[p]
  ]);
}
const readyDice = seed => {
  let s = ((seed >>> 0) % 2147483646) + 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
/* the live deal: on the prepared number when nothing changed since */
function dealPass(p) {
  if (!readyOn()) return dealPassRun(p);
  const J = READY.jobs[p],
    ok = J && J.sig === readySig(p, REACH_ALL);
  delete READY.jobs[p];
  READY.live = true;
  READY.marks = ok ? J.marks : null;
  Math.random = readyDice(ok ? J.seed : Math.floor(NATIVE_RANDOM() * 2147483646));
  try {
    return dealPassRun(p);
  } finally {
    Math.random = NATIVE_RANDOM;
    READY.live = false;
    READY.marks = null;
  }
}
const readyMark = c => (READY.marks ? READY.marks[readyKey(c)] : undefined);
/* something of the deal, done in silence: the app is exactly as it was afterwards. on: cards to put on first; step: the page it is dealt on */
function readyQuiet(o, fn) {
  const sv = rfitSaveS(),
    mem = rfitMemSave(),
    seen = S.dealSeen,
    fam = keysFamLast.slice() /* the chord sounds take turns: a memory outside S (46a-cards.js) */,
    no = NOTE_ONLY,
    ra = REACH_ALL,
    warn = console.warn;
  try {
    memInit();
    S.dealSeen = JSON.parse(JSON.stringify(o.seen || S.dealSeen || {}));
    NOTE_ONLY = true;
    REACH_ALL = !!o.reach;
    console.warn = () => {};
    Math.random = readyDice(o.seed);
    (o.on || []).forEach(readyPut);
    if (o.fam) keysFamLast = o.fam.slice();
    if (o.step != null) S.walk.step = o.step;
    return fn();
  } finally {
    Math.random = NATIVE_RANDOM;
    console.warn = warn;
    NOTE_ONLY = no;
    REACH_ALL = ra;
    rfitRestoreS(sv);
    S.dealSeen = seen;
    keysFamLast = fam;
    rfitMemLoad(mem);
    PL.forEach(q => dropCache(q));
  }
}
function readyPut(c) {
  if (c.p === 'lead') return rfitPutHook(c);
  if (c.p !== 'drums' && c.p !== 'perc') return rfitPutPart(c.p, c);
  const P = S.players[c.p];
  P.mor = null;
  P.spec = { ...c.f };
  P.rs = c.rs;
  P.dens = c.dens;
  if (c.snd) S[c.p === 'drums' ? 'kit' : 'percSnd'] = c.snd;
  if (c.p === 'drums' && c.drummer) S.drummer = c.drummer;
  S.walk.cur[c.p] = c;
  regen(c.p);
}
/* the candidates the judge will ask for: the deal is run up to the judge and dropped there */
function readyAsk(p, o) {
  let L = null;
  const out = {};
  READY.stop = X => {
    L = X;
    throw out;
  };
  try {
    readyQuiet(o, () => dealPassRun(p));
  } catch (e) {
    if (e !== out) throw e;
  } finally {
    READY.stop = null;
  }
  return L || [];
}
/* one part, piece by piece: every yield gives the phone back */
function* readyPart(p, o, marks) {
  const L = readyAsk(p, o);
  yield;
  for (const c of L) {
    const s = readyQuiet({ ...o, seed: 1 }, () => (p === 'lead' ? rfitHookScore(c) : rfitPartScore(p, c)));
    marks[readyKey(c)] = s;
    yield;
  }
}
/* the redeal lends the hook judge more room (47d-redeal.js) */
const readyRoom = reach => (reach ? { top: 12 } : { top: RFIT_HOOK.top });
function* readyJob(p, reach, step) {
  const o = { seed: Math.floor(NATIVE_RANDOM() * 2147483646), reach, step },
    J = { sig: null, seed: o.seed, marks: {} },
    sigNow = () => {
      const st = S.walk.step;
      S.walk.step = step;
      try {
        return readySig(p, reach);
      } finally {
        S.walk.step = st;
      }
    };
  J.sig = sigNow();
  const top0 = RFIT_HOOK.top,
    G = readyPart(p, o, J.marks);
  for (;;) {
    if (sigNow() !== J.sig) return;
    let r;
    RFIT_HOOK.top = readyRoom(reach).top;
    try {
      r = G.next();
    } finally {
      RFIT_HOOK.top = top0;
    }
    if (r.done) break;
    /* what is marked already helps, also when you tap before the last one */
    READY.jobs[p] = J;
    yield;
  }
}
/* the band of the first PLAY */
const READY_BAND = ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'];
const readyBandSig = () => readySig('band', false);
function* readyBandJob() {
  const B = { sig: readyBandSig(), hands: {}, seen: null, fam: null },
    on = [];
  for (const p of READY_BAND) {
    const o = { seed: Math.floor(NATIVE_RANDOM() * 2147483646), on, seen: B.seen, fam: B.fam },
      marks = {};
    if (p === 'lead') for (const _ of readyPart(p, o, marks)) yield;
    if (readyBandSig() !== B.sig) return;
    const D = readyQuiet(o, () => {
      READY.live = true;
      READY.marks = marks;
      try {
        const r = dealPassRun(p);
        B.seen = JSON.parse(JSON.stringify(S.dealSeen));
        B.fam = keysFamLast.slice();
        return r;
      } finally {
        READY.live = false;
        READY.marks = null;
      }
    });
    if (!D || !D[0]) return;
    B.hands[p] = D;
    on.push(D[0]);
    yield;
  }
  B.done = true;
  READY.band = B;
}
/* for bandWalkIn (46j-hook.js): the prepared hands, or null */
function readyBand() {
  const B = READY.band;
  READY.band = null;
  if (!readyOn() || !B || !B.done || B.sig !== readyBandSig()) return null;
  S.dealSeen = B.seen;
  keysFamLast = B.fam;
  memSave();
  return B.hands;
}
/* what is worth preparing now */
function readyNext() {
  if (!readyOn() || S.mineMode || document.hidden || (typeof OFFBUSY !== 'undefined' && OFFBUSY) || SHED) return null;
  if (!walkInDone && !S.walk.cur.drums) return READY.band && READY.band.sig === readyBandSig() ? null : readyBandJob();
  const i = S.walk.step,
    fresh = (p, reach, step) => {
      const J = READY.jobs[p];
      if (!J) return true;
      const st = S.walk.step;
      S.walk.step = step;
      try {
        return J.sig !== readySig(p, reach);
      } finally {
        S.walk.step = st;
      }
    },
    p = WALK[i],
    band = RFIT_PITCHED.includes(p) && redealBand(p, i);
  if ((p === 'lead' || band) && S.walk.cards[p] && fresh(p, band, i)) return readyJob(p, band, i);
  /* the hook's first four, before you get there */
  const h = WALK.indexOf('lead');
  if (i !== h && !S.walk.cards.lead && S.walk.cur.drums && S.walk.cur.bass && fresh('lead', false, h)) return readyJob('lead', false, h);
  return null;
}
function readyStep() {
  READY.timer = 0;
  try {
    if (Date.now() - READY.touch < 350) return readySoon();
    if (!readyOn() || document.hidden) return (READY.run = null);
    READY.run = READY.run || readyNext();
    if (READY.run && READY.run.next().done) READY.run = null;
  } catch (e) {
    READY.run = null;
    return quiet(e);
  }
  if (READY.run) READY.timer = setTimeout(() => idleRun(readyStep), S.playing ? 90 : 25);
}
function readySoon() {
  if (READY_OFF || READY.timer) return;
  READY.timer = setTimeout(() => idleRun(readyStep), 450);
}
addEventListener('pointerdown', () => (READY.touch = Date.now()), true);
