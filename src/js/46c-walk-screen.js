/* ---------- the screen ---------- */
/* v1.1: the strip fades out at an edge only where there are more steps to scroll to */
function stepFade() {
  const st = $('#wsteps');
  if (!st) return;
  st.classList.toggle('fl', st.scrollLeft > 4);
  st.classList.toggle('fr', st.scrollLeft + st.clientWidth < st.scrollWidth - 4);
  /* v1.490 (handoff: steps were cut off with no hint) an arrow on the side where more steps hide; it scrolls the row */
  const L = $('#wsl'),
    R = $('#wsr');
  if (L) L.hidden = !st.classList.contains('fl');
  if (R) R.hidden = !st.classList.contains('fr');
}
/* v0.202: the part a loop replaces is crossed out in the step tabs, with a LOOP badge */
function markSwap() {
  const on0 = typeof smpOn === 'function' && smpOn();
  [...$('#wsteps').children].forEach((b, k) => {
    const on = on0 && PL.includes(WALK[k]) && !smpPartOn(WALK[k]);
    b.classList.toggle('swapped', on);
    b.title = on ? 'Replaced by the sample loop' : '';
  });
  /* v1.212 a small link on BASS and GUITAR when they follow the chords, and on CHORDS when anything follows it,
     so you see before you edit the chords that the change carries over */
  try {
    const ch = chordsPicked(),
      bf = ch && !!S.walk.cur.bass && bassFollows(),
      gf = ch && !!S.walk.cur.chank && gtrFollows();
    [...$('#wsteps').children].forEach((b, k) => {
      const p = WALK[k],
        on = (p === 'bass' && bf) || (p === 'chank' && gf) || (p === 'keys' && (bf || gf));
      b.classList.toggle('linked', !!on);
      if (on && !b.title) b.title = p === 'keys' ? 'Bass or guitar follow these chords' : 'Follows the chords';
    });
  } catch (e) {
    quiet(e);
  }
}
/* v1.424 the bass clef badge (drawn, so every phone shows the same one) */
function bassBadge() {
  const s = el('span', 'bbadge');
  s.style.setProperty('--c', COL.bass);
  s.innerHTML =
    '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="5" cy="7" r="2.2"/><path d="M4 6.5C4 3 12 2.5 12 7.5C12 12.5 8 15 3 17" fill="none" stroke-width="2" stroke-linecap="round"/><circle cx="15.5" cy="5.5" r="1.4"/><circle cx="15.5" cy="10" r="1.4"/></svg>';
  return s;
}
/* v1.490 the step row on its own */
function stepsBuild() {
  const st = $('#wsteps');
  st.textContent = '';
  WALK.forEach((p, i) => {
    const b = el('button', '', WLABEL[p]);
    b.style.setProperty('--c', COL[p] || COL.vox);
    b.addEventListener('click', () => goStep(i));
    st.append(b);
  });
}
/* ---------- THE BAND SHEET (Phase 3 layer selection, research Option A in ~/workspace/dasco-layer-selection):
   every layer on one sheet, as the band member who owns it — any layer in two taps (BAND button or the header
   face, then the tile), from the cards and from the tweak view. The strip and NEXT/BACK stay untouched underneath:
   the sheet is a shortcut on top of the walk, never a replacement, and its numbered grid teaches the walk order.
   Faces are never alone (Sergeant owns STYLE/BASS/MIX, Lola HOOK/VOCALS, Mambo PERC/SAMPLE IT) — the word under
   the face is what names the layer. Tile state: the picked card's title, or what is true instead. ---------- */
function layerPicked(p) {
  if (p === 'style') return !!S.world;
  if (p === 'mix') return false;
  if (p === 'vox') return !!(S.vox && S.vox.some(v => v.buf));
  if (p === 'sample') return !!((S.walk.cur.sample && S.walk.cur.sample.title) || (typeof smpOn === 'function' && smpOn()));
  return !!(S.walk.cur[p] && S.walk.cur[p].title);
}
function layerState(p) {
  if (p === 'style') {
    const st = typeof STYLES !== 'undefined' && STYLES.find(s => s.w === S.world);
    return st ? st.n : 'not picked yet';
  }
  if (p === 'mix') return 'the whole band';
  if (p === 'vox') return layerPicked('vox') ? 'your voice is in' : 'optional';
  if (p === 'sample') return layerPicked('sample') ? S.walk.cur.sample && S.walk.cur.sample.title ? S.walk.cur.sample.title : 'loop is in' : 'optional';
  const c = S.walk.cur[p];
  return c && c.title ? c.title : 'not picked yet';
}
/* a tile's picture: the owner's face for the played layers; STYLE, MIX and VOCALS get their own icons (disco ball,
   mixer, microphone, vinyl) — Wim, 2026-12-13: no tile may wear another layer's face (Sergeant is BASS, Lola is
   HOOK, Mambo is PERC) */
