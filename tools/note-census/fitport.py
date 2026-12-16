#!/usr/bin/env python3
"""Faithful offline port of the app's own fitJointPass (50e-fit-report.js)
+ the FIT-blind classes the audit brief adds (cross-octave pc contacts,
same-part contacts). Spelled set per chord = chordPcs (CH t+v), matching
fitSpellPcs under the default colour path."""
import re

CH = []
def _load_ch(source_root):
    """Load the chord table from a repository root (the directory that
    contains src/js/00-core.js). The audit version hard-coded its bench
    worktree; the consolidated rig takes the repository root explicitly."""
    src = open(f'{source_root}/src/js/00-core.js').read()
    m = re.search(r'const CH = \[(.*?)\n\];', src, re.S)
    for e in re.finditer(r"\{ off: (\d+), t: \[([0-9, ]+)\], v: \[([0-9, ]+)\], n: '([^']+)' \}", m.group(1)):
        off = int(e.group(1))
        tones = [int(x) for x in e.group(2).split(',')] + [int(x) for x in e.group(3).split(',')]
        CH.append({'off': off, 'pcs': sorted({(off + q) % 12 for q in tones}), 'n': e.group(4)})
    return CH

def spell_pcs(key, ci):
    if ci is None or ci >= len(CH):
        return None
    return {(key + x) % 12 for x in CH[ci]['pcs']}

def _ci_at(cis, k):
    for j in range(min(k, len(cis) - 1), -1, -1):
        if cis[j] is not None:
            return cis[j]
    return None

def _spell_at(spell, k):
    for j in range(min(k, len(spell) - 1), -1, -1):
        if spell[j] is not None:
            return spell[j]
    return None

def fit_pass(notes, key, cis, mode='fit'):
    """notes: [{p, m, s, e}]. mode 'fit' = |dm|==1 cross-part (the app's
    doctrine); 'xoct' = pc-distance 1 but |dm| != 1, cross-part;
    'same' = |dm|==1 within one part."""
    spell = [spell_pcs(key, ci) for ci in cis]
    N = sorted(notes, key=lambda n: (n['s'], n['p'], n['m']))
    out = {'contacts': 0, 'legal': 0, 'offender': 0, 'passing': 0,
           'offenderHard': 0, 'byPair': {}, 'offenders': []}
    def spans_change(n):
        a = int(n['s'])
        b = max(a, int(n['e']) - 1)
        return any(_ci_at(cis, k) != _ci_at(cis, a) for k in range(a + 1, b + 1))
    for i, A in enumerate(N):
        for B in N[i + 1:]:
            if B['s'] >= A['e'] and B['s'] - A['e'] > 1:
                break
            dm = abs(B['m'] - A['m'])
            if mode == 'fit':
                if B['p'] == A['p'] or dm != 1:
                    continue
            elif mode == 'xoct':
                if B['p'] == A['p'] or dm == 1 or (B['m'] - A['m']) % 12 not in (1, 11):
                    continue
            elif mode == 'same':
                if B['p'] != A['p'] or dm != 1:
                    continue
            os_ = max(A['s'], B['s'])
            oe = min(A['e'], B['e'])
            ov = oe - os_
            if ov <= 0:
                continue
            k0 = int(os_)
            k1 = max(k0, int(oe) - 1)
            unspA = unspB = change = False
            ciPrev = _ci_at(cis, k0)
            for k in range(k0, k1 + 1):
                sp = _spell_at(spell, k)
                ci = _ci_at(cis, k)
                if ci != ciPrev:
                    change = True
                ciPrev = ci
                if not sp or (A['m'] % 12) not in sp:
                    unspA = True
                if not sp or (B['m'] % 12) not in sp:
                    unspB = True
            heldA = (A['e'] - A['s'] >= 4) or spans_change(A)
            heldB = (B['e'] - B['s'] >= 4) or spans_change(B)
            spelled = not unspA and not unspB
            cls = 'legal' if spelled else ('offender' if (heldA or heldB) else 'passing')
            hard = cls == 'offender' and ((unspA and heldA) or (unspB and heldB))
            pk = '×'.join(sorted((A['p'], B['p'])))
            bp = out['byPair'].setdefault(pk, {'contacts': 0, 'legal': 0, 'offender': 0, 'passing': 0})
            bp['contacts'] += 1
            bp[cls] += 1
            out['contacts'] += 1
            out[cls] += 1
            if hard:
                out['offenderHard'] += 1
            if cls == 'offender':
                out['offenders'].append({
                    'pair': pk, 'parts': [A['p'], B['p']], 'm': [A['m'], B['m']],
                    'bar': int(os_ // 16) + 1, 'step': os_, 'dur': ov,
                    'change': change, 'hard': hard,
                    'unspelled': [unspA, unspB], 'heldSide': [heldA, heldB]})
    out['offenders'].sort(key=lambda o: o['step'])
    return out
