/* ---------- the crate: saved loops in this browser ---------- */
const CRATE_KEY = 'discodasco_crate';
/* v2.099 PACKED GROOVES (Wim's phone: "Storage is full"): a groove is ~24,000 characters of JSON and a browser gives an app ~5 million, so ~200 grooves filled it, and then
   the autosave of what you are working on failed too, in silence. Each groove is now stored packed (lz-string), about a tenth of the size, under a new key; the old
   plain list is read once, packed, read back and compared, and only then removed. A groove is unpacked when someone asks for its `s`. */
const CRATE_PK = 'discodasco_crate2';
const packOk = () => typeof LZString !== 'undefined' && !!LZString.compressToUTF16;
const PACK_MEMO = new Map(); /* json -> packed, for grooves that were opened but not changed */
function grooveLazy(e) {
  const { z, ...x } = e;
  if (z == null) return x;
  Object.defineProperty(x, '_z', { value: z, enumerable: false });
  Object.defineProperty(x, 's', {
    enumerable: true,
    configurable: true,
    get() {
      const js = LZString.decompressFromUTF16(z),
        v = JSON.parse(js);
      if (PACK_MEMO.size > 60) PACK_MEMO.clear();
      PACK_MEMO.set(js, z);
      Object.defineProperty(x, 's', { value: v, enumerable: true, configurable: true, writable: true });
      return v;
    },
    set(v) {
      Object.defineProperty(x, 's', { value: v, enumerable: true, configurable: true, writable: true });
    }
  });
  return x;
}
function groovePack(x) {
  const d = Object.getOwnPropertyDescriptor(x, 's');
  if (d && d.get && x._z != null) return { ...Object.fromEntries(Object.keys(x).filter(k => k !== 's').map(k => [k, x[k]])), z: x._z };
  const { s, ...o } = x,
    js = JSON.stringify(s);
  if (js === undefined) return o;
  let z = PACK_MEMO.get(js);
  if (z == null) {
    z = LZString.compressToUTF16(js);
    /* never trust a copy nobody has read back */
    if (LZString.decompressFromUTF16(z) !== js) return x;
    if (PACK_MEMO.size > 60) PACK_MEMO.clear();
    PACK_MEMO.set(js, z);
  }
  return { ...o, z };
}
function crateList() {
  const get = k => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || 'null');
      return Array.isArray(v) ? v : null;
    } catch (e) {
      return null;
    }
  };
  const old = get(CRATE_KEY),
    P = packOk() ? get(CRATE_PK) : null;
  if (!P) return old || [];
  const L = P.map(grooveLazy);
  /* an older version of the app may have saved in the plain list meanwhile: those come first */
  if (old) {
    const at = new Map(L.map((x, i) => [x.name, i])),
      add = [];
    old.forEach(x => {
      const i = at.get(x.name);
      if (i == null) add.push(x);
      else if ((x.date || 0) > (L[i].date || 0)) L[i] = x;
    });
    return add.concat(L);
  }
  return L;
}
/* the list goes back to the phone. true when it is safely stored */
function cratePut(L) {
  if (!packOk()) {
    localStorage.setItem(CRATE_KEY, JSON.stringify(L));
    return;
  }
  const js = JSON.stringify(L.map(groovePack)),
    old = localStorage.getItem(CRATE_KEY);
  try {
    localStorage.setItem(CRATE_PK, js);
  } catch (e) {
    /* full: the plain list itself is what takes the room. Swap them, and put the old one back if even that fails */
    if (old == null) throw e;
    localStorage.removeItem(CRATE_KEY);
    try {
      localStorage.setItem(CRATE_PK, js);
    } catch (e2) {
      localStorage.setItem(CRATE_KEY, old);
      throw e2;
    }
  }
  if (localStorage.getItem(CRATE_PK) === js) localStorage.removeItem(CRATE_KEY);
}
/* once, when the app is idle: the plain list of before becomes a packed one */
function cratePackOld() {
  try {
    if (packOk() && localStorage.getItem(CRATE_KEY) != null) cratePut(crateList());
  } catch (e) {
    quiet(e);
  }
}
setTimeout(cratePackOld, 4000);
/* everything a song needs (the same list load() restores), minus the step you were on */
/* switches a groove carries that are not card settings: saved with the groove, and cleared for a new groove or an older groove that never had them */
const GROOVE_FLAGS = [
  'togEnd',
  'hookAns',
  'hookTop',
  'hookOne',
  'hookDbl',
  'gtrDbl',
  'strDbl',
  'keysLift',
  'keysRock' /* ROCKS OVER THE BASS (50o-keys-rock.js) */,
  'wild' /* the piano and organ let go (50r-showtime.js) */,
  'turnaround',
  'passing',
  'parallel',
  'keysTop',
  'brassFall'
];
function flagsClear() {
  GROOVE_FLAGS.forEach(k => {
    S[k] = k === 'keysLift' || k === 'keysTop' || k === 'keysRock' || k === 'wild' ? null : false;
  });
  if (S.dark) nightMix(false); /* DARK HOUSE's mix leaves with it (46l-night.js) */
  S.dark = false;
  S.bpmMine = S.keyMine = false; /* a tempo or key you set by hand (46k-style-step.js): a STYLE tap keeps it */
  delete S.packMoves;
  delete S.pkKn; /* v1.485 the pack's dials belong to the groove (they were never saved with it) */
  /* v1.737 slash bass + FOLLOW belong to the groove; an older groove without them loads as written */
  S.slotBass = [null, null, null, null];
  S.half = null;
  S.ancV = 0; /* a groove saved before the home anchor keeps slot 1 (its save brings ancV 2 otherwise) */
  S.follow = {};
  /* groove B belongs to the groove too; an older groove without it gets the full lift it always played */
  S.bLift = 1;
  S.bSeed = 0;
  S.bParts = null;
  S.bPartMode = 'ALL';
  S.bAB = 'B';
  delete S.bLiftSaved;
}
const SONG_KEYS = [
  ...GROOVE_FLAGS,
  'bLift',
  'loop8',
  'bSeed',
  'bParts',
  'bPartMode',
  'bAB',
  'bLiftSaved',
  'smpPadPat',
  'pumpSet',
  'swingSet', /* v1.731 manual swing survives saving */
  'dark' /* DARK HOUSE (46l-night.js) */,
  'bpmMine',
  'keyMine', /* set by your own tap: a STYLE tap keeps them (46k-style-step.js) */
  'bpmSet', /* manual tempo survives saving: a hand-set tempo is never re-dealt */
  'packMoves',
  'pkKn',
  'chordRate',
  'slotBass',
  'follow',
  'vGhost' /* A/B PATTERNS: the song's strings-ghost rule in B verses (50p-vlayer.js) */,
  'patB' /* A/B PATTERNS: the pattern object {born, aSig} — the per-part payloads ride in 'players' (50p-vlayer.js) */,
  'gtrShape',
  'gtrAmp',
  'knV' /* UI audit Phase 3: the knob-value mapping stamp (knobV2 above) */,
  'mst',
  'voxDb',
  'blkSet',
  'tileSet',
  'songOrd' /* the tiles in your own order (34c-tile-hands.js) */,
  'voxPlan',
  'voxManual',
  'form',
  'fadeOut',
  'smpBlk',
  'smpLen',
  'smpStart',
  'smpOther',
  'loopOwn' /* pattern B has a recording of its own (49l-loop-b.js) */,
  'smpSlot',
  'smpSrc',
  'digVox',
  'pack',
  'world',
  'digG',
  'smpKey',
  'penta',
  'dense',
  'dealt' /* 2026-12-15 the card-as-dealt snapshot (dealtSnap, 46d-tweak.js): gold compares against it, so it travels with the groove — a groove saved before it existed loads without one and gold falls back to the neutral defaults, exactly as it did then */,
  'boothComp' /* the booth's per-bar comp map for the lead vocal (44h-booth.js): it is part of the music, so it travels with the groove; the takes' audio itself lives in the IDB takes store, re-attached by id */,
  'leadDbl',
  'split',
  'vint',
  'feel',
  'drummer',
  'lanes',
  'kn',
  'scale',
  'hookEvery',
  'pgrit',
  'pspace',
  'lfo' /* v1.972 FILTER LFO (46j-lfo.js) */,
  'bassFollow',
  'bassAnswer',
  'chorusLift',
  'songEndHit',
  'gtrFollow',
  'strV',
  'bassV',
  'ancV',
  'half',
  'percSnd',
  'gtrSnd',
  'strSnd',
  'swing',
  'vamp',
  'blk',
  'auto',
  'bpm',
  'era',
  'key',
  'seed',
  'slots',
  'players',
  'bassMode',
  'wah',
  'pump',
  'fx',
  'loose',
  'keysSound',
  'hsOct',
  'kit',
  'bassStyle',
  'hookKind',
  'grit',
  'bassTone',
  'hookTone',
  'lpf'
];
/* v1.030 SESSION_KEYS: everything in S that is deliberately NOT saved with a groove: where the song is playing, what is on screen, undo history,
   device settings kept elsewhere. Every key of S must be in SONG_KEYS (saved) or here; the test every_setting_is_saved_or_session fails otherwise,
   so a new setting can no longer be forgotten when a groove is saved. A new key: put it in SONG_KEYS if it is part of the music, here if it is not. */
