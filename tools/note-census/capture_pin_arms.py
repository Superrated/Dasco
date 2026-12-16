#!/usr/bin/env python3
"""CHECK D — pin impact, plan-level A/B on identical snapshots.
Arms: LIVE (pin machinery as shipped) / OLD (HOOKFIX_OLD, pre-v1.862
hook follow) / OFF (hookPitchOf -> hookPitchRaw + strFollowOff:
no pinning, every note re-derived from the sounding chord)."""
import argparse, json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App
from rig_paths import DEFAULT_APP_ROOT, DEFAULT_RUN_DIR
from validate_snapshots import CAP_JS  # noqa: F401  (kept with the snapshot JS family)
from playwright.sync_api import sync_playwright

SNAP2_JS = r'''(a) => {
  S.dealSeen = {}; revDeal(a.seed, PACKS.find(p => p.id === a.pack));
  const meta = { cards: {}, key: S.key };
  for (const p of ['bass','keys','chank','lead','hstr'])
    meta.cards[p] = (S.walk.cur[p] || {}).title || null;
  const H = hookOf(S.players.lead.spec);
  meta.hookStay = H ? !!H.stay : null;
  return { snap: JSON.parse(JSON.stringify(S)), meta };
}'''

ARMS_JS = r'''async (a) => {
  const out = {};
  const cap = async () => {
    ensureAudio();
    if (!window.REV) REV = {open:false};
    const steps = [];
    const base = window.__baseStep || (window.__baseStep = window.schedStep);
    window.schedStep = function (t) { const r = base.call(this, t);
      steps.push(S.ciNow == null ? null : S.ciNow); return r; };
    const N = await revPlanNotes(() => {
      grooveApply({ s: JSON.parse(JSON.stringify(a.snap)), name: 'pin' });
      stop();
    }, 8);
    window.schedStep = base;
    if (!N) return null;
    return { ev: N.ev.map(e => [e[0], +((e[1] - N.t0) / N.d).toFixed(2), e[2],
                                +(e[3] / N.d).toFixed(2)]),
             ci: steps.slice(0, 128) };
  };
  out.live = await cap();
  HOOKFIX_OLD = true;
  out.old = await cap();
  HOOKFIX_OLD = false;
  const keepHP = window.hookPitchOf;
  window.hookPitchOf = (e, ci, s) => hookPitchRaw(e, ci, s);
  S.strFollowOff = true;
  out.off = await cap();
  window.hookPitchOf = keepHP;
  S.strFollowOff = false;
  return out;
}'''

def main(n_per_pack=4, out_path=None, app_root=DEFAULT_APP_ROOT, packs=None):
    picks = []
    all_packs = ['paris', 'italo', 'philly', 'modern', 'cosmic', 'sunset',
                 'garage', 'jack', 'munich', 'rink', 'plateau']
    selected = set(packs) if packs else None
    for pi, pack in enumerate(all_packs):
        if selected and pack not in selected:
            continue
        for k in range(n_per_pack):
            picks.append((pack, 31000 + pi * 1000 + k * 37))
    rows = []
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        for pack, seed in picks:
            app.fresh()
            s = app.ev(SNAP2_JS, {'seed': seed, 'pack': pack})
            r = app.ev(ARMS_JS, {'snap': s['snap']})
            rows.append({'pack': pack, 'seed': seed, 'meta': s['meta'], 'arms': r})
            print(pack, seed, s['meta']['cards'].get('lead'), 'ok', flush=True)
        app.close()
    out_path = Path(out_path) if out_path else Path(DEFAULT_RUN_DIR) / 'pin_ab.jsonl'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with open(out_path, 'w') as f:
        for r in rows:
            f.write(json.dumps(r) + '\n')
    print('DONE', len(rows))

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--per-pack', type=int, default=4)
    ap.add_argument('--out', help='output JSONL (default: <rig>/runs/latest/pin_ab.jsonl)')
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    ap.add_argument('--packs', help='comma-separated pack ids (default: the audit pack list)')
    a = ap.parse_args()
    main(a.per_pack, a.out, a.app_root, a.packs.split(',') if a.packs else None)
