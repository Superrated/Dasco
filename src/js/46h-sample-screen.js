/* ---------- v0.206 SAMPLE IT, tidied: two views (GET A SAMPLE / PLAY WITH IT), options only for the chosen source, tabs for SOUND / GROOVE / TOOLS ---------- */
function smpView() {
  return !SMP || S.smpView === 'get' ? 'get' : 'play';
}
function smpPick() {
  return S.smpPick || (SMP && SMP.from) || 'rec';
}
function smpTop(p) {
  const R = [],
    redo = () => drawKnobs(p),
    act = (t, f, c) => {
      const b = el('button', 'ksmp ' + (c || ''), t);
      b.addEventListener('click', f);
      return b;
    },
    rowOf = (cls, ...xs) => {
      const r = el('div', 'srow2 ' + cls);
      r.append(...xs);
      return r;
    };
  const st = !S.smp.on ? 0 : S.smpSolo ? 2 : 1,
    ob = act(
      ['LOOP OFF', 'LOOP ON', '🎧 SOLO'][st],
      () => {
        ensureAudio();
        const n = (st + 1) % 3;
        S.smp.on = n > 0;
        S.smpSolo = n === 2;
        if (n && !S.playing) start();
        sgtSay(
          [
            'Back to the live band.',
            'Loop on, with the band. Filter time!',
            'Solo: only the loop. Tune it in, then tap again.'
          ][n]
        );
        redo();
        saveSoon();
      },
      'kloop' + (st === 2 ? ' on ksolo' : st ? ' on' : '')
    );
  const volRow = () => {
    const r = el('div', 'srow2 volrow'),
      lab = el('b', '', 'VOLUME'),
      inp = el('input'),
      val = el('small');
    inp.type = 'range';
    inp.min = 0;
    inp.max = 100;
    const sh = () => {
      const db = Math.round((smpK('level', 0.6) - 0.6) * 30);
      val.textContent = (db > 0 ? '+' : '') + db + ' dB';
    };
    inp.value = Math.round(smpK('level', 0.6) * 100);
    sh();
    inp.addEventListener('input', () => {
      ensureAudio();
      setKn('sample', 'level', inp.value / 100);
      if (ctx) smpApply();
      sh();
    });
    inp.addEventListener('change', saveSoon);
    inp.addEventListener('dblclick', () => {
      inp.value = 60;
      setKn('sample', 'level', 0.6);
      if (ctx) smpApply();
      sh();
    });
    r.append(lab, inp, val);
    return r;
  };
  if (smpView() === 'get') {
    const pk = smpPick();
    const src = (k, ic, t, sub) => {
      const b = el('button', 'ksmp srcbig src-' + k + (pk === k ? ' on' : ''));
      b.append(el('i', '', ic), el('b', '', t), el('small', '', sub));
      b.addEventListener('click', () => {
        S.smpPick = k;
        redo();
      });
      return b;
    };
    /* v1.0: CRATE DIGGING is the main way in: one big DIG button, the crate menu and the singing switch; the other sources sit small underneath */
    const digGo = async () => {
      if (S.digging) return;
      S.digging = true;
      redo();
      try {
        await crateDig();
      } finally {
        S.digging = false;
        redo();
      }
    };
    const other = (k, t) =>
      act(
        t,
        () => {
          S.smpPick = k;
          redo();
        },
        'kset ksmall' + (pk === k ? ' on' : '')
      );
    if (pk === 'rec') {
      const big = act('', digGo, 'kgo kbig kdig' + (SMP ? '' : ' nosmp'));
      big.append(
        el('b', '', S.digging ? 'DIGGING…' : '💿 DIG A RECORD'),
        el('small', '', 'from the ' + digCrateName() + ' crate')
      );
      R.push(rowOf('digrow' + (SMP ? '' : ' nosmp'), big));
      R.push(
        rowOf(
          'optrow',
          act('CRATE: ' + digCrateName() + ' ▾', () => digCrateSheet(redo), 'kset')
        )
      );
    } else
      R.push(
        rowOf(
          'optrow',
          act(
            '💿 BACK TO DIGGING',
            () => {
              S.smpPick = 'rec';
              redo();
            },
            'kset'
          )
        )
      );
    R.push(
      rowOf(
        'optrow orow',
        el('span', 'olab', 'or use:'),
        other('song', 'MY SONG'),
        other('file', 'WAV FILE'),
        other('lib', 'SAVED')
      )
    );
    if (pk === 'song')
      R.push(
        rowOf(
          'optrow',
          act(
            S.smpRec ? '● RECORDING…' : '● SAMPLE ' + progBars() + ' BARS',
            () => {
              sampleIt();
              redo();
            },
            'kgo kbig'
          ),
          act(
            'FROM: ' + smpSrcName() + ' ▸',
            () => {
              const i = SMP_SRC.findIndex(x => x[0] === (S.smpSrc || 'band'));
              S.smpSrc = SMP_SRC[(i + 1) % SMP_SRC.length][0];
              saveSoon();
              redo();
            },
            'kset ksmall'
          )
        )
      );
    if (pk === 'file')
      R.push(
        rowOf(
          'optrow',
          act('CHOOSE A FILE ▸', () => smpImport(redo), 'kgo')
        )
      );
    if (pk === 'lib')
      R.push(
        rowOf(
          'optrow',
          act('PICK A SAVED LOOP ▸', () => loopSheet(redo), 'kgo')
        )
      );
    if (SMP)
      R.push(
        rowOf(
          'optrow',
          act(
            'MY LOOP ▸',
            () => {
              S.smpView = 'play';
              redo();
            },
            'kset'
          ),
          ob
        )
      );
    if (SMP) R.push(volRow());
    return R;
  }
  /* v1.0: a dug record first shows its three cuts with a fit meter (tap to hear, tap again or KEEP to take it); then the loop's own controls */
  const dug = !!(DIG && SMP.from === 'rec'),
    keep = () => {
      S.smpPicking = false;
      S.smpSolo = !!S.smpSoloWas;
      smpMixSet(digRole());
      try {
        smpApply();
      } catch (e) {
        quiet(e);
      }
      sgtSay(
        'Kept, the band is back. ' +
          { full: 'It sits on top of the band', lead: 'It takes over the hook', keys: 'It takes over the chords' }[
            smpMix()
          ] +
          '; change that under REPLACES.'
      );
      redo();
    };
  if (dug && S.smpPicking) {
    const C = digCands(),
      cr = el('div', 'srow2 candrow');
    C.forEach((c, i) => {
      const b = el('button', 'ksmp cand' + (DIG.ci === i ? ' on' : '')),
        m = el('span', 'fitm');
      [
        ['TEMPO', c.fit.tempo],
        ['KEY', c.fit.key],
        ['GROOVE', c.fit.groove]
      ].forEach(([l, v]) => {
        const ln = el('span', 'fitl'),
          bar = el('i');
        bar.style.setProperty('--v', Math.round(clamp(v, 0, 1) * 100) + '%');
        ln.append(el('small', '', l), bar);
        m.append(ln);
      });
      b.append(
        el('b', '', c.name),
        m,
        el('em', 'fitw ' + (c.fit.all >= 0.72 ? 'g' : c.fit.all >= 0.5 ? 'o' : 'l'), fitWord(c.fit.all))
      );
      b.setAttribute('aria-label', c.name + ', ' + fitWord(c.fit.all).toLowerCase());
      b.addEventListener('click', () => {
        ensureAudio();
        if (DIG.ci === i && S.playing) keep();
        else {
          digPick(i);
          redo();
        }
      });
      cr.append(b);
    });
    /* v1.148 FINE TUNE right on the pick page: record tempo, nudge the start, KEY MATCH */
    const fix = f => () => {
      f();
      digCut();
      SMP.mangled = null;
      saveSoon();
      redo();
    };
    const beat = () => (60 / DIG.bpm) * DIG.buf.sampleRate,
      mv = d => fix(() => (DIG.st = clamp(DIG.st + d, 0, DIG.buf.length - 1)));
    const fine = [
      rowOf(
        'playrow',
        act('− BPM', fix(() => (DIG.bpm = Math.max(50, DIG.bpm - 0.5)))),
        act(DIG.bpm.toFixed(1) + ' ⇄', fix(() => (DIG.bpm = DIG.bpm > 110 ? DIG.bpm / 2 : DIG.bpm * 2))),
        act('+ BPM', fix(() => (DIG.bpm = Math.min(220, DIG.bpm + 0.5)))),
        act(
          S.smpKey !== false ? 'KEY ✓' : 'KEY',
          () => {
            S.smpKey = S.smpKey === false;
            sgtSay(S.smpKey ? 'KEY MATCH on: tuned to your key.' : 'KEY MATCH off: in its own key.');
            saveSoon();
            redo();
          },
          S.smpKey !== false ? 'on' : ''
        )
      ),
      rowOf(
        'playrow',
        act('◂ BEAT', () => mv(-beat())()),
        act('◂ NUDGE', mv(-DIG.buf.sampleRate * 0.01)),
        act('NUDGE ▸', mv(DIG.buf.sampleRate * 0.01)),
        act('BEAT ▸', () => mv(beat())())
      )
    ];
    R.push(
      cr,
      ...fine,
      rowOf(
        'playrow',
        act('✓ KEEP THIS ONE', keep, 'kgo'),
        act(
          S.digging ? 'DIGGING…' : '💿 ANOTHER RECORD',
          async () => {
            if (S.digging) return;
            S.digging = true;
            redo();
            try {
              await crateDig();
            } finally {
              S.digging = false;
              redo();
            }
          },
          'kset'
        ),
        /* v1.191 the pick page starts soloed (no band, no vocals); this button brings the band back to hear the cut in the groove, and back */
        act(
          S.smpSolo ? '🎧 SOLO' : '🎧 WITH BAND',
          () => {
            ensureAudio();
            S.smpSolo = !S.smpSolo;
            if (!S.playing) start();
            redo();
          },
          'kset' + (S.smpSolo ? ' on' : '')
        )
      )
    );
    return R;
  }
  const seg = (cls, items) => {
    const r = el('div', 'srow2 sseg ' + cls);
    items.forEach(([t, on, f]) => r.append(act(t, f, 'kset' + (on ? ' on' : ''))));
    return r;
  };
  const setSt = n => {
    ensureAudio();
    S.smp.on = n > 0;
    S.smpSolo = n === 2;
    if (n && !S.playing) start();
    try {
      smpApply();
    } catch (e) {
      quiet(e);
    }
    sgtSay(['Back to the live band.', 'Loop on, with the band.', 'Solo: only the loop. Tune it in, then tap ON.'][n]);
    redo();
    saveSoon();
  };
  const setRole = k => {
      smpMixSet(k);
      try {
        smpApply();
      } catch (e) {
        quiet(e);
      }
      saveSoon();
      redo();
      sgtSay(
        k === 'full'
          ? 'The loop plays on top of the whole band. Last step: shape it with SOUND, RHYTHM and TOOLS.'
          : 'The loop takes over that part. Last step: shape it with SOUND (filter), RHYTHM (chop it) and TOOLS (save it).'
      );
    },
    mx = smpMix(),
    other = !['full', 'lead', 'keys'].includes(mx);
  /* v1.0 tidy: two rows instead of three. Row 1 is how the loop plays (OFF / ON / SOLO) and the part it replaces, as one button that opens the list.
    Row 2 is where the loop comes from: ANOTHER RECORD first, then the record's 3 cuts and the stash; a loop of your own gets NEW LOOP there.
    ADJUST sits on row 2 (a dug cut often needs a nudge); the stash is the star; OTHER SOURCE is on TOOLS */
  const newLoop = () => {
    S.smpView = 'get';
    S.smpSolo = false;
    redo();
  };
  {
    const oo = seg('onoff', [
      ['OFF', st === 0, () => setSt(0)],
      ['ON', st === 1, () => setSt(1)],
      ['🎧 SOLO', st === 2, () => setSt(2)]
    ]);
    const rb = act('', () => smpRoleSheet(redo), 'kset krole');
    rb.append(
      el('small', '', 'REPLACES'),
      el('b', '', (mx === 'full' ? 'NOTHING' : smpMixL().replace(/^the /, '').toUpperCase()) + ' ▾')
    );
    oo.append(rb);
    R.push(oo);
  }
  if (dug) {
    const go = async () => {
        if (S.digging) return;
        S.digging = true;
        redo();
        try {
          await crateDig();
        } finally {
          S.digging = false;
          redo();
        }
      },
      has = stashHas(DIG.id);
    R.push(
      seg('digrow2', [
        [S.digging ? 'DIGGING…' : '💿 ANOTHER', false, go],
        [
          '◂ 3 CUTS',
          false,
          () => {
            S.smpPicking = true;
            S.smpSoloWas = !!S.smpSolo;
            S.smpSolo = true;
            redo();
          }
        ],
        ['✂ ADJUST', false, () => adjustSheet(redo)],
        [
          has ? '★' : '☆',
          has,
          () => {
            stashToggle();
            sgtSay(stashHas(DIG.id) ? 'Stashed. You find it under MY STASH in the crate list.' : 'Out of the stash.');
            redo();
          }
        ]
      ])
    );
    R[R.length - 1].lastChild.setAttribute(
      'aria-label',
      has ? 'Stashed. Tap to take it out of the stash' : 'Stash this record'
    );
  } else R.push(seg('digrow2 own', [['↺ NEW LOOP', false, newLoop]]));
  R.push(volRow());
  return R;
}
function smpTabs(p) {
  const t = el('div', 'seg smptabs');
  [
    ['sound', 'SOUND'],
    ['groove', 'RHYTHM'],
    ['tools', 'TOOLS']
  ].forEach(([k, l]) => {
    const b = btn(l, () => {
      S.smpPage = k;
      drawKnobs(p);
    });
    if ((S.smpPage || 'sound') === k) b.classList.add('on');
    t.append(b);
  });
  return t;
}
function smpTools(p) {
  const g = el('div', 'smptools'),
    redo = () => drawKnobs(p),
    a = (t, f, on) => {
      const b = el('button', 'ksmp kset' + (on ? ' on' : ''), t);
      b.addEventListener('click', f);
      g.append(b);
    };
  /* v1.0: two groups. CHANGE THE LOOP (tuning and cutting) and KEEP THE LOOP (saving). MANGLE and CHOP PADS are gone; NEW above the wave picks another source */
  if (SMP.mangled) cleanLoop();
  S.smpPadOn = false;
  const head = t => g.append(el('h4', 'toolh', t));
  head('CHANGE THE LOOP');
  if (SMP.kroot != null)
    a(
      S.smpKey !== false ? 'KEY MATCH ✓' : 'KEY MATCH',
      () => {
        S.smpKey = S.smpKey === false;
        sgtSay(
          S.smpKey
            ? 'Loop tuned from ' + keyMatchName() + ' to your key.'
            : 'Loop in its own key (' + keyMatchName() + ').'
        );
        redo();
        saveSoon();
      },
      S.smpKey !== false
    );
  a(
    smpKeep() ? 'KEEP PITCH ✓' : 'KEEP PITCH',
    () => {
      S.smpKeep = !smpKeep();
      sgtSay(
        smpKeep()
          ? 'Keep pitch: the loop is stretched to your tempo and keeps its own pitch.'
          : 'Vinyl style: the loop speeds up or slows down, and its pitch moves with it.'
      );
      redo();
      saveSoon();
    },
    smpKeep()
  );
  a('CUT A VOCAL', () => vcutSheet());
  if (DIG && SMP.from === 'rec') {
    a('↺ OTHER SOURCE', () => {
      S.smpView = 'get';
      S.smpSolo = false;
      S.smpPage = 'sound';
      redo();
    });
  }
  head('KEEP THE LOOP');
  a('SAVE LOOP', () => loopNameSheet(redo));
  a('MY LOOPS', () => loopSheet(redo));
  a('⬇ WAV', () => smpWav());
  return g;
}

