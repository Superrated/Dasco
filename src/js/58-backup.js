/* ---------- v0.217 BACKUP ALL / RESTORE: one zip with every groove, card, rating, loop and vocal you saved ----------
   The zip holds backup.json (grooves, cards, ratings, the info of each loop and vocal), loops/*.wav, vocals/*.wav and CREDITS.txt.
   RESTORE adds what is in a backup zip; things you already have (same name) are kept as they are. */
const CRC_T = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(u) {
  let c = 0xffffffff;
  for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/* a plain (stored, not compressed) zip: audio does not shrink much anyway, and it opens everywhere */
function makeZip(files) {
  const enc = new TextEncoder(),
    parts = [],
    cen = [];
  let off = 0;
  const d = new Date(),
    dt =
      ((d.getFullYear() - 1980) << 25) |
      ((d.getMonth() + 1) << 21) |
      (d.getDate() << 16) |
      (d.getHours() << 11) |
      (d.getMinutes() << 5) |
      (d.getSeconds() >> 1);
  files.forEach(f => {
    const nm = enc.encode(f.name),
      data = f.data,
      crc = crc32(data),
      h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true);
    h.setUint16(8, 0, true);
    h.setUint32(10, dt, true);
    h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true);
    h.setUint32(22, data.length, true);
    h.setUint16(26, nm.length, true);
    h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), nm, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint16(10, 0, true);
    c.setUint32(12, dt, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true);
    c.setUint32(24, data.length, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + data.length;
  });
  const cs = cen.reduce((a, x) => a + x.length, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
function readZip(buf) {
  const v = new DataView(buf),
    u = new Uint8Array(buf),
    dec = new TextDecoder(),
    out = {};
  let e = u.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  let p = v.getUint32(e + 16, true);
  const n = v.getUint16(e + 10, true);
  for (let i = 0; i < n; i++) {
    const meth = v.getUint16(p + 10, true),
      size = v.getUint32(p + 20, true),
      nl = v.getUint16(p + 28, true),
      xl = v.getUint16(p + 30, true),
      cl = v.getUint16(p + 32, true),
      lo = v.getUint32(p + 42, true),
      name = dec.decode(u.subarray(p + 46, p + 46 + nl));
    const lnl = v.getUint16(lo + 26, true),
      lxl = v.getUint16(lo + 28, true),
      ds = lo + 30 + lnl + lxl;
    if (meth === 0) out[name] = u.subarray(ds, ds + size);
    p += 46 + nl + xl + cl;
  }
  return out;
}
const safeName = s =>
  String(s || 'untitled')
    .replace(/[^a-z0-9 _.-]+/gi, '')
    .trim()
    .slice(0, 40) || 'untitled';
const toI16 = a => {
  const o = new Int16Array(a.length);
  for (let i = 0; i < a.length; i++) o[i] = f2i16(a[i]);
  return o;
};
/* v1.0: the loop and vocals that live inside saved grooves go into the backup too, as small mono WAV files, and come back bit for bit */
function wavMono(q, sr) {
  const n = q.length,
    u = new Uint8Array(44 + n * 2),
    d = new DataView(u.buffer),
    W = (o, t) => {
      for (let i = 0; i < t.length; i++) u[o + i] = t.charCodeAt(i);
    };
  W(0, 'RIFF');
  d.setUint32(4, 36 + n * 2, true);
  W(8, 'WAVEfmt ');
  d.setUint32(16, 16, true);
  d.setUint16(20, 1, true);
  d.setUint16(22, 1, true);
  d.setUint32(24, sr, true);
  d.setUint32(28, sr * 2, true);
  d.setUint16(32, 2, true);
  d.setUint16(34, 16, true);
  W(36, 'data');
  d.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) d.setInt16(44 + i * 2, q[i], true);
  return u;
}
function wavRead(u) {
  try {
    const d = new DataView(u.buffer, u.byteOffset, u.byteLength),
      tag = o => String.fromCharCode(u[o], u[o + 1], u[o + 2], u[o + 3]);
    if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;
    let o = 12,
      ch = 1,
      sr = 44100,
      bits = 16;
    while (o + 8 <= u.length) {
      const id = tag(o),
        len = d.getUint32(o + 4, true);
      if (id === 'fmt ') {
        ch = d.getUint16(o + 10, true);
        sr = d.getUint32(o + 12, true);
        bits = d.getUint16(o + 22, true);
      } else if (id === 'data') {
        if (bits !== 16) return null;
        const n = Math.floor(Math.min(len, u.length - o - 8) / (2 * ch)),
          q = new Int16Array(n);
        for (let i = 0; i < n; i++) q[i] = d.getInt16(o + 8 + i * 2 * ch, true);
        return { L: q, sr };
      }
      o += 8 + len + (len & 1);
    }
    return null;
  } catch (e) {
    return null;
  }
}
/* v1.309 only = one groove's name: SHARE packs just that groove (with its loop and vocals) in the same zip format, so RESTORE on another phone adds it */
async function backupAll(only) {
  try {
    toast(only ? 'Packing "' + only + '"...' : 'Packing your backup...');
    const all = only ? [] : await loopAll(),
      files = [],
      used = new Set(),
      uniq = (dir, n) => {
        let f = dir + '/' + safeName(n),
          k = 2,
          g = f;
        while (used.has(g + '.wav')) g = f + ' ' + k++;
        used.add(g + '.wav');
        return g + '.wav';
      };
    const meta = {
        app: 'Groove',
        version: VERSION,
        date: new Date().toISOString(),
        grooves: only ? crateList().filter(x => x.name === only) : crateList(),
        cards: only
          ? { hooks: [], more: {} }
          : {
              hooks: JSON.parse(localStorage.getItem(MINE_KEY) || '[]'),
              more: JSON.parse(localStorage.getItem(MINE2_KEY) || '{}')
            },
        ratings: only ? {} : revLoad() /* v1.480 REVIEW ratings (RATE ALL's are gone) */,
        stash: only ? [] : stashAll(),
        loops: [],
        vocals: []
      },
      credits = [];
    for (const v of all) {
      const isV = v.kind === 'vox',
        file = uniq(isV ? 'vocals' : 'loops', v.name),
        wav = new Uint8Array(await makeWav([toI16(v.L)], [toI16(v.R || v.L)], v.sr).arrayBuffer());
      files.push({ name: file, data: wav });
      const m = {
        file,
        name: v.name,
        bpm: v.bpm,
        kroot: v.kroot,
        title: v.title,
        src: v.src,
        from: v.from,
        credit: v.credit || null,
        at: v.at || v.id
      };
      (isV ? meta.vocals : meta.loops).push(m);
      if (v.credit && !v.credit.file) credits.push(v.name + ': ' + creditFull(v.credit));
    }
    meta.grooveAudio = [];
    {
      const ids = new Set();
      meta.grooves.forEach(x => {
        if (x.au) {
          if (x.au.loop) ids.add(x.au.loop);
          if (x.au.loopB) ids.add(x.au.loopB);
          (x.au.vox || []).forEach(v => v && ids.add(v));
          ((x.au.voxB || {}).v || []).forEach(v => v && ids.add(v.id));
        }
      });
      for (const id of ids) {
        const rec = await auGet(id);
        if (!rec) continue;
        const q = rec.L instanceof Int16Array ? rec.L : auCompact(rec).L,
          file = 'groove-audio/' + id + '.wav',
          m = { ...rec };
        delete m.L;
        delete m.R;
        delete m.cL;
        delete m.cR;
        files.push({ name: file, data: wavMono(q, rec.sr) });
        meta.grooveAudio.push({ id, file, meta: m });
        if (rec.credit && !rec.credit.file)
          credits.push((rec.title || rec.name || 'Loop in a groove') + ': ' + creditFull(rec.credit));
      }
    }
    const enc = new TextEncoder();
    files.unshift({ name: 'backup.json', data: enc.encode(JSON.stringify(meta)) });
    files.push({
      name: 'CREDITS.txt',
      data: enc.encode(
        'Groove backup, ' +
          new Date().toLocaleString() +
          '\n\nSamples from records, with their artists and licences:\n\n' +
          (credits.length ? credits.join('\n') : '(none)') +
          '\n'
      )
    });
    const stamp = new Date().toISOString().slice(0, 10),
      name = only ? 'groove-' + safeName(only) + '.zip' : 'groove-backup-' + stamp + '.zip';
    await saveFile(makeZip(files), name);
    toastHide(); /* FIX BATCH 3: the 'Packing...' toast ends with the job, not with its start timer */
    if (only) {
      sgtSay('Shared "' + only + '" as ' + name + '. Send it on; ☰ MENU → BACKUP → RESTORE on the other phone adds it.');
      return;
    }
    sgtSay(
      'Backup saved: ' +
        name +
        '. ' +
        meta.grooves.length +
        ' grooves, ' +
        (meta.cards.hooks.filter(h => !h.del).length +
          Object.values(meta.cards.more).reduce((a, x) => a + (x || []).length, 0)) +
        ' cards, ' +
        meta.loops.length +
        ' loops, ' +
        meta.vocals.length +
        ' vocals.'
    );
  } catch (e) {
    toast(e && e.code === 'declined' ? 'Not saved' : 'Could not make the backup here');
  }
}
function restoreAll(after) {
  const f = el('input');
  f.type = 'file';
  f.accept = '.zip,application/zip';
  f.addEventListener('change', async () => {
    const file = f.files && f.files[0];
    if (!file) return;
    restoreFrom(await file.arrayBuffer(), file.name, after);
  });
  f.click();
}
async function restoreFrom(zipBuf, fname, after) {
  ensureAudio();
  const file = { name: fname || 'backup' };
  try {
    const Z = readZip(zipBuf),
      meta = JSON.parse(new TextDecoder().decode(Z['backup.json']));
    let n = 0;
    const G = crateList();
    (meta.grooves || []).forEach(g => {
      if (!G.some(x => x.name === g.name)) {
        G.push(g);
        n++;
      }
    });
    crateWrite(G);
    ((meta.cards && meta.cards.hooks) || []).forEach(H => {
      if (!H.del && !HOOK_LIB.some(x => x.own && x.n === H.n)) {
        H.own = 1;
        HOOK_LIB.push(H);
        n++;
      }
    });
    mineStore();
    Object.keys((meta.cards && meta.cards.more) || {}).forEach(p =>
      (meta.cards.more[p] || []).forEach(O => {
        MINE2[p] = MINE2[p] || [];
        if (!MINE2[p].some(x => x.n === O.n)) {
          MINE2[p].push(O);
          n++;
        }
      })
    );
    mine2Store();
    /* v1.480 REVIEW ratings come back too (old RATE ALL ratings in a backup are words, not records: left out) */
    const R = revLoad();
    Object.entries(meta.ratings || {}).forEach(([k, v]) => {
      if (R[k] == null && v && typeof v === 'object') R[k] = v;
    });
    revSave(R);
    {
      const st = stashAll();
      (meta.stash || []).forEach(x => {
        if (x && x.id && st.length < 12 && !st.some(y => y.id === x.id)) st.push(x);
      });
      lsPut(STASH_KEY, st);
    }
    const have = (await loopAll()).map(v => (v.kind || '') + v.name),
      db = await smpDB();
    for (const [list, kind] of [
      [meta.loops || [], ''],
      [meta.vocals || [], 'vox']
    ]) {
      for (const m of list) {
        if (have.includes(kind + m.name) || !Z[m.file]) continue;
        const ab = Z[m.file].slice().buffer,
          au = await ctx.decodeAudioData(ab),
          L = au.getChannelData(0).slice(),
          R2 = (au.numberOfChannels > 1 ? au.getChannelData(1) : au.getChannelData(0)).slice();
        const v = auCompact({
          name: m.name,
          L,
          R: R2,
          sr: au.sampleRate,
          bpm: m.bpm,
          kroot: m.kroot,
          title: m.title,
          src: m.src,
          from: m.from,
          credit: m.credit,
          at: Date.now() + n,
          ...(kind ? { kind } : {})
        });
        await new Promise(res => {
          const t = db.transaction('crate', 'readwrite');
          t.objectStore('crate').put(v, v.at);
          t.oncomplete = res;
          t.onerror = res;
        });
        n++;
      }
    }
    /* the audio inside grooves: back under the same id, so the grooves find it */
    for (const g of meta.grooveAudio || []) {
      if (!Z[g.file] || (await auGet(g.id))) continue;
      const wv = wavRead(Z[g.file]);
      if (!wv) continue;
      const rec = { ...(g.meta || {}), L: wv.L, sr: wv.sr, i16: 1 };
      await new Promise(res => {
        const t = db.transaction('audio', 'readwrite');
        t.objectStore('audio').put(rec, g.id);
        t.oncomplete = res;
        t.onerror = res;
      });
      n++;
    }
    try {
      refreshLoops();
    } catch (e) {
      quiet(e);
    }
    sgtSay('Restored ' + n + ' things from ' + file.name + '. What you already had stayed as it was.');
    after && after();
  } catch (e) {
    sgtSay('That file is not a Groove backup (or it is damaged).');
  }
}

