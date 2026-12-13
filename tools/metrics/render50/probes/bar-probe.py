#!/usr/bin/env python3
"""Pinned probe logging pinned-stream draw counts per bar during ONE groove,
to localize the first divergent bar/step between two identical runs.
usage: bar-probe.py <repo_dir> <out.json> <grooveN> [seed]
"""
import json, sys
from playwright.sync_api import sync_playwright

repo, out_path = sys.argv[1], sys.argv[2]
GN = int(sys.argv[3])
SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 987654321

PIN = """
(() => {
  let a = 20261213 >>> 0;
  window.__count = 0;
  Math.random = () => {
    window.__count++;
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__reseed = n => { a = n >>> 0; window.__count = 0; };
})()
"""

DRIVER = """async ([GN, SEED]) => { ensureAudio(); if (!REV) REV = {open:false};
  window.__reseed(SEED);
  let target = null;
  for (let i = 1; i <= GN; i++) {
    const x = {id:'groove:test-' + String(i).padStart(2,'0'), kind:'groove', part:'groove', name:'TEST ' + i, test:i};
    if (i < GN) { await revPlanNotes(() => revSetup(x, 'ctx')); continue; }
    const orig = window.schedStep;
    let stepN = 0; const bars = [];
    window.schedStep = function (t) {
      if (stepN % 16 === 0) bars.push([stepN, window.__count]);
      stepN++;
      return orig.call(this, t);
    };
    let cards = {};
    const P = await revPlanNotes(() => {
      revSetup(x, 'ctx');
      REV_PARTS.forEach(p => cards[p] = (S.walk.cur[p] || {}).title || '-');
    });
    window.schedStep = orig;
    bars.push([stepN, window.__count]);
    target = {i, cards, bars, ev: P.ev, t0: P.t0, d: P.d, total: window.__count};
  }
  return {version: VERSION, target};
}"""

with sync_playwright() as pw:
    b = pw.chromium.launch()
    cx = b.new_context(viewport={'width': 390, 'height': 844})
    cx.add_init_script(PIN)
    pg = cx.new_page()
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('file://' + repo + '/index.html')
    pg.wait_for_timeout(1500)
    out = pg.evaluate(DRIVER, [GN, SEED])
    json.dump(out, open(out_path, 'w'))
    print('bars:', out['target']['bars'], '->', out_path)
    b.close()
