#!/usr/bin/env python3
"""RELEASE TEST, part 1: fifty grooves as a random user gets them (Wim, 2026-12-31).

Deals N grooves the way somebody new does: a Sound World (all four the STYLE step offers, plus dark HOUSE), one of that
world's packs, and on every layer a random card of the dealt ones. Nothing is picked by hand and nothing is filtered, so
what comes out is what the app gives. Each groove is frozen (snapshot) and rendered with the app's own offline engine
(exportFast('devloop'): 8 bars after a 4-bar lead-in) to WAV and MP3.

  python3 build.py
  python3 tools/release-test/fifty.py --out DIR [--n=50] [--seed0=20261231] [--only=3,7]
  python3 tools/release-test/fifty.py --out DIR --from=tools/release-test/data/fifty-2026-12-31.json [--only=3,7]
      (render the frozen grooves again instead of dealing: the same notes, for a chat that no longer has the MP3s)

Writes DIR/NN-world-pack.mp3 (+ .wav) and DIR/fifty.json: per groove the seed, world, pack, tempo, key, scale, the card
and the sound on every layer, and the snapshot (so a groove can be loaded again for a fix or for the song test, joins.py).
Seeds are fixed, but a groove only comes out the same while the dealer is unchanged: keep fifty.json, do not re-deal.
The MP3s go to Wim in the chat, one at a time; his words go in docs/listening/.
"""
import asyncio, base64, functools, http.server, json, os, re, socketserver, subprocess, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = ['--autoplay-policy=no-user-gesture-required']
# the turn of the worlds: eleven of each world of the STYLE step and six dark in fifty
TURN = ['live', 'boogie', 'italo', 'french', 'live', 'boogie', 'italo', 'french', 'dark']

DEAL_JS = '''async (a) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  ensureAudio(); await w(150);
  const R0 = Math.random; let sd0 = a.seed;
  Math.random = () => (sd0 = (sd0 * 16807) % 2147483647) / 2147483647;
  const titles = {}, sounds = {}, errs = [];
  let snap = null;
  if (a.row) {
    grooveApply({ s: a.row.s, name: 'release test' }); await w(700); if (S.playing) stop();
    S.mode = 'walk'; S.walk.step = WALK.length - 1; /* a loaded groove opens on the first step, where nothing plays yet */
    const R = await exportFast('devloop');
    if (!R || !R.taps || !R.taps[0]) throw new Error('no render');
    const f = R.taps[0][1].file('mix.wav'), buf = new Uint8Array(await f.blob.arrayBuffer());
    let b64 = ''; const CH = 49152;
    for (let i = 0; i < buf.length; i += CH) b64 += btoa(String.fromCharCode.apply(null, buf.subarray(i, i + CH)));
    const { s, file, secs, meanDb, pageErrs, n, ...meta } = a.row;
    return { meta, snap: s, size: f.size, len: R.len, b64 };
  }
  try {
    if (S.playing) stop();
    newLoop(false);
    const dark = a.w === 'dark', wid = dark ? 'french' : a.w, st = STYLES.find(x => x.w === wid);
    if (dark) styleApply({ p: 'style', w: 'french' }, true); else pickStyleGo({ w: wid }, false);
    if (S.playing) stop();
    if (!dark && st.packs && st.packs.length > 1) {
      try { setPack(st.packs[Math.floor(Math.random() * st.packs.length)]); } catch (e) { errs.push('pack ' + e.message); }
    }
    for (const q of ['drums', 'keys', 'bass', 'chank', 'perc', 'lead', 'hstr']) {
      if (dark && q === 'chank') { titles[q] = 'none'; continue; }
      try {
        S.walk.step = WALK.indexOf(q);
        const D = dealPass(q).filter(c => !c.mine), c = D[Math.floor(Math.random() * D.length)] || D[0];
        if (!c) { titles[q] = 'none'; continue; }
        applyCard(c); titles[q] = c.title || c.name || '?';
      } catch (e) { errs.push(q + ' ' + e.message); titles[q] = 'ERR'; }
    }
    S.walk.step = WALK.length - 1;
    try { buildChordTrack(); } catch (e) { errs.push('chords ' + e.message); }
    for (const q of PL) {
      try { const id = sndId(q), row = (SOUNDS[q] || []).find(x => x[0] === id); sounds[q] = row ? row[1] : String(id); }
      catch (e) { sounds[q] = '?'; }
      if (S.players[q] && S.players[q].mute) sounds[q] = '(silent)';
    }
    snap = snapshot();
  } finally { Math.random = R0; }
  const meta = { seed: a.seed, world: a.w === 'dark' ? 'dark house' : S.world || a.w, pack: S.pack, bpm: S.bpm, key: S.key,
    keyName: (typeof nnFor === 'function' ? nnFor(S.key, S.key, S.scale) : '') + ' ' + SCALES[S.scale].n.toLowerCase(),
    scale: S.scale, version: VERSION, titles, sounds, errs };
  const R = await exportFast('devloop');
  if (!R || !R.taps || !R.taps[0]) throw new Error('no render');
  const f = R.taps[0][1].file('mix.wav'), buf = new Uint8Array(await f.blob.arrayBuffer());
  let b64 = ''; const CH = 49152;
  for (let i = 0; i < buf.length; i += CH) b64 += btoa(String.fromCharCode.apply(null, buf.subarray(i, i + CH)));
  return { meta, snap, size: f.size, len: R.len, b64 };
}'''


