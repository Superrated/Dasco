#!/usr/bin/env python3
"""UI size / tap-target audit (UI audit Phase 4, 2026-12-21).

Builds the app, serves it like tests/run.py does, walks the screens the
2026-12-21 UI audit measured (walk steps + tweak pages, the sheets, the note
writers, the MIX board, SONG incl. MASTER, SAMPLE IT / DIG, the booth) at
390x844 and 360x640, and reports:

  - visible text rendered under 11 px (computed font-size of the element
    that directly holds the text)
  - visible tap targets (button / select / link / role=button) under 44 px
    in either dimension
  - page-level scrolling (the app rule: no screen scrolls)

Usage: python3 tools/ui-audit/audit.py [--shots DIR] [--only SUBSTR]
       [--sizes 390x844,360x640] [--json OUT]
Exit code 0 when no violation is found, 1 otherwise.
Needs: pip install playwright (+ a chromium; falls back to the newest
chrome-headless-shell under ~/.cache/ms-playwright).
"""
import asyncio, functools, glob, http.server, json, os, socketserver, subprocess, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

PRELUDE = """
const w = ms => new Promise(r => setTimeout(r, ms));
const clickText = (txt, sel) => {
  const els = [...document.querySelectorAll(sel || 'button, .wcard, [role=button]')]
    .filter(e => e.getClientRects().length);
  const el = els.find(e => e.textContent.replace(/\\s+/g, ' ').includes(txt));
  if (el) { el.click(); return true; }
  return false;
};
"""

MEASURE = """
() => {
  const vis = el => {
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden';
  };
  const desc = el => el.tagName.toLowerCase() +
    (el.id ? '#' + el.id : '') +
    (typeof el.className === 'string' && el.className ? '.' + el.className.trim().replace(/\\s+/g, '.') : '');
  const out = { smallText: [], smallTargets: [], docScroll: 0, boxScroll: 0, overflow: [], sheetFonts: [] };
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    if ([...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) {
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 10.95) out.smallText.push({ sel: desc(el), text: el.textContent.replace(/\\s+/g, ' ').trim().slice(0, 44), fs });
      if (el.closest('#sheet')) {
        const ff = getComputedStyle(el).fontFamily;
        if (!/Barlow Condensed|Shrikhand/.test(ff))
          out.sheetFonts.push({ sel: desc(el), text: el.textContent.replace(/\\s+/g, ' ').trim().slice(0, 34), ff: ff.slice(0, 40) });
      }
    }
    const r = el.getBoundingClientRect();
    if ((r.bottom > window.innerHeight + 2 || r.right > window.innerWidth + 2) &&
        !el.closest('#wsteps') && !el.closest('.mxrows') && el.id !== 'sheet' && !el.closest('#sheet'))
      out.overflow.push({ sel: desc(el), text: (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 26),
        b: Math.round(r.bottom), r: Math.round(r.right) });
  }
  for (const el of document.querySelectorAll('button, select, a[href], [role=button]')) {
    if (!vis(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5)
      out.smallTargets.push({ sel: desc(el), text: (el.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 34),
        w: Math.round(r.width), h: Math.round(r.height), dis: !!el.disabled });
  }
  const de = document.documentElement;
  out.docScroll = Math.max(0, de.scrollHeight - window.innerHeight, document.body.scrollHeight - window.innerHeight);
  const box = document.querySelector('#box');
  if (box && box.getClientRects().length) out.boxScroll = Math.max(0, box.scrollHeight - box.clientHeight);
  const dedupe = (arr, key) => [...new Map(arr.map(x => [key(x), x])).values()];
  out.smallText = dedupe(out.smallText, x => x.sel + '|' + x.text + '|' + x.fs);
  out.smallTargets = dedupe(out.smallTargets, x => x.sel + '|' + x.text + '|' + x.w + 'x' + x.h);
  out.overflow = dedupe(out.overflow, x => x.sel + '|' + x.text);
  out.sheetFonts = dedupe(out.sheetFonts, x => x.sel + '|' + x.text);
  return out;
}
"""

LAYERS = ['drums', 'bass', 'keys', 'chank', 'perc', 'lead', 'hstr']
PAGES = [('notes', 'MAIN'), ('sound', 'PATTERN'), ('mix', 'MIX')]


