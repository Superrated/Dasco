/* ---------- v1.455 🛋 LISTEN TEST (dev, MENU): synergy on or off, decided by ear, from the couch ----------
   A fresh groove plays: 8 bars A, 8 bars B, round and round. One side plays with the synergy, the other without (S.synOff);
   which one is random, so the test is blind. The switch happens on the bar line (synBar), never in the middle of a bar.
   v1.456 better info, same lazy: each round tests one group of the synergy, in turn (ALL, then the drummer leading, room for the hook,
   band hits and answers, the energy curve, the voicing), so the votes say WHICH part helps. The vote buttons wake up once B has played
   4 bars (no guessing before both were heard). BOTH MEH says the groove itself was the problem. COPY gives a line per round with the
   groove (tempo, key, drummer, the cards) and the totals per group. Measured: both sides play at the same loudness (within 0.2 dB),
   so the louder side does not win by being louder. */
const LT_ROUNDS = ['all', 'lock', 'room', 'hits', 'energy', 'voice'],
  LT_NAME = {
    all: 'ALL the synergy',
    lock: 'the drummer leading (bass on the kick, guitar on the hats)',
    room: 'room for the hook and the fills',
    hits: 'band hits and answers',
    energy: 'the energy curve',
    voice: 'the voicing (no doubled notes, no rubbing colours)'
  };
let LT = null;
function ltSide(bar) {
  return Math.floor(bar / 8) % 2 ? 'B' : 'A';
}
/* called at every bar start: A or B decides whether the synergy plays */
function ltBar(x) {
  if (!LT || !LT.on) return;
  const side = ltSide(x.bar);
  LT.side = side;
  LT.bar = x.bar;
  const off = LT.grp === 'all' ? true : { [LT.grp]: true };
  S.synOff = (side === 'A') === LT.aOn ? false : off;
}
function ltDeal() {
  if (S.playing) stop();
  S.synOff = false;
  newLoop();
  S.walk.step = WALK.length - 1;
  for (const p of ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'])
    try {
      applyCard(dealFit(p)[0]);
    } catch (e) {
      quiet(e);
    }
  goStep(WALK.indexOf('vox'));
  LT.grp = LT_ROUNDS[LT.n % LT_ROUNDS.length];
  LT.aOn = Math.random() < 0.5;
  LT.answered = false;
  LT.side = null;
  LT.bar = 0;
  LT.t0 = performance.now();
  LT.n++;
  start();
}
function ltGroove() {
  const c = p => (S.walk.cur[p] && S.walk.cur[p].title) || '-';
  return (
    S.bpm + ' ' + keyLabel() + ' · ' + ((drummer() || {}).n || 'own') + ' · drums ' + c('drums') + ' · bass ' + c('bass') + ' · chords ' + c('keys') +
    ' · guitar ' + c('chank') + ' · hook ' + c('lead') + ' · strings ' + c('hstr') + ' · hit ' + hitShape().join('+')
  );
}
function listenSheet() {
  ensureAudio();
  S.mode = 'walk';
  LT = LT || { n: 0, log: [], g: {} };
  LT.on = true;
  sheet(b => {
    const big = el('div', 'singbig ltlab', 'A'),
      st = el('p', 'singst', 'Lie back. 8 bars A, then 8 bars B, round and round. Which one sounds more like a band?'),
      tally = el('p', 'val'),
      tl = () => {
        const L = LT.log.filter(r => r.v !== 'next');
        tally.textContent = L.length
          ? 'With synergy ' + L.filter(r => r.v === 'synergy').length + ' · without ' + L.filter(r => r.v === 'without').length + ' · same ' + L.filter(r => r.v === 'same').length + ' · both meh ' + L.filter(r => r.v === 'meh').length
          : 'No votes yet.';
      },
      vote = w => {
        if (LT.answered) return;
        if (w !== 'next' && LT.bar < 12) {
          st.textContent = 'Listen to B first (it starts after 8 bars)...';
          return;
        }
        LT.answered = true;
        const synSide = LT.aOn ? 'A' : 'B',
          v = w === 'same' || w === 'meh' || w === 'next' ? w : w === synSide ? 'synergy' : 'without';
        LT.log.push({ n: LT.n, grp: LT.grp, v, secs: Math.round((performance.now() - LT.t0) / 1000), g: ltGroove() });
        if (w !== 'next')
          st.textContent =
            synSide + ' had ' + LT_NAME[LT.grp] + '. ' + (v === 'synergy' ? 'You picked it.' : v === 'without' ? 'You picked the one without.' : v === 'same' ? 'No difference for you.' : 'Both meh: the groove itself.') + ' Next groove...';
        tl();
        setTimeout(
          () => {
            if (!LT || !LT.on || !big.isConnected) return;
            ltDeal();
            st.textContent = 'Groove ' + LT.n + '. A first, then B. Which one?';
          },
          w === 'next' ? 50 : 2400
        );
      };
    const A = btn('A', () => vote('A'), 'gold'),
      B = btn('B', () => vote('B'), 'gold');
    A.classList.add('ltbig');
    B.classList.add('ltbig');
    const votes = [A, B];
    b.append(
      el('h2', '', '🛋 LISTEN TEST'),
      big,
      st,
      row(A, B),
      row(
        btn('SAME', () => vote('same')),
        btn('👎 BOTH MEH', () => vote('meh')),
        btn('NEXT ▸', () => vote('next'))
      ),
      tally,
      row(
        btn('📋 COPY', async () => {
          const G = {};
          LT.log.forEach(r => {
            if (r.v === 'next') return;
            const q = (G[r.grp] = G[r.grp] || { synergy: 0, without: 0, same: 0, meh: 0 });
            q[r.v]++;
          });
          const txt =
            'LISTEN TEST v' + VERSION + '\n' +
            Object.entries(G).map(([k, q]) => k + ': synergy ' + q.synergy + ', without ' + q.without + ', same ' + q.same + ', meh ' + q.meh).join('\n') +
            '\n\n' + LT.log.map(r => '#' + r.n + ' ' + r.grp + ' → ' + r.v + ' (' + r.secs + ' s) · ' + r.g).join('\n');
          try {
            await navigator.clipboard.writeText(txt);
            st.textContent = 'Copied! Paste it in the chat.';
          } catch (e) {
            st.textContent = 'Copy blocked here. ' + txt.slice(0, 200);
          }
        }),
        btn('STOP', () => {
          LT.on = false;
          S.synOff = false;
          stop();
          closeSheet();
        })
      )
    );
    tl();
    const iv = setInterval(() => {
      if (!big.isConnected || $('#sheet').hidden) {
        clearInterval(iv);
        if (LT) LT.on = false;
        S.synOff = false;
        return;
      }
      big.textContent = (LT.side || 'A') + (LT.side ? ' · bar ' + ((LT.bar % 8) + 1) : '');
      A.classList.toggle('on', LT.side === 'A');
      B.classList.toggle('on', LT.side === 'B');
      votes.forEach(x => x.classList.toggle('ltwait', LT.bar < 12));
    }, 200);
    ltDeal();
  });
}
