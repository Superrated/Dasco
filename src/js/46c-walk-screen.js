/* THE BUILD SCREEN: draws each step with its cards (buildWalk, goStep, refreshWalk), the KEY step, and the sheets
   for sounds, strums and rhythms. */
/* ---------- the screen ---------- */
/* v1.1: the strip fades out at an edge only where there are more steps to scroll to */
function stepFade() {
  const st = $('#wsteps');
  if (!st) return;
  st.classList.toggle('fl', st.scrollLeft > 4);
  st.classList.toggle('fr', st.scrollLeft + st.clientWidth < st.scrollWidth - 4);
  /* the arrows and the "3 / 11" are gone (2026-12-23, Wim): all eleven fit, on a very narrow screen a swipe still works */
}
/* v0.202: the part a loop replaces is crossed out in the step tabs, with a LOOP badge.
   While a fresh dig's cuts are still being chosen (smpPicking) the loop is only auditioning —
   digShow turns it on and gives it its role before any KEEP, so nothing here may claim a part
   is replaced until KEEP lands (test drive, 2026-12-22) */
function markSwap() {
  const on0 = typeof smpOn === 'function' && smpOn() && !S.smpPicking;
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
/* faces, not word chips (layer browsing A, Wim 2026-12-14): the strip speaks
   the LAYERS sheet's language — the owner's face, or the layer's own icon
   for STYLE/MIX/VOCALS/SAMPLE IT (tileFace, same pictures, same rule: a
   face appears only on its owner's layer) over a small word, so a revisit
   is recognised at a glance instead of hunted among near-identical words.
   2026-12-23 (Wim): all eleven fit side by side, only the step you are on wears its
   name; the LAYERS sheet (tap the big face) says what is picked where. */
function stepsBuild() {
  const st = $('#wsteps');
  st.textContent = '';
  WALK.forEach((p, i) => {
    const b = el('button', 'wstep');
    b.style.setProperty('--c', COL[p] || COL.vox);
    b.append(tileFace(p, 1), el('span', 'wslab', p === 'sample' ? 'SAMPLE' : p === 'mix' ? 'MIX' : WLABEL[p]));
    b.setAttribute('aria-label', WLABEL[p]);
    b.addEventListener('click', () => {
      if (stripHeld) {
        stripHeld = false; /* the tap that ends a muting hold is not also a jump */
        return;
      }
      if (pbCtx() === 'B' && !pbPage(p)) return toast('STYLE is for the whole song, not for pattern B.');
      if (S.mineMode && i === S.walk.step) {
        /* the lit face, from inside its editor: back to its cards (Wim 2026-12-25: "how do you go back to cards"; it did nothing) */
        if (typeof MINE_BAR !== 'undefined' && MINE_BAR && MINE_BAR.done) MINE_BAR.done();
        else closeSheet();
        S.wTweak = false;
        refreshWalk();
        return;
      }
      goStep(i);
    });
    stripHold(b, p);
    st.append(b);
  });
}
/* UI audit Phase 5 (2026-12-21): hold a player in the step strip = mute that part, and the
   face greys out (markMute). A shortcut only, never the only way: the MIX step and the
   MIXER keep their MUTE buttons. A hold that turns into a scroll cancels itself. */
let stripHoldT = 0,
  stripHeld = false;
function stripHold(b, p) {
  if (!PL.includes(p) && p !== 'vox' && p !== 'sample') return;
  const mp = p === 'sample' ? 'smp' : p;
  let x0 = 0,
    y0 = 0;
  const clear = () => {
    clearTimeout(stripHoldT);
    stripHoldT = 0;
  };
  b.addEventListener('pointerdown', e => {
    x0 = e.clientX;
    y0 = e.clientY;
    clear();
    stripHoldT = setTimeout(() => {
      stripHoldT = 0;
      stripHeld = true;
      mxMute(mp, false, () => {
        markMute();
        refreshWalk();
      });
      sgtSay(
        mxMuted(mp, false)
          ? WLABEL[p] + ' is muted. Hold the face again to bring it back.'
          : WLABEL[p] + ' is back in.'
      );
    }, 450);
  });
  b.addEventListener('pointermove', e => {
    if (stripHoldT && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) clear();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, clear));
  b.addEventListener('contextmenu', e => {
    if (stripHoldT || stripHeld) e.preventDefault();
  });
}
/* a muted part's face greys out in the strip (the same truth the mixer reads) */
function markMute() {
  const st = $('#wsteps');
  if (!st) return;
  [...st.children].forEach((b, k) => {
    const p = WALK[k],
      mp = p === 'sample' ? 'smp' : p;
    let m = false;
    try {
      m = (PL.includes(p) || p === 'vox' || p === 'sample') && mxMuted(mp, false);
    } catch (e) {
      quiet(e);
    }
    b.classList.toggle('muted', !!m);
  });
}
/* ---------- THE BAND SHEET (Phase 3 layer selection, research Option A in ~/workspace/dasco-layer-selection):
   every layer on one sheet, as the band member who owns it — any layer in two taps (the header
   face, then the tile; the BAND button went 2026-12-23, the strip shows all eleven steps now), from the cards and from the tweak view. The strip and NEXT/BACK stay untouched underneath:
   the sheet is a shortcut on top of the walk, never a replacement, and its numbered grid teaches the walk order.
   Faces are never alone (Sergeant owns STYLE/BASS/MIX, Lola HOOK/VOCALS, Mambo PERC/SAMPLE IT) — the word under
   the face is what names the layer. Tile state: the picked card's title, or what is true instead. ---------- */
function layerPicked(p) {
  if (p === 'style') return !!S.world;
  if (p === 'mix') return false;
  if (p === 'vox') return !!(S.vox && S.vox.some(v => v.buf));
  if (p === 'sample')
    return !!((S.walk.cur.sample && S.walk.cur.sample.title) || (typeof smpOn === 'function' && smpOn()));
  return !!(S.walk.cur[p] && S.walk.cur[p].title);
}
function layerState(p) {
  if (p === 'style') {
    const st = typeof STYLES !== 'undefined' && STYLES.find(s => s.w === S.world);
    return st ? st.n : 'not picked yet';
  }
  if (p === 'mix') return 'the whole band';
  if (p === 'vox') return layerPicked('vox') ? 'your voice is in' : 'optional';
  if (p === 'sample')
    return layerPicked('sample')
      ? S.walk.cur.sample && S.walk.cur.sample.title
        ? S.walk.cur.sample.title
        : 'loop is in'
      : 'optional';
  const c = S.walk.cur[p];
  return c && c.title ? c.title : 'not picked yet';
}
/* a tile's picture: the owner's face for the played layers; STYLE, MIX and VOCALS get their own icons (disco ball,
   mixer, microphone, vinyl) — Wim, 2026-12-13: no tile may wear another layer's face (Sergeant is BASS, Lola is
   HOOK, Mambo is PERC) */
function tileFace(p, small) {
  if (p === 'style' || p === 'mix' || p === 'vox' || p === 'sample') {
    const w = el('span', 'bandface ltface');
    w.dataset.bp = p;
    const im = el('img');
    im.src = document.getElementById('tilesrc-' + p).src;
    im.alt = '';
    w.append(im);
    return w;
  }
  const fe = small ? pxFaceEl(BAND_FACE[p] || 'bass', 'ltface') : bandFaceEl(BAND_FACE[p] || 'bass', 'ltface');
  fe.dataset.bp = p;
  return fe;
}
function layerSheet() {
  if (S.mode !== 'walk') return;
  sheet(b => {
    b.classList.add('layerbox'); /* v1.839 the tiles fill the phone (Wim's screen review) */
    b.append(
      el('h2', '', 'LAYERS'),
      el('p', 'sssay', 'Tap a player to jump to their layer. The walk stays in this order.')
    );
    const g = el('div', 'lgrid');
    WALK.forEach((p, i) => {
      const swapped =
          typeof smpOn === 'function' && smpOn() && !S.smpPicking && PL.includes(p) && !smpPartOn(p) /* !smpPicking: no "replaced" claim before KEEP (see markSwap) */,
        t = el('button', 'ltile' + (i === S.walk.step ? ' on' : '') + (swapped ? ' swapped' : ''));
      t.style.setProperty('--c', COL[p] || COL.vox);
      t.append(
        el('span', 'lnum', String(i + 1)),
        tileFace(p),
        el('b', 'lword', WLABEL[p]),
        el('small', 'lstate', swapped ? 'replaced by the loop' : layerState(p))
      );
      if (!swapped && layerPicked(p)) t.append(el('span', 'lok', '✓'));
      if (PL.includes(p) && typeof partTweaked === 'function' && partTweaked(p)) t.append(el('span', 'ltweakdot', '●'));
      t.addEventListener('click', () => {
        closeSheet();
        goStep(i);
      });
      g.append(t);
    });
    b.append(g, row(btn('CLOSE', closeSheet)));
  });
}
function buildWalk() {
  const st = $('#wsteps');
  stepsBuild();
  $('#wface').addEventListener('click', layerSheet);
  st.addEventListener('scroll', stepFade, { passive: true });

  $('#wfollow').addEventListener('click', () => {
    S.bassFollow = S.bassFollow === false;
    S.askedFollow = true;
    dropCache('bass');
    sgtSay(
      S.bassFollow !== false
        ? chordsPicked()
          ? 'The bass rides the chords.'
          : 'The bass will ride the chords as soon as you pick some.'
        : 'The bass stays on the root. Hypnotic.'
    );
    saveSoon();
    refreshWalk();
  });
  $('#wkey').addEventListener('click', () => {
    ensureAudio();
    keySheet();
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
    /* REDEAL ON RETURN on the button (Wim, 2026-12-19): back on a picked layer with later layers picked, NEW CARDS
       deals three cards that fit the whole band as it is now, your pick as the fourth */
    if (redealBand(p, S.walk.step)) {
      try {
        S.walk.cards[p] = redealReturn(p);
        sgtSay('Three new cards that fit the band you have now. Yours is the last one.');
        refreshWalk();
        return;
      } catch (e) {
        quiet(e);
      }
    }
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
    if (S.mineMode) S.mineSolo = S.walkSolo === p; /* Phase 6: a writer solo is released when the writer closes (mineClosed reads mineSolo) */
    refreshWalk();
  });
  /* UI audit Phase 6: the writer's TOOLS button on the one bottom bar (the writers register
     their tools sheet in MINE_BAR; outside the writer it stays hidden) */
  $('#wmtools').addEventListener('click', () => {
    ensureAudio();
    if (typeof MINE_BAR !== 'undefined' && MINE_BAR && MINE_BAR.tools) MINE_BAR.tools();
  });
  /* v1.0: one place to write notes: MINE → WRITE (grid + LIVE pads). Every part has a
     writer (the old EDIT grid fallback was deleted 2026-12-16 — it had become unreachable) */
  $('#wedit').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    ensureAudio();
    /* UI audit Phase 6: in the writer this same slot is KNOBS — the way back to the knobs,
       running the writer's own DONE path (the pattern is named and lands on the tweak page) */
    if (S.mineMode) {
      if (typeof MINE_BAR !== 'undefined' && MINE_BAR && MINE_BAR.done) MINE_BAR.done();
      else closeSheet();
      return;
    }
    if (MINE_W[p]) mineOpen(p); /* v1.927 UI pass: straight into the writer with what you hear, no chooser */
  });
  $('#wplayb').addEventListener('click', () => {
    ensureAudio();
    if (!S.playing) start();
    S.wPlay = !S.wPlay;
    refreshWalk();
  });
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
    if (p === 'style') return $('#wback').classList.contains('winst') ? installGo() : styleUndo();
    /* a fresh dig's pick page is a room inside SAMPLE IT: BACK leaves the room first (back to
       the SAMPLE IT home, solo handed back as KEEP would) and only a second BACK leaves the
       step — it used to walk straight out to VOCALS (test drive, 2026-12-22) */
    if (p === 'sample' && S.smpPicking) {
      S.smpPicking = false;
      S.smpSolo = !!S.smpSoloWas;
      S.smpView = 'get';
      drawKnobs(p);
      return;
    }
    if (S.wTweak && p !== 'vox' && p !== 'feel' && p !== 'sample') {
      S.wTweak = false;
      refreshWalk();
    } else {
      let n = S.walk.step - 1;
      while (pbCtx() === 'B' && n >= 0 && !pbPage(WALK[n])) n--;
      if (pbCtx() === 'B' && n < 0) return songBack(); /* before pattern B's first page is the song it was opened from */
      goStep(Math.max(0, n));
    }
  });
  $('#wimp').addEventListener('click', () => {
    ensureAudio();
    if (!S.playing) start();
    improvise(WALK[S.walk.step]);
    drawKnobs(WALK[S.walk.step]);
  });
  $('#wundo').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    /* UI audit Phase 6: in the writer, UNDO is the writer's own (its note stack, or the
       MINE snapshot on the library tabs) — the part-history undo stays for the pages */
    if (S.mineMode) {
      if (typeof MINE_BAR !== 'undefined' && MINE_BAR && MINE_BAR.undo) MINE_BAR.undo();
      else toast('Nothing to undo.');
      return;
    }
    undoPart(p);
    drawKnobs(p);
    if (!S.wTweak) refreshWalk(); /* on the cards page the undone pick is what you see */
  });
  $('#wab').addEventListener('click', () => {
    const p = WALK[S.walk.step];
    abPart(p);
    drawKnobs(p);
  });
  $('#wnext').addEventListener('click', () => {
    if (walkEnd(S.walk.step)) return pbCtx() === 'B' || SONG_RET ? songBack() : finish();
    let n = S.walk.step + 1;
    while (pbCtx() === 'B' && !pbPage(WALK[n])) n++;
    goStep(n);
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
            ? dealPass(p)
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
  if (typeof redealMark === 'function' && S.walk) {
    redealMark(p); /* REDEAL ON RETURN: the band this deal was made for */
    if (S.walk.stale) delete S.walk.stale[p];
  }
  return c;
}
/* v1.0: in BUILD the sample loop joins like any layer: only once you have reached SAMPLE IT */
/* v1.898 UI pass A1: a card picked a moment ago waits for the bar line; leaving the layer now lands it first, so the
   pick is not lost (and pickCommit below sees it as the card you kept). The same landing belongs to every
   other way out that goes on to READ the pick — going to the song (the SONG tab, TO SONG) and the verse-pair
   deal: song mode never lands the queue (the sequencer's landing is fenced to groove bars), so a hook picked
   while the music played could sit unapplied and the pair deal answered "no A hook yet" (test drive, 2026-12-22) */
function landQueuedCard() {
  if (!S.qCard) return;
  const qc = S.qCard;
  S.qCard = null;
  try {
    applyCard(qc);
  } catch (e) {
    quiet(e);
  }
}
/* does this page exist in pattern B? */
const pbPage = p => ['drums', 'perc', 'bass', 'chank', 'keys', 'lead', 'hstr', 'vox', 'sample', 'mix'].includes(p);
function goStep(i) {
  nextGlow(false);
  landQueuedCard();
  /* A/B PATTERNS: pattern B's pages are the layer pages and the mixer. Stepping to
     anything else (style, vocals) leaves the pattern context first —
     those pages are the song's, and they must never edit B by accident. v2.099: SAMPLE IT
     stays, the loop has a card per pattern (slotGo, 49i-basics-flips.js). */
  if (
    typeof pbCtx === 'function' &&
    pbCtx() === 'B' &&
    !pbPage(WALK[i])
  )
    pbEnter('A');
  try {
    pickCommit(); /* v1.719 the card you leave a layer with is the one you kept */
  } catch (e) {
    quiet(e);
  }
  /* UI audit Phase 6: the writer is a mode of the layer page — stepping away from its layer
     closes it the way closing its sheet did (mineClosed tidies); stepping to another layer
     that has a MINE re-opens the same tab there, the old jump faces' behaviour on the strip */
  let mineFollowTab = null;
  if (S.mineMode && i !== S.walk.step) {
    mineFollowTab = MINE_W[WALK[i]] ? S.mineTab : null;
    try {
      mineClosed();
    } catch (e) {
      quiet(e);
    }
    S.mineMode = null;
  }
  if (S.walkSolo) walkSolo(null);
  /* REDEAL ON RETURN: a bass changed on this visit flags the layers dealt to the old one (47d-redeal.js) */
  if (WALK[S.walk.step] === 'bass' && i !== S.walk.step)
    try {
      redealBassLeft(REDEAL_ARR);
    } catch (e) {
      quiet(e);
    }
  if (WALK[i] !== 'style') styleUndoClear(); /* its UNDO is for this visit only: later layers must never be undone from here */
  S.walk.step = i;
  /* v1.0 faster digs: opening SAMPLE IT with no loop yet already fetches a record, so the first DIG is (nearly) instant */ if (
    WALK[i] === 'sample' &&
    typeof ctx !== 'undefined' &&
    ctx &&
    !SMP &&
    /^(rec|radio)$/.test(smpPick())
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
  let redealt = false;
  if (p !== 'vox' && p !== 'feel' && p !== 'sample' && !S.walk.cards[p]) S.walk.cards[p] = dealFor(p);
  else if (REDEAL_AUTO && redealDue(p, i)) {
    /* REDEAL ON RETURN: three new cards that fit the whole band as it is now, your pick as the fourth */
    try {
      S.walk.cards[p] = redealReturn(p);
      redealt = true;
    } catch (e) {
      quiet(e);
    }
  }
  if (p === 'bass') REDEAL_ARR = pickSig(S.walk.cur.bass);
  /* while a ★ celebration holds the header, the celebrating member keeps the bubble too — the greeting waits */
  const yayLive = S._yay && Date.now() < S._yay.until;
  const staleHere = !redealt && !!(S.walk.stale && S.walk.stale[p]);
  if (!yayLive)
    sgtSay(
      redealt
        ? 'Three new cards that fit the band you have now. Yours is the last one.'
        : staleHere
          ? 'New bassline since these cards. Tap NEW CARDS for three that fit it, yours stays as the fourth.'
          : bandHi(p)
    );
  S.hintVisit = null;
  refreshWalk();
  /* back on a layer you already picked: now and then a hint about a button you have not tried */
  if ((!redealt && !staleHere && S.walk.cur[p]) || p === 'vox' || p === 'sample' || p === 'feel') {
    const h = sgtHint(p);
    if (h && !yayLive) sgtSay(h);
  }
  saveSoon();
  if (mineFollowTab != null) {
    if (mineFollowTab === 'write') mineOpen(WALK[i]);
    else mineSheet(WALK[i], mineFollowTab);
  }
}
/* v1.193 one tap used to rebuild the card screen 4 times: the first call draws right away, any further calls in the same moment become one redraw at the end */
let rwBusy = false,
  rwAgain = false;
/* a finger on a card while the page redraws (a bar line, a card that lands): the button it pressed was replaced, and the tap was lost. The redraw waits
   until the finger is up (test drive 4, 2026-12-30: "the first click after a state change often does nothing") */
let cardHeld = false,
  heldAgain = false;
document.addEventListener(
  'pointerdown',
  e => {
    if (e.target.closest && e.target.closest('#wcards .wcard')) cardHeld = true;
  },
  true
);
['pointerup', 'pointercancel'].forEach(n =>
  document.addEventListener(
    n,
    () => {
      if (!cardHeld) return;
      setTimeout(() => {
        /* after the click itself */
        cardHeld = false;
        if (heldAgain) {
          heldAgain = false;
          refreshWalk();
        }
      }, 0);
    },
    true
  )
);
function refreshWalk() {
  if (cardHeld) {
    heldAgain = true;
    return;
  }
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
/* SP_HUE: the four worlds' colours (card edge, and the key/scale the style deals) */
const SP_HUE = { live: '#e4572e', boogie: '#f3a712', italo: '#a297e0', french: '#2fa89a' };
/* v1.796 Wim: "the heartbeats bpms dont work. Remove them." — then, on the render: "Bpm info
   needs to stay." So the heart-pulse scope and the thump glow are gone, the tempo cards' pulsing
   dot (bpmPulse) is gone, but the style card keeps its BPM number: tempo as information, not
   as a heartbeat. */
function stylePrev(c) {
  const st = STYLES.find(s => s.w === c.w),
    box = el('span', 'styleprev');
  if (!st) return box;
  const zone = el('span', 'spvF'),
    row = el('span', 'spvD'),
    /* the lit card shows the tempo you hear, the others the tempo they bring */
    n = el('span', 'bignum', '' + (styleNow() === st ? S.bpm : st.bpm)),
    l = el('span', 'biglab', 'BPM');
  n.style.color = SP_HUE[st.w];
  row.append(n, l);
  zone.append(row);
  box.append(zone);
  return box;
}
/* v1.724 vocal cards show a voice: bars like a sung line, in the vocals colour */
/* the VOCALS page (v2.143, Wim: "the first page is a mess"): seven equal boxes that moved when a vocal came in. Now three zones that
   never change places: YOUR VOCALS on top (one row each: play, name, wave, EDIT), then the ways to ADD one, SING first, then the
   two extras as quiet chips. NO VOCALS · SKIP went (NEXT does the same); WORDS went to where you sing */
function voxPage(box) {
  const got = S.vox.map((v, k) => [v, k]).filter(([v]) => v.buf),
    free = S.vox.findIndex(v => !v.buf),
    put = (into, cls, t, sub, fn) => {
      const x = el('button', cls);
      x.append(el('b', '', t));
      if (sub) x.append(el('small', '', sub));
      x.addEventListener('click', fn);
      into.append(x);
      return x;
    };
  if (got.length) {
    const list = el('div', 'vplist');
    got.forEach(([v, k]) => {
      const r = el('div', 'vprow'),
        name = (v.name || 'VOCAL ' + (k + 1)).toUpperCase().slice(0, 18),
        play = el('button', 'vpplay', '▶'),
        mid = el('div', 'vpmid'),
        ed = el('button', 'vpedit', '✎ EDIT');
      play.setAttribute('aria-label', 'Hear ' + name);
      play.addEventListener('click', () => {
        ensureAudio();
        playVox(k, ctx.currentTime + 0.02);
      });
      const top = el('div', 'vptop');
      top.append(el('b', '', name), el('small', '', voxRoleOf(voxRole(k))[1]));
      mid.append(top, voxWave(v.buf));
      ed.addEventListener('click', () => voxSheet(k, 'style'));
      r.append(play, mid, ed);
      list.append(r);
    });
    box.append(list);
    /* all four in: adding would overwrite one without asking, so swapping lives on the vocal itself */
    if (free >= 0) put(box, 'vpsing', '🎙 SING ANOTHER', '', () => boothOpen());
    else box.append(el('p', 'vpfull', 'All four are in. To swap one: EDIT, then TAKE.'));
  } else {
    const h = put(box, 'vpsing hero', '🎙 SING', '', () => boothOpen()),
      st = el('ol', 'vpsteps');
    ['Sing a few rounds over your groove', 'Keep the best one', 'Give your voice a sound'].forEach(t => st.append(el('li', '', t)));
    h.append(st);
  }
  const add = el('div', 'vptwo');
  put(add, 'vpadd wvfile', '📂 FILE', 'from your phone', () => voxLoad(free));
  put(add, 'vpadd wvdig', VOXDIG ? '💿 DIGGING…' : '💿 DIG A VOCAL', 'from old free records', () => voxDig());
  if (free >= 0) box.append(add);
  const ex = el('div', 'vptwo');
  if (got.length) put(ex, 'vpchip', '📍 WHERE THEY PLAY', '', () => voxPlanSheet());
  put(ex, 'vpchip', '📦 SEND TO A SINGER', '', () => vocalPackAsk());
  box.append(ex);
}
/* FILE on the VOCALS step: just files and the library, no recorder on top (v2.138) */
function voxLoad(free) {
  S.voxQuick = null;
  voxSheet(free >= 0 ? free : S.vox.length - 1, 'get');
}
function voxWave(buf) {
  const box = el('span', 'voxwave'),
    d = buf.getChannelData(0),
    per = Math.max(1, Math.floor(d.length / 24));
  let svg = '<svg viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true">';
  for (let i = 0; i < 24; i++) {
    let peak = 0;
    for (let j = i * per; j < Math.min(d.length, (i + 1) * per); j += 16) peak = Math.max(peak, Math.abs(d[j]));
    const h = 3 + 30 * Math.min(1, peak);
    svg +=
      '<rect x="' +
      (i * 5 + 1) +
      '" y="' +
      ((36 - h) / 2).toFixed(1) +
      '" width="3" height="' +
      h.toFixed(1) +
      '" rx="1.5" fill="' +
      (COL.vox || '#e889a8') +
      '" fill-opacity="0.85"/>';
  }
  box.innerHTML = svg + '</svg>';
  return box;
}
function refreshWalkNow() {
  if (S.mode !== 'walk') return;
  readySoon(); /* the next cards, prepared while nobody taps (47j-ready.js) */
  /* UI audit Phase 6 safety: if the step moved off the writer's layer without goStep
     (a mode switch, a song jump), the page mode ends the way closing the sheet did */
  if (S.mineMode && WALK[S.walk.step] !== S.mineMode) {
    try {
      mineClosed();
    } catch (e) {
      quiet(e);
    }
    S.mineMode = null;
  }
  /* the landscape knobs column exists only while the writer is open on a wide screen */
  const wideMine =
    !!S.mineMode &&
    S.mineMode === WALK[S.walk.step] &&
    window.matchMedia &&
    matchMedia('(min-width: 900px) and (orientation: landscape)').matches;
  if (!wideMine && typeof KNOBS_TARGET !== 'undefined') KNOBS_TARGET = null;
  const i = S.walk.step,
    p = WALK[i],
    T =
      p === 'feel' ||
      p === 'sample' ||
      S.mineMode === p ||
      (!!S.wTweak && p !== 'vox' && p !== 'key' && p !== 'pack' && p !== 'bpm' && p !== 'style' && p !== 'mix');
  [...$('#wsteps').children].forEach((b, k) => {
    if (k >= WALK.length) return;
    b.classList.toggle('on', k === i);
    b.classList.toggle('done', k !== i && (k < i || !!S.walk.cur[WALK[k]]));
    b.classList.toggle('stale', k !== i && !!(S.walk.stale && S.walk.stale[WALK[k]])); /* worth a redeal (47d-redeal.js) */
  });
  markSwap();
  markMute(); /* UI audit Phase 5: muted faces grey out */
  bandHead(); /* v1.751 BAND A: this step's player beside the bubble */
  if (typeof pbDrawBar === 'function') pbDrawBar(); /* A/B PATTERNS: the PATTERN B bar, only while pattern B is open */
  {
    const st = $('#wsteps'),
      b = st.children[i];
    if (b) {
      const x = b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2;
      st.scrollTo({ left: Math.max(0, x), behavior: st._seen ? 'smooth' : 'auto' });
      st._seen = 1;
    }
    setTimeout(stepFade, 350);
  }
  if (!$('#wsay').textContent) sgtSay(sgtText || bandHi(p), sgtBtns);
  const col = COL[p] || COL.vox;
  $('#walk').style.setProperty('--c', col);
  /* UI audit Phase 2: the walk carries its step name so step-specific bar rules (SAMPLE IT's
     BACK ⅓ / NEXT ⅔ split) can be written without guessing from the DOM */
  $('#walk').dataset.step = p;
  /* BACK FROM MIX (Wim 2026-12-21: "when you go back from mixer to the sampler the screen is scrambled"): the MIX board
     lives in #wcards with display-setting classes, which beat the hidden attribute — on SAMPLE IT (a knobs screen, so
     #wcards is only hidden, never redrawn) the old board stayed on screen over the sampler. Leaving MIX takes it down. */
  if (p !== 'mix' && $('#wcards').classList.contains('wmix')) {
    $('#wcards').classList.remove('wmix', 'mxboard');
    $('#wcards').textContent = '';
  }
  $('#wcards').hidden = T;
  $('#wknobs').hidden = !T;
  $('#wtweaks').hidden = true;
  if (T) {
    if (S.mineMode === p) {
      /* UI audit Phase 6: the writer draws where the knobs were — same box, same place.
         In a wide landscape the knobs stay beside the writer (the phase's side-by-side):
         two columns in the same box; strip and bar do not move either way. */
      const mk = minePageKey(p) + (wideMine ? '|W' + p + i : '');
      if ($('#wknobs').dataset.k !== mk) {
        const kb = $('#wknobs');
        if (wideMine) {
          kb.classList.add('minerow');
          const colA = el('div', 'minecol'),
            colB = el('div', 'minecol');
          kb.textContent = '';
          kb.append(colA, colB);
          KNOBS_TARGET = colA;
          drawKnobs(p, colA);
          drawMine(p, colB);
        } else {
          kb.classList.remove('minerow');
          drawMine(p);
        }
        kb.dataset.k = mk;
      }
    } else if ($('#wknobs').dataset.k !== p + i) drawKnobs(p);
  } else {
    $('#wknobs').dataset.k = '';
    const box = $('#wcards');
    box.textContent = '';
    box.classList.remove('wmix', 'mxboard', 'voxpage', 'three');
    if (p === 'mix') {
      box.classList.add('wmix');
      mixBoard(box, { redraw: () => refreshWalk() });
    } else if (p === 'vox') {
      box.classList.add('voxpage');
      voxPage(box);
    } else {
      if (!S.walk.cards[p]) S.walk.cards[p] = dealFor(p);
      if (p === 'key' && !S.walk.cards.key.some(c => c.own)) S.walk.cards.key.push(ownKeyCard());
      /* A/B PATTERNS (from the Stage 1 test drive, 2026-12-22): in pattern B the hand is
         still A's deal, and the outline test below compares B's current card against it —
         a verse card born with the pattern was never in any hand, so no card wore the
         outline and the page seemed to have no pick. Like the key step's own card above,
         the live pattern's card joins the hand when it is missing, so B's pick is
         marked too. It takes the fourth seat, where NEW CARDS keeps your pick as well: a fifth
         card made all the others small (Wim, 2026-12-22). The hand is B's own (pbEnter). */
      if (
        PL.includes(p) &&
        typeof pbCtx === 'function' &&
        pbCtx() === 'B' &&
        S.walk.cur[p] &&
        !S.walk.cards[p].some(c => {
          const cur = S.walk.cur[p];
          return cur.mine ? c.mine && c.mn === cur.mn : !c.mine && c.title === cur.title && c.sub === cur.sub && c.rs === cur.rs;
        })
      )
        S.walk.cards[p].splice(3, 1, S.walk.cur[p]);
      /* v1.855 card faces read dispName (no database numbers) — unless two cards in THIS deal
         would read the same without their numbers; telling the deal apart wins, they keep them */
      const dispTitles = S.walk.cards[p].map(c => dispName(c.title)),
        faceTitle = c => {
          const d = dispName(c.title);
          return dispTitles.filter(t => t === d).length > 1 ? c.title : d;
        };
      const off = PL.includes(p) && S.players[p] && S.players[p].mute;
      const waits = S.playing && S.qCard && S.qCard.p === p && S.walk.cards[p].includes(S.qCard); /* the card you tapped is the picked one at once; the old one plays out the bar */
      S.walk.cards[p].forEach(c => {
        const cur = S.walk.cur[p],
          on = waits ? S.qCard === c : c.mine
            ? !!(S.players[p].spec && S.players[p].spec.ownN === c.mn && !off)
            : p === 'style' && typeof styleNow === 'function' && styleNow() /* v1.898 UI pass A6: the groove's own world is lit */
              ? styleNow().w === c.w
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
        if (fromBass(c) && !c.f.fromHook) {
          b.classList.add('frombass');
          b.title = 'Made from your bassline';
          b.append(bassBadge());
        }
        if (PL.includes(p)) b.classList.add('dealt');
        b.append(
          el('b', '', (c.fav ? '★ ' : '') + faceTitle(c)),
          el(
            'small',
            '',
            (p === 'bpm' || p === 'style') && c.short
              ? p === 'style'
                ? c.short /* the line under the title is the description only */
                : c.short
              : S.qCard === c && S.playing
                ? 'Starts on the next bar'
                : cardSay(c, on)
          ),
          p === 'style'
            ? stylePrev(c)
            : p === 'bpm'
              ? el('span')
              : p === 'key'
                ? c._pv || (c._pv = keyPrev(c))
                : p === 'pack'
                  ? c._pv || (c._pv = packPrev(c))
                  : c._pv || (c._pv = preview(c))
        );
        /* v1.187 the picked card gets a gold bar (the same action as tapping it again).
           UI audit Phase 5 (2026-12-21): the bar says › TWEAK — EDIT reads as the note
           writer, while this tap opens the knobs. It is prepended in the DOM (its seat is
           absolute, so nothing moves) so the card's text starts with it and Sgt. Groove's
           hint can name the bar. */
        if ((on || S.qCard === c) && p !== 'key' && p !== 'pack' && p !== 'bpm' && p !== 'style')
          b.prepend(el('em', 'wtap wtapbig', '› TWEAK'));
        /* the playing card wears a gold dot when the player has tweaked it
           away from the card as dealt — the same dot as on the tweak tabs */
        if (on && PL.includes(p) && typeof partTweaked === 'function' && partTweaked(p))
          b.append(el('span', 'wtweakdot', '●'));
        /* v1.429 waiting for the next bar: a beat countdown (qCount in 60-ui.js) */
        if (S.qCard === c && S.playing)
          b.append(el('em', 'wcount', 'IN ' + (4 - Math.floor((((S.ui && S.ui.v) || 0) % 16) / 4))));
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
        box.append(mineCard(p, true)); /* LIBRARY: every card, by type */
        if (mineCanWrite(p)) box.append(mineCard(p));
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
                ? 'muted · tap to hear'
                : 'silent chords'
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
          /* v1.815 CHORDS MUTE takes NONE's place (left), MINE stays bottom right like on every other step */
          box.insertBefore(km, box.querySelector('.wmine'));
        }
        box.classList.toggle('three', box.querySelectorAll('.wnone, .wmine:not(.wdum)').length === 3);
      }
    }
  }
  /* v0.165: three ways to change things: DEAL AGAIN, SURPRISE ME, UNDO (IMPROVISE, A/B and MORPH are gone) */
  $('#wimp').hidden = true;
  $('#wab').hidden = true;
  /* UI audit Phase 5 (2026-12-21): UNDO also on the cards pages, not only the tweak page —
     a card pick is the change you most want back. Same parts as the tweak page (feel/sample
     have no part history); the other steps have nothing to undo */
  $('#wundo').hidden = (!T && !PL.includes(p)) || p === 'feel' || p === 'sample';
  $('#wedit').hidden = !MINE_W[p] || !T;
  $('#wedit').classList.add('big');
  /* WRITE explains itself, the way FIT used to: the destination is the point */
  /* UI audit Phase 4: the line under WRITE is gone — WRITE is clear on its own */
  $('#wedit').innerHTML = '<b>✏ WRITE</b>';
  /* the chords have their keypad like everyone (2026-12-23): their WRITE is live */
  $('#wplayb').hidden = true;
  S.wPlay = false;
  $('#wdeal').hidden = p === 'vox' || p === 'bpm' || p === 'style' || p === 'mix' || T;
  $('#wdice').hidden = !PL.includes(p);
  $('#wdrummer').hidden = p !== 'drums' || !!T;
  if (p === 'drums') $('#wdrummer').textContent = 'DRUMMER: ' + ((drummer() || {}).n || 'OWN');
  {
    /* v1.1 BASS FOLLOWS CHORDS on the BASS and CHORDS card screens. v1.490 (handoff): on BASS only once chords are picked (before that
       there is nothing to follow); on CHORDS always, where you pick them */ const fb = $('#wfollow'),
      fo = S.bassFollow !== false;
    fb.hidden = !(p === 'bass' && chordsPicked() && !T); /* 2026-12-23: the bass comes after the chords now, so its button lives on its own step */
    {
      /* ONE HARMONY PLACE (Wim 2026-12-23): key, scale and chords on the chords step */
      const kb = $('#wkey');
      kb.hidden = !(p === 'keys' && !T);
      kb.textContent = 'KEY: ' + keyLabel();
    }
    fb.textContent = fo ? 'BASS ⇅ RIDES' : 'BASS STAYS'; /* one follow vocabulary (UI audit Phase 1): STAYS / ⇅ RIDES */
    fb.classList.toggle('on', !fo); /* gold = changed by you: following the chords is the default */
    /* the same for the guitar: follows, holds one chord, or doubles the bass */ const gb = $('#wgfollow'),
      gm = S.gtrDbl ? 'dbl' : gtrFollows() ? 'fol' : 'hold';
    gb.hidden = !(p === 'chank' && !T);
    gb.textContent =
      gm === 'dbl' ? 'DOUBLES BASS' : gm === 'fol' ? 'GUITAR ⇅ RIDES' : 'GUITAR STAYS';
    gb.classList.toggle('on', gm !== 'fol'); /* gold = changed by you, as the bass's */
  }
  {
    /* FIT TO BASS button removed (Wim, 2026-12-14): measured on 20 dealt
       grooves, GENTLE moved 0 notes — the dealer + rub repair + reshape
       already deal hooks that fit, and TIGHT was a re-take wearing a
       repair's clothes. fitToBassPat stays in the engine for the TODAY
       auditions; a saved groove with fitAmt keeps its fitted pattern. */
    const lb = $('#wloop');
    lb.hidden = p !== 'lead' || !!T;
    lb.textContent = 'LOOP: ' + (S.loop8 ? '8 BARS' : '4 BARS'); /* one short button (2026-12-23); the hint and the Sergeant say what 8 bars do */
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
  $('#wback').disabled = p === 'style' ? !STYLE_UNDO.length : i === 0 && !T;
  if (p === 'style') $('#wback').textContent = 'UNDO'; /* no step before this one: BACK's seat takes this step's own UNDO */
  {
    const inst = p === 'style' && !STYLE_UNDO.length && canInstall();
    $('#wback').classList.toggle('winst', inst);
    if (inst) {
      $('#wback').disabled = false;
      $('#wback').textContent = '⬇ INSTALL AS AN APP';
    }
  }
  {
    const nx = $('#wnext');
    nx.textContent = '';
    if (walkEnd(i)) {
      if (pbCtx() === 'B' || SONG_RET) nx.append(el('span', 'nxp', 'DONE · '), 'TO SONG ▸');
      else nx.textContent = 'FINISH ▸';
    } else {
      nx.append('NEXT', el('span', 'nxp', ': ' + WLABEL[WALK[i + 1]]), ' ▸');
    }
  }
  /* UI audit Phase 6: ONE bottom bar — in the writer it reads UNDO · SOLO · TOOLS · KNOBS ·
     NEXT ▸ and sits exactly where the tweak page's bar sits (the same #wbot, the same rows).
     REDO, MAGIC and DICE live under TOOLS, in the writers' own sheets. KNOBS is the WRITE
     slot relabelled; its click runs the writer's DONE path (see buildWalk's #wedit). */
  if (S.mineMode === p) {
    const MB = typeof MINE_BAR !== 'undefined' ? MINE_BAR : null;
    $('#wundo').hidden = !(MB && MB.undo);
    $('#wmtools').hidden = !(MB && MB.tools);
    if (MB && MB.tools) $('#wmtools').textContent = MB.toolsLabel || 'TOOLS';
    const we = $('#wedit');
    we.hidden = false;
    we.disabled = false;
    we.classList.remove('dimslot');
    we.innerHTML = '<b>◂ KNOBS</b>'; /* one page back, in the seat where the tweak page has ◂ CARDS */
    $('#wdice').hidden = !PL.includes(p);
    $('#wdeal').hidden = true;
    $('#wfollow').hidden = true;
    $('#wgfollow').hidden = true;
    $('#wkey').hidden = true;
    $('#wloop').hidden = true;
    $('#wdrummer').hidden = true;
    $('#wback').hidden = true;
    $('#walk').dataset.mine = p;
  } else {
    $('#wmtools').hidden = true;
    $('#wback').hidden = false;
    delete $('#walk').dataset.mine;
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
    wid = typeof worldId === 'function' ? worldId() : null;
  let WS = WORLD_SCALES[wid];
  if (SCALEW_OLD) {
    if (WS) W.forEach(x => (x[1] = 0.75 * (WS[x[0]] || 0) + 0.25 * x[1]));
  } else {
    /* SCALE DEAL stage 2: the one table (46a-cards.js, SCALE_W): the STYLE card's world first, else the pack's world.
       Harmonic minor and phrygian weigh 0 here: never dealt, still pills */
    WS = scaleWeights(SCALE_W[S.world] ? S.world : wid); /* the keep-your-scale and sunny-card rules below read it too */
    W.forEach(x => (x[1] = WS[x[0]] || 0));
  }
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
    const sc = out.length === 0 && !used.size && (!WS || (WS[S.scale] || 0) >= 20) ? S.scale : pickSc(),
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
  if (
    !out.some(c => c.scale === 'ionian' || c.scale === 'mixolydian') &&
    (!WS || WS.ionian + WS.mixolydian >= 20 || Math.random() < 0.25)
  ) {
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
let sndSoloBySheet = false,
  sndSoloPrev = null;
function sndSheet(p, all, back) {
  sheet(b => {
    b.classList.add('sndbox');
    b.append(el('h2', '', 'SOUND · ' + (WLABEL[p] || p).toUpperCase()));
    const L = SOUNDS[p];
    const choose = id => {
      const n = (L.find(q => q[0] === id) || [0, (HOOK2[id] || {}).n || id])[1]; /* a BANK B sound is not in SOUNDS */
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
      sndSheet(p, all, back);
    };
    /* SOUND BANKS stage 4 (2026-12-20): a layer with a bank shows it like a synth's patch bank: the groups by role on
       top (8 at most), the chosen group's 8 slots below, each with its address (A-2-1); a free slot is a dim dash. No
       scrolling: at most 8 + 8 buttons. Drums and percussion keep the plain list. */
    /* stage 5: the hook has a second bank, BANK B (LOAD BANK, 56c-load-bank.js): your own loaded patches, never dealt */
    sndSheet.bk = sndSheet.bk || {};
    const useB = p === 'lead' && sndSheet.bk.lead === 'B' && typeof BANKS !== 'undefined' && BANKS.hookB,
      bank = typeof BANKS !== 'undefined' && (useB ? BANKS.hookB : BANKS[p === 'lead' ? 'hook' : p]),
      bid = k => (k && p !== 'lead' ? k.slice(p.length + 1) : k),
      bl = useB ? 'B' : 'A';
    let g, bRow = null;
    if (p === 'lead' && typeof BANKS !== 'undefined' && BANKS.hookB) {
      const sw = el('div', 'sndbanks');
      ['A', 'B'].forEach(x => {
        const t = btn('BANK ' + x + (x === 'B' ? ' · YOURS' : ''), () => {
          sndSheet.bk.lead = x;
          if (sndSheet.grp) delete sndSheet.grp.lead;
          sndSheet(p, all, back);
        });
        if (x === bl) t.classList.add('on');
        sw.append(t);
      });
      b.append(sw);
      if (useB) {
        const inp = el('input');
        inp.type = 'file';
        inp.multiple = true;
        inp.accept = '.pjunoxl,.pref,.xml';
        inp.style.display = 'none';
        inp.onchange = async () => {
          const n = await bankBLoadFiles([...inp.files]);
          sgtSay(n ? n + ' patch' + (n > 1 ? 'es' : '') + ' in your bank. Tap one to hear it.' : 'No TAL-U-NO-LX presets in those files.');
          sndSheet(p, all, back);
        };
        bRow = row(
          btn('LOAD FILES ▸', () => inp.click()),
          btn('CLEAR BANK B', () => {
            if (!bankB.order.length || !confirm('Empty BANK B? Grooves that use one of its sounds get the default hook sound.')) return;
            bankBClear();
            sndSheet(p, all, back);
          })
        );
        bRow.append(inp);
      }
    }
    if (bank) {
      const cur = sndId(p),
        hi = bank.findIndex(gr => gr[1].some(k => bid(k) === cur)),
        home = Math.max(0, hi);
      sndSheet.grp = sndSheet.grp || {};
      if (sndSheet.grp[p] == null || sndSheet.grp[p] >= bank.length) sndSheet.grp[p] = home;
      const gi = sndSheet.grp[p],
        tabs = el('div', 'sndgroups');
      bank.forEach((gr, i) => {
        const t = btn(gr[0] + (i === hi ? ' •' : ''), () => {
          sndSheet.grp[p] = i;
          sndSheet(p, all, back);
        });
        if (i === gi) t.classList.add('on');
        tabs.append(t);
      });
      g = el('div', 'sndgrid sndbank');
      bank[gi][1].forEach((k, n) => {
        const id = bid(k),
          adr = bl + '-' + (gi + 1) + '-' + (n + 1);
        if (!id) {
          const x = btn('—', () => {});
          x.disabled = true;
          x.classList.add('free');
          g.append(x);
          return;
        }
        const x = btn('', () => choose(id));
        x.append(el('span', 'sndn', SND[k] ? SND[k].n || (SND[k].v || {}).n || id : id));
        x.title = adr;
        if (id === cur) x.classList.add('on');
        g.append(x);
      });
      b.append(tabs);
    } else g = pickRow('sndgrid', L, sndId(p), choose);
    /* hear it alone: Sgt. Groove says "with the band, not alone" — but
       isolating a sound is how you tell sounds apart (Wim caught the arp
       bug exactly that way), so the choice belongs to the player */
    const alone = S.walkSolo === p,
      ab = btn(alone ? '✓ HEARING IT ALONE' : 'HEAR IT ALONE', () => {
        if (S.walkSolo === p && sndSoloBySheet) {
          S.walkSolo = sndSoloPrev;
          sndSoloBySheet = false;
        } else if (S.walkSolo === p) S.walkSolo = null;
        else {
          sndSoloPrev = S.walkSolo;
          S.walkSolo = p;
          sndSoloBySheet = true;
        }
        if (!S.playing) start();
        sndSheet(p, all, back);
      });
    if (alone) ab.classList.add('on');
    /* v1.833 one place for the drum sound (the panel review: SOUND ▾ and KIT SOUND ▸ were two
       sound buttons side by side): the kit's tone / snap / decay sheet opens from here */
    /* v1.838 it takes the free cell at the end of the grid (Wim: "there's room for 1 more button") */
    if (p === 'drums' && typeof kitSoundSheet === 'function') {
      const kb = btn('SHAPE THE KIT ▸', () => {
        ensureAudio();
        kitSoundSheet();
      });
      kb.classList.add('sndkit');
      g.append(kb);
    }
    const kitRow = '';
    b.append(g, bRow || el('p', 'minehint', 'Tap a sound to hear it in your groove.'), kitRow);
    b.append(
      row(
        ab,
        btn(
          'DONE',
          () => {
            if (sndSoloBySheet) {
              S.walkSolo = sndSoloPrev;
              sndSoloBySheet = false;
            }
            if (back) {
              back();
              return;
            }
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
  [
    'LINES',
    [
      'soar',
      'octanswer',
      'highhold',
      'onenote',
      'trill',
      'sigh',
      'seesaw',
      'creep',
      'octlift',
      'chromup',
      'octwalk',
      'line',
      'held',
      'pedal',
      'answer',
      'counter',
      'countermel',
      'climb',
      'descend',
      'discooct',
      'octpulse',
      'runs',
      'phraseruns'
    ]
  ],
  [
    'MOVING',
    [
      'trem',
      'tremrise',
      'tremgate',
      'ost',
      'fastost',
      'slowost',
      'pizzost',
      'falls',
      'offfalls',
      'rain',
      'strarp',
      'unison'
    ]
  ],
  /* v1.762 the conversational cards were dealt but could not be picked: they had no group in this sheet */
  [
    'CONVERSATIONS',
    [
      'violinrise',
      'celloanswer',
      'offentry',
      'contrary',
      'loftstab',
      'salsoul',
      'mutant',
      'chopped',
      'longfirst',
      'borrowed',
      'answerfall',
      'tremanswer'
    ]
  ]
];
/* cards-out-of-code phase 3: STR_TAKES spreads STR_CONV, which is data
   now — the set is built by deriveStrTakes() inside loadData(), behind
   the boot barrier (the phase-2 step-1 pattern). Its readers are
   tweak-screen functions, all post-boot. */
let STR_TAKES = null;
function deriveStrTakes() {
  STR_TAKES = new Set([
    'line',
    'held',
    'answer',
    'counter',
    'climb',
    'descend',
    'ost',
    'fastost',
    'slowost',
    ...STR_CONV
  ]);
}
function strStyleNow() {
  const P = S.players.hstr;
  if (!P || !P.spec || P.spec.ownEv) return null;
  const k = kn('hstr', 'style', null);
  if (k != null) return strByK(k);
  return P.spec.style || null;
}
/* ONE SCREEN FOR THE LONG LISTS (2026-12-23, Wim): 62 string styles, 36 strums and up to 33 chord rhythms scrolled on his phone. Pick a
   group, then from a short list, the way the sounds work. The groups follow what the patterns play, not their names. The sheet
   opens on the group of what plays now (a dot marks it) and stays on yours while you try.
   groups = [[name, [{ n, on, v (the 16 small bars), tap }]]]; gi = the open group, null = the playing one */
function groupSheet(title, hint, groups, gi, again) {
  groups = groups.filter(g => g[1].length);
  const home = groups.findIndex(g => g[1].some(x => x.on)),
    at = gi != null && groups[gi] ? gi : Math.max(0, home);
  sheet(b => {
    b.classList.add('rhybox', 'grpbox');
    b.append(el('h2', '', title), el('p', 'minehint', hint));
    const tabs = el('div', 'sndgroups');
    groups.forEach(([name], i) => {
      const t = btn(name + (i === home ? ' •' : ''), () => again(i));
      if (i === at) t.classList.add('on');
      tabs.append(t);
    });
    const g = el('div', 'rhygrid');
    g.dataset.grp = groups[at][0];
    groups[at][1].forEach(o => {
      const x = el('button', o.on ? 'on' : '');
      x.append(el('b', '', o.n));
      if (o.v) {
        const v = el('span', 'rhyv');
        o.v.forEach(c => v.append(el('i', c)));
        x.append(v);
      }
      x.addEventListener('click', () => {
        ensureAudio();
        o.tap();
        dirty();
        if (!S.playing) start();
        saveSoon();
        again(at);
      });
      g.append(x);
    });
    b.append(
      tabs,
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
/* the picker's own groups: STR_GROUPS above also weighs the deal (strBaseW), so it stays as it is */
const STR_FAMS = [
  ['SWELLS', ['swell', 'bloom', 'susrep', 'swellhit', 'swelldrop', 'callswell', 'glidepad']],
  ['STABS + HITS', ['stab', 'twostabs', 'offbeat', 'pushed', 'dotted', 'clave', 'quarter', 'roll', 'loftstab', 'salsoul', 'offentry']],
  ['HELD NOTES', ['onenote', 'highhold', 'held', 'longfirst', 'octlift', 'trill', 'sigh', 'seesaw', 'creep']],
  ['RUNS + RISES', ['runs', 'phraseruns', 'climb', 'violinrise', 'chromup', 'soar', 'octwalk']],
  [
    'ANSWERS + MELODIES',
    ['answer', 'octanswer', 'celloanswer', 'tremanswer', 'line', 'counter', 'countermel', 'contrary', 'unison', 'pedal', 'mutant', 'chopped', 'borrowed']
  ],
  ['PULSES + TREMOLO', ['discooct', 'octpulse', 'ost', 'fastost', 'slowost', 'pizzost', 'strarp', 'trem', 'tremrise', 'tremgate']],
  ['FALLS', ['falls', 'offfalls', 'rain', 'descend', 'answerfall']]
];
function strStyleSheet(gi) {
  const cur = strStyleNow();
  groupSheet(
    'ANSWER STYLE',
    'Same sound: only what the answer plays changes.',
    STR_FAMS.map(([name, list]) => [
      name,
      list.map(st => ({
        n: STR_NAMES[st].toUpperCase(),
        on: st === cur,
        tap: () => {
          const P = S.players.hstr;
          pushHist('hstr');
          if (S.kn && S.kn.hstr) delete S.kn.hstr.style;
          P.spec = { style: st };
          P.mor = null;
          P.kept = false;
          dropCache('hstr');
          regen('hstr');
        }
      }))
    ]),
    gi,
    strStyleSheet
  );
}
/* the strums by how the hand plays them (GTR_LIB indices): a ringing chord between steady mutes, a few short stabs with air,
   chords left ringing, mostly dead strings, one string at a time */
const STRUM_FAMS = [
  ['CHOPS', [0, 26, 7, 33, 9, 27, 28, 29]],
  ['STABS', [3, 4, 11, 12, 13, 20, 24, 25, 34]],
  ['RINGING', [1, 5, 8, 15, 16, 19, 22, 30]],
  ['SCRATCH + MUTED', [2, 6, 23, 10, 18, 32, 35]],
  ['SINGLE NOTES', [14, 17, 31, 21]]
];
function strumSheet(gi) {
  const P = S.players.chank,
    cur = P.spec && P.spec.g != null && !P.spec.own && P.spec.line == null ? P.spec.g % GTR_LIB.length : -1,
    seen = STRUM_FAMS.flatMap(f => f[1]),
    item = i => ({
      n: GTR_NAMES[i] || 'STRUM ' + (i + 1),
      on: i === cur,
      v: [...Array(16).keys()].map(s => {
        const k = GTR_LIB[i][s % GTR_LIB[i].length];
        return k === 'R' || k === 'r' ? 'h' : k && k !== '.' ? 'hl' : '';
      }),
      tap: () => {
        pushHist('chank');
        P.spec = { g: i };
        P.mor = null;
        P.kept = false;
        dropCache('chank');
        regen('chank');
      }
    });
  groupSheet(
    'STRUM',
    'Same chords, same sound: only the strum changes.',
    [...STRUM_FAMS.map(([n, l]) => [n, l.filter(i => GTR_LIB[i]).map(item)]), ['MORE', GTR_LIB.map((_, i) => i).filter(i => !seen.includes(i)).map(item)]],
    gi,
    strumSheet
  );
}
/* REAL NAMES for the chord rhythms (UI audit Phase 1, 2026-12-21): the old sheet numbered the
   pick order inside a class (SYNCOPATED 1–9, BUSY 1–4, STABS 1) — a name that meant nothing and
   moved when the list changed. Now the name describes the rhythm itself: where the hits land in
   the bar (ONE / TWO / THREE / FOUR are the beats, AND is the off-beat eighth, E and A the
   sixteenths around a beat; 9 = hard hit, 7 = soft). The table is keyed by the first bar's hit
   steps + accents, so the same rhythm keeps the same name in every family. Patterns longer than
   a bar whose bars differ are the four-bar comping rhythms: first bar's name + ' · 4 BARS'.
   A pattern with no entry falls back to a plain description of its shape — never a number.
   When the library grows, add the new rhythm's name here. */
const RHY_NAMES = {
  '14|H': 'LATE AND',
  '0,12|HH': 'ONE AND FOUR',
  '0,6|Hs': 'ONE + SOFT AND',
  '0,6|HH': 'ONE + AND OF TWO',
  '2,10|HH': 'TWO ANDS',
  '5,13|HH': 'E STABS',
  '6,14|HH': 'LATE ANDS',
  '0,10,13|HHH': 'ONE + LATE PAIR',
  '0,6,10|HsH': 'ONE + TWO ANDS',
  '0,6,10|HHH': 'ONE + AND OF THREE',
  '0,6,14|HHH': 'ONE + LATE ANDS',
  '2,8,10|HHH': 'AND, THREE, AND',
  '4,12,14|HHH': 'TWO + FOUR + AND',
  '0,6,10,14|HHHs': 'ONE + EVERY AND',
  '2,5,10,13|HsHs': 'AND THEN E',
  '2,5,10,13|HHHH': 'AND THEN E',
  '2,6,10,14|HHHH': 'PUSH ON THE AND',
  '2,6,10,14|sHsH': 'SOFT PUSH ON THE AND',
  '2,6,9,12|HHsH': 'PUSH, PUSH, FOUR',
  '3,6,11,15|HHHH': 'DOTTED LATE',
  '0,3,6,10,13|HHHHH': 'DOTTED PAIRS',
  '0,4,7,10,14|HHHHH': 'TWO BEATS + ANDS',
  '2,5,8,11,15|HHHHH': 'TRIPLET WALK',
  '0,2,6,8,10,14|HHHHHH': 'BEATS AND ANDS',
  '0,3,6,8,10,13|HsHsHs': 'DOTTED BOUNCE',
  '1,3,6,9,11,14|HHHHHH': 'OFFBEAT WEAVE',
  '2,3,6,10,11,14|HHHHHH': 'ANDS WITH DOUBLES',
  '2,4,7,10,12,14|HsHHsH': 'WEAVE ANDS',
  '2,4,8,10,14,15|HHHHHH': 'ANDS + LATE PAIR',
  '2,5,6,10,13,14|HHHHHH': 'AND-E WEAVE',
  '0,2,4,7,8,10,12,15|HHHHHHHH': 'RUNNING EIGHTHS',
  '1,2,5,7,9,10,13,15|HHHHHHHH': 'OFFBEAT RUN',
  '1,3,4,6,9,11,12,14|HsHHHsHH': 'CROSSED WEAVE',
  '0,2,5,6,8,10,13,14,15|HsHsHsHsH': 'FULL WEAVE',
  /* first bars that only occur in the four-bar comping patterns */
  '2,8|HH': 'AND OF ONE + THREE',
  '6,9|Hs': 'AND + E',
  '0,3,10|HHH': 'ONE + A + AND',
  '0,6,11|HHH': 'ONE + AND + A',
  '0,7,10|HHH': 'ONE + A OF TWO + AND',
  '2,10,12|HHH': 'ANDS + FOUR',
  '2,10,13|HHH': 'ANDS + E OF FOUR',
  '2,5,11|HHH': 'AND-E-A',
  '2,6,13|HHH': 'TWO ANDS + E',
  '3,6,12|HHH': 'A + AND + FOUR',
  '3,6,14|HHH': 'A + TWO ANDS',
  '6,10,13|HHs': 'ANDS + SOFT E',
  '0,3,6,10|HHHH': 'DOTTED + AND',
  '0,3,8,11|HHHH': 'DOTTED THREE',
  '2,5,9,12|HHHH': 'AND, E, FOUR',
  '2,5,7,12|HsHH': 'AND E A FOUR',
  '3,5,8,14|HsHH': 'LATE START',
  '0,2,6,8,10|HsHsH': 'ONE + ANDS + THREE',
  '0,3,6,12,14|HsHHs': 'DOTTED + FOUR + AND',
  '0,4,6,10,12|HHHHH': 'TWO, ANDS, FOUR'
};
function rhyName(L) {
  const b = L.slice(0, 16),
    h = [...b].map((c, s) => (c !== '.' ? s : -1)).filter(s => s >= 0),
    sig = h.join(',') + '|' + h.map(s => (b[s] === '9' ? 'H' : 's')).join('');
  let n = RHY_NAMES[sig];
  if (!n) {
    if (h.length <= 2) n = 'SPARSE STABS';
    else if (h.every(s => s % 4 === 2)) n = 'ON THE ANDS';
    else if (h.length >= 7) n = 'FULL BAR';
    else if (h.some(s => s % 2 === 1)) n = 'SYNCOPATED';
    else n = 'STABS';
  }
  const varies = L.length > 16 && [1, 2, 3].some(i => L.slice(i * 16, i * 16 + 16) !== b);
  return varies ? n + ' · 4 BARS' : n;
}
function rhythmSheet(gi) {
  const lib0 = KEYS_LIB[keysKind()] || KEYS_LIB.piano,
    lib = keysAll(keysKind()),
    P = S.players.keys,
    pl = P.spec && !P.spec.heldN && !P.spec.own && P.spec.l != null ? P.spec.l : -1,
    cur = pl < 0 ? -1 : lib.indexOf(keysRhy(keysKind(), pl)),
    set = f => () => {
      pushHist('keys');
      f();
      P.mor = null;
      P.kept = false;
      dropCache('keys');
      regen('keys');
    },
    item = (L, i) => ({
      n: rhyName(L).replace(' · 4 BARS', ''),
      on: i === cur,
      four: L.length > 16,
      v: [...Array(16).keys()].map(s => (L[s] && L[s] !== '.' ? 'h' : '')),
      tap: set(() => {
        P.spec = { ...(P.spec || {}), l: i < lib0.length ? i : 3000 + i };
        delete P.spec.own;
        delete P.spec.ownN;
        delete P.spec.ownLen;
        delete P.spec.heldN;
      })
    }),
    heldItem = h => ({
      n: h.n,
      on: !!P.spec && P.spec.heldN === h.n,
      /* only held chords, or stabs among them: a stab is a hit no length was written for */
      stabs: [...h.own].some((c, s) => c !== '.' && !h.len.some(([a]) => a === s)),
      v: [...Array(16).keys()].map(s => (h.own[s] !== '.' ? 'h' : h.len.some(([a, l]) => s > a && s < a + l) ? 'hl' : '')),
      tap: set(() => {
        P.spec = { ...(P.spec || {}), own: h.own, ownLen: h.len, heldN: h.n };
        delete P.spec.ownN;
      })
    }),
    all = lib.map(item),
    held = KEYS_HELD.map(heldItem);
  groupSheet(
    'CHORD RHYTHM',
    'Same chords, same sound: only the rhythm changes.',
    [
      ['SHORT STABS', all.filter(x => !x.four)],
      ['HELD', held.filter(x => !x.stabs)],
      ['STAB + HOLD', held.filter(x => x.stabs)],
      ['4-BAR PATTERNS', all.filter(x => x.four)]
    ],
    gi,
    rhythmSheet
  );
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
      const was = S.scale;
      pickKey(c);
      if (was !== sc) {
        PL.forEach(q => dropCache(q));
        scaleFitSay(scaleFitSlots());
      }
      keyOwnSheet(c);
    };
    b.append(el('h2', '', 'MY OWN KEY'), el('p', 'minehint', 'Tap a note, then a scale. You hear it right away.'));
    const ng = pickRow(
      'konotes',
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(k => [k, nnFor(k, k, c.scale)]),
      c.key,
      k => set(k, c.scale)
    );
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
    t0 = ctx ? ctx.currentTime + 0.05 : 0 /* no audio (Node, NOTE_ONLY): a silent pick needs no clock */,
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
/* UI audit Phase 6: rotating into or out of the wide landscape layout re-seats the
   writer page (the redraw key no longer matches, so the next refresh rebuilds it
   in the new shape — columns beside each other, or the writer alone) */
if (window.matchMedia) {
  const mqWideP6 = matchMedia('(min-width: 900px) and (orientation: landscape)');
  const onWideFlipP6 = () => {
    const kb = $('#wknobs');
    if (kb) kb.dataset.k = '';
    if (S.mineMode) refreshWalk();
  };
  if (mqWideP6.addEventListener) mqWideP6.addEventListener('change', onWideFlipP6);
  else if (mqWideP6.addListener) mqWideP6.addListener(onWideFlipP6);
}
