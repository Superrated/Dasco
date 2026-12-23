/* ---------- v2.102 RADIO: sample a live station (Wim: "what about internet radio sampling?") ----------
   Pick a style, TUNE IN, listen, GRAB: the last half minute you heard goes through the same machine as a dug record (three loops, flip cards).
   The stations come from Radio Browser (a free community list, no key). A browser may only record a station that allows it, and that can only be found
   out by trying: three stations are tried at once, the first that really sounds wins, and the ones that fail are remembered and skipped.
   The station, the time and (when the station tells it) the song stay with the loop, to clear it later. */
const RADIO_STYLES = [
    ['DISCO', ['disco', 'italo disco'], '🪩'],
    ['FUNK', ['funk'], '🕺'],
    ['SOUL', ['soul', 'motown'], '🎤'],
    ['JAZZ', ['jazz', 'smooth jazz'], '🎷'],
    ['LATIN', ['salsa', 'latin'], '💃'],
    ['AFRO', ['afrobeat', 'african'], '🥁'],
    ['GOSPEL', ['gospel'], '⛪'],
    ['HOUSE', ['deep house', 'house'], '🏠'],
    ['LOUNGE', ['lounge', 'bossa nova'], '🍸']
  ],
  RADIO_HOSTS = ['de1', 'fi1', 'all'],
  RADIO_KEY = 'discodasco_radio',
  RADIO_KEEP = 32 /* seconds kept */,
  RADIO_MIN = 12 /* seconds before GRAB opens: less gives poor loops */;
let RADIO = null /* {st, el, src, sp, g, ring, w, n} the station that plays */,
  RADIO_BUSY = 0 /* a ticket: a newer tune-in or STOP makes an older one give up */,
  RADIO_WAIT = false,
  RADIO_LAST = null;
const RADIO_LIST = {};
const radioStyle = () => RADIO_STYLES[clamp(S.radioG || 0, 0, RADIO_STYLES.length - 1)],
  radioSecs = () => (RADIO ? Math.floor(Math.min(RADIO.n, RADIO.ring.length) / ctx.sampleRate) : 0),
  radioName = s => String(s || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/\s+/g, ' ').trim().slice(0, 32) || 'Radio',
  radioBad = () => lsGet(RADIO_KEY, []);
