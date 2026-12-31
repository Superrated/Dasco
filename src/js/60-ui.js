/* DRAWING: tiles, blocks, the mirror ball, the master board, and refresh(). */
/* ---------- UI ---------- */
let tmo;
let toastOnDone = null; /* set by toastAct: runs when its window closes without a tap */
/* UI audit Phase 5 (2026-12-21): a toast with one tappable action (the one-tap save's UNDO).
   It stays longer than a plain toast; a plain toast, a tap, or the timeout ends its window. */
function toastAct(m, label, fn, onDone) {
  const t = $('#toast');
  if (toastOnDone) {
    const d = toastOnDone;
    toastOnDone = null;
    d();
  }
  t.textContent = '';
  const b = el('button', 'toastbtn', label);
  b.addEventListener('click', () => {
    toastOnDone = null;
    clearTimeout(tmo);
    t.classList.remove('show', 'act');
    fn();
  });
  t.append(m + ' ', b);
  t.style.top = '';
  t.style.bottom = '';
  t.classList.add('show', 'act');
  toastOnDone = onDone || null;
  clearTimeout(tmo);
  tmo = setTimeout(() => {
    t.classList.remove('show', 'act');
    if (toastOnDone) {
      const d = toastOnDone;
      toastOnDone = null;
      d();
    }
  }, 5000);
}
/* in a writer: on the lower edge of the note picture; on its card lists just above the bottom bar. Never on PLAY, the keys or the tabs */
function toastSeat(t) {
  /* with TOOLS open the message sits on its heading: on the picture's edge it lay over a row of the tools (PASTE BAR), 2026-12-31 */
  const tl = document.querySelector('.kptools h2');
  if (tl && tl.offsetParent) {
    const r = tl.getBoundingClientRect();
    t.style.setProperty('--seat', Math.max(0, Math.round(r.top + (r.height - t.offsetHeight) / 2)) + 'px');
    return;
  }
  const pic = document.querySelector('.minepage .kppic, .kppic'),
    r = pic && pic.offsetParent && pic.getBoundingClientRect(),
    bar = $('#wnext') && $('#wnext').getBoundingClientRect(),
    y = r && r.height > 60 ? r.bottom - t.offsetHeight - 8 : bar && bar.height ? bar.top - t.offsetHeight - 10 : 0;
  if (y > 0) t.style.setProperty('--seat', Math.round(y) + 'px');
}
function toast(m, seat) {
  const t = $('#toast');
  if (toastOnDone) {
    const d = toastOnDone;
    toastOnDone = null;
    d();
  }
  t.classList.remove('act');
  t.textContent = m;
  t.classList.add('show');
  /* pattern editor review fix 4: a toast that asks for the 'keys' seat sits over the key area's top
     edge — never over the picture or the TOOLS buttons (the PLAY IN start toast) */
  const keysEl = seat === 'keys' ? document.querySelector('.kpkeys') : null;
  /* v1.898 UI pass A8: over a note-writer picture the toast sits on the picture's lower edge, never over the bar labels at its top */
  const pic = document.querySelector('.kppic');
  if (S.mineMode) {
    /* UI audit Phase 6: in the writer the toast has ONE fixed spot — just above the
       bottom bar, set in style.css (body:has(#walk[data-mine]) #toast). The picture
       and keys seats belonged to the sheet writer; the inline seat stays clear. */
    t.style.top = '';
    t.style.bottom = '';
    toastSeat(t);
  } else if (keysEl && keysEl.offsetParent) {
    const r = keysEl.getBoundingClientRect();
    t.style.bottom = 'auto';
    /* over the keys' top edge, and clear of the picture above them when there is one */
    t.style.top = Math.max(0, r.top - t.offsetHeight - 6, pic && pic.offsetParent ? pic.getBoundingClientRect().bottom + 2 : 0) + 'px';
  } else if (pic && pic.offsetParent) {
    const r = pic.getBoundingClientRect();
    t.style.bottom = 'auto';
    t.style.top = Math.max(0, r.bottom - t.offsetHeight - 10) + 'px';
  } else {
    t.style.top = '';
    t.style.bottom = '';
  }
  /* a message that comes with opening the writer is said before its page stands: it sits down again once it does */
  [40, 120, 300, 700].forEach(ms => setTimeout(() => S.mineMode && t.textContent === m && toastSeat(t), ms));
  clearTimeout(tmo);
  tmo = setTimeout(() => t.classList.remove('show'), 2400);
}
/* FIX BATCH 3 (test drive, 2026-12-22): end the current toast now. A long job that opens with a
   progress toast (the backup's 'Packing your backup...') calls this when it finishes — its
   dismissal used to ride only on the timer set when the job STARTED, so completion itself
   never took the toast down. */
