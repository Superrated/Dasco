/* PACK DATA (split from 31-packs.js in the v1.821 data split): the song packs.
   Pure data — the pack logic (forms, moves, builders) stays in 31-packs.js. */
const PACKS = [
  {
    id: 'paris',
    end: 'fade' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { leave: 'kick', gap: 1, rev: 1, move: 'filterDip' },
      epic: { filter: 1, kickOut: 1, rev: 1 },
      lock: 1,
      shift: { p: 'bass', at: 'peak' },
      fx: { build: 'flanger', groove: 'hatsph' },
      hand: { rise: 'lead', dip: 'keys', wave: 'keys', close: 'keys' },
      fly: 1,
      falseDrop: 1,
      echoOut: 1,
      tease: 1,
      trans: 'stop',
      solo: ['frenchfilter', 'chank'],
      story: 'openMix',
      bp: { chank: 0.5, keys: 0.3 },
      world: 'french'
    },
    map: 'I1 R1 G1 A2 H2 P1 K1 P2 B2 h1 k1 P3 O2',
    n: 'PARIS FILTER',
    d: 'filter house: the loop behind a filter that opens, short builds, the kick drops out',
    era: 'house',
    pump: 0.5,
    swing: 0.59,
    fill: ['hatRoll', 'pickup'],
    fillRate: 0.5,
    build: ['sweepRiser', 'loopShrink'],
    drop: ['filterSlam', 'filterSlam'],
    down: ['filterDown', 'filterDown'],
    mid: 'kickDrop',
    brk: 'filterLoop',
    form: 'dj',
    blk: {
      intro: { parts: ['drums', 'chank'], sweep: [0.5, 0.62] },
      ride: { parts: ['drums', 'perc', 'chank'], sweep: [0.55, 0.72] },
      gtrIn: { sweep: [0.62, 0.82] },
      grvA: { sweep: [0.72, 0.92] },
      grvB: { sweep: [0.66, 1] },
      break: { sweep: [0.3, 0.85] },
      outro: { parts: ['drums', 'perc', 'chank'], sweep: [0.9, 0.4] }
    }
  },
  {
    id: 'modern',
    end: 'cold' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { leave: 'bass', gap: 1, rev: 1, throw: 'hook', move: 'hookRest' },
      epic: { noRiser: 1, roll: 'snare', swell: 1, kickOut: 1, rev: 1 },
      a11: { chime: 1 },
      lock: 1,
      shift: { p: 'keys', at: 'grvB' },
      party: { land: 1 },
      fx: { brk: 'phaserLite' },
      hand: { rise: 'lead', dip: 'keys' },
      fly: 1,
      tease: 1,
      echoOut: 1,
      falseDrop: 1,
      trans: 'stop+rev',
      rolls: 1,
      story: 'gentle',
      bp: { keys: 0.45 },
      air: 1.55,
      world: 'boogie',
      ridePk: 1
    },
    map: 'I1 R1 G1 H2 A1 P1 K1 A2 b1 K1 P3 O1',
    n: 'MODERN DISCO',
    d: "today's disco: the hook teased up front, snare-break builds, a short song",
    era: 'disco',
    pump: 0.3,
    swing: 0.54,
    fill: ['pickup', 'hatRoll'],
    fillRate: 0.5,
    build: ['sweepUp', 'rollRiser'],
    drop: ['clapStack', 'clapStack'],
    down: ['gap', 'gap'],
    mid: 'thin',
    brk: 'hookBreak',
    form: 'club',
    blk: {
      intro: { parts: ['drums', 'chank'], sweep: [0.45, 0.75], set: { hook: true } },
      ride: { parts: ['drums', 'perc', 'chank'] },
      outro: { parts: ['drums', 'perc', 'bass', 'chank', 'keys'] } /* v1.734 cold end: band plays out */
    }
  },
  {
    id: 'philly',
    end: 'cold' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { stagger: ['bass', 'chank', 'keys', 'hstr'], move: 'percJoin' },
      epic: { noRiser: 1, roll: 'tom', swell: 1, run: 1, timp: 1, chime: 1 },
      a11: { ride: 1, timp: 1 },
      lock: 1,
      shift: { p: 'keys', at: 'grvB' },
      party: { brk: 1 },
      hand: { rise: 'hstr', close: 'hstr' },
      bassBrk: 1,
      strDbl: 1,
      strip: 1,
      trans: 'rev',
      solo: ['dxstrings', 'hstr'],
      rolls: 1,
      story: 'strings',
      world: 'live'
    },
    map: 'I1 R1 A2 H2 P1 B2 K1 r1 g1 h1 P3 O2',
    n: 'PHILLY STRINGS',
    d: 'classic disco: tom fills, string runs, a drum break, strings doubled at the finish',
    era: 'disco',
    pump: 0.12,
    swing: 0.52,
    fill: ['tom', 'pickup'],
    fillRate: 0.6, /* v1.734 corpus fills are rare (phrase-end spike 0.96, Dasco 1.25) */
    build: ['strRun', 'crash4'],
    drop: ['stab', 'stab'],
    down: ['gap', 'dub'],
    mid: 'none',
    brk: 'drumBreak',
    form: 'classic',
    sig: null,
    blk: {
      intro: { parts: ['drums', 'perc', 'bass', 'chank'] }, /* v1.734 corpus band in by bar 2 */
      outro: { parts: ['drums', 'perc', 'bass', 'chank', 'keys'] }
    }
  },
  {
    id: 'munich',
    end: 'fade' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { move: 'hatDrop' },
      epic: { hp: 1, laser: 1 },
      fx: { build: 'flanger' },
      hand: { rise: 'bass', dip: 'bass', wave: 'bass', close: 'bass' },
      strip: 1,
      falseDrop: 1,
      trans: 'rev',
      solo: ['minilead', 'lead'],
      story: 'brighten',
      bp: { lead: 0.3 },
      world: 'italo'
    },
    map: 'I1 R2 A2 H2 P1 B2 K.5 A2 P3 O2',
    n: 'MUNICH MACHINE',
    d: 'machine disco: the sequencer bass leads, the filter opens and closes, no toms, long and hypnotic',
    era: 'space',
    pump: 0.45,
    swing: 0.5,
    /* v1.211 pulled apart from ITALO NIGHTS (they shared 45% of their moves): the machine keeps going, few fills (hats and pickups, no toms or lasers),
       filter builds instead of risers, and the drop brings the sequencer back alone before the kick */
    fill: ['hatRoll', 'pickup'],
    fillRate: 0.3,
    build: ['sweepUp', 'stripDown'],
    drop: ['seqIn', 'seqIn'],
    down: ['powerDown', 'thinOut'],
    mid: 'thin',
    brk: 'sequencer',
    form: 'hypnotic',
    blk: {
      intro: { parts: ['drums', 'bass', 'keys'], sweep: [0.35, 0.75], set: { hatsOnly: true } },
      outro: { parts: ['drums', 'bass'], sweep: [0.9, 0.4] }
    }
  },
  {
    id: 'italo',
    end: 'cold' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { leave: 'bass', gap: 1, rev: 1, throw: 'hook', move: 'hookOct' },
      epic: { stab4: 1, laser: 1, rev: 1 },
      lock: 1,
      shift: { p: 'lead', at: 'hook2' },
      fx: { build: 'flanger' },
      hand: { rise: 'lead', wave: 'bass' },
      strip: 1,
      strDbl: 1,
      falseDrop: 1,
      trans: 'stop+rev',
      solo: ['moroder', 'lead'],
      story: 'brighten',
      top: 3,
      world: 'italo',
      ridePk: 1
    },
    map: 'I1 A1 H1 P1 a1 h1 B1 K1 H1 a1 P2 O1',
    n: 'ITALO NIGHTS',
    d: 'synth disco: toms and lasers, risers, the bass drops an octave on the peak',
    era: 'space',
    pump: 0.3,
    swing: 0.5,
    fill: ['tom', 'laser'],
    fillRate: 0.5,
    build: ['riser', 'sweepRiser'],
    drop: ['octDrop', 'octDrop'],
    down: ['gap', 'gap'],
    mid: 'none',
    brk: 'melody',
    form: 'classic',
    blk: {
      intro: { parts: ['drums', 'bass', 'keys'], sweep: [0.5, 0.8] },
      outro: { parts: ['drums', 'perc', 'bass', 'chank', 'keys'] }
    }
  },
  {
    id: 'cosmic',
    end: 'fade' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { leave: 'kick', throw: 'dub', stagger: ['perc', 'bass', 'keys'], move: 'percJoin' },
      epic: { noRiser: 1, swell: 1, wash: 1, kickOut: 1 },
      a11: { chime: 1 },
      fx: { brk: 'phaser' },
      hand: { rise: 'hstr', dip: 'keys', close: 'keys' },
      echoOut: 1,
      trans: 'rev',
      story: 'space',
      bp: { keys: 0.55, lead: 0.35 },
      world: 'cosmic'
    },
    map: 'I1 R1 G1 A2 H2 P1 B2 K2 H1 P3 O2',
    n: 'COSMIC SLOW',
    d: 'slow and spacey: congas, reverb swells, echo throws, a beatless break',
    era: 'space',
    pump: 0.15,
    swing: 0.54,
    fill: ['conga', 'cowbell'],
    fillRate: 0.5,
    build: ['stringSwell', 'washBuild'],
    drop: ['dubDrop', 'dubDrop'],
    down: ['dub', 'powerDown'],
    mid: 'halfTime',
    brk: 'beatless',
    form: 'extended',
    blk: {
      intro: { parts: ['perc', 'keys'], sweep: [0.5, 0.8] },
      outro: { parts: ['perc', 'keys'], sweep: [0.9, 0.5] }
    }
  },
  {
    id: 'garage',
    end: 'fade' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { leave: 'bass', gap: 1, throw: 'hook', stagger: ['keys', 'bass', 'perc'], move: 'hookRest' },
      epic: { hp: 1, rev: 1 },
      a11: { ride: 1 },
      lock: 1,
      shift: { p: 'keys', at: 'grvB' },
      hand: { dip: 'keys', wave: 'keys' },
      strip: 1,
      echoOut: 1,
      tease: 1,
      trans: 'rev',
      story: 'creep',
      air: 1.4,
      world: 'ny'
    },
    map: 'I1 R1 G1 A2 H2 P1 B2 K1 r1 a1 P3 O2',
    n: 'NIGHT GARAGE',
    d: 'deep house: hat and clap rolls, a chords-only break, a sub boom on the peak',
    era: 'house',
    pump: 0.35,
    swing: 0.6,
    fill: ['hatRoll', 'clapRoll'],
    fillRate: 0.5,
    build: ['lighten', 'sweepUp'],
    drop: ['boom', 'boom'],
    down: ['gap', 'thinOut'],
    mid: 'thin',
    brk: 'chordsOnly',
    form: 'extended',
    blk: { ride: { parts: ['drums', 'perc', 'keys'] } }
  },
  {
    id: 'jack',
    end: 'cold' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { leave: 'bass', gap: 1, throw: 'dub', move: 'chordsOut' },
      epic: { hp: 1 },
      a11: { ride: 1 },
      lock: 1,
      shift: { p: 'bass', at: 'peak' },
      party: { whistle: 1 },
      fx: { groove: 'hatsph' },
      hand: { rise: 'lead', dip: 'lead', wave: 'lead' },
      fly: 1,
      bassBrk: 1,
      tease: 1,
      trans: 'stop',
      story: 'creep',
      world: 'ny',
      ridePk: 1
    },
    map: 'I1 R1 A2 H1 P1 B2 K.5 A1 H2 P2 r1 O2',
    n: 'WAREHOUSE JACK',
    d: 'raw house: kick rolls, the kick drops out, a bass break with hats and percussion',
    era: 'house',
    pump: 0.42,
    swing: 0.56,
    fill: ['kickRoll', 'rimRoll'],
    fillRate: 0.5,
    build: ['kickDrop', 'stripDown'],
    drop: ['kickClap', 'kickClap'],
    down: ['thinOut', 'gap'],
    mid: 'thin',
    brk: 'topsOnly',
    form: 'dj'
  },
  {
    id: 'rink',
    end: 'fade' /* v1.752 Wim ruled (TONIGHT contradiction resolved): ROLLER BOOGIE's outro STRIPS like the fade packs, it does not play out cold */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { gap: 1, rev: 1, throw: 'hook', move: 'percJoin' },
      epic: { noRiser: 1, roll: 'conga', stab4: 1, swell: 1 },
      lock: 1,
      shift: { p: 'lead', at: 'hook2' },
      party: { brk: 1, land: 1 },
      hand: { rise: 'lead', close: 'keys' },
      bassBrk: 1,
      strip: 1,
      strDbl: 1,
      tease: 1,
      trans: 'rev',
      solo: ['dxclav', 'chank'],
      rolls: 1,
      story: 'gentle',
      world: 'live',
      ridePk: 1
    },
    map: 'I1 G1 A1 H2 P1 B1 K1 H1 P2 O1',
    n: 'ROLLER BOOGIE',
    d: 'funky boogie: the bass up front, clap rolls and tom fills, short and bouncy',
    era: 'disco',
    pump: 0.18,
    swing: 0.57,
    fill: ['clapRoll', 'tom'],
    fillRate: 0.6,
    build: ['revSnare', 'snareBuild'],
    drop: ['bassUp', 'bassUp'],
    down: ['gap', 'gap'],
    mid: 'none',
    brk: 'bassAlone',
    form: 'club',
    blk: {
      intro: { parts: ['drums', 'perc', 'bass', 'chank'] },
      outro: { parts: ['drums', 'perc', 'bass', 'chank', 'keys'] }
    }
  },
  /* v1.0 SUNSET DISCO, from an arrangement breakdown of a recent nu-disco hit (120 BPM): a string stab and a kick without its lows to open, then one new part per section
    (the chords, then the bass, then the guitar), a short first break, a breakdown without the kick where the toms come back, a build of snare fills that get denser
    with a string stab on top, and the hook saved for the drop. The verses play without the hook; the PEAK is where it lands. */
  {
    id: 'sunset',
    end: 'cold' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { gap: 1, rev: 1, throw: 'dub', move: 'percJoin' },
      epic: { roll: 'snare', stab4: 1, swell: 1, kickOut: 1, rev: 1 },
      lock: 1,
      shift: { p: 'keys', at: 'grvB' },
      hand: { rise: 'lead', dip: 'keys' },
      strDbl: 1,
      tease: 1,
      falseDrop: 1,
      trans: 'rev',
      rolls: 1,
      story: 'gentle',
      bp: { chank: 0.35 },
      top: 3,
      world: 'cosmic',
      ridePk: 1
    },
    map: 'I1 R1 A2 P1 B2 K.5 P3 O1',
    n: 'SUNSET DISCO',
    d: 'sunny nu-disco: one part at a time, tom and snare builds, the hook saved for the drop',
    era: 'disco',
    pump: 0.45,
    swing: 0.53,
    fill: ['tom', 'pickup'],
    fillRate: 0.6,
    build: ['sweepUp', 'snareBuild'],
    drop: ['chordHit', 'chordHit'],
    down: ['gap', 'filterDown'],
    mid: 'thin',
    brk: 'tomBreak',
    form: 'club',
    blk: {
      intro: { parts: ['drums', 'perc', 'bass'], sweep: [0.6, 0.85] }, /* 2026-12-25 one part at a time: the guitar comes with the drop (with it the intro was fuller than what followed) */
      ride: { parts: ['drums', 'perc', 'keys'], sweep: [0.7, 1] },
      grvA: { parts: ['drums', 'perc', 'bass', 'keys'] },
      grvB: { parts: ['drums', 'perc', 'bass', 'keys', 'chank'] },
      outro: { parts: ['drums', 'perc', 'bass', 'chank', 'keys'], sweep: [1, 0.5] }
    }
  },
  /* v1.0 DEEP PLATEAU, from measuring an early-90s deep house record (127 BPM, one chord all the way): 16 bars of chords and cymbals with no kick and no bass,
    then the kick and the bass, and after that one long groove that hardly changes: no big builds, almost no fills. The strings come in blocks
    (every VERSE B, silent in VERSE A), one break late in the song, and the hook only shows up in the PEAK */
  {
    id: 'plateau',
    end: 'fade' /* v1.435 the pack's own ending: 'fade' out, or 'cold' (the full outro and one last hit) */,
    /* v1.430 everything else this pack does, in one place (the lists PACK_LOCK, PACK_SHIFT ... are made from it by packTab) */
    x: {
      moves: { move: 'hatDrop' },
      shift: { p: 'bass', at: 'peak' },
      hand: { wave: 'keys', dip: 'keys', close: 'keys' },
      fly: 1,
      echoOut: 1,
      trans: 'stop',
      story: 'openMix',
      bp: { keys: 0.5, chank: 0.3 },
      world: 'french'
    },
    map: 'I2 R1 A2 B2 a2 b1 P1 K1 P2 O1',
    n: 'DEEP PLATEAU',
    d: 'deep house: chords and cymbals first, then one long groove; strings come and go',
    era: 'house',
    pump: 0.35,
    swing: 0.55,
    fill: ['hatRoll', 'pickup'],
    fillRate: 0.15,
    build: ['sweepUp', 'sweepUp'],
    drop: ['softLand', 'softLand'],
    down: ['filterDown', 'filterDown'],
    mid: 'none',
    brk: 'deepBreak',
    form: 'hypnotic',
    blk: {
      intro: { parts: ['perc', 'keys'], sweep: [0.45, 0.7] }, /* v1.731 chords + cymbals, no kick, no bass */
      ride: { parts: ['drums', 'bass', 'keys'], sweep: [0.6, 0.85] },
      grvA: { parts: ['drums', 'perc', 'bass', 'keys'], sweep: [0.85, 1] },
      grvB: { parts: ['drums', 'perc', 'bass', 'keys'] },
      outro: { parts: ['drums', 'keys'], sweep: [1, 0.45] }
    }
  }
];
/* v1.591 LOFT UNDERGROUND 12th pack appended at end (middle insertion broke saved pack index -> blank view) */

