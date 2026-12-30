/* RECORD FIT ON THE HOOK DEAL (record-fit lane, stage 4 step 2, 2026-12-19; Wim: the hook first, it is the ceiling).
   The dealer mints 22 hook cards and ranks them by fitScore, which reads each card's preview pattern against the parts
   already picked. Here the best few are PLAYED: each is put on the lead for one silent 8-bar plan with the band chosen
   so far, and the corpus-trained judge (47e-record-fit.js) scores how record-like the hook sits in that band. The score
   moves the card's rank (RFIT_HOOK.w per point above the candidates' mean); the dealer's own rules, quotas and
   insertions stay as they were. RFIT_HOOK_OFF = the deal as before (TODAY items: kind rfhook, side B = side A's groove
   with B's hook).

   The capture (rfitCapture) is option (a) of the lane file: it never stops the band. Inside one synchronous call it
   keeps the whole transport and every player as they were (a shallow copy of S two levels deep, SOUNDING, hsRing, uiQ,
   the pass contexts), plans with NO audio context (ctx null: the PLAN_ONLY path the Node harness proves, so nothing
   touches the audio graph or the worklet), draws from a seeded local stream (the deal's own Math.random does not move),
   and puts everything back before it returns. prePlan() first gives the playing band its heavy-moment headroom.
   Parts the walk has not reached stay silent; strings not chosen yet are silent too (the hook is judged against the
   band you have), and the hook plays every HOOK EVERY bars as it will once you move on (not the hook step's
   every-bar audition). */
let RFIT_HOOK_OFF = false;
const RFIT_HOOK = {
  top: 8 /* candidates planned (22 x 8 bars is too slow on the A56) */,
  /* rank points per judge point above the candidates' mean (tools/lab/rfhook.mjs, 40 deals: the four shown cards'
     mean judge score 0.567 -> 0.635 at 3, 0.650 at 6, 0.664 at 10; variety of hooks kept at 6) */
  w: 6,
  budget: 400 /* ms, live deals only: stop planning more candidates past this (the band has ~0.5 s planned ahead) */
};
let RFIT_HOOK_MS = 0; /* how long the last ranking took (dev / lab) */
const RFIT_SAVE_DEEP = new Set(['players', 'kn', 'walk']);
function rfitSaveS() {
  const top = {},
    lv = {};
  for (const k of Object.keys(S)) {
    const v = S[k];
    top[k] = v;
    if (Array.isArray(v)) lv[k] = v.slice();
    else if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
      const o = {};
      for (const j of Object.keys(v)) {
        const w = v[j];
        if (RFIT_SAVE_DEEP.has(k) && w && typeof w === 'object' && !Array.isArray(w)) {
          /* a player's arrays (pat, patB, ...) keep their identity and get their contents back: a pass that edits a
             pattern in place (the balance) must not leave the edit behind */
          const arr = {};
          for (const q of Object.keys(w)) if (Array.isArray(w[q])) arr[q] = w[q].slice();
          o[j] = { __shallow: { ...w }, __arr: arr };
        } else o[j] = w;
      }
      lv[k] = o;
    }
  }
  return { top, lv };
}
function rfitRestoreS(sv) {
  for (const k of Object.keys(S)) if (!(k in sv.top)) delete S[k];
  for (const k of Object.keys(sv.top)) S[k] = sv.top[k];
  for (const k of Object.keys(sv.lv)) {
    const v = S[k],
      o = sv.lv[k];
    if (Array.isArray(o)) {
      v.length = 0;
      v.push(...o);
      continue;
    }
    for (const j of Object.keys(v)) if (!(j in o)) delete v[j];
    for (const j of Object.keys(o)) {
      const w = o[j];
      if (w && w.__shallow) {
        const live = v[j] && typeof v[j] === 'object' ? v[j] : {};
        for (const q of Object.keys(live)) delete live[q]; /* emptied first: the keys come back in their own order */
        Object.assign(live, w.__shallow);
        for (const q of Object.keys(w.__arr)) {
          const a = live[q];
          a.length = 0;
          a.push(...w.__arr[q]);
        }
        v[j] = live;
      } else v[j] = w;
    }
  }
}
/* the players' memory that lives outside S (voice leading, the last notes held, the pass's last emission): kept as it
   was, so the band plays on from where it was, not from the capture's last bar */