/* ---------- v1.0 EXPORT ALL: mix + one WAV per layer (stems) + MIDI + info, in one zip, from one pass ----------
   Every layer is tapped at the same moment, so all files have the same length and line up in any music program. */
function crc32Up(c, u) {
  c = c ^ 0xffffffff;
  for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
/* a zip from parts that are already Blobs (with their size and crc), so nothing big is held as one array */
function makeZipParts(files) {
  const enc = new TextEncoder(),
    parts = [],
    cen = [];
  let off = 0;
  const d = new Date(),
    dt =
      ((d.getFullYear() - 1980) << 25) |
      ((d.getMonth() + 1) << 21) |
      (d.getDate() << 16) |
      (d.getHours() << 11) |
      (d.getMinutes() << 5) |
      (d.getSeconds() >> 1);
  files.forEach(f => {
    const nm = enc.encode(f.name),
      h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true);
    h.setUint32(10, dt, true);
    h.setUint32(14, f.crc, true);
    h.setUint32(18, f.size, true);
    h.setUint32(22, f.size, true);
    h.setUint16(26, nm.length, true);
    parts.push(new Uint8Array(h.buffer), nm, f.blob);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint32(12, dt, true);
    c.setUint32(16, f.crc, true);
    c.setUint32(20, f.size, true);
    c.setUint32(24, f.size, true);
    c.setUint16(28, nm.length, true);
    c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), nm);
    off += 30 + nm.length + f.size;
  });
  const cs = cen.reduce((a, x) => a + x.length, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
function fileOf(name, u8) {
  return { name, blob: new Blob([u8]), size: u8.length, crc: crc32(u8) };
}
/* a stem: exactly N frames, so the WAV header is known up front and the zip checksum runs along while recording.
   v1.750 DAW HANDOVER: the export passes opt {bits:24, acid, outSr:48000} — 24-bit WAV at a fixed 48 kHz with an
   ACID chunk (tempo, beat count, root key) inside, so Ableton Live warps it and FL Studio stretches it onto the
   grid on import with no setup. No opt = the old 16-bit file (the dev renders in 48-review.js read the raw chunks). */
function stemTap(node, t0, sr, N, opt) {
  const bits = opt && opt.bits ? opt.bits : 16,
    outSr = opt && opt.outSr ? opt.outSr : sr,
    acid = opt && opt.acid ? opt.acid : null,
    fb = bits === 24 ? 6 : 4 /* bytes per stereo frame */,
    outN = Math.round((N * outSr) / sr),
    dataN = outN * fb,
    hLen = acid ? 76 : 44,
    h = new DataView(new ArrayBuffer(hLen)),
    w = (o, s) => {
      for (let i = 0; i < s.length; i++) h.setUint8(o + i, s.charCodeAt(i));
    };
  w(0, 'RIFF');
  h.setUint32(4, hLen - 8 + dataN, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  h.setUint32(16, 16, true);
  h.setUint16(20, 1, true);
  h.setUint16(22, 2, true);
  h.setUint32(24, outSr, true);
  h.setUint32(28, outSr * fb, true);
  h.setUint16(32, fb, true);
  h.setUint16(34, bits, true);
  let doff = 36;
  if (acid) {
    /* the ACID chunk as libsndfile/ACID define it: flags (root set + stretch + the Acidizer high-root bit),
       root note 60..71, 0x8000, 0, beats, meter 4/4 (denominator first), tempo as a float */
    w(36, 'acid');
    h.setUint32(40, 24, true);
    h.setUint32(44, 0x02 | 0x04 | 0x10, true);
    h.setUint16(48, acid.root, true);
    h.setUint16(50, 0x8000, true);
    h.setFloat32(52, 0, true);
    h.setUint32(56, acid.beats, true);
    h.setUint16(60, 4, true);
    h.setUint16(62, 4, true);
    h.setFloat32(64, acid.bpm, true);
    doff = 68;
  }
  w(doff, 'data');
  h.setUint32(doff + 4, dataN, true);
  const hu = new Uint8Array(h.buffer),
    st = { chunks: [hu], crc: crc32Up(0, hu), size: hLen, pk: 0, sq: 0, nn: 0 };
  const rn = new AudioWorkletNode(ctx, 'dd-tap', {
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
  /* the real-time fallback records at the phone's own rate: a small streaming resampler (linear, carried phase)
     still writes 48 kHz, so every export has the same rate whatever phone it came from */
  const rs = outSr !== sr ? { step: sr / outSr, pos: 0, base: 0, l: 0, r: 0, done: 0 } : null;
  const emit = (L, R, n) => {
    if (!n) return;
    let u;
    if (bits === 24) {
      u = new Uint8Array(n * 6);
      for (let i = 0; i < n; i++) {
        for (let c = 0; c < 2; c++) {
          const v = c ? R[i] : L[i],
            a = Math.abs(v);
          if (a > st.pk) st.pk = a;
          st.sq += v * v;
          st.nn++;
          let x = Math.round(Math.max(-1, Math.min(0.9999999, v)) * 8388607),
            o = i * 6 + c * 3;
          if (x < 0) x += 16777216;
          u[o] = x & 255;
          u[o + 1] = (x >> 8) & 255;
          u[o + 2] = (x >> 16) & 255;
        }
      }
    } else {
      const o = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) {
        const a = Math.abs(L[i]),
          c = Math.abs(R[i]);
        if (a > st.pk) st.pk = a;
        if (c > st.pk) st.pk = c;
        st.sq += L[i] * L[i] + R[i] * R[i];
        st.nn += 2;
        o[2 * i] = f2i16(L[i]);
        o[2 * i + 1] = f2i16(R[i]);
      }
      u = new Uint8Array(o.buffer);
    }
    st.crc = crc32Up(st.crc, u);
    st.chunks.push(new Blob([u]));
    st.size += u.length;
  };
  st.end = new Promise(res => {
    rn.port.onmessage = e => {
      if (e.data.end) {
        try {
          node.disconnect(rn);
        } catch (x) {
          quiet(x);
        }
        rn.disconnect();
        res();
        return;
      }
      const L = e.data.L,
        R = e.data.R;
      if (!rs) {
        emit(L, R, L.length);
        return;
      }
      const oL = [],
        oR = [];
      while (rs.done < outN) {
        const i = Math.floor(rs.pos - rs.base);
        if (i >= L.length - 1) break;
        const f = rs.pos - rs.base - i,
          aL = i < 0 ? rs.l : L[i],
          aR = i < 0 ? rs.r : R[i];
        oL.push(aL + (L[i + 1] - aL) * f);
        oR.push(aR + (R[i + 1] - aR) * f);
        rs.pos += rs.step;
        rs.done++;
      }
      rs.l = L[L.length - 1];
      rs.r = R[R.length - 1];
      rs.base += L.length;
      emit(oL, oR, oL.length);
    };
  });
  st.stop = () => rn.port.postMessage('stop');
  st.file = name => {
    if (st.size < hLen + dataN) {
      const pad = new Uint8Array(hLen + dataN - st.size);
      st.crc = crc32Up(st.crc, pad);
      st.chunks.push(new Blob([pad]));
      st.size = hLen + dataN;
    }
    return { name, blob: new Blob(st.chunks), size: st.size, crc: st.crc };
  };
  return st;
}
/* v1.750 the ACID tag every export WAV carries: the tempo, the musical beat count (a song's reverb tail is not
   music) and the root key, so Live warps and FL Studio stretches the file onto the grid by themselves */
function expAcid(kind, len) {
  const music = kind === 'song' ? len - 2.5 : len;
  return { bpm: S.bpm, beats: Math.max(1, Math.round((music * S.bpm) / 60)), root: 60 + (((S.key % 12) + 12) % 12) };
}
/* v1.750 the name every file in the pack shares: the groove's name, its tempo and its key */
function expPrefix() {
  const base = safeName(S.loopName || '') || 'groove',
    key = keyLabel().replace(/\s+/g, '').replace('#', 's');
  return base + '-' + S.bpm + 'bpm-' + key;
}
const xmlEsc = x =>
  String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* v1.750 a Reaper project for the pack: plain text, one track per stem at time 0, the song's tempo,
   the sections as markers, and the mix on its own muted track as the reference */
function makeRpp(o) {
  let gid = 0;
  const guid = () => {
    gid++;
    const h = n =>
      Math.floor(Math.random() * 16 ** n)
        .toString(16)
        .padStart(n, '0')
        .toUpperCase();
    return '{' + h(8) + '-' + h(4) + '-4' + h(3) + '-A' + h(3) + '-' + h(12) + '-' + gid + '}';
  };
  const L = [
    '<REAPER_PROJECT 0.1 "7.40" 0',
    '  RECORD_PATH ""',
    '  SAMPLERATE 48000 0 0',
    '  TEMPO ' + o.bpm + ' 4 4',
    '  PLAYRATE 1 0 0.25 4'
  ];
  o.marks.forEach(([pos, name], i) => {
    L.push(
      '  MARKER ' + (i + 1) + ' ' + pos.toFixed(6) + ' "' + String(name).replace(/"/g, "'") + '" 0 0 B ' + guid() + ' 0'
    );
  });
  for (const t of o.tracks) {
    const g = guid();
    L.push(
      '  <TRACK ' + g,
      '    NAME ' + t.name,
      '    PEAKCOL 16576',
      '    BEATBASE 1',
      '    AUTOMODE 0',
      '    VOLPAN 1 0 -1 -1 1',
      '    MUTESOLO ' + (t.mute ? 1 : 0) + ' 0 0',
      '    IPHASE 1',
      '    TRACKID ' + g,
      '    MAINSEND 1 0',
      '    <ITEM',
      '      POSITION 0',
      '      SNAPOFFS 0',
      '      LENGTH ' + o.len.toFixed(6),
      '      LOOP 0',
      '      ALLTAKES 0',
      '      FADEIN 0 0 0 0 0 0 0',
      '      FADEOUT 0 0 0 0 0 0 0',
      '      MUTE 0 0',
      '      IGUID ' + guid(),
      '      IID 1',
      '      NAME ' + t.name,
      '      VOLPAN 1 0 1 -1',
      '      SOFFS 0',
      '      PLAYRATE 1 1 0 -1 0 0.0025',
      '      CHANMODE 0',
      '      GUID ' + guid(),
      '      <SOURCE WAVE',
      '        FILE "' + t.file + '"',
      '      >',
      '    >',
      '  >'
    );
  }
  L.push('>');
  return L.join('\n') + '\n';
}
/* v1.750 an Ableton Live set for the pack: gzipped XML in Live 11's shape — one audio track per WAV, a clip at
   bar 1 with two warp markers (the ACID tempo says the same thing), the tempo on the master track and the
   sections as locators. Live does not document the format, so the file is only shipped after it has checked
   itself (see makeAlsFile), and the README says it was not opened in Live. */
function makeAlsXml(o) {
  let id = 0;
  const nid = () => id++;
  const beats = o.beats.toFixed(3),
    secs = o.len.toFixed(6);
  const clip = (t, cid) =>
    '<AudioClip Id="' +
    cid +
    '" Time="0">' +
    '<LomId Value="0"/><LomIdView Value="0"/>' +
    '<CurrentStart Value="0"/><CurrentEnd Value="' +
    beats +
    '"/>' +
    '<Loop><LoopStart Value="0"/><LoopEnd Value="' +
    beats +
    '"/><StartRelative Value="0"/><LoopOn Value="false"/>' +
    '<OutMarker Value="' +
    beats +
    '"/><HiddenLoopStart Value="0"/><HiddenLoopEnd Value="' +
    beats +
    '"/></Loop>' +
    '<Name Value="' +
    xmlEsc(t.name) +
    '"/><Annotation Value=""/><Color Value="0"/>' +
    '<LaunchMode Value="0"/><LaunchQuantisation Value="0"/>' +
    '<TimeSelection><AnchorTime Value="0"/><OtherTime Value="0"/></TimeSelection>' +
    '<Legato Value="false"/><Ram Value="false"/><Groove Value=""/><Disabled Value="false"/><VelocityAmount Value="0"/>' +
    '<FollowInfo><FollowActionA Value="0"/><FollowActionB Value="0"/><IsLinked Value="true"/><LinkState Value="0"/>' +
    '<FollowTime Value="4"/><IsJumpGate Value="false"/><JumpOffsetA Value="0"/><JumpOffsetB Value="0"/></FollowInfo>' +
    '<Grid><FixedNumerator Value="1"/><FixedDenominator Value="16"/><GridIntervalPixel Value="20"/><Ntoles Value="2"/><SnapToGrid Value="true"/><Fixed Value="false"/></Grid>' +
    '<Freeze Value="false"/><IsWarped Value="true"/><TakeId Value="1"/>' +
    '<SampleRef><FileRef><RelativePathType Value="3"/><RelativePath Value="' +
    xmlEsc(t.file) +
    '"/>' +
    '<Type Value="1"/><LivePackName Value=""/><LivePackId Value=""/>' +
    '<OriginalFileSize Value="' +
    t.size +
    '"/><OriginalCrc Value="' +
    t.crc +
    '"/></FileRef>' +
    '<LastModDate Value="0"/><SourceId Value="0"/><SampleUsageHint Value="0"/>' +
    '<DefaultDuration Value="' +
    Math.round(o.len * 48000) +
    '"/><DefaultSampleRate Value="48000"/>' +
    '<SamplesCount Value="' +
    Math.round(o.len * 48000) +
    '"/></SampleRef>' +
    '<SlicingStyle Value="0"/>' +
    '<WarpProperties><WarpMode Value="0"/><GranulationResolution Value="0"/><TransientResolution Value="0"/>' +
    '<TransientLoopMode Value="0"/><TransientEnvelope Value="100"/><ComplexProFormants Value="100"/><ComplexProEnvelope Value="128"/></WarpProperties>' +
    '<WarpMarkers><WarpMarker Id="0" SecTime="0" BeatTime="0"/>' +
    '<WarpMarker Id="1" SecTime="' +
    secs +
    '" BeatTime="' +
    beats +
    '"/></WarpMarkers>' +
    '<SavedPlayingOffset Value="0"/>' +
    '<TransientSettings><Onsets><UserOnsets/></Onsets><Mode Value="0"/><Divisions Value="0"/></TransientSettings>' +
    '</AudioClip>';
  const track = t =>
    '<AudioTrack Id="' +
    nid() +
    '" Selected="false">' +
    '<LomId Value="0"/><LomIdView Value="0"/>' +
    '<Name><EffectiveName Value="' +
    xmlEsc(t.name) +
    '"/><UserName Value=""/><Annotation Value=""/><MemorizedFirstClipName Value=""/></Name>' +
    '<Color Value="0"/><AutomationLanes/><AutomationEnvelopes/><TrackGroupId Value="-1"/><TrackUnfolded Value="true"/>' +
    '<DevicesListWrapper LomId="0"/><ClipIdsListWrapper LomId="0"/>' +
    '<ViewStateMainWindowVisibility Value="true"/><ViewStateSessionMixerHeight Value="0"/><ViewStateArrangerTrackHeight Value="52"/>' +
    '<DeviceChain><AutomationLanes/><AutomationEnvelopes/>' +
    '<Mixer><LomId Value="0"/><LomIdView Value="0"/>' +
    '<On><LomId Value="0"/><ModulationSourceCount Value="0"/><ParametersListWrapper LomId="0"/></On>' +
    '<ModulationTargets/><IsPanEnabled Value="true"/>' +
    '<Volume><LomId Value="0"/><Manual Value="1"/><ModulationTarget Id="' +
    nid() +
    '"/><AutomationTarget Id="' +
    nid() +
    '"/></Volume>' +
    '<Pan><LomId Value="0"/><Manual Value="0.5"/><ModulationTarget Id="' +
    nid() +
    '"/><AutomationTarget Id="' +
    nid() +
    '"/></Pan>' +
    '<Sends/></Mixer>' +
    '<AudioToAudioDeviceChain><LomId Value="0"/><LomIdView Value="0"/><Devices/><SignalSplitters/>' +
    '<MainSequencer><LomId Value="0"/><LomIdView Value="0"/>' +
    '<On><LomId Value="0"/><ModulationSourceCount Value="0"/><ParametersListWrapper LomId="0"/></On>' +
    '<NonModulationTargetSpecification Value="0"/>' +
    '<ClipSlotList>' +
    Array.from(
      { length: 8 },
      () =>
        '<ClipSlot Id="' +
        nid() +
        '"><LomId Value="0"/><HasStopButton Value="true"/><NeedRefreeze Value="true"/></ClipSlot>'
    ).join('') +
    '</ClipSlotList>' +
    '<Sample><LomId Value="0"/><LomIdView Value="0"/><ArrangerAutomation><Events>' +
    clip(t, nid()) +
    '</Events><UnknownComponentsWithoutArguments/></ArrangerAutomation></Sample>' +
    '<SequencerNavigator><LomId Value="0"/><LomIdView Value="0"/><ClientTime Value="0"/><ClientOffset Value="0"/>' +
    '<PixelsPerBeat Value="100"/><MinPixelsPerBeat Value="1"/><MaxPixelsPerBeat Value="1000"/></SequencerNavigator>' +
    '</MainSequencer>' +
    '<FreezeSequencer><LomId Value="0"/><LomIdView Value="0"/><Sample/></FreezeSequencer>' +
    '<PostProcessFreezeSequencer><LomId Value="0"/><LomIdView Value="0"/><Sample/></PostProcessFreezeSequencer>' +
    '</AudioToAudioDeviceChain></DeviceChain></AudioTrack>';
  const locs = o.marks
    .map(
      ([bt, name], i) =>
        '<Locator Id="' +
        nid() +
        '"><LomId Value="0"/><Time Value="' +
        bt.toFixed(3) +
        '"/>' +
        '<Name Value="' +
        xmlEsc(name) +
        '"/><Annotation Value=""/><IsSongStart Value="' +
        (i === 0 ? 'true' : 'false') +
        '"/></Locator>'
    )
    .join('');
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<Ableton MajorVersion="5" MinorVersion="11.0_433" SchemaChangeCount="3" Creator="Groove" Revision="">' +
    '<LiveSet><NextPointeeId Value="' +
    (id + 100) +
    '"/><OverwriteProtectionNumber Value="1"/>' +
    '<LomId Value="0"/><LomIdView Value="0"/>' +
    '<Tracks>' +
    o.tracks.map(track).join('') +
    '</Tracks>' +
    '<MasterTrack><LomId Value="0"/><LomIdView Value="0"/>' +
    '<Name><EffectiveName Value="Master"/><UserName Value=""/><Annotation Value=""/><MemorizedFirstClipName Value=""/></Name>' +
    '<Color Value="0"/><AutomationLanes/><AutomationEnvelopes/><TrackGroupId Value="-1"/><TrackUnfolded Value="true"/>' +
    '<DevicesListWrapper LomId="0"/><ClipIdsListWrapper LomId="0"/>' +
    '<DeviceChain><AutomationLanes/><AutomationEnvelopes/>' +
    '<Mixer><LomId Value="0"/><LomIdView Value="0"/>' +
    '<On><LomId Value="0"/><ModulationSourceCount Value="0"/><ParametersListWrapper LomId="0"/></On>' +
    '<ModulationTargets/><IsPanEnabled Value="true"/>' +
    '<Tempo><LomId Value="0"/><Manual Value="' +
    o.bpm +
    '"/><ModulationTarget Id="' +
    nid() +
    '"/><AutomationTarget Id="' +
    nid() +
    '"/></Tempo>' +
    '<TimeSignature><TimeSignatures><RemoteableTimeSignature Id="' +
    nid() +
    '">' +
    '<LomId Value="0"/><LomIdView Value="0"/><Numerator Value="4"/><Denominator Value="4"/><EditorNumerator Value="4"/><EditorDenominator Value="4"/>' +
    '</RemoteableTimeSignature></TimeSignatures></TimeSignature>' +
    '<Volume><LomId Value="0"/><Manual Value="1"/><ModulationTarget Id="' +
    nid() +
    '"/><AutomationTarget Id="' +
    nid() +
    '"/></Volume>' +
    '<Pan><LomId Value="0"/><Manual Value="0.5"/><ModulationTarget Id="' +
    nid() +
    '"/><AutomationTarget Id="' +
    nid() +
    '"/></Pan>' +
    '<Sends/></Mixer>' +
    '<AudioToAudioDeviceChain><LomId Value="0"/><LomIdView Value="0"/><Devices/><SignalSplitters/></AudioToAudioDeviceChain>' +
    '</DeviceChain></MasterTrack>' +
    '<PreHearTrack><LomId Value="0"/><LomIdView Value="0"/>' +
    '<Name><EffectiveName Value="Click"/><UserName Value=""/><Annotation Value=""/><MemorizedFirstClipName Value=""/></Name>' +
    '<Color Value="0"/><DeviceChain><Mixer><LomId Value="0"/><LomIdView Value="0"/></Mixer></DeviceChain></PreHearTrack>' +
    '<Locators><Locators>' +
    locs +
    '</Locators><PointsListWrapper LomId="0"/></Locators>' +
    '<Scenes><Scene Id="' +
    nid() +
    '">' +
    '<Name><EffectiveName Value="Scene 1"/><UserName Value=""/><Annotation Value=""/><MemorizedFirstClipName Value=""/></Name>' +
    '<Color Value="0"/><ClipSlotsListWrapper LomId="0"/>' +
    '<Tempo><IsTempoEnabled Value="false"/><Manual Value="' +
    o.bpm +
    '"/></Tempo>' +
    '<TimeSignature><IsTimeSigEnabled Value="false"/></TimeSignature>' +
    '<FollowInfo><FollowActionA Value="0"/><FollowActionB Value="0"/><IsLinked Value="true"/><LinkState Value="0"/>' +
    '<FollowTime Value="4"/><IsJumpGate Value="false"/><JumpOffsetA Value="0"/><JumpOffsetB Value="0"/></FollowInfo>' +
    '</Scene></Scenes>' +
    '<GroovePool><Grooves/></GroovePool>' +
    '<MasterColor Value="0"/>' +
    '<GlobalQuantisation Value="4"/><GlobalGrooveAmount Value="0"/>' +
    '</LiveSet></Ableton>'
  );
}
/* the .als only joins the pack when it passes its own check: it gunzips back, the XML parses, the tempo and the
   locators are in it, and every clip's file is one of the pack's own files. Anything else: no .als at all. */
async function makeAlsFile(o, fileNames) {
  try {
    if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return null;
    const xml = makeAlsXml(o),
      gz = await new Response(new Blob([xml]).stream().pipeThrough(new CompressionStream('gzip'))).blob(),
      back = await new Response(gz.stream().pipeThrough(new DecompressionStream('gzip'))).text();
    if (back !== xml) return null;
    const doc = new DOMParser().parseFromString(back, 'text/xml');
    if (!doc.querySelector('Ableton') || doc.querySelector('parsererror')) return null;
    const tempo = doc.querySelector('MasterTrack Tempo Manual');
    if (!tempo || Math.abs(parseFloat(tempo.getAttribute('Value')) - o.bpm) > 0.01) return null;
    if (doc.querySelectorAll('Locator').length !== o.marks.length) return null;
    const refs = [...doc.querySelectorAll('SampleRef FileRef RelativePath')].map(e => e.getAttribute('Value'));
    if (refs.length !== o.tracks.length || refs.some(r => !fileNames.has(r))) return null;
    return fileOf(o.name, new Uint8Array(await gz.arrayBuffer()));
  } catch (e) {
    quiet(e);
    return null;
  }
}
let EXPA = null;
/* v1.750 the mix's loudness, measured once while the pack is built (info.txt) and reused on the result sheet */
let EXP_LOUD = null;
let EXP_GAIN = 0; /* the dB the mix moved to its level (58e-loud.js) */
/* v1.751 whole-song stems are opt-in (set by the ask sheet below): a song pack is mix-only unless STEMS
   is on, because 9 WAVs of a whole song run to about 150 MB a minute. The 8-bar loop always has its stems. */
let EXP_STEMS = false;
function exportAllAsk() {
  const L = songSecs(),
    m = Math.floor(L / 60) + ':' + String(Math.round(L % 60)).padStart(2, '0'),
    b8 = (8 * 4 * 60) / S.bpm,
    mb = Math.max(1, Math.round((L * 48000 * 6) / 1048576));
  let songStems = false;
  const size = el('p', 'minehint'),
    sizeSay = () => (size.textContent = songStems ? 'Ten extra files, one per part. About ' + mb * 11 + ' MB.' : 'Only the finished song. About ' + mb + ' MB.'),
    lvSay = el('p', 'minehint', expLevel()[3]);
  sizeSay();
  sheet(b => {
    b.classList.add('smallbox', 'expbox');
    b.append(
      el('h2', '', 'EXPORT'),
      el('p', '', 'You get the song in studio quality, plus an MP3 to share.'),
      el('div', 'chgrp', 'HOW LOUD'),
      pickRow(
        'seg',
        EXP_LEVELS.map(l => [l[0], l[1]]),
        () => EXP_LEVEL,
        k => {
          expLevelSet(k);
          lvSay.textContent = expLevel()[3];
        },
        { live: true }
      ),
      lvSay,
      el('div', 'chgrp', 'SEPARATE PARTS'),
      pickRow(
        'seg',
        [
          [false, 'NO'],
          [true, 'YES, TO REMIX']
        ],
        () => songStems,
        k => {
          songStems = k;
          sizeSay();
        },
        { live: true }
      ),
      size,
      btn(
        '⬇ WHOLE SONG · ' + m,
        () => {
          EXP_STEMS = songStems;
          closeSheet();
          exportAllGo('song');
        },
        'gold'
      ),
      btn('⬇ 8-BAR LOOP, ALL PARTS · ' + Math.round(b8) + ' s', () => {
        closeSheet();
        exportAllGo('loop');
      }),
      (() => {
        const d = el('details', 'expdet'),
          sm = el('summary', '', 'ⓘ WHAT IS IN THE FILE');
        d.append(
          sm,
          el(
            'p',
            '',
            'One zip with the mix (WAV, 48 kHz / 24-bit), the notes as MIDI, a ready project for Ableton Live and Reaper, tabs and a lead sheet.'
          )
        );
        return d;
      })(),
      row(btn('CANCEL', closeSheet))
    );
  });
}
/* the stems are recorded: write the MIDI, the project files and the info file, zip it all and offer it.
   v1.750 DAW HANDOVER: one pack per export, named after the groove, its tempo and its key. Every WAV is
   48 kHz / 24-bit with its tempo inside (ACID), the stems cover the whole song (not only the loop), the MIDI
   carries the sections and a chord guide, and the pack opens as a project in Ableton Live (.als, checked by
   makeAlsFile) and Reaper (.rpp) — or by dragging the stems in, in Live, FL Studio or any other DAW.
   v1.751 a whole-song pack only carries stems when the ask sheet's STEMS was on (EXP_STEMS): with mix-only
   taps the project files are built on the mix as the single track (unmuted — it is the whole project then),
   so they never point at files the pack does not hold. The wording follows what is actually in the pack. */
let EXP_PACK_STEMS = true;
let EXP_TABS = null; /* v1.781 the last pack's tab stats {notes, revoiced, dropped}, for the covering test */
let EXP_SCORE = null; /* v1.795 the last pack's lead sheet stats {notes, snapped, cut, dropped, chords, parts} */
async function exportPack(taps, t0, len, kind) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const ev = MREC ? MREC.ev.filter(e => e[1] < t0 + len) : [],
    marks = MREC && MREC.marks ? MREC.marks.filter(m => m[0] < t0 + len - 0.5) : [],
    chords = MREC && MREC.chords ? MREC.chords.filter(c => c[0] < t0 + len) : [];
  MREC = null;
  const mid = new Uint8Array(await makeMidi(ev, t0, S.bpm, marks, chords).arrayBuffer()),
    barLen = (60 / S.bpm) * 4,
    bars = Math.round(len / barLen),
    P = expPrefix(),
    enc = new TextEncoder();
  /* the sections with the chords that sound in each (consecutive repeats folded away) */
  const progOf = (a, b) => {
    const out = [];
    for (const [t, , , nm] of chords) if (t >= a && t < b && out[out.length - 1] !== nm) out.push(nm);
    return out;
  };
  let secList = '';
  if (marks.length) {
    secList =
      '\n\nSections and chords:\n' +
      marks
        .map(([t, n], i) => {
          const b0 = 1 + Math.round((t - t0) / barLen),
            b1 = i + 1 < marks.length ? Math.round((marks[i + 1][0] - t0) / barLen) : bars,
            pr = progOf(t, i + 1 < marks.length ? marks[i + 1][0] : t0 + len);
          return 'bar ' + b0 + '-' + b1 + ' ' + n + (pr.length ? ': ' + pr.join(', ') : '');
        })
        .join('\n');
  } else if (chords.length) {
    const pr = progOf(t0, t0 + len);
    if (pr.length) secList = '\n\nChords: ' + pr.join(', ');
  }
  let lufsLine = '';
  const hasStems = taps.length > 1;
  EXP_PACK_STEMS = hasStems;
  const files = taps.map(([n, t]) => t.file(n === 'mix' ? P + '-mix.wav' : 'stems/' + P + '-' + n + '.wav'));
  /* the LUFS lane's measurement (v1.749), read once here so info.txt can carry it; the result sheet reuses it */
  EXP_LOUD = null;
  EXP_GAIN = 0;
  try {
    const ld = await loudOfBlob(files[0].blob, 48000);
    if (ld && ld.pk > 0) {
      EXP_LOUD = ld;
      /* HOW LOUD: the mix goes to the level picked on the sheet (58e-loud.js) */
      const lv = expLevel(),
        lm = await loudMake(files[0].blob, ld, lv[2], kind !== 'song');
      if (lm) {
        Object.assign(files[0], { blob: lm.blob, size: lm.blob.size, crc: lm.crc });
        EXP_LOUD = lm.ld;
        EXP_GAIN = lm.g;
      }
      lufsLine =
        '\nMix level: ' +
        lv[1] +
        ' (' +
        (isFinite(EXP_LOUD.lufs) ? EXP_LOUD.lufs.toFixed(1) + ' LUFS' : 'under -70 LUFS') +
        ', true peak ' +
        (20 * Math.log10(Math.max(EXP_LOUD.tp, 1e-6))).toFixed(1) +
        ' dBTP)';
    }
  } catch (e) {
    quiet(e);
  }
  /* v1.781 the bass + guitar tabs (58b-tabs.js): an addition to the pack, never a
     dependency — if they fail, the pack still ships without them */
  let tabs = null;
  try {
    tabs = makeTabs(ev, chords, marks, t0, bars, barLen, kind);
  } catch (e) {
    quiet(e);
  }
  EXP_TABS = tabs ? tabs.stats : null;
  /* v1.795 the lead sheet (58c-score.js): the hook + bass + chord symbols as MusicXML — like the
     tabs, an addition that never blocks the pack */
  let score = null;
  try {
    score = makeLeadSheet(ev, chords, marks, t0, bars, barLen, kind);
  } catch (e) {
    quiet(e);
  }
  EXP_SCORE = score ? score.stats : null;
  const info =
    'Groove ' +
    VERSION +
    ' export\n' +
    new Date().toLocaleString() +
    '\n\nTempo: ' +
    S.bpm +
    ' BPM\nKey: ' +
    keyLabel() +
    '\nPack: ' +
    (curPack() ? curPack().n : 'none') +
    '\nLength: ' +
    (kind === 'song' ? (FORMS.find(x => x[0] === formOf()) || ['', ''])[1] : '8-bar loop') +
    ' (' +
    bars +
    ' bars, ' +
    Math.round(len) +
    ' s)\n' +
    'Files: 48 kHz / 24-bit WAV, tempo and key inside every WAV (ACID).' +
    lufsLine +
    (hasStems
      ? '\n\nAll WAV files start at the same moment: drop them in at bar 1 and they line up.\n' +
        'The stems are the dry parts. effects.wav is the reverb and the echo on their own: lay it under the stems and you are close to the mix.\nThe pumping and the final level are only on the mix.\n'
      : '\n\nThis pack has no stems: the mix only. Export the whole song with STEMS on for a WAV per part (a much bigger pack).\n') +
    P +
    '.mid holds the tempo, the key, a marker at every section and a chord guide track.' +
    (tabs ? ' tabs.pdf prints the bass and guitar parts as tablature (tabs.txt is the same as plain text).' : '') +
    (score ? ' ' + P + '-leadsheet.musicxml is the hook and bass as a score with the chord symbols (open it in MuseScore, Dorico, Sibelius or Logic).' : '') +
    secList +
    '\n' +
    loopCredits().map(c => '\nSample: ' + creditFull(c) + '\n').join('');
  const wavInfo = {};
  taps.forEach(([n], i) => {
    wavInfo[n] = { file: files[i].name, size: files[i].size, crc: files[i].crc };
  });
  const tracks = taps.map(([n]) => ({ name: n, ...wavInfo[n] }));
  files.push(
    fileOf(
      P + '.rpp',
      enc.encode(
        makeRpp({
          bpm: S.bpm,
          len,
          tracks: tracks.map(t => ({ ...t, mute: hasStems && t.name === 'mix' ? 1 : 0 })),
          marks: marks.map(([t, n]) => [t - t0, n])
        })
      )
    )
  );
  const als = await makeAlsFile(
    {
      name: P + '.als',
      bpm: S.bpm,
      len,
      beats: (len * S.bpm) / 60,
      tracks,
      marks: marks.map(([t, n]) => [((t - t0) * S.bpm) / 60, n])
    },
    new Set(files.map(f => f.name))
  );
  if (als) files.push(als);
  files.push(fileOf(P + '.mid', mid), fileOf('info.txt', enc.encode(info)));
  if (tabs) files.push(fileOf('tabs.pdf', tabs.pdf), fileOf('tabs.txt', enc.encode(tabs.txt)));
  if (score) files.push(fileOf(P + '-leadsheet.musicxml', enc.encode(score.xml)));
  const readme =
    'Groove export — ' +
    P +
    '\n' +
    'Tempo ' +
    S.bpm +
    ' BPM · Key ' +
    keyLabel() +
    ' · ' +
    bars +
    ' bars · 48 kHz / 24-bit WAV\n\n' +
    'ABLETON LIVE\n' +
    (als
      ? 'Open ' +
        P +
        '.als (keep it in this folder, next to the WAVs it points at): ' +
        (hasStems ? 'the stems sit' : 'the mix sits') +
        ' at bar 1, ' +
        'the tempo is set and the sections are locators. The .als was generated and checked by the app, but not ' +
        'opened in Live itself — if Live complains, use the drag-in below instead.\n'
      : '') +
    'Or set Live to ' +
    S.bpm +
    ' BPM and drag the WAVs in: every WAV carries its tempo inside it, ' +
    'so Live warps them onto the grid by itself.\n\n' +
    'FL STUDIO\n' +
    'Set the project tempo to ' +
    S.bpm +
    ' BPM and drag ' +
    (hasStems ? 'the stems from stems/' : 'the mix WAV') +
    ' onto the playlist at bar 1: ' +
    'every WAV carries its tempo, so FL stretches them to the grid. Import ' +
    P +
    '.mid for the notes, ' +
    'the section markers and the chord guide track.\n\n' +
    'REAPER AND EVERY OTHER DAW\n' +
    (hasStems
      ? P +
        '.rpp opens the whole thing in Reaper (stems placed, tempo set, sections as markers, the mix on a ' +
        'muted track as the reference). Or drag the stems + the MIDI into your DAW at ' +
        S.bpm +
        ' BPM — ' +
        'everything starts at the same moment, so it all lines up at bar 1.\n\n' +
        'The stems are the dry parts; the effects stem holds the reverb and the echo on their own. The pumping and ' +
        'the final level are only on the mix. '
      : P +
        '.rpp opens the mix in Reaper (at bar 1, tempo set, sections as markers). Or drag the mix + ' +
        'the MIDI into your DAW at ' +
        S.bpm +
        ' BPM.\n\n' +
        'No stems in this pack: the project files hold the mix. Export the whole song with STEMS on ' +
        'if you want a WAV per part to remix. ') +
    (tabs
      ? 'PLAY IT YOURSELF\n' +
        'tabs.pdf prints the bass and guitar parts as tablature — one part per page, easy on ink — ' +
        'and tabs.txt holds the same tabs as plain text. The fingering is worked out for a real bass ' +
        'and guitar in standard tuning; where the synth plays a voicing no guitar can reach, that ' +
        'note sits an octave lower in the tab.\n\n'
      : '') +
    (score
      ? 'READ IT AS A SCORE\n' +
        P +
        '-leadsheet.musicxml is a lead sheet: the hook on top with the chord symbols over it, the bass ' +
        'line below, the tempo, the key and the section names. Open it in MuseScore (free), Dorico, ' +
        'Sibelius, Finale or Logic to read, print or edit it. The notes sit on the 16th grid; the swing ' +
        'and the human feel are in the audio and the MIDI.\n\n'
      : '') +
    P +
    '-mix.wav is the finished mix.\n';
  files.push(fileOf('README.txt', enc.encode(readme)));
  const name = P + '.zip',
    zip = makeZipParts(files);
  $('#bRec').textContent = '● REC SONG';
  $('#bRec').hidden = true;
  const mx = taps[0][1];
  exportDone(zip, name, files[0], mx.nn ? { pk: EXP_LOUD ? EXP_LOUD.pk : mx.pk, rms: Math.sqrt(mx.sq / mx.nn) * Math.pow(10, EXP_GAIN / 20) } : null, P + '-mix.wav');
}
/* ---------- v1.777 VOCAL PACKAGE: the send-it-to-a-singer handoff, built on the same render as the DAW pack ----------
   One zip that sends the hook out to be sung — by a singer (MIDI + lyrics in, a dry vocal back), with the
   player's own takes riding along (the takes/ lane). Contents: the backing (the groove
   mix), the hook stem as the melody guide, every stem, the groove MIDI (HOOK track = the melody, chord guide
   included), LYRICS.txt with the line saved on each pad, the pad takes as plain WAV, and a README that says what
   to send back and how it lands on a pad again. Fast render only: the real-time path packs DAW zips, not this. */
function vocalPackAsk() {
  const mb = Math.max(1, Math.round((((8 * 4 * 60) / S.bpm) * 48000 * 6 * 10) / 1048576));
  sheet(b => {
    b.classList.add('smallbox');
    b.append(
      el('h2', '', '📦 VOCAL PACKAGE'),
      /* UI audit Phase 4: two lines up front; the per-file list sits behind ⓘ DETAILS */
      el('p', '', 'One zip to send the hook out to be sung — by a singer, or by you.'),
      el('p', '', 'In the zip: the backing, the hook guide, the MIDI, the lyrics and your takes.'),
      (() => {
        const d = el('details', 'expdet'),
          sm = el('summary', '', 'ⓘ DETAILS');
        d.append(
          sm,
          el('p', '', '· BACKING.wav — the whole groove to sing over'),
          el('p', '', '· GUIDE-hook.wav — the hook melody on its own, to copy'),
          el('p', '', '· the groove as MIDI — the HOOK track is the melody, chords included'),
          el('p', '', '· LYRICS.txt — the line on each pad, part by part'),
          el('p', '', '· your own takes as WAV — your voice, exactly as you recorded it')
        );
        return d;
      })(),
      el('p', 'minehint', 'It renders the groove (8 bars) and packs the stems too: about ' + mb + ' MB.'),
      btn(
        '⬇ MAKE THE PACKAGE',
        () => {
          closeSheet();
          exportVoxPack();
        },
        'gold'
      ),
      row(btn('CANCEL', closeSheet))
    );
  });
}
async function exportVoxPack() {
  if (OFFBUSY || EXPA) {
    sgtSay('An export is already running — one moment.');
    return;
  }
  if (!window.OfflineAudioContext) {
    sgtSay('This phone cannot render the package. The DAW export still works.');
    return;
  }
  sgtSay('Rendering your vocal package…');
  let R = null;
  try {
    R = await exportFast('voxpack');
  } catch (e) {
    quiet(e);
  }
  if (!R || !R.taps || !R.taps.length) {
    sgtSay('The package render did not work here. Nothing was changed.');
    return;
  }
  const t0 = MREC ? MREC.t0 : 0,
    len = R.len,
    ev = MREC ? MREC.ev.filter(e => e[1] < t0 + len) : [],
    marks = MREC && MREC.marks ? MREC.marks.filter(m => m[0] < t0 + len - 0.5) : [],
    chords = MREC && MREC.chords ? MREC.chords.filter(c => c[0] < t0 + len) : [];
  MREC = null;
  const P = expPrefix(),
    enc = new TextEncoder(),
    bars = Math.round(len / ((60 / S.bpm) * 4)),
    byName = {};
  R.taps.forEach(([n, t]) => (byName[n] = t));
  const files = [],
    backing = byName.mix.file(P + '-BACKING.wav');
  /* the booth's REFERENCE take leads the package (Wim, 2026-12-16): the performance the
     singer learns the song from — its WAV first, then guide, stems and takes as before */
  const refPad = S.vox.findIndex(v => v.ref && v.buf);
  if (refPad >= 0) {
    const v = S.vox[refPad];
    files.push(fileOf(P + '-REFERENCE.wav', wavMono(toI16(v.buf.getChannelData(0)), v.buf.sampleRate)));
  }
  files.push(backing);
  if (byName.hook) files.push(byName.hook.file(P + '-GUIDE-hook.wav'));
  R.taps.forEach(([n, t]) => {
    if (n !== 'mix') files.push(t.file('stems/' + P + '-' + n + '.wav'));
  });
  voxAll().forEach((v, i) => {
    if (!v.buf || (i >= S.vox.length && S.vox.some(q => q.buf === v.buf))) return; /* pattern B's too, the same recording once */
    const nm = 'TAKE-' + (i + 1) + '-' + String(v.name || 'VOCAL').replace(/[^a-z0-9]+/gi, '-');
    files.push(fileOf('takes/' + nm + '.wav', wavMono(toI16(v.buf.getChannelData(0)), v.buf.sampleRate)));
  });
  const mid = new Uint8Array(await makeMidi(ev, t0, S.bpm, marks, chords).arrayBuffer());
  files.push(fileOf(P + '.mid', mid));
  const prog = [];
  for (const [t, , , nm] of chords) if (t >= t0 && t < t0 + len && prog[prog.length - 1] !== nm) prog.push(nm);
  const roleName = i => ({ hook: 'LEAD', answer: 'ANSWER', drop: 'CHANT', break: 'SPOKEN', intro: 'INTRO', every: 'EXTRA' })[voxRole(i)] || 'EXTRA';
  let lyr =
    'GROOVE — LYRICS FOR THE SINGER\n' +
    P +
    '\nTempo ' +
    S.bpm +
    ' BPM · Key ' +
    keyLabel() +
    ' · ' +
    bars +
    ' bars (the groove, looped)\n' +
    (prog.length ? 'Chords: ' + prog.join(', ') + '\n' : '') +
    '\nSing the LEAD on the GUIDE-hook melody (the HOOK track in the MIDI file). The ANSWER replies to the lead, in the gaps just after it. The CHANT is shouted on the beat where the groove peaks; the SPOKEN part is said, not sung, where the band drops out.\n';
  S.vox.forEach((v, i) => {
    lyr += '\n' + roleName(i) + ' (pad ' + (i + 1) + (v.name ? ', take “' + v.name + '”' : '') + '):\n' + (v.line ? '“' + v.line + '”' : '(no line saved on this pad — write yours here)') + '\n';
  });
  if (!S.vox.some(v => v.buf)) lyr += '\nNo takes are recorded yet: every part above is open. Sing them from the GUIDE melody.\n';
  files.push(fileOf('LYRICS.txt', enc.encode(lyr)));
  const readme =
    'Groove — VOCAL PACKAGE\n' +
    P +
    '\nTempo ' +
    S.bpm +
    ' BPM · Key ' +
    keyLabel() +
    ' · ' +
    bars +
    ' bars · WAV 48 kHz / 24-bit (your own takes keep the rate they were recorded at)\n\n' +
    'WHAT THIS IS\n' +
    'A groove packed to be sung by a real voice. Two ways to use it:\n' +
    (refPad >= 0
      ? '\n' +
        P +
        '-REFERENCE.wav is THE REFERENCE take — the booth take the song was kept by. Learn the melody, the phrasing and the pocket from it; the GUIDE below is only the card it was sung against.\n'
      : '') +
    '\n' +
    'LANE 1 — SEND IT TO A SINGER\n' +
    'Import ' +
    P +
    '.mid: the HOOK track is the melody; the other tracks are the band, and the chord guide shows the harmony.\n' +
    'The words are in LYRICS.txt, one part per pad (LEAD / ANSWER / CHANT / SPOKEN).\n' +
    'GUIDE-hook.wav is the melody as audio, to learn it by ear. BACKING.wav is the groove to sing over.\n' +
    'Sing each part on its own track.\n\n' +
    'LANE 2 — YOUR OWN VOICE\n' +
    'takes/ holds your recorded takes as plain WAV, exactly as you sang them — ready for your DAW, or to send along so a singer hears how you sang it.\n' +
    'A take is exactly as you recorded it, pitch and all: nothing is tuned or fixed, so if the pitch is far off, Lane 1 gives the cleaner result.\n\n' +
    'WHAT TO SEND BACK\n' +
    'One DRY WAV per part (no reverb, no echo), the full length of the backing, starting exactly at bar 1 — the same start as BACKING.wav.\n' +
    '48 kHz / 24-bit if you can; a clean 44.1 kHz file works too.\n\n' +
    'PUT IT IN THE SONG\n' +
    'In Groove, open the VOCALS step, tap a free pad, then GET and load the file. Set the pad role to the part (LEAD / ANSWER / CHANT / SPOKEN) and it plays inside the arrangement.\n\n' +
    'stems/ holds every part of the groove as its own WAV: mute the hook stem when the real vocal goes on top.\n';
  files.push(fileOf('README.txt', enc.encode(readme)));
  const zip = makeZipParts(files);
  exportDone(zip, P + '-vocal-package.zip', backing, null, P + '-BACKING.wav');
}
/* ---------- v1.001 FAST EXPORT: the song is rendered on an offline copy of the sound engine, as fast as the phone can (usually several times faster than real time).
   The same sequencer plans the notes; the render pauses every 0.12 s of song time so the planning always stays ahead. If anything fails, the real-time export takes over. ---------- */
let OFFBUSY = false,
  OFFSTOP = false;
const waitFor = (f, ms) =>
  new Promise(r => {
    const t0 = performance.now(),
      k = () => {
        if (f() || performance.now() - t0 > ms) r(!!f());
        else setTimeout(k, 30);
      };
    k();
  });
async function exportFast(kind, clip) {
  if (!window.OfflineAudioContext || !window.AudioWorkletNode) throw new Error('no offline audio');
  ensureAudio();
  if (rec) stopRec();
  S.barLoop = null; /* an export is the whole pattern, never the bar a writer loops */
  if (S.playing) stop();
  /* v1.482 'clip': a window of the song (clipWindow), from song position clip.pos, clip.pre seconds of lead-in, then clip.len */
  if (kind === 'song' || kind === 'clip') {
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    const F = songOrder();
    S.auto = true;
    S.songPos = 0;
    S.blk = F[0];
    S.visit = 0;
    S.plan = blockPlan(F[0], 0);
    S.pbar = 0;
    S.qBlk = null;
    S.live = {};
    if (clip) {
      S.jumpPos = clip.pos;
      S.visits = {};
      for (let j = 0; j <= clip.pos; j++) S.visits[F[j]] = (S.visits[F[j]] || 0) + 1;
    }
    refresh();
  }
  voxAll().forEach(v => v.buf && voxTn(v) >= 90 && ['tune', 'hook'].includes(v.fx) && voxRobot(v));
  await Promise.all(voxAll().map(choirWarm)); /* v1.830 the choir's voices are rendered before the take is */
  /* v1.750 an export always renders at 48 kHz, whatever the phone's own rate is, so a DAW always gets the same files */
  const sr = 48000,
    len = clip ? clip.len : (kind === 'song' ? songSecs() : ((kind === 'devhook' ? 4 : 8) * 4 * 60) / S.bpm) + (kind === 'song' ? 2.5 : 0),
    NF = Math.round(len * sr),
    /* v1.205 FASTER EXPORT: the render pauses every 0.5 s of song (was 0.12 s) to plan the next notes; each pause costs a round trip,
       so four times fewer pauses. The planner plans 0.95 s ahead while exporting, so nothing comes late */
    STEP = 0.5,
    wall0 = performance.now();
  let ok = false,
    taps = null;
  /* v1.132 SEAMLESS LOOPS: an 8-bar loop is rendered after 8 bars of lead-in, so it starts with the reverb and echo tails the loop
     itself leaves behind and clicks no more when a DAW loops it (it used to start from silence and end mid-tail) */
  /* v1.205 the lead-in only needs to cover the longest tail (hall, plate, echo): 4 bars (one turn of the pattern, 7-8 s) instead of 8,
     so a loop export renders a quarter less and still starts on bar 1 of the pattern */
  const pre = clip ? clip.pre : kind === 'song' || kind === 'devhook' ? 0 : Math.min(len, (4 * 4 * 60) / S.bpm),
    t0 = 0.08 + pre; /* start() puts beat one 0.08 s in (50-sequencer.js); 0.05 made every file begin 30 ms before the beat */
  OFFBUSY = true;
  OFFSTOP = false;
  let halted = null;
  const haltP = new Promise(r => {
    halted = r;
  });
  expBar(0, true);
  $('#bRec').hidden = true;
  sgtSay(
    kind === 'clip'
      ? 'Cutting your clip: the build into the drop.'
      : kind === 'song'
        ? 'Rendering the whole song' + (EXP_STEMS ? ' with stems' : '') + '. This goes faster than playing it.'
        : 'Rendering 8 bars with stems...'
  );
  try {
    /* v1.312 an export always renders with the full engine, whatever the phone plays live (LIGHT and LIGHTEST are for live playing only) */
    exportFast.light = S.light;
    S.light = false;
    /* swap the live engine for an offline one */ try {
      dropMI();
    } catch (e) {
      quiet(e);
    }
    try {
      ctx.close();
    } catch (e) {
      quiet(e);
    }
    ctx = null;
    for (const k in M) delete M[k];
    OFFCTX = new OfflineAudioContext(2, Math.ceil((pre + len + 0.3) * sr), sr);
    ensureAudio();
    if (!S.light && !(await waitFor(() => MI, 5000))) throw new Error('engine not ready');
    if (S.light) {
      const src = document.getElementById('mi-src').textContent;
      await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([src], { type: 'application/javascript' })));
    }
    if (!S.light) await waitFor(() => M.tpl, 1500);
    await new Promise(r => setTimeout(r, 250));
    exportFast.endT = kind === 'song' ? t0 + songSecs() : 0;
    start();
    if (clip) {
      const F = songOrder();
      S.plan = blockPlan(F[clip.pos], S.visits[F[clip.pos]] - 1);
    }
    /* v1.751 stems: the loop always, a song only with STEMS on (EXP_STEMS); anything else is mix-only */
    const wantStems = kind === 'loop' || kind === 'voxpack' || (kind === 'song' && EXP_STEMS),
      src = (
        !wantStems
          ? [['mix', M.out]]
          : [
              ['mix', M.out],
              ...PL.map(p => [
                {
                  drums: 'drums',
                  perc: 'perc',
                  bass: 'bass',
                  chank: 'guitar',
                  keys: 'chords',
                  lead: 'hook',
                  hstr: 'strings'
                }[p],
                M.post[p]
              ]),
              ['vocals', M.vox],
              ['effects', fxStem()],
              ...(loopAny() ? [['loop', M.smpOut]] : [])
            ]
      ).filter(x => x[1]);
    const mg = masterGainWant(); /* not M.master.gain.value: the offline engine's ramp has not run yet */
    taps = src.map(([n, node]) => {
      if (n !== 'mix') {
        const g = G(mg);
        node.connect(g);
        node = g;
      }
      /* v1.132 loops: a 1.5 ms fade at both ends, so the seam is click-free whatever phase the waves are in */
      if (clip) {
        const fg = G(0);
        node.connect(fg);
        fg.gain.setValueAtTime(0, t0);
        fg.gain.linearRampToValueAtTime(1, t0 + 0.01);
        fg.gain.setValueAtTime(1, t0 + len - 1.5);
        fg.gain.linearRampToValueAtTime(0, t0 + len);
        node = fg;
      } else if (pre) {
        const fg = G(0),
          e = 0.0015;
        node.connect(fg);
        fg.gain.setValueAtTime(0, t0);
        fg.gain.linearRampToValueAtTime(1, t0 + e);
        fg.gain.setValueAtTime(1, t0 + len - e);
        fg.gain.linearRampToValueAtTime(0, t0 + len);
        node = fg;
      }
      return [n, stemTap(node, t0, sr, NF, { bits: 24, acid: expAcid(kind, len) })];
    });
    MREC = { t0, ev: [] };
    for (let t = STEP; t < pre + len + 0.25; t += STEP) {
      const tt = t;
      OFFCTX.suspend(tt)
        .then(() => {
          if (OFFSTOP) {
            halted();
            return;
          }
          try {
            clockTick();
          } catch (e) {
            quiet(e);
          }
          expBar(Math.min(1, tt / (pre + len)), true);
          OFFCTX.resume();
        })
        .catch(() => {});
    }
    clockTick();
    await Promise.race([OFFCTX.startRendering(), haltP]);
    if (OFFSTOP) throw new Error('stopped');
    taps.forEach(([, t]) => t.stop());
    await Promise.race([Promise.all(taps.map(([, t]) => t.end)), new Promise(r => setTimeout(r, 4000))]);
    ok = taps[0][1].size > NF * 3;
  } catch (e) {
    ok = false;
  }
  /* back to the live engine, whatever happened */
  exportFast.endT = 0;
  if (exportFast.light != null) S.light = exportFast.light;
  exportFast.light = null;
  const evKeep = MREC;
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
  try {
    ensureAudio();
  } catch (e) {
    quiet(e);
  }
  OFFBUSY = false;
  if (OFFSTOP) {
    MREC = null;
    expBar(null);
    sgtSay('Export stopped.');
    return;
  }
  if (!ok) {
    MREC = null;
    expBar(null);
    throw new Error('fast render failed');
  }
  if (clip || kind === 'devloop' || kind === 'devhook' || kind === 'voxpack') { /* v1.506 dev WAV grooves: hand the mix tap back instead of packing a zip; voxpack (v1.777) hands the stems back to the vocal package builder */
    expBar(null); /* v1.507 the rendering overlay covered the sheet, so the SAVE ZIP button was unreachable */
    $('#bRec').hidden = false;
    MREC = null;
    return { taps, len };
  }
  MREC = evKeep;
  exportFast.last = { song: len, took: (performance.now() - wall0) / 1000 };
  sgtSay('Rendered ' + Math.round(len) + ' seconds of music in ' + Math.round(exportFast.last.took) + '. Packing...');
  await exportPack(taps, t0, len, kind);
}
function exportAllGo(kind) {
  if (EXPA || OFFBUSY) return;
  if (S.fastExport !== false && window.OfflineAudioContext) {
    exportFast(kind).catch(() => {
      sgtSay('The fast render did not work here. Recording it in real time instead.');
      exportSlow(kind);
    });
    return;
  }
  exportSlow(kind);
}
function exportSlow(kind) {
  ensureAudio();
  if (EXPA) return;
  if (rec) stopRec();
  if (S.playing) stop();
  if (kind === 'song') {
    S.mode = 'track';
    try {
      buildBlocks();
    } catch (e) {
      quiet(e);
    }
    const F = songOrder();
    S.auto = true;
    S.songPos = 0;
    S.blk = F[0];
    S.visit = 0;
    S.plan = blockPlan(F[0], 0);
    S.pbar = 0;
    S.qBlk = null;
    S.live = {};
    refresh();
  }
  const len = (kind === 'song' ? songSecs() : (8 * 4 * 60) / S.bpm) + (kind === 'song' ? 2.5 : 0),
    sr = ctx.sampleRate;
  start();
  setTimeout(() => {
    const t0 = ctx.currentTime + 0.05,
      /* v1.751 same stems rule as the fast render: the loop always, a song only with STEMS on */
      wantStems = kind === 'loop' || (kind === 'song' && EXP_STEMS),
      src = (
        !wantStems
          ? [['mix', M.out]]
          : [
              ['mix', M.out],
              ...PL.map(p => [
                {
                  drums: 'drums',
                  perc: 'perc',
                  bass: 'bass',
                  chank: 'guitar',
                  keys: 'chords',
                  lead: 'hook',
                  hstr: 'strings'
                }[p],
                M.post[p]
              ]),
              ['vocals', M.vox],
              ['effects', fxStem()],
              ...(loopAny() ? [['loop', M.smpOut]] : [])
            ]
      ).filter(x => x[1]);
    /* stems are tapped before the master volume: give them the same volume so they don't clip and add up like the mix */ const mg =
        masterGainWant(),
      NF = Math.round(len * sr),
      taps = src.map(([n, node]) => {
        if (n !== 'mix') {
          const g = G(mg);
          node.connect(g);
          node = g;
        }
        return [n, stemTap(node, t0, sr, NF, { bits: 24, acid: expAcid(kind, len), outSr: 48000 })];
      });
    MREC = { t0, ev: [] };
    EXPA = { t0, len, taps, kind };
    const tick = async () => {
      if (!EXPA) return;
      const done = ctx.currentTime - t0,
        left = Math.max(0, len - done);
      expBar(Math.min(1, done / len));
      $('#bRec').hidden = S.mode !== 'track';
      $('#bRec').textContent = '■ ' + Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
      if (done < len) {
        setTimeout(tick, 500);
        return;
      }
      EXPA = null;
      taps.forEach(([, t]) => t.stop());
      stop();
      sgtSay('Packing your export...');
      await Promise.all(taps.map(([, t]) => t.end));
      await exportPack(taps, t0, len, kind);
    };
    tick();
  }, 80);
  sgtSay(
    kind === 'song'
      ? 'Exporting the whole song' + (EXP_STEMS ? ' with stems' : '') + '. Hands off, enjoy the show!'
      : 'Exporting 8 bars with stems...'
  );
}
/* can this browser hand over such a file? Asked before a SHARE button is shown, not after minutes of rendering (test drive 4) */
function canShareFile(name, type) {
  try {
    return !!(navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(8)], name, { type })] }));
  } catch (e) {
    quiet(e);
    return false;
  }
}
/* after the export: SAVE the zip, SHARE it (the phone's share menu), or share just the mix */
/* v1.0: a progress bar across the top of the screen while an export records */
function expBar(f, full) {
  let b = $('#expbar');
  if (f == null) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = el('div', '');
    b.id = 'expbar';
    b.append(el('i', ''), el('span', ''));
    document.body.append(b);
  }
  b.firstChild.style.width = (f * 100).toFixed(1) + '%';
  b.lastChild.textContent =
    (full ? 'RENDERING ' : 'EXPORTING ') + Math.round(f * 100) + '%' + (full ? ' · TAP TO STOP' : '');
  /* the fast render covers the screen (the live sound engine is away for a moment); a tap stops it */ if (
    full &&
    !b.classList.contains('full')
  ) {
    b.classList.add('full');
    b.addEventListener('click', () => {
      OFFSTOP = true;
    });
  }
}
/* v1.749 LOUDNESS: the finished mix is measured once, from the WAV bytes that go into the zip — BS.1770 integrated
   loudness (K-weighting, 400 ms blocks, absolute + relative gating) and true peak (4x windowed-sinc oversampling,
   analysis only). It only reads; nothing in the sound changes. Verified against ffmpeg ebur128 before shipping:
   LUFS within 0.1 on sines, pink noise, gated material and real Dasco exports at 44.1 and 48 kHz, true peak
   within 0.1 dB on music (on a full-scale fs/4 sine it reads the reconstructed peak, where ffmpeg's own TP
   filter overshoots by ~0.6 dB). */
