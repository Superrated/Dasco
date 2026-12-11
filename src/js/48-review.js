/* ---------- v1.480 REVIEW (dev, MENU): one place to judge every sound, every pattern, every pack section and your saved grooves ----------
   Replaces RATE ALL. Built from Wim's handoff:
   - THE QUEUE is derived from the data (SOUNDS, the pattern libraries, PACKS x the song's sections, your saved grooves): a new preset shows
     up by itself. Ids are stable: sound:bass:round, pattern:bass:L-chic-3, pack:paris:break, groove:<name>.
   - NOTHING ALONE: every item plays inside a short test groove (seeded from its id, the same groove every time). Sounds go blind A/B
     against the part's sound in that groove (sides shuffled, the same loudness: the sounds' own trims; a short dip hides the switch).
     Patterns play in the groove or soloed. Pack sections play from the song (build-up into the peak, the landing, the break, intro, ride,
     outro, a block-end fill) and the whole pack as a short song (every section once).
   - RATINGS live in this browser (localStorage 'dd_review'), each with the app VERSION it was given in: KEEP / MAYBE / DROP, 1-5 stars,
     a comment (1-3 lines) and a one-line note. Items rated 3 or more versions ago are STALE.
   - AUTO SCORE: the groove scorer's note checks, ported (in key, clashes, bass root on the kick, hook moving by step and in the bass's
     gaps, bars that vary, how busy each part is). The notes come from the app's own planner run on an offline audio context, never on
     what you hear; it runs after a KEEP (and SCORE), only while nothing plays. Sounds and pack sections get no auto score here
     (that needs a render: tools/groove_score).
   - AUDIO: one owner at a time. Opening REVIEW fades out and stops the band; PLAY can not start while REVIEW plays (start() asks
     revBlocksStart). Whatever an item changes is put back when you leave (the whole groove snapshot, mode, step, solo, synergy, vocals);
     if the band was playing it plays again.
   - Ratings never steer the app: no dealing, no fitting, nothing shipped reads them. */
