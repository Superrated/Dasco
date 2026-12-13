/* ---------- THE VOCAL WIZARD: 2-4 guided recordings that become one whole vocal arrangement ----------
   Wim (2026-12-13): vocals should be built as a wizard, not pad by pad. The wizard walks the four disco deliveries in order —
   the LEAD sung out on the hook, the ANSWER a backing singer replies with in the gaps (harmony render on), the CHANT shouted
   on the beat for the drops, the SPOKEN bit said over the break where the band drops out. Each step deals a line from the
   WORDS bank fitted to that delivery, then hands over to the normal SING sheet on the step's own pad; KEEP in the sing sheet
   calls wizKept, which sets the pad's role and opens the next step. Skipping is allowed at every step; the wizard needs at
   least two free pads (a lead and an answer) to make a whole. */
const WIZ_STEPS = [
  { kind: 'sing', role: 'hook', fx: null, t: 'THE LEAD', d: 'The main line, sung out. This is the one the whole song hangs on.', how: 'sing it', done: 'LEAD — sings the hook' },
  { kind: 'answer', role: 'answer', fx: 'harm', t: 'THE ANSWER', d: 'A short reply in the gaps after the lead, like a backing singer. The harmony sound is already on.', how: 'sing it short', done: 'ANSWER — replies in the gaps, harmony on' },
  { kind: 'chant', role: 'drop', fx: null, t: 'THE CHANT', d: 'A dance command, shouted on the beat. It lands on the drops, where the song peaks.', how: 'chant it on the beat', done: 'CHANT — shouts on the drops' },
  { kind: 'spoken', role: 'break', fx: null, t: 'THE SPOKEN BIT', d: 'Said, not sung. It plays in the break, where the band drops out and there is room for words.', how: 'say it on the beat', done: 'SPOKEN — talks over the break' }
];
let wiz = null;
/* deal a line for one delivery: chant = dance commands, answer = the shortest lines, spoken = the calmer (mid-energy) ones,
   the lead uses the normal WORDS fit (hook syllables + world) */
function wizDeal(kind) {
  const t = lyricTarget(),
    ws = S.pack && LYRIC_WORLDS.includes(S.pack) ? [S.pack] : LYRIC_STYLE[S.world] || [],
    inWorld = L => (ws.some(w => L.w.includes(w)) ? 3 : 0);
  let pool = LYRIC_BANK.map((L, ix) => ({ L, ix, sc: 0 }));
  if (kind === 'chant') pool = pool.filter(x => x.L.c === 'dance command');
  else if (kind === 'spoken') pool = pool.filter(x => x.L.e === 'mid');
  pool.forEach(x => {
    x.sc = kind === 'answer' ? x.L.s * 10 - inWorld(x.L) + Math.random() * 4 : Math.abs(x.L.s - t) * 10 - inWorld(x.L) + Math.random() * 2;
  });
  pool.sort((a, b) => a.sc - b.sc);
  let pick = pool[0];
  if (wiz && pool.length > 1 && wiz.used.includes(pick.ix)) pick = pool.find(x => !wiz.used.includes(x.ix)) || pool[0];
  if (wiz) wiz.used.push(pick.ix);
  return pick.L;
}
function wizSetRole(k, role) {
  S.voxPlan = S.voxPlan || S.vox.map((_, j) => voxRole(j));
  S.voxManual = S.voxManual || [];
  S.voxPlan[k] = role;
  S.voxManual[k] = true;
  saveSoon();
}
function wizStart() {
  const free = S.vox.map((v, k) => k).filter(k => !S.vox[k].buf);
  if (free.length < 2) {
    sheet(b => {
      b.append(
        el('h2', '', '🪄 VOCAL WIZARD'),
        el('p', '', 'The wizard needs at least two free vocal pads: it records a lead and an answer that play together as one whole. Free a pad first (tap a vocal, ✎ EDIT, CLEAR), then come back.')
      );
      b.append(btn('✓ OK', () => closeSheet(), 'gold'));
    });
    return;
  }
  const steps = WIZ_STEPS.slice(0, Math.min(4, free.length));
  wiz = { pads: free.slice(0, steps.length), steps, step: 0, got: [], used: [], line: null };
  wiz.line = wizDeal(steps[0].kind);
  wizSheet();
}
function wizSheet() {
  const st = wiz.steps[wiz.step],
    L = wiz.line;
  sheet(b => {
    b.append(
      el('h2', '', '🪄 VOCAL WIZARD'),
      el('p', 'singst', 'Recording ' + (wiz.step + 1) + ' of ' + wiz.steps.length),
      el('p', 'vlab', st.t),
      el('p', '', st.d),
      el('p', 'wizline', '“' + L.p + '”'),
      el('p', 'singst', st.how + ' · ' + L.s + ' syllables')
    );
    b.append(
      btn('🎙 SING IT', () => wizSing(), 'gold'),
      btn('↻ ANOTHER LINE', () => {
        wiz.line = wizDeal(st.kind);
        wizSheet();
      }),
      btn('SKIP ▸', () => wizNext()),
      btn('■ STOP', () => {
        wiz = null;
        closeSheet();
        refreshWalk();
      })
    );
  });
}
function wizSing() {
  const st = wiz.steps[wiz.step],
    k = wiz.pads[wiz.step];
  if (st.fx) S.vox[k].fx = st.fx;
  S.singPad = k;
  closeSheet();
  singSheet(true);
}
/* the SING sheet's KEEP calls this: true = the wizard took over, the sing sheet must not run its normal finish */
function wizKept(i) {
  if (!wiz) return false;
  /* a take kept on some other pad means the player left the wizard on the way: cancel it and let the normal KEEP run */
  if (i !== wiz.pads[wiz.step]) {
    wiz = null;
    return false;
  }
  const st = wiz.steps[wiz.step];
  wizSetRole(i, st.role);
  /* the take is named after its part (LEAD / ANSWER / CHANT / SPOKEN), not 'Sung <date>': the parts stay tellable apart on the pads.
     KEY FIX stays on for the sung parts and goes OFF for the chant and the spoken bit: pitch-snapping speech only smears it. */
  S.vox[i].name = { sing: 'LEAD', answer: 'ANSWER', chant: 'CHANT', spoken: 'SPOKEN' }[st.kind];
  if (st.kind === 'chant' || st.kind === 'spoken') S.vox[i].fix = false;
  wiz.got.push(st);
  wiz.step++;
  if (wiz.step >= wiz.steps.length) wizFinish();
  else {
    wiz.line = wizDeal(wiz.steps[wiz.step].kind);
    wizSheet();
  }
  return true;
}
function wizNext() {
  wiz.step++;
  if (wiz.step >= wiz.steps.length) wizFinish();
  else {
    wiz.line = wizDeal(wiz.steps[wiz.step].kind);
    wizSheet();
  }
}
function wizFinish() {
  const got = wiz.got;
  wiz = null;
  sheet(b => {
    b.append(el('h2', '', '🪄 YOUR VOCALS'), el('p', '', got.length ? 'Recorded as one arrangement:' : 'Nothing recorded. The groove is complete without vocals, and the wizard is here when you want it.'));
    got.forEach(st => b.append(el('p', 'vlab', st.done)));
    if (got.length) b.append(el('p', '', 'They play together in the groove and in the song: each one in its place, never on top of each other.'));
    b.append(
      btn('✓ DONE', () => {
        closeSheet();
        refreshWalk();
      }, 'gold')
    );
  });
  if (got.length) sgtSay('That is a whole vocal arrangement now: ' + got.map(st => st.done.split(' — ')[0].toLowerCase()).join(', ') + '.');
}
