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
  for (let i = 0; i < a.length; i++) o[i] = Math.max(-32768, Math.min(32767, Math.round(a[i] * 32767)));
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
        app: 'Disco Dasco',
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
          (x.au.vox || []).forEach(v => v && ids.add(v));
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
        'Disco Dasco backup, ' +
          new Date().toLocaleString() +
          '\n\nSamples from records, with their artists and licences:\n\n' +
          (credits.length ? credits.join('\n') : '(none)') +
          '\n'
      )
    });
    const stamp = new Date().toISOString().slice(0, 10),
      name = only ? 'disco-dasco-' + safeName(only) + '.zip' : 'disco-dasco-backup-' + stamp + '.zip';
    await saveFile(makeZip(files), name);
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
    sgtSay('That file is not a Disco Dasco backup (or it is damaged).');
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
/* a stem: exactly N frames, so the WAV header is known up front and the zip checksum runs along while recording */
function stemTap(node, t0, sr, N) {
  const n = N * 4,
    h = new DataView(new ArrayBuffer(44)),
    w = (o, s) => {
      for (let i = 0; i < s.length; i++) h.setUint8(o + i, s.charCodeAt(i));
    };
  w(0, 'RIFF');
  h.setUint32(4, 36 + n, true);
  w(8, 'WAVE');
  w(12, 'fmt ');
  h.setUint32(16, 16, true);
  h.setUint16(20, 1, true);
  h.setUint16(22, 2, true);
  h.setUint32(24, sr, true);
  h.setUint32(28, sr * 4, true);
  h.setUint16(32, 4, true);
  h.setUint16(34, 16, true);
  w(36, 'data');
  h.setUint32(40, n, true);
  const hu = new Uint8Array(h.buffer),
    st = { chunks: [hu], crc: crc32Up(0, hu), size: 44, pk: 0, sq: 0, nn: 0 };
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
        R = e.data.R,
        o = new Int16Array(L.length * 2);
      for (let i = 0; i < L.length; i++) {
        const a = Math.abs(L[i]),
          c = Math.abs(R[i]);
        if (a > st.pk) st.pk = a;
        if (c > st.pk) st.pk = c;
        st.sq += L[i] * L[i] + R[i] * R[i];
        st.nn += 2;
        o[2 * i] = Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767)));
        o[2 * i + 1] = Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767)));
      }
      const u = new Uint8Array(o.buffer);
      st.crc = crc32Up(st.crc, u);
      st.chunks.push(new Blob([u]));
      st.size += u.length;
    };
  });
  st.stop = () => rn.port.postMessage('stop');
  st.file = name => {
    if (st.size < 44 + n) {
      const pad = new Uint8Array(44 + n - st.size);
      st.crc = crc32Up(st.crc, pad);
      st.chunks.push(new Blob([pad]));
      st.size = 44 + n;
    }
    return { name, blob: new Blob(st.chunks), size: st.size, crc: st.crc };
  };
  return st;
}
let EXPA = null;
function exportAllAsk() {
  const L = songSecs(),
    m = Math.floor(L / 60) + ':' + String(Math.round(L % 60)).padStart(2, '0'),
    b8 = (8 * 4 * 60) / S.bpm;
  sheet(b => {
    b.classList.add('smallbox');
    b.append(
      el('h2', '', 'EXPORT'),
      el(
        'p',
        '',
        'WHOLE SONG: the mix, the MIDI notes and an info file. 8-BAR LOOP: the same, plus a WAV per part (stems: drums, bass, chords…) for remixing. It renders faster than real time; if your phone cannot do that, it records in real time instead.'
      ),
      btn(
        '⬇ WHOLE SONG · ' + m,
        () => {
          closeSheet();
          exportAllGo('song');
        },
        'gold'
      ),
      btn('⬇ 8-BAR LOOP · ' + Math.round(b8) + ' s', () => {
        closeSheet();
        exportAllGo('loop');
      }),
      row(btn('CANCEL', closeSheet))
    );
  });
}
/* the stems are recorded: write the MIDI and the info file, zip it all and offer it */
async function exportPack(taps, t0, len, kind) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const ev = MREC ? MREC.ev.filter(e => e[1] < t0 + len) : [],
    marks = MREC && MREC.marks ? MREC.marks.filter(m => m[0] < t0 + len - 0.5) : [];
  MREC = null;
  const mid = new Uint8Array(await makeMidi(ev, t0, S.bpm, marks).arrayBuffer()),
    barLen = (60 / S.bpm) * 4,
    secList = marks.length
      ? '\n\nSections (bar: name):\n' +
        marks.map(([t, n]) => 'bar ' + (1 + Math.round((t - t0) / barLen)) + ': ' + n).join('\n')
      : '';
  const enc = new TextEncoder();
  const info =
    'Disco Dasco ' +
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
    '\n\nAll WAV files start at the same moment: drop them in at bar 1 and they line up.\n' +
    'The stems are the parts without the shared reverb, echo and pump (those are only on the mix), so you can add your own.\n' +
    'song.mid holds the tempo, the key and a marker at every section.' +
    secList +
    '\n' +
    (SMP && SMP.credit && !SMP.credit.file ? '\nSample: ' + creditFull(SMP.credit) + '\n' : '');
  const files = taps.map(([n, t]) => t.file((n === 'mix' ? '' : 'stems/') + n + '.wav'));
  files.push(fileOf('song.mid', mid), fileOf('info.txt', enc.encode(info)));
  const name =
      'disco-dasco-' +
      (kind === 'song' ? 'song' : 'loop') +
      '-' +
      new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') +
      '.zip',
    zip = makeZipParts(files);
  $('#bRec').textContent = '● REC SONG';
  $('#bRec').hidden = true;
  const mx = taps[0][1];
  exportDone(zip, name, files[0], mx.nn ? { pk: mx.pk, rms: Math.sqrt(mx.sq / mx.nn) } : null);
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
  const sr = ctx.sampleRate,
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
    t0 = 0.05 + pre;
  OFFBUSY = true;
  OFFSTOP = false;
  let halted = null;
  const haltP = new Promise(r => {
    halted = r;
  });
  expBar(0, true);
  $('#bRec').hidden = true;
  sgtSay(
    kind === 'clip' ? 'Cutting your clip: the build into the drop.' : kind === 'song' ? 'Rendering the whole song. This goes faster than playing it.' : 'Rendering 8 bars with stems...'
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
    start();
    if (clip) {
      const F = songOrder();
      S.plan = blockPlan(F[clip.pos], S.visits[F[clip.pos]] - 1);
    }
    const src = (
      kind !== 'loop'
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
            ...(SMP ? [['loop', M.smpOut]] : [])
          ]
    ).filter(x => x[1]);
    const mg = M.master.gain.value;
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
      return [n, stemTap(node, t0, sr, NF)];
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
    ok = taps[0][1].size > 44 + NF * 2;
  } catch (e) {
    ok = false;
  }
  /* back to the live engine, whatever happened */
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
  if (clip || kind === 'devloop' || kind === 'devhook') { /* v1.506 dev WAV grooves: hand the mix tap back instead of packing a zip */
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
      src = (
        kind === 'song'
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
              ...(SMP ? [['loop', M.smpOut]] : [])
            ]
      ).filter(x => x[1]);
    /* stems are tapped before the master volume: give them the same volume so they don't clip and add up like the mix */ const mg =
        M.master.gain.value,
      NF = Math.round(len * sr),
      taps = src.map(([n, node]) => {
        if (n !== 'mix') {
          const g = G(mg);
          node.connect(g);
          node = g;
        }
        return [n, stemTap(node, t0, sr, NF)];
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
  sgtSay(kind === 'song' ? 'Exporting the whole song. Hands off, enjoy the show!' : 'Exporting 8 bars with stems...');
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
/* read the mix WAV (44-byte header, stereo 16-bit, the stemTap format) in slices, so a long song never blocks the UI */
async function loudOfBlob(blob, sr) {
  if (!blob || blob.size < 46) return null;
  const S = loudNew(sr),
    SL = 1 << 18;
  for (let off = 44; off < blob.size; off += SL) {
    const d = new Int16Array(await blob.slice(off, off + SL).arrayBuffer()),
      n = d.length >> 1,
      L = new Float32Array(n),
      R = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      L[i] = d[2 * i] / 32768;
      R[i] = d[2 * i + 1] / 32768;
    }
    loudPush(S, L, R);
    await new Promise(r => setTimeout(r, 0));
  }
  return loudDone(S);
}
function exportDone(zip, name, mix, lv) {
  expBar(null);
  sheet(b => {
    const msg = el(
      'p',
      '',
      'Ready: ' +
        name +
        ' (' +
        (zip.size / 1048576).toFixed(1) +
        ' MB). It holds mix.wav, ' +
        (name.includes('-loop-') ? 'a stems folder, ' : '') +
        'song.mid and info.txt.'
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
                ? 'It CLIPS: lower the loudest part in SONG > MIX.'
                : lv.rms < 0.1
                  ? 'On the quiet side: the parts may be turned down a lot.'
                  : lv.rms > 0.45
                    ? 'Very loud and dense: it may sound squashed.'
                    : 'Healthy level, no clipping.')
          )
        : null;
    /* v1.749 LOUDNESS: measured from the mix WAV itself, in the background; the line fills in when it is done */
    const ld = el('p', 'minehint', 'LOUDNESS: MEASURING...');
    loudOfBlob(mix.blob, ctx ? ctx.sampleRate : 48000)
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
          await navigator.share({ files: [f], title: 'Disco Dasco' });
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
      btn('SHARE ZIP', () => share(zip, name)),
      btn('SHARE JUST THE MIX', () => share(mix.blob, name.replace('.zip', '.wav'))),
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
