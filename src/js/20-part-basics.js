/* ---------- part writing ----------
   Each part plays from a small library of real patterns (written as text, one character per 16th),
   then the seed adds accents on top. Patterns are 2 bars (32 steps). balance() makes the parts interlock
   and keeps the loop from getting too busy. The 4th bar turnaround (fill, bass walk-up, chord push)
   is added at play time in 50-sequencer.js.

   Velocity strings: '.' = nothing, '1'..'9' = velocity 0.11..1.
   To add a beat: add an entry to DRUM_T[era]. To add a bass line: add one to BASS_LIB[style]. */
/* v0.181: WALKING, LONG ROOTS and PULSE PUMP were dropped in Wim's ratings; old saves map them to the nearest kept style */
const BASS_STYLES = ['chic', 'funk', 'octave', 'italo', 'one', 'moog', 'offbeat', 'after', 'dub', 'evolve', 'bounce'];
/* BASS PEDAL (2026-12-14, stay/follow step 2): root-driven styles carry
   pedal: 1 onto their dealt cards — on the bar before the progression comes
   home, such a bass holds the home chord instead of following, when the home
   root fits the sounding chord (bassPedalBar, 00-core.js). Flip a style here
   after an ear round; the melodic styles (chic, funk, evolve) never pedal,
   their lines are written against each chord. */
const BASS_PEDAL = { octave: 1, italo: 1, one: 1, offbeat: 1, pulse: 1 };
/* pick a line: the style's main deck (BASS_DECK) 4 times out of 5, the rest pool otherwise —
   the same decks the card dealer uses (bassDealLine); skipped lines are never picked */
function bassLinePick(st, rf) {
  const { main, ok } = bassPools(st),
    P = rf() < 0.8 && main.length ? main : ok;
  return P[Math.floor(rf() * P.length)];
}
const HOOK_KINDS = ['riff', 'arp', 'acid'];
/* v1.0: SYNC BASS made way for WOBBLE BASS; grooves saved with it get the new one */ const bassTone = () => {
  const t = S.bassTone || ERA[S.era].btone;
  return t === 'vasyncb' ? 'wobble' : t;
};
const hookTone = () => hkMap(S.hookTone || ERA[S.era].htone);
const BASS_OLD = {
  electro: 'funk',
  acid: 'funk',
  sparse: 'dub',
  pedal: 'one',
  funk16: 'funk',
  long: 'dub',
  gallop: 'octave',
  smooth: 'funk',
  held: 'dub',
  pulse: 'one'
};
const bassStyle = () => {
  const s = S.bassStyle || ERA[S.era].bass;
  return BASS_OLD[s] || s;
};
const hookKind = () => S.hookKind || ERA[S.era].lead;
const vel = (str, s) => {
  const c = str && str[s % str.length];
  return c && c !== '.' ? +c / 9 : 0;
};
function accents(seed) {
  return seed.map((h, s) => h && (s % 4 === 0 || !seed[(s + 31) % 32]));
}

/* drums: k kick, ch closed hat, oh open hat, sn snare, cp clap, rim, gh ghost snare. 16 chars repeat, 32 chars = two different bars */
/* beats. Lanes (digit = loudness 1-9, 16 or 32 steps): k kick, sn snare, cp clap, gh ghost snare, ch closed hat, ph pedal hat,
   ho half-open hat, oh open hat, rd ride, rim, rs reverse snare (swells INTO that step), lz laser zap.
   sw = the swing this style is played with, cf = where the clap sits against the snare in ms (minus = rushed ahead, plus = a flam behind).
   Sources: the Drums section of the Underground Disco doc (Earl Young, Tony Thompson, Attack Beat Dissected, MusicRadar). */
