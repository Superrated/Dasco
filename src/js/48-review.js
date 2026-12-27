/* Shared preview infrastructure, kept after the 2026-12-15 dev cleanup removed the REVIEW sheet (Wim: TODAY is the one
   listening review now). What lives here and who uses it:
   - PERC_NAMES + libPatterns: the pattern libraries (MINE lists them, the cards UI names them).
   - revStore/revPut/revLoad/revSave: the localStorage layer — TODAY keeps its ratings in it (48b), BACKUP reads it (58).
   - revDeal/revNeutral/revKeepOnly: the clean test-groove dealer TODAY's items play in.
   - revTake/revGive/revClosed/revStart/revFadeStop/revBlocksStart: one owner of the sound while a sheet previews —
     TODAY opens with REV.open set, closeSheet calls revClosed, the sequencer's start() asks revBlocksStart.
   - revPlanNotes: the offline note-capture instrument the test suite renders with.
   - revCopy: clipboard helper (TODAY's COPY, REPORT's COPY).
   - DBG_ERR/dbgNote/dbgReport + reportSheet: the user-facing 🐞 REPORT (MENU, not dev).
   Stored REVIEW ratings (localStorage 'dd_review') are left orphaned on purpose: nothing reads them, nothing wipes them. */
/* v1.480 every pattern of a part, from the libraries: each has id (part/pat/name), name, use() (puts it on the part).
   Ratings do not filter or order them */
