/* ---------- v1.972 FILTER LFO (Wim, 2026-12-19: "add 1 automation lfo like lane with a visualisation on top of the midi
   roll. Filter freq lfo would be good") ----------
   One LFO per melodic part, on that part's own filter (M.lpf[p], the one the FILTER knob sets). It swings the cutoff
   around the knob's setting, in time with the groove: the phase comes from the step in the 4-bar loop, so the curve
   drawn over the roll is exactly what you hear. Off by default: a dealt groove sounds as before until you switch it on.
   The sequencer moves the cutoff once a 16th with a linear ramp to the next value (lfoStep, called from schedStep),
   so a part with its LFO off costs nothing. In SONG mode a bar where the pack rides that filter (handBar) wins. */
const LFO_PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr'];
const LFO_SHAPES = [
  ['sine', 'SMOOTH'],
  ['tri', 'ZIGZAG'],
  ['up', 'RISES'],
  ['down', 'FALLS'],
  ['sq', 'ON / OFF'],
  ['end', 'OFF / ON'],
  ['rnd', 'WANDER'] /* v1.979 (Wim: DRIFT folded into the LFO): a new random height every cycle, sliding between them */
];
/* the cycle in 16ths: a quarter bar to four bars (the whole roll) */
const LFO_RATES = [
  [1, '1/16'],
  [4 / 3, '1/8 T'],
  [2, '1/8'],
  [8 / 3, '1/4 T'],
  [3, '1/8 DOT'],
  [4, '1/4'],
  [8, '1/2'],
  [16, '1 BAR'],
  [32, '2 BARS'],
  [64, '4 BARS'],
  ['ch', 'CHORD'] /* v1.974 (Wim): restarts on every chord change, like a filter envelope */
];
const LFO_END = 0.999; /* a step's ramp ends just before the next step, inside the same cycle */
const lfoOk = p => LFO_PARTS.includes(p);
function lfoOf(p) {
  const L = (S.lfo || {})[p];
  return L && L.on ? L : null;
}
/* -1..1 at a phase 0..1. SINE starts closed and opens to the middle of the cycle, so a 1-bar sine breathes with the bar */
function lfoShape(sh, ph) {
  ph = ph - Math.floor(ph);
  if (sh === 'tri') return ph < 0.5 ? -1 + 4 * ph : 3 - 4 * ph;
  if (sh === 'up') return -1 + 2 * ph;
  if (sh === 'down') return 1 - 2 * ph;
  if (sh === 'sq') return ph < 0.5 ? 1 : -1;
  if (sh === 'end') return ph >= 0.5 ? 1 : -1; /* only the second half of its cycle */
  return -Math.cos(2 * Math.PI * ph);
}
/* v1.974 PER CHORD: where each chord starts and how long it lasts, per step of the 8-bar chord track (cached per track) */
let LFO_SEG = null;
function lfoSegs() {
  const trk = typeof chordTrack === 'function' ? chordTrack() : null;
  if (!trk || !trk.length) return null;
  if (LFO_SEG && LFO_SEG.trk === trk) return LFO_SEG;
  const n = trk.length,
    ci = s => (trk[((s % n) + n) % n] || {}).ci,
    st = new Array(n),
    len = new Array(n);
  /* a chord starts where the chord differs from the step before (a one-chord loop: one segment per bar) */
  const starts = [];
  for (let s = 0; s < n; s++)
    if (ci(s) !== ci(s - 1) || (s % 16 === 0 && trk.every(e => e.ci === trk[0].ci))) starts.push(s);
  if (!starts.length) starts.push(0);
  for (let i = 0; i < starts.length; i++) {
    const a = starts[i],
      b = i + 1 < starts.length ? starts[i + 1] : starts[0] + n;
    for (let s = a; s < b; s++) {
      st[s % n] = a;
      len[s % n] = b - a;
    }
  }
  return (LFO_SEG = { trk, n, st, len });
}
/* the LFO's value at a step of the loop (steps counted from the loop's start, fractions allowed) */
function lfoVal(L, step) {
  /* WANDER: a fixed random height per cycle of the 4-bar loop (the same every time round, so the curve drawn is what
     plays), a straight slide to the next; centred on the knob, unlike the old DRIFT wander that leaned dark */
  if (L.shape === 'rnd') {
    const r = typeof L.rate === 'number' ? L.rate : 16,
      n = Math.max(1, Math.round(64 / r)),
      c = Math.floor(step / r),
      f = step / r - c,
      h = k => {
        const x = Math.sin((((k % n) + n) % n) * 12.9898 + (L.seed || 0) * 78.233) * 43758.5453;
        return 2 * (x - Math.floor(x)) - 1;
      };
    return h(c) + (h(c + 1) - h(c)) * f;
  }
  if (L.rate === 'ch') {
    const G = lfoSegs();
    if (G) {
      const i = ((Math.floor(step) % G.n) + G.n) % G.n,
        a = G.st[i],
        into = (((step - a) % G.n) + G.n) % G.n;
      return lfoShape(L.shape, Math.min(0.9999, into / G.len[i]));
    }
    return lfoShape(L.shape, step / 16);
  }
  return lfoShape(L.shape, step / (L.rate || 16));
}
/* the cutoff it asks for at that step: the knob's cutoff times 2^(octaves) */
function lfoHz(p, L, step) {
  const k = lpfChan(p);
  if (L.mv) {
    /* a ready-made move: closes from the top of the sound, never above the knob */
    const T = Math.min(k, LFO_TOP[p] || 5000),
      top = k * Math.pow(T / k, Math.min(1, L.depth));
    return Math.max(60, top * Math.pow(2, -2 * L.depth * (1 - lfoU(L, step))));
  }
  return Math.max(40, Math.min(19000, k * Math.pow(2, (L.depth || 0.9) * lfoVal(L, step))));
}
/* ---------- WHAT IT MOVES (Wim, 2026-12-24: "lets make the lfos more usefull" ... "2:volume, decay, echo, space. 3 yes 4 yes 7: integrate that in
   song mode" ... "also make a delayed tremolo on held notes possible") ----------
   L.tgt: 'filt' (the default, as before) or
     vol    the channel's level: gate, pump, shimmer
     dec    how short each note is cut: open = as it is, closed = a pluck
     echo   how much goes into the tape echo, on top of the ECHO knob
     space  the same for the reverb
     late   a tremolo that only comes in when a note is held
   All in the channel, right before the pump and the sends (M.lvol), and on two sends of its own (M.lec, M.lsp).
   L.mv = the ready-made move it came from. A move's filter closes down from the sound (LFO_TOP) instead of swinging around the FILTER knob:
   with the knob wide open, which it mostly is, half of that swing was above everything the part plays. */
