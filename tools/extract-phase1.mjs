#!/usr/bin/env node
/* Cards-out-of-code, phase 1 (kits + lyrics) — the extraction script.
   Wim's direction 2026-12-15: cards live outside the code. Design:
   ~/workspace/dasco-cards-data/DESIGN.md §2.5 (kits) + §1.7 (lyrics).

   This script is the PROVENANCE of data/kits.json and data/lyrics.json:
   it reads the literals out of the pre-extraction sources, runs the same
   assembly the app ran at load (the two DBAL appends in 41-drums.js are
   applied in source order), and writes the finished tables as JSON.
   The data files are the artefact now; this script stays in tools/ so the
   move can be re-run against a pristine checkout (git worktree at the
   pre-extraction commit) and its output compared byte for byte.

     node tools/extract-phase1.mjs [--src DIR] [--out DIR]

   --src defaults to the repo's src/js, --out to the repo's data/.
   Exit is non-zero if any literal is missing or the JSON round-trip does
   not reproduce the evaluated structures exactly. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, dflt) => {
  const i = process.argv.indexOf('--' + name);
  return i >= 0 ? process.argv[i + 1] : dflt;
};
const SRC = arg('src', join(root, 'src', 'js'));
const OUT = arg('out', join(root, 'data'));

/* pull the balanced {...} or [...] literal that follows a marker */
function literalAfter(src, marker) {
  const at = src.indexOf(marker);
  if (at < 0) throw new Error('marker not found: ' + marker);
  let i = at + marker.length;
  while (src[i] !== '{' && src[i] !== '[') i++;
  const open = src[i], close = open === '{' ? '}' : ']';
  let depth = 0, inStr = null, esc = false;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === inStr) inStr = null;
      continue;
    }
    if (c === '/' && src[j + 1] === '/') { while (j < src.length && src[j] !== '\n') j++; continue; }
    if (c === '/' && src[j + 1] === '*') { j = src.indexOf('*/', j + 2); if (j < 0) break; j++; continue; }
    if (c === "'" || c === '"' || c === '`') inStr = c;
    else if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return src.slice(i, j + 1);
    }
  }
  throw new Error('unbalanced literal after: ' + marker);
}
const evalLit = text => (0, eval)('(' + text + ')');

/* canonical form: object keys sorted, array order kept — the round-trip ruler */
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object')
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v);
}

const rd = f => readFileSync(join(SRC, f), 'utf8');

/* ---- kits: KITX + DBAL from 40b-kit-data.js, the DBAL appends from
        41-drums.js applied in source order, DRUM_UP from 41-plaits.js ---- */
const kitData = rd('40b-kit-data.js');
const KITX = evalLit(literalAfter(kitData, 'const KITX ='));
const DBAL = evalLit(literalAfter(kitData, 'const DBAL ='));
const drums = rd('41-drums.js');
for (const m of drums.matchAll(/DBAL\.(\w+)\s*=/g)) {
  DBAL[m[1]] = evalLit(literalAfter(drums.slice(m.index), '='));
}
const DRUM_UP = evalLit(literalAfter(rd('41-plaits.js'), 'const DRUM_UP ='));

/* ---- lyrics: LYRIC_BANK from 44d-lyrics.js ---- */
const LYRIC_BANK = evalLit(literalAfter(rd('44d-lyrics.js'), 'const LYRIC_BANK ='));

const kits = { KITX, DBAL, DRUM_UP };
const lyrics = { LYRIC_BANK };

mkdirSync(OUT, { recursive: true });
for (const [file, data] of [['kits.json', kits], ['lyrics.json', lyrics]]) {
  const text = JSON.stringify(data, null, 2) + '\n';
  /* round-trip: the file on disk must reproduce the structures exactly */
  if (canon(JSON.parse(text)) !== canon(data)) throw new Error('round-trip mismatch: ' + file);
  writeFileSync(join(OUT, file), text);
  console.log(file, 'written,', text.length, 'bytes');
}
console.log(
  'counts: KITX', Object.keys(KITX).length,
  '| DBAL', Object.keys(DBAL).length,
  '| DRUM_UP', Object.keys(DRUM_UP).length,
  '| LYRIC_BANK', LYRIC_BANK.length
);
