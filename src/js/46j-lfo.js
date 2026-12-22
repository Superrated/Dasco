/* ---------- v1.972 FILTER LFO (Wim, 2026-12-19: "add 1 automation lfo like lane with a visualisation on top of the midi
   roll. Filter freq lfo would be good") ----------
   One LFO per melodic part, on that part's own filter (M.lpf[p], the one the FILTER knob sets). It swings the cutoff
   around the knob's setting, in time with the groove: the phase comes from the step in the 4-bar loop, so the curve
   drawn over the roll is exactly what you hear. Off by default: a dealt groove sounds as before until you switch it on.
   The sequencer moves the cutoff once a 16th with a linear ramp to the next value (lfoStep, called from schedStep),
   so a part with its LFO off costs nothing. In SONG mode a bar where the pack rides that filter (handBar) wins. */
const LFO_PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr'];
const LFO_SHAPES = [
  ['sine', 'SINE'],
  ['tri', 'TRIANGLE'],
  ['up', 'RAMP UP'],
  ['down', 'RAMP DOWN'],
  ['sq', 'SQUARE'],
  ['rnd', 'WANDER'] /* v1.979 (Wim: DRIFT folded into the LFO): a new random height every cycle, sliding between them */
];
/* the cycle in 16ths: a quarter bar to four bars (the whole roll) */
const LFO_RATES = [
  [4, '1/4 BAR'],
  [8, '1/2 BAR'],
  [16, '1 BAR'],
  [32, '2 BARS'],
  [64, '4 BARS'],
  ['ch', 'PER CHORD'] /* v1.974 (Wim): restarts on every chord change, like a filter envelope */
];
/* how far it swings, in octaves either side of the knob */
const LFO_DEPTHS = [
  [0.4, 'SUBTLE'],
  [0.9, 'MEDIUM'],
  [1.5, 'DEEP'],
  [2.2, 'WILD']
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
  return Math.max(40, Math.min(19000, lpfChan(p) * Math.pow(2, (L.depth || 0.9) * lfoVal(L, step))));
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
    const L = lfoOf(p),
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
      f.setValueAtTime(lfoHz(p, L, s), t);
      f.linearRampToValueAtTime(lfoHz(p, L, s + LFO_END), t + x.d);
      const q = (LFO_Q[p] = (LFO_Q[p] || []).filter(e => e.t + e.d > ctx.currentTime));
      q.push({ t, s, d: x.d });
    } catch (e) {
      quiet(e);
    }
  }
}
/* v1.973 (Wim: "the lfo should center around the frequency set by the knob"): the swing is always around the knob's
   cutoff; a knob move re-plans the steps already scheduled, so the centre moves NOW, not after the lookahead */