const LFO_TGTS = [
  ['filt', 'FILTER'],
  ['vol', 'VOLUME'],
  ['dec', 'DECAY'],
  ['echo', 'ECHO'],
  ['space', 'SPACE'],
  ['late', 'HELD NOTES']
];
const LFO_MOVES = {
  wah: ['WAH', 'The filter talks on every beat.', { tgt: 'filt', shape: 'sine', rate: 4, depth: 1.2 }],
  wobble: ['WOBBLE', 'The filter growls in eighth notes.', { tgt: 'filt', shape: 'sine', rate: 2, depth: 1.5 }],
  sweep: ['SWEEP', 'Opens slowly over four bars, then starts again.', { tgt: 'filt', shape: 'up', rate: 64, depth: 1.4 }],
  gate: ['GATE', 'Chops long notes into a rhythm.', { tgt: 'vol', shape: 'sq', rate: 2, depth: 2.2 }],
  pump: ['PUMP', 'Ducks on every beat and swells back.', { tgt: 'vol', shape: 'up', rate: 4, depth: 1.5 }],
  shimmer: ['SHIMMER', 'A fast, light flutter in the volume.', { tgt: 'vol', shape: 'sine', rate: 4 / 3, depth: 1.4 }],
  late: ['LATE TREMOLO', 'Hold a note and it starts to tremble.', { tgt: 'late', shape: 'sine', rate: 4 / 3, depth: 2 }],
  bloom: ['BLOOM', 'Short plucks that grow into long notes.', { tgt: 'dec', shape: 'up', rate: 64, depth: 1.8 }],
  throw: ['ECHO THROW', 'Every second bar flies off into the echo.', { tgt: 'echo', shape: 'end', rate: 32, depth: 1.5 }],
  away: ['DISTANCE', 'Drifts away into the hall and comes back.', { tgt: 'space', shape: 'sine', rate: 64, depth: 1.4 }]
};
const LFO_MAX = 2.4, /* depth at AMOUNT 100 % (octaves, for the filter) */
  LFO_TOP = { bass: 1600, keys: 5000, chank: 5000, lead: 6000, hstr: 6000 };
