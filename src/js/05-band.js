/* ---------- v1.751 BAND A: the animal musicians' faces ----------
   Drawn pixel-art strips (one animal per sheet, generated individually in the
   approved band's style) live as data URIs in shell.html (#bandsrc). A face is
   a square window over its strip; the strip slides in steps, so the animal
   plays. BAND_FACE maps a part (or walk step) to its player's strip. */
const BAND_FACE = {
  drums: 'drums',
  bass: 'bass',
  keys: 'keys',
  chank: 'chank',
  perc: 'perc',
  lead: 'lead',
  hstr: 'hstr',
  vox: 'lead',
  sample: 'perc',
  smp: 'perc'
};
const BAND_NAME = {
  drums: 'OTTO',
  bass: 'SERGEANT',
  keys: 'RHODES',
  chank: 'FOXY',
  perc: 'MAMBO',
  lead: 'LOLA',
  hstr: 'ODETTE'
};
/* the names as the finish-screen bow speaks them */
const BAND_FULL = {
  drums: 'OTTO',
  bass: 'SERGEANT',
  keys: 'RHODES',
  chank: 'FOXY',
  perc: 'MAMBO',
  lead: 'LOLA',
  hstr: 'ODETTE'
};
/* every strip carries SIX frames (Wim, 2026-12-13: "6 frames per character") —
   the animation is one steps(6) slide for the whole band, no per-member counts */
function bandSrc(part) {
  const f = BAND_FACE[part] || part,
    s = document.getElementById('bandsrc-' + f);
  return s ? s.src : '';
}
/* BAND C: every member also carries a 3-frame expression strip (happy, wince,
   sleepy — in that order) on #bandx-*. The header face swaps to it while a
   reaction lasts; the frame is a static offset class (xf0/xf1/xf2). */
function bandXSrc(part) {
  const f = BAND_FACE[part] || part,
    s = document.getElementById('bandx-' + f);
  return s ? s.src : '';
}
function headFace(p) {
  const img = $('#wfaceimg');
  if (!img) return;
  const box = $('#wfacebox');
  let xf = -1;
  if (typeof S !== 'undefined' && S._yay && Date.now() < S._yay.until && S._yay.p === p) xf = 0;
  else if (box && box.classList.contains('bandshake')) xf = 1;
  else if (document.body.classList.contains('banddoze')) xf = 2;
  if (xf >= 0) {
    img.src = bandXSrc(p);
    img.className = 'xf' + xf;
  } else {
    img.src = bandSrc(p);
    img.className = '';
  }
}
/* SMALL FACES (Wim, 2026-12-14): at strip size (~26px) and in the writer's
   jump row (~30px) the big art rescaled reads muddy — those places wear
   native 32x32 pixel-art faces instead (pxsrc-* in shell.html, drawn from
   the approved strips at that resolution, palette-limited, Sergeant's
   pink lens placed by hand). The big art keeps the header, the LAYERS
   sheet and the stage. */
function pxFaceEl(part, cls) {
  const f = BAND_FACE[part] || part,
    w = el('span', 'bandface pxface ' + (cls || ''));
  w.dataset.bp = part;
  const im = el('img'),
    s = document.getElementById('pxsrc-' + f);
  im.src = s ? s.src : bandSrc(part);
  im.alt = '';
  w.append(im);
  return w;
}
function bandFaceEl(part, cls) {
  const f = BAND_FACE[part] || part,
    w = el('span', 'bandface ' + (cls || ''));
  w.dataset.bp = part;
  const im = el('img');
  im.src = bandSrc(part);
  im.alt = '';
  w.append(im);
  return w;
}
/* the walk header: the current step's player beside Sgt. Groove's bubble.
   While a ★ celebration runs (bandYay), the celebrating member holds the
   header even if the step has already moved on. */
