/* ---------- v1.0 MY GROOVES: the library, made simple ----------
   One list: your grooves. A groove is the whole thing now: every setting AND its sample loop and vocals (they used to be left out).
   Tap a groove to hear it, tap it again (or OPEN) to open it. The groove you were working on is tucked away meanwhile: closing the list
   brings it straight back, and after opening another one MENU → ↶ BRING BACK returns it. One ⋯ button per row holds RENAME and DELETE.
   Loops, vocals and patterns you wrote are picked where you use them (SAMPLE IT, a vocal pad, MINE); OTHER SAVED THINGS lists them for tidying up.
   No limit of 40 any more: when the browser's storage is full the app says so instead of dropping the oldest groove. ---------- */
const LIB_TABS = [
  ['loops', 'LOOPS'],
  ['vocals', 'VOCALS'],
  ['cards', 'PATTERNS']
];
function libTabs(on, after) {
  return pickRow('seg libtabs', LIB_TABS, on, k => libSheet(k, after));
}
function libSheet(tab, after) {
  tab = tab === 'songs' ? 'grooves' : tab || 'grooves';
  S.libTab = tab;
  if (S.libPgTab !== tab) {
    S.libPg = 0;
    S.libPgTab = tab;
  }
  S.libDel = null;
  S.libRen = null;
  S.libMore = null;
  libDraw(tab, after);
}
function loopSheet(after) {
  libSheet('loops', after);
}
/* "today", "yesterday" or "3 Dec" */
function dayWord(ts) {
  if (!ts) return '';
  const d = new Date(ts),
    n = new Date(),
    day = x => Math.floor((x.getTime() - x.getTimezoneOffset() * 60000) / 864e5),
    k = day(n) - day(d);
  if (k === 0) return 'today';
  if (k === 1) return 'yesterday';
  return (
    d.getDate() +
    ' ' +
    ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] +
    (d.getFullYear() !== n.getFullYear() ? ' ' + d.getFullYear() : '')
  );
}
function grooveInfo(x) {
  const s = x.s || {},
    bits = [];
  if (s.bpm) bits.push(s.bpm + ' BPM');
  if (s.key != null)
    bits.push(
      NOTE_S[((s.key % 12) + 12) % 12] +
        (s.scale === 'ionian' || s.scale === 'mixolydian' || s.scale === 'lydian' ? '' : 'm')
    );
  const pk = s.pack && (PACK_BY[s.pack] || PACK_BY[PACK_ALIAS[s.pack]]);
  if (pk) bits.push(pk.n.charAt(0) + pk.n.slice(1).toLowerCase());
  const dw = dayWord(x.date);
  if (dw) bits.push(dw);
  return bits.join(' · ');
}
/* v1.309 the pack's colour, as a stripe on the groove's row */
function grooveCol(x) {
  const s = x.s || {},
    i = ALL_PACKS.findIndex(pk => pk.id === s.pack || pk.id === PACK_ALIAS[s.pack]);
  return i < 0 ? '' : ['#e4572e', '#f3a712', '#e9b949', '#2fa89a', '#a297e0', '#e889a8'][i % 6];
}
function crateWrite(L) {
  try {
    cratePut(L);
    return true;
  } catch (e) {
    toast('Storage is full. ☰ MENU → BACKUP, then delete a few grooves.');
    return false;
  }
}

