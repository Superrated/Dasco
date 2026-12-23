/* ---------- piano roll on the tweak page: the 2 bars as they will play, with the playhead ---------- */
const ROLL_ROWS = {
  drums: [
    ['KICK', e => e.k],
    ['SNARE', e => e.sn || e.gh || e.rs],
    ['CLAP', e => e.cp],
    ['HAT', e => e.ch || e.ph],
    ['OPEN', e => e.oh || e.ho],
    ['RIM', e => e.rim || e.rd] /* RIDE OUT (2026-12-20): this row is the rim; an old saved ride shows here too and the label says so */
  ],
  /* 2026-12-20: the editor's lane names and order (MINE_W.perc), so the two pictures read alike */
  perc: [
    ['HIGH', e => e.hi],
    ['LOW', e => e.lo],
    ['SHAKER', e => e.sh],
    ['BELL', e => e.cb],
    ['TAMB', e => e.tb]
  ]
};
function sizeRoll() {
  const c = $('#roll');
  if (!c) return;
  const r = c.getBoundingClientRect(),
    d = Math.min(2, devicePixelRatio || 1),
    w = Math.round(r.width * d),
    h = Math.round(r.height * d);
  if (w < 1 || h < 1) return;
  /* v1.493 setting width/height clears the canvas, and the calm screen only redraws a canvas that was never drawn:
     a wave drawn before this resize stayed blank until the calm seconds ran out (most of the time while digging).
     Resize only when the size really changed, then draw at once so the canvas is never left blank */
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
    c._drawn = false;
  }
  drawRoll();
}
function rollNotes(p, src) {
  const pat = src || patFor(p, 'A'),
    out = [];
  const ci = s => slotAtS(s >> 4, s % 16),
    nci = s => (s % 16 < 8 && halfCi(s >> 4) != null ? halfCi(s >> 4) : slotAt((s >> 4) + 1));
  for (let s = 0; s < 64; s++) {
    const e = pat[s];
    if (!e) continue;
    const c = ci(s),
      L0 = out.length;
    if (p === 'bass') {
      const b = e.anch ? wcOf(e) : !bassFollows() ? holdCi() : c,
        m =
          e.ap != null
            ? (() => {
                const c2 = s % 16 >= 12 ? (!bassFollows() ? b : nci(s)) : b;
                return bassRoot(c2) + bassOff(e.ap, c2) - 1;
              })()
            : e.ln
              ? bassRoot(!bassFollows() ? b : nci(s)) - 1
              : e.tone != null
                ? bassDn(e, bassRoot(b) + bassOff(e.tone, b))
                : e.off != null
                  ? snap(bassRoot(b) + e.off)
                  : bassRoot(b) - 1;
      out.push({
        s,
        len: e.len || 1,
        m:
          m +
          (bassFollows() && !e.anch && (e.tone === '0' || e.tone === 'o') ? slashDelta(b, slotIx(s >> 4, s % 16)) : 0) +
          12 * kn('bass', 'oct', 0),
        v: e.ghost ? 0.4 : 1
      });
    } else if (p === 'lead') {
      /* v1.833 chord notes the way they play (hookCPitch: the keypad's colour notes, ⚓ pinned notes on the home chord),
         drawn in the roll's own register (G below middle C) */
      /* STAYS / RIDES: a staying hook is drawn at the pitch it is scored at, over the home chord (the pass may still
         land a strong note on the sounding chord; that is decided at emission, not drawn) */
      const cc = e.anch ? wcOf(e) : !RIDES_OLD && !leadRides() ? ancCi() : c,
        rollC = (q, k) => hookCPitch(q, k) + chordTone(k, q.c, 55) - chordTone(k, q.c, 50);
      const m =
        e.c != null
          ? rollC(e, cc)
          : e.arp != null
            ? arpPitch(e, c, s)
            : e.mo != null
              ? snap(pcNear((S.key + CH[c].off) % 12, 60) + e.mo)
              : leadPitch(e);
      const fm = e.anch ? m : followPitch(
        'lead',
        m,
        c,
        /* RESHAPE reads the exact home pitch as its base, like hookPitchOf */
        followMode('lead') === 'reshape'
          ? e.c != null
            ? rollC(e, ancCi())
            : e.arp != null
              ? arpPitch(e, ancCi(), s)
              : e.mo != null
                ? snap(pcNear((S.key + CH[ancCi()].off) % 12, 60) + e.mo)
                : m
          : e.c != null || e.mo != null
            ? m - (CH[c].off - CH[ancCi()].off)
            : m
      );
      out.push({
        s,
        len: e.len || 1,
        /* mv: FOLLOW moves this note away from the written pitch — the roll
           paints those cream, so the chip's effect is visible (on a vamp
           nothing moves, and the roll says that too) */
        mv: followMode('lead') && fm !== m ? 1 : 0,
        m: fm + 12 * kn('lead', 'oct', 0),
        v: 1
      });
    } else if (p === 'keys') {
      if (!(S.keysRock && !src && rockOn(s >> 4)))
        voiceNotes(chordNotes(c, 55), e.inv, e.open).forEach(m => out.push({ s, len: e.len || 1, m, v: e.v || 0.8 }));
    }
    else if (p === 'chank' && e.ln != null)
      out.push({
        s,
        len: e.len || 1,
        m: gtrFollows() ? chordTone(c, e.ln, 52) : gtrHoldFix(chordTone(holdCi(), e.ln, 52), c),
        v: 0.9
      });
    else if (p === 'chank')
      gtrVoicing(c).forEach(m =>
        out.push({ s, len: e.k === 'R' ? 1.6 : 0.6, m, v: e.k === 'R' ? 1 : e.k === 'm' ? 0.6 : 0.3 })
      );
    else if (p === 'hstr') {
      const w = kn('hstr', 'width', 0.3);
      if (e.t === 'stab' || e.t === 'hit' || e.t === 'trem')
        strNotes(c, w).forEach(m => out.push({ s, len: e.t === 'trem' ? 0.6 : 1, m, v: e.t === 'trem' ? 0.5 : 1 }));
      else if (e.t === 'swell') strSwellNotes(c).forEach(m => out.push({ s, len: e.len || 12, m, v: 0.6 }));
      else if (e.t === 'ost') out.push({ s, len: 1.6, m: chordTone(c, e.c) + 12, v: 1 });
      else if (e.t === 'run')
        out.push({ s, len: 1, m: pcNear(S.key, 64) + SCALE[e.i % 7] + 12 * Math.floor(e.i / 7), v: 0.9 });
      else if (e.t === 'line') out.push({ s, len: e.len || 4, m: hsPitch(e, c), v: 1 }); /* v1.880 the roll shows the written note; CREEP/RUN-UP marks are figures played off it, not pitches */
      else if (e.t === 'arp') {
        const cn = chordNotes(c, 64);
        out.push({ s, len: 1.7, m: cn[e.k % cn.length] + 12 * Math.floor(e.k / cn.length), v: 0.9 });
      } else if (e.t === 'oct')
        out.push({
          s,
          len: e.len || 4,
          m: chordTone(c, 2, 72),
          v: e.v ?? 1
        }); /* v1.413 octave line: shown on its chord's fifth */
    }
    if (e.lock) for (let k = L0; k < out.length; k++) out[k].lock = 1;
  }
  if (p === 'lead' && !out.length && typeof hookOf === 'function') {
    const H = hookOf(S.players.lead && S.players.lead.f);
    if (H && H.shadow) return rollNotes('bass').map(n => ({ ...n, m: n.m + 24 })); /* v1.632 shadow roll */
  }
  /* ROCKS OVER THE BASS (50o-keys-rock.js): a rocking bar shows the rock's own figure, as it plays */
  if (p === 'keys' && S.keysRock && !src)
    for (let b = 0; b < 4; b++)
      if (rockOn(b))
        rockFig().forEach(([st, sh, len]) =>
          rockShape(slotAt(b), st === 15 && !rockOn(b + 1) ? 'H' : sh).forEach(m => out.push({ s: b * 16 + st, len, m, v: 0.8 }))
        );
  return out;
}
let ROLL_MINE = null;
/* THE STRINGS AS THEY PLAY (Wim, 2026-12-22: "no midi notes"). rollNotes draws an event's written pitch, but some strings have
   none to draw: the counter melody chooses its notes against the hook while it plays, the gliding pad, the falls, the drips and
   the bass unison likewise, and with DOUBLES HOOK on the part plays the hook. Those were an empty picture. For them the roll
   shows a silent run of the band (rfitCapture, the judge's own), remembered until something they depend on changes. */
