#!/usr/bin/env python3
"""CHECK A — line-level agreement (headline) + event-level census
(corrobation), on the MIDI harvest. Event classes use the app's own
three-rules doctrine via fitport.py (a faithful port of fitJointPass),
plus the FIT-blind classes: cross-octave pc contacts, same-part
contacts, bass-vs-chord on strong steps."""
import argparse, json, os, statistics, sys
from collections import Counter, defaultdict
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from midi_lib import parse_midi
import fitport
from rig_paths import DEFAULT_RUN_DIR, REPO_ROOT

PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr']
SPQ = 120

def load_grooves(run_dir=DEFAULT_RUN_DIR):
    run_dir = Path(run_dir)
    rows = [json.loads(l) for l in open(run_dir / 'harvest.jsonl')]
    out = []
    for r in rows:
        tracks, ppq = parse_midi(open(run_dir / r['mid'], 'rb').read())
        notes = {}
        for p in PARTS:
            ns = []
            for on, off, pitch, vel in tracks.get(p, []):
                st = on // SPQ
                if st >= 128:
                    continue
                ln = max(1, round((off - on) / SPQ))
                ns.append((st, pitch, min(ln, 128 - st)))
            notes[p] = sorted(ns)
        r['notes'] = notes
        out.append(r)
    return out

def pc_hist(notes):
    h = Counter()
    for st, p, ln in notes:
        h[p % 12] += ln
    return h

def dur_median_pitch(notes):
    ps = [p for st, p, ln in notes for _ in range(ln)]
    return statistics.median(ps) if ps else None

