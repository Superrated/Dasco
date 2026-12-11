/* ---------- UI ---------- */
let tmo;
function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('show');
  clearTimeout(tmo);
  tmo = setTimeout(() => t.classList.remove('show'), 2400);
}
let saveT;
/* v1.193 work that can wait (saving) runs when the phone is idle, at most 1.5 s later */
const idleRun = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 0));
/* v1.204 a heavy job (half a second of work) while the band plays: first the planner gets 3 s of room (0.9 s planned ahead; v1.429 at least 0.5 s, see planAhead), then the job runs */
const heavyRun = f =>
  S.playing
    ? (clockCalm(3), setTimeout(() => idleRun(f), 1000))
    : idleRun(f);
function saveSoon() {
  if (typeof autoSaveSoon === 'function') autoSaveSoon(); /* v1.487 the groove keeps itself in MY GROOVES */
  clearTimeout(saveT);
  saveT = setTimeout(() => idleRun(() => {
    clockCalm(1);
    try {
      const o = {
        lpf: S.lpf,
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
    }
  }), 500);
}
function load() {
  try {
    const o = JSON.parse(localStorage.getItem('discodasco1'));
    if (!o || !o.players || !o.players.lead || o.seed.length !== 32) return false;
    strKeepOld(o);
    S.strV = 2;
    S.bassV = 2;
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
  buildPads();
}
const FXN = ['fl', 'ph', 'fi', 'ec', 'rv'];
const FXL = { fl: 'FLANGER', ph: 'PHASER', fi: 'FILTER', ec: 'ECHO', rv: 'REVERB' };
const FXC = { fl: '#2fa89a', ph: '#a297e0', fi: '#e8c547', ec: '#e4572e', rv: '#a7c957' };
function buildPads() {
  const pads = $('#pads');
  pads.textContent = '';
  if (S.tab === 'fx') {
    FXN.forEach(n => {
      const p = el('div', 'fx');
      p.dataset.n = n;
      p.style.setProperty('--c', FXC[n]);
      p.append(el('div', 'lvl'), el('span', '', FXL[n]));
      const val = e => {
        const r = p.getBoundingClientRect();
        const y = clamp(1 - (e.clientY - r.top) / r.height, 0, 1);
        if (n === 'fi') {
          const v = (y - 0.5) * 2;
          return Math.abs(v) < 0.1 ? 0 : v;
        }
        return y;
      };
      p.addEventListener('pointerdown', e => {
        ensureAudio();
        p.setPointerCapture(e.pointerId);
        held[n] = true;
        p.classList.add('hold');
        setFx(n, val(e));
        drawFx();
      });
      p.addEventListener('pointermove', e => {
        if (held[n]) {
          setFx(n, val(e));
          drawFx();
        }
      });
      const up = e => {
        if (!held[n]) return;
        held[n] = false;
        p.classList.remove('hold');
        const sc = curScene();
        if (S.latch) {
          sc[n] = val(e);
          saveSoon();
        }
        setFx(n, sc[n] || 0, 0.06);
        drawFx();
      };
      p.addEventListener('pointerup', up);
      p.addEventListener('pointercancel', up);
      pads.append(p);
    });
  } else {
    S.vox.forEach((v, i) => {
      const b = el('button', 'vx');
      b.dataset.i = i;
      let lp, long;
      b.addEventListener('pointerdown', () => {
        long = false;
        lp = setTimeout(() => {
          long = true;
          voxSheet(i);
        }, 520);
        if (v.buf) {
          ensureAudio();
          const t = S.playing ? S.nextT + ((4 - (S.vstep % 4)) % 4) * sd() : ctx.currentTime + 0.01;
          playVox(i, t);
        }
      });
      const end = () => {
        clearTimeout(lp);
      };
      b.addEventListener('pointerup', () => {
        end();
        if (!v.buf && !long) voxSheet(i);
      });
      b.addEventListener('pointercancel', end);
      b.addEventListener('pointerleave', end);
      b.addEventListener('contextmenu', e => e.preventDefault());
      pads.append(b);
    });
  }
  refresh();
}
function drawFx() {
  if (S.tab !== 'fx') return;
  const sc = curScene();
  document.querySelectorAll('.fx').forEach(p => {
    const n = p.dataset.n;
    const v = held[n] ? (S.fxNow && S.fxNow[n]) || 0 : sc[n] || 0;
    const l = p.firstChild;
    if (n === 'fi') {
      l.style.height = Math.abs(v) * 50 + '%';
      l.style.bottom = v >= 0 ? '50%' : 50 - Math.abs(v) * 50 + '%';
    } else l.style.height = v * 100 + '%';
  });
}
/* three modes (v0.165): BUILD (the walkthrough), PLAY (the track), SAVE (the library sheet). The old hook screen is gone. */
function refresh() {
  if (S.mode === 'hook') S.mode = 'walk';
  const walk = S.mode === 'walk',
    track = S.mode === 'track';
  $('#walk').hidden = !walk;
  $('#track').hidden = !track;
  $('#bRec').hidden = true;
  $('#bMix').hidden = true;
  $('#songTabs').hidden = !track;
  $('#bNew').hidden = true;
  songTabsUI();
  $('#deck').hidden = walk || track;
  /* v0.231: song mode shapes the arrangement, no live pads */ $('#bar2').hidden = false;
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.m === S.mode));
  if (walk) refreshWalk();
  $('#bPlay').textContent = S.playing ? 'STOP' : 'PLAY';
  $('#bPlay').className = S.playing ? 'on' : 'gold';
  modeChip(); /* v1.487 the tempo and key, with SIMPLE or FULL under them */

  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab));
  $('#fxopts').style.visibility = S.tab === 'fx' ? 'visible' : 'hidden';
  $('#bLatch').classList.toggle('on', S.latch);
  document.querySelectorAll('#tgt button').forEach(b => b.classList.toggle('on', b.dataset.g === curScene().target));
  refreshBlocks();
  if (S.tab === 'vox')
    document.querySelectorAll('.vx').forEach(b => {
      const v = S.vox[+b.dataset.i];
      b.classList.toggle('full', !!v.buf);
      b.textContent = '';
      b.append(
        document.createTextNode('HOOK ' + (+b.dataset.i + 1)),
        el('small', '', v.buf ? (v.loop ? 'loops ' + v.loop + ' bar' : 'tap to fire') : 'record or load')
      );
    });
  drawFx();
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
  bg.width = Math.round(innerWidth / 2);
  bg.height = Math.round(innerHeight / 2);
  bgDrawn = false;
  dirty();
}
/* background: a still 70s sunburst, drawn once per resize; only the small mirror ball moves */
let bgDrawn = false,
  frame = 0;
