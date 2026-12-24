/* ---------- EIGHT BARS, NOT FOUR PLUS FOUR (align-to-corpus stage B, 2026-12-18) ----------
   Stage A gave each phrase end one owner, and every other part its usual bar. That left the parts looping over
   two bars: on the 200 lab grooves bars 5-8 repeated the rhythm of bars 1-4 at 94% (records 72%) and only 29% of
   the parts ever left their usual bar outside the phrase ends (records 43%).

   This puts the variation back, spread over the eight bars: small changes of a part's OWN rhythm inside bars 2, 3,
   6 and 7 (never the phrase ends: those have their owner). Per groove each of bass, keys and guitar gets two of
   those four bars (three in the LIVE world, whose records vary most), dealt so the parts take turns, and in each
   it moves one start, leaves one out or adds one; a busy bass bar takes two changes. The second half leans to
   adding (it answers the first half, a little busier), the first half to moving and leaving out. It is decided
   from the groove's own numbers: the same on every pass.

   THE HOOK ANSWERS ITSELF, lightly (EB_HOOK): bars 1-4 play as written, always. In bar 6 or 7 the hook repeats
   one of its own notes once more (an echo of the note before it) or moves one unaccented start. Nothing is left
   out, an empty bar stays empty (the air in a call and response is written). EB_HOOK = false leaves the hook
   exactly as written.

   What it never does: edit a written pattern in place (events are copied); touch a locked part or a part the user
   wrote (mayAlterPat), a pinned / fixed note (mayAlter), an accent, an approach note, a ghost or the first beat of
   the bar; touch the strings (long notes: their second-half answer is phrase8Pat's str8Answer). A moved or added start keeps its written tone, which is
   relative to the chord, so the part's own pass still lands it on a legal note.

   Scope: the groove, not the song (as stage A). EIGHT_OLD = the bars as before (reset by tnResetAB). */
let EIGHT_OLD = false,
  EB_HOOK = true;
const EB_PARTS = ['bass', 'keys', 'chank'],
  EB_SLOTS = [
    [0, 1],
    [0, 2],
    [1, 1],
    [1, 2]
  ] /* [half, bar in the half]: bars 2, 3, 6, 7 */,
  /* which two of the four bars each part takes (indexes into a shuffled EB_SLOTS): no bar gets all three parts */
  EB_TAKE = [
    [0, 1],
    [2, 3],
    [1, 2]
  ],
  EB_TAKE3 = [
    [0, 1, 2],
    [2, 3, 0],
    [1, 3, 0]
  ] /* the LIVE world: three bars each */,
  /* odds of [move, leave out, add] per half; the guitar never leaves a stroke out (its chopping is the point),
     nor does the hook (its notes are the melody) */
  EB_ODDS = [
    [0.5, 0.35, 0.15],
    [0.3, 0.1, 0.6]
  ],
  /* where a moved or added start likes to land, per part: [on the beat, on the "and", on the 16ths between] */
  EB_LAND = { bass: [1.5, 1.5, 1.2], keys: [3, 1, 1.5], chank: [2, 1, 2.5], lead: [1, 1.5, 1.2] },
  EB_CACHE = new WeakMap();
const ebLive = x => !EIGHT_OLD && !x.track && pownLive(x);
const ebOn = (p, e) =>
  !!e && (p === 'bass' ? !e.ghost && (e.tone != null || e.ap != null) : p === 'keys' ? !!e.stab : p === 'lead' ? e.c != null : !!e.k);
