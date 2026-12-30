/* ---------- THE BOOTH (slices 1–3): a hip-hop takes session for the vocal layer ----------
   Design: ~/workspace/dasco-booth-design/SPEC.md. The groove loops, Lola runs the desk, the singer
   spars with their own takes: a measured GATE first (headphones required — the bleed check and the
   latency calibration are ONE measurement: the probe clicks' return time is the loop latency that
   aligns every take), then ROLLING passes with a count-in each time, a teleprompter with beat-marked
   lyrics (§11.2) and breath marks, a live waveform with a realtime pitch line over the dealt guide's
   ghost, and a measured verdict after every pass (§6). KEEP designates the take THE REFERENCE —
   the performance a real singer learns the song from (Wim, 2026-12-16: "make me sing something
   usable as the reference"). Wim's research picks in this slice: GUIDE FADER (FULL → GHOST → OFF),
   RANGE CHECK at the gate, BREATH MARKS, MUMBLE PASS (FREE PASS: unjudged, keepable).
   The session mic is the slice's one engine change: ONE getUserMedia stream for the whole session —
   it never stops the groove, never mutes the output and never resets the audio engine per take
   (the old micStart did all three). Passes are cut from the continuous stream on the ctx clock.
   Slice 2 adds the COMP (SPEC §5.2): the DONE sheet becomes the comp screen — a per-bar map over
   the takes' waveforms, per-bar timing from each take's stored verdict, a ±25 ms nudge per bar,
   audition in the groove, KEEP rendering the map into the pad (a uniform map keeps slice 1's
   single-take KEEP exactly) — the TAKE X-RAY (each take's stored pitch trace, drawn against the
   guide's ghost on its comp row), and TUNE THE KEEPER behind BOOTH_TUNE (off until Wim's ear
   passes the resynthesis proof; the raw take is never altered either way).
   Slice 3 adds PUNCH-IN (§4.3: arm a bar — or a line — on the rolling screen or the comp map;
   the pass rolls whole and only the armed bars land, one punch take per bar with its verdict
   scoped to that bar, written straight into the comp map; reassigning the bar back is the
   undo) and the PROGRESSION-CHANGE FIT REPORT (a take is bound to the chords it was sung
   against; when they move, the comp screen measures the serving takes' stored traces against
   the chords that sound now and flags the bars that rub — the remedy offered is a punch
   re-take of exactly those bars, never a re-harmonisation). It also hardens the session mic
   against engine rebuilds: resetAudio re-attaches the capture graph to the new context
   (boothMicReattach), so the stall watchdog can no longer deafen a live session. */

/* every gate/session threshold lives HERE, in one place, so the first real-phone measurement round
   (SPEC §10.1: probe return rates on wired buds, BT buds, in-ears) tunes numbers, not code */
const BOOTH_CFG = {
  floorSec: 0.6, // quiet-room measure before the probe
  clicks: 4, // probe clicks, on the beat
  clickHz: 1600, // the voxBeep voice
  clickGain: 0.22,
  bleedDb: 12, // a pattern-matched return this far above the floor = the speaker is in the mic
  retDb: 6, // a return counts at all this far above the floor
  winMs: [30, 650], // a click's return window after its emission
  lagSpreadMs: 25, // returns must agree on one lag to count as the probe coming back
  btWarnMs: 180, // past this the beat feels late against your own voice (advice, not a block)
  narrowHz: 16000, // a capture rate at or below this is phone-call quality: the route fails
  pocketMs: 45, // the pocket window (§6.1), or ±12% of a beat when that is tighter
  deadDb: -40, // a pass peaking under this is not a take
  clipDb: -0.5, // a pass peaking at or over this clipped
  shyDb: -18, // a pass peaking under this (with fine onsets) was shy
  prerollMs: 30, // kept at every take's head, for the punch fades of slice 3
  maxTakes: 24, // per slot per groove (SPEC §5.4); starred/reference takes are never auto-binned
  colMs: 10 // waveform column width
};

/* TUNE THE KEEPER (SPEC §12, idea 1) is built but OFF: tuning the singer's own take rides the
   app's proven Signalsmith path (49g-stretch.js), yet the resynthesis only ships when Wim's ear
   has passed it on a real voice — the bench proof (~/workspace/dasco-booth-tune-proof/) covers
   the machinery and formant behaviour by measurement, not real-voice quality. While this is
   false, no tune control renders and no KEEP path ever tunes; the plan/render functions stay
   directly callable so tests can prove them (0% renders bit-identical, raw takes untouched). */
const BOOTH_TUNE = false;

/* ================= pure helpers (covered directly by tests) ================= */

/* a small English syllable splitter (vowel groups; a silent final e is not a syllable).
   Marks are a help, not a measurement — good is good enough. */
