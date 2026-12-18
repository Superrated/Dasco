#!/usr/bin/env python3
"""8-BAR FULL-ACTION SECTIONS FROM THE REFERENCE CORPUS (2026-12-18, Wim: "we will reference 8 bar full action
sections from the corpus"). One section per record: the 8 bars in a row where the most parts play, written in the
row format of deal.mjs / notes.mjs, so look.py reads records and Dasco grooves with one ruler (the BUILD groove is
the song's full moment: 8 bars, every layer in).

    python3 tools/lab/corpus_sections.py CORPUS/midi > /somewhere/outside/the/repo/sections8.json
    python3 tools/lab/look.py sections8.json --set=interplay --by=world
    python3 tools/lab/corpus_sections.py CORPUS/midi --bands sections8.json     the records column for refs.json

The corpus (MIDI of released records) and the sections cut from it stay OUT of this public repo; only numbers
measured on them go in (refs.json). Files listed in tools/corpus-clean/excluded.json are skipped.

Parts are named from the track's General MIDI program and name: bass (32-39, 'bass', or a low register), strings
-> hstr (40-51, 'string' / 'violin'), guitar -> chank (24-31, 'guitar'), piano / organ / clav / vibes -> keys (0-23),
the melody -> lead (a 'lead' / 'melody' / 'vocal' track or a synth lead 80-87; failing that the highest part that is
not strings). Brass, pads and everything else are left out ('other'). Channel 10: kick 35/36, snare 38/40, clap 39.
A record needs a bass and two more named parts in its 8 bars to be used. Bars are counted from the file's start in
4/4, as the analyzer does; played timing is kept (look.py rounds to the 16th where it needs a grid).
"""
import sys, os, json, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import corpus_analyze as A

PIT = ['bass', 'keys', 'chank', 'lead', 'hstr']


def name_parts(notes):
    by = collections.defaultdict(list)
    for n in notes:
        if n['ch'] != 9: by[n['part']].append(n)
    lab = {}
    for p, ns in by.items():
        prog = ns[0].get('prog'); nm = (ns[0].get('name') or '').lower(); med = st.median(n['midi'] for n in ns)
        has = lambda *w: any(x in nm for x in w)
        if has('bass') or (prog is not None and 32 <= prog <= 39) or med < 48: lab[p] = 'bass'
        elif has('vocal', 'vox', 'lead', 'melody', 'voice') or (prog is not None and 80 <= prog <= 87): lab[p] = 'lead'
        elif has('string', 'violin', 'viola', 'cello', 'orchestra') or (prog is not None and 40 <= prog <= 51): lab[p] = 'hstr'
        elif has('guitar', 'gtr') or (prog is not None and 24 <= prog <= 31): lab[p] = 'chank'
        elif has('piano', 'rhodes', 'keys', 'organ', 'clav', 'wurli', 'epiano', 'e.piano') or (prog is not None and 0 <= prog <= 23): lab[p] = 'keys'
        else: lab[p] = 'other'
    if 'lead' not in lab.values():
        cand = [p for p in by if lab[p] in ('other', 'keys')]
        if cand: lab[max(cand, key=lambda p: st.median(n['midi'] for n in by[p]))] = 'lead'
    return lab


def section(path, world, fid):
    notes = A.parse_midi(path)
    lab = name_parts(notes)
    end = max(n['start'] + n['dur'] for n in notes); nb = int(end // 4)
    if nb < 8: return None
    bars = collections.defaultdict(lambda: collections.Counter())
    for n in notes:
        b = int(n['start'] // 4)
        if n['ch'] == 9: bars[b]['drums'] += 1
        elif lab.get(n['part']) in PIT: bars[b][lab[n['part']]] += 1
    best = None
    for b0 in range(0, nb - 7):
        W = [bars[b] for b in range(b0, b0 + 8)]
        parts = sum(len([p for p in w if w[p]]) for w in W)   # part-bars with something in them
        dens = sum(sum(v for p, v in w.items() if p != 'drums') for w in W)
        full = min(len([p for p in w if w[p]]) for w in W)     # the thinnest bar of the eight
        key = (full, parts, dens, -(b0 % 4 != 0), -b0)          # full bars first, then on a 4-bar line, then earliest
        if best is None or key > best[0]: best = (key, b0)
    b0 = best[1]; rows = []
    for n in notes:
        s = (n['start'] - 4 * b0) * 4
        if not 0 <= s < 128: continue
        if n['ch'] == 9:
            p = 'kick' if n['midi'] in (35, 36) else 'snare' if n['midi'] in (38, 39, 40) else None
            if p: rows.append([p, round(s, 2), 1, n['midi'], 1, None, []])
        elif lab.get(n['part']) in PIT:
            rows.append([lab[n['part']], round(s, 2), round(min(n['dur'] * 4, 128 - s), 2), n['midi'], 1, None, []])
    have = {r[0] for r in rows}
    if 'bass' not in have or len(have & set(PIT)) < 3: return None
    return {'id': fid, 'world': world, 'bars': [b0 + 1, b0 + 8], 'of': nb, 'parts': sorted(have), 'notes': sorted(rows, key=lambda r: r[1])}


def main(a):
    if '--bands' in a:
        import look
        G = json.load(open(a[a.index('--bands') + 1]))
        M = [look.metrics(g) for g in G]
        out = {}
        for k in look.NOTE_KEYS + look.PLAY_KEYS:
            v = [m[k] for m in M if m.get(k) is not None]
            if len(v) >= 10: out[k] = {'records8': round(st.median(v), 1), 'q1': round(st.quantiles(v, n=4)[0], 1), 'q3': round(st.quantiles(v, n=4)[2], 1), 'n': len(v)}
        print(json.dumps(out, indent=1)); return
    root = a[0]
    exc = {e['file'] for e in json.load(open(os.path.join(HERE, '..', 'corpus-clean', 'excluded.json')))['excluded']}
    out = []; skipped = collections.Counter()
    for w in [''] + sorted(d for d in os.listdir(root) if os.path.isdir(os.path.join(root, d))):
        for f in sorted(os.listdir(os.path.join(root, w))):
            if not f.endswith('.mid'): continue
            rel = (w + '/' + f) if w else f
            if rel in exc: skipped['excluded'] += 1; continue
            try: s = section(os.path.join(root, w, f), w or 'classic', rel[:-4])
            except Exception as e: skipped['unreadable'] += 1; continue
            if s is None: skipped['too few named parts or too short'] += 1; continue
            out.append(s)
    sys.stderr.write(f"{len(out)} sections; skipped {dict(skipped)}\n")
    print(json.dumps(out))


if __name__ == '__main__':
    main(sys.argv[1:])
