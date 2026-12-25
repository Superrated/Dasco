/* ---------- transport and sequencer ----------
   Every 16th note schedStep() builds a small context (x) and asks each part in PLAY to play its step.
   Hook step: all unmuted parts loop the hook; chords change per bar over 4 bars, bar 4 is the turnaround.
   Track step: the current block (30-blocks.js) decides, bar by bar, which parts play; live moves ride on top.
   To add a part: add a generator in GEN (24-generators.js), a player in PLAY here, and a row in PL (00-core.js).

   THE RESOLUTION PASSES — one pipeline list (CLEANUP STAGE 2, 2026-12-20: the *_PASS_OLD restores are deleted;
   each pass is the only path for its part). schedStep arms one shared context per step (KPASSCTX, and HPASSCTX
   for the hook) after setCi resolves the step's chord, and advance() clears it; a pass therefore only ever
   judges emissions of the step being scheduled, against the chord track (50f-chordtrack.js: chordAt + legal).
   Each part's funnel asks its pass first; null from the pass means the funnel's own fallback decides (chordFix
   for bass/strings, emit-as-dealt for keys, chordFix for the hook's off/home population only).

   | Part    | Pass file        | Pass entry      | Funnel (42-voices.js) | Judges |
   |---------|------------------|-----------------|-----------------------|--------|
   | keys    | 50g-keypass.js   | keysPassSegs    | keysNote              | every keys tone at every step it sounds |
   | hook    | 50h-hookpass.js  | hookPassSegs    | leadNote              | every hook tone (following/reshaping population) |
   | strings | 50i-strpass.js   | strPassLine / strChordPlan | hsNote / keysNote (forceStr) | the high line per emission; held chords per chord |
   | bass    | 50j-basspass.js  | bassPassSegs    | bassNote              | the bass pitch at every step it rings |
   | guitar  | 50k-gtrpass.js   | gtrPassStroke   | chankHit (here)       | every tone of a dealt stroke at every step it rings |
   Strings voicings (50i2-strvox.js strVoxSegs) ride the strings pass's context. mayAlter / mayAlterPat gate
   every pass: user material is never judged. */
const sd = () => 60 / S.bpm / 4;
const SEQ_BASS = ['moog', 'pulse'];
/* PENTA: the hook avoids the 2nd and 6th of the scale (minor/major pentatonic), the safest notes over any chord */
function pentaSnap(m) {
  if (!S.penta) return m;
  const pc = (((m - S.key) % 12) + 12) % 12;
  if (pc === SCALE[1] || pc === SCALE[5])
    return m + (pc === SCALE[1] ? 1 + (SCALE[2] - SCALE[1] - 1) : -(SCALE[5] - SCALE[4]));
  return m;
}
/* where the clap lands against the snare: each beat style has its own (rushed ahead, or a flam behind) */
function clapOff() {
  const sp = S.players.drums.spec,
    T = sp && sp.tpl != null ? DRUM_ALL[sp.tpl] : null;
  return T && T.cf != null ? T.cf / 1000 : 0.011;
}
/* which bars get two chords: 0 none, 1 bar 4, 2 bars 2 and 4, 3 every bar */
let SPLITNCI_OLD = true; /* SPLIT NEXT-CHORD FIX: true = the v1.908 next chord after a split half bar (see setCi). Default TRUE: Wim, blind, 2026-12-17, slightly preferred the old push on groove #18 — the fix stays one flag away, untested further */
const splitBar = b => halfCi(b) != null || splitOld(b);
function splitOld(b) {
  const m = S.split || 0;
  return m === 3 || (m === 2 && b % 2 === 1) || (m === 1 && b === 3);
}
const uiQ = [];
function nextBarTime() {
  if (!S.playing) return ctx.currentTime + 0.5;
  return S.nextT + ((16 - (S.vstep % 16)) % 16) * sd();
}
function start() {
  /* v1.480 one owner of the sound: while REVIEW is open only REVIEW starts the band */
  if (typeof revBlocksStart === 'function' && revBlocksStart()) return;
  ensureAudio();
  if (S.playing) return;
  /* PERF STAGE 2 (S1): a groove load renders its kits in slices (kitLoad, 41-drums.js); while they are
     still rendering, start() waits here and kitGateKick() calls start() again when both kits are in —
     the band never starts on the previous groove's kit, and the load tap never blocks on the render.
     Only a load arms the gate: a start() that did not come from a load (the scorecard's stop → start,
     a plain PLAY tap) keeps its old contract and is never held. */
  if (kitGateBlock()) return;
  /* NOTHING SOUNDS YET (2026-12-21, the STAYS / RIDES open point): SOUNDING kept the notes of the last playback, and a
     plan that restarts its clock at 0 (an offline render, the lab, the TODAY planners) saw them as held — the hook pass
     stepped its landings around another groove's keys, so the first loop after a groove change differed from every
     later one. A start begins with nothing held. */
  SOUNDING.length = 0;
  if (typeof arrAtStart === 'function') arrAtStart(); /* SCORE ENGINE prototype: an arranged item plans its groove here, once the kits are in */
  if (typeof arrDice === 'function') arrDice(); /* SCORE ENGINE prototype: the plan and playback roll the same dice (52-arranger.js) */
  /* KEEP PITCH: stretch the loop before the first beat, not during it */ try {
    if (SMP && typeof smpPlayBuf === 'function') smpPlayBuf(false);
  } catch (e) {
    quiet(e);
  }
  S.playing = true;
  keepAwake(true);
  try {
    kitWarmGroove();
  } catch (e) {
    quiet(e);
  }
  S.nextT = (PLAN_ONLY() ? 0 : ctx.currentTime) + 0.08;
  S.vstep = S.barLoop != null && S.mode !== 'track' && S.kp && S.kp.zoom ? S.barLoop * 16 : 0; /* zoomed in on a bar in a writer: PLAY starts on that bar */
  S.abs = 0;
  S.voff = 0;
  S.fillEnd = -1;
  if (S.mode === 'track') {
    if (S.auto) {
      const F = songOrder();
      let i = S.jumpPos != null ? S.jumpPos : F.indexOf(S.blk);
      S.jumpPos = null;
      if (i < 0 || S.songEnded) i = 0;
      S.songEnded = false;
      S.songPos = i;
      S.blk = F[i];
    }
    S.plan = blockPlan(S.blk);
    S.pbar = -1;
    S.qBlk = null;
  }
  if (!PLAN_ONLY()) applyScene(S.fx, 0.02);
  uiQ.length = 0;
  refresh();
}
/* PACK HANDS (v1.006): a pack rides a filter knob through the song the way a producer does by hand. A bar with b.hand = { p, a, z } sweeps
   part p's own filter from a to z times its setting across the bar (a curve, as the ear hears it); a part that is no longer ridden goes back to its setting */
const handOn = {};
function handBar(b, t, x) {
  if (!ctx || !M.lpf) return;
  const h = b && S.mode === 'track' ? b.hand : null;
  for (const p in handOn)
    if (!h || h.p !== p) {
      if (M.lpf[p]) {
        M.lpf[p].frequency.cancelScheduledValues(t);
        M.lpf[p].frequency.setTargetAtTime(lpfChan(p), t, 0.08);
      }
      delete handOn[p];
    }
  if (!h || !M.lpf[h.p]) return;
  const f = M.lpf[h.p].frequency,
    base = lpfChan(h.p),
    hz = v => Math.max(180, Math.min(18000, base * v));
  f.cancelScheduledValues(t);
  f.setValueAtTime(hz(h.a), t);
  f.exponentialRampToValueAtTime(hz(h.z), t + 16 * x.d);
  handOn[h.p] = 1;
}
function handReset() {
  if (!ctx || !M.lpf) return;
  for (const p in handOn) {
    if (M.lpf[p]) {
      M.lpf[p].frequency.cancelScheduledValues(ctx.currentTime);
      M.lpf[p].frequency.setTargetAtTime(lpfChan(p), ctx.currentTime, 0.05);
    }
    delete handOn[p];
  }
}
function stop() {
  S.playing = false;
  kitGateArm = null; /* PERF STAGE 2: a stop cancels a start still waiting on the kit gate */
  S.walkIn = null;
  /* FAULT HUNT 2026-12-15 (bleed): notes already posted to the worklet are one-shot
     events — without a panic they play out in full after any stop or switch, so a
     long strings voice bled seconds into the next groove/item. hushThen has always
     panicked on the song path; the plain stop path never did. The worklet's panic
     branch now also offs the ps pool (the strings' voices) — both halves are
     needed; panic alone was measured insufficient (ear-proof pair 3). */
  if (MI)
    try {
      MI.port.postMessage({ t: 0, ev: 'panic' });
    } catch (e) {
      quiet(e);
    }
  smpView2(true);
  smpHush(); /* v2.095 the sample loop too: it rang on to the end of its bar, and a quick new PLAY put a second one on top */
  fadeReset();
  VB = null;
  handReset();
  lfoReset();
  contrastReset();
  gmvReset();
  KBED.cur = null; /* the keys bed (50l-keys-bed.js): the panic ended its voices, the next play bows a new one */
  if (S.keyLift) keyLift(false);
  S.landDrop = null;
  keepAwake(false);
  uiQ.length = 0;
  S.ui.s = -1;
  S.qChord = null;
  S.qBlk = null;
  S.live = {};
  if (ctx && M.cut) M.cut.gain.setTargetAtTime(1, ctx.currentTime, 0.01);
  if (ctx && M.sweepLP) M.sweepLP.frequency.setTargetAtTime(20000, ctx.currentTime, 0.05);
  if (ctx && M.sweepHP) M.sweepHP.frequency.setTargetAtTime(20, ctx.currentTime, 0.05);
  refreshLater(); /* PERF STAGE 2 (S2): deferred to the end of the moment — a start() in the same moment supersedes it with its own refresh, so stop → apply → start rebuilds the screen once */
  dirty();
}
const sweepHz = v => Math.min(20000, 260 * Math.pow(2, v * 6.3));

/* v1.1 A9 BRASS FALL: a short saw that drops five semitones and fades, the horn fall-off at the end of a stab */
function brassFall(t, m, dest) {
  if (!ctx || !dest) return;
  const f = mtof(m),
    o = osc('sawtooth', f, t),
    lp = BQ('lowpass', f * 4, 0.8),
    g = G(0);
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * Math.pow(2, -5 / 12), t + 0.22);
  lp.frequency.setValueAtTime(f * 4, t);
  lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.22);
  g.gain.setValueAtTime(0.05, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
  o.connect(lp).connect(g).connect(dest);
  o.start(t);
  o.stop(t + 0.26);
}
/* v1.1 A11 pack moves: a chime sweep into long echoes, a timpani roll into the peak */
function chimeSweep(t) {
  if (!ctx || !M.perc) return;
  const sc = typeof flPcs === 'function' && S.ciNow != null ? flPcs(S.ciNow) : SCALE.map(x => (x + S.key) % 12),
    notes = [];
  for (let o = 0; o < 2; o++) sc.forEach(pc => notes.push(pcNear(pc, 86) + 12 * o));
  notes.sort((a, b) => b - a);
  notes.slice(0, 12).forEach((m, i) => {
    const at = t + i * 0.045,
      f = mtof(m),
      a = osc('sine', f, at),
      b2 = osc('sine', f * 2.76, at),
      g = G(0),
      g2 = G(0);
    g.gain.setValueAtTime(0.05, at);
    g.gain.exponentialRampToValueAtTime(0.0005, at + 1.4);
    g2.gain.setValueAtTime(0.015, at);
    g2.gain.exponentialRampToValueAtTime(0.0003, at + 0.5);
    a.connect(g);
    b2.connect(g2);
    [g, g2].forEach(x => {
      x.connect(M.perc);
      if (M.echoIn) x.connect(M.echoIn);
    });
    a.start(at);
    b2.start(at);
    a.stop(at + 1.5);
    b2.stop(at + 0.6);
  });
}
function timpRoll(t, dur) {
  if (!ctx || !M.drums) return;
  const f = mtof(pcNear(S.key, 43)),
    n = Math.max(8, Math.round(dur / (sd() / 2)));
  for (let i = 0; i < n; i++) {
    const at = t + (i * dur) / n,
      o = osc('sine', f * (i % 2 ? 1.003 : 1), at),
      g = G(0),
      v = 0.08 + (0.3 * i) / n;
    g.gain.setValueAtTime(v, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.45);
    o.connect(g).connect(M.drums);
    o.start(at);
    o.stop(at + 0.5);
  }
}
/* v1.1 A10 MOVING KEYS: a phaser and a tremolo for the electric pianos, a wah for the clavinets */
const KM_EP = new Set(sndList('keys', 'ep')),
  KM_CLAV = new Set(sndList('keys', 'clav'));
function keysMove(t) {
  if (!ctx || !M.post || !M.post.keys || !M.keys) return;
  const kk = keysKind(),
    ep = KM_EP.has(kk),
    cl = KM_CLAV.has(kk),
    ph = ep ? kn('keys', 'kph', 0) : 0,
    tr = ep ? kn('keys', 'ktrem', 0) : 0,
    wa = cl ? kn('keys', 'kwah', 0) : 0;
  if (!M.kmv) {
    if (!ph && !tr && !wa) return;
    const dest = M.pump || M.musicBus,
      lfo = osc('sine', 0.4, 0),
      dep = G(900),
      ap = [];
    lfo.connect(dep);
    let prev = M.post.keys;
    for (let i = 0; i < 4; i++) {
      const a = BQ('allpass', 900, 0.7);
      dep.connect(a.frequency);
      prev.connect(a);
      prev = a;
      ap.push(a);
    }
    const phW = G(0);
    prev.connect(phW).connect(dest);
    const tl = osc('sine', 5, 0),
      tg = G(0);
    tl.connect(tg).connect(M.keys.gain);
    const wl = osc('sine', 2, 0),
      wd = G(900),
      bp = BQ('bandpass', 1100, 4),
      wW = G(0);
    wl.connect(wd).connect(bp.frequency);
    M.post.keys.connect(bp);
    bp.connect(wW).connect(dest);
    /* FIX (stage D): the tremolo and wah LFOs were built but never started, so TREMOLO and WAH stood still */
    tl.start();
    wl.start();
    M.kmv = { phW, tl, tg, wl, wW, lfo, dep }; /* lfo, dep: CHORDS stage D, the PHASER in tempo (kfxBar) */
  }
  const K = M.kmv,
    tt = t || ctx.currentTime;
  K.phW.gain.setTargetAtTime(ph * 0.9, tt, 0.05);
  K.tg.gain.setTargetAtTime(tr * 0.5 * (typeof partGain === 'function' ? partGain('keys') : 0.5), tt, 0.05);
  K.tl.frequency.setValueAtTime(1 / (sd() * 2.5), tt);
  K.wl.frequency.setValueAtTime(1 / (sd() * 2), tt);
  K.wW.gain.setTargetAtTime(wa * 1.6, tt, 0.05);
}
/* v1.1 A3 CHORD MEMORY: the first chord's shape, slid to each new root (the house chord-memory stab) */
/* chord memory: the shape of the first chord on the root of every chord. v1.0 by ear: the shape now slides along the SCALE (every note moves the same number
   of scale steps), so it stays in key. Slid in exact semitones, as an old sampler does, a minor shape landed on major chords and rubbed against the bass, guitar, strings and hook.
   A chord whose root is not in the scale still gets the exact shape */
function parShape(ci) {
  const c0 = S.slots[0],
    sh = chordNotes(c0, 55),
    r0 = (S.key + CH[c0].off) % 12,
    r = (S.key + CH[ci].off) % 12;
  let d = (((r - r0) % 12) + 12) % 12;
  if (d > 6) d -= 12;
  const sc = (SCALES[S.scale] || {}).s,
    pcOf = m => (((m - S.key) % 12) + 12) % 12;
  if (!sc || sc.length !== 7) return sh.map(m => m + d);
  const g0 = sc.indexOf(pcOf(r0)),
    g1 = sc.indexOf(pcOf(r));
  if (g0 < 0 || g1 < 0) return sh.map(m => m + d);
  let dd = g1 - g0;
  if (d < 0 && dd > 0) dd -= 7;
  else if (d > 0 && dd < 0) dd += 7;
  return sh.map(m => {
    let pc = pcOf(m),
      off = 0,
      g = sc.indexOf(pc);
    while (g < 0 && off < 3) {
      off++;
      g = sc.indexOf((pc - off + 12) % 12);
    }
    if (g < 0) return m + d;
    const n = 7 * Math.floor((m - off - S.key) / 12) + g + dd;
    return S.key + 12 * Math.floor(n / 7) + sc[((n % 7) + 7) % 7] + off;
  });
}
/* v1.1 A1 the effects a bar asks for: flanger and phaser on the whole mix, a phaser on the drum tops only. Bars without an effect bring it back to zero */
function fxBar(b, t) {
  if (!ctx || !M.flWet) return;
  const v = b && b.fx ? (b.fxAmt ?? 0.7) : 0,
    k = b && b.fx,
    tc = 0.25;
  fxGateSet('fl', k === 'flanger' ? v : 0, t, tc);
  fxGateSet('ph', k === 'phaser' ? v : 0, t, tc);
  M.flWet.gain.setTargetAtTime(k === 'flanger' ? v * 0.9 : 0, t, tc);
  M.flFb.gain.setTargetAtTime(k === 'flanger' ? 0.2 + 0.6 * v : 0.2, t, tc);
  M.phWet.gain.setTargetAtTime(k === 'phaser' ? v * 0.9 : 0, t, tc);
  if (k === 'hatsph' && !M.hph) hatPhaserInit();
  if (M.hph) {
    fxGateSet('hph', k === 'hatsph' ? v : 0, t, 0.05);
    M.hph.wet.gain.setTargetAtTime(k === 'hatsph' ? v * 0.8 : 0, t, 0.05);
    M.hph.lfo.frequency.setValueAtTime(1 / (16 * sd()), t);
  }
}
/* what happens on the first 16th of a bar */
const FLY_PARTS = ['bass', 'keys', 'chank', 'perc', 'lead', 'hstr'];
function partIn(b, p) {
  if (b.mute && b.mute[p]) return false;
  /* STAGE 1: a verse bar flagged vLead / vAns carries the pair's B layer (50p-vlayer.js) */
  if (p === 'lead') return !!b.hook || !!b.vLead;
  if (p === 'hstr') return !!b.strings || !!b.vAns;
  if (p === 'bass') return (b.parts || []).includes(p) && !b.bassOut;
  return (b.parts || []).includes(p);
}
/* v1.429 THE FADE-OUT: like most disco records, a song that ends in its OUTRO fades out over its last 16 bars (not in DJ EDIT and DJ CUT,
   which keep the full beat outro to mix out of, and not when ENDING is set to FULL OUTRO in the song length sheet). Called every bar in a song */
const FADE_BARS = 16,
  FADE_NO = ['dj', 'djcut'];
const fadeOn = () =>
  (S.fadeOut == null ? packFades() : S.fadeOut !== false) && !FADE_NO.includes(formOf()) && songOrder().at(-1) === 7;
