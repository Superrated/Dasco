#!/usr/bin/env python3
"""Feature extraction for the brute-force study. Definitions follow
render50-comparison-2026-12-13.md exactly (see report). Input: JSONL records
from bf.py. Output: per-record feature dicts."""
import json, math
from bisect import bisect_left, bisect_right

PARTS = ['drums', 'perc', 'bass', 'keys', 'chank', 'lead', 'hstr']
PITCHED = [2, 3, 4, 5, 6]  # bass keys chank lead hstr


def features(rec, bars=8):
    ev = rec['ev']
    d_ms = rec.get('d', 0.125) * 1000.0
    by_part = {}
    for p, s, m, dur in ev:
        by_part.setdefault(p, []).append((s, s + dur, m))
    pitched = []
    for p in PITCHED:
        for s, e, m in by_part.get(p, []):
            pitched.append((s, e, m, p))
    pitched.sort()
    starts = [n[0] for n in pitched]
    n_pitched = len(pitched)
    clash = held = 0
    for idx, (s, e, m, p) in enumerate(pitched):
        lo = bisect_left(starts, s - 4.0)  # durations rarely exceed 4 steps; widened below by end check
        hi = bisect_right(starts, e)
        hit = hit_held = False
        for q in range(max(0, lo), min(len(pitched), hi)):
            if q == idx:
                continue
            s2, e2, m2, p2 = pitched[q]
            if p2 == p or abs(m2 - m) != 1:
                continue
            ov = min(e, e2) - max(s, s2)
            if ov > 0:
                hit = True
                if ov >= 1.0:
                    hit_held = True
                    break
        # notes starting before s-4 with long durations: rare (pads) — check a small back-window too
        if not hit:
            for q in range(max(0, lo - 40), lo):
                s2, e2, m2, p2 = pitched[q]
                if p2 == p or abs(m2 - m) != 1:
                    continue
                ov = min(e, e2) - max(s, s2)
                if ov > 0:
                    hit = True
                    if ov >= 1.0:
                        hit_held = True
                    break
        clash += hit
        held += hit_held
    sc = set(rec['sc'])
    rub = 0
    for s, e, m, p in pitched:
        pc = m % 12
        if pc not in sc and any((pc - k) % 12 in (1, 11) for k in sc):
            rub += 1
    cnt = {PARTS[p]: len(by_part.get(p, [])) / bars for p in range(7)}
    bass = sorted(by_part.get(2, []))
    jumps = sum(1 for a, b in zip(bass, bass[1:]) if abs(b[2] - a[2]) == 12)
    root_pc = rec['root'] % 12
    broot = sum(1 for s, e, m in bass if m % 12 == root_pc)
    lead = by_part.get(5, [])
    lead_bars = {int(s // 16) for s, e, m in lead if s < bars * 16}
    med_lead = None
    if lead:
        ms = sorted(m for s, e, m in lead)
        med_lead = ms[len(ms) // 2]
    offs = [abs(s - round(s)) * d_ms for s, e, m in by_part.get(0, [])]
    return {
        'clash': 100.0 * clash / n_pitched if n_pitched else 0.0,
        'held': 100.0 * held / n_pitched if n_pitched else 0.0,
        'rub': 100.0 * rub / n_pitched if n_pitched else 0.0,
        'n_pitched': n_pitched,
        'pitched_bar': n_pitched / bars,
        'bass_bar': cnt['bass'], 'keys_bar': cnt['keys'], 'chank_bar': cnt['chank'],
        'lead_bar': cnt['lead'], 'hstr_bar': cnt['hstr'], 'perc_bar': cnt['perc'],
        'drums_bar': cnt['drums'],
        'bass_jumps': jumps / bars,
        'bass_root_share': broot / len(bass) if bass else 0.0,
        'hook_present': 1 if lead else 0,
        'hook_rest_share': 1 - len(lead_bars) / bars,
        'hook_median': med_lead,
        'drum_off_ms': sum(offs) / len(offs) if offs else 0.0,
    }


def load(path):
    out = []
    for line in open(path):
        line = line.strip()
        if line:
            out.append(json.loads(line))
    return out


if __name__ == '__main__':
    import sys
    recs = load(sys.argv[1])
    ok = [r for r in recs if r.get('ev')]
    print(f'{len(ok)}/{len(recs)} records with events')
    if ok:
        f = features(ok[0])
        print({k: (round(v, 2) if isinstance(v, float) else v) for k, v in f.items()})
        print('parts seen:', sorted({e[0] for r in ok for e in r['ev']}))
        print('sample cards:', ok[0].get('cards'))
        print('sample wid:', ok[0].get('wid'), '| root:', ok[0].get('root'), '| d:', ok[0].get('d'))
