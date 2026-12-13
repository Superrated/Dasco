/* ---------- SONG PACKS (v1.0 rework) ----------
   The last card pick of the walk. A pack is one coherent song recipe for one style: every transition of the same kind
   sounds the same all song long, and the biggest version is kept for the way into the PEAK.
   - era, pump, swing: the style's sounds and feel (only used where you have not chosen your own). Tempo is yours: a pack pick
     only nudges it a tad (max 4 BPM) toward the pack's range, and never if you set it by hand (bpmSet)
   - fill:  [block-end fill, mid-block fill]      fillRate: how many of the planned fills actually play
   - build: [the normal build-up, the big one into the PEAK]     drop: [normal landing, the big landing]
   - down:  [into the BREAK, into the OUTRO]      mid: the one way the beat breathes inside a repeated block
   - brk:   what the BREAK is made of              blk: what INTRO, RIDE and OUTRO play, and filter positions per block
   - map:   the song's own order of blocks, taken from arrangement breakdowns of real tracks in that style and fitted to the length you chose
            (letter = block, number = how many in a medium song, small letter = left out when the song is short)
   - sig:   an optional signature move (keyUp: the peak jumps up a whole tone the second time round)
   WHERE THE NUMBERS COME FROM: 23 reference songs through the Song Analyzer (14 filter/disco house, 6 modern disco, 3 classic disco)
   plus genre research for the styles the corpus does not cover (machine disco, Italo, cosmic, garage, jack, boogie).
   Corpus findings used here: build-ups are short (2-3 bars, half of them exactly 2); the filter opening is the main build (65-75%),
   risers and swells come second in filter house (48%), snare rolls are a modern-disco thing (62% there, 9-22% in filter house),
   the kick drops out in about a third of builds; a song has about 2 builds and 2-4 drops; a breakdown is 8 bars and loses the bass
   (80-100%), keeping guitar + chords (filter house) or hook + chords (modern disco); drum fills are rare (a snare fill on 17-36%
   of phrase ends, kick and percussion fills under 10%); filter-house intros are drums + the guitar loop, the bass comes in later;
   tempo 120-131 (median 125) for filter house, 118-125 modern disco, 123-128 classic; swing 58-63% house, 53% modern, straight classic. */
/* v0.229 SONG LENGTH: separate from the pack. 8 forms from a radio edit to a 12-minute DJ cut (blocks of 8 bars; minutes depend on the tempo) */
const SONG_FORMS = {
  radio: [0, 8, 2, 4, 3, 4, 5, 6, 6, 4, 7],
  club: [0, 0, 1, 8, 2, 3, 4, 4, 5, 5, 6, 6, 3, 4, 6, 7, 7],
  classic: [0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 6, 6, 3, 3, 6, 6, 7, 7],
  extended: [0, 0, 0, 1, 1, 1, 8, 8, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3, 3, 6, 6, 6, 7, 7, 7],
  dj: [0, 0, 0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3, 3, 4, 6, 6, 2, 1, 1, 0, 0, 0, 0],
  twobreak: [0, 0, 1, 1, 8, 8, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 6, 3, 3, 1, 1, 7, 7, 7],
  hypnotic: [
    0, 0, 0, 1, 1, 1, 1, 8, 8, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 3, 3, 3, 2, 2, 1, 1, 1, 0, 0, 0, 7, 7
  ],
  djcut: [
    0, 0, 0, 0, 1, 1, 1, 1, 8, 8, 8, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 3, 3, 3, 4, 4, 6, 6, 2, 2, 1,
    1, 1, 0, 0, 0, 0
  ],
  long: [0, 0, 0, 1, 1, 1, 8, 8, 2, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 3, 3, 6, 6, 6, 7, 7, 7],
  short: [0, 1, 8, 2, 3, 4, 4, 5, 6, 6, 3, 6, 7]
};
const FORMS = [
  ['radio', 'RADIO EDIT', 'straight to the hook, one break'],
  ['club', 'CLUB EDIT', 'short intro, one break, two peaks'],
  ['classic', 'CLASSIC', 'the full disco story'],
  ['extended', 'EXTENDED', 'longer grooves before every change'],
  ['dj', 'DJ EDIT', 'long beat-only intro and outro to mix in and out'],
  ['twobreak', 'TWO BREAKS', 'the whole story twice, with two breakdowns'],
  ['hypnotic', 'HYPNOTIC', 'long, slow-moving grooves, French-house style'],
  ['djcut', 'DJ CUT', 'the long version: about 12 minutes at club tempo']
];
/* Wim: a song starts as a radio edit unless you chose a length (this session or saved with the groove) */
const formOf = () => (SONG_FORMS[S.form] ? S.form : 'radio');
const formMins = k => {
  const n = (SONG_FORMS[k].length * 8 * 4 * 60) / (S.bpm || 120);
  return Math.floor(n / 60) + ':' + String(Math.round(n % 60)).padStart(2, '0');
};
function formSheet(after) {
  sheet(b => {
    b.append(
      el('h2', '', 'SONG LENGTH'),
      el('p', '', 'How long AUTO plays your song. Times are at ' + S.bpm + ' BPM.')
    );
    const L = el('div', 'liblist');
    FORMS.forEach(([k, n, d]) => {
      const x = el('button', 'libname' + (formOf() === k ? ' sel' : ''));
      x.append(el('b', '', n + ' · ' + formMins(k)), el('small', '', d));
      x.addEventListener('click', () => {
        S.form = k;
        S.songPos = Math.max(0, SONG_FORMS[k].indexOf(S.blk));
        saveSoon();
        try {
          refresh();
        } catch (e) {
          quiet(e);
        }
        if (after) {
          S.selAt = null;
          try {
            buildBlocks();
          } catch (e) {
            quiet(e);
          }
          after();
        } else closeSheet();
        toast(n + ': ' + formMins(k));
      });
      L.append(x);
    });
    /* v1.429 ENDING: the song fades out over its last 16 bars (like most disco records) or keeps its full OUTRO. DJ EDIT and DJ CUT always keep it */
    /* v1.435 three ways: AS THE PACK (its own ending), FADE OUT, FULL OUTRO */
    const endL = () =>
      S.fadeOut == null
        ? 'ENDING: PACK (' + (packFades() ? 'FADE' : 'COLD') + ')'
        : S.fadeOut === false
          ? 'ENDING: FULL OUTRO'
          : 'ENDING: FADE OUT';
    const end = btn(endL(), () => {
      S.fadeOut = S.fadeOut == null ? true : S.fadeOut === true ? false : null;
      end.textContent = endL();
      saveSoon();
      toast(
        S.fadeOut == null
          ? 'The song ends the way this pack does'
          : S.fadeOut === false
            ? 'The song ends with its full outro'
            : 'The song fades out at the end'
      );
    });
    b.append(L, row(end), row(btn(after ? '◂ BACK' : 'CLOSE', after || closeSheet)));
  });
}
/* the pack fades out at the end (unless ENDING says otherwise) */
const packFades = () => (curPack() || {}).end !== 'cold';
/* v1.734 corpus breaks (47 dance tracks, PACKS.md): classic/boogie/euro breaks halve the
   density but keep bass, kick, keys and guitar (100/100/100/88% of break bars); horns and
   density drop. House/cosmic breaks keep the house rule instead: bass and kick drop out. */
const BRK_PARTS = {
  discoBreak: ['drums', 'perc', 'bass'],
  sequencer: ['drums', 'perc', 'bass'], /* munich: the machine kick never stops */
  beatless: ['keys', 'hstr'],
  chordsOnly: ['keys'],
  percBass: ['perc', 'bass'],
  congaBreak: ['perc'],
  drumBreak: ['drums', 'perc', 'bass', 'chank'], /* philly: rhythm section + guitar, strings out */
  bassAlone: ['drums', 'perc', 'bass', 'chank'], /* rink: clap-along groove break */
  filterLoop: ['chank', 'keys'],
  hookBreak: ['drums', 'perc', 'bass', 'keys', 'lead'], /* modern: band under, hook last 2 bars */
  melody: ['drums', 'perc', 'bass', 'keys', 'lead'], /* italo: melody over the rhythm */
  topsOnly: ['drums', 'perc'],
  tomBreak: ['drums', 'perc', 'bass', 'keys'], /* sunset: toms + bass + chords, no kick, hook saved */
  deepBreak: ['perc', 'keys'] /* plateau: hats/perc + chords, patient */
};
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
      intro: { parts: ['drums', 'perc', 'bass', 'chank'], sweep: [0.6, 0.85] },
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
/* v1.430 one list of every pack's setting k, the way the code reads it (PACK_LOCK = packTab('lock') is { philly: 1, rink: 1, ... }) */
function packTab(k) {
  const o = {};
  PACKS.forEach(p => p.x && p.x[k] !== undefined && (o[p.id] = p.x[k]));
  return o;
}
/* packs from before the rework live on as the pack that took over their style, so saved songs keep working */
const PACK_ALIAS = {
  mirror: 'philly',
  gospel: 'garage',
  minimal: 'jack',
  odyssey: 'cosmic',
  balearic: 'cosmic',
  afro: 'cosmic',
  dub: 'cosmic',
  tape: 'paris',
  radio: 'modern'
};
const PACK_BY = Object.fromEntries(PACKS.map(p => [p.id, p]));
const curPack = () => (S.pack && (PACK_BY[S.pack] || PACK_BY[PACK_ALIAS[S.pack]])) || null;
/* the parts a block plays under the current pack (the pack can re-cast INTRO, RIDE, OUTRO and the BREAK) */
function packParts(k) {
  const B = BLOCKS[k],
    pk = curPack();
  if (!pk) return B.parts;
  if (k === 5 && BRK_PARTS[pk.brk]) return BRK_PARTS[pk.brk];
  const o = pk.blk && pk.blk[B.id];
  return (o && o.parts) || B.parts;
}
/* SONG MAPS: every pack tells the song's story in its own order. Sources (arrangement breakdowns of real tracks, per style):
   modern disco: a 4-bar intro, the loop first, the bass only after about 20 bars, a short break a third of the way in, the main break at 60%, the peak after it, a short ending.
   filter house: the loop from bar one, the bass later, a break around 40% and a second one around 65% (your reference songs), the kick and bass dropping out for a few bars in between.
   classic disco: build up to the full band, break down to drums and percussion, then the bass comes back, then the guitar, then everything (the classic disco-mix break).
   Italo: a real verse and hook song, sections of 4 and 8 bars that keep swapping, one instrumental break, the hook again. machine disco: long, few changes, one break.
   deep house: a long percussion intro, a full song, and after the break the parts come back in steps. jack: beat-first, the hook rare, short breaks. */
/* v1.1 the songs waited too long for the full sound (the first PEAK came at 50-75% of the song): every map now has a shorter intro and a first, short PEAK right after the first HOOK,
   at about a third of the song; the BREAK and the long PEAK still come after it */