function bandHead() {
  const box = $('#wface');
  if (!box || typeof WALK === 'undefined') return;
  const yay = typeof S !== 'undefined' && S._yay && Date.now() < S._yay.until ? S._yay : null,
    /* BAND B (Wim, 2026-12-13): the code-drawn canvas dog is gone — the step's
       player sits in his slot, left of the bubble. Steps with no player of
       their own (style, mix) get the drawn Sergeant himself. */
    p = yay ? yay.p : BAND_FACE[WALK[S.walk.step]] ? WALK[S.walk.step] : 'bass',
    f = BAND_FACE[p];
  box.hidden = false;
  headFace(p);
  const fb = $('#wfacebox');
  fb.classList.toggle('bandyay', !!yay);
  fb.classList.toggle('live', !!yay);
  fb.dataset.bp = p === 'vox' ? 'vox' : p === 'sample' ? 'perc' : p;
  $('#wfacename').textContent = BAND_NAME[f];
}

/* ---------- BAND B: reactions — charm is behaviour, not decoration ----------
   The faces used to animate on a free-running 1.5 s CSS loop: always, at any
   tempo, even when nothing played. Now a face moves only while its part
   actually sounds. The sequencer's uiQ (what the user hears, step by step)
   feeds bandStep(); a part stays live for a beat and a half after its last
   onset. All animation is transform-only steps() on the strip, and in LIGHT
   (ecoFx) nothing animates at all — strictly less work than the old loop. */
const BAND_LIVE = {}; /* part -> timestamp (ms) until which its face plays */
let bandDurBpm = 0;
function bandStep(u) {
  if (typeof S === 'undefined' || !S.playing || S.mode !== 'walk') return;
  const now = performance.now(),
    beat = 60000 / (S.bpm || 120);
  if (S.bpm !== bandDurBpm) {
    bandDurBpm = S.bpm;
    document.documentElement.style.setProperty('--banddur', ((2 * beat) / 1000).toFixed(3) + 's');
  }
  const onset = e => !!e && (typeof e !== 'object' || Object.keys(e).length > 0);
  ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr'].forEach(p => {
    const P = S.players[p];
    if (!P || P.mute || !P.pat || (typeof walkInOn === 'function' && !walkInOn(p))) return;
    if (S.walkSolo && S.walkSolo !== p) return;
    if (onset(P.pat[u.s])) BAND_LIVE[p] = now + beat * 1.5;
  });
  try {
    if (S.vox && S.vox.some(q => q.liveEnd > ctx.currentTime)) BAND_LIVE.vox = now + beat * 1.5;
  } catch (e) {
    quiet(e);
  }
  bandFaces(now);
}
function bandFaces(now) {
  const lite = typeof ecoFx === 'function' && ecoFx();
  document.querySelectorAll('.bandface[data-bp]').forEach(w => {
    const live = !lite && !!BAND_LIVE[w.dataset.bp] && BAND_LIVE[w.dataset.bp] > now;
    if (w._bl !== live) {
      w._bl = live;
      w.classList.toggle('live', live);
    }
  });
}
/* ★ CELEBRATION (Wim's ruling, 2026-12-13): the ONLY celebration trigger is a
   card earning its ★ — kept twice, counted by pickCommit in 47-groove.js.
   No groove-complete celebration, no deal-quality judge (item 3's clash floor
   was measured uncorrelated with rendered clash and never shipped). */
function bandYay(p) {
  if (!BAND_FACE[p]) return;
  S._yay = { p, until: Date.now() + 1300 };
  bandHead();
  /* the bubble follows the face: while the celebrating member holds the header, their own ★ line is what it says
     (goStep's greeting waits out the celebration — see the yay gate there) */
  if (typeof sgtSay === 'function' && typeof BAND_YAY !== 'undefined' && BAND_YAY[p]) sgtSay(BAND_YAY[p]);
  setTimeout(() => {
    if (S._yay && Date.now() >= S._yay.until) {
      S._yay = null;
      bandHead();
    }
  }, 1400);
}
/* ROUGH DEAL: a card the user picked while it carried dealPass's _clash flag
   (busyClash: a density clash, the dealer's own veto — only reachable when a
   part had fewer than 4 clean candidates). The owner's face shakes. This is
   a density signal, never a pitch-clash claim. */
function bandShake() {
  const b = $('#wfacebox');
  if (!b) return;
  b.classList.remove('bandshake');
  void b.offsetWidth;
  b.classList.add('bandshake');
  bandHead();
  setTimeout(() => {
    b.classList.remove('bandshake');
    bandHead();
  }, 650);
}
/* IDLE: after ~45 s without a tap (and nothing playing) the header member
   nods off — tilt, dim, still. Any tap wakes the screen. One 5 s timer. */