const lfoTgt = L => (L && L.tgt) || 'filt',
  lfoAmt = L => Math.max(0, Math.min(1, (L.depth ?? 0.9) / LFO_MAX));
/* 0 = as far away as it goes, 1 = the sound as it is (vol, dec) or the send fully open (echo, space) */
const lfoU = (L, step) => (lfoVal(L, step) + 1) / 2;
const LFO_AT = {
  vol: (L, st) => (1 + 0.3 * lfoAmt(L)) * (1 - 0.97 * lfoAmt(L) * (1 - lfoU(L, st))),
  echo: (L, st) => 1.3 * lfoAmt(L) * lfoU(L, st),
  space: (L, st) => 2.2 * lfoAmt(L) * lfoU(L, st) /* the sound itself steps back as well: LFO_BACK */
};
const LFO_BACK = (L, st) => 1 - 0.6 * lfoAmt(L) * lfoU(L, st);
/* IN A SONG IT GROWS: small in the verse, full in the hook, more in the peak, and it climbs through the four bars before a PEAK */
const LFO_GROW = { 0: 0.5, 1: 0.7, 2: 0.45, 3: 0.55, 4: 1, 5: 0.9, 6: 1.4, 7: 0.6, 8: 0.8 };
function lfoGrow(x) {
  if (!x || !x.track) return 1;
  const g = LFO_GROW[S.blk] ?? 1,
    i = x.b ? x.b.i : 0;
  if (S.blk !== 6 && S.auto && i >= 4 && peekNext() === 6) return g + ((LFO_GROW[6] - g) * ((i - 4) * 16 + (x.bs || 0))) / 64;
  return g;
}
const LFO_NOW = {}, /* per part: the LFO of this step (grown), when it started and where in the loop, for the notes that start in it */
  LFO_HELD = {};
