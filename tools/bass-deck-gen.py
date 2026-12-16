#!/usr/bin/env python3
"""Generate BASS_DECK (and BASS_STYLE_W) from the pre-collapse markers.

Run on a tree that still has BASS_TIER / BASS_N0 / BASS_N1: builds the app,
opens it headless, and evaluates the OLD deck logic live in the page —
bassDealLine's class for every style x line index (M = main deck, R = rest
pool, S = BASS_SKIP, never dealt) — plus seeded golden sequences for
bassDealLine and the old bassLinePick, so a refactor can prove afterwards
that the deal path is bit-for-bit unchanged and the pick path changed only
where intended.

  python3 tools/bass-deck-gen.py              print the two literals
  python3 tools/bass-deck-gen.py --dump f.json  also dump classes + goldens

Needs playwright (the test venv has it). The table this prints is checked
into src/js/22-pattern-libraries.js as data; this script is its provenance,
not a runtime step.
"""
import asyncio, functools, http.server, json, os, socketserver, subprocess, sys, threading
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

CLASSES_JS = '''()=>{
  const out = {};
  for (const st of Object.keys(BASS_LIB)) {
    const L = BASS_LIB[st].length, skip = BASS_SKIP[st] || [],
      t = BASS_TIER[st] || L, n0 = BASS_N0[st] || L,
      n1 = BASS_N1[st] != null ? BASS_N1[st] : null,
      nP = BASS_N0[st] || L, tp = BASS_TIER[st] || nP,
      deal = [], pick = [];
    for (let i = 0; i < L; i++) {
      deal.push(skip.includes(i) ? 'S' : (i < t || i >= n0 || (n1 != null && i >= n1)) ? 'M' : 'R');
      pick.push(i >= nP ? 'X' : i < tp ? 'A' : 'B');
    }
    out[st] = {L, tier: BASS_TIER[st] ?? null, n0: BASS_N0[st] ?? null,
               n1: BASS_N1[st] ?? null, skip, deal: deal.join(''), pick: pick.join('')};
  }
  return out}'''

GOLDENS_JS = '''()=>{
  const res = {deal: {}, pick: {}}, r0 = Math.random;
  const mk = seed => { let sd = seed; return () => (sd = (sd * 16807) % 2147483647) / 2147483647; };
  S.pack = null; S.world = 'live';
  for (const st of Object.keys(BASS_LIB)) {
    Math.random = mk(1234567);
    const d = []; for (let i = 0; i < 80; i++) d.push(bassDealLine(st));
    res.deal[st] = d;
    const rf = mk(7654321), p = [];
    for (let i = 0; i < 80; i++) p.push(bassLinePick(st, rf));
    res.pick[st] = p;
  }
  Math.random = r0;
  return res}'''


async def main():
    subprocess.run([sys.executable, os.path.join(ROOT, 'build.py')], check=True, stdout=subprocess.DEVNULL)
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(url)
        await pg.evaluate('localStorage.clear()')
        await pg.reload()
        await pg.wait_for_timeout(600)
        classes = await pg.evaluate(CLASSES_JS)
        goldens = await pg.evaluate(GOLDENS_JS)
        await b.close()
    srv.shutdown()
    if errs:
        raise SystemExit(f'page errors: {errs[:3]}')
    order = ['chic', 'funk', 'octave', 'italo', 'one', 'moog', 'offbeat', 'dub', 'evolve', 'after', 'bounce']
    styles = [s for s in order if s in classes] + [s for s in classes if s not in order]
    print('const BASS_DECK = {')
    for st in styles:
        print(f"  {st}: '{classes[st]['deal']}',")
    print('};')
    print('const BASS_STYLE_W = { ' + ', '.join(f"{st}: {classes[st]['tier']}" for st in styles) + ' };')
    if '--dump' in sys.argv:
        f = sys.argv[sys.argv.index('--dump') + 1]
        json.dump({'classes': classes, 'goldens': goldens}, open(f, 'w'), indent=1)
        print(f'dumped {f}', file=sys.stderr)


if __name__ == '__main__':
    asyncio.run(main())
