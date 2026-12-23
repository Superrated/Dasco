/* ---------- PADS: play your own bass and hook (v0.164, replaces the scale strip) ----------
   BASS: six pads by role, ROOT, OCTAVE, 5TH, 3RD, 7TH and LEAD-IN (a semitone under the next chord's root). They follow the chords,
   so ROOT is always the right root, and what you record is stored by role too: change the chords and your line follows.
   HOOK: eight pads, one octave of the scale. The pads that are notes of the chord playing right now light up.
   Slide across the pads to play them one after another.
   RECORD: the loop keeps going round and every pass adds what you play (overdub). Hold ERASE and every note that passes
   under the playhead is wiped. UNDO PASS takes back your last round. SNAP: TIGHT puts notes on the 16ths, HUMAN keeps your timing. */
const played = [];
let liveNote = null;
const BASS_PADS = [
  ['ROOT', '0'],
  ['OCTAVE', 'o'],
  ['5TH', '5'],
  ['3RD', '3'],
  ['7TH', 'b'],
  ['LEAD-IN', 'L']
];
const padCount = () => (S.sel === 'bass' ? 6 : 8);
/* where the playhead is, in 16ths (with the fraction), and which chord is under it */
function padPos() {
  if (!S.playing || !ctx) return null;
  return S.lastAbs + (ctx.currentTime - S.lastT) / sd();
}
function padChord(pos) {
  if (pos == null) return [S.slots[0], halfCi(0) ?? S.slots[1]];
  const vs = (((Math.round(pos) + S.voff) % 64) + 64) % 64,
    hb = halfCi(Math.floor(vs / 16)),
    c = hb != null && vs % 16 >= 8 ? hb : S.slots[Math.floor(vs / 16) % 4],
    n = hb != null && vs % 16 < 8 ? hb : S.slots[(Math.floor(vs / 16) + 1) % 4];
  return !bassFollows() && S.sel === 'bass' ? [holdCi(), holdCi()] : [c, n];
}
/* the note a pad plays right now */
function padPitch(i, pos) {
  const [ci, nci] = padChord(pos);
  if (S.sel === 'bass') {
    const code = BASS_PADS[i][1];
    return (code === 'L' ? bassRoot(nci) - 1 : bassRoot(ci) + bassOff(code, ci)) + 12 * kn('bass', 'oct', 0);
  }
  return leadBase() + SCALE[i % 7] + 12 * Math.floor(i / 7) + 12 * kn('lead', 'oct', 0);
}
function buildGrid() {
  const g = $('#strip');
  const key = S.sel + S.key + S.scale;
  if (g.dataset.k === key) return;
  g.dataset.k = key;
  g.textContent = '';
  const n = padCount();
  g.style.setProperty('--rows', 2);
  g.style.setProperty('--cols', n / 2);
  for (let i = 0; i < n; i++) {
    const c = el('i');
    c.dataset.i = i;
    c.append(
      el('b', '', S.sel === 'bass' ? BASS_PADS[i][0] : nn(padPitch(i, null) % 12)),
      el('small', '', S.sel === 'bass' ? '' : i === 0 || i === 7 ? 'root' : '')
    );
    g.append(c);
  }
  padCtl();
  padLight();
}
/* hook: light up the pads that are notes of the chord under the playhead */
let padLit = -1;
function padLight() {
  if (S.sel !== 'lead') return;
  const pos = padPos(),
    [ci] = padChord(pos);
  if (ci === padLit && pos != null) return;
  padLit = ci;
  const ct = chordNotes(ci, 48, true).map(q => ((q % 12) + 12) % 12);
  [...$('#strip').children].forEach((c, i) =>
    c.classList.toggle('fit', ct.includes(((padPitch(i, pos) % 12) + 12) % 12))
  );
}
setInterval(() => {
  try {
    if (!$('#playrow').hidden) padLight();
  } catch (e) {
    quiet(e);
  }
}, 120);

