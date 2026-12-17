#!/usr/bin/env node
/* Cards-out-of-code, phase 4 (step A4) — the hook cards become data/hooks.json.
   Provenance of the data file, like extract-phase3.mjs: it evaluates the PRE-extraction
   20b-hook-data.js + 21-hook-library.js in a vm (every push, splice, rewrite pass, the
   HOOK_SND sound rotation, the thinning pass, the stay/breath/reshape flags) and writes the
   finished tables as JSON, so a card's final shape is what the app dealt from before.

     node tools/extract-phase4.mjs [--src DIR] [--out DIR]

   Run it against a pristine checkout of the commit before the move (git worktree) to
   reproduce data/hooks.json byte for byte. After the move the source files no longer hold
   the tables, so --src must point at the old tree.

   Written: HOOK_LIB (final order, tags not yet attached: 05-data.js attachHookTags does that
   from HOOK_TAGS behind the barrier, as before), HOOK_OLD / HOOK_NEW (the numbering anchors
   hookOf uses for old saves: the built-in count before the v1.0 batch, and the size of that
   batch), HOOK_SND (sounds per role), HOOK_TAGS (dealer tags per card name).
   Cards are never renumbered or removed by this step. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, dflt) => {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : dflt;
};
const SRC = arg('src', join(root, 'src', 'js'));
const OUT = arg('out', join(root, 'data'));

const ctx = vm.createContext({ console });
for (const f of ['20b-hook-data.js', '21-hook-library.js'])
  vm.runInContext(readFileSync(join(SRC, f), 'utf8'), ctx, { filename: f });
vm.runInContext('globalThis.__T = { HOOK_LIB, HOOK_OLD, HOOK_NEW, HOOK_SND, HOOK_TAGS };', ctx);
const T = ctx.__T;
const data = JSON.parse(JSON.stringify(T)); /* realm-free copy */

/* the round trip must be lossless: no function, undefined, NaN or shared-object surprises */
let bad = 0;
(function walk(v, p) {
  if (typeof v === 'function' || v === undefined || (typeof v === 'number' && !Number.isFinite(v))) {
    console.error('not JSON-safe at', p);
    bad++;
  } else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], p + '.' + k);
})(T, 'T');
if (bad) process.exit(1);
if (JSON.stringify(data) !== JSON.stringify(T)) throw new Error('JSON round trip changed the tables');
if (!data.HOOK_LIB.length || !data.HOOK_OLD || !data.HOOK_NEW) throw new Error('a hook table is missing');
if (data.HOOK_LIB.some(H => H.tags)) throw new Error('tags are attached at load, not stored');

mkdirSync(OUT, { recursive: true });
/* layout: one line per card (and per table) — diffable, and each card stays editable by hand */
const J = JSON.stringify;
const text =
  '{\n' +
  ['HOOK_OLD', 'HOOK_NEW'].map(k => `  ${J(k)}: ${J(data[k])}`).join(',\n') +
  ',\n  "HOOK_LIB": [\n' + data.HOOK_LIB.map(H => '    ' + J(H)).join(',\n') + '\n  ],\n' +
  '  "HOOK_SND": {\n' + Object.entries(data.HOOK_SND).map(([k, v]) => `    ${J(k)}: ${J(v)}`).join(',\n') + '\n  },\n' +
  '  "HOOK_TAGS": {\n' + Object.entries(data.HOOK_TAGS).map(([k, v]) => `    ${J(k)}: ${J(v)}`).join(',\n') + '\n  }\n}\n';
if (J(JSON.parse(text)) !== J({ HOOK_OLD: data.HOOK_OLD, HOOK_NEW: data.HOOK_NEW, HOOK_LIB: data.HOOK_LIB, HOOK_SND: data.HOOK_SND, HOOK_TAGS: data.HOOK_TAGS }))
  throw new Error('layout changed the data');
writeFileSync(join(OUT, 'hooks.json'), text);
console.log('hooks.json:', data.HOOK_LIB.length, 'cards, OLD', data.HOOK_OLD, 'NEW', data.HOOK_NEW);
