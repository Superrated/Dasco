/* ---------- v2.022 SAMPLER: ALIGN + CUES (Wim 2026-12-21: "samples not lining up right", "multiple cue points like DJ software") ----------
   ALIGN: the loop's hits are measured against the beat grid (the same onset envelope the cut fit uses), drawn on the main wave
   (gold ticks: green on the line, amber a little off, red off) and put in words ("14 ms LATE"). AUTO-ALIGN moves the cut's start
   (and bends the record tempo when the hits drift over the two bars) until the hits sit on the lines; ◂▸ NUDGE / BEAT do it by hand,
   a tap on a hit snaps it to the nearest line, and CLICK plays a click on the groove's beats so the ear can judge.
   CUES: up to eight start points (A to H) on the whole record. The three cuts the dig found are cues A to C; you add more
   (SET CUE HERE) from anywhere you have moved the cut to (tap the overview, nudge), tap a pad to jump there. Cues are kept per
   record in localStorage and come back with the stash. Flags: ALIGN_OFF hides the ALIGN tab and its overlay, CUES_OFF the CUES tab. */
let ALIGN_OFF = false,
  CUES_OFF = false;
const CUE_KEY = 'discodasco_cues',
  CUE_MAX = 8,
  CUE_NAMES = 'ABCDEFGH';
const smpAlignOk = () => !ALIGN_OFF && !!(DIG && SMP && SMP.from === 'rec');
const smpCuesOk = () => !CUES_OFF && !!(DIG && SMP && SMP.from === 'rec');

