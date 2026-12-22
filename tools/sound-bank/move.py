"""SOUND BANKS stage 3: move one layer's per-sound tables onto the sound entries (44f-entries.js), as source text, and
leave views where the tables were. One-time, per layer:  python3 tools/sound-bank/move.py hstr
Gate: tools/sound-bank/state3.mjs before/after equal, seeded deals equal, scorecard +0.0."""
import re, sys, json
sys.path.insert(0, 'tools/sound-bank')
import jsobj
from layers import SPEC

def find(s, loc):
    if isinstance(loc, str): loc = (loc,)
    i = 0
    for m in loc:
        i = s.index(m, i)
        if m is not loc[-1]: i += len(m)
    return i + len(loc[-1])

def parse_list(s, i):
    end = jsobj.scan(s, i)
    return end, re.findall(r"'([A-Za-z0-9]+)'", re.sub(r'/\*.*?\*/', '', s[i:end], flags=re.S))

def sounds_rows(src, p):
    a = src.index('\n  ' + p + ': [', src.index('const SOUNDS = {'))
    i = src.index('[', a + 3)
    end = jsobj.scan(src, i)
    body = src[i + 1:end - 1]
    rows = []
    for m in re.finditer(r"\[\s*'([A-Za-z0-9]+)',\s*'([^']*)'\s*\]\s*((?:/\*.*?\*/\s*)*),?((?:[ \t]*/\*.*?\*/)*)", body, re.S):
        com = (m.group(3) + ' ' + m.group(4)).strip()
        rows.append((m.group(1), m.group(2), com))
    return i, end, rows

def main(p):
    sp = SPEC[p]
    files = {}
    def get(f):
        if f not in files: files[f] = open(f).read()
        return files[f]
    ents = {}   # id -> list of (field, valtext, comments)
    order = []
    def add(k, field, val, com):
        if k not in ents: ents[k] = []; order.append(k)
        for f0, v0, c0 in ents[k]:
            if f0 == field:
                assert v0 == val, ('two tables disagree', k, field, v0, val)
                return
        ents[k].append((field, val, com))
    src44 = get('src/js/44f-patch-data.js')
    si, se, rows = sounds_rows(src44, p)
    for k, n, com in rows:
        add(k, 'n', json.dumps(n), [com] if com else [])
    files['src/js/44f-patch-data.js'] = src44[:si] + "bankRows('%s') /* SOUND BANKS: the %s bank (44f-entries.js) */" % (p, p) + src44[se:]
    tail = []
    for f, loc, field, mode in sp['tables']:
        s = get(f)
        i = find(s, loc)
        while s[i] in ' \t': i += 1
        if mode in ('list', 'movelist'):
            end, ids = parse_list(s, i)
            for k in ids: add(k, field, '1', [])
        else:
            end, E = jsobj.entries(s, i)
            for k, v, cb, ca in E: add(k, field, v, cb + ca)
        if mode == 'const' or mode == 'prop':
            rep = "sndView('%s', '%s')" % (p, field)
        elif mode == 'list':
            rep = "sndList('%s', '%s')" % (p, field)
        elif mode == 'fill':
            rep = '{}'
            tail.append("Object.assign(%s, sndView('%s', '%s'));" % (sp['fill'][field], p, field))
        elif mode == 'movelist':
            name = sp['names'][field]
            # remove the whole declaration "const NAME = [...];"
            a = s.rindex('const ' + name, 0, i); b = end
            if s[b] == ';': b += 1
            files[f] = s[:a] + '/* %s is a view now: the %s entries with %s (44f-entries.js) */' % (name, p, field) + s[b:]
            tail.append("const %s = sndList('%s', '%s');" % (name, p, field))
            continue
        files[f] = s[:i] + rep + s[end:]
    # entries text
    lines = []
    for k in order:
        fl = ents[k]
        parts = ["e: '%s'" % sp['engine']]
        coms = []
        for field, val, com in fl:
            c = (' ' + ' '.join(com)) if com else ''
            if field == 'n':
                parts.append('n: ' + val + c)
            else:
                parts.append(field + ': ' + val + c)
        lines.append("  '%s/%s': {\n    %s\n  }" % (p, k, ',\n    '.join(parts)))
    bank = sp['bank']
    inbank = [k for g in bank for k in g[1] if k]
    names = [r[0] for r in rows]
    assert sorted(inbank) == sorted(names), ('bank != SOUNDS', set(inbank) ^ set(names))
    btxt = 'BANKS.%s = [\n%s\n];' % (p, ',\n'.join("  [%s, [%s]]" % (json.dumps(g[0]), ', '.join(("'%s/%s'" % (p, x)) if x else 'null' for x in g[1])) for g in bank))
    block = '\n/* ===== %s =====\n%s */\nObject.assign(SND, {\n%s\n});\n%s\n%s\n' % (sp['title'], sp['doc'], ',\n'.join(lines), btxt, '\n'.join(tail))
    E = get('src/js/44f-entries.js')
    mark = '/* ===== LAYER ENTRIES END ===== */'
    files['src/js/44f-entries.js'] = E.replace(mark, block.strip('\n') + '\n' + mark)
    for f, s in files.items(): open(f, 'w').write(s)
    print(p, len(order), 'entries;', len(sp['tables']), 'tables moved')

main(sys.argv[1])
