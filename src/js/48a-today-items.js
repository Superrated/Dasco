/* TODAY ITEMS (split from 48b-tonight.js in the v1.821 data split): the
   listening-test queue, pure config. The sheet and the A/B machinery stay in
   48b-tonight.js. Ids are stable; saved ratings live in dd_today and survive.
   kind: pedalguard (the strings pedal rule replaying the xform-hook deal),
   seamcut (the bar-4/8 seam cut replaying the arp-paris deal), colour (the
   chord colours built in key — a deal-time A/B merged by TN_TRANS), kpass
   (the keys passing chord, retired by default), feel (the looser band feel,
   a playback-time A/B on FEEL_OLD), hookfix (the hook stays in key, a
   playback-time A/B on HOOKFIX_OLD), strturn (the strings keep their written
   notes at the band turnaround, a playback-time A/B on STRTURN_OLD), vibtap
   (the strings vibrato taper, a playback-time A/B on VIBTAP_OLD via miCfg).
   seed+pack deal the same groove every visit. */
const TODAY = [
  /* FAULT HUNT 2026-12-15: two playback-time A/Bs for the strings faults the hunt
     proved and Wim ruled on from the ear-proof pairs (both "better, not good" —
     these items are the in-app re-check of the shipped rules). pedalguard replays
     the xform-hook deal; seamcut replays the arp-paris deal. */
  {
    id: 'str-pedal-guard',
    g: 'STRINGS',
    t: 'STRINGS PEDALS · CHECKED',
    q: 'Same groove both sides. On one side a new long strings note no longer starts while a ringing long note sits a semitone away — the slow grind under the hook is gone. Hear it in the strings bed, bars 4 to 8.',
    kind: 'pedalguard',
    sides: [true, false],
    seed: 5151,
    pack: 'italo',
    xf: 'lead'
  },
  {
    id: 'str-seam-cut',
    g: 'STRINGS',
    t: 'STRINGS · SEAM CUT',
    q: 'Same groove both sides. On one side a long strings note is cut at the bar-4 seam when the next bar starts a semitone away, instead of ringing into it. Hear it at the bar 4 and bar 8 joins, under the arp.',
    kind: 'seamcut',
    sides: [true, false],
    seed: 4111,
    pack: 'paris'
  },
  /* CLAUDE NOTE-FAULTS 2026-12-15 #1 (his biggest core fault): the chord
     colours were built from fixed intervals that ignore the chord and the
     scale — quartal put a flat 3rd and flat 7th on major chords, six and
     thirteen always added a major 6th/9th — so the keys and guitar played
     notes outside the key (his measure: keys 10.2%, guitar 8.1% of notes).
     One side builds each colour from the chord's own notes, added notes
     snapped into the scale; the other plays the colours as shipped. */
  {
    id: 'chord-colours-inkey',
    g: 'CHORDS',
    t: 'CHORD COLOURS · IN KEY',
    q: 'The keys and guitar chord colours: one side builds them from each chord’s own notes, kept in key; the other uses the old fixed recipes, which could put notes outside the key. Which side sits in the song?',
    kind: 'colour',
    sides: [true, false],
    seed: 4113,
    pack: 'philly'
  },
  /* CLAUDE NOTE-FAULTS 2026-12-15 #2: since v1.182 only the keys slide into
     the passing chord in the last beat before a chord change — the bass,
     hook and guitar stay on the old chord, so the keys clash with the whole
     band at every change (his measure: clashes 7.3% → 1.2% with it off).
     Wim has NOT ruled on this one: one side retires the passing chord (the
     keys stay on the band's chord), the other keeps the keys' slide-in. */
  {
    id: 'keys-passing-chord',
    g: 'CHORDS',
    t: 'KEYS · THE PASSING CHORD',
    q: 'Just before each chord change, the keys alone used to slide into a chord a half step below the next one. One side keeps that slide; the other changes chord with the band. Which side sounds together?',
    kind: 'kpass',
    sides: [true, false],
    seed: 4111,
    pack: 'paris'
  },
  {
    id: 'band-feel-looser',
    g: 'FEEL',
    t: 'THE BAND · LOOSER FEEL',
    q: 'Same notes. One side is the old, machine-tight feel; the other lets each player drift a few ms and play some notes louder. Which sounds more like a band?',
    kind: 'feel',
    sides: [true, false],
    seed: 4127,
    pack: 'paris'
  },
  {
    id: 'hook-stays-in-key',
    g: 'HOOK',
    t: 'HOOK · STAYS IN KEY',
    q: 'Same groove. One side is the old hook: some notes were nudged a half step each bar, or the whole tune moved with every chord. The other keeps the tune as written and in key. Which sounds right?',
    kind: 'hookfix',
    sides: [true, false],
    seed: 4133,
    pack: 'paris'
  },
  /* TURN SEAM FIX 2 (fault hunt 2026-12-16): the band turnaround turns bass and
     chords to the dominant for the second half of an end bar; the strings'
     written line was judged against that turn chord too, so a written note
     could land a semitone off, outside the key, and a held note jumped a
     semitone mid-note at the seam. This replays the diagnosed specimen deal
     (italo 5151 — the same deal as str-pedal-guard, xf forcing and all): one
     side keeps the strings on the chord their line was written for, the other
     is the pre-fix reading. A playback-time A/B on STRTURN_OLD. */
  {
    id: 'str-turn-landing',
    g: 'STRINGS',
    t: 'STRINGS · THE TURN KEEPS ITS NOTES',
    q: 'Same groove. At the end of bar 4 the band turns to the dominant. On one side the strings are judged against that turn chord and the top note lands a semitone off, outside the key. On the other, they keep their own chord.',
    kind: 'strturn',
    sides: [true, false],
    seed: 5151,
    pack: 'italo',
    xf: 'lead'
  },
  /* STRINGS VIBRATO TAPER (ear-ratified 2026-12-16 on the item2b bench pair —
     "B is good" — and shipped behind VIBTAP_OLD): the strings vibrato depth
     tapers as the pitch climbs, full depth to MIDI 80 and half at MIDI 89, so
     the highest held notes stop swimming. This item is the in-app re-check of
     the shipped default. The bench specimen itself was a constructed groove
     no seed deals, so the item replays the closest dealer-realistic deal —
     italo 5151, the same deal as str-pedal-guard / str-turn-landing, xf
     forcing and all: its bar-4 strings note is a held F6 (MIDI 89), exactly
     where the taper bites hardest. A playback-time A/B on VIBTAP_OLD (the
     flag rides the miCfg post into the worklet). */
  {
    id: 'str-vib-taper',
    g: 'STRINGS',
    t: 'STRINGS · VIBRATO TAPER',
    q: 'Same groove. The strings’ top note is a long held F6 from bar 4. On one side its vibrato is tapered — the wobble narrows as the pitch climbs, half depth at the top. On the other, the vibrato runs full depth at every pitch. Hear it in the held strings note.',
    kind: 'vibtap',
    sides: [true, false],
    seed: 5151,
    pack: 'italo',
    xf: 'lead'
  }
];

/* v1.861 FULL RESET (Wim, 2026-12-15): every item from before the 2026-12-15 fix batches was retired
   from the sheet; only the items that judge the current changes remained. On 2026-12-16, under the
   saved-groove compatibility suspension, the retired definitions were DELETED outright (Wim: "As you
   say") — they are not coming back by editing this rule. Stored ratings for the deleted ids stay in
   dd_today, untouched and never shown. TODAY_KEEP remains as the sheet's guard: a future item that
   is not listed here is switched off ('reset') until it is added. */
const TODAY_KEEP = [
  'str-pedal-guard',
  'str-seam-cut',
  'chord-colours-inkey',
  'keys-passing-chord',
  'band-feel-looser',
  'hook-stays-in-key',
  'str-turn-landing',
  'str-vib-taper'
];
TODAY.forEach(x => {
  if (!TODAY_KEEP.includes(x.id) && !x.off) x.off = 'reset';
});
