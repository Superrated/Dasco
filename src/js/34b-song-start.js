/* ---------- v1.485 THE WAY INTO A SONG (Wim): SONG starts on two full-screen tabs before ARRANGE and MIX. PACK: one of 4 song packs that
   fit your groove (with the song's shape on each card). MOMENTS: the pack's big moments in three strengths each (variations of the pack,
   its own dials). A tap picks it and plays it in your song, so you choose by ear. LENGTH sets
   the song's length. ---------- */

/* the 4 packs: your STYLE's own first, then the packs of the same era, then any */
function songPackChoices() {
  const st = typeof styleNow === 'function' ? styleNow() : null,
    L = (S.dark ? DARK_PACKS.map(p => p.id) : (st && st.packs) || []).filter(id => PACK_BY[id]);
  const era = L.length ? PACK_ERA[L[0]] : S.era || 'disco';
  PACKS.forEach(p => L.length < 4 && p.era === era && !L.includes(p.id) && L.push(p.id));
  PACKS.forEach(p => L.length < 4 && !L.includes(p.id) && L.push(p.id));
  const out = L.slice(0, 4);
  /* Honesty II: the selected pack is always one of the four shown (outlined),
     never an invisible selection you can audition but not see */
  if (S.pack && PACK_BY[S.pack] && !out.includes(S.pack)) out[3] = S.pack;
  return out;
}
/* v1.762+ CONFLICTS 22 (Wim's call, 2026-12-13): the MOMENTS dial UI that was planned here
   (SONG_MV / songSet / songMvHear / songMvOwn) was defined but never called — deleted, not
   wired up. The PK_KN dials themselves stay internal at pack/default values (31-packs.js). */
