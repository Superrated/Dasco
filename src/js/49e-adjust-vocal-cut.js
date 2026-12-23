/* ---------- ADJUST: fix the cut by hand when beat detection gets it wrong ---------- */
function digPeaks(W) {
  if (DIG.peaks && DIG.peaks.length === W) return DIG.peaks;
  const a = DIG.buf.getChannelData(0),
    n = a.length,
    p = new Float32Array(W),
    st = Math.max(1, Math.floor(n / W / 64));
  for (let x = 0; x < W; x++) {
    let m = 0;
    const i0 = Math.floor((x / W) * n),
      i1 = Math.floor(((x + 1) / W) * n);
    for (let i = i0; i < i1; i += st) m = Math.max(m, Math.abs(a[i]));
    p[x] = m;
  }
  return (DIG.peaks = p);
}
function drawDig(cv, zoom) {
  const g = cv.getContext('2d'),
    W = cv.width,
    H = cv.height,
    sr = DIG.buf.sampleRate,
    n = DIG.buf.length,
    N = ((8 * 60) / DIG.bpm) * sr;
  g.fillStyle = '#261a1f';
  g.fillRect(0, 0, W, H);
  if (!zoom) {
    const p = digPeaks(W);
    g.fillStyle = '#bfae9a';
    for (let x = 0; x < W; x++) {
      const h = p[x] * H * 0.9;
      g.fillRect(x, H / 2 - h / 2, 1, Math.max(1, h));
    }
    g.fillStyle = 'rgba(233,185,73,.35)';
    g.fillRect((DIG.st / n) * W, 0, Math.max(2, (N / n) * W), H);
    return;
  }
  /* zoom: the selection plus half a beat either side, with beat lines, so you can see if hits land on the lines */
  const pad = (30 / DIG.bpm) * sr,
    s0 = DIG.st - pad,
    len = N + 2 * pad,
    a = DIG.buf.getChannelData(0);
  g.fillStyle = '#f3e6d0';
  for (let x = 0; x < W; x++) {
    let m = 0;
    const i0 = Math.floor(s0 + (x / W) * len),
      i1 = Math.floor(s0 + ((x + 1) / W) * len);
    for (let i = Math.max(0, i0); i < i1 && i < n; i += 2) m = Math.max(m, Math.abs(a[i]));
    const h = m * H * 0.9;
    g.fillRect(x, H / 2 - h / 2, 1, Math.max(1, h));
  }
  for (let b = 0; b <= 8; b++) {
    const x = ((pad + ((b * 60) / DIG.bpm) * sr) / len) * W;
    g.fillStyle = b % 4 === 0 ? '#e9b949' : 'rgba(233,185,73,.5)';
    g.fillRect(x, 0, b % 4 === 0 ? 2 : 1, H);
  }
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(0, 0, (pad / len) * W, H);
  g.fillRect(((pad + N) / len) * W, 0, W, H);
}
function adjustSheet(after) {
  if (!DIG) {
    sgtSay('ADJUST works on a dug record. Dig one first.');
    return;
  }
  sheet(b => {
    const sr = DIG.buf.sampleRate,
      beat = () => (60 / DIG.bpm) * sr;
    b.append(el('h3', '', 'ADJUST THE CUT'));
    b.append(
      el('p', '', 'Top: the whole record, tap to jump. Bottom: your 2 bars. The kicks should sit on the gold lines.')
    );
    const ov = el('canvas', 'dview'),
      zm = el('canvas', 'dview');
    ov.width = 600;
    ov.height = 60;
    zm.width = 600;
    zm.height = 110;
    b.append(ov, zm);
    const info = el('p', 'val');
    b.append(info);
    const redraw = () => {
      drawDig(ov, false);
      drawDig(zm, true);
      info.textContent = 'Record tempo ' + DIG.bpm.toFixed(1) + ' BPM · starts at ' + (DIG.st / sr).toFixed(2) + ' s';
    };
    const go = () => {
      digCut();
      SMP.mangled = null;
      redraw();
    };
    ov.addEventListener('click', e => {
      const r = ov.getBoundingClientRect();
      DIG.st = ((e.clientX - r.left) / r.width) * DIG.buf.length;
      DIG.st = onsetSnap(DIG.buf, Math.floor(DIG.st), Math.round(beat()));
      go();
    });
    const row = (...xs) => {
      const r = el('div', 'arow');
      xs.forEach(([t, f]) => {
        const x = el('button', '', t);
        x.addEventListener('click', () => {
          f();
          go();
        });
        r.append(x);
      });
      b.append(r);
    };
    row(
      ['◀ BEAT', () => (DIG.st -= beat())],
      ['◀ NUDGE', () => (DIG.st -= sr * 0.01)],
      ['NUDGE ▶', () => (DIG.st += sr * 0.01)],
      ['BEAT ▶', () => (DIG.st += beat())]
    );
    row(
      ['BPM −1', () => (DIG.bpm = Math.max(50, DIG.bpm - 1))],
      ['−0.1', () => (DIG.bpm = Math.max(50, DIG.bpm - 0.1))],
      ['+0.1', () => (DIG.bpm = Math.min(220, DIG.bpm + 0.1))],
      ['BPM +1', () => (DIG.bpm = Math.min(220, DIG.bpm + 1))]
    );
    row(
      ['HALF', () => (DIG.bpm = Math.max(50, DIG.bpm / 2))],
      ['DOUBLE', () => (DIG.bpm = Math.min(220, DIG.bpm * 2))],
      ['SNAP TO HIT', () => (DIG.st = onsetSnap(DIG.buf, Math.floor(DIG.st - beat() / 2), Math.round(beat())))],
      [
        'AUTO',
        () => {
          DIG.bpm = detectBpm(DIG.buf);
          DIG.st = onsetSnap(DIG.buf, Math.floor(DIG.st - beat() / 2), Math.round(beat()));
        }
      ]
    );
    const d = el('button', 'gold', 'DONE');
    d.addEventListener('click', () => {
      closeSheet();
      after && after();
    });
    b.append(d);
    redraw();
  });
}

