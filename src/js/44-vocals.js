function playVox(i, t) {
  const v = S.vox[i];
  /* v1.191 any SOLO (the loop's SOLO, the sample pick page, a part's SOLO) silences the vocals too, unless the vocals themselves are soloed */
  if (!v.buf || !ctx || S.voxSilent || (S.smpSolo && smpOn()) || (S.walkSolo && S.walkSolo !== 'vox')) return;
  if (window.boothMutePad != null && window.boothMutePad === i) return; // the booth is recording this pad: silence, or the take doubles itself
  /* NUDGE: the player can push this vocal a 16th or two early or late (VOCAL › SOUND › FINE TUNE › TIMING).
     The planner works far enough ahead that an early start is still in the future; a tap-to-hear preview clamps to now. */
  if (v.nudge) {
    t += (v.nudge * (60 / S.bpm)) / 4;
    if (t < ctx.currentTime + 0.01) t = ctx.currentTime + 0.01;
  }
  /* v1.204 no heavy work while the band plays (it stuttered and then rushed on the VOCALS step): the reversed copy and the quick tune
     are made when the phone is idle; until then the take plays as it is */
  if (v.rev && !v.bufR && !v._revQ) {
    v._revQ = 1;
    heavyRun(() => {
      v._revQ = 0;
      if (!v.buf || v.bufR || !ctx) return;
      const d = v.buf.getChannelData(0),
        r = ctx.createBuffer(1, d.length, v.buf.sampleRate),
        o = r.getChannelData(0);
      for (let k = 0; k < d.length; k++) o[k] = d[d.length - 1 - k];
      v.bufR = r;
    });
  }
  const voxTuned = (v, soft) => voxTunedSoon(v, soft);
  /* v1.111 KEY FIX and TUNE: the Signalsmith render (keeps the voice's character) once it is ready, the quick one until then */
  /* v1.757 CONFLICTS 20: the choice above is a race — the moment the async Signalsmith
     render lands, the same take changes tuning character mid-groove. The winning buffer
     is now locked per take for a whole 4-bar window (keyed on the take, its fx and the
     window), so a render landing mid-groove only takes over at the next window's start:
     swaps happen at groove boundaries, never inside one. */
  const ssWin = typeof S.abs === 'number' ? Math.floor(S.abs / 64) : 0;
  let BUF;
  if (v._bufLock && v._bufLock.w === ssWin && v._bufLock.src === v.buf && v._bufLock.fx === v.fx && v._bufLock.rev === v.rev && v._bufLock.fix === v.fix && v._bufLock.tn === v.tn)
    BUF = v._bufLock.b;
  else {
    BUF =
      v.fx === 'tune' && !v.rev
        ? voxSSGet(v) || voxTuned(v)
        : (v.fx === 'hook' || v.fx === 'diva') && !v.rev
          ? voxSSMode(v, v.fx) || voxTuned(v, v.fx === 'hook')
          : (v.fx === 'harm' || v.fx === 'chop') && !v.rev
            ? voxSSGet(v) || voxTuned(v)
            : v.rev
              ? v.bufR || v.buf
              : v.fix
                ? voxSSGet(v, true) || voxTuned(v, true)
                : v.buf;
    v._bufLock = { w: ssWin, src: v.buf, fx: v.fx, rev: v.rev, fix: v.fix, tn: v.tn, b: BUF };
  }
  if (v.live)
    v.live.forEach(s => {
      try {
        s.stop(t);
      } catch (e) {
        quiet(e);
      }
    });
  v.live = [];
  /* DIVA until its render is ready: the quick tune played a fourth up */
  const rate = Math.pow(2, (v.tune + (v.fx === 'diva' && !v.rev && !(v.ss_diva && v.ss_diva.b) ? 5 : 0)) / 12),
    beat = 60 / S.bpm,
    dur = (BUF.duration / rate) * (v.stut ? 1.6 : 1) + (v.canon ? 4 * beat : 0);
  const g = G(v.lvl || 1);
  /* v1.0 ONE VOICE AT A TIME: a new vocal fades out any other vocal still sounding (echo and space tails ring on) */
  S.vox.forEach((q, j) => {
    if (j === i || isChoir(v) || isChoir(q) || !q.liveG || !(q.liveEnd > t)) return;
    try {
      q.liveG.gain.cancelScheduledValues(t);
      q.liveG.gain.setTargetAtTime(0, t, 0.007);
    } catch (e) {
      quiet(e);
    }
    (q.live || []).forEach(src => {
      try {
        src.stop(t + 0.06);
      } catch (e) {
        quiet(e);
      }
    });
    q.liveEnd = t;
  });
  v.liveG = g;
  v.liveEnd = t + dur;
  v.liveT = t;
  v.liveRate = rate;
  let dest = vfx(v, t, dur, wornIn(v.worn, t, dur, M.vox));
  /* ROBOT: ring modulation at a low pitch, a classic vocoder-ish robot voice */
  /* v0.241: VOCODER and TALKBOX take your voice as the shape of a synth */
  /* v1.0: only the vocoded sound is heard and sent to SPACE / ECHO (the plain voice used to leak through there); level matched to a plain vocal */
  /* BIG MIC: the voice goes through the condenser colour first; the sends (SPACE, ECHO) take the coloured voice */
  const src = bigMicOn(v) ? bigMicChain(ctx, g) : g;
  let wet = src;
  if (v.fx === 'vocoder' || v.fx === 'talkbox') {
    const tb = v.fx === 'talkbox',
      car = voxCarrier(v, t, dur, tb),
      proc = G(1);
    proc.connect(dest);
    if (tb) {
      const dry = G(0.03);
      g.connect(dry).connect(dest);
    }
    let to = proc;
    if (tb) {
      const pk = BQ('peaking', 1100, 0.8),
        cp = ctx.createDynamicsCompressor();
      pk.gain.value = 4;
      cp.threshold.value = -24;
      cp.ratio.value = 4;
      cp.attack.value = 0.003;
      cp.release.value = 0.08;
      to = G(1);
      to.connect(pk).connect(cp).connect(proc);
    }
    const inp = tb
      ? vocode(to, t, dur, car, 22, TALK_G, { lo: 140, hi: 5200, env: 11 })
      : vocode(proc, t, dur, car, 16, 2.65);
    g.connect(inp);
    wet = proc;
  } else if (v.robot) {
    const rm = G(0),
      ro = osc('sine', 55 * Math.pow(2, ((S.key + 3) % 12) / 12), t),
      dry = G(0.25);
    ro.connect(rm.gain);
    ro.start(t);
    ro.stop(t + dur + 0.3);
    rm.connect(dest);
    dry.connect(dest);
    src.connect(dry);
    src.connect(rm);
  } else src.connect(dest);
  if (v.space && M.plate) {
    const sg = G(0.9);
    wet.connect(sg).connect(M.plate);
  }
  if (v.echo) {
    const eg = G(0.55);
    wet.connect(eg).connect(M.echoIn);
  }
  const mk = (at, d) => {
    /* v1.1 A5 STACK: the same take a third and a fifth up, in key, spread left and right */ if (
      v.stack &&
      ctx.createStereoPanner
    ) {
      const sc = (SCALES[S.scale] || SCALES.aeolian).s;
      [
        [sc[2], -0.6],
        [sc[4], 0.6]
      ].forEach(([iv, pn]) => {
        const s2 = ctx.createBufferSource(),
          pg = G(0.42),
          pp = ctx.createStereoPanner();
        s2.buffer = BUF;
        s2.playbackRate.value = rate * Math.pow(2, iv / 12);
        pp.pan.value = pn;
        s2.connect(pg).connect(pp).connect(g);
        if (d) s2.start(at, 0, d);
        else s2.start(at);
        v.live.push(s2);
      });
    }
    const s = ctx.createBufferSource();
    s.buffer = BUF;
    s.playbackRate.value = rate;
    if (v.worn === 1) {
      const l = osc('sine', 0.7, at),
        lg = G(0.006 * rate);
      l.connect(lg).connect(s.playbackRate);
      l.start(at);
      l.stop(at + dur + 0.2);
    }
    s.connect(g);
    if (d) s.start(at, 0, d);
    else s.start(at);
    v.live.push(s);
  };
  if (v.fx === 'chop' && !v.rev) {
    /* CHOPS: a slice from a syllable on each hit of the riff, as long as the take lasts */
    const on = voxOnsets(BUF),
      st = sd(),
      n = Math.max(16, Math.ceil(BUF.duration / rate / st / 16) * 16);
    let c = 0;
    for (let k = 0; k < n; k++) {
      if (!CHOP_RIFF[k % 16]) continue;
      const s = ctx.createBufferSource(),
        eg = G(0),
        len = st * (CHOP_RIFF[(k + 1) % 16] ? 0.9 : 1.8),
        at = t + k * st;
      s.buffer = BUF;
      s.playbackRate.value = rate;
      eg.gain.setValueAtTime(0, at);
      eg.gain.linearRampToValueAtTime(1, at + 0.004);
      eg.gain.setValueAtTime(1, at + len - 0.02);
      eg.gain.linearRampToValueAtTime(0, at + len);
      s.connect(eg).connect(g);
      s.start(at, Math.min(on[c++ % on.length], Math.max(0, BUF.duration - 0.3)), len + 0.01);
      v.live.push(s);
      if (c % on.length === 0 && (k / 16) % 2 === 1) c = 0;
    }
  } else if (v.stut) {
    const sl = 60 / S.bpm / 2;
    for (let k = 0; k < 3; k++) mk(t + k * sl, sl * 0.9);
    mk(t + 3 * sl);
  } else mk(t);
  if (isChoir(v) && !v.rev) choirPlay(v, BUF, rate, t, g);
  /* v1.139 HARMONY: a second voice a third above (in the key, its own render), softer and to the right; the lead stays in the middle */
  if (v.fx === 'harm' && !v.rev) {
    const hb = voxSSMode(v, 'harm');
    if (hb) {
      const s2 = ctx.createBufferSource(),
        hg = G(0.5),
        pp = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      s2.buffer = hb;
      s2.playbackRate.value = rate;
      if (pp) {
        pp.pan.value = 0.45;
        s2.connect(hg).connect(pp).connect(g);
      } else s2.connect(hg).connect(g);
      s2.start(t);
      v.live.push(s2);
    }
  }
  /* v1.009 CANON: the same line comes in again two beats and four beats later, softer and spread left and right, so the voices sing around each other (gospel house) */
  if (v.canon)
    [
      [2, 0.55, -0.55],
      [4, 0.42, 0.55]
    ].forEach(([b, lv, pn]) => {
      const s2 = ctx.createBufferSource(),
        cg = G(lv),
        pp = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      s2.buffer = BUF;
      s2.playbackRate.value = rate;
      if (pp) {
        pp.pan.value = pn;
        s2.connect(cg).connect(pp).connect(g);
      } else s2.connect(cg).connect(g);
      s2.start(t + b * beat);
      v.live.push(s2);
    });
  v.flash = performance.now();
  /* v1.0 room for the vocal: guitar, chords, strings and hook step back a little while it sings */ [
    ['chank', 0.5],
    ['keys', 0.72],
    ['hstr', 0.72],
    ['lead', 0.78]
  ].forEach(([p, k]) => {
    if (!M[p]) return;
    const base = partGain(p);
    M[p].gain.setTargetAtTime(base * k, t, 0.03);
    M[p].gain.setTargetAtTime(base, t + dur, 0.12);
  });
}
/* worn texture for vocal hooks: 1 tape, 2 radio, 3 old TV */
function wornIn(kind, t, dur, dest, src) {
  if (!kind) return dest;
  const sh = ctx.createWaveShaper();
  sh.curve = M.bassSh.curve;
  if (kind === 1) {
    const lp = BQ('lowpass', 5200, 0.7),
      g = G(0.8);
    lp.connect(sh).connect(g).connect(dest);
    return lp;
  }
  if (kind === 2) {
    const hp = BQ('highpass', 520, 0.8),
      lp = BQ('lowpass', 2800, 1.4),
      pre = G(2.5),
      g = G(0.45);
    hp.connect(lp).connect(pre).connect(sh).connect(g).connect(dest);
    return hp;
  }
  const hp = BQ('highpass', 330, 0.7),
    lp = BQ('lowpass', 4800, 0.8),
    pk = BQ('peaking', 1300, 1);
  pk.gain.value = 5;
  hp.connect(lp).connect(pk).connect(dest);
  const n = noiseSrc(t, dur + 0.1),
    nh = BQ('highpass', 2500),
    ng = G(0.025);
  n.connect(nh).connect(ng).connect(dest);
  const w = osc('sine', 15600, t),
    wg = G(0.004);
  w.connect(wg).connect(dest);
  w.start(t);
  w.stop(t + dur + 0.1);
  return hp;
}

