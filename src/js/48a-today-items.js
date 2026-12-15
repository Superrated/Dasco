/* TODAY ITEMS (split from 48b-tonight.js in the v1.821 data split): the
   listening-test queue, pure config. The sheet and the A/B machinery stay in
   48b-tonight.js. Append only: ids are stable, saved ratings survive. */
/* kind: levels (a song section with variation levels on/off), wgate (same
   seed dealt with the bass world vote on/off), cf2live (the engine-conflicts
   fixes live via CF2_OLD, some items with an isolated bed), ffloor (same
   seed dealt with the per-world four-floor weights on/off), cabasa (the
   cabasa kit's shaker with its v1.769 body vs the old thin bands,
   CB_BODY_OLD, on a drums+perc bed), arp (the hook forced to the knob-free
   algorithmic arp: the world's corpus recipe vs the pre-rebuild defaults,
   ARP_OLD), xform (the transform table's new flourish/ornament vocabulary
   vs the classics only, live), str (one conversational string style pinned
   on the dealt groove, written line vs the old stub, STR_OLD), strdeal
   (same seed dealt with the strings batch on/off, STR_OLD),
   prog (a progression the flag deals over the groove's own slots, live:
   stay / oscillate / the italo rotation), voice (a voicing colour the flag
   forces over the keys card's own, live: plain triads or sus2 vs the dealt
   rich voicings), lines (a bassline group: the groove's bass pinned to one
   of the group's rewritten cards — stepper when there are several — on a
   drums+bass-only bed, OLD LINE vs NEW LINE via BASS_OLD3; a polite item
   judges against TN3_POLITE instead, a sameLines item keeps the shipped
   line on both sides and switches only the bass sound, x.tones),
   percw / strw (corpus-weighted pattern tables, deal-time flags),
   brass (the retuned brass values vs the pre-fix values behind BRASS_OLD,
   live, on a drums+bass+lead bed with the judged horn patch forced —
   decided 2026-12-15: values baked, flag deleted, item retired),
   shadow (a bass-shadow hook forced on the dealt groove: materialised into a
   pattern through SHAPE vs the old live derivation behind SHADOW_OLD, on a
   drums+bass+lead bed), fills21 (a song section dealt with the merged
   one-roll fill accounting vs the old two rolls behind FILLACC_OLD).
   solens (the solina ensemble depth: the repaired [0.55, 0.45] vs the old
   [0.85, 0.85] wash behind SOLENS_OLD, live, on a drums+bass+strings bed
   with the solina pinned), fit (the dealt written hook as written vs the
   same hook run through FIT GENTLE, fitToBassPat(base, 1), live, on a
   drums+bass+hook bed), grown (a line grown from this groove's bassline
   with a seeded r, grownEv: the written card vs the grown line, or the
   grown line vs the grown arp flavour, live, same bed), grownfit (that
   grown line raw vs the same line run through FIT GENTLE, live, same
   bed). The fit/grown pats are built once per setup in tnSetup and
   stashed in TN_HF; tnResetAB clears the stash, so nothing leaks.
   pend (the phrase-end merge, finding 12's held half: one phraseEnd owner vs
   the shipped five-writer stack, behind PEND_OLD — inverted from the other
   flags: PEND_OLD defaults TRUE, so the MERGED side is the one that sets it
   false, and tnResetAB restores true. One groove for both sides: the side
   flips the flag and rebuilds the hook from the same spec, the way the
   ANSWER toggle does, so only the ending writers differ — a re-deal per
   side was tried first and the dealer is not that deterministic: the two
   sides came out as different grooves. On a drums+bass+lead bed, the item's
   chip/vary/restBar conditions pinned on the dealt groove).
   kgate / greg / gring (Batch 4, chord sound shape: the keys gate band behind
   KEYS_GATE_OLD, the chank register band behind GTR_REG_OLD, the RING family's
   sustain behind GTR_RING_OLD — generation/playback-time flags, switched in
   tnApply, greg live per stroke, kgate/gring by re-running GEN via regen).
   seed+pack deal the same groove every visit. Ids are stable: append only,
   saved ratings survive. */
