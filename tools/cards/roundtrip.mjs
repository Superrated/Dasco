#!/usr/bin/env node
/* CARD FORMAT v2, round trip (stage 2): over dealt grooves, does a key card's note read as a step of the key
   (data/v2/hooks.json) give the pitch class today's card gives over the home chord (hookPitchRaw, slot 0)?
   Says how much the automatic conversion alone would change what plays, and why.
     node tools/cards/roundtrip.mjs [--n=200] [--seed0=1000] */
import fs from 'node:fs';
import path from 'node:path';
import { loadWholeApp, evalIn, ROOT } from '../harness/harness.mjs';
const arg = (k, d) => +((process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3) || d);
const N = arg('n', 200), SEED0 = arg('seed0', 1000);
const V2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/v2/hooks.json'), 'utf8')).cards.filter(c => c.follow === 'key' && c.notes.length && !c.lang);
const T = { n: 0, same: 0, home: 0, tonic: 0, seven: 0, col: {}, why: {} };
for (let i = 0; i < N; i++) {
  const app = await loadWholeApp();
  const r = JSON.parse(
    evalIn(
      app,
      `(()=>{NOTE_ONLY=true;let sd0=${SEED0 + i};const R=()=>(sd0=(sd0*16807)%2147483647)/2147483647;Math.random=R;
      newLoop(false);const st=STYLES[Math.floor(R()*STYLES.length)];pickStyle({w:st.w});
      for(const q of ['drums','bass','keys']){const D=dealPass(q);applyCard(D[Math.floor(R()*D.length)]||D[0])}
      const V=${JSON.stringify(V2.map(c => [c.was, c.notes.map(n => n[1])]))},ci=S.slots[0],out=[];
      for(const [h,ds] of V){const H=HOOK_LIB[h];H.ev.forEach((e,k)=>{out.push([((hookPitchRaw({c:e[1],sd:e[4]||0,len:e[2]},ci,e[0])%12)+12)%12,ds[k]])})}
      return JSON.stringify({key:S.key,scale:SCALE,off:CH[ci].off,col:typeof chordColour==='function'?chordColour():'nine',t:CH[ci].t,out})})()`
    )
  );
  const tonic = ((r.off % 12) + 12) % 12 === 0, seven = r.scale.length === 7;
  T.home++; if (tonic) T.tonic++; if (seven) T.seven++;
  let same = 0;
  for (const [pc, d] of r.out) {
    const want = (r.key + r.scale[((d % r.scale.length) + r.scale.length) % r.scale.length]) % 12;
    T.n++; if (pc === want) { T.same++; same++; }
  }
  const k = (tonic ? 'home chord is the key chord' : 'home chord is another chord') + ', ' + r.col + (seven ? '' : ', scale of ' + r.scale.length);
  T.why[k] = T.why[k] || [0, 0, 0]; T.why[k][0]++; T.why[k][1] += same; T.why[k][2] += r.out.length;
}
console.log(`${N} dealt grooves x ${V2.length} key cards: ${(100 * T.same / T.n).toFixed(1)}% of notes keep their pitch class when read as steps of the key`);
console.log(`home chord = the key's own chord in ${T.tonic}/${T.home} grooves; 7-note scale in ${T.seven}/${T.home}`);
for (const k of Object.keys(T.why).sort((a, b) => T.why[b][0] - T.why[a][0])) console.log(`  ${k}: ${T.why[k][0]} grooves, ${(100 * T.why[k][1] / T.why[k][2]).toFixed(0)}% same`);
process.exit(0);