const SESSION_KEYS = [
  'minePg',
  'minePgOf',
  'mstMore',
  'ghOn',
  'ghParts' /* STAGE 1: the writers' ghost-note toggles (Feature 3) */,
  'strFollowOff' /* v1.475 dev A/B of the strings following the chords */,
  '_bloomWas',
  'abs',
  'alt',
  'blockFresh',
  'flyIn',
  'bsNow',
  'chordsSet',
  'voxSilent',
  'show',
  'showLast',
  'showForce',
  'wildNow',
  'wildForce',
  'flNow',
  'flForce',
  'gtrBusy',
  'ciNow',
  'curBar',
  'dealSeen',
  'editSlot',
  'evoNow',
  'fillEnd',
  'fxNow',
  'hintVisit',
  'hist',
  'songHist' /* UI audit Phase 5: the SONG screens' undo stack — session only, like hist */,
  'hkOpen',
  'ctTop',
  'hookLenMul',
  'kickFlash',
  'landDrop',
  'landEpic',
  'lastAbs',
  'lastT',
  'latch',
  'light',
  'lite',
  'engSet',
  'loopName',
  'loopAuto',
  'mode',
  'nextT',
  'padPass',
  'padRec',
  'padSnap',
  'padUndo',
  'pbar',
  'plan',
  'playing',
  'qBlk',
  'qCard',
  'qChord',
  'recMv',
  'sel',
  'selAt',
  'selBlk',
  'selJ',
  '_tilePos',
  '_tileBare',
  'tileEd',
  'tileTab',
  'selName',
  'smp',
  'smpSolo',
  'smpView',
  'songPos',
  'stopSlot',
  'tab',
  'ui',
  'voff',
  'vox',
  'voxPhones',
  'voxQuick',
  'voxGuide',
  'vstep',
  'wPlay',
  'wTweak',
  'walk',
  'wan',
  'live',
  'kvLast',
  'pushed',
  'visits',
  'keyLift',
  'mineNew',
  'mineMode',
  'mineArp',
  'mineBar',
  'mineStep',
  'mineLive',
  'mineWriting',
  'mineHookMode',
  'mineRow',
  'kPg',
  'smpPage',
  'smpPicking',
  'micBlocked',
  'voxJust',
  'voxMore',
  'flSmall',
  'flTurn',
  'synOff',
  'pocket',
  'synE',
  'curLvl',
  'ansBar',
  'walkIn',
  'drBreath',
  'singLoop',
  'singHear',
  'singPad',
  'fastExport',
  'blk',
  'solo',
  'packMoves',
  'auto'
];
function snapshot() {
  /* A/B PATTERNS: a save always stores the patterns canonical — A in the main fields,
     B in the slots — whichever pattern the pages happen to be in (50p-vlayer.js) */
  const unc = typeof vlCanon === 'function' ? vlCanon() : [];
  const o = {};
  voxWith('A', () =>
    SONG_KEYS.forEach(k => {
      if (S[k] !== undefined) o[k] = S[k];
    })
  );
  o.key = (S.key - (S.keyLift || 0) + 12) % 12;
  o.chordsSet = chordsPicked();
  o.knV = 2; /* what is on screen is always in today's knob values. Without the stamp knobV2 took every new groove for an old one and pulled its AIR down on opening */
  const out = JSON.parse(JSON.stringify(o));
  /* A/B PATTERNS: a B payload still identical to A's is written as 'ref' (copy-on-write) */
  if (typeof pbRefCanon === 'function') pbRefCanon(out);
  if (unc.length || unc.ch) vlUncanon(unc); /* the clone is taken: the pages get their pattern back */
  return out;
}
/* v0.198: names must not silently overwrite. If the name is taken: REPLACE it or KEEP BOTH (saved as "name 2") */
function freeName(n, names) {
  if (!names.includes(n)) return n;
  let i = 2;
  while (names.includes(n + ' ' + i)) i++;
  return n + ' ' + i;
}
function nameCheck(n, names, box, save) {
  box.textContent = '';
  if (!names.includes(n)) {
    save(n, false);
    return;
  }
  const q = el('p', '', 'There is already one called "' + n + '".'),
    r = el('div', 'frow');
  r.append(
    btn('REPLACE', () => {
      box.textContent = '';
      save(n, true);
    }),
    btn(
      'KEEP BOTH',
      () => {
        box.textContent = '';
        save(freeName(n, names), false);
      },
      'gold'
    )
  );
  box.append(q, r);
}
function crateSave(name) {
  const L = crateList().filter(x => x.name !== name);
  L.unshift({ name, date: Date.now(), s: snapshot() });
  /* v1.0: no limit of 40 (it dropped the oldest groove without a word); the loop and vocals are saved with the groove */ if (
    crateWrite(L)
  ) {
    try {
      grooveAudioSave(name).then(ok => {
        auSweep();
        if (!ok) toast('Groove saved, but its loop/vocals could not be kept');
      });
    } catch (e) {
      quiet(e);
    }
  }
}
/* v1.0 strings pass: a groove saved before it (no strV) keeps the strings it was made with: the darker filter, its old level and the run at the end.
   It lives in the groove's own knobs, so a new groove starts with the new strings */
