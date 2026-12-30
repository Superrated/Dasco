/* ---------- v1.490 PHASE 5: ONE MIXER (Wim: the mixer as the last BUILD step in FULL) ----------
   The same board on the MIX step (FULL only, after SAMPLE IT), in the MIXER sheet and in SONG › MIX: one row per part with its name,
   the LEVEL slider and its value in dB, S (solo) and M (mute). Tap a part's name for its FILTER, GRIT and SPACE (or ECHO), each with its
   value, under that row. Under the parts: RESET (every level back to 0 dB and every filter, grit and space back to how the sounds
   came). No whole-track presets (dropped v1.703): the master sliders live in SONG › MIX (60-ui.js mixView). The band keeps playing.
   In SONG the M is the IN/OUT of one tile (the line under the board says which; the next block keeps its own). Samples and vocals get a row once there
   is one. Never scrolls: one line per part, the knobs open for one part at a time. */
const MXB = { open: null };
/* UI audit Phase 2 (2026-12-21): VOCALS and SAMPLE rows are always on the board — both are walk
   steps with their own sound, so the row exists even before a take or a dig (the level/mute still
   read the layer's own stores; with nothing recorded the row is simply quiet) */
const mxParts = () => MIXP.slice();
const mxDbTxt = v => (v <= -24 ? 'OFF' : (v > 0 ? '+' : '') + (Math.round(v * 2) / 2).toFixed(v % 1 ? 1 : 0) + ' dB');
function mxKnobs(p) {
  const was = (S.kPg || {})[p];
  S.kPg = { ...(S.kPg || {}), [p]: 'mix' };
  let K = [];
  KN_MIXER = true;
  try {
    K = knobsFor(p);
  } catch (e) {
    quiet(e);
  }
  KN_MIXER = false;
  S.kPg[p] = was;
  if (was == null) delete S.kPg[p];
  return ['FILTER', 'GRIT', ['SPACE', 'ECHO']]
    .map(l => K.find(x => (Array.isArray(l) ? l.includes(x.l) : x.l === l)))
    .filter(Boolean);
}
/* the M of a part: in BUILD the part's own mute; in SONG the block that plays now */
function mxMuted(p, song) {
  const isP = PL.includes(p),
    P = isP ? S.players[p] : null;
  const own = isP ? P.mute && S.walkSolo !== p && !S.walkSolo : p === 'smp' ? !S.smp.on : !!S.voxMute;
  if (!song) return isP ? P.mute && !S.walkSolo : own;
  const k = S.blk,
    B = BLOCKS[k],
    X = B ? blkSet(B.id) : {},
    def = B && blkDefOn(k, p) ? 'on' : 'off';
  return own || ((X.mute || {})[p] || def) !== 'on';
}
function mxMute(p, song, redraw) {
  ensureAudio();
  const isP = PL.includes(p),
    P = isP ? S.players[p] : null;
  if (S.walkSolo) walkSolo(null);
  if (song) songPushHist(); /* UI audit Phase 5: a tile mute on a SONG screen is a song edit */
  if (!song) {
    if (isP) P.mute = !P.mute;
    else if (p === 'smp') S.smp.on = !S.smp.on;
    else {
      S.voxMute = !S.voxMute;
      voxGainNow();
    }
    dirty();
  } else if (isP && P.mute) {
    P.mute = false;
    dirty();
  } else if (p === 'smp' && !S.smp.on) S.smp.on = true;
  else if (p === 'vox' && S.voxMute) {
    S.voxMute = false;
    voxGainNow();
  } else {
    const k = S.blk,
      B = BLOCKS[k];
    if (B) {
      const X = blkSet(B.id),
        def = blkDefOn(k, p) ? 'on' : 'off',
        st = (X.mute || {})[p] || def,
        Y = tileEdit(tileNow(k) ?? S.songPos ?? 0);
      Y.mute = Y.mute || {};
      const nx = st === 'on' ? 'off' : 'on';
      if (nx === def) delete Y.mute[p];
      else Y.mute[p] = nx;
      blkRedo();
    }
  }
  saveSoon();
  redraw();
}
function mxReset() {
  MIXP.forEach(p => {
    try {
      mixSet(p, 0);
    } catch (e) {
      quiet(e);
    }
  });
  if (S.lpf) PL.forEach(p => delete S.lpf[p]);
  if (S.pgrit) PL.forEach(p => delete S.pgrit[p]);
  if (S.pspace) PL.forEach(p => delete S.pspace[p]);
  PL.forEach(p => {
    if (S.kn && S.kn[p]) delete S.kn[p].echo;
  });
  if (ctx) {
    PL.forEach(p => {
      try {
        setLPF(p);
        setDrive(p);
      } catch (e) {
        quiet(e);
      }
    });
    try {
      setSpace();
      applySounds();
    } catch (e) {
      quiet(e);
    }
  }
  saveSoon();
}
/* box: where it goes; o.song: SONG › MIX (M = this block); o.redraw: how to draw it again */
function mixBoard(box, o) {
  o = o || {};
  const song = !!o.song,
    redraw = o.redraw || (() => mixBoard(box, o));
  box.textContent = '';
  box.classList.add('mxboard');
  const rows = el('div', 'mxrows' + (song ? ' mxsong' : ''));
  mxParts().forEach(p => {
    /* A/B PATTERNS: in SONG, a part's row binds to the pattern the context is in while
       stopped, and to the pattern actually sounding while the song plays (vlMixTarget).
       When that is not the live pattern, the row is built and its value edits run inside
       the exchange, so each pattern keeps its own values on the one seat (50p-vlayer.js). */
    const vlTgt =
        song && typeof vlMixTarget === 'function' && typeof pbOn === 'function' && pbOn()
          ? vlMixTarget(p)
          : null,
      vlSw = !!(vlTgt && vlTgt !== (PB_LIVE[p] || 'A') && vlSwap(p)),
      vlDo = fn => {
        if (vlTgt && vlTgt !== (PB_LIVE[p] || 'A')) vlWithFocus(p, vlTgt, fn);
        else fn();
      };
    const mu0 = mxMuted(p, song),
      r = el('div', 'mxrow' + (MXB.open === p ? ' open' : '') + (mu0 ? ' muted' : ''));
    r.style.setProperty('--c', COL[p] || COL.vox);
    const name = MIXL[p] || LABEL[p],
      nm = btn(name, () => {
        MXB.open = MXB.open === p ? null : p;
        redraw();
      }),
      lv = el('input'),
      /* UI audit Phase 4: a muted row's value reads OFF, not a number under a dimmed slider */
      val = el('span', 'mxval', mu0 ? 'OFF' : mxDbTxt(mixDb(p)));
    nm.className = 'mxname';
    lv.type = 'range';
    lv.min = -24;
    lv.max = 6;
    lv.step = 0.5;
    lv.value = mixDb(p);
    lv.setAttribute('aria-label', name + ' level');
    lv.addEventListener('input', () => {
      ensureAudio();
      vlDo(() => mixSet(p, +lv.value));
      /* UI audit Phase 4: while the row is muted the value stays OFF (the level still moves) */
      val.textContent = r.classList.contains('muted') ? 'OFF' : mxDbTxt(+lv.value);
    });
    lv.addEventListener('dblclick', () => {
      lv.value = 0;
      vlDo(() => mixSet(p, 0));
      val.textContent = r.classList.contains('muted') ? 'OFF' : mxDbTxt(0);
    });
    const solo = PL.includes(p)
        ? btn('SOLO', () => {
            ensureAudio();
            walkSolo(S.walkSolo === p ? null : p);
            if (!S.playing) start();
            redraw();
          })
        : el('span'),
      mu = mu0,
      /* the buttons say what they do (UI audit Phase 1, 2026-12-21): SOLO and MUTE in full, the
         same words as the walk screen's SOLO. The state rides on the classes (mxon / mxm and the
         row's muted), as it did when the word was ON/OFF (v1.815). In SONG it reads IN / OUT: in or
         out of the one tile the line under the board names (audit §23.1). */
      /* 2026-12-23: the tile's name once, in the line under the board, not nine times: the slider gets that room */
      m = btn(song ? (mu ? 'OUT' : 'IN') : 'MUTE', () => mxMute(p, song, redraw));
    if (song) m.setAttribute('aria-label', name + (mu ? ' out of ' : ' in ') + tileNameOf(S.blk));
    if (S.walkSolo === p) solo.classList.add('on', 'mxs');
    if (!mu) m.classList.add('mxon');
    else m.classList.add('mxm');
    m.classList.add('mxmute');
    /* v1.751 BAND A: the player's face leads the row, so a part is found by face, not by name alone */
    r.append(bandFaceEl(p, 'mxface'), nm, lv, val, solo, m);
    rows.append(r);
    if (MXB.open === p && PL.includes(p)) {
      const d = el('div', 'mxdetail');
      d.style.setProperty('--c', COL[p]);
      mxKnobs(p).forEach(k => {
        const w = el('label', 'mxk'),
          i = el('input'),
          t = el('small', '', k.l + ' ' + Math.round(clamp(k.get(), 0, 1) * 100) + '%');
        i.type = 'range';
        i.min = 0;
        i.max = 1;
        i.step = 0.01;
        i.value = clamp(k.get(), 0, 1);
        i.setAttribute('aria-label', name + ' ' + k.l);
        i.addEventListener('input', () => {
          ensureAudio();
          vlDo(() => k.set(+i.value));
          t.textContent = k.l + ' ' + Math.round(+i.value * 100) + '%';
          saveSoon();
        });
        w.append(t, i);
        d.append(w);
      });
      rows.append(d);
    }
    if (vlSw) vlSwap(p); /* STAGE 1: the row is built — the live layer is the focus again */
  });
  box.append(rows);
  /* the groove's mixer says it in the bubble (the line lay over the VOCALS row on a 702px phone, 2026-12-23) */
  if (song) box.append(el('p', 'mxhint', 'The levels are your groove’s own, for the whole song. IN / OUT: only this tile, ' + tileNameOf(S.blk) + '.'));
  if (!o.noReset) {
    const rr = el('div', 'mxresetrow');
    rr.append(mxResetBtn(redraw));
    box.append(rr);
  }
  return box;
}
/* small, asks twice: levels and part knobs back to how the sounds came (master sliders keep theirs) */
function mxResetBtn(redraw) {
  let sure = false;
  const rs = btn('↺ RESET LEVELS', () => {
    if (!sure) {
      sure = true;
      rs.textContent = 'RESET ALL? TAP AGAIN';
      rs.classList.add('libsure');
      return;
    }
    mxReset();
    MXB.open = null;
    toast('Every level at 0 dB, every sound as it came');
    redraw();
  });
  rs.classList.add('mxreset');
  return rs;
}