const MAP_CODE = { I: 0, R: 1, G: 8, A: 2, B: 3, H: 4, K: 5, P: 6, O: 7 },
  _poCache = {};
function packOrder(pk, form) {
  pk = pk === undefined ? curPack() : pk;
  form = form || formOf();
  const base = SONG_FORMS[form];
  if (!pk || !pk.map) return base;
  const key = pk.id + '|' + form;
  if (_poCache[key]) return _poCache[key];
  let segs = pk.map
    .split(' ')
    .map(x => ({ k: MAP_CODE[x[0].toUpperCase()], n: +x.slice(1), min: x[0] === x[0].toUpperCase() ? 1 : 0 }));
  /* TWO BREAKS tells the story twice (unless the pack already has two breaks); the DJ lengths get long ends to mix in and out */
  if (form === 'twobreak' && segs.filter(x => x.k === 5).length < 2) {
    const body = segs.slice(1, -1);
    segs = [segs[0], ...body, ...body.map(x => ({ ...x })), segs[segs.length - 1]];
  }
  if (form === 'dj' || form === 'djcut') {
    segs[0].n *= 2;
    segs[segs.length - 1].n *= 2;
  }
  /* v1.133 EXTENDED: a longer intro too (it had 8 bars at 7 minutes) */
  if (form === 'extended') segs[0].n *= 1.5;
  const N = base.length,
    tot = segs.reduce((a, x) => a + x.n, 0);
  segs.forEach(x => {
    x.want = (x.n * N) / tot;
    x.c = Math.max(x.min, Math.round(x.want));
  });
  let sum = segs.reduce((a, x) => a + x.c, 0),
    guard = 200;
  while (sum > N && guard-- > 0) {
    const c = segs.filter(x => x.c > x.min).sort((a, b) => b.c - b.want - (a.c - a.want))[0];
    if (!c) break;
    c.c--;
    sum--;
  }
  while (sum < N && guard-- > 0) {
    const c = segs.slice().sort((a, b) => b.want - b.c - (a.want - a.c))[0];
    c.c++;
    sum++;
  }
  const out = [];
  segs.forEach(x => {
    for (let i = 0; i < x.c; i++) out.push(x.k);
  });
  /* v1.133 RADIO EDIT: straight to the big moment. The RIDE and GROOVE A blocks before the first PEAK move to just after it (same length) */
  if (form === 'radio') {
    const p = out.indexOf(6);
    if (p > 0) {
      const moved = [];
      for (let i = p - 1; i > 0; i--) if (out[i] === 1 || out[i] === 2) moved.unshift(...out.splice(i, 1));
      const q = out.indexOf(6);
      /* v1.430 the RIDE (drums, percussion and bass alone) straight after the first PEAK sounded like a mistake: it comes back as VERSE B */
      out.splice(q + 1, 0, ...moved.map(k => (k === 1 ? 3 : k)));
    }
  }
  return (_poCache[key] = peakCap(breakRuns(quickStart(out, form), form, pk)));
}
/* v1.731 PEAK CAP (measured 11 packs x 3 seeds, CLASSIC): map fitting inflated PEAK to 8-9 of 21 blocks
   (paris, sunset), so the peak stopped being a peak and sunset peaked at block 3. No pack now peaks
   more than 6 blocks in 21 at any length (cap is a share). Excess peaks breathe as HOOK; a peak that
   comes before any HOOK in the first third becomes VERSE B instead, so the hook is not spent early
   and the first real peak lands later. The last peak (the finish) and a sane first peak are kept. */
function peakCap(out) {
  const o = out.slice(),
    cap = Math.max(2, Math.floor((o.length * 6) / 21));
  let peaks = o.filter(k => k === 6).length,
    guard = 60;
  while (peaks > cap && guard-- > 0) {
    const at = o.map((k, i) => (k === 6 ? i : -1)).filter(i => i >= 0),
      last = at[at.length - 1];
    let best = -1,
      bestScore = -1;
    at.forEach(i => {
      if (i === last) return;
      let score = 0;
      if (o[i - 1] === 6) score += 2; /* inside a peak run: breathe in the middle */
      if (o[i + 1] === 6) score += 2;
      if (i < o.length / 3 && !o.slice(0, i).includes(4)) score += 3; /* peaking before the hook even arrives */
      if (i === at[0] && i >= 4) score -= 4; /* a well-placed first peak stays */
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    });
    if (best < 0) break;
    o[best] = best < o.length / 3 && !o.slice(0, best).includes(4) ? 3 : 4;
    peaks--;
  }
  return o;
}
/* v1.430 NO WALLPAPER: stretching a map to a long song made long runs of one block (4 HOOKs in a row, up to 8 PEAKs = 64 bars).
   A run is now at most 3 blocks (4 in the long DJ and HYPNOTIC lengths, where long is the point); the blocks over that take the run's partner
   (HOOK and VERSE A take turns, VERSE A and VERSE B, a PEAK breathes with a HOOK), placed so the run is cut in halves: H H A H H, not H H H H.
   The song keeps its length. Inside a run that is left, the blocks are shaped as a phrase (runShape) */
/* v1.430 A RUN IS A PHRASE: when the same groove block plays 2 to 4 times in a row, each time round does something else, so something
   changes every 16 bars: the 1st as it is; the 2nd strips back (the hook rests for 4 bars while the strings play, or in a VERSE the
   percussion sits out and the second half switches groove); the 3rd adds (GROOVE B the whole block, strings on); a 4th strips again.
   The build into what comes next stays the pack's own */
function runShape(P, k) {
  if (![2, 3, 4, 6].includes(k)) return;
  const F = songOrder(),
    i = S.songPos || 0;
  if (F[i] !== k) return;
  let a = i,
    z = i;
  while (a > 0 && F[a - 1] === k) a--;
  while (z + 1 < F.length && F[z + 1] === k) z++;
  const n = z - a + 1,
    j = i - a;
  if (n < 2 || j === 0) return;
  const hookBlk = k === 4 || k === 6;
  P.forEach(b => (b.run = j % 2 ? 'strip' : 'add'));
  if (j % 2) {
    if (hookBlk)
      for (let q = 0; q < 4; q++) {
        if (!P[q].hook) continue;
        P[q].hook = false;
        P[q].strings = P[q].strings || 'line';
      }
    else {
      for (let q = 0; q < 4; q++) P[q].parts = P[q].parts.filter(p => p !== 'perc');
      for (let q = 4; q < 8; q++) P[q].groove = P[q].groove === 'A' ? 'B' : 'A';
    }
  } else
    P.forEach(b => {
      b.groove = 'B';
      if (hookBlk || b.parts.includes('keys')) b.strings = b.strings || 'line';
    });
}
const RUN_MATE = { 2: 4, 3: 2, 4: 2, 6: 4 };
function breakRuns(out, form, pk) {
  const cap = form === 'dj' || form === 'djcut' || form === 'hypnotic' ? 4 : 3,
    o = out.slice();
  for (let i = 0; i < o.length; ) {
    let j = i;
    while (j < o.length && o[j] === o[i]) j++;
    const n = j - i,
      mate = RUN_MATE[o[i]];
    if (n > cap && mate != null) {
      /* one partner block for every cap blocks, spread evenly */
      const cuts = Math.floor(n / (cap + 1)) || 1;
      for (let c = 1; c <= cuts; c++) o[i + Math.round((c * n) / (cuts + 1))] = mate;
      continue; /* look at the halves again */
    }
    i = j;
  }
  return o;
}
/* v1.185 A: Wim found most songs built up too slowly (the hook came after 40-56 bars). At most 2 warm-up blocks (INTRO, RIDE, GROOVE IN, VERSE A)
   come before the first HOOK, VERSE B, BREAK or PEAK; each extra one lengthens a later HOOK, VERSE or PEAK run, so the song keeps its length. The DJ, HYPNOTIC and EXTENDED lengths keep their long intros */
function quickStart(out, form) {
  if (form === 'dj' || form === 'djcut' || form === 'hypnotic' || form === 'extended') return out;
  const p = out.findIndex(k => k === 4 || k === 6 || k === 3 || k === 5);
  if (p <= 2) return out;
  const pre = out.slice(0, p),
    keep = [pre[0]],
    warm = pre.slice(1).find(k => k === 1 || k === 8);
  if (pre.lastIndexOf(2) > 0) keep.push(2);
  else if (warm != null) keep.push(warm);
  /* the song keeps its length: each dropped warm-up block makes a later HOOK, VERSE or PEAK run one block longer, spread over the song */
  const rest = out.slice(p);
  let extra = pre.length - keep.length,
    guard = 50;
  const runs = [];
  for (let i = 0; i < rest.length; i++) if ((rest[i] === 4 || rest[i] === 2 || rest[i] === 6) && rest[i + 1] !== rest[i]) runs.push(i);
  let r = 0;
  while (extra > 0 && runs.length && guard-- > 0) {
    const at = runs[r % runs.length];
    rest.splice(at, 0, rest[at]);
    for (let j = 0; j < runs.length; j++) if (runs[j] >= at && j !== r % runs.length) runs[j]++;
    runs[r % runs.length]++;
    r++;
    extra--;
  }
  return keep.concat(rest);
}
/* v1.142 S.revOrder: the short review song plays instead (v1.480: REVIEW › PACKS › WHOLE PACK) */
const songOrder = () => S.revOrder || repOrder(packOrder());

/* v1.1 PACK MOVES: every pack gets its own way of building, changing and moving, so the packs sound more different from each other.
   leave:   what drops out for a build into the HOOK or the PEAK (stage 1): 'bass' (bars 5-8), 'kick' (bars 7-8) or 'both'. Stage 2 is the pack's own build. Live-band packs keep everybody in
   gap:     stage 3, half a beat of silence right before the drop (machine and live-band packs play straight through)
   rev:     a reverse swell sucks into every step up
   throw:   'hook' = the hook's last notes fly off into the echo at a block change; 'dub' = a clap-and-rim echo throw
   stagger: after the BREAK the band comes back one part per bar, in this order (the classic disco-mix return); other packs slam back in
   move:    the one small change inside repeated groove blocks: filterDip (the filter ducks mid-block), hookRest (the hook rests 2 bars every other time),
            hookOct (the hook jumps an octave in the second half), percJoin (percussion only joins halfway), hatDrop (the hats sit out bar 5), chordsOut (no chords for the first 2 bars every other time) */
