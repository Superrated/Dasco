/* DARK HOUSE (46l-night.js; Wim, chat tests 1-15, 2026-12-23): the approved line, arp and pad come out note for note, in every key the hook is the
   bass's own line two octaves up, nothing of it is dealt outside a dark groove, and leaving it leaves nothing behind. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const SETUP = `let sd0=77;const keepR=Math.random;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;NOTE_ONLY=true;newLoop(false);
  const HOUSE=dealStyles().find(c=>c.w==='french'),W=q=>WALK.indexOf(q);
  const put=(p,f)=>{S.walk.step=W(p);for(let n=0;n<80;n++){const c=dealPass(p).find(f);if(c){applyCard(c);return c}}return null};
  const run=(p,bars)=>{const out=[];const kb=bassVoice,kl=leadNote,kh=hsVoice,kk=keysVoice;
    bassVoice=(t,m,l,o)=>out.push([Math.round((t-10-.004)/sd()),m,o.v]);leadNote=(t,m)=>out.push([Math.round((t-10-.004)/sd()),m]);
    hsVoice=(t,m)=>out.push([Math.round((t-10-.004)/sd()),m]);keysVoice=(t,n,l)=>out.push([Math.round((t-10-.004)/sd()),n.join(' '),Math.round(l/sd())]);
    try{for(let s=0;s<bars*16;s++){const bar=s>>4,bs=s%16;nightStep(p,{t:10+s*sd(),d:sd(),bar,bs,s:s%64,ci:slotAtS(bar,bs),nci:slotAt(bar+1),b:null})}}
    finally{bassVoice=kb;leadNote=kl;hsVoice=kh;keysVoice=kk}return out};`;

export function register(t) {
  t.test('dark_house_plays_the_approved_groove', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(evalIn(app, `(()=>{${SETUP}try{
      S.key=5;S.scale='aeolian';S.keyMine=true;applyScale();styleApply(HOUSE,true);
      put('keys',c=>c.title==='LATE NIGHT');put('bass',c=>c.title==='SLOW PULL'&&c.f.night.r===0);put('lead',c=>c.title==='TOGETHER');put('hstr',c=>c.title==='SLOW CLIMB');
      return JSON.stringify({bass:run('bass',16),lead:run('lead',16),keys:run('keys',4),hstr:run('hstr',4),bpm:S.bpm,mix:[S.pump,S.swing],gtr:S.players.chank.mute})
    }finally{Math.random=keepR}})()`));
    const A = [[0, 29], [6, 32], [12, 39], [16, 29], [32, 37], [38, 36], [44, 32], [48, 34], [60, 32]],
      B = [...A.slice(0, 6), [44, 39], [48, 41], [60, 39]],
      line = [0, 1, 2, 3].flatMap(k => (k === 3 ? B : A).map(([s, m]) => [s + 64 * k, m]));
    assert.deepEqual(r.bass.filter(e => e[2] > 0.7).map(e => e.slice(0, 2)), line, 'the bass line');
    assert.deepEqual(r.lead, line.map(([s, m]) => [s, m + 24]), 'the hook is that line two octaves up');
    assert.deepEqual(r.bass.filter(e => e[2] <= 0.7 && e[0] < 16).map(e => e.slice(0, 2)), [[3, 29], [5, 29], [10, 29], [11, 41], [15, 29]], 'the rolling notes');
    assert.deepEqual(r.keys, [[0, '41 53 60 63 67 72', 32], [32, '46 58 61 65 68 72', 32]], 'the pad holds two bars and keeps F and C');
    assert.deepEqual(r.hstr.slice(0, 5), [[0, 77], [3, 80], [6, 84], [9, 87], [15, 84]], 'the arp');
    assert.equal(r.bpm, 124);
    assert.deepEqual(r.mix, [0.62, 0.56]);
    assert.equal(r.gtr, true, 'no guitar in HOUSE unless you pick one');
  });
  t.test('dark_house_holds_in_every_key_and_leaves_no_trace', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(evalIn(app, `(()=>{${SETUP}try{
      const o={apart:0,low:99,hi:0,sour:0,arpHi:0,arpLo:200,n:0,padN:[9,0],titles:0,leak:[],snd:0},SN=DARK_SNDS,TONES=new Set();
      for(let key=0;key<12;key++)for(const scale of ['aeolian','dorian','phrygian'])for(let k=0;k<4;k++){newLoop(false);S.key=key;S.scale=scale;S.keyMine=true;applyScale();styleApply(HOUSE,true);
        ['keys','bass','lead','hstr'].forEach(p=>{S.walk.step=W(p);const D=dealPass(p);if(D.length!==4||new Set(D.map(c=>c.title)).size!==4)o.titles++;D.forEach(c=>TONES.add(p+c.snd));if(p!=='lead'&&new Set(D.map(c=>c.snd)).size!==4)o.titles++;applyCard(D[k])});
        const b=run('bass',16).filter(e=>e[2]>.7),h=run('lead',16),a=run('hstr',4),K=run('keys',4),bs=new Map(b);
        const hv=S.players.lead.spec.night.h;o.n++;
        h.forEach(([s,m])=>{const up=hv===5||hv===2&&s%64>=32?36:24;if((m-up-bs.get(s))%12||(up===24&&bs.get(s)!==m-24)){o.apart++;(o.ex=o.ex||[]).length<8&&o.ex.push([key,scale,S.players.lead.spec.night,s,bs.get(s),m-up,slotAt(s>>4)])}const pc=((m-S.key)%12+12)%12;if(!SCALE.includes(pc))o.sour++});
        b.forEach(([s,m])=>{o.low=Math.min(o.low,m);o.hi=Math.max(o.hi,m)});a.forEach(([s,m])=>{o.arpHi=Math.max(o.arpHi,m);o.arpLo=Math.min(o.arpLo,m)});
        K.forEach(([s,n])=>{const c=n.split(' ').length;o.padN=[Math.min(o.padN[0],c),Math.max(o.padN[1],c)]})}
      /* a dark groove saved and loaded comes back dark; another style takes all of it out */
      const sn=snapshot(),pat=JSON.stringify(S.players.bass.pat);
      styleApply(dealStyles()[0]);o.off=[S.dark,S.grit,S.lpf&&S.lpf.bass,S.pgrit.lead,S.players.chank.mute];
      grooveApply({s:sn,name:""});o.back=[S.dark,S.grit,JSON.stringify(S.players.bass.pat)===pat,!!nightSpec('bass')];
      o.tones=TONES.size;o.pool=Object.fromEntries(Object.entries(NIGHT_SNDS).map(([k,L])=>[k,L.length]));o.names=[NIGHT_LINES,NIGHT_HOOKS,NIGHT_ARPS,NIGHT_PROGS].map(L=>L.length-new Set(L.map(x=>x.n)).size);styleApply(HOUSE,true);o.beats=[];for(let n=0;n<40;n++){const D=dealPass('drums');if(D.length<4||D.some(c=>!NIGHT_DRUMS.includes(c.title.replace(/ BEAT$/,''))))o.beats.push(D.map(c=>c.title).join())}o.empty=[];NIGHT_LINES.forEach((L,l)=>NIGHT_HOOKS.forEach((H,h)=>[false,true].forEach(a=>{const E=nightHookEv(l,h,a);if(E.length<2||!E.some(e=>e[0]<32)||E.some((e,i)=>i&&e[0]<=E[i-1][0])||E.some(e=>e[0]+e[2]>65))o.empty.push([L.n,H.n,a,E.length])})));o.share={};for(let n=0;n<600;n++)for(const q of ['keys','lead','hstr'])nightPool(q).forEach(x=>o.share[x]=(o.share[x]||0)+1/600);newLoop(false);o.fresh=[S.dark,S.grit];
      for(const st of dealStyles()){newLoop(false);styleApply(st);for(let n=0;n<12;n++)for(const p of ['keys','lead','hstr'])dealPass(p).forEach(c=>{if(SN.includes(c.snd)||(c.f&&c.f.night))o.leak.push(c.snd)})}
      return JSON.stringify(o)
    }finally{Math.random=keepR}})()`));
    console.log('     ' + JSON.stringify(r));
    assert.equal(r.apart, 0, 'hook and bass are one line');
    assert.equal(r.sour, 0, 'every note in the key');
    assert.ok(r.low >= 28 && r.hi <= 54, 'the bass stays a bass');
    assert.ok(r.arpLo >= 62 && r.arpHi <= 98, 'the arp stays above the hook and under the ice');
    assert.ok(r.padN[0] >= 4 && r.padN[1] <= 6);
    assert.equal(r.titles, 0, 'four different cards');
    assert.deepEqual(r.off, [false, 0.3, null, null, false]);
    assert.deepEqual(r.back, [true, 0, true, true]);
    assert.deepEqual(r.fresh, [false, 0.3]);
    assert.equal(r.tones, Object.values(r.pool).reduce((a, b) => a + b, 0), 'all its sounds are dealt');
    assert.deepEqual(r.beats, [], 'house beats only');
    assert.deepEqual(r.names, [0, 0, 0, 0], 'every card has its own name');
    assert.deepEqual(r.empty, [], 'every hook card plays, with every line');
    assert.ok(r.share.nightlead > 0.99 && r.share.nightarp > 0.99 && r.share.nightpad > 0.99, 'the approved sound is in every hand');
    for (const [win, lose] of [['nightvox', 'nightbrass'], ['nightglass', 'nightbrass'], ['nightpulse', 'nightbell'], ['nighthollow', 'nightglow']])
      assert.ok(r.share[win] > r.share[lose] * 1.4 && r.share[lose] > 0.1, `his pick ${win} comes up more than ${lose}: ${r.share[win]} ${r.share[lose]}`);
    assert.deepEqual(r.leak, [], 'none of it is dealt anywhere else');
  });
}
