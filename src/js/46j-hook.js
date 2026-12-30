/* ---------- v1.442 THE HUMAN HOOK ----------
   1 THE BAND WALKS IN: the first PLAY after opening the app brings the band in one part at a time, 2 bars each: drums and perc, bass,
     chords and guitar, hook and strings. Each part's step lights up as it comes in and Sgt. Groove calls it out. A fresh app gets a groove
     dealt to your taste (the cards you pick most). Tapping anything that changes the groove lets the whole band in at once.
   2 THE NEXT MOVE GLOWS: after a pick, NEXT ▸ pulses, so it is always clear what to do next.
   3 v1.482 RANKS removed (Wim: RECRUIT goes). */
const WALKIN = [['drums', 'perc'], ['bass'], ['keys', 'chank'], ['lead', 'hstr']];
const WALKIN_CALL = {
  drums: 'Drums! Count it off!',
  bass: 'On bass!',
  keys: 'Chords and guitar, come on in!',
  lead: 'And the hook! THAT is a band!'
};
let walkInDone = false;
function bandWalkIn() {
  if (walkInDone || S.mode !== 'walk') return;
  walkInDone = true;
  /* a fresh app: a groove dealt to your taste (dealPass leans on the cards you picked before) */
  if (!S.walk.cur.drums) {
    const R = readyBand(); /* dealt beforehand, while the app stood still (47j-ready.js) */
    ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'].forEach(p => {
      try {
        if (!S.walk.cur[p]) applyCard((R && R[p] ? R[p] : dealPass(p))[0]);
      } catch (e) {
        quiet(e);
      }
    });
  }
  /* STAGE 3: the dealer may put an arp on top of the fresh hook (50q-arptop.js fences:
     italo/cosmic/house worlds only, and only where the hook has air) */
  try {
    arpTopAutoDeal();
  } catch (e) {
    quiet(e);
  }
  S.walkIn = { n: 0 };
}
/* is this part in yet? (W.order: HUM IT brings the band in around your bassline) */
function walkInOn(p) {
  const W = S.walkIn;
  if (!W) return true;
  const k = (W.order || WALKIN).findIndex(g => g.includes(p));
  return k < 0 || k <= W.n;
}
/* once a bar: every 2 bars the next part walks in */
function walkInBar(x) {
  const W = S.walkIn;
  if (!W) return;
  const n = Math.floor(x.bar / 2);
  if (n === W.n && W.said) return;
  W.n = n;
  W.said = true;
  const O = W.order || WALKIN;
  if (n >= O.length) {
    S.walkIn = null;
    setTimeout(() => sgtSay('Your groove! Tap a step to change that part.'), 4000);
    return;
  }
  const lead = O[n][0];
  setTimeout(
    () => {
      if (S.walkIn !== W) return;
      sgtSay((W.calls || WALKIN_CALL)[lead]);
      O[n].forEach((p, j) => {
        const st = $('#wsteps'),
          b = st && st.children[WALK.indexOf(p)];
        if (!b) return;
        if (!j)
          st.scrollTo({ left: Math.max(0, b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2), behavior: 'smooth' });
        b.classList.remove('walkin');
        void b.offsetWidth;
        b.classList.add('walkin');
      });
    },
    Math.max(0, (x.t - ctx.currentTime) * 1000)
  );
}
/* anything that changes the groove: the whole band is in */
function walkInEnd() {
  if (S.walkIn) S.walkIn = null;
}
function nextGlow(on) {
  const b = $('#wnext');
  if (b) b.classList.toggle('nudge', !!on);
}

