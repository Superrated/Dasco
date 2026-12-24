/* ---------- PHRASE ENDS: ONE OWNER (align-to-corpus stage A, 2026-12-18) ----------
   At the end of bars 4 and 8 the engine had many mechanisms firing together: the drummer's fill, the snare
   pickups, the bass's written ending and approaches, the keys' push and lift, the guitar's fill, the hook's
   lift, the strings' answer, the flourish and the band hit. On the 200 lab grooves nearly four of the five
   pitched parts played a new rhythm there (records: under one) and 92% of the parts left their usual bar.

   Now ONE part owns each phrase end of the groove (the drummer by default, Wim's decision for every world);
   every other part plays its usual bar: for a two-bar pattern bar 4 is bar 2 again, and its play-time
   phrase-end figures stand down. The hook's written line is left as it is (its fourth bar is the melody, not a
   fill); the hook only gives up its run when it does not own the phrase end. A locked part and a part the user
   wrote keep their written fourth bar. The owner is picked per groove from the groove's own numbers, so it is
   the same on every pass. A pitched owner is the part whose card asks for runs (or a keys card with a LIFT),
   else the world's own part; a card that plays mostly at the phrase end always owns it.

   Scope: the groove, not the song: the song's sections keep the arranger's fill plan.
   PHRASE_OWN_OLD = the phrase ends as before (reset by tnResetAB). */
let PHRASE_OWN_OLD = false;
/* THE SOFT SNARE PICKUP (the drummer's ghost on the last 16th, in every second bar or more): on the records the
   snare plays 2% of its hits there, ours 13 to 16%, and four fifths of those are this one ghost. It is a feel
   element, and the standing rule (HANDOFF, 2026-12-13) is that ghost notes are not steered on the corpus (fan
   transcriptions rarely write them). So the pickup STAYS until Wim's ear has judged it: PICKUP_OLD = true keeps
   it, false leaves it out of the groove (TODAY 'drum-pickup-ghost'). */
let PICKUP_OLD = true;
/* how often a pitched part (not the drummer) owns the end of bar 4 / bar 8 */
const POWN_PITCHED = [0.2, 0.4];
const POWN = { key: '', own: null, card: false },
  POWN_USUAL = new WeakMap();
/* IN A SONG (roadmap phase 1, 2026-12-24): the same rule. A bar with a planned fill belongs to the drummer, a bar with the band hit to the whole band;
   otherwise the groove's own pick. PSONG_OFF = the song as before */
let PSONG_OFF = false;
const pownLive = x => !PHRASE_OWN_OLD && !S.flForce && (!x.track || (!PSONG_OFF && !!x.b));
function pownSeed() {
  const P = S.players;
  let h = 17;
  for (const p of ['drums', 'bass', 'keys', 'chank', 'lead', 'hstr']) h = (h * 31 + ((P[p] && P[p].rs) || 1)) % 1000003;
  return h + (S.slots || []).reduce((a, c) => a * 7 + c, 3);
}
/* a part whose card plays (mostly) at the phrase end: half or more of its starts sit in bar 4. That card IS a
   phrase-end figure (stabs at the turn, a run back to the hook), so it owns the phrase end it plays in. */
function pownEndCard(p) {
  const L = S.players[p] && S.players[p].pat ? patFor(p, 'A') : null;
  if (!L || L.length < 64) return false;
  let all = 0,
    end = 0;
  for (let s = 0; s < 64; s++)
    if (L[s] && Object.keys(L[s]).length) {
      all++;
      if (s >= 48) end++;
    }
  return end >= 2 && end * 2 >= all;
}
/* the parts that may own a phrase end besides the drummer: they play, and they have something to say there.
   [parts, must]: must = a phrase-end card is among them, so the drummer stands down */
