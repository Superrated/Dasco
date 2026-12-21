/* ---------- wiring ---------- */
function sizeLater() {
  requestAnimationFrame(() => {
    sizeCanvases();
    refresh();
  });
}
/* a tap on the seed pad: taps close together build one rhythm, a pause starts a new one */
function seedTap() {
  ensureAudio();
  if (!S.playing) start();
  const now = ctx.currentTime,
    a = absNow(),
    s = ((((a == null ? 0 : a) + S.voff) % 32) + 32) % 32;
  if (now - (S.lastTap || 0) > sd() * 24) S.seed.fill(false);
  S.lastTap = now;
  S.seed[s] = true;
  cowbell(now + 0.003, 0.8);
  regenAll();
  saveSoon();
}
/* keep the screen on while the groove plays: the Wake Lock API where allowed, else a silent looping video (the NoSleep trick) */
let wakeLock = null,
  wakeVid = null;
async function keepAwake(on) {
  try {
    if (on && navigator.wakeLock && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
      return;
    }
    if (!on && wakeLock) {
      wakeLock.release();
      wakeLock = null;
    }
  } catch (e) {
    quiet(e);
  }
  if (!wakeVid) {
    wakeVid = document.createElement('video');
    wakeVid.muted = true;
    wakeVid.loop = true;
    wakeVid.playsInline = true;
    wakeVid.setAttribute('playsinline', '');
    wakeVid.setAttribute('muted', '');
    wakeVid.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0';
    wakeVid.src =
      'data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMNbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAjd0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAGvbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAQABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABWm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAARpzdGJsAAAAtnN0c2QAAAAAAAAAAQAAAKZhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAALGF2Y0MBQsAK/+EAFWdCwAraewEQAAADABAAAAMAIPEiagEABGjOPIAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAAUgAAAFIAAAAAYc3R0cwAAAAAAAAABAAAAAQAAQAAAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAEAAAABAAAAFHN0c3oAAAAAAAACkAAAAAEAAAAUc3RjbwAAAAAAAAABAAADPQAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAAKYbWRhdAAAAnoGBf//dtxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0xIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDE6MHgxIG1lPWhleCBzdWJtZT0yIHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTAgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0wIDh4OGRjdD0wIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PTAgdGhyZWFkcz0xIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBzdGl0Y2hhYmxlPTEgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTAgd2VpZ2h0cD0wIGtleWludD0yNTAga2V5aW50X21pbj0xIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9MTAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAADmWIhAY///8PRQABQt+A';
    document.body.append(wakeVid);
  }
  if (on) wakeVid.play().catch(() => {});
  else wakeVid.pause();
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && S.playing) keepAwake(true);
});
/* v1.0: a short buzz on every tap of a button or card (Android; iPhones ignore it) */
document.addEventListener(
  'pointerdown',
  e => {
    if (navigator.vibrate && e.target.closest && e.target.closest('button,.wcard,a.go'))
      try {
        navigator.vibrate(8);
      } catch (x) {
        quiet(x);
      }
  },
  { passive: true }
);
/* v1.806 PLAY answers at once: the button changes first, the drum kit is built in slices if it is not there yet, then the band starts.
   Before, the first PLAY froze the screen while everything was built. A second tap while waiting calls it off */
let playPending = 0,
  playSeq = 0;
