/* THE WRITERS: the note keypad for bass, chords, guitar, hook and strings, and the tap grid for drums and
   percussion. */
/* suggestion 5 (Wim, 2026-12-14): the finished pattern names itself
   from what it does — register, movement, density — and the name sheet
   opens with that name filled in, ready to accept or change */
/* v1.827 the overview picture gives way on short phones (360x640, 375x667): every pixel the
   screen is shorter than 800 comes off it, down to 56px, so the keypad never scrolls */
/* v1.833 HOOK KEYS LIKE THE BASS: the hook keypad is one ladder, the bass's own
   R 2 3 4 5 6 7 counted from the chord, then R↑ 2↑ 3↑ 4↑ 5↑. A key k writes the old
   chord-tone index (e[1]) and scale step (e[4]) beside its name (e[6] = bt, see
   hookBtPitch), so every older reader of hook notes still hears the right note.
   2 4 6 are the COLOUR notes (not in the chord): violet on the keys and in the picture,
   on the bass keypad too. */
const HK_DEG = ['R', '2', '3', '4', '5', '6', '7'],
  HK_MAX = 11;
const hkBt = k => HK_DEG[k % 7] + '+'.repeat(Math.floor(k / 7));
function kpHkSet(e, k) {
  const d = k % 7,
    oc = Math.floor(k / 7);
  e[1] = [0, 0, 1, 1, 2, 2, 3][d] + 4 * oc;
  e[4] = [0, 1, 0, 1, 0, 1, 0][d];
  e[6] = hkBt(k);
  return e;
}
function hkOf(e) {
  if (e[6] && hookBtG(e[6]) === e[1]) {
    const d = e[6].replace(/\+/g, '');
    return HK_DEG.indexOf(d) + 7 * (e[6].length - d.length);
  }
  const g = Math.max(0, e[1] || 0);
  return Math.min(HK_MAX, [0, 2, 4, 6][g % 4] + 7 * Math.floor(g / 4) + (e[4] > 0 ? 1 : 0));
}
/* v1.843 STRINGS ON THE SAME LADDER: the string keypad types R 2 3 4 5 6 7 from the chord like the bass and the hook.
   A key k stores its name in e[7] (bt, read by hsPitchRaw at the strings' register) and the nearest old scale step in
   e[1], so older readers of string notes (the roll, the old grid, LOOP 8) stay close; ⚓ is e[8]. */
const kpStrM = i => pcNear(S.key, 64) + SCALE[(2 + i) % 7] + 12 * Math.floor((2 + i) / 7);
function kpStrSet(e, k, ci) {
  const m = hookBtPitch(hkBt(k), ci, 76);
  let best = 9,
    bd = 99;
  for (let i = 0; i <= 14; i++)
    if (Math.abs(kpStrM(i) - m) < bd) {
      bd = Math.abs(kpStrM(i) - m);
      best = i;
    }
  e[1] = best;
  e[7] = hkBt(k);
  return e;
}
function kpStrOf(e, ci) {
  if (e[7]) {
    const d = e[7].replace(/\+/g, '');
    return HK_DEG.indexOf(d) + 7 * (e[7].length - d.length);
  }
  /* an older note (no key name): the ladder key nearest to where it plays */
  const m = kpStrM(e[1] || 0);
  let best = 0,
    bd = 99;
  for (let k = 0; k <= HK_MAX; k++) {
    const d = Math.abs(hookBtPitch(hkBt(k), ci, 76) - m);
    if (d < bd) {
      bd = d;
      best = k;
    }
  }
  return best;
}
/* a colour note: a 2, 4 or 6 that is not one of the sounding chord's own notes (over a sus4 chord the 4 IS the
   chord's note) — on the bass (BLAD letters) and on the hook (ladder) */
function kpColour(p, e) {
  const ci0 = mineCi(p, Math.floor(e[0] / 16), e[0] % 16),
    deg =
      p === 'bass'
        ? ['2', '4', '6'].includes(BLAD[e[1]])
        : p === 'lead'
          ? [1, 3, 5].includes(hkOf(e) % 7)
          : p === 'hstr'
            ? !!e[7] && [1, 3, 5].includes(kpStrOf(e, ci0) % 7)
            : false;
  if (!deg) return false;
  try {
    const ci = e[8] && p === 'hstr' ? wcOf({ wc: e[9] }) : ci0,
      rp = (S.key + CH[ci].off) % 12,
      pc =
        p === 'bass'
          ? mineBassPc(e[1], ci)
          : p === 'hstr'
            ? ((hookBtPitch(e[7], ci, 76) % 12) + 12) % 12
            : ((hookCPitch({ c: e[1], sd: e[4], bt: e[6] }, ci) % 12) + 12) % 12;
    return !CH[ci].t.some(t => (rp + t) % 12 === pc);
  } catch (x) {
    return true;
  }
}
/* v1.851 THREE COLOURS (borrowed from Captain Melody's tension colours, Wim 2026-12-15). A note is
   0 a chord note (solid), 1 a soft colour note — a 2, 4 or 6 that sits fine over the chord (open), or
   2 a RUB — a colour note a half step above a chord note (dashed): the notes AUTO ⚓ resolves on a beat.
   Captain Melody splits by key degree (2/7 vs 4/6); splitting by the rub says what the ear hears over THIS chord. */
function kpTen(p, e) {
  if (!kpColour(p, e)) return 0;
  try {
    const ci0 = mineCi(p, Math.floor(e[0] / 16), e[0] % 16),
      ci = e[8] && p === 'hstr' ? wcOf({ wc: e[9] }) : ci0,
      rp = (S.key + CH[ci].off) % 12,
      ct = CH[ci].t.map(t => (rp + t) % 12),
      pc =
        p === 'bass'
          ? mineBassPc(e[1], ci)
          : p === 'hstr'
            ? ((hookBtPitch(e[7], ci, 76) % 12) + 12) % 12
            : ((hookCPitch({ c: e[1], sd: e[4], bt: e[6] }, ci) % 12) + 12) % 12;
    return ct.includes((pc + 11) % 12) ? 2 : 1;
  } catch (x) {
    return 1;
  }
}
/* v1.835 PICTURE PASS (Wim: "the graphics need updating"): one look for every keypad picture.
   A grid you can count — faint 16ths, clearer beats, strong bar lines — the step you type on lit as a gold
   column, and on the lane pictures (drums, perc, guitar) each lane its own colour with a short name in a
   left gutter, every hit a cell: an accent full and bright, a plain hit smaller, so the beat reads even on a
   short phone where the picture is only 56px tall. */
const KP_LANE_COL = ['#e4572e', '#f3a712', '#e9b949', '#2fa89a', '#a7c957', '#a297e0', '#e889a8'],
  KP_GX = 38; /* the lane pictures' left gutter: full lane names since 2026-12-20 (were two-letter tags in 22px) */