const PERC_NAMES = [
  'classic',
  'driving',
  'bouncy',
  'sparse',
  'latin',
  'rolling',
  'conga tumbao',
  'bongo lines',
  'clave bell',
  'samba',
  'afro bell',
  'shaker drive',
  'tambourine drive',
  'cowbell funk',
  'calypso',
  'half-time',
  'before the snare',
  'snare pickups',
  'answer hits',
  'after the kick',
  'late hits',
  'bongo runs',
  'son clave',
  'timbale cuts',
  'agogo two-tone',
  'cabasa 16ths',
  'syndrum drops'
];
function libPatterns(p) {
  const P = S.players[p],
    re = () => {
      P.mor = null;
      P.kept = false;
      dropCache(p);
      regen(p);
      dirty();
    };
  if (p === 'key')
    return Object.keys(SCALES).map(k => ({
      id: 'key/pat/' + k,
      name: SCALES[k].n + ' · ' + SCALES[k].d,
      use: () => {
        S.scale = k;
        applyScale();
        PL.forEach(q => dropCache(q));
        dirty();
      }
    }));
  if (p === 'drums')
    return DRUM_ALL.map((T, i) => ({
      id: 'drums/pat/' + T.n,
      name: T.n + ' BEAT',
      f: { tpl: i, oh: true, cs: 'both', gh: true }, /* f, dens: what the MINE list draws the card's picture from */
      dens: 0.6,
      use: () => {
        P.spec = { tpl: i, oh: true, cs: 'both', gh: true };
        P.dens = 0.6;
        if (T.sw) S.swing = T.sw;
        re();
      }
    }));
  if (p === 'perc')
    return PERC_VAR.map((x, i) => ({
      id: 'perc/pat/' + PERC_NAMES[i],
      name: PERC_NAMES[i].toUpperCase(),
      f: { pv: i, cb: true },
      dens: 0.7,
      use: () => {
        P.spec = { pv: i, cb: true };
        P.dens = 0.7;
        re();
      }
    }));
  /* v0.179: the bass page rates the lines that are in the library NOW (it used to play an older candidate pool) */
  if (p === 'bass')
    return BASS_STYLES.flatMap(st =>
      BASS_LIB[st].map((line, k) => ({
        id: 'bass/pat/L-' + st + '-' + (k + 1),
        name: BASS_NAMES[st] + ' ' + (k + 1),
        line,
        f: { style: st, line: k, pedal: BASS_PEDAL[st] ? 1 : 0, kn: { busy: 0.5, push: 0, walk: 0, len: 1, oct: 0 } },
        dens: 0.6,
        use: () => {
          P.spec = { style: st, line: k, pedal: BASS_PEDAL[st] ? 1 : 0, kn: { busy: 0.5, push: 0, walk: 0, len: 1, oct: 0 } };
          P.dens = 0.6;
          S.bassStyle = st;
          re();
        }
      }))
    );
  /* v0.180: the chord page rates two things: the chord MOODS (which chords), then the chord RHYTHMS (how they are played) */
  if (p === 'keys')
    return VIBES.map(v => ({
      id: 'keys/pat/' + v.n,
      name: v.n + ' · ' + v.s,
      use: () => {
        S.slots = v.c.slice();
        PL.forEach(q => dropCache(q));
        dirty();
      }
    })).concat(
      keysAll(KEYS_LIB[keysKind()] ? keysKind() : 'rhodes').map((L, i) => ({
        id: 'keys/pat/RHYTHM-' + (KEYS_LIB[keysKind()] ? keysKind() : 'rhodes') + '-' + (i + 1),
        name: 'RHYTHM ' + (i + 1) + (L.length > 32 ? ' · 4 bars' : ' · 1 bar'),
        f: { ...(P.spec || {}), l: i < (KEYS_LIB[keysKind()] || KEYS_LIB.rhodes).length ? i : 3000 + i, own: undefined },
        dens: 0.55,
        use: () => {
          P.spec = { ...(P.spec || {}), l: i < (KEYS_LIB[keysKind()] || KEYS_LIB.rhodes).length ? i : 3000 + i };
          P.dens = 0.55;
          re();
        }
      }))
    );
  if (p === 'chank')
    return GTR_LIB.map((g, i) => ({
      id: 'chank/pat/' + GTR_NAMES[i],
      name: GTR_NAMES[i],
      f: { g: i },
      dens: 0.7,
      use: () => {
        P.spec = { g: i };
        P.dens = 0.7;
        re();
      }
    }));
  if (p === 'lead')
    return HOOK_LIB.map((H, i) => ({
      id: 'lead/pat/' + H.n,
      name: H.n + ' · ' + (H.r ? H.r.toLowerCase() + ' · ' : '') + H.d,
      f: { kind: 'riff', hook: i, hookN: H.n, stay: H.stay ? 1 : 0, reshape: H.reshape ? 1 : 0 },
      dens: P.dens,
      use: () => {
        P.spec = { kind: 'riff', hook: i, hookN: H.n, stay: H.stay ? 1 : 0, reshape: H.reshape ? 1 : 0 };
        S.kn = S.kn || {};
        S.kn.lead = { ...(S.kn.lead || {}), echo: H.echo ?? 0.2 };
        S.hookKind = 'riff';
        S.leadDbl = H.dbl || 0;
        re();
      }
    }));
  if (p === 'hstr')
    return STR_STYLES.map((st, i) => ({
      id: 'hstr/pat/' + st,
      name: (STR_NAMES[st] || st).toUpperCase(),
      f: { style: st },
      dens: P.dens,
      use: () => {
        S.kn = S.kn || {};
        S.kn.hstr = { ...(S.kn.hstr || {}), style: strKOf(i) };
        P.spec = { style: st };
        re();
      }
    }));
  return [];
}

const REV_KEY = 'dd_review',
  REV_PARTS = ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'];
let REV = null;
const revStore = k => {
  try {
    return JSON.parse(localStorage.getItem(k) || '{}') || {};
  } catch (e) {
    return {};
  }
};
const revPut = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
    quiet(e);
  }
};
const revLoad = () => {
  /* v1.553 Wim: clear ratings automatically. A rating from an older app version is stale evidence
     (patches/dealing changed since): drop it on load so each listen round measures the current app. */
  const R = revStore(REV_KEY);
  let dirty = false;
  Object.entries(R).forEach(([k, v]) => {
    if (v && v.v && v.v !== VERSION) { delete R[k]; dirty = true; }
  });
  if (dirty) revPut(REV_KEY, R);
  return R;
};
const revSave = R => revPut(REV_KEY, R);