const lfoNodeOf = (p, g) => (g === 'echo' ? M.lec : g === 'space' ? M.lsp : M.lvol) && (g === 'echo' ? M.lec : g === 'space' ? M.lsp : M.lvol)[p];
/* the channel's own nodes: level right before the pump, called while the channels are built (40-audio.js) */
function lfoVolNode(p, n) {
  if (!LFO_PARTS.includes(p)) return n;
  M.lvol = M.lvol || {};
  return n.connect((M.lvol[p] = G(1)));
}
function lfoSends() {
  M.lec = {};
  M.lsp = {};
  for (const p of LFO_PARTS) {
    if (!M.post[p]) continue;
    M.post[p].connect((M.lec[p] = G(0))).connect(M.echoIn);
    M.post[p].connect((M.lsp[p] = G(0))).connect(M.plate);
  }
}
/* everything but the filter back to rest */
function lfoRest(p, t) {
  for (const [N, v] of [
    [M.lvol, 1],
    [M.lec, 0],
    [M.lsp, 0]
  ])
    if (N && N[p])
      try {
        N[p].gain.cancelScheduledValues(t);
        N[p].gain.setTargetAtTime(v, t, 0.03);
      } catch (e) {
        quiet(e);
      }
  delete LFO_HELD[p];
}
/* one step of a level or a send: as many straight pieces as the speed needs, and a jump takes 4 ms so it does not click */
function lfoGain(g, L, f, s, t, d) {
  const r = typeof L.rate === 'number' ? L.rate : 16,
    n = Math.max(1, Math.min(8, Math.ceil(8 / r)));
  for (let i = 0; i < n; i++) {
    g.linearRampToValueAtTime(f(L, s + i / n), t + (i / n) * d + 0.004);
    g.linearRampToValueAtTime(f(L, s + (i + LFO_END) / n), t + ((i + 1) / n) * d);
  }
}
/* a note starts (MT, 00-core.js): DECAY cuts it, HELD NOTES sets its tremolo up */
function lfoNote(p, t, len) {
  const N = LFO_NOW[p];
  if (!N || NOTE_ONLY || !M.lvol || !M.lvol[p]) return;
  const g = M.lvol[p].gain,
    L = N.L,
    a = lfoAmt(L);
  try {
    if (N.tgt === 'dec') {
      const x = a * (1 - lfoU(L, N.s + (t - N.t) / N.d));
      g.cancelScheduledValues(t);
      g.setTargetAtTime(1, t, 0.002);
      if (x > 0.08) g.setTargetAtTime(0, t + 0.025, 0.05 / (x * x));
    } else if (N.tgt === 'late') {
      const hold = 4 * N.d,
        H = LFO_HELD[p];
      /* a short note over a held one leaves the tremolo alone; of a chord the longest note counts */
      if (H && t < H.end - 0.02 && (len < hold || (Math.abs(t - H.t) < 0.03 && len <= H.len))) return;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(1, t, 0.01);
      delete LFO_HELD[p];
      if (len < hold) return;
      LFO_HELD[p] = { t, len, end: t + len };
      /* still for 3/16, then it fades in over a beat and a half */
      const t0 = t + 3 * N.d,
        cyc = (typeof L.rate === 'number' ? Math.min(4, L.rate) : 4 / 3) * N.d,
        end = Math.min(t + len, t + 64 * N.d);
      g.setValueAtTime(1, t0);
      for (let k = 1, u; (u = t0 + (k * cyc) / 8) < end; k++) {
        const dep = 0.95 * a * Math.min(1, (u - t0) / (6 * N.d));
        g.linearRampToValueAtTime(1 - dep * (0.5 - 0.5 * Math.cos((k * Math.PI) / 4)), u);
      }
      g.setTargetAtTime(1, end, 0.03);
    }
  } catch (e) {
    quiet(e);
  }
}
const LFO_LIVE = {},
  /* the steps already planned ahead per part ({ t, s, d }), so a FILTER knob move can re-plan them at once (lfoKnob) */
  LFO_Q = {};
