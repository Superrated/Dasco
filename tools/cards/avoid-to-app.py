#!/usr/bin/env python3
"""Put the measured avoid lists on the app's hook cards: data/v2/hooks.json `avoid` -> data/hooks.json `av`.

    node tools/cards/convert.mjs && python3 tools/cards/avoid-to-app.py

The dealer reads `av` (pairAvoid, 47-groove.js): the strings cards this hook is not dealt with. One line per card
stays one line per card; a card without an avoid list loses its `av`.
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'data/hooks.json')
AV = {c['n']: c.get('avoid') or [] for c in json.load(open(os.path.join(ROOT, 'data/v2/hooks.json')))['cards']}
T = open(P).read().split('\n'); J = json.load(open(P)); n = 0
for i, line in enumerate(T):
    t = line.strip().rstrip(',')
    if not t.startswith('{"n":'): continue
    H = json.loads(t); av = AV.get(H['n']) or []
    H.pop('av', None)
    if av: H['av'] = av; n += 1
    T[i] = '    ' + json.dumps(H, separators=(',', ':'), ensure_ascii=False) + (',' if line.rstrip().endswith(',') else '')
    next(h for h in J['HOOK_LIB'] if h['n'] == H['n']).update({'av': av}) if av else next(h for h in J['HOOK_LIB'] if h['n'] == H['n']).pop('av', None)
open(P, 'w').write('\n'.join(T))
assert json.load(open(P)) == J, 'data/hooks.json changed beyond av'
print(f'av on {n} of {len(J["HOOK_LIB"])} hook cards')