/* ---------- v0.241 VOICE EFFECTS per vocal pad: AUTO-TUNE, VOCODER, TALKBOX ----------
   Pitch is tracked once per vocal (autocorrelation, 10 ms steps). AUTO-TUNE snaps every frame to the nearest note of your scale
   (a hard, modern snap) with grain overlap-add, so the timing stays. VOCODER: 14 bands; your voice's loudness in each band opens
   the same band of a choir of saws playing the chord. TALKBOX: a single bright synth voice that sings your melody (snapped to the scale),
   shaped by your voice through 10 bands. */
/* v1.139 the hook's own notes: the note names the hook plays most (at least 3). Too few hook notes heard yet, or no hook: the key */
function hookPcs() {
  const H = S._hkPc,
    tot = H ? H.reduce((a, b) => a + b, 0) : 0;
  if (tot < 6 || (S.players && S.players.lead && S.players.lead.mute)) return null;
  const pcs = H.map((w, k) => [w, k])
    .filter(([w]) => w >= tot * 0.07)
    .sort((a, b) => b[0] - a[0])
    .map(([, k]) => k);
  return pcs.length >= 3 ? pcs.sort((a, b) => a - b) : null;
}
/* the note a diatonic third (steps = 2) or fourth (steps = 3) above m, in the key */
function scaleUp(m, steps) {
  const pcs = SCALE.map(s => (S.key + s) % 12);
  let k = snapScale(m),
    n = 0;
  while (n < steps) {
    k++;
    if (pcs.includes(((k % 12) + 12) % 12)) n++;
  }
  return k;
}
/* v1.139 the extra VOICE renders, all with Signalsmith (formants kept, so it stays a voice): HOOK TUNE, the HARMONY line, DIVA (a fourth up, tuned) */
function voxSSMode(v, mode) {
  if (!ssOk() || !v || !v.buf) return null;
  const buf = v.buf,
    pcs = mode === 'hook' ? hookPcs() : null,
    amt = mode === 'hook' && v.fx === 'hook' ? voxTn(v) : 100,
    { pull, glide } = voxTnCurve(amt),
    tag = mode + '|' + S.key + '|' + (pcs || []).join(',') + (amt === 100 ? '' : '|' + amt),
    ck = 'ss_' + mode;
  if (v[ck] && v[ck]._src === buf && v[ck].tag === tag) return v[ck].b || null;
  const e = { _src: buf, tag, b: null },
    f0 = voxF0(buf),
    plan = [];
  v[ck] = e;
  let last = null,
    cs = 0;
  const snapP = m => {
    if (!pcs) return snapScale(m);
    let best = Math.round(m),
      bd = 99;
    for (let k = Math.floor(m) - 3; k <= Math.ceil(m) + 3; k++)
      if (pcs.includes(((k % 12) + 12) % 12) && Math.abs(k - m) < bd) {
        bd = Math.abs(k - m);
        best = k;
      }
    return best;
  };
  const T = voxTargets(f0, snapP);
  for (let k = 0; k < f0.length; k++) {
    const f = f0[k] || 0;
    let semi = last == null ? (mode === 'diva' ? 5 : 0) : last;
    if (f) {
      const m = hzMidi(f);
      semi = mode === 'harm' ? scaleUp(T[k], 2) - m : mode === 'diva' ? scaleUp(T[k], 3) - m : (cs += ((T[k] - m) * pull - cs) * glide);
    } else if (amt < 100) semi = cs *= 0.8;
    const r = Math.round(semi * 50) / 50;
    if (last == null || Math.abs(r - last) >= 0.02) {
      plan.push([k * 0.01, r]);
      last = r;
    }
  }
  /* v2.138 timed, like KEY FIX since v1.882: without it only the last entry of the plan was kept, so HARMONY, DIVA and TO HOOK moved the
     whole take by one amount instead of note by note */
  ssRender([buf.getChannelData(0)], buf.sampleRate, 1, voxLead(plan), true, true)
    .then(b => {
      if (v[ck] === e) e.b = b;
    })
    .catch(quiet);
  return null;
}
/* v1.139 CHOPS: the take cut at its syllables and played back as a house chop riff on the 16ths */
const CHOP_RIFF = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0];
function voxOnsets(buf) {
  if (buf._on) return buf._on;
  const d = buf.getChannelData(0),
    sr = buf.sampleRate,
    hop = Math.round(sr * 0.01),
    E = [];
  for (let i = 0; i + hop <= d.length; i += hop) {
    let e = 0;
    for (let j = 0; j < hop; j++) e += d[i + j] * d[i + j];
    E.push(Math.sqrt(e / hop));
  }
  const mx = Math.max(...E, 1e-6),
    on = [];
  for (let k = 2; k < E.length; k++)
    if (E[k] > mx * 0.18 && E[k] > E[k - 2] * 1.8 && (!on.length || k * 0.01 - on[on.length - 1] > 0.12)) on.push(k * 0.01);
  if (!on.length) on.push(0);
  return (buf._on = on);
}
/* maxHz: 500 for singing; HUM IT asks for 1000 (v1.311: a hook hummed above C5 was read an octave low) */
/* fine (HUM IT, v2.102): the pitch between two samples (a lag is a whole sample: up to 40 cents a step up high) and only real peaks:
   room rumble has none and used to read as one very high note. The tuners keep the reading they were made with */