const PACK_MOVES = packTab('moves');
/* v1.1 SIGNATURE MOVES ("a bit wild"): one or two moves per pack that no other pack has.
   paris:  the filter slams shut on bar 8 of a groove and whooshes open into the next one; the whole mix stutters on the last beat before the HOOK or PEAK
   modern: a held-back drop: the first PEAK lands without the bass for one bar, then the bass slams in on bar 2 with a sub boom; a stutter before it
   philly: a string run up into every other groove block and a string stab to land on
   munich: the bass jumps up an octave for bars 7-8 every other block; in a build the lows are filtered away bar by bar
   italo:  laser volleys mid-block and in the builds; the mix stutters on the way down into the BREAK
   cosmic: every other block spaces out: bars 7-8 drop to the hats in a rising reverb; the BREAK ends on a tape stop
   garage: a sub boom opens every HOOK and PEAK; every other groove ends with one bar of only drums and bass
   jack:   a stutter ends every other groove; in bar 4 of the PEAK the hats make way for a whistle (the kick stays)
   rink:   a bass solo: bar 8 of every other block is only bass and percussion; a crash on every beat of the bar before the HOOK or PEAK
   plateau: the intro has no kick, only the chords and the hats; the strings play whole VERSE B blocks and rest in VERSE A
   sunset: a string stab opens the song and every PEAK; the toms answer in bar 4 and bar 8 of the BREAK; one chime shimmer, once in the whole song (the first VERSE B) */
function packWild(P, k, v) {
  const pk = curPack(),
    Mv = packMv();
  if (!pk || !Mv) return;
  const id = pk.id,
    odd = v % 2 === 1,
    grv = k === 2 || k === 3,
    b7 = P[7],
    solo = (b, parts) => {
      b.parts = parts;
      b.hook = false;
      b.strings = null;
      b.tomFill = false;
      b.fill = null;
    };
  if (id === 'paris') {
    if (grv && odd) {
      P[6].sweep = Math.min(P[6].sweep, 0.6);
      b7.sweep = Math.min(b7.sweep, 0.3);
    }
  } else if (id === 'philly') {
    if ((grv || k === 4) && odd) b7.strRun = true;
    if ((grv || k === 4) && v > 0 && !odd) P[0].stab = true;
  } else if (id === 'munich') {
    if ((grv || k === 6) && odd) {
      P[6].bassOct = 12;
      b7.bassOct = 12;
    }
  } else if (id === 'italo') {
    if ((grv || k === 4) && odd && !P[3].tomFill) P[3].fill = 'laser';
  } else if (id === 'cosmic') {
    if (grv && odd) {
      P[6].hatsOnly = b7.hatsOnly = true;
      P[6].wash = 2;
    }
    if (k === 5) b7.powerDown = true;
  } else if (id === 'garage') {
    if (k === 4 || k === 6) P[0].boom = true;
    if (grv && odd) solo(b7, ['drums', 'bass']);
  } else if (id === 'jack') {
    if (grv && odd) b7.stutter = true;
    if (k === 6) {
      P[3].noHat = true;
      P[3].whistle = true;
    }
  } else if (id === 'rink') {
    if ((grv || k === 4) && odd) solo(b7, ['bass', 'perc']);
  } else if (id === 'plateau') {
    /* the intro is chords and cymbals only; strings play through every VERSE B and stay out of VERSE A */ if (k === 0)
      P.forEach(b => {
        b.hatsOnly = true;
        b.noKick = true; /* v1.731 chords + cymbals only: no kick, and no bass joining halfway (30-blocks) */
        b.kickHP = false;
        b.tomFill = false;
      });
    if (k === 3)
      P.forEach(b => {
        if (!b.hush) b.strings = b.strings || 'line';
      });
    if (k === 2)
      P.forEach(b => {
        b.strings = null;
      });
  } else if (id === 'sunset') {
    if (k === 0 || k === 6) P[0].stab = true;
    if (k === 5) {
      if (P[3]) P[3].tomFill = true;
      if (!b7.hush) b7.tomFill = true;
    }
    if (k === 3 && v === 0 && P[4]) P[4].chime = true;
  }
}
/* the wild part of a staged build (bars 5-8 before the HOOK or PEAK) */
function packWildBuild(at) {
  const pk = curPack();
  if (!pk || !packMv()) return;
  const id = pk.id,
    x7 = at(7);
  if (!x7) return;
  if (id === 'paris' || id === 'modern') {
    if (!x7.hush) x7.stutter = true;
  } else if (id === 'munich') {
    for (let i = 4; i < 8; i++) {
      const x = at(i);
      if (x) x.hp = 0.15 * (i - 3);
    }
  } else if (id === 'italo') {
    if (!x7.tomFill && !x7.roll) x7.fill = 'laser';
  } else if (id === 'rink') {
    x7.crash4 = true;
  }
}
/* v1.1 EPIC BUILDS, the idea of Orbitron 9000's launch (a build that keeps growing, then a clear drop) made from what disco and house records use.
   Only for the big build (into the PEAK, or out of the BREAK into the HOOK), over its last 4 bars:
   roll:   a drum roll that doubles up: quarter notes in bar 6, 8ths in bar 7, 16ths in bar 8 (clap, snare, kick, hat, toms climbing from low to high, or congas)
   filter: the low-pass opens over the 4 bars (filter house)      hp: the lows are filtered away bar by bar (house)
   swell:  a string swell in bars 7 and 8 (played by the pack, also without a strings part)      run: a string run up in bar 8      timp / chime: timpani roll, chime shimmer (classic disco)
   stab4:  a string stab on every beat of bar 8      laser: laser volley at the end      wash: a rising reverb
   kickOut: the kick leaves for bars 7-8      rev: a reverse cymbal into the drop
   The drop is the pack's own landing (crash, clap stack, stab or boom) with the full band; the ride cymbal comes in for the block after.
   noRiser: the disco packs lose the noise riser of their normal build; the house and synth packs keep theirs.
   v1.011: on the reference records only about 1 build in 10 has a drum roll and 1 in 3 drops the kick, so the roll stays in the packs whose style it is
   (modern, philly, rink, sunset) and the kick leaves for 2 bars only in paris and cosmic, 1 bar elsewhere. */
const PACK_EPIC = packTab('epic');
function packEpic(at) {
  const pk = curPack();
  if (!pk || !packMv()) return;
  const E = PACK_EPIC[pk.id];
  if (!E) return;
  const x7 = at(7);
  if (!x7) return;
  S.landEpic = 'ride';
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (!x) continue;
    if (E.noRiser) x.riser = 0;
    if (E.roll && i >= 5) {
      x.eroll = { k: E.roll, st: i - 4 };
      x.roll = 0;
      if (i === 7) {
        x.tomFill = false;
        x.fill = null;
      }
    }
    if (E.filter) x.sweep = Math.min(x.sweep, 0.35 + 0.2 * (i - 4));
    if (E.hp) x.hp = Math.max(x.hp || 0, 0.16 * (i - 3));
    if (E.swell && i >= 6) x.eswell = true;
    if (E.kickOut && i >= (KICK_LONG[pk.id] ? 6 : 7)) x.noKick = true;
  }
  if (E.run) x7.strRun = true;
  if (E.timp) x7.timp = true;
  if (E.chime) x7.chime = true;
  if (E.stab4) x7.stab4 = true;
  if (E.laser && !x7.fill) x7.fill = 'laser';
  if (E.rev) x7.revIn = true;
  if (E.wash) {
    const x6 = at(6);
    if (x6) x6.wash = 2;
  }
}
/* v1.185 BUILD FIGURES, no doubling grid rolls (8ths to 16ths was too kindergarten):
   a light bar gets a few ghost notes off the beat, a strong bar a syncopated break figure a drummer would play, landing hard on the last 16th */
const BFIG_GHOST = [3, 7, 10, 14],
  BFIG_A = [2, 5, 7, 10, 12, 13, 15],
  BFIG_B = [3, 6, 8, 11, 13, 14, 15],
  BFIG_ACC = { 7: 0.85, 10: 0.8, 15: 1, 13: 0.8 };
function buildFig(t, bs, amt, hit, jit) {
  const j = jit ? jit() * 0.4 : 0;
  if (amt < 0.6) {
    if (BFIG_GHOST.includes(bs)) hit(t + j, 0.18 + 0.25 * amt);
    return;
  }
  const F = S.seed && S.seed[3] ? BFIG_A : BFIG_B;
  if (F.includes(bs)) hit(t + j, (0.35 + 0.4 * amt) * (BFIG_ACC[bs] || 0.6));
}
/* the pack's build accent (snare, clap, toms or congas): ghosts in the middle bars, the break figure in the last */
function epicRoll(e, t, bs) {
  const k = e.k,
    amt = e.st >= 3 ? 0.9 : e.st === 2 ? 0.45 : 0;
  if (!amt) return;
  const hit =
    k === 'clap'
      ? (tt, v) => clap(tt, v)
      : k === 'kick'
        ? (tt, v) => kick(tt, v * 0.9)
        : k === 'hat'
          ? (tt, v) => hat(tt, false, v)
          : k === 'conga'
            ? (tt, v) => bongo(tt, bs % 4 < 2, v)
            : k === 'tom'
              ? (tt, v) => tomHit(tt, bs < 8 ? 'tomH' : bs < 13 ? 'tomM' : 'tomL', v)
              : (tt, v) => snare(tt, v);
  buildFig(t, bs, amt, hit);
}
const packMv = () => {
  const pk = curPack();
  return (pk && S.packMoves !== false && PACK_MOVES[pk.id]) || null;
};
/* the build in stages, and the transition extras, on the last bars of a block (at(i) = bar i of the block) */
function packStages(at, big, up, epic) {
  const Mv = packMv();
  if (!Mv) return;
  const x7 = at(7);
  if (!x7) return;
  if (epic) packEpic(at);
  if (big) {
    if (Mv.leave === 'bass' || Mv.leave === 'both')
      for (let i = 4; i < 8; i++) {
        const x = at(i);
        if (x) x.bassOut = true;
      }
    if (Mv.leave === 'kick' || Mv.leave === 'both')
      for (let i = 6; i < 8; i++) {
        const x = at(i);
        if (x) x.noKick = true;
      }
    if (Mv.gap && !x7.hush) x7.gap8 = true;
    packWildBuild(at);
  }
  if (up && Mv.rev) x7.revIn = true;
  if (big) {
    if (Mv.throw === 'hook') x7.throwHook = true;
    else if (Mv.throw === 'dub' && !x7.hush) x7.dub = true;
  }
}
/* after the BREAK: the band returns one part per bar */
function packStagger(prev, P) {
  const Mv = packMv(),
    pk = curPack();
  if (!Mv || !P || !P[0]) return;
  /* modern's held-back drop: the first PEAK lands without the bass, which slams in on bar 2 */
  if (pk.id === 'modern' && P[0].blk === 6 && prev !== 6 && ((S.visits && S.visits[6]) || 1) === 1 && P[1]) {
    /* softened: the kick stays, only the bass waits one bar */ P[0].bassOut = true;
    P[1].boom = true;
  }
  if (!Mv.stagger || prev !== 5 || P[0].blk === 5) return;
  Mv.stagger.forEach((p, j) => {
    for (let i = 0; i <= j && i < 4; i++) {
      const b = P[i];
      if (!b) continue;
      b.parts = b.parts.filter(q => q !== p);
      if (p === 'hstr') b.strings = null;
      if (p === 'bass') b.bassOut = true;
    }
  });
}
/* the small change inside repeated groove blocks (v = how often this block has played before) */
function packMove(P, k, v) {
  const Mv = packMv();
  if (!Mv || !Mv.move || ![2, 3, 4, 6].includes(k)) return;
  const m = Mv.move,
    odd = v % 2 === 1,
    cut = (b, p) => {
      b.parts = b.parts.filter(q => q !== p);
    };
  if (m === 'filterDip') {
    if (P[3]) P[3].sweep = Math.min(P[3].sweep, 0.72);
    if (P[4]) P[4].sweep = Math.min(P[4].sweep, 0.58);
  } else if (m === 'hookRest') {
    if (odd && k !== 6) for (let i = 4; i < 6; i++) P[i].hook = false;
  } else if (m === 'hookOct') {
    if (odd) for (let i = 4; i < 8; i++) if (P[i].hook) P[i].hookOct = true;
  } else if (m === 'percJoin') {
    if (!odd && k !== 6) for (let i = 0; i < 4; i++) cut(P[i], 'perc');
  } else if (m === 'hatDrop') {
    if (!P[4].tomFill) P[4].noHat = true;
  } else if (m === 'chordsOut') {
    if (odd && k !== 6) for (let i = 0; i < 2; i++) cut(P[i], 'keys');
  }
}
/* plan time: the pack re-casts the block (parts, filter), remakes the BREAK with its own way out, lets the beat breathe on repeats and places its fills */
/* v1.1 A1 the pack's effect story: a flanger sweep on the big build into the PEAK, a slow phaser over the BREAK, phased hats in the grooves */
const PACK_A11 = packTab('a11');
/* v1.321 packs where bass and hook lock together in the hook sections (the disco and funky house ones; the hypnotic MUNICH, COSMIC and PLATEAU keep the bass apart) */
const PACK_LOCK = packTab('lock');
/* v1.311 which part each pack shifts half a beat later, and where: the bass on the offbeat in the last PEAK (the house move), the chord stabs
   between the beats in GROOVE B, or the hook pushing against the beat the second time it comes. MUNICH and COSMIC keep everything in place */