function tileFace(p) {
  if (p === 'style' || p === 'mix' || p === 'vox' || p === 'sample') {
    const w = el('span', 'bandface ltface');
    w.dataset.bp = p;
    const im = el('img');
    im.src = document.getElementById('tilesrc-' + p).src;
    im.alt = '';
    w.append(im);
    return w;
  }
  const fe = bandFaceEl(BAND_FACE[p] || 'bass', 'ltface');
  fe.dataset.bp = p;
  return fe;
}
function layerSheet() {
  if (S.mode !== 'walk') return;
  sheet(b => {
    b.append(el('h2', '', 'LAYERS'), el('p', 'sssay', 'Tap a player to jump to their layer. The walk stays in this order.'));
    const g = el('div', 'lgrid');
    WALK.forEach((p, i) => {
      const swapped = typeof smpOn === 'function' && smpOn() && PL.includes(p) && !smpPartOn(p),
        t = el('button', 'ltile' + (i === S.walk.step ? ' on' : '') + (swapped ? ' swapped' : ''));
      t.style.setProperty('--c', COL[p] || COL.vox);
      t.append(el('span', 'lnum', String(i + 1)), tileFace(p), el('b', 'lword', WLABEL[p]), el('small', 'lstate', swapped ? 'replaced by the loop' : layerState(p)));
      if (!swapped && layerPicked(p)) t.append(el('span', 'lok', '✓'));
      t.addEventListener('click', () => {
        closeSheet();
        goStep(i);
      });
      g.append(t);
    });
    b.append(g, row(btn('DONE', closeSheet, 'gold')));
  });
}
function buildWalk() {
  const st = $('#wsteps');
  stepsBuild();
  $('#wband').addEventListener('click', layerSheet);
  $('#wface').addEventListener('click', layerSheet);
  st.addEventListener('scroll', stepFade, { passive: true });
  $('#wsl').addEventListener('click', () => st.scrollBy({ left: -st.clientWidth * 0.7, behavior: 'smooth' }));
  $('#wsr').addEventListener('click', () => st.scrollBy({ left: st.clientWidth * 0.7, behavior: 'smooth' }));

  $('#wfollow').addEventListener('click', () => {
    S.bassFollow = S.bassFollow === false;
    S.askedFollow = true;
    dropCache('bass');
    sgtSay(
      S.bassFollow !== false
        ? chordsPicked()
          ? 'The bass follows the chords.'
          : 'The bass will follow the chords as soon as you pick some.'
        : 'The bass holds the root. Hypnotic.'
    );
    saveSoon();
    refreshWalk();
  });
  $('#wgfollow').addEventListener('click', () => {
    const gm = S.gtrDbl ? 'dbl' : gtrFollows() ? 'fol' : 'hold';
    if (gm === 'fol') {
      S.gtrFollow = false;
      S.gtrDbl = false;
    } else if (gm === 'hold') S.gtrDbl = true;
    else {
      S.gtrDbl = false;
      S.gtrFollow = true;
    }
    sgtSay(
      S.gtrDbl
        ? 'The guitar plays the bass riff, up high.'
        : S.gtrFollow
          ? 'The guitar moves with the chords.'
          : 'The guitar sits on one chord while the others move. Hypnotic.'
    );
    saveSoon();
    refreshWalk();
  });
  $('#wfit').addEventListener('click', () => fitCycle());
  $('#wloop').addEventListener('click', () => {
    S.loop8 = !S.loop8;
    sgtSay(
      S.loop8
        ? 'LOOP 8 BARS: same patterns, second half breathes — hook rests or answers, strings move, bass turns around.'
        : 'LOOP 4 BARS: fast building, the loop as written.'
    );
    saveSoon();
    refreshWalk();
  });
  $('#wdeal').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    S.walk.cards[p] = dealFor(p);
    refreshWalk();
  });
  /* v0.235: SOLO instead of SURPRISE ME: hear only this layer while you pick its card (tap again, or leave the step, to bring the band back) */
  $('#wdice').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    if (!PL.includes(p)) return;
    ensureAudio();
    walkSolo(S.walkSolo === p ? null : p);
    if (S.walkSolo && !S.playing) start();
    refreshWalk();
  });
  /* v1.0: one place to write notes: MINE → WRITE (grid + LIVE pads). Parts without a writer keep the old EDIT grid */
  $('#wedit').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    ensureAudio();
    if (MINE_W[p]) {
      S.mineLive = false;
      mineSheet(p, 'write');
    } else editSheet(p);
  });
  $('#wplayb').addEventListener('click', () => {
    ensureAudio();
    if (!S.playing) start();
    S.wPlay = !S.wPlay;
    refreshWalk();
  });
  $('#wtap').addEventListener('click', tapSheet);
  $('#wrate').addEventListener('click', () => reviewSheet(WALK[S.walk.step])) /* v1.480 REVIEW on this step's part */;
  /* v1.438 DRUMMER: the next drummer, the whole band follows */
  $('#wdrummer').addEventListener('click', () => {
    const i = DRUMMER_IDS.indexOf(drummerOf() || '');
    S.drummer = DRUMMER_IDS[(i + 1) % DRUMMER_IDS.length];
    feelHandBack(); /* v1.751 picking a drummer hands the pocket back (FEEL values cleared) */
    const D = drummer();
    sgtSay(
      {
        disco: 'DISCO: hats a hair behind the kick, snare right with it, ghost notes. Philly and New York.',
        boogie: 'BOOGIE: a heavy late backbeat and a lazy swing. Funk.',
        italo: 'ITALO: dead on the grid, machine-tight. Hi-NRG.',
        house: 'HOUSE: the swung pocket of a sampler. Shuffle.'
      }[drummerOf()] || D.n
    );
    saveSoon();
    refreshWalk();
  });
  $('#wcardsb').addEventListener('click', () => {
    S.wTweak = false;
    refreshWalk();
  });
  $('#wback').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    if (S.wTweak && p !== 'vox' && p !== 'feel' && p !== 'sample') {
      S.wTweak = false;
      refreshWalk();
    } else goStep(Math.max(0, S.walk.step - 1));
  });
  $('#wimp').addEventListener('click', () => {
    ensureAudio();
    if (!S.playing) start();
    improvise(WALK[S.walk.step]);
    drawKnobs(WALK[S.walk.step]);
  });
  $('#wundo').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    undoPart(p);
    drawKnobs(p);
  });
  $('#wab').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    abPart(p);
    drawKnobs(p);
  });
  $('#wnext').addEventListener('click', () => {
    if (S.walk.step < WALK.length - 1) goStep(S.walk.step + 1);
    else finish();
  });
}
const dealFor0 = p =>
  p === 'style'
    ? dealStyles()
    : p === 'bpm'
      ? dealBpm()
      : p === 'key'
        ? dealKeys()
        : p === 'pack'
          ? dealPacks()
          : SOUNDS[p]
            ? dealFit(p)
            : [];
/* v0.212: your saved loops are hook cards too. Sometimes one is dealt among the hooks; picking it loads the loop in place of the hook */
let LOOP_LIST = [];
async function refreshLoops() {
  try {
    LOOP_LIST = (await loopAll()).filter(v => v.kind !== 'vox');
  } catch (e) {
    LOOP_LIST = [];
  }
}
setTimeout(refreshLoops, 1500);
function dealFor(p) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const c =
    dealFor0(
      p
    ); /* v0.237: one loop per groove, chosen on SAMPLE IT, so saved loops are no longer dealt among the hooks */
  /* v0.216: your own bass lines and chord rhythms are dealt now and then too */ if (
    p !== 'lead' &&
    typeof MINE_W !== 'undefined' &&
    MINE_W[p]
  ) {
    const L = mineOwn(p).filter(O => O.ev.length > 2);
    if (L.length && c.length && Math.random() < 0.3) {
      const O = rnd(L);
      c[c.length - 1] = {
        p,
        mine: 1,
        mn: O.n,
        title: O.n,
        sub: '★ written by you',
        f: mineSpec(p, O),
        dens: MINE_W[p].tpl ? 0.95 : S.players[p].dens || 0.6,
        rs: 1
      };
    }
  }
  return c;
}
/* v1.0: in BUILD the sample loop joins like any layer: only once you have reached SAMPLE IT */
function goStep(i) {
  nextGlow(false);
  try {
    pickCommit(); /* v1.719 the card you leave a layer with is the one you kept */
  } catch (e) {
    quiet(e);
  }
  if (S.walkSolo) walkSolo(null);
  S.walk.step = i;
  /* v1.0 faster digs: opening SAMPLE IT with no loop yet already fetches a record, so the first DIG is (nearly) instant */ if (
    WALK[i] === 'sample' &&
    typeof ctx !== 'undefined' &&
    ctx &&
    !SMP &&
    smpPick() === 'rec'
  ) {
    try {
      digAhead();
    } catch (e) {
      quiet(e);
    }
  }
  if (WALK[i] === 'sample') S.walk.smpOk = true;
  if (WALK[i] !== 'sample') S.smpSolo = false;
  S.wPlay = false;
  S.wTweak = false;
  const p = WALK[i];
  if (p !== 'vox' && p !== 'feel' && p !== 'sample' && !S.walk.cards[p]) S.walk.cards[p] = dealFor(p);
  /* while a ★ celebration holds the header, the celebrating member keeps the bubble too — the greeting waits */
  const yayLive = S._yay && Date.now() < S._yay.until;
  if (!yayLive) sgtSay(bandHi(p));
  S.hintVisit = null;
  refreshWalk();
  /* back on a layer you already picked: now and then a hint about a button you have not tried */
  if (S.walk.cur[p] || p === 'vox' || p === 'sample' || p === 'feel') {
    const h = sgtHint(p);
    if (h && !yayLive) sgtSay(h);
  }
  saveSoon();
}
/* v1.193 one tap used to rebuild the card screen 4 times: the first call draws right away, any further calls in the same moment become one redraw at the end */
let rwBusy = false,
  rwAgain = false;