/* ----- the audio of a groove: its loop and vocals, stored once each (the same loop in five grooves takes the room of one) ----- */
function auHash(q) {
  let h = 2166136261 >>> 0;
  const st = Math.max(1, Math.floor(q.length / 8192));
  for (let i = 0; i < q.length; i += st) {
    h ^= q[i] & 0xffff;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return 'a' + h.toString(36) + '_' + q.length.toString(36);
}
async function auPut(rec) {
  const id = auHash(rec.L),
    db = await smpDB();
  await new Promise((res, rej) => {
    const t = db.transaction('audio', 'readwrite');
    t.objectStore('audio').put(rec, id);
    t.oncomplete = res;
    t.onerror = () => rej(t.error);
  });
  return id;
}
async function auGet(id) {
  try {
    const db = await smpDB();
    return await new Promise(res => {
      const q = db.transaction('audio').objectStore('audio').get(id);
      q.onsuccess = () => res(q.result || null);
      q.onerror = () => res(null);
    });
  } catch (e) {
    return null;
  }
}
/* UI audit Phase 5 (2026-12-21): while a one-tap save's UNDO window is open, the entry it
   would restore keeps its audio — the sweep must not eat what UNDO still points at */
let SAVE_KEEP = null;
/* forget audio no saved groove points at any more */
async function auSweep() {
  try {
    const used = new Set();
    crateList().forEach(x => {
      if (x.au) {
        if (x.au.loop) used.add(x.au.loop);
        if (x.au.loopB) used.add(x.au.loopB);
        (x.au.vox || []).forEach(v => v && used.add(v));
        ((x.au.voxB || {}).v || []).forEach(v => v && used.add(v.id));
      }
    });
    if (SAVE_KEEP) SAVE_KEEP.forEach(id => used.add(id));
    const db = await smpDB(),
      t = db.transaction('audio', 'readwrite'),
      st = t.objectStore('audio'),
      q = st.openKeyCursor();
    q.onsuccess = () => {
      const c = q.result;
      if (c) {
        if (!used.has(c.key)) st.delete(c.key);
        c.continue();
      }
    };
  } catch (e) {
    quiet(e);
  }
}
const VOX_PAD_KEYS = q => {
  const o = {};
  for (const k in q) {
    const t = typeof q[k];
    if (t === 'number' || t === 'string' || t === 'boolean') o[k] = q[k];
  }
  return o;
};
/* after a groove is saved: put its loop and vocals next to it. Returns true only when the audio really landed,
   so callers never claim "saved" over a swallowed failure */
async function grooveAudioSave(name) {
  try {
    const au = { loop: null, vox: [] };
    if (loopOwn()) {
      /* a loop each for A and B */
      const two = loopRecs();
      au.own = 1;
      au.loop = two.A && (await auPut(two.A));
      au.loopB = two.B && (await auPut(two.B));
      /* the same recording twice: one record in the store, so B's settings travel here */
      au.setB = two.B && { set: two.B.set, on: two.B.on, keep: two.B.keep };
      au.setA = two.A && { set: two.A.set, on: two.A.on, keep: two.A.keep };
    } else if (SMP) {
      const rec = smpPack();
      rec.set = smpRecipe();
      rec.on = !!S.smp.on;
      au.loop = await auPut(rec);
    }
    const setB = await voxSetPut(),
      Av = VOX_SLOT === 'B' ? VOX_O.vox : S.vox; /* A's */
    for (let i = 0; i < Av.length; i++) {
      const q = Av[i];
      if (q && q.buf) {
        const rec = auCompact({
          L: q.buf.getChannelData(0),
          sr: q.buf.sampleRate,
          name: q.name || '',
          credit: q.credit || null
        });
        rec.pad = VOX_PAD_KEYS(q);
        au.vox[i] = await auPut(rec);
      } else au.vox[i] = null;
    }
    if (setB) au.voxB = setB;
    const L = crateList(),
      y = L.find(x => x.name === name);
    if (!y) return false;
    y.au = au;
    return crateWrite(L);
  } catch (e) {
    quiet(e);
    return false;
  }
}
/* bring a groove's loop and vocals back. A groove saved before this update has no audio list: then what is loaded stays as it is */
async function grooveAudioLoad(x) {
  if (!x.au || !ctx) return;
  const au = x.au;
  if (au.own) {
    const a = au.loop && (await auGet(au.loop)),
      b = au.loopB && (await auGet(au.loopB));
    loopFromRecs(a && { ...a, ...au.setA }, b && { ...b, ...au.setB });
  } else if (au.loop) {
    const rec = await auGet(au.loop);
    if (rec) {
      smpUnpack(rec);
      if (rec.set) smpRecipeApply(rec.set);
      S.smp.on = rec.on !== false;
      try {
        smpApply();
      } catch (e) {
        quiet(e);
      }
    }
  } else {
    SMP = null;
    S.smp.on = false;
    S.smpSolo = false;
    S.smpView = null;
  }
  smpSlotSync();
  voxHome();
  for (let i = 0; i < S.vox.length; i++) {
    const q = S.vox[i],
      id = (au.vox || [])[i];
    q.buf = null;
    q.bufR = null;
    q.bufT = null;
    q.bufOrig = null;
    q.trim = null;
    q.credit = null;
    q.name = '';
    if (id) {
      const rec = auExpand(await auGet(id));
      if (rec) {
        const b = ctx.createBuffer(1, rec.L.length, rec.sr);
        b.getChannelData(0).set(rec.L);
        Object.assign(q, rec.pad || {});
        q.buf = b;
        q.name = rec.name || q.name || '';
        q.credit = rec.credit || null;
      }
    }
  }
  await voxSetGet(au.voxB);
  try {
    refresh();
  } catch (e) {
    quiet(e);
  }
}
/* put a saved groove's settings into the app (no screen change) */
function grooveApply(x) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  setTimeout(kitWarmGroove, 50);
  const st = JSON.parse(JSON.stringify(x.s));
  flagsClear();
  setTimeout(() => {
    if (ctx) ['keys', 'lead', 'hstr', 'chank'].forEach(p => setLPF(p));
  }, 0);
  Object.assign(S, typeof strKeepOld === 'function' ? strKeepOld(knobV2(st)) : knobV2(st));
  /* A/B PATTERNS: a loaded groove always lands on pattern A — the pattern context is
     session state and must never claim B is live over a freshly loaded A. The pattern
     object itself is resolved from the SAVE, not from whatever groove was on screen:
     a save with patB keeps it (Object.assign above); a save without one either carries
     old-model pair payloads — read forward: the object is synthesised around them,
     born 'dealt' (saved-groove compatibility is suspended in general; this keeps those
     songs' B playing) — or it has no B at all, and a stale patB must not survive. */
  if (typeof pbResetCtx === 'function') pbResetCtx();
  if (st.patB == null && typeof pbPayload === 'function') {
    if (pbPayload('lead') || pbPayload('hstr'))
      S.patB = { born: 'dealt', aSig: typeof vlASig === 'function' ? vlASig('lead') : '' };
    else S.patB = null;
  }
  /* 2026-12-15 a groove saved before the dealt snapshot existed carries none: the previous
     groove's snapshot must not linger, or its gold would be measured against the wrong card */
  if (st.dealt == null) delete S.dealt;
  if (st.boothComp == null) delete S.boothComp; /* same rule for the booth's comp map: a groove without one must not inherit the last groove's */
  /* 2026-12-22: a groove saved while the shape-fill memo lived on the player carries _sf (the
     WeakMap serialised as {}); the memo has moved out of the saved state, so the field is dead —
     drop it rather than let it ride along and be saved again */
  if (S.players) for (const q in S.players) if (S.players[q]) delete S.players[q]._sf;
  styleUndoClear();
  if (st.keyMine == null) S.bpmMine = S.keyMine = true; /* a groove saved before the marks: its tempo and key are its own */
  if (st.bpmSet == null) S.bpmSet = true; /* an older groove's tempo is its own: it loads as a hand-set tempo, never re-dealt */
  /* v1.005: grooves saved before chordsSet existed had their chords picked (a groove is saved from the walk) */ S.chordsSet =
    st.chordsSet !== false;
  LOOP_O = null; /* this groove's own second loop comes with its audio (grooveAudioLoad) */
  LOOP_NOW = null;
  if (st.loopOwn == null) S.loopOwn = null;
  S.loopName = x.name;
  evoMigrate(); /* v1.979 an old DRIFT setting becomes the FILTER LFO lane */
  applyScale();
  refreshB();
  setTempoNodes();
  applySounds();
  if (ctx) kitLoad(); /* PERF STAGE 2: the kits render in slices, never in one block on the load path */
  S.plan = null;
  S.selAt = null;
  S.selBlk = null;
  S.qBlk = null;
  /* v1.762+ CONFLICTS 15: a groove saved before the materialisation carries the shadow
     hook's never-played generated pattern; re-materialise it from the restored bass */
  shadowRemat();
}

/* ----- listen first: the groove you are on is tucked away while you try another ----- */
let LIB_TUCK = null,
  LIB_UNDO = null;