/* ---------- record, erase, undo ---------- */
S.padRec = false;
S.padSnap = 'tight';
S.padUndo = {};
S.padPass = null;
function padIndex(pos) {
  const P = S.players[S.sel],
    L = P.pat.length || 32;
  return ((((Math.round(pos) + S.voff) % 64) + 64) % 64) % L;
}
function padSnapshot(p) {
  (S.padUndo[p] = S.padUndo[p] || []).push(S.players[p].pat.slice());
  if (S.padUndo[p].length > 20) S.padUndo[p].shift();
}
function padWrite(i, pos) {
  const p = S.sel,
    P = S.players[p];
  if (!P.pat || !P.pat.length) P.pat = Array(32).fill(null);
  const L = P.pat.length,
    pass = Math.floor((Math.round(pos) + S.voff) / L);
  if (S.padPass !== p + pass) {
    padSnapshot(p);
    S.padPass = p + pass;
  }
  const k = padIndex(pos),
    dt = S.padSnap === 'human' ? Math.max(-0.45, Math.min(0.45, pos - Math.round(pos))) : 0;
  const e =
    p === 'bass'
      ? BASS_PADS[i][1] === 'L'
        ? { ln: 1, len: 1 }
        : { tone: BASS_PADS[i][1], len: 1, fix: 1 }
      : { i, len: 1, fix: 1 };
  if (dt) e.dt = dt;
  P.pat[k] = e;
  P.patB = P.pat;
  P.kept = true;
  dropCache(p);
  dirty();
  return { k, start: Math.round(pos) };
}
function padLen(rec) {
  if (!rec || !rec.w) return;
  const P = S.players[rec.p],
    e = P.pat[rec.w.k];
  if (!e) return;
  const end = padPos();
  if (end == null) return;
  e.len = Math.max(1, Math.min(16, Math.round(end) - rec.w.start));
  saveSoon();
}
function padUndo() {
  const p = S.sel,
    st = S.padUndo[p];
  if (!st || !st.length) {
    toast('Nothing to undo yet');
    return;
  }
  const P = S.players[p];
  P.pat = st.pop();
  P.patB = P.pat;
  dropCache(p);
  dirty();
  S.padPass = null;
  saveSoon();
  toast('Last pass undone');
}
/* ERASE: while held, the sequencer wipes this part's note at every step it reaches */
function padEraseStep(x) {
  const p = S.padErase;
  if (!p || !S.players[p]) return;
  const P = S.players[p],
    L = P.pat.length || 32,
    k = x.s % L;
  if (P.pat[k]) {
    P.pat[k] = null;
    P.patB = P.pat;
    dropCache(p);
    dirty();
  }
}
function padCtl() {
  if ($('#padctl')) return;
  const c = el('div', '');
  c.id = 'padctl';
  const rec = btn('● REC', () => {
    ensureAudio();
    S.padRec = !S.padRec;
    if (S.padRec && !S.playing) start();
    S.padPass = null;
    rec.classList.toggle('on', S.padRec);
    rec.textContent = S.padRec ? '● REC ON' : '● REC';
    toast(S.padRec ? 'Recording: every pass adds what you play' : 'Recording off');
  });
  rec.className = 'prec';
  const er = btn('ERASE', () => {});
  er.title = 'Hold: wipes the notes the playhead passes';
  er.className = 'perase';
  const on = () => {
      ensureAudio();
      if (!S.playing) start();
      padSnapshot(S.sel);
      S.padErase = S.sel;
      er.classList.add('on');
    },
    off = () => {
      if (!S.padErase) return;
      S.padErase = null;
      er.classList.remove('on');
      saveSoon();
    };
  er.addEventListener('pointerdown', on);
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => er.addEventListener(n, off));
  const un = btn('UNDO PASS', padUndo);
  const sn = btn('TIGHT', () => {
    S.padSnap = S.padSnap === 'tight' ? 'human' : 'tight';
    sn.textContent = S.padSnap.toUpperCase();
    toast(S.padSnap === 'tight' ? 'Tight: notes land on the 16ths' : 'Human: your own timing is kept');
  });
  c.append(rec, er, un, sn);
  $('#playrow').append(c);
}

/* ---------- play ---------- */
function stripDown(i) {
  ensureAudio();
  if (liveNote && liveNote.i === i) return;
  const slide = !!liveNote;
  stripUp(true);
  const pos = padPos(),
    m = padPitch(i, pos);
  const t = ctx.currentTime;
  const h = S.sel === 'bass' ? bassNote(t, m, null, { slide }) : leadNote(t, m, null, slide);
  liveNote = { i, h, rec: null };
  const a = absNow();
  if (a != null) {
    const r = { p: S.sel, abs: a, m, end: null };
    played.push(r);
    if (played.length > 200) played.shift();
    liveNote.rec = r;
    if (S.padRec && pos != null && S.players[S.sel]) r.w = padWrite(i, pos);
  }
  [...$('#strip').children].forEach((c, k) => c.classList.toggle('hit', k === i));
}
function stripUp(hush) {
  if (!liveNote) return;
  try {
    liveNote.h.stop(ctx.currentTime);
  } catch (e) {
    quiet(e);
  }
  if (liveNote.rec) {
    liveNote.rec.end = absNow();
    if (liveNote.rec.w) padLen(liveNote.rec);
  }
  liveNote = null;
  if (!hush) [...$('#strip').children].forEach(c => c.classList.remove('hit'));
}