/* v2.138 a sung take, for every sound that follows the voice (tune, harmony, diva, choir, talkbox): up to 1100 Hz (C6), read between
   the samples. They read to 500 Hz: a head voice came out an octave low, and up high each note was up to 40 cents off */
const voxF0 = buf => voxPitch(buf, 1100, true);
function voxPitch(buf, maxHz, fine) {
  const ck = '_f0' + (fine ? 'x' : '') + (maxHz || 500);
  if (buf[ck]) return buf[ck];
  const sr = buf.sampleRate,
    d = buf.getChannelData(0),
    ds = 2,
    x = [];
  for (let i = 0; i < d.length; i += ds) x.push(d[i]);
  const r = sr / ds,
    hop = Math.round(r * 0.01),
    W = Math.round(r * 0.04),
    lo = Math.floor(r / (maxHz || 500)),
    hi = Math.ceil(r / 70),
    out = [];
  for (let s = 0; s + W + hi < x.length; s += hop) {
    let e = 0;
    for (let i = 0; i < W; i++) e += x[s + i] * x[s + i];
    if (e / W < 1e-5) {
      out.push(0);
      continue;
    }
    let best = 0,
      bl = 0;
    const V = [];
    for (let l = lo; l <= hi; l++) {
      let c = 0,
        n1 = 0,
        n2 = 0;
      for (let i = 0; i < W; i += 2) {
        c += x[s + i] * x[s + i + l];
        n1 += x[s + i] * x[s + i];
        n2 += x[s + i + l] * x[s + i + l];
      }
      const v = c / Math.sqrt(n1 * n2 + 1e-12);
      V[l] = v;
      if (v > best) {
        best = v;
        bl = l;
      }
    }
    /* v1.016 the shortest period that fits almost as well wins: two or three periods fit a steady note just as well, which read as an octave or a twelfth too low */
    for (let l = lo + 1; l < bl; l++)
      if (V[l] >= best * 0.9 && V[l] >= V[l - 1] && V[l] >= (V[l + 1] ?? 0)) {
        bl = l;
        break;
      }
    if (fine) {
      best = 0;
      for (let l = lo + 1; l < hi; l++) if (V[l] > best && V[l] >= V[l - 1] && V[l] >= V[l + 1]) best = V[l];
      bl = 0;
      for (let l = lo + 1; l < hi && !bl; l++) if (V[l] >= best * 0.9 && V[l] >= V[l - 1] && V[l] >= V[l + 1]) bl = l;
      if (bl && best > 0.55) {
        const a = V[bl - 1],
          b = V[bl],
          c = V[bl + 1],
          k = a - 2 * b + c;
        bl += k < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / k)) : 0;
      } else best = 0;
    }
    out.push(best > 0.55 ? r / bl : 0);
  }
  for (let i = 1; i < out.length - 1; i++) {
    if (out[i] && out[i - 1] && out[i + 1]) {
      const a = [out[i - 1], out[i], out[i + 1]].sort((p, q) => p - q);
      out[i] = a[1];
    }
  }
  return (buf[ck] = out);
}
const hzMidi = f => 69 + 12 * Math.log2(f / 440),
  midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
