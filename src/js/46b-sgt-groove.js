/* SGT. GROOVE: his lines (SGT), his bubble (sgtSay) and his tips. */
/* ---------- Sgt. Groove ---------- */
let sgtText = '',
  sgtBtns = null;
function sgtSay(t, btns) {
  sgtText = t;
  sgtBtns = btns || null;
  const b = $('#wsay');
  if (!b) return;
  /* v1.3 the text sits in its own line box, at most 2 lines (tap the bubble for the rest), so the bubble never grows over the cards */
  b.textContent = '';
  const tx = el('span', 'wtxt', t);
  b.append(tx);
  b.title = t;
  if (btns) {
    const r = el('div', 'wbtns');
    btns.forEach(([l, fn]) => {
      const x = el('button', '', l);
      x.addEventListener('click', fn);
      r.append(x);
    });
    b.append(r);
  }
  b.classList.remove('pop');
  void b.offsetWidth;
  b.classList.add('pop');
  /* v1.898 UI pass A7: a line still cut after 3 lines says so (▾ = tap the bubble for the rest) */
  b.classList.toggle('cut', tx.scrollHeight > tx.clientHeight + 1);
}
/* v1.1 SGT. GROOVE'S LINES. Four rules: never stale (always about the screen you are on), react to what you just did
   (name the card, sound or knob and say what it does), listen to the whole band (one useful tip when parts clash or something is missing),
   short and in character: drill sergeant on the first steps, laid-back DJ on the last. At least three lines per situation. */