function radioMarkBad(id) {
  const a = radioBad().filter(x => x !== id);
  a.push(id);
  lsPut(RADIO_KEY, a.slice(-300));
}
async function radioApi(path) {
  let err;
  for (const h of RADIO_HOSTS)
    try {
      const r = await digTO(fetch('https://' + h + '.api.radio-browser.info/json/' + path), 9000);
      return await r.json();
    } catch (e) {
      err = e;
    }
  throw err;
}
/* the stations of a style: music only, a stream the browser can play, decent quality */
async function radioStations(style) {
  if (RADIO_LIST[style[0]]) return RADIO_LIST[style[0]];
  const seen = {},
    out = [];
  for (const tag of style[1]) {
    const A = await radioApi(
      'stations/search?tag=' + encodeURIComponent(tag) + '&limit=80&hidebroken=true&is_https=true&order=votes&reverse=true'
    );
    for (const x of A || []) {
      const url = x.url_resolved || x.url || '',
        key = radioName(x.name).toLowerCase().slice(0, 16);
      if (!/^(https|blob):/.test(url) || +x.hls || seen[key]) continue;
      if (x.codec && !/^(mp3|aac)/i.test(x.codec)) continue;
      if (+x.bitrate && +x.bitrate < 96) continue;
      if (/\b(talk|news|sports?|podcast|audiobook)\b/i.test(x.tags || '')) continue;
      seen[key] = 1;
      out.push({ id: x.stationuuid, name: radioName(x.name), url, home: x.homepage || '' });
    }
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length) RADIO_LIST[style[0]] = out;
  return out;
}
function radioDrop(r) {
  if (!r) return;
  try {
    if (r.sp) r.sp.onaudioprocess = null;
    for (const n of [r.src, r.sp, r.g]) if (n) n.disconnect();
    r.el.pause();
    r.el.removeAttribute('src');
    r.el.load();
  } catch (e) {
    quiet(e);
  }
}
/* one station: resolves when it really sounds (not only connects), rejects when it refuses, stays silent or takes too long */
function radioTry(st) {
  const el = new Audio(),
    r = { st, el, n: 0, w: 0, ring: new Float32Array(Math.round(ctx.sampleRate * RADIO_KEEP)) };
  el.crossOrigin = 'anonymous';
  el.preload = 'auto';
  r.src = ctx.createMediaElementSource(el);
  r.g = ctx.createGain();
  r.g.gain.value = 0;
  r.src.connect(r.g).connect(ctx.destination);
  r.sp = ctx.createScriptProcessor(8192, 2, 1);
  r.src.connect(r.sp);
  r.sp.connect(ctx.destination);
  const p = new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('silent')), 9000);
    el.onerror = () => {
      clearTimeout(t);
      no(new Error('refused'));
    };
    r.sp.onaudioprocess = e => {
      const a = e.inputBuffer.getChannelData(0),
        b = e.inputBuffer.getChannelData(1);
      let pk = 0;
      if (!r.n) {
        for (let i = 0; i < a.length; i += 8) pk = Math.max(pk, Math.abs(a[i]), Math.abs(b[i]));
        if (pk < 0.004) return;
        clearTimeout(t);
        ok(r);
      }
      if (el.paused || el.readyState < 3) return; /* a hiccup in the stream is not recorded as a hole */
      for (let i = 0; i < a.length; i++) {
        r.ring[r.w] = (a[i] + b[i]) * 0.5;
        r.w = (r.w + 1) % r.ring.length;
      }
      r.n += a.length;
    };
    el.src = st.url;
    const q = el.play();
    if (q && q.catch) q.catch(no);
  });
  return { r, p };
}
function radioStop() {
  RADIO_BUSY++;
  RADIO_WAIT = false;
  radioDrop(RADIO);
  RADIO = null;
}
/* tune in: `same` = the station we came from */
async function radioTune(redo, same) {
  ensureAudio();
  radioStop();
  if (S.playing) stop();
  const me = RADIO_BUSY,
    style = radioStyle();
  RADIO_WAIT = true;
  redo();
  let win = null,
    listed = true;
  try {
    const bad = radioBad(),
      all = (await radioStations(style)).filter(x => !bad.includes(x.id));
    let q = all.filter(x => !RADIO_LAST || x.id !== RADIO_LAST.id);
    /* the next in line first, so NEXT STATION walks through the list instead of coming back */
    const list = RADIO_LIST[style[0]] || [];
    if (same) q = [same, ...q];
    for (let k = 0; k < 5 && !win && q.length && me === RADIO_BUSY; k++) {
      const T = q.splice(0, same && !k ? 1 : 3).map(radioTry);
      T.forEach(t => t.p.catch(e => e && /refused|silent/.test(e.message) && navigator.onLine !== false && radioMarkBad(t.r.st.id)));
      win = await Promise.any(T.map(t => t.p)).catch(() => null);
      T.forEach(t => {
        if (t.r === win) return;
        t.p.catch(() => {});
        radioDrop(t.r);
        t.r.el.onerror = null;
      });
    }
    if (win) {
      const i = list.findIndex(x => x.id === win.st.id);
      if (i >= 0) list.push(...list.splice(i, 1));
    }
  } catch (e) {
    quiet(e);
    listed = false;
  }
  if (me !== RADIO_BUSY) return radioDrop(win);
  RADIO_WAIT = false;
  if (!win) {
    sgtSay(
      listed
        ? 'No ' + style[0].toLowerCase() + ' station let me in just now. Try again or pick another style.'
        : /claude/i.test(location.hostname)
          ? 'Radio is locked here: Claude blocks other websites inside artifacts. Use the phone app (superrated.github.io/Dasco).'
          : navigator.onLine === false
            ? 'No internet right now, so no radio.'
            : 'The station list did not answer. Try again in a moment.'
    );
    redo();
    return;
  }
  RADIO = win;
  RADIO_LAST = win.st;
  win.g.gain.setTargetAtTime(0.8, ctx.currentTime, 0.08);
  win.el.onerror = null;
  /* the list asks its users to count a listener */
  radioApi('url/' + encodeURIComponent(win.st.id)).catch(quiet);
  sgtSay('You are listening to ' + win.st.name + '. Hear something good? GRAB keeps the last half minute.');
  redo();
  radioWatch(win);
}
/* the counter on the button; the radio stops by itself when you leave the page or start the band */
function radioWatch(r) {
  const t = setInterval(() => {
    if (RADIO !== r) return clearInterval(t);
    const x = document.querySelector('#wknobs .rdgo');
    if (!x || !x.offsetParent || S.playing) {
      clearInterval(t);
      radioStop();
      return;
    }
    radioFace(x);
  }, 400);
}
function radioFace(x) {
  const n = radioSecs(),
    ok = n >= RADIO_MIN;
  x.classList.toggle('dim', !ok);
  x.querySelector('b').textContent = ok ? '✊ GRAB' : '📻 LISTENING…';
  x.querySelector('small').textContent = (ok ? 'the last ' + n + ' seconds of ' : 'grab in ' + (RADIO_MIN - n) + ' s · ') + RADIO.st.name;
}
/* the song that plays now, from the stream's own labels. Only some stations show them to a browser; no label is fine */
async function radioSong(url) {
  const ac = new AbortController(),
    t = setTimeout(() => ac.abort(), 7000);
  try {
    const r = await fetch(url, { headers: { 'Icy-MetaData': '1' }, signal: ac.signal }),
      gap = +r.headers.get('icy-metaint');
    if (!gap || gap > 200000) return '';
    const rd = r.body.getReader();
    let b = new Uint8Array(0);
    for (;;) {
      const { done, value } = await rd.read();
      if (done) return '';
      const c = new Uint8Array(b.length + value.length);
      c.set(b);
      c.set(value, b.length);
      b = c;
      if (b.length > gap && b.length >= gap + 1 + b[gap] * 16) return radioLabel(b.slice(gap + 1, gap + 1 + b[gap] * 16));
    }
  } catch (e) {
    return '';
  } finally {
    clearTimeout(t);
    ac.abort();
  }
}
const radioLabel = b => {
  const m = new TextDecoder().decode(b).match(/StreamTitle='(.*?)';/);
  return m ? m[1].trim().slice(0, 80) : '';
};
async function radioGrab(redo) {
  const r = RADIO;
  if (!r) return;
  if (radioSecs() < RADIO_MIN) return sgtSay('A little longer: I need ' + RADIO_MIN + ' seconds to find good loops.');
  const L = r.ring.length,
    n = Math.min(r.n, L),
    au = ctx.createBuffer(1, n, ctx.sampleRate),
    d = au.getChannelData(0),
    from = (r.w - n + L) % L;
  for (let i = 0; i < n; i++) d[i] = r.ring[(from + i) % L];
  const when = new Date(),
    p2 = v => String(v).padStart(2, '0'),
    credit = {
      radio: 1,
      artist: r.st.name,
      title: 'Live radio',
      when: when.getFullYear() + '-' + p2(when.getMonth() + 1) + '-' + p2(when.getDate()) + ' ' + p2(when.getHours()) + ':' + p2(when.getMinutes()),
      url: r.st.home || r.st.url
    },
    D = { buf: au, id: 'radio:' + when.getTime(), mine: 1, radio: r.st, title: r.st.name, genre: 'RADIO', credit };
  radioStop();
  S.digging = true;
  redo();
  try {
    await digJudge(D);
    await digShow(D, 'radio');
    S.smpView = 'play';
    if (!S.playing) start();
    saveSoon();
    radioSong(r.st.url).then(t => {
      if (!t) return;
      credit.title = t;
      if (SMP && SMP.credit === credit) smpStore();
      refreshWalk();
    });
  } catch (e) {
    quiet(e);
    sgtSay('That piece would not cut. Listen on and grab again.');
  } finally {
    S.digging = false;
    redo();
  }
}
/* the RADIO page of SAMPLE IT */
function radioPage(redo, rowOf, act) {
  const on = !!RADIO,
    st = radioStyle(),
    big = act('', () => (RADIO_WAIT || S.digging ? null : RADIO ? radioGrab(redo) : radioTune(redo)), 'kgo kbig kdig rdgo');
  big.append(
    el('b', '', S.digging ? 'CUTTING…' : RADIO_WAIT ? '📻 TUNING IN…' : '📻 TUNE IN'),
    el('small', '', RADIO_WAIT ? 'finding a station that lets us record' : S.digging ? 'finding the best loops' : 'to a live ' + st[0] + ' station')
  );
  if (on) radioFace(big);
  const g = el('div', 'cratewall');
  RADIO_STYLES.forEach(([n, , ic], i) => {
    const x = el('button', 'ksmp' + (st[0] === n ? ' on' : ''));
    x.append(el('i', '', ic), el('b', '', n));
    x.addEventListener('click', () => {
      const same = S.radioG === i;
      S.radioG = i;
      saveSoon();
      if ((RADIO || RADIO_WAIT) && !same) radioTune(redo);
      else redo();
    });
    g.append(x);
  });
  return [
    rowOf('digrow', big),
    g,
    ...(on || RADIO_WAIT
      ? [
          rowOf(
            'optrow',
            act('NEXT STATION ▸', () => radioTune(redo), 'kset'),
            act(
              '■ STOP RADIO',
              () => {
                radioStop();
                redo();
              },
              'kset'
            )
          )
        ]
      : [])
  ];
}