/* v0.232 TEMPO comes first: 8 tempos from slow boogie to peak-time house. Packs keep your tempo once you picked one */
const BPMS = [
  [100, 'BOOGIE', 'slow and funky'],
  [108, 'COSMIC', 'spacey float'],
  [116, 'CLASSIC DISCO', 'the live-band pace'],
  [120, 'NU-DISCO', 'smooth modern disco'],
  [124, 'FRENCH TOUCH', 'filter house sweet spot'],
  [127, 'PEAK TIME', 'machine and warehouse']
];
function dealBpm() {
  return BPMS.map(([b, n, d]) => ({
    p: 'bpm',
    bpm: b,
    title: b + ' BPM',
    sub: n.toLowerCase() + ' · ' + d,
    short: n.toLowerCase(),
    rs: b
  }));
}
/* v1.0 calmer tempo cards: just the tempo and its style; only the picked card pulses, on the beat */
function bpmPulse(bpm) {
  const i = el('span', 'wpulse');
  i.style.animationDuration = (60 / bpm).toFixed(3) + 's';
  return i;
}
function pickBpm(c) {
  ensureAudio();
  S.bpm = c.bpm;
  S.bpmSet = true;
  /* v1.184 the tempo card's style sets the sound world for the cards that follow */
  try {
    worldFromBpm(c.bpm);
  } catch (e) {
    quiet(e);
  }
  setTempoNodes();
  S.walk.cur.bpm = c;
  if (!S.playing) start();
  sgtSay(rnd(SGT.bpm.ok) + ' ' + c.bpm + ' BPM: ' + c.sub + '.');
  try {
    refresh();
  } catch (e) {
    quiet(e);
  }
  refreshWalk();
  saveSoon();
}