function boothSyllables(word) {
  const w = String(word || '')
      .toLowerCase()
      .replace(/[^a-z']/g, ''),
    isV = c => 'aeiouy'.includes(c);
  if (!w) return [];
  const nuc = []; // [start, end) of each vowel group
  for (let i = 0; i < w.length;) {
    if (isV(w[i])) {
      let j = i;
      while (j < w.length && isV(w[j])) j++;
      nuc.push([i, j]);
      i = j;
    } else i++;
  }
  if (!nuc.length) return [w];
  /* a trailing e after another vowel group is silent (unless it is -le after a consonant) */
  const last = nuc[nuc.length - 1];
  if (
    nuc.length > 1 &&
    last[1] === w.length &&
    w.endsWith('e') &&
    last[1] - last[0] === 1 &&
    !(w.length > 2 && w[w.length - 2] === 'l' && !isV(w[w.length - 3]))
  )
    nuc.pop();
  if (!nuc.length) return [w];
  const out = [];
  let from = 0;
  for (let k = 0; k < nuc.length - 1; k++) {
    const gap = nuc[k + 1][0] - nuc[k][1]; // consonants between the two vowel groups
    const cut = gap <= 1 ? nuc[k][1] : nuc[k][1] + 1; // one consonant starts the next syllable; two or more, the first closes this one
    out.push(w.slice(from, cut));
    from = cut;
  }
  out.push(w.slice(from));
  /* keep the word's original casing/punctuation by re-slicing the source */
  const src = String(word || ''),
    res = [];
  let at = 0;
  for (const p of out) {
    res.push(src.slice(at, at + p.length));
    at += p.length;
  }
  if (at < src.length) res[res.length - 1] += src.slice(at);
  return res.length ? res : [src];
}
/* a lyric line fitted to the hook's onsets (§11.2 + breath marks, idea 9): each syllable takes the
   next onset in order; a syllable on a beat is marked, on a clap (beats 2 and 4) marked stronger;
   a gap between onsets that actually fits a breath (>= 4 steps and >= 0.35 s) earns a breath mark
   after the syllable before it. onsetSteps are 16th steps inside the line's own 2-bar span. */
function boothFitLine(text, onsetSteps, stepSec) {
  const words = String(text || '')
      .split(/\s+/)
      .filter(Boolean)
      .map(wd => ({ wd, syl: boothSyllables(wd) })),
    flat = [];
  words.forEach((w, wi) => w.syl.forEach((s, si) => flat.push({ wi, si, s })));
  flat.forEach((f, i) => {
    const st = onsetSteps && i < onsetSteps.length ? onsetSteps[i] : null;
    f.step = st;
    f.kind = st == null ? null : st % 16 === 4 || st % 16 === 12 ? 'clap' : st % 4 === 0 ? 'beat' : null;
    f.breath = false;
    if (st != null && onsetSteps && i + 1 < onsetSteps.length) {
      const gap = onsetSteps[i + 1] - st;
      if (gap >= 4 && gap * (stepSec || 0) >= 0.35) f.breath = true;
    }
    if (st != null && onsetSteps && i === flat.length - 1) {
      const gap = 32 - st; // the rest of the span after the last onset
      if (gap >= 4 && gap * (stepSec || 0) >= 0.35) f.breath = true;
    }
  });
  return { p: String(text || ''), words, flat };
}
/* the dealt guide line: the hook pattern the sequencer will play, resolved to pitches the same way
   the fit machinery resolves them (hookPitchOf over the sounding chord per bar). [{step, midi, len}]
   over the whole loop; empty when there is no hook to guide by. */
function boothGuideLine() {
  try {
    const P = S.players && S.players.lead;
    if (!P || !P.pat || !P.pat.length) return [];
    const loopSteps = (S.loop8 ? 8 : 4) * 16,
      pat = P.pat,
      out = [];
    for (let s = 0; s < loopSteps; s++) {
      const e = pat[s % pat.length];
      if (!e) continue;
      let m = null;
      try {
        m = hookPitchOf(e, hookCi(Math.floor(s / 16)), s % 16);
      } catch (err) {
        quiet(err);
      }
      if (m != null && isFinite(m)) out.push({ step: s, midi: m, len: e.len || 1 });
    }
    return out;
  } catch (e) {
    quiet(e);
    return [];
  }
}
/* onsets of a sung buffer: voxOnsets' rule (10 ms RMS hop, adaptive), but an empty list when
   nothing was sung — voxOnsets' [0] fallback would fake an onset on a dead take */
function boothOnsets(buf) {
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
  if (mx < 0.004) return on;
  for (let k = 2; k < E.length; k++)
    if (E[k] > mx * 0.18 && E[k] > E[k - 2] * 1.8 && (!on.length || k * 0.01 - on[on.length - 1] > 0.12))
      on.push(k * 0.01);
  return on;
}
/* pocket statistics of an onset list against the 8th-note grid (§6.1). gridOffSec shifts the grid
   (the take's kept pre-roll); onsets outside the loop are ignored. Pure: synthetic sets are tested. */
/* hook (v2.138): the melody's note times in seconds. Sung along with it (7 of 10 onsets fit the melody at one and the same
   lateness), every onset is timed against its own note; else against the 8ths, as before. On 8ths alone a quick hook sung
   perfectly read as half off the beat */
function boothHookFit(rel, hook) {
  if (!hook || hook.length < 4 || rel.length < 4) return null;
  const near = t => {
    let b = hook[0];
    for (const h of hook) if (Math.abs(t - h) < Math.abs(t - b)) b = h;
    return b;
  };
  let best = null;
  for (let a = 0; a <= 12; a++)
    for (const d of a ? [a / 100, -a / 100] : [0]) {
      const n = rel.filter(t => Math.abs(t - d - near(t - d)) <= 0.03).length;
      if (!best || n > best.n) best = { d, n };
    }
  return best.n / rel.length >= 0.7 ? t => t - near(t - best.d) : null;
}
function boothPocketStats(onsets, beatSec, gridOffSec, loopDurSec, hook) {
  const g = beatSec / 2,
    fit = boothHookFit(
      (onsets || []).map(t => t - (gridOffSec || 0)).filter(t => t > -g / 2 && t < loopDurSec),
      hook
    ),
    winMs = Math.min(BOOTH_CFG.pocketMs, beatSec * 120),
    offs = [],
    pts = [],
    perBar = {};
  for (const t of onsets || []) {
    const rel = t - (gridOffSec || 0);
    if (rel < -g / 2 || rel >= loopDurSec) continue;
    const ms = (fit ? fit(rel) : rel - Math.round(rel / g) * g) * 1000;
    if (fit && Math.abs(ms) > 150) continue; /* a breath or an extra word, not a late note */
    offs.push(ms);
    pts.push({ t: Math.max(0, rel), ms });
    const bar = Math.min(Math.floor(rel / (beatSec * 4)), Math.floor(loopDurSec / (beatSec * 4)) - 1);
    if (bar >= 0) (perBar[bar] = perBar[bar] || []).push(ms);
  }
  const med = a => {
    if (!a.length) return null;
    const s = [...a].sort((x, y) => x - y);
    return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  };
  const bars = {};
  for (const b in perBar) bars[b] = { medMs: med(perBar[b]), n: perBar[b].length };
  return {
    n: offs.length,
    medMs: med(offs),
    pocket: offs.length ? offs.filter(x => Math.abs(x) <= winMs).length / offs.length : 0,
    inPocket: offs.filter(x => Math.abs(x) <= winMs).length,
    winMs,
    perBar: bars,
    pts
  };
}
/* Lola's judgement (§6.2 + truthfulness §6.3 + the reference target): meas comes from boothMeasure;
   opts.calib = the session's systematic-offset rule fired (the rig, not the singer).
   Returns {code, tag, say} — tag is the screen's numbers + one short phrase, say is her one line. */
function boothJudge(meas, opts) {
  opts = opts || {};
  const n = meas.n,
    med = meas.medMs == null ? 0 : Math.round(meas.medMs),
    head = 'TAKE ' + n + ' · ';
  if (meas.peakDb >= BOOTH_CFG.clipDb)
    return { code: 'clip', tag: head + 'TOO LOUD', say: 'Too loud for the mic. Take a step back.' };
  const missed = (meas.barsWithLine || []).findIndex((has, b) => has && !(meas.voicedBars || [])[b]);
  if (missed >= 0)
    return {
      code: 'missed',
      tag: head + 'BAR ' + (missed + 1) + ' EMPTY',
      say: 'Bar ' + (missed + 1) + ' is empty. Once more?'
    };
  if (meas.stats.n < 2)
    return { code: 'nomeas', tag: head + 'BY EAR', say: "Long notes: I can't time those. Listen and decide." };
  if (opts.calib)
    return {
      code: 'calib',
      tag: head + 'LINED UP',
      say:
        'Every take sat ' +
        Math.abs(med) +
        ' ms ' +
        (med > 0 ? 'late' : 'early') +
        '. That\u2019s the phone, not you. I lined them all up.'
    };
  const st = meas.stats,
    hits = st.inPocket + '/' + st.n;
  if (st.pocket >= 0.7 && Math.abs(st.medMs) <= 30)
    return {
      code: 'pocket',
      tag: head + '★ ON THE BEAT · ' + hits,
      say: 'Take ' + n + ' is right on the beat. Lovely.'
    };
  if (st.medMs >= 25 && st.medMs < 45 && st.pocket >= 0.7)
    return {
      code: 'feel',
      tag: head + 'LAID-BACK, STEADY',
      say: 'Laid-back, and steady — that\u2019s a feel, keep it if you like it.'
    };
  if (st.medMs <= -45)
    return {
      code: 'rush',
      tag: head + 'AHEAD · ' + med + ' MS',
      say: 'You\u2019re ahead of the beat, love — sit back, let the groove come to you.'
    };
  if (st.medMs >= 45)
    return {
      code: 'drag',
      tag: head + 'BEHIND · +' + med + ' MS',
      say: 'You\u2019re behind it — push, sing on top of the beat.'
    };
  if (st.pocket < 0.5) {
    let wb = 0,
      wv = -1;
    for (const b in st.perBar) {
      const v = Math.abs(st.perBar[b].medMs || 0);
      if (v > wv) {
        wv = v;
        wb = +b;
      }
    }
    return {
      code: 'loose',
      tag: head + 'LOOSE · BAR ' + (wb + 1),
      say: 'The feel is there but it wanders — bar ' + (wb + 1) + ' drifted. Sing just that bar again?'
    };
  }
  if (meas.peakDb < BOOTH_CFG.shyDb)
    return { code: 'shy', tag: head + 'TOO SOFT', say: 'Sing out, that was soft. The groove can take it.' };
  return { code: 'steady', tag: head + 'STEADY · ' + hits + ' IN', say: 'Steady: ' + hits + ' on the beat.' };
}

/* ================= slice 2 pure helpers (covered directly by tests) ================= */

/* the TAKE X-RAY's stored trace (§12, idea 6): the pass's live pitch points reduced onto the
   peaks' 240-column grid, aligned to the take buffer — a point at pass-time x sits at buffer
   time x − lat + preroll (the buffer starts one pre-roll before the pass, less the gate's lag).
   m holds midi×10 (−1 = no pitched reading), c a 0..100 confidence from the tracker's freshness. */
function boothTraceReduce(pts, latSec, prerollSec, loopDurSec) {
  const cols = 240,
    span = loopDurSec + prerollSec,
    m = new Array(cols).fill(-1),
    c = new Array(cols).fill(0),
    acc = new Array(cols).fill(0),
    cnt = new Array(cols).fill(0);
  for (const p of pts || []) {
    const bt = p.x - (latSec || 0) + prerollSec;
    if (bt < 0 || bt >= span) continue;
    const col = Math.min(cols - 1, Math.floor((bt / span) * cols));
    acc[col] += p.midi;
    cnt[col]++;
    const conf = Math.round((p.a == null ? 1 : p.a) * 100);
    if (conf > c[col]) c[col] = conf;
  }
  for (let i = 0; i < cols; i++) if (cnt[i]) m[i] = Math.round((acc[i] / cnt[i]) * 10);
  return { m, c };
}
/* segment a stored trace into sung notes: runs of pitched columns (confidence ≥ 40), unpitched
   gaps of ≤ 2 columns bridged (a note held across a breath of noise is still one note). Each
   note's pitch is its columns' median. Columns are trace-grid units; colSec turns them into
   buffer seconds. */
function boothTraceNotes(trace) {
  if (!trace || !trace.m) return [];
  const runs = [];
  let cur = null;
  const flush = () => {
    if (cur && cur.vals.length) {
      const s = [...cur.vals].sort((a, b) => a - b);
      runs.push({ a: cur.a, b: cur.b, midi: s[Math.floor(s.length / 2)] / 10 });
    }
    cur = null;
  };
  for (let i = 0; i < trace.m.length; i++) {
    const ok = trace.m[i] >= 0 && (trace.c[i] || 0) >= 40;
    if (ok) {
      if (!cur) cur = { a: i, b: i, vals: [], gap: 0 };
      cur.b = i;
      cur.vals.push(trace.m[i]);
      cur.gap = 0;
    } else if (cur) {
      if (++cur.gap > 2) flush();
    }
  }
  flush();
  return runs;
}
/* TUNE THE KEEPER's plan (SPEC §12, idea 1): for each sung note, the correction toward the
   dealt guide note it overlaps most — (target − sung) × amount, clamped to ±4 semitones,
   rounded like voxSSPlan (0.02 steps, an entry when the value moves). The last correction is
   held across unpitched gaps, exactly as voxSSPlan holds it: the stretcher never hears a
   gap reset. Times are BUFFER seconds (ssRender's ratio is 1, so input time = output time);
   a trace column's buffer time is its centre, its loop time is that less the pre-roll. */
function boothTunePlan(trace, guide, gOct, o) {
  const amount = Math.max(0, Math.min(1, (o && o.amount) || 0)),
    stepSec = (o && o.stepSec) || 0.125,
    prerollSec = (o && o.prerollSec) || 0,
    colSec = (o && o.colSec) || 0.033,
    notes = boothTraceNotes(trace),
    plan = [];
  let last = null;
  const push = (t, semi, anchor) => {
    const r = Math.round(semi * 50) / 50,
      tt = Math.max(0, Math.round(t * 1000) / 1000);
    /* voxSSPlan's rule — an entry when the value moves — plus an anchor entry at a note's end
       when it only repeats the value: the stretcher then holds the correction flat across the
       note instead of ramping toward the next note's during its tail */
    if (last == null || Math.abs(r - last) >= 0.02 || (anchor && plan.length && tt > plan[plan.length - 1][0] + 0.001)) {
      plan.push([tt, r]);
      last = r;
    }
  };
  push(0, 0);
  for (const nt of notes) {
    const lt0 = nt.a * colSec - prerollSec,
      lt1 = (nt.b + 1) * colSec - prerollSec;
    let target = null,
      bestOv = 0;
    for (const g of guide || []) {
      const gs = g.step * stepSec,
        ge = (g.step + Math.max(1, g.len || 1)) * stepSec,
        ov = Math.min(lt1, ge) - Math.max(lt0, gs);
      if (ov > bestOv) {
        bestOv = ov;
        target = g.midi + (gOct || 0);
      }
    }
    if (target == null) continue;
    const corr = Math.max(-4, Math.min(4, (target - nt.midi) * amount));
    push(nt.a * colSec, corr);
    push((nt.b + 1) * colSec, corr, true); /* hold the note's correction to its end, then let the next note move it */
  }
  return plan;
}
/* assemble the comp (§5.2): each bar's audio is read from its take at (preN + bar·barN + offN)
   — the take is a full loop, so the loop region wraps and both neighbours' own audio exists at
   every join, where a 10 ms raised-cosine crossfade straddles the boundary. A uniform map over
   one take assembles bit-identically to that take's loop: at a same-take join both sides read
   the same samples and the two ramps sum to 1. srcs: [{data, offN}] per bar, null = silence. */
function boothCompAssemble(srcs, barN, preN, xf) {
  const bars = srcs.length,
    total = bars * barN,
    loopN = total,
    out = new Float32Array(total),
    half = Math.floor(xf / 2);
  const rd = (d, si) => {
    if (si < 0) return 0;
    if (si < d.length) return d[si];
    const rel = si - preN; /* past the take's end: the take is a loop — wrap into its loop region */
    return d[preN + (((rel % loopN) + loopN) % loopN)] || 0;
  };
  srcs.forEach((s, b) => {
    if (!s || !s.data) return;
    const base = preN + b * barN + (s.offN || 0);
    for (let i = -half; i < barN + half; i++) {
      const oi = b * barN + i;
      if (oi < 0 || oi >= total) continue;
      let g = 1;
      if (b > 0 && i < half) g = 0.5 - 0.5 * Math.cos((Math.PI * (i + half)) / xf);
      else if (b < bars - 1 && i >= barN - half) g = 0.5 + 0.5 * Math.cos((Math.PI * (i - (barN - half))) / xf);
      out[oi] += rd(s.data, base + i) * g;
    }
  });
  return out;
}

/* ================= the realtime pitch line =================
   A tracker on a SIDE TAP of the session mic: it reads copies of captured samples, never sits in
   the record path, and if it cannot keep up it thins its rate instead of touching the audio.
   boothPitchWindow is the pure core (autocorrelation, voxPitch's rule: the shortest period that
   fits almost as well wins — that is what kills the octave-down error), tested on synthetic tones.
   v2.135 (Wim: "couldn't get my highest voice registered"): it stopped at 500 Hz, just under C5, so a head
   voice read an octave low; and 2048 samples hold no low note at 48 kHz (only G4 to B4 was heard there).
   Now 70 to 1200 Hz, on boothPitchLen samples, and only a real peak counts as a note.
   Display honesty: the line trails the voice by the analysis window (~46 ms) — a mirror, not a
   predictor — and it fades when the signal is unpitched (whisper, breath) instead of faking a trace. */
/* the samples one reading needs: the 40 ms window plus the longest period (70 Hz) */
const boothPitchLen = sr => 2 * (Math.round((sr / 2) * 0.04) + Math.ceil(sr / 2 / 70) + 4);
function boothPitchWindow(x, sr) {
  const ds = 2,
    n = Math.floor(x.length / ds),
    a = new Float32Array(n);
  let e0 = 0;
  for (let i = 0; i < n; i++) {
    a[i] = x[i * ds];
    e0 += a[i] * a[i];
  }
  if (n < 256 || e0 / n < 6e-6) return null; // silence / room noise: no pitch to claim
  const r = sr / ds,
    W = Math.min(n - 1, Math.round(r * 0.04)),
    lo = Math.floor(r / 1200) - 1,
    hi = Math.min(Math.ceil(r / 70) + 1, n - W - 1);
  if (hi <= lo) return null;
  const V = new Float32Array(hi + 2);
  for (let l = lo; l <= hi; l++) {
    let c = 0,
      n1 = 0,
      n2 = 0;
    for (let i = 0; i < W; i += 2) {
      c += a[i] * a[i + l];
      n1 += a[i] * a[i];
      n2 += a[i + l] * a[i + l];
    }
    V[l] = c / Math.sqrt(n1 * n2 + 1e-12);
  }
  /* real peaks only: a low voice also scores high at the shortest lags, on the slope down from zero. A peak's
     height is read between the samples: up high one period is only a dozen of them */
  const peak = l => {
    const y0 = V[l - 1],
      y1 = V[l],
      y2 = V[l + 1];
    if (y1 < y0 || y1 < y2) return 0;
    const k = y0 - 2 * y1 + y2;
    return k < 0 ? y1 - ((y0 - y2) * (y0 - y2)) / (8 * k) : y1;
  };
  let best = 0,
    bl = 0;
  for (let l = lo + 1; l < hi; l++) best = Math.max(best, peak(l));
  if (best < 0.55) return null; // unpitched (noise, whisper): no trace, honestly
  for (let l = lo + 1; l < hi && !bl; l++) if (peak(l) >= best * 0.9) bl = l;
  /* parabolic peak for a smooth line */
  const y0 = V[bl - 1],
    y1 = V[bl],
    y2 = V[bl + 1],
    den = y0 - 2 * y1 + y2,
    frac = den ? (0.5 * (y0 - y2)) / den : 0,
    hz = r / (bl + Math.max(-0.5, Math.min(0.5, frac)));
  return { hz, midi: hzMidi(hz), corr: best };
}
class BoothPitchTracker {
  constructor() {
    this.smooth = null; // the displayed track (midi, float)
    this.lastAt = -1; // ctx time of the last pitched reading
    this.hist = [];
    this.octPend = 0; // consecutive readings one octave off the track
    this.octVal = null;
  }
  /* one analysis result (midi or null) at ctx time now; returns the track to draw */
  push(midi, now) {
    if (midi == null || !isFinite(midi)) return this.value(now);
    if (this.smooth != null && Math.abs(midi - this.smooth) >= 11) {
      /* an octave jump: prefer the reading that continues the line, unless the new
         octave persists — a singer may really leap, an error never stays this honest */
      const alt = midi > this.smooth ? midi - 12 : midi + 12;
      if (Math.abs(alt - this.smooth) <= 6) {
        if (this.octVal != null && Math.abs(midi - this.octVal) < 2) this.octPend++;
        else {
          this.octVal = midi;
          this.octPend = 1;
        }
        if (this.octPend < 5) midi = alt;
        else {
          this.smooth = midi;
          this.hist = [midi];
          this.octPend = 0;
          this.octVal = null;
        }
      }
    } else {
      this.octPend = 0;
      this.octVal = null;
    }
    this.hist.push(midi);
    if (this.hist.length > 3) this.hist.shift();
    const s = [...this.hist].sort((p, q) => p - q),
      target = s[Math.floor(s.length / 2)];
    /* a new note is a step, not a slope (v2.138): on LIGHT's slower readings the line never reached a short note */
    this.smooth =
      this.smooth == null || Math.abs(target - this.smooth) > 1.5 ? target : this.smooth + 0.45 * (target - this.smooth);
    this.lastAt = now;
    return this.value(now);
  }
  /* the line to draw now: full for 150 ms after the last pitched reading, then fading out */
  value(now) {
    if (this.smooth == null || this.lastAt < 0) return null;
    const age = now - this.lastAt;
    if (age > 0.3) return null;
    return { midi: this.smooth, a: age <= 0.15 ? 1 : 1 - (age - 0.15) / 0.15 };
  }
}

/* ================= the session mic =================
   ONE stream for the whole session (§3.6 constraints: all processing off, the chosen device).
   The groove keeps playing, the output is never muted, the engine is never reset. Capture is a
   ScriptProcessor like the old micStart — but persistent and uncapped; passes are cut from the
   stream on the ctx clock. The pitch tracker reads COPIES of these chunks (a side tap). */
const boothMic = {
  stream: null,
  src: null,
  sp: null,
  cx: null, // the context the capture graph hangs off — a rebuild replaces it (boothMicReattach)
  parts: [], // [{at: absolute sample index of part[0], d: Float32Array}]
  base: 0, // absolute sample index of the first kept sample
  n: 0, // absolute sample index one past the last captured sample
  t0: null, // ctx time of absolute sample 0
  level: 0,
  clip: false,
  rateHz: 0, // the mic track's own reported rate (§3.6: read back, never trusted blind)
  deviceId: ''
};
/* one captured chunk off the session mic: appended to the stream's sample timeline, the
   level/clip meters fed, the pitch tracker's side tap notified (it pulls its own copies) */
function boothMicChunk(e) {
  const a = new Float32Array(e.inputBuffer.getChannelData(0));
  if (boothMic.t0 == null) boothMic.t0 = ctx.currentTime - a.length / ctx.sampleRate;
  boothMic.parts.push({ at: boothMic.n, d: a });
  boothMic.n += a.length;
  let pk = 0;
  for (let i = 0; i < a.length; i++) {
    const v = Math.abs(a[i]);
    if (v > pk) pk = v;
  }
  boothMic.level = pk;
  if (pk > 0.97) boothMic.clip = true;
  if (BOOTH.ses) boothSesChunk(a);
}
function boothMicReadRate() {
  try {
    const st = boothMic.stream.getAudioTracks()[0].getSettings();
    boothMic.rateHz = st.sampleRate || 0;
  } catch (e) {
    quiet(e);
    boothMic.rateHz = 0;
  }
}
/* build the capture graph (source -> processor -> muted sink) on the CURRENT context */
function boothMicAttach() {
  const src = ctx.createMediaStreamSource(boothMic.stream),
    sp = ctx.createScriptProcessor(4096, 1, 1),
    mute = G(0);
  boothMic.src = src;
  boothMic.sp = sp;
  boothMic.cx = ctx;
  sp.onaudioprocess = boothMicChunk;
  src.connect(sp).connect(mute).connect(ctx.destination);
}
async function boothMicOpen(deviceId) {
  if (boothMic.stream) {
    if (boothMic.deviceId === (deviceId || '')) return boothMic;
    boothMicClose();
  }
  ensureAudio();
  iosSession('auto'); /* hand the iOS session back before the mic ask, like micStart */
  const raw = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
  let stream;
  try {
    stream = await navigator.mediaDevices
      .getUserMedia({ audio: deviceId ? { ...raw, deviceId: { exact: deviceId } } : raw })
      .catch(() => navigator.mediaDevices.getUserMedia({ audio: raw }));
  } catch (e) {
    iosSession('playback');
    throw e;
  }
  boothMic.stream = stream;
  boothMic.parts = [];
  boothMic.base = 0;
  boothMic.n = 0;
  boothMic.t0 = null;
  boothMic.level = 0;
  boothMic.clip = false;
  boothMic.deviceId = deviceId || '';
  boothMicReadRate();
  boothMicAttach();
  const tr = stream.getAudioTracks()[0];
  if (tr)
    tr.addEventListener('ended', () => {
      if (BOOTH.ses) BOOTH.routeDirty = true;
    });
  return boothMic;
}
/* THE WATCHDOG PATCH (slice 3): an engine rebuild — the stall watchdog's reset, a stop, a
   quality or latency change, everything funnels through resetAudio — CLOSES the context this
   mic's graph hangs off. The stream itself survives (it is the phone's, not the engine's),
   but the ScriptProcessor on the dead context never fires again: without this, every later
   pass reads silence while Lola says "didn't hear you". The graph is rebuilt on the new
   context from the same stream; the capture timeline restarts with the new clock — samples
   from the dead engine's clock could never be aligned anyway (the groove they were sung
   against restarted too), so the pass in flight is lost and the session is not.
   Called from resetAudio (40-audio.js); harmless to call whenever the context has moved on. */
function boothMicReattach() {
  if (!boothMic.stream || boothMic.cx === ctx) return false;
  try {
    if (boothMic.sp) boothMic.sp.disconnect();
    if (boothMic.src) boothMic.src.disconnect();
  } catch (e) {
    quiet(e);
  }
  boothMic.parts = [];
  boothMic.base = 0;
  boothMic.n = 0;
  boothMic.t0 = null;
  boothMic.level = 0;
  boothMic.clip = false;
  boothMicReadRate();
  boothMicAttach();
  return true;
}
function boothMicClose() {
  if (!boothMic.stream) return;
  try {
    boothMic.sp.disconnect();
    boothMic.src.disconnect();
    boothMic.stream.getTracks().forEach(t => t.stop());
  } catch (e) {
    quiet(e);
  }
  boothMic.stream = null;
  boothMic.src = null;
  boothMic.sp = null;
  boothMic.cx = null;
  boothMic.parts = [];
  boothMic.base = 0;
  boothMic.n = 0;
  boothMic.t0 = null;
  iosSession('playback');
}
/* copy the samples covering ctx times [tA, tB) out of the stream (zeros where not captured) */
function boothMicSlice(tA, tB) {
  const sr = ctx.sampleRate,
    len = Math.max(0, Math.round((tB - tA) * sr)),
    out = new Float32Array(len);
  if (boothMic.t0 == null || !len) return out;
  const a0 = Math.round((tA - boothMic.t0) * sr),
    a1 = a0 + len;
  for (const p of boothMic.parts) {
    const pEnd = p.at + p.d.length;
    if (pEnd <= a0 || p.at >= a1) continue;
    const s = Math.max(a0, p.at),
      e = Math.min(a1, pEnd);
    out.set(p.d.subarray(s - p.at, e - p.at), s - a0);
  }
  return out;
}
/* forget stream samples ending before ctx time t (keeps the session's memory flat) */
function boothMicDrop(t) {
  if (boothMic.t0 == null) return;
  const cut = Math.round((t - boothMic.t0) * ctx.sampleRate);
  while (boothMic.parts.length && boothMic.parts[0].at + boothMic.parts[0].d.length <= cut) boothMic.parts.shift();
  if (boothMic.parts.length) boothMic.base = boothMic.parts[0].at;
}
/* min/max peak columns (BOOTH_CFG.colMs wide) covering [tA, tB): the waveform's data (§4.5) */
function boothPeaks(tA, tB, cols) {
  const out = new Float32Array(cols * 2);
  if (boothMic.t0 == null) return out;
  const sr = ctx.sampleRate,
    a0 = Math.round((tA - boothMic.t0) * sr),
    span = Math.max(1, Math.round((tB - tA) * sr));
  for (const p of boothMic.parts) {
    const pEnd = p.at + p.d.length;
    if (pEnd <= a0 || p.at >= a0 + span) continue;
    const s = Math.max(a0, p.at),
      e = Math.min(a0 + span, pEnd);
    for (let i = s; i < e; i++) {
      const c = Math.min(cols - 1, Math.floor(((i - a0) / span) * cols)),
        v = p.d[i - p.at];
      if (v < out[c * 2]) out[c * 2] = v;
      if (v > out[c * 2 + 1]) out[c * 2 + 1] = v;
    }
  }
  return out;
}

/* ================= takes in IndexedDB (SPEC §5.4) =================
   The `takes` store lives in the sample crate's database (smpDB). A record is the Take of §5.1
   plus the compacted mono audio; key = `${grooveId}:${slot}:${n}`. */
const boothGid = () => {
  if (S.loopName) return 'n:' + S.loopName;
  try {
    /* the comp map (slice 2) is stripped before hashing: it is derived FROM the takes, so
       letting it into the id would make every comp edit orphan the takes it points at */
    const snap = snapshot();
    delete snap.boothComp;
    const s = JSON.stringify(snap);
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return 'h:' + h.toString(36);
  } catch (e) {
    quiet(e);
    return 'h:session';
  }
};
async function boothTakePut(rec, buf) {
  try {
    const db = await smpDB(),
      c = auCompact({ L: buf.getChannelData(0), sr: buf.sampleRate }),
      full = { ...rec, L: c.L, i16: 1, sr: c.sr };
    delete full.buf;
    await new Promise((res, rej) => {
      const t = db.transaction('takes', 'readwrite');
      t.objectStore('takes').put(full, rec.id);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
  } catch (e) {
    quiet(e);
  }
}
async function boothTakeMeta(gid, slot) {
  try {
    const db = await smpDB(),
      keys = await new Promise(res => {
        const q = db.transaction('takes').objectStore('takes').getAllKeys();
        q.onsuccess = () => res(q.result || []);
        q.onerror = () => res([]);
      }),
      pre = gid + ':' + slot + ':',
      mine = keys.filter(k => typeof k === 'string' && k.startsWith(pre));
    const out = [];
    for (const k of mine) {
      const r = await new Promise(res => {
        const q = db.transaction('takes').objectStore('takes').get(k);
        q.onsuccess = () => res(q.result || null);
        q.onerror = () => res(null);
      });
      if (r) {
        const { L, i16, ...meta } = r;
        out.push({ ...meta, hasAudio: !!(L && L.length) });
      }
    }
    return out.sort((a, b) => a.n - b.n);
  } catch (e) {
    quiet(e);
    return [];
  }
}
async function boothTakeBuf(id) {
  try {
    const db = await smpDB(),
      r = await new Promise(res => {
        const q = db.transaction('takes').objectStore('takes').get(id);
        q.onsuccess = () => res(q.result || null);
        q.onerror = () => res(null);
      });
    if (!r || !r.L) return null;
    const v = auExpand(r),
      b = ctx.createBuffer(1, v.L.length, v.sr || ctx.sampleRate);
    b.getChannelData(0).set(v.L);
    return b;
  } catch (e) {
    quiet(e);
    return null;
  }
}
async function boothTakeDel(id) {
  try {
    const db = await smpDB();
    await new Promise(res => {
      const t = db.transaction('takes', 'readwrite');
      t.objectStore('takes').delete(id);
      t.oncomplete = res;
      t.onerror = res;
    });
  } catch (e) {
    quiet(e);
  }
}
/* the §5.4 cap: past maxTakes, the oldest unstarred, unreferenced take is binned — Lola says so.
   A take the comp map uses is referenced by definition (slice 2): binning it would hole the map */
async function boothTakeCap(gid, slot, takes) {
  const mine = takes.filter(t => t.slot === slot);
  if (mine.length <= BOOTH_CFG.maxTakes) return null;
  const comped = new Set((S.boothComp && S.boothComp.map) || []);
  const victim = mine.filter(t => !t.star && !t.ref && !comped.has(t.id)).sort((a, b) => a.n - b.n)[0];
  if (!victim) return null;
  await boothTakeDel(victim.id);
  takes.splice(takes.indexOf(victim), 1);
  return 'I binned take ' + victim.n + ': the oldest one without a ★.';
}

/* ================= the booth's state ================= */
const BOOTH = {
  open: false,
  view: null, // 'gate' | 'roll'
  pad: 0,
  gid: null,
  devices: [],
  micId: '', // the gate picker's choice ('' = the route's own mic)
  gate: null, // {fp, L, est, bleedDb, at} — the remembered pass
  gateState: 'idle', // idle | running | pass | fail | blocked | narrow
  gateMsg: '',
  gateTiles: null,
  range: null, // {lo, hi} midi floats — the singer's calibrated range (idea 4)
  rangeRun: null,
  routeDirty: false,
  guideTouched: false,
  ses: null,
  el: {}
};
try {
  BOOTH.micId = localStorage.getItem('dd_boothmic') || '';
  BOOTH.range = JSON.parse(localStorage.getItem('dd_boothrange') || 'null');
  BOOTH.gate = JSON.parse(localStorage.getItem('dd_boothgate') || 'null');
} catch (e) {
  quiet(e);
}
const boothStoreGate = () => {
  try {
    localStorage.setItem('dd_boothgate', JSON.stringify(BOOTH.gate));
  } catch (e) {
    quiet(e);
  }
};
const boothStoreRange = () => {
  try {
    localStorage.setItem('dd_boothrange', JSON.stringify(BOOTH.range));
  } catch (e) {
    quiet(e);
  }
};
/* the route fingerprint (§3.3): chosen mic + context rate + the mic track's read-back rate +
   a latency bucket. Any change re-triggers the gate. */
function boothFp() {
  const lat = Math.round((((ctx && ctx.outputLatency) || 0) + ((ctx && ctx.baseLatency) || 0)) * 1000) / 25;
  return [BOOTH.micId || 'route', ctx ? ctx.sampleRate : 0, boothMic.rateHz || '', lat].join('|');
}
/* is this device a Bluetooth headset mic (the §3.6 trap)? judged by its label, like micPickId */
const boothIsBtMic = d => !!(d && d.label && MIC_BT.test(d.label));
function boothMicName(d, i) {
  const l = (d.label || '').trim();
  if (boothIsBtMic(d)) return 'BLUETOOTH MIC';
  if (/usb/i.test(l)) return 'USB MIC';
  if (/headset|headphone|wired|earbud/i.test(l)) return 'HEADSET MIC';
  if (!l || /built-in|internal|phone|default/i.test(l)) return 'PHONE MIC';
  return l.toUpperCase().slice(0, 26);
}
async function boothDevices() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
  try {
    const L = (await navigator.mediaDevices.enumerateDevices()).filter(
      d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'communications'
    );
    return L;
  } catch (e) {
    quiet(e);
    return [];
  }
}

/* ================= THE GATE (§3) =================
   One ritual, two results: the probe clicks are a known signal at known times; their return in
   the mic is both the bleed verdict and the round-trip latency that aligns every take. */
function boothProbeAnalyse(x, sr, t0, clicks) {
  const hop = Math.round(sr * 0.01),
    E = [];
  for (let i = 0; i + hop <= x.length; i += hop) {
    let e = 0;
    for (let j = 0; j < hop; j++) e += x[i + j] * x[i + j];
    E.push(Math.sqrt(e / hop));
  }
  const rmsAt = (a, b) => {
    const i0 = Math.max(0, Math.floor(((a - t0) * sr) / hop)),
      i1 = Math.min(E.length, Math.ceil(((b - t0) * sr) / hop)),
      seg = E.slice(i0, Math.max(i0 + 1, i1)).sort((p, q) => p - q);
    return seg[Math.floor(seg.length / 2)] || 1e-6;
  };
  const floor = rmsAt(clicks[0] - BOOTH_CFG.floorSec - 0.1, clicks[0] - 0.08) || 1e-6,
    rets = [];
  for (const ct of clicks) {
    const a = ct + BOOTH_CFG.winMs[0] / 1000,
      b = ct + BOOTH_CFG.winMs[1] / 1000,
      i0 = Math.max(0, Math.floor(((a - t0) * sr) / hop)),
      i1 = Math.min(E.length, Math.ceil(((b - t0) * sr) / hop));
    let pk = 0,
      pi = -1;
    for (let i = i0; i < i1; i++)
      if (E[i] > pk) {
        pk = E[i];
        pi = i;
      }
    if (pi < 0) continue;
    /* the FIRST loud return, not the loudest (v2.138): above some 100 bpm the next click's return falls in this window too,
       equally loud, so the lags disagreed, no pattern was found and a speaker passed as headphones */
    for (let i = i0; i < pi; i++)
      if (E[i] >= pk * 0.6) {
        pi = i;
        break;
      }
    const db = 20 * Math.log10(pk / floor);
    if (db >= BOOTH_CFG.retDb) rets.push({ lag: (pi * hop) / sr + t0 - ct, db });
  }
  if (rets.length >= 2) {
    const lags = rets.map(r => r.lag).sort((p, q) => p - q),
      spread = (lags[lags.length - 1] - lags[0]) * 1000;
    if (spread <= BOOTH_CFG.lagSpreadMs) {
      const med = lags[Math.floor(lags.length / 2)],
        dbs = rets.map(r => r.db).sort((p, q) => p - q);
      return {
        found: true,
        lagMs: Math.round(med * 1000),
        bleedDb: Math.round(dbs[Math.floor(dbs.length / 2)]),
        n: rets.length
      };
    }
  }
  if (rets.length === 1)
    return { found: true, lagMs: Math.round(rets[0].lag * 1000), bleedDb: Math.round(rets[0].db), n: 1 };
  return { found: false, lagMs: null, bleedDb: 0, n: 0 };
}
async function boothRunCheck() {
  if (BOOTH.gateState === 'running') return;
  BOOTH.rangeRun = null; /* the gate check owns the mic and the screen: a range check in flight stops */
  BOOTH.gateState = 'running';
  BOOTH.gateTiles = null;
  boothGateSheet();
  try {
    if (!boothMic.stream) await boothMicOpen(BOOTH.micId || null);
    /* a narrowband route fails honestly before the probe (§3.6): it is phone-call quality */
    if (boothMic.rateHz && boothMic.rateHz <= BOOTH_CFG.narrowHz) {
      BOOTH.gateState = 'narrow';
      BOOTH.gateMsg = 'That mic runs at phone-call rate — not for singing. Pick another.';
      boothGateSheet();
      return;
    }
    /* wait for the floor window, then fire the clicks on the beat */
    const bl = 60 / S.bpm,
      t0c = ctx.currentTime + BOOTH_CFG.floorSec + 0.35,
      clicks = [];
    for (let k = 0; k < BOOTH_CFG.clicks; k++) {
      voxBeep(t0c + k * bl, BOOTH_CFG.clickHz, 0.035, BOOTH_CFG.clickGain);
      clicks.push(t0c + k * bl);
    }
    BOOTH.gateClicks = clicks;
    const waitMs = (t0c + (BOOTH_CFG.clicks - 1) * bl + BOOTH_CFG.winMs[1] / 1000 + 0.25 - ctx.currentTime) * 1000;
    await new Promise(r => setTimeout(r, Math.max(50, waitMs)));
    if (!BOOTH.open || BOOTH.view !== 'gate' || !boothMic.stream) return;
    const x = boothMicSlice(boothMic.t0, ctx.currentTime + 0.05),
      res = boothProbeAnalyse(x, ctx.sampleRate, boothMic.t0, clicks);
    if (res.found && res.bleedDb >= BOOTH_CFG.bleedDb) {
      BOOTH.gateState = 'fail';
      BOOTH.gate = null;
      boothStoreGate();
      /* plain words (UI audit Phase 1, 2026-12-21): the check is about headphones and delay,
         so the tiles say HEADPHONES and DELAY — never BLEED or LAG */
      BOOTH.gateTiles = { bleed: '✗ HEADPHONES NOT HEARD', lag: 'THE MIC HEARS THE SPEAKER' };
      BOOTH.gateMsg =
        'The band leaks into your mic. Put headphones on and check again, or sing without them.';
      boothGateSheet();
      return;
    }
    /* v2.138 a mic that gives nothing at all (muted, or taken by another app) also "heard no speaker": say so.
       Not a stop: a phone that gates a quiet room to pure silence is fine */
    let any = 0;
    for (let i = 0; i < x.length && !any; i += 5) any = Math.abs(x[i]) > 1e-7 ? 1 : 0;
    const est = !res.found,
      L = res.found ? res.lagMs : Math.round(((ctx.outputLatency || 0) + (ctx.baseLatency || 0)) * 1000 || 0);
    BOOTH.gate = { fp: boothFp(), L, est, bleedDb: res.bleedDb, at: Date.now() };
    boothStoreGate();
    BOOTH.gateState = 'pass';
    BOOTH.gateTiles = {
      bleed: '✓ HEADPHONES',
      lag:
        L > BOOTH_CFG.btWarnMs
          ? 'BIG DELAY: ' + L + ' MS'
          : '✓ DELAY FIXED'
    };
    if (!any) BOOTH.gateTiles.bleed = '? MIC IS SILENT';
    BOOTH.gateMsg = !any
      ? 'I hear nothing yet. Say something: the line above should move. If not, pick another mic.'
      : L > BOOTH_CFG.btWarnMs
        ? 'These headphones are ' + L + ' ms late. Wired ones sing much easier.'
        : 'All good. The groove loops, you sing. Every round is a new take.';
    boothGateSheet();
  } catch (e) {
    quiet(e);
    BOOTH.gateState = 'blocked';
    BOOTH.gateMsg = boothNoMic(e);
    boothGateSheet();
  }
}
/* RANGE CHECK (idea 4): 20 seconds, optional, framed as calibration — never a score.
   Sing low, hold; sing high, hold. The pitch tracker takes the stable middle of each.
   v1.969 FIX (Wim: "can't get past this screen"): (1) it read the window ending at ctx.currentTime,
   which the ScriptProcessor has not delivered yet (one 4096 chunk + input latency behind), so it
   heard zeros and always skipped; it now reads the newest CAPTURED samples. (2) RUN THE CHECK
   during a range check left its prompts over the gate's pass screen; one run token now lets the
   gate check (or a second tap on the button) cancel it cleanly, and try/finally always clears it.
   (3) the result line is shown (it was set after the bubble had stopped reading it).
   v2.135: each half waits (up to 10 s) for a note that is really held, about half a second, shows the note it
   hears, and keeps the lowest and the highest held one: the slide up to your top note no longer counts as it. */
const boothHeld = a => {
  const N = 6,
    out = [];
  for (let i = 0; i + N <= a.length; i++) {
    const w = a.slice(i, i + N).sort((x, y) => x - y);
    if (w[N - 1] - w[0] <= 2) out.push((w[2] + w[3]) / 2);
  }
  return out;
};
async function boothRangeCheck() {
  if (BOOTH.rangeRun) {
    BOOTH.rangeRun = null; /* the button reads STOP while it runs */
    BOOTH.gateMsg = '';
    if (BOOTH.open && BOOTH.view === 'gate') boothGateSheet();
    return;
  }
  if (!boothMic.stream) {
    try {
      await boothMicOpen(BOOTH.micId || null);
    } catch (e) {
      quiet(e);
      return;
    }
  }
  const run = {},
    live = () => BOOTH.rangeRun === run && !!boothMic.stream,
    got = { lo: [], hi: [] },
    phase = async (key, line) => {
      BOOTH.rangeMsg = line;
      if (BOOTH.open && BOOTH.view === 'gate') boothGateSheet();
      const t0 = performance.now(),
        len = boothPitchLen(ctx.sampleRate);
      let done = false,
        said = '';
      while (live() && performance.now() < t0 + (done ? 4200 : 10000)) {
        if (boothMic.t0 != null) {
          const tEnd = boothMic.t0 + boothMic.n / ctx.sampleRate,
            x = boothMicSlice(tEnd - 0.09, tEnd);
          if (x.length >= len) {
            const p = boothPitchWindow(x.subarray(x.length - len), ctx.sampleRate);
            if (p) {
              got[key].push(p.midi);
              const h = boothHeld(got[key]);
              done = key === 'lo' ? h.length > 0 : h.some(m => m > Math.min(...boothHeld(got.lo)) + 2);
              const say = line + ' ' + boothNoteName(p.midi),
                bub = document.querySelector('.booth-bubble');
              if (say !== said && bub && BOOTH.open && BOOTH.view === 'gate') bub.textContent = said = say;
            }
          }
        }
        await new Promise(r => setTimeout(r, 70));
      }
    };
  BOOTH.rangeRun = run;
  try {
    await phase('lo', 'Sing your lowest comfy note — hold it…');
    if (live()) await phase('hi', 'Now your highest comfy note — hold it…');
  } catch (e) {
    quiet(e);
  } finally {
    if (BOOTH.rangeRun === run) BOOTH.rangeRun = null;
    else return; /* cancelled: the gate check or STOP owns the screen now */
  }
  const hl = boothHeld(got.lo),
    hh = boothHeld(got.hi),
    lo = hl.length ? Math.min(...hl) : null,
    hi = hh.length ? Math.max(...hh) : null;
  if (lo != null && hi != null && hi > lo + 2) {
    BOOTH.range = { lo: Math.round(lo * 10) / 10, hi: Math.round(hi * 10) / 10, at: Date.now() };
    boothStoreRange();
    BOOTH.rangeMsg = 'Got it: ' + boothNoteName(lo) + ' to ' + boothNoteName(hi) + '. The hook now sits in your range.';
  } else BOOTH.rangeMsg = 'Couldn\u2019t hear that clearly. Try again, a bit louder.';
  BOOTH.gateMsg = BOOTH.rangeMsg; /* the bubble reads gateMsg once the run is over */
  if (BOOTH.open && BOOTH.view === 'gate') boothGateSheet();
}
const boothRangeText = () =>
  BOOTH.range ? boothNoteName(BOOTH.range.lo) + ' – ' + boothNoteName(BOOTH.range.hi) : null;
/* the guide-octave rule (idea 4), v2.138: the melody line is drawn, and its start note given, in the octave that
   suits the voice: the one with the most notes inside MY RANGE, else around the middle of a voice (D4). It used to
   drop one octave at most, and only with a range: a hook at A5-C6 stayed far above any man */
function boothGuideOctave(ghost) {
  if (!ghost.length) return 0;
  const R = BOOTH.range,
    mid = R ? (R.lo + R.hi) / 2 + 2 : 62,
    m = ghost.map(g => g.midi).sort((a, b) => a - b),
    med = m[m.length >> 1];
  let best = 0,
    bs = -1e9;
  for (const o of [0, -12, -24, 12]) {
    const inside = R ? m.filter(q => q + o >= R.lo - 0.5 && q + o <= R.hi + 0.5).length / m.length : 0,
      sc = inside * 100 - Math.abs(med + o - mid);
    if (sc > bs) {
      bs = sc;
      best = o;
    }
  }
  return best;
}
/* sung an octave under or over the line? Then the line moves to the voice, not the other way round */
function boothFollowOctave(ses) {
  const st = sd(),
    D = [];
  for (const p of ses.pitchPts) {
    if (p.r == null) continue;
    const g = ses.ghost.find(q => p.x >= q.step * st && p.x < (q.step + Math.max(1, q.len)) * st);
    if (g) D.push(p.r - (g.midi + ses.gOct));
  }
  if (D.length < 8) return;
  D.sort((a, b) => a - b);
  const k = Math.round(D[D.length >> 1] / 12);
  if (k) ses.gOct += 12 * k;
}
/* how many of the sung notes sit on a note of the key (within a third of a semitone). Cheap: it uses the live line's
   own readings, nothing is analysed again while the band plays. {n, ok} */
function boothInKey(pts) {
  const notes = [];
  let run = [],
    last = null;
  const end = () => {
    if (run.length >= 2) {
      const s = [...run].sort((a, b) => a - b);
      notes.push(s[s.length >> 1]);
    }
    run = [];
  };
  for (const p of pts || []) {
    if (p.r == null) continue;
    if (last && (p.x - last.x > 0.15 || Math.abs(p.r - last.r) > 0.6)) end();
    run.push(p.r);
    last = p;
  }
  end();
  return { n: notes.length, ok: notes.filter(m => Math.abs(m - snapScale(m)) <= 0.35).length };
}
const boothOffKey = v => !!(v && v.key && v.key.n >= 4 && v.key.ok / v.key.n < 0.6);

/* why there is no microphone, and what to do about it. CHECK AGAIN asks the browser again: a second no says so */
function boothNoMic(e) {
  const n = (e && e.name) || '',
    again = BOOTH.noMic ? 'Still no luck. ' : '';
  BOOTH.noMic = true;
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return again + 'You need a microphone to sing here, and I find none on this device. FILE, on the VOCALS page, takes a recording you have.';
  if (n === 'NotReadableError' || n === 'AbortError') return again + 'Another app is using the microphone. Close that app, then CHECK AGAIN.';
  if (standalone()) return again + 'The microphone is not allowed for Groove. Allow it in your phone settings, under Apps, then CHECK AGAIN.';
  return again + 'The browser keeps the microphone shut. Tap the icon left of the web address, allow the microphone, then CHECK AGAIN.';
}

function boothGateSheet() {
  BOOTH.view = 'gate';
  sheet(b => {
    const wrap = el('div', 'booth-wrap'),
      bub = el('p', 'booth-bubble'),
      lolaF = typeof bandFaceEl === 'function' ? bandFaceEl('lead', 'singface') : el('span');
    const st = BOOTH.gateState;
    bub.textContent =
      st === 'running'
        ? 'Checking. Stay quiet for a moment…'
        : BOOTH.rangeRun
          ? BOOTH.rangeMsg || ''
          : BOOTH.gateMsg || 'Ready, darling?';
    const mid = el('div', 'booth-grow');
    /* the live input strip (§4.5): the room tone, then the probe clicks landing as spikes */
    const cv = el('canvas', 'booth-wave booth-strip');
    cv.width = 760;
    cv.height = 150;
    mid.append(cv);
    BOOTH.el.gateCv = cv;
    /* v2.143 what will happen, in three steps, where a big hole used to be */
    if (!BOOTH.gateTiles && st !== 'running' && !BOOTH.rangeRun && st !== 'blocked') {
      const ol = el('ol', 'vpsteps');
      ['Headphones on', 'Tap CHECK, stay quiet', 'Sing!'].forEach(t => ol.append(el('li', '', t)));
      mid.prepend(ol);
    }
    if (BOOTH.gateTiles) {
      const tiles = el('div', 'booth-grow');
      tiles.append(el('div', 'booth-vchip', BOOTH.gateTiles.bleed), el('div', 'booth-vchip', BOOTH.gateTiles.lag));
      mid.append(tiles);
    }
    wrap.append(lolaF, bub, mid);
    /* the mic row (§3.1 step 0): the stored pick, or the mic the live stream is actually on */
    let cur = BOOTH.devices.find(d => (d.deviceId === 'default' ? '' : d.deviceId) === BOOTH.micId);
    if (!cur && boothMic.stream) {
      const lab = (boothMic.stream.getAudioTracks()[0] || {}).label || '';
      cur = BOOTH.devices.find(d => d.label === lab) || BOOTH.devices.find(d => !boothIsBtMic(d)) || BOOTH.devices[0];
    }
    const micRow = btn('🎙 ' + (cur ? boothMicName(cur) : 'PHONE MIC') + ' ▾', () => boothMicSheet());
    /* v2.143 the same places in every state: the one gold button, then MIC and MY RANGE, then the ways out */
    const again = st === 'pass' ? btn('↻ CHECK AGAIN', () => boothRunCheck()) : null;
    wrap.append(
      row(
        st === 'pass'
          ? btn('● START SINGING', () => boothRollOpen(), 'gold')
          : btn(st === 'fail' || st === 'narrow' || st === 'blocked' ? '↻ CHECK AGAIN' : '▶ CHECK', () => boothRunCheck(), 'gold')
      ),
      row(
        micRow,
        btn(BOOTH.rangeRun ? '■ STOP' : BOOTH.range ? '♪ ' + boothRangeText() : '♪ MY RANGE', () => boothRangeCheck())
      )
    );
    wrap.append(
      row(
        /* v2.138 the way in without headphones: the simple recorder (the band stays quiet while you sing) */
        again ||
          btn('NO HEADPHONES', () => {
            const k = BOOTH.pad;
            boothClosed();
            S.voxQuick = k;
            voxSheet(k, 'get');
          }),
        btn('CLOSE', () => {
          boothClosed();
          closeSheet();
        })
      )
    );
    b.append(wrap);
    boothStripLoop();
  });
}
/* the gate's input strip: live room tone in cream, the probe's clicks as gold spikes */
function boothStripLoop() {
  cancelAnimationFrame(BOOTH.stripRaf || 0);
  const draw = () => {
    if (!BOOTH.open || BOOTH.view !== 'gate') return;
    const cv = BOOTH.el.gateCv;
    if (cv && cv.isConnected && boothMic.t0 != null) {
      const g = cv.getContext('2d'),
        W = cv.width,
        H = cv.height,
        now = ctx.currentTime,
        span = 4.5,
        pk = boothPeaks(now - span, now, W);
      g.clearRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.05)';
      g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.18)';
      g.beginPath();
      g.moveTo(0, H / 2);
      g.lineTo(W, H / 2);
      g.stroke();
      g.fillStyle = '#f2e8d5';
      for (let x = 0; x < W; x++) {
        const mn = pk[x * 2],
          mx = pk[x * 2 + 1],
          y0 = H / 2 - mx * H * 0.48,
          y1 = H / 2 - mn * H * 0.48;
        g.fillRect(x, y0, 1, Math.max(1, y1 - y0));
      }
      if (BOOTH.gateClicks)
        for (const ct of BOOTH.gateClicks) {
          const x = W - ((now - ct) / span) * W;
          if (x < 0 || x > W) continue;
          g.fillStyle = '#e9b949';
          g.fillRect(x - 1, 6, 3, H - 12);
        }
    }
    BOOTH.stripRaf = requestAnimationFrame(draw);
  };
  draw();
}
/* the mic picker: every input the device offers; a Bluetooth headset mic is listed but
   never a record source (§3.6) — tapping it steers the pick to the phone mic */
function boothMicSheet() {
  sheet(b => {
    const wrap = el('div', 'booth-wrap');
    wrap.append(el('p', 'booth-bubble', 'Pick the mic, darling.'));
    const list = el('div', 'booth-grow');
    if (!BOOTH.devices.length) list.append(el('p', 'booth-hint', 'No mics listed — allow the microphone first.'));
    BOOTH.devices.forEach((d, i) => {
      const id = d.deviceId === 'default' ? '' : d.deviceId,
        bt = boothIsBtMic(d),
        r = btn('', () => {
          if (bt) {
            const ph = BOOTH.devices.find(q => !boothIsBtMic(q));
            BOOTH.micId = ph ? (ph.deviceId === 'default' ? '' : ph.deviceId) : '';
            BOOTH.gateMsg = 'Phone mic it is — that one\u2019s call quality. The check runs on the phone mic.';
          } else {
            BOOTH.micId = id;
            BOOTH.gateMsg = '';
          }
          try {
            localStorage.setItem('dd_boothmic', BOOTH.micId);
          } catch (e) {
            quiet(e);
          }
          /* a different mic is a different bleed and a different lag: the pass dies (§3.3) */
          BOOTH.gate = null;
          boothStoreGate();
          BOOTH.gateState = 'idle';
          BOOTH.gateTiles = null;
          boothMicClose();
          boothGateSheet();
          boothMicOpen(BOOTH.micId || null).catch(quiet);
        });
      r.classList.add('booth-microw');
      if (bt) r.classList.add('off');
      if (!bt && id === BOOTH.micId) r.classList.add('pick');
      r.append(el('span', '', (bt ? '✗ ' : '') + boothMicName(d, i)));
      if (bt) r.append(el('small', '', 'PHONE-CALL QUALITY — NOT FOR SINGING'));
      list.append(r);
    });
    wrap.append(list);
    wrap.append(
      row(
        btn('◂ BACK', () => {
          BOOTH.view = 'gate';
          boothGateSheet();
        })
      )
    );
    b.append(wrap);
  });
}

/* ================= ROLLING (§4.1) ================= */
const BOOTH_DIRS = { laid: 'LAID BACK', push: 'PUSH IT', whisper: 'WHISPER IT', full: 'FULL VOICE' };
const boothNoteName = m => {
  const N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
    r = Math.round(m);
  return N[((r % 12) + 12) % 12] + (Math.floor(r / 12) - 1);
};
function boothSesChunk() {
  /* capture chunks need no per-chunk work: peaks and pitch pull from the stream buffer
     on their own clocks (the rAF loop), never in the record path */
}
function boothApplyGuide() {
  const ses = BOOTH.ses;
  if (!ses || !M.lead || !ctx) return;
  try {
    M.lead.gain.setTargetAtTime(partGain('lead') * [0, 0.22, 0.5][ses.guideLvl], ctx.currentTime, 0.05);
  } catch (e) {
    quiet(e);
  }
}
/* v2.143 suggested words are off until you ask for them (Wim), and the choice is remembered. The WORDS button used to be FREE PASS:
   it also switched off the timing and key marks. Words you typed yourself always show */
function boothWordsPref() {
  try {
    return localStorage.getItem('dd_boothwords') === '1';
  } catch (e) {
    return false;
  }
}
function boothLinesBuild(ses) {
  const wins = ses.loopBars / 2,
    out = [];
  for (let w = 0; w < wins; w++) {
    let text = (BOOTH.own && BOOTH.own.gid === BOOTH.gid && BOOTH.own[w]) || (w === 0 && S.vox[ses.pad] && S.vox[ses.pad].line) || null,
      entry = null;
    const own = !!text;
    if (!text) {
      entry = dealLyric();
      text = entry.p;
    }
    const onsets = ses.ghost.filter(g => g.step >= w * 32 && g.step < w * 32 + 32).map(g => g.step - w * 32);
    out.push({ p: text, entry, own, fit: boothFitLine(text, onsets, sd()) });
  }
  return out;
}
async function boothRollOpen() {
  if (BOOTH.ses) {
    boothRollSheet(); /* a session is already rolling: just show it */
    return;
  }
  BOOTH.view = 'roll';
  if (!boothMic.stream) {
    try {
      await boothMicOpen(BOOTH.micId || null);
    } catch (e) {
      quiet(e);
      BOOTH.gateState = 'blocked';
      BOOTH.gateMsg = boothNoMic(e);
      boothGateSheet();
      return;
    }
  }
  /* the route changed under the stored pass (read-back rate is the tripwire, §3.3) */
  if (!BOOTH.gate || boothFp() !== BOOTH.gate.fp) {
    BOOTH.gate = null;
    boothStoreGate();
    BOOTH.gateState = 'idle';
    BOOTH.gateMsg = 'Your headphones or mic changed. Check again.';
    boothGateSheet();
    return;
  }
  const ses = (BOOTH.ses = {
    pad: BOOTH.pad,
    takes: [],
    loopBars: S.loop8 ? 8 : 4,
    beat: 60 / S.bpm,
    cx: ctx, // the engine this session's pass times are scheduled on (a rebuild moves it)
    punchArm: null, // bar (or [bar, bar] for a line) armed for the next pass's punch-in
    punchBars: null, // the bars the in-flight pass is punching (derived at schedule time)
    punchPick: false, // the rolling screen is waiting for a bar tap to arm
    state: 'count',
    firstPass: true,
    lastBarDone: true,
    words: boothWordsPref(),
    dir: null,
    nextDir: null,
    lastDir: null,
    lineChanged: false,
    medHist: [],
    streakCode: null,
    streakN: 0,
    goodStreak: 0,
    guideLvl: S.voxGuide ? 2 : 0,
    tracker: new BoothPitchTracker(),
    pitchPts: [],
    lastPitchT: 0,
    pitchBackoff: 0,
    sel: -1,
    bestIdx: -1,
    binnedNote: null,
    verdict: null,
    winShown: -1
  });
  ses.barDur = 4 * ses.beat;
  ses.loopDur = ses.loopBars * ses.barDur;
  /* the turnaround bar (the loop's last bar played twice via the sequencer's own barLoop)
     keeps the progression aligned pass after pass; 4-bar loops only — an 8-bar phrase's
     halves would swap. Without it, passes run back-to-back with quiet overlay beeps. */
  ses.turn = ses.loopBars === 4 && S.barLoop == null && S.mode !== 'track';
  ses.barLoopSet = false;
  ses.ghost = boothGuideLine();
  ses.gOct = boothGuideOctave(ses.ghost);
  ses.lines = boothLinesBuild(ses);
  window.boothMutePad = ses.pad;
  if (M.out) M.out.gain.setTargetAtTime(0.71, ctx.currentTime, 0.05); /* the band, 3 dB down */
  boothApplyGuide();
  if (!S.playing) start();
  boothRollSheet();
  /* takes this groove already has (§5.4) rejoin the session */
  boothTakeMeta(BOOTH.gid, 'lead').then(metas => {
    if (BOOTH.ses !== ses) return;
    const have = new Set(ses.takes.map(t => t.id));
    metas.forEach(m => {
      if (!have.has(m.id)) ses.takes.push({ ...m, buf: null });
    });
    ses.takes.sort((a, b) => a.n - b.n);
    boothBest(ses);
  });
  boothSchedPass(true);
  cancelAnimationFrame(BOOTH.raf || 0);
  BOOTH.raf = requestAnimationFrame(boothTick);
}
function boothSchedPass(first) {
  const ses = BOOTH.ses;
  ses.cx = ctx; /* every schedule is on the current engine's clock by construction */
  /* an armed punch rides this pass: the pass still rolls whole, only the armed bars land */
  ses.punchBars =
    ses.punchArm == null ? null : Array.isArray(ses.punchArm) ? [...ses.punchArm] : [ses.punchArm];
  if (first) {
    const step = sd(),
      stepsLoop = ses.loopBars * 16;
    let B = (Math.floor(S.vstep / stepsLoop) + 1) * stepsLoop,
      tB = S.nextT + (B - S.vstep) * step;
    if (tB - ctx.currentTime < ses.barDur * 1.05) tB += ses.loopDur;
    ses.passStart = tB;
  }
  ses.passEnd = ses.passStart + ses.loopDur;
  ses.countFrom = ses.passStart - ses.barDur;
  ses.state = 'count';
  ses.lastBarDone = false;
  ses.dir = ses.nextDir;
  ses.nextDir = null;
  ses.pitchPts = [];
  ses.tracker = new BoothPitchTracker();
  ses.lastPitchT = 0;
  ses.winShown = -1;
  /* the count-in: beeps on the count bar's beats; the first pass also gets the start note */
  const bl = ses.beat,
    g = ses.turn || first ? 0.16 : 0.09;
  for (let k = 0; k < 4; k++) voxBeep(ses.countFrom + k * bl, k === 0 ? 1600 : 1100, 0.035, g);
  if (first) {
    /* v2.138 the melody line's first note (it was always the key's own note, wherever the line began) */
    let m = ses.ghost.length ? ses.ghost[0].midi + ses.gOct : 60 + (((S.key % 12) + 12) % 12);
    if (!ses.ghost.length && m > 67) m -= 12;
    voxBeep(ses.countFrom, 440 * Math.pow(2, (m - 69) / 12), bl * 3.5, 0.08, 'triangle');
    voxBeep(ses.countFrom, 440 * Math.pow(2, (m - 81) / 12), bl * 3.5, 0.045, 'sawtooth');
  }
}
/* the pass's last bar begins: arm the turnaround repeat, or lay the quiet count beeps over it */
function boothLastBar() {
  const ses = BOOTH.ses;
  ses.lastBarDone = true;
  if (ses.turn) {
    S.barLoop = ses.loopBars - 1;
    ses.barLoopSet = true;
  } else if (!ses.firstPass) {
    const bl = ses.beat,
      from = ses.passEnd - ses.barDur;
    for (let k = 0; k < 4; k++) voxBeep(from + k * bl, k === 0 ? 1600 : 1100, 0.035, 0.09);
  }
}
const boothHookT = ses => (ses.ghost || []).map(g => g.step * sd());
function boothMeasure(buf, ses) {
  const d = buf.getChannelData(0),
    sr = buf.sampleRate;
  let pk = 0;
  for (let i = 0; i < d.length; i++) {
    const v = Math.abs(d[i]);
    if (v > pk) pk = v;
  }
  const peakDb = 20 * Math.log10(pk || 1e-6),
    beatSec = 60 / S.bpm,
    stats = boothPocketStats(boothOnsets(buf), beatSec, BOOTH_CFG.prerollMs / 1000, ses.loopDur, boothHookT(ses)),
    barN = Math.round(ses.barDur * sr),
    off = Math.round((BOOTH_CFG.prerollMs / 1000) * sr),
    rms = [];
  let mx = 0;
  for (let b = 0; b < ses.loopBars; b++) {
    let e = 0,
      cnt = 0;
    for (let i = off + b * barN; i < Math.min(d.length, off + (b + 1) * barN); i += 4) {
      e += d[i] * d[i];
      cnt++;
    }
    const r = cnt ? Math.sqrt(e / cnt) : 0;
    rms.push(r);
    if (r > mx) mx = r;
  }
  return {
    peakDb,
    stats,
    medMs: stats.medMs,
    voicedBars: rms.map(r => r > Math.max(0.003, mx * 0.22)),
    barsWithLine: Array.from({ length: ses.loopBars }, (_, b) => {
      /* only a bar whose words are on the screen can be "empty"; without words a rest is your own choice */
      const L = ses.lines[Math.floor(b / 2)];
      return !!L && !!(ses.words || L.own);
    })
  };
}
/* a punch take's verdict is scoped to the bar it re-sang (§4.3): the pocket statistics of
   the onsets inside that bar alone — the whole-loop statistics would grade singing the
   punch never claimed. onsets are boothOnsets of the whole take buffer (buffer time);
   a bar's span starts after the kept pre-roll. Pure: synthetic sets are tested. */
function boothBarStats(onsets, bar, barDurSec, beatSec, loopDurSec, hook) {
  const pre = BOOTH_CFG.prerollMs / 1000,
    a = pre + bar * barDurSec,
    b = a + barDurSec;
  return boothPocketStats(
    (onsets || []).filter(t => t >= a && t < b),
    beatSec,
    pre,
    loopDurSec,
    hook && hook.filter(t => t >= bar * barDurSec - 0.001 && t < (bar + 1) * barDurSec - 0.001)
  );
}
/* a bar's own peak (dBFS) inside a take buffer — the punch's clip/dead judgements read the
   bar that was re-sung, not the loudest moment of the sing-along around it. Pure. */
function boothSpanPeakDb(buf, bar, barDurSec) {
  const d = buf.getChannelData(0),
    sr = buf.sampleRate,
    pre = Math.round((BOOTH_CFG.prerollMs / 1000) * sr),
    barN = Math.round(barDurSec * sr),
    a = pre + bar * barN,
    b = Math.min(d.length, a + barN);
  let pk = 0;
  for (let i = a; i < b; i++) {
    const v = Math.abs(d[i]);
    if (v > pk) pk = v;
  }
  return 20 * Math.log10(pk || 1e-6);
}
/* Lola's suggested best: the best pocket among judged takes (she suggests, never decides).
   A punch take is never the suggestion — its pocket is scoped to one bar, not the loop. */
function boothBest(ses) {
  const nv = t => ((t.verdict && t.verdict.voicedBars) || []).filter(Boolean).length,
    full = Math.max(1, ...ses.takes.filter(t => t.punchBar == null).map(nv));
  let bi = -1,
    bs = -1e9;
  ses.takes.forEach((t, i) => {
    if (t.punchBar != null) return;
    if (!t.verdict || t.verdict.pocket == null) return;
    const K = t.verdict.key,
      sc = t.verdict.pocket * 1000 - Math.abs(t.verdict.medMs || 0) - (K && K.n >= 4 ? 600 * (1 - K.ok / K.n) : 0) -
      (t.verdict.code === 'missed' ? 1000 : t.verdict.voicedBars && nv(t) < full ? 1000 * (1 - nv(t) / full) : 0); /* a take stopped halfway is never the suggestion while a whole one is there */
    if (sc > bs) {
      bs = sc;
      bi = i;
    }
  });
  ses.bestIdx = bi;
}
/* v2.138: three takes late (or early) by the same amount are the phone's delay, which a check with sealed headphones can only
   guess. It used to ask for a new check, which guessed the same again. Now the delay is learned here: the takes of
   this session move by it, and every next pass is cut with it */
function boothLineUp(ses, ms) {
  const G0 = BOOTH.gate;
  if (!G0) return;
  const L0 = G0.L,
    L1 = Math.max(0, Math.min(600, L0 + ms)),
    d = L1 - L0;
  if (!d) return;
  G0.L = L1;
  boothStoreGate();
  ses.medHist = [];
  for (const t of ses.takes) {
    if (!t.buf || t.latUsed !== L0 || t.punchBar != null) continue;
    const a = t.buf.getChannelData(0),
      k = Math.round((d / 1000) * t.buf.sampleRate),
      nb = ctx.createBuffer(1, a.length, t.buf.sampleRate),
      o = nb.getChannelData(0);
    if (k > 0) o.set(a.subarray(Math.min(a.length, k)));
    else o.set(a.subarray(0, Math.max(0, a.length + k)), -k);
    t.buf = nb;
    t.latUsed = L1;
    const c = Math.round((d / 1000 / t.buf.duration) * 240),
      mv = (arr, w, fill) =>
        arr.map((_, i) => {
          const j = i + c * w;
          return j >= 0 && j < arr.length ? arr[j] : fill;
        });
    if (t.peaks) t.peaks = mv(t.peaks, 2, 0);
    if (t.trace) t.trace = { m: mv(t.trace.m, 1, -1), c: mv(t.trace.c, 1, 0) };
    if (t.verdict) {
      const m = boothMeasure(nb, ses),
        j = boothJudge({ ...m, n: t.n }, {}),
        pb = {};
      for (const b in m.stats.perBar) pb[b] = Math.round(m.stats.perBar[b].medMs);
      Object.assign(t.verdict, {
        code: j.code,
        medMs: m.medMs == null ? null : Math.round(m.medMs),
        pocket: Math.round(m.stats.pocket * 100) / 100,
        perBar: pb
      });
    }
    boothTakePut(t, nb);
  }
}
function boothFinishPass() {
  const ses = BOOTH.ses,
    L = BOOTH.gate ? BOOTH.gate.L : 0,
    tA = ses.passStart + L / 1000 - BOOTH_CFG.prerollMs / 1000,
    data = boothMicSlice(tA, ses.passStart + L / 1000 + ses.loopDur),
    buf = ctx.createBuffer(1, Math.max(1, data.length), ctx.sampleRate);
  buf.getChannelData(0).set(data);
  const pkArr = boothPeaks(tA, tA + ses.loopDur, 240),
    peaks = [];
  for (let i = 0; i < 240; i++) peaks.push(pkArr[i * 2], pkArr[i * 2 + 1]);
  let turn = false;
  if (ses.barLoopSet) {
    S.barLoop = null;
    ses.barLoopSet = false;
    turn = true;
  }
  const n = ses.takes.filter(t => t.slot === 'lead').length + 1,
    meas = boothMeasure(buf, ses),
    dead = meas.peakDb < BOOTH_CFG.deadDb || !meas.voicedBars.some(Boolean);
  if (ses.punchBars && ses.punchBars.length) {
    /* PUNCH-IN (§4.3): the pass rolled whole — the singer heard the full loop and could
       sing along — but only the armed bars LAND: one punch take per bar, its verdict
       scoped to that bar alone, written straight into the comp map for its bar. The
       take that served the bar before is never destroyed; reassigning the bar back on
       the comp screen is the undo. A bar that comes back unvoiced lands nothing and
       the arm stays up for the re-roll, like a dead take. */
    const ons = boothOnsets(buf),
      made = [];
    let lastJd = null;
    for (const bar of ses.punchBars) {
      if (!meas.voicedBars[bar]) continue;
      const pkDb = boothSpanPeakDb(buf, bar, ses.barDur);
      if (pkDb < BOOTH_CFG.deadDb) continue;
      const stats = boothBarStats(ons, bar, ses.barDur, ses.beat, ses.loopDur, boothHookT(ses)),
        nB = ses.takes.filter(t => t.slot === 'lead').length + 1,
        jd = boothJudge(
          {
            n: nB,
            peakDb: pkDb,
            voicedBars: Array.from({ length: ses.loopBars }, (_, i) => i === bar),
            barsWithLine: Array.from({ length: ses.loopBars }, (_, i) =>
              i === bar ? meas.barsWithLine[bar] : false
            ),
            stats,
            medMs: stats.medMs
          },
          {}
        );
      jd.tag = jd.tag.replace(/^(TAKE \d+)/, '$1 · ✂ BAR ' + (bar + 1));
      const pbm = stats.perBar[bar];
      const rec = boothTakeRec(
        ses,
        nB,
        buf,
        peaks,
        {
          code: jd.code,
          medMs: stats.medMs == null ? null : Math.round(stats.medMs),
          pocket: Math.round(stats.pocket * 100) / 100,
          voicedBars: meas.voicedBars,
          peakDb: Math.round(pkDb * 10) / 10,
          perBar: { [bar]: pbm && pbm.medMs != null ? Math.round(pbm.medMs) : null }
        },
        boothTraceReduce(ses.pitchPts, L / 1000, BOOTH_CFG.prerollMs / 1000, ses.loopDur)
      );
      rec.punchBar = bar;
      ses.takes.push(rec);
      boothTakePut(rec, buf);
      made.push(rec);
      lastJd = jd;
      ses.lastPocket = stats;
    }
    if (made.length) {
      if (!ses.comp) boothCompLoad(ses);
      for (const rec of made) ses.comp.map[rec.punchBar] = rec.id;
      boothCompSave(ses);
      boothCapNote(ses);
      ses.punchArm = null; /* the fix landed: the arm comes down */
      ses.verdict = lastJd;
    } else {
      ses.lastPocket = null;
      ses.verdict = { code: 'dead', tag: '', say: 'Didn\u2019t hear that bar, darling — again.' };
    }
  } else if (dead) {
    ses.verdict = {
      code: 'dead',
      tag: '',
      say: 'Didn\u2019t hear you — closer to the mic, sing out! Again.'
    };
  } else {
    if (meas.stats.n >= 2 && meas.medMs != null) ses.medHist.push(meas.medMs);
    const h = ses.medHist.slice(-3),
      calib =
        h.length >= 3 &&
        Math.max(...h) - Math.min(...h) <= 10 &&
        Math.abs(h.reduce((a, b) => a + b, 0) / 3) >= 40,
      key = boothInKey(ses.pitchPts),
      jd = boothJudge({ ...meas, n }, {});
    ses.verdict = jd;
    if (['pocket', 'feel', 'steady'].includes(jd.code) && boothOffKey({ key }))
      jd.say =
        'On the beat, but ' + (key.n - key.ok) + ' of ' + key.n + ' notes are off the key. Listen for your start note.';
    /* the verdict stores the per-bar medians (the comp screen's timing sub-lines read them) and
       the pass leaves its X-RAY behind: the live pitch points, reduced onto the peaks' grid */
    const perBar = {};
    for (const b in meas.stats.perBar) perBar[b] = Math.round(meas.stats.perBar[b].medMs);
    const rec = boothTakeRec(
      ses,
      n,
      buf,
      peaks,
      {
        code: jd.code,
        medMs: meas.medMs == null ? null : Math.round(meas.medMs),
        pocket: Math.round(meas.stats.pocket * 100) / 100,
        voicedBars: meas.voicedBars,
        peakDb: Math.round(meas.peakDb * 10) / 10,
        perBar,
        key
      },
      boothTraceReduce(ses.pitchPts, L / 1000, BOOTH_CFG.prerollMs / 1000, ses.loopDur)
    );
    ses.takes.push(rec);
    if (calib) {
      const ms = Math.round(h.reduce((a, b) => a + b, 0) / 3);
      boothLineUp(ses, ms);
      ses.verdict = boothJudge({ ...meas, n, medMs: ms }, { calib: true });
    } else boothTakePut(rec, buf);
    boothFollowOctave(ses);
    boothCapNote(ses);
    boothBest(ses);
    /* direction dealing (§11.4): streaks deal the contrast; never on the first pass,
       never over a fault verdict */
    if (jd.code === ses.streakCode) ses.streakN++;
    else {
      ses.streakCode = jd.code;
      ses.streakN = 1;
    }
    /* never on the session's first pass: after one take there is nothing to contrast yet */
    if (ses.streakN >= 2 && ses.takes.length >= 2) {
      if (jd.code === 'pocket' || jd.code === 'feel') ses.nextDir = ses.lastDir === 'laid' ? 'push' : 'laid';
      else if (jd.code === 'drag') ses.nextDir = 'push';
      else if (jd.code === 'rush') ses.nextDir = 'laid';
      if (ses.nextDir) ses.lastDir = ses.nextDir;
      ses.streakN = 0;
    }
    if (ses.lineChanged && !ses.nextDir) {
      const e0 = ses.lines[0] && ses.lines[0].entry;
      if (e0 && (e0.c === 'chant' || e0.e === 'high')) ses.nextDir = 'push';
      else if (e0 && e0.c === 'spoken') ses.nextDir = 'whisper';
      if (ses.nextDir) ses.lastDir = ses.nextDir;
    }
    ses.lineChanged = false;
    /* the guide fader (idea 2): as verdicts hold, Lola fades FULL to GHOST — conservatively,
       and never after the singer has touched the fader himself */
    if (jd.code === 'pocket' || jd.code === 'feel') ses.goodStreak++;
    else ses.goodStreak = 0;
    if (ses.goodStreak >= 2 && ses.guideLvl === 2 && !BOOTH.guideTouched) {
      ses.guideLvl = 1;
      boothApplyGuide();
      boothGuideBtn();
    }
  }
  /* a punch pass set its own lastPocket above (the re-sung bar's onsets, nothing else) */
  if (!(ses.punchBars && ses.punchBars.length)) ses.lastPocket = dead ? null : meas.stats;
  boothMicDrop(ses.passStart - 0.25);
  if (BOOTH.routeDirty) {
    boothToGate('Your headphones or mic changed. Check again.');
    return;
  }
  if (ses.stopAfterPass) {
    /* UI audit Phase 7 (§32): I'M DONE was pressed mid-pass — this pass is the last one,
       no next pass is scheduled (boothDone draws the DONE sheet over it) */
    ses.stopAfterPass = false;
    ses.firstPassDone = true;
    boothVerdictShow();
    return;
  }
  ses.passStart = ses.passEnd + (turn ? ses.barDur : 0);
  ses.firstPassDone = true;
  boothSchedPass(false);
  boothVerdictShow();
}
function boothTakeRec(ses, n, buf, peaks, verdict, trace) {
  return {
    id: BOOTH.gid + ':lead:' + n,
    grooveId: BOOTH.gid,
    slot: 'lead',
    n,
    at: Date.now(),
    bars: ses.loopBars,
    punchBar: null,
    latUsed: BOOTH.gate ? BOOTH.gate.L : 0,
    rateHz: boothMic.rateHz || 0,
    routeFp: BOOTH.gate ? BOOTH.gate.fp : '',
    dir: ses.dir || null,
    harm: null,
    tail: false,
    free: false,
    gOct: ses.gOct || 0 /* the guide octave this take was sung against (the X-RAY's and tune plan's frame) */,
    sung: {
      /* the musical context the take was sung against — progression, key, tempo. The queued
         progression-change handling (Wim, 2026-12-16) binds a kept vocal to these chords: a
         later progression edit measures the stored trace against the new chords and reports
         per bar what fits and what rubs; nothing ever re-harmonises the recorded take */
      slots: [...(S.slots || [])],
      key: S.key,
      bpm: S.bpm
    },
    trace: trace || null /* the TAKE X-RAY (§12 idea 6): {m: midi×10|−1, c: 0..100} on the 240-col grid */,
    tune: null /* TUNE THE KEEPER metadata ({amount}) — the raw audio is never written back */,
    peaks,
    lines: ses.lines.map(l => l.p),
    verdict,
    star: false,
    ref: false,
    buf
  };
}
function boothCapNote(ses) {
  boothTakeCap(BOOTH.gid, 'lead', ses.takes).then(note => {
    if (note && BOOTH.ses === ses) {
      ses.binnedNote = note;
      if (BOOTH.el.bub) BOOTH.el.bub.textContent = note;
    }
  });
}
function boothToGate(msg) {
  const ses = BOOTH.ses;
  if (ses && ses.barLoopSet) {
    S.barLoop = null;
    ses.barLoopSet = false;
  }
  if (M.out) M.out.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
  if (M.lead) M.lead.gain.setTargetAtTime(partGain('lead'), ctx.currentTime, 0.05);
  BOOTH.ses = null;
  BOOTH.gate = null;
  boothStoreGate();
  BOOTH.gateState = 'idle';
  BOOTH.gateTiles = null;
  BOOTH.gateMsg = msg || '';
  BOOTH.routeDirty = false;
  boothGateSheet();
}

/* ================= the rolling screen ================= */
function boothRollSheet() {
  BOOTH.view = 'roll';
  sheet(b => {
    const ses = BOOTH.ses,
      wrap = el('div', 'booth-wrap'),
      lolaF = typeof bandFaceEl === 'function' ? bandFaceEl('lead', 'singface') : el('span'),
      bub = el('p', 'booth-bubble');
    bub.textContent =
      ses.ghost.length ? 'The beep is your first note. The white line is the hook: follow it, or sing your own.' : 'The beep is your start note.';
    BOOTH.el.bub = bub;
    const tr = el('div', 'booth-takerow'),
      ball = el('span', 'vball booth-ball'),
      take = el('span', 'booth-take', 'TAKE 1'),
      dots = el('span', 'booth-dots'),
      chip = el('span', 'booth-chip');
    for (let i = 0; i < ses.loopBars; i++) {
      const d = el('i');
      d.onclick = () => boothPunchDot(i); /* a bar tap while punch-picking arms that bar (§4.3) */
      dots.append(d);
    }
    BOOTH.el.ball = ball;
    BOOTH.el.take = take;
    BOOTH.el.dots = [...dots.children];
    BOOTH.el.chip = chip;
    tr.append(ball, take, dots, chip);
    const lyr = el('p', 'booth-lyric'),
      nxt = el('p', 'booth-next'),
      cv = el('canvas', 'booth-wave');
    cv.width = 760;
    cv.height = 300;
    lyr.onclick = () => boothPunchLine(); /* a line tap while punch-picking arms both its bars */
    BOOTH.el.lyr = lyr;
    BOOTH.el.next = nxt;
    BOOTH.el.wave = cv;
    const met = el('div', 'booth-meter'),
      mfill = el('i', 'booth-mfill');
    met.append(mfill);
    BOOTH.el.mfill = mfill;
    const verd = el('p', 'booth-verdict'),
      pock = el('canvas', 'booth-pocket');
    pock.width = 760;
    pock.height = 110;
    pock.style.display = 'none';
    BOOTH.el.verd = verd;
    BOOTH.el.pock = pock;
    const freeBtn = btn('', () => {
        ses.words = !ses.words;
        try {
          localStorage.setItem('dd_boothwords', ses.words ? '1' : '0');
        } catch (e) {
          quiet(e);
        }
        boothFreeBtn();
        boothShowLine(Math.max(0, ses.winShown));
      }),
      guideBtn = btn('', () => {
        ses.guideLvl = (ses.guideLvl + 2) % 3; /* FULL → GHOST → OFF */
        BOOTH.guideTouched = true;
        boothApplyGuide();
        boothGuideBtn();
      });
    BOOTH.el.freeBtn = freeBtn;
    BOOTH.el.guideBtn = guideBtn;
    const punchBtn = btn('', () => boothPunchTap());
    BOOTH.el.punchBtn = punchBtn;
    wrap.append(
      lolaF,
      bub,
      tr,
      lyr,
      nxt,
      cv,
      met,
      verd,
      pock,
      row(
        freeBtn,
        guideBtn,
        /* UI audit Phase 7 (§32): NEW LINE and LINE read as the same button. One DEALS you a line,
           the other is your own words — the labels say which is which */
        (BOOTH.el.newBtn = btn('🎲 NEW LINE', () => boothNewLine())),
        btn('✎ MY WORDS', () => boothLineEdit())
      ),
      row(
        punchBtn,
        btn('■ STOP · MY TAKES', () => boothDone(), 'gold')
      ),
      /* UI audit Phase 7 (§32): the takes so far, under the buttons in the sheet's empty lower
         half — the singer watches the list grow without leaving the roll screen */
      (BOOTH.el.takelist = el('div', 'booth-takelist'))
    );
    b.append(wrap);
    boothGuideBtn();
    boothFreeBtn();
    boothPunchBtn();
    boothShowLine(0);
    boothVerdictShow();
    boothTakeListDraw();
  });
}
/* the roll sheet's take list: one row per take, a star on the one that would be served */
function boothTakeListDraw() {
  const box = BOOTH.el.takelist,
    ses = BOOTH.ses;
  if (!box || !ses) return;
  box.textContent = '';
  const sel = ses.takes[boothSel(ses)];
  if (!ses.takes.length) {
    box.append(el('div', 'booth-tlrow dim', 'YOUR TAKES COME HERE'));
    return;
  }
  ses.takes.forEach((t, i) => {
    const r = el('div', 'booth-tlrow' + (t === sel ? ' sel' : ''));
    r.append(
      el('b', '', 'TAKE ' + (i + 1) + (t === sel ? ' ★' : '')),
      /* the tag's own leading star (the judge's best) would double the row's served star — drop it */
      el('span', '', (t.punchBar != null ? '✂ BAR ' + (t.punchBar + 1) + ' · ' : '') + boothTagShort(t).replace(/^★ /, ''))
    );
    box.append(r);
  });
}
/* ================= punch-in (§4.3) =================
   ✂ PUNCH arms the next pass: tap it, then tap a bar (the dots) or the lyric line (both
   its bars). The pass rolls whole; only the armed bars land, as punch takes written into
   the comp map (boothFinishPass). Tapping PUNCH with an arm up takes the arm down. */
function boothPunchBtn() {
  const ses = BOOTH.ses,
    b = BOOTH.el.punchBtn;
  if (!b || !ses) return;
  b.textContent = ses.punchPick
    ? '✂ TAP A DOT'
    : ses.punchArm == null
      ? '✂ REDO A BAR'
      : Array.isArray(ses.punchArm)
        ? '✂ REDO THIS LINE'
        : '✂ REDO BAR ' + (ses.punchArm + 1);
  b.classList.toggle('gold', !!(ses.punchPick || ses.punchArm != null));
  const dc = BOOTH.el.dots && BOOTH.el.dots[0] && BOOTH.el.dots[0].parentElement;
  if (dc) dc.classList.toggle('picking', !!ses.punchPick);
  if (BOOTH.el.lyr) BOOTH.el.lyr.classList.toggle('picking', !!ses.punchPick);
}
function boothPunchTap() {
  const ses = BOOTH.ses;
  if (!ses) return;
  if (ses.punchArm != null) {
    ses.punchArm = null;
    ses.punchPick = false;
  } else ses.punchPick = !ses.punchPick;
  if (ses.punchPick && BOOTH.el.bub) BOOTH.el.bub.textContent = 'Which bar? Tap a dot at the top, or the words.';
  boothPunchBtn();
}
function boothPunchDot(i) {
  const ses = BOOTH.ses;
  if (!ses || !ses.punchPick) return;
  ses.punchArm = i;
  ses.punchPick = false;
  boothPunchBtn();
}
function boothPunchLine() {
  const ses = BOOTH.ses;
  if (!ses || !ses.punchPick) return;
  const win = Math.max(0, ses.winShown),
    b0 = win * 2,
    b1 = win * 2 + 1;
  ses.punchArm = b1 < ses.loopBars ? [b0, b1] : b0;
  ses.punchPick = false;
  boothPunchBtn();
}
function boothGuideBtn() {
  const ses = BOOTH.ses;
  if (BOOTH.el.guideBtn && ses) BOOTH.el.guideBtn.textContent = '🎧 HOOK ' + ['OFF', 'SOFT', 'LOUD'][ses.guideLvl];
}
function boothFreeBtn() {
  const ses = BOOTH.ses;
  if (BOOTH.el.freeBtn && ses) {
    BOOTH.el.freeBtn.textContent = 'WORDS ' + (ses.words ? 'ON' : 'OFF');
    BOOTH.el.freeBtn.classList.toggle('gold', ses.words);
    if (BOOTH.el.newBtn) BOOTH.el.newBtn.style.display = ses.words ? '' : 'none';
    /* no words at all: their place goes to the picture */
    const any = ses.words || ses.lines.some(L => L.own);
    if (BOOTH.el.lyr) BOOTH.el.lyr.style.display = BOOTH.el.next.style.display = any ? '' : 'none';
    if (BOOTH.el.wave) BOOTH.el.wave.classList.toggle('tall', !any);
  }
}
function boothShowLine(win) {
  const ses = BOOTH.ses;
  if (!ses || !BOOTH.el.lyr) return;
  ses.winShown = win;
  const L = ses.lines[win];
  const show = q => q && (ses.words || q.own);
  if (!show(L)) {
    BOOTH.el.lyr.textContent = '';
    BOOTH.el.next.textContent = '';
    return;
  }
  BOOTH.el.lyr.textContent = '';
  L.fit.words.forEach((w, wi) => {
    if (wi) BOOTH.el.lyr.append(document.createTextNode(' '));
    w.syl.forEach((s, si) => {
      const f = L.fit.flat.find(q => q.wi === wi && q.si === si),
        sp = el('span', f && f.kind === 'clap' ? 'bm-c' : f && f.kind === 'beat' ? 'bm-b' : '', s);
      BOOTH.el.lyr.append(sp);
      if (f && f.breath) BOOTH.el.lyr.append(el('span', 'bm-br', 'ˇ'));
    });
  });
  const nx = ses.lines[(win + 1) % ses.lines.length];
  BOOTH.el.next.textContent = show(nx) && nx !== L ? 'next: ' + nx.p : '';
}
function boothNewLine() {
  const ses = BOOTH.ses,
    win = Math.max(0, ses.winShown),
    e0 = dealLyric(),
    onsets = ses.ghost.filter(g => g.step >= win * 32 && g.step < win * 32 + 32).map(g => g.step - win * 32);
  ses.lines[win] = { p: e0.p, entry: e0, fit: boothFitLine(e0.p, onsets, sd()) };
  ses.lineChanged = true;
  boothShowLine(win);
}
function boothLineEdit() {
  const ses = BOOTH.ses,
    win = Math.max(0, ses.winShown);
  BOOTH.view = 'edit';
  sheet(b => {
    const wrap = el('div', 'booth-wrap'),
      inp = document.createElement('input');
    inp.className = 'booth-linein';
    inp.value = ses.words || ses.lines[win].own ? ses.lines[win].p : '';
    inp.maxLength = 60;
    wrap.append(el('p', 'booth-bubble', 'Your words for bars ' + (win * 2 + 1) + ' and ' + (win * 2 + 2) + '. Empty = none.'), inp);
    const back = () => {
      boothRollSheet();
      cancelAnimationFrame(BOOTH.raf || 0);
      BOOTH.raf = requestAnimationFrame(boothTick); // the tick chain stops while the editor is up
    };
    wrap.append(
      row(
        btn(
          'SET LINE',
          () => {
            const t = inp.value.trim();
            if (!BOOTH.own || BOOTH.own.gid !== BOOTH.gid) BOOTH.own = { gid: BOOTH.gid };
            BOOTH.own[win] = t || null;
            if (win === 0 && S.vox[ses.pad]) S.vox[ses.pad].line = t || null;
            if (!t) ses.lines[win].own = false; /* wiped: back to no words of your own */
            if (t) {
              const onsets = ses.ghost
                .filter(g => g.step >= win * 32 && g.step < win * 32 + 32)
                .map(g => g.step - win * 32);
              ses.lines[win] = { p: t, entry: null, own: true, fit: boothFitLine(t, onsets, sd()) };
              ses.lineChanged = true;
            }
            back();
          },
          'gold'
        ),
        btn('CANCEL', back)
      )
    );
    b.append(wrap);
    setTimeout(() => inp.focus(), 60);
  });
}
function boothVerdictShow() {
  const ses = BOOTH.ses;
  if (!ses || !BOOTH.el.verd) return;
  if (BOOTH.el.punchBtn) boothPunchBtn(); /* a landed punch drops the arm: the button must say so */
  const v = ses.verdict;
  BOOTH.el.verd.textContent = v ? v.tag : '';
  if (v && v.say && BOOTH.el.bub) BOOTH.el.bub.textContent = v.say;
  boothDrawPocket();
  boothTakeListDraw(); /* Phase 7: the roll sheet's take list follows every pass */
}
/* the pocket strip (§4.5): the pass's onsets against the 8th-note grid, the ±window band shaded */
function boothDrawPocket() {
  const ses = BOOTH.ses,
    cv = BOOTH.el.pock;
  if (!cv || !cv.isConnected) return;
  const st = ses && ses.lastPocket;
  if (!st || !st.pts || !st.pts.length) {
    cv.style.display = 'none';
    return;
  }
  cv.style.display = '';
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    yOf = ms => H / 2 + (Math.max(-110, Math.min(110, ms)) / 110) * (H / 2 - 6);
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(233,185,73,.13)';
  g.fillRect(0, yOf(-st.winMs), W, yOf(st.winMs) - yOf(-st.winMs));
  g.strokeStyle = 'rgba(255,255,255,.25)';
  g.beginPath();
  g.moveTo(0, H / 2);
  g.lineTo(W, H / 2);
  g.stroke();
  for (const p of st.pts) {
    const x = (p.t / ses.loopDur) * W;
    g.fillStyle = Math.abs(p.ms) <= st.winMs ? '#e9b949' : '#e07840';
    g.beginPath();
    g.arc(x, yOf(p.ms), 5, 0, 7);
    g.fill();
  }
}
/* one pitch analysis step (side tap; thins itself when it cannot keep up on LIGHT) */
function boothPitchStep(now) {
  const ses = BOOTH.ses;
  const thin =
    (typeof isLightRate === 'function' && isLightRate(ctx.sampleRate) ? 0.066 : 0.033) + ses.pitchBackoff / 1000;
  if (boothMic.t0 == null) return;
  /* v2.135: only samples the mic has delivered (it hands them over a block at a time; the window used to end at
     "now" and was part silence), and every step of the block, so the line has no holes */
  const t1 = performance.now(),
    sr = ctx.sampleRate,
    len = boothPitchLen(sr) / sr,
    cap = Math.min(now, boothMic.t0 + boothMic.n / sr);
  for (let t = Math.max(ses.lastPitchT + thin, cap - 0.2); t <= cap; t += thin) {
    ses.lastPitchT = t;
    const res = boothPitchWindow(boothMicSlice(t - len, t), sr),
      centre = t - len / 2,
      v = ses.tracker.push(res ? res.midi : null, centre);
    if (v && centre >= ses.passStart) ses.pitchPts.push({ x: centre - ses.passStart, midi: v.midi, a: v.a, r: res ? res.midi : null });
  }
  if (ses.pitchPts.length > 6000) ses.pitchPts.splice(0, 2000);
  const dt = performance.now() - t1;
  ses.pitchBackoff = dt > 14 ? Math.min(66, ses.pitchBackoff + 17) : Math.max(0, ses.pitchBackoff - 3);
}
function boothDrawWave(now) {
  const ses = BOOTH.ses,
    cv = BOOTH.el.wave;
  if (!cv || !cv.isConnected || boothMic.t0 == null) return;
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    span = 2 * ses.barDur;
  let winStart, winStep0, playX;
  if (now < ses.passStart) {
    winStart = ses.passStart;
    winStep0 = 0;
    playX = 0;
  } else {
    const el2 = now - ses.passStart,
      wi = Math.min(ses.lines.length - 1, Math.floor(el2 / span));
    winStart = ses.passStart + wi * span;
    winStep0 = wi * 32;
    playX = Math.min(W, ((el2 - wi * span) / span) * W);
  }
  let lo = 1e9,
    hi = -1e9;
  ses.ghost.forEach(n2 => {
    const m = n2.midi + ses.gOct;
    if (m < lo) lo = m;
    if (m > hi) hi = m;
  });
  if (lo > hi) {
    lo = 55;
    hi = 72;
  }
  ses.pitchPts.forEach(p => {
    if (p.midi < lo) lo = p.midi;
    if (p.midi > hi) hi = p.midi;
  });
  lo -= 2;
  hi += 2;
  if (hi - lo < 8) {
    const c = (lo + hi) / 2;
    lo = c - 4;
    hi = c + 4;
  }
  const Y = m => H - ((m - lo) / (hi - lo)) * H;
  g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.05)';
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.07)';
  for (let q = 1; q < 8; q++) {
    if (q !== 4) g.fillRect((q / 8) * W, 0, 1, H);
  }
  g.fillStyle = 'rgba(255,255,255,.16)';
  g.fillRect(W / 2 - 1, 0, 2, H);
  {
    /* the ghost of the dealt guide line */
    g.strokeStyle = 'rgba(242,232,213,.38)';
    g.lineWidth = 2;
    g.beginPath();
    let started = false;
    ses.ghost
      .filter(n2 => n2.step >= winStep0 && n2.step < winStep0 + 32)
      .forEach(n2 => {
        const x0 = ((n2.step - winStep0) / 32) * W,
          x1 = ((Math.min(winStep0 + 32, n2.step + Math.max(1, n2.len)) - winStep0) / 32) * W,
          y = Y(n2.midi + ses.gOct);
        if (!started) {
          g.moveTo(x0, y);
          started = true;
        } else g.lineTo(x0, y);
        g.lineTo(Math.max(x0 + 2, x1), y);
      });
    g.stroke();
  }
  /* the take so far — ahead of the playhead there is no drawing: empty track */
  const pk = boothPeaks(winStart, winStart + span, W);
  g.fillStyle = '#f2e8d5';
  for (let x = 0; x < playX; x++) {
    const mn = pk[x * 2],
      mx = pk[x * 2 + 1];
    if (!mn && !mx) continue;
    const y0 = H * 0.82 - mx * H * 0.15,
      y1 = H * 0.82 - mn * H * 0.15;
    g.fillRect(x, y0, 1, Math.max(1, y1 - y0));
  }
  {
    /* the sung pitch line over the ghost */
    const st = sd();
    g.strokeStyle = '#e9b949';
    g.lineWidth = 2.5;
    let prev = null;
    for (const p of ses.pitchPts) {
      if (p.x < winStep0 * st || p.x >= (winStep0 + 32) * st) continue;
      const x = ((p.x - winStep0 * st) / span) * W,
        y = Y(p.midi);
      if (prev && p.x - prev.x < 0.3) {
        g.globalAlpha = Math.max(0.15, p.a);
        g.beginPath();
        g.moveTo(prev.px, prev.py);
        g.lineTo(x, y);
        g.stroke();
      }
      prev = { x: p.x, px: x, py: y };
    }
    g.globalAlpha = 1;
  }
  g.fillStyle = 'rgba(233,185,73,.5)';
  g.fillRect(playX - 1, 0, 2, H);
}
function boothTick() {
  const ses = BOOTH.ses;
  if (!BOOTH.open || BOOTH.view !== 'roll' || !ses) return;
  BOOTH.raf = requestAnimationFrame(boothTick);
  if (ses.state === 'done') return;
  if (ses.cx !== ctx) {
    /* the engine was rebuilt under the session (the watchdog's reset, a quality change):
       the pass in flight was scheduled on the dead engine's clock and its audio belongs
       to that clock too — abandon it and re-anchor on the new engine once the groove is
       back (the watchdog restarts it a breath after its reset). The mic has already
       re-attached itself (boothMicReattach, from resetAudio); the session must not sit
       frozen on the old clock either, or the deafen-by-silence becomes a hang instead. */
    if (!S.playing) return;
    ses.cx = ctx;
    if (ses.barLoopSet) {
      S.barLoop = null;
      ses.barLoopSet = false;
    }
    ses.verdict = {
      code: 'hiccup',
      tag: '',
      say: 'The engine hiccuped, darling — that pass is gone. Again.'
    };
    boothSchedPass(true);
    boothVerdictShow();
    return;
  }
  const now = ctx.currentTime;
  if (now >= ses.passEnd) {
    boothFinishPass();
    return;
  }
  if (!ses.lastBarDone && now >= ses.passEnd - ses.barDur) boothLastBar();
  const n = ses.takes.filter(t => t.slot === 'lead').length + 1;
  if (now < ses.passStart) {
    /* the count numbers belong to the count-in bar only; before it, the take number waits */
    if (BOOTH.el.take) {
      if (now >= ses.countFrom) {
        BOOTH.el.take.textContent = String(Math.max(1, 4 - Math.floor((now - ses.countFrom) / ses.beat)));
        BOOTH.el.take.classList.add('counting');
      } else {
        BOOTH.el.take.textContent = 'TAKE ' + n;
        BOOTH.el.take.classList.remove('counting');
      }
    }
  } else {
    if (BOOTH.el.take) {
      BOOTH.el.take.textContent = 'TAKE ' + n;
      BOOTH.el.take.classList.remove('counting');
    }
    const bar = Math.min(ses.loopBars - 1, Math.floor((now - ses.passStart) / ses.barDur));
    if (BOOTH.el.dots)
      BOOTH.el.dots.forEach((d, i) => {
        d.classList.toggle('on', i <= bar);
        /* the record-arm light: a bar this pass is punching wears the orange ring */
        d.classList.toggle('punch', !!(ses.punchBars && ses.punchBars.includes(i)));
      });
    const win = Math.min(ses.lines.length - 1, Math.floor((now - ses.passStart) / (2 * ses.barDur)));
    if (win !== ses.winShown) boothShowLine(win);
    boothPitchStep(now);
  }
  if (BOOTH.el.chip)
    BOOTH.el.chip.textContent =
      ses.punchArm != null
        ? '✂ ' + (Array.isArray(ses.punchArm) ? 'THIS LINE' : 'BAR ' + (ses.punchArm + 1))
        : ses.dir
          ? 'TRY: ' + BOOTH_DIRS[ses.dir]
          : '';
  boothDrawWave(now);
  if (BOOTH.el.mfill) BOOTH.el.mfill.style.width = Math.round(Math.min(1, boothMic.level) * 100) + '%';
  if (BOOTH.el.ball) {
    const ph = (now / ses.beat) % 1;
    BOOTH.el.ball.style.transform = 'scale(' + (1 + 0.25 * Math.max(0, 1 - ph * 3)).toFixed(3) + ')';
  }
}

