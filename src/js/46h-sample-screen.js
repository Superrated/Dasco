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
        el('b', '', S.digging ? 'DIGGING…' : '💿 DIG'),
        el('small', '', 'from the ' + digCrateName() + ' crate')
      );
      R.push(rowOf('digrow' + (SMP ? '' : ' nosmp'), big));
      /* UI audit Phase 7 (§38): while the dig works, ONE progress row under the button says where it is —
         a spinning disc and the stage (crateDig/digLoad/digShow move it via digStage). This replaces the
         second, static 'DIGGING…' that used to sit in the empty wave box below */
      if (S.digging) {
        const pr = el('div', 'digprog'),
          segs = el('span', 'dsegs');
        ['SEARCHING', 'LOADING', 'FITTING'].forEach(s => {
          const x = el('i', 'dseg' + ((DIGSTAGE || 'SEARCHING') === s ? ' on' : ''), '');
          x.dataset.s = s;
          segs.append(x);
        });
        pr.append(
          el('span', 'digdisc', '💿'),
          segs,
          el('span', 'dstage', (DIGSTAGE || 'SEARCHING') + '…')
        );
        R.push(pr);
      }
      R.push(
        rowOf(
          'optrow craterow',
          el('span', 'olab', 'crate:'),
          act(digCrateName() + ' ▾', () => digCrateSheet(redo), 'kset ksmall')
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
        other('song', 'RESAMPLE'),
        other('file', 'FILE'),
        other('lib', 'MY LOOPS')
      )
    );
    if (pk === 'song')
      R.push(
        rowOf(
          'optrow',
          act(
            S.smpRec ? '● RECORDING…' : '● RESAMPLE ' + progBars() + ' BARS',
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
    /* UI audit Phase 7 (§33): the cuts stand in FIT order and say so — rank on the fit word
       (1ST / 2ND / 3RD), the best one starred, and a short reason under the bars (fitWhy) */
    const order = C.map((c, i) => i).sort((a, b) => (C[b].fit ? C[b].fit.all : 0) - (C[a].fit ? C[a].fit.all : 0));
    order.forEach((i, rank) => {
      const c = C[i];
      const b = el('button', 'ksmp cand' + (DIG.ci === i ? ' on' : '')),
        m = el('span', 'fitm'),
        /* the spoken word is capped by the weakest aspect (fitCapOf, 49b): word, colour and
           aria all read the same capped value, so none of them can praise what a bar condemns */
        fw = fitCapOf(c.fit);
      [
        ['TEMPO', c.fit.tempo],
        ['KEY', c.fit.key],
        ['GROOVE', c.fit.groove]
      ].forEach(([l, v]) => {
        const ln = el('span', 'fitl'),
          bar = el('i'),
          pct = Math.round(clamp(v, 0, 1) * 100);
        bar.style.setProperty('--v', pct + '%');
        /* UI audit Phase 4: the fit bars carry their number — a bar's length alone is not the meaning */
        ln.append(el('small', '', l), bar, el('em', '', pct + '%'));
        m.append(ln);
      });
      b.append(
        el('b', '', c.name),
        m,
        el(
          'em',
          'fitw ' + (fw >= 0.72 ? 'g' : fw >= 0.5 ? 'o' : 'l'),
          (rank === 0 ? '★ ' : '') + ['1ST · ', '2ND · ', '3RD · '][rank] + fitWord(fw)
        ),
        el('small', 'fitwhy', fitWhy(c.fit))
      );
      b.setAttribute(
        'aria-label',
        c.name + ', ' + ['first', 'second', 'third'][rank] + ' of three, ' + fitWord(fw).toLowerCase()
      );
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
        act(
          '− BPM',
          fix(() => (DIG.bpm = Math.max(50, DIG.bpm - 0.5)))
        ),
        act(
          /* UI audit Phase 7 (§33): ⇄ said nothing — the button now names what the tap does next */
          DIG.bpm.toFixed(1) + (DIG.bpm > 110 ? ' ⇄ HALF' : ' ⇄ DOUBLE'),
          fix(() => (DIG.bpm = DIG.bpm > 110 ? DIG.bpm / 2 : DIG.bpm * 2))
        ),
        act(
          '+ BPM',
          fix(() => (DIG.bpm = Math.min(220, DIG.bpm + 0.5)))
        ),
        act(
          S.smpKey !== false ? 'KEY MATCH ✓' : 'KEY MATCH',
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
        /* UI audit Phase 7 (§33): the nudge shows its amount — how far the start sits from the cut as found */
        el(
          'span',
          'nudgeval',
          (() => {
            const base = DIG.st0 != null ? DIG.st0 : (DIG.cands && DIG.cands[DIG.ci] && DIG.cands[DIG.ci].s) || 0,
              ms = Math.round(((DIG.st - base) / DIG.buf.sampleRate) * 1000);
            return Math.abs(ms) < 1 ? 'ON THE CUT' : (ms > 0 ? '+' : '−') + Math.abs(ms) + ' MS';
          })()
        ),
        act('NUDGE ▸', mv(DIG.buf.sampleRate * 0.01)),
        act('BEAT ▸', () => mv(beat())())
      )
    ];
    R.push(
      cr,
      ...fine,
      rowOf(
        'playrow',
        act('✓ KEEP', keep, 'kgo'),
        act(
          S.digging ? 'DIGGING…' : '💿 ANOTHER',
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
        /* v1.493 CRATE right here too: after a dig there was no easy way to change crate (only TOOLS, OTHER SOURCE, then CRATE).
           ANOTHER stays one tap in the same crate; CRATE opens the crate list and tapping a crate digs from it straight away */
        act('CRATE ▾', () => digCrateSheet(redo, true), 'kset'),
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
      seg('digrow2' + (DIG.mine ? '' : ' crate'), [
        DIG.mine ? ['📂 OTHER FILE', false, () => smpImport(redo)] : [S.digging ? 'DIGGING…' : '💿 ANOTHER', false, go],
        /* v1.493 CRATE next to ANOTHER: change crate and dig from it in one tap on the crate list, without leaving this screen */
        ...(DIG.mine ? [] : [['CRATE ▾', false, () => digCrateSheet(redo, true)]]),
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
        /* v2.022 one home for aligning: the ALIGN tab (the whole-record sheet is a button in it) */
        [
          '✂ ALIGN',
          false,
          () => {
            S.smpPage = 'align';
            redo();
          }
        ],
        /* v1.492 a file has no stash (the stash fetches its records again from the web) */
        ...(DIG.mine
          ? []
          : [
              [
                /* UI audit Phase 7 (§34): a bare star said nothing — the button carries its word */
                has ? '★ STASHED' : '☆ STASH',
                has,
                () => {
                  stashToggle();
                  sgtSay(
                    stashHas(DIG.id) ? 'Stashed. You find it under MY STASH in the crate list.' : 'Out of the stash.'
                  );
                  redo();
                }
              ]
            ])
      ])
    );
    if (!DIG.mine)
      R[R.length - 1].lastChild.setAttribute(
        'aria-label',
        has ? 'Stashed. Tap to take it out of the stash' : 'Stash this record'
      );
  } else R.push(seg('digrow2 own', [['↺ NEW LOOP', false, newLoop]]));
  R.push(volRow());
  return R;
}
function smpTabs(p) {
  return pickRow(
    'seg smptabs',
    [
      ['sound', 'SOUND'],
      ['groove', 'RHYTHM'],
      ...(smpAlignOk() ? [['align', 'ALIGN']] : []),
      ...(smpCuesOk() ? [['cues', 'CUES']] : []),
      ['tools', 'TOOLS']
    ],
    S.smpPage || 'sound',
    k => {
      S.smpPage = k;
      drawKnobs(p);
    }
  );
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
  if (SMP.kroot != null || !FITKEY_OLD)
    a(
      S.smpKey !== false ? 'KEY MATCH ✓' : 'KEY MATCH',
      () => {
        S.smpKey = S.smpKey === false;
        sgtSay(
          !FITKEY_OLD
            ? S.smpKey
              ? 'Loop moved to where it fits your chords best.'
              : 'Loop in its own key.'
            : S.smpKey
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
/* v1.796 the tempo cards' pulsing dot is removed (Wim: the heartbeat BPMs don't work) —
   a tempo card is its number and name only. */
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
  /* v1.487 the groove keeps itself in MY GROOVES: then it is one question, no saving needed */
  if (AUTO && AUTO.on && S.loopName) {
    autoSaveNow();
    sheet(b =>
      b.append(
        el('h2', '', 'NEW GROOVE'),
        el('p', '', '“' + S.loopName + '” is kept in MY GROOVES. Start a new one?'),
        row(
          btn('CANCEL', closeSheet),
          btn(
            'START NEW',
            () => {
              closeSheet();
              newGrooveGo();
            },
            'gold'
          )
        )
      )
    );
    return;
  }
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
        just,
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
        )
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
  startScreen(true);
}
function bringBack() {
  let x = null;
  try {
    x = JSON.parse(localStorage.getItem('dd_prev'));
  } catch (e) {
    quiet(e);
  }
  if (!x) return;
  Object.assign(S, strKeepOld(knobV2(JSON.parse(JSON.stringify(x.s)))));
  if (x.s.dealt == null) delete S.dealt; /* 2026-12-15 as grooveApply: a parked groove without a dealt snapshot clears the one on screen */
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
  if (ctx) kitLoad(); /* PERF STAGE 2: as grooveApply */
  S.plan = null;
  enterTrack();
  saveSoon();
  toast('Your groove is back');
}

/* v0.232 CHOP PADS: the loop cut at its hits onto 8 big pads. Tap to play; REC writes your taps into a new pattern that loops */

/* v1.0: a basic kick pattern (four on the floor) that pulses at the card's own tempo */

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
