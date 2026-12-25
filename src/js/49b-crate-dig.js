/* ---------- CRATE DIG: pull 2 bars from a free (Creative Commons / public domain) recording on the Internet Archive ----------
   Pick a genre, DIG a record, then DICE for another 2 bars of the same record. Keyless Advanced Search + Metadata APIs.
   Claude artifacts may block other websites; then it says so. */
/* v1.0 CRATES, tuned to what disco house and French house producers sample: late-70s / early-80s disco, boogie, funk and soul first,
   then jazz-funk, Latin and Afro grooves, gospel, the strings of film and library records, and synth / Italo. Two voice crates (speech, choir) come last.
   Gone: rock & psych, world & folk, blues, swing & bebop, techno & ambient, symphonies. Latin and Afro share a crate.
   The music crates come first (DIG_MUSIC of them): ANY CRATE picks among those only. */
const DIG_GENRES = [
    ['DISCO & BOOGIE', 'disco OR boogie OR "nu disco" OR "italo disco" OR "disco house" OR "french house"'],
    ['FUNK & SOUL', 'funk OR soul OR "p-funk" OR motown OR "rhythm and blues" OR "r&b"'],
    ['JAZZ-FUNK', 'jazz OR fusion OR "jazz funk" OR "jazz-funk" OR "soul jazz" OR "acid jazz"'],
    ['LATIN & AFRO', 'latin OR salsa OR samba OR bossa OR afrobeat OR highlife OR afro OR "latin jazz"'],
    ['GOSPEL', 'gospel OR "gospel music"'],
    ['STRINGS & FILM', 'orchestra OR strings OR soundtrack OR "library music" OR "easy listening" OR "film music"'],
    ['SYNTH & ITALO', 'italo OR "italo disco" OR synthpop OR "synth pop" OR synthwave OR "new wave" OR electropop OR synth'],
    ['SPEECH', 'spoken OR speech OR radio OR poetry OR sermon'],
    ['CHOIR', 'choir OR choral OR chorale OR chorus OR acappella OR chant'],
    /* v1.138 two crates from other free sources (a third field names the source):
       OLD 78s: the Library of Congress National Jukebox, 1900-1925 shellac (public domain), the same records Citizen DJ serves.
       A CAPPELLAS: ccMixter, Creative Commons vocals made to be remixed (no "no derivatives" licences). Credits go with the cut. */
    ['OLD 78s', 'fox trot|one-step|jazz band|dance orchestra|rag|blues|shimmy|novelty orchestra|band', 'loc'],
    ['A CAPPELLAS', 'acappella', 'ccm']
  ],
  DIG_MUSIC = 7;
/* S.digG: -1 = ANY CRATE, 100+i = crate i of the list above. 0..10 are the crates of older grooves (DIG_OLD maps them to today's) */
const DIG_OLD = [0, 2, 3, 3, 4, 6, 5, 1, 3, 7, 8],
  digIx = () => {
    const g = S.digG;
    return g === -1 ? -1 : g >= 100 ? (g - 100) % DIG_GENRES.length : (DIG_OLD[g || 0] ?? 0);
  };
let DIG = null; /* the last record: {buf, title} */
/* S.digG = -1 means ANY CRATE: a random genre on every dig */
const digGenre = () =>
    S.digG === -1
      ? DIG_GENRES[(S._anyG = S._anyG ?? Math.floor(Math.random() * DIG_MUSIC)) % DIG_MUSIC]
      : DIG_GENRES[digIx()],
  digCrateName = () => (S.digG === -1 ? 'ANY CRATE' : digGenre()[0]),
  VOICE_CRATES = ['SPEECH', 'CHOIR', 'A CAPPELLAS'],
  digSingOn = () => !!S.digVox && !VOICE_CRATES.includes(digGenre()[0]);
/* cut 2 bars at a random spot of the dug record and load them into the resampler */
/* v0.199 VOCALS: find the 2 bars of the record that most sound like a voice: loud in the voice band (300 Hz-3.4 kHz), in the middle of the stereo picture, and changing (a voice comes and goes, a pad does not) */
function vocalSpot(buf, N, bpm) {
  const sr = buf.sampleRate,
    A = buf.getChannelData(0),
    B = buf.numberOfChannels > 1 ? buf.getChannelData(1) : A,
    n = buf.length,
    hop = Math.round(sr * 0.05),
    F = Math.floor(n / hop);
  const lp = fc => {
      const k = Math.exp((-2 * Math.PI * fc) / sr);
      return k;
    },
    k1 = lp(300),
    k2 = lp(3400);
  let y1 = 0,
    y2 = 0;
  const band = new Float32Array(F),
    mid = new Float32Array(F),
    side = new Float32Array(F);
  for (let f = 0; f < F; f++) {
    let eb = 0,
      em = 0,
      es = 0;
    for (let i = f * hop; i < (f + 1) * hop; i++) {
      const m = (A[i] + B[i]) * 0.5,
        s = (A[i] - B[i]) * 0.5;
      y1 = m + (y1 - m) * k1;
      y2 = m + (y2 - m) * k2;
      const bp = y2 - y1;
      eb += bp * bp;
      em += m * m;
      es += s * s;
    }
    band[f] = eb;
    mid[f] = em;
    side[f] = es;
  }
  const W = Math.max(1, Math.round(N / hop)),
    beat = Math.max(1, Math.round(((60 / (bpm || (DIG && DIG.bpm) || S.bpm)) * sr) / hop)); /* v1.489 a tempo can be given (DIG A VOCAL has no sampler record) */
  let all = 0;
  for (let f = 0; f < F; f++) all += mid[f];
  const avg = all / F;
  let best = -1,
    bf = 0;
  for (let f0 = 0; f0 + W < F; f0 += beat) {
    let eb = 0,
      em = 0,
      es = 0,
      v = 0,
      prev = 0;
    for (let f = f0; f < f0 + W; f++) {
      eb += band[f];
      em += mid[f];
      es += side[f];
      const x = Math.sqrt(band[f]);
      v += Math.abs(x - prev);
      prev = x;
    }
    if (em / W < avg * 0.35) continue;
    const sc = (eb / (em + 1e-9)) * (em / (em + es + 1e-9)) * (v / (Math.sqrt(eb / W) * W + 1e-9));
    if (sc > best) {
      best = sc;
      bf = f0;
    }
  }
  return bf * hop;
}
/* ---------- v1.0 THREE CANDIDATES with a fit score ----------
   A record with a beat gives its two steadiest loops (each moved to its real beat 1) and the stretch where someone sings.
   A record without a steady beat (choir, strings, speech) is not forced into a loop: it gives a STAB on beat 1 of every bar,
   a HELD chord over the two bars, and a free PHRASE. Those play at their own speed and are only tuned to your key.
   Each candidate carries three scores from 0 to 1: tempo (how little it must be stretched), key (how little it must be shifted,
   measured on its own two bars) and groove (how firmly its hits sit on the beat). */
