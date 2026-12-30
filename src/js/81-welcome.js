/* ---------- v1.487 PHASE 3: the first start, saving, the mode always in sight ----------
   WELCOME (first start only): the band on stage, one line, the silent phone test (70e-phone-test.js), START. HOW IT WORKS and MY GROOVES
   under it. One FULL interface, no mode choice (SIMPLE removed v1.720; the fake I'M NEW / I PRODUCE cards went in the honesty batch).
   It replaces the three tour pages on a first start (they stay in the MENU).
   AUTOSAVE: from your first card pick the groove has a name ("Groove 7") and keeps itself in MY GROOVES, a few seconds after every change
   (when the phone is idle; its loop and vocals at most once a minute). 💾 in the top bar shows it: a check only when ALL is kept, the
   audio included — the check waits for the audio write, and a failed audio write says so instead of checking anyway. Tapping it
   names the groove (an automatic name you replace is not kept twice).
   INSTALL: the offer to install waits until you have finished a first groove. ---------- */
/* var: the app saves while it starts, before this file has run (AUTO is then undefined and nothing autosaves yet) */
var AUTO = { on: false, saved: true, t: 0, au: 0 };
function autoArm() {
  if (!AUTO || AUTO.on) return;
  AUTO.on = true;
  autoSaveSoon();
}
function autoName() {
  if (S.loopName) return;
  const names = crateList().map(x => x.name);
  let n = names.length + 1;
  while (names.includes('Groove ' + n)) n++;
  S.loopName = 'Groove ' + n;
  S.loopAuto = true;
}
function autoSaveSoon() {
  if (!AUTO || !AUTO.on || S.mode === 'review' || (typeof REV !== 'undefined' && REV && REV.open)) return;
  AUTO.saved = false;
  saveBtnDraw();
  clearTimeout(AUTO.t);
  AUTO.t = setTimeout(() => heavyRun(autoSaveNow), 6000);
}
function autoSaveNow() {
  try {
    pickCommit(); /* v1.719 the last layer's pick counts too (no NEXT after it) */
  } catch (e) {
    quiet(e);
  }
  if (!AUTO || !AUTO.on || OFFBUSY || (typeof REV !== 'undefined' && REV && REV.open)) return;
  try {
    autoName();
    const L = crateList(),
      e = { name: S.loopName, date: Date.now(), s: snapshot() },
      i = L.findIndex(x => x.name === e.name);
    if (i >= 0) L[i] = e;
    else L.unshift(e);
    if (!crateWrite(L)) return;
    const hasAu = !!(SMP || S.vox.some(v => v.buf));
    if (hasAu && Date.now() - AUTO.au > 60000) {
      /* the check waits: groove JSON alone is not "all kept" while loop/vocal audio is still writing */
      AUTO.au = Date.now();
      AUTO.saved = false;
      saveBtnDraw();
      const nm = e.name;
      grooveAudioSave(nm)
        .then(ok => {
          auSweep();
          if (ok) {
            AUTO.saved = true;
            saveBtnDraw();
          } else toast('Groove saved, but its loop/vocals could not be kept');
        })
        .catch(e2 => {
          quiet(e2);
          toast('Groove saved, but its loop/vocals could not be kept');
        });
      return;
    }
    if (hasAu) {
      /* audio changed inside the once-a-minute window: not all kept yet, retry when the window opens */
      AUTO.saved = false;
      saveBtnDraw();
      clearTimeout(AUTO.t);
      AUTO.t = setTimeout(() => heavyRun(autoSaveNow), 60000 - (Date.now() - AUTO.au) + 250);
      return;
    }
    AUTO.saved = true;
    saveBtnDraw();
  } catch (e) {
    quiet(e);
  }
}
/* a groove you name yourself: the automatic name goes */
function autoRenamed(old) {
  if (S.loopAuto && old && old !== S.loopName) crateWrite(crateList().filter(x => x.name !== old));
  S.loopAuto = false;
  if (!AUTO) return;
  AUTO.on = true;
  AUTO.saved = true;
  saveBtnDraw();
}
function saveBtnDraw() {
  const b = $('#bSave');
  if (!b || !AUTO) return;
  const ok = AUTO.on && AUTO.saved;
  b.classList.toggle('saved', ok);
  b.title = ok ? 'Saved in MY GROOVES as "' + S.loopName + '"' : 'Save this groove';
}
/* the tempo and key on the settings button */
function modeChip() {
  const b = $('#bSet');
  if (!b) return;
  b.textContent = '';
  /* nothing picked yet: 118 E dor read as if the app had chosen for you (2026-12-30) */
  const blank = S.mode === 'walk' && S.walk && !S.playing && !styleNow() && !S.bpmSet && !PL.some(p => S.walk.cur[p]);
  const t = el('span', 'bsk', blank ? 'TEMPO ' : S.bpm + ' ');
  if (blank) {
    t.classList.add('blank');
    t.append(el('span', 'bskey', '+ KEY'));
    b.append(t);
    return;
  }
  t.append(el('span', 'bskey', keyLabel())); /* 120 over D min where the bar is narrow */
  b.append(t);
}