const DRUM_T = {
  disco: [
    {
      n: 'PHILLY',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.6.',
      ch: '7...7...7...7...',
      oh: '..9...9...9...9.',
      sn: '....9.......9...',
      gh: '..........3...............3....3..........3............3..3..3..',
      sw: 0.54
    },
    {
      n: 'SIXTEENS',
      k: '9...9...9...96..9...9...9...9...9...9...9...96..9...9..69...96..',
      ch: '8484848484848484',
      sn: '....9.......9...',
      gh: '...............................3.......................3.......3',
      sw: 0.54
    },
    {
      n: 'LUSH',
      k: '9...9...9...9...9...9...9...9..69...9...9...9...9...9...9...9...',
      ch: '74.474.474.474.4',
      oh: '..8...8...8...8.',
      sn: '....9.......9...',
      cp: '....6.......6...',
      gh: '..........3...............3...............3............3..3...3.',
      sw: 0.55
    },
    {
      n: 'LIVE HATS',
      gh: '.......3...............3..3............3...............3.....3.3',
      k: '9...9...9...9...9...9...9...9..69...9...9...9...9...9...96..9...',
      ph: '5...............5...5...5...5...',
      ch: '..7.7.7.7.7.............',
      ho: '............8...',
      oh: '..............9...8...8...8...9.',
      sn: '....9.......9...',
      sw: 0.53
    },
    {
      n: 'LOOSE',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',
      ch: '6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6...',
      sn: '....9.......9.......9......49...',
      cp: '....6.......6...',
      oh: '..............7.',
      gh: '.......3...............3..3............3...............3.....3.3',
      sw: 0.5
    },
    {
      n: 'SATIN',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.6.',
      ch: '7.5.7.5.7.5.7.5.',
      oh: '..8...8...8...8.',
      sn: '....9.......9...',
      gh: '..........3............3..3...............3...............3..3..',
      sw: 0.54
    },
    {
      n: 'POST-DISCO',
      k: '9...6...9...6.5.9...6...9...6...9...6...9...6.5.9...6...9..56.5.',
      ch: '9...9...9...9...',
      sn: '....9.......9...',
      cp: '....8.......8...',
      rs: '............7...',
      sw: 0.62,
      cf: -9
    },
    {
      n: 'VELVET',
      k: '9...9...9...9...9...9...9...9..69...9...9...9...9...9...96..9...',
      ch: '6363636363636363',
      oh: '..............8...............8...............8.......8.......8.',
      sn: '....9.......9...',
      cp: '....6.......6...',
      sw: 0.55
    }
  ],
  space: [
    {
      n: 'COSMIC',
      k: '9.......9.......9.......9.....6.9.......9.......9.....6.9...6...',
      oh: '9...9...9...9...',
      ch: '..7...7...7...7.',
      sn: '....8.......8...',
      cp: '....8.......8...',
      lz: '9...............................',
      sw: 0.52,
      cf: -6
    },
    {
      n: 'MUNICH',
      gh: '...............................3...........................3...3',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.9.',
      oh: '..8...8...8...8.',
      sn: '....8.......8...',
      sw: 0.5
    },
    {
      n: 'GLITTER',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.7.',
      ch: '5.3.5.3.5.3.5.3.',
      oh: '..9...9...9...9.',
      cp: '....9.......9...',
      sw: 0.5
    },
    {
      n: 'BALEARIC',
      k: '9.....6.9...9...9...9...9...9.5.9.....6.9...9...9...9...9..6..5.',
      ch: '6.4.6.4.6.4.6.4.',
      oh: '..7.......7.....',
      cp: '....9.......9...',
      sw: 0.55
    },
    {
      n: 'DRIFT',
      k: '9.......9...9...9.......9...9.6.9.......9...9...9.....6.9...9...',
      ch: '5.3.5.3.5.3.5.3.',
      oh: '......6.......6.',
      cp: '....9.......9...',
      lz: '................9...............',
      sw: 0.53
    },
    {
      n: 'STARGATE',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.7.',
      ch: '6363636363636363',
      cp: '....8.......8...',
      rim: '..4...4...4...4...4...4...4..44...4...4...4...4...4..4..4..4..4.',
      sw: 0.52
    },
    {
      n: 'ORBIT',
      k: '9..6..9.9...9...9..6..9.9...9.6.9..6..9.9...9...9..6..9.9..69...',
      ch: '5.5.5.5.5.5.5.5.',
      oh: '..7.......7.....',
      cp: '....9.......9...',
      sw: 0.54
    }
  ],
  house: [
    {
      n: 'PARIS 909',
      k: '9...9...9...9...9...9...9...9.5.9...9...9...9...9...9...9.5.9.5.',
      ch: '5757575757575757',
      oh: '..8...8...8...8.',
      sn: '....9.......9...',
      cp: '....9.......9...',
      sw: 0.62,
      cf: -6
    },
    {
      n: 'NU-DISCO',
      k: '9...9...9...9...9...9...9.6.9...9...9...9...9...9...9...9...9..6',
      ch: '5.3.5.3.5.3.5.3.',
      oh: '..7...7...7...7.',
      sn: '....8.......8...',
      cp: '....9.......9...',
      gh: '.......3.2.............3.2.............3.2.............3.2...3.2',
      sw: 0.56,
      cf: 16
    },
    {
      n: 'TUXEDO',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',
      ch: '7...7...7...7...',
      oh: '..9...9...9...9.',
      sn: '....9.......9...',
      cp: '....7.......7...',
      sw: 0.56
    },
    {
      n: 'JACK',
      k: '9...9...9...9...9...9...9.7.9...9...9...9...9...9...9...9...9.99',
      oh: '..9...9...9...9.',
      cp: '....9.......9...',
      ch: '4.2.4.2.4.2.4.2.',
      sw: 0.58
    },
    {
      n: 'GARAGE',
      k: '9...9...9...9...9...9...9...9..79...9...9...9...9...9.7.9...9...',
      ch: '7.3.7.3.7.3.7.3.',
      oh: '..9...9...9...9.',
      cp: '....9.......9...',
      sn: '....6.......6...',
      gh: '...3......3........3......3..3.....3......3........3...3..3.....',
      sw: 0.6
    },
    {
      n: 'DEEP',
      k: '9...9...9...9...9...9...9...9..69...9...9...9...9...9...9.6.9...',
      ch: '..5...5...5...5.',
      oh: '..8.......8.....',
      cp: '....9.......9...',
      rim: '.......5.......5',
      sw: 0.58
    },
    {
      n: 'GHETTO',
      k: '9..69...9..69...9..69...9...9...9..69...9..69...9..69...9..69.69',
      ch: '6.6.6.6.6.6.6.6.',
      cp: '....9.......9..7',
      sw: 0.56
    }
  ]
};
/* every beat in one list, for Sgt. Groove's cards: index -> template (with its era).
   DERIVATION (cards-out-of-code phase 2, step 1): the flatten and both append passes
   that build this list now run in deriveDrumAll() below, which 05-data.js calls once
   the data files have landed — the same statements in the same order, so the list
   (and every saved index into it) is unchanged. */
