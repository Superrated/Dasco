/* ---------- SOUND KNOBS (v0.166): ATTACK, LENGTH, TONE and EVOLVE for bass, chords, guitar, hook and strings ----------
   ATTACK: from a hard hit to a slow swell. Bass, hook, chords and guitar swell on their own channel; strings get it per note.
   LENGTH: how long notes ring (bass and hook use the LENGTH they always had; chords and strings scale their note length).
   TONE:   a tilt per part (darker and rounder <-> brighter and sharper); strings change their bowing brightness instead.
   EVOLVE: the sound moves on its own: breathe (slowly up and down over 4 bars), open up (brighter through each block),
           wander (slow random drift). It moves the part's filter, so it works with every sound.
   PACK STORIES: on top of that, the pack slowly changes the sound across the whole song (see PACK_STORY). */
const SND_SHAPE = { bass: 1, lead: 1, keys: 1, hstr: 1, chank: 1 };
const EVO_MODES = ['off', 'breathe', 'open up', 'wander'];
const TONE_WORDS = {
  bass: ['round', 'snappy'],
  lead: ['smooth', 'wild'],
  keys: ['mellow', 'bright'],
  chank: ['warm', 'spiky'],
  hstr: ['silky', 'bowed'],
  drums: ['soft', 'crisp'],
  perc: ['mellow', 'bright']
};
const attSecs = p => {
  if (p === 'bass' || p === 'chank') return 0;
  const v = kn(p, 'att', 0);
  return v < 0.04 ? 0 : v * v * 0.6;
};
const toneT = p => (p === 'bass' || p === 'chank' || p === 'lead' ? 0 : (kn(p, 'tone', 0.5) - 0.5) * 2);
const evoMode = p => (p === 'lead' ? 'off' : EVO_MODES[Math.min(3, Math.floor(kn(p, 'evo', 0) * 4))]);
/* the part's channel gets an attack gain and a two-band tilt after its filter */
/* v1.0 BASS SOUND KNOBS: PLUCK (the filter snaps open on every note and closes again: the disco "pew"),
   LENGTH (staccato to legato), SLIDE (how many notes glide into the next) and WEIGHT (more or less low end). */