/* ================= I'M DONE: pick the reference ================= */
const boothSel = ses =>
  ses.sel >= 0 && ses.takes[ses.sel] ? ses.sel : ses.bestIdx >= 0 ? ses.bestIdx : ses.takes.length - 1;
function boothTagShort(t) {
  const names = {
      pocket: '★ ON THE BEAT',
      feel: 'LAID-BACK',
      rush: 'AHEAD',
      drag: 'BEHIND',
      loose: 'LOOSE',
      clip: 'TOO LOUD',
      missed: 'A BAR EMPTY',
      nomeas: 'LONG NOTES',
      shy: 'TOO SOFT',
      steady: 'STEADY',
      calib: 'LINED UP'
    },
    v = t.verdict;
  let s = t.free ? 'JUST SUNG' : v ? names[v.code] || '' : '';
  if (v && v.medMs != null && (v.code === 'rush' || v.code === 'drag')) s += ' · ' + v.medMs + ' MS';
  if (v && v.key && v.key.n >= 4) s += (s ? ' · ' : '') + (boothOffKey(v) ? 'OFF KEY' : v.key.ok / v.key.n >= 0.8 ? 'IN KEY' : 'NEARLY IN KEY');
  if (t.dir) s += ' · ' + BOOTH_DIRS[t.dir];
  return s;
}
/* ================= the progression-change fit report (slice 3) =================
   A take is bound to the chords it was sung against (its `sung` record, slice 2). When the
   progression or the key moves under a kept reference, nothing reaches into the recording
   and re-harmonises it — the booth MEASURES the serving take's stored trace against the
   chords that sound NOW and says, per bar, what still fits and what rubs (layer 2), and
   the remedy it offers is a punch re-take of exactly the rubbing bars (layer 3, §4.3).
   The rub rule is the app's own (the strings' landing rule): a sung pitch that is not a
   chord tone and sits a semitone from one. A bar rubs when a rubbed pitch is SUSTAINED
   (>= 3 trace columns) or fills a third of the bar's pitched columns — a passing rub is
   singing, a held one is a clash. Too little pitched reading in a bar = no verdict for
   that bar, never a guess. All three functions are pure over their inputs + S. */