const PACK_SHIFT = packTab('shift');
const PACK_PARTY = packTab('party');
const PACK_FX = packTab('fx');
function fxMark(P, kind) {
  if (kind === 'flanger')
    P.forEach((b, i) => {
      b.fx = 'flanger';
      b.fxAmt = 0.15 + (0.85 * i) / (P.length - 1);
    });
  else if (kind === 'phaser')
    P.forEach(b => {
      b.fx = 'phaser';
      b.fxAmt = 0.7;
    });
  else if (kind === 'phaserLite')
    P.forEach(b => {
      b.fx = 'phaser';
      b.fxAmt = 0.35;
    });
  else if (kind === 'hatsph')
    P.forEach(b => {
      b.fx = 'hatsph';
      b.fxAmt = 0.75;
    });
}
/* VERSE B VAMP: in these packs VERSE B plays two chords and a bassline of its own (the hook keeps its shape, the sample loop rests: it was cut to fit the verse chords).
   STRIP-DOWN: in these packs the four bars before the last PEAK are only the kick and the hook */
/* PACK HANDS (v1.006): which filter each pack rides, and where. rise: the HOOK block opens the filter bar by bar; dip: the BREAK closes it, then opens it again;
   wave: VERSE B closes it halfway and back; close: the OUTRO closes it to the end. Twenty documented dance records: knob moves played by hand carry acid, filter house and deep house */
const PACK_HAND = packTab('hand');
/* BASS BREAK (v1.007): in these packs the BREAK strips the song to the bass alone, then the band comes back one part at a time:
   bass, then hats, then guitar, then chords and the kick. The bass never stops (the classic disco breakdown, and the long break of late-90s filter house) */
/* v1.104 FLY-IN packs: a part that comes in plays its first note a 16th early (see barStart). The house packs only: the disco packs keep their band timing */
const PACK_FLY = packTab('fly');
const packFly = () => {
  const pk = curPack();
  return !!(pk && S.packMoves !== false && PACK_FLY[pk.id]);
};
const PACK_BASSBRK = packTab('bassBrk'); /* v1.102 jack: the break keeps its percussion */
const packBassBrk = () => {
  const pk = curPack();
  return !!(pk && S.packMoves !== false && PACK_BASSBRK[pk.id]);
};
function bassBreak(P) {
  const n = P.length,
    steps = [['bass'], ['bass', 'drums'], ['bass', 'drums', 'chank', 'keys'], ['bass', 'drums', 'chank', 'keys']];
  P.forEach((b, i) => {
    const st = Math.min(3, Math.floor((i * 4) / n));
    b.parts = steps[st].slice();
    if (st >= 1 && curPack() && curPack().id === 'jack') b.parts.push('perc');
    b.hatsOnly = st === 1;
    b.kickOnly = false;
    /* v1.734 corpus: the kick rarely leaves a classic break (100% of break bars);
       it waits only for the bass-alone opening, then the band is back */
    b.noKick = st < 2 ? true : b.noKick;
    b.strings = null;
    b.vox = false;
    b.hook = false;
    b.smp = false;
    b.bassBrk = 1;
    b.bassOut = false;
  });
}
function handPlan(P, k, pk) {
  const H = PACK_HAND[pk.id];
  if (!H || S.packMoves === false) return;
  const n = P.length,
    mv = k === 4 ? 'rise' : k === 5 ? 'dip' : k === 3 ? 'wave' : k === 7 ? 'close' : null,
    p = mv && H[mv];
  if (!p) return;
  const curve = mv === 'rise' ? [0.3, 1] : mv === 'close' ? [1, 0.25] : mv === 'dip' ? [1, 0.3, 1] : [1, 0.55, 1],
    at = q => {
      const s = q * (curve.length - 1),
        j = Math.min(curve.length - 2, Math.floor(s));
      return curve[j] * Math.pow(curve[j + 1] / curve[j], s - j);
    };
  P.forEach((b, i) => {
    b.hand = { p, a: +at(i / n).toFixed(3), z: +at((i + 1) / n).toFixed(3) };
  });
}
const PACK_VAMP = {} /* v1.415 Wim: dropped NEW CHORDS from the song packs (was munich, italo, rink, sunset, philly, modern, cosmic, plateau) */,
  PACK_STRIP = packTab('strip');
/* BIG FINISH: in these packs the strings double the hook an octave up through the last PEAK (slow hooks only: a fast arp on strings turns to mush) */
const PACK_STRDBL = packTab('strDbl');
function finalPeak() {
  if (!S.auto) return false;
  const F = songOrder(),
    i = S.songPos || 0;
  if (F[i] !== 6) return false;
  let j = i;
  while (F[j] === 6) j++;
  return j - i <= 2 && !F.slice(j).includes(6);
}
function hookSlow() {
  try {
    const A = patFor('lead', 'A');
    return A.filter(Boolean).length <= 20 && !A.some(e => e && (e.arp != null || e.ac != null));
  } catch (e) {
    return false;
  }
}
const packVamp = () => {
  const pk = curPack();
  return !!(pk && S.packMoves !== false && PACK_VAMP[pk.id]);
};
function lastPeakNext() {
  if (!S.auto) return false;
  const F = songOrder(),
    i = (S.songPos + 1) % F.length;
  let j = i;
  while (F[j] === 6) j++;
  return F[i] === 6 && F[S.songPos] !== 6 && !F.slice(j).includes(6);
}
/* v1.124 PACK KNOBS: four chips on the pack sheet, five steps each, the middle one = the pack as it was. Kept per pack (S.pkKn).
   VIBE: brightness and space. BREAK: how full or empty the break gets, and how much of the break melody plays.
   BUILD: how big the rise into the HOOK and the PEAK is. MOVES: how many fills and small drop-outs. Every step sounds right. */
const PK_KN = [
  ['vibe', 'VIBE', ['SOFT', 'MELLOW', 'AS PACK', 'HOT', 'WILD']],
  ['brk', 'BREAK', ['SHORT', 'LIGHT', 'AS PACK', 'DEEP', 'EMPTY']],
  ['build', 'BUILD', ['NONE', 'SMALL', 'AS PACK', 'BIG', 'HUGE']],
  ['moves', 'MOVES', ['STEADY', 'FEW', 'AS PACK', 'MORE', 'LOTS']]
];
function pkKn(k) {
  const o = S.pkKn && S.pkKn[S.pack];
  return o && o[k] != null ? o[k] : 2;
}
/* v1.125 SONG TRICKS, each pack its own:
   KEY UP: the second PEAK a whole tone up (was PHILLY only). ECHO OUT: the song's last bar plays one beat, then everything rings out in the echo.
   BASS TEASE: the two bars before the drop into the PEAK, only the bass, muffled; it opens on the drop (BUILD knob: off at NONE / SMALL).
   FALSE DROP: in the BREAK a rise, a cut... and the break goes on (MOVES knob: off at STEADY / FEW).
   SOLO: the second GROOVE B hands the hook's place to an improvised lead over the chords. */
const PACK_KEYUP = {}, /* v1.623 Wim: no key change moves */
  PACK_ECHOOUT = packTab('echoOut'),
  PACK_TEASE = packTab('tease'),
  PACK_FALSE = packTab('falseDrop'),
  /* v1.133 into the PEAK: stop = the band drops out for the last bar, rev = a reversed crash swells into the drop */
  PACK_TRANS = packTab('trans'),
  /* [sound, the layer it stands for]: if you muted or skipped that layer, the solo falls back on your hook's own sound */
  PACK_SOLO = packTab('solo');
