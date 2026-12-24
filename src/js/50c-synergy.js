/* ---------- v1.441 SYNERGY: one band, not seven parts ----------
   The drummer leads: the bass locks to the kick and leaves the snare free, the guitar's strokes follow the hi-hat's timing and accents.
   The chords stop fighting the drums: softer where the snare or the kick hits, a too-busy stab pattern loses its last-16th stabs.
   Room for the melody: while the hook or a vocal sings, guitar and chords thin out (fewer 16ths, shorter stabs) and duck (yieldBar).
   Sections move together: the whole band follows the section's dynamics (synGain, below), every step into the HOOK or the PEAK holds its breath.
   Only cards that fit are dealt: a busy card on the same 16ths as another busy part is never dealt (busyClash in dealPass). */
/* v1.455 the A/B switch: S.synOff plays the band without the synergy (the LISTEN TEST flips it).
   v1.456 in groups, so the test can tell which part helps: true = all off, or { lock, room, hits, energy, voice } = just those off.
   lock: the drummer leads (bass on the kick, guitar on the hats, the fitted patterns). room: space for the hook and the fills.
   hits: band hits and answers. energy: the energy curve, builds, landings, the stop into the break. voice: section voicing and avoid notes */
/* v1.821 SYN_GROUPS is deleted: the group-name list was defined here and read nowhere
   (the SYN gate below takes the name directly). Same fate as BAND_DYN in v1.751. */
const SYN = g => !(S.synOff === true || (S.synOff && g && S.synOff[g]));
/* the drums' hit on this 16th ({} when the drums are not playing) */
function synDrum(x) {
  if (!SYN('lock') || !x.on || !x.on('drums')) return {};
  const P = x.pat('drums');
  return (P && P[x.s]) || {};
}
/* the hook or a vocal is singing right now (the hook is planned before guitar and chords, see PLAY_ORDER) */
function synMelody(x) {
  if (!SYN('room')) return false;
  /* v1.452 from the bar's pocket map (where the hook really sounds), the old look-back when there is none */
  if (S.pocket ? S.pocket.hook[x.bs] : x.on && x.on('lead') && x.t - leadHitT < 6 * x.d && x.t - leadHitT > -x.d)
    return true;
  return S.vox.some(q => q.liveEnd > x.t && (q.liveT ?? 0) <= x.t);
}
/* v1.751 ENGINE CONFLICTS 7: BAND_DYN is deleted. The table was defined here and read
   nowhere — the band's section dynamics have exactly one owner, synGain below (SEC_E
   through SYN_ARC, clamped), and the drums have DRUM_DYN in 40-audio.js. Two comments
   (here and in 40-audio.js) claimed BAND_DYN drove the band gain nodes; it never did. */
/* v1.747 VARIATION LEVELS (JJazzLab's Main A-D idea, in Dasco's own terms): one named layer over the section
   energy that was already here (SEC_E, synGain, DRUM_DYN) - not a second energy system. A block's role gives
   its base level: the warm-ups and VERSE A play A, VERSE B plays B (the same groove, one level up), the HOOK
   plays C, the PEAK plays D. The BREAK and the OUTRO keep their own identity: no level, never levelled up.
   A repeat visit escalates a verse one step (capped at D), so a verse that comes back fuller is a rule, not
   a pack accident. The hook does not escalate here: its own ladder (THE HOOK GROWS in 31-packs.js: sketch,
   grow, harmony) already grows it across the song, and two ladders on one section would fight. A level is
   three levers, all existing ones: a velocity factor on the section
   dynamics (lvlVel, folded into synGain below and into the drums' dyn in 40-audio.js), a fill policy (the
   share of the planned phrase-end fills that play) and a density step (the perc sits out some bars at A/B) -
   the last two are applied to the plan by lvlPlan in 30-blocks.js. Pack character still comes from the pack
   tables; the level table is shared by every pack. */
const LVL_NAMES = ['A', 'B', 'C', 'D'],
  LVL_BASE = { 0: 0, 1: 0, 8: 0, 2: 0, 3: 1, 4: 2, 6: 3 },
  /* v1.759 fill shares tightened toward the records (EXTRACT-ALL lane 3: fills are 1.6% of all
     bars, and only 0.3-4.3% even of bar-4s): planned fills sit on 2 of 8 bars, so A now keeps
     about 3.75% of bars filled — the corpus's own bar-4 rate — and even D leaves some out.
     Velocity factors untouched; the A<B<C<D order is unchanged. */
  LVL = {
    A: { vel: 0.92, fill: 0.15 },
    B: { vel: 0.98, fill: 0.35 },
    C: { vel: 1.03, fill: 0.6 },
    D: { vel: 1.07, fill: 0.85 }
  };
