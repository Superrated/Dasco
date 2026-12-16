#!/usr/bin/env node
/* Cards-out-of-code, phase 2 — the pattern libraries of
   22-pattern-libraries.js (percussion, bass, guitar, keys) become
   data/patterns.json. Wim's direction 2026-12-15: cards live outside the
   code. Design: ~/workspace/dasco-cards-data/DESIGN.md §1.2.

   This script is the PROVENANCE of data/patterns.json: it evaluates the
   pre-extraction 22-pattern-libraries.js in a vm — running the same
   load-time assembly the app ran — and writes the finished tables as JSON.
   The data file is the artefact now; this script stays in tools/ so the
   move can be re-run against a pristine checkout (git worktree at the
   pre-extraction commit) and its output compared byte for byte.

     node tools/extract-phase2.mjs [--src DIR] [--out DIR]

   --src defaults to the repo's src/js, --out to the repo's data/.
   Exit is non-zero if any table is missing or the JSON round-trip does
   not reproduce the evaluated structures exactly.

   THE ASSEMBLY THIS BAKES IN (all of it used to run while the file loaded;
   the comments that lived with the code are preserved here and in the
   git history of 22-pattern-libraries.js):
   - PERC_VAR[0] IS PERC_T (the same object, not a copy). JSON has no
     references, so the pattern is written out twice; nothing in the
     engine mutates either, and the round-trip test proves the content.
   - BASS_LIB: the base literal (9 styles), the v1.0 offbeat/evolve
     pushes, the AFTER THE KICK and HOUSE BOUNCE style assignments, the
     v1.0 BASS_ADD batch merged in source order, the v1.588/v1.754
     written-line pushes (chic/funk/offbeat/after), the v1.109
     BASS_ANSWER pass (it rewrites one bar-2 note of octave[0],
     offbeat[4], after[0] and after[4]: degree 5 <-> b), and the v1.812
     BASS_CLOSE appends (chic/funk/after/bounce). The final library is
     11 styles, 124 lines; BASS_DECK's per-style lengths pin this.
   - KEYS_LIB: the base literal (rhodes/piano/clav/brass), the v1.0 and
     written-comp pushes, then the sound aliases — wurli, dxep, vibes and
     fmep share the rhodes array, fmclav shares clav, vapoly and vasyncs
     share brass, organ shares piano. JSON writes the shared arrays out
     under each name (content identical; nothing mutates them).
   - GTR_LIB / GTR_LINES: the literals plus the two pushed cards with air
     (STAB & SPACE, LATE SKANK) and the two pushed lines (PUSH & ANSWER,
     LAZY THIRDS) that sat below the keys dealers in the file.
   - PERC_FIT's values are sound NAMES ('congas', '808', ...) resolved at
     play time — they stay name strings; no kit data is inlined.
   The lookup tables that are NOT pattern content (BASS_DECK, BASS_POOLS,
   BASS_SKIP, BASS_STYLE_W, BASS_WORLD, BASS_JUMP_T, BASS_PACK_T,
   KEYS_SKIP, GTR_SKIP, the dealer functions) stay in the code. */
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

/* the tables, in the order they are declared in the source file */
const TABLES = ['PERC_T', 'PERC_VAR', 'PERC_MAIN', 'PERC_G', 'PERC_FIT', 'BASS_LIB', 'GTR_LIB', 'GTR_LINES', 'KEYS_LIB', 'KEYS_HELD', 'KEYS_NEW'];

const src = readFileSync(join(SRC, '22-pattern-libraries.js'), 'utf8');
const ctx = vm.createContext({ console });
vm.runInContext(src + '\n;globalThis.__T = {' + TABLES.join(', ') + '};', ctx, { filename: '22-pattern-libraries.js' });
const T = ctx.__T;
for (const n of TABLES) {
  if (T[n] == null || (typeof T[n] === 'object' && !Object.keys(T[n]).length)) throw new Error('table missing or empty: ' + n);
}

/* canonical form: object keys sorted, array order kept — the round-trip ruler */
function canon(v) {
  if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
  if (v && typeof v === 'object')
    return '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v);
}

mkdirSync(OUT, { recursive: true });
const text = JSON.stringify(T, null, 2) + '\n';
if (canon(JSON.parse(text)) !== canon(T)) throw new Error('round-trip mismatch: patterns.json');
writeFileSync(join(OUT, 'patterns.json'), text);
console.log('patterns.json written,', text.length, 'bytes');
console.log(
  'counts: PERC_VAR', T.PERC_VAR.length,
  '| BASS_LIB', Object.keys(T.BASS_LIB).length, 'styles,', Object.values(T.BASS_LIB).reduce((a, v) => a + v.length, 0), 'lines',
  '| GTR_LIB', T.GTR_LIB.length,
  '| GTR_LINES', T.GTR_LINES.length,
  '| KEYS_LIB', Object.keys(T.KEYS_LIB).length, 'sounds',
  '| KEYS_HELD', T.KEYS_HELD.length,
  '| KEYS_NEW', Object.values(T.KEYS_NEW).reduce((a, v) => a + v.length, 0), 'rhythms'
);