/* the working loop in the browser follows what is loaded: stored when there is one, cleared when there is none (else an old loop came back after a reload) */
async function smpSlotSync() {
  if (loopAny()) {
    smpStore();
    return;
  }
  try {
    const db = await smpDB();
    const st = db.transaction('smp', 'readwrite').objectStore('smp');
    st.delete('loop');
    st.delete('loopB');
  } catch (e) {
    quiet(e);
  }
}
function grooveTuck() {
  if (LIB_TUCK) return;
  LIB_TUCK = {
    s: snapshot(),
    name: S.loopName,
    smp: SMP,
    lo: loopOwn() ? LOOP_O : null,
    on: S.smp.on,
    vox: (VOX_SLOT === 'B' ? VOX_O.vox : S.vox).map(v => ({ ...v })),
    vo: voxDiffer() ? (VOX_SLOT === 'B' ? voxGrab() : VOX_O) : null,
    mode: S.mode,
    was: S.playing
  };
}
function grooveUntuck() {
  const T = LIB_TUCK;
  LIB_TUCK = null;
  S.libPrev = null;
  if (!T) return;
  if (S.playing) stop();
  Object.assign(S, JSON.parse(JSON.stringify(T.s)));
  if (T.s.dealt == null) delete S.dealt; /* 2026-12-15 as grooveApply: no snapshot in the tucked groove, none stays */
  S.loopName = T.name;
  SMP = T.smp;
  LOOP_O = T.lo || null;
  S.loopOwn = LOOP_O ? true : null;
  LOOP_NOW = null;
  S.smp.on = T.on;
  voxHome();
  T.vox.forEach((v, i) => {
    if (S.vox[i]) Object.assign(S.vox[i], v);
  });
  VOX_O = T.vo || null;
  S.mode = T.mode;
  applyScale();
  refreshB();
  setTempoNodes();
  applySounds();
  if (ctx) kitLoad(); /* PERF STAGE 2: as grooveApply */
  S.plan = null;
  S.selAt = null;
  try {
    smpApply();
  } catch (e) {
    quiet(e);
  }
  smpSlotSync();
  try {
    buildBlocks();
  } catch (e) {
    quiet(e);
  }
  refresh();
  shadowRemat(); /* v1.762+ CONFLICTS 15: as grooveApply — the tucked groove's shadow hook follows its bass */
  saveSoon();
}
async function groovePreview(x) {
  ensureAudio();
  grooveTuck();
  if (S.playing) stop();
  grooveApply(x);
  await grooveAudioLoad(x);
  S.libPrev = x.name;
  /* hear the full band: the HOOK block on repeat, whatever screen you came from */
  S.mode = 'track';
  S.auto = false;
  S.blk = 4;
  S.plan = blockPlan(4, 0);
  S.pbar = 0;
  start();
}
function grooveOpen(x) {
  const T = LIB_TUCK;
  LIB_TUCK = null;
  S.libPrev = null;
  /* the groove you left can come back once: MENU → ↶ BRING BACK */
  if (T) {
    try {
      localStorage.setItem('dd_prev', JSON.stringify({ name: T.name || '', s: T.s, at: Date.now(), smpOn: T.on }));
    } catch (e) {
      quiet(e);
    }
    LIB_UNDO = { smp: T.smp, lo: T.lo, on: T.on, vox: T.vox, vo: T.vo };
  }
  if (S.playing || kitGateArm) stop(); /* a preview still waiting on the kit gate counts as playing here: opening the groove must not let the deferred start fire underneath */
  S.mode = 'walk';
  SONG_RET = null; /* another groove: its song starts at the top */
  closeSheet();
  enterTrack();
  toast('Opened "' + x.name + '"');
  saveSoon();
}