function fadeBar(t) {
  if (!M.fade) return;
  const g = M.fade.gain,
    F = songOrder(),
    at = (S.songPos || 0) * 8 + S.pbar,
    from = F.length * 8 - FADE_BARS;
  if (S.mode === 'track' && S.auto && !S.revShort && fadeOn() && at === from) {
    g.cancelScheduledValues(t);
    /* v2.140: a fade you can follow to the end, as on a record: about -4 dB after 4 of the 16 bars, -10 halfway, -20 after 12, then away.
       It went 4 dB a bar in a straight line, so the last 7 bars (14 s of the song) were as good as silent */
    g.setValueAtTime(1, t);
    for (let k = 1; k <= 64; k++) g.linearRampToValueAtTime(Math.max(0.0005, Math.pow(1 - k / 64, 1.65)), t + (k / 64) * FADE_BARS * 16 * sd());
    M.fading = true;
  } else if (M.fading && (at < from || S.mode !== 'track' || !S.auto)) fadeReset(t);
}
function fadeReset(t) {
  if (!M.fade || !ctx) return;
  t = t || ctx.currentTime;
  M.fade.gain.cancelScheduledValues(t);
  M.fade.gain.setValueAtTime(1, t);
  M.fading = false;
}
function barStart(t, x) {
  evoTick(t, 16 * x.d);
  try {
    keysMove(t);
    kfxBar(t); /* CHORDS stage D: the keys' trem and phaser restart in tempo on the bar */
  } catch (e) {
    quiet(e);
  }
  if (!x.track && S.qCard) {
    const c = S.qCard;
    S.qCard = null;
    applyCard(c);
  }
  if (!x.track && S.qChord != null) {
    S.slots[Math.floor(S.vstep / 16) % 4] = S.qChord;
    S.qChord = null;
    saveSoon();
  }
  gateSync(); /* v1.429 */
  /* v1.439 SING: the take you just sang plays in the groove, again whenever it has finished, until you KEEP it or sing AGAIN.
     v1.443 here, before the BUILD screen returns (it never played on BUILD, only in SONG) */
  if (S.singHear != null && S.vox[S.singHear] && S.vox[S.singHear].buf && !voxRing(t + 0.08))
    try {
      playVox(S.singHear, t);
    } catch (e) {
      quiet(e);
    }
  /* v1.443 on BUILD your vocals sing too (from the VOCALS step on): one pad every 4 bars, in turn */
  else if (!x.track && S.mode === 'walk' && S.walk.step >= WALK.indexOf('vox') && x.bar % 4 === 0) {
    const all = S.vox.map((q, k) => (q.buf ? k : -1)).filter(k => k >= 0),
      lead = all.filter(k => !isChoir(S.vox[k])),
      F = lead.length ? lead : all;
    if (F.length && !voxRing(t + 0.08))
      try {
        playVox(F[(x.bar / 4) % F.length], t);
        const back = lead.length && all.find(k => isChoir(S.vox[k]));
        if (typeof back === 'number') playVox(back, t);
      } catch (e) {
        quiet(e);
      }
  }
  if (!x.track) {
    if (M.fading) fadeReset(t);
    return;
  }
  S.pbar++;
  /* a queued block takes over on the next 4-bar line; otherwise the block loops or AUTO moves on */
  if (S.pbar >= 8 || (S.qBlk != null && S.pbar === 4)) {
    S.pbar = 0;
    S.prevBlk = S.blk;
    S.blk = nextBlock();
    /* VARIATION: count how often this block has played in this song; from the second time on it changes a few details */
    if (!S.visits || (S.auto && S.songPos === 0)) S.visits = {};
    S.visits[S.blk] = (S.visits[S.blk] || 0) + 1;
    const PP = S.plan;
    S.plan = blockPlan(S.blk, S.visits[S.blk] - 1);
    try {
      packStagger(S.prevBlk, S.plan);
    } catch (e) {
      quiet(e);
    }
    /* STAGE 0 R6 (pack fences, 2026-12-22): the outgoing block's plan already decided this
       transition at plan time (planTransBuild in 31-packs.js) — take its landing and its
       epic ride unless a manual jump (the qBlk path at bar 3) already set a landing */
    if (PP && !S.landDrop) {
      if (PP._landNext) S.landDrop = PP._landNext;
      if (PP._landEpic && !S.landEpic) S.landEpic = PP._landEpic;
    }
    S.blockFresh = true;
    /* v1.142 REVIEW SONGS: every block plays only its last 4 bars (where its fills, teases and transitions are) */
    if (S.revShort) S.pbar = 4;
    if (S.mode === 'track' && S.songView === 'mix') setTimeout(() => songViewDraw(), 120);
    if (S.landDrop) {
      packLand(S.landDrop, S.plan);
      S.landDrop = null;
    }
    if (S.landEpic) {
      if (S.plan[0] && S.blk !== 5) {
        S.plan.forEach(q => (q.ridePk = true));
      }
      S.landEpic = null;
    }
    /* v1.414 Wim: the parts you set per tile must not fight the pack. The pack's entrances (STAGGER) and landings run after the block is planned,
       so they could take back a part you switched on; your tile settings are applied once more, last, so they always win */
    try {
      blkApply(S.plan, S.blk);
    } catch (e) {
      quiet(e);
    }
    const pk = curPack(),
      kx = blkSet(BLOCKS[S.blk].id).key;
    if (kx === 'up') keyLift(true);
    else if (kx === 'home') keyLift(false);
    else if (pk && (pk.sig === 'keyUp' || (S.packMoves !== false && PACK_KEYUP[pk.id])))
      keyLift(
        tileOn(S.blk, 'key') &&
          ((S.blk === 6 && S.visits[6] >= 2) || (S.keyLift && S.blk !== 7 && S.blk !== 0 && S.blk !== 5))
      );
  }
  try {
    fadeBar(t); /* v1.429 the fade-out over the song's last bars */
  } catch (e) {
    quiet(e);
  }
  const b = thinBar(applyLive({ ...S.plan[S.pbar] })),
    nb = S.plan[S.pbar + 1] || S.plan[0];
  /* v1.103 FLY-IN (v1.104: only in the packs of PACK_FLY): a part that comes in on this bar plays its first note a 16th early, so it flies into the section (the drums stay on the grid) */
  S.flyIn = S.curBar && b && packFly() ? FLY_PARTS.filter(p => partIn(b, p) && !partIn(S.curBar, p)) : [];
  S.curBar = b;
  x.b = b;
  handBar(b, x.t, x);
  /* the last step of THE HOOK GROWS: an echo thrown on the hook every 4th bar */
  if (M.leadEcho) {
    const base = ERA[S.era].le * 0.5,
      thr = b && b.hookDev === 'harm' && x.bar % 4 === 3;
    M.leadEcho.gain.setTargetAtTime(thr && base ? Math.max(0.35, base * 3.5) : base, x.t, 0.01);
  }
  /* v1.015 an export writes a marker at the start of every block, so a DAW opens the song with its sections named */
  if (MREC && S.mode === 'track' && S.pbar === 0)
    (MREC.marks = MREC.marks || []).push([x.t, b.bassBrk ? 'BASS BREAK' : b.brg ? 'BRIDGE' : b.vb ? 'NEW CHORDS' : b.sec || 'SECTION']);
  {
    /* v1.460 Wim: a change in the middle of a block made the progression feel off. The VERSE B chords are decided at the start of a block
       only, and then hold for the whole block (the progression always finishes its cycle) */
    const v = S.pbar === 0 || S.mode !== 'track' ? (b.vb ? (b.brg ? brgSlots() : vbPair()) : null) : VB;
    const chNew = chStep(b); /* pattern B's own chords start with its block */
    if (chNew || String(v) !== String(VB)) {
      VB = v;
      setCi(x);
    }
  }
  /* TRANSITIONS: the last bar of a block looks at the next block. Going up: a riser and a reverse snare into a crash.
     Going down: one beat of silence with an echo throw, so the drop lands. A fill already in that bar wins. */
  if (S.pbar === 0 && S.land) {
    if (!b.crash) b.crash = true;
    S.land = false;
  }
  const PK = curPack();
  if (PK && S.transit !== false && (S.pbar === 4 || (S.qBlk != null && S.pbar === 3))) {
    const nk = peekNext();
    if (nk !== S.blk) {
      /* v1.1: the way into the PEAK always counts as going up (in ROLLER BOOGIE the hook and the peak have the same number of parts, so its big build never played) */ const up =
          nk === 6 && S.blk !== 5
            ? Math.max(1, blockEnergy(nk) - blockEnergy(S.blk))
            : blockEnergy(nk) - blockEnergy(S.blk),
        r = rng(S.blk * 13 + nk * 7 + ((S.visits && S.visits[S.blk]) || 0) * 31);
      if (S.qBlk != null && S.pbar === 3) {
        if (up > 0) {
          S.landDrop = PK.drop[0];
          b.fill = b.fill || PK.fill[0];
        } else if (up < 0) {
          b.hush = true;
        }
      } else if (up > 0) {
        /* STAGE 0 R6: a plan settled at plan time (planTransBuild) already carries its
           transition — the playback build does not run again over it. A queued jump
           (qBlk) still builds live: its target was never in the plan */
        if (!(S.plan && S.plan._ptb) || S.qBlk != null) {
          packBuild(PK, b, r);
          /* v1.751 ENGINE CONFLICTS 3: packBuild writes bars 4-7 after coherencePass already
             separated the moves; re-apply the same one-move rule (claims win) so a build
             cannot re-stack a bar the plan had settled. packDown needs no re-check: it
             clears its own conflicts (tomFill/fill/dub) before setting its move */
          try {
            for (let i = 4; i < 8; i++) if (S.plan[i]) oneMovePerBar(S.plan[i]);
            oneMovePerBar(b);
          } catch (e) {
            quiet(e);
          }
        }
      } else if (up < 0) packDown(PK, b, r);
    }
  }
  if (PK) {
    if (b.revIn) revSnare(t + 16 * x.d, 0.9);
    if (b.revCrash) revCrash(t + 16 * x.d, 0.9);
    if (b.strRun && !b.artic && !showPeak(x)) strRun(t, x.d, x); /* ARRANGER #2: no string run across a marked bar */
    if (b.wash) washBuild(t, b.wash * 16 * x.d);
    if (b.boom) subBoom(t);
    /* v1.211 the packs' own landings */
    if (b.tomFlam) {
      tomHit(t - 0.018, 'tomH', 0.8);
      tomHit(t, 'tomL', 1);
    }
    /* v1.433 a landing chord held for the bar follows a chord change inside the bar (it rang on over the new chord).
       ARRANGER #2: on a HIT or CUT bar the held landing chord stands down — the mark owns the bar */
    if (b.chordHit && !(b.artic === 'hit' || b.artic === 'cut'))
      try {
        ciSegs(x, 16).forEach(([o, n, ci], j) =>
          keysNote(t + o * x.d, chordNotes(ci, 55), n * x.d, { vel: j ? 0.08 : 0.11, ci })
        );
      } catch (e) {
        quiet(e);
      }
    if (b.clapStack) {
      clap(t, 1);
      clap(t + 0.011, 0.8);
      clap(t + 0.024, 0.6);
    }
    if (b.kickDbl) kick(t - x.d * 0.5, 0.9);
    if (b.dubDrop)
      try {
        dubThrow(t, x.ci);
      } catch (e) {
        quiet(e);
      }
    if (b.voxHit) {
      const k = S.vox.findIndex(q => q.buf);
      if (k >= 0) playVox(k, t);
    }
  }
  if (!PK && (S.pbar === 7 || (S.qBlk != null && S.pbar === 3)) && S.transit !== false) {
    const nk = peekNext();
    if (nk !== S.blk) {
      const up = blockEnergy(nk) - blockEnergy(S.blk);
      if (up > 0) {
        if (!b.riser && !b.hush) b.riser = 1;
        revSnare(t + 16 * x.d, 0.9);
        S.land = true;
      } else if (up < 0 && !b.hush && !b.tomFill && !b.riser) {
        b.hush = true;
        b.dub = true;
      }
    }
  }
  if (M.sweepHP) {
    const hz = v => 20 * Math.pow(60, v || 0);
    M.sweepHP.frequency.setValueAtTime(hz(b.hp), t);
    M.sweepHP.frequency.linearRampToValueAtTime(hz(b.hpTo ?? nb.hp), t + 16 * x.d);
  }
  fxBar(b, t);
  M.sweepLP.frequency.setValueAtTime(sweepHz(b.sweep), t);
  M.sweepLP.frequency.linearRampToValueAtTime(sweepHz(Math.min(nb.sweep, S.live.sweep ? b.sweep : 1)), t + 16 * x.d);
  try {
    bloomBar(b, nb, t, 16 * x.d);
  } catch (e) {
    quiet(e);
  }
  /* v1.1 the epic build's string swell: played here, so it is heard even when no strings part was picked */
  if (b.eswell && !b.artic)
    /* ARRANGER #2: no swell under a marked bar (the CUT's air, the HIT's stabs) */
    try {
      /* v1.433 one swell per chord in the bar (a swell over a split bar or a turnaround held the old chord over the new one) */
      ciSegs(x, 16).forEach(([o, n, ci]) => playStr({ t: 'swell', len: Math.max(1, n - 1) }, t + o * x.d, x.d, ci));
    } catch (e) {
      quiet(e);
    }
  /* v1.1 echo throw: the hook's last notes of the block fly off into the echo */
  if (b.throwHook && M.lPP) {
    const g = M.lPP.gain,
      base = kn('lead', 'echo', 0.2) * 0.42;
    g.cancelScheduledValues(t);
    g.setValueAtTime(base, t + 8 * x.d);
    g.linearRampToValueAtTime(Math.max(base, 0.8), t + 11 * x.d);
    g.setTargetAtTime(base, t + 16.5 * x.d, 0.45);
  }
  if (b.crash) crash(t, 1);
  /* v1.445 SYNERGY LANDING: where the crash marks a new section, the whole band hits the one together (+1.5 dB on the downbeat, back within two beats) */
  if (SYN('energy') && b.crash && (b.i ?? S.pbar) === 0 && M.bdyn)
    for (const p in M.bdyn) {
      const g = M.bdyn[p].gain,
        base = synGain();
      g.cancelScheduledValues(t);
      g.setValueAtTime(base * 1.19, t);
      g.setTargetAtTime(base, t + 2 * x.d, 3 * x.d);
    }
  if (b.stab) stringStab(t, x.ci);
  if (b.riser) riser(t, t + b.riser * 16 * x.d);
  /* v1.444 SYNERGY BUILD: the last bar before the band steps up (into a higher section) rises as one: the band swells from -1.5 dB to +0.5 dB,
     the bass drives 8ths and the chords hit every beat (PLAY.bass, PLAY.keys read b._bld) */
  {
    const nk = S.auto && typeof peekNext === 'function' ? peekNext() : null;
    b._bld =
      SYN('energy') &&
      (b.i ?? S.pbar) === 7 &&
      nk != null &&
      nk !== S.blk &&
      (blockEnergy(nk) > blockEnergy(S.blk) || (nk === 6 && S.blk !== 6)) &&
      !b.hush &&
      !b.bassTease &&
      !b.bandStop;
    /* v1.450 SYNERGY: into the BREAK the band stops together: the last beat is one snare hit and an echo throw, then the break starts clean */
    if (
      SYN('energy') &&
      (b.i ?? S.pbar) === 7 &&
      nk === 5 &&
      S.blk !== 5 &&
      !(b.hush || b.stutter || b.powerDown || b.bandStop || b.gap8 || b.dropGap || b.echoOut)
    ) {
      b.hush = true;
      b.dub = true;
    }
    if (b._bld && M.bdyn)
      for (const p in M.bdyn) {
        const g = M.bdyn[p].gain,
          base = synGain();
        g.cancelScheduledValues(t);
        g.setValueAtTime(base * 0.84, t);
        g.linearRampToValueAtTime(base * 1.06, t + 14 * x.d);
      }
  }
  /* SWELL: the next bar's vocal gets its reverse swell now, ending on its downbeat */ if (nb && S.mode === 'track') {
    const tn = t + 16 * x.d;
    voxWith(barPat(nb), () =>
      voxFires(nb)
        .filter(k => S.vox[k].swell && (voxRole(k) === 'drop' || !voxRing(tn + 0.08)))
        .slice(0, 1)
        .forEach(k => playSwell(S.vox[k], tn))
    );
  }
  /* a bar of pattern B sings from pattern B's vocals */
  voxWith(barPat(b), () => {
    const F = voxFires(b).filter(
      k => voxRole(k) === 'drop' || !voxRing(t + 0.08)
    ); /* and it waits while another vocal is still singing (a DROP vocal may cut in) */
    /* v1.127 the tease */
    if (
      !F.length &&
      voxStory() &&
      (b.secId === 'intro' || b.secId === 'grvA') &&
      b.i === 6 &&
      VOX_SLOT !== 'B' &&
      !voxRing(t)
    ) {
      const k = S.vox.findIndex((q, j) => q.buf && voxRole(j) === 'hook');
      if (k >= 0) {
        const q = S.vox[k],
          o = { stut: q.stut, echo: q.echo };
        q.echo = true;
        if (S.pack === 'paris' || S.pack === 'jack') q.stut = true;
        playVox(k, t);
        Object.assign(q, o);
        const cut = t + (2 * 60) / S.bpm;
        try {
          q.liveG.gain.setTargetAtTime(0, cut, 0.03);
          (q.live || []).forEach(s => s.stop(cut + 0.2));
        } catch (e) {
          quiet(e);
        }
        q.liveEnd = cut;
      }
    }
    F.forEach(k => {
      const q = S.vox[k],
        o = { stut: q.stut, echo: q.echo, rev: q.rev, canon: q.canon };
      if (voxStory() && b.secId === 'peak' && S.pack === 'philly' && voxRole(k) === 'hook') q.canon = true;
      if (b.voxMode === 'chop') q.stut = true;
      if (b.voxMode === 'echo' && b.i === 7) q.echo = true;
      if (b.voxMode === 'rev' && b.i === 7) q.rev = true;
      playVox(k, t);
      Object.assign(q, o);
    });
    /* v0.231 HOOK BLOOM: over the block the hook notes grow longer, its filter opens and its reverb grows */ {
      const k = b.bloom;
      S.hookLenMul = k != null ? 1 + 2.5 * k : 1;
      if (M.plSend && M.plSend.lead) {
        const base = M.plBase ?? (M.plBase = M.plSend.lead.gain.value);
        M.plSend.lead.gain.setTargetAtTime(k != null ? base + 0.55 * k : base, t, 0.3);
      }
      if (M.lpf && M.lpf.lead && k != null) M.lpf.lead.frequency.setTargetAtTime(900 + 11000 * k * k, t, 0.4);
      else if (M.lpf && M.lpf.lead && S._bloomWas) M.lpf.lead.frequency.setTargetAtTime(lpfChan('lead'), t, 0.3);
      S._bloomWas = k != null;
    }
    if (b.vox && !F.length) {
      const v = S.vox.find((q, i) => q.buf && i === (S.abs >> 5) % 4) || S.vox.find(q => q.buf);
      if (v) playVox(S.vox.indexOf(v), t);
    }
  }); /* v0.230: the vocal plan places each vocal; live VOCALS still fires one */
  if (S.blockFresh && b.parts.includes('keys') && S.pbar === 0) pullDown(t, x.ci);
  S.blockFresh = false;
}

/* VERSE B VAMP bass: a two-bar line of its own, the opposite of the verse (a busy verse gets a plain pump, a sparse verse gets octaves) */
const VB_BASS = {
  pump: '0 0 2 A,3 0 1 q,4 0 2,8 0 2 A,12 0 2,16 0 2 A,19 0 1 q,20 0 2,24 0 2 A,28 0 2,30 5 1',
  oct: '0 0 2 A,2 o 1,6 o 2,10 o 1,14 o 2,16 0 2 A,18 o 1,22 o 2,26 o 2,30 o 1'
};
function vbBass() {
  const A = patFor('bass', 'A'),
    n = A.filter(Boolean).length,
    id = n > 22 ? 'pump' : 'oct',
    C = vbBass.c || (vbBass.c = {}),
    dr = S.players.drums && S.players.drums.pat;
  if (!C[id] || C[id].dr !== dr) {
    const h = parseBass(VB_BASS[id], 0.6).slice(0, 32);
    let out = h.concat(h.map(e => (e ? { ...e } : null)));
    /* v1.757 CONFLICTS 16: the vamp line used to bypass the stages every other bass
       pattern goes through (fitPass's drum fit, PHRASE.bass's bar-4 approach), so in a
       vamp the bass alone ignored the groove's fit velocities. It runs through them
       now, cached per drum pattern like patFor. */
    {
      const o = out.slice();
      shapeBar4Pass('bass', o, rng(991));
      out = fitPass('bass', o);
    }
    C[id] = { dr, out };
  }
  return C[id].out;
}
/* ENDINGS: TOGETHER. Every 8th bar the bass and the hook walk up three scale steps into the next chord, in octaves (8ths on the last beat and a half); the chords rest and the kick and snare hit the same three steps */
const togOn = x => (S.togEnd || S.keysLift === 'tog') && x.bar % 8 === 7 && x.bs >= 10 && pownMay('keys', x),
  togIx = x => [10, 12, 14].indexOf(x.bs);
/* ONE NOTE hooks: the hook's filter opens over every 4 bars (unless a pack is already riding it). Called at the start of every bar the hook plays */
function oneNoteSweep(x) {
  const b = x.b;
  if (!S.hookOne || !ctx || !M.lpf || !M.lpf.lead || (b && b.hand && b.hand.p === 'lead')) return;
  const q = x.bar % 4,
    base = lpfChan('lead'),
    f = M.lpf.lead.frequency,
    at = v => Math.max(180, Math.min(18000, base * 0.25 * Math.pow(4.4, v)));
  f.cancelScheduledValues(x.t);
  f.setValueAtTime(at(q / 4), x.t);
  f.exponentialRampToValueAtTime(at((q + 1) / 4), x.t + 16 * x.d);
  handOn.lead = 1;
}
/* ---------- ARRANGER BATCH (JJazzLab / Band-in-a-Box deep dive) ----------
   Playback-time transforms on the sequencer path: what x.pat returns here is what
   PLAY actually sounds (rollNotes has its own copy for display and is untouched).
   Walk mode never reaches them (track only, stamped plan bars). */
/* #1 SIBLING PHRASES: on a block's 2nd and later visits (plan bar .visit >= 1) a
   bounded share of the non-anchor pitched notes move one neighbouring degree.
   Onsets, density, lengths and anchored notes never move; drums/perc are exempt
   (their repetition is identity). Deterministic: the draw is seeded by part +
   card identity + visit, so a song re-renders identically. Parts whose events
   carry no safe degree field are skipped per event, never faked. */
const SIB_PARTS = ['bass', 'lead', 'keys', 'chank', 'hstr'];
/* FAULT HUNT 2026-12-15 — mayAlter: the one shared answer to "may a transform
   move this note?" User-written notes are untouchable: fix (written in the
   editor, hummed or rolled in), anch (the editor's anchor pin), lock. Claude's
   measurement on v1.857: song-mode siblings moved 40.6% of written bass notes
   and 43.8% of written lead notes over repeat visits, because sibEvent only
   skipped anch/ap/ghost. Every SHAPE-stage transform consults mayAlter per
   event (and mayAlterPat for a part whose whole pattern is the player's own:
   a locked part, or a MINE pattern — spec.ownN — outside the writer). */
const mayAlter = e => !(e && (e.fix || e.anch || e.lock || e.mut)); /* FUN FIRST: a MUTATE accident (mut, 50n-mutate.js) is the player's too — no transform moves it */
const mayAlterPat = p => {
  const P = S.players[p];
  return !(P && (P.lock || (typeof mineOwnSpecAny === 'function' && mineOwnSpecAny(p) && ownHeld(P.spec))));
};
const SIB_CACHE = new WeakMap();
function sibSeed(p, visit) {
  const P = S.players[p],
    sp = (P && P.spec) || {};
  let h = 2166136261;
  const str = p + '|' + (sp.title || sp.name || sp.style || '') + '|' + ((P && P.rs) || 0) + '|' + visit;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function sibEvent(p, e, s, r) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
  if (!mayAlter(e) || e.ap != null || e.ghost) return null; /* anchored, written and approach notes are the card's identity — mayAlter is the shared written-note rule (fault hunt 2026-12-15) */
  if (s % 16 === 0) return null; /* a bar's first note never moves */
  if (r() >= 0.38) return null;
  const d = r() < 0.5 ? -1 : 1;
  if (p === 'bass') {
    /* the movable ladder: scale degrees above the root (root tokens 0/o/l, the
       high root h and the mute x are not in it and never move) */
    const LAD = ['2', '3', '4', '5', '6', 'b'];
    const i = LAD.indexOf(e.tone);
    if (i < 0) return null;
    const j = i + d;
    if (j < 0 || j >= LAD.length) return null;
    return { ...e, tone: LAD[j] };
  }
  if (p === 'lead') {
    if (e.c != null) return { ...e, c: e.c + d }; /* chord-degree index: chordTone wraps it safely */
    if (e.i != null && e.m == null && e.mo == null && e.ac == null && e.arp == null) {
      const ni = e.i + d;
      if (ni < 0 || ni > 20) return null;
      return { ...e, i: ni };
    }
    return null; /* motive / arp / accent-marked events are not degree-safe */
  }
  if (p === 'hstr') {
    if (e.t !== 'line' || e.i == null || e.ped) return null; /* pads and hits carry no line degree */
    const ni = e.i + d;
    if (ni < 0 || ni > 17) return null;
    return { ...e, i: ni };
  }
  if (p === 'chank') {
    if (e.ln == null) return null; /* plain strokes have no pitch field to move */
    return { ...e, ln: e.ln + d };
  }
  if (p === 'keys') {
    if (e.inv == null) return null;
    const ni = e.inv + d;
    if (ni < 0 || ni > 3) return null;
    return { ...e, inv: ni };
  }
  return null;
}
function sibPat(p, pat, visit) {
  const c = SIB_CACHE.get(pat);
  if (c && c.p === p && c.v === visit) return c.out;
  const r = rng(sibSeed(p, visit));
  const out = pat.map((e, s) => sibEvent(p, e, s, r) || e);
  SIB_CACHE.set(pat, { p, v: visit, out });
  return out;
}
/* #2 ARTICULATION MARKS: plan-stamped bars (30-blocks.js: PEAK 4/8 = hit, BREAK 1
   = cut, OUTRO 1 = hold) reshape the bar's own slice of the pattern. HIT: every
   pitched note becomes a short accented stab. CUT: pitched layers except the
   bass fall silent after a beat-1 stab. HOLD: the first pitched note of the bar
   sustains it, later pitched onsets are removed. PUSH (anticipation across the
   barline) is deliberately NOT here: patterns are sliced per loop bar, so moving
   an onset across the seam would double it at one barline and drop it at the
   next — unsafe in this representation. */
function articPat(p, pat, b, bar) {
  const kind = b.artic,
    L = pat.length;
  if (!kind || !L) return pat;
  const lb = ((bar % 4) + 4) % 4,
    s0 = lb * 16,
    s1 = Math.min(s0 + 16, L);
  let out = null;
  const cp = () => (out = out || pat.slice());
  if (kind === 'hit') {
    /* the strings hold 1.7x longer in the HOOK and PEAK by design (strSec), so
       their written stab is one step shorter and still lands as a stab */
    const cap = p === 'hstr' && (b.blk === 4 || b.blk === 6) ? 1 : 2;
    for (let s = s0; s < s1; s++) {
      const e = pat[s];
      if (!e || typeof e !== 'object') continue;
      if (!mayAlter(e)) continue; /* written notes keep their length and accent */
      cp();
      const n = { ...e, len: Math.min(e.len || 1, cap) };
      if (e.ring != null) n.ring = Math.min(e.ring, cap); /* a RING stroke's sustain is its ring field, not len */
      if (e.t === 'cm') n.cap = 1.5;
      if (typeof e.v === 'number') n.v = Math.min(1.25, e.v * 1.3);
      else if (p === 'lead' || p === 'bass') n.acc = 1;
      out[s] = n;
    }
  } else if (kind === 'cut') {
    if (p === 'bass') return pat; /* the bass holds the floor through the cut */
    for (let s = s0; s < s1; s++) {
      const e = pat[s];
      if (!e || typeof e !== 'object') continue;
      if (!mayAlter(e)) continue; /* written notes are never cut away */
      const sb = s - s0;
      if (sb >= 4) {
        cp();
        out[s] = null;
      } else if ((e.len || 1) > 4 - sb) {
        cp();
        out[s] = { ...e, len: 4 - sb };
      } else if (e.t === 'cm') {
        cp();
        out[s] = { ...e, cap: 4 - sb }; /* the counter melody holds a bar by itself: it stops with the band */
      }
    }
  } else if (kind === 'hold') {
    let first = -1;
    for (let s = s0; s < s1; s++)
      if (pat[s] && mayAlter(pat[s])) {
        first = s;
        break;
      }
    if (first < 0) return pat;
    for (let s = s0; s < s1; s++) {
      const e = pat[s];
      if (!e || typeof e !== 'object') continue;
      if (!mayAlter(e)) continue; /* written notes are neither held over nor removed */
      cp();
      out[s] = s === first ? { ...e, len: Math.max(e.len || 1, 16 - (s - s0)) } : null;
    }
  }
  return out || pat;
}
/* SHAPE STAGE PASS, block domain (Tier 3 stage 3: SHAPE): one entry for
   both block-visit transforms, called by shapePatPass on the track path
   only, fixed order: (1) siblings on a block's 2nd+ visit, (2) the
   articulation mark. mayAlterPat gates the whole pass (the player's own
   pattern is never reshaped) and mayAlter gates each event inside both
   steps. The third arranger mechanism, the substitute chord, RESISTS
   this pass: it acts inside setCi, where the bar's chord context is
   decided before any pattern is fetched — moving it here would change
   which chord the split/turnaround overrides see. Section levels
   (lvlPlan at block build, lvlOf read in synBar) likewise stay plan-time
   data; their fill/density policy applies through synBar and x.on. */
function arrPat(p, pat, x) {
  if (!x.track || !x.b || !SIB_PARTS.includes(p)) return pat;
  if (!mayAlterPat(p)) return pat; /* the player's own pattern is never reshaped (fault hunt 2026-12-15) */
  let out = pat;
  if ((x.b.visit || 0) >= 1) out = sibPat(p, out, x.b.visit);
  if (x.b.artic) out = articPat(p, out, x.b, x.bar);
  return out;
}
/* #3 SUBSTITUTE CHORD: only in the FINAL hook block of a song with 2+ hooks, in
   its last progression cycle, the cycle's 4th chord is swapped for a chord that
   is already in the song's progression (the home chord, or the 2nd slot when
   the 4th already is home) — every voicing, anchor and STAY/FOLLOW rule then
   resolves it with the existing machinery. */
let _subChKey = null,
  _subChVal = false;
function subChordActive(x) {
  if (!x.track || !S.auto) return false;
  /* setCi runs per step; the answer only changes per bar, so it is memoised */
  const key = x.bar + '|' + S.blk + '|' + (S.songPos || 0) + '|' + S.pbar;
  if (key === _subChKey) return _subChVal;
  _subChKey = key;
  _subChVal = false;
  const hk = BLOCKS.findIndex(q => q.id === 'hook');
  if (hk < 0 || S.blk !== hk || S.slots[3] == null) return false;
  const F = songOrder();
  if (F.filter(q => q === hk).length < 2) return false;
  if (F.slice((S.songPos || 0) + 1).includes(hk)) return false;
  const b = S.plan && S.plan[S.pbar];
  if (!b || (b.i != null ? b.i : S.pbar) < 4) return false;
  _subChVal = slotIx(x.bar, 0) === 3;
  return _subChVal;
}
let CH_PEEK = false;
function setCi(x) {
  if (VB && (S.mode !== 'track' || !S.plan || !S.playing)) VB = null;
  x.ci = slotAt(x.bar);
  x.nci = slotAt(x.bar + 1);
  /* VERSE B VAMP: the last bar before it already leans into the vamp, its own last bar leans back into the verse */
  try {
    const cb = S.curBar;
    if (x.track && cb && cb.i === 7) {
      const nk = peekNext();
      /* into or out of pattern B's own chords: the last bar leans into the chord that comes */
      if (!VB && chOwn() && !CH_PEEK) {
        const np = chNextPat();
        if (np !== chSlot()) {
          CH_PEEK = true;
          try {
            x.nci = chWith(np, () => slotRaw(x.bar + 1));
          } finally {
            CH_PEEK = false;
          }
        }
      }
      if (VB && nk !== S.blk) x.nci = slotRaw(x.bar + 1);
      else if (!VB && nk === 3 && nk !== S.blk && packVamp() && !(S.patB && S.patB.ch)) x.nci = vbPair()[(x.bar + 1) % 2];
    }
  } catch (e) {
    quiet(e);
  }
  /* ARRANGER #3: the substitute chord replaces this bar's slot outright; the split,
     turnaround and band-turnaround overrides below all stand down for it */
  if (subChordActive(x)) {
    x.ci = S.slots[3] !== S.slots[0] ? S.slots[0] : S.slots[1] != null ? S.slots[1] : S.slots[0];
    x.subCh = true;
  }
  /* SPLIT: the second half of a bar already plays the next chord (two chords in one bar) */
  const hc = x.subCh ? null : halfCi(x.bar);
  if (hc != null) {
    /* the bar's own second chord: the first half leans into it, the second half into the next bar */
    if (x.bs >= 8) x.ci = hc;
    else x.nci = hc;
  } else if (!x.subCh && !VB && S.chordRate !== 2 && splitOld(x.bar % 4) && x.bs >= 8) {
    x.ci = x.nci;
    /* SPLIT NEXT-CHORD FIX (Wim's groove #18, 2026-12-17): the chord at the next bar line is the one this half bar
       already plays (slotAt(bar + 1)). The old value, the slot AFTER it, made every "lead into the next chord"
       device fire at the end of a split bar into a chord that does not come: the keys' step-14 push played F#m over
       C#m, the bass's step-14 approach played E# (C# major's third) against the guitar's E. SPLITNCI_OLD = the old. */
    x.nci = SPLITNCI_OLD ? S.slots[(x.bar + 2) % 4] : slotAt(x.bar + 1);
  } /* v1.1 A6 TURNAROUND: every 8th bar plays the V chord, back into bar 1. PASSING CHORD: the last beat before a change slides in from a half step below */
  /* v1.465 the band turnaround's chord (flBar): the second half of the 8th bar turns to the V, bass and chords together */
  if (!x.subCh && S.flTurn === x.bar && x.bs >= 8 && !S.turnaround) {
    x.ci = 10;
    x.nci = slotAt(x.bar + 1);
  }
  if (!x.subCh && S.turnaround && x.bar % 8 === 7) {
    if (x.bs < 12 || !S.passing) x.ci = 10;
    x.nci = slotAt(x.bar + 1);
  }
  /* v1.172 APPROACH CHORDS in three kinds: the last beat from a half step below (true / 'b'), the last 8th from below ('e') or from above ('u') */
  if (S.passing && x.bs >= (S.passing === 'e' || S.passing === 'u' ? 14 : 12) && x.nci !== x.ci) {
    const nc = CH[x.nci];
    CH[14] = CH[14] || { n: 'pass' };
    CH[14].off = (nc.off + (S.passing === 'u' ? 1 : 11)) % 12;
    CH[14].t = nc.t;
    CH[14].v = nc.v;
    CH[14].n = nc.n;
    /* v1.182 only the chords slide in (Wim heard weird, clashing notes): bass, hook and guitar stay on the chord that sounds.
       CLAUDE NOTE-FAULTS #2: that left the keys alone on a chord a semitone
       from the next one while the whole band stayed behind, so the passing
       chord no longer sounds: x.kci is never set (Wim rated NO PASSING,
       strong, 2026-12-15; the A/B flag was deleted in v1.865). */
  }
  /* v1.737 which slot sounds (for slash bass); turnaround/passing chords belong to no slot */
  x.slot = x.ci === slotAt(x.bar) || (splitBar(x.bar % 4) && x.bs >= 8) ? slotIx(x.bar, x.bs) : null;
  x.nslot = hc != null && x.bs < 8 ? null : slotIx(x.bar + 1, 0);
  if (S.turnaround && x.bar % 8 === 7) x.slot = null;
  S.ciNow = x.ci;
  S.bsNow = x.bs;
}
/* v1.321 when the hook's notes start (audio clock), so chords and guitar can step aside: about 2 dB softer on those hits */
const HOOK_HITS = [];
const hookHitAt = t => HOOK_HITS.some(h => Math.abs(h - t) < 0.035);
/* is the hook playing a note on this 16th (one that starts here or still rings from the 3 before)? */
function hookBusy(x) {
  const P = x.pat('lead');
  if (!P || !P.length) return false;
  for (let k = 0; k < 4; k++) {
    const e = P[(x.s - k + P.length) % P.length];
    if (e && (k === 0 || (e.len || 1) > k)) return true;
  }
  return false;
}
const PLAY_ORDER = [
  'drums',
  'perc',
  'bass',
  'lead',
  'hstr',
  'keys',
  'chank'
]; /* v1.108 chords before guitar: the guitar answers where the chords really land (also when they are pushed) */
/* ---------- FEEL STAGE PASS (Tier 3 stage merge, stage 1: FEEL) ----------
   Every part's posted notes take their timing and velocity from the four
   fields this pass builds on the step context — x.sw, x.f, x.jit, x.hv —
   so this function is the FEEL stage's single application point, called
   once per step from schedStep at the exact point where these fields were
   built inline before the merge. Fixed order: (1) swing offset, (2) the
   step's HUMAN amount, (3) pocket + per-note looseness, (4) drum/perc
   jitter, (5) velocity humanisation. The dice draws keep their order, so
   the random-draw sequence through a step is unchanged. The stage's data
   — the pocket (feelMs/feelT), the DRUMMERS table, human() — stays in
   47-groove.js: the FEEL page's pocket picture reads it too. */
