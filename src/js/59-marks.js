/* ---------- v1.0 MARKS (dev mode only): one tap on the flag while it plays, pick the part and what is wrong with it.
   Each mark remembers what was playing at the moment of the tap (pattern, sound, kit, key, tempo, pack, block, knobs).
   COPY LIST gives the whole list as text, to paste into a chat. Dev mode: tap the about line in MENU seven times. ---------- */
const MARK_KEY = 'dd_marks';
const MARK_PARTS = [
  ['drums', 'DRUMS'],
  ['perc', 'PERC'],
  ['bass', 'BASS'],
  ['keys', 'CHORDS'],
  ['chank', 'GUITAR'],
  ['lead', 'HOOK'],
  ['hstr', 'STRINGS'],
  ['vox', 'VOCALS'],
  ['mix', 'WHOLE MIX']
];
const MARK_WHAT = [
  ['loud', 'TOO LOUD'],
  ['quiet', 'TOO QUIET'],
  ['cheesy', 'CHEESY'],
  ['busy', 'TOO BUSY'],
  ['harsh', 'HARSH'],
  ['dull', 'DULL'],
  ['great', 'GREAT']
];
function markList() {
  try {
    return JSON.parse(localStorage.getItem(MARK_KEY)) || [];
  } catch (e) {
    return [];
  }
}
function markSaveList(L) {
  try {
    localStorage.setItem(MARK_KEY, JSON.stringify(L.slice(-300)));
  } catch (e) {
    quiet(e);
  }
}
/* what is playing right now, for every part */
function markSnap() {
  const o = {
    t: (d =>
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0') +
      ' ' +
      String(d.getHours()).padStart(2, '0') +
      ':' +
      String(d.getMinutes()).padStart(2, '0'))(new Date()),
    bpm: S.bpm,
    key: keyLabel(),
    mode: S.mode,
    parts: {}
  };
  try {
    const pk = curPack();
    if (pk) o.pack = pk.n;
  } catch (e) {
    quiet(e);
  }
  try {
    if (S.mode === 'track') {
      o.blk = String(S.blk);
      o.bar = S.pbar;
    }
  } catch (e) {
    quiet(e);
  }
  PL.forEach(p => {
    const P = S.players[p] || {},
      c = S.walk && S.walk.cur && S.walk.cur[p],
      x = {};
    try {
      x.snd = sndName(p);
    } catch (e) {
      quiet(e);
    }
    if (c && c.title) x.pat = c.title;
    if (P.mute) x.off = 1;
    try {
      const k = S.kn && S.kn[p];
      if (k && Object.keys(k).length)
        x.kn = Object.fromEntries(
          Object.entries(k).map(([a, v]) => [a, typeof v === 'number' ? Math.round(v * 100) / 100 : v])
        );
    } catch (e) {
      quiet(e);
    }
    try {
      if (S.lpf && S.lpf[p] != null) x.filt = Math.round(S.lpf[p]);
    } catch (e) {
      quiet(e);
    }
    o.parts[p] = x;
  });
  return o;
}
function markAdd(snap, p, what) {
  const L = markList(),
    m = { t: snap.t, p, what, bpm: snap.bpm, key: snap.key, mode: snap.mode };
  if (snap.pack) m.pack = snap.pack;
  if (snap.blk != null) {
    m.blk = snap.blk;
    m.bar = snap.bar;
  }
  if (snap.parts[p]) Object.assign(m, snap.parts[p]);
  else
    m.band = Object.fromEntries(
      PL.filter(q => !snap.parts[q].off).map(q => [
        q,
        (snap.parts[q].pat ? snap.parts[q].pat + ' / ' : '') + (snap.parts[q].snd || '')
      ])
    );
  L.push(m);
  markSaveList(L);
  toast('Marked: ' + markName(p) + ' ' + markWord(what).toLowerCase());
}
const markName = p => (MARK_PARTS.find(x => x[0] === p) || [0, p])[1];
const markWord = w => (MARK_WHAT.find(x => x[0] === w) || [0, w])[1];
function markText() {
  const L = markList();
  let out = 'DISCO DASCO MARKS (' + L.length + ')\n';
  L.forEach((m, i) => {
    out += '\n' + (i + 1) + '. ' + markName(m.p) + ': ' + markWord(m.what) + '\n   ';
    const b = [];
    if (m.pat) b.push('pattern ' + m.pat);
    if (m.snd) b.push('sound ' + m.snd);
    if (m.off) b.push('(part was off)');
    b.push(m.bpm + ' bpm', m.key);
    if (m.pack) b.push('pack ' + m.pack);
    if (m.blk != null) b.push('block ' + m.blk + ' bar ' + m.bar);
    else b.push(m.mode === 'track' ? 'song' : 'build');
    if (m.filt != null) b.push('filter ' + m.filt + ' Hz');
    if (m.kn)
      b.push(
        'knobs ' +
          Object.entries(m.kn)
            .map(([a, v]) => a + '=' + v)
            .join(' ')
      );
    if (m.band)
      b.push(
        'band: ' +
          Object.entries(m.band)
            .map(([a, v]) => markName(a) + ' = ' + v)
            .join('; ')
      );
    out += b.join(' · ') + '\n   ' + m.t + '\n';
  });
  return out;
}
let markP = null;
function markSheet(snap) {
  snap = snap || markSnap();
  if (!markP) {
    const st = S.mode === 'walk' && typeof WALK !== 'undefined' ? WALK[S.walk.step] : null;
    markP = MARK_PARTS.some(x => x[0] === st) ? st : 'mix';
  }
  sheet(b => {
    b.append(el('h2', '', 'MARK WHAT YOU HEAR'), el('p', 'minehint', '1. Which part?'));
    const g = el('div', 'markgrid');
    MARK_PARTS.forEach(([p, l]) => {
      const x = btn(l, () => {
        markP = p;
        markSheet(snap);
      });
      if (p === markP) x.classList.add('on');
      if (snap.parts[p] && snap.parts[p].off) x.classList.add('dim');
      g.append(x);
    });
    b.append(g);
    const s = snap.parts[markP];
    b.append(el('p', 'markinfo', s ? (s.pat ? s.pat + ' · ' : '') + (s.snd || '') : 'everything together'));
    b.append(el('p', 'minehint', '2. What about it?'));
    const w = el('div', 'markgrid');
    MARK_WHAT.forEach(([k, l]) => {
      const x = btn(
        l,
        () => {
          markAdd(snap, markP, k);
          closeSheet();
        },
        k === 'great' ? 'gold' : ''
      );
      w.append(x);
    });
    b.append(w);
    const n = markList().length;
    b.append(
      row(
        btn('COPY LIST (' + n + ')', () => markCopy()),
        btn('CLEAR', () => {
          if (!n) return;
          sheet(c => {
            c.append(
              el('h2', '', 'CLEAR ALL ' + n + ' MARKS?'),
              row(
                btn('YES, CLEAR', () => {
                  markSaveList([]);
                  toast('Marks cleared');
                  closeSheet();
                }),
                btn('NO', () => markSheet(snap), 'gold')
              )
            );
          });
        }),
        btn('CLOSE', closeSheet)
      )
    );
  });
}
function markCopy() {
  const t = markText(),
    show = () =>
      sheet(b => {
        b.append(el('h2', '', 'YOUR MARKS'), el('p', 'minehint', 'Select all, copy, and paste it into the chat.'));
        const a = el('textarea', 'marktext');
        a.value = t;
        a.readOnly = true;
        b.append(a, row(btn('CLOSE', closeSheet, 'gold')));
        setTimeout(() => {
          try {
            a.focus();
            a.select();
          } catch (e) {
            quiet(e);
          }
        }, 50);
      });
  try {
    navigator.clipboard.writeText(t).then(() => {
      toast('Copied. Paste it into the chat.');
      closeSheet();
    }, show);
  } catch (e) {
    show();
  }
}
function markBtn() {
  const b = $('#bMark');
  if (b) b.hidden = !isDev();
}
/* ---------- v1.0 dev test: is Openverse usable as a second crate? Runs from this browser (so it also tests whether the sites allow a web app to call them):
   3 searches, then the first part of a few results is fetched, decoded and judged like a dug record. The report is text to copy into a chat. ---------- */
