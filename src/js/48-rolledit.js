/* ---------- RE-ROLL, CHORD SLOTS AND HOOKS OF YOUR OWN ----------
   The piano roll does not edit notes itself (that never worked reliably on a phone): since v1.303 a tap on it opens MINE › WRITE on that bar; NEW NOTES and HUM IT also change notes.
   RE-ROLL makes a new take of a part. ROLLV holds what the roll shows. */
let ROLLV = {};
const ROLL_EDIT = new Set(['drums', 'perc', 'bass', 'keys', 'chank', 'lead']);
function reRoll(p) {
  prePlan(); /* v1.205 heavy: plan ahead first */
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
  /* v1.304 SOUNDING GOOD, NOT RANDOM: notes on the beat (and long notes) are chord notes that move by small steps, with a shape:
     bars 1 and 3 lean upward, bars 2 and 4 come back down (a question, then an answer); never the same note more than twice in a row;
     a short note between beats is a passing or neighbour note that leads to the next chord note; the first half ends open (3rd or 5th),
     the end comes home (root) */
  let c = R() < 0.5 ? 2 : 1,
    same = 0;
  pos.forEach((i, n) => {
    const e = old[i],
      strong = i % 4 === 0 || (e.len || 1) >= 2,
      bar = Math.floor(i / 16) % 4,
      inBar = i % 16,
      lastA = pos.filter(q => q < half).at(-1) === i,
      lastB = n === pos.length - 1,
      up = bar % 2 === 0;
    let note;
    if (bar === 2 && firstBar[inBar]) note = { ...firstBar[inBar] };
    else if (lastA) note = { c: (c = c >= 2 ? 2 : 1) };
    else if (lastB) note = { c: (c = c >= 2 ? 4 : 0) };
    else if (strong || R() < 0.4) {
      let step = R() < 0.8 ? 1 : 2;
      if (R() < (up ? 0.3 : 0.7)) step = -step;
      if (!same && R() < 0.15) step = 0;
      if (c + step < 0 || c + step > 4) step = -step;
      same = step ? 0 : same + 1;
      c += step;
      note = { c };
    } else {
      /* between beats: step toward where the line is heading */
      note = { c, sd: up ? (R() < 0.75 ? 1 : -1) : R() < 0.75 ? -1 : 1 };
    }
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
/* v1.196 FIT TO CHORDS: a hook note in the key can still rub against the chord under it (a 4th over a minor chord on the beat, a half step above a chord note).
   Notes on the beat, long notes and rubbing notes move to the nearest scale step that is a chord tone; short passing notes between beats stay, they give the line its shape.
   k = scale step (0 = the hook's base note), s = 16th in the pattern. Returns the new step. */
const fitPitchK = k => leadBase() + SCALE[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
function fitK(k, s, len, lo, hi) {
  const ci = slotAt(Math.floor(s / 16)),
    rp = (((S.key + CH[ci].off) % 12) + 12) % 12,
    ct = CH[ci].t.slice(0, 3).map(t => (rp + t) % 12),
    pc = m => ((m % 12) + 12) % 12,
    p0 = pc(fitPitchK(k)),
    rub = ct.some(q => (q + 1) % 12 === p0),
    strong = s % 4 === 0 || (len || 1) >= 2;
  if (ct.includes(p0) || !(rub || strong)) return k;
  for (const d of [-1, 1, -2, 2, -3, 3]) {
    const q = k + d;
    if (q < lo || q > hi) continue;
    if (ct.includes(pc(fitPitchK(q)))) return q;
  }
  return k;
}
/* the hook now playing (a hummed or NEW NOTES pattern): fit it, return how many notes moved */
function fitHookPat() {
  const P = S.players.lead;
  if (!P || !P.pat) return 0;
  let n = 0;
  const pat = P.pat.map((e, s) => {
    if (!e || e.i == null || e.c != null) return e;
    const k = fitK(e.i, s, e.len, 3, 17);
    if (k === e.i) return e;
    n++;
    return { ...e, i: k };
  });
  if (!n) return 0;
  pushHist('lead');
  P.pat = pat;
  P.patB = pat;
  dropCache('lead');
  dirty();
  saveSoon();
  drawRoll();
  return n;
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
              'Got ' + n + ' notes. That is your hook now. Rubs against the chords? Tap 🎯 FIT. Not right? AGAIN, or ✎ EDIT NOTES.';
            ed.hidden = false;
            fb.hidden = false;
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
    /* v1.196 FIT: the notes that rub against the chords move to the nearest chord note */
    const fb = btn('🎯 FIT', () => {
      const n = fitHookPat();
      st.textContent = n ? n + (n === 1 ? ' note moved' : ' notes moved') + ' onto the chords. Tap UNDO on the hook to go back.' : 'Every note already fits the chords.';
    });
    fb.hidden = true;
    b.append(el('h2', '', 'HUM YOUR HOOK'), st, ball, row(rb, fb, ed, btn('DONE', closeSheet)));
  });
}
