/* ---------- MANGLE: one tap = a random mangle of the clean loop. CLEAN brings it back. ---------- */
function biq(x, type, f0, q, sr) {
  const w = (2 * Math.PI * f0) / sr,
    al = Math.sin(w) / (2 * q),
    cw = Math.cos(w);
  let b0, b1, b2;
  const a0 = 1 + al,
    a1 = -2 * cw,
    a2 = 1 - al;
  if (type === 'lp') {
    b0 = (1 - cw) / 2;
    b1 = 1 - cw;
    b2 = b0;
  } else if (type === 'hp') {
    b0 = (1 + cw) / 2;
    b1 = -(1 + cw);
    b2 = b0;
  } else {
    b0 = al;
    b1 = 0;
    b2 = -al;
  }
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i],
      y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = v;
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
}
function mapSlices(L, R, order) {
  const n = L.length,
    sl = Math.floor(n / 32),
    oL = new Float32Array(n),
    oR = new Float32Array(n);
  for (let s = 0; s < 32; s++) {
    const src = order[s] * sl;
    oL.set(L.subarray(src, src + sl), s * sl);
    oR.set(R.subarray(src, src + sl), s * sl);
  }
  return [oL, oR];
}
const MANGLES = [
  [
    'STUTTER',
    (L, R) => {
      const o = [...Array(32).keys()];
      [12, 28].forEach(b => {
        for (let i = 0; i < 4; i++) o[b + i] = b;
      });
      o[30] = o[31] = 28;
      return mapSlices(L, R, o);
    }
  ],
  [
    'BEAT SHUFFLE',
    (L, R) => {
      const bt = [0, 1, 2, 3, 4, 5, 6, 7];
      for (let i = 7; i > 1; i--) {
        const j = 1 + Math.floor(Math.random() * i);
        [bt[i], bt[j]] = [bt[j], bt[i]];
      }
      return mapSlices(
        L,
        R,
        bt.flatMap(b => [0, 1, 2, 3].map(i => b * 4 + i))
      );
    }
  ],
  [
    'BACKSPIN',
    (L, R) => {
      const n = L.length,
        bl = Math.floor(n / 8);
      [3, 7].forEach(b => {
        L.subarray(b * bl, (b + 1) * bl).reverse();
        R.subarray(b * bl, (b + 1) * bl).reverse();
      });
      return [L, R];
    }
  ],
  [
    '33 RPM',
    (L, R) => {
      const n = L.length,
        oL = new Float32Array(n),
        oR = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        oL[i] = L[i >> 1];
        oR[i] = R[i >> 1];
      }
      return [oL, oR];
    }
  ],
  [
    '45 RPM',
    (L, R) => {
      const n = L.length,
        oL = new Float32Array(n),
        oR = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const j = (i * 2) % n;
        oL[i] = L[j];
        oR[i] = R[j];
      }
      return [oL, oR];
    }
  ],
  [
    'ONLY LOWS',
    (L, R, sr) => {
      [L, R].forEach(x => {
        biq(x, 'lp', 220, 0.7, sr);
        biq(x, 'lp', 220, 0.7, sr);
      });
      return [L, R];
    }
  ],
  [
    'ONLY MIDS',
    (L, R, sr) => {
      [L, R].forEach(x => {
        biq(x, 'bp', 900, 0.8, sr);
      });
      return [L, R];
    }
  ],
  [
    'ONLY HIGHS',
    (L, R, sr) => {
      [L, R].forEach(x => {
        biq(x, 'hp', 4500, 0.7, sr);
        biq(x, 'hp', 4500, 0.7, sr);
      });
      return [L, R];
    }
  ],
  [
    'TAPE STOP',
    (L, R) => {
      const n = L.length,
        st = Math.floor((n * 7) / 8),
        len = n - st,
        oL = L.slice(),
        oR = R.slice();
      let ph = st;
      for (let i = st; i < n; i++) {
        const sp = 1 - (i - st) / len;
        ph += sp;
        const j = Math.min(n - 1, Math.floor(ph));
        oL[i] = L[j] * sp;
        oR[i] = R[j] * sp;
      }
      return [oL, oR];
    }
  ],
  [
    'CRUSH',
    (L, R) => {
      const q = 16;
      [L, R].forEach(x => {
        let h = 0;
        for (let i = 0; i < x.length; i++) {
          if (i % 6 === 0) h = Math.round(x[i] * q) / q;
          x[i] = h;
        }
      });
      return [L, R];
    }
  ]
];
function mangleLoop() {
  if (!SMP) {
    sgtSay('Sample or dig something first, then mangle it.');
    return;
  }
  const sr = SMP.buf.sampleRate;
  let L = SMP.clean.L.slice(),
    R = SMP.clean.R.slice();
  const pick = [];
  let a = Math.floor(Math.random() * MANGLES.length);
  if (a === S.lastMangle) a = (a + 1) % MANGLES.length;
  pick.push(a);
  S.lastMangle = a;
  if (Math.random() < 0.35) {
    let b = Math.floor(Math.random() * MANGLES.length);
    if (b !== a) pick.push(b);
  }
  pick.forEach(i => {
    [L, R] = MANGLES[i][1](L, R, sr);
  });
  let pk = 0;
  for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  if (pk > 1e-3) {
    const g = 0.9 / pk;
    for (let i = 0; i < L.length; i++) {
      L[i] *= g;
      R[i] *= g;
    }
  }
  smpSet(L, R, sr, SMP.bpm, SMP.kroot, true);
  SMP.mangled = pick.map(i => MANGLES[i][0]).join(' + ');
  S.smp.on = true;
  if (!S.playing) start();
  smpStore();
  sgtSay('Mangled: ' + SMP.mangled + '. Tap again for another, CLEAN to undo.');
}
function cleanLoop() {
  if (!SMP || !SMP.mangled) return;
  const c = SMP.clean;
  smpSet(c.L.slice(), c.R.slice(), SMP.buf.sampleRate, SMP.bpm, SMP.kroot, true);
  SMP.mangled = null;
  smpStore();
  sgtSay('Back to the clean loop.');
}

