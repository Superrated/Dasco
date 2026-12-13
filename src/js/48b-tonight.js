/* ---------- TONIGHT TWO (dev): only the new listening Wim still has to hear ----------
   Wim, 2026-12-12: "I want TONIGHT only the new things I need to hear. Call it
   TONIGHT TWO and remove the previous TONIGHT." The first queue's 26 items were
   all rated on v1.750 and their results are exported outside the app, so this
   queue holds only the 26 unrated items: calibrated drummers, curation and
   melody-guarantee deal A/Bs, variation levels, the bass batch's world
   vote / generated approaches / LOOP 8 bar-8 ending, the engine-conflicts
   fixes, the drum-weights batch's four-floor deals / drummer fills / cabasa,
   the arp rebuild's per-world recipes vs the old climb, the Impro-Visor
   batch's flourish vocabulary, the strings batch's written
   conversational lines + world-weighted dealing, and the brass fix vs the
   pre-fix patch values. Same groove every visit,
   sides switch live while it plays; one plain question per item; stars advance
   and auto-play the next; results stay in localStorage 'dd_tonight' (the old
   ratings are left stored, just no longer shown), COPY gives plain text to
   paste back. Reuses REVIEW's owner rules: the groove you had is put back on
   leaving (revTake/revGive via revClosed), one owner of the sound. */
const TN_KEY = 'dd_tonight';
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
   with the strings batch on/off, STR_OLD), brass (the retuned brass values
   vs the pre-fix values behind BRASS_OLD, live, on an isolated bed).
   seed+pack deal the same groove every visit. Ids are stable:
   append only, saved ratings survive. */