function toastHide() {
  const t = $('#toast');
  if (!t) return;
  clearTimeout(tmo);
  t.classList.remove('show', 'act');
}
let saveT;
/* v1.193 work that can wait (saving) runs when the phone is idle, at most 1.5 s later */
const idleRun = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 0));
/* v1.204 a heavy job (half a second of work) while the band plays: first the planner gets 3 s of room (0.9 s planned ahead; v1.429 at least 0.5 s, see planAhead), then the job runs */
const heavyRun = f => (S.playing ? (clockCalm(3), setTimeout(() => idleRun(f), 1000)) : idleRun(f));
function saveSoon() {
  if (typeof autoSaveSoon === 'function') autoSaveSoon(); /* v1.487 the groove keeps itself in MY GROOVES */
  clearTimeout(saveT);
  saveT = setTimeout(
    () =>
      idleRun(() => {
        clockCalm(1);
        /* A in A's place while this is written: an app closed with pattern B open came back with the two exchanged */
        const unc = vlCanon();
        try {
          const o = {
            lpf: S.lpf,
            lfo: S.lfo,
            bassTone: S.bassTone,
            hookTone: S.hookTone,
            kit: S.kit,
            bassStyle: S.bassStyle,
            hookKind: S.hookKind,
            grit: S.grit,
            swing: S.swing,
            vamp: S.vamp,
            v115: 1,
            v116: 1,
            v131: 1,
            strV: 2,
            bassV: 2,
            vint: S.vint,
            smp: { on: S.smp.on },
            feel: S.feel,
            lanes: S.lanes,
            kn: S.kn,
            scale: S.scale,
            hookEvery: S.hookEvery,
            pgrit: S.pgrit,
            pspace: S.pspace,
            percSnd: S.percSnd,
            walk: {
              step: S.walk.step,
              smpOk: S.walk.smpOk,
              cur: Object.fromEntries(Object.entries(S.walk.cur).map(([k, c]) => [k, { ...c, _pv: undefined }])),
              cards: {}
            },
            bassFollow: S.bassFollow,
            chordsSet: S.chordsSet,
            loopName: S.loopName,
            loopAuto: S.loopAuto,
            gtrSnd: S.gtrSnd,
            strSnd: S.strSnd,
            blk: S.blk,
            form: S.form,
            voxPlan: S.voxPlan,
            blkSet: S.blkSet,
            tileSet: S.tileSet,
            mst: S.mst,
            voxDb: S.voxDb,
            songView: S.songView,
            auto: S.auto,
            keysSound: S.keysSound,
            hsOct: S.hsOct,
            light: S.light,
            lite: S.lite,
            engSet: S.engSet,
            bpm: S.bpm,
            era: S.era,
            key: S.key,
            seed: S.seed,
            slots: S.slots,
            players: S.players,
            bassMode: S.bassMode,
            wah: S.wah,
            pump: S.pump,
            fx: S.fx,
            cur: S.cur
          };
          ['digG', 'smpKey', 'penta', 'dense', 'leadDbl', 'split', 'pack', 'loose'].forEach(k => {
            if (S[k] !== undefined) o[k] = S[k];
          });
          o.key = (S.key - (S.keyLift || 0) + 12) % 12;
          PERSIST_X().forEach(k => {
            if (S[k] !== undefined && o[k] === undefined) o[k] = S[k];
          });
          localStorage.setItem('discodasco1', JSON.stringify(o));
        } catch (e) {
          quiet(e);
        } finally {
          vlUncanon(unc);
        }
      }),
    500
  );
}
function load() {
  try {
    const o = JSON.parse(localStorage.getItem('discodasco1'));
    if (!o || !o.players || !o.players.lead || o.seed.length !== 32) return false;
    strKeepOld(o);
    S.strV = 2;
    S.bassV = 2;
    S.ancV = o.ancV === 2 ? 2 : 0; /* the groove on your screen keeps the anchor it was made with */
    S.half = o.half || null;
    [
      'pack',
      'digG',
      'smpKey',
      'penta',
      'dense',
      'leadDbl',
      'split',
      'vint',
      'smp',
      'feel',
      'kn',
      'askedFollow',
      'chordRate',
      'gtrShape',
      'gtrAmp',
      'gtrFollow',
      'scale',
      'hookEvery',
      'pgrit',
      'pspace',
      'walk',
      'bassFollow',
      'loopName',
      'loopAuto',
      'percSnd',
      'gtrSnd',
      'strSnd',
      'swing',
      'vamp',
      'blk',
      'auto',
      'bpm',
      'era',
      'key',
      'seed',
      'slots',
      'players',
      'bassMode',
      'wah',
      'pump',
      'fx',
      'loose',
      'keysSound',
      'hsOct',
      'light',
      'lite',
      'engSet',
      'kit',
      'bassStyle',
      'hookKind',
      'grit',
      'bassTone',
      'hookTone',
      'lpf',
      'lfo',
      ...PERSIST_X()
    ].forEach(k => {
      if (o[k] != null) S[k] = o[k];
      /* v1.438 the FEEL step is gone: a saved walk past the end lands on the last step */
      if (S.walk && S.walk.step >= WALK.length) S.walk.step = WALK.length - 1;
    });
    PL.forEach(p => {
      if (!S.players[p]) {
        S.players[p] = { pat: [], dens: DEFDENS[p], rs: rint(), lock: false, mute: false, kept: false };
        S.players[p].pat = GEN[p](S.seed, S.players[p].dens, rng(S.players[p].rs));
      }
    });
    S.savedV = o.versions;
    if (!o.v115) {
      S.lpf = {};
    }
    if (!o.v131 && S.lpf) {
      delete S.lpf.drums;
      delete S.lpf.perc;
    }
    if (!o.v116) {
      S.pgrit = {};
      if (S.grit >= 0.35) S.grit = 0.3;
    }
    return true;
  } catch (e) {
    return false;
  }
}
let tilesDirty = true;
/* v1.429 the countdown on a card that drops in on the next bar: IN 4, 3, 2, 1, a pulse on every beat */
function qCount(u) {
  const w = document.querySelector('#wcards .wcard.q .wcount');
  if (!w) return;
  w.textContent = 'IN ' + (4 - Math.floor(((u ? u.v : S.ui.v) % 16) / 4));
  w.classList.remove('tick');
  void w.offsetWidth;
  w.classList.add('tick');
}
function dirty() {
  tilesDirty = true;
  gateSync(); /* v1.429 a mute is heard at once */
}
const cvs = {};
function buildUI() {
  $('#ver').textContent = VERSION.replace(/^(\d+\.\d)00$/, '$1');
  const strip = $('#strip');
  buildGrid();
  const sp = e => {
    const c = document.elementFromPoint(e.clientX, e.clientY);
    if (c && c.parentNode === strip) stripDown(+c.dataset.i);
    else if (c && c.parentNode && c.parentNode.parentNode === strip) stripDown(+c.parentNode.dataset.i);
  };
  strip.addEventListener('pointerdown', e => {
    strip.setPointerCapture(e.pointerId);
    sp(e);
  });
  strip.addEventListener('pointermove', e => {
    if (liveNote) sp(e);
  });
  ['pointerup', 'pointercancel'].forEach(n => strip.addEventListener(n, () => stripUp()));
  /* v0.237: the live moves are gone from song mode (block settings replace them) */
  buildBlocks();
  buildWalk();
}
const FXN = ['fl', 'ph', 'fi', 'ec', 'rv'];
/* UI audit Phase 7 (2026-12-21): the pads/deck view is REMOVED. It was unreachable — S.mode is only ever
   'walk' or 'track' (refresh() rewrites even the 'hook' state default to 'walk', and the mode buttons offer
   only walk/track), so refresh() always hid #deck, and buildPads had no other caller. The performance STRIP
   (55-strip.js) is a different, live thing and stays; FXN stays because applyScene (audio) walks the five
   scene effects by name. S.fx / S.tab / S.latch state stays too — saved grooves carry it. */