function snapScale(m) {
  const pcs = SCALE.map(s => (S.key + s) % 12);
  let best = Math.round(m),
    bd = 99;
  for (let k = Math.floor(m) - 2; k <= Math.ceil(m) + 2; k++) {
    if (!pcs.includes(((k % 12) + 12) % 12)) continue;
    const dd = Math.abs(k - m);
    if (dd < bd) {
      bd = dd;
      best = k;
    }
  }
  return best;
}
/* soft = KEY FIX: the pitch is nudged most of the way to the nearest note of the key and glides there, so it stays a human voice (the full AUTO-TUNE jumps) */
/* the quick tune if it is ready; otherwise it is made when the phone is idle and the take plays untouched this time */
function voxTunedSoon(v, soft) {
  const ck = soft ? 'bufF' : 'bufT';
  if (v[ck] && v[ck]._src === v.buf && (!soft || v[ck]._amt === (voxTn(v) || 50))) return v[ck];
  const qk = '_q' + ck;
  if (!v[qk]) {
    v[qk] = 1;
    heavyRun(() => {
      v[qk] = 0;
      try {
        if (v.buf) voxTuned(v, soft);
      } catch (e) {
        quiet(e);
      }
    });
  }
  return v.buf;
}
function voxTuned(v, soft) {
  const buf = v.buf,
    ck = soft ? 'bufF' : 'bufT';
  const amt = soft ? voxTn(v) || 50 : 100,
    { pull, glide } = voxTnCurve(amt);
  if (v[ck] && v[ck]._src === buf && (!soft || v[ck]._amt === amt)) return v[ck];
  let cs = 0;
  const sr = buf.sampleRate,
    d = buf.getChannelData(0),
    f0 = voxF0(buf),
    hop = Math.round(sr * 0.01),
    G2 = Math.round(sr * 0.04),
    out = new Float32Array(d.length + G2),
    norm = new Float32Array(d.length + G2);
  for (let k = 0; k * hop < d.length; k++) {
    const c = k * hop,
      f = f0[k] || 0;
    let ratio = 1;
    if (f) {
      const m = hzMidi(f);
      if (soft) {
        cs += ((snapScale(m) - m) * pull - cs) * glide;
        ratio = Math.pow(2, cs / 12);
      } else ratio = Math.pow(2, (snapScale(m) - m) / 12);
    } else if (soft) cs *= 0.8;
    for (let i = 0; i < G2; i++) {
      const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / G2),
        pos = c + (i - G2 / 2) * ratio;
      const p0 = Math.floor(pos);
      if (p0 < 0 || p0 + 1 >= d.length) continue;
      const fr = pos - p0,
        val = d[p0] * (1 - fr) + d[p0 + 1] * fr,
        o = c - G2 / 2 + i;
      if (o < 0 || o >= out.length) continue;
      out[o] += val * w;
      norm[o] += w;
    }
  }
  const b = ctx.createBuffer(1, d.length, sr),
    o = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) o[i] = norm[i] > 1e-3 ? out[i] / norm[i] : 0;
  b._src = buf;
  b._amt = amt;
  v[ck] = b;
  return b;
}
/* the band vocoder: mod = your voice, car = the synth; returns the node to send your voice into */
/* v1.0 vocoder: 16 evenly spaced bands with steep (two-stage) filters on both the voice and the synth, a smooth but quick level follower per band,
   and a lift of the voice's top end first so consonants cut through. Your voice shapes the synth; the synth gives the notes. */