function revNeutral() {
  S.flForce = null;
  try {
    if (S.keyLift) keyLift(false);
  } catch (e) {
    quiet(e);
  }
  if (S.smp) S.smp.on = false;
  try {
    smpApply();
  } catch (e) {
    quiet(e);
  }
  S.voxSilent = true;
  S.solo = null;
  S.kn = {};
  S.feel = {};
  S.drummer = null;
  S.pkKn = {};
  S.blkSet = {};
  S.tileSet = {};
  delete S.songOrd;
  S.leadDbl = 0;
  S.hookLenMul = 1;
  S.bassFollow = S.gtrFollow = undefined;
  S.bassStyle = S.hookKind = null;
  S.kit = S.percSnd = S.bassTone = S.gtrSnd = S.keysSound = S.hookTone = S.strSnd = null;
  S.swing = null;
  S.swingSet = false;
  S.bpmSet = false;
  S.scale = 'aeolian';
  try {
    flagsClear();
  } catch (e) {
    quiet(e);
  }
  PL.forEach(p => {
    const P = S.players[p];
    P.mute = false;
    P.kept = false;
    P.lock = false;
    P.mor = null;
    P.dens = DEFDENS[p];
  });
}
function revDeal(seed, pk, human) {
  revNeutral();
  const r0 = Math.random,
    dm = DEALMEM_OFF;
  DEALMEM_OFF = true; /* a seeded groove is the same groove whatever was dealt before it (46n-dealmem.js) */
  let s = 1000 + (seed % 100000) * 7919;
  Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  try {
    S.mode = 'walk';
    S.plan = null;
    setPack((pk || PACKS[seed % 11]).id); /* v1.594 test rotation excludes loft until verified */
    /* v1.501 a test groove deals its own temporary progression like the style card does; before, it inherited
       whatever slots the current groove had (usually [0,2,0,2]), so half the test grooves shared one progression */
    try { const v = vibePick(); S.slots = v.c.slice(); S.chordRate = progRate(v); } catch (e) { quiet(e); }
    const bc = dealBpm();
    pickBpm(bc[[2, 3, 3, 4, 4, 4, 5, 5, 1, 0][Math.floor(Math.random() * 10)]]); /* v1.533 genre tempo: 116-127 mostly, boogie/cosmic rare */
    S.key = Math.floor(Math.random() * 12);
    const kc = dealKeys();
    pickKey(kc[Math.floor(Math.random() * Math.min(3, kc.length))], true);
    /* v1.571 whole-combination dealing (beam approximation): bass first, then hook/strings compete
       fairly before keys/guitar spend the density budget. Runs at deal time only, never during
       playback steps, small candidate set per part: no audio stutter risk. */
    /* v1.572 beam-lite: two passes. Pass 1 priority order; pass 2 re-deals hook/strings/keys
       against the full combination, so early commits can be revised. Deal-time only. */
    REV_PARTS.forEach(q => { /* v1.592 revert second pass: broke review/render */
      S.walk.step = WALK.indexOf(q);
      const D = dealPass(q);
      applyCard(D[0]); /* v1.505 the test deal picks the FIRST card, like a beginner: since v1.503 that is the best coherent choice, so the render measures the experience people actually get (human kept for callers) */
    });
    S.walk.step = WALK.length - 1;
  } finally {
    DEALMEM_OFF = dm;
    Math.random = r0;
  }
}
/* the whole pack as a short song: every section once, the PEAK twice (RATE ALL's review song) */

/* v1.494 stripped preview: only these parts play, so the thing being judged can be heard */
function revKeepOnly(parts) {
  REV_PARTS.forEach(p => (S.players[p].mute = !parts.includes(p)));
}

