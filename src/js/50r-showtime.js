/* ---------- SHOWTIME (Wim, 2026-12-24: "lets make flourish and runs more awesome. I would also like a better crazy piano/organ thing [that]
   works with the piano and organ chords" ... "Do all of them") ----------
   Two things, both only playback (no written note changes) and both silent in DARK HOUSE:

   1. THE BAND'S SHOW MOVES at the end of 8 bars (a small one at bar 4). The old flourish (50b) is one part for a beat or two; these are events:
        relay    one climbing line handed from the bass to the guitar to the strings, everybody lands on the one
        hookrun  a string run that ends on the hook's own first note, right before the hook sings it
        harm     a string run in three voices, twice as fast at the end
        fall     a stab that slides away (strings; a brass hook falls with it)
        small    bar 4: four quick notes in two voices
      Bar 4 small, bar 8 big, and in a song the last bar before a PEAK is huge: the relay over the whole bar, faster, an octave higher.
      SHOW_OFF = the old flourishes only. SHOW_OUT = moves that lost their blind test (S.showForce plays one of them every time).

   2. WILD, a switch on the CHORDS page (S.wild: null | 'bit' | 'crazy') for the pianos, electric pianos, clavinets and organs. The card keeps
      playing; around it, only where the hook is silent (S.pocket, 50c-synergy.js):
        piano    HANDS (octaves with a grace note, rolled chords, tumbles, in the hook's gaps), SLIDE (a thumb down or up the keys into the
                 one), HAMMER (one chord, faster and faster)
        organ    SPEAKER (the rotor turns slowly and speeds up on phrase ends), SMEAR (a palm up into the chord, short stabs after it),
                 SCREAM (one high note over four bars, before a peak; CRAZY also in the groove, bars 13-16 of every 16)
      Every pitch is a scale or chord note of the chord that sounds (scStepC, flSafe). */
let SHOW_OFF = false,
  /* judged blind with a singer, 2026-12-24 (docs/listening/chat-2026-12-24-boring.txt): IN relay ("1b for shure"), harm ("definitely good"),
     hookrun ("between exciting and cheesy", so half as often). OUT fall (lost) and small ("can't hear the difference"): only S.showForce plays them */
  SHOW_OUT = ['fall', 'small'];
const SHOW_BRASS = new Set(['hornens', 'obbrass', 'warmbrass', 'softhorns', 'brass', 'dxtrumpet']);
const showHash = (x, k) => hash01(pownSeed() * 7 + Math.floor(x.bar / 4) * 613 + k * 97 + 3);
const showAbs = x => (S.show ? (x.bar - S.show.bar) * 16 + x.bs : -1);
/* a scale note near the next chord's top: where a run is going */
function showTarget(ci, m) {
  const T = flTarget(ci, m);
  return SCALE.includes((((T - S.key) % 12) + 12) % 12) ? T : scStep(T - 1, 1);
}
/* the hook's first note in the next bar, if it comes within its first beat: [step, sounding pitch] */
function showHook(x) {
  if (!x.on('lead', 1)) return null;
  const L = x.pat('lead');
  if (!L || !L.length) return null;
  for (let k = 0; k < 4; k++) {
    const s = (x.s - x.bs + 16 + k) % L.length,
      e = L[s];
    if (!e || !Object.keys(e).length) continue;
    try {
      const m = hookPitchOf(e, slotAt(x.bar + 1), s);
      return Number.isFinite(m) ? [k, m + voiceOct('lead')] : null;
    } catch (err) {
      return null;
    }
  }
  return null;
}
const showStr = (x, here) => here('hstr') && flRuns('hstr') >= 0; /* real strings: a run on an organ stab was heard as a fault */
/* the last bar before a PEAK. The song often strips it to the drums there; the band comes back in for the move, unless the bar has a
   stop, a hush or a gap of its own. The song's old string run (b.strRun) gives way to it (barStart) */
const peakBar = x =>
  !!(x.track && x.b && x.b.i === 7 && S.auto && S.blk !== 6 && peekNext() === 6) &&
  !nightOn() &&
  !['hush', 'gap8', 'eroll', 'bandStop', 'echoOut', 'halfTime', 'solo'].some(k => x.b[k]);