const ROLL_BLIND = new Set(['cm', 'gpad', 'fall', 'drip', 'uni']);
let ROLL_HEARD = null;
function strRollHeard() {
  const pat = patFor('hstr', 'A') || [],
    lead = patFor('lead', 'A');
  if (!(S.strDbl && hookCanDouble()) && !pat.some(e => e && ROLL_BLIND.has(e.t))) return null;
  const k = [S.key, S.scale, S.slots.join(), S.chordRate, S.strDbl, S.hookEvery, S.world, JSON.stringify((S.kn && S.kn.hstr) || 0), JSON.stringify((S.follow && [S.follow.hstr, S.follow.lead]) || 0), kn('lead', 'oct', 0)].join('|');
  if (ROLL_HEARD && ROLL_HEARD.k === k && ROLL_HEARD.pat === pat && ROLL_HEARD.lead === lead) return ROLL_HEARD.n;
  const ra = REACH_ALL;
  let rows = [];
  REACH_ALL = true; /* the strings count on their own step too */
  try {
    rows = rfitCapture(() => {
      S.players.hstr.mute = false;
      S.mode = 'walk';
    }, 77);
  } catch (e) {
    quiet(e);
  } finally {
    REACH_ALL = ra;
  }
  const n = rows
    .filter(r => r[0] === 'hstr' && r[1] >= -0.5 && r[1] < 63.5)
    .map(r => ({ s: Math.max(0, Math.round(r[1])), len: Math.max(0.6, Math.min(64 - Math.max(0, r[1]), r[2])), m: r[3], v: 0.9 }));
  /* the capture drops the players' caches, so the patterns are read again for the key */
  ROLL_HEARD = { k, pat: patFor('hstr', 'A') || [], lead: patFor('lead', 'A'), n };
  return n;
}
/* The drums roll also shows what the knobs add at play time (PLAY.drums, 50-sequencer.js), dimmed: the UI pass rule, written
   notes solid, knob-added notes faint (Wim 2026-12-20: ghosts, open hats and fills did not show). Same rules as the player:
   GHOSTS quiet snares around the backbeats, OPEN HATS on the offbeats (and between them when washy), FILLS the last three
   16ths of every 8th / 4th / 2nd bar. Only where the written beat has none. Returns { rowIndex: [[step, velocity]] }. */