/* v0.232 NEW GROOVE: one tap from anywhere. Offers to save the one you have first */
function newGrooveAsk() {
  let sure = false;
  sheet(b => {
    const nm = el('input');
    nm.className = 'sname';
    nm.placeholder = 'Name this groove';
    nm.value = S.loopName || '';
    const ask = el('div', '');
    const just = btn('JUST START NEW', () => {
      if (!sure) {
        sure = true;
        just.textContent = 'SURE? TAP AGAIN';
        just.classList.add('libsure');
        return;
      }
      closeSheet();
      newGrooveGo();
    });
    b.append(
      el('h2', '', 'NEW GROOVE'),
      el(
        'p',
        '',
        'Start fresh from the tempo. Save the one you have first? (Either way you can bring it back once with ↶ in the menu.)'
      ),
      nm,
      ask,
      row(
        btn(
          'SAVE IT, THEN NEW',
          () =>
            nameCheck(
              nm.value.trim() || 'Groove ' + (crateList().length + 1),
              crateList().map(x => x.name),
              ask,
              n => {
                S.loopName = n;
                crateSave(n);
                toast('Saved "' + n + '"');
                closeSheet();
                newGrooveGo();
              }
            ),
          'gold'
        ),
        just
      ),
      row(btn('CANCEL', closeSheet))
    );
  });
}
/* v0.236 safety: the groove you leave is kept, so ↶ BRING BACK can restore it once */
function newGrooveGo() {
  try {
    localStorage.setItem('dd_prev', JSON.stringify({ name: S.loopName || '', s: snapshot(), at: Date.now() }));
  } catch (e) {
    quiet(e);
  }
  newLoop();
  toast('New groove! Changed your mind? ☰ MENU → ↶ BRING BACK');
}
function bringBack() {
  let x = null;
  try {
    x = JSON.parse(localStorage.getItem('dd_prev'));
  } catch (e) {
    quiet(e);
  }
  if (!x) return;
  Object.assign(S, strKeepOld(JSON.parse(JSON.stringify(x.s))));
  S.loopName = x.name;
  try {
    localStorage.removeItem('dd_prev');
  } catch (e) {
    quiet(e);
  }
  /* v1.0: after opening another groove from MY GROOVES, the one you left comes back with exactly its own loop and vocals (none included) */ if (
    typeof LIB_UNDO !== 'undefined' &&
    LIB_UNDO
  ) {
    const U = LIB_UNDO;
    LIB_UNDO = null;
    SMP = U.smp;
    S.smp.on = !!U.on && !!SMP;
    U.vox.forEach((v, i) => {
      if (S.vox[i]) Object.assign(S.vox[i], { buf: null, bufR: null, bufT: null, credit: null }, v);
    });
    try {
      smpApply();
    } catch (e) {
      quiet(e);
    }
    smpSlotSync();
  } else if (typeof smpBack === 'function') smpBack(x.smpOn);
  applyScale();
  refreshB();
  setTempoNodes();
  applySounds();
  if (ctx) kit();
  S.plan = null;
  enterTrack();
  saveSoon();
  toast('Your groove is back');
}

