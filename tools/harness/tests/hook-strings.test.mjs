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
  t.test('flags_off_the_strings_deal_is_as_it_was', async () => {
    /* both flags default to "as it was": the hook cards carry av, and nothing reads it */
    const deal = async pre => evalIn(await loadWholeApp(), seeded(4242, `${pre};return JSON.stringify(dealPass('hstr').map(c=>[c.title,c.snd,c.f]))`));
    const a = await deal(''),
      b = await deal('PAIRAVOID_OLD=true;HOOKSTR_OLD=true');
    assert.equal(a, b);
    assert.ok(!/fromHook/.test(a), 'a generated card was dealt with the flags off');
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

  t.test('strings_from_the_hook_never_start_inside_a_hook_note', async () => {
    const r = JSON.parse(
      evalIn(
        await loadWholeApp(),
        `(()=>{NOTE_ONLY=true;const out={deals:0,cards:0,inside:[],answerNearHook:[],dealt:0};
        for(let k=0;k<10;k++){${DEAL.replace('SEED', '500+k*977')}
          const o=hookOcc();out.deals++;
          for(const kind of ['answer','with']){const q=strFromHook(kind,rng(7));if(!q.some(Boolean))continue;out.cards++;
            q.forEach((e,s)=>{if(!e)return;
              if(o[s]===2)out.inside.push(kind+'@'+s);
              if(kind==='answer'&&o[s])out.answerNearHook.push(s);
              if(e.t!=='ost'||!(e.len>0))out.inside.push('bad event '+kind+'@'+s)})}
          HOOKSTR_OLD=false;const D=dealPass('hstr');HOOKSTR_OLD=true;
          if(D.length!==4||!D.every(Boolean))out.inside.push('short deal');
          out.dealt+=D.filter(c=>c.f&&c.f.fromHook).length;
          const g=D.find(c=>c.f&&c.f.fromHook);if(g){applyCard(g);if(!S.players.hstr.pat.some(Boolean))out.inside.push('empty pattern '+g.title)}}
        return JSON.stringify(out)})()`
      )
    );
    assert.deepEqual(r.inside, [], r.inside[0]);
    assert.deepEqual(r.answerNearHook, [], 'an answer starts on a hook note');
    assert.ok(r.cards >= 10, `only ${r.cards} generated patterns in ${r.deals} deals`);
    assert.ok(r.dealt >= r.deals, `only ${r.dealt} generated cards dealt in ${r.deals} deals`);
  });
}