/* ---- the measure: where the loop's hits sit against its 16th grid ---- */
function alignRead() {
  if (!SMP) return null;
  if (SMP._al && SMP._al.buf === SMP.buf) return SMP._al;
  const b = SMP.buf,
    a = b.getChannelData(0),
    n = a.length,
    sr = b.sampleRate,
    hop = Math.max(1, Math.round(sr * 0.004)),
    slice = n / 32,
    env = onsetEnv(a, 0, n, hop);
  let mx = 0;
  for (const v of env) mx = Math.max(mx, v);
  const hits = [];
  if (mx > 0) {
    let last = -9;
    for (let k = 1; k < env.length - 1; k++) {
      const v = env[k];
      if (v > mx * 0.3 && v >= env[k - 1] && v > env[k + 1] && k - last >= 3) {
        const t = Math.max(0, k * hop - hop),
          pos = t / slice;
        hits.push({ t, pos, off: pos - Math.round(pos), w: v / mx });
        last = k;
      }
    }
  }
  /* the strong, near-grid hits decide (a swung or off-grid hit must not drag the loop away from its kicks) */
  const use = hits.filter(h => h.w > 0.45 && Math.abs(h.off) < 0.42);
  let med = 0,
    slope = 0;
  if (use.length) {
    const v = use.map(h => h.off).sort((x, y) => x - y);
    med = v[Math.floor(v.length / 2)];
  }
  if (use.length >= 5) {
    /* tempo drift: the hits' offset grows along the loop when the record's tempo is not the one the cut assumed */
    const mx2 = use.reduce((s, h) => s + h.pos, 0) / use.length,
      my2 = use.reduce((s, h) => s + h.off, 0) / use.length;
    let nu = 0,
      de = 0;
    for (const h of use) {
      nu += (h.pos - mx2) * (h.off - my2);
      de += (h.pos - mx2) * (h.pos - mx2);
    }
    slope = de > 0 ? nu / de : 0;
  }
  const slMs = (60 / S.bpm / 4) * 1000 * smpB();
  const R = { buf: b, hits, use, med, slope, medMs: med * slMs, driftMs: slope * 32 * slMs, slMs };
  R.strong = hits.filter(h => h.w > 0.45);
  R.on = R.strong.filter(h => Math.abs(h.off * slMs) < 12).length;
  R.none = !use.length;
  return (SMP._al = R);
}
function alignWords(R) {
  R = R || alignRead();
  if (!R || R.none) return 'No clear hits here to line up.';
  const m = Math.round(R.medMs),
    d = Math.round(R.driftMs),
    t = Math.abs(m) <= 6 ? 'ON THE GRID' : Math.abs(m) + ' ms ' + (m > 0 ? 'LATE' : 'EARLY');
  return t + ' · ' + R.on + ' of ' + R.strong.length + ' main hits on a line' + (Math.abs(d) >= 25 ? ' · tempo drifts ' + Math.abs(d) + ' ms' : '');
}
/* the overlay on the main wave while the ALIGN tab is open */
function alignOverlay(g, W, H, d) {
  if (!SMP || S.smpPage !== 'align' || !smpAlignOk()) return;
  for (let s = 0; s < 32; s += 4) {
    g.fillStyle = s % 16 === 0 ? 'rgba(233,185,73,.95)' : 'rgba(233,185,73,.5)';
    g.fillRect((s / 32) * W, 0, (s % 16 === 0 ? 2 : 1) * d, H);
  }
  const R = alignRead();
  if (!R) return;
  for (const h of R.hits) {
    const x = (h.pos / 32) * W,
      ms = Math.abs(h.off * R.slMs),
      col = ms < 10 ? '#6fcf8f' : ms < 25 ? '#e9b949' : '#e0675a';
    g.fillStyle = col;
    g.globalAlpha = 0.35 + 0.65 * Math.min(1, h.w);
    g.beginPath();
    g.moveTo(x - 4 * d, 0);
    g.lineTo(x + 4 * d, 0);
    g.lineTo(x, 8 * d);
    g.closePath();
    g.fill();
    /* the gap to its line, at the bottom */
    const xl = (Math.round(h.pos) / 32) * W;
    g.fillRect(Math.min(x, xl), H - 3 * d, Math.max(1, Math.abs(x - xl)), 3 * d);
    g.globalAlpha = 1;
  }
}
/* a click on the groove's beats (accent on the bar) so the ear can judge the loop against the grid; only while the ALIGN tab is open */
function alignClick(x) {
  if (x.s % 4) return;
  const acc = x.s % 16 === 0,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = 'square';
  o.frequency.value = acc ? 1760 : 1175;
  g.gain.setValueAtTime(0.0001, x.t);
  g.gain.linearRampToValueAtTime(acc ? 0.16 : 0.1, x.t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, x.t + 0.04);
  o.connect(g).connect(ctx.destination);
  o.start(x.t);
  o.stop(x.t + 0.06);
}
/* move the cut and rebuild the loop */
function alignMoved() {
  digCut();
  if (SMP) SMP.mangled = null;
  saveSoon();
}
function alignNudge(samples) {
  if (!DIG) return;
  DIG.st += samples;
  alignMoved();
}
function alignAuto() {
  if (!smpAlignOk()) return '';
  const R0 = alignRead();
  if (!R0 || R0.none) return 'No clear hits to line up on this cut.';
  const sr = DIG.buf.sampleRate,
    st0 = DIG.st,
    bpm0 = DIG.bpm;
  for (let pass = 0; pass < 3; pass++) {
    const R = alignRead(),
      slice = R.buf.length / 32;
    if (!R || R.none) break;
    let did = false;
    /* a drift over the loop is the tempo being a little off: bend it (never more than 3.5 %) */
    if (Math.abs(R.slope) > 0.003 && R.use.length >= 5 && pass < 2) {
      const f = clamp(1 + R.slope, 0.965, 1.035);
      DIG.bpm = clamp(DIG.bpm / f, 50, 220);
      if (DIG.cands) DIG.candsBpm = DIG.bpm;
      did = true;
    }
    if (Math.abs(R.med) > 0.005) {
      DIG.st = Math.max(0, DIG.st + R.med * slice);
      did = true;
    }
    if (!did) break;
    digCut();
    if (!SMP || SMP.from !== 'rec') break;
  }
  if (SMP) SMP.mangled = null;
  saveSoon();
  const R1 = alignRead(),
    mv = Math.round(((DIG.st - st0) / sr) * 1000),
    parts = [];
  if (mv) parts.push('moved ' + Math.abs(mv) + ' ms ' + (mv < 0 ? 'earlier' : 'later'));
  if (Math.abs(DIG.bpm - bpm0) >= 0.05) parts.push('tempo ' + bpm0.toFixed(1) + ' → ' + DIG.bpm.toFixed(1));
  const msg = (parts.length ? parts.join(', ') : 'nothing to move') + ' — now ' + alignWords(R1).split(' · ')[0].toLowerCase();
  S.alignLast = msg.charAt(0).toUpperCase() + msg.slice(1);
  return S.alignLast;
}
/* v2.024 every cut arrives aligned: right after a cut is picked the hits are measured and, when they sit more than a hair off the grid, the cut is
   moved (at most 45 ms, tempo at most 2 %: more than that is a different problem and stays yours: ◂ BEAT ▸ / HALF / DOUBLE). A cue keeps its
   aligned place. Wim: "easy to use": nobody should have to open ALIGN for a normal record. */
