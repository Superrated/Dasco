/* ---------- the crate: saved loops in this browser ---------- */
const CRATE_KEY = 'discodasco_crate';
function crateList() {
  try {
    return JSON.parse(localStorage.getItem(CRATE_KEY)) || [];
  } catch (e) {
    return [];
  }
}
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
  'turnaround',
  'passing',
  'parallel',
  'keysTop',
  'brassFall'
];
function flagsClear() {
  GROOVE_FLAGS.forEach(k => {
    S[k] = k === 'keysLift' || k === 'keysTop' ? null : false;
  });
  delete S.packMoves;
}
const SONG_KEYS = [
  ...GROOVE_FLAGS,
  'packMoves',
  'chordRate',
  'gtrShape',
  'gtrAmp',
  'mst',
  'voxDb',
  'blkSet',
  'voxPlan',
  'voxManual',
  'form',
  'smpBlk',
  'smpLen',
  'smpStart',
  'smpSrc',
  'digVox',
  'pack',
  'digG',
  'smpKey',
  'penta',
  'dense',
  'leadDbl',
  'split',
  'vint',
  'feel',
  'lanes',
  'kn',
  'scale',
  'hookEvery',
  'pgrit',
  'pspace',
  'bassFollow',
  'gtrFollow',
  'strV',
  'bassV',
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
function snapshot() {
  const o = {};
  SONG_KEYS.forEach(k => {
    if (S[k] !== undefined) o[k] = S[k];
  });
  o.key = (S.key - (S.keyLift || 0) + 12) % 12;
  o.chordsSet = chordsPicked();
  return JSON.parse(JSON.stringify(o));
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
      grooveAudioSave(name).then(() => auSweep());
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
/* crateSheet: see 57-library.js */
