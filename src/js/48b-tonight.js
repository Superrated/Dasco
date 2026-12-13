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
   values behind BRASS_OLD, on a drums+bass+lead bed) and the TONIGHT 3 bassline groups (old line vs new line on a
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
   via revClosed), one owner of the sound. */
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
/* kind: drums (calibrated drummer table vs the old pocket, live), curate (same
   seed dealt with card-tag curation on/off), quota (same seed dealt with the
   melody guarantee on/off), levels (a song section with variation levels
   on/off), wgate (same seed dealt with the bass world vote on/off), appr
   (generated bass approaches on/off, live), bar8 (LOOP 8 with the doubled
   bar-8 approach vs the plain ending), ffloor (same seed dealt with the
   per-world four-floor weights on/off), fill (the drummer's tom fill vs the
   pre-v1.759 roll, live), cabasa (bell hits under the cabasa sound as shaker
   vs cowbell, live), arp (the hook forced to the knob-free algorithmic arp:
   the world's corpus recipe vs the pre-rebuild defaults, ARP_OLD), xform
   (the transform table's new flourish/ornament vocabulary vs the classics
   only, live), str (one conversational string style pinned on the dealt
   groove, written line vs the old stub, STR_OLD), strdeal (same seed dealt
   with the strings batch on/off, STR_OLD),
   prog (a progression the flag deals over the groove's own slots, live:
   stay / oscillate / the italo rotation), voice (a voicing colour the flag
   forces over the keys card's own, live: plain triads or sus2 vs the dealt
   rich voicings), lines (a bassline group: the groove's bass pinned to one
   of the group's rewritten cards — stepper when there are several — on a
   drums+bass-only bed, OLD LINE vs NEW LINE via BASS_OLD3),
   brass (the retuned brass values vs the pre-fix values behind BRASS_OLD,
   live, on a drums+bass+lead bed with the judged horn patch forced),
   shadow (a bass-shadow hook forced on the dealt groove: materialised into a
   pattern through SHAPE vs the old live derivation behind SHADOW_OLD, on a
   drums+bass+lead bed), fills21 (a song section dealt with the merged
   one-roll fill accounting vs the old two rolls behind FILLACC_OLD).
   solens (the solina ensemble depth: the repaired [0.55, 0.45] vs the old
   [0.85, 0.85] wash behind SOLENS_OLD, live, on a drums+bass+strings bed
   with the solina pinned).
   seed+pack deal the same groove every visit. Ids are stable: append only,
   saved ratings survive. */