def serve(tree):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=tree))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'


def loud(path):
    r = subprocess.run(['ffmpeg', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'mean_volume:\s*(-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else -999.0


async def run(n, seed0, out, only, src=None):
    from playwright.async_api import async_playwright
    srv, url = serve(ROOT)
    os.makedirs(out, exist_ok=True)
    book = os.path.join(out, 'fifty.json')
    rows = json.load(open(book)) if os.path.exists(book) else []
    have = {r['n'] for r in rows}
    frozen = {r['n']: r for r in json.load(open(src))} if src else {}
    if src:
        n = max(frozen)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=ARGS)
            for i in range(1, n + 1):
                if (only and i not in only) or (not only and i in have):
                    continue
                w = TURN[(i - 1) % len(TURN)]
                # a new page per groove: nothing of the groove before leaks into the deal
                pg = await b.new_page(viewport={'width': 390, 'height': 844})
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.goto(url)
                await pg.evaluate('localStorage.clear()')
                await pg.reload()
                await pg.wait_for_timeout(600)
                t0 = time.time()
                try:
                    r = await asyncio.wait_for(pg.evaluate(DEAL_JS, {'seed': seed0 + i, 'w': w, 'row': frozen.get(i)}), 600)
                except Exception as e:
                    print(f'  FAIL {i:02d} {w}: {str(e)[:300]}', flush=True)
                    await pg.close()
                    continue
                await pg.close()
                m = r['meta']
                name = f"{i:02d}-{m['world'].replace(' ', '-')}-{m['pack']}"
                wav, mp3 = os.path.join(out, name + '.wav'), os.path.join(out, name + '.mp3')
                open(wav, 'wb').write(base64.b64decode(r['b64']))
                db = loud(wav)
                if db < -50:
                    print(f'  FAIL {name}: silent render ({db} dB)', flush=True)
                    continue
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '192k', mp3], check=True)
                row = {'n': i, 'file': name + '.mp3', **m, 'secs': round(r['len'], 2), 'meanDb': db, 'pageErrs': errs[:3], 's': r['snap']}
                rows = [x for x in rows if x['n'] != i] + [row]
                rows.sort(key=lambda x: x['n'])
                json.dump(rows, open(book, 'w'))
                print(f"  ok {name}  {m['bpm']} bpm  {m['keyName']}  {db:.1f} dB  ({time.time() - t0:.0f}s)"
                      + (f"  deal errors: {m['errs']}" if m['errs'] else '') + (f'  page errors: {errs[:1]}' if errs else ''), flush=True)
            await b.close()
    finally:
        srv.shutdown()
    return rows


def main(argv):
    arg = lambda k, d=None: next((a.split('=', 1)[1] for a in argv if a.startswith(f'--{k}=')), d)
    out = arg('out') or (argv[argv.index('--out') + 1] if '--out' in argv else os.path.join(ROOT, 'out-fifty'))
    only = [int(x) for x in arg('only', '').split(',') if x]
    rows = asyncio.run(run(int(arg('n', '50')), int(arg('seed0', '20261231')), out, only, arg('from')))
    print(f'{len(rows)} grooves in {out}')


if __name__ == '__main__':
    main(sys.argv[1:])
