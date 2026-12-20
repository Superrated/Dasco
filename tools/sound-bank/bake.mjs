/* SOUND BANKS stage 1, the one-time bake (2026-12-20). Loads the app's files up to the hook polish passes, runs the
   passes (the static top of 45-sounds.js, up to the base64 decode), and writes src/js/44f-entries.js: one entry per
   hook sound holding everything that was looked up by id in other tables (the patch values after the passes, the
   level trim = TRIM.lead + LEAD_TRIM_323, LEAD_PARTNER, LEAD_LAYER, LEAD_OCT, PERF_PROF).
   Run once on the tree BEFORE the tables were removed; kept as the record of how the entries were made. The passes
   tied to live A/B flags (patch-cut fixes, the hook rule's x0.7, THICK) are not baked: they stay in 45-sounds.js. */
import fs from 'node:fs';
import path from 'node:path';
import { loadApp, listAppFiles, evalIn, ROOT, WHOLE_SKIP } from '../harness/harness.mjs';
const files = listAppFiles().filter(f => f < '45-sounds.js' && !WHOLE_SKIP.includes(f));
const app = loadApp(files);
const s45 = fs.readFileSync(path.join(ROOT, 'src/js/45-sounds.js'), 'utf8');
const cut = s45.indexOf('/* v1.118: FM patches arrive as base64');
if (cut < 0) throw new Error('marker not found');
evalIn(app, s45.slice(0, cut));
const trimSrc = s45.match(/const LEAD_TRIM_323 = (\{[\s\S]*?\n\});/)[1];
const D = JSON.parse(evalIn(app, `(() => { const T = ${trimSrc};
  Object.keys(T).forEach(k => { if (HOOK2[k + 'T'] && T[k + 'T'] == null) T[k + 'T'] = T[k]; });
  return JSON.stringify({ HOOK2, T, TL: TRIM.lead, P: LEAD_PARTNER, L: LEAD_LAYER, O: LEAD_OCT, F: PERF_PROF }); })()`));
const js = v => JSON.stringify(v).replace(/"([A-Za-z_]\w*)":/g, '$1:');
const lines = [];
for (const [k, v] of Object.entries(D.HOOK2)) {
  const e = { e: k === 'dxclav' || k === 'dxclav3' ? 'clav' : k === 'housepiano' ? 'hpiano' : v.dx64 ? 'dx' : 'hook' };
  if (/T$/.test(k) && D.HOOK2[k.slice(0, -1)]) e.cand = 1; /* added after the run: the TAL upgrades were added after SOUNDS.lead */
  const tr = (D.TL[k] || 0) + (D.T[k] || 0);
  if (tr) e.trim = tr;
  if (D.P[k]) e.partner = D.P[k];
  if (D.L[k]) e.lay = D.L[k];
  if (D.O[k]) e.oct = D.O[k];
  if (D.F[k]) e.prof = D.F[k];
  e.v = v;
  lines.push('  ' + k + ': ' + js(e));
}
const moved = Object.keys(D.TL).filter(k => D.HOOK2[k]);
const head = fs.readFileSync(new URL('./entries-head.js', import.meta.url), 'utf8');
const tail = fs.readFileSync(new URL('./entries-tail.js', import.meta.url), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src/js/44f-entries.js'), head + 'const SND = {\n' + lines.join(',\n') + '\n};\n' + tail);
console.log(lines.length, 'entries; TRIM.lead keys moved onto entries:', moved.join(' '));
process.exit(0);
