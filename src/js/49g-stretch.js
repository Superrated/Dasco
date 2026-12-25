/* ---------- v1.111 STRETCH: clean pitch and tempo changes with Signalsmith Stretch (src/vendor, MIT) ----------
   The loop and the vocals used to change pitch by playing faster or slower (a chipmunk voice, smeared hits). Now a corrected copy is rendered
   once, offline, in a fraction of a second: the right tempo AND the right key, with the hits on time. Until it is ready the old way plays,
   so nothing waits or goes silent. One render at a time; the results are cached on the loop or the take. */
let ssBusy = Promise.resolve();
const ssOk = () => typeof window.SignalsmithStretch === 'function' && !!window.OfflineAudioContext && !!window.AudioWorkletNode;
/* chans: Float32Arrays (one per channel), ratio: output length / input length, plan: [[outputSeconds, semitones], ...] in time order
   (one entry = a fixed shift), formant: keep a voice's character when its pitch moves */
function ssRender(chans, sr, ratio, plan, formant, timed) {
  const job = async () => {
    const inLen = chans[0].length,
      outLen = Math.max(1, Math.round(inLen * ratio)),
      oc = new OfflineAudioContext(2, outLen + Math.round(sr * 0.25), sr),
      node = await window.SignalsmithStretch(oc);
    node.connect(oc.destination);
    await node.addBuffers(chans.length > 1 ? [chans[0], chans[1]] : [chans[0], chans[0]]);
    const P = plan && plan.length ? plan : [[0, 0]];
    await node.schedule({ output: 0, input: 0, rate: 1 / ratio, semitones: P[0][1], formantCompensation: !!formant, active: true });
    /* v1.830 queued entries do not survive: the vendor drops the earlier ones, so only the last shift is heard. A `timed` caller
       pauses the render at each change instead: CHOIR, the booth's tune, and KEY FIX / TUNE (KEYFIX_OLD restores their queued
       behaviour). HARMONY and DIVA (voxSSMode) still queue, as they did. */
    if (timed) {
      let at = 0;
      for (let i = 1; i < P.length; i++) {
        const q = Math.floor((P[i][0] * sr) / 128);
        if (q <= at || (q * 128) / sr >= (outLen + sr * 0.25) / sr - 0.01) continue;
        at = q;
        const time = (q * 128) / sr;
        oc.suspend(time)
          .then(() => node.schedule({ outputTime: time, input: time / ratio, rate: 1 / ratio, semitones: P[i][1], active: true }))
          .then(() => oc.resume())
          .catch(quiet);
      }
    } else for (let i = 1; i < P.length; i++) await node.schedule({ output: P[i][0], input: P[i][0] / ratio, rate: 1 / ratio, semitones: P[i][1] });
    const out = await oc.startRendering(),
      b = new AudioBuffer({ numberOfChannels: chans.length > 1 ? 2 : 1, length: outLen, sampleRate: sr });
    for (let c = 0; c < b.numberOfChannels; c++) b.getChannelData(c).set(out.getChannelData(c).subarray(0, outLen));
    return b;
  };
  const p = ssBusy.then(job, job);
  ssBusy = p.catch(() => null);
  return p;
}