/* v0.232 CHOP PADS: the loop cut at its hits onto 8 big pads. Tap to play; REC writes your taps into a new pattern that loops */
function smpPadsUI(p) {
  const g = el('div', 'smppads'),
    redo = () => drawKnobs(p);
  if (!SMP.pads) smpFindPads();
  for (let k = 0; k < 8; k++) {
    const b = el('button', 'spad' + (S.smpPadPat && S.smpPadPat.includes(k) ? ' used' : ''), String(k + 1));
    b.addEventListener('pointerdown', e => {
      e.preventDefault();
      smpPadTap(k);
      b.classList.add('hit');
      setTimeout(() => b.classList.remove('hit'), 120);
    });
    g.append(b);
  }
  const r = el('div', 'srow2'),
    mk = (t, f, c) => {
      const b = el('button', 'ksmp ' + (c || 'kset'), t);
      b.addEventListener('click', f);
      r.append(b);
    };
  mk(
    S.smpPadRec ? '● REC ON' : '● REC',
    () => {
      S.smpPadRec = !S.smpPadRec;
      if (S.smpPadRec) {
        if (!S.playing) start();
        S.smpPadPat = S.smpPadPat || Array(32).fill(null);
        S.smpPadOn = true;
        sgtSay('Recording: tap the pads in time. Each tap lands on the nearest 16th and loops.');
      }
      redo();
    },
    S.smpPadRec ? 'kgo' : 'kset'
  );
  mk(
    S.smpPadOn ? 'PATTERN ON' : 'PATTERN OFF',
    () => {
      S.smpPadOn = !S.smpPadOn;
      redo();
    },
    S.smpPadOn ? 'kset on' : 'kset'
  );
  mk('CLEAR', () => {
    S.smpPadPat = null;
    S.smpPadOn = false;
    redo();
  });
  mk(
    S.smpPadKey ? 'FOLLOW CHORDS ✓' : 'FOLLOW CHORDS',
    () => {
      S.smpPadKey = !S.smpPadKey;
      sgtSay(
        S.smpPadKey
          ? 'The pads now move with your chords, so a riff follows the progression.'
          : 'The pads play as they are.'
      );
      saveSoon();
      redo();
    },
    S.smpPadKey ? 'kset on' : 'kset'
  );
  mk('◂ BACK', () => {
    S.smpPadsView = false;
    S.smpPadRec = false;
    redo();
  });
  const w = el('div', 'smppadwrap');
  w.append(g, r);
  return w;
}