function playSoon(go) {
  ensureAudio();
  const n = kitName(),
    key = S.key;
  if (KITS[n + '|' + key]) return go();
  const mine = (playPending = ++playSeq),
    b = $('#bPlay');
  b.textContent = 'STOP';
  b.className = 'on';
  setTimeout(
    () =>
      kitSlices(
        n,
        key,
        () => {
          if (mine !== playPending) return;
          playPending = 0;
          if (!S.playing) go();
        },
        16
      ),
    30
  );
}
/* v1.806 sound, reverbs and the groove's kit get ready right after your first tap, so PLAY has less to do */
addEventListener(
  'click',
  () =>
    setTimeout(() => {
      try {
        if (OFFCTX || S.playing || playPending) return;
        ensureAudio();
        kitWarmGroove();
      } catch (e) {
        quiet(e);
      }
    }, 60),
  { once: true }
);
function wire() {
  $('#bPlay').addEventListener('click', () => {
    if (S.audT) {
      clearTimeout(S.audT);
      S.audT = null;
      S.solo = S.audPrev;
      S.audPrev = null;
    }
    if (playPending) {
      playPending = 0;
      $('#bPlay').textContent = 'PLAY';
      $('#bPlay').className = 'gold';
      return;
    }
    if (S.playing) return stopAndReset();
    ensureAudio();
    if (S.mode === 'walk')
      bandWalkIn(); /* v1.442 the first PLAY: the band walks in (first, so its kit is the one prepared) */
    playSoon(() => {
      S.mode === 'track' && typeof songPlaySel === 'function' ? songPlaySel() : start();
    });
  }); /* v1.0: on the SONG screen PLAY plays the song from the selected tile */
  $('#bSet').addEventListener('click', keySheet); /* UI audit Phase 5: the chip opens tempo/key/scale, not SETTINGS */
  $('#bMark').addEventListener('click', () => {
    const sn = markSnap();
    markP = null;
    markSheet(sn);
  });
  markBtn();
  $('#bMenu').addEventListener('click', () => menuSheet());
  /* v1.454 the start screen: HUM IT or CLASSIC (TWIST and SNAP moved into the MENU) */
  $('#stHum').addEventListener('click', () => startPick('hum'));
  $('#stClassic').addEventListener('click', () => startPick('classic'));
  /* UI audit Phase 5: MY GROOVES on the start screen — reopening a saved groove is 2 taps */
  $('#stGrooves').addEventListener('click', () => {
    $('#start').hidden = true;
    libSheet('grooves');
  });
  $('#modes').addEventListener('click', e => {
    const m = e.target.dataset.m;
    if (!m) return;
    if (m === 'walk') {
      S.mode = 'walk';
      goStep(S.walk.step || 0);
      refresh();
      sizeLater();
    } else if (m === 'track') enterTrack();
    else menuSheet();
  }); /* v1.0: MENU opens the menu */

  $('#bNew').addEventListener('click', () => newGrooveAsk());
  /* v1.487; UI audit Phase 5 (2026-12-21): after the first save one tap saves (with a
     "Saved · UNDO" toast); the naming sheet opens only while the groove has no name of yours */
  $('#bSave').addEventListener('click', () => {
    if (!(S.loopName && !S.loopAuto && grooveQuickSave())) grooveSaveSheet();
  });
  $('#songTabs').addEventListener('click', e => {
    const v = e.target.dataset.v;
    if (!v) return;
    S.songView = v;
    songTabsUI();
    saveSoon();
  });
  $('#bSongUndo').addEventListener('click', () => songUndo()); /* UI audit Phase 5 */
  $('#bForm').addEventListener('click', () => songStartSheet(2));
  $('#bLoop').addEventListener('click', () => {
    S.smpWhole = S.smpWhole === false;
    try {
      S.plan = blockPlan(S.blk, S.visit || 0);
      if (S.curBar) S.curBar.smp = smpInBlk(S.blk);
      buildBlocks();
      blkPanel();
    } catch (e) {
      quiet(e);
    }
    refresh();
    saveSoon();
    toast(S.smpWhole ? 'The loop plays through the whole song' : 'The loop plays only in the hook parts');
  });
  $('#bAuto').addEventListener('click', () => {
    ensureAudio();
    S.auto = !S.auto;
    if (S.auto) {
      const F = songOrder();
      if (S.playing) stop();
      S.songPos = 0;
      S.blk = F[0];
      S.visit = 0;
      S.plan = blockPlan(F[0], 0);
      S.pbar = 0;
      S.qBlk = null;
      start();
    }
    toast(S.auto ? 'Playing the whole song from the top' : 'Song off: the block you pick loops');
    refresh();
    saveSoon();
  });
  function applyIf() {
    if (ctx) applyScene(curScene(), 0.1);
  }
  $('#bRec').addEventListener('click', toggleRec);
  $('#tabs').addEventListener('click', e => {
    const t = e.target.dataset.t;
    if (!t) return;
    S.tab = t;
    buildPads();
  });
  $('#tgt').addEventListener('click', e => {
    const g = e.target.dataset.g;
    if (!g) return;
    curScene().target = g;
    setTarget(g);
    refresh();
    saveSoon();
  });
  $('#bLatch').addEventListener('click', () => {
    S.latch = !S.latch;
    refresh();
  });
  $('#bClr').addEventListener('click', () => {
    const sc = curScene();
    FXN.forEach(n => (sc[n] = 0));
    if (ctx) applyScene(sc, 0.05);
    drawFx();
    saveSoon();
  });
  ['touchend', 'click', 'pointerup'].forEach(n =>
    document.addEventListener(
      n,
      () => {
        if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
      },
      { passive: true }
    )
  );
  window.addEventListener('resize', sizeCanvases);
  document.addEventListener('contextmenu', e => e.preventDefault());
}

/* ---------- BOOT (behind the data barrier, cards-out-of-code phase 1): everything in bootApp reads
   libraries, so it runs only after loadData() has landed them — see the call at the end of this file ---------- */
