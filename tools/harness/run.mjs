#!/usr/bin/env node
/* Run the harness tests:  node tools/harness/run.mjs [name ...]
   With no arguments every suite in tools/harness/tests/ runs; with arguments,
   only tests whose names contain any of the words (like tests/run.py).
   Each suite loads its declared app files ONCE, then runs its tests against
   that context (tests reach the app through t.app). Exit 0 = all passed.
   Without a name the suites run side by side, one process per core (2026-12-23: 105 s -> about half on two cores);
   --file=<suite> is what such a process gets. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { loadApp } from './harness.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TEST_DIR = path.join(HERE, 'tests');
const args = process.argv.slice(2),
  only = (args.find(a => a.startsWith('--file=')) || '').slice(7),
  words = args.filter(a => !a.startsWith('--')).map(w => w.toLowerCase()),
  suites = fs.readdirSync(TEST_DIR).filter(f => f.endsWith('.test.mjs')).sort();
if (!only && !words.length && os.availableParallelism() > 1) {
  /* the long suites first, so no core waits for one at the end */
  const LONG = ['record-fit-redeal', 'record-fit-hook', 'hook-strings', 'eight-bars', 'sampler-pitch', 'phrase-own', 'note-faults', 'part-spread', 'record-fit', 'talk-map'],
    rank = f => (LONG.indexOf(f.replace('.test.mjs', '')) + 1 || 99),
    queue = suites.slice().sort((a, b) => rank(a) - rank(b)),
    t0 = performance.now();
  let good = 0,
    all = 0,
    broken = 0;
  const work = async () => {
    for (let f; (f = queue.shift()); ) {
      const out = await new Promise(ok => {
        const c = spawn(process.execPath, [fileURLToPath(import.meta.url), '--file=' + f], { stdio: ['ignore', 'pipe', 'inherit'] });
        let s = '';
        c.stdout.on('data', d => (s += d));
        c.on('close', () => ok(s));
      });
      const m = out.match(/(\d+)\/(\d+) passed/);
      if (m) {
        good += +m[1];
        all += +m[2];
      } else {
        broken++;
        console.log(`FAIL suite ${f} died`);
      }
      process.stdout.write(out.replace(/\n\d+\/\d+ passed.*\n$/, ''));
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, os.availableParallelism()) }, work));
  console.log(`\n${good}/${all} passed in ${((performance.now() - t0) / 1000).toFixed(2)} s`);
  process.exit(good === all && !broken ? 0 : 1);
}
const pick = tests => (words.length ? tests.filter(x => words.some(w => x.name.toLowerCase().includes(w))) : tests);

let ran = 0,
  failed = 0;
const t0 = performance.now();
for (const f of only ? [only] : suites) {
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
