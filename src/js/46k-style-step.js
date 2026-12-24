/* ---------- THE STYLE STEP'S CONTROLS (Wim, 2026-12-23: "rate this layer" -> hear it, keep it, one block, faster tempo) ----------
   - GUIDE CHORDS: the step used to play drums only, so MINOR and MAJOR sounded the same. A soft Rhodes now walks the
     groove's own chords (S.slots) here, live only: never in an export, the lab or a plan, and never once your own
     chords play. A key tap strikes at the next 8th; a scale tap runs up the scale first (guideHit).
   - YOURS STAYS: S.bpmMine / S.keyMine are set by a tempo, key or scale tap (also in KEY & TEMPO and by a sample that
     brings its tempo). A STYLE tap then keeps them; the Sergeant's button lets go. A new groove clears both.
   - UNDO sits in BACK's seat (there is no step before this one) and lives as long as this visit to the step.
   - TAP TEMPO: tap the number along to a beat. */
const onStyleStep = () => S.mode === 'walk' && WALK[S.walk.step] === 'style';
let GUIDE = null, /* what the next steps play: { run: 0..7 | null, hit: true } */
  GUIDE_LAST = null; /* the last thing the guide played (tests read it) */
const guideOn = () => onStyleStep() && !(S.walk.cur.keys && !S.players.keys.mute);
/* the guide's chord: close to middle C, whatever the key, so stepping through the keys never jumps an octave */
function guideNotes(ci) {
  const C = CH[ci] || CH[0],
    r = S.key + C.off,
    up = m => {
      while (m < 55) m += 12;
      while (m > 72) m -= 12;
      return m;
    };
  return [pcNear(r % 12, 50), ...new Set(C.v.slice(0, 3).map(q => up(r + q)))].sort((a, b) => a - b);
}
function guideStep(t) {
  if (!guideOn()) return;
  const bs = S.vstep % 16,
    bar = Math.floor(S.vstep / 16),
    d = sd(),
    ci = slotAtS(bar, bs);
  if (GUIDE && GUIDE.run != null) {
    /* the scale, one octave up in 16ths, then the chord */
    if (!GUIDE.run && bs % 2) return;
    const i = GUIDE.run++,
      m = pcNear(S.key, 62) + SCALE[i % 7] + 12 * Math.floor(i / 7);
    GUIDE_LAST = { run: i, notes: [m] };
    rhodesChord(t, [m], d * 0.9, 0.085);
    if (GUIDE.run > 7) GUIDE = { hit: true };
    return;
  }
  const hit = GUIDE && GUIDE.hit && bs % 2 === 0;
  if (!hit && bs !== 0 && bs !== 6) return;
  if (hit) GUIDE = null;
  const notes = guideNotes(ci);
  GUIDE_LAST = { ci, notes };
  /* a long chord on the one, a short push after beat two */
  rhodesChord(t, notes, d * (bs === 6 && !hit ? 2 : 5), bs === 6 && !hit ? 0.038 : 0.052);
}
/* a tap on key or scale is heard at once; with the band stopped it plays by itself */
function guideHit(scale) {
  if (!guideOn()) return;
  ensureAudio();
  if (S.playing) {
    GUIDE = scale ? { run: 0 } : { hit: true };
    return;
  }
  if (!ctx) return;
  const t = ctx.currentTime + 0.05,
    d = sd();
  if (scale)
    for (let i = 0; i < 8; i++)
      rhodesChord(t + i * d, [pcNear(S.key, 62) + SCALE[i % 7] + 12 * Math.floor(i / 7)], d * 0.9, 0.085);
  const notes = guideNotes(0);
  GUIDE_LAST = { ci: 0, notes };
  rhodesChord(t + (scale ? 8 * d : 0), notes, d * 8, 0.055);
}

/* ---------- UNDO on the STYLE step ---------- */
let STYLE_UNDO = [];
/* small = tempo, key and scale only (put back while the band plays on); whole = the groove, for a STYLE tap */
function styleSnap(whole, tag) {
  if (!onStyleStep()) return;
  const top = STYLE_UNDO[STYLE_UNDO.length - 1];
  if (tag && top && top.tag === tag && performance.now() - top.at < 1500) {
    top.at = performance.now(); /* a row of ‹ › taps is one step back */
    return;
  }
  STYLE_UNDO.push({
    tag,
    at: performance.now(),
    cur: { ...S.walk.cur },
    from: SCALE_FROM,
    chordsSet: S.chordsSet,
    s: whole
      ? JSON.parse(JSON.stringify(snapshot()))
      : JSON.parse(
          JSON.stringify({
            bpm: S.bpm,
            bpmSet: S.bpmSet,
            bpmMine: S.bpmMine,
            keyMine: S.keyMine,
            key: S.key,
            scale: S.scale,
            slots: S.slots
          })
        ),
    whole
  });
  if (STYLE_UNDO.length > 20) STYLE_UNDO.shift();
}
function styleUndoClear() {
  STYLE_UNDO = [];
  TAPS = [];
  GUIDE = null;
}
function styleUndo() {
  const U = STYLE_UNDO.pop();
  if (!U) return;
  const was = S.playing;
  if (U.whole && was) stop();
  Object.assign(S, U.s);
  if (U.whole && U.s.dealt == null) delete S.dealt;
  if (U.whole && U.s.world == null) S.world = null;
  S.walk.cur = U.cur;
  S.chordsSet = U.chordsSet;
  SCALE_FROM = U.from;
  applyScale();
  PL.forEach(q => dropCache(q));
  if (U.whole) {
    refreshB();
    applySounds();
    if (ctx) kitLoad();
    PL.forEach(q => delete S.walk.cards[q]);
  }
  setTempoNodes();
  if (U.whole && was) start();
  else if (!U.whole && U.tag !== 'bpm') guideHit();
  sgtSay('As you were: ' + S.bpm + ' BPM, ' + nnFor(S.key, S.key, S.scale) + ' ' + SCALES[S.scale].n.toLowerCase() + '.');
  refresh();
  refreshWalk();
  saveSoon();
}

