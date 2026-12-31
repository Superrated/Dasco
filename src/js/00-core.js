/* THE CORE: helpers, the version number, music theory (scales, chords, chordNotes, bassNote), the part list PL and
   colours COL, and the guards that keep parts out of each other's way (rubGuard, underHook, seamRub). */
'use strict';
/* v1.787 the browser's own Math.random, kept before any seeded deal can swap it: playback
   pre-planning (prePlan/clockCalm) runs on it, so live humanize jitter never eats a seeded
   deal's stream (REVIEW / TODAY / test deals were not reproducible because of that). */
const NATIVE_RANDOM = Math.random;
const VERSION = '2.206';
/* v1.030 QUIET ERRORS: the places that catch an error and carry on (stopping a sound that already stopped, a phone without a feature, storage that is full)
   hand the error to quiet(). In dev mode (tap the about line in MENU seven times) each different error is logged once in the browser console, with where it
   came from, so a real bug can no longer hide there. For everyone else nothing changes */
const QUIET_SEEN = new Set();
/* THE AUDIO'S OWN DICE (2026-12-17, plan of attack step 1.2). The voices used to draw from Math.random — the
   same stream the note decisions draw from — so a planner that skips the audio (NOTE_ONLY: REVIEW, song MIDI
   export, the Node lab and scorecard) re-diced the notes against real playback (up to ~2 points apart on string
   clashes, v1.896). Every playback/initialisation draw in the audio engine now uses ARND, a separate seeded
   stream (mulberry32), so planning and playback make the same note decisions. Kit and percussion renders keep
   their own seeded swaps (renderRng / kitStep set Math.random to a per-kit stream while they render). */
