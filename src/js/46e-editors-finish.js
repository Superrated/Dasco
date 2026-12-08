/* ---------- editors: one voice at a time, 16 big buttons, bar 1 or bar 2 ---------- */
const VEL = [0, 0.45, 0.7, 1];
const EDIT = {
  drums: {
    voices: [
      ['k', 'KICK'],
      ['sn', 'SNARE'],
      ['cp', 'CLAP'],
      ['ch', 'HAT'],
      ['ph', 'PEDAL HAT'],
      ['ho', 'HALF OPEN'],
      ['oh', 'OPEN HAT'],
      ['rd', 'RIDE'],
      ['rim', 'RIM'],
      ['gh', 'GHOST'],
      ['rs', 'REVERSE'],
      ['lz', 'LASER']
    ],
    get: (e, v) => e[v] || 0,
    set: (e, v, x) => {
      if (x) e[v] = x;
      else delete e[v];
      return e;
    },
    cyc: x => VEL[(VEL.indexOf(VEL.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))) + 1) % 4],
    lab: x => (x ? (x < 0.6 ? 'soft' : x < 0.9 ? 'mid' : 'LOUD') : '')
  },
  perc: {
    voices: [
      ['hi', 'CONGA HI'],
      ['lo', 'CONGA LO'],
      ['cb', 'COWBELL'],
      ['sh', 'SHAKER'],
      ['tb', 'TAMB']
    ],
    get: (e, v) => e[v] || 0,
    set: (e, v, x) => {
      if (x) e[v] = x;
      else delete e[v];
      return e;
    },
    cyc: x => VEL[(VEL.indexOf(VEL.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))) + 1) % 4],
    lab: x => (x ? (x < 0.6 ? 'soft' : x < 0.9 ? 'mid' : 'LOUD') : '')
  },
  chank: {
    voices: [['k', 'STROKES']],
    get: e => (e ? e.k : ''),
    set: (e, v, x) => (x ? { k: x, up: 0, v: x === 'R' ? 1 : 0.8 } : null),
    cyc: x => ({ '': 'm', m: 'R', R: 'r', r: 'n', n: 'd', d: '' })[x || ''],
    lab: x => ({ m: 'mute', R: 'RING', r: 'top 3', n: 'single', d: 'dead' })[x] || ''
  },
  bass: {
    voices: [['n', 'NOTES']],
    get: e => (e ? (e.ln ? 'L' : e.tone || '0') : ''),
    set: (e, v, x) => (x ? (x === 'L' ? { ln: 1, len: 1 } : { tone: x, len: 1, acc: 0 }) : null),
    cyc: x => ({ '': '0', 0: 'o', o: '5', 5: '3', 3: 'b', b: 'L', L: '' })[x || ''],
    lab: x => ({ 0: 'root', o: 'oct', 5: '5th', 3: '3rd', b: '7th', L: 'lead' })[x] || ''
  }
};
function editSheet(p) {
  const E = EDIT[p];
  if (!E) return;
  ensureAudio();
  pushHist(p);
  let vi = 0,
    bar = 0;
  const P = S.players[p];
  sheet(b => {
    const tabs = el('div', 'seg etabs'),
      grid = el('div', 'egrid'),
      bars = el('div', 'seg');
    const draw = () => {
      [...tabs.children].forEach((x, k) => x.classList.toggle('on', k === vi));
      [...bars.children].forEach((x, k) => x.classList.toggle('on', k === bar));
      grid.textContent = '';
      const v = E.voices[vi][0];
      for (let s = 0; s < 16; s++) {
        const st = bar * 16 + s,
          val = E.get(P.pat[st] || (p === 'drums' || p === 'perc' ? {} : null), v),
          c = el('button', val ? 'on' : '');
        c.style.setProperty('--c', COL[p]);
        c.style.setProperty('--v', typeof val === 'number' ? val : val ? 1 : 0);
        c.append(
          el('small', '', String((s / 4 + 1) | 0) + (s % 4 ? '.' + ((s % 4) + 1) : '')),
          el('b', '', E.lab(val))
        );
        if (s % 4 === 0) c.classList.add('beat');
        c.addEventListener('click', () => {
          const cur = E.get(P.pat[st] || (p === 'drums' || p === 'perc' ? {} : null), v),
            nx = E.cyc(cur);
          P.pat[st] = E.set(P.pat[st] ? { ...P.pat[st] } : p === 'drums' || p === 'perc' ? {} : null, v, nx);
          P.patB = P.pat;
          P.kept = true;
          dropCache(p);
          dirty();
          saveSoon();
          draw();
        });
        grid.append(c);
      }
    };
    E.voices.forEach(([k, l], i) => {
      const x = btn(l, () => {
        vi = i;
        draw();
      });
      tabs.append(x);
    });
    /* v1.0: a 4-bar card shows all 4 bars, so your edits reach bars 3 and 4 too */ (P.pat.length >= 64
      ? ['1', '2', '3', '4']
      : ['BAR 1', 'BAR 2']
    ).forEach((l, i) =>
      bars.append(
        btn(l, () => {
          bar = i;
          draw();
        })
      )
    );
    b.append(
      el('h2', '', 'EDIT ' + WLABEL[p]),
      tabs,
      grid,
      row(
        bars,
        btn('CLEAR', () => {
          const v = E.voices[vi][0];
          for (let s = 0; s < P.pat.length; s++)
            P.pat[s] = E.set(
              P.pat[s] ? { ...P.pat[s] } : p === 'drums' || p === 'perc' ? {} : null,
              v,
              E.voices.length > 1 ? 0 : ''
            );
          P.patB = P.pat;
          P.kept = true;
          dropCache(p);
          dirty();
          draw();
        }),
        btn('DONE', closeSheet, 'gold')
      )
    );
    if (!S.playing) start();
    draw();
  });
}
/* tap a rhythm: optional, steers the cards (rim accents, congas, hook rhythm) */
function tapSheet() {
  ensureAudio();
  sheet(b => {
    const pad = el('div', 'tappad', 'TAP');
    pad.addEventListener('pointerdown', e => {
      e.preventDefault();
      seedTap();
      pad.classList.remove('hit');
      void pad.offsetWidth;
      pad.classList.add('hit');
    });
    b.append(
      el('h2', '', 'GOT A RHYTHM IN YOUR HEAD?'),
      el(
        'p',
        '',
        'Tap it on the pad in time with the loop. Pause for a few seconds to start over. The cards will follow your rhythm.'
      ),
      pad,
      row(
        btn(
          'DONE',
          () => {
            S.walk.cards[WALK[S.walk.step]] = deal(WALK[S.walk.step]);
            closeSheet();
          },
          'gold'
        )
      )
    );
  });
}