function bootApp() {
  mineLoad(); /* v1.968: own hooks join HOOK_LIB once the library has landed */
  const LOADED = load();
  if (!LOADED) {
    initState();
    S.mode = 'walk';
    S.walk = { step: 0, cards: {}, cur: {} };
    S.chordsSet = false;
  }
  evoMigrate(); /* v1.979 an old DRIFT setting becomes the FILTER LFO lane */
  applyScale();
  refreshB();
  if (S.hookKind && !HOOK_KINDS.includes(S.hookKind)) S.hookKind = null;
  S.mode = 'walk';
  buildUI();
  wire();
  /* v1.0: the app always opens on a blank groove. The last one is parked: MENU → BRING BACK returns it */
  {
    const had = Object.keys((S.walk && S.walk.cur) || {}).some(k => k !== 'bpm' && k !== 'key');
    if (LOADED) {
      try {
        localStorage.setItem(
          'dd_prev',
          JSON.stringify({ name: S.loopName || '', s: snapshot(), smpOn: !!(S.smp && S.smp.on), at: Date.now() })
        );
      } catch (e) {
        quiet(e);
      }
      if (had) setTimeout(() => toast('Fresh groove! Your last one: ☰ MENU → ↶ BRING BACK'), 1200);
    }
    newLoop(true);
  }
  goStep(0);
  refresh();
  sizeCanvases();
  startScreen();
  window.__ddBooted = true;
  /* v1.967 page diet: the DEV listening grooves and the tab-PDF fonts arrive after the start (build.py LAZY) */
  try {
    const lz = document.createElement('script');
    lz.src = 'lazy.js?v=' + VERSION;
    document.head.append(lz);
  } catch (e) {
    quiet(e);
  }
  requestAnimationFrame(loop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeCanvases);
  dlP = window.claude && window.claude.use ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);
  /* installable app: register the offline cache when served from a real website (GitHub Pages). Inside a Claude artifact this quietly does nothing. */
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.hostname))
      navigator.serviceWorker.register('sw.js').catch(() => {});
  } catch (e) {
    quiet(e);
  }
  /* STORAGE: ask the browser to keep Dasco's loops and vocals (IndexedDB) instead of
     clearing them when the phone runs low on space. Granted silently for an installed app. */
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) {
    quiet(e);
  }
}

/* ---------- INSTALL as a phone app (like Gliss) ----------
   On the GitHub Pages version: Android/Chrome offers a real install, iPhone gets the Share > Add to Home Screen steps.
   Inside the Claude artifact the button opens the installable version instead. */
