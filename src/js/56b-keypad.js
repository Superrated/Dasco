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
   0 a chord note (gold), 1 a soft colour note — a 2, 4 or 6 that sits fine over the chord (violet), or
   2 a RUB — a colour note a half step above a chord note (orange): the notes AUTO ⚓ resolves on a beat.
   Captain Melody splits by key degree (2/7 vs 4/6); splitting by the rub says what the ear hears over THIS chord. */
const KP_TEN_COL = ['#e9b949', '#a297e0', '#ec8a5f'];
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
  g.fillStyle = 'rgba(233,185,73,.16)';
  g.fillRect(X(cur), top, cw, bot - top);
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
let KP_STACK = { p: null, t: 0, s: -1, lanes: [] }; /* v1.835 the drum keypad's last hit, for two sounds at once */
let KP_PLACE = null; /* v1.866 (elevation): the drum writer's last PLACEMENT action — {p, o, s, lanes} — so ⌫ BACK removes only the stack that action placed, never older hits sharing the step */
let KP_REDO = { o: null, st: [] }; /* v1.866 (elevation): the drum writer's redo stack, twin of MINE_UNDO, keyed to the same card */
/* 2026-12-20 SECOND PASS: lane mutes in the drum / perc writer — a listening aid, never written into the pattern and
   cleared when the writer closes (kpDone, closeSheet, leaving the write tab). PLAY.drums / PLAY.perc read it. */
const LANE_MUTE = { drums: new Set(), perc: new Set() };
const laneMuteClear = () => {
  KP_STEP = true; /* leaving the writer: next time it opens on the keypad */
  LANE_MUTE.drums.clear();
  LANE_MUTE.perc.clear();
};
let KP_STEP = true; /* 2026-12-20 (Wim: "this is why we went with the calculator style editor"): the drum / perc writer
   opens on the keypad, whose pads are thumb-sized; ▦ GRID is a view of the whole bar (mute / solo, where the hits are)
   and a tap on a cell there jumps the keypad to that step. Not remembered: every visit opens on the keypad. */
