/* ---------- PATCH PREVIEW (dev): the zero-overhead quality pass, heard before it ships ----------
   Wim, 2026-12-12: retune the sore spots (strings tiny/harsh, hooks bright) with parameter values only —
   no new voices, nodes or per-sample work — and let him judge A/B before any of it becomes the default.
   Same groove per item, sides switch live: NOW is the patch as shipped, WARMER is the B side
   (strings: STRP_B registrations + MICFG_B filters + LEADP_B Plaits cuts behind PATCH_B, 45-sounds.js;
   hooks: HOOK2_B filter factors, applied by ppHookB and put back exactly). One plain question per item,
   stars advance and auto-play the next, results in localStorage 'dd_patchprev', COPY RESULTS pastes back.
   Leaving the sheet (ppClosed, called by closeSheet) always restores the A side; defaults never change here.
   Reuses REVIEW's owner rules: the groove you had is put back on leaving (revTake/revGive via revClosed). */
const PP_KEY = 'dd_patchprev';
const PATCH_PREV = [
  {
    id: 'str-solina',
    kind: 'str',
    snd: 'solina',
    t: 'SOLINA STRINGS',
    q: 'Strings with a body — or just darker?',
    seed: 4101,
    pack: 'philly'
  },
  {
    id: 'str-philly',
    kind: 'str',
    snd: 'philly',
    t: 'PHILLY STRINGS',
    q: 'Strings with a body — or just darker?',
    seed: 4102,
    pack: 'philly'
  },
  {
    id: 'str-polysix',
    kind: 'str',
    snd: 'polysix',
    t: 'POLYSIX STRINGS',
    q: 'Strings with a body — or just darker?',
    seed: 4103,
    pack: 'modern'
  },
  {
    id: 'str-obx',
    kind: 'str',
    snd: 'obx',
    t: 'OB-X STRINGS',
    q: 'Strings with a body — or just darker?',
    seed: 4104,
    pack: 'paris'
  },
  {
    id: 'str-pstr',
    kind: 'str',
    snd: 'pstr',
    t: 'SOFT STRINGS',
    q: 'Strings with a body — or just darker?',
    seed: 4105,
    pack: 'rink'
  },
  {
    id: 'hk-synclead',
    kind: 'hook',
    snd: 'synclead',
    t: 'SYNC LEAD',
    q: 'Same hook, less harsh — or did it lose its bite?',
    seed: 4111,
    pack: 'philly'
  },
  {
    id: 'hk-widestab',
    kind: 'hook',
    snd: 'widestab',
    t: 'WIDE STAB',
    q: 'Same hook, less harsh — or did it lose its bite?',
    seed: 4112,
    pack: 'modern'
  },
  {
    id: 'hk-frenchfilter',
    kind: 'hook',
    snd: 'frenchfilter',
    t: 'FRENCH FILTER',
    q: 'Same hook, less harsh — or did it lose its bite?',
    seed: 4113,
    pack: 'paris'
  },
  {
    id: 'hk-minilead',
    kind: 'hook',
    snd: 'minilead',
    t: 'MINI LEAD',
    q: 'Same hook, less harsh — or did it lose its bite?',
    seed: 4114,
    pack: 'rink'
  },
  {
    id: 'hk-odyssey',
    kind: 'hook',
    snd: 'odyssey',
    t: 'ODYSSEY LEAD',
    q: 'Same hook, less harsh — or did it lose its bite?',
    seed: 4115,
    pack: 'philly'
  },
  {
    id: 'hk-nupluck',
    kind: 'hook',
    snd: 'nupluck',
    t: 'NU PLUCK',
    q: 'Same hook, less harsh — or did it lose its bite?',
    seed: 4116,
    pack: 'modern'
  }
];
const PP_SIDE = ['NOW', 'WARMER'];
let PP = null;
const ppLoad = () => revStore(PP_KEY);
const ppSave = R => revPut(PP_KEY, R);
/* deal the item's groove with its sound forced; the judged part must have notes to judge */
function ppSetup(x) {
  revDeal(x.seed, PACK_BY[x.pack]);
  const part = x.kind === 'str' ? 'hstr' : 'lead';
  for (let k = 1; k < 6 && (S.players[part].pat || []).filter(Boolean).length < 4; k++)
    revDeal(x.seed + k * 999, PACK_BY[x.pack]);
  S.mode = 'walk';
  S.loop8 = false;
  /* v1.755 (Wim on item 1: 'didnt hear things'): a full groove buries the pad being judged - same stripped bed as
     REVIEW's ctx mode (revKeepOnly): drums + bass + the judged part, everything else muted. Leaving the sheet
     restores the take (ppClosed -> revClosed), mutes included, exactly like a REVIEW item. */
  revKeepOnly(['drums', 'bass', part]);
  setSnd(part, x.snd);
  PP.cur = { id: x.id };
}
/* side 0 = NOW (the shipped values), side 1 = WARMER (the B side of this item's family) */
function ppApply(x, side) {
  if (!PP.cur || PP.cur.id !== x.id) ppSetup(x);
  if (x.kind === 'str') {
    ppHookB(false);
    PATCH_B = side === 1;
  } else {
    PATCH_B = false;
    ppHookB(side === 1);
  }
  if (typeof miCfg === 'function') miCfg();
  dirty();
}
function ppPlay(x, side) {
  ensureAudio();
  PP.side = side;
  const live = S.playing && REV.playing === x.id && PP.cur && PP.cur.id === x.id;
  if (live) {
    /* instant switch on the same groove, short dip so the change is the music */
    try {
      const g = M.out.gain,
        now = ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(g.value, now);
      g.linearRampToValueAtTime(0.0001, now + 0.05);
      g.linearRampToValueAtTime(1, now + 0.16);
    } catch (e) {
      quiet(e);
    }
    setTimeout(() => ppApply(x, side), 55);
    return;
  }
  REV.playing = x.id;
  revFadeStop(() => {
    ppSetup(x);
    ppApply(x, side);
    revStart();
  });
}
/* called by closeSheet, before revClosed puts the groove back: the borrowed values go back first */
function ppClosed() {
  if (!PP) return;
  PP = null;
  PATCH_B = false;
  if (typeof ppHookB === 'function') ppHookB(false);
  if (typeof miCfg === 'function') miCfg();
}
function ppText() {
  const R = ppLoad(),
    done = PATCH_PREV.filter(x => R[x.id] && R[x.id].st);
  const lines = ['PATCH PREVIEW v' + VERSION + ' — ' + done.length + '/' + PATCH_PREV.length + ' rated'];
  PATCH_PREV.forEach((x, i) => {
    if (x.kind === 'hook' && PATCH_PREV[i - 1].kind === 'str') lines.push('— HOOKS —');
    const r = R[x.id] || {};
    lines.push(
      x.id +
        ' | ' +
        (r.st ? r.st + '★' : '-') +
        ' | ' +
        x.t +
        ' — ' +
        x.q +
        (r.side ? ' | heard last: ' + r.side : '') +
        (r.c ? ' | ' + r.c : '')
    );
  });
  return lines.join('\n');
}
function patchPrevSheet() {
  ensureAudio();
  const R = ppLoad(),
    first = PATCH_PREV.findIndex(x => !(R[x.id] && R[x.id].st));
  PP = { i: first < 0 ? 0 : first, side: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, patchprev: true };
  if (S.playing) revFadeStop();
  ppDraw();
}
function ppDraw() {
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = ppLoad(),
      x = PATCH_PREV[PP.i],
      r = R[x.id] || {},
      done = PATCH_PREV.filter(y => R[y.id] && R[y.id].st).length,
      playing = S.playing && REV.playing === x.id,
      put = o => {
        const R2 = ppLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        ppSave(R2);
      },
      go = (d, play) => {
        const n = PP.i + d;
        if (n < 0) return;
        if (n >= PATCH_PREV.length) {
          PP.i = PATCH_PREV.length - 1;
          PP.say = 'That was the last one. COPY RESULTS and paste it to me.';
          return revFadeStop(ppDraw);
        }
        PP.i = n;
        PP.side = 0;
        PP.cur = null;
        if (play) {
          ppPlay(PATCH_PREV[n], 0);
          setTimeout(ppDraw, 200);
        } else revFadeStop(ppDraw);
      };
    b.append(
      el('h2', '', '🎛 PATCH PREVIEW'),
      el(
        'p',
        'revcov',
        PP.i + 1 + ' / ' + PATCH_PREV.length + ' · ' + done + ' rated · ' + (x.kind === 'str' ? 'STRINGS' : 'HOOKS')
      ),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + (r.st ? ' · ' + '★'.repeat(r.st) : ''))
    );
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    const sideRow = el('div', 'frow revplay tnplay');
    [0, 1].forEach(k => {
      const bt = btn((playing && PP.side === k ? '▶ ' : '') + PP_SIDE[k], () => {
        put({ side: PP_SIDE[k] });
        ppPlay(x, k);
        setTimeout(ppDraw, 200);
      });
      if (playing && PP.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(ppDraw)));
    b.append(sideRow);
    const starRow = el('div', 'frow revstars');
    [1, 2, 3, 4, 5].forEach(n => {
      const bt = btn(n + '★', () => {
        put({ st: n });
        go(1, true);
      });
      if (r.st >= n) bt.classList.add('on');
      starRow.append(bt);
    });
    b.append(starRow);
    const cm = el('textarea', 'revcm');
    cm.rows = 2;
    cm.maxLength = 300;
    cm.placeholder = 'Comment (saved as you type, then tap a star)';
    cm.value = r.c || '';
    cm.addEventListener('input', () => put({ c: cm.value.trim() }));
    b.append(cm);
    const nav = row(
      btn('◀ BACK', () => go(-1)),
      btn('SKIP ▸', () => go(1, true)),
      btn(
        '📋 COPY RESULTS',
        () =>
          revCopy(ppText(), t => {
            PP.say = t;
            ppDraw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(
      nav,
      el('p', 'revsay', PP.say || 'You hear drums, bass and the sound being judged. Tap NOW or WARMER to hear that side. A star moves on and plays the next.')
    );
  });
}