const TODAY = [
  /* Only unrated items live here now; future batches append under the standing rule. */
  {
    id: 'drums-disco',
    g: 'DRUMMERS',
    t: 'CALIBRATED POCKET · DISCO',
    q: 'Hat behind the kick, snare with it — tighter, or did the old pocket swing more?',
    kind: 'drums',
    drum: 'disco',
    sides: [true, false],
    seed: 4101,
    pack: 'philly'
  },
  {
    id: 'drums-boogie',
    g: 'DRUMMERS',
    t: 'CALIBRATED POCKET · BOOGIE',
    q: 'More ghosts, less swing — funkier, or busier?',
    kind: 'drums',
    drum: 'boogie',
    sides: [true, false],
    seed: 4102,
    pack: 'modern'
  },
  {
    id: 'drums-house',
    g: 'DRUMMERS',
    t: 'CALIBRATED POCKET · HOUSE',
    q: 'The house pocket, tightened — club-tight or stiff?',
    kind: 'drums',
    drum: 'house',
    sides: [true, false],
    seed: 4103,
    pack: 'paris'
  },
  {
    id: 'curate-deals',
    g: 'DEALING',
    t: 'CURATION ON / OFF',
    q: 'Same seed with the curation off — does the deal feel worse?',
    kind: 'curate',
    sides: [true, false],
    seed: 4104,
    pack: 'philly'
  },
  {
    id: 'quota-melody',
    g: 'DEALING',
    t: 'MELODY GUARANTEE',
    q: 'Guarantee off — is the hook still a melody?',
    kind: 'quota',
    sides: [true, false],
    seed: 4105,
    pack: 'rink'
  },
  {
    id: 'levels-verse',
    g: 'LEVELS',
    t: 'VARIATION LEVELS · VERSE',
    q: 'The verse at level A — space, or just emptier?',
    kind: 'levels',
    sec: 'grvA',
    sides: [true, false],
    seed: 4106,
    pack: 'modern'
  },
  {
    id: 'levels-peak',
    g: 'LEVELS',
    t: 'VARIATION LEVELS · PEAK',
    q: 'The peak at level D — does it lift, or just get louder?',
    kind: 'levels',
    sec: 'peak',
    sides: [true, false],
    seed: 4107,
    pack: 'philly'
  },
  /* the bass batch (v1.754): the rewritten cards cannot be A/B'd (the library itself changed),
     but the three behaviour changes can — world vote, generated approaches, bar-8 ending */
  {
    id: 'wgate-philly',
    g: 'BASS',
    t: 'WORLD-GATED BASS · PHILLY',
    q: 'The sound world votes on the bass style — same seed without the vote: does philly bounce more?',
    kind: 'wgate',
    sides: [true, false],
    seed: 4108,
    pack: 'philly'
  },
  {
    id: 'appr-bass',
    g: 'BASS',
    t: 'BASS APPROACHES',
    q: 'Chromatic approaches into the next root at the bar ends — does the bass walk like the records, or is it fuss?',
    kind: 'appr',
    sides: [true, false],
    seed: 4109,
    pack: 'philly'
  },
  {
    id: 'bar8-ending',
    g: 'BASS',
    t: 'LOOP 8 · BAR-8 ENDING',
    q: "Bar 8 doubles the card's own approach — a livelier second pass, or too much walking?",
    kind: 'bar8',
    sides: [true, false],
    seed: 4202,
    pack: 'rink'
  },
  /* the engine-conflicts 12-23 batch (v1.758): the fixes that change sound, behind
     CF2_OLD. (Finding 18's dealer re-score also changes dealing, but a re-deal per
     side cannot be A/B'd inside one groove — it is named in the v1.758 commit
     message instead, per the CLAUDE.md rule.) */
  {
    id: 'cf2-follow-off',
    g: 'ENGINE FIXES',
    t: 'FOLLOW OFF · TRUE BYPASS',
    q: 'FOLLOW is OFF for the hook: it now plays exactly as written (no pentatonic snap, no register lift) — truer to the card, or did the old safety net sound better?',
    kind: 'cf2live',
    follow: 'off',
    sides: [true, false],
    seed: 4110,
    pack: 'philly'
  },
  {
    id: 'cf2-bass-ends',
    g: 'ENGINE FIXES',
    t: 'BASS & PERC FIXES',
    q: 'Slash bass notes checked against the chord, one bass duck instead of two, tambourine no longer doubled, shifted patterns refitted — tighter low end, or did something lose weight?',
    kind: 'cf2live',
    sides: [true, false],
    seed: 4111,
    pack: 'modern'
  },
  /* the drum-weights batch (v1.759): per-world four-floor dealing, tom-led drummer fills,
     sparser song fills, cabasa as the shaker it is on the records */
  {
    id: 'ff-live',
    g: 'DRUMS',
    t: 'FOUR-FLOOR WEIGHTS · LIVE',
    q: 'Same seed dealt the old way: every beat four on the floor. With the world weights the philly beat sits on 1 & 3 — looser, or missing the drive?',
    kind: 'ffloor',
    sides: [true, false],
    seed: 4110,
    pack: 'philly'
  },
  {
    id: 'ff-cosmic',
    g: 'DRUMS',
    t: 'FOUR-FLOOR WEIGHTS · COSMIC',
    q: 'Cosmic dealt four-floor 60% of bars; the records say about 20%. Sparser kick — more space, or less motor?',
    kind: 'ffloor',
    sides: [true, false],
    seed: 4111,
    pack: 'cosmic'
  },
  {
    id: 'fill-house',
    g: 'DRUMS',
    t: 'HOUSE FILL · TOM VS HAT ROLL',
    q: 'The house drummer filled with a hat roll; the records fill on toms (garage: 92% of fills). Every 8th bar — which fill belongs?',
    kind: 'fill',
    drum: 'house',
    sides: [true, false],
    seed: 4112,
    pack: 'paris'
  },
  {
    id: 'fill-italo',
    g: 'DRUMS',
    t: 'ITALO FILL · TOM VS KICK ROLL',
    q: 'The italo drummer filled with a kick roll; the records fill on toms (70% of fills). Every 8th bar — which fill belongs?',
    kind: 'fill',
    drum: 'italo',
    sides: [true, false],
    seed: 4113,
    pack: 'italo'
  },
  {
    id: 'cabasa-shaker',
    g: 'PERC',
    t: 'CABASA · SHAKER OR COWBELL',
    q: 'On the records the cabasa is a shaker, not a bell. This pattern’s bell hits under the cabasa sound: shaker voice, or the old cowbell ring?',
    kind: 'cabasa',
    sides: [true, false],
    seed: 4114,
    pack: 'philly'
  },
  /* the arp rebuild (v1.760): the dealt hook is forced to the algorithmic arp with no knobs
     turned, so each side is pure defaults — the world's corpus recipe vs the old climb */
  {
    id: 'arp-italo',
    g: 'ARP',
    t: 'ARP REBUILD · ITALO',
    q: 'The italo arp now falls in 8ths over a 3-note cell instead of climbing — more machine, or miss the climb?',
    kind: 'arp',
    sides: [true, false],
    seed: 4110,
    pack: 'italo'
  },
  {
    id: 'arp-munich',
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
     (revKeepOnly): the line is the whole judgement. Generated approaches stay off in here
     (APPR_OFF): the written line is what is judged, approaches are their own item above. */
  {
    id: 't3-chic-funk',
    g: 'BASSLINES',
    t: 'REWRITTEN LINES · CHIC + FUNK',
    q: 'Two scatter cards rewritten on the records’ grammar — tighter and rooted, or did the old sprawl have the funk?',
    kind: 'lines',
    cards: [
      ['chic', 6],
      ['funk', 2]
    ],
    sides: [true, false],
    seed: 4301,
    pack: 'philly'
  },
  {
    id: 't3-italo',
    g: 'BASSLINES',
    t: 'REWRITTEN LINE · ITALO',
    q: 'The wall of 16ths became the records’ 8th pulse, bounce kept — still italo, or too polite?',
    kind: 'lines',
    cards: [['italo', 0]],
    sides: [true, false],
    seed: 4302,
    pack: 'italo'
  },
  {
    id: 't3-bounce-dub',
    g: 'BASSLINES',
    t: 'REWRITTEN LINES · BOUNCE + DUB',
    q: 'Bounce rooted, dub held — weight like the records, or did the old chatter groove harder?',
    kind: 'lines',
    cards: [
      ['bounce', 1],
      ['bounce', 3],
      ['dub', 4],
      ['dub', 5]
    ],
    sides: [true, false],
    seed: 4303,
    pack: 'garage'
  },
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
    seed: 4214,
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
  }
];
/* the pre-v1.754 strings of the 11 rewritten BASS_LIB cards (exact library values from git
   commit 21d4973^, the tree before the bass batch landed, evaluated as the old app built them —
   the library's own BASS_ANSWER transform included). They live only here; BASS_LIB is never
   renumbered or touched. GEN.bass reads them only while BASS_OLD3 is on (24-generators.js),
   and tnResetAB turns the flag off on leaving, so they can never sound outside TODAY. */