/* 4 RECORD SLEEVES: every saved groove gets its own cover, made from its name, pack colour, tempo and key (the same groove, the same sleeve) */
function sleeveSvg(x) {
  const s = (x && x.s) || {},
    nm = (x && x.name) || '',
    col = (typeof grooveCol === 'function' && grooveCol(x)) || '#e9b949';
  let h = 2166136261;
  for (const ch of nm + (s.bpm || '') + (s.key || '')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const R = () => (h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296,
    pal = ['#e4572e', '#f3a712', '#e9b949', '#2fa89a', '#a297e0', '#e889a8', '#f3e6d0'],
    c2 = pal[Math.floor(R() * pal.length)],
    c3 = pal[Math.floor(R() * pal.length)],
    bg = ['#261a1f', '#1d2333', '#2b1630', '#14241f'][Math.floor(R() * 4)],
    kind = Math.floor(R() * 5);
  let g = '';
  if (kind === 0)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        b = a + Math.PI / 12;
      g += `<path d="M20 40L${20 + 60 * Math.cos(a)} ${40 + 60 * Math.sin(a)}L${20 + 60 * Math.cos(b)} ${40 + 60 * Math.sin(b)}Z" fill="${i % 2 ? col : c2}"/>`;
    }
  else if (kind === 1)
    for (let r = 34; r > 2; r -= 6)
      g += `<circle cx="20" cy="20" r="${r}" fill="none" stroke="${r % 12 ? col : c2}" stroke-width="3"/>`;
  else if (kind === 2)
    for (let i = 0; i < 6; i++)
      g += `<rect x="0" y="${i * 7}" width="40" height="3.5" fill="${[col, c2, c3][i % 3]}"/>`;
  else if (kind === 3)
    for (let i = -40; i < 40; i += 8)
      g += `<path d="M${i} 40L${i + 40} 0" stroke="${(i / 8) % 2 ? col : c3}" stroke-width="4"/>`;
  else
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        g += `<circle cx="${5 + i * 10}" cy="${5 + j * 10}" r="${1.5 + R() * 3}" fill="${(i + j) % 2 ? col : c2}"/>`;
  return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" fill="${bg}"/>${g}<circle cx="${28 + R() * 6}" cy="${28 + R() * 6}" r="9" fill="#111"/><circle cx="${31}" cy="${31}" r="2.4" fill="${c3}"/></svg>`;
}

/* 5 v1.482 🎧 CLIP (Wim: the video goes, a 20 s WAV of a good part of the song for social media). The part: the build into the drop,
   the moment a song lifts. The clip starts on a bar line about 40% before the drop lands and runs whole bars to about 20 seconds; a 10 ms
   fade in and a 1.5 s fade out. It renders offline with the whole engine (exportFast 'clip', faster than real time), starting one block
   earlier so the reverb and echo are already there. Your groove, mode and place in the song are put back afterwards */
function clipWindow() {
  const O = songOrder(),
    at = id => O.findIndex((k, i) => i > 0 && BLOCKS[k] && BLOCKS[k].id === id),
    bar = (60 / S.bpm) * 4,
    total = O.length * 8;
  let d = at('peak');
  if (d < 0) d = at('hook');
  if (d < 0) d = Math.min(1, O.length - 1);
  const n = Math.max(4, Math.min(total, Math.round(20 / bar))),
    st = clamp(d * 8 - Math.round(n * 0.4), 0, Math.max(0, total - n)),
    pos = Math.max(0, Math.floor(st / 8) - (st % 8 ? 0 : 1));
  return { pos, pre: (st - pos * 8) * bar, len: n * bar, bars: n, dropAt: (d * 8 - st) * bar, st, dropBar: d * 8 };
}
/* UI audit Phase 8 (2026-12-22): the song strip in the clip sheet — the song as its tiles,
   the clip's window framed in gold, the drop ticked, and a playhead that runs along while
   the clip plays here. The shared file stays the WAV (Wim's v1.482 call: the video goes);
   the strip animating is the sheet's own playback picture. */
let CLIPVIEW = null;
function clipStrip(W) {
  const wrap = el('div', 'clipstrip'),
    cells = el('div', 'clipcells'),
    runs = songRuns(),
    names = runNames(runs),
    total = Math.max(1, songOrder().length * 8);
  runs.forEach((r, j) => {
    const c = el('div', 'clipcell');
    c.style.flexGrow = r.n * 8;
    c.style.background = BLK_HUE[BLOCKS[r.k].id] || '#555';
    c.append(el('span', '', names[j] || ''));
    cells.append(c);
  });
  const win = el('div', 'clipwin');
  win.style.left = (W.st / total) * 100 + '%';
  win.style.width = (W.bars / total) * 100 + '%';
  const drop = el('div', 'clipdrop');
  drop.style.left = (W.dropBar / total) * 100 + '%';
  const head = el('div', 'cliphead');
  head.hidden = true;
  wrap.append(cells, win, drop, head);
  CLIPVIEW = { W, head, cells: [...cells.children], runs, total, bar: (60 / S.bpm) * 4 };
  return wrap;
}
function clipPlayhead(au) {
  if (!CLIPVIEW) return;
  const { W, head, cells, runs, total, bar } = CLIPVIEW;
  let raf = 0,
    lastBar = -1;
  const tick = () => {
    if (au.paused || au.ended) {
      head.hidden = au.ended;
      return;
    }
    const b = W.st + (au.currentTime - W.pre) / bar,
      pct = Math.max(0, Math.min(100, (b / total) * 100));
    head.hidden = false;
    head.style.left = pct + '%';
    const bi = Math.floor(b);
    if (bi !== lastBar) {
      lastBar = bi;
      let acc = 0,
        cur = -1;
      runs.forEach((r, j) => {
        if (bi >= acc && bi < acc + r.n * 8) cur = j;
        acc += r.n * 8;
      });
      cells.forEach((c, j) => c.classList.toggle('now', j === cur));
    }
    raf = requestAnimationFrame(tick);
  };
  au.addEventListener('play', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  });
  au.addEventListener('pause', () => cancelAnimationFrame(raf));
  au.addEventListener('ended', () => cancelAnimationFrame(raf));
}
let clipBusy = false;
function clipSheet() {
  ensureAudio();
  sheet(b => {
    const st = el('p', '', Math.round(clipWindow().len) + ' seconds of your song: the build into the drop. A WAV file to share.'),
      out = el('div', 'clipout'),
      go = btn('🎧 MAKE THE CLIP', () => clipMake(st, out, go), 'gold');
    b.append(el('h2', '', 'SHOW IT OFF'), el('div', 'singbig', '🎧'), st);
    /* the strip: your song as its tiles, the clip framed — it plays along once the clip is made */
    try {
      b.append(clipStrip(clipWindow()), el('p', 'minehint', 'Your song in tiles; the gold frame is the clip. Make it, then play it here and watch the strip.'));
    } catch (e) {
      quiet(e);
      CLIPVIEW = null;
    }
    b.append(
      out,
      row(
        go,
        btn('CLOSE', () => !clipBusy && closeSheet())
      )
    );
  });
}
async function clipMake(st, out, go) {
  if (clipBusy || OFFBUSY) return;
  clipBusy = true;
  go.hidden = true;
  st.textContent = 'Rendering...';
  const keep = { mode: S.mode, auto: S.auto, blk: S.blk, live: S.live },
    W = clipWindow(),
    name = expPrefix() + '-clip.wav'; /* named like the export */
  let r = null;
  try {
    r = await exportFast('clip', W);
  } catch (e) {
    quiet(e);
  }
  Object.assign(S, keep);
  try {
    refresh();
    if (S.mode === 'walk') refreshWalk();
  } catch (e) {
    quiet(e);
  }
  clipBusy = false;
  go.hidden = false;
  expBar(null);
  if (!r) {
    /* an earlier clip is still on the screen: that one is fine */
    st.textContent = out.querySelector('audio')
      ? 'This try did not work. The clip you made before is still here.'
      : 'This phone could not render the clip. ☰ MENU › EXPORT records the whole song.';
    return;
  }
  const f = r.taps[0][1].file(name),
    blob = new Blob([f.blob], { type: 'audio/wav' }),
    au = el('audio');
  au.src = URL.createObjectURL(blob);
  au.controls = true;
  clipPlayhead(au); /* the strip in the sheet plays along */
  out.textContent = '';
  out.append(au);
  go.textContent = '↻ AGAIN';
  st.textContent = 'Your clip, ' + Math.round(W.len) + ' seconds. ' + (canShareFile('a.wav', 'audio/wav') ? 'Share it or save it.' : 'Save it.');
  out.append(
    row(
      btn('⬇ SAVE', async () => {
        try {
          await saveFile(blob, name);
          st.textContent = 'Saved ' + name;
        } catch (e) {
          st.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.';
        }
      }),
      ...(!canShareFile('a.wav', 'audio/wav') ? [] : [btn(
        '📤 SHARE',
        async () => {
          try {
            const file = new File([blob], name, { type: 'audio/wav' });
            if (navigator.canShare && navigator.canShare({ files: [file] }))
              await navigator.share({ files: [file], title: 'Groove' });
            else st.textContent = 'Sharing is not possible in this browser. Use SAVE.';
          } catch (e) {
            if (e && e.name !== 'AbortError') st.textContent = 'Could not share here. Use SAVE.';
          }
        },
        'gold'
      )])
    )
  );
}

