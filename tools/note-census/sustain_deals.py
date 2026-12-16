#!/usr/bin/env python3
"""FAST PASS C — strings sustain matching, data + deal sample only.
Classifies patches from the STRP source data (decay behaviour of the voice
that plays a written line note), classifies dealt strings cards by their
dealt pattern's note-length profile, and cross-tabulates real revDeal
pairings. No play-path capture (that is the detailed pass)."""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App, DEAL_JS
from rig_paths import DEFAULT_APP_ROOT, DEFAULT_RUN_DIR
from playwright.sync_api import sync_playwright

# Patch sustain classes for LINE notes, from source (44f-patch-data.js STRP,
# 42-voices.js hsNote routing, 45-sounds.js note functions, mi-worklet STRPATCH):
#  - pk patches (pstr sus .85 / pstrhi .80 / pbrsec .68 / pfmstr .90) play the
#    line through the Plaits voice with len honoured -> SUSTAINING
#  - hsP patches + orch (no line fn) play through the worklet 'hs' voice,
#    ttl = written len, sustain level .85 -> SUSTAINING
#  - custom line() patches ignore the written len; the note dies on the
#    function's own decay -> DECAYING (audible ring in seconds)
PATCH = {
    'pstr': ('SUS', 'Plaits sus .85'), 'pstrhi': ('SUS', 'Plaits sus .80'),
    'pbrsec': ('SUS', 'Plaits sus .68'), 'pfmstr': ('SUS', 'Plaits sus .90'),
    'solina': ('SUS', 'hs voice'), 'philly': ('SUS', 'hs voice'),
    'obx': ('SUS', 'hs voice'), 'juno': ('SUS', 'hs voice'),
    'polysix': ('SUS', 'hs voice'), 'violins': ('SUS', 'hs voice'),
    'orch': ('SUS', 'hs voice (stab is a hit by design)'),
    'pizz': ('DEC', 0.45), 'spicc': ('DEC', 0.37), 'marimba': ('DEC', 1.12),
    'celesta': ('DEC', 1.4), 'harp': ('DEC', 2.2), 'glass': ('DEC', 2.5),
}

def pat_profile(pat):
    """Note-length profile of a dealt strings pattern (64 steps)."""
    if not pat:
        return None
    line = [(i, e.get('len') or 0) for i, e in enumerate(pat)
            if e and e.get('t') in ('line', 'swell', 'ost')]
    hits = sum(1 for e in pat if e and e.get('t') in ('hit', 'stab'))
    cm = sum(1 for e in pat if e and e.get('t') == 'cm')
    held_steps = sum(l for _, l in line)
    long_steps = sum(l for _, l in line if l >= 8)
    return {'line_notes': len(line), 'max_len': max([l for _, l in line] or [0]),
            'held_steps': held_steps, 'long_share': (long_steps / held_steps) if held_steps else 0,
            'hits': hits, 'cm': cm}

def card_class(prof):
    if not prof:
        return 'no-line'
    if prof.get('cm'):
        return 'countermelody'
    if prof['held_steps'] == 0:
        return 'no-line'
    if prof['long_share'] >= 0.5:
        return 'sustained'
    if prof['long_share'] <= 0.1 and prof['max_len'] <= 6:
        return 'articulated'
    return 'mixed'

def main(out_path=None, app_root=DEFAULT_APP_ROOT, deals_per_pack=12):
    out_path = out_path or (DEFAULT_RUN_DIR / 'sustain_deals.json')
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        packs = app.ev('() => PACKS.map(p => p.id)')
        print('packs:', packs)
        deals = []
        for pk in packs:
            for s in range(deals_per_pack):
                m = app.ev(DEAL_JS, {'seed': 1000 + s * 137, 'pack': pk})
                prof = pat_profile(m['pat']['hstr'])
                deals.append({'pack': pk, 'era': m['era'], 'title': m['cards']['hstr']['title'],
                              'style': (m['spec']['hstr'] or {}).get('style') or m['cards']['hstr']['title'],
                              'snd': m['strSnd'], 'prof': prof, 'class': card_class(prof)})
        app.close()
    from pathlib import Path
    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    json.dump(deals, open(out_path, 'w'), indent=1)
    # per-style aggregate profile (median over deals)
    from statistics import median
    by_style = {}
    for d in deals:
        by_style.setdefault(d['style'], []).append(d)
    print('\n== card classes (dealt-pat profile, median over deals) ==')
    style_class = {}
    for st, ds in sorted(by_style.items()):
        ls = median([d['prof']['long_share'] for d in ds if d['prof']])
        ml = median([d['prof']['max_len'] for d in ds if d['prof']])
        agg = {'line_notes': 1, 'max_len': ml, 'held_steps': 1, 'long_share': ls, 'hits': 0}
        style_class[st] = card_class(agg)
        print(f'{st:12s} n={len(ds):3d} long_share={ls:.2f} max_len={ml:5.1f} -> {style_class[st]}')
    print('\n== pairing table (applied card, revDeal top pick) ==')
    from collections import Counter
    pair = Counter((d['class'], PATCH[d['snd']][0]) for d in deals)
    tot = len(deals)
    for k in sorted(pair):
        print(f'{k[0]:12s} x {k[1]} : {pair[k]:3d}  ({100*pair[k]/tot:.1f}%)')
    mism = [d for d in deals if d['class'] == 'sustained' and PATCH[d['snd']][0] == 'DEC']
    print(f'\nMISMATCH sustained-card x decaying-patch: {len(mism)} / {tot} deals '
          f'({100*len(mism)/tot:.1f}%); of sustained-card deals: '
          f'{sum(1 for d in deals if d["class"]=="sustained")} total')
    print(Counter((d['style'], d['snd']) for d in mism).most_common(12))
    print('\nsnd distribution:', Counter(d['snd'] for d in deals).most_common())

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--out', help='output JSON (default: <rig>/runs/latest/sustain_deals.json)')
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    ap.add_argument('--per-pack', type=int, default=12)
    a = ap.parse_args()
    main(a.out, a.app_root, a.per_pack)
