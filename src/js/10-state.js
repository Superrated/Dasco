/* THE STATE: the one object S with everything the user picked, and its first-run values. */
/* ---------- state ---------- */
const S = {
  bpm: 118,
  era: 'disco',
  key: 9,
  playing: false,
  mode: 'hook',
  sel: 'bass',
  seed: [],
  slots: [0, 2, 0, 2],
  slotBass: [null, null, null, null],
  follow: {},
  lpf: {},
  auto: false,
  songPos: 0,
  kit: null,
  bassStyle: null,
  hookKind: null,
  bassTone: null,
  hookTone: null,
  grit: 0.3,
  dark: false /* DARK HOUSE (46l-night.js) */,
  pgrit: {},
  pspace: {},
  lfo: {} /* v1.972 FILTER LFO per part (46j-lfo.js) */,
  players: {},
  bassMode: 'finger',
  wah: false,
  pump: 0.12,
  fx: { fl: 0, ph: 0, fi: 0, ec: 0, rv: 0, target: 'all' },
  plan: null,
  pbar: 0,
  qChord: null,
  editSlot: null,
  stopSlot: 0,
  vox: [0, 1, 2, 3].map(i => ({ buf: null, tune: 0, stut: false, echo: false, loop: 0, worn: 0, nudge: 0 })),
  loose: 0.3,
  walk: { step: 0, cards: {}, cur: {} },
  qCard: null,
  bassFollow: true,
  strV: 2,
  bassV: 2,
  ancV: 2,
  half: null,
  scale: 'aeolian',
  hookEvery: 4,
  /* A/B PATTERNS (50p-vlayer.js): the pattern context is session state (module-held,
     never saved); vGhost = the song's strings-ghost rule in B verses
     ('on' keeps the ghost under a B hook; anything else: the ghost steps aside) */
  vGhost: null,
  swing: null,
  vamp: 0,
  blk: 0,
  qBlk: null,
  songPos: 0,
  live: {},
  curBar: null,
  keysSound: null,
  hsOct: false,
  light: false,
  vstep: 0,
  abs: 0,
  voff: 0,
  nextT: 0,
  fillEnd: -1,
  latch: false,
  tab: 'fx',
  ui: { s: -1, bar: 0, v: 0 },
  kickFlash: 0
};
const DEFSEED = [0, 3, 6, 10, 12, 16, 19, 22, 26, 28, 30];
const DEFDENS = { drums: 0.6, perc: 0.45, bass: 0.55, chank: 0.6, keys: 0.4, lead: 0.45, hstr: 0.35 };
function initState() {
  S.seed = Array(32).fill(false);
  DEFSEED.forEach(s => (S.seed[s] = true));
  PL.forEach(p => {
    S.players[p] = { pat: [], dens: DEFDENS[p], rs: rint(), lock: false, mute: false, kept: false };
  });
  regenAll(true);
}