/* ---------- SAMPLE IT: KEEP PITCH loops in the groove's key, stretched to the groove's tempo ---------- */
function smpSSGet(rev, semi) {
  if (!SMP || !ssOk()) return null;
  /* v2.095 VINYL SPEED with a PITCH (or an old groove's IN KEY) on it: rendered too, the turntable's own pitch included. It used to be played in quarter-note
     pieces at another speed, and the hits inside each piece came early or late (up to 90 ms) */
  if (!smpKeep() && Math.abs(semi) < 0.05) return null;
  const src = SMP.buf,
    want = smpSpan(),
    sm = Math.round((semi + (smpKeep() ? 0 : 12 * Math.log2(src.duration / want))) * 20) / 20 /* 5 cents (was a quarter semitone): the tuning pull of FIT TO THE CHORDS is in 10-cent steps */,
    key = want.toFixed(3) + '|' + sm;
  if (!SMP.ss || SMP.ss.src !== src) SMP.ss = { src, m: new Map() };
  const hit = SMP.ss.m.get(key);
  if (hit && hit.buf) {
    /* v1.193 the reversed copy is made only when a reverse chop first asks for it (was: for every render) */
    if (rev && !hit.rev) {
      const b = hit.buf,
        r = new AudioBuffer({ numberOfChannels: b.numberOfChannels, length: b.length, sampleRate: b.sampleRate });
      for (let c = 0; c < b.numberOfChannels; c++) r.getChannelData(c).set(b.getChannelData(c).slice().reverse());
      hit.rev = r;
    }
    return rev ? hit.rev : hit.buf;
  }
  if (!hit) {
    if (SMP.ss.m.size > 10) SMP.ss.m.delete(SMP.ss.m.keys().next().value);
    const e = {},
      own = SMP; /* with a loop per pattern the other one can be in place when this render lands */
    SMP.ss.m.set(key, e);
    const chans = [src.getChannelData(0), src.numberOfChannels > 1 ? src.getChannelData(1) : src.getChannelData(0)];
    ssRender(chans, src.sampleRate, want / src.duration, [[0, sm]], false)
      .then(b => {
        if (!own.ss || own.ss.src !== src) return;
        e.buf = b;
      })
      .catch(err => {
        quiet(err);
        e.fail = 1;
      });
  }
  return null;
}
/* get the shifts the loop will need ready before they play: the key match, and each FLIP chop's own shift */
function smpSSWarm() {
  try {
    if (!SMP || !smpKeep()) return;
    const base = smpSemi();
    smpSSGet(false, base);
    /* v1.147 the KEY UP shift too, ready before the peak needs it */
    if (!S.keyLift) smpSSGet(false, base + 2);
    else smpSSGet(false, base - 2);
    if (typeof flipSemi === 'function' && chopNow() && CHOPS[chopIdx()][0] === 'flip')
      for (let s = 0; s < 32; s += 2) smpSSGet(false, base + flipSemi(s));
  } catch (e) {
    quiet(e);
  }
}

/* ---------- VOCALS: KEY FIX and TUNE keep the voice's own character ---------- */
/* the same per-10 ms corrections as voxTuned, sent as a pitch plan; formant compensation keeps the vowels where they were */
/* TUNE AMOUNT (v2.147, Wim: "yes you do that"): one dial from your own voice to robot. 0 = off, 50 pulls like the old GENTLE, 100 like the
   old HARD. Two things move together: how far a note is pulled, and how fast it gets there */
const voxTn = v => (!v ? 0 : v.fx === 'tune' ? Math.max(90, v.tn == null ? 90 : v.tn) : v.fx === 'hook' ? (v.tn == null ? 80 : v.tn) : v.fix ? (v.tn == null ? 50 : v.tn) : 0);
/* the corrections go in this much earlier (s): the stretcher works in long blocks, so a shift is heard a good while after its moment, and the
   voice had moved on: HARD made a vibrato wobblier than it was sung. Measured on test tones and a real singer (2026-12-24): from 15 / 11 cents
   off a note on average to 3.5 / 3, best at 33 ms, worse on both sides */
const VOX_LEAD = 0.033,
  voxLead = plan => plan.map(([t, s], i) => [i ? Math.max(0.003, t - VOX_LEAD) : 0, s]);
const voxTnCurve = a =>
  a <= 50 ? { pull: (0.75 * a) / 50, glide: 0.12 + (0.18 * a) / 50 } : a >= 80 ? { pull: 1, glide: 1 } : { pull: 0.75 + (0.25 * (a - 50)) / 30, glide: 0.3 * Math.pow(1 / 0.3, (a - 50) / 30) };
