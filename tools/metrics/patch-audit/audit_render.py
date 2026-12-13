#!/usr/bin/env python3
"""Patch audit renderer — Disco Dasco, 2026-12-13.

Renders EVERY sound patch solo, playing one fixed dealt groove phrase per
family, via the app's own offline renderer (exportFast('devloop')), headless.
Method follows ~/workspace/dasco-chat-listen/render.py (proven pattern):
  - TN is set directly; NO sheet is ever opened (revBlocksStart trap).
  - The groove is dealt ONCE (revDeal, fixed seed/pack) and snapshotted;
    per patch the snapshot is restored, only that part's sound is swapped,
    all other parts are muted, and the mix tap is extracted.
  - Audit renders are 4 bars + 2 bars lead-in via the tree copy's
    __DD_BARS/__DD_PRE globals (listening-test loops stay 8/4 elsewhere;
    this is measurement, not a listening test).

Usage:
  PYTHONPATH=$HOME/.local/lib/python3.12/site-packages \
    python3 audit_render.py [--parts bass,lead] [--only id1,id2] [--out DIR]
Output: renders/<part>__<id>.wav + renders/manifest.json
"""
import asyncio, base64, functools, http.server, json, os, re
import subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
TREE = os.path.join(HERE, 'tree')
ARGS = ['--autoplay-policy=no-user-gesture-required']
RENDER_TIMEOUT = 300

DEAL_JS = '''(a) => { ensureAudio();
  revDeal(a.seed, PACK_BY[a.pack]);
  const snap = snapshot();
  const parts = {};
  PL.forEach(p => { const pl = S.players[p];
    parts[p] = { n: (pl.pat || []).filter(Boolean).length,
      spec: pl.spec ? JSON.stringify(pl.spec).slice(0, 200) : null }; });
  return { snap, meta: { bpm: S.bpm, key: S.key, pack: S.pack,
    sounds: Object.fromEntries(PL.map(p => [p, sndId(p)])), parts } };
}'''

SOUNDS_JS = '''() => Object.fromEntries(Object.entries(SOUNDS).map(([p, v]) => [p, v.map(x => x[0])]))'''

PATCH_JS = '''async (a) => {
  grooveApply({ s: a.snap, name: 'audit' });
  if (a.part === 'drums') { S.kit = a.id; if (ctx) kit(); }
  else if (a.part === 'perc') S.percSnd = a.id;
  else if (a.part === 'bass') S.bassTone = a.id;
  else if (a.part === 'chank') S.gtrSnd = a.id;
  else if (a.part === 'keys') S.keysSound = a.id;
  else if (a.part === 'lead') S.hookTone = a.id;
  else if (a.part === 'hstr') S.strSnd = a.id;
  applySounds();
  PL.forEach(p => { S.players[p].mute = p !== a.part; });
  const got = sndId(a.part);
  const patJson = JSON.stringify(S.players[a.part].pat);
  let h = 5381; for (let i = 0; i < patJson.length; i++) h = ((h * 33) ^ patJson.charCodeAt(i)) >>> 0;
  window.__DD_BARS = 4; window.__DD_PRE = 2;
  const R = await exportFast('devloop');
  if (!R || !R.taps || !R.taps[0]) throw new Error('exportFast returned no taps for ' + a.part + '/' + a.id);
  const f = R.taps[0][1].file('mix.wav');
  const buf = new Uint8Array(await f.blob.arrayBuffer());
  let b64 = ''; const CH = 49152;
  for (let i = 0; i < buf.length; i += CH)
    b64 += btoa(String.fromCharCode.apply(null, buf.subarray(i, i + CH)));
  return { got, size: f.size, crc: f.crc, len: R.len, patHash: h.toString(16), b64 };
}'''


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=TREE)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'


import socketserver


async def run(parts_filter, only, outdir, seed=777, pack='rink', suffix=''):
    from playwright.async_api import async_playwright
    srv, url = serve()
    os.makedirs(outdir, exist_ok=True)
    manifest = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=ARGS)
            pg = await b.new_page(viewport={'width': 390, 'height': 844})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e) + ' @ ' + (e.stack or '')[:300]))
            await pg.goto(url)
            await pg.evaluate('localStorage.clear()')
            await pg.reload()
            await pg.wait_for_timeout(600)
            await pg.evaluate('''async () => { ensureAudio();
              TN = { i: 0, side: 0, lineIx: 0, cur: null, say: '' }; }''')
            await pg.wait_for_timeout(200)
            deal = await pg.evaluate(DEAL_JS, {'seed': seed, 'pack': pack})
            snap, meta = deal['snap'], deal['meta']
            print('dealt groove:', json.dumps(meta, indent=1)[:1200], flush=True)
            sounds = await pg.evaluate(SOUNDS_JS)
            jobs = []
            for part in ['drums', 'perc', 'bass', 'chank', 'keys', 'lead', 'hstr']:
                if parts_filter and part not in parts_filter:
                    continue
                for pid in sounds[part]:
                    if only and pid not in only:
                        continue
                    jobs.append((part, pid))
            print(f'{len(jobs)} patch renders queued', flush=True)
            for i, (part, pid) in enumerate(jobs):
                t0 = time.time()
                r = await asyncio.wait_for(
                    pg.evaluate(PATCH_JS, {'snap': snap, 'part': part, 'id': pid}),
                    RENDER_TIMEOUT)
                dt = time.time() - t0
                wav = os.path.join(outdir, f'{part}__{pid}{suffix}.wav')
                with open(wav, 'wb') as fh:
                    fh.write(base64.b64decode(r['b64']))
                ok_size = os.path.getsize(wav) == r['size']
                vd = subprocess.run(['ffmpeg', '-i', wav, '-af', 'volumedetect',
                                     '-f', 'null', '-'], capture_output=True, text=True)
                mv = re.search(r'mean_volume:\s*(-[\d.]+) dB', vd.stderr)
                mean_db = float(mv.group(1)) if mv else -999.0
                row = {'part': part, 'id': pid, 'wav': wav, 'size': r['size'],
                       'crc': r['crc'], 'len': r['len'], 'patHash': r['patHash'],
                       'sndIdGot': r['got'], 'meanDb': mean_db, 'secs': round(dt, 1),
                       'sizeOk': ok_size}
                manifest.append(row)
                print(f"  [{i+1}/{len(jobs)}] {part}/{pid}  mean {mean_db:.1f} dB  "
                      f"got={r['got']}  pat {r['patHash']}  ({dt:.1f}s)", flush=True)
                with open(os.path.join(outdir, f'manifest{suffix}.json'), 'w') as fh:
                    json.dump({'groove': meta, 'seed': seed, 'pack': pack,
                               'renders': manifest}, fh, indent=1)
            await b.close()
            if errs:
                print('PAGE ERRORS:\n' + '\n'.join(errs[:5]), flush=True)
    finally:
        srv.shutdown()
    return manifest


def main(argv):
    parts_filter, only, outdir = None, None, os.path.join(HERE, 'renders')
    seed, pack, suffix = 777, 'rink', ''
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == '--parts':
            i += 1; parts_filter = set(argv[i].split(','))
        elif a == '--only':
            i += 1; only = set(argv[i].split(','))
        elif a == '--out':
            i += 1; outdir = argv[i]
        elif a == '--seed':
            i += 1; seed = int(argv[i])
        elif a == '--pack':
            i += 1; pack = argv[i]
        elif a == '--suffix':
            i += 1; suffix = argv[i]
        i += 1
    res = asyncio.run(run(parts_filter, only, outdir, seed, pack, suffix))
    print(f'{len(res)} renders done')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
