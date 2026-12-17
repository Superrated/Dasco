"""CARD ROOM table: each hook and strings card's home register (median MIDI pitch of what it plays), measured on
dealt grooves. Prints the ROOM_HOME constant for src/js/47c-room.js.

    node tools/lab/deal.mjs --n=250 --pre='STRROOM_OLD=true' > d0.json ...   (the table is measured with the room OFF)
    python3 tools/lab/room_table.py d*.json
"""
import json, sys, statistics as st
from collections import defaultdict
G = [g for p in sys.argv[1:] for g in json.load(open(p)) if not g.get('err')]
out = {}
for part in ('lead', 'hstr'):
    by = defaultdict(list)
    for g in G:
        N = sorted(n[3] for n in g['notes'] if n[0] == part and 0 <= n[1] < 128)
        if len(N) >= 3:
            by[g['titles'][part]].append(N[len(N) // 2])
    out[part] = {t: round(st.median(v)) for t, v in sorted(by.items()) if len(v) >= 4 and t}
print('const ROOM_HOME = ' + json.dumps(out, indent=2) + ';')
print(f"/* {len(G)} grooves; cards dealt fewer than 4 times are not listed (no move) */", file=sys.stderr)