/* does this take's sung-against context differ from the progression/key in force now? */
function boothSungDiffers(t) {
  if (!t || !t.sung) return false;
  if (t.sung.key !== S.key) return true;
  const a = t.sung.slots || [],
    b = S.slots || [];
  if (a.length !== b.length) return a.length > 0 && b.length > 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return true;
  return false;
}
/* one bar of one take, measured against chord ci as it sounds now: 'fit' | 'rub' | null */
function boothFitBar(trace, takeBars, bar, ci) {
  if (!trace || !trace.m || bar < 0 || bar >= takeBars) return null;
  const tones = chordNotes(ci, 60, true).map(x => ((x % 12) + 12) % 12),
    pc = x => ((x % 12) + 12) % 12,
    per = 240 / takeBars,
    c0 = Math.round(bar * per),
    c1 = Math.round((bar + 1) * per);
  let pitched = 0,
    rub = 0,
    run = 0,
    worst = 0;
  for (let i = c0; i < c1; i++) {
    const v = trace.m[i];
    if (v < 0 || (trace.c[i] || 0) < 40) {
      run = 0;
      continue;
    }
    pitched++;
    const p = pc(Math.round(v / 10));
    if (!tones.includes(p) && (tones.includes(pc(p - 1)) || tones.includes(pc(p + 1)))) {
      rub++;
      if (++run > worst) worst = run;
    } else run = 0;
  }
  if (pitched < 3) return null;
  return worst >= 3 || rub * 3 >= pitched ? 'rub' : 'fit';
}
/* the comp's fit strip data: per bar, the serving take measured against the bar's current
   chord — but only where the take was sung against different chords (a take sung against
   the current progression has nothing to report). Null when no bar has a reading. */