def main(run_dir=DEFAULT_RUN_DIR, source_root=REPO_ROOT):
    run_dir = Path(run_dir)
    fitport._load_ch(str(source_root))
    G = load_grooves(run_dir)
    print(f'{len(G)} grooves')
    line_stats = {p: Counter() for p in PARTS}
    examples = defaultdict(list)
    groove_line_bad = 0
    fit_tot = Counter()
    fit_grooves = Counter()
    pair_off = Counter()
    offender_rows = []
    bass_dis = Counter()
    for g in G:
        meta = g['meta']
        key = meta['key']
        ci = g['ci']
        hists = {p: pc_hist(g['notes'][p]) for p in PARTS}
        prog_pcs = set()
        for c in set(x for x in ci if x is not None):
            sp = fitport.spell_pcs(key, c)
            if sp:
                prog_pcs |= sp
        medians = {p: dur_median_pitch(g['notes'][p]) for p in PARTS}
        bad = False
        for p in PARTS:
            notes = g['notes'][p]
            if len(notes) < 4:
                line_stats[p]['too_few'] += 1
                continue
            line_stats[p]['measured'] += 1
            h = hists[p]
            tot = sum(h.values()) or 1
            band_support = set()
            for q in PARTS:
                if q != p:
                    band_support |= set(hists[q])
            foreign = sum(v for pc, v in h.items() if pc not in band_support) / tot
            outside = sum(v for pc, v in h.items() if pc not in prog_pcs) / tot
            if foreign > 0.10:
                line_stats[p]['foreign_pc>10%'] += 1
                examples[(p, 'foreign')].append((g['pack'], g['seed'], round(foreign, 2)))
                bad = True
            if outside > 0.10:
                line_stats[p]['outside_prog>10%'] += 1
                examples[(p, 'outside')].append((g['pack'], g['seed'], round(outside, 2)))
                bad = True
            # lanes, reference-anchored (hook-strings gap in references: -22..+48)
            lane = False
            if p == 'hstr' and medians['lead'] is not None and medians['hstr'] - medians['lead'] > 22:
                lane = True
            if p == 'lead' and medians['hstr'] is not None and medians['lead'] - medians['hstr'] > 48:
                lane = True
            if p == 'bass' and medians['keys'] is not None and medians['bass'] >= medians['keys']:
                lane = True
            if p in ('keys', 'chank') and medians['bass'] is not None and medians[p] < medians['bass'] + 12:
                lane = True
            if lane:
                line_stats[p]['lane_out'] += 1
                examples[(p, 'lane')].append((g['pack'], g['seed'],
                                              {q: medians[q] for q in PARTS}))
                bad = True
            # stay/follow: melodic lines only (median note < 8 steps)
            med_len = statistics.median([ln for _, _, ln in notes])
            if med_len < 8:
                bars_notes = defaultdict(list)
                for st, pt, ln in notes:
                    bars_notes[st // 16].append(pt % 12)
                bars_ci = [ci[b * 16] if ci[b * 16] is not None else ci[b * 16 + 15]
                           for b in range(8)]
                stay_div = 0
                for b in range(1, 8):
                    if len(bars_notes.get(b, [])) >= 3 and len(bars_notes.get(b - 1, [])) >= 3:
                        if bars_ci[b] != bars_ci[b - 1] and set(bars_notes[b]) == set(bars_notes[b - 1]):
                            stay_div += 1
                if stay_div >= 2:
                    line_stats[p]['stay_div>=2'] += 1
                    examples[(p, 'stay')].append((g['pack'], g['seed'], stay_div,
                                                  meta['cards'].get(p)))
                    bad = True
            # split context (spelled-fit per bar, duration-light: note counts)
            bars_notes = defaultdict(list)
            for st, pt, ln in notes:
                bars_notes[st // 16].append(pt % 12)
            bars_ci = [ci[b * 16] if ci[b * 16] is not None else ci[b * 16 + 15]
                       for b in range(8)]
            fits = Counter()
            nb = Counter()
            for b in range(8):
                ns = bars_notes.get(b, [])
                if len(ns) < 3:
                    continue
                for name, c in {'sound': bars_ci[b], 'home': bars_ci[0],
                                'next': bars_ci[min(7, b + 1)], 'prev': bars_ci[max(0, b - 1)]}.items():
                    sp = fitport.spell_pcs(key, c)
                    if sp:
                        fits[name] += sum(1 for pc in ns if pc in sp) / len(ns)
                        nb[name] += 1
            if nb['sound'] >= 4:
                fs = fits['sound'] / nb['sound']
                for alt in ('home', 'next', 'prev'):
                    fa = fits[alt] / nb[alt]
                    if fa - fs > 0.25 and fa > 0.6:
                        line_stats[p][f'split_{alt}'] += 1
                        examples[(p, f'split_{alt}')].append((g['pack'], g['seed'],
                                                              round(fs, 2), round(fa, 2)))
                        bad = True
        if bad:
            groove_line_bad += 1
        # ---- event level: the app's own doctrine, three modes ----
        allnotes = [{'p': p, 'm': m, 's': s, 'e': s + ln}
                    for p in PARTS for (s, m, ln) in g['notes'][p]]
        for mode in ('fit', 'xoct', 'same'):
            r = fitport.fit_pass(allnotes, key, ci, mode)
            fit_tot[f'{mode}_contacts'] += r['contacts']
            fit_tot[f'{mode}_legal'] += r['legal']
            fit_tot[f'{mode}_offender'] += r['offender']
            fit_tot[f'{mode}_passing'] += r['passing']
            fit_tot[f'{mode}_hard'] += r['offenderHard']
            if r['offender']:
                fit_grooves[f'{mode}_offender'] += 1
            if r['contacts']:
                fit_grooves[f'{mode}_any'] += 1
            if mode == 'fit':
                for pk, bp in r['byPair'].items():
                    pair_off[pk] += bp['offender']
                for o in r['offenders']:
                    offender_rows.append({'pack': g['pack'], 'seed': g['seed'],
                                          'cards': meta['cards'], **o})
            g[f'fit_{mode}'] = {k: r[k] for k in ('contacts', 'legal', 'offender', 'passing', 'offenderHard')}
        # bass vs chord on strong steps
        dis = 0
        strong = 0
        for st, pt, ln in g['notes']['bass']:
            if st % 4 == 0:
                strong += 1
                sp = fitport.spell_pcs(key, ci[st])
                if sp and (pt % 12) not in sp:
                    dis += 1
        bass_dis['strong_attacks'] += strong
        bass_dis['disagree'] += dis
        if dis:
            bass_dis['grooves_with'] += 1
    n = len(G)
    print(f'\nLINE-LEVEL headline: grooves with >=1 line disagreement: '
          f'{groove_line_bad}/{n} = {groove_line_bad/n:.1%}')
    for p in PARTS:
        s = line_stats[p]
        m = s['measured'] or 1
        print(f'  {p:6s} n={s["measured"]:3d} foreign={s["foreign_pc>10%"]} ({s["foreign_pc>10%"]/m:.0%}) '
              f'outsideProg={s["outside_prog>10%"]} ({s["outside_prog>10%"]/m:.0%}) '
              f'laneOut={s["lane_out"]} ({s["lane_out"]/m:.0%}) stayDiv={s["stay_div>=2"]} '
              f'splitHome={s["split_home"]} splitNext={s["split_next"]} splitPrev={s["split_prev"]}')
    for k in sorted(examples):
        print('   ex', k, examples[k][:3])
    print(f'\nEVENT-LEVEL (app doctrine, fitJointPass port) over {n} grooves:')
    for mode in ('fit', 'xoct', 'same'):
        print(f'  {mode:5s} contacts={fit_tot[f"{mode}_contacts"]} legal={fit_tot[f"{mode}_legal"]} '
              f'passing={fit_tot[f"{mode}_passing"]} OFFENDER={fit_tot[f"{mode}_offender"]} '
              f'(hard {fit_tot[f"{mode}_hard"]}) grooves_with_offender={fit_grooves[f"{mode}_offender"]} '
              f'({fit_grooves[f"{mode}_offender"]/n:.1%})')
    print('  offender pairs (fit mode):', pair_off.most_common(8))
    print(f'  bass strong-step disagreement: {bass_dis["disagree"]}/{bass_dis["strong_attacks"]} '
          f'attacks, grooves_with={bass_dis["grooves_with"]} ({bass_dis["grooves_with"]/n:.1%})')
    json.dump({'line_stats': {p: dict(line_stats[p]) for p in PARTS},
               'groove_line_bad': groove_line_bad, 'n': n,
               'fit_tot': dict(fit_tot), 'fit_grooves': dict(fit_grooves),
               'pair_off': {k: v for k, v in pair_off.items()},
               'bass_dis': dict(bass_dis)},
              open(run_dir / 'a_stats.json', 'w'), indent=1)
    json.dump(offender_rows, open(run_dir / 'a_offenders.json', 'w'), indent=1)
    print(f'\noffender rows saved: {len(offender_rows)}')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--run-dir', default=str(DEFAULT_RUN_DIR))
    ap.add_argument('--source-root', default=str(REPO_ROOT),
                    help='repository root containing src/js/00-core.js')
    a = ap.parse_args()
    main(a.run_dir, a.source_root)