let DRUM_ALL = null;
/* v0.148: 10 more beats. Added after the first 22 so saved songs keep pointing at the same beat. */
const DRUM_X = {
  disco: [
    {
      n: 'BOOGIE',
      k: '9...9...9..69...9...9...9...9...9...9...9..69...9...9..69..69...',
      ch: '7.5.7.5.7.5.7.5.',
      sn: '....9.......9...',
      gh: '.3.....3..3....3.3.....3..3......3.....3..3....3.3.....3..3..3.3',
      sw: 0.58
    },
    {
      n: 'STRUT',
      k: '9...9...9...9...9...9...96..9...9...9...9...9...9...9...9...96..',
      ch: '8.8.8.8.8.8.8.8.',
      oh: '..............9...............9...............9.......9.......9.',
      sn: '....9.......9...',
      cp: '....7.......7...',
      rim: '...5......5.....',
      sw: 0.56
    },
    {
      n: 'SHUFFLE FUNK',
      k: '9...9..69...9.6.9...9...9...9.6.9...9..69...9.6.9...9..69..69.6.',
      ch: '7575757575757575',
      sn: '....9.......9...',
      gh: '.......4.4.....4.........4.....4.......4.4.....4.4.....4.4.....4',
      sw: 0.6
    }
  ],
  space: [
    {
      n: 'NEBULA',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.....9.',
      ch: '..6...6...6...6.',
      ph: '6.4.6.4.6.4.6.4.',
      cp: '....9.......9...',
      lz: '..............................9.',
      sw: 0.52
    },
    {
      n: 'SKYLINE',
      k: '9.......9.......9.......9...6...9.......9.......9.....6.9.......',
      ch: '7.4.7.4.7.4.7.4.',
      oh: '..7...7...7...7.',
      sn: '....8.......8...',
      cp: '....8.......8...',
      sw: 0.52
    },
    {
      n: 'SUNDOWN',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..79...',
      ch: '8484848484848484',
      oh: '..7...7...7...7.',
      cp: '....9.......9...',
      gh: '...............................3.......................3.......3',
      sw: 0.5
    }
  ],
  house: [
    {
      n: 'ROLLER',
      k: '9...9...9...9...9...9...9...9..99...9...9...9...9...9...9..99...',
      ch: '4.2.4.2.4.2.4.2.',
      oh: '..9...9...9...9.',
      cp: '....9.......9...',
      sw: 0.58
    },
    {
      n: 'FILTER HOUSE',
      k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',
      ch: '7373737373737373',
      oh: '..8...8...8...8...8...8...8...8...8...8...8...8...8...8...8..8..',
      cp: '....9.......9...',
      sn: '....5.......5...',
      sw: 0.6,
      cf: 8
    },
    {
      n: 'SHUFFLE HOUSE',
      k: '9...9...9...9...9...9...9...9.7.9...9...9...9...9..7....9...9.7.',
      ch: '6.46.46.46.46.4.',
      oh: '..7...7...7...7.',
      cp: '....9.......9...',
      sw: 0.64
    },
    {
      n: 'CHAMPAGNE',
      k: '9...9...9...9...9...9...9...9.6.9...9...9...9...9...9...9.6.9...',
      ch: '7373737373737373',
      oh: '..8...8...8...8.',
      cp: '....9.......9...',
      sn: '....5.......5...',
      gh: '.......3...............3...............3...............3..3.....',
      sw: 0.6
    }
  ]
};
/* v1.310 six more beats, two per sound family (Wim: drums matter most, ~5 beats per world was thin). Added at the end so saved grooves keep their beat.
   disco: half-open hats instead of open ones, and a ride-led beat; space: the straight, driving Italo beat and Hi-NRG with 16th hats;
   house: a shuffled Jersey garage beat with rim shots, and a tribal one with rims and pedal hats. No snare rolls. */