function refreshWalk() {
  if (rwBusy) {
    rwAgain = true;
    return;
  }
  rwBusy = true;
  try {
    refreshWalkNow();
  } finally {
    queueMicrotask(() => {
      rwBusy = false;
      if (rwAgain) {
        rwAgain = false;
        refreshWalkNow();
      }
    });
  }
}
/* v1.724 a style card shows its world instead of an empty card under the title */
/* v1.779 the card IS the world: its tempo as one big number in the world's own colour. Under
   it there was a signature progression route line; Wim killed the numerals ("something a
   noob doesn't get"), rejected an EQ-bar animation and an emblem pass, and landed on his
   own idea: a heart-pulse kick waveform swept like an oscilloscope at the world's
   own BPM (pulseLine,
   below) — tempo made visible. On the first render he also removed the pack-name chips
   inside the card — display-only labels; the packs live in SONG and the card tap still
   sets the world's first pack, so no function is lost. */
const SP_HUE = { live: '#e4572e', boogie: '#f3a712', italo: '#a297e0', french: '#2fa89a' };
/* Wim's own idea, replacing the progression line (and the emblem pass after it): a
   heart-pulse kick waveform at the world's own BPM. One beat of the shape — a calm flat
   rest, a sharp attack rise, a rounded peak, a decaying tail with one soft undershoot —
   drawn as a single crisp vector path. The scope window is SMALL (Wim, on the two-beat
   sweep pass: "Like a scope with a small time window"): the window shows ~one beat, so
   ONE pulse fills it, big — roughly double the height of the earlier trace — and the
   scope is TRIGGERED on the beat. Each beat the trace draws fast (first ~25% of the
   cycle), then holds and fades with phosphor decay until the next beat re-triggers it:
   flash-draw, fade, rest — thump. The cycle is exactly one beat of the world (--beat,
   set in stylePrev from the world's BPM): LIVE 116, BOOGIE 108, ITALO 118, HOUSE 124
   thump at four visibly different rates. Trigger lock: the pulse never scrolls or
   drifts, the spike is always at the same x. Same shape for every world; only tempo
   and hue differ. Wim then asked for the line itself more stylized — "Thinner,
   neon": the trace is now a neon tube. The lit trace is a fine core in the
   card's own colour (~1 unit, ~2px on screen; .pwcore brightens the world hue
   via color-mix 80% hue / 20% white — pulse5, Wim: the core line should be the
   card's colour, not white) wrapped in three layered glow strokes of the same
   path in the full hue at decreasing opacity (the innermost eased to 0.45 so
   the coloured core stays the sharpest element) — layered vector strokes, no
   blur filter, so it stays cheap and crisp. Between triggers the unlit tube rests very dim: the same thin line
   in the plain hue, faint halo under it. Layers, all the same one-beat path: the
   dim resting trace, the neon copy drawn by a CSS stroke-dashoffset cycle over
   one --beat (the phosphor fade now runs on the layer, so each glow stroke keeps
   its own opacity), and a small neon dot riding the path on SMIL animateMotion
   during the draw phase only, fading out with the trace. */
const PULSE_BEAT =
  'M0 32H33C36 32 37.5 29 39 20C40.2 12.5 41.2 6.5 43 6.5C44.8 6.5 45.8 13 47.2 23' +
  'C48.4 31 49.8 37.5 52.5 38C55.2 38.5 56.8 32 59.2 30.2C61.2 28.8 62.8 32 65.5 32H75';
