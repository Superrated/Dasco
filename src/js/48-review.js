/* v1.494 REVIEW simplified (Wim): one preview, 1-5 stars, one comment. No blind A/B, KEEP/MAYBE/DROP, note or SCORE on screen;
   stars also set the old r field (4-5 KEEP, 3 MAYBE, 1-2 DROP) so saved ratings, TO DO and COPY FOR PROMPT keep working.
   Sound and pattern previews are stripped to drums + bass + the part itself; song moves default to a stripped, looping
   preview around the move (drums + bass + the part the move is about) with a MOVE IN / NOW cue, FULL hears the whole song.
   ---------- v1.480 REVIEW (dev, MENU): one place to judge every sound, every pattern, every pack section and your saved grooves ----------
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
  /* v1.481 Wim: rate by ear only what the scorer can not judge: HOOK SOUNDS, full GROOVES, the SONG MOVES, and REPORTS. ALL keeps everything */
  REV_KINDS = [
    ['hook', 'HOOK SOUNDS'],
    ['hookcards', 'HOOK CARDS'], /* v1.604 Wim rate hook cards */
    ['newcards', 'NEW CARDS'], /* v1.612 only rewrites */
    ['groove', 'GROOVES'],
    ['song', 'SONG MOVES'],
    ['report', 'REPORTS'],
    ['all', 'ALL']
  ],
  REV_ALLK = [
    ['sound', 'SOUNDS'],
    ['pattern', 'PATTERNS'],
    ['pack', 'PACKS']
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
/* v1.481 a rating comes back only when the thing itself changed: its fingerprint (the sound's settings and level, the test groove's
   cards, the saved groove) differs from the one it was rated with. No fingerprint (patterns, packs, song moves): it stays */
const revHash = v => {
  const t = JSON.stringify(v) || '';
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0;
  return h.toString(36);
};
function revFp(x) {
  if (!x) return null;
  if (x.kind === 'sound')
    return revHash([
      (SOUNDS[x.part] || []).find(q => q[0] === x.sid),
      (TRIM[x.part] || {})[x.sid],
      x.part === 'lead' ? HOOK2[x.sid] : x.part === 'hstr' ? [STRP[x.sid], STR_LV[x.sid]] : null
    ]);
  if (x.kind === 'groove') return x.groove ? revHash(x.groove.s) : (REV && REV.gfp && REV.gfp[x.id]) || null;
  return null;
}
const revStale = (r, x) => {
  if (!r || !r.r || !r.fp) return false;
  const f = x ? revFp(x) : null;
  return !!f && f !== r.fp;
};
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
  for (let i = 1; i <= 25; i++) /* v1.539 Wim: 25 test grooves is enough */
    Q.push({
      id: 'groove:test-' + String(i).padStart(2, '0'),
      kind: 'groove',
      part: 'groove',
      name: 'TEST GROOVE ' + i,
      test: i
    });
  try {
    crateList().forEach(g =>
      Q.push({ id: 'groove:' + g.name, kind: 'groove', part: 'groove', name: g.name, groove: g })
    );
  } catch (e) {
    quiet(e);
  }
  revSongMoves().forEach(m => Q.push(m));
  Object.entries(revLoad())
    .filter(([id]) => id.startsWith('report:'))
    .forEach(([id, r]) =>
      Q.push({ id, kind: 'report', part: 'report', name: (r.c || 'report').split('\n')[0].slice(0, 40), rep: r })
    );
  return Q;
}
/* v1.481 the focus a tab shows: HOOK SOUNDS are the hook's sound items */
const revInKind = (x, k) => (k === 'hook' ? x.kind === 'sound' && x.part === 'lead' : k === 'hookcards' ? x.kind === 'pattern' && x.part === 'lead' : k === 'newcards' ? x.kind === 'pattern' && x.part === 'lead' && /EARLY|SOFT|SPARSE|WARM|STRAIGHT|FIT|SPACE$|WHISTLE SOFT|VOCAL HOOK 2|SHADOW|BASS STAIRS|BASS MIRROR|OCTAVE SHADOW|BASS CALL HIGH|BASS RIDE|BASS SING|BASS ANSWER HIGH/.test(x.name || '') : x.kind === k);
/* v1.481 SONG MOVES: every move the packs use, once (the first pack that has it), played where it happens in that pack's song */
const REV_MOVE = {
  fill: ['FILL', ['at a block end', 'inside a block']],
  build: ['BUILD-UP', ['into the HOOK', 'into the PEAK']],
  drop: ['LANDING', ['on the HOOK', 'on the PEAK']],
  down: ['WAY DOWN', ['into the BREAK', 'into the OUTRO']],
  brk: ['BREAK', ['']],
  mid: ['MID-BLOCK', ['']],
  sig: ['SIGNATURE', ['']]
};
function revSongMoves() {
  const seen = new Set(),
    out = [];
  PACKS.forEach(pk =>
    Object.keys(REV_MOVE).forEach(f => {
      const v = pk[f];
      if (v == null) return;
      (Array.isArray(v) ? v : [v]).forEach((m, i) => {
        if (typeof m !== 'string' || m === 'none' || seen.has(f + ':' + m)) return;
        seen.add(f + ':' + m);
        const [lab, where] = REV_MOVE[f];
        out.push({
          id: 'song:' + f + ':' + m,
          kind: 'song',
          part: f,
          name: lab + ' · ' + m + (where[i] ? ' (' + where[i] + ')' : '') + ' · ' + pk.n,
          pack: pk,
          f,
          i,
          mv: m
        });
      });
    })
  );
  return out;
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
let DEAL_INHERIT_OLD = false;
function revDeal(seed, pk, human) {
  revNeutral();
  /* v1.860 REPEATABLE DEALS (Claude): a seeded deal used to inherit who/what came before — the previous groove's
     key and scale (vibePick weighs the progression in S.scale; dealKeys offers the current key/scale first), the
     recently-shown cards (S.dealSeen), the player's own picks and stars (pickPersonal), the keys sound families dealt
     lately (keysFamLast), the guitar's last shape (gtrLast) and the parts not dealt yet (early parts were scored for
     fit against the previous / random startup groove). So the same seed dealt different grooves. The deal now
     starts from one fixed key and scale with every part empty and those memories neutral, and puts them back
     after; the seeded draws are unchanged. DEAL_INHERIT_OLD restores the inheriting deal. */
  const seen0 = S.dealSeen,
    pers0 = pickPersonal,
    fam0 = keysFamLast;
  if (!DEAL_INHERIT_OLD) {
    S.key = 0;
    S.scale = 'aeolian';
    try {
      applyScale();
    } catch (e) {
      quiet(e);
    }
    S.dealSeen = {};
    pickPersonal = () => 0;
    keysFamLast = [];
    REV_PARTS.forEach(q => {
      const P = S.players[q];
      if (P) P.pat = new Array(64).fill(null);
      try {
        dropCache(q);
      } catch (e) {
        quiet(e);
      }
    });
    if (typeof SOUNDING !== 'undefined') SOUNDING.length = 0;
    gtrLast = null;
  }
  const r0 = Math.random;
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
      const D = dealFit(q);
      applyCard(D[0]); /* v1.505 the test deal picks the FIRST card, like a beginner: since v1.503 that is the best coherent choice, so the render measures the experience people actually get (human kept for callers) */
    });
    S.walk.step = WALK.length - 1;
  } finally {
    Math.random = r0;
    if (!DEAL_INHERIT_OLD) {
      S.dealSeen = seen0;
      pickPersonal = pers0;
      keysFamLast = fam0;
    }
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

/* v1.494 stripped preview: only these parts play, so the thing being judged can be heard */
function revKeepOnly(parts) {
  REV_PARTS.forEach(p => (S.players[p].mute = !parts.includes(p)));
}
function revStripParts(x) {
  const mv = String(x.mv || x.sec || '').toLowerCase();
  const focus = /string/.test(mv)
    ? 'hstr'
    : /chord|stab|seq/.test(mv)
      ? 'keys'
      : /conga|cowbell/.test(mv)
        ? 'perc'
        : /bass/.test(mv)
          ? 'bass'
          : 'lead';
  return [...new Set(['drums', 'bass', focus])];
}
const revStrip = x => revKeepOnly(revStripParts(x));
/* v1.494 where the move lands, as an absolute bar in the song order (null: no single moment, e.g. a whole break) */
function revMoveAt(x) {
  const [i, bar] = revPackStart(x);
  if (x.kind === 'song') {
    if (['build', 'drop', 'down', 'sig'].includes(x.f)) return (i + 1) * 8;
    if (x.f === 'fill') return i * 8 + (x.i ? 3 : 7);
    if (x.f === 'mid') return i * 8 + 4;
    return null;
  }
  if (x.kind === 'pack') {
    if (x.sec === 'buildup' || x.sec === 'landing') return (i + 1) * 8;
    if (x.sec === 'fills') return i * 8 + 7;
  }
  return null;
}
/* set the groove up for an item (does not start it). mode: 'ctx' (in the groove), 'solo', 'A' / 'B' (sound A/B) */
function revSetup(x, mode) {
  S.revOrder = null;
  S.revShort = false;
  if (x.kind === 'groove' && x.test) {
    /* a fixed test groove: dealt the way you pick (one of the four cards, at random), seeded, so it is the same groove every time */
    revDeal(9000 + x.test * 131, PACKS[x.test % PACKS.length], true);
    REV.gfp = REV.gfp || {};
    REV.gfp[x.id] = revHash(REV_PARTS.map(q => [(S.walk.cur[q] || {}).title, sndId(q)]).concat([S.bpm, S.key, S.pack]));
    return;
  }
  if (x.kind === 'groove') {
    grooveApply({ s: x.groove.s, name: x.groove.name });
    S.voxSilent = false;
    return;
  }
  if (x.kind === 'report') {
    if (x.rep && x.rep.snap) grooveApply({ s: x.rep.snap, name: 'report' });
    S.voxSilent = false;
    return;
  }
  if (x.kind === 'song') {
    revDeal(revSeed(x.id), x.pack);
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    if (mode === 'strip') revStrip(x);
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
    const cand = mode === 'ctx' || mode === 'full' || mode === 'solo' ? true : mode === 'B' ? !REV.ab.aIsCand : REV.ab.aIsCand;
    setSnd(x.part, cand ? x.sid : REV.ab.ref);
    if (typeof setDrive === 'function') setDrive(x.part);
    if (mode === 'solo') S.solo = x.part;
    if (mode === 'ctx') revKeepOnly(['drums', 'bass', x.part]);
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
    if (mode === 'ctx' && x.part !== 'key') revKeepOnly(['drums', 'bass', x.fl ? x.fl[0] : x.part]);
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
    if (mode === 'strip') revStrip(x);
  }
}
/* where a pack item starts in the song: [block position, bar in the block] */
function revPackStart(x) {
  const O = songOrder(),
    at = id => O.findIndex(k => BLOCKS[k] && BLOCKS[k].id === id),
    before = i => Math.max(0, i - 1),
    nth = (id, n) => {
      let c = 0;
      for (let k = 0; k < O.length; k++) if (BLOCKS[O[k]] && BLOCKS[O[k]].id === id && ++c === n) return k;
      return -1;
    };
  if (x.kind === 'song') {
    const f = x.f,
      i = x.i,
      pre = k => [before(k), 4];
    if (f === 'build' || f === 'drop')
      return pre(i ? (at('peak') > 0 ? at('peak') : at('hook')) : at('hook') > 0 ? at('hook') : at('peak'));
    if (f === 'down') return pre(i ? at('outro') : at('break'));
    if (f === 'brk') return [Math.max(0, at('break')), 0];
    if (f === 'fill') return [Math.max(0, at('hook')), i ? 1 : 4];
    if (f === 'mid') return [Math.max(0, nth('hook', 2) >= 0 ? nth('hook', 2) : at('hook')), 2];
    if (f === 'sig') return pre(nth('peak', 2) >= 0 ? nth('peak', 2) : at('peak'));
  }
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
    if (x.kind === 'pack' || x.kind === 'song') {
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
  if (typeof tnResetAB === 'function') tnResetAB(); /* TONIGHT A/B flags never leak into the app */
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
  const N = await revPlanNotes(() => revSetup(x, 'full'));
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
    revReportLines() +
    'Not rated yet: ' +
    (L.length - done.length) +
    ' items.\n' +
    'DROP = candidate for removal or rework. A big delta means the scorer and the ears disagree: a scorer blind spot or a hidden gem, check both.'
  );
}
function revReportLines() {
  const R = revLoad(),
    L = Object.entries(R)
      .filter(([id]) => id.startsWith('report:'))
      .sort((a, b) => (a[1].status === 'FIXED') - (b[1].status === 'FIXED') || b[0].localeCompare(a[0]));
  if (!L.length) return '';
  return (
    'Reports (problems noticed while playing), open first: id | status | what went wrong | phone, engine and groove | errors | dev note.\n' +
    L.map(([id, r]) => {
      const I = (r.info || '').split('\n');
      return [
        id,
        r.status || 'OPEN',
        (r.c || '').replace(/\s*\n\s*/g, ' / '),
        I.slice(1, 5).join('; '),
        I.slice(6).join(' ').trim() || 'none',
        r.dev || ''
      ].join(' | ');
    }).join('\n') +
    '\n'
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
  const R = revLoad(),
    k = REV.kind === 'all' ? REV.sub : REV.kind;
  const L = revQueue().filter(x => {
    if (!revInKind(x, k)) return false;
    if (REV.kind === 'all' && (k === 'sound' || k === 'pattern') && REV.part && x.part !== REV.part) return false;
    const r = R[x.id];
    if (REV.show === 'todo') return x.kind === 'report' ? (r || {}).status !== 'FIXED' : !r || !r.r || revStale(r, x);
    if (REV.show === 'stale') return r && revStale(r, x);
    if (REV.show === 'drop') return r && r.r === 'DROP';
    return true;
  });
  /* reports: open ones first, the newest first */
  if (k === 'report')
    L.sort(
      (a, b) => ((R[a.id] || {}).status === 'FIXED') - ((R[b.id] || {}).status === 'FIXED') || b.id.localeCompare(a.id)
    );
  return L;
}
/* what is left to do in the four tabs that count (rated means: rated, and not changed since) */
function revCover(Q, R) {
  const F = Q.filter(x => ['hook', 'groove', 'song'].some(k => revInKind(x, k))),
    ok = F.filter(x => R[x.id] && R[x.id].r && !revStale(R[x.id], x)).length,
    open = Q.filter(x => x.kind === 'report' && (R[x.id] || {}).status !== 'FIXED').length;
  return (
    ok +
    '/' +
    F.length +
    ' rated (hook sounds, grooves, song moves)' +
    (open ? ' · ' + open + ' open report' + (open > 1 ? 's' : '') : '')
  );
}
function reviewSheet(part) {
  ensureAudio();
  if (!REV || !REV.open) {
    REV = {
      open: true,
      take: revTake(),
      kind: part === 'lead' ? 'hook' : part && REV_PARTS.includes(part) ? 'all' : 'hook',
      sub: 'pattern',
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
  try { revDraw(); } catch (e) { sheet(b => b.append(el('h2', '', 'REVIEW ERROR'), el('p', '', String(e && e.message || e)))); } /* v1.598 surface review error */
}
function revDraw() {
  if (REV && REV.cueTimer) clearInterval(REV.cueTimer);
  sheet(b => {
    b.classList.add('revbox');
    const R = revLoad(),
      Q = revQueue(),
      say = el('p', 'revsay', '');
    b.append(el('h2', '', 'REVIEW'), el('p', 'revcov', revCover(Q, R)));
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
    if (REV.kind === 'all') {
      const subs = el('div', 'revchips');
      REV_ALLK.forEach(([k, n]) => {
        const x = btn(n, () => {
          REV.sub = k;
          REV.pg = 0;
          revDraw();
        });
        if (REV.sub === k) x.classList.add('on');
        subs.append(x);
      });
      b.append(subs);
    }
    if (REV.kind === 'all' && (REV.sub === 'sound' || REV.sub === 'pattern')) {
      const parts = el('div', 'revchips revparts');
      (REV.sub === 'pattern' ? ['key', ...REV_PARTS, 'flour'] : REV_PARTS).forEach(p => {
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
        it = el(
          'button',
          'revitem' + (r.st >= 4 ? ' rkeep' : r.st === 3 ? ' rmaybe' : r.st ? ' rdrop' : x.kind === 'report' && r.status !== 'FIXED' ? ' rdrop' : '')
        );
      it.append(
        el(
          'b',
          '',
          x.name
            .split(' · ')
            .slice(0, x.kind === 'song' ? 2 : 1)
            .join(' · ')
            .slice(0, 34)
        ),
        el(
          'small',
          '',
          [
            r.st ? '★'.repeat(r.st) : x.kind === 'report' ? '' : 'to do',
            r.c ? '💬' : '',
            revStale(r, x) ? '⚠ changed' : '',
            x.kind === 'report' ? (r.status === 'FIXED' ? 'fixed' : 'OPEN') : ''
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
        btn(REV.show === 'todo' ? 'SHOW: TO DO' : 'SHOW: ALL', () => {
          REV.show = REV.show === 'todo' ? 'all' : 'todo';
          REV.pg = 0;
          revDraw();
        })
      ),
      row(
        btn('📋 COPY FOR PROMPT', () => revCopy(revPromptText(), t => (say.textContent = t)), 'gold'),
        btn('DONE', closeSheet)
      ),
      /* v1.530 CLEAR RATINGS (two-tap): fresh ears after big changes; ratings live only in this browser */
      row(
        btn(REV.clearArm ? '⚠ TAP AGAIN TO CLEAR ALL RATINGS' : 'CLEAR RATINGS', () => {
          if (!REV.clearArm) {
            REV.clearArm = 1;
            return revDraw();
          }
          REV.clearArm = 0;
          try {
            localStorage.removeItem(REV_KEY);
          } catch (e) {
            quiet(e);
          }
          say.textContent = 'Ratings cleared.';
          revDraw();
        })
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
  if (x.kind === 'report') return revReportView(b, say, x);
  const R = revLoad(),
    r = R[x.id] || {},
    put = o => {
      const R2 = revLoad();
      R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now(), fp: revFp(x) || (R2[x.id] || {}).fp };
      revSave(R2);
    },
    on = (el0, b0) => (b0 && el0.classList.add('on'), el0),
    playing = S.playing && REV.playing === x.id,
    song = x.kind === 'song' || x.kind === 'pack',
    hint =
      x.kind === 'sound'
        ? 'Preview: ' + REV_PNAME[x.part].toLowerCase() + ' over drums and bass, nothing else.'
        : x.kind === 'groove'
          ? 'Preview: the whole groove.'
          : song
            ? 'STRIPPED: drums, bass and the part the move is about, looping round the move. FULL: the whole song.'
            : 'Preview: the part over drums and bass, nothing else.';
  b.append(el('p', 'revname', x.name), el('p', 'minehint', hint));
  if (revStale(r, x)) b.append(el('p', 'revid', '⚠ changed since you rated it (v' + r.v + ')'));
  /* play: one preview (song moves: stripped or full) */
  const playRow = el('div', 'frow revplay');
  if (song) {
    playRow.append(
      on(
        btn('▶ STRIPPED', () => (revPlay(x, 'strip'), setTimeout(revDraw, 150))),
        playing && REV.mode === 'strip'
      ),
      on(btn('▶ FULL', () => (revPlay(x, 'ctx'), setTimeout(revDraw, 150))), playing && REV.mode === 'ctx'),
      btn('■', () => revFadeStop(revDraw))
    );
  } else {
    playRow.append(
      on(btn('▶ PLAY', () => (revPlay(x, 'ctx'), setTimeout(revDraw, 150))), playing),
      btn('■', () => revFadeStop(revDraw))
    );
  }
  const cue = el('p', 'revcue', playing && song ? 'Listen for the change…' : '');
  b.append(playRow, cue);
  /* v1.494 cue + loop: say when the move lands, and play the transition again 2 bars after it */
  if (song && playing) {
    const at = revMoveAt(x);
    if (at != null)
      REV.cueTimer = setInterval(() => {
        if (!REV.open || REV.item !== x.id || REV.playing !== x.id || !S.playing || !cue.isConnected)
          return clearInterval(REV.cueTimer);
        const total = songOrder().length * 8,
          cur = (S.songPos || 0) * 8 + (S.pbar || 0),
          to = (((at - cur) % total) + total) % total,
          past = (((cur - at) % total) + total) % total;
        cue.textContent =
          to === 0 ? '▶ NOW — that is the move' : to <= 4 ? 'Move in ' + to + (to === 1 ? ' bar…' : ' bars…') : 'Listen for the change…';
        if (past >= 2 && past < 16 && Date.now() - (REV.loopAt || 0) > 4000) {
          REV.loopAt = Date.now();
          revPlay(x, REV.mode || 'strip');
        }
      }, 250);
  }
  /* rate: stars only (they also set the old r field, so TO DO and COPY FOR PROMPT keep working) */
  const starRow = el('div', 'frow revstars');
  [1, 2, 3, 4, 5].forEach(n =>
    starRow.append(
      on(
        btn(n + '★', () => {
          const st = r.st === n ? 0 : n;
          put({ st, r: st >= 4 ? 'KEEP' : st === 3 ? 'MAYBE' : st ? 'DROP' : null });
          /* v1.524 rating flows: tap a star, next item plays itself. Comment first if you want one. */
          if (st) {
            const L2 = revFiltered(),
              k2 = L2.findIndex(q => q.id === x.id),
              y = L2[k2 + 1];
            if (y) {
              REV.item = y.id;
              REV.ab = null;
              revFadeStop(() => {
                revDraw();
                revPlay(y, y.kind === 'pack' ? 'strip' : 'ctx');
                setTimeout(revDraw, 200);
              });
              return;
            }
          }
          revDraw();
        }),
        r.st >= n
      )
    )
  );
  b.append(starRow);
  const cm = el('textarea', 'revcm');
  cm.rows = 3;
  cm.maxLength = 300;
  cm.placeholder = 'Comment (saved as you type)';
  cm.value = r.c || '';
  cm.addEventListener('input', () => put({ c: cm.value.trim() }));
  b.append(cm);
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
  const nav = row(
      btn('◂ LIST', () => {
        REV.item = null;
        revFadeStop(revDraw);
      }),
      btn('◀', () => go(-1)),
      btn('NEXT ▸', () => go(1)),
      btn('DONE', closeSheet)
    );
  nav.classList.add('revnav');
  b.append(nav, say);
}


/* v1.495 RENDER 50 LOOPS (dev, MENU): the 50 test grooves as 8-bar MIDI files in one zip, to send for note analysis.
   Each groove is dealt like a person picks (revDeal human: a card chosen from the fit cards, pack rotating), then planned
   offline with revPlanNotes (the same planner REVIEW's auto score uses), so no audio is rendered and it stays fast.
   The groove you had is put back after every loop. info.txt lists pack, tempo, key and the card on every part. */
function devLoopsSheet() {
  sheet(b => {
    b.classList.add('revbox');
    const say = el('p', 'revsay', '50 grooves, 8 bars each, one MIDI file per groove (a track per part) plus info.txt, in one zip.');
    const go = btn(
      '🎹 RENDER 50 LOOPS',
      async () => {
        go.disabled = true;
        const hadRev = REV;
        if (!REV) REV = { open: false };
        const files = [],
          lines = ['Disco Dasco v' + VERSION + ' · 50 test grooves · 8 bars each · ' + new Date().toISOString().slice(0, 10), ''];
        try {
          for (let i = 1; i <= 50; i++) {
            say.textContent = 'Rendering groove ' + i + ' of 50…';
            await new Promise(r => setTimeout(r, 30));
            const x = { id: 'groove:test-' + String(i).padStart(2, '0'), kind: 'groove', part: 'groove', name: 'TEST GROOVE ' + i, test: i };
            let info = null;
            const N = await revPlanNotes(() => {
              revSetup(x, 'ctx');
              info = {
                pack: curPack() ? curPack().n : '-',
                packId: S.pack || '-',
                bpm: S.bpm,
                key: keyLabel(),
                scale: S.scale,
                swing: Math.round(swing() * 100),
                slots: (S.slots || []).slice(),
                cards: REV_PARTS.map(p => {
                  const c = S.walk.cur[p] || {};
                  const snd = (SOUNDS[p] || []).find(q => q[0] === sndId(p));
                  return REV_PNAME[p] + ': ' + (c.title || '-') + (snd ? ' / ' + snd[1] : '');
                })
              };
            });
            if (!N || !info) throw new Error('groove ' + i + ' did not plan');
            const name = String(i).padStart(2, '0') + '-' + info.packId + '-' + info.bpm + 'bpm.mid';
            const mid = new Uint8Array(await makeMidi(N.ev, N.t0, info.bpm, []).arrayBuffer());
            files.push(fileOf(name, mid));
            lines.push(
              name + ' · ' + info.pack + ' · ' + info.bpm + ' BPM · ' + info.key + ' · ' + info.scale + ' · swing ' + info.swing + ' · chords [' + info.slots.join(',') + '] · ' + N.ev.length + ' notes',
              ...info.cards.map(c => '  ' + c),
              ''
            );
          }
          files.push(fileOf('info.txt', new TextEncoder().encode(lines.join('\n'))));
          const zip = makeZipParts(files),
            zname = 'disco-dasco-50-loops-v' + VERSION + '.zip';
          say.textContent = 'Ready: ' + zname + ' (' + Math.round(zip.size / 1024) + ' KB). Save it and send it over.';
          b.append(
            btn(
              '⬇ SAVE ZIP',
              async () => {
                try {
                  await saveFile(zip, zname);
                  say.textContent = 'Saved ' + zname;
                } catch (e) {
                  say.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.';
                }
              },
              'gold'
            ),
            btn('SHARE ZIP', async () => {
              try {
                const f = new File([zip], zname, { type: 'application/zip' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Disco Dasco 50 loops' });
                else say.textContent = 'Sharing files is not possible in this browser. Use SAVE ZIP.';
              } catch (e) {
                if (!e || e.name !== 'AbortError') say.textContent = 'Could not share here. Use SAVE ZIP.';
              }
            })
          );
        } catch (e) {
          say.textContent = 'Rendering stopped: ' + ((e && e.message) || e);
          go.disabled = false;
        } finally {
          REV = hadRev;
        }
      },
      'gold'
    );
    b.append(el('h2', '', 'RENDER 50 LOOPS'), say, go, row(btn('CLOSE', closeSheet)));
  });
}


/* v1.506 RENDER 10 WAV GROOVES (dev, MENU): ten dealt 8-bar grooves as WAV mixes plus info.txt, for audio
   analysis (the MIDI renders cannot show balance, masking or tone). First card each part, pack rotating. */
function devWavSheet() {
  sheet(b => {
    b.classList.add('revbox');
    const say = el('p', 'revsay', '10 grooves, 8 bars each, WAV mix per groove plus info.txt, in one zip. Takes a while: real audio rendering.');
    const go = btn(
      '🔊 RENDER 10 WAV GROOVES',
      async () => {
        go.disabled = true;
        const hadRev = REV;
        if (!REV) REV = { open: false };
        const keep = revTake();
        const files = [],
          lines = ['Disco Dasco v' + VERSION + ' · 10 WAV grooves · 8 bars each · ' + new Date().toISOString().slice(0, 10), ''];
        try {
          for (let i = 1; i <= 10; i++) {
            const pk = PACKS[(i - 1) % PACKS.length];
            say.textContent = 'Rendering groove ' + i + ' of 10 (' + pk.n + ')…';
            await new Promise(r => setTimeout(r, 30));
            revDeal(11000 + i * 131, pk, true);
            S.mode = 'walk';
            S.plan = null;
            const info = {
              pack: pk.n, packId: pk.id, bpm: S.bpm, key: keyLabel(), scale: S.scale,
              swing: Math.round(swing() * 100), slots: (S.slots || []).slice(),
              cards: REV_PARTS.map(p => {
                const c = S.walk.cur[p] || {};
                const snd = (SOUNDS[p] || []).find(q => q[0] === sndId(p));
                return REV_PNAME[p] + ': ' + (c.title || '-') + (snd ? ' / ' + snd[1] : '');
              })
            };
            const R = await exportFast('devloop');
            if (!R || !R.taps || !R.taps[0]) throw new Error('groove ' + i + ' did not render');
            const name = String(i).padStart(2, '0') + '-' + info.packId + '-' + info.bpm + 'bpm.wav';
            files.push(R.taps[0][1].file(name));
            lines.push(
              name + ' · ' + info.pack + ' · ' + info.bpm + ' BPM · ' + info.key + ' · ' + info.scale + ' · swing ' + info.swing + ' · chords [' + info.slots.join(',') + ']',
              ...info.cards.map(c => '  ' + c),
              ''
            );
          }
          files.push(fileOf('info.txt', new TextEncoder().encode(lines.join('\n'))));
          const zip = makeZipParts(files),
            zname = 'disco-dasco-10-wav-grooves-v' + VERSION + '.zip';
          say.textContent = 'Ready: ' + zname + ' (' + Math.round(zip.size / 1024 / 1024 * 10) / 10 + ' MB). Save it and send it over.';
          b.append(
            btn('⬇ SAVE ZIP', async () => {
              try { await saveFile(zip, zname); say.textContent = 'Saved ' + zname; }
              catch (e) { say.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.'; }
            }, 'gold'),
            btn('SHARE ZIP', async () => {
              try {
                const f = new File([zip], zname, { type: 'application/zip' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Disco Dasco 10 WAV grooves' });
                else say.textContent = 'Sharing files is not possible in this browser. Use SAVE ZIP.';
              } catch (e) {
                if (!e || e.name !== 'AbortError') say.textContent = 'Could not share here. Use SAVE ZIP.';
              }
            })
          );
        } catch (e) {
          say.textContent = 'Rendering stopped: ' + ((e && e.message) || e);
          go.disabled = false;
        } finally {
          try { revGive(keep); } catch (e) { quiet(e); }
          REV = hadRev;
        }
      },
      'gold'
    );
    b.append(el('h2', '', 'RENDER 10 WAV GROOVES'), say, go, row(btn('CLOSE', closeSheet)));
  });
}

/* v1.512 RENDER ALL HOOK SOUNDS (dev, MENU): every hook sound as one short note + one long note (A5),
   concatenated into one WAV with a timestamp list, for sound analysis. Short enough to actually send. */
function devHookSheet() {
  sheet(b => {
    b.classList.add('revbox');
    const say = el('p', 'revsay', SOUNDS.lead.length + ' hook sounds: one short note + one long note each, one WAV plus timestamps.');
    const go = btn(
      '🎺 RENDER HOOK SOUNDS',
      async () => {
        go.disabled = true;
        const hadRev = REV;
        if (!REV) REV = { open: false };
        const keep = revTake();
        const pcm = [],
          lines = ['Disco Dasco v' + VERSION + ' · hook sounds · short + long note each · ' + new Date().toISOString().slice(0, 10), ''],
          SEC = 3;
        try {
          if (S.playing) stop();
          for (let i = 0; i < SOUNDS.lead.length; i++) {
            const [id, name] = SOUNDS.lead[i];
            say.textContent = 'Rendering ' + name + ' (' + (i + 1) + ' of ' + SOUNDS.lead.length + ')…';
            await new Promise(r => setTimeout(r, 10));
            try { dropMI(); } catch (e) { quiet(e); }
            try { if (ctx && !OFFCTX) ctx.close(); } catch (e) { quiet(e); }
            ctx = null;
            for (const k in M) delete M[k];
            OFFBUSY = true;
            OFFCTX = new OfflineAudioContext(2, 48000 * SEC, 48000);
            ensureAudio();
            await new Promise(r => setTimeout(r, 60));
            setSnd('lead', id);
            const tap = stemTap(M.out, 0, 48000, 48000 * SEC);
            leadNote(0.1, 72, 0.3, 0, {});
            leadNote(1.2, 72, 1.6, 0, {});
            await OFFCTX.startRendering();
            tap.stop();
            await Promise.race([tap.end, new Promise(r => setTimeout(r, 2000))]);
            tap.chunks.slice(1).forEach(c => pcm.push(c));
            OFFCTX = null;
            ctx = null;
            for (const k in M) delete M[k];
            const at = i * SEC,
              mm = Math.floor(at / 60),
              ss = String(Math.floor(at % 60)).padStart(2, '0');
            lines.push(mm + ':' + ss + '  ' + name + ' (' + id + ')');
          }
          OFFBUSY = false;
          try { ensureAudio(); } catch (e) { quiet(e); }
          const dataLen = pcm.reduce((a, c) => a + c.length, 0),
            head = new DataView(new ArrayBuffer(44)),
            w = (o, s) => { for (let i = 0; i < s.length; i++) head.setUint8(o + i, s.charCodeAt(i)); };
          w(0, 'RIFF'); head.setUint32(4, 36 + dataLen, true); w(8, 'WAVE'); w(12, 'fmt ');
          head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 2, true);
          head.setUint32(24, 48000, true); head.setUint32(28, 48000 * 4, true);
          head.setUint16(32, 4, true); head.setUint16(34, 16, true); w(36, 'data');
          head.setUint32(40, dataLen, true);
          const files = [
            fileOf('hook-sounds.wav', new Uint8Array(await new Blob([new Uint8Array(head.buffer), ...pcm]).arrayBuffer())) /* v1.515 a raw ArrayBuffer part lost the header sizes */,
            fileOf('info.txt', new TextEncoder().encode(lines.join('\n')))
          ];
          const zip = makeZipParts(files),
            zname = 'disco-dasco-hook-sounds-v' + VERSION + '.zip';
          say.textContent = 'Ready: ' + zname + ' (' + Math.round(zip.size / 1024 / 1024 * 10) / 10 + ' MB). Save it and send it over.';
          b.append(
            btn('⬇ SAVE ZIP', async () => {
              try { await saveFile(zip, zname); say.textContent = 'Saved ' + zname; }
              catch (e) { say.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.'; }
            }, 'gold'),
            btn('SHARE ZIP', async () => {
              try {
                const f = new File([zip], zname, { type: 'application/zip' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Disco Dasco hook sounds' });
                else say.textContent = 'Sharing files is not possible in this browser. Use SAVE ZIP.';
              } catch (e) {
                if (!e || e.name !== 'AbortError') say.textContent = 'Could not share here. Use SAVE ZIP.';
              }
            })
          );
        } catch (e) {
          say.textContent = 'Rendering stopped: ' + ((e && e.message) || e);
          go.disabled = false;
          OFFBUSY = false;
          try { ensureAudio(); } catch (err) { quiet(err); }
        } finally {
          try { revGive(keep); } catch (e) { quiet(e); }
          REV = hadRev;
        }
      },
      'gold'
    );
    b.append(el('h2', '', 'RENDER HOOK SOUNDS'), say, go, row(btn('CLOSE', closeSheet)));
  });
}

/* v1.498 RENDER PACK SONGS (dev, MENU): every pack's whole song (CLASSIC form, a dealt groove per pack) as one
   MIDI file per pack plus info.txt with the section order, to measure song coherence the way the 50 loops measure
   grooves: parts per section, density curve, transition stacks, hook presence. Planned offline, no audio rendered. */
function devSongsSheet() {
  sheet(b => {
    b.classList.add('revbox');
    const say = el('p', 'revsay', PACKS.length + ' packs, one whole song each (CLASSIC length), one MIDI file per pack plus info.txt, in one zip.');
    const go = btn(
      '🎼 RENDER PACK SONGS',
      async () => {
        go.disabled = true;
        const hadRev = REV;
        if (!REV) REV = { open: false };
        const files = [],
          lines = ['Disco Dasco v' + VERSION + ' · pack songs · CLASSIC form · ' + new Date().toISOString().slice(0, 10), ''];
        try {
          for (let i = 0; i < PACKS.length; i++) {
            const pk = PACKS[i];
            say.textContent = 'Rendering ' + pk.n + ' (' + (i + 1) + ' of ' + PACKS.length + ')…';
            await new Promise(r => setTimeout(r, 30));
            let info = null,
              bars = 0;
            const prep = () => {
              revDeal(7000 + i * 131, pk, true);
              S.mode = 'track';
              S.auto = true;
              S.form = 'classic';
              S.revOrder = null;
              S.revShort = false;
              const F = songOrder();
              bars = F.length * 8;
              S.jumpPos = 0;
              S.blk = F[0];
              S.songPos = 0;
              S.visits = {};
              S.curBar = null;
              S.plan = blockPlan(F[0], 0); /* v1.506 explicit: the v1.504 render had every section at full band, the plan never took */
              S.pbar = -1;
              info = {
                pack: pk.n,
                packId: pk.id,
                bpm: S.bpm,
                key: keyLabel(),
                scale: S.scale,
                swing: Math.round(swing() * 100),
                slots: (S.slots || []).slice(),
                order: F.map(k => (BLOCKS[k] ? BLOCKS[k].name : k)),
                cards: REV_PARTS.map(q => {
                  const c = S.walk.cur[q] || {};
                  const snd = (SOUNDS[q] || []).find(z => z[0] === sndId(q));
                  return REV_PNAME[q] + ': ' + (c.title || '-') + (snd ? ' / ' + snd[1] : '');
                })
              };
              try { buildBlocks(); } catch (e) { quiet(e); }
            };
            /* bars is only known after prep deals the pack, so plan in two passes: deal once to learn the length is
               wasteful; revPlanNotes takes a function-free bar count, so use the CLASSIC maximum and trim by order */
            const N = await revPlanNotes(prep, 21 * 8);
            if (!N || !info) throw new Error(pk.n + ' did not plan');
            const name = String(i + 1).padStart(2, '0') + '-' + info.packId + '-' + info.bpm + 'bpm-song.mid';
            const mid = new Uint8Array(await makeMidi(N.ev, N.t0, info.bpm, []).arrayBuffer());
            files.push(fileOf(name, mid));
            lines.push(
              name + ' · ' + info.pack + ' · ' + info.bpm + ' BPM · ' + info.key + ' · ' + info.scale + ' · swing ' + info.swing + ' · chords [' + info.slots.join(',') + '] · ' + bars + ' bars · ' + N.ev.length + ' notes',
              '  SECTIONS: ' + info.order.join(' > '),
              ...info.cards.map(c => '  ' + c),
              ''
            );
          }
          files.push(fileOf('info.txt', new TextEncoder().encode(lines.join('\n'))));
          const zip = makeZipParts(files),
            zname = 'disco-dasco-pack-songs-v' + VERSION + '.zip';
          say.textContent = 'Ready: ' + zname + ' (' + Math.round(zip.size / 1024) + ' KB). Save it and send it over.';
          b.append(
            btn('⬇ SAVE ZIP', async () => {
              try { await saveFile(zip, zname); say.textContent = 'Saved ' + zname; }
              catch (e) { say.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.'; }
            }, 'gold'),
            btn('SHARE ZIP', async () => {
              try {
                const f = new File([zip], zname, { type: 'application/zip' });
                if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Disco Dasco pack songs' });
                else say.textContent = 'Sharing files is not possible in this browser. Use SAVE ZIP.';
              } catch (e) { if (!e || e.name !== 'AbortError') say.textContent = 'Could not share here. Use SAVE ZIP.'; }
            })
          );
        } catch (e) {
          say.textContent = 'Rendering stopped: ' + ((e && e.message) || e);
          go.disabled = false;
        } finally {
          REV = hadRev;
        }
      },
      'gold'
    );
    b.append(el('h2', '', 'RENDER PACK SONGS'), say, go, row(btn('CLOSE', closeSheet)));
  });
}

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
    'DISCO DASCO v' + VERSION + ' · ' + new Date().toLocaleString(),
    'Phone: ' + phone,
    'Screen: ' + innerWidth + '×' + innerHeight + ' @' + (devicePixelRatio || 1).toFixed(1),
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

/* v1.481 🐞 REPORT feeds REVIEW (Wim): what went wrong, in your words, saved with the groove exactly as it was (so REVIEW can play it
   again), the phone, the engine and the last errors. It shows in REVIEW › REPORTS (open ones first), counts there until FIXED, and goes
   into COPY FOR PROMPT. COPY still copies it for the chat right away (every user has 🐞 REPORT; REVIEW is the dev side) */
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
            st.textContent = 'Saved. It is in REVIEW › REPORTS.';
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
function revReportView(b, say, x) {
  const R = revLoad(),
    r = R[x.id] || {},
    put = o => {
      const R2 = revLoad();
      R2[x.id] = { ...(R2[x.id] || {}), ...o };
      revSave(R2);
    },
    playing = S.playing && REV.playing === x.id;
  b.append(
    el('p', 'revname', r.c || '(no words)'),
    el('p', 'revid', (r.info || '').split('\n').slice(0, 5).join(' · '))
  );
  b.append(
    row(
      ...(r.snap
        ? [btn(playing ? '▶ PLAYING' : '▶ PLAY IT AGAIN', () => (revPlay(x, 'ctx'), setTimeout(revDraw, 150)))]
        : []),
      btn('■', () => revFadeStop(revDraw))
    ),
    row(
      ...['OPEN', 'FIXED'].map(v => {
        const q = btn(v, () => {
          put({ status: v, v: VERSION });
          revDraw();
        });
        if ((r.status || 'OPEN') === v) q.classList.add('on');
        return q;
      })
    )
  );
  const cm = el('textarea', 'revcm');
  cm.rows = 3;
  cm.placeholder = 'Dev note: what it was, what was done';
  cm.value = r.dev || '';
  cm.addEventListener('change', () => put({ dev: cm.value.trim() }));
  b.append(
    cm,
    row(
      btn('◂ LIST', () => {
        REV.item = null;
        revFadeStop(revDraw);
      }),
      btn('DONE', closeSheet)
    ),
    say
  );
}
