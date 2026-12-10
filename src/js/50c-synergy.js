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
  /* v1.452 from the bar's pocket map (where the hook really sounds), the old look-back when there is none */
  if (S.pocket ? S.pocket.hook[x.bs] : x.on && x.on('lead') && x.t - leadHitT < 6 * x.d && x.t - leadHitT > -x.d)
    return true;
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
/* v1.449 CALL AND RESPONSE: while your vocal really sings (not in its pauses), the hook rests and string hits wait; in the vocal's gaps the hook
   answers. voxAct: where a take has voice, in 50 ms frames (cached on the buffer) */
function voxAct(buf) {
  if (buf._act) return buf._act;
  const d = buf.getChannelData(0),
    W = Math.max(1, Math.round(buf.sampleRate * 0.05)),
    E = [];
  for (let i = 0; i < d.length; i += W) {
    let e = 0;
    const z = Math.min(d.length, i + W);
    for (let j = i; j < z; j += 4) e += d[j] * d[j];
    E.push(e);
  }
  const mx = Math.max(1e-9, ...E);
  return (buf._act = E.map(e => e > mx * 0.02));
}
function voxSinging(t) {
  for (const q of S.vox) {
    if (!q.buf || !(q.liveEnd > t) || t < (q.liveT ?? 0)) continue;
    const A = voxAct(q.buf),
      k = Math.floor(((t - q.liveT) * (q.liveRate || 1)) / 0.05);
    if (A[k] || A[k + 1] || A[k + 2]) return true;
  }
  return false;
}

/* ---------- v1.452 SYNERGY 2: the band plays from one plan ----------
   1 POCKET MAP: before every bar, one map of where the hook sounds and where the drummer accents; the parts play to it (synMelody reads it).
   2 BAND HITS: in bar 4 of every 8 the whole band nails the and-of-4 together (kick and clap, bass root, chord stab, guitar chord, strings),
     anticipating the next chord, then rests for a 16th: the moment that makes it sound like one band.
   3 CALL AND RESPONSE: when the hook leaves a gap, the strings (or the guitar) answer with the hook's last notes, in octaves.
   4 PHRASE ARC + 5 ONE ENERGY CURVE: every bar has an energy (the section, then its place in the 8-bar phrase) that sets the band's level
     and how busy guitar and chords are.
   6 VOICING AS A SECTION: chords, guitar and strings leave out a note another of them is already holding at the same pitch. */
const SEC_E = { 0: 0.45, 1: 0.5, 2: 0.6, 3: 0.66, 4: 0.82, 5: 0.35, 6: 1, 7: 0.5, 8: 0.55 },
  SYN_ARC = [1, 0.97, 1, 1.03, 0.99, 0.97, 1.02, 1.06],
  synGain = () => 0.86 + 0.2 * (S.synE ?? 0.72),
  HOOK_RECENT = [];