/* PERF STAGE 2 (S2): stop()'s refresh, deferred to the end of the moment — the refreshWalk coalescing
   pattern (v1.193) one level up. Stage 1 measured stop → apply → start rebuilding the walk screen twice:
   stop's refresh drew the old groove, then start's redrew the new one, all inside one tap. Now stop's
   refresh waits for the end of the task; a refresh() that really runs in the same moment (start's)
   supersedes it, so the sequence rebuilds once, with the final state. A stop with no start after it
   refreshes in the same microtask turn, before the next paint — the final screen is identical either way. */
let refreshLaterPending = false;
function refreshLater() {
  if (refreshLaterPending) return;
  refreshLaterPending = true;
  queueMicrotask(() => {
    if (!refreshLaterPending) return;
    refreshLaterPending = false;
    refresh();
  });
}
/* three modes (v0.165): BUILD (the walkthrough), PLAY (the track), SAVE (the library sheet). The old hook screen is gone. */
function refresh() {
  refreshLaterPending = false; /* a real refresh supersedes a deferred one */
  if (S.mode === 'hook') S.mode = 'walk';
  const walk = S.mode === 'walk',
    track = S.mode === 'track';
  $('#walk').hidden = !walk;
  $('#track').hidden = !track;
  $('#bRec').hidden = true;
  $('#bMix').hidden = true;
  $('#songTabs').hidden = !track;
  /* UI audit Phase 5: UNDO lives on the SONG screens too (its stack is songUndo's) */
  $('#bSongUndo').hidden = !track;
  if (track) songUndoDraw();
  $('#bNew').hidden = true;
  songTabsUI();
  /* v0.231: song mode shapes the arrangement, no live pads */ $('#bar2').hidden = false;
  /* A | B | SONG: which pattern the pages belong to, always in sight, the editors included */
  {
    const ab = pbCtx(),
      has = pbOn(),
      B = $('#mB');
    $('#mA').classList.toggle('on', walk && ab === 'A');
    B.classList.toggle('on', walk && ab === 'B');
    B.classList.toggle('nob', !has);
    B.textContent = has ? 'B' : '＋B';
    B.setAttribute('aria-label', has ? 'Pattern B' : 'Make pattern B');
    $('#modes [data-m=track]').classList.toggle('on', track);
  }
  if (walk) refreshWalk();
  $('#bPlay').textContent = S.playing ? 'STOP' : 'PLAY';
  $('#bPlay').className = S.playing ? 'on' : 'gold';
  modeChip(); /* v1.487 the tempo and key over the settings button */
  const hb = $('#ball');
  if (hb && !hb.dataset.set) {
    hb.dataset.set = '1';
    hb.src = document.getElementById('tilesrc-style').src; /* v1.796 the header ball wears the new ball art */
  }

  refreshBlocks();
}

function sizeCanvases() {
  if (typeof sizeRoll === 'function') sizeRoll();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  Object.values(cvs).forEach(c => {
    const r = c.getBoundingClientRect();
    if (r.width) {
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
    }
  });
  const bg = $('#bg');
  /* 2026-12-25 (Wim: "sunburst backdrop: why is it there sometimes?"): every re-measure wiped it, and it was only drawn again once no sheet was open
     and the sound engine was at rest. Now it is wiped only when the size really changed, and drawn in the same breath */
  const bw = Math.round(innerWidth / 2),
    bh = Math.round(innerHeight / 2);
  if (!bgDrawn || bg.width !== bw || bg.height !== bh) {
    bg.width = bw;
    bg.height = bh;
    bgDrawn = false;
    drawBg();
  }
  dirty();
}
/* background: a still 70s sunburst, drawn once per resize; only the small mirror ball moves */
let bgDrawn = false,
  frame = 0;
/* v1.796 the drawn disco ball (drawDiscoBall) is retired: the header ball and the welcome ball
   are the STYLE tile's disco ball artwork (tilesrc-style), the same picture everywhere. */
function drawBg(now) {
  const cv = $('#bg');
  if (!bgDrawn) {
    bgDrawn = true;
    const c = cv.getContext('2d'),
      w = cv.width,
      h = cv.height;
    c.fillStyle = '#1f1519';
    c.fillRect(0, 0, w, h);
    const cx = w / 2,
      cy = -h * 0.08,
      R = Math.hypot(w, h) * 1.2,
      cols = ['#e4572e', '#f3a712', '#e9b949', '#2fa89a', '#a297e0', '#e889a8'];
    for (let i = 0; i < 36; i++) {
      const a0 = Math.PI * (0.08 + (0.84 * i) / 36),
        a1 = a0 + (Math.PI * 0.84) / 72;
      c.fillStyle = cols[i % 6];
      c.globalAlpha = 0.028; /* v1.779 the sunburst sits quieter behind the cards */
      c.beginPath();
      c.moveTo(cx, cy);
      c.arc(cx, cy, R, a0, a1);
      c.closePath();
      c.fill();
    }
    c.globalAlpha = 1;
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(31,21,25,0)');
    gr.addColorStop(1, 'rgba(31,21,25,.85)');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  }
}
function loop(now) {
  frame++;
  if (ctx && S.playing) {
    let ch = false;
    /* v1.429 the screen follows what you hear (heardT), not what the engine computes */
    const heard = heardT();
    while (uiQ.length && uiQ[0].t <= heard) {
      const u = uiQ.shift();
      const nb = u.bar !== S.ui.bar;
      S.ui = u;
      if (u.k) S.kickFlash = 1;
      ch = true;
      if (nb || u.v === 0) refresh();
      /* v1.429 a card waiting for the next bar counts down the beats */
      if (S.qCard && u.v % 4 === 0) qCount(u);
      /* BAND B: the band's faces follow this heard step (05-band.js) */
      if (typeof bandStep === 'function') bandStep(u);
    }
    if (ch) dirty();
  }
  if (S.recMv) recTick();
  S.kickFlash *= 0.9;
  /* v1.193 CALM SCREEN: the background at ~20 fps (was 30), and nothing behind an open sheet or while the sound engine needs room */
  const calm = !$('#sheet').hidden || (ctx && ctx.currentTime < (clockTick.calmT || 0)) || document.hidden;
  if (!calm && frame % 3 === 0) drawBg(now);
  /* v1.416 Wim: the sample wave on the dig screen stayed blank for seconds after each pick. Picking a cut rebuilds the screen (a new, empty canvas)
     while the sound engine asks for a calm screen, and in a calm screen nothing was drawn. A canvas that was never drawn is now drawn at once */
  if (S.mode === 'walk' && calm) {
    const rc = $('#roll');
    if (rc && !rc._drawn) drawRoll();
  }
  if (S.mode === 'walk' && !calm) {
    if ((S.wTweak || ['feel', 'sample'].includes(WALK[S.walk.step])) && frame % 3 === 0) drawRoll();
  }
  drawReveal(now);
  requestAnimationFrame(loop);
}

