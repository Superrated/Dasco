/* ---------- TONIGHT 3 (dev): the rewritten basslines, old line vs new line ----------
   Wim, 2026-12-12: the v1.754 bass batch rewrote the 11 worst BASS_LIB cards in place
   (funk 2, italo 0, one 2, dub 5, dub 4, after 3, bounce 3, bounce 1, offbeat 11, chic 6,
   moog 0) but only its behaviour changes got TONIGHT TWO items — the lines themselves
   were never A/B'd, so they get their own suite here. The OLD strings below are the exact
   pre-batch library values, taken from git commit 21d4973^ (the tree before the bass
   batch landed as v1.754), evaluated as the old app built them (the library's own
   BASS_ANSWER transform included — after 3's old string is the answered one). They live
   only in this file; BASS_LIB is never renumbered or touched. GEN.bass reads them only
   while BASS_OLD3 is on (22-pattern-libraries.js), and the flag resets on leaving.
   Four items, one style group each; a group with several rewritten cards gets a line
   stepper so every rewritten card can be heard. The bed is drums + bass only
   (revKeepOnly, the PATCH PREVIEW isolation pattern): Wim on TONIGHT TWO's appr-bass
   item — "bass patterns is hard to discern". Generated approaches stay off in here
   (APPR_OFF): the written line is the whole judgement. Same machinery as TONIGHT TWO /
   PATCH PREVIEW: seeded groove per item, sides switch live, stars advance + auto-play,
   results in localStorage 'dd_tonight3', COPY RESULTS pastes back, REVIEW's owner rules
   put your groove back on leaving. TONIGHT TWO's queue and code are untouched. */