function feelPass(x, d) {
  /* (1) swing: every second 16th lands late by a fixed amount (50% = straight, 58% = deep house shuffle) */
  x.sw = x.s % 2 === 1 ? (2 * swing() - 1) * d : 0;
  /* (2) HUMAN for this step */
  const hu = human();
  /* (3) pocket + per-note looseness. v1.860 BAND FEEL (Wim: "not a bad GM MIDI player"; Claude measured the
     shipped feel as too small to hear): the pitched parts had NO per-note looseness (only the drummer's fixed
     push/lay-back), drums ±3.5 ms, and the loudness wobble only ever went softer. Now every pitched note
     wanders a few ms (disco ≈ ±5 ms), drums/perc ≈ ±8 ms, and the loudness wobble goes both ways. The kick
     never moves (it reads no feel). */
  /* its own dice (feelRnd): a per-note draw from Math.random would shift every later deal's random stream */
  /* HOOK ROOM: the hook plays on the grid (no pocket, no looseness); its looseness draw is still made, so the
     other parts' dice are unchanged. */
  const f0 = k => feelT(k) + (feelRnd() * 2 - 1) * (0.002 + hu * 0.012);
  x.f = k => (k === 'lead' ? (feelRnd(), 0) : f0(k));
  /* (4) drum/perc jitter */
  x.jit = () => (Math.random() * 2 - 1) * (0.003 + hu * 0.02);
  /* (5) velocity humanisation */
  x.hv = () => 1 + (0.05 + hu * 0.2) * (Math.random() * 2 - 1);
}
/* ---------- SHAPE STAGE PASSES, per-step domain (Tier 3 stage 3: SHAPE) ----------
   The playback-time transforms enter through three named passes with a
   fixed order inside schedStep. The step bodies are the pre-merge
   statements verbatim and in the same order, so the random-draw sequence
   through a step is unchanged.

   shapePatPass(p, x) — pattern fetch, called through x.pat whenever a
   part (or a cross-part read) asks for its pattern: (1) VERSE B bass
   swap or patFor (which applies the bar-4 PHRASE writers through
   shapeBar4Pass), (2) pack half-shift + refit on the track path, or the
   LOOP 8 second half (phrase8Pat/str8Answer) off it, (3) the block
   pass arrPat (siblings, articulation) on the track path.

   shapeStepSetup(x) — before the parts play: (1) synergy bar/step
   (section levels, pocket map + room rules, the band hit's place),
   (2) pad erase (not SHAPE; kept in place between the two because that
   is where it ran), (3) the flourish slot for the bar (flBar/XFORM
   choice at bars 4/8).

   shapeStepPlay(x, rest) — the parts and the band additions: (1) each
   part in PLAY_ORDER, its own PLAY or the flourish that owns it
   (flOwns/flPlay), (2) band hit + synergy answer, (3) verse line,
   (4) break melody, (5) solo line.

   Setup and play are two calls, not one, because schedStep's rest /
   song-end / HIT-crash machinery sits between them and posts notes of
   its own: folding across it would reorder posted notes. What RESISTS
   consolidation here is the per-part SHAPE inside PLAY[p] itself —
   bass approach + PLAY.bass figures, keys PUSH/LIFT, chank FILLS/
   GHOSTS, strings behaviours + counter-melody, drum/perc additions,
   the lead LN-stack arrangement items, hkdNote: each is interleaved
   note-by-note with FIT resolution, VOICE register and FEEL posting,
   and later parts read what earlier parts actually played
   (PLAY_ORDER). Extracting them would reorder draws and posted notes;
   they stay, dispatched by shapeStepPlay step 1, and are revisited
   when FIT (pending Wim's ear) reorders that stack. */
const TALK_SILENT = Array(64).fill(null);
function shapePatPass(p, x) {
  /* FOUR AND FOUR (24b-talk.js): the answer part is silent in the hook's four bars */
  if (p === TALK_ANS && !talkAnsBar(x.bar)) return TALK_SILENT;
  const track = x.track,
    b = x.b;
  /* THE ANSWER STEP (24b-talk.js): in the groove, bars 5-8 of an answer card play its second version (ansHalfB) */
  let L =
    p === 'bass' && track && b && b.vb
      ? vbBass()
      : patFor(p, track && b && b.groove === 'B' ? 'B' : !track && p === TALK_ANS && ansHalfB(x.bar) ? 'B' : 'A');
  if (track && b && b.halfShift === p) {
    const H = halfShifted(L);
    /* v1.757 CONFLICTS 16: the shift used to be applied AFTER patFor, so the drum-fit
       velocities (fitPass's fv, computed against the drum hits) sat 2 steps away from
       the hits they were fitted to. Refit the shifted pattern so fv lands on its own
       steps. */
    L = p !== 'keys' && p !== 'bass' ? H : fitPass(p, H);
  } else if (!track) {
    /* PHRASE ENDS, ONE OWNER (50a-phrase-own.js): a part that does not own this phrase end plays its usual bar
       (no written ending, no bar-8 answer). The hook is left alone: its fourth bar is the melody, not a fill.
       A locked part and a part the user wrote (mayAlterPat) play as written. */
    if (pownLive(x) && x.bar % 4 === 3 && p !== 'lead' && !pownMay(p, x) && mayAlterPat(p)) L = pownUsual(p, L);
    else {
      L = phrase8Pat(p, L, x.bar);
      /* EIGHT BARS (50a2-eight-bars.js, stage B): the groove's small changes in bars 2, 3, 6 and 7 */
      if (x.bar % 4 === 1 || x.bar % 4 === 2) L = ebPat(p, L, x);
    }
    if (p === 'drums' && !PICKUP_OLD && pownLive(x)) L = pownNoPickup(L);
    /* THE LOCK PASS (24b-talk.js): each new layer adapts the earlier ones (shared starts, ends lock) */
    if (!LOCKPASS_OFF && LOCK_PULL[p]) L = lockPat(p, L, x);
    /* THE GLUE piece 2 (24b-talk.js): the band's shared pushes, from the talk map's push track */
    if (!PUSH_OFF && PUSH_PARTS.includes(p)) L = pushPat(p, L, x);
  } else if (pownLive(x) && x.bar % 4 === 3 && p !== 'lead' && !pownMay(p, x) && mayAlterPat(p)) L = pownUsual(p, L); /* PHRASE ENDS in a song */
  /* ARRANGER BATCH: sibling + articulation transforms on the track path (walk
     mode and the display copies in rollNotes keep the dealt patterns) */
  const shaped = track ? arrPat(p, L, x) : L;
  /* FUN FIRST (50n-mutate.js): MUTATE runs last, on what will actually play —
     the accidents are marked mut and mayAlter (above) keeps every later
     transform and pass off them */
  return typeof mutApply === 'function' ? mutApply(p, shaped, x) : shaped;
}
function shapeStepSetup(x) {
  /* v1.452 SYNERGY 2: the bar's energy and pocket map, then the band hit's place */
  try {
    if (x.bs === 0) synBar(x);
    synStep(x);
  } catch (e) {
    quiet(e);
  }
  if (S.padErase) padEraseStep(x);
  gmvStep(x); /* THE BAND MOVES: the filters (50s-band-moves.js) */
  /* v1.194 runs and embellishments at phrase ends (50b-flourish.js) */
  if (x.bs === 0)
    try {
      flBar(x);
    } catch (e) {
      quiet(e);
      S.flNow = null;
    }
  /* SHOWTIME (50r-showtime.js): the band's big moves, and the wild piano and organ */
  if (x.bs === 0)
    try {
      contrastBar(x); /* 30c-contrast.js */
      showBar(x);
      wildBar(x);
    } catch (e) {
      quiet(e);
      S.show = S.wildNow = null;
    }
}
function shapeStepPlay(x, rest) {
  const track = x.track,
    b = x.b;
  /* v1.003: the hook and the strings are planned before guitar and chords, so those can step around what the others play on the same 16th */
  if (!rest)
    for (const p of PLAY_ORDER)
      if (PLAY[p] && (x.on(p) || (p === 'drums' && b))) {
        if (showOwns(p, x) || (p === 'keys' && wildOwns(x))) continue; /* SHOWTIME: this part plays the move (showStep, wildStep) */
        if (b && x.bs === 0 && S.flyIn && S.flyIn.includes(p)) {
          const t0 = x.t;
          x.t = Math.max(t0 - x.d, ctx.currentTime + 0.003);
          try {
            PLAY[p](x);
          } finally {
            x.t = t0;
          }
        } else if (flOwns(p, x))
          try {
            flPlay(p, x);
          } catch (e) {
            quiet(e);
          }
        else PLAY[p](x);
      }
  if (!rest)
    try {
      contrastStep(x);
      showStep(x);
      wildStep(x); /* not x.on: at the end of 8 bars it sends the band home for the drummer's fill, and that is this player's moment */
    } catch (e) {
      quiet(e);
    }
  if (!rest)
    try {
      if (x.hitNow && !nightOn() && !showOn(x)) bandHit(x);
      if (!showOn(x)) synAnswer(x);
    } catch (e) {
      quiet(e);
    }
  /* v1.430 VERSE LINE: in the verses, while the hook waits, the strings play a simple line made from it (hookSimple).
     STAGE 1: where the bar carries a B hook the ghost steps aside (the B hook holds the line) —
     unless the song keeps the ghost on (S.vGhost, both behaviours shipped for the ear pair) */
  if (!rest && track && b && b.verseLine && !b.hook && !b.strings && (typeof vlGhostPlays !== 'function' || vlGhostPlays(b)))
    try {
      verseLine(x);
    } catch (e) {
      quiet(e);
    }

  try {
    breakMel(x);
  } catch (e) {
    quiet(e);
  }
  try {
    if (x.track && x.b && x.b.soloLead) {
      const [snd, lay] = x.b.soloLead,
        L = S.players[lay],
        here = L && !L.mute && !!L.spec;
      soloStep(x, here ? snd : hookTone() || 'minilead');
    }
  } catch (e) {
    quiet(e);
  }
}
/* CALL, AIR, RESPONSE (24b-talk.js): TALK_REST is true only while a step is being planned whose bar belongs to the
   answer or to the air between (a spaced answer card, the answer part playing); leadNote reads it, so every hook note
   of that bar stays silent, whichever path plays it (the pattern, a flourish, a fill). A note you play yourself is
   outside a step and never held back. */
let TALK_REST = false;
function schedStep(t) {
  /* STAGE 1: the B-layer exchange is scoped to the step — schedStepPlan swaps the pair's
     layers in once the step's bar is settled (after barStart), and the swap is undone here
     when the step ends (50p-vlayer.js). Every note path (live, REVIEW, the arranger,
     exports) drives schedStep, so they all agree. */
  try {
    return schedStepPlan(t);
  } finally {
    if (typeof vlStepEnd === 'function') vlStepEnd();
    TALK_REST = false;
  }
}
function schedStepPlan(t) {
  const d = sd(),
    track = S.mode === 'track' && S.plan;
  /* the engine's tempo (for the WOBBLE bass) follows whatever changed it */ if (schedStep.bpm !== S.bpm) {
    schedStep.bpm = S.bpm;
    try {
      miPost({ ev: 'cfg', bpm: S.bpm });
    } catch (e) {
      quiet(e);
    }
  }
  if (track) chStep(S.curBar);
  const x = { t, d, track, s: S.vstep % 64, bs: S.vstep % 16, bar: Math.floor(S.vstep / 16) };
  if (x.bs % 4 === 0) driftStep(t); /* v1.425 the filter drift, one step a beat */
  lfoStep(t, x); /* v1.972 FILTER LFO (46j-lfo.js): a ramp a 16th, only for parts that have it on */
  setCi(x);
  /* SIMPLIFICATION STEP 2: the keys resolution pass (50g-keypass.js) may only
     run on this step's plan emissions — arm its context now that the step's
     chord is resolved; advance() clears it when the step is done */
  KPASSCTX = { v: S.vstep, t, d };
  HPASSCTX = { v: S.vstep, t, d }; /* SIMPLIFICATION STEP 3: the hook resolution pass (50h-hookpass.js), armed and cleared with the keys pass's context */
  /* v1.750 an export remembers the chord that sounds at every bar line, so the MIDI gets a chord guide track
     and the info file can name the progression per section (the notes are frozen here, key lifts included) */
  try {
    if (x.s % 4 === 0) hookMeter(); /* v1.514 PERF: the hook lift only needs a few samples a bar, not every 16th */
  } catch (e) {
    quiet(e);
  }
  if (x.bs === 0) {
    try {
      hookRide(t);
      topLiftSet(t);
      yieldBar(x, t);
      walkInBar(x);
    } catch (e) {
      quiet(e);
    }
    barStart(t, x);
    try {
      hookOpen(t);
    } catch (e) {
      quiet(e);
    }
  }
  /* STAGE 1: with the bar settled (barStart has run on bar lines and set S.curBar), exchange
     the pair's layers for this step when the bar carries the B pair (50p-vlayer.js) — before
     playLanes and the part loop post the step's notes; undone in schedStep's finally */
  /* after barStart: the first bar of a block with other chords (BRIDGE, NEW CHORDS, pattern B) was written down with the old one */
  if (MREC && x.bs === 0)
    (MREC.chords = MREC.chords || []).push([t, x.ci, chordNotes(x.ci, 48, true), chordName(x.ci)]);
  if (typeof vlStepBegin === 'function') vlStepBegin();
  playLanes(x.s);
  smpStep(x);
  /* v1.1 fix: right after a block is picked or a groove is loaded the current bar can still be empty for a step; the plan's own bar is used then (it threw "cannot read 'parts' of null" and that step was lost) */
  x.b = track ? S.curBar || S.plan[S.pbar] || S.plan[0] || null : null;
  const b = x.b;
  /* bar 4 of every 4 is the turnaround: drum pickup, bass walk-up, chords pushed early */
  x.turn = track ? S.pbar % 4 === 3 : x.bar % 4 === 3;
  if (M.kickHP) M.kickHP.frequency.setTargetAtTime(b && b.kickHP ? 180 : 20, t, 0.05);
  /* v1.125 the bass tease: muffled while it plays alone, open again on the drop */
  if (x.bs === 0 && M.bassMove) {
    if (b && b.bassTease) {
      M.bassMove.frequency.setTargetAtTime(380, t, 0.05);
      S.teaseOn = true;
    } else if (S.teaseOn) {
      M.bassMove.frequency.setTargetAtTime(20000, t, 0.01);
      S.teaseOn = false;
    }
  }
  /* v1.125 the echo-out ending: one beat, then the echo takes everything */
  if (b && b.echoOut && x.bs === 0 && x.track && S.songPos >= songOrder().length - 1 && M.echoFb) {
    M.echoSend.gain.setTargetAtTime(0.6, t, 0.02);
    M.echoFb.gain.cancelScheduledValues(t);
    M.echoFb.gain.setValueAtTime(0.78, t);
  }
  if (b && b.wobble && x.bs % 4 === 0 && M.sweepLP) {
    M.sweepLP.frequency.setTargetAtTime(x.bs % 8 === 0 ? 700 : 9000, t, x.d * 1.2);
  }
  /* v1.451 SONG PACK CLEAN-UP (measured on every pack, Wim: drop what sounds bad): the TAPE STOP (powerDown) and the whole-mix STUTTER chop
     are gone. The tape stop dragged every note out of tune (4.5% rubbing notes, twice the song average) and the 32nd chop sounds like the phone
     stuttering. The tape stop is now the band stopping together on beat 4 with an echo throw; the stutter is a breath before the next bar */
  if (b && x.bs === 12) {
    if (b.powerDown && !b.hush) {
      b.hush = true;
      b.dub = true;
    }
    if (b.stutter && !b.hush) b.dropGap = true;
  }
  /* v1.1 A11 chime shimmer, timpani roll, ride on the peak */
  if (b && b.chime && x.bs === 0) chimeSweep(t);
  if (b && b.timp && x.bs === 0) timpRoll(t, 16 * d * 0.97);
  /* v1.460 Wim: the ride did not fit most of the time. Now only on the PEAK, only with a live drummer (disco, boogie), and 4 dB quieter */
  const rideOk = () => S.blk === 6 && ['disco', 'boogie'].includes(drummerOf());
  if (RIDE_OLD && b && b.ridePk && !b.hush && rideOk()) {
    const [v, pan] = rideV(x.bs);
    if (v) hit('rd', t + (x.bs % 2 ? (2 * swing() - 1) * d : 0), v * 0.63, pan, M.drums);
  } /* v1.1 fix: this used the swing before it was set for the step (not a number), so the ride threw an error and the step was lost; the ride only plays on even steps, which never swing */
  /* v1.1 A7 the party: group claps on 2 and 4, a whistle call before the drop */
  if (b && (b.clapAlong || b.clapLand) && (x.bs === 4 || x.bs === 12)) partyHit('gclaps', 'congaH', t, 1, 0);
  /* v1.451 the party whistle is gone (a gimmick, and its bars rubbed most: 5%) */
  if (false && b && b.whistle && [8, 10, 12, 13].includes(x.bs))
    partyHit('whistle', x.bs === 12 ? 'congaL' : 'congaH', t, x.bs === 13 ? 0.7 : 1, 0.3);
  /* one beat of silence and a lone snare before a drop */
  /* v1.1 the epic build's doubling drum roll and the string stabs on every beat */
  if (b && b.eroll) epicRoll(b.eroll, t, x.bs);
  if (b && b.stab4 && x.bs % 4 === 0) stringStab(t, x.ci, null, 0.3);
  /* v1.1 stage 3 of the big build: half a beat of silence right before the drop */
  if (b && b.gap8 && x.bs >= 14) {
    advance(t, x, false);
    return;
  }
  if (b && b.hush && x.bs >= 12) {
    if (x.bs === 12) {
      snare(t, 1);
      if (b.dub) dubThrow(t, x.ci);
    }
    advance(t, x, false);
    return;
  }
  /* wrongness-fixes: x.on(p, mus) — with mus set, the part's MUSICAL presence (pattern,
     block plan, walk/sampler gates) ignoring the player's mute/solo switches. Play-time
     resolution of one part's notes must read the other parts through the mus form: a
     part's mute may change only that part's audibility, never any part's notes (the
     hunt proved the plain form rewrote the bass's figure when the strings were muted,
     via the band hit below). Plain x.on(p) is unchanged. */
  x.on = (p, mus) => {
    if (!smpPartOn(p)) return false;
    if (!mus && gmvRest(p, x)) return false; /* THE BAND MOVES (50s-band-moves.js) */
    if (S.walkIn && !walkInOn(p)) return false;
    /* v1.452 the band hit: the parts that play it rest on the and-of-4 and the 16th after (bandHit plays it) */
    if ((x.hitNow || x.hitRest) && (p === 'bass' || p === 'keys' || p === 'chank' || p === 'hstr')) return false;
    /* v1.444 SYNERGY: the band leaves room for the drum fill (the last 3 16ths of a fill bar), then everyone lands on the one together */
    if (
      SYN('room') &&
      (p === 'chank' || p === 'keys' || p === 'perc') &&
      x.bs >= 13 &&
      (b ? b.tomFill || b.fill : x.bar % 8 === 7 && pownMay('drums', x)) &&
      p !== 'drums' &&
      x.on('drums', mus)
    )
      return false;
    if (track && b && b.bassTease) return p === 'bass' && (mus || !S.players.bass.mute);
    if (track && b && b.echoOut && x.bs >= 4 && S.songPos >= songOrder().length - 1) return false;
    if (track && b && b.soloLead && p === 'lead') return false;
    if (track && b && b.bandStop) return false;
    if (track && b && b.mute && b.mute[p]) return false;
    if (S.mode === 'walk') {
      const i = WALK.indexOf(p);
      /* v1.0: everything you already picked keeps playing when you jump back to an earlier step */ return (
        i >= 0 && (i <= S.walk.step || !!S.walk.cur[p]) && (mus || !S.players[p].mute)
      );
    }
    if (!track) return mus ? true : S.solo ? S.solo === p : !S.players[p].mute;
    if (!mus && S.players[p].mute) return false;
    if (!b) return true;
    if (p === 'lead') return !!b.hook || !!b.vLead;
    if (p === 'hstr') return !!b.strings || !!b.vAns || nightArpOn(b); /* DARK HOUSE: the arp joins the hook halfway */
    if (p === 'bass') return b.parts.includes(p) && !b.bassOut;
    return b.parts.includes(p);
  };
  /* SHAPE pattern-fetch pass (shapePatPass, above schedStep) */
  x.pat = p => shapePatPass(p, x);
  TALK_REST = !talkHookBar(x.bar) && !!x.on(TALK_ANS, 1); /* the running bar: FOUR AND FOUR reads it % 8 */
  /* FEEL stage pass: builds x.sw / x.f / x.jit / x.hv for this step (feelPass, above schedStep) */
  feelPass(x, d);
  /* SHAPE per-step setup pass: synergy, then the flourish slot */
  shapeStepSetup(x);
  /* v1.216 the breath before a drop: the last 8th of the bar is silent (the parts rest; the clock still moves on, see advance below) */
  let rest = !!(track && b && b.dropGap && x.bs >= 14);
  /* v1.215 THE END: the last bar of a song (AUTO, the last block) is one final hit on the one (crash, kick, the chord held, the bass root),
     then the band rests for the rest of the bar before the song starts over. A clear ending instead of running straight into the intro */
  if (
    track &&
    b &&
    S.auto &&
    S.pbar === 7 &&
    !S.revShort &&
    S.songPos === songOrder().length - 1 &&
    S.songEndHit !== false
  ) {
    if (x.bs === 0) {
      crash(x.t, 1);
      kick(x.t, 1, 1);
      try {
        keysNote(x.t, chordNotes(x.ci, 55), 12 * x.d, { vel: 0.1 });
        bassNote(x.t + x.f('bass'), bassRoot(x.ci) + voiceOct('bass'), 12 * x.d, { len: 2, tone: '0', raw: 1 });
      } catch (e) {
        quiet(e);
      }
    }
    rest = true;
  }
  /* ARRANGER #2: a HIT bar opens on the one with the drum accent (crash + kick),
     the same voices the song-end hit uses; the pitched stabs are in arrPat */
  if (track && b && b.artic === 'hit' && x.bs === 0) {
    try {
      crash(x.t, 1);
      kick(x.t, 1, 1);
    } catch (e) {
      quiet(e);
    }
  }
  /* SHAPE per-step play pass: parts/flourish dispatch, band additions */
  shapeStepPlay(x, rest);
  if (b && b.dub && x.bs === 12) dubThrow(t, x.ci);
  if (!track && S.vstep % 16 === 0) {
    const tn = t + 16 * x.d;
    voxGrooveFires(((S.vstep / 16) | 0) + 1)
      .filter(k => S.vox[k].swell && (voxRole(k) === 'drop' || !voxRing(tn + 0.08)))
      .forEach(k => playSwell(S.vox[k], tn));
  }
  if (!track && S.vstep % 16 === 0)
    voxGrooveFires((S.vstep / 16) | 0)
      .filter(k => voxRole(k) === 'drop' || isChoir(S.vox[k]) || !voxRing(t + 0.08, q => !isChoir(q)))
      .forEach(k => playVox(k, t));
  advance(t, x, x.on('drums') && x.s % 4 === 0 && !(b && b.noKick));
}
function advance(t, x, k) {
  KPASSCTX = null; /* SIMPLIFICATION STEP 2: the step is done — the keys pass disarms (every schedStep exit passes through here) */
  HPASSCTX = null; /* SIMPLIFICATION STEP 3: the hook pass disarms with it */
  uiQ.push({ t, s: x.s, bar: x.bar, v: S.vstep, k, pbar: S.pbar, blk: S.blk });
  S.lastT = t;
  S.lastAbs = S.abs;
  S.vstep++;
  S.abs++;
  /* v1.0 THIS BAR: while writing a pattern, the groove repeats only the bar you are editing */ if (
    S.barLoop != null &&
    S.mode !== 'track' &&
    S.vstep % 16 === 0
  )
    S.vstep = S.vstep - (S.vstep % 64) + S.barLoop * 16;
}

/* v1.122 BREAK MELODY: in a song's BREAK the pack plays your own hook (the pattern you dealt, hummed or wrote) as a quiet new melody,
   each pack its own way. Bars 1-6: the hook at half speed, long notes, on the pack's sound. Bars 7-8: the real hook fades back in
   on top, so the drop lands on the hook you know. JACK and PLATEAU keep their breaks raw. PACK MOVES off switches it off.
   [sound, how loud, style] arp = ITALO: the hook's notes pulse in 8ths, an octave apart */
/* v1.125 SOLO: an improvised lead over the chords. Phrases of 3 bars and a bar of air; it walks the scale in small steps,
   lands on a chord note on the beat, holds the last note of a phrase, and climbs a little over the section */
