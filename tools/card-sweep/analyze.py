import json, sys, collections, statistics as st
PART = sys.argv[1]
R = [json.loads(l) for l in open(f'/tmp/sweep/{PART}.jsonl') if 'ev' in l]
PITCHED = ['bass', 'keys', 'chank', 'lead', 'hstr']
def metrics(r):
    ev = [e for e in r['ev'] if e[0] == PART and 0 <= e[1] < 128]
    sc = set(r['meta']['sc'] or [])
    if not ev: return None
    ev.sort(key=lambda e: (e[1], e[2]))
    bars = r['bars']
    SC = r['meta'].get('stepChords') or []
    def chord(e):
        st_ = int(e[1]); c = set(SC[st_] or []) if st_ < len(SC) and SC[st_] else set()
        for d in (1, 2):  # anticipation of the next chord, a push held over
            if st_ + d < len(SC) and SC[st_ + d]: c |= set(SC[st_ + d]) if e[1] % 8 >= 6 else set()
        if st_ - 1 >= 0 and st_ - 1 < len(SC) and SC[st_ - 1] and e[1] % 8 < 1: c |= set(SC[st_ - 1])
        return c
    strong = [e for e in ev if abs(e[1] - round(e[1])) < .2 and round(e[1]) % 4 == 0]
    off_strong = sum(1 for e in strong if e[2] % 12 not in chord(e)) / max(len(strong), 1)
    out_scale = sum(1 for e in ev if e[2] % 12 not in sc and e[2] % 12 not in chord(e)) / len(ev)  # outside key AND chord
    # melodic line = highest note per onset (for chords take top)
    on = collections.OrderedDict()
    for e in ev: on.setdefault(round(e[1], 1), []).append(e[2])
    top = [max(v) for v in on.values()]
    iv = [abs(b - a) for a, b in zip(top, top[1:])]
    leaps = sum(1 for x in iv if x > 7 and x != 12) / max(len(iv), 1)  # octave jumps are by design
    tritones = sum(1 for x in iv if x == 6)
    # rubs: semitone against another pitched part sounding at the onset
    others = [o for o in r['ev'] if o[0] in PITCHED and o[0] != PART]
    rub = 0
    for e in ev:
        for o in others:
            if o[1] <= e[1] < o[1] + max(o[3], .25) and (abs(o[2] - e[2]) % 12) in (1, 11) and abs(o[2]-e[2]) < 14:
                rub += 1; break
    oct_j = sum(1 for x in iv if x == 12) / 8
    bstart = [e for e in ev if abs(e[1] % 16) < .3]
    bar_off = sum(1 for e in bstart if e[2] % 12 not in chord(e)) / max(len(bstart), 1)
    return dict(oct=oct_j, bar_off=bar_off, nb=len(on) / 8, med=st.median(top), span=max(top) - min(top), off_strong=off_strong, out_scale=out_scale,
                leaps=leaps, tritones=tritones / 8 * 4, rub=rub / len(ev), sig=json.dumps([[round(e[1],1), e[2]] for e in ev]))
cards = collections.defaultdict(list); names = {}
for r in R:
    m = metrics(r)
    if m: cards[r['i']].append(m); names[r['i']] = r['meta']['name']
rows = []
for i, ms in cards.items():
    avg = {k: st.mean(m[k] for m in ms) for k in ms[0] if k != 'sig'}
    rows.append((i, names[i], avg, [m['sig'] for m in ms]))
keys = ['nb', 'med', 'span', 'off_strong', 'out_scale', 'leaps', 'tritones', 'rub', 'oct', 'bar_off']
dist = {k: sorted(r[2][k] for r in rows) for k in keys}
def pct(k, q): d = dist[k]; return d[min(len(d) - 1, int(q * len(d)))]
P90 = {k: pct(k, .9) for k in keys}; P10 = {k: pct(k, .1) for k in keys}
print('library medians:', {k: round(pct(k, .5), 2) for k in keys})
print('p90:', {k: round(P90[k], 2) for k in keys})
# duplicates
sigs = collections.defaultdict(list)
for i, nm, a, s in rows: sigs[tuple(s)].append(nm)
dups = [v for v in sigs.values() if len(v) > 1]
flags = []
for i, nm, a, s in rows:
    why = []
    if PART == 'bass':
        if a['nb'] < 3.6 or a['nb'] > 13.8: why.append(f"{a['nb']:.1f} notes/bar, outside the records' range (3.6-13.8)")
        if a['oct'] > 5.5: why.append(f"{a['oct']:.1f} octave jumps/bar, above the records' range")
        if a['bar_off'] >= .25: why.append(f"bar starts off the chord {a['bar_off']:.0%}")
        if a['off_strong'] >= .34: why.append(f"strong-beat notes off the chord {a['off_strong']:.0%}")
        if a['med'] < 28 or a['med'] > 55: why.append(f"register median {a['med']:.0f}")
    else:
        if a['off_strong'] >= .34: why.append(f"strong-beat notes off the chord {a['off_strong']:.0%}")
        if a['out_scale'] >= .2: why.append(f"notes outside both key and chord {a['out_scale']:.0%}")
        if PART == 'lead':
            if a['leaps'] >= .3: why.append(f"big non-octave leaps {a['leaps']:.0%} of moves")
            if a['tritones'] >= 3: why.append(f"tritone jumps ~{a['tritones']:.0f} per 4 bars")
            if a['med'] < 60 or a['med'] > 84: why.append(f"register median {a['med']:.0f}")
    if a['rub'] >= .3: why.append(f"half-step rubs with other parts {a['rub']:.0%}")
    if why: flags.append((len(why), nm, why))
flags.sort(key=lambda x: -x[0])
print(f'\n{PART}: {len(rows)} cards, {len(flags)} flagged, {len(dups)} duplicate groups')
for n, nm, why in flags: print(f' [{n}] {nm[:60]}: ' + '; '.join(why))
for d in dups: print(' DUP:', d)
json.dump({'rows': [(i, nm, a) for i, nm, a, s in rows], 'flags': flags, 'dups': dups}, open(f'/tmp/sweep/{PART}-flags.json', 'w'))
