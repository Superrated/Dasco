/* ---------- PATTERN B HAS CHORDS OF ITS OWN (2026-12-25, Wim: "Make the b chords exactly like a") ----------
   The CHORDS page in B is the page of A: a card there brings its own progression, and every part of B follows it by the same rules as in A (RIDES, STAYS). The key and the
   scale stay the song's. B's progression lives in S.patB.ch ({slots, half, split, slotBass, chordRate}; absent = A's), so it travels with every save and UNDO of pattern B;
   while B's pages are open the two have changed places and A's waits in CH_A. In a song the change falls at the start of a block, where BRIDGE changes chords too (barStart),
   and each step of a B bar runs with B's progression in place (chStep / chStepEnd). Test chords_of_b_play_like_a: note for note what the same chords play as A's own. */
const CH_KEYS = ['slots', 'half', 'split', 'slotBass', 'chordRate'];
let CH_A = null /* A's, while B's is in place */,
  CH_STEP = false;
const chGrab = () => JSON.parse(JSON.stringify(Object.fromEntries(CH_KEYS.map(k => [k, S[k] === undefined ? null : S[k]])))),
  chSlot = () => (CH_A ? 'B' : 'A'),
  chOwn = () => !!(CH_A || (S.patB && S.patB.ch));
function chSet(o) {
  CH_KEYS.forEach(k => (o[k] == null && k !== 'half' ? delete S[k] : (S[k] = o[k])));
}
/* references, no copies: this runs twice a step */
const chRef = () => Object.fromEntries(CH_KEYS.map(k => [k, S[k] === undefined ? null : S[k]]));
function chToB() {
  if (CH_A || !S.patB || !S.patB.ch) return false;
  CH_A = chRef();
  chSet(S.patB.ch);
  return true;
}
function chToA() {
  if (!CH_A) return;
  if (S.patB) S.patB.ch = chRef();
  chSet(CH_A);
  CH_A = null;
}
const chSame = (a, b) => JSON.stringify([a.slots, a.half && a.half.some(x => x != null) ? a.half : 0, a.split || 0, (a.slotBass || []).some(x => x != null) ? a.slotBass : 0, a.chordRate === 2 ? 2 : 1]) ===
  JSON.stringify([b.slots, b.half && b.half.some(x => x != null) ? b.half : 0, b.split || 0, (b.slotBass || []).some(x => x != null) ? b.slotBass : 0, b.chordRate === 2 ? 2 : 1]);
/* the pages go to this pattern (pbEnter). B opens with a copy of A's; left as it was, there is one progression again */
function chPages(to) {
  if (to === 'B') {
    if (CH_A || !S.patB) return;
    if (!S.patB.ch) S.patB.ch = chGrab();
    chToB();
  } else {
    chToA();
    if (S.patB && S.patB.ch && chSame(S.patB.ch, chGrab())) delete S.patB.ch;
  }
}
function chWith(pat, fn) {
  if (!chOwn() || pat === chSlot()) return fn();
  if (pat === 'B') {
    chToB();
    try {
      return fn();
    } finally {
      chToA();
    }
  }
  chToA();
  try {
    return fn();
  } finally {
    chToB();
  }
}
/* playing: this bar's progression in place, until the end of the step */
function chStep(b) {
  if (S.mode !== 'track' || !S.patB || !S.patB.ch || PB_CTX === 'B') return false;
  const want = barPat(b);
  if (want === chSlot()) return false;
  want === 'B' ? chToB() : chToA();
  CH_STEP = want === 'B';
  PL.forEach(q => dropCache(q)); /* what a part worked out over the other chords */
  return true;
}
function chStepEnd() {
  if (!CH_STEP) return;
  CH_STEP = false;
  chToA();
}
/* the pattern the next block plays, for the bar that leans into it */
function chNextPat() {
  const F = songOrder(),
    i = S.auto ? (S.songPos + 1) % F.length : null,
    k = peekNext();
  return BLOCKS[k] ? pbTileOf(BLOCKS[k].id, i != null ? blkSetAt(i) : blkSet(BLOCKS[k].id)) : 'A';
}
