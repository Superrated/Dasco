/* ---------- TWEAK THIS: 8 knobs per part, 4 for the pattern and 4 for the sound ---------- */
const kn = (p, k, d) => (S.kn && S.kn[p] && S.kn[p][k] != null ? S.kn[p][k] : d);
const setKn = (p, k, v) => {
  S.kn = S.kn || {};
  S.kn[p] = S.kn[p] || {};
  S.kn[p][k] = v;
  /* v1.129 the level-matched knobs re-level their part at once */
  if (ctx && M[p] && M[p].gain && (k === 'att' || k === 'wow' || k === 'dbl' || k === 'pick'))
    try {
      M[p].gain.setTargetAtTime(partGain(p), ctx.currentTime, 0.05);
    } catch (e) {
      quiet(e);
    }
};
const regenKeep = p => {
  const P = S.players[p];
  P.kept = false;
  regen(p);
  if (S.qCard && S.qCard.p === p) S.qCard.dens = P.dens;
  dirty();
};
const step3 = (v, a) => a[Math.min(a.length - 1, Math.floor(v * a.length))];
/* v1.974 the chords' CHORDS row (off: the roll's chord names are the buttons) and the roll's tappable chord strip, px */
let CHORD_ROW = false;
const ROLL_CHORD_STRIP = 30;
const FILT_RANGE = {
  /* UI audit Phase 3 (2026-12-21): the bass top opens to ~5 kHz (a slap or pick bass gets its
     click back) and the drums bottom drops to ~200 Hz (filter-house underwater). The store is
     Hz (S.lpf), so old grooves keep their exact cutoff — only the dial's reach moves. Wim
     judges the new extremes in TODAY (filt-bass-top, filt-drums-bottom) */
  bass: [150, 5000],
  chank: [1200, 16000],
  hstr: [1000, 16000],
  lead: [300, 16000] /* v1.433 Wim: TAPE KEYS could not go dark enough (was 900 Hz) */,
  keys: [400, 16000],
  perc: [1200, 16000],
  drums: [200, 18000]
};
const SND_TO_MIX = { bass: 'WEIGHT', lead: 'CHORUS', chank: 'CHORUS', keys: 'TONE', hstr: 'TONE' };
let KN_MIXER = false; /* the mixer screen asks for the MIX page with FILTER in it */
/* v1.0: drums and perc have knob pages too (NOTES and MIX, 4 knobs each), like every other part */ const KPAGED = p =>
  !!SND_SHAPE[p] || p === 'drums' || p === 'perc';