function boothCompFit(ses) {
  if (!ses || !ses.comp || !ses.comp.map.length) return null;
  const out = [];
  let any = false;
  for (let b = 0; b < ses.loopBars; b++) {
    const t = ses.takes.find(q => q.id === ses.comp.map[b]);
    let v = null;
    if (t && t.trace && boothSungDiffers(t)) {
      let ci = null;
      try {
        ci = slotAt(b);
      } catch (e) {
        quiet(e);
      }
      if (ci == null && (S.slots || []).length) ci = S.slots[b % S.slots.length];
      if (ci != null) v = boothFitBar(t.trace, t.bars || ses.loopBars, b, ci);
    }
    out.push(v);
    if (v) any = true;
  }
  return any ? out : null;
}

/* ================= the comp (SPEC §5.2) =================
   The comp is a per-bar map over the session's takes: {gid, slot, map: [takeId per bar],
   off: {bar: ms}, ref, at}. It lives on the groove snapshot (SONG_KEYS 'boothComp') so it
   travels with the groove; the session works on a copy and writes through on every change.
   boothGid strips it from the take-binding hash — the map is derived from the takes, so it
   must never feed the id the takes are filed under. */
function boothCompDefault(ses) {
  const t = ses.takes[boothSel(ses)];
  return {
    gid: BOOTH.gid,
    slot: 'lead',
    map: ses.takes.length ? Array(ses.loopBars).fill(t ? t.id : null) : [],
    off: {},
    ref: false,
    at: Date.now()
  };
}
function boothCompLoad(ses) {
  const c = S.boothComp;
  if (c && c.gid === BOOTH.gid && Array.isArray(c.map) && c.map.length === ses.loopBars && ses.takes.length) {
    const byId = new Map(ses.takes.map(t => [t.id, t])),
      /* a punch take may only ever sit in its own bar's slot (§5.2): a map that puts it
         anywhere else is not honoured */
      map = c.map.map((id, b) => {
        const t = byId.get(id);
        return t && (t.punchBar == null || t.punchBar === b) ? id : null;
      });
    if (map.every(Boolean)) {
      ses.comp = { gid: c.gid, slot: 'lead', map, off: { ...(c.off || {}) }, ref: !!c.ref, at: c.at || 0 };
      return;
    }
  }
  ses.comp = boothCompDefault(ses);
}
function boothCompSave(ses) {
  if (!ses.comp) return;
  ses.comp.at = Date.now();
  S.boothComp = JSON.parse(JSON.stringify(ses.comp));
  saveSoon();
}
/* uniform = one take serves every bar and no bar is nudged: KEEP then stays slice 1's
   single-take path, bit for bit */