/* LIBRARY (v0.165): one sheet with two tabs, SONGS (whole songs) and LOOPS (sampled 2-bar loops) */
/* libTabs, libSheet: see 57-library.js */

/* v0.199: tap the wave on SAMPLE IT to set where a short loop starts (snaps to 16ths) */
document.addEventListener('pointerdown', e => {
  const c = e.target;
  if (!c || c.id !== 'roll' || S.mode !== 'walk' || WALK[S.walk.step] !== 'sample' || !SMP) return;
  const r = c.getBoundingClientRect();
  if (smpLen() >= 32) {
    S.smpLen = 16;
    sgtSay('Only this bar plays now. PLAYS, on the LOOP page, has the other sizes.');
  }
  S.smpStart = Math.max(0, Math.min(31, Math.floor(((e.clientX - r.left) / r.width) * 32)));
  saveSoon();
  try {
    drawKnobs('sample');
  } catch (err) {
    quiet(err);
  }
});
/* v0.199 WAV FILE: import your own sound. Short files are read as 1, 2, 4 or 8 bars and their tempo worked out; long ones give their first 2 bars at your tempo */
function smpImport(after) {
  const f = el('input');
  f.type = 'file';
  f.accept = 'audio/*,.wav,.mp3,.aif,.aiff,.m4a,.ogg,.flac';
  f.addEventListener('change', async () => {
    const file = f.files && f.files[0];
    if (!file) return;
    ensureAudio();
    sgtSay('Loading ' + file.name + '...');
    try {
      const ab = await file.arrayBuffer(),
        au = await ctx.decodeAudioData(ab),
        sr = au.sampleRate,
        dur = au.duration,
        A = au.getChannelData(0),
        B = au.numberOfChannels > 1 ? au.getChannelData(1) : A;
      /* v1.492 PHASE 6: a whole song (longer than 24 s) is cut like a dug record: its tempo found, 3 cuts to pick from, KEY MATCH and
         ✂ ADJUST to fine-tune (it used to take the first 2 bars, often the intro, at your tempo). A short loop stays as it is */
      if (dur > 24) {
        await smpSongFile(au, file.name);
        if (after) after();
        return;
      }
      let bars = 0,
        bpm = S.bpm,
        best = 1e9;
      if (dur <= 24)
        for (const n of [1, 2, 4, 8]) {
          const b = (n * 4 * 60) / dur;
          if (b >= 80 && b <= 150 && Math.abs(b - S.bpm) < best) {
            best = Math.abs(b - S.bpm);
            bars = n;
            bpm = b;
          }
        }
      const barN = bars ? Math.round(A.length / bars) : Math.round(((4 * 60) / S.bpm) * sr),
        N = 2 * barN,
        L = new Float32Array(N),
        R = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const j = bars === 1 ? i % barN : i;
        L[i] = j < A.length ? A[j] : 0;
        R[i] = j < B.length ? B[j] : 0;
      }
      let kr = null;
      try {
        const s0 = Math.floor(Math.max(0, A.length / 2 - 8 * sr));
        kr = detectKey(A, sr, s0, Math.min(A.length, s0 + 16 * sr));
      } catch (e) {
        quiet(e);
      }
      smpSet(L, R, sr, bpm, kr);
      SMP.title = file.name.replace(/\.[a-z0-9]+$/i, '').slice(0, 40);
      SMP.src = null;
      SMP.from = 'file';
      S.smpView = 'play';
      smpMixSet('lead');
      FULLSRC = { buf: au, title: SMP.title };
      SMP.credit = { artist: '', title: file.name, file: 1 };
      smpApply();
      S.smp.on = true;
      smpStore();
      if (!S.playing) start();
      sgtSay(
        bars
          ? 'Got it: ' +
              bars +
              (bars > 1 ? ' bars' : ' bar') +
              ' at ' +
              Math.round(bpm) +
              ' BPM, fitted to your groove.'
          : 'Long file: took its first 2 bars.'
      );
      refreshWalk();
      saveSoon();
      after && after();
    } catch (err) {
      sgtSay('Could not read that file. Try a WAV or MP3.');
    }
  });
  f.click();
}

