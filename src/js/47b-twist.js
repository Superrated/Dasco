/* ---------- v1.440 TWIST, SNAP and REPORT A PROBLEM ----------
   🎲 TWIST (top bar): one tap gives the whole groove a bigger change: 3 or 4 of the playing parts get a new pattern from a fresh deal.
   The key, the tempo, every part's sound and the Sound World stay. The groove before the twist is kept: ↶ BEFORE TWIST in the SNAP row.
   📸 SNAP (top bar): a slim row of 4 slots under the top bar. An empty slot saves this moment; a full one brings it back; hold a slot to clear it.
   The slots are saved with the groove.
   REPORT A PROBLEM (MENU): version, phone, engine, audio, stutters and the last errors in one text, copied to paste in the chat. */
const TWIST_PARTS = ['drums', 'bass', 'keys', 'lead', 'perc', 'chank'];
let TWIST_UNDO = null;
function twist() {
  ensureAudio();
  const live = TWIST_PARTS.filter(p => S.players[p] && !S.players[p].mute && S.walk.cur[p]),
    pool = (live.length >= 3 ? live : TWIST_PARTS.filter(p => S.players[p] && !S.players[p].mute)).slice(),
    n = Math.min(pool.length, Math.random() < 0.5 ? 3 : 4),
    pick = [];
  while (pick.length < n && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  if (!pick.length) return sgtSay('Pick a few cards first, then TWIST.');
  walkInEnd();
  TWIST_UNDO = snapGroove();
  const done = [];
  pick.forEach(p => {
    try {
      /* v1.444 SYNERGY: dealt to fit the rest of the band (dealFit sees every part as already picked) */
      const snd = sndId(p),
        cur = S.walk.cur[p],
        st0 = S.walk.step;
      S.walk.step = WALK.length - 1;
      let cs;
      try {
        cs = dealFit(p).filter(c => !c.mine && (!cur || c.title !== cur.title || c.sub !== cur.sub));
      } finally {
        S.walk.step = st0;
      }
      if (!cs.length) return;
      const c = { ...cs[Math.floor(Math.random() * cs.length)], snd };
      pushHist(p);
      applyCard(c);
      done.push(p);
    } catch (e) {
      quiet(e);
    }
  });
  if (!S.playing) start();
  sgtSay(
    rnd(['Twisted! ', 'Shake it up! ', 'New moves: ']) +
      done.map(p => WLABEL[p] || p.toUpperCase()).join(', ') +
      '. ☰ MENU › 📸 SNAPSHOTS › ↶ BEFORE TWIST takes you back.'
  );
  snapRowDraw();
}
/* a moment of the groove: everything saved with a groove, without the slots themselves */
function snapGroove() {
  const o = snapshot();
  delete o.snaps;
  return o;
}
function snapLoad(s, what) {
  const keep = S.snaps;
  grooveApply({ s, name: S.loopName });
  S.snaps = keep;
  if (S.walk) S.walk.cards = S.walk.cards || {};
  dirty();
  refresh();
  if (S.mode === 'walk') refreshWalk();
  saveSoon();
  sgtSay(what);
}
function snapRowDraw() {
  const r = $('#snaprow');
  if (!r || r.hidden) return;
  r.textContent = '';
  S.snaps = Array.isArray(S.snaps) ? S.snaps : [null, null, null, null];
  S.snaps.forEach((s, k) => {
    const b = el('button', s ? 'on' : '', s ? '▶ ' + (k + 1) : '+ ' + (k + 1));
    let hold = 0,
      held = false;
    b.addEventListener('pointerdown', () => {
      held = false;
      if (!S.snaps[k]) return;
      hold = setTimeout(() => {
        held = true;
        S.snaps[k] = null;
        saveSoon();
        sgtSay('Slot ' + (k + 1) + ' cleared.');
        snapRowDraw();
      }, 650);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => b.addEventListener(e, () => clearTimeout(hold)));
    b.addEventListener('click', () => {
      if (held) return;
      if (!S.snaps[k]) {
        S.snaps[k] = snapGroove();
        saveSoon();
        sgtSay('Saved in slot ' + (k + 1) + '. Tap it to come back here; hold it to clear.');
        snapRowDraw();
      } else snapLoad(JSON.parse(JSON.stringify(S.snaps[k])), 'Back to slot ' + (k + 1) + '.');
    });
    r.append(b);
  });
  if (TWIST_UNDO) {
    const u = el('button', 'snapundo', '↶ BEFORE TWIST');
    u.addEventListener('click', () => {
      const s = TWIST_UNDO;
      TWIST_UNDO = null;
      snapLoad(s, 'As you were: back to before the twist.');
      snapRowDraw();
    });
    r.append(u);
  }
  /* v1.454 the row only shows while you use it: ✕ closes it */
  const x = el('button', 'snapx', '✕');
  x.addEventListener('click', () => snapToggle(false));
  r.append(x);
}
function snapToggle(on) {
  const r = $('#snaprow');
  r.hidden = on == null ? !r.hidden : !on;
  if (!r.hidden) {
    snapRowDraw();
    if (!(S.snaps || []).some(Boolean)) sgtSay('📸 Tap an empty slot to save this moment. Tap it later to come back.');
  }
}

/* REPORT A PROBLEM: what went wrong lately. quiet() and uncaught errors land in DBG_ERR (the last 12, each once) */
const DBG_ERR = [];
function dbgNote(kind, e) {
  try {
    const m = kind + ': ' + String((e && (e.message || e.reason)) || e).slice(0, 140);
    if (DBG_ERR.some(x => x.m === m)) return;
    DBG_ERR.push({ m, t: new Date().toTimeString().slice(0, 8) });
    if (DBG_ERR.length > 12) DBG_ERR.shift();
  } catch (x) {
    /* never throw from here */
  }
}
window.addEventListener('error', e => dbgNote('error', e.error || e.message));
window.addEventListener('unhandledrejection', e => dbgNote('promise', e.reason));
function dbgReport() {
  const ua = navigator.userAgent,
    phone = (ua.match(/\(([^)]+)\)/) || [0, ua])[1].slice(0, 70),
    A = ctx;
  return [
    'DISCO DASCO v' + VERSION + ' · ' + new Date().toLocaleString(),
    'Phone: ' + phone,
    'Screen: ' + innerWidth + '×' + innerHeight + ' @' + (devicePixelRatio || 1).toFixed(1),
    'Engine: ' +
      (typeof ecoFx === 'function' && ecoFx() ? 'LIGHT' : 'RICH') +
      (A
        ? ' · ' + A.sampleRate + ' Hz · ' + A.state + ' · latency ' + Math.round(((A.baseLatency || 0) + (A.outputLatency || 0)) * 1000) + ' ms'
        : ' · no audio yet'),
    'Groove: ' + S.bpm + ' BPM · ' + keyLabel() + ' · ' + (S.world || '-') + ' · pack ' + (S.pack || '-') + ' · ' + S.mode + (S.playing ? ' · playing' : ''),
    'Stutters: ' + (clockTick.stutters || 0) + ' since start',
    'Errors: ' + (DBG_ERR.length ? '' : 'none'),
    ...DBG_ERR.map(x => '  ' + x.t + ' ' + x.m)
  ].join('\n');
}
function reportSheet() {
  const txt = dbgReport();
  sheet(b => {
    const ta = el('textarea', 'dbgtxt');
    ta.readOnly = true;
    ta.value = txt;
    ta.rows = 11;
    const st = el('p', '', 'Copy this and paste it in the chat, with what you did and what went wrong.');
    b.append(
      el('h2', '', 'REPORT A PROBLEM'),
      st,
      ta,
      row(
        btn(
          '📋 COPY',
          async () => {
            try {
              await navigator.clipboard.writeText(txt);
              st.textContent = 'Copied! Paste it in the chat.';
            } catch (e) {
              ta.select();
              try {
                document.execCommand('copy');
                st.textContent = 'Copied! Paste it in the chat.';
              } catch (x) {
                st.textContent = 'Select the text and copy it.';
              }
            }
          },
          'gold'
        ),
        btn('CLOSE', closeSheet)
      )
    );
  });
}
