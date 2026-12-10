/* ---------- v1.442 THE HUMAN HOOK ----------
   1 THE BAND WALKS IN: the first PLAY after opening the app brings the band in one part at a time, 2 bars each: drums and perc, bass,
     chords and guitar, hook and strings. Each part's step lights up as it comes in and Sgt. Groove calls it out. A fresh app gets a groove
     dealt to your taste (the cards you pick most). Tapping anything that changes the groove lets the whole band in at once.
   2 THE NEXT MOVE GLOWS: after a pick, NEXT ▸ pulses, so it is always clear what to do next.
   3 RANKS: finishing things earns stripes (saving a groove, an export, a kept vocal, a song played to its end). Sgt. Groove promotes you,
     from RECRUIT to DISCO GENERAL. The rank is on the MENU. */
const WALKIN = [
  ['drums', 'perc'],
  ['bass'],
  ['keys', 'chank'],
  ['lead', 'hstr']
];
const WALKIN_CALL = {
  drums: 'Drums! Count it off!',
  bass: 'On bass!',
  keys: 'Chords and guitar, come on in!',
  lead: 'And the hook! THAT is a band!'
};
let walkInDone = false;
function bandWalkIn() {
  if (walkInDone || S.mode !== 'walk') return;
  walkInDone = true;
  /* a fresh app: a groove dealt to your taste (dealFit leans on the cards you picked before) */
  if (!S.walk.cur.drums)
    ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr'].forEach(p => {
      try {
        if (!S.walk.cur[p]) applyCard(dealFit(p)[0]);
      } catch (e) {
        quiet(e);
      }
    });
  S.walkIn = { n: 0 };
}
/* is this part in yet? (W.order: HUM IT brings the band in around your bassline) */
function walkInOn(p) {
  const W = S.walkIn;
  if (!W) return true;
  const k = (W.order || WALKIN).findIndex(g => g.includes(p));
  return k < 0 || k <= W.n;
}
/* once a bar: every 2 bars the next part walks in */
function walkInBar(x) {
  const W = S.walkIn;
  if (!W) return;
  const n = Math.floor(x.bar / 2);
  if (n === W.n && W.said) return;
  W.n = n;
  W.said = true;
  const O = W.order || WALKIN;
  if (n >= O.length) {
    S.walkIn = null;
    setTimeout(() => sgtSay('Your groove! Tap a step to change that part.'), 4000);
    return;
  }
  const lead = O[n][0];
  setTimeout(() => {
    if (S.walkIn !== W) return;
    sgtSay((W.calls || WALKIN_CALL)[lead]);
    O[n].forEach((p, j) => {
      const st = $('#wsteps'),
        b = st && st.children[WALK.indexOf(p)];
      if (!b) return;
      if (!j) st.scrollTo({ left: Math.max(0, b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2), behavior: 'smooth' });
      b.classList.remove('walkin');
      void b.offsetWidth;
      b.classList.add('walkin');
    });
  }, Math.max(0, (x.t - ctx.currentTime) * 1000));
}
/* anything that changes the groove: the whole band is in */
function walkInEnd() {
  if (S.walkIn) S.walkIn = null;
}
function nextGlow(on) {
  const b = $('#wnext');
  if (b) b.classList.toggle('nudge', !!on);
}