DRUM_X.disco.push(
  {
    n: 'HALF-OPEN',
    k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',
    ch: '6...6...6...6...',
    ho: '..8...8...8...8.',
    sn: '....9.......9...',
    gh: '.......3...............3..........3............3...........3..3.',
    sw: 0.55
  },
  {
    n: 'RIDE DISCO',
    k: '9...9...9...9...9...9...9...9.6.9...9...9...9...9...9...9...9.6.',
    rd: '8.6.8.6.8.6.8.6.',
    ph: '5...5...5...5...',
    sn: '....9.......9...',
    cp: '....5.......5...',
    sw: 0.54
  }
);
DRUM_X.space.push(
  {
    n: 'ITALO DRIVE',
    k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.9.',
    ch: '8.6.8.6.8.6.8.6.',
    oh: '..............7.',
    sn: '....8.......8...',
    cp: '....9.......9...',
    sw: 0.5
  },
  {
    n: 'HI-NRG',
    k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...',
    ch: '7474747474747474',
    oh: '..8...8...8...8.',
    sn: '....9.......9...',
    cp: '....7.......7...',
    sw: 0.5
  }
);
DRUM_X.house.push(
  {
    n: 'JERSEY',
    k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',
    ch: '5.3.5.3.5.3.5.3.',
    oh: '..8...8...8...8.',
    cp: '....9.......9...',
    rim: '...6..5....6.5..',
    sw: 0.63
  },
  {
    n: 'TRIBAL',
    k: '9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.6.',
    ph: '..6...6...6...6.',
    ch: '5.......5.......',
    rim: '..5.5..5..5.5..5',
    cp: '....9.......9...',
    sw: 0.57
  }
);
/* v2.110 thirteen beats the deck did not have, appended last so no saved beat number moves. The number behind a name is how many of the 223
   records play that kick or backbeat (tools and counts: docs/drum-corpus-2026-12-23.md); the house ones follow docs/corpus-genre.md (JACK, GARAGE, MODERN) */
