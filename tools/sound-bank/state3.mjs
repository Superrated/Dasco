/* SOUND BANKS stage 3 gate: every per-sound table of the bass, guitar, keys and strings layers as the app holds it
   after load (functions as their source text, Sets as sorted lists, object keys sorted, list order kept), so moving a
   table onto the sound entries can be checked equal:

     node tools/sound-bank/state3.mjs /tmp/s3-before.json   # old tree
     node tools/sound-bank/state3.mjs /tmp/s3-after.json && cmp /tmp/s3-before.json /tmp/s3-after.json */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const T = ['SOUNDS.bass', 'SOUNDS.chank', 'SOUNDS.keys', 'SOUNDS.hstr', 'SOUNDS.lead',
  'TRIM.bass', 'TRIM.chank', 'TRIM.keys', 'TRIM.hstr', 'TRIM.lead', 'LPMUL.bass', 'LPMUL.chank', 'LPMUL.keys', 'LPMUL.hstr',
  'DEAL_CUR', 'STRP', 'STR_LV', 'STR_BODY', 'STR_SUSTAINING', 'STR_DECAYING', 'HSTR_SKIP', 'DEAL_BAN',
  'GTRP', 'GTR_AMP_RIG', 'GTR_FAV', 'STRAT', 'BITE_SND',
  'KEYS_CHAR', 'KEYFN', 'PKEYS', 'KSPACE_DEF', 'KAMP_DEF', 'KPH_DEF', 'KROLL_SET', 'KWIDE_SET', 'KFX_EP', 'KM_EP',
  'BED_KEYS_SND', 'SUSTAIN', 'KEYS_SKIP', 'KEYS_FAM'];
const app = await loadWholeApp([]);
const out = evalIn(app, `(() => {
  const enc = v => typeof v === 'function' ? 'fn:' + v.toString() : v instanceof Set ? { set: [...v].sort() }
    : Array.isArray(v) ? v.map(enc) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, enc(v[k])])) : v;
  const o = {};
  for (const e of ${JSON.stringify(T)}) { let v; try { v = eval(e); } catch (x) { v = 'MISSING'; } o[e] = enc(v); }
  return JSON.stringify(o);
})()`);
fs.writeFileSync(process.argv[2] || '/tmp/s3.json', out);
const d = JSON.parse(out);
console.log(Object.entries(d).filter(([k, v]) => v === 'MISSING').map(([k]) => k).join(' ') || 'all tables found');
process.exit(0);