/* v1.743 one FULL interface: the old two-view plumbing (VIEW/setView and the short chip list) is deleted */
function knobsFor(p) {
  /* v1.405 Wim: FILTER and LEVEL on the first page in FULL view too. NOTES page = FILTER, the two main pattern knobs, LEVEL;
     the two pattern knobs they push out move to the SOUND page (in FILTER's old place) and the MIX page (in LEVEL's old place) */
  /* v1.421 Wim: LEVEL first on the percussion's first page (NOTES = LEVEL, BUSY, CONGAS, TAMB). The COWBELL level moves to the MIX page.
     The drums keep their eight knobs: BUSY, KICK, SNARE, CLAP, GHOSTS, OPEN HATS, FILLS, HATS */
  /* UI audit Phase 2 (2026-12-21, Wim ordered the audit fixed as written): LEVEL sits LAST on every
     layer's first page, percussion included — this reverses the v1.421 perc exception above */
  if (p === 'perc' && !knobsFor.inner && !KN_MIXER) {
    const pg = S.kPg,
      cur = (pg || {})[p] || 'notes',
      page = k => {
        S.kPg = { ...(pg || {}), [p]: k };
        return knobsFor(p);
      };
    let A = [],
      C = [];
    knobsFor.inner = 1;
    try {
      A = page('notes');
      C = page('mix');
    } finally {
      S.kPg = pg;
      knobsFor.inner = 0;
    }
    const l = C.find(k => k.l === 'LEVEL') || C[C.length - 1],
      hats = A.find(k => k.l === 'COWBELL');
    if (l && cur === 'notes') return [...A.filter(k => k !== hats), l];
    if (l && cur === 'mix')
      return C.filter(k => k !== l)
        .concat(hats || [])
        .slice(0, 5);
  }
  if (SND_SHAPE[p] && !knobsFor.inner && !KN_MIXER) {
    const pg = S.kPg,
      cur = (pg || {})[p] || 'notes',
      page = k => {
        S.kPg = { ...(pg || {}), [p]: k };
        return knobsFor(p);
      };
    let A = [],
      B = [],
      C = [];
    knobsFor.inner = 1;
    try {
      /* STAGE 3: the hook's ARP TOP page is its own group (the switch + the six arp controls,
         bound to the layer's spec.arpTop) — it is not sliced from the three lists below, and
         it must be taken INSIDE this guard: page() recurses into knobsFor, and only the
         inner flag keeps that recursion out of this wrapper. */
      if (cur === 'top' && p === 'lead' && hookKind() !== 'arp') return page('top');
      A = page('notes');
      B = SND_SHAPE[p] ? page('sound') : [];
      C = page('mix');
    } finally {
      S.kPg = pg;
      knobsFor.inner = 0;
    }
    const f = B.find(k => k.l === 'FILTER') || C.find(k => k.l === 'FILTER'),
      l = C.find(k => k.l === 'LEVEL') || C[C.length - 1],
      mut = A.find(k => k.l === 'MUTATE'); /* FUN FIRST: rides the PLAY page as the fifth knob, never SOUND/MIX */
    /* v1.429 the arp has six controls: NOTES gets four of them, SOUND starts with GATE and TONES, OCTAVE goes to MIX */
    if (f && l && p === 'lead' && hookKind() === 'arp' && A.length >= 6) {
      if (cur === 'notes') return [...A.slice(0, 4), ...(mut ? [mut] : [])];
      if (cur === 'sound') return [A[4], A[5], f, ...B.filter(k => k !== f)].slice(0, 4);
      if (cur === 'mix')
        /* Phase 2 note: CHORUS rides along from B — it reached this page through the old
           SND_TO_MIX import, and the arp's sliced PATTERN page has no seat left for it */
        return B.filter(k => k.l === 'CHORUS')
          .concat(C.filter(k => k !== f && !B.includes(k)))
          .concat(A.slice(6).filter(k => k !== mut))
          .slice(0, 5);
    }
    if (f && l) {
      /* UI audit Phase 2 (2026-12-21): the pages are sorted by what the knob DOES. The v1.405
         reshuffle above pushed the pattern knobs past the second onto the SOUND and MIX pages
         (WALK and OCTAVE on MIX, VARY on PATTERN), which is how tone knobs ended up under MIX
         and pattern knobs under PATTERN-the-sound-page. Now: MAIN = FILTER, every pattern knob,
         MUTATE, LEVEL — FILTER and LEVEL stay at hand (Wim's rule, untouched) and LEVEL is last.
         PATTERN = the sound list whole, plus the guitar's RING and WAH (amp-side effects that are
         written in its pattern list). MIX = the mix list only (PUMP/GRIT, ECHO, SPACE). One
         carve-out stands: the keys' REGISTER stays on MIX — deliberate, outside this phase.
         Only the page a knob is drawn on changes; every store and value is untouched. */
      const toneA = p === 'chank' ? A.filter(k => k.l === 'RING' || k.l === 'WAH' || k.l === 'SYNC') : [],
        reg = p === 'keys' ? A.filter(k => k.l === 'REGISTER') : [],
        patA = A.filter(k => k !== mut && !toneA.includes(k) && !reg.includes(k));
      if (cur === 'notes') return [f, ...patA, ...(mut ? [mut] : []), l];
      if (cur === 'sound') return B.filter(k => k !== f).concat(toneA);
      if (cur === 'mix') return C.filter(k => k !== l && k !== f).concat(reg);
    }
  }
  const P = S.players[p],
    K = [];
  const add = (l, get, set, show) => {
    const o = { l, get, set, show };
    K.push(o);
    return o;
  };
  /* v1.483 BUSY spread over the whole dial (measured: the drums only change between 0.3 and 0.8, the percussion between 0 and 0.8) */
  const BM = { drums: [0.3, 0.8], perc: [0, 0.8] }[p] || [0, 1];
  const busy = () =>
    add(
      'BUSY',
      () => clamp((P.dens - BM[0]) / (BM[1] - BM[0]), 0, 1),
      v => {
        P.dens = BM[0] + v * (BM[1] - BM[0]);
        regenKeep(p);
      },
      v => (v < 0.35 ? 'calm' : v < 0.7 ? 'grooving' : 'busy')
    );
  const oct = () => {
    const o = add(
      'OCTAVE',
      () => (kn(p, 'oct', 0) + 1) / 2,
      v => setKn(p, 'oct', step3(v, [-1, 0, 1])),
      v => ['low', 'mid', 'high'][Math.min(2, Math.floor(v * 3))]
    );
    /* UI audit Phase 3: three states spread over a whole turn was a knob lying about itself —
       OCTAVE is a 3-way switch now (tap cycles low / mid / high; the store stays −1 / 0 / +1) */
    o.sw = [
      { v: 0, w: 'low' },
      { v: 0.5, w: 'mid' },
      { v: 1, w: 'high' }
    ];
    return o;
  };
  const len = () =>
    add(
      'NOTES',
      () => (kn(p, 'len', 1) - 0.3) / 1.3,
      v => setKn(p, 'len', 0.3 + v * 1.3),
      v => (v < 0.3 ? 'short' : v < 0.6 ? 'as made' : 'long')
    );
  /* FUN FIRST (2026-12-20): MUTATE, the happy-accidents dial (50n-mutate.js). Stored like every
     knob; 0 = as dealt, and the accidents it builds are seeded per groove, so a position you
     like plays the same accident every loop. The outer pass below lifts it into the PLAY page
     as the fifth knob (FILTER, the two pattern knobs, MUTATE, LEVEL). */
  const mutKnob = () =>
    add(
      'MUTATE',
      () => kn(p, 'mut', 0),
      v => setKn(p, 'mut', v),
      v => (v < 0.05 ? 'as dealt' : v < 0.35 ? 'a little' : v < 0.7 ? 'spicy' : 'wild')
    );
  const glide = () =>
    add(
      'GLIDE',
      () => kn(p, 'glide', 0),
      v => setKn(p, 'glide', v),
      kAmt
    );
  const lvl = (k, l) =>
    add(
      l,
      () => kn(p, k, 1) / 1.6,
      v => setKn(p, k, v * 1.6),
      kLvl
    );
  /* v1.0: three pages of 4: NOTES (what it plays), SOUND (filter first, then how the notes sound), MIX (grit, echo, level) */
  const kpg = KPAGED(p) ? (S.kPg || {})[p] || 'notes' : null;
  /* v1.0: FILTER is the first knob of the SOUND page; the knob it replaces there (SND_TO_MIX) sits on the MIX page in its place */
  /* v1.129 FILTER RANGE per layer: every position sounds usable. Guitar, strings and hook never close to a mute, and the bass filter
     works where a bass lives (150 Hz - 2.5 kHz) instead of spending most of its travel above what a bass plays */
  const FR = FILT_RANGE[p] || [250, 18000],
    toV = hz => Math.max(0, Math.min(1, Math.log(hz / FR[0]) / Math.log(FR[1] / FR[0]))),
    toHz = v => Math.round(FR[0] * Math.pow(FR[1] / FR[0], v));
  const filt = () =>
    add(
      'FILTER',
      () => toV(lpfEff(p)),
      v => {
        /* the knob sets the cutoff you actually hear (Wim, 2026-12-14: the
           filter did not close enough). lpfEff multiplies the stored Hz by
           the sound's own openness (LPMUL, up to 5.5x for the brightest
           patches) and the pack air, so storing the raw target left bright
           sounds unable to close: 300 Hz stored was ~1.6 kHz heard while
           the word under the knob said dark. Store target / multiplier. */
        const mul = ((LPMUL[p] || {})[sndId(p)] || 1) * packAir(p);
        S.lpf[p] = Math.max(40, Math.round(toHz(v) / Math.max(0.2, mul)));
        if (ctx) setLPF(p);
      },
      () => {
        /* UI audit Phase 3: five positions, five words (75% and 100% both read 'open' before) */
        const v = toV(lpfEff(p));
        return v < 0.2 ? 'dark' : v < 0.4 ? 'warm' : v < 0.6 ? 'bright' : v < 0.8 ? 'open' : 'wide open';
      }
    );
  if (kpg === 'sound') {
    /* the percussion's own sound knobs (PITCH and WIDTH, v1.136) never had a page: perc has no SND_SHAPE, so no SOUND tab
       existed and the knobs were unreachable. Its SPACE trim stays behind the MIX page's SPACE send, so no page shows
       two SPACE knobs (the drums needed the same disambiguation, see PLATE on their MIX page) */
    if (p === 'perc') {
      const T = [];
      sndKnobs(p, (l, get, set, show) => T.push({ l, get, set, show }));
      const pk = T.find(k => k.l === 'PITCH');
      if (pk) pk.steps = 9; /* this page wraps sndKnobs' add, so the semitone snap is marked here instead */
      return T.filter(k => k.l === 'PITCH' || k.l === 'WIDTH');
    }
    filt();
    sndKnobs(p, add);
    /* UI audit Phase 2 (2026-12-21): the sound list is whole again. The old SND_TO_MIX swap cut one
       tone knob (WEIGHT / TONE / CHORUS) out of this page and parked it on MIX to make room for
       FILTER; FILTER lives on MAIN now, so the knob is home with its own kind. SND_TO_MIX itself
       stays defined above — the mix build below no longer imports it either */
    return K;
  }
  /* v1.1 MOVE page (chords only): PHASER and TREMOLO for electric pianos, WAH for clavinets, each off at zero */
  if (kpg === 'move' && p === 'keys' && keysMoves()) {
    const pc = kAmt,
      mk = (id, l) =>
        add(
          l,
          () => kn(p, id, 0),
          v => {
            setKn(p, id, v);
            try {
              keysMove();
            } catch (e) {
              quiet(e);
            }
          },
          pc
        );
    if (KM_EP.has(keysKind())) {
      mk('kph', 'PHASER');
      if (!kampKnob()) mk('ktrem', 'TREMOLO');
    } else if (KM_CLAV.has(keysKind())) mk('kwah', 'WAH');
    /* CHORDS stage D: AMP (drive + tremolo in tempo, 50m-keys-fx.js) in TREMOLO's place, for the electric pianos and the pianos */
    if (kampKnob())
      add(
        'AMP',
        () => kampAmt(),
        v => {
          setKn(p, 'kamp', v);
          try {
            kfxApply();
          } catch (e) {
            quiet(e);
          }
        },
        v => (v < 0.03 ? 'clean' : v < 0.35 ? 'warm' : v < 0.65 ? 'suitcase' : v < 0.85 ? 'swinging' : 'cooking')
      );
    return K;
  }
  /* STAGE 3: ARP ON TOP (50q-arptop.js) — the hook's fourth page: the switch and the six
     arp controls as one group, bound to the LAYER's own store (spec.arpTop indices), not
     the lead knobs (those belong to the arp hook kind, which has no page here: an arp hook
     IS an arp). The page shows the focused layer — in song context with B focused, every
     value below is B's. A hook with no air says so on the switch itself ("no gaps")
     instead of switching on a silent no-op. */
  if (kpg === 'top' && p === 'lead' && hookKind() !== 'arp') {
    const P = S.players.lead,
      store = () => (P.spec && P.spec.arpTop) || null,
      vals = () => {
        const t = store();
        return t && t.v ? t.v.slice() : [2, 1, 1, 0, 0, 2];
      },
      put = t => {
        if (typeof vlTouch === 'function') vlTouch('lead'); /* an edit on a focused B layer makes B MINE */
        P.spec = { ...(P.spec || {}), arpTop: t };
        saveSoon();
      },
      air = () => arpTopAirCount(arpTopCfgOf({ v: vals() })),
      swOff = () => (air() <= 0 ? 'no gaps' : 'off');
    const sw = add(
      'ARP ON TOP',
      () => (store() && store().on ? 0.5 : 0),
      v => {
        if (v >= 0.25) {
          if (air() <= 0) {
            /* the refusal must land where the finger is: the Sergeant line alone was not
               enough — the switch's own click handler speaks the generic knob line right
               after this and overwrites it, so the tap looked unanswered (test drive,
               2026-12-22). The toast is the fixed spot and survives. */
            sgtSay('No gaps in this hook — an arp on top would have nowhere to play.');
            toast('No gaps in this hook — an arp on top would have nowhere to play.');
            return;
          }
          put({ on: 1, v: vals() });
        } else put({ on: 0, v: vals() });
      },
      () => (store() && store().on ? 'on' : swOff())
    );
    sw.sw = [
      { v: 0, w: swOff() },
      { v: 0.5, w: 'on' }
    ];
    const tk = (lab, ix, list) => {
      const o = add(
        lab,
        () => arpV(vals()[ix], list.length),
        v => {
          const nv = vals();
          nv[ix] = Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)));
          put({ on: store() && store().on ? 1 : 0, v: nv });
        },
        v => list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)))] || ''
      );
      o.steps = list.length;
      return o;
    };
    tk('ORDER', 0, ARP_ORD);
    tk('RHYTHM', 1, ARP_RHY);
    tk('RANGE', 2, ARP_RNG.map(r => r[2]));
    tk('PHRASE', 3, ARP_PHR);
    tk('GATE', 4, ARP_GATE);
    tk('TONES', 5, ARP_TONES);
    return K;
  }
  /* v1.001 FEEL: each part is dragged ahead or back in the picture itself. The knobs are SWING (it used to hide in SETTINGS), HUMAN and BAND (the whole band earlier or later together) */
  if (p === 'feel') {
    const FK = ['hat', 'sn', 'bass', 'chank', 'keys', 'perc', 'lead'];
    /* v1.751 the knobs read and move the EFFECTIVE pocket (your FEEL where you set it, the
       drummer's elsewhere), so the first drag never jumps from a hidden zero base */
    const eff = k => (S.feel && S.feel[k] != null ? S.feel[k] : drummer() ? feelMs(k) : 0); /* v1.860: what really plays */
    add(
      'SWING',
      () => clamp((swing() - 0.5) / 0.12, 0, 1),
      v => {
        S.swing = Math.round((0.5 + v * 0.12) * 100) / 100;
        S.swingSet = true; /* v1.731 manual swing wins over the pack */
      },
      () => kSwing(swing()) + ' · ' + Math.round(swing() * 100) + '%'
    );
    add(
      'HUMAN',
      () => (S.feel && S.feel.human != null ? S.feel.human : drummer() ? Math.min(0.45, drummer().human * 1.3) : 0.15),
      v => {
        S.feel = S.feel || {};
        S.feel.human = v;
      },
      v => (v < 0.05 ? 'machine' : v < 0.4 ? 'loose' : 'drunk')
    );
    add(
      'BAND',
      () => {
        const a = FK.reduce((x, k) => x + eff(k), 0) / FK.length;
        return (a + 25) / 50;
      },
      v => {
        const a = FK.reduce((x, k) => x + eff(k), 0) / FK.length,
          dl = Math.round(v * 50 - 25 - a);
        if (dl) {
          S.feel = S.feel || {};
          FK.forEach(k => {
            S.feel[k] = clamp(eff(k) + dl, -25, 25);
          });
        }
      },
      () => {
        const a = Math.round(FK.reduce((x, k) => x + eff(k), 0) / FK.length);
        return a === 0 ? 'in the middle' : a < 0 ? 'all ' + -a + ' ms ahead' : 'all ' + a + ' ms back';
      }
    );
    return K;
  }
  if (p === 'sample') {
    /* v0.206: knobs in two pages, SOUND and GROOVE */ const sk = (k, l, d, show, pg) => {
        add(
          l,
          () => smpK(k, d),
          v => {
            setKn('sample', k, v);
            if (ctx) smpApply();
          },
          show
        );
        K[K.length - 1].pg = pg;
      },
      pg = x => {
        K[K.length - 1].pg = x;
      };
    sk('filter', 'FILTER', 1, v => kWord(v, KW.filt), 'sound');
    sk('res', 'RES', 0.3, v => kWord(v, KW.res), 'sound');
    sk('ftype', 'TYPE', 0, () => smpFT()[1], 'sound');
    sk('sweep', 'SWEEP', 0, () => smpSW()[1], 'sound');
    sk('phaser', 'PHASER', 0, v => (v < 0.02 ? 'off' : v < 0.35 ? 'soft' : v < 0.7 ? 'deep' : 'jet'), 'sound');
    sk(
      'vinyl',
      'VINYL',
      0,
      v => (v < 0.02 ? 'off' : v < 0.25 ? 'crackle' : v <= 0.5 ? 'worn' : v < 0.8 ? 'gritty 12-bit' : 'crushed 8-bit'),
      'sound'
    );
    /* v1.0: CHOP is a picker with pictures now (chopGrid), REPLACES sits above the wave as a switch */
    add(
      'LENGTH',
      () => SMP_LEN.findIndex(x => x[0] === smpLen()) / (SMP_LEN.length - 1),
      v => {
        S.smpLen = SMP_LEN[Math.round(v * (SMP_LEN.length - 1))][0];
      },
      () => smpLenName().toLowerCase()
    );
    pg('groove');
    add(
      'PITCH',
      () => smpK('pitch', 0.5),
      v => setKn('sample', 'pitch', v),
      v => {
        const st = Math.round(v * 24 - 12);
        return st === 0 ? 'original' : (st > 0 ? '+' : '') + st + ' st';
      }
    );
    pg('sound'); /* v2.024 one home: everything that changes how the loop SOUNDS is on SOUND (PITCH and PUMP came from RHYTHM); RHYTHM keeps what is played */
    sk(
      'pump',
      'PUMP',
      0.5,
      v => (v <= 0.52 ? kWord(v, KW.pump) : v < 0.8 ? 'pump + squash' : 'squashed hard'),
      'sound'
    );
    return K;
  }
  if (p === 'key') {
    add(
      'TEMPO',
      () => (S.bpm - 90) / 44,
      v => {
        S.bpm = Math.round(90 + v * 44);
        S.bpmSet = true; /* your tempo: a pack pick never nudges it */
        setTempoNodes();
      },
      () => S.bpm + ' bpm'
    );
    add(
      'SWING',
      () => (swing() - 0.5) / 0.12,
      v => {
        S.swing = 0.5 + v * 0.12;
        S.swingSet = true;
      },
      () => kSwing(swing())
    );
    add(
      p === 'bass' ? 'DUCK UNDER KICK' : 'PUMP',
      () => S.pump,
      v => {
        S.pump = v;
        S.pumpSet = true;
      },
      v => kWord(v, KW.pump)
    );
    add(
      'TAPE',
      () => S.grit,
      v => {
        S.grit = v;
        setGrit();
      },
      v => kWord(v, KW.tape)
    );
    return K;
  }
  if (p === 'drums') {
    busy();
    lvl('kick', 'KICK');
    lvl('sn', 'SNARE');
    /* v1.414 Wim: one knob for the clap's length and tone. Left: short and dark, middle: as the kit made it, right: long and bright */
    add(
      'CLAP',
      () => kn('drums', 'clap', 0.5),
      v => setKn('drums', 'clap', v),
      v => (v < 0.3 ? 'short + dark' : v < 0.45 ? 'tight' : v < 0.6 ? 'as made' : v < 0.8 ? 'open' : 'long + bright')
    );
    /* v1.421 three pattern knobs next to CLAP (all read while playing): ghost snares, open hats on the offbeats, a fill every 4 or 2 bars */
    /* UI audit Phase 3 (2026-12-21): centre = as made on all three. The store is a signed amount:
       0 = the card as made, 0..1 adds more (the old meaning — old grooves sound the same),
       −1..0 takes away (the sequencer thins the card's own ghosts / open hats / groove fills).
       The dial position is (amount + 1) / 2, so as made sits in the middle of the turn */
    const ctr = (k, l, words) =>
      add(
        l,
        () => (kn('drums', k, 0) + 1) / 2,
        v => setKn('drums', k, clamp(v * 2 - 1, -1, 1)),
        v => words(v * 2 - 1)
      );
    ctr('ghost', 'GHOSTS', a =>
      a < -0.65 ? 'none' : a < -0.15 ? 'fewer' : a < 0.04 ? 'as made' : a < 0.35 ? 'a few' : a < 0.7 ? 'rolling' : 'busy ghosts'
    );
    ctr('ohat', 'OPEN HATS', a =>
      a < -0.65 ? 'none' : a < -0.15 ? 'fewer' : a < 0.04 ? 'as made' : a < 0.35 ? 'offbeats' : a < 0.7 ? 'house' : 'washy'
    );
    ctr('fills', 'FILLS', a =>
      a < -0.65 ? 'none' : a < -0.15 ? 'fewer' : a < 0.04 ? 'as made' : a < 0.35 ? 'every 8' : a < 0.7 ? 'every 4' : 'every 2'
    );
    lvl('hat', 'HATS');
  } else if (p === 'bass') {
    const sh = (k, l, d, show) =>
      add(
        l,
        () => kn(p, k, d),
        v => {
          setKn(p, k, v);
          reshape(p);
        },
        show
      );
    {
      sh('busy', 'BUSY', 0.5, v =>
        v < 0.2 ? 'sparse' : v < 0.42 ? 'calm' : v < 0.58 ? 'as made' : v < 0.8 ? 'busy' : 'very busy'
      );
      /* UI audit Phase 3: PUSH (3 states) and WALK (3 states) are switches, not knobs. A switch
         writes the middle of the old band, so its sound is one the knob could already make;
         an old groove's stored value in between keeps its exact sound and shows its band */
      const bpush = sh('push', 'PUSH', 0, v => (v < 0.05 ? 'on the beat' : v < 0.5 ? 'pushed' : 'syncopated'));
      bpush.sw = [
        { v: 0, w: 'on the beat' },
        { v: 0.25, w: 'pushed' },
        { v: 0.75, w: 'syncopated' }
      ];
      if (['evolve', 'pulse', 'held'].includes(bassStyle()))
        sh('move', 'MOVE', 0.5, v => (v < 0.25 ? 'still' : v < 0.55 ? 'drifting' : 'evolving'));
      else {
        const bw = sh('walk', 'WALK', 0, v => (v < 0.05 ? 'roots' : v < 0.5 ? 'moving' : 'walking'));
        bw.sw = [
          { v: 0, w: 'roots' },
          { v: 0.3, w: 'moving' },
          { v: 0.8, w: 'walking' }
        ];
      }
    }
    oct();
  } else if (p === 'keys') {
    const sh = (k, l, d, show) =>
      add(
        l,
        () => kn(p, k, d),
        v => {
          setKn(p, k, v);
          reshape(p);
        },
        show
      );
    sh('busy', 'BUSY', 0.5, v =>
      v < 0.2 ? 'one hit' : v < 0.42 ? 'calm' : v < 0.58 ? 'as made' : v < 0.8 ? 'comping' : 'busy'
    );
    /* UI audit Phase 3: the chords' PUSH only ever had two sounds — an ON/OFF switch now */
    const kpush = sh('push', 'PUSH', 0, v => (v < 0.05 ? 'on the beat' : 'pushed'));
    kpush.sw = [
      { v: 0, w: 'on the beat' },
      { v: 0.5, w: 'pushed' }
    ];
    sh('chop', 'CHOP', 0, v => (v < 0.05 ? 'off' : v < 0.35 ? 'doubles' : v < 0.65 ? 'triplets' : 'stutter'));
    sh('voice', 'REGISTER', 0.15, v =>
      v < 0.2 ? 'close' : v < 0.45 ? 'inversions' : v < 0.7 ? 'open' : 'high & wide'
    );
  } else if (p === 'chank') {
    busy();
    /* v1.483 NOTES: BUSY and FILLS (what it plays); RING goes to SOUND, WAH to MIX */
    /* UI audit Phase 3: the guitar's FILLS had three stops on one turn — a 3-way switch now */
    const gfl = add(
      'FILLS',
      () => kn(p, 'fills', 0.4),
      v => setKn(p, 'fills', v),
      v => (v < 0.2 ? 'off' : v < 0.6 ? 'every 8 bars' : 'every 4 bars')
    );
    gfl.sw = [
      { v: 0, w: 'off' },
      { v: 0.4, w: 'every 8 bars' },
      { v: 0.8, w: 'every 4 bars' }
    ];
    add(
      'RING',
      /* UI audit Phase 3: the store is the ring-time multiplier itself (0.4× to 4×) and stays
         untouched — only the dial's curve changes, to a log scale with the card's own ×1 in
         the centre (it sat at 17% of the turn, so 83% of the turn was longer than the card) */
      () => {
        const m = kn(p, 'ring', 1);
        return clamp(m <= 1 ? 0.5 * (1 + Math.log(m) / Math.log(2.5)) : 0.5 + 0.5 * (Math.log(m) / Math.log(4)), 0, 1);
      },
      v => {
        setKn(p, 'ring', Math.round((v <= 0.5 ? Math.pow(0.4, 1 - 2 * v) : Math.pow(4, 2 * v - 1)) * 100) / 100);
        applySounds();
      },
      v => (v < 0.2 ? 'choked' : v < 0.4 ? 'short' : v < 0.6 ? 'as made' : v < 0.8 ? 'ringing' : 'long')
    );
    /* UI audit Phase 3: the WAH knob was two controls in one (a sweep up to 55% of the turn,
       then "sync"). Split: the sweep knob (the store is the sweep amount 0..1) and a SYNC
       switch beside it (store 'wahsync'). Old grooves are mapped on load (knobV2,
       46f-grooves.js); wahSweep/wahSync in 45-sounds.js also read an un-mapped store exactly */
    add(
      'WAH',
      () => wahSweep(),
      v => {
        if (kn(p, 'wahsync', null) == null) setKn(p, 'wahsync', wahSync() ? 1 : 0);
        setKn(p, 'wah', v);
        setWah();
      },
      v => (v < 0.05 ? 'off' : 'sweep ' + Math.round(v * 100) + '%')
    );
    const wsy = add(
      'SYNC',
      () => (wahSync() ? 1 : 0),
      v => {
        setKn(p, 'wahsync', v > 0.5 ? 1 : 0);
        setWah();
      },
      v => (v > 0.5 ? 'on' : 'off')
    );
    wsy.sw = [
      { v: 0, w: 'off' },
      { v: 1, w: 'on' }
    ];
  } else if (p === 'perc') {
    busy();
    /* UI audit Phase 2 (2026-12-21): a lane knob shows only when the dealt card uses its lanes —
       CONGAS rides the high/low drum lanes, COWBELL the bell lane; a card that never plays them
       doesn't offer their levels (the stored values stay, and the knobs return with a card that
       uses the lanes). TAMB always stays: the sequencer lays a soft generated tambourine under
       every perc card, driven by that knob, so its lane is never unused. No pattern read (a card
       not dealt yet) = every knob shows, as before */
    const pu = (() => {
      const pat = (S.players.perc || {}).pat;
      if (!Array.isArray(pat)) return null;
      const u = { conga: false, cow: false };
      for (const e of pat) {
        if (!e) continue;
        if (e.hi || e.lo) u.conga = true;
        if (e.cb) u.cow = true;
      }
      return u;
    })();
    if (!pu || pu.conga) lvl('conga', 'CONGAS');
    add(
      'TAMB',
      () => kn(p, 'tamb', 0.55),
      v => setKn(p, 'tamb', v),
      v => (v < 0.03 ? 'off' : v < 0.4 ? 'soft' : v < 0.75 ? 'shaking' : 'loud')
    );
    if (!pu || pu.cow) lvl('cow', 'COWBELL');
  } else if (p === 'lead' && hookKind() === 'arp') {
    /* v1.429 the six arp controls (24-generators.js): each knob steps through its options; RHYTHM rebuilds the pattern, the rest act at once */
    const ak = (lab, k, n, cur, names, re) =>
      add(
        lab,
        () => arpV(cur(), n),
        v => {
          const was = cur();
          setKn(p, k, v);
          if (re && cur() !== was) {
            S.players.lead.kept = false;
            regen('lead');
          }
        },
        v => names[Math.max(0, Math.min(n - 1, Math.floor(v * n)))]
      );
    ak('ORDER', 'arpOrd', 9, () => ARP_ORD.indexOf(arpOrd()), ARP_ORD);
    ak(
      'RHYTHM',
      'arpRhy',
      7,
      () => ARP_RHY.indexOf(arpRate(0.5)),
      ARP_RHY.map(r => ARP_RATE_NAME[r]),
      1
    );
    ak(
      'RANGE',
      'arpRng',
      5,
      arpRngI,
      ARP_RNG.map(r => r[2])
    );
    ak('PHRASE', 'arpPhr', 4, () => ARP_PHR.indexOf(arpPhr()), ARP_PHR);
    ak('GATE', 'arpGate', 4, () => ARP_GATE.indexOf(arpGate()), ARP_GATE);
    ak('TONES', 'arpTones', 5, () => ARP_TONES.indexOf(arpTones()), ARP_TONES);
    oct();
  } else if (p === 'lead') {
    const sh = (k, l, d, show) =>
      add(
        l,
        () => kn(p, k, d),
        v => {
          setKn(p, k, v);
          reshape(p);
        },
        show
      );
    sh('busy', 'BUSY', 0.5, v => (v < 0.2 ? 'bare' : v < 0.42 ? 'calm' : v < 0.58 ? 'as made' : 'ornate'));
    /* UI audit Phase 3: the hook's PUSH is ON/OFF, and VARY (CHANGES) is a 4-way switch —
       its four stops are named modes, not an amount. Switch writes sit mid-band, as on the bass */
    const lpush = sh('push', 'PUSH', 0, v => (v < 0.05 ? 'on the beat' : 'pushed'));
    lpush.sw = [
      { v: 0, w: 'on the beat' },
      { v: 0.5, w: 'pushed' }
    ];
    const lvar = sh('vary', 'VARY', 0.3, v => (v < 0.2 ? 'repeat' : v < 0.6 ? 'answer' : v < 0.8 ? 'lift' : 'turn around'));
    lvar.sw = [
      { v: 0.1, w: 'repeat' },
      { v: 0.4, w: 'answer' },
      { v: 0.7, w: 'lift' },
      { v: 0.9, w: 'turn around' }
    ];
    oct();
  } else if (p === 'hstr') {
    /* v1.0: STYLE is a tap list now (STYLE ▾), it was 32 styles on one knob */
    add(
      'RUNS',
      () => kn(p, 'runs', 0),
      v => {
        setKn(p, 'runs', v);
        regenKeep(p);
      },
      v =>
        v < 0.15 ? 'none' : v < 0.5 ? 'one run up' : v < 0.6 ? 'longer run' : v < 0.85 ? 'two runs' : 'runs + a fall'
    );
    /* UI audit Phase 3: VOICING and MOTION are 3-way switches (three voicings, three motions);
       a switch writes the middle of the old band, the engine's own thresholds (0.33 / 0.66 for
       the voicing, 0.34 / 0.75 for the moves) are untouched */
    const svo = add(
      /* VOICING, not WIDTH (UI audit Phase 1, 2026-12-21): this knob voices the chord (close / open /
         wide + octave); WIDTH is the percussion's stereo spread. The stored knob key stays 'width'. */
      'VOICING',
      () => kn(p, 'width', 0.3),
      v => {
        setKn(p, 'width', v);
        drawRoll();
      },
      v => (v < 0.33 ? 'close' : v < 0.66 ? 'open + octave' : 'wide + octave')
    );
    svo.sw = [
      { v: 0.16, w: 'close' },
      { v: 0.5, w: 'open + octave' },
      { v: 0.83, w: 'wide + octave' }
    ];
    const smo = add(
      'MOTION',
      () => kn(p, 'motion', 0.3),
      v => setKn(p, 'motion', v),
      v => (v < 0.3 ? 'still' : v < 0.65 ? 'moving' : 'big gestures')
    );
    smo.sw = [
      { v: 0.15, w: 'still' },
      { v: 0.5, w: 'moving' },
      { v: 0.85, w: 'big gestures' }
    ];
    /* v1.0 a fourth knob: the whole section an octave down or up (a 3-way switch since Phase 3) */
    const soc = add(
      'OCTAVE',
      () => (kn(p, 'oct', 0) + 1) / 2,
      v => {
        setKn(p, 'oct', step3(v, [-1, 0, 1]));
        drawRoll();
      },
      v => ['low', 'mid', 'high'][Math.min(2, Math.floor(v * 3))]
    );
    soc.sw = [
      { v: 0, w: 'low' },
      { v: 0.5, w: 'mid' },
      { v: 1, w: 'high' }
    ];
  }
  /* FUN FIRST: MUTATE joins the pitched layers' pattern knobs (the outer pass places it) */
  if (SND_SHAPE[p]) mutKnob();
  /* the sound, for every part */
  if (kpg === 'notes') return K;
  if (kpg === 'mix') K.length = 0;
  if (kpg === 'mix' && !KN_MIXER) {
    const T = [];
    sndKnobs(p, (l, get, set, show) => T.push({ l, get, set, show }));
    /* UI audit Phase 2 (2026-12-21): the SND_TO_MIX import is gone for the five shaped parts —
       their tone knob stays on the sound page (see the 'sound' branch), and FILTER is not
       re-added here either: it lives on MAIN. Drums and percussion keep the old shape (their
       pages are composed by their own passes) */
    if (!SND_SHAPE[p]) {
      const m = T.find(
        k => k.l === SND_TO_MIX[p] || (SND_TO_MIX[p] === 'TONE' && (k.l === 'GRAIN' || k.l === 'SPARKLE'))
      );
      if (m) K.push(m);
      else filt();
    }
    /* the kit-wide pair from the drums sound list joins the MIX page (PUNCH and ROOM were unreachable before) */
    if (p === 'drums')
      ['PUNCH', 'ROOM'].forEach(l => {
        const k = T.find(x => x.l === l);
        if (k) K.push(k);
      });
  } else filt();
  /* v1.0 bass, hook, chords, strings and guitar have PUMP on their MIX page where GRIT was (GRIT stays on the mixer screen). The bass PUMP is how deep it ducks under the kick */
  if ((PUMP_OWN[p] != null || p === 'bass') && kpg === 'mix' && !KN_MIXER)
    add(
      'PUMP',
      () => kn(p, 'pump', p === 'bass' ? 0.5 : PUMP_OWN[p]),
      v => setKn(p, 'pump', v),
      v => kWord(v, KW.pump)
    );
  else
    add(
      'GRIT',
      () => gritOf(p),
      v => {
        S.pgrit[p] = v;
        if (ctx) setDrive(p);
      },
      v => kWord(v, KW.grit)
    );
  if (p === 'lead')
    add(
      'ECHO',
      () => kn(p, 'echo', 0.2),
      v => {
        setKn(p, 'echo', v);
        applySounds();
      },
      v => (v < 0.03 ? 'off' : v < 0.35 ? 'a touch' : v < 0.7 ? 'ping-pong' : 'drenched')
    );
  else if (p === 'bass')
    add(
      'ECHO',
      () => kn(p, 'echo', bassStyle() === 'moog' || bassTone() === 'seq' ? 0.5 : 0),
      v => setKn(p, 'echo', v),
      v => (v < 0.03 ? 'off' : v < 0.4 ? 'a touch' : v < 0.7 ? 'sequencer' : 'deep')
    );
  else if (p === 'keys' && !KECHO_OFF && !KN_MIXER)
    add(
      'ECHO',
      () => kechoAmt(),
      v => {
        setKn(p, 'kecho', v);
        try {
          kfxApply();
        } catch (e) {
          quiet(e);
        }
      },
      v => (v < 0.03 ? 'off' : v < 0.25 ? 'a touch' : v < 0.6 ? 'trailing' : 'dub')
    ); /* CHORDS stage D: the keys' own echo (50m-keys-fx.js); SPACE follows it */
  if (p !== 'lead' && p !== 'bass')
    add(
      /* on the drums page ROOM (the kit's own room) already sits on MIX, so the shared plate send is called PLATE there;
         on every other part it stays SPACE, where nothing else competes with the word */
      p === 'drums' ? 'PLATE' : 'SPACE',
      () => spaceOf(p),
      v => {
        S.pspace[p] = v;
        if (ctx) setSpace();
      },
      v => kWord(v, KW.space)
    );
  add(
    'LEVEL',
    /* v1.433 Wim: not low enough. -24 to +6 dB now (was -12), and all the way down is off */
    /* UI audit Phase 3 (2026-12-21): −18 to +6 dB, with 0 dB at 75% of the turn (the useful
       −12..+3 band was a small part of a −24..+6 turn, and a quarter of it read the same word).
       The store is the dB itself, so an old groove's level sounds exactly as saved; only the
       dial's position curve moves (a stored −24..−19 still plays, drawn at the bottom stop) */
    () => (kn(p, 'db', 0) <= -60 ? 0 : clamp((kn(p, 'db', 0) + 18) / 24, 0, 1)),
    v => {
      setKn(p, 'db', v < 0.02 ? -60 : Math.round(-18 + v * 24));
      if (ctx) applySounds();
    },
    /* v1.851 the word follows the dial position (knobText probes either side of it) */
    v => kDb(v < 0.02 ? -60 : Math.round(-18 + v * 24))
  );
  /* UI audit Phase 3 (2026-12-21): the hidden MORPH knob is gone — it was built for every page
     and never shown (SHOW_MORPH was false). The morph itself is untouched: a player's mor state
     still travels with the groove and patFor still blends it; only the dead knob went */
  return K;
}
const keysMoves = () => KM_EP.has(keysKind()) || KM_CLAV.has(keysKind()) || kampKnob(); /* stage D: the pianos' AMP */
/* KIT SOUND: one row per drum in the kit — TONE, SNAP and DECAY for every drum (SNAP was kick and snare only until 2026-12-20). The kick gets no tune
   knob: kickRate() already tunes it to the key. Centre on every dial is the kit as made. Entry: the KIT SOUND chip on the
   drums tweak page. The wiring lives in 41-drums.js (ksToneNode / ksSnap / ksDecay) and reads these knobs at hit time. */