const fitWord = f => (f >= 0.72 ? 'GREAT FIT' : f >= 0.5 ? 'GOOD FIT' : 'LOOSE FIT');
/* the word on a cut may not outrun its weakest measured aspect: the weighted fit.all let a cut
   read GOOD FIT beside a KEY 37% bar and a "key far off" reason (test drive, 2026-12-22) — the
   bars and fitWhy already told the truth, so the word is capped by the worst of the three.
   Ranking still uses fit.all; only the spoken word is fenced. */
const fitCapOf = f => Math.min(f.all || 0, f.tempo || 0, f.key || 0, f.groove || 0);
const fitWordOf = f => fitWord(fitCapOf(f));
/* UI audit Phase 7 (§33): the three cuts are ranked by fit and each says WHY in a few words —
   its strongest and its weakest measured aspect, in the same plain bands as the fit bars */
const fitWhy = f => {
  if (!f) return '';
  const W = {
    tempo: v => (v >= 0.85 ? 'tempo exact' : v >= 0.6 ? 'tempo close' : v >= 0.4 ? 'tempo stretched' : 'tempo far off'),
    key: v => (v >= 0.85 ? 'key exact' : v >= 0.6 ? 'key close' : v >= 0.4 ? 'key a shift away' : 'key far off'),
    groove: v => (v >= 0.85 ? 'groove tight' : v >= 0.6 ? 'groove steady' : v >= 0.4 ? 'groove loose' : 'groove all over')
  };
  const A = ['tempo', 'key', 'groove']
    .map(k => [k, f[k] || 0])
    .sort((a, b) => b[1] - a[1]);
  return W[A[0][0]](A[0][1]) + ' · ' + W[A[2][0]](A[2][1]);
};
/* the dig's stage, shown once on the SAMPLE IT screen while it works (the get view's progress row
   reads it; digStage also patches the row live when it is already on screen) */
let DIGSTAGE = '';
function digStage(s) {
  DIGSTAGE = s;
  const row = document.querySelector('.digprog');
  if (!row) return;
  row.querySelectorAll('.dseg').forEach(x => x.classList.toggle('on', x.dataset.s === s));
  const t = row.querySelector('.dstage');
  if (t) t.textContent = s + '…';
}
function keyShift(kr) {
  let d = grooveRoot() - kr;
  return (((d % 12) + 18) % 12) - 6;
}
function loudSpots(buf, W, n) {
  const a = buf.getChannelData(0),
    hop = Math.max(1, Math.round(W / 4)),
    out = [];
  for (let s = Math.round(a.length * 0.06); s + W < a.length * 0.94; s += hop) {
    let e = 0;
    for (let i = s; i < s + W; i += 8) e += a[i] * a[i];
    out.push({ s, e });
  }
  out.sort((x, y) => y.e - x.e);
  const pick = [];
  for (const o of out) {
    if (pick.every(q => Math.abs(q.s - o.s) > W * 3)) pick.push(o);
    if (pick.length === n) break;
  }
  return pick;
}
function digCands() {
  if (!DIG) return [];
  if (DIG.cands && DIG.candsBpm === DIG.bpm) return DIG.cands;
  const buf = DIG.buf,
    sr = buf.sampleRate,
    a = buf.getChannelData(0),
    beat = (60 / DIG.bpm) * sr,
    N = Math.round(8 * beat),
    N2 = Math.round(((8 * 60) / S.bpm) * sr),
    out = [];
  const keyAt = (s, len) => keyOfChroma(chromaOf(a, sr, s, s + len)),
    kfit = k => {
      const d = Math.abs(keyShift(k.kr));
      return (
        clamp(1 - d / 6, 0, 1) * clamp((k.conf - 1) / 0.6, 0.35, 1) + (1 - clamp((k.conf - 1) / 0.6, 0.35, 1)) * 0.5
      );
    };
  if (!DIG.beatless) {
    const tf = clamp(1 - (DIG.stretch - 0.02) / 0.14, 0, 1),
      L = findLoops(),
      top = L.length ? L[0].score : 1;
    /* v1.1 judge every cut also on loudness against the whole record (no thin breakdowns) and on its place (no intros, no fade-outs) */
    const rms = (s, n) => {
        let e = 0,
          c = 0;
        for (let i = s; i < Math.min(a.length, s + n); i += 16) {
          e += a[i] * a[i];
          c++;
        }
        return Math.sqrt(e / Math.max(1, c));
      },
      med = (() => {
        const v = [];
        for (let s = 0; s + N < a.length; s += N) v.push(rms(s, N));
        v.sort((x, y) => x - y);
        return v[Math.floor(v.length * 0.6)] || 1e-6;
      })(),
      place = s => (s < a.length * 0.07 || s + N > a.length * 0.92 ? 0.6 : 1),
      body = s => clamp(rms(s, N) / med, 0.35, 1.1);
    L.slice(0, 5).forEach((o, i) => {
      const cf = cutFit(buf, downbeatShift(buf, o.s, beat), DIG.bpm),
        s = cf.st;
      if (out.some(q => Math.abs(q.s - s) < N / 2)) return;
      const k = keyAt(s, N);
      out.push({
        kind: 'loop',
        name: 'LOOP',
        s,
        bpm: cf.bpm,
        kr: k.kr,
        fit: {
          tempo: tf,
          key: kfit(k),
          groove:
            clamp(0.45 + 0.55 * (top > 0 ? o.score / top : 0), 0, 1) *
            clamp(DIG.conf / 3, 0.5, 1) *
            place(s) *
            Math.min(1, body(s))
        }
      });
    });
    /* v1.1 the SINGING cut is dropped: finding the sung part was too hit-and-miss */ if (false)
      try {
        const vs = onsetSnap(buf, Math.max(0, Math.min(buf.length - N, vocalSpot(buf, N))), Math.round(beat)),
          s = downbeatShift(buf, vs, beat),
          k = keyAt(s, N);
        if (out.every(o => Math.abs(o.s - s) > N / 2))
          out.push({
            kind: 'loop',
            name: 'SINGING',
            s,
            kr: k.kr,
            fit: { tempo: tf, key: kfit(k), groove: 0.5 * clamp(DIG.conf / 3, 0.5, 1) }
          });
      } catch (e) {
        quiet(e);
      }
    if (false && L[2]) {
      const o = L[2],
        s = downbeatShift(buf, o.s, beat),
        k = keyAt(s, N);
      out.push({
        kind: 'loop',
        name: 'LOOP ' + (out.filter(x => x.name.startsWith('LOOP')).length + 1),
        s,
        kr: k.kr,
        fit: {
          tempo: tf,
          key: kfit(k),
          groove: clamp(0.45 + 0.55 * (top > 0 ? o.score / top : 0), 0, 1) * clamp(DIG.conf / 3, 0.5, 1)
        }
      });
    }
  }
  if (DIG.beatless || !out.length) {
    const sp = loudSpots(buf, Math.round(sr * 0.6), 2),
      mk = (kind, name, s, len) => {
        s = Math.max(0, Math.min(buf.length - N2, Math.round(s)));
        const k = keyAt(s, len);
        out.push({ kind, name, s, kr: k.kr, fit: { tempo: 1, key: kfit(k), groove: 0.5 } });
      };
    if (sp[0]) mk('stab', 'STAB', sp[0].s, Math.round(sr * 0.6));
    if (sp[1] || sp[0]) mk('held', 'HELD CHORD', (sp[1] || sp[0]).s, N2);
    try {
      DIG.bpm = DIG.bpm || S.bpm;
      mk('phrase', 'PHRASE', vocalSpot(buf, N2), N2);
    } catch (e) {
      quiet(e);
    }
  }
  out.forEach(o => (o.fit.all = 0.4 * o.fit.tempo + 0.35 * o.fit.key + 0.25 * o.fit.groove));
  if (!DIG.beatless) {
    out.sort((x, y) => y.fit.all - x.fit.all);
    let n = 0;
    out.forEach(o => {
      if (o.name === 'LOOP' || o.name.startsWith('LOOP ')) o.name = 'LOOP ' + ++n;
    });
  }
  DIG.cands = out.slice(0, 3);
  DIG.candsBpm = DIG.bpm;
  return DIG.cands;
}
/* v1.0 CUT FIT: the record's tempo is measured once, in the middle, but a band speeds up and slows down, and a start found a few beats away drifts.
   So each loop cut is fitted on its own two bars: the start slides (up to 60 ms) and the tempo bends (up to 3.5 %) until the 8 beats and the off-beats
   of the cut land on the hits of the record. It only moves when that is clearly better (12 %) than where it was. Returns the new start and tempo */
