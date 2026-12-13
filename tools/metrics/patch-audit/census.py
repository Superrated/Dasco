#!/usr/bin/env python3
"""Static census from analysis/tables.json: per-family parameter spreads and
outliers (median +/- 1.5xIQR or 2.5xMAD), per the audit rubric. PROXY
evidence only — flags here are latent risks until a render agrees."""
import json, os, statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
T = json.load(open(os.path.join(HERE, 'analysis', 'tables.json')))


def spread(vals):
    v = sorted(vals)
    med = st.median(v)
    if len(v) >= 4:
        q1, q3 = st.quantiles(v, n=4)[0], st.quantiles(v, n=4)[2]
        iqr = q3 - q1
    else:
        iqr = 0
    mad = st.median([abs(x - med) for x in v]) if v else 0
    return med, iqr, mad


def outliers(named, key=None):
    """named: list of (id, value). Returns rows outside med +/- max(1.5*IQR,
    2.5*MAD-scaled)."""
    vals = [v for _, v in named if isinstance(v, (int, float))]
    if len(vals) < 5:
        return [], spread(vals) if vals else (0, 0, 0)
    med, iqr, mad = spread(vals)
    lim = max(1.5 * iqr, 2.5 * 1.4826 * mad)
    if lim <= 0:
        return [], (med, iqr, mad)
    out = [(i, v) for i, v in named
           if isinstance(v, (int, float)) and abs(v - med) > lim]
    return out, (med, iqr, mad)


def main():
    L = []
    w = L.append
    hk = T['HOOK2']
    w('# Static census (PROXY) — from effective runtime tables\n')
    w(f'HOOK2 patches dumped from the running page: {len(hk)}\n')
    keys = ['out', 'cut', 'res', 'drv', 'fe', 'cho', 'pl', 'a', 'r', 'vel',
            'drift', 'gl']
    for k in keys:
        named = [(i, p.get(k)) for i, p in hk.items()
                 if isinstance(p, dict) and p.get(k) is not None]
        out, (med, iqr, mad) = outliers(named)
        w(f'## HOOK2 .{k}: median {med} IQR {iqr:.3g} MAD {mad:.3g} (n={len(named)})')
        for i, v in out:
            w(f'- OUTLIER {i}: {v}')
        w('')
    # layers / unison / detune census
    named = [(i, len(p.get('L') or [])) for i, p in hk.items() if isinstance(p, dict)]
    w(f'## HOOK2 layer counts: {sorted(set(v for _, v in named))} '
      f'(dx patches have L=0: {sum(1 for _, v in named if v == 0)})')
    det = [(i, max([abs(l.get("det") or 0) for l in (p.get("L") or [])] or [0]))
           for i, p in hk.items() if isinstance(p, dict)]
    out, sp = outliers(det)
    w(f'## HOOK2 max layer detune (cents): median {sp[0]} — outliers:')
    for i, v in out:
        w(f'- OUTLIER {i}: {v}')
    w('')
    # TRIM census
    w('# TRIM (dB, negative = quieter) per family\n')
    for part, tab in T['TRIM'].items():
        if not isinstance(tab, dict):
            continue
        named = [(i, v) for i, v in tab.items() if isinstance(v, (int, float))]
        if not named:
            continue
        out, (med, iqr, mad) = outliers(named)
        rng = f"{min(v for _, v in named)}..{max(v for _, v in named)}"
        w(f'## TRIM {part}: median {med} dB, range {rng} (n={len(named)})')
        for i, v in out:
            w(f'- OUTLIER {i}: {v} dB')
        w('')
    # GTRP
    w('# GTRP (chank) census\n')
    for k in ['hp', 'lp', 'cab', 'dbl', 'wah', 'ph', 'ch']:
        named = [(i, p.get(k)) for i, p in T['GTRP'].items()
                 if isinstance(p, dict) and p.get(k) is not None]
        out, (med, iqr, mad) = outliers(named)
        w(f'## GTRP .{k}: median {med} (n={len(named)})')
        for i, v in out:
            w(f'- OUTLIER {i}: {v}')
        w('')
    g_named = [(i, (p.get('g') or {}).get('ring')) for i, p in T['GTRP'].items()
               if isinstance(p, dict)]
    out, sp = outliers(g_named)
    w(f'## GTRP g.ring: median {sp[0]} — outliers:')
    for i, v in out:
        w(f'- OUTLIER {i}: {v}')
    w('')
    # STRP
    w('# STRP (strings) census\n')
    for k in ['reg', 'a', 'sh']:
        named = [(i, p.get(k)) for i, p in T['STRP'].items()
                 if isinstance(p, dict) and p.get(k) is not None]
        out, (med, iqr, mad) = outliers(named)
        w(f'## STRP .{k}: median {med} (n={len(named)})')
        for i, v in out:
            w(f'- OUTLIER {i}: {v}')
        w('')
    w('## STR_LV (strings level trims):')
    w(f'{T["STR_LV"]}')
    w('')
    w('## LEAD_TRIM_323:')
    w(f'{T["LEAD_TRIM_323"]}')
    open(os.path.join(HERE, 'analysis', 'census.md'), 'w').write('\n'.join(L))
    print('census.md written,', len(L), 'lines')


if __name__ == '__main__':
    main()
