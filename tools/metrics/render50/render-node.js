#!/usr/bin/env node
'use strict';
/* RENDER 50 in plain Node: runs the app's own revSetup/revPlanNotes from the
   tree's built index.html (the exact inline script Chromium runs), with
   Math.random pinned to the same mulberry32 stream as the Chromium probes,
   and emits the same extended JSON as dasco-harmony2-work/render.py.
   usage: node render-node.js <treeDir> <out.json> [N] [seed] [bootWaitMs]
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { buildSandbox } = require('./shims.js');

const tree = process.argv[2];
const outPath = process.argv[3];
const N = parseInt(process.argv[4] || '50', 10);
const SEED = parseInt(process.argv[5] || '987654321', 10);
const WAIT = parseInt(process.argv[6] || '1600', 10);

function extract(treeDir) {
  const html = fs.readFileSync(path.join(treeDir, 'index.html'), 'utf8');
  let miSrc = '';
  const miTag = '<script type="text/plain" id="mi-src">';
  const miAt = html.indexOf(miTag);
  if (miAt >= 0) {
    const s = miAt + miTag.length;
    miSrc = html.slice(s, html.indexOf('</script>', s));
  }
  const tagAt = html.indexOf('<script>');
  if (tagAt < 0) throw new Error('app <script> not found in index.html');
  const js = html.slice(tagAt + '<script>'.length, html.lastIndexOf('</script>'));
  if (!js.includes('revPlanNotes') || !js.includes('VERSION')) throw new Error('extraction sanity check failed');
  return { js, miSrc };
}

const PIN = `
(() => {
  let a = 20261213 >>> 0, count = 0;
  Math.random = () => {
    count++;
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /* the counter lives in this closure on purpose: incrementing a property
     on the vm-contextified global per draw cost ~30% of the whole run */
  window.__getCount = () => count;
  window.__reseed = n => { a = n >>> 0; count = 0; };
})()
`;

const DRIVER = `
(async ([N, SEED, WAIT]) => {
  const w = ms => new Promise(r => setTimeout(r, ms));
  await w(WAIT);
  ensureAudio();
  if (!REV) REV = {open: false};
  window.__reseed(SEED);
  const counts = [window.__getCount()], grooves = [];
  for (let i = 1; i <= N; i++) {
    const x = {id: 'groove:test-' + String(i).padStart(2, '0'), kind: 'groove', part: 'groove', name: 'TEST ' + i, test: i};
    let cards = {}, meta = {};
    const P = await revPlanNotes(() => {
      revSetup(x, 'ctx');
      REV_PARTS.forEach(p => cards[p] = (S.walk.cur[p] || {}).title || '-');
      const H = hookOf(S.players.lead && S.players.lead.spec) || {};
      meta = {bpm: S.bpm, key: S.key, scale: S.scale, slots: (S.slots || []).slice(),
              roots: (S.slots || []).map(ci => CH[ci] ? CH[ci].off : null), pack: S.pack,
              hookMode: H.mode || null, hookRole: H.r || null, hookShadow: H.shadow || null};
    });
    counts.push(window.__getCount());
    grooves.push({i, cards, meta, ev: P.ev, t0: P.t0, d: P.d});
  }
  return {version: VERSION, counts, grooves};
})`;

async function main() {
  if (!tree || !outPath) {
    console.error('usage: node render-node.js <treeDir> <out.json> [N] [seed] [bootWaitMs]');
    process.exit(2);
  }
  const t0 = Date.now();
  const { js, miSrc } = extract(tree);
  const sandbox = buildSandbox(miSrc);
  sandbox.screen = { width: 390, height: 844, availWidth: 390, availHeight: 844, colorDepth: 24,
    orientation: { type: 'portrait-primary', angle: 0, addEventListener() {} } };
  sandbox.history = { pushState() {}, replaceState() {}, back() {}, forward() {}, go() {}, state: null, length: 1 };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(PIN, ctx, { filename: 'pin.js' });
  try {
    vm.runInContext(js, ctx, { filename: 'app-inline.js' });
  } catch (e) {
    console.error('APP LOAD ERROR:', e && e.stack || e);
    process.exit(4);
  }
  if (process.env.RN_DIAG) {
    const diag = vm.runInContext(`({
      version: typeof VERSION !== 'undefined' ? VERSION : null,
      revPlanNotes: typeof revPlanNotes, revSetup: typeof revSetup, ensureAudio: typeof ensureAudio,
      packs: typeof PACKS !== 'undefined' ? PACKS.length : null,
      revParts: typeof REV_PARTS !== 'undefined' ? REV_PARTS : null,
      vibes: typeof VIBES !== 'undefined' ? VIBES.length : null,
      sKeys: typeof S !== 'undefined' ? Object.keys(S).length : null,
      ctxNull: typeof ctx !== 'undefined' ? ctx === null : 'n/a',
    })`, ctx);
    console.error('DIAG:', JSON.stringify(diag));
  }
  const watchdog = setTimeout(() => { console.error('WATCHDOG: driver did not finish in 600 s'); process.exit(3); }, 600000);
  const out = await vm.runInContext(DRIVER, ctx, { filename: 'driver.js' })([N, SEED, WAIT]);
  clearTimeout(watchdog);
  fs.writeFileSync(outPath, JSON.stringify(out));
  const dt = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(out.version, out.grooves.length, '->', outPath, `(${dt}s wall, counts=${out.counts[out.counts.length - 1]})`);
  process.exit(0);
}

if (require.main === module) main().catch(e => { console.error('FATAL:', e && e.stack || e); process.exit(1); });
module.exports = { extract };