const showPeak = x => (!SHOW_OFF || !!S.showForce) && peakBar(x);
const showHere = (p, x) =>
  !!(S.players[p] && S.players[p].pat) && smpPartOn(p) && !(x.b && x.b.mute && x.b.mute[p]);
/* once a bar, after the old flourish has chosen: does a show move take this bar's end? */
function showBar(x) {
  if (S.show && showAbs(x) >= S.show.end) S.show = null;
  if ((SHOW_OFF && !S.showForce) || nightOn() || S.flForce) return;
  if (NOTE_ONLY && !S.showForce) return; /* the judge that scores cards while dealing (47g-rfit-hook.js) hears the cards, not the show */
  const b = x.b,
    pos = x.track && b ? b.i : x.bar % 8,
    end = pos === 7,
    peak = showPeak(x),
    here = p => (peak ? showHere(p, x) : x.on(p, 1)); /* musical presence, not the mute switch: a mute may silence a part, never change another's notes */
  if (pos !== 7 && pos !== 3) return;
  if (gmvDrop(x)) return; /* THE BAND MOVES: the bass is out of this bar (50s-band-moves.js) */
  if (!peak && b && (b.hush || b.gap8 || b.eroll || b.roll || b.strRun || b.bandStop || b.echoOut || b.halfTime || b.solo || b.sweep < 0.6)) return;
  let k = S.showForce && (S.showForce !== 'small') === end ? S.showForce : null;
  if (S.showForce && !k) return;
  if (!k) {
    if (!peak && showHash(x, 1) >= (end ? 0.5 : 0.35)) return;
    /* in a song never two phrases in a row: at most once in 16 bars, and always before a PEAK */
    if (x.track && !peak && S.showLast != null && x.bar > S.showLast && x.bar - S.showLast < 15) return;
    const L = [];
    if (showStr(x, here)) {
      if (end) {
        if (here('bass') || here('chank')) L.push('relay', 'relay');
        const h = showHook(x);
        if (h && h[1] >= 62) L.push('hookrun');
        L.push('harm', 'harm', 'fall');
      } else L.push('small', 'small', 'fall');
    } else if (end && here('bass') && here('chank')) L.push('relay');
    for (let i = L.length; i--; ) if (SHOW_OUT.includes(L[i])) L.splice(i, 1);
    if (!L.length) return;
    k = peak && L.includes('relay') ? 'relay' : L[Math.floor(showHash(x, 2) * L.length)];
  }
  const sh = { k, bar: x.bar, huge: peak, own: {}, end: 16, E: b && b.dropGap ? 14 : 16 }; /* E: the line ends before the breath, if there is one */
  if (k === 'relay') {
    const from = peak ? 0 : 4,
      R = ['bass', 'chank', 'hstr'].filter(p => here(p) && (p !== 'hstr' || showStr(x, here))),
      n = (sh.E - from) / R.length;
    if (R.length < 2) return;
    R.forEach((p, i) => (sh.own[p] = [Math.round(from + i * n), Math.round(from + (i + 1) * n)]));
    sh.from = from;
    sh.end = 17; /* the landing */
    sh.T = showTarget(slotAt(x.bar + 1), peak ? 84 : 79);
  } else if (k === 'hookrun') {
    const h = showHook(x);
    if (!h) return;
    sh.T = h[1] < 70 ? h[1] + 12 : h[1];
    sh.end = 16 + h[0];
    sh.from = sh.end - 8;
    sh.own.hstr = [sh.from, sh.end];
  } else if (k === 'harm') {
    sh.T = showTarget(slotAt(x.bar + 1), 81);
    sh.from = 8;
    sh.own.hstr = [8, 16];
  } else if (k === 'small') {
    sh.T = showTarget(slotAt(x.bar + 1), 79);
    sh.from = 14;
    sh.own.hstr = [12, 16];
  } else if (k === 'fall') sh.own.hstr = [10, 16];
  S.show = sh;
  S.showLast = x.bar;
  S.flNow = null;
  S.flTurn = null;
  /* in the groove one player owns the phrase end (50a-phrase-own.js): here the drummer fills under the move, the rest play their usual bar */
  if (pownLive(x)) {
    pownOwner(x);
    POWN.own = 'drums';
  }
}
/* how loud a move is: the channel's gain while it plays, per strings sound, measured (the same run on all 17 sounds, 2026-12-24) so that every
   one stands level with the hook. One number for all left the violins under the band and sent the glass over the top of it */