function soloStep(x, snd) {
  const pb = S.pbar || 0;
  if (pb % 4 === 3 && x.bs > 2) return;
  const r = Math.random(),
    beat = x.bs % 4 === 0,
    dens = 0.32 + pb * 0.04;
  if (x.bs % 2 && r > dens * 0.6) return;
  if (!(x.bs % 2) && r > dens + (beat ? 0.25 : 0)) return;
  let m = S.soloM || 72;
  const step = [-2, -1, -1, 1, 1, 2, 3][Math.floor(Math.random() * 7)];
  m = scStep(Math.round(m), step);
  if (beat) {
    const ct = chordNotes(x.ci, 48, true).map(q => ((q % 12) + 12) % 12);
    for (let k = 0; k < 3 && !ct.includes(((m % 12) + 12) % 12); k++) m = scStep(m, 1);
  }
  /* v1.433 off the beat too: never a half step above a note of the chord (the solo walked onto the 4th over a major 3rd) */
  for (let k = 0; k < 3 && rubsOn(m, x.ci); k++) m = scStep(m, -1);
  const lo = 67 + Math.min(5, pb),
    hi = 84;
  while (m < lo) m += 12;
  while (m > hi) m -= 12;
  S.soloM = m;
  const last = pb % 4 === 2 && x.bs >= 12,
    /* a held note stops where its chord does */
    room = ciSegs(x, 6)[0][1],
    len = last ? x.d * Math.min(6, Math.max(1, room)) : x.d * Math.min(beat ? 1.8 : 0.9, room);
  leadNote(x.t + x.sw, m, len, Math.random() < 0.15, { kind: snd, vel: beat ? 1 : 0.82, nodbl: 1 });
}
/* v1.3 every pack rides its own way on the peak (velocity per 16th step of the bar, and where it sits left/right):
   philly the classic disco 8ths, munich a quiet machine 16ths, italo bright offbeats, rink 8ths with a skip into the beat,
   sunset soft quarters, cosmic a slow half-time bell, modern offbeat plus a tick, garage the jazz "ding ding-a-ding",
   jack hard offbeats with ghosts (paris and plateau play open hats on the peak instead of a ride) */
const RIDE_STYLE = {
  philly: [[0.4, 0, 0.6, 0], 0.3],
  munich: [[0.42, 0.2, 0.26, 0.2], 0.15],
  italo: [[0, 0, 0.62, 0], -0.25],
  rink: [[0.36, 0, 0.5, 0.26], 0.3],
  sunset: [[0.42, 0, 0, 0], -0.35],
  cosmic: [[0.55, 0, 0, 0, 0, 0, 0.3, 0], 0.45],
  modern: [[0, 0, 0.55, 0.3], 0.2],
  garage: [[0.48, 0, 0, 0, 0.56, 0, 0.32, 0], -0.2],
  jack: [[0, 0.2, 0.66, 0], 0.1]
};
/* v1.323 the ride on the PEAK only where it fits (Wim's ratings: SUNSET 10, MODERN 9, ITALO 9, JACK 8, ROLLER BOOGIE 8; PHILLY 5, MUNICH 4,
   COSMIC 4 and GARAGE 7 play their peak without it) */
const RIDE_PACKS = packTab('ridePk');
/* RIDE OUT (Wim 2026-12-20): no ride on the peak any more (song packs' ridePk, EPIC landings, disco packs' PEAK ride);
   RIDE_OLD = as before. A written ride in a saved beat still plays. */
let RIDE_OLD = false;
function rideV(bs) {
  const [p, pan] = RIDE_STYLE[S.pack] || [[0.4, 0, 0.55, 0], 0.3];
  return [p[bs % p.length], pan];
}
/* v1.311 HALF-BEAT SHIFT (31-packs.js PACK_SHIFT): the same pattern, every note an 8th later (kept per pattern, made once) */
const _halfSh = new WeakMap();
function halfShifted(L) {
  if (!L || !L.length) return L;
  let R = _halfSh.get(L);
  if (!R) {
    const n = L.length;
    R = L.map((_, s) => L[(s - 2 + n) % n]);
    _halfSh.set(L, R);
  }
  return R;
}
const DRUM_DISCO = { philly: 1, munich: 1, italo: 1, rink: 1, sunset: 1, cosmic: 1, modern: 1 };
const BREAK_MEL = {
  philly: ['dxstrings', 0.75, 'half'],
  /* paris: no break melody, its break is the guitar + chords filter loop */
  cosmic: ['spacelead', 0.65, 'half'],
  italo: ['moroder', 0.7, 'arp'],
  munich: ['solinalead', 0.7, 'half'],
  /* modern: no break melody, its hook break brings the hook in for the last two bars */
  sunset: ['solinalead', 0.65, 'sparse'],
  garage: ['dxepiano', 0.7, 'first'],
  rink: ['dxstrings', 0.7, 'half']
};
/* v1.124 the packs tell it differently: half = the hook at half speed; sparse = only its accents and phrase starts;
   first = one long note per bar, the hook's first; arp = half speed with an 8th pulse. The BREAK knob: SHORT no melody, LIGHT just a hint (first) */
function breakMel(x) {
  const B = BREAK_MEL[S.pack];
  if (!x.track || !B || S.packMoves === false || (BLOCKS[S.blk] || {}).id !== 'break') return;
  /* v1.731 break identity (measured: hook notes in 92-100% of break bars in 8 packs): the break
     melody answers in bar 5 only (echo spill reaches the neighbours), so the break keeps its
     own character; italo/cosmic keep the
     full break melody, that is their identity. The last-bar hook tease still leads into the drop. */
  const pb0 =
    x.b && x.b.i != null ? x.b.i : Math.max(0, S.pbar || 0); /* plan bar, not S.pbar (offset while planning ahead) */
  if (S.pack !== 'italo' && S.pack !== 'cosmic' && pb0 !== 4) return;
  if (x.on && x.on('lead')) return;
  const P = S.players.lead,
    bk = pkKn('brk');
  if (!P || P.mute || !P.spec || bk === 0) return;
  const style = bk === 1 ? 'first' : B[2] || 'half',
    pb = pb0,
    keep = [S.hookTone, S.hookEvery, S.hkVelMul];
  try {
    S.hookEvery = 1;
    if (pb >= 6) {
      /* the real hook comes back, softly first */
      S.hkVelMul = pb === 6 ? 0.5 : 0.8;
      PLAY.lead(x);
      return;
    }
    S.hookTone = B[0];
    S.hkVelMul = B[1];
    const L = x.pat('lead');
    if (style === 'sparse' || style === 'first') {
      const e = L[x.s];
      if (!e) return;
      const b0 = Math.floor(x.s / 16) * 16;
      if (style === 'first') {
        if (L.slice(b0, x.s).some(Boolean)) return;
        const x2 = Object.create(x);
        x2.d = x.d * 4;
        PLAY.lead(x2);
        return;
      }
      if (!(e.acc || !L[(x.s + L.length - 1) % L.length])) return;
      PLAY.lead(x);
      return;
    }
    if (x.bs % 2) return;
    const src = ((pb * 16 + x.bs) >> 1) % 64,
      x2 = Object.create(x);
    x2.s = src;
    x2.bs = src % 16;
    x2.bar = Math.floor(src / 16);
    x2.d = x.d * 2;
    if (L[src]) PLAY.lead(x2);
    else if (style === 'arp' && M.lastLead && !rubsOn(M.lastLead, x.ci))
      leadNote(x.t + x.sw, M.lastLead + ((x.bs / 2) % 2 ? 12 : 0), x.d * 0.9, 0, { kind: B[0], vel: 0.75, nodbl: 1 });
  } finally {
    [S.hookTone, S.hookEvery, S.hkVelMul] = keep;
  }
}
/* v1.754 bass batch: INTERNAL APPROACHES. On the records, 37-68% of root changes carry a chromatic approach in
   the last beat of the bar, the last approach note two steps before the barline (step 14), about 60% from below;
   the written cards only ever approach at the loop point (step 63). So at a root change, about 45% of bars get a
   step-14 approach here, at play time, where the true chords are known: a one-step passing note into the next
   root, never held, so it cannot rub. Seeded by the card (rs) and the bar's place in the phrase — the same bar
   gets the same approach every pass. A line you wrote yourself is never touched (FIX NOTES rule), a bar the card
   already walks or approaches is left alone, and the verse-B vamp, the bass lock and BASS ANSWER keep their bars */
/* v1.778 CORPUS FIX: the approach RATE is 0.68. At the pre-batch 0.45 the measured
   rate landed at 13-44% of root changes against the records' 37-68% (italo 14.5 vs
   50.8, sunset 16.2 vs 47.8, plateau 16.3 vs 50.6) — the guards (a written walk in
   the last beat, an accent/ghost/long note on step 14) already keep the bad bars
   out, so the rate itself rose. (The A/B flags for both retired at the v1.861 reset.) */
/* NOTE: a hook register lift (per-world +1..+5 on the chord-hook anchor) was tried in this
   batch and CUT at the gate: the render showed every added clash hit in the lead's pairs
   (chank/keys/strings vs lead +157 hits, mean clash 3.80 -> 4.46, worst groove 17.4 ->
   21.1) — Dasco's hooks sit under the records because its mix is denser, and lifting them
   into the comping registers trades register for rubs. The gap stays open; a deal-time
   clash floor (a later batch) is the right companion for it. */
/* the takeover decision alone, with no note played: shadowMat (47-groove.js) asks the
   same question at generation time, so the materialised shadow hook and the live bass
   can never disagree about whether step 14 was taken over */
/* BASS PEDAL: the bass's effective chords for a step — on a pedal bar the
   bass plays the home chord, and the bar before a pedal bar already aims
   at home (its pushed and approach notes belong to the pedalled bar) */
const bassCiEff = x => (bassPedalBar(x.bar) ? holdCi() : x.ci),
  bassNciEff = x => (bassPedalBar(x.bar + 1) ? holdCi() : x.nci);
function bassApproachTakes(x, occ) {
  if (x.bs !== 14 || x.shadowOnly || VB || S.bassAnswer) return false;
  if (x.track && x.b && x.b.bassLock) return false;
  const sp = S.players.bass && S.players.bass.spec;
  if (ownHeld(sp)) return false;
  if (!CH[bassCiEff(x)] || !CH[bassNciEff(x)] || CH[bassCiEff(x)].off === CH[bassNciEff(x)].off) return false;
  const B = x.pat('bass'),
    b0 = x.s - x.bs;
  if ((B[b0 + 12] && B[b0 + 13] && B[b0 + 14]) || [12, 13, 14, 15].some(k => B[b0 + k] && B[b0 + k].ap != null))
    return false;
  const salt = ((S.players.bass && S.players.bass.rs) || 1) * 31 + (x.bar % 4) * 7;
  if (hash01(salt) >= 0.68) return false;
  if (occ && (occ.acc || occ.ap != null || occ.ghost || (occ.len || 1) > 1)) return false;
  return true;
}
function bassApproach(x, occ) {
  if (!bassApproachTakes(x, occ)) return false;
  const salt = ((S.players.bass && S.players.bass.rs) || 1) * 31 + (x.bar % 4) * 7;
  /* v1.757 the approach note is the generated approach list's chromatic neighbour of the next
     root (chordApproaches, 00-core.js): the same -1 / +1 as the hand-written step before, now
     sourced from the list every chord type carries */
  const ap = chordApproaches(bassNciEff(x))[0],
    apOff = ap ? ap.semi[hash01(salt + 3) < 0.6 ? 0 : 1] : hash01(salt + 3) < 0.6 ? -1 : 1;
  /* wrongness-fixes: the generated approach aims at the NEXT chord, but it sounds
     against the CURRENT one. The approach is FREE (Wim's ear, 2026-12-15: the chord
     check lost both exhibits — with the true faults fixed, the colour tones read as
     colour), so no check is applied here. */
  let am = bassRoot(bassNciEff(x)) + apOff + voiceOct('bass');
  bassNote(x.t + x.f('bass') + (x.s % 2 ? x.sw || 0 : 0), am, x.d * 0.9 * kn('bass', 'len', 1), { len: 1, tone: '0', v: 0.7, raw: 1 });
  return true;
}

/* VOICE added voices (Tier 3 stage 4): the two voices the LN stack adds on top of
   a posted hook note, in their historical order — HARMONY first, then the strings
   double. Called from the LN tail with the final mm, so both read the registered
   pitch exactly as the inline code did. */
function voiceAdded(x, t, mm, len, ll, sl, o) {
  /* HARMONY: in the last PEAK the long hook notes get a quiet second voice a third above, from the scale */ if (
    x.b &&
    x.b.hookDev === 'harm' &&
    len >= x.d * 1.65 &&
    !(o && (o.kind === 'arp' || o.kind === 'acid' || o.nodbl || o.chord))
  )
    leadNote(t + x.f('lead') + x.sw + 0.008, scStep(Math.round(mm), 2), len * ll, 0, {
      ...(o || {}),
      vel: ((o && o.vel) || 1) * 0.5
    });
  /* v1.1 A9 the strings play the hook's notes an octave up */ if (
    (S.strDbl || (x.b && x.b.strDbl)) &&
    x.on &&
    x.on('hstr') &&
    (!x.b || x.b.strings || x.b.hook) &&
    !(o && o.nodbl)
  )
    hsNote(t + x.f('lead') + x.sw, mm + 12, len * ll * 0.95, sl);
}
/* v1.880 RUN-UP MARK: a line note carrying the mark is climbed into — four half steps in the
   four steps before it (at the loop turn for a step-0 note), counted BACK from the pitch the
   marked note will actually play. The landing pitch is resolved here exactly as playStr's line
   branch will resolve it at the target step — hsPitch against that step's own chord (read ahead
   with strChordAhead, which restores the chord state it borrows), the width octave lift, the
   hook lane — so the arrival is exact even when a chord change moves the landing note. The
   climb notes carry their own raw exemption. Called every step from PLAY.hstr's body; it only
   speaks in the four steps before a marked note. */
function strRunup(x, t, d) {
  const P = x.pat('hstr');
  if (!P || !P.length) return;
  for (let back = 1; back <= 4; back++) {
    const e0 = P[(x.s + back) % 64];
    if (!e0 || e0.t !== 'line' || !e0.runup) continue;
    const y = {
        bar: x.bar + (x.bs + back >= 16 ? 1 : 0),
        bs: (x.bs + back) % 16,
        track: x.track,
        b: x.b
      },
      ciL = strChordAhead(y, 0),
      ciN = strChordAhead(y, 16);
    if (ciL == null) continue;
    let m = hsPitch(e0, ciL, ciN == null ? ciL : ciN) + (kn('hstr', 'width', 0.3) > 0.66 ? 12 : 0);
    m = voiceStrLineLane(m, typeof hookMid === 'function' ? hookMid() : null);
    const L = d * 0.95 * strSec() * strPadMul();
    hsNote(t, m - back, L, 0, undefined, 1);
    strHeldLine(t, [m - back], L, [undefined]);
  }
}
/* 2026-12-20: the writer's lane mutes (LANE_MUTE, 56b-keypad.js) — a muted lane's hits leave the step as it plays */
const LANE_FIELDS = { k: ['k'], sn: ['sn', 'gh', 'rs'], cp: ['cp'], ch: ['ch', 'ph'], oh: ['oh', 'ho'], rim: ['rim'] };
function laneMuteDrums(e) {
  if (!LANE_MUTE.drums.size) return e;
  const c = { ...e };
  LANE_MUTE.drums.forEach(l => (LANE_FIELDS[l] || [l]).forEach(f => delete c[f]));
  return c;
}
function laneMutePerc(e) {
  if (!LANE_MUTE.perc.size) return e;
  const c = { ...e };
  LANE_MUTE.perc.forEach(f => delete c[f]);
  return c;
}
/* UI audit Phase 3 (2026-12-21): the drums pattern knobs take away as well as add (centre =
   as made, 46d-tweak.js). Below centre the sequencer thins the card's own hits of that kind;
   the hash is fixed per step, so a loop thins the same way every time it comes round */