/* ---------- the blocks (Track step) ----------
   One button per block, with the parts that play shown as coloured ticks. The playing block fills up bar by bar. */
/* the blocks show in song order (GUITAR IN sits between RIDE and GROOVE A), three by three */
const BLK_ORDER = [0, 1, 8, 2, 3, 4, 5, 6, 7];
/* v1.0: the tiles are the song, in playing order (34-songstrip.js) */
function buildBlocks() {
  try {
    songTilesBuild();
  } catch (e) {
    console.warn(e);
  }
}
function refreshBlocks() {
  /* v1.898 UI pass A5: tiles built while the song view was hidden have no width yet; fit their names once they have one */
  {
    const g = $('#blocks');
    if (g && g.offsetWidth && g.dataset.fit !== String(g.offsetWidth)) {
      g.dataset.fit = String(g.offsetWidth);
      songTileFit(g);
    }
  }
  const k = S.playing ? (S.ui.blk ?? S.blk) : S.blk,
    pb = S.playing ? clamp(S.ui.pbar, 0, 7) : 0,
    B = BLOCKS[k];
  {
    const lb = $('#bLoop');
    if (lb) {
      lb.hidden = !loopAny();
      lb.innerHTML = 'LOOP<br>' + (S.smpWhole === false ? 'HOOK PARTS' : 'WHOLE SONG');
    }
  }
  {
    const fb = $('#bForm');
    if (fb)
      fb.textContent = (ordOwn() ? 'YOUR ORDER' : (FORMS.find(x => x[0] === formOf()) || ['', 'LENGTH'])[1]) + ' ' + ordMins(formOf());
  }
  $('#blkName').textContent = B.name;
  $('#blkInfo').dataset.pack = '';
  /* UI audit Phase 5 (2026-12-21): the header names the pack in use — your pick, or the
     default (it said PICK A PACK while a full arrangement already played, §22.1) */
  const pkU = typeof packInUse === 'function' ? packInUse() : curPack();
  $('#blkInfo').textContent =
    (pkU ? pkU.n + (curPack() ? '' : ' · DEFAULT') : 'PICK A PACK') +
    (!S.auto && S.qBlk != null
      ? ' · next: ' + BLOCKS[S.qBlk].name
      : ''); /* v1.0: the pack name opens the pack sheet; the song strip shows where you are */
  $('#bAuto').classList.toggle('on', S.auto);
  $('#bAuto').textContent = S.auto ? '■ SONG ON' : '▶ PLAY SONG';
  try {
    songTilesTick();
  } catch (e) {
    quiet(e);
  }
  document.querySelectorAll('#moves button').forEach(b => {
    const v = S.live[b.dataset.m];
    b.classList.toggle('on', !!v);
    b.lastChild.textContent = v ? (typeof v === 'object' ? v.n - v.i : v) + ' bars' : '';
  });
}

/* FROM THE SONG AND BACK (Wim 2026-12-25: "you should go straight to song mode where you left off", pattern A as well as B). Leaving the song
   for a groove page remembers the tile, the tab and an open EDIT TILE; the end of the walk, the SONG tab and pattern B's own button then go
   back there, past the finish screen. A groove that never was in the song still gets its finish. */