function boothCompIsUniform(ses) {
  const c = ses.comp;
  if (!c || !c.map.length) return true;
  if (!c.map.every(id => id && id === c.map[0])) return false;
  return !Object.values(c.off || {}).some(v => v);
}
/* TUNE THE KEEPER's render (behind BOOTH_TUNE): the take's stored trace → a correction plan →
   the app's proven Signalsmith path (ssRender with formant compensation). The render MUST be
   the timed one (ssRender's sixth argument, the CHOIR route): queued non-timed entries do not
   survive the vendor — only the plan's last shift is heard (49g-stretch.js, the v1.830 note;
   the bench proof in ~/workspace/dasco-booth-tune-proof/ measured exactly that: a four-note
   plan came back as one global shift). Amount 0 — or no trace, or a plan that never moves —
   returns the take's own buffer untouched, and nothing here ever writes a take back: the
   tuned buffer is a KEEP-time derivative only. */
async function boothTuneRender(t, buf) {
  const amt = (t.tune && t.tune.amount) || 0;
  if (!amt || !t.trace || !buf) return buf;
  if (t._tuneBuf && t._tuneAmt === amt && t._tuneSrc === buf) return t._tuneBuf;
  const ses = BOOTH.ses,
    plan = boothTunePlan(t.trace, ses ? ses.ghost : [], t.gOct || 0, {
      amount: amt,
      stepSec: sd(),
      prerollSec: BOOTH_CFG.prerollMs / 1000,
      colSec: buf.duration / 240
    });
  if (!plan.some(p => p[1])) return buf;
  try {
    const out = await ssRender([buf.getChannelData(0)], buf.sampleRate, 1, plan, true, true);
    if (out && out !== buf) {
      t._tuneBuf = out;
      t._tuneAmt = amt;
      t._tuneSrc = buf;
      return out;
    }
  } catch (e) {
    quiet(e);
  }
  return buf;
}
/* render the comp map to one loop buffer: per-bar segments out of the full-loop takes,
   nudges applied, joins crossfaded (boothCompAssemble). Null when any source is gone. */
