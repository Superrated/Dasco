/* ---------- TODAY (dev): every listening test in one sheet ----------
   Wim, 2026-12-13: "tonight 2 was already tonight 3. Put every listening test
   under today 1 test." So the proliferating names (TONIGHT, TONIGHT TWO,
   TONIGHT 3) are gone: one sheet, one queue, one progress count, one COPY
   RESULTS. The queue holds every unrated item: calibrated drummers, curation
   and melody-guarantee deal A/Bs, variation levels, the bass batch's world
   vote / generated approaches / LOOP 8 bar-8 ending, the engine-conflicts
   fixes, the drum-weights batch's items, the arp rebuild's per-world recipes,
   the Impro-Visor batch's flourish vocabulary, the strings batch's written
   conversational lines + world-weighted dealing, the chords-taste items
   (stay vs oscillate, plain vs rich, sus2, the italo
   rotation), the brass fix (the retuned VA brass values vs the pre-fix
   values behind BRASS_OLD, on a drums+bass+lead bed), the phrase-end merge
   audition (one phraseEnd owner vs the shipped five-writer stack, behind
   PEND_OLD) and the TONIGHT 3 bassline groups (old line vs new line on a
   drums+bass-only bed, with their line stepper — properties of those items,
   not of a separate sheet). Same groove every visit, sides switch live while
   it plays; one plain question per item; stars advance and auto-play the
   next. Ratings live in localStorage 'dd_today'; on load, any ratings still
   sitting in the old stores ('dd_tonight', 'dd_tonight3') are migrated in —
   item ids are stable, so every already-rated item stays rated with its
   stars and comments, and the old stores are left untouched as a backup.
   (The first TONIGHT's 26 items were all rated on v1.750 and exported; their
   ratings migrate too but those ids are not in this queue, so they are never
   shown or copied.) COPY gives plain text to paste back. Reuses REVIEW's
   owner rules: the groove you had is put back on leaving (revTake/revGive
   via revClosed), one owner of the sound.
   v1.769: Wim's v1.763 verdicts applied — the decided items (drummers,
   curation, melody guarantee, approaches, bar-8 ending, four-floor LIVE, tom
   fills, arp italo, chic+funk/italo lines) left the queue and their A/B
   scaffolding was deleted from the engine; the inconclusive ones were
   rewritten with isolated beds / the fixed brass / plain words, and the
   cabasa, italo-line and dub-growl fixes got their own items. Ratings for
   removed ids stay in dd_today untouched. */
const TN_KEY = 'dd_tonight'; /* legacy store, migrated into dd_today on load */
const TN3_KEY = 'dd_tonight3'; /* legacy store, migrated into dd_today on load */
const TD_KEY = 'dd_today';
/* TODAY's ratings: the dd_today store, with any rating still only present in
   one of the legacy stores filled in (dd_today wins on conflict) and the
   merged result written back, so the migration happens once and sticks. */
function tdLoad() {
  const R = revStore(TD_KEY);
  let grew = false;
  for (const k of [TN_KEY, TN3_KEY]) {
    const O = revStore(k);
    for (const id in O)
      if (!(id in R)) {
        R[id] = O[id];
        grew = true;
      }
  }
  if (grew) revPut(TD_KEY, R);
  return R;
}
const tdSave = R => revPut(TD_KEY, R);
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
   live, on a drums+bass+lead bed with the judged horn patch forced),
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
    id: 'percw-italo',
    g: 'PERC',
    t: 'PERC DEALING · CORPUS WEIGHTS',
    q: 'Italo percussion used to be dealt flat — now the corpus weights favour the full shaker layer. Does the groove breathe better?',
    kind: 'percw',
    sides: [true, false],
    seed: 4213,
    pack: 'italo'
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
     without it) and is re-appended verbatim here — append-only, so no rating moves. */
  {
    id: 'brass-fix',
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
  {
    id: 'light-36k',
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
  }
];
/* the pre-v1.754 strings of the 11 rewritten BASS_LIB cards (exact library values from git
   commit 21d4973^, the tree before the bass batch landed, evaluated as the old app built them —
   the library's own BASS_ANSWER transform included). They live only here; BASS_LIB is never
   renumbered or touched. GEN.bass reads them only while BASS_OLD3 is on (24-generators.js),
   and tnResetAB turns the flag off on leaving, so they can never sound outside TODAY. */
const TN3_OLD = {
  chic: {
    6: '0 0 2 A,3 o 1,6 0 1,8 5 2 A,13 b 1,16 0 2 A,19 o 1,22 0 1,24 3 2 A,30 o 1,32 0 2 A,35 o 1,38 0 1,40 5 2 A,45 b 1,48 0 2 A,51 o 1,54 0 1,56 5 1 A,58 b 1,59 o 1,60 x,61 5 1,62 4 1,63 <0 1'
  },
  funk: {
    2: '0 l 1 A,1 o 1 p,4 o 1 p,9 o 1 p,12 o 1 p,16 l 1 A,17 o 1 p,20 o 1 p,25 o 1 p,30 3 1,32 l 1 A,33 o 1 p,36 o 1 p,41 o 1 p,44 o 1 p,48 l 1 A,49 o 1 p,52 o 1 p,56 l 1 A,57 o 1 p,58 x,59 5 1,60 o 1 p,61 b 1,62 5 1,63 <0 1'
  },
  italo: {
    0: '0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 5 1 A,25 5 1 5,26 o 1,27 o 1 5,28 3 1 A,29 3 1 5,30 o 1,31 <0 1'
  },
  one: {
    2: '0 l 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 l 2 A,18 o 1,22 o 1,24 l 1,25 0 1,26 o 1,27 0 1,28 l 1,29 5 1,30 o 1,31 <0 1'
  },
  moog: {
    0: '0 0 2 A,2 o 2,4 5 2,6 b 2,8 0 2 A,10 o 2,12 5 2,14 b 2,16 0 2 A,18 o 2,20 5 2,22 b 2,24 4 2 A,26 5 2,28 b 2,30 o 2 /'
  },
  offbeat: {
    11: '2 o 2 A,6 o 2,10 0 2,14 o 2,18 o 2 A,22 o 2,26 5 2,30 o 2,34 o 2 A,38 o 2,42 0 2,46 o 2,50 o 2 A,54 b 2,58 5 2,62 o 2'
  },
  dub: {
    4: '0 0 4 A,4 x,6 0 1 q,8 o 2 p,11 x,12 0 2,14 x,16 0 4 A,20 x,22 0 1 q,24 5 2,27 x,28 b 2,30 x,32 0 4 A,36 x,38 0 1 q,40 o 2 p,43 x,44 0 2,46 x,48 0 4 A,52 x,54 0 1 q,56 o 1 p,57 x,58 5 1,60 b 1,61 x,62 <0 2',
    5: '0 l 3 A,3 x,4 0 1,6 o 1 p,8 x,10 0 2,13 x,14 0 1 q,16 l 3 A,19 x,20 0 1,22 o 1 p,24 x,26 5 2,29 x,30 b 1 q,32 l 3 A,35 x,36 0 1,38 o 1 p,40 x,42 0 2,45 x,46 0 1 q,48 l 3 A,51 x,52 0 1,54 o 1 p,56 x,57 0 1,58 5 1,59 x,60 b 1,61 o 1,62 <0 2'
  },
  after: {
    3: '0 0 1 A,1 o 1 A,4 0 1 A,5 o 1 A,8 0 1 A,9 o 1 A,12 0 1 A,13 o 1 A,16 0 1 A,17 o 1 A,20 0 1 A,21 o 1 A,24 0 1 A,25 o 1 A,28 0 1 A,29 5 1 A,32 0 1 A,33 o 1 A,36 0 1 A,37 o 1 A,40 0 1 A,41 o 1 A,44 0 1 A,45 o 1 A,48 5 1,49 o 1 A,52 5 1,53 o 1 A,56 b 1,57 5 1 A,60 o 1,61 5 1 A,63 <0 1 q'
  },
  bounce: {
    1: '2 0 1 A,3 o 1 6,6 0 1 A,7 o 1 6,10 0 1 A,11 o 1 6,14 5 1 A,15 b 1 6,18 0 1 A,19 o 1 6,22 0 1 A,23 o 1 6,26 3 1 A,27 o 1 6,30 5 1 A,31 o 1 6,34 0 1 A,35 o 1 6,38 0 1 A,39 o 1 6,42 0 1 A,43 o 1 6,46 5 1 A,47 b 1 6,50 0 1 A,51 o 1 6,54 0 1 A,55 o 1 6,58 5 1 A,59 o 1 6,62 b 1 A,63 <0 1 q',
    3: '1 0 1,2 o 1 A,3 0 1 6,5 5 1,6 o 1 A,7 5 1 6,9 0 1,10 o 1 A,11 0 1 6,13 b 1,14 o 1 A,15 b 1 6,17 0 1,18 o 1 A,19 0 1 6,21 5 1,22 o 1 A,23 5 1 6,25 3 1,26 o 1 A,27 3 1 6,29 4 1,30 o 1 A,31 4 1 6,33 0 1,34 o 1 A,35 0 1 6,37 5 1,38 o 1 A,39 5 1 6,41 0 1,42 o 1 A,43 0 1 6,45 b 1,46 o 1 A,47 b 1 6,49 0 1,50 o 1 A,51 0 1 6,53 5 1,54 o 1 A,55 5 1 6,57 b 1,58 o 1 A,59 b 1 6,61 5 1,62 o 1 A,63 <0 1 q'
  }
};
/* the polite v1.754 italo line (BASS_LIB.italo[0] before v1.769 put the bite back):
   the italo-bite item swaps it into TN3_OLD.italo at setup, so its OLD LINE side
   plays this string through the same BASS_OLD3 path as the other line groups. */
