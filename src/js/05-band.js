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
  bass: 'SERGEANT GROOVE',
  keys: 'PROF. RHODES',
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
  $('#wfaceimg').src = bandSrc(p);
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
/* ROUGH DEAL: a card the user picked while it carried dealFit's _clash flag
   (busyClash: a density clash, the dealer's own veto — only reachable when a
   part had fewer than 4 clean candidates). The owner's face shakes. This is
   a density signal, never a pitch-clash claim. */
function bandShake() {
  const b = $('#wfacebox');
  if (!b) return;
  b.classList.remove('bandshake');
  void b.offsetWidth;
  b.classList.add('bandshake');
  setTimeout(() => b.classList.remove('bandshake'), 650);
}
/* IDLE: after ~45 s without a tap (and nothing playing) the header member
   nods off — tilt, dim, still. Any tap wakes the screen. One 5 s timer. */
let bandLastTap = Date.now();
document.addEventListener(
  'pointerdown',
  () => {
    bandLastTap = Date.now();
    document.body.classList.remove('banddoze');
  },
  true
);
setInterval(() => {
  try {
    if (Date.now() - bandLastTap > 45000 && !(typeof S !== 'undefined' && S.playing))
      document.body.classList.add('banddoze');
  } catch (e) {
    quiet(e);
  }
}, 5000);