const TALK_G = 2.9;
function vocode(dest, t, dur, carrier, nb, gain, o) {
  o = o || {};
  const lo = o.lo || 110,
    hi = o.hi || 7600,
    r = Math.pow(hi / lo, 1 / nb),
    Q = 1 / (Math.sqrt(r) - 1 / Math.sqrt(r)),
    inp = G(1),
    pre = BQ('highshelf', 2400, 0.7),
    out = G(gain);
  pre.gain.value = 9;
  inp.connect(pre);
  out.connect(dest);
  const abs = ctx.createWaveShaper(),
    c = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) c[i] = Math.abs(i / 512 - 1);
  abs.curve = c;
  for (let k = 0; k < nb; k++) {
    const f = lo * Math.pow(r, k + 0.5),
      m1 = BQ('bandpass', f, Q),
      m2 = BQ('bandpass', f, Q),
      c1 = BQ('bandpass', f, Q),
      c2 = BQ('bandpass', f, Q),
      ab = ctx.createWaveShaper(),
      l1 = BQ('lowpass', 38, 0.6),
      l2 = BQ('lowpass', 38, 0.6),
      eg = G(o.env || 6),
      vca = G(0);
    ab.curve = c;
    pre.connect(m1).connect(m2).connect(ab).connect(l1).connect(l2).connect(eg).connect(vca.gain);
    carrier.connect(c1).connect(c2).connect(vca).connect(out);
  }
  return inp;
}
function voxCarrier(v, t, dur, talk) {
  const end = t + dur + 0.3,
    mix = G(talk ? 0.5 : 0.32);
  if (talk) {
    /* v1.0 fatter talkbox synth: two detuned saws, a square an octave down, lightly driven */ const f0 = voxF0(v.buf),
      rate = Math.pow(2, (v.tune || 0) / 12),
      o = osc('sawtooth', 220, t),
      o3 = osc('sawtooth', 220, t),
      o2 = osc('square', 110, t),
      g2 = G(0.3),
      sh = ctx.createWaveShaper(),
      dg = G(1.6);
    o3.detune.value = 9;
    o.detune.value = -6;
    {
      const c = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) {
        const x = i / 512 - 1;
        c[i] = Math.tanh(1.8 * x);
      }
      sh.curve = c;
    }
    o.connect(dg);
    o3.connect(dg);
    o2.connect(g2).connect(dg);
    dg.connect(sh).connect(mix);
    let last = pcNear(S.key, 57);
    f0.forEach((f, k) => {
      const at = t + (k * 0.01) / rate;
      if (at > end) return;
      let m = last;
      if (f) {
        m = snapScale(hzMidi(f * rate));
        last = m;
      }
      o.frequency.setTargetAtTime(midiHz(m), at, 0.008);
      o3.frequency.setTargetAtTime(midiHz(m), at, 0.008);
      o2.frequency.setTargetAtTime(midiHz(m) / 2, at, 0.008);
    });
    [o, o2, o3].forEach(x => {
      x.start(t);
      x.stop(end);
    });
  } else {
    /* the synth plays the song's chords and moves with them bar by bar */ const b0 = Math.floor((S.vstep || 0) / 16),
      bl = (4 * 60) / S.bpm,
      nts = k => {
        const ci = slotAt(b0 + k) ?? S.slots[0];
        return chordNotes(ci, 48).concat(chordNotes(ci, 60)).slice(0, 8);
      };
    const first = nts(0);
    first.forEach((m, j) => {
      const o = osc('sawtooth', midiHz(m), t);
      o.detune.value = j % 2 ? 7 : -7;
      for (let k = 1; t + k * bl < end; k++) {
        const nm = nts(k)[j];
        if (nm != null) o.frequency.setValueAtTime(midiHz(nm), t + k * bl);
      }
      o.connect(mix);
      o.start(t);
      o.stop(end);
    });
    const nz = ctx.createBufferSource(),
      n = ctx.sampleRate,
      nbuf = ctx.createBuffer(1, n, n),
      nd = nbuf.getChannelData(0);
    for (let i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1;
    nz.buffer = nbuf;
    nz.loop = true;
    const hp = BQ('highpass', 5000, 0.7),
      ng = G(0.08);
    nz.connect(hp).connect(ng).connect(mix);
    nz.start(t);
    nz.stop(end);
  }
  return mix;
}

/* TRIM a vocal (rebuilt 2026-12-22, Wim: "really hard to select the beginning or end. It kind of does random things").
   The old screen moved the nearest line to wherever the finger landed, and never let go when Android cancelled the
   touch. Now a drag moves a line BY the finger's travel, never TO it: the whole take on top with two handles, and a
   close-up of each cut under it (0.6 s wide, so a finger's width is about a twentieth of a second) with nudge buttons.
   Letting go plays the cut you just moved. */
