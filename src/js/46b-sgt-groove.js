/* ---------- Sgt. Groove ---------- */
let sgtText = '',
  sgtBtns = null;
function sgtSay(t, btns) {
  sgtText = t;
  sgtBtns = btns || null;
  const b = $('#wsay');
  if (!b) return;
  b.textContent = t;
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
  PUSH: 'Pushed notes land just before the beat and pull the groove forward.',
  WALK: 'Walking notes step between the chord tones.',
  OCTAVE: 'Lower sits under the band, higher cuts through.',
  MOVE: 'How much the line changes over the bars.',
  PLUCK: 'How hard the filter snaps open on each note: the disco pew.',
  LENGTH: 'Short notes bounce, long notes sing.',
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
  EVOLVE: 'The sound slowly changes over the song.',
  RING: 'How long the strings ring after each stroke.',
  WAH: 'The wah opens and closes with the strokes.',
  FILLS: 'Little runs at the end of a phrase.',
  CHORUS: 'Thickens the sound, slightly wobbly.',
  PHASER: 'That swirling 70s whoosh.',
  DOUBLE: 'A second take on the other side. Wider and fatter.',
  PICK: 'Soft fingers or a hard, bright pick.',
  VARY: 'How much the hook changes each time round.',
  WOW: 'How far the filter jumps open on each note.',
  GLIDE: 'Notes slide into the next one.',
  LAYER: 'A second layer under the main sound.',
  RUNS: 'Quick runs into the next phrase.',
  WIDTH: 'Narrow in the middle or wide across the speakers.',
  MOTION: 'Still lines or big gestures.',
  HATS: 'How loud the hi-hats sit.',
  CONGAS: 'How loud the hand drums sit.',
  TAMB: 'How much tambourine shakes along.',
  COWBELL: 'More cowbell. Always a valid answer.',
  SHAPE: 'The order the arp plays the notes.',
  RATE: 'How fast the arp runs.',
  RANGE: 'How many octaves the arp climbs.'
};
const TWEAK_L = {
  drums: [
    'Drum shop is open, recruit. Turn a knob and you hear it right away.',
    'Shape the beat. BUSY adds ghost notes, HATS sets the hi-hats.',
    'Your beat, your rules. RE-ROLL if you want another take.'
  ],
  bass: [
    'Bass shop. BUSY for more notes, SLIDE on the SOUND page for that rubber feel.',
    'The low end is yours. REPEATS makes a short line loop round.',
    'Shape the bassline. Less is often more down here.'
  ],
  keys: [
    'Chords on the bench. CHOP cuts them into stabs, VOICE spreads them out.',
    'Tap a chord name to swap it. CHORDS CHANGE sets how fast they move.',
    "Shape the chords. Keep them out of the bass and the guitar's way."
  ],
  chank: [
    'Guitar time. WAH for the chew, STRUM ▾ for a new rhythm.',
    'Shape the guitar. The CHORDS button decides if it moves or holds.',
    'The guitar is yours. RING short for funk, long for shimmer.'
  ],
  perc: [
    'Percussion. Turn up the congas, the tambourine or the cowbell.',
    'Shape the shakers and drums. BUSY adds more hits.',
    'Percussion is the sparkle. Keep it light under a busy beat.'
  ],
  lead: [
    'The hook is yours. PLAYS sets how often it comes round.',
    'Shape the hook. DOUBLED makes it fatter, ARP turns it into a run.',
    'Hook shop. Keep it short and sweet.'
  ],
  hstr: [
    'Strings on the bench. STYLE ▾ for a different move.',
    'Shape the strings. WIDTH spreads them across the speakers.',
    'Keep the strings light. They should frame the hook, not fight it.'
  ]
};
function tweakLine(p) {
  const L = TWEAK_L[p];
  return L ? rnd(L) : null;
}
function knobLine(p, l, v) {
  const d = KNOB_D[l];
  if (!d) return l + ' ' + v + '.';
  const o = rnd(SGT_OPEN[sgtDJ() ? 'dj' : 'drill']);
  return rnd([l + ': ' + v + '. ' + d, o + ' ' + l + ' set to ' + v + '. ' + d, d + ' Now: ' + v + '.']);
}
/* listens to the whole band: one tip when parts clash or something is missing (null when all is well) */
function bandTip(p) {
  const cur = S.walk.cur || {},
    P = S.players,
    on = q => !!cur[q] && P[q] && !P[q].mute,
    dj = sgtDJ();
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
      'The chords move, the bass holds the root. Hypnotic. Or switch CHORDS to FOLLOWS on the bass screen.',
      'Bass is staying put while the chords change. On purpose? Then keep it.',
      'Chords are moving, the bass is not. Set CHORDS to FOLLOWS on the bass if it rubs.'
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
function askFollow() {
  sgtSay('Chords changed! Should the bass follow the chords, or stay on the root?', [
    [
      'FOLLOW',
      () => {
        S.bassFollow = true;
        sgtSay('The bass follows. Smart.');
        saveSoon();
      }
    ],
    [
      'STAY ON ROOT',
      () => {
        S.bassFollow = false;
        sgtSay('Bass holds the fort. Hypnotic!');
        saveSoon();
      }
    ]
  ]);
}
/* the dog: flat 70s style, sergeant cap and shades, bobbing on the kick */
function drawSgt() {
  const cv = $('#sgt');
  if (!cv) return;
  const g = cv.getContext('2d'),
    W = cv.width,
    k = W / 80,
    bob = (S.kickFlash || 0) * 3 * k;
  g.clearRect(0, 0, W, W);
  g.save();
  g.translate(0, bob);
  const C = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x * k, y * k, r * k, 0, 6.283);
    g.fill();
  };
  g.fillStyle = '#8a5a3b';
  g.beginPath();
  g.ellipse(17 * k, 40 * k, 9 * k, 17 * k, 0.35, 0, 6.283);
  g.fill();
  g.beginPath();
  g.ellipse(63 * k, 40 * k, 9 * k, 17 * k, -0.35, 0, 6.283);
  g.fill();
  C(40, 42, 24, '#c98a55');
  C(40, 56, 13, '#e8c9a0');
  C(40, 50, 5, '#2a1d22');
  g.fillStyle = '#e4572e';
  g.beginPath();
  g.ellipse(40 * k, 64 * k, 4 * k, 5 * k, 0, 0, 6.283);
  g.fill();
  g.fillStyle = '#2a1d22';
  g.fillRect(22 * k, 34 * k, 36 * k, 3 * k);
  C(30, 38, 8, '#2a1d22');
  C(50, 38, 8, '#2a1d22');
  C(30, 38, 6, '#2fa89a');
  C(50, 38, 6, '#e889a8');
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.fillRect(26 * k, 35 * k, 3 * k, 2 * k);
  g.fillRect(46 * k, 35 * k, 3 * k, 2 * k);
  g.fillStyle = '#5b6b3a';
  g.beginPath();
  g.moveTo(16 * k, 26 * k);
  g.quadraticCurveTo(40 * k, 6 * k, 64 * k, 26 * k);
  g.closePath();
  g.fill();
  g.fillRect(14 * k, 24 * k, 52 * k, 5 * k);
  C(40, 19, 4, '#e8c547');
  g.restore();
}