let SONG_RET = null;
function songLeave() {
  if (S.mode !== 'track') return;
  const sh = $('#sheet');
  SONG_RET = { at: S.selAt || 0, view: S.songView || 'arr', loop: !!S.loopBlk, tile: S.tileEd && sh && !sh.hidden ? S.tileTab || 'quick' : null };
  if (SONG_RET.tile) closeSheet();
}
function songBack() {
  try {
    if (typeof landQueuedCard === 'function') landQueuedCard();
    if (typeof pickCommit === 'function') pickCommit();
    if (S.mineMode) {
      if (typeof MINE_BAR !== 'undefined' && MINE_BAR && MINE_BAR.done) MINE_BAR.done();
      else closeSheet();
    }
  } catch (e) {
    quiet(e);
  }
  if (typeof pbCtx === 'function' && pbCtx() === 'B') pbEnter('A');
  const R = SONG_RET;
  enterTrack();
  if (R && R.tile && S.songView === 'arr') tileSheet(R.tile);
}
/* pattern B walks the same pages as A; only STYLE is the whole song's */
const walkEnd = i => i >= WALK.length - 1;
/* go to PLAY: the blocks, starting from the current one */
function enterTrack() {
  prePlan(); /* v1.205 heavy: plan ahead first */
  clockCalm(2.5);
  if (S.walkSolo) walkSolo(null);
  const fresh = S.mode !== 'track';
  S.mode = 'track';
  /* v1.459 the song pack is picked here now (no PACK step on BUILD): a groove without one opens the pack picker on the way in */
  /* v1.485 the way into a song starts on the PACK tab. v1.490 (handoff: TO SONG landed on MIX, the SONG button on ARRANGE): coming in
     from BUILD always lands the same way, on ARRANGE (or PACK without a pack).
     UI audit Phase 5 (2026-12-21): with a default pack in use (packInUse) the song is whole
     without a pick, so entering SONG always lands on ARRANGE; the PACK tab is one tap away. */
  const back = fresh ? SONG_RET : null;
  if (fresh) {
    SONG_RET = null;
    S.songView = back ? back.view : 'arr';
  }
  /* v1.0: coming into SONG always starts at the top: the first tile is selected, LOOP TILE is off, and if music was playing the song restarts cleanly from bar 1 of the intro */
  if (fresh) {
    try {
      const F = songOrder(),
        at0 = back ? clamp(back.at, 0, F.length - 1) : 0;
      S.selAt = at0;
      S.selBlk = F[at0];
      S.loopBlk = back ? back.loop : false;
      S.qBlk = null;
      if (!S.playing) {
        S.blk = F[at0];
        S.songPos = at0;
        S.plan = null;
      }
    } catch (e) {
      quiet(e);
    }
  }
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  if (!S.plan) {
    S.plan = blockPlan(S.blk);
    S.pbar = 0;
    S.curBar = applyLive({ ...S.plan[0] });
  }
  if (fresh && S.playing) {
    try {
      if (back && back.loop) songPlaySel();
      else songJump(S.selAt || 0);
    } catch (e) {
      quiet(e);
    }
  }
  refresh();
  sizeLater();
  saveSoon();
  if (fresh && !back && typeof songHint === 'function') songHint(); /* UI audit Phase 5: one unseen song shortcut, said once */
}
/* the simple MIXER: mute, solo and level for every part */
/* ---------- v0.234 SONG MODE: three tabs. ARRANGE (blocks + block settings), MIX (a level, ON/OFF and SOLO per part), MASTER (the sound of the whole track) ---------- */
function songTabsUI() {
  if (S.songView !== 'pack') packHearStop();
  const v = S.songView || 'arr',
    T = $('#songTabs');
  if (!T) return;
  [...T.children].forEach(b => b.classList.toggle('on', b.dataset.v === v));
  const arr = v === 'arr' || S.mode !== 'track';
  $('#blocks').hidden = !arr;
  $('#blkPanel').hidden = !arr;
  const pp = $('#patPanel');
  if (pp) pp.hidden = !arr;
  /* v1.485 PACK and MOMENTS are full screen: no block header there */
  /* v1.818 the pack bar sits on every song tab once there is a pack (it was ARRANGE and MIX only) */
  $('#blkHead').classList.toggle('sshide', !arr && v !== 'mix' && !S.pack);
  $('#songView').hidden = arr;
  if (!arr) songViewDraw();
}
function voxGainNow() {
  if (ctx && M.vox)
    M.vox.gain.setTargetAtTime(S.voxMute ? 0 : 0.9 * Math.pow(10, (S.voxDb || 0) / 20), ctx.currentTime, 0.03);
}
function songViewDraw() {
  const box = $('#songView');
  box.textContent = '';
  box.classList.remove('ssv');
  if (S.mode === 'track')
    $('#blkHead').classList.toggle('sshide', S.songView !== 'arr' && S.songView !== 'mix' && !S.pack);
  if (typeof songTilesTick === 'function') songTilesTick(); /* the pack bar names a pack picked a moment ago */
  if (S.songView === 'pack' || S.songView === 'mom') songStartDraw(box, S.songView === 'mom' ? 2 : 1);
  else if (S.songView === 'mst') masterView(box);
  else if (S.songView !== 'arr') mixView(box);
}
/* UI audit Phase 2 (2026-12-21): the MIX board lists the layers in step order (the walk's order),
   VOCALS and SAMPLE last — not the band-list order, which put percussion second */
const MIXP = ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr', 'vox', 'smp'];
const MIXL = { smp: 'SAMPLE', vox: 'VOCALS' };
function mixDb(p) {
  return p === 'smp'
    ? Math.round((smpK('level', 0.6) - 0.6) * 30 * 2) / 2
    : p === 'vox'
      ? S.voxDb || 0
      : kn(p, 'db', 0);
}
function mixSet(p, db) {
  if (p === 'smp') {
    /* the song's loop fader moves both patterns' loops */
    if (loopOwn()) LOOP_O.kn = { ...LOOP_O.kn, level: clamp((LOOP_O.kn.level ?? 0.6) + 0.6 + db / 30 - smpK('level', 0.6), 0, 1) };
    setKn('sample', 'level', 0.6 + db / 30);
    if (ctx) smpApply();
  } else if (p === 'vox') {
    S.voxDb = db;
    if (M.vox) M.vox.gain.setTargetAtTime(0.9 * Math.pow(10, db / 20), ctx.currentTime, 0.03);
  } else {
    setKn(p, 'db', db);
    applySounds();
  }
  saveSoon();
}
function mixView(box) {
  /* v1.490 the one mixer; v1.799 the master has its own page (the MASTER tab, Wim) —
     the foot row (density guard + reset levels) stays with the mixer it belongs to */
  const board = el('div', 'mxwrap');
  mixBoard(board, { song: true, noReset: true, redraw: () => songViewDraw() });
  box.append(board, mixFoot());
}
/* v1.799 MASTER is its own page: the whole-track sliders, nothing else */
function masterView(box) {
  box.append(masterBoard());
}
/* the mixer's foot row: the density guard and the level reset */
function mixFoot() {
  const foot = el('div', 'mstfoot'),
    db = btn('', () => {
      S.dense = S.dense === false;
      drawDg();
      saveSoon();
    }),
    drawDg = () => {
      db.textContent = S.dense === false ? 'ROOM TO BREATHE: OFF' : 'ROOM TO BREATHE: 4 PARTS MAX'; /* the density guard, in words (2026-12-30) */
      db.className = 'dgbtn' + (S.dense === false ? ' mute' : ' on');
    };
  drawDg();
  foot.append(
    db,
    mxResetBtn(() => songViewDraw())
  );
  return foot;
}
/* MASTER: LOUDNESS, BASS, AIR, WIDTH, PUMP, GRIT (tape) and VINTAGE (vinyl, also in settings).
   Every slider shows its value and snaps to centre. v1.751: centre is the REFERENCE TUNE,
   not neutral — applyMaster deliberately runs BASS -2 dB and AIR -5 dB at centre (the v1.0
   mastering match), and the readouts now show the dB actually applied instead of 0.0 */
/* UI audit Phase 3 (2026-12-21): AIR runs −6 to +4 dB — it could only darken before (its top
   was the reference itself). The centre stays the reference tune (−5 dB), so the scale is
   kinked at the middle: 1 dB of travel below centre, 9 dB above. Old grooves are mapped on
   load (knobV2 in 46f-grooves.js) so their saved dB survives; AIR_OLD is the TODAY A/B
   switch (airrange items) that puts the old curve back */