def states():
    """(name, [js steps]) — steps run in order on one loaded page."""
    S = []
    S.append(('walk-style', ["goStep(0); S.wTweak=false; refreshWalk(); await w(250);"]))
    for p in LAYERS:
        S.append((f'cards-{p}', [f"goStep(WALK.indexOf('{p}')); S.wTweak=false; refreshWalk(); await w(250);"]))
    for p in LAYERS:
        for pg, _ in PAGES:
            S.append((f'tweak-{p}-{pg}', [
                f"goStep(WALK.indexOf('{p}')); S.wTweak=true; refreshWalk(); await w(150);",
                f"S.kPg = {{}}; S.kPg['{p}'] = '{pg}'; drawKnobs('{p}'); await w(200);"]))
    S.append(('walk-vox', ["goStep(WALK.indexOf('vox')); S.wTweak=false; refreshWalk(); await w(250);"]))
    S.append(('walk-sample', ["goStep(WALK.indexOf('sample')); S.wTweak=false; refreshWalk(); await w(250);"]))
    S.append(('walk-mix', ["goStep(WALK.indexOf('mix')); refreshWalk(); await w(250);"]))
    S.append(('walk-mix-open', [
        "goStep(WALK.indexOf('mix')); refreshWalk(); await w(200);",
        "document.querySelector('.mxrow .mxname').click(); await w(250);"]))
    S.append(('walk-mix-muted', [
        "goStep(WALK.indexOf('mix')); refreshWalk(); await w(200);",
        "[...document.querySelectorAll('.mxrow .mxmute')][1].click(); await w(250);"]))
    S.append(('song-tile', [
        "S.mode='walk'; setPack('paris'); enterTrack(); await w(200);",
        "S.songView='arr'; songTabsUI(); await w(200);",
        "tileSheet(); await w(300);"]))
    for v in ['pack', 'arr', 'mix', 'mst']:
        S.append((f'song-{v}', [
            "S.mode='walk'; setPack('paris'); enterTrack(); await w(200);",
            f"S.songView='{v}'; songTabsUI(); await w(250);"]))
    S.append(('sheet-menu', ["menuSheet(); await w(250);"]))
    S.append(('sheet-settings', ["setSheet(); await w(250);"]))
    S.append(('sheet-export', ["exportAllAsk(); await w(250);"]))
    S.append(('sheet-vocalpack', ["vocalPackAsk(); await w(250);"]))
    S.append(('sheet-lfo', ["lfoSheet('bass'); await w(250);"]))
    S.append(('sheet-strum', ["strumSheet(); await w(250);"]))
    S.append(('sheet-rhythm', ["rhythmSheet(); await w(250);"]))
    S.append(('sheet-strstyle', ["strStyleSheet(); await w(250);"]))
    S.append(('sheet-sound-bass', [
        "goStep(WALK.indexOf('bass')); S.wTweak=true; refreshWalk(); await w(150);",
        "document.querySelector('#wknobs .khead button').click(); await w(250);"]))
    S.append(('sheet-kit', [
        "goStep(WALK.indexOf('drums')); S.wTweak=true; refreshWalk(); await w(150);",
        "S.kPg = {}; S.kPg['drums'] = 'sound'; drawKnobs('drums'); await w(200);",
        "clickText('KIT SOUND', '#wknobs button'); await w(250);"]))
    for p in ['drums', 'bass', 'lead', 'hstr']:
        S.append((f'writer-{p}', [f"mineOpen('{p}'); await w(350);"]))
    S.append(('sheet-booth', [
        "goStep(WALK.indexOf('vox')); S.wTweak=false; refreshWalk(); await w(200);",
        "clickText('THE BOOTH'); await w(350);"]))
    S.append(('sheet-hum', [
        "goStep(WALK.indexOf('lead')); S.wTweak=true; refreshWalk(); await w(150);",
        "S.kPg = {}; S.kPg['lead'] = 'notes'; drawKnobs('lead'); await w(200);",
        "clickText('HUM IT'); await w(350);"]))
    S.append(('dig-pick', [DIG_SETUP]))
    return S


DIG_SETUP = """
ensureAudio();
for (const p of ['drums','bass','keys','chank']) applyCard(deal(p)[0]);
goStep(WALK.indexOf('sample')); S.smpPick='song'; refreshWalk(); sampleIt();
for (let i = 0; i < 80 && !SMP; i++) await w(250);
const B = { L: SMP.buf.getChannelData(0).slice(), sr: SMP.buf.sampleRate }, n = B.L.length;
stop();
const rec = ctx.createBuffer(2, n * 12, Math.round(B.sr * 1.04));
for (let c = 0; c < 2; c++) { const d = rec.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = B.L[(i + Math.round(n / 8)) % n]; }
DIG = { buf: rec, title: 't', genre: 'DISCO & FUNK', credit: { artist: 'a', title: 't', url: 'u' } };
digAnalyse(DIG);
S.smpPicking = true; digPick(0); drawKnobs('sample');
await w(300);
"""


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    handler = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'


async def launch(pw):
    try:
        return await pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    except Exception:
        exes = sorted(glob.glob(os.path.expanduser(
            '~/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell')))
        if not exes:
            raise
        return await pw.chromium.launch(executable_path=exes[-1],
                                       args=['--autoplay-policy=no-user-gesture-required'])


