/* ---------- RE-ROLL, CHORD SLOTS AND HOOKS OF YOUR OWN ----------
   The piano roll does not edit notes itself (that never worked reliably on a phone): since v1.303 a tap on it opens MINE › WRITE on that bar; ANOTHER and HUM IT also change notes.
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
/* is slot k split, and with which chord (a groove from before S.half splits into the next bar's chord) */
const slotSplit = k => (S.half && S.half[k] != null) || splitOld(k),
  slotAtHalf = k => (S.half && S.half[k] != null ? S.half[k] : S.slots[(k + 1) % 4]);
/* the chord a fresh split starts on: the one that flows best out of this bar and into the next */
function slotSecond(k) {
  const a = S.slots[k],
    n = S.slots[(k + 1) % 4];
  return CH.map((c, i) => i)
    .filter(i => chordShown(i) && chordGroup(i) === 'inkey' && i !== a && i !== n && CH[i].n !== 'm7♭5')
    .map(i => [i, chordFlow(a, i) + chordFlow(i, n)])
    .sort((x, y) => y[1] - x[1])[0][0];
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
/* one bar's chord, or its two (Wim 2026-12-23): the second half of a bar is a chord you choose. two = the second half is on screen. */
function slotSheet(k, after, two) {
  ensureAudio();
  const canTwo = S.chordRate !== 2,
    split = canTwo && slotSplit(k);
  if (!split) two = false;
  if (two) halfOwn();
  const flow = two ? [] : slotHints(k),
    curCh = () => (two ? S.half[k] : S.slots[k]),
    again = t => {
      closeSheet();
      slotSheet(k, after, t);
    };
  sheet(b => {
    b.append(
      el('h2', '', 'BAR ' + (k + 1) + (split ? '' : ' · ' + chordName(S.slots[k]))),
      el('p', 'chsub', 'Tap a chord to hear it and use it.' + (flow.length ? ' ✦ flows best here.' : ''))
    );
    if (canTwo) {
      const tr = el('div', 'chtwo'),
        one = btn(split ? '1ST · ' + chordName(S.slots[k]) : '1 CHORD', () => split && two && again(false)),
        sec = btn(split ? '2ND · ' + chordName(slotAtHalf(k)) : '＋ SPLIT THIS BAR', () => {
          if (!split) {
            halfOwn()[k] = slotSecond(k);
            dropCache('keys');
            dirty();
            saveSoon();
            drawRoll();
            sgtSay('Two chords in bar ' + (k + 1) + '. Now pick the second one.');
          }
          if (!two) again(true);
        });
      (two ? sec : one).classList.add('on');
      tr.append(one, sec);
      if (split)
        tr.append(
          btn('✕ JOIN', () => {
            halfOwn()[k] = null;
            dropCache('keys');
            dirty();
            saveSoon();
            drawRoll();
            sgtSay('One chord in bar ' + (k + 1) + ' again.');
            again(false);
          })
        );
      b.append(tr);
    }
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
          if (two) S.half[k] = i;
          else S.slots[k] = i;
          dropCache('keys');
          try {
            pianoChord(ctx.currentTime + 0.02, chordNotes(i, 60), 0.9, 0.08);
          } catch (e) {
            quiet(e);
          }
          dirty();
          saveSoon();
          drawRoll();
          all.forEach(([y, j]) => y.classList.toggle('on', j === i));
          const meta = CH_META[i];
          if (meta) sgtSay(chordName(i) + ': ' + meta.say + '.');
        });
        x.append(el('b', '', chordName(i)), el('small', '', chordRoman(i) + ' · ' + (CH_MOOD[i] || '')));
        if (curCh() === i) x.classList.add('on');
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
    if (two) sb.hidden = true; /* the slash bass belongs to the first chord */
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
  /* 2026-12-21 in ITALO and LIVE a whole new grammar line (21d-hook-gram-live.js); elsewhere the old way below */
  if (typeof gramNewNotes === 'function' && gramNewNotes()) return;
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
  const ci = slotAtS(Math.floor(s / 16), s % 16),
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
/* UI audit Phase 7 (§29): one frame of voxPitch's ear, for the LIVE roll — the same downsample,
   40 ms window, lag search and shortest-period preference, run on a short slice while you hum.
   Returns Hz, or 0 for silence/no pitch. The take itself is still read by humNotes afterwards;
   this only draws, it never decides a note */
function liveF0(x, sr, maxHz) {
  const ds = 2,
    d = [];
  for (let i = 0; i < x.length; i += ds) d.push(x[i]);
  const r = sr / ds,
    W = Math.round(r * 0.04),
    lo = Math.floor(r / (maxHz || 1000)),
    hi = Math.ceil(r / 70);
  if (d.length < W + hi) return 0;
  let e = 0;
  for (let i = 0; i < W; i++) e += d[i] * d[i];
  if (e / W < 1e-5) return 0;
  let best = 0,
    bl = 0;
  const V = [];
  for (let l = lo; l <= hi; l++) {
    let c = 0,
      n1 = 0,
      n2 = 0;
    for (let i = 0; i < W; i += 2) {
      c += d[i] * d[i + l];
      n1 += d[i] * d[i];
      n2 += d[i + l] * d[i + l];
    }
    const v = c / Math.sqrt(n1 * n2 + 1e-12);
    V[l] = v;
    if (v > best) {
      best = v;
      bl = l;
    }
  }
  for (let l = lo + 1; l < bl; l++)
    if (V[l] >= best * 0.9 && V[l] >= V[l - 1] && V[l] >= (V[l + 1] ?? 0)) {
      bl = l;
      break;
    }
  return best > 0.55 ? r / bl : 0;
}
/* v2.102 THE EAR, rewritten after a test with 24 people humming and 39 generated hums (tools/hum-bench): the old one looked at one 16th
   at a time, so a phone that is late, a quick line or a voice a quarter tone flat lost half its notes, and half steps were glued together.
   Now: (1) the voice is followed every 10 ms, however soft the hum; (2) a note starts after silence, on a new push of breath or when the
   pitch settles somewhere else; (3) your own tuning is taken out (nobody hums at exactly 440); (4) the whole take is slid by the one
   delay that puts it best on the 16ths; (5) only then does it go on the grid. Notes come back as [16th, midi, length]. */
function humNotes(buf, steps) {
  const sd = 60 / S.bpm / 4,
    d0 = buf.getChannelData(0),
    sr = buf.sampleRate,
    hop = 0.01,
    lead0 = 0.12;
  let pk = 0;
  for (let i = 0; i < d0.length; i += 3) pk = Math.max(pk, Math.abs(d0[i]));
  if (pk < 0.002) return [];
  /* a soft hum is lifted first, or the pitch reader calls it silence */
  const g = Math.max(1, Math.min(40, 0.5 / pk)),
    d = new Float32Array(d0.length),
    /* two steps of high-pass at 65 Hz: rumble, handling noise and wind are not you */
    hp = Math.exp((-2 * Math.PI * 65) / sr);
  for (let i = 1, a = 0, b = 0, pa = 0; i < d0.length; i++) {
    a = hp * (a + (d0[i] - d0[i - 1]) * g);
    b = hp * (b + a - pa);
    pa = a;
    d[i] = b;
  }
  const f0 = voxPitch({ sampleRate: sr, getChannelData: () => d }, 1000, true),
    n = f0.length,
    H = Math.round(sr * hop),
    E = [];
  for (let k = 0; k < n; k++) {
    let e = 0;
    const a = k * H,
      b = Math.min(d.length, a + 2 * H);
    for (let i = a; i < b; i += 2) e += d[i] * d[i];
    E.push(10 * Math.log10((2 * e) / Math.max(1, b - a) + 1e-10));
  }
  /* what counts as singing: well above the room, and not 32 dB under your loudest moments */
  const so = E.slice().sort((a, b) => a - b),
    floor = so[Math.floor(n * 0.05)] || -100,
    top = so[Math.floor(n * 0.95)] || -100,
    gate = Math.max(top - 32, Math.min(floor + 4, top - 22)),
    M = f0.map((f, k) => (f && E[k] > gate ? hzMidi(f) : null)),
    med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  /* one reading of a whole octave (or a twelfth) off between two that agree is the reader slipping */
  for (let k = 0; k < n; k++) {
    if (M[k] == null) continue;
    const w = [];
    for (let j = Math.max(0, k - 12); j <= Math.min(n - 1, k + 12); j++) if (M[j] != null) w.push(M[j]);
    if (w.length < 9) continue;
    const o = M[k] - med(w);
    for (const q of [12, 19, 24]) if (Math.abs(Math.abs(o) - q) < 0.7) M[k] -= Math.sign(o) * q;
  }
  /* your tuning: how far your voice sits from the piano's as a whole (people sing flat sooner than sharp) */
  let tx = 0,
    ty = 0;
  for (let k = 9; k < n - 9; k++) {
    /* the middle of 190 ms: a vibrato swings around it */
    let v = 0,
      c = 0;
    for (let j = k - 9; j <= k + 9; j++)
      if (M[j] != null) {
        v += M[j];
        c++;
      }
    if (c < 17 || M[k] == null) continue;
    v /= c;
    if (Math.abs(M[k] - v) > 0.8) continue;
    tx += Math.cos(2 * Math.PI * v);
    ty += Math.sin(2 * Math.PI * v);
  }
  let tune = Math.atan2(ty, tx) / (2 * Math.PI);
  if (tune > 0.4) tune -= 1;
  humNotes.tune = tune;
  /* the notes: per stretch of voice, the staircase of half steps that lies closest to the sung line, where every step costs something:
     a vibrato or a slide is not worth a step, a real note is, however short. A push of breath starts a new note on the same pitch */
  const N = [],
    COST = 4,
    CAP = 2.5;
  for (let k = 0; k < n; k++) {
    if (M[k] == null) continue;
    let z = k,
      gap = 0;
    for (let j = k; j < n && gap <= 3; j++) {
      if (M[j] == null) gap++;
      else {
        gap = 0;
        z = j;
      }
    }
    const fr = [];
    let lo = 999,
      hi = -999;
    for (let j = k; j <= z; j++) {
      const v = M[j] == null ? null : M[j] - tune;
      fr.push(v);
      if (v != null) {
        lo = Math.min(lo, Math.round(v));
        hi = Math.max(hi, Math.round(v));
      }
    }
    const W = hi - lo + 1,
      back = [];
    let c = new Float64Array(W);
    fr.forEach(v => {
      let mi = 0;
      for (let u = 1; u < W; u++) if (c[u] < c[mi]) mi = u;
      const c2 = new Float64Array(W),
        bk = new Int16Array(W);
      for (let u = 0; u < W; u++) {
        const jump = c[mi] + COST < c[u];
        bk[u] = jump ? mi : u;
        c2[u] = (jump ? c[mi] + COST : c[u]) + (v == null ? 0 : Math.min(CAP, Math.abs(v - lo - u)));
      }
      back.push(bk);
      c = c2;
    });
    let u = 0;
    for (let j = 1; j < W; j++) if (c[j] < c[u]) u = j;
    const path = Array(fr.length);
    for (let j = fr.length - 1; j >= 0; j--) {
      path[j] = u;
      u = back[j][u];
    }
    let cur = null;
    fr.forEach((v, j) => {
      const at = k + j;
      let push = false;
      if (cur && at - cur.a >= 7) {
        let l = 99;
        for (let i = Math.max(cur.a + 3, at - 8); i < at; i++) l = Math.min(l, E[i]);
        /* quick, over 30 ms: a vibrato swells too, but slowly */
        push = E[at] - l > 5 && E[at] - E[Math.max(0, at - 3)] > 4;
      }
      if (!cur || path[j] !== cur.u || push) {
        cur = { a: at, b: at, u: path[j], m: [] };
        N.push(cur);
      }
      if (v != null) cur.m.push(v);
      cur.b = at + 1;
    });
    k = z;
  }
  /* the pitch of a note is its settled part, not the slide into it */
  let q = N.filter(x => x.m.length >= 4).map(x => {
    const w = x.m.length > 12 ? x.m.slice(Math.min(6, x.m.length >> 2)) : x.m.slice(x.m.length >> 1);
    return { a: x.a * hop, b: x.b * hop, m: med(w), n: x.m.length };
  });
  /* a scrap (a breath, a slide) under 60 ms is part of the note it leans on, or nothing */
  for (let i = q.length - 1; i >= 0; i--) {
    if (q[i].n >= 6) continue;
    const nx = q[i + 1],
      pv = q[i - 1];
    if (nx && nx.a - q[i].b < 0.03) nx.a = q[i].a;
    else if (pv && q[i].a - pv.b < 0.03) pv.b = q[i].b;
    else if (q[i].n > 4) continue;
    q.splice(i, 1);
  }
  /* the slide up into a note: a short half step under it, on the same breath */
  for (let i = q.length - 2; i >= 0; i--) {
    const x = q[i],
      y = q[i + 1];
    if (
      y.a - x.b < 0.02 &&
      x.b - x.a < Math.min(0.11, 0.8 * sd) &&
      y.b - y.a > x.b - x.a &&
      Math.abs(y.m - x.m) < 1.3
    ) {
      y.a = x.a;
      q.splice(i, 1);
    }
  }
  if (!q.length) return [];
  /* the delay of the whole take (the phone, and you waiting for the click): the slide that puts most starts on the grid, the beat first */
  let late = 0,
    bs = -1;
  for (let o = -0.06; o <= 0.1601; o += 0.005) {
    let v = 0;
    q.forEach(x => {
      const p = (x.a - lead0 - o) / sd,
        s = Math.round(p),
        z = ((p - s) * sd) / 0.03;
      v += Math.exp(-0.5 * z * z) * (s % 4 === 0 ? 1.25 : s % 2 === 0 ? 1.1 : 0.8) * Math.min(1, x.n / 12);
    });
    v *= 1 - Math.abs(o - 0.03) * 1.2;
    if (v > bs) {
      bs = v;
      late = o;
    }
  }
  humNotes.late = late;
  const out = [];
  q.forEach(x => {
    const s = Math.round((x.a - lead0 - late) / sd),
      e = Math.max(s + 1, Math.round((x.b - lead0 - late) / sd + 0.2));
    if (s < 0 || s >= steps) return;
    const p = out[out.length - 1];
    if (p && p[0] === s) {
      /* two in one 16th: the longer one is the note, the other led into it */
      if (x.b - x.a >= p.w) {
        p[1] = x.m;
        p.w = x.b - x.a;
      }
      p[2] = Math.max(p[2], Math.min(steps, e) - s);
      return;
    }
    if (p) p[2] = Math.min(p[2], s - p[0]);
    const r = [s, x.m, Math.min(steps, e) - s];
    r.w = x.b - x.a;
    out.push(r);
  });
  /* OCTAVE and BLIP: a short note a full octave from two neighbours that agree is folded back; a lone scrap far off between them goes */
  for (let i = out.length - 2; i >= 1; i--) {
    const x = out[i],
      pv = out[i - 1],
      nx = out[i + 1],
      near = Math.abs(pv[1] - nx[1]) <= 1 && x[0] === pv[0] + pv[2] && nx[0] === x[0] + x[2];
    if (!near || x[2] !== 1 || x.w > 0.8 * sd + 0.03) continue;
    if (Math.abs(Math.abs(x[1] - pv[1]) - 12) <= 0.7) x[1] += pv[1] > x[1] ? 12 : -12;
  }
  /* a long note that starts just after an 8th, with silence before it, was meant on that 8th */
  out.forEach((x, i) => {
    const free = i === 0 || out[i - 1][0] + out[i - 1][2] <= x[0] - 1;
    if (x[0] % 2 === 1 && x[2] >= 3 && free) {
      x[0]--;
      x[2]++;
    }
  });
  return out.map(x => [x[0] + 0, x[1], x[2]]);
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
      const ci = slotAtS(Math.floor(s / 16), s % 16),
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
/* the take to play first: the best fit with the chords, but never a scrap: it needs most of the notes of your fullest take */
function humBest(takes) {
  const n = takes.map(t => t.pat.slice(0, 64).filter(Boolean).length),
    full = Math.max(...n);
  let a = -1;
  takes.forEach((t, i) => {
    if (n[i] < full * 0.7) return;
    if (a < 0 || t.score > takes[a].score + 0.05 || (Math.abs(t.score - takes[a].score) <= 0.05 && n[i] > n[a])) a = i;
  });
  return Math.max(0, a);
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
  /* Phase 7 (§30): the ◂ ▸ ▲ ▼ arrows show their value — how far the take has been moved from
     as-hummed, in beats and in steps. put() re-puts the take as it came in, so it zeroes this */
  const humOff = { t: 0, p: 0 };
  let humMvSay = null;
  /* v1.446 the bass: a take is put in as MY HUM, MIX (your notes, a bass card's groove) or CARD (the bass card closest to your hum) */
  const putIn = t => {
    if (p !== 'bass' || mix === 'hum') return humPut(p, t.pat);
    if (!t.cd) t.cd = humCards(t.pat);
    if (!t.cd) return humPut(p, t.pat);
    if (mix === 'card') {
      applyCard({ ...t.cd.c, snd: sndId('bass') });
      S.players.bass.kept = true;
    } else humPut(p, humBlend(t.pat, t.cd.pv));
  };
  const put = t => {
    putIn(t);
    humOff.t = 0;
    humOff.p = 0;
    if (humMvSay) humMvSay();
  };
  /* v2.102 (Wim: "1 and 2 yes"): one big HUM button first; what you can do with a take shows up when there is one.
     view: 'idle' (nothing yet), 'rec' (the big button is STOP), 'done' (a take plays) */
  const inWriter = S.mineMode === p;
  sheet(b => {
    b.classList.add('humbox');
    const ASK = 'Four clicks and your starting note, then hum 4 bars. Keep going for up to 3 takes.',
      st = el('p', 'humsay', ASK),
      ball = el('div', 'vball'),
      tk = el('div', 'frow humtakes'),
      tools = el('div', 'frow humtools');
    ball.hidden = true;
    tk.hidden = true;
    tools.hidden = true;
    let busy = false;
    /* ---- Phase 7 (§29): the LIVE roll — your notes appear while you hum. micStart feeds chunks
       (voxGuided passes them through), each finished step is pitch-read once with liveF0 and
       cached; the canvas redraws on a timer. Display only: humNotes still reads the real take */
    const rollCv = el('canvas', 'humroll');
    rollCv.width = 720;
    rollCv.height = 208;
    rollCv.hidden = true;
    const live = { x: new Float32Array(0), xn: 0, t0c: 0, tS: 0, timer: 0, steps: {}, take: -1 };
    const liveReset = () => {
      live.x = new Float32Array(0);
      live.xn = 0;
      live.t0c = 0;
      live.tS = 0;
      live.steps = {};
      live.take = -1;
    };
    const liveChunk = (a, at) => {
      if (!live.xn) live.t0c = at;
      if (live.xn + a.length > live.x.length) {
        const nx = new Float32Array(Math.max(live.x.length * 2, live.xn + a.length + 48000));
        nx.set(live.x.subarray(0, live.xn));
        live.x = nx;
      }
      live.x.set(a, live.xn);
      live.xn += a.length;
    };
    const liveStep = (absStep, sd, sr) => {
      const tA = live.tS + absStep * sd,
        i0 = Math.max(0, Math.round((tA - live.t0c) * sr)),
        i1 = Math.min(live.xn, Math.round((tA + sd - live.t0c) * sr));
      if (i1 - i0 < sr * 0.05) return null;
      let e = 0,
        cnt = 0;
      for (let i = i0; i < i1; i += 7) {
        e += live.x[i] * live.x[i];
        cnt++;
      }
      if (!cnt || e / cnt < 1e-5) return null;
      const fs = [];
      for (let t = i0; t < i1; t += Math.round(sr * 0.01)) {
        const f = liveF0(live.x.subarray(t, Math.min(live.xn, t + Math.round(sr * 0.09))), sr, 1000);
        if (f) fs.push(hzMidi(f));
      }
      if (!fs.length) return null;
      fs.sort((a, b2) => a - b2);
      return fs[Math.floor(fs.length / 2)];
    };
    const liveDraw = () => {
      if (!rollCv.isConnected) {
        liveStop();
        return;
      }
      if (!live.tS || !ctx) return;
      const sd = 60 / S.bpm / 4,
        sr = ctx.sampleRate,
        STEPS = BARS * 16,
        total = Math.max(0, Math.floor((ctx.currentTime - live.tS) / sd)),
        take = Math.floor(total / STEPS),
        cur = total % STEPS;
      if (take !== live.take) {
        live.take = take;
        live.steps = {};
      }
      for (let s = 0; s < cur; s++) if (!(s in live.steps)) live.steps[s] = liveStep(take * STEPS + s, sd, sr);
      const runs = [];
      for (let s = 0; s < cur; s++) {
        const m = live.steps[s];
        if (m == null) continue;
        const L = runs[runs.length - 1];
        if (L && s === L.s + L.n && Math.abs(m - L.m) <= 0.7) {
          L.n++;
          L.m += (m - L.m) / L.n;
        } else runs.push({ s, n: 1, m });
      }
      const X = rollCv.getContext('2d'),
        W = rollCv.width,
        H = rollCv.height;
      X.clearRect(0, 0, W, H);
      let m0 = 60 + (((S.key % 12) + 12) % 12);
      if (m0 > 67) m0 -= 12;
      let lo = m0 - 6,
        hi = m0 + 6;
      runs.forEach(r2 => {
        lo = Math.min(lo, Math.floor(r2.m) - 1);
        hi = Math.max(hi, Math.ceil(r2.m) + 1);
      });
      const span = Math.max(12, hi - lo),
        rh = H / span;
      X.fillStyle = 'rgba(243,230,208,.16)';
      for (let s = 0; s <= STEPS; s += 4) X.fillRect((s / STEPS) * W, 0, s % 16 === 0 ? 2 : 1, H);
      runs.forEach(r2 => {
        X.fillStyle = '#e9b949';
        const y = (hi - Math.round(r2.m)) * rh;
        X.beginPath();
        X.roundRect((r2.s / STEPS) * W + 1, y + 1, Math.max(4, (r2.n / STEPS) * W - 2), Math.max(3, rh - 2), 3);
        X.fill();
      });
      X.fillStyle = 'rgba(8,2,16,.35)';
      X.fillRect((cur / STEPS) * W, 0, W - (cur / STEPS) * W, H);
      X.fillStyle = 'rgba(255,255,255,.85)';
      X.fillRect((cur / STEPS) * W, 0, 2, H);
    };
    const liveStop = () => {
      if (live.timer) clearInterval(live.timer);
      live.timer = 0;
    };
    const liveGo = (t0, tS) => {
      live.tS = tS;
      liveStop();
      live.timer = setInterval(liveDraw, 180);
      liveDraw();
    };
    /* after a take: the notes the band really got, not what the live ear drew */
    const heardDraw = () => {
      const t = takes[pick];
      if (!t) return;
      const own = p !== 'bass' || mix !== 'card' ? S.players[p].pat : null,
        pat = own || (t.cd && t.cd.pv) || t.pat,
        at = e => (p === 'bass' ? HUM_LADDER.indexOf(e.tone) : e.i),
        N = [];
      for (let k = 0; k < BARS * 16; k++) {
        const e = pat[k % pat.length];
        if (e && !e.ghost && at(e) >= 0) N.push([k, at(e), e.len || 1]);
      }
      const X = rollCv.getContext('2d'),
        W = rollCv.width,
        H = rollCv.height,
        lo = Math.min(...N.map(q => q[1])) - 1,
        hi = Math.max(lo + 8, ...N.map(q => q[1] + 1)),
        rh = H / (hi - lo + 1);
      X.clearRect(0, 0, W, H);
      X.fillStyle = 'rgba(243,230,208,.16)';
      for (let k = 0; k <= BARS * 16; k += 4) X.fillRect((k / BARS / 16) * W, 0, k % 16 === 0 ? 3 : 1, H);
      X.fillStyle = '#e9b949';
      N.forEach(([k, v, l]) => {
        X.beginPath();
        X.roundRect(
          (k / BARS / 16) * W + 1,
          (hi - v) * rh + 1,
          Math.max(5, (Math.min(l, BARS * 16 - k) / BARS / 16) * W - 3),
          Math.max(5, rh - 2),
          3
        );
        X.fill();
      });
    };
    /* §30: the arrows' readout — how far this take now sits from as-hummed */
    const mvVal = el('p', 'humval');
    let fitted = false;
    mvVal.hidden = true;
    humMvSay = () => {
      const parts = [];
      if (humOff.t) {
        const q = Math.abs(humOff.t),
          bs = (q >= 4 ? String(q >> 2) : '') + ['', '¼', '½', '¾'][q % 4];
        parts.push(bs + (q <= 4 ? ' BEAT' : ' BEATS') + (humOff.t > 0 ? ' LATE' : ' EARLY'));
      }
      if (humOff.p)
        parts.push(
          Math.abs(humOff.p) + (Math.abs(humOff.p) === 1 ? ' STEP' : ' STEPS') + (humOff.p > 0 ? ' UP' : ' DOWN')
        );
      mvVal.textContent = parts.join(' · ');
      mvVal.hidden = !parts.length;
      raw.hidden = !parts.length && !fitted;
      heardDraw();
    };
    const showTakes = () => {
      tk.innerHTML = '';
      tk.hidden = takes.length < 2;
      const best = humBest(takes);
      tk.append(
        ...pickBtns(
          takes.map((t, i) => [i, 'TAKE ' + (i + 1) + (i === best ? ' ★' : '')]),
          pick,
          i => {
            pick = i;
            fitted = false;
            put(takes[i]);
            showTakes();
            st.textContent = 'Take ' + (i + 1) + ' is playing.';
          }
        )
      );
    };
    const rb = btn(
      '',
      async () => {
        if (busy) {
          if (voxRun) voxRun.stop();
          return;
        }
        busy = true;
        view('rec');
        liveReset();
        rollCv.getContext('2d').clearRect(0, 0, rollCv.width, rollCv.height);
        try {
          if (S.playing) stop();
          await voxGuided(
            st,
            ball,
            (buf, cancelled, segs) => {
              busy = false;
              liveStop();
              if (cancelled) {
                view(takes.length ? 'done' : 'idle');
                st.textContent = takes.length ? 'Stopped. Your last take is still here.' : ASK;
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
                view('idle');
                st.textContent = 'I could not hear a melody. Hum a bit louder, closer to the phone.';
                return;
              }
              pick = humBest(takes);
              fitted = false;
              view('done');
              put(takes[pick]);
              showTakes();
              st.textContent =
                (p === 'bass' ? humKeyMsg : '') +
                (takes.length > 1
                  ? takes.length + ' takes. The ★ fits best and is playing.'
                  : 'That is your ' + word + ' now.');
              /* v1.454 HUM IT from the start screen: the band walks in around your bassline */
              if (o.fresh && !o.banded) {
                o.banded = true;
                humBand();
              }
              if (!S.playing) start();
              playSay();
            },
            BARS,
            3,
            { chunk: liveChunk, times: liveGo, lat: (ctx.outputLatency || 0) + (ctx.baseLatency || 0) }
          );
        } catch (e) {
          busy = false;
          liveStop();
          view(takes.length ? 'done' : 'idle');
          st.textContent = 'The microphone is blocked. Allow it for this app in your browser settings, then tap HUM.';
        }
      },
      'humbig'
    );
    /* EDIT NOTES: straight into the pattern writer with the hummed notes loaded (the same as WRITE → START FROM WHAT I HAVE) */
    const toWriter = () => {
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
    };
    const ed = btn('✎ EDIT', toWriter);
    /* v1.196 FIT: the hook notes that rub against the chords move to the nearest chord note */
    const fb = btn('🎯 FIT CHORDS', () => {
      const n = fitHookPat();
      if (n) fitted = true;
      humMvSay();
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
      st.textContent = 'Back in the key you had.';
    });
    kb.hidden = true;
    const raw = btn('↺ AS HUMMED', () => {
      if (pick < 0) return;
      fitted = false;
      put(takes[pick]);
      st.textContent = 'Back to the take as it came in.';
    });
    raw.hidden = true;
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
    const move = (dt, dp) => {
      humMove(p, dt, dp);
      humOff.t += dt;
      humOff.p += dp;
      humMvSay();
    };
    const arrow = (sign, name, dt, dp) => {
      const x = btn('', () => move(dt, dp), 'humarr');
      x.append(el('b', '', sign), el('span', '', name));
      return x;
    };
    tools.append(
      arrow('◂', 'EARLIER', -1, 0),
      arrow('▸', 'LATER', 1, 0),
      arrow('▼', 'LOWER', 0, -1),
      arrow('▲', 'HIGHER', 0, 1)
    );
    const again = btn('🎤 AGAIN', () => rb.click()),
      play = btn('▶ PLAY', () => {
        ensureAudio();
        if (S.playing) stop();
        else start();
        playSay();
      }),
      playSay = () => (play.textContent = S.playing ? '■ STOP' : '▶ PLAY'),
      /* opened over the note writer: DONE lands back in it, with the hummed notes in */
      done = btn(
        'DONE',
        () => {
          if (inWriter) return toWriter();
          closeSheet();
          if (!S.playing) start();
        },
        'gold'
      ),
      close = btn('CLOSE', () => {
        if (busy && voxRun) voxRun.cancel();
        closeSheet();
      }),
      stage = el('div', 'humstage'),
      extra = row(...(p === 'lead' ? [fb] : [kb]), raw),
      foot = row(again, play, ...(inWriter ? [] : [ed]), done),
      foot0 = row(close),
      view = v => {
        b.dataset.view = v;
        rb.textContent = '';
        rb.append(el('b', '', v === 'rec' ? '■' : '🎤'), el('span', '', v === 'rec' ? 'STOP' : 'HUM'));
        stage.hidden = v === 'done';
        rollCv.hidden = v === 'idle';
        const d = v !== 'done';
        tools.hidden = d;
        extra.hidden = d;
        foot.hidden = d;
        foot0.hidden = !d;
        mixRow.hidden = d || p !== 'bass';
        tk.hidden = d || takes.length < 2;
        if (d) mvVal.hidden = true;
        playSay();
      };
    stage.append(ball, rb);
    b.append(
      el('h2', '', p === 'bass' ? 'HUM YOUR BASSLINE' : 'HUM YOUR HOOK'),
      st,
      rollCv,
      mvVal,
      stage,
      tk,
      mixRow,
      tools,
      extra,
      foot,
      foot0
    );
    view('idle');
    /* v1.454 from the start screen: straight in, no extra tap */
    if (o.fresh) {
      st.textContent = 'Four clicks and a note, then dum dum dum your bassline for 4 bars. Any key you like.';
      setTimeout(() => rb.click(), 600);
    }
  });
}