function kitSoundSheet() {
  /* UI audit Phase 3: the centre word is a direction pair, not 'as made' (the rest of the app
     dropped 'as made' for direction words in v1.851; the dial's dot still marks off-centre) */
  const KW2 = {
    tone: ['deep', 'warm', 'deep ◂▸ bright', 'bright', 'hard'],
    snap: ['soft', 'round', 'soft ◂▸ click', 'snappy', 'click'],
    dec: ['cut', 'short', 'cut ◂▸ ringing', 'long', 'ringing']
  };
  const KSROWS = [
    [
      'KICK',
      [
        ['TONE', 'tone', 'kick'],
        ['SNAP', 'snap', 'kick'],
        ['DECAY', 'dec', 'kick']
      ]
    ],
    [
      'SNARE',
      [
        ['TONE', 'tone', 'sn'],
        ['SNAP', 'snap', 'sn'],
        ['DECAY', 'dec', 'sn']
      ]
    ],
    [
      'CLAP',
      [
        ['TONE', 'tone', 'clap'],
        ['SNAP', 'snap', 'clap'],
        ['DECAY', 'dec', 'clap']
      ]
    ],
    [
      'HAT',
      [
        ['TONE', 'tone', 'hat'],
        ['SNAP', 'snap', 'hat'],
        ['DECAY', 'dec', 'hat']
      ]
    ],
    [
      'OPEN HAT',
      [
        ['TONE', 'tone', 'ohat'],
        ['SNAP', 'snap', 'ohat'],
        ['DECAY', 'dec', 'ohat']
      ]
    ],
    [
      'RIM' /* RIDE OUT (2026-12-20): the rim took the ride's row; an old ride plays as made */,
      [
        ['TONE', 'tone', 'rim'],
        ['SNAP', 'snap', 'rim'],
        ['DECAY', 'dec', 'rim']
      ]
    ]
  ];
  sheet(b => {
    b.append(
      el('h2', '', 'KIT SOUND'),
      el('p', '', 'Every drum in the kit, its own character. The kick stays tuned to the key.')
    );
    KSROWS.forEach(([name, ks]) => {
      const r = el('div', 'ksrow');
      r.append(el('b', 'ksname', name));
      for (let i = 0; i < 3; i++) {
        const slot = el('div', 'ksslot'),
          k = ks[i];
        if (k) {
          const key = k[1] + '_' + k[2];
          let v = kn('drums', key, 0.5);
          const dial = el('div', 'dial ksd'),
            val = el('small', '', ''),
            dot = el('i', 'kdot');
          dot.style.display = 'none';
          const show = () => {
            dial.style.setProperty('--v', v);
            val.textContent = KW2[k[1]][Math.min(4, Math.floor(v * 5))];
            dot.style.display = Math.abs(v - 0.5) > 0.01 ? '' : 'none'; /* changed from as made */
          };
          let y0 = null,
            v0 = 0,
            lastTap = 0;
          dial.addEventListener('pointerdown', e => {
            ensureAudio();
            dial.setPointerCapture(e.pointerId);
            y0 = e.clientY;
            v0 = v;
            const now = performance.now();
            if (now - lastTap < 300) {
              v = 0.5; /* double-tap: back to as made (0.5 is every kit knob's home) */
              setKn('drums', key, v);
              show();
              saveSoon();
            }
            lastTap = now;
          });
          dial.addEventListener('pointermove', e => {
            if (y0 == null) return;
            v = clamp(v0 + (y0 - e.clientY) / 140, 0, 1);
            if (Math.abs(v - 0.5) < 0.035) v = 0.5; /* the same soft detent at as-made as the tweak pages */
            setKn('drums', key, v);
            show();
          });
          dial.addEventListener('pointerup', () => {
            y0 = null;
            saveSoon();
          });
          slot.append(dial, el('b', '', k[0]), val, dot);
          show();
        }
        r.append(slot);
      }
      b.append(r);
    });
    b.append(
      el(
        'p',
        'minehint',
        'TONE is the brightness, SNAP the attack click, DECAY how long it rings. Centre is the kit as made.'
      ),
      row(btn('DONE', closeSheet, 'gold'))
    );
  });
}
/* every knob's AS-MADE value for one part, per page: the pages are built once with the knob stores cleared, so each get()
   returns its own default (FILTER from the filter's home, LEVEL from 0 dB, SPACE from its SPACE_DEF). Player-field knobs
   (the drums/perc BUSY density, MORPH) read the card itself, so their "default" here is the card's value — no dot, and a
   double-tap leaves them where they are. Cached per part + sound; used for the changed-knob dot, the double-tap reset
   and the centre detent in drawKnobs. */