/* ---- one owner of the sound ---- */
function revBlocksStart() {
  return !!(REV && REV.open && !REV.starting);
}
function revStart() {
  REV.starting = true;
  try {
    start();
  } finally {
    REV.starting = false;
  }
}
/* a short fade, then stop (never a hard cut) */
function revFadeStop(then) {
  if (!S.playing) return Promise.resolve(then && then());
  try {
    const g = M.out && M.out.gain,
      now = ctx.currentTime;
    if (g) {
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0.0001, now + 0.08);
    }
  } catch (e) {
    quiet(e);
  }
  return new Promise(res =>
    setTimeout(() => {
      try {
        stop();
      } catch (e) {
        quiet(e);
      }
      try {
        M.out.gain.cancelScheduledValues(ctx.currentTime);
        M.out.gain.setValueAtTime(1, ctx.currentTime);
      } catch (e) {
        quiet(e);
      }
      res(then && then());
    }, 100)
  );
}

function revTake() {
  return {
    snap: snapshot(),
    name: S.loopName || '',
    smpOn: !!(S.smp && S.smp.on),
    mode: S.mode,
    step: S.walk.step,
    solo: S.solo,
    synOff: S.synOff,
    voxSilent: S.voxSilent,
    playing: S.playing
  };
}
function revGive(T) {
  S.flForce = null;
  S.revOrder = null;
  S.revShort = false;
  grooveApply({ s: T.snap, name: T.name });
  if (S.smp) S.smp.on = T.smpOn;
  try {
    smpApply();
  } catch (e) {
    quiet(e);
  }
  S.mode = T.mode;
  S.walk.step = T.step;
  S.solo = T.solo;
  S.synOff = T.synOff;
  S.voxSilent = T.voxSilent;
  PL.forEach(q => dropCache(q));
  if (ctx) applySounds();
  dirty();
}
/* THE TEST TOOLS come when they are opened (dev.js, build.py DEV: TODAY, RATE GROOVES and all saved test grooves) */
let DEV_P = null;
function devLoad() {
  if (typeof tnResetAB === 'function') return Promise.resolve();
  return (DEV_P ??= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'dev.js?v=' + VERSION;
    s.onload = ok;
    s.onerror = () => {
      DEV_P = null;
      s.remove();
      no(new Error('dev.js did not load'));
    };
    document.head.append(s);
  }));
}
function devOpen(fn) {
  if (typeof tnResetAB !== 'function') toast('Getting the test tools…');
  devLoad().then(fn, () => toast('The test tools need internet the first time.'));
}
/* what tnResetAB does besides its switches, when the tools are not there: patterns and the sound engine read their settings afresh */
function shippedSync() {
  domSoftSet(0);
  hookEchoSet();
  patchCutSync();
  thickSync();
  miCfg();
}
/* called by closeSheet: leaving a preview sheet (TODAY) puts everything back, even mid-play */
function revClosed() {
  if (typeof tnResetAB === 'function') tnResetAB(); /* TONIGHT A/B flags never leak into the app */
  else shippedSync();
  if (REV && REV.cueTimer) clearInterval(REV.cueTimer);
  if (!REV || !REV.open) return;
  const T = REV.take;
  REV.open = false;
  REV.playing = null;
  const back = () => {
    try {
      revGive(T);
    } catch (e) {
      quiet(e);
    }
    try {
      refreshWalk();
    } catch (e) {
      quiet(e);
    }
    if (T.playing) start();
  };
  if (S.playing) {
    try {
      stop();
    } catch (e) {
      quiet(e);
    }
  }
  back();
}
/* ---- AUTO SCORE: the groove scorer's note checks on the planner's notes (offline, nothing you hear) ---- */
async function revPlanNotes(prep, bars) {
  const keep = revTake(),
    w = ms => new Promise(r => setTimeout(r, ms));
  if (S.playing) stop();
  let out = null,
    t0 = null;
  const keepStep = window.schedStep;
  try {
    dropMI();
  } catch (e) {
    quiet(e);
  }
  try {
    if (ctx && !OFFCTX) ctx.close();
  } catch (e) {
    quiet(e);
  }
  ctx = null;
  for (const k in M) delete M[k];
  PERF_OFF = { live: true, noVerb: true };
  NOTE_ONLY = (bars || 8) > 16; /* v1.502 whole songs plan notes only, no voices (page crashed after 7-8 packs) */
  OFFBUSY = true;
  OFFCTX = new OfflineAudioContext(2, 48000 * 40, 48000);
  try {
    prep();
    /* SIMPLIFICATION STEP 1: the plan is final once prep() has dealt it — the
       groove computes its chord track here, from the same state the steps
       below are about to play (50f-chordtrack.js). Pure addition: nothing
       reads the track yet, no note changes. */
    try {
      buildChordTrack();
    } catch (e) {
      quiet(e);
    }
    ensureAudio();
    await w(60);
    MREC = { t0: 0, ev: [] };
    window.schedStep = function (t) {
      if (t0 == null) t0 = t;
      return keepStep.call(this, t);
    };
    REV.starting = true;
    try {
      start();
    } finally {
      REV.starting = false;
    }
    const d = sd(),
      len = (bars || 8) * 16 * d;
    let g = 0;
    while (S.nextT < (t0 ?? S.nextT) + len + d && g++ < (bars || 8) * 16 + 300) {
      schedStep(S.nextT);
      S.nextT += sd();
      if (g % 128 === 0) await w(0); /* breathe between blocks on a whole song */
    }
    out = {
      ev: (MREC.ev || []).filter(e => e[1] >= t0 - 0.01 && e[1] < t0 + len),
      t0,
      d,
      root: S.key,
      sc: ((SCALES[S.scale] || SCALES.aeolian).s || []).map(q => (q + S.key) % 12),
      slots: S.slots.slice()
    };
  } catch (e) {
    quiet(e);
  } finally {
    window.schedStep = keepStep;
    MREC = null;
    try {
      S.playing = false;
      stop();
    } catch (e) {
      quiet(e);
    }
    try {
      dropMI();
    } catch (e) {
      quiet(e);
    }
    OFFCTX = null;
    ctx = null;
    for (const k in M) delete M[k];
    OFFBUSY = false;
    PERF_OFF = null;
    NOTE_ONLY = false;
    try {
      revGive(keep);
    } catch (e) {
      quiet(e);
    }
    ensureAudio();
  }
  return out;
}
/* the checks, 0..1 each, and the score: their geometric mean */

