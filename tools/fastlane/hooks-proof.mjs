#!/usr/bin/env node
/* Proof dump for the hook card library (A4: hooks out of code). Prints, deterministically, everything that
   reads HOOK_LIB: every card (full JSON), HOOK_SND, HOOK_TAGS, HOOK_OLD/HOOK_NEW, hookOf for every card by
   number+name, by name only, by number only (old-save path), hookCatchAt for every card.
     node tools/fastlane/hooks-proof.mjs > hooks-lib.txt
   Pair it with `node tools/lab/deal.mjs --n=300 --seed0=1000` (deal + 8-bar note plan) and compare the
   sha256 of both outputs before and after a change: they must be byte-identical. */
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const app = await loadWholeApp(['HOOK_LIB', 'HOOK_SND', 'HOOK_TAGS', 'HOOK_OLD', 'HOOK_NEW', 'hookOf', 'hookCatchAt']);
const out = evalIn(app, `(()=>{
  const r = { n: HOOK_LIB.length, OLD: HOOK_OLD, NEW: HOOK_NEW, SND: HOOK_SND, TAGS: HOOK_TAGS, lib: HOOK_LIB, of: [], catch: [] };
  const key = H => H && [H.n, HOOK_LIB.indexOf(H)];
  for (let i = 0; i < HOOK_LIB.length + 5; i++) {
    const H = HOOK_LIB[i];
    r.of.push([i, key(hookOf({ hook: i, hookN: H && H.n })), key(hookOf({ hook: i })), key(hookOf({ hook: 0, hookN: H && H.n })), key(hookOf({ hook: i, hookN: 'NO SUCH' }))]);
  }
  for (let i = 0; i < HOOK_LIB.length; i++) { let c; try { c = JSON.stringify(hookCatchAt(i)); } catch (e) { c = 'ERR ' + e; } r.catch.push(c); }
  return JSON.stringify(r);
})()`);
process.stdout.write(out + '\n');
process.exit(0);
