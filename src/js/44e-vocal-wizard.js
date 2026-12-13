/* ---------- THE VOCAL WIZARD: 2-4 guided recordings that become one whole vocal arrangement ----------
   Wim (2026-12-13): vocals should be built as a wizard, not pad by pad. The wizard walks the four disco deliveries in order —
   the LEAD sung out on the hook, the ANSWER a backing singer replies with in the gaps (harmony render on), the CHANT shouted
   on the beat for the drops, the SPOKEN bit said over the break where the band drops out. Each step deals a line from the
   WORDS bank fitted to that delivery, then hands over to the normal SING sheet on the step's own pad; KEEP in the sing sheet
   calls wizKept, which sets the pad's role and opens the next step. Skipping is allowed at every step; the wizard needs at
   least two free pads (a lead and an answer) to make a whole.
   v1.774 INTERPLAY WITH THE GROOVE is the point of the wizard, not decoration: the lead line is fitted to the hook's own notes
   and the groove's world; the lead step can play the hook IN the groove as a melodic guide, so the line is sung on the groove's
   melody; the ANSWER is a written pair to the lead (LYRIC_PAIRS) and the hook/answer cycle places it in the gap after the lead
   phrase ends; the CHANT and SPOKEN parts sit where the arrangement peaks or drops out; and the finish sheet plays the whole
   arrangement against the groove so the interplay can be judged, not guessed.
   v1.776 NOOB BATCH (all Wim's picks): the dealt line is printed in two halves with a breathe mark; a first wizard run deals
   EASY lines first (short, repetitive leads; the flag is remembered in localStorage dd_wiz_easy_done); the lead and answer steps
   offer HUM IT (no words to get wrong) and the lead step ONE NOTE (chant the lead on the starting note) — both are singing
   modes, named on the take; the pitch-flatten render is NOT part of this batch. The GUIDE IN EAR itself lives in the SING sheet. */