function cutFit(buf, st, bpm) {
  try {
    const a = buf.getChannelData(0),
      sr = buf.sampleRate,
      beat = (60 / bpm) * sr,
      hop = Math.round(sr * 0.004),
      pad = Math.round(sr * 0.06),
      s0 = Math.round(st - pad - 2 * hop),
      s1 = Math.ceil(st + 8 * beat * 1.036 + pad + 2 * hop);
    if (s0 < 0 || s1 > a.length) return { st, bpm };
    const env = TEMPO_OLD ? onsetEnv(a, s0, s1, hop) : onsetEnvAll(a, s0, s1, hop, sr),
      ix = x => Math.round((x - s0) / hop),
      at = x => {
        const i = ix(x);
        return Math.max(env[i - 1] || 0, env[i] || 0, env[i + 1] || 0);
      };
    const sc = (d, f) => {
        let v = 0;
        for (let k = 0; k <= 16; k++) v += (k % 2 ? 0.4 : k % 8 ? 1 : 1.5) * at(st + d + k * beat * 0.5 * f);
        return v;
      },
      base = sc(0, 1);
    if (!(base >= 0)) return { st, bpm };
    let best = base,
      bd = 0,
      bf = 1;
    for (let f = 0.965; f <= 1.0351; f += 0.0015)
      for (let d = -pad; d <= pad; d += hop) {
        const v = sc(d, f) * (1 - (0.12 * Math.abs(f - 1)) / 0.035) * (1 - (0.08 * Math.abs(d)) / pad);
        if (v > best) {
          best = v;
          bd = d;
          bf = f;
        }
      }
    if (best < base * 1.12 || (bd === 0 && bf === 1)) return { st, bpm };
    /* the exact hit: the strongest of the three frames around the new start, one frame of lead-in */ const i0 = ix(
      st + bd
    );
    let im = i0;
    for (const i of [i0 - 1, i0 + 1]) if ((env[i] || 0) > (env[im] || 0)) im = i;
    return { st: Math.max(0, s0 + im * hop - hop), bpm: bpm / bf };
  } catch (e) {
    return { st, bpm };
  }
}
/* load candidate i into the groove */
function digPick(i) {
  prePlan(); /* v1.210 heavy (cutting and scoring the loop): plan ahead first */
  const C = digCands(),
    c = C[i];
  if (!c) return false;
  DIG.ci = i;
  DIG.st = c.s;
  /* the cut's own tempo (cutFit); the three cuts stay as they are */ if (c.bpm && c.kind === 'loop') {
    DIG.bpm = c.bpm;
    DIG.candsBpm = c.bpm;
  }
  DIG.kind = c.kind;
  DIG.kr = c.kr;
  DIG.krSt = c.s;
  const ok = digCut();
  /* v2.024 the cut arrives aligned (49h-align-cues.js); the seeded cue A-C of this cut keeps the aligned place */
  if (ok && !c.moved && alignQuiet() && DIG.cues && DIG.cues[i] && DIG.cues[i].ci === i) {
    DIG.cues[i].s = DIG.st;
    DIG.cues[i].bpm = DIG.bpm;
    DIG.cues[i].aligned = true;
  }
  /* Phase 7 (§33): the pick page's nudge readout measures from the cut as it landed when picked */
  if (!c.moved) Object.assign(c, { st0: DIG.st, bpm0: DIG.bpm });
  DIG.st0 = c.st0;
  DIG.bpm0 = c.bpm0;
  return ok;
}
/* cut 2 bars (8 beats at the record's BPM) from DIG.st: used by DICE and by the manual ADJUST sheet */
function digCut() {
  prePlan(); /* v1.210 heavy (cutting and scoring the loop): plan ahead first */
  const buf = DIG.buf,
    sr = buf.sampleRate,
    kind = DIG.kind || 'loop',
    A = buf.getChannelData(0),
    B = buf.numberOfChannels > 1 ? buf.getChannelData(1) : A;
  let L,
    R,
    bpm = DIG.bpm,
    N;
  if (kind === 'loop') {
    N = Math.round(((8 * 60) / DIG.bpm) * sr);
    if (buf.length < N) return false;
    DIG.st = Math.max(0, Math.min(buf.length - N, Math.round(DIG.st)));
    L = A.slice(DIG.st, DIG.st + N);
    R = B.slice(DIG.st, DIG.st + N);
    /* v2.023 a loop built from cues: each half bar comes from the cue in its slot (49h-align-cues.js) */
    if (DIG.slots && DIG.slots.some(x => x >= 0)) {
      const bl = cuesBuild(A, B, sr, N);
      if (bl) {
        L = bl.L;
        R = bl.R;
      }
    }
  } else {
    /* no beat to fit: the sound keeps its own speed. Two bars at YOUR tempo are filled with it: a short hit on beat 1 of each bar (STAB), or one long piece (HELD CHORD, PHRASE) */
    N = Math.round(((8 * 60) / S.bpm) * sr);
    bpm = S.bpm;
    if (buf.length < N) return false;
    DIG.st = Math.max(0, Math.min(buf.length - N, Math.round(DIG.st)));
    L = new Float32Array(N);
    R = new Float32Array(N);
    const st = DIG.st,
      fi = Math.round(sr * 0.012);
    if (kind === 'stab') {
      const len = Math.min(Math.round((N / 2) * 0.44), Math.round(sr * 0.9)),
        fo = Math.round(len * 0.45);
      for (const o of [0, Math.round(N / 2)])
        for (let i = 0; i < len; i++) {
          const g = Math.min(1, i / fi) * Math.min(1, (len - i) / fo);
          L[o + i] = A[st + i] * g;
          R[o + i] = B[st + i] * g;
        }
    } else {
      const fo = Math.round(sr * 0.12);
      for (let i = 0; i < N; i++) {
        const g = Math.min(1, i / fi) * Math.min(1, (N - i) / fo);
        L[i] = A[st + i] * g;
        R[i] = B[st + i] * g;
      }
    }
  }
  let pk = 0,
    ss = 0;
  for (let i = 0; i < N; i++) {
    pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
    ss += L[i] * L[i];
  }
  if (pk > 1e-3) {
    /* v2.024 LOUDNESS MATCH (LOUDM_OFF): the peak sets the level, so a sparse record (a few loud hits) sat far below a dense one. The level now follows the
       loudness (RMS) too: a typical dense disco cut (RMS about 0.22 at a 0.9 peak) stays as it was, quiet ones come up and over-compressed ones come down,
       by at most 6 dB, and the peak never goes past 0.95. */
    let g = 0.9 / pk;
    if (!LOUDM_OFF && kind === 'loop') {
      const rms = Math.sqrt(ss / N) * g,
        m = clamp(0.22 / Math.max(rms, 1e-4), 0.5, 2);
      g = Math.min(g * m, 0.95 / pk);
    }
    for (let i = 0; i < N; i++) {
      L[i] *= g;
      R[i] *= g;
    }
  }
  /* v1.0: the key is measured on these two bars, not on the middle of the record.
     2026-12-20 (Wim: "sometimes it does weird things to the pitch when adjusting a sample"): ADJUST's nudges and beat moves
     re-measured the key on every tap, and a window 10 ms or one beat over can read another key (A minor vs C), which
     shifted the whole loop by several semitones. The key now stays while the new cut still overlaps the one it was
     measured on (moved less than the loop's length); a cut somewhere else on the record is measured again. */ let kr = DIG.kr;
  if (kr == null || DIG.krSt == null || Math.abs(DIG.st - DIG.krSt) >= N) {
    try {
      kr = keyOfChroma(chromaOf(A, sr, DIG.st, DIG.st + N)).kr;
    } catch (e) {
      kr = DIG.kroot;
    }
    DIG.kr = kr;
    DIG.krSt = DIG.st;
  }
  smpSet(L, R, sr, bpm, kr);
  SMP.title = DIG.title;
  SMP.from = 'rec';
  SMP.kind = kind;
  S.smpView = 'play';
  SMP.credit = DIG.credit || null;
  S.smp.on = true;
  smpStore();
  if (!S.playing) start();
  refreshWalk();
  saveSoon();
  return true;
}
/* ---------- v1.0 DIG AHEAD ----------
   A dig is split in three: digFetch finds and judges one record (no sound, nothing changes), digShow puts it in the groove,
   digAhead fetches the next one in the background while you listen, so ANOTHER answers at once.
   The app remembers every record it served (never twice), the tempo of every record it touched (misfits are skipped without a download,
   known fits come first) and where it last looked (a shuffled bag of search pages and orders, so two finds in a row come from different corners). */