/* RANKS */
const RANKS = [
  [0, 'RECRUIT'],
  [3, 'PRIVATE'],
  [7, 'CORPORAL'],
  [12, 'SERGEANT'],
  [20, 'LIEUTENANT'],
  [32, 'CAPTAIN'],
  [48, 'MAJOR'],
  [70, 'COLONEL'],
  [100, 'DISCO GENERAL']
];
const XP_KEY = 'dd_xp';
function xpGet() {
  try {
    return +localStorage.getItem(XP_KEY) || 0;
  } catch (e) {
    return 0;
  }
}
function rankOf(xp) {
  let r = RANKS[0];
  for (const q of RANKS) if (xp >= q[0]) r = q;
  return r;
}
function rankLine() {
  const xp = xpGet(),
    r = rankOf(xp),
    nx = RANKS.find(q => q[0] > xp);
  return '🎖 ' + r[1] + (nx ? ' · ' + (nx[0] - xp) + ' to ' + nx[1] : ' · top of the band');
}
const XP_SAY = {
  save: ['Saved! It has its own record sleeve now. 🎬 MENU › MAKE A CLIP to show it off.', 'In the crate, sleeve and all. Nice work, soldier.'],
  export: ['Exported! Play it loud.', 'Out the door and onto the dancefloor!'],
  vocal: ['Your voice, in the mix. Respect.'],
  song: ['Start to finish! That is a real track.', 'Full song! The crowd goes wild.']
};
const XP_PTS = { save: 2, export: 3, vocal: 1, song: 1 };
const xpOnce = new Set();
function xpEarn(what) {
  if (what === 'song') {
    if (xpOnce.has('song|' + S.loopName + S.pack)) return;
    xpOnce.add('song|' + S.loopName + S.pack);
  }
  const was = xpGet(),
    now = was + (XP_PTS[what] || 1),
    r0 = rankOf(was),
    r1 = rankOf(now);
  try {
    localStorage.setItem(XP_KEY, String(now));
  } catch (e) {
    quiet(e);
  }
  if (r1 !== r0) {
    sgtSay('PROMOTED! You are now ' + r1[1] + '! 🎖');
    try {
      toast('🎖 ' + r1[1]);
    } catch (e) {
      quiet(e);
    }
  } else sgtSay(rnd(XP_SAY[what] || ['Nice!']));
}

