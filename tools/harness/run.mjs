#!/usr/bin/env node
/* Run the harness tests:  node tools/harness/run.mjs [name ...]
   With no arguments every suite in tools/harness/tests/ runs; with arguments,
   only tests whose names contain any of the words (like tests/run.py).
   Each suite loads its declared app files ONCE, then runs its tests against
   that context (tests reach the app through t.app). Exit 0 = all passed. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadApp } from './harness.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TEST_DIR = path.join(HERE, 'tests');
const words = process.argv.slice(2).map(w => w.toLowerCase());
const pick = tests => (words.length ? tests.filter(x => words.some(w => x.name.toLowerCase().includes(w))) : tests);

let ran = 0,
  failed = 0;
const t0 = performance.now();
for (const f of fs.readdirSync(TEST_DIR).filter(f => f.endsWith('.test.mjs')).sort()) {
  const mod = await import(path.join(TEST_DIR, f));
  if (!Array.isArray(mod.files) || typeof mod.register !== 'function')
    throw new Error(`${f}: a harness test file must export files[] and register(t)`);
  const tests = [];
  const t = { test: (name, fn) => tests.push({ name, fn }), app: null };
  mod.register(t);
  const todo = pick(tests);
  if (!todo.length) continue;
  const lt0 = performance.now();
  try {
    t.app = loadApp(mod.files, mod.expose || []);
  } catch (e) {
    for (const x of todo) {
      failed++;
      console.log(`FAIL ${x.name} — suite ${f} failed to load: ${String(e.message).split('\n')[0]}`);
    }
    continue;
  }
  console.log(`     [${f}: app load ${(performance.now() - lt0).toFixed(0)} ms]`);
  for (const x of todo) {
    ran++;
    try {
      await x.fn();
      console.log(`ok   ${x.name}`);
    } catch (e) {
      failed++;
      console.log(`FAIL ${x.name}\n     ${String(e.message || e).split('\n').join('\n     ')}`);
    }
  }
}
console.log(`\n${ran - failed}/${ran} passed in ${((performance.now() - t0) / 1000).toFixed(2)} s`);
process.exit(failed ? 1 : 0);