async function libItems(tab) {
  /* v1.309 favourites (★) first, then the newest; each groove carries its pack's colour */
  if (tab === 'grooves')
    return crateList()
      .map((x, i) => [x, i])
      .sort((a, b) => (b[0].fav ? 1 : 0) - (a[0].fav ? 1 : 0) || a[1] - b[1])
      .map(([x]) => x)
      .map(x => ({
        key: 'g' + x.name,
        name: x.name,
        info: grooveInfo(x),
        groove: x,
        fav: !!x.fav,
        col: grooveCol(x),
        star: () => {
          const L = crateList(),
            y = L.find(q => q.name === x.name);
          if (y) y.fav = !y.fav;
          crateWrite(L);
        },
        dup: () => {
          const L = crateList(),
            names = L.map(q => q.name);
          let n = x.name + ' copy',
            k = 2;
          while (names.includes(n)) n = x.name + ' copy ' + k++;
          n = n.slice(0, 40);
          const i = L.findIndex(q => q.name === x.name);
          L.splice(i + 1, 0, { ...JSON.parse(JSON.stringify(x)), name: n, fav: false, date: Date.now() });
          crateWrite(L);
          return n;
        },
        share: () => backupAll(x.name),
        ren: n => {
          const L = crateList(),
            y = L.find(q => q.name === x.name);
          if (y) y.name = n;
          if (S.loopName === x.name) S.loopName = n;
          crateWrite(L);
        },
        del: () => {
          crateWrite(crateList().filter(q => q.name !== x.name));
          auSweep();
        },
        names: () => crateList().map(q => q.name)
      }));
  if (tab === 'loops') {
    const all = (await loopAll()).filter(v => v.kind !== 'vox');
    return all.map(v => ({
      key: 'l' + v.id,
      name: v.name,
      info: (v.bpm ? Math.round(v.bpm) + ' BPM' : '') + (v.credit && !v.credit.file ? ' · by ' + v.credit.artist : ''),
      hear: v,
      use: () => {
        loopLoad(v);
        closeSheet();
      },
      ren: n => libPut(v.id, { ...v, name: n }),
      del: () => loopDel(v.id),
      names: () => all.map(q => q.name)
    }));
  }
  if (tab === 'cards') {
    const out = [];
    [
      ['lead', 'HOOK'],
      ['bass', 'BASS'],
      ['keys', 'CHORDS'],
      ['drums', 'BEAT'],
      ['perc', 'PERC'],
      ['chank', 'GUITAR'],
      ['hstr', 'ANSWER']
    ].forEach(([p, w]) => {
      const L = mineOwn(p).filter(O => !O.del);
      L.forEach(O =>
        out.push({
          key: 'c' + p + O.n,
          name: O.n,
          info: w + ' · ' + (O.rows ? Object.values(O.rows).reduce((a, x) => a + x.length, 0) : O.ev.length) + ' notes',
          use: () => {
            if (p === 'lead') mineUse(O);
            else mineApply(p, O);
            if (!S.playing) start();
            closeSheet();
            refreshWalk();
            saveSoon();
            sgtSay(O.n + ' is playing on the ' + w.toLowerCase() + ' part.');
          },
          ren: n => mineRename(p, O, n),
          del: () => mineDelete(p, O),
          names: () =>
            mineOwn(p)
              .filter(q => !q.del)
              .map(q => q.n)
        })
      );
    });
    return out;
  }
  if (tab === 'vocals') {
    const all = (await loopAll()).filter(v => v.kind === 'vox');
    return all.map(v => ({
      key: 'v' + v.id,
      name: v.name,
      info: (v.L.length / v.sr).toFixed(1) + ' s' + (v.credit && !v.credit.file ? ' · by ' + v.credit.artist : ''),
      hear: v,
      use: () => {
        const k = voxPut(v);
        closeSheet();
        sgtSay(v.name + ' is on vocal pad ' + (k + 1) + '.');
      },
      ren: n => libPut(v.id, { ...v, name: n }),
      del: () => loopDel(v.id),
      names: () => all.map(q => q.name)
    }));
  }
  return [];
}
let LIB_HEAR = null;
function libHearStop() {
  if (LIB_HEAR) {
    try {
      LIB_HEAR.stop();
    } catch (e) {
      quiet(e);
    }
    LIB_HEAR = null;
  }
}
function libHear(v) {
  libHearStop();
  try {
    ensureAudio();
    const b = ctx.createBuffer(1, v.L.length, v.sr);
    b.getChannelData(0).set(v.L);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(M.master || ctx.destination);
    s.start();
    LIB_HEAR = s;
  } catch (e) {
    quiet(e);
  }
}
function libClose(after) {
  libHearStop();
  if (LIB_TUCK) grooveUntuck();
  closeSheet();
  after && after();
}
async function libDraw(tab, after) {
  sheet(async b => {
    b.classList.add('libbox');
    const G = tab === 'grooves',
      re = () => libDraw(tab, after);
    b.append(el('h2', '', G ? 'MY GROOVES' : 'OTHER SAVED THINGS'));
    if (!G) b.append(libTabs(tab, after));
    const wait = el('p', 'minehint', 'Loading...');
    b.append(wait);
    const items = await libItems(tab);
    wait.remove();
    const per = 6,
      pages = Math.max(1, Math.ceil(items.length / per)),
      pg = Math.min(S.libPg || 0, pages - 1);
    if (!items.length)
      b.append(
        el(
          'p',
          '',
          {
            grooves:
              'Nothing saved yet. Saving keeps every part, sound and knob, the arrangement, and its loop and vocals.',
            loops: 'No loops yet. On SAMPLE IT, tap ⋯ and SAVE LOOP.',
            cards: 'No patterns of your own yet. Tap MINE → WRITE on a step.',
            vocals: 'No vocals yet. Recordings on a vocal pad and cuts from SAMPLE IT are kept here.'
          }[tab]
        )
      );
    if (!items.length && G) b.append(row(btn('💾 SAVE THIS GROOVE', () => grooveSaveSheet(), 'gold')));
    else if (G)
      b.append(
        el(
          'p',
          'minehint',
          S.libPrev
            ? 'Playing "' + S.libPrev + '". Tap it again to open it, or go back to the groove you were on.'
            : 'Tap a groove to hear it. Your own groove waits until you choose.'
        )
      );
    const list = el('div', 'liblist');
    items.slice(pg * per, pg * per + per).forEach(it => {
      const r = el('div', 'librow');
      if (S.libRen === it.key) {
        const inp = el('input');
        inp.className = 'sname';
        inp.value = it.name;
        inp.maxLength = 40;
        const ok = btn(
          'OK',
          async () => {
            const n = inp.value.trim();
            if (!n || n === it.name) {
              S.libRen = null;
              re();
              return;
            }
            if (it.names().includes(n)) {
              toast('That name is taken');
              return;
            }
            await it.ren(n);
            if (S.libPrev === it.name) S.libPrev = n;
            S.libRen = null;
            re();
          },
          'gold'
        );
        r.append(inp, ok);
        setTimeout(() => {
          try {
            inp.focus();
            inp.select();
          } catch (e) {
            quiet(e);
          }
        }, 50);
      } else if (S.libDel === it.key) {
        const q = el('span', 'libask', 'Delete "' + it.name + '"?');
        r.append(
          q,
          btn(
            'YES, DELETE',
            async () => {
              if (G && S.libPrev === it.name) grooveUntuck();
              await it.del();
              S.libDel = null;
              toast('Deleted "' + it.name + '"');
              re();
            },
            'libsure'
          ),
          btn('NO', () => {
            S.libDel = null;
            re();
          })
        );
      } else if (S.libMore === it.key) {
        r.append(
          ...(it.star
            ? [
                btn(it.fav ? '★' : '☆', () => {
                  it.star();
                  S.libMore = null;
                  toast(it.fav ? 'No longer a favourite' : 'A favourite: it stays at the top');
                  re();
                }),
                btn('COPY', () => {
                  const n = it.dup();
                  S.libMore = null;
                  toast('Made "' + n + '"');
                  re();
                }),
                btn('SHARE', () => {
                  S.libMore = null;
                  it.share();
                  re();
                })
              ]
            : [el('span', 'libask', it.name)]),
          btn(it.star ? 'RENAME' : '✎ RENAME', () => {
            S.libMore = null;
            S.libRen = it.key;
            re();
          }),
          btn(it.star ? 'DELETE' : '✕ DELETE', () => {
            S.libMore = null;
            S.libDel = it.key;
            re();
          }),
          btn('←', () => {
            S.libMore = null;
            re();
          })
        );
      } else {
        const on = G ? S.libPrev === it.name : S.libSel === it.key,
          u = el('button', 'libname' + (on ? ' sel' : ''));
        if (it.col) u.style.borderLeft = '5px solid ' + it.col;
        /* v1.442 every groove has its own record sleeve */
        if (it.groove) {
          const sl = el('i', 'sleeve');
          sl.innerHTML = sleeveSvg(it.groove);
          u.classList.add('hasleeve');
          u.append(sl);
        }
        u.append(
          el('b', '', (on && G ? '▶ ' : '') + (it.fav ? '★ ' : '') + it.name),
          el('small', '', on ? (G ? 'tap again to open' : 'tap again to use it') : it.info || '')
        );
        /* PERF STAGE 2 (S1): a finger on a groove starts its kits warming, so the tap that follows
           usually loads from cache instead of waiting at the kit gate */
        if (it.groove) u.addEventListener('pointerdown', () => kitWarmSnapshot(it.groove.s));
        u.addEventListener('click', async () => {
          ensureAudio();
          if (G) {
            if (S.libPrev === it.name) {
              grooveOpen(it.groove);
              return;
            }
            await groovePreview(it.groove);
            re();
            return;
          }
          if (it.hear && S.libSel !== it.key) {
            S.libSel = it.key;
            libHear(it.hear);
            re();
            return;
          }
          libHearStop();
          S.libSel = null;
          it.use();
        });
        const mo = btn(
          '⋯',
          () => {
            S.libMore = it.key;
            S.libDel = null;
            S.libRen = null;
            re();
          },
          'libmore'
        );
        mo.title = G ? 'Favourite, copy, share, rename or delete' : 'Rename or delete';
        mo.setAttribute('aria-label', 'Rename or delete ' + it.name);
        r.append(u, mo);
      }
      list.append(r);
    });
    b.append(list);
    if (G && S.libPrev) {
      const x = crateList().find(q => q.name === S.libPrev);
      b.append(
        row(
          btn('↶ BACK TO MINE', () => {
            grooveUntuck();
            re();
          }),
          btn(
            '✓ OPEN IT',
            () => {
              if (x) grooveOpen(x);
            },
            'gold'
          )
        )
      );
    } else if (G) b.append(row(btn('LOOPS, VOCALS, PATTERNS ▸', () => libSheet('loops', after))));
    const nav =
      pages > 1
        ? pagerBtns(pg, pages, n => {
            S.libPg = n;
            re();
          })
        : [];
    if (!G && !after)
      nav.push(
        btn('◂ GROOVES', () => {
          libHearStop();
          libSheet('grooves');
        })
      );
    nav.push(btn('CLOSE', () => libClose(after)));
    b.append(row(...nav));
  });
}
/* UI audit Phase 5 (2026-12-21): after the first save (the sheet, where the groove gets your
   name) SAVE saves at once — one tap — and the toast offers UNDO. UNDO puts the saved copy
   back exactly as it was before the tap (same entry, same place in the list, same audio:
   SAVE_KEEP holds its audio ids against the sweep while the toast is up). The groove on
   screen is not touched; the autosave keeps its own rhythm underneath. Returns false when
   there is no named save yet, so the caller opens the naming sheet instead. */