/* once a 16th, from schedStep: ramp each LFO'd filter to its value at the end of this step */
function lfoStep(t, x) {
  if (!ctx || !M.lpf || PLAN_ONLY()) return;
  const s = (x.bar || 0) * 16 + (x.bs || 0);
  for (const p of LFO_PARTS) {
    const f = M.lpf[p] && M.lpf[p].frequency;
    if (!f) continue;
    const L0 = lfoOf(p),
      g = lfoTgt(L0);
    /* the level, the sends, and the two that work per note */
    try {
      const was = LFO_NOW[p];
      if (was && (!L0 || g === 'filt' || was.tgt !== g)) {
        delete LFO_NOW[p];
        lfoRest(p, t);
      }
      if (L0 && g !== 'filt') {
        const L = { ...L0, depth: Math.min(LFO_MAX, (L0.depth ?? 0.9) * lfoGrow(x)) },
          G0 = lfoNodeOf(p, g);
        if (LFO_AT[g] && G0) {
          if (!was || was.tgt !== g) {
            G0.gain.setValueAtTime(g === 'vol' ? 1 : 0, t);
            if (g === 'space') M.lvol[p].gain.setValueAtTime(1, t);
          }
          lfoGain(G0.gain, L, LFO_AT[g], s, t, x.d);
          if (g === 'space') lfoGain(M.lvol[p].gain, L, LFO_BACK, s, t, x.d);
        }
        LFO_NOW[p] = { L, tgt: g, t, s, d: x.d };
      }
    } catch (e) {
      quiet(e);
    }
    const L = L0 && g === 'filt' ? { ...L0, depth: (L0.depth ?? 0.9) * lfoGrow(x) } : null,
      ridden = typeof handOn !== 'undefined' && handOn[p];
    try {
      if (!L || ridden) {
        if (LFO_LIVE[p]) {
          delete LFO_LIVE[p];
          if (!ridden) {
            f.cancelScheduledValues(t);
            f.setTargetAtTime(lpfChan(p), t, 0.05);
          }
        }
        continue;
      }
      if (!LFO_LIVE[p]) {
        f.cancelScheduledValues(t);
        f.setValueAtTime(lfoHz(p, L, s), t);
        LFO_LIVE[p] = 1;
      }
      /* each 16th: set where it starts, ramp to just before the next one, so a jump (a square's edge, a ramp's
         reset, PER CHORD's restart) lands on the step instead of sliding across it */
      lfoFiltStep(f, p, L, s, t, x.d);
      const q = (LFO_Q[p] = (LFO_Q[p] || []).filter(e => e.t + e.d > ctx.currentTime));
      q.push({ t, s, d: x.d, L });
    } catch (e) {
      quiet(e);
    }
  }
}
function lfoFiltStep(f, p, L, s, t, d) {
  const r = typeof L.rate === 'number' ? L.rate : 16,
    n = L.mv || r < 4 ? Math.max(1, Math.min(8, Math.ceil(8 / r))) : 1; /* a slow or old LFO: one straight piece a 16th, as before */
  for (let i = 0; i < n; i++) {
    f.setValueAtTime(lfoHz(p, L, s + i / n), t + (i / n) * d);
    f.linearRampToValueAtTime(lfoHz(p, L, s + (i + LFO_END) / n), t + ((i + 1) / n) * d);
  }
}
/* v1.973 (Wim: "the lfo should center around the frequency set by the knob"): the swing is always around the knob's
   cutoff; a knob move re-plans the steps already scheduled, so the centre moves NOW, not after the lookahead */
function lfoKnob(p) {
  const L = lfoOf(p),
    f = M.lpf && M.lpf[p] && M.lpf[p].frequency;
  if (!L || lfoTgt(L) !== 'filt' || !f || !LFO_LIVE[p]) return false;
  const now = ctx.currentTime,
    q = (LFO_Q[p] || []).filter(e => e.t + e.d > now);
  try {
    f.cancelScheduledValues(now);
    const e0 = q[0];
    f.setValueAtTime(e0 ? lfoHz(p, L, e0.s + Math.max(0, Math.min(1, (now - e0.t) / e0.d))) : lpfChan(p), now);
    for (const e of q) {
      if (e.t > now) lfoFiltStep(f, p, e.L || L, e.s, e.t, e.d);
      else f.linearRampToValueAtTime(lfoHz(p, e.L || L, e.s + LFO_END), e.t + e.d);
    }
  } catch (x) {
    quiet(x);
  }
  return true;
}
/* stop / switch: every LFO'd filter back to its knob */
function lfoReset() {
  if (!ctx || !M.lpf) return;
  for (const p in LFO_NOW) {
    delete LFO_NOW[p];
    lfoRest(p, ctx.currentTime);
  }
  for (const p in LFO_LIVE) {
    const f = M.lpf[p] && M.lpf[p].frequency;
    if (f)
      try {
        f.cancelScheduledValues(ctx.currentTime);
        f.setTargetAtTime(lpfChan(p), ctx.currentTime, 0.05);
      } catch (e) {
        quiet(e);
      }
    delete LFO_LIVE[p];
    delete LFO_Q[p];
  }
}
/* v1.979 DRIFT FOLDED INTO THE LFO (Wim 2026-12-19: "So lfo replaces drift?" "Yes"): the old EVOLVE / DRIFT knob moved
   the same filter, unseen. A groove that had it gets the matching LFO lane instead (drawn on the roll), and the knob is gone:
   breathe = a 4-bar sine (it swung about +-0.45 octave), open up = a 4-bar ramp up (it rose 1 octave dark -> as set through
   a block; the ramp now swings around the knob), wander = WANDER per bar at a medium depth (it stepped randomly, mostly
   darker). Only where the old knob worked (chords, strings) and the part has no LFO of its own yet. */
