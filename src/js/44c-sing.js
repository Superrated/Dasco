/* ---------- v1.439 SING: one obvious way to put your voice in the groove ----------
   One big button on VOCALS. It picks the next free pad, counts you in (4 3 2 1 in big numbers, clicks and your starting note),
   then always records 4 bars, so a breath or a pause never stops it. Afterwards the take is cut where you really sang and snapped
   to 1, 2 or 4 bars; it plays in the groove straight away: KEEP or AGAIN.
   Foolproof: an early start is kept (a moment before the bar is recorded too), the phone's delay is taken off, nothing heard means
   Sgt. Groove says so and tries once more by itself, a take that hit the ceiling is turned down and he tells you, tap anywhere to stop early.
   KEEP SINGING: the groove loops and every pass is a new take; tap through the takes and keep the best.
   With headphones the band plays along 3 dB down and the hook sits out; without them the band stays quiet (nothing leaks into the mic). */
const SING_BARS = 4,
  SING_TAKES = 6;
/* the next empty pad; all four full: the pad you sang into last (it says so before you sing) */
function singPad() {
  const k = S.vox.findIndex(v => !v.buf);
  return k >= 0 ? k : S.singPad != null ? S.singPad : S.vox.length - 1;
}
/* cut a raw pass where the voice really is and snap it to 1, 2 or 4 bars. null: nothing sung (only room noise) */
function singCut(raw, bl4) {
  const sr = raw.sampleRate,
    d = raw.getChannelData(0),
    W = Math.round(sr * 0.02),
    E = [];
  let pk = 0;
  for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i]));
  if (pk < 0.008) return null;
  for (let i = 0; i + W <= d.length; i += W) {
    let e = 0;
    for (let j = i; j < i + W; j += 2) e += d[j] * d[j];
    E.push(Math.sqrt(e / (W / 2)));
  }
  if (E.length < 10) return null;
  const srt = [...E].sort((a, b) => a - b),
    floor = srt[Math.floor(srt.length * 0.2)] + 1e-6,
    top = srt[srt.length - 1];
  /* a voice stands well above the room: less than 4x the quiet floor is just noise */
  if (top < floor * 4) return null;
  const th = Math.max(top * 0.1, floor * 2.5),
    a = E.findIndex(e => e > th);
  let z = E.length - 1;
  while (z > a && E[z] < th) z--;
  const voiced = E.filter(e => e > th).length * 0.02;
  if (a < 0 || voiced < 0.25) return null;
  let s0 = Math.max(0, (a - 1) * W);
  const t2 = top * 0.08;
  while (s0 < d.length && Math.abs(d[s0]) < t2) s0++;
  s0 = Math.max(0, s0 - Math.floor(sr * 0.008));
  const sung = ((z + 1) * W - s0) / sr,
    bars = sung <= bl4 * 1.15 ? 1 : sung <= bl4 * 2.2 ? 2 : 4,
    len = Math.max(1, Math.min(d.length - s0, Math.round((bars * bl4 + 0.12) * sr))),
    o = ctx.createBuffer(1, len, sr),
    od = o.getChannelData(0);
  od.set(d.subarray(s0, s0 + len));
  const f = Math.min(len, Math.round(sr * 0.03));
  for (let k = 0; k < f; k++) od[len - 1 - k] *= k / f;
  return { t: o, pk, bars, score: voiced };
}
/* the take goes on the pad (like a recorded take on the GET tab: auto loudness, the gentle KEY FIX) */
function singPut(i, buf, name, noSave) {
  const v = S.vox[i];
  v.buf = autoLoud(buf);
  v.bufOrig = null;
  v.trim = null;
  v.bufR = null;
  v.bufT = null;
  v.bufF = null;
  v.plan = false;
  v.name = name;
  if (v.tn == null) v.fix = true; /* your own AUTO-TUNE amount stays */
  v.mic = 'big'; /* BIG MIC (2026-12-18): a take from your own mic gets the condenser colour */
  S.voxJust = i;
  if (!noSave)
    try {
      Promise.resolve(voxSave(v.buf, name, null)).catch(quiet);
    } catch (e) {
      quiet(e);
    }
  S.singHear = i;
  /* the engine is rebuilt fresh a moment after the mic closes (it stops the groove): start again after that */
  const go = () => {
    if (!micRec && S.singHear === i && !S.playing) start();
  };
  go();
  setTimeout(go, 700);
  refresh();
}
function singSheet(again) {
  ensureAudio();
  if (!again || S.singPad == null) S.singPad = singPad();
  const i = S.singPad,
    full = !again && S.vox[i].buf;
  sheet(b => {
    const big = el('div', 'singbig', '🎙'),
      /* BAND B: Lola sits beside the mic on her own sheet; she leans in while a take runs */
      lolaF = typeof bandFaceEl === 'function' ? bandFaceEl('lead', 'singface') : el('span'),
      topRow = el('div', 'singtop'),
      st = el(
        'p',
        'singst',
        full
          ? 'All four pads are full: this take replaces VOCAL ' + (i + 1) + '.'
          : 'Tap SING. 4 3 2 1, then sing for up to 4 bars. I cut it to fit.'
      ),
      meter = el('div', 'vmeter'),
      mfill = el('i'),
      ball = el('div', 'vball');
    meter.append(mfill);
    ball.hidden = true;
    let clip = false,
      retried = false;
    const go = btn('🎙 SING', () => rec(), 'gold'),
      stopB = btn('■ TAP ANYWHERE TO STOP', () => {}),
      keepB = btn('✓ KEEP', () => {
        S.singHear = null;
        if (typeof wizKept === 'function' && wizKept(i)) return;
        closeSheet();
        sgtSay('Kept! It loops in your groove now. Tap it to hear it, ✎ EDIT for its sound and where it plays.');
        refreshWalk();
      }, 'gold'),
      againB = btn('↻ AGAIN', () => {
        S.singHear = null;
        if (S.playing) stop();
        singSheet(true);
        setTimeout(() => {
          const g = [...document.querySelectorAll('#box button')].find(x => x.textContent === '🎙 SING');
          if (g) g.click();
        }, 60);
      }),
      hpB = btn('', () => {
        S.voxPhones = !S.voxPhones;
        try {
          localStorage.setItem('dd_phones', S.voxPhones ? '1' : '');
        } catch (e) {
          quiet(e);
        }
        lab();
        st.textContent = S.voxPhones
          ? 'Headphones: the band plays along, softer, and the hook sits out.'
          : 'No headphones: the band stays quiet while you sing. Follow the count.';
      }),
      loopB = btn('', () => {
        S.singLoop = !S.singLoop;
        lab();
        st.textContent = S.singLoop
          ? 'KEEP SINGING: the groove loops, every pass is a new take. Stop when you have a good one.'
          : 'One take of up to 4 bars.';
      }),
      guideB = btn('', () => {
        S.voxGuide = !S.voxGuide;
        try {
          localStorage.setItem('dd_guide', S.voxGuide ? '1' : '');
        } catch (e) {
          quiet(e);
        }
        if (S.voxGuide && !S.voxPhones) {
          S.voxPhones = true;
          try {
            localStorage.setItem('dd_phones', '1');
          } catch (e) {
            quiet(e);
          }
        }
        lab();
        st.textContent = S.voxGuide
          ? 'GUIDE IN EAR: the hook plays softly in your headphones while you sing — sing along with it. Headphones are on, so it cannot leak into the take.'
          : 'Guide off: with headphones the band plays along and the hook sits out while you sing.';
      }),
      lab = () => {
        hpB.textContent = S.voxPhones ? '🎧 HEADPHONES: ON' : '🎧 HEADPHONES: OFF';
        hpB.classList.toggle('on', !!S.voxPhones);
        loopB.textContent = S.singLoop ? '🔁 KEEP SINGING: ON' : '🔁 KEEP SINGING: OFF';
        loopB.classList.toggle('on', !!S.singLoop);
        guideB.textContent = S.voxGuide ? '🎧 GUIDE IN EAR: ON' : '🎧 GUIDE IN EAR: OFF';
        guideB.classList.toggle('on', !!S.voxGuide);
      },
      rowGo = row(go),
      rowOpt = row(hpB, loopB),
      rowOpt2 = row(guideB),
      rowStop = row(stopB),
      rowDone = row(againB, keepB),
      rowTk = el('div', 'row');
    lab();
    go.classList.add('vrec');
    topRow.append(big, lolaF);
    const phase = p => {
      rowGo.hidden = rowOpt.hidden = rowOpt2.hidden = p !== 'ready';
      rowStop.hidden = p !== 'rec';
      rowDone.hidden = rowTk.hidden = p !== 'done';
      meter.hidden = p !== 'rec';
      lolaF.classList.toggle('lean', p === 'rec');
      lolaF.classList.toggle('live', p === 'rec');
      b.onclick =
        p === 'rec'
          ? () => {
              if (voxRun) voxRun.stop();
            }
          : null;
    };
    const takes = (bufs, pick, best, nm) => {
      rowTk.textContent = '';
      if (bufs.length < 2) return;
      rowTk.append(
        ...pickBtns(
          bufs.map((tb, j) => [j, 'TAKE ' + (j + 1) + (j === best ? ' ★' : '')]),
          pick,
          j => {
            singPut(i, bufs[j], nm, true);
            takes(bufs, j, best, nm);
          }
        )
      );
    };
    const rec = async () => {
      if (voxRun) return;
      clip = false;
      S.singHear = null;
      phase('rec');
      big.textContent = '…';
      st.textContent = 'Starting the microphone...';
      const bl = 60 / S.bpm,
        bl4 = 4 * bl;
      try {
        await voxGuided(
          st,
          ball,
          (buf, cancelled, segs) => {
            b.onclick = null;
            if (!big.isConnected && cancelled) return;
            if (cancelled) {
              phase('ready');
              big.textContent = '🎙';
              st.textContent = 'Stopped before you sang. Tap SING when you are ready.';
              return;
            }
            const T = (segs || [buf])
              .filter(Boolean)
              .map(x => singCut(x, bl4))
              .filter(Boolean);
            if (!T.length) {
              big.textContent = '?';
              if (!retried) {
                retried = true;
                const m = "Didn't hear you. Get closer to the mic and sing out! Once more...";
                st.textContent = m;
                sgtSay(m);
                setTimeout(() => {
                  if (big.isConnected && !$('#sheet').hidden) rec();
                }, 2600);
              } else {
                phase('ready');
                const m = 'Still nothing. Is the microphone allowed for this page? Then tap SING again.';
                st.textContent = m;
                sgtSay(m);
              }
              return;
            }
            retried = false;
            big.textContent = '✨';
            st.textContent = 'Studio cleanup...';
            const nm =
              'Sung ' + new Date().toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
            Promise.all(T.map(x => studioVox(x.t, x.pk).catch(() => ({ buf: x.t, info: null }))))
              .then(R => {
                const best = T.reduce((a, x, j) => (x.score > T[a].score ? j : a), 0),
                  bufs = R.map(r => r.buf);
                VOX_TAKES = bufs.length > 1 ? { i, bufs, pick: best, best, name: nm } : null;
                singPut(i, bufs[best], nm);
                if (!big.isConnected) return;
                phase('done');
                takes(bufs, best, best, nm);
                const n = T[best].bars;
                big.textContent = n + (n > 1 ? ' BARS' : ' BAR');
                st.textContent =
                  (bufs.length > 1 ? bufs.length + ' takes, the fullest (★) plays. ' : '') + 'Hear it in the groove. Keep it?';
                const loud = clip || R.some(r => r.info && r.info.clipped);
                sgtSay(
                  loud
                    ? 'That was loud, I turned it down. Next time a step further from the phone. Keep it?'
                    : 'Nice, recruit! Keep it, or AGAIN?'
                );
              })
              .catch(e => {
                quiet(e);
                singPut(i, T[0].t, nm);
                phase('done');
              });
          },
          SING_BARS,
          S.singLoop ? SING_TAKES : 1,
          {
            big,
            duck: true,
            guide: !!S.voxGuide,
            pre: Math.min(0.25, bl * 0.4),
            lat: (ctx.outputLatency || 0) + (ctx.baseLatency || 0),
            level: pk => {
              if (pk > 0.97) clip = true;
              mfill.style.width = Math.min(100, pk * 140).toFixed(0) + '%';
              mfill.style.background = pk > 0.97 ? '#ff2a2a' : pk > 0.05 ? '#6cc070' : '#e4572e';
            }
          }
        );
      } catch (e) {
        quiet(e);
        S.micBlocked = true;
        phase('ready');
        big.textContent = '🚫';
        st.textContent = 'The microphone is blocked here. ⋯ MORE has FILE and LIBRARY.';
      }
    };
    /* v1.542 UI audit: SING always has a visible exit */
    b.append(
      el('h2', '', 'SING · VOCAL ' + (i + 1)),
      topRow,
      st,
      meter,
      ball,
      rowGo,
      rowOpt,
      rowOpt2,
      rowStop,
      rowDone,
      rowTk,
      row(
        btn('CLOSE', () => {
          S.singHear = null;
          closeSheet();
        })
      )
    );
    phase(again && S.vox[i].buf && S.singHear === i ? 'done' : 'ready');
    if (!again) sgtSay(S.voxPhones ? 'Headphones on? Then the band plays along. Tap SING!' : 'Tap SING. Wait for 4 3 2 1, start on the note you hear.');
  });
}