/* 4 RECORD SLEEVES: every saved groove gets its own cover, made from its name, pack colour, tempo and key (the same groove, the same sleeve) */
function sleeveSvg(x) {
  const s = (x && x.s) || {},
    nm = (x && x.name) || '',
    col = (typeof grooveCol === 'function' && grooveCol(x)) || '#e9b949';
  let h = 2166136261;
  for (const ch of nm + (s.bpm || '') + (s.key || '')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const R = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) / 4294967296),
    pal = ['#e4572e', '#f3a712', '#e8c547', '#2fa89a', '#a297e0', '#e889a8', '#f3e6d0'],
    c2 = pal[Math.floor(R() * pal.length)],
    c3 = pal[Math.floor(R() * pal.length)],
    bg = ['#261a1f', '#1d2333', '#2b1630', '#14241f'][Math.floor(R() * 4)],
    kind = Math.floor(R() * 5);
  let g = '';
  if (kind === 0)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        b = a + Math.PI / 12;
      g += `<path d="M20 40L${20 + 60 * Math.cos(a)} ${40 + 60 * Math.sin(a)}L${20 + 60 * Math.cos(b)} ${40 + 60 * Math.sin(b)}Z" fill="${i % 2 ? col : c2}"/>`;
    }
  else if (kind === 1) for (let r = 34; r > 2; r -= 6) g += `<circle cx="20" cy="20" r="${r}" fill="none" stroke="${r % 12 ? col : c2}" stroke-width="3"/>`;
  else if (kind === 2) for (let i = 0; i < 6; i++) g += `<rect x="0" y="${i * 7}" width="40" height="3.5" fill="${[col, c2, c3][i % 3]}"/>`;
  else if (kind === 3) for (let i = -40; i < 40; i += 8) g += `<path d="M${i} 40L${i + 40} 0" stroke="${(i / 8) % 2 ? col : c3}" stroke-width="4"/>`;
  else for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g += `<circle cx="${5 + i * 10}" cy="${5 + j * 10}" r="${1.5 + R() * 3}" fill="${(i + j) % 2 ? col : c2}"/>`;
  return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect width="40" height="40" fill="${bg}"/>${g}<circle cx="${28 + R() * 6}" cy="${28 + R() * 6}" r="9" fill="#111"/><circle cx="${31}" cy="${31}" r="2.4" fill="${c3}"/></svg>`;
}

/* 5 🎬 CLIP: 20 seconds of your groove as a video to share: the disco ball spins, Sgt. Groove dances on the beat, the music shows as bars.
   Made live (the groove plays while it records), saved as mp4 where the phone can, else webm */
let clipRun = null;
function clipSheet() {
  ensureAudio();
  sheet(b => {
    const st = el('p', '', 'Your groove plays for 20 seconds while I film it. Ready?'),
      big = el('div', 'singbig', '🎬'),
      out = el('div', 'clipout'),
      go = btn('🎬 MAKE A CLIP', () => clipMake(st, big, out, go), 'gold');
    b.append(el('h2', '', 'SHOW IT OFF'), big, st, out, row(go, btn('CLOSE', () => (clipRun ? clipRun.stop() : closeSheet()))));
  });
}
async function clipMake(st, big, out, go) {
  if (clipRun) return;
  if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
    st.textContent = 'This browser cannot make videos. ☰ MENU › EXPORT makes the audio file.';
    return;
  }
  go.hidden = true;
  const W = 540,
    H = 960,
    cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d'),
    dest = ctx.createMediaStreamDestination(),
    an = ctx.createAnalyser();
  an.fftSize = 128;
  M.out.connect(dest);
  M.out.connect(an);
  const stream = new MediaStream([...cv.captureStream(30).getVideoTracks(), ...dest.stream.getAudioTracks()]),
    mime = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(
      m => MediaRecorder.isTypeSupported(m)
    ),
    rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 2500000 } : {}),
    chunks = [],
    LEN = 20,
    name = (S.loopName || 'MY GROOVE').toUpperCase().slice(0, 22),
    col = (S.pack && typeof grooveCol === 'function' && grooveCol({ s: { pack: S.pack } })) || '#e9b949',
    fq = new Uint8Array(an.frequencyBinCount);
  rec.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
  if (!S.playing) start();
  const t0 = ctx.currentTime;
  let raf = 0,
    done = false;
  const frame = () => {
    if (done) return;
    const now = ctx.currentTime - t0,
      beat = (now * S.bpm) / 60,
      ph = beat % 1,
      bounce = Math.exp(-ph * 6);
    an.getByteFrequencyData(fq);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#2b1630');
    gr.addColorStop(1, '#120a0d');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    /* light beams from the ball */
    g.save();
    g.translate(W / 2, 250);
    for (let i = 0; i < 10; i++) {
      g.rotate(Math.PI / 5 + now * 0.05);
      g.fillStyle = `hsla(${(i * 47 + now * 40) % 360},90%,65%,${0.06 + 0.08 * bounce})`;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-30, 900);
      g.lineTo(30, 900);
      g.fill();
    }
    g.restore();
    /* the disco ball */
    const R = 120;
    g.save();
    g.beginPath();
    g.arc(W / 2, 250, R, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = '#9aa0a8';
    g.fillRect(W / 2 - R, 250 - R, 2 * R, 2 * R);
    for (let y = -R; y < R; y += 16)
      for (let x = -R - 16; x < R + 16; x += 16) {
        const xo = x + ((now * 30) % 16),
          v = Math.sin(xo * 0.07 + y * 0.11 + now * 3) * 0.5 + 0.5;
        g.fillStyle = `hsl(${(xo + y + now * 60) % 360},${20 + 60 * v}%,${45 + 45 * v}%)`;
        g.fillRect(W / 2 + xo, 250 + y, 14, 14);
      }
    g.restore();
    g.fillStyle = '#666';
    g.fillRect(W / 2 - 2, 0, 4, 130);
    /* Sgt. Groove dances */
    const sg = $('#sgt');
    if (sg) {
      const s = 230 + 30 * bounce;
      g.save();
      g.translate(W / 2, 600 - 40 * bounce);
      g.rotate(Math.sin(beat * Math.PI) * 0.12);
      g.drawImage(sg, -s / 2, -s / 2, s, s);
      g.restore();
    }
    /* the music as bars */
    const n = 24,
      bw = W / n;
    for (let i = 0; i < n; i++) {
      const v = fq[Math.floor((i / n) * fq.length * 0.8)] / 255;
      g.fillStyle = i % 2 ? col : '#f3e6d0';
      g.fillRect(i * bw + 2, H - 60 - v * 160, bw - 4, v * 160);
    }
    g.fillStyle = '#e9b949';
    g.font = 'bold 52px sans-serif';
    g.textAlign = 'center';
    g.fillText(name, W / 2, 800);
    g.fillStyle = '#f3e6d0';
    g.font = '24px sans-serif';
    g.fillText(S.bpm + ' BPM · ' + keyLabel() + ' · ' + rankOf(xpGet())[1], W / 2, 840);
    g.font = 'bold 22px sans-serif';
    g.fillStyle = 'rgba(243,230,208,.6)';
    g.fillText('made with DISCO DASCO', W / 2, H - 20);
    big.textContent = Math.max(0, Math.ceil(LEN - now)) + '';
    if (now >= LEN) return clipRun.stop(true);
    raf = requestAnimationFrame(frame);
  };
  clipRun = {
    stop(keep) {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      rec.onstop = () => {
        try {
          M.out.disconnect(dest);
          M.out.disconnect(an);
        } catch (e) {
          quiet(e);
        }
        clipRun = null;
        go.hidden = false;
        if (!keep || !chunks.length) {
          big.textContent = '🎬';
          st.textContent = 'Stopped. Tap MAKE A CLIP to try again.';
          return;
        }
        const type = (mime || 'video/webm').split(';')[0],
          ext = type.includes('mp4') ? 'mp4' : 'webm',
          blob = new Blob(chunks, { type }),
          file = new File([blob], name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.' + ext, { type }),
          url = URL.createObjectURL(blob),
          v = el('video');
        v.src = url;
        v.controls = true;
        v.playsInline = true;
        out.textContent = '';
        out.append(v);
        big.textContent = '✨';
        st.textContent = 'Your clip! Share it, or save it.';
        const sh = btn('📤 SHARE', async () => {
            try {
              if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: name });
              else throw 0;
            } catch (e) {
              sv.click();
            }
          }, 'gold'),
          sv = btn('💾 SAVE', () => {
            const a = el('a');
            a.href = url;
            a.download = file.name;
            a.click();
          });
        out.append(row(sh, sv));
        sgtSay('Look at you! Ready for the world. 🕺');
      };
      try {
        rec.stop();
      } catch (e) {
        quiet(e);
      }
    }
  };
  rec.start(250);
  st.textContent = 'Filming... the groove plays. CLOSE stops.';
  frame();
}

/* v1.454 THE START SCREEN: the app opens (and NEW GROOVE starts) on two ways in.
   🎤 HUM IT: the countdown and your hum straight away; your hum sets the key, the scale and the bassline, then the band walks in around it
   (drums, chords and guitar, hook and strings, dealt to fit). 🃏 CLASSIC: the card-by-card steps, starting on DRUMS (tempo and key are on the
   tempo button at the top). Not shown to the test browser (navigator.webdriver), unless the address ends in #start */
const HUM_IN = [['bass'], ['drums', 'perc'], ['keys', 'chank'], ['lead', 'hstr']],
  HUM_CALL = {
    bass: 'Your bassline!',
    drums: 'Drums, lock in with it!',
    keys: 'Chords and guitar!',
    lead: 'And the hook! Your band, your line!'
  };
/* v1.460 Wim: humming set aside for now: no start screen (CLASSIC is the only way in), no DUM IT card. HUM_ON brings both back */
const HUM_ON = false;
function startScreen(again) {
  if (!HUM_ON && !/start/.test(location.hash)) return;
  if (navigator.webdriver && !/start/.test(location.hash)) return;
  const st = $('#start');
  if (!st) return;
  st.hidden = false;
  if (again) closeSheet();
}
function startPick(k) {
  $('#start').hidden = true;
  ensureAudio();
  if (k === 'classic') {
    goStep(WALK.indexOf('drums'));
    sgtSay('Classic! Pick a beat, recruit. Tempo and key: the button at the top.');
    return;
  }
  goStep(WALK.indexOf('bass'));
  humSheet('bass', { fresh: true });
}
/* after the first hum: deal the rest of the band to fit your bassline, then let it walk in, bass first */
function humBand() {
  walkInDone = true;
  const st0 = S.walk.step;
  S.walk.step = WALK.length - 1;
  try {
    ['drums', 'perc', 'keys', 'chank', 'lead', 'hstr'].forEach(p => {
      try {
        if (!S.walk.cur[p]) applyCard(dealFit(p)[0]);
      } catch (e) {
        quiet(e);
      }
    });
  } finally {
    S.walk.step = st0;
  }
  S.walkIn = { n: 0, order: HUM_IN, calls: HUM_CALL };
  if (S.playing) stop();
  start();
}
