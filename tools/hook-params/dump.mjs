/* dump the hook patch table as the app holds it after every load-time polish pass */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const app = await loadWholeApp([]);
const out = evalIn(app, `JSON.stringify({ver: VERSION, HOOK2, LEAD_PARTNER, LEAD_SKIP, WARM_SND: typeof WARM_SND!=='undefined'?WARM_SND:null,
 DEAL_BAN:[...DEAL_BAN], TRIM: Object.assign({}, TRIM.lead, LEAD_TRIM_323) /* SOUND BANKS: a hook sound's whole trim is on its entry (LEAD_TRIM_323 view; it used to be split with TRIM.lead) */, LPMUL: LPMUL.lead, worlds: typeof WORLDS!=='undefined'? Object.fromEntries(Object.entries(WORLDS).map(([k,w])=>[k,w.lead||null])):null,
 sounds: SOUNDS.lead.map(x=>x[0])})`);
fs.writeFileSync(new URL('./hook2.json', import.meta.url), out);
const d = JSON.parse(out); console.log(d.ver, Object.keys(d.HOOK2).length, d.worlds, d.LEAD_SKIP, d.WARM_SND);
process.exit(0);