/* a style or key tapped while a new groove's kits still render: the gate (kitGateBlock, 41-drums.js) waited for the kits
   of the key before the tap, which nobody finished, and the band never started. Ask for the kits of now */
function kitGateNow() {
  if (ctx && !S.playing && kitGateArm) {
    kitLoad();
    if (kitGateReady()) kitGateKick();
  }
}

/* ---------- one way to set tempo, key and scale (this step and the KEY & TEMPO sheet) ---------- */
function setTempoMine(v) {
  v = clamp(Math.round(v), 90, 134);
  if (v === S.bpm && S.bpmMine) return;
  styleSnap(false, 'bpm');
  S.bpm = v;
  S.bpmSet = true;
  S.bpmMine = true; /* yours: a STYLE tap keeps it */
  setTempoNodes();
  modeChip();
  styleFace();
  saveSoon();
}
function setKeyMine(key, scale) {
  const was = S.scale;
  if (key === S.key && scale === was && S.keyMine) return guideHit(true);
  styleSnap(false, key === S.key ? null : 'key');
  S.keyMine = true;
  pickKey({ p: 'key', key, scale, title: nnFor(key, key, scale) + ' ' + SCALES[scale].n, rs: 1 }, true);
  if (was !== scale) {
    PL.forEach(q => dropCache(q));
    scaleFitSay(scaleFitSlots());
  }
  kitGateNow();
  guideHit(was !== scale);
  modeChip();
  dirty();
  refreshWalk();
  saveSoon();
}
/* the numbers on the step follow without a redraw (a tempo tap must not cost a frame) */
function styleFace() {
  document.querySelectorAll('.tapbpm').forEach(x => (x.querySelector('b').textContent = S.bpm));
  const n = document.querySelector('#wcards .wcard.sty.on .bignum');
  if (n) n.textContent = S.bpm;
  const b = $('#wback');
  /* INSTALL sits in this seat until there is something to undo (46c-walk-screen.js) */
  if (b && onStyleStep() && STYLE_UNDO.length && b.classList.contains('winst')) {
    b.classList.remove('winst');
    b.textContent = 'UNDO';
  }
  if (b && onStyleStep()) b.disabled = !STYLE_UNDO.length && !b.classList.contains('winst');
}
let TAPS = [];
/* tap tempo: the middle gap of the last taps; a slow tap at half speed counts double */
function tapTempo(at) {
  if (TAPS.length && at - TAPS[TAPS.length - 1] > 1600) TAPS = [];
  TAPS.push(at);
  if (TAPS.length > 8) TAPS.shift();
  if (TAPS.length === 1 && onStyleStep()) sgtSay('Keep tapping along to the beat.');
  if (TAPS.length < 4) return;
  const g = TAPS.slice(1).map((x, i) => x - TAPS[i]).sort((a, b) => a - b),
    k = g.length >> 1,
    mid = g.length % 2 ? g[k] : (g[k] + g[k - 1]) / 2;
  let v = 60000 / mid;
  while (v < 80) v *= 2;
  while (v > 160) v /= 2;
  setTempoMine(v);
}
function tapBtn() {
  const b = el('button', 'tapbpm');
  b.append(el('small', '', 'TAP'), el('b', '', '' + S.bpm)); /* TAP first in the text, so a hint can name the button; drawn under the number */
  b.setAttribute('aria-label', 'Tempo: tap along to the beat');
  b.addEventListener('pointerdown', e => tapTempo(e.timeStamp || performance.now()));
  b.addEventListener('click', e => e.detail === 0 && tapTempo(performance.now())); /* a keyboard press */
  return b;
}
/* the six scales, full name and mood: the everyday three first */
const SCALE_CHIPS = [
  ['aeolian', 'moody'],
  ['dorian', 'soulful'],
  ['ionian', 'happy'],
  ['harmonic', 'Italo drama'],
  ['phrygian', 'dark, Spanish'],
  ['mixolydian', 'sunny funk']
];
function scaleChips(go) {
  const chips = el('div', 'wkeychips');
  SCALE_CHIPS.forEach(([k, mood]) => {
    const b = el('button', S.scale === k ? 'on' : '');
    b.append(el('b', '', SCALES[k].n), el('small', '', mood));
    b.addEventListener('click', () => go(k));
    chips.append(b);
  });
  return chips;
}
/* TEMPO ‹ 118 › next to KEY ‹ A ›, the scales under them */
function styleKeyRow() {
  const r = el('div', 'wkeyrow'),
    top = el('div', 'wkeytop'),
    cell = (name, down, mid, up) => {
      const c = el('div', 'wkeycell'),
        a = btn('‹', down),
        z = btn('›', up);
      a.setAttribute('aria-label', name + ' down');
      z.setAttribute('aria-label', name + ' up');
      c.append(a, mid, z);
      return c;
    },
    kn0 = el('span', 'wkeyname');
  kn0.append(el('b', '', nnFor(S.key, S.key, S.scale)), el('small', '', 'KEY'));
  top.append(
    cell('Tempo', () => setTempoMine(S.bpm - 1), tapBtn(), () => setTempoMine(S.bpm + 1)),
    cell('Key', () => setKeyMine((S.key + 11) % 12, S.scale), kn0, () => setKeyMine((S.key + 1) % 12, S.scale))
  );
  r.append(top, scaleChips(k => setKeyMine(S.key, k)));
  return r;
}