const SHOW_SND = {
  solina: 2.4, philly: 3.4, obx: 2.2, juno: 2.9, polysix: 2.5, violins: 2.3, orch: 3, pizz: 0.8, harp: 1, glass: 1.2, pstr: 1.4, pstrhi: 1.6,
  pbrsec: 1, pfmstr: 1.4, spicc: 1, marimba: 1.1, celesta: 1.2
};
const SHOW_LIFT = { relay: 1.15, hookrun: 1.3, harm: 1, small: 1, fall: 1 };
const showUp = () => (S.show ? (SHOW_SND[sndId('hstr')] || 1.7) * (SHOW_LIFT[S.show.k] || 1) : 0);
const showOwns = (p, x) => {
  const o = S.show && S.show.own[p],
    a = o ? showAbs(x) : 0;
  return !!o && a >= o[0] && a < o[1];
};
/* does the player hear this part (mute and solo) */
const showAud = p => (S.solo ? S.solo === p : !S.players[p].mute);
const showOn = x => !!S.show && showAbs(x) < S.show.end;
/* a run is written at the height it sounds: the strings' own octave setting is taken out (a run an octave down is mud, not a flourish) */
const showHs = (t, m, len, sl, v) => showAud('hstr') && hsNote(t, m - voiceOct('hstr'), len, sl, v);
function showNote(p, x, t, m, len, v) {
  if (!showAud(p)) return;
  if (p === 'bass') bassNote(t + x.f('bass'), m, len, { len: 1, v, raw: 1 });
  else if (p === 'chank') chankHit(t, [m], 'n', false, 1.3 * v, len);
  else {
    runLift(t, len, showUp());
    showHs(t, m, len, 0, v);
  }
}
function showStep(x) {
  const sh = S.show;
  if (!sh) return;
  const a = showAbs(x),
    t = x.t + (x.sw || 0),
    d = x.d;
  if (a < 0 || a >= sh.end) return;
  const third = (m, n) => scStepC(m, -n, x.ci);
  if (sh.k === 'relay') {
    if (a === 16) {
      /* the landing: strings hold the target in octaves, the guitar rings the chord; bass and drums have the one already */
      if (sh.own.hstr) {
        runLift(t, d * 3, showUp());
        showHs(t, sh.T, d * 3.5, 0, 1);
        showHs(t, sh.T - 12, d * 3.5, 0, 0.85);
      }
      if (sh.own.chank && showAud('chank')) chankHit(t, gtrVoicing(x.ci).map(m => gtrGuard(m, x.ci)), 'R', false, 1, d * 3);
      return;
    }
    const p = Object.keys(sh.own).find(q => a >= sh.own[q][0] && a < sh.own[q][1]);
    if (!p) return;
    const line = u => scStepC(sh.T, u - sh.E, x.ci),
      up = 0.78 + (0.22 * (a - sh.from)) / (sh.E - sh.from),
      m = line(a);
    if (p === 'bass') {
      let q = m;
      while (q > 45) q -= 12;
      showNote(p, x, t, q, d * 0.9, 1);
    } else if (p === 'chank') {
      let q = m;
      while (q > 72) q -= 12;
      while (q < 57) q += 12;
      showNote(p, x, t, q, d * 0.9, up);
    } else if (sh.huge && a >= sh.E - 4) {
      /* huge: the last beat in 32nds, with a voice a third under */
      [0, 0.5].forEach((h, j) => {
        const q = scStepC(sh.T, (a - sh.E) * 2 + j, x.ci);
        showNote(p, x, t + h * d, q, d * 0.9, up);
        showHs(t + h * d, third(q, 2), d * 0.9, 0, up * 0.8);
      });
    } else {
      showNote(p, x, t, m, d * 0.92, up);
      showHs(t, third(m, 2), d * 0.92, 0, up * 0.75);
    }
  } else if (sh.k === 'hookrun') {
    if (a < sh.from) return;
    /* 16ths, then 32nds in the last half beat; the note after the last one is the hook's own */
    const left = sh.end - a,
      v = 0.8 + 0.025 * (8 - left);
    if (left <= 2) [0, 0.5].forEach((h, j) => showNote('hstr', x, t + h * d, scStepC(sh.T, -(left * 2 - j), x.ci), d * 0.9, v));
    else showNote('hstr', x, t, scStepC(sh.T, -(left + 2), x.ci), d * 0.92, v);
  } else if (sh.k === 'harm' || sh.k === 'small') {
    if (a < sh.from) return;
    const left = 16 - a,
      fast = sh.k === 'small' || left <= 2,
      N = sh.k === 'small' ? [0, 2] : [0, 2, 4],
      v = 0.8 + 0.02 * (8 - left);
    (fast ? [0, 0.5] : [0]).forEach((h, j) => {
      const top = scStepC(sh.T, fast ? -(left * 2 - j) : -(left + 2), x.ci);
      N.forEach((n, i) => {
        const m = n ? third(top, n) : top;
        if (i === 0) showNote('hstr', x, t + h * d, m, d * 0.92, v);
        else showHs(t + h * d, m, d * 0.92, 0, v * (i === 1 ? 0.8 : 0.65));
      });
    });
  } else if (sh.k === 'fall') {
    if (a === 10) {
      runLift(t, d * 2.5, showUp());
      chordNotes(x.ci, 72, true)
        .slice(-3)
        .forEach(m => showHs(t, m, d * 1.9, 0, 0.95));
    }
    if (a === 12) {
      runLift(t, d * 3, showUp());
      if (showAud('hstr')) pullDown(t, x.ci);
      if (!NOTE_ONLY && x.on('lead') && SHOW_BRASS.has(hookTone()) && M.lastLead && !(S.pocket && S.pocket.hook[12])) brassFall(t, M.lastLead, M.lead);
    }
  }
}
/* ================= WILD: the piano and the organ let go ================= */
const WILD_PIANO = new Set([...sndList('keys', 'piano'), ...sndList('keys', 'ep'), 'clav', 'fmclav']),
  WILD_ORGAN = new Set(['organ', 'meanorgan']);