function packPlan(P, k, v) {
  const pk = curPack();
  if (!pk) return;
  /* v1.431 a move switched off on this tile (TILE PACK MOVES in 33-blockset.js) */
  const on = id => S._tileBare || tileOn(k, id);
  if (k === 3 && packVamp())
    P.forEach(b => {
      b.vb = 1;
      b.smp = false;
    }); /* THE HOOK DEVELOPS over the song (every pack): the first block that carries it plays a sketch (the notes on the 8ths only), the last PEAK blocks add a quiet harmony a third above the long notes */
  if (S.packMoves !== false && S.auto && P.some(b => b.hook) && on('hook')) {
    const F = songOrder(),
      i = S.songPos || 0,
      HB = q => q === 4 || q === 6;
    /* v1.028 THE HOOK GROWS, a ladder of three steps: the first time only the notes on the beat (a sketch), the second time the whole hook
       behind a filter that opens bar by bar, and in the last PEAK the whole hook with a harmony and an echo thrown every 4th bar */
    const n = F.slice(0, i + 1).filter(HB).length;
    if (HB(k) && F.findIndex(HB) === i && (S.visits ? S.visits[k] || 0 : 0) <= 1)
      P.forEach(b => {
        if (b.hook) b.hookDev = 'sketch';
      });
    else if (finalPeak())
      P.forEach(b => {
        if (b.hook) b.hookDev = 'harm';
      });
    else if (HB(k) && n === 2) P.forEach(b => b.hook && (b.hookDev = 'grow'));
  }
  /* v1.429 the arp follows the song (arpFx in 24-generators.js reads arpE) */
  if (S.packMoves !== false && S.auto && on('arp')) {
    const F = songOrder(),
      i = S.songPos || 0,
      toPeak = k !== 6 && F[i + 1] === 6,
      E = { 0: 'thin', 1: 'thin', 8: 'thin', 5: 'hold', 6: 'peak', 7: 'fade' }[k];
    P.forEach(b => {
      const e = b.hookDev === 'sketch' ? 'thin' : b.hookDev === 'grow' ? 'rise' : toPeak && b.i >= 4 ? 'rise' : E;
      if (e) b.arpE = e;
    });
  }
  if (S.packMoves !== false && S.auto && on('run')) runShape(P, k);
  /* v1.430 VERSE LINE: the verses get the strings playing the hook, simplified (verseLine in 50-sequencer.js), where neither the hook nor the strings play */
  if (S.packMoves !== false && S.auto && (k === 2 || k === 3) && on('verse')) P.forEach(b => (b.verseLine = true));
  if (on('hand')) handPlan(P, k, pk);
  if (P.some(b => b.hookDev === 'grow') && !P.some(b => b.hand) && on('hand')) {
    const N = P.length;
    P.forEach((b, j) => {
      const at = q => 0.3 * Math.pow(1 / 0.3, q);
      b.hand = { p: 'lead', a: +at(j / N).toFixed(3), z: +at((j + 1) / N).toFixed(3) };
    });
  }
  if (k === 6 && PACK_STRDBL[pk.id] && S.packMoves !== false && finalPeak() && hookSlow() && on('strdbl'))
    P.forEach(b => {
      if (b.hook) b.strDbl = true;
    });
  {
    const F = PACK_FX[pk.id] || {};
    if (k === 5 && F.brk && on('fx')) fxMark(P, F.brk);
    if ([2, 3, 4, 6].includes(k) && F.groove && on('fx')) fxMark(P, F.groove);
    const Z = PACK_A11[pk.id] || {};
    if (k === 6 && Z.ride && RIDE_PACKS[pk.id]) P.forEach(b => (b.ridePk = true));
    /* v1.321 THE LOCK in the hook sections: the bass borrows two of the hook's hits a bar (50-sequencer.js) */
    if (PACK_LOCK[pk.id] && S.packMoves !== false && P.some(b => b.hook) && on('lock'))
      P.forEach(b => b.hook && (b.bassLock = true));
    /* v1.311 HALF-BEAT SHIFT: one part plays its same notes half a beat (an 8th) later, for one section only: a new feel, nothing new to learn */
    const H = PACK_SHIFT[pk.id];
    if (H && S.packMoves !== false && S.auto && on('shift')) {
      const F = songOrder(),
        nHook = F.slice(0, (S.songPos || 0) + 1).filter(q => q === 4 || q === 6).length;
      if ((H.at === 'peak' && k === 6 && finalPeak()) || (H.at === 'grvB' && k === 3) || (H.at === 'hook2' && (k === 4 || k === 6) && nHook === 2))
        P.forEach(b => (b.halfShift = H.p));
    }
    const Y = on('party') ? PACK_PARTY[pk.id] || {} : {};
    if (k === 5 && Y.brk) P.forEach(b => (b.clapAlong = true));
    if (k === 6 && Y.land) {
      P[0].clapLand = true;
      P[1].clapLand = true;
    }
  }
  const r = rng(k * 61 + v * 17 + pk.id.length),
    B = BLOCKS[k],
    o = pk.blk && pk.blk[B.id];
  if (o) {
    if (o.parts && k !== 5) P.forEach(b => (b.parts = o.parts.slice()));
    if (o.sweep) P.forEach((b, i) => (b.sweep = Math.min(b.sweep, o.sweep[0] + ((o.sweep[1] - o.sweep[0]) * i) / 7)));
    if (o.set) P.forEach(b => Object.assign(b, o.set));
  }
  if (k === 5 && BRK_PARTS[pk.brk]) {
    P.forEach((b, i) => {
      b.parts = BRK_PARTS[pk.brk].slice();
      /* v1.731 break identity: the hook carries the whole break only where that IS the pack
         (italo melody); modern's hook break lets it in for the last two bars into the drop */
      if (b.parts.includes('lead')) b.hook = pk.brk === 'melody' || i >= 6;
      if (pk.brk === 'beatless') b.strings = b.strings || 'swell';
      if (pk.brk === 'topsOnly' || pk.brk === 'tomBreak') b.noKick = true;
      /* the block's stock riser + snare roll make way for the pack's own big build */ b.riser = 0;
      b.roll = 0;
    });
    /* what comes after this break? Another break block: nothing happens yet. The HOOK or the PEAK: the pack's big build.
      Anything smaller (the band coming back one part at a time): no build, just a fill into it. */
    const nx = S.auto && S.playing && typeof peekNext === 'function' ? peekNext() : 6,
      own = blkSet(B.id).build;
    if (nx === 5) {
      P[7].hush = false;
      P.forEach(b => (b.pkBuild = 'none'));
    } else if (nx !== 6 && nx !== 4) {
      P[7].hush = false;
      P[7].tomFill = true;
    } else if ((!own || own === 'auto') && tileInOn()) {
      const id = tileInSw() || pk.build[1] || pk.build[0];
      applyBuild(id, i => P[i]);
      packOpen(i => P[i], pk);
      packStages(i => P[i], true, true, true);
      packTame(i => P[i], pk);
      markBloom(i => P[i]);
      P.forEach(b => (b.pkBuild = id));
    }
    /* v1.435 HOOK TEASE: into the HOOK or the PEAK, the break's last bar is the hook alone behind a closed filter, so the drop lands on
       something you already know */
    if (
      (nx === 6 || nx === 4) &&
      S.packMoves !== false &&
      (S._tileBare || tileOn(k, 'tease')) &&
      S.players.lead &&
      !S.players.lead.mute &&
      S.walk.cur.lead
    ) {
      P[7].teaseHook = true; /* made in blockPlan, last, so nothing after the pack puts the band back */
    }
  }
  if (S.packMoves !== false) {
    if (k === 7 && PACK_ECHOOUT[pk.id] && P[7] && on('echo')) P[7].echoOut = true;
    if (k === 5 && PACK_FALSE[pk.id] && pkKn('moves') >= 2 && P[3] && P[2] && on('falseDrop')) {
      P[2].riser = 1;
      P[3].roll = 0.6;
      P[3].hush = true;
      /* v1.751 ENGINE CONFLICTS 3: this roll is the pack's signature, not a stock roll —
         the roll conversion below (non-roll packs turn stock rolls into tom fills) used
         to zero it in this same function, before coherencePass ever saw it */
      P[3].fdRoll = 1;
      P[4] && (P[4].noKick = true);
    }
    if (k === 3 && v >= 1 && PACK_SOLO[pk.id] && on('solo')) P.forEach(b => (b.soloLead = PACK_SOLO[pk.id]));
  }
  /* v1.124 BREAK knob: SHORT keeps bass and guitar in, DEEP drops the percussion, EMPTY leaves only chords, strings and the melody */
  if (k === 5 && S.packMoves !== false) {
    const bk = pkKn('brk');
    if (bk === 0) P.forEach(b => (b.parts = [...new Set([...b.parts, 'bass', 'chank'])]));
    else if (bk === 3) P.forEach(b => (b.parts = b.parts.filter(q => q !== 'perc')));
    else if (bk === 4)
      P.forEach(b => {
        b.parts = b.parts.filter(q => q === 'keys' || q === 'lead' || q === 'hstr');
        b.strings = b.strings || 'swell';
      });
  }
  /* inside the long groove blocks the beat breathes, the same way every time, and only when a block comes round again
     (v1.124 MOVES: STEADY none, MORE also the first time round, LOTS a second one) */
  const mvK = S.packMoves === false ? 2 : pkKn('moves');
  if (mvK === 4 && [2, 3, 4, 6].includes(k) && pk.mid && pk.mid !== 'none' && on('mid')) {
    const mv = Array.isArray(pk.mid) ? pk.mid[pk.mid.length - 1] : pk.mid;
    if (mv !== 'none' && P[1] && P[1].parts.includes('drums') && !P[1].tomFill) {
      if (mv === 'kickDrop') P[1].noKick = true;
      else P[1][mv] = true;
    }
  }
  if (mvK > 0 && [2, 3, 4, 6].includes(k) && (v > 0 || mvK >= 3) && pk.mid && pk.mid !== 'none' && on('mid')) {
    P.forEach(b => (b.midMv = 1));
    const mv = Array.isArray(pk.mid) ? pk.mid[0] : pk.mid,
      bar = v % 2 ? 3 : 5;
    if (mv !== 'none' && P[bar] && P[bar].parts.includes('drums') && !P[bar].tomFill) {
      if (mv === 'kickDrop') P[bar].noKick = true;
      else P[bar][mv] = true;
    }
  }
  if (on('vhook')) verseHook(P, k, v, pk);
  if (S.packMoves !== false && !ROLL_PACKS[pk.id])
    P.forEach(b => {
      if (!b.roll || b.fdRoll || b.rollBuilt)
        return; /* v1.751 signature rolls (FALSE DROP, builds) are not converted */
      b.roll = 0;
      if (b.i === 7 && !b.hush) b.tomFill = true;
    });
  /* fills: the pack's own fill on block ends, its second fill mid-block.
     v1.762+ CONFLICTS 21 (fill-accounting merge, measured first): this loop used to roll the
     pack's fillRate here, and lvlPlan rolled the level's share later — two uncoordinated
     thinnings of the same fills (measured on v1.761: of 224 planned fills over 297 plans,
     the pack roll alone removed 108 before the level policy ever saw them, and the finals
     matched neither the level claim nor the product of the two). Now this loop only
     converts the fill and honours the tile's fill switch, and stamps the pack factor on
     the bar (b._fillPk = fillRate x MOVES factor); lvlPlan applies it together with the
     level share in ONE roll, so the level policy is the single accounting place. */
  const fSw = !S._tileBare && (tileAt(tileNow(k)).sw || {}).fill;
  P.forEach(b => {
    if (b.tomFill && b.parts.includes('drums')) {
      if (FILLACC_OLD) {
        /* the pre-merge accounting, kept for the TONIGHT A/B: the pack roll here,
           then lvlPlan's own share rolled again on what survives */
        if (r() > (pk.fillRate ?? 1) * [0.2, 0.6, 1, 1.5, 2.2][mvK] || !on('fill')) {
          b.tomFill = false;
          return;
        }
      } else {
        if (!on('fill')) {
          b.tomFill = false;
          return;
        }
        b._fillPk = (pk.fillRate ?? 1) * [0.2, 0.6, 1, 1.5, 2.2][mvK];
      }
      const f = fSw || (b.i === 7 ? pk.fill[0] : pk.fill[1] || pk.fill[0]);
      b.tomFill = f === 'tom';
      if (f === 'snareRoll') {
        b.roll = 0.7;
        if (!FILLACC_OLD) b._fillRoll = 1;
      } else if (f !== 'tom') b.fill = f;
    }
  });
}
/* v1.431 THE WAY IN belongs to the tile it leads into: its tile can switch it off (mv.in = 0) or swap it (sw.in), and the same for its landing */
const tileNext = () => (S.auto && S.mode === 'track' ? tileAt((S.songPos + 1) % songOrder().length) : {});
const tileInOn = () => (tileNext().mv || {}).in !== 0;
const tileInSw = () => (tileNext().sw || {}).in || null;
function tileLand(d) {
  const X = tileNext();
  if ((X.mv || {}).land === 0) return null;
  return (X.sw || {}).land || d;
}
/* the song goes UP: the build lands on the bars before the switch (decided 4 bars ahead), the drop on bar 1 of the new block.
   One build and one landing per pack; the big ones are kept for the way into the PEAK and out of the BREAK */
