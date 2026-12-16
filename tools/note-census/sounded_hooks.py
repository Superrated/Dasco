#!/usr/bin/env python3
"""CHECK B sounded layer: force the named high/lifted cards, snapshot,
run the live path, capture worklet posts — the pitches actually
sounded (register shift, C6 ceiling, quiet +-12 partners)."""
import argparse, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App
from rig_paths import DEFAULT_APP_ROOT
from validate_snapshots import LIVE_JS
from playwright.sync_api import sync_playwright

FORCE_JS = r'''(a) => {
  S.dealSeen = {}; revDeal(a.seed, PACKS.find(p => p.id === a.pack));
  const L = libPatterns('lead');
  const ix = L.findIndex(c => (c.name || '').split('·')[0].trim() === a.card);
  if (ix < 0) return { err: 'card not found' };
  L[ix].use();
  return { snap: JSON.parse(JSON.stringify(S)), tone: sndId('lead') };
}'''

CARDS = [('OCTAVE SHADOW', 'paris', 101), ('HIGH WHISTLE', 'italo', 202),
         ('ARCH SPARSE', 'paris', 303), ('FUNKY MELODY', 'philly', 404),
         ('GROWN', 'paris', 505), ('OCTAVE SHADOW', 'philly', 606),
         ('FUNKY MELODY', 'italo', 707), ('ARCH SPARSE', 'italo', 808)]

def main(app_root=DEFAULT_APP_ROOT):
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        for card, pack, seed in CARDS:
            app.fresh()
            f = app.ev(FORCE_JS, {'card': card, 'pack': pack, 'seed': seed})
            if f.get('err'):
                print(card, 'ERR', f['err'])
                continue
            app.fresh()
            C = app.ev(LIVE_JS, {'snap': f['snap']})
            mrec = {}
            for p, t, m, l, v in C['ev']:
                if p == 'lead':
                    st = (t - C['t0']) / C['d']
                    if 128 <= st < 256:
                        mrec[int(round(st)) - 128] = m
            posts = {}
            for q in C['posts']:
                if q['ev'] in ('hook2', 'hk', 'lead') and q['m'] is not None:
                    st = (q['t'] - C['t0']) / C['d']
                    if 128 <= st < 256:
                        posts.setdefault(int(round(st)) - 128, []).append(round(q['m']))
            import statistics
            plan = sorted(mrec.values())
            sounded = []
            partners = 0
            shifts = {}
            for s64, mm in mrec.items():
                cands = posts.get(s64)
                if not cands:
                    continue
                pm = min(cands, key=lambda x: abs(x - mm))
                sounded.append(pm)
                shifts[pm - mm] = shifts.get(pm - mm, 0) + 1
                if len(cands) > 1:
                    partners += 1
            print(f"{card} @ {pack} (tone={f['tone']}): planMedian="
                  f"{statistics.median(plan) if plan else '-'} "
                  f"soundedMedian={statistics.median(sounded) if sounded else '-'} "
                  f"planMax={max(plan) if plan else '-'} soundedMax={max(sounded) if sounded else '-'} "
                  f"shifts={shifts} multiPostSteps={partners}")
        app.close()

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    a = ap.parse_args()
    main(a.app_root)
