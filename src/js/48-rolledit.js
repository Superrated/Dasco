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
  'gospel',
  '',
  'bright lift',
  'gospel pull',
  'fifths pull',
  'turnaround'
];
/* v1.737 grouped picker: IN KEY / BORROWED / PULLS TO, roman numeral + mood, tap to hear.
   Borrowed chords bring a note or two from outside the key on purpose; pulls-to chords
   lean into the next chord. Slash bass for this slot sits under the grid. */
/* NEXT CHORD (Wim 2026-12-21, after Klimper): the picker glows the chords that flow best into this slot from the
   chord before it and on into the chord after it (slot 4 leads back to slot 1, the loop wraps). A hint only: every
   chord stays pickable, nothing is changed for you. Flow = root motion (down a fifth best, then a step or a third)
   plus shared notes; borrowed chords lose a little so the key's own come first; a pulls-to chord scores its pull. */
function chordFlow(a, b) {
  if (a == null || b == null || !CH[a] || !CH[b]) return 0;
  const ra = CH[a].off % 12,
    rb = CH[b].off % 12,
    d = (((rb - ra) % 12) + 12) % 12;
  if (a === b) return -6;
  let s = { 0: -2, 5: 3, 7: 1.5, 2: 2, 10: 2, 3: 1.5, 4: 1.5, 8: 1.5, 9: 1.5, 1: 0.5, 11: 0.5, 6: 0 }[d];
  const pa = CH[a].t.map(t => (ra + t) % 12),
    pb = CH[b].t.map(t => (rb + t) % 12);
  s += Math.min(3, pa.filter(x => pb.includes(x)).length) * 0.8;
  return s;
}
function slotHints(k) {
  const sl = S.slots || [],
    prev = sl[(k + 3) % 4],
    next = sl[(k + 1) % 4];
  if (prev == null && next == null) return [];
  return CH.map((c, i) => i)
    .filter(i => chordShown(i) && i !== prev)
    .map(i => {
      let s = chordFlow(prev, i) + 0.8 * chordFlow(i, next);
      const g = chordGroup(i);
      if (g === 'borrowed') s -= 1.5;
      if (g === 'pulls' && next != null && ![5, 11].includes((((CH[next].off - CH[i].off) % 12) + 12) % 12)) s -= 3;
      return [i, s];
    })
    .sort((x, y) => y[1] - x[1])
    .slice(0, 3)
    .map(x => x[0]);
}
function slotSheet(k, after) {
  ensureAudio();
  const flow = slotHints(k);
  sheet(b => {
    b.append(
      el('h2', '', 'CHORD ' + (k + 1)),
      el(
        'p',
        'chsub',
        'Tap a chord to hear it and put it in slot ' + (k + 1) + '.' + (flow.length ? ' ✦ flows best here.' : '')
      )
    );
    const all = [];
    for (const [grp, label] of [
      ['inkey', 'IN KEY'],
      ['borrowed', 'BORROWED · a note or two from outside'],
      ['pulls', 'PULLS TO · leans into the next chord']
    ]) {
      const idx = CH.map((c, i) => i).filter(i => chordShown(i) && chordGroup(i) === grp);
      if (!idx.length) continue;
      b.append(el('div', 'chgrp', label));
      const g = el('div', 'chgrid');
      idx.forEach(i => {
        const x = btn('', () => {
          S.slots[k] = i;
          try {
            pianoChord(ctx.currentTime + 0.02, chordNotes(i, 60), 0.9, 0.08);
          } catch (e) {
            quiet(e);
          }
          dirty();
          saveSoon();
          all.forEach(([y, j]) => y.classList.toggle('on', j === i));
          const meta = CH_META[i];
          if (meta) sgtSay(chordName(i) + ': ' + meta.say + '.');
        });
        x.append(el('b', '', chordName(i)), el('small', '', chordRoman(i) + ' · ' + (CH_MOOD[i] || '')));
        if (S.slots[k] === i) x.classList.add('on');
        if (flow.includes(i)) x.classList.add('flow');
        all.push([x, i]);
        g.append(x);
      });
      b.append(g);
    }
    /* slash bass for this slot: root, or sit on the 3rd / 5th / 7th */
    const sb = el('div', 'chslash'),
      cur = () => (S.slotBass && S.slotBass[k]) || null;
    sb.append(el('span', '', 'BASS SITS ON'));
    for (const [v, label] of [
      [null, 'ROOT'],
      [1, '3RD'],
      [2, '5TH'],
      [3, '7TH']
    ]) {
      const x = btn(label, () => {
        S.slotBass = S.slotBass || [null, null, null, null];
        S.slotBass[k] = v;
        [...sb.querySelectorAll('button')].forEach(y => y.classList.toggle('on', y === x));
        dirty();
        saveSoon();
        sgtSay(
          v
            ? 'Slash bass: under this chord the bass sits on the ' + label.toLowerCase() + '.'
            : 'The bass sits on the root again.'
        );
      });
      if (cur() === v) x.classList.add('on');
      sb.append(x);
    }
    b.append(
      sb,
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
  const half = Lp / 2;
  /* v1.319 GRABS YOU EVERY TIME: sixteen takes are written and the catchiest one plays (hookCatch, 22-pattern-libraries.js: repetition,
     a repeated interval figure, the climb-then-fall shape, one leap, medium syncopation) */
  const make = () => {
    const pat = Array(Lp).fill(null),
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
        /* now and then one leap of a chord note or more: the one interval that makes it stand out */
        let step = R() < 0.75 ? 1 : R() < 0.75 ? 2 : 3;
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
    return pat;
  };
  let pat = null,
    best = -1;
  for (let t = 0; t < 16; t++) {
    const q = make(),
      sc = hookCatch({
        r: 'RIFF',
        ev: q.map((e, i) => e && [i, (e.c || 0) * 2 + (e.sd || 0), e.len || 1]).filter(Boolean)
      });
    if (sc > best) {
      best = sc;
      pat = q;
    }
  }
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
/* v1.311 HUM IT, round two: 4 bars, the hook OR the bass, the best of your takes, and a light clean-up of the timing.
   humNotes: the hummed notes as [16th, midi, length], read from the recording (pitch per 10 ms, a new note on a pitch change or a new push of breath).
   Timing clean-up: only what is clearly late moves: a long note (3+ 16ths) that starts just after an 8th with silence before it slides onto that 8th.
   Short off-beat notes stay where they are: that is your syncopation, not a mistake. */
function humNotes(buf, steps) {
  const f0 = voxPitch(buf, 1000),
    sd = 60 / S.bpm / 4,
    d = buf.getChannelData(0),
    sr = buf.sampleRate,
    lead0 = 0.12,
    st = [];
  for (let s = 0; s < steps; s++) {
    const a = lead0 + s * sd,
      fr = [];
    for (let k = Math.floor(a / 0.01); k < Math.floor((a + sd) / 0.01); k++) if (f0[k]) fr.push(hzMidi(f0[k]));
    let e = 0;
    const i0 = Math.floor(a * sr),
      i1 = Math.min(d.length, Math.floor((a + sd) * sr));
    for (let i = i0; i < i1; i++) e += d[i] * d[i];
    fr.sort((x, y) => x - y);
    const n = Math.max(1, Math.floor((a + sd) / 0.01) - Math.floor(a / 0.01));
    st.push({ m: fr.length * 2 >= n ? fr[fr.length >> 1] : null, e: e / Math.max(1, i1 - i0) });
  }
  const N = [];
  let cur = null;
  for (let s = 0; s < steps; s++) {
    const x = st[s],
      prev = s ? st[s - 1] : null;
    if (x.m == null) {
      cur = null;
      continue;
    }
    if (!cur || Math.abs(x.m - cur.ms[cur.ms.length - 1]) > 0.7 || (prev && x.e > prev.e * 2.2)) {
      cur = { s, ms: [x.m], len: 1 };
      N.push(cur);
    } else {
      cur.ms.push(x.m);
      cur.len++;
    }
  }
  const out = N.map(q => [q.s, q.ms.slice().sort((a, b) => a - b)[q.ms.length >> 1], q.len]);
  /* the note-level clean-up: the tracker is good per step, but three mistakes survive into whole notes and are safe to repair here.
     OCTAVE: a short note a full octave from both neighbours (which agree with each other) is the tracker jumping, not the singer.
     BLIP: a lone step far from both neighbours, again with the neighbours agreeing, is a cough or a breath, not a note.
     FRAGMENTS: neighbouring notes within a semitone and a half are one sung note the tracker split on a glide or a wide vibrato:
     they merge (the pitch is the length-weighted middle), so the bass stops retriggering what was one held note. */
  for (let i = 0; i < out.length; i++) {
    const q = out[i],
      pv = out[i - 1],
      nx = out[i + 1];
    if (q[2] > 2) continue;
    if (pv && nx && Math.abs(pv[1] - nx[1]) <= 1.5) {
      if (Math.abs(Math.abs(q[1] - pv[1]) - 12) <= 0.7) q[1] += pv[1] > q[1] ? 12 : -12;
    } else if (!pv && nx && q[2] <= 2 && Math.abs(Math.abs(q[1] - nx[1]) - 12) <= 0.7) q[1] += nx[1] > q[1] ? 12 : -12;
    else if (!nx && pv && q[2] <= 2 && Math.abs(Math.abs(q[1] - pv[1]) - 12) <= 0.7) q[1] += pv[1] > q[1] ? 12 : -12;
  }
  for (let i = out.length - 2; i >= 1; i--) {
    const q = out[i],
      pv = out[i - 1],
      nx = out[i + 1];
    if (
      q[2] === 1 &&
      Math.abs(pv[1] - nx[1]) <= 1 &&
      Math.abs(q[1] - pv[1]) > 2.5 &&
      q[0] === pv[0] + pv[2] &&
      nx[0] <= q[0] + 2
    ) {
      pv[2] += q[2];
      out.splice(i, 1);
    }
  }
  for (let i = out.length - 2; i >= 0; i--) {
    const q = out[i],
      nx = out[i + 1];
    if (nx[0] === q[0] + q[2] && Math.abs(nx[1] - q[1]) <= 1.5) {
      const tot = q[2] + nx[2];
      q[1] = (q[1] * q[2] + nx[1] * nx[2]) / tot;
      q[2] = tot;
      out.splice(i + 1, 1);
    }
  }
  out.forEach((q, i) => {
    const free = i === 0 || out[i - 1][0] + out[i - 1][2] <= q[0] - 1;
    if (q[0] % 2 === 1 && q[2] >= 3 && free) {
      q[0]--;
      q[2]++;
    }
  });
  return out;
}
/* the bass reads every hummed note against the chord of its bar: root, 2nd, 3rd, 4th, 5th, 6th, 7th, and the high root or fifth when you went up */
const HUM_BASS = ['0', '2', '2', '3', '3', '4', '5', '5', '6', '6', 'b', 'b'];
function humApply(p, notes, bars) {
  if (notes.length < 3) return null;
  const L = bars * 16,
    P = S.players[p],
    med = notes.map(q => q[1]).sort((a, b) => a - b)[notes.length >> 1],
    phrase = Array(L).fill(null);
  if (p === 'bass') {
    notes.forEach(([s, m, len]) => {
      const ci = slotAt(Math.floor(s / 16)),
        rp = (((S.key + CH[ci].off) % 12) + 12) % 12,
        iv = (((Math.round(m) - rp) % 12) + 12) % 12,
        hi = m > med + 5;
      let tone = HUM_BASS[iv];
      if (hi && tone === '0') tone = 'o';
      if (hi && tone === '5') tone = 'h';
      phrase[s] = { tone, len: Math.min(len, 8), v: s % 4 === 0 ? 1 : 0.8, fix: 1 };
    });
  } else {
    const base = leadBase(),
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
      };
    notes.forEach(([s, m, len]) => (phrase[s] = { i: toStep(m), len, fix: 1 }));
    /* merge repeated steps that the scale snapped together (two hummed pitches, one scale note) */
    let last = null;
    phrase.forEach((e, s) => {
      if (!e) return;
      if (last && last.e.i === e.i && last.s + last.e.len === s) {
        last.e.len += e.len;
        phrase[s] = null;
      } else last = { e, s };
    });
    /* keep the notes where the pattern writer can show them (steps 3 to 17): move the whole phrase by octaves first;
       a note still outside folds by a scale octave (it keeps its place in the melody's shape) and only a note that
       cannot fold either way is clamped */
    const ks = phrase.filter(Boolean).map(e => e.i);
    let o = 0;
    while (Math.min(...ks) + o < 3) o += 7;
    while (Math.max(...ks) + o > 17 && Math.min(...ks) + o - 7 >= 3) o -= 7;
    phrase.forEach(e => {
      if (!e) return;
      e.i += o;
      while (e.i > 17 && e.i - 7 >= 3) e.i -= 7;
      while (e.i < 3 && e.i + 7 <= 17) e.i += 7;
      e.i = Math.max(3, Math.min(17, e.i));
    });
  }
  const Lp = Math.max(L, (P.pat && P.pat.length) || 64),
    pat = Array(Lp).fill(null);
  for (let s = 0; s < Lp; s++) pat[s] = phrase[s % L] ? { ...phrase[s % L] } : null;
  return pat;
}
/* v1.453 YOUR HUM SETS THE KEY AND THE SCALE: every hummed note counts by its length (more on the beat, the first and the last note more);
   all 12 keys x 6 scales are scored: the notes inside the scale count, the notes outside it count against, the home note and its fifth count extra.
   Too few different notes, or two answers nearly as good: null, the key stays as it is */
const HUM_SC = { aeolian: 0.06, ionian: 0.05, dorian: 0, mixolydian: 0, harmonic: -0.04, phrygian: -0.06 };
function humKey(notes) {
  if (!notes || notes.length < 4) return null;
  const w = Array(12).fill(0);
  notes.forEach(([s, m, len], i) => {
    const pc = ((Math.round(m) % 12) + 12) % 12;
    w[pc] += Math.min(len, 8) * (s % 4 === 0 ? 1.3 : 1) * (i === 0 || i === notes.length - 1 ? 1.5 : 1);
  });
  const tot = w.reduce((a, b) => a + b, 0);
  if (w.filter(v => v > tot * 0.04).length < 4) return null;
  const R = [];
  for (let k = 0; k < 12; k++)
    for (const sc in SCALES) {
      const set = new Set(SCALES[sc].s.map(x => (x + k) % 12));
      let v = 0;
      for (let pc = 0; pc < 12; pc++) v += set.has(pc) ? w[pc] : -1.6 * w[pc];
      v = v / tot + (0.45 * w[k] + 0.15 * w[(k + 7) % 12]) / tot + (HUM_SC[sc] || 0);
      R.push({ key: k, scale: sc, v });
    }
  R.sort((a, b) => b.v - a.v);
  const best = R[0],
    rival = R.find(r => r.key !== best.key || r.scale !== best.scale);
  /* a rival only counts as ambiguous when it is a different home note (relative modes share the notes; the home note decides) */
  if (rival && rival.key !== best.key && best.v - rival.v < 0.04) return null;
  return best;
}
/* v1.446 HUM + CARDS: your hum steers the band's own bass cards, so a hummed line still grooves like a real bass player.
   humCards: 30 bass cards are drawn; the one whose 16ths sit closest to the 16ths you hummed (and that fits the band) wins.
   humBlend: that card's groove (where it plays, its lengths, ghost notes and accents) with YOUR notes: each card note takes the note you were
   humming at that moment, and a note you hummed on a beat that the card leaves out is kept. MIX is the default; MY HUM and CARD are the two ends. */
function humCards(hum) {
  const on = new Set();
  hum.forEach((e, s) => e && on.add(s % 16));
  let best = null;
  const st0 = S.walk.step;
  S.walk.step = WALK.length - 1;
  try {
    for (let k = 0; k < 30; k++) {
      const c = card('bass', k >= 15),
        pv = previewPat(c);
      if (!pv || !pv.length || (c.f && c.f.own)) continue;
      const co = new Set();
      pv.forEach((e, s) => e && !e.ghost && co.add(s % 16));
      const inter = [...on].filter(x => co.has(x)).length,
        sc = inter / Math.max(1, new Set([...on, ...co]).size) + 0.3 * fitScore(c, pv) + Math.random() * 0.05;
      if (!best || sc > best.sc) best = { c, pv, sc };
    }
  } finally {
    S.walk.step = st0;
  }
  return best;
}
function humBlend(hum, pv) {
  const H = hum.length,
    n = Math.max(H, pv.length),
    out = Array(n).fill(null),
    toneAt = s => {
      for (let k = s; k >= s - 8; k--) {
        const e = hum[((k % H) + H) % H];
        if (e) return k + Math.max(2, e.len || 1) > s ? e.tone : null;
      }
      return null;
    };
  for (let s = 0; s < n; s++) {
    const e = pv[s % pv.length];
    if (!e) continue;
    const t = e.ghost ? null : toneAt(s);
    out[s] = t ? { ...e, tone: t } : { ...e };
  }
  for (let s = 0; s < n; s++) {
    const e = hum[s % H];
    if (e && s % 4 === 0 && !out[s]) out[s] = { ...e };
  }
  return out;
}
/* how well a take fits the chords: the share of notes on the beat (or long ones) that are chord notes */
function humScore(p, pat) {
  let n = 0,
    ok = 0;
  pat.forEach((e, s) => {
    if (!e || !(s % 4 === 0 || (e.len || 1) >= 2)) return;
    n++;
    if (p === 'bass') ok += ['0', 'o', '3', '5', 'h'].includes(e.tone) ? 1 : 0;
    else ok += fitK(e.i, s, e.len, 3, 17) === e.i ? 1 : 0;
  });
  return n ? ok / n : 0;
}
function humPut(p, pat) {
  const P = S.players[p];
  pushHist(p);
  P.pat = pat.map(e => e && { ...e });
  P.patB = P.pat;
  P.kept = true;
  dropCache(p);
  dirty();
  saveSoon();
  drawRoll();
}
/* the four arrows: the whole take half a beat earlier or later, or one step up or down (in the key for the hook, along the bass ladder for the bass) */
const HUM_LADDER = ['l', '0', '2', '3', '4', '5', '6', 'b', 'o', 'h'];
function humMove(p, dt, dp) {
  const P = S.players[p],
    L = P.pat || [],
    n = L.length;
  if (!n) return;
  let out = L;
  if (dt) out = L.map((_, s) => L[(s - dt + n) % n]);
  if (dp)
    out = out.map(e => {
      if (!e) return e;
      if (p === 'bass') {
        const k = HUM_LADDER.indexOf(e.tone);
        return k < 0 ? e : { ...e, tone: HUM_LADDER[Math.max(0, Math.min(HUM_LADDER.length - 1, k + dp))] };
      }
      return e.i != null ? { ...e, i: Math.max(0, Math.min(20, e.i + dp)) } : e;
    });
  humPut(p, out);
}
function humSheet(part, o) {
  o = o || {};
  const p = part === 'bass' ? 'bass' : 'lead',
    word = p === 'bass' ? 'bassline' : 'hook',
    BARS = 4,
    takes = [];
  let pick = -1,
    mix = 'mix',
    humKeyDone = false,
    humKeyWas = null,
    humKeyMsg = '';
  /* v1.446 the bass: a take is put in as MY HUM, MIX (your notes, a bass card's groove) or CARD (the bass card closest to your hum) */
  const put = t => {
    if (p !== 'bass' || mix === 'hum') return humPut(p, t.pat);
    if (!t.cd) t.cd = humCards(t.pat);
    if (!t.cd) return humPut(p, t.pat);
    if (mix === 'card') {
      applyCard({ ...t.cd.c, snd: sndId('bass') });
      S.players.bass.kept = true;
    } else humPut(p, humBlend(t.pat, t.cd.pv));
  };
  sheet(b => {
    const st = el(
        'p',
        '',
        'Tap HUM. Four clicks and your starting note, then hum your ' +
          word +
          ' (4 bars). Keep going for up to 3 takes; STOP when you have a good one.'
      ),
      ball = el('div', 'vball'),
      tk = el('div', 'frow humtakes'),
      tools = el('div', 'frow humtools');
    ball.hidden = true;
    tk.hidden = true;
    tools.hidden = true;
    let busy = false;
    const showTakes = () => {
      tk.innerHTML = '';
      tk.hidden = takes.length < 2;
      const best = takes.reduce(
        (a, t, i) =>
          t.score > takes[a].score + 0.05 ||
          (Math.abs(t.score - takes[a].score) <= 0.05 &&
            t.pat.filter(Boolean).length > takes[a].pat.filter(Boolean).length)
            ? i
            : a,
        0
      );
      tk.append(
        ...pickBtns(
          takes.map((t, i) => [i, 'TAKE ' + (i + 1) + (i === best ? ' ★' : '')]),
          pick,
          i => {
            pick = i;
            put(takes[i]);
            showTakes();
            st.textContent = 'Take ' + (i + 1) + ' is playing.';
          }
        )
      );
    };
    const rb = btn(
      '🎤 HUM',
      async () => {
        if (busy) {
          if (voxRun) voxRun.stop();
          return;
        }
        busy = true;
        rb.textContent = '■ STOP';
        try {
          if (S.playing) stop();
          await voxGuided(
            st,
            ball,
            (buf, cancelled, segs) => {
              busy = false;
              rb.textContent = '🎤 AGAIN';
              if (cancelled) {
                st.textContent = 'Cancelled. Tap HUM to try again.';
                return;
              }
              /* v1.453 the bass hum decides the key and the scale first (from every take together), so the line is read in your key */
              if (p === 'bass' && !humKeyDone) {
                const all = [];
                (segs || [buf]).forEach(sb => sb && all.push(...humNotes(sb, BARS * 16)));
                const K = humKey(all);
                if (K && (K.key !== S.key || K.scale !== S.scale)) {
                  humKeyWas = { key: S.key, scale: S.scale, cur: S.walk.cur.key };
                  pickKey(
                    {
                      p: 'key',
                      key: K.key,
                      scale: K.scale,
                      title: nnFor(K.key, K.key, K.scale) + ' ' + SCALES[K.scale].n,
                      sub: 'from your hum',
                      rs: 1
                    },
                    true
                  );
                  humKeyMsg =
                    'Your hum is in ' +
                    nnFor(K.key, K.key, K.scale) +
                    ' ' +
                    SCALES[K.scale].n +
                    ': the band moved there. ';
                  kb.hidden = false;
                } else humKeyMsg = K ? 'Your hum is in the key the band plays already. ' : '';
                humKeyDone = true;
              }
              /* every pass you hummed is a take; the one that fits the chords best plays (★); tap TAKE 1, 2, 3 to hear the others */
              takes.length = 0;
              (segs || [buf]).forEach(sb => {
                const pat = sb ? humApply(p, humNotes(sb, BARS * 16), BARS) : null;
                if (pat) takes.push({ pat, score: humScore(p, pat) });
              });
              if (!takes.length) {
                st.textContent = 'I could not hear a melody. Hum a bit louder, closer to the phone.';
                return;
              }
              pick = takes.reduce(
                (a, t, i) =>
                  t.score > takes[a].score + 0.05 ||
                  (Math.abs(t.score - takes[a].score) <= 0.05 &&
                    t.pat.filter(Boolean).length > takes[a].pat.filter(Boolean).length)
                    ? i
                    : a,
                0
              );
              put(takes[pick]);
              showTakes();
              tools.hidden = false;
              mixRow.hidden = p !== 'bass';
              st.textContent =
                (takes.length > 1
                  ? takes.length +
                    ' takes. Take ' +
                    (pick + 1) +
                    ' fits best (★), it is playing; tap a take to hear it. '
                  : 'That is your ' + word + ' now. ') +
                (p === 'bass' ? humKeyMsg + 'MIX: your notes, the groove of the closest bass card. ' : '') +
                'Late or early? ◂ ▸. Too high or low? ▲ ▼. Or AGAIN for another take.';
              /* v1.454 HUM IT from the start screen: the band walks in around your bassline */
              if (o.fresh && !o.banded) {
                o.banded = true;
                humBand();
              }
              if (!S.playing) start();
            },
            BARS,
            3
          );
        } catch (e) {
          busy = false;
          rb.textContent = '🎤 HUM';
          st.textContent = 'The microphone is blocked here.';
        }
      },
      'gold'
    );
    /* EDIT NOTES: straight into the pattern writer with the hummed notes loaded (the same as WRITE → START FROM WHAT I HAVE) */
    const ed = btn('✎ EDIT', () => {
      const W = mineW(p, null);
      MINE_PRE = mineSnap(p);
      MINE_MSG = '';
      const wasOwn = mineOwnSpecAny(p);
      const X = W.make(true);
      mineCopyBars(p, X); /* v1.845 a 2-bar card's copy repeats like the card */
      S.mineNew = false;
      W.store();
      W.apply(X);
      if (!wasOwn && typeof copyToast === 'function') copyToast();
      S.mineBar = 0;
      S.mineStep = null;
      S.mineLive = false;
      if (!S.playing) start();
      mineSheet(p, 'write');
    });
    /* v1.196 FIT: the hook notes that rub against the chords move to the nearest chord note */
    const fb = btn('🎯 FIT', () => {
      const n = fitHookPat();
      st.textContent = n
        ? n + (n === 1 ? ' note moved' : ' notes moved') + ' onto the chords.'
        : 'Every note already fits the chords.';
    });
    /* v1.453 back to the key the band had before your hum (your bassline keeps its shape) */
    const kb = btn('↶ OLD KEY', () => {
      if (!humKeyWas) return;
      pickKey(
        {
          ...(humKeyWas.cur || {
            p: 'key',
            title: nnFor(humKeyWas.key, humKeyWas.key, humKeyWas.scale) + ' ' + SCALES[humKeyWas.scale].n
          }),
          key: humKeyWas.key,
          scale: humKeyWas.scale
        },
        true
      );
      humKeyWas = null;
      kb.hidden = true;
      takes.forEach(t => (t.cd = null));
      if (pick >= 0) put(takes[pick]);
      st.textContent = 'Back in the old key.';
    });
    kb.hidden = true;
    const raw = btn('↺ RAW', () => {
      if (pick < 0) return;
      put(takes[pick]);
      st.textContent = 'Back to the take as it came in.';
    });
    const mixRow = el('div', 'frow humtakes'),
      mixDraw = () => {
        mixRow.textContent = '';
        mixRow.append(
          ...pickBtns(
            [
              ['hum', '🎤 MY HUM'],
              ['mix', '⚖ MIX'],
              ['card', '🃏 CARD']
            ],
            mix,
            k => {
              mix = k;
              mixDraw();
              if (pick >= 0) put(takes[pick]);
              st.textContent =
                k === 'hum'
                  ? 'Your notes and your rhythm, as you hummed them.'
                  : k === 'mix'
                    ? 'Your notes, with the groove of the bass card closest to your hum.'
                    : 'The bass card closest to your hum, as the band plays it.';
            }
          )
        );
      };
    mixRow.hidden = true;
    mixDraw();
    tools.append(
      btn('◂', () => humMove(p, -2, 0)),
      btn('▸', () => humMove(p, 2, 0)),
      btn('▲', () => humMove(p, 0, 1)),
      btn('▼', () => humMove(p, 0, -1)),
      raw
    );
    b.append(
      el('h2', '', p === 'bass' ? 'HUM YOUR BASSLINE' : 'HUM YOUR HOOK'),
      st,
      ball,
      tk,
      mixRow,
      tools,
      row(
        rb,
        ...(p === 'lead' ? [fb] : []),
        ...(p === 'bass' ? [kb] : []),
        ed,
        btn('DONE', () => {
          closeSheet();
          if (typeof mineSheet === 'function') mineSheet(p, 'write');
          if (!S.playing) start();
        }),
        btn(
          '▶ PLAY LOOP',
          () => {
            ensureAudio();
            if (!S.playing) start();
          },
          'gold'
        )
      )
    );
    /* v1.454 from the start screen: straight in, no extra tap */
    if (o.fresh) {
      st.textContent = 'Four clicks and a note, then dum dum dum your bassline for 4 bars. Any key you like.';
      setTimeout(() => rb.click(), 600);
    }
  });
}
