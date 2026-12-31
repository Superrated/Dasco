/* ---------- v0.215 MINE: the 6th card on every layer. PICK any pattern from the library (best rated first), or WRITE your own hook ----------
   Own hooks are HOOK_LIB entries with own:1. They are kept in this browser (dd_mine), show up in PICK, and the dealer can deal them like any hook. */
const MINE_KEY = 'dd_mine';
function mineLoad() {
  let L = [];
  try {
    L = JSON.parse(localStorage.getItem(MINE_KEY)) || [];
  } catch (e) {
    quiet(e);
  }
  L.forEach(H => {
    H.own = 1;
    if (!HOOK_LIB.some(x => x.own && x.n === H.n)) HOOK_LIB.push(H);
  });
}
function mineStore() {
  try {
    localStorage.setItem(
      MINE_KEY,
      JSON.stringify(
        HOOK_LIB.filter(H => H.own).map(({ n, r, d, mode, ev, snd, echo, del, bars, named, osw, auto, rep }) => ({
          ...(rep ? { rep } : {}) /* the keypad's BARS 1 / 2 */,
          ...(auto ? { auto: 1 } : {}) /* STAYS (AUTO ⚓) is the hook's own setting: it was dropped on save before 2026-12-21 */,
          n,
          r,
          d,
          mode,
          ev,
          snd,
          echo,
          del,
          bars,
          named,
          osw
        }))
      )
    );
  } catch (e) {
    toast('Could not save here');
  }
}
/* v1.968: mineLoad() runs from bootApp, after the data barrier (HOOK_LIB comes from data/hooks.json; at load time
   it is still null, so a phone with own hooks crashed the whole page here) */
/* ---------- v1.0 MINE, one way of working on every layer ----------
   Three tabs: LIBRARY (every pattern of the part), MY OWN (what you wrote: play, edit, rename, delete, new) and WRITE.
   One tap rule everywhere: tap = it plays and it is yours; ↩ UNDO brings back what you had when you opened the sheet.
   Your work is always kept: closing the sheet any way keeps it. Only a pattern without a single note is thrown away (and what you had comes back). */
/* two doors (Wim, 2026-12-30: "can you easily search by card type?"): LIBRARY = every card of the part, by type; MINE = your own and the writer.
   lib: the LIBRARY card. It lights up for a card you took from there, MINE for one you wrote. */
function mineCard(p, lib0) {
  const b = el('button', 'wcard wmine' + (lib0 ? ' wlibc' : ''));
  b.append(
    el('b', '', lib0 ? 'LIBRARY' : 'MINE'),
    el('small', '', lib0 ? 'every card, by type' : 'your own · write one')
  );
  /* what you took from MINE is not one of the dealt cards: this card lights up and names it */ {
    const cur = S.walk.cur[p],
      P = S.players[p];
    if (cur && cur.sub === (lib0 ? 'my pick' : 'yours') && P && !P.mute) {
      b.classList.add('on');
      b.querySelector('small').textContent = cur.title;
      /* v1.482 Wim: a chosen MINE card could not be edited (a tap only opened the library again). Now it works like every card: tap the
         one that plays to tweak it (✏ WRITE there changes its notes); ≡ LIBRARY in its corner picks another */
      const lib = el('em', 'wtap wtapbig', lib0 ? '≡ ALL' : '≡ MINE');
      lib.addEventListener('click', ev => {
        ev.stopPropagation();
        ensureAudio();
        mineSheet(p, lib0 ? 'lib' : 'own');
      });
      b.append(lib);
    }
  }
  b.addEventListener('click', () => {
    ensureAudio();
    if (b.classList.contains('on')) return mineTweak(p);
    if (lib0) return mineSheet(p, 'lib');
    mineOpen(p);
  });
  return b;
}
/* v1.482 the tweak view for the pattern you took from MINE, as for a dealt card tapped again */
function mineTweak(p) {
  S.wTweak = true;
  refreshWalk();
  const t = bandTip(p) || sgtHint(p) || tweakLine(p);
  if (t) sgtSay(t);
}
/* Saving a pattern lands on that layer's tweak screen, piano roll showing the pattern just saved (Wim).
   Explicit, not "close sheets and hope": the saved pattern is applied, the walk step is set to its layer,
   and the roll is drawn with it in the groove. */
function mineLandOnRoll(p, O) {
  closeSheet();
  try {
    if (O && mineNotes(O) && MINE_W[p]) MINE_W[p].apply(O);
  } catch (e) {
    quiet(e);
  }
  const i = WALK.indexOf(p);
  if (i >= 0) S.walk.step = i;
  S.mode = 'walk';
  S.wTweak = true;
  /* v1.927 UI pass: redraw the tweak page — its title must show the pattern's name, not the card it was copied from */
  const kb = $('#wknobs');
  if (kb) kb.dataset.k = '';
  refresh();
  refreshWalk();
  try {
    if (typeof sizeRoll === 'function') sizeRoll();
    if (typeof drawRoll === 'function') drawRoll();
  } catch (e) {
    quiet(e);
  }
}
/* v1.927 UI pass: the writers' DONE, one path for all: an unnamed pattern takes a name from how it plays, then straight back to
   the tweak page with that name as its title (no naming sheet) */
function mineDoneLand(p, O) {
  const A = S.mineAuto;
  if (A && A.p === p && A.O === O && JSON.stringify(O) === A.sig) {
    /* an untouched copy: nothing to keep (mineTidy drops it), back to the card's tweak page */
    mineLandOnRoll(p, null);
    return;
  }
  if (!mineNotes(O)) {
    closeSheet();
    refreshWalk();
    return;
  }
  if (mineDefaultName(O)) {
    let n = '';
    try {
      n = typeof kpAutoName === 'function' ? kpAutoName(p, O) : '';
    } catch (e) {
      quiet(e);
    }
    if (n && n !== O.n) mineRename(p, O, mineFreeName(p, O, n + ' · YOURS'));
  }
  mineLandOnRoll(p, O);
  sgtSay('"' + O.n + '" is yours. Rename it under MY CARDS.');
}
/* v1.0: chords have no writer: pick chords in SLOTS and a feel in RHYTHM ▾ (chord rhythms you saved earlier stay under MY OWN) */
const mineCanWrite = p => !!MINE_W[p];
/* UI audit Phase 6: the writer's seat on the walk's one bottom bar. Each writer render
   registers its own UNDO / TOOLS / DONE here; the bar (46c-walk-screen.js) reads it.
   The library tabs register UNDO (the MINE snapshot) and DONE (back to the knobs). */
let MINE_BAR = null;
let MINE_BACK = null,
  MINE_PRE = null,
  MINE_UNDO = { o: null, st: [] },
  MINE_CLIP = null,
  MINE_MSG = '';
const mineNotes = O => (O.rows ? Object.values(O.rows).reduce((a, x) => a + x.length, 0) : (O.ev || []).length),
  VEL3N = ['SOFT', 'MID', 'ACCENT'];
function mineSnap(p) {
  return {
    p,
    snap: snapPart(p),
    cur: S.walk.cur[p] ? { ...S.walk.cur[p] } : null,
    mute: !!S.players[p].mute,
    dbl: !!S.hookDbl,
    ldbl: S.leadDbl || 0,
    swing: S.swing
  };
}
function mineRestore(B) {
  if (!B) return;
  const p = B.p;
  restorePart(p, JSON.parse(JSON.stringify(B.snap)));
  S.players[p].mute = B.mute;
  if (B.cur) S.walk.cur[p] = { ...B.cur };
  else delete S.walk.cur[p];
  if (p === 'lead') {
    S.hookDbl = B.dbl;
    S.leadDbl = B.ldbl;
  }
  if (p === 'drums') S.swing = B.swing;
  dirty();
  saveSoon();
}
/* a pattern without a single note is not kept — unless you asked for the card yourself
   (＋ NEW / START EMPTY sets X.made in mineStart): that one is yours, empty or not, and
   only your own DELETE in MY CARDS throws it away. Fix batch 2 (2026-12-22): a ＋ NEW card
   whose first notes were tapped while the groove played (playing along writes nothing)
   still had 0 notes at this point and vanished without a word on the way out. */
function mineTidy(p) {
  if (!mineCanWrite(p)) return;
  const W = MINE_W[p],
    cur = W.get(),
    /* v1.839 a copy MINE made by itself on opening (mineOpen) that you never changed is not kept
       either: tapping MINE to look around must not fill MY CARDS with copies of the card */
    auto = S.mineAuto && S.mineAuto.p === p ? S.mineAuto : null,
    untouched = O => auto && O === auto.O && JSON.stringify(O) === auto.sig,
    empty = mineOwn(p).filter(O => !O.del && ((mineNotes(O) === 0 && !O.made) || untouched(O)));
  if (auto) S.mineAuto = null;
  if (!empty.length) return;
  const was = cur && empty.includes(cur);
  empty.forEach(O => mineDelete(p, O));
  if (was) {
    if (MINE_PRE && MINE_PRE.p === p) mineRestore(MINE_PRE);
    else
      try {
        applyCard(card(p, true));
      } catch (e) {
        quiet(e);
      }
  }
  MINE_PRE = null;
}
function mineClosed() {
  const p = MINE_BACK && MINE_BACK.p;
  MINE_BACK = null;
  if (S.kp) S.kp.full = 0;
  if (S.kp && S.kp.zoom) {
    /* the bar zoom and its loop end with the writer */
    S.kp.zoom = false;
    S.barLoop = null;
  }
  S.mineNew = false;
  S.mineArp = false;
  S.mineDelAsk = null;
  S.mineSel = null;
  if (p) {
    if (S.walkSolo === p && S.mineSolo) {
      walkSolo(null);
    }
    S.mineSolo = false;
    S.mineLive = false;
    S.kpLive = null; /* v1.851 play-in ends with the writer */
    S.mineRec = false;
    mineTidy(p);
  }
  MINE_PRE = null;
}
/* starting the writer from a library card forks it into a copy — say so,
   once a session, instead of letting the player think they edited the card */
function copyToast() {
  if (S.__copyTold) return;
  S.__copyTold = 1;
  toast('This is your copy. The card stays as it was.');
}
/* v1.839 MINE goes straight to the writer (Wim's screen review: four taps before you could edit):
   the part's own pattern if it plays one, otherwise a copy of what you hear now, ready to edit.
   An untouched copy is dropped again when you leave (mineTidy). LOAD CARD and MY CARDS stay one
   tap away on the tabs. Parts without a writer open the library as before. */
function mineOpen(p, from) {
  if (!mineCanWrite(p)) return mineSheet(p, 'lib');
  S.mineNew = false;
  S.mineArp = false;
  S.mineLive = false;
  S.kpLive = null; /* v1.851 play-in ends with the writer */
  /* v1.927 UI pass: no START chooser — your own pattern opens as it is, otherwise a copy of what you hear (from true) or an empty one */
  if (from == null) from = true;
  const own = (() => {
    try {
      return MINE_W[p].get();
    } catch (e) {
      quiet(e);
      return null;
    }
  })();
  if (own || (p === 'lead' && hookKind() === 'arp')) return mineSheet(p, 'write');
  mineStart(p, from);
  if (from === true)
    try {
      const O = MINE_W[p].get();
      if (O) S.mineAuto = { p, O, sig: JSON.stringify(O) };
    } catch (e) {
      quiet(e);
    }
}
/* UI audit Phase 6: MINE is a mode of the layer page, not a sheet. mineSheet is still the
   one entry and redraw call for everything MINE (the writers redraw through it after every
   structural edit), but it now points the walk at the layer and lets refreshWalkNow draw
   the writer into #wknobs — the step strip and Sgt. Groove stay at the top, the middle
   swaps knobs for pads, and the walk's bottom bar becomes the writer's bar. A sheet that
   is open over the page (a picker, the TOOLS sheet) is put away first, raw: closing it
   must not run closeSheet's session-end path, the session is the page now. */
function mineSheet(p, tab) {
  tab = tab || S.mineTab || 'lib';
  if (tab === 'pick') tab = 'lib';
  const can = mineCanWrite(p),
    own = mineOwn(p).filter(O => !O.del);
  if (tab === 'write' && !can) tab = 'lib';
  if (tab === 'own' && !can && !own.length) tab = 'lib';
  S.mineTab = tab;
  if (!MINE_BACK || MINE_BACK.p !== p) MINE_BACK = mineSnap(p);
  /* Phase 6, one exception: the ARP DESIGNER is the tallest writer there is (three
     seg rows, the preset stamps, the step grid, its own footer). On a short phone
     (<=700px) it does not fit the page the strip and bar leave — it keeps its sheet
     there, over the keypad page, and its DONE lands back on that page like any
     writer sheet. On tall phones it is a page like every other writer. */
  /* FIX BATCH 3 (test drive, 2026-12-22): the same routing predicate mineWrite uses. Keyed on
     S.mineArp alone, the branch missed the FIRST entry — that flag is only set during the first
     draw — so on a short phone the designer first drew in the page, too tall for it: its step
     grid slid under the bottom bar (taps landed on SOLO / KNOBS), and the first redraw then
     forked a second copy into this sheet over the stale page copy. */
  if (tab === 'write' && p === 'lead' && !S.mineNew && (S.mineArp || hookKind() === 'arp') && window.innerHeight <= 700) {
    sheet(b2 => {
      b2.classList.add('minebox');
      mineArp(b2, true);
    });
    return;
  }
  const sh = $('#sheet');
  if (sh && !sh.hidden) {
    sh.hidden = true;
    sh.style.top = '';
    sh.classList.remove('topbar');
  }
  const i = WALK.indexOf(p);
  if (i >= 0 && S.walk.step !== i) {
    if (S.walkSolo && S.walkSolo !== p) walkSolo(null);
    S.walk.step = i;
    S.wPlay = false;
  }
  S.mineMode = p;
  const kb = $('#wknobs');
  if (kb) kb.dataset.k = ''; /* force the redraw below even if the key would match */
  refreshWalk();
}
/* what the walk redraw keys the MINE page on: a different key is a different writer state */
const minePageKey = p =>
  'M' +
  p +
  '|' +
  (S.mineTab || 'lib') +
  '|' +
  (S.kpGrid ? 'g' : '') +
  (S.mineLive ? 'l' : '') +
  (S.mineArp ? 'a' : '') +
  (S.mineNew ? 'n' : '');
function drawMine(p, target) {
  const box = target || $('#wknobs');
  box.textContent = '';
  const wrap = el('div', 'minepage minebox');
  box.append(wrap);
  minePage(wrap, p);
  /* Phase 6 compaction, short phones (<=700px): the FULL GRID's EDIT NOTE and BAR
     rows and its idea stamps do not fit the page under the grid — they move under
     the bottom bar's TOOLS, which the grid view otherwise leaves empty (the same
     fold as the keypads' slim row). The elements keep their handlers; a tap that
     redraws rebuilds the page, and this fold, as usual. */
  if (window.innerHeight <= 700 && wrap.querySelector('.minegrid') && wrap.querySelector('.mtools')) {
    const stash = [...wrap.children].filter(
      c => c.classList.contains('mstamps') || c.classList.contains('mtools') || c.classList.contains('bslab')
    );
    if (stash.length) {
      stash.forEach(c => c.remove());
      MINE_BAR = {
        ...(MINE_BAR || { p }),
        tools: () =>
          sheet(b2 => {
            b2.append(
              el('h2', '', 'GRID · TOOLS'),
              el('p', '', 'The note and bar tools for the grid — on a short phone they live here, so the grid keeps its room.')
            );
            stash.forEach(c => {
              if (c.classList.contains('mstamps')) b2.append(el('p', 'bslab', 'IDEAS'));
              b2.append(c);
            });
          })
      };
    }
  }
}
/* the MINE frame on the page: the tweak page's own head (card name line, SOUND ▾ top-right
   in its fixed spot) with a small ✏ MINE tag, the three tabs as the app's normal pill tabs,
   then the tab's content — the writers build into the same wrap, so their rows and the
   grid's rowsMode classes land where they always did, one box down. */
function minePage(b, p) {
  const tab = S.mineTab || 'lib',
    can = mineCanWrite(p),
    own = mineOwn(p).filter(O => !O.del);
  MINE_BAR = null;
  /* ONE ROW ON TOP (2026-12-23, Wim: "this takes up too much space in the writers"): the three doors and SOUND ▾ side by side;
     the big card title and Sgt. Groove's row are gone here, the room goes to the picture and the keys */
  b.dataset.tab = tab;
  const head = el('div', 'khead kwhead');
  const sb = el('button', '', 'SOUND ▾');
  sb.addEventListener('click', () => {
    ensureAudio();
    sndSheet(p, false, () => mineSheet(p, S.mineTab));
  });
  const T = [['lib', '📂 LIBRARY']];
  if (can || own.length) T.push(['own', '⭐ MY CARDS' + (own.length ? ' · ' + own.length : '')]);
  if (can) T.push(['write', '✏ WRITE']);
  if (T.length > 1) {
    const tabs = el('div', 'ktabs');
    T.forEach(([k, label]) => {
      const x = el('button', k === tab ? 'on' : '', label);
      x.addEventListener('click', () => {
        S.mineNew = false;
        S.mineArp = false;
        S.mineDelAsk = null;
        if (k === 'write') mineOpen(p);
        else mineSheet(p, k);
      });
      tabs.append(x);
    });
    head.append(tabs);
  }
  head.append(sb);
  b.append(head);
  if (tab !== 'write') {
    laneMuteClear(); /* the drum / perc writer's lane mutes end when you leave the write tab */
    if (S.mineWriting) mineWritingEnd();
    if (S.walkSolo === p && S.mineSolo) walkSolo(null);
    S.mineSolo = false;
    S.barLoop = null;
    if (S.kp) S.kp.zoom = false;
    S.mineLive = false;
    S.kpLive = null; /* v1.851 play-in ends with the writer */
    S.mineRec = false;
    mineTidy(p);
  }
  if (tab === 'lib') mineLib(b, p);
  else if (tab === 'own') mineMy(b, p);
  else mineWrite(b, p);
  if (!MINE_BAR)
    MINE_BAR =
      tab === 'write'
        ? {
            p,
            done: () => {
              S.wTweak = true;
              closeSheet();
            }
          }
        : {
            p,
            undo: () => mineUndoAct(p, tab),
            done: () => {
              S.wTweak = true; /* KNOBS lands on the knobs, whichever page MINE was opened from */
              closeSheet();
            }
          };
}
function mineUndoAct(p, tab) {
  if (!MINE_BACK) return;
  mineRestore(MINE_BACK);
  S.mineSel = null;
  if (S.mineArp && hookKind() !== 'arp') {
    S.mineArp = false;
    tab = 'lib';
  }
  refreshWalk();
  sgtSay('Back to what you had.');
  mineSheet(p, tab);
}

