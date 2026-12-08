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
    } catch (e) {
      quiet(e);
    }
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
        } catch (e) {
          quiet(e);
        }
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

/* ---------- v1.016 HOOKS OF YOUR OWN ----------
   NEW NOTES: the hook keeps its rhythm and gets a new melody. Strong beats take a chord note (so the melody follows the chords), the notes in between
   step to a neighbour in the scale, the first half asks (it ends on the third or fifth) and the second half answers (it ends on the root), and the third
   bar repeats the first bar's notes: a hook is short and repeats.
   HUM IT: four clicks and your starting note, then you hum or sing two bars. Every 16th is pitch-tracked, snapped to the key and turned into hook notes. */
function hookNewNotes() {
  const P = S.players.lead;
  if (!P) return;
  pushHist('lead');
  const old = patFor('lead', 'A').slice(),
    Lp = old.length,
    R = Math.random,
    pos = old.map((e, i) => (e ? i : -1)).filter(i => i >= 0);
  if (!pos.length) return;
  const half = Lp / 2,
    pat = Array(Lp).fill(null),
    firstBar = {};
  let c = R() < 0.5 ? 2 : 0;
  pos.forEach((i, n) => {
    const e = old[i],
      strong = i % 4 === 0,
      bar = Math.floor(i / 16) % 4,
      inBar = i % 16,
      lastA = pos.filter(q => q < half).at(-1) === i,
      lastB = n === pos.length - 1;
    let note;
    if (bar === 2 && firstBar[inBar]) note = { ...firstBar[inBar] };
    else if (lastA) note = { c: R() < 0.5 ? 1 : 2 };
    else if (lastB) note = { c: R() < 0.5 ? 0 : 4 };
    else if (strong || R() < 0.55) {
      let step = R() < 0.75 ? (R() < 0.5 ? -1 : 1) : R() < 0.5 ? -2 : 2;
      if (c + step < 0 || c + step > 4) step = -step;
      c += step;
      note = { c };
    } else note = { c, sd: R() < 0.5 ? 1 : -1 };
    if (bar === 0) firstBar[inBar] = note;
    pat[i] = { ...note, len: e.len || 1, acc: e.acc };
  });
  P.pat = pat;
  P.patB = pat;
  P.kept = true;
  dropCache('lead');
  dirty();
  saveSoon();
  drawRoll();
}
function hookFromHum(buf) {
  const P = S.players.lead,
    f0 = voxPitch(buf),
    sd = 60 / S.bpm / 4,
    d = buf.getChannelData(0),
    sr = buf.sampleRate,
    lead0 = 0.12,
    steps = [];
  for (let s = 0; s < 32; s++) {
    const a = lead0 + s * sd,
      fr = [];
    for (let k = Math.floor(a / 0.01); k < Math.floor((a + sd) / 0.01); k++) if (f0[k]) fr.push(hzMidi(f0[k]));
    let e = 0;
    const i0 = Math.floor(a * sr),
      i1 = Math.min(d.length, Math.floor((a + sd) * sr));
    for (let i = i0; i < i1; i++) e += d[i] * d[i];
    fr.sort((x, y) => x - y);
    const n = Math.max(1, Math.floor((a + sd) / 0.01) - Math.floor(a / 0.01));
    steps.push({ m: fr.length * 2 >= n ? fr[fr.length >> 1] : null, e: e / Math.max(1, i1 - i0) });
  }
  const voiced = steps.filter(x => x.m != null);
  if (voiced.length < 3) return 0;
  const med = voiced.map(x => x.m).sort((x, y) => x - y)[voiced.length >> 1],
    base = leadBase(),
    shift = 12 * Math.round((base + 7 - med) / 12),
    toStep = m => {
      let best = 0,
        bd = 99;
      for (let k = -14; k <= 28; k++) {
        const v = base + SCALE[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
        if (Math.abs(v - (m + shift)) < bd) {
          bd = Math.abs(v - (m + shift));
          best = k;
        }
      }
      return best;
    },
    phrase = Array(32).fill(null);
  let cur = -1;
  for (let s = 0; s < 32; s++) {
    const x = steps[s],
      prev = s ? steps[s - 1] : null;
    if (x.m == null) {
      cur = -1;
      continue;
    }
    const k = toStep(x.m),
      onset = cur < 0 || phrase[cur].i !== k || (prev && x.e > prev.e * 2.2);
    if (onset) {
      phrase[s] = { i: k, len: 1, fix: 1 };
      cur = s;
    } else phrase[cur].len++;
  }
  /* keep the steps where the pattern writer can show them (3 to 17): move the whole phrase by octaves */
  {
    const ks = phrase.filter(Boolean).map(e => e.i);
    let o = 0;
    while (Math.min(...ks) + o < 3) o += 7;
    while (Math.max(...ks) + o > 17 && Math.min(...ks) + o - 7 >= 3) o -= 7;
    phrase.forEach(e => e && (e.i = Math.max(3, Math.min(17, e.i + o))));
  }
  const Lp = (P.pat && P.pat.length) || 64,
    pat = Array(Lp).fill(null);
  for (let s = 0; s < Lp; s++) pat[s] = phrase[s % 32] ? { ...phrase[s % 32] } : null;
  pushHist('lead');
  P.pat = pat;
  P.patB = pat;
  P.kept = true;
  dropCache('lead');
  dirty();
  saveSoon();
  drawRoll();
  return phrase.filter(Boolean).length;
}
function humSheet() {
  sheet(b => {
    const st = el('p', '', 'Tap HUM. Four clicks and your starting note, then hum or sing your hook for 2 bars.'),
      ball = el('div', 'vball');
    ball.hidden = true;
    let busy = false;
    const rb = btn(
      '🎤 HUM',
      async () => {
        if (busy) {
          if (voxRun) voxRun.cancel();
          return;
        }
        busy = true;
        rb.textContent = '✕ CANCEL';
        try {
          if (S.playing) stop();
          await voxGuided(st, ball, (buf, cancelled) => {
            busy = false;
            rb.textContent = '🎤 AGAIN';
            if (cancelled) {
              st.textContent = 'Cancelled. Tap HUM to try again.';
              return;
            }
            const n = buf ? hookFromHum(buf) : 0;
            if (!n) {
              st.textContent = 'I could not hear a melody. Hum a bit louder, closer to the phone.';
              return;
            }
            st.textContent =
              'Got ' + n + ' notes. That is your hook now. Not right? Tap AGAIN, or change notes with ✎ EDIT NOTES.';
            ed.hidden = false;
            if (!S.playing) start();
          });
        } catch (e) {
          busy = false;
          rb.textContent = '🎤 HUM';
          st.textContent = 'The microphone is blocked here.';
        }
      },
      'gold'
    );
    /* EDIT NOTES: straight into the pattern writer with the hummed hook loaded (the same as WRITE → START FROM WHAT I HAVE) */
    const ed = btn('✎ EDIT NOTES', () => {
      const W = mineW('lead', null);
      MINE_PRE = mineSnap('lead');
      MINE_MSG = '';
      const X = W.make(true);
      S.mineNew = false;
      W.store();
      W.apply(X);
      S.mineBar = 0;
      S.mineStep = null;
      S.mineLive = false;
      if (!S.playing) start();
      mineSheet('lead', 'write');
    });
    ed.hidden = true;
    b.append(el('h2', '', 'HUM YOUR HOOK'), st, ball, row(rb, ed, btn('DONE', closeSheet)));
  });
}