const _knobDefs = {};
function knobDefs(p) {
  let sid = '';
  try {
    sid = sndId(p);
  } catch (e) {
    quiet(e);
  }
  const ck = p + '|' + sid;
  if (_knobDefs[ck]) return _knobDefs[ck];
  const out = {},
    save = { knobs: S.knobs, lpf: S.lpf, pspace: S.pspace, pgrit: S.pgrit, kPg: S.kPg };
  try {
    S.knobs = {};
    S.lpf = {};
    S.pspace = {};
    S.pgrit = {};
    for (const pg of ['notes', 'sound', 'mix', ...(p === 'lead' ? ['top'] : [])]) {
      S.kPg = { ...(save.kPg || {}), [p]: pg };
      out[pg] = {};
      knobsFor(p)
        .filter(K => !K.hidden)
        .forEach(K => {
          try {
            out[pg][K.l] = clamp(K.get(), 0, 1);
          } catch (e) {
            quiet(e);
          }
        });
    }
  } catch (e) {
    quiet(e);
  } finally {
    S.knobs = save.knobs;
    S.lpf = save.lpf;
    S.pspace = save.pspace;
    S.pgrit = save.pgrit;
    S.kPg = save.kPg;
  }
  return (_knobDefs[ck] = out);
}
/* does any knob on this page currently sit off its as-made value? (the tab dot) */
/* the bubble reports the page's state when you land on it (Wim's tweak
   review: the loudest element on the page was the only one saying nothing
   about it). One plain sentence, only when there is state worth naming. */
function tweakStateLine(p) {
  if (!PL.includes(p)) return '';
  try {
    const bits = [];
    if (p === 'lead' && !RIDES_OLD) {
      /* STAYS / RIDES: one plain sentence, always (the hook does one or the other) */
      bits.push(
        (leadRides() ? 'the hook rides the chords: every note moves with the chord' : 'the hook stays put: the chords move under it') +
          (followModeSet('lead') ? ' (your setting)' : ' (how the card came)')
      );
    } else if (p === 'lead' || p === 'hstr') {
      const fm = followMode(p);
      if (fm)
        /* v1.833 plain words (the panel review: 'FOLLOW RESHAPE — this card's way' was jargon) */
        bits.push(
          (p === 'lead' ? 'the hook ' : 'the strings ') +
            FOLLOW_SAY[fm].replace(/\.$/, '') +
            (followModeSet(p) ? ' (your setting)' : ' (how the card came)')
        );
    }
    if (p === 'bass' && !bassFollows()) bits.push('the bass stays on the root, not the chords');
    if (p === 'lead' && typeof arpTopSpec === 'function') {
      /* STAGE 3: the arp on top, in the page's state line (both layers: the focused one) */
      const at = arpTopSpec();
      if (at && at.on) bits.push('arp on top: on');
      else if (hookKind() !== 'arp' && arpTopAirCount(arpTopCfgOf(at || {})) <= 0) bits.push('no gaps in this hook for an arp on top');
    }
    if (kn(p, 'oct', 0)) bits.push('OCTAVE ' + (kn(p, 'oct', 0) > 0 ? 'UP' : 'DOWN'));
    const lp = kn(p, 'loop', 32);
    if (lp === 33) bits.push('REPEATS 2 BARS');
    else if (lp !== 32) bits.push('REPEATS ' + ({ 16: '1 BAR', 8: '½ BAR', 4: '1 BEAT' }[lp] || 'SHORTER'));
    if (partTweaked(p)) bits.push('you have tweaks on this one — the gold dots');
    return bits.length ? 'Right now: ' + bits.join(' · ') + '.' : '';
  } catch (e) {
    quiet(e);
    return '';
  }
}
/* has the player changed this part from its card? (any knob page, a FOLLOW
   setting, a shorter REPEATS loop, a NOTES length, an old FIT) — drives the
   gold dot on the dealt card and the layer tile, so work stays visible
   outside the tweak page */
function partTweaked(p) {
  try {
    if (KPAGED(p)) {
      const defs = knobDefs(p);
      if (['notes', 'sound', 'mix', 'move', 'top'].some(pg => pageHasDiff(p, pg, defs))) return true;
    }
    const sp = (S.players[p] && S.players[p].spec) || {};
    return (
      !!followModeSet(p) ||
      kn(p, 'loop', 32) !== dealtOf(p, 'loop', 32) ||
      kn(p, 'len', 1) !== dealtOf(p, 'len', 1) ||
      kn(p, 'oct', 0) !== dealtOf(p, 'oct', 0) ||
      !!sp.fitAmt ||
      !!((S.players[p] || {}).mor)
    );
  } catch (e) {
    quiet(e);
    return false;
  }
}
function pageHasDiff(p, pg, defs) {
  const d = defs[pg];
  if (!d) return false;
  const save = S.kPg;
  try {
    S.kPg = { ...(save || {}), [p]: pg };
    return knobsFor(p).some(K => !K.hidden && d[K.l] != null && Math.abs(clamp(K.get(), 0, 1) - d[K.l]) > 0.01);
  } catch (e) {
    quiet(e);
    return false;
  } finally {
    S.kPg = save;
  }
}
/* the tweak header's small line: card title · sound — except when the title
   already ends with the sound's name (the keys cards do: 'KEEP · SQUELCH
   STAB'), where saying it twice read as a bug */
function headSoundLine(p, cur) {
  const sn = sndName(p),
    tt = cur ? dispName(cur.title) : ''; /* v1.855 the header reads the name without its database number */
  if (tt && sn && tt.split(' · ').includes(sn)) return tt;
  return (tt ? tt + ' · ' : '') + sn;
}
/* Phase 6 landscape: while the writer stands beside the knobs, the knobs' own
   redraws (tab taps, chip changes) must land in their column, not the whole box.
   refreshWalkNow owns this pointer; it is null everywhere else. */