function drumKnobHits(pat) {
  const out = { 1: [], 4: [] },
    gk = kn('drums', 'ghost', 0),
    ok = kn('drums', 'ohat', 0),
    fl = kn('drums', 'fills', 0),
    fN = fl < 0.35 ? 8 : fl < 0.7 ? 4 : 2,
    fR = fN === 2 ? 1 : 3;
  for (let s = 0; s < 64; s++) {
    const e = pat[s] || {},
      bs = s % 16,
      bar = s >> 4;
    if (fl >= 0.04 && bar % fN === fR && bs >= 13 && !e.sn) {
      out[1].push([s, 0.45 + 0.1 * (bs - 12)]);
      continue;
    }
    if (gk >= 0.04 && !e.sn && !e.cp && !e.gh) {
      const gs = bs === 3 || bs === 11 ? 1 : bs === 7 || bs === 15 ? 0.7 : bs === 14 || bs === 6 ? 0.5 : 0,
        need = gs === 1 ? 0.04 : gs === 0.7 ? 0.35 : 0.7;
      if (gs && gk >= need) out[1].push([s, (0.1 + 0.12 * gk) * gs]);
    }
  }
  if (ok >= 0.04)
    for (let s = 0; s < 64; s++) {
      const e = pat[s] || {},
        bs = s % 16;
      if (!e.oh && !e.ho && (bs % 4 === 2 || (ok >= 0.7 && bs % 4 === 3))) out[4].push([s, bs % 4 === 2 ? 0.3 + 0.55 * ok : 0.25]);
    }
  return out;
}
function drawRoll() {
  const cv = $('#roll');
  if (!cv || !cv.width) return;
  const p = WALK[S.walk.step];
  if (!S.players[p] && p !== 'feel' && p !== 'sample') return;
  cv._drawn = true;
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    d = W / cv.clientWidth,
    L = 30 * d,
    col = COL[p] || COL.vox;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#261a1f';
  g.fillRect(0, 0, W, H);
  const N64 = 64,
    sw = (W - L) / N64,
    X = s => L + s * sw;
  for (let s = 0; s < N64; s += 4) {
    g.fillStyle = s % 16 === 0 ? 'rgba(243,230,208,.16)' : 'rgba(243,230,208,.06)';
    g.fillRect(X(s), 0, Math.max(1, d), H);
  }
  g.font = `600 ${11 * d}px 'Barlow Condensed',sans-serif`;
  g.textBaseline = 'middle';
  if (p === 'feel') {
    drawPocket(g, W, H, L, d);
    return;
  }
  if (p === 'sample') {
    drawSample(g, W, H, L, d);
    return;
  }
  if (ROLL_ROWS[p]) {
    const R = ROLL_ROWS[p],
      rh = H / R.length,
      pat = patFor(p, 'A'),
      extra = p === 'drums' ? drumKnobHits(pat) : {};
    ROLLV = { p, rows: R.length };
    R.forEach(([l, f], i) => {
      g.fillStyle = typeof KP_LANE_COL !== 'undefined' ? KP_LANE_COL[i % KP_LANE_COL.length] : '#bfae9a';
      g.fillText(l === 'RIM' && pat.some(e => e && e.rd) ? (pat.some(e => e && e.rim) ? 'RIM/RD' : 'RIDE') : l, 3 * d, (i + 0.5) * rh);
      /* knob-added hits (drums): faint fill and a thin outline, under the written ones */
      const lc = typeof KP_LANE_COL !== 'undefined' ? KP_LANE_COL[i % KP_LANE_COL.length] : col; /* the editor's lane colour */
      for (const [s, v] of extra[i] || []) {
        g.globalAlpha = 0.18 + 0.3 * v;
        g.fillStyle = lc;
        g.fillRect(X(s) + d, i * rh + rh * 0.3, sw - 2 * d, rh * 0.4);
        g.globalAlpha = 0.55;
        g.strokeStyle = lc;
        g.lineWidth = d;
        g.strokeRect(X(s) + d, i * rh + rh * 0.3, sw - 2 * d, rh * 0.4);
      }
      g.globalAlpha = 1;
      for (let s = 0; s < N64; s++) {
        const e = pat[s],
          v = e ? f(e) || 0 : 0;
        if (!v) continue;
        g.globalAlpha = 0.35 + 0.65 * v;
        g.fillStyle = lc;
        g.fillRect(X(s) + d, i * rh + rh * 0.18, sw - 2 * d, rh * 0.64);
        if (e.lock) {
          g.globalAlpha = 1;
          g.strokeStyle = '#f3e6d0';
          g.lineWidth = 1.5 * d;
          g.strokeRect(X(s) + d, i * rh + rh * 0.18, sw - 2 * d, rh * 0.64);
        }
      }
      g.globalAlpha = 1;
    });
  } else {
    const N = (p === 'hstr' && strRollHeard()) || rollNotes(p);
    {
      const base =
        p === 'bass'
          ? bassBase() + 12 * kn('bass', 'oct', 0)
          : p === 'lead'
            ? leadBase() + 12 + 12 * kn('lead', 'oct', 0)
            : 60;
      let lo = N.length ? Math.min(...N.map(n => n.m)) - 2 : base - 4,
        hi = N.length ? Math.max(...N.map(n => n.m)) + 2 : base + 10;
      if (hi - lo < 14) {
        const c = (hi + lo) / 2;
        lo = Math.floor(c - 7);
        hi = lo + 14;
      }
      if (ROLLV.hold && ROLLV.p === p) {
        lo = ROLLV.lo;
        hi = ROLLV.hi;
      }
      ROLLV = { ...ROLLV, p, lo, hi, rows: 0 };
      const rh = H / (hi - lo + 1),
        Y = m => (hi - m) * rh;
      for (let m = lo; m <= hi; m++) {
        const pc = ((m % 12) + 12) % 12,
          blk = [1, 3, 6, 8, 10].includes(pc),
          inS = SCALE.includes((((m - S.key) % 12) + 12) % 12);
        g.fillStyle = blk ? '#1d1418' : '#e9dcc6';
        g.fillRect(0, Y(m), L * 0.6, rh - 0.5);
        if (inS) {
          g.fillStyle = 'rgba(243,230,208,.045)';
          g.fillRect(L, Y(m), W - L, rh);
        }
        if (pc === S.key % 12) {
          g.fillStyle = '#bfae9a';
          g.fillText(nn(pc), L * 0.64, Y(m) + rh / 2);
        }
      }
      /* v1.0: a line you wrote: your notes faint, the notes BUSY / WALK / PUSH add in bright gold */
      let mine = null;
      if (mineOwnSpecAny(p)) {
        try {
          const P = S.players[p],
            ck =
              p +
              '|' +
              bassFollows() +
              '|' +
              (P.spec.own || JSON.stringify(P.spec.ownEv || '')) +
              '|' +
              S.key +
              S.scale +
              S.slots.join() +
              kn(p, 'oct', 0);
          if (!ROLL_MINE || ROLL_MINE.k !== ck) {
            let R = GEN[p](S.seed, P.dens, rng(P.rs));
            if (R.length < 64) R = R.concat(R);
            ROLL_MINE = { k: ck, set: new Set(rollNotes(p, R).map(n => n.s + ':' + n.m)) };
          }
          mine = ROLL_MINE.set;
          if (N.every(n => mine.has(n.s + ':' + n.m))) mine = null;
          else {
            g.font = `700 ${11 * d}px 'Barlow Condensed',sans-serif`;
            g.textAlign = 'right';
            g.fillStyle = '#e9b949';
            g.fillText('+ ADDED', W - 4 * d, 9 * d);
            const aw = g.measureText('+ ADDED').width;
            g.fillStyle = 'rgba(243,230,208,.7)';
            g.fillText('YOURS ·', W - 10 * d - aw, 9 * d);
            g.textAlign = 'left';
          }
        } catch (x) {
          mine = null;
        }
      }
      if (p === 'lead' && followMode('lead')) {
        /* on a dark pill (the keys chord-name treatment) so high notes
           running under the legend stay readable */
        const lt = N.some(n => n.mv)
          ? '◆ CREAM NOTES RIDE THE CHORDS' /* the follow vocabulary (UI audit Phase 1): rides, as on the chips */
          : 'NO NOTE NEEDS TO MOVE OVER THESE CHORDS';
        g.font = `700 ${11 * d}px 'Barlow Condensed',sans-serif`;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        g.fillStyle = 'rgba(29,20,24,.75)';
        g.fillRect(L + 1 * d, 2 * d, g.measureText(lt).width + 6 * d, 13 * d);
        g.fillStyle = '#f3e6d0';
        g.fillText(lt, L + 4 * d, 3 * d);
        g.textBaseline = 'middle';
      }
      N.forEach(n => {
        const add = mine && !mine.has(n.s + ':' + n.m);
        g.globalAlpha = mine ? (add ? 1 : 0.6) : n.mv ? 1 : 0.4 + 0.6 * n.v;
        g.fillStyle = add ? '#e9b949' : n.mv ? '#f3e6d0' : col;
        g.fillRect(X(n.s) + d, Y(n.m) + 0.5, Math.max(sw * n.len - 2 * d, 2 * d), Math.max(rh - 1, 2 * d));
        if (n.lock) {
          g.globalAlpha = 1;
          g.strokeStyle = '#f3e6d0';
          g.lineWidth = 1.5 * d;
          g.strokeRect(X(n.s) + d, Y(n.m) + 0.5, Math.max(sw * n.len - 2 * d, 2 * d), Math.max(rh - 1, 2 * d));
        }
      });
      g.globalAlpha = 1;
    }
  }
  /* v1.0: the chords' roll names each bar's chord */
  if (p === 'keys') {
    /* v1.974 with the CHORDS row gone these names are the chord buttons: bigger pills with a ▾ */
    const tap = typeof CHORD_ROW !== 'undefined' && !CHORD_ROW;
    g.font = `700 ${(tap ? 13 : 11) * d}px 'Barlow Condensed',sans-serif`;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    const two = k => S.chordRate !== 2 && !VB && slotAtS(k, 8) !== slotAt(k);
    for (let q = 0; q < 8; q++) {
      const k = q >> 1,
        h2 = q & 1;
      if (h2 && !two(k)) continue;
      const n = two(k) ? chShort(slotAtS(k, h2 ? 8 : 0)) : chordName(slotAt(k)) + (S.chordRate === 2 ? ' / ' + chShort(slotAt(k + 4)) : '') + (tap ? ' ▾' : '');
      g.fillStyle = tap ? 'rgba(29,20,24,.88)' : 'rgba(29,20,24,.75)';
      const pw = Math.min(g.measureText(n).width + (tap ? 10 : 6) * d, (two(k) ? 8 : 16) * sw - (two(k) ? 3 : 4) * d),
        x0 = X(k * 16 + 8 * h2),
        ph = (tap ? 18 : 13) * d;
      g.fillRect(x0 + 2 * d, 2 * d, pw, ph);
      if (tap) {
        g.strokeStyle = 'rgba(243,230,208,.35)';
        g.lineWidth = 1 * d;
        g.strokeRect(x0 + 2.5 * d, 2.5 * d, pw - 1 * d, ph - 1 * d);
      }
      g.fillStyle = '#f3e6d0';
      g.fillText(two(k) ? n.replace(' ▾', '') : n, x0 + (two(k) ? 5 : tap ? 7 : 5) * d, (tap ? 4 : 3) * d);
    }
    g.textBaseline = 'middle';
  }
  /* v1.972 FILTER LFO: its curve over the notes, the filter you hear */
  lfoDrawOver(g, W, H, L, X, d, p);
  if (S.playing && S.ui.s >= 0) {
    g.fillStyle = '#f3e6d0';
    g.fillRect(X(S.ui.s % 64), 0, Math.max(2, 1.5 * d), H);
  }
  /* the v1.303 'TAP A NOTE TO EDIT' label is gone (Wim, 2026-12-14: the
     text did not fit the roll, and it promised piano-roll editing the app
     does not do — tapping a note still jumps to that step in the writer) */
}

