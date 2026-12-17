#!/usr/bin/env python3
"""The fidelity proof for the targeted-test harness (Track B step 0).

The harness's promise is that it tests the app's OWN functions, not a port.
This script holds it to that: it runs the shared verdict set
(cases/fit-verdicts.json) twice —

  1. through the Node harness (fidelity.mjs -> verdicts.mjs -> the real
     src/js files in a vm context), and
  2. through the booted app in Chromium (the same build tests/run.py gates
     on), via the twin runner below,

— and diffs every verdict. Any drift between what the harness loads and
what the page runs fails here, by path.

Run it with the same interpreter as tests/run.py (the Playwright venv):
  ~/workspace/.venv-playwright/bin/python tools/harness/fidelity.py
Exit 0 = the two paths agree on every verdict.
"""
import functools, http.server, json, os, socketserver, subprocess, sys, threading

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CASES = os.path.join(HERE, 'cases', 'fit-verdicts.json')

# The twin of verdicts.mjs, evaluated in the page. It must step-for-step
# agree with the Node runner: same setters, same calls, same order.
PAGE_RUNNER = """cases => {
  const out = { spellPcs: [], colours: [], joint: [] };
  for (const c of cases.spellPcs) { S.key = c.key; out.spellPcs.push(fitSpellPcs(c.ci)); }
  for (const c of cases.colours) {
    S.players.keys = { spec: c.stateCol ? { col: c.stateCol } : {} };
    out.colours.push(colourIntervals(c.ci, c.col));
  }
  for (const c of cases.joint) out.joint.push(fitJointPass(c.notes, c.spell, c.cis));
  return out;
}"""


def diffs(a, b, path='$', out=None):
    """Recursive structural diff; bools are not numbers, int/float compare by
    value (both engines are V8, so verdict floats are bit-identical anyway)."""
    if out is None:
        out = []
    if isinstance(a, bool) or isinstance(b, bool):
        if not (isinstance(a, bool) and isinstance(b, bool) and a == b):
            out.append(f'{path}: {a!r} != {b!r}')
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if a != b:
            out.append(f'{path}: {a!r} != {b!r}')
    elif type(a) is not type(b):
        out.append(f'{path}: type {type(a).__name__} != {type(b).__name__} ({a!r} vs {b!r})')
    elif isinstance(a, dict):
        for k in sorted(set(a) | set(b)):
            if k not in a:
                out.append(f'{path}.{k}: missing in harness verdicts')
            elif k not in b:
                out.append(f'{path}.{k}: missing in page verdicts')
            else:
                diffs(a[k], b[k], f'{path}.{k}', out)
    elif isinstance(a, list):
        if len(a) != len(b):
            out.append(f'{path}: length {len(a)} != {len(b)}')
        for i, (x, y) in enumerate(zip(a, b)):
            diffs(x, y, f'{path}[{i}]', out)
    elif a != b:
        out.append(f'{path}: {a!r} != {b!r}')
    return out


def main():
    cases = json.load(open(CASES))

    node_out = os.path.join(HERE, '.verdicts-node.json')
    subprocess.run(['node', os.path.join(HERE, 'fidelity.mjs'), node_out], check=True)
    node_v = json.load(open(node_out))
    os.unlink(node_out)

    subprocess.run([sys.executable, os.path.join(ROOT, 'build.py')], check=True, stdout=subprocess.DEVNULL)

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'

    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = b.new_page(viewport={'width': 390, 'height': 844})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(url)
        pg.evaluate('localStorage.clear()')
        pg.reload()
        pg.wait_for_timeout(600)
        page_v = pg.evaluate(PAGE_RUNNER, cases)
        b.close()
    srv.shutdown()

    if errs:
        print(f'FIDELITY FAIL: page errors during the run: {errs[:3]}')
        return 1
    d = diffs(node_v, page_v)
    n = len(cases['spellPcs']) + len(cases['colours']) + len(cases['joint'])
    if d:
        print(f'FIDELITY FAIL: {len(d)} differing verdict paths over {n} cases; first 20:')
        for line in d[:20]:
            print('  ' + line)
        return 1
    print(f'FIDELITY OK: harness and booted page agree on all {n} verdicts '
          f"({len(cases['spellPcs'])} spell, {len(cases['colours'])} colour, {len(cases['joint'])} joint)")
    return 0


if __name__ == '__main__':
    sys.exit(main())