const sgtDJ = () => S.walk && S.walk.step >= WALK.indexOf('perc');
const SGT_OPEN = {
  drill: ['Copy that.', 'Roger, recruit.', 'Noted, soldier.', 'At ease.'],
  dj: ['Mmm.', 'Nice.', 'Smooth.', 'Oh yes.']
};
const KNOB_D = {
  BUSY: 'More notes, more motion; fewer notes, more room for the others.',
  MUTATE:
    'Happy accidents on purpose: a dropped beat, a moved note, an odd accent — higher up, a passing note off the line that lands back on the chord. Same setting, same accident every loop; back to zero and the card plays as written.',
  PUSH: 'Pushed notes land just before the beat and pull the groove forward.',
  WALK: 'Walking notes step between the chord tones.',
  OCTAVE: 'Lower sits under the band, higher cuts through.',
  MOVE: 'How much the line changes over the bars.',
  PLUCK: 'How hard the filter snaps open on each note: the disco pew.',
  LENGTH: 'Short notes bounce, long notes sing.',
  NOTES: 'Short notes bounce, long notes sing.',
  SLIDE: 'Notes glide into each other.',
  WEIGHT: 'More or less low end under the line.',
  FILTER: 'Darker or brighter. Closed sits back, open jumps out.',
  GRIT: 'A bit of dirt makes it sound like tape and real gear.',
  ECHO: 'Echo fills the gaps between the notes.',
  SPACE: 'Room around the sound. Less is tighter, more is dreamier.',
  LEVEL: 'How loud this part sits in the band.',
  CHOP: 'Cuts the chords into shorter hits.',
  VOICE: 'How the chord notes are spread: close and warm, or wide and open.',
  ATTACK: 'How fast each note starts: soft swell or sharp hit.',
  TONE: 'The colour of the sound.',
  PEAK: 'A ring at the edge of the filter. Turn it up, then move FILTER or the LFO for a filter sweep.',
  RING: 'How long the strings ring after each stroke.',
  WAH: 'How far the wah sweeps open as the guitar plays.',
  SYNC: 'The wah opens and closes with every stroke: wakka-wakka.',
  FILLS: 'Little runs at the end of a phrase.',
  CHORUS: 'Thickens the sound, slightly wobbly.',
  PHASER: 'That swirling 70s whoosh.',
  DOUBLE: 'A second take on the other side. Wider and fatter.',
  PICK: 'Soft fingers or a hard, bright pick.',
  VARY: 'How every second bar answers: the same, a new last note, lifted, or turned around.',
  WOW: 'How far the filter jumps open on each note.',
  GLIDE: 'Notes slide into the next one.',
  LAYER: 'A second layer under the main sound.',
  RUNS: 'Quick runs into the next phrase.',
  WIDTH: 'Narrow in the middle or wide across the speakers.',
  VOICING: 'How open the chord sits: close together, open, or wide with the octave on top.',
  MOTION: 'Long string notes stay still, lean a step and back, or climb and come back.',
  HATS: 'How loud the hi-hats sit.',
  CONGAS: 'How loud the hand drums sit.',
  TAMB: 'How much tambourine shakes along.',
  COWBELL: 'More cowbell. Always a valid answer.',
  SHAPE: 'The order the arp plays the notes.',
  RATE: 'How fast the arp runs.',
  RANGE: 'How many octaves the arp climbs.',
  DECAY: 'How fast a note dies away: a short pluck or a long tail.',
  PUMP: 'The part ducks under every kick, so the beat breathes.',
  DRIVE: 'Pushes the amp until it bites.',
  AMP: 'How hard the amp works: clean, warm or cooking.',
  TREMOLO: 'The sound swells and fades in time with the beat.',
  KICK: 'How loud the kick drum is.',
  SNARE: 'How loud the snare is.',
  CLAP: 'How loud the clap is.',
  GHOSTS: 'Soft snare taps between the big ones. They make it roll.',
  'OPEN HATS': 'The long tss between the kicks.',
  PUNCH: 'How hard the drums hit you in the chest.',
  ROOM: 'The room the drum kit stands in.',
  PLATE: 'A long tail behind the drums. Less is tighter.',
  PITCH: 'Tunes the drums higher or lower.',
  REGISTER: 'How far apart the chord notes sit: close and warm, or wide and open.',
  GRAIN: 'A rough, dusty edge on the sound.',
  SPARKLE: 'Bright little highlights on top.',
  'ARP ON TOP': 'A fast little run in the holes of your hook.',
  ORDER: 'The order the little run plays its notes.',
  RHYTHM: 'The rhythm of the little run.',
  PHRASE: 'How long the run goes on before it breathes.',
  GATE: 'Short, clipped notes or long ones.',
  TONES: 'Which notes the run may use.'
};
const TWEAK_L = {
  drums: [
    'Drum shop is open, recruit. Turn a knob and you hear it right away.',
    'Shape the beat. BUSY adds ghost notes, HATS sets the hi-hats.',
    'Your beat, your rules. 🎲 ANOTHER if you want another take.'
  ],
  bass: [
    'Bass shop. BUSY for more notes, SLIDE on MAIN for that rubber feel.',
    'The low end is yours. REPEATS makes a short line loop round.',
    'Shape the bassline. Less is often more down here.'
  ],
  keys: [
    'Chords on the bench. CHOP cuts them into stabs, VOICE spreads them out.',
    'Tap a chord name to swap it. The CHORDS chip sets how often they change.',
    "Shape the chords. Keep them out of the bass and the guitar's way."
  ],
  chank: [
    'Guitar time. BUSY for more strokes, STRUM ▾ for a new rhythm.',
    'Shape the guitar. The CHORDS button decides if it moves or holds.',
    'The guitar is yours. RING under SOUND: short for funk, long for shimmer.'
  ],
  perc: [
    'Percussion. Turn up the congas, the tambourine or the cowbell.',
    'Shape the shakers and drums. BUSY adds more hits.',
    'Percussion is the sparkle. Keep it light under a busy beat.'
  ],
  lead: [
    'The hook is yours. PLAYS sets how often it comes round.',
    'Shape the hook. THICK makes it fatter, ARP turns it into a run.',
    'Hook shop. Keep it short and sweet.'
  ],
  hstr: [
    'Strings on the bench. STYLE ▾ for a different move.',
    'Shape the answer. VOICING opens the chord up, from close to wide with the octave.',
    'Keep the answer light. It should frame the hook, not fight it.'
  ]
};
function tweakLine(p) {
  const L = TWEAK_L[p];
  return L ? rnd(L) : null;
}
/* a tweak tab says what is on it; the step's greeting stood there all the while (Wim, 2026-12-30) */
const TAB_L = {
  notes: ['MAIN is the sound itself. Tap a knob and I tell you what it does.', 'MAIN: how it sounds. FILTER is the big one, start there.'],
  sound: ['PATTERN is what gets played: how much, how pushed, how it ends.', 'PATTERN: the notes. MUTATE is the one for happy accidents.'],
  mix: ['MIX is the effects: the part itself stays the same.', 'MIX: dress it up. 〜 LFO makes it move by itself.'],
  top: ['ARP TOP puts a fast little run in the holes of your hook.']
};
function tabLine(p, k) {
  if (k === 'mix' && (p === 'drums' || p === 'perc')) return TAB_L.mix[0];
  if (k === 'notes' && p === 'drums') return 'MAIN: how loud each drum is, and how busy the beat.';
  if (k === 'notes' && p === 'perc') return 'MAIN: how busy it is, and how loud each little drum.';
  return rnd(TAB_L[k] || TAB_L.notes);
}
function knobLine(p, l, v) {
  const d = KNOB_D[l];
  const n = kName(p, l); /* the name on the knob (THICK, not LAYER) */
  if (!d) return n + ' ' + v + '.';
  const o = rnd(SGT_OPEN[sgtDJ() ? 'dj' : 'drill']);
  return rnd([n + ': ' + v + '. ' + d, o + ' ' + n + ' set to ' + v + '. ' + d, d + ' Now: ' + v + '.']);
}
/* listens to the whole band: one tip when parts clash or something is missing (null when all is well) */
function bandTip(p) {
  const cur = S.walk.cur || {},
    P = S.players,
    on = q => !!cur[q] && P[q] && !P[q].mute,
    /* the drill-sergeant variants are only spoken when the Sergeant's own face is on screen (his steps, or a step
       with no owner); beside another member's face the neutral variants speak, so the words follow the face */
    spk = typeof WALK !== 'undefined' && S.walk ? WALK[S.walk.step] : p,
    dj = sgtDJ() || !!(typeof BAND_FACE !== 'undefined' && BAND_FACE[spk] && spk !== 'bass');
  if ((p === 'bass' || p === 'chank') && on('bass') && on('chank') && P.bass.dens > 0.62 && P.chank.dens > 0.62)
    return rnd(
      dj
        ? [
            'Bass and guitar are both talking at once. Turn BUSY down on one of them.',
            'Two busy parts in the low mids. Let one of them breathe: BUSY down.',
            'Bass and guitar are crowding each other. Calm one down and the groove opens up.'
          ]
        : [
            'Bass and guitar are both talking at once, recruit. Turn BUSY down on one of them.',
            'Two busy parts, one dance floor. BUSY down on bass or guitar, soldier.',
            'Too much chatter down there. One of them needs to calm down. BUSY, recruit.'
          ]
    );
  if ((p === 'lead' || p === 'hstr') && on('lead') && on('hstr'))
    return rnd([
      'Strings are playing too. Let the hook lead, they can answer.',
      'Hook and strings both want the spotlight. Pick a sparse string style and let the hook sing.',
      'Two melodies at once. Keep one of them quiet, or the song will tell you itself.'
    ]);
  if ((p === 'keys' || p === 'bass') && on('keys') && on('bass') && S.bassFollow === false)
    return rnd([
      'The chords move, the bass stays on the root. Hypnotic. Or tap BASS STAYS on the BASS cards, then it rides.',
      'Bass is staying put while the chords change. On purpose? Then keep it.',
      'Chords are moving, the bass is not. If it rubs, tap BASS STAYS on the BASS cards.'
    ]);
  if (['vox', 'sample', 'feel', 'pack'].includes(p) && !cur.lead && !S.tipHook) {
    S.tipHook = 1;
    return rnd([
      'No hook yet. A groove without a hook is a dance without a name. HOOK is one tap back.',
      'Still no hook. Fine for a deep groove, but the song will feel empty at the peak.',
      'The hook step is empty. Go back to HOOK when you want something to hum.'
    ]);
  }
  if ((p === 'feel' || p === 'pack') && S.vox && S.vox.some(v => v.buf) && !S.tipVox) {
    S.tipVox = 1;
    return rnd([
      'Your vocal is loaded. In SONG, WHEN decides where it sings.',
      'The vocal is in. Check WHEN on the vocal pad so it sings at the right moments.',
      'Vocal ready. Place it in the song with WHEN, or let AUTO do it.'
    ]);
  }
  return null;
}
