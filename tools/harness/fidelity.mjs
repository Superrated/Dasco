#!/usr/bin/env node
/* Node side of the fidelity proof: write the harness's verdicts for the
   shared case set to a JSON file.
     node tools/harness/fidelity.mjs [out.json]     (default: stdout)
   fidelity.py runs this, runs the same cases in the booted page, and diffs. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runVerdicts } from './verdicts.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const cases = JSON.parse(fs.readFileSync(path.join(HERE, 'cases', 'fit-verdicts.json'), 'utf8'));
const verdicts = runVerdicts(cases);
const text = JSON.stringify(verdicts);
if (process.argv[2]) fs.writeFileSync(process.argv[2], text);
else console.log(text);
