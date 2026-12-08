/* ---------- MANGLE: one tap = a random mangle of the clean loop. CLEAN brings it back. ---------- */
function cleanLoop() {
  if (!SMP || !SMP.mangled) return;
  const c = SMP.clean;
  smpSet(c.L.slice(), c.R.slice(), SMP.buf.sampleRate, SMP.bpm, SMP.kroot, true);
  SMP.mangled = null;
  smpStore();
  sgtSay('Back to the clean loop.');
}

/* ---------- TO VOX: 2 beats from the playhead (or beat 1) into a vocal slot ---------- */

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
