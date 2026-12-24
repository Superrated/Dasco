/* ---------- TOUCH (2026-12-21, Wim: "starting to sound good but a little too clean, a bit like a bad GM MIDI player") ----------
   Two things a played instrument does that the band did not:
   1. TOUCH — how hard a note is played changes its TONE, not only its level. The hook already did this (its ladder reads
      velocity); the bass, guitar, Plaits keys, Plaits strings and the string section only got louder or softer. Now a harder
      note is brighter (string brightness, filter envelope amount, Plaits timbre) and a softer one darker.
   2. NOTE VARIATION — no two notes come out of the same mould: each note's brightness moves a few per cent at random.
      The pitch is NOT varied here: drift() (45-sounds.js) already gives every part its few cents, and Wim's tuning test
      (TUNE_TIGHT, 2026-12-17) asked for less of that, not more. The level is not varied either: the FEEL pass already
      humanises velocity (50-sequencer.js feelPass).
   One funnel: miPost (43-mi.js) calls touchNote on every worklet note event before it is posted; the note gets o.br, a
   brightness multiplier (1 = as before). The worklet reads it (mi-worklet.js: BassVoice/BassStrings bright + filter
   envelope, ChankVoice stroke brightness + pick click, LeadVoice cutoff + Plaits timbre for pk / ps / pb, the hs section's
   registration). No o.br = exactly the old sound.
   Velocity units differ per event (the keys post 0.42 at a normal touch, the Plaits bass 2.7, the bass 1 ...), so each
   event type keeps a slow running average of its own log-velocity and TOUCH reads the note against that: a part played
   evenly keeps its usual tone on average, only the accents and the ghosts move.
   EVERYTHING IS IN THESE TABLES. To adjust: change a depth. Off: TOUCH_OFF / NVAR_OFF (TODAY items touch-*, reset by
   tnResetAB). The hook (ev hk / lead) is left alone: it has its own velocity filter and per-note drift. */
let TOUCH_OFF = true; /* off since 2026-12-24: Wim, blind, picked AS IT WAS (touch-vel-f148-live, slight) */
let NVAR_OFF = false;
/* how far velocity moves the tone: brightness x exp(depth x log(vel / the part's usual vel)) */
const TOUCH = { bass: 0.8, pb: 0.8, chank: 0.6, pk: 1.0, ps: 0.6, hs: 0.6 }; /* the guitar's velocities spread widest (ghost strokes): it moves least per step */
/* the per-note spread: brightness x exp(+-spread), uniform */
const NVAR = { bass: 0.05, pb: 0.05, chank: 0.08, pk: 0.07, ps: 0.06, hs: 0.06 };
const TOUCH_MEAN = {};
/* its own random stream: drawing from ARND would move every later drift() value and make the A/B compare two things */
let TOUCH_RS = 0x51ed27;
const TRND = () => {
  TOUCH_RS = (TOUCH_RS + 0x6d2b79f5) | 0;
  let t = Math.imul(TOUCH_RS ^ (TOUCH_RS >>> 15), 1 | TOUCH_RS);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/* back to the start (a render or a TODAY side begins with the same draws every time) */
function touchReset() {
  TOUCH_RS = 0x51ed27;
  for (const k in TOUCH_MEAN) delete TOUCH_MEAN[k];
}
/* BASS BODY and GUITAR DOWN (2026-12-21, Wim: "everything sounds pitched a bit too high"). Measured on f148 part by part:
   the bass was almost a pure fundamental (250 Hz band -16 dB, 1 kHz -30 dB under its 63 Hz band) while the guitar's
   loudest partial sat over an octave above its notes and keys and guitar peaked at 2 kHz: nothing in the low mids told
   the ear where the bass line is, everything it could follow sat high.
   BODY_OFF: every bass tone's filter sits 1.6x higher and the finger/flatwound string layer is louder (mi-worklet.js
   BassVoice, this.bk), so the line's own overtones (200 Hz-1 kHz) speak; clean, no drive (Wim turned the growl down).
   GDOWN_OFF: the guitar strings 20 % less bright and a softer pick click, so the chord's own pitch speaks, not the top. */
let BODY_OFF = false;
let GDOWN_OFF = false;
/* the guitar strip's two GUITAR DOWN filters (built in 40-audio.js): set from the flag, live */
function gdApply() {
  if (!M.gdSh) return;
  M.gdSh.gain.value = GDOWN_OFF ? 0 : -3.5;
  M.gdLo.gain.value = GDOWN_OFF ? 0 : 2;
}
function touchNote(o) {
  if (o.ev === 'bass' && !BODY_OFF) o.body = 1;
  if (o.ev === 'chank' && !GDOWN_OFF) o.gd = 1;
  const k = TOUCH[o.ev];
  if (k == null || (TOUCH_OFF && NVAR_OFF) || !(o.vel > 0)) return;
  let br = 1;
  if (!TOUCH_OFF) {
    const l = Math.log(o.vel),
      m = TOUCH_MEAN[o.ev] ?? l;
    TOUCH_MEAN[o.ev] = m + (l - m) * 0.05;
    br *= Math.exp(k * Math.max(-0.7, Math.min(0.5, l - m)));
  }
  if (!NVAR_OFF) br *= Math.exp((TRND() * 2 - 1) * NVAR[o.ev]);
  o.br = Math.round(br * 1000) / 1000;
}
