/* ---------- ROCKS OVER THE BASS (2026-12-21, Wim: a piano house clip, "I mean this" + "It should also be user tunable,
   not only a card") ----------
   The piano-house / gospel-house move: the bass stays on the chord's root, the hand above it rocks through three shapes
   and comes back, one or two fingers moving at a time:
     SUS   root, 4th, 5th      (Bb Eb F over Bb: tension)
     FOUR  root, 4th, 6th      (Bb Eb G: the IV chord over the root, the "amen" colour)
     HOME  root, 3rd, 5th      (Bb D F: the release; the chord's own third)
   On a sustaining sound (pads, strings, choir) the same three shapes are held instead (ROCK_PAD). On the clip's rhythm, per bar of that chord (16ths): two pickup hits, the sus twice, the IV-over-root, home, and the
   last 16th back on the sus (it leads into the next bar):
     step  0   1   3   6   9   12   15
     shape S   S   S   S   F   H    S
   The bass plays the chord's root already (no slash needed), so the whole move lives in the chords part.

   WHO DECIDES: S.keysRock = null (off) | 'last' (the last chord of the four, the one before home, as in the clip) |
   'first' (the home chord) | 'all'. It is a groove setting the player tunes on the CHORDS page (ROCKS chip, 46d-tweak.js)
   and saves with the groove (GROOVE_FLAGS); a chord card may also be dealt with it (c.f.rock, HOUSE and LIVE about one card in
   four, BOOGIE one in eight; ROCK_DEAL_OFF = never dealt).
   THE HOOK: no rule of its own. The keys funnel's rub guard (keysNote, 42-voices.js) already drops a colour tone a
   semitone from a note another part holds, so a sus 4th against a sung 3rd leaves the root and the 5th for that hit
   (a first try turned every sus under a hook on the 3rd into HOME, and the rock vanished from most grooves). */
let ROCK_DEAL_OFF = false;
const ROCK_FIG = [
  [0, 'S', 1],
  [1, 'S', 1],
  [3, 'S', 2],
  [6, 'S', 2],
  [9, 'F', 2],
  [12, 'H', 2],
  [15, 'S', 1]
];
/* on a sustaining chord sound (pads, strings, choir: no stabs) the same move held: the sus, the four, home */
const ROCK_PAD = [
  [0, 'S', 9],
  [9, 'F', 3],
  [12, 'H', 4]
];
const rockFig = () => (typeof keysKind === 'function' && SUSTAIN.has(keysKind()) ? ROCK_PAD : ROCK_FIG);
const ROCK_NAME = { last: 'LAST CHORD', first: 'FIRST CHORD', all: 'EVERY CHORD' };
/* does the rock play this bar? (the slot that sounds at the bar's start) */
function rockOn(bar) {
  const m = S.keysRock;
  if (!m || VB) return false;
  if (m === 'all') return true;
  const k = slotIx(bar, 0);
  return k != null && (m === 'last' ? k === 3 : k === 0);
}
/* a scale tone above the root: the diatonic 6th (major or minor, whichever the scale has; the major one when both or
   neither fit) */
function rockSixth(rootPc) {
  const sc = (SCALES[S.scale] || SCALES.aeolian).s.map(x => (x + S.key) % 12);
  return sc.includes((rootPc + 9) % 12) ? 9 : sc.includes((rootPc + 8) % 12) ? 8 : 9;
}
/* the three shapes over chord ci, root on the bottom near the keys' home */
function rockShape(ci, sh) {
  const c = CH[ci] || CH[0],
    rpc = (S.key + c.off) % 12,
    r = pcNear(rpc, 57),
    third = c.t[1] || 4,
    fifth = c.t[2] || 7;
  if (sh === 'F') return [r, r + 5, r + rockSixth(rpc)];
  if (sh === 'H') return [r, r + third, r + fifth];
  return [r, r + 5, r + fifth];
}
/* play one 16th of the rock (called by the keys player in place of its own pattern for this bar); true = handled */
function rockStep(x) {
  if (!rockOn(x.bar)) return false;
  const f = rockFig().find(z => z[0] === x.bs);
  if (!f) return true; /* the bar belongs to the rock: the card's own hits rest */
  const cc = x.bs === 15 && x.nci != null ? x.nci : x.kci ?? x.ci;
  let sh = f[1];
  if (sh === 'S' && x.bs === 15 && !rockOn(x.bar + 1)) sh = 'H'; /* the last 16th leads into a bar that does not rock: home */
  const kv = kn('keys', 'vel', 1);
  keysNote(x.t + x.sw + x.f('keys'), keysFloor(rockShape(cc, sh)), f[2] * x.d * 0.92, {
    ci: cc,
    stab: 1,
    rock: sh,
    noCap: 1,
    vel: (x.bs === 0 || x.bs === 1 ? 0.06 : 0.078) * kv * x.hv()
  });
  return true;
}
/* the deal: a chord card may come with the rock (on the card's own dice, so no other card's deal moves) */
function rockDeal(c) {
  if (ROCK_DEAL_OFF || !c || !c.f || SUSTAIN.has(c.snd)) return null; /* a piano move: stab sounds only */
  const w = typeof worldId === 'function' ? worldId() : null,
    p = { french: 0.25, ny: 0.25, live: 0.25 /* was 0.125; Wim, blind, 2026-12-24: the rocking last chord wins in LIVE */, boogie: 0.125 }[w] || 0;
  if (!p) return null;
  const h = ((((c.rs || 1) * 2654435761) >>> 0) % 1000) / 1000;
  return h < p ? (h < p * 0.8 ? 'last' : 'first') : null;
}