async function boothCompRender(ses) {
  const c = ses.comp;
  if (!c) return null;
  const sr = ctx.sampleRate,
    barN = Math.round(ses.barDur * sr),
    preN = Math.round((BOOTH_CFG.prerollMs / 1000) * sr),
    xf = Math.max(2, Math.round(0.01 * sr)),
    srcs = [];
  for (let b = 0; b < ses.loopBars; b++) {
    const t = ses.takes.find(q => q.id === c.map[b]);
    if (!t) return null;
    let buf = t.buf || (await boothTakeBuf(t.id));
    if (!buf) return null;
    t.buf = buf;
    if (BOOTH_TUNE && t.tune && t.tune.amount > 0) buf = await boothTuneRender(t, buf);
    srcs.push({ data: buf.getChannelData(0), offN: Math.round((((c.off || {})[b] || 0) / 1000) * sr) });
  }
  const out = ctx.createBuffer(1, barN * ses.loopBars, sr);
  out.getChannelData(0).set(boothCompAssemble(srcs, barN, preN, xf));
  return out;
}
/* play a loop-long take in step with the band: it comes in at once, at the place where the groove is now
   (v2.138: a tapped take started from its beginning at any moment, so a good take sounded out of time). pre = the
   lead-in kept at a raw take's head; lv = its level, since raw takes are not levelled yet */
function boothPlayLoop(buf, pre, lv) {
  const ses = BOOTH.ses;
  if (BOOTH.audSrc) {
    try {
      BOOTH.audSrc.stop();
    } catch (e) {
      quiet(e);
    }
    BOOTH.audSrc = null;
  }
  if (!S.playing) start();
  const s = ctx.createBufferSource(),
    g = G(lv || 1),
    len = Math.min(ses.loopDur, buf.duration - pre);
  s.buffer = buf;
  s.loop = true;
  s.loopStart = pre;
  s.loopEnd = pre + len;
  s.connect(g).connect(M.vox || ctx.destination);
  const when = ctx.currentTime + 0.03;
  let at = 0;
  if (S.nextT && sd() > 0) {
    const per = ses.loopBars * 16,
      t0 = S.nextT - ((S.vstep || 0) % per) * sd();
    at = (((when - t0) % ses.loopDur) + ses.loopDur) % ses.loopDur;
  }
  s.start(when, pre + Math.min(at, len - 0.01));
  BOOTH.audSrc = s;
}
async function boothCompAudition() {
  const ses = BOOTH.ses;
  if (!ses || !ses.comp) return;
  const buf = await boothCompRender(ses);
  if (!buf) {
    sgtSay('The sound of one take is gone. Pick another for that bar.');
    return;
  }
  boothPlayLoop(buf, 0, boothTakeLv(ses.takes.find(q => q.id === ses.comp.map[0])));
}
const boothTakeLv = t =>
  t && t.verdict && t.verdict.peakDb != null ? Math.max(0.5, Math.min(8, Math.pow(10, (-5 - t.verdict.peakDb) / 20))) : 1;
/* the X-RAY strip on a take's comp row: the dealt guide's ghost (cream) and the take's frozen
   trace (gold, fading with its confidence) on one pitch scale shared by both. Display only —
   no numbers. A slice-1 take has no trace and draws no strip. */
function boothDrawXray(cv, t, ses) {
  if (!t.trace || !t.trace.m) return;
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    gOct = t.gOct || 0;
  let lo = Infinity,
    hi = -Infinity;
  for (const n of ses.ghost) {
    lo = Math.min(lo, n.midi + gOct);
    hi = Math.max(hi, n.midi + gOct);
  }
  for (const v of t.trace.m)
    if (v >= 0) {
      lo = Math.min(lo, v / 10);
      hi = Math.max(hi, v / 10);
    }
  if (!(hi > lo)) return;
  if (hi - lo < 8) {
    const mid = (lo + hi) / 2;
    lo = mid - 4;
    hi = mid + 4;
  }
  const Y = m => H - 2 - ((m - lo) / (hi - lo)) * (H - 4),
    steps = ses.loopBars * 16;
  g.strokeStyle = 'rgba(242,232,213,.5)';
  g.lineWidth = 1;
  g.beginPath();
  ses.ghost.forEach((n, i) => {
    const x0 = (n.step / steps) * W,
      x1 = ((n.step + Math.max(1, n.len || 1)) / steps) * W,
      y = Y(n.midi + gOct);
    if (i === 0) g.moveTo(x0, y);
    else g.lineTo(x0, y);
    g.lineTo(x1, y);
  });
  g.stroke();
  g.lineWidth = 1.5;
  let px = -1,
    py = 0,
    gap = 0;
  for (let ci = 0; ci < 240; ci++) {
    const v = t.trace.m[ci];
    if (v < 0) {
      /* LIGHT reads the pitch every 66 ms, a column is 33: an empty column or two is not a silence (it drew loose dots) */
      if (++gap > 3) px = -1;
      continue;
    }
    gap = 0;
    const x = ((ci + 0.5) / 240) * W,
      y = Y(v / 10);
    if (px >= 0) {
      g.strokeStyle = 'rgba(224,170,62,' + Math.max(0.15, Math.min(1, (t.trace.c[ci] || 0) / 100)).toFixed(2) + ')';
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(x, y);
      g.stroke();
    }
    px = x;
    py = y;
  }
}
/* a comp cell's timing sub-line: the serving take's stored per-bar median, or — once the bar
   is nudged — what is left of it (the nudge pulls a late bar earlier, an early bar later) */