/* the card lists of MINE, two side by side: as many as the room really holds, so none hides behind the arrows
   (2026-12-23: a fixed 5 or 6 a page put up to three of them out of reach on a 702px phone). The list and its
   arrows go into the page here; one page has no arrows. */
const MINE_CARDH = 54;
/* the picture on a LOAD CARD / MY CARDS card, the dealt cards' own (2026-12-24): a list of names says nothing about what they play */
const MINE_PICH = 72;
function minePic(p, f, dens) {
  if (!f) return null;
  try {
    const x = preview({ p, f, dens: dens == null ? S.players[p].dens : dens, rs: 1 });
    x.classList.add('minepv');
    return x;
  } catch (e) {
    quiet(e);
    return null;
  }
}
function mineFit(b, list, n, at, go, cardH) {
  const mk = (pg, pages) => {
    const r = row(...pagerBtns(pg, pages, go));
    r.classList.add('minefoot');
    return r;
  };
  let f = mk(0, 1);
  b.append(list, f);
  const rows = Math.max(1, Math.floor(((list.clientHeight || 180) + 6) / ((cardH || MINE_CARDH) + 6))),
    per = rows * 2,
    pages = Math.max(1, Math.ceil(n / per)),
    pg = Math.min(at || 0, pages - 1);
  f.remove();
  if (pages > 1) b.append(mk(pg, pages));
  return { per, pages, pg };
}
/* ---------- LIBRARY: every pattern of the part, in groups where there are many (hook roles, bass styles, chords / rhythms). Pages, no scrolling ---------- */
/* the types: what a card IS, in words a player knows. Drums by their era, the chords by how many there are, the rest by name */
const LIB_TYPES = {
  drums: ['DISCO', 'SPACE', 'HOUSE'],
  keys: ['2 CHORDS', '3 CHORDS', '4 CHORDS', 'HAPPY', 'RHYTHMS'],
  chank: ['SCRATCHES', 'STABS', 'RINGING', 'OFFBEAT', 'NOTES'],
  perc: ['SHAKERS', 'BELLS', 'DRUMS', 'ACCENTS'],
  hstr: ['TO THE HOOK', 'LONG NOTES', 'HITS', 'MELODIES', 'PATTERNS', 'RUNS']
};
const LIB_NAMES = {
  chank: {
    STABS: 'E-STABS|PUSH THE ONE|DOUBLE STABS|THREE-THREE-TWO|BACKBEAT CHUCK|CLAVE STABS|STAB & SPACE|QUARTER CHOP|ONE AND THREE|HALF-BAR ANSWER',
    RINGING: 'CHOP & RING|RING BOUNCE|OFFBEAT RING|RING & RUSH|AROUND THE BEAT|STRUT',
    OFFBEAT: 'ON THE AND|UPSTROKES|OFFBEAT POP|LATE SKANK|OFFBEAT BURSTS',
    NOTES: 'CHOP LINE|SINGLE-NOTE POPS|MUTED ARP|BEAT POPS'
  },
  perc: {
    BELLS: 'CLAVE BELL|AFRO BELL|COWBELL FUNK|AGOGO TWO-TONE|HALF-TIME',
    DRUMS: 'CONGA TUMBAO|BONGO LINES|BONGO RUNS|TIMBALE CUTS|SON CLAVE|LATIN|SYNDRUM DROPS',
    ACCENTS: 'BEFORE THE SNARE|SNARE PICKUPS|ANSWER HITS|AFTER THE KICK|LATE HITS'
  },
  hstr: {
    'LONG NOTES':
      'SWELL|HELD OCTAVES|SLOW BLOOM|HIGH HELD NOTE|GLIDING PAD|ONE HELD NOTE|LONG FIRST|SWELL + REPEATS|SWELL + HIT|SWELL + DROP|PEDAL + PICKUPS|TREMOLO|TREMOLO RISE|GATED TREMOLO|TRILL|BORROWED|CREEP|CALL + SWELL',
    HITS: 'STAB + ECHO|OFFBEAT HITS|PUSHED HITS|DOTTED HITS|CLAVE HITS|TWO STABS|QUARTER HITS|LOFT STAB|CHOPPED|OFFBEAT ENTRY',
    PATTERNS: 'OSTINATO|FAST OSTINATO|SLOW OSTINATO|OCTAVE PULSE|DISCO OCTAVES|PIZZICATO PATTERN|STRING ARPEGGIO|SEESAW|UNISON RIFF|WALKING OCTAVES|MUTANT',
    RUNS: 'FALLS|RAIN FALLS|OFFBEAT FALLS|ROLL INTO THE ONE|SCALE RUNS|PHRASE-END RUNS|VIOLIN RISE|CHROMATIC RUN-UP|ANSWER FALL|OCTAVE LIFT'
  }
};
const libNm = x => x.name.split(' · ')[0];
function libType(p, x) {
  if (p === 'drums') return { disco: 'DISCO', space: 'SPACE', house: 'HOUSE' }[(DRUM_ALL[x.f.tpl] || {}).era] || 'DISCO';
  if (p === 'keys') {
    if (x.id.includes('/RHYTHM-')) return 'RHYTHMS';
    const say = x.name.split(' · ')[1] || '',
      v = VIBES.find(q => 'keys/pat/' + q.n === x.id && q.s === say) || VIBES.find(q => q.n === libNm(x));
    if (/^I(maj|[69\s]|$)/.test(say) || /^(IV – V|ii – V – I)/.test(say)) return 'HAPPY';
    const n = v ? new Set(v.c).size : 4;
    return n <= 2 ? '2 CHORDS' : n === 3 ? '3 CHORDS' : '4 CHORDS';
  }
  if (x.f && x.f.fromHook) return 'TO THE HOOK';
  for (const [t, L] of Object.entries(LIB_NAMES[p] || {})) if (L.split('|').includes(libNm(x))) return t;
  return { chank: 'SCRATCHES', perc: 'SHAKERS', hstr: 'MELODIES' }[p] || null;
}
/* the ways that answer YOUR hook (STR_HOOK, 47-groove.js): they were only ever dealt, never on a shelf. Those this hook leaves no room for stay away */
function libHookWays() {
  const L = S.players.lead,
    P = S.players.hstr;
  if (!S.walk.cur.lead || !L || !L.pat || L.mute) return [];
  return Object.keys(STR_HOOK)
    .filter(k => {
      try {
        return k !== 'stabs' && strFromHook(k, rng(1)).filter(Boolean).length >= 2;
      } catch (e) {
        quiet(e);
        return false;
      }
    })
    .map(k => ({
      id: 'hstr/hook/' + k,
      name: STR_HOOK[k].n + ' · ' + STR_HOOK[k].d,
      f: { fromHook: k },
      dens: 0.6,
      use: () => {
        P.spec = { fromHook: k };
        P.rs = rint();
        P.dens = 0.6;
        if (S.kn && S.kn.hstr) delete S.kn.hstr.style;
        if (STR_HOOK[k].snd) setSnd('hstr', STR_HOOK[k].snd);
        P.mor = null;
        P.kept = false;
        dropCache('hstr');
        regen('hstr');
        dirty();
      }
    }));
}
function mineLib(b, p) {
  /* v1.480 the library as it is: review ratings never filter or order it (they are a dev tool, RATE ALL's KEEP-first and DROP-hidden went) */
  const hk = x => HOOK_LIB.find(h => 'lead/pat/' + h.n === x.id);
  if (S.minePgOf !== p) {
    /* page 7 of the drums is not page 7 of the chords */
    S.minePgOf = p;
    S.minePg = 0;
  }
  let pool = p === 'hstr' ? [...libHookWays(), ...libPatterns(p)] : libPatterns(p);
  if (p === 'lead')
    pool = pool.filter(x => {
      const H = hk(x);
      return H && !H.del && !H.own;
    });
  const grp = x =>
      p === 'lead'
        ? hk(x).r || 'HOOK'
        : p === 'bass'
          ? x.name.replace(/ \d+$/, '')
          : libType(p, x),
    G = [...new Set(pool.map(grp))].filter(g => g != null);
  if (LIB_TYPES[p]) G.sort((x, y) => LIB_TYPES[p].indexOf(x) - LIB_TYPES[p].indexOf(y));
  if (G.length > 1) {
    /* the type you looked at last; coming in fresh, the type of the card that plays */
    const now = pool.find(x => x.id === S.mineSel) || pool.find(x => S.walk.cur[p] && libNm(x) === S.walk.cur[p].title),
      g = G.includes(S.mineRole) ? S.mineRole : now ? grp(now) : G[0],
      rs = pickRow(
        'mineroles',
        G.map(r => [
          r,
          p === 'bass'
            ? r.replace(' THE KICK', '').replace(/ (GROOVE|FUNK|OCTAVES|DISCO|PUMP|SEQUENCE|HOUSE|HOLD)$/, '')
            : r
        ]),
        g,
        r => {
          S.mineRole = r;
          S.minePg = 0;
          mineSheet(p, 'lib');
        }
      );
    rs.classList.add('n' + G.length);
    b.append(rs);
    pool = pool.filter(x => grp(x) === g);
  }
  const list = el('div', 'minelist'),
    { per, pages, pg } = mineFit(b, list, pool.length, S.minePg, n => {
      S.minePg = n;
      mineSheet(p, 'lib');
    }, pool.some(x => x.f) ? MINE_PICH : 0),
    kind = (p === 'lead' && G.length > 1 && pool.length ? grp(pool[0]) : '') + ' · ';
  pool.slice(pg * per, pg * per + per).forEach(x => {
    const nm = x.name.split(' · ')[0],
      it = el('button', 'mineitem' + (S.mineSel === x.id ? ' sel' : ''));
    let info = x.name.split(' · ').slice(1).join(' · ');
    if (!info && x.line)
      try {
        const q = parseBass(x.line, 0.6),
          n = q.filter(e => e && !e.ghost).length;
        info = Math.round(n / (q.length / 16)) + ' notes a bar';
      } catch (e) {
        quiet(e);
      }
    if (kind.length > 3 && info.toUpperCase().startsWith(kind)) info = info.slice(kind.length); /* the lit group says it already */
    if (/^rewrite$/i.test(info.trim())) info = ''; /* a note to ourselves, not a description */
    const pv = minePic(p, x.f, x.dens);
    it.append(el('b', '', nm), ...(info || !pv ? [el('small', '', info)] : []), ...(pv ? [pv] : []));
    if (pv) it.classList.add('haspv');
    it.addEventListener('click', () => {
      ensureAudio();
      const P = S.players[p];
      if (P && P.mute) P.mute = false;
      S.mineSel = x.id;
      x.use();
      if (p === 'lead') {
        const H = hk(x);
        S.hookDbl = !!(H && H.shadow);
      }
      S.walk.cur[p] = { p, title: nm, sub: 'my pick', rs: -1 };
      if (!S.playing) start();
      saveSoon();
      refreshWalk();
      mineSheet(p, 'lib');
    });
    list.append(it);
  });
}

/* ---------- MY OWN: what you wrote. Tap = it plays. The row under the list works on the one that plays: EDIT, RENAME, DELETE (tap twice). ＋ NEW starts another ---------- */
function mineMy(b, p) {
  const can = mineCanWrite(p),
    W = MINE_W[p],
    own = mineOwn(p).filter(O => !O.del),
    cur = W && W.get ? W.get() : null,
    sel = cur && own.includes(cur) ? cur : null,
    list = el('div', 'minelist'),
    per = window.innerHeight < 680 ? 4 : 6, /* the list shares its page with two button rows */
    pages = Math.max(1, Math.ceil(own.length / per)),
    pg = Math.min(S.mineOwnPg || 0, pages - 1);
  own.slice(pg * per, pg * per + per).forEach(O => {
    const it = el('button', 'mineitem' + (O === sel ? ' sel' : ''));
    it.append(
      el('b', '', O.n),
      el(
        'small',
        '',
        mineNotes(O) +
          ' notes' +
          (O.bars ? ' · ' + O.bars + (O.bars === 1 ? ' bar' : ' bars') : '') +
          (O === sel ? ' · playing' : '')
      )
    );
    const pv = minePic(p, p === 'lead' ? { kind: 'riff', hook: HOOK_LIB.indexOf(O), hookN: O.n } : mineSpec(p, O));
    if (pv) {
      it.append(pv);
      it.classList.add('haspv');
    }
    it.addEventListener('click', () => {
      ensureAudio();
      if (p === 'lead') mineUse(O);
      else mineApply(p, O);
      S.mineDelAsk = null;
      if (!S.playing) start();
      saveSoon();
      refreshWalk();
      mineSheet(p, 'own');
    });
    list.append(it);
  });
  if (own.length) b.append(list);
  b.append(
    el(
      'p',
      'minehint',
      !own.length
        ? 'Nothing of your own here yet. Tap ＋ NEW and write one.'
        : sel
          ? '"' + sel.n + '" is playing. The buttons below work on it.'
          : 'Tap one: it plays. Then you can edit, rename or delete it.'
    )
  );
  if (own.length) {
    const ask = sel && S.mineDelAsk === sel.n,
      r = row(
        ...(can
          ? [
              btn('✎ EDIT', () => {
                if (!sel) return;
                S.mineNew = false;
                S.mineArp = false;
                S.mineLive = false;
                S.kpLive = null; /* v1.851 play-in ends with the writer */
                S.mineBar = 0;
                S.mineStep = null;
                mineSheet(p, 'write');
              })
            ]
          : []),
        btn('RENAME', () => {
          if (sel) mineNameSheet(p, sel, 'own');
        }),
        btn(
          ask ? 'SURE? TAP AGAIN' : 'DELETE',
          () => {
            if (!sel) return;
            if (!ask) {
              S.mineDelAsk = sel.n;
              mineSheet(p, 'own');
              return;
            }
            S.mineDelAsk = null;
            const n = sel.n,
              B = MINE_BACK;
            mineDelete(p, sel);
            /* the deleted one was playing: go back to what you had when you opened MINE, or a fresh card if that was this one */
            const sp = (B && B.p === p && B.snap.spec) || {};
            if (B && B.p === p && sp.ownN !== n && sp.hookN !== n) mineRestore(B);
            else
              try {
                applyCard(card(p, true));
              } catch (e) {
                quiet(e);
              }
            MINE_BACK = mineSnap(p);
            refreshWalk();
            sgtSay('"' + n + '" is gone.');
            mineSheet(p, 'own');
          },
          ask ? 'on' : ''
        )
      );
    r.classList.add('mtools');
    if (!sel) r.classList.add('nosel');
    b.append(r);
  }
  const f = row(
    ...(pages > 1
      ? pagerBtns(pg, pages, n => {
          S.mineOwnPg = n;
          mineSheet(p, 'own');
        })
      : []),
    ...(can
      ? [
          btn(
            '＋ NEW',
            () => {
              S.mineArp = false;
              mineStart(p, false); /* v1.927 UI pass: ＋ NEW starts an empty pattern, no chooser */
            },
            own.length ? '' : 'gold'
          )
        ]
      : [])
    /* Phase 6: UNDO and KNOBS are on the bottom bar */
  );
  f.classList.add('minefoot');
  b.append(f);
}

/* ---------- WRITE: one bar at a time on 16 big tiles. ▲▼ moves a note (hooks and bass: only notes that fit; chords: softer/harder), TAP + SWIPE plays one in ----------
   Hooks are HOOK_LIB entries (ev: [step, chord note, length]). Bass lines and chord rhythms are kept in dd_mine2 and played through spec.own. */
const MINE2_KEY = 'dd_mine2';
let MINE2 = { bass: [], keys: [] };
try {
  MINE2 = { bass: [], keys: [], ...(JSON.parse(localStorage.getItem(MINE2_KEY)) || {}) };
} catch (e) {
  quiet(e);
}
const mineOwn = p => (p === 'lead' ? HOOK_LIB.filter(H => H.own && !H.del) : MINE2[p] || (MINE2[p] = []));
/* string lines written before v1.0 used 10 steps from scale note 7: move them onto the new 15-step range so they sound the same */
(MINE2.hstr || []).forEach(O => {
  if (O.v !== 2) {
    O.ev.forEach(e => {
      e[1] += 5;
    });
    O.v = 2;
  }
});
function mine2Store() {
  try {
    localStorage.setItem(MINE2_KEY, JSON.stringify(MINE2));
  } catch (e) {
    toast('Could not save here');
  }
}
/* bass: a ladder of notes that fit any chord, low to high */
/* v1.0: 11 steps. 2 = the step above the root (kept in the scale), 5↑ = the 5th above the octave, → = a lead-in: always a half step
   below the note that comes next, so it slides into it, also across a chord change */
