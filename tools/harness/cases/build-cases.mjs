#!/usr/bin/env node
/* Build cases/fit-verdicts.json — the SHARED verdict set for the fidelity
   proof (fidelity.py runs it through both the Node harness and the booted
   page and diffs the verdicts). Regenerate with:
     node tools/harness/cases/build-cases.mjs
   The joint cases are hand-authored to cover the doctrine's classes; the
   spell/colour sweeps are exhaustive over keys, chords and colour names. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CH_N = 19; /* CH slots 0..18 at v1.888 (14 = the passing scratch slot) */
const COLOURS = ['nine', 'seven', 'spread', 'sus2', 'triad', 'six', 'thirteen', 'sus', 'quartal'];

const spellPcs = [];
for (let key = 0; key < 12; key++) for (let ci = 0; ci < CH_N; ci++) spellPcs.push({ key, ci });

const colours = [];
for (let ci = 0; ci < CH_N; ci++) for (const col of COLOURS) colours.push({ ci, col });
for (let ci = 0; ci < CH_N; ci++)
  for (const stateCol of [null, 'six', 'quartal']) colours.push({ ci, col: null, stateCol });

const CEGB = Array.from({ length: 32 }, () => [0, 4, 7, 11]);
const mk = (p, m, s, e, u) => ({ p, m, s, e, u: !!u });
const joint = [
  { name: 'legal-spelled', notes: [mk('bass', 47, 0, 8), mk('lead', 48, 2, 10)], spell: CEGB, cis: [] },
  { name: 'hard-offender', notes: [mk('hstr', 66, 0, 16), mk('keys', 65, 4, 12)], spell: CEGB, cis: [] },
  { name: 'passing-short', notes: [mk('lead', 66, 5, 6.5), mk('keys', 65, 4, 5.5)], spell: CEGB, cis: [] },
  { name: 'user-offender', notes: [mk('keys', 65, 0, 16, true), mk('lead', 66, 2, 10)], spell: CEGB, cis: [] },
  { name: 'brief-contact', notes: [mk('bass', 60, 0, 4), mk('lead', 61, 3.5, 4.2)], spell: CEGB, cis: [] },
  { name: 'same-part-no-contact', notes: [mk('lead', 60, 0, 8), mk('lead', 61, 0, 8)], spell: CEGB, cis: [] },
  { name: 'no-semitone-no-contact', notes: [mk('bass', 47, 0, 8), mk('lead', 50, 0, 8)], spell: CEGB, cis: [] },
  {
    name: 'change-crossing-offender',
    notes: [mk('keys', 64, 0, 16), mk('lead', 65, 4, 12)],
    spell: [...Array.from({ length: 8 }, () => [0, 4, 7, 11]), ...Array.from({ length: 8 }, () => [0, 4, 5, 7, 11])],
    cis: [...Array(8).fill(0), ...Array(8).fill(1)]
  },
  {
    name: 'change-crossing-legal',
    notes: [mk('keys', 64, 0, 16), mk('lead', 63, 4, 12)],
    spell: [...Array.from({ length: 8 }, () => [0, 3, 4, 7, 11]), ...Array.from({ length: 8 }, () => [0, 3, 4, 7, 10])],
    cis: [...Array(8).fill(0), ...Array(8).fill(1)]
  },
  { name: 'null-spell', notes: [mk('bass', 47, 0, 8), mk('lead', 48, 2, 10)], spell: null, cis: null },
  {
    name: 'five-note-mix',
    notes: [mk('bass', 47, 0, 8), mk('lead', 48, 2, 10), mk('hstr', 66, 0, 16), mk('keys', 65, 4, 12), mk('perc', 61, 1, 2)],
    spell: CEGB,
    cis: []
  },
  { name: 'empty', notes: [], spell: [], cis: [] },
  {
    name: 'sparse-cis-carry-forward',
    notes: [mk('keys', 60, 0, 16), mk('lead', 61, 0, 16)],
    spell: CEGB,
    cis: [0, null, null, 5]
  }
];

const out = { spellPcs, colours, joint };
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fit-verdicts.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
console.log(`wrote ${file}: ${spellPcs.length} spell + ${colours.length} colour + ${joint.length} joint cases`);