let KNOBS_TARGET = null;
function drawKnobs(p, target) {
  try {
    markSwap();
  } catch (e) {
    quiet(e);
  }
  if (S.kPg && S.kPg[p] === 'move') S.kPg[p] = p === 'keys' ? 'sound' : 'notes'; /* v1.833 MOVE joined PATTERN (the tab then called SHAPE) */
  if (S.kPg && S.kPg[p] === 'top' && (p !== 'lead' || hookKind() === 'arp')) S.kPg[p] = 'notes'; /* STAGE 3: the ARP TOP page exists only on a melodic hook */
  const box = target || KNOBS_TARGET || $('#wknobs');
  box.textContent = '';
  if (box === $('#wknobs')) box.dataset.k = p + S.walk.step;
  const cur = S.walk.cur[p];
  const head = el('div', 'khead'),
    kt = el('div', 'kt'),
    chips = el('div', 'kchips');
  head.append(kt);
  /* part pages carry no TWEAK THIS title (Wim's tweak review): the layer chip
     above already names the page, and the roll — flex:1 on these pages —
     takes the freed height. The settings pages keep their title. */
  if (p === 'key' || p === 'feel' || p === 'sample')
    kt.append(
      el('b', '', p === 'key' ? 'GROOVE SETTINGS' : p === 'feel' ? 'THE FEEL' : 'SAMPLE IT')
    );
  kt.append(
    el(
      'small',
      '',
      p === 'sample'
        ? SMP
          ? SMP.credit
            ? 'ⓘ ' + creditLine(SMP.credit)
            : S.smp.on
              ? 'replaces ' + smpMixL() + ' · ' + CHOPS[chopIdx()][0]
              : 'sample ready, switched off'
          : 'record 2 bars of your band'
        : p === 'feel'
          ? 'drag a part ahead of the beat, or back'
          : p === 'key'
            ? nn(S.key) + ' ' + SCALES[S.scale].n + ' · tempo, swing, pump and tape'
            : p === 'hstr' && strStyleNow()
              ? STR_NAMES[strStyleNow()].toUpperCase() + ' · ' + sndName(p)
              : headSoundLine(p, cur)
    )
  );
  if (p === 'sample' && SMP && SMP.credit) {
    const sm = kt.querySelector('small');
    if (sm) {
      sm.classList.add('kcredit');
      sm.addEventListener('click', creditSheet);
    }
  }
  /* v1.1 the buttons above the roll, three looks: RE-ROLL (an action, always first), settings (name above, value below, gold when on) and lists (▾) */
  const tools = chips,
    band = PL.includes(p);
  if (band) tools.classList.add('ktools');
  /* v1.854 ONE DICE (Wim, 2026-12-15: "only one dice button in total"): 🎲 ANOTHER replaces ↻ RE-ROLL and
     🎲 LIKE THIS. A press gives either a new take of this card or a sibling card of the same kind (likeThis) — the
     dice decides — and always a real change; your own pattern only gets new takes. */
  const ownHere = S.walk.cur[p] && (S.walk.cur[p].mine || S.walk.cur[p].sub === 'yours'),
    takesHere = ROLL_EDIT.has(p) || (p === 'hstr' && STR_TAKES.has(strStyleNow()));
  if (band && (takesHere || (S.walk.cur[p] && !ownHere)))
    tools.append(
      kchip('act', '', '🎲 ANOTHER', () => {
        ensureAudio();
        anotherOne(p);
        if (!S.playing) start();
        drawKnobs(p);
      })
    );
  /* v1.833 KIT SOUND ▸ moved into the SOUND ▾ list (one sound button per panel) */
  /* UI audit Phase 2 (2026-12-21): the drums' PATTERN page also carries KIT SOUND as its own chip —
     the per-piece TONE / SNAP / DECAY sheet is the drums' sound-tab content, one tap from the page
     it belongs to instead of only inside the SOUND ▾ list */
  if (p === 'drums') {
    const kc = kchip('menu', '', 'KIT SOUND', () => {
      ensureAudio();
      kitSoundSheet();
    });
    kc.dataset.pg = 'sound';
    tools.append(kc);
  }
  if (
    p === 'lead' &&
    !(typeof hookOf === 'function' && hookOf(S.players.lead && S.players.lead.f) && hookOf(S.players.lead.f).shadow)
  )
    /* v1.633 no hum on shadow hooks */
    tools.append(
      kchip('act', '', '♪ NEW NOTES', () => {
        ensureAudio();
        hookNewNotes();
        if (!S.playing) start();
        sgtSay(gramWorld() && !GRAM_NEWNOTES_OFF ? 'A fresh line, written for your chords.' : 'Same rhythm, new notes.');
      }),
      kchip('act', '', '🎤 HUM IT', () => {
        ensureAudio();
        humSheet();
      })
    );
  /* v1.311 hum the bassline too (the same sheet as the hook's HUM IT) */
  if (p === 'bass')
    tools.append(
      kchip('act', '', '🎤 HUM IT', () => {
        ensureAudio();
        humSheet('bass');
      })
    );
  /* v1.2 FLOURISH: the runs and embellishments at phrase ends (50b-flourish.js). AUTO = the card and the sound world decide, ON = at most phrase ends, OFF = never */
  if (FL_PARTS.includes(p) && S.players[p]) {
    const F = ['AUTO', 'ON', 'OFF'],
      cur = () => {
        const r = (S.players[p].spec || {}).runs;
        return r === -1 ? 'OFF' : r ? 'ON' : 'AUTO';
      };
    const fb = kchip(
      'cyc',
      '✨ FLOURISH',
      cur(),
      () => {
        const nx = F[(F.indexOf(cur()) + 1) % 3],
          P = S.players[p];
        P.spec = { ...(P.spec || {}), runs: nx === 'ON' ? 1 : nx === 'OFF' ? -1 : 0 };
        kset(fb, nx, (P.spec.runs || 0) !== dealtOf(p, 'runs', 0));
        sgtSay(
          nx === 'ON'
            ? 'Little runs and fills at the end of most phrases.'
            : nx === 'OFF'
              ? 'No runs or fills on this part.'
              : 'Runs now and then, when the card or the style asks for them.'
        );
        saveSoon();
      },
      ((S.players[p].spec || {}).runs || 0) !== dealtOf(p, 'runs', 0)
    );
    tools.append(fb);
  }
  /* v1.2 LENGTH in one tap (the same as the LENGTH knob under SOUND): SHORT, AS MADE, LONG, HELD (notes ring into the next one) */
  if (['bass', 'keys', 'lead', 'hstr'].includes(p)) {
    const LV = [
        ['SHORT', 0.5],
        ['NORMAL', 1],
        ['LONG', 1.6],
        ['HELD', 2.5]
      ],
      ix = (v = kn(p, 'len', 1)) => {
        let b = 1;
        LV.forEach(([, x], i) => Math.abs(x - v) < Math.abs(LV[b][1] - v) && (b = i));
        return b;
      };
    const lb2 = kchip(
      'cyc',
      '↔ LENGTH',
      LV[ix()][0],
      () => {
        const n = (ix() + 1) % LV.length;
        setKn(p, 'len', LV[n][1]);
        kset(lb2, LV[n][0], n !== ix(dealtOf(p, 'len', 1)));
        sgtSay(
          [
            'Short and tight.',
            'Notes as the card made them.',
            'Longer notes.',
            'Held: every note rings into the next.'
          ][n]
        );
        saveSoon();
      },
      ix() !== ix(dealtOf(p, 'len', 1))
    );
    tools.append(lb2);
  }
  if (p === 'lead' && hookKind() !== 'arp') {
    const ab = kchip(
      'cyc',
      'CALL & ANSWER',
      S.hookAns ? 'ON' : 'OFF',
      () => {
        S.hookAns = !S.hookAns;
        dropCache('lead');
        regenKeep('lead');
        kset(ab, S.hookAns ? 'ON' : 'OFF', !!S.hookAns !== dealtOf('lead', 'ans', false));
        sgtSay(S.hookAns ? 'Bar 2 asks, bar 4 answers.' : 'The hook plays as written.');
        saveSoon();
        drawRoll();
      },
      !!S.hookAns !== dealtOf('lead', 'ans', false)
    );
    tools.append(ab);
  }
  if (p === 'lead') tools.append(followChip('lead', 'the hook'));
  if (p === 'lead') {
    /* OCTAVE chip (Wim, 2026-12-14): the hook's register was baked into the
       card — bass and keys have a register knob, the hook had none (an arp
       hook has an OCTAVE dial on MIX; this chip is the same store, on the
       chip row, for every hook). DOWN / AS MADE / UP, playback-side only. */
    const OV = [-1, 0, 1],
      ON = { '-1': 'DOWN', 0: 'AS MADE', 1: 'UP' };
    const ob = kchip(
      'cyc',
      'OCTAVE',
      ON[kn('lead', 'oct', 0)],
      () => {
        pushHist('lead');
        const nx = OV[(OV.indexOf(kn('lead', 'oct', 0)) + 1) % OV.length];
        setKn('lead', 'oct', nx);
        dropCache('lead');
        kset(ob, ON[nx], nx !== dealtOf('lead', 'oct', 0));
        sgtSay(
          nx === 1
            ? 'The hook, an octave up — brighter and lighter.'
            : nx === -1
              ? 'The hook, an octave down — mind it does not crowd the chords.'
              : 'The hook at its own height again.'
        );
        saveSoon();
        drawRoll();
      },
      kn('lead', 'oct', 0) !== dealtOf('lead', 'oct', 0)
    );
    tools.append(ob);
  }
  if (p === 'bass' || p === 'lead') {
    const LN = [32, 33, 16, 8, 4],
      NM = { 32: 'WHOLE LINE', 33: '2 BARS', 16: '1 BAR', 8: '½ BAR', 4: '1 BEAT' };
    const lb = kchip(
      'cyc',
      'REPEATS',
      NM[kn(p, 'loop', 32)],
      () => {
        pushHist(p);
        const cur = kn(p, 'loop', 32),
          nx = LN[(LN.indexOf(cur) + 1) % LN.length];
        setKn(p, 'loop', nx);
        dropCache(p);
        kset(lb, NM[nx], nx !== dealtOf(p, 'loop', 32));
        sgtSay(
          nx === 32
            ? 'Full line again.'
            : nx === 33
              ? 'The first two bars, round and round.'
              : nx === 4
                ? 'One beat, round and round. Hypnotic!'
                : 'Shorter loop. Tighter groove.'
        );
        saveSoon();
      },
      kn(p, 'loop', 32) !== dealtOf(p, 'loop', 32)
    );
    tools.append(lb);
  }
  if (p === 'keys') {
    /* v1.833 short names that fit a small phone (the panel review: '1 CHORD / …' was cut off) */
    const RT = ['EVERY BAR', 'SPLIT BAR 4', 'SPLIT 2 + 4', 'SPLIT ALL', 'EVERY 2 BARS'],
      cur = () => (S.chordRate === 2 ? 4 : S.split || 0);
    /* caption RATE (Wim, 2026-12-15): CHORDS belongs to the slot row — the two labels collided */
    const sb = kchip('cyc', 'RATE', RT[cur()], () => {
      const n = (cur() + 1) % RT.length;
      if (n === 4) {
        S.chordRate = 2;
        S.split = 0;
      } else {
        S.chordRate = 1;
        S.split = n;
      }
      kset(sb, RT[n]);
      sgtSay(
        n === 4
          ? 'Each chord holds for 2 bars. An 8-bar journey, very deep.'
          : n
            ? 'Two chords in one bar. The harmony moves faster!'
            : 'One chord per bar. Calm and hypnotic.'
      );
      dropCache('keys');
      saveSoon();
    });
    tools.append(sb);
    /* v1.737 COLOUR: one dial for the whole band's chord colour */
    {
      const cur = () => Math.max(0, COLOURS.indexOf(chordColour())),
        cc = kchip(
          'cyc',
          'COLOUR',
          COLOUR_N[COLOURS[cur()]],
          () => {
            const n = (cur() + 1) % COLOURS.length,
              P = S.players.keys;
            P.spec = P.spec || {};
            P.spec.col = COLOURS[n];
            kset(cc, COLOUR_N[COLOURS[n]], COLOURS[n] !== dealtOf('keys', 'col', COLOURS[0]));
            sgtSay(
              {
                nine: 'Colour: soft 9ths everywhere. The deep-house blanket.',
                seven: 'Colour: plain 7ths. Tighter, more soul.',
                triad: 'Colour: plain triads, whole band. Bright and funky, like the records.',
                six: 'Colour: 6/9 chords. Sunny, open, classic disco.',
                thirteen: 'Colour: 13ths. Boogie grease on every chord.',
                quartal: 'Colour: stacked fourths. Deep and floaty.',
                sus: 'Colour: sus chords. Never quite resolving.',
                spread: 'Colour: the chords spread wide, root low and colour high.'
              }[COLOURS[n]]
            );
            dropCache('keys');
            saveSoon();
            drawRoll();
          },
          COLOURS[cur()] !== dealtOf('keys', 'col', COLOURS[0])
        );
      tools.append(cc);
    }
    if (!SUSTAIN.has(keysKind()))
      tools.append(
        kchip('menu', '', 'RHYTHM', () => {
          ensureAudio();
          rhythmSheet();
        })
      );

    /* slide-ins = passing chords: the last beat slides in from a half step below, for the whole band */
    {
      const ps = kchip(
        'cyc',
        'SLIDE-INS',
        S.passing ? 'ON' : 'OFF',
        () => {
          S.passing = !S.passing;
          kset(ps, S.passing ? 'ON' : 'OFF', S.passing !== cardPass());
          sgtSay(
            S.passing
              ? rnd([
                  'Slide-ins on: the last beat slides in from a half step below.',
                  'A little chromatic slide into every new chord. Very Philly.'
                ])
              : 'No more slide-ins.'
          );
          saveSoon();
        },
        S.passing !== cardPass()
      );
      tools.append(ps);
    }
    /* v1.0 CHORD SHAPE also holds the top lines: VOICED, PARALLEL, then the four lines the top note can walk */
    {
      const SH = ['SMOOTH', 'SAME SHAPE', 'ARCHES', 'RISES', 'FALLS', 'WAVES'],
        TK = [null, null, 'arch', 'rise', 'fall', 'wave'],
        cur = () => (S.parallel ? 1 : S.keysTop ? Math.max(2, TK.indexOf(S.keysTop)) : 0);
      const pv = kchip(
        'cyc',
        'TOP NOTE',
        SH[cur()],
        () => {
          const n = (cur() + 1) % SH.length;
          S.parallel = n === 1;
          S.keysTop = TK[n];
          kset(pv, SH[n], (S.parallel ? 'par' : S.keysTop || '') !== dealtOf('keys', 'voicing', ''));
          sgtSay(
            n === 1
              ? rnd([
                  'Chord memory! One shape, slid up and down. Pure house.',
                  'Parallel chords. The same stab on every root, like an old sampler.'
                ])
              : n > 1
                ? rnd([
                    'The top note walks a little tune now. Same chords, new story.',
                    'Listen to the top of the chords: it moves.'
                  ])
                : 'Back to voiced chords: each one finds its own smooth shape.'
          );
          saveSoon();
          drawRoll();
        },
        (S.parallel ? 'par' : S.keysTop || '') !== dealtOf('keys', 'voicing', '')
      );
      tools.append(pv);
    }
    /* v1.0 ENDINGS: how a phrase ends, one chip. TURNAROUND is bar 8 (the V chord pulls back to the top); the other three are every fourth bar */
    {
      const LV = ['AS MADE', 'OCTAVE UP', 'A BREATH', 'EXTRA HIT'],
        LK = [null, 'up', 'rest', 'hit'],
        cur = () => Math.max(0, LK.indexOf(S.keysLift || null));
      const lb = kchip(
        'cyc',
        'ENDINGS',
        LV[cur()],
        () => {
          const n = (cur() + 1) % LV.length;
          S.keysLift = LK[n];
          kset(lb, LV[n], (S.keysLift || '') !== dealtOf('keys', 'lift', ''));
          sgtSay(
            n === 1
              ? 'Every fourth bar the chords jump up an octave. A little lift.'
              : n === 2
                ? 'Every fourth bar the chords take a breath on the last beat.'
                : n === 3
                  ? 'One extra hit before the last beat of every fourth bar.'
                  : 'The chords end as written. Band endings are behind the tempo button.'
          );
          saveSoon();
        },
        (S.keysLift || '') !== dealtOf('keys', 'lift', '')
      );
      tools.append(lb);
    }
    /* ROCKS OVER THE BASS (2026-12-21, 50o-keys-rock.js): the hand rocks sus4 - IV - home over the chord's root */
    {
      const RV = ['OFF', 'LAST CHORD', 'FIRST CHORD', 'EVERY CHORD'],
        RK = [null, 'last', 'first', 'all'],
        cur = () => Math.max(0, RK.indexOf(S.keysRock || null));
      const rb = kchip(
        'cyc',
        'ROCKS',
        RV[cur()],
        () => {
          const n = (cur() + 1) % RV.length;
          S.keysRock = RK[n];
          kset(rb, RV[n], (S.keysRock || '') !== dealtOf('keys', 'rock', ''));
          sgtSay(
            n === 1
              ? 'The last chord rocks: sus, the four over the bass, home. Gospel house, darling.'
              : n === 2
                ? 'The first chord rocks now: the hand leans out and comes home over the same bass note.'
                : n === 3
                  ? 'Every chord rocks over its own bass note. Church is open.'
                  : 'The chords play as the card wrote them.'
          );
          saveSoon();
        },
        (S.keysRock || '') !== dealtOf('keys', 'rock', '')
      );
      tools.append(rb);
    }
  }
  if (p === 'bass') {
    const has = chordsPicked(),
      fo = S.bassFollow !== false;
    tools.append(
      kchip(
        'cyc',
        /* one follow vocabulary (UI audit Phase 1, 2026-12-21): the chip is OVER CHORDS, its
           states STAYS / ⇅ RIDES — the hook's words since v2.034, now the bass's and guitar's too */
        'OVER CHORDS',
        !has ? 'HOME CHORD' : fo ? '⇅ RIDES' : 'STAYS',
        () => {
          if (!has) {
            sgtSay('Pick chords first. Until then the bass stays on the home chord.');
            return;
          }
          S.bassFollow = !fo;
          markSwap();
          dropCache('bass');
          sgtSay(S.bassFollow ? 'The bass rides the chords.' : 'The bass stays on the root. Hypnotic.');
          saveSoon();
          drawKnobs(p);
        },
        has && !fo /* v1.833 gold = changed by you: following the chords is the default */
      ),
      /* v1.215 ANSWERS HOOK: while the hook plays, the bass keeps only its notes on the beat; in the hook's gaps it plays its full line */
      (() => {
        const ab = kchip(
          'cyc',
          'TAKES TURNS',
          S.bassAnswer ? 'ON' : 'OFF',
          () => {
            S.bassAnswer = !S.bassAnswer;
            kset(ab, S.bassAnswer ? 'ON' : 'OFF', !!S.bassAnswer);
            sgtSay(
              S.bassAnswer
                ? 'The bass and the hook take turns: it plays in the gaps.'
                : 'The bass plays its full line again.'
            );
            saveSoon();
          },
          !!S.bassAnswer
        );
        return ab;
      })()
    );
  }
  /* GUITAR: STRUM ▾ (all strums in a list), CHORD SHAPES and WITH THE CHORDS (AMP is a knob since Phase 2) */
  if (p === 'chank') {
    tools.append(
      kchip('menu', '', 'STRUM', () => {
        ensureAudio();
        strumSheet();
      })
    );
    const shv = () => (GTR_SHAPE_N[S.gtrShape] || GTR_SHAPE_N.auto).replace(/^SHAPES: /, ''),
      vb = kchip('cyc', 'GUITAR SHAPE', shv(), () => {
        S.gtrShape = GTR_SHAPES[(GTR_SHAPES.indexOf(S.gtrShape || 'auto') + 1) % GTR_SHAPES.length];
        kset(vb, shv());
        saveSoon();
        drawRoll();
      });
    tools.append(vb);
    /* UI audit Phase 2: the AMP chip is gone — AMP is a knob on this page now (sndKnobs, beside
       DRIVE), the same control kind as the chords' AMP knob */
    {
      const fo = gtrFollows(),
        dm = S.gtrDbl ? 'dbl' : fo ? 'fol' : 'hold';
      tools.append(
        kchip(
          'cyc',
          'OVER CHORDS',
          dm === 'dbl' ? 'DOUBLES BASS' : dm === 'fol' ? '⇅ RIDES' : 'STAYS',
          () => {
            if (dm === 'fol') {
              S.gtrFollow = false;
              markSwap();
              S.gtrDbl = false;
            } else if (dm === 'hold') {
              S.gtrDbl = true;
            } else {
              S.gtrDbl = false;
              S.gtrFollow = true;
              markSwap();
            }
            sgtSay(
              S.gtrDbl
                ? rnd([
                    'The guitar plays the bass riff, up high. Boogie unison!',
                    'Guitar and bass in unison. Tight as a drum.',
                    'Doubled riff. Make sure the bass line is a good one.'
                  ])
                : S.gtrFollow
                  ? 'The guitar rides the chords.'
                  : 'The guitar stays on one chord while the others move. Hypnotic.'
            );
            saveSoon();
            drawKnobs(p);
            drawRoll();
          },
          dm !== 'fol' /* v1.833 gold = changed by you (following the chords is the default) */
        )
      );
    }
  }
  /* STRINGS: STYLE ▾ (all moves in a list); RE-ROLL (first) brings another written line for the styles that have them */
  if (p === 'hstr') {
    tools.append(
      kchip('menu', '', 'STYLE', () => {
        ensureAudio();
        strStyleSheet();
      })
    );
    const dh = kchip(
      'cyc',
      'DOUBLES HOOK',
      S.strDbl ? 'YES' : 'NO',
      () => {
        S.strDbl = !S.strDbl;
        kset(dh, S.strDbl ? 'YES' : 'NO', S.strDbl);
        sgtSay(
          S.strDbl
            ? rnd([
                'Strings in unison with the hook, an octave up. Very Philly.',
                'The strings now sing the hook with it. Big and lush.',
                'Hook and strings as one line. Classic orchestral disco.'
              ])
            : 'The strings play their own part again.'
        );
        saveSoon();
      },
      S.strDbl
    );
    tools.append(dh);
    tools.append(followChip('hstr', 'the string line'));
  }
  if (
    (p === 'keys' && keysKind() === 'brass') ||
    (p === 'hstr' && (strKind() === 'pbrsec' || strKind() === 'pbrstab')) ||
    (p === 'lead' && /brass/.test(hookTone()))
  ) {
    const fb = kchip(
      'cyc',
      'BRASS',
      S.brassFall ? 'FALLS OFF' : 'HOLDS',
      () => {
        S.brassFall = !S.brassFall;
        kset(fb, S.brassFall ? 'FALLS OFF' : 'HOLDS', S.brassFall);
        sgtSay(
          S.brassFall
            ? rnd([
                'Horn fall-offs! Each stab drops away at the end.',
                'The brass falls off the note, like a real horn section.',
                'Fall-offs on. Very 1976.'
              ])
            : 'The brass holds its notes again.'
        );
        saveSoon();
      },
      S.brassFall
    );
    tools.append(fb);
  }
  /* v1.424 the hook's FOLLOWS THE BASS button is gone: the BASS SHADOW cards (one in every hook deal when the bass has a riff) do it */
  if (p === 'lead') {
    /* v1.2 the SCALE chip (5 / 7 notes) is gone, one button less: 🎯 FIT in the writer and HUM IT keeps notes off the chords' toes now */
    const arp = hookKind() === 'arp';
    tools.append(
      kchip(
        'cyc',
        'ARP',
        arp ? 'ON' : 'OFF',
        () => {
          ensureAudio();
          toggleArp();
          sgtSay(
            hookKind() === 'arp'
              ? 'Arp on. Turn ORDER, RHYTHM, RANGE, PHRASE, GATE and TONES to make it yours.'
              : 'Back to the written hook.'
          );
          drawKnobs(p);
        },
        arp
      )
    );
    const DB = [0, 12, 7, 5, -12],
      DN = { 0: 'NO', 12: '+ OCTAVE', 7: '+ FIFTH', 5: '+ FOURTH', '-12': '+ LOW OCTAVE' },
      db = kchip(
        'cyc',
        'DOUBLED',
        DN[S.leadDbl || 0],
        () => {
          S.leadDbl = DB[(DB.indexOf(S.leadDbl || 0) + 1) % DB.length];
          kset(db, DN[S.leadDbl], (S.leadDbl || 0) !== dealtOf('lead', 'dbl', 0));
          sgtSay(
            S.leadDbl === -12
              ? 'Low octave. On piano hooks the left hand plays the root.'
              : S.leadDbl === 5
                ? 'Parallel fourths. Gritty French riff energy!'
                : S.leadDbl === 7
                  ? 'Fifths. Big and bold.'
                  : S.leadDbl === 12
                    ? 'Octaves. Fat and clear.'
                    : 'Single line. Clean.'
          );
          saveSoon();
        },
        (S.leadDbl || 0) !== dealtOf('lead', 'dbl', 0)
      );
    tools.append(db);
    const eb = kchip('cyc', 'HOOK EVERY', (S.hookEvery || 4) + ' BARS', () => {
      const e = S.hookEvery || 4;
      S.hookEvery = e === 2 ? 4 : e === 4 ? 8 : 2;
      kset(eb, S.hookEvery + ' BARS');
      sgtSay(
        S.hookEvery === 8
          ? 'Rare as a disco ball in daylight. Classy.'
          : S.hookEvery === 2
            ? 'Hook on repeat! Bold move.'
            : 'Once every 4 bars. Perfect.'
      );
      saveSoon();
    });
    tools.append(eb);
  }
  /* actions first, settings after (Wim, 2026-12-14: a dozen chips in one
     undifferentiated block is a bit much) — tap-to-do chips keep their tall
     buttons; the cyc setting chips cluster into slim one-line rows (the
     .kcyc rule in style.css) and the roll gets the height back */
  if (band)
    [...tools.children].forEach(c => {
      if (c.classList.contains('kcyc')) tools.append(c);
    });
  /* v1.833 ONE PLACE PER SETTING, AT MOST SIX ON TOP (the panel review: the hook had 12 chips,
     3 tabs and 4 knobs on one screen, and small phones lost the knobs under the bottom bar).
     The everyday chips stay above the roll; the rest move onto the tab page they belong to and
     sit above that page's knobs. Nothing is hidden behind a MORE: each tab shows its own. */
  const pgChips = [];
  if (band && KPAGED(p)) {
    const PG = TAB_CHIPS[p] || {},
      hasPg = pg => pg === 'notes' || pg === 'mix' || (pg === 'sound' && (SND_SHAPE[p] || p === 'perc' || p === 'drums'));
    [...tools.children].forEach(c => {
      const cap = c.querySelector('small') ? c.querySelector('small').textContent.trim() : '',
        pg = c.dataset.pg || PG[cap];
      if (pg && hasPg(pg)) {
        pgChips.push({ pg, el: c });
        c.remove();
      }
    });
  }
  if (band) tools.classList.add('kc' + Math.min(3, tools.children.length));
  /* v0.220: FEEL presets (ms: minus = ahead of the beat, plus = laid back) */
  if (p === 'feel') {
    const FP = [
      [
        'TIGHT',
        'On the grid. Clean and punchy.',
        { hat: 0, sn: 0, bass: 0, chank: 0, keys: 0, perc: 0, lead: 0, human: 0.05 }
      ],
      [
        'LIVE',
        'Like a live band: hats push, snare and keys sit back.',
        { hat: -4, sn: 6, bass: 3, chank: -5, keys: 5, perc: -3, lead: 4, human: 0.25 }
      ],
      [
        'LAZY',
        'Everything leans back. Lazy and heavy.',
        { hat: 2, sn: 12, bass: 8, chank: 10, keys: 8, perc: 4, lead: 8, human: 0.2 }
      ],
      [
        'PUSHED',
        'Rushing forward. Urgent, peak time.',
        { hat: -7, sn: -2, bass: -4, chank: -8, keys: -4, perc: -6, lead: -3, human: 0.15 }
      ],
      [
        'DRUNK',
        'Loose and swaying. Use with care!',
        { hat: -8, sn: 16, bass: 6, chank: -10, keys: 12, perc: -6, lead: 10, human: 0.55 }
      ]
    ];
    chips.classList.add('kfpgrid');
    FP.forEach(([n, d, v]) => {
      const on =
        S.feel && Object.entries(v).every(([k, x]) => Math.abs((S.feel[k] ?? (k === 'human' ? null : 0)) - x) < 0.01);
      const x = el('button', 'kevery kfp' + (on ? ' on' : ''), n);
      x.addEventListener('click', () => {
        S.feel = { ...(S.feel || {}), ...v };
        S.feelOff = false;
        sgtSay(n + ': ' + d);
        saveSoon();
        drawKnobs(p);
      });
      chips.append(x);
    });
    {
      const x = el('button', 'kevery kfp kfoff' + (S.feelOff ? ' on' : ''), S.feelOff ? 'WITHOUT: ON' : 'HEAR WITHOUT');
      x.addEventListener('click', () => {
        ensureAudio();
        S.feelOff = !S.feelOff;
        if (!S.playing) start();
        sgtSay(
          S.feelOff
            ? 'Dead on the grid now. Tap again to get your feel back and hear the difference.'
            : 'Your feel is back.'
        );
        drawKnobs(p);
      });
      chips.append(x);
    }
  }
  /* v1.0: ● REC MOVES (knob automation) removed: too fiddly */
  const smpRows = p === 'sample' ? smpTop(p) : null;
  if (p !== 'key' && p !== 'feel' && p !== 'sample') {
    const sb = el('button', '', 'SOUND ▾');
    sb.addEventListener('click', () => {
      ensureAudio();
      sndSheet(p);
    });
    /* UI audit Phase 8 (2026-12-22): SAVE MY SOUND beside SOUND ▾ — the sound you dialled
       (patch + sound dials) kept under MINE in SOUND ▾; see 46k-mysound.js */
    if (PL.includes(p)) {
      const mb = el('button', '', 'SAVE MY SOUND');
      mb.addEventListener('click', () => {
        ensureAudio();
        mysndSaveSheet(p);
      });
      head.append(mb);
    }
    /* UI audit Phase 2 (2026-12-21): SOUND ▾ in ONE fixed spot on every layer — top-right, next to
       the card name, as it already was on hook and answer. The v1.973 chips-seat shortcut moved it
       per layer (and hid it among the toggles), so it is gone: the head always carries it. */
    head.append(sb);
  }
  box.append(head);
  if (smpRows) smpRows.forEach(r => box.append(r));
  else if (chips.children.length) box.append(chips);
  /* v1.974 (Wim): the chord names on the roll are the chord buttons now (tap one, its sheet opens), so the CHORDS row
     is gone and the roll has its height. CHORD_ROW = true brings the row back. */
  if (p === 'keys' && CHORD_ROW) {
    const sr = el('div', 'kchips srow');
    sr.append(el('span', 'slab', 'CHORDS'));
    S.slots.forEach((ci, k) => {
      const x = el('button', 'kevery', chordName(ci));
      x.addEventListener('click', () => slotSheet(k, () => drawKnobs(p)));
      sr.append(x);
    });
    box.append(sr);
  }
  /* UI audit Phase 7 (§13/§38): on SAMPLE IT's get view with the record pick and nothing dug yet, the
     roll canvas under the buttons was an EMPTY BOX (drawSample has nothing to draw but a blank) — it is
     not built at all now; while a dig runs, the progress row in smpTop says where it is instead */
  const smpEmptyBox = p === 'sample' && smpView() === 'get' && !SMP && smpPick() === 'rec';
  if (p !== 'key' && !smpEmptyBox) {
    const rc = el('canvas');
    rc.id = 'roll';
    box.append(rc);
    lfoButton(p, rc, box); /* v1.972 FILTER LFO (46j-lfo.js) */
    if (p === 'feel') {
      rc.style.height = 'min(34vh,260px)';
      feelDrag(rc);
    }
    /* v1.303 one place to edit notes: tap the roll and the writer opens on that bar, starting from what you hear */
    /* v1.927 UI pass: on pointerdown, not click — while the groove plays the tweak page is redrawn and a tap whose press
       and release landed on two different canvases never became a click (the audit's "tapping the roll does nothing") */
    if (p !== 'feel' && MINE_W[p])
      rc.addEventListener('pointerdown', e => {
        const r = rc.getBoundingClientRect(),
          f = Math.max(0, Math.min(0.999, (e.clientX - r.left - 30) / Math.max(1, r.width - 30)));
        ensureAudio();
        /* v1.974 the chords' roll: a tap on the chord-name strip at the top picks that chord (the second half of a
           bar is its second chord when the chords change twice a bar) */
        if (p === 'keys' && !CHORD_ROW && e.clientY - r.top < ROLL_CHORD_STRIP) {
          const bar = Math.floor(f * 4),
            k = S.slots.length > 4 && f * 4 - bar >= 0.5 ? bar + 4 : bar;
          slotSheet(k, () => drawKnobs(p));
          return;
        }
        mineOpen(p);
        S.mineBar = Math.floor(f * 4);
        S.mineStep = null;
        mineSheet(p, 'write');
      });
    requestAnimationFrame(sizeRoll);
  }
  /* UI audit Phase 3: the MORPH slider row that used to be built here was never appended
     (SHOW_MORPH = false) — the whole block is gone with the hidden knob above */
  if (p === 'sample') {
    if (smpView() === 'get') return;
    if (S.smpPicking && DIG && SMP && SMP.from === 'rec') return;
    /* v2.022 the ALIGN and CUES tabs exist only for a dug record or a song file */
    if ((S.smpPage === 'align' && !smpAlignOk()) || (S.smpPage === 'cues' && !smpCuesOk())) S.smpPage = 'sound';
    box.append(smpTabs(p));
    if (S.smpPage === 'align') {
      box.append(alignPanel(p));
      return;
    }
    if (S.smpPage === 'cues') {
      box.append(cuesPanel(p));
      return;
    }
    if ((S.smpPage || 'sound') === 'tools') {
      box.append(smpTools(p));
      return;
    }
    if (S.smpPage === 'groove') {
      box.append(chopGrid(p));
      const RR = [
          [2, '8THS'],
          [1, '16THS'],
          [0.5, '32NDS']
        ],
        ri = S.smpRptRate ?? 1,
        rw = el('div', 'srow2'),
        rb = el('button', 'ksmp kgo krpt' + (S.smpRpt ? ' on' : ''), '⟲ BEAT REPEAT');
      rb.addEventListener('click', () => {
        smpRepeatGo(ri);
        rb.classList.add('on');
      });
      const rr = el('button', 'ksmp kset', RR.find(x => x[0] === ri)[1] + ' ▸');
      rr.addEventListener('click', () => {
        const i = RR.findIndex(x => x[0] === ri);
        S.smpRptRate = RR[(i + 1) % 3][0];
        drawKnobs(p);
      });
      const tw = el(
        'button',
        'ksmp kset' + (chopTurn() ? ' on' : ''),
        chopTurn() ? 'CHOP: AT THE TURN' : 'CHOP: ALWAYS'
      );
      tw.addEventListener('click', () => {
        S.kn = S.kn || {};
        S.kn.sample = { ...(S.kn.sample || {}), chopTurn: !chopTurn() };
        sgtSay(
          chopTurn()
            ? 'The loop plays straight; your chop only comes in on bars 7 and 8.'
            : 'The chop plays all the time.'
        );
        saveSoon();
        drawKnobs(p);
      });
      rw.append(tw, rb, rr);
      box.append(rw);
    }
    /* v1.0: BUILD UP removed from the sampler (song blocks have their own build settings) */ S.smpBuild = null;
  }
  /* v1.206 FEWER BUTTONS on the hook: the everyday ones stay on the page, the rest (ANSWER, REPEATS, ARP, DOUBLED, PLAYS, BRASS) live under ⋯ MORE ▾.
     The buttons themselves move into the sheet, so they work exactly as before */
  /* v1.208 the chords too (they had 8 buttons in 3 rows and the smallest note view): SLIDE-INS, VOICING and ENDINGS go under ⋯ MORE */
  /* v1.311 the bass as well: HUM IT joined, so REPEATS and ANSWERS HOOK moved under ⋯ MORE */
  /* every chip in sight (Wim, 2026-12-14): the \u22ef MORE overflow is gone \u2014
     what was behind it (OCTAVE, REPEATS, ANSWER \u2026) sits on the page like
     everything else, and the roll flexes around the extra row. */
  const tabBtns = {};
  if (KPAGED(p)) {
    const t = el('div', 'seg smptabs ktabs'),
      cur = (S.kPg || {})[p] || 'notes';
    [
      /* the first page is MAIN, not NOTES (Wim, 2026-12-14 chose the page; the
         name became MAIN in the UI audit Phase 1, 2026-12-21: PLAY is the
         transport button and one word cannot do both jobs): it holds how the
         part plays (BUSY, PUSH) plus the FILTER and LEVEL he wants always at
         hand — and NOTES belongs to the note-length chip alone now. The
         internal key stays 'notes' so saved page choices survive. */
      ['notes', 'MAIN'],
      /* the tab is PATTERN, not SOUND (Wim, 2026-12-14; renamed from SHAPE,
         2026-12-15 — SOUND ▾ beside it picks the instrument, and the two words
         were too easy to confuse): SOUND ▾ above already picks the instrument —
         this page shapes the pattern it plays. One word, one job.
         (TONE was taken: a MIX knob on keys/strings wears it.) */
      /* UI audit Phase 2 (2026-12-21): the drums get the same three tabs as everyone — their
         PATTERN page holds the kit's tone knobs and the KIT SOUND chip (the per-piece sheet) */
      ...(SND_SHAPE[p] || p === 'perc' || p === 'drums' ? [['sound', 'PATTERN']] : []),
      /* v1.833 MOVE (phaser / tremolo / wah) joined PATTERN: every panel has PLAY / PATTERN / MIX */
      ['mix', 'MIX'],
      /* STAGE 3: the hook's ARP ON TOP group gets its own page (switch + six controls);
         an arp-kind hook has no such page — it IS an arp */
      ...(p === 'lead' && hookKind() !== 'arp' ? [['top', 'ARP TOP']] : [])
    ].forEach(([k, l]) => {
      const b = btn(l, () => {
        S.kPg = { ...(S.kPg || {}), [p]: k };
        drawKnobs(p);
      });
      if (cur === k) b.classList.add('on');
      const td = el('i', 'tdot');
      td.style.display = 'none';
      b.append(td);
      tabBtns[k] = b;
      t.append(b);
    });
    box.append(t);
  }
  const grid = el('div', 'kgrid');
  const defs = KPAGED(p) ? knobDefs(p) : {},
    curPage = (S.kPg || {})[p] || 'notes',
    pageDefs = defs[curPage] || {};
  /* v1.833 the chips that live on this page, above its knobs */
  const here = pgChips.filter(c => c.pg === curPage);
  /* v1.851 the tabs stay put (Wim's tweak review: PLAY / PATTERN / MIX jumped 40px between pages, because the pages
     carry chip rows of different heights and the roll above took up the difference): every page's chip area is as
     many rows high as the fullest page's, padded with invisible buttons */
  if (pgChips.length) {
    const cnt = {};
    pgChips.forEach(c => (cnt[c.pg] = (cnt[c.pg] || 0) + 1));
    const rowsOf = n => (n ? Math.ceil(n / Math.min(3, n)) : 0),
      maxRows = Math.max(...Object.values(cnt).map(rowsOf)),
      cols = here.length ? Math.min(3, here.length) : 1,
      r = el('div', 'kchips ktools kpgrow kc' + cols);
    here.forEach(c => r.append(c.el));
    for (let n = here.length; Math.ceil(n / cols) < maxRows || n === 0; n++) {
      const f = el('button', 'kevery kcyc kfill', ' ');
      f.tabIndex = -1;
      r.append(f);
      if (n === 0 && maxRows <= 1) break;
    }
    /* 2026-12-15 a page with no chips of its own (the chords' PLAY and MIX, the bass's
       PATTERN and MIX, the hook's MIX) does not leave the band empty: it carries the
       card's own feel line (cardFeel, 46a-cards.js) over the invisible fillers, or the
       page's state line when the card has no feel to give. The fillers underneath keep
       the height, so the tabs and the knobs stay exactly where they were. */
    if (!here.length) {
      let ft = '';
      try {
        ft = cardFeel(cur) || tweakStateLine(p).replace(/^Right now: /, '');
      } catch (e) {
        quiet(e);
      }
      if (ft) r.append(el('div', 'kfeel', ft));
    }
    box.append(r);
  }
  let KL = knobsFor(p);
  /* v1.833 MOVE's knobs (phaser, tremolo, wah) on the chords' PATTERN page */
  if (p === 'keys' && curPage === 'sound' && keysMoves()) {
    const sv = S.kPg;
    S.kPg = { ...(sv || {}), keys: 'move' };
    try {
      KL = KL.concat(knobsFor('keys'));
    } finally {
      S.kPg = sv;
    }
  }
  KL.filter(
    /* v1.833 one place per setting: the NOTES chip is the note length (the same store as the
       PATTERN page's NOTES knob), the hook's OCTAVE chip is the same store as its OCTAVE dial */
    K => !((K.l === 'NOTES' && NOTE_CHIP.includes(p)) || (K.l === 'OCTAVE' && p === 'lead'))
  )
    .filter(K => !K.hidden && (p !== 'sample' || K.pg === (S.smpPage || 'sound')))
    .forEach(K => {
      /* UI audit Phase 3 (2026-12-21): a knob with 2–4 real states is a SWITCH, not a dial —
         a box showing the state, tap to step to the next, double-tap back to the card's own
         value (the same reset the dials have). K.sw lists the states as {v, w}: the value a
         state writes (the middle of the band the dial used to show) and its word. The state a
         stored value shows is the one whose word the knob's own show() gives it, so an old
         groove's in-between value keeps its sound and reads as its band */
      if (K.sw) {
        const w = el('div', 'knob sw'),
          box = el('button', 'swbox'),
          val = el('small'),
          dot = el('i', 'kdot');
        let v = clamp(K.get(), 0, 1);
        const def = pageDefs[K.l];
        const idx = () => {
          const word = K.show(v),
            i = K.sw.findIndex(s => s.w === word);
          if (i >= 0) return i;
          let bi = 0,
            bd = 9;
          K.sw.forEach((s, j) => {
            const d = Math.abs(s.v - v);
            if (d < bd) {
              bd = d;
              bi = j;
            }
          });
          return bi;
        };
        const show = () => {
          const i = idx();
          box.textContent = K.sw[i].w;
          val.textContent = K.sw.map((s, j) => (j === i ? '●' : '○')).join(' ');
          dot.style.display = def != null && Math.abs(v - def) > 0.01 ? '' : 'none';
          const tb = tabBtns[curPage];
          if (tb) tb.querySelector('.tdot').style.display = pageHasDiff(p, curPage, defs) ? '' : 'none';
        };
        if (S.lanes && S.lanes[p] && S.lanes[p][K.l]) w.classList.add('auto');
        let lastTap = 0;
        box.addEventListener('click', () => {
          ensureAudio();
          pushHist(p);
          const now = performance.now();
          if (now - lastTap < 300) K.set(def != null ? def : K.sw[0].v);
          else K.set(K.sw[(idx() + 1) % K.sw.length].v);
          lastTap = now;
          v = clamp(K.get(), 0, 1);
          recWrite(p, K.l, v);
          if (S.recMv) w.classList.add('auto');
          show();
          saveSoon();
          if (PL.includes(p)) sgtSay(knobLine(p, K.l, K.show(v)));
        });
        dot.style.display = 'none';
        w.append(box, el('b', '', KNAME[K.l] || K.l), val, dot);
        show();
        grid.append(w);
        return;
      }
      const w = el('div', 'knob'),
        dial = el('div', 'dial'),
        val = el('small'),
        dot = el('i', 'kdot');
      let v = clamp(K.get(), 0, 1);
      const def = pageDefs[K.l];
      const show = () => {
        dial.style.setProperty('--v', v);
        val.textContent = knobText(K, v);
        dot.style.display = def != null && Math.abs(v - def) > 0.01 ? '' : 'none';
        const tb = tabBtns[curPage];
        if (tb) tb.querySelector('.tdot').style.display = pageHasDiff(p, curPage, defs) ? '' : 'none';
      };
      if (S.lanes && S.lanes[p] && S.lanes[p][K.l]) w.classList.add('auto');
      let y0 = null,
        v0 = 0,
        lastTap = 0;
      dial.addEventListener('pointerdown', e => {
        ensureAudio();
        pushHist(p);
        if (typeof vlTouch === 'function') vlTouch(p); /* STAGE 1: a knob turned on a focused B layer makes B MINE */
        dial.setPointerCapture(e.pointerId);
        y0 = e.clientY;
        v0 = v;
        const now = performance.now();
        if (now - lastTap < 300) {
          /* double-tap: back to AS MADE — the knob's own default, not a blanket 0.5 (LEVEL's home is 0.75, PUSH's is 0) */
          K.set(def != null ? def : 0.5);
          v = clamp(K.get(), 0, 1);
          show();
          saveSoon();
        }
        lastTap = now;
      });
      dial.addEventListener('pointermove', e => {
        if (y0 == null) return;
        let nv = clamp(v0 + (y0 - e.clientY) / 160, 0, 1);
        if (K.steps)
          nv = Math.round(nv * (K.steps - 1)) / (K.steps - 1); /* stepped knobs land on their steps, never between */
        if (def != null && Math.abs(nv - def) < 0.035) nv = def; /* a soft detent at as-made while dragging past it */
        if (Math.abs(nv - v) < 0.004) return;
        v = nv;
        K.set(v);
        recWrite(p, K.l, v);
        if (S.recMv) w.classList.add('auto');
        show();
      });
      const up = () => {
        if (y0 == null) return;
        y0 = null;
        v = clamp(K.get(), 0, 1);
        show();
        saveSoon();
        if (PL.includes(p)) {
          const t = (K.l === 'BUSY' && bandTip(p)) || knobLine(p, K.l, K.show(v));
          sgtSay(t);
        }
      };
      dial.addEventListener('pointerup', up);
      dial.addEventListener('pointercancel', up);
      dot.style.display = 'none';
      w.append(dial, el('b', '', KNAME[K.l] || K.l), val, dot);
      show();
      grid.append(w);
    });
  box.append(grid);
  for (const [k, b] of Object.entries(tabBtns))
    b.querySelector('.tdot').style.display =
      pageHasDiff(p, k, defs) || pgChips.some(c => c.pg === k && c.el.classList.contains('on')) ? '' : 'none';
  /* FIX BATCH 3 (test drive, 2026-12-22): the dots' explanation was a toast said once per
     session — gone before it could be used, and the way back (double-tap) undiscoverable
     beside the knobs it belongs to. It stands under the knobs now, in the hint style. */
  box.append(
    el('p', 'minehint kdotline', 'A gold dot means you changed it from the card. Double-tap a knob to put it back.')
  );
}
/* v1.1 a tool button: 'act' does something now, 'cyc' is a setting (name above its value, gold when on), 'menu' opens a list */
/* v1.833 gold = changed by you: the chords card brings its own slide-ins (f.pass) */
/* v1.851 GOLD = CHANGED BY YOU, measured against the card AS DEALT (Wim's tweak review: a freshly picked
   bass said "you have tweaks on this one" and the chords showed three gold chips — all of them were how the card
   came). applyCard stores the card's own settings (dealtSnap); a chip is gold only when it differs from them. */