const KP_TAG = {
  KICK: 'KK',
  SNARE: 'SN',
  CLAP: 'CL',
  HAT: 'HH',
  OPEN: 'OH',
  RIM: 'RM',
  HIGH: 'HI',
  LOW: 'LO',
  SHAKER: 'SH',
  BELL: 'BL',
  TAMB: 'TB',
  MUTE: 'MU',
  SCRATCH: 'SC',
  POP: 'PO',
  HALF: 'HF',
  RING: 'RG'
};
/* the grid and the cursor column: x0..x1 is the drawn width, top..bot the height */
function kpGrid(g, x0, x1, top, bot, cur) {
  const X = s => x0 + (s / 64) * (x1 - x0),
    cw = (x1 - x0) / 64;
  if (cur >= 0) {
    g.fillStyle = 'rgba(233,185,73,.16)';
    g.fillRect(X(cur), top, cw, bot - top);
  }
  for (let s = 0; s <= 64; s++) {
    const bar = s % 16 === 0,
      beat = s % 4 === 0;
    if (!bar && !beat && cw < 5) continue;
    g.strokeStyle = bar ? 'rgba(243,230,208,.30)' : beat ? 'rgba(243,230,208,.13)' : 'rgba(243,230,208,.05)';
    g.lineWidth = bar ? 1.4 : 1;
    g.beginPath();
    g.moveTo(X(s) + 0.5, top);
    g.lineTo(X(s) + 0.5, bot);
    g.stroke();
  }
}
/* the lane picture body: bands, names, hits as cells (v: 2 = accent, 1 = plain, below 1 = ghost outline) */
function kpLanes(g, w, h, top, names, hits) {
  const n = names.length,
    rh = (h - top - 4) / n,
    X = s => KP_GX + (s / 64) * (w - KP_GX),
    cw = (w - KP_GX) / 64;
  names.forEach((nm, li) => {
    const y = top + li * rh;
    if (li % 2) {
      g.fillStyle = 'rgba(243,230,208,.035)';
      g.fillRect(KP_GX, y, w - KP_GX, rh);
    }
    g.fillStyle = KP_LANE_COL[li % KP_LANE_COL.length];
    g.globalAlpha = 0.9;
    if (rh >= 10) {
      /* 2026-12-20 (Wim: the tweak roll and the editor did not look alike): the full lane name, as on the tweak roll,
         condensed to fit the gutter; the two-letter tag only where the full name cannot fit */
      g.font = "600 " + Math.min(11, rh - 2) + "px 'Barlow Condensed',sans-serif";
      g.textBaseline = 'middle';
      const full = String(nm);
      g.fillText(g.measureText(full).width <= KP_GX - 3 ? full : KP_TAG[nm] || full.slice(0, 2), 2, y + rh / 2);
    } else {
      /* a short phone: no room for names, the lane's colour swatch says which lane it is */
      g.beginPath();
      g.roundRect(4, y + 1, KP_GX - 10, Math.max(2, rh - 2), 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  g.textBaseline = 'alphabetic';
  hits.forEach(([s, li, v, knob]) => {
    const y = top + li * rh,
      col = KP_LANE_COL[li % KP_LANE_COL.length],
      full = v >= 2,
      ghost = v < 1,
      hh = Math.max(2, rh * (full ? 0.82 : 0.58)),
      ww = Math.max(2, cw - 1);
    g.fillStyle = col;
    g.strokeStyle = col;
    g.globalAlpha = full ? 1 : ghost ? 0.7 : 0.62;
    g.beginPath();
    g.roundRect(X(s) + 0.5, y + (rh - hh) / 2, ww, hh, Math.min(3, ww / 2));
    if (knob) {
      /* a hit a knob adds while playing (GHOSTS, OPEN HATS, FILLS): faint and dashed, the same mark as on the tweak roll;
         not written, not tappable (2026-12-20) */
      g.globalAlpha = 0.5;
      g.setLineDash([2, 2]);
      g.lineWidth = 1;
      g.stroke();
      g.setLineDash([]);
    } else if (ghost) {
      g.lineWidth = 1;
      g.stroke();
    } else g.fill();
  });
  g.globalAlpha = 1;
}
let KP_REDO = { o: null, st: [] }; /* v1.866 (elevation): the drum writer's redo stack, twin of MINE_UNDO, keyed to the same card */
/* 2026-12-20 SECOND PASS: lane mutes in the drum / perc writer — a listening aid, never written into the pattern and
   cleared when the writer closes (kpDone, closeSheet, leaving the write tab). PLAY.drums / PLAY.perc read it. */
const LANE_MUTE = { drums: new Set(), perc: new Set() };
const laneMuteClear = () => {
  LANE_MUTE.drums.clear();
  LANE_MUTE.perc.clear();
};
let KP_COPYBAR = null; /* the copied bar: { p, bar } (bar: a note list, or per drum {lane: [[stepInBar, level, 1], ...]}) */
/* v1.845 SHORT PATTERNS WRITTEN OUT (Wim: "that needs addressing first"): a 1-, 2- or 3-bar pattern (O.bars) repeats
   when it plays, but the keypads drew and typed only the bars it really holds — bars 3 and 4 sat empty in the picture
   and a note typed there was dropped by the loop. Every keypad now opens such a pattern written out over all four
   bars: the same notes in the same places, so it sounds the same, and every bar shows and can be typed. */
/* PATTERN LENGTH ON THE KEYPADS (2026-12-23, Wim: "an easy way to switch pattern length between 1 2 and 4 bars"): O.rep = 1 or 2
   says the first bar(s) are the pattern; the notes stay written out over four bars, so playback, saving and export know nothing
   new. kpTile copies the first bars over the rest after every edit; the cursor stays inside them. KP_FULL keeps the bars a
   shorter length hides, so going back to 4 brings them back (for as long as the app is open). */
let KP_FULL = null,
  KP_GRIDREP = null;
const kpLen = O => (O.rep || 4) * 16;
function kpTile(O) {
  if (!O || !O.rep) return;
  const L = kpLen(O),
    tile = a => {
      const own = (a || []).filter(e => e[0] < L),
        out = own.slice(); /* the first bars keep their own notes: the writer holds on to them */
      for (let k = L; k < 64; k += L)
        own.forEach(e => {
          const c = e.slice();
          c[0] += k;
          out.push(c);
        });
      return out;
    };
  if (O.ev) O.ev = tile(O.ev);
  if (O.rows) Object.keys(O.rows).forEach(k => (O.rows[k] = tile(O.rows[k])));
}
/* UNDO COVERS THE LENGTH BUTTON (Wim, 2026-12-31: "1. Yes"). A tap on 4 BARS / 2 BARS / 1 BAR changes what plays, and UNDO passed it by: it took
   back the edit before it, or nothing. The tap now leaves a step on the same undo stack: the notes as they were, the length, and the bars the
   writer was holding on to (KP_FULL). Such a step is an object with __bars; an ordinary step is the note list as before, so nothing else changes.
   kpUndone reads either kind for UNDO and for REDO and hands back the step for the other stack. */
const kpBarsSnap = (O, data) =>
  JSON.stringify({ __bars: O.rep || 4, d: data, full: KP_FULL && KP_FULL.O === O ? { ev: KP_FULL.ev || null, rows: KP_FULL.rows || null } : null });
function kpUndone(O, j, now) {
  const x = JSON.parse(j);
  if (x && !Array.isArray(x) && x.__bars) {
    const back = kpBarsSnap(O, now);
    if (x.__bars === 4) delete O.rep;
    else O.rep = x.__bars;
    KP_FULL = x.full ? { O, ev: x.full.ev, rows: x.full.rows } : null;
    S.barLoop = null;
    return [x.d, back];
  }
  return [x, JSON.stringify(now)];
}
function kpSetBars(p, O, K, W, n) {
  const old = O.rep || 4;
  if (n === old) return;
  if (MINE_UNDO.o !== O) MINE_UNDO = { o: O, st: [] };
  MINE_UNDO.st.push(kpBarsSnap(O, O.rows ? O.rows : O.ev));
  if (MINE_UNDO.st.length > 40) MINE_UNDO.st.shift();
  KP_REDO.st.length = 0;
  const cp = x => JSON.parse(JSON.stringify(x || null)),
    now = { ev: cp(O.ev), rows: cp(O.rows) },
    was = KP_FULL && KP_FULL.O === O ? KP_FULL : now,
    mix = (a, b) => (a || []).filter(e => e[0] < old * 16).concat((b || []).filter(e => e[0] >= old * 16)),
    full = {
      O,
      ev: now.ev && mix(now.ev, was.ev),
      rows: now.rows && Object.fromEntries(Object.keys(now.rows).map(k => [k, mix(now.rows[k], (was.rows || {})[k])]))
    };
  KP_FULL = full;
  if (full.ev) O.ev = cp(full.ev);
  if (full.rows) O.rows = cp(full.rows);
  if (n === 4) delete O.rep;
  else O.rep = n;
  kpTile(O);
  W.store();
  W.apply(O);
  if (K.bar >= n) K.bar %= n;
  S.barLoop = null;
  mineSheet(p, 'write');
  toast(n === 4 ? 'Four bars: every bar its own.' : n === 1 ? 'One bar, round and round.' : 'Two bars, round and round.', 'keys');
}
/* ONE ROW IN EVERY WRITER (2026-12-23, Wim: "bars can just be its own button ... too much info"): ‹ · BAR n STEP n · › · n BARS
   (a tap steps 4, 2, 1) · ● PLAY IN where the part has one. The long state line is only the readout's title now: the picture and
   the keys show the same things */
function kpSay(read, K, more) {
  read.textContent = '';
  /* a note that starts between two steps (a late or early one, 13.3) puts the cursor there: the readout names the step it sits in, it read
     STEP 14.299999999999999 (the writers' walk, 2026-12-31) */
  read.append(el('b', '', 'BAR ' + (K.bar + 1)), ' ', el('span', '', 'STEP ' + (Math.floor(K.pos + 1e-6) + 1)));
  read.title = more || '';
}
/* ZOOM TO ONE BAR (2026-12-23, Wim: "easily zoom in to 1 bar and a 1 bar loop"): the readout is the button. On: the picture shows
   the cursor's bar over its full width, the band loops that bar (S.barLoop), a tap in the picture lands on the exact step and
   NEXT BAR takes the seat of the length button; the loop follows the bar you are on. The pictures draw on a sheet four times as
   wide and slide it, so every mark keeps its shape. */
const kpWide = (K, pic, w0, gx) => (K.zoom && !pic._fixedH ? gx + 4 * (w0 - gx) : w0);
const kpSlide = (K, w, w0, gx) => (w === w0 ? 0 : K.bar * (w0 - gx));
function kpBeats(g, X, K, w, w0) {
  if (w === w0) return;
  g.font = '700 10px "Barlow Condensed",sans-serif';
  g.fillStyle = 'rgba(243,230,208,.55)';
  for (const b of [1, 2, 3]) g.fillText(String(b + 1), X(K.bar * 16 + b * 4) + 3, 12);
}
/* the lane names stay put while the zoomed bar slides under them */
function kpGutter(g, dpr, w, w0, h, top, names) {
  if (w === w0) return;
  g.save();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.beginPath();
  g.rect(0, 0, KP_GX, h);
  g.clip();
  g.fillStyle = '#241a1e';
  g.fillRect(0, 0, KP_GX, h);
  kpLanes(g, w0, h, top, names, []);
  g.restore();
}
/* the step under a tap in the zoomed picture, null when the picture shows all four bars */
function kpTapStep(ev, pic, K, gx) {
  if (!K.zoom || pic._fixedH) return null;
  const r = pic.getBoundingClientRect();
  return Math.max(0, Math.min(15, Math.floor(((ev.clientX - r.left - gx) / (r.width - gx)) * 16)));
}
function kpZoom(p, K) {
  K.zoom = !K.zoom;
  S.barLoop = K.zoom ? K.bar : null;
  mineSheet(p, 'write');
  toast(K.zoom ? 'Bar ' + (K.bar + 1) + ' loops' + (S.playing ? '.' : ' when you press PLAY.') + (p === 'drums' || p === 'perc' ? ' Tap the blocks: on or off.' : '') : 'The whole pattern again.', 'keys');
}
function kpNavRow(p, O, K, W, read, moved, before, live) {
  const r = el('div', 'kpnavrow'),
    walk = d => {
      if (before) before();
      K.typed = K.tapAt = K.full = 0;
      if (kpTime(p)) S.kpStep = 1;
      /* from a place between two steps the arrows go to the next whole step, not on from step to step in between */
      const L = kpLen(O),
        c = K.bar * 16 + K.pos,
        on = Math.abs(c - Math.round(c)) < 1e-6,
        s = ((on ? Math.round(c) + d : d > 0 ? Math.ceil(c) : Math.floor(c)) + L) % L,
        b0 = K.bar;
      K.bar = Math.floor(s / 16);
      K.pos = s % 16;
      moved(K.bar !== b0);
    },
    l = btn('‹', () => walk(-1)),
    x = btn('›', () => walk(1)),
    n = O.rep || 4,
    hop = K.zoom && n > 1,
    bars = hop
      ? btn('NEXT BAR', () => {
          if (before) before();
          K.typed = 0;
          K.full = 0;
          K.bar = (K.bar + 1) % n;
          K.pos = 0;
          moved(true);
        })
      : btn(n === 1 ? '1 BAR' : n + ' BARS', () => kpSetBars(p, O, K, W, n === 4 ? 2 : n === 2 ? 1 : 4)),
    zoom = btn('', () => kpZoom(p, K));
  if (K.zoom) S.barLoop = K.bar; /* the loop follows the bar you are on */
  zoom.className = 'kpzoom' + (K.zoom ? ' on' : '');
  zoom.setAttribute('aria-label', K.zoom ? 'Show the whole pattern' : 'Zoom in to this bar and loop it');
  zoom.append(el('i', '', '🔍'), read);
  l.classList.add('kpwalk');
  x.classList.add('kpwalk');
  bars.classList.add('kpbarsb');
  if (n < 4 && !hop) bars.classList.add('on');
  r.append(l, zoom, x, bars);
  if (live) r.append(live);
  return r;
}
/* the bars that only repeat stand back in the picture */
function kpDimRep(g, X, h, O) {
  if (!O.rep) return;
  g.fillStyle = 'rgba(36,26,30,.62)';
  g.fillRect(X(kpLen(O)), 0, X(64) - X(kpLen(O)), h);
}
function kpWriteOut(O, W) {
  if (O && KP_GRIDREP === O) {
    KP_GRIDREP = null;
    if (O.bars === 1 || O.bars === 2) O.rep = O.bars; /* back from the full grid with a short pattern */
    else delete O.rep;
  }
  if (S.kp && O && S.kp.bar >= (O.rep || 4)) S.kp.bar %= O.rep || 4;
  if (!O || !O.bars || O.bars >= 4) return;
  const out = a => evLoop(a || [], O.bars)
    .filter(e => e[0] < 64)
    .map(e => e.slice());
  if (O.ev && O.ev.length) O.ev = out(O.ev);
  if (O.rows) Object.keys(O.rows).forEach(k => (O.rows[k] = out(O.rows[k])));
  delete O.bars;
  try {
    W.store();
  } catch (x) {
    quiet(x);
  }
}
/* 2026-12-20 (Wim: the editor does not use the whole screen): the writer sheet fills the space under the top bar and its
   picture takes the height left over, so nothing sits dimmed above it. Called once the sheet is in the page: measures the
   free height in the box and gives it to the picture (at most +160px), then redraws. */
/* the drum writer shows what GHOSTS, OPEN HATS and FILLS add while playing (drumKnobHits, the tweak roll's rule), dimmed */
function kpKnobHits(p, O, lanes) {
  if (p !== 'drums' || typeof drumKnobHits !== 'function') return [];
  try {
    const pat = Array.from({ length: 64 }, () => ({}));
    lanes.forEach(l => (O.rows[l] || []).forEach(e => e[0] < 64 && (pat[e[0]][l] = 1)));
    const X = drumKnobHits(pat),
      li = { 1: lanes.indexOf('sn'), 4: lanes.indexOf('oh') },
      out = [];
    for (const r of [1, 4]) if (li[r] >= 0) for (const [s] of X[r]) out.push([s, li[r], 1, 1]);
    return out;
  } catch (x) {
    quiet(x);
    return [];
  }
}
function kpGrowPic(pic, redraw) {
  requestAnimationFrame(() => {
    try {
      const bx = pic.closest('.minebox'); /* Phase 6: the writer's box is the page wrap now (it keeps the minebox class) */
      if (!bx || !pic.isConnected) return;
      /* the room between the last row and the box's bottom edge (scrollHeight never drops below the box) */
      const last = bx.lastElementChild,
        pad = parseFloat(getComputedStyle(bx).paddingBottom) || 0,
        free = last ? bx.getBoundingClientRect().bottom - pad - last.getBoundingClientRect().bottom : 0;
      if (free > 4 || (free < -1 && pic._grow)) {
        pic._grow = Math.max(0, Math.min(160, (pic._grow || 0) + free - 2));
        if (pic._gkey) KP_GROW[pic._gkey] = pic._grow;
        pic.width = 0; /* forces the canvas to resize on the next draw */
        redraw();
      }
    } catch (x) {
      quiet(x);
    }
  });
}
function kpPicH(base) {
  const h = window.innerHeight || 800;
  /* v1.843 short phones (Wim's re-rate: the notes became dots): never below 72px from 630px up — every keypad
     still fits there with room to spare; only a smaller screen drops to the old 56px */
  /* UI audit Phase 6: in the layer page the writer shares the screen with the strip,
     Sgt. Groove and the bar, where the sheet had it nearly alone — on tall phones the
     picture gives back 40px to the page (the short-phone shrink below already did
     its part there; the 100px floor at 360x640 is untouched) */
  if (typeof S !== 'undefined' && S.mineMode && h >= 800) base = Math.min(base, 150);
  return h >= 800 ? base : Math.max(h >= 630 ? 72 : 56, base - (800 - h));
}
/* v1.866 (Wim: "maybe the app's top bar should stay instead") — the keypad
   writers open UNDER the app's own header: the sheet is pushed down by the
   header's measured height, so the app's PLAY/STOP stays visible and tappable
   while writing — one transport for the whole app, always in the same place.
   sheet() clears the push again for every other sheet. First the drum/perc
   writer; the keypad family port brought the pitched writers (and every
   writer's sound picker) under the bar too. */
function kpSheetUnderTopBar() {
  const sh = $('#sheet'),
    hd = document.querySelector('header');
  if (!sh || !hd) return;
  const bot = Math.ceil(hd.getBoundingClientRect().bottom);
  if (bot > 0 && bot < 240) {
    sh.style.top = bot + 'px';
    sh.classList.add('topbar'); /* the class relaxes the box's full-viewport height (see style.css) */
  }
}
function kpAutoName(p, O) {
  try {
    if (p === 'bass' || p === 'lead' || p === 'hstr') {
      const ev = (O.ev || []).filter(e => e[1] !== 10);
      if (!ev.length) return O.n;
      const mean = ev.reduce((a, e) => a + e[1], 0) / ev.length,
        steps = new Set(ev.map(e => e[0])).size,
        rest = 1 - steps / 64;
      let move = 0,
        leaps = 0;
      for (let i = 1; i < ev.length; i++) {
        const d = Math.abs(ev[i][1] - ev[i - 1][1]);
        if (d <= 1) move++;
        if (d >= 3) leaps++;
      }
      const reg =
        p === 'bass'
          ? mean <= 3.4
            ? 'LOW'
            : mean >= 6.5
              ? 'HIGH'
              : ''
          : mean >= (p === 'lead' ? 6 : 10)
            ? 'HIGH'
            : mean <= (p === 'lead' ? 2.4 : 6.4)
              ? 'LOW'
              : '';
      const shape = rest >= 0.55 ? 'OPEN' : steps >= 34 ? 'DRIVE' : leaps > move ? 'BOUNCE' : 'WALK';
      return (
        (reg ? reg + ' ' : '') +
        shape +
        ' ' +
        (p === 'bass' ? 'BASS' : p === 'lead' ? 'HOOK' : 'ANSWER')
      ).trim();
    }
    if (p === 'drums') {
      const k = (O.rows && O.rows.k) || [];
      return [0, 4, 8, 12].every(st => k.some(e => e[0] % 16 === st)) ? 'FOUR ON THE FLOOR' : 'BROKEN BEAT';
    }
    if (p === 'perc') return 'HAND PERC';
    if (p === 'chank') return 'CHANK GUITAR';
  } catch (x) {
    quiet(x);
  }
  return O.n;
}
/* the writer's DONE, shared by both keypads: the name is asked once
   (with the pattern's own suggested name, see kpAutoName), after that
   DONE lands on the roll showing the saved pattern */
function kpDone(p, O) {
  laneMuteClear();
  if (S.walkSolo) walkSolo(null);
  S.mineSolo = false;
  S.barLoop = null;
  S.mineRec = false;
  S.mineLive = false;
  S.kpLive = null; /* v1.851 play-in ends with the writer */
  mineWritingEnd();
  mineDoneLand(p, O); /* v1.927 UI pass: no naming sheet on DONE */
}
/* ---------- the writers' ⋯ menu, shared (dup pass): every writer's menu is
   the same skeleton — the FULL GRID row, any writer-only rows, the two clear
   rows and the way back. Only the clear bodies differ per writer (a pitched
   bar is a note list, a drum bar a lane map), so they arrive as callbacks.
   bar() reads the cursor's bar at tap time, for the toast. ---------- */
/* ONE TOOLS PAGE (2026-12-24, Wim: "focus on the pattern editors"): every editor's extras stand in the same order under the same three
   heads: the bar you are on, the notes, the whole pattern. COPY BAR, PASTE BAR and REDO were the drum writer's alone. */
const kpGridBtn = p =>
  btn('FULL GRID', () => {
    S.kpGrid = 1;
    mineSheet(p, 'write');
  });
function kpToolPage(p, K, secs, head) {
  sheet(b2 => {
    b2.classList.add('kptools');
    b2.append(el('h2', '', 'TOOLS'), ...(head || []));
    secs.forEach(([name, bs]) => {
      const g = el('div', 'kptgrid');
      g.append(...bs.filter(Boolean));
      b2.append(el('p', 'kptsec', name), g);
    });
    b2.append(row(btn('BACK TO THE KEYPAD', () => mineSheet(p, 'write'), 'gold')));
  });
  /* a message that is still up moves off the tools */
  try {
    const t = $('#toast');
    if (t && t.classList.contains('show')) toastSeat(t);
  } catch (e) {
    quiet(e);
  }
}
/* A: snap, re, getBar, putBar, wipe (empties the pattern), get / set (what UNDO keeps), U and R (the two stacks) */
const kpBack = p => mineSheet(p, 'write');
const kpBarBtns = (p, K, A) => [
  btn('COPY BAR', () => {
    KP_COPYBAR = { p, bar: JSON.parse(JSON.stringify(A.getBar(K.bar))) };
    kpBack(p);
    toast('Bar ' + (K.bar + 1) + ' copied. Go to another bar, then TOOLS, PASTE BAR.');
  }),
  btn('PASTE BAR', () => {
    if (!KP_COPYBAR) return toast('Copy a bar first.');
    if (KP_COPYBAR.p !== p) return toast('That bar came from another part. Copy one here first.');
    A.snap();
    A.putBar(K.bar, JSON.parse(JSON.stringify(KP_COPYBAR.bar)));
    A.re();
    kpBack(p);
    toast('Pasted into bar ' + (K.bar + 1) + '. UNDO goes back.');
  }),
  btn('CLEAR BAR', () => {
    A.snap();
    A.putBar(K.bar, p === 'drums' || p === 'perc' ? {} : []);
    A.re();
    kpBack(p);
    toast('Bar ' + (K.bar + 1) + ' cleared. UNDO goes back.');
  })
];
const kpAllBtns = (p, A) => [
  btn('REDO', () => {
    const j = A.R.pop();
    if (j == null) return toast('Nothing to redo.');
    const [was, back] = kpUndone(A.O, j, A.get());
    A.U.push(back);
    if (A.U.length > 40) A.U.shift();
    A.set(was);
    A.re();
    kpBack(p);
  }),
  btn('CLEAR ALL', () => {
    A.snap();
    A.wipe();
    A.re();
    kpBack(p);
    toast('All bars cleared. UNDO goes back.');
  })
];
/* DELETE takes out the note you are on: tapped in the picture or walked to. Right after typing it is a backspace, as on a keyboard. It always
   was the backspace, so a tap on a note and DELETE took out the note before it (found 2026-12-24). true = done here, false = do the backspace */
function kpDelHere(O, K, snap, re, redraw) {
  if (K.typed) return false;
  const s = K.bar * 16 + K.pos,
    e = O.ev.find(x => x[0] === s) || O.ev.find(x => x[0] < s && s < x[0] + (x[2] || 1));
  if (!e) {
    toast('No note here. Tap one in the picture first.');
    return true;
  }
  snap();
  O.ev = O.ev.filter(x => x !== e);
  K.pos = e[0] % 16;
  K.bar = Math.floor(e[0] / 16);
  re();
  redraw();
  return true;
}
/* ================= PATTERN EDITOR V2 — THE KEYPAD =================
   Wim + Claude's design (2026-12-14), built by Knipoog the same day:
   MINE opens into a note typer, not a grid. The picture on top is VIEW
   ONLY (tap a bar to jump there — never piano-roll editing); you write
   the bar step by step on big scale-degree keys. Bass keys count from
   the CHORD (the BLAD ladder), hook keys from the chord ladder too but
   read as key degrees; labels say plain 3 and 7, the note name under
   each key carries the accidental. ONE pin exists in this editor: the
   anchor (B3). The MAGIC-protection pin was dropped by Wim — two pin
   kinds was too much.
   Wim's five additions (2026-12-14 14:41): the keys light up with the
   chord you are typing over; the picture paints FOLLOW's moves cream
   (the tweak roll's paint); the hook picture carries a faint bass
   contour; an accented note comes from the ACCENT toggle in TOOLS (the
   long-press accent is gone — pattern editor review fix 7); the
   finished pattern names itself on DONE (B3, in mineNameSheet). */
/* a note's length in plain words (NOTE LENGTH, 2026-12-21). A stored length can be a float
   (a dealt card's exact span) — the readout rounds it, never prints 11.399999999999999 */
const kpLenWord = n => {
  n = Math.round(n);
  return n === 1 ? 'a 16th' : n === 2 ? 'an 8th' : n === 3 ? 'a dotted 8th' : n === 4 ? 'a beat' : n === 6 ? 'a beat and a half' : n === 8 ? 'two beats' : n === 12 ? 'three beats' : n === 16 ? 'a bar' : n + ' 16ths';
};
function kpCur(p) {
  if (!S.kp || S.kpP !== p) {
    S.kp = { bar: 0, pos: 0, arm: false };
    S.kpP = p;
  }
  return S.kp;
}
/* v1.848 WRITTEN OVER: every note of a bass, hook or string pattern carries the chord its bar played when it was
   written (KP_WC). A note from before this (or copied from a card) gets it when the keypad opens: a ⚓ pinned or
   AUTO note the home chord it has always sounded on, any other note the chord its bar shows now. */
const kpAnch = (p, e) => (p === 'bass' ? !!e[7] : p === 'hstr' ? !!e[8] : (e[3] || '').includes('k'));
function kpStampWc(p, O) {
  const ix = KP_WC[p];
  if (ix == null || !O || !O.ev) return;
  O.ev.forEach(e => {
    if (e[ix] != null || (p === 'bass' && e[1] === BLEAD)) return;
    const c = kpAnch(p, e) || O.auto ? homeCiIn(S.slots) : mineCi(p, Math.floor(e[0] / 16), e[0] % 16);
    if (c != null && c !== 14 && CH[c]) e[ix] = c;
  });
}
/* v1.851 PLAY IN: a held key's length is set when it is let go — anywhere on the screen, even after the keys were
   rebuilt for the next bar's chord */
function kpHeldEnd() {
  const h = S.kpHeld;
  if (!h) return;
  S.kpHeld = null;
  if (!ctx || !h.e) return;
  const nxt = h.O.ev.filter(q => q[0] > h.e[0]).reduce((a, q) => Math.min(a, q[0]), 64 + h.e[0]),
    len = Math.max(1, Math.min(16, nxt - h.e[0], Math.round((ctx.currentTime - h.t) / sd())));
  if (len !== h.e[2]) {
    h.e[2] = len;
    try {
      kpTile(h.O);
      h.W.store();
      h.W.apply(h.O);
    } catch (x) {
      quiet(x);
    }
  }
}
const kpShiftEnd = ev => {
  const K = S.kp;
  if (!K || !K.shift || (ev.pointerId + 1 || 1) !== K.shift) return;
  K.shift = false;
  if (kpTime(S.kpP) || K.shiftUsed) document.querySelectorAll('.kppin').forEach(x => x.classList.remove('ct'));
  if (KP_PAINT) KP_PAINT();
};
if (typeof document !== 'undefined') {
  document.addEventListener('pointerup', kpShiftEnd);
  document.addEventListener('pointercancel', kpShiftEnd);
  document.addEventListener('pointerup', kpHeldEnd);
  document.addEventListener('pointercancel', kpHeldEnd);
}
/* ONE RED BUTTON DECIDES (Wim 2026-12-24: "or it's a mode in the live overdub record"). While the groove plays, PLAY IN off = the keys only
   sound (JAM). PLAY IN on = the keys write, in one of two ways you switch while it runs: IN TIME (at the playhead, a key held = a long note)
   or STEP (at the step you pick in the picture, moving on after each note, while the bar loops). Tapping a step picks STEP by itself.
   S.kpStep keeps the way for the next time. Stopped, the keys write step by step as always. */
const kpJam = p => !!(S.playing && S.kpLive !== p),
  kpTime = p => S.kpLive === p && !S.kpStep; /* recording at the playhead */
function kpPick(p, K, bar, pos) {
  K.bar = bar;
  K.pos = pos;
  K.typed = K.full = 0;
  if (S.kpLive === p && !S.kpStep) S.kpStep = 1;
}
/* ONE LOOK FOR EVERY EDITOR (Wim 2026-12-24: "visually coherent and easy to grasp").
   The part's own colour = notes, on the keys and in the picture alike: SOLID fits the chord, OPEN adds colour, DASHED rubs.
   Gold = where you are. Red = recording, the picture's frame included. Every job button is the same quiet button.
   The order is the same everywhere: picture, place, keys, jobs, and DELETE sits bottom right. */
const KP_REC = '#ff4040',
  KP_STAY = '#f3e6d0'; /* CREAM = this note STAYS (Wim 2026-12-24: "not easy to see which notes stay"): in the picture, and the keys while ⚓ is held */
let KP_PAINT = null; /* the open note writer's own "say again what the keys play", for the finger that lets go of ⚓ */
const KP_GROW = {}; /* how far the picture grew last time, per editor and screen: it opens at its size and does not jump */
function kpNote(g, x, y, w, h, col, kind) {
  /* kind: 0 solid, 1 open, 2 dashed */
  const a = g.globalAlpha;
  g.beginPath();
  g.roundRect(x, y, w, h, 3);
  if (kind) g.globalAlpha = a * 0.28;
  g.fillStyle = col;
  g.fill();
  g.globalAlpha = a;
  if (!kind) return;
  g.strokeStyle = col;
  g.lineWidth = 1.5;
  g.setLineDash(kind === 2 ? [3, 2] : []);
  g.beginPath();
  g.roundRect(x + 0.75, y + 0.75, Math.max(1.5, w - 1.5), h - 1.5, 2.5);
  g.stroke();
  g.setLineDash([]);
}
function keypadWrite(b, p, O, W) {
  kpWriteOut(O, W);
  kpStampWc(p, O);
  /* v1.866 (the keypad family port, Wim's elevation plan): the pitched writers
     open UNDER the app's top bar too, like the drum writer — the header's own
     PLAY/STOP runs the groove while you write, and every edit re-applies the
     pattern, so changes are heard live. One transport for the whole app.
     Phase 6: the writer is in the layer page now, so there is no sheet to push
     under the top bar — the page itself sits under it, as the knobs did. */
  const K = kpCur(p),
    bass = p === 'bass',
    hstr = p === 'hstr';
  /* pattern editor review fix 6: small phones get the short forms of the slim-row and NEW labels */
  const KP_SM = window.innerWidth <= 380;
  let ghostEv = null; /* the Sergeant's suggested bar, drawn outlined until kept */
  if (MINE_UNDO.o !== O) MINE_UNDO = { o: O, st: [] };
  if (KP_REDO.o !== O) KP_REDO = { o: O, st: [] };
  const R = KP_REDO.st,
    U = MINE_UNDO.st,
    at = s => O.ev.find(e => e[0] === s),
    snap = () => {
      U.push(JSON.stringify(O.ev));
      if (U.length > 40) U.shift();
      R.length = 0;
    },
    re = () => {
      kpTile(O);
      W.store();
      W.apply(O);
    },
    redraw = () => mineSheet(p, 'write'),
    abs = () => K.bar * 16 + K.pos,
    ci = () => mineCi(p, K.bar, K.pos),
    /* v1.833 the bar jobs count keys: the bass's and the strings' own index, the hook's ladder (R 2 3 4 5 6 7 …) */
    lead = !bass && !hstr,
    /* v1.843 the strings count keys on the hook's ladder too (their bar jobs read the bar you are on) */
    kOf = x => (lead ? hkOf(x) : hstr ? kpStrOf(x, ci()) : x[1]),
    kPut = (x, k) => (lead ? kpHkSet(x, k) : hstr ? kpStrSet(x, k, ci()) : ((x[1] = k), x)),
    kMax = bass ? W.max : HK_MAX,
    /* one new note on key k, the part's own way */
    newNote = (s, k, len) =>
      bass ? [s, k, len || 1] : hstr ? kpStrSet([s, 0, len || 2], k, ci()) : kpHkSet([s, 0, len || 1, 'h'], k);
  /* NOTE LENGTH (Wim 2026-12-21): the length new notes get, picked on the NEW chip; typing moves the cursor that far */
  if (!K.len) K.len = 1;
  const advance = (n = 1) => {
    K.typed = 1;
    if (S.playing && S.kpLive === p && K.zoom && K.pos + n > 15) {
      /* STEP on a looping bar: past its end it starts round again, the loop stays where it is */
      K.pos = 0;
      K.full = 1; /* DELETE still takes back the bar's last note */
      kpLight();
      toast('Bar ' + (K.bar + 1) + ' is full: back to step 1.' + ((O.rep || 4) > 1 ? ' NEXT BAR writes on.' : ''), 'keys');
      return;
    }
    K.full = 0;
    const b0 = K.bar,
      a = Math.min(kpLen(O) - 1, abs() + n);
    if (abs() + n > kpLen(O) - 1) {
      K.bar = (O.rep || 4) - 1;
      K.pos = 15;
    } else {
      K.bar = Math.floor(a / 16);
      K.pos = a % 16;
    }
    if (K.bar !== b0 && S.kpLive !== p) {
      redraw();
      return;
    }
    paintKeys(); /* the next step's chord, and a used-up NEXT NOTE */
    kpLight();
  };
  /* ---- one typed note ---- */
  const writeNote = (idx, loud, live) => {
    const s = abs(),
      cw = keyCi(); /* the chord the keys are named from: the bar's, or the scale's own while the note is to stay */
    snap();
    const span = O.ev.find(e => e[0] < s && s < e[0] + (e[2] || 1));
    if (span) span[2] = s - span[0];
    const was = !live && !K.typed ? O.ev.find(e => e[0] === s) : null, /* a note you tapped: another key gives it another pitch, its length stays */
      want = was ? was[2] || 1 : K.len || 1;
    O.ev = O.ev.filter(e => e[0] !== s);
    const nx = O.ev.filter(q => q[0] > s).reduce((a, q) => Math.min(a, q[0]), 64),
      L = Math.max(1, Math.min(live ? (hstr ? 2 : 1) : hstr && want === 1 ? 2 : want, live ? 64 : nx - s)); /* a string note is 2 steps at least, as before */
    const e = bass ? [s, idx, L] : hstr ? kpStrSet([s, 0, L], idx, cw) : kpHkSet([s, 0, L, loud ? 'ha' : 'h'], idx);
    if (bass && loud) e[5] = 3;
    {
      const c = cw; /* v1.848 the chord this note is written over */
      if (KP_WC[p] != null && c != null && c !== 14 && CH[c] && !(bass && idx === BLEAD)) e[KP_WC[p]] = c;
    }
    if (K.shift) {
      K.shiftUsed = 1; /* this press was a hold: letting go flips nothing */
      /* SHIFT while recording (Wim 2026-12-21): a note played with the ⇅ / ⚓ key held does the other thing — rides in a
         STAYS hook, stays in a RIDES one (bass and strings: stays) */
      if (bass) e[7] = 1;
      else if (hstr) e[8] = 1;
      else e[3] = (e[3] || 'h') + (O.auto ? 'v' : 'k');
    } else if (K.arm) {
      /* the PIN was armed: this note is written anchored */
      if (bass) e[7] = 1;
      else if (hstr) e[8] = 1;
      else e[3] = (e[3] || 'h') + (O.auto ? 'v' : 'k'); /* STAYS pattern: the armed note rides; RIDES: it stays */
      K.arm = false;
    }
    O.ev.push(e);
    O.ev.sort((x, y) => x[0] - y[0]);
    re();
    if (ctx)
      try {
        W.play(e, cw);
      } catch (x) {
        quiet(x);
      }
    if (live) {
      kpLight();
      return e;
    }
    advance(want);
    return e;
  };
  /* ---- the picture: view only, tap a bar to jump ---- */
  const pic = el('canvas', 'kppic');
  pic._gkey = p + (S.kpLive === p ? 'r' : '') + window.innerWidth + 'x' + window.innerHeight;
  pic._grow = KP_GROW[pic._gkey] || 0;
  /* v1.851 the Sergeant's suggestion row took its room from the picture, so the keypad never scrolled.
     v1.855 CALM KEYPAD: the suggestion row lives in the TOOLS sheet now and takes no room here; the
     rows the calming freed (sound, jobs, tools) go to the picture instead — kpPicH still shrinks
     it on short phones, so the keypad fits there exactly as before. */
  /* pattern editor review fix 6: on a short phone (640 and up) the picture keeps 100px —
     the old 72px floor made the notes dots; below 630 the old 56px floor stands */
  const picH = () => Math.max(window.innerHeight >= 630 ? 100 : 56, kpPicH(190)) + (pic._grow || 0); /* + the sheet's free height (kpGrowPic, 2026-12-20) */
  pic.style.height = picH() + 'px';
  const drawPic = () => {
    const dpr = window.devicePixelRatio || 1,
      w0 = pic.clientWidth || 358,
      w = kpWide(K, pic, w0, 0),
      h = picH();
    pic.style.height = h + 'px';
    if (pic.width !== w0 * dpr) {
      pic.width = w0 * dpr;
      pic.height = h * dpr;
    }
    const g = pic.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#241a1e';
    g.fillRect(0, 0, w, h);
    g.translate(-kpSlide(K, w, w0, 0), 0);
    const sets = [{ ns: rollNotes(p), col: COL[p] || '#e9b949', main: 1 }];
    /* STAGE 1 GHOST NOTES (Feature 3): the other pitched parts' real notes under your own —
       resolved played notes (the same rollNotes list), each in its own app colour at one
       shared alpha, full height. The set is yours to choose (the GHOSTS button in TOOLS);
       the old picture ghosted the bass alone, one flat gold at half height. */
    if (typeof vlGhostSet === 'function')
      try {
        vlGhostSet(p).forEach(gs => sets.push({ ns: gs.ns, col: gs.col, main: 0, ghost: 1, q: gs.q }));
      } catch (x) {
        quiet(x);
      }
    /* the frame is the writer's own part and the bass, as it was when the bass alone was
       ghosted (Feature 3: "ghosts never move the frame — computed from your part (and the
       bass) as today"); every other ghost clips at the frame's edges rather than stretch it */
    let lo = 127,
      hi = 0;
    sets
      .filter(st => st.main || st.q === 'bass')
      .forEach(st =>
        st.ns.forEach(n => {
          lo = Math.min(lo, n.m);
          hi = Math.max(hi, n.m);
        })
      );
    pic._ghosts = [];
    if (hi <= lo) {
      lo = 40;
      hi = 64;
    }
    lo -= 2;
    hi += 3;
    if (hi - lo < 14) hi = lo + 14;
    const X = s => (s / 64) * w,
      /* v1.843 a short picture spends less on margins, so the notes keep their room */
      tight = h < 100,
      Y = m => (tight ? 19 : 22) + (1 - (m - lo) / (hi - lo)) * (h - (tight ? 27 : 38));
    kpGrid(g, 0, w, 18, h - 4, kpJam(p) ? -99 : abs()); /* jamming: no step is lit, the keys write nothing. v1.835 the grid you can count, the step you type on lit */
    /* CHORD LANES (Wim 2026-12-21): a faint line at each note of the chord, the root a little brighter (no gold: gold marks pins), so a note on
       a lane fits the chord and a note between lanes is a colour note. Drawn under the notes; no stabs, no clutter.
       Pattern editor review fix 9: stronger (alpha ~0.2) and only in the bar under the cursor — at phone size the
       four-bar wash drowned in the bass guide notes. */
    for (let k = 0; k < 4; k++) {
      if (k !== K.bar) continue;
      let cc = null;
      try {
        cc = mineCi(p, k);
      } catch (x) {
        cc = S.slots[k];
      }
      if (cc == null || !CH[cc]) continue;
      const root = (S.key + CH[cc].off) % 12,
        pcs = CH[cc].t.map(t => (root + t) % 12);
      for (let m = Math.ceil(lo); m <= hi; m++) {
        const pc = ((m % 12) + 12) % 12;
        if (!pcs.includes(pc)) continue;
        g.fillStyle = pc === root ? 'rgba(243,230,208,.34)' : 'rgba(243,230,208,.2)';
        g.fillRect(X(k * 16) + 1, Y(m) - 0.5, w / 4 - 2, pc === root ? 1.5 : 1);
      }
    }
    g.font = '700 10px "Barlow Condensed",sans-serif';
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k === K.bar ? '#e9b949' : 'rgba(243,230,208,.55)';
      try {
        g.fillText('BAR ' + (k + 1) + ' · ' + barChords(k), X(k * 16) + 4, 13);
      } catch (x) {
        quiet(x);
      }
      if (k === K.bar) {
        g.strokeStyle = S.kpLive === p ? KP_REC : '#e9b949';
        g.lineWidth = S.kpLive === p ? 2.6 : 1.6;
        g.strokeRect(X(k * 16) + 1.3, 17.5, w / 4 - 2.6, h - 19);
      }
    }
    const written = new Set(O.ev.map(e => e[0])),
      anchMarks = [] /* the steps the pin head is painted on — read by the tests (pic._anch) */,
      markTags = [] /* v1.880 the steps wearing a CREEP / RUN-UP tag — read by the tests (pic._marks) */,
      anchored = new Set(O.ev.filter(e => (bass ? e[7] : hstr ? e[8] : (e[3] || '').includes('k'))).map(e => e[0])),
      riding = new Set(lead ? O.ev.filter(e => (e[3] || '').includes('v')).map(e => e[0]) : []) /* ⇅ notes */,
      rideMarks = [],
      colour = new Set(O.ev.filter(e => kpColour(p, e)).map(e => e[0])) /* v1.833 colour notes stand out */,
      rub = new Set(O.ev.filter(e => kpTen(p, e) === 2).map(e => e[0])), /* v1.851 a rub */
      stays = new Set(O.ev.filter(e => kpAnch(p, e) || (O.auto && !riding.has(e[0]))).map(e => e[0]));
    /* a note that stays was counted from its own chord: how it fits is asked of the note itself, against the chord it sounds over */
    const mainN = (sets.find(st => st.main) || { ns: [] }).ns;
    O.ev.forEach(e => {
      const nt = stays.has(e[0]) && mainN.find(n => n.s === e[0]),
        pc = nt ? ((nt.m % 12) + 12) % 12 : null;
      if (pc == null) return;
      const cc = CH[mineCi(p, Math.floor(e[0] / 16), e[0] % 16)],
        ct = cc.t.map(t => (S.key + cc.off + t) % 12),
        inn = ct.includes(pc);
      colour[inn ? 'delete' : 'add'](e[0]);
      rub[!inn && ct.includes((pc + 11) % 12) ? 'add' : 'delete'](e[0]);
    });
    sets
      .slice()
      .sort((a, b) => (a.main ? 1 : 0) - (b.main ? 1 : 0)) /* ghosts first: your own notes draw over them */
      .forEach(st => {
      st.ns.forEach(n => {
        /* ghost notes clip at the picture's own range instead of stretching it */
        if (st.ghost && (n.m < lo || n.m > hi)) return;
        const nw = Math.max(3, X(n.len || 1) - 1.5);
        /* pattern editor review fix 10: your own written notes bigger and fully opaque.
           STAGE 1: ghost notes (Feature 3) draw at full height in their own colour at a
           shared ~0.3 alpha — under yours, never mistaken for them (yours keep size,
           opacity and the fit paint) */
        const own = st.main && written.has(n.s),
          stay = own && stays.has(n.s),
          nh = st.main ? (own ? (stay ? 13 : 11) : 9) : 9;
        g.globalAlpha = st.main ? (own ? 1 : 0.4) : 0.3;
        if (st.ghost) pic._ghosts.push({ q: st.q, s: n.s, m: n.m });
        kpNote(g, X(n.s) + 0.75, Y(n.m) - nh / 2, nw, nh, stay ? KP_STAY : st.col, !st.main ? 0 : rub.has(n.s) ? 2 : colour.has(n.s) ? 1 : 0);
        /* 2026-12-24: the gold outline and pin head are gone (four pixels wide on a phone nobody saw them; gold = where you are). Cream says it */
        if (st.main && anchored.has(n.s)) anchMarks.push(n.s);
        if (st.main && riding.has(n.s)) {
          /* STAYS / RIDES: a note that rides wears a small up-down arrow over its start */
          g.globalAlpha = 1;
          g.fillStyle = '#f3e6d0';
          const ax = X(n.s) + 2.5,
            ay = Y(n.m) - 10.5; /* over the taller own note (fix 10) */
          g.beginPath();
          g.moveTo(ax - 2.5, ay - 1);
          g.lineTo(ax, ay - 4);
          g.lineTo(ax + 2.5, ay - 1);
          g.moveTo(ax - 2.5, ay + 1);
          g.lineTo(ax, ay + 4);
          g.lineTo(ax + 2.5, ay + 1);
          g.fill();
          rideMarks.push(n.s);
        }
        if (st.main && hstr) {
          /* v1.880 a marked note wears its mark under it: CRP for the creep, RUN for the run-up */
          const ev0 = O.ev.find(e => e[0] === n.s);
          if (ev0 && typeof ev0[3] === 'string' && (ev0[3].includes('c') || ev0[3].includes('u'))) {
            g.globalAlpha = 1;
            g.fillStyle = '#f3e6d0';
            g.font = '700 6px "Barlow Condensed",sans-serif';
            g.fillText(ev0[3].includes('c') ? 'CRP' : 'RUN', X(n.s) + 0.75, Y(n.m) + 11);
            markTags.push(n.s);
          }
        }
      });
    });
    g.globalAlpha = 1;
    if (O.auto) {
      /* v1.846 AUTO ⚓ in the picture: a note that keeps its written pitch is cream like every note that stays; one the rule had
         to move also shows a small gold arrow (which way it went) */
      const mainNotes = (sets.find(st => st.main) || { ns: [] }).ns;
      O.ev.forEach(e => {
        if (bass ? e[7] : hstr ? e[8] : (e[3] || '').includes('k')) return;
        const n = mainNotes.find(q => q.s === e[0]);
        if (!n) return;
        let m0 = null;
        const hc = wcOf({ wc: e[KP_WC[p]] }); /* v1.848 read from the chord it was written over */
        try {
          if (bass) {
            m0 = bassRoot(hc) + bassOff(BLAD[e[1]], hc);
            if (BLAD[e[1]] === '2' || BLAD[e[1]] === '6') m0 = snap(m0);
          } else if (hstr) m0 = e[7] ? hookBtPitch(e[7], hc, 76) : null;
          else m0 = hookPitchRaw({ c: e[1], sd: e[4], bt: e[6] }, hc, e[0]);
        } catch (x) {
          m0 = null;
        }
        if (m0 == null) return;
        const ce = mineCi(p, Math.floor(e[0] / 16), e[0] % 16),
          r = autoPin(m0, ce, e[0] % 4 === 0),
          x = X(e[0]) + 0.75,
          y = Y(n.m),
          nw = Math.max(3, X(n.len || 1) - 1.5);
        g.globalAlpha = 1;
        g.strokeStyle = g.fillStyle = '#e9b949';
        if (r !== m0) {
          const up = r > m0;
          g.beginPath();
          g.moveTo(x + nw / 2 - 3, up ? y - 7 : y + 7);
          g.lineTo(x + nw / 2 + 3, up ? y - 7 : y + 7);
          g.lineTo(x + nw / 2, up ? y - 11 : y + 11);
          g.fill();
        }
      });
    }
    if (ghostEv) {
      /* the Sergeant's suggestion for this empty bar: outlined, unkept */
      g.strokeStyle = 'rgba(233,185,73,.9)';
      g.lineWidth = 1.4;
      ghostEv.forEach(e => {
        let m = null;
        try {
          if (bass) m = e[1] === BLEAD ? null : bassRoot(ci()) + bassOff(BLAD[e[1]], ci());
          else if (hstr) m = hsPitch({ t: 'line', i: e[1] + 2, len: e[2] || 2 }, ci(), ci());
          else m = hookPitchRaw({ c: e[1] }, ci(), e[0]);
        } catch (x) {
          m = null;
        }
        if (m == null || !Number.isFinite(m)) return;
        const gs = K.bar * 16 + e[0],
          nw = Math.max(3, X(e[2] || 1) - 1.5);
        g.beginPath();
        g.roundRect(X(gs) + 0.75, Y(m) - 5.5, nw, 11, 3); /* a would-be own note wears the own notes' height (fix 10) */
        g.stroke();
      });
    }
    /* where each written note stands, for the taps (the tension strip that ran under them is gone: the notes say it themselves now) */
    {
      const mainNs = (sets.find(st => st.main) || { ns: [] }).ns;
      picHit = [];
      O.ev.forEach(e => {
        const len = Math.max(1, e[2] || 1);
        const n = mainNs.find(q => q.s === e[0]);
        if (n) picHit.push({ s: e[0], x0: X(e[0]), x1: X(e[0] + len), y: Y(n.m) });
      });
      g.globalAlpha = 1;
      pic._hit = picHit; /* read by the tests */
      pic._anch = anchMarks; /* the steps that wear the pin head — read by the tests */
      pic._ride = rideMarks; /* the steps that wear the ⇅ mark */
      pic._marks = markTags; /* v1.880 the steps that wear a CREEP / RUN-UP tag — read by the tests */
    }
    /* the note you are on: a gold ring, jamming too (the jobs, LONGER and DELETE work on it) */
    if (!kpTime(p)) {
      const hn = picHit.find(n => n.s === abs());
      if (hn) {
        g.strokeStyle = '#e9b949';
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(hn.x0 - 1.5, hn.y - 9, Math.max(6, hn.x1 - hn.x0 + 2), 18, 5);
        g.stroke();
      }
      pic._on = hn ? hn.s : null; /* read by the tests */
    }
    const cx = X(abs()),
      jam = kpJam(p);
    pic._jam = jam; /* read by the tests */
    if (S.playing && S.kpLive === p && S.kpStep) {
      g.fillStyle = 'rgba(233,185,73,.28)';
      g.fillRect(cx, 18, X(1) - X(0), h - 22);
    }
    g.globalAlpha = jam ? 0 : 1;
    g.strokeStyle = S.kpLive === p ? KP_REC : '#e9b949';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx, 18);
    g.lineTo(cx, h - 4);
    g.stroke();
    g.fillStyle = S.kpLive === p ? KP_REC : '#e9b949';
    g.beginPath();
    g.moveTo(cx - 4.5, 18);
    g.lineTo(cx + 4.5, 18);
    g.lineTo(cx, 25);
    g.fill();
    g.globalAlpha = 1;
    kpDimRep(g, X, h, O);
    kpBeats(g, X, K, w, w0);
  };
  /* THE PICTURE IS VIEW ONLY (Wim 2026-12-21: "no editing on the note roll"): no drag, no long press. A tap on a note
     puts the cursor on it (so the keys act on that note); a tap on empty space jumps to that bar. */
  let picHit = [];
  /* K.dn: this press already picked a note. On K, not in here: the redraw makes a new picture before the click arrives */
  pic.addEventListener('pointerdown', ev => {
    K.dn = 0;
    const r = pic.getBoundingClientRect(),
      x = ev.clientX - r.left + (K.zoom ? K.bar * r.width : 0),
      y = ev.clientY - r.top,
      hit = picHit.find(n => x >= n.x0 - 6 && x <= Math.max(n.x1, n.x0 + 10) + 6 && Math.abs(y - n.y) <= 14),
      e = hit && at(hit.s);
    if (!e) return;
    K.dn = 1;
    kpPick(p, K, Math.floor(e[0] / 16) % (O.rep || 4), e[0] % 16);
    redraw();
  });
  pic.addEventListener('pointerdown', () => (K.typed = 0));
  pic.addEventListener('click', ev => {
    if (K.dn) {
      K.dn = 0;
      return;
    }
    const zs = kpTapStep(ev, pic, K, 0);
    if (zs != null) {
      kpPick(p, K, K.bar, zs);
      redraw();
      return;
    }
    const r = pic.getBoundingClientRect(),
      k = Math.max(0, Math.min(3, Math.floor(((ev.clientX - r.left) / r.width) * 4))) % (O.rep || 4);
    if (k !== K.bar) {
      K.bar = k;
      K.pos = 0;
      K.full = 0;
      redraw();
    } else kpZoom(p, K); /* a tap on the bar you are on: closer (2026-12-24) */
  });
  /* ---- readout ---- */
  const read = el('p', 'minehint kpread');
  const kpLight = () => {
    /* the key of the note you are on lights up, like the drum pads */
    {
      const e = kpJam(p) ? null : at(abs()),
        hp = e && (kpAnch(p, e) || (O.auto && !(lead && (e[3] || '').includes('v')))) ? heldPc(e) : null, /* a note that stays: the key that plays that very note now, whatever it is called in this chord */
        hk = hp == null ? null : mainIdx.find(i => keyPc(i) === hp),
        on = !e ? null : hp == null ? String(kOf(e)) : hk == null ? null : String(hk);
      [...keys.children, ...slimRow.children].forEach(k => k.classList.toggle('here', on != null && k.dataset.k === on));
      if (stepLen) stepLen.textContent = stepLenLab();
      pic.classList.toggle('rec', S.kpLive === p);
    }
    /* pattern editor review fix 1: playing with PLAY IN off, the keys only sound — the readout says so
       (a tap that writes nothing must not look like a bug) and the keys wear a thin outline */
    if (kpJam(p)) {
      kpSay(read, K, 'JAM · THE KEYS ONLY SOUND · PLAY IN WRITES');
      read.lastChild.textContent = 'JAM';
      keys.classList.add('along');
      drawPic();
      return;
    }
    keys.classList.remove('along');
    const mode = bass
      ? S.bassFollow === false
        ? 'STAYS PUT'
        : '⇅ RIDES THE CHORD'
      : p === 'lead' && !RIDES_OLD
        ? leadRides()
          ? '⇅ RIDES THE CHORD'
          : 'STAYS PUT'
        : /* pattern editor review fix 5: one STAYS / ⇅ RIDES vocabulary on all three readouts — the strings'
             FOLLOW modes map by the stage-4 rule (CHORD and SCALE ride; OFF, HOME, SNAP, RESHAPE and
             as-written stay) */
          followMode(p) === 'scale' || followMode(p) === 'chord'
          ? '⇅ RIDES THE CHORD'
          : 'STAYS PUT';
    let ch = '';
    try {
      ch = chordName(slotAtS(K.bar, K.pos));
    } catch (x) {
      quiet(x);
    }
    const ce = at(abs()),
      /* pattern editor review fix 8: the cursor inside a held note (or at its end) — DELETE steps back into it and trims it */
      held = O.ev.find(x => x[0] < abs() && abs() <= x[0] + (x[2] || 1) && (x[2] || 1) > 1);
    /* FIX BATCH 3 (test drive, 2026-12-22): one position only — BAR and STEP. The old third
       number (beat.16th within the bar) said the same step again in a notation that reads as a
       second bar·step pair, so the line looked like three positions arguing. All four keypad
       writers share this readout shape; none carries the extra number anymore. */
    kpSay(
      read,
      K,
      'BAR ' +
      (K.bar + 1) +
      ' · STEP ' +
      (K.pos + 1) +
      ' — ' +
      ch +
      ' — ' +
      mode +
      /* v1.866 the readout names an anchored note under the cursor — its state is never a guess */
      (ce && kpAnch(p, ce) ? ' — ⚓ STAYS — HOLDS ITS PITCH' : '') +
      (ce && lead && (ce[3] || '').includes('v') ? ' — ⇅ RIDES THE CHORD' : '') +
      /* pattern editor review fix 2: on an unmarked note the readout says what the OTHER WAY key would do to it */
      (ce && !kpAnch(p, ce) && !(lead && (ce[3] || '').includes('v'))
        ? lead && O.auto
          ? ' — THIS NOTE CAN RIDE'
          : ' — THIS NOTE CAN STAY'
        : '') +
      (ce ? ' — ' + kpLenWord(ce[2] || 1).toUpperCase() : '') +
      /* v1.880 the readout names a note's articulation marks too */
      (ce && hstr && typeof ce[3] === 'string' ? (ce[3].includes('c') ? ' — CREEP' : '') + (ce[3].includes('u') ? ' — RUN-UP' : '') : '') +
      (held ? ' — DELETE ' + (K.typed ? 'TRIMS THIS NOTE' : 'TAKES THIS NOTE OUT') : '') +
      /* STAGE 1 (Feature 3): the readout names the ghost set, so the state is visible
         without opening the GHOSTS sheet */
      (typeof vlGhostWant === 'function' && typeof vlGhostRows === 'function'
        ? S.ghOn === false
          ? ' · GHOSTS OFF'
          : ' · GHOSTS: ' +
            (vlGhostRows(p)
              .filter(([k]) => vlGhostWant(p)[k])
              .map(([, l]) => l)
              .join(' · ') || 'NONE')
        : '')
    );
    drawPic();
  };
  /* ---- sound picker ----
     v1.866 (the keypad family port): the drum writer's list, not the blind
     stepper. The old ‹ › control here had the drum lane's raw-field bug in
     its own form: it stepped from S.bassTone / S.strSnd / S.hookTone — the
     RAW fields, unset until the player picks a sound — while the label
     showed sndName (the EFFECTIVE sound, era default included). Nothing
     picked yet: the label said the era's sound, a tap on › landed on the
     list's second entry. The name is a BUTTON now: it names the effective
     sound (sndId) and opens the whole list, every option named, the
     current one lit; picking one applies it (live, if the groove is
     playing from the top bar) and lands back on the keypad. */
  /* Phase 6: the writer's own sound row is gone — the sound picker is the page head's
     normal SOUND ▾ in its fixed spot, the same sheet the tweak page opens. */
  /* v1.846 AUTO ⚓ — the whole part keeps its notes over the chord changes and moves only what would sound wrong
     (autoPin in 50-sequencer.js); gold when on. In the picture a note that stays wears a thin gold ring, a note the
     rule moved a small arrow. ⚓ PIN still pins one note by hand. */
  /* STAYS / RIDES (Wim 2026-12-21, one editor): the whole pattern either STAYS (your notes keep the pitch you typed
     while the chords move, only a note that would clash is nudged — the old AUTO ⚓) or ⇅ RIDES (every note keeps its
     place in the chord and moves with it). One tap flips it; a single note can do the other with the OTHER WAY key.
     Pattern editor review fix 3: the switch itself lives in ONE place — the ALL key on the keypad (the tweak
     page's OVER CHORDS chip is the other) — it no longer also sits here in TOOLS. */
  /* ---- bar jobs + tools ---- */
  const getBar = k =>
      O.ev
        .filter(x => Math.floor(x[0] / 16) === k)
        .map(x => {
          const c = x.slice();
          c[0] -= k * 16;
          return c;
        }),
    putBar = (k, cl) => {
      O.ev = O.ev
        .filter(x => Math.floor(x[0] / 16) !== k)
        .concat(
          (cl || []).map(x => {
            const c = x.slice();
            c[0] += k * 16;
            return c;
          })
        )
        .sort((x, y) => x[0] - y[0]);
    },
    needPrev = () => {
      if (K.bar > 0) return false;
      toast('Write bar 1 first — this works from the bar before.');
      return true;
    };
  /* Sgt. Groove's ghost: an empty bar after a written one gets his
     suggested answer, drawn outlined in the picture until kept */
  if (S.kpLive !== p && K.bar > 0 && !getBar(K.bar).length && getBar(K.bar - 1).length) {
    /* v1.851 not while playing in */
    const prev = getBar(K.bar - 1),
      f = prev[0][1],
      root = bass ? 1 : 0;
    ghostEv = prev.map(x => {
      const cc = x.slice();
      cc[1] = Math.max(0, Math.min(W.max, f + prev[prev.length - 1][1] - x[1]));
      return cc;
    });
    ghostEv[ghostEv.length - 1][1] = root;
  }
  pic.style.height = picH() + 'px'; /* v1.851 now that the ghost is known */
  const ghostRow = ghostEv
    ? row(
        btn(
          '👻 SERGEANT HEARS AN ANSWER — KEEP IT',
          () => {
            snap();
            putBar(K.bar, ghostEv);
            re();
            redraw();
          },
          'gold'
        )
      )
    : null;
  const jobs = row(
    btn('SAME', () => {
      if (needPrev()) return;
      snap();
      putBar(K.bar, getBar(K.bar - 1));
      re();
      redraw();
    }),
    btn('ANSWER', () => {
      if (needPrev()) return;
      const src = getBar(K.bar - 1);
      if (!src.length) return toast('The bar before is empty.');
      snap();
      const f = kOf(src[0]),
        root = bass ? 1 : 0,
        out = src.map(x => kPut(x.slice(), Math.max(0, Math.min(kMax, f + kOf(src[src.length - 1]) - kOf(x)))));
      kPut(out[out.length - 1], root);
      putBar(K.bar, out);
      re();
      redraw();
    }),
    btn('FILL', () => {
      const cur = getBar(K.bar);
      const have = new Set(cur.map(x => x[0])),
        tones = bass ? [1, 5, 4, 5] : [0, 7, 4, 7];
      /* a tool that has nothing to do says so, and leaves no empty step for UNDO (the writers' walk, 2026-12-31) */
      if ([8, 10, 12, 14].every(s => have.has(s))) return toast('The second half of this bar is full already.');
      snap();
      for (let s = 8; s < 16; s += 2)
        if (!have.has(s)) {
          const e = newNote(s, tones[(s / 2) % 4]);
          if (bass) e[5] = 2;
          cur.push(e);
        }
      putBar(K.bar, cur);
      re();
      redraw();
    })
  );
  jobs.classList.add('kpjobs');
  const tools = row(
    btn('DICE', () => {
      snap();
      const root = bass ? 1 : 0,
        out = [];
      let idx = root;
      for (let s = 0; s < 16; s++)
        if (s % 4 === 0 ? Math.random() < 0.9 : Math.random() < 0.34) {
          idx = Math.max(0, Math.min(kMax, idx + [0, 0, 1, -1, 2, -2, 3][Math.floor(Math.random() * 7)]));
          const e = newNote(s, idx);
          if (bass && s % 8 === 0) e[5] = 3;
          out.push(e);
        }
      if (!out.length) out.push(newNote(0, root));
      putBar(K.bar, out);
      re();
      redraw();
    }),
    btn('MIRROR', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      const out = cur.map(x => {
        const c = x.slice();
        c[0] = 16 - (x[0] + (x[2] || 1));
        return c;
      });
      if (JSON.stringify(out.slice().sort((x, y) => x[0] - y[0])) === JSON.stringify(cur.slice().sort((x, y) => x[0] - y[0]))) return toast('This bar reads the same backwards.');
      snap();
      putBar(K.bar, out);
      re();
      redraw();
    }),
    btn('FLIP', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      const f = kOf(cur[0]),
        out = cur.map(x => kPut(x.slice(), Math.max(0, Math.min(kMax, 2 * f - kOf(x)))));
      if (JSON.stringify(out) === JSON.stringify(cur)) return toast('Every note in this bar is the same: nothing to flip.');
      snap();
      putBar(K.bar, out);
      re();
      redraw();
    }),
    /* pattern editor review fix 7: the accent the long-press used to hide, as a plain toggle on the note
       under the cursor (or the one just typed — the cursor sits at its end). One accent in all three
       writers: the hook's 'a' flag, the bass's and the strings' level 3 — VEL_GAIN[3], the 1.15 the
       hook's acc plays at. Off removes the level again (a plain typed note carries none). */
    (() => {
      const tgt = () => {
          const s = abs();
          return at(s) || O.ev.find(x => x[0] < s && s <= x[0] + (x[2] || 1)) || null;
        },
        isAcc = e => (lead ? (e[3] || '').includes('a') : e[5] === 3),
        here = tgt(),
        b = btn('ACCENT', () => {
          const e = tgt();
          if (!e) return toast('Put the cursor on a note first — ACCENT sits on a note.');
          snap();
          if (lead) {
            const f = e[3] || 'h';
            e[3] = f.includes('a') ? f.replace('a', '') : f + 'a';
          } else if (e[5] === 3) delete e[5];
          else e[5] = 3;
          re();
          toast(isAcc(e) ? 'ACCENT on — the note plays loud.' : 'Accent off — the note plays plain.');
          redraw();
        });
      if (here && isAcc(here)) b.classList.add('gold');
      return b;
    })()
  );
  tools.classList.add('kpjobs');
  /* ---- the degree keys: light up with the chord ---- */
  /* WHAT THE KEYS PLAY: counted from the chord of the bar; while a note is to STAY (⚓ held, or NEXT NOTE set to it) from the key itself, so
     they are the scale and hold still under your fingers while the chords go by (Wim 2026-12-24). CH[0] is the key's own chord, in every scale */
  /* 2026-12-25 (Wim: yes): with ALL NOTES on STAYS too. There the hook's held key is the exception that RIDES, so it shows the chord's keys */
  const other = () => !!(K.shift || K.arm),
    staying = () => (O.auto ? !(lead && other()) : other()),
    keyCi = () => (staying() ? 0 : ci()),
    heldPc = e => {
      const wc = wcOf({ wc: e[KP_WC[p]] });
      try {
        return bass
          ? e[1] === BLEAD
            ? null
            : mineBassPc(e[1], wc)
          : hstr
            ? e[7]
              ? ((hookBtPitch(e[7], wc, 76) % 12) + 12) % 12
              : null
            : ((hookCPitch({ c: e[1], sd: e[4], bt: e[6] }, wc) % 12) + 12) % 12;
      } catch (x) {
        return null;
      }
    };
  let c = keyCi(),
    paintedFor = null,
    chordPcs = [],
    sus = false,
    stepLen = null,
    stepLenLab = () => '';
  const mainIdx = bass ? [1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6, 7] /* R..R↑, like the bass */,
    /* v1.827 labels say what the key plays. v1.833: the hook's keys are the bass's R 2 3 4 5 6 7 ladder;
       v1.843: the strings' too, counted from the chord (they counted from the key before) */
    degWord = bass
      ? i => BLADN[BLAD[i]]
      : i => HK_DEG[i % 7] + '↑'.repeat(Math.floor(i / 7)) /* the bass's way */,
    noteName = i => {
      try {
        return bass ? nn(mineBassPc(i, c)) : nn(((hookBtPitch(hkBt(i), c, hstr ? 76 : 50) % 12) + 12) % 12);
      } catch (x) {
        return '';
      }
    },
    isTone = i => {
      try {
        return bass ? chordPcs.includes(mineBassPc(i, c)) : (i % 7) % 2 === 0;
      } catch (x) {
        return false;
      }
    };
  const keys = el('div', 'kpkeys nnfirst'); /* STAYS / RIDES, one editor: the note's name big, its place in the chord small */
  /* v1.834 SUS CHORDS (Wim): a sus4 chord has no third — its own note there is the 4th. The 3 key plays that 4th
     and says so; the 4 key would play the very same note, so it dims (still works, marked SAME). */
  const keyPc = i => {
      try {
        return bass ? mineBassPc(i, c) : ((hookBtPitch(hkBt(i), c) % 12) + 12) % 12;
      } catch (x) {
        return null;
      }
    },
    is3 = i => (bass ? BLAD[i] === '3' : i % 7 === 2),
    is4 = i => (bass ? BLAD[i] === '4' : i % 7 === 3),
    is6 = i => (bass ? BLAD[i] === '6' : i % 7 === 5),
    is7 = i => (bass ? BLADN[BLAD[i]] === '7' : i % 7 === 6),
    /* 2026-12-23 (Wim: yes): a chord whose fourth note is a 6 (6/9, a softened dominant) has no 7: the 7 key plays that same 6. The 6 is then
       the chord's own note and lights as one, the 7 dims; where the chord is a plain triad the 7 falls on the root and dims too */
    key6 = i => (bass ? BLAD.indexOf('6') : i - 1),
    keyR = i => (bass ? BLAD.indexOf('0') : i - 6),
    dup = i =>
      (sus && is4(i) && keyPc(i) === keyPc(bass ? BLAD.indexOf('3') : i - 1)) ||
      (is7(i) && keyPc(i) != null && (keyPc(i) === keyPc(key6(i)) || keyPc(i) === keyPc(keyR(i)))),
    own6 = i => is6(i) && chordPcs.includes(keyPc(i)),
    word = i => {
      const w0 = degWord(i);
      return sus && is3(i) ? w0.replace('3', '4') : w0;
    };
  let paintPin = null;
  const paintKey = k => {
      const i = +k.dataset.k,
        pc = keyPc(i),
        st = staying(),
        colour = st
          ? pc != null && !chordPcs.includes(pc) /* the scale's keys: solid is what fits the chord sounding now */
          : (bass ? ['2', '4', '6'].includes(BLAD[i]) : [1, 3, 5].includes(i % 7)) && !own6(i),
        /* v1.851 a colour key that would rub over this chord (a half step above a chord note) is dashed */
        rubK = colour && !(sus && is3(i)) && pc != null && chordPcs.includes((pc + 11) % 12) && !chordPcs.includes(pc),
        cls = (!st && dup(i) ? ' dup' : !st && ((sus && is3(i)) || own6(i)) ? ' ct' : rubK ? ' col rub' : colour ? ' col' : st || isTone(i) ? ' ct' : '') + (st ? ' stay' : '');
      k.className = 'kpkey' + (k._slim ? ' slim' : '') + cls + (k.classList.contains('here') ? ' here' : '');
      k.firstChild.textContent = word(i);
      k.lastChild.textContent = !st && dup(i) ? 'SAME' : noteName(i);
    },
    /* the same buttons get their new names: a rebuild of the page at every bar line was the flicker while playing in */
    paintKeys = () => {
      c = keyCi();
      const sound = ci(),
        now = [c, sound, staying(), S.key, S.scale].join();
      if (now !== paintedFor) {
        paintedFor = now;
        chordPcs = CH[sound].t.map(t => (S.key + CH[sound].off + t) % 12);
        sus = CH[c].t[1] === 5;
        [...keys.children, ...slimRow.children].forEach(k => k.dataset.k != null && paintKey(k));
      }
      if (paintPin) paintPin();
    };
  const mkKey = (i, slim) => {
    const k = el('button', 'kpkey');
    k._slim = slim;
    k.append(el('b', '', ''), el('small', '', ''));
    k.dataset.k = i;
    k.style.setProperty('--c', COL[p]);
    let fired = false;
    k.addEventListener('pointerdown', () => {
      fired = false;
      if (kpJam(p)) {
        /* PLAY ALONG (Wim 2026-12-21): while the groove plays and ● PLAY IN is off, a key only sounds — over the chord
           under the playhead — and writes nothing. Stopped, the keys write step by step; recording, at the playhead. */
        fired = true;
        /* fix batch 2 (2026-12-22): the readout has always said this, but a tap that lands nothing still
           reads as a dead key — so the first play-along tap of a playing stretch says it out loud, at the
           tap itself. alongTick re-arms the line when the transport stops or PLAY IN takes over. */
        if (!K.alongSaid) {
          K.alongSaid = true;
          const along =
            'Just playing: the keys only sound. ' +
            'Tap ● PLAY IN and they write.';
          sgtSay(along);
          toast(along, 'keys'); /* his row is hidden in the writer */
        }
        try {
          const st = mineLiveStep();
          W.play(newNote(0, i), st == null ? ci() : mineCi(p, Math.floor(st / 16), st % 16));
        } catch (x) {
          quiet(x);
        }
        return;
      }
      if (kpTime(p)) {
        /* v1.851 PLAY IN: the note lands on the step under the playhead, now, and its length is how long you hold */
        fired = true;
        ensureAudio();
        const st0 = mineLiveStep(),
          st = st0 == null ? null : st0 % kpLen(O);
        if (st == null) {
          try {
            W.play(newNote(0, i), ci());
          } catch (x) {
            quiet(x);
          }
          return;
        }
        K.bar = Math.floor(st / 16);
        K.pos = st % 16;
        const e = writeNote(i, false, true);
        S.kpHeld = { e, t: ctx.currentTime, O, W };
        return;
      }
      /* pattern editor review fix 7: no long-press accent any more (hold gestures are dropped, and in
         PLAY IN a hold means length) — a tap writes a plain note; the accent lives on the ACCENT
         toggle in TOOLS, on the note under the cursor */
    });
    k.addEventListener('pointerup', () => {
      if (!fired) writeNote(i, false);
      fired = false;
    });
    return k;
  };
  mainIdx.forEach(i => keys.append(mkKey(i, false)));
  /* 2026-12-25 (Wim: "why are 3 note buttons smaller than the rest?"): the notes outside R to R↑ are a third row of the same keys, with THIS NOTE as its fourth.
     What you set once or on one note (ALL NOTES, CREEP, RUN-UP) lives under TOOLS. Only a very short phone keeps this row there */
  const KP_SMALL = window.innerHeight < 620,
    slimRow = KP_SMALL ? el('div', 'kpkeys nnfirst') : keys;
  (bass ? [0, 9, 10] : [8, 9, 11]).forEach(i => slimRow.append(mkKey(i, false)));
  {
    /* THE PIN — the editor's one pin (Wim, 2026-12-14): an anchored note
       holds its home pitch while the chords move. Tap with a note under
       the cursor to pin/unpin it, or tap on an empty step to arm the
       next note you type. */
    const isAnch = e => (bass ? !!e[7] : hstr ? !!e[8] : (e[3] || '').includes('k')),
      isRide = e => lead && (e[3] || '').includes('v'),
      /* STAYS / RIDES per note (the hook): in a STAYS pattern this key lets one note ride (⇅); in a RIDES pattern it
         makes one note stay (the old pin). Bass and strings keep the stay-one-note key. */
      rideKey = lead && !!O.auto,
      pinBtn = el('button', 'kpkey kpsw kppin');
    const liveNow = kpTime(p);
    /* pattern editor review fix 2: one symbol per pattern (⇅ in a STAYS pattern, ⚓ in a RIDES one — the
       symbol is what the note becomes) and ONE word, OTHER WAY; the readout says what it does. While
       recording the key is a hold-shift — the start toast says so (fix 4). */
    /* two switches that read the same way (2026-12-24, they were the ⚓ OTHER WAY and ALL ⇅): THIS NOTE stays or rides, ALL stay or ride */
    pinBtn.append(el('b', '', ''), el('small', '', ''));
    paintPin = () => {
      const here = at(abs()),
        other = K.arm || (here && (rideKey ? isRide(here) : isAnch(here)));
      pinBtn.firstChild.textContent = liveNow ? 'HOLD' : K.arm || !here ? 'NEXT NOTE' : 'THIS NOTE';
      pinBtn.lastChild.textContent = liveNow || other ? (rideKey ? 'RIDES' : '⚓ STAYS') : O.auto ? 'STAYS' : 'RIDES';
      pinBtn.classList.toggle('ct', !!(K.shift || (!liveNow && other)));
      pinBtn.classList.toggle('cream', !!other && !rideKey); /* STAYS is cream wherever it is said */
    };
    /* HOLD IT AND PLAY (Wim 2026-12-24: "press and hold anchor while live playing notes?"): with this key down every note you play does the
       other thing. The press lives on K and ends on the finger's own release anywhere on the screen: the keys are rebuilt at a new bar,
       under the finger that holds this one. A short tap without a note is still the switch for one note (not IN TIME, there it only holds). */
    if (liveNow) pinBtn.classList.add('kpshift');
    pinBtn.addEventListener('pointerdown', ev => {
      K.shift = ev.pointerId + 1 || 1;
      K.shiftUsed = 0;
      paintKeys();
    });
    pinBtn.addEventListener('click', () => {
      if (liveNow || K.shiftUsed) return; /* it was held, not tapped */
      const e = at(abs());
      if (e && rideKey) {
        snap();
        e[3] = isRide(e) ? (e[3] || '').replace('v', '') : (e[3] || 'h').replace('k', '') + 'v';
        re();
        toast(isRide(e) ? '⇅ This note rides — it moves with the chord.' : 'This note stays with the rest again.');
      } else if (e) {
        snap();
        if (bass) e[7] = e[7] ? 0 : 1;
        else if (hstr) {
          /* a pinned string note needs its key name: an older note gets one first */
          if (!e[7]) kpStrSet(e, kpStrOf(e, ci()), ci());
          e[8] = e[8] ? 0 : 1;
        }
        else e[3] = isAnch(e) ? (e[3] || '').replace('k', '') : (e[3] || 'h') + 'k';
        re();
        toast(
          isAnch(e) ? '⚓ This note stays — it keeps its pitch while the chords move.' : 'This note rides with the rest again.'
        );
      } else {
        K.arm = !K.arm;
        toast(
          K.arm
            ? rideKey
              ? '⇅ Armed — the next note you type rides.'
              : '⚓ Armed — the next note you type stays.'
            : 'Disarmed.'
        );
      }
      redraw();
    });
    slimRow.append(pinBtn);
  }
  /* ---- set once, or on the one note you tapped: under TOOLS ---- */
  const allBtn = () => {
      const b = btn('ALL NOTES: ' + (O.auto ? 'STAY' : 'RIDE'), () => {
        snap();
        O.auto = O.auto ? 0 : 1;
        re();
        kpBack(p);
        toast(
          O.auto
            ? 'ALL NOTES STAY: they keep their pitch while the chords move; only a note that would clash is nudged.'
            : 'ALL NOTES RIDE: every note moves with the chord.'
        );
      });
      b.classList.add('kpall');
      return b;
    },
    /* v1.880 CREEP / RUN-UP: articulation marks on the note under the cursor (strings only). CREEP lifts the note's own last stretch a half step and comes
       home; RUN-UP climbs four half steps into the note. Flag letters at ev[3] ('c' / 'u'), like the hook's */
    mkTog = (lab, flag, onMsg, offMsg) => {
      const here = at(abs()),
        on = here && typeof here[3] === 'string' && here[3].includes(flag),
        b = btn(lab + (on ? ': ON' : ''), () => {
          const e = at(abs());
          if (!e) return toast('Put the cursor on a note first: the mark sits on a note.');
          snap();
          const f = typeof e[3] === 'string' ? e[3] : '';
          e[3] = f.includes(flag) ? f.replace(flag, '') : f + flag;
          if (!e[3]) delete e[3];
          re();
          kpBack(p);
          toast(e[3] && e[3].includes(flag) ? onMsg : offMsg);
        });
      if (on) b.classList.add('gold');
      return b;
    },
    marks = () =>
      hstr
        ? [
            mkTog('CREEP', 'c', 'CREEP on: the note’s last stretch lifts a half step, then comes home.', 'Creep off.'),
            mkTog('RUN-UP', 'u', 'RUN-UP on: four half steps climb into this note.', 'Run-up off.')
          ]
        : [];
  paintKeys();
  KP_PAINT = () => {
    if (!document.body.contains(pic)) return;
    paintKeys();
    kpLight();
  };
  let kpLiveRef = null;
  {
    /* v1.851 ● PLAY IN (back, on the keypad itself): the groove plays and the keys write where the playhead is —
       counted from the chord under it, the length how long you hold. Every round adds to what is there (overdub),
       UNDO takes back a note at a time. Tap again to stop writing; the groove keeps playing. */
    const on = S.kpLive === p,
      /* pattern editor review fix 4: while recording the button is a bright solid red ■ STOP
         (the old dark red + blink read as disabled) */
      liveBtn = el('button', 'kpliv' + (on ? ' live' : ''), '● PLAY IN' /* red while it records; STOP is the top bar's word */);
    kpLiveRef = liveBtn;
    liveBtn.addEventListener('click', () => {
      ensureAudio();
      S.kpLive = on ? null : p;
      K.typed = K.full = 0;
      K.shift = false;
      if (S.kpLive && !S.playing) start();
      toast(
        S.kpLive && S.kpStep
          ? 'Recording step by step · tap a step, then the keys'
          : S.kpLive
          ? 'Recording · hold ' + (lead && O.auto ? 'RIDES' : '⚓') + ' and play: those notes ' + (lead && O.auto ? 'ride' : 'stay')
          : S.playing ? 'Play in off: the keys only sound.' : 'Play in off: the keys write step by step.',
        S.kpLive ? 'keys' : undefined
      );
      redraw();
    });
    /* PLAY IN goes in the footer now (Wim 2026-12-21: make it obvious) */
  }
  if (kpTime(p)) {
    /* the playhead drives the cursor; at a new chord the same keys get their new names, nothing is rebuilt */
    let lastSt = -1;
    const tick = () => {
      if (!document.body.contains(pic) || !kpTime(p)) return;
      const st0 = mineLiveStep(),
        st = st0 == null ? null : st0 % kpLen(O);
      if (st != null && st !== lastSt) {
        lastSt = st;
        const bar = Math.floor(st / 16);
        K.bar = bar;
        K.pos = st % 16;
        paintKeys();
        kpLight(); /* draws the picture too */
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* pattern editor review fix 1: the play-along state follows the transport — when the groove starts or
     stops under an open keypad, the readout and the keys' outline change with it, not on the next edit */
  {
    let lastAlong = kpJam(p);
    const alongTick = () => {
      if (!document.body.contains(pic)) return;
      const a = kpJam(p);
      if (a !== lastAlong) {
        lastAlong = a;
        if (!S.playing) K.alongSaid = false; /* fix batch 2: a new playing stretch may say the play-along line again */
        kpLight();
      }
      requestAnimationFrame(alongTick);
    };
    requestAnimationFrame(alongTick);
  }
  /* ---- step actions ---- */
  const acts = el('div', 'kpacts');
  const mkAct = (label, fn) => {
    const k = el('button', 'kpact', label);
    k.addEventListener('click', fn);
    return k;
  };
  /* pattern editor review fix 8: REST shows its size (it steps by the NEW length); fix 6: on a small
     phone the NEW chip shortens to ♬ 16TH so it stays on one line */
  const lenShort = n => ({ 1: '16TH', 2: '8TH', 4: 'BEAT', 8: '2 BEATS', 16: 'BAR' })[n] || n + '/16',
    newLab = () => (KP_SM ? '♬ ' : 'NEW: ') + lenShort(K.len),
    restBtn = mkAct('REST ' + lenShort(K.len), () => advance(K.len || 1));
  acts.append(
    restBtn,
    mkAct('LONGER', () => {
      const s = abs(),
        e = at(s) || O.ev.filter(q => q[0] < s).sort((a, b) => b[0] - a[0])[0];
      if (!e) return toast('Type a note first.');
      const LENS = [1, 2, 4, 8, 16],
        nx = O.ev.filter(q => q[0] > e[0]).reduce((a, q) => Math.min(a, q[0]), 64),
        room = nx - e[0],
        cur = e[2] || 1;
      let nl = LENS.find(n => n > cur && n <= room);
      if (nl == null) nl = 1;
      snap();
      e[2] = nl;
      re();
      /* the note just typed (behind the cursor): the cursor moves to its end, so typing carries on after it */
      if (e[0] < s) {
        const end = Math.min(kpLen(O) - 1, e[0] + nl);
        if (Math.floor(end / 16) !== K.bar) {
          K.bar = Math.floor(end / 16);
          K.pos = end % 16;
          redraw();
        } else K.pos = end % 16;
      }
      drawPic();
      kpLight();
      toast(nl === 1 && cur > 1 ? 'Back to a 16th (the next note is in the way of longer).' : 'Now ' + kpLenWord(nl) + '.');
    }),
    /* NOTE LENGTH (Wim 2026-12-21): NEW sets the length the next notes get (tap to step through), LONGER steps the note
       under the cursor — or the one just typed before it — through the same lengths. No dragging in the picture. */
    (() => {
      const LENS = [1, 2, 4, 8, 16],
        b2 = mkAct(newLab(), () => {
          K.len = LENS[(LENS.indexOf(K.len) + 1) % LENS.length];
          b2.textContent = newLab();
          restBtn.textContent = 'REST ' + lenShort(K.len); /* REST steps by the NEW length — its label follows */
          toast('New notes: ' + kpLenWord(K.len) + ' each.');
        });
      b2.classList.add('kplen');
      return b2;
    })(),
    mkAct('DELETE', () => {
      if (K.full) {
        K.full = K.typed = 0;
        K.pos = 15;
      }
      if (kpDelHere(O, K, snap, re, redraw)) return;
      if (K.pos === 0 && K.bar === 0) return;
      if (K.pos > 0) K.pos--;
      else {
        K.bar--;
        K.pos = 15;
      }
      const s = abs(),
        e = at(s),
        span = O.ev.find(x => x[0] < s && s < x[0] + (x[2] || 1));
      if (e || span) {
        snap();
        if (e) O.ev = O.ev.filter(x => x !== e);
        else span[2] = s - span[0];
        re();
      }
      redraw();
    })
  );
  /* ---- borrow / tap-in / mood (the ⋯ menu's extras) ---- */
  const rootIdx = bass ? 1 : 0;
  const borrowSheet = () => {
    sheet(b2 => {
      b2.append(
        el('h2', '', 'BORROW A RHYTHM'),
        el(
          'p',
          '',
          'Take the steps of another part’s bar ' + (K.bar + 1) + ' — the notes land on your root, ready to re-pitch.'
        )
      );
      ['bass', 'lead', 'hstr', 'chank', 'drums', 'perc']
        .filter(q => q !== p)
        .forEach(q => {
          let ns = [];
          try {
            ns = rollNotes(q).filter(n => Math.floor(n.s / 16) === K.bar);
          } catch (x) {
            quiet(x);
          }
          if (!ns.length) return;
          b2.append(
            row(
              btn((BAND_FACE[q] ? '' : '') + q.toUpperCase() + ' — ' + ns.length + ' NOTES', () => {
                snap();
                const seen = new Set(),
                  evs = [];
                ns.forEach(n => {
                  const st = n.s - K.bar * 16;
                  if (seen.has(st)) return;
                  seen.add(st);
                  evs.push(
                    newNote(st, rootIdx, bass ? Math.max(1, Math.min(8, n.len || 1)) : Math.max(1, n.len || (hstr ? 2 : 1)))
                  );
                });
                putBar(K.bar, evs);
                re();
                mineSheet(p, 'write');
                toast('Borrowed the rhythm — now make it yours.');
              })
            )
          );
        });
      b2.append(row(btn('BACK', () => mineSheet(p, 'write'), 'gold')));
    });
  };
  const tapSheet = () => {
    const taps = new Set();
    sheet(b2 => {
      const cnt = el('p', 'minehint', '0 notes tapped');
      const pad = btn('TAP', () => {
        if (!S.playing) return toast('Press play first — then tap along with the groove.');
        let st = -1;
        try {
          st = stepNow();
        } catch (x) {
          quiet(x);
        }
        if (st < 0 || st >= 64) return;
        taps.add(st);
        cnt.textContent = taps.size + ' notes tapped — they land on your root.';
      });
      pad.style.minHeight = '170px';
      pad.style.fontSize = '26px';
      b2.append(
        el('h2', '', 'TAP IT IN'),
        el(
          'p',
          '',
          'The groove plays; tap the big pad on the steps where this part should speak. The notes land on the root — re-pitch them with the keys after.'
        ),
        pad,
        cnt,
        row(
          btn('CANCEL', () => mineSheet(p, 'write')),
          btn(
            'PUT THEM IN',
            () => {
              if (!taps.size) return toast('Nothing tapped yet.');
              snap();
              taps.forEach(st => {
                O.ev = O.ev.filter(e => e[0] !== st && !(e[0] < st && st < e[0] + (e[2] || 1)));
                O.ev.push(newNote(st, rootIdx));
              });
              O.ev.sort((x, y) => x[0] - y[0]);
              re();
              mineSheet(p, 'write');
            },
            'gold'
          )
        )
      );
    });
  };
  const moodSheet = () => {
    sheet(b2 => {
      const rng = el('input');
      rng.type = 'range';
      rng.min = -50;
      rng.max = 50;
      rng.value = 0;
      rng.style.width = '100%';
      b2.append(
        el('h2', '', 'MOOD'),
        el(
          'p',
          '',
          'CALM makes this pattern shorter and softer, WILD makes it longer and louder. It only ever rewrites this pattern’s own notes — never the mix, the feel or the other parts.'
        ),
        el('p', 'minehint', 'CALM ⟷ WILD'),
        rng,
        row(
          btn('BACK', () => mineSheet(p, 'write')),
          btn(
            'APPLY',
            () => {
              const f = +rng.value / 50;
              if (!f) return mineSheet(p, 'write');
              snap();
              O.ev.forEach(e => {
                e[2] = Math.max(1, Math.min(16, Math.round((e[2] || 1) * (1 + f * 0.6))));
                if (bass && e[5] != null) e[5] = Math.max(0, Math.min(4, e[5] + (f > 0 ? 1 : -1)));
                if (!bass && !hstr) {
                  const fl = e[3] || 'h';
                  e[3] = f > 0 ? (fl.includes('a') ? fl : fl + 'a') : fl.replace('a', '');
                }
              });
              re();
              mineSheet(p, 'write');
              toast(f > 0 ? 'Wilder — longer and louder.' : 'Calmer — shorter and softer.');
            },
            'gold'
          )
        )
      );
    });
  };
  /* ---- footer: TOOLS · DONE (v1.855 CALM KEYPAD, Wim's chosen five) ----
     The keypad front used to show ~30 controls at once. Now the front keeps what you touch while
     writing a line — the degree keys, ⚓ PIN, ● PLAY IN, the step acts and DONE — and everything
     else lives ONE tap away in the TOOLS sheet: the sound row, the Sergeant's ghost KEEP, the bar
     jobs, DICE/MIRROR/FLIP, BORROW A RHYTHM, TAP IT IN, MOOD, UNDO, HUM IT, MAGIC, the full grid
     and the clears. Nothing was removed: the old ⋯ menu folds into this same sheet, so every tool
     is in exactly one place. A job tapped in the sheet applies and lands back on the keypad. */
  const undoBtn = btn('↩ UNDO', () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      const [was, fwd] = kpUndone(O, j, O.ev); /* a step of the length button gives the length back too */
      R.push(fwd);
      O.ev = was;
      if (K.bar >= (O.rep || 4)) K.bar %= O.rep || 4;
      re();
      redraw();
    }),
    humBtn = p === 'bass' || p === 'lead' ? btn('HUM IT', () => humSheet(p)) : null,
    magicBtn = btn('MAGIC', () => {
      if (!O.ev || !O.ev.length) return toast('Write a few notes first.');
      snap();
      O.ev = O.ev.map(e => {
        if (Math.random() >= 0.2) return e;
        const cc = e.slice();
        cc[1] = Math.max(0, Math.min(W.max, e[1] + (Math.random() < 0.5 ? -1 : 1)));
        return cc;
      });
      re();
      redraw();
      toast('✨ Magic variation applied. UNDO goes back.');
    });
  /* STAGE 1 GHOST NOTES (Feature 3): whose real notes show under yours in the picture —
     one shared alpha, each part in its own colour; drums and percussion never ghost */
  const ghostSheet = () => {
    sheet(b2 => {
      const want = typeof vlGhostWant === 'function' ? vlGhostWant(p) : {};
      b2.append(
        el('h2', '', 'GHOST NOTES'),
        el(
          'p',
          '',
          'The other parts’ real notes, drawn under yours in their own colours — so you can write against what the band actually plays. They are the played notes, not the card’s sketch.'
        ),
        row(
          btn('GHOSTS ' + (S.ghOn === false ? 'OFF' : 'ON'), () => {
            S.ghOn = S.ghOn === false ? true : false;
            saveSoon();
            drawPic();
            ghostSheet();
          }, 'gold')
        ),
        /* the design's one-tap presets: the floor only, the two leads, all of them */
        row(
          btn('THE FLOOR', () => {
            S.ghParts = Object.fromEntries((typeof vlGhostRows === 'function' ? vlGhostRows(p) : []).map(([k]) => [k, ['bass', 'keys', 'chank'].includes(k) ? 1 : 0]));
            S.ghOn = true;
            saveSoon();
            drawPic();
            ghostSheet();
          }),
          btn('THE TWO LEADS', () => {
            S.ghParts = Object.fromEntries((typeof vlGhostRows === 'function' ? vlGhostRows(p) : []).map(([k]) => [k, ['lead', 'leadA', 'leadB', 'hstr'].includes(k) ? 1 : 0]));
            S.ghOn = true;
            saveSoon();
            drawPic();
            ghostSheet();
          }),
          btn('ALL', () => {
            S.ghParts = Object.fromEntries((typeof vlGhostRows === 'function' ? vlGhostRows(p) : []).map(([k]) => [k, 1]));
            S.ghOn = true;
            saveSoon();
            drawPic();
            ghostSheet();
          })
        )
      );
      (typeof vlGhostRows === 'function' ? vlGhostRows(p) : []).forEach(([key, label]) => {
        const on = !!want[key];
        b2.append(
          row(
            btn(label + (on ? ' · SHOWN' : ' · HIDDEN'), () => {
              S.ghParts = { ...want, [key]: on ? 0 : 1 };
              saveSoon();
              drawPic();
              ghostSheet();
            })
          )
        );
      });
      b2.append(row(btn('BACK TO THE KEYPAD', () => mineSheet(p, 'write'), 'gold')));
    });
  };
  const newHookSheet = () =>
    sheet(b3 => {
      b3.append(
        el('h2', '', 'A NEW HOOK'),
        el('p', '', 'Start the hook again: from the top notes of your chords, from one pushed note, or as an arp.'),
        row(btn('✨ FROM THE CHORDS', () => mineStart('lead', 'top')), btn('✨ ONE NOTE', () => mineStart('lead', 'one'))),
        row(
          btn('🎛 ARP DESIGNER', () => {
            S.mineArp = true;
            S.mineNew = false;
            mineSheet('lead', 'write');
          })
        ),
        row(btn('BACK TO THE KEYPAD', () => mineSheet('lead', 'write'), 'gold'))
      );
    });
  const A = { O, snap, re, getBar, putBar, U, R, get: () => O.ev, set: x => (O.ev = x), wipe: () => (O.ev = []) };
  const toolsSheet = () => {
    const [dice, mirror, flip, accent] = [...tools.children];
    kpToolPage(
      p,
      K,
      [
        ['BAR ' + (K.bar + 1), [...jobs.children, dice, mirror, flip, ...kpBarBtns(p, K, A)]],
        ['THE NOTES', [accent, ...marks(), btn('TAP IT IN', tapSheet), btn('BORROW', borrowSheet)]],
        [
          'THE WHOLE PATTERN',
          [
            allBtn(),
            btn('MOOD', moodSheet),
            magicBtn,
            btn('GHOSTS' + (S.ghOn === false ? ' OFF' : ''), ghostSheet),
            humBtn,
            p === 'lead' ? btn('NEW HOOK', newHookSheet) : null,
            kpGridBtn(p),
            ...kpAllBtns(p, A)
          ]
        ]
      ],
      /* very short phones: the slim row (OTHER WAY, ALL, the marks) and its legend live here; the Sergeant's waiting answer on top */
      [...(KP_SMALL ? [kpleg, slimRow] : []), ...(ghostRow ? [ghostRow] : [])]
    );
  };
  /* Phase 6: the writer's foot row is gone — UNDO · SOLO · TOOLS · KNOBS live on the
     walk's bottom bar. A waiting ghost suggestion still says so on the TOOLS button
     (the bar reads toolsLabel), so moving it behind the tap hides nothing. */
  MINE_BAR = {
    p,
    undo: () => undoBtn.click(),
    tools: toolsSheet,
    toolsLabel: ghostEv ? 'TOOLS · 👻' : 'TOOLS',
    done: () => kpDone(p, O)
  };
  /* RECORDING: the step row is IN TIME · STEP and the delete key. HOLD TO DELETE (Wim 2026-12-21, and 2026-12-24: "live overdub also needs
     a hold to delete notes"): every note the playhead passes while you hold it is gone, one UNDO brings the whole hold back. In STEP a
     tap takes out the note you are on (or the one just written), a hold does the same as IN TIME. */
  if (S.kpLive === p) {
    const step = !!S.kpStep,
      [, longKey, lenKey, delKey] = [...acts.children],
      way = (label, v) => {
        const k = mkAct(label, () => {
          if (!!S.kpStep === v) return;
          S.kpStep = v ? 1 : 0;
          K.typed = K.full = 0;
          redraw();
          toast(v ? 'STEP: tap a step in the picture, the keys write there.' : 'IN TIME: the keys write where the groove is.', 'keys');
        });
        k.classList.add('kpway');
        if (step === v) k.classList.add('on');
        return k;
      },
      er = el('button', 'kpact kperase' + (step ? ' half' : ''));
    er.append(el('b', '', step ? 'DELETE' : 'HOLD TO DELETE'), ...(step ? [el('small', '', 'OR HOLD')] : []));
    acts.textContent = '';
    let held = false,
      last = -1,
      snapped = false,
      t = 0;
    const T = kpLen(O),
      wipe = () => {
        if (!held || !document.body.contains(pic)) return;
        const st0 = mineLiveStep();
        if (st0 != null && st0 % T !== last) {
          const st = st0 % T,
            /* a slow phone can skip a step between two looks: take the skipped ones too, never across a jump of the loop */
            from = last >= 0 && st > last && st - last < 5 ? last + 1 : st,
            gone = O.ev.filter(q => q[0] >= from && q[0] <= st);
          last = st;
          if (gone.length) {
            if (!snapped) snap();
            snapped = true;
            O.ev = O.ev.filter(q => !gone.includes(q));
            re();
            drawPic();
          }
        }
        requestAnimationFrame(wipe);
      },
      on = () => {
        held = true;
        snapped = false;
        last = -1;
        S.kpErase = p;
        er.classList.add('on');
        wipe();
      },
      off = () => {
        clearTimeout(t);
        t = 0;
        held = false;
        S.kpErase = null;
        er.classList.remove('on');
      };
    er.addEventListener('pointerdown', () => (step ? (t = setTimeout(on, 350)) : on()));
    er.addEventListener('pointerup', () => {
      const tap = step && !held && t;
      off();
      if (tap) delKey.click();
    });
    er.addEventListener('pointerleave', off);
    er.addEventListener('pointercancel', off);
    er.addEventListener('contextmenu', ev => ev.preventDefault());
    if (step) {
      /* one seat, two uses: on a note you tapped it makes that note LONGER, else it is the length of the next ones */
      const onNote = () => !K.typed && !K.full && !!at(abs());
      stepLenLab = () => (onNote() ? 'LONGER' : newLab());
      stepLen = mkAct(stepLenLab(), () => {
        (onNote() ? longKey : lenKey).click();
        stepLen.textContent = stepLenLab();
      });
      stepLen.classList.add('kplen');
    }
    acts.append(way('IN TIME', false), way('STEP', true), ...(step ? [stepLen] : []), er);
  }
  /* ---- assemble ---- */
  /* UI audit Phase 4: the key shapes' legend — colour is never the only carrier */
  const kpleg = el('div', 'kplegend');
  kpleg.style.setProperty('--c', COL[p]);
  kpleg.innerHTML = '<span><i></i>FITS</span><span class="col"><i></i>COLOUR</span><span class="rub"><i></i>RUBS</span><span class="stay"><i></i>STAYS</span>';
  /* Phase 6: PLAY IN shares the readout's row (in the sheet it sat in the foot
     beside TOOLS and DONE; the bottom bar holds those two now, and the page is
     shorter than the sheet was — the row is the compaction that pays for it).
     On a short phone (<=700px) the slim row and its legend move under TOOLS:
     they are per-note tools, and the keys need the room (see toolsSheet). */
  const navRow = kpNavRow(p, O, K, W, read, ch => (ch ? redraw() : kpLight()), null, kpLiveRef);
  b.append(pic, navRow, keys, ...(KP_SMALL ? [] : [kpleg]), acts);
  kpGrowPic(pic, () => drawPic()); /* the picture takes the page's free height (2026-12-20) */
  requestAnimationFrame(drawPic);
  kpHint(p); /* v1.843 Sgt. Groove says once what →, ⚓ and POP NOTE do */
  kpLight();
}

/* ================= THE DRUM KEYPAD (drums + perc) =================
   Same typer, sound keys instead of degree keys: one key per lane.
   ON OR OFF (Wim, 2026-12-23: "when there is a note present it should go to note off instead of lighter note first", "it shouldn't auto
   jump"): a tap puts a full hit, a tap on a hit takes it away, HOLD makes it softer (full, plain, ghost, full). The cursor stays where it
   is, so kick + hat + clap are three taps on one step; ‹ › move on.
   The picture is the lane grid — a hit's brightness IS its loudness.
   The writer opens under the app's top bar (v1.866), so the app's own
   PLAY/STOP runs the groove while you write; the playhead walks the
   picture while it plays. Tapping the picture jumps the cursor to
   that step and ‹ › walk it step by step across the bars (navigation
   only, they never write). */
function drumKeypadWrite(b, p, O, W) {
  kpWriteOut(O, W);
  const K = kpCur(p),
    lanes = W.rows.map(x => x[0]),
    lname = Object.fromEntries(W.rows);
  O.rows = O.rows || {};
  lanes.forEach(l => (O.rows[l] = O.rows[l] || []));
  if (MINE_UNDO.o !== O) MINE_UNDO = { o: O, st: [] };
  if (KP_REDO.o !== O) KP_REDO = { o: O, st: [] };
  const U = MINE_UNDO.st,
    R = KP_REDO.st,
    snap = () => {
      U.push(JSON.stringify(O.rows));
      if (U.length > 40) U.shift();
      R.length = 0; /* v1.866 (elevation): any fresh edit empties the redo stack */
    },
    re = () => {
      kpTile(O);
      W.store();
      W.apply(O);
    },
    redraw = () => mineSheet(p, 'write'),
    abs = () => K.bar * 16 + K.pos;
  /* `soft`: the hold. `at`: a step tapped in the picture, the cursor goes there */
  const hit = (lane, soft, at) => {
    if (at != null) K.pos = at;
    K.tapAt = 0;
    const s = abs(),
      old = O.rows[lane].find(e => e[0] === s);
    S.mineRow = lane;
    snap();
    let now = null; /* the level it ends on, null = gone */
    if (old && soft) now = old[1] = old[1] >= 2 ? 1 : old[1] === 1 ? 0 : 2;
    else {
      O.rows[lane] = O.rows[lane].filter(e => e[0] !== s);
      if (!old) {
        now = soft ? 1 : 2;
        O.rows[lane].push([s, now, 1]);
        O.rows[lane].sort((x, y) => x[0] - y[0]);
      }
    }
    re();
    if (ctx && now != null)
      try {
        W.play([s, now], 0);
      } catch (x) {
        quiet(x);
      }
    drawPic();
    drawRead();
  };
  /* ---- picture: the lane grid, brightness = loudness ---- */
  /* v1.865 the picture takes the tall phone's leftover height (Wim's editor
     review: a quarter of his screen sat empty under DONE) — kpPicH still
     shrinks it on short phones, the growth only happens above 850px.
     v1.866 the sheet now starts under the app's top bar (~69px), which the
     removed transport row and the slimmer kit row mostly fund; the picture
     gives back the rest, a few px per band, so nothing scrolls. The EVERY
     row (00:34) is funded the same way: the picture gives back ~40px per
     band, and on short phones the drum writer's own rows each give a few
     px in the max-height:760px block (scoped by :has(.kpdrum)). */
  const picH = () => {
    const ih = window.innerHeight || 800,
      /* v1.866 (assessment fix 6): the grid never drops below ~12px a lane.
         The canvas spends 18px on the bar heads and 3px at the foot, so the
         floor is 21 + 12 a lane. Funded by the MIRROR row merging into the
         jobs row (one row fewer at every height) plus a few px from this
         writer's own rows in the short-phone CSS block. */
      floor = 21 + lanes.length * 12;
    if (ih <= 760) return Math.max(floor, kpPicH(176) - 55);
    if (ih < 850) return Math.max(floor, kpPicH(176) - 72);
    return Math.min(214, kpPicH(176) + Math.max(0, ih - 850) * 0.35) - 40;
  };
  let playStep = -1; /* the playhead's step while the groove plays, -1 = not playing */
  const pic = el('canvas', 'kppic');
  pic.style.height = picH() + 'px';
  const drawPic = () => {
    const dpr = window.devicePixelRatio || 1,
      w0 = pic.clientWidth || 358,
      w = kpWide(K, pic, w0, KP_GX),
      h = pic._fixedH || picH() + (pic._grow || 0); /* grid mode: the picture is the slim 4-bar strip (_fixedH) */
    pic.style.height = h + 'px';
    if (pic.width !== w0 * dpr) {
      pic.width = w0 * dpr;
      pic.height = h * dpr;
    }
    const g = pic.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#241a1e';
    g.fillRect(0, 0, w, h);
    g.translate(-kpSlide(K, w, w0, KP_GX), 0);
    const X = s => KP_GX + (s / 64) * (w - KP_GX),
      top = 18;
    /* v1.835 the bar heads, then the counted grid, the lit step and the lanes */
    g.font = '700 10px "Barlow Condensed",sans-serif';
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k === K.bar ? '#e9b949' : 'rgba(243,230,208,.55)';
      try {
        g.fillText('BAR ' + (k + 1) + (w > 330 ? ' · ' + barChords(k) : ''), X(k * 16) + 3, 12);
      } catch (x) {
        quiet(x);
      }
    }
    /* v1.866 (elevation): beat shading — beats 2 and 4 of every bar sit on a
       slightly lighter ground, so the 16 steps read as four groups of four
       at a glance, even at the small-phone floor where a step is ~5px wide.
       Drawn here, under the grid, in this writer only (kpGrid is shared). */
    g.fillStyle = 'rgba(243,230,208,.05)';
    for (let k = 0; k < 4; k++)
      for (const bo of [4, 12]) g.fillRect(X(k * 16 + bo), top, (w - KP_GX) / 16, h - top - 3);
    kpGrid(g, KP_GX, w, top, h - 3, abs());
    kpLanes(
      g,
      w,
      h,
      top,
      W.rows.map(x => x[1]),
      lanes.flatMap((l, li) => (O.rows[l] || []).map(e => [e[0], li, e[1] || 0])).concat(kpKnobHits(p, O, lanes))
    );
    /* the playhead: a cream column under the step that is sounding now */
    if (playStep >= 0) {
      g.fillStyle = 'rgba(243,230,208,.14)';
      g.fillRect(X(playStep), top, (w - KP_GX) / 64, h - top - 3);
      g.fillStyle = 'rgba(243,230,208,.85)';
      g.fillRect(X(playStep), top, 1.6, h - top - 3);
    }
    g.strokeStyle = '#e9b949';
    g.lineWidth = 1.6;
    g.strokeRect(X(K.bar * 16) + 0.8, top - 1, (w - KP_GX) / 4 - 1.6, h - top - 2);
    kpDimRep(g, X, h, O);
    kpBeats(g, X, K, w, w0);
    kpGutter(g, dpr, w, w0, h, top, W.rows.map(x => x[1]));
    /* the names are buttons (laneSheet); a muted drum stands back */
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const rh = (h - top - 4) / lanes.length;
    lanes.forEach((l, li) => {
      const y = top + li * rh;
      if (LANE_MUTE[p] && LANE_MUTE[p].has(l)) {
        g.fillStyle = 'rgba(28,20,24,.72)';
        g.fillRect(0, y, w0, rh);
      }
      if (pic._fixedH) return;
      g.strokeStyle = 'rgba(243,230,208,.22)';
      g.lineWidth = 1;
      g.beginPath();
      g.roundRect(0.5, y + 1.5, KP_GX - 3, rh - 3, 5);
      g.stroke();
    });
  };
  /* THE PICTURE. All four bars: a tap jumps there and writes nothing (a step is 5 px wide). Zoomed in to one bar the blocks are big enough
     (Wim, 2026-12-23: "make the notes tappable themselves"): a tap puts a hit or takes it away, hold = softer, as on the pads */
  const laneAt = ev => {
    const r = pic.getBoundingClientRect(),
      li = Math.floor(((ev.clientY - r.top - 18) / (r.height - 22)) * lanes.length);
    return ev.clientX - r.left >= KP_GX && li >= 0 && li < lanes.length ? lanes[li] : null;
  };
  let picHold = null,
    picHeld = false,
    picFrom = null;
  const picOff = () => {
    clearTimeout(picHold);
    picHold = null;
  };
  pic.addEventListener('pointerdown', ev => {
    picHeld = false;
    picFrom = [ev.clientX, ev.clientY];
    const zs = kpTapStep(ev, pic, K, KP_GX),
      l = laneAt(ev);
    if (zs == null || !l) return;
    picHold = setTimeout(() => {
      picHeld = true;
      hit(l, true, zs);
    }, 450);
  });
  pic.addEventListener('pointermove', ev => {
    if (picFrom && Math.hypot(ev.clientX - picFrom[0], ev.clientY - picFrom[1]) > 10) picOff();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => pic.addEventListener(t, picOff));
  pic.addEventListener('contextmenu', ev => ev.preventDefault());
  pic.addEventListener('pointerdown', () => (K.typed = 0));
  pic.addEventListener('click', ev => {
    if (picHeld) return (picHeld = false); /* this click ends a hold */
    const r = pic.getBoundingClientRect(),
      row = Math.floor(((ev.clientY - r.top - 18) / (r.height - 22)) * lanes.length);
    if (ev.clientX - r.left < KP_GX) return row >= 0 && row < lanes.length ? laneSheet(lanes[row]) : undefined;
    const
      zs = kpTapStep(ev, pic, K, KP_GX);
    if (zs != null) {
      const l = laneAt(ev);
      if (l) hit(l, false, zs);
      return;
    }
    const s = Math.max(0, Math.min(63, Math.floor(((ev.clientX - r.left - KP_GX) / (r.width - KP_GX)) * 64))),
      bar = Math.floor(s / 16) % (O.rep || 4);
    const barChanged = bar !== K.bar;
    K.bar = bar;
    K.pos = s % 16;
    /* a tap picks the step, two quick taps go closer (2026-12-24) */
    const two = !barChanged && Date.now() - (K.tapAt || 0) < 400;
    K.tapAt = two ? 0 : Date.now();
    if (two) kpZoom(p, K);
    else if (barChanged) redraw();
    else {
      drawPic();
      drawRead();
    }
  });
  const read = el('p', 'minehint kpread'),
    keys = el('div', 'kpkeys kpdrum');
  const drawRead = () => {
    kpSay(
      read,
      K,
      'BAR ' +
      (K.bar + 1) +
      ' · STEP ' +
      (K.pos + 1) +
      ' — TAP = ON / OFF · HOLD = SOFTER · 🔍 = ONE BAR, TAP THE BLOCKS'
    );
    /* the pads show what stands on this step */
    lanes.forEach((l, i) => {
      const e = (O.rows[l] || []).find(x => x[0] === abs()),
        k = keys.children[i];
      if (!k) return;
      k.classList.toggle('here', !!e);
      k.lastChild.textContent = !e || (e[1] || 0) >= 2 ? '' : e[1] === 1 ? 'softer' : 'ghost';
    });
  };
  /* ---- the top bar stays + cursor walk (v1.865, Wim's editor review:
     "No play pause button" — you wrote drums deaf; and "you cannot get
     left and right on the grid". v1.866, Wim again: "maybe the app's top
     bar should stay instead" — so there is no PLAY button in here at
     all: the writer opens under the app's own header (kpSheetUnderTopBar)
     and its PLAY/STOP runs the groove while you write; every edit
     re-applies the pattern, so changes are heard live. One transport
     for the whole app, always in the same place. The ‹ › walk the
     cursor one step at a time across steps AND bars and never write
     anything — walking is not editing; the pads edit where the cursor
     stands. (⌫ BACK stays a backspace: back one step, and take out only
     the stack your last placement put there — older hits on that step
     survive; see the acts row.) The tick below walks the playhead
     through the picture while the groove plays. Phase 6: in the layer
     page now — no sheet to push under the top bar. */
  const nav = kpNavRow(
      p,
      O,
      K,
      W,
      read,
      ch => {
        if (ch) redraw();
        else {
          drawPic();
          drawRead();
        }
      }
    );
  {
    let lastPlay = -2;
    const tick = () => {
      if (!document.body.contains(pic)) return;
      const st = S.playing ? mineLiveStep() : null,
        ps = st == null ? -1 : st;
      if (ps !== lastPlay) {
        lastPlay = ps;
        playStep = ps;
        drawPic();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* ---- sound (kit) picker ----
     v1.866 (Wim: "the drum kit changer with left and right buttons is
     confusing"): the old control was a blind stepper — two arrows cycling
     a list you could not see (17 kits, 15 perc sets). The name is a BUTTON
     now: it says the kit you are on and opens the whole list, every option
     named, the current one lit; picking one applies it (live, if the
     groove is playing from the top bar) and lands back on the keypad.
     v1.866, Wim again (2026-12-16 00:31): "extra arrows out" — the ‹ ›
     steppers that stayed as a secondary way through the list are gone
     too; the list button is the ONLY kit control. (The ‹ › flanking the
     readout above are the cursor walk — different arrows, his cursor
     spec, they stay.) */
  /* Phase 6: the writer's own sound row is gone. The kit picker is the page head's
     normal SOUND ▾ in its fixed spot (the same sheet the tweak page opens, SHAPE THE
     KIT included), and SOLO is on the walk's bottom bar. The old kit sheet's ▶ HEAR
     went with the row: a lane is heard by tapping its key, which is how the writer
     has always previewed. sndRow survives only as the IDEAS row of the tap grid. */
  /* ---- bar jobs over all lanes ---- */
  const getBar = k => {
      const o = {};
      lanes.forEach(
        l =>
          (o[l] = (O.rows[l] || [])
            .filter(x => Math.floor(x[0] / 16) === k)
            .map(x => {
              const c = x.slice();
              c[0] -= k * 16;
              return c;
            }))
      );
      return o;
    },
    putBar = (k, cl) => {
      lanes.forEach(l => {
        O.rows[l] = (O.rows[l] || [])
          .filter(x => Math.floor(x[0] / 16) !== k)
          .concat(
            (cl[l] || []).map(x => {
              const c = x.slice();
              c[0] += k * 16;
              return c;
            })
          )
          .sort((x, y) => x[0] - y[0]);
      });
    };
  const jobs = row(
    btn('SAME', () => {
      if (K.bar === 0) return toast('Write bar 1 first — this works from the bar before.');
      snap();
      putBar(K.bar, getBar(K.bar - 1));
      re();
      redraw();
    }),
    btn('VARY ALL', () => {
      /* v1.866 ONE CHANCE CONTROL (Wim, 2026-12-16 00:31: "magic: dice and
         vary: combine into one thing"). This writer had THREE randomisers:
         DICE dealt a fresh bar from a template, the old VARY copied the bar
         before into this one with its off-beat hits shifted, and MAGIC
         nudged a quarter of the levels across the whole pattern. DICE and
         MAGIC are gone from this writer; VARY is the one chance control —
         ONE variation pass over the whole written pattern, in place: the
         kick and snare steps never move (the skeleton), an off-beat hit in
         any other lane may slip a step either way, and any hit's level may
         breathe a step up or down. Varied, never replaced — press again to
         vary it further, UNDO goes back. (A fresh pattern is one deal away
         on the layer screen; that is where DICE's job lives now.)
         The button says VARY ALL (assessment fix 3): SAME and FILL beside
         it work on the current bar — this one rewrites all four, and the
         name carries the scope on its face. */
      if (!lanes.some(l => (O.rows[l] || []).length)) return toast('Write a few hits first.');
      snap();
      lanes.forEach(l => {
        const keep = l === 'k' || l === 'sn'; /* the skeleton: these steps never move */
        O.rows[l] = (O.rows[l] || [])
          .map(e => {
            const c = e.slice();
            if (!keep && c[0] % 4 === 2) c[0] += Math.random() < 0.5 ? -1 : 1;
            if (Math.random() < 0.25) c[1] = Math.max(0, Math.min(2, c[1] + (Math.random() < 0.5 ? -1 : 1)));
            return c;
          })
          .sort((x, y) => x[0] - y[0])
          .filter((c, i, a) => a.findIndex(q => q[0] === c[0]) === i);
      });
      re();
      redraw();
      toast('Varied all four bars — VARY ALL again to vary it more. UNDO goes back.');
    }),
    btn('FILL', () => {
      snap();
      const cl = getBar(K.bar),
        sn = lanes.includes('sn') ? 'sn' : lanes[0],
        /* v1.866 (assessment fix 5): FILL replaces the fill lane's last beat —
           say so when it overwrites hits that were already there. */
        dropped = cl[sn].some(x => x[0] >= 12);
      cl[sn] = cl[sn]
        .filter(x => x[0] < 12)
        .concat([
          [12, 0, 1],
          [13, 1, 1],
          [14, 1, 1],
          [15, 2, 1]
        ]);
      putBar(K.bar, cl);
      re();
      redraw();
      toast(
        dropped
          ? 'Fill written in bar ' + (K.bar + 1) + ' — it replaced the hits on the last beat. UNDO goes back.'
          : 'Fill written in bar ' + (K.bar + 1) + '. UNDO goes back.'
      );
    }),
    /* v1.866 (assessment fix 6): MIRROR shares the jobs row now — it used to
       own a full-width row of its own, and that row's height is the picture
       floor's funding on short phones. */
    btn('MIRROR', () => {
      const cur = getBar(K.bar);
      if (!lanes.some(l => cur[l].length)) return toast('This bar is empty.');
      snap();
      lanes.forEach(
        l =>
          (cur[l] = cur[l].map(x => {
            const c = x.slice();
            c[0] = 15 - x[0];
            return c;
          }))
      );
      putBar(K.bar, cur);
      re();
      redraw();
    })
  );
  jobs.classList.add('kpjobs');
  /* ---- the sound keys ---- */
  lanes.forEach((l, li) => {
    const k = el('button', 'kpkey'),
      lab = el('b', '', lname[l]),
      sub = el('small', '', '');
    k.style.setProperty('--lane', KP_LANE_COL[li % KP_LANE_COL.length]); /* v1.835 the key wears its lane's colour */
    k.append(lab, sub);
    let timer = null,
      fired = false;
    k.addEventListener('pointerdown', () => {
      fired = false;
      timer = setTimeout(() => {
        fired = true;
        hit(l, true);
      }, 450);
    });
    k.addEventListener('pointerup', () => {
      if (timer) clearTimeout(timer);
      if (!fired) hit(l, false);
      fired = false;
    });
    k.addEventListener('pointerleave', () => {
      if (timer) clearTimeout(timer);
    });
    keys.append(k);
  });
  /* ---- ONE DRUM (Wim, 2026-12-23, on the EVERY row: "Can it be implemented more cleanly? Perhaps by pressing on the name of the instrument in
     front of the grid?" and "also an offset feature"): a tap on a name opens this drum alone: ready rhythms drawn as they will look, SHIFT moves
     all its hits one step, MUTE, SOLO, EMPTY. The sheet stays open, so you hear one after the other; every tap is one UNDO. */
  const RHY = [
    ['EVERY BEAT', [0, 4, 8, 12]],
    ['BEATS 2 AND 4', [4, 12]],
    ['BETWEEN THE BEATS', [2, 6, 10, 14]],
    ['TWO PER BEAT', [0, 2, 4, 6, 8, 10, 12, 14]],
    ['FOUR PER BEAT', [...Array(16).keys()]],
    ['ONLY THE ONE', [0]]
  ];
  const laneSheet = l => {
    S.mineRow = l;
    const col = KP_LANE_COL[lanes.indexOf(l) % KP_LANE_COL.length],
      M = LANE_MUTE[p],
      own = () => (O.rows[l] || []).filter(e => e[0] < kpLen(O)),
      put = hits => {
        snap();
        O.rows[l] = hits.sort((x, y) => x[0] - y[0]);
        re();
        drawPic();
        drawRead();
        show();
      },
      show = () =>
        sheet(b2 => {
          kpSheetUnderTopBar();
          const now = own().map(e => e[0]).join(),
            g = el('div', 'lanerhy'),
            solo = lanes.every(q => q === l || M.has(q)) && !M.has(l),
            hold = f => () => {
              f();
              drawPic();
              show();
            };
          b2.style.setProperty('--lane', col);
          RHY.forEach(([n, st]) => {
            const all = [...Array(kpLen(O) / 16).keys()].flatMap(k => st.map(x => k * 16 + x)),
              x = btn('', () => put(all.map(q => [q, q % 4 === 0 ? 2 : 1, 1]))),
              cells = el('span', 'lanecells');
            for (let i = 0; i < 16; i++) cells.append(el('i', st.includes(i) ? 'on' : ''));
            x.append(el('b', '', n), cells);
            if (all.join() === now) x.classList.add('on');
            g.append(x);
          });
          const shift = d => () => {
              const T = kpLen(O);
              if (!own().length) return toast('No ' + lname[l] + ' to move yet.');
              put(own().map(e => [(e[0] + d + T) % T, ...e.slice(1)]));
            },
            sh = row(btn('◂ EARLIER', shift(-1)), el('span', 'lanesay', 'SHIFT 1 STEP'), btn('LATER ▸', shift(1)));
          sh.classList.add('laneshift');
          const ms = row(
            btn(
              M.has(l) ? 'MUTED' : 'MUTE',
              hold(() => (M.has(l) ? M.delete(l) : M.add(l)))
            ),
            btn(
              'SOLO',
              hold(() => {
                M.clear();
                if (!solo) lanes.forEach(q => q !== l && M.add(q));
              })
            ),
            btn('EMPTY', () => (own().length ? put([]) : toast('There is no ' + lname[l] + ' to take out.')))
          );
          ms.children[0].classList.toggle('on', M.has(l) && !solo);
          ms.children[1].classList.toggle('on', solo);
          /* where it plays now, in the bar you are on */
          const nw = el('span', 'lanecells lanenow');
          for (let i = 0; i < 16; i++) nw.append(el('i', own().some(e => e[0] === K.bar * 16 + i) ? 'on' : ''));
          b2.append(el('h2', 'lanehead', lname[l]), nw, g, sh, ms, row(btn('DONE', redraw, 'gold')));
        });
    show();
  };
  const armedLane = () => (lanes.includes(S.mineRow) ? S.mineRow : lanes[0]);
  /* THE DRUMS' TWO BOTTOM ROWS ARE GONE (2026-12-23, Wim: "what does this do? And it takes up too much space"): MIRROR lives under TOOLS, a drum's own jobs behind its name, DELETE stands in the row above the pads; the pads and the picture take the room */
  const delBtn = btn('DELETE', () => {
    const s = abs();
    if (!lanes.some(l => (O.rows[l] || []).some(e => e[0] === s))) return toast('Nothing on this step.');
    snap();
    lanes.forEach(l => (O.rows[l] = O.rows[l].filter(e => e[0] !== s)));
    re();
    redraw();
  });
  /* Phase 6: no foot row of its own: UNDO · TOOLS · KNOBS are on the bottom bar */
  const A = { O, snap, re, getBar, putBar, U, R, get: () => O.rows, set: x => (O.rows = x), wipe: () => lanes.forEach(l => (O.rows[l] = [])) };
  MINE_BAR = {
    p,
    undo: () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      const [was, fwd] = kpUndone(O, j, O.rows); /* a step of the length button gives the length back too */
      R.push(fwd); /* v1.866 (elevation): the state stepped away from becomes REDO's */
      O.rows = was;
      if (K.bar >= (O.rep || 4)) K.bar %= O.rep || 4;
      re();
      redraw();
    },
    tools: () =>
      kpToolPage(
        p,
        K,
        [
          ['BAR ' + (K.bar + 1), kpBarBtns(p, K, A)],
          ['THE WHOLE PATTERN', kpAllBtns(p, A)]
        ],
        [el('p', '', 'Tap a name in front of the grid (' + lname[lanes[0]] + ', ' + lname[lanes[1]] + ') for ready rhythms, SHIFT, MUTE, SOLO and EMPTY.')]
      ),
    done: () => {
      if (S.walkSolo === p) walkSolo(null); /* v1.866 (elevation): leave the writer, the band comes back — the walk screen's rule */
      kpDone(p, O);
    }
  };
  /* no ▦ GRID and no FULL GRID here any more (Wim, 2026-12-23): zoomed in, the picture itself is the grid */
  jobs.append(delBtn);
  b.append(pic, nav, keys, jobs);
  kpGrowPic(pic, () => drawPic()); /* the picture takes the page's free height (2026-12-20) */
  requestAnimationFrame(drawPic);
  drawRead();
}

/* ================= THE STROKE KEYPAD (guitar) =================
   The chank's keys are its strokes — MUTE, SCRATCH, POP, HALF, RING.
   The picture is a five-lane grid, one lane per stroke, like the
   drums; the POP note choice stays in the full grid for now. */
function strokeKeypadWrite(b, p, O, W) {
  kpWriteOut(O, W);
  /* v1.866 (the keypad family port): the guitar writer opens UNDER the app's
     top bar too, like the drum writer — the header's PLAY/STOP runs the
     groove while you write, edits heard live. One transport for the app. */
  kpSheetUnderTopBar();
  const K = kpCur(p),
    lanes = GL.map((g, i) => [i, GLN[g]]);
  if (MINE_UNDO.o !== O) MINE_UNDO = { o: O, st: [] };
  if (KP_REDO.o !== O) KP_REDO = { o: O, st: [] };
  const R = KP_REDO.st,
    U = MINE_UNDO.st,
    snap = () => {
      U.push(JSON.stringify(O.ev));
      if (U.length > 40) U.shift();
      R.length = 0;
    },
    re = () => {
      kpTile(O);
      W.store();
      W.apply(O);
    },
    redraw = () => mineSheet(p, 'write'),
    abs = () => K.bar * 16 + K.pos,
    at = s => O.ev.find(e => e[0] === s);
  const advance = () => {
    K.typed = 1;
    if (K.pos < 15) K.pos++;
    else if (K.bar < (O.rep || 4) - 1) {
      K.bar++;
      K.pos = 0;
      redraw();
      return;
    }
    drawPic();
    drawRead();
  };
  const stroke = k => {
    const s = abs();
    snap();
    O.ev = O.ev.filter(e => e[0] !== s);
    const e = [s, k, 1];
    if (GL[k] === 'n' && K.popN) e[6] = K.popN; /* v1.843 a POP takes the note set on the POP NOTE key */
    O.ev.push(e);
    O.ev.sort((x, y) => x[0] - y[0]);
    re();
    if (ctx)
      try {
        W.play(e, mineCi(p, K.bar, K.pos));
      } catch (x) {
        quiet(x);
      }
    advance();
  };
  const pic = el('canvas', 'kppic');
  pic.style.height = kpPicH(150) + 'px';
  const drawPic = () => {
    const dpr = window.devicePixelRatio || 1,
      w0 = pic.clientWidth || 358,
      w = kpWide(K, pic, w0, KP_GX),
      h = kpPicH(150) + (pic._grow || 0);
    pic.style.height = h + 'px';
    if (pic.width !== w0 * dpr) {
      pic.width = w0 * dpr;
      pic.height = h * dpr;
    }
    const g = pic.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#241a1e';
    g.fillRect(0, 0, w, h);
    g.translate(-kpSlide(K, w, w0, KP_GX), 0);
    const X = s => KP_GX + (s / 64) * (w - KP_GX),
      top = 18;
    /* v1.835 the bar heads, then the counted grid, the lit step and the lanes */
    g.font = '700 10px "Barlow Condensed",sans-serif';
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k === K.bar ? '#e9b949' : 'rgba(243,230,208,.55)';
      try {
        g.fillText('BAR ' + (k + 1) + (w > 330 ? ' · ' + barChords(k) : ''), X(k * 16) + 3, 12);
      } catch (x) {
        quiet(x);
      }
    }
    kpGrid(g, KP_GX, w, top, h - 3, abs());
    kpLanes(
      g,
      w,
      h,
      top,
      lanes.map(x => x[1]),
      O.ev.map(e => [e[0], e[1], 1.5])
    );
    g.strokeStyle = '#e9b949';
    g.lineWidth = 1.6;
    g.strokeRect(X(K.bar * 16) + 0.8, top - 1, (w - KP_GX) / 4 - 1.6, h - top - 2);
    kpDimRep(g, X, h, O);
    kpBeats(g, X, K, w, w0);
    kpGutter(g, dpr, w, w0, h, top, lanes.map(x => x[1]));
  };
  pic.addEventListener('pointerdown', () => (K.typed = 0));
  pic.addEventListener('click', ev => {
    const zs = kpTapStep(ev, pic, K, KP_GX);
    if (zs != null) {
      K.pos = zs;
      drawPic();
      drawRead();
      return;
    }
    const r = pic.getBoundingClientRect(),
      k = Math.max(0, Math.min(3, Math.floor(((ev.clientX - r.left - KP_GX) / (r.width - KP_GX)) * 4))) % (O.rep || 4);
    if (k !== K.bar) {
      K.bar = k;
      K.pos = 0;
      redraw();
    } else kpZoom(p, K); /* a tap on the bar you are on: closer (2026-12-24) */
  });
  const read = el('p', 'minehint kpread');
  const drawRead = () => {
    kpSay(
      read,
      K,
      'BAR ' +
      (K.bar + 1) +
      ' · STEP ' +
      (K.pos + 1) +
      ' — TAP A STROKE'
    );
  };
  /* ---- sound picker ----
     v1.866 (the keypad family port): the drum writer's list, not the blind
     stepper — same raw-field bug as the melodic keypad's: the stepper read
     S.gtrSnd (unset until a pick) while the label showed the effective
     sound (gtrKind, STRAT until picked). The name is a BUTTON now: it
     names the effective sound (sndId) and opens the whole list, every
     option named, the current one lit; picking applies it live and lands
     back on the keypad. */
  /* Phase 6: the writer's own sound row is gone — the sound picker is the page head's
     normal SOUND ▾ in its fixed spot, the same sheet the tweak page opens. */
  const getBar = k =>
      O.ev
        .filter(x => Math.floor(x[0] / 16) === k)
        .map(x => {
          const c = x.slice();
          c[0] -= k * 16;
          return c;
        }),
    putBar = (k, cl) => {
      O.ev = O.ev
        .filter(x => Math.floor(x[0] / 16) !== k)
        .concat(
          (cl || []).map(x => {
            const c = x.slice();
            c[0] += k * 16;
            return c;
          })
        )
        .sort((x, y) => x[0] - y[0]);
    };
  const jobs = row(
    btn('SAME', () => {
      if (K.bar === 0) return toast('Write bar 1 first — this works from the bar before.');
      snap();
      putBar(K.bar, getBar(K.bar - 1));
      re();
      redraw();
    }),
    btn('VARY', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      snap();
      putBar(
        K.bar,
        cur.map(x => {
          const c = x.slice();
          if (Math.random() < 0.3) c[1] = Math.floor(Math.random() * GL.length);
          return c;
        })
      );
      re();
      redraw();
    }),
    btn('FILL', () => {
      const cur = getBar(K.bar),
        have = new Set(cur.map(x => x[0]));
      snap();
      for (let s = 9; s < 16; s += 2) if (!have.has(s)) cur.push([s, 0, 1]);
      putBar(K.bar, cur);
      re();
      redraw();
    })
  );
  jobs.classList.add('kpjobs');
  const tools = row(
    btn('DICE', () => {
      snap();
      const out = [];
      for (let s = 0; s < 16; s++) {
        if (s % 4 === 0) out.push([s, 2, 1]);
        else if (s % 2 === 0) out.push([s, Math.random() < 0.6 ? 0 : 3, 1]);
        else if (Math.random() < 0.4) out.push([s, 0, 1]);
      }
      putBar(K.bar, out);
      re();
      redraw();
    }),
    btn('MIRROR', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      snap();
      putBar(
        K.bar,
        cur.map(x => {
          const c = x.slice();
          c[0] = 15 - x[0];
          return c;
        })
      );
      re();
      redraw();
    })
  );
  tools.classList.add('kpjobs');
  const keys = el('div', 'kpkeys kpdrum kpstroke');
  lanes.forEach(([k, label], li) => {
    const key = el('button', 'kpkey');
    key.style.setProperty('--lane', KP_LANE_COL[li % KP_LANE_COL.length]); /* v1.835 the key wears its lane's colour */
    key.append(el('b', '', label));
    key.addEventListener('click', () => stroke(k));
    keys.append(key);
  });
  /* v1.843 POP NOTE (Wim's re-rate: POP's note was only choosable in the full grid, and the sixth key slot sat
     empty): which chord note a POP plays — TOP (the chord's top note, the default) or R 3 5 7 R↑ 3↑. A tap moves on to
     the next note, retunes the POP under the cursor (or the one just typed), and every POP you type after it. */
  const POPS = ['TOP', ...GNOTE],
    popLane = GL.indexOf('n'),
    popKey = el('button', 'kpkey');
  popKey.style.setProperty('--lane', KP_LANE_COL[popLane % KP_LANE_COL.length]);
  popKey.append(el('b', '', 'POP NOTE'), el('small', '', POPS[K.popN || 0]));
  popKey.addEventListener('click', () => {
    K.popN = ((K.popN || 0) + 1) % POPS.length;
    const s = abs(),
      t = [at(s), at(s - 1)].find(e => e && e[1] === popLane);
    if (t) {
      snap();
      if (K.popN) t[6] = K.popN;
      else delete t[6];
      re();
      if (ctx)
        try {
          W.play(t, mineCi(p, Math.floor(t[0] / 16), t[0] % 16));
        } catch (x) {
          quiet(x);
        }
    }
    toast('POP plays ' + (K.popN ? 'the ' + POPS[K.popN] + ' of the chord' : "the chord's top note") + (t ? ' — that POP retuned.' : '.'));
    redraw();
  });
  keys.append(popKey);
  /* DELETE sits with DICE and MIRROR (CLEAR STEP is gone: DELETE takes out the stroke you are on) */
  tools.append(btn('DELETE', () => {
      if (kpDelHere(O, K, snap, re, redraw)) return;
      if (K.pos === 0 && K.bar === 0) return;
      if (K.pos > 0) K.pos--;
      else {
        K.bar--;
        K.pos = 15;
      }
      const e = at(abs());
      if (e) {
        snap();
        O.ev = O.ev.filter(x => x !== e);
        re();
      }
      redraw();
    }));
  const A = { O, snap, re, getBar, putBar, U, R, get: () => O.ev, set: x => (O.ev = x), wipe: () => (O.ev = []) };
  MINE_BAR = {
    p,
    undo: () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      const [was, fwd] = kpUndone(O, j, O.ev); /* a step of the length button gives the length back too */
      R.push(fwd);
      O.ev = was;
      if (K.bar >= (O.rep || 4)) K.bar %= O.rep || 4;
      re();
      redraw();
    },
    tools: () =>
      kpToolPage(p, K, [
        ['BAR ' + (K.bar + 1), kpBarBtns(p, K, A)],
        [
          'THE WHOLE PATTERN',
          [
            btn('MAGIC', () => {
              if (!O.ev.length) return toast('Write a few strokes first.');
              snap();
              O.ev = O.ev.map(e => {
                if (Math.random() >= 0.2) return e;
                const c = e.slice();
                c[1] = Math.floor(Math.random() * GL.length);
                return c;
              });
              re();
              mineSheet(p, 'write');
              toast('✨ Magic variation applied. UNDO goes back.');
            }),
            kpGridBtn(p),
            ...kpAllBtns(p, A)
          ]
        ]
      ]),
    done: () => kpDone(p, O)
  };
  const navRow = kpNavRow(p, O, K, W, read, ch => {
    if (ch) redraw();
    else {
      drawPic();
      drawRead();
    }
  });
  b.append(pic, navRow, keys, jobs, tools);
  kpGrowPic(pic, () => drawPic()); /* the picture takes the page's free height (2026-12-20) */
  requestAnimationFrame(drawPic);
  kpHint(p); /* v1.843 Sgt. Groove says once what →, ⚓ and POP NOTE do */
  drawRead();
}

/* ================= THE CHORD KEYPAD (v1.837, Wim: "chords editor, do your thing") =================
   The chords were the last part on the old grid (two rows of empty boxes, three loudness words,
   eighteen small buttons, and on short phones the loudness row lay over the squares). Now they type
   like the bass: the keys are the stab's loudness — ACCENT · MID · GHOST — and the step row is the
   bass's own ⌫ BACK · — REST · ▸ HOLD · NEXT ⏭, so HOLD makes a stab longer step by step.
   The picture draws the chord itself: every stab as its voiced notes, as wide as it rings, as bright
   as it is loud, under each bar's chord name. Bar jobs: SAME, PUSH (the stabs a 16th early, the
   bar-1 stab onto the bar before — the anticipation the records use), FILL (ghost stabs in the
   second half), DICE (a disco or house rhythm from a short book), MIRROR, and VOICING right there.
   The full grid, LIVE pads and clearing stay behind ⋯. */
const CHORD_BOOK = [
  [
    '3-3-2',
    [
      [0, 2, 2],
      [3, 1, 2],
      [6, 2, 2],
      [8, 1, 2],
      [11, 1, 2],
      [14, 2, 2]
    ]
  ],
  [
    'OFFBEATS',
    [
      [2, 1, 1],
      [6, 2, 1],
      [10, 1, 1],
      [14, 2, 1]
    ]
  ],
  [
    'PUSHED',
    [
      [0, 2, 4],
      [7, 1, 1],
      [10, 2, 4],
      [15, 1, 1]
    ]
  ],
  ['ONE HELD', [[0, 2, 16]]],
  [
    'CHARLESTON',
    [
      [0, 2, 2],
      [6, 2, 4]
    ]
  ],
  [
    'GALLOP',
    [
      [0, 2, 1],
      [2, 0, 1],
      [3, 1, 1],
      [6, 1, 1],
      [8, 2, 1],
      [10, 0, 1],
      [11, 1, 1],
      [14, 1, 1]
    ]
  ],
  [
    'HOUSE STAB',
    [
      [3, 2, 1],
      [7, 1, 1],
      [11, 2, 1],
      [15, 1, 1]
    ]
  ],
  [
    'TWO AND FOUR',
    [
      [4, 2, 2],
      [12, 2, 2]
    ]
  ]
];
const CHORD_VEL = [
  ['ACCENT', 2],
  ['MID', 1],
  ['GHOST', 0]
];
function chordKeypadWrite(b, p, O, W) {
  const K = kpCur(p);
  O.ev = O.ev || [];
  kpWriteOut(O, W); /* a 1- or 2-bar rhythm opens written out over all four bars (it sounds the same) */
  if (MINE_UNDO.o !== O) MINE_UNDO = { o: O, st: [] };
  if (KP_REDO.o !== O) KP_REDO = { o: O, st: [] };
  const R = KP_REDO.st,
    U = MINE_UNDO.st,
    snap = () => {
      U.push(JSON.stringify(O.ev));
      if (U.length > 40) U.shift();
      R.length = 0;
    },
    re = () => {
      kpTile(O);
      W.store();
      W.apply(O);
    },
    redraw = () => mineSheet(p, 'write'),
    abs = () => K.bar * 16 + K.pos,
    at = s => O.ev.find(e => e[0] === s);
  const advance = () => {
    K.typed = 1;
    if (K.pos < 15) K.pos++;
    else if (K.bar < (O.rep || 4) - 1) {
      K.bar++;
      K.pos = 0;
      redraw();
      return;
    }
    drawPic();
    drawRead();
  };
  const stab = v => {
    const s = abs();
    snap();
    /* a stab that rang over this step ends here; the new one starts here */
    const span = O.ev.find(e => e[0] < s && s < e[0] + (e[2] || 1));
    if (span) span[2] = s - span[0];
    O.ev = O.ev.filter(e => e[0] !== s);
    const e = [s, v, 1];
    O.ev.push(e);
    O.ev.sort((x, y) => x[0] - y[0]);
    re();
    if (ctx)
      try {
        W.play([s, v, 2], mineCi(p, K.bar, K.pos));
      } catch (x) {
        quiet(x);
      }
    advance();
  };
  /* ---- the picture: each stab as its voiced chord notes ---- */
  const pic = el('canvas', 'kppic');
  pic.style.height = kpPicH(150) + 'px';
  const voiced = k => {
    try {
      return chordNotes(mineCi(p, k), 60);
    } catch (x) {
      return [60, 64, 67];
    }
  };
  const drawPic = () => {
    const dpr = window.devicePixelRatio || 1,
      w0 = pic.clientWidth || 358,
      w = kpWide(K, pic, w0, 0),
      h = kpPicH(150) + (pic._grow || 0);
    pic.style.height = h + 'px';
    if (pic.width !== w0 * dpr) {
      pic.width = w0 * dpr;
      pic.height = h * dpr;
    }
    const g = pic.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#241a1e';
    g.fillRect(0, 0, w, h);
    g.translate(-kpSlide(K, w, w0, 0), 0);
    const X = s => (s / 64) * w,
      top = 18,
      bot = h - 4,
      bars = [0, 1, 2, 3].map(voiced),
      all = bars.flat();
    let lo = Math.min(...all) - 2,
      hi = Math.max(...all) + 2;
    if (hi - lo < 14) hi = lo + 14;
    const Y = m => top + 3 + (1 - (m - lo) / (hi - lo)) * (bot - top - 6);
    g.font = '700 10px "Barlow Condensed",sans-serif';
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k === K.bar ? '#e9b949' : 'rgba(243,230,208,.55)';
      try {
        g.fillText('BAR ' + (k + 1) + ' · ' + barChords(k), X(k * 16) + 3, 12);
      } catch (x) {
        quiet(x);
      }
    }
    kpGrid(g, 0, w, top, bot, abs());
    /* the chord's own notes, faint, across each bar: where the stabs will land */
    bars.forEach((ns, k) =>
      ns.forEach(m => {
        g.fillStyle = 'rgba(162,151,224,.12)';
        g.fillRect(X(k * 16) + 1, Y(m) - 1, w / 4 - 2, 2);
      })
    );
    const col = COL[p] || '#a297e0';
    O.ev.forEach(([s, v, len]) => {
      /* one block per stab, from its lowest to its highest note, as long as it rings and as bright as it is
         loud; its notes show as darker lines inside, so the voicing moves with the chords */
      const k = Math.min(3, Math.floor(s / 16)),
        ns = bars[k],
        x = X(s) + 0.5,
        ww = Math.max(7, X(Math.min(64 - s, len || 1)) - 1.5) /* v1.843 a short stab still reads as a block */,
        yt = Y(Math.max(...ns)) - 4,
        yb = Y(Math.min(...ns)) + 4;
      g.globalAlpha = v >= 2 ? 1 : v >= 1 ? 0.66 : 0.36;
      g.fillStyle = col;
      g.beginPath();
      g.roundRect(x, yt, ww, yb - yt, Math.min(4, ww / 2));
      g.fill();
      if (ww >= 4) {
        g.globalAlpha = 0.55;
        g.fillStyle = '#241a1e';
        ns.forEach(m => g.fillRect(x + 1, Y(m) - 0.75, ww - 2, 1.5));
      }
    });
    g.globalAlpha = 1;
    g.strokeStyle = '#e9b949';
    g.lineWidth = 1.6;
    g.strokeRect(X(K.bar * 16) + 0.8, top - 1, w / 4 - 1.6, bot - top + 2);
    kpDimRep(g, X, h, O);
    kpBeats(g, X, K, w, w0);
  };
  pic.addEventListener('pointerdown', () => (K.typed = 0));
  pic.addEventListener('click', ev => {
    const zs = kpTapStep(ev, pic, K, 0);
    if (zs != null) {
      K.pos = zs;
      drawPic();
      drawRead();
      return;
    }
    const r = pic.getBoundingClientRect(),
      k = Math.max(0, Math.min(3, Math.floor(((ev.clientX - r.left) / r.width) * 4))) % (O.rep || 4);
    if (k !== K.bar) {
      K.bar = k;
      K.pos = 0;
      redraw();
    } else kpZoom(p, K); /* a tap on the bar you are on: closer (2026-12-24) */
  });
  const read = el('p', 'minehint kpread');
  const drawRead = () => {
    let ch = '';
    try {
      ch = chordName(slotAtS(K.bar, K.pos));
    } catch (x) {
      quiet(x);
    }
    kpSay(
      read,
      K,
      'BAR ' +
      (K.bar + 1) +
      ' · STEP ' +
      (K.pos + 1) +
      ' — ' +
      ch +
      ' · TAP A STAB, ▸ HOLD MAKES IT LONGER'
    );
  };
  /* ---- sound: Phase 6 — the blind ‹ › stepper is gone; the picker is the page
     head's normal SOUND ▾ in its fixed spot, every option named ---- */
  /* ---- bar jobs ---- */
  const getBar = k =>
      O.ev
        .filter(x => Math.floor(x[0] / 16) === k)
        .map(x => {
          const c = x.slice();
          c[0] -= k * 16;
          return c;
        }),
    putBar = (k, cl) => {
      O.ev = O.ev
        .filter(x => Math.floor(x[0] / 16) !== k)
        .concat(
          (cl || []).map(x => {
            const c = x.slice();
            c[0] += k * 16;
            c[2] = Math.max(1, Math.min(c[2] || 1, 64 - c[0]));
            return c;
          })
        )
        .sort((x, y) => x[0] - y[0]);
    };
  /* v1.843 plain words (Wim's re-rate: VOICED / PARALLEL / TOP: ARCH were jargon); each tap says what it does */
  const VOICE_N = ['SMOOTH', 'SLIDING', 'TOP ARCHES', 'TOP RISES', 'TOP FALLS', 'TOP WAVES'],
    VOICE_SAY = [
      'Smooth: each chord moves to the next with the smallest steps.',
      'Sliding: every chord keeps the same shape and slides up and down — the house sound.',
      'Top arches: the highest note climbs, then comes back down.',
      'Top rises: the highest note climbs through the bars.',
      'Top falls: the highest note steps down through the bars.',
      'Top waves: the highest note goes up and down.'
    ],
    VOICE_T = [null, null, 'arch', 'rise', 'fall', 'wave'],
    voiceCur = () => (S.parallel ? 1 : S.keysTop ? Math.max(2, VOICE_T.indexOf(S.keysTop)) : 0);
  const jobs = row(
    btn('SAME', () => {
      if (K.bar === 0) return toast('Write bar 1 first — this works from the bar before.');
      snap();
      putBar(K.bar, getBar(K.bar - 1));
      re();
      redraw();
    }),
    btn('PUSH', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      snap();
      const first = cur.find(x => x[0] === 0),
        rest = cur.filter(x => x !== first).map(x => [x[0] - 1, ...x.slice(1)]);
      if (first && K.bar > 0) {
        /* the bar's first stab moves onto the last 16th of the bar before: the push into the chord change */
        const prev = getBar(K.bar - 1).filter(x => x[0] !== 15);
        prev.forEach(x => (x[2] = Math.min(x[2] || 1, 15 - x[0])));
        prev.push([15, first[1], Math.max(1, first[2] || 1)]);
        putBar(K.bar - 1, prev);
      } else if (first) rest.unshift(first);
      putBar(K.bar, rest);
      re();
      redraw();
      toast('Pushed a 16th early — the chord arrives before the beat.');
    }),
    btn('FILL', () => {
      const cur = getBar(K.bar),
        busy = s => cur.some(x => x[0] <= s && s < x[0] + (x[2] || 1));
      snap();
      for (let s = 9; s < 16; s += 2) if (!busy(s)) cur.push([s, 0, 1]);
      putBar(K.bar, cur);
      re();
      redraw();
    })
  );
  jobs.classList.add('kpjobs');
  const tools = row(
    btn('DICE', () => {
      snap();
      const [name, ev] = CHORD_BOOK[Math.floor(Math.random() * CHORD_BOOK.length)];
      putBar(
        K.bar,
        ev.map(x => x.slice())
      );
      re();
      redraw();
      toast('🎲 ' + name + ' in bar ' + (K.bar + 1) + '.');
    }),
    btn('MIRROR', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      snap();
      putBar(
        K.bar,
        cur.map(x => [Math.max(0, 16 - (x[0] + (x[2] || 1))), ...x.slice(1)])
      );
      re();
      redraw();
    }),
    btn(VOICE_N[voiceCur()], () => {
      const n = (voiceCur() + 1) % VOICE_N.length;
      S.parallel = n === 1;
      S.keysTop = VOICE_T[n];
      saveSoon();
      try {
        regen('keys');
      } catch (x) {
        quiet(x);
      }
      toast(VOICE_SAY[n]);
      redraw();
    })
  );
  tools.classList.add('kpjobs');
  /* ---- the loudness keys ---- */
  const keys = el('div', 'kpkeys kpdrum kpchord');
  CHORD_VEL.forEach(([label, v]) => {
    const key = el('button', 'kpkey' + (v === 2 ? ' ct' : '')),
      here = at(abs());
    key.style.setProperty('--lane', ['rgba(162,151,224,.45)', 'rgba(162,151,224,.75)', '#a297e0'][v]);
    key.append(el('b', '', label), el('small', '', v === 2 ? 'LOUD STAB' : v === 1 ? 'STAB' : 'SOFT'));
    if (here && here[1] === v) key.classList.add('loud');
    key.addEventListener('click', () => stab(v));
    keys.append(key);
  });
  const acts = el('div', 'kpacts');
  const mkAct = (label, fn) => {
    const k = el('button', 'kpact', label);
    k.addEventListener('click', fn);
    return k;
  };
  acts.append(
    mkAct('DELETE', () => {
      if (kpDelHere(O, K, snap, re, redraw)) return;
      if (K.pos === 0 && K.bar === 0) return;
      if (K.pos > 0) K.pos--;
      else {
        K.bar--;
        K.pos = 15;
      }
      const s = abs(),
        e = at(s),
        span = O.ev.find(x => x[0] < s && s < x[0] + (x[2] || 1));
      if (e || span) {
        snap();
        if (e) O.ev = O.ev.filter(x => x !== e);
        else span[2] = s - span[0];
        re();
      }
      redraw();
    }),
    mkAct('HOLD', () => {
      const s = abs(),
        e = O.ev.find(x => x[0] < s && x[0] + (x[2] || 1) === s);
      if (e) {
        snap();
        e[2] = Math.min((e[2] || 1) + 1, 64 - e[0]);
        O.ev = O.ev.filter(x => x === e || x[0] !== s);
        re();
        drawPic();
      }
      advance();
    })
  );
  const A = { O, snap, re, getBar, putBar, U, R, get: () => O.ev, set: x => (O.ev = x), wipe: () => (O.ev = []) };
  MINE_BAR = {
    p,
    undo: () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      const [was, fwd] = kpUndone(O, j, O.ev); /* a step of the length button gives the length back too */
      R.push(fwd);
      O.ev = was;
      if (K.bar >= (O.rep || 4)) K.bar %= O.rep || 4;
      re();
      redraw();
    },
    tools: () =>
      kpToolPage(p, K, [
        ['BAR ' + (K.bar + 1), kpBarBtns(p, K, A)],
        [
          'THE WHOLE PATTERN',
          [
            btn('MAGIC', () => {
              if (!O.ev.length) return toast('Write a few stabs first.');
              snap();
              /* a light hand: one stab in five trades its loudness, one in eight slips a 16th late */
              O.ev = O.ev.map(e => {
                const c = e.slice();
                if (Math.random() < 0.2) c[1] = [2, 1, 0][Math.floor(Math.random() * 3)];
                if (Math.random() < 0.12 && c[0] % 16 < 15 && !O.ev.some(x => x[0] === c[0] + 1)) c[0]++;
                return c;
              });
              O.ev.sort((x, y) => x[0] - y[0]);
              re();
              mineSheet(p, 'write');
              toast('✨ Magic variation applied. UNDO goes back.');
            }),
            btn('LIVE PADS', () => {
              S.kpGrid = 1;
              S.mineLive = true;
              ensureAudio();
              mineSheet(p, 'write');
            }),
            kpGridBtn(p),
            ...kpAllBtns(p, A)
          ]
        ]
      ]),
    done: () => kpDone(p, O)
  };
  const navRow = kpNavRow(p, O, K, W, read, ch => {
    if (ch) redraw();
    else {
      drawPic();
      drawRead();
    }
  });
  /* two rows of four, DELETE bottom right */
  tools.children[2].classList.add('kpvoice');
  jobs.append(tools.children[0]);
  tools.append(...[...acts.children].reverse());
  b.append(pic, navRow, keys, jobs, tools);
  kpGrowPic(pic, () => drawPic()); /* the picture takes the sheet's free height (2026-12-20) */
  requestAnimationFrame(drawPic);
  drawRead();
}