function packBuild(pk, b, r) {
  const P = S.plan;
  if (!P) return;
  const at = i => (i === S.pbar ? b : P[i]),
    nk = typeof peekNext === 'function' ? peekNext() : null,
    bu = S.packMoves === false ? 2 : pkKn('build'),
    big = bu >= 3 || (bu === 2 && (nk === 6 || (S.blk === 5 && nk === 4)));
  S.landDrop = tileLand((big && pk.drop[1]) || pk.drop[0]);
  const own = S.plan[0] && blkSet(BLOCKS[S.plan[0].blk].id).build;
  if (own && own !== 'auto') {
    return; /* v1.757 CONFLICTS 22: the dead build-name state (written here, read nowhere) is deleted */
  } /* v0.231: the block's own BUILD-UP choice wins */
  if (P[0] && P[0].pkBuild && (P[0].pkBuild !== 'none' || nk === 5)) {
    if (nk === 5) S.landDrop = null;
    return;
  } /* the BREAK already carries its build */
  if (PACK_STRIP[pk.id] && S.packMoves !== false && nk === 6 && S.blk !== 5 && lastPeakNext()) {
    applyBuild('kickHook', at);
    return;
  }
  if (bu === 0 || !tileInOn()) {
    if (!tileInOn()) S.landDrop = tileLand(null);
    return;
  } /* v1.124 BUILD: NONE (v1.431 or the next tile's WAY IN switched off) */
  if (PACK_TEASE[pk.id] && bu >= 2 && nk === 6 && S.blk !== 5) [6, 7].forEach(i => at(i) && (at(i).bassTease = true));
  {
    const tr = PACK_TRANS[pk.id],
      x7 = at(7);
    if (tr && x7 && nk === 6 && bu >= 2 && pkKn('moves') >= 2) {
      if (tr.includes('rev')) x7.revCrash = true;
      if (tr.includes('stop') && !x7.bassTease) x7.bandStop = true;
    }
  }
  const id = tileInSw() || (big && pk.build[1]) || pk.build[0];
  S.landDrop = tileLand(S.landDrop);
  applyBuild(id, at);
  /* v1.216 DRAMA, not volume (Wim): the band holds its breath for the last 8th before a drop into the HOOK or the PEAK; only the reverb tails ring */
  /* v1.441 SYNERGY: every step into the HOOK or the PEAK, not only the big builds: the band lands on the one together */
  if ((nk === 4 || nk === 6) && S.blk !== nk && at(7)) at(7).dropGap = true;
  packOpen(at, pk);
  packStages(at, big || nk === 4 || nk === 6, bu !== 1, big);
  packTame(at, pk);
  markBloom(at);
  /* v1.1: every step up into the HOOK or the PEAK is staged */
  {
    const F = PACK_FX[pk.id] || {},
      bx = S.plan[0] && blkSet(BLOCKS[S.plan[0].blk].id).fx;
    if ((PACK_PARTY[pk.id] || {}).whistle) {
      const x = at(7);
      if (x) x.whistle = true;
    }
    {
      const Z = PACK_A11[pk.id] || {},
        x = at(7);
      if (x && Z.chime && (big || nk === 5)) x.chime = true;
      if (x && Z.timp && big) x.timp = true;
    }
    if (big && F.build === 'flanger' && (!bx || bx === 'auto'))
      for (let i = 4; i < 8; i++) {
        const x = at(i);
        if (x) {
          x.fx = 'flanger';
          x.fxAmt = 0.25 * (i - 3);
        }
      }
  }
}
/* the song goes DOWN: one move into the BREAK, one into the OUTRO */
function packDown(pk, b, r) {
  if (!tileInOn()) return;
  const nk = typeof peekNext === 'function' ? peekNext() : null,
    id = tileInSw() || (nk !== 5 && pk.down[1]) || pk.down[0],
    P = S.plan,
    B = S.pbar === 7 ? b : P[7];
  if (!B) return;
  {
    const Mv = packMv();
    if (Mv && Mv.throw === 'hook' && (nk === 5 || nk === 7)) B.throwHook = true;
    if (Mv && pk.id === 'italo' && nk === 5) B.stutter = true;
  }
  B.tomFill = false;
  B.fill = null;
  B.dub = false;
  /* the pack decides whether the echo throw is there */ if (id === 'gap') B.hush = true;
  else if (id === 'dub') {
    B.hush = true;
    B.dub = true;
  } else if (id === 'powerDown') B.powerDown = true;
  else if (id === 'stutter') B.stutter = true;
  else if (id === 'thinOut') {
    B.thin = true;
    B.noKick = true;
  } else if (id === 'filterDown') {
    for (let i = S.pbar; i < 8; i++) {
      const x = i === S.pbar ? b : P[i];
      if (x) x.sweep = Math.min(x.sweep, 1 - (0.68 * (i - 3)) / 4);
    }
  }
}
/* bar 1 of the new block */
function packLand(id, P) {
  const b = P[0];
  if (!b) return;

  if (id === 'crash') b.crash = true;
  else if (id === 'stab') {
    b.stab = true;
    b.crash = true;
  } else if (id === 'boom') {
    b.boom = true;
    b.crash = true;
  } else if (id === 'clapStack') {
    b.crash = true;
    b.clapStack = true;
  } else if (id === 'voxHit') {
    b.crash = true;
    b.voxHit = true;
  } else if (id === 'octDrop') {
    b.crash = true;
    P[0].bassOct = -12;
    if (P[1]) P[1].bassOct = -12;
  } else if (id === 'filterSlam') {
    b.sweep = 0.15;
    b.crash = true;
  } else if (id === 'seqIn') {
    /* v1.211 MUNICH: no crash; the sequencer bass and the hats come back alone for a bar, the kick joins on bar 2 */
    b.crash = false;
    b.noKick = true;
    b.sweep = Math.min(b.sweep || 1, 0.45);
    /* the kick lands on bar 2 with the crash */
    if (P[1]) P[1].crash = true;
  } else if (id === 'kickBack') {
    /* v1.211 WAREHOUSE JACK: no crash; for one bar only the kick, the bass and the percussion slam back, then the rest */
    b.crash = false;
    if (b.parts) b.parts = b.parts.filter(p => p === 'drums' || p === 'bass' || p === 'perc');
    b.clapStack = true;
  } else if (id === 'softLand') {
    /* v1.211 DEEP PLATEAU: no crash at all, the filter just opens over the first bar */
    b.crash = false;
    b.sweep = Math.min(b.sweep || 1, 0.55);
  } else if (id === 'dubDrop') {
    /* v1.216 COSMIC SLOW (the chime drop was too faint): a crash and a clap thrown into a long dub echo */
    b.crash = true;
    b.dubDrop = true;
  } else if (id === 'kickClap') {
    /* v1.216 WAREHOUSE JACK: a crash, a double kick and a stacked clap */
    b.crash = true;
    b.clapStack = true;
    b.kickDbl = true;
  } else if (id === 'bassUp') {
    /* v1.216 ROLLER BOOGIE: the bass jumps up an octave for the first two bars of the drop, bouncy */
    b.crash = true;
    P[0].bassOct = 12;
    if (P[1]) P[1].bassOct = 12;
  } else if (id === 'chime') {
    /* v1.211 COSMIC SLOW: a crash and a bell chord ringing high in the reverb */
    b.crash = true;
    b.chime = true;
  } else if (id === 'tomFlam') {
    /* v1.211 ROLLER BOOGIE: a crash with a big tom flam on the one */
    b.crash = true;
    b.tomFlam = true;
  } else if (id === 'chordHit') {
    /* v1.211 SUNSET DISCO: a crash and the full chord held for a bar on top of the hook's entry */
    b.crash = true;
    b.chordHit = true;
  }
}
/* the signature key change: up a whole tone from the second peak on, back down for the outro and when you stop */
function keyLift(on) {
  const want = on ? 2 : 0;
  if ((S.keyLift || 0) === want) return;
  S.key = (S.key - (S.keyLift || 0) + want + 12) % 12;
  S.keyLift = want;
  applyScale();
}

/* ---------- the sounds of the moves ---------- */
/* a sine boom that bends down: the deep-house drop */
function subBoom(t) {
  const o = osc('sine', 58, t),
    g = G(0);
  o.frequency.setValueAtTime(58, t);
  o.frequency.exponentialRampToValueAtTime(31, t + 1.1);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.6, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
  o.connect(g).connect(M.cut || M.drums);
  o.start(t);
  o.stop(t + 1.5);
}
/* power-down: the whole mix slides dark and quiet over the last beat, like a tape machine switched off */
function powerDown(t, dur) {
  if (!M.out) return;
  M.sweepLP.frequency.cancelScheduledValues(t);
  M.sweepLP.frequency.setValueAtTime(16000, t);
  M.sweepLP.frequency.exponentialRampToValueAtTime(140, t + dur);
  const g = M.out.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(1, t);
  g.linearRampToValueAtTime(0.12, t + dur);
  g.setValueAtTime(1, t + dur + 0.004);
}
/* stutter: the whole mix chopped in 32nds on the last beat */
function gateChop(t, dur) {
  if (!M.out) return;
  const g = M.out.gain,
    n = 8,
    s = dur / n;
  g.cancelScheduledValues(t);
  for (let i = 0; i < n; i++) {
    g.setValueAtTime(1, t + i * s);
    g.setValueAtTime(0.06, t + i * s + s * 0.5);
  }
  g.setValueAtTime(1, t + dur + 0.002);
}
/* reverb swell: the room send rises over the build and falls back on the drop */
function washBuild(t, dur) {
  if (!M.roomSend) return;
  const g = M.roomSend.gain,
    base = M.roomBase ?? (M.roomBase = g.value);
  g.cancelScheduledValues(t);
  g.setValueAtTime(base, t);
  g.linearRampToValueAtTime(Math.min(0.9, base + 0.5), t + dur);
  g.setTargetAtTime(base, t + dur, 0.35);
}
/* a string run up the scale on the last two beats */
/* v1.433 the run climbs the scale onto a note of the chord that comes next (it used to start on the key's root whatever the chord),
   and a run note on a beat that would rub against the chord under it steps down to its neighbour */