const TRIM_ZOOM = 0.6;
function voxTrimSheet(i) {
  const v = S.vox[i];
  if (!v || !v.buf) {
    sgtSay('Record or load a vocal first.');
    return;
  }
  ensureAudio();
  const buf = v.bufOrig || v.buf,
    sr = buf.sampleRate,
    n = buf.length,
    A = buf.getChannelData(0),
    minL = Math.min(n, Math.round(sr * 0.05));
  const V = { s: v.trim ? v.trim[0] : 0, e: v.trim ? v.trim[1] : n };
  let pv = null,
    pvAt = null,
    raf = 0;
  const stopPv = () => {
    cancelAnimationFrame(raf);
    pvAt = null;
    if (pv) {
      pv.onended = null;
      try {
        pv.stop();
      } catch (e) {
        quiet(e);
      }
      pv = null;
    }
  };
  /* one line moves, the other never does */
  const put = (w, k) => {
    k = Math.round(k);
    if (w === 's') V.s = Math.max(0, Math.min(k, V.e - minL));
    else V.e = Math.min(n, Math.max(k, V.s + minL));
  };
  const cut = (from, to) => {
    const len = to - from,
      o = ctx.createBuffer(1, len, sr),
      d = o.getChannelData(0),
      f = Math.min(len >> 2, Math.round(sr * 0.006));
    d.set(A.subarray(from, to));
    for (let k = 0; k < f; k++) {
      d[k] *= k / f;
      d[len - 1 - k] *= k / f;
    }
    return o;
  };
  sheet(b => {
    const mk = cls => {
        const c = el('canvas', 'trimcv ' + cls);
        return c;
      },
      all = mk('trimall'),
      zs = mk('trimz'),
      ze = mk('trimz'),
      info = el('p', 'val'),
      fit = c => {
        const r = c.getBoundingClientRect(),
          d = Math.min(2, devicePixelRatio || 1),
          w = Math.max(1, Math.round(r.width * d)),
          h = Math.max(1, Math.round(r.height * d));
        if (c.width !== w) c.width = w;
        if (c.height !== h) c.height = h;
        return d;
      };
    /* the take between two sample positions; outside the cut it is dark, outside the take it is empty */
    const wave = (c, k0, k1) => {
      const d = fit(c),
        g = c.getContext('2d'),
        w = c.width,
        h = c.height,
        X = k => ((k - k0) / (k1 - k0)) * w;
      g.fillStyle = '#261a1f';
      g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x++) {
        const a = Math.floor(k0 + (x / w) * (k1 - k0)),
          z = Math.max(a + 1, Math.floor(k0 + ((x + 1) / w) * (k1 - k0)));
        if (z <= 0 || a >= n) continue;
        let m = 0;
        for (let k = Math.max(0, a); k < Math.min(n, z); k += Math.max(1, (z - a) >> 6)) m = Math.max(m, Math.abs(A[k]));
        const hh = Math.min(h, m * h * 1.1);
        g.fillStyle = a >= V.s && a < V.e ? COL.vox : 'rgba(243,230,208,.25)';
        g.fillRect(x, h / 2 - hh / 2, 1, Math.max(1, hh));
      }
      if (pvAt != null) {
        g.fillStyle = '#f3e6d0';
        g.fillRect(X(pvAt) - d / 2, 0, 1.5 * d, h);
      }
      return { g, d, w, h, X };
    };
    const draw = () => {
      const { g, d, w, h, X } = wave(all, 0, n);
      [
        ['s', V.s, 'START'],
        ['e', V.e, 'END']
      ].forEach(([q, k, l]) => {
        /* the handle: a gold tab hanging inside the cut, START at the top, END at the bottom, so they never cover each other */
        const tw = 46 * d,
          th = 24 * d,
          x = q === 's' ? Math.min(X(k), w - tw) : Math.max(X(k) - tw, 0),
          y = q === 's' ? 0 : h - th;
        g.fillStyle = '#e9b949';
        g.fillRect(Math.max(0, Math.min(w - 2 * d, X(k) - d)), 0, 2 * d, h);
        g.fillRect(x, y, tw, th);
        g.fillStyle = '#261a1f';
        g.font = `700 ${13 * d}px 'Barlow Condensed',sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(l, x + tw / 2, y + th / 2);
      });
      const half = (TRIM_ZOOM / 2) * sr;
      [
        [zs, V.s],
        [ze, V.e]
      ].forEach(([c, k]) => {
        const z = wave(c, k - half, k + half);
        z.g.fillStyle = '#e9b949';
        z.g.fillRect(z.w / 2 - z.d, 0, 2 * z.d, z.h);
      });
      info.textContent = 'Starts at ' + (V.s / sr).toFixed(2) + ' s · ' + ((V.e - V.s) / sr).toFixed(2) + ' s long';
    };
    const pb = btn('▶ PLAY', () => (pv ? (stopPv(), pbt(), draw()) : play(V.s, V.e)), 'trimplay'),
      pbt = () => (pb.textContent = pv ? '■ STOP' : '▶ PLAY');
    const play = (from, to) => {
      stopPv();
      const s2 = ctx.createBufferSource(),
        t0 = ctx.currentTime;
      s2.buffer = cut(from, to);
      s2.connect(M.vox);
      s2.onended = () => {
        stopPv();
        pbt();
        draw();
      };
      s2.start();
      pv = s2;
      pbt();
      const tick = () => {
        if (!pv) return;
        if (!all.isConnected) return stopPv(); /* the sheet was closed under the preview */
        pvAt = Math.min(to, from + (ctx.currentTime - t0) * sr);
        draw();
        raf = requestAnimationFrame(tick);
      };
      tick();
    };
    /* what you moved is what you hear: the first 1.2 s from START, or the last 1.2 s into END */
    const hear = q => {
      const L = Math.round(1.2 * sr);
      if (q === 's') play(V.s, Math.min(V.e, V.s + L));
      else play(Math.max(V.s, V.e - L), V.e);
    };
    const grab = (c, which, span, dir) => {
      let g0 = null;
      c.addEventListener('pointerdown', e => {
        if (g0) return; /* a second finger does not take over */
        e.preventDefault();
        const r = c.getBoundingClientRect(),
          q = which(e.clientX - r.left, e.clientY - r.top, r);
        if (!q) return;
        stopPv();
        pbt();
        g0 = { id: e.pointerId, q, x: e.clientX, k: q === 's' ? V.s : V.e, per: span() / r.width, moved: false };
        try {
          c.setPointerCapture(e.pointerId);
        } catch (x) {
          quiet(x);
        }
      });
      c.addEventListener('pointermove', e => {
        if (!g0 || e.pointerId !== g0.id) return;
        g0.moved = true;
        put(g0.q, g0.k + dir * (e.clientX - g0.x) * g0.per);
        draw();
      });
      const up = e => {
        if (!g0 || e.pointerId !== g0.id) return;
        const { q, moved } = g0;
        g0 = null;
        if (moved && e.type === 'pointerup') hear(q);
      };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => c.addEventListener(t, up));
    };
    /* on the whole take: the line within a thumb's reach (32 px); between two close lines the half you touch decides
       (START's tab is at the top, END's at the bottom). Anywhere else nothing moves */
    grab(
      all,
      (x, y, r) => {
        const tab = 46,
          ds = Math.min(Math.abs(x - (V.s / n) * r.width), Math.abs(x - (V.s / n) * r.width - tab / 2)),
          de = Math.min(Math.abs(x - (V.e / n) * r.width), Math.abs(x - (V.e / n) * r.width + tab / 2)),
          okS = ds <= 32,
          okE = de <= 32;
        return okS && okE ? (y < r.height / 2 ? 's' : 'e') : okS ? 's' : okE ? 'e' : null;
      },
      () => n,
      1
    );
    /* the close-ups: the line stays in the middle, you pull the sound past it */
    grab(zs, () => 's', () => TRIM_ZOOM * sr, -1);
    grab(ze, () => 'e', () => TRIM_ZOOM * sr, -1);
    const pane = (q, c, l) => {
      const p = el('div', 'trimpane'),
        nd = (t, dir) => {
          const x = btn(t, () => {
            put(q, (q === 's' ? V.s : V.e) + dir * 0.02 * sr);
            hear(q);
          });
          x.setAttribute('aria-label', l + (dir < 0 ? ' earlier' : ' later'));
          return x;
        };
      p.append(el('b', '', l), c, row(nd('◀', -1), nd('▶', 1)));
      return p;
    };
    const zr = el('div', 'trimzs');
    zr.append(pane('s', zs, 'START'), pane('e', ze, 'END'));
    b.append(
      el('h3', '', 'TRIM VOCAL ' + (i + 1)),
      el('p', '', 'Drag START or END. Fine-tune in the close-ups: pull the sound past the gold line.'),
      all,
      info,
      zr,
      pb,
      row(
        btn('WHOLE TAKE', () => {
          stopPv();
          pbt();
          V.s = 0;
          V.e = n;
          draw();
        }),
        btn('CANCEL', () => {
          stopPv();
          voxSheet(i, 'get');
        }),
        btn(
          'KEEP',
          () => {
            stopPv();
            if (!v.bufOrig) v.bufOrig = v.buf;
            if (V.s === 0 && V.e === n) {
              v.buf = v.bufOrig;
              v.bufOrig = null;
              v.trim = null;
            } else {
              v.buf = autoLoud(cut(V.s, V.e));
              v.trim = [V.s, V.e];
            }
            v.bufR = null;
            v.bufT = null;
            saveSoon();
            voxSheet(i, 'get');
          },
          'gold'
        )
      )
    );
    requestAnimationFrame(draw); /* the canvases have their size once the sheet is up */
  });
}

/* ---------- v1.0 vocal effects you switch on and combine: FILTER, PHASER, DOUBLE (inline) and SWELL (a reverse reverb that rises into the vocal) ---------- */
function vfx(v, t, dur, dest) {
  let d = dest;
  if (v.vfilt) {
    const f = BQ('lowpass', 380, 2.2);
    f.frequency.setValueAtTime(380, t);
    f.frequency.exponentialRampToValueAtTime(15000, t + Math.max(0.4, dur * 0.9));
    f.connect(d);
    d = f;
  }
  if (v.phas) {
    const pin = G(1),
      out = G(1),
      dry = G(0.62),
      wet = G(0.62),
      lfo = osc('sine', S.bpm / 240, t),
      lg = G(900);
    let n = pin;
    const aps = [0, 1, 2, 3].map(() => BQ('allpass', 1200, 0.7));
    aps.forEach(a => {
      n = n.connect(a);
      lfo.connect(lg);
      lg.connect(a.frequency);
    });
    pin.connect(dry).connect(out);
    n.connect(wet).connect(out);
    out.connect(d);
    lfo.start(t);
    lfo.stop(t + dur + 0.5);
    d = pin;
  }
  if (v.dbl && ctx.createStereoPanner) {
    const pin = G(1),
      pl = ctx.createStereoPanner(),
      pr = ctx.createStereoPanner(),
      dl = ctx.createDelay(0.1),
      l = osc('sine', 0.31, t),
      lg = G(0.0016),
      gd = G(0.75);
    pl.pan.value = -0.3;
    pr.pan.value = 0.4;
    dl.delayTime.value = 0.024;
    l.connect(lg).connect(dl.delayTime);
    pin.connect(pl).connect(d);
    pin.connect(dl).connect(gd).connect(pr).connect(d);
    l.start(t);
    l.stop(t + dur + 0.5);
    d = pin;
  }
  return d;
}
/* SWELL: reverb of the vocal's first moment, played backwards so it rises into the line. Made once per vocal, then cached */
function swellPrep(v) {
  const BUF = v.buf;
  if (!BUF) return null;
  if (v._sw && v._sw.src === BUF) return v._sw.buf;
  if (v._swP && v._swP.src === BUF) return null;
  const sr = BUF.sampleRate,
    head = Math.min(BUF.length, Math.round(sr * 0.7)),
    tail = 2.2,
    oc = new OfflineAudioContext(2, Math.round(sr * (head / sr + tail)), sr),
    src = oc.createBufferSource(),
    cv = oc.createConvolver(),
    ir = oc.createBuffer(2, Math.round(sr * tail), sr);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp((-i / sr) * 2.6);
  }
  const hb = oc.createBuffer(1, head, sr);
  hb.getChannelData(0).set(BUF.getChannelData(0).subarray(0, head));
  src.buffer = hb;
  cv.buffer = ir;
  src.connect(cv).connect(oc.destination);
  src.start();
  v._swP = { src: BUF };
  oc.startRendering()
    .then(r => {
      const L = Math.min(r.length, Math.round(sr * 1.6)),
        o = ctx.createBuffer(2, L, sr);
      let pk = 0;
      for (let c = 0; c < 2; c++) {
        const a = r.getChannelData(c),
          b = o.getChannelData(c);
        for (let i = 0; i < L; i++) {
          b[i] = a[L - 1 - i];
          pk = Math.max(pk, Math.abs(b[i]));
        }
      }
      const g = pk > 1e-4 ? 0.45 / pk : 1;
      for (let c = 0; c < 2; c++) {
        const b = o.getChannelData(c);
        for (let i = 0; i < L; i++) b[i] *= g * Math.min(1, i / (L * 0.6));
      }
      v._sw = { src: BUF, buf: o };
    })
    .catch(() => {});
  return null;
}
/* play the swell so it ends exactly where the vocal starts */
function playSwell(v, tEnd) {
  const b = swellPrep(v);
  if (!b || !ctx) return;
  const now = ctx.currentTime,
    st = tEnd - b.duration,
    s = ctx.createBufferSource();
  s.buffer = b;
  s.connect(M.vox);
  if (st >= now) s.start(st);
  else if (tEnd - now > 0.05) s.start(now, now - st);
}
/* preview a vocal with its swell in front of it */
function voxPreview(i) {
  const v = S.vox[i];
  if (!v || !v.buf) return;
  const now = ctx.currentTime + 0.05;
  if (v.swell) {
    const b = swellPrep(v);
    if (b) {
      playSwell(v, now + b.duration);
      playVox(i, now + b.duration);
      return;
    }
  }
  playVox(i, now);
}

/* ---------- BIG MIC (2026-12-18): a phone take coloured like a large-diaphragm condenser ----------
   Wim asked how to make the phone's MEMS mic sound like a large-diaphragm studio condenser on vocals.
   The record-time STUDIO cleanup (44b-studio.js) already removes noise and room, balances the tone
   towards a studio vocal and compresses twice; BIG MIC adds the condenser's CHARACTER at playback,
   non-destructively (the stored take is never touched):
     body      low shelf +2.5 dB at 160 Hz (the proximity effect of singing close to a big capsule)
     box       -1.5 dB at 350 Hz (the small-capsule boxiness)
     presence  a broad +2 dB lift around 4.5 kHz
     sibilance -1.5 dB at 7.5 kHz (presence and air stack up there: a static de-ess)
     air       high shelf +3 dB from 11 kHz
     colour    a gentle asymmetric soft clip (even harmonics, like the transformer/tube stage)
     glue      a light compressor (2.5:1, slow attack), then a measured make-up gain
   Make-up: BIGMIC_MAKEUP is measured, not guessed — the chain is RMS-matched to the plain take on
   a sung "ah" (harmonics through four formants) at 110, 150, 200 and 260 Hz, at autoLoud's level (-16 dBFS over the sung part) in headless Chrome, so
   an A/B is never won by loudness. The Web Audio compressor adds its own fixed make-up, so the match
   holds at that level; a quieter passage comes out a little louder, as a compressor should.
   What it cannot do: the cardioid's rejection of the room, or the big capsule's low self-noise.
   ON by default for takes from your own mic (v.mic === 'big', set by the recorders); a dug or loaded
   vocal stays as it is (no v.mic) unless you switch BIG MIC on in FINE TUNE; v.mic === 'phone' is off.
   Vocoder and talkbox skip it (only the carrier is heard there).
   BIGMIC_AB is the TODAY item's override (null = each pad's own setting); tnResetAB clears it. */
let BIGMIC_AB = null;
const BIGMIC_MAKEUP = 0.73; /* measured: -0.6..+0.7 dB from the plain take for voices at 110-260 Hz */
function bigMicOn(v) {
  if (v.fx === 'vocoder' || v.fx === 'talkbox') return false;
  if (BIGMIC_AB !== null) return BIGMIC_AB;
  return v.mic === 'big';
}
/* the chain on any context (the app's ctx, or an OfflineAudioContext for the measurement): input → output node */
function bigMicChain(ac, input) {
  const bq = (type, f, q, g) => {
    const b = ac.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    b.gain.value = g || 0;
    return b;
  };
  const sh = ac.createWaveShaper(),
    c = new Float32Array(2048),
    k = 1.2,
    off = 0.12,
    nrm = Math.tanh(k * (1 + off)) - Math.tanh(k * off);
  for (let i = 0; i < c.length; i++) {
    const x = (i / (c.length - 1)) * 2 - 1;
    c[i] = (Math.tanh(k * (x + off)) - Math.tanh(k * off)) / nrm;
  }
  sh.curve = c;
  sh.oversample = '2x';
  const cp = ac.createDynamicsCompressor();
  cp.threshold.value = -18;
  cp.ratio.value = 2.5;
  cp.attack.value = 0.01;
  cp.release.value = 0.12;
  cp.knee.value = 8;
  const mk = ac.createGain();
  mk.gain.value = BIGMIC_MAKEUP;
  let n = input;
  [
    bq('highpass', 75, 0.7),
    bq('lowshelf', 160, 0.7, 2.5),
    bq('peaking', 350, 1, -1.5),
    bq('peaking', 4500, 0.6, 2),
    bq('peaking', 7500, 3, -1.5),
    bq('highshelf', 11000, 0.7, 3),
    sh,
    cp,
    mk
  ].forEach(x => (n = n.connect(x)));
  return n;
}
