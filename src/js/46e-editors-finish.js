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
  /* BAND C: the band plays on the video above (the new stage scene, drawn
     from the approved sheets); the bow rides on the reveal. */
  /* BAND B: the band takes a bow, named — sprite faces from the sheets, one
     member bowing after the other (CSS delay per member). */
  const bow = el('div', 'bandbow');
  ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr'].forEach((p, i) => {
    const m = el('span', 'bowmem'),
      f = bandFaceEl(p, 'bowface');
    m.style.setProperty('--d', i);
    m.append(f, el('small', '', BAND_FULL[BAND_FACE[p]]));
    bow.append(m);
  });
  box.append(
    el('h2', '', 'YOUR GROOVE'),
    msg,
    bow,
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
/* v1.500 THE BAND on the finish screen: the band as a sprite scene (buildStage in 05-band.js) where the mirror ball was.
   drawReveal builds it at the finished song's tempo and pauses it while the reveal is closed. */
function drawReveal(now) {
  const ov = $('#reveal');
  if (!ov) return;
  const mount = $('#revstage');
  if (!mount) return;
  let st = mount.firstChild;
  const bpm = (typeof S !== 'undefined' && S.bpm) || 112;
  if (!ov.hidden && (!st || +st.dataset.bpm !== bpm)) {
    mount.textContent = '';
    st = buildStage('finish');
    mount.append(st);
  }
  if (st) st.classList.toggle('paused', !!ov.hidden);
}
function newLoop(startup) {
  const keepEra = S.era;
  flagsClear();
  if (typeof smpForget === 'function') smpForget(startup);
  S.bpmSet = false;
  delete S.form; /* a new groove starts at the radio-edit default length */
  S.pumpSet = false;
  S.swingSet = false; /* v1.731 a new groove: the next pack owns the swing again */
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
  /* v1.500 a new groove starts in a random key and scale (the dealKeys weights: dorian/aeolian lead, sunny scales
     often, harmonic/phrygian as spice; roots that sit well for bass and strings), not always A minor */
  {
    const W = [['dorian',28],['aeolian',28],['ionian',18],['mixolydian',14],['harmonic',7],['phrygian',5]];
    let t = Math.random() * 100;
    S.scale = 'aeolian';
    for (const [sc, w] of W) { t -= w; if (t < 0) { S.scale = sc; break; } }
    S.key = Math.random() < 0.75 ? rnd([4, 5, 7, 9, 9, 2]) : rnd([0, 1, 3, 6, 8, 10, 11]);
  }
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