const TN3_KEY = 'dd_tonight3';
const TN3_OLD = {
  chic: { 6: '0 0 2 A,3 o 1,6 0 1,8 5 2 A,13 b 1,16 0 2 A,19 o 1,22 0 1,24 3 2 A,30 o 1,32 0 2 A,35 o 1,38 0 1,40 5 2 A,45 b 1,48 0 2 A,51 o 1,54 0 1,56 5 1 A,58 b 1,59 o 1,60 x,61 5 1,62 4 1,63 <0 1' },
  funk: { 2: '0 l 1 A,1 o 1 p,4 o 1 p,9 o 1 p,12 o 1 p,16 l 1 A,17 o 1 p,20 o 1 p,25 o 1 p,30 3 1,32 l 1 A,33 o 1 p,36 o 1 p,41 o 1 p,44 o 1 p,48 l 1 A,49 o 1 p,52 o 1 p,56 l 1 A,57 o 1 p,58 x,59 5 1,60 o 1 p,61 b 1,62 5 1,63 <0 1' },
  italo: { 0: '0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 5 1 A,25 5 1 5,26 o 1,27 o 1 5,28 3 1 A,29 3 1 5,30 o 1,31 <0 1' },
  one: { 2: '0 l 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 l 2 A,18 o 1,22 o 1,24 l 1,25 0 1,26 o 1,27 0 1,28 l 1,29 5 1,30 o 1,31 <0 1' },
  moog: { 0: '0 0 2 A,2 o 2,4 5 2,6 b 2,8 0 2 A,10 o 2,12 5 2,14 b 2,16 0 2 A,18 o 2,20 5 2,22 b 2,24 4 2 A,26 5 2,28 b 2,30 o 2 /' },
  offbeat: { 11: '2 o 2 A,6 o 2,10 0 2,14 o 2,18 o 2 A,22 o 2,26 5 2,30 o 2,34 o 2 A,38 o 2,42 0 2,46 o 2,50 o 2 A,54 b 2,58 5 2,62 o 2' },
  dub: { 4: '0 0 4 A,4 x,6 0 1 q,8 o 2 p,11 x,12 0 2,14 x,16 0 4 A,20 x,22 0 1 q,24 5 2,27 x,28 b 2,30 x,32 0 4 A,36 x,38 0 1 q,40 o 2 p,43 x,44 0 2,46 x,48 0 4 A,52 x,54 0 1 q,56 o 1 p,57 x,58 5 1,60 b 1,61 x,62 <0 2', 5: '0 l 3 A,3 x,4 0 1,6 o 1 p,8 x,10 0 2,13 x,14 0 1 q,16 l 3 A,19 x,20 0 1,22 o 1 p,24 x,26 5 2,29 x,30 b 1 q,32 l 3 A,35 x,36 0 1,38 o 1 p,40 x,42 0 2,45 x,46 0 1 q,48 l 3 A,51 x,52 0 1,54 o 1 p,56 x,57 0 1,58 5 1,59 x,60 b 1,61 o 1,62 <0 2' },
  after: { 3: '0 0 1 A,1 o 1 A,4 0 1 A,5 o 1 A,8 0 1 A,9 o 1 A,12 0 1 A,13 o 1 A,16 0 1 A,17 o 1 A,20 0 1 A,21 o 1 A,24 0 1 A,25 o 1 A,28 0 1 A,29 5 1 A,32 0 1 A,33 o 1 A,36 0 1 A,37 o 1 A,40 0 1 A,41 o 1 A,44 0 1 A,45 o 1 A,48 5 1,49 o 1 A,52 5 1,53 o 1 A,56 b 1,57 5 1 A,60 o 1,61 5 1 A,63 <0 1 q' },
  bounce: { 1: '2 0 1 A,3 o 1 6,6 0 1 A,7 o 1 6,10 0 1 A,11 o 1 6,14 5 1 A,15 b 1 6,18 0 1 A,19 o 1 6,22 0 1 A,23 o 1 6,26 3 1 A,27 o 1 6,30 5 1 A,31 o 1 6,34 0 1 A,35 o 1 6,38 0 1 A,39 o 1 6,42 0 1 A,43 o 1 6,46 5 1 A,47 b 1 6,50 0 1 A,51 o 1 6,54 0 1 A,55 o 1 6,58 5 1 A,59 o 1 6,62 b 1 A,63 <0 1 q', 3: '1 0 1,2 o 1 A,3 0 1 6,5 5 1,6 o 1 A,7 5 1 6,9 0 1,10 o 1 A,11 0 1 6,13 b 1,14 o 1 A,15 b 1 6,17 0 1,18 o 1 A,19 0 1 6,21 5 1,22 o 1 A,23 5 1 6,25 3 1,26 o 1 A,27 3 1 6,29 4 1,30 o 1 A,31 4 1 6,33 0 1,34 o 1 A,35 0 1 6,37 5 1,38 o 1 A,39 5 1 6,41 0 1,42 o 1 A,43 0 1 6,45 b 1,46 o 1 A,47 b 1 6,49 0 1,50 o 1 A,51 0 1 6,53 5 1,54 o 1 A,55 5 1 6,57 b 1,58 o 1 A,59 b 1 6,61 5 1,62 o 1 A,63 <0 1 q' },};
/* kind: lines — a seeded groove in the group's world, its bass card pinned to one of the
   group's rewritten cards (stepper when there are several). sides: true = OLD LINE
   (pre-v1.754 string, BASS_OLD3 on), false = NEW LINE (the card as it ships now). */