const rfitCopy = v => (v && typeof v === 'object' ? JSON.parse(JSON.stringify(v)) : v);
function rfitMemSave() {
  return {
    v: [gtrLast, keysStabT, leadHitT, STRPLAN_LAST, HARM_NOW, CALL_Q, BASS_NOW, BPASS_MV, ORN_KIND, _subChKey,
      _subChVal, HPASSLINE, SPASSLINE, CREEPLIFT_LAND, STRWIN_BOTH, RUBK].map(rfitCopy),
    ref: [ANSFIT_HC, CHTRACK, CHTRACK_FP, _feelSeed],
    obj: [VOXF, POWN, STRF].map(o => rfitCopy({ ...o })),
    hm: HOOKMID,
    ll: typeof M !== 'undefined' && M ? M.lastLead : undefined,
    hits: HOOK_HITS.slice(),
    hist: new Map(BASS_HIST)
  };
}
function rfitMemLoad(m) {
  [gtrLast, keysStabT, leadHitT, STRPLAN_LAST, HARM_NOW, CALL_Q, BASS_NOW, BPASS_MV, ORN_KIND, _subChKey,
    _subChVal, HPASSLINE, SPASSLINE, CREEPLIFT_LAND, STRWIN_BOTH, RUBK] = m.v;
  [ANSFIT_HC, CHTRACK, CHTRACK_FP, _feelSeed] = m.ref;
  [VOXF, POWN, STRF].forEach((o, i) => {
    for (const k of Object.keys(o)) if (!(k in m.obj[i])) delete o[k];
    Object.assign(o, m.obj[i]);
  });
  HOOKMID = m.hm;
  if (typeof M !== 'undefined' && M) {
    if (m.ll === undefined) delete M.lastLead;
    else M.lastLead = m.ll;
  }
  HOOK_HITS.length = 0;
  HOOK_HITS.push(...m.hits);
  BASS_HIST.clear();
  m.hist.forEach((v, k) => BASS_HIST.set(k, v));
}
/* ... and the cold state the capture plans from, so a score depends on the groove alone, not on what played or was
   previewed before (the TODAY sheet deals the same item twice and must get the same cards) */
function rfitMemCold() {
  return {
    v: [null, -1, -1, null, null, null, null, 0, null, null, false, { t: -9, m: null, ok: false },
      { t: -9, m: null, ok: false, s: -99 }, false, false, null],
    ref: [{ src: null, srcB: null, sp: null, A: null, B: null }, null, '', 917],
    obj: [
      { start: -9, lastEnd: -9, rest: false, holdEnd: -9 },
      { key: '', own: null, card: false },
      { held: [], last: null, lastV: null, id: 0, skipAt: -1, pad: null, cm: null }
    ],
    hm: { k: null, v: null },
    ll: undefined,
    hits: [],
    hist: new Map()
  };
}
/* one silent 8-bar plan of the band as it stands -> deal.mjs-style rows [part, step, len, midi]. `setup` runs inside
   the saved state (put the candidate on), so whatever it changes is undone with the rest. seed: the local dice. */