function pluckOn(p, t) {
  const f = M.pk && M.pk[p];
  if (!f) return;
  if (p === 'bass') bassShapeRoute();
  const v = kn(p, 'pluck', 0);
  try {
    f.frequency.cancelScheduledValues(t);
    f.Q.cancelScheduledValues(t);
    if (v < 0.03) {
      f.frequency.setValueAtTime(20000, t);
      f.Q.setValueAtTime(0.7, t);
      return;
    }
    const close = 2600 * Math.pow(1 - v, 2.2) + 140,
      peak = Math.min(16000, close * 9 + 2500);
    f.Q.setValueAtTime(0.8 + v * 7.5, t);
    f.frequency.setValueAtTime(peak, t);
    f.frequency.setTargetAtTime(close, t + 0.004, 0.03 + 0.11 * v);
  } catch (e) {
    quiet(e);
  }
}
function applyWeight(p) {
  if (M.wt && M.wt[p]) M.wt[p].gain.value = (kn(p, 'weight', 0.5) - 0.5) * 28;
  if (p === 'bass') bassShapeRoute();
}
function bassShapeRoute() {
  if (!M.bsIn || !M.att || !M.att.bass) return;
  const on = kn('bass', 'pluck', 0) >= 0.03 || Math.abs(M.wt.bass.gain.value) > 0.01;
  if (on === M.bsOn) return;
  M.bsOn = on;
  try {
    if (on) {
      M.bsIn.connect(M.pk.bass);
      M.bsIn.disconnect(M.att.bass);
    } else {
      M.bsIn.connect(M.att.bass);
      M.bsIn.disconnect(M.pk.bass);
    }
  } catch (e) {
    quiet(e);
  }
}
function shapeNodes(p, n) {
  if (p === 'bass') {
    M.pk = M.pk || {};
    M.wt = M.wt || {};
    M.pk[p] = BQ('lowpass', 20000, 0.7);
    M.wt[p] = BQ('lowshelf', 180, 0.7);
    /* v1.433 PLUCK and WEIGHT are only in the path while one of them is turned (bassShapeRoute) */
    M.bsIn = n;
    M.bsOn = true;
    n = n.connect(M.pk[p]).connect(M.wt[p]);
    M.bsAfter = n;
    applyWeight(p);
  }
  M.att = M.att || {};
  M.tLo = M.tLo || {};
  M.tHi = M.tHi || {};
  M.att[p] = G(1);
  M.tLo[p] = BQ('lowshelf', 220, 0.7);
  M.tHi[p] = BQ('highshelf', 2600, 0.7);
  /* v1.427 the two TONE shelves are only in the path when TONE is turned: at 0 dB they change nothing and still cost two filters per part */
  M.tOut = M.tOut || {};
  M.tOn = M.tOn || {};
  M.tOut[p] = G(1);
  M.tLo[p].connect(M.tHi[p]);
  M.tOn[p] = null;
  n.connect(M.att[p]);
  if (p === 'bass') bassShapeRoute();
  applyTone(p);
  return M.tOut[p];
}
/* strings: the string-machine sounds take TONE inside each note; the plucked and struck ones (pizzicato, harp, glass, orchestra hit) take it on the channel, like the other parts */
function applyTone(p) {
  if (!M.tLo || !M.tLo[p]) return;
  const t = p === 'hstr' && !strP().stab ? 0 : toneT(p);
  M.tLo[p].gain.value = -t * 5;
  M.tHi[p].gain.value = t * 7;
  /* v1.427 in or out of the path (see shapeNodes) */
  const on = t !== 0;
  if (!M.tOut || !M.tOut[p] || M.tOn[p] === on) return;
  try {
    if (M.tOn[p] === true) {
      M.att[p].disconnect(M.tLo[p]);
      M.tHi[p].disconnect(M.tOut[p]);
    } else if (M.tOn[p] === false) M.att[p].disconnect(M.tOut[p]);
    if (on) {
      M.att[p].connect(M.tLo[p]);
      M.tHi[p].connect(M.tOut[p]);
    } else M.att[p].connect(M.tOut[p]);
    M.tOn[p] = on;
  } catch (e) {
    quiet(e);
  }
}
/* TONE and EVOLVE for the four soft/glassy string voices: a brightness factor on their filter */
const strCm = () => Math.pow(2, 1.3 * toneT('hstr') + ((S.evoNow && S.evoNow.hstr) || 0));
/* a note starts: with ATTACK up, the part's channel swells in */
function attOn(p, t) {
  const a = attSecs(p);
  if (!a || !M.att || !M.att[p]) return;
  const g = M.att[p].gain;
  try {
    g.cancelScheduledValues(t);
    g.setValueAtTime(0.03, t);
    g.linearRampToValueAtTime(1, t + a);
  } catch (e) {
    quiet(e);
  }
}
/* strings: attack, length and tone go into each note */
/* UI audit Phase 3: a negative ATTACK amount (the dial left of centre) shortens the bow below
   the sound's own attack, down to a fifth of it; a positive one raises the floor to the swell */
const strAtt = base => {
  const a = kn('hstr', 'att', 0);
  return a < 0 ? base * (1 + 0.8 * a) : Math.max(base, attSecs('hstr'));
};
const strReg = base => clamp(base + 0.3 * toneT('hstr') + 0.25 * ((S.evoNow && S.evoNow.hstr) || 0), 0.05, 0.98);

