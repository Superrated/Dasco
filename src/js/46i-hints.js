/* ---------- v1.023 SGT. GROOVE'S HINTS ----------
   Now and then Sgt. Groove points at a button you have not used yet, and the button glows for a moment.
   - one hint per layer visit at most, about one chance in three, never twice the same hint (they run out)
   - only hints whose button is on screen right now, and only for buttons you have never tapped
   - a hint takes the place of a theory bite: one short line, never both
   - MENU › SETTINGS › HINTS AGAIN brings them all back
   KEEP THIS LIST UP TO DATE: a new button on a layer gets a hint here, a renamed one gets its new name, a removed one loses its hint.
   [layer, button label as it starts on screen, the line]. The test sgt_hints_point_at_real_buttons fails when a hint names a button that is gone. */
const SGT_HINTS = {
  style: [
    ['‹', '‹ › moves the key down and up.'],
    ['DORIAN', 'MINOR, DORIAN, MAJOR: the mood of the key. The tempo-and-key button at the top opens tempo, key and scale together, anywhere.']
  ],
  drums: [
    ['NEW CARDS', 'NEW CARDS deals four fresh beats.'],
    ['DRUMMER', 'DRUMMER: four drummers, four styles. The whole band follows their feel.'],
    ['SOLO', 'SOLO plays the drums alone, so you hear every hit.'],
    ['MINE', 'MINE has every beat in the library, and room for your own.'],
    ['TAP A RHYTHM', 'Got a beat in your head? TAP A RHYTHM.'],
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['SOUND ▾', 'SOUND ▾ swaps the drum kit, the beat stays. SHAPE THE KIT in there: every drum its own tone, snap and decay.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps this kit, with its KIT SOUND dials, under MINE in SOUND ▾ — yours to call back.'],
    ['✏ WRITE', '✏ WRITE lets you set every hit yourself.'],
    ['UNDO', 'UNDO takes back your last change — it is on the cards page too, not just the knobs.'],
    ['› TWEAK', '› TWEAK on the card you picked opens its knobs.'],
    ['DRUMS', 'Hold a face in the strip up top to mute that part. Hold it again to bring the part back.']
  ],
  bass: [
    ['🎤 HUM IT', '🎤 HUM IT: hum four bars, they become the bassline.'],
    ['OVER CHORDS', 'OVER CHORDS: the bass rides the chords, or STAYS on the root. Hypnotic.'],
    ['✨ FLOURISH', '✨ FLOURISH: a little walk-up at the end of a phrase, on or off.'],
    ['↔ LENGTH', '↔ LENGTH: from short and tight to held.'],
    ['MINE', 'MINE has every bass line, and you can write your own.'],
    ['SOLO', 'SOLO the bass to hear what it really plays.'],
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['SOUND ▾', 'SOUND ▾ picks the bass: fingers, pick, synth, organ.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps this bass sound — the patch and your dials — under MINE in SOUND ▾.'],
    ['MAIN', 'MAIN has the BUSY, PUSH and note-length knobs — and MUTATE, the happy-accidents dial.'],
    ['MIX', 'MIX: level, filter and grit for the bass.'],
    ['〜 LFO', '〜 LFO swings the bass filter up and down in time. The gold line on the roll shows it.']
  ],
  keys: [
    ['BASS ⇅ RIDES THE CHORDS', 'BASS ⇅ RIDES THE CHORDS: the bass rides every chord. BASS STAYS ON ROOT keeps it on one note under every chord. Hypnotic.'],
    ['↔ LENGTH', '↔ LENGTH: longer chords, all the way to held.'],
    ['CHORDS MUTE', 'CHORDS MUTE: silent chords that still guide bass and hook.'],
    ['RATE', 'RATE: a chord every bar, or slower and deeper.'],
    ['COLOUR', 'COLOUR: 9ths, triads, 6/9 for the whole band at once.'],
    ['RHYTHM ▾', 'RHYTHM ▾ picks how the chords are played.'],
    ['PATTERN', 'PATTERN: attack, slide-ins, voicing and how each phrase ends.'],
    ['ROCKS', 'ROCKS: the hand rocks over the bass note, sus, the four, home. Piano house on the last chord, or every chord.'],
    ['MAIN', 'MAIN has the BUSY, PUSH and CHOP knobs — and MUTATE, the happy-accidents dial.'],
    ['SOUND ▾', 'SOUND ▾ swaps the instrument: piano, Rhodes, organ, strings.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps this instrument, with your dials, under MINE in SOUND ▾.'],
    ['〜 LFO', '〜 LFO swings the chords filter up and down in time. The gold line on the roll shows it.']
  ],
  chank: [
    ['✨ FLOURISH', '✨ FLOURISH: a slide or a little lick at the end of a phrase.'],
    ['GUITAR ⇅ RIDES THE CHORDS', 'GUITAR ⇅ RIDES THE CHORDS: the guitar rides every chord. It can also STAY on one chord, or DOUBLE the bass.'],
    ['MINE', 'MINE has every guitar part, and you can write your own.'],
    ['STRUM ▾', 'STRUM ▾: same chords, a different strum.'],
    ['GUITAR SHAPE', 'GUITAR SHAPE: where on the neck the chords sit.'],
    ['PATTERN', 'PATTERN holds the AMP knob: clean, crunchy or through a wah — with CHORUS, PICK and DRIVE beside it.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps this guitar sound — the amp and your dials — under MINE in SOUND ▾.'],
    ['MAIN', 'MAIN has the BUSY, FILLS and RING knobs — and MUTATE, the happy-accidents dial.'],
    ['✏ WRITE', '✏ WRITE: write your own strum, stroke by stroke.'],
    ['〜 LFO', '〜 LFO swings the guitar filter up and down in time. The gold line on the roll shows it.']
  ],
  perc: [
    ['SOLO', 'SOLO the percussion to hear the little parts.'],
    ['MINE', 'MINE has every percussion part.'],
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['SOUND ▾', 'SOUND ▾ swaps the instruments: congas, bongos, claves.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps these instruments, with your dials, under MINE in SOUND ▾.']
  ],
  lead: [
    ['LOOP', 'LOOP: 4 bars to build fast, 8 bars for the phrase to breathe.'],

    ['✨ FLOURISH', '✨ FLOURISH: pickup runs and grace notes on the hook.'],
    ['↔ LENGTH', '↔ LENGTH: one tap for longer hook notes.'],
    ['MINE', 'MINE: every hook in the library, or write your own.'],
    ['♪ NEW NOTES', '♪ NEW NOTES: a whole fresh line, written for your chords. Tap again for another.'],
    ['🎤 HUM IT', '🎤 HUM IT: hum four bars, they become the hook.'],
    ['PATTERN', 'PATTERN: octave, arp and doubling. MAIN has answer, repeats and how often it plays.'],
    ['MAIN', 'MAIN has the BUSY, PUSH and VARY knobs — and MUTATE, the happy-accidents dial.'],
    ['OVER CHORDS', 'OVER CHORDS: STAYS keeps the tune, the chords move under it. RIDES moves every note with the chord.'],
    ['SOUND ▾', 'SOUND ▾ picks the hook sound: piano, synth, flute.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps this hook sound, with your dials, under MINE in SOUND ▾.'],
    ['〜 LFO', '〜 LFO swings the hook filter up and down in time. The gold line on the roll shows it.']
  ],
  hstr: [
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['✨ FLOURISH', '✨ FLOURISH: a string run or a harp sweep into the next chord.'],
    ['↔ LENGTH', '↔ LENGTH: longer string notes.'],
    ['MINE', 'MINE has every string part.'],
    ['STYLE ▾', 'STYLE ▾: stabs, swells, runs, a counter line.'],
    ['DOUBLES HOOK', 'DOUBLES HOOK: the strings double the hook, or play their own line.'],
    ['MAIN', 'MAIN has the RUNS, VOICING and MOTION knobs — and MUTATE, the happy-accidents dial.'],
    ['OVER CHORDS', 'OVER CHORDS: how the string line travels over the chords.'],
    ['SOUND ▾', 'SOUND ▾ picks the section: lush, glassy, soft.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND keeps this section sound, with your dials, under MINE in SOUND ▾.'],
    ['〜 LFO', '〜 LFO swings the answer filter up and down in time. The gold line on the roll shows it.']
  ],
  vox: [
    ['🎙 THE BOOTH', '🎙 THE BOOTH: Lola\u2019s takes session. Headphones on, the groove loops, you sing take after take — she times every one and keeps the best. The keeper becomes the reference.'],
    ['📂 FILE', '📂 FILE: a vocal from your phone or your library instead of singing.'],
    ['💿 DIG A VOCAL', '💿 DIG A VOCAL: a free a cappella from the crate, cut to a phrase that plays in your groove.'],
    ['✍ WORDS', '✍ WORDS: a lyric line that fits your hook and your world. Tap again for another.'],
    ['📦 VOCAL PACKAGE', '📦 VOCAL PACKAGE: one zip that sends the hook out to be sung — backing, the melody guide, the MIDI, the words and your takes. What comes back loads onto a pad.'],
    ['NO VOCALS', 'NO VOCALS · SKIP: vocals are an extra. The groove is complete without them.']
  ],
  mix: [
    ['↺ RESET LEVELS', '↺ RESET LEVELS puts every level back to 0 dB and every sound back to how it came.'],
    ['SAVE', 'SAVE keeps this groove in MY GROOVES. Once it has your name, one tap saves — and the toast offers UNDO.']
  ],
  sample: [
    ['💿 DIG', '💿 DIG pulls a loop from an old record. ✂ ALIGN lines it up, CUES keeps your spots.'],
    ['DISCO & BOOGIE', 'The crate button picks which records you dig in.'],
    ['RESAMPLE', 'RESAMPLE: sample your own groove, then flip it.'],
    ['FILE', 'FILE: a loop from your phone, or a whole song: I find its tempo and offer 3 cuts, ✂ ALIGN fine-tunes.'],
    ['MY LOOPS', 'MY LOOPS holds the loops you kept.']
  ],
};
/* ---------- BAND B: the band's own hint voices ----------
   The header face already shows the step's owner; now the hint text matches
   the face. Same buttons, same labels as SGT_HINTS (the sgt_hints test walks
   both tables), but each line is written in its owner's voice from the band
   bible (docs/band-batch-b.md §1): Otto counts, Rhodes corrects, Mambo is
   unbothered, Foxy is sly, Lola coaches, Odette speaks in images. Bass and
   the general steps stay Sergeant's — he is the guide. sgtHint() reads the
   owner's table first and falls back to SGT_HINTS. */