let bandLastTap = Date.now();
document.addEventListener(
  'pointerdown',
  () => {
    bandLastTap = Date.now();
    document.body.classList.remove('banddoze');
    bandHead();
  },
  true
);
setInterval(() => {
  try {
    if (Date.now() - bandLastTap > 45000 && !(typeof S !== 'undefined' && S.playing)) {
      document.body.classList.add('banddoze');
      bandHead();
    }
  } catch (e) {
    quiet(e);
  }
}, 5000);

/* ---------- BAND C STAGE: the band as a retro sprite scene ----------
   An empty-stage plate + one sprite strip per member, animated by code —
   no video. Every member runs on their own numbers (frame-loop length,
   bob period, phase), all derived from the song's tempo, so the band
   cannot move in lockstep; on the finish screen the tempo is the finished
   song's own. In LIGHT (ecoFx) the scene is a still. */
const STAGE_LAYOUT = [
  /* part, centre-x %, baseline %, height %, beats per 6-frame loop, bob beats, bob phase, sway */
  /* A BAND ON A STAGE (2026-12-23, Wim: first "they are randomly everywhere", then of two even rows "a bit too grid like"): Otto up on
     his podium, Rhodes and Mambo lower beside him, Lola a step forward as the singer, the others in a loose curve round her.
     Every face and every instrument stays in sight */
  ['keys', 19, 66, 41, 8, 2, 0.0, false],
  ['drums', 47, 58.5, 43, 3, 1, 0.0, false],
  ['perc', 79, 66.5, 40, 4, 1, 0.25, false],
  ['bass', 13, 94, 41, 6, 1, 0.5, false],
  ['chank', 35, 98, 42, 6, 1, 0.0, false],
  ['lead', 60.5, 99.5, 47, 8, 2, 0.5, true],
  ['hstr', 87, 95, 41, 12, 2, 0.0, true],
];
const STAGE_ORDER = ['drums', 'bass', 'chank', 'perc', 'keys', 'hstr', 'lead'];
const STAGE_FPHASE = { keys: 0.15, drums: 0.0, perc: 0.6, bass: 0.35, chank: 0.8, lead: 0.45, hstr: 0.25 };
function buildStage(mode) {
  const bpm = (typeof S !== 'undefined' && S.bpm) || 112;
  const beat = 60 / bpm;
  const stage = el('div', 'stage');
  stage.dataset.bpm = bpm;
  if (typeof ecoFx === 'function' && ecoFx()) stage.classList.add('still');
  const plate = el('img', 'stageplate');
  plate.src = document.getElementById('stagesrc-plate').src;
  plate.alt = '';
  stage.append(plate);
  /* the riser is the plate's own stage edge, lights and all */
  const rise = el('div', 'stgrise');
  rise.style.backgroundImage = 'url(' + plate.src + ')';
  const pod = rise.cloneNode();
  pod.classList.add('pod');
  stage.append(pod, rise);
  STAGE_LAYOUT.forEach(([p, x, base, h, fBeats, bBeats, phase, sway]) => {
    const m = el('div', 'stm ' + (sway ? 'sway' : 'bob'));
    m.style.left = x + '%';
    m.style.bottom = 100 - base + '%';
    m.style.height = h + '%';
    m.style.aspectRatio = '1';
    m.style.animationDuration = (bBeats * beat).toFixed(3) + 's';
    m.style.animationDelay = (-phase * beat).toFixed(3) + 's';
    const f = el('div', 'stmf');
    f.style.backgroundImage = 'url(' + document.getElementById('stagesrc-' + p).src + ')';
    f.style.animation = 'stmframes ' + (fBeats * beat).toFixed(3) + 's step-end infinite';
    f.style.animationDelay = (-STAGE_FPHASE[p] * fBeats * beat).toFixed(3) + 's';
    m.append(f);
    stage.append(m);
    if (mode === 'welcome') m.style.transitionDelay = (STAGE_ORDER.indexOf(p) * beat).toFixed(3) + 's';
  });
  if (mode === 'welcome') {
    stage.classList.add('enter');
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('in')));
  }
  return stage;
}
