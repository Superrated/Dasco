#!/usr/bin/env python3
"""Apply the section-5 flag rule to analysis/metrics.json:
outlier vs own family (beyond max(1.5xIQR, 2.5xMAD-scaled)) AND musical
materiality (>=2 dB level, >=2x or <=0.5x band share / floor ratio,
>=6 dB f0 prominence gap) OR an absolute fail (silence, clipping).
Groove-B rows (suffix __B) are judged inside their own family+groove
group when the group has >=8 members, else pooled with A.
Output: analysis/flags.json + a readable draft analysis/flags.md.
"""
import json, math, os, statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
rows = json.load(open(os.path.join(HERE, 'analysis', 'metrics.json')))

DB_KEYS = ['rms_db']
SHARE_KEYS = ['sh_sub', 'sh_low', 'sh_lomid', 'sh_mid', 'sh_harsh',
              'sh_bright', 'sh_air']
OTHER = ['centroid', 'f0prom_db', 'floor_ratio', 'corr', 'corr_low',
         'mono_loss_db', 'crest_db']


def lim(vals):
    med = st.median(vals)
    if len(vals) >= 4:
        q = st.quantiles(vals, n=4)
        iqr = q[2] - q[0]
    else:
        iqr = 0
    mad = st.median([abs(v - med) for v in vals])
    return med, max(1.5 * iqr, 2.5 * 1.4826 * mad)


def material(key, v, med):
    if key in DB_KEYS:
        return abs(v - med) >= 2.0
    if key in SHARE_KEYS:
        # ratio alone convicts noise floors: a share must also move by at
        # least 1% of total sustain energy to be musically material
        if med <= 0:
            return False
        r = v / med
        return (r >= 2.0 or r <= 0.5) and abs(v - med) >= 0.01
    if key == 'floor_ratio':
        if med <= 0:
            return False
        r = v / med
        return r >= 2.0 or r <= 0.5
    if key == 'f0prom_db':
        # one-sided: only a WEAK fundamental is a defect; a purer tone is not
        return (med - v) >= 6.0
    if key == 'centroid':
        return v >= 1.6 * med or v <= med / 1.6
    if key in ('corr', 'corr_low'):
        return abs(v - med) >= 0.35
    if key == 'mono_loss_db':
        return abs(v - med) >= 2.0
    if key == 'crest_db':
        return abs(v - med) >= 3.0
    return False


def severity(key, v, med):
    if key in DB_KEYS:
        d = abs(v - med)
        return 3 if d >= 6 else 2 if d >= 4 else 1
    if key in SHARE_KEYS or key == 'floor_ratio':
        r = v / med if med > 0 else 1
        r = max(r, 1 / r) if r > 0 else 9
        return 3 if r >= 3.5 else 2 if r >= 2.6 else 1
    if key == 'f0prom_db':
        d = med - v
        return 3 if d >= 12 else 2 if d >= 9 else 1
    return 2


def main():
    groups = {}
    for r in rows:
        g = (r['part'], r['suffix'])
        if len([x for x in rows if (x['part'], x['suffix']) == g]) < 8:
            g = (r['part'], '*')
        groups.setdefault(g, []).append(r)
    flags = []
    for g, members in groups.items():
        keys = DB_KEYS + SHARE_KEYS + [k for k in OTHER
                                       if any(k in m for m in members)]
        stats = {}
        for k in keys:
            vals = [m[k] for m in members if k in m]
            if len(vals) >= 5:
                stats[k] = lim(vals)
        for m in members:
            # absolute fails
            if m['rms_db'] < -60:
                flags.append({**pick(m), 'criterion': 'silence',
                              'evidence': 'MEASURED', 'dev': m['rms_db'],
                              'median': None, 'severity': 3})
            if m['clip_frac'] > 0.001:
                flags.append({**pick(m), 'criterion': 'clipping',
                              'evidence': 'MEASURED', 'dev': m['clip_frac'],
                              'median': 0, 'severity': 2})
            for k, (med, L) in stats.items():
                if k not in m or L <= 0:
                    continue
                v = m[k]
                if abs(v - med) > L and material(k, v, med):
                    flags.append({**pick(m), 'criterion': k,
                                  'evidence': 'MEASURED', 'dev': v,
                                  'median': med,
                                  'severity': severity(k, v, med)})
    flags.sort(key=lambda f: (-f['severity'], f['part'], f['id']))
    json.dump(flags, open(os.path.join(HERE, 'analysis', 'flags.json'), 'w'),
              indent=1)
    L = [f'# Render flags (MEASURED) — {len(flags)} flags\n']
    for f in flags:
        L.append(f"- sev{f['severity']} {f['part']}/{f['id']}{f['suffix'] or ' A'} "
                 f"{f['criterion']}: {f['dev']} vs family median {f['median']}")
    open(os.path.join(HERE, 'analysis', 'flags.md'), 'w').write('\n'.join(L))
    print('\n'.join(L))


def pick(m):
    return {'part': m['part'], 'id': m['id'], 'suffix': m['suffix']}


if __name__ == '__main__':
    main()