function pownCands() {
  /* does the part play in the groove: its musical presence, never its mute switch, and not x.on (whose room-for-
     the-fill rule asks who owns the phrase end) */
  const here = p => {
    if (!S.players[p] || !S.players[p].pat || (typeof smpPartOn === 'function' && !smpPartOn(p))) return false;
    if (S.mode !== 'walk') return true;
    const i = WALK.indexOf(p);
    return i >= 0 && (i <= S.walk.step || !!S.walk.cur[p]);
  };
  const ends = ['hstr', 'lead', 'keys', 'chank', 'bass'].filter(p => here(p) && pownEndCard(p));
  if (ends.length) return [ends, true];
  const w = typeof worldId === 'function' ? worldId() : null,
    can = FL_PARTS.filter(p => here(p) && flRuns(p) >= 0),
    card = can.filter(p => flCard(p));
  /* the keys cannot flourish, but a keys card with a LIFT asks for the phrase end */
  if (S.keysLift && here('keys')) card.push('keys');
  if (card.length) return [card, false];
  if (w && can.includes(FL_WORLD[w])) return [[FL_WORLD[w]], false];
  return [can, false];
}
/* who owns the end of this bar (bar 4 or 8 of the eight): 'drums' or a pitched part; null in any other bar */
/* in a song the band hit lands once per block, at its fourth bar, and never on top of a fill */
const pownBandHit = x => !!(x.track && x.b && x.b.i === 3 && SYN('hits') && !(x.b.tomFill || x.b.fill || x.b.roll));
function pownOwner(x) {
  if (!pownLive(x) || x.bar % 4 !== 3) return null;
  /* decided once per bar (the first step that asks), from the groove's own numbers: the same on every pass */
  const seed = pownSeed(),
    key = x.bar + '|' + seed;
  if (POWN.key !== key) {
    const b = x.track ? x.b : null;
    if (b && (b.tomFill || b.fill || b.roll || b.eroll || b.strRun || pownBandHit(x))) {
      POWN.key = key;
      POWN.card = false;
      POWN.own = 'drums';
      return POWN.own;
    }
    const [C, must] = pownCands(),
      e = x.bar % 8 === 7 ? 1 : 0,
      drums = !!(S.players.drums && S.players.drums.pat);
    POWN.key = key;
    POWN.card = must;
    POWN.own =
      !C.length || (!must && drums && hash01(seed * 3 + e * 101 + 5) >= POWN_PITCHED[e])
        ? 'drums'
        : C[Math.floor(hash01(seed * 5 + e * 211 + 9) * C.length) % C.length];
  }
  return POWN.own;
}
/* may this part play its phrase-end material in this bar: always outside a phrase end, and at one only as its owner */
const pownMay = (p, x) => !pownLive(x) || x.bar % 4 !== 3 || pownOwner(x) === p;
/* a part's usual bars: a two-bar pattern written out over four bars (bar 3 is bar 1 again, bar 2 plays) plays bar 2
   again in bar 4, the ending left out. A pattern that is four bars long by itself is left as written.
   Events are shared, never edited. */
function pownUsual(p, L) {
  if (!L || L.length < 64) return L;
  let u = POWN_USUAL.get(L);
  if (u) return u;
  const on = e => !!(e && Object.keys(e).length),
    same = (a, b) => {
      for (let s = 0; s < 16; s++) if (on(L[a + s]) !== on(L[b + s])) return false;
      return true;
    },
    plays = a => {
      for (let s = a; s < a + 16; s++) if (on(L[s])) return true;
      return false;
    };
  /* bars 1 and 3 alike: the same starts, or one start apart in a bar of three or more */
  let diff = 0,
    all = 0;
  for (let s = 0; s < 16; s++) {
    if (on(L[s]) !== on(L[32 + s])) diff++;
    if (on(L[s]) || on(L[32 + s])) all++;
  }
  u = L;
  if ((diff === 0 || (diff === 1 && all >= 3)) && plays(16) && !same(16, 48)) {
    u = L.slice();
    for (let s = 0; s < 16; s++) u[48 + s] = L[16 + s];
  }
  POWN_USUAL.set(L, u);
  return u;
}
/* the drums without the soft pickup ghost on the last 16th of a bar (PICKUP_OLD = false) */
const POWN_NOGH = new WeakMap();
function pownNoPickup(L) {
  if (!L) return L;
  let u = POWN_NOGH.get(L);
  if (u) return u;
  u = L;
  if (L.some((e, s) => e && e.gh && e.gh <= 0.3 && s % 16 === 15)) {
    u = L.slice();
    for (let s = 15; s < u.length; s += 16)
      if (u[s] && u[s].gh && u[s].gh <= 0.3) {
        u[s] = { ...u[s] };
        delete u[s].gh;
      }
  }
  POWN_NOGH.set(L, u);
  return u;
}