const TN3_OLD = {
  chic: { 6: '0 0 2 A,3 o 1,6 0 1,8 5 2 A,13 b 1,16 0 2 A,19 o 1,22 0 1,24 3 2 A,30 o 1,32 0 2 A,35 o 1,38 0 1,40 5 2 A,45 b 1,48 0 2 A,51 o 1,54 0 1,56 5 1 A,58 b 1,59 o 1,60 x,61 5 1,62 4 1,63 <0 1' },
  funk: { 2: '0 l 1 A,1 o 1 p,4 o 1 p,9 o 1 p,12 o 1 p,16 l 1 A,17 o 1 p,20 o 1 p,25 o 1 p,30 3 1,32 l 1 A,33 o 1 p,36 o 1 p,41 o 1 p,44 o 1 p,48 l 1 A,49 o 1 p,52 o 1 p,56 l 1 A,57 o 1 p,58 x,59 5 1,60 o 1 p,61 b 1,62 5 1,63 <0 1' },
  italo: { 0: '0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 5 1 A,25 5 1 5,26 o 1,27 o 1 5,28 3 1 A,29 3 1 5,30 o 1,31 <0 1' },
  one: { 2: '0 l 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 l 2 A,18 o 1,22 o 1,24 l 1,25 0 1,26 o 1,27 0 1,28 l 1,29 5 1,30 o 1,31 <0 1' },
  moog: { 0: '0 0 2 A,2 o 2,4 5 2,6 b 2,8 0 2 A,10 o 2,12 5 2,14 b 2,16 0 2 A,18 o 2,20 5 2,22 b 2,24 4 2 A,26 5 2,28 b 2,30 o 2 /' },
  offbeat: { 11: '2 o 2 A,6 o 2,10 0 2,14 o 2,18 o 2 A,22 o 2,26 5 2,30 o 2,34 o 2 A,38 o 2,42 0 2,46 o 2,50 o 2 A,54 b 2,58 5 2,62 o 2' },
  dub: { 4: '0 0 4 A,4 x,6 0 1 q,8 o 2 p,11 x,12 0 2,14 x,16 0 4 A,20 x,22 0 1 q,24 5 2,27 x,28 b 2,30 x,32 0 4 A,36 x,38 0 1 q,40 o 2 p,43 x,44 0 2,46 x,48 0 4 A,52 x,54 0 1 q,56 o 1 p,57 x,58 5 1,60 b 1,61 x,62 <0 2', 5: '0 l 3 A,3 x,4 0 1,6 o 1 p,8 x,10 0 2,13 x,14 0 1 q,16 l 3 A,19 x,20 0 1,22 o 1 p,24 x,26 5 2,29 x,30 b 1 q,32 l 3 A,35 x,36 0 1,38 o 1 p,40 x,42 0 2,45 x,46 0 1 q,48 l 3 A,51 x,52 0 1,54 o 1 p,56 x,57 0 1,58 5 1,59 x,60 b 1,61 o 1,62 <0 2' },
  after: { 3: '0 0 1 A,1 o 1 A,4 0 1 A,5 o 1 A,8 0 1 A,9 o 1 A,12 0 1 A,13 o 1 A,16 0 1 A,17 o 1 A,20 0 1 A,21 o 1 A,24 0 1 A,25 o 1 A,28 0 1 A,29 5 1 A,32 0 1 A,33 o 1 A,36 0 1 A,37 o 1 A,40 0 1 A,41 o 1 A,44 0 1 A,45 o 1 A,48 5 1,49 o 1 A,52 5 1,53 o 1 A,56 b 1,57 5 1 A,60 o 1,61 5 1 A,63 <0 1 q' },
  bounce: { 1: '2 0 1 A,3 o 1 6,6 0 1 A,7 o 1 6,10 0 1 A,11 o 1 6,14 5 1 A,15 b 1 6,18 0 1 A,19 o 1 6,22 0 1 A,23 o 1 6,26 3 1 A,27 o 1 6,30 5 1 A,31 o 1 6,34 0 1 A,35 o 1 6,38 0 1 A,39 o 1 6,42 0 1 A,43 o 1 6,46 5 1 A,47 b 1 6,50 0 1 A,51 o 1 6,54 0 1 A,55 o 1 6,58 5 1 A,59 o 1 6,62 b 1 A,63 <0 1 q', 3: '1 0 1,2 o 1 A,3 0 1 6,5 5 1,6 o 1 A,7 5 1 6,9 0 1,10 o 1 A,11 0 1 6,13 b 1,14 o 1 A,15 b 1 6,17 0 1,18 o 1 A,19 0 1 6,21 5 1,22 o 1 A,23 5 1 6,25 3 1,26 o 1 A,27 3 1 6,29 4 1,30 o 1 A,31 4 1 6,33 0 1,34 o 1 A,35 0 1 6,37 5 1,38 o 1 A,39 5 1 6,41 0 1,42 o 1 A,43 0 1 6,45 b 1,46 o 1 A,47 b 1 6,49 0 1,50 o 1 A,51 0 1 6,53 5 1,54 o 1 A,55 5 1 6,57 b 1,58 o 1 A,59 b 1 6,61 5 1,62 o 1 A,63 <0 1 q' }
};
const TN_SIDE = {
  drums: v => (v ? 'CALIBRATED' : 'OLD POCKET'),
  curate: v => (v ? 'CURATION ON' : 'CURATION OFF'),
  quota: v => (v ? 'MELODY KEPT' : 'NO GUARANTEE'),
  levels: v => (v ? 'LEVELS ON' : 'LEVELS OFF'),
  wgate: v => (v ? 'WORLD VOTES' : 'NO WORLD VOTE'),
  appr: v => (v ? 'APPROACHES ON' : 'APPROACHES OFF'),
  bar8: v => (v ? 'DOUBLE APPROACH' : 'PLAIN ENDING'),
  cf2live: v => (v ? 'FIXED' : 'OLD WAY'),
  ffloor: v => (v ? 'WORLD WEIGHTS' : 'OLD DEAL'),
  fill: v => (v ? 'TOM FILL' : 'OLD ROLL'),
  cabasa: v => (v ? 'SHAKER' : 'COWBELL'),
  arp: v => (v ? 'NEW CELLS' : 'OLD CLIMB'),
  xform: v => (v ? 'NEW VOCABULARY' : 'CLASSICS ONLY'),
  str: v => (v ? 'WRITTEN LINE' : 'OLD STUB'),
  strdeal: v => (v ? 'WORLD WEIGHTS' : 'OLD DEALER'),
  percw: v => (v ? 'CORPUS WEIGHTS' : 'OLD DEAL'),
  strw: v => (v ? 'CORPUS WEIGHTS' : 'OLD WEIGHTS'),
  prog: v => ({ stay: 'ONE CHORD', osc: 'OSCILLATE', rot: 'ROTATION' })[v],
  voice: v => ({ plain: 'PLAIN', sus2: 'SUS2', rich: 'RICH' })[v],
  lines: v => (v ? 'OLD LINE' : 'NEW LINE'),
  brass: v => (v ? 'FIXED' : 'OLD BRASS'),
  shadow: v => (v ? 'ONE PATH' : 'OLD LIVE'),
  fills21: v => (v ? 'ONE ROLL' : 'TWO ROLLS'),
  solens: v => (v ? 'LESS WASH' : 'OLD WASH')
};
const tnSide = (x, k) => TN_SIDE[x.kind](x.sides[k], x);
let TN = null;
/* every A/B flag back to the shipped behaviour; an item sets only its own flag.
   Called on every setup and on leaving the sheet (revClosed), so a flag can never
   leak into the app: the app always plays the current, rated-or-unrated build. */