/* ---------- EVOLVE, every bar ---------- */
S.wan = {};
S.evoNow = {};
const PACK_STORY = packTab('story');
const STORY_NAME = {
  strings: 'strings grow',
  brighten: 'gets brighter',
  openMix: 'opens up',
  creep: 'percussion creeps in',
  space: 'space grows',
  gentle: 'warms up'
};
/* how far into the song we are (0..1): the AUTO song position, or where the block sits in song order */
function songProg() {
  if (S.mode !== 'track') return null;
  if (S.auto) {
    const F = songOrder();
    return F.length > 1 ? S.songPos / (F.length - 1) : 0;
  }
  return Math.max(0, BLK_ORDER.indexOf(S.blk)) / 8;
}
/* the pack's story: a filter offset in cents per part (and a growing room for 'space') */
function storyCents(p, pr, st) {
  if (pr == null || !st) return 0;
  if (st === 'brighten') return p === 'lead' || p === 'keys' || p === 'chank' ? -1800 + 2400 * pr : 0;
  if (st === 'openMix') return p === 'drums' ? 0 : S.blk === 7 ? -1500 : -2400 * Math.max(0, 1 - pr * 2.5);
  if (st === 'strings') return p === 'hstr' ? -1200 + 1800 * pr : p === 'keys' ? -500 + 500 * pr : 0;
  if (st === 'creep') return p === 'perc' ? -2000 + 2000 * Math.min(1, pr * 1.6) : p === 'chank' ? -800 + 800 * pr : 0;
  if (st === 'gentle') return p === 'drums' ? 0 : -600 * (1 - pr);
  return 0;
}
/* the knob's own movement, in cents */
function knobCents(p, bar) {
  /* v1.979: the EVOLVE / DRIFT knob is folded into the FILTER LFO (46j-lfo.js evoMigrate); a groove still carrying it is
     moved there on load, so this stays silent */
  const m = 'off';
  if (m === 'off') return 0;
  if (m === 'breathe') return 1100 * Math.sin((2 * Math.PI * bar) / 4) - 250;
  if (m === 'open up') {
    const pos = S.mode === 'track' ? Math.max(0, S.pbar) / 7 : (bar % 8) / 7;
    return -2400 + 2400 * pos;
  }
  S.wan[p] = clamp((S.wan[p] || 0) + (Math.random() - 0.5) * 900, -1800, 900);
  return S.wan[p];
}
function evoTick(t, barDur) {
  if (!M.lpf) return;
  const pk = curPack(),
    st = pk && PACK_STORY[pk.id],
    pr = songProg(),
    bar = Math.floor(S.abs / 16);
  PL.forEach(p => {
    if (p === 'drums' || !M.lpf[p]) return;
    const c = knobCents(p, bar) + storyCents(p, pr, st);
    S.evoNow[p] = clamp(c / 2400, -1, 1);
    /* PEAK: a knob value restored without its knob (undo, ANOTHER, a groove's settings) lands by the next bar */
    const q = lpfQ(p);
    if (Math.abs(M.lpf[p].Q.value - q) > 0.01) M.lpf[p].Q.setTargetAtTime(q, t, 0.03);
    const d = M.lpf[p].detune;
    try {
      d.cancelScheduledValues(t);
      d.setValueAtTime(d.value, t);
      d.linearRampToValueAtTime(c, t + barDur);
    } catch (e) {
      quiet(e);
    }
  });
  if (M.roomSend) {
    const base = M.roomBase0 ?? (M.roomBase0 = M.roomSend.gain.value),
      want = st === 'space' && pr != null ? base + 0.22 * pr : base;
    if (Math.abs((M.roomBase ?? base) - want) > 0.01) {
      M.roomBase = want;
      M.roomSend.gain.setTargetAtTime(want, t, 1.5);
    }
  }
}

