const KEY_SF = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 5: -1, 10: -2, 3: -3, 8: -4 };
/* ---------- sheets ---------- */
function sheet(build) {
  const b = $('#box');
  b.textContent = '';
  build(b);
  $('#sheet').hidden = false;
}
function closeSheet() {
  $('#sheet').hidden = true;
  S.barLoop = null;
  if (S.mineWriting) mineWritingEnd();
  /* v1.0 MINE: leaving the sheet keeps your work and throws away a pattern without notes */ if (
    typeof mineClosed === 'function'
  )
    try {
      mineClosed();
    } catch (e) {
      quiet(e);
    }
  refresh();
}
$('#sheet').addEventListener('click', e => {
  if (e.target.id === 'sheet') closeSheet();
});
function row(...kids) {
  const r = el('div', 'frow');
  r.append(...kids);
  return r;
}
function btn(txt, fn, cls) {
  const b = el('button', cls || '', txt);
  b.addEventListener('click', fn);
  return b;
}
function lab(t) {
  const l = el('label', '', t);
  return l;
}
/* SIMPLE / FULL, the same two buttons in SETTINGS and on the first page of the welcome */
function viewSeg() {
  const sg = el('div', 'seg');
  [
    ['simple', 'SIMPLE'],
    ['full', 'FULL']
  ].forEach(([k, l]) => {
    const x = btn(l, () => {
      setView(k);
      [...sg.children].forEach(c => c.classList.toggle('on', c === x));
      toast(
        k === 'simple'
          ? 'SIMPLE: one row of knobs and the main buttons per layer'
          : 'FULL: every knob page and every button'
      );
      try {
        if (S.wTweak) refreshWalk();
      } catch (e) {
        quiet(e);
      }
    });
    if (VIEW === k) x.classList.add('on');
    sg.append(x);
  });
  return sg;
}
function setSheet() {
  sheet(b => {
    const bv = el('span', 'val'),
      kv = el('span', 'val');
    const up = () => {
      bv.textContent = S.bpm + ' BPM';
      kv.textContent = nn(S.key) + ' ' + (SCALES[S.scale] || SCALES.aeolian).n.toLowerCase();
      setTempoNodes();
      saveSoon();
    };
    const pr = el('input');
    pr.type = 'range';
    pr.id = 'pumpR';
    pr.min = 0;
    pr.max = 100;
    pr.value = Math.round(S.pump * 100);
    pr.addEventListener('input', () => {
      S.pump = pr.value / 100;
      saveSoon();
    });
    const pl = lab('ALL PUMP');
    pl.htmlFor = 'pumpR';
    const swv = el('span', 'val'),
      swu = () => {
        swv.textContent = kSwing(swing());
      };
    const lr = el('input');
    lr.type = 'range';
    lr.id = 'swingR';
    lr.min = 50;
    lr.max = 62;
    lr.value = Math.round(swing() * 100);
    lr.addEventListener('input', () => {
      S.swing = lr.value / 100;
      swu();
      saveSoon();
    });
    const ll = lab('SWING');
    ll.htmlFor = 'swingR';
    swu();
    const gr = el('input');
    gr.type = 'range';
    gr.id = 'gritR';
    gr.min = 0;
    gr.max = 100;
    gr.value = Math.round(S.grit * 100);
    gr.addEventListener('input', () => {
      S.grit = gr.value / 100;
      setGrit();
      saveSoon();
    });
    const gl = lab('ALL GRIT');
    gl.htmlFor = 'gritR';
    const vi = el('input');
    vi.type = 'range';
    vi.id = 'vintR';
    vi.min = 0;
    vi.max = 100;
    vi.value = Math.round(vint() * 100);
    vi.addEventListener('input', () => {
      S.vint = vi.value / 100;
      if (ctx) vinylLevel();
      saveSoon();
    });
    const vl = lab('VINTAGE');
    vl.htmlFor = 'vintR';
    const eng = el('div', 'seg');
    /* v1.312 three engines (40-audio.js ecoFx): RICH, LIGHT (every voice, lighter effects), LIGHTEST (no Mutable Instruments voices).
       Exports always render with the full engine */
    const engNow = () => (S.light ? 'LIGHTEST' : ecoFx() ? 'LIGHT' : 'RICH');
    ['RICH', 'LIGHT', 'LIGHTEST'].forEach(t => {
      const x = btn(t, () => {
        const was = engNow();
        S.engSet = true;
        S.lite = t === 'LIGHT';
        S.light = t === 'LIGHTEST';
        [...eng.children].forEach(c => c.classList.toggle('on', c.textContent === engNow()));
        saveSoon();
        if (was !== t && ctx) resetAudio(true);
      });
      x.style.minHeight = '42px';
      x.classList.toggle('on', engNow() === t);
      eng.append(x);
    });
    /* BAND ENDING: how the whole band ends a phrase every 8th bar (it used to hide under the chords) */
    const BV = ['NONE', 'TURNAROUND', 'TOGETHER'],
      beCur = () => (S.togEnd || S.keysLift === 'tog' ? 2 : S.turnaround ? 1 : 0),
      be = btn(BV[beCur()], () => {
        const n = (beCur() + 1) % 3;
        S.turnaround = n === 1;
        S.togEnd = n === 2;
        if (S.keysLift === 'tog') S.keysLift = null;
        be.textContent = BV[n];
        be.classList.toggle('on', n > 0);
        toast(
          n === 1
            ? 'Every 8th bar the V chord pulls the band back to the top'
            : n === 2
              ? 'Every 8th bar bass and hook walk up together'
              : 'No band ending'
        );
        saveSoon();
      });
    if (beCur() > 0) be.classList.add('on');
    const keyCh = d => {
      S.key = (S.key + d + 12) % 12;
      if (ctx) setTimeout(kit, 300);
      up();
    };
    /* v0.165: the basics first; the sound tweaks fold away under ADVANCED */
    /* v1.0: PUMP, GRIT, VINTAGE and DENSITY GUARD moved to SONG > MIX. Here only what is about your phone */
    const adv = el('details', 'adv'),
      sm = el('summary', '', 'PHONE AUDIO'),
      /* v1.312 the about lines step aside while PHONE AUDIO is open, so the sheet still fits the screen */
      setInfo = [
        devAbout(),
        installRow(),
        el(
          'p',
          'minehint',
          'String models, synth oscillators, filter and ensemble adapted from Mutable Instruments Plaits and Rings by Emilie Gillet, MIT licence.'
        )
      ];
    adv.addEventListener('toggle', () => setInfo.forEach(x => x && (x.hidden = adv.open)));
    adv.append(
      sm,
      row(lab('ENGINE'), eng),
      el(
        'p',
        '',
        'Crackles on an older phone? LIGHT: lighter reverbs, every sound kept. LIGHTEST: fewer synth voices. Exports always full.'
      ),
      row(
        btn(
          'RESET AUDIO',
          () => {
            closeSheet();
            resetAudio();
          },
          'gold'
        )
      ),
      el('p', '', 'Sound stuttering? RESET AUDIO restarts the sound engine. Your groove stays.')
    );
    b.append(
      el('h2', '', 'SETTINGS'),
      row(
        lab('TEMPO'),
        btn('−', () => {
          S.bpm = clamp(S.bpm - 1, 90, 134);
          up();
        }),
        bv,
        btn('+', () => {
          S.bpm = clamp(S.bpm + 1, 90, 134);
          up();
        })
      ),
      row(
        lab('KEY'),
        btn('−', () => keyCh(-1)),
        kv,
        btn('+', () => keyCh(1))
      ),
      row(ll, lr, swv),
      row(lab('BAND ENDING'), be),
      row(lab('VIEW'), viewSeg()),
      adv,
      ...setInfo,
      row(
        btn('START OVER', () => {
          try {
            localStorage.removeItem('discodasco1');
          } catch (e) {
            quiet(e);
          }
          S.plan = null;
          S.pbar = 0;
          S.blk = 0;
          S.auto = false;
          S.live = {};
          S.swing = null;
          S.slots = [0, 2, 0, 2];
          initState();
          S.mode = 'hook';
          closeSheet();
          sizeLater();
        }),
        btn('HINTS AGAIN', () => {
          hintsAgain();
          toast("Sgt. Groove's hints are back.");
        }),
        btn('CLOSE', closeSheet, 'gold')
      )
    );
    up();
  });
}
/* get the sound out of an audio or video file: decode it directly, or else play it silently and capture it (up to 10 s) */
async function clipAudio(file, tick) {
  const ab = await file.arrayBuffer();
  try {
    return await new Promise((res, rej) => {
      const p = ctx.decodeAudioData(ab.slice(0), res, rej);
      if (p && p.catch) p.catch(rej);
    });
  } catch (e) {
    quiet(e);
  }
  const url = URL.createObjectURL(file),
    vd = document.createElement('video');
  vd.src = url;
  vd.playsInline = true;
  vd.preload = 'auto';
  try {
    await new Promise((res, rej) => {
      vd.onloadedmetadata = res;
      vd.onerror = rej;
      setTimeout(rej, 8000);
    });
    const src = ctx.createMediaElementSource(vd),
      sp = ctx.createScriptProcessor(4096, 2, 2),
      mute = G(0),
      parts = [];
    let n = 0;
    const max = ctx.sampleRate * 10;
    sp.onaudioprocess = e => {
      if (n >= max) return;
      const a = e.inputBuffer.getChannelData(0),
        b = e.inputBuffer.numberOfChannels > 1 ? e.inputBuffer.getChannelData(1) : a,
        m = new Float32Array(a.length);
      for (let k = 0; k < a.length; k++) m[k] = (a[k] + b[k]) / 2;
      parts.push(m);
      n += m.length;
    };
    src.connect(sp).connect(mute).connect(ctx.destination);
    const t0 = Date.now(),
      iv = setInterval(() => tick && tick(((Date.now() - t0) / 1000).toFixed(0)), 500);
    await vd.play();
    await new Promise(res => {
      vd.onended = res;
      setTimeout(res, Math.min(10.5, (vd.duration || 10) + 0.5) * 1000);
    });
    vd.pause();
    clearInterval(iv);
    sp.disconnect();
    src.disconnect();
    if (!n) throw 0;
    const out = ctx.createBuffer(1, n, ctx.sampleRate),
      o = out.getChannelData(0);
    let at = 0;
    for (const m of parts) {
      o.set(m.subarray(0, Math.min(m.length, n - at)), at);
      at += m.length;
    }
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}
function trimBuf(buf) {
  const sr = buf.sampleRate,
    n = buf.length,
    ch = buf.numberOfChannels,
    mono = new Float32Array(n);
  for (let c = 0; c < ch; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < n; i++) mono[i] += d[i] / ch;
  }
  let pk = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(mono[i]);
    if (a > pk) pk = a;
  }
  if (pk < 0.001) return null;
  const th = pk * 0.06;
  let a = 0,
    z = n - 1;
  while (a < n && Math.abs(mono[a]) < th) a++;
  while (z > a && Math.abs(mono[z]) < th) z--;
  a = Math.max(0, a - Math.floor(sr * 0.008));
  z = Math.min(n - 1, z + Math.floor(sr * 0.12), a + sr * 8);
  const len = z - a + 1,
    out = ctx.createBuffer(1, len, sr),
    o = out.getChannelData(0);
  for (let i = 0; i < len; i++) o[i] = (mono[a + i] * 0.9) / pk;
  const f = Math.min(len, Math.floor(sr * 0.004));
  for (let i = 0; i < f; i++) {
    o[i] *= i / f;
    o[len - 1 - i] *= i / f;
  }
  return autoLoud(out);
}
/* v1.190 MIC CHOICE: AUTO (the phone decides), PHONE (the built-in mic, so Bluetooth earbuds keep playing in music quality) or EARBUDS (the headset mic).
   Kept in this browser (dd_mic). If the chosen mic is not there, the phone's own pick is used */
