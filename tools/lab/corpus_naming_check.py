#!/usr/bin/env python3
"""IS THE PART NAMING RIGHT? (align-to-corpus plan, stage 0.) corpus_sections.py names every MIDI track from its General
MIDI program and its track name. This prints, for a spread of records, what each track was called and why, so a human
can check "is 'hook' the melody, is 'strings' strings" without opening 20 files; and counts over ALL records how often
the guesses were weak.

    python3 tools/lab/corpus_naming_check.py PATH/corpus/disco-reference-midi/midi [--n=20] [--seed=1] [--all]

Per track: the label, WHY (name word / GM program / register / fallback), program, the track's own name, notes in the
8-bar section, median pitch. 'WEAK' marks a label that rests on a guess: a bass from register alone, a lead picked as the
highest leftover part, keys from program 0 (a piano that may be playing bass or strings), two tracks both called bass.
Prints numbers only to stdout; nothing is written. The MIDI stays in the private corpus repo.
"""
import sys, os, json, random, collections, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import corpus_sections as CS

WMAP = {'philly': 'live', 'sunset': 'live', 'classic': 'live', 'rink': 'boogie', 'garage': 'boogie', 'italo': 'italo', 'cosmic': 'italo',
        'munich': 'italo', 'paris': 'house', 'jack': 'house', 'modern': 'house', 'plateau': 'house'}


def why(ns, label, lab_all):
    """the reason a track got its label, mirroring corpus_sections.name_parts"""
    prog = ns[0].get('prog'); nm = (ns[0].get('name') or '').lower(); med = st.median(n['midi'] for n in ns)
    has = lambda *w: [x for x in w if x in nm]
    if label == 'bass':
        if has('bass'): return 'name', False
        if prog is not None and 32 <= prog <= 39: return 'program', False
        return 'REGISTER only (median %d)' % med, True
    if label == 'lead':
        if has('vocal', 'vox', 'lead', 'melody', 'voice'): return 'name', False
        if prog is not None and 80 <= prog <= 87: return 'program (synth lead)', False
        return 'FALLBACK: highest leftover part', True
    if label == 'hstr':
        return ('name' if has('string', 'violin', 'viola', 'cello', 'orchestra') else 'program'), False
    if label == 'chank':
        return ('name' if has('guitar', 'gtr') else 'program'), False
    if label == 'keys':
        if has('piano', 'rhodes', 'keys', 'organ', 'clav', 'wurli', 'epiano', 'e.piano'): return 'name', False
        return 'program %s' % prog + (' (program 0: any piano, may play bass or strings)' if prog == 0 else ''), prog == 0
    return 'other', False


def inspect(path):
    notes = CS.parse(path); lab = CS.name_parts(notes)
    by = collections.defaultdict(list)
    for n in notes:
        if n['ch'] != 9: by[n['part']].append(n)
    rows = []
    for p, ns in sorted(by.items()):
        L = lab[p]; w, weak = why(ns, L, lab)
        rows.append({'track': p, 'label': L, 'why': w, 'weak': weak, 'prog': ns[0].get('prog'), 'name': ns[0].get('name') or '', 'notes': len(ns),
                     'med': st.median(n['midi'] for n in ns), 'lo': min(n['midi'] for n in ns), 'hi': max(n['midi'] for n in ns)})
    return rows


def main(a):
    root = a[0]; opts = {x.split('=')[0]: (x.split('=', 1) + [''])[1] for x in a if x.startswith('--')}
    exc = {e['file'] for e in json.load(open(os.path.join(HERE, '..', 'corpus-clean', 'excluded.json')))['excluded']}
    files = []
    for w in [''] + sorted(d for d in os.listdir(root) if os.path.isdir(os.path.join(root, d))):
        for f in sorted(os.listdir(os.path.join(root, w))):
            rel = (w + '/' + f) if w else f
            if f.endswith('.mid') and rel not in exc: files.append((w or 'classic', rel))
    byw = collections.defaultdict(list)
    for w, rel in files: byw[WMAP.get(w, '?')].append((w, rel))
    rnd = random.Random(int(opts.get('--seed') or 1)); pick = []
    n = int(opts.get('--n') or 20)
    for wd in sorted(byw): pick += rnd.sample(byw[wd], min(len(byw[wd]), n // 4))
    stats = collections.Counter(); N = 0
    for w, rel in (files if '--all' in a else pick):
        try: rows = inspect(os.path.join(root, w if w != 'classic' or os.path.isdir(os.path.join(root, 'classic')) else '', os.path.basename(rel)))
        except Exception as e: continue
        N += 1
        labs = collections.Counter(r['label'] for r in rows)
        if labs['bass'] > 1: stats['two or more bass tracks'] += 1
        if any(r['label'] == 'lead' and r['weak'] for r in rows): stats['lead from fallback'] += 1
        if any(r['label'] == 'bass' and r['weak'] for r in rows): stats['bass from register only'] += 1
        if any(r['label'] == 'keys' and r['weak'] for r in rows): stats['keys from program 0 only'] += 1
        if not any(r['label'] == 'hstr' for r in rows): stats['no strings track'] += 1
        if not any(r['label'] == 'chank' for r in rows): stats['no guitar track'] += 1
        oth = sum(r['notes'] for r in rows if r['label'] == 'other'); tot = sum(r['notes'] for r in rows)
        stats['notes left out as "other" (sum %)'] += 100 * oth / max(1, tot)
        if '--all' not in a:
            print(f"\n{rel}  [{WMAP.get(w)}]")
            for r in rows:
                print(f"   {r['label']:<6}{'WEAK ' if r['weak'] else '     '}{r['notes']:>5} notes  med {r['med']:>5.0f} ({r['lo']}-{r['hi']})  prog {str(r['prog']):>4}  '{r['name'][:28]}'  <- {r['why']}")
    print(f"\n{N} records read. Over these records:")
    for k, v in stats.items():
        print(f"   {k}: {v / N:.1f}%" if k.startswith('notes left') else f"   {k}: {v} ({100 * v / N:.0f}%)")


if __name__ == '__main__':
    main(sys.argv[1:])