/* ---------- the finish: mirror ball reveal, then the crate ---------- */
function finish() {
  ensureAudio();
  if (!S.playing) start();
  const t = S.playing ? nextBarTime() : ctx.currentTime + 0.1;
  crash(t, 1);
  stringStab(t, S.slots[0]);
  const ov = $('#reveal');
  ov.hidden = false;
  const name = el('input');
  name.type = 'text';
  name.maxLength = 28;
  name.placeholder = 'Name your groove';
  name.value = S.loopName || '';
  const box = $('#revbox');
  box.textContent = '';
  const msg = el('p', '', 'Ladies and gentlemen... your groove! Sgt. Groove is very proud. Very relaxed. Very funky.');
  const after = el('div', 'frow'); /* v1.0: saving is optional: SONG and NEW GROOVE are there right away */
  const ask = el('div', '');
  const save = btn('SAVE IT', () => {
    nameCheck(
      name.value.trim() || 'Groove ' + new Date().toLocaleDateString(),
      crateList().map(x => x.name),
      ask,
      n => {
        S.loopName = n;
        name.value = n;
        crateSave(n);
        msg.textContent = '"' + n + '" is in MY GROOVES. Now what, cool cat?';
        save.hidden = true;
      }
    );
  });
  after.append(
    btn('＋ NEW GROOVE', () => {
      ov.hidden = true;
      newGrooveGo();
    }),
    btn(
      'TO SONG ▸',
      () => {
        ov.hidden = true;
        S.plan = null;
        enterTrack();
        sizeLater();
      },
      'gold'
    )
  );
  box.append(
    el('h2', '', 'YOUR GROOVE'),
    msg,
    name,
    ask,
    row(
      save,
      btn('TWEAK MORE', () => {
        ov.hidden = true;
        S.mode = 'walk';
        refresh();
        sizeLater();
      })
    ),
    after
  );
  revealT0 = performance.now();
}
let revealT0 = 0;
function drawReveal(now) {
  const ov = $('#reveal');
  if (!ov || ov.hidden) return;
  const cv = $('#revball'),
    g = cv.getContext('2d'),
    W = cv.width,
    R = W * 0.42,
    cx = W / 2,
    cy = W / 2,
    t = (now - revealT0) / 1000,
    rot = t * 0.9;
  g.clearRect(0, 0, W, W);
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, 0, 6.283);
  g.clip();
  g.fillStyle = '#4a3a40';
  g.fillRect(0, 0, W, W);
  const cols = ['#e4572e', '#f3a712', '#e8c547', '#2fa89a', '#a297e0', '#e889a8'];
  for (let la = -9; la <= 9; la++) {
    const y = cy + (la * R) / 9.5,
      rw = Math.sqrt(Math.max(0, R * R - ((la * R) / 9.5) ** 2));
    for (let lo = 0; lo < 22; lo++) {
      const ph = ((lo / 22) * Math.PI + rot) % Math.PI,
        x = cx - Math.cos(ph) * rw,
        wd = Math.max(1, Math.sin(ph) * rw * 0.15),
        sh = Math.sin(ph * 3 + la * 1.7 + Math.floor(rot * 2));
      g.fillStyle = sh > 0.8 ? '#f3e6d0' : cols[(la + lo + 30) % 6];
      g.globalAlpha = 0.5 + 0.4 * Math.max(0, sh);
      g.fillRect(x - wd / 2, y - R / 22, wd, R / 11);
    }
  }
  g.restore();
  g.globalAlpha = 1;
}
function newLoop(startup) {
  const keepEra = S.era;
  flagsClear();
  if (typeof smpForget === 'function') smpForget(startup);
  S.bpmSet = false;
  S.pumpSet = false;
  S.blkSet = {};
  S.plan = null;
  S.selBlk = null;
  PL.forEach(p => {
    const P = S.players[p];
    P.spec = null;
    P.rs = rint();
    P.kept = false;
    P.lock = false;
    P.mute = false;
    P.dens = DEFDENS[p];
  });
  S.seed.fill(false);
  DEFSEED.forEach(s => (S.seed[s] = true));
  S.bassStyle = S.hookKind = null;
  /* v1.0: a new groove starts from scratch: every sound, the pack, swing, tempo, scale and the vocals reset too */ S.kit =
    S.percSnd =
    S.bassTone =
    S.gtrSnd =
    S.keysSound =
    S.hookTone =
    S.strSnd =
      null;
  S.pack = null;
  S.world = null;
  S.swing = null;
  S.leadDbl = 0;
  S.scale = 'aeolian';
  S.bpm = 118;
  S.hist = {};
  S.voxPlan = null;
  S.vox.forEach(v => {
    v.buf = null;
    v.bufR = null;
    v.bufT = null;
    v.credit = null;
  });
  S.slots = [0, 2, 0, 2];
  S.walk = { step: 0, cards: {}, cur: {} };
  S.chordsSet = false;
  S.kn = {};
  S.strV = 2;
  S.bassV = 2;
  S.loopName = '';
  S.era = 'disco';
  S.key = 9;
  S.pump = 0.12;
  try {
    applyScale();
    setTempoNodes();
    applySounds();
    if (ctx) kit();
  } catch (e) {
    quiet(e);
  }
  regenAll(true);
  S.mode = 'walk';
  goStep(0);
  refresh();
  sizeLater();
}