let VOX_TAKES = null; /* v1.315 the takes of the last vocal recording: { i: pad, bufs, pick, best, name } */
const MIC_MODES = ['auto', 'phone', 'buds'],
  MIC_NAME = { auto: '🎙 MIC: AUTO', phone: '🎙 MIC: PHONE', buds: '🎙 MIC: EARBUDS' },
  MIC_BT = /bluetooth|headset|hands-?free|airpods|buds|sco|wireless|bt /i;
const micMode = () => {
  try {
    return localStorage.getItem('dd_mic') || 'auto';
  } catch (e) {
    return 'auto';
  }
};
async function micPickId() {
  const m = micMode();
  if (!navigator.mediaDevices.enumerateDevices) return null;
  try {
    const L = (await navigator.mediaDevices.enumerateDevices()).filter(
      d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'
    );
    const bt = L.filter(d => MIC_BT.test(d.label)),
      ph = L.filter(d => !MIC_BT.test(d.label));
    /* v1.195 AUTO: with Bluetooth earbuds connected, the phone's own mic (better sound, and the earbuds can stay in music quality) */
    if (m === 'auto' && !bt.length) return null;
    const d = m === 'buds' ? bt[0] : ph[0];
    return d ? d.deviceId : null;
  } catch (e) {
    quiet(e);
    return null;
  }
}
/* MIC RECORDER: stops the music, records the microphone (raw, no phone processing), up to 12 s.
   Claude may block the microphone inside artifacts; then it says so and the file / camera buttons remain. */