function grooveQuickSave() {
  const name = S.loopName,
    L = crateList(),
    i = L.findIndex(x => x.name === name);
  if (!name || i < 0) return false;
  const before = JSON.parse(JSON.stringify(L[i]));
  SAVE_KEEP = new Set();
  if (before.au) {
    if (before.au.loop) SAVE_KEEP.add(before.au.loop);
    if (before.au.loopB) SAVE_KEEP.add(before.au.loopB);
    (before.au.vox || []).forEach(v => v && SAVE_KEEP.add(v));
    ((before.au.voxB || {}).v || []).forEach(v => v && SAVE_KEEP.add(v.id));
  }
  crateSave(name);
  toastAct(
    'Saved "' + name + '" ·',
    'UNDO',
    () => {
      const L2 = crateList().filter(x => x.name !== name);
      L2.splice(Math.min(i, L2.length), 0, before);
      crateWrite(L2);
      SAVE_KEEP = null;
      saveBtnDraw();
      toast('Save undone — "' + name + '" is as it was.');
    },
    () => {
      SAVE_KEEP = null;
    }
  );
  return true;
}
/* MENU → SAVE THIS GROOVE */
function grooveSaveSheet() {
  clockCalm(2.5);
  sheet(b => {
    const nm = el('input');
    nm.placeholder = 'Name this groove';
    nm.value = S.loopName || '';
    nm.className = 'sname';
    nm.maxLength = 40;
    const ask = el('div', ''),
      L = crateList();
    /* v1.839 the whole phone (Wim's screen review: a fifth of the screen, the text ran behind the name
       box): name and buttons on top (the keyboard covers the bottom half while you type), below them
       what this save holds — the groove at a glance, one line per part */
    b.classList.add('savebox');
    const sum = el('div', 'savesum');
    try {
      const head = [S.pack && PACK_BY[S.pack] ? PACK_BY[S.pack].n || S.pack : '', S.bpm + ' BPM', nn(S.key) + ' ' + SCALES[S.scale].n]
        .filter(Boolean)
        .join(' · ');
      sum.append(el('h3', '', 'WHAT IT KEEPS'), el('p', 'savehead', head.toUpperCase()));
      const sw = vlCanon(); /* the pages may be in pattern B: read A in its own place */
      const A = PL.map(p => {
        const pl = S.players && S.players[p];
        return pl && !pl.mute ? headSoundLine(p, S.walk && S.walk.cur && S.walk.cur[p]) : null;
      });
      vlUncanon(sw);
      PL.forEach((p, i) => {
        /* pattern A's own, whichever pattern is open; a part on NONE says so (test drive 4: it named a guitar that was left out) */
        const has = A[i] != null,
          line = has ? A[i] : p === 'keys' ? 'muted, the band still follows them' : 'left out';
        const r = el('div', 'saverow' + (has ? '' : ' off'));
        r.style.setProperty('--pc', COL[p] || 'var(--gold)');
        r.append(el('b', '', (WLABEL[p] || p).toUpperCase()), el('span', '', line));
        sum.append(r);
      });
      if (pbOn()) {
        const r = el('div', 'saverow'),
          own = PL.filter(p => pbDiffers(p)).map(p => WLABEL[p] || p);
        r.style.setProperty('--pc', 'var(--gold)');
        r.append(el('b', '', 'PATTERN B'), el('span', '', own.length ? (own.length === PL.length ? 'its own version of every part' : 'its own ' + own.join(', ').toLowerCase()) : 'the same as A so far'));
        sum.append(r);
      }
      sum.append(el('p', 'savefoot', 'Plus every knob, the arrangement, the sample loop and the vocals. ' + L.length + ' groove' + (L.length === 1 ? '' : 's') + ' saved so far.'));
    } catch (e) {
      quiet(e);
    }
    b.append(
      el('h2', '', 'SAVE THIS GROOVE'),
      nm,
      ask,
      row(
        btn('CANCEL', closeSheet),
        btn(
          'SAVE',
          () =>
            nameCheck(
              nm.value.trim() || 'Groove ' + (L.length + 1),
              L.map(x => x.name),
              ask,
              n => {
                const old = S.loopName;
                S.loopName = n;
                clockCalm(2.5);
                crateSave(n);
                autoRenamed(old);
                toast('Saved "' + n + '"');
                closeSheet();
              }
            ),
          'gold'
        )
      ),
      sum
    );
    setTimeout(() => {
      try {
        nm.focus();
      } catch (e) {
        quiet(e);
      }
    }, 60);
  });
}
/* MENU → BACKUP: everything you saved in one file, and back again */
function backupSheet() {
  sheet(b => {
    b.classList.add('smallbox');
    b.append(
      el('h2', '', 'BACKUP'),
      el(
        'p',
        '',
        'One zip file with all your grooves, loops, vocals and patterns. Keep it somewhere safe; RESTORE reads it back and leaves what you already have alone.'
      ),
      row(btn('⬇ BACKUP ALL', () => backupAll(), 'gold')),
      row(btn('⬆ RESTORE', () => restoreAll(() => {}))),
      row(btn('CLOSE', closeSheet))
    );
  });
}
/* change one saved loop or vocal in the browser's storage */
async function libPut(id, v) {
  try {
    const db = await smpDB(),
      o = auCompact(v);
    await new Promise((res, rej) => {
      const t = db.transaction('crate', 'readwrite');
      t.objectStore('crate').put(o, id);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
    try {
      refreshLoops();
    } catch (e) {
      quiet(e);
    }
  } catch (e) {
    toast('Could not save here');
  }
}
/* vocals: every cut you send to a pad is also kept in the library */
async function voxSave(buf, name, credit) {
  try {
    const db = await smpDB(),
      d = buf.getChannelData(0),
      v = auCompact({
        kind: 'vox',
        name: name.slice(0, 40),
        L: d,
        sr: buf.sampleRate,
        credit: credit || null,
        at: Date.now()
      });
    await new Promise((res, rej) => {
      const t = db.transaction('crate', 'readwrite');
      t.objectStore('crate').put(v, v.at);
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
  } catch (e) {
    quiet(e);
  }
}
function voxPut(v) {
  const b = ctx.createBuffer(1, v.L.length, v.sr);
  b.getChannelData(0).set(v.L);
  let k = S.vox.findIndex(q => !q.buf);
  if (k < 0) {
    k = (S.voxNext || 0) % S.vox.length;
    S.voxNext = k + 1;
  }
  S.vox[k].buf = b;
  S.vox[k].bufR = null;
  S.vox[k].name = v.name;
  S.vox[k].credit = v.credit || null;
  S.vox[k].mic = null; /* BIG MIC stays off for a loaded or dug vocal until switched on in FINE TUNE */
  try {
    playVox(k, ctx.currentTime + 0.03);
  } catch (e) {
    quiet(e);
  }
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
  return k;
}
/* cards: rename and delete. A deleted hook keeps its place (empty) so songs that point at hooks by number stay right */
function mineRename(p, O, n) {
  const old = O.n;
  O.n = n;
  if (S.walk.cur[p] && S.walk.cur[p].title === old) S.walk.cur[p].title = n;
  const sp = S.players[p] && S.players[p].spec;
  if (sp && sp.ownN === old) sp.ownN = n;
  if (sp && sp.hookN === old) sp.hookN = n;
  if (p === 'lead') mineStore();
  else mine2Store();
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
  saveSoon();
}
function mineDelete(p, O) {
  if (p === 'lead') {
    O.del = 1;
    O.ev = [];
    mineStore();
  } else {
    MINE2[p] = MINE2[p].filter(q => q !== O);
    mine2Store();
  }
  try {
    refreshWalk();
  } catch (e) {
    quiet(e);
  }
}

/* v0.218: on a vocal pad, FROM LIBRARY picks one of your saved vocals (cuts and recordings). Tap to hear, tap again to load it on this pad */
async function voxLibPick(i, pg) {
  pg = pg || 0;
  const all = (await loopAll()).filter(v => v.kind === 'vox'),
    per = 6,
    pages = Math.max(1, Math.ceil(all.length / per));
  pg = Math.min(pg, pages - 1);
  sheet(b => {
    b.classList.add('libbox');
    b.append(el('h2', '', 'VOCAL ' + (i + 1) + ' · FROM LIBRARY'));
    if (!all.length)
      b.append(
        el(
          'p',
          '',
          'No saved vocals yet. Recordings on a pad and cuts from SAMPLE IT → CUT A VOCAL are kept in the library.'
        )
      );
    const list = el('div', 'liblist');
    all.slice(pg * per, pg * per + per).forEach(v => {
      const r = el('div', 'librow'),
        u = el('button', 'libname' + (S.voxSel === v.id ? ' sel' : ''));
      u.append(
        el('b', '', v.name),
        el('small', '', (v.L.length / v.sr).toFixed(1) + ' s' + (S.voxSel === v.id ? ' · tap again to load' : ''))
      );
      u.addEventListener('click', () => {
        ensureAudio();
        if (S.voxSel === v.id) {
          S.voxSel = null;
          const b2 = ctx.createBuffer(1, v.L.length, v.sr);
          b2.getChannelData(0).set(v.L);
          const q = S.vox[i];
          q.buf = autoLoud(b2);
          q.bufOrig = null;
          q.trim = null;
          q.bufT = null;
          q.bufR = null;
          q.name = v.name;
          q.credit = v.credit || null;
          try {
            playVox(i, ctx.currentTime + 0.03);
          } catch (e) {
            quiet(e);
          }
          try {
            refresh();
          } catch (e) {
            quiet(e);
          }
          voxSheet(i, 'get');
          return;
        }
        S.voxSel = v.id;
        try {
          const b2 = ctx.createBuffer(1, v.L.length, v.sr);
          b2.getChannelData(0).set(v.L);
          const s = ctx.createBufferSource();
          s.buffer = b2;
          s.connect(M.master || ctx.destination);
          s.start();
        } catch (e) {
          quiet(e);
        }
        voxLibPick(i, pg);
      });
      r.append(u);
      list.append(r);
    });
    b.append(
      list,
      row(...(pages > 1 ? pagerBtns(pg, pages, n => voxLibPick(i, n)) : []), btn('◂ BACK', () => voxSheet(i, 'get'), 'gold'))
    );
  });
}

/* ---------- v0.230 VOCAL PLAN: ease over control. Each vocal gets one role; the song places it. ----------
   HOOK: every other bar of HOOK and PEAK · ANSWER: the bars in between (call and response with a HOOK vocal) · DROP: bar 1 of HOOK, GROOVE B and PEAK
   BREAK: the breakdown · INTRO/OUTRO: sparse, for DJs · EVERY 4 BARS: through all the grooves · OFF */
const VOX_ROLES = [
  ['hook', 'HOOK', 'every other bar of the hook and peak'],
  ['answer', 'ANSWER', 'between the HOOK vocal, call and response'],
  ['drop', 'DROP', 'one shot on each drop'],
  ['break', 'BREAK', 'in the breakdown'],
  ['intro', 'INTRO/OUTRO', 'sparse, at the start and end'],
  ['every', 'EVERY 4 BARS', 'through all the grooves'],
  ['off', 'OFF', 'not in the song']
];
/* a role as [id, name, where]: with pattern B open its MAIN vocal sings on every tile that plays B, not only on the hook */
const voxRoleOf = r =>
  r === 'hook' && VOX_SLOT === 'B' ? ['hook', 'MAIN', 'on every tile that plays pattern B'] : VOX_ROLES.find(q => q[0] === r) || VOX_ROLES[0];
const VOX_DEF = ['hook', 'break', 'drop', 'answer'];
const /* v1.0 AUTO roles: by how many vocals you have, in slot order: 1 = HOOK, 2 = HOOK + ANSWER, 3 = + DROP, 4 = + BREAK.
   A role you pick yourself (WHEN or the vocal plan) stays; the others keep following the preset */
  voxAuto = i => {
    if (isChoir(S.vox[i])) return 'hook'; /* v1.830 a choir pad backs the lead */
    const filled = S.vox.map((q, k) => (q.buf && !isChoir(q) ? k : -1)).filter(k => k >= 0),
      r = filled.indexOf(i);
    return r < 0 ? VOX_DEF[i] || 'off' : ['hook', 'answer', 'drop', 'break'][r] || 'every';
  },
  voxRole = i => (S.voxManual && S.voxManual[i] && S.voxPlan && S.voxPlan[i]) || voxAuto(i);
/* v1.0 LENGTH-AWARE vocals: how many bars a vocal lasts, and the hook/answer cycle that fits them without cutting anyone off */
const pow2up = n => (n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 8 ? 8 : 16);
function voxBars(k) {
  const q = S.vox[k];
  if (!q || !q.buf) return 1;
  const rate = Math.pow(2, (q.tune || 0) / 12),
    d = (q.buf.duration / rate) * (q.stut ? 1.6 : 1);
  return Math.max(1, Math.ceil(d / ((4 * 60) / S.bpm) - 0.05));
}
function voxCycle() {
  const hooks = S.vox.map((q, k) => (q.buf && voxRole(k) === 'hook' ? k : -1)).filter(k => k >= 0),
    h = hooks.find(k => !isChoir(S.vox[k])) ?? hooks[0] ?? -1,
    a = S.vox.findIndex((q, k) => q.buf && voxRole(k) === 'answer'),
    Lh = h >= 0 ? voxBars(h) : 1,
    La = a >= 0 ? voxBars(a) : 0;
  return { C: Math.max(2, Math.min(16, pow2up(Lh + La))), Lh };
}
function voxSpacing(k) {
  return Math.max(4, pow2up(voxBars(k)));
}
/* v1.127 THE VOCAL STORY (inside the plan you picked, no new buttons): a short tease early on (a word or two into the echo, chopped in
   PARIS and JACK), the full line once the first time the HOOK comes, every time in the PEAK (a little choir in PHILLY) */
const voxStory = () => S.packMoves !== false && S.mode === 'track';
function voxFires(b) {
  if (!b || S.mode !== 'track' || b.voxMode === 'none' || (b.mute && b.mute.vox && !b.voxThin)) return [];
  const id = b.secId,
    i = b.i || 0,
    out = [];
  if (b.voxThin && i % 4 !== 0) return [];
  S.vox.forEach((q, k) => {
    if (!q.buf) return;
    const r = voxRole(k);
    const Y = voxCycle(),
      hp = id === 'hook' || id === 'peak' || VOX_SLOT === 'B'; /* pattern B's own vocal sings wherever pattern B plays */
    if (
      (r === 'hook' &&
        hp &&
        i % Y.C === 0 &&
        !(voxStory() && id === 'hook' && ((S.visits || {})[S.blk] || 1) <= 1 && i > 0)) ||
      (r === 'answer' && hp && i % Y.C === Y.Lh) ||
      (r === 'drop' && i === 0 && (hp || id === 'grvB')) ||
      (r === 'break' && id === 'break' && i % Math.max(2, pow2up(voxBars(k))) === 0) ||
      (r === 'intro' && (id === 'intro' || id === 'outro') && i % voxSpacing(k) === 2) ||
      (r === 'every' && ['grvA', 'grvB', 'hook', 'peak'].includes(id) && i % voxSpacing(k) === 0)
    )
      out.push(k);
  });
  /* v0.231: the block's VOCALS setting: only the HOOK vocal, or a last-bar echo throw / reversed vocal into the next block */
  if (b.voxForce && !out.length && i % 2 === 0) {
    const k = S.vox.findIndex(q => q.buf);
    if (k >= 0) out.push(k);
  }
  let res = out;
  if (b.voxMode === 'hookonly') res = out.filter(k => voxRole(k) === 'hook');
  else if ((b.voxMode === 'echo' || b.voxMode === 'rev') && i === 7) {
    const k = S.vox.findIndex(q => q.buf);
    if (k >= 0 && !out.includes(k)) res = out.concat(k);
  }
  /* v1.0 ONE VOCAL AT A TIME in the song: at most one vocal per bar, picked by role (drop, then hook, answer, break, every, intro) */
  const PRI = ['drop', 'hook', 'answer', 'break', 'every', 'intro'];
  return voxLeadAndChoir(res.sort((a, c) => PRI.indexOf(voxRole(a)) - PRI.indexOf(voxRole(c))));
}
/* v1.830 one lead voice at a time, plus one CHOIR pad behind it */
const voxLeadAndChoir = ks =>
  [ks.find(k => !isChoir(S.vox[k])), ks.find(k => isChoir(S.vox[k]))].filter(k => k !== undefined);
/* VOCAL PLANS: one tap arranges one take over the whole song. The take is copied into free vocal slots (never over a vocal you recorded or loaded yourself),
   each copy with its own sound and its own place in the song. Picking another plan replaces the copies of the last one. */
const VOX_PLANS = [
  [
    'one',
    'ONE LINE, WHOLE SONG',
    'clean in the chorus, echo in the break, chopped on the drops, dreamy at the start',
    [
      ['hook', null],
      ['break', 'dub'],
      ['drop', 'stutter'],
      ['intro', 'dreamy']
    ]
  ],
  [
    'canon',
    'CANON',
    'your line sung three times, each one coming in later: a little gospel choir in the hook and the peak',
    [['hook', 'canon']]
  ],
  [
    'call',
    'CALL AND ANSWER',
    'you sing, a robot voice answers',
    [
      ['hook', null],
      ['answer', 'vocoder']
    ]
  ],
  ['chorus', 'JUST THE CHORUS', 'only in the hook and the peak', [['hook', null]]],
  [
    'robot',
    'ROBOT DISCO',
    'vocoder in the chorus, talkbox in the break',
    [
      ['hook', 'vocoder'],
      ['break', 'talkbox']
    ]
  ]
];
function voxPlanApply(i, id) {
  const P = VOX_PLANS.find(q => q[0] === id),
    src = S.vox[i];
  if (!P || !src || !src.buf) return 0;
  S.voxPlan = S.voxPlan || S.vox.map((_, j) => voxRole(j));
  S.voxManual = S.voxManual || [];
  S.vox.forEach((q, k) => {
    if (k !== i && q.plan) {
      q.buf = null;
      q.bufOrig = null;
      q.trim = null;
      q.bufR = null;
      q.bufT = null;
      q.bufF = null;
      q.name = null;
      q.plan = false;
      S.voxManual[k] = false;
    }
  });
  const free = S.vox.map((q, k) => k).filter(k => k !== i && !S.vox[k].buf);
  let n = 0;
  P[3].forEach(([role, sty], j) => {
    const k = j === 0 ? i : free.shift();
    if (k == null) return;
    const q = S.vox[k];
    if (j > 0)
      Object.assign(q, {
        buf: src.buf,
        bufOrig: null,
        trim: null,
        bufR: null,
        bufT: null,
        bufF: null,
        name: src.name,
        plan: true,
        fix: src.fix,
        tn: src.tn,
        tnH: src.tnH,
        tune: src.tune || 0
      });
    if (sty && sty !== 'canon') voxStyApply(q, sty);
    else if (j > 0 || sty === 'canon') voxStyApply(q, 'clean');
    q.canon = sty === 'canon';
    S.voxPlan[k] = role;
    S.voxManual[k] = true;
    n++;
  });
  src.planId = id;
  return n;
}
function voxPlans(i) {
  sheet(b => {
    b.append(el('h2', '', 'VOCAL PLAN'), el('p', '', 'One tap puts your line in the right places of the song.'));
    const g = pickRow(
      'vstyles',
      VOX_PLANS.map(([id, n]) => [id, n]),
      S.vox[i].planId,
      id => {
        const P = VOX_PLANS.find(q => q[0] === id),
          n = P[1],
          d = P[2],
          k = voxPlanApply(i, id);
        saveSoon();
        refresh();
        closeSheet();
        toast(n + ': ' + d + (k < P[3].length ? ' (some slots were taken)' : ''));
        if (typeof sgtSay === 'function') sgtSay('Plan set. Hear it in SONG mode.');
      }
    );
    b.append(
      g,
      row(
        btn('◂ BACK', () => voxSheet(i, 'when')),
        btn('DONE', closeSheet, 'gold')
      )
    );
  });
}
function voxPlanSheet() {
  sheet(b => {
    b.classList.add('libbox');
    b.append(
      el('h2', '', 'WHERE THEY PLAY'),
      el('p', '', 'Tap a vocal to pick its place in the song.')
    );
    const L = el('div', 'liblist');
    S.vox.forEach((q, k) => {
      const r = el('div', 'librow'),
        R = voxRoleOf(voxRole(k));
      if (!q.buf) return;
      const rb = el('button', 'libname');
      rb.append(el('b', '', (q.name || 'VOCAL ' + (k + 1)).slice(0, 22) + ' → ' + R[1]), el('small', '', R[2]));
      rb.addEventListener('click', () => voxSheet(k, 'when'));
      const pl = btn('▶', () => {
        ensureAudio();
        playVox(k, ctx.currentTime + 0.02);
      });
      r.append(rb, pl);
      L.append(r);
    });
    b.append(
      L,
      el('p', 'minehint', 'Tip: with two vocals, HOOK and ANSWER take turns.'),
      row(btn('DONE', closeSheet, 'gold'))
    );
  });
}

/* v1.0 the groove (before song mode) plays each vocal by its ROLE, in a 4-bar mini version of the song: one vocal per bar, never two at once */
function voxGrooveFires(bar) {
  const c = bar % 4,
    out = [];
  S.vox.forEach((q, k) => {
    if (!q.buf) return;
    const r = voxRole(k);
    const Y = voxCycle(),
      sp = voxSpacing(k),
      lo = Math.max(8, sp * 2);
    if (
      (r === 'hook' && bar % Y.C === 0) ||
      (r === 'answer' && bar % Y.C === Y.Lh) ||
      ((r === 'drop' || r === 'every') && bar % sp === 0) ||
      (r === 'break' && bar % lo === 2) ||
      (r === 'intro' && bar % lo === lo - 2)
    )
      out.push(k);
  });
  const PRI = ['drop', 'hook', 'answer', 'break', 'every', 'intro'];
  return voxLeadAndChoir(out.sort((a, b) => PRI.indexOf(voxRole(a)) - PRI.indexOf(voxRole(b))));
}