let LOUDM_OFF = false;
const DUG_KEY = 'discodasco_dug',
  DUGBPM_KEY = 'discodasco_dugbpm',
  STASH_KEY = 'discodasco_stash',
  lsGet = (k, d) => {
    try {
      const v = JSON.parse(localStorage.getItem(k) || 'null');
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  },
  lsPut = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      quiet(e);
    }
  };
const dugSeen = () => lsGet(DUG_KEY, []),
  dugMark = id => {
    if (!id) return;
    const a = dugSeen().filter(x => x !== id);
    a.push(id);
    lsPut(DUG_KEY, a.slice(-400));
  };
const dugKnown = () => lsGet(DUGBPM_KEY, {}),
  dugKnow = (id, D) => {
    if (!id) return;
    const k = dugKnown();
    k[id] = [Math.round(D.bpm * 10) / 10, D.beatless ? 1 : 0];
    const ks = Object.keys(k);
    if (ks.length > 600) for (const x of ks.slice(0, ks.length - 600)) delete k[x];
    lsPut(DUGBPM_KEY, k);
  };
let DIG_Q = null,
  DIG_RECENT = [];
const DIG_SORTS = ['downloads desc', 'month desc', 'avg_rating desc'],
  digTO = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
function digBag(key, make) {
  const B = (digBag.b = digBag.b || {});
  if (!B[key] || !B[key].length) {
    const a = make();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.length > 1 && digBag.last && digBag.last[key] === String(a[a.length - 1])) a.unshift(a.pop());
    B[key] = a;
  }
  const v = B[key].pop();
  (digBag.last = digBag.last || {})[key] = String(v);
  return v;
}
/* which crate this dig uses: the picked one, or with ANY CRATE the next from a shuffled round of all crates */
const digGi = () => (S.digG === -1 ? digBag('any', () => DIG_GENRES.slice(0, DIG_MUSIC).map((_, i) => i)) : digIx());
/* v1.148 RELAXED: with KEEP PITCH (clean time stretch) a record may be 15% off your tempo (8% without), and the key counts less: KEY MATCH tunes it */
const digTol = () => (typeof ssOk === 'function' && ssOk() && smpKeep() ? 0.2 : 0.1),
  digRecScore = D =>
    D.beatless
      ? 0.55
      : clamp(1 - D.stretch / digTol(), 0, 1) * 0.45 +
        clamp(1 - Math.abs(keyShift(D.kroot)) / 8, 0, 1) * 0.15 +
        clamp(D.conf / 3, 0, 1) * 0.4,
  digFits = D => !!D && (D.beatless || D.stretch <= digTol()) && D.score >= 0.52;