const TN3_POLITE = {
  italo: {
    0: '0 0 1 A,2 o 1,4 0 1 A,6 o 1,8 0 1 A,10 o 1,12 0 1 A,14 o 1,16 0 1 A,18 o 1,20 0 1 A,22 o 1,24 5 1 A,26 o 1,28 3 1 A,30 o 1,32 0 1 A,34 o 1,36 0 1 A,38 o 1,40 0 1 A,42 o 1,44 0 1 A,46 o 1,48 0 1 A,50 o 1,52 0 1 A,54 o 1,56 3 1 A,57 5 1,58 b 1,60 o 1,62 5 1,63 <0 1'
  }
};
const TN_SIDE = {
  levels: v => (v ? 'LEVELS ON' : 'LEVELS OFF'),
  wgate: v => (v ? 'WORLD VOTES' : 'NO WORLD VOTE'),
  cf2live: v => (v ? 'FIXED' : 'OLD WAY'),
  ffloor: v => (v ? 'WORLD WEIGHTS' : 'OLD DEAL'),
  cabasa: v => (v ? 'SHAKER WITH BODY' : 'THIN SHAKER'),
  arp: v => (v ? 'NEW CELLS' : 'OLD CLIMB'),
  xform: v => (v ? 'NEW VOCABULARY' : 'CLASSICS ONLY'),
  str: v => (v ? 'WRITTEN LINE' : 'OLD STUB'),
  strdeal: v => (v ? 'WORLD WEIGHTS' : 'OLD DEALER'),
  percw: v => (v ? 'CORPUS WEIGHTS' : 'OLD DEAL'),
  bclose: v => (v ? 'CLOSE BASS' : 'OLD BASS'),
  strw: v => (v ? 'CORPUS WEIGHTS' : 'OLD WEIGHTS'),
  crest: v => (v ? 'REST BARS' : 'OLD FLOW'),
  cperc: v => (v ? 'THINNED' : 'OLD DENSITY'),
  cworlds: v => (v ? 'WORLD SHAPES' : 'FLAT DEAL'),
  cstr: v => (v ? 'PADS DOWN' : 'OLD STRINGS'),
  cappr: v => (v ? 'MORE APPROACHES' : 'OLD RATE'),
  prog: v => ({ stay: 'ONE CHORD', osc: 'OSCILLATE', rot: 'ROTATION' })[v],
  voice: v => ({ plain: 'PLAIN', sus2: 'SUS2', rich: 'RICH' })[v],
  lines: v => (v ? 'OLD LINE' : 'NEW LINE'),
  brass: v => (v ? 'FIXED' : 'OLD BRASS'),
  fix: v => (v ? 'FIXED' : 'OLD'),
  styledeal: v => (v ? 'DEALT BY THE CARD' : 'OLD WAY'),
  shadow: v => (v ? 'ONE PATH' : 'OLD LIVE'),
  fills21: v => (v ? 'ONE ROLL' : 'TWO ROLLS'),
  solens: v => (v ? 'LESS WASH' : 'OLD WASH'),
  fit: v => (v ? 'FIT GENTLE' : 'AS WRITTEN'),
  grown: v => (v === 'written' ? 'WRITTEN CARD' : v === 'arp' ? 'GROWN ARP' : 'GROWN LINE'),
  grownfit: v => (v ? 'GROWN + FIT' : 'GROWN RAW'),
  pend: v => (v ? 'MERGED' : 'OLD STACK'),
  hold: v => (v ? 'RESCUED' : 'AS WRITTEN'),
  light: v => (v ? 'NEW LIGHT' : 'OLD LIGHT'),
  perf: v => (v ? 'PERFORMED' : 'AS SHIPPED'),
  turn: v => (v ? 'FIXED' : 'OLD TURN')
};
const tnSide = (x, k) => (x.sideNames ? x.sideNames[k] : TN_SIDE[x.kind](x.sides[k], x));
let TN = null;
/* v1.770 the fit/grown items' hook pats, built once per setup by tnHookfitBuild
   and stashed here by item id: the dealt written pat (base), its FIT GENTLE
   version, and the grown line/arp grown from the groove's bassline. tnApply
   swaps the lead pat between the stash entries live; tnResetAB clears the
   stash, so a fit/grown pat can never leak into the app. */
const TN_HF = {};
/* grown events ([step, chord note, length, flags, scale-step offset], the
   grownEv shape) -> a lead pattern, the same conversion GEN.lead applies
   to a grown card's hookEv (24-generators.js) */
function tnGrownPat(ev) {
  if (!ev || !ev.length) return null;
  const out = Array(64).fill(null);
  ev.forEach(([s, c, len, fl, sd]) => {
    if (s < 0 || s >= 64) return;
    const e = { c, len: len || 1 };
    if (sd) e.sd = sd;
    if (fl && fl.includes('a')) e.acc = 1;
    if (fl && fl.includes('s')) e.slide = 1;
    out[s] = e;
  });
  return out.some(Boolean) ? out : null;
}
/* build the fit/grown pats for one item on its just-dealt groove. The grown
   lines use a seeded r (rng of the item's own seed), so the same line is
   grown every open; FIT runs fitToBassPat(amount 1, GENTLE) on the written
   base or on the grown line, exactly as the FIT button would. */
