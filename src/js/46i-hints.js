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
    ['TAP', 'TAP the tempo number along to a beat, any beat. I will count.'],
    ['DORIAN', 'Each scale is a mood. Tap one: I play it for you. The tempo-and-key button at the top opens tempo, key and scale together, anywhere.']
  ],
  drums: [
    ['NEW CARDS', 'NEW CARDS deals four fresh beats.'],
    ['DRUMMER', 'DRUMMER: four drummers, four styles. The whole band follows their feel.'],
    ['SOLO', 'SOLO plays the drums alone, so you hear every hit.'],
    ['MINE', 'MINE has every beat in the library, and room for your own.'],
    ['TAP A RHYTHM', 'Got a beat in your head? TAP A RHYTHM.'],
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['SOUND ▾', 'SOUND ▾ swaps the drum kit, the beat stays. SHAPE THE KIT in there: every drum its own tone, snap and decay.'],
    ['✏ WRITE', '✏ WRITE lets you set every hit yourself.'],
    ['UNDO', 'UNDO takes back your last change — it is on the cards page too, not just the knobs.'],
    ['› TWEAK', '› TWEAK on the card you picked opens its knobs.'],
    ['DRUMS', 'Hold a face in the strip up top to mute that part. Hold it again to bring the part back.']
  ],
  bass: [
    ['BASS ⇅ RIDES', 'BASS ⇅ RIDES: the bass rides every chord. BASS STAYS keeps it on one note under every chord. Hypnotic.'],
    ['🎤 HUM IT', '🎤 HUM IT: hum four bars, they become the bassline.'],
    ['MINE', 'MINE has every bass line, and you can write your own.'],
    ['SOLO', 'SOLO the bass to hear what it really plays.'],
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['SOUND ▾', 'SOUND ▾ picks the bass: fingers, pick, synth, organ.'],
    ['MAIN', 'MAIN is the sound: FILTER, DECAY (how a note dies away), LENGTH. PATTERN is what it plays, with MUTATE for happy accidents.'],
    ['MIX', 'MIX: level, filter and grit for the bass.'],
    ['〜 LFO', '〜 LFO swings the bass filter up and down in time. The gold line on the roll shows it.']
  ],
  keys: [
    ['KEY', 'KEY: the key, the scale and the tempo of the whole groove. The chords and every part move along.'],
    ['CHORDS MUTE', 'CHORDS MUTE: silent chords that still guide bass and hook.'],
    ['CHORD LASTS', 'CHORD LASTS: a new chord every bar, or every two. For two in one bar, tap a chord name on the picture.'],
    ['MORE ▾', 'MORE ▾: the chord colour, slide-ins, top note, endings and ROCKS (the hand rocks over the bass note, piano house).'],
    ['RHYTHM ▾', 'RHYTHM ▾ picks how the chords are played.'],
    ['PATTERN', 'PATTERN: BUSY, PUSH, slide-ins, voicing, endings, and MUTATE for happy accidents.'],
    ['MAIN', 'MAIN is the sound: FILTER, DECAY, LENGTH, ATTACK and TONE.'],
    ['SOUND ▾', 'SOUND ▾ swaps the instrument: piano, Rhodes, organ, strings.'],
    ['〜 LFO', '〜 LFO swings the chords filter up and down in time. The gold line on the roll shows it.']
  ],
  chank: [
    ['GUITAR ⇅ RIDES', 'GUITAR ⇅ RIDES: the guitar rides every chord. It can also STAY on one chord, or DOUBLE the bass.'],
    ['MINE', 'MINE has every guitar part, and you can write your own.'],
    ['STRUM ▾', 'STRUM ▾: same chords, a different strum.'],
    ['GUITAR SHAPE', 'GUITAR SHAPE: where on the neck the chords sit.'],
    ['PATTERN', 'PATTERN: how busy the guitar is, its fills, and MUTATE for happy accidents.'],
    ['MAIN', 'MAIN is the sound: FILTER, RING, PICK, DRIVE and AMP. CHORUS, PHASER and WAH are on MIX.'],
    ['✏ WRITE', '✏ WRITE: write your own strum, stroke by stroke.'],
    ['〜 LFO', '〜 LFO swings the guitar filter up and down in time. The gold line on the roll shows it.']
  ],
  perc: [
    ['SOLO', 'SOLO the percussion to hear the little parts.'],
    ['MINE', 'MINE has every percussion part.'],
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['SOUND ▾', 'SOUND ▾ swaps the instruments: congas, bongos, claves.']
  ],
  lead: [
    ['LOOP', 'LOOP: 4 bars to build fast, 8 bars for the phrase to breathe.'],

    ['MINE', 'MINE: every hook in the library, or write your own.'],
    ['🎤 HUM IT', '🎤 HUM IT: hum four bars, they become the hook.'],
    ['PATTERN', 'PATTERN: hum it, octave, arp, call and answer, repeats, and MUTATE for happy accidents.'],
    ['MAIN', 'MAIN is the sound: FILTER, PEAK, ATTACK, DECAY. WOW, GLIDE and the LFO are on MIX.'],
    ['SOUND ▾', 'SOUND ▾ picks the hook sound: piano, synth, flute.'],
    ['〜 LFO', '〜 LFO swings the hook filter up and down in time. The gold line on the roll shows it.']
  ],
  hstr: [
    ['🎲 ANOTHER', '🎲 ANOTHER rolls the dice: a new take, or a card like this one. Your sound and knobs stay.'],
    ['MINE', 'MINE has every string part.'],
    ['STYLE ▾', 'STYLE ▾: stabs, swells, runs, a counter line.'],
    ['DOUBLES HOOK', 'DOUBLES HOOK: the strings double the hook, or play their own line.'],
    ['MAIN', 'MAIN is the sound: FILTER, DECAY, ATTACK. RUNS, VOICING and MOTION are on PATTERN.'],
    ['SOUND ▾', 'SOUND ▾ picks the section: lush, glassy, soft.'],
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
    ['💿 DIG', '💿 DIG pulls a loop from an old record. ✂ ALIGN and CUES are behind the ⋯ button.'],
    ['🪩DISCO & BOOGIE', 'Tap a crate to choose which records you dig in. Then DIG.'],
    ['2 BEATS', 'PLAYS: the whole loop, or two beats of it round and round. PIECE says which two.'],
    ['LOW', 'EQ CUT takes the lows, mids or highs out of the loop. The lows go by themselves while I play bass.'],
    ['TIMESTRETCH', 'TIMESTRETCH keeps the pitch while the loop follows your tempo. Tap it for the old vinyl way.'],
    ['🎲 NEW CARDS', '🎲 NEW CARDS deals four new flips of the same loop. Tap one twice to get inside it.'],
    ['RADIO', 'RADIO: listen to a live station and GRAB the last half minute. The station stays with the loop.'],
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
    ['✏ WRITE', '✏ WRITE. Set every hit yourself. Sixteen steps. Go.'],
    ['UNDO', 'UNDO. Last change, gone. Back one.']
  ],
  keys: [
    ['KEY', 'KEY: the key, the scale and the tempo of the whole groove. The chords and every part move along.'],
    ['CHORDS MUTE', 'CHORDS MUTE: silent chords. The harmony still guides bass and hook — inaudibly, but correctly.'],
    ['CHORD LASTS', 'CHORD LASTS: one bar or two. Harmony needs time to speak. Tap a chord name to split its bar.'],
    ['MORE ▾', 'MORE ▾: the chord colour, slide-ins, top note, endings and ROCKS (the hand rocks over the bass note, piano house).'],
    ['RHYTHM ▾', 'RHYTHM ▾: how the chords are played. The notes are mine; the rhythm is yours.'],
    ['PATTERN', 'PATTERN: BUSY, PUSH, slide-ins, voicing, endings. The details harmony deserves.'],
    ['MAIN', 'MAIN: FILTER, DECAY, ATTACK, TONE. The touch of the hand, precisely.'],
    ['SOUND ▾', 'SOUND ▾: piano, Rhodes — no relation — organ, strings.']
  ],
  chank: [
    ['GUITAR ⇅ RIDES', 'GUITAR ⇅ RIDES: every chord, ridden. Or STAYS on one shape, all the way. Bold. I approve.'],
    ['MINE', 'MINE. Every guitar part we have. Write your own, darling.'],
    ['STRUM ▾', 'STRUM ▾: same chords, a different strum. It is all in the wrist.'],
    ['GUITAR SHAPE', 'GUITAR SHAPE: where on the neck I play. Higher sings, lower growls.'],
    ['PATTERN', 'PATTERN: BUSY, FILLS and MUTATE. The wah moved to MIX. My favourite, obviously.'],
    ['MAIN', 'MAIN: FILTER, RING, PICK, DRIVE, AMP. My tone, darling.'],
    ['✏ WRITE', '✏ WRITE: your own strum, stroke by stroke. Show me.']
  ],
  perc: [
    ['SOLO', 'SOLO the percussion. Hear the little parts. No rush.'],
    ['MINE', 'MINE has every percussion part. They are all fine, man.'],
    ['🎲 ANOTHER', '🎲 ANOTHER. Something like this, but new. It will be fine.'],
    ['SOUND ▾', 'SOUND ▾: congas, bongos, claves. Swap them. Still fine.']
  ],
  lead: [
    ['LOOP', 'LOOP: 4 bars to build fast, 8 for the phrase to breathe. Singers need air, honey.'],

    ['MINE', 'MINE: every hook in the library. Or write your own — I dare you.'],
    ['🎤 HUM IT', '🎤 HUM IT: hum four bars and they become the hook. Go on, I am listening.'],
    ['PATTERN', 'PATTERN: call and answer, repeats, and how often I get the spotlight.'],
    ['MAIN', 'MAIN: FILTER, ATTACK, DECAY. That is my voice, honey.'],
    ['SOUND ▾', 'SOUND ▾: piano, synth, flute. Pick the voice the hook deserves.']
  ],
  hstr: [
    ['MINE', 'MINE has every string part. Each one a different weather.'],
    ['STYLE ▾', 'STYLE ▾: stabs, swells, runs, a counter line. Choose how the air moves.'],
    ['DOUBLES HOOK', 'DOUBLES HOOK: the strings double the hook, or sing their own line beside it.'],
    ['MAIN', 'MAIN: FILTER, DECAY, ATTACK. How the breath begins, and how it fades.'],
    ['SOUND ▾', 'SOUND ▾: lush, glassy, soft. The colour of the light in the room.']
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
    ['🪩DISCO & BOOGIE', 'The crate button picks which records we dig in. All good crates, man.'],
    ['RADIO', 'RADIO: a live station plays, you GRAB the last half minute. I just lie here and listen. Perfect.'],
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
      /* ● PLAY IN sits beside BAR / STEP (its hint never came between 2026-12-22 and 23, it looked in the old bottom row): a plain button, matched by its words.
         (Phase 6: the keypad lives in the layer page — both lookups moved with it.) */
      [...document.querySelectorAll('#wknobs .kpliv')].find(k => k.textContent.trim().startsWith(lab)),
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
