/* HOOK x STRINGS BY THE CARD + STRINGS FROM THE HOOK (2026-12-17; pairAvoid / strFromHook, 47-groove.js,
   24-generators.js). Whole app in Node, seeded deals. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

const DEAL = `let rs=SEED;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;newLoop(false);pickStyle({w:'italo'});
  for(const q of ['drums','bass','keys','chank','perc','lead'])applyCard(dealPass(q)[0]);`;
const seeded = (seed, body) => `(()=>{NOTE_ONLY=true;${DEAL.replace('SEED', seed)}${body}})()`;

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

export function register(t) {
  t.test('flags_on_by_default_and_the_old_deal_stays_reachable', async () => {
    /* v1.915 (Wim's ratings): both flags default to on; true deals as it was, with no generated card */
    const deal = async pre => evalIn(await loadWholeApp(), seeded(4242, `${pre};return JSON.stringify(dealPass('hstr').map(c=>[c.title,c.snd,c.f]))`));
    const a = await deal(''),
      on = await deal('PAIRAVOID_OLD=false;HOOKSTR_OLD=false'),
      b = await deal('PAIRAVOID_OLD=true;HOOKSTR_OLD=true');
    assert.equal(a, on, 'the default deal is not the flags-on deal');
    assert.ok(/fromHook/.test(a), 'no generated card in the default deal');
    assert.ok(!/fromHook/.test(b), 'a generated card was dealt with the flags set to as it was');
    assert.ok(!/"fromHook":"stabs"/.test(a), 'STABS was dealt: it lost the blind test (ANSWERS is call and response now, dealt again)');
  });

  t.test('avoid_list_keeps_avoided_strings_out_when_enough_cards_stay', async () => {
    const r = JSON.parse(
      evalIn(
        await loadWholeApp(),
        `(()=>{NOTE_ONLY=true;const out={n:0,avoided:0,four:0,hooksWithAv:HOOK_LIB.filter(H=>H.av&&H.av.length).length,bad:[]};
        HOOK_LIB.forEach(H=>(H.av||[]).forEach(x=>{if(!STR_STYLES.includes(x))out.bad.push(H.n+':'+x)}));
        ${DEAL.replace('SEED', '900')}
        /* eight hook cards with a list of moderate length, each put on the same dealt groove */
        const L=HOOK_LIB.map((H,i)=>[H,i]).filter(([H,i])=>H.av&&H.av.length>=5&&H.av.length<=25&&hookDealOk(i)&&H.ev&&H.ev.length).slice(0,8);
        for(const [H,i] of L){const c=card('lead',false);c.f={kind:'riff',hook:i,hookN:H.n,stay:H.stay?1:0,reshape:H.reshape?1:0,kn:{echo:0.2}};c.title=H.n;applyCard(c);
          let s2=77+i;Math.random=()=>(s2=(s2*16807)%2147483647)/2147483647;S.dealSeen={};
          PAIRAVOID_OLD=true;const D0=dealPass('hstr');
          s2=77+i;S.dealSeen={};PAIRAVOID_OLD=false;const D=dealPass('hstr');PAIRAVOID_OLD=true;
          const av=X=>X.filter(c=>c.f&&c.f.style&&H.av.includes(c.f.style)).length;
          out.n++;out.four+=D.length===4&&D.every(Boolean)?1:0;out.avoided+=av(D);out.before=(out.before||0)+av(D0)}
        return JSON.stringify(out)})()`
      )
    );
    assert.deepEqual(r.bad, [], 'av names a strings card that does not exist: ' + r.bad[0]);
    assert.ok(r.hooksWithAv > 40, `only ${r.hooksWithAv} hook cards carry an avoid list`);
    assert.ok(r.n >= 4, `too few deals with a hook that has a list (${r.n})`);
    assert.equal(r.four, r.n, 'a strings deal came back short');
    assert.ok(r.before > 0, 'the deals without the list held no avoided card: the test shows nothing');
    assert.ok(r.avoided * 3 <= r.before, `avoided cards dealt: ${r.before} without the list, ${r.avoided} with it`);
  });

  t.test('more_kinds_of_grown_hook_keep_the_rules', async () => {
    /* MOTIF (3) and CALL (4): a note on a quarter beat is a chord note (as often as the line manages), every note
       sits in the hook's range, the call leaves six silent 16ths after each long note; the call is dealt by
       default, the motif never (Wim, 2026-12-18) */
    const r = JSON.parse(
      evalIn(
        await loadWholeApp(),
        `(()=>{NOTE_ONLY=true;const out={def:GROWNVAR_OLD,n:0,beat:[0,0],line:[0,0],range:[],air:[],dealt:[0,0],motif:0};
        for(let k=0;k<8;k++){${DEAL.replace('SEED', '700+k*613').replace(",'lead']", "]")}S.walk.step=WALK.indexOf('lead');
          for(const f of [0,3,4]){let s1=99+k*7+f;const rr=()=>(s1=(s1*16807)%2147483647)/2147483647;const ev=grownEv(rr,f);out.n++;
            const occ=Array(64).fill(0);
            ev.forEach(e=>{const ci=hookCi(Math.floor(e[0]/16)),m=hookPitchOf({c:e[1],sd:e[4]},ci,e[0]%16),P=hookChordPcs(ci),on=P.chord.has(((m%12)+12)%12);
              for(let q=0;q<Math.max(1,e[2])&&e[0]+q<64;q++)occ[e[0]+q]=1;
              if(f){out.range.push(m);if(e[0]%4===0){out.beat[0]++;out.beat[1]+=on?1:0}}else if(e[0]%4===0){out.line[0]++;out.line[1]+=on?1:0}});
            if(f===4)for(const s of [16,48]){const L=ev.find(e=>e[0]===s);let q=s+(L?L[2]:0),a=0;while(q<s+16&&!occ[q]){a++;q++}out.air.push(a)}}
          for(const flag of [true,false]){GROWNVAR_OLD=flag;let s2=5+k;Math.random=()=>(s2=(s2*16807)%2147483647)/2147483647;
            for(let j=0;j<12;j++){const c=grownCard([]);if(c.f.grownFlav>=3)out.dealt[flag?0:1]++;if(c.f.grownFlav===3)out.motif++}}GROWNVAR_OLD=false}
        return JSON.stringify(out)})()`
      )
    );
    assert.equal(r.def, false, 'GROWNVAR_OLD defaults to on (the call is dealt)');
    assert.equal(r.motif, 0, 'the motif was dealt: it lost the blind test');
    assert.equal(r.dealt[0], 0, 'a new kind was dealt with the flag off');
    assert.ok(r.dealt[1] > 5, `the new kinds are hardly dealt with the flag on (${r.dealt[1]} of 96)`);
    assert.ok(r.beat[1] / r.beat[0] >= r.line[1] / r.line[0] - 0.03, `beat notes on the chord: new kinds ${r.beat[1]}/${r.beat[0]}, line ${r.line[1]}/${r.line[0]}`);
    assert.ok(Math.min(...r.range) >= 60 && Math.max(...r.range) <= 90, `range ${Math.min(...r.range)}-${Math.max(...r.range)}`);
    assert.ok(Math.min(...r.air) >= 6, `the call leaves air after each long note: ${r.air}`);
  });

  t.test('strings_from_the_hook_never_start_inside_a_hook_note', async () => {
    const r = JSON.parse(
      evalIn(
        await loadWholeApp(),
        `(()=>{NOTE_ONLY=true;const out={deals:0,cards:0,inside:[],answerNearHook:[],dealt:0};
        for(let k=0;k<10;k++){${DEAL.replace('SEED', '500+k*977')}
          const o=hookOcc();out.deals++;
          for(const kind of ['answer','with','counter','stabs','run']){const q=strFromHook(kind,rng(7));if(!q.some(Boolean))continue;out.cards++;
            q.forEach((e,s)=>{if(!e)return;
              if(o[s]===2)out.inside.push(kind+'@'+s);
              if(!['ost','cm','hit','run','line'].includes(e.t)||(e.t==='line'&&kind!=='answer')||(e.t==='ost'&&!(e.len>0)))out.inside.push('bad event '+kind+'@'+s);
              if((kind==='stabs'||kind==='run'||kind==='answer')&&o[s])out.answerNearHook.push(kind+'@'+s)})}
          HOOKSTR_OLD=false;const D=dealPass('hstr');HOOKSTR_OLD=true;
          if(D.length!==4||!D.every(Boolean))out.inside.push('short deal');
          out.dealt+=D.filter(c=>c.f&&c.f.fromHook).length;D.forEach(c=>{if(c.f&&c.f.fromHook==='stabs')out.inside.push('dealt '+c.f.fromHook)}); /* ANSWERS is dealt again since call and response (2026-12-18) */
          const g=D.find(c=>c.f&&c.f.fromHook);if(g){applyCard(g);if(!S.players.hstr.pat.some(Boolean))out.inside.push('empty pattern '+g.title)}}
        return JSON.stringify(out)})()`
      )
    );
    assert.deepEqual(r.inside, [], r.inside[0]);
    assert.deepEqual(r.answerNearHook, [], 'an answer, a stab or a run starts on a hook note: ' + r.answerNearHook[0]);
    assert.ok(r.cards >= 25, `only ${r.cards} generated patterns in ${r.deals} deals`);
    assert.ok(r.dealt >= r.deals, `only ${r.dealt} generated cards dealt in ${r.deals} deals`);
  });
}