async function ovTest() {
  ensureAudio();
  const L = ['OPENVERSE TEST', 'page: ' + location.origin, 'tempo ' + S.bpm + ' · key ' + keyLabel(), ''],
    say = t => {
      L.push(t);
      show(false);
    };
  const show = done =>
    sheet(b => {
      b.append(
        el('h2', '', done ? 'OPENVERSE TEST: DONE' : 'OPENVERSE TEST: RUNNING…'),
        el('p', 'minehint', done ? 'Select all, copy, and paste it into the chat.' : 'This takes up to a minute.')
      );
      const a = el('textarea', 'marktext');
      a.value = L.join('\n');
      a.readOnly = true;
      b.append(
        a,
        row(
          ...(done
            ? [
                btn('COPY', () => {
                  try {
                    navigator.clipboard.writeText(L.join('\n')).then(
                      () => toast('Copied'),
                      () => {
                        a.focus();
                        a.select();
                      }
                    );
                  } catch (e) {
                    a.focus();
                    a.select();
                  }
                })
              ]
            : []),
          btn('CLOSE', closeSheet, 'gold')
        )
      );
    });
  const TO = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]),
    picks = [];
  for (const [name, qs] of [
    ['disco funk, music', 'q=disco+funk&category=music'],
    ['disco loop, freesound', 'q=disco+loop&source=freesound'],
    ['funk soul, jamendo', 'q=funk+soul&source=jamendo'],
    ['boogie, wikimedia', 'q=boogie+funk&source=wikimedia_audio']
  ]) {
    const t0 = performance.now();
    try {
      const r = await TO(fetch('https://api.openverse.org/v1/audio/?' + qs + '&page_size=20'), 15000),
        j = await r.json(),
        R = j.results || [];
      say(
        'SEARCH ' +
          name +
          ': http ' +
          r.status +
          ', ' +
          j.result_count +
          ' found, ' +
          R.length +
          ' on page, ' +
          Math.round(performance.now() - t0) +
          ' ms'
      );
      R.slice(0, 4).forEach(x =>
        L.push(
          '  - ' +
            String(x.title).slice(0, 40) +
            ' | ' +
            x.source +
            ' | ' +
            Math.round((x.duration || 0) / 1000) +
            's | ' +
            x.filetype +
            ' | ' +
            (x.filesize ? Math.round(x.filesize / 1e5) / 10 + 'MB' : '?MB') +
            ' | ' +
            x.license +
            ' | genres ' +
            (x.genres || []).slice(0, 3).join(',')
        )
      );
      const ok = R.filter(x => x.url && (x.duration || 0) > 8000);
      if (ok[0]) picks.push([name, ok[0]]);
      if (ok[1]) picks.push([name, ok[1]]);
    } catch (e) {
      say(
        'SEARCH ' +
          name +
          ': FAILED ' +
          ((e && e.message) || e) +
          ' after ' +
          Math.round(performance.now() - t0) +
          ' ms'
      );
    }
  }
  L.push('');
  for (const [name, x] of picks) {
    const t0 = performance.now(),
      host = (() => {
        try {
          return new URL(x.url).host;
        } catch (e) {
          return '?';
        }
      })();
    let line = 'AUDIO ' + name + ' (' + host + ', ' + String(x.title).slice(0, 30) + '): ';
    try {
      let r;
      try {
        r = await TO(fetch(x.url, { headers: { Range: 'bytes=0-1799999' } }), 20000);
        line += 'part http ' + r.status;
      } catch (e) {
        line += 'part failed (' + ((e && e.message) || e) + '), whole: ';
        r = await TO(fetch(x.url), 30000);
        line += 'http ' + r.status;
      }
      const ab = await TO(r.arrayBuffer(), 30000);
      line += ', ' + Math.round(ab.byteLength / 1e5) / 10 + 'MB in ' + Math.round(performance.now() - t0) + ' ms';
      const buf = await new Promise((ok, no) => {
        const pr = ctx.decodeAudioData(ab, ok, no);
        if (pr && pr.catch) pr.catch(no);
      });
      line += ', decoded ' + Math.round(buf.duration) + 's';
      try {
        const D = {
          buf,
          id: 'ov',
          title: x.title,
          genre: 'DISCO & BOOGIE',
          credit: { artist: x.creator, title: x.title, url: x.foreign_landing_url }
        };
        await digJudge(D);
        line +=
          ', ' +
          (D.beatless ? 'no steady beat' : Math.round(D.bpm) + ' bpm, stretch ' + Math.round(D.stretch * 100) + '%') +
          ', score ' +
          Math.round(D.score * 100) +
          ', ' +
          (digFits(D) ? 'FITS' : 'no fit');
      } catch (e) {
        line += ', judge failed ' + ((e && e.message) || e);
      }
    } catch (e) {
      line += ' FAILED ' + ((e && e.message) || e);
    }
    say(line);
  }
  L.push('', 'done');
  show(true);
}