const BAND_HINTS = {
  drums: [
    ['NEW CARDS', 'NEW CARDS. Four fresh beats. Count them in.'],
    ['DRUMMER', 'DRUMMER. Four drummers, four feels. I count, they play.'],
    ['SOLO', 'SOLO. Drums alone. Every hit, counted.'],
    ['MINE', 'MINE. Every beat we have. And yours.'],
    ['TAP A RHYTHM', 'TAP A RHYTHM. Tap it. I will count it straight.'],
    ['🎲 ANOTHER', '🎲 ANOTHER. Another beat like this one. One, two...'],
    ['SOUND ▾', 'SOUND ▾. New kit. Same count.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND. Your kit and its dials, counted and kept. MINE, in SOUND ▾.'],
    ['✏ WRITE', '✏ WRITE. Set every hit yourself. Sixteen steps. Go.'],
    ['UNDO', 'UNDO. Last change, gone. Back one.']
  ],
  keys: [
    ['BASS ⇅ RIDES THE CHORDS', 'BASS ⇅ RIDES THE CHORDS: every chord, ridden. BASS STAYS ON ROOT holds one root under every chord. A pedal point, correctly used.'],
    ['↔ LENGTH', '↔ LENGTH: longer chords, up to a full hold. Mind the voicing.'],
    ['CHORDS MUTE', 'CHORDS MUTE: silent chords. The harmony still guides bass and hook — inaudibly, but correctly.'],
    ['RATE', 'RATE: a chord per bar, or slower. Harmony needs time to speak.'],
    ['COLOUR', 'COLOUR: ninths, triads, six-nines, for the whole band at once. A ninth, if you please.'],
    ['RHYTHM ▾', 'RHYTHM ▾: how the chords are played. The notes are mine; the rhythm is yours.'],
    ['PATTERN', 'PATTERN: slide-ins, voicing, endings. The details harmony deserves.'],
    ['ROCKS', 'ROCKS: sus, the four over the bass, home. A gospel cadence, darling, on one chord or all of them.'],
    ['MAIN', 'MAIN: BUSY, PUSH, CHOP — and MUTATE. Accidents, but placed correctly.'],
    ['SOUND ▾', 'SOUND ▾: piano, Rhodes — no relation — organ, strings.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND. The instrument and your settings, filed under MINE. Precisely.']
  ],
  chank: [
    ['✨ FLOURISH', '✨ FLOURISH: a slide, a little lick at the phrase end. My signature.'],
    ['GUITAR ⇅ RIDES THE CHORDS', 'GUITAR ⇅ RIDES THE CHORDS: every chord, ridden. Or STAYS on one shape, all the way. Bold. I approve.'],
    ['MINE', 'MINE. Every guitar part we have. Write your own, darling.'],
    ['STRUM ▾', 'STRUM ▾: same chords, a different strum. It is all in the wrist.'],
    ['GUITAR SHAPE', 'GUITAR SHAPE: where on the neck I play. Higher sings, lower growls.'],
    ['PATTERN', 'PATTERN holds the AMP knob: clean, crunchy, or through the wah. The wah is my favourite, obviously.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND. This rig, amp and all, kept under MINE. Sneaky.'],
    ['MAIN', 'MAIN: BUSY, FILLS, RING — and MUTATE. Happy accidents, on purpose, darling.'],
    ['✏ WRITE', '✏ WRITE: your own strum, stroke by stroke. Show me.']
  ],
  perc: [
    ['SOLO', 'SOLO the percussion. Hear the little parts. No rush.'],
    ['MINE', 'MINE has every percussion part. They are all fine, man.'],
    ['🎲 ANOTHER', '🎲 ANOTHER. Something like this, but new. It will be fine.'],
    ['SOUND ▾', 'SOUND ▾: congas, bongos, claves. Swap them. Still fine.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND. Your instruments and dials, kept. No rush.']
  ],
  lead: [
    ['LOOP', 'LOOP: 4 bars to build fast, 8 for the phrase to breathe. Singers need air, honey.'],

    ['✨ FLOURISH', '✨ FLOURISH: pickup runs and grace notes. A little sparkle never hurt a hook.'],
    ['↔ LENGTH', '↔ LENGTH: longer hook notes. Hold them like you mean them.'],
    ['MINE', 'MINE: every hook in the library. Or write your own — I dare you.'],
    ['♪ NEW NOTES', '♪ NEW NOTES: a fresh line written for your chords, darling. Every tap, a new dance.'],
    ['🎤 HUM IT', '🎤 HUM IT: hum four bars and they become the hook. Go on, I am listening.'],
    ['PATTERN', 'PATTERN: octave, arp, doubling. MAIN decides how often I get the spotlight.'],
    ['MAIN', 'MAIN: BUSY, PUSH, VARY — and MUTATE. A happy accident can be the hook, honey.'],
    ['OVER CHORDS', 'OVER CHORDS: how the hook travels over the chords. Try LANDS ON CHORD — like a star.'],
    ['SOUND ▾', 'SOUND ▾: piano, synth, flute. Pick the voice the hook deserves.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND. The voice you gave the hook, kept under MINE. Sing it again any time.']
  ],
  hstr: [
    ['✨ FLOURISH', '✨ FLOURISH: a string run, a harp sweep into the next chord. A breath, rising.'],
    ['↔ LENGTH', '↔ LENGTH: longer string notes. A held note is a held breath.'],
    ['MINE', 'MINE has every string part. Each one a different weather.'],
    ['STYLE ▾', 'STYLE ▾: stabs, swells, runs, a counter line. Choose how the air moves.'],
    ['DOUBLES HOOK', 'DOUBLES HOOK: the strings double the hook, or sing their own line beside it.'],
    ['MAIN', 'MAIN: RUNS, VOICING, MOTION — and MUTATE. A little graceful disorder in the air.'],
    ['OVER CHORDS', 'OVER CHORDS: how the string line travels over the chords. Gently, always.'],
    ['SOUND ▾', 'SOUND ▾: lush, glassy, soft. The colour of the light in the room.'],
    ['SAVE MY SOUND', 'SAVE MY SOUND. This section, kept like light in a jar. MINE, in SOUND ▾.']
  ],
  vox: [
    ['🎙 THE BOOTH', '🎙 THE BOOTH: my takes session, darling. Headphones on, the groove loops, take after take — I time every one, and the keeper becomes the reference.'],
    ['📂 FILE', '📂 FILE: a vocal from your phone or your library. Bring me a voice, I will place it.'],
    ['💿 DIG A VOCAL', '💿 DIG A VOCAL: a free a cappella from the crate, cut to a phrase that sings in your groove.'],
    ['✍ WORDS', '✍ WORDS: a lyric line that fits your hook and your world. Tap again — I have more.'],
    ['📦 VOCAL PACKAGE', '📦 VOCAL PACKAGE: one zip that sends the hook out to be sung — backing, the melody guide, the MIDI, the words and your takes. What comes back loads onto a pad.'],
    ['NO VOCALS', 'NO VOCALS · SKIP: vocals are an extra. The groove is complete without them. I will wait in the wings.']
  ],
  sample: [
    ['💿 DIG', '💿 DIG pulls a loop from an old record. Someone else did the work. ✂ ALIGN lines it up. Fine by me.'],
    ['DISCO & BOOGIE', 'The crate button picks which records we dig in. All good crates, man.'],
    ['RESAMPLE', 'RESAMPLE: sample your own groove. Recycling. Very relaxed.'],
    ['FILE', 'FILE: a loop from your phone, or a whole song: I find its tempo and offer 3 cuts, ✂ ALIGN fine-tunes. Easy.'],
    ['MY LOOPS', 'MY LOOPS holds the loops you kept. Nice pile.']
  ]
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
    [SGT_HINTS, BAND_HINTS].forEach(T =>
      Object.values(T).forEach(L =>
        L.forEach(([lab]) => {
          if (!U[lab] && t.startsWith(lab.toUpperCase())) U[lab] = ch = 1;
        })
      )
    );
    if (ch) hintPut(HINT_USED, U);
  },
  true
);
/* one hint line for this layer, or '' (and the button glows) */
/* ---------- BAND COHERENCE (Wim, 2026-12-13: "the bubble don't follow"): the greetings and card reactions ----------
   BAND_HINTS gave the button hints the owner's voice, but the step GREETING and the card-pick reaction still spoke
   Sergeant on every step — Otto's face beside "Atten-HUT, recruit!", Lola's beside drill lines. BAND_GREET carries
   each owned step's greeting + pick reactions in its owner's voice (band bible, docs/band-batch-b.md §1); steps with
   no owner (style, key, mix, feel, pack) and the bass (his own step) keep the Sergeant's SGT lines. BAND_YAY is the
   ★ line each member speaks while their face holds the header in a celebration. */