const WIZ_STEPS = [
  { kind: 'sing', role: 'hook', fx: null, t: 'THE LEAD', d: 'The main line, sung out. This is the one the whole song hangs on.', how: 'sing it', done: 'LEAD — sings the hook' },
  { kind: 'answer', role: 'answer', fx: 'harm', t: 'THE ANSWER', d: 'A short reply that lands in the gap right after your lead phrase ends, like a backing singer answering the lead. This line is the written answer to your lead, and the harmony sound is already on.', how: 'sing it short', done: 'ANSWER — replies in the gaps, harmony on' },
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
  if (kind === 'chant') pool = pool.filter(x => x.L.c === 'dance command').concat(DELIVERY_STOCK.chant.map((L, ix) => ({ L, ix: 10000 + ix, sc: 0 })));
  else if (kind === 'answer') pool = pool.concat(DELIVERY_STOCK.answer.map((L, ix) => ({ L, ix: 20000 + ix, sc: 0 })));
  else if (kind === 'spoken') pool = pool.filter(x => x.L.e === 'mid').concat(DELIVERY_STOCK.spoken.map((L, ix) => ({ L, ix: 30000 + ix, sc: 0 })));
  pool.forEach(x => {
    x.sc = kind === 'answer' ? x.L.s * 10 - inWorld(x.L) + Math.random() * 4 : Math.abs(x.L.s - t) * 10 - inWorld(x.L) + Math.random() * 2;
    if (wiz && wiz.easy && kind !== 'answer') x.sc += (x.L.s - 5) * 8;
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
/* the line for a step: lead and answer come from the dealt pair, everything else deals on its own */
function wizLineFor(kind) {
  if (wiz.pair && kind === 'sing') return wiz.pair.lead;
  if (wiz.pair && kind === 'answer') return wiz.pair.answer;
  return wizDeal(kind);
}
/* the melodic guide: the groove itself plays, hook and all, so the lead is sung ON the groove's melody, not beside it */
function wizGuide() {
  if (!wiz) return;
  if (wiz.guide) wizGuideOff();
  else {
    wiz.guide = true;
    if (!S.playing) {
      wiz.guideStarted = true;
      start();
    }
  }
  wizSheet();
}
function wizGuideOff() {
  if (!wiz || !wiz.guide) return;
  wiz.guide = false;
  if (wiz.guideStarted) {
    wiz.guideStarted = false;
    stop();
  }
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
  wiz = { pads: free.slice(0, steps.length), steps, step: 0, got: [], used: [], line: null, pair: null, pairLeads: [], guide: false, guideStarted: false, easy: false, mode: null };
  try {
    wiz.easy = localStorage.getItem('dd_wiz_easy_done') !== '1';
  } catch (e) {
    quiet(e);
  }
  wiz.pair = dealLyricPair(wiz.pairLeads, wiz.easy);
  wiz.pairLeads.push(wiz.pair.lead.p);
  wiz.line = wiz.pair.lead;
  wizSheet();
}
function wizSheet() {
  const st = wiz.steps[wiz.step],
    L = wiz.line;
  const paired = st.kind === 'answer' && wiz.pair;
  sheet(b => {
    const head = [
      el('h2', '', '🪄 VOCAL WIZARD'),
      el('p', 'singst', 'Recording ' + (wiz.step + 1) + ' of ' + wiz.steps.length),
      el('p', 'vlab', st.t),
      el('p', '', st.d)
    ];
    if (paired) head.push(el('p', 'singst', 'answers your lead: “' + wiz.pair.lead.p + '”'));
    /* the line in two halves with a breathe mark: record hooks rest, and a new singer reads a short half far better than a long line */
    const wds = L.p.split(' ');
    if ((st.kind === 'sing' || st.kind === 'answer') && wds.length > 3) {
      let cut = 1,
        bd = 1e9;
      for (let c = 1; c < wds.length; c++) {
        const dd = Math.abs(wds.slice(0, c).join(' ').length - wds.slice(c).join(' ').length);
        if (dd < bd) {
          bd = dd;
          cut = c;
        }
      }
      head.push(el('p', 'wizline', '“' + wds.slice(0, cut).join(' ') + '”'), el('p', 'singst', '— breathe —'), el('p', 'wizline', '“' + wds.slice(cut).join(' ') + '”'));
    } else head.push(el('p', 'wizline', '“' + L.p + '”'));
    head.push(el('p', 'singst', st.how + ' · ' + L.s + ' syllables'));
    if (st.kind === 'sing' && wiz.easy) head.push(el('p', 'singst', 'Easy line first: short and simple, on purpose.'));
    if (wiz.mode === 'hum') head.push(el('p', 'singst', 'No words this time: hum it, or sing la-la. Nothing to get wrong — the tune is the take.'));
    if (wiz.mode === 'one') head.push(el('p', 'singst', 'ONE NOTE: sing every word on your starting note, like a chant. The rhythm does the work, KEY FIX keeps you honest.'));
    if (st.kind === 'sing') head.push(el('p', 'singst', 'Hear the hook in the groove first if you want — then sing your line on that melody.'));
    b.append(...head);
    const bs = [btn('🎙 SING IT', () => wizSing(), 'gold')];
    if (st.kind === 'sing' && S.walk.cards && S.walk.cards.lead) bs.push(btn(wiz.guide ? '■ STOP THE HOOK' : '▶ HEAR THE HOOK', () => wizGuide()));
    if (st.kind === 'sing' || st.kind === 'answer')
      bs.push(
        btn(wiz.mode === 'hum' ? '🎵 HUM IT: ON' : '🎵 HUM IT', () => {
          wiz.mode = wiz.mode === 'hum' ? null : 'hum';
          wizSheet();
        }, wiz.mode === 'hum' ? 'on' : '')
      );
    if (st.kind === 'sing')
      bs.push(
        btn(wiz.mode === 'one' ? '1 NOTE: ON' : '1 NOTE', () => {
          wiz.mode = wiz.mode === 'one' ? null : 'one';
          wizSheet();
        }, wiz.mode === 'one' ? 'on' : '')
      );
    if (!paired)
      bs.push(
        btn('↻ ANOTHER LINE', () => {
          if (st.kind === 'sing') {
            wiz.pair = dealLyricPair(wiz.pairLeads);
            wiz.pairLeads.push(wiz.pair.lead.p);
            wiz.line = wiz.pair.lead;
          } else wiz.line = wizDeal(st.kind);
          wizSheet();
        })
      );
    bs.push(
      btn('SKIP ▸', () => wizNext()),
      btn('■ STOP', () => {
        wizGuideOff();
        wiz = null;
        closeSheet();
        refreshWalk();
      })
    );
    b.append(...bs);
  });
}
function wizSing() {
  wizGuideOff();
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
  S.vox[i].line = wiz.line ? wiz.line.p : null;
  if (wiz.mode === 'hum') S.vox[i].name += ' (HUM)';
  if (wiz.mode === 'one') S.vox[i].name += ' (ONE NOTE)';
  wiz.mode = null;
  if (st.kind === 'chant' || st.kind === 'spoken') S.vox[i].fix = false;
  wiz.got.push(st);
  wiz.step++;
  if (wiz.step >= wiz.steps.length) wizFinish();
  else {
    wiz.line = wizLineFor(wiz.steps[wiz.step].kind);
    wizSheet();
  }
  return true;
}
function wizNext() {
  wizGuideOff();
  wiz.mode = null;
  if (wiz.steps[wiz.step].kind === 'sing') wiz.pair = null;
  wiz.step++;
  if (wiz.step >= wiz.steps.length) wizFinish();
  else {
    wiz.line = wizLineFor(wiz.steps[wiz.step].kind);
    wizSheet();
  }
}
function wizFinish() {
  wizGuideOff();
  const got = wiz.got;
  wiz = null;
  if (got.length)
    try {
      localStorage.setItem('dd_wiz_easy_done', '1');
    } catch (e) {
      quiet(e);
    }
  sheet(b => {
    b.append(el('h2', '', '🪄 YOUR VOCALS'), el('p', '', got.length ? 'Recorded as one arrangement:' : 'Nothing recorded. The groove is complete without vocals, and the wizard is here when you want it.'));
    got.forEach(st => b.append(el('p', 'vlab', st.done)));
    if (got.length) {
      b.append(el('p', '', 'They play together in the groove and in the song: each one in its place, never on top of each other. Hear them against the groove — that is where the interplay shows.'));
      b.append(
        btn('▶ HEAR IT TOGETHER', () => {
          closeSheet();
          refreshWalk();
          if (!S.playing) start();
        }, 'gold')
      );
    }
    b.append(
      btn('✓ DONE', () => {
        closeSheet();
        refreshWalk();
      }, got.length ? undefined : 'gold')
    );
  });
  if (got.length) sgtSay('That is a whole vocal arrangement now: ' + got.map(st => st.done.split(' — ')[0].toLowerCase()).join(', ') + '.');
}