function alignQuiet() {
  if (ALIGN_OFF || !DIG || !SMP || SMP.from !== 'rec' || (DIG.kind || 'loop') !== 'loop') return false;
  const R = alignRead();
  if (!R || R.none) return false;
  if (Math.abs(R.medMs) < 6 && Math.abs(R.slope) < 0.003) return false;
  const sr = DIG.buf.sampleRate,
    st0 = DIG.st,
    bpm0 = DIG.bpm,
    cue = cueNow(),
    msg = alignAuto();
  if (Math.abs(DIG.st - st0) > sr * 0.045 || Math.abs(DIG.bpm / bpm0 - 1) > 0.02) {
    DIG.st = st0;
    DIG.bpm = bpm0;
    if (DIG.cands) DIG.candsBpm = bpm0;
    digCut();
    if (SMP) SMP.mangled = null;
    S.alignLast = 'This cut sits far off the grid: try ◂ BEAT ▸, or HALF / DOUBLE.';
    return false;
  }
  S.alignLast = 'Auto-aligned: ' + msg.charAt(0).toLowerCase() + msg.slice(1);
  if (cue >= 0 && DIG.cues && DIG.cues[cue]) {
    DIG.cues[cue].s = DIG.st;
    DIG.cues[cue].bpm = DIG.bpm;
    if (DIG.id && cueStore()[DIG.id]) cuesSave();
  }
  return true;
}
/* tap a hit on the wave: the nearest line takes it (the whole cut moves with it; a beat out is the ◂ BEAT ▸ buttons' job) */
function alignTap(pos) {
  const R = alignRead();
  let best = null;
  for (const h of (R && R.hits) || []) if (Math.abs(h.pos - pos) < 1.6 && (!best || h.w > best.w)) best = h;
  if (!best) {
    sgtSay('Tap on one of the little ticks at the top: a hit. It moves onto the nearest line.');
    return false;
  }
  DIG.st = Math.max(0, DIG.st + (best.pos - Math.round(best.pos)) * (R.buf.length / 32));
  alignMoved();
  S.alignLast = 'That hit now sits on its line.';
  try {
    drawKnobs('sample');
  } catch (err) {
    quiet(err);
  }
  return true;
}
document.addEventListener(
  'pointerdown',
  e => {
    const c = e.target;
    if (!c || c.id !== 'roll' || S.mode !== 'walk' || WALK[S.walk.step] !== 'sample' || !SMP) return;
    if (S.smpPage !== 'align' || !smpAlignOk()) return;
    e.stopPropagation();
    const r = c.getBoundingClientRect();
    alignTap(((e.clientX - r.left) / r.width) * 32);
  },
  true
);