/* may this start be moved or left out */
const ebFree = (p, e, s) => s % 16 !== 0 && mayAlter(e) && !e.acc && e.ap == null && !e.slide && (e.len || 1) <= 4 && (p !== 'chank' || e.k !== 'd');
/* the part's two bars of the eight, as [half, bar] pairs */
function ebBars(p, seed) {
  const i = EB_PARTS.indexOf(p),
    o = [0, 1, 2, 3];
  for (let k = 3; k > 0; k--) {
    const j = Math.floor(hash01(seed * 7 + k * 131 + 3) * (k + 1)) % (k + 1);
    [o[k], o[j]] = [o[j], o[k]];
  }
  const rot = Math.floor(hash01(seed * 11 + 29) * 3) % 3,
    live = typeof worldId === 'function' && worldId() === 'live';
  return (live ? EB_TAKE3 : EB_TAKE)[(i + rot) % 3].map(k => EB_SLOTS[o[k]]);
}
/* one change in bar b of out (a copy): true when something changed */
function ebChange(p, out, b, half, h) {
  const a = b * 16,
    on = [];
  for (let s = a; s < a + 16; s++) if (ebOn(p, out[s])) on.push(s);
  if (on.length < 2) return false;
  const land = EB_LAND[p],
    like = s => land[s % 4 === 0 ? 0 : s % 2 === 0 ? 1 : 2],
    /* an empty step, and for the keys no stab right beside it (two stabs a 16th apart is a flam) */
    room = (s, but) => s > a && s < a + 16 && !out[s] && (p !== 'keys' || ((s - 1 === but || !ebOn(p, out[s - 1])) && (s + 1 === but || !ebOn(p, out[s + 1])))),
    best = L => {
      let m = null;
      L.forEach((c, k) => {
        const w = c[0] * (0.6 + 0.8 * hash01(h + k * 17 + c[1] * 3));
        if (!m || w > m[0]) m = [w, c];
      });
      return m && m[1];
    },
    /* a note may not ring into the next start */
    trim = () => {
      let last = -1;
      for (let s = Math.max(0, a - 16); s < a + 16; s++) {
        if (!ebOn(p, out[s])) continue;
        if (last >= 0 && out[last].len > s - last) out[last] = { ...out[last], len: s - last };
        last = s;
      }
    },
    free = on.filter(s => ebFree(p, out[s], s)),
    move = () => {
      const C = [];
      for (const s of free) for (const d of [-2, -1, 1, 2]) if (room(s + d, s)) C.push([like(s + d), s, d]);
      const c = best(C);
      if (!c) return false;
      const e = { ...out[c[1]] };
      if (p === 'chank') e.up = (c[1] + c[2]) % 2;
      delete e.fv;
      out[c[1]] = null;
      out[c[1] + c[2]] = e;
      return true;
    },
    drop = () => {
      if (p === 'chank' || p === 'lead' || on.length < (p === 'bass' ? 4 : 3)) return false;
      const c = best(free.map(s => [1 / like(s), s]));
      if (!c) return false;
      out[c[1]] = null;
      return true;
    },
    add = () => {
      const C = [];
      for (let s = a + 1; s < a + 16; s++) {
        if (!room(s)) continue;
        let src = -1;
        for (const q of on) if (q < s) src = q;
        if (src < 0) src = on[0];
        /* a copy of the start before it; the bass repeats a plain note only */
        if (!mayAlter(out[src]) || out[src].ap != null) continue;
        C.push([like(s) * (Math.abs(s - src) <= 4 ? 1.4 : 1), s, src]);
      }
      const c = best(C);
      if (!c) return false;
      const e = { ...out[c[2]], len: 1, v: Math.round((out[c[2]].v || 1) * 85) / 100 };
      for (const k of ['acc', 'fv', 'slide', 'dn', 'sd', 'fix', 'anch']) delete e[k];
      if (p === 'chank') e.up = c[1] % 2;
      out[c[1]] = e;
      return true;
    };
  const r = hash01(h + 71),
    O = EB_ODDS[half],
    order = r < O[0] ? [move, add, drop] : r < O[0] + O[1] ? [drop, move, add] : [add, move, drop];
  for (const f of order)
    if (f()) {
      trim();
      return true;
    }
  return false;
}
/* the part's pattern for this bar of the eight: the written bars, with the groove's changes in bars 2, 3, 6, 7 */
function ebPat(p, L, x) {
  const hook = p === 'lead';
  if (!ebLive(x) || !L || L.length !== 64 || !(hook ? EB_HOOK : EB_PARTS.includes(p)) || !mayAlterPat(p)) return L;
  const seed = pownSeed();
  let c = EB_CACHE.get(L);
  if (!c || c.seed !== seed || c.p !== p) {
    c = { seed, p, out: [L, L] };
    /* the hook: one bar of the second half, bar 6 or 7 (the other one when that bar has under two starts) */
    const hb = 1 + (hash01(seed * 17 + 41) < 0.5 ? 0 : 1),
      cnt = b => L.slice(b * 16, b * 16 + 16).filter(e => ebOn(p, e)).length,
      bars = !hook ? ebBars(p, seed) : cnt(hb) >= 2 ? [[1, hb]] : cnt(3 - hb) >= 2 ? [[1, 3 - hb]] : [];
    for (const [half, b] of bars) {
      const out = c.out[half] === L ? L.slice() : c.out[half];
      /* a busy bass bar (five starts or more) takes two changes, any other bar one */
      let n = 0;
      for (let s = b * 16; s < b * 16 + 16; s++) if (ebOn(p, L[s])) n++;
      for (let k = 0; k < (p === 'bass' && n >= 5 ? 2 : 1); k++)
        if (ebChange(p, out, b, half, seed * 13 + EB_PARTS.indexOf(p) * 977 + half * 389 + b * 53 + k * 7001)) c.out[half] = out;
    }
    EB_CACHE.set(L, c);
  }
  return c.out[x.bar % 8 < 4 ? 0 : 1];
}