/* v1.480 every pattern of a part, from the libraries (RATE ALL's pools, kept): REVIEW plays them, MINE lists them.
   Each: id (part/pat/name), name, use() (puts it on the part). Ratings do not filter or order them */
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
        use: () => {
          P.spec = { style: st, line: k, kn: { busy: 0.5, push: 0, walk: 0, len: 1, oct: 0 } };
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
      use: () => {
        P.spec = { kind: 'riff', hook: i, hookN: H.n };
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
      name: STR_NAMES[st].toUpperCase(),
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
  REV_AUTO = 'dd_review_auto',
  REV_PARTS = ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'],
  REV_PNAME = {
    drums: 'DRUMS',
    perc: 'PERC',
    bass: 'BASS',
    keys: 'CHORDS',
    chank: 'GUITAR',
    lead: 'HOOK',
    hstr: 'STRINGS',
    key: 'SCALE',
    flour: 'FLOURISH'
  },
  REV_KINDS = [
    ['sound', 'SOUNDS'],
    ['pattern', 'PATTERNS'],
    ['pack', 'PACKS'],
    ['groove', 'GROOVES']
  ];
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
const revLoad = () => revStore(REV_KEY);
const revSave = R => revPut(REV_KEY, R);
const revVer = v => Math.round(parseFloat(v || '0') * 1000);
const revStale = x => !!(x && x.v && x.r) && revVer(VERSION) - revVer(x.v) >= 3;
const revSlug = s =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
/* ---- the queue ---- */
function revQueue() {
  const Q = [];
  REV_PARTS.forEach(p =>
    (SOUNDS[p] || []).forEach(([id, nm]) =>
      Q.push({ id: 'sound:' + p + ':' + id, kind: 'sound', part: p, name: nm, sid: id })
    )
  );
  ['key', ...REV_PARTS].forEach(p =>
    libPatterns(p).forEach(x =>
      Q.push({ id: 'pattern:' + p + ':' + x.id.split('/pat/')[1], kind: 'pattern', part: p, name: x.name, use: x.use })
    )
  );
  REV_FLOUR.forEach(([q, k, name]) =>
    Q.push({ id: 'pattern:flour:' + q + '-' + k, kind: 'pattern', part: 'flour', name, fl: [q, k] })
  );
  PACKS.forEach(pk => {
    REV_SECTIONS.forEach(([sec, nm]) =>
      Q.push({ id: 'pack:' + pk.id + ':' + sec, kind: 'pack', part: pk.id, name: pk.n + ' · ' + nm, pack: pk, sec })
    );
  });
  try {
    crateList().forEach(g =>
      Q.push({ id: 'groove:' + g.name, kind: 'groove', part: 'groove', name: g.name, groove: g })
    );
  } catch (e) {
    quiet(e);
  }
  return Q;
}
const REV_SECTIONS = [
  ['overall', 'WHOLE PACK (every section once)'],
  ['buildup', 'BUILD-UP into the PEAK'],
  ['landing', 'LANDING on the HOOK'],
  ['break', 'BREAK'],
  ['intro', 'INTRO'],
  ['ride', 'RIDE'],
  ['outro', 'OUTRO'],
  ['fills', 'FILL at a block end']
];
/* RATE ALL's flourish list, carried over: each run on its own, at the end of every 4 bars, only that part plays it */
const REV_FLOUR = [
  ['lead', 0, 'HOOK · PICKUP RUN (4 notes, up)'],
  ['lead', 1, 'HOOK · PICKUP RUN (3 notes, down)'],
  ['lead', 'orn', 'HOOK · GRACE NOTES AND TURNS'],
  ['hstr', 0, 'STRINGS · SCALE RUN UP'],
  ['hstr', 1, 'STRINGS · HARP SWEEP'],
  ['bass', 0, 'BASS · WALK-UP'],
  ['bass', 1, 'BASS · OCTAVE JUMPS'],
  ['chank', 0, 'GUITAR · CHORD SLIDE'],
  ['chank', 1, 'GUITAR · HAMMER-ON LICK']
];
/* ---- the test groove: clean (your loop, vocals, knobs, feel and pack tricks off), seeded from the item, the same every time ---- */
function revSeed(id) {
  let h = 7;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 2147483647;
  return h;
}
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
  S.leadDbl = 0;
  S.hookLenMul = 1;
  S.bassFollow = S.gtrFollow = undefined;
  S.bassStyle = S.hookKind = null;
  S.kit = S.percSnd = S.bassTone = S.gtrSnd = S.keysSound = S.hookTone = S.strSnd = null;
  S.swing = null;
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
function revDeal(seed, pk) {
  revNeutral();
  const r0 = Math.random;
  let s = 1000 + (seed % 100000) * 7919;
  Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  try {
    S.mode = 'walk';
    S.plan = null;
    setPack((pk || PACKS[seed % PACKS.length]).id);
    const bc = dealBpm();
    pickBpm(bc[Math.floor(Math.random() * bc.length)]);
    S.key = Math.floor(Math.random() * 12);
    const kc = dealKeys();
    pickKey(kc[Math.floor(Math.random() * Math.min(3, kc.length))], true);
    REV_PARTS.forEach(q => {
      S.walk.step = WALK.indexOf(q);
      applyCard(dealFit(q)[0]);
    });
    S.walk.step = WALK.length - 1;
  } finally {
    Math.random = r0;
  }
}
/* the whole pack as a short song: every section once, the PEAK twice (RATE ALL's review song) */
const revOrderFor = () => {
  const F = repOrder(packOrder(curPack(), 'radio')),
    out = [];
  let pk = 0;
  F.forEach(k => {
    if (k === 6 ? ++pk > 2 : out.includes(k)) return;
    out.push(k);
  });
  return out;
};
/* set the groove up for an item (does not start it). mode: 'ctx' (in the groove), 'solo', 'A' / 'B' (sound A/B) */
function revSetup(x, mode) {
  S.revOrder = null;
  S.revShort = false;
  if (x.kind === 'groove') {
    grooveApply({ s: x.groove.s, name: x.groove.name });
    S.voxSilent = false;
    return;
  }
  revDeal(revSeed(x.id), x.kind === 'pack' ? x.pack : null);
  if (x.kind === 'sound') {
    if (x.part === 'chank') S.gtrAmp = null;
    if (S.pgrit) delete S.pgrit[x.part];
    if (!REV.ab || REV.ab.id !== x.id) {
      const ref0 = sndId(x.part),
        other = (SOUNDS[x.part] || []).map(s => s[0]).find(s => s !== x.sid);
      REV.ab = { id: x.id, ref: ref0 !== x.sid ? ref0 : other, aIsCand: Math.random() < 0.5, voted: null };
    }
    const cand = mode === 'B' ? !REV.ab.aIsCand : REV.ab.aIsCand;
    setSnd(x.part, cand ? x.sid : REV.ab.ref);
    if (typeof setDrive === 'function') setDrive(x.part);
    if (mode === 'solo') S.solo = x.part;
    return;
  }
  if (x.kind === 'pattern') {
    if (x.fl) {
      FL_PARTS.forEach(
        r => S.players[r] && (S.players[r].spec = { ...(S.players[r].spec || {}), runs: r === x.fl[0] ? 1 : -1 })
      );
      S.flForce = { p: x.fl[0], k: x.fl[1] };
    } else x.use();
    if (mode === 'solo' && REV_PARTS.includes(x.part)) S.solo = x.part;
    return;
  }
  if (x.kind === 'pack') {
    S.mode = 'track';
    if (x.sec === 'overall') {
      S.revOrder = revOrderFor();
      S.revShort = true;
    }
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
  }
}
/* where a pack item starts in the song: [block position, bar in the block] */
function revPackStart(x) {
  const O = songOrder(),
    at = id => O.findIndex(k => BLOCKS[k] && BLOCKS[k].id === id),
    before = i => Math.max(0, i - 1);
  if (x.sec === 'overall') return [0, 4];
  if (x.sec === 'buildup') return [before(at('peak') > 0 ? at('peak') : at('hook')), 4];
  if (x.sec === 'landing') return [before(at('hook') > 0 ? at('hook') : at('peak')), 6];
  if (x.sec === 'fills') return [Math.max(0, at('hook')), 4];
  const i = at(x.sec);
  return [Math.max(0, i), 0];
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
function revPlay(x, mode) {
  ensureAudio();
  REV.mode = mode;
  REV.playing = x.id;
  const go = () => {
    revSetup(x, mode);
    if (x.kind === 'pack') {
      const [i, bar] = revPackStart(x);
      REV.starting = true;
      try {
        songJump(i, { fromBar: bar });
        if (!S.playing) start();
      } finally {
        REV.starting = false;
      }
    } else revStart();
  };
  revFadeStop(go);
}
/* A <-> B while it plays: a short dip, the sound swaps, back up (the same loudness, so the louder side can not give it away) */
function revSwap(x, side) {
  if (!S.playing || REV.playing !== x.id || x.kind !== 'sound') return revPlay(x, side);
  REV.mode = side;
  try {
    const g = M.out.gain,
      now = ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0.0001, now + 0.05);
    g.linearRampToValueAtTime(1, now + 0.16);
  } catch (e) {
    quiet(e);
  }
  setTimeout(() => {
    const cand = side === 'B' ? !REV.ab.aIsCand : REV.ab.aIsCand;
    setSnd(x.part, cand ? x.sid : REV.ab.ref);
    if (typeof setDrive === 'function') setDrive(x.part);
  }, 55);
}
/* everything the review may touch, taken when it opens */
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
/* called by closeSheet: leaving REVIEW (any way) puts everything back, even mid-play */
function revClosed() {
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
async function revPlanNotes(prep) {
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
  OFFBUSY = true;
  OFFCTX = new OfflineAudioContext(2, 48000 * 40, 48000);
  try {
    prep();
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
      len = 8 * 16 * d;
    let g = 0;
    while (S.nextT < (t0 ?? S.nextT) + len + d && g++ < 300) {
      schedStep(S.nextT);
      S.nextT += sd();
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
function revChecks(N) {
  const st = e => Math.round((e[1] - N.t0) / N.d),
    pc = m => ((m % 12) + 12) % 12,
    pitched = N.ev.filter(e => e[0] !== 'drums' && e[0] !== 'perc'),
    by = p => N.ev.filter(e => e[0] === p),
    C = {},
    clamp = v => Math.max(0, Math.min(1, v));
  C.in_key = pitched.length ? pitched.filter(e => N.sc.includes(pc(e[2]))).length / pitched.length : 1;
  {
    const at = {};
    pitched.forEach(e => (at[st(e)] = at[st(e)] || []).push(e));
    let pairs = 0,
      rubs = 0;
    Object.values(at).forEach(L => {
      for (let i = 0; i < L.length; i++)
        for (let j = i + 1; j < L.length; j++) {
          if (L[i][0] === L[j][0]) continue;
          pairs++;
          const iv = Math.abs(L[i][2] - L[j][2]) % 12;
          if (iv === 1 || iv === 11) rubs++;
        }
    });
    C.no_clashes = clamp(1 - (pairs ? rubs / pairs : 0) * 10);
  }
  {
    const kicks = by('drums')
        .filter(e => e[2] === 36)
        .map(st),
      bass = by('bass');
    if (kicks.length && bass.length) {
      let hit = 0;
      kicks.forEach(k => {
        const b = bass.filter(e => Math.abs(st(e) - k) <= 1);
        if (!b.length) return;
        const bar = Math.floor(k / 16),
          ci = N.slots[bar % N.slots.length],
          root = CH[ci] ? pc(N.root + CH[ci].off) : null;
        if (root != null && b.some(e => pc(e[2]) === root)) hit++;
      });
      C.bass_root_on_kick = clamp(hit / kicks.length / 0.5);
    }
  }
  {
    const H = by('lead').sort((a, b) => a[1] - b[1]),
      bassOn = new Set(by('bass').map(st));
    if (H.length >= 3) {
      let steps = 0;
      for (let i = 1; i < H.length; i++) if (Math.abs(H[i][2] - H[i - 1][2]) <= 2) steps++;
      C.hook_steps = clamp(steps / (H.length - 1) / 0.5);
      C.hook_in_gaps = clamp(H.filter(e => !bassOn.has(st(e))).length / H.length / 0.6);
    }
  }
  {
    const A = new Set(),
      B = new Set();
    pitched.forEach(e => (st(e) < 64 ? A : B).add(e[0] + ':' + (st(e) % 64) + ':' + e[2]));
    const same = [...A].filter(k => B.has(k)).length,
      all = new Set([...A, ...B]).size;
    C.bars_vary = all ? clamp((1 - same / all) / 0.1) : 1;
  }
  {
    const busy = { bass: [2, 12], keys: [1, 16], chank: [2, 24], lead: [1, 10], hstr: [0.5, 12] };
    const v = Object.entries(busy)
      .filter(([p]) => by(p).length)
      .map(([p, [lo, hi]]) => {
        const n = by(p).length / 8;
        return n < lo ? n / lo : n > hi ? hi / n : 1;
      });
    if (v.length) C.busyness = v.reduce((a, b) => a + b, 0) / v.length;
  }
  const vals = Object.values(C);
  C._score = vals.length ? Math.exp(vals.reduce((a, b) => a + Math.log(Math.max(0.02, b)), 0) / vals.length) : null;
  return C;
}
async function revScore(x) {
  if (!x || (x.kind !== 'pattern' && x.kind !== 'groove')) return null;
  const N = await revPlanNotes(() => revSetup(x, 'ctx'));
  if (!N || !N.ev.length) return null;
  const C = revChecks(N),
    A = revStore(REV_AUTO);
  A[x.id] = {
    s: +C._score.toFixed(3),
    c: Object.fromEntries(
      Object.entries(C)
        .filter(([k]) => k[0] !== '_')
        .map(([k, v]) => [k, +v.toFixed(2)])
    ),
    v: VERSION
  };
  revPut(REV_AUTO, A);
  return A[x.id];
}
/* ---- the report ---- */
const revHuman = r => (r ? (r.r === 'KEEP' ? 1 : r.r === 'MAYBE' ? 0.5 : r.r === 'DROP' ? 0 : null) : null);
function revRows() {
  const R = revLoad(),
    A = revStore(REV_AUTO);
  return revQueue().map(x => {
    const r = R[x.id] || null,
      a = A[x.id] || null,
      h = r && r.st ? (revHuman(r) + r.st / 5) / 2 : revHuman(r);
    return { x, r, a, delta: a && h != null ? +(a.s - h).toFixed(2) : null };
  });
}
function revPromptText() {
  const L = revRows(),
    done = L.filter(o => o.r && o.r.r),
    ord = { DROP: 0, MAYBE: 1, KEEP: 2 };
  done.sort((p, q) => ord[p.r.r] - ord[q.r.r] || Math.abs(q.delta || 0) - Math.abs(p.delta || 0));
  const lines = done.map(o =>
    [
      o.x.id,
      o.r.r,
      o.r.st ? o.r.st + '★' : '-',
      o.a ? o.a.s.toFixed(2) : '-',
      o.delta != null ? (o.delta > 0 ? '+' : '') + o.delta.toFixed(2) : '-',
      (o.r.c || '').replace(/\s*\n\s*/g, ' / ') + (o.r.n ? ' (note: ' + o.r.n + ')' : '')
    ].join(' | ')
  );
  return (
    'Review results from Disco Dasco v' +
    VERSION +
    ', ' +
    new Date().toISOString().slice(0, 10) +
    '.\n' +
    'One line per rated item, worst first: id | rating | stars | auto score (0-1, from the note checks; - = none) | delta (auto minus human, -1..1) | comment.\n' +
    lines.join('\n') +
    '\n' +
    'Not rated yet: ' +
    (L.length - done.length) +
    ' items.\n' +
    'DROP = candidate for removal or rework. A big delta means the scorer and the ears disagree: a scorer blind spot or a hidden gem, check both.'
  );
}
function revPlainText() {
  const L = revRows();
  return (
    'REVIEW v' +
    VERSION +
    '\n' +
    L.filter(o => o.r && o.r.r)
      .map(
        o =>
          o.x.name +
          ' (' +
          o.x.id +
          '): ' +
          o.r.r +
          (o.r.st ? ' ' + o.r.st + '★' : '') +
          (o.r.c ? ' · ' + o.r.c.replace(/\n/g, ' / ') : '') +
          (o.r.n ? ' · ' + o.r.n : '')
      )
      .join('\n')
  );
}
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
function revFiltered() {
  const R = revLoad();
  return revQueue().filter(x => {
    if (x.kind !== REV.kind) return false;
    if ((REV.kind === 'sound' || REV.kind === 'pattern') && REV.part && x.part !== REV.part) return false;
    const r = R[x.id];
    if (REV.show === 'todo') return !r || !r.r;
    if (REV.show === 'stale') return r && revStale(r);
    if (REV.show === 'drop') return r && r.r === 'DROP';
    return true;
  });
}
function reviewSheet(part) {
  ensureAudio();
  if (!REV || !REV.open) {
    REV = {
      open: true,
      take: revTake(),
      kind: 'pattern',
      part: part && REV_PARTS.includes(part) ? part : 'bass',
      show: 'all',
      pg: 0,
      item: null,
      ab: null,
      ...(REV ? { kind: REV.kind, part: REV.part, show: REV.show } : {})
    };
    if (part && REV_PARTS.includes(part)) REV.part = part;
    if (S.playing) revFadeStop();
  }
  revDraw();
}
function revDraw() {
  sheet(b => {
    b.classList.add('revbox');
    const R = revLoad(),
      Q = revQueue(),
      rated = Q.filter(x => R[x.id] && R[x.id].r).length,
      stale = Q.filter(x => R[x.id] && revStale(R[x.id])).length,
      say = el('p', 'revsay', '');
    b.append(el('h2', '', 'REVIEW'), el('p', 'revcov', rated + '/' + Q.length + ' reviewed · ' + stale + ' stale'));
    if (REV.item) return revItemView(b, say);
    const kinds = el('div', 'revchips');
    REV_KINDS.forEach(([k, n]) => {
      const x = btn(n, () => {
        REV.kind = k;
        REV.pg = 0;
        revDraw();
      });
      if (REV.kind === k) x.classList.add('on');
      kinds.append(x);
    });
    b.append(kinds);
    if (REV.kind === 'sound' || REV.kind === 'pattern') {
      const parts = el('div', 'revchips revparts');
      (REV.kind === 'pattern' ? ['key', ...REV_PARTS, 'flour'] : REV_PARTS).forEach(p => {
        const x = btn(REV_PNAME[p], () => {
          REV.part = p;
          REV.pg = 0;
          revDraw();
        });
        if (REV.part === p) x.classList.add('on');
        parts.append(x);
      });
      b.append(parts);
    }
    const L = revFiltered(),
      A = revStore(REV_AUTO),
      per = 6,
      pages = Math.max(1, Math.ceil(L.length / per)),
      pg = Math.min(REV.pg, pages - 1),
      list = el('div', 'revlist');
    L.slice(pg * per, pg * per + per).forEach(x => {
      const r = R[x.id] || {},
        a = A[x.id],
        it = el('button', 'revitem' + (r.r ? ' r' + r.r.toLowerCase() : ''));
      it.append(
        el('b', '', x.name.split(' · ')[0].slice(0, 30)),
        el(
          'small',
          '',
          [
            r.r || 'to do',
            r.st ? r.st + '★' : '',
            r.c ? '💬' : '',
            revStale(r) ? '⚠ stale' : '',
            a ? 'auto ' + a.s.toFixed(2) : ''
          ]
            .filter(Boolean)
            .join(' · ')
        )
      );
      it.addEventListener('click', () => {
        REV.item = x.id;
        revDraw();
      });
      list.append(it);
    });
    if (!L.length) list.append(el('p', 'minehint', 'Nothing here.'));
    b.append(list);
    b.append(
      row(
        btn('◀', () => {
          REV.pg = Math.max(0, pg - 1);
          revDraw();
        }),
        el('span', 'minepg', pg + 1 + ' / ' + pages),
        btn('▶', () => {
          REV.pg = Math.min(pages - 1, pg + 1);
          revDraw();
        }),
        btn('SHOW: ' + { all: 'ALL', todo: 'TO DO', stale: 'STALE', drop: 'DROP' }[REV.show], () => {
          REV.show = { all: 'todo', todo: 'stale', stale: 'drop', drop: 'all' }[REV.show];
          REV.pg = 0;
          revDraw();
        })
      ),
      row(
        btn('📋 COPY FOR PROMPT', () => revCopy(revPromptText(), t => (say.textContent = t)), 'gold'),
        btn('COPY TEXT', () => revCopy(revPlainText(), t => (say.textContent = t))),
        btn('DONE', closeSheet)
      ),
      say
    );
  });
}
function revItemView(b, say) {
  const Q = revQueue(),
    i = Q.findIndex(q => q.id === REV.item),
    x = Q[i];
  if (!x) {
    REV.item = null;
    return revDraw();
  }
  const R = revLoad(),
    r = R[x.id] || {},
    A = revStore(REV_AUTO)[x.id],
    put = o => {
      const R2 = revLoad();
      R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
      revSave(R2);
    },
    on = (el0, b0) => (b0 && el0.classList.add('on'), el0);
  b.append(
    el('p', 'revname', x.name),
    el('p', 'revid', x.id + (A ? ' · auto ' + A.s.toFixed(2) : '') + (revStale(r) ? ' · ⚠ stale (v' + r.v + ')' : ''))
  );
  /* play */
  const playing = S.playing && REV.playing === x.id;
  if (x.kind === 'sound') {
    const ab = REV.ab && REV.ab.id === x.id ? REV.ab : null;
    b.append(
      row(
        on(
          btn('▶ A', () => (playing ? revSwap(x, 'A') : revPlay(x, 'A')) || setTimeout(revDraw, 150)),
          playing && REV.mode === 'A'
        ),
        on(
          btn('▶ B', () => (playing ? revSwap(x, 'B') : revPlay(x, 'B')) || setTimeout(revDraw, 150)),
          playing && REV.mode === 'B'
        ),
        btn('■', () => revFadeStop(revDraw))
      ),
      el('p', 'minehint', 'Blind: one side is ' + x.name + ", the other the groove's own sound. Which is better?"),
      row(
        ...['A', 'B', 'SAME'].map(v =>
          on(
            btn(v === 'SAME' ? 'SAME' : v + ' BETTER', () => {
              if (!ab) return (say.textContent = 'Play A and B first.');
              const candSide = ab.aIsCand ? 'A' : 'B',
                res = v === 'SAME' ? 'same' : v === candSide ? 'won' : 'lost';
              ab.voted = v;
              put({ ab: res, abRef: ab.ref });
              say.textContent = candSide + ' was ' + x.name + ': it ' + (res === 'same' ? 'tied' : res) + '.';
              setTimeout(revDraw, 900);
            }),
            ab && ab.voted === v
          )
        )
      )
    );
  } else
    b.append(
      row(
        on(
          btn(x.kind === 'pack' ? '▶ PLAY' : '▶ IN THE GROOVE', () => (revPlay(x, 'ctx'), setTimeout(revDraw, 150))),
          playing && REV.mode === 'ctx'
        ),
        ...(x.kind === 'pattern' && REV_PARTS.includes(x.part)
          ? [
              on(
                btn('▶ SOLO', () => (revPlay(x, 'solo'), setTimeout(revDraw, 150))),
                playing && REV.mode === 'solo'
              )
            ]
          : []),
        btn('■', () => revFadeStop(revDraw))
      )
    );
  /* rate */
  const keep = async () => {
    put({ r: 'KEEP' });
    if (x.kind === 'pattern' || x.kind === 'groove') {
      say.textContent = 'Scoring...';
      const was = S.playing && REV.playing === x.id;
      await revFadeStop();
      await revScore(x);
      revDraw();
      if (was) revPlay(x, REV.mode || 'ctx');
    } else revDraw();
  };
  b.append(
    row(
      ...['KEEP', 'MAYBE', 'DROP'].map(v =>
        on(
          btn(v, () => {
            if (v === 'KEEP') return keep();
            put({ r: v });
            revDraw();
          }),
          r.r === v
        )
      )
    ),
    row(
      ...[1, 2, 3, 4, 5].map(n =>
        on(
          btn(n + '★', () => {
            put({ st: r.st === n ? 0 : n });
            revDraw();
          }),
          r.st === n
        )
      )
    )
  );
  const cm = el('textarea', 'revcm');
  cm.rows = 3;
  cm.maxLength = 300;
  cm.placeholder = 'Comment: why (1 to 3 lines)';
  cm.value = r.c || '';
  cm.addEventListener('change', () => put({ c: cm.value.trim() }));
  const nt = el('input', 'revnt');
  nt.maxLength = 80;
  nt.placeholder = 'One-line note (what to change)';
  nt.value = r.n || '';
  nt.addEventListener('change', () => put({ n: nt.value.trim() }));
  b.append(cm, nt);
  /* move on */
  const L = revFiltered(),
    k = L.findIndex(q => q.id === x.id),
    go = d => {
      const y = L[k + d];
      if (!y) return;
      REV.item = y.id;
      REV.ab = null;
      revFadeStop(revDraw);
    };
  b.append(
    row(
      btn('◂ LIST', () => {
        REV.item = null;
        revFadeStop(revDraw);
      }),
      btn('◀', () => go(-1)),
      btn('▶', () => go(1)),
      ...(x.kind === 'pattern' || x.kind === 'groove'
        ? [
            btn('SCORE', async () => {
              say.textContent = 'Scoring...';
              await revFadeStop();
              await revScore(x);
              revDraw();
            })
          ]
        : []),
      btn('DONE', closeSheet)
    ),
    say
  );
}