let micRec = null;
async function micStart(onTick, onLevel) {
  /* v1.1: the whole song cuts out before you record (echo, reverb and loop tails too) and stays off, so you hear your take clean */ const wasPlaying = false;
  if (S.playing) stop();
  S.vox.forEach(q => {
    if (q.live)
      q.live.forEach(s => {
        try {
          s.stop();
        } catch (e) {
          quiet(e);
        }
      });
  });
  if (M.out) {
    M.out.gain.cancelScheduledValues(ctx.currentTime);
    M.out.gain.setValueAtTime(0, ctx.currentTime);
  }
  await new Promise(r => setTimeout(r, 350));
  let stream;
  try {
    const raw = { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      id = await micPickId();
    stream = await navigator.mediaDevices
      .getUserMedia({ audio: id ? { ...raw, deviceId: { exact: id } } : raw })
      .catch(() => navigator.mediaDevices.getUserMedia({ audio: raw }));
  } catch (e) {
    if (M.out) M.out.gain.setTargetAtTime(1, ctx.currentTime, 0.02);
    throw e;
  }
  const src = ctx.createMediaStreamSource(stream),
    sp = ctx.createScriptProcessor(4096, 1, 1),
    mute = G(0),
    parts = [],
    max = ctx.sampleRate * 12;
  let n = 0,
    t0c = null;
  sp.onaudioprocess = e => {
    if (n >= max) return;
    const a = new Float32Array(e.inputBuffer.getChannelData(0));
    if (t0c == null) t0c = ctx.currentTime - a.length / ctx.sampleRate;
    parts.push(a);
    n += a.length;
    let pk = 0;
    for (const x of a) pk = Math.max(pk, Math.abs(x));
    onLevel && onLevel(pk);
    if (n >= max && micRec) micRec.autoStop && micRec.autoStop();
  };
  src.connect(sp).connect(mute).connect(ctx.destination);
  const t0 = Date.now(),
    iv = setInterval(() => onTick && onTick((Date.now() - t0) / 1000), 200);
  micRec = {
    get t0() {
      return t0c;
    },
    stop() {
      clearInterval(iv);
      sp.disconnect();
      src.disconnect();
      stream.getTracks().forEach(t => t.stop());
      micRec = null;
      /* v1.195 after the mic, phones with Bluetooth earbuds stay in call quality (thin, tinny) as long as the same sound engine lives.
         A short pause and resume (v1.189) was not enough: the sound engine is now rebuilt fresh (samples and drum kits are kept, about half a second) */
      setTimeout(() => {
        if (micRec || !ctx) return;
        try {
          resetAudio(true, true);
        } catch (e) {
          quiet(e);
        }
      }, 400);
      if (M.out) {
        M.out.gain.cancelScheduledValues(ctx.currentTime);
        M.out.gain.setTargetAtTime(1, ctx.currentTime + 0.05, 0.02);
      }
      if (wasPlaying)
        setTimeout(() => {
          if (!S.playing) start();
        }, 150);
      if (!n) return null;
      const out = ctx.createBuffer(1, n, ctx.sampleRate),
        o = out.getChannelData(0);
      let at = 0;
      for (const m of parts) {
        o.set(m.subarray(0, Math.min(m.length, n - at)), at);
        at += m.length;
      }
      return out;
    }
  };
  return micRec;
}
/* GUIDED RECORDING: one tap. Four clicks and your starting note (the key's home note), then you sing for 2 bars while a ball bounces on the beat.
   Without headphones the band stays silent while you sing (nothing leaks into the microphone); with HEADPHONES on, the groove plays along.
   Only what you sang after the count-in is kept. cancel() stops it early. */
function voxBeep(t, f, len, g, type) {
  const o = ctx.createOscillator(),
    a = ctx.createGain();
  o.type = type || 'square';
  o.frequency.value = f;
  a.gain.setValueAtTime(0, t);
  a.gain.linearRampToValueAtTime(g, t + 0.004);
  a.gain.setValueAtTime(g, t + Math.max(0.01, len - 0.03));
  a.gain.linearRampToValueAtTime(0, t + len);
  o.connect(a).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
let voxRun = null;
try {
  S.voxPhones = localStorage.getItem('dd_phones') === '1';
} catch (e) {
  quiet(e);
}
/* v1.315 TAKES: with takes > 1 you just keep going: every pass of BARS bars is a take, up to `takes`; tap STOP (voxRun.stop) whenever
   you like and the recording is cut into its takes. done(buf, cancelled, takeBufs): buf is the first pass, takeBufs every pass that was sung */
async function voxGuided(st, ball, done, bars, takes) {
  const bl = 60 / S.bpm,
    hp = !!S.voxPhones,
    BARS = bars || 2,
    NT = Math.max(1, takes || 1);
  let dead = false,
    raf = 0,
    tm = 0;
  await micStart(null, null);
  if (!micRec) return;
  const t0 = ctx.currentTime + 0.3,
    tS = t0 + 4 * bl,
    pass = BARS * 4 * bl,
    tE = tS + NT * pass;
  let m = 60 + (((S.key % 12) + 12) % 12);
  if (m > 67) m -= 12;
  for (let k = 0; k < 4; k++) voxBeep(t0 + k * bl, k === 0 ? 1600 : 1100, 0.035, 0.22);
  /* the starting note sounds in two octaves at once, so a low voice and a high voice both find it */ voxBeep(
    t0,
    440 * Math.pow(2, (m - 69) / 12),
    bl * 3.5,
    0.08,
    'triangle'
  );
  voxBeep(t0, 440 * Math.pow(2, (m - 81) / 12), bl * 3.5, 0.045, 'sawtooth');
  const fin = keep => {
    if (dead) return;
    const tStop = ctx.currentTime;
    dead = true;
    cancelAnimationFrame(raf);
    clearTimeout(tm);
    voxRun = null;
    ball.hidden = true;
    if (hp && S.playing) stop();
    const t0r = micRec && micRec.t0,
      raw = micRec ? micRec.stop() : null;
    if (!keep) {
      done(null, true);
      return;
    }
    if (!raw || t0r == null) {
      done(null);
      return;
    }
    const sr = raw.sampleRate,
      a = Math.max(0, Math.floor((tS - 0.12 - t0r) * sr));
    if (a >= raw.length - sr * 0.2) {
      done(null);
      return;
    }
    const cut = ctx.createBuffer(1, raw.length - a, sr);
    cut.getChannelData(0).set(raw.getChannelData(0).subarray(a));
    /* the takes: every pass that was at least 60% sung (a pass cut short by STOP early on is dropped, unless it is the only one) */
    const segs = [],
      n = Math.max(1, Math.min(NT, Math.floor((Math.min(tStop, tE) - tS) / pass + 0.4))),
      L = Math.floor((pass + 0.24) * sr);
    for (let k = 0; k < n; k++) {
      const s0 = Math.floor(k * pass * sr);
      if (s0 >= cut.length - sr * 0.2) break;
      const len = Math.min(L, cut.length - s0),
        b = ctx.createBuffer(1, len, sr);
      b.getChannelData(0).set(cut.getChannelData(0).subarray(s0, s0 + len));
      segs.push(b);
    }
    done(segs[0] || cut, false, segs.length ? segs : [cut]);
  };
  if (hp)
    tm = setTimeout(
      () => {
        if (dead) return;
        try {
          M.out.gain.cancelScheduledValues(ctx.currentTime);
          M.out.gain.setValueAtTime(1, ctx.currentTime);
          start();
        } catch (e) {
          quiet(e);
        }
      },
      Math.max(0, (tS - ctx.currentTime - 0.08) * 1000)
    );
  ball.hidden = false;
  const tick = () => {
    if (dead) return;
    const now = ctx.currentTime;
    if (now >= tE + 0.25) {
      fin(true);
      return;
    }
    const ph = ((((now - t0) % bl) + bl) % bl) / bl;
    ball.style.transform = 'scale(' + (1 + 0.7 * Math.exp(-ph * 5)).toFixed(3) + ')';
    if (now < tS) {
      const k = Math.max(1, Math.min(4, Math.floor((now - t0) / bl) + 1));
      st.textContent = now < t0 ? 'Get ready...' : 'Listen: ' + k + ' of 4. That note is your start.';
      ball.classList.remove('sing');
    } else {
      const k = Math.min(NT - 1, Math.floor((now - tS) / pass)),
        br = Math.min(BARS, Math.floor((now - tS - k * pass) / (4 * bl)) + 1);
      st.textContent =
        (NT > 1 ? '♪ Take ' + (k + 1) + ' of ' + NT + ' · bar ' : '♪ SING! Bar ') + br + ' of ' + BARS + (NT > 1 ? ' · tap STOP when you have a good one' : '');
      ball.classList.add('sing');
    }
    raf = requestAnimationFrame(tick);
  };
  tick();
  voxRun = {
    cancel() {
      fin(false);
    },
    /* keep what was sung; before the singing starts this is a cancel */
    stop() {
      fin(ctx.currentTime > tS + 0.5);
    }
  };
}
/* peak-normalize a vocal to -1 dBFS */
/* v1.0: normBuf now means auto loudness (it used to push the peak to full level) */
function normBuf(buf) {
  return autoLoud(buf);
}
/* v1.0 VOCAL SCREEN in 3 tabs that never scroll: GET (record or load, trim, clear), STYLE (one-tap sound presets + PITCH; MORE for the single switches), WHEN (its role in the song) */
const VOX_STY = [
  ['clean', 'CLEAN', {}],
  ['radio', 'RADIO', { worn: 2 }],
  ['dub', 'DUB THROW', { echo: true, space: true }],
  ['dreamy', 'DREAMY', { dbl: true, space: true, phas: true }],
  ['swell', 'REVERSE SWELL', { swell: true, space: true }],
  ['stutter', 'STUTTER CHOP', { stut: true, echo: true }],
  ['tune', 'AUTO-TUNE', { fx: 'tune', dbl: true }],
  ['vocoder', 'VOCODER', { fx: 'vocoder', space: true }],
  ['talkbox', 'TALKBOX', { fx: 'talkbox' }],
  ['robot', 'ROBOT', { robot: true, worn: 1 }]
];
/* v1.1 the presets shown first; the rest stay one tap away under MORE */
/* v1.140 the 8 sound cards on STYLE (older looks above still load from saved grooves and the library) */
VOX_STY.push(
  ['tuned', 'TUNED', { fx: 'tune', dbl: true, space: true, lvl: 1.12 }],
  ['diva', 'DIVA', { fx: 'diva', dbl: true, space: true, lvl: 1.26 }],
  ['harmony', 'HARMONY', { fx: 'harm', space: true }],
  ['chops', 'CHOPS', { fx: 'chop', echo: true, lvl: 1.19 }],
  ['robot2', 'ROBOT', { fx: 'vocoder', space: true }],
  ['radio2', 'RADIO', { worn: 2, echo: true, lvl: 0.89 }]
);
const VOX_CARDS = ['clean', 'tuned', 'diva', 'harmony', 'chops', 'robot2', 'dreamy', 'radio2'],
  VOX_CARD_TIPS = {
    clean: 'CLEAN: just your voice, made to sit in the mix.',
    tuned: 'TUNED: the classic hard auto-tune, doubled. Sing close to the notes and it locks on.',
    diva: 'DIVA: your take a fourth up and in tune, but still you. Sing low and relaxed.',
    harmony: 'HARMONY: a second you sings a third above. Long, slow notes sound best.',
    chops: 'CHOPS: your take cut at each syllable and played as a riff. Short words chop best: "hey", "oh", "yeah".',
    robot2: 'ROBOT: your voice plays the chords like a vocoder. Speak or sing in rhythm; the notes come from the chords.',
    dreamy: 'DREAMY: doubled, swirling and far away. Great for breaks and soft lines.',
    radio2: 'RADIO: an old small speaker with an echo. Good for a short shout or a spoken line.'
  },
  VOX_TUNE_TIPS = {
    off: 'Tuning off: your voice as you sang it.',
    fix: 'GENTLE: nudges off notes into the key. You still sound human.',
    hard: '',
    auto: 'HARD: snaps every note into the key, the classic robot tune.',
    hook: "TO HOOK: snaps to the notes the hook plays. Play the groove a bar first so I hear the hook."
  };
const VOX_FLAGS = ['echo', 'space', 'dbl', 'phas', 'swell', 'rev', 'stut', 'robot', 'vfilt', 'canon'];
function voxStyApply(v, k) {
  const P = (VOX_STY.find(s => s[0] === k) || VOX_STY[0])[2];
  VOX_FLAGS.forEach(f => (v[f] = false));
  v.fx = 'none';
  v.worn = 0;
  /* v1.142 each card is level-matched (measured): lvl evens out the loudness between cards */
  v.lvl = k === 'dreamy' ? 1.26 : 1;
  Object.assign(v, P);
  v.sty = k;
  if (v.swell) swellPrep(v);
}
/* auto loudness: every vocal is set to the same loudness (RMS of the sung part, not just the loudest peak), with the peaks kept under -0.5 dB */
function autoLoud(buf) {
  if (!buf) return buf;
  const d = buf.getChannelData(0),
    sr = buf.sampleRate,
    w = Math.max(1, Math.round(sr * 0.05));
  let pk = 0;
  for (const x of d) pk = Math.max(pk, Math.abs(x));
  if (pk < 1e-4) return buf;
  const E = [];
  for (let i = 0; i < d.length; i += w) {
    let e = 0;
    const z = Math.min(d.length, i + w);
    for (let j = i; j < z; j++) e += d[j] * d[j];
    E.push(e / (z - i));
  }
  const mx = Math.max(...E),
    use = E.filter(e => e > mx * 3e-5),
    rms = Math.sqrt(use.reduce((a, b) => a + b, 0) / Math.max(1, use.length));
  const g = Math.min(0.158 / Math.max(rms, 1e-6), 0.94 / pk),
    out = ctx.createBuffer(1, d.length, sr),
    o = out.getChannelData(0);
  for (let i = 0; i < d.length; i++) o[i] = d[i] * g;
  return out;
}
/* ---------- v1.141 VOCAL GUIDE: a TIPS page (a good take, what to sing, the 3 steps) and Sgt. Groove walking you through, step by step ---------- */
const VOX_TIPS_PAGES = [
  [
    'GOOD TAKE',
    [
      'Soft room: a closet full of clothes or a duvet over your head beats a bathroom.',
      'Phone a hand-width from your mouth, a little to the side: no pops on P and B.',
      "Don't cover the mic: it's at the bottom of the phone.",
      'Headphones ON: you hear the groove, and the band does not leak in.',
      'Sing out like on stage. A shy voice sounds thin on a phone.',
      'Do three takes, keep the best. AGAIN costs nothing.'
    ]
  ],
  [
    'WHAT TO SING',
    [
      'One short line, two or four times. House loves repeating.',
      'Long vowels (ooh, aah, yeah) for DIVA and HARMONY.',
      'Short words (hey, go, move, come on) for CHOPS.',
      'A shout or a spoken line for RADIO.',
      'Hum the hook first, then put words on it. TO HOOK tuning locks onto it.',
      'The beeps give your starting note: begin on it.'
    ]
  ],
  [
    'THE 3 STEPS',
    [
      '1  GET: tap REC and sing 2 bars, or load a FILE, or pick from LIBRARY.',
      '2  STYLE: tap one sound card. It plays straight away.',
      '   FINE TUNE: tuning, pitch, echo, space, start and end.',
      '3  WHEN: where it sings in the song. AUTO is fine.',
      'Four VOCAL pads: one for the hook line, one for a shout, one for the break...'
    ]
  ]
];
/* ---------- v1.193 PERF TEST (dev): one tap, about 20 s. 1) how fast the engine renders the groove (x real time: the higher, the more headroom),
   2) 10 s of playing: screen hitches over 50 ms, the longest one, stutters the sound engine had to recover from, and the smallest planning margin ---------- */
async function perfSheet() {
  ensureAudio();
  const out = el('div', 'perfout'),
    say = t => (out.textContent = t);
  sheet(b => {
    b.append(el('h2', '', 'PERF TEST'), el('p', '', 'About 20 seconds. Keep the screen on, don\'t touch it.'), out, row(btn('DONE', closeSheet, 'gold')));
  });
  /* v1.199 the app opens on a blank groove: then the test plays a full one (every part, heavy sounds) and puts yours back afterwards */
  const cur = (S.walk && S.walk.cur) || {},
    empty = !PL.some(p => cur[p]),
    blank = empty ? { s: snapshot(), name: S.loopName || '' } : null;
  if (empty) {
    ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'].forEach(p => {
      const c = deal(p)[0];
      applyCard(c);
      S.walk.cur[p] = c;
    });
    S.walk.step = WALK.indexOf('hstr');
  }
  say((empty ? 'No groove yet: playing a test groove. ' : '') + '1/2 render speed…');
  const R = {};
  try {
    const keep = window.exportPack;
    const g = new Promise(res => {
      window.exportPack = async () => {
        MREC = null;
        res();
      };
    });
    const t0 = performance.now();
    await exportFast('loop');
    await g;
    window.exportPack = keep;
    const L = exportFast.last || {};
    R.speed = L.song && L.took ? L.song / L.took : null;
  } catch (e) {
    quiet(e);
  }
  say('2/2 playing for 10 s…');
  const st0 = clockTick.stutters || 0;
  let last = performance.now(),
    hitch = 0,
    worst = 0,
    minAhead = 9,
    run = true;
  const fr = () => {
    const n = performance.now(),
      d = n - last;
    last = n;
    if (d > 50) hitch++;
    worst = Math.max(worst, d);
    if (ctx && S.playing) minAhead = Math.min(minAhead, S.nextT - ctx.currentTime);
    if (run) requestAnimationFrame(fr);
  };
  if (!S.playing) start();
  requestAnimationFrame(fr);
  /* v1.198 the real load of the sound engine, where the browser can tell (Chrome's renderCapacity): average and peak share of the time it has per block, and dropouts */
  let cap = null;
  try {
    if (ctx.renderCapacity && ctx.renderCapacity.start) {
      cap = { avg: 0, peak: 0, under: 0, n: 0 };
      ctx.renderCapacity.addEventListener('update', e => {
        cap.avg += e.averageLoad;
        cap.n++;
        cap.peak = Math.max(cap.peak, e.peakLoad);
        cap.under = Math.max(cap.under, e.underrunRatio);
      });
      ctx.renderCapacity.start({ updateInterval: 1 });
    }
  } catch (e) {
    quiet(e);
    cap = null;
  }
  await new Promise(r => setTimeout(r, 10000));
  run = false;
  try {
    if (cap) ctx.renderCapacity.stop();
  } catch (e) {
    quiet(e);
  }
  const st = (clockTick.stutters || 0) - st0;
  const v = R.speed == null ? '?' : R.speed.toFixed(1) + 'x';
  /* v1.198 the verdict is about PLAYING: stutters, screen hitches, the planning margin and (if known) the engine's load. Export speed is only shown */
  const load = cap && cap.n ? Math.round((cap.avg / cap.n) * 100) : null,
    peak = cap && cap.n ? Math.round(cap.peak * 100) : null,
    ok = st === 0 && worst < 120 && minAhead > 0.04 && (peak == null || peak < 90);
  const txt =
    'PERF ' + (ok ? 'GOOD' : 'TIGHT') + (load != null ? ' · engine load ' + load + '% (peak ' + peak + '%, dropouts ' + Math.round(cap.under * 1000) / 10 + '%)' : ' · engine load: not reported by this browser') + ' · export ' + v + ' real time · hitches ' + hitch + ' (worst ' + Math.round(worst) + ' ms) · stutters ' + st +
    ' · min margin ' + Math.round(minAhead * 1000) + 'ms · ' + (empty ? 'test groove' : 'your groove') + ' · cached notes ' + (typeof NOTE_CACHE !== 'undefined' ? NOTE_CACHE.size : 0) + ' · ' + (navigator.hardwareConcurrency || '?') + ' cores';
  say(txt);
  try {
    navigator.clipboard && navigator.clipboard.writeText(txt);
  } catch (e) {
    quiet(e);
  }
  sgtSay('Perf test done (copied): ' + (ok ? 'all good.' : 'the phone is working hard.'));
  if (blank) {
    stop();
    try {
      newLoop(true);
      goStep(0);
    } catch (e) {
      quiet(e);
    }
  }
}
/* ---------- v1.176 MIX LAB (dev): tune the four fattening tricks by ear while a groove plays. A/B switches them all off and on,
   COPY gives the values to paste in the chat (they then become everyone's default). Kept in this browser (dd_mixlab) ---------- */