const wildFam = () => (WILD_ORGAN.has(keysKind()) ? 'organ' : WILD_PIANO.has(keysKind()) ? 'piano' : null);
const wildOn = () => !!S.wild && !nightOn() && !!wildFam();
const wildHash = (x, k) => hash01(((S.players.keys && S.players.keys.rs) || 1) * 0.00001 + x.bar * 389 + k * 71 + 11);
/* the hook's silences in this bar: [start, length], in 16ths, at least min long */
function wildGaps(min) {
  const H = S.pocket ? S.pocket.hook : null,
    out = [];
  if (!H) return out;
  for (let s = 0; s < 16; s++) {
    if (H[s]) continue;
    let e = s;
    while (e < 16 && !H[e]) e++;
    if (e - s >= min) out.push([s, e - s]);
    s = e;
  }
  return out;
}
function wildBar(x) {
  const was = S.wildNow;
  S.wildNow = null;
  if (!wildOn()) return;
  const peak = peakBar(x);
  if (!x.on('keys', 1) && !(peak && showHere('keys', x))) return;
  const crazy = S.wild === 'crazy',
    b = x.b,
    pos = x.track && b ? b.i : x.bar % 8,
    fam = wildFam(),
    W = { bar: x.bar, L: [], own: null, end: null, scream: null, stabs: !!(was && was.end === 'smear' && was.bar === x.bar - 1 && crazy) },
    calm = b && (b.hush || b.bandStop || b.echoOut || b.solo),
    peakSoon = x.track && S.auto && peekNext() === 6 && S.blk !== 6;
  if (calm) return;
  const phrase = pos === 7 || (crazy && pos === 3);
  if (fam === 'piano') {
    if (phrase) W.end = peak || S.wildForce === 'hammer' || (!S.wildForce && crazy && pos === 7 && wildHash(x, 5) < 0.4) ? 'hammer' : 'slide';
    if (S.wildForce && S.wildForce !== W.end) W.end = null;
    if (!W.end || W.end === 'slide')
      if (!S.wildForce || S.wildForce === 'hands') {
        const G = wildGaps(crazy ? 2 : 3)
          .flatMap(g => (g[1] >= 12 && crazy ? [[g[0], 8], [g[0] + 8, g[1] - 8]] : [g])) /* a long silence takes two */
          .map(g => (W.end ? [g[0], Math.min(g[1], 12 - g[0])] : g))
          .filter(g => g[1] >= 2)
          .sort((p, q) => q[1] - p[1])
          .slice(0, crazy ? 3 : 1);
        if (crazy || wildHash(x, 1) < 0.65) G.forEach((g, i) => {
            const off = g[0] % 4 === 0 && g[1] > 2 ? 1 : 0; /* off the beat: the card has the beat */
            W.L.push({ s: g[0] + off, n: g[1] - off, k: Math.floor(wildHash(x, 20 + i) * 4) });
          });
      }
  } else {
    if (phrase) W.end = 'smear';
    W.scream = (peakSoon && pos >= 4) || (crazy && !x.track && x.bar % 16 >= 12);
    if (S.wildForce === 'scream') W.scream = pos >= 4;
    if (S.wildForce && S.wildForce !== 'smear') W.end = null;
    if (S.wildForce && S.wildForce !== 'scream') W.scream = false;
  }
  /* one star per phrase end: the band's move or the keys', taking turns. Only right before a PEAK they go together */
  if (W.end && S.show && S.show.bar === x.bar && !S.show.huge && !S.wildForce) {
    if (S.showForce || wildHash(x, 9) < 0.5) W.end = null;
    else S.show = null;
  }
  if (W.end === 'hammer') W.own = [0, 16];
  else if (W.end === 'slide') W.own = [12, 16];
  else if (W.end === 'smear') W.own = [14, 16];
  if (W.stabs) W.own0 = [0, 8];
  S.wildNow = W;
  wildRotor(x, W, pos);
}
const wildOwns = x => {
  const W = S.wildNow;
  if (!W || W.bar !== x.bar) return false;
  return (!!W.own && x.bs >= W.own[0] && x.bs < W.own[1]) || (!!W.own0 && x.bs < W.own0[1]);
};
function wildStep(x) {
  const W = S.wildNow;
  if (!W || W.bar !== x.bar || !showAud('keys')) return;
  const t = x.t + (x.sw || 0) + x.f('keys'),
    d = x.d,
    bs = x.bs,
    kv = kn('keys', 'vel', 1),
    N = (tt, notes, len, v) => keysNote(tt, notes, len, { ci: x.ci, stab: 1, noCap: 1, wild: 1, vel: v * kv }),
    one = (tt, m, len, v) => N(tt, [m], len, v),
    top = c => flSafe(chordTone(x.ci, c, 74), x.ci);
  if (W.end === 'hammer') {
    /* 8ths, 16ths, then 32nds, louder all the way */
    const v = 0.045 + 0.04 * (bs / 15),
      C = keysFloor(vlead(keysChord(x.ci, 55)));
    if (bs < 8 ? bs % 2 === 0 : true) N(t, C, d * (bs < 8 ? 1.2 : 0.7), v);
    if (bs >= 12) N(t + d / 2, C, d * 0.4, v * 0.85);
    return;
  }
  if (W.end === 'slide' && bs >= 12) {
    /* a thumb over the white keys: four a 16th, down or up, landing on the next chord at the bar line */
    const down = wildHash(x, 7) < 0.6,
      T = showTarget(slotAt(x.bar + 1), down ? 67 : 88),
      i0 = (bs - 12) * 4;
    for (let j = 0; j < 4; j++) {
      const left = 16 - (i0 + j);
      one(t + (j * d) / 4, scStep(T, down ? left : -left), d * 0.4, 0.045 + 0.0022 * (i0 + j));
    }
    return;
  }
  if (W.end === 'smear' && bs >= 14) {
    const T = showTarget(slotAt(x.bar + 1), 79),
      i0 = (bs - 14) * 4;
    for (let j = 0; j < 4; j++) {
      const left = 8 - (i0 + j);
      one(t + (j * d) / 4, scStep(T, -left), d * 0.5, 0.05 + 0.003 * (i0 + j));
      one(t + (j * d) / 4, scStep(T, -left - 2), d * 0.5, 0.04 + 0.003 * (i0 + j));
    }
    return;
  }
  if (W.stabs && bs < 8 && [0, 3, 6].includes(bs)) N(t, keysFloor(vlead(keysChord(x.ci, 60))), d * 0.8, 0.085);
  if (W.scream && bs === 0) {
    /* the tonic or the fifth up high, whichever leaves this chord alone; the same note over all four bars when it can */
    const pcs = [0, 7, 3, 2].map(i => pcNear((S.key + i) % 12, 86)).filter(m => flSafe(m, x.ci) === m);
    one(t, pcs[0] ?? flTarget(x.ci, 86), 15.8 * d, 0.13);
  }
  for (const g of W.L) {
    const i = bs - g.s;
    if (i < 0 || i >= g.n || (W.own && bs >= W.own[0])) continue;
    if (g.k === 0 && i === 0) {
      /* octaves, slid into from a step below */
      const m = top(2);
      one(t - d * 0.25, scStepC(m, -1, x.ci), d * 0.25, 0.045);
      [m, m + 12].forEach(q => one(t, q, d * (g.n > 3 ? 1.6 : 0.9), 0.066)); /* one by one: a pair is folded into one octave under the guitar */
    } else if (g.k === 0 && i === 2 && g.n > 3) {
      const m = top(1);
      [m, m + 12].forEach(q => one(t, q, d * 0.9, 0.06));
    } else if (g.k === 1 && i === 0) {
      /* the chord rolled open, high */
      [0, 1, 2, 3].forEach(j => one(t + j * 0.022, top(j), d * Math.min(3, g.n), 0.058 + 0.006 * j));
    } else if (g.k === 2 && i < 4) one(t, top(4 - i), d * 0.85, 0.075 - 0.006 * i);
    else if (g.k === 3 && i < 4 && i % 2 === 0) {
      /* two quick ones and a turn above them */
      const m = top(i ? 2 : 3);
      one(t, m, d * 0.45, 0.072);
      one(t + d * 0.5, scStepC(m, 1, x.ci), d * 0.4, 0.06);
      one(t + d, m, d * 0.8, 0.07);
    }
  }
}
/* ---------- the organ's rotating speaker: in the chords channel, unplugged for every other sound ----------
   one rotor: a tiny moving delay (the pitch bends as the horn comes and goes), the level and the side swinging with it */
