/* ---------- EDIT ON THE PIANO ROLL (v0.162) ----------
   On a card's TWEAK page the roll under the knobs is touchable:
   - tap an empty spot: add a note there (melodic parts snap to the scale; drums and percussion add a hit on that row)
   - tap a note: remove it
   - drag a note up or down: move it, in scale steps
   - hold a note: lock it (white outline). RE-ROLL makes a new take of the part but keeps every locked note.
   Bass notes are stored relative to the chord (so they follow chord changes), hook notes as scale steps (fixed: the
   chord-tone pull on strong beats leaves them alone). Chords and guitar: the roll edits the rhythm, the chord gives the notes. */
let ROLLV = {};
const ROLL_EDIT = new Set(['drums', 'perc', 'bass', 'keys', 'chank', 'lead']);
const ROW_KEYS = { drums: ['k', 'sn', 'cp', 'ch', 'oh', 'rd'], perc: ['hi', 'lo', 'cb', 'sh', 'tb'] };
function rollPat(p) {
  const P = S.players[p];
  if (!P.pat || !P.pat.length) P.pat = Array(32).fill(null);
  return P.pat;
}
function rollDone(p) {
  const P = S.players[p];
  P.patB = P.pat;
  P.kept = true;
  dropCache(p);
  dirty();
  saveSoon();
  drawRoll();
}
/* which pattern step and which pitch (or row) is under the finger */
function rollHit(cv, ev) {
  const r = cv.getBoundingClientRect(),
    x = ev.clientX - r.left,
    y = ev.clientY - r.top,
    sw = (r.width - 30) / 64;
  if (x < 30) return null;
  const s = Math.max(0, Math.min(63, Math.floor((x - 30) / sw)));
  if (ROLLV.rows) return { s, row: Math.max(0, Math.min(ROLLV.rows - 1, Math.floor(y / (r.height / ROLLV.rows)))) };
  const n = ROLLV.hi - ROLLV.lo + 1,
    m = ROLLV.hi - Math.floor(y / (r.height / n));
  return { s, m };
}
/* the note under the finger, as its pattern step (or -1) */
function rollFind(p, h) {
  const pat = rollPat(p),
    Lp = pat.length;
  if (h.row != null) {
    const k = ROW_KEYS[p][h.row],
      i = h.s % Lp;
    return pat[i] && pat[i][k] ? i : -1;
  }
  const N = rollNotes(p);
  for (const n of N) {
    if (
      h.s >= n.s &&
      h.s < n.s + Math.max(1, Math.ceil(n.len)) &&
      Math.abs(n.m - h.m) <= (p === 'keys' || p === 'chank' ? 24 : 1)
    )
      return n.s % Lp;
  }
  return -1;
}
/* write a pitch into a note, in the part's own way */
function rollSetPitch(p, i, m, s) {
  const pat = rollPat(p),
    e = pat[i];
  if (!e) return;
  const ci = S.slots[(s >> 4) % 4];
  if (p === 'bass') {
    const mm = snap(m - 12 * kn('bass', 'oct', 0)),
      b = !bassFollows() ? S.slots[0] : ci;
    pat[i] = { len: e.len || 2, off: mm - bassRoot(b), fix: 1, lock: e.lock, acc: e.acc };
  } else if (p === 'lead') {
    const want = snap(m - 12 * kn('lead', 'oct', 0)),
      base = leadBase();
    let best = 0,
      bd = 99;
    for (let k = -14; k <= 28; k++) {
      const v = base + SCALE[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
      if (Math.abs(v - want) < bd) {
        bd = Math.abs(v - want);
        best = k;
      }
    }
    pat[i] = { i: best, len: e.len || 2, fix: 1, lock: e.lock };
  }
}
function rollAdd(p, h) {
  const pat = rollPat(p),
    Lp = pat.length,
    i = h.s % Lp;
  if (h.row != null) {
    const k = ROW_KEYS[p][h.row];
    pat[i] = { ...(pat[i] || {}), [k]: 0.8 };
    return;
  }
  if (p === 'keys') {
    pat[i] = { len: 2, v: 0.8, stab: 1 };
    return;
  }
  if (p === 'chank') {
    pat[i] = { k: 'm', up: 0, v: 0.8 };
    return;
  }
  pat[i] = { len: 2 };
  rollSetPitch(p, i, h.m, h.s);
}
function rollDel(p, i, h) {
  const pat = rollPat(p);
  if (h.row != null) {
    const k = ROW_KEYS[p][h.row],
      e = { ...pat[i] };
    delete e[k];
    delete e.lock;
    pat[i] = Object.keys(e).length ? e : null;
  } else pat[i] = null;
}
function rollEdit(cv, p) {
  let down = null;
  cv.addEventListener('pointerdown', ev => {
    const h = rollHit(cv, ev);
    if (!h) return;
    ev.preventDefault();
    ensureAudio();
    const i = rollFind(p, h);
    down = { h, i, t: performance.now(), moved: false, y: ev.clientY, held: false };
    ROLLV.hold = true;
    try {
      cv.setPointerCapture(ev.pointerId);
    } catch (e) {}
    if (i >= 0)
      down.lt = setTimeout(() => {
        if (!down || down.moved) return;
        down.held = true;
        pushHist(p);
        const pat = rollPat(p),
          e = pat[i];
        if (e) {
          e.lock = !e.lock;
          toast(e.lock ? 'Locked: RE-ROLL keeps this note' : 'Unlocked');
        }
        rollDone(p);
      }, 480);
  });
  cv.addEventListener('pointermove', ev => {
    if (!down || down.i < 0 || down.held || ROLLV.rows || p === 'keys' || p === 'chank') return;
    if (Math.abs(ev.clientY - down.y) < 6 && !down.moved) return;
    const h = rollHit(cv, ev);
    if (!h) return;
    if (!down.moved) {
      pushHist(p);
      down.moved = true;
      clearTimeout(down.lt);
    }
    rollSetPitch(p, down.i, h.m, down.h.s);
    rollDone(p);
  });
  const end = () => {
    if (!down) return;
    clearTimeout(down.lt);
    const d = down;
    down = null;
    ROLLV.hold = false;
    if (d.held || d.moved) {
      drawRoll();
      return;
    }
    pushHist(p);
    if (d.i >= 0) rollDel(p, d.i, d.h);
    else rollAdd(p, d.h);
    rollDone(p);
    if (!S.playing) start();
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', () => {
    if (down) {
      clearTimeout(down.lt);
      down = null;
      ROLLV.hold = false;
    }
  });
}
/* RE-ROLL: a new take of the part that keeps every locked note */
function reRoll(p) {
  const P = S.players[p];
  if (!P) return;
  pushHist(p);
  const old = (P.pat || []).slice(),
    locked = old.map((e, i) => (e && e.lock ? i : -1)).filter(i => i >= 0);
  P.kept = false;
  P.rs = rint();
  regen(p);
  if (locked.length) {
    const pat = P.pat,
      Lp = pat.length;
    locked.forEach(i => {
      const e = old[i],
        ln = Math.ceil(e.len || 1);
      for (let k = 1; k < ln; k++) if (pat[(i + k) % Lp] && !(old[(i + k) % Lp] || {}).lock) pat[(i + k) % Lp] = null;
      pat[i % Lp] = e;
    });
    P.patB = P.pat;
    P.kept = true;
  }
  dropCache(p);
  dirty();
  saveSoon();
  drawRoll();
  toast(
    locked.length
      ? 'New take, ' + locked.length + ' locked note' + (locked.length > 1 ? 's' : '') + ' kept'
      : 'New take. Hold a note on the roll to lock it.'
  );
}

