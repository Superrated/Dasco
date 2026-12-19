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
not strings). Brass, pads and everything else are left out ('other'). Channel 10: kick 35/36, snare 38/40, clap 39,
hats 42/44/46 -> drums. The note-on velocity is kept (0..1).
Notes that two tracks of the same part play identically (same step, same pitch) are kept once (2026-12-18).
A record needs a bass and two more named parts in its 8 bars to be used. Bars are counted from the file's start in
4/4, as the analyzer does; played timing is kept (look.py rounds to the 16th where it needs a grid).
"""
import sys, os, json, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import corpus_analyze as A

PIT = ['bass', 'keys', 'chank', 'lead', 'hstr']


def parse(path):
    """corpus_analyze.parse_midi, with the note-on velocity kept (0..1) for the feel measures"""
    import struct
    d = open(path, 'rb').read()
    if d[:4] != b'MThd': raise ValueError('not MIDI')
    fmt, ntrk, div = struct.unpack('>HHH', d[8:14])
    if div & 0x8000: div = 480
    pos, notes, programs, names = 14, [], {}, {}
    for tr in range(ntrk):
        if d[pos:pos + 4] != b'MTrk': break
        ln = struct.unpack('>I', d[pos + 4:pos + 8])[0]; data = d[pos + 8:pos + 8 + ln]; pos += 8 + ln
        t = i = status = 0; on = {}
        def vlq(i):
            v = 0
            while True:
                b = data[i]; i += 1; v = (v << 7) | (b & 127)
                if not b & 128: return v, i
        while i < len(data):
            dt, i = vlq(i); t += dt
            if i >= len(data): break
            if data[i] & 128: status = data[i]; i += 1
            hi, ch = status & 0xf0, status & 15
            if status == 0xff:
                typ = data[i]; i += 1; ln2, i = vlq(i)
                if typ == 0x03: names[tr] = data[i:i + ln2].decode('utf-8', 'ignore')
                i += ln2
            elif status in (0xf0, 0xf7):
                ln2, i = vlq(i); i += ln2
            elif hi in (0x90, 0x80):
                note, vel = data[i], data[i + 1]; i += 2
                if hi == 0x90 and vel > 0: on.setdefault((ch, note), []).append((t, vel))
                elif on.get((ch, note)):
                    s, v = on[(ch, note)].pop(0)
                    notes.append({'part': f't{tr}c{ch}', 'ch': ch, 'start': s / div, 'dur': max(t - s, 1) / div, 'midi': note, 'vel': round(v / 127, 3)})
            elif hi == 0xc0:
                programs[(tr, ch)] = data[i]; i += 1
            elif hi == 0xd0: i += 1
            else: i += 2
    for n in notes:
        n['prog'] = programs.get((int(n['part'][1:].split('c')[0]), n['ch']))
        n['name'] = names.get(int(n['part'][1:].split('c')[0]), '')
    return notes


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


ROLES = None   # --roles roles.json (corpus_roles.py, reviewed): lead = the record's instrumental hook only, vox = its sung melody


def section(path, world, fid):
    notes = parse(path)
    lab = name_parts(notes)
    rk = None
    if ROLES is not None:
        R = ROLES.get(fid)
        rk = 'trusted' if R and R.get('conf') in ('high', 'med') else 'unknown'
        hook = set((R or {}).get('hook') or []) if rk == 'trusted' else set()
        voc = set((R or {}).get('vocal') or []) if rk == 'trusted' else set()
        for p in lab:
            if lab[p] == 'lead': lab[p] = 'other'          # no guessed lead any more
            if p in hook: lab[p] = 'lead'
            elif p in voc: lab[p] = 'vox'
        if rk == 'trusted' and (R or {}).get('hook') is None: rk = 'trusted-vocal-only'   # the vocal is known, the hook not
    end = max(n['start'] + n['dur'] for n in notes); nb = int(end // 4)
    if nb < 8: return None
    bars = collections.defaultdict(lambda: collections.Counter())
    for n in notes:
        b = int(n['start'] // 4)
        if n['ch'] == 9: bars[b]['drums'] += 1
        elif lab.get(n['part']) in PIT + ['vox']: bars[b][lab[n['part']]] += 1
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
            p = 'kick' if n['midi'] in (35, 36) else 'snare' if n['midi'] in (38, 39, 40) else 'drums' if n['midi'] in (42, 44, 46) else None
            if p: rows.append([p, round(s, 2), 1, n['midi'], n['vel'], None, []])
        elif lab.get(n['part']) in PIT + ['vox']:
            rows.append([lab[n['part']], round(s, 2), round(min(n['dur'] * 4, 128 - s), 2), n['midi'], n['vel'], None, []])
    # two tracks playing the same part note for note (a doubled bass, a layered kit: 12% of the bass rows before this) count once
    seen = set(); uniq = []
    for r in sorted(rows, key=lambda r: r[1]):
        k = (r[0], round(r[1], 2), r[3])
        if k not in seen: seen.add(k); uniq.append(r)
    rows = uniq
    have = {r[0] for r in rows}
    if 'bass' not in have or len(have & set(PIT + ['vox'])) < 3: return None
    out = {'id': fid, 'world': world, 'bars': [b0 + 1, b0 + 8], 'of': nb, 'parts': sorted(have), 'notes': sorted(rows, key=lambda r: r[1])}
    if rk: out['roles'] = rk
    return out


def main(a):
    if '--bands' in a:
        import look
        G = json.load(open(a[a.index('--bands') + 1]))
        M = [look.metrics(g) for g in G]
        out = {}
        for k in look.ALL_KEYS:
            v = [m[k] for m in M if m.get(k) is not None]
            if len(v) >= 10: out[k] = {'records8': round(st.median(v), 1), 'q1': round(st.quantiles(v, n=4)[0], 1), 'q3': round(st.quantiles(v, n=4)[2], 1), 'n': len(v)}
        print(json.dumps(out, indent=1)); return
    global ROLES
    if '--roles' in a: i = a.index('--roles'); ROLES = json.load(open(a[i + 1])); del a[i:i + 2]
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
