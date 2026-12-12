/* ---------- TONIGHT (dev): one sitting of listening for what just shipped ----------
   Wim, 2026-12-12: "a nice easy to use test suite" = to LISTEN in the app tonight.
   A short queue over today's unheard work (FIT, GROWN flavours, LOOP 8, ladder
   SPREAD, MAGNET, fresh deals, FOLLOW/COLOUR). Same groove, sides switch live
   while it plays; one plain question per item; stars advance and auto-play the
   next; results in localStorage 'dd_tonight', version-stamped, COPY gives plain
   text to paste back. Reuses REVIEW's owner rules: the groove you had is put
   back on leaving (revTake/revGive via revClosed), one owner of the sound. */
const TN_KEY = 'dd_tonight';
/* kind: fit (sides = FIT amounts), grown (sides = flavours), loop (sides = loop8),
   ladder (buried vs GENTLE), follow (sides = modes), colour (sides = colours),
   groove (as dealt, no sides). seed+pack deal the same groove every visit. */
const TONIGHT = [
  {
    id: 'fit-gentle-1',
    g: 'FIT',
    t: 'FIT GENTLE',
    q: 'Still your hook, just tidier?',
    kind: 'fit',
    sides: [0, 1],
    seed: 711,
    pack: 'philly'
  },
  {
    id: 'fit-tight-1',
    g: 'FIT',
    t: 'FIT TIGHT',
    q: 'Too far, or just right?',
    kind: 'fit',
    sides: [1, 2],
    seed: 711,
    pack: 'philly'
  },
  {
    id: 'fit-all-2',
    g: 'FIT',
    t: 'FIT, ANOTHER HOOK',
    q: 'Which one would you keep?',
    kind: 'fit',
    sides: [0, 1, 2],
    seed: 1234,
    pack: 'modern'
  },
  {
    id: 'grown-line',
    g: 'GROWN',
    t: 'GROWN LINE',
    q: 'Can you sing it back?',
    kind: 'grown',
    sides: [0],
    seed: 902,
    pack: 'rink'
  },
  {
    id: 'grown-arp-straight',
    g: 'GROWN',
    t: 'GROWN ARP, STRAIGHT DISCO',
    q: 'A gesture, not a texture — right?',
    kind: 'grown',
    sides: [0, 1],
    seed: 902,
    pack: 'rink'
  },
  {
    id: 'grown-cosmic',
    g: 'GROWN',
    t: 'GROWN IN COSMIC',
    q: 'Line, arp or answer — which lives here?',
    kind: 'grown',
    sides: [0, 1, 2],
    seed: 555,
    pack: 'cosmic'
  },
  {
    id: 'grown-italo-arp',
    g: 'GROWN',
    t: 'GROWN ARP, ITALO',
    q: 'Full arp texture: too much, or home?',
    kind: 'grown',
    sides: [1, 2],
    seed: 818,
    pack: 'italo'
  },
  {
    id: 'loop-8',
    g: 'LOOP',
    t: 'LOOP 4 vs 8',
    q: 'More alive in 8?',
    kind: 'loop',
    sides: [false, true],
    seed: 640,
    pack: 'paris'
  },
  {
    id: 'loop-magnet',
    g: 'LOOP',
    t: 'LOOP 8, SECOND HALF',
    q: 'Bar 6 breathes — musical, or a hole?',
    kind: 'loop',
    sides: [true],
    seed: 640,
    pack: 'paris'
  },
  {
    id: 'ladder',
    g: 'REGISTER',
    t: 'LADDER SPREAD',
    q: 'Hook climbs out of the strings?',
    kind: 'ladder',
    sides: [0, 1],
    seed: 711,
    pack: 'philly'
  },
  {
    id: 'follow',
    g: 'CHORDS',
    t: 'FOLLOW',
    q: 'Hook over moving chords: written, home or snap?',
    kind: 'follow',
    sides: [null, 'home', 'snap'],
    seed: 1234,
    pack: 'modern'
  },
  {
    id: 'colour',
    g: 'CHORDS',
    t: 'COLOUR',
    q: 'Triads, 6/9 or 9ths for this groove?',
    kind: 'colour',
    sides: ['triad', 'six', 'nine'],
    seed: 902,
    pack: 'rink'
  },
  {
    id: 'fresh-1',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 1',
    q: 'Space to breathe, or too empty?',
    kind: 'groove',
    sides: [0],
    seed: 2001,
    pack: 'philly'
  },
  {
    id: 'fresh-2',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 2',
    q: 'Does the hook sit with the bass?',
    kind: 'groove',
    sides: [0],
    seed: 2002,
    pack: 'cosmic'
  },
  {
    id: 'fresh-3',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 3',
    q: 'Would you keep building on this?',
    kind: 'groove',
    sides: [0],
    seed: 2003,
    pack: 'paris'
  },
  {
    id: 'fresh-4',
    g: 'FRESH DEALS',
    t: 'FRESH DEAL 4',
    q: 'Anything rubbing or cheezy?',
    kind: 'groove',
    sides: [0],
    seed: 2004,
    pack: 'modern'
  }
];
const TN_SIDE = {
  fit: a => ['OFF', 'GENTLE', 'TIGHT'][a],
  grown: f => ['LINE', 'ARP', 'ANSWER'][f],
  loop: v => (v ? 'LOOP 8' : 'LOOP 4'),
  ladder: a => (a ? 'GENTLE (LADDER)' : 'BURIED'),
  follow: m => (m ? FOLLOW_N[m] : 'AS WRITTEN'),
  colour: c => COLOUR_N[c] || c,
  groove: () => 'PLAY'
};
let TN = null;
const tnLoad = () => revStore(TN_KEY);
const tnSave = R => revPut(TN_KEY, R);
function tnRng(seed) {
  let s = 1000 + (seed % 100000) * 7919;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}