const ROTOR = { slow: 0.75, fast: 6.7 };
function kfxRotor(n) {
  const K = M.kfx || (M.kfx = {});
  if (ecoFx()) return n;
  const out = G(1),
    dl = ctx.createDelay(0.02),
    am = G(0.86),
    lf = osc('sine', ROTOR.slow, 0),
    dD = G(0.00042),
    aD = G(0.16);
  dl.delayTime.value = 0.004;
  K.roDry = G(1);
  n.connect(K.roDry).connect(out);
  lf.connect(dD).connect(dl.delayTime);
  lf.connect(aD).connect(am.gain);
  let w = dl.connect(am);
  if (ctx.createStereoPanner) {
    const pn = ctx.createStereoPanner(),
      pD = G(0.55);
    lf.connect(pD).connect(pn.pan);
    w = w.connect(pn);
  }
  K.roWet = G(0);
  w.connect(K.roWet).connect(out);
  lf.start();
  K.roLf = lf;
  fxGate('krotor', n, dl);
  return out;
}
const rotorOn = () => wildOn() && wildFam() === 'organ' && (!S.wildForce || S.wildForce === 'speaker');
function rotorApply(t) {
  const K = M.kfx;
  if (!K || !K.roWet) return;
  const on = rotorOn() ? 1 : 0;
  fxGateSet('krotor', on, t, 0.05);
  K.roWet.gain.setTargetAtTime(on * 1.08, t, 0.04);
  K.roDry.gain.setTargetAtTime(1 - on, t, 0.04);
}
/* the motor: up to speed in about a second, down again in two. Fast in the second half of every phrase end and under a scream */
function wildRotor(x, W, pos) {
  if (NOTE_ONLY || !M.kfx || !M.kfx.roLf || !rotorOn()) return;
  const f = M.kfx.roLf.frequency,
    crazy = S.wild === 'crazy',
    fast = W.scream || pos === 7 || pos === 3 || (crazy && pos % 2 === 1);
  f.cancelScheduledValues(x.t);
  f.setTargetAtTime(fast ? ROTOR.fast : ROTOR.slow, x.t + (fast && !W.scream ? 4 * x.d : 0), fast ? 0.35 : 0.7);
}