const TONIGHT3 = [
  {
    id: 't3-chic-funk',
    g: 'BASSLINES',
    t: 'REWRITTEN LINES · CHIC + FUNK',
    q: 'Two scatter cards rewritten on the records’ grammar — tighter and rooted, or did the old sprawl have the funk?',
    cards: [
      ['chic', 6],
      ['funk', 2]
    ],
    seed: 4301,
    pack: 'philly'
  },
  {
    id: 't3-italo',
    g: 'BASSLINES',
    t: 'REWRITTEN LINE · ITALO',
    q: 'The wall of 16ths became the records’ 8th pulse, bounce kept — still italo, or too polite?',
    cards: [['italo', 0]],
    seed: 4302,
    pack: 'italo'
  },
  {
    id: 't3-bounce-dub',
    g: 'BASSLINES',
    t: 'REWRITTEN LINES · BOUNCE + DUB',
    q: 'Bounce rooted, dub finally held — weight like the records, or did the old chatter groove harder?',
    cards: [
      ['bounce', 1],
      ['bounce', 3],
      ['dub', 4],
      ['dub', 5]
    ],
    seed: 4303,
    pack: 'garage'
  },
  {
    id: 't3-moog-house',
    g: 'BASSLINES',
    t: 'REWRITTEN LINES · MOOG + HOUSE',
    q: 'Moog stretched to four bars, the house lines pumped on roots — they sit now, or did the octave bounce carry them?',
    cards: [
      ['moog', 0],
      ['offbeat', 11],
      ['after', 3],
      ['one', 2]
    ],
    seed: 4304,
    pack: 'paris'
  }
];
const TN3_SIDE = ['OLD LINE', 'NEW LINE'];
let T3 = null;
const t3Load = () => revStore(TN3_KEY);
const t3Save = R => revPut(TN3_KEY, R);
/* the suite's flags back to shipped behaviour; called on every setup and on leaving
   (t3Closed via closeSheet), so BASS_OLD3 can never leak into the app */
