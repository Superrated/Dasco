#!/usr/bin/env python3
"""Listening tests in chat — prototype renderer.

Renders TODAY listening items (src/js/48b-tonight.js) to real A/B audio
files, headless, using the app's own offline renderer:

  for each item id, for each side k:
    TN.side=k; TN.lineIx=<n>; TN.cur=null; tnSetup(x); tnApply(x,k)
    R = await exportFast('devloop')          # 8 bars, 48 kHz / 24-bit WAV
    wav = R.taps[0][1].file('mix.wav')       # the mix tap, as in devWavSheet()

Usage:
  PYTHONPATH=$HOME/.local/lib/python3.12/site-packages \
    python3 render.py [item-id ...] [--lineix N] [--out DIR]

Default item: brass-fix. Output: out/<id>-<sideIx>-<SIDE LABEL>.wav + .mp3.
Loops are ALWAYS 8 bars with the full 4-bar lead-in (Wim's ruling,
2026-12-13: no 4-bar quick mode for listening tests — the second turn,
where bar-8 answers and flourishes land, is part of the judgement).
The tree copy's __DD_BARS / __DD_PRE window globals are never set here.
Known scope limits: song-section items (levels-peak-b, fills-one-roll)
need a song-window render, not devloop — they are refused up front.
'lines' items render at lineIx 0 unless --lineix is passed.
"""
import asyncio, base64, functools, http.server, os, re, socketserver
import subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
TREE = os.environ.get('DD_TREE') or os.path.join(HERE, 'tree')  # DD_TREE: a built repo root (python3 build.py)
ARGS = ['--autoplay-policy=no-user-gesture-required']
SONG_SECTION_KINDS = {'levels', 'fills21'}
RENDER_TIMEOUT = 600  # seconds per side; offline render of 12 bars of audio

SIDE_JS = '''async (a) => {
  const x = TODAY.find(y => y.id === a.id);
  if (!x) throw new Error('no TODAY item ' + a.id);
  if (a.k >= x.sides.length) throw new Error(a.id + ' has no side ' + a.k);
  TN.side = a.k; TN.lineIx = a.lineIx; TN.cur = null;
  tnSetup(x); tnApply(x, a.k);
  const label = tnSide(x, a.k);
  const patJson = JSON.stringify(PL.map(q => S.players[q].pat));
  let h = 5381; for (let i = 0; i < patJson.length; i++) h = ((h * 33) ^ patJson.charCodeAt(i)) >>> 0;
  const meta = { bpm: S.bpm, pack: S.pack, key: S.key, patHash: h.toString(16),
    leadN: (S.players.lead.pat || []).filter(Boolean).length,
    bassN: (S.players.bass.pat || []).filter(Boolean).length,
    hstrN: (S.players.hstr.pat || []).filter(Boolean).length };
  delete window.__DD_BARS; delete window.__DD_PRE; /* 8 bars / pre 4, always */
  const R = await exportFast('devloop');
  if (!R || !R.taps || !R.taps[0]) throw new Error('exportFast returned no taps for ' + a.id);
  const f = R.taps[0][1].file('mix.wav');
  const buf = new Uint8Array(await f.blob.arrayBuffer());
  let b64 = ''; const CH = 49152; /* multiple of 3: no mid-stream b64 padding */
  for (let i = 0; i < buf.length; i += CH)
    b64 += btoa(String.fromCharCode.apply(null, buf.subarray(i, i + CH)));
  tnResetAB(); TN.cur = null;
  return { label, size: f.size, crc: f.crc, len: R.len, b64, meta };
}'''

ITEMS_JS = '''() => TODAY.map(x => ({ id: x.id, kind: x.kind, nSides: x.sides.length,
  labels: x.sides.map((_, k) => tnSide(x, k)) }))'''


def sanitize(label):
    return re.sub(r'[^A-Za-z0-9]+', '-', label).strip('-')


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=TREE)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'


