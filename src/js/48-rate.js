/* ---------- RATE: every step of the walk, its patterns and its sounds. KEEP / MAYBE / DROP, then copy everything into the chat ----------
   Ratings live in this browser (localStorage 'dd_rate_all'); the old bass-only ratings are carried over. */
const RATE_KEY = 'dd_rate_all',
  RATE_OLD = 'dd_rate_bass';
const RATE_STEPS = ['today', 'key', 'drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr', 'song', 'groove', 'songs', 'flour'];
/* v1.135 GROOVES: 30 fixed test grooves, rated 2-10, so the groove score can learn what great means to Wim */
const RATE_GROOVES = 'dd_rate_grooves';
/* v1.163 Wim: start the ratings from scratch (the earlier ones were made with the preview bugs). Runs once per browser */
try {
  if (!localStorage.getItem('dd_rate_wiped1')) {
    ['dd_rate_all', 'dd_rate_bass', 'dd_rate_notes', 'dd_rate_grooves'].forEach(k => localStorage.removeItem(k));
    localStorage.setItem('dd_rate_wiped1', '1');
  }
} catch (e) {
  /* storage blocked: nothing to wipe */
}
/* v1.123 a note per item (what to change), kept next to the ratings and copied with them */
const RATE_NOTES = 'dd_rate_notes';
const rateNotes = () => {
  try {
    return JSON.parse(localStorage.getItem(RATE_NOTES) || '{}');
  } catch (e) {
    return {};
  }
};
const RATE_LABEL = {
  key: 'SCALE',
  drums: 'DRUMS',
  bass: 'BASS',
  keys: 'CHORDS',
  chank: 'GUITAR',
  perc: 'PERC',
  lead: 'HOOK',
  hstr: 'STRINGS',
  song: 'SONG',
  groove: 'GROOVES',
  songs: 'SONGS',
  flour: 'FLOURISH',
  today: 'TODAY'
};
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
function rateLoad() {
  let R = {};
  try {
    R = JSON.parse(localStorage.getItem(RATE_KEY)) || {};
  } catch (e) {
    quiet(e);
  }
  try {
    const O = JSON.parse(localStorage.getItem(RATE_OLD)) || {};
    if (!R.__v182) for (const id in O) if (!R['bass/pat/' + id]) R['bass/pat/' + id] = O[id];
  } catch (e) {
    quiet(e);
  }
  return rateMigrate182(rateMigrate181(R));
}
/* v0.181: the bass library was rebuilt from Wim's ratings. Ratings of the lines that stayed move to their new numbers; the dropped lines' ratings go. */
const BASS_MAP_181 = {
  chic: { 1: 1, 2: 2, 4: 3, 5: 4, 6: 5 },
  funk: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 },
  octave: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6 },
  italo: { 1: 1, 2: 2, 3: 3 },
  one: { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 },
  moog: { 1: 1, 4: 2, 6: 3 },
  offbeat: { 1: 1, 2: 2 },
  dub: { 1: 1, 2: 2, 4: 3, 5: 4 },
  evolve: { 1: 1, 4: 2 }
};
function rateMigrate181(R) {
  if (R.__v181) return R;
  const O = {};
  for (const k in R) {
    const m = /^bass\/pat\/L-([a-z]+)-(\d+)$/.exec(k);
    if (!m) {
      if (/^bass\/pat\//.test(k)) continue;
      /* old candidate pools (A-, B-, C-, N-, R-) are not in the app any more */ if (
        /^drums\/pat\//.test(k) &&
        !DRUM_ALL.some(T => 'drums/pat/' + T.n === k)
      )
        continue;
      O[k] = R[k];
      continue;
    }
    const mp = BASS_MAP_181[m[1]];
    if (mp && mp[m[2]]) O['bass/pat/L-' + m[1] + '-' + mp[m[2]]] = R[k];
  }
  ['sync', 'organ'].forEach(x => delete O['bass/snd/' + x]);
  O.__v181 = 1;
  rateSave(O);
  return O;
}
/* v0.182: the old bass-only store kept putting the old candidate ratings back. It is emptied, and ratings of cards that left the app are cleared. */
function rateMigrate182(R) {
  if (R.__v182) return R;
  try {
    localStorage.removeItem(RATE_OLD);
  } catch (e) {
    quiet(e);
  }
  const O = {};
  for (const k in R) {
    if (/^bass\/pat\//.test(k) && !/^bass\/pat\/L-/.test(k)) continue;
    if (/^chank\/pat\//.test(k) && !GTR_NAMES.some(n => 'chank/pat/' + n === k)) continue;
    if (k === 'chank/snd/octave') continue;
    O[k] = R[k];
  }
  O.__v182 = 1;
  rateSave(O);
  return O;
}
function rateSave(R) {
  try {
    localStorage.setItem(RATE_KEY, JSON.stringify(R));
  } catch (e) {
    quiet(e);
  }
}
/* the things to rate for a step: patterns first, then sounds. Each item: id, name, use() */
/* v1.142 REVIEW SONGS: one short song per pack with all its sections and tricks, about 70 s each (every block plays its last 4 bars),
   so all packs fit in about 15 minutes. Same groove deal as the GROOVES step (seeded), rated 2-10, ✗ on any section or trick you dislike */
/* v1.158 THE FIX for "everything sounds bad to meh": the test grooves and songs were dealt ON TOP of your own groove. Your sampled loop
   (which can take over the chords or the hook), your vocals, your knob settings, FEEL offsets, pack knobs and song tricks all stayed on,
   so every test groove had the same foreign loop and settings mixed in. Now each one starts clean; DONE brings your groove back exactly. */
let rateFull = null;
function rateNeutral() {
  S.flForce = null;
  if (!rateFull) rateFull = { snap: snapshot(), smpOn: !!(S.smp && S.smp.on), name: S.loopName || '' };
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
  S.pkKn = {};
  S.blkSet = {};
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
function rateDeal(i, pk) {
  rateNeutral();
  const r0 = Math.random,
    info = { cards: {} };
  let s = 1000 + i * 7919;
  Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  try {
    if (S.playing) stop();
    S.mode = 'walk';
    S.plan = null;
    setPack(pk.id);
    info.pack = pk.id;
    /* v1.159 a different tempo and key for every test groove (it was always the first card: 100 BPM in your own key) */
    const bc = dealBpm();
    pickBpm(bc[Math.floor(Math.random() * bc.length)]);
    S.key = Math.floor(Math.random() * 12);
    const kc = dealKeys(),
      kp = kc[Math.floor(Math.random() * Math.min(3, kc.length))];
    pickKey(kp, true);
    info.bpm = S.bpm;
    info.key = kp.title;
    RATE_PARTS.forEach(q => {
      const c = dealFit(q)[0];
      applyCard(c);
      info.cards[q] = c.title + ' / ' + sndId(q);
    });
    S.walk.step = WALK.length - 1;
  } finally {
    Math.random = r0;
  }
  return info;
}
const revOrderFor = () => {
  const F = repOrder(packOrder(curPack(), 'radio')),
    out = [];
  /* every section once, the PEAK twice (the second time is where KEY UP and the big finish happen) */
  let pk = 0;
  F.forEach(k => {
    if (k === 6 ? ++pk > 2 : out.includes(k)) return;
    out.push(k);
  });
  return out;
};
function revSongParts(F, id) {
  const secs = [];
  F.forEach(k => {
    const n = BLOCKS[k].name;
    if (!secs.includes(n)) secs.push(n);
  });
  return secs.concat(packTags(id).filter(t => t !== 'PACK MOVES OFF'));
}
/* v1.209 FLOURISH review: each run or embellishment on its own, in a full test groove, at the end of every 4 bars
   (only that part plays it, the other parts are set to OFF). Rate it DROP / MAYBE / KEEP and say why in the note */
const RATE_FLOUR = [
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
/* v1.305 TODAY: the last things nobody has heard, about 10 minutes (~20 s an item):
   every riding pack's own ride on the PEAK, the 4 drops that were remade, 3 of the louder flourishes and NEW NOTES on 3 hooks */
function rateTodayPool() {
  const jump = blk => {
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    const F = songOrder(),
      at = F.indexOf(blk);
    songJump(at < 0 ? 0 : at, { bars: 8 });
  };
  /* only the packs that ride on the PEAK (house packs without a ride play open hats there instead) */
  const rides = PACKS.map((pk, i) => [pk, i])
    .filter(([pk]) => DRUM_DISCO[pk.id] || (PACK_A11[pk.id] || {}).ride)
    .map(([pk, i]) => ({
    id: 'today/pat/ride-' + pk.id,
    name: 'RIDE ON THE PEAK · ' + pk.n,
    use: () => {
      rateDeal(1000 + i, pk);
      jump(6);
    },
    play: () => jump(6)
  }));
  const drops = ['munich', 'cosmic', 'jack', 'rink']
    .map(id => PACKS.findIndex(pk => pk.id === id))
    .filter(i => i >= 0)
    .map(i => {
      const pk = PACKS[i],
        play = () => {
          try {
            buildBlocks();
          } catch (e) {
            quiet(e);
          }
          const at = audAt('hook');
          songJump(at < 0 ? 0 : at, { fromBar: 4, bars: 8 });
        };
      return {
        id: 'today/pat/drop2-' + pk.id,
        name: 'NEW DROP · ' + pk.n + ' · ' + (DROP_TAG[pk.drop[0]] || pk.drop[0]),
        use: () => {
          rateDeal(1100 + i, pk);
          play();
        },
        play
      };
    });
  const fl = ratePool('flour')
    .filter(x => /PICKUP RUN \(4|WALK-UP|CHORD SLIDE/.test(x.name))
    .map(x => ({ ...x, id: x.id.replace('flour/pat/', 'today/pat/fl2-'), name: 'LOUDER FLOURISH · ' + x.name }));
  const nn = [0, 1, 2].map(k => ({
    id: 'today/pat/newnotes-' + k,
    name: 'NEW NOTES ON THE HOOK · TRY ' + (k + 1),
    use: () => {
      rateDeal(1200 + k, PACKS[(k * 4 + 1) % PACKS.length]);
      hookNewNotes();
    }
  }));
  /* v1.307 the last fixes: two chord sounds with more character, the thinner choir (groove 6) and the filled bass line (groove 27) */
  const fix = [
    ['snd-fmep', 'CHORD SOUND · PHASER E.PIANO (new)', 3, () => setSnd('keys', 'fmep')],
    ['snd-fmclav', 'CHORD SOUND · DIRTY CLAV (new)', 7, () => setSnd('keys', 'fmclav')],
    ['g6', 'CHOIR PAD · THINNER, NO LONGER MUFFLES', 5, () => setSnd('keys', 'choir')],
    [
      'g27',
      'BASS · STRUT GROOVE 2 NO LONGER CUTS OFF',
      26,
      () => {
        for (let k = 0; k < 800; k++) {
          const c = card('bass', true);
          if (c.title === 'STRUT GROOVE 2') {
            c.snd = 'round';
            applyCard(c);
            S.walk.cur.bass = c;
            break;
          }
        }
      }
    ]
  ].map(([id, name, n, f]) => ({
    id: 'today/pat/' + id,
    name,
    use: () => {
      rateDeal(n, PACKS[n % PACKS.length]);
      if (f) f();
    }
  }));
  /* v1.310 the six new beats */
  const beats = ['HALF-OPEN', 'RIDE DISCO', 'ITALO DRIVE', 'HI-NRG', 'JERSEY', 'TRIBAL'].map((n, i) => ({
    id: 'today/pat/beat-' + n,
    name: 'NEW BEAT · ' + n,
    use: () => {
      rateDeal(1300 + i, PACKS[(i * 2) % PACKS.length]);
      for (let k = 0; k < 400; k++) {
        const c = card('drums', true);
        if (c.title.startsWith(n + ' ') || c.title === n) {
          applyCard(c);
          S.walk.cur.drums = c;
          break;
        }
      }
    }
  }));
  /* v1.311 the half-beat shift: one pack per kind (bass in the last PEAK, chord stabs in GROOVE B, the hook the second time) */
  const shiftAt = () => {
    const F = songOrder(),
      keep = [S.songPos, S.auto];
    let at = -1;
    for (let i = 0; i < F.length && at < 0; i++) {
      S.songPos = i;
      S.auto = true;
      const P = Array.from({ length: 8 }, () => ({ parts: ['drums', 'bass', 'keys', 'lead'], hook: true }));
      try {
        packPlan(P, F[i], 1);
      } catch (e) {
        quiet(e);
      }
      if (P.some(b => b.halfShift)) at = i;
    }
    [S.songPos, S.auto] = keep;
    return at;
  };
  const shifts = [
    ['paris', 'BASS HALF A BEAT LATER IN THE LAST PEAK'],
    ['modern', 'CHORD STABS HALF A BEAT LATER IN GROOVE B'],
    ['italo', 'THE HOOK HALF A BEAT LATER, SECOND TIME']
  ].map(([id, what], i) => {
    const play = () => {
      try {
        buildBlocks();
      } catch (e) {
        quiet(e);
      }
      const at = shiftAt();
      songJump(at < 0 ? 0 : at, { bars: 8 });
    };
    return {
      id: 'today/pat/shift-' + id,
      name: 'HALF-BEAT SHIFT · ' + (PACK_BY[id] ? PACK_BY[id].n : id) + ' · ' + what,
      use: () => {
        rateDeal(1400 + i, PACK_BY[id]);
        play();
      },
      play
    };
  });
  const hum = [
    {
      id: 'today/pat/hum-4bars',
      name: 'HUM IT · 4 BARS, KEEP GOING FOR 3 TAKES, ◂ ▸ ▲ ▼ (hook and bass; vocals take 3 takes too)',
      use: () => {
        rateDeal(1500, PACKS[0]);
        humSheet('lead');
      }
    }
  ];
  /* v1.320 the eight hooks written from the research, each on its own groove */
  const newHooks = ['TRESILLO CALL', 'ARCH MOTIF', 'OCTAVE PICKUP', 'REPEAT AND LEAP', 'SEQUENCE', 'ANTICIPATED ONE', 'OCTAVE ANSWER', 'DOUBLE TRESILLO'].map(
    (n, k) => ({
      id: 'today/pat/newhook-' + n,
      name: 'NEW HOOK · ' + n,
      use: () => {
        rateDeal(1700 + k, PACKS[(k * 3 + 1) % PACKS.length]);
        for (let t = 0; t < 600; t++) {
          const c = card('lead', true);
          if (c.title === n) {
            applyCard(c);
            S.walk.cur.lead = c;
            break;
          }
        }
      }
    })
  );
  /* v1.319 the catchier hook deal: three fresh hook cards, each as it is dealt now */
  const hooks = [0, 1, 2].map(k => ({
    id: 'today/pat/hookdeal-' + k,
    name: 'HOOK CARD AS DEALT NOW · TRY ' + (k + 1) + ' (the catchiest come round more)',
    use: () => {
      rateDeal(1600 + k, PACKS[(k * 5 + 2) % PACKS.length]);
      const c = card('lead', true);
      applyCard(c);
      S.walk.cur.lead = c;
    }
  }));
  /* v1.323 this round: every hook sound after the upgrade (contrast partners, chorus, drift, late vibrato), on one groove and one riff,
     so only the sound changes from item to item; the four new ones are marked NEW. The earlier items were rated (Wim's list of 9 Dec) */
  const NEWSND = { silkpoly: 1, glowkeys: 1, breathlead: 1, softhorns: 1, synclead: 1, steelpan: 1, whistle: 1, quack: 1 };
  const sounds = SOUNDS.lead.map(([id, nm], k) => ({
    id: 'today/snd/lead-' + id,
    name: 'HOOK SOUND · ' + nm + (NEWSND[id] ? ' (NEW)' : { pluckbell: 1, kalimba: 1, spacelead: 1, voxsynth: 1 }[id] ? ' (REWORKED)' : ''),
    use: () => {
      rateDeal(1800, PACK_BY.modern);
      for (let t = 0; t < 800; t++) {
        const c = card('lead', true);
        if (c.title === 'FUNK RIFF') {
          c.snd = id;
          applyCard(c);
          S.walk.cur.lead = c;
          break;
        }
      }
    }
  }));
  if (sounds.length) return sounds;
  return rides.concat(drops, fl, nn, fix, beats, shifts, hum, newHooks, hooks);
}
function ratePool(p, tab) {
  if (p === 'today') return rateTodayPool();
  if (p === 'flour')
    return RATE_FLOUR.map(([q, k, name], i) => ({
      id: 'flour/pat/' + q + '-' + k,
      name,
      use: () => {
        rateDeal(700 + i, PACKS[(i * 3) % PACKS.length]);
        FL_PARTS.forEach(r => S.players[r] && (S.players[r].spec = { ...(S.players[r].spec || {}), runs: r === q ? 1 : -1 }));
        S.flForce = { p: q, k };
        if (S.players[q]) S.players[q].mute = false;
      }
    }));
  if (p === 'songs')
    return PACKS.map((pk, i) => ({
      id: 'songs/pat/' + pk.id,
      name: 'SONG · ' + pk.n,
      use: () => {
        const info = rateDeal(500 + i, pk);
        S.revOrder = revOrderFor();
        S.revShort = true;
        info.order = S.revOrder.map(k => BLOCKS[k].name).join(' ');
        try {
          const G = JSON.parse(localStorage.getItem(RATE_GROOVES) || '{}');
          G['song:' + pk.id] = info;
          localStorage.setItem(RATE_GROOVES, JSON.stringify(G));
        } catch (e) {
          quiet(e);
        }
        try {
          buildBlocks();
        } catch (e) {
          quiet(e);
        }
        songJump(0, { fromBar: 4 });
      }
    }));
  /* v1.123 SONG: every section of the song on the pack that is picked (SECTIONS), or every pack (PACKS) */
  if (p === 'groove') {
    let G = {};
    try {
      G = JSON.parse(localStorage.getItem(RATE_GROOVES) || '{}');
    } catch (e) {
      quiet(e);
    }
    return Array.from({ length: 30 }, (_, i) => ({
      id: 'groove/pat/' + (i + 1),
      name: 'GROOVE ' + (i + 1) + (G[i + 1] ? ' · ' + G[i + 1].pack.toUpperCase() : ''),
      use: () => {
        const info = rateDeal(i, PACKS[i % PACKS.length]);
        G[i + 1] = info;
        try {
          localStorage.setItem(RATE_GROOVES, JSON.stringify(G));
        } catch (e) {
          quiet(e);
        }
      }
    }));
  }
  if (p === 'song') {
    if (tab === 'snd') return PACKS.map(pk => ({ id: 'song/snd/' + pk.id, name: pk.n, use: () => setPack(pk.id) }));
    const pkn = (curPack() || {}).n || 'NO PACK';
    return BLOCKS.map((B, i) => ({
      id: 'song/pat/' + (S.pack || '') + '/' + B.id,
      name: pkn + ' · ' + B.name,
      use: () => {
        if (S.playing) stop();
        S.mode = 'track';
        try {
          buildBlocks();
        } catch (e) {
          quiet(e);
        }
        pickBlock(i);
      }
    }));
  }
  if (tab === 'snd')
    return (p === 'key' ? [] : SOUNDS[p] || []).map(([id, nm]) => ({
      id: p + '/snd/' + id,
      name: nm,
      use: () => {
        /* v1.161 a sound is heard as it comes: an amp, GRIT or sound knobs you set on your own groove used to colour every sound here
           (an amp picked once made all guitar sounds play through it, so they all sounded alike) */
        if (p === 'chank') S.gtrAmp = null;
        if (S.pgrit) delete S.pgrit[p];
        if (S.kn) S.kn[p] = {};
        setSnd(p, id);
        if (ctx) applySounds();
        if (typeof setDrive === 'function') setDrive(p);
      }
    }));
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
/* v0.183: only cards that are in the app now are listed (ratings of removed cards stay stored but are not copied) */
const TODAY_MAX = 5,
  TODAY_FLAWS = ['TOO DARK', 'HARSH', 'THIN', 'MUDDY', 'CHEAP', 'WEAK', 'TOO LOUD', 'BORING'];
function rateText() {
  const R0 = rateLoad(),
    R = {};
  RATE_STEPS.forEach(p =>
    ['pat', 'snd'].forEach(t => {
      let L = [];
      try {
        L = ratePool(p, t);
      } catch (e) {
        quiet(e);
      }
      L.forEach(x => {
        if (R0[x.id]) R[x.id] = R0[x.id];
      });
    })
  );
  let out = 'DISCO DASCO RATINGS\n';
  RATE_STEPS.forEach(p =>
    ['pat', 'snd'].forEach(tab => {
      const by = { keep: [], maybe: [], drop: [] };
      let n = 0;
      for (const id in R) {
        const [q, t, ...rest] = id.split('/');
        if (q === p && q !== 'today' && t === tab && by[R[id]]) {
          by[R[id]].push(rest.join('/'));
          n++;
        }
      }
      if (n)
        out +=
          '\n' +
          RATE_LABEL[p] +
          ' ' +
          (tab === 'pat' ? 'PATTERNS' : 'SOUNDS') +
          ' (' +
          n +
          ')\nKEEP: ' +
          by.keep.join(', ') +
          '\nMAYBE: ' +
          by.maybe.join(', ') +
          '\nDROP: ' +
          by.drop.join(', ') +
          '\n';
    })
  );
  {
    let G = {};
    try {
      G = JSON.parse(localStorage.getItem(RATE_GROOVES) || '{}');
    } catch (e) {
      quiet(e);
    }
    /* v1.213 TODAY: stars, with the note, in the order of the review */
    {
      const N = rateNotes(),
        T = rateTodayPool().filter(x => R0[x.id]);
      if (T.length)
        out +=
          '\nTODAY (1-' + TODAY_MAX + ', with flaws)\n' +
          T.map(x => x.name + ': ' + (/^t\d+$/.test(R0[x.id]) ? R0[x.id].slice(1) + '/' + TODAY_MAX : /^s\d$/.test(R0[x.id]) ? R0[x.id].slice(1) + '★' : R0[x.id].toUpperCase()) + (N[x.id] ? ' · ' + N[x.id] : '')).join('\n') +
          '\n';
    }
    const rated = Object.keys(R0).filter(k => k.startsWith('groove/pat/') && /^g\d+$/.test(R0[k]));
    if (rated.length)
      out +=
        '\nGROOVE RATINGS (out of 10)\n' +
        rated
          .map(k => {
            const n = k.split('/')[2],
              g = G[n] || {};
            const pr = RATE_PARTS.map(p => [p, R0['groove/part/' + n + '/' + p]])
              .filter(([, v]) => v)
              .map(([p, v]) => RATE_LABEL[p] + ' ' + v)
              .join(', ');
            return (
              'GROOVE ' + n + ': ' + R0[k].slice(1) + '/10' + (pr ? ' [' + pr + ']' : '') + ' · ' + (g.pack || '') + ' ' + (g.bpm || '') + ' ' + (g.key || '') + ' · ' +
              Object.entries(g.cards || {}).map(([p, c]) => p + ': ' + c).join(' | ')
            );
          })
          .join('\n') +
        '\n';
  }
  {
    let G = {};
    try {
      G = JSON.parse(localStorage.getItem(RATE_GROOVES) || '{}');
    } catch (e) {
      quiet(e);
    }
    const rated = Object.keys(R0).filter(k => k.startsWith('songs/pat/') && /^g\d+$/.test(R0[k]));
    if (rated.length)
      out +=
        '\nSONG RATINGS (out of 10, short review songs)\n' +
        rated
          .map(k => {
            const id = k.split('/')[2],
              g = G['song:' + id] || {},
              bad = Object.keys(R0)
                .filter(q => q.startsWith('songs/part/' + id + '/'))
                .map(q => q.split('/').slice(3).join('/'));
            return (
              'SONG ' + id + ': ' + R0[k].slice(1) + '/10' + (bad.length ? ' [✗ ' + bad.join(', ') + ']' : '') + ' · ' + (g.bpm || '') + ' ' + (g.key || '') +
              ' · ' + (g.order || '') + ' · ' + Object.entries(g.cards || {}).map(([p, c]) => p + ': ' + c).join(' | ')
            );
          })
          .join('\n') +
        '\n';
  }
  const N = rateNotes(),
    ks = Object.keys(N);
  if (ks.length) out += '\nNOTES\n' + ks.map(k => k.replace('/pat/', ' ').replace('/snd/', ' sound ') + ': ' + N[k]).join('\n') + '\n';
  return out;
}
let rateP = 'bass',
  rateTab = 'pat',
  rateI = -1,
  rateSnap = null;
function rateSnapTake() {
  rateSnap = {
    players: JSON.parse(JSON.stringify(PL.map(p => snapPart(p)))),
    slots: S.slots.slice(),
    scale: S.scale,
    swing: S.swing,
    bassStyle: S.bassStyle,
    hookKind: S.hookKind,
    leadDbl: S.leadDbl,
    snd: PL.map(p => sndId(p)),
    kn: JSON.parse(JSON.stringify(S.kn || {})),
    gtrAmp: S.gtrAmp,
    pgrit: S.pgrit ? JSON.parse(JSON.stringify(S.pgrit)) : S.pgrit,
    step: S.walk.step
  };
}
function rateRestore() {
  S.flForce = null;
  S.revOrder = null;
  S.revShort = false;
  S.voxSilent = false;
  if (rateFull) {
    const F = rateFull;
    rateFull = null;
    rateSnap = null;
    try {
      if (S.playing) stop();
      grooveApply({ s: F.snap, name: F.name });
      if (S.smp) S.smp.on = F.smpOn;
      smpApply();
      dirty();
      refreshWalk();
    } catch (e) {
      quiet(e);
    }
    return;
  }
  const R = rateSnap;
  if (!R) return;
  PL.forEach((p, i) => {
    restorePart(p, R.players[i]);
    setSnd(p, R.snd[i]);
  });
  S.slots = R.slots;
  S.scale = R.scale;
  applyScale();
  S.swing = R.swing;
  S.bassStyle = R.bassStyle;
  S.hookKind = R.hookKind;
  S.leadDbl = R.leadDbl;
  S.kn = R.kn;
  S.gtrAmp = R.gtrAmp;
  S.pgrit = R.pgrit;
  if (ctx) PL.forEach(q => setDrive(q));
  if (R.step != null) S.walk.step = R.step;
  PL.forEach(q => dropCache(q));
  if (ctx) applySounds();
  rateSnap = null;
  dirty();
  refreshWalk();
}
const RATE_AB = {
  bass: ['dd_bassv2', bassV2, 'NEW: P-BASS, PICK, SLAP, MUTED PICK'],
  hstr: ['dd_strv2', strV2, 'NEW: PHILLY STRINGS, HIGH VIOLINS']
};
function rateAB(p) {
  const [key, on, what] = RATE_AB[p],
    set = v => {
      try {
        localStorage.setItem(key, v ? '1' : '0');
      } catch (e) {
        quiet(e);
      }
      miCfg();
      rateSheet(rateP);
    },
    a = btn('A OLD', () => set(false), 'rab'),
    b = btn('B NEW', () => set(true), 'rab');
  (on() ? b : a).classList.add('on');
  return [a, b];
}
function rateSheet(p) {
  ensureAudio();
  if (typeof p === 'string' && RATE_STEPS.includes(p)) {
    if (p !== rateP) {
      rateP = p;
      rateI = -1;
    }
  } else if (S.mode === 'walk') {
    const w = WALK[S.walk.step];
    if (RATE_STEPS.includes(w) && w !== rateP) {
      rateP = w;
      rateI = -1;
    }
  }
  if (!rateSnap) rateTake();
  if (rateP !== 'songs') {
    S.revOrder = null;
    S.revShort = false;
  }
  let L = ratePool(rateP, rateTab);
  if (!L.length && rateTab === 'snd') {
    rateTab = 'pat';
    L = ratePool(rateP, rateTab);
  }
  const R0 = rateLoad();
  if (rateI < 0 || rateI >= L.length) {
    const f = L.findIndex(x => !R0[x.id]);
    rateI = f < 0 ? 0 : f;
  }
  /* make sure this step (and the ones before it) play */
  if (S.mode === 'walk') {
    const wi = WALK.indexOf(rateP);
    if (wi >= 0 && S.walk.step < wi) S.walk.step = wi;
  }
  if (S.players[rateP]) S.players[rateP].mute = false;
  const x = L[rateI];
  if (x) x.use();
  if (!S.playing) start();
  sheet(b => {
    const R = rateLoad(),
      done = L.filter(y => R[y.id]).length,
      cur = x && R[x.id];
    const go = d => {
      rateI = (rateI + d + L.length) % L.length;
      rateSheet(rateP);
    };
    const rate = v => {
      const R2 = rateLoad();
      R2[x.id] = v;
      rateSave(R2);
      const nx = L.findIndex((y, k) => k > rateI && !R2[y.id]);
      rateI = nx < 0 ? (rateI + 1) % L.length : nx;
      rateSheet(rateP);
    };
    const steps = el('div', 'rsteps');
    RATE_STEPS.forEach(q => {
      const bt = btn(RATE_LABEL[q], () => {
        rateP = q;
        rateI = -1;
        rateTab = 'pat';
        rateSheet(rateP);
      });
      if (q === rateP) bt.classList.add('on');
      steps.append(bt);
    });
    const tabs = row(
      ...[
        ['pat', 'PATTERNS'],
        ['snd', 'SOUNDS']
      ]
        .filter(([t]) => t === 'pat' || rateP === 'song' || (SOUNDS[rateP] || []).length)
        .map(([t, l]) => {
          if (rateP === 'song') l = t === 'pat' ? 'SECTIONS' : 'PACKS';
          if (rateP === 'groove') l = 'GROOVES';
          const bt = btn(l, () => {
            rateTab = t;
            rateI = -1;
            rateSheet(rateP);
          });
          if (t === rateTab) bt.classList.add('on');
          return bt;
        }),
      /* v1.429 A/B: the new bass strings and the new bowed strings against the old ones, switched live while the groove plays (dev) */
      ...(RATE_AB[rateP] ? rateAB(rateP) : [])
    );
    const mk = (t, v, cls) => {
      const bt = btn(t, () => rate(v), cls);
      if (cur === v) bt.classList.add('on');
      return bt;
    };
    const ta = el('textarea', 'rtext');
    ta.readOnly = true;
    ta.value = rateText();
    ta.hidden = true;
    b.append(
      el('h2', '', 'RATE · ' + RATE_LABEL[rateP]),
      steps,
      rateP === 'groove' && x ? rateGroovePartsUI(x.id) : rateP === 'songs' && x ? rateSongPartsUI(x) : tabs,
      el(
        'p',
        'rcount',
        rateI +
          1 +
          ' / ' +
          L.length +
          ' · rated ' +
          done +
          (RATE_AB[rateP] ? ' · ' + RATE_AB[rateP][2] : '') +
          (cur
            ? ' · this one: ' +
              (/^t\d+$/.test(cur) ? cur.slice(1) + '/10' : /^s\d$/.test(cur) ? cur.slice(1) + '★' : cur.toUpperCase())
            : '')
      ),
      el('p', 'rname', x ? x.name : '—')
    );

    if (x && rateP !== 'today') {
      const ni = el('input', 'rnote');
      ni.type = 'text';
      ni.placeholder = 'NOTE: what should change?';
      ni.value = rateNotes()[x.id] || '';
      ni.style.cssText = 'width:100%;box-sizing:border-box;padding:8px;font:inherit;margin:4px 0';
      ni.addEventListener('input', () => {
        const N = rateNotes();
        if (ni.value.trim()) N[x.id] = ni.value;
        else delete N[x.id];
        try {
          localStorage.setItem(RATE_NOTES, JSON.stringify(N));
        } catch (e) {
          quiet(e);
        }
      });
      b.append(ni);
    }
    if (x && x.line) {
      const pic = el('div', 'rpic');
      parseBass(x.line, 0.6).forEach((e, s) => {
        const i = el('i');
        const h = !e
          ? 0
          : e.ghost
            ? 0.15
            : e.ap
              ? 0.35
              : { 0: 0.3, 3: 0.5, 4: 0.55, 5: 0.62, b: 0.78, o: 1, 2: 0.4, 6: 0.7, l: 0.1, h: 1 }[e.tone] || 0.4;
        i.style.height = 6 + h * 94 + '%';
        i.style.opacity = e ? 1 : 0.15;
        if (e && e.len > 1) i.style.flexGrow = 1;
        if (s % 16 === 0 && s) i.classList.add('bar');
        pic.append(i);
      });
      b.append(pic);
    }
    b.append(
      /* v1.322 TODAY: a score from 1 to 10, or UNSURE (Wim: no notes, just a number) */
      ...(rateP === 'today'
        ? [
            /* v1.326 this sound run: 1 to 5 (Wim), plus character flaws to tap on or off before the score; they go out with the rating */
            row(...[1, 2, 3, 4, 5].map(n => mk(String(n), 't' + n, n <= 2 ? 'rdrop' : n >= 4 ? 'gold' : '')), mk('UNSURE', 'unsure', '')),
            ...[TODAY_FLAWS.slice(0, 4), TODAY_FLAWS.slice(4)].map(F =>
              row(
                ...F.map(f => {
                  const on = () => (rateNotes()[x.id] || '').split(', ').includes(f),
                    bt = btn(f, () => {
                      const N = rateNotes(),
                        L = (N[x.id] || '').split(', ').filter(Boolean),
                        i = L.indexOf(f);
                      if (i < 0) L.push(f);
                      else L.splice(i, 1);
                      if (L.length) N[x.id] = L.join(', ');
                      else delete N[x.id];
                      try {
                        localStorage.setItem(RATE_NOTES, JSON.stringify(N));
                      } catch (e) {
                        quiet(e);
                      }
                      bt.classList.toggle('on', on());
                    });
                  if (on()) bt.classList.add('on');
                  return bt;
                })
              )
            )
          ]
        : []),
      rateP === 'today'
        ? el('span')
        : rateP === 'groove' || rateP === 'songs'
        ? row(...[2, 4, 6, 8, 10].map(n => mk(String(n), 'g' + n, n >= 8 ? 'gold' : n <= 2 ? 'rdrop' : '')))
        : row(mk('DROP', 'drop', 'rdrop'), mk('MAYBE', 'maybe', ''), mk('KEEP', 'keep', 'gold')),
      row(
        btn('◂ PREV', () => go(-1)),
        (() => {
          /* v1.181 PLAY / PAUSE for the item you are rating */
          const pb = btn(S.playing ? '❚❚ PAUSE' : '▶ PLAY', () => {
            if (S.playing) stop();
            else if (rateP === 'songs' && S.revOrder) songJump(Math.max(0, S.songPos || 0), { fromBar: 4 });
            else if (x && x.play) x.play();
            else start();
            pb.textContent = S.playing ? '❚❚ PAUSE' : '▶ PLAY';
          });
          return pb;
        })(),
        btn('NEXT ▸', () => go(1))
      ),
      row(
        btn('COPY ALL RATINGS', async () => {
          ta.value = rateText();
          ta.hidden = false;
          ta.select();
          try {
            await navigator.clipboard.writeText(ta.value);
            toast('Ratings copied. Paste them in the chat.');
          } catch (e) {
            toast('Select the text below and copy it');
          }
        }),
        btn(
          'DONE',
          () => {
            rateRestore();
            closeSheet();
          },
          'gold'
        )
      ),
      ta
    );
  });
}
/* v1.137 GROOVE REVIEW: the whole groove plays together; tap a part to mark it ✗ (not liked), tap again to clear.
   Copied with the total and the note. */
const RATE_PARTS = ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr'],
  RATE_PV = ['', 'bad'],
  RATE_PI = { good: '✓', ok: '~', bad: '✗', '': '' };
function rateSongPartsUI(x) {
  const id = x.id.split('/')[2],
    F = S.revOrder || revOrderFor(),
    box = el('div', 'rparts'),
    now = el('p', 'rcount', '');
  box.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:4px 0';
  revSongParts(F, id).forEach(p => {
    const key = 'songs/part/' + id + '/' + p,
      on = () => !!rateLoad()[key],
      b = btn(p + (on() ? ' ✗' : ''), () => {
        const R = rateLoad();
        if (on()) delete R[key];
        else R[key] = 'bad';
        rateSave(R);
        b.textContent = p + (on() ? ' ✗' : '');
        b.classList.toggle('on', on());
      });
    if (on()) b.classList.add('on');
    b.style.cssText = 'padding:6px 2px;font-size:10px';
    box.append(b);
  });
  /* where the song is now, so you know what you are hearing */
  const tick = () => {
    if (!now.isConnected && now._t) return clearInterval(now._t);
    const blk = BLOCKS[S.blk];
    now.textContent = S.playing && S.revOrder ? 'NOW: ' + (blk ? blk.name : '') + ' · ' + (S.songPos + 1) + ' / ' + F.length : 'Song over: rate it, then NEXT';
  };
  now._t = setInterval(tick, 400);
  setTimeout(tick, 50);
  const w = el('div');
  w.append(now, box);
  return w;
}
function rateGroovePartsUI(gid) {
  const n = gid.split('/')[2],
    box = el('div', 'rparts');
  box.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:4px 0';
  RATE_PARTS.forEach(p => {
    const key = 'groove/part/' + n + '/' + p,
      cur = () => rateLoad()[key] || '',
      lab = () => RATE_LABEL[p] + (cur() ? ' ' + RATE_PI[cur()] : ''),
      b = btn(lab(), () => {
        const R = rateLoad(),
          nx = RATE_PV[(RATE_PV.indexOf(cur()) + 1) % RATE_PV.length];
        if (nx) R[key] = nx;
        else delete R[key];
        rateSave(R);
        b.textContent = lab();
        b.classList.toggle('on', !!nx);
      });
    if (cur()) b.classList.add('on');
    b.style.padding = '8px 2px';
    box.append(b);
  });
  return box;
}
function rateTake() {
  rateSnapTake();
}