function tnHookfitBuild(x) {
  const base = hookPat64(S.players.lead.pat),
    hf = { base };
  if (x.kind === 'fit') hf.fit = fitToBassPat(base, 1) || base;
  if (x.kind === 'grown' || x.kind === 'grownfit') {
    hf.line = tnGrownPat(grownEv(rng(x.seed * 31 + 7), 0)) || base;
    if (x.kind === 'grown') hf.arp = tnGrownPat(grownEv(rng(x.seed * 31 + 8), 1)) || hf.line;
    if (x.kind === 'grownfit') hf.fit = fitToBassPat(hf.line, 1) || hf.line;
  }
  TN_HF[x.id] = hf;
}
/* every A/B flag back to the shipped behaviour; an item sets only its own flag.
   Called on every setup and on leaving the sheet (revClosed), so a flag can never
   leak into the app: the app always plays the current, rated-or-unrated build. */
/* the session's dealSeen, stashed by the first tnSetup of a visit and put back by
   tnResetAB (revClosed calls it on leaving): dealSeen is session scratch that the groove
   snapshot does NOT carry, so clearing it in tnSetup would otherwise leak out of the
   sheet and reset the dealer's anti-repeat memory for the rest of the session. */
let TN_SEEN = null;
/* v1.808 the LIGHT A/B: forces the LIGHT engine for the item, at the new or the old rate; SETTINGS are not touched */
function tnLight(side) {
  if (LIGHT_AB === side) return;
  LIGHT_AB = side;
  if (ctx) resetAudio(true, true);
}
function tnResetAB() {
  LVL_OFF = false;
  BCLOSE_OFF = false;
  BASSPROG_OLD = false;
  WGATE_OFF = false;
  CF2_OLD = false;
  DRUMW_OFF = false;
  CB_BODY_OLD = false;
  /* the cabasa kit may have been rendered with the old thin shaker while the
     cabasa-b item's B side was up: drop it, so the app never keeps that voice */
  for (const k in PKITS) if (k.startsWith('cabasa|')) delete PKITS[k];
  ARP_OLD = false;
  XFORM_OFF = false;
  STR_OLD = false;
  PERCW_OFF = false;
  STRW_OFF = false;
  REST_OFF = false;
  PTHIN_OFF = false;
  GTRW_OFF = false;
  STR_PAD_OFF = false;
  APPR_RATE_OLD = false;
  STYLEDEAL_OFF = false;
  BRASS_OLD = false;
  brassApply(false);
  APPR_OFF = false;
  SHADOW_OLD = false;
  HOLD_OLD = false; /* v1.797: the shipped default is the held-note rescue */
  tnLight(null);
  PERF_OLD = false; /* v1.807: the shipped default is the performance layer */
  TURN_OLD = false; /* v1.807: the shipped default is the seam fix */
  FILLACC_OLD = false;
  PEND_OLD = true; /* the merge's shipped state IS the old stack, until Wim rates it */
  PROG_TASTE = null;
  VOICE_TASTE = null;
  BASS_OLD3 = false;
  SOLENS_OLD = false;
  for (const k in TN_HF) delete TN_HF[k]; /* fit/grown pats are TODAY-only: never leak into the app */
  if (TN_SEEN) {
    S.dealSeen = TN_SEEN;
    TN_SEEN = null;
  }
}
/* one dealt groove per item per session, kept: the dealer reads incumbent groove
   state in more places than any reset list can enumerate (measured: even a full
   clone/restore of S still dealt one item differently — a close call deep in
   dealFit flips on state outside S), so the first setup of an item deals it once
   and every later setup in the session puts that exact groove back from the
   snapshot. Deal-time-flag kinds (wgate/ffloor/arp) cache per side,
   lines items per stepped line; levels items are not cached (their song build
   must re-run per side) and rely on the canonicalisation below. */
const TN_CACHE = {};
/* pin the groove's bass to a lines group's card k, through the same spec the dealer writes */
function tdPin(x, k) {
  const [st, li] = x.cards[k],
    P = S.players.bass,
    kn = { busy: 0.5, push: 0, walk: 0, len: st === 'bounce' ? 0.7 : 1, oct: 0 };
  P.spec = { style: st, line: li, kn };
  S.kn = S.kn || {};
  S.kn.bass = { ...kn };
  S.bassStyle = st;
  P.kept = false;
  dropCache('bass');
  regen('bass');
}
/* step to another rewritten card of a lines group, same side, without dropping the groove */
function tdLine(x, k) {
  TN.lineIx = k;
  if (S.playing && REV.playing === x.id && TN.cur && TN.cur.id === x.id) tnPlay(x, TN.side);
  else if (TN.cur && TN.cur.id === x.id) tnApply(x, TN.side);
}
/* deal the item's groove and capture what the sides switch between */
/* v1.813 FAIR DEAL-TIME A/Bs (Wim: a rating must compare one change, not two grooves).
   The deal-time kinds below re-dealt the whole groove per side, and the flag bends the
   seeded stream, so side B differed in far more than the flag (other cards, sounds and
   notes). Now side B is side A's groove with ONLY the judged part(s) taken from B's own
   deal: what changes is exactly what the flag changes in that part. */
function tnDealFlags(x, sd) {
  if (x.kind === 'wgate') WGATE_OFF = !x.sides[sd];
  if (x.kind === 'ffloor') DRUMW_OFF = !x.sides[sd];
  if (x.kind === 'arp') ARP_OLD = !x.sides[sd];
  if (x.kind === 'str' || x.kind === 'strdeal') STR_OLD = !x.sides[sd];
  if (x.kind === 'percw') PERCW_OFF = !x.sides[sd];
  if (x.kind === 'bclose') BCLOSE_OFF = !x.sides[sd];
  if (x.kind === 'strw') STRW_OFF = !x.sides[sd];
  if (x.kind === 'crest') REST_OFF = !x.sides[sd];
  if (x.kind === 'cperc') PTHIN_OFF = !x.sides[sd];
  if (x.kind === 'cworlds') {
    WGATE_OFF = !x.sides[sd];
    GTRW_OFF = !x.sides[sd];
  }
  if (x.kind === 'styledeal') STYLEDEAL_OFF = !x.sides[sd];
  if (x.kind === 'shadow')
    SHADOW_OLD = !x.sides[sd]; /* GEN.lead reads it during the deal: materialise or not */
}
const TN_TRANS = {
    wgate: ['bass'],
    bclose: ['bass'],
    ffloor: ['drums'],
    str: ['hstr'],
    strdeal: ['hstr'],
    strw: ['hstr'],
    percw: ['perc'],
    cperc: ['perc'],
    cworlds: ['bass', 'chank'],
    shadow: ['lead'],
    crest: ['lead'],
    styledeal: ['key']
  },
  TN_PART_KEYS = {
    bass: ['bassStyle', 'bassTone', 'bassMode', 'bassV', 'slotBass'],
    drums: ['kit', 'drummer', 'feel'],
    perc: ['percSnd'],
    hstr: ['strSnd', 'strV', 'strDbl', 'hsOct'],
    chank: ['gtrSnd', 'gtrDbl', 'wah'],
    lead: ['hookKind', 'hookTone', 'hookEvery', 'leadDbl', 'hookAns', 'hookTop', 'hookOne', 'hookDbl'],
    key: ['key', 'scale']
  };