const MIXLAB = [
  /* v1.178 defaults = Wim's MIX LAB values (v1.179: NEW YORK and TAPE BUMP a bit lower, tuned on cheap earbuds) */
  ['ny', 'NEW YORK', 0.3, 0.8, v => (v * 100).toFixed(0) + '%'],
  ['warm', 'WARMTH', 0.2, 0.4, v => (v * 100).toFixed(0) + '%'],
  ['room', 'ROOM', 1.03, 2, v => (v * 100).toFixed(0) + '%'],
  ['tape', 'TAPE BUMP', 1.5, 4, v => v.toFixed(1) + ' dB']
];
/* v1.180 your own slider values only count while the defaults stay the same: when a new version changes a default, they reset by themselves */
const MIXLAB_SIG = () => MIXLAB.map(x => x[2]).join(',');
const mixLabGet = () => {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem('dd_mixlab') || '{}');
    if (o.sig !== MIXLAB_SIG()) {
      o = { sig: MIXLAB_SIG() };
      localStorage.setItem('dd_mixlab', JSON.stringify(o));
    }
  } catch (e) {
    quiet(e);
  }
  return o;
};
function mixLabApply() {
  if (!ctx || !M.nyWet) return;
  const o = mixLabGet(),
    off = !!o.off,
    v = k => (off ? 0 : o[k] ?? MIXLAB.find(x => x[0] === k)[2]),
    t = ctx.currentTime;
  M.nyWet.gain.setTargetAtTime(v('ny'), t, 0.05);
  M.warmWet.gain.setTargetAtTime(v('warm'), t, 0.05);
  M.roomWet.gain.setTargetAtTime(v('room'), t, 0.05);
  if (M.tapeBump) M.tapeBump.gain.setTargetAtTime(v('tape'), t, 0.05);
}
function mixLabSheet() {
  ensureAudio();
  if (!S.playing) start();
  sheet(b => {
    const o = mixLabGet(),
      save = () => {
        try {
          localStorage.setItem('dd_mixlab', JSON.stringify(o));
        } catch (e) {
          quiet(e);
        }
        mixLabApply();
      };
    b.append(el('h2', '', 'MIX LAB'), el('p', '', 'Move a slider while the groove plays. A/B compares with all four off.'));
    MIXLAB.forEach(([k, l, d, mx, f]) => {
      const cur = o[k] ?? d,
        lab = el('p', 'vlab', l + ': ' + f(cur)),
        r = el('input');
      r.type = 'range';
      r.min = 0;
      r.max = mx;
      r.step = mx / 100;
      r.value = cur;
      r.style.cssText = 'width:100%;margin:2px 0 8px';
      r.addEventListener('input', () => {
        o[k] = +r.value;
        lab.textContent = l + ': ' + f(o[k]);
        save();
      });
      b.append(lab, r);
    });
    const ab = btn(o.off ? 'A/B: ALL OFF' : 'A/B: ON', () => {
      o.off = !o.off;
      ab.textContent = o.off ? 'A/B: ALL OFF' : 'A/B: ON';
      ab.classList.toggle('on', !o.off);
      save();
    });
    if (!o.off) ab.classList.add('on');
    b.append(
      row(
        ab,
        btn('COPY', async () => {
          const txt = 'MIX LAB ' + MIXLAB.map(([k, l, d, mx, f]) => l + ' ' + f(o[k] ?? d)).join(', ');
          try {
            await navigator.clipboard.writeText(txt);
            toast('Copied. Paste it in the chat.');
          } catch (e) {
            toast(txt);
          }
        })
      ),
      row(
        btn('RESET', () => {
          try {
            localStorage.removeItem('dd_mixlab');
          } catch (e) {
            quiet(e);
          }
          mixLabApply();
          mixLabSheet();
        }),
        btn('DONE', closeSheet, 'gold')
      )
    );
  });
}
function voxTipsSheet(i, pg) {
  pg = pg || 0;
  sheet(b => {
    const tabs = el('div', 'seg');
    VOX_TIPS_PAGES.forEach(([l], k) => {
      const x = btn(l, () => voxTipsSheet(i, k));
      if (k === pg) x.classList.add('on');
      tabs.append(x);
    });
    const ul = el('div', 'vtips');
    ul.style.cssText = 'display:flex;flex-direction:column;gap:9px;margin:10px 2px;line-height:1.35';
    VOX_TIPS_PAGES[pg][1].forEach(t => ul.append(el('p', '', (/^\d|^ /.test(t) ? '' : '• ') + t)));
    b.append(el('h2', '', 'VOCAL TIPS'), row(tabs), ul, row(btn('◂ BACK', () => voxSheet(i, 'get'), 'gold')));
  });
}
/* Sgt. Groove's walk: the next step after each one, only the first few times (dd_voxguide counts) */
const VOX_GUIDE = {
  got: 'Nice take! Next step: tap STYLE and pick a sound card. Try TUNED or DIVA first.',
  styled: 'Sounds good. Last step: WHEN picks where it sings in the song. AUTO already does a fine job.'
};
let voxTipN = 0;
function voxGuideSay(what) {
  try {
    if (what === 'tip') {
      const all = VOX_TIPS_PAGES[0][1].concat(VOX_TIPS_PAGES[1][1]);
      let n = +(localStorage.getItem('dd_voxtip') || 0);
      if (voxTipN++ % 2) return;
      sgtSay('Recording tip: ' + all[n % all.length] + ' More under 💡 TIPS.');
      localStorage.setItem('dd_voxtip', String(n + 1));
      return;
    }
    const k = 'dd_voxguide_' + what,
      n = +(localStorage.getItem(k) || 0);
    if (n >= 3) return;
    localStorage.setItem(k, String(n + 1));
    sgtSay(VOX_GUIDE[what]);
  } catch (e) {
    quiet(e);
  }
}
function voxSheet(i, tab) {
  ensureAudio();
  const v = S.vox[i];
  S.voxTab = tab || S.voxTab || (v.buf ? 'style' : 'get');
  if (!v.buf && S.voxTab !== 'get') S.voxTab = 'get';
  sheet(b => {
    const T = S.voxTab,
      go = t => {
        S.voxTab = t;
        voxSheet(i);
      },
      play = () => {
        if (v.buf) voxPreview(i);
      };
    const tabs = el('div', 'seg ktabs vtabs');
    [
      ['get', 'GET'],
      ['style', 'STYLE'],
      ['when', 'WHEN']
    ].forEach(([k, l]) => {
      const x = btn(l, () => go(k));
      if (T === k) x.classList.add('on');
      if (k !== 'get' && !v.buf) x.disabled = true;
      tabs.append(x);
    });
    b.append(el('h2', '', 'VOCAL ' + (i + 1) + (v.name ? ' · ' + v.name.toUpperCase().slice(0, 16) : '')), tabs);
    if (T === 'get') {
      const st = el(
        'p',
        '',
        v.buf
          ? S.voxJust === i
            ? 'Got it! You hear it in the groove. Not happy? Tap AGAIN.'
            : 'Loaded, ' + v.buf.duration.toFixed(1) + ' s. Trimmed and set to the right loudness for you.'
          : 'Tap REC. Four clicks and your starting note (low and high), then sing for 2 bars.'
      );
      const got = (t, name, rec, noSave) => {
        v.buf = autoLoud(t);
        v.bufOrig = null;
        v.trim = null;
        v.bufR = null;
        v.bufT = null;
        v.bufF = null;
        v.plan = false;
        v.name = name;
        /* a sung take gets the gentle KEY FIX and is heard in the groove straight away */ if (rec) {
          v.fix = true;
          S.voxJust = i;
        }
        if (!noSave)
          try {
            voxSave(v.buf, name, null);
          } catch (e) {
            quiet(e);
          }
        if (rec && !S.playing) start();
        else playVox(i, ctx.currentTime + 0.05);
        if (!rec) voxGuideSay('got');
        refresh();
        voxSheet(i, 'get');
      };
      const mkIn = (txt, cap, id) => {
        const l = el('label', 'fbtn', txt);
        const inp = el('input');
        inp.type = 'file';
        inp.accept = cap ? 'video/*' : 'audio/*,video/*';
        inp.id = id;
        if (cap) inp.setAttribute('capture', 'user');
        l.htmlFor = id;
        inp.addEventListener('change', async () => {
          const f = inp.files[0];
          inp.value = '';
          if (!f) return;
          st.textContent = 'Reading the sound...';
          try {
            const dec = await clipAudio(f, ms => {
              st.textContent = 'Reading the sound... ' + ms + ' s';
            });
            const t = trimBuf(dec);
            if (!t) throw 0;
            got(t, f.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 40));
          } catch (e) {
            st.textContent = 'No sound could be read from that clip. Try an mp3, m4a, wav or a video.';
          }
        });
        l.append(inp);
        return l;
      };
      const meter = el('div', 'vmeter'),
        mfill = el('i');
      meter.append(mfill);
      meter.hidden = true;
      const ball = el('div', 'vball');
      ball.hidden = true;
      const rb = btn(
        v.buf ? '● AGAIN' : '● REC',
        async () => {
          if (voxRun) {
            voxRun.stop();
            return;
          }
          try {
            st.textContent = 'Starting the microphone...';
            rb.textContent = '■ STOP';
            rb.classList.add('rec');
            /* v1.315 TAKES: keep singing over the loop, up to 3 passes; STOP when you have a good one. Every pass is a take,
               the fullest one plays first, and TAKE 1 / 2 / 3 under REC let you hear and pick the others */
            await voxGuided(
              st,
              ball,
              (buf, cancelled, segs) => {
                rb.textContent = v.buf ? '● AGAIN' : '● REC';
                rb.classList.remove('rec');
                if (cancelled) {
                  st.textContent = 'Cancelled. Tap REC to try again.';
                  return;
                }
                const T = [];
                (segs || [buf]).forEach(sb => {
                  if (!sb) return;
                  let pk = 0;
                  for (const q of sb.getChannelData(0)) pk = Math.max(pk, Math.abs(q));
                  const t = trimBuf(sb);
                  if (!t) return;
                  /* the fullest take: how many 20 ms frames carry the voice (at least a tenth of the take's loudest frame) */
                  const d = t.getChannelData(0),
                    W = Math.floor(t.sampleRate * 0.02),
                    F = [];
                  for (let j = 0; j + W <= d.length; j += W) {
                    let e = 0;
                    for (let q = j; q < j + W; q += 4) e += d[q] * d[q];
                    F.push(e);
                  }
                  const top = Math.max(...F, 1e-9);
                  T.push({ t, pk, score: F.filter(e => e > top * 0.01).length });
                });
                if (!T.length) {
                  st.textContent = 'Too quiet, nothing was kept. Sing a bit closer to the phone.';
                  return;
                }
                const nm =
                  'Recording ' +
                  new Date().toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
                /* v1.137 STUDIO: every take is cleaned up like a studio vocal; Sgt. Groove says what he heard */
                st.textContent = 'Studio cleanup...';
                Promise.all(T.map(x => studioVox(x.t, x.pk).catch(() => ({ buf: x.t, info: null }))))
                  .then(R => {
                    const best = T.reduce((a, x, j) => (x.score > T[a].score ? j : a), 0);
                    VOX_TAKES = R.length > 1 ? { i, bufs: R.map(r => r.buf), pick: best, best, name: nm } : null;
                    got(R[best].buf, nm, true);
                    if (R[best].info) sgtSay(studioTip(R[best].info));
                    setTimeout(() => voxGuideSay('got'), 4500);
                  })
                  .catch(e => {
                    quiet(e);
                    got(T[0].t, nm, true);
                  });
              },
              2,
              3
            );
          } catch (e) {
            S.micBlocked = true;
            voxSheet(i, 'get');
            toast('Microphone blocked here: use CAMERA (only the sound is kept), FILE or LIBRARY');
          }
        },
        'gold'
      );
      rb.classList.add('vrec');
      const hb = btn(S.voxPhones ? '🎧 HEADPHONES: ON' : '🎧 HEADPHONES: OFF', () => {
        S.voxPhones = !S.voxPhones;
        try {
          localStorage.setItem('dd_phones', S.voxPhones ? '1' : '');
        } catch (e) {
          quiet(e);
        }
        hb.textContent = S.voxPhones ? '🎧 HEADPHONES: ON' : '🎧 HEADPHONES: OFF';
        hb.classList.toggle('on', !!S.voxPhones);
        st.textContent = S.voxPhones
          ? 'With headphones the band plays along while you sing.'
          : 'Without headphones the band stays quiet while you sing. The ball shows the beat.';
      });
      if (S.voxPhones) hb.classList.add('on');
      const mb = btn(MIC_NAME[micMode()], () => {
        const nx = MIC_MODES[(MIC_MODES.indexOf(micMode()) + 1) % MIC_MODES.length];
        try {
          localStorage.setItem('dd_mic', nx);
        } catch (e) {
          quiet(e);
        }
        mb.textContent = MIC_NAME[nx];
        st.textContent =
          nx === 'phone'
            ? 'The phone mic records. Bluetooth earbuds keep the band in full quality.'
            : nx === 'buds'
              ? 'The earbuds mic records (sounds thinner, like a phone call).'
              : 'AUTO: with Bluetooth earbuds on, the phone mic records.';
      });
      /* v1.315 the takes of the last recording: tap one to hear it in the groove; it becomes the vocal */
      const tk =
        VOX_TAKES && VOX_TAKES.i === i && v.name === VOX_TAKES.name
          ? row(
              ...VOX_TAKES.bufs.map((tb, j) => {
                const x = btn('TAKE ' + (j + 1) + (j === VOX_TAKES.best ? ' ★' : ''), () => {
                  VOX_TAKES.pick = j;
                  got(tb, VOX_TAKES.name, true, true);
                });
                if (j === VOX_TAKES.pick) x.classList.add('on');
                return x;
              })
            )
          : null;
      b.append(
        st,
        row(rb, hb, mb),
        ...(tk ? [tk] : []),
        ball,
        el('p', 'vlab', 'OTHER WAYS'),
        row(
          ...(S.micBlocked ? [mkIn('CAMERA', true, 'vxRec')] : []),
          mkIn('FILE', false, 'vxFile'),
          btn('LIBRARY', () => voxLibPick(i)),
          btn('💡 TIPS', () => voxTipsSheet(i))
        )
      );
      /* v1.141 no take yet: Sgt. Groove gives one recording tip each time (a new one every visit) */
      if (!v.buf) voxGuideSay('tip');
      if (v.buf)
        b.append(
          row(
            btn('★ PLAN', () => voxPlans(i), 'gold'),
            btn('✂ TRIM', () => voxTrimSheet(i)),
            btn('CLEAR', () => {
              if (S.voxManual) S.voxManual[i] = false;
              v.buf = null;
              v.bufOrig = null;
              v.trim = null;
              v.bufR = null;
              v.bufT = null;
              v.name = null;
              refresh();
              voxSheet(i, 'get');
            })
          )
        );
    } else if (T === 'style') {
      /* v1.140 STYLE is 8 big sound cards, one tap each. FINE TUNE holds only TUNING, PITCH, ECHO, SPACE and the start and end (TRIM) */
      const fine = !!S.voxMore;
      if (!fine) {
        const g = el('div', 'vstyles');
        VOX_CARDS.forEach(k => {
          const l = VOX_STY.find(x => x[0] === k)[1],
            x = btn(l, () => {
              voxStyApply(v, k);
              saveSoon();
              if (k === 'diva' || k === 'harmony') voxSSMode(v, k === 'diva' ? 'diva' : 'harm');
              if (k === 'harmony' || k === 'chops' || k === 'tuned') voxSSGet(v);
              sgtSay(VOX_CARD_TIPS[k]);
              setTimeout(() => voxGuideSay('styled'), 4000);
              voxSheet(i, 'style');
              play();
            });
          if (v.sty === k || (!v.sty && k === 'clean')) x.classList.add('on');
          g.append(x);
        });
        b.append(g, row(btn('FINE TUNE ▸', () => ((S.voxMore = true), voxSheet(i, 'style')))));
      } else {
        const tunable = !v.fx || ['none', 'tune', 'hook'].includes(v.fx),
          cur = v.fx === 'hook' ? 'hook' : v.fx === 'tune' ? 'auto' : v.fix ? 'fix' : 'off',
          tg = el('div', 'seg');
        [
          ['off', 'OFF'],
          ['fix', 'GENTLE'],
          ['auto', 'HARD'],
          ['hook', 'TO HOOK']
        ].forEach(([k, l]) => {
          const x = btn(l, () => {
            v.fix = k === 'fix';
            v.fx = k === 'auto' ? 'tune' : k === 'hook' ? 'hook' : 'none';
            if (k === 'hook') voxSSMode(v, 'hook');
            sgtSay(VOX_TUNE_TIPS[k]);
            saveSoon();
            voxSheet(i, 'style');
            play();
          });
          if (cur === k) x.classList.add('on');
          if (!tunable) x.disabled = true;
          tg.append(x);
        });
        const sw = (f, l) => {
          const x = btn(l, () => {
            v[f] = !v[f];
            saveSoon();
            voxSheet(i, 'style');
            play();
          });
          if (v[f]) x.classList.add('on');
          return x;
        };
        const step = d => () => {
          v.tune = clamp((v.tune || 0) + d, -12, 12);
          v.bufT = null;
          saveSoon();
          voxSheet(i, 'style');
          play();
        };
        b.append(
          el('p', 'vlab', tunable ? 'TUNING' : 'TUNING: already part of this sound'),
          tunable ? row(tg) : el('span'),
          el('p', 'vlab', 'PITCH'),
          row(btn('−', step(-1)), el('span', 'val', (v.tune > 0 ? '+' : '') + (v.tune || 0) + ' st'), btn('+', step(1))),
          el('p', 'vlab', 'ROOM'),
          row(sw('echo', 'ECHO'), sw('space', 'SPACE')),
          row(
            btn('✂ START & END', () => voxTrimSheet(i)),
            btn('◂ SOUNDS', () => ((S.voxMore = false), voxSheet(i, 'style')))
          )
        );
      }
    } else {
      const cur = voxRole(i),
        auto = !(S.voxManual && S.voxManual[i]),
        g = el('div', 'vstyles');
      const ab = btn('AUTO', () => {
        if (S.voxManual) S.voxManual[i] = false;
        saveSoon();
        voxSheet(i, 'when');
      });
      if (auto) ab.classList.add('on');
      g.append(ab);
      VOX_ROLES.forEach(([k, l]) => {
        const x = btn(l, () => {
          S.voxPlan = S.voxPlan || S.vox.map((_, j) => voxRole(j));
          S.voxPlan[i] = k;
          (S.voxManual = S.voxManual || [])[i] = true;
          saveSoon();
          voxSheet(i, 'when');
        });
        if (!auto && cur === k) x.classList.add('on');
        g.append(x);
      });
      const R = VOX_ROLES.find(r => r[0] === cur) || VOX_ROLES[0];
      b.append(g, el('p', 'vlab', (auto ? 'AUTO picks ' + R[1] + ': ' : R[1] + ': ') + R[2] + '.'));
    }
    b.append(row(btn('▶', play), btn('DONE', closeSheet, 'gold')));
  });
}
/* record the performance: REC captures the sound as a WAV file (the clean, uncompressed sound after the master limiter)
   and every note as a MIDI file, one track per part, for other music apps. Samples and vocals are only in the WAV. */