const BAND_GREET = {
  drums: {
    hi: 'Drums. Pick a beat — I count it in. Four on the floor.',
    ok: ['Counted. Locked.', 'On the one. Good.', 'Beat set. I keep the count.']
  },
  keys: {
    hi: 'Chords. Mood, colour, movement — choose the harmony. Precisely, please.',
    ok: ['Correct. Lovely voicing.', 'Harmonically sound. Proceed.', 'Ah — a proper progression.']
  },
  chank: {
    hi: 'Guitar. Sixteen scratches a bar, each one placed. Pick your poison.',
    ok: ['Sly. I like it.', 'Tight. Very tight.', 'That one slinks. Keep it.']
  },
  perc: {
    hi: 'Percussion. Shakers, congas, cowbell. No rush — the groove finds us.',
    ok: ['Easy. That sits.', 'Nice and loose.', 'Mmm. Suave.']
  },
  lead: {
    hi: 'The hook, darling. Short, shining, unforgettable. Sing me something.',
    ok: ['THAT is a hook, darling.', 'Gorgeous. From the top.', 'Stuck in my head already.']
  },
  hstr: {
    hi: 'The answer. Strings that reply to your hook, or hold under it. Choose gently.',
    ok: ['Like silk over water.', 'Graceful. It floats.', 'A quiet shimmer. Yes.']
  },
  vox: {
    hi: 'Your voice, darling. Tap THE BOOTH, headphones on — the groove loops and we take it till it\u2019s right.',
    ok: ['Beautiful take, darling.']
  },
  sample: {
    hi: 'Samples. Dig a record, borrow a loop. Unhurried — treasure takes a moment.',
    ok: ['Dug and dusted. Nice find.', 'A keeper. Suave.']
  }
};
const BAND_YAY = {
  drums: '★ A favourite. Kept twice — counted and confirmed.',
  bass: '★ A favourite! Kept twice, soldier. The Sergeant approves.',
  keys: '★ A favourite. Kept twice — harmonically inevitable.',
  chank: '★ A favourite. Kept twice. Sly choice.',
  perc: '★ A favourite. Kept twice. Easy does it.',
  lead: '★ A favourite, darling! Kept twice. Naturally.',
  hstr: '★ A favourite. Kept twice — it shimmers on.',
  vox: '★ A favourite, darling! Kept twice.',
  sample: '★ A favourite. Kept twice. Treasure, kept.'
};
function bandHi(p) {
  const G = BAND_GREET[p];
  return G ? G.hi : SGT[p] ? SGT[p].hi : '';
}
function bandOk(p) {
  const G = BAND_GREET[p];
  return G ? rnd(G.ok) : rnd(SGT[p].ok);
}
function sgtHint(p, force) {
  /* BAND B: the step owner's own table first (their voice), Sgt's as fallback */
  const L = (typeof BAND_HINTS !== 'undefined' && BAND_HINTS[p]) || SGT_HINTS[p];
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
/* v1.843 KEYPAD HINTS (Wim's re-rate: the → and ⚓ keys said nothing about themselves). Sgt. Groove's layer hints skip
   the editor sheet, so the keypads have their own short list: the first time a keypad opens with one of these keys on
   it (and you never tapped it), Sgt. Groove says what it does once, and the key glows. HINTS AGAIN brings them back. */
const KP_HINTS = {
  bass: [
    ['→', "Sgt. Groove: → plays the next chord's root a step early — a pickup into the change."],
    ['⚓', 'Sgt. Groove: OTHER WAY flips one note: ⚓ STAY keeps it still while the chords move, ⇅ RIDE lets it move with them.'],
    ['●', 'Sgt. Groove: ● PLAY IN — the groove runs and you tap the keys in time. Each note lands where the playhead is; hold for a longer note.'],
    ['ALL', 'Sgt. Groove: ALL flips the whole line: STAYS keeps your notes, ⇅ RIDES moves them with the chords.']
  ],
  lead: [
    ['⚓', 'Sgt. Groove: OTHER WAY flips one note: ⚓ STAY keeps it still while the chords move, ⇅ RIDE lets it move with them.'],
    ['●', 'Sgt. Groove: ● PLAY IN — the groove runs and you tap the keys in time. Each note lands where the playhead is; hold for a longer note.'],
    ['ALL', 'Sgt. Groove: ALL flips the whole hook: STAYS keeps your tune while the chords move, ⇅ RIDES moves every note with them.']
  ],
  hstr: [
    ['⚓', 'Sgt. Groove: ⚓ OTHER WAY keeps a string note still while the chords move — the held-note trick.'],
    ['CREEP', 'Sgt. Groove: CREEP marks a note — its last stretch lifts a half step, then the line comes home. Tap it with the cursor on a note.'],
    ['RUN-UP', 'Sgt. Groove: RUN-UP marks a note — four half steps climb into it, counted back from the pitch it lands on.'],
    ['●', 'Sgt. Groove: ● PLAY IN — the groove runs and you tap the keys in time. Each note lands where the playhead is; hold for a longer note.']
  ],
  chank: [['POP NOTE', 'Sgt. Groove: POP NOTE picks which chord note a POP plays. Tap it right after a POP.']]
};
function kpHint(p, force) {
  const L = KP_HINTS[p];
  if (!L || (!force && navigator.webdriver)) return '';
  const seen = hintGet(HINT_SEEN),
    key = lab =>
      [...document.querySelectorAll('#wknobs .kpkey')].find(k => {
        const b = k.querySelector('b');
        return b && b.textContent.trim().startsWith(lab);
      }) ||
      /* ● PLAY IN sits in the writer's bottom row: a plain button, matched by its words.
         (Phase 6: the keypad lives in the layer page — both lookups moved with it.) */
      [...document.querySelectorAll('#wknobs .minefoot button')].find(k => k.textContent.trim().startsWith(lab)),
    hit = L.find(([lab]) => !seen['kp:' + lab] && key(lab));
  if (!hit) return '';
  const [lab, line] = hit;
  seen['kp:' + lab] = 1;
  hintPut(HINT_SEEN, seen);
  setTimeout(
    () => {
      const k = key(lab);
      if (!k) return;
      toast(line);
      k.classList.remove('hintglow');
      void k.offsetWidth;
      k.classList.add('hintglow');
      setTimeout(() => k.classList.remove('hintglow'), 2600);
    },
    force ? 0 : 2200
  );
  return line;
}
/* UI audit Phase 5 (2026-12-21): the SONG screens' own hints, on the KP_HINTS pattern — the
   layer hints skip the song screens (there is no Sgt. bubble there), so an unseen shortcut is
   said once, as a toast, when you come into SONG. HINTS AGAIN brings them back. */
const SONG_HINTS = [
  ['↻ LOOP TILE', 'Sgt. Groove: double-tap a song tile to loop it — ↻ LOOP TILE does the same.'],
  ['↶ UNDO', 'Sgt. Groove: ↶ UNDO up top takes back your last song change — a tile edit, a pack, a length.']
];
function songHint(force) {
  if (!force && navigator.webdriver) return '';
  const seen = hintGet(HINT_SEEN),
    used = hintGet(HINT_USED),
    ok = SONG_HINTS.filter(([lab]) => !seen['song:' + lab] && !used[lab] && hintBtn(lab));
  if (!ok.length) return '';
  const [lab, line] = ok[0];
  seen['song:' + lab] = 1;
  hintPut(HINT_SEEN, seen);
  toast(line);
  return line;
}
function hintsAgain() {
  hintPut(HINT_SEEN, {});
  hintPut(HINT_USED, {});
  S.hintVisit = null;
}
