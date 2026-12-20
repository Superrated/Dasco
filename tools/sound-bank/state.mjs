/* SOUND BANKS gate (stage 1): everything the app knows about each hook sound after load, written as one canonical
   JSON (object keys sorted, HOOK2's own key order kept as a list), plus the same after each live A/B flag is flipped
   (THICK_ON, HOOKDOWN_OLD, the four PATCHCUT flags). Run it before and after a change and compare the files:

     node tools/sound-bank/state.mjs /tmp/before.json   # on the old tree
     node tools/sound-bank/state.mjs /tmp/after.json && cmp /tmp/before.json /tmp/after.json

   The trim is the sum the app plays (partGain: TRIM.lead + LEAD_TRIM_323), so moving a trim between the two
   tables is not a change. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const app = await loadWholeApp([]);
const snap = evalIn(app, `(() => {
  const ks = Object.keys(HOOK2), o = {};
  const tr = k => ((TRIM.lead || {})[k] || 0) + (LEAD_TRIM_323[k] || 0);
  const one = () => ({ HOOK2: JSON.parse(JSON.stringify(HOOK2)), partner: JSON.parse(JSON.stringify(LEAD_PARTNER)),
    lp: Object.fromEntries(ks.map(k => [k, LPMUL.lead[k]])), cutBase: { ...HOOKCUT_BASE } });
  o.order = ks;
  o.soundsLead = SOUNDS.lead;
  o.layer = LEAD_LAYER; o.oct = LEAD_OCT; o.prof = PERF_PROF;
  o.trim = Object.fromEntries(ks.map(k => [k, tr(k)]));
  o.trimOther = Object.fromEntries(Object.entries(TRIM.lead).filter(([k]) => !HOOK2[k]));
  o.thickOld = THICK_OLD;
  o.boot = one();
  THICK_ON = true; thickSync(); o.thickOn = one();
  THICK_ON = false; thickSync(); o.thickOff = one();
  HOOKDOWN_OLD = true; hookCutSync(); o.hookDownOld = one();
  HOOKDOWN_OLD = false; hookCutSync();
  VOXCUT_OLD = !VOXCUT_OLD; DXSTR_OLD = !DXSTR_OLD; DWELL_OLD = !DWELL_OLD; HPIANO_OLD = !HPIANO_OLD; patchCutSync(); o.patchCutFlip = one();
  return JSON.stringify(o);
})()`);
const sortKeys = v => Array.isArray(v) ? v.map(sortKeys) : v && typeof v === 'object'
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sortKeys(v[k])])) : v;
const d = JSON.parse(snap);
const order = d.order; delete d.order;
fs.writeFileSync(process.argv[2] || '/tmp/sound-state.json', JSON.stringify({ order, ...sortKeys(d) }, null, 0));
console.log('hook sounds', order.length, '->', process.argv[2] || '/tmp/sound-state.json');
process.exit(0);
