#!/usr/bin/env python3
"""Segment draw-count probe (Chromium): wraps revSetup / start / schedStep to
attribute pinned-stream draws to phases of groove 1's revPlanNotes:
  A deal (reseed->revSetup exit)  B setup (revSetup exit->first schedStep)
  C pump per bar                  D finally (last step->revPlanNotes return)
usage: seg-probe.py <repo_dir>
"""
import json, sys
from playwright.sync_api import sync_playwright

repo = sys.argv[1]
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
DRIVER = """async (SEED) => { ensureAudio(); if (!REV) REV = {open:false};
  window.__reseed(SEED);
  const seg = {A:0, B:0, bars:[], D:0, total:0};
  const K = __K__;
  for (let k = 1; k < K; k++) {
    const xk = {id:'groove:test-0' + k, kind:'groove', part:'groove', name:'TEST ' + k, test:k};
    await revPlanNotes(() => { revSetup(xk, 'ctx'); });
  }
  const x = {id:'groove:test-0' + K, kind:'groove', part:'groove', name:'TEST ' + K, test:K};
  let cAfterSetup = null, cFirstStep = null, stepN = 0;
  const oSetup = window.revSetup, oStart = window.start, oStep = window.schedStep;
  window.revSetup = function (...a) { const r = oSetup.apply(this, a); cAfterSetup = window.__count; return r; };
  window.start = function (...a) { const r = oStart.apply(this, a); return r; };
  window.schedStep = function (t) {
    if (cFirstStep == null) cFirstStep = window.__count;
    if (K === 2 || stepN % 16 === 0) seg.bars.push(window.__count);
    stepN++;
    return oStep.call(this, t);
  };
  const P = await revPlanNotes(() => { revSetup(x, 'ctx'); });
  window.revSetup = oSetup; window.start = oStart; window.schedStep = oStep;
  seg.A = cAfterSetup; seg.B = cFirstStep - cAfterSetup; seg.D = window.__count - seg.bars[seg.bars.length - 1];
  seg.total = window.__count;
  return seg;
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    cx = b.new_context(viewport={'width': 390, 'height': 844})
    cx.add_init_script(PIN)
    pg = cx.new_page()
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('file://' + repo + '/index.html')
    pg.wait_for_timeout(1500)
    out = pg.evaluate(DRIVER.replace('__K__', sys.argv[2] if len(sys.argv) > 2 else '1'), 987654321)
    print(json.dumps(out))
    b.close()
