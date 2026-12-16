#!/usr/bin/env python3
"""FAST PASS B — hook register. For every hook card: force it in K dealer
contexts (revDeal + libPatterns use), capture the plan's lead notes
(revPlanNotes), and resolve the WRITTEN pitch of the same notes with the
app's own hookPitchRaw at the step's sounding chord. Displacement =
played - written. Per-card medians test Wim's hypothesis directly:
is the median played register above the written band, and is that
authored (written median itself high) or lifted (median displacement > 0)?"""
import argparse, json, os, statistics, sys, time
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App, CENSUS_JS
from rig_paths import DEFAULT_APP_ROOT, DEFAULT_RUN_DIR
from playwright.sync_api import sync_playwright

WRITTEN_JS = r'''(a) => {
  const keep = { key: S.key, scale: S.scale, slots: S.slots, SCALE: window.SCALE };
  try {
    S.key = a.key; S.scale = a.scale; S.slots = a.slots;
    window.SCALE = (SCALES[a.scale] || SCALES.aeolian).s.map(q => q);
    const out = {};
    a.pat.forEach((e, s) => {
      if (!e) return;
      const ci = a.ci[s];
      if (ci == null) return;
      try { out[s] = hookPitchRaw(JSON.parse(JSON.stringify(e)), ci, s); }
      catch (err) { out[s] = null; }
    });
    return out;
  } finally {
    S.key = keep.key; S.scale = keep.scale; S.slots = keep.slots; window.SCALE = keep.SCALE;
  }
}'''

def main(contexts=4, out_dir=DEFAULT_RUN_DIR, app_root=DEFAULT_APP_ROOT):
    K = contexts
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        names = app.ev("() => libPatterns('lead').map(x => x.name)")
        packs = app.ev('() => PACKS.map(p => p.id)')
        print(f'{len(names)} hook cards x {K} contexts')
        rows = []
        t0 = time.time()
        out = open(out_dir / 'hook_displacement_rows.jsonl', 'w')
        for ix, nm in enumerate(names):
            if ix and ix % 8 == 0:
                app.fresh()  # revPlanNotes churns audio contexts; refresh like card-sweep
            disp, writ, play = [], [], []
            for k in range(K):
                seed = 3000 + ix * 41 + k * 977
                args = {'seed': seed, 'pack': packs[(ix + k * 3) % len(packs)],
                        'forcePart': 'lead', 'forceIx': ix}
                try:
                    r = app.ev(CENSUS_JS, args)
                except Exception:
                    app.fresh()
                    try:
                        r = app.ev(CENSUS_JS, args)
                    except Exception as e2:
                        print(f'  card {ix} ctx {k} FAILED {str(e2)[:120]}', flush=True)
                        continue
                if r.get('err') or not r.get('meta'):
                    continue
                ci = r['ci']
                w = app.ev(WRITTEN_JS, {'pat': r['meta']['leadPat'], 'ci': ci,
                                        'key': r['meta']['key'], 'scale': r['meta']['scale'],
                                        'slots': r['meta']['slots']})
                lead_ev = {}
                for p, st, m, ln, v in r['ev']:
                    if p != 'lead':
                        continue
                    s = int(round(st)) % 64
                    if s not in lead_ev or v > lead_ev[s][1]:
                        lead_ev[s] = (m, v)
                for s, wp in w.items():
                    s = int(s)
                    if wp is None or s not in lead_ev:
                        continue
                    pp = lead_ev[s][0]
                    writ.append(wp); play.append(pp); disp.append(pp - wp)
            if disp:
                row = {'ix': ix, 'name': nm, 'n': len(disp),
                       'w_med': statistics.median(writ), 'p_med': statistics.median(play),
                       'd_med': statistics.median(disp),
                       'd_oct_up': sum(1 for d in disp if d >= 11) / len(disp),
                       'd_oct_dn': sum(1 for d in disp if d <= -11) / len(disp),
                       'd_pos': sum(1 for d in disp if d >= 3) / len(disp)}
                rows.append(row)
                out.write(json.dumps(row) + '\n'); out.flush()
            print(f'  card {ix} done, {time.time()-t0:.0f}s', flush=True)
        out.close()
        app.close()
    json.dump(rows, open(out_dir / 'hook_displacement_rows.json', 'w'), indent=1)
    print(f'\n== {len(rows)} cards measured ==')
    print('\n-- LIFTED: median displacement >= +3 (mechanism raises the card) --')
    for r in sorted([r for r in rows if r['d_med'] >= 3], key=lambda r: -r['d_med']):
        print(f"{r['name'][:44]:44s} n={r['n']:3d} written_med={r['w_med']:.0f} played_med={r['p_med']:.0f} d_med={r['d_med']:+.0f} octup={r['d_oct_up']:.2f}")
    print('\n-- AUTHORED HIGH: written median >= 74, displacement ~0 --')
    for r in sorted([r for r in rows if r['w_med'] >= 74 and abs(r['d_med']) < 3], key=lambda r: -r['w_med']):
        print(f"{r['name'][:44]:44s} n={r['n']:3d} written_med={r['w_med']:.0f} played_med={r['p_med']:.0f} d_med={r['d_med']:+.0f}")
    print('\n-- PLAYED HIGH overall: played median >= 76 --')
    for r in sorted([r for r in rows if r['p_med'] >= 76], key=lambda r: -r['p_med']):
        print(f"{r['name'][:44]:44s} n={r['n']:3d} written_med={r['w_med']:.0f} played_med={r['p_med']:.0f} d_med={r['d_med']:+.0f} octup={r['d_oct_up']:.2f} octdn={r['d_oct_dn']:.2f}")
    allw = [r['w_med'] for r in rows]; allp = [r['p_med'] for r in rows]; alld = [r['d_med'] for r in rows]
    print(f'\nGLOBAL: written median-of-medians {statistics.median(allw):.0f}, '
          f'played {statistics.median(allp):.0f}, displacement {statistics.median(alld):+.0f}; '
          f'cards with d_med>0: {sum(1 for d in alld if d>0)}/{len(alld)}, d_med>=+10: {sum(1 for d in alld if d>=10)}')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--contexts', type=int, default=4,
                    help='dealer contexts per hook card (the audit used 4)')
    ap.add_argument('--out-dir', default=str(DEFAULT_RUN_DIR))
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    a = ap.parse_args()
    main(a.contexts, a.out_dir, a.app_root)