/* the SOUND KNOBS page of a part's tweak screen */
function sndKnobs(p, add) {
  /* v1.0 GUITAR SOUND: CHORUS, PHASER, DOUBLE (second take on the right) and PICK (soft fingers to a hard, bright pick) */
  if (p === 'chank') {
    const P = gtrP(),
      k = (id, l, d, show) =>
        add(
          l,
          () => kn(p, id, d),
          v => {
            setKn(p, id, v);
            applySounds();
          },
          show
        ),
      pc = kAmt;
    k('chorus', 'CHORUS', P.ch ? P.ch[1] : 0.45, pc);
    k('phaser', 'PHASER', P.ph || 0, pc);
    k('pick', 'PICK', kn(p, 'bright', 0.5), v => (v < 0.3 ? 'fingers' : v < 0.65 ? 'pick' : 'hard pick'));
    /* v1.165 DRIVE took DOUBLE's place (still four knobs; each sound keeps its own double): how hard the guitar hits its amp, clean to dirty, the level stays put */
    k('drive', 'DRIVE', 0.5, v => (v < 0.15 ? 'clean' : v < 0.4 ? 'warm' : v < 0.6 ? 'as made' : v < 0.85 ? 'crunch' : 'dirty'));
    /* UI audit Phase 2 (2026-12-21): AMP is a knob, like the chords' AMP knob — the guitar wore it
       as a chip while the chords wore a knob for the same job. Same store (S.gtrAmp), same four
       rigs, stepped; the panel chip is gone */
    const AK = Object.keys(GTR_AMPS),
      ampK = add(
        'AMP',
        () => Math.max(0, AK.indexOf(S.gtrAmp || GTR_AMP_RIG[S.gtrSnd || ''] || 'tube')) / (AK.length - 1),
        v => {
          S.gtrAmp = AK[Math.round(v * (AK.length - 1))];
          if (ctx) applySounds();
          saveSoon();
        },
        () => (GTR_AMPS[S.gtrAmp] || GTR_AMPS[GTR_AMP_RIG[S.gtrSnd || ''] || 'tube']).n.replace(/^AMP: /, '')
      );
    if (ampK && typeof ampK === 'object') ampK.steps = AK.length;
    return;
  }
  if (p === 'bass') {
    add(
      'PLUCK',
      () => kn(p, 'pluck', 0),
      v => setKn(p, 'pluck', v),
      v => (v < 0.03 ? 'off' : v < 0.35 ? 'soft' : v < 0.7 ? 'plucky' : 'squelch')
    );
    addDecay(p, add, lowDecFx);
    add(
      'NOTES',
      () => (kn(p, 'len', 1) - 0.1) / 2.9,
      v => setKn(p, 'len', 0.1 + v * 2.9),
      v => (v < 0.06 ? 'staccato' : v < 0.2 ? 'short' : v < 0.4 ? 'as made' : v < 0.7 ? 'long' : 'legato')
    );
    add(
      'SLIDE',
      () => kn(p, 'glide', 0),
      v => setKn(p, 'glide', v),
      /* UI audit Phase 3: the words are evened out (50% and 75% both read 'some' before) */
      v => (v < 0.03 ? 'off' : v < 0.3 ? 'a few' : v < 0.55 ? 'some' : v < 0.8 ? 'lots' : 'loads')
    );
    add(
      'WEIGHT',
      () => kn(p, 'weight', 0.5),
      v => {
        setKn(p, 'weight', v);
        applyWeight(p);
      },
      v => (v < 0.3 ? 'thin' : v < 0.6 ? 'as made' : v < 0.85 ? 'heavy' : 'huge')
    );
    return;
  }
  /* v1.0 HOOK SOUND: WOW (how far the filter jumps open on each note), GLIDE (notes slide into each other),
     LAYER (blend the second layer in or out) and CHORUS (Juno-style). FILTER sits in front of them on this page; GRIT and CHORUS are on the MIX tab.
     They change the notes that are already ringing too */
  /* v1.132 DRUM SOUND (the generic ATTACK, TONE and EVOLVE hardly changed a beat): PUNCH (the parallel-compressed drums mixed in),
     ROOM (the drum room) and KICK PITCH (up to 4 semitones around where the kick is tuned to the key) */
  /* v1.136 PERC SOUND (ATTACK, TONE and EVOLVE did little to congas and shakers): PITCH, WIDTH and SPACE */
  if (p === 'perc') {
    const pk = add(
      'PITCH',
      () => kn('perc', 'ptune', 0.5),
      v => setKn('perc', 'ptune', v),
      v => {
        const st = Math.round((v - 0.5) * 8);
        return st === 0 ? 'as made' : (st > 0 ? '+' : '') + st;
      }
    );
    if (pk && typeof pk === 'object') pk.steps = 9; /* the engine rounds ptune to semitones: 9 real positions */
    add(
      'WIDTH',
      () => kn('perc', 'width', 0.5),
      v => setKn('perc', 'width', v),
      v => (v < 0.15 ? 'centre' : v < 0.4 ? 'tight' : v < 0.65 ? 'as made' : v < 0.85 ? 'wide' : 'very wide')
    );
    add(
      'SPACE',
      () => kn('perc', 'pspace', 0.5),
      v => {
        setKn('perc', 'pspace', v);
        if (ctx) setSpace();
      },
      v => (v < 0.1 ? 'dry' : v < 0.4 ? 'close' : v < 0.65 ? 'as made' : v < 0.85 ? 'roomy' : 'big')
    );
    return;
  }
  if (p === 'drums') {
    add(
      'PUNCH',
      () => (PUNCH_OLD ? kn('drums', 'punch', 0.42 / 0.9) : kn('drums', 'pun', 0.5)),
      v => {
        if (!PUNCH_OLD) {
          setKn('drums', 'pun', v);
          return;
        }
        setKn('drums', 'punch', v);
        if (M.drumPar && ctx) M.drumPar.gain.setTargetAtTime(v * 0.9, ctx.currentTime, 0.05);
      },
      v =>
        PUNCH_OLD
          ? v < 0.15
            ? 'natural'
            : v < 0.45
              ? 'firm'
              : v < 0.75
                ? 'punchy'
                : 'slammed'
          : v < 0.2
            ? 'soft'
            : v < 0.45
              ? 'gentle'
              : v < 0.55
                ? 'as made'
                : v < 0.8
                  ? 'punchy'
                  : 'hard-hitting'
    );
    add(
      'ROOM',
      () => kn('drums', 'room', 0.16 / 0.5),
      v => {
        setKn('drums', 'room', v);
        if (M.roomSend && ctx) {
          M.roomBase0 = roomGain(v);
          M.roomSend.gain.setTargetAtTime(roomGain(v), ctx.currentTime, 0.05);
        }
      },
      v => (v < 0.1 ? 'dry' : v < 0.4 ? 'studio' : v < 0.75 ? 'room' : 'hall')
    );
    const kp = add(
      'KICK PITCH',
      () => kn('drums', 'ktune', 0.5),
      v => setKn('drums', 'ktune', v),
      v => {
        const st = Math.round((v - 0.5) * 8);
        return st === 0 ? 'in key' : (st > 0 ? '+' : '') + st;
      }
    );
    if (kp && typeof kp === 'object') kp.steps = 9; /* kickRate rounds ktune to semitones too */
    return;
  }
  if (p === 'lead') {
    const P = HOOK2[hookTone()] || {},
      k = (id, l, d, show) =>
        add(
          l,
          () => kn(p, id, d),
          v => {
            setKn(p, id, v);
            hookFx();
          },
          show
        );
    /* 2026-12-23 (Wim: "have a look at the parameters for sound editing on hook and answer"): the hook had no attack, no decay and
       no resonance of its own; what was called DECAY was the note's LENGTH, which does nothing to a pluck. Length is on PATTERN now */
    add(
      'ATTACK',
      () => (kn(p, 'att', 0) + 1) / 2,
      v => {
        setKn(p, 'att', clamp(v * 2 - 1, -1, 1));
        hookFx();
      },
      v => (v < 0.46 && (pagePlayed(p) || (P.a || 0) <= 0.02) && !P.dx64 ? 'as made' : v < 0.2 ? 'hard' : v < 0.46 ? 'faster' : v < 0.54 ? 'as made' : v < 0.7 ? 'soft' : v < 0.88 ? 'slow' : 'big swell')
    );
    addDecay(p, add, hookFx);
    add(
      'PEAK',
      () => kn(p, 'reso', 0),
      v => {
        setKn(p, 'reso', v);
        hookFx();
      },
      v => (v < 0.05 ? 'as made' : v < 0.35 ? 'a hint' : v < 0.7 ? 'peaky' : 'squelchy')
    );
    if (hookKind() !== 'arp') add(
      'NOTES',
      () => (kn(p, 'len', 1) <= 1 ? ((kn(p, 'len', 1) - 0.3) / 0.7) * 0.55 : 0.55 + ((kn(p, 'len', 1) - 1) / 1.5) * 0.45),
      v => setKn(p, 'len', v <= 0.55 ? 0.3 + (v / 0.55) * 0.7 : 1 + ((v - 0.55) / 0.45) * 1.5),
      v => (v < 0.2 ? 'short' : v < 0.4 ? 'tight' : v < 0.6 ? 'as made' : v < 0.8 ? 'long' : 'held')
    );
    /* the clavinet and the house piano have no filter that jumps and no second layer: a dial that does nothing is not shown */
    if (!pagePlayed(p)) k('wow', 'WOW', 0.5, v =>
      v < 0.05 ? 'flat' : v < 0.4 ? 'soft' : v < 0.6 ? 'as made' : v < 0.85 ? 'bouncy' : 'wah'
    );
    /* UI audit Phase 3: GLIDE's home sits in the middle of the turn. The store stays the glide
       amount itself (0..1; the engine reads it exactly as before, so old grooves sound the
       same) — the dial centres on the hook role's own glide (HOOK_GLIDE: lines and melodies
       slide as made), the left half takes glide away down to none, the right half adds to full.
       A role with no glide of its own (home 0) keeps as made across its left half: there is
       nothing to take away */
    const gHome = () => (typeof HOOK_GLIDE !== 'undefined' && HOOK_GLIDE[hookRole()]) || 0,
      gAmt = v => {
        const h = gHome();
        return v <= 0.5 ? h * (v * 2) : h + (1 - h) * (v * 2 - 1);
      };
    add(
      'GLIDE',
      () => {
        const h = gHome(),
          a = kn(p, 'glide', h);
        return a <= h ? (h > 0 ? (0.5 * a) / h : 0.5) : 0.5 + (0.5 * (a - h)) / (1 - h || 1);
      },
      v => {
        setKn(p, 'glide', Math.round(gAmt(v) * 1000) / 1000);
        hookFx();
      },
      v => {
        const h = gHome(),
          a = gAmt(v);
        return a <= 0.001
          ? h > 0.001
            ? 'none'
            : 'as made'
          : a < h * 0.8
            ? 'a little'
            : a <= Math.max(h * 1.25, 0.03)
              ? 'as made'
              : a < 0.4
                ? 'a slide'
                : a < 0.75
                  ? 'slidey'
                  : 'big swoops';
      }
    );
    /* UI audit Phase 3: THICK's words evened out (the middle half of the turn read 'blended') */
    if (!pagePlayed(p) && (LEAD_PARTNER[hookTone()] || (P.L || []).length > 1)) k('layer', 'LAYER', 1, v => (v < 0.05 ? 'off' : v < 0.35 ? 'a little' : v < 0.65 ? 'blended' : v < 0.9 ? 'thick' : 'full'));
    k('chorus', 'CHORUS', P.cho || 0, v => (v < 0.03 ? 'off' : v < 0.35 ? 'subtle' : v < 0.65 ? 'Juno' : 'deep'));
    return;
  }
  if (p !== 'chank' || true)
    add(
      'ATTACK',
      /* UI audit Phase 3 (2026-12-21): centre = as made. The store is a signed amount: 0 = the
         sound's own attack, 0..1 adds the swell (attSecs — the old meaning, so old grooves
         sound the same), −1..0 takes attack away: the strings' bow really shortens (strAtt
         below); the chords' own hit is already instant, so their left half changes nothing
         and honestly reads 'hard hit' all the way */
      () => (kn(p, 'att', 0) + 1) / 2,
      v => {
        setKn(p, 'att', clamp(v * 2 - 1, -1, 1));
        if (p === 'hstr') strFx();
      },
      v => {
        const a = v * 2 - 1;
        return p === 'hstr'
          ? a < -0.6
            ? 'snappy'
            : a < -0.05
              ? 'faster'
              : a < 0.04
                ? 'as made'
                : a < 0.35
                  ? 'soft'
                  : a < 0.7
                    ? 'slow'
                    : 'big swell'
          : a < 0.04
            ? 'hard hit'
            : a < 0.35
              ? 'soft'
              : a < 0.7
                ? 'slow'
                : 'big swell';
      }
    );
  if (p === 'keys') addDecay(p, add, lowDecFx);
  if (p === 'hstr') {
    addDecay(p, add, strFx);
    if (!strP().line)
      add(
        'CHORUS',
        () => kn(p, 'ens', 0.5),
        v => {
          setKn(p, 'ens', v);
          strFx();
        },
        v => (v < 0.06 ? 'dry' : v < 0.44 ? 'less' : v < 0.56 ? 'as made' : v < 0.85 ? 'wider' : 'deep')
      );
  }
  if (p !== 'chank')
    add(
      'NOTES',
      /* v1.2 longer top end (up to 2.5x the written length, was 1.6x): 'held' lets notes ring into the next one */
      () => (kn(p, 'len', 1) <= 1 ? ((kn(p, 'len', 1) - 0.3) / 0.7) * 0.55 : 0.55 + ((kn(p, 'len', 1) - 1) / 1.5) * 0.45),
      v => setKn(p, 'len', v <= 0.55 ? 0.3 + (v / 0.55) * 0.7 : 1 + ((v - 0.55) / 0.45) * 1.5),
      v => (v < 0.2 ? 'short' : v < 0.4 ? 'tight' : v < 0.6 ? 'as made' : v < 0.8 ? 'long' : 'held')
    );
  /* v1.022 two chord sounds have a character of their own, and TONE turns it: GRAIN on 8-BIT STRINGS (clean to crushed), SPARKLE on M1 PIANO
    (the octave on top and the hammer, from soft to ringing). The knob still brightens or darkens the sound as on every chord sound */
  const W = TONE_WORDS[p],
    ks = p === 'keys' ? sndId('keys') : '',
    TL = ks === 'bitstr' ? 'GRAIN' : ks === 'm1piano' ? 'SPARKLE' : 'TONE',
    TW = ks === 'bitstr' ? ['clean', 'crushed'] : ks === 'm1piano' ? ['soft', 'ringing'] : W;
  add(
    TL,
    () => kn(p, 'tone', 0.5),
    v => {
      setKn(p, 'tone', v);
      applyTone(p);
    },
    v => (v < 0.38 ? TW[0] : v > 0.62 ? TW[1] : 'as made')
  );
  /* v1.979 PEAK replaces EVOLVE (DRIFT is the FILTER LFO now; Wim: "find a fitting new knob to place instead"): the
     resonance of the part's own filter (M.lpf[p].Q, 0.62 as before up to about 7.4). With FILTER or the LFO moving the
     cutoff it gives the filter-house sweep; a biquad's Q costs nothing extra */
  add(
    'PEAK',
    () => kn(p, 'reso', 0),
    v => {
      setKn(p, 'reso', v);
      if (ctx && M.lpf && M.lpf[p]) M.lpf[p].Q.setTargetAtTime(lpfQ(p), ctx.currentTime, 0.03);
    },
    v => (v < 0.15 ? 'smooth' : v < 0.45 ? 'a hint' : v < 0.75 ? 'peaky' : 'squelchy')
  );
}
/* the part filter's resonance from the PEAK knob. The hook's analog voices have a ladder of their own, and it sits below this
   filter: PEAK turns that one (hkMod.rz) and leaves this at rest; the FM, clavinet and piano hooks have only this one */