/* hook = snap to the hook's notes instead of the key */
function voxTnSet(v, a, hook) {
  a = Math.max(0, Math.min(100, Math.round(a)));
  if (hook != null) v.tnH = !!hook;
  v.tn = a;
  v.fix = a > 0;
  v.fx = !a ? 'none' : v.tnH ? 'hook' : a >= 90 ? 'tune' : 'none';
  v._bufLock = null;
}
const voxTnName = a => (!a ? 'OFF' : a < 35 ? 'A TOUCH' : a <= 65 ? 'NATURAL' : a < 90 ? 'TIGHT' : a < 100 ? 'ROBOT' : 'WILD');
/* get the right render going; cb once it is there (or after 6 s) */
function voxTnWarm(v, cb) {
  const src = v.buf,
    a = voxTn(v),
    ck = v.fx === 'hook' ? 'ss_hook' : v.fx === 'tune' ? 'ssT' : 'ssF',
    ask = () => (v.fx === 'hook' ? voxSSMode(v, 'hook') : v.fx === 'tune' ? voxSSGet(v) : a ? voxSSGet(v, true) : 1);
  if (a >= 90) {
    /* the robot is made here and now: a fraction of a second, no stretcher */
    setTimeout(() => {
      if (v.buf !== src || voxTn(v) !== a) return;
      voxRobot(v);
      v._bufLock = null;
      cb && cb();
    }, 20);
    return;
  }
  ask();
  let n = 0;
  const look = () => {
    if (v.buf !== src || voxTn(v) !== a) return; /* moved on: a later call answers */
    if (!a || !ssOk() || (v[ck] && v[ck].b) || ++n > 60) {
      v._bufLock = null;
      cb && cb();
    } else setTimeout(look, 100);
  };
  look();
}
/* the voice cut at its own periods and laid out again at another pitch (PSOLA). Note by note exact, at once: the stretcher works in long blocks and
   cannot jump. The vowels stay (each cut is played at its own speed). to[k] = the midi note wanted at 10 ms step k; air = keep the unvoiced parts */