function boothCellTm(ses, b) {
  const c = ses.comp,
    t = ses.takes.find(q => q.id === c.map[b]),
    pb = t && t.verdict && t.verdict.perBar,
    med = pb && pb[b] != null ? pb[b] : null,
    off = (c.off || {})[b] || 0;
  if (off) {
    if (med == null) return (off > 0 ? '\u2212' : '+') + Math.abs(off) + ' MS';
    const eff = med - off;
    if (Math.abs(eff) <= 10) return '\u25cf ON BEAT';
    return Math.abs(eff) + (eff > 0 ? ' MS LATE' : ' MS EARLY');
  }
  if (med == null) return '\u2014';
  if (Math.abs(med) <= 30) return '\u25cf ON BEAT';
  return Math.abs(med) + (med > 0 ? ' MS LATE' : ' MS EARLY');
}
function boothDone() {
  const ses = BOOTH.ses;
  if (!ses) return;
  /* UI audit Phase 7 (§32): stopping mid-pass used to throw away the part already sung. When a pass
     is in flight, finish it first — the sung part lands as a take (the unsung bars are silence,
     which the verdict already skips) — and only then show the takes */
  if (
    BOOTH.open &&
    BOOTH.view === 'roll' &&
    ctx &&
    ses.cx === ctx &&
    ses.state !== 'done' &&
    ses.passStart != null &&
    ctx.currentTime >= ses.passStart &&
    ctx.currentTime < ses.passEnd
  ) {
    ses.stopAfterPass = true;
    boothFinishPass();
    if (BOOTH.routeDirty) return; /* the finish sent us back to the gate instead */
    if (!BOOTH.open || BOOTH.view !== 'roll') return;
  }
  ses.state = 'done';
  if (ses.barLoopSet) {
    S.barLoop = null;
    ses.barLoopSet = false;
  }
  cancelAnimationFrame(BOOTH.raf || 0);
  boothCompLoad(ses);
  ses.armBar = null;
  ses.donePg = null;
  boothDoneSheet();
}
/* the DONE sheet is the COMP screen (§5.2): the bar map on top, the takes beneath on the
   same bars. Tap a bar to arm it, tap a take to serve it (+ advance); the armed bar carries
   the timing nudge. With no bar armed, a take tap is slice 1's select-and-hear. */
function boothDoneSheet() {
  BOOTH.view = 'roll';
  sheet(b => {
    const ses = BOOTH.ses;
    if (!ses.comp) boothCompLoad(ses);
    /* the fit report (slice 3): the serving takes measured against the chords in force
       now — computed fresh on every render, so a remedy punch re-measures the moment
       the singer comes back to this screen */
    const fit = boothCompFit(ses),
      anyRub = !!(fit && fit.some(v => v === 'rub'));
    const wrap = el('div', 'booth-wrap'),
      lolaF = typeof bandFaceEl === 'function' ? bandFaceEl('lead', 'singface') : el('span');
    wrap.append(
      lolaF,
      el(
        'p',
        'booth-bubble',
        anyRub
          ? 'The chords changed, and a bar rubs now. Tap it to sing it again.'
          : ses.armBar != null
            ? 'Bar ' + (ses.armBar + 1) + ': tap the take that sang it best.'
          : ses.takes.length
            ? 'Tap a take to hear it in the groove. Happy? KEEP IT.'
            : 'No takes yet. Sing first.'
      )
    );
    if (ses.takes.length) {
      if (fit) {
        /* the fit strip: one segment per bar, tinted by its verdict; a rubbing segment
           is the remedy's door — tap it and the punch for exactly that bar is armed */
        const strip = el('div', 'booth-fit');
        fit.forEach((v, bar) => {
          const seg = el('div', 'booth-fitseg' + (v ? ' ' + v : ''));
          if (v) seg.textContent = 'BAR ' + (bar + 1) + ' · ' + (v === 'rub' ? 'RUBS' : 'FITS');
          if (v === 'rub')
            seg.onclick = () => {
              ses.punchArm = bar;
              boothRollAgain();
            };
          strip.append(seg);
        });
        wrap.append(strip);
      } else if (ses.armBar == null) wrap.append(el('p', 'booth-hint', 'Mix takes: tap a bar, then the take that sang it best.'));
      const grid = el('div', 'booth-comp');
      for (let bar = 0; bar < ses.loopBars; bar++) {
        const t = ses.takes.find(q => q.id === ses.comp.map[bar]),
          cell = el('div', 'booth-cell' + (ses.armBar === bar ? ' pick' : ''));
        cell.append(
          el('b', null, 'BAR ' + (bar + 1)),
          el(
            'div',
            'src',
            t
              ? 'TAKE ' +
                  t.n +
                  (t === ses.takes[boothSel(ses)] ? ' \u2605' : '') +
                  (t.punchBar === bar ? ' \u2702' : '')
              : '\u2014'
          ),
          el('div', 'tm', boothCellTm(ses, bar))
        );
        cell.onclick = () => {
          ses.armBar = ses.armBar === bar ? null : bar;
          boothDoneSheet();
        };
        grid.append(cell);
      }
      wrap.append(grid);
      if (ses.armBar != null) {
        const nb = ses.armBar,
          nudge = d => {
            const c = ses.comp;
            c.off = c.off || {};
            const v = Math.max(-25, Math.min(25, (c.off[nb] || 0) + d));
            if (v) c.off[nb] = v;
            else delete c.off[nb];
            boothCompSave(ses);
            boothDoneSheet();
          };
        /* EARLIER pulls the bar's sound forward (its source is read later), LATER pushes it back;
           PUNCH arms this bar for the next pass and rolls (§4.3) */
        wrap.append(
          row(
            btn('\u25c2 EARLIER', () => nudge(5)),
            btn('✂ REDO', () => {
              ses.punchArm = nb;
              boothRollAgain();
            }),
            btn('LATER \u25b8', () => nudge(-5))
          )
        );
      }
    }
    const list = el('div', 'booth-grow booth-takes');
    /* v2.138 a page of takes at a time: the list ran off the screen from the third take on */
    const PER = innerHeight >= 780 ? 4 : ses.armBar != null && ses.takes.length > 3 ? 2 : 3,
      pages = Math.max(1, Math.ceil(ses.takes.length / PER)),
      pg = Math.min(pages - 1, ses.donePg == null ? Math.floor(Math.max(0, boothSel(ses)) / PER) : ses.donePg);
    ses.takes.forEach((t, i) => {
      if (Math.floor(i / PER) !== pg) return;
      const r = el('div', 'booth-trow' + (i === boothSel(ses) ? ' sel' : '')),
        top = el('div', 'booth-trow-top');
      top.append(
        el('span', 'booth-tn', (t.ref ? '✓ ' : '') + 'TAKE ' + t.n),
        el('span', 'booth-ttag', boothTagShort(t))
      );
      const cv = el('canvas', 'booth-twave');
      cv.width = 360;
      cv.height = 44;
      const g = cv.getContext('2d');
      if (t.punchBar != null) {
        /* a punch take's own bar is tinted gold behind its waveform (§4.5) */
        g.fillStyle = 'rgba(224,170,62,.20)';
        g.fillRect(Math.floor((t.punchBar / ses.loopBars) * 360), 0, Math.ceil(360 / ses.loopBars), 44);
      }
      g.fillStyle = '#f2e8d5';
      if (t.peaks)
        for (let x = 0; x < 360; x++) {
          const pi = Math.floor((x / 360) * 240) * 2,
            mn = t.peaks[pi] || 0,
            mx = t.peaks[pi + 1] || 0,
            y0 = 22 - mx * 20,
            y1 = 22 - mn * 20;
          g.fillRect(x, y0, 1, Math.max(1, y1 - y0));
        }
      r.append(top, cv);
      if (t.trace) {
        const xr = el('canvas', 'booth-xray');
        xr.width = 360;
        xr.height = 26;
        r.append(xr);
        boothDrawXray(xr, t, ses);
      }
      if (BOOTH_TUNE) {
        const amt = Math.round(((t.tune && t.tune.amount) || 0) * 100),
          tr = el('div', 'booth-tune'),
          set = d => e => {
            e.stopPropagation();
            t.tune = { amount: Math.max(0, Math.min(100, amt + d)) / 100 };
            t._tuneBuf = null;
            boothTakeMetaPut(t);
            boothDoneSheet();
          };
        tr.append(
          el('span', 'booth-tune-lab', 'TUNE'),
          btn('\u2212', set(-10)),
          el('span', 'booth-tune-val', amt + '%'),
          btn('+', set(10))
        );
        r.append(tr);
      }
      const star = btn(t.star ? '★' : '☆', e => {
        e.stopPropagation();
        t.star = !t.star;
        boothTakeMetaPut(t);
        boothDoneSheet();
      });
      star.classList.add('booth-star');
      top.insertBefore(star, top.lastChild);
      r.onclick = () => {
        if (ses.armBar != null) {
          if (t.punchBar != null && t.punchBar !== ses.armBar) {
            /* a punch take serves only its own bar — anywhere else it would be a lie */
            sgtSay('Take ' + t.n + ' only serves bar ' + (t.punchBar + 1) + ', darling.');
            return;
          }
          ses.comp.map[ses.armBar] = t.id;
          boothCompSave(ses);
          ses.armBar = ses.armBar + 1 < ses.loopBars ? ses.armBar + 1 : null;
          boothDoneSheet();
        } else {
          /* v2.138 the take you tap is the take KEEP keeps (KEEP read the bar map, which stayed on the suggested take).
             A mix of takes is only replaced when you tap the same take a second time */
          if (t.punchBar == null && (boothCompIsUniform(ses) || ses.sel === i)) {
            ses.comp.map = ses.comp.map.map(() => t.id);
            ses.comp.off = {};
            boothCompSave(ses);
          } else if (t.punchBar == null) sgtSay('Your mix stays. Tap this take again to use it whole.');
          ses.sel = i;
          boothDoneSheet();
          boothAudition(t);
        }
      };
      list.append(r);
    });
    wrap.append(list);
    if (pages > 1) {
      const pr = row(
        ...pagerBtns(pg, pages, n => {
          ses.donePg = n;
          boothDoneSheet();
        })
      );
      pr.classList.add('booth-pager');
      wrap.append(pr);
    }
    if (ses.takes.length)
      wrap.append(
        row(
          btn('\u25b6 HEAR IT', () => boothCompAudition()),
          btn('\u2713 KEEP IT', () => boothKeep(), 'gold')
        ),
        row(
          btn('● SING MORE', () => boothRollAgain()),
          btn('CLOSE', () => {
            boothClosed();
            closeSheet();
          })
        )
      );
    else
      wrap.append(
        row(btn('● SING', () => boothRollAgain(), 'gold')),
        row(
          btn('CLOSE', () => {
            boothClosed();
            closeSheet();
          })
        )
      );
    b.append(wrap);
  });
}
async function boothTakeMetaPut(t) {
  const buf = t.buf || (await boothTakeBuf(t.id));
  if (buf) boothTakePut(t, buf);
}
async function boothAudition(t) {
  const buf = t.buf || (await boothTakeBuf(t.id));
  if (!buf || !BOOTH.ses) return;
  t.buf = buf;
  boothPlayLoop(buf, BOOTH_CFG.prerollMs / 1000, boothTakeLv(t));
}
function boothRollAgain() {
  const ses = BOOTH.ses;
  if (!ses) return;
  if (BOOTH.audSrc) {
    try {
      BOOTH.audSrc.stop();
    } catch (e) {
      quiet(e);
    }
    BOOTH.audSrc = null;
  }
  if (!S.playing) start();
  ses.state = 'count';
  ses.verdict = null;
  boothRollSheet();
  boothSchedPass(true);
  cancelAnimationFrame(BOOTH.raf || 0);
  BOOTH.raf = requestAnimationFrame(boothTick);
}
/* KEEP designates THE REFERENCE: cleaned up, onto the LEAD pad under that name, so VOX_STY
   styles, VOX_PLANS and the vocal package work unchanged — and the package leads with it
   (58-backup reads the pad's ref flag). A uniform comp map (one take, no nudges, no tune)
   keeps slice 1's single-take path exactly; anything else renders the comp (§5.2) and the
   designation moves to the comp itself — the pad still carries the flag either way. */
async function boothKeep() {
  const ses = BOOTH.ses;
  if (!ses) return;
  if (!ses.comp) boothCompLoad(ses);
  const comp = ses.comp,
    uniform = boothCompIsUniform(ses),
    mapTake = uniform && comp.map.length ? ses.takes.find(q => q.id === comp.map[0]) : null,
    tuned = !!(BOOTH_TUNE && mapTake && mapTake.tune && mapTake.tune.amount > 0);
  if (uniform && !tuned) {
    const t = mapTake || ses.takes[boothSel(ses)];
    if (!t) return;
    const buf = t.buf || (await boothTakeBuf(t.id));
    if (!buf) {
      sgtSay('The sound of that take is gone. Pick another.');
      return;
    }
    /* v2.138 the lead-in kept at a take's head goes off first: every kept take came in 30 ms late */
    const pre = Math.round((BOOTH_CFG.prerollMs / 1000) * buf.sampleRate),
      raw1 = ctx.createBuffer(1, Math.max(1, buf.length - pre), buf.sampleRate),
      d1 = raw1.getChannelData(0),
      f1 = Math.round(buf.sampleRate * 0.004);
    d1.set(buf.getChannelData(0).subarray(pre));
    for (let i = 0; i < f1 && i < d1.length; i++) d1[i] *= i / f1;
    let out = raw1;
    try {
      out = (await studioVox(raw1)).buf || raw1;
    } catch (e) {
      quiet(e);
    }
    const prev = ses.takes.find(q => q.ref && q !== t);
    if (prev) {
      prev.ref = false;
      boothTakeMetaPut(prev);
    }
    t.ref = true;
    t.star = true;
    boothTakePut(t, buf);
    if (comp.ref) {
      comp.ref = false;
      boothCompSave(ses);
    }
    singPut(ses.pad, out, 'MY TAKE ' + t.n);
    if (S.vox[ses.pad]) S.vox[ses.pad].ref = true;
    boothClosed();
    closeSheet();
    sgtSay('You\u2019re in the groove. Tap ✎ EDIT to pick a sound for your voice.');
    return;
  }
  const raw = await boothCompRender(ses);
  if (!raw) {
    sgtSay('The sound of one take is gone. Pick another for that bar.');
    return;
  }
  let out = raw;
  try {
    out = (await studioVox(raw)).buf || raw;
  } catch (e) {
    quiet(e);
  }
  if (uniform) {
    /* one take, tuned: still that take's reference, rendered through the tune */
    const t = mapTake,
      prev = ses.takes.find(q => q.ref && q !== t);
    if (prev) {
      prev.ref = false;
      boothTakeMetaPut(prev);
    }
    t.ref = true;
    t.star = true;
    boothTakeMetaPut(t);
    if (comp.ref) {
      comp.ref = false;
      boothCompSave(ses);
    }
    singPut(ses.pad, out, 'MY TAKE ' + t.n);
  } else {
    for (const q of ses.takes)
      if (q.ref) {
        q.ref = false;
        boothTakeMetaPut(q);
      }
    comp.ref = true;
    boothCompSave(ses);
    singPut(ses.pad, out, 'MY BEST BARS');
  }
  if (S.vox[ses.pad]) S.vox[ses.pad].ref = true;
  boothClosed();
  closeSheet();
  sgtSay('You\u2019re in the groove. Tap ✎ EDIT to pick a sound for your voice.');
}

/* ================= entry + exit ================= */
async function boothOpen(pad) {
  ensureAudio();
  BOOTH.open = true;
  BOOTH.pad = pad != null ? pad : singPad();
  S.voxQuick = null;
  try {
    S.singPad = BOOTH.pad;
  } catch (e) {
    quiet(e);
  }
  BOOTH.gid = boothGid();
  let ok = false;
  if (BOOTH.gate && BOOTH.gate.fp) {
    const parts = BOOTH.gate.fp.split('|');
    ok = parts[0] === (BOOTH.micId || 'route') && parts[1] === String(ctx.sampleRate);
  }
  if (ok) {
    boothRollOpen();
    return;
  }
  if (BOOTH.gate) {
    BOOTH.gate = null;
    boothStoreGate();
  }
  BOOTH.gateState = 'idle';
  BOOTH.gateTiles = null;
  BOOTH.gateMsg = '';
  BOOTH.noMic = false;
  boothGateSheet();
  try {
    if (!boothMic.stream) await boothMicOpen(BOOTH.micId || null);
    BOOTH.devices = await boothDevices();
    if (BOOTH.open && BOOTH.view === 'gate' && BOOTH.gateState !== 'running') boothGateSheet();
  } catch (e) {
    quiet(e);
    if (BOOTH.open && BOOTH.view === 'gate') {
      BOOTH.gateState = 'blocked';
      BOOTH.gateMsg = boothNoMic(e);
      boothGateSheet();
    }
  }
}
/* closing the booth, from any sheet: the groove keeps playing, the engine is untouched —
   gains restored, the session mic closed, nothing reset (closeSheet calls this, like revClosed) */
function boothClosed() {
  if (!BOOTH.open) return;
  BOOTH.open = false;
  cancelAnimationFrame(BOOTH.raf || 0);
  cancelAnimationFrame(BOOTH.stripRaf || 0);
  const ses = BOOTH.ses;
  if (ses && ses.barLoopSet) S.barLoop = null;
  if (BOOTH.audSrc) {
    try {
      BOOTH.audSrc.stop();
    } catch (e) {
      quiet(e);
    }
    BOOTH.audSrc = null;
  }
  if (ctx) {
    if (M.out) M.out.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
    if (M.lead) M.lead.gain.setTargetAtTime(partGain('lead'), ctx.currentTime, 0.05);
  }
  window.boothMutePad = null;
  BOOTH.ses = null;
  BOOTH.view = null;
  BOOTH.rangeRun = null;
  boothMicClose();
}
/* a route change anywhere re-runs the gate (§3.3): mid-session it pauses at the next bar
   line (boothFinishPass reads routeDirty); at the gate or away, the stored pass just dies */
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener)
  navigator.mediaDevices.addEventListener('devicechange', () => {
    if (BOOTH.ses) BOOTH.routeDirty = true;
    else if (BOOTH.gate) {
      BOOTH.gate = null;
      boothStoreGate();
      if (BOOTH.open && BOOTH.view === 'gate') {
        BOOTH.gateState = 'idle';
        BOOTH.gateTiles = null;
        BOOTH.gateMsg = 'Your headphones or mic changed. Check again.';
        boothGateSheet();
      }
    }
  });