/* a record is judged while another one may be playing: DIG is swapped in only for the (blocking) analysis steps, with a breath in between */
async function digJudge(D) {
  const step = f => {
    const keep = DIG;
    DIG = D;
    try {
      f();
    } finally {
      DIG = keep;
    }
  };
  step(() => {
    digAnalyse(D);
    D.score = digRecScore(D);
  });
  await new Promise(r => setTimeout(r, 0));
  step(() => digCands());
  D.at = { bpm: S.bpm, root: grooveRoot() };
  /* the loop is mono anyway: keeping the record mono halves its memory, so the next record can wait beside it */
  if (D.buf.numberOfChannels > 1) {
    const b = D.buf,
      m = ctx.createBuffer(1, b.length, b.sampleRate),
      o = m.getChannelData(0),
      l = b.getChannelData(0),
      r = b.getChannelData(1);
    for (let i = 0; i < o.length; i++) o[i] = (l[i] + r[i]) * 0.5;
    D.buf = m;
    D.peaks = null;
  }
  return D;
}
const DIG_PART = 1800000;
const digDecode = ab =>
  new Promise((ok, no) => {
    const pr = ctx.decodeAudioData(ab, ok, no);
    if (pr && pr.catch) pr.catch(no);
  });
/* v1.138: a record from the Library of Congress or ccMixter. fname = the mp3 address (kept in the stash), ext = the credit */
async function digLoadExt(id, fname, gname, title, ext) {
  ext = ext || {};
  let url = fname || ext.mp3;
  if (!url && ext.src === 'loc') {
    const it = await digTO(fetch('https://www.loc.gov/item/' + encodeURIComponent(ext.item) + '/?fo=json&at=resources,item'), 15000).then(r => r.json());
    const all = digMp3s(it.resources || it);
    url = all.find(u => /tile\.loc\.gov/.test(u)) || all[0];
    if (!ext.year && it.item && it.item.date) ext.year = String(it.item.date).slice(0, 4);
  }
  if (!url) return null;
  url = url.replace(/^http:/, 'https:');
  let buf = null;
  if (!fname) {
    try {
      const r = await digTO(fetch(url, { headers: { Range: 'bytes=0-' + (DIG_PART - 1) } }), 20000);
      if (r.ok !== false) buf = await digDecode(await r.arrayBuffer());
    } catch (e) {
      buf = null;
    }
  }
  if (!buf) buf = await digDecode(await digTO(fetch(url).then(r => r.arrayBuffer()), 30000));
  if (buf.length < Math.round(32 * sd() * buf.sampleRate) * 1.5 && ext.src !== 'loc') return null;
  if (buf.length < Math.round(8 * sd() * buf.sampleRate)) return null;
  const D = {
    buf,
    id,
    file: url,
    ext: 1,
    title: String(title || ext.title || id),
    genre: gname,
    credit: { artist: ext.artist || 'Unknown artist', title: ext.title || String(title || id), album: '', year: ext.year || '', license: ext.license || '', url: ext.url || '' }
  };
  await digJudge(D);
  dugKnow(id, D);
  return D;
}
/* v1.138 other sources: deep-find every .mp3 address in a JSON answer */
const digMp3s = (o, out = []) => {
  if (typeof o === 'string') {
    if (/^https?:\/\/[^\s]+\.mp3$/i.test(o)) out.push(o);
  } else if (o && typeof o === 'object') for (const k in o) digMp3s(o[k], out);
  return out;
};
const LOC_ITEM = x => String(x.id || x.url || '').match(/item\/([^\/?#]+)/);
/* one search page from the Library of Congress National Jukebox, or ccMixter: [{identifier, title, creator, licenseurl, ext}] */
async function digFindExt(src, terms) {
  if (src === 'loc') {
    const qs = terms.split('|'),
      q = qs[Math.floor(Math.random() * qs.length)],
      u = 'https://www.loc.gov/collections/national-jukebox/?fo=json&at=results,pagination&c=50&dates=1900/1925&q=' + encodeURIComponent(q) + '&sp=' + (1 + Math.floor(Math.random() * 4));
    const res = await digTO(fetch(u), 15000).then(r => r.json());
    return (res.results || [])
      .map(x => {
        const m = LOC_ITEM(x);
        if (!m) return null;
        const who = [].concat(x.contributor_names || x.contributor || [])[0] || '';
        return {
          identifier: 'loc:' + m[1],
          title: String(x.title || m[1]),
          creator: String(who),
          licenseurl: 'public domain',
          ext: { src, item: m[1], artist: String(who), title: String(x.title || m[1]), year: String(x.date || '').slice(0, 4), license: 'Public domain (Library of Congress)', url: 'https://www.loc.gov/item/' + m[1] + '/' }
        };
      })
      .filter(Boolean);
  }
  const u = 'https://ccmixter.org/api/query?f=json&tags=' + encodeURIComponent(terms) + '&sort=rank&ord=desc&limit=40&offset=' + 40 * Math.floor(Math.random() * 8);
  const res = await digTO(fetch(u), 15000).then(r => r.json());
  return (Array.isArray(res) ? res : [])
    .map(x => {
      const lic = String(x.license_url || ''),
        mp3 = (x.files || []).filter(f => /mp3$/i.test(String(f.download_url || f.file_name || '')));
      if (/-nd([\/-]|$)/i.test(lic) || !mp3.length) return null;
      mp3.sort((a, b) => (+a.file_rawsize || +a.file_filesize || 0) - (+b.file_rawsize || +b.file_filesize || 0));
      return {
        identifier: 'ccm:' + x.upload_id,
        title: String(x.upload_name || ''),
        creator: String(x.user_real_name || x.user_name || ''),
        licenseurl: lic,
        ext: { src, mp3: mp3[0].download_url, artist: String(x.user_real_name || x.user_name || 'Unknown artist'), title: String(x.upload_name || ''), year: String(x.upload_date || '').slice(0, 4), license: lic || String(x.license_name || ''), url: String(x.file_page_url || 'https://ccmixter.org/files/' + (x.user_name || '') + '/' + x.upload_id) }
      };
    })
    .filter(Boolean);
}
async function digLoad(id, fname, gname, title, ext) {
  digStage('LOADING');
  if (/^(loc|ccm):/.test(id)) return digLoadExt(id, fname, gname, title, ext);
  const meta = await digTO(fetch('https://archive.org/metadata/' + encodeURIComponent(id)), 15000).then(r => r.json()),
    F = meta.files || [],
    mp3 = (lo, hi) => F.filter(x => /mp3$/i.test(x.name) && (+x.size || 0) > lo && (+x.size || 0) < hi);
  let f = mp3(1e6, 9e6);
  if (!f.length) f = mp3(8e5, 14e6);
  if (!f.length) f = mp3(0, 25e6);
  f.sort((x, y) => (+x.size || 0) - (+y.size || 0));
  /* v1.0 faster digs: one of the smaller half of the files */ const pickF =
    (fname && F.find(x => x.name === fname)) || f[Math.floor(Math.random() * Math.max(1, Math.ceil(f.length / 2)))];
  if (!pickF) return null;
  /* v1.0 faster digs: only the first DIG_PART bytes of a big file are fetched (about a minute and a half of music); a cut-off MP3 still decodes.
     If the site refuses a part, or the part does not decode, the whole file is fetched as before. A stashed record (fname) is always fetched whole, so its cut is still there */
  const url = 'https://archive.org/download/' + encodeURIComponent(id) + '/' + encodeURIComponent(pickF.name),
    dec = ab =>
      new Promise((ok, no) => {
        const pr = ctx.decodeAudioData(ab, ok, no);
        if (pr && pr.catch) pr.catch(no);
      });
  let buf = null,
    part = false;
  if (!fname && (+pickF.size || 0) > DIG_PART * 1.3) {
    try {
      const r = await digTO(fetch(url, { headers: { Range: 'bytes=0-' + (DIG_PART - 1) } }), 20000);
      if (r.ok !== false) {
        buf = await dec(await r.arrayBuffer());
        part = true;
      }
    } catch (e) {
      buf = null;
    }
  }
  if (!buf)
    buf = await dec(
      await digTO(
        fetch(url).then(r => r.arrayBuffer()),
        30000
      )
    );
  if (buf.length < Math.round(32 * sd() * buf.sampleRate) * 1.5) return null;
  const md = meta.metadata || {};
  if (!fname && /-nd([\/-]|$)/i.test(String(md.licenseurl || ''))) return null;
  const one = x => (Array.isArray(x) ? x.join(', ') : x ? String(x) : '');
  const D = {
    buf,
    id,
    file: pickF.name,
    title: String(title || one(md.title) || id),
    genre: gname,
    credit: {
      artist: one(pickF.artist || pickF.creator || md.creator) || 'Unknown artist',
      title: one(pickF.title) || one(md.title) || String(id),
      album: one(md.title),
      year: one(md.year || md.date).slice(0, 4),
      license: one(md.licenseurl),
      url: 'https://archive.org/details/' + id
    }
  };
  await digJudge(D);
  dugKnow(id, D);
  return D;
}
/* find one fitting record in crate gi. quiet = in the background (Sgt. Groove stays silent). Returns the record, or the closest miss marked .loose */
let DIGOPEN_OLD = false;
async function digFetch(gi, bg) {
  const [gname, terms, src] = DIG_GENRES[gi],
    say = t => {
      if (!bg) sgtSay(t);
    },
    who = d => String(Array.isArray(d.creator) ? d.creator[0] : d.creator || '').toLowerCase();
  /* v2.100 WHERE THE MUSIC CRATES DIG (64 real digs, 2026-12-23): anyone can upload to the archive under any licence and any subject, so GOSPEL gave audiobooks and church services
     (4 of 5), FUNK & SOUL "Has a Frog a Soul" read aloud, and DISCO a chart hit someone had marked free. The music crates now dig in the two collections where the artists and
     their labels put the music up themselves: the netlabels and Jamendo (965 to 69,000 records a crate). SPEECH and CHOIR keep the whole archive, minus the commercial radio.
     DIGOPEN_OLD = everywhere, as before */
  const music = gi < DIG_MUSIC;
  let q =
    'mediatype:audio AND subject:(' +
    terms +
    ') AND licenseurl:(*creativecommons* OR *publicdomain*)' +
    (music && !DIGOPEN_OLD ? ' AND collection:(netlabels OR jamendo-albums) AND NOT subject:(audiobook OR librivox OR podcast OR sermon OR "spoken word" OR speech)' : '');
  const find = async (sort, pg) => {
      const u =
        'https://archive.org/advancedsearch.php?q=' +
        encodeURIComponent(q) +
        '&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=licenseurl&sort[]=' +
        encodeURIComponent(sort) +
        '&rows=50&page=' +
        pg +
        '&output=json';
      const res = await digTO(fetch(u), 15000).then(r => r.json());
      /* v1.0: records whose licence forbids making something new from them ("no derivatives") are left in the crate */ return (
        (res.response && res.response.docs) ||
        []
      ).filter(d => !/-nd([\/-]|$)/i.test(String(d.licenseurl || '')));
    };
  const [sort, pg] = digBag('s' + gi, () => {
    const a = [];
    for (const s of DIG_SORTS) for (let p = 1; p <= 6; p++) a.push([s, p]);
    return a;
  });
  let docs = [];
  if (src) {
    say(src === 'loc' ? 'Digging 100-year-old 78s at the Library of Congress: free to use, crackle included.' : 'Digging ccMixter for a cappellas: free vocals made for remixing. Credits stay with the cut.');
    try {
      docs = await digFindExt(src, terms);
      if (docs.length < 5) docs = docs.concat(await digFindExt(src, terms).catch(() => []));
    } catch (e) {
      quiet(e);
      docs = [];
    }
    /* v1.144 that shop does not answer here (it may not let other web pages in): the same kind of record from the Internet Archive instead.
       OLD 78s: the Great 78 Project, 1900-1925 (public domain now). A CAPPELLAS: free vocal-only uploads */
    if (!docs.length) {
      q =
        src === 'loc'
          ? 'mediatype:audio AND collection:georgeblood AND year:[1900 TO 1925]'
          : 'mediatype:audio AND subject:(acappella OR "a cappella" OR acapella OR "vocals only" OR "vocal only" OR "isolated vocals") AND licenseurl:(*creativecommons* OR *publicdomain*)';
      try {
        docs = await find('downloads desc', 1 + Math.floor(Math.random() * 4));
      } catch (e) {
        quiet(e);
      }
      if (!docs.length) docs = await find('downloads desc', 1);
    }
  } else {
    try {
      docs = await find(sort, pg);
    } catch (e) {
      quiet(e);
    }
    if (docs.length < 5) docs = await find('downloads desc', 1 + Math.floor(Math.random() * 6));
    if (!docs.length) docs = await find('downloads desc', 1);
  }
  if (!docs.length) throw new Error('empty');
  const seen = new Set(dugSeen()),
    known = dugKnown(),
    fitK = d => {
      const k = known[d.identifier];
      return !k ? 0 : k[1] || Math.abs(k[0] / S.bpm - 1) <= digTol() ? 1 : -1;
    };
  let pool = docs.filter(d => !seen.has(d.identifier) && fitK(d) >= 0);
  if (pool.length < 3) pool = docs.filter(d => fitK(d) >= 0);
  if (!pool.length) pool = docs.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  /* records already known to fit your tempo first, and nobody who was served in the last few finds */ pool.sort(
    (x, y) => fitK(y) - (DIG_RECENT.includes(who(y)) ? 2 : 0) - (fitK(x) - (DIG_RECENT.includes(who(x)) ? 2 : 0))
  );
  /* v1.0 faster digs: two records are fetched side by side and the first one that fits wins (one at a time on a data-saver connection) */
  let fallback = null,
    loaded = 0,
    err = null;
  const W = digSaver() ? 1 : 2,
    miss = D =>
      say(
        !D.beatless && D.stretch > digTol()
          ? 'That one runs at ' + Math.round(D.bpm) + ' BPM, too far from your ' + S.bpm + '. Digging on...'
          : Math.abs(keyShift(D.kroot)) > 2
            ? 'That one sits in another key. Digging on...'
            : 'That beat is not steady enough. Digging on...'
      );
  for (let t = 0; t < Math.min(8, pool.length); t += W) {
    const ds = pool.slice(t, Math.min(8, t + W));
    const hit = await new Promise(res => {
      let left = ds.length;
      ds.forEach(d => {
        digLoad(d.identifier, null, gname, d.title, d.ext)
          .then(
            D => {
              if (!D) return;
              loaded++;
              D.who = who(d);
              /* v2.100 a music crate wants a beat: the first six records get the chance to have one, a chord or a phrase is what is left over */
              if (digFits(D) && !(D.beatless && music && !DIGOPEN_OLD && gi !== 5 && t < 6)) {
                res(D);
                return;
              }
              if (!fallback || D.score > fallback.score) fallback = D;
              if (!D.beatless || !music) miss(D);
              else say('Nice sound, but no beat to it. Digging on...');
            },
            e => {
              err = e;
            }
          )
          .finally(() => {
            if (--left === 0) res(null);
          });
      });
    });
    if (hit) return hit;
  }
  if (!fallback && !loaded && err) throw err;
  if (fallback) fallback.loose = !fallback.beatless;
  return fallback;
}
/* which part the cut takes over, heard from the cut itself: a stab or held chord is CHORDS, a phrase is the HOOK; a loop with no clear notes goes
   on top of the band (NOTHING), one whose main note keeps moving is a HOOK, one that stays put is CHORDS */
function digRole() {
  try {
    const kind = DIG.kind || 'loop';
    if (kind === 'stab' || kind === 'held') return 'keys';
    if (kind === 'phrase') return 'lead';
    const a = DIG.buf.getChannelData(0),
      sr = DIG.buf.sampleRate,
      beat = Math.round((60 / DIG.bpm) * sr),
      s = Math.floor(DIG.st);
    if (keyOfChroma(chromaOf(a, sr, s, s + 8 * beat)).conf < 1.12) return 'full';
    const top = [];
    for (let b = 0; b < 8; b++) {
      const c = chromaOf(a, sr, s + b * beat, s + (b + 1) * beat);
      let m = 0;
      for (let i = 1; i < 12; i++) if (c[i] > c[m]) m = i;
      top.push(m);
    }
    let moves = 0;
    for (let b = 1; b < 8; b++) if (top[b] !== top[b - 1]) moves++;
    return moves >= 4 ? 'lead' : 'keys';
  } catch (e) {
    return 'lead';
  }
}
const ROLE_SAY = {
  full: 'it sits on top of the band',
  lead: 'it takes over the hook',
  keys: 'it takes over the chords'
};
/* v2.063 DIG OVERWRITE (found by the fix-batch-2 lane): a new dig replaced the kept loop in silence —
   digPick overwrote the live SMP and smpStore the browser's 'loop' slot, so a loop that was never
   saved was gone for good, with nothing said. Before a new record lands, a SETTLED loop (kept, not
   still being chosen between cuts) is put in MY LOOPS under its own name, and digShow's line says so.
   A loop already in MY LOOPS, or saved with a groove, is left alone. The pack is taken synchronously:
   by the time anything async resumes, SMP is the new record's cut. SMP_ASIDE is the name it went
   under (null when nothing was put aside), read by digShow's spoken line below. */
let SMP_ASIDE = null;
async function smpKeepAside() {
  SMP_ASIDE = null;
  if (!SMP || S.smpPicking) return; /* still choosing cuts: that loop was never kept, nothing to lose */
  try {
    const pack = smpPack(),
      recipe = smpRecipe(),
      name0 = loopDefName();
    /* saved with a groove? a groove's loop id is the hash of this very pack (grooveAudioSave, 57) */
    if (typeof auHash === 'function' && typeof crateList === 'function') {
      const gid = auHash(pack.L);
      if (crateList().some(x => x.au && (x.au.loop === gid || x.au.loopB === gid))) return;
    }
    const all = (await loopAll()).filter(v => v.kind !== 'vox'),
      dg = recipe.dig || {};
    /* already in MY LOOPS: same name, same tempo, same length, and for a dug loop the same cut */
    if (
      all.some(
        v =>
          v.name === name0 &&
          v.bpm === pack.bpm &&
          v.L &&
          v.L.length === pack.L.length &&
          (((v.set || {}).dig || {}).st ?? null) === (dg.st ?? null) &&
          (((v.set || {}).dig || {}).url ?? null) === (dg.url ?? null)
      )
    )
      return;
    pack.name = freeName(name0, all.map(x => x.name));
    pack.genre = DIG ? DIG.genre : '';
    pack.at = Date.now();
    while (all.some(x => x.id === pack.at)) pack.at++;
    pack.set = recipe;
    const db = await smpDB();
    await new Promise((res, rej) => {
      const t = db.transaction('crate', 'readwrite');
      t.objectStore('crate').put(pack, pack.at);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
    SMP_ASIDE = pack.name;
    try {
      refreshLoops();
    } catch (e) {
      quiet(e);
    }
  } catch (e) {
    quiet(e);
  }
}
/* put a judged record in the groove: the best cut plays with the band straight away, on the part it suits */
async function digShow(D, how) {
  loopFork(); /* dug in pattern B: B's own from here */
  await smpKeepAside(); /* the loop this dig replaces is safe in MY LOOPS first (see above) */
  digStage('FITTING');
  prePlan(); /* v1.205 heavy: plan ahead first */
  /* v1.148 a new record always starts with KEY MATCH on */
  S.smpKey = true;
  if (!D.at || D.at.bpm !== S.bpm || D.at.root !== grooveRoot()) {
    D.stretch = Math.abs(D.bpm / S.bpm - 1);
    D.cands = null;
    D.at = { bpm: S.bpm, root: grooveRoot() };
  }
  DIG = D;
  FULLSRC = null;
  dugMark(D.id);
  if (D.who) {
    DIG_RECENT.push(D.who);
    DIG_RECENT = DIG_RECENT.slice(-5);
  }
  const C3 = digCands();
  cuesInit(); /* v2.022 CUES: your saved cues for this record, else the dig's cuts as A to C */
  const /* v1.152 even a single cut opens the pick page, so the fine tuning (BPM, BEAT, NUDGE, KEY) is always there first */
    pk = how !== 'stash' && C3 && C3.length >= 1;
  /* v1.0: a fresh dig opens on its 3 cuts, soloed, so you choose first; a stashed one comes back as you kept it */ S.smpPicking =
    pk;
  if (pk) {
    /* a fresh record starts whole and clean: the last loop's piece and flip do not carry over */
    S.smpLen = 32;
    S.smpStart = 0;
    S.smpFix = false;
    if (!S.loopOwn) {
      S.smpOther = null;
      S.smpSlot = null;
    }
    if (S.kn && S.kn.sample) S.kn.sample = { ...S.kn.sample, chopN: 'straight', chopTurn: false, card: null, every2: 0, soft: 0, phSlow: 0 };
  }
  S.smpSoloWas = false;
  S.smpSolo = pk;
  S.smp.on = true;
  digPick(0);
  const role = digRole();
  smpMixSet(role);
  try {
    smpApply();
  } catch (e) {
    quiet(e);
  }
  sgtSay(
    (how === 'stash' ? 'From your stash: ' : how === 'file' ? 'From your file: ' : how === 'radio' ? 'Off the radio: ' : D.loose ? 'Closest I could find: ' : 'Dug up: ') +
      creditLine(D.credit).slice(0, 80) +
      '. ' +
      (D.beatless
        ? 'No steady beat, so it plays as a ' +
          ((DIG.kind || 'stab') === 'held' ? 'held chord' : DIG.kind || 'stab') +
          '; ' +
          ROLE_SAY[role] +
          (pk ? '. Its 3 cuts are below: tap one to hear it, then KEEP' : '')
        : pk
          ? 'Three cuts from it: tap one to hear it, then KEEP'
          : 'Best cut is playing with the band; ' + ROLE_SAY[role]) +
      '.' +
      (SMP_ASIDE ? ' Your last loop is safe in MY LOOPS as "' + SMP_ASIDE + '".' : '')
  );
  return true;
}
const digSaver = () => {
  try {
    return !!(navigator.connection && navigator.connection.saveData);
  } catch (e) {
    return false;
  }
};
function digAhead() {
  if (DIG_Q || digSaver() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  const q = { key: S.digG ?? 0, bpm: S.bpm, done: false, D: null };
  q.p = digFetch(digGi(), true).then(
    D => {
      q.D = D;
      q.done = true;
      return D;
    },
    () => {
      q.done = true;
      return null;
    }
  );
  DIG_Q = q;
}
const digLocked = () => {
  sgtSay(
    typeof navigator !== 'undefined' && navigator.onLine === false
      ? 'No internet right now, so the crates are closed. Your stash and your saved loops still work.'
      : /claude/i.test(location.hostname)
        ? 'The crate is locked here: Claude blocks other websites inside artifacts. Use the phone app (superrated.github.io/Dasco): the crates work there.'
        : 'The record shops did not answer. Try again in a moment, or another crate.'
  );
  toast('Crate dig not available here');
};
async function crateDig() {
  ensureAudio();
  const q = DIG_Q;
  DIG_Q = null;
  let D = null;
  if (q && q.key === (S.digG ?? 0)) {
    if (!q.done) sgtSay('The next record is already on its way...');
    D = await q.p;
    if (D) {
      D.stretch = Math.abs(D.bpm / S.bpm - 1);
      if (!D.beatless && D.stretch > digTol()) D = null;
    }
  }
  if (!D) {
    digStage('SEARCHING');
    sgtSay('Digging through the ' + (S.digG === -1 ? 'crates' : digCrateName().toLowerCase() + ' crate') + '...');
    /* v1.144 a busy record shop (a slow answer, a dropped connection) gets two more tries before the crate counts as locked */
    let err = null;
    for (let t = 0; t < 3; t++) {
      try {
        D = await digFetch(digGi(), t > 0);
        err = null;
        break;
      } catch (e) {
        err = e;
        quiet(e);
        if (/claude/i.test(location.hostname) || navigator.onLine === false) break;
        if (t < 2) {
          sgtSay('The record shop is slow. Trying again...');
          await new Promise(r => setTimeout(r, 1200 * (t + 1)));
        }
      }
    }
    if (err) {
      digLocked();
      return false;
    }
  }
  if (!D) {
    sgtSay('Nothing usable came out of that corner of the crate. Dig again.');
    return false;
  }
  await digShow(D);
  digAhead();
  return true;
}
/* ---------- STASH: up to 12 records you want to cut again later. Only a pointer is kept (a few bytes); the record is fetched again when you open it ---------- */
const stashAll = () => lsGet(STASH_KEY, []),
  stashHas = id => !!id && stashAll().some(x => x.id === id);
function stashToggle() {
  if (!DIG || !DIG.id) {
    sgtSay('Only a dug record can go in the stash.');
    return false;
  }
  let a = stashAll();
  if (stashHas(DIG.id)) {
    a = a.filter(x => x.id !== DIG.id);
    lsPut(STASH_KEY, a);
    sgtSay('Out of your stash.');
    return false;
  }
  if (a.length >= 12) {
    sgtSay('Your stash is full: twelve records. Take one out first.');
    return false;
  }
  a.push({
    id: DIG.id,
    file: DIG.file,
    g: DIG.genre,
    y: (DIG.credit && DIG.credit.year) || '',
    bpm: Math.round(DIG.bpm),
    bl: DIG.beatless ? 1 : 0,
    t: String(DIG.title || '').slice(0, 80),
    cr: DIG.ext ? DIG.credit : undefined
  });
  lsPut(STASH_KEY, a);
  sgtSay('Stashed. This record waits in MY STASH, under the crates, so you can cut it again any time.');
  return true;
}
async function stashDig(x) {
  ensureAudio();
  sgtSay('Pulling that record from your stash...');
  try {
    const D = await digLoad(x.id, x.file, x.g, x.t, x.cr ? { ...x.cr, src: x.id.slice(0, 3) } : null);
    if (!D) throw new Error('gone');
    await digShow(D, 'stash');
    return true;
  } catch (e) {
    digLocked();
    return false;
  }
}
function stashSheet(after) {
  const A = stashAll();
  sheet(b => {
    b.append(
      el('h3', '', 'MY STASH'),
      el(
        'p',
        '',
        A.length
          ? 'Records you kept. Tap one to cut it again (it needs internet).'
          : 'Nothing stashed yet. Dig a record and tap ☆ STASH to keep it here.'
      )
    );
    const g = el('div', 'crategrid');
    A.forEach(x => {
      const t = el('button', 'cratetile stt' + (DIG && DIG.id === x.id ? ' on' : ''));
      t.append(
        el('i', '', CRATE_IC[x.g] || '💿'),
        el('b', '', (x.bl ? 'FREE' : x.bpm + ' BPM') + (x.y ? ' · ' + x.y : ''))
      );
      t.setAttribute('aria-label', x.g + ', ' + (x.bl ? 'no steady beat' : x.bpm + ' BPM') + (x.y ? ', ' + x.y : ''));
      t.addEventListener('click', async () => {
        closeSheet();
        if (S.digging) return;
        S.digging = true;
        after && after();
        try {
          await stashDig(x);
        } finally {
          S.digging = false;
          after && after();
        }
      });
      g.append(t);
    });
    b.append(g, row(btn('CLOSE', closeSheet)));
  });
}