/* the pocket: one beat, zoomed in. Each part sits early or late by its FEEL offset; the haze shows the HUMAN looseness */
const FEEL_ROWS = [
  ['HATS', 'hat', 'drums'],
  ['SNARE', 'sn', 'drums'],
  ['BASS', 'bass', 'bass'],
  ['GUITAR', 'chank', 'chank'],
  ['CHORDS', 'keys', 'keys'],
  ['PERC', 'perc', 'perc'],
  ['HOOK', 'lead', 'lead']
];
/* v1.001 the FEEL picture is the control: drag a part's marker left (ahead of the beat) or right (laid back). Near the middle it snaps to on time */
function drawPocket(g, W, H, L, d) {
  const rows = FEEL_ROWS,
    rh = H / rows.length,
    LL = 58 * d,
    RR = W - 64 * d,
    cx = (LL + RR) / 2,
    scale = (RR - LL) / 2 / 25;
  for (let i = 0; i < rows.length; i++) {
    if (i % 2) {
      g.fillStyle = 'rgba(243,230,208,.035)';
      g.fillRect(0, i * rh, W, rh);
    }
  }
  g.fillStyle = 'rgba(243,230,208,.3)';
  g.fillRect(cx - d, 0, 2 * d, H);
  [-20, -10, 10, 20].forEach(m => {
    g.fillStyle = 'rgba(243,230,208,.08)';
    g.fillRect(cx + m * scale, 0, d, H);
  });
  const hu = human();
  rows.forEach(([l, k, col], i) => {
    const y = i * rh,
      ms = feelMs(k),
      x = cx + ms * scale;
    g.fillStyle = '#bfae9a';
    g.textAlign = 'left';
    g.fillText(l, 6 * d, y + rh / 2);
    if (hu > 0.02) {
      g.fillStyle = COL[col];
      g.globalAlpha = 0.25;
      g.fillRect(x - hu * 9 * scale, y + rh * 0.3, hu * 18 * scale, rh * 0.4);
      g.globalAlpha = 1;
    }
    g.fillStyle = COL[col];
    g.beginPath();
    if (g.roundRect) g.roundRect(x - 7 * d, y + rh * 0.14, 14 * d, rh * 0.72, 5 * d);
    else g.rect(x - 7 * d, y + rh * 0.14, 14 * d, rh * 0.72);
    g.fill();
    g.fillStyle = ms ? '#f3e6d0' : '#8d7f70';
    g.textAlign = 'right';
    g.fillText(ms === 0 ? 'on time' : ms < 0 ? -ms + ' ahead' : ms + ' back', W - 5 * d, y + rh / 2);
  });
  g.textAlign = 'left';
}
function feelDrag(cv) {
  let on = false;
  const set = ev => {
    const r = cv.getBoundingClientRect(),
      i = clamp(Math.floor((ev.clientY - r.top) / (r.height / FEEL_ROWS.length)), 0, FEEL_ROWS.length - 1),
      LL = 58,
      RR = r.width - 64,
      cx = (LL + RR) / 2,
      sc = (RR - LL) / 2 / 25;
    let ms = clamp(Math.round((ev.clientX - r.left - cx) / sc), -25, 25);
    if (Math.abs(ms) <= 1) ms = 0;
    const k = FEEL_ROWS[feelDrag.row != null ? feelDrag.row : i][1];
    S.feel = S.feel || {};
    if (S.feel[k] !== ms) {
      S.feel[k] = ms;
      S.feelOff = false;
      drawRoll();
    }
  };
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', ev => {
    ensureAudio();
    on = true;
    try {
      cv.setPointerCapture(ev.pointerId);
    } catch (e) {
      quiet(e);
    }
    const r = cv.getBoundingClientRect();
    feelDrag.row = clamp(Math.floor((ev.clientY - r.top) / (r.height / FEEL_ROWS.length)), 0, FEEL_ROWS.length - 1);
    set(ev);
    if (!S.playing) start();
  });
  cv.addEventListener('pointermove', ev => {
    if (on) set(ev);
  });
  const end = () => {
    if (!on) return;
    on = false;
    feelDrag.row = null;
    saveSoon();
    drawKnobs('feel');
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
}
