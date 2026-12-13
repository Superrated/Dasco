#!/usr/bin/env python3
"""Part C: ear-model feasibility. Labelled TODAY v1.763 items, both sides rendered
on the v1.763 tree. Two tasks: (1) pairwise side preference from feature deltas,
(2) stars (>=4 vs <=3) from item-mean features. Logistic regression, LOO-CV,
everything standardised inside each fold."""
import json, math
import numpy as np
from scipy.optimize import minimize
from analyze import load, features
from labels import LABELS

FEATS = ['clash', 'held', 'rub', 'pitched_bar', 'bass_jumps', 'lead_bar', 'perc_bar', 'drum_off_ms']

recs = [r for r in load('partC.jsonl') if r.get('ev')]
F = {}
for r in recs:
    mx = max(s for p, s, m, d in r['ev'])
    bars = max(8, math.ceil((mx + 1) / 16))
    F[(r['id'], r['side'])] = features(r, bars=bars)
print(f'rendered sides: {len(F)} of {2 * len(LABELS)} expected')
missing = [(i, s) for i in LABELS for s in (0, 1) if (i, s) not in F]
if missing:
    print('MISSING:', missing)

def vec(key):
    return np.array([F[key][f] for f in FEATS], dtype=float)

def fit_logreg(X, y, lam=1.0):
    mu, sd = X.mean(0), X.std(0) + 1e-9
    Xs = (X - mu) / sd
    def nll(w):
        z = Xs @ w[1:] + w[0]
        ll = np.sum(y * (-np.logaddexp(0, -z)) + (1 - y) * (-np.logaddexp(0, z)))
        return -ll + lam * np.sum(w[1:] ** 2)
    res = minimize(nll, np.zeros(X.shape[1] + 1), method='BFGS')
    return res.x, mu, sd

def pred_logreg(model, X):
    w, mu, sd = model
    return 1 / (1 + np.exp(-(((X - mu) / sd) @ w[1:] + w[0])))

# ---- task 1: pairwise preference ----
pairs = []
for id_, (stars, winner, polluted, note) in LABELS.items():
    if winner is None or id_ == 'cabasa-shaker':
        continue
    if (id_, 0) in F and (id_, 1) in F:
        pairs.append((id_, vec((id_, winner)), vec((id_, 1 - winner)), polluted))
print(f'\npairwise pairs: {len(pairs)}')
def loo_pairwise(subset):
    X = np.array([w - l for _, w, l, _ in subset] + [l - w for _, w, l, _ in subset])
    y = np.array([1] * len(subset) + [0] * len(subset))
    idx = list(range(len(subset))) + list(range(len(subset)))
    correct = 0
    for t in range(len(subset)):
        tr = [k for k in range(2 * len(subset)) if idx[k] != t]
        m = fit_logreg(X[tr], y[tr])
        # predict the held-out pair: score its (winner-loser) delta
        d = subset[t][1] - subset[t][2]
        pw = pred_logreg(m, d)
        correct += pw > 0.5
    return correct / len(subset)
acc_all = loo_pairwise(pairs)
clean = [p for p in pairs if not p[3]]
acc_clean = loo_pairwise(clean)
print(f'pairwise LOO accuracy: all {len(pairs)} pairs {acc_all*100:.0f}% | clean {len(clean)} pairs {acc_clean*100:.0f}% | chance 50%')
X = np.array([w - l for _, w, l, _ in pairs] + [l - w for _, w, l, _ in pairs])
y = np.array([1] * len(pairs) + [0] * len(pairs))
w, mu, sd = fit_logreg(X, y)
print('pairwise coefficients (per +1 SD of winner-minus-loser delta; + = winner had more):')
for f, c in sorted(zip(FEATS, w[1:]), key=lambda t: -abs(t[1])):
    print(f'   {f:<12} {c:+.2f}')

# ---- task 2: stars ----
rows = []
for id_, (stars, winner, polluted, note) in LABELS.items():
    if (id_, 0) in F and (id_, 1) in F:
        rows.append((id_, stars, (vec((id_, 0)) + vec((id_, 1))) / 2))
X = np.array([r[2] for r in rows]); y = np.array([1 if r[1] >= 4 else 0 for r in rows])
base = max(y.mean(), 1 - y.mean())
correct = 0
for t in range(len(rows)):
    tr = [k for k in range(len(rows)) if k != t]
    m = fit_logreg(X[tr], y[tr])
    correct += (pred_logreg(m, X[t]) > 0.5) == y[t]
print(f'\nstars task: n={len(rows)}  LOO accuracy {correct/len(rows)*100:.0f}%  majority baseline {base*100:.0f}%')
w, mu, sd = fit_logreg(X, y)
print('stars coefficients (per +1 SD; + = more of it, higher stars):')
for f, c in sorted(zip(FEATS, w[1:]), key=lambda t: -abs(t[1])):
    print(f'   {f:<12} {c:+.2f}')
json.dump({f'{i}|{s}': F[(i, s)] for i in LABELS for s in (0, 1) if (i, s) in F}, open('partC-features.json', 'w'), indent=1)