async def run(sizes, shots, only):
    from playwright.async_api import async_playwright
    subprocess.run([sys.executable, os.path.join(ROOT, 'build.py')], check=True,
                   stdout=subprocess.DEVNULL)
    srv, url = serve()
    report = {}
    async with async_playwright() as pw:
        b = await launch(pw)
        for (W, H) in sizes:
            pg = await b.new_page(viewport={'width': W, 'height': H})
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(url)
            await pg.evaluate('localStorage.clear()')
            await pg.reload()
            await pg.wait_for_timeout(700)
            await pg.evaluate(PRELUDE + """
              /* a seeded RNG: the deal is not reproducible on its own, and an audit whose
                 screens change between runs cannot prove a fix (Phase 4 lesson) */
              let _seed = 20261221;
              Math.random = () => (_seed = (_seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
              ensureAudio();
              for (const p of ['drums','bass','keys','chank','perc','lead','hstr']) applyCard(dealPass(p)[0]);
              goStep(0);
            """)
            for name, steps in states():
                if only and only not in name:
                    continue
                try:
                    for st in steps:
                        await pg.evaluate(PRELUDE + 'async () => {' + st + '}')
                    await pg.wait_for_timeout(60)
                    m = await pg.evaluate(MEASURE)
                except Exception as e:
                    m = {'error': str(e)[:200], 'smallText': [], 'smallTargets': [], 'docScroll': 0,
                         'boxScroll': 0, 'overflow': [], 'sheetFonts': []}
                key = f'{W}x{H}/{name}'
                report[key] = m
                if shots:
                    d = os.path.join(shots, f'{W}x{H}')
                    os.makedirs(d, exist_ok=True)
                    try:
                        await pg.screenshot(path=os.path.join(d, name + '.png'))
                    except Exception:
                        pass
                # reset to a neutral walk state for the next state
                try:
                    await pg.evaluate("closeSheet(); S.mode='walk'; goStep(0);")
                except Exception:
                    pass
            if errs:
                print(f'PAGE ERRORS {W}x{H}: {errs[:3]}')
            await pg.close()
        await b.close()
    srv.shutdown()
    return report


def main():
    args = sys.argv[1:]
    shots = None
    only = None
    sizes = [(390, 844), (360, 640)]
    jout = None
    i = 0
    while i < len(args):
        if args[i] == '--shots':
            shots = args[i + 1]; i += 2
        elif args[i] == '--only':
            only = args[i + 1]; i += 2
        elif args[i] == '--sizes':
            sizes = [tuple(int(x) for x in s.split('x')) for s in args[i + 1].split(',')]; i += 2
        elif args[i] == '--json':
            jout = args[i + 1]; i += 2
        else:
            i += 1
    report = asyncio.run(run(sizes, shots, only))
    if jout:
        with open(jout, 'w') as f:
            json.dump(report, f, indent=1)
    bad = 0
    for key in sorted(report):
        m = report[key]
        n = (len(m['smallText']) + len(m['smallTargets']) + len(m.get('overflow', [])) +
             len(m.get('sheetFonts', [])) + (1 if m.get('docScroll') else 0))
        if m.get('error'):
            print(f'{key}: ERROR {m["error"]}')
            bad += 1
            continue
        if not n and not m.get('boxScroll'):
            continue
        bad += n
        print(f'== {key}: {len(m["smallText"])} small text, {len(m["smallTargets"])} small targets,'
              f' {len(m.get("overflow", []))} overflow, {len(m.get("sheetFonts", []))} sheet-font,'
              f' docScroll {m["docScroll"]}, boxScroll {m["boxScroll"]}')
        for x in m['smallText']:
            print(f'   TEXT {x["fs"]}px {x["sel"]} "{x["text"]}"')
        for x in m['smallTargets']:
            print(f'   TARGET {x["w"]}x{x["h"]}{" (disabled)" if x["dis"] else ""} {x["sel"]} "{x["text"]}"')
        for x in m.get('overflow', []):
            print(f'   OVERFLOW {x["sel"]} "{x["text"]}" bottom {x["b"]} right {x["r"]}')
        for x in m.get('sheetFonts', []):
            print(f'   FONT {x["sel"]} "{x["text"]}" [{x["ff"]}]')
    total_t = sum(len(m['smallText']) for m in report.values())
    total_g = sum(len(m['smallTargets']) for m in report.values())
    total_o = sum(len(m.get('overflow', [])) for m in report.values())
    total_f = sum(len(m.get('sheetFonts', [])) for m in report.values())
    print(f'TOTAL: {total_t} small-text, {total_g} small-target, {total_o} overflow, {total_f} sheet-font'
          f' violations across {len(report)} screen states')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
