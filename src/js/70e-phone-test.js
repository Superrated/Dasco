/* ---------- v2.085 THE PHONE TEST (2026-12-23, Wim: "short silent test … let the test inform you of the phone's performance") ----------
   The silent half of docs/archive/packages/package-c-first-start-calibration.md. On a first start the welcome screen renders two bars of a fixed
   groove with the real engine, without a sound (perfRender, 70-sheets.js), and times it: ms of work per second of music, 1000 = the phone
   only just keeps up. That picks RICH or LIGHT instead of counting cores, and the screen says in words what the phone can do.
   - Wim's Galaxy A56 reads 838 on RICH (822, 703 on other days; LIGHT 418) and plays it without a stutter, so RICH passes up to 900; near the line a second
     render gets a fairer chance and the faster one counts. When RICH fails LIGHT is timed too, up to 850. Lines for other phones are
     still untested: SHED (latWatch, 40-audio.js) is the net under a wrong RICH.
   - The result never sets S.engSet: your own pick in SETTINGS always wins. Tapping START, leaving the app or an error stores nothing, and
     the old rule (8 cores, 4 GB) stays in charge.
   - TEST AGAIN sits in SETTINGS › PHONE AUDIO; the score is in every problem REPORT. */
const CAL_RICH = 900,
  CAL_LIGHT = 850,
  CAL_EASY = 600; /* on RICH: room to spare */