/* ---------- CHORD SLOTS on the CHORDS step: tap a slot, pick a chord that fits the key ---------- */
const CH_MOOD = [
  'home',
  'bright',
  'soft',
  'moody',
  'lifted',
  'push',
  'sunny',
  'floating',
  'soulful',
  'dreamy',
  'tension',
  'jazzy',
  'deep',
  'gospel'
];
function slotSheet(k, after) {
  ensureAudio();
  sheet(b => {
    b.append(
      el('h2', '', 'CHORD ' + (k + 1)),
      el('p', '', 'Every chord here fits the key. Tap one to hear it and put it in slot ' + (k + 1) + '.')
    );
    const g = el('div', 'chgrid');
    CH.forEach((c, i) => {
      const x = btn('', () => {
        S.slots[k] = i;
        try {
          pianoChord(ctx.currentTime + 0.02, chordNotes(i, 60), 0.9, 0.08);
        } catch (e) {}
        dirty();
        saveSoon();
        [...g.children].forEach((y, j) => y.classList.toggle('on', j === i));
      });
      x.append(el('b', '', chordName(i)), el('small', '', CH_MOOD[i] || ''));
      if (S.slots[k] === i) x.classList.add('on');
      g.append(x);
    });
    b.append(
      g,
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            after && after();
          },
          'gold'
        )
      )
    );
  });
}
