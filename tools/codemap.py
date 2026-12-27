#!/usr/bin/env python3
"""Writes docs/code-map.md: every source file with its size and the first words of its own header comment.
Run it after adding, splitting or removing a file: python3 tools/codemap.py   (--check: exit 1 when the map is out of date)
Something unclear in the map? Fix the comment at the top of that file, not the map."""
import glob, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'docs', 'code-map.md')
GROUPS = [('0', 'Core: state, theory, tables'), ('2', 'Cards and pattern libraries'), ('3', 'Songs: blocks, packs, the SONG screen'),
          ('40', 'Sound: the desk, instruments, sounds, vocals'), ('46', 'The BUILD screens'), ('47', 'Dealing, fit, listening tests, the sampler'),
          ('50', 'Playing: the sequencer and everything that moves notes'), ('55', 'MINE, library, export'), ('60', 'Drawing, mixer, sheets, start-up')]
def group(name):
    n = re.match(r'\d+', name).group()
    key = n if len(n) == 2 else '99'
    pick = GROUPS[0][1]
    for g, t in GROUPS:
        if key >= g.ljust(2, '0'): pick = t
    return pick
def head(src):
    m = re.search(r'/\*(.*?)\*/', src[:6000], re.S)
    t = re.sub(r'\s+', ' ', re.sub(r'\n\s*\*?', ' ', m.group(1) if m else '')).strip(' -=*')
    t = re.sub(r'\s*-{4,}\s*', ': ', t)
    t = re.sub(r'^v\d+\.\d+:?\s+', '', t)
    out = ''
    for s in re.split(r'(?<=[.!?])\s+(?=[A-Z0-9`])', t):
        if out and len(out) + len(s) > 190: break
        out += (' ' if out else '') + s
        if len(out) > 110: break
    return (out if len(out) <= 260 else out[:257].rsplit(' ', 1)[0] + ' …').replace('|', '\\|')
def build():
    L = ['# Code map', '', 'Written by `python3 tools/codemap.py` from the comment at the top of each file; do not edit by hand.',
         'Files in `src/js/` are joined in name order, so the number is the load order.', '']
    last = None
    for f in sorted(glob.glob(os.path.join(ROOT, 'src', 'js', '*.js'))):
        name = os.path.basename(f); g = group(name)
        if re.match(r'48e-fresh-grooves-\d', name): continue   # more of the same, one row for all
        if g != last: L += ['', '## ' + g, '', '| File | KB | What it holds |', '| --- | --- | --- |']; last = g
        s = open(f, encoding='utf8').read()
        if name == '48e-fresh-grooves.js': name = '48e-fresh-grooves*.js'
        L.append(f'| `{name}` | {round(len(s.encode()) / 1024)} | {head(s)} |')
    L += ['', '## Outside `src/js`', '', '| File | What it holds |', '| --- | --- |',
          '| `src/shell.html` | The page; the build fills in the styles and the code |',
          '| `src/style.css` | All styles; one `:root` block holds the colours, corners and text sizes |',
          '| `mi-worklet.js` | The synth voices on the audio thread (Plaits and Rings ports, the DX engine, the hook voice) |',
          '| `data/*.json` | Hook, string, drum kit, pattern and lyric libraries, checked by the build |',
          '| `src/vendor/`, `vendor/` | Other people\'s libraries, with their licences |', '| `art/`, `icons/`, `stage-*.webp` | Pictures |',
          '| `build.py` | Joins everything into `index.html`, `lazy.js`, `dev.js` (the test tools, 48a to 48e), `sw.js` |', '| `tests/run.py` | The Chrome tests; `tools/harness/` holds the fast Node ones |', '']
    return '\n'.join(L)
if __name__ == '__main__':
    new = build()
    if '--check' in sys.argv: sys.exit(0 if os.path.exists(OUT) and open(OUT, encoding='utf8').read() == new else 'docs/code-map.md is out of date: python3 tools/codemap.py')
    open(OUT, 'w', encoding='utf8').write(new); print(OUT, round(len(new.encode()) / 1024), 'KB')
