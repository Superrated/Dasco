/* ---------- v1.490 PHASE 5: ONE MIXER (Wim: the mixer as the last BUILD step in FULL) ----------
   The same board on the MIX step (FULL only, after SAMPLE IT), in the MIXER sheet and in SONG › MIX: one row per part with its name,
   the LEVEL slider and its value in dB, S (solo) and M (mute). Tap a part's name for its FILTER, GRIT and SPACE (or ECHO), each with its
   value, under that row. Under the parts: the sound of the whole track (PUNCHY, WARM ...; the one in use is lit) and RESET (every level
   back to 0 dB and every filter, grit and space back to how the sounds came). The band keeps playing while you mix.
   In SONG the M is the ON/OFF of the block playing now (as before: the next block keeps its own). Samples and vocals get a row once there
   is one. Never scrolls: one line per part, the knobs open for one part at a time. */
const MXB = { open: null };
const mxParts = () => MIXP.filter(p => (p === 'smp' ? !!SMP : p === 'vox' ? S.vox.some(v => v.buf) : true));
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
    .filter(Boolean)
    .filter(k => !simpleView() || k.l === 'FILTER');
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
  const rows = el('div', 'mxrows');
  mxParts().forEach(p => {
    const r = el('div', 'mxrow' + (MXB.open === p ? ' open' : ''));
    r.style.setProperty('--c', COL[p] || COL.vox);
    const name = MIXL[p] || LABEL[p],
      nm = btn(name, () => {
        MXB.open = MXB.open === p ? null : p;
        redraw();
      }),
      lv = el('input'),
      val = el('span', 'mxval', mxDbTxt(mixDb(p)));
    nm.className = 'mxname';
    lv.type = 'range';
    lv.min = -24;
    lv.max = 6;
    lv.step = 0.5;
    lv.value = mixDb(p);
    lv.setAttribute('aria-label', name + ' level');
    lv.addEventListener('input', () => {
      ensureAudio();
      mixSet(p, +lv.value);
      val.textContent = mxDbTxt(+lv.value);
    });
    lv.addEventListener('dblclick', () => {
      lv.value = 0;
      mixSet(p, 0);
      val.textContent = mxDbTxt(0);
    });
    const solo = PL.includes(p)
        ? btn('S', () => {
            ensureAudio();
            walkSolo(S.walkSolo === p ? null : p);
            if (!S.playing) start();
            redraw();
          })
        : el('span'),
      mu = mxMuted(p, song),
      m = btn(song ? (mu ? 'OFF' : 'ON') : 'M', () => mxMute(p, song, redraw));
    if (S.walkSolo === p) solo.classList.add('on', 'mxs');
    if (mu) m.classList.add('mxm');
    m.classList.add('mxmute');
    r.append(nm, lv, val, solo, m);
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
          k.set(+i.value);
          t.textContent = k.l + ' ' + Math.round(+i.value * 100) + '%';
          saveSoon();
        });
        w.append(t, i);
        d.append(w);
      });
      rows.append(d);
    }
  });
  const pr = el('div', 'mxpre');
  MST_PRE.forEach(([n, V]) => {
    const on = Object.entries(V).every(([k, x]) => Math.abs(mst(k) - x) < 0.02),
      b = btn(n, () => {
        ensureAudio();
        Object.entries(V).forEach(([k, x]) => mstSet(k, x));
        saveSoon();
        redraw();
      });
    if (on) b.classList.add('on');
    pr.append(b);
  });
  let sure = false;
  const rs = btn('↺ RESET', () => {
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
  box.append(
    rows,
    el('p', 'mxhint', song ? 'ON / OFF: only in ' + tileNameOf(S.blk) + ', the block playing now. Tap a name for its knobs.' : 'Tap a name for its filter, grit and space.'),
    el('p', 'mxlab', 'THE WHOLE TRACK'),
    pr
  );
  if (!o.noReset) box.append(row(rs));
  return box;
}