function voxPeriods(buf, f0, to, air) {
  const d = buf.getChannelData(0),
    sr = buf.sampleRate,
    n = d.length,
    out = new Float32Array(n),
    norm = new Float32Array(n),
    raw = new Float32Array(n).fill(1) /* how much of the untouched take stays */,
    K = s => Math.max(0, Math.min(f0.length - 1, Math.round((s / sr - 0.022) / 0.01))),
    rd = x => {
      const i = Math.floor(x);
      return i < 0 || i + 1 >= n ? 0 : d[i] + (d[i + 1] - d[i]) * (x - i);
    };
  for (let k = 0; k < f0.length; ) {
    if (!f0[k] || to[k] == null) {
      k++;
      continue;
    }
    let j = k;
    while (j < f0.length && f0[j] && to[j] != null) j++;
    const s0 = Math.round((k * 0.01 + 0.012) * sr),
      s1 = Math.min(n - 1, Math.round((j * 0.01 + 0.032) * sr));
    /* the voice's own periods: the first at the loudest point, each next where the wave looks most like the last */
    let P = sr / f0[k],
      m = s0;
    for (let i = s0; i < s0 + P && i < s1; i++) if (Math.abs(d[i]) > Math.abs(d[m])) m = i;
    const M = [],
      PP = [];
    while (m < s1) {
      const kk = Math.max(k, Math.min(j - 1, K(m)));
      P = sr / f0[kk];
      M.push(m);
      PP.push(P);
      let best = -1e9,
        bl = Math.round(P);
      const h = Math.round(P / 2);
      for (let l = Math.round(P * 0.85); l <= P * 1.15; l++) {
        let c = 0,
          e = 1e-9;
        for (let i = -h; i < h; i += 2) {
          const b = d[m + l + i] || 0;
          c += (d[m + i] || 0) * b;
          e += b * b;
        }
        c /= Math.sqrt(e);
        if (c > best) {
          best = c;
          bl = l;
        }
      }
      m += bl;
    }
    if (M.length > 2) {
      const last = M[M.length - 1];
      let t = M[0],
        q = 0,
        tl = t;
      while (t <= last) {
        while (q + 1 < M.length && Math.abs(M[q + 1] - t) <= Math.abs(M[q] - t)) q++;
        const p = PP[q],
          a = Math.max(0, Math.ceil(t - p)),
          z = Math.min(n - 1, Math.floor(t + p));
        for (let i = a; i <= z; i++) {
          const w = 0.5 + 0.5 * Math.cos((Math.PI * (i - t)) / p);
          out[i] += w * rd(M[q] + (i - t));
          norm[i] += w;
        }
        tl = t;
        t += sr / midiHz(to[Math.max(k, Math.min(j - 1, K(t)))]);
      }
      const pa = PP[0],
        pz = PP[q];
      for (let i = Math.max(0, Math.ceil(M[0] - pa)); i < Math.min(n, tl + pz); i++)
        raw[i] = Math.min(raw[i], i < M[0] ? 0.5 + 0.5 * Math.cos((Math.PI * (i - M[0] + pa)) / pa) : i > tl ? 0.5 - 0.5 * Math.cos((Math.PI * (i - tl)) / pz) : 0);
    }
    k = j;
  }
  for (let i = 0; i < n; i++) out[i] = out[i] / Math.max(1, norm[i]) + (air ? raw[i] * d[i] : 0);
  return out;
}
const voxKeyTag = () => S.key + '|' + S.scale + '|' + SCALE.join('.');
/* ROBOT (v2.150, Wim: "Robot go wilder"): dead flat on each note and straight to the next, no vibrato left. WILD, the far end: a second robot an
   octave below and some dirt. Made once per take, amount and key */
function voxRobotTag(v) {
  const pcs = v.fx === 'hook' ? hookPcs() : null;
  return (voxTn(v) >= 100 ? 'wild|' : 'robot|') + voxKeyTag() + '|' + (pcs || []).join('.');
}
function voxRobot(v) {
  const buf = v.buf,
    tag = voxRobotTag(v);
  if (v.robo && v.robo._src === buf && v.robo.tag === tag) return v.robo.b;
  const pcs = v.fx === 'hook' ? hookPcs() : null,
    f0 = voxF0(buf),
    T = voxTargets(f0, pcs ? m => snapTo(m, pcs) : snapScale),
    wild = voxTn(v) >= 100,
    d = buf.getChannelData(0),
    o = voxPeriods(buf, f0, T, true);
  if (wild) {
    const lo = voxPeriods(buf, f0, T.map(t => (t == null ? null : t - 12)), false);
    let pk = 1e-6;
    for (const x of o) pk = Math.max(pk, Math.abs(x));
    for (let i = 0; i < o.length; i++) o[i] = Math.tanh((2.2 * (o[i] + 0.7 * lo[i])) / pk);
  }
  /* as loud as the take was, peaks under full scale */
  let e0 = 0,
    e1 = 1e-9,
    pk = 1e-6;
  for (let i = 0; i < o.length; i++) {
    e0 += d[i] * d[i];
    e1 += o[i] * o[i];
    pk = Math.max(pk, Math.abs(o[i]));
  }
  const g = Math.min(Math.sqrt(e0 / e1), 0.97 / pk),
    b = ctx.createBuffer(1, o.length, buf.sampleRate),
    c = b.getChannelData(0);
  for (let i = 0; i < o.length; i++) c[i] = o[i] * g;
  v.robo = { _src: buf, tag, b };
  return b;
}
/* while playing: what is there, and the rest when the phone is idle */
function voxRobotGet(v) {
  if (v.robo && v.robo._src === v.buf && v.robo.tag === voxRobotTag(v)) return v.robo.b;
  if (!v._roboQ) {
    v._roboQ = 1;
    heavyRun(() => {
      v._roboQ = 0;
      if (v.buf && voxTn(v) >= 90) voxRobot(v);
    });
  }
  return null;
}
/* which note each 10 ms belongs to. A voice near the middle between two notes flipped between them every few frames (28 of 54 note changes on a
   real singer were shorter than 60 ms: a warble): a note now holds until the voice is clearly at the next one, and a visit under 60 ms is none */