const TONIGHT = [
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
    g: 'SONG LEVELS',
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
    g: 'SONG LEVELS',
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
  /* the strings batch: the 12 conversational cards rewritten as written lines, per-world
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
  /* the brass fix (v1.763): the VA brass family (hornens above all) kept ruining these items' grooves,
     so the retuned values ship as the default and the pre-fix values stay reachable behind BRASS_OLD */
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
  }
];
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
  brass: v => (v ? 'FIXED' : 'OLD BRASS')
};
const tnSide = (x, k) => TN_SIDE[x.kind](x.sides[k], x);
let TN = null;
const tnLoad = () => revStore(TN_KEY);
const tnSave = R => revPut(TN_KEY, R);
/* every A/B flag back to the shipped behaviour; an item sets only its own flag.
   Called on every setup and on leaving the sheet (revClosed), so a flag can never
   leak into the app: the app always plays the current, rated-or-unrated build. */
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
  BRASS_OLD = false;
  brassApply(false);
}
/* deal the item's groove and capture what the sides switch between */
function tnSetup(x) {
  tnResetAB();
  /* deal-time A/Bs: the flag must be set before the deal reads it */
  if (x.kind === 'curate') CURATE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'quota') QUOTA_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'wgate') WGATE_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'ffloor') DRUMW_OFF = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'arp') ARP_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  if (x.kind === 'str' || x.kind === 'strdeal') STR_OLD = !x.sides[TN && TN.side ? TN.side : 0];
  revDeal(x.seed, PACK_BY[x.pack]);
  if (x.kind === 'str') {
    /* pin the item's conversational style on this groove: the side (STR_OLD) is the only difference */
    const P = S.players.hstr;
    P.spec = { style: x.strStyle };
    P.mor = null;
    dropCache('hstr');
    regen('hstr');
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
  if (x.kind === 'drums' || x.kind === 'fill')
    S.drummer = x.drum; /* the named pocket plays, whatever kit the deal picked */
  /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
  for (let k = 1; k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
    revDeal(x.seed + k * 999, PACK_BY[x.pack]);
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
  if (x.kind === 'xform')
    /* a flourish needs a ✨ FLOURISH run card: force runs on the judged parts, rests off,
       so the vocabulary is actually heard inside the preview loop */
    ['lead', 'hstr', 'bass', 'chank'].forEach(q => {
      const on = x.xf === 'band' ? q !== 'lead' : q === 'lead';
      S.players[q].spec = { ...(S.players[q].spec || {}), runs: on ? 1 : -1 };
    });
  S.mode = 'walk';
  S.loop8 = false;
  S.follow = {};
  if (x.follow) S.follow = { lead: x.follow }; /* cf2-follow-off: the item's groove runs FOLLOW OFF */
  S.revOrder = null;
  S.packMoves = true;
  PL.forEach(q => (S.players[q].mute = false));
  const cur = { id: x.id, pos: 0, fromBar: 0 };
  if (x.kind === 'levels') {
    /* the level section plays in the song, on this item's dealt groove */
    LVL_OFF = !x.sides[TN && TN.side ? TN.side : 0]; /* before buildBlocks: lvlPlan reads it */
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
  } else if (x.kind === 'curate' || x.kind === 'quota' || x.kind === 'wgate' || x.kind === 'ffloor' || x.kind === 'str' || x.kind === 'strdeal') {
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
  } else if (x.kind === 'brass') {
    /* brassApply swaps the patch values in place and re-sends them (miCfg), so the side switches live */
    BRASS_OLD = !v;
    brassApply(BRASS_OLD);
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
    !['curate', 'quota', 'levels', 'wgate', 'ffloor', 'arp', 'str', 'strdeal'].includes(x.kind);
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
    if (x.kind === 'levels') {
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
function tnText() {
  const R = tnLoad(),
    done = TONIGHT.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TONIGHT TWO v' + VERSION + ' — ' + done.length + '/' + TONIGHT.length + ' rated'];
  TONIGHT.forEach(x => {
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
function tonightSheet() {
  ensureAudio();
  const R = tnLoad(),
    first = TONIGHT.findIndex(x => !(R[x.id] && R[x.id].st));
  TN = { i: first < 0 ? 0 : first, side: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, tonight: true };
  if (S.playing) revFadeStop();
  tnDraw();
}
function tnDraw() {
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = tnLoad(),
      x = TONIGHT[TN.i],
      r = R[x.id] || {},
      done = TONIGHT.filter(y => R[y.id] && R[y.id].st).length,
      playing = S.playing && REV.playing === x.id,
      put = o => {
        const R2 = tnLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        tnSave(R2);
      },
      go = (d, play) => {
        const n = TN.i + d;
        if (n < 0) return;
        if (n >= TONIGHT.length) {
          TN.i = TONIGHT.length - 1;
          TN.say = 'That was the last one. COPY RESULTS and paste it to me.';
          return revFadeStop(tnDraw);
        }
        TN.i = n;
        TN.side = 0;
        TN.cur = null;
        if (play) {
          tnPlay(TONIGHT[n], 0);
          setTimeout(tnDraw, 200);
        } else revFadeStop(tnDraw);
      };
    b.append(
      el('h2', '', '🌙 TONIGHT TWO'),
      el(
        'p',
        'revcov',
        TN.i + 1 + ' / ' + TONIGHT.length + ' · ' + done + ' rated · TONIGHT TWO · ' + x.g
      ),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + (r.st ? ' · ' + '★'.repeat(r.st) : ''))
    );
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    const sideRow = el('div', 'frow revplay tnplay');
    x.sides.forEach((v, k) => {
      const bt = btn((playing && TN.side === k ? '▶ ' : '') + tnSide(x, k), () => {
        put({ side: tnSide(x, k) });
        tnPlay(x, k);
        setTimeout(tnDraw, 200);
      });
      if (playing && TN.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(tnDraw)));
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
          revCopy(tnText(), t => {
            TN.say = t;
            tnDraw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(nav, el('p', 'revsay', TN.say || 'Tap a side to hear it. A star moves on and plays the next.'));
  });
}