const TODAY = [
  /* v1.769 VERDICTS APPLIED: Wim's v1.763 session (23/33) closed the decided items —
     calibrated drummers, curation, melody guarantee, bass approaches, LOOP 8 double
     approach, four-floor LIVE, tom fills, arp italo, chic+funk and italo lines — so
     those items and their A/B scaffolding are gone (ratings stay in dd_today and in
     the compiled doc). What is left: the still-unrated items, the inconclusive ones
     rewritten so they can actually be judged (isolated beds, the retuned brass as
     the default, plain words), and two new items for this batch's fixes. */
  {
    id: 'levels-peak-b',
    off: 'retired',
    g: 'LEVELS',
    t: 'VARIATION LEVELS · PEAK',
    q: 'The peak at level D — does it lift, or just get louder? (Re-ask: last time a bad brass patch shouted over both sides; the brass is fixed now.)',
    kind: 'levels',
    sec: 'peak',
    sides: [true, false],
    seed: 4107,
    pack: 'philly'
  },
  {
    id: 'wgate-philly-b',
    g: 'BASS',
    t: 'WORLD-GATED BASS · PHILLY',
    q: 'The sound world votes on the bass style — same seed without the vote: does philly bounce more? (Re-ask with the brass fixed.)',
    kind: 'wgate',
    sides: [true, false],
    seed: 4108,
    pack: 'philly'
  },
  {
    id: 'cf2-follow-off-b',
    g: 'ENGINE FIXES',
    t: 'FOLLOW OFF · TRUE BYPASS',
    q: 'FOLLOW is OFF for the hook: it plays exactly as written (no pentatonic snap, no register lift) — truer to the card, or did the old safety net sound better? Hook, bass and drums only this time, so you can hear the hook itself.',
    kind: 'cf2live',
    follow: 'off',
    bed: ['drums', 'bass', 'lead'],
    sides: [true, false],
    seed: 4110,
    pack: 'philly'
  },
  {
    id: 'cf2-bass-ends-b',
    g: 'ENGINE FIXES',
    t: 'BASS & PERC FIXES',
    q: 'Slash bass notes checked against the chord, one bass duck instead of two, tambourine no longer doubled, shifted patterns refitted — tighter low end, or did something lose weight? Drums, bass and percussion only this time.',
    kind: 'cf2live',
    bed: ['drums', 'bass', 'perc'],
    sides: [true, false],
    seed: 4111,
    pack: 'modern'
  },
  {
    id: 'ff-cosmic-b',
    g: 'DRUMS',
    t: 'FOUR-FLOOR WEIGHTS · COSMIC',
    q: 'Four on the floor means the kick drum hits every beat (1-2-3-4). Cosmic grooves used to deal that in about 60% of bars; on the records it is about 20%, so the weights now deal it that way. Listen to the kick: sparser — more space, or less motor?',
    kind: 'ffloor',
    sides: [true, false],
    seed: 4111,
    pack: 'cosmic'
  },
  {
    id: 'cabasa-b',
    g: 'PERC',
    t: 'CABASA · SHAKER WITH BODY',
    q: 'Last time the cabasa’s shaker was all high hiss, so it sounded the same as everything else (1 star, fair). The shaker voice now has body in the midrange too. Drums and percussion only: can you hear the shaker now, and does it sit better than the old thin one?',
    kind: 'cabasa',
    bed: ['drums', 'perc'],
    sides: [true, false],
    seed: 4114,
    pack: 'philly'
  },
  /* the arp rebuild (v1.760): the dealt hook is forced to the algorithmic arp with no knobs
     turned, so each side is pure defaults — the world's corpus recipe vs the old climb.
     Munich stays from the first round (3 stars, unsure, leaning old) for a second listen. */
  {
    id: 'arp-munich',
    off: 'retired',
    g: 'ARP',
    t: 'ARP REBUILD · MUNICH',
    q: 'Munich now pulses one note at 16ths instead of arpeggiating up — the sequencer bed, or boring?',
    kind: 'arp',
    sides: [true, false],
    seed: 4112,
    pack: 'munich'
  },
  {
    id: 'arp-paris',
    g: 'ARP',
    t: 'ARP REBUILD · PARIS',
    q: 'The paris arp dips then climbs back, chord-pure, instead of running up — textbook, or tame?',
    kind: 'arp',
    sides: [true, false],
    seed: 4111,
    pack: 'paris'
  },
  /* the Impro-Visor batch (v1.761): the flourish/ornament vocabulary grew (enclosures,
     passing climbs, triplets, splits, mordents, double graces) behind the XFORM_OFF A/B;
     runs are forced on the judged parts so a flourish lands inside the preview loop */
  {
    id: 'xform-hook',
    g: 'FLOURISH',
    t: 'NEW FLOURISHES · HOOK',
    q: 'The hook ends its phrases with enclosures, passing climbs and split pickups now — musical, or showing off?',
    kind: 'xform',
    xf: 'lead',
    sides: [true, false],
    seed: 5151,
    pack: 'italo'
  },
  {
    id: 'xform-band',
    g: 'FLOURISH',
    t: 'NEW FLOURISHES · BAND',
    q: 'Strings pass chromatically, the bass encloses its next root, the guitar triplets — does the band answer better?',
    kind: 'xform',
    xf: 'band',
    sides: [true, false],
    seed: 5152,
    pack: 'philly'
  },
  /* the strings batch (v1.762): the 12 conversational cards rewritten as written lines, per-world
     string weights, and the dealer rebalance — all behind STR_OLD, the exact pre-batch behaviour.
     The line items pin their style on the dealt groove, so the side is the only difference. */
  {
    id: 'str-violinrise',
    g: 'STRINGS',
    t: 'WRITTEN STRINGS · VIOLIN RISE',
    q: 'The violin rise as a written 4-bar line — does it sing like a Philly motif, or was the old stub enough?',
    kind: 'str',
    strStyle: 'violinrise',
    sides: [true, false],
    seed: 4210,
    pack: 'philly'
  },
  {
    id: 'str-celloanswer',
    g: 'STRINGS',
    t: 'WRITTEN STRINGS · CELLO ANSWER',
    q: 'Low cello answers in the gaps, written out — do the strings converse now, or does it muddy the bottom?',
    kind: 'str',
    strStyle: 'celloanswer',
    sides: [true, false],
    seed: 4211,
    pack: 'philly'
  },
  {
    id: 'str-deal',
    g: 'STRINGS',
    t: 'STRING DEALING · WORLD WEIGHTS',
    q: 'Same seed with the old dealer — do the strings fit this world better now?',
    kind: 'strdeal',
    sides: [true, false],
    seed: 4212,
    pack: 'paris'
  },
  /* the chords taste batch (EXTRACT-ALL lane 1, corpus): Wim's ears decide the two open taste
     calls — stay/oscillation vs journeys, and plain triads vs the m9-first palette (+ sus2).
     Defaults are NOT changed: both kinds only set a flag the harness reads, reset on leaving.
     The prog items' seeds deal aeolian grooves, where the scale-built slots are i=0, iv=2, VII=5. */
  {
    id: 'chords-stay',
    g: 'CHORDS',
    t: 'STAY OR OSCILLATE',
    q: 'Staying on one chord — hypnotic or stuck?',
    kind: 'prog',
    sides: ['stay', 'osc'],
    seed: 4110,
    pack: 'philly'
  },
  {
    id: 'chords-plain',
    g: 'CHORDS',
    t: 'PLAIN OR RICH CHORDS',
    q: 'Plain chords — clean or too bare?',
    kind: 'voice',
    sides: ['plain', 'rich'],
    seed: 4113,
    pack: 'philly'
  },
  {
    id: 'chords-sus2',
    g: 'CHORDS',
    t: 'SUS2 CHORDS',
    q: 'Sus2 — open or vague?',
    kind: 'voice',
    sides: ['sus2', 'rich'],
    seed: 4113,
    pack: 'philly'
  },
  {
    id: 'chords-italo-rotation',
    g: 'CHORDS',
    t: 'ITALO ROTATION',
    q: 'Does the rotation lift it?',
    kind: 'prog',
    sides: ['rot', 'osc'],
    seed: 4134,
    pack: 'italo'
  },
  /* the bassline groups (the v1.754 rewritten BASS_LIB cards, ex-TONIGHT 3): a seeded groove
     in the group's world, its bass card pinned to one of the group's rewritten cards (line
     stepper when there are several). sides: true = OLD LINE (pre-v1.754 string, BASS_OLD3
     on), false = NEW LINE (the card as it ships now). The bed is drums + bass only
     (revKeepOnly): the line is the whole judgement. */
  {
    id: 't3-moog-house',
    g: 'BASSLINES',
    t: 'REWRITTEN LINES · MOOG + HOUSE',
    q: 'Moog at four bars, house lines on roots — they sit now, or did the bounce carry them?',
    kind: 'lines',
    cards: [
      ['moog', 0],
      ['offbeat', 11],
      ['after', 3],
      ['one', 2]
    ],
    sides: [true, false],
    seed: 4304,
    pack: 'paris'
  },
  /* v1.769: the italo pulse Wim rated "too polite" (2 stars) got its bite back — accents
     pulled off the beat roots, octave pops and ghost 16ths at the bar ends, quieter inner
     octaves. OLD LINE here is the polite v1.754 line (TN3_POLITE), NEW LINE the bitten one. */
  {
    id: 'italo-bite',
    g: 'BASSLINES',
    t: 'ITALO LINE · THE BITE',
    q: 'The italo 8th pulse, with the bite put back: pops, ghosts and accents that lean. Still the records’ pulse — or did the polite one sit better?',
    kind: 'lines',
    cards: [['italo', 0]],
    polite: true,
    sides: [true, false],
    seed: 4302,
    pack: 'italo'
  },
  /* v1.769: the DUB HOLD growl bug. The line itself never changed — the groove's bass
     SOUND changed between visits: kit/perc renders drew from Math.random, so the same
     kit never sounded twice alike and nothing downstream of a render was visit-stable.
     Renders are deterministic now (renderRng, 41-drums.js) and this item, like every
     TODAY item, is snapshot-cached per session. On a sub-only tone the long holds were
     just a smooth sine. Same new line both sides, drums + bass only: SUB ONLY is that
     tone (the 'sub' bass), WITH GROWL is the VA bass the line was written against. */
  {
    id: 'dub-growl',
    g: 'BASSLINES',
    t: 'DUB HOLD · THE GROWL',
    q: 'The dub hold line on two bass sounds: the smooth sub you sometimes got, and the growly one. Is the growl the line’s character — and is it there on every long hold now?',
    kind: 'lines',
    cards: [
      ['dub', 4],
      ['dub', 5]
    ],
    sameLines: true,
    tones: ['sub', 'vabass'],
    sideNames: ['SUB ONLY', 'WITH GROWL'],
    sides: ['sub', 'vabass'],
    seed: 4303,
    pack: 'garage'
  },
  /* Impro-Visor part 2 (v1.764): the corpus-weighted perc/strings pattern tables. Each item
     is a deal-time A/B on one flag (PERCW_OFF / STRW_OFF); the judged part plays isolated
     over a minimal bed (drums+perc / drums+bass+strings), per the REVIEW rule. */
  {
    /* RETIRED 2026-12-15 (fault hunt): SHEET FAULT — on its own deal the two sides are
       note-identical (patHash equal, the judged perc part 80/80 events identical), so
       the item can never be judged. Kept in the data; the sheet skips retired items. */
    id: 'percw-italo',
    g: 'PERC',
    t: 'PERC DEALING · CORPUS WEIGHTS',
    q: 'Italo percussion used to be dealt flat — now the corpus weights favour the full shaker layer. Does the groove breathe better?',
    kind: 'percw',
    sides: [true, false],
    seed: 4213,
    pack: 'italo',
    off: 'retired'
  },
  {
    id: 'strw-philly',
    g: 'STRINGS',
    t: 'STRING DEALING · CORPUS WEIGHTS',
    q: 'Philly strings in the records lean long and colourful — the corpus factor now deals them that way. More Philly, or too lush?',
    kind: 'strw',
    sides: [true, false],
    seed: 4326,
    pack: 'philly'
  },
  /* the brass fix (v1.763): the VA brass family (hornens above all) kept ruining these items' grooves,
     so the retuned values ship as the default and the pre-fix values stay reachable behind BRASS_OLD.
     The item was lost in the v1.763 three-lane interleave (the TODAY unification overwrote the queue
     without it) and is re-appended verbatim here — append-only, so no rating moves.
     RETIRED 2026-12-15: Wim confirmed the retune (A = FIXED) and asked for the hornens
     level down (vel 0.92 -> 0.80); the values are baked into the patches and BRASS_OLD
     is deleted. The item stays defined so its ratings and history keep their meaning. */
  {
    id: 'brass-fix',
    off: 'retired',
    g: 'SOUND FIX',
    t: 'BRASS · HORN ENSEMBLE',
    q: 'The horn patch that kept ruining grooves, opened up and shaped — brass with bite, or was the old honk better?',
    kind: 'brass',
    snd: 'hornens',
    sides: [true, false],
    seed: 4108,
    pack: 'philly'
  },
  /* the held-items batch (CONFLICTS 15 + 21): shadow hooks materialise a pattern and
     go through SHAPE like every hook (the old live derivation stays behind SHADOW_OLD),
     and the two compounded fill rolls are one roll in lvlPlan (the old packPlan roll
     stays behind FILLACC_OLD) — both unrated, so both old behaviours stay reachable */
  {
    id: 'shadow-dbl',
    g: 'HOOKS',
    t: 'SHADOW STABS · ONE PATH',
    q: 'The hook that shadows the bass is now written into a pattern and shaped by the same BUSY/PUSH/VARY as every hook — same shadow, or did the live-made one breathe more?',
    kind: 'shadow',
    shk: 'stab',
    sides: [true, false],
    seed: 4115,
    pack: 'philly'
  },
  {
    id: 'shadow-glow',
    g: 'HOOKS',
    t: 'SHADOW GLOW · ONE PATH',
    q: 'BASS GLOW, materialised the same way — the held note still floats over the bass, or did it lose the glow?',
    kind: 'shadow',
    shk: 'glow',
    sides: [true, false],
    seed: 4116,
    pack: 'modern'
  },
  {
    id: 'fills-one-roll',
    g: 'SONG FILLS',
    t: 'FILLS · ONE ROLL',
    q: 'Song fills used to survive two separate dice rolls (the pack’s, then the level’s); now one roll applies both. The peak’s fills — the right number, or too many/too few?',
    kind: 'fills21',
    sec: 'peak',
    sides: [true, false],
    seed: 4117,
    pack: 'philly'
  },
  /* the WARMER promotion: every PATCH PREVIEW value Wim rated became the default, except
     this one step he never A/B'd — the solina ensemble depth repair. The old depth stays
     behind SOLENS_OLD until he rates it here; same seed and pack as his PATCH PREVIEW
     item 1, on the stripped bed. */
  {
    id: 'solens-solina',
    g: 'STRINGS',
    t: 'SOLINA ENSEMBLE · DEPTH',
    q: 'The tamed solina depth against the old wash — body back, or was the wash the charm?',
    kind: 'solens',
    sides: [true, false],
    seed: 4101,
    pack: 'philly'
  },
  /* v1.770: the FIT/GROWN second takes (Wim approved 2026-12-13, appended after the
     v1.769 verdicts rebuild landed, per spec dasco-today-hookfit-tests.md). FIT and
     GROWN were rated in TONIGHT v1.750, then changed on his verdicts (v1.751 FIT
     GENTLE softened — only held rubbing notes move, never in time; v1.751 GROWN
     density cut; v1.752 GROWN LINE top-note accent removed, GROWN ARP low notes
     folded up) and never re-heard. All four on a drums+bass+hook bed, the hook
     judged against its bass. Append-only: no existing item moved or renumbered.
     One deviation from the spec, measured and forced: at the spec's own seeds the
     fit items' sides came out byte-identical (4220 deals a shadow hook FIT cannot
     move; 4223's grown line never rubs), so tnSetup re-deals those two items
     (seed + k*999, the sparse-hook remedy) until FIT GENTLE audibly touches the
     judged hook — the ids, questions, packs and FIT/GROWN construction are the
     spec's, only the dealt groove moves to the first judgeable one. */
  {
    id: 'fit-gentle-2',
    g: 'HOOK',
    t: 'FIT GENTLE · SECOND TAKE',
    q: 'GENTLE now only moves held notes that rub, and never moves a note in time — still your hook, just tidier, or does it still steal character?',
    kind: 'fit',
    sides: [false, true],
    seed: 4220,
    pack: 'philly'
  },
  {
    id: 'grown-line-2',
    off: 'parked',
    g: 'HOOK',
    t: 'GROWN LINE · SECOND TAKE',
    q: 'The grown line is sparser now — motif, a resting bar, an answer. Can you sing it back, and does the space feel alive or empty?',
    kind: 'grown',
    sides: ['written', 'line'],
    seed: 4221,
    pack: 'philly'
  },
  {
    id: 'grown-arp-2',
    off: 'parked',
    g: 'HOOK',
    t: 'GROWN ARP · ITALO, LOW END',
    q: 'Grown arp in italo, low notes folded up off the bass — mud gone, or did it lose its weight?',
    kind: 'grown',
    sides: ['line', 'arp'],
    seed: 4222,
    pack: 'italo'
  },
  {
    id: 'fit-grown',
    off: 'parked',
    g: 'HOOK',
    t: 'FIT ON A GROWN HOOK',
    q: 'A grown line, then the same line run through FIT GENTLE — does FIT tidy it, or flatten what made it sing?',
    kind: 'grownfit',
    sides: [false, true],
    seed: 4223,
    pack: 'philly'
  },
  /* Corpus fix batch (v1.778): the render-vs-corpus comparison, five A/Bs. crest/cperc/
     cworlds are deal-time (the flag is set before the deal, cached per side); cstr/cappr
     read their flag live in the sequencer and switch on the playing groove. The judged
     part plays isolated over a minimal bed where it needs to be forward. */
  /* v1.787: cf-hook-rest left the queue — Wim decided the corpus rest-bar stamp is undone
     (HOOKCORP_OLD in 47-groove.js); its dd_today rating, if any, stays. */
  {
    id: 'cf-perc',
    g: 'PERC',
    t: 'PERC DENSITY · COSMIC',
    q: 'Cosmic records carry almost no percussion layer at all; Dasco dealt a full one anyway (12 hits a bar against their 1). The dealt variant is now thinned to the world’s record density. Too empty, or finally right?',
    kind: 'cperc',
    sides: [true, false],
    seed: 4413,
    pack: 'cosmic'
  },
  {
    id: 'cf-worlds',
    g: 'WORLDS',
    t: 'COSMIC SHAPE · CHANK + BASS',
    q: 'Cosmic records: barely any guitar chank, a bass that sits still instead of bouncing. Guitar and bass now deal to the world’s own shape. Does it read as cosmic, or just sparse?',
    kind: 'cworlds',
    sides: [true, false],
    seed: 4403,
    pack: 'cosmic'
  },
  {
    id: 'cf-strings',
    g: 'STRINGS',
    t: 'STRING PADS · PARIS',
    q: 'Paris strings on the records sit lower and hold their chords for bars; Dasco’s sat high and jabbed. The section drops toward their register and the hits and lines ring longer. Lush, or too dark?',
    kind: 'cstr',
    sides: [true, false],
    seed: 4404,
    pack: 'paris'
  },
  {
    id: 'cf-appr',
    g: 'BASS',
    t: 'BASS APPROACHES · MORE WALKS IN',
    q: 'Records walk into the next chord far more often than Dasco did. The approach rate is up — roughly two root changes in three get a walk-in now. Does the bass push the groove forward, or get busy?',
    kind: 'cappr',
    sides: [true, false],
    seed: 4405,
    pack: 'italo'
  },
  /* v1.779 the style card deals the key and scale: each family deals one of its two scales
     (home twice as often) and a key weighted to its records' keys. A deal-time A/B on
     STYLEDEAL_OFF (46a-cards.js); the OFF side is the pre-v1.779 start every style shared:
     A minor, whatever the card. The deal here is seeded, so both sides are the same every open. */
  {
    id: 'styledeal-live',
    g: 'STYLE DEALING',
    t: 'STYLE CARD DEALS KEY + SCALE',
    q: 'LIVE DISCO used to start in A minor like everything else — now its card deals its own key and scale (major or mixolydian, the horn keys). Does the groove land in its world faster?',
    kind: 'styledeal',
    world: 'live',
    sides: [true, false],
    seed: 4315,
    pack: 'philly'
  },
  /* the phrase-end merge (v1.782, finding 12's held half): five writers used to fight
     over the hook's last notes; one phraseEnd owner now writes them, behind PEND_OLD.
     Wim rules on the merge from these items before it can become the default — until
     then normal play runs the old stack. The call-response retarget is a separate
     later batch and is NOT part of what these items judge. */
  {
    id: 'pend-answer',
    off: 'retired',
    g: 'PHRASE ENDINGS',
    t: 'THE ANSWER · PHILLY',
    q: 'Bar 2 asks, bar 4 answers — one owner sets the answer to the root and locks it. Does the ending land home, or did the old stacked lift sound better?',
    kind: 'pend',
    chip: true,
    vary: 0.5,
    need: 'card',
    sides: [true, false],
    seed: 4501,
    pack: 'philly'
  },
  {
    id: 'pend-long',
    off: 'retired',
    g: 'PHRASE ENDINGS',
    t: 'LONG HOOK · ITALO',
    q: 'A four-bar hook never got an ending at all — now its last note lifts like a short hook\u2019s. Better, or should long hooks stay as written?',
    kind: 'pend',
    chip: false,
    need: 'long',
    sides: [true, false],
    seed: 4502,
    pack: 'italo'
  },
  {
    id: 'pend-space',
    off: 'retired',
    g: 'PHRASE ENDINGS',
    t: 'ONE SPACE OR TWO · PARIS',
    q: 'The hook already sits out the last bar of the first half — in the second half the old stack sits it out again. One space, or two?',
    kind: 'pend',
    chip: false,
    restBar: 3,
    loop8: true,
    need: 'line',
    sides: [true, false],
    seed: 4503,
    pack: 'paris'
  },
  {
    id: 'pend-bar8',
    off: 'retired',
    g: 'PHRASE ENDINGS',
    t: 'BAR 8 COMES HOME · MODERN',
    q: 'Bar 8 used to snap home by its own rule — now it answers the same way bar 4 does. Right?',
    kind: 'pend',
    chip: false,
    loop8: true,
    need: 'bar8',
    sides: [true, false],
    seed: 4504,
    pack: 'modern'
  },
  /* v1.797 FAULT-CHECK F2: the lead never had the held-note rescue keys/strings
     got via ciSegs — a hook note held across a chord change rang on at its written
     pitch even when it rubbed the new chord (GOSPEL PUSH's bar-1 hold into bar
     2, heard and proven in the 2026-12-13 fault check). The rescue ships as the
     default; this item keeps the old ring on the OLD side until Wim rates it. */
  {
    id: 'hold-gospel',
    g: 'HOOK HOLDS',
    t: 'HELD INTO THE CHANGE · GOSPEL PUSH',
    q: 'The hook\u2019s last note of bar 1 hangs over into bar 2\u2019s chord and rubs against it. One side lets it ring exactly as written; the other moves just the ringing tail onto the new chord, the way the keys already do. Which sounds right?',
    kind: 'hold',
    sides: [true, false],
    seed: 4601,
    pack: 'philly'
  },
  /* v1.808 LIGHT now runs the sound engine at 36 kHz (about 27% less work). OLD is LIGHT at the phone's own rate, rebuilt on switch */
  /* v1.823 RETIRED: LIGHT now runs at 32 kHz (Wim, 2026-12-14: "just make it 32 kilohertz"), so this item's
     NEW side would silently have become the 32 kHz rate and its ratings would judge a change it does not name */
  {
    id: 'light-36k',
    off: 'retired',
    g: 'LIGHT ENGINE',
    t: 'LIGHT \u00b7 OLD AGAINST NEW',
    q: 'The same groove on LIGHT, two ways. NEW asks the phone for a third less work; OLD is how LIGHT sounded before. Listen to the hats, shakers and claps. Is the new one good enough?',
    kind: 'light',
    sides: [true, false],
    seed: 4701,
    pack: 'philly'
  },
  /* v1.807 PERFORMANCE LAYER (the bench trumpet/brass rounds, Wim-approved):
     the lead PERFORMED — melody-placed accents that only add, phrase-shaped
     human timing, vibrato that grows in, a detuned section twin — against
     the same line AS SHIPPED. One item per profile class: the trumpet (full,
     DX), the brass (full + both brass switches), the flute (full, layer
     engine), the sync lead (line rules only: accents + timing). */
  {
    id: 'perf-trumpet',
    g: 'PERFORMANCE',
    t: 'FM TRUMPET · PERFORMED',
    q: 'The same VOCAL HOOK line, PERFORMED (accents read off the melody, human timing, vibrato growing in, a detuned twin, plate up) or AS SHIPPED (the static patch).',
    kind: 'perf',
    sides: [true, false],
    seed: 4751,
    pack: 'philly',
    snd: 'dxtrumpet',
    hookIdx: 21
  },
  {
    id: 'perf-brass',
    g: 'PERFORMANCE',
    t: 'DX BRASS · PERFORMED',
    q: 'The brass profile: the full layer, and accented notes land ON the grid with their brightness front-loaded at the attack. PERFORMED or AS SHIPPED.',
    kind: 'perf',
    sides: [true, false],
    seed: 4752,
    pack: 'philly',
    snd: 'dxbrass',
    hookIdx: 21
  },
  {
    id: 'perf-flute',
    g: 'PERFORMANCE',
    t: 'FLUTE · PERFORMED',
    q: 'The full layer on a layer-engine voice (not FM): accents, timing, growing vibrato, the twin. PERFORMED or AS SHIPPED.',
    kind: 'perf',
    sides: [true, false],
    seed: 4753,
    pack: 'philly',
    snd: 'flute',
    hookIdx: 21
  },
  {
    id: 'perf-line',
    off: 'retired' /* wrongness-fixes batch (Wim 2026-12-14): the judged sound, synclead, is deleted — never dealt or offered again; the item's subject no longer exists */,
    g: 'PERFORMANCE',
    t: 'SYNC LEAD · LINE RULES',
    q: 'A line sound gets the two rules only — melody accents and human timing, no vibrato, no twin. PERFORMED or AS SHIPPED.',
    kind: 'perf',
    sides: [true, false],
    seed: 4754,
    pack: 'philly',
    snd: 'synclead',
    hookIdx: 21
  },
  /* v1.807 TURN SEAM FIX: in the flourish turnaround the hook used to
     re-resolve against the V chord and transplant (a written climax
     sounding far too high); FIXED keeps the bar's own chord. */
  {
    id: 'turn-seam',
    g: 'PERFORMANCE',
    t: 'BAR 8 TURN · THE CLIMAX',
    q: 'Eight bars: at the bar-8 turnaround the hook used to jump to the V chord and the climax landed far too high. FIXED keeps the hook on the bar\u2019s own chord (the bass still turns); OLD TURN is the shipped transplant.',
    kind: 'turn',
    sides: [true, false],
    seed: 4755,
    pack: 'philly',
    snd: 'dxtrumpet',
    hookIdx: 21,
    loop8: true
  },
  /* v1.822 LOOP 8 STRINGS: in the second half of an 8-bar loop a string line used to lose one whole bar. NEW answers
     itself: bar 5 as written, a scale step away in bar 6, a lift with a pickup in bar 7, home on a chord tone in bar 8.
     Same notes and rhythm material, no 8-bar editing. Bed: drums, bass, strings; LOOP 8 on. */
  {
    id: 'str8-answer',
    g: 'STRINGS',
    t: 'LOOP 8 \u00b7 THE SECOND HALF ANSWERS',
    q: 'Eight bars of strings over drums and bass. One side drops a bar out of the second half (the old breath); the other answers the first half: the same line a step away, a little busier, home on the last bar. Which feels like a real 8-bar phrase?',
    kind: 'str8',
    sides: [true, false],
    seed: 4801,
    pack: 'paris'
  },
  /* v1.786: the nine v1.783 fix-* items (fix-fm .. fix-tri) left the queue — Wim judged them in
     blind A/B on 2026-12-13, v1.785 applied the verdicts and v1.786 baked the values into the
     patches and deleted the FIXSET scaffolding. Their ratings in dd_today stay untouched. */
  /* v1.812 CLOSE BASS (Claude, from the corpus comparison): new bass lines that stay within about an octave,
     the fifth and seventh played BELOW the root, octaves only as an accent; one busy 16th funk line. Each item
     deals the same seed twice: A = the new deal (close lines can come up), B = BCLOSE_OFF (the old pools).
     Seeds picked (v1.813, on the fair merged deal) so A plays a close line and B an old line of the same style.
     Bed: drums, bass and chords. */
  {
    id: 'bclose-philly',
    g: 'BASS',
    t: 'CLOSE BASS · STRUT',
    q: 'Same groove, two strut basslines. One stays close (fifths and sevenths below the root), one jumps around more. Which sits better?',
    kind: 'bclose',
    sides: [true, false],
    seed: 6107,
    pack: 'philly'
  },
  {
    id: 'bclose-rink',
    g: 'BASS',
    t: 'CLOSE BASS · BUSY FUNK',
    q: 'A busy 16th funk line against an older funk line. Does the busy one drive the groove, or is it too much?',
    kind: 'bclose',
    sides: [true, false],
    seed: 6813,
    pack: 'rink'
  },
  {
    id: 'bclose-modern',
    g: 'BASS',
    t: 'CLOSE BASS · MODERN STRUT',
    q: 'Two strut lines in a modern disco groove: close or wide. Which one is more like a record?',
    kind: 'bclose',
    sides: [true, false],
    seed: 6257,
    pack: 'modern'
  },
  /* v1.823 LIGHT drops from 36 to 32 kHz: about a ninth less work again, the same tnLight mechanism as
     light-36k. OLD is LIGHT at 36 kHz, rebuilt on switch; same seed deal on both sides, the rate is the only
     difference. Born RETIRED: Wim decided without a rating (2026-12-14 10:44, "just make it 32 kilohertz"),
     after a blind car listen picked the 32 kHz side. Kept defined so 36 kHz stays reachable (LIGHT_AB 'old36'). */
  {
    id: 'light-32k',
    off: 'retired',
    g: 'LIGHT ENGINE',
    t: 'LIGHT · 36 AGAINST 32',
    q: 'The same groove on LIGHT, two rates. NEW runs at 32 kHz and asks the phone for about a ninth less work again; OLD is the 36 kHz LIGHT you know. Listen to the hats, shakers and claps. Is the new one good enough?',
    kind: 'light32',
    sides: [true, false],
    seed: 4702,
    pack: 'philly'
  },
  /* v1.827 THE v1.825 STAY / FOLLOW BATCH (Muse built it, Claude added the A/Bs, Wim: fix).
     Four new behaviours shipped without a way to hear the old one. NEW is v1.825, OLD the v1.824 way:
     stay / reshape / pedal switch live on the playing groove (STAY_OFF, RESHAPE_OFF, PEDAL_OFF);
     breathe is deal-time (BREATH_OFF), side B = side A's groove with only the hook from B's own deal. */
  {
    id: 'stay-arch',
    g: 'HOOK FOLLOWS',
    t: 'RIFF STAYS IN KEY · ARCH MOTIF',
    q: 'A riff over four chords. One side keeps the riff in the home key while the chords move under it, the other moves the riff along with every chord. Which sounds like a record?',
    kind: 'stay',
    hookN: 'ARCH MOTIF',
    sides: [true, false],
    seed: 7111,
    pack: 'philly'
  },
  {
    id: 'stay-gap',
    g: 'HOOK FOLLOWS',
    t: 'RIFF STAYS IN KEY · GAP RIFF',
    q: 'A short riff with gaps over a moving progression: kept in the home key, or moved with each chord?',
    kind: 'stay',
    hookN: 'GAP RIFF',
    sides: [true, false],
    seed: 7114,
    pack: 'philly'
  },
  {
    id: 'reshape-stairs',
    g: 'HOOK FOLLOWS',
    t: 'MELODY RESHAPED · FRENCH STAIRS',
    q: 'A sung-style melody over changing chords. One side keeps its shape and only nudges the notes that clash, the other moves the whole melody with each chord. Which one sings better?',
    kind: 'reshape',
    sides: [true, false],
    seed: 7100,
    pack: 'sunset'
  },
  {
    id: 'pedal-philly',
    g: 'BASS',
    t: 'BASS PEDAL BAR · STRUT',
    q: 'Just before the chords come home, one bass holds the home note for a bar (a pedal), the other plays the chord as it comes. Does the pedal pull you home, or sound wrong?',
    kind: 'pedal',
    sides: [true, false],
    seed: 7110,
    pack: 'philly'
  },
  {
    id: 'pedal-munich',
    g: 'BASS',
    t: 'BASS PEDAL BAR · EVERY OTHER BAR',
    q: 'A two-chord shuttle: one bass holds the home note under the second chord, the other follows it. Driving or muddy?',
    kind: 'pedal',
    sides: [true, false],
    seed: 7119,
    pack: 'munich'
  },
  {
    /* RETIRED 2026-12-15 (fault hunt): SHEET FAULT — side B transplants an arp card
       (35 events, no hook) against side A's GOSPEL ROLLS riff (96 events): not the
       same hook un-breathed, so the item can never be judged as dealt. Kept in the
       data; the sheet skips retired items. */
    id: 'breathe-sunset',
    g: 'HOOK',
    t: 'BREATHING HOOK · SUNSET',
    q: 'Same groove, two hooks. One is a new breathing melody: a phrase, then whole bars of air. The other is a card from the old deck. Does the air make it, or does the groove feel empty?',
    kind: 'breathe',
    sides: [true, false],
    seed: 7101,
    pack: 'sunset',
    off: 'retired'
  },
  {
    id: 'breathe-paris',
    g: 'HOOK',
    t: 'BREATHING HOOK · PARIS',
    q: 'A breathing melody against an old-deck hook in a Paris groove. Which one would you keep?',
    kind: 'breathe',
    sides: [true, false],
    seed: 7120,
    pack: 'paris'
  },
  /* v1.828 PROGRESSION STEERING (Package D Batch 1): the dealer deals the records' mix of
     1/2/3/4-chord progressions per world and holds chords 2 bars more often. Side B is side A's
     groove with ONLY the progression from B's own deal (tnMerge, TN_TRANS.progdeal); PROG_OLD
     is the old dealer. NEW = the steered progression. */
  {
    id: 'prog-munich-shuttle',
    g: 'PROGRESSIONS',
    t: 'MUNICH · JOURNEY OR SHUTTLE',
    q: 'The same groove, two progressions: a four-chord journey or two chords going back and forth. Which one grooves more like a record?',
    kind: 'progdeal',
    sides: [true, false],
    seed: 4914,
    pack: 'munich'
  },
  {
    id: 'prog-garage-vamp',
    g: 'PROGRESSIONS',
    t: 'GARAGE · ONE CHORD ALL NIGHT',
    q: 'The same groove, two progressions: one side stays on a single chord the whole time. Hypnotic or boring?',
    kind: 'progdeal',
    sides: [true, false],
    seed: 4956,
    pack: 'garage'
  },
  {
    id: 'prog-garage-slow',
    g: 'PROGRESSIONS',
    t: 'GARAGE · TWO BARS PER CHORD',
    q: 'The same groove, two progressions: one changes chord every bar, the other holds each chord for two bars. Which one breathes better?',
    kind: 'progdeal',
    sides: [true, false],
    seed: 4934,
    pack: 'garage'
  },
  {
    id: 'prog-philly-sus',
    g: 'PROGRESSIONS',
    t: 'PHILLY · SUS VAMP',
    q: 'The same groove, two progressions: one side floats on a single sus chord. Does it lift, or does it go nowhere?',
    kind: 'progdeal',
    sides: [true, false],
    seed: 4921,
    pack: 'philly'
  },
  /* BATCH 4 (Package D Batch 3, chord sound shape): three playback/generation-time A/Bs,
     one principle each. kgate: every dealt keys stab used to gate at exactly one 16th —
     the varied side lets a roomy stab ring 2–3 steps into its air (KEYS_GATE_OLD).
     greg: the chank voicing band moves down 5 semitones to the records' comping
     register (GTR_REG_OLD). gring: on a RING-family card the ringing strokes sustain
     into the air after them instead of cutting at ~0.4 beats (GTR_RING_OLD).
     Bed for kgate: drums, bass, keys; for greg/gring: drums, bass, chank.
     Seeds pinned from the note-plan proof (dasco-batch4): each side pair differs
     only in the judged property. */
  {
    id: 'kgate-band',
    g: 'CHORDS',
    t: 'KEYS GATE · THE MISSING BAND',
    q: 'Same chords, same rhythm, over drums and bass. One side gates every stab at exactly a 16th, as it always did; the other lets some stabs ring two or three 16ths when there is air after them — the short stabs stay short. Which sounds like the records?',
    kind: 'kgate',
    sides: [true, false],
    seed: 5011,
    pack: 'paris'
  },
  {
    id: 'greg-lower',
    g: 'GUITAR',
    t: 'CHANK REGISTER · DOWN FIVE',
    q: 'The chank forward over drums and bass. Same pattern, same chords: one side voices the guitar where it always sat, the other five semitones lower, where the records\u2019 rhythm guitar sits. Which sits better?',
    kind: 'greg',
    sides: [true, false],
    seed: 5010,
    pack: 'rink'
  },
  {
    id: 'gring-ring',
    g: 'GUITAR',
    t: 'RING · LET IT RING',
    q: 'A ring-family chank card over drums and bass. One side cuts every ring off short, as it always did; the other lets a ring with air after it sustain into the gap. Which rings true?',
    kind: 'gring',
    sides: [true, false],
    seed: 5009,
    pack: 'paris'
  },
  /* ARRANGER BATCH (from the JJazzLab / Band-in-a-Box deep dive): three song items — the
     transforms are playback-time, so both sides play the item's own dealt groove
     in the full song; only the judged flag follows the side */
  {
    id: 'siblings-philly',
    g: 'SONG',
    t: 'SIBLING REPEATS · SECOND HOOK',
    q: 'The song jumps to its second hook. One side plays the repeated sections exactly as they came round the first time; the other keeps every rhythm, anchor and drum hit but lets some of the pitched notes step to a neighbouring chord or scale tone — the same phrase, played like a band member who has heard it once. Which repeat sounds alive?',
    kind: 'siblings',
    sides: [true, false],
    seed: 4901,
    pack: 'philly'
  },
  {
    id: 'artic-marks',
    g: 'SONG',
    t: 'BAND MARKS · HIT, CUT, HOLD',
    q: 'The song plays into its break. One side plays every section as dealt; the other marks the arrangement together: the peak\u2019s 4th and 8th bars land as band stabs, the break opens with one stab and air, the outro opens on one held chord. Which version sounds arranged?',
    kind: 'artic',
    sides: [true, false],
    seed: 4902,
    pack: 'modern'
  },
  {
    id: 'subchord-final',
    g: 'SONG',
    t: 'FINAL HOOK · SUBSTITUTE CHORD',
    q: 'The last hook, from its second half. One side runs the progression as dealt to the end; the other swaps the last cycle\u2019s fourth chord for the home chord — a chord the song already owns, so the bass, hook and strings resolve it the usual way. Which ending lands better?',
    kind: 'subchord',
    sides: [true, false],
    seed: 4903,
    pack: 'rink'
  },
  /* wrongness-fixes batch (Wim 2026-12-14 21:25): the listening session's audio-vs-notes hunt
     found three play-time faults note checkers cannot see. Each item A/Bs the fix against the
     shipped v1.832 behaviour on the deal that exposed it.
     DECIDED 2026-12-15: basschk's check LOST both exhibits (thin bed slight, full mix
     plain) — the default flipped to FREE approaches, BASSCHK_OLD now restores the check,
     and the item is retired. hooktrue was CONFIRMED on both exhibits — the old re-voicing
     path is deleted and the item is retired. strsnap stays live (snap holds). */
  {
    id: 'basschk-approaches',
    off: 'retired',
    g: 'WRONGNESS',
    t: 'BASS APPROACHES · CHORD CHECK',
    q: 'The bass line from the hunt: its approach and figure tones were never chord-checked — a held Eb sat over Em9, flat-5 and flat-9 approaches rubbed the sounding chord. One side checks them like every other part; the other plays them as shipped. Which sits right?',
    kind: 'basschk',
    sides: [true, false],
    seed: 4754,
    pack: 'philly',
    hookIdx: 21
  },
  {
    id: 'strsnap-start',
    g: 'WRONGNESS',
    t: 'STRINGS · START ON PITCH',
    q: 'The strings used to glide into every note from the previous pitch (60 ms), so every note started on the wrong pitch. One side starts each note on its own pitch; the other glides in as shipped. Which sounds true?',
    kind: 'strsnap',
    sides: [true, false],
    seed: 4754,
    pack: 'philly',
    hookIdx: 21
  },
  {
    id: 'hooktrue-arch',
    off: 'retired',
    g: 'WRONGNESS',
    t: 'HOOK · PLAYED AS SCORED',
    q: 'The ARCH MOTIF hook: the dealer scored its stayed Ab, but playback used to "repair" it to A against the chord — the played hook was not the scored hook. One side plays the hook exactly as scored; the other repairs it as shipped. Which is the hook?',
    kind: 'hooktrue',
    sides: [true, false],
    seed: 7111,
    pack: 'philly',
    hookN: 'ARCH MOTIF'
  },
  /* v1.848 PROGRESSIONS THAT FIT YOUR LINE: the groove's bass is a line written like yours (AUTO ⚓ on), and the
     question is the NEW progression the chord deal offers first — ranked the old way (PROGFIT_OFF) or against
     that line (progFit). Side B is side A's groove with only the progression from B's deal (TN_TRANS.progfit).
     Seeds from the scan: the fit side's chords make the line rub or move 3-7x less. */
  {
    id: 'progfit-munich',
    g: 'PROGRESSIONS',
    t: 'MUNICH · CHORDS FOR YOUR BASSLINE',
    q: 'The bass is a line written by hand and kept as written (AUTO ⚓). Two new progressions under it. Which one sits right with the bassline?',
    kind: 'progfit',
    sides: [true, false],
    seed: 4967,
    pack: 'munich',
    ownBass: '0 0 3,6 5 1,8 b 2,12 o 2,16 0 3,22 4 1,24 3 2,28 2 2'
  },
  {
    id: 'progfit-paris',
    g: 'PROGRESSIONS',
    t: 'PARIS · CHORDS FOR YOUR BASSLINE',
    q: 'A hand-written walking bass with colour notes, kept as written. Two new progressions under it. Which one lets the line sound right?',
    kind: 'progfit',
    sides: [true, false],
    seed: 4962,
    pack: 'paris',
    ownBass: '0 0 2,4 3 2,8 5 2,12 6 2,16 0 2,20 2 2,24 3 2,28 5 2'
  },
  {
    id: 'progfit-philly',
    g: 'PROGRESSIONS',
    t: 'PHILLY · CHORDS FOR YOUR BASSLINE',
    q: 'The same hand-written bassline idea in a Philly groove. Two new progressions under it. Which pair of bass and chords would you keep?',
    kind: 'progfit',
    sides: [true, false],
    seed: 4965,
    pack: 'philly',
    ownBass: '0 0 3,6 5 1,8 b 2,12 o 2,16 0 3,22 4 1,24 3 2,28 2 2'
  },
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
  }
];

/* v1.861 FULL RESET (Wim, 2026-12-15 16:13: "the TODAY listening queue is well out of date and needs a full
   reset"): every item from before the 2026-12-15 fix batches is retired from the sheet — code, flags and stored
   ratings stay (dd_today is the backup; an item comes back by taking it out of this rule). Wim's call: for the
   retired A/B items the shipped default stands. Only the items that judge today's unrated changes remain. */
const TODAY_KEEP = [
  'str-pedal-guard',
  'str-seam-cut',
  'chord-colours-inkey',
  'keys-passing-chord',
  'band-feel-looser',
  'hook-stays-in-key'
];
TODAY.forEach(x => {
  if (!TODAY_KEEP.includes(x.id) && !x.off) x.off = 'reset'; /* 'reset' (not 'retired'): tests restore the old queue */
});
