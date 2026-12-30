/* SHEETS: sheet() and closeSheet(), the one way a pop-up opens and closes; MENU, SETTINGS, KEY and FLOURISHES, the microphone, the vocal sheet,
   the PERF TEST, and the WAV and MIDI writers. */
const KEY_SF = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 5: -1, 10: -2, 3: -3, 8: -4 };
/* ---------- sheets ---------- */
/* The last button of a pop-up says what leaving does (2026-12-23): DONE (gold) = you set something here and it stays;
   CLOSE = you only looked or picked where to go; CANCEL = the thing you started does not happen; ◂ BACK = to the pop-up before. */
function sheet(build) {
  const b = $('#box');
  b.className = 'box'; /* one sheet, one look: the last sheet's classes never leak into this one */
  b.textContent = '';
  $('#sheet').style.top = ''; /* v1.866 the keypad writers' under-the-top-bar push (kpSheetUnderTopBar) is reset for every other sheet */
  $('#sheet').classList.remove('topbar');
  build(b);
  $('#sheet').hidden = false;
}
function closeSheet() {
  /* UI audit Phase 6: MINE lives in the layer page now (S.mineMode), so a sheet can be open
     OVER the writer (its TOOLS, a picker). Closing that sheet goes back to the writer — the
     writing session stays. Only a closeSheet with no sheet up is the writer exit it always
     was (the DONE paths and the tests call it so), and that still tidies like before. */
  const sheetWasOpen = !$('#sheet').hidden;
  $('#sheet').hidden = true;
  S.singHear = null;
  if (typeof ksAloneEnd === 'function') ksAloneEnd();
  S.barLoop = null;
  if (typeof laneMuteClear === 'function' && !(S.mineMode && sheetWasOpen)) laneMuteClear(); /* the writer's lane mutes end with the writer, not with a sheet over it */
  if (S.mineWriting) mineWritingEnd();
  /* v1.480 leaving REVIEW puts the groove back */
  if (typeof revClosed === 'function')
    try {
      revClosed();
    } catch (e) {
      quiet(e);
    }
  /* v1.0 MINE: leaving the sheet keeps your work and throws away a pattern without notes */ if (
    typeof mineClosed === 'function' &&
    !(S.mineMode && sheetWasOpen)
  )
    try {
      mineClosed();
    } catch (e) {
      quiet(e);
    }
  if (S.mineMode && !sheetWasOpen) S.mineMode = null; /* the writer exit above ends the page mode */
  /* the booth: leaving its sheet ends the session (mic closed, gains restored) */ if (
    typeof boothClosed === 'function'
  )
    try {
      boothClosed();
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
/* ---------- the sheet kit (dup pass): the pick-one row/grid and the pager
   kernel the sheets used to hand-roll per screen, built once here ----------
   pickBtns(items, cur, pick, opts): one button per [key, label]; the button
   whose key equals cur carries 'on'. cur may be a value or a function
   returning it. opts: live — after a pick, re-mark 'on' from cur() (the
   in-place segs whose sheet does not rebuild); disabled — (key) => bool;
   cls — (key) => button class; each — (btn, key) finishing hook.
   pickRow(cls, ...) wraps the buttons in a div of that class.
   pagerBtns(pg, pages, go): the ◀ n / N ▶ kernel of the paged lists. */
function pickBtns(items, cur, pick, opts) {
  const o = opts || {},
    curV = () => (typeof cur === 'function' ? cur() : cur),
    out = [];
  items.forEach(([k, l]) => {
    const x = btn(
      l,
      () => {
        pick(k, x);
        if (o.live)
          out.forEach((c, j) => c.classList.toggle('on', items[j][0] === curV()));
      },
      o.cls ? o.cls(k) : ''
    );
    x.classList.toggle('on', k === curV());
    if (o.disabled && o.disabled(k)) x.disabled = true;
    if (o.each) o.each(x, k);
    out.push(x);
  });
  return out;
}
function pickRow(cls, items, cur, pick, opts) {
  const r = el('div', cls);
  r.append(...pickBtns(items, cur, pick, opts));
  return r;
}
function pagerBtns(pg, pages, go) {
  return [
    btn('◀', () => go(Math.max(0, pg - 1))),
    el('span', 'minepg', pg + 1 + ' / ' + pages),
    btn('▶', () => go(Math.min(pages - 1, pg + 1)))
  ];
}
/* UI audit Phase 5 (2026-12-21): the top-bar chip (118 · A min) opens this one small sheet —
   tempo, key AND scale together (the scale used to live only on the STYLE step, §28.1), and
   SETTINGS below keeps app settings only. SWING sits here too: it is a groove setting like
   tempo, not a phone setting. Key/tempo behave exactly as they did inside SETTINGS; a scale
   pick applies the scale and drops the part caches, the way the review patterns do. */
function keySheet() {
  sheet(b => {
    b.classList.add('setbox');
    const kv = el('span', 'val', keyLabel()); /* one key notation (UI audit Phase 1): the same words as the top bar */
    const setK = (key, scale) => {
      const re = S.scale !== scale;
      setKeyMine(key, scale);
      kv.textContent = keyLabel();
      if (re) keySheet(); /* redraw with the new scale lit */
    };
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
      S.swingSet = true; /* v1.731 manual swing wins over the pack */
      swu();
      saveSoon();
    });
    const ll = lab('SWING');
    ll.htmlFor = 'swingR';
    swu();
    b.append(
      el('h2', '', 'KEY & TEMPO'),
      row(
        lab('TEMPO'),
        btn('−', () => setTempoMine(S.bpm - 1)),
        tapBtn(),
        btn('+', () => setTempoMine(S.bpm + 1))
      ),
      row(
        lab('KEY'),
        btn('−', () => setK((S.key + 11) % 12, S.scale)),
        kv,
        btn('+', () => setK((S.key + 1) % 12, S.scale))
      ),
      scaleChips(k => setK(S.key, k)),
      row(ll, lr, swv),
      row(btn('DONE', closeSheet, 'gold'))
    );
  });
}
function setSheet() {
  sheet(b => {
    b.classList.add('setbox');
    /* v1.312 engines (40-audio.js ecoFx): RICH and LIGHT (every voice, lighter effects). Exports always render with the full engine.
       v1.427 LIGHTEST (no Mutable Instruments voices) is gone: it changed the sound a lot for little; a phone that had it plays LIGHT */
    const engNow = () => (ecoFx() ? 'LIGHT' : 'RICH');
    const eng = pickRow(
      'seg',
      [
        ['RICH', 'RICH'],
        ['LIGHT', 'LIGHT']
      ],
      engNow,
      t => {
        const was = engNow();
        SHED = 0; /* your own choice beats the automatic one */
        S.engSet = true;
        S.lite = t === 'LIGHT';
        S.light = false;
        if (CAL.busy) CAL.pick = { engSet: true, lite: S.lite, light: false }; /* chosen while the phone test runs: it stays chosen */
        saveSoon();
        if (was !== t && ctx) resetAudio(true);
      },
      { live: true, each: x => (x.style.minHeight = '44px') } /* UI audit Phase 4: seg buttons at the 44px floor (were 42) */
    );
    /* BAND ENDING moved to the SONG LENGTH tab (34b-song-start.js bandEndBtn, Wim 2026-12-19: "it seems a bit lost here") */
    /* UI audit Phase 5 (2026-12-21): TEMPO, KEY, SCALE and SWING moved to the key chip's own
       sheet (keySheet, above) — SETTINGS keeps app settings only, as v1.0 already intended */
    /* v1.0: PUMP, GRIT, VINTAGE and DENSITY GUARD moved to SONG > MIX. Here only what is about your phone */
    const adv = el('details', 'adv'),
      sm = el('summary', '', 'PHONE AUDIO');
    adv.open = true; /* 2026-12-24: open from the start, it is what SETTINGS is for */
    /* v1.312 the about lines step aside while PHONE AUDIO is open, so the sheet still fits the screen */
    const inst = installRow(),
      setInfo = [
        devAbout(),
        ...(innerHeight < 690 ? [inst] : []), /* on a short phone it waits with the about lines */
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
      el('p', '', 'Crackles on an older phone? LIGHT: lighter reverbs, every sound kept. Exports always full.'),
      calRow(),
      row(lab('RESPONSE'), latSeg()),
      el('p', '', 'FAST: taps sound sooner. AUTO turns SAFE after one hiccup. Now ' + latNow() + '.'),
      row(
        btn('RESET AUDIO', () => {
          closeSheet();
          resetAudio();
        })
      ),
      el('p', '', 'Sound stuttering? RESET AUDIO restarts the sound engine. Your groove stays.')
    );
    b.append(
      el('h2', '', 'SETTINGS'),
      adv,
      /* START OVER is gone (2026-12-23, Wim): ＋ NEW GROOVE in the menu does it, and asks first */
      row(
        btn('HINTS AGAIN', () => {
          hintsAgain();
          toast("Sgt. Groove's hints are back.");
        })
      ),
      /* UI audit (§28.3): the credits and about lines sit at the very bottom of SETTINGS,
         under the controls — they are the sheet's footnote, not its middle (Phase 4) */
      ...(innerHeight < 690 ? [] : [inst]),
      ...setInfo,
      row(btn('DONE', closeSheet, 'gold')) /* the way out is the last button of every pop-up (2026-12-23) */
    );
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
/* MIC RECORDER: stops the music, records the microphone (raw, no phone processing), up to 12 s (secs: longer).
   Claude may block the microphone inside artifacts; then it says so and the file / camera buttons remain. */
let micRec = null;
/* onChunk (optional, Phase 7): each captured chunk as it lands, with the ctx time the chunk
   STARTS at — HUM IT's live roll draws the notes while you hum, from these */
async function micStart(onTick, onLevel, onChunk, secs) {
  /* v1.1: the whole song cuts out before you record (echo, reverb and loop tails too) and stays off, so you hear your take clean */ const wasPlaying = false;
  if (S.playing) stop();
  voxAll().forEach(q => {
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
  iosSession('auto'); /* v1.821 hand the iOS session back before the mic ask: holding 'playback' refuses it */
  let stream;
  try {
    const raw = { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      id = await micPickId();
    stream = await navigator.mediaDevices
      .getUserMedia({ audio: id ? { ...raw, deviceId: { exact: id } } : raw })
      .catch(() => navigator.mediaDevices.getUserMedia({ audio: raw }));
  } catch (e) {
    iosSession('playback'); /* v1.821 the take never started: take the session back */
    if (M.out) M.out.gain.setTargetAtTime(1, ctx.currentTime, 0.02);
    throw e;
  }
  let src, sp;
  try {
    src = ctx.createMediaStreamSource(stream);
    sp = ctx.createScriptProcessor(4096, 1, 1);
  } catch (e) {
    stream.getTracks().forEach(t => t.stop());
    iosSession('playback'); /* v1.821 no take, no hand-back */
    if (M.out) M.out.gain.setTargetAtTime(1, ctx.currentTime, 0.02);
    throw e;
  }
  const mute = G(0),
    parts = [],
    max = ctx.sampleRate * Math.max(12, secs || 0);
  let n = 0,
    t0c = null;
  sp.onaudioprocess = e => {
    if (n >= max) return;
    const a = new Float32Array(e.inputBuffer.getChannelData(0));
    if (t0c == null) t0c = ctx.currentTime - a.length / ctx.sampleRate;
    if (onChunk) onChunk(a, t0c + n / ctx.sampleRate);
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
      iosSession('playback'); /* v1.821 the take is over: the groove takes the playback session again */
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
/* GUIDE IN EAR (v1.776): with headphones on, the hook can stay in softly during a take instead of sitting out */
try {
  S.voxGuide = localStorage.getItem('dd_guide') === '1';
} catch (e) {
  quiet(e);
}
/* v1.315 TAKES: with takes > 1 you just keep going: every pass of BARS bars is a take, up to `takes`; tap STOP (voxRun.stop) whenever
   you like and the recording is cut into its takes. done(buf, cancelled, takeBufs): buf is the first pass, takeBufs every pass that was sung */
/* v1.439 o (SING): big = the countdown number, level = the mic meter, pre = seconds kept before the bar (an early start is not lost),
   lat = the phone's output delay (you sing to what you hear, that late), duck = with headphones the band plays 3 dB down and the hook sits out,
   guide = instead of sitting out, the hook stays in at half level to sing along with (headphones only, or it would leak into the take) */
async function voxGuided(st, ball, done, bars, takes, o) {
  o = o || {};
  const bl = 60 / S.bpm,
    hp = !!S.voxPhones,
    BARS = bars || 2,
    NT = Math.max(1, takes || 1);
  let dead = false,
    raf = 0,
    tm = 0;
  /* v2.102 the recorder stopped at 12 s: with takes, the second one was cut off after a bar */
  await micStart(null, o.level || null, o.chunk || null, (4 + NT * BARS * 4) * bl + 2);
  if (!micRec) return;
  let ducked = false;
  const t0 = ctx.currentTime + 0.3,
    tS = t0 + 4 * bl,
    pass = BARS * 4 * bl,
    tE = tS + NT * pass;
  /* Phase 7: a live listener (HUM IT's roll) gets the count-in and sing times, so it can place
     the chunks it hears on the step grid */
  if (o.times) o.times(t0, tS);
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
    if (ducked && M.lead)
      try {
        M.lead.gain.setTargetAtTime(partGain('lead'), ctx.currentTime, 0.05);
      } catch (e) {
        quiet(e);
      }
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
      a = Math.max(0, Math.floor((tS - (o.pre ?? 0.12) + (o.lat || 0) - t0r) * sr));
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
      if (o.big) o.big.textContent = now < t0 ? '…' : String(5 - k);
      ball.classList.remove('sing');
    } else {
      const k = Math.min(NT - 1, Math.floor((now - tS) / pass)),
        br = Math.min(BARS, Math.floor((now - tS - k * pass) / (4 * bl)) + 1);
      st.textContent =
        (NT > 1 ? '♪ Take ' + (k + 1) + ' of ' + NT + ' · bar ' : '♪ SING! Bar ') +
        br +
        ' of ' +
        BARS +
        (NT > 1 ? ' · tap STOP when you have a good one' : '');
      ball.classList.add('sing');
      if (o.big) o.big.textContent = NT > 1 ? 'TAKE ' + (k + 1) : '♪';
      if (o.duck && hp && !ducked && S.playing) {
        ducked = true;
        try {
          M.out.gain.setTargetAtTime(0.71, now, 0.05);
          if (M.lead) M.lead.gain.setTargetAtTime(o.guide ? partGain('lead') * 0.5 : 0, now, 0.05);
        } catch (e) {
          quiet(e);
        }
      }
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
  ['choir', 'CHOIR', { fx: 'choir', space: true, lvl: 0.85 }],
  ['tuned', 'TUNED', { fx: 'tune', dbl: true, space: true, lvl: 1.12 }],
  ['diva', 'DIVA', { fx: 'diva', dbl: true, space: true, lvl: 1.26 }],
  ['harmony', 'HARMONY', { fx: 'harm', space: true }],
  ['chops', 'CHOPS', { fx: 'chop', echo: true, lvl: 1.19 }],
  ['robot2', 'ROBOT', { fx: 'vocoder', space: true }],
  ['radio2', 'RADIO', { worn: 2, echo: true, lvl: 0.89 }]
);
const VOX_CARDS = ['clean', 'tuned', 'diva', 'harmony', 'choir', 'chops', 'robot2', 'dreamy', 'radio2'],
  VOX_CARD_TIPS = {
    clean: 'CLEAN: just your voice, made to sit in the mix.',
    tuned: 'TUNED: the robot auto-tune, doubled. Sing close to the notes and it locks on.',
    diva: 'DIVA: your take a fourth up and in tune, but still you. Sing low and relaxed.',
    harmony: 'HARMONY: a second you sings a third above. Long, slow notes sound best.',
    choir:
      'CHOIR: your take as a group, following the chords. A shout becomes a crowd. It can play under another vocal.',
    chops: 'CHOPS: your take cut at each syllable and played as a riff. Short words chop best: "hey", "oh", "yeah".',
    robot2:
      'ROBOT: your voice plays the chords like a vocoder. Speak or sing in rhythm; the notes come from the chords.',
    dreamy: 'DREAMY: doubled, swirling and far away. Great for breaks and soft lines.',
    radio2: 'RADIO: an old small speaker with an echo. Good for a short shout or a spoken line.'
  },
  VOX_TUNE_TIPS = {
    OFF: 'Tuning off: your voice as you sang it.',
    'A TOUCH': 'A TOUCH: only a small push towards the note. Nobody will notice.',
    NATURAL: 'NATURAL: off notes go into the key. You still sound human.',
    TIGHT: 'TIGHT: clean and polished, like a pop record.',
    ROBOT: 'ROBOT: dead flat on every note, and it jumps to the next one.',
    WILD: 'WILD: the robot, a second one an octave below, and some dirt.'
  };
const VOX_FLAGS = ['echo', 'space', 'dbl', 'phas', 'swell', 'rev', 'stut', 'robot', 'vfilt', 'canon'];
function voxStyApply(v, k) {
  const P = (VOX_STY.find(s => s[0] === k) || VOX_STY[0])[2],
    a0 = voxTn(v),
    wasT = v.sty === 'tuned' || v.sty === 'tune';
  VOX_FLAGS.forEach(f => (v[f] = false));
  v.fx = 'none';
  v.worn = 0;
  /* v1.142 each card is level-matched (measured): lvl evens out the loudness between cards */
  v.lvl = k === 'dreamy' ? 1.26 : 1;
  Object.assign(v, P);
  /* the tuning is yours, not the card's: it stays when you change sounds. TUNED sets it to ROBOT and gives your own amount back after */
  if (P.fx === 'tune') {
    if (!wasT) v.tn0 = a0;
    voxTnSet(v, 90, false);
  } else if (!P.fx) voxTnSet(v, wasT && v.tn0 != null && a0 === 90 ? v.tn0 : a0);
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
      'Do three takes, keep the best. Another round costs nothing.'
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
      '1  SING: the groove loops, every round is a take. Keep the best one.',
      '2  SOUND: tap a sound card. It plays straight away.',
      '   AUTO-TUNE: slide from your own voice to robot.',
      '3  IN THE SONG: where it sings. AUTO is fine.',
      'You can have four vocals: a hook line, a shout, one for the break...'
    ]
  ]
];
/* ---------- v1.424 PERF TEST (dev): one tap, about 3 minutes (v1.470: about half that; v1.748: four LIGHT lever renders added, about a minute more). Two questions: do we need three engines, and what costs the most?
   1) LIVE (about 40 s, RICH, cold start): a full groove (all seven parts, dealt from a seed) plays, then new cards for every part, a new key,
      a new tempo, a whole other groove, seven cards tapped in a second, and the song with three block changes. It counts stutters (the planner
      ran late), audio stalls (the audio clock stood still), screen freezes and the smallest planning margin. RICH is the heaviest engine: when it
      holds, the lighter ones hold too.
   2) COST (silent): the same 4 bars are rendered offline again and again, as fast as the phone can, with the live engine's settings
      (PERF_OFF.live in 40-audio.js): on RICH, LIGHT and LIGHTEST, then on RICH with one part left out at a time, without the reverbs, and with
      nothing playing (the idle cost, split into the idle synth engine and the rest). Each render is timed in two parts: main thread (the planner, schedStep, per part in PLAY) and
      audio thread (the rest of the render time). Costs are in ms per second of music: 1000 is a whole core, and the audio thread must stay far
      below that. Every render runs twice (perfRenders); the faster counts, the gap is the wobble. ---------- */
const PERF_ENGINES = [
  'RICH',
  'LIGHT'
]; /* v1.427 LIGHTEST is gone (base-mi still uses its switch: the cost of the idle synth engine) */
const PERF_STALL = 50; /* ms the audio clock may stand still before it counts as a stall */
const PERF_NAMES = {
  drums: 'drums',
  perc: 'perc',
  bass: 'bass',
  keys: 'chords',
  chank: 'guitar',
  lead: 'hook',
  hstr: 'strings'
};
function perfGroove(seed, pk) {
  const r0 = Math.random;
  let s = 4000 + seed * 7919;
  Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  try {
    if (S.playing) stop();
    S.mode = 'walk';
    S.plan = null;
    S.flForce = null;
    if (S.keyLift) keyLift(false);
    if (S.smp) S.smp.on = false;
    try {
      smpApply();
    } catch (e) {
      quiet(e);
    }
    /* v1.470 a fixed groove (70d-perf-groove.js): the deal below is only used if it is missing */
    if (PERF_GROOVES[seed]) return { s: JSON.parse(JSON.stringify(PERF_GROOVES[seed])), name: 'perf test' };
    setPack(pk.id);
    const bc = dealBpm();
    pickBpm(bc[Math.floor(Math.random() * bc.length)]);
    S.key = Math.floor(Math.random() * 12);
    const kc = dealKeys();
    pickKey(kc[Math.floor(Math.random() * Math.min(3, kc.length))], true);
    REV_PARTS.forEach(q => applyCard(dealPass(q)[0]));
    S.walk.step = WALK.length - 1;
  } finally {
    Math.random = r0;
  }
  if (S.playing) stop();
  return { s: snapshot(), name: 'perf test' };
}
/* a card for every part, a key and a tempo that differ from what is playing now, dealt (seeded) from the state of the groove */
function perfLoads(seed) {
  const r0 = Math.random;
  let s = seed;
  Math.random = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  try {
    const L = {},
      cur = S.walk.cur || {};
    REV_PARTS.forEach(p => {
      const a = dealPass(p),
        c0 = cur[p];
      L[p] = a.find(c => !c0 || c.title !== c0.title || c.snd !== c0.snd) || a[0];
    });
    L.key = dealKeys().find(c => c.key !== S.key) || dealKeys()[0];
    L.bpm = dealBpm().find(c => c.bpm !== S.bpm) || dealBpm()[0];
    return L;
  } finally {
    Math.random = r0;
  }
}
/* the meter: watches every frame (screen freezes, the planning margin, the audio clock against the wall clock) and times the planner
   (the time spent inside schedStep, which builds every note of every 16th). measure(label, fn, ms) and burst(label, fns, gap, ms) return a step:
   { label, block (ms the call blocked), worst (longest screen freeze, ms), hitch, stut, margin (ms, null if not playing), stalls, stall (ms),
   drift (ms the audio clock lost), plan (ms of planning) }. Call done() at the end. */
function perfMeter() {
  const wait = ms => new Promise(r => setTimeout(r, ms)),
    acc = { ms: 0 },
    keepStep = window.schedStep,
    mon = {
      cur: null,
      last: performance.now(),
      run: true,
      cx: ctx,
      w0: performance.now(),
      a0: ctx.currentTime,
      lag: 0
    };
  window.schedStep = function (t) {
    const t0 = performance.now();
    try {
      return keepStep.call(this, t);
    } finally {
      acc.ms += performance.now() - t0;
    }
  };
  const frame = () => {
    const n = performance.now(),
      d = n - mon.last,
      m = mon.cur;
    mon.last = n;
    if (ctx && mon.cx !== ctx) {
      mon.cx = ctx;
      mon.w0 = n;
      mon.a0 = ctx.currentTime;
      mon.lag = 0;
    }
    let jump = 0;
    if (ctx) {
      /* when the sound engine runs late the audio clock stands still while time goes on */
      const lag = (n - mon.w0) / 1000 - (ctx.currentTime - mon.a0);
      jump = (lag - mon.lag) * 1000;
      mon.lag = lag;
    }
    if (m) {
      if (d > 50) m.hitch++;
      m.worst = Math.max(m.worst, d);
      if (jump > PERF_STALL) {
        m.stalls++;
        m.stall = Math.max(m.stall, jump);
      }
      if (ctx && S.playing) m.margin = Math.min(m.margin, S.nextT - ctx.currentTime);
    }
    if (mon.run) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  const begin = label => {
    const m = { label, block: 0, worst: 0, hitch: 0, stut: 0, stalls: 0, stall: 0, drift: 0, plan: 0, margin: 9 };
    m.st0 = clockTick.stutters || 0;
    m.p0 = acc.ms;
    m.l0 = mon.lag;
    mon.cur = m;
    return m;
  };
  const end = m => {
    mon.cur = null;
    m.stut = (clockTick.stutters || 0) - m.st0;
    m.plan = acc.ms - m.p0;
    m.drift = (mon.lag - m.l0) * 1000;
    m.margin = m.margin >= 9 ? null : m.margin * 1000;
    delete m.st0;
    delete m.p0;
    delete m.l0;
    return m;
  };
  const tap = (m, f) => {
    const t0 = performance.now();
    try {
      if (f) f();
    } catch (e) {
      quiet(e);
      m.err = String(e);
    }
    m.block = Math.max(m.block, performance.now() - t0);
  };
  return {
    async measure(label, fn, ms) {
      const m = begin(label);
      tap(m, fn);
      await wait(ms);
      return end(m);
    },
    /* several taps close together; block = the longest single tap */
    async burst(label, fns, gap, ms) {
      const m = begin(label);
      for (const f of fns) {
        tap(m, f);
        await wait(gap);
      }
      await wait(ms);
      return end(m);
    },
    done() {
      window.schedStep = keepStep;
      mon.run = false;
      mon.cur = null;
    }
  };
}
/* the real load of the sound engine, where the browser can tell (Chrome's renderCapacity): average and peak share of the time it has per block, and dropouts */
function perfCapOn() {
  try {
    if (ctx.renderCapacity && ctx.renderCapacity.start) {
      const c = { avg: 0, peak: 0, under: 0, n: 0 };
      ctx.renderCapacity.onupdate = e => {
        c.avg += e.averageLoad;
        c.n++;
        c.peak = Math.max(c.peak, e.peakLoad);
        c.under = Math.max(c.under, e.underrunRatio);
      };
      ctx.renderCapacity.start({ updateInterval: 1 });
      return c;
    }
  } catch (e) {
    quiet(e);
  }
  return null;
}
function perfCapOff(c) {
  try {
    if (c) {
      ctx.renderCapacity.stop();
      ctx.renderCapacity.onupdate = null;
    }
  } catch (e) {
    quiet(e);
  }
  return c && c.n ? { load: (c.avg / c.n) * 100, peak: c.peak * 100, under: c.under * 100 } : null;
}
function perfEngineSet(eng) {
  SHED = 0;
  S.engSet = true;
  S.lite = eng === 'LIGHT';
  S.light = eng === 'LIGHTEST';
}
/* LIVE: the stutter check on RICH, from a cold start. Returns { start, steady, loads[], rapid, song[], cap } */
async function perfLive(G0, G1, O) {
  const wait = ms => new Promise(r => setTimeout(r, ms)),
    quit = () => !!(O.quit && O.quit()),
    say = t => O.say && O.say('1/2 live · ' + t);
  perfEngineSet('RICH');
  resetAudio(false, true); /* a fresh sound engine, drum kits and sound caches empty */
  NOTE_CACHE.clear();
  await wait(800);
  grooveApply(G0);
  await wait(1200); /* the phone is idle here, like after you deal a card: the kits get built */
  const L = perfLoads(9001),
    P = perfMeter(),
    R = { loads: [], song: [] };
  try {
    say('starting');
    R.start = await P.measure('START', () => start(), O.dwell + 300);
    if (quit()) return R;
    say('full groove');
    const c1 = perfCapOn();
    R.steady = await P.measure('STEADY', null, O.steady);
    R.cap = perfCapOff(c1);
    const steps = [
      ['DRUMS', () => applyCard(L.drums)],
      ['PERC', () => applyCard(L.perc)],
      ['BASS', () => applyCard(L.bass)],
      ['CHORDS', () => applyCard(L.keys)],
      ['GUITAR', () => applyCard(L.chank)],
      ['HOOK', () => applyCard(L.lead)],
      ['ANSWER', () => applyCard(L.hstr)],
      ['KEY', () => pickKey(L.key, true)],
      ['TEMPO', () => pickBpm(L.bpm)],
      [
        'GROOVE',
        () => {
          stop();
          grooveApply(G1);
          start();
        }
      ]
    ];
    for (const [label, fn] of steps) {
      if (quit()) return R;
      say('loading ' + label.toLowerCase());
      R.loads.push(await P.measure(label, fn, O.dwell));
    }
    say('tapping through cards');
    const L2 = perfLoads(9002);
    await wait(300); /* dealing these 28 cards is the test's own work: it read as a 446 ms freeze of RAPID, and a TIGHT verdict */
    R.rapid = await P.burst(
      'RAPID',
      ['drums', 'bass', 'keys', 'chank', 'lead', 'hstr', 'perc'].map(p => () => applyCard(L2[p])),
      150,
      O.dwell
    );
    if (quit()) return R;
    say('song');
    R.song.push(await P.measure('SONG', () => songJump(0), O.dwell + 600));
    for (const [mm, name] of [
      ['hook', 'HOOK'],
      ['down', 'BREAK'],
      ['up', 'BACK']
    ]) {
      const at = audAt(mm);
      if (at < 0 || quit()) continue;
      say('song, into the ' + name.toLowerCase());
      R.song.push(await P.measure('JUMP ' + name, () => songJump(at, { fromBar: 8 }), 700));
      R.song.push(await P.measure('INTO ' + name, null, 16 * sd() * 1000 + 400));
    }
  } finally {
    P.done();
    if (S.playing) stop();
  }
  return R;
}
/* LATENCY: the groove on each audio buffer size (LAT_HINT) for O.latSecs, with seven cards tapped in a second halfway. Returns one row per size:
   { hint, ms (what the browser says sound takes to come out: baseLatency + outputLatency), stut, stalls, margin, worst } */
async function perfLatency(G, O) {
  const wait = ms => new Promise(r => setTimeout(r, ms)),
    out = [],
    keep = LAT_HINT;
  try {
    for (const h of ['playback', 'balanced', 'interactive']) {
      if (O.quit && O.quit()) break;
      if (O.say) O.say('latency · ' + h);
      LAT_HINT = h;
      LAT_PERF = true;
      perfEngineSet('RICH');
      resetAudio(true, true);
      await wait(800);
      grooveApply(G);
      await wait(600);
      const P = perfMeter(),
        L = perfLoads(9003);
      let a, b;
      try {
        start();
        await wait(1500);
        a = await P.measure('PLAY', null, O.latSecs * 500);
        b = await P.burst(
          'TAPS',
          ['drums', 'bass', 'keys', 'chank', 'lead', 'hstr', 'perc'].map(p => () => applyCard(L[p])),
          150,
          O.latSecs * 500
        );
      } finally {
        P.done();
        if (S.playing) stop();
      }
      const ms = [a.margin, b.margin].filter(x => x != null);
      out.push({
        hint: h,
        ms: Math.round(((ctx.baseLatency || 0) + (ctx.outputLatency || 0)) * 1000),
        stut: a.stut + b.stut,
        stalls: a.stalls + b.stalls,
        margin: ms.length ? Math.min(...ms) : null,
        worst: Math.max(a.worst, b.worst)
      });
    }
  } finally {
    LAT_HINT = keep;
    LAT_PERF = false;
  }
  return out;
}
/* PERF STAGE 2 variant pack: the Stage 1 surgery definitions, landed in the app. Each entry rewires ONE
   subgraph out of the graph ensureAudio just built (the fxGate disconnect principle); the hook at the end
   of the build (40-audio.js) applies the one named by PERF_OFF.cut, which only perfRender sets. Stage 1
   proved all 25 runnable on RICH (zero errors over ~250 renders); on the bench several rows were below
   resolution, which is exactly what this pack is for — one sheet on a real phone prices them all. */
const PERF_CUTS = (() => {
  const spine = p => () => {
    M.post[p].disconnect();
    if (p === 'drums') {
      M.drums.connect(M.cut);
      M.drums.connect(M.drumParIn);
    } else if (p === 'perc') M.perc.connect(M.cut);
    else if (M.pPump && M.pPump[p]) M[p].connect(M.pPump[p]);
    else M[p].connect(M.pump);
  };
  return {
    room0: () => {
      M.room.buffer = null;
    },
    verb0: () => {
      M.verb.buffer = null;
    },
    masterAll: () => {
      M.master.disconnect();
      M.comp.disconnect();
      M.master.connect(M.fade);
    },
    glueIn: () => {
      M.master.disconnect();
      M.glue.disconnect();
      M.master.connect(M.wow);
    },
    tape: () => {
      M.glue.disconnect();
      M.tapeLP.disconnect();
      M.glue.connect(M.mBass);
    },
    lowshelf: () => {
      M.mBass.disconnect();
      M.mSub.disconnect();
      M.tapeLP.connect(M.mLoMid);
    },
    midshelf: () => {
      M.mSub.disconnect();
      M.mPres.disconnect();
      M.mSub.connect(M.msOut, 0, 0);
      M.mSub.connect(M.msOut, 0, 1);
    },
    msnet: () => {
      M.mPres.disconnect();
      M.msOut.disconnect();
      M.mPres.connect(M.air);
    },
    air: () => {
      M.air.disconnect();
      M.msOut.connect(M.peakGain);
    },
    limiter: () => {
      M.peakGain.disconnect();
      M.comp.disconnect();
      M.peakGain.connect(M.fade);
    },
    vox: () => {
      M.vox.disconnect();
      M.vox.connect(M.musicBus);
    },
    drumpar: () => {
      M.post.drums.disconnect(M.drumParIn);
    },
    ny: () => {
      M.nyWet.disconnect();
    },
    warmth: () => {
      M.warmWet.disconnect();
    },
    roomer: () => {
      M.roomWet.disconnect();
    },
    echo: () => {
      M.echoOut.disconnect();
    },
    fxmod: () => {
      M.fxIn.disconnect();
      M.phSum.disconnect();
      M.fxIn.connect(M.fxOut);
    },
    gtramp: () => {
      M.chankIn.disconnect(M.gComp);
      M.gPost.disconnect();
      M.chankIn.connect(M.chank);
    },
    keysens: () => {
      M.ensIn.disconnect();
      M.ensOut.disconnect();
      M.ensIn.connect(M.keys);
    },
    basspre: () => {
      M.bassIn.disconnect();
      M.bassSh.disconnect();
      M.bassIn.connect(M.bass);
    },
    kickpre: () => {
      M.kickOut.disconnect();
    },
    spine_drums: spine('drums'),
    spine_perc: spine('perc'),
    spine_bass: spine('bass'),
    spine_keys: spine('keys'),
    spine_chank: spine('chank'),
    spine_lead: spine('lead'),
    spine_hstr: spine('hstr')
  };
})();
const PERF_CUT_LABELS = {
  room0: 'room reverb',
  verb0: 'space reverb',
  masterAll: 'master chain',
  glueIn: 'glue comp',
  tape: 'tape stage',
  lowshelf: 'low shelf',
  midshelf: 'mid shelf',
  msnet: 'mid/side net',
  air: 'air shelf',
  limiter: 'limiter',
  vox: 'vocal chain',
  drumpar: 'drum parallel',
  ny: 'NY comp',
  warmth: 'warmth',
  roomer: 'room early refs',
  echo: 'echo loop',
  fxmod: 'FX modulators',
  gtramp: 'guitar amp',
  keysens: 'keys ensemble',
  basspre: 'bass pre-chain',
  kickpre: 'kick pre-chain',
  spine_drums: 'drums spine',
  spine_perc: 'perc spine',
  spine_bass: 'bass spine',
  spine_keys: 'keys spine',
  spine_chank: 'guitar spine',
  spine_lead: 'hook spine',
  spine_hstr: 'strings spine'
};
/* one offline render of G (bars long) on an engine. o.mute: parts left out, o.noVerb: no reverbs.
   Returns { len (s of music), wall, plan (ms in schedStep), parts {p: ms in PLAY[p]}, ok } */
async function perfRender(G, eng, o, bars) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  if (S.playing) stop();
  perfEngineSet(eng);
  grooveApply(G);
  S.mode = 'walk';
  S.walk.step = WALK.length - 1;
  S.plan = null;
  try {
    dropMI();
  } catch (e) {
    quiet(e);
  }
  try {
    if (ctx && !OFFCTX) ctx.close();
  } catch (e) {
    quiet(e);
  }
  ctx = null;
  for (const k in M) delete M[k];
  const R = { len: bars * 16 * sd(), wall: 0, plan: 0, parts: {}, ok: false },
    sr =
      eng === 'LIGHT'
        ? LIGHT_SR
        : perfRender.sr || 48000 /* v1.802 measure each engine at the rate it really plays at */,
    STEP = perfRender.step || 0.5,
    keepStep = window.schedStep,
    keepRnd = Math.random,
    keepPlay = {};
  PERF_OFF = { live: true, noVerb: !!o.noVerb, cut: o.cut || null };
  PERF_LEV =
    o.lev || null; /* v1.748 the LIGHT lever variants: forwarded into the worklet by miCfg before the engine is built */
  OFFBUSY = true;
  try {
    OFFCTX = new OfflineAudioContext(2, Math.ceil((R.len + 0.3) * sr), sr);
    ensureAudio();
    if (PERF_CUT_ERR) throw new Error('cut failed: ' + PERF_CUT_ERR); /* a cut that did not apply must not print a number */
    if (!S.light && !(await waitFor(() => MI, 5000))) throw new Error('engine not ready');
    if (S.light) {
      const src = document.getElementById('mi-src').textContent;
      await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
    }
    if (!S.light) await waitFor(() => M.tpl, 1500);
    if (o.quit && o.quit()) throw new Error('stopped');
    (o.mute || []).forEach(p => (S.players[p].mute = true));
    /* v1.425 o.blk: a block of the song instead of the groove (the PEAK is where the song is heaviest: every part and the extra layers) */
    if (o.blk != null) {
      S.mode = 'track';
      S.auto = false;
      S.blk = o.blk;
      S.visits = { [o.blk]: 2 };
      S.plan = blockPlan(o.blk, 1);
      S.pbar = 0;
    }
    await wait(250);
    /* time the planner, and every part's own player inside it */
    window.schedStep = function (t) {
      const a = performance.now();
      try {
        return keepStep.call(this, t);
      } finally {
        R.plan += performance.now() - a;
      }
    };
    Object.keys(PLAY).forEach(p => {
      const f = (keepPlay[p] = PLAY[p]);
      PLAY[p] = function (x) {
        const a = performance.now();
        try {
          return f.call(this, x);
        } finally {
          R.parts[p] = (R.parts[p] || 0) + performance.now() - a;
        }
      };
    });
    /* v1.470 the same notes every run: the humanising and the variations are drawn from a seeded random during the render */
    let rs = 12345;
    Math.random = () => (rs = (rs * 1103515245 + 12345) % 2147483648) / 2147483648;
    const t0 = performance.now();
    /* v2.085 the phone test: o.quit stops the render, o.max ends one that is far too slow (its pace so far is the answer), o.tick: how far */
    let bail, early;
    const cut = new Promise((ok, no) => ((early = ok), (bail = no)));
    start();
    for (let t = STEP; t < R.len + 0.25; t += STEP)
      OFFCTX.suspend(t)
        .then(() => {
          if (o.quit && o.quit()) return bail(new Error('stopped'));
          if (o.tick) o.tick(Math.min(1, t / R.len));
          const gone = performance.now() - t0;
          if (o.max && t >= 1 && gone / t > o.max) {
            R.wall = gone;
            R.len = t;
            return early(null);
          }
          try {
            clockTick();
          } catch (e) {
            quiet(e);
          }
          OFFCTX.resume();
        })
        .catch(() => {});
    clockTick();
    const buf = await Promise.race([OFFCTX.startRendering(), cut]);
    if (buf) R.wall = performance.now() - t0;
    R.ok = !buf || buf.length > 0;
  } finally {
    Math.random = keepRnd;
    window.schedStep = keepStep;
    Object.assign(PLAY, keepPlay);
    PERF_OFF = null;
    PERF_LEV = null;
    try {
      S.playing = false;
      stop();
    } catch (e) {
      quiet(e);
    }
    try {
      dropMI();
    } catch (e) {
      quiet(e);
    }
    OFFCTX = null;
    ctx = null;
    for (const k in M) delete M[k];
    OFFBUSY = false;
    PL.forEach(p => (S.players[p].mute = false));
  }
  return R;
}
/* COST: every render twice, the second round in reverse order (a phone that heats up or an app that wakes up slows both ends alike);
   the faster of the two counts, the gap between them is the wobble. base: nothing plays and no reverbs (the engine's own cost);
   base-mi: the same on LIGHTEST (no Mutable Instruments engine), so base minus base-mi is what that engine costs while it plays nothing.
   Returns { label: result with .runs (wall ms of both rounds) } */
/* the render list, shared with the PERF sheet's prose so the count it promises is the count it runs */
function perfRenderList() {
  const all = Object.keys(PERF_NAMES);
  return [
    ['RICH', 'RICH', {}],
    ['LIGHT', 'LIGHT', {}],
    /* v1.748 the LIGHT prototype levers, one at a time and all together (same groove, same seeded notes as LIGHT) */
    ['L-PARK', 'LIGHT', { lev: { park: true } }],
    ['L-STR', 'LIGHT', { lev: { str: true } }],
    ['L-HK', 'LIGHT', { lev: { hk: true } }],
    ['L-ALL', 'LIGHT', { lev: { park: true, str: true, hk: true } }],
    ['PEAK', 'RICH', { blk: 6 }],
    ...all.map(p => ['-' + p, 'RICH', { mute: [p] }]),
    ['-verb', 'RICH', { noVerb: true }],
    ['base', 'RICH', { mute: all, noVerb: true }],
    ['base-mi', 'LIGHTEST', { mute: all, noVerb: true }],
    /* PERF STAGE 2 variant pack: every wire of the RICH graph cut out one at a time (PERF_CUTS above) */
    ...Object.keys(PERF_CUTS).map(k => ['cut:' + k, 'RICH', { cut: k }])
  ];
}
async function perfRenders(G, O) {
  const list = perfRenderList(),
    order = [...list, ...list.slice().reverse()],
    out = {};
  /* warm-up, not counted: the first render builds the drum kits and the sound caches */
  for (const eng of ['RICH', 'LIGHTEST']) {
    if (O.quit && O.quit()) return out;
    if (O.say) O.say('2/2 cost · warming up (silent)');
    try {
      await perfRender(G, eng, {}, 1);
    } catch (e) {
      quiet(e);
    }
  }
  for (let i = 0; i < order.length; i++) {
    if (O.quit && O.quit()) break;
    const [k, eng, o] = order[i];
    if (O.say) O.say('2/2 cost · render ' + (i + 1) + '/' + order.length + ' (silent)');
    let r;
    try {
      r = await perfRender(G, eng, o, O.bars);
    } catch (e) {
      quiet(e);
      r = { err: String(e) };
    }
    const was = out[k];
    if (r.err) {
      if (!was) out[k] = r;
      continue;
    }
    const runs = ((was && was.runs) || []).concat([r.wall]);
    out[k] = !was || was.err || r.wall < was.wall ? { ...r, runs } : { ...was, runs };
  }
  return out;
}
/* ms per second of music: audio thread, main thread (planner) and per part */
function perfCost(r) {
  if (!r || !r.len || r.err) return null;
  const parts = {};
  for (const p in r.parts) parts[p] = r.parts[p] / r.len;
  return { audio: Math.max(0, r.wall - r.plan) / r.len, main: r.plan / r.len, parts };
}
/* the table: [label, audio, main, total] in ms per second of music; parts and reverbs are what leaving them out saved on RICH */
function perfCostRows(C) {
  const c = k => perfCost(C[k]),
    rich = c('RICH'),
    rows = [];
  if (!rich) return rows;
  [...PERF_ENGINES, 'PEAK'].forEach(e => {
    const x = c(e);
    if (x)
      rows.push([
        e === 'PEAK' ? 'song PEAK' : e,
        x.audio,
        x.main,
        e === 'RICH' ? null : (x.audio + x.main) / (rich.audio + rich.main) - 1
      ]);
  });
  const parts = Object.keys(PERF_NAMES)
    .map(p => {
      const x = c('-' + p);
      return x && [PERF_NAMES[p], rich.audio - x.audio, rich.parts[p] || 0];
    })
    .filter(Boolean);
  const v = c('-verb'),
    b = c('base'),
    bm = c('base-mi');
  if (v) parts.push(['reverbs', rich.audio - v.audio, 0]);
  if (b && bm) parts.push(['idle synths', b.audio - bm.audio, 0], ['idle rest', bm.audio, b.main]);
  else if (b) parts.push(['idle', b.audio, b.main]);
  /* a cost below zero is the wobble, not a gain */
  parts.forEach(x => {
    x[1] = Math.max(0, x[1]);
  });
  parts.sort((a, b2) => b2[1] + b2[2] - (a[1] + a[2]));
  /* v1.748 lever rows: [label, audio, main, share vs LIGHT] — a lever that measures the same as LIGHT did not reach the engine */
  const L0 = c('LIGHT'),
    lev = [
      ['L-PARK', 'LIGHT + L1 park'],
      ['L-STR', 'LIGHT + L2 strings'],
      ['L-HK', 'LIGHT + L3 hook'],
      ['L-ALL', 'LIGHT + L1+L2+L3']
    ]
      .map(([k, lab]) => {
        const x = c(k);
        return x && L0 && [lab, x.audio, x.main, (x.audio + x.main) / (L0.audio + L0.main) - 1];
      })
      .filter(Boolean);
  /* PERF STAGE 2 variant pack rows: [label, audio saved by the cut, 0] — what each wire of the RICH
     graph costs under load, Stage 1's table at phone fidelity. A cut below zero is the wobble, not a gain */
  const cuts = Object.keys(PERF_CUTS)
    .map(k => {
      const x = c('cut:' + k);
      return x && [PERF_CUT_LABELS[k] || k, Math.max(0, rich.audio - x.audio), 0];
    })
    .filter(Boolean);
  cuts.sort((a, b2) => b2[1] - a[1]);
  return [rows, parts, lev, cuts];
}
/* how much the two rounds of the same render differed, on average (share) */
function perfNoise(C) {
  const d = Object.values(C)
    .filter(r => r && r.runs && r.runs.length === 2)
    .map(r => Math.abs(r.runs[0] - r.runs[1]) / Math.min(r.runs[0], r.runs[1]));
  return d.length ? d.reduce((a, x) => a + x, 0) / d.length : null;
}
function perfLiveSum(R) {
  const L = R ? [R.start, R.steady, ...R.loads, R.rapid, ...R.song].filter(Boolean) : [],
    act = L.filter(x => x.label !== 'STEADY'),
    top = (A, k) => A.reduce((a, x) => (x[k] > a.v ? { v: x[k], label: x.label } : a), { v: 0, label: '–' }),
    ms = L.map(x => x.margin).filter(x => x != null);
  return {
    stut: L.reduce((a, x) => a + x.stut, 0),
    stalls: L.reduce((a, x) => a + x.stalls, 0),
    freeze: top(act, 'worst'),
    tap: top(act, 'block'),
    margin: ms.length ? Math.min(...ms) : null,
    ok:
      !!(R && R.steady) &&
      L.every(x => x.stut === 0 && x.stalls === 0) &&
      R.steady.worst < 120 &&
      top(act, 'worst').v < 250 &&
      (!ms.length || Math.min(...ms) > 40)
  };
}
/* both phases. O: { say(text), quit(), bars (4), steady (ms, 6000), dwell (ms after every load, 800), live (true) }.
   Puts your groove and engine back. Returns { live, cost, info } */
async function perfRun(O) {
  /* v1.470 Wim: half as long (was 4 bars, 6 s steady, 800 ms after every load, 8 s per buffer size) */
  O = { bars: 2, steady: 3000, dwell: 400, live: true, lat: true, latSecs: 4, ...(O || {}) };
  ensureAudio();
  perfRender.sr =
    isLightRate(ctx.sampleRate) ? 48000 : ctx.sampleRate; /* RICH at the phone's own rate; a LIGHT-rate ctx maps back to 48000 */
  const cur0 = { ...((S.walk && S.walk.cur) || {}) },
    step0 = S.walk && S.walk.step,
    empty = !PL.some(p => cur0[p]),
    mine = { s: snapshot(), name: S.loopName || '' },
    eng0 = { engSet: S.engSet, lite: S.lite, light: S.light },
    song0 = {
      mode: S.mode,
      auto: S.auto,
      blk: S.blk,
      songPos: S.songPos,
      jumpPos: S.jumpPos,
      visits: S.visits,
      loopBlk: S.loopBlk
    },
    out = {};
  let G0, G1;
  try {
    latWatch.off = true; /* v1.808 the test must not change the engine it is timing */
    G0 = perfGroove(0, PACKS[0]);
    G1 = perfGroove(1, PACKS[Math.min(5, PACKS.length - 1)]);
    if (O.live) out.live = await perfLive(G0, G1, O);
    if (O.lat && !(O.quit && O.quit())) out.lat = await perfLatency(G0, O);
    if (!(O.quit && O.quit())) out.cost = await perfRenders(G0, O);
  } finally {
    latWatch.off = false;
    Object.assign(S, eng0);
    if (S.playing) stop();
    try {
      resetAudio(true, true); /* back to the live engine you had */
      if (empty) {
        newLoop(true);
        goStep(0);
      } else {
        grooveApply(mine);
        S.walk.cur = cur0;
        S.walk.step = step0;
      }
      Object.assign(S, song0);
      refresh();
      refreshWalk();
    } catch (e) {
      quiet(e);
    }
  }
  out.info = {
    cores: navigator.hardwareConcurrency || '?',
    version: typeof VERSION !== 'undefined' ? VERSION : '?',
    bpm: G0 && G0.s.bpm,
    pack: G0 && G0.s.pack,
    bars: O.bars,
    lat: LAT_HINT,
    latWhy: LAT_WHY
  };
  return out;
}
/* the text for the clipboard: the cost table, the live check, then every step and every render */
function perfText(res) {
  const n = Math.round,
    I = res.info || {},
    f = x => (x == null ? '–' : n(x)),
    pc = x => (x == null ? '' : ' (' + (x >= 0 ? '+' : '') + n(x * 100) + '% vs RICH)'),
    out = [
      'PERF v' +
        I.version +
        ' · ' +
        I.cores +
        ' cores · test groove ' +
        I.pack +
        ' ' +
        I.bpm +
        ' BPM, ' +
        I.bars +
        ' bars · audio buffer ' +
        I.lat +
        ' (' +
        I.latWhy +
        ')'
    ];
  if (res.cost) {
    const [eng, parts, lev, cuts] = perfCostRows(res.cost),
      nz = perfNoise(res.cost),
      pcL = x => (x == null ? '' : ' (' + (x >= 0 ? '+' : '') + n(x * 100) + '% vs LIGHT)');
    out.push(
      'COST in ms per second of music (audio thread + main thread = total; 1000 = a whole core)' +
        (nz == null ? '' : ' · wobble ' + n(nz * 100) + '%')
    );
    (eng || []).forEach(([k, a, m, d]) => out.push('  ' + k + ': ' + f(a) + ' + ' + f(m) + ' = ' + f(a + m) + pc(d)));
    (lev || []).forEach(([k, a, m, d]) => out.push('  ' + k + ': ' + f(a) + ' + ' + f(m) + ' = ' + f(a + m) + pcL(d)));
    out.push('  on RICH, what each part costs (saved by leaving it out):');
    (parts || []).forEach(([k, a, m]) => out.push('    ' + k + ': ' + f(a) + ' + ' + f(m) + ' = ' + f(a + m)));
    if (cuts && cuts.length) {
      out.push('  on RICH, what each wire costs (saved by cutting it out):');
      cuts.forEach(([k, a, m]) => out.push('    ' + k + ': ' + f(a) + ' + ' + f(m) + ' = ' + f(a + m)));
    }
    Object.entries(res.cost).forEach(([k, r]) => {
      if (r.err) out.push('  render ' + k + ' failed: ' + r.err);
    });
  }
  if (res.live) {
    const s = perfLiveSum(res.live),
      R = res.live;
    out.push(
      'LIVE on RICH · ' +
        (s.ok ? 'GOOD' : 'TIGHT') +
        ' · stutters ' +
        s.stut +
        ' · audio stalls ' +
        s.stalls +
        ' · worst freeze ' +
        f(s.freeze.v) +
        ' ms (' +
        s.freeze.label +
        ') · slowest tap ' +
        f(s.tap.v) +
        ' ms (' +
        s.tap.label +
        ') · min margin ' +
        f(s.margin) +
        ' ms' +
        (R.cap ? ' · engine load ' + n(R.cap.load) + '% (peak ' + n(R.cap.peak) + '%)' : '')
    );
    out.push(
      '  per step (tap blocked / longest freeze / stutters / stalls / margin, ms): ' +
        [R.start, R.steady, ...R.loads, R.rapid, ...R.song]
          .filter(Boolean)
          .map(x => x.label + ' ' + n(x.block) + '/' + n(x.worst) + '/' + x.stut + '/' + x.stalls + '/' + f(x.margin))
          .join(' · ')
    );
  }
  if (res.lat)
    out.push(
      'LATENCY (sound out ms, stutters, audio stalls, min margin ms): ' +
        res.lat.map(x => x.hint + ' ' + x.ms + ' ms, ' + x.stut + ', ' + x.stalls + ', ' + f(x.margin)).join(' · ')
    );
  if (res.cost)
    out.push(
      'renders (s of music / wall ms of both rounds / planner ms of the faster): ' +
        Object.entries(res.cost)
          .filter(([, r]) => !r.err)
          .map(([k, r]) => k + ' ' + r.len.toFixed(1) + '/' + (r.runs || [r.wall]).map(n).join('+') + '/' + n(r.plan))
          .join(' · ')
    );
  return out.join('\n');
}
/* the table for the sheet: what / audio / main / total */
function perfTable(res) {
  const t = el('div', 'perftab'),
    f = x => (x == null ? '–' : String(Math.round(x))),
    add = (a, cls) => a.forEach(x => t.append(el('span', cls || '', x)));
  add(['ms per s', 'audio', 'main', 'total'], 'h');
  const [eng, parts, lev, cuts] = perfCostRows(res.cost || {});
  (eng || []).forEach(([k, a, m, d]) => {
    t.append(el('span', 'k', k));
    add([f(a), f(m), f(a + m) + (d == null ? '' : ' (' + (d >= 0 ? '+' : '') + Math.round(d * 100) + '%)')]);
  });
  (lev || []).forEach(([k, a, m, d]) => {
    t.append(el('span', 'k', k));
    add([f(a), f(m), f(a + m) + (d == null ? '' : ' (' + (d >= 0 ? '+' : '') + Math.round(d * 100) + '%)')]);
  });
  add(['RICH parts', '', '', ''], 'h');
  (parts || []).forEach(([k, a, m]) => {
    t.append(el('span', 'k', k));
    add([f(a), f(m), f(a + m)]);
  });
  if (cuts && cuts.length) {
    add(['RICH wires', '', '', ''], 'h');
    cuts.forEach(([k, a, m]) => {
      t.append(el('span', 'k', k));
      add([f(a), f(m), f(a + m)]);
    });
  }
  return t;
}
async function perfSheet() {
  ensureAudio();
  let quit = false;
  const out = el('div', 'perfout'),
    say = t => (out.textContent = t);
  sheet(b => {
    b.append(
      el('h2', '', 'PERF TEST'),
      el(
        'p',
        '',
        'About 10 minutes. First a minute of playing (stutters and latency), then silence while the groove is rendered ' +
          (perfRenderList().length * 2 + 2) +
          " times to time every engine and part, the four LIGHT lever variants (v1.748 prototype), and every wire of the RICH graph one at a time (Stage 2 variant pack). Keep the screen on, don't touch it."
      ),
      out,
      row(
        btn(
          'DONE',
          () => {
            quit = true;
            closeSheet();
          },
          'gold'
        )
      )
    );
  });
  let res;
  try {
    res = await perfRun({ say, quit: () => quit });
  } catch (e) {
    quiet(e);
    say('The perf test stopped: ' + e);
    return;
  }
  if (quit) return;
  const I = res.info,
    live = res.live ? perfLiveSum(res.live) : null,
    nz = res.cost ? perfNoise(res.cost) : null;
  out.textContent = '';
  out.append(
    el('p', 'perfhead', 'PERF v' + I.version + ' · ' + I.cores + ' cores · ' + I.pack + ' ' + I.bpm + ' BPM'),
    perfTable(res),
    el(
      'p',
      'perfnote',
      (live
        ? 'Live on RICH: ' +
          (live.ok ? 'GOOD' : 'TIGHT') +
          ', stutters ' +
          live.stut +
          ', stalls ' +
          live.stalls +
          ', worst freeze ' +
          Math.round(live.freeze.v) +
          ' ms (' +
          live.freeze.label +
          '). '
        : '') +
        (res.lat
          ? 'Latency: ' +
            res.lat.map(x => x.hint + ' ' + x.ms + ' ms' + (x.stut || x.stalls ? ' ✗' : ' ✓')).join(', ') +
            '. '
          : '') +
        (nz == null ? '' : 'Wobble ' + Math.round(nz * 100) + '%. ') +
        '1000 ms per s = a whole core. Everything is copied.'
    )
  );
  try {
    navigator.clipboard && navigator.clipboard.writeText(perfText(res));
  } catch (e) {
    quiet(e);
  }
  sgtSay('Perf test done (copied).');
}
/* UI audit Phase 0 (2026-12-22): TAP TEST — the delay instrument (the measuring itself is Wim's:
   second-device recording, his phones). One big pad; every tap plays a short click through the app's
   own sound path — the app ctx from ensureAudio (the app's latencyHint), a buffer source started at
   ctx.currentTime the way hit() starts a drum, into M.master, the node every bus feeds — and logs the
   touch time, the time the sound was scheduled, and the browser's reported output delay
   (outputLatency + baseLatency). Where getOutputTimestamp exists it also gives the browser's own
   tap-to-heard estimate, which is then the headline number. DEV only; nothing here changes sound. */
let TAPBUF = null;
function tapBuf() {
  if (TAPBUF && TAPBUF.sampleRate === ctx.sampleRate) return TAPBUF;
  const sr = ctx.sampleRate,
    len = Math.floor(sr * 0.04),
    b = ctx.createBuffer(1, len, sr),
    d = b.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    d[i] = (Math.sin(2 * Math.PI * 1900 * t) * 0.7 + (Math.random() * 2 - 1) * 0.3) * Math.exp(-t / 0.0035);
  }
  return (TAPBUF = b);
}
function tapTestSheet() {
  ensureAudio();
  if (!ctx || !M.master) {
    toast('No audio yet — play something first');
    return;
  }
  const taps = [];
  const info = el('p', 'tapinfo', ''),
    read = el('div', 'tapread', ''),
    log = el('div', 'taplog'),
    pad = el('button', 'tappad', 'TAP');
  const head = () =>
    ctx.sampleRate + ' Hz · buffer ' + latNow() + ' · ' + (S.playing ? 'GROOVE PLAYING' : 'STOPPED'),
    ms = v => (v == null ? '—' : Math.round(v) + ' ms');
  function draw() {
    info.textContent = head();
    const last = taps[taps.length - 1];
    if (!last) {
      read.textContent = 'TAP THE PAD';
      log.textContent = '';
      return;
    }
    const tot = taps.filter(x => x.total != null).map(x => x.total),
      avg = tot.length ? tot.reduce((a, b) => a + b, 0) / tot.length : null;
    read.textContent =
      'LAST TAP → SOUND ≈ ' +
      ms(last.total) +
      ' · AVERAGE ≈ ' +
      ms(avg) +
      ' · ' +
      taps.length +
      (taps.length === 1 ? ' TAP' : ' TAPS');
    log.textContent = '';
    for (const x of taps.slice(-6))
      log.append(
        el(
          'p',
          'tapline',
          '#' +
            x.n +
            ' · scheduled +' +
            ms(x.sched) +
            ' · output ' +
            (x.outMs == null ? 'not reported by this browser' : ms(x.outMs)) +
            ' · tap→sound ≈ ' +
            ms(x.total)
        )
      );
  }
  pad.addEventListener('pointerdown', e => {
    e.preventDefault();
    const touch = e.timeStamp; /* the touch, on the performance.now() timeline */
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime,
      s = ctx.createBufferSource();
    s.buffer = tapBuf();
    s.connect(G(0.9)).connect(M.master);
    s.start(t); /* scheduled exactly like a drum hit: on the app ctx, at ctx.currentTime, into the master */
    /* performance.now() and ctx.currentTime read back to back give the offset between the two clocks */
    const sched = t * 1000 + (performance.now() - ctx.currentTime * 1000) - touch,
      outMs =
        ctx.outputLatency == null && ctx.baseLatency == null
          ? null
          : ((ctx.outputLatency || 0) + (ctx.baseLatency || 0)) * 1000;
    let heard = null;
    try {
      if (ctx.getOutputTimestamp) {
        const o = ctx.getOutputTimestamp();
        if (o && o.contextTime > 0) heard = o.performanceTime + (t - o.contextTime) * 1000 - touch;
      }
    } catch (x) {
      quiet(x);
    }
    taps.push({
      n: taps.length + 1,
      touch,
      t,
      sched,
      outMs,
      total: heard != null ? heard : outMs != null ? sched + outMs : null,
      playing: !!S.playing
    });
    draw();
    pad.classList.add('hit'); /* the flash marks the tap on a second-device recording */
    setTimeout(() => pad.classList.remove('hit'), 90);
  });
  sheet(b => {
    b.append(
      el('h2', '', 'TAP TEST'),
      el(
        'p',
        '',
        'Tap the pad: a click plays through the app’s own sound path, and every tap logs when you touched, when the sound was scheduled, and the output delay this browser reports. Record with a second phone to measure the real delay — speaker, wired and Bluetooth, stopped and playing.'
      ),
      info,
      read,
      pad,
      log,
      row(
        btn('CLEAR', () => {
          taps.length = 0;
          draw();
        }),
        btn(
          'DONE',
          () => {
            if (taps.length) {
              const tot = taps.filter(x => x.total != null).map(x => x.total),
                avg = tot.length ? tot.reduce((a, b) => a + b, 0) / tot.length : null,
                lines = [
                  'TAP TEST · Groove ' + VERSION + ' · ' + new Date().toISOString(),
                  navigator.userAgent,
                  'sampleRate ' +
                    ctx.sampleRate +
                    ' Hz · buffer ' +
                    latNow() +
                    ' · outputLatency ' +
                    ctx.outputLatency +
                    ' · baseLatency ' +
                    ctx.baseLatency
                ];
              for (const x of taps)
                lines.push(
                  '#' +
                    x.n +
                    (x.playing ? ' playing' : ' stopped') +
                    ' · touch ' +
                    x.touch.toFixed(1) +
                    ' ms · ctx ' +
                    x.t.toFixed(4) +
                    ' s · scheduled +' +
                    x.sched.toFixed(1) +
                    ' ms · output ' +
                    (x.outMs == null ? 'not reported' : x.outMs.toFixed(1) + ' ms') +
                    ' · tap→sound ≈ ' +
                    (x.total == null ? '—' : x.total.toFixed(1) + ' ms')
                );
              lines.push('average tap→sound ≈ ' + (avg == null ? '—' : avg.toFixed(1) + ' ms') + ' over ' + taps.length + ' taps');
              try {
                navigator.clipboard && navigator.clipboard.writeText(lines.join('\n'));
              } catch (x) {
                quiet(x);
              }
            }
            closeSheet();
          },
          'gold'
        )
      )
    );
  });
  draw();
}
/* v1.427 RESPONSE in SETTINGS > PHONE AUDIO: AUTO, FAST or SAFE (the audio buffer, 40-audio.js latPick). Kept per phone in localStorage */
const latNow = () => (LAT_HINT === 'interactive' ? 'FAST' : 'SAFE') + ' (' + LAT_WHY + ')';
function latSeg() {
  const cur = () => {
    try {
      return localStorage.getItem('dd_latpref') || 'auto';
    } catch (e) {
      return 'auto';
    }
  };
  return pickRow(
    'seg',
    [
      ['auto', 'AUTO'],
      ['fast', 'FAST'],
      ['safe', 'SAFE']
    ],
    cur,
    k => {
      try {
        localStorage.setItem('dd_latpref', k);
        if (k === 'auto') localStorage.removeItem('dd_latfb'); /* AUTO again: one more try on the fast buffer */
      } catch (e) {
        quiet(e);
      }
      const was = LAT_HINT;
      [LAT_HINT, LAT_WHY] = latPick();
      if (was !== LAT_HINT && ctx) resetAudio(true);
      sgtSay('Response: ' + latNow() + '.');
    },
    { live: true, each: x => (x.style.minHeight = '44px') } /* UI audit Phase 4: seg buttons at the 44px floor (were 42) */
  );
}
/* ---------- v1.176 the four fattening tricks' values (dd_mixlab in this browser). Tuned on the MIX page now;
   the dev MIX LAB sheet that used to tune them here was deleted in the 2026-12-15 dev cleanup ---------- */
const MIXLAB = [
  /* v1.178 defaults = Wim's MIX LAB values (v1.179: NEW YORK and TAPE BUMP a bit lower, tuned on cheap earbuds) */
  /* NEW YORK a hint (Wim 2026-12-24, was 0.3): a hard-squashed copy of the band is grit, the slider brings more in; under 0.15 nobody hears it */
  ['ny', 'NEW YORK', 0.2, 0.8, v => (v * 100).toFixed(0) + '%'],
  ['warm', 'WARMTH', 0.2, 0.4, v => (v * 100).toFixed(0) + '%'],
  ['room', 'ROOM', 1.03, 2, v => ((v / 2) * 100).toFixed(0) + '%'] /* v1.818 shown as how far up (it said 103%) */,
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
/* the phone's own values, with the song's ready-made master on top (MST_PRE, 60-ui.js) */
const mixLabNow = () => ({ ...mixLabGet(), ...((S.mst && S.mst.lab) || {}) });
function mixLabApply() {
  if (!ctx || !M.nyWet) return;
  const o = mixLabNow(),
    off = !!o.off,
    v = k => (off ? 0 : (o[k] ?? MIXLAB.find(x => x[0] === k)[2])),
    t = ctx.currentTime;
  M.nyWet.gain.setTargetAtTime(v('ny'), t, 0.05);
  M.warmWet.gain.setTargetAtTime(v('warm'), t, 0.05);
  M.roomWet.gain.setTargetAtTime(v('room'), t, 0.05);
  if (M.tapeBump) M.tapeBump.gain.setTargetAtTime(v('tape'), t, 0.05);
}
function voxTipsSheet(i, pg) {
  pg = pg || 0;
  sheet(b => {
    const tabs = pickRow(
      'seg',
      VOX_TIPS_PAGES.map(([l], k) => [k, l]),
      pg,
      k => voxTipsSheet(i, k)
    );
    const ul = el('div', 'vtips');
    ul.style.cssText = 'display:flex;flex-direction:column;gap:9px;margin:10px 2px;line-height:1.35';
    VOX_TIPS_PAGES[pg][1].forEach(t => ul.append(el('p', '', (/^\d|^ /.test(t) ? '' : '• ') + t)));
    b.append(el('h2', '', 'VOCAL TIPS'), row(tabs), ul, row(btn('◂ BACK', () => voxSheet(i, 'get'), 'gold')));
  });
}
/* Sgt. Groove's walk: the next step after each one, only the first few times (dd_voxguide counts) */
const VOX_GUIDE = {
  got: 'It\u2019s in. Next: tap SOUND and pick a card. Try TUNED or DIVA first.',
  styled: 'Sounds good. Last step: IN THE SONG picks where it sings. AUTO already does a fine job.'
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
  /* v2.138 the simple recorder shows only when you came for it (NO HEADPHONES, on the SING screen); FILE is just files */
  const quick = S.voxQuick === i;
  sheet(b => {
    const T = S.voxTab,
      go = t => {
        S.voxTab = t;
        voxSheet(i);
      },
      play = () => {
        if (v.buf) voxPreview(i);
      };
    const tabs = pickRow(
      'seg ktabs vtabs',
      [
        /* v1.476 plain words: the take itself, how it sounds, where it plays in the song */
        ['get', 'TAKE'],
        ['style', 'SOUND'],
        ['when', 'IN THE SONG']
      ],
      T,
      k => go(k),
      { disabled: k => k !== 'get' && !v.buf }
    );
    b.append(
      el('h2', '', v.buf ? (v.name || 'VOCAL ' + (i + 1)).toUpperCase().slice(0, 18) : quick ? 'NO HEADPHONES' : 'LOAD A VOCAL')
    );
    if (v.buf) b.append(tabs);
    if (T === 'get') {
      const st = el(
        'p',
        '',
        v.buf
          ? S.voxJust === i
            ? 'You hear it in the groove. Not happy? Sing it again.'
            : v.buf.duration.toFixed(1) + ' s, trimmed and set to the right loudness.'
          : quick
            ? 'Tap REC: four clicks and your start note, then sing 2 bars. The band stays quiet, the ball shows the beat.'
            : 'A song, a voice memo or a video: only the sound is used.'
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
        /* BIG MIC (2026-12-18): your own mic's take gets the condenser colour; a loaded file stays as it is */
        v.mic = rec ? 'big' : null;
        /* a sung take gets the gentle KEY FIX and is heard in the groove straight away */ if (rec) {
          if (v.tn == null) v.fix = true; /* your own AUTO-TUNE amount stays */
          S.voxJust = i;
        }
        if (!noSave)
          try {
            voxSave(v.buf, name, null);
          } catch (e) {
            quiet(e);
          }
        if (rec) {
          /* the engine is rebuilt a moment after the mic closes, which stops the groove: start it again then (v2.138, like singPut) */
          const go = () => {
            if (!micRec && !S.playing && v.buf) start();
          };
          go();
          setTimeout(go, 700);
        }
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
            /* no headphones here: the band always stays quiet, whatever an older switch says */
            const ph0 = S.voxPhones;
            S.voxPhones = false;
            const run = voxGuided(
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
                  'My take ' +
                  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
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
            S.voxPhones = ph0;
            await run;
          } catch (e) {
            S.micBlocked = true;
            voxSheet(i, 'get');
            toast('Microphone blocked here: use CAMERA (only the sound is kept), FILE or LIBRARY');
          }
        },
        'gold'
      );
      rb.classList.add('vrec');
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
              ...pickBtns(
                VOX_TAKES.bufs.map((tb, j) => [j, 'TAKE ' + (j + 1) + (j === VOX_TAKES.best ? ' ★' : '')]),
                VOX_TAKES.pick,
                j => {
                  VOX_TAKES.pick = j;
                  got(VOX_TAKES.bufs[j], VOX_TAKES.name, true, true);
                }
              )
            )
          : null;
      /* v2.138 one screen, one job: record without headphones, OR load a file, OR look after the vocal you have */
      const files = [mkIn('📂 FILE', false, 'vxFile'), btn('LIBRARY', () => voxLibPick(i))];
      if (quick) b.append(st, row(rb, mb), ...(tk ? [tk] : []), ball, row(btn('💡 TIPS', () => voxTipsSheet(i)), ...(S.micBlocked ? [mkIn('CAMERA', true, 'vxRec')] : [])));
      else if (!v.buf) b.append(st, row(...files));
      if (v.buf && !quick) b.append(st, ...(tk ? [tk] : []));
      if (v.buf)
        b.append(
          row(
            ...(quick
              ? []
              : [
                  btn('🎙 SING AGAIN', () => {
                    closeSheet();
                    boothOpen(i);
                  })
                ]),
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
              if (quick) voxSheet(i, 'get');
              else closeSheet();
            })
          ),
          ...(quick ? [] : [el('p', 'vlab', 'SWAP IT FOR'), row(...files)])
        );
      /* v1.141 no take yet: Sgt. Groove gives one recording tip each time (a new one every visit) */
      if (!v.buf && quick) voxGuideSay('tip');
    } else if (T === 'style') {
      /* v1.140 STYLE is 8 big sound cards, one tap each. FINE TUNE holds only TUNING, PITCH, TIMING, ECHO, SPACE and the start and end (TRIM) */
      const fine = !!S.voxMore;
      if (!fine) {
        const g = pickRow(
          'vstyles',
          VOX_CARDS.map(k => [k, VOX_STY.find(x => x[0] === k)[1]]),
          v.sty || 'clean',
          k => {
            voxStyApply(v, k);
            saveSoon();
            if (k === 'diva' || k === 'harmony') voxSSMode(v, k === 'diva' ? 'diva' : 'harm');
            if (k === 'harmony' || k === 'chops' || k === 'tuned') voxSSGet(v);
            if (k === 'choir') heavyRun(() => choirWarm(v));
            sgtSay(VOX_CARD_TIPS[k]);
            setTimeout(() => voxGuideSay('styled'), 4000);
            voxSheet(i, 'style');
            play();
          }
        );
        /* v2.147 TUNE AMOUNT, right under the sounds: from your own voice to robot (it was three buttons, two pages deep) */
        const own = !v.fx || ['none', 'tune', 'hook'].includes(v.fx),
          tl = el('p', 'vlab tnlab'),
          rg = el('input', 'tnrange'),
          say = a => {
            tl.textContent = '';
            tl.append(el('span', '', 'AUTO-TUNE'), el('b', '', own ? voxTnName(a) : 'PART OF THIS SOUND'));
          };
        rg.type = 'range';
        rg.min = 0;
        rg.max = 100;
        rg.step = 5;
        rg.value = voxTn(v);
        rg.disabled = !own;
        rg.setAttribute('aria-label', 'Auto-tune amount');
        say(voxTn(v));
        rg.addEventListener('input', () => say(+rg.value));
        rg.addEventListener('change', () => {
          voxTnSet(v, +rg.value);
          saveSoon();
          sgtSay(VOX_TUNE_TIPS[voxTnName(+rg.value)]);
          voxTnWarm(v, () => rg.isConnected && play());
        });
        const ends = el('div', 'tnends');
        ends.append(el('span', '', 'my voice'), el('span', '', 'robot'));
        b.append(g, tl, rg, ends, row(btn('FINE TUNE ▸', () => ((S.voxMore = true), voxSheet(i, 'style')))));
      } else {
        const tunable = !v.fx || ['none', 'tune', 'hook'].includes(v.fx),
          tg = pickRow(
            'seg',
            [
              ['key', 'THE KEY'],
              ['hook', 'THE HOOK\u2019S NOTES']
            ],
            v.fx === 'hook' || (!v.fx || v.fx === 'none' ? v.tnH : false) ? 'hook' : 'key',
            k => {
              voxTnSet(v, voxTn(v) || 50, k === 'hook');
              sgtSay(k === 'hook' ? 'Your voice only lands on notes the hook plays. Play the groove a bar first so I hear the hook.' : 'Your voice lands on the notes of the key.');
              saveSoon();
              voxSheet(i, 'style');
              voxTnWarm(v, play);
            },
            { disabled: () => !tunable }
          );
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
        /* BIG MIC: the large-diaphragm condenser colour (44-vocals.js), per pad */
        const bigMicBtn = () => {
          const x = btn('BIG MIC', () => {
            v.mic = v.mic === 'big' ? 'phone' : 'big';
            sgtSay(
              v.mic === 'big'
                ? 'BIG MIC: your phone take coloured like a big studio condenser. Warmer body, more presence, a bit of air.'
                : 'BIG MIC off: the take as your phone heard it.'
            );
            saveSoon();
            voxSheet(i, 'style');
            play();
          });
          if (v.mic === 'big') x.classList.add('on');
          return x;
        };
        const step = d => () => {
          v.tune = clamp((v.tune || 0) + d, -12, 12);
          v.bufT = null;
          saveSoon();
          voxSheet(i, 'style');
          play();
        };
        const nstep = d => () => {
          v.nudge = clamp((v.nudge || 0) + d, -2, 2);
          saveSoon();
          voxSheet(i, 'style');
          play();
        };
        const nlab = !v.nudge ? 'on the beat' : Math.abs(v.nudge) + '/16 ' + (v.nudge < 0 ? 'early' : 'late');
        b.append(
          el('p', 'vlab', tunable ? 'AUTO-TUNE LANDS ON' : 'AUTO-TUNE: already part of this sound'),
          tunable ? row(tg) : el('span'),
          el('p', 'vlab', 'PITCH'),
          row(
            btn('−', step(-1)),
            el('span', 'val', (v.tune > 0 ? '+' : '') + (v.tune || 0) + ' st'),
            btn('+', step(1))
          ),
          el('p', 'vlab', 'TIMING'),
          row(btn('−', nstep(-1)), el('span', 'val', nlab), btn('+', nstep(1))),
          el('p', 'vlab', 'ROOM & MIC'),
          row(sw('echo', 'ECHO'), sw('space', 'SPACE'), bigMicBtn()),
          row(
            btn('✂ START & END', () => voxTrimSheet(i)),
            btn('◂ SOUNDS', () => ((S.voxMore = false), voxSheet(i, 'style')))
          )
        );
      }
    } else {
      const cur = voxRole(i),
        auto = !(S.voxManual && S.voxManual[i]),
        g = pickRow(
          'vstyles',
          [['auto', 'AUTO'], ...VOX_ROLES.map(([k]) => voxRoleOf(k).slice(0, 2))],
          auto ? 'auto' : cur,
          k => {
            if (k === 'auto') {
              if (S.voxManual) S.voxManual[i] = false;
            } else {
              S.voxPlan = S.voxPlan || S.vox.map((_, j) => voxRole(j));
              S.voxPlan[i] = k;
              (S.voxManual = S.voxManual || [])[i] = true;
            }
            saveSoon();
            voxSheet(i, 'when');
          }
        );
      const R = voxRoleOf(cur);
      b.append(
        g,
        el('p', 'vlab', (auto ? 'AUTO picks ' + R[1] + ': ' : R[1] + ': ') + R[2] + '.'),
        row(btn('★ ONE-TAP PLANS', () => voxPlans(i)))
      );
    }
    b.append(row(...(v.buf ? [btn('▶ HEAR IT', play)] : []), btn('DONE', closeSheet, 'gold')));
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
      la[i] = f2i16(a[i]);
      lb[i] = f2i16(b[i]);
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
/* standard MIDI file, type 1: a tempo track plus one track per part. Drums and percussion on channel 10 with General MIDI drum notes.
   v1.750 the track names are the stem names, so the MIDI and the WAVs line up side by side in a DAW. */
const MIDI_PARTS = [
  ['drums', 'drums', 9],
  ['perc', 'perc', 9],
  ['bass', 'bass', 0],
  ['keys', 'chords', 1],
  ['chank', 'guitar', 2],
  ['lead', 'hook', 3],
  ['hstr', 'strings', 4]
];
/* v1.015 key signature for the MIDI file: sharps (+) or flats (-) of the key, and whether it is minor */
/* v1.750 chords: [time, chord index, [midi notes], name] per bar, recorded while the export played (50-sequencer.js);
   they become a 'chord guide' track, one held chord per bar, so the harmony is visible on the piano roll */
function makeMidi(ev, t0, bpm, marks, chords) {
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
      ...str('Groove'),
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
  /* the chord guide: the same chord held over consecutive bars becomes one long note per chord tone */
  if (chords && chords.length) {
    const barTk = PPQ * 4,
      runs = [];
    for (const [t, , notes] of chords) {
      const at = tk(t),
        key = notes.join(','),
        r = runs[runs.length - 1];
      if (r && r.key === key && at - r.end < barTk * 0.6) r.end = Math.max(r.end, at + barTk);
      else runs.push({ key, notes, at, end: at + barTk });
    }
    const msgs = [];
    for (const r of runs)
      for (const m of r.notes)
        msgs.push([r.at, 1, [0x90 | 5, m, 70]], [Math.max(r.at + 10, r.end - 10), 0, [0x80 | 5, m, 0]]);
    msgs.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const nm = str('chord guide'),
      d = [0, 255, 3, ...vlq(nm.length), ...nm];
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
      base = 'groove-' + stamp;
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
    const crs = S.smp.on || loopOwn() ? loopCredits() : [],
      cr = crs[0] || null,
      crp = cr
        ? el('p', 'kcredit', 'Uses a sample: ' + crs.map(creditFull).join(' · ') + (cr.radio ? '' : ' Credit the artist when you share it.'))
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

/* v0.224 DEV MODE: rating is for the maker only. Secret: tap the 'Groove 2.xxx' line in SETTINGS 7 times (or open the app with ?dev in the address) */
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
    'Groove ' +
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
      toast(isDev() ? 'Dev mode on: TODAY, PERF TEST, TAP TEST, RATE GROOVES and the ⚑ mark button' : 'Dev mode off');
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

/* v1.1 HOW IT WORKS: one topic per page, BACK / NEXT, never scrolls. The long version with pictures is manual/index.html (on the website):
   a button renamed or moved here = change both (test help_names_real_buttons) */
const MANUAL_URL = 'https://superrated.github.io/Dasco/manual/';
const HELP = [
  [
    'THE TOP ROW',
    'Always there.',
    'A and B are your two patterns, SONG turns them into a full song. The number is the tempo and the key: tap it to change them. PLAY, SAVE, and ☰ for the menu: your grooves, export, backup, settings.'
  ],
  [
    'BUILD YOUR GROOVE',
    'One card per part.',
    'Pick a style, then a card for each part: drums, chords, bass, guitar, percussion, hook and answer. Tap a card to hear it with the band. NEW CARDS deals fresh ones, SOLO plays the part alone, NONE leaves it out, LIBRARY holds every card by type, MINE is your own.'
  ],
  [
    'TWEAK A PART',
    'Tap the card again.',
    'MAIN is the sound, PATTERN is what it plays, MIX is the effects. Tap a knob and the band says what it does. Drums and percussion have no PATTERN page; the hook can have a fourth page, ARP TOP. 🎲 ANOTHER rolls a new take, SOUND ▾ swaps the instrument. PATTERN has MUTATE for happy accidents, MIX has the LFO, which makes a part move by itself.'
  ],
  [
    'WRITE YOUR OWN',
    'MINE, or ✏ WRITE.',
    'Drums have pads, the other parts have keys. Move with ‹ and ›, tap a key to put a note there. ● PLAY IN records what you play. Red keys fit the chord. On bass and hook, 🎤 HUM IT turns your humming into notes.'
  ],
  [
    'VOCALS',
    'Four per pattern, eight in a song.',
    '🎙 SING: headphones on, tap CHECK, sing a few rounds, keep the best. No headphones works too: the band stays quiet, and you sing 2 bars to clicks and a bouncing ball. FILE and DIG A VOCAL use a voice you did not sing. ✎ EDIT gives it a sound, with AUTO-TUNE from your own voice to robot.'
  ],
  [
    'SAMPLE IT',
    'A loop from somewhere else.',
    'DIG cuts a loop from a free old record, RADIO from a live station, RESAMPLE from your own groove, FILE from your phone. FLIPS deals four new versions of the loop. The makers stay in the credits.'
  ],
  [
    'PATTERN B',
    'A second groove in one song.',
    'Tap ＋B at the top. It starts from your hook, a new hook, or a copy of A, and every part can be different. Style, key and tempo stay shared. In the song you choose per tile: A or B.'
  ],
  [
    'THE SONG',
    'The tiles are your song.',
    'PACK decides the fills, builds and drops, LENGTH goes from a radio edit to a long DJ version — the minutes depend on the tempo. In ARRANGE you tap a tile, then ✎ EDIT TILE. Drag a tile to move it, hold it to copy or remove it. GROOVE MIX and SONG MIX are the same levels; SONG MIX adds who plays per tile. MASTER is the last step, for the whole song at once.'
  ],
  [
    'KEEP IT',
    'Save, export, back up.',
    'SAVE keeps everything, loop and vocals too. ☰ MY GROOVES opens it again. EXPORT gives the whole song as a zip with the WAV — the MP3 has its own button — and every part apart if you want to remix. BACKUP makes one zip of all you made.'
  ]
];
function helpSheet(i) {
  i = clamp(i || 0, 0, HELP.length - 1);
  const [h, s, p] = HELP[i];
  sheet(b => {
    b.classList.add('helpbox');
    const man = el('a', 'fbtn helpman', '📖 THE FULL MANUAL, WITH PICTURES');
    man.href = MANUAL_URL;
    man.target = '_blank';
    man.rel = 'noopener';
    b.append(
      el('h2', '', h),
      el('p', 'helphow', i + 1 + ' / ' + HELP.length),
      el('p', 'tourlead', s),
      el('p', '', p),
      man,
      row(
        btn(i ? '◂ BACK' : 'CLOSE', () => (i ? helpSheet(i - 1) : closeSheet())),
        i < HELP.length - 1 ? btn('NEXT ▸', () => helpSheet(i + 1), 'gold') : btn('DONE', closeSheet, 'gold')
      )
    );
  });
}
/* MENU: one clean list, one button beneath another (Wim: not tiles filling the screen) */
/* FLOURISHES (2026-12-23, Wim: off the tweak page, into the menu): the runs and fills at phrase ends (50b-flourish.js), per part.
   AUTO = the card and the sound world decide, ON = at most phrase ends, OFF = never */
function flourishSheet() {
  const N = { bass: 'BASS', chank: 'GUITAR', lead: 'HOOK', hstr: 'ANSWER' },
    runs = p => (S.players[p].spec || {}).runs || 0;
  sheet(b => {
    b.classList.add('setbox', 'flbox');
    b.append(el('h2', '', 'FLOURISHES'), el('p', 'chsub', 'Little runs and fills at the end of a phrase. AUTO: the card decides.'));
    for (const p of ['bass', 'chank', 'lead', 'hstr']) {
      if (!S.players[p]) continue;
      b.append(
        row(
          lab(N[p]),
          pickRow(
            'seg',
            [
              [0, 'AUTO'],
              [1, 'ON'],
              [-1, 'OFF']
            ],
            () => runs(p),
            v => {
              const P = S.players[p];
              P.spec = { ...(P.spec || {}), runs: v };
              saveSoon();
            },
            { live: true, each: x => (x.style.minHeight = '44px') }
          )
        )
      );
    }
    b.append(
      row(
        lab('BAND MOVES'),
        pickRow(
          'seg',
          [
            [true, 'ON'],
            [false, 'OFF']
          ],
          () => gmvWant,
          v => gmvSet(v),
          { live: true, each: x => (x.style.minHeight = '44px') }
        )
      ),
      el('p', 'chsub', 'Your finished groove builds over 8 bars: parts come in, the sound opens, the bass drops out.')
    );
    b.append(row(btn('DONE', closeSheet, 'gold')));
  });
}
function menuSheet() {
  sheet(b => {
    const prev = (() => {
      try {
        return localStorage.getItem('dd_prev');
      } catch (e) {
        quiet(e);
        return null;
      }
    })();
    b.classList.add('menubox');
    const dev = el('details', 'menudev');
    if (isDev())
      dev.append(
        el('summary', '', 'DEV'),
        btn('🌙 TODAY', () =>
          devOpen(() => todaySheet())
        ) /* every listening test in one queue: the new things left to hear + the rewritten basslines. Wim 2026-12-15:
             TODAY is the one listening review, used exclusively — REVIEW, LISTEN TEST, MIX LAB, COMPARE and the render
             sheets (50 LOOPS / PACK SONGS / 10 WAV / HOOK SNDS) were deleted from the menu and the code */,
        btn('PERF TEST', () => perfSheet()),
        btn('TAP TEST', () => tapTestSheet()) /* UI audit Phase 0 (2026-12-22): the delay instrument — one pad, a click through the app's own sound path, the tap/schedule/output-delay log on screen */,
        btn('🎲 RATE GROOVES', () =>
          devOpen(() => grateSheet())
        ) /* v1.871+ (Wim 2026-12-16): random-groove rating for fault hunting — a fresh deal every
             NEXT, stars + per-part flags + comment, every verdict stored with the full groove
             snapshot and the dealt cards, the log copied out as JSON for pattern mining (48c) */
      );
    b.append(
      el('h2', '', 'MENU'),
      /* UI audit Phase 5 (2026-12-21): MY GROOVES first in the menu — reopening a groove
         was 3–4 taps; it is also on the start screen now */
      btn('MY GROOVES', () => libSheet('grooves')),
      btn('＋ NEW GROOVE', () => newGrooveAsk()),
      btn('🎧 MAKE A CLIP', () => clipSheet()),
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
      btn('✨ FLOURISHES', () => flourishSheet()),
      btn('SETTINGS', () => setSheet()),
      ...(isDev() ? [dev] : []),
      btn('🐞 REPORT', () => reportSheet()),
      btn('CLOSE', closeSheet, 'menuclose')
    );
  });
}

function midiKeySig() {
  const minor = ['aeolian', 'dorian', 'phrygian', 'harmonic'].includes(S.scale || 'aeolian'),
    pc = ((S.key % 12) + 12) % 12,
    sf = KEY_SF[minor ? (pc + 3) % 12 : pc];
  return [sf & 255, minor ? 1 : 0];
}