function dealtSnap(p) {
  const sp = (S.players[p] && S.players[p].spec) || {};
  return {
    len: kn(p, 'len', 1),
    loop: kn(p, 'loop', 32),
    oct: kn(p, 'oct', 0),
    runs: sp.runs || 0,
    col: p === 'keys' ? chordColour() : null,
    voicing: p === 'keys' ? (S.parallel ? 'par' : S.keysTop || '') : null,
    lift: p === 'keys' ? S.keysLift || '' : null,
    rock: p === 'keys' ? S.keysRock || '' : null,
    pass: p === 'keys' ? !!S.passing : null,
    dbl: p === 'lead' ? S.leadDbl || 0 : null,
    ans: p === 'lead' ? !!S.hookAns : null
  };
}
const dealtOf = (p, k, d) => {
  const x = S.dealt && S.dealt[p];
  return x && x[k] != null ? x[k] : d;
};
function cardPass() {
  if (S.dealt && S.dealt.keys) return !!S.dealt.keys.pass;
  const P = S.players && S.players.keys;
  return !!(P && P.f && P.f.pass);
}
/* v1.833 which chips live on which tab page (captions as on the chip) */
const TAB_CHIPS = {
    lead: {
      'CALL & ANSWER': 'notes',
      REPEATS: 'notes',
      'HOOK EVERY': 'notes',
      OCTAVE: 'sound',
      ARP: 'sound',
      DOUBLED: 'sound',
      BRASS: 'sound'
    },
    bass: { 'TAKES TURNS': 'notes', REPEATS: 'notes' },
    keys: { 'SLIDE-INS': 'sound', 'TOP NOTE': 'sound', ENDINGS: 'sound' }
  },
  NOTE_CHIP = ['bass', 'keys', 'lead', 'hstr'];