/* ---- the ALIGN tab ---- */
function alignPanel(p) {
  const redo = () => drawKnobs(p),
    act = (t, f, c) => {
      const b = el('button', 'ksmp ' + (c || ''), t);
      b.addEventListener('click', f);
      return b;
    },
    row = (...xs) => {
      const r = el('div', 'srow2 playrow');
      r.append(...xs);
      return r;
    },
    sr = DIG.buf.sampleRate,
    beat = () => (60 / DIG.bpm) * sr,
    go = d => () => {
      ensureAudio();
      alignNudge(d());
      S.alignLast = '';
      redo();
    },
    box = el('div', 'alpanel');
  const R = alignRead(),
    info = el('div', 'alinfo' + (R && !R.none && Math.abs(R.medMs) <= 6 ? ' ok' : ''));
  info.append(el('b', '', alignWords(R)), el('small', '', S.alignLast || 'Tap a hit (the ticks on the wave) to snap it to its line.'));
  box.append(info);
  box.append(
    row(
      act('◂ BEAT', go(() => -beat())),
      act('◂ NUDGE', go(() => -sr * 0.005)),
      act('NUDGE ▸', go(() => sr * 0.005)),
      act('BEAT ▸', go(() => beat()))
    )
  );
  box.append(
    row(
      act('− BPM', () => {
        DIG.bpm = Math.max(50, DIG.bpm - 0.2);
        alignMoved();
        redo();
      }),
      act(DIG.bpm.toFixed(1) + (DIG.bpm > 110 ? ' ⇄ HALF' : ' ⇄ DOUBLE'), () => {
        DIG.bpm = DIG.bpm > 110 ? DIG.bpm / 2 : DIG.bpm * 2;
        alignMoved();
        redo();
      }),
      act('+ BPM', () => {
        DIG.bpm = Math.min(220, DIG.bpm + 0.2);
        alignMoved();
        redo();
      }),
      act(
        S.smpClick ? '🔔 CLICK ✓' : '🔔 CLICK',
        () => {
          ensureAudio();
          S.smpClick = !S.smpClick;
          if (S.smpClick && !S.playing) start();
          sgtSay(S.smpClick ? 'Click on the beats. The hits should sit right on it.' : 'Click off.');
          redo();
        },
        S.smpClick ? 'on' : ''
      )
    )
  );
  box.append(
    row(
      act(
        '✨ AUTO-ALIGN',
        () => {
          ensureAudio();
          const m = alignAuto();
          sgtSay(m);
          redo();
        },
        'kgo'
      ),
      act('WHOLE RECORD ▸', () => adjustSheet(redo), 'kset')
    )
  );
  return box;
}

/* ---- CUES ---- */
const cueStore = () => lsGet(CUE_KEY, {});
function cuesSave() {
  if (!DIG || !DIG.id || !DIG.cues) return;
  const all = cueStore(),
    sr = DIG.buf.sampleRate;
  all[DIG.id] = DIG.cues.map(c => (c ? { t: Math.round((c.s / sr) * 1000) / 1000, bpm: Math.round(c.bpm * 10) / 10, k: c.kind || 'loop' } : null));
  const ks = Object.keys(all);
  if (ks.length > 80) for (const k of ks.slice(0, ks.length - 80)) delete all[k];
  lsPut(CUE_KEY, all);
}
/* called when a record is put in the groove: your own cues for it, else the dig's three cuts as A to C */
function cuesInit() {
  if (!DIG) return;
  DIG.slots = null;
  S.cueBuild = false;
  const sr = DIG.buf.sampleRate,
    saved = DIG.id && cueStore()[DIG.id];
  if (saved && saved.some(Boolean)) {
    DIG.cues = saved.slice(0, CUE_MAX).map(c => (c ? { s: Math.round(c.t * sr), bpm: c.bpm, kind: c.k || 'loop' } : null));
    return;
  }
  const C = digCands();
  DIG.cues = C.slice(0, 3).map((c, i) => ({ s: c.s, bpm: c.bpm || DIG.bpm, kind: c.kind, kr: c.kr, ci: i }));
}
function cueAt(i) {
  return (DIG && DIG.cues && DIG.cues[i]) || null;
}
/* which cue is the current cut? (within a 16th of the cue's start) */
function cueNow() {
  if (!DIG || !DIG.cues) return -1;
  const tol = (60 / DIG.bpm / 4) * DIG.buf.sampleRate;
  return DIG.cues.findIndex(c => c && Math.abs(c.s - DIG.st) < tol && (c.kind || 'loop') === (DIG.kind || 'loop'));
}
function cueJump(i) {
  const c = cueAt(i);
  if (!c) return false;
  DIG.st = c.s;
  DIG.kind = c.kind || 'loop';
  if (c.bpm && DIG.kind === 'loop') {
    DIG.bpm = c.bpm;
    DIG.candsBpm = DIG.bpm;
  }
  DIG.kr = c.kr == null ? null : c.kr;
  DIG.krSt = c.kr == null ? null : c.s;
  DIG.ci = c.ci == null ? -1 : c.ci;
  alignMoved();
  /* a cue seeded from the dig's cuts is aligned the first time it is jumped to, then keeps that place */
  if (c.ci != null && !c.aligned) {
    c.aligned = true;
    if (alignQuiet()) {
      c.s = DIG.st;
      c.bpm = DIG.bpm;
    }
  }
  return true;
}
function cueSet(i) {
  if (!DIG) return false;
  DIG.cues = DIG.cues || [];
  while (DIG.cues.length < CUE_MAX) DIG.cues.push(null);
  DIG.cues[i] = { s: DIG.st, bpm: DIG.bpm, kind: DIG.kind || 'loop', kr: DIG.kr, ci: null, aligned: true }; /* your own cue keeps exactly the place you gave it */
  cuesSave();
  return true;
}
function cueClear(i) {
  if (!DIG || !DIG.cues) return;
  DIG.cues[i] = null;
  cuesSave();
}
/* v2.023 BUILD A LOOP FROM CUES: the 2-bar loop is four half bars; each slot plays the half bar from one cue (the same place inside that
   cue's own two bars, so a bar-one piece stays a bar-one piece), an empty slot plays the current cut. Pieces from cues with another tempo are
   stretched to the loop's length (the cut fit moves a cue's tempo by 3.5 % at most), and each join gets a 2 ms fade so no click. */