function loudK(sr) {
  /* the two K-weighting biquads (DeMan design, as in libebur128), for any sample rate */
  const shelf = (f0, G, Q) => {
    const K = Math.tan((Math.PI * f0) / sr),
      Vh = Math.pow(10, G / 20),
      Vb = Math.pow(Vh, 0.4996667741545416),
      a0 = 1 + K / Q + K * K;
    return {
      b: [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0],
      a1: (2 * (K * K - 1)) / a0,
      a2: (1 - K / Q + K * K) / a0
    };
  };
  const hp = (f0, Q) => {
    const K = Math.tan((Math.PI * f0) / sr),
      a0 = 1 + K / Q + K * K;
    return { b: [1 / a0, -2 / a0, 1 / a0], a1: (2 * (K * K - 1)) / a0, a2: (1 - K / Q + K * K) / a0 };
  };
  return [shelf(1681.9744509555319, 3.999843853973347, 0.7071752369554193), hp(38.13547087602409, 0.5003270373238773)];
}
function loudNew(sr) {
  const [pre, rlb] = loudK(sr),
    taps = [];
  for (let p = 1; p < 4; p++) {
    const ph = p / 4,
      row = [];
    for (let m = -7; m <= 8; m++) {
      const t = m - ph,
        w = 0.42 - 0.5 * Math.cos((2 * Math.PI * (t + 8)) / 16) + 0.08 * Math.cos((4 * Math.PI * (t + 8)) / 16);
      row.push((t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)) * w);
    }
    taps.push(row);
  }
  return {
    sr,
    pre,
    rlb,
    taps,
    f: [
      { z1: 0, z2: 0, z3: 0, z4: 0 },
      { z1: 0, z2: 0, z3: 0, z4: 0 }
    ],
    hopLen: Math.round(sr * 0.1),
    hopN: 0,
    hopSum: 0,
    hops: [],
    totSum: 0,
    totN: 0,
    pk: 0,
    tp: 0,
    pend: [new Float32Array(0), new Float32Array(0)]
  };
}
function loudFilt(S, ch, x) {
  const f = S.f[ch],
    p = S.pre,
    r = S.rlb;
  let y = p.b[0] * x + f.z1;
  f.z1 = p.b[1] * x - p.a1 * y + f.z2;
  f.z2 = p.b[2] * x - p.a2 * y;
  const o = y;
  y = r.b[0] * o + f.z3;
  f.z3 = r.b[1] * o - r.a1 * y + f.z4;
  f.z4 = r.b[2] * o - r.a2 * y;
  return y;
}
function loudPeak(S, ch, A) {
  /* inter-sample peaks: only intervals near the running peak can beat it, so only those get the 16-tap kernel */
  const prev = S.pend[ch],
    n = prev.length + A.length,
    buf = new Float32Array(n);
  buf.set(prev);
  buf.set(A, prev.length);
  const trig = S.tp * 0.75;
  for (let i = 7; i + 8 < n; i++) {
    if (Math.max(Math.abs(buf[i]), Math.abs(buf[i + 1]), Math.abs(buf[i - 1]), Math.abs(buf[i + 2])) <= trig) continue;
    for (let p = 0; p < 3; p++) {
      const row = S.taps[p];
      let v = 0;
      for (let m = 0; m < 16; m++) v += row[m] * buf[i - 7 + m];
      if (Math.abs(v) > S.tp) S.tp = Math.abs(v);
    }
  }
  S.pend[ch] = buf.slice(Math.max(0, n - 15));
}
function loudPush(S, L, R) {
  for (let i = 0; i < L.length; i++) {
    const a = Math.abs(L[i]),
      b = Math.abs(R[i]);
    if (a > S.pk) S.pk = a;
    if (b > S.pk) S.pk = b;
    const yl = loudFilt(S, 0, L[i]),
      yr = loudFilt(S, 1, R[i]);
    S.hopSum += yl * yl + yr * yr;
    S.totSum += yl * yl + yr * yr;
    S.totN++;
    if (++S.hopN >= S.hopLen) {
      S.hops.push(S.hopSum / S.hopN);
      S.hopSum = 0;
      S.hopN = 0;
    }
  }
  if (S.pk > S.tp) S.tp = S.pk;
  loudPeak(S, 0, L);
  loudPeak(S, 1, R);
}
function loudDone(S) {
  let blocks = [];
  if (S.hops.length >= 4) {
    for (let j = 0; j + 3 < S.hops.length; j++)
      blocks.push((S.hops[j] + S.hops[j + 1] + S.hops[j + 2] + S.hops[j + 3]) / 4);
  } else if (S.totN > 0) blocks = [S.totSum / S.totN];
  const L = z => -0.691 + 10 * Math.log10(z),
    abs = blocks.filter(z => z > 0 && L(z) > -70);
  let lufs = -Infinity;
  if (abs.length) {
    const pre = abs.reduce((a, z) => a + z, 0) / abs.length,
      fin = abs.filter(z => L(z) > L(pre) - 10);
    if (fin.length) lufs = L(fin.reduce((a, z) => a + z, 0) / fin.length);
  }
  return { lufs, tp: S.tp, pk: S.pk };
}
/* read the mix WAV in slices, so a long song never blocks the UI. v1.750: the header is parsed instead of
   assumed — an export WAV is 48 kHz / 24-bit with an ACID chunk since the DAW handover; older 16-bit files
   (the stemTap format this was written for) read exactly as before */