function kchip(kind, cap, val, fn, on) {
  const b = el('button', 'kevery k' + kind + (on ? ' on' : ''));
  if (kind === 'act') b.textContent = val;
  else if (kind === 'menu') b.textContent = val + ' ▾';
  else b.append(el('small', '', cap), el('b', '', val));
  b.addEventListener('click', fn);
  return b;
}
/* v1.737 FOLLOW chip: AS WRITTEN (the old sound) then OFF/HOME/SCALE/SNAP/CHORD, one tap each,
   Sgt. Groove says what changed so you hear the difference while it plays */
/* v1.851 plain words for what the line does over the chord changes (Wim's tweak review: RESHAPE, SNAP, SCALE) */
const FOLLOW_PLAIN = {
  off: 'ONE CHORD',
  home: 'KEY ONLY',
  scale: 'EACH SCALE',
  snap: 'LANDS ON CHORD',
  chord: 'CHORD TONES',
  reshape: 'FIXES CLASHES'
};
/* v1.851 knob names a beginner can guess (display only: lanes, defaults and saves keep the old name) */
/* WOW is not renamed any more (UI audit Phase 1, 2026-12-21): as WAH it collided with the guitar's
   real WAH — the hook knob's own name is WOW (how far the filter jumps open on each note) */
const KNAME = { LAYER: 'THICK', VARY: 'CHANGES', EVOLVE: 'DRIFT', CHOP: 'STUTTER', REGISTER: 'SPREAD' };
/* v1.851 a knob at its card's own setting said 'as made' (Wim's tweak review: it tells you nothing). It now names
   what you get either way: 'calm ◂ ▸ busy' — the words the knob itself uses a turn down and a turn up. */
function knobText(K, v) {
  let t = '';
  try {
    t = K.show(v);
  } catch (e) {
    return '';
  }
  if (t !== 'as made') return t;
  const near = dir => {
    for (let x = v + dir * 0.05; x >= -0.001 && x <= 1.001; x += dir * 0.05) {
      try {
        const w = K.show(clamp(x, 0, 1));
        if (w !== t) return w;
      } catch (e) {
        return '';
      }
    }
    return '';
  };
  const lo = near(-1).replace(/^a bit /, ''),
    hi = near(1).replace(/^a bit /, '');
  return lo && hi ? lo + ' ◂ ▸ ' + hi : lo ? '◂ ' + lo : hi ? hi + ' ▸' : t;
}
/* STAYS / RIDES chip (Wim 2026-12-21): the hook's OVER CHORDS chip shows the one of two the hook does and flips it.
   Gold = your setting (it differs from the card's own way); tapping back to the card's way clears it. */