const hookEng = () => (SND[hookTone()] || {}).e || 'hook';
const lpfQ = p => (p === 'lead' && hookEng() === 'hook' ? 0.62 : 0.62 * Math.pow(12, kn(p, 'reso', 0)));
/* DECAY of the hook and the strings: the store is the dial (0.5 = as made); -1..1 for the engine */
const decAmt = p => (kn(p, 'dec', 0.5) - 0.5) * 2;
/* sounds played by the page itself (clavinet, house piano, the plucked and struck strings) have no envelope the engine can
   bend: ATTACK swells their channel (attOn), DECAY's left half closes it after each note */
const pagePlayed = p => (p === 'lead' ? !['hook', 'dx'].includes(hookEng()) : p === 'hstr' ? !!strP().line : false);
function decOn(p, t, slide) {
  const x = -Math.min(0, decAmt(p));
  if (!M.att || !M.att[p] || (!x && !M.att[p]._dec)) return;
  M.att[p]._dec = x > 0;
  const a = attSecs(p);
  for (const n of p === 'bass' ? [M.att.bass, M.subDec] : [M.att[p]]) {
    if (!n) continue;
    const g = n.gain;
    try {
      if (!a) {
        g.cancelScheduledValues(t);
        if (slide) g.setTargetAtTime(1, t, 0.002); /* a slid bass note opens again without a click */
        else g.setValueAtTime(1, t);
      }
      if (x) g.setTargetAtTime(0, t + a + 0.02, 0.09 / (x * x));
    } catch (e) {
      quiet(e);
    }
  }
}
/* bass and chords (2026-12-23, Wim: "real decay please"): the left half closes the channel after each note or chord, whatever plays
   it (all their notes start together, so one gain does it); the right half lets the engine's voices ring (bsDec, kyDec) */
const pageKeys = () => !PKEYS[keysKind()] && !['strings', 'pad'].includes(keysKind());
function lowDecFx() {
  miPost({ ev: 'cfg', bsDec: Math.max(0, decAmt('bass')), kyDec: Math.max(0, decAmt('keys')) });
}
function addDecay(p, add, post) {
  add(
    'DECAY',
    () => kn(p, 'dec', 0.5),
    v => {
      setKn(p, 'dec', v);
      post();
    },
    v => (v < 0.12 ? 'pluck' : v < 0.3 ? 'short' : v < 0.46 ? 'tighter' : v < 0.54 || pagePlayed(p) || (p === 'keys' && pageKeys()) ? 'as made' : v < 0.72 ? 'longer' : v < 0.9 ? 'rings on' : 'washes out')
  );
}
