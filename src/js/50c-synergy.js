/* ---------- v1.441 SYNERGY: one band, not seven parts ----------
   The drummer leads: the bass locks to the kick and leaves the snare free, the guitar's strokes follow the hi-hat's timing and accents.
   The chords stop fighting the drums: softer where the snare or the kick hits, a too-busy stab pattern loses its last-16th stabs.
   Room for the melody: while the hook or a vocal sings, guitar and chords thin out (fewer 16ths, shorter stabs) and duck (yieldBar).
   Sections move together: the whole band follows the section's dynamics (BAND_DYN), every step into the HOOK or the PEAK holds its breath.
   Only cards that fit are dealt: a busy card on the same 16ths as another busy part is never dealt (busyClash in dealFit). */
/* the drums' hit on this 16th ({} when the drums are not playing) */
function synDrum(x) {
  if (!x.on || !x.on('drums')) return {};
  const P = x.pat('drums');
  return (P && P[x.s]) || {};
}
/* the hook or a vocal is singing right now (the hook is planned before guitar and chords, see PLAY_ORDER) */
function synMelody(x) {
  if (x.on && x.on('lead') && x.t - leadHitT < 6 * x.d && x.t - leadHitT > -x.d) return true;
  return S.vox.some(q => q.liveEnd > x.t && (q.liveT ?? 0) <= x.t);
}
/* how many stabs a chord pattern plays per bar (cached per pattern) */
const SYN_BUSY = new WeakMap();
function synStabs(P) {
  if (!P) return 0;
  if (SYN_BUSY.has(P)) return SYN_BUSY.get(P);
  let n = 0;
  for (let i = 0; i < P.length; i++) if (P[i] && P[i].stab) n++;
  const r = n / Math.max(1, P.length / 16);
  SYN_BUSY.set(P, r);
  return r;
}
/* the section's dynamics for the band (the drums use DRUM_DYN): a little softer in the verses and the break, more on the PEAK */
const BAND_DYN = { 0: 0.94, 1: 0.95, 2: 0.95, 3: 0.97, 4: 1, 5: 0.9, 6: 1.06, 7: 0.94, 8: 0.95 };
/* only cards that fit: busy on the 16ths in between (odd steps) right where another busy part already plays */
const SYN_RHY = ['bass', 'chank', 'keys', 'lead']; /* perc shakers ride the 16ths by nature: not a talker */
function busyClash(c, pat) {
  if (!SYN_RHY.includes(c.p) || !pat) return false;
  const odd = s => [...s].filter(i => i % 2 === 1),
    per = s => s.length / Math.max(1, pat.length / 16),
    mine = odd(onsets(pat));
  if (per(mine) < 3) return false;
  return SYN_RHY.some(q => {
    if (q === c.p || !reached(q) || !S.players[q] || S.players[q].mute || !S.players[q].pat) return false;
    const o = odd(onsets(S.players[q].pat));
    if (o.length / Math.max(1, S.players[q].pat.length / 16) < 3) return false;
    const L = S.players[q].pat.length,
      set = new Set(o.map(i => i % 16)),
      hit = mine.filter(i => set.has(i % 16)).length;
    return L && hit >= Math.max(2, mine.length * 0.5);
  });
}