let AIR_OLD = false;
const airDb = v => (v <= 0.5 ? -5 - (0.5 - v) * 2 : -5 + (v - 0.5) * 18);
const MST_SLIDERS = [
  ['loud', 'LOUDNESS', v => ((v - 0.5) * 12).toFixed(1) + ' dB', 0.5],
  ['bass', 'BASS', v => ((v - 0.5) * 12 - 2).toFixed(1) + ' dB', 0.5],
  ['air', 'AIR', v => airDb(v).toFixed(1) + ' dB', 0.5],
  ['width', 'WIDTH', v => Math.round(v * 100) + '%', 0.5],
  ['pump', 'PUMP', v => Math.round(v * 100) + '%', 0.2],
  ['tape', 'GRIT', v => Math.round(v * 100) + '%', 0.3],
  ['vint', 'VINTAGE', v => Math.round(v * 100) + '%', 0.35]
];
/* THREE READY-MADE MASTERS (roadmap phase 4, 2026-12-24): a tap sets the master sliders in one go; a second tap brings your own back.
   lab: NEW YORK, WARMTH, ROOM and TAPE BUMP. Those sliders belong to the phone, so a preset keeps its own values in the song (S.mst.lab, mixLabNow
   in 70-sheets.js): it never changes another groove. */
const MST_PRE = [
  ['WARM', { loud: 0.39, bass: 0.6, air: 0.05, width: 0.45, tape: 0.3, lab: { ny: 0.2, warm: 0.34, room: 0.9, tape: 2.5 } }],
  ['LOUD', { loud: 0.8, bass: 0.5, air: 0.54, width: 0.5, tape: 0.35, lab: { ny: 0.35, warm: 0.2, room: 0.9, tape: 1.5 } }],
  ['OPEN', { loud: 0.55, bass: 0.46, air: 0.66, width: 0.85, tape: 0.2, lab: { ny: 0.1, warm: 0.08, room: 1.6, tape: 1 } }]
];
const mstPreOn = P =>
  Object.entries(P).every(([k, v]) =>
    k === 'lab' ? !!(S.mst && S.mst.lab) && Object.entries(v).every(([q, x]) => S.mst.lab[q] === x) : Math.abs(mst(k) - v) < 0.005
  );
let MST_MINE = null;
const mstTake = () => JSON.stringify({ m: S.mst || {}, g: mst('tape') });
function mstPut(m, g) {
  S.mst = m;
  mstSet('tape', g);
  applyMaster();
  saveSoon();
}
function mstPreRow(redraw) {
  const r = el('div', 'mstpres');
  MST_PRE.forEach(([n, P]) => {
    const on = mstPreOn(P),
      b = btn(n, () => {
        ensureAudio();
        if (on) {
          const o = MST_MINE ? JSON.parse(MST_MINE) : { m: {}, g: 0.3 };
          mstPut(o.m, o.g);
          toast(MST_MINE ? 'Your own master is back.' : 'The standard master is back.');
        } else {
          if (!MST_PRE.some(q => mstPreOn(q[1]))) MST_MINE = mstTake();
          const { tape, ...m } = JSON.parse(JSON.stringify(P));
          mstPut(m, tape);
        }
        redraw();
      });
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
    r.append(b);
  });
  return r;
}
function masterBoard() {
  /* v1.801 Wim: one grid, one rhythm — the sliders grouped by what they do, each group
     with its own helper line. One cell builder serves both owners (the master chain
     and the MIX LAB storage), so a slider is a slider wherever it sits. */
  const wrap = el('div', 'mstboard');
  wrap.append(
    /* v1.818 the pack bar now heads MASTER too, so the THE WHOLE TRACK label made way; the say line stays */
    el('p', 'mstsay', 'Last step: the whole song at once. WARM, LOUD or OPEN does it in one tap.'),
    mstMeterRow(),
    mstPreRow(() => songViewDraw())
  );
  const HELP = {
    LOUDNESS: 'How loud the song is',
    'NEW YORK': 'Squashed band underneath',
    PUMP: 'Dips under every kick',
    BASS: 'Low-end weight',
    AIR: 'Top-end sparkle',
    'TAPE BUMP': 'Tape bump near 95 Hz',
    WIDTH: 'Stereo spread',
    ROOM: 'Short room reflections',
    WARMTH: 'Warm low-mids, no mud',
    GRIT: 'Tape saturation crunch',
    VINTAGE: 'Vinyl crackle and age'
  };
  const cell = (lab, fmt, get, set, def, centre) => {
    const c = el('label', 'mstcell' + (centre ? ' centre' : '')),
      labels = el('span', 'mstlabels'),
      val = el('span', 'mstval', fmt(get())),
      i = el('input');
    i.type = 'range';
    i.min = 0;
    i.max = 1;
    i.step = 0.01;
    i.value = get();
    i.setAttribute('aria-label', lab);
    i.addEventListener('input', () => {
      ensureAudio();
      let v = +i.value;
      if (centre && Math.abs(v - 0.5) < 0.025) v = 0.5; /* centre detent */
      i.value = v;
      set(v);
      val.textContent = fmt(v);
    });
    i.addEventListener('dblclick', () => {
      i.value = def;
      set(def);
      val.textContent = fmt(def);
    });
    labels.append(el('b', '', lab), el('small', 'msthelp', HELP[lab] || ''));
    c.append(labels, i, val);
    return c;
  };
  const mstCell = ([k, lab, fmt, def]) => {
    const c = cell(
      lab,
      fmt,
      () => (k === 'vint' ? vint() : mst(k)),
      v => {
        if (k === 'vint') {
          S.vint = v;
          if (ctx) vinylLevel();
          saveSoon();
        } else mstSet(k, v);
      },
      def,
      def === 0.5
    );
    /* v1.817 each master slider says which chain setting it drives again (lost in the v1.801 regroup) */
    c.querySelector('input').dataset.mst = k;
    return c;
  };
  const labCell = ([k, lab, def, mx, fmt]) => {
    /* the MIX LAB sliders run on their own ranges: rescale onto the cell's 0..1 */
    const get01 = () => (mixLabNow()[k] ?? def) / mx,
      c = cell(
        lab,
        v => fmt(v * mx),
        get01,
        v => {
          /* with a ready-made master on, the slider belongs to this song */
          if (S.mst && S.mst.lab) {
            S.mst.lab[k] = Math.round(v * mx * 1000) / 1000;
            saveSoon();
            return mixLabApply();
          }
          const oo = mixLabGet();
          oo[k] = Math.round(v * mx * 1000) / 1000;
          delete oo.off; /* touching a slider ends the lab sheet's A/B off */
          try {
            localStorage.setItem('dd_mixlab', JSON.stringify(oo));
          } catch (e) {
            quiet(e);
          }
          mixLabApply();
        },
        def / mx,
        false
      );
    return c;
  };
  const M = Object.fromEntries(MST_SLIDERS.map(s => [s[0], s])),
    L = Object.fromEntries(MIXLAB.map(s => [s[0], s])),
    groups = [
      ['LEVEL', 'var(--gold)', 'How loud and dense the song feels.', [mstCell(M.loud), labCell(L.ny), mstCell(M.pump)]],
      [
        'TONE',
        'var(--orange)',
        'Low end, top end, and the low tape bump.',
        [mstCell(M.bass), mstCell(M.air), labCell(L.tape)]
      ],
      ['SPACE', 'var(--cyan)', 'How wide it spreads, and the room it sits in.', [mstCell(M.width), labCell(L.room)]],
      [
        'TEXTURE',
        'var(--pink)',
        'Warmth, tape grit and vinyl age.',
        [labCell(L.warm), mstCell(M.tape), mstCell(M.vint)]
      ]
    ];
  /* the four that matter first; the other seven behind one button (2026-12-30: eleven sliders on one page) */
  const more = !!S.mstMore,
    show = more ? groups : [['', 'var(--gold)', '', [mstCell(M.loud), mstCell(M.bass), mstCell(M.air), mstCell(M.width)]]];
  const grid = el('div', 'mstgrid' + (more ? '' : ' few'));
  show.forEach(([name, colour, help, cells]) => {
    const h = el('p', 'mstgh');
    if (!name) h.hidden = true;
    h.style.setProperty('--gc', colour);
    h.append(el('b', '', name), el('span', '', help));
    cells.forEach(c => c.style.setProperty('--gc', colour));
    grid.append(h, ...cells);
  });
  wrap.append(
    grid,
    btn(more ? 'FEWER SLIDERS ▴' : 'MORE SLIDERS ▾', () => {
      S.mstMore = !more;
      songViewDraw();
    })
  );
  wrap.lastElementChild.classList.add('mstmore');
  return wrap;
}
/* v1.800 LUFS METER (Wim): the export's own BS.1770 measurement (loudNew/loudPush/loudDone,
   58-backup) fed live from a tap on the final output (M.out, post-limiter post-fade) — the number on this page is the
   number the export prints. It integrates while the song plays and freezes at the final
   value when it stops; pressing play again starts a fresh measurement. */