function evoMigrate() {
  if (!S.kn) return;
  const MAP = {
    breathe: { shape: 'sine', rate: 64, depth: 0.4 },
    'open up': { shape: 'up', rate: 64, depth: 0.5 },
    wander: { shape: 'rnd', rate: 16, depth: 0.5 }
  };
  for (const p of ['keys', 'hstr']) {
    const k = S.kn[p];
    if (!k || !k.evo) continue;
    const m = ['off', 'breathe', 'open up', 'wander'][Math.min(3, Math.floor(k.evo * 4))];
    delete k.evo;
    if (MAP[m] && !lfoOf(p)) {
      S.lfo = S.lfo || {};
      S.lfo[p] = { on: 1, ...MAP[m], seed: p === 'keys' ? 1 : 2 };
    }
  }
}
/* PADS MOVE (Wim, 2026-12-31, after the release test's groove 1: "Now i want some more movement in the pads"; picked "1. 3. Pump only in italo
   and house"). A held chord sound (SUSTAIN: the pads, string machines, choirs) stood still while it rang. When a chords card is dealt on one:
   1. it BREATHES: this LFO, on, the filter, smooth, one turn in two bars. It is the user's own LFO from then on (shown ON on the MIX page, theirs to
      change or switch off); a part with its LFO on is left alone by the band's 8-bar filter move (50s-band-moves.js), as always;
   3. in ITALO and HOUSE it PUMPS: the chords' own PUMP knob (40-audio.js PUMP_OWN, the duck under every kick) goes from 0.15 to PADMOVE.pump.
   Nothing new in the engine: one filter ramp a 16th and a knob that was there. A card on a sound that does not hold takes both away again, unless
   the user set them (an LFO the user touched loses its auto mark in lfoSet; a PUMP knob off the dealt value is the user's).
   PADMOVE_OFF = pads stand still, as before (TODAY padmove-*). */
let PADMOVE_OFF = false;
/* mv: read as a ready-made move (lfoHz: it closes from the top of the sound, never above the knob). A plain LFO swings around the FILTER knob, and a
   dealt pad's knob stands far above what a pad sounds: measured on CHOIR PAD, that breathing moved nothing. 'breathe' has no line in LFO_MOVES on
   purpose: the sheet shows it as ON, "your own setting", with its shape, speed and amount, and the list of ten moves stays as it is */