function rfitCapture(setup, seed) {
  const sv = rfitSaveS(),
    keep = {
      ctx,
      MI,
      no: NOTE_ONLY,
      mt: MT,
      kick,
      snare,
      clap,
      ea: ensureAudio,
      rnd: Math.random,
      snd: SOUNDING.slice(),
      ring: hsRing,
      ui: uiQ.slice(),
      kp: KPASSCTX,
      hp: HPASSCTX,
      tr: TALK_REST,
      hstr: PLAY.hstr,
      mem: rfitMemSave(),
      M: { ...M } /* the audio graph's nodes: emptied inside, so every M-guarded touch (filters, routes, meters) skips */,
      CH: CH.map(c => (c ? { ...c } : c)),
      chLen: CH.length,
      push: { ...PUSH_MEMO },
      home: { ..._spreadHome }
    },
    cap = [];
  let sd0 = ((seed >>> 0) % 2147483646) + 1;
  try {
    Math.random = () => (sd0 = (sd0 * 16807) % 2147483647) / 2147483647;
    ctx = null;
    MI = null;
    NOTE_ONLY = true;
    ensureAudio = () => {};
    for (const k of Object.keys(M)) delete M[k];
    rfitMemLoad(rfitMemCold());
    if (setup) setup();
    /* the walk: everything reached plays, the hook as it will after its step; strings not picked yet are silent */
    const hi = WALK.indexOf('hstr'),
      /* the strings count only once the walk is past them, or on a REDEAL ON RETURN (REACH_ALL): at the hook step a
         strings card left in S.walk.cur is the last groove's (a seeded test deal does not clear it), not your band's */
      strOn = !!(S.walk && S.walk.cur && S.walk.cur.hstr && S.walk.cur.hstr.title && (S.walk.step > hi || REACH_ALL));
    if (S.walk) S.walk.step = Math.max(S.walk.step, hi);
    if (!strOn) {
      PLAY.hstr = () => {};
      if (S.players.hstr) S.players.hstr.spec = {};
    }
    S.walkIn = null;
    /* a card or chord that waits for the next real bar is not this rehearsal's: barStart put it on in here, over the
       card being judged, and drew the screen for the step the rehearsal stands on */
    S.qCard = null;
    S.qChord = null;
    S.playing = true;
    S.nextT = 0;
    S.vstep = 0;
    S.abs = 0;
    S.voff = 0;
    S.fillEnd = -1;
    SOUNDING.length = 0;
    hsRing = [];
    uiQ.length = 0;
    const d = sd(),
      r2 = x => Math.round(x * 100) / 100;
    MT = (p, t, m, len, vel) => {
      for (const x of Array.isArray(m) ? m : [m])
        if (isFinite(x)) cap.push([p, r2(t / d), r2((len || 0.2) / d), Math.round(x)]);
      return keep.mt(p, t, m, len, vel);
    };
    kick = (t, v, g) => {
      cap.push(['kick', r2(t / d), 1, 36]);
      return keep.kick(t, v, g);
    };
    snare = (t, v) => {
      cap.push(['snare', r2(t / d), 1, 38]);
      return keep.snare(t, v);
    };
    clap = (t, v, p) => {
      cap.push(['snare', r2(t / d), 1, 39]);
      return keep.clap(t, v, p);
    };
    PL.forEach(q => dropCache(q));
    for (let s = 0; s < 128; s++) {
      schedStep(S.nextT);
      S.nextT += d;
    }
  } catch (e) {
    quiet(e);
    cap.length = 0;
  } finally {
    Math.random = keep.rnd;
    for (const k of Object.keys(M)) delete M[k];
    Object.assign(M, keep.M);
    CH.length = keep.chLen;
    keep.CH.forEach((c, i) => {
      if (c && CH[i] && CH[i] !== c) {
        for (const k of Object.keys(CH[i])) if (!(k in c)) delete CH[i][k];
        Object.assign(CH[i], c);
      } else CH[i] = c;
    });
    Object.assign(PUSH_MEMO, keep.push);
    for (const k of Object.keys(_spreadHome)) if (!(k in keep.home)) delete _spreadHome[k];
    Object.assign(_spreadHome, keep.home);
    ctx = keep.ctx;
    MI = keep.MI;
    NOTE_ONLY = keep.no;
    MT = keep.mt;
    kick = keep.kick;
    snare = keep.snare;
    clap = keep.clap;
    ensureAudio = keep.ea;
    PLAY.hstr = keep.hstr;
    rfitRestoreS(sv);
    SOUNDING.length = 0;
    SOUNDING.push(...keep.snd);
    hsRing = keep.ring;
    uiQ.length = 0;
    uiQ.push(...keep.ui);
    KPASSCTX = keep.kp;
    HPASSCTX = keep.hp;
    TALK_REST = keep.tr;
    rfitMemLoad(keep.mem);
    PL.forEach(q => dropCache(q));
  }
  return cap;
}
/* the lead player as applyCard leaves it for card c, without the screen, the sound engine or the save */
function rfitPutHook(c) {
  const P = S.players.lead;
  /* a clean player: the last hook's shaped base and phrase-end marks would colour the candidate's notes (the score
     must depend on the card and the band, not on which hook was on before) */
  delete P.base;
  delete P.baseB;
  delete P.pend;
  P.mor = null;
  if (c.f && c.f.kn) {
    S.kn = S.kn || {};
    S.kn.lead = { ...(S.kn.lead || {}), ...c.f.kn };
  }
  P.kept = false;
  P.lock = false;
  P.spec = { ...c.f };
  P.rs = c.rs;
  P.dens = c.dens;
  S.hookKind = c.f.kind;
  S.hookDbl = S.hookTop = S.hookOne = S.penta = false;
  if (c.f && c.f.hook != null) {
    const H = hookOf(c.f);
    S.leadDbl = H.dbl || 0;
    S.hookDbl = !!H.shadow;
    S.hookTop = !!H.ctop;
    S.hookOne = !!H.osw;
  }
  S.hookTone = c.snd;
  if (S.walk && S.walk.cur) S.walk.cur.lead = c;
  regen('lead');
  if (c.f && (c.f.grown || c.f.gram)) P.kept = true;
}
/* the judge's hook score for card c in the band as it stands (null: no score) */
function rfitHookScore(c) {
  const rows = rfitCapture(() => rfitPutHook(c), (c.rs >>> 0) + 7);
  if (!rows.length) return null;
  const r = rfitScore(rows, 'lead');
  return r.lead == null ? null : r.lead;
}
const rfitHookOn = () =>
  !RFIT_HOOK_OFF &&
  S.mode === 'walk' &&
  S.walk &&
  ['drums', 'bass'].every(q => S.walk.cur && S.walk.cur[q] && S.walk.cur[q].title);
