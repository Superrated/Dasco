/* CARD TABLES (split from 46a-cards.js in the v1.821 data split): the dealer's
   tag and world tables. Pure data — the dealing logic stays in 46a-cards.js. */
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
  onenote: 'one held note',
  trill: 'trill',
  sigh: 'the sigh',
  seesaw: 'seesaw',
  creep: 'creep',
  strarp: 'string arpeggio',
  unison: 'unison riff',
  octlift: 'octave lift',
  chromup: 'chromatic run-up',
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
  onenote: ['str-classic'],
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
  boogie: {
    unison: 1.5,
    trill: 1.3,
    chromup: 1.3,
    strarp: 0.9,
    onenote: 1.1,
    swell: 1.5,
    bloom: 1.5,
    glidepad: 1.5,
    longfirst: 1.4,
    held: 1.2,
    line: 0.8,
    ost: 0.8,
    stab: 0.9
  },
  italo: {
    strarp: 1.6,
    octlift: 1.1,
    chromup: 1.0,
    creep: 1.0,
    onenote: 1.2,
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
    /* v1.829 the eight classic moves are rare in cosmic (weights must stay above 0): its strings already sit on their corpus profile */
    strarp: 0.05,
    seesaw: 0.05,
    creep: 0.05,
    trill: 0.05,
    sigh: 0.05,
    unison: 0.05,
    octlift: 0.05,
    chromup: 0.05,
    onenote: 0.6,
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
    trill: 1.2,
    strarp: 1.0,
    seesaw: 1.1,
    sigh: 1.1,
    octlift: 1.0,
    onenote: 1.3,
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
    sigh: 1.5,
    seesaw: 1.4,
    creep: 1.2,
    octlift: 1.0,
    chromup: 0.9,
    trill: 0.9,
    onenote: 1.8,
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