async function revCopy(txt, say) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(txt);
    ok = true;
  } catch (e) {
    try {
      const t = el('textarea');
      t.value = txt;
      t.style.position = 'fixed';
      t.style.opacity = '0';
      document.body.append(t);
      t.select();
      ok = document.execCommand('copy');
      t.remove();
    } catch (e2) {
      quiet(e2);
    }
  }
  say(ok ? 'Copied ' + (txt.match(/\n/g) || []).length + ' lines.' : 'Copy blocked here.');
}
/* ---- the screen: a list (pages, no scrolling) and one item at a time ---- */

/* v1.481 moved here from 47b-twist.js. REPORT A PROBLEM: what went wrong lately. quiet() and uncaught errors land in DBG_ERR (the last 12, each once) */
const DBG_ERR = [];
function dbgNote(kind, e) {
  try {
    const m = kind + ': ' + String((e && (e.message || e.reason)) || e).slice(0, 140);
    if (DBG_ERR.some(x => x.m === m)) return;
    DBG_ERR.push({ m, t: new Date().toTimeString().slice(0, 8) });
    if (DBG_ERR.length > 12) DBG_ERR.shift();
  } catch (x) {
    /* never throw from here */
  }
}
window.addEventListener('error', e => dbgNote('error', e.error || e.message));
window.addEventListener('unhandledrejection', e => dbgNote('promise', e.reason));
function dbgReport() {
  const ua = navigator.userAgent,
    phone = (ua.match(/\(([^)]+)\)/) || [0, ua])[1].slice(0, 70),
    A = ctx;
  return [
    'GROOVE v' + VERSION + ' · ' + new Date().toLocaleString(),
    'Phone: ' + phone,
    'Screen: ' + innerWidth + '×' + innerHeight + ' @' + (devicePixelRatio || 1).toFixed(1),
    'Phone test: ' + (CAL_RES ? CAL_RES.tier + ' ' + CAL_RES.eng + ' ' + CAL_RES.score + ' (v' + CAL_RES.v + ')' : 'not run') + ' · ' +
    'Engine: ' +
      (typeof ecoFx === 'function' && ecoFx() ? 'LIGHT' : 'RICH') +
      (A
        ? ' · ' +
          A.sampleRate +
          ' Hz · ' +
          A.state +
          ' · latency ' +
          Math.round(((A.baseLatency || 0) + (A.outputLatency || 0)) * 1000) +
          ' ms'
        : ' · no audio yet'),
    'Groove: ' +
      S.bpm +
      ' BPM · ' +
      keyLabel() +
      ' · ' +
      (S.world || '-') +
      ' · pack ' +
      (S.pack || '-') +
      ' · ' +
      S.mode +
      (S.playing ? ' · playing' : ''),
    'Stutters: ' + (clockTick.stutters || 0) + ' since start',
    'Errors: ' + (DBG_ERR.length ? '' : 'none'),
    ...DBG_ERR.map(x => '  ' + x.t + ' ' + x.m)
  ].join('\n');
}