/* deal the item's groove and capture what the sides switch between */
function tnSetup(x) {
  revDeal(x.seed, PACK_BY[x.pack]);
  /* a dealt hook can be a rest-bar whisper; the question needs notes to judge */
  for (let k = 1; k < 6 && (S.players.lead.pat || []).filter(Boolean).length < 4; k++)
    revDeal(x.seed + k * 999, PACK_BY[x.pack]);
  S.mode = 'walk';
  S.loop8 = false;
  S.follow = {};
  const P = S.players.lead,
    base = hookPat64(P.pat),
    cur = { id: x.id, base, evs: {}, buried: null };
  if (x.kind === 'grown') x.sides.forEach(f => (cur.evs[f] = grownEv(tnRng(x.seed + f * 131), f)));
  if (x.kind === 'ladder') cur.buried = base.map(e => (e && e.c != null ? { ...e, c: e.c - 4 } : e ? { ...e } : null));
  TN.cur = cur;
}
function tnApply(x, side) {
  const P = S.players.lead,
    cur = TN.cur;
  if (!cur || cur.id !== x.id) tnSetup(x);
  const v = x.sides[side];
  if (x.kind === 'fit' || x.kind === 'ladder') {
    const from = x.kind === 'ladder' ? TN.cur.buried : TN.cur.base;
    P.pat = v ? fitToBassPat(from, v) || hookPat64(from) : hookPat64(from);
    P.patB = P.pat;
    P.kept = true;
  } else if (x.kind === 'grown') {
    P.spec = { ...(P.spec || {}), kind: 'riff', grown: 1, grownFlav: v, hookEv: TN.cur.evs[v] };
    P.kept = true;
    dropCache('lead');
    regen('lead');
  } else if (x.kind === 'loop') {
    S.loop8 = !!v;
  } else if (x.kind === 'follow') {
    S.follow = v ? { lead: v, hstr: v } : {};
    dropCache('lead');
    dropCache('hstr');
  } else if (x.kind === 'colour') {
    const K = S.players.keys;
    K.spec = { ...(K.spec || {}), col: v };
    ['keys', 'chank', 'hstr', 'lead'].forEach(dropCache);
  }
  dirty();
}
function tnPlay(x, side) {
  ensureAudio();
  TN.side = side;
  const live = S.playing && REV.playing === x.id && TN.cur && TN.cur.id === x.id;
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
    setTimeout(() => tnApply(x, side), 55);
    return;
  }
  REV.playing = x.id;
  revFadeStop(() => {
    tnSetup(x);
    tnApply(x, side);
    revStart();
  });
}
function tnText() {
  const R = tnLoad(),
    done = TONIGHT.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TONIGHT v' + VERSION + ' — ' + done.length + '/' + TONIGHT.length + ' rated'];
  TONIGHT.forEach(x => {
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
function tonightSheet() {
  ensureAudio();
  const R = tnLoad(),
    first = TONIGHT.findIndex(x => !(R[x.id] && R[x.id].st));
  TN = { i: first < 0 ? 0 : first, side: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, tonight: true };
  if (S.playing) revFadeStop();
  tnDraw();
}
function tnDraw() {
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = tnLoad(),
      x = TONIGHT[TN.i],
      r = R[x.id] || {},
      done = TONIGHT.filter(y => R[y.id] && R[y.id].st).length,
      playing = S.playing && REV.playing === x.id,
      put = o => {
        const R2 = tnLoad();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        tnSave(R2);
      },
      go = (d, play) => {
        const n = TN.i + d;
        if (n < 0) return;
        if (n >= TONIGHT.length) {
          TN.i = TONIGHT.length - 1;
          TN.say = 'That was the last one. COPY RESULTS and paste it to me.';
          return revFadeStop(tnDraw);
        }
        TN.i = n;
        TN.side = 0;
        TN.cur = null;
        if (play) {
          tnPlay(TONIGHT[n], 0);
          setTimeout(tnDraw, 200);
        } else revFadeStop(tnDraw);
      };
    b.append(
      el('h2', '', '🌙 TONIGHT'),
      el('p', 'revcov', TN.i + 1 + ' / ' + TONIGHT.length + ' · ' + done + ' rated · ' + x.g),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + (r.st ? ' · ' + '★'.repeat(r.st) : ''))
    );
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    const sideRow = el('div', 'frow revplay tnplay');
    x.sides.forEach((v, k) => {
      const bt = btn((playing && TN.side === k ? '▶ ' : '') + TN_SIDE[x.kind](v), () => {
        put({ side: TN_SIDE[x.kind](v) });
        tnPlay(x, k);
        setTimeout(tnDraw, 200);
      });
      if (playing && TN.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(tnDraw)));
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
          revCopy(tnText(), t => {
            TN.say = t;
            tnDraw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(nav, el('p', 'revsay', TN.say || 'Tap a side to hear it. A star moves on and plays the next.'));
  });
}
