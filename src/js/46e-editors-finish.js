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
  firstGrooveDone(); /* v1.487 the install offer waits for this */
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
        const old = S.loopName;
        S.loopName = n;
        name.value = n;
        crateSave(n);
        autoRenamed(old);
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
/* v1.499 THE BAND, pixel-art, where the mirror ball was: Sgt. Groove the dog on bass, octopus on drums, monkey on
   congas, owl on keys, fox on guitar, flamingo singing the hook at her synth, swan on violin. Drawn in code (no
   image weight), bobbing on the beat of your groove; a part you skipped stands dimmed. */
function drawReveal(now) {
  const ov = $('#reveal');
  if (!ov || ov.hidden) return;
  const cv = $('#revball'),
    g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    t = (now - revealT0) / 1000,
    beat = t * ((S.bpm || 120) / 60),
    u = W / 96;
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, W, H);
  const px = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x * u), Math.round(y * u), Math.ceil(w * u), Math.ceil(h * u)); };
  const bob = (ph, amp) => Math.abs(Math.sin((beat + ph) * Math.PI)) * -(amp || 1.2);
  const dim = part => !(S.walk && S.walk.cur && S.walk.cur[part]);
  /* stage floor + light pools */
  px(0, 40, 96, 8, '#241722');
  for (let i = 0; i < 7; i++) px(4 + i * 13, 41.5, 10, 1, i % 2 ? '#3a2436' : '#43304a');
  const note = (x, y, c) => { px(x, y, 1.6, 1.6, c); px(x + 1.4, y - 3, 0.7, 3.4, c); px(x + 1.4, y - 3, 1.8, 0.9, c); };
  for (let i = 0; i < 5; i++) {
    const yy = 14 - ((t * 3 + i * 2.7) % 11);
    note(10 + i * 19 + Math.sin(t + i) * 1.5, yy, ['#e8c547', '#2fa89a', '#e889a8', '#e4572e', '#e8c547'][i]);
  }
  const A = (part, fn) => { g.globalAlpha = dim(part) ? 0.32 : 1; fn(); g.globalAlpha = 1; };
  /* octopus drums (back left) */
  A('drums', () => {
    const x = 6, y = 22 + bob(0, 0.8), hit = Math.sin(beat * Math.PI * 2) > 0 ? -2 : 0;
    px(x + 2, y, 8, 7, '#2fa89a'); px(x + 3, y - 1, 6, 1, '#2fa89a');
    px(x + 3.4, y + 2.4, 1.2, 1.6, '#14202a'); px(x + 7.4, y + 2.4, 1.2, 1.6, '#14202a');
    px(x + 4, y - 2.4, 4, 1.6, '#5b6b3a');
    for (let i = 0; i < 4; i++) px(x + i * 3, y + 7, 2, 3 + (i % 2), '#238276');
    px(x - 1, y + 8, 6, 4.4, '#e4572e'); px(x - 1, y + 8, 6, 1.2, '#f3e5cf');
    px(x + 8, y + 8.6, 5, 3.6, '#e889a8'); px(x + 8, y + 8.6, 5, 1, '#f3e5cf');
    px(x - 3, y + 4 + hit, 4, 0.9, '#e8c547'); px(x + 11, y + 4 - hit, 4, 0.9, '#e8c547');
    px(x + 13.4, y + 6.4, 4.4, 0.9, '#e8c547'); px(x + 15.2, y + 7.3, 0.8, 5, '#8a8f98');
  });
  /* monkey congas (back mid-left) */
  A('perc', () => {
    const x = 24, y = 21 + bob(0.5, 1), slap = Math.sin(beat * Math.PI * 2 + 1) > 0 ? 1.4 : 0;
    px(x + 2, y, 7, 6, '#8a5a3b'); px(x + 3, y + 1.4, 5, 4, '#e8c9a0');
    px(x + 3.6, y + 2.4, 1.1, 1.4, '#14202a'); px(x + 6.4, y + 2.4, 1.1, 1.4, '#14202a');
    px(x + 4.4, y + 4.6, 2.4, 0.8, '#8a5a3b');
    px(x + 0.4, y + 1, 1.8, 2.6, '#8a5a3b'); px(x + 8.8, y + 1, 1.8, 2.6, '#8a5a3b');
    px(x + 1, y + 8, 4.4, 7, '#e889a8'); px(x + 6.4, y + 8, 4.4, 7, '#e4572e');
    px(x + 1, y + 8, 4.4, 1.1, '#f3e5cf'); px(x + 6.4, y + 8, 4.4, 1.1, '#f3e5cf');
    px(x + 0.6, y + 6.4 + slap, 3, 1.8, '#8a5a3b'); px(x + 7.6, y + 6.4 + (1.4 - slap), 3, 1.8, '#8a5a3b');
  });
  /* owl keys (back mid-right) */
  A('keys', () => {
    const x = 58, y = 20 + bob(0.25, 0.7), sway = Math.sin(beat * Math.PI) * 0.8;
    px(x + 2 + sway, y, 8, 7, '#7d7468'); px(x + 2 + sway, y - 1, 2, 1.6, '#7d7468'); px(x + 8 + sway, y - 1, 2, 1.6, '#7d7468');
    px(x + 3 + sway, y + 1.6, 2.6, 2.6, '#f3e5cf'); px(x + 6.6 + sway, y + 1.6, 2.6, 2.6, '#f3e5cf');
    px(x + 3.8 + sway, y + 2.4, 1.2, 1.2, '#14202a'); px(x + 7.4 + sway, y + 2.4, 1.2, 1.2, '#14202a');
    px(x + 5.4 + sway, y + 4.4, 1.4, 1.2, '#e8c547');
    px(x - 1, y + 9, 15, 3.4, '#1f7a6e'); px(x - 1, y + 9, 15, 1, '#2fa89a');
    for (let i = 0; i < 7; i++) px(x + 0.4 + i * 2, y + 10.2, 1.5, 1.8, i % 2 ? '#e889a8' : '#f3e5cf');
    px(x + 1, y + 7.4, 3, 2, '#7d7468'); px(x + 8.6, y + 7.4 + (Math.sin(beat * Math.PI * 2) > 0 ? 0.8 : 0), 3, 2, '#7d7468');
  });
  /* swan violin (back right) */
  A('hstr', () => {
    const x = 79, y = 24 + bob(0.75, 0.7), bow = Math.sin(beat * Math.PI * 2) * 2.2;
    px(x, y + 6, 9, 5, '#f3e5cf'); px(x + 1, y + 4.4, 6, 3, '#e8dcc8');
    px(x + 6.4, y - 3, 2.2, 8, '#f3e5cf'); px(x + 6.4, y - 4.4, 4.4, 2.2, '#f3e5cf');
    px(x + 10.4, y - 3.6, 2.6, 1.2, '#e4572e'); px(x + 8.2, y - 3.8, 1, 1, '#14202a');
    px(x + 6.8, y - 6.2, 2.6, 1.6, '#e8c547');
    px(x + 2.4, y + 3.4, 4.6, 2.8, '#8a5a3b'); px(x + 6.6, y + 2.6, 3.4, 1, '#6e452a');
    px(x + 1 + bow, y + 1.4, 0.8, 6.4, '#e8c9a0');
  });
  /* fox guitar (front left) */
  A('chank', () => {
    const x = 13, y = 30 + bob(0.5, 1.3), strum = Math.sin(beat * Math.PI * 4) > 0 ? 1 : 0;
    px(x - 3, y + 4, 3.4, 6, '#e4572e'); px(x - 3, y + 4, 3.4, 2, '#f3e5cf');
    px(x + 2, y, 6.4, 5.6, '#e4572e'); px(x + 2.2, y - 2.2, 1.8, 2.4, '#e4572e'); px(x + 6.4, y - 2.2, 1.8, 2.4, '#e4572e');
    px(x + 3.4, y + 3, 4, 2.6, '#f3e5cf'); px(x + 3.6, y + 1.8, 1.1, 1.3, '#14202a'); px(x + 6, y + 1.8, 1.1, 1.3, '#14202a');
    px(x + 2.6, y + 5.6, 5.4, 5, '#c94f30');
    px(x + 3, y + 7.6, 5.6, 3.8, '#e889a8'); px(x + 8, y + 6, 5.4, 1.3, '#8a5a3b'); px(x + 12.8, y + 5.2, 1.8, 1.8, '#e889a8');
    px(x + 5.4, y + 6.6 + strum, 2.6, 1.8, '#e4572e');
    px(x + 3, y + 10.6, 2, 2.4, '#8a5a3b'); px(x + 6.4, y + 10.6, 2, 2.4, '#8a5a3b');
  });
  /* Sergeant the dog on bass (front centre) */
  A('bass', () => {
    const x = 40, y = 28 + bob(0, 1.5), pluck = Math.sin(beat * Math.PI * 2) > 0 ? 0.9 : 0;
    px(x + 1, y + 1, 2.6, 6, '#5e3d26'); px(x + 11.4, y + 1, 2.6, 6, '#5e3d26');
    px(x + 3, y, 9, 7.4, '#c98a55'); px(x + 5, y + 4.6, 5.4, 2.8, '#e8c9a0');
    px(x + 6.8, y + 4.8, 1.8, 1.2, '#14202a'); px(x + 6.6, y + 6.6, 2.2, 1.4, '#e889a8');
    px(x + 3.4, y + 2.2, 3.4, 2.6, '#2fa89a'); px(x + 8.2, y + 2.2, 3.4, 2.6, '#e889a8'); px(x + 6.8, y + 3, 1.4, 0.8, '#14202a');
    px(x + 3, y - 2, 9, 2.2, '#5b6b3a'); px(x + 2.2, y - 0.2, 10.6, 1.1, '#47552e'); px(x + 6.8, y - 1.8, 1.6, 1.6, '#e8c547');
    px(x + 3.6, y + 7.4, 7.8, 5.4, '#8a5a3b');
    px(x + 1.6, y + 9.6, 6.4, 4.4, '#1f7a6e'); px(x + 7.4, y + 7.6, 7.6, 1.5, '#8a5a3b'); px(x + 14.4, y + 6.6, 2.2, 2.2, '#2fa89a');
    px(x + 4.6, y + 9 + pluck, 2.8, 2, '#c98a55'); px(x + 10.6, y + 7, 2.6, 2, '#c98a55');
    px(x + 4, y + 12.8, 2.4, 2.6, '#5e3d26'); px(x + 8.6, y + 12.8, 2.4, 2.6, '#5e3d26');
  });
  /* flamingo singing the hook at her synth (front right) */
  A('lead', () => {
    const x = 66, y = 29 + bob(0.25, 1.2), sing = Math.sin(beat * Math.PI * 2) > -0.2;
    px(x + 1, y + 5, 8.4, 5.4, '#e889a8'); px(x + 2, y + 6.4, 6, 3.4, '#d96f92');
    px(x + 7.6, y - 3.4, 2.2, 9, '#e889a8'); px(x + 7.6, y - 5, 5, 2.6, '#e889a8');
    px(x + 12.2, y - 4.6, 3, 1.3, '#f3e5cf'); px(x + 14.4, y - 4.6, 1.4, 2.6, '#14202a');
    if (sing) px(x + 11.6, y - 2.8, 2.6, 1.6, '#7a2438');
    px(x + 8.6, y - 4.4, 1.2, 1.2, '#14202a'); px(x + 7.8, y - 5.6, 3.4, 1, '#e8c547');
    px(x + 0.4, y + 10.6, 14, 3, '#1f7a6e');
    for (let i = 0; i < 6; i++) px(x + 1.4 + i * 2.1, y + 11.6, 1.6, 1.6, i % 2 ? '#f3e5cf' : '#e889a8');
    px(x + 4.4, y + 8.6 + (sing ? 0.8 : 0), 4.4, 2.2, '#d96f92');
    px(x + 4, y + 13.6, 1, 2.2, '#e4572e'); px(x + 7, y + 13.6, 1, 2.2, '#e4572e');
  });
}
function newLoop(startup) {
  const keepEra = S.era;
  flagsClear();
  if (typeof smpForget === 'function') smpForget(startup);
  S.bpmSet = false;
  S.pumpSet = false;
  S.blkSet = {};
  S.tileSet = {};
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
  S.loopAuto = false;
  if (typeof AUTO !== 'undefined' && AUTO) AUTO.on = false; /* v1.487 a new groove saves itself from its first pick */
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