const dHash = (n, k) => ((Math.imul(n * 31 + k * 131, 2654435761) >>> 0) % 1000) / 1000;
const dThin = (amt, n, k) => amt < 0 && dHash(n, k) < -amt;
const PLAY = {
  drums(x) {
    if (smpOn()) {
      x.kickOnly = smpKickOnly();
    }
    if (x.b && x.b.kickOnly) x.kickOnly = true;
    const { t, s, bs, bar, b, d } = x,
      e = laneMuteDrums((x.kickOnly ? { k: (x.pat('drums')[s] || {}).k } : x.pat('drums')[s]) || {}),
      kname = kitName(),
      on = x.on('drums');
    /* fills: in the Track step only when the plan asks; in the Hook step every 8 / 16 bars */
    /* PHRASE ENDS, ONE OWNER: in the groove the drummer fills only at a phrase end the drums own */
    let tomFill = b ? b.tomFill : bar % 8 === 7 && pownMay('drums', x),
      snFill = b ? false : bar % 16 === 15 && pownMay('drums', x);
    /* v1.421 FILLS knob: a small snare fill at the end of every 8, 4 or 2 bars (only where the beat plays by itself) */
    const fl = kn('drums', 'fills', 0),
      miniFill =
        !b &&
        fl >= 0.04 &&
        !tomFill &&
        !snFill &&
        bar % (fl < 0.35 ? 8 : fl < 0.7 ? 4 : 2) === (fl < 0.35 ? 3 : fl < 0.7 ? 3 : 1),
      pick = x.turn && !tomFill && !snFill;
    /* UI audit Phase 3: FILLS left of centre thins the drummer's own groove fills. A song's
       block-plan fills (b.tomFill) are the arrangement's, not this knob's — they stay */
    if (!b && fl < 0) {
      if (dThin(fl, bar % 16, 3)) tomFill = false;
      if (dThin(fl, bar % 16, 5)) snFill = false;
    }
    if (on) {
      /* v0.221 drum moves: thin (no snare/clap/open hats), hatsOnly, halfTime, crash4 (a crash on every beat before the drop) */ const hT =
        b && b.halfTime;
      if (togOn(x) && togIx(x) >= 0 && !x.kickOnly && !(b && (b.hatsOnly || b.noKick))) {
        if (!e.k) kick(t, 0.9, kn('drums', 'kick', 1));
        snare(t + x.f('sn'), kn('drums', 'sn', 1) * 0.8);
      }
      if (e.k && !(b && (b.noKick || b.hatsOnly || (hT && bs !== 0 && bs !== 8)))) kick(t, e.k, kn('drums', 'kick', 1));
      if (b && b.crash4 && bs % 4 === 0) crash(t, bs === 12 ? 0.75 : 0.5);
      if (hT && bs === 8 && !b.hatsOnly) snare(t + x.f('sn'), kn('drums', 'sn', 1) * 0.95);
      const hk = b && b.noHat ? 0 : kn('drums', 'hat', 1) * 0.79,
        /* v1.1 hats -2 dB */ sk = kn('drums', 'sn', 1);
      const fh = x.f('hat'),
        fs = x.f('sn');
      if (e.oh && !(b && b.thin) && !dThin(kn('drums', 'ohat', 0), s, 11))
        hat(t + fh + x.sw * 0.5 + x.jit(), true, hk * e.oh * vsmHat(b, 1) * (kname === '808' ? 0.8 : 1) * x.hv());
      if (e.ch) hat(t + fh + x.sw + x.jit(), false, hk * e.ch * vsmHat(b) * x.hv());
      if (kname === '707' && e.ch && S.players.perc.dens > 0.5) tamb(t + x.sw + x.jit(), 0.5 * x.hv());
      if (!(b && (b.roll || b.thin || b.hatsOnly || hT))) {
        if (e.sn)
          snare(
            t + fs + x.jit() * 0.3,
            sk * e.sn * (kname === '909' ? 0.85 : 1) * (e.cp ? 0.75 : 1)
          ); /* v1.448 under a clap the snare sits back 2.5 dB more */
        if (e.cp)
          clap(
            t + fs + clapOff() + x.jit() * 0.3,
            kn('drums', 'cp', sk) * e.cp,
            kname === '909' ? Math.random() * 0.16 - 0.08 : 0
          ); /* v1.436 the 909 clap wandered ±0.3: too wide (Wim), now ±0.08 */
        if ((e.cp || e.sn) && M.bassDuck && bassStyle() !== 'pulse') {
          M.bassDuck.gain.setTargetAtTime(0.84, t + fs, 0.003);
          M.bassDuck.gain.setTargetAtTime(1, t + fs + 0.02, 0.06);
        }
        if (e.gh && !dThin(kn('drums', 'ghost', 0), s, 7)) snare(t + fs + x.jit(), e.gh);
        /* v1.421 GHOSTS knob: quiet snares on the 16ths around the backbeats, where the beat has no snare or clap */
        const gk = kn('drums', 'ghost', 0);
        if (gk >= 0.04 && !e.sn && !e.cp && !e.gh && !x.kickOnly && !LANE_MUTE.drums.has('sn')) {
          const gs = bs === 3 || bs === 11 ? 1 : bs === 7 || bs === 15 ? 0.7 : bs === 14 || bs === 6 ? 0.5 : 0,
            need = gs === 1 ? 0.04 : gs === 0.7 ? 0.35 : 0.7;
          if (gs && gk >= need) snare(t + fs + x.jit(), sk * ghostVel(gk) * gs);
        }
      }
      /* v1.421 OPEN HATS knob: open hats on the offbeats (and the 16ths between them when washy), only where the beat has none */
      {
        const ok = kn('drums', 'ohat', 0);
        if (ok >= 0.04 && !e.oh && !(b && b.thin) && !LANE_MUTE.drums.has('oh')) {
          const off = bs % 4 === 2,
            between = bs % 4 === 3;
          if (off || (ok >= 0.7 && between))
            hat(t + fh + x.sw * 0.5 + x.jit(), true, hk * (off ? 0.3 + 0.55 * ok : 0.25) * x.hv());
        }
      }
      /* v1.127 DRUMS BY SECTION, on any beat (yours too; it only adds hits where your pattern has none):
         PEAK: disco packs a ride on the 8ths, house packs an open hat on every offbeat;
         GROOVE B: disco packs ghost snares before 2 and 4, house packs quiet in-between 16th hats */
      if (x.track && b && S.packMoves !== false && !x.kickOnly && !(b.hatsOnly || b.thin || b.roll)) {
        const sec = (BLOCKS[S.blk] || {}).id,
          disco = DRUM_DISCO[S.pack];
        if (sec === 'peak') {
          if (RIDE_OLD && disco && !b.ridePk && RIDE_PACKS[S.pack] && ['disco', 'boogie'].includes(drummerOf())) {
            const [v, pan] = rideV(bs);
            if (v) hit('rd', t + fh + x.sw, v * 0.57, pan, M.drums);
          }
          if (!disco && bs % 4 === 2 && !e.oh) hat(t + fh + x.jit(), true, hk * 0.45 * x.hv());
        } else if (sec === 'grvB') {
          if (disco && (bs === 3 || bs === 11) && !e.sn && !e.cp && !e.gh) snare(t + fs + x.jit(), sk * 0.16);
          if (!disco && bs % 2 === 1 && !e.ch && !e.oh) hat(t + fh + x.sw + x.jit(), false, hk * 0.28 * x.hv());
        }
      }
      if (e.ph) hatX(t + fh + x.jit(), 'ph', hk * e.ph * x.hv());
      if (e.ho) hatX(t + fh + x.sw + x.jit(), 'ho', hk * e.ho * x.hv());
      /* v1.460 Wim: the ride only sparingly. A beat with a ride plays it in the first half of each 8-bar phrase only, on the beats, 3 dB softer */
      if (e.rd && (x.track && x.b ? (x.b.i ?? S.pbar) : x.bar) % 8 < 4 && x.bs % 4 === 0)
        ride(t + fh + x.jit(), hk * e.rd * x.hv() * 0.7);
      if (e.rs) revSnare(t + fs, sk * e.rs);
      if (e.lz) pew(t);
      /* a soft crash on the 1 after a tom fill, as a drummer would */
      if (!b && bs === 0 && bar > 0 && bar % 8 === 0 && pownMay('drums', { ...x, bar: bar - 1 })) crash(t, 0.45);
      if (e.rim) hit('rim', t + x.sw + x.jit(), e.rim * 0.42 * x.hv(), kname === '808' ? -0.35 : -0.15, M.drums);
      /* variation: soft ghost snares between the backbeats */
      /* v1.1 the same two ghosts every second bar (real loops repeat exactly), not a random set each bar */ if (
        b &&
        b.ghost &&
        !e.sn &&
        !e.cp &&
        !e.gh &&
        bar % 2 === 1 &&
        (bs === 7 || bs === 15)
      )
        snare(t + fs + x.sw + x.jit(), sk * 0.17);
      /* v1.438 THE DRUMMER'S GHOSTS: soft snares around the backbeat, a few each bar and never the same few (DISCO and BOOGIE most, ITALO none) */
      const DR = drummer();
      if (
        DR &&
        DR.ghost &&
        !(b && (b.thin || b.hatsOnly || b.roll || hT)) &&
        !e.sn &&
        !e.cp &&
        !e.gh &&
        (bs === 3 || bs === 6 || bs === 11 || bs === 14) &&
        Math.random() < DR.ghost * 0.55 /* v1.458 more ghost notes (was 0.35) */
      )
        snare(t + fs + x.sw + x.jit(), sk * (0.12 + 0.06 * Math.random()));
      if (b && b.fill) packFill(b.fill, t, bs, d);
      if (snFill && bs >= 13) snare(t, 0.6 + 0.13 * (bs - 12));
      else if (miniFill && bs >= 13 && !LANE_MUTE.drums.has('sn')) snare(t, 0.45 + 0.1 * (bs - 12));
      /* v1.438 where no song pack chooses, the drummer plays the fill of their style */ else if (
        tomFill &&
        bs >= 10 &&
        DR &&
        DR.fill !== 'tom' &&
        !(b && b.fill)
      )
        packFill(DR.fill, t, bs, d);
      else if (tomFill && bs >= 12)
        tomHit(t + x.jit() * 0.5, ['tomH', 'tomH', 'tomM', 'tomL'][bs - 12], 0.85 - (bs - 12) * 0.05);
    }
    /* v1.185 no more 8ths-to-16ths snare rolls (Wim: kindergarten): a drummer's build instead, ghost notes then a syncopated break figure */
    if (b && b.roll) buildFig(t, bs, b.roll, snare, x.jit);
    if (b && b.toms && S.seed[s % 32]) tomHit(t, s % 8 < 3 ? 'tomH' : s % 8 < 6 ? 'tomM' : 'tomL', 0.55);
    if (S.abs < S.fillEnd) tomHit(t, ['tomH', 'tomH', 'tomM', 'tomL'][Math.min(3, 3 - (S.fillEnd - S.abs - 1))], 0.9);
  },
  perc(x) {
    if (SYN('energy') && (S.synE ?? 1) < 0.42 && x.s % 2 === 1)
      return; /* v1.458 low energy: the perc only on the 8ths */
    const e = laneMutePerc(x.pat('perc')[x.s] || {}),
      tp = x.t + x.f('perc') + x.sw + x.jit();
    /* the 16th tambourine: accents on the 8ths, heaviest on 2 and 4 */
    {
      const tl = kn('perc', 'tamb', 0.55);
      /* v1.757 CONFLICTS 17: this layer was independent of the pattern's written
         tambourine (e.tb), so a card with written tambourine got tamb() AND tamb16()
         on the same steps — two samples layered. The layer now sits out steps the
         pattern already plays. */
      if (tl > 0.03 && !e.tb && !(x.s % 2 === 1 && (busy16(x) || percRest()))) {
        const bs = x.s % 16,
          acc = bs % 8 === 4 ? 1 : bs % 2 === 0 ? 0.72 : 0.45;
        tamb16(x.t + x.f('perc') + (x.s % 2 ? x.sw : 0) + x.jit() * 0.6, tl * acc * x.hv(), x.s % 2 === 1);
      }
    }
    const ck = kn('perc', 'conga', 1),
      sh = kn('perc', 'shk', 1),
      cw = kn('perc', 'cow', 1);
    if (e.hi) bongo(tp, true, ck * e.hi * x.hv());
    /* perc velocities come from the maps in 22-pattern-libraries.js */ if (e.lo) bongo(tp, false, ck * e.lo * x.hv());
    if (e.cb) cowbell(tp, cw * x.hv());
    if (e.sh) shaker(x.t + x.f('perc') + x.sw + x.jit(), sh * e.sh * x.hv(), x.s % 2 ? 0.75 : -0.75);
    if (e.tb) tamb(tp, e.tb * x.hv());
  },
  bass(x) {
    if (nightStep('bass', x)) return; /* DARK HOUSE (46l-night.js) */
    const st = bassStyle(),
      pedal = bassPedalBar(x.bar),
      ci = !bassFollows() && !VB ? holdCi() : bassCiEff(x),
      nci = !bassFollows() && !VB ? holdCi() : bassNciEff(x);
    /* v1.444 SYNERGY BUILD: the bass drives 8ths into the next section (root on the beat, the octave on the and), with the kick */
    /* v1.445 the last hit is the band's shared pickup on beat 4 (the 12th 16th), then bass and chords hold their breath with the drums */
    if (x.b && x.b._bld && !x.shadowOnly && !togOn(x)) {
      if (x.s % 2 === 0 && x.bs <= 12)
        bassNote(
          x.t + x.f('bass') * 0.35,
          bassRoot(ci) + voiceOct('bass') + (x.bs % 4 === 2 ? 12 : 0),
          x.d * 1.5 * kn('bass', 'len', 1),
          { len: 2, tone: x.bs % 4 === 2 ? 'o' : '0', v: 0.72 + (0.28 * x.bs) / 12 }
        );
      return;
    }
    if (togOn(x)) {
      const k = togIx(x);
      if (k >= 0 && !x.shadowOnly)
        bassNote(
          x.t + x.f('bass'),
          /* v1.757 the turnaround walk climbs the next chord's own scale (chordStepOff,
             generated from CH) instead of the key scale: same steps, the chord's own colour */
          bassRoot(x.nci) + chordStepOff(x.nci, k - 3) + voiceOct('bass'),
          x.d * 1.6 * kn('bass', 'len', 1),
          { len: 2, tone: '0', raw: 1 }
        );
      return;
    }
    /* PULSE: the long notes pump in 8ths (deeper on the beat), MOVE sets how deep */
    if (st === 'pulse' && M.bassDuck && x.s % 2 === 0 && !x.shadowOnly) {
      const dp = 0.45 + kn('bass', 'move', 0.5) * 0.45,
        t0 = x.t + x.f('bass');
      M.bassDuck.gain.cancelScheduledValues(t0);
      M.bassDuck.gain.setTargetAtTime(1 - dp * (x.s % 4 === 0 ? 1 : 0.7), t0, 0.004);
      M.bassDuck.gain.setTargetAtTime(1, t0 + 0.012, x.d * 0.55);
    }
    const e = x.pat('bass')[x.s];
    /* v1.321 THE LOCK: in the hook sections of the song (packs that do it, PACK_LOCK), the bass borrows up to two of the hook's hits a bar
       where it has a gap (no bass note there, and the one before already stopped): a short root or octave, so bass and hook sound like one riff */
    if (!e && x.track && x.b && x.b.bassLock && !x.shadowOnly && x.on('lead') && !S.bassAnswer) {
      const H = x.pat('lead'),
        B = x.pat('bass'),
        n = B.length || 64,
        h = H && H[x.s % (H.length || 64)];
      /* a gap: no bass note here, and the one before (if any) is short, so it has stopped */
      const gap = k => !B[k % n] && !(B[(k + n - 1) % n] && (B[(k + n - 1) % n].len || 1) > 1);
      if (h && gap(x.s) && hookBusy(x)) {
        const b0 = x.s - x.bs;
        let used = 0;
        for (let k = b0; k < x.s; k++) if (H[k % H.length] && gap(k)) used++;
        if (used < 2)
          bassNote(
            x.t + x.f('bass') + (x.s % 2 ? x.sw : 0),
            bassRoot(ci) + voiceOct('bass') + (used ? 12 : 0),
            x.d * 0.9 * kn('bass', 'len', 1),
            { len: 1, tone: used ? 'o' : '0', v: 0.75 }
          );
      }
    }
    /* v1.754 internal approaches (bassApproach above): fills an empty step 14 at a root change, or takes the step
       over from a plain short note; an accent, an approach or a ghost there is always left as written */
    if (bassApproach(x, e)) return;
    if (!e) return;
    /* v1.215 BASS ANSWERS THE HOOK (an option on the bass, off by default): while the hook plays a note, the bass keeps only its notes on the beat
       and rests between them; in the hook's gaps it plays its full line, so the two take turns */
    if (S.bassAnswer && !x.shadowOnly && x.bs % 4 !== 0 && !e.nx && x.on('lead') && hookBusy(x)) return;
    /* the bass gives way: a dead note that lands on the clap is left out */
    if (e.ghost) {
      const dr = x.on('drums') && x.pat('drums')[x.s];
      if (dr && (dr.cp || dr.sn)) return;
    }
    const m = bassPitchAt(e, x.bs, ci, nci, pedal ? null : x.slot, x.nslot);
    /* SEQUENCER BASS brings its echo twin (a 16th later, to the side); a busy line turns the echo down so it does not smear */ if (
      M.bassEcho
    )
      M.bassEcho.gain.setValueAtTime(
        kn('bass', 'echo', st === 'moog' || bassTone() === 'seq' ? 0.5 : 0) *
          (x.pat('bass').filter(Boolean).length > 26 ? 0.5 : 1),
        x.t
      );
    /* EVOLVE: every long note opens its filter and closes it again; MOVE sets how far */
    if (st === 'evolve' && M.bassMove) {
      const mv = kn('bass', 'move', 0.5),
        t0 = x.t,
        L = e.len * x.d,
        lo = 220 + mv * 120,
        hi = lo * Math.pow(2, 1 + mv * 3.5);
      M.bassMove.frequency.cancelScheduledValues(t0);
      M.bassMove.frequency.setValueAtTime(lo, t0);
      M.bassMove.frequency.exponentialRampToValueAtTime(hi, t0 + L * 0.55);
      M.bassMove.frequency.exponentialRampToValueAtTime(lo * 1.3, t0 + L * 0.98);
    } else if (M.bassMove && x.s === 0) M.bassMove.frequency.setTargetAtTime(20000, x.t, 0.05);
    const gl = Math.pow(kn('bass', 'glide', 0), 1.3) * 0.9 > ((x.s * 37) % 100) / 100;
    /* v1.0 SLIDE: a gentle curve, half way = about 1 note in 5 */ {
      const bm = m + voiceOct('bass') + ((x.b && x.b.bassOct) || 0);
      S.bassHi = Math.max(bm, (S.bassHi || bm) - 0.25);
    }
    /* v1.109 LEAVE A GAP FOR THE HOOK (research doc, bass rules): a bass note between the kicks that lands on a hook note plays softer;
       the root on the kick never gives way, and BASS SHADOW (the hook plays the bass riff itself) is left alone */
    let eb = gl ? { ...e, slide: 1 } : e;
    /* v1.757 CONFLICTS 19: two systems each owned the bass "step back" — this
       hook-collision duck (x0.55) and fitPass's fv duck below multiplied to about
       -8 dB. One owner now: when the pattern carries an fv fit duck, that is the
       step back and the collision duck does not stack on top. */
    if (x.s % 4 !== 0 && !S.hookDbl && x.on && x.on('lead') && !e.fv) {
      const Lp = x.pat('lead'),
        le = Lp && Lp[x.s];
      if (le && Object.keys(le).length) eb = { ...eb, v: (eb.v ?? 1) * 0.55 };
    }
    /* v1.441 SYNERGY: a bass note on the kick lands with it (tight, no slop); a note on the snare without a kick steps back */
    const de = synDrum(x),
      onK = !!de.k && !e.dt;
    if (e.fv) eb = { ...eb, v: (eb.v ?? 1) * e.fv }; /* v1.455 the fit is in the pattern (fitPass) */
    BPASS_MV = 0;
    if (!x.shadowOnly)
      bassNote(
        onK ? x.t + x.f('bass') * 0.35 + x.sw : x.t + x.f('bass') + x.jit() * 0.4 + x.sw + (e.dt || 0) * x.d,
        m + voiceOct('bass') + ((x.b && x.b.bassOct) || 0),
        e.len * x.d * 0.86 * kn('bass', 'len', 1),
        eb
      );
    /* SIMPLIFICATION STEP 5: the pitch the bass pass settled on at the attack (50j-basspass.js) — the doubles
       below (guitar double, UNISON RIFF, the bass-made hooks through BASS_NOW / BASS_HIST) play what the bass plays */
    const mS = m + BPASS_MV;
    /* v1.1 A4 DOUBLES BASS: the guitar plays the bass riff one or two octaves up, muted and picked */
    /* BASS SHADOW: the hook plays the bass riff on its own sound, shifted up by whole octaves so the riff keeps its shape (two parts, one riff) */
    /* v1.424 the card says how: SHADOW STABS only on the 8ths and short, HIGH SHADOW one octave higher (old grooves and BASS SHADOW: every note) */
    const shv = S.hookDbl ? shadowKind() : null;
    if (!e.ghost) {
      BASS_NOW = { m: mS, abs: S.abs, len: e.len || 1 };
      BASS_HIST.set(S.abs, mS);
      BASS_HIST.delete(S.abs - 64);
    }
    if (S.gtrDbl && !e.ghost && !x.shadowOnly && x.on && x.on('chank')) {
      let gm = mS + voiceOct('bass');
      gm = voiceFloor(gm, 52); /* VOICE: guitar-double floor */
      chankHit(
        x.t + x.f('chank') + x.sw + (e.dt || 0) * x.d,
        [gm],
        'l',
        x.s % 2,
        0.85 * x.hv(),
        Math.min(e.len * x.d * 0.75, x.d * 1.5)
      );
    }
  },
  chank(x) {
    if (S.gtrDbl) return;
    /* v1.0 FILLS: the last beat of every 4th or 8th bar gets a fill: double-time scratches into a ring */ {
      const fv = kn('chank', 'fills', 0.4),
        fe = fv < 0.2 ? 0 : fv < 0.6 ? 8 : 4;
      if (fe && x.bs >= 12 && x.bar % fe === fe - 1 && S.mineWriting !== 'chank' && pownMay('chank', x)) {
        const ci = x.ci,
          gp = mayAlterPat('chank') ? { pass: 1 } : undefined /* SIMPLIFICATION STEP 6: the guitar pass, in chankHit */,
          v = gtrVoicing(ci) /* the pass judges the stroke in chankHit; gtrGuard no longer pre-fixes the voicing (CLEANUP STAGE 2) */,
          t = x.t + x.f('chank') + x.sw,
          h = x.hv();
        if (x.bs < 14) {
          chankHit(t, v, 'd', false, 0.8 * h, undefined, gp);
          chankHit(t + x.d / 2, v, 'd', true, 0.65 * h); /* the second scratch of the pair sounds half a step on: outside the pass's step, as dealt */
        } else if (x.bs === 14) chankHit(t, v, 'R', false, h, undefined, gp);
        else chankHit(t, v, 'm', true, 0.7 * h, undefined, gp);
        return;
      }
    }
    const e = x.pat('chank')[x.s];
    if (!e) {
      /* v1.0 GHOSTS: a real rhythm hand keeps swinging in 16ths. On an empty 16th right next to a stroke it now and then brushes the muted strings, very quietly. More with a looser FEEL */
      const Pt = x.pat('chank'),
        N = Pt.length,
        pv = Pt[(x.s + N - 1) % N],
        nx = Pt[(x.s + 1) % N],
        nb = pv || nx;
      if (
        nb &&
        nb.ln == null &&
        S.mineWriting !== 'chank' &&
        /* v1.1 the hand brushes the same spots every 2 bars (exact repeats, like a real loop); bar 8 of each phrase gets its own */ (((x.s %
          32) *
          37 +
          (x.bar % 8 === 7 && pownMay('chank', x) ? 11 : 0)) %
          100) /
          100 <
          GW.ghost * (0.6 + 1.2 * human())
      )
        chankHit(x.t + x.f('chank') + x.sw + x.jit() * 0.6, mayAlterPat('chank') ? gtrVoicing(x.ci).map(m => gtrGuard(m, x.ci)) : gtrVoicing(x.ci), 'g', x.s % 2, 0.2 + 0.14 * Math.random()); /* CHANK CHORD GUARD */
      return;
    }
    if (e.ln != null) {
      const cl = x.turn && x.bs >= 14 ? x.nci : x.ci;
      chankHit(
        x.t + x.f('chank') + x.sw + x.jit() * 0.4,
        [gtrFollows() ? chordTone(cl, e.ln, 52) : gtrHoldFix(chordTone(holdCi(), e.ln, 52), cl)] /* a dealt line/pedal note is posted as written; the guitar pass judges dealt strokes in chankHit, and gtrGuard still re-checks the band devices' own posts (CLEANUP STAGE 2 deleted the gtrGuard arm that used to sit here on GTRPASS_OLD) */,
        'l',
        e.up,
        (e.v || 1) *
          x.hv() *
          (x.on('keys') && Math.abs(keysStabT - (x.t + x.f('chank') + x.sw)) < x.d * 0.6
            ? 0.6
            : 1) /* v1.108 a line note on a chord stab steps back */,
        (e.len || 1) * x.d * 0.95 * kn('chank', 'ring', 1),
        mayAlter(e) && mayAlterPat('chank') ? { pass: 1 } : undefined /* SIMPLIFICATION STEP 6 */
      );
      return;
    }
    const ci = (x.turn && x.bs >= 14) || e.gpush ? x.nci : x.ci; /* a shared push (THE GLUE) is the next chord, early */
    const k = e.k || (e.acc ? 'R' : 'm'),
      sus = k === 'R' && x.bs === 14 && x.bar % 2 === 1 && CH[ci].t[1] === 3;
    /* v1.004 IN DIFFERENT PLACES (as on the records: guitar and keys land in different spots): on a 16th where the chords stab,
       a ringing guitar chord becomes a muted chop. And on a hook note in the guitar's own register the guitar plays softer, so the hook is heard */
    let k2 = k,
      vg = (e.v || 1) * x.hv();
    /* v1.441 SYNERGY: the strokes follow the hi-hat (its timing, its accents); while the hook or a vocal sings, the in-between 16ths rest */
    const dh = synDrum(x),
      hat = dh.oh || dh.ch;
    if (
      !(S.players.chank.spec && S.players.chank.spec.own) &&
      (((synMelody(x) || (S.synE ?? 1) < 0.5) && x.s % 4 === 3) ||
        (SYN('energy') && (S.synE ?? 1) < 0.42 && x.s % 2 === 1)) &&
      k !== 'R' &&
      !e.gpush
    )
      return;
    if (SYN('lock') && x.on('drums')) vg *= hat ? (dh.oh ? 1.1 : 0.9 + 0.2 * Math.min(1, hat)) : 0.86;
    const tg = x.t + (hat ? x.f('hat') : x.f('chank')) + x.sw + x.jit() * (hat ? 0.25 : 0.5),
      gv0 = gtrVoicing(ci, sus),
      gpS = mayAlterPat('chank') && mayAlter(e) ? { pass: 1 } : undefined /* SIMPLIFICATION STEP 6: the guitar pass, in chankHit */,
      gv = mayAlterPat('chank') && !gpS ? gv0.map(m => gtrGuard(m, ci)) : gv0; /* CHANK CHORD GUARD: strokes are pitched from the follow chord; the sounding chord (ci, incl. the turn window) is the law */
    if (
      (k === 'R' || k === 'r') &&
      x.on('keys', 1) /* wrongness-fixes: the keys' musical presence, not their mute switch */ &&
      !SUSTAIN.has(keysKind())
    ) {
      const ke = x.pat('keys')[x.s];
      if ((ke && (ke.stab || ke.v)) || Math.abs(keysStabT - tg) < x.d * 0.6) k2 = 'm';
    }
    if (k2 !== 'm' && k2 !== 'd') {
      const L = leadAt(tg);
      if (L != null && gv.some(m => Math.abs(m - L) <= 5)) vg *= 0.6;
    }
    /* BATCH 4 (3c): a marked ring stroke (e.ring, GEN.chank) carries its sustain length —
       only while it still rings (a stroke the keys stab converted to a muted chop stays a chop) */
    chankHit(tg, gv, k2, e.up, vg, e.ring && (k2 === 'R' || k2 === 'r') ? e.ring * x.d * kn('chank', 'ring', 1) : undefined, gpS);
    /* v1.177 DUCK: a guitar stroke on a chord stab pushes the chords down 3.5 dB for a moment (instead of removing them) */
    if (k2 !== 'm' && M.keysDuck && Math.abs(keysStabT - tg) < x.d * 0.6) {
      const kg = M.keysDuck.gain;
      kg.cancelScheduledValues(tg);
      kg.setTargetAtTime(0.67, tg, 0.004);
      kg.setTargetAtTime(1, tg + 0.06, 0.05);
    }
  },
  keys(x) {
    if (nightStep('keys', x)) return;
    if (togOn(x)) return;
    const kk = keysKind(),
      stabby = !SUSTAIN.has(kk);
    /* v1.444 SYNERGY BUILD: the chords hit every beat, louder each time, into the next section */
    if (x.b && x.b._bld && stabby) {
      if (x.bs % 4 === 0 && x.bs <= 12)
        keysNote(x.t + x.f('keys'), keysFloor(vlead(keysChord(x.ci, 55))), 1.6 * x.d, {
          ci: x.ci,
          stab: 1,
          vel: 0.06 * kn('keys', 'vel', 1) * (0.8 + (0.4 * x.bs) / 12)
        });
      return;
    }
    /* ROCKS OVER THE BASS (50o-keys-rock.js): a rocking bar plays its own figure in place of the card's hits */
    if (S.keysRock && rockStep(x)) return;
    /* chord push: in bar 4 the next chord arrives an 8th early */
    if (x.turn && stabby && x.bs >= 14 && pownMay('keys', x)) {
      if (x.bs === 14 && x.nci !== x.ci) {
        S.pushed = x.bar + 1;
        keysNote(x.t + x.f('keys') + x.sw, keysUpVoice(keysChord(x.nci, 55)), 2 * x.d, { stab: 1, vel: 0.085, ci: x.nci });
      }
      if (x.nci !== x.ci) return;
    }
    if (stabby && x.s % 16 === 0 && S.pushed === x.bar) return;
    const e = x.pat('keys')[x.s];
    let cc = x.kci ?? x.ci;
    /* v1.0 LIFT: how every 4th bar ends */ const lift = stabby && S.keysLift && x.bar % 4 === 3 && pownMay('keys', x) ? S.keysLift : null;
    if (lift === 'rest' && x.bs >= 12) return;
    if (lift === 'hit' && x.bs === 11 && !e)
      keysNote(x.t + x.sw + x.f('keys'), keysFloor(S.parallel ? parShape(cc) : vlead(keysChord(cc, 55))), x.d, {
        ci: cc,
        stab: 1,
        vel: 0.07 * kn('keys', 'vel', 1) * x.hv()
      });
    /* a stab on the last 16th of a bar already plays the next chord (a French/deep house habit) */
    if (e && (stabby || e.gpush) && x.bs === 15 && x.nci !== x.ci) {
      cc = x.nci;
      S.pushed = x.bar + 1;
    }
    /* v1.441 SYNERGY: the chords stop fighting the drums. A busy stab pattern (more than 6 a bar) drops its last-16th stabs; a stab on the snare
       or (off the one) on the kick plays softer; while the hook or a vocal sings, the in-between stabs rest and the rest get shorter */
    let syv = 1,
      syl = 1;
    if (e && stabby && e.stab) {
      const dk = synDrum(x),
        mel = synMelody(x);
      /* v1.455 the busy-pattern and drum fits are in the pattern now (fitPass); here only what changes while playing: room for the hook, the energy */
      const own = S.players.keys.spec && S.players.keys.spec.own;
      if (!own && x.s % 4 === 3 && !e.gpush && (mel || (S.synE ?? 1) < 0.5)) return; /* a shared push (THE GLUE) always lands */
      if (!own && mel && x.s % 2 === 1 && x.bs !== 15) return;
      syv = e.fv || 1;
      if (mel && !own) syl = 0.7;
      /* SINGLE NOTES: an ITALO in-between note rests where the hook plays a note */
      if (e.fill && x.on && x.on('lead', 1)) {
        const L = x.pat('lead');
        if (L && L[x.s % (L.length || 64)]) return;
      }
    }
    if (e) {
      const kv = kn('keys', 'vel', 1) * syv;
      (S.brassFall &&
        keysKind() === 'brass' &&
        e.stab &&
        brassFall(
          x.t + x.sw + x.f('keys') + Math.min(0.25, (e.len || 1) * x.d * 0.8),
          chordNotes(cc, 67).at(-1),
          M.keys
        ),
        keysNote(
          (e.stab ? x.t + x.sw + x.jit() * 0.5 : x.t + x.sw) + x.f('keys'),
          (x.kv = (() => {
            if (S.parallel) return keysFloor(parShape(cc));
            /* THE PART SPREAD (stage D): without a TOP LINE of its own the chord card gets the spread's (a written
               inversion, e.inv 1-3, still wins), and the voicing opens */
            const top = (S.keysTop && KEYS_TOPS[S.keysTop]) || (!e.inv ? spreadTopLine() : null);
            let v = top
              ? voiceNotes(
                  topVoice(keysChord(cc, 55), top[(S.chordRate === 2 ? Math.floor(x.bar / 2) : x.bar) % 4]),
                  0,
                  e.open
                )
              : voiceNotes(vlead(keysChord(cc, 55), e.inv != null), e.inv, e.open);
            if (!e.open) v = spreadOpen(v);
            v = harmRoot(v, cc); /* stage E: a rootless voicing states the root (00c-harmony.js) */
            if (lift === 'up' && x.bs >= 8 && v.at(-1) <= 72) v = v.map(m => m + 12);
            return keysFloor(pedalTop(v, cc));
          })()),
          pedalLen(x, e, e.len * x.d * syl) /* CHORDS stage D: the piano pedal (50m-keys-fx.js) */,
          {
            ci: cc,
            ...e,
            vel:
              (e.v ? 0.04 + 0.045 * e.v : 0.07) *
              kv *
              (e.stab ? (x.bs % 4 === 2 ? 1.12 : x.bs % 4 === 0 ? 0.94 : 1) * x.hv() : 1) *
              (e.stab && x.on('lead') && Math.abs(leadHitT - x.t) < x.d * 0.5
                ? 0.75
                : 1) /* v1.107 the hook has right of way (v1.160: 0.55 -> 0.75, the chords had gone too tame) */
          }
        ));
      /* CHORD TOP reads the top note of the last stab */
      if (x.kv && x.kv.length) S.kvLast = { ci: cc, n: x.kv.slice() };
      /* CHORDS BATCH 2 stage C: the swell under the stabs starts with a stab, at the stab's own time (50l-keys-bed.js) */
      if (e.stab && keysStabT >= x.t - 0.001) kbedStep(x, keysStabT, cc);
    }
  },
  lead(x) {
    if (nightStep('lead', x)) return;
    /* v1.807 TURN SEAM FIX (TODAY, bench tree-seamfix): the band turnaround
       (flBar sets S.flTurn; setCi turns the step chord to the V, chord 10,
       from bs 8 of the turn bar) was designed for BASS AND CHORDS — but the
       hook reads the same step chord, so a chord-mode hook note in the
       turned half re-resolves against the V and transplants (bench exhibit:
       the phrase climax that sounds 68 in every plain bar came out at 83 —
       the chord swap moved its base 70 -> 79 and hookVar's bar-8 up-walk
       took it to 83; the bs 14/15 flourish answers inherit it via
       M.lastLead). In the turn window the hook keeps the bar's own chord,
       in its player and in leadNote's chordFix (S.ciNow) alike; bass and
       chords still turn. hookVar's designed bar-8 up-walk is NOT touched
       (74 vs 68 across statements is by design). */
    if (S.flTurn === x.bar && x.bs >= 8 && !S.turnaround) {
      const keepCi = S.ciNow,
        sx = Object.create(x);
      sx.ci = slotAt(x.bar);
      S.ciNow = sx.ci;
      try {
        return this._leadBody(sx);
      } finally {
        S.ciNow = keepCi;
      }
    }
    return this._leadBody(x);
  },
  _leadBody(x) {
    /* STAGE 3: ARP ON TOP (50q-arptop.js) — the generated second voice reads the lead's
       air for this step before the lead's own dispatch, so it also sounds on the steps
       the dispatch below rests on. It rests itself whenever its layer has no arp on top. */
    try {
      arpTopStep(x);
    } catch (e) {
      quiet(e);
    }
    if (x.bs === 0) oneNoteSweep(x);
    /* CHORD TOP (a hook card): the card's own rhythm, every note the top of the chord that sounds (the last stab's voicing, or the chord itself) */
    if (S.hookTop) {
      const e = x.pat('lead')[x.s];
      if (!e) return;
      const V = S.kvLast && S.kvLast.ci === x.ci ? S.kvLast.n : vlead(chordNotes(x.ci, 55));
      let m = Math.max(...V);
      m = voiceFloor(m, 67); /* VOICE: CHORD TOP line floor */
      /* v1.120: only when the top line moves (and on the bar's first hit): every chord hit made it a busy repeat, not a melody */
      const first = !x
        .pat('lead')
        .slice(Math.floor(x.s / 16) * 16, x.s)
        .some(Boolean);
      if (m === S.ctTop && !first) return;
      S.ctTop = m;
      leadNote(
        x.t + x.sw + x.f('lead'),
        m + voiceOct('lead'),
        Math.min((e.len || 1) * x.d * 0.9, x.d * 3),
        0,
        {
          kind: hookTone(),
          nodbl: 1
        }
      );
      return;
    }
    if (togOn(x)) {
      const k = togIx(x);
      if (k >= 0) {
        let r = bassRoot(x.nci);
        r = voiceFloor(r, 64); /* VOICE: TOGETHER walk floor */
        /* v1.757 walks with the bass: the next chord's own scale steps (chordStepOff) */
        leadNote(x.t + x.f('lead'), r + chordStepOff(x.nci, k - 3) + voiceOct('lead'), x.d * 1.6, 0, {
          kind: hookTone()
        });
      }
      return;
    }
    const ev = S.mode === 'walk' && WALK[S.walk.step] === 'lead' ? 2 : S.hookEvery || 4;
    if (ev > 2 && x.bar % ev >= 2 && !hook4()) return;
    /* CALL, AIR, RESPONSE (24b-talk.js): with a spaced answer card the hook plays only its call bars */
    if (!talkHookBar(x.bar) && (!x.on || x.on(TALK_ANS, 1))) return;
    const e = x.pat('lead')[x.s];
    if (!e) return;
    /* v1.116 GAP HOOKS: skip a note that lands on a chord hit or the 16th after it (v1.119: accented notes always play, so the hook never vanishes) */
    if (!e.acc && hookDodge() && x.on && x.on('keys', 1)) {
      const K = x.pat('keys'),
        n = (K && K.length) || 64;
      const kh = q => q && !q.fill; /* an ITALO in-between note (SINGLE NOTES) rests for the hook, not the other way round */
      if (K && (kh(K[x.s % n]) || kh(K[(x.s + n - 1) % n]))) return;
    }
    /* SKETCH: the first time the hook is heard it leaves out its in-between 16ths (only when most of it sits on the 8ths, so a syncopated hook stays whole) */ if (
      x.b &&
      x.b.hookDev === 'sketch' &&
      x.s % 2 === 1 &&
      e.arp == null &&
      e.ac == null
    ) {
      const A = x.pat('lead').filter(Boolean).length,
        E = x.pat('lead').filter((q, i) => q && i % 2 === 0).length;
      if (E >= 3 && E * 2 >= A) return;
    }
    const lo = voiceOct('lead'),
      ll = kn('lead', 'len', 1),
      lg = kn('lead', 'glide', HOOK_GLIDE[hookRole()] || 0) > ((x.s * 53) % 100) / 100,
      LN = (t, m, len, sl, o) => {
        /* v1.120 LAY BACK: a long LINE note that would start together with a bass note starts a 16th later, so the two don't blur */
        if (len >= x.d * 2.5 && !(o && (o.chord || o.nf || o.shd)) && hookRole() === 'LINE') {
          const Bp = x.pat('bass');
          if (Bp && Bp[x.s % Bp.length]) {
            t += x.d;
            len -= x.d;
          }
        }
        /* v1.757 CONFLICTS 13: FOLLOW OFF (and HOME) is a true bypass of the pitch stack.
           pentaSnap and the <60 register floor used to run even there, so OFF still
           rewrote written notes while the variation/rub/bass moves below were skipped.
           (the old stack retired with the v1.861 TODAY reset). */
        const fwBy = ['off', 'home'].includes(followMode('lead')),
          tp = !!(o && o.tp); /* wrongness-fixes: a scored pitch (hookPitchOf) is final — the transforms below are the old re-derivation and must not touch it */
        let mm = (fwBy || tp ? m : pentaSnap(m)) + lo + (x.b && x.b.hookOct ? 12 : 0);
        /* v1.737 FOLLOW: transform the sounding pitch (the written pattern is untouched) */
        if (followMode('lead') && !tp) {
          const rd = CH[x.ci].off - CH[ancCi()].off,
            m0 = e.c != null || e.mo != null || e.arp != null ? mm - rd : mm;
          /* RESHAPE (2026-12-14): a degree entry's pattern pitch already went
             through hookPitchOf, which reshapes from the exact home pitch —
             running followPitch again here would re-base it on the mm - rd
             estimate and move notes that were already right. Written (fixed)
             pitches never saw hookPitchOf, so they still reshape here. */
          if (!e.anch && (followMode('lead') !== 'reshape' || (e.c == null && e.mo == null && e.arp == null)))
            mm = followPitch('lead', mm, x.ci, m0);
        }
        /* v1.0: CHOP and fancy ARP cards keep their octave jumps: they are lifted as a whole (root at G3 or above), not note by note */ if (
          !(o && (o.nf || o.shd)) &&
          !fwBy &&
          !tp
        )
          mm = voiceLeadFloor(mm); /* VOICE register floor, at its historical point in the LN stack */
        /* v1.115 ANSWER VARIATION: the last note of every 4th bar moves to the next chord tone, down in bar 4 and up in bar 8,
           so the loop answers itself a little differently (repeat the rhythm, change one note) */
        if (o && o.var && !['off', 'home'].includes(followMode('lead'))) {
          const ct = chordNotes(x.ci, 48, true).map(q => ((q % 12) + 12) % 12);
          let q = Math.round(mm) + o.var;
          for (let k = 0; k < 6 && !ct.includes(((q % 12) + 12) % 12); k++) q += o.var;
          if (Math.abs(q - mm) <= 5) mm = q;
        }
        /* v1.0 bug fix: on a strong beat a hook note that sits a half step above a chord note drops onto that chord note. The ACID LINE could land a C on the turnaround's E chord (a half step above its B) */ if (
          x.bs % 4 === 0 &&
          !(o && o.shd) &&
          !tp &&
          !['off', 'home'].includes(followMode('lead'))
        ) {
          const ct = chordNotes(x.ci, 48, true).map(q => ((q % 12) + 12) % 12),
            pc = ((Math.round(mm) % 12) + 12) % 12;
          if (!ct.includes(pc) && ct.includes((pc + 11) % 12)) mm -= 1;
        }
        /* v1.321 NOT THE SAME NOTE AS THE BASS: when bass and hook start on the same 16th on the same note name (the root or the fifth),
           the hook moves to the nearest other chord note, a 3rd or 5th, so the two fill the chord instead of doubling */
        if (
          !(o && (o.nf || o.chord || o.shd || o.tp)) &&
          !['off', 'home'].includes(followMode('lead')) &&
          x.on &&
          x.on('bass', 1) /* wrongness-fixes: the bass's musical presence, not its mute switch */
        ) {
          const Bp = x.pat('bass'),
            be = Bp && Bp[x.s % (Bp.length || 64)];
          if (be && be.tone) {
            const rp = ((bassRoot(x.ci) % 12) + 12) % 12,
              bpc = ['0', 'o', 'l'].includes(be.tone) ? rp : ['5', 'h'].includes(be.tone) ? (rp + 7) % 12 : -1,
              pc = ((Math.round(mm) % 12) + 12) % 12;
            if (bpc >= 0 && pc === bpc) {
              const ct = chordNotes(x.ci, 48, true).map(q => ((q % 12) + 12) % 12);
              for (const dm of [-1, 1, -2, 2, -3, 3, -4, 4]) {
                const q = (pc + dm + 12) % 12;
                if (q !== bpc && q !== rp && ct.includes(q)) {
                  mm += dm;
                  break;
                }
              }
            }
          }
        }
        /* v1.321 the band steps aside: chords and guitar that hit together with a hook note play a little softer (hookHitAt) */
        HOOK_HITS.push(t + x.sw);
        if (HOOK_HITS.length > 48) HOOK_HITS.splice(0, 16);
        /* v1.797 FAULT-CHECK F2: a lead note held across a chord change used to ring on
           at its written pitch even when that pitch rubs the new chord (GOSPEL PUSH's
           changeover hold) — keys/strings were rescued by ciSegs segmentation, the
           lead never was. Now the same rule: segment the hold at chord boundaries
           (ciSegs) and re-voice only the segments whose pitch rubs the chord they
           ring into, to the nearest chord tone. Shadow notes (o.shd) are final
           pitches and stay exempt, like the rub drop above. */
        let heldSegs = null;
        if (!(o && o.shd)) {
          const steps = Math.round((len * ll) / x.d);
          if (steps >= 2) {
            const segs = ciSegs(x, steps);
            if (segs.some(sg => sg[2] !== segs[0][2])) {
              const plan = segs.map(([off, n, ci]) => {
                let m2 = mm;
                if (ci !== segs[0][2] && rubsOn(mm, ci)) {
                  const ct = chordNotes(ci, 48, true).map(q => ((q % 12) + 12) % 12),
                    pc = ((Math.round(mm) % 12) + 12) % 12;
                  for (const dm of [-1, 1, -2, 2]) {
                    if (ct.includes((pc + dm + 12) % 12) && !rubsOn(mm + dm, ci)) {
                      m2 = mm + dm;
                      break;
                    }
                  }
                }
                return [off, n, m2];
              });
              if (plan.some(p => p[2] !== mm)) heldSegs = { plan, steps };
            }
          }
        }
        if (heldSegs) {
          heldSegs.plan.forEach(([off, n, m2], j) =>
            leadNote(
              t + x.f('lead') + x.sw + off * x.d,
              m2,
              (len * ll * n) / heldSegs.steps,
              j === 0 ? sl || (lg && !(o && o.nodbl)) : 0,
              o
            )
          );
        } else leadNote(t + x.f('lead') + x.sw, mm, len * ll, sl || (lg && !(o && o.nodbl)), o);
        voiceAdded(x, t, mm, len, ll, sl, o); /* VOICE added voices, at their historical point after the lead post */
        if (S.brassFall && /brass/.test(hookTone())) brassFall(t + x.f('lead') + x.sw + len * ll * 0.85, mm, M.lead);
      };
    const { t, d, bs, ci } = x;
    if (e.m != null) {
      /* v1.762+ CONFLICTS 15: a materialised shadow note (shadowMat) — its pitch is final
         (resolved against the bass note it shadows), so it plays as-is through LN with
         the shd exemptions: no register floor, no rub drop, no bass-doubling move.
         A derived kind (lv) still gets hkdNote's bar-4 lift, here at playback, against
         the sounding chord — a flourish turnaround can change that chord live. */
      let mm2 = e.m;
      if (e.lv && x.bar % 4 === 3 && x.bs >= 8) {
        const pcs = chordNotes(x.ci, 60, true).map(q => ((q % 12) + 12) % 12);
        for (let q = mm2 + 1; q <= mm2 + 5; q++)
          if (pcs.includes(((q % 12) + 12) % 12)) {
            mm2 = q;
            break;
          }
      }
      LN(t, mm2, e.len * d, 0, { kind: hookTone(), nodbl: 1, vel: e.v, shd: 1 });
    } else if (e.arp != null) {
      const cut = 1 - Math.abs(bs / 8 - 1),
        fx = arpFx(x.b) || {},
        G = arpGate(),
        ac = e.ak && (G === 'accents' || fx.acc);
      /* v1.429 the song shapes the arp (arpFx): THIN keeps the 8ths, HOLD one long note on each beat */
      if (fx.thin && x.s % 2) return;
      if (fx.hold && (x.s % 4 || e.dt)) return;
      const gl = fx.hold
        ? 3.6
        : e.len *
          Math.min(
            1,
            (G === 'short' ? 0.35 : G === 'long' ? 0.97 : G === 'accents' ? (e.ak ? 0.85 : 0.5) : 0.7) * (fx.gate || 1)
          );
      LN(t + (e.dt || 0) * d, arpPitch(e, ci, x.s, fx.dr), gl * d, 0, {
        /* the picked hook sound, like every other lead note: kind 'arp' used
           to pin these notes to the fixed 'moroder' patch, so changing the
           hook's sound changed nothing on an arp pattern (Wim, 2026-12-14).
           nodbl keeps the layer partner off fast arps, as 'arp' did. */
        kind: hookTone(),
        nodbl: 1,
        cut: 0.4 + cut * 2.2 + (ac ? 0.5 : 0),
        /* v1.760 EXTRACT-ALL lane 5: in the records' 16th arps the odd 16ths sit 10-20 velocity
           points under the 8th grid (an accented 8th skeleton with quieter pickups), so the
           odd-step dip deepens from .06 to .12 */
        vel: ac ? 1.12 : G === 'accents' || fx.acc ? 0.84 : 0.92 + 0.08 * (bs % 4 === 0) - 0.12 * (bs % 2 === 1)
      });
    } else if (e.ac != null)
      LN(t, snap(leadPitch(e)), e.len * d * (e.slide ? 1.05 : 0.6), e.slide, {
        kind: 'acid',
        cut: e.acc ? 1.8 : 1,
        vel: e.acc ? 1 : 0.75
      });
    else if (e.mo != null) {
      const m = snap(pcNear((S.key + CH[ci].off) % 12, 60) + e.mo);
      LN(t, m, e.len * d * 0.85, e.slide, { kind: hookTone() });
    } else if (e.c != null) {
      /* wrongness-fixes (Wim 2026-12-14): the hook plays AS SCORED. The dealer scores
         chord-mode hooks through hookPitchOf, but playback used to re-derive the pitch
         here (hookCPitch / raw chordTone) and let leadNote's chordFix "repair" stayed
         notes a half-step off the chord (stay-arch's written Ab played as A on 8 long
         notes) — the played hook was not the scored hook. Now the e.c pitch IS
         hookPitchOf's, marked tp so LN and leadNote leave it alone (no pentaSnap, no
         second follow pass — hookPitchOf already followed — no register floor, no rub
         drop, no bass-doubling move, no chordFix). The old re-derived path rode behind
         HOOKTRUE_OLD until Wim confirmed the scored side on both exhibits (stellar
         proof + hooktrue-arch, 2026-12-15); the flag and the old path are deleted.
         NOTE for the queued reshape-into-playback build: hookPitchOf is where
         follow/reshape already resolve — wiring reshape into playback belongs inside
         hookPitchOf/hookPitchRaw, not in a second transform here. */
      let m0 = hookPitchOf(e, ci, x.s),
        o = {
          kind: hookTone(),
          vel: e.vl != null ? VEL_GAIN[e.vl] : e.acc ? 1.15 : hookAcc(x, e.len),
          var: hookVar(x),
          tp: 1,
          ev: e /* SIMPLIFICATION STEP 3: the event itself rides along so the hook pass can honour its anch/auto/fix/lock gate (mayAlter, at the funnel) */
        };
      if (e.nf) o.nf = 1;
      /* v0.195 piano licks: g = a grace note sliding in from a scale step below; h = a full chord; r = the chord rolled bottom to top */
      if (e.g) LN(t - 0.045, scStep(m0, -1), 0.04, 0, { ...o, vel: 0.7 });
      /* v1.0 piano chords: spread like a house pianist (the bottom note an octave apart, the top two close), the inversion that moves least from the last chord,
      even loudness; with + LOW OCTAVE the left hand adds the root an octave under */
      if ((e.h || e.r) && e.pi) {
        const C = inv => [0, 1, 2].map(k => chordTone(ci, e.c + inv + k, 57));
        let bi = 0,
          bd = 1e9;
        for (let inv = 0; inv < 3; inv++) {
          const top = C(inv)[2],
            dd = Math.abs(top - (M.pnTop || 67)) + (top > 74 || top < 60 ? 6 : 0);
          if (dd < bd) {
            bd = dd;
            bi = inv;
          }
        }
        const N = C(bi);
        M.pnTop = N[2];
        const ns = [N[0] - 12, N[1], N[2]];
        if (S.leadDbl === -12) ns.unshift(chordTone(ci, 0, N[0] - 24));
        const ov = { ...o, vel: Math.min(1, o.vel) * 0.95, nodbl: 1 };
        ns.forEach((m, k) =>
          LN(t + (e.r ? k * 0.028 : 0), m, e.len * d * 0.9, 0, {
            ...ov,
            chord: ns.length > 1,
            vel: ov.vel * (k === 0 && ns.length > 3 ? 0.7 : 1)
          })
        );
      } else if (e.h || e.r) {
        [0, 1, 2].forEach(k =>
          LN(t + (e.r ? k * 0.028 : 0), scStep(chordTone(ci, e.c + k, 50), k ? 0 : e.sd), e.len * d * 0.9, 0, {
            ...o,
            vel: o.vel * (k ? 0.85 : 1)
          })
        );
      } else {
        const L = e.len * d * hookArt(e.len) * (e.vl === 0 ? 0.35 : 1),
          left = 16 - (x.s % 16),
          /* v1.846 AUTO ⚓ held note: rings into a chord where it would rub — the rest of it resolves down */
          held = e.auto && e.len > left && x.nci != null && x.nci !== ci ? autoHeld(m0, x.nci) : null;
        if (held != null) {
          LN(t, m0, left * d * 0.98, e.slide, o);
          LN(t + left * d, held, Math.max(d * 0.5, L - left * d), 1, { ...o, vel: o.vel * 0.85 });
        } else LN(t, m0, L, e.slide, o);
      }
    } else {
      let m = leadPitch(e) - (e.i != null ? 12 : 0);
      /* v0.177: written hooks sit an octave lower */ if (!e.fix && !e.mut && (bs % 4 === 0 || (e.len || 1) >= 3)) {
        const ct = chordNotes(ci, 48, true).map(q => q % 12);
        let best = m,
          bd = 9;
        for (let q = m - 2; q <= m + 2; q++)
          if (ct.includes(((q % 12) + 12) % 12) && Math.abs(q - m) < bd) {
            bd = Math.abs(q - m);
            best = q;
          }
        m = best;
      }
      LN(t + (e.dt || 0) * d, m, e.len * d * hookArt(e.len), e.slide, {
        kind: hookTone(),
        vel: e.acc ? 1.15 : hookAcc(x, e.len),
        var: hookVar(x)
      });
    }
  },
  hstr(x) {
    if (nightStep('hstr', x)) return;
    /* TURN SEAM FIX 2 (fault hunt 2026-12-16; diagnosis: dasco-ear-prep/DIAGNOSIS.md):
       the v1.807 fix in lead() above exempts the HOOK from the band turnaround's
       chord — flBar deals the turn (S.flTurn) and setCi turns the step chord to
       the V (chord 10) from bs 8 of the turn bar, for bass and chords to turn
       over. The strings read that same step chord in three places, and all three
       moved WRITTEN notes: hsPitchRaw's land() resolved a written line note
       against the turn chord (the diagnosed specimen's written F6 in F dorian
       came out E6 — out of key — and bloomLen rang it across the seam), hsNote's
       chordFix reads S.ciNow and would move it the same way, and strFollow read
       the turn as a chord change and re-posted held notes mid-note at both edges
       of the window (the Eb6–E6–Eb6 semitone lurch). So in the turn window the
       strings play under the bar's own slot chord — in their step context and in
       S.ciNow alike — the hook's exemption mirrored exactly. Bass and chords
       still turn; strFollow at genuine chord changes is untouched. */
    if (S.flTurn === x.bar && x.bs >= 8 && !S.turnaround) {
      const keepCi = S.ciNow,
        sx = Object.create(x);
      sx.ci = slotAt(x.bar);
      S.ciNow = sx.ci;
      try {
        return this._hstrBody(sx);
      } finally {
        S.ciNow = keepCi;
      }
    }
    return this._hstrBody(x);
  },
  _hstrBody(x) {
    if ((S.strDbl && hookCanDouble()) || (x.b && x.b.strDbl)) return;
    const { d, ci, b } = x,
      t = x.t + x.sw;
    if (b && !b.strings) return;
    const e = x.pat('hstr')[x.s];
    S.strLift = x.on('chank', 1); /* wrongness-fixes: the lift follows the guitar's written part, not its mute switch */
    /* v1.475 the strings move with the chords (50d-str-follow.js): held notes follow the change, pushes land on the new chord, swells start early */
    const chg = strFollow(x, t, d);
    strRunup(x, t, d); /* v1.880 RUN-UP marks: the climb into a marked note, generated from its landing pitch */
    if (S.abs === STRF.skipAt && e && e.t === 'swell') return;
    strSwellEarly(x, t, d);
    if (e) {
      /* FAULT HUNT 2026-12-15: the seam cut in playStr needs the phrase pattern,
         this step, and the chord of the window's bar 4 (local step 48) */
      const bar48 = x.bar - Math.floor(x.s / 16) + 3;
      playStr(e.t === 'cm' ? { ...e, strong: e.strong || chg } : e, t, d, strCiFor(x, e), x.nci, x.pat('hstr'), x.s, slotAt(bar48), slotAt(bar48 + 1));
    }
  }
};