/* ---- WELCOME ---- */
function welcomeShow() {
  const W = el('div', '');
  W.id = 'welcome';
  /* BAND C STAGE: the startup scene — the whole band on stage as sprites
     (buildStage in 05-band.js), walking in one by one in Otto's count-in
     order; the disco ball is in the plate, so the standalone welcome ball
     retired with the face row. */
  const stage = buildStage('welcome');
  stage.classList.add('wlstage');
  /* v2.085 the phone test in place of HEAR WHAT YOU'LL MAKE (Wim): silent, a few seconds, then one line about this phone */
  const cal = calCard();
  let left = false;
  const go = btn('START ▸', () => done(), 'gold wlgo');
  /* START during the test: it stops within a moment (nothing is stored), then you are in */
  const done = async then => {
    left = true;
    if (CAL.busy) {
      go.textContent = 'ONE MOMENT…';
      while (CAL.busy) await new Promise(r => setTimeout(r, 40));
    }
    if (!W.isConnected) return;
    tourDone();
    W.remove();
    modeChip();
    try {
      refresh();
      if (S.mode === 'walk') refreshWalk();
    } catch (e) {
      quiet(e);
    }
    if (then) then();
  };
  const top = el('div', 'wltop');
  const ttl = el('h1', 'wltitle');
  ttl.append(el('span', '', 'GROOVE'));
  top.append(ttl, el('p', 'wllead', 'Make a disco song.'), el('p', 'wlgold', 'No experience needed.'));
  W.append(
    top,
    stage,
    cal,
    go,
    row(
      btn('HOW IT WORKS', () => done(() => tourSheet(0))),
      btn('MY GROOVES', () => done(() => libSheet('grooves')))
    )
  );
  /* Wim 2026-12-24: installing belongs on the start screen. The phone's own question comes up here; without one, the how-to opens behind it */
  if (canInstall()) {
    const ib = btn('⬇ INSTALL AS AN APP', () => (instEv ? installGo() : done(installGo)), 'wlinst');
    W.append(row(ib));
    window.addEventListener('appinstalled', () => ib.isConnected && ib.remove());
  }
  document.body.append(W);
  cal.show(CAL_RES);
  /* tests open this screen without wanting ten seconds of rendering: they ask for it (window.CAL_GO) */
  if (!CAL_RES && !S.engSet && (!navigator.webdriver || window.CAL_GO)) {
    cal.busy(0);
    setTimeout(async () => {
      if (left) return;
      const r = await phoneTest({ say: x => cal.busy(x), quit: () => left });
      if (!W.isConnected) return;
      cal.show(r);
      if (r && r.tier === 'slow' && !left) go.textContent = 'TRY ANYWAY ▸';
    }, 700);
  }
}
/* ---- INSTALL, after the first finished groove ---- */
function installOffer() {
  try {
    if (standalone() || navigator.webdriver || localStorage.getItem('dd_inst_never')) return;
    if (!localStorage.getItem('dd_done1')) return;
    if (installOffer.done || !$('#sheet').hidden) return;
    installOffer.done = 1;
    sheet(b => {
      b.append(
        el('h2', '', 'GET GROOVE AS AN APP'),
        el('p', '', 'Its own icon, full screen, works offline. Free, no store needed.'),
        installRow(),
        row(
          btn('NOT NOW', closeSheet),
          btn('NEVER ASK', () => {
            try {
              localStorage.setItem('dd_inst_never', '1');
            } catch (e) {
              quiet(e);
            }
            closeSheet();
          })
        )
      );
    });
  } catch (e) {
    quiet(e);
  }
}
function firstGrooveDone() {
  try {
    if (localStorage.getItem('dd_done1')) return;
    localStorage.setItem('dd_done1', '1');
  } catch (e) {
    quiet(e);
  }
  setTimeout(installOffer, 20000);
}
/* a groove that already has a name (it was saved or kept before) goes on keeping itself */
if (S.loopName) AUTO.on = true;