const ARND = (() => {
  let s = 0x2f6b9e1d;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
function quiet(e) {
  try {
    if (typeof dbgNote === 'function') dbgNote('caught', e);
    if (!(typeof isDev === 'function' && isDev())) return;
    const k = String((e && e.message) || e);
    if (QUIET_SEEN.has(k)) return;
    QUIET_SEEN.add(k);
    console.warn('[Disco Dasco] caught and carried on:', e);
  } catch (x) {
    /* never throw from here */
  }
}
{
  const spc = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function (id) {
    try {
      spc.call(this, id);
    } catch (e) {
      quiet(e);
    }
  };
}
const $ = s => document.querySelector(s);
const el = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rint = () => (Math.random() * 1e9) | 0;
const pick = (r, a) => a[Math.floor(r() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- music ---------- */
const NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const SCALE = [0, 2, 3, 5, 7, 8, 10];
/* scales Sgt. Groove offers on the KEY step. The six chords follow the scale (built from its own notes), the 7th is a borrowed IV9. */
const SCALES = {
  aeolian: { n: 'MINOR', d: 'classic, moody', s: [0, 2, 3, 5, 7, 8, 10] },
  dorian: { n: 'DORIAN', d: 'soulful, a bit brighter', s: [0, 2, 3, 5, 7, 9, 10] },
  phrygian: { n: 'PHRYGIAN', d: 'dark, a Spanish edge', s: [0, 1, 3, 5, 7, 8, 10] },
  harmonic: { n: 'HARMONIC MINOR', d: 'Italo drama', s: [0, 2, 3, 5, 7, 8, 11] },
  mixolydian: { n: 'MIXOLYDIAN', d: 'sunny funk', s: [0, 2, 4, 5, 7, 9, 10] },
  ionian: { n: 'MAJOR', d: 'happy, uplifting', s: [0, 2, 4, 5, 7, 9, 11] }
};
const CH = [
  { off: 0, t: [0, 3, 7, 10], v: [3, 7, 10, 14], n: 'm9' },
  { off: 3, t: [0, 4, 7, 11], v: [4, 7, 11, 14], n: 'maj9' },
  { off: 5, t: [0, 3, 7, 10], v: [3, 7, 10, 14], n: 'm9' },
  { off: 7, t: [0, 3, 7, 10], v: [3, 7, 10, 17], n: 'm11' },
  { off: 8, t: [0, 4, 7, 11], v: [4, 7, 11, 14], n: 'maj9' },
  { off: 10, t: [0, 4, 7, 10], v: [4, 7, 10, 14], n: '9' },
  { off: 5, t: [0, 4, 7, 10], v: [4, 7, 10, 14], n: '9' },
  /* colour chords from the research: i 7sus4, IV13, VI6, major V7 (soul turnaround), Dorian ii m9 */
  { off: 0, t: [0, 5, 7, 10], v: [5, 7, 10, 14], n: '7sus4' },
  { off: 5, t: [0, 4, 7, 10], v: [4, 10, 14, 21], n: '13' },
  { off: 8, t: [0, 4, 7, 9], v: [4, 7, 9, 14], n: '6/9' },
  { off: 7, t: [0, 4, 7, 10], v: [4, 7, 10, 14], n: '9' },
  { off: 2, t: [0, 3, 7, 10], v: [3, 7, 10, 14], n: 'm9' },
  { off: 9, t: [0, 3, 7, 10], v: [3, 7, 10, 17], n: 'm11' },
  /* v1.0: the minor iv (the gospel chord): the IV turning minor */
  { off: 5, t: [0, 3, 7, 10], v: [3, 7, 10, 14], n: 'm9' },
  /* v1.737 PALETTE: index 14 stays the passing-chord scratch slot (setCi rewrites it), never a slot chord.
     New chords append from 15 so saved grooves keep their slots: VII maj9, I9 (pulls to iv), II9 (pulls to V),
     ii half-diminished (the turnaround). applyScale gives each its scale-aware root. */
  { off: 0, t: [0, 3, 7, 10], v: [3, 7, 10, 14], n: 'pass' },
  { off: 10, t: [0, 4, 7, 11], v: [4, 7, 11, 14], n: 'maj9' },
  { off: 0, t: [0, 4, 7, 10], v: [4, 7, 10, 14], n: '9' },
  { off: 2, t: [0, 4, 7, 10], v: [4, 7, 10, 14], n: '9' },
  { off: 2, t: [0, 3, 6, 10], v: [3, 6, 10, 14], n: 'm7♭5' }
];
const PL = ['drums', 'perc', 'bass', 'chank', 'keys', 'lead', 'hstr'];
const LABEL = {
  drums: 'DRUMS',
  perc: 'PERC',
  bass: 'BASS',
  chank: 'GUITAR',
  keys: 'CHORDS',
  lead: 'HOOK',
  hstr: 'ANSWER' /* one name for the strings layer everywhere (UI audit Phase 1, 2026-12-21): ANSWER, as on the step */,
  vox: 'VOCALS'
};
const COL = {
  key: '#e9b949',
  seed: '#e9b949',
  drums:
    '#e8895a' /* v1.779 divorced from --gold (port of the stopped sweep's choice): the kit is its own warm colour, gold is selection + the primary action only */,
  perc: '#f3a712',
  bass: '#e4572e',
  chank: '#2fa89a',
  keys: '#a297e0',
  lead: '#a7c957',
  hstr: '#e889a8',
  pack: '#f3e6d0',
  vox: '#f3e6d0',
  mix: '#c9b89f'
};
const ERA = {
  disco: {
    swing: 0.56,
    bpm: 118,
    lead: 'riff',
    htone: 'vapluck',
    btone: 'round',
    keys: 'rhodes',
    kit: '707',
    bass: 'chic',
    le: 0.15
  },
  space: {
    swing: 0.54,
    bpm: 108,
    lead: 'arp',
    htone: 'supersaw',
    btone: 'moog',
    keys: 'pad',
    kit: '808',
    bass: 'moog',
    le: 0.45
  },
  house: {
    swing: 0.58,
    bpm: 124,
    lead: 'riff' /* v1.110 was 'acid': the acid line is dropped */,
    htone: 'stab',
    btone: 'fm',
    keys: 'piano',
    kit: '909',
    bass: 'octave',
    le: 0.2
  }
};
/* DOMINANT CHORDS SOFTENED (2026-12-18, lane chord palettes; Wim: "check up on what actual songs in their genres use").
   On records a bare dominant 7th is rare: it comes with a sus4, as a 6 / 13, or as a plain triad. Here dominant-type
   chords (major 3rd + flat 7th) sat under 28% of steps with both tones spelled for every part, and carried 65% of
   the tritones between layers. DOMSOFT: 0 = as it was; 'six' = no 7th (the 6th where the scale has it, else the
   plain triad: the major V of a minor key keeps its 3rd); 'sus' = the 3rd becomes the 4th, the 7th stays (9sus4).
   A softened chord never adds a tone from outside the scale (domSoften): where the sus form would, the chord takes
   the no-7th form instead.
   Covers the chords the scale makes (CH 0-5) and the borrowed IV9, IV13 and major V9 (CH 6, 8, 10). The two pull
   chords (16, 17) keep their 7th: the pull is their job. Read by applyScale only: domSoftSet flips it on a
   playing groove. */
let DOMSOFT = 0;
const CH_FIXED0 = {};
[6, 8, 10].forEach(k => (CH_FIXED0[k] = { t: CH[k].t, v: CH[k].v, n: CH[k].n })); /* the table's own arrays: softening assigns new ones, never writes into these */
function domSoften(k, sc) {
  const C = CH[k],
    mode = typeof domSoftMode === 'function' ? domSoftMode() : DOMSOFT; /* stage E: the Sound World's default (00c-harmony.js) */
  if (!mode || !C || C.t[1] !== 4 || C.t[3] !== 10) return;
  /* every tone a softened chord adds is in the groove's scale (v1.917, the scale check): the sus form only where
     the chord's 4th and flat 7th both are (not the IV of harmonic minor, nor the borrowed IV7 in major or
     mixolydian: those take the no-7th form), the 6th only where the scale has it (else the plain triad), and the
     9th on top only where it is a major 9th of the scale (else the 5th again, or the 4th again on a sus chord). */
  const has = iv => sc.includes((((C.off + iv) % 12) + 12) % 12),
    ninth = has(14);
  if (mode === 'sus' && has(5) && has(10)) {
    C.t = [0, 5, 7, 10];
    C.v = [5, 7, 10, ninth ? 14 : 17];
    C.n = '9sus4';
    return;
  }
  const six = has(9) ? 9 : 12;
  C.t = [0, 4, 7, six];
  C.v = [4, 7, six, ninth ? 14 : 19];
  C.n = six === 9 ? '6/9' : ninth ? 'add9' : 'maj';
}
function domSoftSet(mode) {
  DOMSOFT = mode || 0;
  applyScale();
  if (typeof PL !== 'undefined' && typeof dropCache === 'function') PL.forEach(q => dropCache(q));
}
function applyScale() {
  const sc = (SCALES[S.scale] || SCALES.aeolian).s;
  for (const k in CH_FIXED0) if (CH[k].t !== CH_FIXED0[k].t) Object.assign(CH[k], CH_FIXED0[k]); /* a softened borrowed chord goes back to the table's own */
  SCALE.splice(0, 7, ...sc);
  const st = i => sc[i % 7] + 12 * Math.floor(i / 7);
  [0, 2, 3, 4, 5, 6].forEach((d, k) => {
    const r = st(d),
      t = [0, st(d + 2) - r, st(d + 4) - r, st(d + 6) - r];
    let n9 = st(d + 8) - r;
    if (n9 === 13) n9 = 17;
    const q = t[1] === 3 ? (t[2] === 6 ? 'm7♭5' : 'm9') : t[3] === 11 ? 'maj9' : '9';
    CH[k].off = r;
    CH[k].t = t;
    CH[k].v = [t[1], t[2], t[3], n9];
    CH[k].n = n9 === 17 && q === 'm9' ? 'm11' : q;
  });
  CH[6].off = st(3);
  CH[7].off = 0;
  CH[8].off = st(3);
  CH[9].off = st(5);
  CH[10].off = st(4);
  CH[11].off = st(1);
  CH[13].off = st(3);
  CH[12].off = 9;
  /* v1.737 the appended chords, scale-aware: VII maj9 sits on the seventh degree, I9 on home,
     II9 and ii half-diminished on the supertonic (the pull to V and the turnaround in every scale) */
  CH[15].off = st(6);
  CH[16].off = 0;
  CH[17].off = 2;
  CH[18].off = 2;
  [0, 1, 2, 3, 4, 5, 6, 8, 10].forEach(k => domSoften(k, sc));
}
/* v1.737 PALETTE + FOLLOW helpers. Every chord carries the scale it implies, so a part can follow
   the chord's own colour (a dominant brings mixolydian, half-diminished brings locrian). */
const CH_META = {
  15: { mood: 'bright lift', say: 'the bright major chord under home' },
  16: { mood: 'gospel pull', say: 'pulls to the iv chord' },
  17: { mood: 'fifths pull', say: 'pulls to the V chord' },
  18: { mood: 'turnaround', say: 'the half-diminished turn home' }
};
function chordScale(ci) {
  const t = (CH[ci] || CH[0]).t;
  if (t[1] === 3 && t[2] === 6) return [0, 1, 3, 5, 6, 8, 10]; /* locrian */
  if (t[1] === 3) return [0, 2, 3, 5, 7, 9, 10]; /* dorian */
  if (t[1] === 5) return [0, 2, 4, 5, 7, 9, 10]; /* sus: mixolydian */
  if (t[3] === 11) return [0, 2, 4, 6, 7, 9, 11]; /* maj9: lydian */
  return [0, 2, 4, 5, 7, 9, 10]; /* dominant: mixolydian */
}
const chordPcs = ci => [...new Set(CH[ci].t.concat(CH[ci].v).map(q => (CH[ci].off + q) % 12))];
/* v1.757 APPROACH LISTS, generated (Impro-Visor's vocab carries a hand-written approach list per chord
   tone; Dasco derives its own from CH, so it is right for every chord type — the appended 15-18 and the
   passing slot included — in every scale applyScale builds). One entry per chord tone (CH[ci].t order),
   offsets in semitones from the chord root: semi = the chromatic neighbours (tone -1 / +1), step = the
   nearest tones of the chord's own scale (chordScale) below / above, wrapping over the octave. */
function chordApproaches(ci) {
  const C = CH[ci];
  if (!C) return [];
  const sc = chordScale(ci),
    ext = [...sc.map(s => s - 24), ...sc.map(s => s - 12), ...sc, ...sc.map(s => s + 12), ...sc.map(s => s + 24)];
  return C.t.map(tv => {
    const i = ext.indexOf(tv, sc.length * 2);
    return { tone: tv, semi: [tv - 1, tv + 1], step: i > 0 ? [ext[i - 1], ext[i + 1]] : [tv - 2, tv + 2] };
  });
}
/* n scale steps from a chord's root in the chord's own scale, as a semitone offset (the turnaround walk) */
function chordStepOff(ci, n) {
  if (!n || !CH[ci]) return 0;
  const sc = chordScale(ci),
    ext = [...sc.map(s => s - 24), ...sc.map(s => s - 12), ...sc, ...sc.map(s => s + 12), ...sc.map(s => s + 24)];
  return ext[ext.indexOf(0, sc.length * 2) + n];
}
function chordOutside(ci) {
  const sc = (SCALES[S.scale] || SCALES.aeolian).s;
  return chordPcs(ci).filter(pc => !sc.includes(pc)).length;
}
function chordGroup(ci) {
  if ([10, 16, 17, 18].includes(ci)) return 'pulls';
  return chordOutside(ci) === 0 ? 'inkey' : 'borrowed';
}
function chordRoman(ci) {
  const sc = (SCALES[S.scale] || SCALES.aeolian).s,
    off = CH[ci].off % 12,
    RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  let d = sc.indexOf(off),
    acc = '';
  if (d < 0) {
    d = sc.findIndex(x => x > off);
    if (d < 0) d = 0;
    acc = (off - sc[(d + 6) % 7] + 12) % 12 === 1 ? '♯' : '♭';
    d = (d + 6) % 7;
  }
  const t = CH[ci].t,
    rn = t[1] === 3 ? RN[d].toLowerCase() : RN[d];
  return acc + rn + (t[1] === 3 && t[2] === 6 ? 'ø' : '');
}
/* the picker hides the scratch slot, exact duplicates in this scale, VII maj9 where it turns to
   mush (major/harmonic), and fixed shapes that land 3+ notes outside the scale */
function chordShown(ci) {
  if (ci === 14 || !CH[ci]) return false;
  if (ci === 15 && (S.scale === 'ionian' || S.scale === 'harmonic')) return false;
  const key = c => (c.off % 12) + ':' + c.t.join(',') + ':' + c.v.join(',');
  for (let i = 0; i < ci; i++) if (i !== 14 && key(CH[i]) === key(CH[ci])) return false;
  return chordGroup(ci) === 'pulls' || chordOutside(ci) < 3;
}
/* note names spelled for the key: sharp keys get sharps, flat keys get flats */
const NOTE_S = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
  NOTE_F = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const REL = { aeolian: 3, harmonic: 3, dorian: 10, phrygian: 8, mixolydian: 5, ionian: 0 };
/* Camelot wheel code of the key signature, the way DJs mix in key (A = minor side, B = major side) */
function camelot(k, sc) {
  k = k == null ? S.key : k;
  sc = sc || S.scale;
  const par = (k + (REL[sc] || 0)) % 12,
    n = [8, 3, 10, 5, 12, 7, 2, 9, 4, 11, 6, 1][par];
  return n + (sc === 'ionian' || sc === 'mixolydian' ? 'B' : 'A');
}
function nnFor(pc, k, sc) {
  const rel = (k + (REL[sc] ?? 3)) % 12,
    flat =
      [5, 10, 3, 8, 1].includes(rel) || (rel === 6 && (sc === 'aeolian' || sc === 'harmonic' || sc === 'phrygian'));
  return (flat ? NOTE_F : NOTE_S)[((pc % 12) + 12) % 12];
}
const nn = pc => nnFor(pc, S.key, S.scale);
/* one key notation everywhere (UI audit Phase 1, 2026-12-21): "A min", "A dor", "A mix" —
   the top bar, SETTINGS and the save sheet all read this one function */
const keyLabel = () =>
  nn(S.key) +
  ({ aeolian: ' min', ionian: ' maj', dorian: ' dor', phrygian: ' phr', harmonic: ' harm', mixolydian: ' mix' }[S.scale] ||
    ' min');
const chordName = i => nn((S.key + CH[i].off) % 12) + CH[i].n;
/* v0.187: every chord root sits in the octave nearest the key's root (tonic between C2 and B2), so one chord never jumps an octave above the others */
/* v1.0: the bass follows the chords only once you picked chords (and said FOLLOW); before that it stays on the home chord */
/* v1.005: chords count as picked when a chords card was picked in this groove OR the groove was saved with chords (S.chordsSet).
   A saved groove did not remember this, so an opened groove played its bass on the home chord under every chord change */
const chordsPicked = () => !!(S.walk && S.walk.cur && S.walk.cur.keys) || !!S.chordsSet;
/* v1.460 the bass moves through the progression from the start (before any chords are picked, the groove's default one) */
/* v1.810 Wim: picking a bass should not already play a chord progression. Until chords are picked
   (the CHORDS step, a dealt groove, or an opened groove that has its chords), the bass plays its
   line over the first chord only; once chords are picked it follows them. */
const bassFollows = () => S.bassFollow !== false && chordsPicked();
/* v1.0 CHORD RATE: 1 = a chord per bar (4-bar progression), 2 = each chord held 2 bars (8-bar progression) */
/* VERSE B VAMP (some packs): while VB is set, the song plays two chords of its own, one per bar. slotRaw is always the groove's own progression */
let VB = null;
const slotRaw = bar =>
  S.chordRate === 2 ? S.slots[Math.floor(bar / 2) % 4] : S.slots[((bar % 4) + 4) % 4];
/* v1.215 CHORUS LIFT: in the HOOK and the PEAK the progression starts on its third chord (i-VI-III-VII becomes III-VII-i-VI), so the chorus
   feels like a new place with the same chords. Only when the progression has 3 or more different chords, and only in a song */
const chorusRot = () =>
  S.mode === 'track' && S.chorusLift !== false && (S.blk === 4 || S.blk === 6) && new Set(S.slots || []).size >= 3
    ? 2 * (S.chordRate === 2 ? 2 : 1)
    : 0;
const slotAt = bar => (VB ? VB[((bar % VB.length) + VB.length) % VB.length] : slotRaw(bar + chorusRot()));
/* TWO CHORDS IN A BAR (Wim 2026-12-23): S.half[slot] is the chord of that slot's second half, one you choose; null = one chord. The old
   S.split (the second half plays the next bar's chord early) still plays in grooves saved with it; halfOwn() turns it into chosen chords. */
const halfCi = bar => {
  if (VB || S.chordRate === 2 || !S.half) return null;
  const h = S.half[(((bar + chorusRot()) % 4) + 4) % 4];
  return h != null && CH[h] ? h : null;
};
/* the chord at a bar and a 16th in it, both kinds of split */
const slotAtS = (bar, bs) => {
  if (!(bs >= 8)) return slotAt(bar);
  const h = halfCi(bar);
  if (h != null) return h;
  return !VB && S.chordRate !== 2 && typeof splitOld === 'function' && splitOld(bar % 4) ? slotAt(bar + 1) : slotAt(bar);
};
function halfOwn() {
  if (!S.half) S.half = [null, null, null, null];
  if (S.split) for (let b = 0; b < 4; b++) if (S.half[b] == null && splitOld(b)) S.half[b] = S.slots[(b + 1) % 4];
  S.split = 0;
  if (S.chordRate === 2) S.chordRate = 1;
  return S.half;
}
/* THE HOME ANCHOR (Wim 2026-12-23: "do we use the scale notes or better the first chord notes?"). A part that STAYS hung on slot 1:
   changing chord 1 alone moved the tune in bars 2-4 of 48 of 54 dealt grooves, and 1 loop in 5 does not start at home. Now it hangs on
   the key: the hook on the key's own chord, a holding bass, guitar or string line on the home chord as the loop spells it. S.ancV 2 = a
   groove made since; a saved groove without it keeps slot 1, its saved sound. ANCKEY_OFF = everything on slot 1 (TODAY anckey-*). */
let ANCKEY_OFF = false,
  ANCKEY_ALL = false; /* a listening item: the new anchor on a saved groove */
const ancKey = () => (S.ancV === 2 || ANCKEY_ALL) && !ANCKEY_OFF;
const ancCi = () => (ancKey() ? 0 : S.slots[0]);
const holdCi = () => {
  if (!ancKey()) return S.slots[0];
  const f = S.slots.find(c => CH[c] && ((CH[c].off % 12) + 12) % 12 === 0);
  return f != null ? f : 0;
};
/* v1.737 SLASH BASS: S.slotBass[slot] is a chord-tone index (1 = 3rd, 2 = 5th, 3 = 7th) the bass
   sits on instead of the root, for descending-bass lines (15% of corpus bars are inversions).
   slotIx is which slot sounds at a bar/16th, so the bass knows whose slash it is. */
function slotIx(bar, bs) {
  if (VB) return null;
  const b = bar + chorusRot();
  if (S.chordRate === 2) return Math.floor(b / 2) % 4;
  if (bs >= 8 && halfCi(bar) != null) return null; /* a chosen second chord has no slash of its own */
  let k = ((b % 4) + 4) % 4;
  if (bs >= 8 && typeof splitOld === 'function' && splitOld(b % 4)) k = (k + 1) % 4;
  return k;
}
function slashDelta(ci, slot) {
  const v = slot != null && S.slotBass ? S.slotBass[slot] : null;
  if (!v || !CH[ci] || ci === 14) return 0;
  const iv = CH[ci].t[v] || 0;
  return iv > 6 ? iv - 12 : iv;
}
/* the two vamp chords, by scale: the pair that shares the fewest chords with the verse wins (first pair on a tie); never a diminished chord */
const VB_PAIRS = {
  aeolian: [
    [0, 6],
    [4, 5]
  ],
  dorian: [
    [0, 6],
    [1, 5]
  ],
  phrygian: [
    [0, 5],
    [1, 4]
  ],
  harmonic: [
    [0, 6],
    [4, 2]
  ],
  mixolydian: [
    [0, 5],
    [2, 5]
  ],
  ionian: [
    [4, 2],
    [2, 3]
  ]
};
function vbPair() {
  const P = (VB_PAIRS[S.scale] || VB_PAIRS.aeolian).filter(q => q.every(c => CH[c] && CH[c].n !== 'm7♭5')),
    sl = S.slots || [],
    sh = q => q.filter(c => sl.includes(c) || (c === 6 && sl.includes(2)) || (c === 2 && sl.includes(6))).length;
  if (!P.length) return [0, 0];
  return P.slice().sort((a, b) => sh(a) - sh(b))[0];
}
/* BRIDGE (2026-12-24, Wim: "Only if it kept safe"): a tile you choose plays four other chords of the groove's own scale, one a bar, twice round.
   Safe: only the scale's own chords (no borrowed ones, no diminished), never starting at home, the last one leans back to the first chord of what
   follows, and hook and strings rest (blockPlan) so no tune meets a chord it was not made for. Of each scale's rows the one that
   shares the fewest bars with the groove's own chords plays. */
const BRG_ROWS = {
  aeolian: [
    [2, 5, 1, 5],
    [4, 5, 2, 3],
    [2, 3, 4, 5]
  ],
  dorian: [
    [1, 5, 2, 5],
    [5, 2, 1, 5],
    [2, 3, 1, 5]
  ],
  phrygian: [
    [4, 1, 2, 5],
    [2, 1, 4, 5]
  ],
  harmonic: [
    [2, 4, 2, 3],
    [4, 2, 4, 3]
  ],
  mixolydian: [
    [2, 5, 4, 3],
    [5, 2, 4, 3],
    [4, 2, 5, 3]
  ],
  ionian: [
    [4, 2, 4, 3],
    [2, 1, 4, 3],
    [2, 3, 4, 3]
  ]
};
function brgSlots() {
  const sl = S.slots || [],
    same = q => q.filter((c, i) => c === sl[i % 4]).length * 3 + (q[0] === sl[0] ? 4 : 0) + q.filter(c => sl.includes(c)).length;
  return (BRG_ROWS[S.scale] || BRG_ROWS.aeolian).slice().sort((a, b) => same(a) - same(b))[0];
}
const bassCi = (bar, bs) => (bassFollows() ? slotAtS(bar, bs) : holdCi());
/* BASS PEDAL (2026-12-14): this bar pedals when the dealt bass card carries
   pedal: 1 (BASS_PEDAL styles, baked at deal time like the hook stay flag),
   the bar's own chord is not home, the NEXT bar comes home, and the home
   root fits the sounding chord — in the chord's own scale and not a
   half-step rub against any chord tone. That is the records' ~1-in-5 pedal
   bar, always as the setup for the return home. Turnaround bars and the
   verse-B vamp keep their own machinery; a MINE bass (own) never pedals —
   the editor pin will be its manual version. */
/* the home chord of a slot list: the one rooted on the key (off 0),
   else the first slot. Anchored notes resolve against it. */
const homeCiIn = sl => {
  const f = (sl || []).find(c => CH[c] && ((CH[c].off % 12) + 12) % 12 === 0);
  return f != null ? f : sl && sl[0];
};
/* v1.848 WRITTEN OVER (Wim, 2026-12-15: "the pattern and the progression are interrelated"): a note you type in an
   editor remembers the chord its bar was playing (wc). A ⚓ pinned or AUTO ⚓ note keeps the pitch you heard when you
   typed it — R 2 3 … counted from THAT chord — instead of the same key read from the home chord. A note without wc
   (older patterns, dealt cards) reads the home chord as before. In the editor events wc sits at KP_WC[part]. */
const wcOf = (e, sl) => (e && e.wc != null && e.wc !== 14 && CH[e.wc] ? e.wc : homeCiIn(sl || S.slots));
const KP_WC = { bass: 8, lead: 7, hstr: 9 };
/* COPY STAYS A CARD (Wim, 2026-12-20: "B"): a START FROM WHAT I HAVE copy you have not edited yet (spec.ownCopy) still
   plays like the card: the band's play-time passes (lock pass, phrase ends, eight bars, pushes, the bass pass, pedal
   bars) keep working on it. Your first edit makes the whole copy yours and they stand down, as for any written line.
   ownHeld(sp) = "these notes are the player's: leave them". COPYCARD_OLD = every copy is yours at once (as before). */
let COPYCARD_OLD = false;
const ownHeld = sp => !!(sp && (sp.own || sp.ownN || sp.ownEv) && (COPYCARD_OLD || !sp.ownCopy));
const bassPedalBar = bar => {
  if (!bassFollows() || VB || (S.turnaround && bar % 8 === 7) || S.flTurn === bar) return false;
  const P = S.players && S.players.bass,
    sp = P && (P.spec || P.f);
  if (!sp || sp.pedal !== 1 || ownHeld(sp)) return false;
  /* THE BASS CARD REWRITE (2026-12-18): LIVE records hold a pedal bar in 17% of sections (0.27 bars in 8) and the dealt
     pedal styles held ~5x that (tools/lab/bass_pedal.py), so LIVE has no automatic pedal bar; the other worlds keep it */
  if (typeof worldId === 'function' && worldId() === 'live')
    return false;
  const home = holdCi(),
    ci = slotAt(bar),
    ni = slotAt(bar + 1);
  if (halfCi(bar) != null || !CH[home] || !CH[ci] || !CH[ni] || CH[ci].off === CH[home].off || CH[ni].off !== CH[home].off) return false;
  const rp = (((S.key + CH[home].off) % 12) + 12) % 12,
    tones = CH[ci].v.concat(CH[ci].t).map(t => (((S.key + CH[ci].off + t) % 12) + 12) % 12);
  if (tones.some(t => [1, 11].includes((t - rp + 12) % 12))) return false;
  return chordScale(ci)
    .map(x => (((S.key + CH[ci].off + x) % 12) + 12) % 12)
    .includes(rp);
};
/* v1.1 BASS REGISTER, from 23 reference songs (Song Analyzer): their basses centre on A1 to A#1 and mostly sit between A1 and D2.
   The key note used to sit between C2 and B2, so in G, G#, A, A# and B the bass played a full octave above the records.
   Now the key note sits between G1 and F#2: those five keys drop an octave, the other seven stay where they were. Nothing goes below E1 */
/* THE PART SPREAD (stage D, 00b-spread.js): the key note's lowest place is a setting (F1 = 29); 31 = G1 as before */
const bassTonic = () => {
  const c = spreadCfg('bass'),
    lo = c ? c.low : 31;
  return lo + ((((S.key - lo) % 12) + 12) % 12);
};
const bassRoot = i => {
  const t = bassTonic(),
    pc = (((S.key + CH[i].off) % 12) + 12) % 12;
  let m = t + ((((pc - t) % 12) + 12) % 12);
  if (m - t > 6) m -= 12;
  if (m < 28) m += 12;
  return m;
};
const bassBase = () => bassTonic();
function snap(m) {
  const pc = (((m - S.key) % 12) + 12) % 12;
  return SCALE.includes(pc) ? m : m - 1;
}
/* v1.403 CHORD FIX: the chord shapes are fixed minor-key shapes, so in a dorian, major or mixolydian key a chord can hold a note outside
   the scale (MOODY's iv m9 has A-flat where dorian has A). Any part that picks notes from the scale could then land a semitone from it.
   A scale note a semitone from such an outside chord note becomes that chord note; every other note is left alone */
function chordFix(m, ci) {
  if (ci == null || !CH[ci] || typeof SCALE === 'undefined') return m;
  const pc = q => ((q % 12) + 12) % 12,
    sc = SCALE.map(x => (x + S.key) % 12),
    p = pc(m);
  if (!sc.includes(p)) return m;
  const rp = S.key + CH[ci].off;
  for (const t of CH[ci].v.concat(CH[ci].t)) {
    const c = pc(rp + t);
    if (sc.includes(c)) continue;
    if (pc(c - p) === 1) return m + 1;
    if (pc(p - c) === 1) return m - 1;
  }
  return m;
}
/* v1.737 BAND-WIDE COLOUR: the chord colour the keys card dealt now colours the whole band
   (guitar shapes, string chords, hook chord tones read the same intervals). Corpus: triads 28%
   of bars, 6/add9 19%, sus ~8% — SIX and THIRTEEN join nine/seven/triad/quartal/sus/spread. */
const COLOURS = ['nine', 'seven', 'triad', 'six', 'thirteen', 'quartal', 'sus', 'spread'],
  COLOUR_N = {
    nine: '9THS',
    seven: '7THS',
    triad: 'TRIADS',
    six: '6/9',
    thirteen: '13THS',
    quartal: 'QUARTAL',
    sus: 'SUS',
    spread: 'SPREAD'
  };
const chordColour = () =>
  (typeof HARM_COLFORCE !== 'undefined' && HARM_COLFORCE) /* stage E TODAY: the side plays the world's colour on a saved groove */ ||
  ((S.players && S.players.keys && S.players.keys.spec) || {}).col ||
  'nine';
/* CLAUDE NOTE-FAULTS #1: an ADDED colour note must live in the groove's scale.
   Candidates are the written interval, then a semitone down, then a semitone
   up (the diatonic neighbour in the cases that occur: the flat 9th in
   phrygian, the flat 6th in aeolian). An in-key candidate that would sit a
   semitone above one of the chord's voiced tones (its 3rd, 5th or 7th — the
   cluster the folded voicing would sound) loses to a clean one; if no
   candidate is in the scale, fall back to the chord's own seventh rather
   than inventing another fixed interval. */
function colourSnap(ci, iv) {
  const C = CH[ci];
  if (!C) return iv;
  const sc = (SCALES[S.scale] || SCALES.aeolian).s,
    pcOf = x => (((C.off + x) % 12) + 12) % 12,
    inKey = x => sc.includes(pcOf(x)),
    above = x => [C.t[1], C.t[2], C.t[3]].some(t => pcOf(x) === (((t + 1) % 12) + 12) % 12);
  let best = null,
    bs = 9;
  for (const x of [iv, iv - 1, iv + 1]) {
    if (!inKey(x)) continue;
    const s = above(x) ? 1 : 0;
    if (s < bs) {
      bs = s;
      best = x;
    }
  }
  return best != null ? best : C.t[3];
}
function colourIntervals(ci, col) {
  const C = CH[ci],
    t = C.t;
  col = col || chordColour();
  if (col === 'seven' || col === 'spread') return t;
  if (col === 'sus2') return [2, t[2], t[3], 12];
  if (col === 'triad') return t.slice(0, 3);
  /* the fixed tables ignored the chord and the scale: quartal put a flat 3rd
     and flat 7th on major chords, six/thirteen always added a major 6th/9th,
     and sus used a literal fifth even on a flat-5 chord. The rebuilt colours
     take their chord tones from CH[ci].t and snap only the added notes. */
  if (col === 'six') return [t[1] === 5 ? 5 : t[1], t[2], colourSnap(ci, 9), colourSnap(ci, 14)];
  if (col === 'thirteen')
    return [t[1], t[3], colourSnap(ci, 14), t[1] === 3 ? colourSnap(ci, 17) : colourSnap(ci, 21)];
  if (col === 'sus') return [colourSnap(ci, t[1] === 3 ? 2 : 5), t[2], t[3], 12];
  if (col === 'quartal') return [colourSnap(ci, 5), t[3], t[1] + 12, colourSnap(ci, t[1] + 17)];
  return C.v.map(iv => (iv > 12 ? colourSnap(ci, iv) : iv));
}
function chordNotes(ci, base, full) {
  const rp = (S.key + CH[ci].off) % 12;
  return [
    ...new Set((full ? CH[ci].t : colourIntervals(ci)).map(t => base + ((((rp + t - base) % 12) + 12) % 12)))
  ].sort((a, b) => a - b);
}

/* v1.160 CHORD COLOUR per chord card: 'nine' (the soft rootless 9th voicings, as before), 'seven' (root, 3rd, 5th, 7th) or 'triad'
   (root, 3rd, 5th: the bright piano-house stab). Every chord used to be a rootless 9th, which made all grooves sound alike and tame */
/* v1.172 three more colours: 'quartal' (stacked fourths with the third on top: the Larry Heard / Kerri Chandler deep house chord),
   'sus' (sus2 on minor chords, sus4 on the others: open, never quite resolving) and 'spread' (root and fifth low, third and seventh an octave up) */
function keysChord(ci, base) {
  const col = chordColour();
  if (col === 'nine') return chordNotes(ci, base);
  const C = CH[ci],
    rp = (S.key + C.off) % 12,
    up = (t, b) => b + ((((rp + t - b) % 12) + 12) % 12);
  if (col === 'quartal') {
    const r = up(0, base - 3);
    const Q = colourIntervals(ci, col);
    return [r, r + Q[0], r + Q[1], r + Q[2]];
  }
  if (col === 'spread') {
    const r = up(0, base - 7);
    return [
      r,
      r + C.t[2],
      r + 12 + C.t[1],
      r + 12 + C.t[3]
    ];
  }
  const T =
    col === 'triad'
      ? C.t.slice(0, 3)
      : col === 'sus2'
        ? [0, 2, C.t[2], C.t[3]] /* TODAY taste only: the 2nd replaces the 3rd on every chord */
        : col === 'sus'
          ? [0, colourSnap(ci, C.t[1] === 3 ? 2 : 5), C.t[2], C.t[3]]
          : col === 'six' || col === 'thirteen'
            ? colourIntervals(ci, col)
            : C.t;
  return T.map(t => up(t, base)).sort((a, b) => a - b);
}
/* v1.172 PEDAL: one note (the key's root or fifth) stays on top while the chords move underneath */
function pedalTop(v, ci) {
  const pd = ((S.players && S.players.keys && S.players.keys.spec) || {}).pedal;
  if (pd == null || !v || !v.length) return v;
  let pc = (S.key + pd) % 12;
  /* v1.504 the pedal answers to the chord: when it would sit a half step from a chord tone (colour progressions),
     it moves to the nearest chord tone instead of rubbing all bar */
  if (ci != null && CH[ci]) {
    const rp = (S.key + CH[ci].off) % 12,
      ct = CH[ci].t.map(t => (rp + t) % 12);
    if (!ct.includes(pc) && (ct.includes((pc + 11) % 12) || ct.includes((pc + 1) % 12)))
      pc = ct.reduce(
        (a, b) =>
          Math.min((b - pc + 12) % 12, (pc - b + 12) % 12) < Math.min((a - pc + 12) % 12, (pc - a + 12) % 12) ? b : a,
        ct[0]
      );
  }
  let p = 72;
  while (((p % 12) + 12) % 12 !== pc) p++;
  return v.filter(m => m < p && ((m % 12) + 12) % 12 !== pc).concat(p);
}
/* v1.737 FOLLOW: how a written part travels over the chords. Default (no mode) is AS WRITTEN,
   exactly the old sound; the user can pick OFF (stays on the first chord), HOME (stays in the
   key), SCALE (the sounding chord's own scale), SNAP (lands on chord notes) or CHORD (the
   colour's chord tones 1-3-5-7-9). Playback only: saved patterns are never rewritten. */
const FOLLOW_SAY = {
    off: 'stays on the first chord while the others move. Hypnotic.',
    home: 'stays in the key and ignores the chord changes.',
    scale: "moves with each chord's own scale.",
    snap: 'lands on chord notes, every bar.',
    chord: 'plays the chord tones, 1-3-5-7-9, over every chord.',
    reshape: 'keeps its shape and re-voices only the notes that no longer fit.'
  };
const followModeSet = p => (S.follow && S.follow[p]) || null;
/* HOOK STAY (2026-12-14): the dealt lead spec carries f.stay, baked at deal
   time from the library card's stay flag (21-hook-library.js — RIFF cards).
   A stayed hook plays HOME: it keeps its written pitches in the home key
   while the chords move under it, the way the records play it (corpus: hooks
   stay 41%, follow 20%; the blind A/B: a following wah riff lost 42 of 57
   notes to per-chord transposition and the ear rejected it, while a MELODY
   card over a gentle loop still sounded better following). Specs saved
   before the feature carry no flag and keep following — their saved sound.
   An explicit FOLLOW setting always wins, and deal-time FIT keeps reading
   the explicit setting alone (followModeSet). */
const hookStayCard = () => {
  const P = S.players && S.players.lead,
    sp = P && (P.spec || P.f);
  return !!sp && sp.stay === 1;
};
/* HOOK RESHAPE (2026-12-14): MELODY and LINE cards carry reshape: 1 in the
   library and bake f.reshape the same way — they are the sung lines, and
   the records reshape them (39%) more than they transpose them (20%). */
const hookReshapeCard = () => {
  const P = S.players && S.players.lead,
    sp = P && (P.spec || P.f);
  return !!sp && sp.reshape === 1;
};
/* STAYS / RIDES (Wim 2026-12-21, docs/plan-of-attack.md stage 4): the hook's six OVER CHORDS modes become two.
   STAYS = the default population's path since SIMPLIFICATION STEP 3: the note is scored as written over the home
   chord (hookPitchOf) and the hook resolution pass (50h-hookpass.js) lands a note that does not fit the sounding
   chord on the nearest one that does, passing notes left alone. RIDES = the note keeps its place in the chord and
   moves whole onto every new chord (the arp/stab way). The role sets the start: ARP, STAB cards and an arp or
   stab sound ride, every other card stays — the stay riffs (HOME) and the reshape melodies (RESHAPE) join the
   default path. A saved OVER CHORDS setting maps: CHORD, SCALE -> RIDES; OFF, HOME, SNAP, RESHAPE -> STAYS.
   RIDES_OLD = true: the six modes exactly as before (the TODAY stays-* items). The lead only; strings and bass keep
   their FOLLOW modes. */
let RIDES_OLD = false;
/* a hook written in the editor (a MINE card): its pattern's STAYS / RIDES is the editor's, not a role's */
const hookOwnCard = () => {
  try {
    const H = hookOf(S.players.lead.spec);
    return !!(H && H.own);
  } catch (e) {
    return false;
  }
};
const RIDE_ROLES = ['ARP', 'STAB']; /* CHOP keeps its notes again: Wim, blind, 2026-12-24 (stays-chop-f167-italo, slight) */
const leadRidesSet = () => {
  const v = followModeSet('lead');
  return v ? ['rides', 'chord', 'scale'].includes(v) : null;
};
const leadRides = () => {
  if (hookOwnCard()) {
    const H = hookOf(S.players.lead.spec);
    return !H.auto; /* a hook you wrote: the editor's STAYS / RIDES */
  }
  const v = leadRidesSet();
  if (v != null) return v;
  try {
    return ['arp', 'stab'].includes(hookKind()) || RIDE_ROLES.includes(hookRole());
  } catch (e) {
    return false;
  }
};
const followMode = p =>
  p === 'lead' && !RIDES_OLD
    ? leadRidesSet()
      ? 'rides'
      : null
    : followModeSet(p) ||
      (p === 'lead' && hookStayCard() ? 'home' : p === 'lead' && hookReshapeCard() ? 'reshape' : null);
function nearestPc(m, pcs) {
  const pc = x => ((x % 12) + 12) % 12;
  for (let d = 0; d <= 6; d++) {
    if (pcs.includes(pc(m - d))) return m - d;
    if (pcs.includes(pc(m + d))) return m + d;
  }
  return m;
}
/* STAGE F, THE HOOK MOVES BY STEP (align-to-corpus plan, 2026-12-18). Dealt hooks leap a fourth or more on 34% of their
   moves (records 17%, Wim's 4-star grooves 20%) and span 13 semitones (records 11.6, his 4 stars 12). Three levers, one
   switch: the arp grown from the bassline climbs neighbouring chord notes inside about an octave (it skipped every
   other one over two octaves and more); the line grown from the bassline leaps only on its leap dice; and the dealer
   weighs a hook card's own leaps and span (fitScoreIn). No card's notes change. */
const HOOKSTEP = { leapW: 1.1, leapFree: 0.2, rngW: 0.5, rngFree: 12, growLeapW: 2.5 };
/* GUITAR VARIETY (align-to-corpus stage G, 2026-12-18). Two random grooves share as much rhythm as two records do in
   every part but the guitar (35% alike against 28%): the guitar's cards take turns in the deal (GTRVAR.T). */
const GTRVAR = { T: 0.4 };
/* a hook card's own contour from its dealt notes (one array of pitches per 16th): the share of moves of a fourth or
   more along its top line, and its span in semitones */
function hookContour(N) {
  const pit = [];
  for (const ns of N || []) if (ns && ns.length) pit.push(Math.max(...ns));
  if (pit.length < 3) return null;
  let leaps = 0;
  for (let i = 1; i < pit.length; i++) if (Math.abs(pit[i] - pit[i - 1]) >= 5) leaps++;
  return { leap: leaps / (pit.length - 1), range: Math.max(...pit) - Math.min(...pit) };
}
function followPitch(p, m, ci, m0) {
  const mode = followMode(p);
  if (!mode || ci == null || !CH[ci] || !isFinite(m)) return m;
  if (mode === 'off') return m0 != null && isFinite(m0) ? m0 : m;
  if (mode === 'rides') return m; /* STAYS / RIDES: the chord-relative pitch as written */
  const rp = CH[ci].off % 12;
  /* STAY FIX (2026-12-18): a `stay` line keeps the pitch it was written at over the HOME chord (m0) and only snaps that
     into the key. It used to snap the pitch worked out over the CURRENT chord (m), so the 18 stay riffs followed the
     chord after all. A caller without a home pitch (the strings) is unchanged. */
  if (mode === 'home')
    return nearestPc(
      m0 != null && isFinite(m0) ? m0 : m,
      SCALE.map(x => (x + S.key) % 12)
    );
  /* RESHAPE (2026-12-14, the corpus's third lead behaviour — stay 41%,
     follow 20%, reshape 39%): start from the note as written over the home
     chord (m0) and move it only if it falls outside the sounding chord's
     own scale, to the nearest tone of that scale. Rhythm and contour are
     the phrase's own; only the misfits move, and only just enough. */
  if (mode === 'reshape') {
    const base = m0 != null && isFinite(m0) ? m0 : m,
      pcs = chordScale(ci).map(x => (S.key + rp + x) % 12);
    return pcs.includes(((base % 12) + 12) % 12) ? base : nearestPc(base, pcs);
  }
  if (mode === 'scale') {
    if (chordPcs(ci).includes((((m - S.key) % 12) + 12) % 12)) return m;
    return nearestPc(
      m,
      chordScale(ci).map(x => (S.key + rp + x) % 12)
    );
  }
  if (mode === 'snap')
    return nearestPc(
      m,
      chordPcs(ci).map(x => (S.key + x) % 12)
    );
  return nearestPc(
    m,
    colourIntervals(ci).map(x => (S.key + rp + x) % 12)
  );
}
/* chord vamps per era: i–iv, i–♭VII, Dorian i9–IV9, Italo i–VI–VII, ordered per era (indexes into CH, one chord per bar). VAMP cycles through them. */
const swing = () => {
  /* v1.731 pack swing wins (measured: munich 'straight machine' swung 56-67% because the drum
     card wrote S.swing and the drummer added on top). Your own SWING knob (swingSet) wins over
     the pack and is never overridden; with a pack and no manual swing, the pack's swing is exact. */
  if (S.swingSet && S.swing != null) return S.swing;
  const pk = typeof curPack === 'function' && curPack();
  if (pk) return pk.swing;
  const base = S.swing != null ? S.swing : ERA[S.era].swing,
    D = typeof drummer === 'function' && drummer();
  /* v1.438 the drummer's own swing on top (the whole band swings with it) */
  return D ? Math.min(0.67, base + 1.5 * D.sw) : base; /* v1.458 the drummer's swing 1.5x */
};

/* ---------- MIDI capture (export): while REC runs, every note any part plays is written down here ---------- */
let MREC = null;
/* v1.750 TPDF dither for every float -> 16-bit write (two dice of noise at the last bit), so quiet tails and
   fades sink into hiss instead of quantization distortion; 24-bit writes (the DAW export) do not need it */
const f2i16 = v => {
  const x = v * 32767 + (Math.random() + Math.random() - 1);
  return x < -32768 ? -32768 : x > 32767 ? 32767 : Math.round(x);
};
/* v1.502 NOTE_ONLY: planning notes for MIDI (pack songs) without building audio voices; a whole song scheduled
   into an offline context piled up tens of thousands of nodes and crashed the page after 7-8 packs */
let NOTE_ONLY = false;
/* PLAN ONLY (fast lane, v1.896): note planning with NO audio context at all — the Node harness
   plans grooves this way (tools/harness), and any page path may too. Every audio-only touch on
   the planning path (automation, FX throws, sends) asks this one question and steps aside; the
   note decisions (and MT, the note tap) run exactly as with audio. In the page ctx always exists
   once playing, so this is false there and nothing changes. */
const PLAN_ONLY = () => NOTE_ONLY && !ctx;
const GM_DRUM = {
    kick: 36,
    snare: 38,
    clap: 39,
    rim: 37,
    rd: 51,
    crash: 49,
    tomL: 45,
    tomM: 47,
    tomH: 50,
    cb: 56,
    sh: 70,
    tb: 54,
    congaH: 62,
    congaL: 64
  },
  PERC_GM = new Set(['cb', 'sh', 'tb', 'congaH', 'congaL']);
/* v1.003 SOUNDING: the pitched notes every part has just started, so a chord part can check what the others play (rubGuard) */
const SOUNDING = [];
/* MT_NOSND: a note logged for the export and the lab but left out of SOUNDING, so no other part's guard steps around it
   (the keys bed, 50l-keys-bed.js). A global, not a parameter: the lab's note capture wraps MT with five arguments */
let MT_NOSND = false;
function MT(part, t, notes, len, vel) {
  if (LFO_NOW[part]) lfoNote(part, t, len || 0.2); /* the LFO's DECAY and HELD NOTES work per note (46j-lfo.js) */
  if (part !== 'drums' && part !== 'perc' && !MT_NOSND) {
    const a = Array.isArray(notes) ? notes : [notes];
    for (const m of a) if (isFinite(m)) SOUNDING.push([part, t, t + Math.max(0.05, len || 0.2), m]);
    if (SOUNDING.length > 480) SOUNDING.splice(0, SOUNDING.length - 320);
  }
  if (!MREC || t < MREC.t0 - 0.01) return;
  const a = Array.isArray(notes) ? notes : [notes];
  for (const m of a)
    if (isFinite(m)) MREC.ev.push([part, t, Math.round(m), Math.max(0.03, len || 0.2), vel == null ? 0.8 : vel]);
}

/* v1.1 knob values in words everywhere: a value picks a word from a list (the first word is for 'off / zero') */
const kWord = (v, W) => (v < 0.03 ? W[0] : W[1 + Math.min(W.length - 2, Math.floor(v * (W.length - 1)))]);
const KW = {
  amt: ['off', 'a touch', 'some', 'a lot', 'full'],
  res: ['flat', 'soft', 'ringing', 'sharp', 'whistling'],
  pump: ['off', 'gentle', 'breathing', 'pumping', 'heavy'],
  tape: ['clean', 'warm', 'worn', 'crunchy', 'wrecked'],
  grit: ['clean', 'warm', 'gritty', 'dirty', 'fuzzy'],
  space: ['dry', 'small room', 'room', 'hall', 'far away'],
  filt: ['closed', 'dark', 'warm', 'bright', 'open'],
  width: ['mono', 'narrow', 'normal', 'wide', 'very wide']
};
const kAmt = v => kWord(v, KW.amt);
const kDb = d =>
  d <= -60
    ? 'off'
    : d <= -18
      ? 'faint'
      : d <= -9
        ? 'very quiet'
        : d <= -4
          ? 'quieter'
          : d < 0
            ? 'a bit down'
            : d < 0.5
              ? 'as made'
              : d <= 3
                ? 'a bit up'
                : d <= 6
                  ? 'louder'
                  : 'very loud';
const kLvl = v =>
  v < 0.03
    ? 'off'
    : v < 0.4
      ? 'soft'
      : v < 0.56
        ? 'a bit down'
        : v < 0.7
          ? 'as made'
          : v < 0.85
            ? 'louder'
            : 'up front';
const kSwing = s => (s < 0.515 ? 'straight' : s < 0.545 ? 'a little' : s < 0.585 ? 'swung' : 'heavy');

/* ---------- v1.003 PARTS THAT FIT TOGETHER (measured on 200 grooves) ----------
   rubGuard: a chord part (chords, guitar, string stabs) leaves out a colour note (7th, 9th, 6th) that would sit a half step (or a 9th, or two
   octaves and a half step) UNDER a note another part is playing right now, or under a note of its own chord. Root, 3rd and 5th always stay. */
/* THE LONG RUB (2026-12-23, "are there still errors in the band engine?"): in 1 dealt groove in 10 two parts held a half step (or a 9th,
   13 semitones) for half a beat or longer. Nearly always the chord's 7th or 9th in one part right under the root or 3rd another part was
   holding: each legal alone. Every pass judged a note against the CHORD; this one asks about the note already sounding.
   seamRub: the pitch of another part that the new note m would rub for 2 steps or more, or null. The parts' own passes act on it:
   a colour note gives way (the hook and the strings step onto the other's note, the bass plays it short or takes the root, a chord part
   leaves its root out). Written, pinned and locked notes are never touched. SEAMRUB_OFF = as before (TODAY seamrub-*). */
let SEAMRUB_OFF = false;
function seamRub(part, t, m, lenSec, d) {
  if (SEAMRUB_OFF || !(d > 0) || !(lenSec >= 1.9 * d)) return null;
  for (const o of SOUNDING) {
    if (o[0] === part || o[0] === 'drums' || o[0] === 'perc' || o[0] === 'vox') continue;
    if (o[1] > t + 0.03 || o[2] < t + 1.9 * d) continue;
    const g = Math.abs(o[3] - m);
    if (g === 1 || g === 13) return o[3];
  }
  return null;
}
/* a chord's own 1, 3 and 5 are its body: only a colour note gives way */
function seamColour(m, ci) {
  const C = CH[ci];
  if (!C) return false;
  const iv = (((Math.round(m) - S.key - C.off) % 12) + 12) % 12;
  return !C.t.slice(0, 3).some(x => ((x % 12) + 12) % 12 === iv);
}
/* a held note a half step above a note of the chord AS THE BAND VOICES IT (the 4th over a major 3rd, the flat 6th over the 5th). legal() let
   it pass on every chord, since a sus or quartal chord may carry it; on a chord that does not, a strong or long one is an avoid note */
function heldAvoid(m, ci, s0, L) {
  if (SEAMRUB_OFF || ci == null || !CH[ci] || !(L >= 3.4 || (((s0 % 4) + 4) % 4 === 0 && L >= 1.9))) return false;
  const pc = ((Math.round(m) % 12) + 12) % 12,
    ct = chordNotes(ci, 48, true).map(q => ((q % 12) + 12) % 12);
  return !ct.includes(pc) && ct.includes((pc + 11) % 12);
}
function rubGuard(part, t, notes, ci, sus) {
  if (!Array.isArray(notes) || !notes.length || ci == null || !CH[ci]) return notes;
  /* sus (ROCKS OVER THE BASS, 50o-keys-rock.js): a sus shape leaves its 3rd out on purpose, so its 4th is no avoid note */
  /* v1.451 AVOID NOTES (measured on every song pack: 0.9% of chord and guitar notes rubbed, nearly all one kind): a note that is not in the chord
     and sits a half step above one of its chord tones (the 4th over a major 3rd, the flat 6th over the 5th) slides down onto that chord tone */
  if (!sus) {
    const rp0 = (S.key + CH[ci].off) % 12,
      T0 = CH[ci].t.map(x => (rp0 + x) % 12),
      in0 = new Set([...T0, ...(CH[ci].v || []).map(x => (rp0 + x) % 12)]),
      pc0 = m => ((m % 12) + 12) % 12;
    if ((typeof SYN !== 'function' || SYN('voice')) && notes.some(m => !in0.has(pc0(m)) && T0.includes(pc0(m - 1))))
      notes = [...new Set(notes.map(m => (!in0.has(pc0(m)) && T0.includes(pc0(m - 1)) ? m - 1 : m)))].sort(
        (a, b) => a - b
      );
    if (notes.length < 2) return notes;
  }
  const rp = (S.key + CH[ci].off) % 12,
    tri = new Set(CH[ci].t.slice(0, 3).map(x => (rp + x) % 12)),
    pc = m => ((m % 12) + 12) % 12,
    other = SOUNDING.filter(o => o[0] !== part && o[1] <= t + 0.03 && o[2] > t + 0.005).map(o => o[3]),
    under = (n, m) => m - n > 0 && m - n <= 25 && (m - n) % 12 === 1;
  const keep = notes.filter(n => tri.has(pc(n)) || !(other.some(m => under(n, m)) || notes.some(m => under(n, m))));
  const out = keep.length >= 2 || (keep.length && part === 'chank' && !SEAMRUB_OFF) ? keep : notes; /* one clean guitar note beats two that rub */
  /* the long rub: a root or 5th right above a 7th or 9th another part already holds stays out (the bass has the root) */
  if (!SEAMRUB_OFF && out.length >= 3) {
    const d = sd(),
      free = out.filter(n => pc(n) === (rp + CH[ci].t[1]) % 12 || !tri.has(pc(n)) || !SOUNDING.some(o => o[0] !== part && o[1] <= t + 0.03 && o[2] > t + 1.9 * d && (n - o[3] === 1 || n - o[3] === 13)));
    if (free.length >= 2) return free;
  }
  return out;
}
/* A HELD CHORD KEEPS ITS SHAPE (2026-12-31, the release test's groove 1: Wim, "Taaaah tah tah ... can we do better?"). The two guards in
   the keys' funnel each stop at "keep at least two" (rubGuard above, secVoice in 50c-synergy.js), and two notes can be a bare whole tone: a
   four-note chord held three beats came out as its 7th and its root (F4 + G4 of G minor 7), because one guard took the 9th under the 3rd and
   the other took the 3rd itself, the strings were holding that pitch. Measured on the fifty frozen grooves: 31 of 190 held chords under
   three notes, 25 of them by these two guards, in 12 of the 31 grooves that hold a chord. So: a chord that came in with three notes or more
   and is held a beat or longer gets its own chord tones back, the 3rd first, until it has three again. A tone that sits a half step from a
   note another part sounds, or from a note the chord kept, stays out (that rub is what the guards are for); the same pitch as another part
   is no rub. Short stabs are not touched. KSHAPE_OFF = as before (TODAY kshape-*). */
let KSHAPE_OFF = false;
function keysShape(pre, out, t, steps, ci) {
  if (KSHAPE_OFF || !Array.isArray(pre) || !Array.isArray(out) || out.length >= 3 || pre.length < 3 || !(steps >= 3.4) || ci == null || !CH[ci]) return out;
  const rp = (S.key + CH[ci].off) % 12,
    pc = m => ((Math.round(m) % 12) + 12) % 12,
    tri = CH[ci].t.slice(0, 3).map(x => (rp + x) % 12),
    third = tri[1],
    other = SOUNDING.filter(o => o[0] !== 'keys' && o[1] <= t + 0.03 && o[2] > t + 0.005).map(o => o[3]),
    half = (a, b) => Math.abs(a - b) <= 13 && Math.abs(a - b) % 12 === 1,
    back = pre.filter(m => !out.includes(m) && tri.includes(pc(m))).sort((a, b) => (pc(b) === third) - (pc(a) === third) || a - b),
    n = out.slice();
  for (const m of back) {
    if (n.length >= 3) break;
    if (other.some(o => half(o, m)) || n.some(k => half(k, m))) continue;
    n.push(m);
  }
  return n.length > out.length ? n.sort((a, b) => a - b) : out;
}
/* hookMid: the middle note of the hook as it plays now (null when there is no hook). The chords keep their top note at or under it */
let HOOKMID = { k: null, v: null };
function hookMid() {
  const P = S.players && S.players.lead;
  if (!P || P.mute || typeof rollNotes !== 'function') return null;
  let pat;
  try {
    pat = patFor('lead', 'A');
  } catch (e) {
    return null;
  }
  const k = [S.key, S.scale, S.slots.join(), kn('lead', 'oct', 0), hookKind(), S.chordRate, (S.half || []).join(), ancCi()].join('|');
  if (HOOKMID.pat === pat && HOOKMID.k === k) return HOOKMID.v;
  let v = null;
  try {
    const m = rollNotes('lead', pat)
      .map(x => x.m)
      .filter(isFinite)
      .sort((a, b) => a - b);
    if (m.length) v = m[m.length >> 1];
  } catch (e) {
    quiet(e);
  }
  HOOKMID = { pat, k, v };
  return v;
}
/* the chords fold their top notes down (an inversion, not a new chord) until the top sits at or under the hook's middle note, never below D3 */
function underHook(notes) {
  const cap = spreadHookCap(hookMid()); /* THE PART SPREAD (stage D): the chords may reach a little over the hook's middle */
  if (cap == null || !notes.length) return notes;
  let n = notes.slice().sort((a, b) => a - b);
  for (let i = 0; i < n.length && n[n.length - 1] > cap; i++) {
    const top = n[n.length - 1] - 12;
    if (top < 50) break;
    n = [top, ...n.slice(0, -1)].sort((a, b) => a - b);
  }
  return n.filter((m, i) => n.indexOf(m) === i);
}

/* v1.004 the hook note that starts at time t (the hook is planned first each 16th), or null */
function leadAt(t) {
  for (let i = SOUNDING.length - 1; i >= 0; i--) {
    const o = SOUNDING[i];
    if (o[0] === 'lead' && Math.abs(o[1] - t) < 0.035) return o[3];
  }
  return null;
}