/* v1.778 CORPUS FIX (TODAY, reset by tnResetAB): true = the pre-batch strings (register
   as built around G4, hits/lines at their written lengths in every world). The corpus
   comparison: Dasco strings sat ~10 semitones above every world's records (median 78-84
   against 57-74) and played 0.8-1.1-beat lines where paris/modern/italo records hold
   2.3-3.6-beat pads. STR_PAD_W is the pad stretch for the long-note worlds, read live in
   playStr; the register moves live in strNotes/strLane/strOct/strTop below. */
const STR_PAD_W = { french: 3.2, boogie: 2.8, italo: 2.1 };
const strPadMul = () => {
  const sp = S.players.hstr && S.players.hstr.spec;
  if (sp && (sp.ownEv || sp.own))
    /* a line you wrote keeps its lengths — but a line COPIED from a card
       (START FROM WHAT I HAVE) was heard at this groove's stretch, so the
       copy carries it as ownPad (CLAUDE NOTE-FAULTS #3: without it the copy
       played the pad worlds' long lines at their written lengths) */
    return sp.ownPad != null ? sp.ownPad : 1;
  const w = typeof worldId === 'function' ? worldId() : null;
  return (w && STR_PAD_W[w]) || 1;
};
/* strings: WIDTH spreads the chord (close, open, octaves), MOTION slows the swells and throws more echo on the stabs */
function strNotes(ci, w) {
  {
    const sc = spreadCfg('hstr'); /* THE PART SPREAD (stage D): the section's chords open */
    if (sc && sc.width) w = Math.max(w, sc.width);
  }
  /* stage E: in a triad groove (the band's colour, picked by the Sound World) the section holds the triad, root
     included, instead of the 3rd, 5th and 7th: the strings agree with the keys and the guitar */
  let n =
    harmStrTriad()
      ? chordNotes(ci, 60, false)
      : chordNotes(ci, 60, true)
          .slice(1)
          .sort((a, b) => a - b);
  {
    const o = voiceOctChord(); /* STRINGS LOWER: chords keep their octave */
    if (o) n = n.map(m => m + o);
  }
  if (w > 0.33 && n.length > 2) {
    n[1] -= 12;
    n.sort((a, b) => a - b);
  }
  if (w > 0.66) n = [n[0] - 12, ...n, n.at(-1) + 12];
  /* v1.401 Wim: MOODY's strings clashed with the chords. The chord part voices its own extensions (the 9th of a rootless m9, sus, quartal),
     which can sit a semitone from a string note (iv m9: the chords' G against the strings' Ab). A string note a semitone from a chord note
     the strings don't share is left out, as long as two notes remain */
  if (typeof keysChord === 'function') {
    const pc = m => ((m % 12) + 12) % 12,
      sp = new Set(n.map(pc)),
      kx = [...keysChord(ci, 60).map(pc), (S.key + CH[ci].off) % 12].filter(
        q => !sp.has(q)
      ) /* v1.504 and the bass root: held strings over a moving bass */,
      ok = n.filter(m => !kx.some(q => (pc(m) - q + 12) % 12 === 1 || (q - pc(m) + 12) % 12 === 1));
    if (ok.length >= 2) n = ok;
  }
  return n;
}
/* v1.721 NO HALF STEPS INSIDE THE STRINGS: SLOW BLOOM, SWELL + HIT and LONG FIRST stacked the 9th right next to the minor 3rd (or a 7th next
   to the root) for 20-24% of the time they sounded. A string section spreads that: a note a semitone from another string note goes up an
   octave (the non-triad one; under A6), or is left out if that is too high, as long as two notes remain */
function strSpread(n, ci) {
  if (!n || n.length < 2) return n;
  const pc = m => ((m % 12) + 12) % 12,
    rp = (S.key + CH[ci].off) % 12,
    tri = new Set(CH[ci].t.slice(0, 3).map(x => (rp + x) % 12));
  let o = [...new Set(n)].sort((a, b) => a - b);
  for (let k = 0; k < 4; k++) {
    let moved = false;
    for (let i = 0; i < o.length && !moved; i++)
      for (let j = 0; j < o.length && !moved; j++) {
        if (i === j || Math.abs(o[i] - o[j]) !== 1) continue;
        const a =
          tri.has(pc(o[i])) && !tri.has(pc(o[j])) ? j : tri.has(pc(o[j])) && !tri.has(pc(o[i])) ? i : Math.max(i, j);
        const up = o[a] + 12;
        if (up <= 93 && !o.some(m => Math.abs(m - up) === 1)) o[a] = up;
        else if (o.length > 2) o.splice(a, 1);
        else break;
        o = [...new Set(o)].sort((x, y) => x - y);
        moved = true;
      }
    if (!moved) break;
  }
  return o;
}
/* v1.004 when the guitar plays, string chords move out of its lane (under G5) up an octave, never above A6.
   v1.778: the lane edge drops from G5 (79) to D5 (74) with the corpus register fix — the lane
   still clears the chank's top, the section no longer sits a full band above the records */
function strLane(n) {
  if (!S.strLift || !spreadStrLanes()) return n; /* THE PART SPREAD: no lift out of the guitar's lane */
  const edge = 74;
  let o = [...new Set(n.map(m => (m < edge ? m + 12 : m)).filter(m => m <= 93))].sort((a, b) => a - b);
  return o.length >= 2 ? o : n;
}
/* v1.215 STRINGS BY SECTION: in the HOOK and the PEAK the strings hold (notes 1.7x longer, hits become bowed chords), in the verses they stay short stabs */
const strSec = () =>
  S.mode !== 'track' || !S.plan ? 1 : S.blk === 4 || S.blk === 6 ? 1.7 : S.blk === 2 || S.blk === 3 ? 0.7 : 1;
/* v1.413 STRINGS AS LINES (Wim: too many chords). Disco strings mostly play one line doubled in octaves, the piano and guitar have the chords.
   strTop picks the line's note: a note of the chord nearest the last one (the line moves as little as it can, like a section player),
   or with mv the next chord note up (+1) or down (-1) for a moving line */
function strOct(ci, keep) {
  const m = strTop(ci, 0, 56, 70) + voiceOct('hstr') /* v1.483 */,
    w = kn('hstr', 'width', 0.3);
  return w > 0.66 ? [m - 5, m, m + 12] : [m, m + 12];
}
function strTop(ci, mv, lo, hi) {
  lo = lo ?? 67;
  hi = hi ?? 81;
  const last = S.strTopM ?? Math.round((lo + hi) / 2),
    pcs = [...new Set(chordNotes(ci, 60, true).map(m => ((m % 12) + 12) % 12))],
    C = [];
  for (let m = lo; m <= hi; m++) if (pcs.includes(((m % 12) + 12) % 12)) C.push(m);
  if (!C.length) return last;
  let pick = C.reduce((a, b) => (Math.abs(b - last) < Math.abs(a - last) ? b : a));
  if (mv > 0) pick = C.find(m => m > last) ?? C.at(-1);
  else if (mv < 0) pick = [...C].reverse().find(m => m < last) ?? C[0];
  S.strTopM = pick;
  return pick;
}
/* VOICE strings chord register (Tier 3 stage 4: already one funnel, documented not moved).
   v1.751 ENGINE CONFLICTS 4: ONE string voicing, in one order, for every entry point.
   The register lane runs FIRST (it used to shift the finished voicing up an octave
   wholesale, voiding the voice leading whenever the guitar was on), voice leading works
   inside the lane, then the spread — and in strChain the guards run LAST, on the final
   pitches (the spread's +12 used to land a semitone from a cleared note, unchecked).
   stringStab's default voicing (41-drums.js) uses the same pre-guard chain, so a stab
   sounds the same chord as a hit on the same step. */
function strVoiceChain(ci) {
  const w = kn('hstr', 'width', 0.3);
  return strSpread(strVoiceLead(strLane(strNotes(ci, w))), ci);
}
const strChain = (ci, t) => secVoice('hstr', t, rubGuard('hstr', t, strVoiceChain(ci), ci));
/* A STRING RUN IS THE EVENT OF ITS HALF BAR (Wim, 2026-12-23/24: "note runs are too low in volume", then "violin runs still too low"): it played at
   the level of the strings' background lines, 4-5 dB under the hook. RUN_UP goes into the channel, where the drive holds the peaks (+6.4 dB in,
   +4.5 out); RUN_LIFT rides the channel after the drive, for the run's notes only */