async function loudOfBlob(blob, sr) {
  if (!blob || blob.size < 46) return null;
  const hd = new Uint8Array(await blob.slice(0, 512).arrayBuffer()),
    hv = new DataView(hd.buffer, hd.byteOffset, hd.byteLength);
  let off = 12,
    doff = 44,
    bits = 16,
    rate = sr;
  while (off + 8 <= hd.length) {
    const id = String.fromCharCode(hd[off], hd[off + 1], hd[off + 2], hd[off + 3]),
      sz = hv.getUint32(off + 4, true);
    if (id === 'fmt ') {
      bits = hv.getUint16(off + 22, true);
      rate = hv.getUint32(off + 12, true);
    }
    if (id === 'data') {
      doff = off + 8;
      break;
    }
    off += 8 + sz + (sz % 2);
  }
  const S = loudNew(rate),
    fb = bits === 24 ? 6 : 4,
    SL = (1 << 18) - ((1 << 18) % fb);
  for (let o = doff; o < blob.size; o += SL) {
    const ab = await blob.slice(o, o + SL).arrayBuffer(),
      n = (ab.byteLength / fb) | 0,
      L = new Float32Array(n),
      R = new Float32Array(n);
    if (bits === 24) {
      const u = new Uint8Array(ab);
      for (let i = 0; i < n; i++)
        for (let c = 0; c < 2; c++) {
          const b = (i * 2 + c) * 3;
          let v = u[b] | (u[b + 1] << 8) | (u[b + 2] << 16);
          if (v > 8388607) v -= 16777216;
          (c ? R : L)[i] = v / 8388608;
        }
    } else {
      const d = new Int16Array(ab);
      for (let i = 0; i < n; i++) {
        L[i] = d[2 * i] / 32768;
        R[i] = d[2 * i + 1] / 32768;
      }
    }
    loudPush(S, L, R);
    await new Promise(r => setTimeout(r, 0));
  }
  return loudDone(S);
}
function exportDone(zip, name, mix, lv, mixName) {
  expBar(null);
  sheet(b => {
    const msg = el(
      'p',
      '',
      'Ready: ' +
        name +
        ' (' +
        (zip.size / 1048576).toFixed(1) +
        ' MB). It holds the mix, ' +
        (EXP_PACK_STEMS ? 'a stems folder, ' : 'no stems (export with STEMS on for a WAV per part), ') +
        'the MIDI, project files for Live and Reaper, and a README that walks it into your DAW.'
    );
    /* v1.001 SOUND CHECK: the mix was measured while it was recorded */ const dB = x =>
        (20 * Math.log10(Math.max(x, 1e-6))).toFixed(1),
      chk = lv
        ? el(
            'p',
            'minehint',
            'Sound check: loudest peak ' +
              dB(lv.pk) +
              ' dB, average level ' +
              dB(lv.rms) +
              ' dB. ' +
              (lv.pk >= 0.999
                ? 'It CLIPS: lower the loudest part in SONG MIX.'
                : lv.rms < 0.1
                  ? 'On the quiet side: the parts may be turned down a lot.'
                  : lv.rms > 0.45
                    ? 'Very loud and dense: it may sound squashed.'
                    : 'Healthy level, no clipping.')
          )
        : null;
    /* v1.749 LOUDNESS: measured from the mix WAV itself, in the background; the line fills in when it is done */
    const ld = el('p', 'minehint', 'LOUDNESS: MEASURING...');
    /* v1.750 exportPack already measured this mix for info.txt (EXP_LOUD); measure here only when it did not */
    (EXP_LOUD ? Promise.resolve(EXP_LOUD) : loudOfBlob(mix.blob, 48000))
      .then(r => {
        if (!r || !ld.isConnected) return;
        const f1 = x => x.toFixed(1).replace('-', '−');
        ld.textContent =
          r.pk <= 0
            ? 'LOUDNESS: SILENCE'
            : 'LOUDNESS ' +
              (isFinite(r.lufs) ? f1(r.lufs) : '< −70') +
              ' LUFS · PEAK ' +
              f1(20 * Math.log10(Math.max(r.tp, 1e-6))) +
              ' dBTP';
      })
      .catch(e => quiet(e));
    const share = async (blob, nm) => {
      try {
        const f = new File([blob], nm, { type: blob.type || 'application/octet-stream' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: 'Groove' });
          msg.textContent = 'Shared.';
        } else msg.textContent = 'Sharing files is not possible in this browser. Use SAVE.';
      } catch (e) {
        if (e && e.name !== 'AbortError') msg.textContent = 'Could not share here. Use SAVE.';
      }
    };
    b.append(
      el('h2', '', 'YOUR EXPORT'),
      msg,
      ...(chk ? [chk] : []),
      ld,
      btn(
        '⬇ SAVE ZIP',
        async () => {
          try {
            await saveFile(zip, name);
            msg.textContent = 'Saved ' + name;
          } catch (e) {
            msg.textContent = e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.';
          }
        },
        'gold'
      ),
      mp3Row(mix.blob, (mixName || name).replace(/(-mix)?\.(wav|zip)$/, '') + '.mp3', share, t => (msg.textContent = t)),
      ...(canShareFile('a.zip', zip.type || 'application/zip') ? [btn('SHARE ZIP', () => share(zip, name))] : []),
      ...(canShareFile('a.wav', 'audio/wav') ? [btn('SHARE JUST THE MIX (WAV)', () => share(mix.blob, mixName || name.replace('.zip', '.wav')))] : []),
      row(btn('CLOSE', closeSheet))
    );
  });
}

/* tapping the ■ timer during an export stops it and throws it away */
function exportCancel() {
  const E = EXPA;
  if (!E) return;
  expBar(null);
  EXPA = null;
  MREC = null;
  E.taps.forEach(([, t]) => t.stop());
  stop();
  $('#bRec').textContent = '● REC SONG';
  $('#bRec').hidden = true;
  sgtSay('Export stopped.');
}
