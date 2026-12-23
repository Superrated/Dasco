/* ---------- v2.105 MOVE: scroll through the recording and put the ONE on the one ----------
   Wim: "I do miss the nudge and beat nudge feature. For when the one doesnt land on the one. And to scroll in the recording". It existed in three places
   (FIX TIMING before KEEP, ✂ ALIGN behind ⋯ after it, ADJUST behind that); this is the one page for it, on the pick page and on a kept loop.
   Big wave: the recording slides under the loop window. Drag = whole beats, so what was in time stays in time; tap a hit = that hit is the ONE.
   Small wave: the whole recording, tap or slide to jump. Under them ◂ BEAT ◂ NUDGE NUDGE ▸ BEAT ▸, the tempo, CLICK, AUTO and back to how it was found. */
const mvBeat = () => (60 / ((DIG.kind || 'loop') === 'loop' ? DIG.bpm : S.bpm)) * DIG.buf.sampleRate,
  mvMax = () => Math.max(0, DIG.buf.length - 8 * mvBeat()),
  mvOpen = () => S.mode === 'walk' && WALK[S.walk.step] === 'sample' && (S.smpPicking ? !!S.smpFix : S.smpPage === 'align');
/* put the loop somewhere else; the place stays with this cut when you tap another one and come back */
function mvTo(st, bpm) {
  if (!DIG) return;
  ensureAudio();
  if (bpm) DIG.bpm = clamp(bpm, 50, 220);
  DIG.st = Math.round(clamp(st, 0, mvMax()));
  DIG.candsBpm = DIG.bpm;
  const c = DIG.cands && DIG.cands[DIG.ci];
  digCut();
  if (SMP) SMP.mangled = null;
  if (c) Object.assign(c, { s: DIG.st, bpm: DIG.bpm, svg: null, moved: true });
  S.alignLast = '';
  saveSoon();
}
/* whole beats from where it is now; at the edge of the recording it stops on the last beat that fits */
function mvBeats(n) {
  const b = mvBeat();
  while (n < 0 && DIG.st + n * b < 0) n++;
  while (n > 0 && DIG.st + n * b > mvMax()) n--;
  if (n) mvTo(DIG.st + n * b);
  return n;
}
/* the hit nearest to a place on the recording becomes the ONE */
function mvOne(at) {
  const b = mvBeat();
  mvTo(onsetSnap(DIG.buf, Math.max(0, Math.floor(at - b / 4)), Math.round(b / 2)));
  /* the last hair (up to 15 ms) goes to where all the hits together sit on the lines */
  const R = (DIG.kind || 'loop') === 'loop' && alignRead();
  if (R && !R.none && Math.abs(R.medMs) > 2 && Math.abs(R.medMs) <= 15) mvTo(DIG.st + (R.med / 32) * 8 * mvBeat());
}
/* loudest value per pixel column, from sample s0 over len samples */
function mvPeaks(s0, len, W) {
  const a = DIG.buf.getChannelData(0),
    v = new Float32Array(W),
    st = Math.max(1, Math.floor(len / W / 60));
  for (let x = 0; x < W; x++) {
    let m = 0;
    for (let i = Math.max(0, Math.floor(s0 + (x / W) * len)), e = Math.min(a.length, Math.floor(s0 + ((x + 1) / W) * len)); i < e; i += st) m = Math.max(m, Math.abs(a[i]));
    v[x] = m;
  }
  return v;
}
function mvDraw(cv, st, all) {
  const d = Math.min(2, window.devicePixelRatio || 1),
    W = (cv.width = Math.max(10, Math.round(cv.clientWidth * d))),
    H = (cv.height = Math.max(10, Math.round(cv.clientHeight * d))),
    g = cv.getContext('2d'),
    b = mvBeat(),
    N = 8 * b,
    s0 = all ? 0 : st - N / 2,
    len = all ? DIG.buf.length : 2 * N,
    X = s => ((s - s0) / len) * W;
  let top = DIG.mvTop;
  if (!top) {
    top = 1e-4;
    for (const x of mvPeaks(0, DIG.buf.length, 300)) top = Math.max(top, x);
    DIG.mvTop = top;
  }
  const v = all ? (DIG.mvAll && DIG.mvAll.length === W ? DIG.mvAll : (DIG.mvAll = mvPeaks(0, len, W))) : mvPeaks(s0, len, W),
    x0 = X(st),
    x1 = X(st + N);
  g.fillStyle = 'rgba(233,185,73,.16)';
  g.fillRect(x0, 0, x1 - x0, H);
  for (let x = 0; x < W; x++) {
    const h = Math.max(d, (v[x] / top) * H * (all ? 0.86 : 0.7));
    g.fillStyle = x >= x0 && x < x1 ? '#f3e6d0' : 'rgba(191,174,154,.45)';
    g.fillRect(x, H * (all ? 0.5 : 0.56) - h / 2, 1, h);
  }
  if (all) {
    g.strokeStyle = '#e9b949';
    g.lineWidth = 2 * d;
    g.strokeRect(x0 + d, d, Math.max(4 * d, x1 - x0 - 2 * d), H - 2 * d);
    return;
  }
  g.font = '700 ' + 13 * d + 'px ' + getComputedStyle(cv).fontFamily;
  g.textBaseline = 'top';
  for (let k = -4; k <= 12; k++) {
    const x = X(st + k * b),
      one = k === 0,
      bar = k % 4 === 0;
    if (st + k * b < 0 || st + k * b > DIG.buf.length) continue;
    g.fillStyle = one ? '#e9b949' : bar ? 'rgba(233,185,73,.75)' : 'rgba(233,185,73,.3)';
    g.fillRect(x - (one ? d : 0), bar ? 0 : 20 * d, one ? 3 * d : d, H);
    if (k >= 0 && k < 8 && k !== 1) {
      g.fillStyle = one ? '#e9b949' : 'rgba(243,230,208,.7)';
      g.fillText(one ? 'ONE' : String((k % 4) + 1), x + 5 * d, 4 * d);
    }
  }
}
function movePage(redo) {
  const sr = DIG.buf.sampleRate,
    loop = (DIG.kind || 'loop') === 'loop',
    act = smpBtn,
    go = f => () => {
      f();
      redo();
    },
    box = el('div', 'mvpage'),
    big = el('canvas', 'mvbig'),
    all = el('canvas', 'mvall'),
    draw = st => {
      if (!big.isConnected) return;
      mvDraw(big, st, false);
      mvDraw(all, st, true);
    };
  big.setAttribute('aria-label', 'The recording around your loop: drag to move, tap a hit to make it the one');
  all.setAttribute('aria-label', 'The whole recording: tap to jump');
  /* drag the recording under the window: whole beats, with a tap for the ONE */
  let from = null;
  big.addEventListener('pointerdown', e => {
    from = { x: e.clientX, st: DIG.st, n: 0, far: false };
    try {
      big.setPointerCapture(e.pointerId);
    } catch (x) {
      quiet(x);
    }
  });
  big.addEventListener('pointermove', e => {
    if (!from) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 7) from.far = true;
    if (!from.far) return;
    const to = clamp(from.st - (dx / big.clientWidth) * 16 * mvBeat(), 0, mvMax());
    from.n = Math.round((to - from.st) / mvBeat());
    draw(to);
  });
  big.addEventListener('pointerup', e => {
    if (!from) return;
    const f = from,
      r = big.getBoundingClientRect();
    from = null;
    if (f.far) mvBeats(f.n);
    else mvOne(f.st - 4 * mvBeat() + ((e.clientX - r.left) / r.width) * 16 * mvBeat());
    redo();
  });
  big.addEventListener('pointercancel', () => {
    from = null;
    draw(DIG.st);
  });
  /* the whole recording: the window follows the finger, on whole beats from where it was */
  let slide = null;
  const at = e => {
    const r = all.getBoundingClientRect(),
      b = mvBeat();
    return Math.round((clamp(((e.clientX - r.left) / r.width) * DIG.buf.length - 4 * b, 0, mvMax()) - DIG.st) / b);
  };
  all.addEventListener('pointerdown', e => {
    slide = at(e);
    try {
      all.setPointerCapture(e.pointerId);
    } catch (x) {
      quiet(x);
    }
    draw(clamp(DIG.st + slide * mvBeat(), 0, mvMax()));
  });
  all.addEventListener('pointermove', e => {
    if (slide == null) return;
    slide = at(e);
    draw(clamp(DIG.st + slide * mvBeat(), 0, mvMax()));
  });
  all.addEventListener('pointerup', () => {
    if (slide == null) return;
    const n = slide;
    slide = null;
    mvBeats(n);
    redo();
  });
  all.addEventListener('pointercancel', () => {
    slide = null;
    draw(DIG.st);
  });
  const base = DIG.st0 != null ? DIG.st0 : DIG.st,
    n = Math.round((DIG.st - base) / mvBeat()),
    ms = Math.round(((DIG.st - base - n * mvBeat()) / sr) * 1000),
    sg = x => (x > 0 ? '+' : '−') + Math.abs(x),
    moved = !!(n || ms) || Math.abs(DIG.bpm - (DIG.bpm0 || DIG.bpm)) > 0.05,
    /* how far it moved; a tap takes it back to where it was found */
    val = act('', go(() => mvTo(base, DIG.bpm0 || DIG.bpm)), 'mvval' + (moved ? ' on' : ''));
  val.append(
    el('b', '', n ? sg(n) + (Math.abs(n) === 1 ? ' BEAT' : ' BEATS') : ms ? sg(ms) + ' MS' : moved ? 'TEMPO' : (DIG.st / sr).toFixed(1) + ' S'),
    el('small', '', moved ? '↺ back' : 'as found')
  );
  box.append(
    el('small', 'mvsay', 'Drag to scroll. Tap a hit: that is the ONE.'),
    big,
    all,
    smpRow(
      'mvrow',
      act('◂ BEAT', go(() => mvBeats(-1))),
      act('◂ NUDGE', go(() => mvTo(DIG.st - sr * 0.01))),
      val,
      act('NUDGE ▸', go(() => mvTo(DIG.st + sr * 0.01))),
      act('BEAT ▸', go(() => mvBeats(1)))
    ),
    smpRow(
      'mvrow',
      ...(loop
        ? [
            act('− BPM', go(() => mvTo(DIG.st, DIG.bpm - 0.5))),
            act(DIG.bpm.toFixed(1) + (DIG.bpm > 110 ? ' ÷ 2' : ' × 2'), go(() => mvTo(DIG.st, DIG.bpm > 110 ? DIG.bpm / 2 : DIG.bpm * 2))),
            act('+ BPM', go(() => mvTo(DIG.st, DIG.bpm + 0.5))),
            act('AUTO', () => {
              ensureAudio();
              const m = alignAuto();
              mvTo(DIG.st);
              sgtSay(m);
              redo();
            })
          ]
        : []),
      act(
        'CLICK' + (S.smpClick ? ' ✓' : ''),
        () => {
          ensureAudio();
          S.smpClick = !S.smpClick;
          if (S.smpClick && !S.playing) start();
          sgtSay(S.smpClick ? 'A click on your beats, high on the ONE. The hits should sit right on it.' : 'Click off.');
          redo();
        },
        'kset' + (S.smpClick ? ' on' : '')
      )
    )
  );
  requestAnimationFrame(() => draw(DIG.st));
  return box;
}
