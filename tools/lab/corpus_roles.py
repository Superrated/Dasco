#!/usr/bin/env python3
"""WHAT EACH CORPUS TRACK REALLY IS (2026-12-19, Wim: "the records' hook numbers are partly guesses: unguess these").

The analyzer and corpus_sections.py name the "lead" from a track name or a synth-lead program and, failing that, take the
highest part that is not strings: 63 % of the admitted files got a guessed lead (often the sung melody, strings, flute or a
pad). This tool measures every pitched track of every admitted file and labels its role from the evidence in the MIDI:

    python3 tools/lab/corpus_roles.py inventory CORPUS/midi > roles-inventory.json     (the measures, per track)
    python3 tools/lab/corpus_roles.py label roles-inventory.json [overrides.json] > roles.json
    python3 tools/lab/corpus_roles.py show roles-inventory.json [file-substring]        (a file's tracks, for review)

Evidence per track: name (many languages and spellings), General MIDI program, lyric events that land on the track's notes
(karaoke files carry the words of the sung melody), polyphony, register, note lengths, how much of the song it plays, where
it first comes in (before or after the first sung note), exact bar repeats (riffs repeat, verse melodies vary), syllable-like
rhythm (one note per lyric syllable), and whether another track doubles it.

Roles: vocal (the lead sung melody), bgv (backing vocals / choir / vocal harmony), hook (an instrumental lead line or riff:
the part a listener hums that is not sung), hstr (strings), brass, pad, keys, chank (guitar), bass, other.
The corpus stays OUT of this public repo: the outputs go to the private Dascopriv repo; only numbers measured on them come
back. Notes only, never copied melodies.
"""
import sys, os, json, struct, collections, statistics as st, re

HERE = os.path.dirname(os.path.abspath(__file__))


def parse(path):
    d = open(path, 'rb').read()
    if d[:4] != b'MThd': raise ValueError('not MIDI')
    fmt, ntrk, div = struct.unpack('>HHH', d[8:14])
    if div & 0x8000: div = 480
    pos, notes, programs, names, lyr, texts = 14, [], {}, {}, [], []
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
                txt = data[i:i + ln2].decode('latin-1', 'ignore')
                if typ == 0x03 and tr not in names: names[tr] = txt
                elif typ == 0x05: lyr.append((t / div, tr, txt))
                elif typ == 0x01: texts.append((t / div, tr, txt))
                i += ln2
            elif status in (0xf0, 0xf7):
                ln2, i = vlq(i); i += ln2
            elif hi in (0x90, 0x80):
                note, vel = data[i], data[i + 1]; i += 2
                if hi == 0x90 and vel > 0: on.setdefault((ch, note), []).append((t, vel))
                elif on.get((ch, note)):
                    s, v = on[(ch, note)].pop(0)
                    notes.append({'tr': tr, 'ch': ch, 'start': s / div, 'dur': max(t - s, 1) / div, 'midi': note, 'vel': v})
            elif hi == 0xc0:
                programs.setdefault((tr, ch), data[i]); i += 1
            elif hi == 0xd0: i += 1
            else: i += 2
    # karaoke (.kar-style) files put the words in text events (0x01) on a words track, after a few @ header lines
    if not lyr:
        body = [x for x in texts if not x[2].startswith('@') and x[0] > 0]
        if len(body) >= 40: lyr = body
    return notes, programs, names, lyr, fmt


NAME_RULES = [
    ('bgv', r'back|bgv|b\.v|bvox|choir|chor|coro|ooh|aah|harmon|bkg|bckg|backing|chorus vo|vocal ?2|vox ?2|voice ?2'),
    ('vocal', r'vocal|vox|voice|voz|voce|chant|sing|lead ?v|melod|melodie|melodia|tune|lyric|words|vocl|vcl|stimme|zang|lead$|^lead|soloist|sax ?melody'),
    ('solo', r'solo|improv'),
    ('hook', r'hook|riff|synth ?lead|lead ?synth|whistl|flute|piccolo|trumpet ?lead|lead ?gt|lead ?guitar|melody ?gt'),
    ('hstr', r'string|violin|viola|cello|orch|strng|str\b|vln|vla|pizz'),
    ('brass', r'brass|horn|trumpet|trombone|tpt|trb|bone|tuba|sax'),
    ('pad', r'pad|warm|sweep|choir pad'),
    ('keys', r'piano|rhodes|keys|organ|clav|wurli|e\.? ?piano|epiano|ep\b|vibes|vibra|marimba|harpsi|celest|bell'),
    ('chank', r'guitar|gtr|gt\b|git|chank|rhythm g|funk g|strat|wah'),
    ('bass', r'bass|bajo|basse'),
    ('drums', r'drum|perc|conga|bongo|kit|hat|snare|kick|tamb|shaker|cowbell|clap'),
]