/* ---------- TO VOX: 2 beats from the playhead (or beat 1) into a vocal slot ---------- */
function loopToVox() {
  if (!SMP) {
    sgtSay('Nothing to send yet. Sample or dig first.');
    return -1;
  }
  const b = SMP.buf,
    sr = b.sampleRate,
    sl = b.length / 32,
    s0 = S.playing && S.ui.s >= 0 ? Math.floor((S.ui.s % 32) / 4) * 4 : 0,
    n = Math.floor(sl * 8),
    st = Math.floor(Math.min(s0, 24) * sl);
  const out = ctx.createBuffer(1, n, sr),
    o = out.getChannelData(0),
    l = b.getChannelData(0),
    r = b.getChannelData(1);
  for (let i = 0; i < n; i++) o[i] = (l[st + i] + r[st + i]) * 0.5;
  const fade = Math.floor(sr * 0.006);
  for (let i = 0; i < fade; i++) {
    o[i] *= i / fade;
    o[n - 1 - i] *= i / fade;
  }
  let i = S.vox.findIndex(v => !v.buf);
  if (i < 0) {
    i = (S.voxNext || 0) % S.vox.length;
    S.voxNext = i + 1;
  }
  S.vox[i].buf = normBuf(out);
  S.vox[i].bufR = null;
  playVox(i, ctx.currentTime + 0.03);
  sgtSay('2 beats sent to vocal pad ' + (i + 1) + '. Find it on the VOCALS step.');
  return i;
}