let MSTL = { st: null, wasPlaying: false };
function lufsTap() {
  if (!ctx || !M.out || !ctx.createScriptProcessor || OFFCTX) return;
  /* the tap must sit on the CURRENT graph: an engine rebuild (every stop runs stopAndReset ->
     resetAudio; quality and latency changes rebuild too) closes the context, wipes M and builds a
     fresh M.out, so a tap cached from the old graph stays wired to a dead node in a closed context
     and never hears another sample. Re-tap whenever the graph has moved under the meter. */
  if (MSTL.proc && MSTL.ctx === ctx && MSTL.out === M.out) return;
  if (MSTL.proc) {
    try {
      MSTL.out.disconnect(MSTL.proc);
    } catch (e) {
      quiet(e);
    }
    try {
      MSTL.proc.disconnect();
    } catch (e) {
      quiet(e);
    }
    MSTL.proc.onaudioprocess = null;
    MSTL.proc = null;
    MSTL.st = null; /* a new engine starts a fresh measurement (its sample rate may differ too) */
  }
  try {
    const proc = ctx.createScriptProcessor(4096, 2, 2),
      zero = ctx.createGain();
    zero.gain.value = 0;
    proc.onaudioprocess = e => {
      if (!S.playing) return;
      if (!MSTL.st) MSTL.st = loudNew(ctx.sampleRate);
      const L = e.inputBuffer.getChannelData(0),
        R = e.inputBuffer.getChannelData(1);
      loudPush(MSTL.st, L, R);
      let sl = 0,
        sr = 0,
        pl = 0,
        pr = 0;
      for (let i = 0; i < L.length; i++) {
        sl += L[i] * L[i];
        sr += R[i] * R[i];
        const a = Math.abs(L[i]),
          b = Math.abs(R[i]);
        if (a > pl) pl = a;
        if (b > pr) pr = b;
      }
      MSTL.vu = { rl: Math.sqrt(sl / L.length), rr: Math.sqrt(sr / L.length), pl, pr };
    };
    M.out.connect(proc);
    proc.connect(zero);
    zero.connect(ctx.destination);
    MSTL.proc = proc;
    MSTL.ctx = ctx;
    MSTL.out = M.out;
  } catch (e) {
    quiet(e);
  }
}
function mstMeterRow() {
  lufsTap();
  /* v1.802 twin VU meters (Wim): the number gets a real meter — two bars, L and R,
     with VU ballistics (the good kind of peak softening: the needle rides the average
     and falls slowly; a thin tick holds the true peak, then lets go). The LUFS number
     beside them is still the export's BS.1770 integral over what has played. */
  const row = el('div', 'mstmeter'),
    left = el('div', 'mstnum'),
    big = el('b', '', '— LUFS'),
    sub = el('span', '', 'press play — the meter reads the song as it plays'),
    bars = el('div', 'vubars');
  left.append(big, sub);
  const mkBar = ch => {
    const b = el('div', 'vubar'),
      lab = el('i', '', ch),
      track = el('div', 'vutrack'),
      cover = el('div', 'vucover'),
      tick = el('div', 'vupeak');
    track.append(cover, tick);
    b.append(lab, track);
    bars.append(b);
    return { cover, tick };
  };
  const bl = mkBar('L'),
    br = mkBar('R');
  row.append(left, bars);
  const db = x => 20 * Math.log10(Math.max(x, 1e-6)),
    FLOOR = -30,
    SPAN = 33; /* the scale runs -30..+3 */
  let seen = false,
    shown = null,
    frames = 0,
    nl = FLOOR,
    nr = FLOOR,
    pkl = FLOOR,
    pkr = FLOOR,
    holdL = 0,
    holdR = 0;
  const draw = (bar, needle, peak) => {
    const pct = Math.min(100, Math.max(0, ((needle - FLOOR) / SPAN) * 100)),
      ppct = Math.min(100, Math.max(0, ((peak - FLOOR) / SPAN) * 100));
    bar.cover.style.width = 100 - pct + '%';
    bar.tick.style.left = ppct + '%';
  };
  const step = () => {
    if (document.contains(row)) seen = true;
    else if (seen) return; /* the page moved on: stop animating */
    requestAnimationFrame(step);
    const vu = MSTL.vu || { rl: 0, rr: 0, pl: 0, pr: 0 },
      tl = S.playing ? db(vu.rl) : FLOOR,
      tr = S.playing ? db(vu.rr) : FLOOR;
    /* VU ballistics: rise fast toward the level, fall slowly (peak softening) */
    nl += (tl - nl) * (tl > nl ? 0.45 : 0.045);
    nr += (tr - nr) * (tr > nr ? 0.45 : 0.045);
    if (S.playing) {
      const pl = db(vu.pl),
        pr = db(vu.pr);
      if (pl >= pkl) {
        pkl = pl;
        holdL = 50;
      } else if (holdL > 0) holdL--;
      else pkl = Math.max(FLOOR, pkl - 0.06);
      if (pr >= pkr) {
        pkr = pr;
        holdR = 50;
      } else if (holdR > 0) holdR--;
      else pkr = Math.max(FLOOR, pkr - 0.06);
    }
    draw(bl, nl, pkl);
    draw(br, nr, pkr);
    if (++frames % 30) return;
    lufsTap(); /* an engine rebuild while this page is open must not leave the meter dead */
    if (S.playing && !MSTL.wasPlaying) {
      MSTL.st = null; /* a fresh play, a fresh measurement */
      shown = null;
    }
    MSTL.wasPlaying = !!S.playing;
    if (MSTL.st) {
      const d = loudDone(MSTL.st);
      /* v2.099 (Wim: "the lufs meter did some jumps"): the norm averages the whole song and drops its quiet parts as soon as something louder comes in, so the
         figure leapt when the hook entered. While it plays the display waits for 3 seconds of music and then walks to the figure; on STOP it is the exact one */
      const heard = MSTL.st.totN / MSTL.st.hopLen >= 30;
      if (isFinite(d.lufs) && (heard || !S.playing)) {
        shown = shown == null || !S.playing ? d.lufs : shown + clamp((d.lufs - shown) * 0.3, -0.4, 0.4);
        big.textContent = shown.toFixed(1) + ' LUFS';
        sub.textContent =
          'true peak ' +
          (isFinite(d.tp) ? (20 * Math.log10(Math.max(d.tp, 1e-6))).toFixed(1) : '—') +
          ' dB' +
          (S.playing ? ' · so far' : ' · final');
      } else {
        big.textContent = '— LUFS';
        sub.textContent = 'measuring…';
      }
    }
  };
  requestAnimationFrame(step);
  return row;
}
function mst(k) {
  const d = { loud: 0.5, bass: 0.5, air: 0.5, width: 0.5 };
  if (k === 'tape') return S.grit ?? 0.3;
  if (k === 'pump') return S.pump ?? 0.2;
  return S.mst && S.mst[k] != null ? S.mst[k] : d[k];
}
function mstSet(k, v) {
  if (k === 'tape') {
    S.grit = v;
    setGrit();
  } else if (k === 'pump') {
    S.pump = v;
    S.pumpSet = true;
  } else {
    S.mst = S.mst || {};
    S.mst[k] = v;
  }
  applyMaster();
  saveSoon();
}
/* the master volume applyMaster aims at. The exports scale their stems by it; they must not read M.master.gain.value, which on
   a fresh offline engine is still the node's construction value (0.31) until the render runs the ramp: that made the fast
   export's stems ~2.5 dB hotter than the mix and than a real-time export (test fast_export_matches_real_time, 2026-12-19) */