const RUN_UP = 2.1,
  RUN_LIFT = 1.7,
  /* the lift was made on bowed strings, whose peaks the drive holds. HARP, GLASS and the other struck ones ring through the run and pile up: they came
     out 2-5 dB over the drums (20-groove check, 2026-12-24), so they get next to none of it */
  runStruck = () => STR_DECAYING.includes(sndId('hstr'));
function runLift(t, len, up) {
  if (NOTE_ONLY || !M.strRun) return;
  const g = M.strRun.gain,
    a = Math.max(0, t - 0.01);
  g.cancelScheduledValues(a); /* the note before planned the way down: this one keeps it up */
  g.setTargetAtTime(up || (runStruck() ? 1 : RUN_LIFT), a, 0.006);
  g.setTargetAtTime(1, t + len * 1.4, 0.05);
}
function playStr(e, t, d, ci, nci, pat, st, ciS, nciS) {
  const SEC = strSec();
  const w = kn('hstr', 'width', 0.3),
    mo = kn('hstr', 'motion', 0.3),
    SP = strP(),
    n = strChain(ci, t) /* v1.475 voice leading, v1.721 spread, v1.751 guards last */,
    HI = strLv('hi'),
    SW = strLv('sw');
  /* THE VOCAL HAS THE FLOOR (24b-talk.js): an answer card's answers rest while the vocal sings; a strings answer card
     holds one chord tone under it to the end of the bar, a seat rests */
  if (!VOXFLOOR_OFF && (e.resp || e.short) && voxSinging(t)) {
    if (!ansSeatNow() && e.t === 'line' && t >= VOXF.holdEnd - 0.01) {
      const left = 16 - ((((st || 0) % 16) + 16) % 16);
      VOXF.holdEnd = t + left * d;
      playStr({ t: 'ost', c: 0, len: left * 0.95, far: 1, vl: 1 }, t, d, ci, nci, pat, st, ciS, nciS);
    }
    return;
  }
  /* v1.004 ANSWER: a string hit does not land on a hook note in its own register; it waits for the hook's gaps (doubling the hook is a song-mode move) */
  if (e.t === 'hit' || e.t === 'stab' || e.t === 'trem') {
    const L = leadAt(t);
    if (L != null && n.some(m => Math.abs(m - L) <= 7)) return;
    if (voxSinging(t)) return; /* v1.449 and not over your vocal either */
  }
  if (!SP.stab && (e.t === 'swell' || e.t === 'hit' || e.t === 'stab'))
    bowNoise(t, e.t === 'swell' ? e.len * d : 0.2, e.t === 'swell' ? 0.7 : 1);
  if ((S.brassFall || e.fall) && (strKind() === 'pbrsec' || strKind() === 'pbrstab') && (e.t === 'stab' || e.t === 'hit')) brassFall(t + 0.12, n.at(-1), M.hstr);
  if (e.t === 'stab') stringStab(t, ci, n, 0.3 + mo * 0.6);
  else if (e.t === 'hit') {
    if (SP.stab) {
      attOn('hstr', t);
      /* v1.003: these hits are written down too (MIDI export) */ MT('hstr', t, n, 0.2, 0.8 * (e.v || 1));
      SP.stab(t, ci, n, (e.v || 1) * HI);
    } else
      strHeld(
        t,
        n,
        (e.brass || e.short)
          ? 0.11 + 0.06 * mo /* BRASS STABS (the seats): a horn stab is short in every world */
          : (0.08 + 0.2 * mo) * (SEC > 1 ? 4 : SEC) * strPadMul() /* v1.778 pad worlds hold the hit */,
        {
        /* MOTION: short jabs to longer bowed chords */ forceStr: 1,
        stab: 1,
        reg: SP.reg,
        vel: 0.08 * (e.v || 1),
        lv: HI,
        sci: ci
      });
  } else if (e.t === 'trem') {
    /* v1.0 TREMOLO: the bow shakes on one held chord (notes run into each other with a soft start), instead of a row of separate stabs */
    if (SP.stab) {
      MT('hstr', t, n, d, 0.5 * (e.v || 1));
      SP.stab(t, ci, n, 0.6 * (e.v || 1) * HI);
    } else
      strHeld(t, strOct(ci, true), d * 1.15, {
        forceStr: 1,
        stab: 1,
        trem: 1,
        reg: SP.reg,
        vel: 0.05 * (e.v || 1),
        lv: HI,
        sci: ci
      }); /* v1.413 octaves */
  } else if (e.t === 'swell') {
    /* v1.0 SWELL: gets brighter as it gets louder; pizzicato, harp and glass play their own kind of swell */
    if (SP.swell) {
      MT('hstr', t, strSwellNotes(ci), e.len * d, 0.6);
      SP.swell(t, ci, e.len * d * kn('hstr', 'len', 1), SW);
    } else
      strHeld(t, strOct(ci), e.len * d, {
        /* v1.413 the swell is one note in octaves (with the fifth under it at a wide WIDTH), not the whole chord */ forceStr: 1,
        swell: 1,
        reg: SP.reg,
        a: (SP.a || 0.14) * (0.6 + mo * 3),
        lv: SW,
        sci: ci
      });
  } else if (e.t === 'oct') {
    /* v1.413 OCTAVE LINE: one note and its octave, held; mv moves the line to the next chord note up or down */
    const m = strTop(ci, e.mv || 0, e.hi ? 68 : 60, e.hi ? 82 : 75),
      L = (e.len || 4) * d * 0.96 * SEC,
      v = e.v ?? 1;
    if (strMoves(t, m, L, v, ci, d, 12)) return;
    hsNote(t, m, L, 0, v);
    hsNote(t, m + 12, L, 0, 0.8 * v);
    strHeldLine(t, [m, m + 12], L, [v, 0.8 * v]);
  } else if (e.t === 'ost') {
    /* far (WITH THE HOOK, made from the hook): the note is checked against the hook notes that really sound */
    const m = e.far ? strFarFromHook(t, ci, chordTone(ci, e.c) + 12) : chordTone(ci, e.c) + 12,
      L = d * (e.len || 1.6) * SEC;
    if (strMoves(t, m, L, 1, ci, d)) return;
    hsNote(t, m, L, 0);
    strHeldLine(t, [m], L, [undefined]);
  } else if (e.t === 'gpad') strGlidePad(t, d, ci); /* v1.475 GLIDING PAD */
  else if (e.t === 'cm') strCounter(t, d, ci, !!e.strong, !!e.clear, e.cap || 0); /* v1.475 COUNTER MELODY */
  else if (e.t === 'run') {
    runLift(t, d);
    hsNote(
      t,
      scStepC(pcNear(S.key, 64), e.i, ci),
      d * 0.9,
      0,
      runStruck() ? 1.1 : RUN_UP
    ); /* v1.402 steps through the scale with the chord's notes swapped in */
  } else if (e.t === 'fall') pullDown(t, ci);
  /* drip: a short high note that falls to the note below, the classic disco string fall */ else if (e.t === 'drip') {
    const top = chordNotes(ci, 72).at(-1);
    hsNote(t, top, d * 0.9, 0);
    hsNote(t + d, scStepC(top, -1, ci), d * 0.7, 1);
  } else if (e.t === 'arp') {
    /* v1.829 STRING ARPEGGIO: the k-th note of the sounding chord, short and even */
    const cn = chordNotes(ci, 64),
      n = cn.length;
    hsNote(t, cn[e.k % n] + 12 * Math.floor(e.k / n), d * (e.len || 2) * 0.85, 0);
  } else if (e.t === 'uni') {
    /* v1.829 UNISON RIFF: the bass note that just started (bass plays before strings each step), two octaves up */
    const B = BASS_NOW;
    if (B && B.abs === S.abs) {
      const n = voiceCeil(voiceFloor(B.m + 24, 55), 79); /* VOICE: UNISON RIFF clamp */
      hsNote(t, n, Math.max(1, B.len) * d * 0.88, 0, undefined, 1); /* the doubled bass plays exactly as written (its own raw exemption) */
    }
  } else if (e.t === 'line') {
    let m = hsPitch(e, ci, nci) + (e.seat ? 0 : w > 0.66 ? 12 : 0);
    const hm = typeof hookMid === 'function' ? hookMid() : null;
    /* THE SEATS: a lick or an arp keeps its shape (the lane moved single notes an octave: leaps of a 12th) */
    if (!e.seat) m = voiceStrLineLane(m, hm);
    let L =
      e.len *
      d *
      0.95 *
      (e.vl === 0 ? 0.35 : 1) *
      SEC *
      (e.resp
        ? 1 /* THE ANSWER STEP: an answer or a shadow ends where it was written (stretched, it rang into the hook's next call) */
        : strPadMul()); /* v1.778 pads ring their record lengths in the pad worlds */
    const v = e.vl != null ? VEL_GAIN[e.vl] : undefined;
    /* FAULT HUNT 2026-12-15 — SEAM RING CUT (ear-proof pair 2, Wim: corrected is
       better): a long-gate line note ringing across the phrase seam (local step
       48, the join into bar 4 of the window) is cut at the seam when a semitone
       neighbour starts there. The neighbour is usually not a pattern event:
       it is the follow machinery's re-voice of this very note (strFollow posts
       the held note led to the new chord, while the original voice rings on —
       the soar C#6 held over the seam, re-voiced to C6 at bar 4, both sounding
       together for a dozen steps). So the check predicts the re-voice with
       strLeadTo on the seam chord, and also covers a written line note starting
       the bar a semitone away. The AUTO-anchor
       branch resolves its own chord joins and keeps its machinery. A CREEP-marked
       note is exempt for the same reason: its semitone at the seam is the written
       lift itself, not a follow grind (v1.880). */
    if (!e.auto && !e.creep && pat && st != null && st < 48) {
      const mul = kn('hstr', 'len', 1) * bloomLen(t, 1);
      if (st + (L * mul) / d > 48) {
        let cut = false;
        if (typeof strfOn === 'function' && strfOn() && st + (L * 0.9 * Math.min(1, kn('hstr', 'len', 1))) / d > 48) {
          const nv = strLeadTo([m], ciS)[0];
          if (nv != null && nv !== m && Math.abs(nv - m) === 1) cut = true;
        }
        if (!cut)
          for (let s2 = 48; s2 < 64; s2++) {
            const e2 = pat[s2];
            if (e2 && e2.t === 'line') {
              let m2 = hsPitch(e2, ciS, nciS) + (w > 0.66 ? 12 : 0);
              m2 = voiceStrLineLane(m2, hm);
              cut = Math.abs(m2 - m) === 1;
              break;
            }
          }
        if (cut) L = ((48 - st) * d) / mul;
      }
    }
    if (e.tr) {
      /* v1.829 TRILL: the note and the scale note above, every 16th, one bow */
      const up = scStep(m, 1),
        k = Math.max(2, Math.round(L / d));
      /* THE FITTER (24b-talk.js): while the hook sounds the trill holds its note, it shakes in the hook's gaps */
      const busy = ansFitOn('hstr') ? talkHookBusy() : null;
      for (let j = 0; j < k; ) {
        if (busy && busy[(st + j) % 64]) {
          let r = j;
          while (r < k && busy[(st + r) % 64]) r++;
          hsNote(t + j * d, m, (r - j) * d * 1.02, j ? 1 : 0, v);
          j = r;
          continue;
        }
        hsNote(t + j * d, j % 2 ? up : m, d * 1.02, j ? 1 : 0, v);
        j++;
      }
      return;
    }
    if (e.auto && e.sib != null && e.sib + (e.len || 1) > 16 && nci != null && nci !== ci) {
      /* v1.846 AUTO ⚓ held string note: rings on into the next chord, or resolves down where it would rub */
      const held = autoHeld(m, nci),
        left = (16 - e.sib) * d;
      if (held != null) {
        hsNote(t, m, left * 0.98, e.slide, v);
        hsNote(t + left, held, Math.max(d, L - left), 1, v * 0.9);
      } else hsNote(t, m, L, e.slide, v);
      return;
    }
    if (!e.auto && strMoves(t, m, L, v, ci, d)) return;
    if (e.creep && !e.auto) {
      /* v1.880 CREEP MARK: the note's own last stretch — the final bar of it, or half of a
         shorter note — lifts a half step off the pitch the note actually plays (m, this
         resolution), sliding in, and the line comes home on whatever plays next. The lift
         carries its own raw exemption: chordFix must not pull a written semitone back.
         On an AUTO ⚓ note the branch above owns the chord joins and the mark stays dormant.
         The segment LENGTHS are shares of L (the length formula is linear in e.len, so they
         equal the old separate events' lengths), but the lift STARTS on its written step —
         scheduler time, t + bodySteps·d — exactly where the old lift event was dealt; the
         gated sounding length is not a step grid. */
      const liftSteps = Math.min(16, Math.floor((e.len || 1) / 2)),
        bodyF = liftSteps > 0 ? 1 - liftSteps / (e.len || 1) : 1,
        Lb = L * bodyF,
        Ll = L - Lb,
        liftT = t + ((e.len || 1) - liftSteps) * d;
      hsNote(t, m, Lb, e.slide, v);
      strHeldLine(t, [m], Lb, [v]);
      if (Ll > 0) {
        hsNote(liftT, m + 1, Ll, 1, v, 'lift'); /* raw 'lift': the strings pass keeps it as dealt unless CREEPLIFT_LAND (Wim: parked) */
        strHeldLine(liftT, [m + 1], Ll, [v]);
      }
      return;
    }
    /* STRING VOICINGS (50i2-strvox.js): a line note of an 8th or longer brings a chord tone or two under it */
    const sv = !e.ped && !e.auto ? strVoxNote(t, m, L, e.slide, v) : (hsNote(t, m, L, e.slide, v), [m]);
    strHeldLine(t, sv, L, sv.map((q, k) => (k ? (v ?? 1) * STRVOX.vel : v)));
  }
}
/* v1.483 MOTION moves the held notes of a string line (Wim: refine the dials; MOTION only changed the shake). Up to a third: still, as made.
   Then a note of a bar or longer leans to the next note of the scale halfway and comes back (moving); near the top it climbs a chord note,
   steps on and comes back in three (big gestures). Slurred, so it is one bow. dbl: the octave above plays along (OCTAVE LINE) */
function strMoves(t, m, L, v, ci, d, dbl) {
  const mo = kn('hstr', 'motion', 0.3);
  if (mo < 0.34 || L < 7.5 * d) return false;
  const big = mo > 0.75,
    path = big ? [m, scStepC(m, 2, ci), scStepC(m, 1, ci), m] : [m, scStepC(m, 1, ci), m],
    k = path.length,
    seg = L / k;
  path.forEach((q, i) => {
    hsNote(t + i * seg, q, seg * 1.02, i ? 1 : 0, v);
    if (dbl) hsNote(t + i * seg, q + dbl, seg * 1.02, i ? 1 : 0, 0.8 * (v ?? 1));
  });
  strHeldLine(t + (k - 1) * seg, dbl ? [m, m + dbl] : [m], seg, [v]);
  return true;
}

/* dub throw: a clap and a rim shot thrown into a long echo tail at the end of a phrase */
function dubThrow(t, ci) {
  hit('clap', t, 0.7, -0.2, M.echoIn);
  hit('rim', t + sd() * 3, 0.5, 0.3, M.echoIn);
  if (M.echoFb) {
    const f = M.echoFb.gain;
    f.cancelScheduledValues(t);
    f.setValueAtTime(0.72, t);
    f.setTargetAtTime(0.35 + 0.35 * (S.fx.ec || 0), t + sd() * 12, 0.4);
  }
}

/* v1.115 HOOK FEEL. Played, not programmed:
   hookAcc: notes the pattern gives no strength of their own get a 16th-note accent shape (the beat strongest, the "e" and "a" softest),
   and long notes are leaned on a little.
   hookArt: one-16th notes are cut short and crisp, long notes held almost to the next (before, every note was 90% long).
   hookVar: on the last note of every 4th bar, which way it moves (see ANSWER VARIATION in the lead player).
   HOOK_GLIDE: lines and melodies slide into some notes unless you set GLIDE yourself. */
const HOOK_ACC = [1, 0.8, 0.9, 0.84],
  HOOK_GLIDE = { LINE: 0.25, MELODY: 0.15 };
function hookRole() {
  try {
    const h = hookOf(S.players && S.players.lead && S.players.lead.spec);
    return (h && h.r) || '';
  } catch (e) {
    return '';
  }
}
/* v1.762+ CONFLICTS 15: the bass pitch resolution, extracted from PLAY.bass and shared
   verbatim with the shadow-hook materialiser (47-groove.js shadowMat), so a materialised
   shadow note is pitched by the same code that pitches the bass note it shadows. */
function bassPitchAt(e, bs, ci, nci, slot, nslot) {
  let m;
  /* a pushed note (flag n, or a root on the last 16th of the bar) already belongs to the next chord */
  if (e.auto && !e.anch && e.tone != null && e.ap == null && !e.ln && e.lnTo == null) {
    /* v1.846 AUTO ⚓ — the line as written over the home chord, only what would sound wrong moves */
    return autoPin(autoW('bass', e, bs), ci, bs % 4 === 0 || !!e.kp); /* kp: a card's safe pin never rubs, on any beat */
  }
  const push = !e.anch && (e.nx || (bs === 15 && (e.tone === '0' || e.tone === 'o' || e.tone === 'l'))),
    cc = e.anch ? wcOf(e) : push ? nci : ci;
  /* sequencer styles keep one fixed shape and move it with the chord root, like the classic Munich sequencer */
  const shp = e.anch ? wcOf(e) : SEQ_BASS.includes(bassStyle()) ? S.slots[0] : cc;
  if (e.ap != null) {
    const c2 = push || bs >= 12 ? nci : ci;
    m = bassRoot(c2) + bassOff(e.ap, c2) + (e.dir || -1);
  } else if (e.ln) m = nci !== ci ? bassRoot(nci) - 1 : bassRoot(ci) + 11;
  else if (e.lnTo != null) m = bassRoot(ci) - 1;
  else if (e.tone != null) {
    m = bassDn(e, bassRoot(cc) + bassOff(e.tone, shp));
    if (e.tone === '2' || e.tone === '6') m = snap(m);
    /* v1.004 a 2nd or 6th is a passing note: between the beats it stays, on the beat it moves to the nearest chord note */
    if ((e.tone === '2' || e.tone === '6') && bs % 4 === 0 && !(S.players.bass.spec && S.players.bass.spec.ownN && ownHeld(S.players.bass.spec))) {
      const ct = chordNotes(cc, 48, true).map(q => ((q % 12) + 12) % 12);
      for (let dd = 1; dd <= 2; dd++) {
        if (ct.includes((((m - dd) % 12) + 12) % 12)) {
          m -= dd;
          break;
        }
        if (ct.includes((((m + dd) % 12) + 12) % 12)) {
          m += dd;
          break;
        }
      }
    }
  } else m = snap(bassRoot(cc) + e.off);
  /* v1.737 SLASH BASS: root notes sit on the slot's slash tone (3rd/5th/7th) instead */
  if (bassFollows() && !VB && !e.anch && (e.tone === '0' || e.tone === 'o')) {
    m += slashDelta(cc, push ? nslot : slot);
    /* v1.757 CONFLICTS 19: the slash tone is checked against the sounding chord and
       the scale (same exemptions as the strong-beat guard below). */
    if (!e.fix && e.ap == null && !e.ln && !(S.players.bass.spec && S.players.bass.spec.ownN && ownHeld(S.players.bass.spec))) {
      const pc = ((m % 12) + 12) % 12,
        inChord = chordPcs(cc).includes((((pc - S.key) % 12) + 12) % 12),
        inScale = SCALE.map(q => (q + S.key) % 12).includes(pc);
      if (!inChord && !inScale)
        m = nearestPc(
          m,
          chordPcs(cc).map(q => (S.key + q) % 12)
        );
    }
  }
  /* a note on the beat that sits a semitone above a chord note (F over C9, C over G) rubs: drop it onto that chord note */
  if (
    bs % 4 === 0 &&
    !e.fix &&
    e.ap == null &&
    !e.ln &&
    e.lnTo == null &&
    !(S.players.bass.spec && S.players.bass.spec.ownN && ownHeld(S.players.bass.spec))
  ) {
    /* v1.0: a line you wrote keeps the notes you picked (the orange dot warns you) */
    const ct = chordNotes(cc, 48, true).map(q => ((q % 12) + 12) % 12),
      pc = ((m % 12) + 12) % 12;
    if (!ct.includes(pc) && ct.includes((pc + 11) % 12)) m -= 1;
  }
  /* wrongness-fixes (Wim 2026-12-14): the bass's approach/figure tones play FREE —
     Wim's ear rejected the chord check in both exhibits (2026-12-15), so no check
     is applied here; the colour tones read as colour. */
  return m;
}
/* v1.424 which hook made from the bassline plays: 1 (BASS SHADOW, also old grooves), 'stab', 'high', 'answer', 'glow', 'twinkle', 'echo' */
const SHADOW_DBL = new Set([1, 'stab', 'high']); /* the ones that double the bass note by note */
let HARM_NOW = null; /* v1.468 BASS HARMONY: the note it holds { m, abs, end } */
let CALL_Q = null;
/* v1.478 the hooks made from the bassline: the last note they played (for the smoother line) */
const HKD = { m: null, abs: -99 };
/* v1.478 every 4th bar the second half answers: the note steps to the next chord note up (a small variation on the repeat) */
function hookDials(x, t, m, len, op) {
  /* v1.483 the hook dials reach the hooks made from the bassline too (Wim: refine the dials; they did nothing on these, about 1 hook in 5).
     BUSY under the middle drops notes off the beat (none at all near 0), over it adds a soft note a 16th later; PUSH lands notes on the 8ths a 16th
     early; VARY lifts the end of every second bar a chord tone (middle), the whole second bar (high) or turns it down (top). Seeded by the
     step, so a loop repeats the same way */
  {
    const b = kn('lead', 'busy', 0.5),
      push = kn('lead', 'push', 0),
      vary = kn('lead', 'vary', 0.3),
      h = k => ((Math.imul(S.abs * 31 + k, 2654435761) >>> 0) % 1000) / 1000,
      onBeat = x.s % 4 === 0;
    if (b < 0.5 && !(x.bs === 0) && h(1) > (onBeat ? 0.6 + b * 0.8 : 0.2 + b * 1.6)) return null;
    if (S.kn && S.kn.lead && S.kn.lead.vary != null && vary >= 0.2 && x.bar % 2 === 1 && (vary > 0.6 || x.bs >= 12)) {
      const pcs = chordNotes(x.ci, 60, true).map(q => ((q % 12) + 12) % 12),
        dir = vary > 0.8 ? -1 : 1;
      for (let q = m + dir; Math.abs(q - m) <= 6; q += dir)
        if (pcs.includes(((q % 12) + 12) % 12)) {
          m = q;
          break;
        }
    }
    if (push > 0.05 && x.s % 2 === 0 && x.bs > 0 && h(2) < push * 0.8) {
      /* v1.757 CONFLICTS 15: PUSH moved the note a 16th early — onto the previous step,
         where the bass note this shadow hook was derived from can still be sounding,
         recreating the exact doubling the gaps/call/answer kinds exist to avoid. If
         the previous step's bass note (BASS_HIST) shares the note's pitch class, the
         push is cancelled for this note. */
      const pb = BASS_HIST.get(S.abs - 1);
      if (pb == null || (((pb - m) % 12) + 12) % 12 !== 0) t -= x.d;
    }
    if (b > 0.5 && h(3) < (b - 0.5) * 1.1) {
      const g = Math.min(len, x.d * 0.8);
      leadNote(t + x.d, m, g, 0, { ...op, vel: (op && op.vel ? op.vel : 0.8) * 0.6 });
    }
  }
  return [t, m];
}
function hkdNote(x, t, m, len, slide, op) {
  const q = hookDials(x, t, m, len, op);
  if (!q) return;
  [t, m] = q;
  if (x.bar % 4 === 3 && x.bs >= 8) {
    const pcs = chordNotes(x.ci, 60, true).map(q => ((q % 12) + 12) % 12);
    for (let q = m + 1; q <= m + 5; q++)
      if (pcs.includes(((q % 12) + 12) % 12)) {
        m = q;
        break;
      }
  }
  HKD.m = m;
  HKD.abs = S.abs;
  return leadNote(t, m, len, slide, op);
} /* v1.477 BASS CALL: the notes it plays back this bar */
let BASS_NOW = null; /* the bass note that sounds now: { m, abs, len } */
const BASS_HIST = new Map(); /* abs step -> bass note, the last 4 bars (BASS ECHO) */
function shadowKind() {
  try {
    const H = hookOf(S.players && S.players.lead && S.players.lead.spec);
    return (H && H.shadow) || 1;
  } catch (e) {
    return 1;
  }
}
/* v1.437 YIELDING: is the hook (or a vocal) heard in this bar? Then the chords and strings make room, and they come back in its gaps */
function yieldBar(x, t) {
  /* v1.438 TIMING THAT BREATHES: the drummer leans ahead in the bars that build into the next section, and sits back a little in the groove */
  {
    const b = x.b,
      D = drummer(),
      nx = b && S.auto && typeof peekNext === 'function' ? peekNext() : null,
      build = b && (b.riser || b.pkBuild || b.roll || (b.i >= 6 && nx != null && blockEnergy(nx) > blockEnergy(S.blk)));
    S.drBreath = !D ? 0 : build ? -4 : D.human > 0.1 ? 2 : 0;
  }
  if (!M.yld) return;
  const b = x.b,
    L = S.players.lead,
    hookOn =
      L &&
      !L.mute &&
      S.walk.cur.lead &&
      (b
        ? (b.hook && b.parts.includes('lead')) || !!b.vLead /* STAGE 1: a B hook in a verse claims the floor like the hook does */
        : !((S.hookEvery || 4) > 2 && x.bar % (S.hookEvery || 4) >= 2 && !hook4()) && (talkHookBar(x.bar) || !(x.on && x.on(TALK_ANS, 1)))),
    vox = b && voxWith(barPat(b), () => (b.vox && S.vox.some(q => q.buf)) || voxFires(b).length > 0),
    y = (hookOn || vox) && S.dense !== false;
  /* v1.441 SYNERGY: the guitar yields too, and a little more (-2 dB, -3 dB in the hook's range) */
  ['keys', 'hstr', 'chank'].forEach(p => {
    const Y = M.yld[p];
    if (!Y) return;
    const on = SYN('room'),
      d = y && (on || p !== 'chank');
    Y.g.gain.setTargetAtTime(d ? (on ? 0.79 : 0.84) : 1, t, 0.15);
    Y.sh.gain.setTargetAtTime(d ? (on ? -3 : -2) : 0, t, 0.15);
  });
}
function hookDodge() {
  try {
    const h = hookOf(S.players && S.players.lead && S.players.lead.spec);
    return !!(h && h.dodge);
  } catch (e) {
    return false;
  }
}
function hookAcc(x, len) {
  return HOOK_ACC[x.bs % 4] * ((len || 1) >= 3 ? 1.06 : 1);
}
function hookArt(len) {
  return (len || 1) <= 1 ? 0.62 : (len || 1) >= 3 ? 0.97 : 0.88;
}
function hookVar(x) {
  if (x.bar % 4 !== 3) return 0;
  const P = x.pat('lead');
  for (let k = x.s + 1; k < (Math.floor(x.s / 16) + 1) * 16; k++) if (P[k]) return 0;
  return x.bar % 8 === 7 ? 1 : -1;
}
/* the clock: plans the next notes every 25 ms. It ticks from a background worker (an idea from Orbitron 9000), because the browser
   slows normal timers to once a second when the screen locks or you switch apps. While hidden it also plans further ahead. */
