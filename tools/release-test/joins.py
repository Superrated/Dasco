#!/usr/bin/env python3
"""RELEASE TEST, part 2: a song in a minute (Wim, 2026-12-31: "a way to quickly assess the song packs and song features").

A song goes wrong where a tile changes, not in the middle of one. For a frozen groove (fifty.json of fifty.py) in a song
pack this renders only the JOINS: the last two bars of a tile and the first two of the next (then a short fade), with the app's own clip
render (exportFast('clip'), the whole engine, tails included), one after the other in one MP3 with a short gap.

  python3 build.py
  python3 tools/release-test/joins.py FIFTY.json --grooves=1,19 [--packs=philly,rink | --packs=world] --out DIR
  python3 tools/release-test/joins.py FIFTY.json --grooves=1 --packs=world --check     # the plan check only, no sound

--packs=world (the default) takes every pack of the groove's own world; a groove keeps its notes, only the pack changes.
Writes DIR/gNN-pack-joins.mp3 and DIR/gNN-pack-joins.txt (which join starts where), and prints the plan check:
  inside  changes of the core band (who plays, groove A/B, hook on or off) inside a tile, with their bar (bar 5 = the halfway seam, where one may fall)
  never   a layer of the groove that plays in no tile of the song
  peak    whether the PEAK is the fullest tile of the song
"""
import asyncio, base64, functools, http.server, json, os, socketserver, subprocess, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARGS = ['--autoplay-policy=no-user-gesture-required']
GAP = 0.7  # seconds of silence between two joins

SONG_JS = '''async (a) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  ensureAudio(); await w(150);
  grooveApply({ s: a.snap, name: 'release test' }); await w(700);
  if (S.playing) stop();
  if (a.pack && a.pack !== S.pack) setPack(a.pack, false);
  S.mode = 'track'; try { buildBlocks(); } catch (e) { quiet(e); }
  const F = songOrder(), runs = songRuns(), names = runNames(runs), bar = (60 / S.bpm) * 4;
  /* who sounds, bar by bar, from the plan every tile plays from */
  const vis = {}, tiles = [];
  F.forEach(k => {
    const v = vis[k] || 0; vis[k] = v + 1;
    /* the core (parts, groove, hook) is what may change once per tile; the strings are a topping and count only for "never plays" */
    tiles.push(blockPlan(k, v).map(b => {
      const core = (b.parts || []).filter(p => !(p === 'bass' && b.bassOut)).concat(b.hook !== false ? ['lead'] : []).sort();
      return core.join(' ') + ' /' + (b.groove || '') + (b.strings !== false && b.strings !== null ? ' +hstr' : '');
    }));
  });
  const muted = PL.filter(q => S.players[q] && S.players[q].mute);
  const TAIL = 1.5;
  const out = { pack: S.pack, bpm: S.bpm, bar, F, runs, names, tiles, muted, ids: F.map(k => BLOCKS[k].id), clips: [] };
  if (a.check) return out;
  for (let j = 1; j < runs.length; j++) {
    const at = runs[j].at, clip = { pos: at - 1, pre: 6 * bar, len: 4 * bar + TAIL }; /* the clip's own 1.5 s fade-out falls after the two bars */
    const R = await exportFast('clip', clip);
    if (!R || !R.taps || !R.taps[0]) throw new Error('no clip for join ' + j);
    const f = R.taps[0][1].file('join.wav'), buf = new Uint8Array(await f.blob.arrayBuffer());
    let b64 = ''; const CH = 49152;
    for (let i = 0; i < buf.length; i += CH) b64 += btoa(String.fromCharCode.apply(null, buf.subarray(i, i + CH)));
    out.clips.push({ j, from: names[j - 1], to: names[j], b64 });
    S.mode = 'track';
  }
  return out;
}'''


def serve(tree):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=tree))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'


def check(r, layers):
    """the plan check: changes inside a tile, a layer that never plays, the PEAK the fullest tile"""
    inside, seen, full = [], set(), []
    for i, T in enumerate(r['tiles']):
        core = [bar.split(' +')[0] for bar in T]
        for b in range(1, len(T)):
            if core[b] != core[b - 1]:
                inside.append((i + 1, b + 1))
        for bar in T:
            seen.update(bar.split(' /')[0].split())
            if bar.endswith('+hstr'):
                seen.add('hstr')
        full.append(max(len(c.split(' /')[0].split()) for c in core))
    never = [q for q in layers if q not in seen]
    peaks = [i for i, k in enumerate(r['ids']) if k == 'peak']
    peak_ok = None if not peaks else max(full[i] for i in peaks) >= max(full)
    off_seam = [x for x in inside if x[1] != 5]
    return {'inside': inside, 'offSeam': off_seam, 'never': never, 'peakFullest': peak_ok, 'tiles': len(r['tiles'])}