function lfoKnob(p) {
  const L = lfoOf(p),
    f = M.lpf && M.lpf[p] && M.lpf[p].frequency;
  if (!L || !f || !LFO_LIVE[p]) return false;
  const now = ctx.currentTime,
    q = (LFO_Q[p] || []).filter(e => e.t + e.d > now);
  try {
    f.cancelScheduledValues(now);
    const e0 = q[0];
    f.setValueAtTime(e0 ? lfoHz(p, L, e0.s + Math.max(0, Math.min(1, (now - e0.t) / e0.d))) : lpfChan(p), now);
    for (const e of q) {
      if (e.t > now) f.setValueAtTime(lfoHz(p, L, e.s), e.t);
      f.linearRampToValueAtTime(lfoHz(p, L, e.s + LFO_END), e.t + e.d);
    }
  } catch (x) {
    quiet(x);
  }
  return true;
}
/* stop / switch: every LFO'd filter back to its knob */
function lfoReset() {
  if (!ctx || !M.lpf) return;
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
function lfoSet(p, patch) {
  S.lfo = S.lfo || {};
  S.lfo[p] = { on: 0, shape: 'sine', rate: 16, depth: 0.9, ...(S.lfo[p] || {}), ...patch };
  if (!S.lfo[p].on && ctx && M.lpf && M.lpf[p] && LFO_LIVE[p]) {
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
  if (lb) {
    lb.textContent = S.lfo[p].on ? '〜 LFO ON' : '〜 LFO';
    lb.classList.toggle('on', !!S.lfo[p].on);
  }
  if (typeof drawRoll === 'function') drawRoll();
}
/* the curve over the roll: a gold line where the cutoff is, a soft fill under it, and the lane's name in the corner */
function lfoDrawOver(g, W, H, L0, X, d, p) {
  const L = lfoOf(p);
  if (!L) return;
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
  g.lineWidth = 2 * d;
  g.strokeStyle = 'rgba(233,185,73,.95)';
  g.stroke();
  g.lineTo(X(64), H);
  g.lineTo(X(0), H);
  g.closePath();
  g.fillStyle = 'rgba(233,185,73,.10)';
  g.fill();
  g.restore();
}
/* the lane's button: sits on the roll's bottom-right corner, clear of the chord names (placed by lfoPlace after the screen is drawn) */
function lfoButton(p, rc, box) {
  if (!lfoOk(p)) return;
  const on = !!lfoOf(p),
    b = btn(on ? '〜 LFO ON' : '〜 LFO', () => lfoSheet(p));
  b.id = 'lfobtn';
  b.classList.toggle('on', on);
  /* 2026-12-22 (Wim: the notes were hard to see): with a free seat in the chip rows it sits there, off the picture */
  const row = box.querySelector('.ktools:not(.kpgrow)');
  if (row && row.children.length % 3) {
    b.classList.add('kevery', 'inrow');
    row.append(b);
    return;
  }
  box.append(b);
  requestAnimationFrame(() => lfoPlace(rc, b));
}
function lfoPlace(rc, b) {
  if (!rc.isConnected || !b.isConnected) return;
  b.style.top = rc.offsetTop + rc.offsetHeight - b.offsetHeight + 'px';
  b.style.right = (rc.offsetParent ? rc.offsetParent.clientWidth - rc.offsetLeft - rc.offsetWidth : 0) + 'px';
}
function lfoSheet(p) {
  ensureAudio();
  const cur = () => ({ on: 0, shape: 'sine', rate: 16, depth: 0.9, ...((S.lfo || {})[p] || {}) });
  sheet(b => {
    b.classList.add('lfosheet');
    b.append(
      el('h2', '', 'FILTER LFO'),
      el(
        'p',
        'chsub',
        'Moves the ' +
          ({ bass: 'bass', keys: 'chords', chank: 'guitar', lead: 'hook', hstr: 'answer' }[p] || p) +
          ' filter up and down in time. The gold line on the roll is the filter.'
      )
    );
    const rows = [],
      dimEls = [];
    const row = (label, items, key) => {
      const lab = el('div', 'chgrp', label);
      b.append(lab);
      const g = el('div', 'lforow');
      items.forEach(([v, l]) => {
        const x = btn(l, () => {
          lfoSet(p, key === 'on' ? { on: v } : { [key]: v, on: 1 });
          paint();
        });
        x.dataset.k = key;
        x.dataset.v = String(v);
        g.append(x);
        rows.push(x);
      });
      b.append(g);
      /* UI audit Phase 7 (§19): SHAPE / SPEED / DEPTH dim while the LFO is OFF — they still
         work (a tap switches the LFO on, as the audit allows), they just stop shouting */
      if (key !== 'on') dimEls.push(lab, g);
    };
    row(
      'LFO',
      [
        [0, 'OFF'],
        [1, 'ON']
      ],
      'on'
    );
    row('SHAPE', LFO_SHAPES, 'shape');
    row('SPEED', LFO_RATES, 'rate');
    row('DEPTH', LFO_DEPTHS, 'depth');
    const paint = () => {
      const c = cur();
      rows.forEach(x =>
        x.classList.toggle('on', String(c[x.dataset.k] ?? (x.dataset.k === 'on' ? 0 : '')) === x.dataset.v)
      );
      dimEls.forEach(x => x.classList.toggle('lfodim', !c.on));
    };
    const done = btn('DONE', () => {
      closeSheet();
      drawKnobs(p);
    });
    done.className = 'gold lfodone';
    b.append(done);
    paint();
  });
}