function strRun(t, d, x) {
  const nci = x ? x.nci : S.ciNow,
    top = pcNear((S.key + CH[nci].off) % 12, 76),
    segs = x ? ciSegs({ ...x, bs: 8 }, 8) : [[0, 8, S.ciNow]],
    ciOf = j => (segs.find(([o, n]) => j >= o && j < o + n) || segs[0])[2];
  for (let j = 0; j < 8; j++) {
    /* v1.494 chord-aware steps (like the flourish runs): a plain scale run rubbed the sounding chord on off-beats too */
    const m = scStepC(top, j - 8, ciOf(j));
    hsNote(t + (8 + j) * d, m, d * 0.95, 0);
  }
}
/* the drum fills */
function packFill(f, t, bs, d) {
  const k = bs - 12;
  if (bs < 10) return;
  if (f === 'conga') {
    bongo(t, bs % 2 === 0, 0.5 + 0.05 * (bs - 10));
    return;
  }
  if (k < 0) return;
  if (f === 'pickup') snare(t, 0.45 + 0.14 * k);
  else if (f === 'hatRoll') {
    hat(t, false, 0.5 + 0.1 * k);
    hat(t + d / 2, false, 0.45 + 0.1 * k);
  } else if (f === 'clapRoll') clap(t, 0.4 + 0.11 * k);
  else if (f === 'laser') {
    if (k % 2 === 0) pew(t);
  } else if (f === 'kickRoll') kick(t, 0.5 + 0.1 * k);
  else if (f === 'cowbell') {
    if (k % 2 === 0) cowbell(t, 0.6 + 0.1 * k);
  } else if (f === 'rimRoll') hit('rim', t, 0.3 + 0.1 * k, -0.15, M.drums);
}

/* ---------- the PACK step of the walk: four cards, each a pack ---------- */
function dealPacks() {
  const cur = curPack(),
    pool = PACKS.filter(p => p !== cur),
    out = cur ? [cur] : [];
  /* v1.184 the packs of your groove's sound world come first */
  const wid = typeof worldId === 'function' ? worldId() : null,
    mine = pool.filter(p => wid && PACK_WORLD[p.id] === wid);
  mine.forEach(p => {
    if (out.length < 5) {
      out.push(p);
      pool.splice(pool.indexOf(p), 1);
    }
  });
  while (out.length < 5 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out.map(p => ({ p: 'pack', pk: p.id, title: p.n, sub: p.d, rs: rint() }));
}
/* the pack card preview: the song as bars (taller = more playing), the story as a gold line (higher = brighter, wider or fuller), and one line of text */
function storyAt(st, pr, blk) {
  if (st === 'brighten') return pr;
  if (st === 'openMix') return blk === 7 ? 0.35 : Math.min(1, pr * 2.5);
  if (st === 'strings') return pr;
  if (st === 'creep') return Math.min(1, pr * 1.6);
  if (st === 'space') return pr;
  return 0.7 + 0.3 * pr;
}
function packPrev(c) {
  const p = PACK_BY[c.pk],
    st = PACK_STORY[p.id],
    F = packOrder(p),
    n = F.length,
    W = 100,
    H = 30,
    box = el('span', 'wprev pstory');
  let svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 2) + '" preserveAspectRatio="none" aria-hidden="true">';
  F.forEach((k, i) => {
    const h = Math.max(2, (blockEnergy(k) / 7) * (H - 6));
    svg +=
      '<rect x="' +
      ((i * W) / n + 0.4).toFixed(2) +
      '" y="' +
      (H - h).toFixed(1) +
      '" width="' +
      (W / n - 0.8).toFixed(2) +
      '" height="' +
      h.toFixed(1) +
      '" fill="' +
      (BLK_HUE[BLOCKS[k].id] || '#8d8791') +
      '" fill-opacity="' +
      (k === 5 ? 0.45 : 0.75) +
      '"/>';
  });
  let d = '';
  F.forEach((k, i) => {
    const x = ((i + 0.5) * W) / n,
      y = H - 2 - storyAt(st, n > 1 ? i / (n - 1) : 0, k) * (H - 6);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  });
  svg +=
    '<path d="' +
    d +
    '" fill="none" stroke="#e9b949" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  box.innerHTML = svg;
  /* v1.135 the card shows the song in its section colours and the pack's three most distinctive tricks */
  const tg = el('span', 'packtags pkmini');
  packTags(p.id)
    .filter(t => t !== 'HOOK GROWS' && t !== 'PACK MOVES OFF')
    .slice(0, 3)
    .forEach(t => tg.append(el('span', '', t)));
  if (!tg.childNodes.length) tg.append(el('span', '', STORY_NAME[st]));
  box.append(tg);
  return box;
}
const PACK_ERA = Object.fromEntries(PACKS.map(p => [p.id, p.era]));
/* each pack's home tempo range (Wim: a tad is ok): corpus dance median 116 [108-124], filter house 120-131,
   classic live pace ~116, cosmic slow, warehouse peak-time. A user pack pick nudges at most 4 BPM toward the
   range, never all the way, and never a tempo set by hand (bpmSet). Toward-range + capped cannot ratchet:
   switching A-B-A settles inside the overlap instead of drifting. */
const PACK_TEMPO = {
  paris: [122, 126],
  modern: [112, 118],
  philly: [114, 120],
  munich: [118, 124],
  italo: [116, 122],
  cosmic: [108, 114],
  garage: [122, 126],
  jack: [122, 126],
  rink: [112, 118],
  sunset: [114, 120],
  plateau: [118, 124]
};
function packTempoNudge(id) {
  const r = PACK_TEMPO[id];
  if (!r || S.bpmSet || !S.bpm) return 0;
  const to = S.bpm < r[0] ? Math.min(r[0], S.bpm + 4) : S.bpm > r[1] ? Math.max(r[1], S.bpm - 4) : S.bpm;
  if (to === S.bpm) return 0;
  const from = S.bpm;
  S.bpm = to;
  try {
    setTempoNodes();
  } catch (e) {
    quiet(e);
  }
  return to - from;
}
/* choosing a pack: its pump and swing (unless you set them yourself), its era of default sounds, and on a user
   pick a tempo nudge of a tad. Never the song length: radio edit is the default, your choice stays yours */
function setPack(id, user) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  S.pack = id;
  if (PACK_PUMP[id] != null && !S.pumpSet) S.pump = PACK_PUMP[id];
  if (PACK_BY[id] && !S.swingSet) S.swing = PACK_BY[id].swing; /* v1.731 pack swing wins over the drum card */
  if (user && packTempoNudge(id)) toast(PACK_BY[id].n + ': tempo nudged to ' + S.bpm + ' BPM');
  S.era = PACK_ERA[id] || 'disco';
  for (const k in _poCache) delete _poCache[k];
  if (ctx) ['keys', 'lead', 'hstr', 'chank'].forEach(p => setLPF(p));
  try {
    topLiftSet();
  } catch (e) {
    quiet(e);
  }
}
function pickPack(c) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  ensureAudio();
  if (S.playing) {
    stop();
    S.tasterResume = 1;
  }
  setPack(c.pk, true);
  if (typeof refresh === 'function') refresh();
  S.walk.cur.pack = c;
  const p = PACK_BY[c.pk],
    t = ctx.currentTime + 0.05;
  packTaster(p);
  sgtSay(
    rnd(SGT.pack.ok) +
      ' ' +
      p.n.charAt(0) +
      p.n.slice(1).toLowerCase() +
      ': ' +
      p.d +
      '. ' +
      (PACK_VAMP[p.id] ? 'VERSE B gets two chords of its own.' : 'Hear it all in the TRACK step.')
  );
  refreshWalk();
  saveSoon();
}

/* v0.221 TASTER: every pack sounds different. Two bars at your tempo: its build with its fill, then its drop and one bar of groove */
function packTaster(p) {
  if (!ctx) return;
  const d = 60 / S.bpm / 4,
    t0 = ctx.currentTime + 0.08,
    b1 = t0,
    b2 = t0 + 16 * d,
    bld = p.build[0],
    dr = p.drop[0],
    fl = p.fill[0],
    ci = S.slots[0],
    ci2 = S.slots[1] ?? S.slots[0];
  const thin = bld === 'lighten' || bld === 'stripDown',
    noK = bld === 'kickDrop' || bld === 'stripDown',
    half = bld === 'halfTime';
  for (let s = 0; s < 16; s++) {
    const t = b1 + s * d;
    if (s % 4 === 0 && !noK && !(half && s % 8)) kick(t, 0.9);
    if (s % 4 === 2) hat(t, false, 0.5);
    if (!thin && !half && (s === 4 || s === 12)) clap(t, 0.7);
    if (half && s === 8) snare(t, 0.8);
    if (s >= 10) packFill(fl, t, s, d);
    if (bld === 'crash4' && s >= 8 && s % 4 === 0) crash(t, 0.5);
    if (bld === 'snareBuild' && s >= 8) buildFig(t, s, 0.9, snare);
    if (bld === 'hookTease' && s % 4 === 0)
      try {
        leadNote(t, chordTone(ci, ((s / 4) % 3) + 4, 50), d * 2, false, {});
      } catch (e) {
        quiet(e);
      }
  }
  if (bld === 'riser' || bld === 'stripDown' || bld === 'sweepRiser') riser(b1 + 8 * d, b2);
  if (bld === 'revSnare') revSnare(b2, 0.9);
  if (bld === 'strRun') strRun(b1, d);
  if (bld === 'washBuild') washBuild(b1, 16 * d);
  if (bld === 'stringSwell')
    try {
      chordNotes(ci, 62).forEach(m => hsNote(b1 + 4 * d, m, 12 * d, 0));
    } catch (e) {
      quiet(e);
    }
  if ((bld === 'sweepUp' || bld === 'sweepRiser') && M.sweepLP) {
    M.sweepLP.frequency.cancelScheduledValues(b1);
    M.sweepLP.frequency.setValueAtTime(500, b1);
    M.sweepLP.frequency.exponentialRampToValueAtTime(18000, b2);
  }
  if (dr === 'filterSlam' && M.sweepLP) {
    M.sweepLP.frequency.setValueAtTime(700, b2);
    M.sweepLP.frequency.exponentialRampToValueAtTime(18000, b2 + 8 * d);
  }
  if (!['seqIn', 'kickBack', 'softLand'].includes(dr)) crash(b2, 0.9);
  if (dr === 'boom') subBoom(b2);
  if (dr === 'chime') chimeSweep(b2);
  if (dr === 'dubDrop') dubThrow(b2, ci);
  if (dr === 'kickClap') kick(b2 - d * 0.5, 0.9);
  if (dr === 'tomFlam') {
    tomHit(b2 - 0.018, 'tomH', 0.8);
    tomHit(b2, 'tomL', 1);
  }
  if (dr === 'chordHit')
    try {
      keysNote(b2, chordNotes(ci, 55), 16 * d, { vel: 0.11 });
    } catch (e) {
      quiet(e);
    }
  if (dr === 'stab') stringStab(b2, ci);
  if (dr === 'clapStack' || dr === 'kickBack' || dr === 'kickClap') {
    clap(b2, 1);
    clap(b2 + 0.011, 0.8);
    clap(b2 + 0.024, 0.6);
  }
  if (dr === 'voxHit') {
    const k = S.vox.findIndex(q => q.buf);
    if (k >= 0) playVox(k, b2);
  }
  const root = bassRoot(ci) + (dr === 'octDrop' ? -12 : 0);
  for (let s = 0; s < 16; s++) {
    const t = b2 + s * d;
    if (s % 4 === 0 && !(dr === 'seqIn' && s < 16)) kick(t, 1);
    if (s % 4 === 2) hat(t, true, 0.45);
    else hat(t, false, 0.35);
    if (s === 4 || s === 12) clap(t, 0.8);
    if ([0, 3, 6, 8, 10, 14].includes(s))
      try {
        bassNote(t, root + (s === 6 || s === 14 ? 12 : 0) - (dr === 'octDrop' ? 0 : 0), d * 1.6, { v: 0.9 });
      } catch (e) {
        quiet(e);
      }
    if (s === 2 || s === 10)
      try {
        keysNote(t, chordNotes(s < 8 ? ci : ci2, 55), d * 1.5, {});
      } catch (e) {
        quiet(e);
      }
  }
  if (S.tasterResume) {
    S.tasterResume = 0;
    setTimeout(
      () => {
        if (!S.playing) start();
      },
      (32 * d + 0.3) * 1000
    );
  }
}