def name_role(nm):
    nm = (nm or '').strip().lower()
    for role, rx in NAME_RULES:
        if re.search(rx, nm): return role
    return None


def prog_role(p):
    if p is None: return None
    if 0 <= p <= 7: return 'keys'
    if 8 <= p <= 15: return 'keys'      # chromatic perc (vibes, bells, marimba)
    if 16 <= p <= 23: return 'keys'     # organs, harmonica/accordion are 21-23 (often a melody: judged by shape)
    if 24 <= p <= 31: return 'chank'
    if 32 <= p <= 39: return 'bass'
    if 40 <= p <= 51: return 'hstr'
    if 52 <= p <= 54: return 'bgv'      # choir aahs, voice oohs, synth voice
    if p == 55: return 'other'          # orchestra hit
    if 56 <= p <= 63: return 'brass'    # trumpet .. synth brass
    if 64 <= p <= 79: return 'reed'     # sax, oboe, clarinet, flute, whistle, ocarina: a melody instrument
    if 80 <= p <= 87: return 'synlead'
    if 88 <= p <= 95: return 'pad'
    return 'other'


def measure(path):
    notes, programs, names, lyr, fmt = parse(path)
    pit = [n for n in notes if n['ch'] != 9]
    if not pit: return None
    end = max(n['start'] + n['dur'] for n in notes); nb = max(1, int(end // 4) + 1)
    by = collections.defaultdict(list)
    for n in pit: by[(n['tr'], n['ch'])].append(n)
    lyr_t = sorted(x[0] for x in lyr)
    # a name that three or more tracks share is the song's title (or the sequencer's), not the track's role
    nmc = collections.Counter((names.get(tr) or '').strip().lower() for (tr, ch) in by)
    first_lyr = lyr_t[0] if lyr_t else None
    out = []
    for (tr, ch), ns in by.items():
        if len(ns) < 8: continue
        ns.sort(key=lambda n: (n['start'], n['midi']))
        on = sorted({round(n['start'] * 8) / 8 for n in ns})
        grp = collections.Counter(round(n['start'] * 8) / 8 for n in ns)
        poly = sum(1 for k in grp if grp[k] >= 2) / len(grp)
        top = [max((n for n in ns if round(n['start'] * 8) / 8 == k), key=lambda n: n['midi']) for k in on]
        med = st.median(n['midi'] for n in ns)
        bars = sorted({int(n['start'] // 4) for n in ns})
        # lyric syllables that land on this track's note starts (within a 32nd), and the share of its starts that carry one
        lt = set()
        if lyr_t:
            import bisect
            for t in lyr_t:
                i = bisect.bisect_left(on, t - 0.125)
                if i < len(on) and abs(on[i] - t) <= 0.125: lt.add(on[i])
        lyr_hit = len(lt) / len(lyr_t) if lyr_t else None          # of all syllables, on this track
        lyr_cov = len(lt) / len(on) if lyr_t else None             # of this track's starts, with a syllable
        # exact bar repeats: share of bars whose (16th, pitch class) fingerprint occurs in another bar
        fp = collections.Counter()
        bfp = {}
        for b in bars:
            f = tuple(sorted((round((n['start'] % 4) * 4), n['midi'] % 12) for n in ns if int(n['start'] // 4) == b))
            bfp[b] = f; fp[f] += 1
        rep = sum(1 for b in bars if fp[bfp[b]] >= 2) / len(bars)
        uniq = len(fp) / len(bars)   # distinct bars per bar played: a riff has few, a verse-and-chorus melody many
        # 2-bar cell repeats (a riff that runs over two bars)
        fp2 = collections.Counter(); c2 = {}
        for b in bars:
            if b % 2: continue
            f = (bfp.get(b), bfp.get(b + 1)); c2[b] = f; fp2[f] += 1
        rep2 = sum(1 for b in c2 if fp2[c2[b]] >= 2) / len(c2) if c2 else 0
        # phrases of the top line: a rest of a quarter or more ends one
        ph = []; cur = None; last_end = None
        for n in top:
            if cur is None or n['start'] - last_end >= 1.0:
                if cur: ph.append(cur)
                cur = [n['start'], n['start'] + n['dur'], 1]
            else:
                cur[1] = max(cur[1], n['start'] + n['dur']); cur[2] += 1
            last_end = max(last_end or 0, n['start'] + n['dur']) if cur[2] > 1 else n['start'] + n['dur']
        if cur: ph.append(cur)
        steps = [abs(b['midi'] - a['midi']) for a, b in zip(top, top[1:]) if b['start'] - (a['start'] + a['dur']) < 1.0]
        mv = [x for x in steps if x > 0]
        out.append({
            'part': f't{tr}c{ch}', 'name': names.get(tr, ''), 'prog': programs.get((tr, ch)), 'ch': ch,
            'n': len(ns), 'onsets': len(on), 'med': med, 'lo': sorted(n['midi'] for n in ns)[len(ns) // 10],
            'hi': sorted(n['midi'] for n in ns)[9 * len(ns) // 10], 'poly': round(poly, 3),
            'dur16': round(st.median(n['dur'] * 4 for n in ns), 2), 'bars': len(bars), 'of': nb,
            'first_bar': bars[0], 'barset': bars, 'before_vocal': (sum(1 for b in bars if first_lyr is not None and b < first_lyr // 4) if first_lyr is not None else None),
            'lyr_hit': None if lyr_hit is None else round(lyr_hit, 3), 'lyr_cov': None if lyr_cov is None else round(lyr_cov, 3),
            'rep': round(rep, 3), 'rep2': round(rep2, 3), 'uniq': round(uniq, 3),
            'ph_beats': round(st.median(p[1] - p[0] for p in ph), 2) if ph else None, 'ph_notes': st.median(p[2] for p in ph) if ph else None,
            'ph_per8': round(len(ph) / max(1, len(bars)) * 8, 2),
            'step_pct': round(100 * sum(1 for x in mv if x <= 2) / len(mv), 1) if mv else None,
            'leap_pct': round(100 * sum(1 for x in mv if x >= 5) / len(mv), 1) if mv else None,
            'rep_note_pct': round(100 * sum(1 for x in steps if x == 0) / len(steps), 1) if steps else None,
            'name_role': None if nmc[(names.get(tr) or '').strip().lower()] >= 3 else name_role(names.get(tr, '')), 'prog_role': prog_role(programs.get((tr, ch))),
        })
    # doubling: share of a track's starts+pitch classes that another track also plays (unison/octave doubles)
    S = {o['part']: {(round(n['start'] * 8) / 8, n['midi'] % 12) for n in by[(int(o['part'][1:].split('c')[0]), o['ch'])]} for o in out}
    for o in out:
        best = 0; who = None
        for q in out:
            if q is o: continue
            x = len(S[o['part']] & S[q['part']]) / max(1, len(S[o['part']]))
            if x > best: best, who = x, q['part']
        o['dbl'] = round(best, 3); o['dbl_with'] = who
    return {'fmt': fmt, 'bars': nb, 'lyrics': len(lyr), 'first_lyric_bar': None if first_lyr is None else int(first_lyr // 4), 'tracks': out}


def inventory(root):
    exc = {e['file'] for e in json.load(open(os.path.join(HERE, '..', 'corpus-clean', 'excluded.json')))['excluded']}
    out = {}
    for w in [''] + sorted(d for d in os.listdir(root) if os.path.isdir(os.path.join(root, d))):
        for f in sorted(os.listdir(os.path.join(root, w))):
            if not f.endswith('.mid'): continue
            rel = (w + '/' + f) if w else f
            if rel in exc: continue
            try: m = measure(os.path.join(root, w, f))
            except Exception as e: m = {'err': str(e)}
            if m: m['world'] = w or 'classic'; out[rel[:-4]] = m
    return out


def show(inv, sub=''):
    for fid, m in inv.items():
        if sub and sub not in fid: continue
        if m.get('err'): print(fid, 'ERR', m['err']); continue
        print(f"== {fid}  [{m['world']}] bars={m['bars']} lyrics={m['lyrics']} first_lyric_bar={m['first_lyric_bar']}")
        for o in sorted(m['tracks'], key=lambda o: -o['med']):
            print(f"  {o['part']:<7} {o['name'][:18]:<18} p={str(o['prog']):>4} {str(o['name_role'] or '-'):<6}/{str(o['prog_role'] or '-'):<7} "
                  f"n={o['n']:<5} med={o['med']:<5} {o['lo']}-{o['hi']} poly={o['poly']:<5} dur={o['dur16']:<5} bars={o['bars']}/{m['bars']} "
                  f"first={o['first_bar']:<3} pre={o['before_vocal']} lyr={o['lyr_hit']}/{o['lyr_cov']} rep={o['rep']}/{o['rep2']} "
                  f"ph={o['ph_beats']}b/{o['ph_notes']}n x{o['ph_per8']} step={o['step_pct']} leap={o['leap_pct']} same={o['rep_note_pct']} dbl={o['dbl']}")


MELODIC_OUT = {'bass', 'drums'}


def melodic(o):
    return (o['n'] >= 16 and o['poly'] < 0.25 and 55 <= o['med'] <= 90 and o['name_role'] not in MELODIC_OUT
            and o['prog_role'] != 'bass' and not (o['prog'] is not None and o['prog'] >= 112))


def label(inv, over=None):
    """the rules (each choice carries its reason); over = {file id: {"vocal": [...], "hook": [...], "why": "..."}}"""
    over = over or {}
    out = {}
    for fid, m in inv.items():
        if m.get('err'): continue
        T = {o['part']: o for o in m['tracks']}
        why = []
        # 1. the sung melody
        voc = [o for o in m['tracks'] if o['lyr_cov'] is not None and o['lyr_cov'] >= 0.5 and o['lyr_hit'] >= 0.3 and o['poly'] < 0.5]
        if voc: why.append('vocal: lyrics on its notes')
        if not voc:
            voc = [o for o in m['tracks'] if o['name_role'] == 'vocal' and o['poly'] < 0.5]
            if voc: why.append('vocal: track name')
        if not voc:
            # a stand-in: the melodic track that sounds most like a song's melody (most bars, comes in after the intro,
            # many distinct bars, not a held line), any instrument but a named backing vocal
            C = [o for o in m['tracks'] if melodic(o) and o['name_role'] not in ('bgv', 'hook', 'hstr', 'brass', 'keys', 'chank', 'pad', 'solo')
                 and o['dur16'] < 6 and o['bars'] >= 0.25 * m['bars']]
            def sc(o):
                return (o['bars'] / m['bars']) + 0.6 * o['uniq'] + (0.25 if o['first_bar'] >= 3 else 0) + (0.2 if o['prog_role'] in ('reed', 'synlead', 'bgv') else 0) - (0.3 if o['rep2'] >= 0.98 and o['uniq'] < 0.15 else 0)
            if C:
                best = max(C, key=sc)
                if sc(best) >= 0.75: voc = [best]; why.append(f"vocal: stand-in by shape ({best['name'] or 'p' + str(best['prog'])})")
        vparts = [o['part'] for o in voc]
        vbars = set(b for o in voc for b in o['barset'])
        near = lambda b: b in vbars or b - 1 in vbars or b + 1 in vbars
        # 2. instrumental hooks: named, or a melodic riff that also plays where the voice does not
        hk = [o for o in m['tracks'] if o['name_role'] == 'hook' and o['part'] not in vparts and o['poly'] < 0.5]
        if hk: why.append('hook: track name')
        cand = []
        for o in m['tracks']:
            if o['part'] in vparts or o in hk or not melodic(o) or o['name_role'] in ('bgv', 'vocal', 'solo') or o['prog_role'] == 'bgv': continue
            if o['dbl_with'] in vparts and o['dbl'] >= 0.5: continue          # doubles the voice
            if o['bars'] < 8: continue
            outside = sum(1 for b in o['barset'] if not near(b)) / len(o['barset']) if vparts else 1.0
            if outside < 0.3 or o['rep'] < 0.7 or o['uniq'] > 0.4: continue
            cand.append((outside * o['rep'] * min(1, o['bars'] / 16), o))
        cand.sort(key=lambda x: -x[0])
        for s_, o in cand:
            if len(hk) >= 2: break
            if any(o['dbl_with'] == h['part'] and o['dbl'] >= 0.5 for h in hk): continue
            hk.append(o); why.append(f"hook: riff outside the voice ({o['name'] or 'p' + str(o['prog'])})")
        rec = {'world': m['world'], 'vocal': vparts, 'hook': [o['part'] for o in hk], 'why': why, 'src': 'rules'}
        if fid in over:
            rec.update({k: v for k, v in over[fid].items() if k in ('vocal', 'hook', 'why', 'conf')}); rec['src'] = 'review'
        out[fid] = rec
    return out


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'inventory': print(json.dumps(inventory(a[1])))
    elif a[0] == 'label': print(json.dumps(label(json.load(open(a[1])), json.load(open(a[2])) if len(a) > 2 else None), indent=0))
    elif a[0] == 'show': show(json.load(open(a[1])), a[2] if len(a) > 2 else '')
