#!/usr/bin/env python3
"""STEP 0 v2 — snapshot-based validation. Deal once, snapshot S, then run
each capture method from the SAME applied snapshot on fresh pages:
  A = revPlanNotes (the census instrument)
  B = exportFast (the app's own render path)
  C = live path (real ctx, manual schedStep) + worklet posts
The pitched-note sets must agree except named planning-RNG classes."""
import argparse, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App, DEAL_JS
from rig_paths import DEFAULT_APP_ROOT
from playwright.sync_api import sync_playwright

SNAP_JS = r'''(a) => { S.dealSeen = {}; revDeal(a.seed, PACKS.find(p => p.id === a.pack));
  return JSON.parse(JSON.stringify(S)); }'''

CAP_JS = r'''async (a) => {
  ensureAudio();
  if (!window.REV) REV = {open:false};
  const steps = [];
  const base = window.__baseStep || (window.__baseStep = window.schedStep);
  window.schedStep = function (t) { const r = base.call(this, t);
    steps.push(S.ciNow == null ? null : S.ciNow); return r; };
  const N = await revPlanNotes(() => {
    grooveApply({ s: JSON.parse(JSON.stringify(a.snap)), name: 'val' });
    stop();
  }, 8);
  window.schedStep = base;
  if (!N) return { err: 'null plan' };
  return { ev: N.ev.map(e => [e[0], +((e[1] - N.t0) / N.d).toFixed(2), e[2],
                              +(e[3] / N.d).toFixed(2), +(e[4] || 0).toFixed(3)]),
           ci: steps.slice(0, 128) };
}'''

EXP_JS = r'''async (a) => {
  ensureAudio();
  grooveApply({ s: JSON.parse(JSON.stringify(a.snap)), name: 'val' });
  stop(); PL.forEach(q => dropCache(q)); stop();
  window.__EV = null;
  exportPack = async (taps, t0, len, kind) => {
    window.__EV = MREC.ev.slice(); window.__T0 = t0; window.__LEN = len; window.__BPM = S.bpm; };
  let rs2 = 4242; Math.random = () => (rs2 = (rs2 * 16807) % 2147483647) / 2147483647;
  await exportFast('loop');
  return { ev: window.__EV, t0: window.__T0, len: window.__LEN, d: 60 / window.__BPM / 4 };
}'''

LIVE_JS = r'''async (a) => {
  ensureAudio();
  if (!window.REV) REV = {open:false};
  grooveApply({ s: JSON.parse(JSON.stringify(a.snap)), name: 'val' });
  stop(); PL.forEach(q => dropCache(q)); stop();
  if (!MI) { try { await initMI(); } catch (e) {} }
  window.__posts = [];
  if (MI && !MI.port.__wrapped) {
    const orig = MI.port.postMessage.bind(MI.port);
    MI.port.postMessage = o => { try {
      window.__posts.push({ev: o.ev, t: o.t, m: o.m ?? null,
        notes: o.notes ? o.notes.slice() : null, len: o.len ?? null, kind: o.kind || null});
    } catch (e) {} orig(o); };
    MI.port.__wrapped = true;
  }
  MREC = { t0: 0, ev: [], chords: [] };
  const sdv = sd();
  await ctx.suspend();
  start();
  const T0 = S.nextT;
  for (let s = 0; s < 256; s++) { schedStep(S.nextT); S.nextT += sdv; }
  stop();
  await ctx.resume();
  return { ev: MREC.ev, t0: T0, d: sdv, posts: window.__posts, hk: sndId('lead') };
}'''

PITCHED = ['bass', 'keys', 'chank', 'lead', 'hstr']

def setA(cap):
    return {(p, int(round(st)), m) for p, st, m, l, v in cap['ev']}

def setB(exp):
    return {(p, int(round((t - exp['t0']) / exp['d'])), m) for p, t, m, l, v in exp['ev']
            if exp['t0'] - 0.01 <= t <= exp['t0'] + exp['len'] + 0.01}

def setC(lv):
    return {(p, int(round((t - lv['t0']) / lv['d'])) - 128, m) for p, t, m, l, v in lv['ev']
            if 128 <= (t - lv['t0']) / lv['d'] < 256}

def report(tag, a, b):
    for p in PITCHED:
        x = {k for k in a if k[0] == p}; y = {k for k in b if k[0] == p}
        print(f'  {tag} {p:6s} A={len(x):3d} B={len(y):3d} onlyA={len(x-y)} onlyB={len(y-x)}')
        for k in sorted(x - y)[:3]:
            print('      onlyA', k)
        for k in sorted(y - x)[:3]:
            print('      onlyB', k)

def main(app_root=DEFAULT_APP_ROOT):
    grooves = [(101, 'paris'), (202, 'italo'), (303, 'philly')]
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        for seed, pack in grooves:
            app.fresh()
            snap = app.ev(SNAP_JS, {'seed': seed, 'pack': pack})
            app.fresh()
            A = app.ev(CAP_JS, {'snap': snap})
            app.fresh()
            B = app.ev(EXP_JS, {'snap': snap})
            print(f'== {pack}/{seed}: census(A) vs export(B) ==')
            report('A-B', setA(A), setB(B))
            app.fresh()
            C = app.ev(LIVE_JS, {'snap': snap})
            print(f'== {pack}/{seed}: census(A) vs live(C) ==')
            report('A-C', setA(A), setC(C))
            # posts vs live MREC for the hook
            mrec = {}
            for p, t, m, l, v in C['ev']:
                if p == 'lead':
                    st = (t - C['t0']) / C['d']
                    if 128 <= st < 256:
                        mrec[int(round(st)) - 128] = m
            by_step = {}
            for q in C['posts']:
                if q['ev'] in ('hook2', 'hk', 'lead') and q['m'] is not None:
                    st = (q['t'] - C['t0']) / C['d']
                    if 128 <= st < 256:
                        by_step.setdefault(int(round(st)) - 128, []).append(round(q['m']))
            same = octd = ceil = none = unexpl = 0
            for s64, mm in mrec.items():
                cands = by_step.get(s64)
                if not cands:
                    none += 1; continue
                pm = min(cands, key=lambda x: abs(x - mm))
                d = pm - mm
                if d == 0: same += 1
                elif d == -12: octd += 1
                elif d < 0 and pm <= 84 < mm: ceil += 1
                else:
                    unexpl += 1
                    if unexpl <= 4:
                        print(f'    UNEXPLAINED step {s64}: mrec {mm} -> post {pm} (posts {cands})')
            print(f'  posts vs live-MREC (hookTone={C["hk"]}): same={same} oct-down={octd} '
                  f'ceiling={ceil} no-post={none} UNEXPLAINED={unexpl}')
        app.close()

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    a = ap.parse_args()
    main(a.app_root)