let KP_COPYBAR = null; /* v1.866 (elevation): the ⋯ menu's copied bar — {lane: [[stepInBar, level, 1], ...]} */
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
function kpSetBars(p, O, K, W, n) {
  const old = O.rep || 4;
  if (n === old) return;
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
  read.append(el('b', '', 'BAR ' + (K.bar + 1)), ' ', el('span', '', 'STEP ' + (K.pos + 1)));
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
  toast(K.zoom ? 'Bar ' + (K.bar + 1) + ' loops' + (S.playing ? '.' : ' when you press PLAY.') : 'The whole pattern again.', 'keys');
}
function kpNavRow(p, O, K, W, read, moved, before, live) {
  const r = el('div', 'kpnavrow'),
    walk = d => {
      if (before) before();
      const L = kpLen(O),
        s = (K.bar * 16 + K.pos + d + L) % L,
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
      if (free > 4) {
        pic._grow = Math.min(160, (pic._grow || 0) + free - 2);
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
function kpGridRow(p, extra) {
  return row(
    btn('▦ FULL GRID', () => {
      S.kpGrid = 1;
      mineSheet(p, 'write');
    }),
    ...(extra || [])
  );
}
function kpClearRows(p, bar, clearBar, clearAll) {
  return [
    row(
      btn('CLEAR THIS BAR', () => {
        clearBar();
        toast('Bar ' + (bar() + 1) + ' cleared.');
      }),
      btn('CLEAR ALL BARS', () => {
        clearAll();
        toast('All bars cleared.');
      })
    ),
    row(btn('BACK TO THE KEYPAD', () => mineSheet(p, 'write'), 'gold'))
  ];
}
function kpMoreSheet(p, say, bar, clearBar, clearAll, mid) {
  sheet(b2 => {
    b2.append(
      el('h2', '', 'KEYPAD · TOOLS'),
      el('p', '', say),
      ...(mid || []),
      ...kpClearRows(p, bar, clearBar, clearAll)
    );
  });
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
if (typeof document !== 'undefined') {
  document.addEventListener('pointerup', kpHeldEnd);
  document.addEventListener('pointercancel', kpHeldEnd);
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
  const U = MINE_UNDO.st,
    at = s => O.ev.find(e => e[0] === s),
    snap = () => {
      U.push(JSON.stringify(O.ev));
      if (U.length > 40) U.shift();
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
    const b0 = K.bar,
      a = Math.min(kpLen(O) - 1, abs() + n);
    if (abs() + n > kpLen(O) - 1) {
      K.bar = (O.rep || 4) - 1;
      K.pos = 15;
    } else {
      K.bar = Math.floor(a / 16);
      K.pos = a % 16;
    }
    if (K.bar !== b0) {
      redraw();
      return;
    }
    kpLight();
  };
  /* ---- one typed note ---- */
  const writeNote = (idx, loud, live) => {
    const s = abs();
    snap();
    const span = O.ev.find(e => e[0] < s && s < e[0] + (e[2] || 1));
    if (span) span[2] = s - span[0];
    O.ev = O.ev.filter(e => e[0] !== s);
    const nx = O.ev.filter(q => q[0] > s).reduce((a, q) => Math.min(a, q[0]), 64),
      L = Math.max(1, Math.min(live ? (hstr ? 2 : 1) : hstr && K.len === 1 ? 2 : K.len || 1, live ? 64 : nx - s)); /* a string note is 2 steps at least, as before */
    const e = bass ? [s, idx, L] : hstr ? kpStrSet([s, 0, L], idx, ci()) : kpHkSet([s, 0, L, loud ? 'ha' : 'h'], idx);
    if (bass && loud) e[5] = 3;
    {
      const c = ci(); /* v1.848 the chord this note is written over */
      if (KP_WC[p] != null && c != null && c !== 14 && CH[c] && !(bass && idx === BLEAD)) e[KP_WC[p]] = c;
    }
    if (live && K.shift) {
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
        W.play(e, ci());
      } catch (x) {
        quiet(x);
      }
    if (live) {
      drawPic();
      kpLight();
      return e;
    }
    advance(K.len || 1);
    return e;
  };
  /* ---- the picture: view only, tap a bar to jump ---- */
  const pic = el('canvas', 'kppic');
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
      Y = m => (tight ? 19 : 22) + (1 - (m - lo) / (hi - lo)) * (h - (tight ? 27 : 40));
    kpGrid(g, 0, w, 18, h - 8, abs()); /* v1.835 the grid you can count, the step you type on lit */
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
        g.strokeStyle = '#e9b949';
        g.lineWidth = 1.6;
        g.strokeRect(X(k * 16) + 0.8, 17, w / 4 - 1.6, h - 25);
      }
    }
    const written = new Set(O.ev.map(e => e[0])),
      anchMarks = [] /* the steps the pin head is painted on — read by the tests (pic._anch) */,
      markTags = [] /* v1.880 the steps wearing a CREEP / RUN-UP tag — read by the tests (pic._marks) */,
      anchored = new Set(O.ev.filter(e => (bass ? e[7] : hstr ? e[8] : (e[3] || '').includes('k'))).map(e => e[0])),
      riding = new Set(lead ? O.ev.filter(e => (e[3] || '').includes('v')).map(e => e[0]) : []) /* ⇅ notes */,
      rideMarks = [],
      colour = new Set(O.ev.filter(e => kpColour(p, e)).map(e => e[0])) /* v1.833 colour notes stand out */,
      rub = new Set(O.ev.filter(e => kpTen(p, e) === 2).map(e => e[0])); /* v1.851 a rub in orange */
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
          nh = st.main ? (own ? 11 : 9) : 9;
        g.fillStyle = st.main && n.mv ? '#f3e6d0' : st.main && rub.has(n.s) ? KP_TEN_COL[2] : st.main && colour.has(n.s) ? '#a297e0' : st.col;
        g.globalAlpha = st.main ? (own ? 1 : 0.4) : 0.3;
        if (st.ghost) pic._ghosts.push({ q: st.q, s: n.s, m: n.m });
        g.beginPath();
        g.roundRect(X(n.s) + 0.75, Y(n.m) - nh / 2, nw, nh, 3);
        g.fill();
        if (st.main && anchored.has(n.s)) {
          g.globalAlpha = 1;
          g.strokeStyle = '#e9b949';
          g.lineWidth = 1.6;
          g.beginPath();
          g.roundRect(X(n.s) - 0.5, Y(n.m) - 6.5, nw + 2.5, 13, 4);
          g.stroke();
          /* v1.866 (Wim 2026-12-16: "make sure there is a way to view anchored notes clearly"): the pin head —
             a filled gold disc with a dark hole on the note's top-left corner. The outline alone read as
             AUTO's thin ring (same gold, same device, 1px against 1.6px); the disc is unmistakably a pin
             and stays legible at the smallest picture heights. */
          g.fillStyle = '#e9b949';
          g.beginPath();
          g.arc(X(n.s) + 0.75, Y(n.m) - 4.5, 3.4, 0, 7);
          g.fill();
          g.fillStyle = '#241a08';
          g.beginPath();
          g.arc(X(n.s) + 0.75, Y(n.m) - 4.5, 1.3, 0, 7);
          g.fill();
          anchMarks.push(n.s);
        }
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
      /* v1.846 AUTO ⚓ in the picture: a note that keeps its written pitch wears a thin gold ring; a note the rule had
         to move shows a small gold arrow (which way it went) */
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
        if (r === m0) {
          g.lineWidth = 1;
          g.beginPath();
          g.roundRect(x - 1, y - 6.5, nw + 2, 13, 4);
          g.stroke();
        } else {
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
    /* v1.851 TENSION STRIP (Captain Melody's tension view, phone-sized): along the bottom, every written note in its
       colour — gold a chord note, violet a soft colour note, orange a rub — so the loop's ups and downs read at a glance */
    {
      const mainNs = (sets.find(st => st.main) || { ns: [] }).ns;
      picHit = [];
      O.ev.forEach(e => {
        const tn = kpTen(p, e),
          len = Math.max(1, e[2] || 1);
        g.globalAlpha = 0.9;
        g.fillStyle = KP_TEN_COL[tn];
        g.fillRect(X(e[0]) + 0.5, h - 6, Math.max(2, X(len) - 1), 3);
        const n = mainNs.find(q => q.s === e[0]);
        if (n) picHit.push({ s: e[0], x0: X(e[0]), x1: X(e[0] + len), y: Y(n.m) });
      });
      g.globalAlpha = 1;
      pic._hit = picHit; /* read by the tests */
      pic._anch = anchMarks; /* the steps that wear the pin head — read by the tests */
      pic._ride = rideMarks; /* the steps that wear the ⇅ mark */
      pic._marks = markTags; /* v1.880 the steps that wear a CREEP / RUN-UP tag — read by the tests */
    }
    const cx = X(abs());
    g.strokeStyle = S.kpLive === p ? '#e4572e' : '#e9b949';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(cx, 18);
    g.lineTo(cx, h - 8);
    g.stroke();
    g.fillStyle = S.kpLive === p ? '#e4572e' : '#e9b949';
    g.beginPath();
    g.moveTo(cx - 4.5, 18);
    g.lineTo(cx + 4.5, 18);
    g.lineTo(cx, 25);
    g.fill();
    kpDimRep(g, X, h, O);
    kpBeats(g, X, K, w, w0);
  };
  /* THE PICTURE IS VIEW ONLY (Wim 2026-12-21: "no editing on the note roll"): no drag, no long press. A tap on a note
     puts the cursor on it (so the keys act on that note); a tap on empty space jumps to that bar. */
  let picHit = [],
    dragged = false;
  pic.addEventListener('pointerdown', ev => {
    dragged = false;
    const r = pic.getBoundingClientRect(),
      x = ev.clientX - r.left + (K.zoom ? K.bar * r.width : 0),
      y = ev.clientY - r.top,
      hit = picHit.find(n => x >= n.x0 - 6 && x <= Math.max(n.x1, n.x0 + 10) + 6 && Math.abs(y - n.y) <= 14),
      e = hit && at(hit.s);
    if (!e) return;
    dragged = true;
    K.bar = Math.floor(e[0] / 16) % (O.rep || 4);
    K.pos = e[0] % 16;
    redraw();
  });
  pic.addEventListener('click', ev => {
    if (dragged) {
      dragged = false;
      return;
    }
    const zs = kpTapStep(ev, pic, K, 0);
    if (zs != null) {
      K.pos = zs;
      redraw();
      return;
    }
    const r = pic.getBoundingClientRect(),
      k = Math.max(0, Math.min(3, Math.floor(((ev.clientX - r.left) / r.width) * 4))) % (O.rep || 4);
    if (k !== K.bar) {
      K.bar = k;
      K.pos = 0;
      redraw();
    }
  });
  /* ---- readout ---- */
  const read = el('p', 'minehint kpread');
  const kpLight = () => {
    /* pattern editor review fix 1: playing with PLAY IN off, the keys only sound — the readout says so
       (a tap that writes nothing must not look like a bug) and the keys wear a thin outline */
    if (S.playing && S.kpLive !== p) {
      kpSay(read, K, 'PLAYING · KEYS ONLY SOUND · ● PLAY IN TO RECORD');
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
          ? ' — OTHER WAY ⇅: RIDES'
          : ' — OTHER WAY ⚓: STAYS'
        : '') +
      (ce ? ' — ' + kpLenWord(ce[2] || 1).toUpperCase() : '') +
      /* v1.880 the readout names a note's articulation marks too */
      (ce && hstr && typeof ce[3] === 'string' ? (ce[3].includes('c') ? ' — CREEP' : '') + (ce[3].includes('u') ? ' — RUN-UP' : '') : '') +
      (held ? ' — DELETE TRIMS THIS NOTE' : '') +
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
      snap();
      const have = new Set(cur.map(x => x[0])),
        tones = bass ? [1, 5, 4, 5] : [0, 7, 4, 7];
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
    btn('🎲 DICE', () => {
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
    btn('⇆ MIRROR', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      snap();
      putBar(
        K.bar,
        cur.map(x => {
          const c = x.slice();
          c[0] = 16 - (x[0] + (x[2] || 1));
          return c;
        })
      );
      re();
      redraw();
    }),
    btn('⇅ FLIP', () => {
      const cur = getBar(K.bar);
      if (!cur.length) return toast('This bar is empty.');
      snap();
      const f = kOf(cur[0]);
      putBar(
        K.bar,
        cur.map(x => kPut(x.slice(), Math.max(0, Math.min(kMax, 2 * f - kOf(x)))))
      );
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
  const c = ci(),
    rp = (S.key + CH[c].off) % 12,
    chordPcs = CH[c].t.map(t => (rp + t) % 12),
    mainIdx = bass ? [1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6, 7] /* R..R↑, like the bass */,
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
  const sus = CH[c].t[1] === 5,
    keyPc = i => {
      try {
        return bass ? mineBassPc(i, c) : ((hookBtPitch(hkBt(i), c) % 12) + 12) % 12;
      } catch (x) {
        return null;
      }
    },
    is3 = i => (bass ? BLAD[i] === '3' : i % 7 === 2),
    is4 = i => (bass ? BLAD[i] === '4' : i % 7 === 3),
    dup = i => sus && is4(i) && keyPc(i) === keyPc(bass ? BLAD.indexOf('3') : i - 1),
    word = i => {
      const w0 = degWord(i);
      return sus && is3(i) ? w0.replace('3', '4') : w0;
    };
  const mkKey = (i, slim) => {
    const colour = bass ? ['2', '4', '6'].includes(BLAD[i]) : [1, 3, 5].includes(i % 7),
      /* v1.851 a colour key that would rub over this chord (a half step above a chord note) is orange */
      rubK = colour && !(sus && is3(i)) && keyPc(i) != null && chordPcs.includes((keyPc(i) + 11) % 12) && !chordPcs.includes(keyPc(i)),
      k = el(
        'button',
        'kpkey' +
          (slim ? ' slim' : '') +
          (dup(i) ? ' dup' : sus && is3(i) ? ' ct' : rubK ? ' col rub' : colour ? ' col' : isTone(i) ? ' ct' : '')
      ),
      lab = el('b', '', word(i)),
      sub = el('small', '', dup(i) ? 'SAME' : noteName(i));
    k.append(lab, sub);
    /* UI audit Phase 4: colour never carries meaning alone — every key class also wears a
       shape (● chord tone, ○ colour note, ▲ rub), named in the legend under the keys */
    if (k.classList.contains('rub')) k.append(el('i', 'kpmk', '▲'));
    else if (k.classList.contains('col')) k.append(el('i', 'kpmk', '○'));
    else if (k.classList.contains('ct')) k.append(el('i', 'kpmk', '●'));
    let fired = false;
    k.addEventListener('pointerdown', () => {
      fired = false;
      if (S.playing && S.kpLive !== p) {
        /* PLAY ALONG (Wim 2026-12-21): while the groove plays and ● PLAY IN is off, a key only sounds — over the chord
           under the playhead — and writes nothing. Stopped, the keys write step by step; recording, at the playhead. */
        fired = true;
        /* fix batch 2 (2026-12-22): the readout has always said this, but a tap that lands nothing still
           reads as a dead key — so the first play-along tap of a playing stretch says it out loud, at the
           tap itself. alongTick re-arms the line when the transport stops or PLAY IN takes over. */
        if (!K.alongSaid) {
          K.alongSaid = true;
          const along =
            'Playing along — the keys only sound now, nothing is written. ● PLAY IN records at the playhead; stop the groove to write step by step.';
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
      if (S.kpLive === p) {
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
  const slimRow = el('div', 'kpslim');
  (bass ? [0, 9, 10] : [8, 9, 11]).forEach(i => slimRow.append(mkKey(i, true)));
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
      here = at(abs()),
      pinBtn = el(
        'button',
        'kpkey slim kpstack' + (K.arm || (here && (rideKey ? isRide(here) : isAnch(here))) ? ' ct' : '')
      );
    const liveNow = S.kpLive === p;
    /* pattern editor review fix 2: one symbol per pattern (⇅ in a STAYS pattern, ⚓ in a RIDES one — the
       symbol is what the note becomes) and ONE word, OTHER WAY; the readout says what it does. While
       recording the key is a hold-shift — the start toast says so (fix 4). */
    pinBtn.append(el('b', '', rideKey ? '⇅' : '⚓'), el('small', '', 'OTHER WAY'));
    if (liveNow) {
      /* while recording the key is a SHIFT: hold it with one finger, play with the others — those notes do the other
         thing (⇅ ride in a STAYS hook, ⚓ stay otherwise). Let go and the keys play plain notes again. */
      pinBtn.classList.add('kpshift');
      const on = () => {
          K.shift = true;
          pinBtn.classList.add('ct');
        },
        off = () => {
          K.shift = false;
          pinBtn.classList.remove('ct');
        };
      pinBtn.addEventListener('pointerdown', on);
      pinBtn.addEventListener('pointerup', off);
      pinBtn.addEventListener('pointercancel', off);
      pinBtn.addEventListener('pointerleave', off);
    }
    pinBtn.addEventListener('click', () => {
      if (liveNow) return; /* a shift, not a toggle, while recording */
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
    /* STAYS / RIDES on the keypad itself: the whole pattern, one tap. Pattern editor review fix 3: this ALL key
       (and the tweak page's chip) is where the switch lives — for the strings too now; their slim row's 'many'
       grid is built for seven keys, so ALL takes the seventh seat and TOOLS loses its copy. Fix 6: on a small
       phone the RIDES state shortens to the symbol alone, so nothing is cut at the edge. */
    const allBtn = el('button', 'kpkey slim kpall kpstack' + (O.auto ? ' ct' : ''));
    allBtn.append(el('b', '', 'ALL'), el('small', '', O.auto ? 'STAYS' : KP_SM ? '⇅' : '⇅ RIDES'));
    allBtn.addEventListener('click', () => {
      snap();
      O.auto = O.auto ? 0 : 1;
      re();
      toast(
        O.auto
          ? 'STAYS — your notes keep their pitch while the chords move; only a note that would clash is nudged.'
          : '⇅ RIDES — every note moves with the chord.'
      );
      redraw();
    });
    slimRow.append(allBtn);
  }
  if (hstr) {
    /* v1.880 CREEP / RUN-UP — articulation marks on the note under the cursor (strings only):
       CREEP lifts the note's own last stretch a half step and comes home; RUN-UP climbs four
       half steps into the note, counted back from the pitch it lands on. They ride at ev[3]
       as flag letters ('c' / 'u'), like the hook's flags. No numbers anywhere: the mark is
       the whole setting. */
    const mkTog = (lab, sub, flag, onMsg, offMsg) => {
      const here = at(abs()),
        on = here && typeof here[3] === 'string' && here[3].includes(flag),
        b = el('button', 'kpkey slim' + (on ? ' ct' : ''));
      b.append(el('b', '', lab), el('small', '', on ? 'ON' : sub));
      b.addEventListener('click', () => {
        const e = at(abs());
        if (!e) return toast('Put the cursor on a note first — the mark sits on a note.');
        snap();
        const f = typeof e[3] === 'string' ? e[3] : '';
        e[3] = f.includes(flag) ? f.replace(flag, '') : f + flag;
        if (!e[3]) delete e[3];
        re();
        toast(e[3] && e[3].includes(flag) ? onMsg : offMsg);
        redraw();
      });
      return b;
    };
    slimRow.append(
      mkTog('CREEP', 'MARK', 'c', 'CREEP on — the note’s last stretch lifts a half step, then comes home.', 'Creep off.'),
      mkTog('RUN-UP', 'MARK', 'u', 'RUN-UP on — four half steps climb into this note.', 'Run-up off.')
    );
  }
  let kpLiveRef = null;
  {
    /* v1.851 ● PLAY IN (back, on the keypad itself): the groove plays and the keys write where the playhead is —
       counted from the chord under it, the length how long you hold. Every round adds to what is there (overdub),
       UNDO takes back a note at a time. Tap again to stop writing; the groove keeps playing. */
    const on = S.kpLive === p,
      /* pattern editor review fix 4: while recording the button is a bright solid red ■ STOP
         (the old dark red + blink read as disabled) */
      liveBtn = el('button', 'kpliv' + (on ? ' live' : ''), on ? '■ STOP' : '● PLAY IN');
    kpLiveRef = liveBtn;
    liveBtn.addEventListener('click', () => {
      ensureAudio();
      S.kpLive = on ? null : p;
      K.shift = false;
      if (S.kpLive && !S.playing) start();
      toast(
        S.kpLive
          ? 'Recording · hold ' + (lead && O.auto ? '⇅' : '⚓') + ' for ' + (lead && O.auto ? 'ride notes' : 'stay notes')
          : 'Play in off — the keys write step by step again.',
        S.kpLive ? 'keys' : undefined
      );
      redraw();
    });
    /* PLAY IN goes in the footer now (Wim 2026-12-21: make it obvious) */
  }
  if (S.kpLive === p) {
    /* the playhead drives the cursor; at a new bar the keys are rebuilt for its chord (not while a key is held) */
    let lastSt = -1;
    const tick = () => {
      if (!document.body.contains(pic) || S.kpLive !== p) return;
      const st0 = mineLiveStep(),
        st = st0 == null ? null : st0 % kpLen(O);
      if (st != null && st !== lastSt) {
        lastSt = st;
        if (S.kpErase === p) {
          const gone = O.ev.find(q => q[0] === st);
          if (gone) {
            snap();
            O.ev = O.ev.filter(q => q !== gone);
            re();
          }
        }
        const bar = Math.floor(st / 16);
        if (bar !== K.bar && !S.kpHeld) {
          K.bar = bar;
          K.pos = st % 16;
          redraw();
          return;
        }
        if (bar === K.bar) K.pos = st % 16;
        drawPic();
        kpLight();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  /* pattern editor review fix 1: the play-along state follows the transport — when the groove starts or
     stops under an open keypad, the readout and the keys' outline change with it, not on the next edit */
  {
    let lastAlong = S.playing && S.kpLive !== p;
    const alongTick = () => {
      if (!document.body.contains(pic)) return;
      const a = S.playing && S.kpLive !== p;
      if (a !== lastAlong) {
        lastAlong = a;
        if (!a) K.alongSaid = false; /* fix batch 2: a new playing stretch may say the play-along line again */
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
    mkAct('DELETE', () => {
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
    restBtn,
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
    mkAct('⇥ LONGER', () => {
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
      O.ev = JSON.parse(j);
      re();
      redraw();
    }),
    humBtn = p === 'bass' || p === 'lead' ? btn('🎤 HUM IT', () => humSheet(p)) : null,
    magicBtn = btn('✨ MAGIC', () => {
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
  const toolsSheet = () => {
    sheet(b2 => {
      b2.append(
        el('h2', '', 'KEYPAD · TOOLS'),
        el('p', '', 'The jobs for the bar you are on, and the extras. The keys stay on the keypad — the sound is SOUND ▾ at the top of the page.'),
        /* short phones: the slim row (OTHER WAY, ALL, the marks) and its legend live
           here — the page has no room for them under the keys (Phase 6 compaction) */
        ...(KP_SMALL ? [kpleg, slimRow] : []),
        ...(ghostRow ? [ghostRow] : []),
        jobs,
        tools,
        row(btn('🎁 BORROW A RHYTHM', borrowSheet), btn('👆 TAP IT IN', tapSheet)),
        /* v1.927 UI pass: the hook's other starts, which lived on the START chooser (gone), sit behind ✨ NEW HOOK beside MOOD
           (no extra row: the sheet must fit a 360x640 phone). Starting empty is CLEAR ALL BARS below */
        row(
          btn('👻 GHOSTS' + (S.ghOn === false ? ' · OFF' : ''), ghostSheet),
          btn('🎚 MOOD', moodSheet),
          ...(p === 'lead'
            ? [
                btn('✨ NEW HOOK', () =>
                  sheet(b3 => {
                    b3.append(
                      el('h2', '', 'A NEW HOOK'),
                      el('p', '', 'Start the hook again: from the top notes of your chords, from one pushed note, or as an arp.'),
                      row(
                        btn('✨ FROM THE CHORDS', () => mineStart('lead', 'top')),
                        btn('✨ ONE NOTE', () => mineStart('lead', 'one'))
                      ),
                      row(
                        btn('🎛 ARP DESIGNER', () => {
                          S.mineArp = true;
                          S.mineNew = false;
                          mineSheet('lead', 'write');
                        })
                      ),
                      row(btn('BACK TO THE KEYPAD', () => mineSheet('lead', 'write'), 'gold'))
                    );
                  })
                )
              ]
            : [])
        ),
        /* no second UNDO here (2026-12-23, Wim): it is in the bottom bar */
        row(
          ...(humBtn ? [humBtn] : []),
          magicBtn,
          btn('▦ FULL GRID', () => {
            S.kpGrid = 1;
            mineSheet(p, 'write');
          })
        ),
        ...kpClearRows(
          p,
          () => K.bar,
          () => {
            snap();
            putBar(K.bar, []);
            re();
            mineSheet(p, 'write');
          },
          () => {
            snap();
            O.ev = [];
            re();
            mineSheet(p, 'write');
          }
        )
      );
    });
  };
  /* Phase 6: the writer's foot row is gone — UNDO · SOLO · TOOLS · KNOBS live on the
     walk's bottom bar. A waiting ghost suggestion still says so on the TOOLS button
     (the bar reads toolsLabel), so moving it behind the tap hides nothing. */
  MINE_BAR = {
    p,
    undo: () => undoBtn.click(),
    tools: toolsSheet,
    toolsLabel: ghostEv ? '🧰 TOOLS · 👻' : '🧰 TOOLS',
    done: () => kpDone(p, O)
  };
  /* HOLD TO ERASE (Wim 2026-12-21): while recording, the step row is one wide key — hold it and every note the
     playhead passes is wiped, let go and it stops. */
  if (S.kpLive === p) {
    acts.textContent = '';
    const er = el('button', 'kpact kperase', '✋ HOLD TO ERASE');
    er.addEventListener('pointerdown', () => {
      S.kpErase = p;
      er.classList.add('on');
    });
    const off = () => {
      S.kpErase = null;
      er.classList.remove('on');
    };
    er.addEventListener('pointerup', off);
    er.addEventListener('pointerleave', off);
    er.addEventListener('pointercancel', off);
    acts.append(er);
  }
  /* ---- assemble ---- */
  /* v1.927 UI pass: a crowded slim row (strings: seven keys of ~43px) stacks name over label in smaller type, nothing cut */
  slimRow.classList.toggle('many', slimRow.children.length > 5);
  /* UI audit Phase 4: the key shapes' legend — colour is never the only carrier */
  const kpleg = el('div', 'kplegend');
  kpleg.innerHTML =
    '<span class="kpmk-ct">● CHORD</span><span class="kpmk-col">○ COLOUR</span><span class="kpmk-rub">▲ RUB — MOVES OR STAYS OUT</span>';
  /* Phase 6: PLAY IN shares the readout's row (in the sheet it sat in the foot
     beside TOOLS and DONE; the bottom bar holds those two now, and the page is
     shorter than the sheet was — the row is the compaction that pays for it).
     On a short phone (<=700px) the slim row and its legend move under TOOLS:
     they are per-note tools, and the keys need the room (see toolsSheet). */
  const navRow = kpNavRow(p, O, K, W, read, ch => (ch ? redraw() : kpLight()), null, kpLiveRef);
  const KP_SMALL = window.innerHeight < 620; /* was <= 700: since the writers' one top row (2026-12-23) a 640 px phone has the room, the note picture had taken it */
  b.append(pic, navRow, keys, ...(KP_SMALL ? [] : [kpleg, slimRow]), acts);
  kpGrowPic(pic, () => drawPic()); /* the picture takes the page's free height (2026-12-20) */
  requestAnimationFrame(drawPic);
  kpHint(p); /* v1.843 Sgt. Groove says once what →, ⚓ and POP NOTE do */
  kpLight();
}

/* ================= THE DRUM KEYPAD (drums + perc) =================
   Same typer, sound keys instead of degree keys: one key per lane.
   The press cycle (Wim, 2026-12-15): the FIRST tap on an empty step
   places the hit WITH ACCENT — the disco default — further taps walk
   it down through the levels (mid, soft) and then off; the accent
   toggles on and off along the way. Hold = an accent straight away.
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
      KP_PLACE = null; /* ...and ends the last placement action (hit() re-marks after its own snap, below) */
    },
    forgetPlace = () => (KP_PLACE = null), /* any edit that is not a pad placement ends the last placement action */
    re = () => {
      kpTile(O);
      W.store();
      W.apply(O);
    },
    redraw = () => mineSheet(p, 'write'),
    abs = () => K.bar * 16 + K.pos;
  const advance = () => {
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
  /* v1.866 (assessment fix 1): navigation disarms the two-sounds-at-once stack
     window — a picture tap, a ‹ › walk, NEXT or BACK between hits means the
     next pad tap types where the cursor STANDS, never back on the last hit's
     step. Stacking stays for true near-simultaneous pad taps only. */
  const disarmStack = () => {
    KP_STACK = { p: null, t: 0, s: -1, lanes: [] };
  };
  let drawEveryLab = () => {}; /* the EVERY row's lane label — the real one is wired where the row is built */
  const hit = (lane, loud) => {
    /* v1.835 TWO SOUNDS AT ONCE (Wim's editor review: drums are stacked, the typer was one sound per step):
       a different sound tapped within 0.4 s of the last lands on the SAME step — kick + hat, snare + clap —
       and the cursor moves on once. The same sound again is a new step, so HAT HAT HAT still types 16ths. */
    const now = performance.now(),
      stack = KP_STACK.p === p && now - KP_STACK.t < 400 && KP_STACK.s >= 0 && !KP_STACK.lanes.includes(lane),
      s = stack ? KP_STACK.s : abs();
    KP_STACK = stack ? { ...KP_STACK, t: now, lanes: [...KP_STACK.lanes, lane] } : { p, t: now, s, lanes: [lane] };
    S.mineRow = lane; /* the app's own "row being worked on" — the EVERY stamp reads it, so it survives this writer's redraws */
    drawEveryLab(); /* the EVERY row names this lane from now on */
    const rowArr = O.rows[lane],
      old = rowArr.find(e => e[0] === s),
      had = !!old, /* a tap that finds a hit here CYCLES it — see the cursor rule at the end */
      prevPlace = KP_PLACE; /* snap() ends the last placement action; a stacking tap carries its own stack's mark over the snap */
    snap();
    /* the press cycle (Wim, 2026-12-15 23:36): first press = ACCENT, then onward
       through the levels — mid, soft — then off. placed = the level the step
       ends on (null = erased), and the preview plays exactly that level. */
    let placed = null;
    if (old && !loud) {
      if (old[1] >= 2) {
        old[1] = 1;
        placed = 1;
      } else if (old[1] === 1) {
        old[1] = 0;
        placed = 0;
      } else O.rows[lane] = rowArr.filter(e => e !== old);
    } else {
      O.rows[lane] = rowArr.filter(e => e[0] !== s);
      O.rows[lane].push([s, 2, 1]);
      O.rows[lane].sort((x, y) => x[0] - y[0]);
      placed = 2;
    }
    /* v1.866 (elevation): remember what this tap PLACED — a fresh hit, or a
       hold that re-placed one — as the last placement action, merging the
       lanes of one stack. A tap that only cycled a level (or removed a hit)
       ends the action. ⌫ BACK removes exactly this stack, nothing older. */
    if (placed != null && (!had || loud)) {
      if (stack && prevPlace && prevPlace.o === O && prevPlace.s === s) {
        KP_PLACE = prevPlace;
        if (!KP_PLACE.lanes.includes(lane)) KP_PLACE.lanes.push(lane);
      } else KP_PLACE = { p, o: O, s, lanes: [lane] };
    } else forgetPlace();
    re();
    if (ctx && placed != null)
      try {
        W.play([s, placed], 0);
      } catch (x) {
        quiet(x);
      }
    /* v1.866 (assessment fix 2): the cursor advances only when a tap PLACES a
       new hit. A tap that cycles an existing hit (the level walk, or the tap
       that removes it) leaves the cursor standing, so repeated taps on the
       same pad walk that hit's level down — what hands expect. */
    if (stack || had) drawPic();
    else advance();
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
  let gridPlay = () => {}; /* grid mode wires this to light the playing column */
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
  };
  /* v1.865 tap the picture to JUMP the cursor to that step (Wim: "you cannot
     get left and right on the grid" — the tap used to change only the bar and
     reset the step to 0). The picture stays view-only: a tap never writes,
     raises or erases a hit, it only moves where the keys will type. */
  pic.addEventListener('click', ev => {
    disarmStack(); /* a picture tap is navigation: the next pad tap types HERE, not on the last hit's step */
    const r = pic.getBoundingClientRect(),
      zs = kpTapStep(ev, pic, K, KP_GX),
      s = zs != null ? K.bar * 16 + zs : Math.max(
        0,
        Math.min(63, Math.floor(((ev.clientX - r.left - KP_GX) / (r.width - KP_GX)) * 64))
      ),
      bar = Math.floor(s / 16) % (O.rep || 4);
    if (bar === K.bar && s % 16 === K.pos) return;
    const barChanged = bar !== K.bar;
    K.bar = bar;
    K.pos = s % 16;
    if (barChanged) redraw();
    else {
      drawPic();
      drawRead();
    }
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
      ' — TAP PICTURE = JUMP · TAP = ACCENT, THEN SOFTER, THEN OFF · 2 AT ONCE = 1 STEP'
    );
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
      },
      () => disarmStack()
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
        gridPlay(ps); /* grid mode: the playing column lights in the big grid */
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
  const sndRow = el('div', 'kpsnd kpdsnd');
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
    btn('⇆ MIRROR', () => {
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
  const keys = el('div', 'kpkeys kpdrum');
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
        k.classList.add('loud');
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
  /* ---- EVERY: stamp the last-tapped voice on a grid (v1.866, Wim
     2026-12-16 00:34: "a way to easily add a every 1 2 4 8 patterns";
     00:35: "Just to get a quick pattern going" — a STARTER, not a layer).
     One tap SETS that voice's row to a hit every N steps across all four
     bars, on the cursor's phase (see fixes 4+5 below): an accent on the
     beat steps (1, 5, 9, … of each bar), a mid hit elsewhere — the level
     comes from the grid alone, so the chip tells you exactly what you
     will get. The stamp writes
     ORDINARY hits, indistinguishable from tapped ones: the press cycle,
     CLEAR STEP and UNDO treat them exactly like hand-placed hits. One
     snapshot covers the whole stamp, so one UNDO takes it all back. */
  /* v1.866 (assessment fixes 4+5): the row NAMES its lane — "EVERY · HAT",
     the last pad tapped, read by the same armedLane() the stamp uses and
     updated live by hit() — and the stamp takes its PHASE from the cursor:
     it stamps the steps congruent to the cursor step modulo N across all
     four bars, so cursor on the first offbeat + EVERY 2 stamps the offbeat
     grid (the toast states the rule). The level rule is unchanged — accent
     where a step is a beat step, mid elsewhere — and the grid alone decides:
     an offbeat phase never lands on a beat step, so an offbeat stamp comes
     out all mid; a phase on a beat step (4 with EVERY 8) comes out all
     accents. */
  const armedLane = () => (lanes.includes(S.mineRow) ? S.mineRow : lanes[0]),
    everyLab = el('span', 'kpeverylab', '');
  drawEveryLab = () => (everyLab.textContent = 'EVERY · ' + lname[armedLane()]);
  drawEveryLab();
  const mirrorBtn = [...jobs.children].find(x => /MIRROR/.test(x.textContent));
  const everyRow = el('div', 'kpevery');
  everyRow.append(everyLab);
  [1, 2, 4, 8].forEach(n => {
    const c = btn('' + n, () => {
      const l = armedLane(); /* the last-tapped voice (hit() keeps S.mineRow); none yet → the first lane */
      snap();
      const ph = abs() % n,
        cl = [];
      for (let s = ph; s < 64; s += n) cl.push([s, s % 4 === 0 ? 2 : 1, 1]);
      O.rows[l] = cl;
      re();
      redraw();
      toast(
        n === 1
          ? lname[l] + ' stamped on every step. UNDO goes back.'
          : lname[l] + ' stamped every ' + n + ' steps from step ' + (K.pos + 1) + '. UNDO goes back.'
      );
    });
    c.classList.add('kpevchip');
    everyRow.append(c);
  });
  /* THE DRUMS' TWO BOTTOM ROWS ARE GONE (2026-12-23, Wim: "what does this do? And it takes up too much space"): EVERY, CLEAR STEP,
     CLEAR LANE and MIRROR live under TOOLS, DELETE stands in the row above the pads; the pads and the picture take the room */
  const delBtn = btn('DELETE', () => {
      disarmStack();
      if (K.pos === 0 && K.bar === 0) return toast('First step — there is nothing before it.');
      if (K.pos > 0) K.pos--;
      else {
        K.bar--;
        K.pos = 15;
      }
      /* v1.866 (elevation) BACK SCOPE: the backspace takes out only the
         stack your last placement action put on the step it lands on —
         hits that were already there, or came from jobs and stamps,
         survive. With no placement waiting on that step, BACK just
         steps back. */
      const s = abs();
      if (KP_PLACE && KP_PLACE.o === O && KP_PLACE.s === s) {
        const hitLanes = KP_PLACE.lanes.filter(l => (O.rows[l] || []).some(e => e[0] === s));
        if (hitLanes.length) {
          snap();
          hitLanes.forEach(l => (O.rows[l] = O.rows[l].filter(e => e[0] !== s)));
          re();
        }
        KP_PLACE = null;
      }
      redraw();
    });
  const clearRow = row(
    btn('CLEAR STEP', () => {
      const s = abs();
      if (lanes.some(l => (O.rows[l] || []).some(e => e[0] === s))) {
        snap();
        lanes.forEach(l => (O.rows[l] = O.rows[l].filter(e => e[0] !== s)));
        re();
        redraw();
      } else toast('Nothing on this step to clear.');
    }),
    /* v1.866 (elevation) CLEAR LANE: CLEAR STEP's scope sibling — the armed
       lane (the EVERY row's lane), all four bars, under one snapshot. */
    btn('CLEAR LANE', () => {
      const l = armedLane();
      if (!(O.rows[l] || []).length) return toast('The ' + lname[l] + ' lane is already empty.');
      snap();
      O.rows[l] = [];
      re();
      redraw();
      toast(lname[l] + ' lane cleared. UNDO goes back.');
    })
  );
  /* Phase 6: no foot row of its own — UNDO · TOOLS · KNOBS are on the bottom bar,
     and REDO moved under TOOLS (the ⋯ sheet), as the phase prescribes. */
  const redoAct = () => {
    /* v1.866 (elevation) REDO: UNDO's twin — one UNDO too many after a big
       stamp is no longer the end of it. Any fresh edit (snap) empties the
       redo stack, so REDO only ever replays what UNDO just stepped over. */
    const j = R.pop();
    if (j == null) return toast('Nothing to redo.');
    U.push(JSON.stringify(O.rows));
    if (U.length > 40) U.shift();
    forgetPlace();
    O.rows = JSON.parse(j);
    re();
    redraw();
  };
  MINE_BAR = {
    p,
    undo: () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      R.push(JSON.stringify(O.rows)); /* v1.866 (elevation): the state stepped away from becomes REDO's */
      forgetPlace();
      O.rows = JSON.parse(j);
      re();
      redraw();
    },
    tools: () =>
      kpMoreSheet(
        p,
        'EVERY stamps the drum you tapped last on every 1st, 2nd, 4th or 8th step, counted from the step you are on.',
        () => K.bar,
        () => {
          snap();
          putBar(K.bar, {});
          re();
          mineSheet(p, 'write');
        },
        () => {
          snap();
          lanes.forEach(l => (O.rows[l] = []));
          re();
          mineSheet(p, 'write');
        },
        [
          kpGridRow(p),
          /* v1.866 (elevation) COPY / PASTE BAR: SAME only reaches the bar
             before; this carries any bar to any bar — copy here, walk to
             the bar you want, paste from this same menu. */
          row(
            btn('⧉ COPY THIS BAR', () => {
              KP_COPYBAR = JSON.parse(JSON.stringify(getBar(K.bar)));
              mineSheet(p, 'write');
              toast('Bar ' + (K.bar + 1) + ' copied — go to the bar you want, then PASTE BAR from ⋯.');
            }),
            btn('PASTE BAR', () => {
              if (!KP_COPYBAR) return toast('Copy a bar first.');
              snap();
              putBar(K.bar, JSON.parse(JSON.stringify(KP_COPYBAR)));
              re();
              mineSheet(p, 'write');
              toast('Pasted into bar ' + (K.bar + 1) + '. UNDO goes back.');
            })
          ),
          row(btn('↪ REDO', redoAct)),
          everyRow,
          clearRow,
          ...(mirrorBtn ? [row(mirrorBtn)] : [])
        ]
      ),
    done: () => {
      if (S.walkSolo === p) walkSolo(null); /* v1.866 (elevation): leave the writer, the band comes back — the walk screen's rule */
      kpDone(p, O);
    }
  };
  if (KP_STEP) {
    /* STEP MODE: the keypad as before (pads type where the cursor stands); ▦ GRID goes back to the tap grid */
    const gb = btn('▦ GRID', () => {
      KP_STEP = false;
      mineSheet(p, 'write');
    });
    gb.classList.add('kpgridbtn');
    if (mirrorBtn) mirrorBtn.remove();
    jobs.append(gb, delBtn);
    b.append(pic, nav, jobs, keys);
    kpGrowPic(pic, () => drawPic()); /* the picture takes the page's free height (2026-12-20) */
    requestAnimationFrame(drawPic);
    drawRead();
    return;
  }
  /* ---- GRID MODE (Wim 2026-12-20: "make it visually more pleasing and easier to use", picked 1-3): one bar large,
     every lane a row of 16 cells — no cursor, no pads. The cells are too narrow to write on (see tapCell):
     a tap jumps the keypad to that step and lane; the press cycle itself lives on the keypad. The 4-bar
     picture above becomes a slim strip that picks the bar; the pattern helpers live behind IDEAS; the
     keypad stays one switch away (STEP MODE in IDEAS). ---- */
  b.classList.add('kpgridmode');
  pic._fixedH = 46;
  const grid = el('div', 'kpgrid'),
    cells = {},
    labs = {};
  const lvOf = (l, st) => {
    const e = (O.rows[l] || []).find(x => x[0] === st);
    return e ? e[1] || 0 : -1;
  };
  const knobSet = () => {
    const out = {};
    kpKnobHits(p, O, lanes).forEach(([st, li]) => (out[lanes[li] + ':' + st] = 1));
    return out;
  };
  const drawGrid = () => {
    const kh = knobSet();
    lanes.forEach(l => {
      labs[l].classList.toggle('on', armedLane() === l);
      labs[l].parentNode.classList.toggle('muted', !!(LANE_MUTE[p] && LANE_MUTE[p].has(l)));
      cells[l].forEach((c, i) => {
        const st = K.bar * 16 + i,
          v = lvOf(l, st);
        c.className = 'kpgc' + (v >= 0 ? ' lv' + v : kh[l + ':' + st] ? ' knob' : '') + (Math.floor(i / 4) % 2 ? ' alt' : '') + (i % 4 === 0 ? ' beat' : '');
      });
    });
    barLab.textContent = 'BAR ' + (K.bar + 1) + ' · ' + (() => {
      try {
        return chordName(slotAtS(K.bar, K.pos));
      } catch (x) {
        return '';
      }
    })();
  };
  const tapCell = (l, i) => {
    /* the cells are too narrow to write with a thumb (16 across a phone, ~18 px): a tap takes you to the keypad on that
       step and lane instead (Wim picked this 2026-12-20) */
    S.mineRow = l;
    K.pos = i;
    KP_STEP = true;
    mineSheet(p, 'write');
  };

  lanes.forEach((l, li) => {
    const r = el('div', 'kpgrow');
    r.style.setProperty('--lane', KP_LANE_COL[li % KP_LANE_COL.length]);
    const lb = el('button', 'kpglab', lname[l]);
    /* the lane name: tap = mute / unmute this lane, hold = solo it (all others muted), a tap on a soloed lane brings
       every lane back. Hearing aids only: nothing is written, the mutes end when the writer closes. */
    let lpT = null,
      lpFired = false;
    lb.addEventListener('pointerdown', () => {
      lpFired = false;
      lpT = setTimeout(() => {
        lpFired = true;
        const M = LANE_MUTE[p] || new Set(),
          soloed = lanes.every(q => q === l || M.has(q)) && !M.has(l);
        M.clear();
        if (!soloed) lanes.forEach(q => q !== l && M.add(q));
        S.mineRow = l;
        drawGrid();
        toast(soloed ? 'Every lane back.' : lname[l] + ' alone — tap its name to bring the others back.');
      }, 450);
    });
    lb.addEventListener('pointerleave', () => lpT && clearTimeout(lpT));
    lb.addEventListener('click', () => {
      if (lpT) clearTimeout(lpT);
      if (lpFired) {
        lpFired = false; /* this click ends the hold that soloed */
        return;
      }
      const M = LANE_MUTE[p] || new Set(),
        soloed = lanes.every(q => q === l || M.has(q)) && !M.has(l) && M.size;
      if (soloed) M.clear();
      else if (M.has(l)) M.delete(l);
      else M.add(l);
      S.mineRow = l;
      drawGrid();
    });
    labs[l] = lb;
    const cs = el('div', 'kpgcells');
    cells[l] = [];
    for (let i = 0; i < 16; i++) {
      const c = el('button', 'kpgc');
      c.addEventListener('click', () => tapCell(l, i));
      cells[l].push(c);
      cs.append(c);
    }
    r.append(lb, cs);
    grid.append(r);
  });
  gridPlay = ps => {
    if (ps >= 0) ps %= kpLen(O);
    /* FOLLOW: while the groove plays and no bar is looped, the grid shows the bar that is playing */
    if (ps >= 0 && S.barLoop == null && Math.floor(ps / 16) !== K.bar) {
      K.bar = Math.floor(ps / 16);
      K.pos = 0;
      drawGrid();
      drawPic();
    }
    lanes.forEach(l =>
      cells[l].forEach((c, i) => c.classList.toggle('ph', ps >= 0 && Math.floor(ps / 16) === K.bar && ps % 16 === i))
    );
  };
  /* the bar row: ‹ BAR n · chord › (the strip above picks a bar too) */
  const goBar = d => {
    const nb = K.bar + d;
    if (nb < 0 || nb >= (O.rep || 4)) return toast(nb < 0 ? 'Bar 1 is the first bar.' : 'That is the last bar — the pattern loops from here.');
    K.bar = nb;
    K.pos = 0;
    pinBar();
    drawGrid();
    drawPic();
  };
  /* picking a bar while the groove plays loops that bar, so it stays under your fingers (🔁 lets go: FOLLOW again) */
  const pinBar = () => {
    if (S.playing || S.barLoop != null) S.barLoop = K.bar;
    drawLoop();
  };
  const barLab = el('span', 'kpbarlab', ''),
    barL = btn('‹', () => goBar(-1)),
    barR = btn('›', () => goBar(1));
  barL.classList.add('kpwalk');
  barR.classList.add('kpwalk');
  const loopB = btn('🔁', () => {
      S.barLoop = S.barLoop == null ? K.bar : null;
      if (S.barLoop != null && !S.playing) start();
      drawLoop();
      toast(S.barLoop != null ? 'Bar ' + (K.bar + 1) + ' loops — 🔁 again to hear all four.' : 'All four bars — the grid follows the music.');
    }),
    helpB = btn('?', () => gridHint(true));
  loopB.classList.add('kploop');
  helpB.classList.add('kphelp');
  const drawLoop = () => loopB.classList.toggle('on', S.barLoop != null);
  const gridHint = force => {
    let seen = false;
    try {
      seen = localStorage.getItem('dd_gridhint') === '1';
      localStorage.setItem('dd_gridhint', '1');
    } catch (x) {
      quiet(x);
    }
    if (force || !seen)
      toast('The whole bar. Tap a cell to write there on the keypad. Tap a lane name to mute it, hold it to solo. 🔁 loops this bar.');
  };
  const barRow = el('div', 'kpbarrow');
  barRow.append(barL, barLab, loopB, helpB, barR);
  /* FIX BATCH 3 (test drive, 2026-12-22): the grid's one explanation was a first-visit toast —
     after that, a tap bouncing to the keypad read as being thrown out of an editor. The tap's job
     now stands in the view, in the hint style, where the ? button's line always belonged. */
  const gridHintLine = el(
    'p',
    'minehint',
    'The whole bar at a glance. Tap a cell to type it on the keypad. Tap a lane name to mute it, hold it to solo.'
  );
  /* a tap on the strip picks that bar (no redraw of the whole sheet) */
  pic.addEventListener(
    'click',
    ev => {
      ev.stopImmediatePropagation();
      const r = pic.getBoundingClientRect(),
        k = Math.max(0, Math.min(3, Math.floor(((ev.clientX - r.left - KP_GX) / (r.width - KP_GX)) * 4)));
      K.bar = k % (O.rep || 4);
      K.pos = 0;
      pinBar();
      drawGrid();
      drawPic();
    },
    true
  );
  /* IDEAS: the pattern helpers, EVERY and the clears, and the way back to the keypad */
  const ideas = btn('💡 IDEAS ▾', () =>
    sheet(b2 => {
      kpSheetUnderTopBar();
      b2.classList.add('minebox');
      const stepBtn = btn('⌨ BACK TO THE KEYPAD', () => {
        KP_STEP = true;
        mineSheet(p, 'write');
      });
      b2.append(
        el('h2', '', 'IDEAS · BAR ' + (K.bar + 1)),
        el('p', 'minehint', 'SAME copies the bar before, FILL and MIRROR work on this bar, VARY ALL nudges all four. EVERY stamps the ' + lname[armedLane()] + ' lane (tap a lane name to pick another).'),
        jobs,
        everyRow,
        row(
          btn('CLEAR LANE · ' + lname[armedLane()], () => {
            const l = armedLane();
            if (!(O.rows[l] || []).length) return toast('The ' + lname[l] + ' lane is already empty.');
            snap();
            O.rows[l] = [];
            re();
            mineSheet(p, 'write');
            toast(lname[l] + ' lane cleared. UNDO goes back.');
          }),
          btn('CLEAR BAR ' + (K.bar + 1), () => {
            snap();
            putBar(K.bar, {});
            re();
            mineSheet(p, 'write');
          })
        ),
        row(stepBtn),
        row(btn('◂ BACK TO THE GRID', () => mineSheet(p, 'write'), 'gold'))
      );
    })
  );
  ideas.classList.add('kpideas');
  sndRow.append(ideas);
  b.append(pic, barRow, gridHintLine, grid, sndRow); /* Phase 6: the foot is the bottom bar now */
  drawLoop();
  setTimeout(() => gridHint(false), 600); /* the first time only: one hint instead of help text */
  drawGrid();
  requestAnimationFrame(drawPic);
  /* the grid takes the sheet's free height */
  requestAnimationFrame(() => {
    try {
      const bx = grid.closest('.box'),
        last = bx && bx.lastElementChild,
        pad = bx ? parseFloat(getComputedStyle(bx).paddingBottom) || 0 : 0,
        free = last ? bx.getBoundingClientRect().bottom - pad - last.getBoundingClientRect().bottom : 0;
      if (free > 4) grid.style.minHeight = grid.getBoundingClientRect().height + free - 2 + 'px';
    } catch (x) {
      quiet(x);
    }
  });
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
  const U = MINE_UNDO.st,
    snap = () => {
      U.push(JSON.stringify(O.ev));
      if (U.length > 40) U.shift();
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
    }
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
    btn('🎲 DICE', () => {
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
    btn('⇆ MIRROR', () => {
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
  const acts = el('div', 'kpacts');
  const mkAct = (label, fn) => {
    const k = el('button', 'kpact', label);
    k.addEventListener('click', fn);
    return k;
  };
  acts.append(
    mkAct('DELETE', () => {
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
    }),
    mkAct('CLEAR STEP', () => {
      const e = at(abs());
      if (e) {
        snap();
        O.ev = O.ev.filter(x => x !== e);
        re();
        drawPic();
      }
    })
  );
  /* Phase 6: no foot row of its own — UNDO · TOOLS · KNOBS are on the bottom bar,
     and MAGIC moved under TOOLS (the ⋯ sheet), as the phase prescribes. */
  MINE_BAR = {
    p,
    undo: () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      O.ev = JSON.parse(j);
      re();
      redraw();
    },
    tools: () =>
      kpMoreSheet(
        p,
        'The full grid stays here — it is also where a POP stroke picks its note.',
        () => K.bar,
        () => {
          snap();
          putBar(K.bar, []);
          re();
          mineSheet(p, 'write');
        },
        () => {
          snap();
          O.ev = [];
          re();
          mineSheet(p, 'write');
        },
        [
          kpGridRow(p),
          row(
            btn('✨ MAGIC', () => {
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
            })
          )
        ]
      ),
    done: () => kpDone(p, O)
  };
  const navRow = kpNavRow(p, O, K, W, read, ch => {
    if (ch) redraw();
    else {
      drawPic();
      drawRead();
    }
  });
  b.append(pic, navRow, jobs, tools, keys, acts);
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
  const U = MINE_UNDO.st,
    snap = () => {
      U.push(JSON.stringify(O.ev));
      if (U.length > 40) U.shift();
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
    }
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
    btn('🎲 DICE', () => {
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
    btn('⇆ MIRROR', () => {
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
    btn('🎹 ' + VOICE_N[voiceCur()], () => {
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
    mkAct('▸ HOLD', () => {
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
  /* Phase 6: no foot row of its own — UNDO · TOOLS · KNOBS are on the bottom bar,
     and MAGIC moved under TOOLS (the ⋯ sheet), as the phase prescribes. */
  MINE_BAR = {
    p,
    undo: () => {
      const j = U.pop();
      if (j == null) return toast('Nothing to undo.');
      O.ev = JSON.parse(j);
      re();
      redraw();
    },
    tools: () =>
      kpMoreSheet(
        p,
        'The full grid and the LIVE pads stay here.',
        () => K.bar,
        () => {
          snap();
          putBar(K.bar, []);
          re();
          mineSheet(p, 'write');
        },
        () => {
          snap();
          O.ev = [];
          re();
          mineSheet(p, 'write');
        },
        [
          kpGridRow(p, [
            btn('🎹 LIVE PADS', () => {
              S.kpGrid = 1;
              S.mineLive = true;
              ensureAudio();
              mineSheet(p, 'write');
            })
          ]),
          row(
            btn('✨ MAGIC', () => {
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
            })
          )
        ]
      ),
    done: () => kpDone(p, O)
  };
  const navRow = kpNavRow(p, O, K, W, read, ch => {
    if (ch) redraw();
    else {
      drawPic();
      drawRead();
    }
  });
  b.append(pic, navRow, jobs, tools, keys, acts);
  kpGrowPic(pic, () => drawPic()); /* the picture takes the sheet's free height (2026-12-20) */
  requestAnimationFrame(drawPic);
  drawRead();
}
