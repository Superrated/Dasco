/* The shared verdict runner — the Node half. Runs cases/fit-verdicts.json
   through the app's own fitSpellPcs / colourIntervals / fitJointPass, loaded
   by the harness from the real src/js files, and returns the verdicts.
   fidelity.py carries the twin of this runner for the booted page; the two
   must step-for-step agree, which is why this file is deliberately tiny:
     spellPcs: S.key = key, then fitSpellPcs(ci)
     colours:  S.players.keys = {spec: stateCol ? {col: stateCol} : {}},
               then colourIntervals(ci, col)   (col null = the default path)
     joint:    fitJointPass(notes, spell, cis), verbatim
   Used by fidelity.mjs (CLI) and importable by future harness tests. */
import { loadApp } from './harness.mjs';

export function runVerdicts(cases) {
  const app = loadApp(['00-core.js', '10-state.js', '50e-fit-report.js'], ['fitJointPass', 'fitSpellPcs', 'colourIntervals', 'S']);
  const S = app.S,
    out = { spellPcs: [], colours: [], joint: [] };
  for (const c of cases.spellPcs) {
    S.key = c.key;
    out.spellPcs.push(app.fitSpellPcs(c.ci));
  }
  for (const c of cases.colours) {
    S.players.keys = { spec: c.stateCol ? { col: c.stateCol } : {} };
    out.colours.push(app.colourIntervals(c.ci, c.col));
  }
  for (const c of cases.joint) out.joint.push(app.fitJointPass(c.notes, c.spell, c.cis));
  return out;
}
