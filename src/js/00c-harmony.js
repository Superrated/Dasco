/* ---------- THE LAYERS AGREE ON THE CHORD (align-to-corpus stage E, harmony, 2026-12-18) ----------
   Measured on 200 dealt grooves against 217 record sections (tools/lab/harmlook.py, the board's chord reader on both
   sides): keys and guitar sat on the chord's root 16-21% of their note-time (records 26-39%, ITALO keys 39%) and on the
   flat 7th 10-16% (records 4-9%); a 7th sounded in 55-60% of half bars (records 33-52%, ITALO 37%); dominant chords
   under 17% (12%). Three causes, three switches:
   - COLOUR: the keys card's per-world colour weights (46a-cards.js) asked worldId(), the PACK's world tag (sunset,
     cosmic, ...), so 'live' and 'boogie' almost never matched and nearly every groove took the default mix, led by
     the rootless 9th: 'nine' was the colour of 40% of grooves in every world. Here the Sound World (S.world) picks,
     from palettes read off records (docs/archive/lanes/chords.md: ITALO triad-led, LIVE 7ths mixed with triads, BOOGIE
     the 7ths and sus of funk). A shuttle card's own colour still wins.
   - DOMINANTS: the softened dominants of the chords lane (DOMSOFT, 00-core.js) become the world's default: on
     records the bare dominant 7th comes as a sus4 (LIVE) or as a 6 / plain major chord (ITALO, BOOGIE: its sus4 form
     still read as a dominant 7th in 21% of half bars, records 12%).
   - ROOT: a voicing without the root (the 9th, 13th, quartal and 6/9 colours) puts the root in place of its 5th, in the
     octave next to it (stage D's open voicing made the room), so the keys state the chord.
   EVERYTHING IS IN THIS TABLE. To adjust: change a weight. One switch off: on: false. All of it back: HARM_OLD = true
   (TODAY items harm-*, reset by tnResetAB). HOUSE (french) is not steered (plan, decision 4): it keeps today's colours. */
let HARM_OLD = false;
/* CHORDS BATCH 2 stage C2 steps 1-2 (Wim 2026-12-19, his house checklist; his Dec 17 decision "HOUSE m7/m9 stabs"): HOUSE
   ('french') joins for the colour and the dominants, not the root (a rootless deep-house voicing over the bass is the
   genre). Colour: m7 / maj7 stabs lead ('seven'), 9ths as sauce ('nine'), a plain triad now and then ("strip the 7th off
   one chord if the stack gets too syrupy"), the deep-house quartal and a little sus. Dominants: 'six' (the bVII of a minor
   key loses its flat 7th: G6 / plain G instead of G9, as in his Am7 - G - Fmaj7 - G). HARM_HOUSE_OFF = HOUSE as before. */
let HARM_HOUSE_OFF = false;
let HARM_COLFORCE = null; /* TODAY: a colour name = the whole band plays it (chordColour), whatever the keys card dealt */
let HARM_ONLY = null;
let HARM_ANYWORLD = null; /* lab only (the scorecard's frozen grooves carry no Sound World): a world name = a groove without one is steered as that world */ /* TODAY: 'col' | 'dom' | 'root' = only that switch acts (an item judges one change) */
const HARM = {
  worlds: ['live', 'boogie', 'italo', 'cosmic', 'ny'] /* Sound Worlds (S.world); 'french' = HOUSE: see HARM_HOUSE_OFF */,
  house: ['col', 'dom'] /* the switches HOUSE takes part in (stage C2) */,
  col: {
    on: true,
    /* weights per colour; they need not sum to 1 (the remainder goes to the first) */
    live: [['seven', 0.3], ['triad', 0.2], ['six', 0.16], ['nine', 0.12], ['sus', 0.1], ['spread', 0.07], ['thirteen', 0.05]],
    boogie: [['seven', 0.22], ['triad', 0.18], ['thirteen', 0.15], ['six', 0.14], ['sus', 0.12], ['nine', 0.11], ['spread', 0.08]],
    italo: [['triad', 0.46], ['sus', 0.14], ['six', 0.12], ['seven', 0.12], ['spread', 0.08], ['nine', 0.08]],
    french: [['seven', 0.4], ['nine', 0.25], ['triad', 0.14], ['quartal', 0.11], ['sus', 0.05], ['spread', 0.05]],
    alias: { cosmic: 'italo', ny: 'live' }
  },
  dom: { on: true, live: 'sus', boogie: 'six', italo: 'six', cosmic: 'six', ny: 'sus', french: 'six' },
  root: { on: true, cols: ['nine', 'thirteen', 'quartal', 'six'] /* the colours whose voicing leaves the root out */ }
};
/* the switch's settings, or null when it does not apply (old flag, another switch judged alone, a world not steered).
   No Sound World (an old groove, a fresh app) = not steered: a saved groove keeps its chords. */