function voxTargets(f0, snap) {
  const T = [];
  let c = null;
  for (let k = 0; k < f0.length; k++) {
    if (!f0[k]) {
      T.push(null);
      c = null;
      continue;
    }
    /* decided on the middle of the 150 ms around it, so neither a blip nor a wide vibrato carries the note away */
    const near = [];
    for (let q = Math.max(0, k - 7); q <= k + 7 && q < f0.length; q++) if (f0[q] && Math.abs(12 * Math.log2(f0[q] / f0[k])) < 1.5) near.push(f0[q]);
    near.sort((x, y) => x - y);
    const m = hzMidi(near[near.length >> 1]);
    let t = snap(m);
    if (c != null && t !== c && Math.abs(m - c) <= Math.abs(m - t) + 0.15) t = c;
    T.push((c = t));
  }
  for (let i = 0; i < T.length; ) {
    let j = i;
    while (j < T.length && T[j] === T[i]) j++;
    if (T[i] != null && j - i < 6) {
      const a = i ? T[i - 1] : null,
        b = j < T.length ? T[j] : null,
        to = a != null && (b == null || Math.abs(a - T[i]) <= Math.abs(b - T[i])) ? a : b;
      if (to != null && Math.abs(to - T[i]) < 3) T.fill(to, i, j);
    }
    i = j;
  }
  return T;
}
function voxSSPlan(buf, soft, amt) {
  const f0 = voxF0(buf),
    T = voxTargets(f0, snapScale),
    plan = [],
    { pull, glide } = voxTnCurve(amt == null ? 50 : amt);
  let cs = 0,
    last = null;
  for (let k = 0; k < f0.length; k++) {
    const f = f0[k] || 0;
    let semi = 0;
    if (f) {
      const m = hzMidi(f);
      if (soft) {
        cs += ((T[k] - m) * pull - cs) * glide;
        semi = cs;
      } else semi = T[k] - m;
    } else if (soft) {
      cs *= 0.8;
      semi = cs;
    } else semi = last == null ? 0 : last;
    const r = Math.round(semi * 50) / 50;
    if (last == null || Math.abs(r - last) >= 0.02) {
      plan.push([k * 0.01, r]);
      last = r;
    }
  }
  return plan;
}
function voxSSGet(v, soft) {
  if (!ssOk() || !v || !v.buf) return null;
  const ck = soft ? 'ssF' : 'ssT',
    amt = soft ? voxTn(v) || 50 : 100,
    buf = v.buf,
    key = voxKeyTag() /* v2.150 a key change after the take left the vocal tuned to the old key */,
    old = v[ck];
  /* while another amount is being made, the last one keeps playing */
  if (old && old._src === buf && old.amt === amt && old.key === key) return old.b || old.was || null;
  const e = { _src: buf, amt, key, b: null, was: old && old._src === buf && old.key === key ? old.b || old.was : null };
  v[ck] = e;
  /* KEY FIX TIMED: the plan is per-note, so it must schedule timed (the CHOIR route) — queued, the vendor drops every
     entry but the last and the whole take is shifted by that one correction. KEYFIX_OLD restores the queued schedule. */
  ssRender([buf.getChannelData(0)], buf.sampleRate, 1, voxLead(voxSSPlan(buf, soft, amt)), true, !KEYFIX_OLD)
    .then(b => {
      if (v[ck] === e) e.b = b;
    })
    .catch(quiet);
  return e.was || null;
}