function pulseLine(hue, beatS) {
  const bar = el('span', 'pulse');
  bar.style.color = hue;
  const dur = beatS.toFixed(3) + 's';
  const rest =
    '<path d="' + PULSE_BEAT + '" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" opacity="0.04"/>' +
    '<path class="pwline" d="' + PULSE_BEAT + '" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity="0.12"/>';
  const glow =
    ' fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>';
  const bright =
    '<path d="' + PULSE_BEAT + '" stroke-width="7.5" opacity="0.16"' + glow +
    '<path d="' + PULSE_BEAT + '" stroke-width="4.4" opacity="0.30"' + glow +
    '<path d="' + PULSE_BEAT + '" stroke-width="2.2" opacity="0.45"' + glow +
    '<path class="pwbrightline pwcore" d="' + PULSE_BEAT + '" pathLength="100" fill="none" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>';
  /* the dot rides the draw phase (first quarter of the beat), then fades with the trace:
     a neon point — soft halo, hue mid, brightened-hue centre in the card's own
     colour (CSS .pwdcore; pulse5: no white centre) */
  const dot =
    '<g><circle r="8" fill="currentColor" opacity="0.30"/><circle r="3.2" fill="currentColor" opacity="0.85"/><circle class="pwdcore" r="1.7"/>' +
    '<animateMotion dur="' + dur + '" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;0.25;1" path="' + PULSE_BEAT + '"/>' +
    '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.25;0.45;1" dur="' + dur + '" repeatCount="indefinite"/></g>';
  bar.innerHTML =
    '<svg class="pwrest" viewBox="0 0 75 60" preserveAspectRatio="none" aria-hidden="true">' + rest + '</svg>' +
    '<svg class="pwbright" viewBox="0 0 75 60" preserveAspectRatio="none" aria-hidden="true">' + bright + '</svg>' +
    '<svg class="pwdot" viewBox="0 0 75 60" preserveAspectRatio="none" aria-hidden="true">' + dot + '</svg>';
  return bar;
}
function stylePrev(c) {
  const st = STYLES.find(s => s.w === c.w),
    box = el('span', 'styleprev');
  if (!st) return box;
  const zone = el('span', 'spvF'),
    row = el('span', 'spvD'),
    n = el('span', 'bignum', '' + st.bpm),
    l = el('span', 'biglab', 'BPM'),
    th = el('span', 'thump'),
    hue = SP_HUE[st.w];
  n.style.color = hue;
  /* the beat clock for the whole card: the triggered scope cycle (one beat long) and
     the picked card's thump-glow behind the number both run on --beat, the world's
     own BPM */
  box.style.setProperty('--beat', (60 / st.bpm).toFixed(3) + 's');
  th.style.background = 'radial-gradient(circle, ' + hue + ' 0%, transparent 65%)';
  row.append(th, n, l);
  zone.append(row, pulseLine(hue, 60 / st.bpm));
  box.append(zone);
  return box;
}
/* v1.724 vocal cards show a voice: bars like a sung line, in the vocals colour */
function voxWave(buf) {
  const box = el('span', 'voxwave'),
    d = buf.getChannelData(0),
    per = Math.max(1, Math.floor(d.length / 24));
  let svg = '<svg viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true">';
  for (let i = 0; i < 24; i++) {
    let peak = 0;
    for (let j = i * per; j < Math.min(d.length, (i + 1) * per); j += 16)
      peak = Math.max(peak, Math.abs(d[j]));
    const h = 3 + 30 * Math.min(1, peak);
    svg +=
      '<rect x="' + (i * 5 + 1) + '" y="' + ((36 - h) / 2).toFixed(1) + '" width="3" height="' +
      h.toFixed(1) + '" rx="1.5" fill="' + (COL.vox || '#e889a8') + '" fill-opacity="0.85"/>';
  }
  box.innerHTML = svg + '</svg>';
  return box;
}
function refreshWalkNow() {
  if (S.mode !== 'walk') return;
  const i = S.walk.step,
    p = WALK[i],
    T = p === 'feel' || p === 'sample' || (!!S.wTweak && p !== 'vox' && p !== 'key' && p !== 'pack' && p !== 'bpm' && p !== 'style' && p !== 'mix');
  [...$('#wsteps').children].forEach((b, k) => {
    if (k >= WALK.length) return;
    b.classList.toggle('on', k === i);
    b.classList.toggle('done', k !== i && (k < i || !!S.walk.cur[WALK[k]]));
  });
  markSwap();
  bandHead(); /* v1.751 BAND A: this step's player beside the bubble */
  {
    const st = $('#wsteps'),
      b = st.children[i];
    if (b) {
      const x = b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2;
      st.scrollTo({ left: Math.max(0, x), behavior: st._seen ? 'smooth' : 'auto' });
      st._seen = 1;
    }
    const wc = $('#wcount');
    if (wc) wc.textContent = i + 1 + ' / ' + WALK.length;
    setTimeout(stepFade, 350);
  }
  if (!$('#wsay').textContent) sgtSay(sgtText || bandHi(p), sgtBtns);
  const col = COL[p] || COL.vox;
  $('#walk').style.setProperty('--c', col);
  $('#wcards').hidden = T;
  $('#wknobs').hidden = !T;
  $('#wtweaks').hidden = true;
  if (T) {
    if ($('#wknobs').dataset.k !== p + i) drawKnobs(p);
  } else {
    $('#wknobs').dataset.k = '';
    const box = $('#wcards');
    box.textContent = '';
    box.classList.remove('wmix', 'mxboard');
    if (p === 'mix') {
      box.classList.add('wmix');
      mixBoard(box, { redraw: () => refreshWalk() });
    } else if (p === 'vox') {
      /* v1.476 VOCALS, clear for a first-timer (Wim: still very confusing). Nothing yet: one big SING and USE A FILE, no empty pads to wonder
         about. Once you have a vocal it stays in sight as a card (tap = hear it, ✎ EDIT = its sound and where it plays), with SING ANOTHER and
         WHERE THEY PLAY. The four pads are still there: only the filled ones show, SING fills the next free one */
      const got = S.vox.map((v, k) => [v, k]).filter(([v]) => v.buf),
        free = S.vox.findIndex(v => !v.buf),
        card = (cls, t, sub, fn, buf, hint) => {
          const x = el('button', 'wcard ' + cls);
          x.append(el('b', '', t), el('small', '', sub));
          if (hint) x.append(el('em', 'whint', hint));
          if (buf) x.append(voxWave(buf));
          x.addEventListener('click', fn);
          box.append(x);
          return x;
        };
      if (!got.length) {
        card('wsing', '🎙 SING', '4 3 2 1, then sing up to 4 bars · it loops in your groove', () => singSheet(), null, 'count-in → sing → it loops in the groove, cleaned up for you');
        card('wvfile', '📂 FILE', 'a vocal from your phone or your library', () => voxSheet(Math.max(0, free), 'get'), null, 'trimmed to whole bars and tuned to your key');
        card('wvdig', VOXDIG ? '💿 DIGGING…' : '💿 DIG', 'a free a cappella, cut to a phrase', () => voxDig(), null, 'a random record, the singer always credited');
        card(
          'wvwords',
          '✍ WORDS',
          lyricNow ? '“' + lyricNow.p + '”' : 'a lyric line that fits your hook',
          () => {
            const L = dealLyric();
            sgtSay('“' + L.p + '” — ' + (L.c === 'dance command' ? 'chant it on the beat' : 'sing it') + ' · ' + L.s + ' syllables. Tap WORDS again for another.');
            refreshWalk();
          },
          null,
          lyricNow ? 'tap again for another · ' + lyricNow.s + ' syllables · ' + lyricNow.c : 'fitted to your hook and your world'
        );
        card('wvwiz', '🪄 VOCAL WIZARD', 'guided recordings: a lead, an answer, a chant, a spoken bit', () => wizStart(), null, 'I walk you through it, one part at a time — together they are one whole'),
        card('wvpack', '📦 VOCAL PACKAGE', 'send the hook out to be sung: backing, guide, MIDI, lyrics', () => vocalPackAsk());
        /* v1.487 PHASE 4: a clear way past this step, no microphone asked */
        card('wvskip', 'NO VOCALS · SKIP ▸', 'the groove is complete without them', () => goStep(Math.min(WALK.length - 1, S.walk.step + 1)));
      } else {
        got.forEach(([v, k]) => {
          const x = card(
            'on wvgot',
            (v.name || 'VOCAL ' + (k + 1)).toUpperCase().slice(0, 18),
            v.buf.duration.toFixed(1) + ' s · ' + ((VOX_ROLES.find(r => r[0] === voxRole(k)) || [0, ''])[1] || 'in the groove') + ' · tap to hear',
            () => {
              ensureAudio();
              playVox(k, ctx.currentTime + 0.02);
            },
            v.buf
          );
          const ed = el('em', 'wtap wtapbig', '✎ EDIT');
          ed.addEventListener('click', ev => {
            ev.stopPropagation();
            voxSheet(k, 'style');
          });
          x.append(ed);
        });
        card(
          'wvsing',
          free >= 0 ? '🎙 SING ANOTHER' : '🎙 SING AGAIN',
          free >= 0 ? 'a second line, an answer, a shout' : 'all four used: replaces VOCAL ' + (singPad() + 1),
          () => singSheet()
        );
        card('wvdig', VOXDIG ? '💿 DIGGING…' : '💿 DIG', 'a free a cappella, cut to a phrase', () => voxDig());
        card('wvwhere', '📍 WHERE THEY PLAY', 'the song sections each vocal sings in', () => voxPlanSheet());
        card('wvwords', '✍ WORDS', lyricNow ? '“' + lyricNow.p + '”' : 'a lyric line that fits your hook', () => {
          const L = dealLyric();
          sgtSay('“' + L.p + '” — ' + (L.c === 'dance command' ? 'chant it on the beat' : 'sing it') + ' · ' + L.s + ' syllables. Tap WORDS again for another.');
          refreshWalk();
        });
        card('wvwiz', '🪄 VOCAL WIZARD', 'guided recordings that become one vocal arrangement', () => wizStart()),
        card('wvpack', '📦 VOCAL PACKAGE', 'send the hook out to be sung: backing, guide, MIDI, lyrics', () => vocalPackAsk());
      }
    } else {
      if (!S.walk.cards[p]) S.walk.cards[p] = dealFor(p);
      if (p === 'key' && !S.walk.cards.key.some(c => c.own)) S.walk.cards.key.push(ownKeyCard());
      const off = PL.includes(p) && S.players[p] && S.players[p].mute;
      S.walk.cards[p].forEach(c => {
        const cur = S.walk.cur[p],
          on = c.mine
            ? !!(S.players[p].spec && S.players[p].spec.ownN === c.mn && !off)
            : c.loop
              ? !!(SMP && SMP.lid === c.lid && S.smp.on)
              : !off && cur && cur.title === c.title && cur.sub === c.sub && cur.rs === c.rs;
        const b = el('button', 'wcard' + (on ? ' on' : '') + (S.qCard === c ? ' q' : ''));
        /* v1.779 a style card wears its world's colour on its top edge */
        if (p === 'style') {
          b.classList.add('sty');
          b.style.setProperty('--wc', SP_HUE[c.w] || '');
        }
        /* v1.424 a hook made from the bassline wears a small bass clef in the bass colour */
        if (fromBass(c)) {
          b.classList.add('frombass');
          b.title = 'Made from your bassline';
          b.append(bassBadge());
        }
        b.append(
          el('b', '', (c.fav ? '★ ' : '') + c.title),
          el(
            'small',
            '',
            (p === 'bpm' || p === 'style') && c.short
              ? p === 'style'
                ? c.short /* v1.779 the tempo is the card's big number now; the line under the title is the description only */
                : c.short
              : cardSub(c)
          ),
          p === 'style'
            ? stylePrev(c)
            : p === 'bpm'
            ? on
              ? bpmPulse(c.bpm)
              : el('span')
            : p === 'key'
              ? c._pv || (c._pv = keyPrev(c))
              : p === 'pack'
                ? c._pv || (c._pv = packPrev(c))
                : c._pv || (c._pv = preview(c))
        );
        /* v1.187 EDIT is big: the picked card gets a gold EDIT bar (same as tapping it again) */
        if ((on || S.qCard === c) && p !== 'key' && p !== 'pack' && p !== 'bpm' && p !== 'style')
          b.append(el('em', 'wtap wtapbig', '✎ EDIT'));
        /* v1.429 waiting for the next bar: a beat countdown (qCount in 60-ui.js) */
        if (S.qCard === c && S.playing) b.append(el('em', 'wcount', 'IN ' + (4 - Math.floor(((S.ui && S.ui.v) || 0) % 16 / 4))));
        b.addEventListener('click', () =>
          p === 'style'
            ? pickStyle(c)
            : p === 'key'
              ? c.own
                ? keyOwnSheet(c)
                : pickKey(c)
              : p === 'pack'
                ? pickPack(c)
                : pickCard(c)
        );
        box.append(b);
      });
      if (p === 'style') box.append(styleKeyRow()); /* v1.460 KEY ‹ › and the scale under the worlds */
      /* v0.182: NONE, leave this part out of the groove (no bassline, no percussion...). Picking any card brings it back. */
      /* v1.0: CHORDS has no NONE card: the cards choose the progression, the KEYS ON/OFF button (next to SOLO) mutes the chord sound and keeps the progression */
      if (PL.includes(p)) {
        if (p !== 'keys') {
          const b = el('button', 'wcard wnone' + (off ? ' on' : ''));
          b.append(
            el('b', '', 'NONE'),
            el('small', '', off ? 'this part is out · tap a card to bring it back' : 'leave this part out')
          );
          b.addEventListener('click', () => {
            ensureAudio();
            S.players[p].mute = !off;
            S.qCard = null;
            dirty();
            saveSoon();
            refreshWalk();
          });
          box.append(b);
        }
        box.append(mineCard(p));
        /* v1.446 DUM A BASSLINE: hum it, the band's bass cards give it the groove. v1.447 the first card on BASS, across the top */
        if (p === 'bass' && HUM_ON) {
          const hb = el('button', 'wcard wmine wdum');
          hb.append(
            el('b', '', '🎤 DUM IT'),
            el('small', '', 'dum dum dum your bassline, the bass player makes it groove')
          );
          hb.addEventListener('click', () => {
            ensureAudio();
            humSheet('bass');
          });
          box.prepend(hb);
        }
        /* v1.0 CHORDS MUTE: the sixth card on CHORDS. Silences the chord sound, the progression keeps guiding bass, hook and strings */
        if (p === 'keys') {
          const km = el('button', 'wcard wnone' + (off ? ' on' : ''));
          km.append(
            el('b', '', 'CHORDS MUTE'),
            el(
              'small',
              '',
              off
                ? 'muted · the chords still guide the band · tap to hear them'
                : 'silence the chords, keep the progression'
            )
          );
          km.addEventListener('click', () => {
            ensureAudio();
            if (S.walkSolo) walkSolo(null);
            S.players.keys.mute = !off;
            dirty();
            saveSoon();
            refreshWalk();
          });
          box.append(km);
        }
      }
    }
  }
  /* v0.165: three ways to change things: DEAL AGAIN, SURPRISE ME, UNDO (IMPROVISE, A/B and MORPH are gone) */
  $('#wimp').hidden = true;
  $('#wab').hidden = true;
  $('#wundo').hidden = !T || p === 'feel' || p === 'sample';
  $('#wedit').hidden = p === 'keys' || !(EDIT[p] || MINE_W[p]) || !T;
  $('#wedit').classList.add('big');
  $('#wplayb').hidden = true;
  S.wPlay = false;
  $('#wtap').hidden = p !== 'drums' || T;
  $('#wrate').hidden = !REV_PARTS.includes(p) || !isDev();
  $('#wdeal').hidden = p === 'vox' || p === 'bpm' || p === 'style' || p === 'mix' || T;
  $('#wdice').hidden = !PL.includes(p);
  $('#wdrummer').hidden = p !== 'drums' || !!T;
  if (p === 'drums') $('#wdrummer').textContent = 'DRUMMER: ' + ((drummer() || {}).n || 'OWN');
  {
    /* v1.1 BASS FOLLOWS CHORDS on the BASS and CHORDS card screens. v1.490 (handoff): on BASS only once chords are picked (before that
       there is nothing to follow); on CHORDS always, where you pick them */ const fb = $('#wfollow'),
      fo = S.bassFollow !== false;
    fb.hidden = !((p === 'keys' || (p === 'bass' && chordsPicked())) && !T);
    fb.textContent = fo ? 'BASS FOLLOWS CHORDS' : 'BASS STAYS ON ROOT';
    fb.classList.toggle('on', fo);
    /* the same for the guitar: follows, holds one chord, or doubles the bass */ const gb = $('#wgfollow'),
      gm = S.gtrDbl ? 'dbl' : gtrFollows() ? 'fol' : 'hold';
    gb.hidden = !(p === 'chank' && !T);
    gb.textContent =
      gm === 'dbl' ? 'GUITAR DOUBLES BASS' : gm === 'fol' ? 'GUITAR FOLLOWS CHORDS' : 'GUITAR HOLDS ONE CHORD';
    gb.classList.toggle('on', gm !== 'hold');
  }
  {
    /* FIT TO BASS: tidies this hook around the bassline, your notes stay yours.
       Honesty II: plain sublabel BEFORE the tap; disabled with its reason
       until a hook is picked, instead of cryptic-live. */
    const fb2 = $('#wfit'),
      amt = (S.players.lead && S.players.lead.spec && S.players.lead.spec.fitAmt) || 0,
      hasHook = !!(S.players.lead && S.players.lead.pat && !S.players.lead.mute);
    fb2.hidden = p !== 'lead';
    fb2.disabled = !hasHook;
    fb2.innerHTML =
      '<b>FIT: ' +
      ['OFF', 'GENTLE', 'TIGHT'][amt] +
      '</b><small>' +
      (!hasHook
        ? 'pick a hook first'
        : amt === 0
          ? 'tap to lock hook to bass'
          : amt === 1
            ? 'locked gently · tap for tighter'
            : 'tight + sparse · tap for off') +
      '</small>';
    fb2.classList.toggle('on', amt > 0);
    const lb = $('#wloop');
    lb.hidden = p !== 'lead' || !!T;
    lb.innerHTML =
      '<b>LOOP: ' +
      (S.loop8 ? '8 BARS' : '4 BARS') +
      '</b><small>' +
      (S.loop8 ? 'phrase breathes · tap for 4' : 'tap for an 8-bar phrase') +
      '</small>';
    lb.classList.toggle('on', !!S.loop8);
  }
  $('#wdice').classList.toggle('on', S.walkSolo === p);
  $('#wdice').textContent = S.walkSolo === p ? 'SOLO ON' : 'SOLO';
  $('#wcardsb').hidden = true;
  $('#wback').textContent = T && p !== 'feel' && p !== 'sample' ? '◂ CARDS' : '◂ BACK';
  $('#wplayb').classList.toggle('on', !!S.wPlay);
  const pl = T && (p === 'bass' || p === 'lead') && S.wPlay;
  $('#wplay').hidden = !pl;
  $('#walk').classList.toggle('playing', pl);
  if (pl) {
    S.sel = p;
    $('#strip').style.setProperty('--c', col);
    buildGrid();
  }
  $('#wback').disabled = i === 0 && !T;
  {
    const nx = $('#wnext');
    nx.textContent = '';
    if (i < WALK.length - 1) {
      nx.append('NEXT', el('span', 'nxp', ': ' + WLABEL[WALK[i + 1]]), ' ▸');
    } else nx.textContent = 'FINISH ▸';
  }
}
/* ---------- KEY step: key and scale cards, each plays an arpeggio of its scale ---------- */
function dealKeys() {
  const ids = Object.keys(SCALES),
    out = [],
    used = new Set(),
    W = [
      ['dorian', 28],
      ['aeolian', 28],
      ['ionian', 18],
      ['mixolydian', 14],
      ['harmonic', 7],
      ['phrygian', 5]
    ],
    /* v1.184 the sound world leans the scales too: three parts world, one part the usual mix */
    wid = typeof worldId === 'function' ? worldId() : null,
    WS = WORLD_SCALES[wid];
  if (WS) W.forEach(x => (x[1] = 0.75 * (WS[x[0]] || 0) + 0.25 * x[1]));
  const pickSc = () => {
      let t = Math.random() * 100;
      for (const [s, w] of W) {
        t -= w;
        if (t < 0) return s;
      }
      return 'aeolian';
    };
  const ROOTS = [4, 5, 6, 7, 8, 9, 9, 2, 0, 10, 11, 1];
  let guard = 0;
  while (out.length < 5 && guard++ < 200) {
    const sc = out.length === 0 && !used.size && (!WS || WS[S.scale] >= 20) ? S.scale : pickSc(),
      k = out.length === 0 ? S.key : Math.random() < 0.75 ? rnd([4, 5, 7, 9, 9, 2]) : rnd(ROOTS),
      id = k + sc;
    if (used.has(id)) continue;
    used.add(id);
    out.push({
      p: 'key',
      key: k,
      scale: sc,
      title: nnFor(k, k, sc) + ' ' + SCALES[sc].n,
      sub: SCALES[sc].d + ' · ' + camelot(k, sc),
      rs: rint()
    });
  }
  /* v1.0: more major keys: at least one sunny card (MAJOR or MIXOLYDIAN) in every deal, on a classic major-key root */
  /* v1.184 a dark world (italo, NY) skips this most of the time */
  if (!out.some(c => c.scale === 'ionian' || c.scale === 'mixolydian') && (!WS || WS.ionian + WS.mixolydian >= 20 || Math.random() < 0.25)) {
    const sc = Math.random() < 0.6 ? 'ionian' : 'mixolydian',
      k = rnd([0, 2, 5, 7, 9, 3]),
      c = out[out.length - 1];
    Object.assign(c, {
      key: k,
      scale: sc,
      title: nnFor(k, k, sc) + ' ' + SCALES[sc].n,
      sub: SCALES[sc].d + ' · ' + camelot(k, sc)
    });
  }
  return out;
}
function keyPrev(c) {
  const r = el('span', 'wprev kbprev'),
    k = c.key ?? S.key,
    sc = (SCALES[c.scale] || SCALES.aeolian).s.map(x => (x + k) % 12),
    WH = [0, 2, 4, 5, 7, 9, 11],
    BL = [
      [1, 1],
      [3, 2],
      [6, 4],
      [8, 5],
      [10, 6]
    ];
  const fill = pc => (pc === k % 12 ? 'var(--gold)' : sc.includes(pc) ? '#f3e6d0' : '#3a2a30'),
    ink = pc => (pc === k % 12 ? 'var(--gold)' : sc.includes(pc) ? '#2a1d22' : '#120b0e');
  let s = '<svg viewBox="0 0 70 40" preserveAspectRatio="xMidYMax meet" aria-hidden="true">';
  WH.forEach((pc, i) => {
    s +=
      '<rect x="' +
      (i * 10 + 0.5) +
      '" y=".5" width="9" height="39" rx="1.5" fill="' +
      fill(pc) +
      '" stroke="#120b0e" stroke-width=".8"/>';
  });
  BL.forEach(([pc, at]) => {
    s +=
      '<rect x="' +
      (at * 10 - 3.2) +
      '" y=".5" width="6.4" height="24" rx="1" fill="' +
      (sc.includes(pc) || pc === k % 12 ? (pc === k % 12 ? 'var(--gold)' : '#c9b89f') : '#120b0e') +
      '" stroke="#120b0e" stroke-width=".8"/>';
  });
  r.innerHTML = s + '</svg>';
  return r;
}
/* v1.0: the 6th key card: pick any of the 12 notes and any of the 6 scales yourself */
/* v1.0: SOUND ▾ opens the whole list of sounds for a part; tap one to hear it, the groove keeps playing */
function sndSheet(p, all, back) {
  sheet(b => {
    b.classList.add('sndbox');
    b.append(el('h2', '', 'SOUND · ' + (WLABEL[p] || p).toUpperCase()));
    const g = el('div', 'sndgrid');
    const L = SOUNDS[p];
    L.forEach(([id, n]) => {
      const x = btn(n, () => {
        ensureAudio();
        pushHist(p);
        setSnd(p, id);
        if (ctx) applySounds();
        if (!S.playing) start();
        saveSoon();
        $('#wknobs').dataset.k = '';
        sgtSay(
          rnd([
            n + ' it is.',
            n + '. Listen to it with the band, not alone.',
            sgtDJ() ? 'Ah, ' + n + '. Lovely.' : n + '. Good choice, recruit.'
          ])
        );
        sndSheet(p, all);
      });
      if (id === sndId(p)) x.classList.add('on');
      g.append(x);
    });
    b.append(
      g,
      el('p', 'minehint', 'Tap a sound to hear it in your groove.'),
      row(
        btn(
          'DONE',
          () => {
            if (back) { back(); return; }
            closeSheet();
            $('#wknobs').dataset.k = '';
            refreshWalk();
          },
          'gold'
        )
      )
    );
  });
}
/* ---------- strings: the style list ---------- */
const STR_GROUPS = [
  ['SWELLS', ['swell', 'bloom', 'susrep', 'swellhit', 'swelldrop', 'callswell', 'glidepad']],
  ['HITS', ['stab', 'twostabs', 'offbeat', 'pushed', 'dotted', 'clave', 'quarter', 'roll']],
  ['LINES', ['soar', 'octanswer', 'highhold', 'octwalk', 'line', 'held', 'pedal', 'answer', 'counter', 'countermel', 'climb', 'descend', 'discooct', 'octpulse', 'runs', 'phraseruns']],
  ['MOVING', ['trem', 'tremrise', 'tremgate', 'ost', 'fastost', 'slowost', 'pizzost', 'falls', 'offfalls', 'rain']],
  /* v1.762 the conversational cards were dealt but could not be picked: they had no group in this sheet */
  ['CONVERSATIONS', ['violinrise', 'celloanswer', 'offentry', 'contrary', 'loftstab', 'salsoul', 'mutant', 'chopped', 'longfirst', 'borrowed', 'answerfall', 'tremanswer']]
];
const STR_TAKES = new Set(['line', 'held', 'answer', 'counter', 'climb', 'descend', 'ost', 'fastost', 'slowost', ...STR_CONV]);
function strStyleNow() {
  const P = S.players.hstr;
  if (!P || !P.spec || P.spec.ownEv) return null;
  const k = kn('hstr', 'style', null);
  if (k != null) return strByK(k);
  return P.spec.style || null;
}
function strStyleSheet() {
  sheet(b => {
    b.classList.add('rhybox', 'strumbox', 'strbox');
    const cur = strStyleNow();
    b.append(el('h2', '', 'STRINGS STYLE'), el('p', 'minehint', 'Same sound: only what the strings play changes.'));
    STR_GROUPS.forEach(([name, list]) => {
      b.append(el('h3', 'strgrp', name));
      const g = el('div', 'rhygrid rhy3');
      list.forEach(st => {
        const x = el('button', st === cur ? 'on' : '');
        x.append(el('b', '', STR_NAMES[st].toUpperCase()));
        x.addEventListener('click', () => {
          ensureAudio();
          const P = S.players.hstr;
          pushHist('hstr');
          if (S.kn && S.kn.hstr) delete S.kn.hstr.style;
          P.spec = { style: st };
          P.mor = null;
          P.kept = false;
          dropCache('hstr');
          regen('hstr');
          dirty();
          if (!S.playing) start();
          saveSoon();
          strStyleSheet();
        });
        g.append(x);
      });
      b.append(g);
    });
    b.append(
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            $('#wknobs').dataset.k = '';
            refreshWalk();
          },
          'gold'
        )
      )
    );
  });
}
function strumSheet() {
  sheet(b => {
    b.classList.add('rhybox', 'strumbox');
    const P = S.players.chank,
      cur = P.spec && P.spec.g != null && !P.spec.own && P.spec.line == null ? P.spec.g % GTR_LIB.length : -1;
    b.append(el('h2', '', 'STRUM'), el('p', 'minehint', 'Same chords, same sound: only the strum changes.'));
    const g = el('div', 'rhygrid rhy3');
    GTR_LIB.forEach((L, i) => {
      const x = el('button', i === cur ? 'on' : ''),
        v = el('span', 'rhyv');
      for (let s = 0; s < 16; s++) {
        const c = el('i'),
          k = L[s % L.length];
        if (k === 'R' || k === 'r') c.className = 'h';
        else if (k && k !== '.') c.className = 'hl';
        v.append(c);
      }
      x.append(el('b', '', GTR_NAMES[i] || 'STRUM ' + (i + 1)), v);
      x.addEventListener('click', () => {
        ensureAudio();
        pushHist('chank');
        P.spec = { g: i };
        P.mor = null;
        P.kept = false;
        dropCache('chank');
        regen('chank');
        dirty();
        if (!S.playing) start();
        saveSoon();
        strumSheet();
      });
      g.append(x);
    });
    b.append(
      g,
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            $('#wknobs').dataset.k = '';
            refreshWalk();
          },
          'gold'
        )
      )
    );
  });
}
function rhyName(L) {
  const b = L.slice(0, 16),
    h = [...b].map((c, s) => (c !== '.' ? s : -1)).filter(s => s >= 0);
  if (h.length <= 2) return 'SPARSE';
  if (h.every(s => s % 4 === 2)) return 'OFFBEAT';
  if (h.length >= 7) return 'BUSY';
  if (h.some(s => s % 2 === 1)) return 'SYNCOPATED';
  return 'STABS';
}
function rhythmSheet() {
  sheet(b => {
    b.classList.add('rhybox');
    const lib0 = KEYS_LIB[keysKind()] || KEYS_LIB.piano,
      lib = keysAll(keysKind()),
      P = S.players.keys,
      pl = P.spec && !P.spec.heldN && !P.spec.own && P.spec.l != null ? P.spec.l : -1,
      cur = pl < 0 ? -1 : lib.indexOf(keysRhy(keysKind(), pl)),
      seen = {};
    b.append(el('h2', '', 'CHORD RHYTHM'), el('p', 'minehint', 'Same chords, same sound: only the rhythm changes.'));
    const g = el('div', 'rhygrid');
    lib.forEach((L, i) => {
      const n0 = rhyName(L);
      seen[n0] = (seen[n0] || 0) + 1;
      const x = el('button', i === cur ? 'on' : ''),
        v = el('span', 'rhyv');
      for (let s = 0; s < 16; s++) {
        const c = el('i');
        if (L[s] && L[s] !== '.') c.className = 'h';
        v.append(c);
      }
      x.append(el('b', '', n0 + ' ' + seen[n0]), v);
      x.addEventListener('click', () => {
        ensureAudio();
        pushHist('keys');
        P.spec = { ...(P.spec || {}), l: i < lib0.length ? i : 3000 + i };
        delete P.spec.own;
        delete P.spec.ownN;
        delete P.spec.ownLen;
        delete P.spec.heldN;
        P.mor = null;
        P.kept = false;
        dropCache('keys');
        regen('keys');
        dirty();
        if (!S.playing) start();
        saveSoon();
        rhythmSheet();
      });
      g.append(x);
    });
    KEYS_HELD.forEach(h => {
      const x = el('button', P.spec && P.spec.heldN === h.n ? 'on' : ''),
        v = el('span', 'rhyv');
      for (let s = 0; s < 16; s++) {
        const c = el('i'),
          on = h.own[s] !== '.',
          hold = h.len.some(([a, l]) => s > a && s < a + l);
        if (on) c.className = 'h';
        else if (hold) c.className = 'hl';
        v.append(c);
      }
      x.append(el('b', '', h.n), v);
      x.addEventListener('click', () => {
        ensureAudio();
        pushHist('keys');
        P.spec = { ...(P.spec || {}), own: h.own, ownLen: h.len, heldN: h.n };
        delete P.spec.ownN;
        P.mor = null;
        P.kept = false;
        dropCache('keys');
        regen('keys');
        dirty();
        if (!S.playing) start();
        saveSoon();
        rhythmSheet();
      });
      g.append(x);
    });
    if (g.children.length > 14) g.classList.add('rhy3');
    b.append(
      g,
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            $('#wknobs').dataset.k = '';
            refreshWalk();
          },
          'gold'
        )
      )
    );
  });
}
function ownKeyCard() {
  return { p: 'key', own: 1, key: S.key, scale: S.scale, title: '✋ MY OWN', sub: 'any key, any scale', rs: -7 };
}
function keyOwnSheet(c) {
  sheet(b => {
    b.classList.add('keyown');
    const set = (k, sc) => {
      c.key = k;
      c.scale = sc;
      c.sub = nnFor(k, k, sc) + ' ' + SCALES[sc].n + ' · ' + camelot(k, sc);
      delete c._pv;
      pickKey(c);
      keyOwnSheet(c);
    };
    b.append(el('h2', '', 'MY OWN KEY'), el('p', 'minehint', 'Tap a note, then a scale. You hear it right away.'));
    const ng = el('div', 'konotes');
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(k => {
      const x = btn(nnFor(k, k, c.scale), () => set(k, c.scale));
      if (k === c.key) x.classList.add('on');
      ng.append(x);
    });
    b.append(ng);
    const sg = el('div', 'koscales');
    Object.entries(SCALES).forEach(([id, o]) => {
      const x = el('button', id === c.scale ? 'on' : '');
      x.append(el('b', '', o.n), el('small', '', o.d));
      x.addEventListener('click', () => set(c.key, id));
      sg.append(x);
    });
    b.append(sg);
    b.append(
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            refreshWalk();
          },
          'gold'
        )
      )
    );
  });
}
function pickKey(c, silent) {
  ensureAudio();
  S.key = c.key;
  S.scale = c.scale;
  applyScale();
  setTempoNodes();
  if (ctx) kitWarmGroove(); /* v1.207 built when the phone is idle (was: 200 ms later, mid-beat) */
  S.walk.cur.key = c;
  const base = pcNear(c.key, 60),
    sc = SCALES[c.scale].s,
    t0 = ctx.currentTime + 0.05,
    st = 60 / S.bpm / 2;
  /* v1.181 silent: a test groove picks its key without the scale run (it played on top of the groove) */
  if (silent) {
    S.walk.cur.key = c;
    refresh();
    return;
  }
  for (let s = 0; s < 15; s++) {
    const d = s < 8 ? s : 14 - s,
      m = base + sc[d % 7] + 12 * Math.floor(d / 7);
    rhodesChord(t0 + s * st, [m], st * 0.9, 0.09);
  }
  rhodesChord(t0 + 15 * st, [base, base + sc[2], base + sc[4], base + sc[6]], st * 4, 0.07);
  sgtSay(c.title + '. ' + rnd(SGT.key.ok));
  refresh();
  saveSoon();
}