async def run(ids, lineix, outdir):
    from playwright.async_api import async_playwright
    srv, url = serve()
    os.makedirs(outdir, exist_ok=True)
    results = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=ARGS)
            pg = await b.new_page(viewport={'width': 390, 'height': 844})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e) + ' @ ' + (e.stack or '')[:400]))
            await pg.goto(url)
            await pg.evaluate('localStorage.clear()')
            await pg.reload()
            await pg.wait_for_timeout(600)
            # TN is set directly, NOT via todaySheet(): while a REVIEW/TODAY
            # sheet is open, revBlocksStart() blocks start() ("one owner of
            # the sound") and exportFast would render an idle, noteless graph.
            # This mirrors the app's own dub-growl devloop test in tests/run.py.
            await pg.evaluate('''async () => { ensureAudio();
              TN = { i: 0, side: 0, lineIx: 0, cur: null, say: '' }; }''')
            await pg.wait_for_timeout(200)
            items = {x['id']: x for x in await pg.evaluate(ITEMS_JS)}
            for iid in ids:
                if iid not in items:
                    raise SystemExit(f'FAIL: no TODAY item with id {iid!r} '
                                     f'(have: {", ".join(items)})')
                it = items[iid]
                if it['kind'] in SONG_SECTION_KINDS:
                    raise SystemExit(f"FAIL: {iid} is a song-section item (kind "
                                     f"{it['kind']}) — out of scope for the devloop "
                                     f"prototype, it needs a song-window render")
                for k in range(it['nSides']):
                    t0 = time.time()
                    r = await asyncio.wait_for(
                        pg.evaluate(SIDE_JS, {'id': iid, 'k': k, 'lineIx': lineix}),
                        RENDER_TIMEOUT)
                    dt = time.time() - t0
                    name = f"{iid}-{k}-{sanitize(r['label'])}"
                    wav = os.path.join(outdir, name + '.wav')
                    with open(wav, 'wb') as fh:
                        fh.write(base64.b64decode(r['b64']))
                    if os.path.getsize(wav) != r['size']:
                        raise SystemExit(f'FAIL: {wav} size mismatch '
                                         f"({os.path.getsize(wav)} != {r['size']})")
                    vd = subprocess.run(['ffmpeg', '-i', wav, '-af', 'volumedetect',
                                         '-f', 'null', '-'],
                                        capture_output=True, text=True)
                    mv = re.search(r'mean_volume:\s*(-[\d.]+) dB', vd.stderr)
                    mean_db = float(mv.group(1)) if mv else -999.0
                    if mean_db < -50:
                        raise SystemExit(f'FAIL: {wav} is effectively silent '
                                         f'(mean {mean_db} dB) — the render '
                                         f'captured no music')
                    mp3 = os.path.join(outdir, name + '.mp3')
                    cp = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error',
                                         '-i', wav, '-codec:a', 'libmp3lame',
                                         '-b:a', '192k', mp3],
                                        capture_output=True, text=True)
                    if cp.returncode != 0:
                        raise SystemExit(f'FAIL: ffmpeg mp3 for {wav}: {cp.stderr}')
                    print(f"  ok  {name}.wav  {r['size']} bytes  crc {r['crc']:08x}  "
                          f"len {r['len']:.2f}s  bpm {r['meta']['bpm']}  "
                          f"patHash {r['meta']['patHash']}  ({dt:.1f}s)")
                    results.append({'id': iid, 'k': k, 'label': r['label'],
                                    'wav': wav, 'mp3': mp3, 'size': r['size'],
                                    'crc': r['crc'], 'len': r['len'],
                                    'meta': r['meta'], 'secs': dt})
            await b.close()
            if errs:
                raise SystemExit('FAIL: page errors:\n' + '\n'.join(errs[:5]))
    finally:
        srv.shutdown()
    return results


def main(argv):
    lineix, outdir, ids = 0, os.path.join(HERE, 'out'), []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--lineix':
            i += 1; lineix = int(argv[i])
        elif a == '--out':
            i += 1; outdir = argv[i]
        elif a in ('--bars', '--pre'):
            raise SystemExit(f'FAIL: {a} is gone — listening-test loops are '
                             f'always 8 bars with the full lead-in (Wim, 2026-12-13)')
        else:
            ids.append(a)
        i += 1
    if not ids:
        ids = ['brass-fix']
    print(f'rendering {len(ids)} item(s): {", ".join(ids)} (lineIx {lineix}, bars 8, pre 4)')
    res = asyncio.run(run(ids, lineix, outdir))
    print(f'{len(res)} side(s) rendered into {outdir}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
