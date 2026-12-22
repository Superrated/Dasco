/* ---------- UI audit Phase 8 (2026-12-22): SAVE MY SOUND ----------
   A sound is a layer's patch plus the dials that shape it: the PATTERN (sound) page's knob
   values, the FILTER's stored cutoff, the drums' KIT SOUND dials and the guitar's amp.
   Pattern knobs (what the part plays) and mix knobs (LEVEL, ECHO, SPACE, PUMP — the MIX
   step's job) are NOT part of a sound; they stay with the groove. Saved sounds live in
   localStorage (dd_mysnd, beside dd_mine / dd_mine2), appear as a MINE section in each
   layer's SOUND ▾, travel inside saved grooves that use them (snapshot/grooveApply) and
   in BACKUP (58-backup.js). Applying one writes the very stores the dials write, so a
   restored sound is the sound — the round-trip test compares plans, not just names. */
const MYSND_KEY = 'dd_mysnd';
function mysndAll() {
  try {
    return JSON.parse(localStorage.getItem(MYSND_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}
function mysndStore(m) {
  try {
    localStorage.setItem(MYSND_KEY, JSON.stringify(m));
  } catch (e) {
    quiet(e);
  }
}
const mysndList = p => mysndAll()[p] || [];
const MYSND_KITK = /^(tone|snap|dec)_/;
/* the dials that ARE the sound, by name, whatever tab they stand on (they were 'the sound page' until the tabs were
   re-sorted on 2026-12-22: a saved sound must not follow the layout). FILTER is not listed: its store is the raw cutoff in
   S.lpf, saved as-is below, so no dial conversion can blur it. LEVEL is the mix's. */
const MYSND_DIALS = {
  bass: ['PLUCK', 'NOTES', 'SLIDE', 'WEIGHT'],
  keys: ['ATTACK', 'NOTES', 'TONE', 'GRAIN', 'SPARKLE', 'PEAK'],
  chank: ['CHORUS', 'PHASER', 'PICK', 'DRIVE', 'AMP', 'RING', 'WAH', 'SYNC'],
  lead: ['NOTES', 'WOW', 'GLIDE', 'LAYER', 'CHORUS'],
  hstr: ['ATTACK', 'NOTES', 'TONE', 'PEAK'],
  perc: ['PITCH', 'WIDTH']
};
function mysndKnobs(p) {
  const save = S.kPg,
    out = [];
  try {
    for (const pg of ['notes', 'sound', 'mix']) {
      S.kPg = { ...(save || {}), [p]: pg };
      knobsFor(p).forEach(K => {
        if (!K.hidden && (MYSND_DIALS[p] || []).includes(K.l) && !out.some(x => x.l === K.l)) out.push(K);
      });
    }
  } catch (e) {
    quiet(e);
  } finally {
    S.kPg = save;
  }
  return out;
}
function mysndVals(p) {
  const out = {};
  mysndKnobs(p).forEach(K => {
    try {
      out[K.l] = Math.round(clamp(K.get(), 0, 1) * 1000) / 1000;
    } catch (e) {
      quiet(e);
    }
  });
  return out;
}
function mysndApplyVals(p, vals) {
  if (!vals) return;
  mysndKnobs(p).forEach(K => {
    if (vals[K.l] != null)
      try {
        K.set(vals[K.l]);
      } catch (e) {
        quiet(e);
      }
  });
}
/* the layer's sound as it stands now, unnamed. sig is the canonical form: two captures of
   the same sound share it, so a groove can recognise the MINE sound it is using. */
function mysndCapture(p) {
  const def = {
    snd: sndId(p),
    vals: p === 'drums' ? {} : mysndVals(p),
    lpf: S.lpf && S.lpf[p] != null ? S.lpf[p] : null,
    kit: null,
    amp: null
  };
  if (p === 'drums' && S.kn && S.kn.drums) {
    const kit = {};
    Object.keys(S.kn.drums).forEach(k => {
      if (MYSND_KITK.test(k)) kit[k] = S.kn.drums[k];
    });
    if (Object.keys(kit).length) def.kit = kit;
  }
  if (p === 'chank' && S.gtrAmp != null) def.amp = S.gtrAmp;
  def.sig = mysndSig(def);
  return def;
}
function mysndSig(def) {
  const sort = o =>
    o == null || typeof o !== 'object'
      ? o
      : Array.isArray(o)
        ? o.map(sort)
        : Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])]));
  const c = { ...def };
  delete c.name;
  delete c.sig;
  return JSON.stringify(sort(c));
}
const mysndCurrent = (p, def) => !!def && def.sig === mysndCapture(p).sig;
function mysndApply(p, def) {
  ensureAudio();
  pushHist(p);
  setSnd(p, def.snd); /* the patch, with its own side effects (kit load, keys regen) */
  if (p === 'chank' && def.amp != null) S.gtrAmp = def.amp;
  if (def.lpf != null) {
    S.lpf = S.lpf || {};
    S.lpf[p] = def.lpf;
    if (ctx)
      try {
        setLPF(p);
      } catch (e) {
        quiet(e);
      }
  }
  if (p === 'drums' && def.kit) {
    S.kn = S.kn || {};
    const d = (S.kn.drums = S.kn.drums || {});
    Object.keys(d).forEach(k => {
      if (MYSND_KITK.test(k)) delete d[k];
    });
    Object.assign(d, JSON.parse(JSON.stringify(def.kit)));
  }
  mysndApplyVals(p, def.vals);
  if (ctx) applySounds();
  saveSoon();
}
/* the MINE sounds this groove is using right now, per part — snapshot() embeds them, so a
   groove shared to another phone brings its sounds with it */