/* v0.199 CREDITS: every record sample keeps who made it, the licence and the link, and shows it wherever the loop is used */
function licName(u) {
  u = String(u || '');
  if (!u) return 'free licence';
  if (/publicdomain|\/zero\//i.test(u)) return 'Public domain';
  const m = u.match(/licenses\/([a-z-]+)\/([\d.]+)/i);
  return m ? 'CC ' + m[1].toUpperCase() + ' ' + m[2] : 'Creative Commons';
}
function creditLine(c) {
  if (!c) return '';
  if (c.file) return 'Your file: ' + c.title;
  if (c.radio) return '"' + c.title + '" on ' + c.artist + ', ' + c.when;
  return '"' + c.title + '" by ' + c.artist + (c.year ? ' (' + c.year + ')' : '');
}
function creditFull(c) {
  if (!c || c.file) return creditLine(c);
  if (c.radio) return creditLine(c) + '. ' + c.url;
  return (
    creditLine(c) +
    (c.album && c.album !== c.title ? ', from "' + c.album + '"' : '') +
    '. ' +
    licName(c.license) +
    '. ' +
    c.url
  );
}
function creditSheet() {
  const c = SMP && SMP.credit;
  if (!c) {
    sgtSay('This loop is from your own song: all yours.');
    return;
  }
  sheet(b => {
    b.append(el('h2', '', 'CREDIT'));
    if (c.file) {
      b.append(
        el(
          'p',
          '',
          'From your file "' + c.title + '". If it is someone else\'s music, credit them when you share your song.'
        )
      );
    } else if (c.radio) {
      b.append(
        el('p', '', '"' + c.title + '"'),
        el('p', '', 'heard on ' + c.artist),
        el('p', '', c.when),
        el('p', '', 'Keep this for clearing the sample when you release. No song title? The time and the station help you look it up.')
      );
    } else {
      b.append(
        el('p', '', '"' + c.title + '"'),
        el('p', '', 'by ' + c.artist + (c.year ? ' · ' + c.year : '')),
        ...(c.album && c.album !== c.title ? [el('p', '', 'from "' + c.album + '"')] : []),
        el('p', '', 'Licence: ' + licName(c.license))
      );
      const a = el('a', '', c.url);
      a.href = c.url;
      a.target = '_blank';
      a.rel = 'noopener';
      b.append(
        a,
        el(
          'p',
          '',
          'Credit the artist when you share a song that uses this sample. BY licences ask for that, SA asks you to share under the same licence, NC means no commercial use.'
        )
      );
    }
    const cp = btn(
      'COPY CREDIT',
      async () => {
        try {
          await navigator.clipboard.writeText('Sample: ' + creditFull(c));
          cp.textContent = 'COPIED';
        } catch (e) {
          cp.textContent = 'COPY FAILED';
        }
      },
      'gold'
    );
    b.append(row(cp, btn('CLOSE', closeSheet)));
  });
}

/* v0.204 VOCAL CUT: pick any piece of the record, file or loop with a free start and end (no bars, no tempo fitting) and send it to a VOX pad */
let FULLSRC = null;
function vcutSrc() {
  if (FULLSRC) return FULLSRC;
  if (DIG) return { buf: DIG.buf, title: DIG.title, dig: 1 };
  if (SMP) return { buf: SMP.buf, title: SMP.title || 'your loop' };
  return null;
}
function vcutSheet() {
  const src = vcutSrc();
  if (!src) {
    sgtSay('Nothing to cut yet. Sample, dig a record or load a WAV first.');
    return;
  }
  ensureAudio();
  const buf = src.buf,
    sr = buf.sampleRate,
    n = buf.length,
    A = buf.getChannelData(0),
    B = buf.numberOfChannels > 1 ? buf.getChannelData(1) : A;
  const V =
    S.vcut && S.vcut.n === n
      ? S.vcut
      : (S.vcut = { n, s: src.dig && DIG.vox != null && S.digVox ? DIG.vox : src.dig ? DIG.st : 0, e: 0 });
  if (!V.e || V.e <= V.s) V.e = Math.min(n, V.s + Math.round(sr * 1.5));
  let pv = null;
  const stopPv = () => {
    if (pv) {
      try {
        pv.stop();
      } catch (e) {
        quiet(e);
      }
      pv = null;
    }
  };
  sheet(b => {
    b.append(
      el('h3', '', 'CUT A VOCAL'),
      el(
        'p',
        '',
        'Top: the whole ' +
          (src.dig ? 'record' : 'sound') +
          ', tap to jump. Bottom: drag the gold START and END lines. No bars, no tempo: it plays as it is.'
      )
    );
    const ov = el('canvas', 'dview'),
      zm = el('canvas', 'dview');
    ov.width = 600;
    ov.height = 50;
    zm.width = 600;
    zm.height = 120;
    b.append(ov, zm);
    const info = el('p', 'val');
    b.append(info);
    const win = () => {
      const len = V.e - V.s,
        w = Math.min(n, Math.max(sr * 1.2, len * 1.8)),
        c = (V.s + V.e) / 2;
      let a = Math.max(0, c - w / 2);
      if (a + w > n) a = Math.max(0, n - w);
      return [a, a + w];
    };
    let W0 = win();
    const wave = (cv, a, z) => {
      const g = cv.getContext('2d'),
        w = cv.width,
        h = cv.height,
        span = z - a;
      g.fillStyle = '#261a1f';
      g.fillRect(0, 0, w, h);
      g.fillStyle = COL.vox;
      for (let x = 0; x < w; x++) {
        const i0 = Math.floor(a + (x / w) * span),
          i1 = Math.floor(a + ((x + 1) / w) * span);
        let m = 0;
        for (let i = i0; i < i1 && i < n; i += Math.max(1, (i1 - i0) >> 6))
          m = Math.max(m, Math.abs(A[i] + B[i]) * 0.5);
        const hh = Math.min(h, m * h * 1.6);
        g.fillRect(x, h / 2 - hh / 2, 1, Math.max(1, hh));
      }
      const X = i => ((i - a) / span) * w;
      g.fillStyle = 'rgba(233,185,73,.22)';
      g.fillRect(X(V.s), 0, X(V.e) - X(V.s), h);
      g.fillStyle = '#e9b949';
      g.fillRect(X(V.s) - 1, 0, 3, h);
      g.fillRect(X(V.e) - 1, 0, 3, h);
      if (cv === zm) {
        g.font = 'bold 18px sans-serif';
        g.fillText('START', Math.min(w - 60, Math.max(2, X(V.s) + 4)), 18);
        g.fillText('END', Math.max(2, Math.min(w - 40, X(V.e) - 40)), h - 6);
      }
    };
    const redraw = () => {
      wave(ov, 0, n);
      wave(zm, W0[0], W0[1]);
      info.textContent = 'Start ' + (V.s / sr).toFixed(2) + ' s · length ' + ((V.e - V.s) / sr).toFixed(2) + ' s';
    };
    const clamp = () => {
      V.s = Math.max(0, Math.min(n - sr * 0.03, Math.round(V.s)));
      V.e = Math.max(V.s + Math.round(sr * 0.03), Math.min(n, Math.min(V.s + sr * 8, Math.round(V.e))));
    };
    ov.addEventListener('click', e => {
      const r = ov.getBoundingClientRect(),
        len = V.e - V.s;
      V.s = ((e.clientX - r.left) / r.width) * n;
      V.e = V.s + len;
      clamp();
      W0 = win();
      redraw();
      play();
    });
    let drag = null;
    const at = e => {
      const r = zm.getBoundingClientRect();
      return W0[0] + ((e.clientX - r.left) / r.width) * (W0[1] - W0[0]);
    };
    zm.addEventListener('pointerdown', e => {
      const i = at(e);
      drag = Math.abs(i - V.s) < Math.abs(i - V.e) ? 's' : 'e';
      V[drag] = i;
      clamp();
      redraw();
      try {
        zm.setPointerCapture(e.pointerId);
      } catch (x) {
        quiet(x);
      }
    });
    zm.addEventListener('pointermove', e => {
      if (!drag) return;
      V[drag] = at(e);
      clamp();
      redraw();
    });
    zm.addEventListener('pointerup', () => {
      if (!drag) return;
      drag = null;
      W0 = win();
      redraw();
      play();
    });
    zm.style.touchAction = 'none';
    const play = () => {
      stopPv();
      const s = ctx.createBufferSource(),
        g = G(0.9);
      s.buffer = buf;
      s.connect(g).connect(M.master || ctx.destination);
      s.start(ctx.currentTime + 0.02, V.s / sr, (V.e - V.s) / sr);
      pv = s;
    };
    const rw = (...xs) => {
      const r = el('div', 'arow');
      xs.forEach(([t, f]) => {
        const x = el('button', '', t);
        x.addEventListener('click', () => {
          f();
          clamp();
          W0 = win();
          redraw();
          play();
        });
        r.append(x);
      });
      b.append(r);
    };
    rw(
      ['◀ START', () => (V.s -= sr * 0.01)],
      ['START ▶', () => (V.s += sr * 0.01)],
      ['◀ END', () => (V.e -= sr * 0.01)],
      ['END ▶', () => (V.e += sr * 0.01)]
    );
    rw(
      ['▶ PLAY', () => {}],
      [
        'SNAP TO WORD',
        () => {
          const w = Math.round(sr * 0.25);
          let best = V.s,
            bv = 0;
          for (let i = Math.max(1, V.s - w); i < Math.min(n, V.s + w); i += 64) {
            const d = Math.abs(A[i]) - Math.abs(A[i - 64] || 0);
            if (d > bv) {
              bv = d;
              best = i - 64;
            }
          }
          V.s = best;
        }
      ]
    );
    const send = btn(
      'SEND TO A VOCAL PAD',
      () => {
        stopPv();
        const len = V.e - V.s,
          k = voxToPad(
            buf,
            V.s,
            len,
            (SMP && SMP.credit && !SMP.credit.file ? SMP.credit.title : (SMP && SMP.title) || 'Vocal') + ' ' + (V.s / sr).toFixed(1) + 's',
            (SMP && SMP.credit) || null
          );
        playVox(k, ctx.currentTime + 0.03);
        closeSheet();
        sgtSay(
          'Your cut (' + (len / sr).toFixed(2) + ' s) is on vocal pad ' + (k + 1) + ' and kept in LIBRARY → VOCALS.'
        );
        saveSoon();
      },
      'gold'
    );
    b.append(
      row(
        send,
        btn('CLOSE', () => {
          stopPv();
          closeSheet();
        })
      )
    );
    redraw();
  });
}

/* v0.213 BUILD: one tap sweeps the loop's filter open over 8 bars (closed and muffled, then wide open for the drop) */
function smpBuildBar() {
  const B = S.smpBuild;
  B.i++;
  const k = Math.min(1, B.i / B.n);
  setKn('sample', 'filter', 0.3 + 0.7 * k * k);
  if (ctx) smpApply();
  if (B.i >= B.n) {
    S.smpBuild = null;
    setKn('sample', 'filter', 1);
    sgtSay('And... open! Drop time.');
  }
  try {
    const bb = document.querySelector('#wknobs .kbuild');
    if (bb) {
      bb.textContent = S.smpBuild
        ? '▲ BUILDING… bar ' + (S.smpBuild.i + 1) + ' / 8 (tap to stop)'
        : '▲ BUILD UP · 8 BARS';
      bb.classList.toggle('on', !!S.smpBuild);
    }
  } catch (e) {
    quiet(e);
  }
}

/* v0.214: duck the loop under each kick, same timing as the band's pump; the loop's PUMP knob sets how deep */
function smpPumpAt(t) {
  if (!M.smpPump || !smpOn()) return;
  const d = smpK('pump', 0.5);
  if (d < 0.02) return;
  M.smpPump.gain.cancelScheduledValues(t);
  M.smpPump.gain.setTargetAtTime(1 - d * 0.8, t, 0.004);
  M.smpPump.gain.setTargetAtTime(1, t + 0.03, 0.06 + 0.1 * d);
}

/* v0.232 helpers: play one 16th-slice (beat repeat) or a chop-pad slice at a time */
function smpHit(slice, t, dur) {
  if (!SMP) return;
  const buf = SMP.buf,
    sl = buf.duration / 32,
    rate = (sl / sd()) * Math.pow(2, smpSemi() / 12),
    src = ctx.createBufferSource(),
    g = G(0);
  src.buffer = buf;
  src.playbackRate.value = rate;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + 0.002);
  g.gain.setValueAtTime(1, t + dur - 0.004);
  g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(g).connect(M.smpIn);
  src.start(t, slice * sl, dur * rate + 0.01);
  src.stop(t + dur + 0.02);
}
/* v0.233: FOLLOW CHORDS moves each pad hit with the chord under it (relative to your first chord) */
function padSemi(t) {
  if (!S.smpPadKey) return 0;
  const bar = Math.floor(((S.vstep || 0) + Math.max(0, Math.round((t - (S.nextT || t)) / sd()))) / 16) % 4,
    ci = S.slots[bar],
    c0 = S.slots[0];
  let d = (((CH[ci].off - CH[c0].off) % 12) + 12) % 12;
  if (d > 6) d -= 12;
  return d;
}
function smpHitAt(i0, t, len) {
  if (!SMP) return;
  const buf = SMP.buf,
    sr = buf.sampleRate,
    rate = (buf.duration / 32 / sd()) * Math.pow(2, (smpSemi() + padSemi(t)) / 12),
    dur = Math.min(len / sr / rate, 4 * sd()),
    src = ctx.createBufferSource(),
    g = G(0);
  src.buffer = buf;
  src.playbackRate.value = rate;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + 0.002);
  g.gain.setValueAtTime(1, t + dur - 0.006);
  g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(g).connect(M.smpIn);
  src.start(t, i0 / sr, dur * rate + 0.01);
  src.stop(t + dur + 0.02);
}
function smpRepeatGo(rate) {
  ensureAudio();
  if (!S.playing) start();
  S.smpRpt = { rate, bar: null };
  sgtSay(
    'Beat repeat on the next bar: the last 2 beats stutter in ' +
      (rate === 2 ? '8ths' : rate === 1 ? '16ths' : '32nds') +
      '.'
  );
}
/* CHOP PADS: the loop cut where its hits are (up to 8 pads, at the strongest attacks), so each pad is one musical hit */