const PADMOVE = { lfo: { tgt: 'filt', shape: 'sine', rate: 32, depth: 1.2, mv: 'breathe' }, pump: 0.44, worlds: ['italo', 'french'] };
function padMoveDeal() {
  const sus = !PADMOVE_OFF && SUSTAIN.has(keysKind());
  S.lfo = S.lfo || {};
  const L = S.lfo.keys;
  if (sus) {
    if (!L || !L.on || L.auto) S.lfo.keys = { on: 1, ...PADMOVE.lfo, auto: 1 };
  } else if (L && L.auto) delete S.lfo.keys;
  S.kn = S.kn || {};
  const K = S.kn.keys || {};
  if (sus && PADMOVE.worlds.includes(S.world)) {
    if (K.pump == null || K.pump === PADMOVE.pump) S.kn.keys = { ...K, pump: PADMOVE.pump };
  } else if (K.pump === PADMOVE.pump) {
    const { pump, ...rest } = K;
    S.kn.keys = rest;
  }
}
const lfoName = p => {
  const L = lfoOf(p);
  return !L ? 'OFF' : LFO_MOVES[L.mv] ? LFO_MOVES[L.mv][0] : 'ON';
};
function lfoSet(p, patch) {
  S.lfo = S.lfo || {};
  S.lfo[p] = { on: 0, shape: 'sine', rate: 16, depth: 0.9, ...(S.lfo[p] || {}), ...patch };
  delete S.lfo[p].auto; /* PADS MOVE: touched by the user, so theirs from here */
  if (ctx && LFO_NOW[p] && (!S.lfo[p].on || lfoTgt(S.lfo[p]) !== LFO_NOW[p].tgt)) {
    delete LFO_NOW[p];
    lfoRest(p, ctx.currentTime);
  }
  if ((!S.lfo[p].on || lfoTgt(S.lfo[p]) !== 'filt') && ctx && M.lpf && M.lpf[p] && LFO_LIVE[p]) {
    delete LFO_LIVE[p];
    try {
      M.lpf[p].frequency.cancelScheduledValues(ctx.currentTime);
    } catch (e) {
      quiet(e);
    }
    setLPF(p);
  }
  saveSoon();
  const lb = document.getElementById('lfobtn');
  if (lb) kset(lb, lfoName(p), S.lfo[p].on);
  if (typeof drawRoll === 'function') drawRoll();
}
/* the curve over the roll: a gold line where the cutoff is, a soft fill under it, and the lane's name in the corner */
function lfoDrawOver(g, W, H, L0, X, d, p) {
  const L = lfoOf(p);
  if (!L) return;
  if (lfoTgt(L) !== 'filt') {
    /* level, decay, echo, space: how open it is, bottom to top. HELD NOTES has no curve of its own: it follows the notes */
    if (lfoTgt(L) === 'late') return;
    const y = i =>
      H - 3 * d - (H - 6 * d) * (['echo', 'space'].includes(lfoTgt(L)) ? lfoAmt(L) * lfoU(L, i) : 1 - lfoAmt(L) * (1 - lfoU(L, i)));
    g.save();
    g.beginPath();
    for (let i = 0; i <= 512; i++) g[i ? 'lineTo' : 'moveTo'](X(i / 8), y(Math.min(63.999, i / 8)));
    const fast = typeof L.rate === 'number' && L.rate < 8; /* a fast one is a thin line: the notes stay readable under it */
    g.lineWidth = (fast ? 1 : 2) * d;
    g.strokeStyle = fast ? 'rgba(233,185,73,.5)' : 'rgba(233,185,73,.95)';
    g.stroke();
    g.lineTo(X(64), H);
    g.lineTo(X(0), H);
    g.closePath();
    g.fillStyle = 'rgba(233,185,73,.10)';
    g.fill();
    g.restore();
    return;
  }
  /* v1.973 drawn on the FILTER knob's own scale (its range, log): the dashed line is the knob, the curve swings
     around it, so turning the knob moves the whole curve up or down */
  /* v1.980 (Wim: "Lfo preview gets clipped"): the scale stretches to the curve, so a swing past the knob's range (a low
     knob, a deep LFO) is drawn whole instead of flat along the bottom */
  const FR0 = (typeof FILT_RANGE !== 'undefined' && FILT_RANGE[p]) || [250, 18000],
    FR = FR0.slice(),
    top = 3 * d,
    bot = H - 3 * d,
    cv = [];
  for (let i = 0; i <= 256; i++) cv.push(lfoHz(p, L, (i / 256) * 64));
  const lo = Math.min(...cv);
  if (lo < FR0[0]) FR[0] = lo * 0.92;
  FR[1] = Math.max(FR0[1], ...cv);
  const Y = hz => {
    const v = Math.log(Math.max(FR[0], Math.min(FR[1], hz)) / FR[0]) / Math.log(FR[1] / FR[0]);
    return bot - v * (bot - top);
  };
  g.save();
  const yk = Y(lpfChan(p));
  g.setLineDash([4 * d, 4 * d]);
  g.lineWidth = 1 * d;
  g.strokeStyle = 'rgba(243,230,208,.55)';
  g.beginPath();
  g.moveTo(L0, yk);
  g.lineTo(W, yk);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  for (let i = 0; i <= 256; i++) {
    const st = (i / 256) * 64,
      x = X(st),
      y = Y(cv[i]);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  const fast = typeof L.rate === 'number' && L.rate < 8;
  g.lineWidth = (fast ? 1 : 2) * d;
  g.strokeStyle = fast ? 'rgba(233,185,73,.5)' : 'rgba(233,185,73,.95)';
  g.stroke();
  g.lineTo(X(64), H);
  g.lineTo(X(0), H);
  g.closePath();
  g.fillStyle = 'rgba(233,185,73,.10)';
  g.fill();
  g.restore();
}
/* the lane's button, on the MIX tab (2026-12-23, Wim) */
function lfoChip(p) {
  if (!lfoOk(p)) return null;
  const on = !!lfoOf(p),
    b = kchip('cyc', '〜 LFO', lfoName(p), () => lfoSheet(p), on);
  b.id = 'lfobtn';
  b.dataset.pg = 'mix';
  return b;
}
function lfoSheet(p) {
  ensureAudio();
  const cur = () => ({ on: 0, shape: 'sine', rate: 16, depth: 0.9, ...((S.lfo || {})[p] || {}) });
  let more = false;
  sheet(b => {
    b.classList.add('lfosheet');
    const draw = () => {
      b.textContent = '';
      const c = cur(),
        mv = c.on && LFO_MOVES[c.mv];
      b.append(
        el('h2', '', 'LFO · ' + ({ bass: 'BASS', keys: 'CHORDS', chank: 'GUITAR', lead: 'HOOK', hstr: 'ANSWER' }[p] || p)),
        el('p', 'chsub', more ? 'Build your own: what it moves, how, and how fast.' : mv ? mv[1] : c.on ? 'Your own setting.' : 'Pick a move. It runs in time with the groove.')
      );
      const row = (label, items, key, cls) => {
        if (label) b.append(el('div', 'chgrp', label));
        const g = el('div', 'lforow ' + (cls || ''));
        items.forEach(([v, l, f]) => {
          const x = btn(l, () => {
            f ? f() : lfoSet(p, { [key]: v, on: 1, ...(key === 'depth' ? {} : { mv: key === 'mv' ? v : lfoTgt(cur()) === 'filt' && !cur().mv ? undefined : 'own' }) });
            draw();
          });
          if (key === 'mv' ? (v === 'off' ? !c.on : c.on && c.mv === v) : c.on && !f && String(key === 'tgt' ? lfoTgt(c) : c[key]) === String(v)) x.classList.add('on');
          g.append(x);
        });
        b.append(g);
      };
      if (!more)
        row(
          '',
          [
            ['off', 'OFF', () => lfoSet(p, { on: 0 })],
            ...Object.entries(LFO_MOVES).map(([k, m]) => [
              k,
              m[0],
              () => {
                lfoSet(p, { ...m[2], mv: k, on: 1 });
                sgtSay(m[1]);
              }
            ])
          ],
          'mv',
          'lfomv'
        );
      else {
        row('MOVES THE', LFO_TGTS, 'tgt', 'lfo3');
        const held = lfoTgt(c) === 'late'; /* a tremolo has one shape, and is never slower than a beat */
        if (!held) row('HOW', LFO_SHAPES, 'shape', 'lfo4');
        row('SPEED', held ? LFO_RATES.filter(r => r[0] <= 4) : LFO_RATES, 'rate', 'lfo4');
      }
      /* AMOUNT: one slider for all of them */
      const v = Math.round(lfoAmt(c) * 100),
        lab = el('div', 'chgrp', 'AMOUNT ' + v + ' %'),
        r = document.createElement('input');
      r.type = 'range';
      r.min = 5;
      r.max = 100;
      r.value = v;
      r.className = 'lfoamt';
      r.setAttribute('aria-label', 'Amount');
      r.disabled = !c.on;
      r.oninput = () => {
        lab.textContent = 'AMOUNT ' + r.value + ' %';
        lfoSet(p, { depth: (r.value / 100) * LFO_MAX });
      };
      b.append(lab, r, el('p', 'chsub lfosong', 'In a song it grows by itself: small in the verse, big in the peak.'));
      const done = btn(
        'DONE',
        () => {
          closeSheet();
          drawKnobs(p);
        },
        'gold'
      );
      const mb = btn(more ? '◂ MOVES' : 'BUILD YOUR OWN ▸', () => {
        more = !more;
        draw();
      });
      b.append(row2(mb, done));
    };
    const row2 = (...x) => {
      const g = el('div', 'lfoend');
      g.append(...x);
      return g;
    };
    draw();
  });
}
