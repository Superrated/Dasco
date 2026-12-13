#!/usr/bin/env python3
"""Pinned probe + Math.random call counting per groove, to locate where the
pinned stream desyncs between two identical runs.
usage: count-probe.py <repo_dir> <out.json> [N] [seed]
"""
import json, sys
from playwright.sync_api import sync_playwright

repo = sys.argv[1]
out_path = sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 10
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

DRIVER = """async ([N, SEED]) => { ensureAudio(); if (!REV) REV = {open:false};
  window.__reseed(SEED);
  const counts = [window.__count], grooves = [];
  for (let i = 1; i <= N; i++) {
    const x = {id:'groove:test-' + String(i).padStart(2,'0'), kind:'groove', part:'groove', name:'TEST ' + i, test:i};
    let cards = {};
    const P = await revPlanNotes(() => {
      revSetup(x, 'ctx');
      REV_PARTS.forEach(p => cards[p] = (S.walk.cur[p] || {}).title || '-');
    });
    counts.push(window.__count);
    grooves.push({i, cards, ev:P.ev, t0:P.t0, d:P.d});
  }
  return {version: VERSION, counts, grooves};
}"""

with sync_playwright() as pw:
    b = pw.chromium.launch()
    cx = b.new_context(viewport={'width': 390, 'height': 844})
    cx.add_init_script(PIN)
    pg = cx.new_page()
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('file://' + repo + '/index.html')
    pg.wait_for_timeout(1500)
    out = pg.evaluate(DRIVER, [N, SEED])
    json.dump(out, open(out_path, 'w'))
    print(out['version'], 'counts:', out['counts'], '->', out_path)
    b.close()