const CAL = { busy: false, quit: false };
/* measured scores -> { eng, tier, score } */
function calJudge(rich, light) {
  if (rich != null && rich <= CAL_RICH) return { eng: 'RICH', tier: rich <= CAL_EASY ? 'fast' : 'good', score: Math.round(rich) };
  if (light == null) return null;
  return { eng: 'LIGHT', tier: light <= CAL_LIGHT ? 'light' : 'slow', score: Math.round(light) };
}
const CAL_SAY = {
  fast: ['FAST PHONE', 'Full sound, with room to spare.', 4],
  good: ['GOOD PHONE', 'It plays the full sound.', 3],
  light: ['MODEST PHONE', 'Lighter echoes, so it never stutters. Every instrument stays.', 2],
  slow: ['SLOW PHONE', 'The music will stutter here. You can try, but a newer phone sounds better.', 1]
};
/* o: { say(share 0..1), quit() }. Your groove and engine come back afterwards. Returns the stored result, or null when it was stopped */
async function phoneTest(o) {
  o = o || {};
  if (CAL.busy || OFFBUSY || typeof OfflineAudioContext === 'undefined') return null;
  CAL.busy = true;
  CAL.quit = false;
  CAL.pick = null;
  let away = false; /* the screen went off or another app came in front, even for a moment: these times mean nothing */
  const gone = () => (away = away || document.hidden);
  document.addEventListener('visibilitychange', gone);
  const quit = () => CAL.quit || away || document.hidden || !!(o.quit && o.quit()),
    had = !!ctx,
    cur0 = { ...((S.walk && S.walk.cur) || {}) },
    step0 = S.walk && S.walk.step,
    empty = !PL.some(p => cur0[p]),
    mine = { s: snapshot(), name: S.loopName || '' },
    keep = {};
  ['engSet', 'lite', 'light', 'mode', 'auto', 'blk', 'songPos', 'jumpPos', 'visits', 'loopBlk', 'loopName', 'loopAuto'].forEach(k => (keep[k] = S[k]));
  const shed0 = SHED,
    mutes = PL.map(p => S.players[p].mute),
    auto0 = AUTO && AUTO.on;
  let res = null,
    done = 0;
  const run = async (G, eng, bars, share) => {
      const r = await perfRender(
        G,
        eng,
        { quit, max: (eng === 'RICH' ? CAL_RICH : CAL_LIGHT) * 1.7, tick: x => o.say && o.say(Math.min(1, done + share * x)) },
        bars
      );
      done += share;
      if (o.say) o.say(Math.min(1, done));
      return r.wall / r.len;
    };
  latWatch.off = true;
  if (AUTO) AUTO.on = false; /* the test groove is never kept as one of yours */
  try {
    const G = perfGroove(0, PACKS[0]);
    await run(G, 'RICH', 1, 0.3); /* warm-up, not counted: it builds the drum kit and the sound caches */
    let rich = await run(G, 'RICH', 2, 0.4),
      light = null;
    /* a bad score is never believed at once: in Wim's own sheet (v2.086) three renders in a row took 15 s in place of 3.4, the phone was
       saving power. After a breath the same render again, and the faster one counts, on RICH and on LIGHT */
    const again = async (eng, was) => {
      await new Promise(r => setTimeout(r, 500));
      if (quit()) throw new Error('stopped');
      return Math.min(was, await run(G, eng, 2, 0.1));
    };
    if (rich > CAL_RICH * 0.92) rich = await again('RICH', rich);
    if (rich > CAL_RICH) {
      light = await run(G, 'LIGHT', 2, 0.1);
      if (light > CAL_LIGHT) light = await again('LIGHT', light);
    }
    res = calJudge(rich, light);
  } catch (e) {
    if (!quit()) quiet(e);
    res = null;
  } finally {
    document.removeEventListener('visibilitychange', gone);
    if (quit()) res = null;
    latWatch.off = false;
    SHED = shed0;
    try {
      if (empty) {
        newLoop(true);
        goStep(0);
      } else {
        grooveApply(mine);
        S.walk.cur = cur0;
        S.walk.step = step0;
      }
      PL.forEach((p, i) => (S.players[p].mute = mutes[i]));
      Object.assign(S, keep, CAL.pick);
      if (res) {
        ENG_AUTO = res.eng;
        CAL_RES = { ...res, v: VERSION };
        localStorage.setItem('dd_engAuto', JSON.stringify(CAL_RES));
        localStorage.removeItem('dd_engDrops');
        /* one old hiccup kept a phone on the slow sound buffer for good (Wim's: 64 ms from tap to sound, 29 on the fast one, no stutter on
           either). A phone that passes on RICH gets the fast one back; the next hiccup still moves it to the safe one (latWatch) */
        if (res.eng === 'RICH') {
          localStorage.removeItem('dd_latfb');
          [LAT_HINT, LAT_WHY] = latPick();
        }
      }
      if (had) {
        ensureAudio();
        if (!S.playing && ctx) resetAudio(true, true);
      }
      refresh();
      if (S.mode === 'walk') refreshWalk();
    } catch (e) {
      quiet(e);
    }
    if (AUTO) AUTO.on = auto0;
    CAL.busy = false;
  }
  return res;
}
/* the card that shows the test and then its answer; o.quiet: no line while it has not run */
function calCard() {
  const c = el('div', 'calcard'),
    bars = el('span', 'calbars'),
    h = el('b', ''),
    p = el('small', ''),
    line = el('i', 'calline');
  for (let i = 0; i < 4; i++) bars.append(el('i'));
  const t = el('span', 'caltxt');
  t.append(h, p);
  c.append(bars, t, line);
  c.setAttribute('role', 'status');
  c.busy = x => {
    c.classList.add('busy');
    h.textContent = 'TESTING YOUR PHONE';
    p.textContent = 'Silent, a few seconds.';
    line.style.width = Math.round(100 * (x || 0)) + '%';
  };
  c.show = r => {
    c.classList.remove('busy');
    const s = r && CAL_SAY[r.tier];
    c.dataset.tier = r ? r.tier : '';
    h.textContent = s ? s[0] : 'NOT TESTED';
    p.textContent = s ? s[1] : 'Groove picks the sound by itself.';
    [...bars.children].forEach((b, i) => b.classList.toggle('on', !!s && i < s[2]));
  };
  return c;
}
/* SETTINGS › PHONE AUDIO: what the test said, and the test again */
function calRow() {
  const w = el('div', 'calrow'),
    c = calCard(),
    b = btn('TEST AGAIN', async () => {
      if (CAL.busy) {
        CAL.quit = true;
        return;
      }
      if (S.playing) stop();
      b.textContent = 'STOP';
      c.busy(0);
      const r = await phoneTest({ say: x => c.busy(x), quit: () => !w.isConnected });
      if (!w.isConnected) return;
      b.textContent = 'TEST AGAIN';
      c.show(r || CAL_RES);
      if (r && S.engSet && (S.lite ? 'LIGHT' : 'RICH') !== r.eng) toast('You picked ' + (S.lite ? 'LIGHT' : 'RICH') + ' yourself, so that stays. This phone tests as ' + r.eng + '.');
    });
  if (!CAL_RES) b.textContent = 'TEST NOW';
  c.show(CAL_RES);
  w.append(c, b);
  return w;
}
