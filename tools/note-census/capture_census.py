#!/usr/bin/env python3
"""The shared detailed census: N revDeal grooves across all packs, full
play-plan capture (revPlanNotes/MREC + per-step sounding chord). Serves
detailed A (rub scan), B (dealt register distribution), C (pairing at
scale). Incremental JSONL so a crash loses nothing."""
import argparse, json, os, sys, time
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App, CENSUS_JS
from rig_paths import DEFAULT_APP_ROOT, DEFAULT_RUN_DIR
from playwright.sync_api import sync_playwright

def main(n_per_pack=30, out_path=None, seed0=7000, app_root=DEFAULT_APP_ROOT,
         packs=None):
    out_path = Path(out_path) if out_path else Path(DEFAULT_RUN_DIR) / 'census.jsonl'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    selected = set(packs) if packs else None
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        packs_all = app.ev('() => PACKS.map(p => p.id)')
        out = open(out_path, 'w')
        done = 0
        t0 = time.time()
        for pi, pk in enumerate(packs_all):
            if selected and pk not in selected:
                continue
            for k in range(n_per_pack):
                if done and done % 40 == 0:
                    app.fresh()
                seed = seed0 + pi * 1000 + k * 37
                args = {'seed': seed, 'pack': pk}
                try:
                    r = app.ev(CENSUS_JS, args)
                except Exception:
                    app.fresh()
                    try:
                        r = app.ev(CENSUS_JS, args)
                    except Exception as e2:
                        print(f'{pk}/{seed} FAILED {str(e2)[:100]}', flush=True)
                        continue
                if r.get('err') or not r.get('meta'):
                    print(f'{pk}/{seed} ERR {r.get("err")}', flush=True)
                    continue
                out.write(json.dumps(r) + '\n'); out.flush()
                done += 1
                if done % 25 == 0:
                    print(f'{done} grooves, {time.time()-t0:.0f}s', flush=True)
        out.close()
        app.close()
        print(f'DONE {done} grooves in {time.time()-t0:.0f}s')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--per-pack', type=int, default=30)
    ap.add_argument('--seed0', type=int, default=7000)
    ap.add_argument('--out', help='output JSONL (default: <rig>/runs/latest/census.jsonl)')
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    ap.add_argument('--packs', help='comma-separated pack ids (default: all)')
    a = ap.parse_args()
    main(a.per_pack, a.out, a.seed0, a.app_root,
         a.packs.split(',') if a.packs else None)