function cuesBuild(A, B, sr, N) {
  const sl = DIG.slots,
    half = Math.floor(N / 4),
    L = new Float32Array(N),
    R = new Float32Array(N),
    fd = Math.round(sr * 0.002);
  for (let i = 0; i < 4; i++) {
    const c = sl[i] >= 0 ? cueAt(sl[i]) : null,
      loopCue = c && (c.kind || 'loop') === 'loop',
      start = loopCue ? c.s : DIG.st,
      bpm = loopCue && c.bpm ? c.bpm : DIG.bpm,
      nat = ((2 * 60) / bpm) * sr;
    let s0 = start + i * nat;
    s0 = Math.max(0, Math.min(A.length - nat - 2, s0));
    for (let j = 0; j < half; j++) {
      const x = s0 + (j * nat) / half,
        i0 = Math.floor(x),
        f = x - i0,
        g = Math.min(1, j / fd, (half - 1 - j) / fd);
      L[i * half + j] = (A[i0] * (1 - f) + (A[i0 + 1] || 0) * f) * g;
      R[i * half + j] = (B[i0] * (1 - f) + (B[i0 + 1] || 0) * f) * g;
    }
  }
  return { L, R };
}
function cueSlotSet(slot, cue) {
  DIG.slots = DIG.slots || [-1, -1, -1, -1];
  DIG.slots[slot] = cue;
  alignMoved();
}
function cueSlotsClear() {
  DIG.slots = null;
  alignMoved();
}
function drawCueView(cv) {
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    n = DIG.buf.length,
    p = digPeaks(W);
  g.fillStyle = '#261a1f';
  g.fillRect(0, 0, W, H);
  g.fillStyle = '#bfae9a';
  for (let x = 0; x < W; x++) {
    const h = p[x] * H * 0.8;
    g.fillRect(x, H / 2 - h / 2, 1, Math.max(1, h));
  }
  const N = ((8 * 60) / DIG.bpm) * DIG.buf.sampleRate;
  g.fillStyle = 'rgba(233,185,73,.3)';
  g.fillRect((DIG.st / n) * W, 0, Math.max(3, (N / n) * W), H);
  g.font = '700 22px "Barlow Condensed",sans-serif';
  g.textBaseline = 'top';
  (DIG.cues || []).forEach((c, i) => {
    if (!c) return;
    const x = (c.s / n) * W;
    g.fillStyle = '#e9b949';
    g.fillRect(x, 0, 3, H);
    g.fillStyle = 'rgba(29,19,22,.85)';
    g.fillRect(x + 3, 0, 18, 24);
    g.fillStyle = '#f3e6d0';
    g.fillText(CUE_NAMES[i], x + 6, 1);
  });
}
function cuesPanel(p) {
  const redo = () => drawKnobs(p),
    box = el('div', 'alpanel cuepanel'),
    cv = el('canvas', 'dview cueview');
  cv.width = 600;
  cv.height = 64;
  /* UI audit Phase 7 (§35): two waveforms live on this screen — the record here, the loop on the wave
     above (which drawSample now labels YOUR LOOP on this page) */
  box.append(el('small', 'alab', 'THE WHOLE RECORD — TAP TO MOVE THE CUT'), cv);
  drawCueView(cv);
  cv.addEventListener('click', e => {
    const r = cv.getBoundingClientRect(),
      beat = Math.round((60 / DIG.bpm) * DIG.buf.sampleRate);
    ensureAudio();
    DIG.kind = DIG.kind === 'loop' || !DIG.kind ? 'loop' : DIG.kind;
    DIG.st = onsetSnap(DIG.buf, Math.floor(((e.clientX - r.left) / r.width) * DIG.buf.length), beat);
    DIG.ci = -1;
    alignMoved();
    redo();
  });
  const now = cueNow(),
    pads = el('div', 'cuepads');
  for (let i = 0; i < CUE_MAX; i++) {
    const c = cueAt(i),
      b = el('button', 'ksmp cuepad' + (c ? ' set' : '') + (i === now ? ' on' : ''));
    b.append(el('b', '', CUE_NAMES[i]), el('small', '', c ? Math.floor(c.s / DIG.buf.sampleRate / 60) + ':' + String(Math.floor((c.s / DIG.buf.sampleRate) % 60)).padStart(2, '0') : '+'));
    b.setAttribute('aria-label', c ? 'Cue ' + CUE_NAMES[i] + ', jump to it' : 'Empty cue ' + CUE_NAMES[i] + ', set it here');
    b.addEventListener('click', () => {
      ensureAudio();
      if (S.cueBuild && c) {
        /* BUILD: the pad fills the chosen slot, then the next slot is ready */
        const sl = S.cueSlot || 0;
        cueSlotSet(sl, i);
        S.cueSlot = (sl + 1) % 4;
        sgtSay('Half bar ' + (sl + 1) + ' now plays from cue ' + CUE_NAMES[i] + '.');
      } else if (c) cueJump(i);
      else {
        cueSet(i);
        sgtSay('Cue ' + CUE_NAMES[i] + ' set here.');
      }
      redo();
    });
    pads.append(b);
  }
  box.append(pads);
  const act = (t, f, cl) => {
      const b = el('button', 'ksmp ' + (cl || ''), t);
      b.addEventListener('click', f);
      return b;
    },
    r2 = el('div', 'srow2 playrow'),
    free = DIG.cues ? [...Array(CUE_MAX).keys()].find(i => !DIG.cues[i]) : 0;
  r2.append(
    act(
      now >= 0 ? '↻ CUE HERE' : '＋ CUE HERE',
      () => {
        const i = now >= 0 ? now : free == null ? CUE_MAX - 1 : free;
        cueSet(i);
        sgtSay('Cue ' + CUE_NAMES[i] + (now >= 0 ? ' moved to this cut.' : ' set here.'));
        redo();
      },
      'kgo'
    ),
    act(
      '✕ CLEAR',
      () => {
        if (now < 0) {
          sgtSay('Jump to a cue first, then clear it.');
          return;
        }
        cueClear(now);
        sgtSay('Cue ' + CUE_NAMES[now] + ' cleared.');
        redo();
      },
      'kset'
    ),
    act(
      S.cueBuild ? '🧱 BUILD ✓' : '🧱 BUILD',
      () => {
        if (DIG.kind && DIG.kind !== 'loop') {
          sgtSay('Building needs a record with a steady beat.');
          return;
        }
        S.cueBuild = !S.cueBuild;
        S.cueSlot = 0;
        sgtSay(
          S.cueBuild
            ? 'Build a loop: pick a half bar, tap a cue, and it plays from there.'
            : 'Build closed. The loop you made keeps playing.'
        );
        redo();
      },
      S.cueBuild ? 'on' : 'kset'
    )
  );
  box.append(r2);
  if (S.cueBuild) {
    const sl = DIG.slots || [-1, -1, -1, -1],
      sr2 = el('div', 'srow2 playrow cueslots');
    for (let k = 0; k < 4; k++) {
      const b = el('button', 'ksmp cueslot' + ((S.cueSlot || 0) === k ? ' on' : ''));
      b.append(el('small', '', 'HALF BAR ' + (k + 1)), el('b', '', sl[k] >= 0 ? CUE_NAMES[sl[k]] : '·'));
      b.addEventListener('click', () => {
        S.cueSlot = k;
        redo();
      });
      sr2.append(b);
    }
    box.append(sr2);
    box.append(
      act(
        '✕ BACK TO ONE CUT',
        () => {
          cueSlotsClear();
          S.cueSlot = 0;
          sgtSay('Back to one cut.');
          redo();
        },
        'kset'
      )
    );
  } else box.append(el('small', 'alhint', 'Tap the record to move the cut, ＋ CUE HERE to keep a spot, a pad to jump. 🧱 BUILD makes a loop from several cues.'));
  return box;
}