const BRK_NAME = {
  discoBreak: 'drums, congas + bass',
  sequencer: 'the sequencer alone',
  beatless: 'no beat, chords + strings',
  chordsOnly: 'chords alone',
  percBass: 'congas + bass',
  congaBreak: 'congas alone',
  drumBreak: 'the drummer alone',
  bassAlone: 'the bass alone',
  filterLoop: 'the loop behind a filter',
  hookBreak: 'congas, chords + hook',
  melody: 'chords + hook',
  topsOnly: 'hats + congas'
};
/* v1.485 Wim: full-screen tabs, like the groove's layers: PACK and LENGTH are the first two SONG tabs (before ARRANGE and MIX) */
function songStartSheet(step) {
  ensureAudio();
  /* UI audit Phase 5 (2026-12-21): LENGTH no longer bounces to the pack picker without a
     pack — it shows the lengths with the default pack (packInUse) */
  if (typeof closeSheet === 'function' && $('#sheet') && !$('#sheet').hidden) closeSheet();
  S.songView = step === 2 ? 'mom' : 'pack';
  if (S.mode !== 'track') enterTrack();
  songTabsUI();
  saveSoon();
}
function songStartDraw(b, step) {
  b.classList.add('ssv');
  const redraw = () => songViewDraw();
  if (step !== 2) {
    /* v1.818 with a pack picked the pack bar on top names it (the same bar on every song tab), so the big title steps aside */
    if (S.pack) b.append(el('p', 'sssay', 'Tap a pack: you hear its first drop on your groove.'));
    else b.append(el('h2', '', 'PICK A SONG PACK'), el('p', 'sssay', 'Tap one: you hear its first drop on your groove.'));
    const g = el('div', 'ssgrid');
    songPackChoices().forEach(id => {
      const p = PACK_BY[id],
        x = el('button', 'sscard' + (S.pack === id ? ' on' : '') + (PKHEAR && PKHEAR.id === id ? ' hear' : ''));
      x.append(el('b', '', (PKHEAR && PKHEAR.id === id ? '■ ' : '▶ ') + p.n), el('small', '', p.d));
      /* v1.485 Wim: the song's shape on the card, as the old PACK cards had it (packPrev) */
      try {
        x.append(packPrev({ pk: id }));
      } catch (e) {
        quiet(e);
      }
      x.addEventListener('click', () => {
        const again = PKHEAR && PKHEAR.id === id;
        packHearStop();
        if (S.pack !== id) {
          hearMovesStop();
          if (S.playing) stop();
          setPack(id, true); /* a tap on a pack: pump, swing and era — never the tempo */
          S.selAt = null;
        }
        saveSoon();
        if (!again) packHear(id, redraw); /* its first drop, on your groove (34c-tile-hands.js) */
        redraw();
      });
      g.append(x);
    });
    const nx = btn(
      'NEXT: SONG LENGTH ▸',
      () => {
        hearMovesStop();
        packHearStop();
        songStartSheet(2);
      },
      'gold'
    );
    /* UI audit Phase 5: NEXT: SONG LENGTH works without a pack too (the default pack) —
       it used to sit disabled until a pack was picked */
    const ft = el('div', 'ssfoot sspk');
    ft.append(
      row(
        btn('ALL PACKS', () => packSheet()),
        hearMovesBtn()
      ),
      row(nx)
    );
    b.append(g, el('p', 'pkshape-say', PACK_SHAPE_SAY), ft);
    return;
  }
  const pk = packInUse(); /* UI audit Phase 5: the default pack when none is picked */
  b.append(
    el(
      'p',
      'sssay',
      S.pack
        ? 'How long should the song be?'
        : 'How long should the song be? The shapes use ' + (pk ? pk.n : 'the default pack') + ' — the default until you pick a pack.'
    )
  );
  const mid = el('div', 'ssmid');
  /* v1.723 each length shows its song: the pack's order at that length as section-coloured
     columns (taller = fuller), its story in one line, and the time. Choose by shape, not name. */
  FORMS.forEach(([id, label, desc]) => {
    const x = el('button', 'sslength' + (formOf() === id ? ' on' : ''));
    const top = el('span', 'ssltop');
    top.append(el('b', '', label), el('span', 'ssltime', formMins(id)));
    let strip = null;
    try {
      const F = packOrder(packInUse(), id),
        W = 210,
        H = 26;
      let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
      F.forEach((k, i) => {
        const h = Math.max(3, (blockEnergy(k) / 7) * (H - 3)),
          w = W / F.length;
        svg +=
          '<rect rx="1.5" x="' +
          (i * w + 0.5).toFixed(1) +
          '" y="' +
          (H - h).toFixed(1) +
          '" width="' +
          (w - 1).toFixed(1) +
          '" height="' +
          h.toFixed(1) +
          '" fill="' +
          (BLK_HUE[BLOCKS[k].id] || '#8d8791') +
          '" fill-opacity="' +
          (k === 5 ? 0.55 : 0.9) +
          '"/>';
      });
      strip = el('span', 'sslstrip');
      strip.innerHTML = svg + '</svg>';
    } catch (e) {
      quiet(e);
    }
    x.append(top);
    if (strip) x.append(strip);
    x.append(el('small', '', desc));
    x.addEventListener('click', () => {
      if (formOf() !== id) songPushHist(); /* UI audit Phase 5: a length pick is a song edit */
      S.form = id;
      S.plan = null;
      saveSoon();
      try {
        buildBlocks();
      } catch (e) {
        quiet(e);
      }
      redraw();
    });
    mid.append(x);
  });
  const ft = el('div', 'ssfoot');
  b.append(mid, ft);
  /* v1.737 no duplicate LENGTH button: the list above is the length picker */
  /* the ENDING lives here now (it was inside the old formSheet, the second length picker — deleted) */
  const endL2 = () =>
    S.fadeOut == null
      ? 'THE END: ' + (packFades() ? 'FADES OUT' : 'STOPS DEAD')
      : S.fadeOut === false
        ? 'THE END: LONG OUTRO'
        : 'THE END: ALWAYS FADES';
  const endB2 = btn(endL2(), () => {
    songPushHist(); /* UI audit Phase 5: the song end is a song edit */
    S.fadeOut = S.fadeOut == null ? true : S.fadeOut === true ? false : null;
    endB2.textContent = endL2();
    saveSoon();
  });
  ft.append(
    row(endB2, bandEndBtn()),
    row(
      btn('◂ PACKS', () => {
        hearMovesStop();
        songStartSheet(1);
      }),
      btn(
        'TO THE SONG ▸',
        () => {
          hearMovesStop();
          S.songView = 'arr';
          try {
            buildBlocks();
          } catch (e) {
            quiet(e);
          }
          songTabsUI();
          refresh();
          saveSoon();
          if (!S.playing)
            songPlaySel(); /* v1.631 song starts after TO THE SONG; v1.723 play() never existed, the tap threw */
        },
        'gold'
      )
    )
  );
}

/* BAND ENDING (moved from SETTINGS to the SONG LENGTH tab, Wim 2026-12-19: "it seems a bit lost here"): how the whole band
   ends every 8th bar. NONE: each part's own phrase end (one owner, 50a-phrase-own.js); TURNAROUND: bass and chords pull
   to the V in the second half of bar 8; TOGETHER: bass and hook walk up to the next chord side by side. Saved with the groove. */
function bandEndBtn() {
  const BV = ['EVERY 8 BARS: NOTHING EXTRA', 'EVERY 8 BARS: PULLS BACK', 'EVERY 8 BARS: WALKS UP'],
    cur = () => (S.togEnd || S.keysLift === 'tog' ? 2 : S.turnaround ? 1 : 0),
    b = btn(BV[cur()], () => {
      songPushHist(); /* UI audit Phase 5: the band ending is a song edit */
      const n = (cur() + 1) % 3;
      S.turnaround = n === 1;
      S.togEnd = n === 2;
      if (S.keysLift === 'tog') S.keysLift = null;
      b.textContent = BV[n];
      b.classList.toggle('on', n > 0);
      toast(
        n === 1
          ? 'Every 8th bar the V chord pulls the band back to the top'
          : n === 2
            ? 'Every 8th bar bass and hook walk up together'
            : 'Every 8th bar each part plays its own ending'
      );
      saveSoon();
    });
  if (cur() > 0) b.classList.add('on');
  return b;
}