def say(c):
    seam = len(c['inside']) - len(c['offSeam'])
    s = f"{c['tiles']} tiles; changes inside a tile: {len(c['inside'])} ({seam} on the halfway seam"
    s += (', off the seam at tile/bar ' + ' '.join(f'{t}/{b}' for t, b in c['offSeam'][:8]) + ')') if c['offSeam'] else ')'
    s += '; never plays: ' + (', '.join(c['never']) or 'nothing')
    s += '; PEAK the fullest: ' + ('no PEAK' if c['peakFullest'] is None else 'yes' if c['peakFullest'] else 'NO')
    return s


async def run(book, grooves, packs, out, only_check):
    from playwright.async_api import async_playwright
    rows = {r['n']: r for r in json.load(open(book))}
    srv, url = serve(ROOT)
    os.makedirs(out, exist_ok=True)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(args=ARGS)
            for n in grooves:
                g = rows[n]
                pg = await b.new_page(viewport={'width': 390, 'height': 844})
                await pg.goto(url); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(600)
                wid = 'french' if 'house' in g['world'] else g['world']
                mine = await pg.evaluate(
                    '(a) => a.dark ? DARK_PACKS.map(x => x.id) : (STYLES.find(x => x.w === a.w) || { packs: [] }).packs',
                    {'w': wid, 'dark': g['world'] == 'dark house'})
                await pg.close()
                todo = mine if packs == ['world'] else packs
                layers = [q for q, s in g['sounds'].items() if s != '(silent)']
                for pk in todo:
                    pg = await b.new_page(viewport={'width': 390, 'height': 844})
                    errs = []
                    pg.on('pageerror', lambda e: errs.append(str(e)))
                    await pg.goto(url); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(600)
                    t0 = time.time()
                    try:
                        r = await asyncio.wait_for(pg.evaluate(SONG_JS, {'snap': g['s'], 'pack': pk, 'check': only_check}), 1500)
                    except Exception as e:
                        print(f'  FAIL g{n:02d} {pk}: {str(e)[:300]}', flush=True)
                        await pg.close()
                        continue
                    await pg.close()
                    c = check(r, [q for q in layers if q not in r['muted']])
                    name = f'g{n:02d}-{pk}-joins'
                    print(f"g{n:02d} {g['world']} in {pk}: {say(c)}" + (f'  page errors: {errs[:1]}' if errs else ''), flush=True)
                    if only_check:
                        continue
                    wavs, legend, t = [], [], 0.0
                    for cl in r['clips']:
                        w = os.path.join(out, f"{name}-{cl['j']:02d}.wav")
                        open(w, 'wb').write(base64.b64decode(cl['b64']))
                        wavs.append(w)
                        legend.append(f"{int(t // 60)}:{int(t % 60):02d}  {cl['j']}. {cl['from']} > {cl['to']}")
                        t += 4 * r['bar'] + 1.5 + GAP
                    lst = os.path.join(out, name + '.lst')
                    sil = os.path.join(out, name + '-gap.wav')
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', str(GAP),
                                    '-c:a', 'pcm_s24le', sil], check=True)
                    with open(lst, 'w') as fh:
                        for w in wavs:
                            fh.write(f"file '{w}'\nfile '{sil}'\n")
                    mp3 = os.path.join(out, name + '.mp3')
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-codec:a', 'libmp3lame',
                                    '-b:a', '192k', mp3], check=True)
                    for w in wavs + [sil, lst]:
                        os.remove(w)
                    open(os.path.join(out, name + '.txt'), 'w').write(
                        f"Groove {n} ({g['world']}, {g['bpm']} bpm) in pack {pk}: each join is two bars before and two bars after the change.\n"
                        + '\n'.join(legend) + '\n\nPlan check: ' + say(c) + '\n')
                    print(f'  ok {name}.mp3  {len(wavs)} joins  {t:.0f} s  ({time.time() - t0:.0f}s to render)', flush=True)
            await b.close()
    finally:
        srv.shutdown()


def main(argv):
    arg = lambda k, d=None: next((a.split('=', 1)[1] for a in argv if a.startswith(f'--{k}=')), d)
    book = next((a for i, a in enumerate(argv) if not a.startswith('--') and (i == 0 or argv[i - 1] != '--out')), None)
    if not book:
        raise SystemExit(__doc__)
    out = arg('out') or (argv[argv.index('--out') + 1] if '--out' in argv else os.path.join(ROOT, 'out-joins'))
    asyncio.run(run(book, [int(x) for x in arg('grooves', '1').split(',')], arg('packs', 'world').split(','), out, '--check' in argv))


if __name__ == '__main__':
    main(sys.argv[1:])