/* stepCandidates' pool C (scored, clashing cards already out): the top RFIT_HOOK.top by c._score are planned and
   judged; c._score moves by w x (score - mean of the judged). Cards made from the bass / grown come later (dealInsert)
   and keep their own floor. */
function rfitHookRank(C) {
  RFIT_HOOK_MS = 0;
  if (!rfitHookOn() || !C.length) return;
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    prePlan();
  } catch (e) {
    quiet(e);
  }
  const L = C.slice()
    .sort((a, b) => b._score - a._score)
    .slice(0, RFIT_HOOK.top);
  /* the time budget only for a live deal (the dice are the browser's own): a seeded deal (TODAY items, REVIEW, the lab,
     tests) must deal the same cards on every phone and every visit, so it plans all of them */
  if (READY.stop) READY.stop(L); /* thinking ahead (47j-ready.js): the candidates, not the marks */
  const timed = Math.random === NATIVE_RANDOM || READY.live,
    got = [];
  for (const c of L) {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (timed && readyMark(c) === undefined && got.length >= 2 && now - t0 > RFIT_HOOK.budget) break;
    const m = readyMark(c),
      s = m === undefined ? rfitHookScore(c) : m;
    if (s != null) {
      c._rfit = s;
      got.push(c);
    }
  }
  if (got.length >= 2) {
    const mean = got.reduce((a, c) => a + c._rfit, 0) / got.length;
    got.forEach(c => {
      c._rfitAdd = RFIT_HOOK.w * (c._rfit - mean);
      c._score += c._rfitAdd;
    });
  }
  RFIT_HOOK_MS = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
}