const PACK_PUMP = Object.fromEntries(PACKS.map(p => [p.id, p.pump]));

/* v0.231: the build-up moves, shared by the packs and the block settings */
function applyBuild(id, at) {
  /* v1.0 rework: three builds straight from the reference songs: the filter opens with a riser on the last 2 bars; the same with the kick out; a snare roll with a riser */
  if (id === 'sweepRiser') {
    /* v1.757 CONFLICTS 21: builds close the sweep with Math.min, but never on a bar whose sweep the user's tile set (filtTile) */
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.42 + 0.14 * (i - 4));
    at(6).riser = 2;
  } else if (id === 'bigFilter') {
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.3 + 0.17 * (i - 4));
    at(6).riser = 2;
    at(6).noKick = true;
    at(7).noKick = true;
    at(7).tomFill = false;
    at(7).fill = null;
  } else if (id === 'rollRiser') {
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.5 + 0.13 * (i - 4));
    at(6).roll = 0.45;
    at(7).roll = 0.95;
    /* v1.751 ENGINE CONFLICTS 3: a build roll is the pack's signature, not a stock roll —
       paris's big build IS rollRiser, yet paris is not a ROLL_PACK, so packTame and the
       packPlan conversion used to zero the build's own rolls in the same pass */
    at(6).rollBuilt = 1;
    at(7).rollBuilt = 1;
    at(7).tomFill = false;
    at(7).fill = null;
    at(6).riser = 2;
  } else if (id === 'riser') {
    at(6).riser = 2;
  } else if (id === 'revSnare') {
    at(7).revIn = true;
    at(6).riser = at(6).riser || 2;
  } else if (id === 'sweepUp') {
    for (let i = 4; i < 8; i++) if (!at(i).filtTile) at(i).sweep = Math.min(at(i).sweep, 0.42 + 0.14 * (i - 4));
  } else if (id === 'strRun') {
    at(7).strRun = true;
  } else if (id === 'snareBuild') {
    at(6).roll = 0.45;
    at(7).roll = 0.95;
    at(6).rollBuilt = 1; /* v1.751 signature roll, see rollRiser */
    at(7).rollBuilt = 1;
    at(7).tomFill = false;
    at(7).fill = null;
  } else if (id === 'kickDrop') {
    at(6).noKick = true;
    at(7).noKick = true;
  } else if (id === 'washBuild') {
    at(6).wash = 2;
  } else if (id === 'crash4') {
  /* v0.221 */
    at(7).crash4 = true;
    at(6).roll = at(6).roll || 0.35;
  } else if (id === 'lighten') {
    at(4).thin = at(5).thin = true;
    at(6).thin = at(7).thin = true;
    at(7).noKick = true;
  } else if (id === 'stripDown') {
    at(5).thin = true;
    at(6).hatsOnly = at(7).hatsOnly = true;
    at(6).riser = at(6).riser || 2;
  } else if (id === 'kickHook') {
    for (let i = 4; i < 8; i++) {
      const x = at(i);
      if (!x) continue;
      x.parts = ['drums'];
      x.kickOnly = true;
      x.hook = true;
      x.strings = null;
      x.vox = false;
      x.tomFill = false;
      x.fill = null;
      x.smp = false;
    }
    if (at(7)) at(7).roll = 0.7;
  } else if (id === 'halfTime') {
    at(6).halfTime = at(7).halfTime = true;
  } else if (id === 'hookTease') {
    for (let i = 4; i < 8; i++) {
      at(i).hook = true;
      at(i).sweep = Math.min(at(i).sweep, 0.38 + 0.12 * (i - 4));
    }
  } else if (id === 'stringSwell') {
    at(6).strings = at(7).strings = 'swell';
  } else if (id === 'chime') {
  /* v1.1 A2 the loop repeats 1 bar, 1/2, 1/4, 1/8 into the drop (no loop loaded: the filter build with the kick out) */
    at(7).chime = true;
  } else if (id === 'timp') {
    at(7).timp = true;
    at(7).roll = 0;
  } else if (id === 'loopShrink') {
    if (typeof SMP !== 'undefined' && SMP && S.smp && S.smp.on) {
      [16, 8, 4, 2].forEach((n, j) => {
        const x = at(4 + j);
        x.loopRpt = n;
        x.smp = true;
      });
      for (let i = 4; i < 8; i++) at(i).sweep = Math.min(at(i).sweep, 0.6 + 0.1 * (i - 4));
    } else applyBuild('bigFilter', at);
  }
  markBloom(at);
}

/* v1.011 SONG PACKS CLOSER TO THE RECORDS (33 full songs measured against 26 real records):
   - builds open the filter (72% of the builds on the records); a build that doesn't already gets a low-pass that opens over its last 4 bars
   - drum rolls are an accent of the packs whose style they are, not of every build
   - the kick leaves for 2 bars only in paris and cosmic; elsewhere for the last bar of a build at most */
const ROLL_PACKS = packTab('rolls'),
  KICK_LONG = { paris: 1, cosmic: 1 };
function packOpen(at, pk) {
  if (S.packMoves === false) return;
  const x4 = at(4),
    x7 = at(7);
  if (!x4 || !x7 || x4.sweep < 0.8 || x4.kickOnly) return;
  /* the live-band packs open more gently, so the band never sounds muffled */
  const lo = pk.id === 'philly' || pk.id === 'rink' ? 0.62 : 0.48;
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (x && !x.filtTile) x.sweep = Math.min(x.sweep, lo + ((0.84 - lo) * (i - 4)) / 3);
  }
}
function packTame(at, pk) {
  if (S.packMoves === false) return;
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (!x) continue;
    if (!ROLL_PACKS[pk.id] && x.roll && !x.rollBuilt) {
      /* v1.751 only stock rolls are tamed; a build's own roll (rollBuilt) is the signature */
      x.roll = 0;
      if (i === 7 && !x.hush && !x.fill) x.fill = pk.fill[0] === 'tom' ? null : pk.fill[0];
      if (i === 7 && pk.fill[0] === 'tom') x.tomFill = true;
    }
    /* the BREAK keeps its own kick-less bars */
    if (!KICK_LONG[pk.id] && i < 7 && x.noKick && !x.kickOnly && x.blk !== 5) x.noKick = false;
  }
}
/* v1.011 with no vocal loaded the hook carries part of the verses (on records the singer is there): VERSE B plays it in its second half,
   VERSE A from its second time on plays a sketch of it. SUNSET and PLATEAU save the full hook for the drop: their verses only get the sketch */
function verseHook(P, k, v, pk) {
  if (S.packMoves === false || !S.auto || (k !== 2 && k !== 3) || (k === 2 && !v)) return;
  if (S.vox && S.vox.some(q => q.buf)) return;
  const loop = typeof SMP !== 'undefined' && SMP && S.smp && S.smp.on,
    save = pk.id === 'sunset' || pk.id === 'plateau';
  for (let i = 4; i < 8; i++) {
    const b = P[i];
    if (!b || b.hook || (loop && b.smp) || !b.parts.includes('drums')) continue;
    b.hook = true;
    if (save || k === 2) b.hookDev = 'sketch';
  }
}
/* v1.011 BLOOM: while a build opens the filter, the notes open up with it: chords, strings, hook and guitar ring longer and sit deeper in the hall,
   growing bar by bar; on the drop the mix is dry and tight again (the hall's own tail rings out naturally) */
function markBloom(at) {
  const x4 = at(4),
    x7 = at(7);
  if (!x4 || !x7 || x7.sweep < x4.sweep + 0.15) return;
  for (let i = 4; i < 8; i++) {
    const x = at(i);
    if (x && x.sweep < 0.97) x.bloom = Math.max(x.bloom || 0, (i - 3) / 4);
  }
}
const BLOOM = [];
function bloomBar(b, nb, t, dur) {
  const a = (b && b.bloom) || 0,
    z = a && nb && nb.bloom > a ? nb.bloom : a;
  if (S.bloom === false) return;
  if (a) {
    BLOOM.push([t, t + dur, a, z]);
    if (BLOOM.length > 6) BLOOM.shift();
  }
  if (!M.verbSend) return;
  const g = M.verbSend.gain,
    base = ((S.fxNow && S.fxNow.rv) || 0) * 0.8;
  if (!a) {
    if (S.bloomOn) {
      g.cancelScheduledValues(t);
      g.setTargetAtTime(base, t, 0.1);
      S.bloomOn = 0;
    }
    return;
  }
  S.bloomOn = 1;
  g.cancelScheduledValues(t);
  g.setValueAtTime(base + 0.34 * a, t);
  g.linearRampToValueAtTime(base + 0.34 * z, t + dur);
}
function bloomAt(t) {
  for (let i = BLOOM.length - 1; i >= 0; i--) {
    const [s, e, a, z] = BLOOM[i];
    if (t >= s && t < e) return a + ((z - a) * (t - s)) / (e - s);
  }
  return 0;
}
/* how much longer a note rings in a bloom: k = 1 doubles it at the top of the build */
const bloomLen = (t, k) => (BLOOM.length ? 1 + k * bloomAt(t) : 1);
