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
    const e = {};
    SMP.ss.m.set(key, e);
    const chans = [src.getChannelData(0), src.numberOfChannels > 1 ? src.getChannelData(1) : src.getChannelData(0)];
    ssRender(chans, src.sampleRate, want / src.duration, [[0, sm]], false)
      .then(b => {
        if (!SMP || !SMP.ss || SMP.ss.src !== src) return;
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
function voxSSPlan(buf, soft) {
  const f0 = voxPitch(buf),
    plan = [];
  let cs = 0,
    last = null;
  for (let k = 0; k < f0.length; k++) {
    const f = f0[k] || 0;
    let semi = 0;
    if (f) {
      const m = hzMidi(f);
      if (soft) {
        cs += ((snapScale(m) - m) * 0.75 - cs) * 0.3;
        semi = cs;
      } else semi = snapScale(m) - m;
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
    buf = v.buf;
  if (v[ck] && v[ck]._src === buf) return v[ck].b || null;
  const e = { _src: buf, b: null };
  v[ck] = e;
  /* KEY FIX TIMED: the plan is per-note, so it must schedule timed (the CHOIR route) — queued, the vendor drops every
     entry but the last and the whole take is shifted by that one correction. KEYFIX_OLD restores the queued schedule. */
  ssRender([buf.getChannelData(0)], buf.sampleRate, 1, voxSSPlan(buf, soft), true, !KEYFIX_OLD)
    .then(b => {
      if (v[ck] === e) e.b = b;
    })
    .catch(quiet);
  return null;
}
