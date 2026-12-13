#!/usr/bin/env node
'use strict';
/* Segment draw-count probe (Node twin of seg-probe.py). */
const fs = require('fs');
const vm = require('vm');
const { buildSandbox } = require('../shims.js');
const { extract } = require('../render-node.js');

const tree = process.argv[2];
const PIN = `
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
`;
const DRIVER = `
(async (SEED) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  await w(1600);
  ensureAudio();
  if (!REV) REV = {open: false};
  window.__reseed(SEED);
  const seg = {A:0, B:0, bars:[], D:0, total:0};
  const K = %K%;
  for (let k = 1; k < K; k++) {
    const xk = {id:'groove:test-0' + k, kind:'groove', part:'groove', name:'TEST ' + k, test:k};
    await revPlanNotes(() => { revSetup(xk, 'ctx'); });
  }
  const x = {id:'groove:test-0' + K, kind:'groove', part:'groove', name:'TEST ' + K, test:K};
  let cAfterSetup = null, cFirstStep = null, stepN = 0;
  const oSetup = window.revSetup, oStart = window.start, oStep = window.schedStep;
  window.revSetup = function (...a) { const r = oSetup.apply(this, a); cAfterSetup = window.__count; return r; };
  window.schedStep = function (t) {
    if (cFirstStep == null) cFirstStep = window.__count;
    if (K === 2 || stepN % 16 === 0) seg.bars.push(window.__count);
    stepN++;
    return oStep.call(this, t);
  };
  const P = await revPlanNotes(() => { revSetup(x, 'ctx'); });
  window.revSetup = oSetup; window.schedStep = oStep;
  seg.A = cAfterSetup; seg.B = cFirstStep - cAfterSetup; seg.D = window.__count - seg.bars[seg.bars.length - 1];
  seg.total = window.__count;
  return seg;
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
  const seg = await vm.runInContext(DRIVER.replace('%K%', process.argv[3] || '1'), ctx, { filename: 'seg-driver.js' })(987654321);
  console.log(JSON.stringify(seg));
  process.exit(0);
}
main().catch(e => { console.error('FATAL:', e && e.stack || e); process.exit(1); });