function t3ResetAB() {
  BASS_OLD3 = false;
  APPR_OFF = false;
}
/* pin the groove's bass to the group's card k, through the same spec the dealer writes */
function t3Pin(x, k) {
  const [st, li] = x.cards[k],
    P = S.players.bass,
    kn = { busy: 0.5, push: 0, walk: 0, len: st === 'bounce' ? 0.7 : 1, oct: 0 };
  P.spec = { style: st, line: li, kn };
  S.kn = S.kn || {};
  S.kn.bass = { ...kn };
  S.bassStyle = st;
  P.kept = false;
  dropCache('bass');
  regen('bass');
}
function t3Setup(x) {
  t3ResetAB();
  APPR_OFF = true; /* generated approaches are a separate, already-rated system; the written line is judged here */
  revDeal(x.seed, PACK_BY[x.pack]);
  S.mode = 'walk';
  S.loop8 = false;
  S.follow = {};
  S.revOrder = null;
  S.packMoves = true;
  t3Pin(x, T3 ? T3.lineIx : 0);
  /* the judged part IS the bass: drums + bass only, nothing masking it */
  revKeepOnly(['drums', 'bass']);
  T3.cur = { id: x.id };
}
function t3Apply(x, side) {
  if (!T3.cur || T3.cur.id !== x.id) t3Setup(x);
  BASS_OLD3 = side === 0;
  t3Pin(x, T3.lineIx); /* rebuild the bass pattern from the side's string */
  dirty();
}
function t3Play(x, side) {
  ensureAudio();
  T3.side = side;
  const live = S.playing && REV.playing === x.id && T3.cur && T3.cur.id === x.id;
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
    setTimeout(() => t3Apply(x, side), 55);
    return;
  }
  REV.playing = x.id;
  revFadeStop(() => {
    t3Setup(x);
    t3Apply(x, side);
    revStart();
  });
}
/* step to another rewritten card of the group, same side, without dropping the groove */
function t3Line(x, k) {
  T3.lineIx = k;
  if (S.playing && REV.playing === x.id && T3.cur && T3.cur.id === x.id) t3Play(x, T3.side);
  else if (T3.cur && T3.cur.id === x.id) t3Apply(x, T3.side);
}
/* called by closeSheet, before revClosed puts the groove back: the borrowed lines go back first */
function t3Closed() {
  if (!T3) return;
  T3 = null;
  t3ResetAB();
}
function t3Text() {
  const R = t3Load(),
    done = TONIGHT3.filter(x => R[x.id] && R[x.id].st);
  const lines = ['TONIGHT 3 v' + VERSION + ' — ' + done.length + '/' + TONIGHT3.length + ' rated'];
  TONIGHT3.forEach(x => {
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
function tonight3Sheet() {
  ensureAudio();
  const R = t3Load(),
    first = TONIGHT3.findIndex(x => !(R[x.id] && R[x.id].st));
  T3 = { i: first < 0 ? 0 : first, side: 0, lineIx: 0, cur: null, say: '' };
  REV = { open: true, take: revTake(), item: null, ab: null, tonight3: true };
  if (S.playing) revFadeStop();
  t3Draw();
}
function t3Draw() {
  sheet(b => {
    b.classList.add('revbox', 'tnbox');
    const R = t3Load(),
      x = TONIGHT3[T3.i],
      r = R[x.id] || {},
      done = TONIGHT3.filter(y => R[y.id] && R[y.id].st).length,
      playing = S.playing && REV.playing === x.id,
      lineName = BASS_NAMES[x.cards[T3.lineIx][0]] + ' ' + (x.cards[T3.lineIx][1] + 1),
      put = o => {
        const R2 = t3Load();
        R2[x.id] = { ...(R2[x.id] || {}), ...o, v: VERSION, t: Date.now() };
        t3Save(R2);
      },
      go = (d, play) => {
        const n = T3.i + d;
        if (n < 0) return;
        if (n >= TONIGHT3.length) {
          T3.i = TONIGHT3.length - 1;
          T3.say = 'That was the last one. COPY RESULTS and paste it to me.';
          return revFadeStop(t3Draw);
        }
        T3.i = n;
        T3.side = 0;
        T3.lineIx = 0;
        T3.cur = null;
        if (play) {
          t3Play(TONIGHT3[n], 0);
          setTimeout(t3Draw, 200);
        } else revFadeStop(t3Draw);
      };
    b.append(
      el('h2', '', '🌙 TONIGHT 3'),
      el('p', 'revcov', T3.i + 1 + ' / ' + TONIGHT3.length + ' · ' + done + ' rated · TONIGHT 3 · ' + x.g),
      el('p', 'tnq', x.q),
      el('p', 'revname', x.t + ' · ' + lineName + (r.st ? ' · ' + '★'.repeat(r.st) : ''))
    );
    /* a group with several rewritten cards: step through them, the side stays */
    if (x.cards.length > 1) {
      const lineRow = el('div', 'frow revplay tnlines');
      x.cards.forEach(([st, li], k) => {
        const bt = btn(BASS_NAMES[st] + ' ' + (li + 1), () => {
          t3Line(x, k);
          setTimeout(t3Draw, 200);
        });
        if (T3.lineIx === k) bt.classList.add('on');
        lineRow.append(bt);
      });
      b.append(lineRow);
    }
    /* sides: tap to hear that side on this groove; PLAY/STOP beside them */
    const sideRow = el('div', 'frow revplay tnplay');
    [0, 1].forEach(k => {
      const bt = btn((playing && T3.side === k ? '▶ ' : '') + TN3_SIDE[k], () => {
        put({ side: TN3_SIDE[k] });
        t3Play(x, k);
        setTimeout(t3Draw, 200);
      });
      if (playing && T3.side === k) bt.classList.add('on');
      sideRow.append(bt);
    });
    sideRow.append(btn('■', () => revFadeStop(t3Draw)));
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
          revCopy(t3Text(), t => {
            T3.say = t;
            t3Draw();
          }),
        'gold'
      ),
      btn('DONE', closeSheet)
    );
    nav.classList.add('revnav');
    b.append(
      nav,
      el(
        'p',
        'revsay',
        T3.say ||
          'You hear drums and bass only, so the line is the whole judgement. OLD LINE is the card before the rewrite, NEW LINE is the card now.'
      )
    );
  });
}