/* DARK HOUSE's own packs (Wim, 2026-12-23): offered only for a dark groove, instead of the eleven above; kept apart so PACKS stays the list
   every index and rotation counts on. In a dark song the arp joins the hook halfway (nightArpOn, 46l-night.js); the breaks belong to the pad. */
const DARK_PACKS = [
  {
    id: 'lateroom',
    end: 'fade',
    x: { moves: { move: 'filterDip' }, hand: { wave: 'keys', dip: 'keys', close: 'keys' }, echoOut: 1, trans: 'stop', story: 'openMix', world: 'french' },
    map: 'I1 R1 A2 H2 B1 K1 P2 a1 H2 P1 O1',
    n: 'LATE ROOM',
    d: 'hypnotic: one long groove that opens so slowly you miss it',
    era: 'house',
    pump: 0.62,
    swing: 0.56,
    fill: ['hatRoll', 'pickup'],
    fillRate: 0.1,
    build: ['sweepUp', 'sweepUp'],
    drop: ['softLand', 'softLand'],
    down: ['filterDown', 'filterDown'],
    mid: 'none',
    brk: 'deepBreak',
    form: 'hypnotic',
    blk: {
      intro: { parts: ['drums', 'bass'], sweep: [0.4, 0.6] },
      ride: { parts: ['drums', 'perc', 'bass'], sweep: [0.6, 0.75] },
      grvA: { parts: ['drums', 'perc', 'bass', 'keys'], sweep: [0.75, 0.9] },
      grvB: { parts: ['drums', 'perc', 'bass', 'keys'], sweep: [0.85, 1] },
      outro: { parts: ['drums', 'bass'], sweep: [0.95, 0.4] }
    }
  },
  {
    id: 'blackout',
    end: 'cold',
    x: { moves: { leave: 'kick', gap: 1, rev: 1, move: 'hookRest' }, epic: { noRiser: 1, swell: 1, kickOut: 1, rev: 1 }, tease: 1, trans: 'stop+rev', story: 'creep', world: 'french' },
    map: 'I1 R1 A1 H1 P1 K1 B1 H1 K1 P3 O1',
    n: 'BLACKOUT',
    d: 'tension: the kick is taken away, only the pad is left, then all of it at once',
    era: 'house',
    pump: 0.62,
    swing: 0.55,
    fill: ['pickup', 'hatRoll'],
    fillRate: 0.2,
    build: ['kickDrop', 'stripDown'],
    drop: ['boom', 'boom'],
    down: ['powerDown', 'filterDown'],
    mid: 'kickDrop',
    brk: 'beatless',
    form: 'club',
    blk: {
      intro: { parts: ['drums', 'keys'], sweep: [0.35, 0.65] },
      ride: { parts: ['drums', 'perc', 'bass'], sweep: [0.6, 0.8] },
      grvA: { parts: ['drums', 'perc', 'bass', 'keys'] },
      grvB: { parts: ['drums', 'bass', 'keys'] },
      break: { sweep: [0.5, 1] },
      outro: { parts: ['drums', 'bass'], sweep: [1, 0.5] }
    }
  },
  {
    id: 'afterhours',
    end: 'fade',
    x: { moves: { throw: 'dub', gap: 1, move: 'percJoin' }, epic: { noRiser: 1, swell: 1, wash: 1 }, echoOut: 1, bassBrk: 1, trans: 'rev', story: 'space', world: 'french' },
    map: 'I1 R2 A1 H1 a1 K1 B2 H1 P1 k1 P1 O2',
    n: 'AFTER HOURS',
    d: 'dub: few parts, long echoes, the bass and the hats carry the floor',
    era: 'house',
    pump: 0.58,
    swing: 0.58,
    fill: ['rimRoll', 'hatRoll'],
    fillRate: 0.2,
    build: ['lighten', 'sweepUp'],
    drop: ['dubDrop', 'dubDrop'],
    down: ['dub', 'thinOut'],
    mid: 'thin',
    brk: 'percBass',
    form: 'dj',
    blk: {
      intro: { parts: ['drums', 'perc'], sweep: [0.5, 0.7] },
      ride: { parts: ['drums', 'perc', 'bass'], sweep: [0.65, 0.8] },
      grvA: { parts: ['drums', 'perc', 'bass'], sweep: [0.8, 0.95] },
      grvB: { parts: ['drums', 'bass', 'keys'], sweep: [0.8, 1] },
      outro: { parts: ['drums', 'perc', 'bass'], sweep: [0.9, 0.4] }
    }
  },
  {
    id: 'firstlight',
    end: 'fade',
    x: { moves: { gap: 1, rev: 1, throw: 'hook', stagger: ['keys', 'bass', 'perc'], move: 'hookRest' }, epic: { filter: 1, rev: 1 }, hand: { rise: 'lead', dip: 'keys' }, strDbl: 1, trans: 'rev', story: 'brighten', world: 'french' },
    map: 'I1 R1 A1 B1 H1 P1 K1 A1 H2 P2 O1',
    n: 'FIRST LIGHT',
    d: 'melodic: the arp leads, a long break with the pad, the sky opens at the end',
    era: 'house',
    pump: 0.6,
    swing: 0.55,
    fill: ['hatRoll', 'pickup'],
    fillRate: 0.15,
    build: ['sweepRiser', 'washBuild'],
    drop: ['softLand', 'filterSlam'],
    down: ['filterDown', 'filterDown'],
    mid: 'none',
    brk: 'beatless',
    form: 'extended',
    blk: {
      intro: { parts: ['perc', 'keys'], sweep: [0.45, 0.75] },
      ride: { parts: ['drums', 'bass', 'keys'], sweep: [0.6, 0.85] },
      grvA: { parts: ['drums', 'perc', 'bass', 'keys'], sweep: [0.8, 1] },
      grvB: { parts: ['drums', 'perc', 'bass', 'keys'] },
      break: { sweep: [0.5, 1] },
      outro: { parts: ['drums', 'keys'], sweep: [1, 0.45] }
    }
  }
];
const ALL_PACKS = [...PACKS, ...DARK_PACKS],
  /* the packs on offer for this groove */
  packsOn = () => (S.dark ? DARK_PACKS : PACKS);
