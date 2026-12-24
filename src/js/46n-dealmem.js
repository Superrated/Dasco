/* ---------- THE DEALER REMEMBERS (roadmap phase 3, 2026-12-24) ----------
   Played like a user (tools/lab/session.mjs: twelve grooves in a row, a random card each time) the dealer came back to itself: one bass sound in three had been
   played in the last four grooves, nearly half of the percussion and strings cards offered had just been offered. It only knew the titles of the last two
   deals, no sounds at all, and forgot them when the app closed.
   Now every deal and every pick is remembered per part (the last 12, on this phone). What is fresh in the memory is dealt less, never not at all:
     memT / memS  how fresh a card title / a sound is: 1 = picked in the last deal, about 0.4 = only offered in it, fading by a fifth per deal
     memRnd       a pick from a list where fresh sounds weigh less; with an empty memory it is rnd(), number for number
   It lives in S.dealSeen, so whoever clears that for a test (the TODAY sheet, seeded deals) deals without it.
   DEALMEM_OFF = as before. */
let DEALMEM_OFF = false;
const MEM_N = 12,
  MEM_FADE = 0.8;
function memInit() {
  if (S.dealSeen) return S.dealSeen;
  let m = null;
  if (!NOTE_ONLY)
    try {
      m = JSON.parse(localStorage.getItem('dd_dealmem') || 'null');
    } catch (e) {
      quiet(e);
    }
  return (S.dealSeen = m && typeof m === 'object' ? { _m: m } : {});
}
const memOf = p => (DEALMEM_OFF || !S.dealSeen || !S.dealSeen._m ? null : S.dealSeen._m[p]);
function memSave() {
  if (NOTE_ONLY) return;
  try {
    localStorage.setItem('dd_dealmem', JSON.stringify(S.dealSeen._m));
  } catch (e) {
    quiet(e);
  }
}
/* the four cards of a deal were offered */
function memDeal(p, out) {
  if (DEALMEM_OFF) return;
  const D = memInit(),
    M = (D._m = D._m || {}),
    L = (M[p] = M[p] || []);
  L.unshift({ t: out.filter(c => c && !c.mine && !c.mem).map(c => c.title), s: out.map(c => c && c.snd).filter(Boolean) });
  if (L.length > MEM_N) L.length = MEM_N;
  memSave();
}
/* one of them was tapped (the last tap of a deal counts) */
function memPick(c) {
  const L = memOf(c.p);
  if (!L || !L[0] || c.mine || !L[0].t.includes(c.title)) return;
  L[0].pt = c.title;
  L[0].ps = c.snd;
  memSave();
}
function memHow(p, x, k, pk, off) {
  const L = memOf(p);
  if (!L) return 0;
  let w = 1,
    s = 0;
  for (const d of L) {
    s += w * (d[pk] === x ? 1 : d[k].includes(x) ? off : 0);
    w *= MEM_FADE;
  }
  return s;
}
const memT = (p, t) => memHow(p, t, 't', 'pt', 0.4),
  memS = (p, s) => memHow(p, s, 's', 'ps', 0.3);
/* SOUNDS NO WORLD ASKED FOR: they sat in the pool but no Sound World listed them, so they came up in about no deal at all. A small voice in the worlds they
   fit. (The sounds kept out by ear, nodeal and DEAL_BAN, stay out.) */
const SND_GUEST = {
  bass: { wobble: ['boogie', 'french', 'ny'], flat: ['live', 'boogie'] },
  lead: { dxbrass: ['live', 'italo'], dxepiano: ['live', 'boogie'], supersaw: ['italo', 'cosmic'], junolead: ['cosmic', 'italo'],
    /* WORN SAMPLER (blind, with a singer, 2026-12-24): a full member of LIVE and FRENCH and of the packs SUNSET and PLATEAU. It sits here and not in the
       world lists, so a rated groove (dealt with the memory off) keeps the deal it was rated on */
    wornsampler: ['live', 'french', 'sunset', 'plateau'] }
};
const GUEST_W = { wornsampler: 1 }; /* the others come in at 0.4 */
const memGuests = (p, w) => (DEALMEM_OFF || !SND_GUEST[p] ? [] : Object.keys(SND_GUEST[p]).filter(s => SND_GUEST[p][s].includes(w) && !DEAL_BAN.has(s)));
function memRnd(p, L, guests) {
  const G = guests && guests.length ? L.concat(guests.filter(g => !L.includes(g))) : L;
  if (!memOf(p) && G === L) return rnd(L);
  const W = G.map((s, i) => (i < L.length ? 1 : GUEST_W[s] || 0.4) / (1 + 2.5 * memS(p, s))),
    t = W.reduce((a, b) => a + b, 0);
  let r = Math.random() * t;
  for (let i = 0; i < G.length; i++) if ((r -= W[i]) < 0) return G[i];
  return G[G.length - 1];
}
/* how much a candidate card loses for being fresh in the memory: about as much as a clear difference in fit */
const memCost = c => (c.p === 'perc' ? 2 : 1) * (0.5 * Math.min(1.5, memT(c.p, c.title)) + 0.35 * Math.min(1.5, memS(c.p, c.snd)));