/* v1.489 a piece of a recording onto the next free vocal pad (mono, 6 ms fades, levelled), kept in LIBRARY → VOCALS with its credit.
   VOCAL CUT and DIG A VOCAL both use it. Returns the pad */
function voxToPad(buf, st, len, name, credit) {
  const sr = buf.sampleRate,
    A = buf.getChannelData(0),
    B = buf.numberOfChannels > 1 ? buf.getChannelData(1) : A,
    out = ctx.createBuffer(1, len, sr),
    o = out.getChannelData(0);
  for (let i = 0; i < len; i++) o[i] = (A[st + i] + B[st + i]) * 0.5;
  const f = Math.min(Math.floor(sr * 0.006), len >> 2);
  for (let i = 0; i < f; i++) {
    o[i] *= i / f;
    o[len - 1 - i] *= i / f;
  }
  let k = S.vox.findIndex(v => !v.buf);
  if (k < 0) {
    k = (S.voxNext || 0) % S.vox.length;
    S.voxNext = k + 1;
  }
  S.vox[k].buf = normBuf(out);
  S.vox[k].bufR = null;
  S.vox[k].credit = credit || null;
  S.vox[k].name = name;
  voxSave(S.vox[k].buf, name, credit);
  return k;
}
/* v1.489 💿 DIG A VOCAL (Wim: a quick crate dig on the VOCALS step instead of preset vocals): one tap digs the A CAPPELLAS crate (ccMixter,
   Creative Commons vocals made for remixing; the Internet Archive's free vocal-only uploads when ccMixter does not answer), finds the
   2 bars (at your tempo) that sound most like a voice, starts them on a word, and puts them on the next free vocal pad with the credit.
   It plays in your groove right away; tap again for another one. The sampler's record (SAMPLE IT) is left alone */