const DRUM_REC = [
  ['disco', { n: 'PUSH INTO THREE' /* 12 */, k: '9......79.......', ch: '7.5.7.5.7.5.7.5.', oh: '..............8.', sn: '....9.......9...', gh: '..........3...............3...3...........3............3..3.....', sw: 0.54 }],
  ['disco', { n: 'ROLLING' /* 9 */, k: '9.....7.9.....7.', ch: '7354735473547354', sn: '....9.......9...', gh: '.......3.......................3.......3...............3.......3', sw: 0.55 }],
  ['disco', { n: 'SKATE' /* 10 */, k: '9.....7.9.......9.....7.9..6..7.', ch: '7.5.7.5.7.5.7.5.', sn: '....9.......9...', cp: '....8.......8...', rim: '..........4.....', sw: 0.56 }],
  ['disco', { n: 'STEPPER' /* 8 */, k: '9...9...9...9.7.', ch: '7...7...7...7...', oh: '..8...8...8...8.', sn: '....9.......9...', cp: '....5.......5...', sw: 0.54 }],
  ['disco', { n: 'LOOSE BACKBEAT' /* 8: a snare into the next bar */, k: '9.......9.7.....9.......9.......', ch: '7.5.7.5.7.5.7.5.', sn: '....9.......9..5....9.......9...', sw: 0.56 }],
  ['disco', { n: 'TALKING SNARE' /* 4 */, k: '9...9...9...9...', ch: '7.5.7.5.7.5.7...', oh: '..............7.', sn: '....9..4....9.......9....4..9...', sw: 0.55 }],
  ['space', { n: 'SEQUENCER' /* hats 13 */, k: '9...9...9...9...', ch: '75..75..75..75..', sn: '....8.......8...', cp: '....8.......8...', sw: 0.5 }],
  ['space', { n: 'GALLOP' /* hats 10 */, k: '9.......9.......', ch: '7.547.547.547.54', cp: '....9.......9...', rim: '..............4.', sw: 0.51 }],
  ['house', { n: 'BIG CLAPS', k: '9...9...9...9...', ch: '..5...5...5...5.', oh: '..7...7...7...7.', cp: '5...9...5...9...', sn: '....5.......5...', sw: 0.56 }],
  ['house', { n: 'JACKIN', k: '9..49...9..49...9..49...9.4.9..5', ch: '7.437.437.437.43', oh: '..8...8...8...8.', cp: '....9.....5.9.......9..5....9.5.', rim: '...........4..5.', sw: 0.64, cf: -8 }],
  ['house', { n: 'LATE CLAP', k: '9...9...9...9...', ch: '6.4.6.4.6.4.6.4.', oh: '..8...8...8...8.', sn: '....8.......8...', cp: '.....6.......6..', sw: 0.58 }],
  ['house', { n: 'TRIPLET SHUFFLE', k: '9...9...9...9...9...9...9...9.6.', ch: '7..57..57..57..5', oh: '..8...8...8...8.', cp: '....9.......9...', rim: '.......4.....4..', sw: 0.66 }],
  ['house', { n: 'TWO-STEP' /* 2, the UK fork: only dealt in its own world */, only: 'ny', k: '9.........8.....9......5..8.....', ch: '6.46.4.66.46.4.6', cp: '....9.......9...', rim: '.......5......5.', sw: 0.62 }]
];
function deriveDrumAll() {
  DRUM_ALL = Object.entries(DRUM_T).flatMap(([era, L]) => L.map(T => ({ ...T, era })));
  Object.entries(DRUM_X).forEach(([era, L]) =>
    L.forEach(T => {
      DRUM_T[era].push(T);
      DRUM_ALL.push({ ...T, era });
    })
  );
  /* v1.759 EXTRACT-ALL lane 3 (271-file corpus): the disco deck was 13 four-on-the-floor beats and nothing
     else, while the classic/philly records are bimodal — the typical file never plays four-on-the-floor at
     all, and its second kick mask is beats 1&3 with a step-10 push (philly) or a step-6 push (sunset). The
     house worlds are four-floor worlds, but garage still owns one syncopated mask. These three go on after
     the DRUM_X pass, straight onto DRUM_T and DRUM_ALL together, so they take the last indices (38-40)
     and no saved groove's beat number moves; the per-world weights in 46a-cards.js (DRUM_FF_W) decide
     how often each kind is dealt in each world. */
  [
    [
      'disco',
      {
        n: 'PHILLY ONE-THREE',
        k: '9.......9.6.....9.......9.......',
        ch: '7.5.7.5.7.5.7.5.',
        oh: '..8...8...8...8.',
        sn: '....9.......9...',
        cp: '....5.......5...',
        gh: '..........3...............3...............3...............3...',
        sw: 0.54
      }
    ],
    [
      'disco',
      {
        n: 'SUNSET ONE-THREE',
        k: '9.....6.9.......9.....6.9.......',
        ch: '6.5.6.5.6.5.6.5.',
        rim: '..4...4...4...4.',
        oh: '..............7.',
        sn: '....8.......8...',
        sw: 0.53
      }
    ],
    [
      'house',
      {
        n: 'GARAGE SYNC',
        k: '9.......9.......9.......9...6...',
        ch: '7...7...7...7...',
        oh: '..9...9...9...9.',
        cp: '....9.......9...',
        sn: '....6.......6...',
        sw: 0.6
      }
    ]
  ].forEach(([era, T]) => {
    DRUM_T[era].push(T);
    DRUM_ALL.push({ ...T, era });
  });
  DRUM_REC.forEach(([era, T]) => {
    DRUM_T[era].push(T);
    DRUM_ALL.push({ ...T, era });
  });
}
const MOTIFS = [
  [0, 12],
  [7, 10, 12],
  [12, 10, 7],
  [0, 0, 12, 10],
  [3, 5, 7, 5],
  [12, 12, 10, 12],
  [7, 7, 10],
  [0, 3, 0, 12],
  [12],
  [7, 12, 7]
];
const spec = p => (S.players[p] && S.players[p].spec) || null;
const STR_STYLES = [
  'swell',
  'stab',
  'offbeat',
  'trem',
  'ost',
  'line',
  'falls',
  'held',
  'susrep',
  'bloom',
  'pushed',
  'dotted',
  'clave',
  'answer',
  'climb',
  'descend',
  'octpulse',
  'tremrise',
  'tremgate',
  'rain',
  'offfalls',
  'swellhit',
  'fastost',
  'slowost',
  'twostabs',
  'roll',
  'runs',
  'swelldrop',
  'counter',
  'quarter',
  'discooct',
  'callswell',
  /* v1.0 styles added after the first 32 keep their own number: a STYLE knob value below 1 still means one of the first 32 */
  'pedal',
  /* v1.413 octave lines (Wim: strings were mostly chords) */
  'soar',
  'octanswer',
  'highhold',
  'octwalk',
  /* v1.475 Wim: clear roles per card, voice leading and a countermelody (the cards before stay) */
  'glidepad',
  'countermel',
  'pizzost',
  'phraseruns',
  /* v1.567 twelve conversational underground string patterns (Wim: patterns meh) */
  'violinrise',
  'celloanswer',
  'offentry',
  'contrary',
  'loftstab',
  'salsoul',
  'mutant',
  'chopped',
  'longfirst',
  'borrowed',
  'answerfall',
  'tremanswer',
  /* v1.822 the classic house move: one string note held through the whole loop */
  'onenote',
  /* v1.829 eight classic string moves (Wim: all of them) */
  'trill',
  'sigh',
  'seesaw',
  'creep',
  'strarp',
  'unison',
  'octlift',
  'chromup'
];
const STR_N0 = 32,
  strByK = k =>
    STR_STYLES[k >= 1 ? Math.min(STR_STYLES.length - 1, Math.round(k)) : Math.min(STR_N0 - 1, Math.floor(k * STR_N0))],
  strKOf = i => (i < STR_N0 ? (i + 0.5) / STR_N0 : i);
