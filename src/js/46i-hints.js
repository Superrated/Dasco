/* ---------- v1.023 SGT. GROOVE'S HINTS ----------
   Now and then Sgt. Groove points at a button you have not used yet, and the button glows for a moment.
   - one hint per layer visit at most, about one chance in three, never twice the same hint (they run out)
   - only hints whose button is on screen right now, and only for buttons you have never tapped
   - a hint takes the place of a theory bite: one short line, never both
   - MENU › SETTINGS › HINTS AGAIN brings them all back
   KEEP THIS LIST UP TO DATE: a new button on a layer gets a hint here, a renamed one gets its new name, a removed one loses its hint.
   [layer, button label as it starts on screen, the line]. The test sgt_hints_point_at_real_buttons fails when a hint names a button that is gone. */
const SGT_HINTS = {
  drums: [
    ['NEW CARDS', 'NEW CARDS deals four fresh beats.'],
    ['SOLO', 'SOLO plays the drums alone, so you hear every hit.'],
    ['MINE', 'MINE has every beat in the library, and room for your own.'],
    ['TAP A RHYTHM', 'Got a beat in your head? TAP A RHYTHM.'],
    ['↻ RE-ROLL', '↻ RE-ROLL plays a new take of the same beat.'],
    ['SOUND ▾', 'SOUND ▾ swaps the drum kit, the beat stays.'],
    ['✏ WRITE', '✏ WRITE lets you set every hit yourself.'],
    ['UNDO', 'UNDO takes back your last change.']
  ],
  bass: [
    ['✨ FLOURISH', '✨ FLOURISH: a little walk-up at the end of a phrase, on or off.'],
    ['↔ LENGTH', '↔ LENGTH: from short and tight to held.'],
    ['BASS FOLLOWS CHORDS', 'BASS FOLLOWS CHORDS off: one note under every chord. Hypnotic.'],
    ['MINE', 'MINE has every bass line, and you can write your own.'],
    ['SOLO', 'SOLO the bass to hear what it really plays.'],
    ['↻ RE-ROLL', '↻ RE-ROLL plays a new take of the same line.'],
    ['REPEATS', 'REPEATS: the whole line, or one bar over and over.'],
    ['SOUND ▾', 'SOUND ▾ picks the bass: fingers, pick, synth, organ.'],
    ['NOTES', 'NOTES has the BUSY, PUSH and LENGTH knobs.'],
    ['MIX', 'MIX: level, filter and grit for the bass.']
  ],
  keys: [
    ['✨ FLOURISH', '✨ FLOURISH: a piano run or a rolled chord at the end of a phrase.'],
    ['↔ LENGTH', '↔ LENGTH: longer chords, all the way to held.'],
    ['MORE', 'MORE has every chord progression in the library.'],
    ['CHORDS MUTE', 'CHORDS MUTE: silent chords that still guide bass and hook.'],
    ['CHANGES', 'CHANGES: a chord every bar, or slower and deeper.'],
    ['RHYTHM ▾', 'RHYTHM ▾ picks how the chords are played.'],
    ['SLIDE-INS', 'SLIDE-INS: each chord slides in from a half step below.'],
    ['VOICING', 'VOICING spreads the chord notes, or walks the top note.'],
    ['ENDINGS', 'ENDINGS: how each phrase ends.'],
    ['SOUND ▾', 'SOUND ▾ swaps the instrument: piano, Rhodes, organ, strings.']
  ],
  chank: [
    ['✨ FLOURISH', '✨ FLOURISH: a slide or a little lick at the end of a phrase.'],
    ['GUITAR FOLLOWS CHORDS', 'GUITAR FOLLOWS CHORDS off: one chord shape all the way.'],
    ['MINE', 'MINE has every guitar part, and you can write your own.'],
    ['STRUM ▾', 'STRUM ▾: same chords, a different strum.'],
    ['GUITAR SHAPE', 'GUITAR SHAPE: where on the neck the chords sit.'],
    ['AMP', 'AMP: clean, crunchy or through a wah.'],
    ['✏ WRITE', '✏ WRITE: write your own strum, stroke by stroke.']
  ],
  perc: [
    ['SOLO', 'SOLO the percussion to hear the little parts.'],
    ['MINE', 'MINE has every percussion part.'],
    ['↻ RE-ROLL', '↻ RE-ROLL plays a new take of the same part.'],
    ['SOUND ▾', 'SOUND ▾ swaps the instruments: congas, bongos, claves.']
  ],
  lead: [
    ['✨ FLOURISH', '✨ FLOURISH: pickup runs and grace notes on the hook.'],
    ['↔ LENGTH', '↔ LENGTH: one tap for longer hook notes.'],
    ['MINE', 'MINE: every hook in the library, or write your own.'],
    ['♪ NEW NOTES', '♪ NEW NOTES keeps the rhythm, writes a new melody.'],
    ['🎤 HUM IT', '🎤 HUM IT: hum two bars, they become the hook.'],
    ['ARP', 'ARP turns the hook into rolling chord notes.'],
    ['DOUBLED', 'DOUBLED adds a second line an octave apart.'],
    ['PLAYS', 'PLAYS: how often the hook comes round.'],
    ['ANSWER', 'ANSWER: bar 2 asks, bar 4 answers.'],
    ['FOLLOWS', 'FOLLOWS: the hook plays its own line, or the bass riff.'],
    ['SOUND ▾', 'SOUND ▾ picks the hook sound: piano, synth, flute.']
  ],
  hstr: [
    ['✨ FLOURISH', '✨ FLOURISH: a string run or a harp sweep into the next chord.'],
    ['↔ LENGTH', '↔ LENGTH: longer string notes.'],
    ['MINE', 'MINE has every string part.'],
    ['STYLE ▾', 'STYLE ▾: stabs, swells, runs, a counter line.'],
    ['FOLLOWS', 'FOLLOWS: the strings follow the hook or play their own line.'],
    ['SOUND ▾', 'SOUND ▾ picks the section: lush, glassy, soft.']
  ],
  vox: [
    ['VOCAL 1', 'Tap a VOCAL pad to sing into it, or load a file. 🎙 MIC picks the mic.'],
    ['IN THE SONG', 'IN THE SONG picks where your vocals sing.']
  ],
  sample: [
    ['💿 DIG A RECORD', '💿 DIG A RECORD pulls a loop from an old record.'],
    ['CRATE', 'CRATE picks which records you dig in.'],
    ['MY SONG', 'MY SONG: sample your own groove.'],
    ['WAV FILE', 'WAV FILE: load a loop from your phone.'],
    ['SAVED', 'SAVED holds the loops you kept.']
  ],
  feel: [
    ['HEAR WITHOUT', 'HEAR WITHOUT: compare with a stiff, robot band.'],
    ['LAZY', 'LAZY drags the band a little behind the beat.'],
    ['PUSHED', 'PUSHED plays a little ahead. More drive.']
  ],
  pack: [['NEW CARDS', 'NEW CARDS deals other packs.']]
};
const HINT_SEEN = 'dd_hints',
  HINT_USED = 'dd_used';
