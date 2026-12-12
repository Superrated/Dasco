/* ---------- v1.485 THE WAY INTO A SONG (Wim): SONG starts on two full-screen tabs before ARRANGE and MIX. PACK: one of 4 song packs that
   fit your groove (with the song's shape on each card). MOMENTS: the pack's big moments in three strengths each (variations of the pack,
   its own dials). A tap picks it and plays it in your song, so you choose by ear. ⚙ PACK DETAILS keeps the full pack sheet; LENGTH sets
   the song's length. ---------- */

/* the 4 packs: your STYLE's own first, then the packs of the same era, then any */
function songPackChoices() {
  const st = typeof styleNow === 'function' ? styleNow() : null,
    L = ((st && st.packs) || []).filter(id => PACK_BY[id]);
  const era = L.length ? PACK_ERA[L[0]] : S.era || 'disco';
  PACKS.forEach(p => L.length < 4 && p.era === era && !L.includes(p.id) && L.push(p.id));
  PACKS.forEach(p => L.length < 4 && !L.includes(p.id) && L.push(p.id));
  const out = L.slice(0, 4);
  /* Honesty II: the selected pack is always one of the four shown (outlined),
     never an invisible selection you can audition but not see */
  if (S.pack && PACK_BY[S.pack] && !out.includes(S.pack)) out[3] = S.pack;
  return out;
}
/* v1.485 Wim: the moments are variations of the song pack. Each is one of the pack's own dials (PK_KN: VIBE, BUILD, BREAK, MOVES) at three
   strengths: less, the pack as it is (★), more. A tap sets it and plays that moment in your song */
/* v1.543 one pack-tuning vocabulary everywhere (UI audit): ENERGY/SPACE/DRAMA/SURPRISES, AS PACK in the middle */
const SONG_MV = [
  ['vibe', 'ENERGY', 'how bright and big it feels', [0, 1, 2, 3, 4]],
  ['build', 'DRAMA', 'how big the builds are', [0, 1, 2, 3, 4]],
  ['brk', 'SPACE', 'how empty the break gets', [0, 1, 2, 3, 4]],
  ['moves', 'SURPRISES', 'how often tricks happen', [0, 1, 2, 3, 4]]
];
/* what the pack's own move is, said under the row */
function songMvOwn(f) {
  const pk = curPack();
  if (!pk) return '';
  if (f === 'build') return mvName(pk.build[0]);
  if (f === 'brk') return BRK_NAME[pk.brk] || mvName(pk.brk);
  if (f === 'moves') return '';
  return pk.d.split(':')[0];
}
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
/* hear a moment where it happens in your song: the feel and the build from 4 bars before the hook; the break from its start; the
   moves on the second time a groove block comes round */
function songMvHear(f) {
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  const F = songOrder();
  if (f === 'brk') {
    const i = F.indexOf(5);
    if (i >= 0) return songJump(i, { fromBar: 1, bars: 8 });
  }
  if (f === 'moves') {
    const i = F.findIndex((k, j) => [2, 3, 4].includes(k) && F.indexOf(k) < j);
    if (i >= 0) return songJump(i, { fromBar: 1, bars: 8 });
  }
  audPlay('hook');
}
function songSet(f, lv) {
  S.pkKn = S.pkKn || {};
  const o = (S.pkKn[S.pack] = S.pkKn[S.pack] || {});
  o[f] = lv;
  S.plan = null;
  try {
    topLiftSet();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
}
/* v1.485 Wim: full-screen tabs, like the groove's layers: PACK and MOMENTS are the first two SONG tabs (before ARRANGE and MIX) */
function songStartSheet(step) {
  ensureAudio();
  if (step === 2 && !S.pack) step = 1;
  if (typeof closeSheet === 'function' && $('#sheet') && !$('#sheet').hidden) closeSheet();
  S.songView = step === 2 ? 'mom' : 'pack';
  if (S.mode !== 'track') enterTrack();
  songTabsUI();
  saveSoon();
}
function songStartDraw(b, step) {
  if (step === 2 && !S.pack) step = 1;
  b.classList.add('ssv');
  const redraw = () => songViewDraw();
  if (step !== 2) {
    b.append(el('h2', '', 'PICK A SONG PACK'), el('p', 'sssay', 'How your groove becomes a song.'));
    const g = el('div', 'ssgrid');
    songPackChoices().forEach(id => {
      const p = PACK_BY[id],
        x = el('button', 'sscard' + (S.pack === id ? ' on' : ''));
      x.append(el('b', '', p.n), el('small', '', p.d));
      /* v1.485 Wim: the song's shape on the card, as the old PACK cards had it (packPrev) */
      try {
        x.append(packPrev({ pk: id }));
      } catch (e) {
        quiet(e);
      }
      x.addEventListener('click', () => {
        if (S.pack !== id) {
          hearMovesStop();
          if (S.playing) stop();
          setPack(id, true); /* a tap on a pack: tempo may nudge a tad */
          S.selAt = null;
        }
        saveSoon();
        redraw();
      });
      g.append(x);
    });
    const nx = btn('NEXT: SONG LENGTH ▸', () => {
      hearMovesStop();
      songStartSheet(2);
    }, 'gold');
    nx.disabled = !S.pack;
    const ft = el('div', 'ssfoot');
    ft.append(row(btn('ALL PACKS', () => packSheet()), hearMovesBtn()), row(nx));
    b.append(g, el('p', 'pkshape-say', PACK_SHAPE_SAY), ft);
    return;
  }
  const pk = PACK_BY[S.pack];
  b.append(el('h2', '', pk.n), el('p', 'sssay', 'How long should the song be?'));
  const mid = el('div', 'ssmid');
  /* v1.723 each length shows its song: the pack's order at that length as section-coloured
     columns (taller = fuller), its story in one line, and the time. Choose by shape, not name. */
  FORMS.forEach(([id, label, desc]) => {
    const x = el('button', 'sslength' + (formOf() === id ? ' on' : ''));
    const top = el('span', 'ssltop');
    top.append(el('b', '', label), el('span', 'ssltime', formMins(id)));
    let strip = null;
    try {
      const F = packOrder(curPack(), id),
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
  ft.append(
    row(btn('⚙ PACK DETAILS', () => packSheet())),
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