const BLAD = ['l', '0', '2', '3', '4', '5', '6', 'b', 'o', 'h', '>'],
  BLADN = { l: 'R↓', 0: 'R', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', b: '7', o: 'R↑', h: '5↑', '>': '→' },
  BLEAD = 10;
/* bass lines written before v1.0 used the 8-step ladder: move them onto the new one */
(MINE2.bass || []).forEach(O => {
  if (O.bv !== 2) {
    O.ev.forEach(e => {
      if (e[1] >= 2) e[1] += 1;
    });
    O.bv = 2;
  }
});
const MINE_W = {
  lead: {
    word: 'HOOK',
    max: 9,
    def: 4,
    get: () => {
      const sp = S.players.lead && S.players.lead.spec;
      if (sp && sp.ownCopy && sp.ownN) {
        const C = HOOK_LIB.find(h => h.own && !h.del && h.n === sp.ownN);
        if (C) return C;
      }
      const H = sp && sp.hook != null ? hookOf(sp) : null;
      return H && H.own ? H : null;
    },
    name: (e, ci) => {
      try {
        return nn(((hookCPitch({ c: e[1], sd: e[4], bt: e[6] }, ci) % 12) + 12) % 12);
      } catch (x) {
        return '' + e[1];
      }
    },
    h: e => e[1] / 9,
    make: from => {
      const n = HOOK_LIB.filter(H => H.own).length + 1,
        sp = S.players.lead.spec,
        /* v1.017 a hook you hummed (or made with NEW NOTES) is what you hear now: START FROM WHAT I HAVE copies that, not the card it came from */
        LP = S.players.lead,
        /* CLAUDE NOTE-FAULTS #3: the copy used to come from the CARD (hookOf)
           unless the groove was kept — but what plays is the pattern GEN built
           from the card: hookShape's motif repeat, the ANSWER rewrite, the
           rest bars, and for GROWN hooks the grown line held in the spec (the
           lib card's own ev is a different, longer object: a GROWN deal
           playing 27 notes copied as 135). The copy is now taken from the
           PLAYED pattern whenever every event has a hook-ev form (c or i);
           motif/acid/arp patterns (mo/ac/arp events) keep the old card path.
           Every event field is carried back: sd, vl, bt, wc and the flag
           letters (the old kept-only path dropped all but the accent, and
           its range filter dropped chord notes above index 9). */
        /* the copy source is P.base where it exists: the pattern GEN made,
           before shapeIt ran the groove's BUSY/PUSH/VARY knobs over it. The
           copy's own regen runs those same knobs again (same rs, same
           settings), so starting from the shaped pattern would shape the
           notes twice — VARY's bar-2 answer moved a copied note a second
           time. P.pat is the fallback for kept grooves, whose base is gone. */
        /* a bar the card left empty and the band fills with a repeat (hookShape: FIRST BREATH, HALF LIGHT) is written out too:
           without it your first edit silenced that bar (2026-12-23) */
        /* v2.102 kept = the pattern was replaced (a hum, NEW NOTES): the base is still the old card's, and EDIT opened that instead */
        base0 = !LP.kept && LP.base && LP.base.some(e => e) ? LP.base : null,
        barHas = (P, s) => P.slice(s & ~15, (s & ~15) + 16).some(Boolean),
        patSrc =
          base0 && LP.pat && LP.pat.length === base0.length && !LP.pat.some(e => e && e.c == null && e.i == null)
            ? base0.map((e, s) => (e || barHas(base0, s) ? e : LP.pat[s]))
            : base0 || LP.pat,
        patEv =
          from && patSrc && patSrc.some(e => e) && patSrc.every(e => !e || e.c != null || e.i != null) ? patSrc : null,
        made = !!patEv,
        F = made
          ? {
              mode: patEv.some(e => e && e.c != null) ? 'chord' : 'scale',
              ev: patEv
                .map((e, i) => {
                  if (!e) return null;
                  const fl =
                    (e.acc ? 'a' : '') +
                    (e.slide ? 's' : '') +
                    (e.anch ? 'k' : '') +
                    (e.g ? 'g' : '') +
                    (e.r ? 'r' : '') +
                    (e.h ? 'h' : '');
                  const x = [i, e.c != null ? e.c : e.i - 3, e.len || 1, fl];
                  if (e.sd) x[4] = e.sd;
                  if (e.vl != null) x[5] = e.vl;
                  if (e.bt) x[6] = e.bt;
                  if (e.wc != null) x[7] = e.wc;
                  return x;
                })
                .filter(Boolean),
              snd: (sp && sp.hook != null && hookOf(sp) ? hookOf(sp).snd : null) || ['vapluck', 'vasquare', 'fmclav'],
              echo: (S.kn && S.kn.lead && S.kn.lead.echo) ?? (hookOf(sp) ? (hookOf(sp).echo ?? 0.2) : 0.2)
            }
          : from && sp && sp.hook != null
            ? hookOf(sp)
            : null,
        md = F ? F.mode || 'scale' : S.mineHookMode === 'scale' ? 'scale' : 'chord',
        H = {
          n: 'MY HOOK ' + n,
          r: 'MINE',
          d: 'written by you',
          mode: md,
          ev: made
            ? F.ev.map(e => e.slice())
            : F
              ? F.ev.filter(e => (md === 'chord' ? e[1] >= 0 && e[1] <= 9 : e[1] >= -3 && e[1] <= 14)).map(e => e.slice())
              : [],
          snd: F ? (F.snd || ['vapluck', 'vasquare', 'fmclav']).slice() : ['vapluck', 'vasquare', 'fmclav'] /* a hook with no snd list of its own threw here and the copy sheet never opened (latent; the made branch above already defaults the same way) */,
          echo: F ? (F.echo ?? 0.2) : 0.2,
          own: 1
        };
      /* the card-level marks GEN re-derives pattern fields from: AUTO ⚓, the
         ONE NOTE pin, PIANO voicing, and the spec's stay/reshape (mineUse) */
      const HC = from && sp && sp.hook != null ? hookOf(sp) : null;
      if ((made && patEv.some(e => e && e.auto)) || (HC && HC.auto)) H.auto = 1;
      if (made && patEv.some(e => e && e.pi)) H.r = 'PIANO';
      if (HC && HC.osw) H.osw = 1;
      if (HC && HC.nf) H.nf = 1; /* CLAUDE NOTE-FAULTS #3 cause 1: the no-follow mark is a card field too — dropping it let the band answer a hook that should be left alone */
      if (sp && sp.stay) H.stay = 1;
      if (sp && sp.reshape) H.reshape = 1;
      if (sp && sp.runs) H.runs = sp.runs; /* FAULT HUNT 2026-12-15: the flourish gate lives on the spec (flRuns) — a copy that dropped it played the phrase ends plain (LATE CHOP SPARSE, FRENCH STAIRS) */
      if (H.mode === 'scale') {
        /* v1.833 no scale-note writer any more: the notes you hear, typed on keys and pinned.
           CLAUDE NOTE-FAULTS #3: the heard pitches now come from the played
           pattern itself (hookPitchOf per event), not the display roll. */
        let heard = null;
        try {
          if (made) {
            heard = {};
            patEv.forEach((e, s) => {
              if (e) heard[s] = hookPitchOf(e, hookCi(s >> 4), s) - 12 * kn('lead', 'oct', 0);
            });
          } else if (F && F === hookOf(sp)) {
            heard = {};
            rollNotes('lead').forEach(
              q => (heard[q.s] = q.m - 12 * kn('lead', 'oct', 0))
            ); /* the OCTAVE chip stays a chip */
          }
        } catch (x) {
          heard = null;
        }
        /* FAULT HUNT 2026-12-15 (CLAUDE NOTE-FAULTS #3, cause 2): the v1.833
           conversion re-spelled every scale note as a home-chord keypad pin
           (wc + anch + the 'h' flag), so the copy kept the home chord's
           pitches instead of following the chords — GROWN changed 70 of 72
           notes from that alone. A copy now keeps the pattern's own form:
           scale notes stay scale notes (the scale writer, MINE_WS, still
           edits them), chord notes stay chord notes. mineScaleToKeys remains
           for hooks the user starts on the keypad (mineStartShape). */
        void heard;
      }
      /* FAULT HUNT 2026-12-15 (CLAUDE NOTE-FAULTS #3, cause 2 — the second
         site): a START FROM copy is stamped so the write sheet's v1.833
         keypad conversion (mineWrite, below) leaves its form alone; that
         conversion is for hooks the user authored in the retired scale
         writer, not for a faithful copy of a card — left unstamped, a
         scale-mode copy (MOTIF FOUR) was re-spelled into home-chord pins
         the moment its own sheet opened, and every note tripled into the
         pin voicings */
      if (from === true) H.copy = 1;
      HOOK_LIB.push(H);
      return H;
    },
    slide: {
      get: e => (e[3] || '').includes('s'),
      set: (e, on) => {
        e[3] = (e[3] || '').replace('s', '') + (on ? 's' : '');
      }
    },
    ans: 1,
    vel: 1,
    /* v1.196 FIT: scale-mode notes that rub against the chord move to the nearest chord tone (chord-mode notes always fit) */
    fit: O => {
      if ((O.mode || 'scale') !== 'scale') return 0;
      let n = 0;
      O.ev.forEach(e => {
        const k = fitK(e[1] + 3, e[0], e[2], 3, 17) - 3;
        if (k !== e[1]) {
          e[1] = k;
          n++;
        }
      });
      return n;
    },
    apply: H => mineUse(H),
    store: () => mineStore(),
    play: (e, ci) =>
      leadNote(
        ctx.currentTime + 0.01,
        hookCPitch({ c: e[1], sd: e[4], bt: e[6] }, ci) + 12 * kn('lead', 'oct', 0),
        Math.min(0.6, e[2] * sd()),
        false,
        {}
      )
  },
  bass: {
    word: 'BASSLINE',
    max: BLAD.length - 1,
    def: 1,
    get: () => {
      const sp = S.players.bass && S.players.bass.spec;
      return sp && sp.ownN ? MINE2.bass.find(O => O.n === sp.ownN) || null : null;
    },
    name: (e, ci) => (e[1] === BLEAD ? '→' : BLADN[BLAD[e[1]]] + ' ' + nn(mineBassPc(e[1], ci))),
    /* v1.196 FIT: the 2, 4 and 6 on the beat or held, and any spicy note, move to the nearest chord note (R, 5) */
    fit: O => {
      let n = 0;
      O.ev.forEach(e => {
        const ci = mineCi('bass', Math.floor(e[0] / 16), e[0] % 16),
          strong = e[0] % 4 === 0 || (e[2] || 1) >= 2;
        if ([2, 4, 6].includes(e[1]) && (strong || MINE_W.bass.spicy(e[1], ci))) {
          e[1] = e[1] === 2 ? 1 : 5;
          n++;
        }
      });
      return n;
    },
    /* SPICY: the note is not in the chord and sits a half step above a chord note: it rubs (fine as a passing note) */
    spicy: (k, ci) => {
      if (k === BLEAD) return false;
      const pc = mineBassPc(k, ci),
        rp = (S.key + CH[ci].off) % 12,
        ct = CH[ci].t.map(t => (rp + t) % 12),
        ext = CH[ci].v.map(t => (rp + t) % 12);
      return !ct.includes(pc) && !ext.includes(pc) && ct.some(q => (q + 1) % 12 === pc);
    },
    h: e => e[1] / (BLAD.length - 1),
    make: from => {
      const O = { n: 'MY BASS ' + (MINE2.bass.length + 1), ev: [], bv: 2 };
      if (from) {
        /* start from the line you hear now */ const pat = S.players.bass && regenPat('bass');
        if (pat)
          pat.forEach((e, s) => {
            if (e && s < 64) {
              const k = e.ap != null ? BLEAD : BLAD.indexOf(e.tone);
              if (k >= 0) {
                const a = [s, k, Math.max(1, Math.min(64, Math.round(e.len || 1)))];
                /* the card's ghosts, accents, pops and slides come along.
                   CLAUDE NOTE-FAULTS #3: so do the marks the old copy dropped —
                   the anchor (a[7]), the chord it was written over (a[8]), the
                   next-chord landing (a[9], written out as the 'n' flag) and the
                   octave-down mark (a[10], 'd') — each one moves the pitch when
                   it is lost. A plain note under v 0.67 rides as the soft class
                   so a written 'q'/5 velocity survives instead of jumping to
                   the default 0.78. Lengths are no longer clamped at 16: the
                   dealt held-note tail rings past it. */
                if (k !== BLEAD) {
                  a[5] = e.ghost ? 0 : e.pop ? 4 : e.acc ? 3 : e.v != null && e.v < 0.67 ? 1 : 2;
                  if (e.slide) a[6] = 1;
                  if (e.anch) a[7] = 1;
                  if (e.wc != null) a[8] = e.wc;
                  if (e.nx) a[9] = 1;
                  if (e.dn) a[10] = 1;
                } else {
                  /* a written approach keeps its own target tone and
                     direction (a[3]/a[4], written out by line() as the
                     < / ^ run) — the old copy re-aimed every approach at
                     the next note, a half step below (CLAUDE NOTE-FAULTS
                     #3 cause 1: ap "0" came back as ap "l") */
                  a[3] = e.ap;
                  a[4] = e.dir != null ? e.dir : -1;
                }
                O.ev.push(a);
              } else if (e.ap == null && e.tone != null && !e.ln && e.lnTo == null && !e.auto) {
                /* FAULT HUNT 2026-12-15 (CLAUDE NOTE-FAULTS #3, residual):
                   a tone the writer's ladder has no letter for — 'm' (the
                   minor third over the chord) and 'd' (the tritone) — was
                   dropped silently: TIGHT FUNK's slide-in notes vanished
                   from the copy (8 played notes lost, 0 added). The event
                   rides in on a placeholder tone, marked at a[11]; the
                   bake below must re-spell it as an anchored note with
                   exactly the dealt pitch, and an entry it cannot re-spell
                   is removed again — never written as the placeholder. */
                const a = [s, 1, Math.max(1, Math.min(64, Math.round(e.len || 1)))];
                a[5] = e.ghost ? 0 : e.pop ? 4 : e.acc ? 3 : e.v != null && e.v < 0.67 ? 1 : 2;
                if (e.slide) a[6] = 1;
                if (e.anch) a[7] = 1;
                if (e.wc != null) a[8] = e.wc;
                if (e.nx) a[9] = 1;
                if (e.dn) a[10] = 1;
                a[11] = 1;
                O.ev.push(a);
              }
            }
          });
        if (pat) {
          /* FAULT HUNT 2026-12-15 (CLAUDE NOTE-FAULTS #3): bake the two
             play-time behaviours a written line cannot express, so the copy
             sounds like the line you hear. (1) The generated step-14
             approach (bassApproach, which never passes through the pattern)
             becomes a written approach with its own target and direction —
             the takeover decision is replayed through bassApproachTakes
             itself. (2) A tone note whose dealt pitch the plain copy would
             move — pedal bars resolving at home, the on-beat 2/6 move, the
             strong-beat guard, slash bass (all skipped for a written line)
             — is re-spelled as an anchored note over the chord it sounded
             on, when a ladder tone over that chord gives the dealt pitch
             exactly (checked through bassPitchAt itself, both ways). */
          const P = S.players.bass,
            spB = P.spec;
          for (let bar = 0; bar < 4; bar++) {
            const s = bar * 16 + 14,
              x = { bs: 14, s, bar, ci: slotAt(bar), nci: slotAt(bar + 1), pat: () => pat, track: false, b: null, shadowOnly: false };
            if (typeof bassApproachTakes === 'function' && bassApproachTakes(x, pat[s])) {
              const salt = (P.rs || 1) * 31 + (bar % 4) * 7,
                ap = chordApproaches(bassNciEff(x))[0],
                /* the generated approach posts at the 0.9 gate; a written
                   note posts at the pattern path's 0.86 gate — 1.05 steps
                   written lands on the same played length */
                a = [s, BLEAD, 1.05];
              a[3] = '0';
              a[4] = ap ? ap.semi[hash01(salt + 3) < 0.6 ? 0 : 1] : hash01(salt + 3) < 0.6 ? -1 : 1;
              const ix = O.ev.findIndex(q => q[0] === s);
              if (ix >= 0) O.ev[ix] = a;
              else O.ev.push(a);
            }
          }
          try {
            O.ev.forEach(a => {
              const e = pat[a[0]];
              /* FAULT HUNT 2026-12-15: AUTO ⚓ events (e.auto) are baked like
                 the other play-time transforms — bassPitchAt's dealt call
                 takes the autoPin branch itself, so a note autoPin moved
                 (STRUT GROOVE's single +1 shifts) is re-spelled to the
                 pitch it was heard at; the old skip left it plain */
              if (!e || a[1] === BLEAD || e.tone == null || e.ap != null || e.ln || e.lnTo != null) return;
              const s = a[0],
                bar = (s / 16) | 0,
                bs = s % 16,
                xCi = halfCi(bar) != null ? slotAtS(bar, bs) : slotAt(bar),
                xNci = bs < 8 && halfCi(bar) != null ? halfCi(bar) : slotAt(bar + 1),
                fol = typeof bassFollows === 'function' && bassFollows() && !VB,
                ci = fol ? bassCiEff({ bar, ci: xCi }) : holdCi(),
                nci = fol ? bassNciEff({ bar, nci: xNci }) : holdCi(),
                dealt = bassPitchAt(e, bs, ci, nci, bassPedalBar(bar) ? null : xCi, xNci),
                sim = {
                  tone: BLAD[a[1]],
                  len: a[2],
                  anch: a[7] || 0,
                  wc: a[8],
                  nx: a[9] || 0,
                  dn: a[10] || 0,
                  ghost: a[5] === 0,
                  acc: a[5] === 3,
                  pop: a[5] === 4,
                  slide: a[6] || 0
                };
              P.spec = { ...spB, ownN: O.n };
              const ci2 = fol ? bassCiEff({ bar, ci: xCi }) : holdCi(),
                nci2 = fol ? bassNciEff({ bar, nci: xNci }) : holdCi();
              let baked = null;
              try {
                /* a[11] marks a placeholder for a tone outside the ladder
                   ('m'/'d'): its plain sim is meaningless, so the anchor
                   search always runs for it — and over every chord in the
                   library, not just the bar's context: a minor third over
                   a major chord is no ladder tone of any nearby chord,
                   but it is a root or a third somewhere in CH, and the
                   anchor only has to reproduce the dealt pitch */
                if (a[11] || bassPitchAt(sim, bs, ci2, nci2, xCi, xNci) !== dealt)
                  /* the anchor chord is a free choice — the dealt chord
                     first (a pedal bar's home root is not a ladder tone
                     over the bar's own chord), then the copy's chord, the
                     next chord, the bar's own chord and home */
                  for (const wcA of a[11] ? [...new Set([ci, ci2, nci, xCi, S.slots[0], ...CH.keys()])] : [ci, ci2, nci, xCi, S.slots[0]]) {
                    if (baked) break;
                    if (wcA == null || !CH[wcA]) continue;
                    for (const t of BLAD) {
                      if (t === '>') continue;
                      if (bassPitchAt({ tone: t, anch: 1, wc: wcA, len: a[2], dn: a[10] || 0 }, bs, ci2, nci2, xCi, xNci) === dealt) {
                        baked = [t, wcA];
                        break;
                      }
                    }
                  }
              } finally {
                P.spec = spB;
              }
              if (baked) {
                a[1] = BLAD.indexOf(baked[0]);
                a[7] = 1;
                a[8] = baked[1];
                delete a[11];
              }
            });
          } catch (x) {
            quiet(x);
          }
          /* an un-respelled placeholder (a[11] still set) is dropped, as
             the old copy dropped it — never written out as the root it
             rode in on */
          for (let i = O.ev.length - 1; i >= 0; i--) if (O.ev[i][11]) O.ev.splice(i, 1);
          O.ev.sort((a, c) => a[0] - c[0]);
        }
      }
      MINE2.bass.push(O);
      return O;
    },
    vel: 1,
    loudN: ['GHOST', 'SOFT', 'MID', 'ACCENT', 'POP'],
    slide: {
      get: e => !!e[6],
      set: (e, on) => {
        e[6] = on ? 1 : 0;
      }
    },
    apply: O => mineApply('bass', O),
    store: () => mine2Store(),
    line: O => {
      const ev = evLoop(O.ev, O.bars)
          .slice()
          .sort((a, c) => a[0] - c[0]),
        next = s => {
          const n = ev.filter(q => q[1] !== BLEAD);
          return n.find(q => q[0] > s) || n[0];
        };
      return (
        ev
          .map(q => {
            const [s, k, l] = q;
            /* an approach with a stored target/direction (q[3]/q[4], from a
               card's written approach or the baked generated one) writes
               exactly that; older entries keep the aim-at-the-next-note form */
            const t =
              k === BLEAD
                ? q[4] != null
                  ? (q[4] < 0 ? '<'.repeat(-q[4]) : '^'.repeat(q[4])) + (q[3] || '0')
                  : '<' + (next(s) ? BLAD[next(s)[1]] : '0')
                : BLAD[k];
            const vl = q[5],
              fl =
                (vl == null ? (s % 16 === 0 && k !== BLEAD ? 'A' : '') : ['g', '5', '', 'A', 'p'][vl]) +
                (q[6] && k !== BLEAD ? '/' : '') +
                (q[7] && k !== BLEAD ? 'a' : ''); /* ANCHOR: the pinned note holds its home pitch */
            /* v1.848 the chord it was written over rides as a fifth token (c<index>), after a '_' when no flags.
               CLAUDE NOTE-FAULTS #3: the next-chord landing (q[9]) and the octave-down mark (q[10]) ride in
               the flag token as 'n'/'d', the letters parseBass already reads */
            const wc = k !== BLEAD && q[8] != null ? ' c' + q[8] : '',
              nx = k !== BLEAD && q[9] ? 'n' : '',
              dn = k !== BLEAD && q[10] ? 'd' : '';
            return s + ' ' + t + ' ' + l + (fl || wc || nx || dn ? ' ' + (fl || '_') + nx + dn : '') + wc;
          })
          .join(',') || '0 0 1'
      );
    },
    play: (e, ci) => {
      try {
        bassNote(
          ctx.currentTime + 0.01,
          e[1] === BLEAD ? bassRoot(ci) - 1 : bassRoot(ci) + bassOff(BLAD[e[1]], ci),
          Math.min(0.5, e[2] * sd()),
          { v: 0.9 }
        );
      } catch (x) {
        quiet(x);
      }
    }
  },
  keys: {
    word: 'CHORD RHYTHM',
    max: 2,
    def: 2,
    get: () => {
      const sp = S.players.keys && S.players.keys.spec;
      return sp && sp.ownN ? MINE2.keys.find(O => O.n === sp.ownN) || null : null;
    },
    name: e => ['GHOST', 'MID', 'ACCENT'][e[1]],
    h: e => (e[1] + 1) / 3,
    make: from => {
      const O = { n: 'MY CHORDS ' + (MINE2.keys.length + 1), ev: [] };
      if (from) {
        const pat = regenPat('keys');
        if (pat)
          pat.forEach((e, s) => {
            if (e && s < 64) O.ev.push([s, e.v > 0.85 ? 2 : e.v > 0.6 ? 1 : 0, e.len || 1]);
          });
        /* v1.837 a 2-bar chord card repeats: so does its copy (bars 3 and 4 used to come out silent) */
        if (pat && pat.length < 64 && pat.length % 16 === 0) O.bars = pat.length / 16;
      }
      MINE2.keys.push(O);
      return O;
    },
    apply: O => mineApply('keys', O),
    store: () => mine2Store(),
    line: O => {
      const a = Array(64).fill('.');
      evLoop(O.ev, O.bars).forEach(([s, v]) => {
        if (s < 64) a[s] = '579'[v];
      });
      return a.join('');
    },
    play: (e, ci) => {
      try {
        const v = kn('keys', 'voice', 0.15),
          base = v < 0.2 ? 55 : v < 0.45 ? 57 : v < 0.7 ? 60 : 64;
        keysNote(
          ctx.currentTime + 0.01,
          voiceNotes(chordNotes(ci, base), v < 0.45 ? 0 : 1, v >= 0.7),
          Math.max(0.25, (e[2] || 1) * 0.12),
          {}
        );
      } catch (x) {
        quiet(x);
      }
    }
  }
};
const SKIND = ['NOTE', 'STAB', 'SWELL', 'TREM', 'FALL', 'OST', 'RUN'];
/* v0.228 drums, percussion, guitar and strings */
const velCh = v => '579'[v],
  chV = x => (x > 0.85 ? 2 : x > 0.6 ? 1 : 0);
const tplOf = (O, keys, extra) => {
  const T = { ...(extra || {}) };
  keys.forEach(k => {
    const a = Array(64).fill('.');
    evLoop((O.rows || {})[k] || [], O.bars).forEach(([s, v]) => {
      if (s < 64) a[s] = velCh(v);
    });
    T[k] = a.join('');
  });
  return T;
};
const rowsFrom = (p, keys) => {
  const R = {};
  keys.forEach(k => (R[k] = []));
  const pat = regenPat(p);
  if (pat)
    pat.forEach((e, s) => {
      if (!e || s >= 64) return;
      keys.forEach(k => {
        if (e[k]) R[k].push([s, chV(e[k]), 1]);
      });
    });
  return R;
};
const GNOTE = ['R', '3', '5', '7', 'R↑', '3↑'],
  GL = ['m', 'd', 'n', 'r', 'R'],
  GLN = { m: 'MUTE', d: 'SCRATCH', n: 'POP', r: 'HALF', R: 'RING' };
Object.assign(MINE_W, {
  drums: {
    word: 'BEAT',
    rows: [
      ['k', 'KICK'],
      ['sn', 'SNARE'],
      ['cp', 'CLAP'],
      ['ch', 'HAT'],
      ['oh', 'OPEN'],
      ['rim', 'RIM']
    ],
    noLen: 1,
    max: 2,
    def: 2,
    name: e => VEL3N[e[1]],
    short: e => ['soft', 'mid', 'ACC'][e[1]],
    h: e => (e[1] + 1) / 3,
    get: () => {
      const sp = S.players.drums && S.players.drums.spec;
      return sp && sp.ownN ? (MINE2.drums || []).find(O => O.n === sp.ownN) || null : null;
    },
    make: from => {
      MINE2.drums = MINE2.drums || [];
      const O = {
        n: 'MY BEAT ' + (MINE2.drums.length + 1),
        rows: from ? rowsFrom('drums', ['k', 'sn', 'cp', 'ch', 'oh', 'rim']) : {},
        ev: []
      };
      if (from) {
        /* a ghost snare is a SOFT snare hit */ const pat = regenPat('drums');
        if (pat)
          pat.forEach((e, s) => {
            if (e && e.gh && s < 64 && !O.rows.sn.some(x => x[0] === s)) O.rows.sn.push([s, 0, 1]);
          });
        O.rows.sn.sort((a, c) => a[0] - c[0]);
      }
      MINE2.drums.push(O);
      return O;
    },
    apply: O => mineApply('drums', O),
    store: () => mine2Store(),
    tpl: O => tplOf(O, ['k', 'sn', 'cp', 'ch', 'oh', 'rim']),
    play: e => {
      try {
        const t = ctx.currentTime + 0.01,
          v = 0.5 + e[1] * 0.25,
          r = S.mineRow || 'k';
        if (r === 'k') kick(t, v);
        else if (r === 'sn') snare(t, v);
        else if (r === 'cp') clap(t, v);
        else if (r === 'rim') hit('rim', t, v * 0.5, -0.15, M.drums);
        else hat(t, r === 'oh', v);
      } catch (x) {
        quiet(x);
      }
    }
  },
  perc: {
    word: 'PERCUSSION',
    rows: [
      ['hi', 'HIGH'],
      ['lo', 'LOW'],
      ['sh', 'SHAKER'],
      ['cb', 'BELL'],
      ['tb', 'TAMB']
    ],
    noLen: 1,
    max: 2,
    def: 1,
    name: e => VEL3N[e[1]],
    short: e => ['soft', 'mid', 'ACC'][e[1]],
    h: e => (e[1] + 1) / 3,
    get: () => {
      const sp = S.players.perc && S.players.perc.spec;
      return sp && sp.ownN ? (MINE2.perc || []).find(O => O.n === sp.ownN) || null : null;
    },
    make: from => {
      MINE2.perc = MINE2.perc || [];
      const O = {
        n: 'MY PERC ' + (MINE2.perc.length + 1),
        rows: from ? rowsFrom('perc', ['hi', 'lo', 'sh', 'cb', 'tb']) : {},
        ev: []
      };
      MINE2.perc.push(O);
      return O;
    },
    apply: O => mineApply('perc', O),
    store: () => mine2Store(),
    tpl: O => tplOf(O, ['hi', 'lo', 'sh', 'cb', 'tb'], { tbAll: 1 }),
    play: e => {
      try {
        const t = ctx.currentTime + 0.01,
          v = 0.5 + e[1] * 0.25,
          r = S.mineRow || 'hi';
        if (r === 'hi' || r === 'lo') bongo(t, r === 'hi', v);
        else if (r === 'sh') shaker(t, v);
        else if (r === 'cb') cowbell(t, v);
        else tamb(t, v);
      } catch (x) {
        quiet(x);
      }
    }
  },
  chank: {
    word: 'GUITAR',
    short: e =>
      GL[e[1]] === 'n' && e[6]
        ? '♪' + GNOTE[e[6] - 1]
        : { m: 'MUTE', d: 'SCR', n: 'POP', r: 'HALF', R: 'RING' }[GL[e[1]]],
    /* a POP stroke: the top note of the chord, or one picked chord note */ how: e =>
      GL[e[1]] !== 'n'
        ? null
        : [['TOP', 0], ...GNOTE.map((n, i) => [n, i + 1])].map(([l, v]) => ({
            l,
            on: (e[6] || 0) === v,
            set: x => {
              x[6] = v;
            }
          })),
    noLen: 1,
    max: GL.length - 1,
    def: 4,
    name: e => GLN[GL[e[1]]],
    h: e => (e[1] + 1) / GL.length,
    get: () => {
      const sp = S.players.chank && S.players.chank.spec;
      return sp && sp.ownN ? (MINE2.chank || []).find(O => O.n === sp.ownN) || null : null;
    },
    make: from => {
      MINE2.chank = MINE2.chank || [];
      const O = { n: 'MY GUITAR ' + (MINE2.chank.length + 1), ev: [] };
      if (from) {
        const pat = regenPat('chank');
        if (pat)
          pat.forEach((e, s) => {
            if (e && s < 64) {
              const k = GL.indexOf(e.k);
              if (k >= 0) {
                const a = [s, k, 1];
                if (e.k === 'n' && e.ln != null) a[6] = Math.max(0, Math.min(5, e.ln)) + 1;
                O.ev.push(a);
              }
            }
          });
      }
      MINE2.chank.push(O);
      return O;
    },
    vel: 1,
    apply: O => mineApply('chank', O),
    store: () => mine2Store(),
    line: O => {
      const a = Array(64).fill('.');
      evLoop(O.ev, O.bars).forEach(([s, k]) => {
        if (s < 64) a[s] = GL[k];
      });
      return a.join('');
    },
    play: (e, ci) => {
      try {
        chankHit(ctx.currentTime + 0.01, gtrVoicing(ci), GL[e[1]], false, e[5] != null ? VEL_GAIN[e[5]] / 0.9 : 1);
      } catch (x) {
        quiet(x);
      }
    }
  },
  /* v1.0: string lines span 2 octaves (15 steps), reaching lower than before; step 0 = scale note 2 */
  hstr: {
    word: 'STRING LINE',
    max: 14,
    def: 9,
    short: e => (e[6] ? SKIND[e[6]] : null),
    how: e =>
      SKIND.map((l, v) => ({
        l,
        on: (e[6] || 0) === v,
        set: x => {
          x[6] = v;
          if (v === 2 && x[2] < 4) x[2] = 8;
        }
      })),
    chordKind: e => !!e[6],
    name: (e, ci) => {
      try {
        if (e[7] && ci != null) return nn(((hookBtPitch(e[7], e[8] ? wcOf({ wc: e[9] }) : ci, 76) % 12) + 12) % 12);
        return nn((((S.key + SCALE[(2 + e[1]) % 7]) % 12) + 12) % 12);
      } catch (x) {
        return '' + e[1];
      }
    },
    h: e => e[1] / 14,
    get: () => {
      const sp = S.players.hstr && S.players.hstr.spec;
      return sp && sp.ownN ? (MINE2.hstr || []).find(O => O.n === sp.ownN) || null : null;
    },
    make: from => {
      MINE2.hstr = MINE2.hstr || [];
      const O = { n: 'MY ANSWER ' + (MINE2.hstr.length + 1), ev: [], v: 2 };
      if (from) {
        const pat = regenPat('hstr');
        let conv = 0;
        /* CLAUDE NOTE-FAULTS #3: a line note outside the writer's 15-step
           ladder (dealt string lines range wider than i 2..16) keeps its
           exact pitch as a pinned keypad note over the chord it sounds on —
           the same bt/wc/⚓ form the strings keypad itself writes (v1.843) —
           instead of being clamped onto the ladder's top or bottom note. */
        const pinEv = (a, e, s) => {
          try {
            const ci = halfCi(s >> 4) != null ? slotAtS(s >> 4, s % 16) : slotAt(s >> 4),
              /* an ostinato note is priced by the sequencer as chordTone(step
                 chord, degree) + 12 — hsPitch has no ost branch and priced
                 these as scale notes, so the pin never matched and degree 3+
                 ostinato notes fell back to the writer's clamped form (SLOW
                 OSTINATO's 4s became 2s). The step chord is the split chord
                 in a split bar's second half, as setCi deals it. */
              m =
                e.t === 'ost'
                  ? chordTone(
                      s % 16 >= 8 && typeof splitBar === 'function' && S.chordRate !== 2 && splitOld((s >> 4) % 4) && halfCi(s >> 4) == null
                        ? slotAt((s >> 4) + 1)
                        : ci,
                      e.c || 0
                    ) + 12
                  : hsPitch(e, ci, slotAt((s >> 4) + 1));
            /* the pin's chord is a free choice, as in the bass bake: the
               bar's own chord first, then the next, home, and every other
               chord in the library — a high ostinato degree (OSTINATO's
               c 4 at pitch 91) is no key over its own chord but is a key
               over a higher-rooted one (FAULT HUNT 2026-12-15) */
            const wcs = [...new Set([ci, slotAt((s >> 4) + 1), S.slots[0], ...CH.keys()])];
            for (const wcA of wcs) {
              if (wcA == null || !CH[wcA]) continue;
              for (let k = 0; k <= HK_MAX; k++)
                if (hookBtPitch(hkBt(k), wcA, 76) === m) {
                  a[7] = hkBt(k);
                  a[8] = 1;
                  a[9] = wcA;
                  return a;
                }
            }
          } catch (x) {
            quiet(x);
          }
          return a;
        };
        if (pat)
          pat.forEach((e, s) => {
            if (!e || s >= 64 || e.t === 'fall') return;
            const cl = (x, a, b) => Math.max(a, Math.min(b, x)),
              /* lengths are no longer clamped at 16 (held lines and swells
                 ring past it) or rounded (an ostinato's 1.75-step note played
                 2 steps long in the copy); velocity layers ride at index 5 */
              len = cl(e.len || (e.t === 'run' ? 1 : 2), 1, 64);
            if (e.bt) {
              const a = [s, e.i != null ? cl(e.i - 2, 0, 14) : 9, len];
              if (e.vl != null) a[5] = e.vl;
              a[7] = e.bt;
              if (e.anch) a[8] = 1;
              if (e.wc != null) a[9] = e.wc;
              O.ev.push(a);
            } else if ((e.t === 'line' || e.t === 'run') && e.i != null) {
              const a = [s, cl(e.i - 2, 0, 14), len];
              if (e.vl != null) a[5] = e.vl;
              /* v1.880 articulation marks copy as flag letters at ev[3], so a copied creep keeps its lift */
              if (e.t === 'line' && (e.creep || e.runup)) a[3] = (e.creep ? 'c' : '') + (e.runup ? 'u' : '');
              if (e.t === 'run') a[6] = 6; /* a run stays a run (it used to flatten into a line note) */
              if (e.i - 2 < 0 || e.i - 2 > 14) pinEv(a, e, s);
              O.ev.push(a);
            } else if (e.t === 'ost' && e.c != null && e.c > 2) {
              /* FAULT HUNT 2026-12-15 (CLAUDE NOTE-FAULTS #3, residual): the
                 writer's ostinato only speaks chord degrees 0..2 (the
                 pattern builder clamps c = i - 7 to 0..2), so a dealt
                 ostinato on degree 3+ (PIZZICATO PATTERN's c 4) came back
                 clamped to degree 2 — every such note a fourth/fifth low.
                 Those notes ride as pinned keypad notes with exactly the
                 dealt pitch (the pinEv device above); if no pin matches,
                 the entry falls back to the clamped ostinato form. */
              const a = [s, 9, len];
              if (e.vl != null) a[5] = e.vl;
              pinEv(a, e, s);
              if (a[7] == null) {
                a[1] = cl(7 + e.c, 0, 14);
                a[6] = 5;
              }
              O.ev.push(a);
            } else {
              /* chord moves keep their kind */ const a = [
                  s,
                  e.t === 'ost' && e.c != null ? cl(7 + e.c, 0, 14) : 9,
                  cl(e.len || 1, 1, 64)
                ],
                kd = { stab: 1, hit: 1, drip: 1, swell: 2, trem: 3 }[e.t];
              if (e.t === 'ost') a[6] = 5; /* an ostinato stays an ostinato (it used to flatten into a line note) */
              else if (kd) a[6] = kd;
              else conv++;
              if (e.vl != null) a[5] = e.vl;
              O.ev.push(a);
            }
          });
        pat &&
          pat.forEach((e, s) => {
            if (e && e.t === 'fall' && s < 64 && !O.ev.some(x => x[0] === s)) {
              const a = [s, 9, 1];
              a[6] = 4;
              O.ev.push(a);
            }
          });
        O.ev.sort((a, c) => a[0] - c[0]);
        if (conv) MINE_MSG = 'Copied. The ostinato chords became single notes: move them where you like.';
        /* FAULT HUNT 2026-12-15 (CLAUDE NOTE-FAULTS #3): the copy keeps the
           groove's pad stretch (ownPad, read by strPadMul) and the spec's
           flourish gate (runs, read by flRuns) — both used to drop at the
           editor door, so copied lines played short and phrase ends plain. */
        const sp0 = S.players.hstr && S.players.hstr.spec;
        if (sp0 && sp0.runs) O.runs = sp0.runs;
        if (sp0 && sp0.ownPad != null) O.padMul = sp0.ownPad;
        else if (typeof strPadMul === 'function') {
          const pm = strPadMul();
          if (pm !== 1) O.padMul = pm;
        }
      }
      MINE2.hstr.push(O);
      return O;
    },
    vel: 1,
    apply: O => mineApply('hstr', O),
    store: () => mine2Store(),
    play: (e, ci) => {
      try {
        hsNote(
          ctx.currentTime + 0.01,
          hsPitch({ t: 'line', i: 2 + e[1], bt: e[7] || undefined, anch: e[8] ? 1 : undefined, wc: e[9] }, ci),
          Math.min(0.8, e[2] * sd()),
          false
        );
      } catch (x) {
        quiet(x);
      }
    }
  }
});
/* the pattern the player makes right now (for START FROM WHAT I HAVE) */
function regenPat(p) {
  try {
    const P = S.players[p];
    return (P && P.pat) || null;
  } catch (e) {
    return null;
  }
}
/* the part settings that play one of your own patterns (also used to draw its MINE card) */
function mineSpec(p, O) {
  const P = S.players[p],
    W = MINE_W[p];
  if (p === 'bass') {
    const sp = { ...(P.spec || {}), style: bassStyle(), own: W.line(O), ownN: O.n };
    if (O.auto) sp.ownAuto = 1; /* v1.846 AUTO ⚓ */
    else delete sp.ownAuto;
    /* A CLEARED BASS IS SILENT (Wim, 2026-12-31: "Yes"). A line without notes is written as one root note ("0 0 1", so that an empty text never falls
       back to a dealt line), and that note came round every two bars with a note of the band walking into it: CLEAR ALL said "All bars cleared" and
       three notes played that the writer did not show. The mark makes the generator (24-generators.js) play nothing until a note is typed. */
    if (!(O.ev || []).length) sp.ownEmpty = 1;
    else delete sp.ownEmpty;
    return sp;
  }
  if (W.tpl) return { ownT: W.tpl(O), ownN: O.n };
  if (p === 'chank') {
    const sp = {
      ...(P.spec || {}),
      own: W.line(O),
      ownN: O.n,
      ownVel: evLoop(O.ev, O.bars)
        .filter(e => e[5] != null)
        .map(e => [e[0], e[5]]),
      ownLn: evLoop(O.ev, O.bars)
        .filter(e => e[1] === 2 && e[6])
        .map(e => [e[0], e[6] - 1])
    };
    delete sp.line;
    delete sp.g;
    return sp;
  }
  if (p === 'keys')
    return {
      ...(P.spec || {}),
      own: W.line(O),
      ownN: O.n,
      ownLen: evLoop(O.ev, O.bars)
        .filter(e => e[2] > 1)
        .map(e => [e[0], e[2]])
    };
  if (p === 'hstr')
    return {
      ownEv: evLoop(O.ev, O.bars).map(e => e.slice()),
      ownV: 2,
      ownN: O.n,
      ownAuto: O.auto ? 1 : 0,
      ...(O.padMul != null ? { ownPad: O.padMul } : {}),
      ...(O.runs ? { runs: O.runs } : {})
    };
  return { ...(P.spec || {}), own: W.line(O), ownN: O.n };
}
function mineApply(p, O) {
  if (typeof vlTouch === 'function') vlTouch(p); /* STAGE 1: notes written on a focused B layer make B MINE */
  const P = S.players[p],
    W = MINE_W[p];
  P.mute = false;
  P.mor = null;
  P.kept = false;
  P.spec = mineSpec(p, O);
  /* COPY STAYS A CARD: unedited, the band still adapts it. Not the strings: their copy is a different representation
     (ownEv: ostinato pins become line notes, counter-melody markers are composed at play time), so the card's passes
     on it play further from the card than the copy as written (measured 2026-12-20: SLOW OSTINATO 2/2 -> 8/14 notes off) */
  if (p !== 'hstr' && mineCopyUntouched(O, p)) P.spec.ownCopy = 1;
  else delete P.spec.ownCopy;
  delete P.spec.asCard; /* mineSpec spreads the old spec: an edited copy must not inherit the mark */
  /* THE COPY IS THE CARD (2026-12-23): written in the editor's own notation a copy read a little different to the band's rules (who owns the
     phrase end, the lock pass, eight bars: 1 to 5 of 50 bass notes, up to 20 on a few cards). Until your first edit the part simply plays the
     card it was copied from; the first edit switches to the written notes. */
  const asCard = O.src && !COPYCARD_OLD && mineCopyUntouched(O, p);
  if (asCard) {
    P.spec = { ...JSON.parse(JSON.stringify(O.src.spec)), ownN: O.n, ownCopy: 1, asCard: 1 };
    P.dens = O.src.dens;
    P.rs = O.src.rs;
  } else if (W.tpl) P.dens = 0.95;
  S.walk.cur[p] = { p, title: O.n, sub: 'yours', rs: -1 };
  dropCache(p);
  regen(p);
  dirty();
}
function mineUse(H) {
  const i = HOOK_LIB.indexOf(H),
    P = S.players.lead;
  S.hookDbl = false;
  S.hookTop = false;
  S.hookOne = !!H.osw;
  S.leadDbl = H.dbl || 0;
  P.spec = { kind: 'riff', hook: i, hookN: H.n, stay: H.stay ? 1 : 0, reshape: H.reshape ? 1 : 0, ...(H.runs ? { runs: H.runs } : {}) };
  if (mineCopyUntouched(H, 'lead')) P.spec.ownCopy = 1; /* COPY STAYS A CARD */
  /* THE COPY IS THE CARD (mineApply below): the hook too, until your first edit; ownN is how the writer finds your copy */
  const asCard = H.src && !COPYCARD_OLD && mineCopyUntouched(H, 'lead');
  if (asCard) {
    P.spec = { ...JSON.parse(JSON.stringify(H.src.spec)), ownN: H.n, ownCopy: 1, asCard: 1 };
    P.dens = H.src.dens;
    P.rs = H.src.rs;
    /* a card's ONE NOTE / TOP / DOUBLE live beside its spec: without them ONE LOOK's copy lost its second bar */
    S.hookOne = H.src.one;
    S.hookTop = H.src.top;
    S.hookDbl = H.src.dbl;
  }
  P.mute = false;
  P.mor = null;
  P.kept = false;
  S.hookKind = asCard ? H.src.kind : 'riff';
  S.kn = S.kn || {};
  S.kn.lead = { ...(S.kn.lead || {}), echo: H.echo ?? 0.2 };
  S.walk.cur.lead = { p: 'lead', title: H.n, sub: 'yours', rs: -1 };
  dropCache('lead');
  regen('lead');
  dirty();
}
/* the pitch class the bass really plays for a ladder step (same rule as the sequencer) */
/* the chord a bar of this part is played over (the bass stays on the home chord until it follows the chords) */
const mineCi = (p, bar, bs) => (p === 'bass' ? bassCi(bar, bs) : slotAtS(bar, bs));
/* a bar's chord names as the pictures write them: both when the bar is split */
const barChords = k => chordName(slotAt(k)) + (slotAtS(k, 8) !== slotAt(k) ? ' / ' + chShort(slotAtS(k, 8)) : '');
/* with 2 bars per chord a 4-bar line plays twice per progression: the bar label shows both chords */
const mineChordLab = (p, bar) =>
  chordName(mineCi(p, bar)) +
  (p === 'keys'
    ? ' · ' +
      (sndId('keys') || '') +
      ' · ' +
      chordNotes(mineCi(p, bar), 60)
        .map(m => ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'][m % 12])
        .join(' ')
    : '') +
  (S.chordRate === 2 && (p !== 'bass' || bassFollows()) ? ' / ' + chShort(mineCi(p, bar + 4)) : '');
function mineBassPc(k, ci) {
  const t = BLAD[k];
  let m = 48 + S.key + CH[ci].off + bassOff(t, ci);
  if (t === '2' || t === '6') m = snap(m);
  return ((m % 12) + 12) % 12;
}
/* one-tap figures for an empty bar. Melodic parts: [step, note, length]; drums and percussion: one list per lane, [step, loudness] */
const MFIG = (() => {
  const L = (st, v) => st.map(s => [s, v, 1]),
    k4 = L([0, 4, 8, 12], 2),
    bk = L([4, 12], 2),
    off = [2, 6, 10, 14],
    e8 = [0, 2, 4, 6, 8, 10, 12, 14],
    a16 = [...Array(16).keys()];
  return {
    drums: {
      'FOUR FLOOR': { k: k4, cp: bk, ch: L(off, 1) },
      DISCO: { k: k4, sn: bk, ch: L([0, 4, 8, 12], 0), oh: L(off, 1) },
      HOUSE: { k: k4, cp: bk, ch: a16.map(s => [s, s % 4 === 2 ? 2 : 0, 1]) },
      BREAK: { k: L([0, 7, 10], 2), sn: bk, ch: L(e8, 1) },
      '4 KICKS': { k: k4 }
    },
    perc: {
      'SHAKE 16': { sh: a16.map(s => [s, s % 4 === 2 ? 2 : s % 2 ? 0 : 1, 1]) },
      CONGA: {
        hi: [
          [3, 1, 1],
          [6, 2, 1],
          [11, 1, 1],
          [14, 2, 1]
        ],
        lo: [
          [8, 1, 1],
          [15, 1, 1]
        ]
      },
      COWBELL: { cb: L(off, 1) },
      TAMBO: {
        tb: [
          [2, 0, 1],
          [4, 2, 1],
          [6, 0, 1],
          [10, 0, 1],
          [12, 2, 1],
          [14, 0, 1]
        ]
      },
      FULL: {
        sh: a16.map(s => [s, s % 4 === 2 ? 2 : s % 2 ? 0 : 1, 1]),
        hi: [
          [3, 1, 1],
          [6, 2, 1],
          [11, 1, 1],
          [14, 2, 1]
        ],
        lo: [
          [8, 1, 1],
          [15, 1, 1]
        ],
        tb: bk
      }
    },
    bass: {
      PUMP: e8.map(s => [s, 1, 1]),
      OCTAVE: e8.map((s, i) => [s, i % 2 ? 8 : 1, 1]),
      'ROOT-5': [
        [0, 1, 3],
        [4, 5, 2],
        [8, 1, 3],
        [12, 5, 2]
      ],
      WALK: [
        [0, 1, 3],
        [4, 3, 3],
        [8, 5, 3],
        [12, 7, 3]
      ],
      OFFBEAT: off.map(s => [s, 1, 1])
    },
    keys: {
      FUNKY: [
        [0, 2, 1],
        [3, 1, 1],
        [6, 2, 1],
        [10, 1, 1],
        [14, 2, 1]
      ],
      GOSPEL: [
        [0, 2, 3],
        [6, 1, 2],
        [8, 2, 3],
        [14, 1, 2]
      ],
      HOUSE: off.map(s => [s, 2, 1]),
      'CALL AND REST': [
        [0, 2, 2],
        [8, 1, 1],
        [14, 2, 1]
      ],
      'LONG PAD': [[0, 1, 16]]
    },
    chank: {
      CHIC: a16.map(s => [s, s === 4 || s === 12 ? 4 : s === 10 ? 2 : 0, 1]),
      'FULL SCRATCH': a16.map(s => (s === 4 || s === 12 ? [s, 1, 1, , , 3] : [s, 1, 1])),
      OFFBEAT: off.map(s => [s, 4, 1]),
      PUSH: [
        [0, 4, 1, , , 3],
        [2, 0, 1],
        [3, 0, 1],
        [6, 0, 1],
        [7, 4, 1],
        [10, 0, 1],
        [11, 0, 1],
        [14, 3, 1]
      ]
    },
    lead: {
      STABS: [
        [2, 4, 1],
        [6, 4, 1],
        [10, 4, 1],
        [14, 5, 1]
      ],
      CALL: [
        [0, 4, 2],
        [3, 5, 1],
        [6, 6, 3]
      ],
      ANSWER: [
        [8, 6, 1],
        [10, 5, 1],
        [12, 4, 4]
      ],
      ARP: [
        [0, 4, 1],
        [2, 5, 1],
        [4, 6, 1],
        [6, 7, 1],
        [8, 8, 1],
        [10, 7, 1],
        [12, 6, 1],
        [14, 5, 1]
      ],
      HELD: [[0, 4, 12]]
    },
    leadS: {
      'RUN UP': [
        [0, 4, 2],
        [2, 5, 2],
        [4, 6, 2],
        [6, 7, 2],
        [8, 8, 6]
      ],
      'RUN DOWN': [
        [0, 8, 2],
        [2, 7, 2],
        [4, 6, 2],
        [6, 5, 2],
        [8, 4, 6]
      ],
      TURN: [
        [0, 6, 2],
        [2, 7, 1],
        [3, 6, 1],
        [4, 5, 2],
        [6, 6, 6]
      ],
      WIGGLE: [
        [0, 4, 2],
        [2, 5, 2],
        [4, 4, 2],
        [6, 3, 2],
        [8, 4, 4]
      ],
      LEAP: [
        [0, 4, 2],
        [2, 8, 2],
        [4, 7, 2],
        [6, 6, 6]
      ]
    },
    hstr: {
      HELD: [[0, 9, 16]],
      STABS: [
        [0, 9, 1, , , , 1],
        [6, 9, 1, , , , 1],
        [8, 9, 1, , , , 1]
      ],
      SWELL: [[0, 9, 12, , , , 2]],
      CLIMB: [
        [0, 7, 4],
        [4, 8, 4],
        [8, 9, 4],
        [12, 10, 4]
      ],
      DESCEND: [
        [0, 11, 4],
        [4, 10, 4],
        [8, 9, 4],
        [12, 8, 4]
      ]
    }
  };
})();
/* a hook in SCALE NOTES: 15 notes of the key over two octaves (the key note sits on steps 4 and 11). Free melody; a note that rubs against the chord of the bar gets an orange dot */
const MINE_WS = {
  ...MINE_W.lead,
  max: 14,
  def: 4,
  fig: MFIG.leadS,
  pass: 1,
  h: e => e[1] / 14,
  name: e => {
    try {
      return nn(((leadPitch({ i: e[1] + 3 }) % 12) + 12) % 12);
    } catch (x) {
      return '' + e[1];
    }
  },
  spicy: (k, ci) => {
    try {
      const pc = ((leadPitch({ i: k + 3 }) % 12) + 12) % 12,
        rp = (S.key + CH[ci].off) % 12,
        ct = CH[ci].t.map(t => (rp + t) % 12),
        ext = CH[ci].v.map(t => (rp + t) % 12);
      return !ct.includes(pc) && !ext.includes(pc) && ct.some(q => (q + 1) % 12 === pc);
    } catch (x) {
      return false;
    }
  },
  play: e => {
    try {
      leadNote(
        ctx.currentTime + 0.01,
        leadPitch({ i: e[1] + 3 }) + 12 * kn('lead', 'oct', 0),
        Math.min(0.6, e[2] * sd()),
        false,
        {}
      );
    } catch (x) {
      quiet(x);
    }
  }
};
/* v1.833 SCALE NOTES → KEYS: a hook written in scale notes (MOTIF FOUR, your older hooks, ONE NOTE) becomes the
   keypad's R 2 3 4 5 6 7 notes over the home chord, each one ⚓ pinned so it keeps its written pitch while the
   chords move — the scale mode's own promise. The pitch class is matched exactly where a key has it (it does for
   every note of the key over a diatonic home chord), else the nearest; octave nearest the written note. */
function mineScaleToKeys(H, heard) {
  if (!H || H.mode !== 'scale') return H;
  const home = homeCiIn(S.slots);
  H.ev = (H.ev || []).map(e => {
    /* what you hear at that step (START FROM WHAT I HAVE copies the sound), else the note as written; the pitch
       class decides, the octave is the nearest one */
    const P = heard && heard[e[0]] != null ? heard[e[0]] : leadPitch({ i: e[1] + 3 });
    let best = 0,
      bd = 1e9;
    for (let k = 0; k <= HK_MAX; k++) {
      const m = hookBtPitch(hkBt(k), home),
        d = Math.abs(m - P) + ((((m - P) % 12) + 12) % 12 ? 100 : 0);
      if (d < bd) {
        bd = d;
        best = k;
      }
    }
    const x = kpHkSet([e[0], 0, e[2] || 1, (e[3] || 'h').replace('k', '') + 'k'], best);
    if (e[5] != null) x[5] = e[5];
    return x;
  });
  H.mode = 'chord';
  return H;
}
/* v1.845 a copy of a 2-bar card repeats like the card: the drum, perc, guitar and hook copies kept only the bars the
   card holds (32 of 64 steps for most perc cards and some drum cards), so bars 3 and 4 came out silent. The copy now
   carries the card's length (O.bars); the keypad then writes it out over four bars. */
/* COPY STAYS A CARD (Wim, 2026-12-20): START FROM WHAT I HAVE remembers the notes it copied (copyEv); while the
   pattern still holds exactly those, the copy is "untouched" and plays like the card (ownHeld in 00-core.js). Any edit,
   undo back to the same notes included, is judged on the notes alone. */
/* THE SAME NOTES, HOWEVER THEY ARE STORED (the writers' walk, 2026-12-31): "judged on the notes alone" was judged on how they were stored.
   The first key pressed in a writer writes a 2-bar card out over four bars (bars 2 -> none, twice the events) and gives every event its
   full row of fields ([0,1,1] -> [0,1,1,null,null,0]); UNDO put the notes back but not that, so a copy with one note typed and taken back
   stayed "edited": the chords of release groove 1 played 48 notes instead of the card's 52, the strings lost the card's own way of playing.
   The key is now the music: every event without its empty tail, a short copy written out over the four bars, in order. Copies saved
   before this keep their old key (mineEvKeyOld), so an untouched one still counts as untouched. */
const mineEvKeyOld = O => JSON.stringify([O.ev || null, O.rows || null, O.bars || null, O.mode || null]);
function mineEvKey(O, p) {
  const L = (O.bars && O.bars < 4 ? O.bars : 4) * 16,
    wc = p && typeof KP_WC !== 'undefined' ? KP_WC[p] : null,
    trim = e => {
      const c = e.slice();
      /* the chord a note was written over (stamped on at the first key press) only speaks for a pinned note: on the others it is no change */
      if (wc != null && c.length > wc && !kpAnch(p, e)) c[wc] = null;
      while (c.length > 1 && (c[c.length - 1] == null || c[c.length - 1] === 0 || c[c.length - 1] === '')) c.pop();
      return c;
    },
    tile = a => {
      if (!a) return null;
      const own = a.filter(e => e[0] < L),
        out = [];
      for (let k = 0; k < 64; k += L)
        own.forEach(e => {
          const c = trim(e);
          c[0] = e[0] + k;
          out.push(JSON.stringify(c));
        });
      return out.sort();
    };
  return JSON.stringify(['n', tile(O.ev), O.rows ? Object.keys(O.rows).sort().map(k => [k, tile(O.rows[k])]) : null, O.mode || null]);
}
const mineCopyUntouched = (O, p) => !!(O && O.copyEv && (mineEvKey(O, p) === O.copyEv || mineEvKeyOld(O) === O.copyEv));
function mineCopyBars(p, X) {
  if (!X || X.bars) return;
  try {
    const pat = regenPat(p);
    if (pat && pat.length < 64 && pat.length % 16 === 0) {
      let bars = pat.length / 16;
      /* FAULT HUNT 2026-12-15 (the protocol lane's ONE LOOK find, seed 76415890):
         the bars count came from the dealt PATTERN's length, but the copy writes
         out the CARD's event list. ONE LOOK's pattern tiles its one-bar motif
         over two bars (32 steps) while the card's ev spans one bar, so the
         write-out tiled the motif at bars 1+3 and bars 2+4 came out empty. The
         copy's own event span is the truth: never claim more bars than the
         events span. */
      let maxS = -1;
      const see = e => {
        if (e && e[0] > maxS) maxS = e[0];
      };
      (X.ev || []).forEach(see);
      if (X.rows) for (const k in X.rows) (X.rows[k] || []).forEach(see);
      if (maxS >= 0) bars = Math.min(bars, Math.floor(maxS / 16) + 1);
      X.bars = bars;
    }
  } catch (x) {
    quiet(x);
  }
}
const mineW = (p, O) => (p === 'lead' && O && O.mode && O.mode !== 'chord' ? MINE_WS : MINE_W[p]);
/* v1.0 the writer, the same on every layer: tap an empty square = a note; tap a note = it is selected (the rows below change it); tap it again = gone.
   Drums and percussion have a lane per sound; UNDO, CLEAR, COPY, PASTE and TO ALL always work on the whole bar (all lanes). */
/* a new hook filled for you: FROM THE CHORDS plays the top chord note on the chord card's own rhythm (a 3-3-2 riff when the chords are long);
   ONE NOTE is the key's root on a pushed rhythm. Both are ordinary hooks you can change note by note afterwards */
function mineStartShape(X, kind) {
  const ev = [];
  if (kind === 'top') {
    X.mode = 'chord';
    const K = patFor('keys', 'A') || [],
      on = K.map((e, i) => (e ? i : -1)).filter(i => i >= 0 && i < 64);
    (on.length >= 6 ? on : [0, 3, 6, 8, 11, 14].flatMap(s => [s, s + 16, s + 32, s + 48])).forEach(s =>
      ev.push([s, 3, Math.max(1, Math.min(4, (K[s] && Math.round(K[s].len || 1)) || 1)), s % 4 === 0 ? 'ha' : 'h'])
    );
  } else {
    X.mode = 'scale';
    [0, 3, 6, 8, 11, 14].forEach(s => [0, 16, 32, 48].forEach(o => ev.push([s + o, 4, 1, s === 0 ? 'ha' : 'h'])));
  }
  X.ev = ev.sort((a, b) => a[0] - b[0]);
  if (X.mode === 'scale') mineScaleToKeys(X); /* v1.833 typed on the keypad: the key's root, pinned */
  X.n = (kind === 'top' ? 'MY CHORD TOP ' : 'MY ONE NOTE ') + HOOK_LIB.filter(H => H.own).length;
  if (kind === 'one') X.osw = 1;
}
/* v1.927 UI pass: your copy names itself — "<the card> · YOURS" (a second copy of the same card gets a number) — and the
   writer's DONE never stops to ask for a name; RENAME lives under MY CARDS */
function mineFreeName(p, O, n) {
  const taken = mineOwn(p)
    .filter(q => q !== O && !q.del)
    .map(q => q.n);
  if (!taken.includes(n)) return n;
  for (let k = 2; ; k++) if (!taken.includes(n + ' ' + k)) return n + ' ' + k;
}
const mineDefaultName = O => !O.named && /^MY [A-Z ]+ \d+$/.test(O.n || '');
/* v1.927 UI pass: start writing — a copy of what you hear (from = true), empty (false) or a hook shape ('top', 'one').
   Every user path into the writer comes here or to mineOpen: the START chooser is no longer shown to the player */
function mineStart(p, from) {
  const W = mineW(p, null);
  MINE_PRE = mineSnap(p);
  MINE_MSG = '';
  const wasOwn = mineOwnSpecAny(p);
  const src = S.walk.cur[p] && S.walk.cur[p].title ? dispName(S.walk.cur[p].title) : '';
  const P0 = S.players[p],
    src0 = from === true && !wasOwn && P0 && P0.spec ? { spec: JSON.parse(JSON.stringify(P0.spec)), dens: P0.dens, rs: P0.rs, ...(p === 'lead' ? { kind: S.hookKind, one: S.hookOne, top: S.hookTop, dbl: S.hookDbl } : {}) } : null;
  const X = W.make(from);
  /* fix batch 2 (2026-12-22): a card you start on purpose (＋ NEW / START EMPTY) is marked
     yours, so mineTidy never throws it away behind your back — see mineTidy */
  if (from === false) X.made = 1;
  if (from === true) mineCopyBars(p, X);
  if (from === true && mineNotes(X)) X.copyEv = mineEvKey(X, p);
  if (src0 && mineNotes(X)) X.src = src0;
  if (from === true && src && !wasOwn && mineNotes(X)) X.n = mineFreeName(p, X, src.replace(/ · YOURS( \d+)?$/, '') + ' · YOURS');
  if (from === 'top' || from === 'one') mineStartShape(X, from);
  S.mineNew = false;
  W.store();
  W.apply(X);
  if (from && !mineNotes(X)) toast('That card cannot be copied note for note. You start empty.');
  else if (from && !wasOwn) copyToast();
  else if (MINE_MSG) toast(MINE_MSG);
  MINE_MSG = '';
  if (!S.playing) start();
  S.mineBar = 0;
  S.mineStep = null;
  S.mineLive = false;
  S.kpLive = null; /* v1.851 play-in ends with the writer */
  mineSheet(p, 'write');
}
function mineWrite(b, p) {
  const W0 = MINE_W[p];
  /* the hook can also be an arp: that has its own designer */ if (
    p === 'lead' &&
    !S.mineNew &&
    (S.mineArp || hookKind() === 'arp')
  ) {
    mineArp(b);
    return;
  }
  const O = S.mineNew ? null : W0.get();
  if (p === 'lead' && O && O.mode === 'scale' && !O.copy) {
    /* v1.833 an older scale-note hook opens on the keypad: same notes, pinned.
       A START FROM copy (O.copy) is exempt: it must keep the card's own form
       (CLAUDE NOTE-FAULTS #3) — the scale writer still edits it via mineW */
    mineScaleToKeys(O);
    try {
      W0.store();
      W0.apply(O);
    } catch (x) {
      quiet(x);
    }
  }
  const W = mineW(p, O);
  if (O && S.mineWriting !== p) {
    S.mineWriting = p;
    try {
      regen(p);
    } catch (e) {
      quiet(e);
    }
  }
  if (!O) {
    const go = from => mineStart(p, from);
    b.append(
      el('p', '', 'Write your own ' + W.word.toLowerCase() + '. Start from the one you hear now, or from nothing.'),
      row(
        btn('START EMPTY', () =>
          go(false)
        ) /* v1.815 humming is for one line of notes: only the bass and the hook writer offer it */,
        ...(p === 'bass' || p === 'lead' ? [btn('🎤 HUM IT', () => humSheet(p))] : []),
        btn('START FROM WHAT I HAVE', () => go(true), 'gold')
      )
    );
    if (p === 'lead') {
      /* v1.833 SCALE NOTES retired (Wim): every new hook is typed on the bass's R 2 3 4 5 6 7 keys — the colour
         notes 2 4 6 give the steps the scale mode was for, ⚓ PIN keeps a note still while the chords move */
      S.mineHookMode = 'chord';
      b.append(
        el(
          'p',
          'minehint',
          'A new hook is typed like the bass: R 2 3 4 5 6 7 from the chord. Violet keys are colour notes, ⚓ PIN keeps a note still.'
        ),
        row(
          btn('🎛 ARP DESIGNER', () => {
            S.mineArp = true;
            S.mineNew = false;
            mineSheet(p, 'write');
          })
        ),
        /* v1.029 two more ways to start a hook: the top notes of your chords, or one note with a pushed rhythm */
        row(
          btn('✨ FROM THE CHORDS', () => go('top')),
          btn('✨ ONE NOTE', () => go('one'))
        )
      );
    }
    /* Phase 6: no DONE row of its own — KNOBS on the bottom bar is the way out */
    return;
  }
  /* EDITOR V2 (Wim, 2026-12-14): the keypad is the writer for bass and for
     chord-mode hooks. The grid below stays reachable from the keypad's ⋯
     menu (S.kpGrid) — it is the see-everything view, not the typer. */
  if (
    (p === 'bass' ||
      p === 'drums' ||
      p === 'perc' ||
      p === 'hstr' ||
      p === 'chank' ||
      p === 'keys' ||
      (p === 'lead' && W === MINE_W.lead)) &&
    (!S.kpGrid || p === 'drums' || p === 'perc')
  ) {
    if (p === 'keys') chordKeypadWrite(b, p, O, W); /* v1.837 the chords type on a keypad too */
    else if (p === 'drums' || p === 'perc') drumKeypadWrite(b, p, O, W);
    else if (p === 'chank') strokeKeypadWrite(b, p, O, W);
    else keypadWrite(b, p, O, W);
    return;
  }
  if (S.kpGrid && (p === 'bass' || p === 'lead' || p === 'hstr' || p === 'chank'))
    b.append(
      row(
        btn('⌨ BACK TO THE KEYPAD', () => {
          S.kpGrid = 0;
          mineSheet(p, 'write');
        })
      )
    );
  if (O.rep) {
    /* the grid works on the short pattern itself (O.bars), the keypad on four bars written out (O.rep) */
    const cut = a => a.filter(e => e[0] < O.rep * 16);
    if (O.ev) O.ev = cut(O.ev);
    if (O.rows) Object.keys(O.rows).forEach(k => (O.rows[k] = cut(O.rows[k])));
    O.bars = O.rep;
    delete O.rep;
    KP_GRIDREP = O;
  }
  const rows = W.rows,
    lanes = rows ? rows.map(x => x[0]) : null;
  let rw = null;
  if (rows) {
    rw = lanes.includes(S.mineRow) ? S.mineRow : lanes[0];
    S.mineRow = rw;
    O.rows = O.rows || {};
    O.ev = O.rows[rw] || (O.rows[rw] = []);
  }
  const NB = O.bars || 4,
    bar = Math.min(S.mineBar || 0, NB - 1),
    sel = S.mineStep;
  if (MINE_UNDO.o !== O) MINE_UNDO = { o: O, st: [] };
  const U = MINE_UNDO.st;
  const at = s => O.ev.find(e => e[0] === s),
    snap = () => {
      U.push(JSON.stringify(rows ? O.rows : O.ev));
      if (U.length > 40) U.shift();
      if (typeof KP_REDO !== 'undefined') KP_REDO.st.length = 0;
    },
    redraw = () => mineSheet(p, 'write'),
    re = () => {
      if (rows) O.rows[S.mineRow] = O.ev;
      W.store();
      W.apply(O);
    },
    ciAt = s => mineCi(p, Math.floor(s / 16), s % 16),
    hear = s => {
      const e = at(s);
      if (e && ctx)
        try {
          W.play(e, ciAt(s));
        } catch (x) {
          quiet(x);
        }
    },
    ci = mineCi(p, bar);
  /* a bar as a clip: melodic = its notes, drums = its notes per lane (loudness travels with the notes) */
  const inB = (a, k) => (a || []).filter(x => Math.floor(x[0] / 16) === k),
    rel = (a, k) =>
      inB(a, k).map(x => {
        const c = x.slice();
        c[0] -= k * 16;
        return c;
      }),
    getBar = k => (rows ? Object.fromEntries(lanes.map(l => [l, rel(O.rows[l], k)])) : rel(O.ev, k)),
    place = (a, k, cl) =>
      (a || [])
        .filter(x => Math.floor(x[0] / 16) !== k)
        .concat(
          (cl || []).map(x => {
            const c = x.slice();
            c[0] += k * 16;
            return c;
          })
        )
        .sort((x, y) => x[0] - y[0]),
    putBar = (k, cl) => {
      if (rows) {
        lanes.forEach(l => {
          O.rows[l] = place(O.rows[l], k, cl[l]);
        });
        O.ev = O.rows[rw];
      } else O.ev = place(O.ev, k, cl);
    },
    barEmpty = k => (rows ? lanes.every(l => !inB(O.rows[l], k).length) : !inB(O.ev, k).length);
  let gridUndo = null; /* the BAR row's undo, registered on the bottom bar below */
  const bottom = () => {
    const lp = S.barLoop != null;
    if (lp) S.barLoop = bar;
    /* Phase 6: SOLO and the way out (KNOBS) live on the walk's bottom bar; the sound
       picker is the page head's SOUND ▾. The grid is the keypad's tools view, so the
       bar's TOOLS stays hidden here — MAGIC keeps its seat in this row. */
    MINE_BAR = {
      p,
      /* the LIVE view returns before the BAR row exists — it never had an undo, the bar hides it there */
      undo: gridUndo ? () => gridUndo() : undefined,
      done: () => {
        if (S.walkSolo) walkSolo(null);
        S.mineSolo = false;
        S.barLoop = null;
        S.mineRec = false;
        S.mineLive = false;
        S.kpLive = null; /* v1.851 play-in ends with the writer */
        mineWritingEnd();
        mineDoneLand(p, O);
      }
    };
    b.append(
      row(
        /* v1.196 FIT: notes that rub against the chords move onto them (hook and bass) */
        ...(W.fit && !rows
          ? [
              btn(
                '🎯 FIX NOTES',
                () => {
                  snap();
                  const n = W.fit(O);
                  if (!n) {
                    U.pop();
                    toast('Every note already fits the chords.');
                    return;
                  }
                  re();
                  toast(n + (n === 1 ? ' note moved' : ' notes moved') + ' onto the chords. UNDO goes back.');
                  redraw();
                },
                'nowrap'
              )
            ]
          : []),
        btn(
          lp ? '🔁 BAR ' + (bar + 1) + ' ON' : '🔁 LOOP BAR',
          () => {
            ensureAudio();
            S.barLoop = lp ? null : bar;
            if (!S.playing) start();
            redraw();
          },
          lp ? 'on' : ''
        ),
        ...(p === 'keys'
          ? [
              btn('🎹 VOICING', () => {
                const SH = ['VOICED', 'PARALLEL', 'TOP: ARCH', 'TOP: RISE', 'TOP: FALL', 'TOP: WAVE'],
                  TK = [null, null, 'arch', 'rise', 'fall', 'wave'],
                  cur = S.parallel ? 1 : S.keysTop ? Math.max(2, TK.indexOf(S.keysTop)) : 0,
                  n = (cur + 1) % SH.length;
                S.parallel = n === 1;
                S.keysTop = TK[n];
                saveSoon();
                regen('keys');
                toast('Voicing: ' + SH[n]);
                redraw();
              })
            ]
          : []),
        /* hum scope (audit 2026-12-14): humming writes one line of notes — only the bass
           and hook writers offer it, as the start screen already did (v1.815). Everywhere
           else this button opened HUM YOUR HOOK and left the user in the hook writer. */
        ...(p === 'bass' || p === 'lead' ? [btn('🎤 HUM IT', () => humSheet(p))] : []),
        btn('✨ MAGIC', () => {
          if (!O.ev || !O.ev.length) return toast('Write a few notes first.');
          snap();
          /* about one note in five moves a step (on drums: gets louder or softer), inside this writer's own range; the rest of the note stays */
          O.ev = O.ev
            .filter(() => p !== 'keys' || Math.random() > 0.15)
            .map(e => {
              if (Math.random() >= 0.2) return e;
              const c = e.slice();
              c[1] = Math.max(0, Math.min(W.max, e[1] + (Math.random() < 0.5 ? -1 : 1)));
              return c;
            });
          re();
          redraw();
          toast('✨ Magic variation applied. UNDO goes back.');
        })
      )
    );
  };
  /* v1.0 LIVE: play the part on pads while the groove runs. ● REC writes what you play into this card */
  const liveB = btn(
    S.mineLive ? '✏ GRID' : '🎹 LIVE',
    () => {
      ensureAudio();
      S.mineLive = !S.mineLive;
      S.mineRec = false;
      S.mineStep = null;
      redraw();
    },
    'gold'
  );
  if (S.mineLive) {
    b.append(row(liveB, el('span', 'minepg mlivepos', 'BAR ' + (bar + 1) + ' · ' + mineChordLab(p, bar))));
    mineLive(b, p, W, O, rw, snap);
    bottom();
    return;
  }
  const nav = row(
    btn('◀', () => {
      S.mineBar = (bar + NB - 1) % NB;
      S.mineStep = null;
      redraw();
    }),
    el('span', 'minepg', (NB > 1 ? 'BAR ' + (bar + 1) + ' / ' + NB : '1 BAR') + ' · ' + mineChordLab(p, bar)),
    btn('▶', () => {
      S.mineBar = (bar + 1) % NB;
      S.mineStep = null;
      redraw();
    }),
    liveB
  );
  nav.classList.add('minenav');
  b.append(nav);
  const LN = W.loudN || VEL_NAME,
    loud = e => (rows ? e[1] + 1 : (e[5] ?? 2));
  /* one lane's grid. Melodic parts get the single grid (lk = null); drums/perc get one
     grid per lane, stacked — every sound visible at once (Wim, 2026-12-14). A tap in a
     lane makes it the current lane first, so preview, EDIT NOTE and UNDO follow it. */
  const buildGrid = (evArr, lk) => {
    const atG = s => evArr.find(e => e[0] === s),
      g = el('div', lk ? 'minegrid mlanegrid' : 'minegrid');
    for (let k = 0; k < 16; k++) {
      const s = bar * 16 + k,
        e = atG(s),
        hold = !e && evArr.find(x => x[0] < s && x[0] + x[2] > s && Math.floor(x[0] / 16) === bar);
      const t = el(
        'button',
        'mtile' +
          (e ? ' on v' + loud(e) + (W.slide && W.slide.get(e) ? ' sl' : '') : '') +
          (hold ? ' hold' : '') +
          (sel === s && (!lk || lk === rw) ? ' sel' : '') +
          (k % 4 === 0 ? ' beat' : '')
      );
      const lab = x => (W.short && W.short(x, ci)) || W.name(x, ci);
      if (e) {
        const f = el('i');
        f.style.height = 15 + W.h(e) * 80 + '%';
        t.append(f, el('b', '', lab(e)), ...(e[2] > 1 ? [el('small', '', e[2] + '')] : []));
      }
      /* a note can be dragged up or down on its square (melodic parts) */
      if (e && !rows) {
        let y0 = null,
          k0 = 0,
          moved = false;
        t.style.touchAction = 'none';
        t.addEventListener('pointerdown', ev => {
          y0 = ev.clientY;
          k0 = e[1];
          moved = false;
          try {
            t.setPointerCapture(ev.pointerId);
          } catch (x) {
            quiet(x);
          }
        });
        t.addEventListener('pointermove', ev => {
          if (y0 == null) return;
          const dy = y0 - ev.clientY;
          if (!moved && Math.abs(dy) < 10) return;
          if (!moved) {
            moved = true;
            snap();
            S.mineStep = s;
          }
          const k = Math.max(0, Math.min(W.max, k0 + Math.round(dy / 16)));
          if (k !== e[1]) {
            e[1] = k;
            const lb = t.querySelector('b'),
              f = t.querySelector('i');
            if (lb) lb.textContent = lab(e);
            if (f) f.style.height = 15 + W.h(e) * 80 + '%';
            hear(s);
          }
        });
        const end = () => {
          if (y0 == null) return;
          y0 = null;
          if (moved) {
            t.dataset.drag = '1';
            re();
            setTimeout(redraw, 0);
          }
        };
        t.addEventListener('pointerup', end);
        t.addEventListener('pointercancel', end);
      }
      t.addEventListener('click', () => {
        if (t.dataset.drag) return;
        if (lk && lk !== S.mineRow) {
          S.mineRow = lk;
          O.ev = O.rows[lk] || (O.rows[lk] = []);
        }
        if (e) {
          if (sel === s) {
            snap();
            O.ev = O.ev.filter(x => x !== e);
            S.mineStep = null;
            re();
          } else {
            S.mineStep = s;
            hear(s);
          }
        } else {
          snap();
          const prev = O.ev.filter(x => x[0] < s).sort((a, c) => c[0] - a[0])[0];
          O.ev.push([s, prev ? prev[1] : W.def, 1]);
          O.ev.sort((a, c) => a[0] - c[0]);
          S.mineStep = s;
          re();
          hear(s);
        }
        redraw();
      });
      g.append(t);
    }
    return g;
  };
  if (rows) {
    const wrap = el('div', 'minelanes');
    rows.forEach(([lk, lab]) => {
      const lane = el('div', 'minelane'),
        lb = btn(lab, () => {
          S.mineRow = lk;
          S.mineStep = null;
          redraw();
        });
      lb.classList.add('minelanelab');
      if (lk === rw) lb.classList.add('on');
      if ((O.rows[lk] || []).length) lb.classList.add('has');
      lane.append(lb, buildGrid(O.rows[lk] || (O.rows[lk] = []), lk));
      wrap.append(lane);
    });
    b.append(wrap);
  } else b.append(buildGrid(O.ev, null));
  const E = sel != null ? at(sel) : null,
    ed = f => () => {
      if (!E) return;
      snap();
      f(E);
      re();
      hear(E[0]);
      redraw();
    };
  if (rows) {
    /* all lanes are on screen at once now (each lane row carries its name), so the
       old lane-picker row is gone */
    b.classList.add('rowsmode');
  } else {
    /* NOTE BAR: every note of the part in a row (two rows when there are more than 11, the high ones on top), named for this bar's chord */
    b.classList.add('ladmode');
    /* v1.301 one row, like the bass: a part with more than 11 notes shows its low or high half, with a ↑/↓ button at the end to flip
       (it follows the selected note) */
    const n = W.max + 1,
      cols = n > 11 ? Math.ceil(n / 2) : n;
    if (n > 11 && E) S.mineHi = E[1] >= n - cols;
    const hi = n > 11 && !!S.mineHi,
      order = n > 11 ? [...Array(cols).keys()].map(i => (hi ? n - cols + i : i)) : [...Array(n).keys()],
      L = el('div', 'mladder' + (E && !(W.chordKind && W.chordKind(E)) ? '' : ' nosel'));
    L.style.setProperty('--n', cols + (n > 11 ? 1 : 0));
    order.forEach(k => {
      const nm = W.name([0, k, 1], ci).split(' '),
        x = el('button', (E && E[1] === k ? 'on' : '') + (W.spicy && W.spicy(k, ci) ? ' spicy' : ''));
      x.append(
        el('b', '', nm[0]),
        ...(nm[1] ? [el('small', '', nm[1])] : n > 11 ? [el('small', '', k >= n - cols ? 'high' : 'low')] : [])
      );
      x.addEventListener('click', () => {
        if (!E) {
          toast('Tap a note in the grid first');
          return;
        }
        snap();
        E[1] = k;
        re();
        hear(E[0]);
        redraw();
      });
      L.append(x);
    });
    if (n > 11) {
      const f = el('button', 'mflip');
      f.append(el('b', '', hi ? '↓' : '↑'), el('small', '', hi ? 'low' : 'high'));
      f.addEventListener('click', () => {
        if (E) {
          snap();
          E[1] = Math.max(0, Math.min(n - 1, E[1] + (hi ? -7 : 7)));
          re();
          hear(E[0]);
        }
        S.mineHi = !hi;
        redraw();
      });
      L.append(f);
    }
    b.append(L);
  }
  /* an empty bar offers figures (one tap fills the bar); otherwise one line of help */
  const FIG = W.fig || MFIG[p],
    HOW = E && W.how ? W.how(E) : null;
  /* a selected note with choices of its own (string moves, the note of a guitar POP): they are all shown, one tap sets it */
  if (HOW) {
    const L = el('div', 'mladder mhow');
    L.style.setProperty('--n', HOW.length);
    HOW.forEach(o => {
      const x = el('button', o.on ? 'on' : '');
      x.append(el('b', '', o.l));
      x.addEventListener('click', () => {
        snap();
        o.set(E);
        re();
        hear(E[0]);
        redraw();
      });
      L.append(x);
    });
    b.append(L);
  } else if (!E && !barEmpty(bar) && W.ans) {
    /* helpers for a bar that has notes (hooks): ANSWER writes the next bar as a reply (same rhythm, ending on the home note), PASSING fills the jumps with the notes in between */
    const A = [
      [
        '✨ ANSWER IN BAR ' + (((bar + 1) % NB) + 1),
        () => {
          if (NB < 2) {
            toast('The line is 1 bar long: set LEN to 2 or 4 first');
            return;
          }
          snap();
          const cl = getBar(bar).map(x => x.slice()),
            last = cl[cl.length - 1];
          if (last) {
            const homes = W.pass ? [4, 11] : [0, 4, 8];
            last[1] = homes.reduce((a, h) => (Math.abs(h - last[1]) < Math.abs(a - last[1]) ? h : a), homes[0]);
          }
          putBar((bar + 1) % NB, cl);
          re();
          S.mineBar = (bar + 1) % NB;
          toast('Bar ' + (((bar + 1) % NB) + 1) + ' answers bar ' + (bar + 1) + '.');
          redraw();
        }
      ]
    ];
    if (W.pass)
      A.push([
        '✨ PASSING NOTES',
        () => {
          const N = inB(O.ev, bar)
            .slice()
            .sort((x, y) => x[0] - y[0]);
          let add = 0;
          snap();
          for (let i = 0; i + 1 < N.length; i++) {
            const a = N[i],
              c = N[i + 1],
              mid = Math.round((a[0] + c[0]) / 2);
            if (c[0] - a[0] >= 2 && Math.abs(c[1] - a[1]) >= 2 && !at(mid)) {
              a[2] = Math.min(a[2], mid - a[0]);
              O.ev.push([mid, Math.round((a[1] + c[1]) / 2), Math.max(1, c[0] - mid)]);
              add++;
            }
          }
          O.ev.sort((x, y) => x[0] - y[0]);
          if (!add) {
            U.pop();
            toast('No jumps to fill in this bar');
            return;
          }
          re();
          toast(add + ' passing note' + (add > 1 ? 's' : '') + ' added.');
          redraw();
        }
      ]);
    /* v1.025 HOOK SHAPE (on bar 1 of a 4-bar hook): same, same, different. Bar 1 plays in bars 2 and 3, bar 4 plays it once more but ends on the home note */
    if (p === 'lead' && bar === 0 && NB === 4)
      A.unshift([
        '✨ HOOK SHAPE',
        () => {
          snap();
          const cl = getBar(0).map(x => x.slice());
          putBar(
            1,
            cl.map(x => x.slice())
          );
          putBar(
            2,
            cl.map(x => x.slice())
          );
          const c4 = cl.map(x => x.slice()),
            last = c4[c4.length - 1];
          if (last) {
            const homes = W.pass ? [4, 11] : [0, 4, 8];
            last[1] = homes.reduce((a, h) => (Math.abs(h - last[1]) < Math.abs(a - last[1]) ? h : a), homes[0]);
          }
          putBar(3, c4);
          re();
          toast('Bar 1 three times, bar 4 comes home.');
          redraw();
        }
      ]);
    const sr = row(...A.map(([l, f]) => btn(l, f)));
    sr.classList.add('mstamps');
    b.append(sr);
  } else if (!E && FIG && barEmpty(bar)) {
    const sr = row(
      ...Object.entries(FIG).map(([nm, cl]) =>
        btn(nm, () => {
          snap();
          putBar(bar, cl);
          re();
          toast(nm + ' in bar ' + (bar + 1) + '. Tap any note to change it.');
          redraw();
        })
      )
    );
    sr.classList.add('mstamps');
    b.append(sr);
  } else
    b.append(
      el(
        'p',
        'minehint',
        E
          ? rows
            ? '🔊 sets how hard it hits. Tap the hit again: gone.'
            : p === 'chank'
              ? 'Pick the stroke above. A POP can be one picked note.'
              : 'Pick its note below, or drag the square. Tap again: gone.'
          : rows
            ? 'Tap a square for a hit — every sound has its own row.'
            : p === 'chank'
              ? 'Tap a square for a stroke.'
              : 'Tap a square to add a note.'
      )
    );
  /* the selected note: LONG / SHORT (where notes have a length), LOUD (one button on every layer), DELETE */
  {
    const lv = E ? (rows ? VEL3N[E[1]] : LN[E[5] ?? 2]) : '',
      sl = W.slide && E ? W.slide.get(E) : false,
      /* v1.197 ◂ ▸ move the selected note one 16th left or right (it stays selected; a taken spot or the line's edge stops it) */
      mv = dir => () => {
        if (!E) return;
        const to = E[0] + dir;
        if (to < 0 || to >= NB * 16 || at(to)) {
          toast(to < 0 || to >= NB * 16 ? 'That is the edge of the line.' : 'Another note sits there.');
          return;
        }
        snap();
        E[0] = to;
        O.ev.sort((x, y) => x[0] - y[0]);
        S.mineStep = to;
        if (Math.floor(to / 16) !== bar) S.mineBar = Math.floor(to / 16);
        re();
        hear(to);
        redraw();
      },
      r = row(
        btn('◂', mv(-1)),
        btn('▸', mv(1)),
        ...(W.noLen
          ? []
          : [
              btn(
                'LONG',
                ed(e => {
                  e[2] = Math.min(16, e[2] * 2);
                })
              ),
              btn(
                'SHORT',
                ed(e => {
                  e[2] = Math.max(1, e[2] >> 1);
                })
              )
            ]),
        btn(
          E ? '🔊 ' + lv : '🔊 LOUD',
          ed(e => {
            if (rows) e[1] = (e[1] + 1) % 3;
            else e[5] = ((e[5] ?? 2) + 1) % LN.length;
          }),
          E && (rows ? E[1] !== 1 : (E[5] ?? 2) !== 2) ? 'on' : ''
        ),
        /* SLIDE: this note glides into the next one (bass and hook) */ ...(W.slide
          ? [
              btn(
                'SLIDE',
                ed(e => {
                  W.slide.set(e, !W.slide.get(e));
                }),
                sl ? 'on' : ''
              )
            ]
          : []),
        btn('DELETE', () => {
          if (!E) return;
          snap();
          O.ev = O.ev.filter(x => x !== E);
          S.mineStep = null;
          re();
          redraw();
        })
      );
    r.classList.add('mtools');
    if (!E) r.classList.add('nosel');
    b.append(el('p', 'bslab', 'EDIT NOTE'), r);
  }
  /* the bar: CLEAR, COPY, PASTE, TO ALL, and the length of the line (4, 2 or 1 bar; a shorter line repeats, later bars are kept but not played). UNDO sits on the bottom bar (Phase 6) */
  {
    gridUndo = () => {
      const u = U.pop();
      if (!u) {
        toast('Nothing to undo');
        return;
      }
      const v0 = JSON.parse(u),
        v = v0 && v0.__bars ? kpUndone(O, u, rows ? O.rows : O.ev)[0] : v0; /* a step of the keypad's length button (56b-keypad.js) */
      if (rows) {
        O.rows = v;
        O.ev = O.rows[rw] || (O.rows[rw] = []);
      } else O.ev = v;
      S.mineStep = null;
      re();
      redraw();
    };
    const clip = MINE_CLIP && MINE_CLIP.o === O ? MINE_CLIP : null,
      r = row(
        btn('CLEAR', () => {
          if (barEmpty(bar)) return;
          snap();
          putBar(bar, rows ? {} : []);
          S.mineStep = null;
          re();
          redraw();
        }),
        btn('COPY', () => {
          MINE_CLIP = { o: O, bar, cl: getBar(bar) };
          toast('Bar ' + (bar + 1) + ' copied. Go to another bar and tap PASTE.');
          redraw();
        }),
        btn(
          clip ? 'PASTE ◂' + (clip.bar + 1) : 'PASTE',
          () => {
            if (!clip) {
              toast('COPY a bar first');
              return;
            }
            snap();
            putBar(bar, clip.cl);
            S.mineStep = null;
            re();
            redraw();
          },
          clip ? 'on' : ''
        ),
        btn('COPY TO ALL BARS', () => {
          snap();
          const cl = getBar(bar);
          MINE_CLIP = { o: O, bar, cl };
          [...Array(4).keys()].forEach(k => {
            if (k !== bar) putBar(k, cl);
          });
          re();
          toast('Bar ' + (bar + 1) + ' copied to the other bars.');
          redraw();
        }),
        btn(
          'BARS ' + NB,
          () => {
            snap();
            KP_GRIDREP = O; /* the keypad keeps the length you set here */
            O.bars = NB === 4 ? 2 : NB === 2 ? 1 : 4;
            if (O.bars === 4) delete O.bars;
            S.mineStep = null;
            S.mineBar = 0;
            re();
            toast(
              O.bars
                ? 'Your line is now ' + O.bars + (O.bars === 1 ? ' bar' : ' bars') + ' long and repeats.'
                : 'Your line is 4 bars long again.'
            );
            redraw();
          },
          NB < 4 ? 'on' : ''
        )
      );
    r.classList.add('mtools6');
    r.classList.add('mtools');
    b.append(el('p', 'bslab', 'BAR'), r);
  }
  bottom();
}
/* ---------- v1.0 ARP DESIGNER: the hook as an arp that runs through the chord by itself. Everything is a visible choice: RATE, SHAPE, RANGE and which of the 16 steps play.
   The arp lives in the groove (it is saved with it); it is not a written pattern, so it has no place under MY OWN ---------- */
const ARP_PRE = {
  CLASSIC: ['8', 0, 1, 'x.x.x.x.x.x.x.x.'],
  BOUNCE: ['16', 2, 1, 'x.xx.xx.x.xx.xx.'],
  ITALO: ['16', 0, 2, 'xxxxxxxxxxxxxxxx'],
  SPARSE: ['8', 3, 2, 'x...x.x...x.x...'],
  RAIN: ['trip', 1, 3, 'xxxxxxxxxxxxxxxx']
};
function mineArp(b, inSheet) {
  const P = S.players.lead,
    redraw = () => mineSheet('lead', 'write');
  S.mineArp = true;
  if (hookKind() !== 'arp') {
    toggleArp();
    S.hookDbl = false;
    P.mute = false;
    S.walk.cur.lead = { p: 'lead', title: 'MY ARP', sub: 'my pick', rs: -1 };
    if (!S.playing) start();
    saveSoon();
    try {
      refreshWalk();
    } catch (e) {
      quiet(e);
    }
  }
  const mask = () => (P.spec && P.spec.mask) || 'xxxxxxxxxxxxxxxx',
    setMask = m => {
      P.spec = { ...(P.spec || {}), kind: 'arp', mask: m };
      P.kept = false;
      regen('lead');
      dirty();
      saveSoon();
    },
    rate = arpRate(0.5),
    set = (k, i, n) => {
      setKn('lead', k, (i + 0.5) / n);
      P.kept = false;
      regen('lead');
      dirty();
      saveSoon();
    };
  const segRow = (lab, opts, cur, fn) => {
    const r = el('div', 'marp');
    r.append(el('span', '', lab));
    opts.forEach((l, i) => {
      const x = btn(l, () => {
        ensureAudio();
        fn(i);
        if (!S.playing) start();
        redraw();
      });
      if (i === cur) x.classList.add('on');
      r.append(x);
    });
    b.append(r);
  };
  b.append(el('p', 'minehint', 'The arp runs through the chord by itself. Pick a start, then shape it.'));
  {
    const sr = row(
      ...Object.entries(ARP_PRE).map(([n, [r, sh, rg, m]]) =>
        btn(n, () => {
          ensureAudio();
          setKn('lead', 'arpRhy', arpV(ARP_RHY.indexOf(r), 7));
          setKn('lead', 'arpOrd', arpV(sh, 9));
          setKn('lead', 'arpRng', arpV(rg - 1, 5));
          setMask(m);
          if (!S.playing) start();
          toast(n);
          redraw();
        })
      )
    );
    sr.classList.add('mstamps');
    b.append(sr);
  }
  /* v1.429 the arp's own controls (24-generators.js); PHRASE, GATE and TONES are on the knobs */
  segRow('RHYTHM', ['8THS', '16THS', 'TRIP', 'DOT', 'OFF', 'BROKE', 'ROLL'], ARP_RHY.indexOf(rate), i =>
    set('arpRhy', i, 7)
  );
  segRow('ORDER', ['UP', 'DN', 'U/D', 'EDGE', 'DICE', 'PED', 'OCT', 'CELL', 'FALL'], ARP_ORD.indexOf(arpOrd()), i =>
    set('arpOrd', i, 9)
  );
  segRow('RANGE', ['1 OCT', '2 OCT', '3 OCT', '1 HIGH', '2 HIGH'], arpRngI(), i => set('arpRng', i, 5));
  /* which steps play: tap a square to rest it. With 8ths only every other square counts */
  {
    /* FIX BATCH 3: the squares are steps, and the designer says so at the grid itself — they
       were unlabelled, and read as tone buttons that ejected you */
    b.append(el('p', 'minehint', 'Steps: tap a square to rest it, tap again to bring it back. Dim squares do not sound at this rhythm.'));
    const m = mask(),
      live = new Set(arpSteps(rate).map(x => x[0])),
      g = el('div', 'minegrid');
    for (let k = 0; k < 16; k++) {
      const dead = rate !== 'trip' && !live.has(k),
        t = el(
          'button',
          'mtile' + (m[k] !== '.' && !dead ? ' on' : '') + (k % 4 === 0 ? ' beat' : '') + (dead ? ' dead' : '')
        );
      if (m[k] !== '.' && !dead) {
        const f = el('i');
        f.style.height = '60%';
        t.append(f);
      }
      t.addEventListener('click', () => {
        if (dead) return toast('That step does not sound at this rhythm.'); /* FIX BATCH 3: a dim square says why it ignores the tap */
        ensureAudio();
        const a = [...mask()];
        a[k] = a[k] === '.' ? 'x' : '.';
        if (!a.some((c, i) => c !== '.' && !(rate === '8' && i % 2))) {
          toast('Keep at least one step');
          return;
        }
        setMask(a.join(''));
        redraw();
      });
      g.append(t);
    }
    b.append(g);
  }
  /* Phase 6: in the page, UNDO and KNOBS are on the bottom bar (UNDO is the MINE
     snapshot, as the footer button was; DONE was a plain closeSheet, which is the
     bar's exit too). In the short-phone sheet there is no bar, so the sheet keeps
     its own UNDO and DONE beside WRITE NOTES, as before Phase 6. */
  if (!inSheet)
    MINE_BAR = {
      p: 'lead',
      undo: () => mineUndoAct('lead', 'write'),
      done: () => {
        S.wTweak = true;
        closeSheet();
      }
    };
  const f = row(
    btn('✎ WRITE NOTES', () => {
      S.mineArp = false;
      mineStart('lead', false);
    }),
    ...(inSheet
      ? [
          btn('↩ UNDO', () => mineUndoAct('lead', 'write')),
          btn('DONE', () => {
            S.wTweak = true;
            closeSheet();
          })
        ]
      : [])
  );
  f.classList.add('minefoot');
  b.append(f);
}
/* v1.0 LIVE pads for the writer. The step under the playhead is where a note lands (rounded to the nearest 16th).
   REC: every pass adds what you play (overdub). Hold ERASE: notes the playhead passes are wiped. UNDO PASS: back one round. */
function mineLiveStep() {
  if (!S.playing || !ctx || S.ui.s == null || S.ui.s < 0) return null;
  let s = S.ui.s + Math.round((ctx.currentTime - S.ui.t) / sd());
  if (S.barLoop != null) {
    const b0 = S.barLoop * 16;
    s = b0 + ((((s - b0) % 16) + 16) % 16);
  }
  return ((s % 64) + 64) % 64;
}
function mineLive(b, p, W, O, rw, snap) {
  const rows = W.rows,
    keys = rows ? rows.map(x => x[0]) : [...Array(W.max + 1).keys()],
    cols = keys.length <= 5 ? keys.length : keys.length === 8 || keys.length === 11 ? 4 : 5;
  const all = () => (rows ? Object.values(O.rows || {}).flat() : O.ev),
    commit = () => {
      if (rows) O.ev = O.rows[rw] || [];
      W.store();
      W.apply(O);
      paint();
    };
  const lane = el('div', 'mlane');
  for (let i = 0; i < 64; i++) lane.append(el('i'));
  b.append(lane);
  const LL = () => (O.bars || 4) * 16,
    paint = () => {
      const on = new Set(evLoop(all(), O.bars).map(e => e[0]));
      [...lane.children].forEach((c, i) => c.classList.toggle('on', on.has(i)));
    };
  paint();
  /* high notes on the top row, like a keyboard turned on its side; drum pads keep their order */
  let order = keys.slice();
  if (!rows) {
    const ch = [];
    for (let i = 0; i < order.length; i += cols) ch.push(order.slice(i, i + cols));
    order = ch.reverse().flatMap(r => (r.length < cols ? [...r, ...Array(cols - r.length).fill(null)] : r));
  }
  const pads = el('div', 'mpads');
  pads.style.setProperty('--c', cols);
  let held = null,
    lastPass = null,
    lastCi = -1;
  const passId = () => Math.floor(S.abs / (S.barLoop != null ? 16 : 64)),
    undoSnap = () => JSON.stringify({ ev: O.ev, rows: O.rows || null });
  S.mineLiveUndo = S.mineLiveUndo && S.mineLiveUndo.o === O ? S.mineLiveUndo : { o: O, st: [] };
  const U = S.mineLiveUndo.st;
  const label = (k, ci) =>
    rows ? rows.find(x => x[0] === k)[1] : ((p === 'chank' && W.short) || W.name)([0, k, 1], ci);
  order.forEach(k => {
    if (k == null) {
      pads.append(el('span'));
      return;
    }
    const x = el('button', 'mpad');
    x.dataset.k = k;
    x.textContent = label(k, mineCi(p, 0));
    x.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ensureAudio();
      try {
        x.setPointerCapture(ev.pointerId);
      } catch (e) {
        quiet(e);
      }
      x.classList.add('hit');
      let st = mineLiveStep();
      if (st != null) st %= LL();
      const ci = mineCi(p, Math.floor((st == null ? 0 : st) / 16), (st || 0) % 16);
      if (rows) {
        S.mineRow = k;
        try {
          W.play([0, 2, 1]);
        } catch (e) {
          quiet(e);
        }
      } else
        try {
          W.play([0, k, 4], ci);
        } catch (e) {
          quiet(e);
        }
      held = { x, t: ctx.currentTime, e: null };
      if (!S.mineRec || st == null) return;
      if (lastPass !== passId()) {
        lastPass = passId();
        U.push(undoSnap());
        if (U.length > 30) U.shift();
      }
      if (rows) {
        O.rows = O.rows || {};
        O.rows[k] = (O.rows[k] || [])
          .filter(e => e[0] !== st)
          .concat([[st, 2, 1]])
          .sort((a, c) => a[0] - c[0]);
      } else {
        const e = [st, k, 1];
        O.ev = O.ev
          .filter(q => q[0] !== st)
          .concat([e])
          .sort((a, c) => a[0] - c[0]);
        held.e = e;
      }
      commit();
    });
    const up = () => {
      x.classList.remove('hit');
      if (!held || held.x !== x) return;
      const h = held;
      held = null;
      if (h.e && !W.noLen) {
        h.e[2] = Math.max(1, Math.min(16, Math.round((ctx.currentTime - h.t) / sd())));
        commit();
      }
    };
    x.addEventListener('pointerup', up);
    x.addEventListener('pointercancel', up);
    pads.append(x);
  });
  b.append(pads);
  const rec = btn(
    S.mineRec ? '● REC ON' : '● REC',
    () => {
      ensureAudio();
      S.mineRec = !S.mineRec;
      lastPass = null;
      if (S.mineRec && !S.playing) start();
      rec.classList.toggle('on', S.mineRec);
      rec.textContent = S.mineRec ? '● REC ON' : '● REC';
    },
    'prec' + (S.mineRec ? ' on' : '')
  );
  let erasing = false,
    lastEr = -1;
  const er = btn('HOLD ERASE', () => {});
  er.className = 'perase';
  er.addEventListener('pointerdown', ev => {
    ev.preventDefault();
    ensureAudio();
    if (!S.playing) start();
    erasing = true;
    lastEr = -1;
    er.classList.add('on');
    U.push(undoSnap());
  });
  const erOff = () => {
    erasing = false;
    er.classList.remove('on');
  };
  er.addEventListener('pointerup', erOff);
  er.addEventListener('pointercancel', erOff);
  er.addEventListener('pointerleave', erOff);
  const un = btn('UNDO PASS', () => {
    const u = U.pop();
    if (!u) {
      toast('Nothing to undo yet');
      return;
    }
    const j = JSON.parse(u);
    O.ev = j.ev;
    if (j.rows) O.rows = j.rows;
    if (rows) O.rows[rw] = O.rows[rw] || [];
    commit();
    toast('Last pass undone');
  });
  const r = row(
    rec,
    er,
    un,
    /* hum scope (audit 2026-12-14): bass + hook writers only, as in the grid's bottom row */
    ...(p === 'bass' || p === 'lead' ? [btn('🎤 HUM IT', () => humSheet(p))] : [])
  ); /* v1.648 hum in editor */
  r.classList.add('mlivectl');
  b.append(r);
  const hint = el(
    'p',
    'minehint',
    S.mineRec ? 'Recording: every round adds what you play.' : 'Tap ● REC, then play the pads. Hold ERASE to wipe.'
  );
  b.append(hint);
  rec.addEventListener('click', () => {
    hint.textContent = S.mineRec
      ? 'Recording: every round adds what you play.'
      : 'Tap ● REC, then play the pads. Hold ERASE to wipe.';
  });
  const pos = b.querySelector('.mlivepos');
  /* playhead, chord names on the pads, and ERASE follow the groove while this screen is open */
  const tick = () => {
    if (!document.body.contains(lane)) return;
    const st = mineLiveStep();
    [...lane.children].forEach((c, i) => c.classList.toggle('ph', i === st));
    if (st != null) {
      const bi = Math.floor(st / 16),
        ci = mineCi(p, bi);
      if (ci !== lastCi) {
        lastCi = ci;
        if (pos) pos.textContent = 'BAR ' + (bi + 1) + ' · ' + mineChordLab(p, bi);
        if (!rows) [...pads.querySelectorAll('.mpad')].forEach(c => (c.textContent = label(+c.dataset.k, ci)));
      }
      if (erasing && st !== lastEr) {
        lastEr = st;
        const se = st % LL();
        const n = all().length;
        if (rows) Object.keys(O.rows || {}).forEach(k => (O.rows[k] = O.rows[k].filter(e => e[0] !== se)));
        else O.ev = O.ev.filter(e => e[0] !== se);
        if (all().length !== n) commit();
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
/* v0.217: name your card when you are done (names must be unique per layer) */
function mineNameSheet(p, O, back) {
  sheet(b => {
    const W = MINE_W[p],
      inp = el('input');
    inp.className = 'sname';
    inp.maxLength = 28;
    inp.value = O.__sug || O.n;
    const ask = el('div', '');
    /* v1.866: the sheet shows what is being named — this card (its size), and the groove it
       plays in (world, tempo, key, the cards dealt around it) — plus name ideas drawn from
       that groove, in the app's naming voice; a tap fills the field. Taken names are never
       offered: a chip must save, not fail. */
    const st = typeof styleNow === 'function' ? styleNow() : null,
      scN = (SCALES[S.scale] || SCALES.aeolian).n,
      sum = el('div', 'namesum'),
      dealt = ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr']
        .map(q => (S.walk && S.walk.cur && S.walk.cur[q] && S.walk.cur[q].title) || '')
        .filter(Boolean);
    sum.append(
      el('b', '', 'YOUR ' + W.word + ' · ' + mineNotes(O) + (mineNotes(O) === 1 ? ' NOTE' : ' NOTES')),
      el(
        'small',
        '',
        'plays in: ' +
          [(st ? st.n : (S.world || '').toUpperCase()), S.bpm + ' BPM', nn(S.key) + ' ' + scN]
            .filter(Boolean)
            .join(' · ')
      ),
      ...(dealt.length ? [el('small', '', dealt.join(' · '))] : [])
    );
    const taken = mineOwn(p)
        .filter(q => q !== O && !q.del)
        .map(q => q.n),
      sug = [],
      addSug = n => {
        n = (n || '').trim().toUpperCase();
        if (n && n.length <= 28 && n !== (O.n || '').toUpperCase() && !taken.includes(n) && !sug.includes(n))
          sug.push(n);
      };
    addSug(O.__sug || (typeof kpAutoName === 'function' ? kpAutoName(p, O) : ''));
    if (st) addSug(st.n.split(' ')[0] + ' ' + W.word);
    addSug(nn(S.key) + ' ' + scN + ' ' + W.word);
    const hookT = (S.walk && S.walk.cur && S.walk.cur.lead && S.walk.cur.lead.title) || '';
    if (hookT) addSug(hookT.split(' ')[0] + ' ' + W.word);
    const chips = el('div', 'namechips');
    sug.slice(0, 4).forEach(n =>
      chips.append(
        btn(n, () => {
          inp.value = n;
          inp.focus();
        })
      )
    );
    b.append(
      el('h2', '', 'NAME YOUR ' + W.word),
      el(
        'p',
        '',
        O.__sug
          ? 'Groove named it from how it plays. Keep it, or type your own — this name shows on the card, under MY CARDS and in the LIBRARY.'
          : 'This name shows on the card, under MY CARDS and in the LIBRARY.'
      ),
      sum,
      inp,
      ...(sug.length ? [el('p', 'namesuglab', 'NAME IDEAS FROM THIS GROOVE:'), chips] : []),
      ask,
      row(
        btn('BACK', () => mineSheet(p, back || 'write')),
        btn(
          'SAVE',
          () => {
            const n = inp.value.trim() || O.n,
              taken = mineOwn(p)
                .filter(q => q !== O && !q.del)
                .map(q => q.n);
            if (taken.includes(n)) {
              ask.textContent = 'There is already one called "' + n + '". Pick another name.';
              return;
            }
            mineRename(p, O, n);
            O.named = 1;
            W.store();
            if (back === 'own') {
              refreshWalk();
              mineSheet(p, 'own');
              return;
            }
            mineLandOnRoll(p, O);
            toast('Saved — pattern in your groove');
            sgtSay('"' + n + '" is saved. It lives under MY CARDS.');
          },
          'gold'
        )
      )
    );
    setTimeout(() => {
      try {
        inp.focus();
        inp.select();
      } catch (e) {
        quiet(e);
      }
    }, 50);
  });
}