/* v1.0: a basic kick pattern (four on the floor) that pulses at the card's own tempo */
function bpmPrev(b) {
  const r = el('span', 'wprev bpmpv');
  r.dataset.bpm = b;
  for (let s = 0; s < 16; s++) {
    const i = el('i', s % 4 === 0 ? 'bk' : '');
    i.style.height = (s % 4 === 0 ? 100 : 8) + '%';
    r.append(i);
  }
  bpmTick();
  return r;
}
let bpmRaf = 0;
function bpmTick() {
  if (bpmRaf) return;
  const go = () => {
    const L = [...document.querySelectorAll('.bpmpv')];
    if (!L.length) {
      bpmRaf = 0;
      return;
    }
    const t = performance.now() / 1000;
    L.forEach(r => {
      const b = +r.dataset.bpm,
        beat = Math.floor((t * b) / 60) % 4,
        ph = ((t * b) / 60) % 1;
      if (r._b === beat && ph > 0.25 && r._off) return;
      r._b = beat;
      r._off = ph > 0.25;
      [...r.children].forEach((c, k) => {
        if (k % 4) return;
        c.classList.toggle('hit', k / 4 === beat && ph <= 0.25);
      });
    });
    bpmRaf = requestAnimationFrame(go);
  };
  bpmRaf = requestAnimationFrame(go);
}

function walkSolo(p) {
  if (S.walkSolo) {
    PL.forEach(q => {
      if (S.walkSoloSave && q in S.walkSoloSave) S.players[q].mute = S.walkSoloSave[q];
    });
    S.walkSolo = null;
    S.walkSoloSave = null;
  }
  if (p) {
    S.walkSoloSave = Object.fromEntries(PL.map(q => [q, S.players[q].mute]));
    PL.forEach(q => {
      if (q !== p) S.players[q].mute = true;
    });
    S.players[p].mute = false;
    S.walkSolo = p;
  }
  dirty();
}