/* v1.1 bass register: a groove saved before it (no bassV) in the keys G to B keeps the bass where it was, by setting its own OCTAVE knob one step up */
function bassKeepOld(o) {
  if (!o || o.bassV === 2) return o;
  o.bassV = 2;
  const k = (((+o.key || 0) % 12) + 12) % 12;
  if (k < 7 || !(o.players && o.players.bass && o.players.bass.spec)) return o;
  o.kn = o.kn || {};
  const b = (o.kn.bass = o.kn.bass || {});
  b.oct = Math.min(1, (b.oct || 0) + 1);
  return o;
}
function strKeepOld(o) {
  bassKeepOld(o);
  if (!o || o.strV === 2) return o;
  o.strV = 2;
  if (!(o.players && o.players.hstr && o.players.hstr.spec)) return o;
  o.kn = o.kn || {};
  const k = (o.kn.hstr = o.kn.hstr || {});
  k.v1 = 1;
  if (k.runs == null) k.runs = 0.2;
  if (k.db == null) k.db = 5;
  return o;
}
/* UI AUDIT PHASE 3 (2026-12-21) knobV2: the knob stores whose meaning moved with the knob
   fixes, mapped on load so a groove saved before them sounds the same. Stamped knV
   (SONG_KEYS), so the mapping runs once per groove. Two stores moved:
   - the guitar WAH split into a sweep amount ('wah') and a SYNC switch ('wahsync'): the old
     single value was off up to 0.04, a sweep of value / 0.55 up to 0.55, sync at full past it.
   - master AIR's slider scale: −10..0 dB became −6..+4 dB with the centre still at −5 dB;
     the saved dB is kept (below −6 the new scale cannot reach, so the darkest old masters
     land on −6).
   Everything else in Phase 3 keeps its stored meaning by design: switches write mid-band
   values into the same stores, the centre-home stores are signed amounts whose old 0..1 is
   the adding half, and RING stores the multiplier / LEVEL the dB themselves */
function knobV2(o) {
  if (!o || o.knV === 2) return o;
  o.knV = 2;
  const c = o.kn && o.kn.chank;
  if (c && c.wah != null && c.wahsync == null) {
    const w = c.wah;
    if (w > 0.55) {
      c.wahsync = 1;
      c.wah = 1;
    } else if (w > 0.04) {
      c.wahsync = 0;
      c.wah = Math.round((w / 0.55) * 100) / 100;
    } else {
      c.wahsync = 0;
      c.wah = 0;
    }
  }
  if (o.mst && o.mst.air != null) {
    const db = (o.mst.air - 0.5) * 10 - 5;
    o.mst.air =
      Math.round((db <= -5 ? clamp(0.5 - (-5 - db) / 2, 0, 0.5) : clamp(0.5 + (db + 5) / 18, 0.5, 1)) * 1000) / 1000;
  }
  return o;
}
function crateLoad(i) {
  const x = crateList()[i];
  if (!x) return;
  grooveApply(x);
  try {
    grooveAudioLoad(x);
  } catch (e) {
    quiet(e);
  }
  closeSheet();
  enterTrack();
  toast('Loaded "' + x.name + '"');
  saveSoon();
}