function tnMerge(A, B, parts) {
  const o = JSON.parse(JSON.stringify(A));
  parts.forEach(p => {
    if (B.players && B.players[p]) o.players[p] = B.players[p];
    if (B.kn && B.kn[p]) (o.kn = o.kn || {})[p] = B.kn[p];
    (TN_PART_KEYS[p] || []).forEach(k => {
      if (k in B) o[k] = B[k];
      else delete o[k];
    });
  });
  return o;
}
function tnSetup(x) {
  tnResetAB();
  /* the deal must be the same every open (Wim caught an item changing between opens).
     Four things made the same seed deal a different groove the second time, all canonicalised
     here: dealFit reads S.dealSeen (grows with every deal in the session); fitScore's band
     terms read the incumbent groove's patterns for the parts REV_PARTS deals after perc;
     applyCard ends in a Sgt tip whose chain (bandTip/sgtHint/theoryBite) draws a different
     number of randoms per card depending on hint state, bending the seeded sequence; and
     revDeal's vibePick weighs progressions by chordOutside, which reads the INCUMBENT
     S.scale (and the CH offsets applyScale built from it) before the deal picks its own
     key — so the scale of whatever groove was open bent the slots, and everything after
     them; and previewPat's GEN reads the incumbent SPECS of the parts not yet dealt
     (plus several GEN paths read the incumbent walk.cur card), so specs and walk.cur are
     canonicalised too, with bassStyle/hookKind at their fresh nulls; and two more
     incumbent reads: fitScore's hook-era term and GEN.drums' template pool read S.era
     (revDeal never sets it — a style pick does), and GEN reads the incumbent S.kn
     knobs of the part being previewed. These resets make the session's FIRST deal of
     an item the canonical one; the identity guarantee itself is TN_CACHE above (the
     resets alone were measured not to suffice — one close call in the lead deal
     still flipped on state outside S). Pats, specs, seed flags, key, scale, era and
     kn ride in the groove snapshot (revGive puts them back on leaving); dealSeen
     does not, so it is stashed here and tnResetAB restores it on leaving. Sgt
     speaks again the moment the setup ends. */
  if (!TN_SEEN) TN_SEEN = S.dealSeen || {};
  S.dealSeen = {};
  S.key = 9;
  S.scale = 'aeolian';
  S.era = 'disco';
  S.kn = {};
  S.bassStyle = null;
  S.hookKind = null;
  /* the applyCard mirrors of the incumbent keys/lead cards: GEN reads slotBass while the
     bass is dealt (before this deal's own keys card can set it), and the keys/lead previews
     read parallel/passing/keysTop/keysLift and the hook doubles — all back to fresh nulls */
  S.slotBass = [null, null, null, null];
  S.parallel = false;
  S.passing = false;
  S.keysTop = null;
  S.keysLift = null;
  S.leadDbl = 0;
  S.hookDbl = false;
  S.hookTop = false;
  S.hookOne = false;
  S.penta = false;
  /* the incumbent SOUNDS: pickSnd/sndId read the tone mirrors (kit, percSnd, bassTone,
     gtrSnd, keysSound, hookTone, strSnd) while candidates are drawn — the lead deal was
     the one still flipping on them. Fresh-app nulls, assigned directly (setSnd would
     regen and warm kits mid-setup). All are groove-saved, so revGive restores Wim's. */
  S.kit = null;
  S.percSnd = null;
  S.bassTone = null;
  S.gtrSnd = null;
  S.keysSound = null;
  S.hookTone = null;
  S.strSnd = null;
  /* keysFamLast (46a-cards.js) is a module-level anti-repeat queue for keys sound
     families: its content changes how many randoms keysSndDeal draws, which shifts
     the seeded sequence for every part dealt after keys — the last leak, found by
     elimination (a full S clone/restore still dealt differently). Fresh-app empty. */
  keysFamLast = [];
  if (S.walk) S.walk.cur = {};
  try {
    applyScale();
  } catch (e) {
    quiet(e);
  }
  PL.forEach(p => {
    S.players[p].pat = [];
    S.players[p].spec = null;
    S.players[p].mute = false;
  });
  S.seed.fill(false);
  DEFSEED.forEach(s => (S.seed[s] = true));
  /* deal-time A/Bs: the flag must be set before the deal reads it */
  tnDealFlags(x, TN && TN.side ? TN.side : 0);
  if (x.kind === 'pend') {
    /* the merge is a generation-time A/B too (hookAnswer's moves live in GEN), so the
       side's flag — and the item's ANSWER chip state — go in before the deal reads them */
    PEND_OLD = !x.sides[TN && TN.side ? TN.side : 0];
    S.hookAns = !!x.chip;
  }
  if (x.kind === 'hold')
    /* v1.797 FAULT-CHECK F2: playback-time A/B — the side's flag only has to be
       right while the groove plays (PLAY.lead reads HOLD_OLD per note) */
    HOLD_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'perf')
    /* v1.807 PERFORMANCE LAYER: playback-time A/B — perfNote and hookFx read
       PERF_OLD per note / per sound application */
    PERF_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'turn')
    /* v1.807 TURN SEAM FIX: playback-time A/B — PLAY.lead reads TURN_OLD per note */
    TURN_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'lines') APPR_OFF = true; /* the written line is judged here; generated approaches stay off */
  const cacheKey =
    x.id +
    '|' +
    ([
      'wgate',
      'ffloor',
      'arp',
      'str',
      'strdeal',
      'percw',
      'bclose',
      'strw',
      'shadow',
      'crest',
      'cperc',
      'cworlds',
      'styledeal'
    ].includes(x.kind)
      ? TN && TN.side
        ? TN.side
        : 0
      : '') +
    (x.kind === 'lines' ? '|' + (TN && TN.lineIx ? TN.lineIx : 0) : '');
  const cached = x.kind !== 'levels' && x.kind !== 'fills21' && TN_CACHE[cacheKey];
  if (cached) {
    /* this item was already dealt this session: put that exact groove back */
    grooveApply({ s: cached, name: '' });
  } else {
    const _tips = [bandTip, sgtHint, theoryBite];
    bandTip = sgtHint = theoryBite = () => '';
    try {
      revDeal(x.seed, PACK_BY[x.pack]);
      /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
      for (let k = 1; k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
        revDeal(x.seed + k * 999, PACK_BY[x.pack]);
      /* a dealt string part can be just as sparse; the solens question needs strings to judge */
      if (x.kind === 'solens')
        for (let k = 1; k < 6 && (S.players.hstr.pat || []).filter(Boolean).length < 4; k++)
          revDeal(x.seed + (k + 5) * 999, PACK_BY[x.pack]);
      /* v1.770: the fit/grownfit questions need a hook FIT GENTLE actually touches.
         The spec's seeds do not deal one: 4220's hook is a SHADOW LINE (no written
         notes for FIT to move, fitToBassPat returns null) and 4223's grown line is
         rub-free by construction, so both items' sides would be byte-identical —
         the same re-deal remedy as the sparse-hook loop above, bounded, checking
         the exact pats tnHookfitBuild will build on the final groove. Measured:
         fit-gentle-2 lands at k=1 (FRENCH STAIRS), fit-grown at k=4. */
      if (x.kind === 'fit' || x.kind === 'grownfit')
        for (let k = 1; k < 10; k++) {
          const b0 = hookPat64(S.players.lead.pat);
          let touched = false;
          if (x.kind === 'fit') {
            const f0 = fitToBassPat(b0, 1);
            touched = !!f0 && JSON.stringify(f0) !== JSON.stringify(b0);
          } else {
            const l0 = tnGrownPat(grownEv(rng(x.seed * 31 + 7), 0)),
              f0 = l0 && fitToBassPat(l0, 1);
            touched = !!f0 && JSON.stringify(f0) !== JSON.stringify(l0);
          }
          if (touched) break;
          revDeal(x.seed + k * 999, PACK_BY[x.pack]);
        }
      /* v1.778: a voice item's RICH side hands the voicing back to the dealt keys card —
         if that card's own colour is triad, both sides sound plain and the question is a
         dud. The corpus-fix keys pick made seed 4113 deal a triad card; re-deal (the
         sparse-hook remedy, bounded) until the card carries a real colour. */
      if (x.kind === 'voice')
        for (let k = 1; k < 6 && ((S.players.keys.spec || {}).col || 'nine') === 'triad'; k++)
          revDeal(x.seed + k * 999, PACK_BY[x.pack]);
    } finally {
      [bandTip, sgtHint, theoryBite] = _tips;
    }
    if (x.kind === 'arp') {
      /* the question is the arp itself: the dealt hook becomes the algorithmic arp with every
         arp knob cleared, so what plays is pure defaults — the world's recipe on one side,
         the pre-rebuild climb (ARP_OLD) on the other */
      S.hookKind = 'arp';
      const LP = S.players.lead;
      LP.spec = { ...(LP.spec || {}), kind: 'arp' };
      delete LP.spec.mask;
      if (S.kn && S.kn.lead) for (const k of ARP_KEYS.concat(['arpShape', 'arpRate', 'arpRange'])) delete S.kn.lead[k];
      regen('lead');
    }
    if (x.kind === 'cabasa') {
      /* the judged pattern is a bell-main perc pattern under the cabasa sound, so the
         only thing the sides change is which voice its hits play (sequencer perc) */
      S.percSnd = 'cabasa';
      const P = S.players.perc;
      P.spec = { pv: 8, main: 'bell' };
      P.dens = 0.75;
      dropCache('perc');
      regen('perc');
    }
    if (x.kind === 'str') {
      /* pin the item's conversational style on this groove: the side (STR_OLD) is the only difference */
      const P = S.players.hstr;
      P.spec = { style: x.strStyle };
      P.mor = null;
      dropCache('hstr');
      regen('hstr');
    }
    if (x.kind === 'shadow') {
      /* the judged hook IS the item's bass shadow: force that hook card on the dealt
         groove — with SHADOW_OLD set above, GEN.lead either materialises it into a
         pattern (ONE PATH) or leaves the riff the old live derivation plays from */
      const hi = HOOK_LIB.findIndex(h => h.shadow === x.shk && !h.del && !h.own);
      if (hi >= 0) {
        const H = HOOK_LIB[hi];
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: (SOUNDS.lead.find(s2 => !WARM_SND.includes(s2[0])) || SOUNDS.lead[0])[0],
          f: { kind: 'riff', hook: hi, hookN: H.n, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'hold') {
      /* v1.797 FAULT-CHECK F2: the judged thing is one written hold — GOSPEL PUSH's
         last note of bar 1 rings into bar 2's chord. Pin that card on the dealt
         groove (the shadow kind's applyCard route); the side's HOLD_OLD, set in
         tnPrepAB, is the only difference between the sides. */
      const hi = HOOK_LIB.findIndex(h => h.n === 'GOSPEL PUSH' && !h.del);
      if (hi >= 0) {
        const H = HOOK_LIB[hi];
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: (SOUNDS.lead.find(s2 => !WARM_SND.includes(s2[0])) || SOUNDS.lead[0])[0],
          f: { kind: 'riff', hook: hi, hookN: H.n, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'perf' || x.kind === 'turn') {
      /* v1.807: the judged thing is one written line (VOCAL HOOK) on the item's
         sound, over the dealt groove — the bench A/B's exact shape. The side's
         flag (PERF_OLD / TURN_OLD, set in tnPrepAB) is the only difference. */
      const H = HOOK_LIB[x.hookIdx];
      if (H) {
        applyCard({
          p: 'lead',
          rs: 12345,
          dens: 0.45,
          snd: x.snd,
          f: { kind: 'riff', hook: x.hookIdx, hookN: H.n, kn: { echo: H.echo ?? 0.2 } },
          title: H.n,
          tags: H.tags || [],
          sub: ''
        });
      }
    }
    if (x.kind === 'turn') {
      /* v1.807 TURN SEAM: the transplant only happens on the bench's exhibit
         bed — C aeolian's canonical i-VI-III-VII, drums + bass + the hook, no
         keys (a dealt groove's own progression can dodge the turn entirely;
         seed 4705's deal produced NO difference between the sides). Pin the
         bed, keep the item's dealt drums and bass. */
      S.key = 0;
      S.scale = 'aeolian';
      applyScale();
      S.slots = [0, 8, 3, 10].map(o => {
        const i = CH.findIndex(c => c.off === o);
        return i < 0 ? 0 : i;
      });
      revKeepOnly(['drums', 'bass', 'lead']);
    }
    if (x.kind === 'styledeal') {
      /* the judged thing is the key and scale the style card deals. The deal is seeded from
         the item (the same LCG shape revDeal uses), so the ON side deals the same key and
         scale every open; the OFF side is the old start: A minor, left alone by the card.
         Patterns are scale-relative and the planner reads key/scale live (the KEY row's own
         mechanism), so setting them after the deal re-voices this groove honestly. */
      let sd = 1000 + (x.seed % 100000) * 7919;
      const lcg = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
      if (!STYLEDEAL_OFF) styleDealApply(x.world, lcg);
      else {
        S.key = 9;
        S.scale = 'aeolian';
        try {
          applyScale();
        } catch (e) {
          quiet(e);
        }
      }
    }
    if (x.kind === 'pend') {
      /* the judged thing is the hook's phrase ending, so the item's conditions are
         pinned on the dealt groove and the hook is rebuilt the way the ANSWER toggle
         rebuilds it (dropCache + regenKeep), under the side's PEND_OLD. The deal
         overwrites S.hookAns with the dealt groove's own state, so the chip is
         pinned after the deal — a pre-deal set alone never survives. Two items
         also hunt for the groove their question needs: the bar-8 answer only
         exists on phrase8Pat's >=0.55 seed branch, and the space question needs
         a restBar that really emptied its bar (a motif hook ignores restBar)
         plus a bar 6 the old stack really thins or wipes. */
      const pin = () => {
        S.hookAns = !!x.chip;
        if (x.vary != null) {
          S.kn = S.kn || {};
          S.kn.lead = { ...(S.kn.lead || {}), vary: x.vary };
        }
        const LQ = S.players.lead;
        if (x.restBar != null && LQ.spec) LQ.spec = { ...LQ.spec, restBar: x.restBar };
        dropCache('lead');
        regenKeep('lead');
      };
      const fits = () => {
        const LQ = S.players.lead;
        return (
          !x.need ||
          (LQ.spec &&
            (x.need === 'line'
              ? LQ.spec.hook != null || LQ.spec.hookEv
              : LQ.spec.hook != null && (x.need !== 'long' || (LQ.pat || []).length >= 64)))
        );
      };
      for (let k = 1; k < 6 && !fits(); k++) revDeal(x.seed + k * 999, PACK_BY[x.pack]);
      pin();
      const lastVal = pat => {
        /* the bar-8 note's pitch only — a field difference (sd, len) is not a
           difference Wim can hear, and the hunt must not accept one */
        for (let s = 63; s >= 48; s--)
          if (pat[s]) return pat[s].c != null ? 'c' + pat[s].c : pat[s].i != null ? 'i' + pat[s].i : 'x';
        return '';
      };
      if (x.need === 'bar8') {
        const fits8 = () => {
          if (hash01(phrase8Seed() + 7) < 0.55) return false;
          const pat = patFor('lead'),
            keep = PEND_OLD;
          S.loop8 = true;
          PEND_OLD = false;
          const m = lastVal(phrase8Pat('lead', pat.slice(), 15));
          PEND_OLD = true;
          const o = lastVal(phrase8Pat('lead', pat.slice(), 15));
          PEND_OLD = keep;
          return m !== o;
        };
        for (let k = 1; k < 8 && !fits8(); k++) {
          revDeal(x.seed + k * 999, PACK_BY[x.pack]);
          pin();
        }
      }
      if (x.restBar != null) {
        const spaceFits = () => {
          const pat = patFor('lead');
          if (pat.slice(x.restBar * 16, x.restBar * 16 + 16).some(Boolean)) return false;
          const src = pat.slice(16, 32).filter(Boolean).length,
            keep = PEND_OLD;
          S.loop8 = true;
          PEND_OLD = true;
          const old = phrase8Pat('lead', pat.slice(), 13).slice(16, 32).filter(Boolean).length;
          PEND_OLD = keep;
          return src >= 2 && old < src;
        };
        for (let k = 1; k < 8 && !spaceFits(); k++) {
          revDeal(x.seed + k * 999, PACK_BY[x.pack]);
          pin();
        }
      }
    }
    if (x.kind === 'xform')
      /* a flourish needs a ✨ FLOURISH run card: force runs on the judged parts, rests off,
         so the vocabulary is actually heard inside the preview loop */
      ['lead', 'hstr', 'bass', 'chank'].forEach(q => {
        const on = x.xf === 'band' ? q !== 'lead' : q === 'lead';
        S.players[q].spec = { ...(S.players[q].spec || {}), runs: on ? 1 : -1 };
      });
    if (x.kind === 'lines') {
      /* the judged part IS the bass: pin the group's card, drums + bass only.
         A polite item (italo-bite) judges against the pre-bite line instead of the
         pre-v1.754 string: swap it into TN3_OLD for this item's style, so the
         BASS_OLD3 side builds it through the same path. */
      if (x.polite) TN3_OLD[x.cards[0][0]] = TN3_POLITE[x.cards[0][0]];
      tdPin(x, TN && TN.lineIx ? TN.lineIx : 0);
      revKeepOnly(['drums', 'bass']);
    }
  }
  /* v1.813: side B = side A's groove + B's judged part (see tnMerge). Side A is dealt (or
     taken from the cache) by a nested setup with TN.side 0; then this side's flags go back. */
  if (!cached && TN_TRANS[x.kind] && TN && TN.side) {
    const B = snapshot(),
      sd = TN.side;
    let A = TN_CACHE[x.id + '|0'];
    if (!A) {
      TN.side = 0;
      try {
        tnSetup(x);
      } finally {
        TN.side = sd;
      }
      A = TN_CACHE[x.id + '|0'];
      tnResetAB();
      tnDealFlags(x, sd);
    }
    if (A) grooveApply({ s: tnMerge(A, B, TN_TRANS[x.kind]), name: '' });
  }
  S.mode = 'walk';
  S.loop8 = false;
  S.follow = {};
  if (x.follow) S.follow = { lead: x.follow }; /* cf2-follow-off: the item's groove runs FOLLOW OFF */
  S.revOrder = null;
  S.packMoves = true;
  if (x.kind !== 'lines') PL.forEach(q => (S.players[q].mute = false));
  if (!cached && x.kind !== 'levels' && x.kind !== 'fills21') {
    try {
      TN_CACHE[cacheKey] = snapshot();
    } catch (e) {
      quiet(e);
    }
  }
  /* v1.770: the fit/grown pats are built on the full dealt groove (FIT reads the
     other parts' sounding notes, GROWN grows from this bassline), before the
     bed below mutes everything but drums+bass+hook */
  if (x.kind === 'fit' || x.kind === 'grown' || x.kind === 'grownfit') tnHookfitBuild(x);
  if (x.kind === 'bclose') revKeepOnly(['drums', 'bass', 'keys']); /* the judged part: bass over drums and chords */
  if (x.kind === 'percw') revKeepOnly(['drums', 'perc']); /* the judged part isolated: percussion over drums only */
  if (x.kind === 'strw')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'solens')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'cperc') revKeepOnly(['drums', 'perc']); /* the judged part isolated: percussion over drums only */
  if (x.kind === 'cworlds')
    revKeepOnly(['drums', 'bass', 'chank']); /* the judged parts forward: bass and chank over drums */
  if (x.kind === 'cstr')
    revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'cappr') revKeepOnly(['drums', 'bass']); /* the judged part isolated: bass walks over drums only */
  if (x.kind === 'fit' || x.kind === 'grown' || x.kind === 'grownfit')
    revKeepOnly(['drums', 'bass', 'lead']); /* the hook judged against its bass: drums + bass + hook only */
  if (x.bed) revKeepOnly(x.bed); /* an item may name its own isolated bed (the cf2 re-asks, cabasa-b) */
  const cur = { id: x.id, pos: 0, fromBar: 0 };
  if (x.kind === 'levels' || x.kind === 'fills21') {
    /* the level section plays in the song, on this item's dealt groove */
    LVL_OFF = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: lvlPlan reads it */
    if (x.kind === 'fills21')
      FILLACC_OLD = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: packPlan reads it */
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    const O = songOrder(),
      ix = O.map((k, i) => (BLOCKS[k] && BLOCKS[k].id === x.sec ? i : -1)).filter(i => i >= 0);
    cur.pos = ix.length ? ix[0] : 0;
    /* two bars of the previous section first, so the change is heard landing */
    if (cur.pos > 0) {
      cur.pos -= 1;
      cur.fromBar = 6;
    }
  }
  if (x.kind === 'brass') {
    /* the PATCH PREVIEW lesson (v1.755): a full groove buries the patch being judged — drums + bass +
       the judged part only, the patch forced, on the groove whose horn line Wim kept rejecting */
    revKeepOnly(['drums', 'bass', 'lead']);
    setSnd('lead', x.snd);
  }
  if (x.kind === 'shadow')
    revKeepOnly(['drums', 'bass', 'lead']); /* the shadow is judged against its bass: drums + bass + hook only */
  if (x.kind === 'pend')
    /* the ending lands against the bass root, so the bed is drums + bass + the hook itself */
    revKeepOnly(['drums', 'bass', 'lead']);
  if (x.kind === 'solens') {
    /* the solina pinned and the starting side's depth set before anything plays:
       strP() reads SOLENS_OLD when applySounds posts the ensemble depth */
    SOLENS_OLD = !x.sides[TN && TN.side ? TN.side : 0];
    setSnd('hstr', 'solina'); /* after the flag: its applySounds posts this side's depth */
  }
  TN.cur = cur;
}

function tnApply(x, side) {
  const cur = TN.cur;
  if (!cur || cur.id !== x.id) tnSetup(x);
  const v = x.sides[side];
  if (x.kind === 'light') tnLight(v ? 'new' : 'old');
  if (
    x.kind === 'wgate' ||
    x.kind === 'ffloor' ||
    x.kind === 'str' ||
    x.kind === 'strdeal' ||
    x.kind === 'percw' ||
    x.kind === 'bclose' ||
    x.kind === 'strw' ||
    x.kind === 'shadow' ||
    x.kind === 'crest' ||
    x.kind === 'cperc' ||
    x.kind === 'cworlds' ||
    x.kind === 'styledeal'
  ) {
    /* a deal-time A/B: the side is a fresh deal of the same seed with the flag set */
    TN.side = side;
    tnSetup(x);
  } else if (x.kind === 'cstr') {
    /* the strings register and pad lengths are read live in playStr/strNotes, so the side switches on the playing groove */
    STR_PAD_OFF = !v;
  } else if (x.kind === 'cappr') {
    /* bassApproachTakes reads the rate flag live at every bar end, so the rate switches on the playing groove */
    APPR_RATE_OLD = !v;
  } else if (x.kind === 'cabasa') {
    /* renderPerc reads CB_BODY_OLD when the cabasa kit is built: drop the cached
       kit so the next hit renders the side's shaker bands */
    CB_BODY_OLD = !v;
    for (const k in PKITS) if (k.startsWith('cabasa|')) delete PKITS[k];
  } else if (x.kind === 'cf2live') {
    /* the gated fixes all read CF2_OLD live at playback; the pattern caches ignore
       flags, so drop them (the half-shift refit and the vamp fit are cached) */
    CF2_OLD = !v;
    dropCache('bass');
    dropCache('keys');
  } else if (x.kind === 'xform') {
    /* the transform pick reads the flag live at every phrase end, so the vocabulary switches on the playing groove */
    XFORM_OFF = !v;
  } else if (x.kind === 'prog') {
    /* slotRaw reads the flag live, so the progression switches on the playing groove.
       The slot numbers are the aeolian scale-built chords (i=0, iv=2, VII=5) both seeds deal. */
    PROG_TASTE = v === 'stay' ? [0, 0, 0, 0] : v === 'rot' ? [0, 2, 5, 0] : [0, 2, 0, 2];
  } else if (x.kind === 'voice') {
    /* chordColour reads the flag live: plain forces the triad colour, sus2 the sus2 colour,
       rich hands the voicing back to the groove's own keys card. The side name is 'plain'
       but the colour is 'triad' — chordColour/colourIntervals only know colour names, and
       an unknown colour falls through to the rich v voicing everywhere but keysChord. */
    VOICE_TASTE = v === 'rich' ? null : v === 'plain' ? 'triad' : v;
  } else if (x.kind === 'brass') {
    /* brassApply swaps the patch values in place and re-sends them (miCfg), so the side switches live */
    BRASS_OLD = !v;
    brassApply(BRASS_OLD);
  } else if (x.kind === 'pend') {
    /* one groove, both sides: flip the flag and rebuild the hook from the same spec
       (dropCache + regenKeep, the ANSWER toggle's own move), so the groove cannot
       drift between sides; a LOOP 8 item also needs the second pass switched on */
    PEND_OLD = !v;
    if (x.loop8) S.loop8 = true;
    dropCache('lead');
    regenKeep('lead');
  } else if (x.kind === 'hold') {
    /* v1.797 FAULT-CHECK F2: PLAY.lead reads HOLD_OLD per note, so the side
       switches live on the playing groove — the patterns are identical on both
       sides, only the ringing tail's pitch at a chord boundary differs */
    HOLD_OLD = !v;
  } else if (x.kind === 'perf') {
    /* v1.807: perfNote reads PERF_OLD per note and hookFx per application, so
       the layer switches live; hookFx re-posts the chorus/plate state */
    PERF_OLD = !v;
    hookFx();
  } else if (x.kind === 'turn') {
    /* v1.807: PLAY.lead reads TURN_OLD per note — the side switches live */
    TURN_OLD = !v;
  } else if (x.kind === 'solens') {
    /* strP() reads the flag when applySounds posts the ensemble depth, so the wash switches live
       on the playing groove (miCfg re-posts, the way the PATCH PREVIEW side switch did) */
    SOLENS_OLD = !v;
    if (typeof miCfg === 'function') miCfg();
  } else if (x.kind === 'lines') {
    /* BASS_OLD3 makes GEN.bass build the pinned card from its pre-batch string instead;
       re-pinning rebuilds the bass pattern from the side's string, live on the same bed.
       A sameLines item (dub-growl) plays the shipped line on both sides and switches
       only the bass sound (x.tones), so the sound is the whole judgement. */
    BASS_OLD3 = x.sameLines ? false : v === true;
    if (x.tones) S.bassTone = x.tones[side];
    tdPin(x, TN && TN.lineIx ? TN.lineIx : 0);
  } else if (x.kind === 'fit' || x.kind === 'grown' || x.kind === 'grownfit') {
    /* the side's hook pat was built at setup (tnHookfitBuild) and stashed in
       TN_HF: fit swaps written <-> FIT GENTLE, grown swaps written / grown
       line / grown arp, grownfit swaps grown raw <-> grown + FIT — all live
       on the same groove, like cf2live (dropCache so the new pat plays) */
    const hf = TN_HF[x.id];
    if (hf) {
      const pat =
        x.kind === 'fit'
          ? v
            ? hf.fit
            : hf.base
          : x.kind === 'grownfit'
            ? v
              ? hf.fit
              : hf.line
            : v === 'written'
              ? hf.base
              : v === 'arp'
                ? hf.arp
                : hf.line;
      if (pat) {
        S.players.lead.pat = pat.map(e => (e ? { ...e } : null));
        dropCache('lead');
      }
    }
  }
  dirty();
}
function tnPlay(x, side) {
  ensureAudio();
  TN.side = side;
  const live =
    S.playing &&
    REV.playing === x.id &&
    TN.cur &&
    TN.cur.id === x.id &&
    ![
      'levels',
      'wgate',
      'ffloor',
      'arp',
      'str',
      'strdeal',
      'percw',
      'bclose',
      'strw',
      'shadow',
      'fills21',
      'crest',
      'cperc',
      'cworlds',
      'styledeal',
      'light'
    ].includes(x.kind);
  if (live) {
    /* instant switch on the same groove, short dip so the change is the music */
    try {
      const g = M.out.gain,
        now = ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0.0001, now + 0.05);
      g.linearRampToValueAtTime(1, now + 0.16);
    } catch (e) {
      quiet(e);
    }
    setTimeout(() => tnApply(x, side), 55);
    return;
  }
  REV.playing = x.id;
  revFadeStop(() => {
    tnSetup(x);
    tnApply(x, side);
    if (x.kind === 'levels' || x.kind === 'fills21') {
      REV.starting = true;
      try {
        songJump(TN.cur.pos, { fromBar: TN.cur.fromBar });
        if (!S.playing) revStart();
      } finally {
        REV.starting = false;
      }
    } else revStart();
  });
}
/* v1.813 queue cleanup (Wim, 2026-12-14): an item with off ('retired' = decided or empty,
   'parked' = waiting on work) stays defined — its code, flag and ratings are untouched and
   the tests still reach it — but the sheet skips it: not shown, not counted, not copied.
   Retired: levels-peak-b (rated in chat 2026-12-13, barely different), pend-long / pend-space /
   pend-bar8 (both sides note-identical), pend-answer (Wim: "both sound good" — the shipped
   phrase-end stack stays, PEND_OLD keeps its TRUE default), arp-munich (both sides deal the
   same arp: the munich recipe is the old climb). Parked: grown-line-2, grown-arp-2,
   fit-grown (Wim: the grown hooks still have to be developed). */
