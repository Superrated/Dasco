#!/usr/bin/env node
/* Readiness sweep: for every src/js file, try loading it in the harness on
   top of the base prefix (00-core.js + 10-state.js) and report whether its
   top level survives the stub surface, and if not, the first error.
   This measures LOAD readiness only — a file can load and still have
   functions that reach for more at call time (the suite's expose/probe and
   its tests are what prove those). A file that fails here might still load
   in a longer prefix when an earlier file provides the missing global; the
   sweep's base is deliberately the smallest useful one.
     node tools/harness/sweep.mjs */
import { listAppFiles, loadApp } from './harness.mjs';

const BASE = ['00-core.js', '10-state.js'];
let ok = 0;
for (const f of listAppFiles()) {
  if (BASE.includes(f)) {
    console.log(`ok    ${f} (base)`);
    ok++;
    continue;
  }
  try {
    loadApp([...BASE, f]);
    console.log(`ok    ${f}`);
    ok++;
  } catch (e) {
    const msg = String(e.message).split('\n')[0].slice(0, 110);
    console.log(`FAIL  ${f} — ${msg}`);
  }
}
console.log(`\n${ok}/${listAppFiles().length} files load on the base prefix`);
process.exit(0);
