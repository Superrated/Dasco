/* ---------- Groove Walk: Sgt. Groove guides you through the hook, one part at a time ----------
   Steps in WALK order. Each step deals 4 cards (a pattern + a sound preset); a tapped card swaps in on the next bar.
   The loop keeps playing with every part you have reached so far (50-sequencer.js, x.on).
   To add a card type: extend deal() for that part. To change his lines: edit SGT. */
/* v1.438 the FEEL step is gone: the drummer (DRUMMER on the DRUMS step) sets the feel */
/* v1.459 Wim: the SONG PACK step moved to SONG mode (its taster played over the groove, right where the song starts): pick the pack there */
/* v1.460 STYLE (the Sound World with tempo, key and scale) replaces the TEMPO and KEY steps */
const WALK = ['style', 'drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr', 'vox', 'sample', 'mix'];
/* v1.490 the walk ends with an 11th step, MIX (the one mixer, 60b-mixer.js) */
/* v1.0: chord cards show the chords by name in your key (Am · F · G · Am), not as Roman numerals */
const chShort = i => {
  const n = chordName(i),
    m = /^[A-G][#♯b♭]?(m(?!aj))?/.exec(n);
  return m ? m[0] : n;
};
function cardSub(c) {
  if (c.p === 'keys' && c.f && Array.isArray(c.f.chords)) {
    const rest = String(c.sub || '')
      .split(' · ')
      .slice(1)
      .join(' · ');
    return (
      c.f.chords.map(chShort).join(' · ') +
      (c.f.rate === 2 ? ' · 2 BARS EACH' : '') +
      (c.f.heldN ? ' · ' + c.f.heldN : '') +
      (rest ? ' · ' + rest : '')
    );
  }
  return c.sub;
}
const WLABEL = {
  style: 'STYLE',
  mix: 'MIX',
  bpm: 'TEMPO',
  key: 'KEY',
  drums: 'DRUMS',
  bass: 'BASS',
  keys: 'CHORDS',
  chank: 'GUITAR',
  perc: 'PERC',
  lead: 'HOOK',
  hstr: 'STRINGS',
  vox: 'VOCALS',
  sample: 'SAMPLE IT',
  feel: 'FEEL',
  pack: 'PACK'
};
/* his lines go from drill sergeant (first steps) to laid-back DJ (last steps) */
const SGT = {
  style: {
    hi: 'Step one, recruit: pick your style. Tap a world to hear it, the key and the scale are under the cards!',
    ok: ['That is the style. Hup!', 'Now we are talking.']
  },
  bpm: {
    hi: 'Step one, recruit: how fast do we dance? Pick a tempo. Tap a card to hear it!',
    ok: ['That is the pace. Hup!', 'Feet are moving already.']
  },
  key: {
    hi: 'Next, recruit: pick a key and a scale. Tap a card to hear it!',
    ok: ['Good ear, soldier.', 'That key will do nicely. Hup!']
  },
  drums: {
    hi: 'Atten-HUT! Every groove starts with the drums. Pick a beat card, recruit!',
    ok: ['Four on the floor! That is an ORDER!', 'Kick like you mean it, soldier!', 'Now THAT is a beat. Hup!']
  },
  bass: {
    hi: 'Bass, private! It walks, it pops, it pays the rent. Pick a line, or play your own.',
    ok: ['Low end secured!', 'That bass is marching in line. Good.', 'Bass and drums, locked. At ease... almost.']
  },
  keys: {
    hi: 'Chords, corporal. Pick a vibe: moody, sunny, Italo drama...',
    ok: ['Nice colours, soldier.', 'Ooh. That chord change. Carry on.']
  },
  chank: {
    hi: 'Guitar time. Keep it TIGHT... and loose.',
    ok: ['Chicka-chicka. Now we are talking.', 'That scratch! Okay, okay, I felt that.']
  },
  perc: {
    hi: 'Percussion. Shakers, congas, cowbell. Permission to get funky: granted.',
    ok: ['Oh yeah, feel that shuffle.', 'More cowbell? Sir, yes sir.']
  },
  lead: {
    hi: 'The hook, baby. Short, sweet, stuck in their heads all week.',
    ok: ['Ooh, that one is catchy.', 'Hummable. Whistle-able. Dance-able.']
  },
  pack: {
    hi: 'Last pick, recruit: how does your song move? Each pack brings its own fills, builds and drops, and the song length.',
    ok: ['Now that is an arrangement.', 'The floor approves.', 'Build it, drop it.']
  },
  hstr: {
    hi: 'Strings, my friend. Just a little sparkle on top. Easy does it.',
    ok: ['Smoooth.', 'Silk sheets, baby.']
  },
  vox: {
    hi: 'Vocals are optional. Tap SING, wait for 4 3 2 1, sing up to 4 bars: it loops in your groove. Or skip ahead, cool cat.',
    ok: ['Sweet voice.']
  },
  mix: {
    hi: 'The mix: every part on one screen. Tap a name for its knobs. Then FINISH.',
    ok: ['Balanced. Beautiful.']
  },
  sample: {
    hi: 'Optional: sample your band, dig a record or use a saved loop. Not today? Just tap NEXT.',
    ok: ['Filter it! Filter it!', 'Ooh, French.']
  },
  feel: {
    hi: 'Nearly there, my friend: the feel. Lay the bass back, push the hats, drag the snare. Feel that pocket.',
    ok: ['Oh, that pocket.', 'Now it breathes.', 'Funky. Very funky.']
  }
};
const DICE = [
  'Sgt. Groove rolls the dice!',
  'Trust the dog.',
  'Wild card! Do not ask me why.',
  'I found this one under the couch.'
];
/* v1.1 CHORD MEMORY cards: one chord shape slid to every root (CHORD SHAPE: PARALLEL), a stab rhythm and a sound that suit it.
   Progressions with roots that move in steps and leaps, so the sliding shape is heard; short stabs, never long pads. */
const MEM_CARDS = [
  { n: 'MEMORY STAB', s: 'one shape on the offbeats', c: [0, 4, 5, 4], own: '..9...9...9...9.', snd: 'piano' },
  { n: 'ORGAN MEMORY', s: 'organ stabs on the and of 2 and 4', c: [0, 5, 4, 5], own: '......9.....9.7.', snd: 'organ' },
  { n: 'FRENCH SLIDE', s: 'one stab sliding down the scale', c: [0, 5, 4, 3], own: '9..9..9...9..9..', snd: 'vasyncs' },
  { n: 'PUSHED MEMORY', s: 'pushed stabs, very 90s', c: [0, 2, 4, 5], own: '..9..9....9..9.7', snd: 'piano' },
  { n: 'DEEP MEMORY', s: 'two hits, lots of air', c: [0, 0, 4, 5], own: '9.....9.........', snd: 'dxep' },
  { n: 'BRASS MEMORY', s: 'one brass shape, hit hard', c: [0, 4, 2, 5], own: '9...9..9..9...9.', snd: 'brass' },
  /* v1.005 PIANO HOUSE (np: voiced chords, not one sliding shape): the bright workstation piano on the 3-3-2 riff of late-80s and 90s piano house, and a pushed anthem version */
  {
    n: 'PIANO HOUSE',
    s: 'bright piano on the 3-3-2 riff',
    c: [0, 4, 5, 4],
    own: '9..9..9.9..9..9.',
    snd: 'm1piano',
    np: 1
  },
  /* v1.013 a Detroit string stab: fast, pushed hits on the 8-bit strings */
  {
    n: 'STRING STABS',
    s: 'grainy 8-bit strings, fast and pushed',
    c: [0, 5, 4, 3],
    own: '9..9.9..9..9.99.',
    snd: 'bitstr',
    np: 1
  },
  {
    n: 'PIANO ANTHEM',
    s: 'pushed piano, hands in the air',
    c: [0, 2, 4, 5],
    own: '9..9..9...9..9.7',
    snd: 'm1piano',
    np: 1
  },
  /* v1.0 DEEP BREATH (np: not a chord-memory card): one chord for all four bars; soft hits on 1, 2 and 3, the main stab on the and of 3, one more on the and of 4,
    and a little push at the end of bar 2. The rhythm of the chord on a deep house record we measured */
  {
    n: 'DEEP BREATH',
    s: 'one chord, the stab lands late',
    c: [0, 0, 0, 0],
    own: '4...4...4.9...7.4...4...4.9...78',
    snd: 'squelch',
    np: 1
  }
];
function memCard() {
  const m = rnd(MEM_CARDS),
    snd = SOUNDS.keys.some(x => x[0] === m.snd) ? m.snd : 'piano',
    nm = (SOUNDS.keys.find(x => x[0] === snd) || [0, snd])[1];
  return {
    p: 'keys',
    rs: rint(),
    snd,
    f: { chords: m.c.slice(), rate: 1, own: m.own, par: !m.np },
    dens: 0.55,
    title: m.n,
    tags: MEM_TAGS[m.n] || [],
    sub: m.s + (m.np ? ' · ' : ' · chord memory · ') + nm,
    mem: 1
  };
}
/* v1.1 26 reference songs: 77% of their chords are minor 7ths. Cards built from minor-7th chords now come up more often (weight = minor chords squared) */
function vibePick() {
  const WV = (worldNow() || {}).vibes || [];
  const W = VIBES.map(v => {
    const k = v.c.filter(i => CH[i].t[1] === 3 && CH[i].t[3] === 10).length;
    /* v1.132 the colour chords (VI6, major V7, ii m9 ...) are fixed minor-key shapes: a card whose colour chords put 2+ notes outside
       the scale is not dealt in that key (MIDNIGHT SOUL and COSMIC SIXTH clashed with the guitar and strings in major and dorian) */
    /* v1.737 the guard reads the chord itself, not its index: a fixed shape landing 3+ notes
       outside the scale is not dealt here; borrowed colour (1-2 outside) and the PULLS TO
       chords (I9/II9/iiø, outside on purpose) deal fine */
    const clash = v.c.some(i => chordGroup(i) !== 'pulls' && chordOutside(i) >= 3);
    if (clash) return 0;
    /* v1.737 corpus: records stay — same root 28% of moves, median 3 chords per 4 bars.
       Two-chord shuttles deal a little more often than four-chord journeys */
    const stay = new Set(v.c).size <= 2 ? 1.25 : 1;
    return (k + 3) * stay * (WV.length ? (WV.includes(v.n) ? 4 : 0.6) : 1);
  });
  let t = Math.random() * W.reduce((a, b) => a + b, 0);
  for (let i = 0; i < VIBES.length; i++) {
    t -= W[i];
    if (t < 0) return VIBES[i];
  }
  return VIBES[0];
}
const VIBES = [
  { n: 'MOODY', s: 'i – iv', c: [0, 2, 0, 2] },
  { n: 'SUNNY DORIAN', s: 'i9 – IV9', c: [0, 6, 0, 6] },
  { n: 'ITALO DRAMA', s: 'i – VI – VII – i', c: [0, 4, 5, 0] },
  { n: 'DEEP GROOVE', s: 'i – ♭VII', c: [0, 5, 0, 5] },
  { n: 'ONE-CHORD TRANCE', s: 'i all night', c: [0, 0, 0, 0] },
  { n: 'CITY NIGHTS', s: 'i – III – iv – v', c: [0, 1, 2, 3] },
  { n: 'LATE NIGHT', s: 'i – i – iv – iv', c: [0, 0, 2, 2] },
  { n: 'SPACE LIFT', s: 'i – VI – ♭VII – ♭VII', c: [0, 4, 5, 5] },
  { n: 'UPLIFT', s: 'iv – v – i – i', c: [2, 3, 0, 0] },
  { n: 'FRENCH FILTER', s: 'VI – VII – i – i', c: [4, 5, 0, 0] },
  { n: 'MIDNIGHT DRIVE', s: 'i – VI – III – VII', c: [0, 4, 1, 5] },
  { n: 'GOSPEL LIFT', s: 'iv – IV9 – i – i', c: [2, 6, 0, 0] },
  { n: 'NEON', s: 'i – v – VI – iv', c: [0, 3, 4, 2] },
  { n: 'SLOW BURN', s: 'i – i – i – VI', c: [0, 0, 0, 4] },
  { n: 'ROOFTOP', s: 'III – VI – i – VII', c: [1, 4, 0, 5] },
  { n: 'BOOGIE', s: 'i – IV9 – i – v', c: [0, 6, 0, 3] },
  { n: 'COSMIC', s: 'VI – VI – i – i', c: [4, 4, 0, 0] },
  { n: 'UPTOWN', s: 'i – III – VI – v', c: [0, 1, 4, 3] },
  { n: 'DREAMER', s: 'VII – VI – i – i', c: [5, 4, 0, 0] },
  { n: 'TENSION', s: 'i – v – i – v', c: [0, 3, 0, 3] },
  { n: 'DORIAN STRUT', s: 'i7 – IV13', c: [0, 8, 0, 8] },
  { n: 'SUS CHORUS', s: 'i7 – i sus – i7 – IV13', c: [0, 7, 0, 8] },
  { n: 'MINOR TO MAJOR', s: 'i – ♭VII – iv – IV', c: [0, 5, 2, 6] },
  { n: 'SUNSET LOOP', s: 'i – III – v – IV', c: [0, 1, 3, 6] },
  { n: 'COSMIC SIXTH', s: 'VI6 – ♭VII', c: [9, 5, 9, 5] },
  { n: 'PEDAL DEEP', s: 'i – v – ii', c: [0, 3, 11, 3] },
  { n: 'SOUL TURN', s: 'i – iv – V7 – i', c: [0, 2, 10, 0] },
  { n: 'TWO-FIVE', s: 'ii – V7 – i – i', c: [11, 10, 0, 0] },
  { n: 'SUS FLOAT', s: 'i sus – i – i sus – VI6', c: [7, 0, 7, 9] },
  { n: 'VOYAGE', s: 'i – vi m11 – VI – ♭VII', c: [0, 12, 4, 5] },
  { n: 'MIDNIGHT SOUL', s: 'ii m9 – V7 – i – VI6', c: [11, 10, 0, 9] },
  { n: 'STAR GLOW', s: 'VI – i sus – IV13 – i', c: [4, 7, 8, 0] },
  /* v1.172 four more: the gospel IV to minor iv, a cinematic run into the major V, the boogie turn, the Italo lift */
  { n: 'GOSPEL WALK', s: 'IV9 – iv – i – V7', c: [6, 13, 0, 10] },
  { n: 'CINEMA', s: 'i – III – VI6 – V7', c: [0, 1, 9, 10] },
  { n: 'BOOGIE TURN', s: 'i – IV9 – ii – V7', c: [0, 6, 11, 10] },
  { n: 'DRAMA LIFT', s: 'VI – ♭VII – V7 – i', c: [4, 5, 10, 0] }
];
/* v1.0: 8 more progressions for the gaps: descending Italo lines, soul turnarounds with the major V, gospel lifts (IV turning minor) and climbs to the relative major */
VIBES.push(
  { n: 'ITALO STAIRS', s: 'i – VII – VI – V', c: [0, 5, 4, 10] },
  { n: 'MIDNIGHT RUN', s: 'i – VII – VI – VII', c: [0, 5, 4, 5] },
  { n: 'SOUL TURNAROUND', s: 'ii – V – i – VI', c: [11, 10, 0, 4] },
  { n: 'PHILLY CIRCLE', s: 'VI – ii – V – i', c: [4, 11, 10, 0] },
  { n: 'GOSPEL LIFT', s: 'i – IV – iv – V', c: [0, 6, 13, 10] },
  { n: 'CHURCH STEPS', s: 'VI – IV13 – iv – i', c: [4, 8, 13, 0] },
  { n: 'RISE UP', s: 'i – III – VI – VII', c: [0, 1, 4, 5] },
  { n: 'SUNRISE', s: 'i – iv – III – VII', c: [0, 2, 1, 5] },
  /* v1.526 richer turnarounds: borrowed, sus resolution, descending bass */
  { n: 'BORROWED SUN', s: 'i – IV13 – VI6 – V7', c: [0, 8, 9, 10] },
  { n: 'SUS RESOLVE', s: 'i sus – i – ii – V7', c: [7, 0, 11, 10] },
  { n: 'DESCENDING', s: 'i – VII – VI6 – V7', c: [0, 5, 9, 10] },
  { n: 'SOUL CLIMB', s: 'iv – ii – V7 – i', c: [2, 11, 10, 0] },
  { n: 'DORIAN TURN', s: 'i – IV13 – ii – IV13', c: [0, 8, 11, 8] },
  /* v1.568 underground progressions: bass-led, borrowed, pedal tension */
  { n: 'LOFT PEDAL', s: 'i – VI6 – i – iv', c: [0, 9, 0, 13] },
  { n: 'MUTANT WALK', s: 'i – ii – iv – V7', c: [0, 11, 13, 10] },
  { n: 'SALSOUL TURN', s: 'iv – VI – ii – V7', c: [2, 4, 11, 10] },
  { n: 'UNDERGROUND', s: 'i – iv – VI6 – ii', c: [0, 13, 9, 11] },
  { n: 'BASSLINE FIRST', s: 'i – i sus – iv – IV13', c: [0, 7, 2, 8] },
  { n: 'NIGHT BUS', s: 'VI6 – iv – i – V7', c: [9, 13, 0, 10] },
  { n: 'FUNKY KEYS', s: 'i9 – IV13 – i9 – V7', c: [0, 8, 0, 10] },
  { n: 'CLAV STRUT', s: 'i sus – IV13 – iv – V7', c: [7, 8, 13, 10] },
  { n: 'HOUSE PIANO', s: 'VI6 – VII – i – i sus', c: [9, 5, 0, 7] }
);
/* v1.737 PALETTE cards: the new chords, and corpus shuttles (stay on two chords, colour does
   the moving). col/rate/slash ride on the card: colour, 2-bars-each, slash bass per slot. */
VIBES.push(
  { n: 'PHILLY FALL', s: 'i – VII maj9 – VI – V7', c: [0, 15, 4, 10] },
  { n: 'GOSPEL PULL', s: 'i – I9 – iv – V7', c: [0, 16, 2, 10] },
  { n: 'FIFTHS HOME', s: 'II9 – V7 – i – i', c: [17, 10, 0, 0] },
  { n: 'HALF-DIM TURN', s: 'i – VI – iiø – V7', c: [0, 4, 18, 10], slash: [null, null, null, 1] },
  { n: 'SUNDAY SHUTTLE', s: 'VI – V7 – i – ♭VII', c: [4, 10, 0, 5], col: 'six' },
  { n: 'TRIAD SHUTTLE', s: 'i – iv, plain triads', c: [0, 2, 0, 2], col: 'triad' },
  { n: 'SIX SHUTTLE', s: 'i – VI6/9', c: [0, 9, 0, 9], col: 'six' },
  { n: 'MAJOR SHUTTLE', s: 'I – IV6/9', c: [0, 6, 0, 6], col: 'six' },
  { n: 'HOUSE HOLD', s: 'i – i – VI – VI, 2 bars each', c: [0, 0, 4, 4], rate: 2, col: 'nine' },
  { n: 'DORIAN HOLD', s: 'i9 – IV9, 2 bars each', c: [0, 6, 0, 6], rate: 2, col: 'quartal' },
  { n: 'DESCENDING BASS', s: 'i – VI – iv – V7, bass walks down', c: [0, 4, 2, 10], slash: [null, 1, 3, 1] },
  { n: 'BOOGIE THIRTEEN', s: 'i – IV13 – i – V7', c: [0, 8, 0, 10], col: 'thirteen' }
);
const BASS_NAMES = {
  chic: 'STRUT GROOVE',
  funk: 'TIGHT FUNK',
  italo: 'ITALO OCTAVES',
  octave: 'OCTAVE DISCO',
  one: 'ONE-NOTE PUMP',
  moog: 'MOOG SEQUENCE',
  offbeat: 'OFFBEAT HOUSE',
  after: 'AFTER THE KICK',
  smooth: 'WALKING',
  dub: 'DUB HOLD',
  held: 'LONG ROOTS',
  evolve: 'EVOLVING',
  bounce: 'HOUSE BOUNCE',
  pulse: 'PULSE PUMP'
};
const GTR_NAMES = [
  'TIGHT 16THS',
  'CHOP & RING',
  'SCRATCH',
  'E-STABS',
  'PUSH THE ONE',
  'RING BOUNCE',
  'GHOST SCRATCH',
  'GALLOP',
  'OFFBEAT RING',
  'CHOP LINE',
  'AROUND THE BEAT',
  'ON THE AND',
  'DOUBLE STABS',
  'THREE-THREE-TWO',
  'SINGLE-NOTE POPS',
  'UPSTROKES',
  'ROLLING THREES',
  'OFFBEAT POP',
  'BACKBEAT CHUCK',
  'STRUT',
  'CLAVE STABS',
  'MUTED ARP',
  'RING & RUSH',
  'EIGHTH SCRATCH',
  'STAB & SPACE',
  'LATE SKANK'
];
const STR_NAMES = {
  swell: 'swell',
  stab: 'stab + echo',
  offbeat: 'offbeat hits',
  trem: 'tremolo',
  ost: 'ostinato',
  line: 'high line',
  falls: 'falls',
  held: 'held octaves',
  susrep: 'swell + repeats',
  bloom: 'slow bloom',
  pushed: 'pushed hits',
  dotted: 'dotted hits',
  clave: 'clave hits',
  answer: 'answer line',
  climb: 'climbing line',
  descend: 'falling line',
  octpulse: 'octave pulse',
  tremrise: 'tremolo rise',
  tremgate: 'gated tremolo',
  rain: 'rain falls',
  offfalls: 'offbeat falls',
  swellhit: 'swell + hit',
  fastost: 'fast ostinato',
  slowost: 'slow ostinato',
  twostabs: 'two stabs',
  roll: 'roll into the one',
  runs: 'scale runs',
  swelldrop: 'swell + drop',
  counter: 'counter line',
  quarter: 'quarter hits',
  discooct: 'disco octaves',
  pedal: 'pedal + pickups',
  callswell: 'call + swell',
  soar: 'soaring octaves',
  octanswer: 'octave answer',
  highhold: 'high held note',
  octwalk: 'walking octaves',
  glidepad: 'gliding pad',
  countermel: 'counter melody',
  pizzost: 'pizzicato pattern',
  phraseruns: 'phrase-end runs',
  violinrise: 'violin rise',
  celloanswer: 'cello answer',
  offentry: 'offbeat entry',
  contrary: 'contrary motion',
  loftstab: 'loft stab',
  salsoul: 'salsoul',
  mutant: 'mutant',
  chopped: 'chopped',
  longfirst: 'long first',
  borrowed: 'borrowed',
  answerfall: 'answer fall',
  tremanswer: 'tremolo answer'
};
/* v1.743 explicit dealer tags per bass style */
const BASS_TAGS = {
  chic: ['bass-melodic', 'bass-rhythm', 'bass-written'],
  funk: ['bass-melodic', 'bass-rhythm', 'bass-written', 'bass-tight-funk', 'keys-funk'],
  italo: ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  octave: ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  one: ['bass-sparse'],
  moog: ['hook-cull-hard', 'hook-cull'],
  offbeat: ['hook-written', 'house-bass'],
  after: ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  smooth: ['bass-written'],
  dub: ['bass-sparse'],
  held: [],
  evolve: [],
  bounce: ['hook-written'],
  pulse: ['bass-sparse']
};
/* v1.743 explicit dealer tags per guitar pattern (same order as GTR_NAMES) */
const GTR_TAGS = [
  ['gtr-scratch'],
  ['gtr-ring'],
  ['gtr-scratch'],
  ['str-classic', 'str-answer', 'house-keys', 'house-str', 'house-hook'],
  ['bass-sparse'],
  ['gtr-ring'],
  ['gtr-scratch'],
  [],
  ['gtr-ring', 'house-bass'],
  ['gtr-scratch'],
  [],
  [],
  ['str-classic', 'str-answer', 'house-keys', 'house-str', 'house-hook'],
  [],
  ['gtr-ring'],
  [],
  [],
  ['house-bass'],
  [],
  ['bass-melodic', 'bass-rhythm', 'bass-written'],
  ['str-classic', 'str-answer', 'house-keys', 'house-str', 'house-hook', 'keys-funk'],
  [],
  ['gtr-ring'],
  ['gtr-scratch'],
  ['str-classic', 'str-answer', 'house-keys', 'house-str', 'house-hook'],
  []
];
/* v1.743 explicit dealer tags per guitar line */
const GTR_LINE_TAGS = {
  'OCTAVE PLUCK': ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  'RIFF UP': [],
  'FUNK PICK': ['bass-melodic', 'bass-rhythm', 'bass-written', 'keys-funk'],
  'ANSWER LINE': ['str-answer'],
  'PEDAL 16THS': [],
  'SKIP & POP': [],
  'PUSH & ANSWER': ['str-answer'],
  'LAZY THIRDS': ['gtr-ring']
};
/* v1.743 explicit dealer tags per string style */
const STR_TAGS = {
  swell: ['str-classic', 'str-big-four'],
  stab: ['str-classic', 'str-answer', 'house-keys', 'house-str', 'house-hook', 'str-stab-echo'],
  offbeat: ['house-bass'],
  trem: [],
  ost: [],
  line: [],
  falls: [],
  held: ['str-classic', 'bass-melodic', 'bass-rhythm', 'bass-written', 'str-big-four', 'house-bass'],
  susrep: ['str-classic'],
  bloom: ['str-classic', 'str-big-four', 'str-slow-bloom'],
  pushed: ['hook-cull-hard'],
  dotted: [],
  clave: ['keys-funk'],
  answer: ['str-answer'],
  climb: [],
  descend: [],
  octpulse: ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  tremrise: [],
  tremgate: [],
  rain: [],
  offfalls: ['house-bass'],
  swellhit: ['str-classic'],
  fastost: [],
  slowost: [],
  twostabs: ['str-classic', 'str-answer', 'house-keys', 'house-str', 'house-hook'],
  roll: ['bass-sparse'],
  runs: [],
  swelldrop: ['str-classic', 'str-big-four'],
  counter: ['str-counter'],
  quarter: [],
  discooct: ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  pedal: [],
  callswell: ['str-classic', 'house-hook'],
  soar: ['bass-melodic', 'bass-rhythm', 'bass-written', 'gtr-ring', 'house-bass'],
  octanswer: ['bass-melodic', 'bass-rhythm', 'bass-written', 'hook-cull-hard', 'hook-cull', 'str-answer', 'house-bass'],
  highhold: ['str-classic'],
  octwalk: ['bass-melodic', 'bass-rhythm', 'bass-written', 'house-bass'],
  glidepad: ['keys-pad'],
  countermel: ['str-counter'],
  pizzost: [],
  phraseruns: [],
  violinrise: [],
  celloanswer: ['str-answer'],
  offentry: ['house-bass'],
  contrary: [],
  loftstab: [
    'str-classic',
    'hook-cull-hard',
    'hook-cull',
    'hook-written',
    'str-answer',
    'house-keys',
    'house-str',
    'house-hook'
  ],
  salsoul: ['hook-cull-hard', 'hook-cull', 'hook-written'],
  mutant: ['hook-cull-hard', 'hook-cull', 'hook-written'],
  chopped: ['house-str'],
  longfirst: ['str-classic'],
  borrowed: [],
  answerfall: ['str-answer'],
  tremanswer: ['str-answer']
};
/* v1.762 per-world string weights (the STR_WORLD vote, used by card() like BASS_WORLD for bass).
   From the corpus strings lane (extract-all lane 4), as a guardrail not a cage — a bias, never a ban:
   live (classic/philly/rink packs) = pads that converse: lines, counter-lines and colour (philly
   strings are 32% colour tones, the corpus high); italo worlds (italo/munich packs) = the wall:
   ostinato + pedal + long pads, munich's counter-line share is real (20%); cosmic = chord-faithful
   and sparse (86% chord tones, 8% colour: borrowed/mutant wait); french (paris/plateau packs) =
   the longest pads in the corpus (paris median 3.5 beats); ny (garage/jack house) = disco-house
   grammar: stab/ostinato/offbeat strings first, long pads wait; boogie (modern) = sectional pads.
   STR_OLD (TODAY) turns the vote off. Unlisted styles weigh 1 everywhere. */
const STR_WORLD = {
  live: {
    violinrise: 1.8,
    celloanswer: 1.6,
    borrowed: 1.7,
    counter: 1.4,
    countermel: 1.4,
    contrary: 1.4,
    swell: 1.3,
    held: 1.3,
    line: 1.3,
    answer: 1.4,
    salsoul: 1.3,
    bloom: 1.2,
    stab: 0.9,
    ost: 0.7,
    fastost: 0.6
  },
  boogie: { swell: 1.5, bloom: 1.5, glidepad: 1.5, longfirst: 1.4, held: 1.2, line: 0.8, ost: 0.8, stab: 0.9 },
  italo: {
    ost: 1.8,
    fastost: 1.5,
    slowost: 1.5,
    pedal: 1.6,
    held: 1.4,
    swell: 1.3,
    counter: 1.5,
    countermel: 1.5,
    contrary: 1.3,
    stab: 0.8,
    rain: 0.7
  },
  cosmic: {
    swell: 1.4,
    held: 1.4,
    highhold: 1.5,
    glidepad: 1.3,
    line: 1.1,
    borrowed: 0.5,
    mutant: 0.6,
    fastost: 0.6,
    chopped: 0.6
  },
  french: {
    swell: 1.7,
    bloom: 1.6,
    held: 1.5,
    glidepad: 1.6,
    longfirst: 1.5,
    stab: 1.2,
    twostabs: 1.2,
    line: 0.9,
    ost: 0.8
  },
  ny: {
    stab: 1.8,
    twostabs: 1.6,
    offbeat: 1.6,
    chopped: 1.6,
    loftstab: 1.5,
    ost: 1.4,
    offentry: 1.4,
    swell: 0.6,
    bloom: 0.6,
    held: 0.7,
    glidepad: 0.6
  }
};
/* v1.743 explicit dealer tags per progression (see HOOK_TAGS in 21-hook-library.js) */
const VIBE_TAGS = {
  MOODY: [],
  'SUNNY DORIAN': [],
  'ITALO DRAMA': [],
  'DEEP GROOVE': [],
  'ONE-CHORD TRANCE': ['bass-sparse'],
  'CITY NIGHTS': [],
  'LATE NIGHT': [],
  'SPACE LIFT': [],
  UPLIFT: [],
  'FRENCH FILTER': ['hook-written'],
  'MIDNIGHT DRIVE': [],
  'GOSPEL LIFT': ['keys-piano'],
  NEON: [],
  'SLOW BURN': [],
  ROOFTOP: [],
  BOOGIE: [],
  COSMIC: [],
  UPTOWN: [],
  DREAMER: [],
  TENSION: [],
  'DORIAN STRUT': ['bass-melodic', 'bass-rhythm', 'bass-written'],
  'SUS CHORUS': [],
  'MINOR TO MAJOR': [],
  'SUNSET LOOP': [],
  'COSMIC SIXTH': [],
  'PEDAL DEEP': [],
  'SOUL TURN': [],
  'TWO-FIVE': [],
  'SUS FLOAT': [],
  VOYAGE: [],
  'MIDNIGHT SOUL': [],
  'STAR GLOW': [],
  'GOSPEL WALK': ['keys-piano'],
  CINEMA: [],
  'BOOGIE TURN': [],
  'DRAMA LIFT': [],
  'ITALO STAIRS': [],
  'MIDNIGHT RUN': [],
  'SOUL TURNAROUND': [],
  'PHILLY CIRCLE': ['hook-cull-hard', 'hook-cull', 'hook-written'],
  'CHURCH STEPS': [],
  'RISE UP': [],
  SUNRISE: [],
  'BORROWED SUN': [],
  'SUS RESOLVE': [],
  DESCENDING: [],
  'SOUL CLIMB': [],
  'DORIAN TURN': [],
  'LOFT PEDAL': ['hook-cull-hard', 'hook-cull', 'hook-written'],
  'MUTANT WALK': ['hook-cull-hard', 'hook-cull', 'hook-written'],
  'SALSOUL TURN': ['hook-cull-hard', 'hook-cull', 'hook-written'],
  UNDERGROUND: ['hook-cull-hard', 'hook-cull'],
  'BASSLINE FIRST': [],
  'NIGHT BUS': ['hook-cull-hard', 'hook-cull'],
  'FUNKY KEYS': ['bass-melodic', 'bass-rhythm', 'bass-written', 'keys-funk'],
  'CLAV STRUT': ['bass-melodic', 'bass-rhythm', 'bass-written', 'keys-funk'],
  'HOUSE PIANO': ['keys-piano', 'hook-written', 'house-keys'],
  'PHILLY FALL': ['hook-cull-hard', 'hook-cull', 'hook-written'],
  'GOSPEL PULL': ['keys-piano'],
  'FIFTHS HOME': [],
  'HALF-DIM TURN': [],
  'SUNDAY SHUTTLE': [],
  'TRIAD SHUTTLE': [],
  'SIX SHUTTLE': [],
  'MAJOR SHUTTLE': [],
  'HOUSE HOLD': ['bass-sparse', 'hook-written'],
  'DORIAN HOLD': ['bass-sparse'],
  'DESCENDING BASS': [],
  'BOOGIE THIRTEEN': []
};
/* v1.743 explicit dealer tags per chord-memory card */
const MEM_TAGS = {
  'MEMORY STAB': ['str-classic', 'keys-piano', 'str-answer', 'house-keys', 'house-str', 'house-hook'],
  'ORGAN MEMORY': ['keys-piano', 'house-keys'],
  'FRENCH SLIDE': ['hook-written'],
  'PUSHED MEMORY': ['keys-piano', 'house-keys'],
  'DEEP MEMORY': ['keys-piano', 'house-keys'],
  'BRASS MEMORY': ['keys-piano', 'house-keys'],
  'PIANO HOUSE': ['keys-piano', 'hook-written', 'house-keys'],
  'STRING STABS': ['str-classic', 'gtr-ring', 'str-answer', 'house-keys', 'house-str', 'house-hook'],
  'PIANO ANTHEM': ['keys-piano', 'house-keys'],
  'DEEP BREATH': []
};

/* ---------- cards ---------- */
const rnd = a => a[Math.floor(Math.random() * a.length)];
/* v1.429 THE WARM FAMILY (45-sounds.js) comes only with the cards that fit it: the WARM cards, a fourth choice on stab, chop, call and line hooks
   (21-hook-library.js), and the worlds that use it (French touch, cosmic). Never on a wild card from another world or a card made from the bassline */
const WARM_SND = ['warmbrass', 'velvetstab', 'samplerpoly', 'fatsoft', 'ridestab'];
/* v0.185: guitar cards favour the effected sounds Wim kept */
const GTR_FAV = ['wah', 'phase', 'wahphase', 'phasechorus', 'envphase', 'telephase'];
/* v1.0 chord cards deal their sounds by family, so four cards in a row are not four electric pianos: half of all chord cards used to keep the sound you already had,
   and 5 of the 14 chord sounds are mellow electric pianos. Now 1 card in 5 keeps your sound, the rest take a family that the last three cards did not use */
const KEYS_FAM = [
  ['rhodes', 'wurli', 'dxep', 'fmep', 'vibes'],
  ['piano', 'm1piano', 'm1piano'],
  ['organ'],
  ['clav', 'fmclav'],
  ['brass', 'vapoly', 'vasyncs', 'squelch'] /* v1.162 vasyncs is now DEEP STAB */,
  ['pad', 'strings', 'bitstr', 'choir']
];
let keysFamLast = [];
function keysSndDeal() {
  if (Math.random() < 0.2) return sndId('keys');
  let F = KEYS_FAM.map((_, i) => i).filter(i => !keysFamLast.includes(i));
  /* v1.160 the soft pad family half as often: those cards made the chords tame */
  if (F.includes(5) && Math.random() < 0.5) F = F.filter(i => i !== 5);
  const i = rnd(F.length ? F : [0]);
  keysFamLast.push(i);
  if (keysFamLast.length > 3) keysFamLast.shift();
  return rnd(KEYS_FAM[i]);
}
/* v1.157 (switched on in v1.182, after the grooves still sounded incoherent with the preview bug fixed) SOUND WORLDS (Wim's groove ratings: "sounds good on their own, but not coherent"). A groove's sounds now come from one world,
   so the kit, bass, chords, guitar, percussion, hook and strings belong together. The world follows the pack once one is picked,
   before that the drum kit. Sounds Wim found cheesy or off are no longer dealt (they stay in the SOUND lists to pick by hand). */
/* v1.184 SIX SOUND WORLDS, invisible: the TEMPO card you pick (it already names a style) chooses the world; a pack, once picked, overrides it.
   Three cards in four take their sound from the world, one in four is free. Chord progressions and drum kits lean the same way.
   Nothing is locked: every sound and pattern can still come up */
const WORLDS = {
    live: {
      drums: ['LIVE', 'ROOM', 'PDISCO', 'NUDISCO'],
      perc: ['congas', 'bongos', 'tamb', 'timbales', 'cabasa'],
      bass: ['round', 'slap', 'steel', 'muted', 'mutedx'],
      chank: ['wah', 'strat', 'tele', 'wahphase', 'phase'],
      keys: ['rhodes', 'piano', 'clav', 'meanorgan', 'organ', 'wurli'],
      lead: [
        'dxfullstr',
        'dxstrings',
        'solinalead',
        'obbrass',
        'dxtrumpet',
        'flute',
        'dxclav',
        'hornens',
        'odyssey',
        'softhorns',
        'breathlead',
        'steelpan',
        'whistle',
        'quack'
      ],
      hstr: ['philly', 'violins', 'pstr', 'harp', 'spicc'],
      vibes: [
        'MOODY',
        'SOUL TURN',
        'GOSPEL LIFT',
        'GOSPEL WALK',
        'TWO-FIVE',
        'BOOGIE',
        'UPTOWN',
        'MIDNIGHT SOUL',
        'DORIAN STRUT',
        'CITY NIGHTS',
        'PHILLY FALL',
        'GOSPEL PULL',
        'TRIAD SHUTTLE',
        'MAJOR SHUTTLE',
        'DESCENDING BASS'
      ]
    },
    boogie: {
      drums: ['DMX', 'LINN', '707', 'NUDISCO'],
      perc: ['gclaps', 'snaps', 'tamb', 'cabasa', '727'],
      bass: ['moog', 'obx', 'boogie', 'odyssey', 'slap'],
      chank: ['env', 'envphase', 'muted', 'strat', 'telephase'],
      keys: ['clav', 'meanorgan', 'vapoly', 'fmep', 'brass', 'rhodes'],
      lead: [
        'talkbox',
        'polystab',
        'p5brass',
        'widestab',
        'minilead',
        'junopluck',
        'dxclav3',
        'junopoly',
        'odyssey',
        'fmwah',
        'fmpluck',
        'fmsax'
      ],
      hstr: ['polysix', 'obx', 'pbrsec', 'solina'],
      vibes: [
        'BOOGIE',
        'BOOGIE TURN',
        'SUNSET LOOP',
        'DORIAN STRUT',
        'SUNNY DORIAN',
        'UPLIFT',
        'TWO-FIVE',
        'SUS CHORUS',
        'BOOGIE THIRTEEN',
        'SIX SHUTTLE',
        'MAJOR SHUTTLE'
      ]
    },
    italo: {
      drums: ['LINN', '808', 'ITALO', 'DMX', '707'],
      perc: ['syndrum', '808', '727', 'claves'],
      bass: ['saw', 'seq', 'sh101', 'moog', 'odyssey'],
      chank: ['muted', 'env', 'phasechorus'],
      keys: ['vapoly', 'pad', 'strings', 'bitstr', 'choir'],
      lead: [
        'italosq',
        'moroder',
        'junopoly',
        'odyssey',
        'polystab',
        'minilead',
        'obbrass',
        'spacelead',
        'lofisq',
        'synclead',
        'fmgrowl',
        'fmsax'
      ] /* v1.323 the dropped LO-FI SQUARE and SPACE LEAD replaced */,
      hstr: ['juno', 'obx', 'polysix', 'solina', 'celesta'],
      vibes: [
        'ITALO DRAMA',
        'CINEMA',
        'DRAMA LIFT',
        'NEON',
        'SPACE LIFT',
        'MIDNIGHT DRIVE',
        'TENSION',
        'DREAMER',
        'ROOFTOP'
      ]
    },
    cosmic: {
      drums: ['CR78', 'NUDISCO', 'PDISCO', '606', 'LOFI'],
      perc: ['congas', 'bongos', 'cabasa', 'claves', 'triangle'],
      bass: ['round', 'juno', 'sub', 'odyssey'],
      chank: ['chorus', 'phasechorus', 'jazz', 'twelve'],
      keys: ['wurli', 'vibes', 'pad', 'rhodes', 'choir', 'dxep'],
      lead: [
        'flute',
        'glasskeys',
        'tapekeys',
        'junopoly',
        'nupluck',
        'odyssey',
        'dxbell',
        'kalimba',
        'pluckbell',
        'spacelead',
        'silkpoly',
        'glowkeys',
        'breathlead',
        'warmbrass',
        'fatsoft'
      ],
      hstr: ['celesta', 'harp', 'marimba', 'glass', 'pfmstr'],
      vibes: ['COSMIC', 'COSMIC SIXTH', 'SUS FLOAT', 'STAR GLOW', 'VOYAGE', 'SLOW BURN', 'DREAMER', 'SUNNY DORIAN']
    },
    french: {
      drums: ['909', 'FRENCH', 'SP12', 'LOFI', 'MINIMAL'],
      perc: ['tamb', 'snaps', '727', 'cabasa'],
      bass: ['muted', 'round', 'fm', 'juno', 'steel'],
      chank: ['phase', 'wahphase', 'telephase', 'wah', 'muted'],
      keys: ['m1piano', 'organ', 'piano', 'rhodes', 'squelch', 'vasyncs', 'meanorgan'],
      lead: [
        'frenchfilter',
        'lofistab',
        'italosq',
        'talkbox',
        'housepiano',
        'dxclav',
        'nupluck',
        'm1organ',
        'warmbrass',
        'velvetstab',
        'samplerpoly',
        'fatsoft',
        'ridestab',
        'fmgrowl'
      ],
      hstr: ['philly', 'pstr', 'solina', 'pfmstr'],
      vibes: [
        'FRENCH FILTER',
        'LATE NIGHT',
        'DEEP GROOVE',
        'MOODY',
        'ONE-CHORD TRANCE',
        'SLOW BURN',
        'PEDAL DEEP',
        'HOUSE HOLD',
        'DORIAN HOLD',
        'SIX SHUTTLE'
      ]
    },
    ny: {
      drums: ['909', '808', 'P808', 'MINIMAL', 'SP12'],
      perc: ['gclaps', 'snaps', '727', 'tamb', 'cabasa'],
      bass: ['sub', 'organ', 'vabass', 'fm', 'juno'],
      chank: ['muted', 'jazz', 'phase'],
      keys: ['m1piano', 'organ', 'vasyncs', 'squelch', 'piano', 'choir', 'meanorgan'],
      lead: [
        'housepiano',
        'dxhammond',
        'garageorgan',
        'lofistab',
        'sublead',
        'm1organ',
        'polystab',
        'hornens',
        'voxsynth'
      ],
      hstr: ['pstr', 'juno', 'pfmstr', 'solina', 'philly'],
      vibes: [
        'DEEP GROOVE',
        'PEDAL DEEP',
        'GOSPEL WALK',
        'LATE NIGHT',
        'MOODY',
        'UPLIFT',
        'DORIAN STRUT',
        'SUS FLOAT',
        'HOUSE HOLD',
        'HALF-DIM TURN',
        'FIFTHS HOME'
      ]
    }
  },
  /* the tempo cards name a style: that style is the world (two of them can go two ways) */
  BPM_WORLD = {
    100: ['boogie'],
    108: ['cosmic'],
    116: ['live'],
    120: ['boogie', 'italo'],
    124: ['french'],
    127: ['ny', 'italo']
  },
  PACK_WORLD = packTab('world'),
  /* v1.184 the scales each world leans on (out of 100) */
  WORLD_SCALES = {
    live: { dorian: 35, aeolian: 20, ionian: 20, mixolydian: 20, harmonic: 3, phrygian: 2 },
    boogie: { mixolydian: 30, dorian: 30, ionian: 25, aeolian: 12, harmonic: 2, phrygian: 1 },
    italo: { aeolian: 40, harmonic: 35, phrygian: 12, dorian: 10, ionian: 3, mixolydian: 0 },
    cosmic: { dorian: 30, ionian: 25, aeolian: 20, mixolydian: 15, phrygian: 5, harmonic: 5 },
    french: { dorian: 35, aeolian: 35, mixolydian: 12, ionian: 10, phrygian: 5, harmonic: 3 },
    ny: { aeolian: 35, dorian: 35, phrygian: 10, mixolydian: 10, ionian: 5, harmonic: 5 }
  },
  WORLD_ERA = { live: 'disco', boogie: 'disco', cosmic: 'space', italo: 'space', french: 'house', ny: 'house' },
  KIT_WORLD = {},
  /* v1.182 Wim keeps every hook sound: only the whistle, guiro and vibraslap are no longer dealt.
     v1.780 LEAD_SKIP (22-pattern-libraries.js) folds in: widestab and minilead are not dealt either */
  DEAL_BAN = new Set(['whistle', 'guiro', 'vibra', ...LEAD_SKIP, ...HSTR_SKIP]); /* v1.785 HSTR_SKIP: pfmstr */
/* may this sound be dealt? Hook sounds also go by old names (fmstab is widestab), so those are resolved first */
const sndSkipped = (p, s) => DEAL_BAN.has(s) || (p === 'lead' && LEAD_SKIP.includes(hkMap(s)));
Object.entries(WORLDS).forEach(([w, W]) => W.drums.forEach(k => KIT_WORLD[k] || (KIT_WORLD[k] = w)));
const worldId = () =>
    (S.pack && PACK_WORLD[S.pack]) || (WORLDS[S.world] ? S.world : null) || KIT_WORLD[sndId('drums')] || null,
  worldNow = () => WORLDS[worldId()] || null;
/* v1.744 PACK POOLS (packs audit 6): twin packs share a sound world, so their arrangements differed
   but their sounds came from the same pool three times in four. Each twin now deals mostly from its
   own corner of the world (first entry = its signature sound). Bias only: every sound stays in the
   SOUND lists, nothing renumbered, saved grooves keep playing. Modern owns boogie, so no pool. */
const PACK_POOL = {
  munich: {
    /* machine: sequencer, straight, synth */
    drums: ['ITALO', '707', 'LINN'],
    perc: ['syndrum', '727', 'claves'],
    bass: ['seq', 'sh101', 'saw'],
    chank: ['muted', 'env'],
    keys: ['vapoly', 'bitstr', 'strings'],
    lead: ['minilead', 'synclead', 'italosq', 'spacelead'],
    hstr: ['juno', 'celesta', 'polysix']
  },
  italo: {
    /* melodic night: toms, lasers, sung synth lines */
    drums: ['LINN', 'DMX', '808'],
    perc: ['808', 'tamb', 'agogo'],
    bass: ['moog', 'odyssey', 'juno'],
    chank: ['phasechorus', 'env', 'muted'],
    keys: ['pad', 'choir', 'vapoly'],
    lead: ['moroder', 'junopoly', 'obbrass', 'fmsax', 'polystab'],
    hstr: ['solina', 'obx', 'harp']
  },
  garage: {
    /* deep: organ chords, warm kit */
    drums: ['SP12', 'LOFI', '707'],
    perc: ['gclaps', 'tamb', 'cabasa'],
    bass: ['organ', 'juno', 'fm'],
    chank: ['jazz', 'chorus', 'twelve'],
    keys: ['organ', 'meanorgan', 'm1piano'],
    lead: ['garageorgan', 'dxhammond', 'housepiano', 'm1organ'],
    hstr: ['pstr', 'solina', 'philly']
  },
  jack: {
    /* raw: 909, rim, sub, squelch */
    drums: ['909', 'P808', 'MINIMAL'],
    perc: ['727', 'snaps', 'cabasa'],
    bass: ['sub', 'vabass', 'fm'],
    chank: ['muted', 'phase', 'env'],
    keys: ['squelch', 'vasyncs', 'choir'],
    lead: ['lofistab', 'sublead', 'polystab', 'voxsynth', 'hornens'],
    hstr: ['juno', 'pfmstr']
  },
  philly: {
    /* live strings: room kit, toms, horns */
    drums: ['LIVE', 'ROOM', 'PDISCO'],
    perc: ['timbales', 'congas', 'bongos'],
    bass: ['round', 'steel', 'muted'],
    chank: ['wah', 'strat', 'wahphase'],
    keys: ['rhodes', 'piano', 'organ'],
    lead: ['dxstrings', 'obbrass', 'softhorns', 'hornens', 'flute'],
    hstr: ['philly', 'violins', 'pstr', 'spicc']
  },
  rink: {
    /* roller boogie: bass up front, claps, clav */
    drums: ['NUDISCO', 'DMX', 'ROOM'],
    perc: ['tamb', 'cabasa', 'gclaps'],
    bass: ['slap', 'mutedx', 'boogie'],
    chank: ['tele', 'phase', 'envphase'],
    keys: ['clav', 'meanorgan', 'wurli'],
    lead: ['dxclav', 'quack', 'steelpan', 'breathlead', 'solinalead'],
    hstr: ['harp', 'pizz', 'spicc']
  },
  cosmic: {
    /* spacious: congas, bells, beatless */
    drums: ['CR78', '606', 'LOFI'],
    perc: ['congas', 'bongos', 'triangle'],
    bass: ['sub', 'juno', 'round'],
    chank: ['chorus', 'twelve', 'jazz'],
    keys: ['vibes', 'pad', 'choir', 'dxep'],
    lead: ['flute', 'glasskeys', 'tapekeys', 'kalimba', 'spacelead'],
    hstr: ['celesta', 'harp', 'glass', 'marimba']
  },
  sunset: {
    /* warm nu-disco: sunny, one part at a time */
    drums: ['NUDISCO', 'PDISCO', '707'],
    perc: ['cabasa', 'claves', 'tamb'],
    bass: ['odyssey', 'round', 'muted'],
    chank: ['phasechorus', 'strat', 'jazz'],
    keys: ['wurli', 'rhodes', 'fmep'],
    lead: ['nupluck', 'junopoly', 'silkpoly', 'glowkeys', 'warmbrass'],
    hstr: ['pfmstr', 'solina', 'glass']
  },
  paris: {
    /* filter pump: loop, wah, stab */
    drums: ['FRENCH', '909', 'SP12'],
    perc: ['tamb', 'snaps', '727'],
    bass: ['muted', 'fm', 'steel'],
    chank: ['wahphase', 'wah', 'telephase'],
    keys: ['m1piano', 'squelch', 'vasyncs'],
    lead: ['frenchfilter', 'lofistab', 'talkbox', 'ridestab', 'italosq'],
    hstr: ['philly', 'pstr']
  },
  plateau: {
    /* deep patient: chords first, soft landings */
    drums: ['MINIMAL', 'LOFI', '606'],
    perc: ['cabasa', 'triangle', 'claves'],
    bass: ['juno', 'round', 'sub'],
    chank: ['phase', 'muted', 'chorus'],
    keys: ['rhodes', 'organ', 'pad'],
    lead: ['velvetstab', 'samplerpoly', 'fatsoft', 'housepiano'],
    hstr: ['solina', 'pfmstr']
  }
};
const packPool = p => (S.pack && PACK_POOL[S.pack] && PACK_POOL[S.pack][p]) || null;
/* the tempo card picked: set the world (and the era that goes with it, so beats and defaults match) */
function worldFromBpm(bpm) {
  /* v1.437 any tempo, not only the six on the cards: the nearest card tempo within 4 BPM decides */
  const near = Object.keys(BPM_WORLD)
      .map(Number)
      .filter(b => Math.abs(b - bpm) <= 4)
      .sort((a, b) => Math.abs(a - bpm) - Math.abs(b - bpm))[0],
    L = BPM_WORLD[bpm] || (near != null ? BPM_WORLD[near] : null);
  if (!L) return;
  S.world = rnd(L);
  S.era = WORLD_ERA[S.world] || S.era;
}
/* the sounds of list L that fit this groove's world, never a banned one; falls back to the list itself.
   v1.744: inside the world, the pack's own pool wins most of the time (twin split) */
function worldPick(p, L) {
  const W = worldNow(),
    ok = L.filter(x => !DEAL_BAN.has(x)),
    pool = packPool(p),
    inP = pool ? ok.filter(x => pool.includes(x)) : [],
    inW = W && W[p] ? ok.filter(x => W[p].includes(x)) : [];
  if (inP.length && Math.random() < 0.85) return rnd(inP);
  return rnd(inW.length ? inW : ok.length ? ok : L);
}
const pickSnd0 = (p, era) =>
  p === 'keys' && era
    ? keysSndDeal()
    : p === 'chank' && Math.random() < 0.7
      ? rnd(GTR_FAV)
      : era && Math.random() < 0.5
        ? sndId(p)
        : rnd(SOUNDS[p])[0];
/* the world decides three times in four; a banned sound is swapped.
   v1.744: with a pack picked, its own pool decides most non-wild cards (era = not a wild card) */
const pickSnd = (p, era) => {
  const W = worldNow(),
    pool = era ? packPool(p) : null;
  if (pool && Math.random() < 0.85) return rnd(pool.filter(x => !DEAL_BAN.has(x)));
  if (W && W[p] && Math.random() < 0.75) return worldPick(p, W[p]);
  const s = pickSnd0(p, era);
  return DEAL_BAN.has(s)
    ? worldPick(
        p,
        SOUNDS[p].map(x => x[0])
      )
    : s;
};
/* v0.175 ROLE TAGS: what a card's pattern is like, measured from its notes: PUSHED (syncopated), BUSY, SPARSE or STEADY.
   A deal of four tries to hold four different roles, so the choices feel different. */
const TAG_T = {
  bass: [9, 4],
  keys: [3.8, 2.5],
  chank: [11, 6.5],
  perc: [12.5, 9],
  lead: [5, 2],
  hstr: [8, 4]
};
/* v1.102 DRUM FEEL: the beats all have about the same number of hits, so the count-based tag said SPARSE on nearly every beat card.
   A beat card says its feel instead: where the kick goes and how much swing */
function drumFeel(c, pat) {
  const T = DRUM_ALL[c.f.tpl] || {},
    k = [];
  pat.slice(0, 16).forEach((e, s) => e && e.k && k.push(s));
  const four = [0, 4, 8, 12].every(s => k.includes(s));
  if (!four) return k.length >= 3 ? 'BROKEN' : 'HALF-TIME';
  if (k.length > 4) return 'KICK SKIPS';
  const sw = T.sw || 0.5;
  return sw >= 0.58 ? 'SHUFFLE' : sw <= 0.52 ? 'STRAIGHT' : 'LIGHT SWING';
}
function cardTag(c) {
  let pat;
  try {
    pat = previewPat(c);
  } catch (e) {
    return '';
  }
  if (!pat || !pat.length) return '';
  if (c.p === 'drums') return drumFeel(c, pat);
  let n = 0,
    odd = 0;
  pat.forEach((e, s) => {
    if (e && Object.keys(e).length) {
      n++;
      if (s % 2) odd++;
    }
  });
  if (!n) return '';
  const per = n / (pat.length / 16),
    T = TAG_T[c.p] || [8, 3],
    sy = odd / n;
  if (c.p !== 'drums' && c.p !== 'perc' && c.p !== 'chank' ? sy >= 0.22 : sy >= 0.42) return 'PUSHED';
  return per >= T[0] ? 'BUSY' : per <= T[1] ? 'SPARSE' : 'STEADY';
}
/* Honesty II: a perc card's title and sub must name the instrument you will hear.
   Sound reassignment after naming (signature/dedupe in dealFit) used to leave
   "CABASA 16THS" playing tambourine. percSync re-derives both from the actual
   sound; call it after any snd change on a perc card. */
function percMainWord(c) {
  const sn = id => (SOUNDS.perc.find(x => x[0] === id) || [0, id])[1];
  if (!c.f) return sn(c.snd);
  if (c.f.main === 'shaker') return c.snd === 'tamb' ? 'TAMBOURINE' : c.snd === 'cabasa' ? 'CABASA' : 'SHAKER';
  if (c.f.main === 'bell')
    return c.snd === 'agogo' ? 'AGOGO' : c.snd === 'claves' ? 'CLAVES' : c.snd === 'triangle' ? 'TRIANGLE' : 'COWBELL';
  return sn(c.snd);
}
function percSync(c) {
  if (!c || c.p !== 'perc' || !c.f) return c;
  const word = m =>
    m === 'hand'
      ? (SOUNDS.perc.find(x => x[0] === c.snd) || [0, c.snd])[1]
      : m === 'shaker'
        ? percMainWord({ ...c, f: { ...c.f, main: 'shaker' } })
        : 'COWBELL';
  const mainW = percMainWord(c);
  /* title: swap a named instrument that is not the one playing for the real one */
  const named = ['CABASA', 'TAMBOURINE', 'SHAKER', 'CONGA', 'BONGO', 'CLAVE', 'COWBELL', 'TIMBALE', 'AGOGO', 'SYNDRUM'];
  for (const w of named)
    if (c.title.includes(w) && !mainW.startsWith(w) && !(w === 'CLAVE' && mainW === 'CLAVES'))
      c.title = c.title.replace(w, mainW.replace(/S$/, ''));
  c.sub =
    mainW +
    (c.f.help ? ' + ' + word(c.f.help).toLowerCase() : '') +
    ' · ' +
    (c.dens < 0.4 ? 'laid back' : c.dens < 0.6 ? 'grooving' : 'busy');
  return c;
}
function deal(p, wild) {
  const out = [],
    used = new Set(),
    snds = new Set(),
    tags = new Set();
  /* v1.417 hook cards: every card in a deal has its own sound */
  const dupSnd = c => c.p === 'lead' && !wild && snds.has(c.snd);
  const id = c => (c.p === 'perc' ? c.title + c.sub : c.title); /* strings: four different moves per deal */
  for (let k = 0; k < (wild ? 1 : 5); k++) {
    let c,
      best = null,
      tries = 0;
    do {
      c = card(p, wild || k >= 2);
      c.tag = cardTag(c);
      tries++;
      if (!used.has(id(c)) && !dupSnd(c) && !best) best = c;
    } while ((used.has(id(c)) || dupSnd(c) || (!wild && tags.has(c.tag))) && tries < 40);
    if (used.has(id(c)) || dupSnd(c) || tags.has(c.tag)) c = best || c;
    used.add(id(c));
    snds.add(c.snd);
    tags.add(c.tag);
    if (c.tag) c.sub = c.sub + ' · ' + c.tag;
    out.push(c);
  }
  return wild ? out[0] : out;
}
/* v1.759 EXTRACT-ALL lane 3: four-on-the-floor is bimodal in the records — the house-side worlds
   (italo/paris/munich/garage, Dasco italo/french/ny) live on it (85-89% of bars) while the typical
   classic/philly/sunset file never plays it (medians 0-7%; pooled, the four-floor mask still leads
   at 18-36% of bars with beats 1&3 second). Cosmic sits between (median 19.9%). The dealer used to
   pick a beat uniformly from the era deck, which dealt four-floor on 100% of disco-era cards and
   the same 60% to italo and cosmic alike. Now the world names its target share of four-floor bars
   (a bias, never a ban: the class is picked by the share, the beat uniformly inside the class, and
   every beat stays in the deck). Boogie has no corpus world of its own; modern's bimodal 39.6%
   is its nearest witness. */
/* TODAY A/B flag (48b-tonight.js, reset by tnResetAB): true = the pre-batch uniform dealer */
let DRUMW_OFF = false;
const DRUM_FF_W = { live: 0.3, boogie: 0.45, cosmic: 0.22, italo: 0.85, french: 0.85, ny: 0.87 },
  DRUM_FF_C = new Map();
function drumFF(T) {
  if (!DRUM_FF_C.has(T)) {
    const L = T.k ? T.k.length : 0;
    let bars = 0,
      f = 0;
    for (let b0 = 0; b0 + 16 <= L; b0 += 16) {
      bars++;
      if (vel(T.k, b0) && vel(T.k, b0 + 4) && vel(T.k, b0 + 8) && vel(T.k, b0 + 12)) f++;
    }
    DRUM_FF_C.set(T, bars ? f / bars : 0);
  }
  return DRUM_FF_C.get(T);
}
function drumWorldPick(pool) {
  const w = typeof worldId === 'function' ? worldId() : null,
    T = w ? DRUM_FF_W[w] : null;
  if (T == null || pool.length < 2) return rnd(pool);
  /* v1.778 CORPUS FIX: the class pick (four-floor class by target share, uniform inside the
     class) did not survive contact with the deal — the best-scored card is picked from all
     candidates, and a "syncopated class" beat still plays up to half its bars four-floor, so
     cosmic dealt ~75% four-floor bars against a 0.22 target and modern ~70% against 0.45.
     The pick is now a kernel over each beat's own four-floor share (the perc/strings
     pattern): weight falls with the distance to the world's target, blended 0.65/0.35
     toward uniform — every beat stays in the deck, the pool's centre of mass moves. */
  let tw = 0;
  const K = pool.map(([x]) => {
    const k = Math.exp(-0.5 * Math.pow((drumFF(x) - T) / 0.28, 2));
    tw += k;
    return k;
  });
  const mean = tw / pool.length,
    W = K.map(k => 0.35 + 0.65 * (k / mean));
  let tot = 0;
  W.forEach(x => (tot += x));
  let r = Math.random() * tot;
  for (let j = 0; j < pool.length; j++) {
    r -= W[j];
    if (r < 0) return pool[j];
  }
  return pool[pool.length - 1];
}
/* v1.764 IMPRO-VISOR PART 2 (EXTRACT-ALL lanes 3+4): the perc and strings pattern picks stop
   being uniform / purely hand-weighted and read corpus-weighted tables in style-file shape —
   per world, a target profile; per pattern, a measured profile; the pick is the hand score
   blended toward the corpus match (0.65 perc, 0.6 strings), never a replacement. The corpus
   is a guardrail, not a cage: every pattern stays in its pool, and a world the extraction
   flags low-confidence gets no table and keeps today's behaviour (ny: garage is lane 3's
   low-confidence world for perc and lane 4's for strings, n=7 — STR_WORLD's ny vote from
   v1.762 is hand reasoning and stays, the corpus factor simply abstains there). */
/* TONIGHT TWO A/B flags (48b-tonight.js, reset by tnResetAB): true = the pre-batch pick
   (uniform perc pool, hand string weights without the corpus factor) */
let PERCW_OFF = false,
  STRW_OFF = false;
/* lane 3 perc targets per Dasco world: dens = median perc notes/bar in the records,
   sh/tb = the shaker-family and tambourine shares of the perc notes. live blends
   classic/philly/sunset/rink (perc optional and light: medians 0.65-4.4, conga + tambourine
   + cabasa), boogie reads modern (cabasa-led, 2.2/bar), italo is the full shaker layer
   (9.4/bar, shaker pooled 4.03 + cabasa), cosmic is sparse colour (0.73/bar), french
   reads paris (4.3/bar, shaker runs under busy hats, woodblock colour). */
const PERC_WORLD = {
    live: { dens: 3.2, sh: 0.35, tb: 0.25 },
    boogie: { dens: 2.4, sh: 0.45, tb: 0.1 },
    italo: { dens: 9.2, sh: 0.58, tb: 0.05 },
    cosmic: { dens: 1.6, sh: 0.3, tb: 0.05 },
    french: { dens: 4.4, sh: 0.4, tb: 0.1 },
    /* v1.778: ny (garage/jack) had no table, so its perc was never weighted or thinned —
       garage records carry a full 9.6/bar layer, jack 7.4, both shaker-led */
    ny: { dens: 8.2, sh: 0.5, tb: 0.15 }
  },
  PERC_PROF_C = new Map();
/* a variant's own profile, counted the way GEN.perc reads the maps (full cycle, all voices):
   notes/bar and the shaker/tambourine shares of them */
function percVarProf(i) {
  if (!PERC_PROF_C.has(i)) {
    const PT = PERC_VAR[i],
      N4 = Object.values(PT).some(q => typeof q === 'string' && q.length > 32) ? 64 : 32,
      cnt = { sh: 0, hi: 0, lo: 0, tb: 0, cb: 0 };
    for (const v in cnt) {
      if (!PT[v]) continue;
      for (let s = 0; s < N4; s++) if (vel(PT[v], s)) cnt[v]++;
    }
    const bars = N4 / 16,
      tot = (cnt.sh + cnt.hi + cnt.lo + cnt.tb + cnt.cb) / bars;
    PERC_PROF_C.set(i, { dens: tot, sh: tot ? cnt.sh / bars / tot : 0, tb: tot ? cnt.tb / bars / tot : 0 });
  }
  return PERC_PROF_C.get(i);
}
/* the blended weight of each pool variant against a world target: the corpus kernel
   (gaussian on log density, shaker share, tambourine share) normalised to mean 1 over the
   pool, then blended 0.65 corpus / 0.35 uniform — every weight stays positive */
function percWeights(pool, T) {
  let tw = 0;
  const K = pool.map(i => {
    const P = percVarProf(i),
      dd = Math.log((P.dens || 1) / T.dens) / 0.65,
      ds = (P.sh - T.sh) / 0.3,
      dt = (P.tb - T.tb) / 0.25,
      k = Math.exp(-0.5 * (dd * dd + ds * ds + dt * dt));
    tw += k;
    return k;
  });
  const mean = tw / pool.length;
  return K.map(k => 0.35 + 0.65 * (k / mean));
}
function percPick(pool) {
  const w = typeof worldId === 'function' ? worldId() : null,
    T = !PERCW_OFF && w ? PERC_WORLD[w] : null;
  if (!T || pool.length < 2) return rnd(pool);
  const W = percWeights(pool, T);
  let tot = 0;
  W.forEach(x => (tot += x));
  let r = Math.random() * tot;
  for (let j = 0; j < pool.length; j++) {
    r -= W[j];
    if (r < 0) return pool[j];
  }
  return pool[pool.length - 1];
}
/* lane 4 strings targets per Dasco world: long = share of string notes held >= 2 beats,
   col = share of colour tones (9/11/13 against the bar's chord, the v1.556 rule quantified:
   strings mostly follow, the non-following is colour and pedal, never random notes).
   live blends classic/philly/sunset/rink (philly is the colour world, 32.5%), boogie
   reads modern (the true pad: 61% long), french reads paris (75% long, the corpus max),
   cosmic is the chord-faithful outlier (8% colour). */
const STR_CORP_T = {
    live: { long: 0.3, col: 0.26 },
    boogie: { long: 0.61, col: 0.23 },
    italo: { long: 0.44, col: 0.25 },
    cosmic: { long: 0.21, col: 0.08 },
    french: { long: 0.75, col: 0.18 }
  },
  /* every style's measured profile [long, col], taken with the dealer's own note model
     (dealNotes/dealSounding over slots [0,2,0,2], 6 seeds a style, pattern level like the
     v1.762 clash substitute). glidepad/countermel resolve through the chord lane in that
     model and read [0,0] — the kernel floor (0.12) plus the blend keeps them in the deal. */
  STR_PROF = {
    swell: [0.8, 0],
    stab: [0, 0],
    offbeat: [0, 0],
    trem: [0, 0],
    ost: [0, 0],
    line: [0.1, 0.07],
    falls: [0, 0],
    held: [0.56, 0.05],
    susrep: [0.16, 0],
    bloom: [0.29, 0],
    pushed: [0, 0],
    dotted: [0, 0],
    clave: [0, 0],
    answer: [0.11, 0.14],
    climb: [0.26, 0.11],
    descend: [0.22, 0.16],
    octpulse: [0, 0],
    tremrise: [0, 0],
    tremgate: [0, 0],
    rain: [0, 0],
    offfalls: [0, 0],
    swellhit: [0.43, 0],
    fastost: [0, 0],
    slowost: [0, 0],
    twostabs: [0, 0],
    roll: [0, 0],
    runs: [0, 0],
    swelldrop: [0.53, 0],
    counter: [0, 0.22],
    quarter: [0, 0],
    discooct: [0, 0],
    callswell: [0.32, 0],
    pedal: [0.06, 0.06],
    soar: [0.11, 0.05],
    octanswer: [0, 0.06],
    highhold: [0.46, 0.08],
    octwalk: [0, 0.03],
    glidepad: [0, 0],
    countermel: [0, 0],
    pizzost: [0, 0],
    phraseruns: [0, 0],
    violinrise: [0.06, 0.23],
    celloanswer: [0, 0.26],
    offentry: [0.08, 0.06],
    contrary: [0, 0.13],
    loftstab: [0, 0],
    salsoul: [0, 0.02],
    mutant: [0, 0.06],
    chopped: [0, 0.12],
    longfirst: [0.19, 0.21],
    borrowed: [0.33, 0.08],
    answerfall: [0.31, 0.11],
    tremanswer: [0, 0.03]
  },
  STR_CORP_C = new Map();
/* how well a style's measured profile matches a world's corpus target (1 = on target) */
function strCorpK(w, st) {
  const T = STR_CORP_T[w],
    P = STR_PROF[st];
  if (!T || !P) return 1;
  const key = w + ':' + st;
  if (!STR_CORP_C.has(key)) {
    const dl = (P[0] - T.long) / 0.28,
      dc = (P[1] - T.col) / 0.16;
    STR_CORP_C.set(key, Math.min(3, Math.max(0.12, Math.exp(-0.5 * (dl * dl + dc * dc)))));
  }
  return STR_CORP_C.get(key);
}
/* the hand score a string style carries into the deal, before the corpus factor:
   group vote x per-style boost x the world's STR_WORLD vote (v1.762) */
function strBaseW(st, wid) {
  const SW = (STR_GROUPS.find(g => g[1].includes(st)) || ['LINES'])[0],
    wf = STR_OLD ? null : STR_WORLD[wid];
  return (
    ({ LINES: 2, SWELLS: 1.3, HITS: 0.8, MOVING: 0.8, CONVERSATIONS: 1.6 }[
      STR_OLD && STR_CONV.includes(st) ? 'LINES' : SW
    ] || 1) *
    ({ countermel: 4, pizzost: 5, glidepad: 1.5, phraseruns: 1.5 }[st] ||
      1) /* v1.475 the new cards come up often enough to be heard; STR_OLD also restores the pre-batch group weight for the conversational cards (they had no group, so they fell back to LINES 2) */ *
    (wf && wf[st] != null ? wf[st] : 1)
  );
}
const STR_CORP_M = new Map();
/* the deal-weighted mean kernel for a world, so the factor redistributes the hand score
   instead of inflating it: the wBase-weighted mean factor over the deck is 1 */
function strCorpMean(wid) {
  if (!STR_CORP_M.has(wid)) {
    let tw = 0,
      mean = 0;
    for (const x of STR_STYLES) {
      if (STR_SKIP.includes(x)) continue;
      const w = strBaseW(x, wid);
      tw += w;
      mean += w * strCorpK(wid, x);
    }
    STR_CORP_M.set(wid, tw ? mean / tw : 1);
  }
  return STR_CORP_M.get(wid);
}
/* the corpus factor on one style: blend 0.6 toward the corpus match; abstains (1) under
   STR_OLD (the strings batch's own A/B world), STRW_OFF (this batch's A/B) and in
   table-less worlds */
function strCorpFactor(wid, st) {
  if (STR_OLD || STRW_OFF || !STR_CORP_T[wid]) return 1;
  return 0.4 + 0.6 * (strCorpK(wid, st) / strCorpMean(wid));
}
function card(p, free) {
  const c = { p, rs: rint(), snd: pickSnd(p, !free), f: {} };
  const sn = id => (SOUNDS[p].find(x => x[0] === id) || [0, id])[1];
  if (p === 'drums') {
    const pool = DRUM_ALL.map((T, i) => [T, i]).filter(([T]) => free || T.era === S.era),
      /* v1.778: the free (wild) candidates read the world kernel too — half the candidate
         pool used to bypass it with a uniform pick, which halved the vote before scoring */
      [T, i] = DRUMW_OFF ? rnd(pool) : drumWorldPick(pool);
    c.f = { tpl: i, oh: true, cs: 'both', gh: true };
    c.dens = 0.6;
    c.title = T.n + ' BEAT';
    c.sub = 'on a ' + sn(c.snd);
  } else if (p === 'bass') {
    const wst = () => {
        /* v1.754 bass batch: the sound world votes on the style (BASS_WORLD bends BASS_TIER); no world, no vote */
        const wf = typeof BASS_WORLD !== 'undefined' && !WGATE_OFF ? BASS_WORLD[worldId()] : null,
          wOf = s => BASS_TIER[s] * (wf ? wf[s] || 1 : 1);
        let t = Math.random() * BASS_STYLES.reduce((a, s) => a + wOf(s), 0);
        for (const s of BASS_STYLES) {
          t -= wOf(s);
          if (t < 0) return s;
        }
        return 'chic';
      },
      st = free ? wst() : Math.random() < 0.3 ? bassStyle() : wst(),
      n = BASS_LIB[st].length;
    const bnc = st === 'bounce',
      art = bnc
        ? ['short', 0.7]
        : rnd([
            ['normal', 1],
            ['legato', 1.25],
            ['legato', 1.25]
          ]);
    /* v1.020 HOUSE BOUNCE comes with its own sound: a short 90s house bass (organ, DX or Juno), so the notes stay out of the kick's way */
    if (bnc) c.snd = rnd(['organ', 'fm', 'fm', 'juno', 'plfm']);
    const lng = st === 'evolve' || st === 'pulse' || st === 'held';
    c.f = {
      style: st,
      line: bassDealLine(st),
      kn: lng
        ? { busy: 0.5, push: 0, walk: 0, len: 1, oct: 0, move: rnd([0.35, 0.55, 0.75]) }
        : { busy: 0.5, push: 0, walk: 0, len: art[1], oct: 0 }
    };
    if (lng) art[0] = 'evolving';
    c.dens = 0.6;
    c.title = BASS_NAMES[st] + (n > 1 ? ' ' + (c.f.line + 1) : '');
    c.tags = BASS_TAGS[st] || [];
    c.sub = sn(c.snd) + ' · ' + art[0];
  } else if (p === 'keys') {
    const v = vibePick(),
      wid = worldId(),
      house = wid === 'french' || wid === 'ny';
    c.f = {
      chords: v.c,
      /* v1.737 house holds chords longer: 2 bars each dealt more in house worlds */
      rate: v.rate || (!v.c.some((x, i) => x === v.c[(i + 1) % 4]) && Math.random() < (house ? 0.55 : 0.3) ? 2 : 1),
      /* v1.737 slash bass dealt now and then: the bass sits on the 3rd or 7th of a later slot */
      slash:
        v.slash || (Math.random() < 0.12 ? [null, null, rnd([1, 1, 3]), rnd([null, 1])] : [null, null, null, null]),
      l: keysDealL(c.snd)
    };
    c.dens = 0.55;
    if (Math.random() < 0.3 && !SUSTAIN.has(c.snd)) {
      const h = rnd(KEYS_HELD);
      c.f.own = h.own;
      c.f.ownLen = h.len;
      c.f.heldN = h.n;
    }
    /* v1.0 chord variety: every card deals its own voicing, and often a top line, a lift at the end of the phrase or slide-ins (see KEYS_TOPS in the sequencer) */
    {
      const R = Math.random,
        stab = !SUSTAIN.has(c.snd),
        vo = R() < 0.4 ? 0.15 : R() < 0.35 ? 0.3 : R() < 0.6 ? 0.55 : 0.8;
      c.f.kn = { voice: vo };
      c.f.top = R() < 0.45 ? rnd(['arch', 'rise', 'fall', 'wave']) : null;
      if (c.f.top) c.f.kn.voice = vo > 0.45 ? 0.55 : 0.15;
      /* v1.172 approach chords more often, in three kinds (a beat from below, an 8th from below, an 8th from above) */
      c.f.pass = stab && R() < 0.3 ? rnd([true, 'e', 'u']) : false;
      /* v1.005 PUSH: on records the chords often land a 16th before the bar. Only rhythms with a chord on the one and a free 16th before it can push (31 of 62); half of those come pushed */
      if (stab && !c.f.heldN && keysPushable(c.snd, c.f.l) && R() < 0.5) c.f.kn.push = 0.45;
      c.f.lift = stab && !c.f.heldN && R() < 0.4 ? rnd(['up', 'rest', 'hit']) : null;
      /* v1.737 COLOUR by world (corpus): house = 9ths/quartal/sus, live disco = triads/6-9,
         boogie = 13ths/9sus. The card's own colour (shuttle cards) wins. Band-wide from here. */
      const wcol = (pairs, r) => {
        for (const [w, name] of pairs) if ((r -= w) < 0) return name;
        return 'nine';
      };
      c.f.col =
        v.col ||
        wcol(
          house
            ? [
                [0.42, 'nine'],
                [0.18, 'quartal'],
                [0.14, 'sus'],
                [0.12, 'seven'],
                [0.05, 'six'],
                [0.06, 'spread']
              ]
            : wid === 'live'
              ? [
                  [0.3, 'triad'],
                  [0.24, 'six'],
                  [0.18, 'nine'],
                  [0.14, 'seven'],
                  [0.08, 'sus'],
                  [0.06, 'spread']
                ]
              : wid === 'boogie'
                ? [
                    [0.28, 'thirteen'],
                    [0.2, 'sus'],
                    [0.2, 'nine'],
                    [0.14, 'six'],
                    [0.1, 'triad'],
                    [0.08, 'seven']
                  ]
                : !stab
                  ? [
                      [0.45, 'nine'],
                      [0.2, 'seven'],
                      [0.09, 'six'],
                      [0.14, 'sus'],
                      [0.12, 'spread']
                    ]
                  : [
                      [0.3, 'nine'],
                      [0.2, 'seven'],
                      [0.17, 'triad'],
                      [0.09, 'six'],
                      [0.12, 'quartal'],
                      [0.12, 'sus']
                    ],
          R()
        );
      /* v1.172 one card in five keeps a pedal note on top (the root or the fifth) */
      c.f.pedal = R() < 0.2 ? rnd([0, 7]) : null;
      /* and a little more life in the stab rhythms: one stab card in four comes busier */
      if (stab && !c.f.heldN && R() < 0.25) c.f.kn.busy = 0.62;
      c.f.tags = [
        c.f.top ? 'top line' : vo > 0.7 ? 'high and wide' : vo > 0.45 ? 'open' : vo > 0.2 ? 'inversions' : '',
        c.f.pass ? 'slide-ins' : c.f.lift ? 'lift' : '',
        ['quartal', 'sus', 'spread', 'triad', 'six', 'thirteen'].includes(c.f.col)
          ? COLOUR_N[c.f.col].toLowerCase()
          : '',
        c.f.slash && c.f.slash.some(Boolean) ? 'slash bass' : '',
        c.f.pedal != null ? 'pedal' : ''
      ]
        .filter(Boolean)
        .join(' · ');
    }
    c.title = v.n;
    /* keys-funk also follows the sound (a clav/wurli card is funky whatever the progression is called) */
    c.tags = [...(VIBE_TAGS[v.n] || []), ...(['clav', 'fmclav', 'wurli'].includes(c.snd) ? ['keys-funk'] : [])];
    c.sub = v.s + ' · ' + sn(c.snd) + (c.f.tags ? ' · ' + c.f.tags : '');
  } else if (p === 'chank') {
    if (Math.random() < 0.25) {
      const l = dealIdx(GTR_LINES.length, GTR_LINE_SKIP);
      c.f = { line: l };
      c.dens = 0.7;
      c.title = GTR_LINES[l].n;
      c.tags = GTR_LINE_TAGS[c.title] || [];
      c.sub = 'single notes · ' + sn(c.snd);
    } else {
      const g = dealIdx(GTR_LIB.length, GTR_SKIP);
      c.f = { g };
      c.dens = 0.7;
      c.title = GTR_NAMES[g];
      c.tags = GTR_TAGS[g] || [];
      c.sub = sn(c.snd);
    }
  } else if (p === 'perc') {
    c.dens = rnd([0.35, 0.55, 0.75]);
    /* v1.0: a pattern that fits the sound, one main voice + at most one helper, cowbell on 1 card in 5 */ const HAND =
        ['727', 'congas', 'bongos', '808', 'timbales'],
      acc = i => i >= 16 && i <= 20,
      pool = PERC_VAR.map((_, i) => i).filter(
        i => acc(i) || (PERC_FIT[i] ? PERC_FIT[i].includes(c.snd) : HAND.includes(c.snd))
      ),
      pv = percPick(
        pool.length ? pool : [16]
      ) /* v1.764 the world weights the pool (PERC_WORLD above); PERCW_OFF or a table-less world keeps the uniform pick */,
      main = PERC_MAIN[pv],
      cb = Math.random() < 0.2;
    const help =
      cb && main !== 'bell'
        ? 'bell'
        : main === 'bell'
          ? rnd(['hand', 'shaker', null])
          : Math.random() < (acc(pv) ? 0.3 : 0.5)
            ? main === 'hand'
              ? 'shaker'
              : 'hand'
            : null;
    c.f = { cb: main === 'bell' || help === 'bell', pv, main, help };
    c.title = PERC_NAMES[pv].toUpperCase();
    percSync(c); /* title + sub name the instrument that will actually play */
  } else if (p === 'lead') {
    /* v1.760 arp share by world (EXTRACT-ALL lane 5 arp-bar shares: italo 22% / munich 18% /
       paris 17% / cosmic 16% of part-bars vs philly 4% / sunset 5%): the free hook card turns
       into an arp often in the sequencer worlds, rarely in straight disco */
    const arpShare = typeof arpFullWorld === 'function' && arpFullWorld() ? 0.22 : 0.08,
      k = free && Math.random() < arpShare ? 'arp' : 'riff';
    c.dens = 0.45;
    if (k === 'riff') {
      /* v1.183 LESS CHEESE (Wim's groove ratings): the hooks he liked were short calls and riffs with space (ECHO CALL, TWO NOTE, LATE STAB);
         the cheesy ones were busy tunes. Fewer notes deal more often, the MELODY tunes a third as often */
      /* v1.321 FITS THE BASS. v1.751 ENGINE CONFLICTS 6/9: the direction flipped. The corpus
         says hooks land ON the bass's onsets (Forget Me Nots lead: 57% on bass onsets; in-the-gaps
         measured chance-level, 45%), and FIT/GROWN already prefer landings — the pool, the
         dealer and FIT/GROWN now share that one policy, and rubs are policed by the rub terms,
         not by onset avoidance. Hooks whose notes land on the bassline that plays now come
         round more (arps may overlap more) */
      const Bp = (S.players.bass && S.players.bass.pat) || [],
        bOn = new Set(Bp.map((e, s) => (e ? s % 16 : -1)).filter(s => s >= 0)),
        landFit = H => {
          const ev = (H.ev || []).filter(e => e && e[0] != null);
          if (!bOn.size || !ev.length) return 1;
          const g = ev.filter(e => bOn.has(e[0] % 16)).length / ev.length,
            lo = H.r === 'ARP' || H.r === 'CHOP' ? 0.3 : 0.45;
          return 0.35 + 0.65 * (g >= lo ? 1 : Math.exp(-Math.pow((lo - g) / 0.2, 2)));
        };
      /* v1.424 the hooks made from the bassline come from bassCard (47-groove.js), one in every deal that fits the bass */
      const ok = HOOK_LIB.map((H, i) => i).filter(i => hookDealOk(i) && !HOOK_LIB[i].shadow),
        wt = i => {
          const H = HOOK_LIB[i],
            n = (H.ev || []).length || 12;
          /* batch 2: MELODY/LINE were 4.5% of candidates; LINE hooks rated +0.41 stars */
          const rw = { MELODY: 0.75, LINE: 0.9, ARP: 0.45, CHOP: 0.65, STAB: 0.8, CALL: 0.9, PIANO: 0.8 }[H.r] ?? 1;
          return (rw / (1 + n / 10)) * Math.pow(hookCatchAt(i), 4) * landFit(H);
        },
        tw = ok.reduce((a, i) => a + wt(i), 0);
      let rr = Math.random() * tw,
        h = ok[ok.length - 1];
      for (const i of ok) {
        rr -= wt(i);
        if (rr <= 0) {
          h = i;
          break;
        }
      }
      const H = HOOK_LIB[h];
      c.f = { kind: 'riff', hook: h, hookN: H.n, kn: { echo: H.echo ?? 0.2 } };
      /* v1.429 a written ARP hook is dealt as the arp with its settings (ARP_PRESETS): it plays the same figure, and its six knobs are there to turn */
      if (ARP_PRESETS[H.n]) {
        c.f.kind = 'arp';
        Object.assign(c.f.kn, arpKn(ARP_PRESETS[H.n]));
      }
      {
        /* v1.184 the hook's own sound list, narrowed to the world; when they share none, the world's hook sounds three times in four.
           v1.744 narrowed further to the pack's pool first, so twin packs sing with different voices */
        const W = worldNow(),
          pool = free ? null : packPool('lead'),
          own = (H.snd || []).map(hkMap).filter(x => !LEAD_SKIP.includes(x)) /* v1.780 */,
          both = W ? own.filter(x => W.lead.includes(x)) : [],
          bothP = pool ? own.filter(x => pool.includes(x)) : [],
          poolF = pool ? pool.filter(x => !LEAD_SKIP.includes(x)) : null,
          WL = W ? W.lead.filter(x => !LEAD_SKIP.includes(x)) : [];
        c.snd = free
          ? worldPick(
              'lead',
              SOUNDS.lead.map(x => x[0]).filter(x => !WARM_SND.includes(x) || (W && W.lead.includes(x)))
            ) /* v1.429 a wild card only brings a warm sound in its own world */
          : bothP.length && Math.random() < 0.85
            ? rnd(bothP)
            : poolF && poolF.length && Math.random() < 0.8
              ? rnd(poolF)
              : both.length
                ? rnd(both)
                : W && WL.length && Math.random() < 0.75
                  ? rnd(WL)
                  : hkMap(
                      worldPick(
                        'lead',
                        own.length ? own : SOUNDS.lead.map(x => x[0]).filter(x => !LEAD_SKIP.includes(x))
                      )
                    );
      }
      /* v1.1 piano hooks are dealt with a piano: the HOUSE PIANO 3 times in 4, else a bell or glass keys */ if (
        H.r === 'PIANO'
      )
        c.snd = rnd(['glasskeys', 'junopoly', 'dxbell', 'tapekeys', 'kalimba', 'pluckbell']);
      c.title = H.n;
      c.tags = H.tags || [];
      c.sub = (H.r ? H.r.toLowerCase() + ' · ' : '') + H.d + ' · ' + sn(c.snd);
    } else {
      c.f = { kind: k };
      c.dens = k === 'acid' ? 0.12 : 0.3;
      c.snd = hkMap(k === 'arp' ? rnd(['juno', 'pluck', 'bell']) : 'square');
      /* the sound's own name on the card, not its old id */ c.title = k === 'arp' ? 'SPACE ARP' : 'ACID LINE';
      c.tags = k === 'arp' ? ['hook-arp-win', 'hook-space-arp'] : [];
      c.sub = (k === 'arp' ? 'rolling chord notes' : 'squelchy 303-style line') + ' · ' + sn(c.snd);
    }
  } else if (p === 'hstr') {
    /* v1.413 Wim: too many string cards were chords. now about 6 in 10 string cards are lines */
    const wid = worldId(),
      /* v1.762 the world votes on the string style (STR_WORLD, inside strBaseW);
         v1.764 the corpus factor (strCorpFactor) redistributes that hand score toward
         the world's measured long-note/colour profile */
      wOf = st => strBaseW(st, wid) * strCorpFactor(wid, st),
      L = STR_STYLES.filter(x => !STR_SKIP.includes(x));
    let r = Math.random() * L.reduce((a, x) => a + wOf(x), 0),
      st = L[0];
    for (const x of L)
      if ((r -= wOf(x)) < 0) {
        st = x;
        break;
      }
    c.f = { style: st };
    /* v1.475 the pizzicato card is plucked */
    if (st === 'pizzost' && SOUNDS.hstr.some(x => x[0] === 'pizz')) c.snd = 'pizz';
    if (st === 'pedal') c.f.kn = { width: 0.5 };
    /* the pedal line is doubled in octaves */ c.dens = 0.5;
    /* v1.0: the move is the title (it is what the picture shows), the sound is the small print, like the other parts */ c.title =
      STR_NAMES[st].toUpperCase();
    c.tags = STR_TAGS[st] || [];
    c.sub = sn(c.snd);
  }
  return c;
}
function applyCard(c) {
  nextGlow(true); /* v1.442 the next move glows */
  const P = S.players[c.p];
  if ((c.p === 'drums' || c.p === 'perc') && c.snd) kitWarm(c.p === 'drums' ? 'd' : 'p', c.snd);
  P.mor = null;
  dropCache(c.p);
  if (c.f && c.f.kn) {
    S.kn = S.kn || {};
    S.kn[c.p] = { ...(S.kn[c.p] || {}), ...c.f.kn };
  }
  if (c.p === 'hstr' && S.kn && S.kn.hstr) delete S.kn.hstr.style;
  P.kept = false;
  P.lock = false;
  P.spec = { ...c.f };
  P.rs = c.rs;
  P.dens = c.dens;
  if (c.p === 'bass') S.bassStyle = c.f.style;
  if (c.p === 'lead') S.hookKind = c.f.kind;
  if (c.p === 'keys') {
    S.slots = c.f.chords.slice();
    S.slotBass = (c.f.slash || [null, null, null, null]).slice();
    S.chordRate = c.f.rate === 2 ? 2 : 1;
    S.parallel = !!c.f.par;
    /* v1.0 the card's own variety (cards from before it leave these as they are) */ if ('top' in c.f) {
      S.keysTop = c.f.top || null;
      S.passing = c.f.pass || false;
      S.keysLift = c.f.lift || null;
    }
  }
  if (c.p === 'lead') S.hookDbl = S.hookTop = S.hookOne = S.penta = false;
  if (c.p === 'lead' && c.f && c.f.hook != null) {
    const H = hookOf(c.f);
    S.leadDbl = H.dbl || 0;
    S.hookDbl = !!H.shadow;
    S.hookTop = !!H.ctop;
    S.hookOne = !!H.osw;
  }
  /* v1.731 the drum card's swing only where no pack (and no manual SWING) owns it */
  if (c.p === 'drums' && c.f && c.f.tpl != null && DRUM_ALL[c.f.tpl] && DRUM_ALL[c.f.tpl].sw && !S.pack && !S.swingSet)
    S.swing = DRUM_ALL[c.f.tpl].sw;
  if (c.p === 'drums' && c.drummer) {
    S.drummer = c.drummer; /* v1.460 the card's drummer plays it */
    feelHandBack(); /* v1.751 and the pocket is his again: FEEL values cleared */
  }
  setSnd(c.p, c.snd);
  regen(c.p);
  if (c.p === 'lead' && c.f && c.f.grown) P.kept = true; /* editable/save-own like a written hook */
  if (false) {
  } else {
    S.walk.cur[c.p] = c;
    sgtSay(
      bandTip(c.p) ||
        (c.mem
          ? rnd([
              'Chord memory! One shape, slid to every chord. Pure 90s house.',
              'One chord shape on every root, like an old sampler, kept in your key.',
              'Memory stab. Same shape, new root, every bar.'
            ])
          : '') ||
        sgtHint(c.p) ||
        theoryBite(c.p) ||
        (c.title ? c.title.charAt(0) + c.title.slice(1).toLowerCase() + '. ' : '') + bandOk(c.p)
    );
  }
  S.walk.cur[c.p] = c;
  dirty();
  refreshWalk();
  saveSoon();
}
function pickCard(c) {
  ensureAudio();
  autoArm(); /* v1.487 from the first pick the groove saves itself */
  walkInEnd();
  if (c.p === 'bpm') {
    pickBpm(c);
    return;
  }
  try {
    pickRemember(c);
  } catch (e) {
    quiet(e);
  }
  if (c.mine) {
    /* v1.482 tapped again while it plays: tweak it, like any card */
    if (S.players[c.p].spec && S.players[c.p].spec.ownN === c.mn && !S.players[c.p].mute) return mineTweak(c.p);
    const O = mineOwn(c.p).find(x => x.n === c.mn);
    if (O) {
      mineApply(c.p, O);
      if (!S.playing) start();
      refreshWalk();
      saveSoon();
    }
    return;
  }
  if (c.loop) {
    const v = LOOP_LIST.find(x => x.id === c.lid);
    if (!v) {
      sgtSay('That loop is gone from MY LOOPS.');
      return;
    }
    if (SMP && SMP.lid === c.lid && S.smp.on) {
      goStep(WALK.indexOf('sample'));
      return;
    }
    loopLoad(v);
    SMP.lid = c.lid;
    smpMixSet('lead');
    S.smp.on = true;
    S.smpView = 'play';
    sgtSay('Your loop ' + v.name + ' takes the hook. Tap it again to shape it on SAMPLE IT.');
    refreshWalk();
    saveSoon();
    return;
  }
  const cur = S.walk.cur[c.p],
    again = S.qCard === c || (cur && cur.rs === c.rs && cur.title === c.title);
  /* v1.461 Wim: the chords could not be brought back on CHORDS. Picking any card now brings its part back, the chords too
     (they used to stay muted while you picked progressions) */
  if (S.players[c.p] && S.players[c.p].mute) {
    S.players[c.p].mute = false;
    dirty();
  }
  if (again && c.f && c.f.grown && !S.wTweak) {
    grownRegrow(c);
    return;
  }
  if (again) {
    S.wTweak = true;
    refreshWalk();
    const t = bandTip(c.p) || sgtHint(c.p) || tweakLine(c.p);
    if (t) sgtSay(t);
    return;
  }
  pushHist(c.p);
  if (S.playing) S.qCard = c;
  else {
    applyCard(c);
    start();
  }
  /* BAND B rough deal: this picked card carried dealFit's density-clash flag */
  if (c._clash && typeof bandShake === 'function') bandShake();
  refreshWalk();
}

/* THEORY BITES: about one card pick in three, Sgt. Groove teaches one small piece of music theory about the part on screen (never the same one twice in a row) */
const THEORY = {
  drums: [
    'Theory: four kicks a bar is four on the floor.',
    'Theory: the open hat between the kicks is the offbeat.',
    'Theory: swing plays every second 16th a bit late.'
  ],
  bass: [
    "Theory: the bass plays the root, the chord's name note.",
    'Theory: an octave is the same note, twice as high.',
    'Theory: bass and kick share the low end.'
  ],
  /* BAND B: on the keys step the theory bites are Professor Rhodes' — he
     owns the face there, and harmony is his subject. Pedantic, of course. */
  keys: [
    'Rhodes: a chord is notes stacked in thirds. Precisely thirds.',
    'Rhodes: minor is moody, major is bright. Do keep them apart.',
    'Rhodes: the 9th makes a chord sound rich. A ninth, if you please.',
    'Rhodes: a progression is a row of chords. In an order. Mine.'
  ],
  chank: ['Theory: disco guitar is rhythm first, notes second.', 'Theory: thin guitar chords leave room for the bass.'],
  perc: ['Theory: accents between the beats are syncopation.', 'Theory: congas trade low and high tones.'],
  lead: [
    'Theory: most hooks use only three to five notes.',
    'Theory: chord notes sound stable, the others add spice.',
    'Theory: one phrase asks, the next one answers.'
  ],
  hstr: [
    'Theory: a note held over changing chords is a pedal.',
    'Theory: a pickup is a short run into the main note.',
    "Theory: strings sit high, out of the band's way."
  ]
};
function theoryBite(p) {
  const L = THEORY[p];
  if (!L || Math.random() > 0.33) return '';
  let t;
  do {
    t = rnd(L);
  } while (L.length > 1 && t === theoryBite.last);
  theoryBite.last = t;
  return t;
}

/* ---------- v1.460 THE STYLE STEP: the Sound World, the tempo and the key on one screen (it replaces TEMPO and KEY) ----------
   Four worlds, each a whole production style: its tempo, its kit, drummer and sounds (every card after is dealt from them), its mix
   (the era: the reverb, delays and pump) and its song packs (the first one is picked for you, SONG mode offers the others first).
   Tap a world: the groove switches to it at once (v1.469: you hear that world's drummer; bass and chords come in their own steps).
   Under the worlds: KEY ‹ › and the scale (MINOR, DORIAN, MAJOR). */
const STYLES = [
  { w: 'live', n: 'LIVE DISCO', d: 'a real band in a room', bpm: 116, packs: ['philly', 'sunset', 'rink'] },
  { w: 'boogie', n: 'BOOGIE', d: 'slap bass, clav, synth brass', bpm: 108, packs: ['rink', 'garage', 'sunset'] },
  { w: 'italo', n: 'ITALO', d: 'drum machines, arps, octave bass', bpm: 118, packs: ['italo', 'cosmic', 'munich'] },
  {
    w: 'french',
    n: 'HOUSE',
    d: 'filtered loops, pumping, piano stabs',
    bpm: 124,
    packs: ['paris', 'jack', 'modern', 'plateau']
  }
];
const styleNow = () =>
  STYLES.find(s => s.w === S.world) || (S.world === 'cosmic' ? STYLES[2] : S.world === 'ny' ? STYLES[3] : null);
function dealStyles() {
  return STYLES.map(s => ({ p: 'style', w: s.w, title: s.n, sub: s.bpm + ' BPM · ' + s.d, rs: s.bpm, short: s.d }));
}
/* v1.779 THE STYLE CARD DEALS THE KEY AND SCALE (Wim, 2026-12-13): each family deals one of its
   two scales — the home scale twice as often as the variant — and a key weighted to the keys
   its records live in (favourites twice as likely each; all twelve keys stay possible).
   The pills and the KEY arrows stay the override: a card tap re-deals, a pill or arrow tap
   wins until the next card tap. STYLEDEAL_OFF keeps the pre-v1.779 behaviour (a style tap
   left key and scale alone) for TODAY's A/B; only 48b-tonight.js sets it, tnResetAB clears it. */
let STYLEDEAL_OFF = false;
const STYLE_SCALES = {
  live: ['ionian', 'mixolydian'],
  boogie: ['dorian', 'mixolydian'],
  italo: ['aeolian', 'dorian'],
  french: ['aeolian', 'dorian']
};
const STYLE_KEYS = { live: [3, 10, 8, 5], boogie: [4, 9, 7, 2], italo: [9, 2, 7, 4], french: [9, 6, 7, 2] };
function styleDealKeyScale(w, R) {
  const rand = R || Math.random,
    sc = STYLE_SCALES[w] || ['aeolian', 'dorian'],
    fav = STYLE_KEYS[w] || [],
    bag = [];
  for (let k = 0; k < 12; k++) {
    bag.push(k);
    if (fav.includes(k)) bag.push(k);
  }
  return { key: bag[Math.floor(rand() * bag.length)], scale: rand() < 2 / 3 ? sc[0] : sc[1] };
}
/* deal this family's key and scale onto the groove (silent: no scale run over the style preview) */
function styleDealApply(w, R) {
  if (STYLEDEAL_OFF) return null;
  const d = styleDealKeyScale(w, R);
  pickKey(
    { p: 'key', key: d.key, scale: d.scale, title: nnFor(d.key, d.key, d.scale) + ' ' + SCALES[d.scale].n, rs: 1 },
    true
  );
  return d;
}
function pickStyle(c) {
  autoArm();
  ensureAudio();
  const st = STYLES.find(s => s.w === c.w);
  if (!st) return;
  S.world = st.w;
  S.era = WORLD_ERA[st.w] || S.era;
  S.bpm = st.bpm;
  S.bpmSet = true;
  S.drummer = null;
  S.world = st.w;
  setTempoNodes();
  S.walk.cur.style = c;
  S.walk.cur.bpm = { p: 'bpm', bpm: st.bpm, title: st.bpm + ' BPM', sub: st.n.toLowerCase(), rs: st.bpm };
  try {
    if (typeof setPack === 'function' && PACK_BY[st.packs[0]]) setPack(st.packs[0]);
  } catch (e) {
    quiet(e);
  }
  /* v1.779 the card deals the key and scale too (before the progression below is picked, so
     vibePick weighs it in the dealt scale). The row under the cards shows what was dealt. */
  let dealt = null;
  try {
    dealt = styleDealApply(st.w);
  } catch (e) {
    quiet(e);
  }
  /* v1.477 HARMONIC VARIETY (100 grooves test: 6 of 11 had the same i - iv loop): until you pick chords, the band starts on one of this
     world's own progressions (after its pack is set: the pack names the world), the way the chord cards pick them (vibePick), so the bass already moves through it */
  if (!S.walk.cur.keys) {
    try {
      S.slots = vibePick().c.slice();
      S.chordRate = 1;
    } catch (e) {
      quiet(e);
    }
  }
  /* v1.469 Wim: a tap on a world plays only that world's drummer (before: drums, bass and chords were dealt). The bass and the chords
     are yours to pick in their own steps; ones an earlier tap dealt (v1.460-1.468) are taken out again. Drums you picked yourself stay */
  const st0 = S.walk.step;
  S.walk.step = WALK.length - 1;
  try {
    if (!S.walk.cur.drums || S.walk.cur.drums._auto)
      try {
        const D = dealFit('drums'),
          wd = worldDrummer(),
          c = D.find(c => !c.mine && c.drummer === wd) || D.find(c => !c.mine) || D[0];
        c._auto = true;
        applyCard(c);
      } catch (e) {
        quiet(e);
      }
    ['bass', 'keys'].forEach(p => {
      if (S.walk.cur[p] && S.walk.cur[p]._auto) delete S.walk.cur[p];
    });
  } finally {
    S.walk.step = st0;
  }
  ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'].forEach(p => delete S.walk.cards[p]);
  if (S.playing) stop();
  start();
  sgtSay(
    dealt
      ? st.n +
          '! ' +
          st.bpm +
          ' BPM, ' +
          st.d +
          '. Dealt in ' +
          nnFor(S.key, S.key, S.scale) +
          ' ' +
          SCALES[S.scale].n.toLowerCase() +
          ' — key and scale under the cards are yours to change.'
      : st.n + '! ' + st.bpm + ' BPM, ' + st.d + '. Key and scale are under the cards.'
  );
  refresh();
  refreshWalk();
  saveSoon();
}
/* the key row: KEY ‹ A › and the scale chips */
function styleKeyRow() {
  const r = el('div', 'wkeyrow'),
    sc = [
      ['aeolian', 'MINOR'],
      ['dorian', 'DORIAN'],
      ['ionian', 'MAJOR'],
      ['mixolydian', 'MIXO']
    ],
    setK = (key, scale) => {
      pickKey({ p: 'key', key, scale, title: nnFor(key, key, scale) + ' ' + SCALES[scale].n, rs: 1 }, true);
      refresh();
      refreshWalk();
      saveSoon();
    };
  r.append(
    btn('‹', () => setK((S.key + 11) % 12, S.scale)),
    el('b', 'wkeyname', 'KEY ' + nnFor(S.key, S.key, S.scale)),
    btn('›', () => setK((S.key + 1) % 12, S.scale))
  );
  sc.forEach(([k, l]) => {
    const b = btn(l, () => setK(S.key, k));
    if (S.scale === k) b.classList.add('on');
    r.append(b);
  });
  return r;
}