const APP_URL = 'https://superrated.github.io/Dasco/';
let instEv = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  instEv = e;
});
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installRow() {
  if (standalone()) return el('p', '', 'Installed as an app. It works offline and updates itself.');
  const onPages = /github\.io$/.test(location.hostname);
  const b = btn('⬇ INSTALL AS AN APP', async () => {
    if (!onPages) {
      window.open(APP_URL, '_blank');
      return;
    }
    if (instEv) {
      instEv.prompt();
      try {
        await instEv.userChoice;
      } catch (e) {
        quiet(e);
      }
      instEv = null;
      return;
    }
    sheet(x => {
      x.append(
        el('h2', '', 'INSTALL DISCO DASCO'),
        el(
          'p',
          '',
          isIOS()
            ? 'In Safari: tap Share (the square with the arrow), then Add to Home Screen.'
            : 'In Chrome: open the menu (three dots), then Install app or Add to Home screen.'
        ),
        el(
          'p',
          '',
          'It opens full screen from its own icon and works offline. On iPhone, switch the silent switch off or the sound may stay muted.'
        ),
        row(btn('DONE', closeSheet, 'gold'))
      );
    });
  });
  return row(b);
}
/* when the installed app has fetched a newer version, say so once */
try {
  if (navigator.serviceWorker && navigator.serviceWorker.controller)
    navigator.serviceWorker.addEventListener('controllerchange', () =>
      toast('A new version of Disco Dasco is ready. Reopen the app to use it.')
    );
} catch (e) {
  quiet(e);
}
/* v1.0 HOW IT WORKS: three screens on the first visit (and in the MENU any time) */
const TOUR = [
  [
    'BUILD',
    'Make a groove, one part at a time.',
    'Pick a TEMPO and a KEY, then one card per part: drums, bass, chords and so on. Tap a card to hear it, tap again to tweak it. SOLO hears one part alone. MINE: pick from the library or write your own. NONE leaves a layer out.'
  ],
  [
    'SONG',
    'Turn your groove into a song.',
    'PLAY SONG plays it from start to end. The button next to it sets the length (3 to 12 minutes). Tap a block to shape it: which parts play, filter, build-ups, endings. MIX sets the levels and the sound of the whole track.'
  ],
  [
    '☰ MENU',
    'Keep and share your music.',
    '＋ NEW GROOVE starts fresh (your last one can always come back). EXPORT SONG gives the mix, every part on its own and a MIDI file with the sections, ready for your DAW. SAVE THIS GROOVE keeps a groove with its loop and vocals; MY GROOVES lets you hear one before you open it. BACKUP makes one zip with everything.'
  ]
];
function tourSheet(i) {
  i = i || 0;
  const [h, s, p] = TOUR[i];
  sheet(b => {
    b.append(
      el('h2', '', i + 1 + ' / 3 · ' + h),
      el('p', 'tourlead', s),
      el('p', '', p),
      row(
        ...(i < 2
          ? [
              btn('SKIP', () => {
                tourDone();
                closeSheet();
              }),
              btn('NEXT ▸', () => tourSheet(i + 1), 'gold')
            ]
          : [
              btn(
                "LET'S GROOVE",
                () => {
                  tourDone();
                  closeSheet();
                },
                'gold'
              )
            ])
      )
    );
  });
}
function tourDone() {
  try {
    localStorage.setItem('dd_tour', '1');
  } catch (e) {
    quiet(e);
  }
}
setTimeout(() => {
  try {
    if (navigator.webdriver || localStorage.getItem('dd_tour')) return;
    window.TOUR_ON = 1;
    welcomeShow(); /* v1.487 the welcome screen (the tour pages stay in the MENU) */
  } catch (e) {
    quiet(e);
  }
}, 900);
/* v1.1 WHAT'S NEW: shown once to someone who used the app before (a first start gets the welcome pages instead) */
/* v1.3 HAPTICS: a short buzz (8 ms) on every button tap and card pick, where the phone can (Android); iPhones ignore it */
document.addEventListener(
  'pointerdown',
  e => {
    try {
      if (navigator.vibrate && e.target.closest && e.target.closest('button, .wcard, .kchip')) navigator.vibrate(8);
    } catch (x) {
      quiet(x);
    }
  },
  { passive: true }
);
/* the bubble: tap it to read a long line in full */
document.addEventListener('click', e => {
  const w = e.target.closest && e.target.closest('#wsay');
  if (w && !e.target.closest('button')) w.classList.toggle('open');
});
/* v1.3 WHAT'S NEW */
const NEW_13 = [
  ['DROPS', 'Every pack lands its drop its own way, with a breath of silence just before it.'],
  ['SONGS', 'The chorus lifts to new chords, the strings hold in the chorus, and a song ends on one big final hit.'],
  ['FLOURISHES', 'Louder and clearer runs and fills at the end of a phrase (✨ FLOURISH on each part).'],
  ['BASS', 'New option ANSWERS HOOK: the bass plays in the gaps of the hook.'],
  ['DRUMS', 'Open hi-hats are back on every beat, and the hats sit forward in the mix.'],
  [
    'EASIER',
    'Fewer buttons on the hook and chords (⋯ MORE, with a dot when something inside is on), a short buzz on every tap, bigger buttons.'
  ],
  ['SMOOTHER', 'Drum kits and reverbs load ahead, so picking a card or a key no longer stutters.']
];
/* v1.2 WHAT'S NEW */
setTimeout(() => {
  try {
    if (navigator.webdriver || localStorage.getItem('dd_new15')) return;
    localStorage.setItem('dd_new15', '1');
    if (window.TOUR_ON || !$('#sheet').hidden) return;
    sheet(b => {
      b.append(el('h2', '', "WHAT'S NEW IN 1.3"));
      const L = el('div', 'newlist');
      NEW_13.forEach(([h, t]) => {
        const r = el('p', '');
        r.append(el('b', '', h + ' '), document.createTextNode(t));
        L.append(r);
      });
      b.append(
        L,
        el('p', 'minehint', 'Tip: make a BACKUP now and then (☰ MENU).'),
        row(btn("LET'S GROOVE", closeSheet, 'gold'))
      );
    });
  } catch (e) {
    quiet(e);
  }
}, 1100);
/* v0.201: offer the app install on startup (not when it already runs as an app). NOT NOW asks again next start, NEVER stops asking.
   v1.487 only after a first finished groove (the handoff: it covered the first screen) */
setTimeout(() => {
  if (!window.TOUR_ON) installOffer();
}, 1500);

/* ---------- BOOT BARRIER (cards-out-of-code phase 1): the boot runs only
   once the data files have landed; a failed load halts with a plain message
   instead of dealing from an empty library ---------- */
loadData()
  .then(bootApp)
  .catch(err => {
    /* v1.966: a crash inside the boot (not only a failed download) now shows on the watchdog screen */
    if (window.__ddData && window.__ddShowDog) {
      (window.__ddErr || []).push('boot: ' + String((err && (err.stack || err.message)) || err).slice(0, 600));
      window.__ddShowDog();
    } else document.body.innerHTML = '<div class="loadhalt">Disco Dasco could not load its card library.<br>Check your connection and reload.</div>';
    throw err;
  });
