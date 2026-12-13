#!/usr/bin/env python3
"""Caller histogram of pinned-stream draws during bar 2 (steps 16-31) of
groove 1, Chromium side. usage: cap-probe.py <repo_dir>
"""
import json, sys
from playwright.sync_api import sync_playwright

repo = sys.argv[1]
PIN = """
(() => {
  let a = 20261213 >>> 0;
  window.__count = 0; window.__cap = false; window.__hist = {};
  Error.stackTraceLimit = 5;
  Math.random = () => {
    window.__count++;
    if (window.__cap) {
      const st = new Error().stack || '';
      const m = st.split('\\n')[2] || '?';
      const fn = (m.match(/at\\s+(?:Object\\.)?([A-Za-z_$][\\w$]*)/) || [])[1] || m.trim().slice(0, 40);
      window.__hist[fn] = (window.__hist[fn] || 0) + 1;
    }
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
  for (let k = 1; k < 2; k++) { const xk = {id:'groove:test-0' + k, kind:'groove', part:'groove', name:'TEST ' + k, test:k}; await revPlanNotes(() => { revSetup(xk, 'ctx'); }); }
  const x = {id:'groove:test-02', kind:'groove', part:'groove', name:'TEST 2', test:2};
  const oStep = window.schedStep;
  let stepN = 0;
  window.schedStep = function (t) {
    window.__cap = stepN >= 0 && stepN < 16;
    stepN++;
    return oStep.call(this, t);
  };
  await revPlanNotes(() => { revSetup(x, 'ctx'); });
  window.schedStep = oStep;
  return {hist: window.__hist, total: window.__count};
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch()
    cx = b.new_context(viewport={'width': 390, 'height': 844})
    cx.add_init_script(PIN)
    pg = cx.new_page()
    pg.on('pageerror', lambda e: print('PAGEERROR', e))
    pg.goto('file://' + repo + '/index.html')
    pg.wait_for_timeout(1500)
    out = pg.evaluate(DRIVER, 987654321)
    print(json.dumps(out))
    b.close()