/* v1.316 THE DISCO BALL, the app's logo (header ball, the reveal, the home-screen icons). Wim: simpler, flat colours, stylish, no name.
   A cream ball with a thin dark grid of mirror tiles (rows narrower toward the poles, columns curving round), a flat darker crescent
   on the lower right for shape, every column of tiles in one of the app's six colours, and one gold four-point sparkle.
   g = 2d context, (cx, cy) centre, R radius, rot = turn in radians (the grid turns slowly), rows = tile rows pole to pole. */
const BALL_COLS = ['#e4572e', '#f3a712', '#e8c547', '#2fa89a', '#a297e0', '#e889a8'];
function drawDiscoBall(g, cx, cy, R, rot, rows) {
  const N = Math.max(8, Math.round((rows || 14) * 0.45)),
    ink = '#261a1f',
    cream = '#f3e6d0',
    shade = '#d8c7a8',
    gold = '#e8c547',
    lw = Math.max(0.9, R * 0.026),
    tw = Math.PI / N,
    P = (a, o) => [cx + R * Math.cos(a) * Math.sin(o), cy - R * Math.sin(a)];
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.2832);
  g.fillStyle = cream;
  g.fill();
  g.clip();
  /* v1.318 the whole ball in the app's six colours: every column of tiles has its own colour, in the order of the stripe under the top bar;
     the colours travel round as the ball turns */
  const off = ((rot % tw) + tw) % tw,
    sh = Math.floor(rot / tw);
  for (let j = -1; j <= N; j++) {
    const o0 = -Math.PI / 2 + j * tw + off,
      o1 = o0 + tw;
    if (o1 <= -Math.PI / 2 || o0 >= Math.PI / 2) continue;
    const a = Math.max(-Math.PI / 2, o0),
      z = Math.min(Math.PI / 2, o1);
    g.fillStyle = BALL_COLS[(((j - sh) % 6) + 6) % 6];
    g.beginPath();
    g.moveTo(cx + R * Math.sin(a), cy - R);
    for (let k = 0; k <= 24; k++) {
      const la = Math.PI / 2 - (k * Math.PI) / 24;
      g.lineTo(cx + R * Math.cos(la) * Math.sin(z), cy - R * Math.sin(la));
    }
    for (let k = 24; k >= 0; k--) {
      const la = Math.PI / 2 - (k * Math.PI) / 24;
      g.lineTo(cx + R * Math.cos(la) * Math.sin(a), cy - R * Math.sin(la));
    }
    g.fill();
  }
  /* the flat shadow: a darker crescent on the lower right */
  g.fillStyle = 'rgba(29,20,24,.28)';
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.2832);
  g.arc(cx - R * 0.22, cy - R * 0.22, R * 0.98, 0, 6.2832, true);
  g.fill('evenodd');
  /* the grid: rows (straight) and columns (curving ellipses) */
  g.strokeStyle = ink;
  g.lineWidth = lw;
  g.beginPath();
  for (let i = 1; i < N; i++) {
    const y = cy - R * Math.sin(-Math.PI / 2 + i * tw);
    g.moveTo(cx - R, y);
    g.lineTo(cx + R, y);
  }
  for (let j = 0; j <= N; j++) {
    const o = -Math.PI / 2 + j * tw + off;
    if (o <= -Math.PI / 2 || o >= Math.PI / 2) continue;
    const rx = Math.abs(R * Math.sin(o));
    g.moveTo(cx + Math.sign(Math.sin(o)) * rx, cy - R);
    g.ellipse(cx, cy, Math.max(0.01, rx), R, 0, -Math.PI / 2, Math.PI / 2, Math.sin(o) < 0);
  }
  g.stroke();
  g.restore();
  g.lineWidth = lw * 1.6;
  g.strokeStyle = ink;
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.2832);
  g.stroke();
  /* one gold sparkle, top right; it breathes a little as the ball turns */
  const sx = cx + R * 0.95,
    sy = cy - R * 0.92,
    r = R * (0.3 + 0.04 * Math.sin(rot * 3));
  g.fillStyle = gold;
  g.beginPath();
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4 - Math.PI / 2,
      rr = n % 2 ? r * 0.22 : r;
    g[n ? 'lineTo' : 'moveTo'](sx + rr * Math.cos(a), sy + rr * Math.sin(a));
  }
  g.closePath();
  g.fill();
}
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
      cols = ['#e4572e', '#f3a712', '#e8c547', '#2fa89a', '#a297e0', '#e889a8'];
    for (let i = 0; i < 36; i++) {
      const a0 = Math.PI * (0.08 + (0.84 * i) / 36),
        a1 = a0 + (Math.PI * 0.84) / 72;
      c.fillStyle = cols[i % 6];
      c.globalAlpha = 0.045;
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
  const t = now / 1000,
    b = $('#ball'),
    g = b.getContext('2d'),
    R = 30;
  /* sharp on a phone screen: draw at the screen's pixel density */
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  if (b.width !== Math.round(68 * dpr)) b.width = b.height = Math.round(68 * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, 68, 68);
  g.fillStyle = '#f3e6d088';
  g.fillRect(33, 0, 2, 7);
  drawDiscoBall(g, 34, 37, R, t * (S.playing ? 0.5 : 0.15), 16);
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
    if (frame % 2) drawSgt();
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
  const k = S.playing ? (S.ui.blk ?? S.blk) : S.blk,
    pb = S.playing ? clamp(S.ui.pbar, 0, 7) : 0,
    B = BLOCKS[k];
  {
    const lb = $('#bLoop');
    if (lb) {
      lb.hidden = !SMP;
      lb.innerHTML = 'LOOP<br>' + (S.smpWhole === false ? 'HOOK PARTS' : 'WHOLE SONG');
    }
  }
  {
    const fb = $('#bForm');
    if (fb) fb.textContent = (FORMS.find(x => x[0] === formOf()) || ['', 'LENGTH'])[1] + ' ' + formMins(formOf());
  }
  $('#blkName').textContent = B.name;
  $('#blkInfo').dataset.pack = '';
  $('#blkInfo').textContent =
    (curPack() ? curPack().n : 'PICK A PACK') +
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

/* go to PLAY: the blocks, starting from the current one */
function enterTrack() {
  prePlan(); /* v1.205 heavy: plan ahead first */
  clockCalm(2.5);
  if (S.walkSolo) walkSolo(null);
  const fresh = S.mode !== 'track';
  S.mode = 'track';
  /* v1.459 the song pack is picked here now (no PACK step on BUILD): a groove without one opens the pack picker on the way in */
  if (fresh && !S.pack) S.songView = 'pack'; /* v1.485 the way into a song starts on the PACK tab */
  /* v1.0: coming into SONG always starts at the top: the first tile is selected, LOOP TILE is off, and if music was playing the song restarts cleanly from bar 1 of the intro */
  if (fresh) {
    try {
      const F = songOrder();
      S.selAt = 0;
      S.selBlk = F[0];
      S.loopBlk = false;
      S.qBlk = null;
      if (!S.playing) {
        S.blk = F[0];
        S.songPos = 0;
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
      songJump(0);
    } catch (e) {
      quiet(e);
    }
  }
  refresh();
  sizeLater();
  saveSoon();
}
/* the simple MIXER: mute, solo and level for every part */
/* ---------- v0.234 SONG MODE: three tabs. ARRANGE (blocks + block settings), MIX (a level, ON/OFF and SOLO per part), MASTER (the sound of the whole track) ---------- */
function songTabsUI() {
  const v = S.songView || 'arr',
    T = $('#songTabs');
  if (!T) return;
  [...T.children].forEach(b => b.classList.toggle('on', b.dataset.v === v));
  const arr = v === 'arr' || S.mode !== 'track';
  $('#blocks').hidden = !arr;
  $('#blkPanel').hidden = !arr;
  /* v1.485 PACK and MOMENTS are full screen: no block header there */
  $('#blkHead').classList.toggle('sshide', !arr && v !== 'mix');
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
  if (S.songView === 'pack' || S.songView === 'mom') songStartDraw(box, S.songView === 'mom' ? 2 : 1);
  else if (S.songView !== 'arr') mixView(box);
}
const MIXP = [...PL, 'smp', 'vox'];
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
/* v1.1 THE MIXER: one screen for every part, opened from MIXER ▸ on a tweak screen and from SONG > MIX.
   Each part: LEVEL (dB, the same level as SONG > MIX), FILTER, GRIT and SPACE or ECHO (the knobs that used to sit on each part's MIX page). */
/* v1.314 MIXER, easier on a phone (Wim: simple is good): fatter sliders (style.css .mixerbox), and a LEVEL shows its dB in place of the part's name while you move it */
/* while a LEVEL slider moves, the part's name shows its value ("+2 dB"), then turns back into the name */
function mixShow(nm, name, v) {
  nm.textContent = (v > 0 ? '+' : '') + v + ' dB';
  clearTimeout(nm._t);
  nm._t = setTimeout(() => (nm.textContent = name), 1200);
}
function mixerSheet(focus) {
  sheet(b => {
    b.classList.add('mixerbox');
    b.append(el('h2', '', 'MIXER'));
    /* v1.487 PHASE 4: SIMPLE shows LEVEL and FILTER only (GRIT and SPACE are producer knobs) */
    const COLS = simpleView() ? ['FILTER'] : ['FILTER', 'GRIT', ['SPACE', 'ECHO']],
      g = el('div', 'mixer' + (simpleView() ? ' mxsimple' : ''));
    g.append(el('span', 'mxh', ''), ...['LEVEL', 'FILTER', 'GRIT', 'SPACE'].slice(0, COLS.length + 1).map(l => el('span', 'mxh', l)));
    MIXP.forEach(p => {
      const nm = el('b', 'mxn' + (p === focus ? ' on' : ''), MIXL[p] || LABEL[p]);
      nm.style.setProperty('--c', COL[p] || COL.vox);
      g.append(nm);
      const lv = el('input');
      lv.type = 'range';
      lv.min = -24;
      lv.max = 6;
      lv.step = 0.5;
      lv.value = mixDb(p);
      lv.title = 'LEVEL';
      lv.style.setProperty('--c', COL[p] || COL.vox);
      lv.addEventListener('input', () => {
        ensureAudio();
        mixSet(p, +lv.value);
        const v = +lv.value;
        mixShow(nm, MIXL[p] || LABEL[p], v);
      });
      lv.addEventListener('dblclick', () => {
        lv.value = 0;
        mixSet(p, 0);
      });
      g.append(lv);
      if (!PL.includes(p)) {
        COLS.forEach(() => g.append(el('span')));
        return;
      }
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
      COLS.forEach(l => {
        const k = K.find(x => (Array.isArray(l) ? l.includes(x.l) : x.l === l));
        if (!k) {
          g.append(el('span'));
          return;
        }
        const i = el('input');
        i.type = 'range';
        i.min = 0;
        i.max = 1;
        i.step = 0.01;
        i.value = clamp(k.get(), 0, 1);
        i.title = k.l;
        i.style.setProperty('--c', COL[p]);
        i.addEventListener('input', () => {
          ensureAudio();
          k.set(+i.value);
          saveSoon();
        });
        g.append(i);
      });
    });
    b.append(
      g,
      el('p', 'minehint', 'LEVEL is the same slider as in SONG > MIX. Double-tap a level to reset it.'),
      row(
        btn(
          'DONE',
          () => {
            closeSheet();
            try {
              refresh();
            } catch (e) {
              quiet(e);
            }
          },
          'gold'
        )
      )
    );
  });
}
function mixView(box) {
  const rows = el('div', 'mixrows songmix');
  MIXP.forEach(p => {
    const r = el('div', 'mixrow');
    r.style.setProperty('--c', COL[p] || COL.vox);
    const isP = PL.includes(p),
      P = isP ? S.players[p] : null,
      k = S.blk,
      B = BLOCKS[k],
      X = B ? blkSet(B.id) : {},
      def = B && blkDefOn(k, p) ? 'on' : 'off',
      st = (X.mute || {})[p] || def;
    /* v1.0: ON/OFF here is the mute of the block that is playing now (the same switch as PARTS in its settings): it acts right away and the next block keeps its own. A part left out with a NONE card turns on everywhere */
    const off = (isP ? P.mute : p === 'smp' ? !S.smp.on : !!S.voxMute) || st !== 'on';
    const m = btn(off ? 'OFF' : 'ON', () => {
      ensureAudio();
      if (isP && P.mute) {
        P.mute = false;
        dirty();
      } else if (p === 'smp' && !S.smp.on) S.smp.on = true;
      else if (p === 'vox' && S.voxMute) {
        S.voxMute = false;
        voxGainNow();
      } else if (B) {
        /* v1.431 the tile that is playing (per tile, like the song screen) */
        const Y = tileEdit(tileNow(k) ?? S.songPos ?? 0);
        Y.mute = Y.mute || {};
        const nx = st === 'on' ? 'off' : 'on';
        if (nx === def) delete Y.mute[p];
        else Y.mute[p] = nx;
        blkRedo();
      }
      saveSoon();
      songViewDraw();
    });
    m.className = off ? 'mute' : 'on';
    const lv = el('input');
    lv.type = 'range';
    lv.min = -24;
    lv.max = 6;
    lv.step = 0.5;
    lv.value = mixDb(p);
    lv.addEventListener('input', () => {
      ensureAudio();
      mixSet(p, +lv.value);
      const v = +lv.value;
      mixShow(nm, MIXL[p] || LABEL[p], v);
    });
    lv.addEventListener('dblclick', () => {
      lv.value = 0;
      mixSet(p, 0);
    });
    const nm = el('b', '', MIXL[p] || LABEL[p]);
    r.append(nm, lv, m);
    rows.append(r);
  });
  /* the whole track: one sound to pick, and how loud */
  const pr = el('div', 'frow mstpre');
  MST_PRE.forEach(([n, V]) => {
    const on = Object.entries(V).every(([k, x]) => Math.abs(mst(k) - x) < 0.01);
    const b = btn(n, () => {
      ensureAudio();
      Object.entries(V).forEach(([k, x]) => mstSet(k, x));
      toast('Sound: ' + n);
      songViewDraw();
    });
    if (on) b.classList.add('on');
    pr.append(b);
  });
  const lr = el('div', 'mixrow mstrow'),
    ll = el('input');
  ll.type = 'range';
  ll.min = 0;
  ll.max = 1;
  ll.step = 0.01;
  ll.value = mst('loud');
  ll.addEventListener('input', () => {
    ensureAudio();
    mstSet('loud', +ll.value);
    songViewDraw.k && 0;
  });
  lr.append(el('b', '', 'LOUDNESS'), ll);
  box.append(
    el('p', 'minehint mixhint', 'ON / OFF: only in ' + tileNameOf(S.blk) + ', the block playing now'),
    rows,
    row(
      btn('MIXER: FILTER · GRIT · SPACE ▸', () => {
        ensureAudio();
        mixerSheet();
      })
    ),
    el('h3', 'mixh', 'THE WHOLE SONG'),
    pr,
    lr,
    ...mixFeel()
  );
}
/* v1.0 moved here from Settings: PUMP, GRIT, VINTAGE and DENSITY GUARD shape the whole track */
/* MASTER: five sounds to start from, then six sliders. 50% is neutral */
const MST_PRE = [
  ['PUNCHY', { loud: 0.5, bass: 0.5, air: 0.55, width: 0.5, tape: 0.3, pump: 0.25 }],
  ['WARM', { loud: 0.45, bass: 0.65, air: 0.35, width: 0.45, tape: 0.55, pump: 0.2 }],
  ['CLUB', { loud: 0.68, bass: 0.68, air: 0.55, width: 0.4, tape: 0.35, pump: 0.4 }],
  ['RADIO', { loud: 0.8, bass: 0.5, air: 0.7, width: 0.55, tape: 0.3, pump: 0.2 }],
  ['OPEN', { loud: 0.35, bass: 0.45, air: 0.6, width: 0.65, tape: 0.15, pump: 0.15 }]
];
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
function applyMaster() {
  if (!ctx || !M.master) return;
  const t = ctx.currentTime;
  /* v1.0 mastering (matched to the reference songs): 3 dB more into the limiter, the lows 2 dB and the air 5 dB down at the knobs' centre */ M.master.gain.setTargetAtTime(
    0.28 * Math.pow(10, ((mst('loud') - 0.5) * 12) / 20),
    t,
    0.05
  );
  if (M.mBass) M.mBass.gain.setTargetAtTime((mst('bass') - 0.5) * 12 - 2, t, 0.05);
  /* v1.0 reference check (23 songs): the top end measured ~3.5 dB hot, so the AIR centre is 0 dB now (was +3) */ if (
    M.air
  )
    M.air.gain.setTargetAtTime((mst('air') - 0.5) * 10 - 5, t, 0.05);
  if (M.widen) M.widen.gain.setTargetAtTime((0.3 * mst('width')) / 0.5, t, 0.05);
}
/* v0.237: one list of everything a song keeps (SONG_KEYS) plus a few app settings, saved and restored the same way */
function PERSIST_X() {
  return [
    ...new Set([
      ...SONG_KEYS,
      'songView',
      'smpPadKey',
      'smpRptRate',
      'bpmSet',
      'pumpSet',
      'voxMute',
      'smpWhole',
      'smpKeep'
    ])
  ];
}

function mixFeel() {
  const sl = (lab, get, set) => {
    const r = el('div', 'mixrow mstrow'),
      i = el('input');
    i.type = 'range';
    i.min = 0;
    i.max = 1;
    i.step = 0.01;
    i.value = get();
    i.addEventListener('input', () => {
      ensureAudio();
      set(+i.value);
      saveSoon();
    });
    r.append(el('b', '', lab), i);
    return r;
  };
  const d = el('div', 'mixrow mstrow dgrow'),
    db = btn(S.dense === false ? 'OFF' : 'ON', () => {
      S.dense = S.dense === false;
      db.textContent = S.dense === false ? 'OFF' : 'ON';
      db.className = S.dense === false ? 'mute' : 'on';
      saveSoon();
    });
  db.className = S.dense === false ? 'mute' : 'on';
  d.append(el('b', '', 'DENSITY GUARD'), el('small', 'dgh', 'max 4 parts at once'), db);
  /* compact: three small sliders side by side */ const tri = el('div', 'mixtri');
  [
    [
      'ALL PUMP',
      () => S.pump,
      v => {
        S.pump = v;
        S.pumpSet = true;
      }
    ],
    [
      'ALL GRIT',
      () => S.grit,
      v => {
        S.grit = v;
        setGrit();
      }
    ],
    [
      'VINTAGE',
      () => vint(),
      v => {
        S.vint = v;
        if (ctx) vinylLevel();
      }
    ]
  ].forEach(([l, g, f]) => {
    const c = el('label', 'mixmini'),
      i = el('input');
    i.type = 'range';
    i.min = 0;
    i.max = 1;
    i.step = 0.01;
    i.value = g();
    i.addEventListener('input', () => {
      ensureAudio();
      f(+i.value);
      saveSoon();
    });
    c.append(el('b', '', l), i);
    tri.append(c);
  });
  return [tri, d];
}