/* v1.190 extra safety: before heavy screen work (saving, opening SONG) the planner gets 2 s of extra room */
function clockCalm(sec) {
  if (ctx) clockTick.calmT = Math.max(clockTick.calmT || 0, ctx.currentTime + (sec || 2));
  if (clockTick.busy) return;
  const rd = Math.random;
  Math.random = NATIVE_RANDOM; /* v1.787: playback never draws from a seeded deal's stream */
  try {
    clockTick();
  } catch (e) {
    quiet(e);
  } finally {
    Math.random = rd;
  }
}
/* v1.429 ADAPTIVE LOOKAHEAD: how far ahead the planner works follows how long this phone's main thread really pauses. The planner is woken
   every 25 ms, so a longer gap between two ticks is a pause (screen work, building a sound). planAhead() = 2.5 x the longest pause of the
   last 30 s + 50 ms, between 0.25 and 0.6 s (was 0.45 or 0.6 s, and 0.9 s around every heavy step). A stutter counts as a 0.4 s pause, so
   a struggling phone gets more room by itself. Shorter is better: a mute, a knob or a new sound is heard that much sooner */
const PLAN_P = [];
function planPause(ms) {
  const w = performance.now();
  PLAN_P.push([w, ms]);
  while (PLAN_P.length && w - PLAN_P[0][0] > 30000) PLAN_P.shift();
}
function planAhead() {
  const w = performance.now();
  let mx = 40;
  for (const [t, ms] of PLAN_P) if (w - t <= 30000 && ms > mx) mx = ms;
  return Math.min(0.6, Math.max(0.25, (2.5 * mx) / 1000 + 0.05));
}
function clockTick() {
  if (!S.playing || !ctx) {
    clockTick.lastW = 0;
    return;
  }
  latWatch(); /* v1.426 falls back to the safe audio buffer if the sound engine keeps running late */
  {
    const w = performance.now(),
      g = clockTick.lastW ? w - clockTick.lastW : 0;
    if (g > 60 && !document.hidden && !OFFCTX) planPause(g);
    clockTick.lastW = document.hidden ? 0 : w;
  }
  const now = ctx.currentTime,
    base = planAhead(),
    /* v1.190 more headroom around heavy moments (saving, opening SONG); v1.429 that room is now at least 0.5 s (was 0.9 s) */
    ahead = OFFCTX ? 0.95 : document.hidden ? 1.2 : now < (clockTick.calmT || 0) ? Math.max(0.5, base + 0.2) : base;
  if (S.nextT < now - 0.03) {
    const miss = Math.ceil((now + 0.03 - S.nextT) / sd());
    clockTick.stutters = (clockTick.stutters || 0) + 1;
    if (!OFFCTX) planPause(400); /* v1.429 more room for the next 30 s */
    /* v1.192 GRACEFUL RECOVERY after a stutter: the planner gets extra room for 3 s (the phone is struggling), the band fades back in
       instead of jumping in, and after a short hiccup it comes back in on the next beat rather than rushing the missed notes */
    clockTick.calmT = Math.max(clockTick.calmT || 0, now + 3);
    try {
      if (M.out && !micRec && !OFFCTX && miss >= 2) {
        const g = M.out.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(0.0001, now);
        g.setTargetAtTime(1, now + 0.05, 0.06);
      }
    } catch (e) {
      quiet(e);
    }
    if (miss >= 2 && miss < 8) {
      const j = (4 - ((S.vstep + miss) % 4)) % 4;
      S.vstep += miss + j;
      S.abs += miss + j;
      S.nextT += (miss + j) * sd();
    } else if (miss >= 8) {
      /* v1.112: a long freeze (app switch, locked phone): come back in on the next downbeat, not mid-bar */
      const j = (16 - ((S.vstep + miss) % 16)) % 16;
      S.vstep += miss + j;
      S.abs += miss + j;
      S.nextT = now + 0.06;
    } else {
      S.vstep += miss;
      S.abs += miss;
      S.nextT += miss * sd();
    } /* the phone froze: skip, don't pile up late notes */
  }
  /* v1.112: plan the next 0.3 s at once, but anything further ahead (going to the background) a few steps per tick,
     so switching apps doesn't cause a burst of work right when the phone is busiest */
  let n = 0;
  clockTick.busy = true;
  try {
    while (S.nextT < now + ahead) {
      /* v2.140 an exported song stops where it ends: the song starts over after its last bar, and the first bars of the intro came back at full
         level in the 2.5 s that are left for the last tail (every exported song, worst after a fade-out) */
      if (OFFCTX && exportFast.endT && S.nextT > exportFast.endT - 0.02) break;
      if (n >= 3 && S.nextT > now + 0.45 && !clockTick.burst && !OFFCTX) break;
      /* v1.205 RUNAWAY FIX: if planning one step took long (a heavy note, a slow phone), the next steps would land in the past and all play at once
         (the tempo "ran away"). Stop here; the next tick skips what was missed and comes back in on the beat */
      if (n && S.nextT < ctx.currentTime + 0.005) break;
      if (!OFFCTX && !OFFBUSY && !NOTE_ONLY)
        try {
          guideStep(S.nextT); /* the STYLE step's guide chords (46k-style-step.js): live only, before the step moves on */
        } catch (e) {
          quiet(e);
        }
      schedStep(S.nextT);
      S.nextT += sd();
      n++;
    }
  } finally {
    clockTick.busy = false;
  }
}
/* v1.205 PRE-PLAN: call this right before heavy work (dealing cards, a new kit, a record arriving, loading a groove...).
   The next 0.9 s of music is planned at once and the planner keeps 3 s of extra room, so up to almost a second of work
   no longer interrupts the band. Never inside the planner itself */
function prePlan() {
  if (!ctx || !S.playing || clockTick.busy || OFFCTX || OFFBUSY) return;
  clockTick.calmT = Math.max(clockTick.calmT || 0, ctx.currentTime + 3);
  clockTick.burst = true;
  const rd = Math.random;
  Math.random =
    NATIVE_RANDOM; /* v1.787: a deal calls prePlan mid-deal; the planned notes' humanize draws must not eat the deal's seeded stream */
  try {
    clockTick();
  } catch (e) {
    quiet(e);
  } finally {
    clockTick.burst = false;
    Math.random = rd;
  }
}
/* v1.112: coming back to the app: wake the audio and give the planner extra room for 1.5 s while the screen redraws */
function clockWake() {
  if (!ctx || document.hidden) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  latWatch.cx = null;
  clockTick.calmT = ctx.currentTime + 1.5;
  clockTick();
}
/* v1.144 LEAVING THE APP: the music stops (like STOP) and the audio sleeps, so nothing plays in your pocket and nothing stutters
   when you come back. A running export or recording keeps going. Back in the app: tap PLAY. */
function bgAway() {
  if (!ctx) return;
  const busy =
    (typeof EXPA !== 'undefined' && EXPA) ||
    (typeof rec !== 'undefined' && rec) ||
    (typeof voxRun !== 'undefined' && voxRun);
  if (busy) return;
  if (S.playing) {
    S.bgStopped = true;
    try {
      stopAndReset();
      refresh();
    } catch (e) {
      quiet(e);
    }
  }
  setTimeout(() => {
    if (document.hidden && !S.playing && ctx.state === 'running') ctx.suspend().catch(() => {});
  }, 400);
}
/* v1.806 ENGINE ASLEEP: stopped, nothing to hear and no tap for 30 s: the sound engine sleeps (it used a good part of a core doing
   nothing, which is battery and heat, and a hot phone slows down). Any tap or key wakes it */
const NAP_MS = 30000;
let napTouch = performance.now(),
  napping = null;
function napWake() {
  napTouch = performance.now();
  if (napping && napping === ctx) {
    ctx.resume().catch(() => {});
    latWatch.cx = null; /* a waking engine is not a hiccup: 2 s of grace */
  }
  napping = null;
}
['pointerdown', 'pointerup', 'click', 'keydown'].forEach(ev =>
  addEventListener(ev, napWake, { capture: true, passive: true })
);
function napCheck() {
  if (!ctx || OFFCTX || OFFBUSY || S.playing || ctx.state !== 'running' || !M.out) return;
  if (performance.now() - napTouch < NAP_MS) return;
  if (
    (typeof EXPA !== 'undefined' && EXPA) ||
    (typeof rec !== 'undefined' && rec) ||
    (typeof voxRun !== 'undefined' && voxRun)
  )
    return;
  if (typeof micRec !== 'undefined' && micRec) return;
  /* listen to the output: a preview loop or a tail still sounding counts as awake. The tape hiss (about 0.005) does not */
  if (!M.napEar) {
    M.napEar = ctx.createAnalyser();
    M.napEar.fftSize = 2048;
    M.out.connect(M.napEar);
    return;
  }
  const d = new Float32Array(M.napEar.fftSize);
  M.napEar.getFloatTimeDomainData(d);
  if (d.some(v => Math.abs(v) > 0.015)) {
    napTouch = performance.now();
    return;
  }
  napping = ctx;
  ctx.suspend().catch(() => {});
}
setInterval(napCheck, 3000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) bgAway();
  else {
    clockWake();
    if (S.bgStopped) {
      S.bgStopped = false;
      try {
        sgtSay('Paused while you were away. Tap PLAY to go on.');
      } catch (e) {
        quiet(e);
      }
    }
  }
});
window.addEventListener('pagehide', bgAway);
window.addEventListener('pageshow', clockWake);
window.addEventListener('focus', clockWake);
/* iPhones can leave the audio 'interrupted' after a call or another app; the next tap wakes it */
document.addEventListener(
  'pointerdown',
  () => {
    if (ctx && S.playing && ctx.state !== 'running') clockWake();
  },
  { passive: true }
);
(function () {
  let ok = false;
  try {
    const w = new Worker(
      URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'], { type: 'text/javascript' }))
    );
    w.onmessage = clockTick;
    ok = true;
  } catch (e) {
    quiet(e);
  }
  /* a page that blocks workers (some sandboxes) falls back to a normal timer; it also runs next to the worker as a safety net */
  setInterval(clockTick, ok ? 250 : 25);
})();
function absNow() {
  if (!S.playing) return null;
  return S.lastAbs + Math.round((ctx.currentTime - S.lastT) / sd());
}

/* v1.0 CHORD VARIETY, dealt with the chord cards (and reachable from the chips on the chord screen):
   TOP LINE: the highest note of the chords walks a small melody over the four bars. Each chord is turned to the inversion whose top note
     comes closest to the line's target for that bar, so every note is still a chord note; the same chord twice in a row gets two different tops
   LIFT:     every 4th bar ends differently: the second half an octave up ('up'), a silent last beat ('rest') or one extra hit before beat 4 ('hit') */
const KEYS_TOPS = { arch: [67, 71, 74, 71], rise: [65, 69, 72, 76], fall: [76, 72, 69, 65], wave: [69, 74, 67, 72] };
function topVoice(n, target) {
  n = n.slice().sort((a, b) => a - b);
  let best = n,
    bd = 1e9;
  for (let r = 0; r < n.length; r++) {
    const c = n.slice();
    for (let i = 0; i < r; i++) c.push(c.shift() + 12);
    c.sort((a, b) => a - b);
    for (const sh of [-12, 0, 12]) {
      const v = c.map(m => m + sh),
        mid = (v[0] + v.at(-1)) / 2;
      if (mid < 55 || mid > 76) continue;
      const dd = Math.abs(v.at(-1) - target);
      if (dd < bd) {
        bd = dd;
        best = v;
      }
    }
  }
  S._kv = best;
  return best;
}
/* chord voicing: inv rolls the lowest notes up an octave (inversions), open drops the second-highest note down (drop 2), 3 = higher and wide */
/* voice leading: pick the inversion of the new chord that moves least from the last one, so the top line stays smooth (Lost In Music) */
function vlead(n, noRot) {
  /* v1.757 CONFLICTS 14: with noRot, vlead only places the octave (least movement from
     the last voicing) and does NOT pick an inversion — SHAPE's e.inv rotation in
     voiceNotes is then the one inversion owner. It used to pick its own inversion
     first and voiceNotes rotated again on top, history-dependent via S._kv, so the
     VOICE knob never did what its label said on its own. */
  n = n.slice().sort((a, b) => a - b);
  const prev = S._kv;
  let best = n,
    bd = 1e9;
  for (let r = 0; r < (noRot ? 1 : n.length); r++) {
    let c = n.slice();
    for (let i = 0; i < r; i++) {
      c.push(c.shift() + 12);
    }
    c.sort((a, b) => a - b);
    for (const sh of [-12, 0, 12]) {
      const v = c.map(m => m + sh),
        mid = (v[0] + v.at(-1)) / 2;
      if (mid < 56 || mid > 74) continue;
      const dd =
        prev && prev.length === v.length ? v.reduce((a, m, i) => a + Math.abs(m - prev[i]), 0) : Math.abs(mid - 64);
      if (dd < bd) {
        bd = dd;
        best = v;
      }
    }
  }
  S._kv = best;
  return best;
}
/* v0.173 groove: only one part drives the 16ths. When the guitar (on) or the shaker already run 16ths, the tambourine plays 8ths. */
/* v0.175: a written 4-bar hook plays its whole phrase (its rests are written in) */
/* an arp or a shadow of the bass is never doubled (nodbl in PLAY.lead): with DOUBLES HOOK on, the strings went silent there.
   They play their own part instead (2026-12-22); a song pack's own doubling (b.strDbl) is the arrangement's and stays as it was */
function hookCanDouble() {
  const sp = S.players.lead && S.players.lead.spec;
  return hookKind() !== 'arp' && !(sp && typeof hookOf === 'function' && (hookOf(sp) || {}).shadow);
}
let HOOK4_OLD = false;
function hook4() {
  if (hookAirOn()) return true; /* CALL & ANSWER: the answer is bar 3, HOOK EVERY 4 BARS must not rest it (24-generators.js) */
  const sp = S.players.lead && S.players.lead.spec;
  if (!sp || sp.kind !== 'riff') return false;
  /* 2026-12-24 a hook that carries its own notes (FRESH, GROWN: spec.hookEv) was never seen as four bars long, so HOOK EVERY 4 BARS
     rested its second half every time: two bars of hook, two of nothing (found with Wim: "gm midi and boring") */
  const ev = sp.hook != null ? hookOf(sp).ev : HOOK4_OLD ? null : sp.hookEv;
  return !!(ev && ev.some(e => e[0] >= 32));
}
const percRest = () => {
  const sp = S.players.perc && S.players.perc.spec;
  return !!(sp && (PERC_VAR[sp.pv || 0] || {}).rest);
};
/* v0.193: move a note n steps up or down the song's scale (melody passing notes) */
function scStep(m, n) {
  if (!n) return m;
  const pcs = SCALE.map(x => (x + S.key) % 12),
    d = n > 0 ? 1 : -1;
  for (let k = 0; k < Math.abs(n); k++) {
    m += d;
    let g = 0;
    while (!pcs.includes(((m % 12) + 12) % 12) && g++ < 3) m += d;
  }
  return m;
}
function busy16(x) {
  const k = S.abs >> 4;
  if (x._b16k === k) return x._b16;
  let g = 0,
    sh = 0;
  const gp = x.on('chank', 1) ? x.pat('chank') : null,
    pp = x.pat('perc');
  for (let i = 0; i < 16; i++) {
    const s = (x.s & ~15) + i;
    if (gp && gp[s]) g++;
    if (pp[s] && pp[s].sh) sh++;
  }
  x._b16k = k;
  return (x._b16 = g >= 9 || sh >= 9);
}
/* VOICE keys floor. v0.173 groove: the keys stay above the bass. Notes under the bass's top note go up an octave (floor A3 to C4). */
function keysFloor(n) {
  const sc = spreadCfg('keys') /* THE PART SPREAD: an open voicing needs a lower floor */,
    fl = sc ? spreadKeysFloor(sc) : Math.max(57, Math.min(60, (S.bassHi || 52) + 1));
  const o = n.map(m => (m < fl ? m + 12 : m)).sort((a, b) => a - b);
  return keysUpVoice(o.filter((m, i) => o.indexOf(m) === i)); /* KEYS UP (00b-spread.js): the chords above the guitar */
}
function voiceNotes(n, inv, open) {
  n = n.slice().sort((a, b) => a - b);
  const k = inv === 3 ? 2 : inv || 0;
  for (let i = 0; i < k; i++) n.push(n.shift() + 12);
  n.sort((a, b) => a - b);
  if (open && n.length > 2) {
    const i = n.length - 2;
    n[i] -= 12;
    n.sort((a, b) => a - b);
  }
  if (inv === 3) n = n.map(m => (m + 5 > 79 ? m : m + (n[0] < 55 ? 12 : 0)));
  return n;
}

/* v1.430 THE HOOK, SIMPLIFIED: one note a beat at most (the one on the beat, an accented one, or the first), each held until the next,
   repeats merged into one long note, never shorter than an 8th. An arp gives the highest note of each beat instead, so it becomes a slow
   melody on top. The VERSE LINE plays it on the strings; the notes are the hook's own chord tones, so it follows the chords as the hook does */
const HS_CACHE = { src: null, out: null };
function hookSimple() {
  const A = patFor('lead', 'A');
  if (HS_CACHE.src === A) return HS_CACHE.out;
  const n = A.length || 64,
    out = Array(n).fill(null);
  let last = null;
  for (let q = 0; q < n; q += 4) {
    let pick = null;
    const beat = [];
    for (let s = q; s < q + 4; s++) {
      const e = A[s];
      if (!e) continue;
      beat.push([s, e]);
      if (!pick || (s === q && pick[0] !== q) || ((e.acc || e.ak) && !(pick[1].acc || pick[1].ak))) pick = [s, e];
    }
    if (!pick) continue;
    const arp = pick[1].arp != null,
      id = arp ? 'arp' + q : JSON.stringify([pick[1].c, pick[1].i, pick[1].sd, pick[1].mo, pick[1].ac]);
    if (last && last.id === id && !arp) continue;
    last = { s: pick[0], id, e: pick[1], beat: arp ? beat : null };
    out[pick[0]] = last;
  }
  /* each note lasts until the next one (at least an 8th, at most a bar) */
  const on = out.map((x, s) => (x ? s : -1)).filter(s => s >= 0);
  on.forEach((s, k) => {
    const nx = k + 1 < on.length ? on[k + 1] : on[0] + n;
    out[s].len = Math.max(2, Math.min(16, nx - s));
  });
  HS_CACHE.src = A;
  HS_CACHE.out = out;
  return out;
}
/* the pitch of one hook note, the way the hook's own player works it out (without its per-note touches).
   v1.737 FOLLOW wraps it, so the dealer (dealNotes) scores the hook as it will actually sound. */
/* v1.846 AUTO ⚓ (Wim, 2026-12-15: "auto pin notes … in a musically meaningful way"). A part written with AUTO ⚓ on
   keeps every note where it was written over the home chord, the way a player keeps a riff, and moves only what
   would sound wrong over the chord that plays now:
   - a note of the new chord stays;
   - a note a half step ABOVE a chord note (the rub — a 4 over a major 3rd, a ♭6 over a 5th) stays between the beats,
     where it is a passing tension, and on a beat resolves down that half step onto the chord note;
   - another note of the key (a soft colour: 2, 6, 9…) stays;
   - a note outside the key and the chord moves to the nearest note that is in either.
   A ⚓ pinned note is never touched; a note with AUTO off follows the chord as before. */
function autoPin(m0, ci, strong) {
  if (ci == null || !CH[ci] || !isFinite(m0)) return m0;
  const pc = x => ((x % 12) + 12) % 12,
    rp = (S.key + CH[ci].off) % 12,
    ct = CH[ci].t.map(t => (rp + t) % 12),
    ks = SCALE.map(q => (S.key + q) % 12),
    p = pc(m0);
  if (ct.includes(p)) return m0;
  if (ct.includes((p + 11) % 12)) return strong ? m0 - 1 : m0;
  if (ks.includes(p)) return m0;
  const a = nearestPc(m0, ct), kk = ks.filter(q => !(strong && ct.includes((q + 11) % 12))), b = kk.length ? nearestPc(m0, kk) : a;
  return Math.abs(a - m0) <= Math.abs(b - m0) ? a : b;
}
/* a held AUTO note that rings into the next chord: the part of it after the change, if it would rub there, resolves
   down the half step (a suspension resolving) — returns null when it can simply ring on */
function autoHeld(m, nci) {
  if (nci == null || !CH[nci]) return null;
  const r = autoPin(m, nci, true);
  return r !== m ? r : null;
}
/* v1.848 the pitch an AUTO ⚓ / ⚓ note was written at: its key read from the chord it was typed over (wcOf) */
function autoW(p, e, s, sl) {
  const wc = wcOf(e, sl);
  if (p === 'bass') {
    if (e.tone == null) return null;
    let m = bassDn(e, bassRoot(wc) + bassOff(e.tone, wc));
    if (e.tone === '2' || e.tone === '6') m = snap(m);
    return m;
  }
  if (p === 'hstr') return e.bt ? hookBtPitch(e.bt, wc, e.base || 76) : null;
  return hookPitchRaw(e, wc, s);
}
/* v1.862 HOOK IN KEY lived here: hookFitSet + hookReshape judged a hook note against a fixed scale per chord
   type. SIMPLIFICATION STEP 3 (2026-12-17) retired that judgement into the hook resolution pass
   (50h-hookpass.js), leaving hookReshape's un-judged base below; CLEANUP STAGE 2 (2026-12-20) deleted both
   functions with the HOOKPASS_OLD restore — the pass judges at emission, and this is the only path. */
function hookPitchOf(e, ci, s) {
  if (e.anch) return autoW('lead', e, s); /* ANCHOR: the pinned note holds the pitch it was written at */
  if (e.auto) return autoPin(autoW('lead', e, s), ci, s % 4 === 0); /* v1.846 AUTO ⚓ = STAYS */
  /* STAYS / RIDES, one editor (Wim 2026-12-21): in a hook you wrote, a note marked ⇅ rides the chords, and in a
     pattern set to RIDES every note does (its place in the chord, on every new chord) — a ⚓ note still stays. A STAYS
     pattern's notes are the AUTO notes above: they keep the pitch you typed, nudged only where they would clash. */
  if (!RIDES_OLD && e.c != null && (e.ride || hookOwnCard())) return hookPitchRaw(e, ci, s);
  if (
    e.c != null &&
    (RIDES_OLD ? !followModeSet('lead') && !hookStayCard() && !['arp', 'stab'].includes(hookKind()) : !leadRides())
  )
    /* SIMPLIFICATION STEP 3 + CLEANUP STAGE 2: the scored pitch is the
       written pitch over the home chord, with no judgement applied here;
       the hook resolution pass (50h-hookpass.js) judges it at emission
       against the chord track. */
    return hookPitchRaw(e, ancCi(), s);
  const m = hookPitchRaw(e, ci, s);
  if (!followMode('lead')) return m;
  return followPitch('lead', m, ci, hookPitchRaw(e, ancCi(), s));
}
/* v1.833 HOOK KEYS LIKE THE BASS (Wim 2026-12-14: "make bassline and hook editor coherent"): a hook note written on
   the keypad carries bt — the key it was typed on, named the bass's way: R 2 3 4 5 6 7 counted from the chord that
   plays, '+' per octave up. 3 5 7 are the chord's own notes, 2 4 6 the colour notes from its scale, 2 and 6 nudged
   off a rub exactly like the bass (bassOff + snap, mineBassPc). bt only counts while it agrees with the chord-tone
   index beside it (a bar job that rewrites e.c falls back to the old chord-tone + scale-step reading). */
const HOOK_BT_TONE = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: 'b' };
const hookBtG = bt => {
  const d = bt.replace(/\+/g, ''),
    oc = bt.length - d.length;
  return { R: 0, 2: 0, 3: 1, 4: 1, 5: 2, 6: 2, 7: 3 }[d] + 4 * oc;
};
function hookBtPitch(bt, ci, base = 50) {
  const d = bt.replace(/\+/g, ''),
    oc = bt.length - d.length;
  /* v1.843 base: the hook reads from 50, the strings from 76 (their written R sat around the key's root at ~76) */
  let m = pcNear((S.key + CH[ci].off) % 12, base) + (d === 'R' ? 0 : bassOff(HOOK_BT_TONE[d], ci));
  if (d === '2' || d === '6') m = snap(m);
  return m + 12 * oc;
}
function hookCPitch(e, ci) {
  return e.bt && hookBtG(e.bt) === e.c ? hookBtPitch(e.bt, ci) : scStep(chordTone(ci, e.c, 50), e.sd);
}
function hookPitchRaw(e, ci, s) {
  return e.c != null
    ? hookCPitch(e, ci) + 12 * Math.max(0, Math.ceil((55 - chordTone(ci, 0, 50)) / 12))
    : e.arp != null
      ? arpPitch(e, ci, s)
      : e.mo != null
        ? snap(pcNear((S.key + CH[ci].off) % 12, 60) + e.mo)
        : leadPitch(e);
}
function verseLine(x) {
  const H = S.players.hstr,
    L = S.players.lead;
  if (!H || H.mute || !L || !S.walk.cur.hstr || !S.walk.cur.lead) return; /* H.mute is the strings' own gate; the LEAD's mute no longer gates the strings' verse line (wrongness-fixes) */
  const N = hookSimple(),
    e = N[x.s % N.length];
  if (!e) return;
  let m = e.beat ? Math.max(...e.beat.map(([s, q]) => hookPitchOf(q, x.ci, s))) : hookPitchOf(e.e, x.ci, x.s);
  while (m < 62) m += 12;
  while (m > 81) m -= 12;
  hsNote(x.t + x.sw, m, e.len * x.d * 0.92, false, 0.62);
}

/* v1.433 NO HELD CLASHES: the chord at each 16th from here on (a bar can change chord halfway, at the turnaround or with a passing chord),
   as [first step, how many steps, chord] runs, so a note held over the bar can follow the chords instead of ringing over them */
function ciSegs(x, steps) {
  /* v1.751 ENGINE CONFLICTS 2: this borrows setCi for future steps, so it restores the
     chord state it found (CH[14], S.ciNow, S.bsNow) — the same leak as strChordAhead,
     from barStart, ahead of every part that reads the sounding chord */
  const keep = CH[14] ? { ...CH[14] } : null,
    keepNow = [S.ciNow, S.bsNow],
    out = [];
  for (let q = 0; q < steps; q++) {
    const at = x.bs + q,
      y = { ...x, bs: at % 16, bar: x.bar + Math.floor(at / 16) };
    setCi(y);
    const L = out[out.length - 1];
    if (L && L[2] === y.ci) L[1]++;
    else out.push([q, 1, y.ci]);
  }
  if (keep) CH[14] = keep;
  [S.ciNow, S.bsNow] = keepNow;
  return out;
}
/* a note that is not in the chord and sits a half step from one of its notes (either side: v1.494, the solo guard missed below) */
function rubsOn(m, ci) {
  const pc = ((Math.round(m) % 12) + 12) % 12,
    ct = chordNotes(ci, 48, true).map(q => ((q % 12) + 12) % 12);
  return !ct.includes(pc) && (ct.includes((pc + 11) % 12) || ct.includes((pc + 1) % 12));
}
