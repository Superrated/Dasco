#!/usr/bin/env node
'use strict';
/* Caller histogram of pinned-stream draws during bar 2 of groove 1, Node twin. */
const vm = require('vm');
const { buildSandbox } = require('../shims.js');
const { extract } = require('../render-node.js');

const tree = process.argv[2];
const PIN = `
(() => {
  let a = 20261213 >>> 0;
  window.__count = 0; window.__cap = false; window.__hist = {};
  Error.stackTraceLimit = 30;
  Math.random = () => {
    window.__count++;
    if (window.__cap) {
      const st = new Error().stack || '';
      const m = st.split('\\n')[2] || '?';
      const fn = (m.match(/at\\s+(?:Object\\.)?([A-Za-z_$][\\w$]*)/) || [])[1] || m.trim().slice(0, 40);
      window.__hist[fn] = (window.__hist[fn] || 0) + 1;
      window.__capN = (window.__capN || 0) + 1;
      if (window.__capN === 60 && (window.__stk = window.__stk || []).length < 8)
        window.__stk.push(st.split('\\n').slice(1, 9).join(' | '));
    }
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  window.__reseed = n => { a = n >>> 0; window.__count = 0; };
})()
`;
const DRIVER = `
(async (SEED) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  await w(1600);
  ensureAudio();
  if (!REV) REV = {open: false};
  window.__reseed(SEED);
  for (let k = 1; k < 2; k++) { const xk = {id:'groove:test-0' + k, kind:'groove', part:'groove', name:'TEST ' + k, test:k}; await revPlanNotes(() => { revSetup(xk, 'ctx'); }); }
  const x = {id:'groove:test-02', kind:'groove', part:'groove', name:'TEST 2', test:2};
  const oStep = window.schedStep;
  let stepN = 0;
  window.schedStep = function (t) {
    window.__cap = stepN === 6;
    stepN++;
    return oStep.call(this, t);
  };
  await revPlanNotes(() => { revSetup(x, 'ctx'); });
  window.schedStep = oStep;
  return {hist: window.__hist, stk: window.__stk || [], total: window.__count};
})`;

async function main() {
  const { js, miSrc } = extract(tree);
  const sandbox = buildSandbox(miSrc);
  sandbox.screen = { width: 390, height: 844, availWidth: 390, availHeight: 844, colorDepth: 24,
    orientation: { type: 'portrait-primary', angle: 0, addEventListener() {} } };
  sandbox.history = { pushState() {}, replaceState() {}, back() {}, forward() {}, go() {}, state: null, length: 1 };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(PIN, ctx, { filename: 'pin.js' });
  try { vm.runInContext(js, ctx, { filename: 'app-inline.js' }); }
  catch (e) { console.error('APP LOAD ERROR:', e && e.stack || e); process.exit(4); }
  const out = await vm.runInContext(DRIVER, ctx, { filename: 'cap-driver.js' })(987654321);
  console.log(JSON.stringify(out));
  process.exit(0);
}
main().catch(e => { console.error('FATAL:', e && e.stack || e); process.exit(1); });
