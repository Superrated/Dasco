/* ---------- THE TILES IN YOUR HANDS (roadmap phase 4, 2026-12-24, Wim: "Yes on all 4") ----------
   ARRANGE: drag a tile to move it, hold it to copy or remove it. The song gets an order of its own (S.songOrd), kept with the groove and undone with UNDO.
     S.songOrd = { pk, form, L }  L = the blocks one by one. It counts only for the pack and the length it was made in: another pack or length brings its
     own order, and going back brings yours back.
   A tile's settings (S.tileSet, 'peak#2') and its times round (REPEAT) travel with it: tileMoveSet writes them under their new names. */
const ordKey = () => {
  const p = packInUse();
  return [p ? p.id : '', formOf()];
};
function ordOwn() {
  const o = S.songOrd;
  if (!o || !Array.isArray(o.L) || !o.L.length) return null;
  const [pk, f] = ordKey();
  return o.pk === pk && o.form === f && o.L.every(k => BLOCKS[k]) ? o.L : null;
}
/* the song as movable things: one entry per tile, each with its blocks and every block's own settings */
function ordRuns() {
  /* now: the time round that is playing, so the song goes on from the same tile wherever it lands */
  return songRuns().map(r => ({
    k: r.k,
    n: r.n,
    now: S.playing && S.auto && S.songPos >= r.at && S.songPos < r.at + r.n ? S.songPos - r.at : null,
    X: Array.from({ length: r.n }, (_, q) => (S.tileSet && S.tileSet[tileKey(r.at + q)]) || null)
  }));
}
function ordSet(R, pickRun) {
  songPushHist();
  const L = [],
    X = [],
    [pk, form] = ordKey();
  /* sel: where the picked tile starts, in blocks (set down next to its twin, the two become one tile) */
  let sel = 0,
    now = null;
  R.forEach((r, j) => {
    if (j === pickRun) sel = L.length;
    if (r.now != null) now = L.length + Math.min(r.now, r.n - 1);
    for (let q = 0; q < r.n; q++) {
      L.push(r.k);
      X.push(r.X[q]);
    }
  });
  /* REPEAT is written out in L now */
  if (S.blkSet) Object.values(S.blkSet).forEach(b => b && delete b.rep);
  S.songOrd = { pk, form, L };
  const T = {},
    n = {};
  L.forEach((k, i) => {
    n[k] = (n[k] || 0) + 1;
    if (X[i]) T[BLOCKS[k].id + '#' + n[k]] = JSON.parse(JSON.stringify(X[i]));
  });
  S.tileSet = T;
  S.plan = null;
  if (now != null) S.songPos = now;
  else if (S.playing && S.auto) stop(); /* the tile that was playing is gone */
  const at = songRuns().find(r => sel >= r.at && sel < r.at + r.n) || songRuns()[0];
  S.selAt = at.at;
  S.selJ = 0;
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  songTilesBuild();
  songUndoDraw();
  saveSoon();
}
function tileMove(from, to) {
  const R = ordRuns();
  if (from === to || !R[from]) return;
  const [r] = R.splice(from, 1);
  R.splice(to, 0, r);
  ordSet(R, to);
  sgtSay('Moved. UNDO puts it back.');
}
function tileCopy(j) {
  const R = ordRuns(),
    r = R[j];
  if (!r) return;
  if (songOrder().length >= 40) return toast('That is a long song already.');
  /* the copy lands behind the next tile, so it is a tile of its own: right behind it, it would only make this one longer */
  R.splice(Math.min(R.length, j + 2), 0, { ...JSON.parse(JSON.stringify(r)), now: null });
  ordSet(R, Math.min(R.length - 1, j + 2));
  sgtSay('Copied. Drag it where you want it.');
}
function tileLonger(j, d) {
  const R = ordRuns(),
    r = R[j];
  if (!r || r.n + d < 1 || r.n + d > 4) return;
  if (d > 0) r.X.push(r.X[r.n - 1] ? JSON.parse(JSON.stringify(r.X[r.n - 1])) : null);
  else r.X.pop();
  r.n += d;
  ordSet(R, j);
}
function tileRemove(j) {
  const R = ordRuns();
  if (R.length <= 2) return toast('A song needs at least two tiles.');
  R.splice(j, 1);
  ordSet(R, Math.min(j, R.length - 1));
  sgtSay('Gone. UNDO brings it back.');
}
function tileHoldSheet(j) {
  const runs = songRuns(),
    r = runs[j],
    nm = runNames(runs)[j];
  if (!r) return;
  sheet(b => {
    b.classList.add('smallbox');
    const go = fn => () => {
      closeSheet();
      fn();
    };
    const lo = btn('LONGER ×' + Math.min(4, r.n + 1), go(() => tileLonger(j, 1))),
      sh = btn('SHORTER ×' + Math.max(1, r.n - 1), go(() => tileLonger(j, -1)));
    lo.disabled = r.n >= 4;
    sh.disabled = r.n <= 1;
    b.append(
      el('h2', '', nm + (r.n > 1 ? ' ×' + r.n : '')),
      row(btn('⧉ COPY', go(() => tileCopy(j)), 'gold'), btn('✕ REMOVE', go(() => tileRemove(j)))),
      row(
        lo,
        sh
      )
    );
    if (ordOwn())
      b.append(
        row(
          btn(
            "↺ THE PACK'S OWN ORDER",
            go(() => {
              songPushHist();
              delete S.songOrd;
              S.selAt = null;
              S.plan = null;
              try {
                buildBlocks();
              } catch (e) {
                quiet(e);
              }
              songTilesBuild();
              saveSoon();
            })
          )
        )
      );
    b.append(row(btn('CANCEL', closeSheet)));
  });
}
/* fingers on the board: a drag starts after 10 px (the page never scrolls), a hold after 0.45 s without moving; everything else stays a tap */
const HANDS = { eat: false };
function tileHands(b, j, g) {
  let x0 = 0,
    y0 = 0,
    id = null,
    hold = 0,
    drag = null;
  const tiles = () => [...g.querySelectorAll('.blk')],
    clear = () => {
      clearTimeout(hold);
      tiles().forEach(t => t.classList.remove('dropl', 'dropr', 'lift'));
      b.style.transform = '';
      if (drag) g.classList.remove('dragging');
    };
  /* the place among the others where it would land: before or after the tile under the finger */
  const placeAt = (x, y) => {
    let best = null;
    tiles().forEach((t, i) => {
      if (i === j) return;
      const r = drag.R[i],
        cx = (r.left + r.right) / 2,
        cy = (r.top + r.bottom) / 2,
        d = Math.hypot(x - cx, (y - cy) * 1.6);
      if (!best || d < best.d) best = { d, i, t, after: x > cx };
    });
    return best;
  };
  b.addEventListener('pointerdown', e => {
    if (e.button) return;
    HANDS.eat = false;
    x0 = e.clientX;
    y0 = e.clientY;
    id = e.pointerId;
    drag = null;
    clearTimeout(hold);
    hold = setTimeout(() => {
      if (id == null || drag) return;
      id = null;
      HANDS.eat = true;
      if (navigator.vibrate)
        try {
          navigator.vibrate(15);
        } catch (err) {
          quiet(err);
        }
      tileHoldSheet(j);
    }, 450);
  });
  b.addEventListener('pointermove', e => {
    if (id !== e.pointerId) return;
    const dx = e.clientX - x0,
      dy = e.clientY - y0;
    if (!drag) {
      if (Math.hypot(dx, dy) < 10) return;
      clearTimeout(hold);
      drag = { R: tiles().map(t => t.getBoundingClientRect()), to: null };
      try {
        b.setPointerCapture(id);
      } catch (err) {
        quiet(err);
      }
      b.classList.add('lift');
      g.classList.add('dragging');
    }
    b.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.06)';
    const p = placeAt(e.clientX, e.clientY);
    tiles().forEach(t => t.classList.remove('dropl', 'dropr'));
    if (p) {
      p.t.classList.add(p.after ? 'dropr' : 'dropl');
      let to = p.i + (p.after ? 1 : 0);
      if (to > j) to--;
      drag.to = to;
    }
  });
  const end = e => {
    setTimeout(() => (HANDS.eat = false), 350);
    if (id !== e.pointerId) return;
    id = null;
    const to = drag && e.type === 'pointerup' ? drag.to : null,
      was = drag;
    clear();
    drag = null;
    if (!was) return;
    HANDS.eat = true;
    if (to != null && to !== j) tileMove(j, to);
  };
  b.addEventListener('pointerup', end);
  b.addEventListener('pointercancel', end);
  b.addEventListener('contextmenu', e => e.preventDefault());
}
/* the click that follows a drag or a hold is not a tap */
const handsAte = () => HANDS.eat;
/* ---------- A PACK'S FIRST DROP ----------
   A tap on a pack plays its own way into the first hook on your groove: the last two bars before it and four bars of the drop. A second tap stops it. */
let PKHEAR = null;
function packHearStop() {
  if (!PKHEAR) return;
  clearInterval(PKHEAR.iv);
  PKHEAR = null;
  clearTimeout(_audT);
  if (S.playing) stop();
  S.auto = false;
}
function packHear(id, redraw) {
  const F = songOrder();
  let p = audAt('hook');
  if (p < 0) p = Math.max(0, F.findIndex(k => k === 4 || k === 6) - 1);
  hearMovesStop();
  songJump(p, { fromBar: 7, bars: 6 });
  /* the card follows the sound: it ends by itself, by PLAY/STOP on top, or by leaving the page */
  const t0 = Date.now();
  let was = false;
  PKHEAR = {
    id,
    iv: setInterval(() => {
      if (S.playing) was = true;
      if (S.songView !== 'pack' || S.mode !== 'track') return packHearStop();
      if (S.playing || (!was && Date.now() - t0 < 4000)) return;
      packHearStop();
      redraw();
    }, 150)
  };
}