const lvlIdx = (k, v) => {
    const b = LVL_BASE[k];
    /* STAGE 0 R1 (pack fences, 2026-12-22): the level is the block's role in the song, not a
       property of the visit — the old +1 escalation on verse repeats was one of the five stacked
       systems that made repeats differ from their first statement. The A<B<C<D ladder across
       blocks (the song's energy shape) is untouched; a repeat keeps its level. */
    return b == null ? -1 : b;
  },
  lvlOf = (k, v) => {
    const i = lvlIdx(k, v || 0);
    return i < 0 ? null : LVL_NAMES[i];
  },
  lvlVel = () => (S.curLvl && LVL[S.curLvl] ? LVL[S.curLvl].vel : 1) * contrastVel(S.mode === 'track' ? S.curBar : null); /* 30c-contrast.js */
/* only cards that fit: busy on the 16ths in between (odd steps) right where another busy part already plays */
const SYN_RHY = ['bass', 'chank', 'keys', 'lead']; /* perc shakers ride the 16ths by nature: not a talker */
function busyClash(c, pat) {
  if (!SYN_RHY.includes(c.p) || !pat) return false;
  const odd = s => [...s].filter(i => i % 2 === 1),
    per = s => s.length / Math.max(1, pat.length / 16),
    mine = odd(onsets(pat));
  if (per(mine) < 3) return false;
  return SYN_RHY.some(q => {
    if (q === c.p || !reached(q) || !S.players[q] || !S.players[q].pat) return false; /* FAULT HUNT 2026-12-15 (mute door 5b): a muted part still counts as busy — muting must not change what gets dealt */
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
  /* v1.458 Wim: too subtle. The phrase arc swings wider, and the band's level follows the energy over about 5 dB (-3 dB in a break,
     +2 dB on the peak); below 0.5 the guitar and chords drop their in-between 16ths and the perc plays only on the 8ths */
  SYN_ARC = [1, 0.9, 0.98, 1.08, 0.96, 0.9, 1.02, 1.12],
  /* v1.751 LOUDNESS OWNERSHIP (ENGINE CONFLICTS 7), the whole stack, each factor one owner:
     band parts (bass/keys/chank/perc gain nodes): synGain = SEC_E section energy through
     SYN_ARC, clamped >= 0.62, times lvlVel (variation level A .92 / B .98 / C 1.03 / D 1.07).
     Drums: DRUM_DYN (40-audio.js) times the same lvlVel. Master: peakGain in 40-audio.js
     adds 1.07 on PEAK blocks only — the single extra PEAK lift, nowhere else. Product at
     the extremes: PEAK/D ~= 1.49x, VERSE A ~= 0.79x. Nothing else multiplies section level. */
  synGain = () => Math.max(0.62, 1 + 0.8 * ((S.synE ?? 0.72) - 0.72)) * lvlVel(),
  HOOK_RECENT = [];
function pocketBar(x) {
  const P = { hook: Array(16).fill(0), acc: Array(16).fill(0) };
  let hk = x.on('lead', 1); /* FAULT HUNT 2026-12-15 (mute door 3 of 5): musical presence, not the mute switch — muting the hook must not change how keys/chank thin out */
  if (hk && !x.track) {
    const ev = S.mode === 'walk' && WALK[S.walk.step] === 'lead' ? 2 : S.hookEvery || 4;
    if (ev > 2 && x.bar % ev >= 2 && !hook4()) hk = false;
  }
  if (hk && !talkHookBar(x.bar) && x.on(TALK_ANS, 1)) hk = false; /* a spaced answer card: the hook rests outside its call bars */
  /* v1.464 a hook made from the bassline has no written line: the map works its notes out from the bass pattern, the way it plays them */
  const shH = hk ? (hookOf(S.players.lead && S.players.lead.spec) || {}).shadow : null;
  if (hk && (shH || S.hookDbl)) {
    const k = shH || 1,
      Bp = x.on('bass', 1) ? x.pat('bass') : null, /* musical presence, not the mute switch (mute door 3) */
      bon = s => {
        const e = Bp && Bp.length ? Bp[(x.s + s) % Bp.length] : null;
        return e && Object.keys(e).length && !e.ghost ? e : null;
      },
      odd = x.bar % 2 === 1;
    let sounding = 0;
    for (let s = 0; s < 16; s++) {
      const e = bon(s);
      if (e) sounding = Math.max(sounding, s + Math.max(1, Math.round(e.len || 1)));
      const busy = s < sounding;
      let h = 0;
      if (k === 'glow' || k === 'twinkle') h = Bp ? 1 : 0;
      else if (k === 'answer') h = s % 4 === 2 ? 1 : 0;
      else if (k === 'gaps') h = !busy && s % 2 === 0 ? 1 : 0;
      else if (k === 'echo') h = odd && s >= 8 && bon(s - 8) ? 1 : 0;
      else if (k === 'call') h = odd && !busy && s % 2 === 0 ? 1 : 0; /* v1.477 in the bass's gaps */
      else if (k === 'stab') h = e && s % 2 === 0 ? 1 : 0;
      else h = busy ? 1 : 0; /* the ones that double the bass, BASS HARMONY, OCTAVE POP: where the bass sounds */
      if (h) P.hook[s] = 1;
    }
  } else if (hk) {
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
  /* v1.747 the bar's variation level: the role's level, escalated on a repeat visit (lvlOf in this file) */
  /* v1.757 CONFLICTS 16: the plan bar carries the level lvlPlan stamped when the plan
     was built (b.lvl, null for level-less blocks). That stamp wins over recomputing
     from live visits here — a manually picked block used to be planned at one level
     (fills/perc stamped for it) and played at another. Only an unstamped bar (legacy
     plans) falls back to the visits recompute. */
  S.curLvl =
    x.track && x.b ? (x.b.lvl !== undefined ? x.b.lvl : lvlOf(S.blk, ((S.visits && S.visits[S.blk]) || 1) - 1)) : null;
  const b = x.b,
    pb = b ? (b.i ?? S.pbar) : x.bar % 8,
    base = x.track && b ? (SEC_E[S.blk] ?? 0.7) : 0.72;
  S.synE = SYN('energy') ? Math.max(0.2, Math.min(1.1, base * SYN_ARC[pb % 8])) : 0.7;
  pocketBar(x);
  if (!M.bdyn || (b && (b._bld || (b.crash && pb === 0)))) return;
  for (const p in M.bdyn) M.bdyn[p].gain.setTargetAtTime(SYN('energy') ? synGain() : 1, x.t, 0.35);
}
/* v1.455 every groove has its own band hit (picked from the groove's own numbers, so it stays the same while you play):
   the and-of-4; beat 4 then a rest (stop-time); the and-of-3 and the and-of-4; the very last 16th */
const HIT_SHAPES = [[14], [12], [10, 14], [15]],
  synHash = () => {
    const P = S.players;
    return (
      (((P.drums && P.drums.rs) || 1) * 7 + ((P.bass && P.bass.rs) || 1) * 13 + (S.slots || []).join('').length * 3) >>>
      0
    );
  },
  hitShape = () => HIT_SHAPES[synHash() % HIT_SHAPES.length];
/* the band hit: bar 4 of every 8 */
function synStep(x) {
  x.hitNow = x.hitRest = false;
  if (!SYN('hits')) return;
  /* PHRASE ENDS, ONE OWNER (50a-phrase-own.js): the band hit is every part at once, so the groove leaves it out */
  if (pownLive(x) && !pownBandHit(x)) return;
  const b = x.b,
    pb = b ? (b.i ?? S.pbar) : x.bar % 8,
    H = hitShape();
  if (pb % 4 !== 3 || x.bs < H[0]) return; /* v1.458 every 4 bars (was every 8) */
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
  /* wrongness-fixes: the hit is decided from the parts' MUSICAL presence (x.on mus form),
     never from the player's mute/solo switches — muting the strings used to shrink this
     list below the firing threshold, so the hit never fired and the bass's written figure
     played instead of resting: one part's mute rewrote another part's notes. Audibility
     is applied per part in bandHit, where the hit is actually played. */
  const on = ['bass', 'keys', 'chank', 'hstr'].filter(p => x.on(p, 1));
  if (on.length < 2) return;
  if (H.includes(x.bs)) x.hitNow = on;
  else x.hitRest = true;
}
function bandHit(x) {
  const t = x.t,
    ci = x.nci ?? x.ci,
    on = x.hitNow;
  /* wrongness-fixes: hitNow is the musical list (mute-independent, see synStep); a part's
     hit note sounds only if that part is itself audible — the player's mute/solo gates
     the SOUND here, never the decision */
  const aud = p => !S.players[p] || (S.solo ? S.solo === p : !S.players[p].mute);
  try {
    if (x.on('drums') && !(x.b && x.b.noKick)) {
      kick(t, 1, kn('drums', 'kick', 1)); /* v1.731 no-kick bars (plateau intro) stay kick-free */
      clap(t, 0.95, 0);
      /* v1.458 the drums accent it: an open hat, and a crash on the one at the end of the 8-bar phrase */
      hat(t, true, 0.7);
      const pb = x.b ? (x.b.i ?? S.pbar) : x.bar % 8;
      if (pb % 8 === 7) crash(t, 0.55);
    }
    if (on.includes('bass') && aud('bass'))
      bassNote(t + x.f('bass') * 0.35, bassRoot(ci) + voiceOct('bass'), x.d * 1.8, {
        len: 2,
        tone: '0',
        v: 1,
        raw: 1
      });
    if (on.includes('keys') && aud('keys')) {
      const stb = !SUSTAIN.has(keysKind());
      keysNote(t + x.f('keys'), keysFloor(vlead(keysChord(ci, 55))), (stb ? 1.8 : 6) * x.d, {
        ci,
        stab: stb ? 1 : 0,
        vel: 0.095 * kn('keys', 'vel', 1)
      });
      S.pushed = x.bar + 1;
    }
    if (on.includes('chank') && aud('chank')) chankHit(t + x.f('chank'), mayAlterPat('chank') ? gtrVoicing(ci).map(m => gtrGuard(m, ci)) : gtrVoicing(ci), 'R', 0, 1); /* CHANK CHORD GUARD */
    if (on.includes('hstr') && aud('hstr')) stringStab(t, ci, null, 0.6);
  } catch (e) {
    quiet(e);
  }
}
/* call and response: a hook gap of 6+ 16ths gets an answer, at most once every 4 bars (more got busy) */
function synAnswer(x) {
  if (nightOn()) return; /* DARK HOUSE: the hook's pause stays empty */
  if (!SYN('hits')) return;
  const P = S.pocket;
  if (!P || x.bs < 1 || x.bs > 9 || !P.hook[x.bs - 1] || P.hook[x.bs]) return;
  let gap = 0;
  for (let s = x.bs; s < 16 && !P.hook[s]; s++) gap++;
  if (gap < 6 || (S.ansBar != null && x.bar === S.ansBar) || voxSinging(x.t))
    return; /* v1.458 every gap of 1.5 beats or more, once a bar (was once in 4 bars) */
  const who = x.on('hstr', 1) ? 'hstr' : x.on('chank', 1) ? 'chank' : null; /* FAULT HUNT 2026-12-15 (mute door 4 of 5): the answering part is picked by musical presence — muting the strings must not hand the answer to the guitar */
  if (!who) return;
  /* the written answer has the floor (24b-talk.js): no echo into a gap the strings card already answers */
  if (!ECHO_STACK_OLD && who === TALK_ANS && (talkSpace() || talkWritten(x, gap))) return; /* a spaced card answers by itself: no echo in its air */
  /* THE SEATS (24b-talk.js): a seat card (brass, organ, guitar lick, arp) is the answer; the strings' echo played on its
     sound as extra stabs between its own answers */
  if (who === TALK_ANS && typeof ansSeatNow === 'function' && ansSeatNow()) return;
  const H = HOOK_RECENT.filter(h => h[0] < x.t && h[0] > x.t - 8 * x.d).slice(-3);
  if (H.length < 2) return;
  S.ansBar = x.bar;
  const span = H[H.length - 1][0] - H[0][0] + x.d,
    sp = Math.min(1, ((gap - 2) * x.d) / Math.max(x.d, span)),
    t0 = x.t + x.d;
  /* v1.455 four ways to answer, they take turns: the echo, the echo an octave up, the last note three times on the 8ths, one long note */
  const shape = (synHash() + Math.floor(x.bar / 4)) % 4,
    last = H[H.length - 1];
  const notes =
    shape === 2
      ? [0, 1, 2].map(k => [x.t + x.d + k * 2 * x.d, last[1]])
      : shape === 3
        ? [[x.t + x.d, last[1], 1]]
        : H.map(([ht, m]) => [t0 + (ht - H[0][0]) * sp, m + (shape === 1 ? 12 : 0)]);
  notes.forEach(([t, m, long], k) => {
    let n = chordFix(m, x.ci);
    try {
      if (who === 'hstr') {
        while (n > 79) n -= 12;
        while (n < 64) n += 12;
        if (long && MI)
          miPost({
            t,
            ev: 'str',
            notes: [n - 12, n],
            a: 0.05,
            d: 0.3,
            s: 0.6,
            r: 0.4,
            len: (gap - 2) * x.d * 0.8,
            /* v1.456 every field the voice engine needs: a missing reg / gain / fall made NaN and silenced the mix */
            reg: strP().reg ?? 0.62,
            gain: 1.1 * strLv('hi'),
            fall: 0,
            bus: 1 /* the strings' own channel, not the chords' (see stringStab) */,
            orc: strOrc()
          });
        else stringStab(t, x.ci, [n - 12, n], 0.6); /* v1.458 louder (was 0.35) */
      } else {
        while (n > 76) n -= 12;
        while (n < 60) n += 12;
        chankHit(t, [n], 'l', k % 2, 0.95, x.d * (long ? (gap - 2) * 0.8 : 1.4));
      }
    } catch (e) {
      quiet(e);
    }
  });
}
/* voicing as a section: leave out a note another chord part already holds at the same pitch (keep at least two) */
function secVoice(part, t, notes) {
  if (!SYN('voice') || !Array.isArray(notes) || notes.length < 3) return notes;
  const other = new Set(
    SOUNDING.filter(
      o =>
        o[0] !== part && (o[0] === 'keys' || o[0] === 'chank' || o[0] === 'hstr') && o[1] <= t + 0.02 && o[2] > t + 0.01
    ).map(o => o[3])
  );
  /* v1.504 also leave out a note a half step from another chord part's sounding note in close register
     (guitar-vs-keys was the biggest close-rub count in the 50-groove test); nobody hears the missing note */
  const keep = notes.filter(
    m => !other.has(m) && ![...other].some(o => Math.abs(o - m) <= 13 && Math.abs(o - m) % 12 === 1)
  );
  return keep.length >= 2 ? keep : notes;
}

/* v1.455 FIT IN THE PATTERN (was done while playing): the chord and bass patterns are fitted to the drums when they are made, so a card's
   picture and the 4-bar pattern are what really plays. A stab on the snare
   plays at 72%, on the kick (off the one) at 86%; a bass note on the snare without a kick at 60% (fv, the fit velocity).
   (v1.757: the busy-pattern last-16th stab trim that used to live here moved out — PLAY.keys is its one owner now.)
   Your own written patterns (MINE) are never touched. */
function fitPass(p, pat) {
  if (!SYN('lock') || (p !== 'keys' && p !== 'bass') || !pat || !pat.length) return pat;
  const P = S.players[p];
  if (P && P.spec && P.spec.own) return pat;
  /* FAULT HUNT 2026-12-15 (mute door 1 of 5): the fit reads the drums PATTERN,
     never the drums mute switch — muting the drums must not un-fit the keys/bass
     (the patFor cache key never carried the mute either, so a muted render could
     also serve a fitted pattern from cache, or the other way round) */
  const D = S.players.drums ? S.players.drums.pat : null,
    dr = s => (D && D.length ? D[s % D.length] || {} : {});
  if (p === 'keys') {
    if (SUSTAIN.has(keysKind())) return pat;
    return pat.map((e, s) => {
      if (!e || !e.stab) return e;
      /* v1.757 CONFLICTS 14: the s%4===3 stab trim lived here AND in PLAY.keys under a
         different condition (hook singing / low energy), so a stab this pass kept was
         still deleted at playback. One owner now: PLAY.keys, which knows the live
         conditions. fitPass only ducks (fv below). */
      const d = dr(s);
      return d.sn || d.cp ? { ...e, fv: 0.72 } : d.k && s % 16 !== 0 ? { ...e, fv: 0.86 } : e;
    });
  }
  return pat.map((e, s) => {
    const d = dr(s);
    return e && !d.k && (d.sn || d.cp) && s % 8 === 4 ? { ...e, fv: 0.6 } : e;
  });
}