function masterGainWant() {
  return 0.28 * Math.pow(10, ((mst('loud') - 0.5) * 12 + mixc('trim')) / 20) /* MIX VOICING: loudness-matched to the mix as it was */;
}
function applyMaster() {
  if (!ctx || !M.master) return;
  const t = ctx.currentTime;
  /* v1.0 mastering (matched to the reference songs): 3 dB more into the limiter, the lows 2 dB and the air 5 dB down at the knobs' centre */ M.master.gain.setTargetAtTime(
    masterGainWant(),
    t,
    0.05
  );
  if (M.mBass) M.mBass.gain.setTargetAtTime((mst('bass') - 0.5) * 12 - 2 + mixc('bassShelf'), t, 0.05);
  /* v1.0 reference check (23 songs): the top end measured hot, so AIR runs -5 dB at centre
     (the readout shows the applied value; an old comment here claimed centre was 0 dB).
     UI audit Phase 3: airDb stretches the top to +4 (see MST_SLIDERS); AIR_OLD is the TODAY
     A/B switch and restores the old −10..0 curve for its items only */ if (M.air)
    M.air.gain.setTargetAtTime(AIR_OLD ? (mst('air') - 0.5) * 10 - 5 : airDb(mst('air')), t, 0.05);
  if (M.widen) M.widen.gain.setTargetAtTime((0.3 * mst('width')) / 0.5, t, 0.05);
  mixLabApply(); /* a song's ready-made master brings its own NEW YORK, WARMTH, ROOM and TAPE BUMP */
}
/* v0.237: one list of everything a song keeps (SONG_KEYS) plus a few app settings, saved and restored the same way */
function PERSIST_X() {
  return [
    ...new Set([...SONG_KEYS, 'songView', 'smpPadKey', 'smpRptRate', 'pumpSet', 'voxMute', 'smpWhole', 'smpKeep'])
  ];
}