/* ---------- CRATE: saved loops, kept in this browser ---------- */
async function loopAll() {
  try {
    const db = await smpDB();
    return await new Promise((res, rej) => {
      const st = db.transaction('crate').objectStore('crate'),
        out = [];
      const q = st.openCursor();
      q.onsuccess = () => {
        const c = q.result;
        if (c) {
          out.push({ id: c.key, ...auExpand(c.value) });
          c.continue();
        } else res(out.sort((a, b) => b.id - a.id));
      };
      q.onerror = () => rej(q.error);
    });
  } catch (e) {
    return [];
  }
}
/* v0.198: SAVE LOOP asks for a name and checks it is not taken */
function loopDefName() {
  return (
    (
      SMP.title || (SMP.src && SMP.src !== 'band' ? 'My ' + smpSrcName().toLowerCase() + ' loop' : 'My band loop')
    ).slice(0, 40) + (SMP.mangled ? ' (' + SMP.mangled.toLowerCase() + ')' : '')
  );
}
function loopNameSheet(after) {
  if (!SMP) {
    sgtSay('Nothing to save yet.');
    return;
  }
  sheet(async b => {
    const all = (await loopAll()).filter(v => v.kind !== 'vox'),
      names = all.map(v => v.name);
    const nm = el('input');
    nm.type = 'text';
    nm.maxLength = 40;
    nm.className = 'sname';
    nm.placeholder = 'Loop name';
    nm.value = freeName(loopDefName(), names);
    const ask = el('div', '');
    const go = btn(
      'SAVE LOOP',
      () =>
        nameCheck(nm.value.trim() || loopDefName(), names, ask, async (n, rep) => {
          if (rep) for (const v of all) if (v.name === n) await loopDel(v.id);
          if (await loopSave(n)) {
            closeSheet();
            after && after();
          }
        }),
      'gold'
    );
    b.append(el('h2', '', 'NAME YOUR LOOP'), nm, ask, row(go, btn('CANCEL', closeSheet)));
    setTimeout(() => {
      try {
        nm.focus();
        nm.select();
      } catch (e) {
        quiet(e);
      }
    }, 50);
  });
}
async function loopSave(name) {
  if (!SMP) {
    sgtSay('Nothing to save yet.');
    return false;
  }
  try {
    const db = await smpDB(),
      v = smpPack();
    v.name = name || loopDefName();
    v.genre = DIG ? DIG.genre : '';
    v.at = Date.now();
    v.set = smpRecipe();
    await new Promise((res, rej) => {
      const t = db.transaction('crate', 'readwrite');
      t.objectStore('crate').put(v, v.at);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
    sgtSay('Saved "' + v.name + '" to MY LOOPS.');
    try {
      refreshLoops();
    } catch (e) {
      quiet(e);
    }
    return true;
  } catch (e) {
    sgtSay('Could not save here: this browser blocks storage.');
    return false;
  }
}
async function loopDel(id) {
  setTimeout(() => {
    try {
      refreshLoops();
    } catch (e) {
      quiet(e);
    }
  }, 300);
  try {
    const db = await smpDB();
    await new Promise(res => {
      const t = db.transaction('crate', 'readwrite');
      t.objectStore('crate').delete(id);
      t.oncomplete = res;
      t.onerror = res;
    });
  } catch (e) {
    quiet(e);
  }
}
function loopLoad(v) {
  ensureAudio();
  smpUnpack(v);
  S.smpView = 'play';
  SMP.mangled = v.cL && v.name.includes('(') ? 'saved' : null;
  if (v.set) smpRecipeApply(v.set);
  S.smp.on = true;
  smpStore();
  if (!S.playing) start();
  sgtSay('Loaded: ' + v.name + (v.set ? ', with all its settings.' : '.'));
}
/* v1.0 RECIPE: a saved loop keeps every setting, so it comes back exactly as you left it */
function smpRecipe() {
  return {
    kn: JSON.parse(JSON.stringify((S.kn && S.kn.sample) || {})),
    len: S.smpLen || 32,
    start: S.smpStart || 0,
    key: S.smpKey,
    pads: SMP && SMP.pads ? SMP.pads.slice() : null,
    padPat: S.smpPadPat ? S.smpPadPat.slice() : null,
    padOn: !!S.smpPadOn,
    padKey: !!S.smpPadKey,
    dig: DIG && SMP && SMP.from === 'rec' ? { st: DIG.st, bpm: DIG.bpm, url: DIG.credit && DIG.credit.url } : null
  };
}
function smpRecipeApply(R) {
  S.kn = S.kn || {};
  S.kn.sample = JSON.parse(JSON.stringify(R.kn || {}));
  S.smpLen = R.len || 32;
  S.smpStart = R.start || 0;
  if (R.key != null) S.smpKey = R.key;
  if (R.pads && SMP) SMP.pads = R.pads.slice();
  S.smpPadPat = R.padPat ? R.padPat.slice() : null;
  S.smpPadOn = false;
  /* v1.0: chop pads are gone from the screen, so a saved pad pattern no longer takes over */ S.smpPadKey = !!R.padKey;
  try {
    smpApply();
  } catch (e) {
    quiet(e);
  }
  try {
    if (S.mode === 'walk' && WALK[S.walk.step] === 'sample') drawKnobs('sample');
  } catch (e) {
    quiet(e);
  }
}
/* ⬇ WAV: 2 bars of the loop exactly as you hear it (filter, chop, pitch, effects), recorded from the loop's own output and saved as a file */
function smpWav() {
  if (!SMP) {
    sgtSay('Nothing to save yet.');
    return;
  }
  ensureAudio();
  if (!S.playing) start();
  if (!S.smp.on) S.smp.on = true;
  smpChain();
  const sr = ctx.sampleRate,
    t0 = nextPhraseTime(SMP.bars === 4 ? 4 : 2),
    N = Math.round(smpSpan() * sr),
    node = M.smpOut;
  const done = (L, R) => {
    const i16 = a => {
      const o = new Int16Array(a.length);
      for (let i = 0; i < a.length; i++) o[i] = Math.max(-32768, Math.min(32767, Math.round(a[i] * 32767)));
      return o;
    };
    const nm =
      (SMP.title || 'loop')
        .replace(/[^a-z0-9 _-]+/gi, '')
        .trim()
        .slice(0, 32) || 'loop';
    saveFile(makeWav([i16(L)], [i16(R)], sr), 'disco-dasco-' + nm + '.wav')
      .then(() => sgtSay('Saved: ' + nm + '.wav'))
      .catch(e => sgtSay(e && e.code === 'declined' ? 'Not saved.' : 'Could not save the file here.'));
  };
  try {
    const rn = new AudioWorkletNode(ctx, 'dd-rec', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [1],
        channelCount: 2,
        channelCountMode: 'explicit',
        processorOptions: { t0, n: N }
      }),
      mute = G(0);
    node.connect(rn);
    rn.connect(mute).connect(ctx.destination);
    rn.port.onmessage = e => {
      try {
        node.disconnect(rn);
      } catch (x) {
        quiet(x);
      }
      rn.disconnect();
      done(e.data.L, e.data.R);
    };
    sgtSay('Recording 2 bars of your loop as it sounds...');
  } catch (e) {
    sgtSay('The WAV recorder needs the full app (the sound engine did not start).');
  }
}
/* loopSheet: see 57-library.js */
