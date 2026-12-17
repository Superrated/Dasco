/* ---------- STRING MOVES (cards-out-of-code, phase 3: the strings are data) ----------
   The strings tables of this file — STR_CONV, STR_WRITTEN, STR_OST and the
   baked bars 3-4 (STR_TAIL) — live in data/strings.json now and land here
   through loadStrings(), which 05-data.js calls once the data files have
   landed (the boot sits behind that barrier, so no dealer ever reads a
   table that has not arrived). What stays in this file is the code that
   acts on them: strWritten and strOst (a card picks one of the written
   lines / ostinato patterns), str4's tail splice, and the one builder
   that is still a builder (the walk, below). Provenance of the data
   file: tools/extract-phase3.mjs — it evaluates the pre-extraction file
   once and runs the old str4 builders over each style's canonical bars
   1-2; the comments that lived with the tables are in that script's
   header and in this file's git history. Design: dasco-cards-data/
   DESIGN.md §1.4.
   The formats the data is written in:
   - STR_WRITTEN: [step, scale degree (7 = the key note an octave up),
     length in 16ths, slide] over 4 bars; a 5th field on the
     conversational cards names a non-line event ('h' chord hit, 'w'
     swell, 'f' fall, 't' tremolo span).
   - STR_OST: [slot multiplier, note length, pattern strings] — one
     character per note slot, 0-5 = which note of the chord, '.' = rest.
   - STR_TAIL: per procedural style, the finished steps 32-63 the old
     str4 builder wrote over the style's canonical bars 1-2 (bars 3-4
     partly echo bars 1-2 by doubling; the generator's bars 1-2 are a
     constant of the style, so the tail is too). */
let STR_CONV = null,
  STR_WRITTEN = null,
  STR_OST = null,
  STR_TAIL = null;
function loadStrings(d) {
  STR_CONV = d.STR_CONV;
  STR_WRITTEN = d.STR_WRITTEN;
  STR_OST = d.STR_OST;
  STR_TAIL = d.STR_TAIL;
}
/* v1.762: the strings deal per-world weights and the dealer terms
   (str-classic +0.2, str-counter -0.25) are the shipped strings
   behaviour — they live with the dealer, not in this file. */
/* Bars 3-4 of a procedural style: the finished tail from STR_TAIL
   spliced onto the dealt bars 1-2. The old str4's W table of 36 tiny
   builders is baked into that data by tools/extract-phase3.mjs (25
   styles; 10 more builders could never run — their styles always
   arrive holding a finished 64-step phrase — and retired unexecuted).
   The one surviving builder is the WALK (the old W.line fallback):
   soar, octanswer, highhold and octwalk get a fresh random walk over
   bars 3-4 on every deal, so there is no finished phrase to bake —
   freezing one sampled walk into data would change what those styles
   deal. It stays code as the family's named exception (DESIGN §1.4's
   governing rule; strClassic in 24-generators.js is its kin), and it
   is still the fallback for any style with no baked tail, exactly as
   (W[st] || W.line) was. */
function str4(st, p, r) {
  const tail = STR_TAIL[st];
  if (tail) return p.concat(tail.map(e => (e ? { ...e } : null)));
  const q = p.concat(p.map(e => (e ? { ...e } : null)));
  for (let s = 32; s < 64; s++) q[s] = null;
  let i = (p[26] && p[26].i) || 11;
  [34, 38, 42, 50, 54, 58].forEach((s, k) => {
    i = clamp(i + pick(r, [-1, 1, 1, 0, 2]), 7, 14);
    q[s] = { t: 'line', i, len: k % 3 === 2 ? 6 : 4, slide: k && r() < 0.3 ? 1 : 0 };
  });
  return q;
}
function strOst(st, r) {
  const [mult, len, L] = STR_OST[st],
    w = pick(r, L),
    q = Array(64).fill(null);
  [...w].forEach((c, k) => {
    if (c !== '.' && k * mult < 64) q[k * mult] = { t: 'ost', c: +c, len };
  });
  return q;
}
function strWritten(st, r, stab) {
  const L = pick(r, STR_WRITTEN[st]),
    q = Array(64).fill(null);
  L.forEach(([s, i, len, sl, k]) => {
    /* v1.762 non-line events in a written line: 'h' chord hit (sl = accent), 'w' swell, 'f' fall, 't' tremolo span */
    if (k === 'h') q[s] = { t: 'hit', v: sl ? 1 : 0.8 };
    else if (k === 'w') q[s] = { t: 'swell', len: Math.max(2, len) };
    else if (k === 'f') q[s] = { t: 'fall' };
    else if (k === 't') {
      for (let u = s; u < Math.min(64, s + len); u++) q[u] = { t: 'trem', v: 0.55 + 0.4 * ((u - s) / Math.max(1, len)) };
    } else q[s] = { t: 'line', i, len, slide: sl ? 1 : 0 };
  });
  if (stab) q[0] = { t: 'stab' };
  if (st === 'held') q[60] = { t: 'fall' };
  return q;
}