/* v1.481 🐞 REPORT (Wim): what went wrong, in your words, saved with the groove exactly as it was, the phone, the engine
   and the last errors. COPY copies it for the chat right away (every user has 🐞 REPORT). Until the 2026-12-15 cleanup the
   saved reports also showed in REVIEW › REPORTS; REVIEW is gone, so a saved report now just waits in the dd_review store. */
function reportSheet() {
  const info = dbgReport();
  sheet(b => {
    b.classList.add('revbox');
    const ta = el('textarea', 'revcm'),
      st = el('p', 'revsay', 'The groove as it is now is saved with it, so it can be played again.');
    ta.rows = 3;
    ta.maxLength = 300;
    ta.placeholder = 'What went wrong? What did you hear, and where?';
    const save = () => {
      const R = revLoad(),
        id = 'report:' + new Date().toISOString().replace(/\.\d+Z$/, '');
      let snap = null;
      try {
        snap = snapshot();
      } catch (e) {
        quiet(e);
      }
      R[id] = { c: ta.value.trim(), info, snap, status: 'OPEN', v: VERSION, t: Date.now() };
      revSave(R);
      return id;
    };
    b.append(
      el('h2', '', '🐞 REPORT A PROBLEM'),
      ta,
      el('p', 'revid', info.split('\n').slice(0, 4).join(' · ')),
      st,
      row(
        btn(
          '💾 SAVE',
          () => {
            if (!ta.value.trim()) return (st.textContent = 'Say what went wrong first.');
            save();
            st.textContent = 'Saved. Tap COPY to send it in the chat.';
            setTimeout(closeSheet, 900);
          },
          'gold'
        ),
        btn('📋 COPY', () => {
          if (ta.value.trim()) save();
          revCopy(
            (ta.value.trim() ? 'PROBLEM: ' + ta.value.trim() + '\n' : '') + info,
            m => (st.textContent = m.startsWith('Copied') ? 'Saved and copied. Paste it in the chat.' : m)
          );
        }),
        btn('CLOSE', closeSheet)
      )
    );
  });
}