/* the session's dealSeen, stashed by the first tnSetup of a visit and put back by
   tnResetAB (revClosed calls it on leaving): dealSeen is session scratch that the groove
   snapshot does NOT carry, so clearing it in tnSetup would otherwise leak out of the
   sheet and reset the dealer's anti-repeat memory for the rest of the session. */
let TN_SEEN = null;
function tnResetAB() {
  CURATE_OFF = false;
  QUOTA_OFF = false;
  DRUM_OLD = false;
  LVL_OFF = false;
  WGATE_OFF = false;
  APPR_OFF = false;
  BAR8_OLD = false;
  CF2_OLD = false;
  DRUMW_OFF = false;
  FILL_OLD = false;
  CB_OLD = false;
  ARP_OLD = false;
  XFORM_OFF = false;
  STR_OLD = false;
  PERCW_OFF = false;
  STRW_OFF = false;
  BRASS_OLD = false;
  brassApply(false);
  SHADOW_OLD = false;
  FILLACC_OLD = false;
  PROG_TASTE = null;
  VOICE_TASTE = null;
  BASS_OLD3 = false;
  SOLENS_OLD = false;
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
   snapshot. Deal-time-flag kinds (curate/quota/wgate/ffloor/arp) cache per side,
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
  if (x.kind === 'curate') CURATE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'quota') QUOTA_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'wgate') WGATE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'ffloor') DRUMW_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'arp') ARP_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'str' || x.kind === 'strdeal') STR_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'percw') PERCW_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'strw') STRW_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'shadow') SHADOW_OLD = !x.sides[TN && TN.side ? TN.side : 0]; /* GEN.lead reads it during the deal: materialise or not */
  if (x.kind === 'lines') APPR_OFF = true; /* generated approaches are a separate item; the written line is judged here */
  const cacheKey =
    x.id +
    '|' +
    (['curate', 'quota', 'wgate', 'ffloor', 'arp', 'str', 'strdeal', 'percw', 'strw', 'shadow'].includes(x.kind) ? (TN && TN.side ? TN.side : 0) : '') +
    (x.kind === 'lines' ? '|' + (TN && TN.lineIx ? TN.lineIx : 0) : '');
  const cached = x.kind !== 'levels' && x.kind !== 'fills21' && TN_CACHE[cacheKey];
  if (cached) {
    /* this item was already dealt this session: put that exact groove back */
    grooveApply({ s: cached, name: '' });
    if (x.kind === 'drums' || x.kind === 'fill')
      S.drummer = x.drum; /* the named pocket plays, whatever kit the deal picked */
  } else {
    const _tips = [bandTip, sgtHint, theoryBite];
    bandTip = sgtHint = theoryBite = () => '';
    try {
      revDeal(x.seed, PACK_BY[x.pack]);
      if (x.kind === 'drums' || x.kind === 'fill')
        S.drummer = x.drum; /* the named pocket plays, whatever kit the deal picked */
      /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
      for (let k = 1; k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
        revDeal(x.seed + k * 999, PACK_BY[x.pack]);
      /* a dealt string part can be just as sparse; the solens question needs strings to judge */
      if (x.kind === 'solens')
        for (let k = 1; k < 6 && (S.players.hstr.pat || []).filter(Boolean).length < 4; k++)
          revDeal(x.seed + (k + 5) * 999, PACK_BY[x.pack]);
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
    if (x.kind === 'xform')
      /* a flourish needs a ✨ FLOURISH run card: force runs on the judged parts, rests off,
         so the vocabulary is actually heard inside the preview loop */
      ['lead', 'hstr', 'bass', 'chank'].forEach(q => {
        const on = x.xf === 'band' ? q !== 'lead' : q === 'lead';
        S.players[q].spec = { ...(S.players[q].spec || {}), runs: on ? 1 : -1 };
      });
    if (x.kind === 'lines') {
      /* the judged part IS the bass: pin the group's card, drums + bass only */
      tdPin(x, TN && TN.lineIx ? TN.lineIx : 0);
      revKeepOnly(['drums', 'bass']);
    }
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
  if (x.kind === 'percw') revKeepOnly(['drums', 'perc']); /* the judged part isolated: percussion over drums only */
  if (x.kind === 'strw') revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  if (x.kind === 'solens') revKeepOnly(['drums', 'bass', 'hstr']); /* the judged part isolated: strings over a drums+bass bed */
  const cur = { id: x.id, pos: 0, fromBar: 0 };
  if (x.kind === 'levels' || x.kind === 'fills21') {
    /* the level section plays in the song, on this item's dealt groove */
    LVL_OFF = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: lvlPlan reads it */
    if (x.kind === 'fills21') FILLACC_OLD = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: packPlan reads it */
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
  if (x.kind === 'shadow') revKeepOnly(['drums', 'bass', 'lead']); /* the shadow is judged against its bass: drums + bass + hook only */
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
  if (x.kind === 'drums') {
    /* the whole drummer table is read live by the sequencer (feel, swing, ghosts),
       so the pocket switches on the playing groove, like-for-like */
    DRUM_OLD = !v;
  } else if (x.kind === 'curate' || x.kind === 'quota' || x.kind === 'wgate' || x.kind === 'ffloor' || x.kind === 'str' || x.kind === 'strdeal' || x.kind === 'percw' || x.kind === 'strw' || x.kind === 'shadow') {
    /* a deal-time A/B: the side is a fresh deal of the same seed with the flag set */
    TN.side = side;
    tnSetup(x);
  } else if (x.kind === 'fill') {
    /* the sequencer reads the drummer's fill name live, so the fill switches on the playing groove */
    FILL_OLD = !v;
  } else if (x.kind === 'cabasa') {
    /* cowbell() reads CB_OLD live: the same hits, the other voice */
    CB_OLD = !v;
  } else if (x.kind === 'appr') {
    /* bassApproach reads the flag live at every bar end, so the pocket switches on the playing groove */
    APPR_OFF = !v;
  } else if (x.kind === 'bar8') {
    /* both sides loop 8; the flag picks which bar-8 ending phrase8Pat builds (dropCache: its cache ignores flags) */
    S.loop8 = true;
    BAR8_OLD = !v;
    dropCache('bass');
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
  } else if (x.kind === 'solens') {
    /* strP() reads the flag when applySounds posts the ensemble depth, so the wash switches live
       on the playing groove (miCfg re-posts, the way the PATCH PREVIEW side switch did) */
    SOLENS_OLD = !v;
    if (typeof miCfg === 'function') miCfg();
  } else if (x.kind === 'lines') {
    /* BASS_OLD3 makes GEN.bass build the pinned card from its pre-batch string instead;
       re-pinning rebuilds the bass pattern from the side's string, live on the same bed */
    BASS_OLD3 = v;
    tdPin(x, TN && TN.lineIx ? TN.lineIx : 0);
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
    !['curate', 'quota', 'levels', 'wgate', 'ffloor', 'arp', 'str', 'strdeal', 'percw', 'strw', 'shadow', 'fills21'].includes(x.kind);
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
function tdText() {
  const R = tdLoad(),
    done = TODAY.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TODAY v' + VERSION + ' — ' + done.length + '/' + TODAY.length + ' rated'];
  TODAY.forEach(x => {
    const r = R[x.id] || {};
    lines.push(
      x.id +
        ' | ' +
        (r.st ? r.st + '★' : '-') +
        ' | ' +
        x.t +
        ' — ' +
        x.q +
        (r.side ? ' | heard last: ' + r.side : '') +
        (r.c ? ' | ' + r.c : '')
    );
  });
  return lines.join('\n');
}
function todaySheet() {
  ensureAudio();
  const R = tdLoad(),
    first = TODAY.findIndex(x => !(R[x.id] && R[x.id].st));
  TN = { i: first < 0 ? 0 : first, side: 0, lineIx: 0, cur: null, say: '' };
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
      done = TODAY.filter(y => R[y.id] && R[y.id].st).length,
      playing = S.playing && REV.playing === x.id,
      lineName =
        x.kind === 'lines' ? BASS_NAMES[x.cards[TN.lineIx || 0][0]] + ' ' + (x.cards[TN.lineIx || 0][1] + 1) : '',
      put = o => {
        const R2 = tdLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        tdSave(R2);
      },
      go = (d, play) => {
        const n = TN.i + d;
        if (n < 0) return;
        if (n >= TODAY.length) {
          TN.i = TODAY.length - 1;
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
      el('p', 'revcov', TN.i + 1 + ' / ' + TODAY.length + ' · ' + done + ' rated · TODAY · ' + x.g),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + (lineName ? ' · ' + lineName : '') + (r.st ? ' · ' + '★'.repeat(r.st) : ''))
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
    const sideRow = el('div', 'frow revplay tnplay');
    x.sides.forEach((v, k) => {
      const bt = btn((playing && TN.side === k ? '▶ ' : '') + tnSide(x, k), () => {
        put({ side: tnSide(x, k) });
        tnPlay(x, k);
        setTimeout(tdDraw, 200);
      });
      if (playing && TN.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(tdDraw)));
    b.append(sideRow);
    const starRow = el('div', 'frow revstars');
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
            ? 'You hear drums and bass only, so the line is the whole judgement. OLD LINE is the card before the rewrite, NEW LINE is the card now.'
            : 'Tap a side to hear it. A star moves on and plays the next.')
      )
    );
  });
}