function hintGet(k) {
  try {
    return JSON.parse(localStorage.getItem(k) || '{}') || {};
  } catch (e) {
    return {};
  }
}
function hintPut(k, o) {
  try {
    localStorage.setItem(k, JSON.stringify(o));
  } catch (e) {
    quiet(e);
  }
}
const hintText = b => (b.textContent || '').trim().replace(/\s+/g, ' ').toUpperCase();
/* the visible button whose label starts with this text (sheets and the top bar don't count) */
function hintBtn(lab) {
  const L = lab.toUpperCase();
  return [...document.querySelectorAll('button')].find(b => {
    if (b.closest('#sheet') || !hintText(b).startsWith(L)) return false;
    const r = b.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  });
}
/* a tapped button counts as used: its hints are never shown */
document.addEventListener(
  'click',
  e => {
    const b = e.target && e.target.closest && e.target.closest('button');
    if (!b) return;
    const t = hintText(b),
      U = hintGet(HINT_USED);
    let ch = false;
    Object.values(SGT_HINTS).forEach(L =>
      L.forEach(([lab]) => {
        if (!U[lab] && t.startsWith(lab.toUpperCase())) U[lab] = ch = 1;
      })
    );
    if (ch) hintPut(HINT_USED, U);
  },
  true
);
/* one hint line for this layer, or '' (and the button glows) */
function sgtHint(p, force) {
  const L = SGT_HINTS[p];
  if (!L || (!force && (S.hintVisit === p || navigator.webdriver))) return '';
  if (!force && Math.random() > 0.34) return '';
  const seen = hintGet(HINT_SEEN),
    used = hintGet(HINT_USED),
    ok = L.filter(([lab, line]) => !seen[p + ':' + lab] && !used[lab] && hintBtn(lab));
  if (!ok.length) return '';
  const [lab, line] = ok[0];
  seen[p + ':' + lab] = 1;
  hintPut(HINT_SEEN, seen);
  S.hintVisit = p;
  setTimeout(() => {
    const b = hintBtn(lab);
    if (!b) return;
    b.classList.remove('hintglow');
    void b.offsetWidth;
    b.classList.add('hintglow');
    setTimeout(() => b.classList.remove('hintglow'), 2600);
  }, 60);
  return line;
}
function hintsAgain() {
  hintPut(HINT_SEEN, {});
  hintPut(HINT_USED, {});
  S.hintVisit = null;
}