var VOXDIG = false; /* var: the walk screen reads it before this file has run */
async function voxDig() {
  if (VOXDIG) return;
  VOXDIG = true;
  ensureAudio();
  refreshWalk();
  const gi = DIG_GENRES.findIndex(g => g[2] === 'ccm');
  let D = null;
  try {
    for (let t = 0; t < 3 && !D; t++) {
      if (t) await new Promise(r => setTimeout(r, 1000 * t));
      try {
        D = await digFetch(gi);
      } catch (e) {
        quiet(e);
        if (/claude/i.test(location.hostname) || navigator.onLine === false) break;
      }
    }
    if (!D || !D.buf) {
      sgtSay(navigator.onLine === false ? 'No internet, no records. Sing one instead!' : 'The a cappella crate is not answering. Try again in a moment.');
      return;
    }
    const buf = D.buf,
      sr = buf.sampleRate,
      N = Math.min(buf.length - 1, Math.round(((2 * 4 * 60) / S.bpm) * sr)),
      st = Math.max(0, Math.min(buf.length - N, onsetSnap(buf, vocalSpot(buf, N, D.bpm || S.bpm), Math.round((60 / S.bpm) * sr)))),
      c = D.credit || {},
      k = voxToPad(buf, st, N, String(c.title || D.title || 'A cappella').slice(0, 24), D.credit || null);
    if (!S.playing) start();
    playVox(k, ctx.currentTime + 0.03);
    sgtSay('Dug: "' + String(c.title || D.title).slice(0, 40) + '"' + (c.artist ? ' by ' + c.artist : '') + '. On vocal pad ' + (k + 1) + ', credit kept.');
    saveSoon();
  } finally {
    VOXDIG = false;
    refreshWalk();
  }
}

/* v1.492 a whole song from your phone, cut like a dug record (see smpImport) */
async function smpSongFile(au, name) {
  const D = {
    buf: au,
    id: 'file:' + name,
    mine: 1 /* from your phone (a dug record's .file is its mp3) */,
    title: name.replace(/\.[a-z0-9]+$/i, '').slice(0, 40),
    genre: 'MY FILE',
    credit: { artist: '', title: name, file: 1 }
  };
  await digJudge(D);
  await digShow(D, 'file');
  S.smpView = 'play';
  smpStore();
  if (!S.playing) start();
  return D;
}