function harmCfg(k) {
  if (HARM_OLD || (HARM_ONLY && HARM_ONLY !== k)) return null;
  const c = HARM[k];
  if (!c || !c.on) return null;
  const w = harmWorld();
  if (w === 'french') return !HARM_HOUSE_OFF && HARM.house.includes(k) ? c : null;
  return w && HARM.worlds.includes(w) ? c : null;
}
const harmWorld = () => (typeof spreadWorld === 'function' && spreadWorld()) || HARM_ANYWORLD || null;
/* COLOUR: the Sound World's pick for a keys card, from one random number r (the deal draws exactly one either way, so
   every later card deals the same), or null = the old weights */
function harmColPick(r) {
  const c = harmCfg('col');
  if (!c) return null;
  const w = harmWorld(),
    L = c[c.alias[w] || w];
  if (!L) return null;
  for (const [name, w] of L) if ((r -= w) < 0) return name;
  return L[0][0];
}
/* DOMINANTS: the softening mode applyScale uses (DOMSOFT set by hand, a TODAY item, wins) */
function harmDom() {
  const c = harmCfg('dom');
  return (c && c[harmWorld()]) || 0;
}
const domSoftMode = () => DOMSOFT || harmDom();
/* ROOT: a rootless keys voicing gets the root in place of its 5th (or under its lowest note when it has no 5th and
   there is room above the floor). The keys' floor and the bass stay below it. */
function harmRoot(v, ci) {
  const c = harmCfg('root');
  if (!c || !v || v.length < 3 || !CH[ci] || !c.cols.includes(chordColour())) return v;
  const rp = (S.key + CH[ci].off) % 12,
    pc = m => ((m % 12) + 12) % 12;
  if (v.some(m => pc(m) === rp)) return v;
  const floor = typeof spreadKeysFloor === 'function' && SPREAD.keys ? spreadKeysFloor(SPREAD.keys) : 52,
    f = v.findIndex(m => pc(m - rp) === 7);
  const n = v.slice();
  if (f >= 0) {
    const dn = n[f] - 7,
      up = n[f] + 5;
    const pick = dn >= floor && !n.includes(dn) ? dn : !n.includes(up) ? up : null;
    if (pick == null) return v;
    n[f] = pick;
  } else {
    const lo = Math.min(...n);
    let r = lo - pc(lo - rp);
    if (r === lo) return v;
    if (r < floor) return v;
    n.push(r);
  }
  return n.sort((a, b) => a - b);
}
/* TODAY: put one side of a harm item in place. x.only = the switch judged ('col' | 'dom' | 'root'), x.col = the colour
   the 'col' side plays on the saved groove (the colour its world would deal). Re-applies the scale (the dominants live
   in CH) and drops the plan caches (domSoftSet), so it works on a playing groove too. */
function harmSide(x, on) {
  HARM_OLD = !on;
  HARM_ONLY = x.only || null;
  HARM_COLFORCE = on && x.col ? x.col : null;
  domSoftSet(DOMSOFT);
}
/* TODAY (stage C2, kind 'hharm'): a HOUSE groove with the new palette / dominant (on) or HOUSE as before (off). x.only =
   the switch judged; x.col / x.colOld = the colour each side plays (a frozen groove carries the colour it was dealt) */
function harmHouseSide(x, on) {
  HARM_OLD = false;
  HARM_HOUSE_OFF = !on;
  HARM_ONLY = on ? x.only || null : null;
  HARM_COLFORCE = on ? x.col || null : x.colOld || null;
  domSoftSet(DOMSOFT);
}
/* STRINGS: hold the plain triad when the band's colour is the triad (strNotes) */
const harmStrTriad = () => !!harmCfg('col') && chordColour() === 'triad';
