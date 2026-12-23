/* ---------- tap-a-rhythm and the finish (the old EDIT grid lived here until
   2026-12-16: every part has a MINE writer, so editSheet and its EDIT table
   were unreachable and were deleted under the compatibility suspension) ---------- */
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
        if (typeof landQueuedCard === 'function') landQueuedCard(); /* a pick still waiting for its bar line lands before the song reads the band */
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
  /* the world deal's inputs, captured before the reset below wipes them: the pack in force
     (at a new groove, the world being left; at startup, the parked state's pack if one was in
     force) and whether the tempo on the way in was set by hand — and if so, which tempo */
  const dealPack = S.pack,
    dealHand = !!S.bpmSet,
    dealBpm = S.bpm;
  const keepEra = S.era;
  styleUndoClear();
  flagsClear();
  /* A/B PATTERNS: pattern B belongs to the groove being left — a new groove starts
     with none (50p-vlayer.js pbClear) */
  if (typeof pbClear === 'function') pbClear();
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
    /* SCALE DEAL stage 2: the one table (46a-cards.js), the four worlds pooled (no world yet); same one random number */
    if (!SCALEW_OLD) S.scale = scaleDraw(null, t / 100);
    else for (const [sc, w] of W) { t -= w; if (t < 0) { S.scale = sc; break; } }
    S.key = Math.random() < 0.75 ? rnd([4, 5, 7, 9, 9, 2]) : rnd([0, 1, 3, 6, 8, 10, 11]);
  }
  /* the world deals the tempo (Wim, 2026-12-16): a fresh deal draws its bpm from the home
     range of the pack in force (packDealBpm, 31-packs) — the tempo the deleted pack-pick
     nudge used to push toward, dealt instead of nudged. A tempo set by hand is the player's:
     it carries into the new groove, still marked theirs. BPMWORLD_OLD deals the flat 118 of
     before; a first-ever deal (no pack in force) deals the flat 118 too. A loaded groove
     never passes through here — grooveApply applies its snapshot's own tempo directly — so
     no draw can ever retune a saved groove or a vocal kept with it. */
  if (dealHand && dealBpm) {
    S.bpm = dealBpm;
    S.bpmSet = true;
  } else if (!BPMWORLD_OLD) S.bpm = packDealBpm(dealPack) || 118;
  else S.bpm = 118;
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
  S.ancV = 2; /* a new groove hangs on the key (ancCi, 00-core.js) */
  S.half = null;
  S.split = 0;
  S.loopName = '';
  S.loopAuto = false;
  if (typeof AUTO !== 'undefined' && AUTO) AUTO.on = false; /* v1.487 a new groove saves itself from its first pick */
  S.era = 'disco';
  S.pump = 0.12;
  try {
    applyScale();
    setTempoNodes();
    applySounds();
    if (ctx) kitLoad(); /* PERF STAGE 2: as grooveApply */
  } catch (e) {
    quiet(e);
  }
  regenAll(true);
  S.mode = 'walk';
  goStep(0);
  refresh();
  sizeLater();
}