let rec = null,
  dlP = null;
function toggleRec() {
  ensureAudio();
  if (EXPA) {
    exportCancel();
    return;
  }
  if (rec) {
    stopRec();
    return;
  }
  const sr = ctx.sampleRate,
    sp = ctx.createScriptProcessor(4096, 2, 2),
    mute = G(0),
    L = [],
    R = [];
  let n = 0;
  const MAXS = sr * 60 * 12;
  sp.onaudioprocess = e => {
    if (!rec || n >= MAXS) return;
    const a = e.inputBuffer.getChannelData(0),
      b = e.inputBuffer.numberOfChannels > 1 ? e.inputBuffer.getChannelData(1) : a,
      la = new Int16Array(a.length),
      lb = new Int16Array(a.length);
    for (let i = 0; i < a.length; i++) {
      la[i] = Math.max(-32768, Math.min(32767, Math.round(a[i] * 32767)));
      lb[i] = Math.max(-32768, Math.min(32767, Math.round(b[i] * 32767)));
    }
    L.push(la);
    R.push(lb);
    n += a.length;
    if (n >= MAXS) stopRec();
  };
  (M.out || M.comp).connect(sp);
  sp.connect(mute).connect(ctx.destination);
  rec = { sp, L, R, sr, t0: ctx.currentTime, bpm: S.bpm };
  MREC = { t0: ctx.currentTime, ev: [] };
  $('#bRec').classList.add('on');
  $('#bRec').textContent = '■ STOP REC';
  if (!S.playing) start();
  toast('Recording: WAV + MIDI');
}
function stopRec() {
  if (!rec) return;
  const r = rec;
  rec = null;
  try {
    (M.out || M.comp).disconnect(r.sp);
  } catch (e) {
    quiet(e);
  }
  try {
    r.sp.disconnect();
  } catch (e) {
    quiet(e);
  }
  const tEnd = ctx.currentTime,
    ev = MREC ? MREC.ev.filter(e => e[1] < tEnd) : [],
    t0 = MREC ? MREC.t0 : r.t0;
  MREC = null;
  $('#bRec').classList.remove('on');
  $('#bRec').textContent = '● REC SONG';
  const wav = makeWav(r.L, r.R, r.sr),
    mid = makeMidi(ev, t0, r.bpm);
  takeSheet(wav, mid, ev.length);
}
/* 16-bit stereo WAV */
function makeWav(L, R, sr) {
  const n = L.reduce((a, x) => a + x.length, 0),
    buf = new ArrayBuffer(44 + n * 4),
    v = new DataView(buf);
  const w = (o, str) => {
    for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i));
  };
  w(0, 'RIFF');
  v.setUint32(4, 36 + n * 4, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  w(36, 'data');
  v.setUint32(40, n * 4, true);
  let o = 44;
  for (let c = 0; c < L.length; c++) {
    const a = L[c],
      b = R[c];
    for (let i = 0; i < a.length; i++) {
      v.setInt16(o, a[i], true);
      v.setInt16(o + 2, b[i], true);
      o += 4;
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}
/* standard MIDI file, type 1: a tempo track plus one track per part. Drums and percussion on channel 10 with General MIDI drum notes. */
const MIDI_PARTS = [
  ['drums', 'Drums', 9],
  ['perc', 'Percussion', 9],
  ['bass', 'Bass', 0],
  ['keys', 'Chords', 1],
  ['chank', 'Guitar', 2],
  ['lead', 'Hook', 3],
  ['hstr', 'Strings', 4]
];
/* v1.015 key signature for the MIDI file: sharps (+) or flats (-) of the key, and whether it is minor */
function makeMidi(ev, t0, bpm, marks) {
  const PPQ = 480,
    tk = t => Math.max(0, Math.round((((t - t0) * bpm) / 60) * PPQ)),
    vlq = x => {
      const o = [x & 127];
      while ((x >>= 7)) o.unshift((x & 127) | 128);
      return o;
    },
    str = s => [...unescape(encodeURIComponent(s))].map(c => c.charCodeAt(0)),
    u32 = x => [(x >>> 24) & 255, (x >>> 16) & 255, (x >>> 8) & 255, x & 255],
    trk = d => [...str('MTrk'), ...u32(d.length), ...d];
  const us = Math.round(60e6 / bpm),
    tempo = [
      0,
      255,
      81,
      3,
      (us >> 16) & 255,
      (us >> 8) & 255,
      us & 255,
      0,
      255,
      88,
      4,
      4,
      2,
      24,
      8,
      0,
      255,
      3,
      ...vlq(11),
      ...str('Disco Dasco'),
      0,
      255,
      89,
      2,
      ...midiKeySig()
    ];
  /* section markers (meta event 6), one per block of the song */
  {
    let last = 0;
    (marks || [])
      .filter(m => m[0] >= t0 - 0.01)
      .forEach(([t, name]) => {
        const at = tk(t),
          nm = str(name);
        tempo.push(...vlq(Math.max(0, at - last)), 255, 6, ...vlq(nm.length), ...nm);
        last = Math.max(last, at);
      });
  }
  tempo.push(0, 255, 47, 0);
  const tracks = [trk(tempo)];
  for (const [id, name, ch] of MIDI_PARTS) {
    const E = ev.filter(e => e[0] === id);
    if (!E.length) continue;
    const msgs = [];
    for (const [, t, m, len, vel] of E) {
      if (m < 0 || m > 127) continue;
      const a = tk(t),
        b = Math.max(a + 10, tk(t + len)),
        v = Math.max(1, Math.min(127, Math.round(vel * 100)));
      msgs.push([a, 1, [0x90 | ch, m, v]], [b, 0, [0x80 | ch, m, 0]]);
    }
    msgs.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const d = [0, 255, 3, ...vlq(str(name).length), ...str(name)];
    let last = 0;
    for (const [at, , b] of msgs) {
      d.push(...vlq(at - last), ...b);
      last = at;
    }
    d.push(0, 255, 47, 0);
    tracks.push(trk(d));
  }
  const head = [...str('MThd'), 0, 0, 0, 6, 0, 1, 0, tracks.length, PPQ >> 8, PPQ & 255];
  return new Blob([new Uint8Array([...head, ...tracks.flat()])], { type: 'audio/midi' });
}
/* save a file: through Claude's download permission inside the artifact, or a normal download everywhere else */
async function saveFile(blob, name) {
  const d = await dlP;
  if (d) {
    await d.save({ filename: name, data: blob });
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 4000);
}
function takeSheet(wav, mid, nNotes) {
  sheet(b => {
    const a = el('audio');
    a.controls = true;
    a.src = URL.createObjectURL(wav);
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, ''),
      base = 'disco-dasco-' + stamp;
    const msg = el(
      'p',
      '',
      'Listen back, then save. WAV is the sound (' +
        (wav.size / 1048576).toFixed(1) +
        ' MB). MIDI is every note (' +
        nNotes +
        '), one track per part, to open in another music app.'
    );
    const sv = (blob, ext) => async () => {
      try {
        await saveFile(blob, base + '.' + ext);
        msg.textContent = 'Saved ' + base + '.' + ext;
      } catch (e) {
        msg.textContent =
          e && e.code === 'declined' ? 'Not saved.' : 'Could not save here. Try the installed app or a normal browser.';
      }
    };
    const cr = typeof SMP !== 'undefined' && SMP && SMP.credit && !SMP.credit.file && S.smp.on ? SMP.credit : null,
      crp = cr
        ? el('p', 'kcredit', 'Uses a sample: ' + creditFull(cr) + ' Credit the artist when you share it.')
        : null;
    b.append(
      el('h2', '', 'YOUR TAKE'),
      a,
      msg,
      ...(crp
        ? [
            crp,
            row(
              btn('COPY CREDIT', async e => {
                try {
                  await navigator.clipboard.writeText('Sample: ' + creditFull(cr));
                  e.target.textContent = 'COPIED';
                } catch (x) {
                  quiet(x);
                }
              })
            )
          ]
        : []),
      row(btn('SAVE WAV', sv(wav, 'wav'), 'gold'), btn('SAVE MIDI', sv(mid, 'mid'), 'gold')),
      row(
        btn('CLOSE', () => {
          a.pause();
          closeSheet();
        })
      )
    );
  });
}

/* v0.224 DEV MODE: rating is for the maker only. Secret: tap the 'Disco Dasco 0.xxx' line in SETTINGS 7 times (or open the app with ?dev in the address) */
const isDev = () => {
  try {
    return localStorage.getItem('dd_dev') === '1';
  } catch (e) {
    return false;
  }
};
try {
  if (/[?&]dev\b/.test(location.search)) localStorage.setItem('dd_dev', '1');
} catch (e) {
  quiet(e);
}
function devAbout() {
  const p = el(
    'p',
    'devline',
    'Disco Dasco ' +
      VERSION +
      ' by Superrated. PolyForm Noncommercial License 1.0.0: free to use, change and share for noncommercial purposes.' +
      (isDev() ? ' · DEV' : '')
  );
  let n = 0,
    tm;
  p.addEventListener('click', () => {
    n++;
    clearTimeout(tm);
    tm = setTimeout(() => (n = 0), 1500);
    if (n >= 7) {
      n = 0;
      try {
        localStorage.setItem('dd_dev', isDev() ? '0' : '1');
      } catch (e) {
        quiet(e);
      }
      toast(isDev() ? 'Dev mode on: RATE and the ⚑ mark button' : 'Dev mode off');
      try {
        markBtn();
      } catch (e) {
        quiet(e);
      }
      closeSheet();
      try {
        refreshWalk();
      } catch (e) {
        quiet(e);
      }
    }
  });
  return p;
}

/* v0.233 EXPORT SONG: plays the whole song from the top (its LENGTH, with AUTO) and records it to WAV + MIDI in real time */
function songSecs() {
  return (songOrder().length * 8 * 4 * 60) / S.bpm;
}

/* v1.1 HOW IT WORKS: one topic per page, BACK / NEXT, never scrolls */
const HELP = [
  [
    'THE THREE TABS',
    'Build, song, menu.',
    'BUILD makes the groove, one part at a time. SONG turns it into a full song. ☰ MENU keeps and shares it: save, your grooves, export, backup, settings.'
  ],
  [
    'BUILD YOUR GROOVE',
    'One card per part.',
    'Sgt. Groove walks you through it: tempo, key, drums, bass, chords, guitar, percussion, hook, strings, vocals, sample, feel and pack. Tap a card to hear it, tap it again to tweak it. NEW CARDS deals fresh ones, SOLO plays one part alone, MINE lets you pick from the library or write your own, NONE leaves a layer out.'
  ],
  [
    'TWEAK A PART',
    'Buttons on top, knobs below.',
    '↻ RE-ROLL gives a new take of the same pattern. The other buttons are settings: the name on top, the value below, gold means on. ↔ LENGTH makes the notes longer, ✨ FLOURISH switches the little runs at the end of a phrase. SOUND ▾ picks the instrument. ✏ WRITE changes the notes (🎯 FIT moves clashing ones onto the chords). UNDO takes a step back.'
  ],
  [
    'VOCALS',
    'Up to four.',
    'Tap a pad, then REC: four clicks, then sing 2 bars. 🎙 MIC picks the phone or earbuds mic, 💡 TIPS helps you get a good take. STYLE has 8 sound cards (CLEAN, TUNED, DIVA, HARMONY, CHOPS, ROBOT, DREAMY, RADIO) and FINE TUNE. WHEN decides where it sings in the song.'
  ],
  [
    'SAMPLE IT',
    'A loop from a record or your own song.',
    'DIG A RECORD picks a cut from a crate, the original artist always credited. Or use your own song, a WAV file or a saved loop. The loop can play on top of the band or replace one part.'
  ],
  [
    'PICK A PACK',
    'How your song moves.',
    'The last card is the pack: it decides the fills, build-ups, drops, the break and how the sound slowly changes over the song. Your tempo stays yours.'
  ],
  [
    'THE SONG',
    'The tiles are your song.',
    'The tiles show the song in playing order. Tap one to select it, PLAY plays from there. Below it: which parts play, and MORE for filter, drums, build-ups, endings and repeats. The line on top picks the pack and the length. MIX sets the levels and the sound of the whole track.'
  ],
  [
    'KEEP IT',
    'Save, export, back up.',
    'SAVE THIS GROOVE keeps everything, its loop and vocals too. MY GROOVES: tap one to hear it, tap again to open it. EXPORT records the whole song or an 8-bar loop as WAV, every part as its own file, plus MIDI. BACKUP makes one zip with everything.'
  ]
];
function helpSheet(i) {
  i = clamp(i || 0, 0, HELP.length - 1);
  const [h, s, p] = HELP[i];
  sheet(b => {
    b.classList.add('helpbox');
    b.append(
      el('h2', '', h),
      el('p', 'helphow', i + 1 + ' / ' + HELP.length),
      el('p', 'tourlead', s),
      el('p', '', p),
      row(
        btn(i ? '◂ BACK' : 'CLOSE', () => (i ? helpSheet(i - 1) : closeSheet())),
        i < HELP.length - 1 ? btn('NEXT ▸', () => helpSheet(i + 1), 'gold') : btn('DONE', closeSheet, 'gold')
      )
    );
  });
}
/* v1.0 MENU: big buttons only, one screen */
function menuSheet() {
  sheet(b => {
    const prev = (() => {
      try {
        return localStorage.getItem('dd_prev');
      } catch (e) {
        return null;
      }
    })();
    b.classList.add('menubox');
    b.append(
      el('h2', '', 'MENU'),
      row(
        btn('＋ NEW GROOVE', () => newGrooveAsk(), 'gold'),
        btn('💾 SAVE THIS GROOVE', () => grooveSaveSheet(), 'gold')
      ),
      btn('MY GROOVES', () => libSheet('grooves')),
      btn('⬇ EXPORT', () => exportAllAsk()),
      btn('BACKUP', () => backupSheet()),
      ...(prev
        ? [
            btn('↶ BRING BACK THE LAST GROOVE', () => {
              closeSheet();
              bringBack();
            })
          ]
        : []),
      btn('HOW IT WORKS', () => helpSheet(0)),
      btn('SETTINGS', () => setSheet()),
      ...(isDev() ? [btn('RATE ALL', () => rateSheet()), btn('MIX LAB', () => mixLabSheet()), btn('PERF TEST', () => perfSheet())] : []),
      btn('CLOSE', closeSheet)
    );
  });
}

function midiKeySig() {
  const minor = ['aeolian', 'dorian', 'phrygian', 'harmonic'].includes(S.scale || 'aeolian'),
    pc = ((S.key % 12) + 12) % 12,
    sf = KEY_SF[minor ? (pc + 3) % 12 : pc];
  return [sf & 255, minor ? 1 : 0];
}