function pocketBar(x) {
  const P = { hook: Array(16).fill(0), acc: Array(16).fill(0) };
  let hk = x.on('lead') && !(S.players.lead && S.players.lead.mute);
  if (hk && !x.track) {
    const ev = S.mode === 'walk' && WALK[S.walk.step] === 'lead' ? 2 : S.hookEvery || 4;
    if (ev > 2 && x.bar % ev >= 2 && !hook4()) hk = false;
  }
  if (hk) {
    const L = x.pat('lead');
    if (L && L.length)
      for (let s = 0; s < 16; s++) {
        const e = L[(x.s + s) % L.length];
        if (!e || !Object.keys(e).length) continue;
        const len = Math.max(1, Math.round(e.len || 1));
        for (let k = s; k < Math.min(16, s + len); k++) P.hook[k] = 1;
      }
  }
  if (x.on('drums')) {
    const D = x.pat('drums');
    if (D && D.length)
      for (let s = 0; s < 16; s++) {
        const e = D[(x.s + s) % D.length] || {};
        P.acc[s] = e.sn || e.cp ? 3 : e.k ? 2 : e.oh ? 1 : 0;
      }
  }
  S.pocket = P;
}
function synBar(x) {
  const b = x.b,
    pb = b ? (b.i ?? S.pbar) : x.bar % 8,
    base = x.track && b ? (SEC_E[S.blk] ?? 0.7) : 0.72;
  S.synE = Math.max(0.2, Math.min(1.1, base * SYN_ARC[pb % 8]));
  pocketBar(x);
  if (!M.bdyn || (b && (b._bld || (b.crash && pb === 0)))) return;
  for (const p in M.bdyn) M.bdyn[p].gain.setTargetAtTime(synGain(), x.t, 0.35);
}
/* the band hit: bar 4 of every 8, on the and-of-4 */
function synStep(x) {
  x.hitNow = x.hitRest = false;
  const b = x.b,
    pb = b ? (b.i ?? S.pbar) : x.bar % 8;
  if (pb % 8 !== 3 || x.bs < 14) return;
  if (
    b &&
    (b._bld ||
      b.hush ||
      b.dropGap ||
      b.bandStop ||
      b.kickOnly ||
      b.hatsOnly ||
      b.thin ||
      b.bassTease ||
      b.echoOut ||
      b.gap8 ||
      b.noKick)
  )
    return;
  const on = ['bass', 'keys', 'chank', 'hstr'].filter(p => x.on(p));
  if (on.length < 2) return;
  if (x.bs === 14) x.hitNow = on;
  else x.hitRest = true;
}
function bandHit(x) {
  const t = x.t,
    ci = x.nci ?? x.ci,
    on = x.hitNow;
  try {
    if (x.on('drums')) {
      kick(t, 1, kn('drums', 'kick', 1));
      clap(t, 0.9, 0);
    }
    if (on.includes('bass'))
      bassNote(t + x.f('bass') * 0.35, bassRoot(ci) + 12 * kn('bass', 'oct', 0), x.d * 1.8, {
        len: 2,
        tone: '0',
        v: 1
      });
    if (on.includes('keys')) {
      const stb = !SUSTAIN.has(keysKind());
      keysNote(t + x.f('keys'), keysFloor(vlead(keysChord(ci, 55))), (stb ? 1.8 : 6) * x.d, {
        ci,
        stab: stb ? 1 : 0,
        vel: 0.095 * kn('keys', 'vel', 1)
      });
      S.pushed = x.bar + 1;
    }
    if (on.includes('chank')) chankHit(t + x.f('chank'), gtrVoicing(ci), 'R', 0, 1);
    if (on.includes('hstr')) stringStab(t, ci, null, 0.6);
  } catch (e) {
    quiet(e);
  }
}
/* call and response: a hook gap of 6+ 16ths gets an answer, at most once every 4 bars (more got busy) */
function synAnswer(x) {
  const P = S.pocket;
  if (!P || x.bs < 1 || x.bs > 9 || !P.hook[x.bs - 1] || P.hook[x.bs]) return;
  let gap = 0;
  for (let s = x.bs; s < 16 && !P.hook[s]; s++) gap++;
  if (gap < 6 || (S.ansBar != null && x.bar - S.ansBar < 4 && x.bar >= S.ansBar) || voxSinging(x.t)) return;
  const who = x.on('hstr') && !S.players.hstr.mute ? 'hstr' : x.on('chank') && !S.players.chank.mute ? 'chank' : null;
  if (!who) return;
  const H = HOOK_RECENT.filter(h => h[0] < x.t && h[0] > x.t - 8 * x.d).slice(-3);
  if (H.length < 2) return;
  S.ansBar = x.bar;
  const span = H[H.length - 1][0] - H[0][0] + x.d,
    sp = Math.min(1, ((gap - 2) * x.d) / Math.max(x.d, span)),
    t0 = x.t + x.d;
  H.forEach(([ht, m], k) => {
    const t = t0 + (ht - H[0][0]) * sp;
    let n = chordFix(m, x.ci);
    try {
      if (who === 'hstr') {
        while (n > 79) n -= 12;
        while (n < 64) n += 12;
        stringStab(t, x.ci, [n - 12, n], 0.35);
      } else {
        while (n > 76) n -= 12;
        while (n < 60) n += 12;
        chankHit(t, [n], 'l', k % 2, 0.72, x.d * 1.4);
      }
    } catch (e) {
      quiet(e);
    }
  });
}
/* voicing as a section: leave out a note another chord part already holds at the same pitch (keep at least two) */
function secVoice(part, t, notes) {
  if (!Array.isArray(notes) || notes.length < 3) return notes;
  const other = new Set(
    SOUNDING.filter(
      o =>
        o[0] !== part && (o[0] === 'keys' || o[0] === 'chank' || o[0] === 'hstr') && o[1] <= t + 0.02 && o[2] > t + 0.01
    ).map(o => o[3])
  );
  const keep = notes.filter(m => !other.has(m));
  return keep.length >= 2 ? keep : notes;
}