const tdOn = x => !x.off;
const tdBlind = () => {
  try {
    return localStorage.getItem('dd_today_blind') !== '0';
  } catch (e) {
    return true;
  }
};
/* a fixed random order per item: the same item always shows its sides the same way round */
const tdFlip = x => {
  let h = 0;
  for (const c of x.id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((h >>> 3) & 1) === 1;
};
function tdText() {
  const R = tdLoad(),
    on = TODAY.filter(tdOn),
    done = on.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TODAY v' + VERSION + ' — ' + done.length + '/' + on.length + ' rated'];
  on.forEach(x => {
    const r = R[x.id] || {};
    lines.push(
      x.id +
        ' | ' +
        (r.st ? r.st + '★' : '-') +
        ' | ' +
        x.t +
        ' — ' +
        x.q +
        (r.pick ? ' | picked: ' + r.pick + ' (' + r.how + ', blind)' : '') +
        (r.side ? ' | heard last: ' + r.side : '') +
        (r.c ? ' | ' + r.c : '')
    );
  });
  return lines.join('\n');
}
function todaySheet() {
  ensureAudio();
  const R = tdLoad(),
    first = TODAY.findIndex(x => tdOn(x) && !(R[x.id] && R[x.id].st)),
    firstOn = TODAY.findIndex(tdOn);
  TN = { i: first < 0 ? firstOn : first, side: 0, lineIx: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, today: true };
  if (S.playing) revFadeStop();
  tdDraw();
}
function tdDraw() {
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = tdLoad(),
      x = TODAY[TN.i],
      r = R[x.id] || {},
      done = TODAY.filter(y => tdOn(y) && R[y.id] && R[y.id].st).length,
      nOn = TODAY.filter(tdOn).length,
      pos = TODAY.slice(0, TN.i + 1).filter(tdOn).length,
      playing = S.playing && REV.playing === x.id,
      lineName =
        x.kind === 'lines' ? BASS_NAMES[x.cards[TN.lineIx || 0][0]] + ' ' + (x.cards[TN.lineIx || 0][1] + 1) : '',
      put = o => {
        const R2 = tdLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        tdSave(R2);
      },
      go = (d, play) => {
        let n = TN.i + d;
        while (n >= 0 && n < TODAY.length && !tdOn(TODAY[n])) n += d; /* v1.813 skip retired/parked */
        if (n < 0) return;
        if (n >= TODAY.length) {
          for (let k = TODAY.length - 1; k >= 0; k--)
            if (tdOn(TODAY[k])) {
              TN.i = k;
              break;
            }
          TN.say = 'That was the last one. COPY RESULTS and paste it to me.';
          return revFadeStop(tdDraw);
        }
        TN.i = n;
        TN.side = 0;
        TN.lineIx = 0;
        TN.cur = null;
        if (play) {
          tnPlay(TODAY[n], 0);
          setTimeout(tdDraw, 200);
        } else revFadeStop(tdDraw);
      };
    b.append(
      el('h2', '', '🌙 TODAY'),
      el('p', 'revcov', pos + ' / ' + nOn + ' · ' + done + ' rated · TODAY · ' + x.g),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + (lineName ? ' · ' + lineName : '') + (r.st && !tdBlind() ? ' · ' + '★'.repeat(r.st) : ''))
    );
    /* a lines group with several rewritten cards: step through them, the side stays */
    if (x.kind === 'lines' && x.cards.length > 1) {
      const lineRow = el('div', 'frow revplay tnlines');
      x.cards.forEach(([st, li], k) => {
        const bt = btn(BASS_NAMES[st] + ' ' + (li + 1), () => {
          tdLine(x, k);
          setTimeout(tdDraw, 200);
        });
        if ((TN.lineIx || 0) === k) bt.classList.add('on');
        lineRow.append(bt);
      });
      b.append(lineRow);
    }
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    /* v1.816 BLIND (Wim): the side buttons named the new side ("CLOSE BASS" vs "OLD BASS"),
       which nudges the ear. With 👁 on (the default, kept in dd_today_blind) the sides are A
       and B in a fixed random order per item (hash of the id), and the stars give way to a
       pick: A++ / A+ / SAME / B+ / B++. The pick is saved as the REAL side name with its
       strength (st 5 strong, 4 slight, 3 same), so COPY RESULTS reads as before plus
       "picked". After a pick the real names show next to the letters. */
    const blind = tdBlind(),
      flip = tdFlip(x),
      shown = r.pick != null,
      order = blind && flip ? [1, 0] : [0, 1],
      lab = (j, k) => (blind ? 'AB'[j] + (shown ? ' · ' + tnSide(x, k) : '') : tnSide(x, k));
    const sideRow = el('div', 'frow revplay tnplay');
    order.forEach((k, j) => {
      const bt = btn((playing && TN.side === k ? '▶ ' : '') + lab(j, k), () => {
        put({ side: tnSide(x, k) });
        tnPlay(x, k);
        setTimeout(tdDraw, 200);
      });
      if (playing && TN.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(tdDraw)));
    {
      const eye = btn(blind ? '👁 BLIND' : '👁 OPEN', () => {
        try {
          localStorage.setItem('dd_today_blind', blind ? '0' : '1');
        } catch (e) {
          quiet(e);
        }
        tdDraw();
      });
      if (blind) eye.classList.add('on');
      sideRow.append(eye);
    }
    b.append(sideRow);
    const starRow = el('div', 'frow revstars');
    if (blind)
      [
        ['A++', 0, 'strong'],
        ['A+', 0, 'slight'],
        ['SAME', -1, 'same'],
        ['B+', 1, 'slight'],
        ['B++', 1, 'strong']
      ].forEach(([t, j, how]) => {
        const real = j < 0 ? 'same' : tnSide(x, order[j]),
          bt = btn(t, () => {
            put({ pick: real, how, blind: 1, st: how === 'strong' ? 5 : how === 'slight' ? 4 : 3 });
            go(1, true);
          });
        if (shown && r.pick === real && r.how === how) bt.classList.add('on');
        starRow.append(bt);
      });
    else
      [1, 2, 3, 4, 5].forEach(n => {
        const bt = btn(n + '★', () => {
          put({ st: n });
          go(1, true);
        });
        if (r.st >= n) bt.classList.add('on');
        starRow.append(bt);
      });
    b.append(starRow);
    const cm = el('textarea', 'revcm');
    cm.rows = 2;
    cm.maxLength = 300;
    cm.placeholder = 'Comment (saved as you type, then tap a star)';
    cm.value = r.c || '';
    cm.addEventListener('input', () => put({ c: cm.value.trim() }));
    b.append(cm);
    const nav = row(
      btn('◀ BACK', () => go(-1)),
      btn('SKIP ▸', () => go(1, true)),
      btn(
        '📋 COPY RESULTS',
        () =>
          revCopy(tdText(), t => {
            TN.say = t;
            tdDraw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(
      nav,
      el(
        'p',
        'revsay',
        TN.say ||
          (x.kind === 'lines'
            ? tdBlind()
              ? 'You hear drums and bass only, so the line is the whole judgement. Pick the side you like.'
              : x.sameLines
              ? 'You hear drums and bass only. Same line on both sides — only the bass sound changes.'
              : 'You hear drums and bass only, so the line is the whole judgement. OLD LINE is the card before the rewrite, NEW LINE is the card now.'
            : tdBlind()
              ? 'Tap A and B to hear them, then pick. The pick moves on and plays the next.'
              : 'Tap a side to hear it. A star moves on and plays the next.')
      )
    );
  });
}