function mysndInUse() {
  const out = {};
  PL.forEach(p => {
    try {
      const sig = mysndCapture(p).sig,
        hit = mysndList(p).find(d => d.sig === sig);
      if (hit) out[p] = JSON.parse(JSON.stringify(hit));
    } catch (e) {
      quiet(e);
    }
  });
  return out;
}
/* sounds arriving from a groove or a backup join the library; one you already have (same
   part, same name) stays as it is — the restore rule for cards and grooves alike */
function mysndMerge(map) {
  if (!map || typeof map !== 'object') return 0;
  const all = mysndAll();
  let n = 0;
  Object.keys(map).forEach(p => {
    if (!PL.includes(p) || !Array.isArray(map[p])) return;
    const list = (all[p] = all[p] || []);
    map[p].forEach(d => {
      if (d && d.name && d.snd && !list.some(x => x.name === d.name)) {
        const c = JSON.parse(JSON.stringify(d));
        if (!c.sig) c.sig = mysndSig(c);
        list.push(c);
        n++;
      }
    });
  });
  if (n) mysndStore(all);
  return n;
}
function mysndSaveSheet(p) {
  sheet(b => {
    b.classList.add('smallbox');
    const nm = el('input');
    nm.type = 'text';
    nm.value = sndName(p);
    nm.maxLength = 40;
    const ask = el('div');
    b.append(
      el('h2', '', 'SAVE MY SOUND'),
      el(
        'p',
        '',
        'Your ' +
          (WLABEL[p] || p) +
          ' sound as it stands: ' +
          sndName(p) +
          ' with your sound dials. It waits in SOUND ▾ under MINE, and travels with your grooves and backups. What the part plays, and its mix, stay with the groove.'
      ),
      nm,
      ask,
      row(
        btn('CANCEL', closeSheet),
        btn(
          'SAVE',
          () =>
            nameCheck(
              nm.value.trim() || sndName(p),
              mysndList(p).map(x => x.name),
              ask,
              (n, replace) => {
                const all = mysndAll(),
                  list = (all[p] || []).filter(x => !replace || x.name !== n),
                  def = mysndCapture(p);
                def.name = n;
                list.unshift(def);
                all[p] = list;
                mysndStore(all);
                toast('Saved your sound "' + n + '"');
                closeSheet();
              }
            ),
          'gold'
        )
      )
    );
    setTimeout(() => {
      try {
        nm.focus();
        nm.select();
      } catch (e) {
        quiet(e);
      }
    }, 60);
  });
}
/* the MINE section of a layer's SOUND ▾ (built by sndSheet in 46c-walk-screen.js):
   tap a sound to put it on; the one you are hearing wears the gold; ✕ takes it out */
function mysndSection(b, p, all, back) {
  const list = mysndList(p);
  if (!list.length) return;
  b.append(el('h3', 'sndmineh', 'MINE · YOUR SOUNDS'));
  const cur = mysndCapture(p).sig;
  list.forEach(def => {
    const r = el('div', 'sndminerow'),
      x = btn(def.name, () => {
        mysndApply(p, def);
        if (!S.playing) start();
        sgtSay(def.name + ' — your sound, back on the ' + (WLABEL[p] || p) + '.');
        sndSheet(p, all, back);
      });
    if (def.sig === cur) x.classList.add('on');
    const del = btn('✕', () => {
      if (!confirm('Take "' + def.name + '" out of your sounds?')) return;
      const a = mysndAll();
      a[p] = (a[p] || []).filter(d => d.name !== def.name);
      mysndStore(a);
      sndSheet(p, all, back);
    });
    del.classList.add('sndminedel');
    del.setAttribute('aria-label', 'Delete ' + def.name);
    r.append(x, del);
    b.append(r);
  });
}