/* v1.454 THE START SCREEN: the app opens (and NEW GROOVE starts) on two ways in.
   🎤 HUM IT: the countdown and your hum straight away; your hum sets the key, the scale and the bassline, then the band walks in around it
   (drums, chords and guitar, hook and strings, dealt to fit). 🃏 CLASSIC: the card-by-card steps, starting on DRUMS (tempo and key are on the
   tempo button at the top). Not shown to the test browser (navigator.webdriver), unless the address ends in #start */
const HUM_IN = [['bass'], ['drums', 'perc'], ['keys', 'chank'], ['lead', 'hstr']],
  HUM_CALL = {
    bass: 'Your bassline!',
    drums: 'Drums, lock in with it!',
    keys: 'Chords and guitar!',
    lead: 'And the hook! Your band, your line!'
  };
/* v1.460 Wim: humming set aside for now: no start screen (CLASSIC is the only way in), no DUM IT card. HUM_ON brings both back */
const HUM_ON = false;
function startScreen(again) {
  if (!HUM_ON && !/start/.test(location.hash)) return;
  if (navigator.webdriver && !/start/.test(location.hash)) return;
  const st = $('#start');
  if (!st) return;
  st.hidden = false;
  if (again) closeSheet();
}
function startPick(k) {
  $('#start').hidden = true;
  ensureAudio();
  if (k === 'classic') {
    /* UI audit Phase 5 (2026-12-21): CLASSIC passes through STYLE — the world sets the scale
       and the sound, so the walk starts there instead of skipping to the drums */
    goStep(WALK.indexOf('style'));
    sgtSay('Classic! Start with a world, recruit — it sets the scale and the sound. Tempo and key: the button at the top.');
    return;
  }
  goStep(WALK.indexOf('bass'));
  humSheet('bass', { fresh: true });
}
/* after the first hum: deal the rest of the band to fit your bassline, then let it walk in, bass first */
function humBand() {
  walkInDone = true;
  const st0 = S.walk.step;
  S.walk.step = WALK.length - 1;
  try {
    ['drums', 'perc', 'keys', 'chank', 'lead', 'hstr'].forEach(p => {
      try {
        if (!S.walk.cur[p] && !(p === 'chank' && S.players.chank.mute)) /* HOUSE: no guitar unless you pick one */ applyCard(dealPass(p)[0]);
      } catch (e) {
        quiet(e);
      }
    });
    /* STAGE 3: the same dealer fence as the walk-in (50q-arptop.js) */
    try {
      arpTopAutoDeal();
    } catch (e) {
      quiet(e);
    }
  } finally {
    S.walk.step = st0;
  }
  S.walkIn = { n: 0, order: HUM_IN, calls: HUM_CALL };
  if (S.playing) stop();
  start();
}