function ridesChip() {
  const lab = () => (leadRides() ? '⇅ RIDES' : 'STAYS'),
    b = kchip(
      'cyc',
      'OVER CHORDS',
      lab(),
      () => {
        const want = !leadRides();
        if (hookOwnCard()) {
          /* a hook you wrote: the chip is the editor's STAYS / RIDES switch */
          const H = hookOf(S.players.lead.spec);
          H.auto = want ? 0 : 1;
          try {
            mineStore();
          } catch (e) {
            quiet(e);
          }
          dropCache('lead');
          regen('lead');
          kset(b, lab(), false);
          sgtSay(want ? '⇅ RIDES: every hook note moves with the chord.' : 'STAYS: the hook keeps its tune, the chords move under it.');
          saveSoon();
          drawRoll();
          return;
        }
        S.follow = S.follow || {};
        delete S.follow.lead;
        if (leadRides() !== want) S.follow.lead = want ? 'rides' : 'stays';
        kset(b, lab(), !!followModeSet('lead'));
        sgtSay(
          want
            ? '⇅ RIDES: every hook note moves with the chord, like an arp.'
            : 'STAYS: the hook keeps its tune, the chords move under it.'
        );
        dropCache('lead');
        saveSoon();
        drawRoll();
      },
      !!followModeSet('lead')
    );
  return b;
}
function followChip(p, who) {
  if (p === 'lead' && !RIDES_OLD) return ridesChip();
  const cur = () => Math.max(0, FOLLOW_MODES.indexOf(followMode(p))),
    /* the chip shows whose choice the mode is (Wim's tweak review): a mode the
       CARD brings (a riff's HOME, a melody's RESHAPE) reads plain + '· CARD';
       gold is reserved for a setting the player made */
    fromCard = () => !!followMode(p) && !followModeSet(p),
    label = () =>
      /* v1.833 no '· CARD' suffix (it pushed the word off a small phone): plain = the card's way, gold = yours */
      (FOLLOW_MODES[cur()] ? FOLLOW_PLAIN[FOLLOW_MODES[cur()]] || FOLLOW_N[FOLLOW_MODES[cur()]] : 'AS MADE') +
      (fromCard() ? '' : ''),
    b = kchip(
      'cyc',
      'OVER CHORDS',
      label(),
      () => {
        const n = (cur() + 1) % FOLLOW_MODES.length,
          mode = FOLLOW_MODES[n];
        S.follow = S.follow || {};
        if (mode) S.follow[p] = mode;
        else delete S.follow[p];
        kset(b, label(), !!followModeSet(p));
        sgtSay(
          mode
            ? 'OVER CHORDS · ' + (FOLLOW_PLAIN[mode] || FOLLOW_N[mode]) + ': ' + who + ' ' + FOLLOW_SAY[mode]
            : 'OVER CHORDS · AS MADE: ' + who + ' plays the card exactly as made.'
        );
        dropCache(p);
        saveSoon();
        drawRoll();
      },
      !!followModeSet(p)
    );
  /* hold-to-preview removed (Wim, 2026-12-14): no hold gestures. */
  return b;
}
function sgtTip(kind, p, x) {
  try {
    const L = SGT_TIPS[kind];
    if (!L) return;
    const f = typeof L === 'function' ? L(p, x) : L;
    const a = Array.isArray(f) ? f : [f];
    if (a.length) sgtSay(a[Math.floor(Math.random() * a.length)]);
  } catch (e) {
    quiet(e);
  }
}
const SGT_TIPS = {
  reroll: [
    'Same idea, new take. Keep rolling till it grooves.',
    'Fresh take, same job. Like it? Keep it.',
    'Rolled. Listen for one bar before you judge.'
  ]
};
function kset(b, val, on) {
  const x = b.querySelector('b');
  if (x) x.textContent = val;
  else b.textContent = val;
  if (on != null) b.classList.toggle('on', !!on);
}
/* a small picture of the card's rhythm: one bar per 16th */
function preview(c) {
  const pat = previewPat(c);
  const r = el('span', 'wprev');
  if (c.p === 'drums' || c.p === 'perc') {
    r.classList.add('rows');
    (c.p === 'perc'
      ? /* v1.433 one row per instrument that plays (high and low drum apart), so a sparse card still shows its rhythm */
        (R => (R.length ? R : R.concat([['HI', e => e.hi]])))(
          [
            ['HI', e => e.hi],
            ['LO', e => e.lo],
            ['BELL', e => e.cb],
            ['SHAKE', e => e.sh],
            ['TAMB', e => e.tb]
          ].filter(([, f]) => pat.slice(0, 32).some(e => e && f(e)))
        )
      : [
          ['KICK', e => e.k],
          ['SNARE', e => e.sn || e.cp || e.gh],
          ['HATS', e => e.oh || e.ch || e.ph || e.ho || e.rd]
        ]
    ).forEach(([l, f]) => {
      const row = el('span', 'wrow'),
        /* v1.433 Wim: percussion cards showed too little. Their parts are two or four bars and only bar 1 was drawn; now two bars */
        N = c.p === 'perc' ? 32 : 16;
      if (N > 16) row.classList.add('w32');
      row.append(el('small', 'wlab', l)); /* batch 2: row labels were built, never shown */
      for (let s = 0; s < N; s++) {
        const v = pat[s] ? f(pat[s]) || 0 : 0,
          i = el('i');
        i.style.opacity = v ? 0.35 + 0.65 * v : 0.1;
        if (s === 16) i.style.marginLeft = '4px';
        row.append(i);
      }
      r.append(row);
    });
    return r;
  }
  if (c.p === 'hstr') {
    const v = Array(32).fill(0);
    pat.forEach((e, s) => {
      if (!e) return;
      const h =
        e.t === 'stab'
          ? 1
          : e.t === 'hit'
            ? 0.75
            : e.t === 'trem'
              ? 0.4
              : e.t === 'swell'
                ? 0.45
                : e.t === 'ost'
                  ? 0.3 + e.c * 0.12
                  : e.t === 'fall'
                    ? 0.3
                    : e.t === 'oct'
                      ? 0.55 + 0.15 * (e.mv || 0) + (e.hi ? 0.2 : 0)
                      : e.t === 'gpad'
                        ? 0.45
                        : e.t === 'cm'
                          ? e.strong
                            ? 0.7
                            : 0.5
                          : e.t === 'drip'
                            ? 0.35 + 0.5 * (e.v || 0.8)
                            : e.i != null
                              ? clamp((e.i - 5) / 9, 0.3, 1)
                              : 0.5;
      /* v1.815 GLIDING PAD holds half a loop, COUNTER MELODY a beat or two: drawn long, so their cards are no longer blank */
      const len =
        e.t === 'gpad' ? 16 : e.t === 'cm' ? 6 : e.t === 'swell' || e.t === 'line' || e.t === 'oct' ? e.len || 1 : 1;
      for (let k = 0; k < len && s + k < 32; k++) v[s + k] = Math.max(v[s + k], h * (k ? 0.8 : 1));
    });
    v.forEach((h, s) => {
      const i = el('i');
      i.style.height = 8 + h * 92 + '%';
      i.style.opacity = h ? 1 : 0.15;
      if (s === 16) i.style.marginLeft = '4px';
      r.append(i);
    });
    return r;
  }
  if (c.p === 'lead') {
    /* v1.433 an arp card draws its real notes (the arp's own settings, the first chord), low to high; it used to grow with every note */
    let AH = null;
    if (pat.some(e => e && e.arp != null)) {
      const kk = (S.kn && S.kn.lead) || null;
      S.kn = S.kn || {};
      if (c.f && c.f.kn) S.kn.lead = { ...(kk || {}), ...c.f.kn };
      try {
        const ci = slotAt(0),
          M0 = pat.slice(0, 32).map((e, s) => (e && e.arp != null ? arpPitch(e, ci, s) : null)),
          ok = M0.filter(m => m != null),
          lo = Math.min(...ok),
          hi = Math.max(...ok);
        AH = M0.map(m => (m == null ? 0 : 0.25 + (0.75 * (m - lo)) / Math.max(1, hi - lo)));
      } catch (e) {
        quiet(e);
      } finally {
        if (kk) S.kn.lead = kk;
        else delete S.kn.lead;
      }
    }
    for (let s = 0; s < 32; s++) {
      const e = pat[s],
        i = el('i');
      const v = !e
        ? 0
        : e.c != null
          ? clamp(0.2 + e.c / 7, 0.1, 1)
          : e.i != null
            ? clamp((e.i - 5) / 14, 0.1, 1)
            : e.arp != null
              ? AH
                ? AH[s]
                : 0.5
              : e.ac != null
                ? 0.3 + e.ac / 30
                : 0.6;
      i.style.height = 8 + v * 92 + '%';
      i.style.opacity = v ? 1 : 0.15;
      if (s === 16) i.style.marginLeft = '4px';
      r.append(i);
    }
    return r;
  }
  /* v1.408 Wim: chord previews looked sparse. They showed only the first bar of a two- or four-bar part, so a chord that hits twice a bar
     showed two lonely marks. Now two bars, like the hook and strings, a held chord filling its length */
  if (c.p === 'keys') {
    const v = Array(32).fill(0);
    pat.forEach((e, s) => {
      if (!e || s >= 32) return;
      const h = 0.45 + 0.55 * (e.v ?? 1);
      for (let k = 0; k < Math.max(1, Math.round(e.len || 1)) && s + k < 32; k++)
        v[s + k] = Math.max(v[s + k], h * (k ? 0.7 : 1));
    });
    v.forEach((h, s) => {
      const i = el('i');
      i.style.height = 8 + h * 92 + '%';
      i.style.opacity = h ? 1 : 0.15;
      if (s === 16) i.style.marginLeft = '4px';
      r.append(i);
    });
    return r;
  }
  const H = { 0: 0.3, 3: 0.5, 4: 0.55, 5: 0.62, b: 0.78, o: 1, g: 0.2, 2: 0.4, 6: 0.7, l: 0.1, h: 1 };
  /* approach notes show low; held notes fill their length */
  for (let s = 0; s < 16; s++) {
    const e = pat[s],
      i = el('i');
    const v = !e
      ? 0
      : c.p === 'chank'
        ? e.k === 'R'
          ? 1
          : e.k === 'm'
            ? 0.55
            : 0.3
        : c.p === 'bass'
          ? e.ghost
            ? 0.15
            : e.ap
              ? 0.35
              : e.ln
                ? 0.7
                : H[e.tone] || 0.4
          : c.p === 'lead'
            ? e.mo != null
              ? 0.35 + 0.05 * e.mo
              : e.arp != null
                ? 0.3 + 0.2 * e.arp
                : 0.6
            : Object.keys(e).length
              ? 0.8
              : 0;
    i.style.height = 8 + v * 92 + '%';
    i.style.opacity = v ? 1 : 0.15;
    r.append(i);
  }
  return r;
}

/* v1.854 🎲 LIKE THIS — another card like the one on this part, the way Captain Melody makes "more like this":
   same family (the bass's style, the hook's kind and role, the strings' role), about as busy (notes per bar), and it
   must still fit the band (fitScore). What you set stays yours: the sound, every knob, the chords (a chord card
   keeps the progression and changes its rhythm), the drummer. One step of UNDO on the roll takes it back.
   A card shown in the last few presses is skipped, so pressing again keeps finding new ones. */
function likeFam(p, c) {
  try {
    if (p === 'bass') return (c.f && c.f.style) || '';
    if (p === 'lead') {
      const H = c.f && c.f.hook != null ? hookOf(c.f) : null;
      return ((c.f && c.f.kind) || '') + '|' + ((H && H.r) || '');
    }
    if (p === 'hstr') return strRole(c) || '';
  } catch (e) {
    quiet(e);
  }
  return '';
}
const likeDens = pat => (pat && pat.length ? pat.filter(Boolean).length / Math.max(1, pat.length / 16) : 0);
function likeCands(p, n) {
  const P = S.players[p],
    cur = S.walk.cur[p] || { p, f: P.spec || {} },
    curSig = JSON.stringify(P.pat || []),
    d0 = likeDens(P.pat),
    f0 = likeFam(p, { p, f: P.spec || {}, title: cur.title, sub: cur.sub }),
    seen = ((S.likeSeen = S.likeSeen || {})[p] = S.likeSeen[p] || []),
    out = [];
  for (let k = 0; k < (n || 36); k++) {
    let c;
    try {
      c = card(p, k >= 24);
    } catch (e) {
      continue;
    }
    if (!c || c.mine || c.mem || !c.f) continue;
    if (p === 'keys') {
      c.f.chords = S.slots.slice();
      c.f.rate = S.chordRate || 1;
      c.f.slash = (S.slotBass || [null, null, null, null]).slice();
    }
    let pv;
    try {
      pv = previewPat(c);
    } catch (e) {
      continue;
    }
    const sig = JSON.stringify(pv || []);
    if (sig === curSig || seen.includes(sig) || (cur.title && c.title === cur.title)) continue;
    const same = f0 && likeFam(p, c) === f0 ? 1 : 0,
      dd = Math.abs(likeDens(pv) - d0) / Math.max(1, d0);
    let fit = 0;
    try {
      fit = fitScore(c, pv);
    } catch (e) {
      quiet(e);
    }
    c._like = same - dd + 0.5 * fit + Math.random() * 0.1;
    c._same = same;
    c._sig = sig;
    out.push(c);
  }
  /* the family is a rule, not a preference, whenever the deal has a card of it */
  const fam = out.filter(c => c._same);
  return (fam.length ? fam : out).sort((a, b) => b._like - a._like);
}
function likeThis(p) {
  const P = S.players[p];
  if (!P) return null;
  const before = JSON.stringify(P.pat || []),
    seen = ((S.likeSeen = S.likeSeen || {})[p] = S.likeSeen[p] || []),
    keep = {
      kn: JSON.parse(JSON.stringify((S.kn && S.kn[p]) || {})),
      dealt: S.dealt && S.dealt[p],
      drummer: S.drummer,
      swing: S.swing
    },
    snap0 = snapPart(p),
    cands = likeCands(p).slice(0, 8);
  pushHist(p);
  for (const c of cands) {
    try {
      c.snd = sndId(p); /* the sound you have stays */
    } catch (e) {
      quiet(e);
    }
    if (p === 'drums') c.drummer = S.drummer;
    const tips = [bandTip, sgtHint, theoryBite];
    bandTip = sgtHint = theoryBite = () => '';
    try {
      applyCard(c);
    } finally {
      [bandTip, sgtHint, theoryBite] = tips;
    }
    S.kn = S.kn || {};
    S.kn[p] = JSON.parse(JSON.stringify(keep.kn)); /* your knobs, not the new card's */
    if (keep.dealt) (S.dealt = S.dealt || {})[p] = keep.dealt; /* gold still means "changed from the card you dealt" */
    if (p === 'drums') {
      S.drummer = keep.drummer;
      S.swing = keep.swing;
    }
    dropCache(p);
    regen(p);
    const now = JSON.stringify(P.pat || []);
    if (now !== before && !seen.includes(now)) {
      S.likeSeen[p] = [before, now, ...seen].slice(0, 10);
      dirty();
      saveSoon();
      try {
        drawRoll();
      } catch (e) {
        quiet(e);
      }
      sgtSay('Another like this: ' + dispName(c.title).charAt(0) + dispName(c.title).slice(1).toLowerCase() + '. UNDO goes back.');
      return c;
    }
    restorePart(p, snap0); /* it sounded the same: try the next */
  }
  if (S.hist[p] && S.hist[p].length) S.hist[p].pop();
  restorePart(p, snap0);
  return null;
}
/* v1.854 the one dice on the tweak page: a new take of this card, or a sibling card (likeThis) — whichever the dice
   picks first, the other if that one changes nothing. A take that changes nothing leaves no UNDO step behind. */
function anotherOne(p) {
  const P = S.players[p];
  if (!P) return;
  const cur = S.walk.cur[p],
    own = cur && (cur.mine || cur.sub === 'yours'),
    takes = ROLL_EDIT.has(p) || (p === 'hstr' && STR_TAKES.has(strStyleNow())),
    sig = () => JSON.stringify(P.pat || null);
  const newTake = () => {
    const before = sig(),
      h0 = (S.hist[p] || []).length;
    if (p === 'hstr') {
      pushHist('hstr');
      P.rs = rint();
      P.mor = null;
      dropCache('hstr');
      regenKeep('hstr');
      saveSoon();
      drawRoll();
    } else reRoll(p);
    if (sig() !== before) {
      sgtTip('reroll', p);
      return true;
    }
    if ((S.hist[p] || []).length > h0) S.hist[p].pop();
    return false;
  };
  const sibling = () => !own && !!likeThis(p);
  const first = takes && (own || Math.random() < 0.5) ? newTake : sibling,
    second = first === newTake ? sibling : takes ? newTake : () => false;
  if (first() || second()) return;
  sgtSay(own ? 'Same take — this pattern has one shape.' : 'Nothing else like this right now.');
}
