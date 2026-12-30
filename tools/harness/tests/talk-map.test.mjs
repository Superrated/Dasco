/* THE TALK MAP (2026-12-18, src/js/24b-talk.js; the ANSWER step, stage 1; lane file docs/handoffs/answer-step.md).
   Covering tests: hookOcc reads the map (note for note as before); under ANSWERS THE HOOK no answer note starts inside
   a sounding hook note and the floor is the hook's wherever the hook sounds; the live echo (synAnswer) stays out of a
   gap the strings card answers and fires there again with ECHO_STACK_OLD; the two TODAY items exist, play ANSWERS THE
   HOOK on saved grooves, and tnResetAB puts the switch back. Saved grooves and seeded dice only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

const TALK_DEALT = ['bar', 'two', 'last'];

export const files = ['00-core.js'];
export const expose = [];

const GROOVES = ['r1', 'g1141336', 'r22', 'r20', 'r5'];

export function register(t) {
  t.test('talk_map_one_reading_of_who_speaks', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const out=[];
          for(const id of ${JSON.stringify(GROOVES)}){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});S.walk.step=WALK.length-1;
            const P=S.players.hstr;P.spec={fromHook:'answer'};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
            const M=talkMap(),h=hookOcc();
            out.push({id,same:JSON.stringify(M.hook)===JSON.stringify(h),len:[M.hook.length,M.ans.length,M.floor.length],
              inside:M.inside.length,ans:M.ans.filter(x=>x===1).length,
              floor:M.floor.every((f,s)=>f===(M.hook[s]?'hook':M.ans[s]?'ans':null)),
              hookFloor:M.floor.filter(f=>f==='hook').length,ansFloor:M.floor.filter(f=>f==='ans').length})}
          return JSON.stringify(out)})()`
      )
    );
    for (const x of r) {
      assert.ok(x.same, x.id + ': hookOcc is the map\'s hook row');
      assert.deepEqual(x.len, [64, 64, 64], x.id + ': four bars of 16ths');
      assert.ok(x.ans >= 2, x.id + ': the answer card writes notes');
      assert.equal(x.inside, 0, x.id + ': no answer note starts inside a sounding hook note');
      assert.ok(x.floor, x.id + ': the hook has the floor wherever it sounds, the answer only in its gaps');
      assert.ok(x.hookFloor > 0 && x.ansFloor > 0, x.id + ': both speak');
    }
  });

  t.test('talk_echo_stays_out_of_a_written_answer', async () => {
    const run = async (id, old) => {
      const app = await loadWholeApp();
      return JSON.parse(
        evalIn(
          app,
          `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();
            const P=S.players.hstr;P.spec={fromHook:'answer'};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
            ECHO_STACK_OLD=${old};
            let fired=0,stack=0;const keep=synAnswer;
            synAnswer=function(x){const b=S.ansBar;keep(x);if(S.ansBar!==b&&S.ansBar===x.bar){fired++;
              let gap=0;for(let s=x.bs;s<16&&!S.pocket.hook[s];s++)gap++;if(talkWritten(x,gap))stack++}};
            let err=null;try{PL.forEach(q=>dropCache(q));stop();const sdv=sd();start();for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=sdv}stop()}catch(e){err=String(e)}
            return JSON.stringify({fired,stack,err})})()`
        )
      );
    };
    for (const id of ['r1', 'g1141336']) {
      const now = await run(id, false),
        old = await run(id, true);
      assert.equal(now.err, null);
      assert.equal(old.err, null);
      assert.equal(now.stack, 0, id + ': no echo in a gap the strings card answers');
      assert.ok(old.stack >= 4, id + ': ECHO_STACK_OLD plays the echo on the answer as before (' + old.stack + ')');
    }
  });

  t.test('talk_today_items_and_switch', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{ECHO_STACK_OLD=true;tnResetAB();const it=TODAY.filter(x=>x.kind==='echostack');
          return JSON.stringify({reset:ECHO_STACK_OLD,ids:it.map(x=>x.id),live:it.every(x=>(!x.off||x.off==='parked')),grv:it.every(x=>TODAY_GROOVES[x.grv]),
            str:it.every(x=>x.str&&x.str.fromHook==='answer')})})()`
      )
    );
    assert.equal(r.reset, false, 'tnResetAB: the echo stays out again');
    assert.deepEqual(r.ids, ['echo-stack-r1', 'echo-stack-italo']);
    assert.ok(r.live && r.grv && r.str, 'two live items on saved grooves, ANSWERS THE HOOK on both sides');
  });

  /* CALL, AIR, RESPONSE (Wim, 2026-12-18: "the call, a bar nothing, then the response in bar 3 for example. But do add a
     few options depending"): with a spacing the hook sounds only in its call bars, the strings only in the answer bars,
     the bars between are air, and the answer is the call bar's own rhythm, at most four notes a bar. */
  t.test('talk_spaced_answer_call_air_response', async () => {
    const run = async (id, sp) => {
      const app = await loadWholeApp();
      return JSON.parse(
        evalIn(
          app,
          `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();S.walk.step=WALK.length-1;
            const o0=talkOcc('lead');
            const P=S.players.hstr;P.spec={fromHook:'answer',space:'${sp}'};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
            const cap=[],keep=MT;MT=(p,t,m,len,vel)=>{if(p==='lead'||p==='hstr')cap.push([p,t]);return keep(p,t,m,len,vel)};
            let err=null,d=0,T0=0;try{PL.forEach(q=>dropCache(q));stop();d=sd();start();T0=S.nextT;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep}
            const bars=p=>{const b=Array(8).fill(0);cap.filter(c=>c[0]===p).forEach(c=>{const k=Math.floor((c[1]-T0+d*0.5)/(16*d));if(k>=0&&k<8)b[k]++});return b};
            const M=talkMap(),T=TALK_SPACE['${sp}'],pat=S.players.hstr.pat,on=pat.map((e,s)=>e?s:-1).filter(s=>s>=0);
            return JSON.stringify({err,hook:bars('lead'),str:bars('hstr'),call:T.call,ans:T.ans,src:T.src,inside:M.inside.length,
              perBar:[0,1,2,3].map(b=>on.filter(s=>Math.floor(s/16)===b).length),
              rhythm:T.ans.every((ab,k)=>on.filter(s=>Math.floor(s/16)===ab).every(s=>o0[T.src[k]*16+s%16]===1)),
              lines:on.every(s=>pat[s].t==='line'&&pat[s].resp),last:on.length?((pat[on.at(-1)].i%7)+7)%7:null,
              lastB:(()=>{const B=S.players.hstr.patB,ob=B.map((e,s)=>e?s:-1).filter(s=>s>=0);return ob.length?((B[ob.at(-1)].i%7)+7)%7:null})(),rest:TALK_REST})})()`
        )
      );
    };
    for (const [id, sp] of [['r1', 'bar'], ['g1141336', 'two'], ['r22', 'last'], ['r5', 'bar'], ['r20', 'two']]) {
      const x = await run(id, sp);
      assert.equal(x.err, null, id);
      for (let b = 0; b < 8; b++) {
        const call = x.call.includes(b % 4),
          ans = x.ans.includes(b % 4);
        assert.ok(call ? x.hook[b] > 0 : x.hook[b] === 0, `${id} ${sp}: the hook plays only its call bars ${x.hook}`);
        assert.ok(ans ? x.str[b] > 0 : x.str[b] === 0, `${id} ${sp}: the strings play only the answer bars ${x.str}`);
      }
      assert.ok(x.perBar.every(n => n <= 4), `${id} ${sp}: at most four answer notes a bar ${x.perBar}`);
      assert.ok(x.rhythm, `${id} ${sp}: the answer is on the call bar's own 16ths`);
      assert.ok(x.lines, `${id} ${sp}: scale-step line events, marked as the response`);
      /* THE ANSWER STEP (stage 3): bars 1-4 end open on the fifth, bars 5-8 (patB) come home on the root */
      assert.equal(x.last, 4, `${id} ${sp}: bars 1-4 end open on the fifth`);
      assert.equal(x.lastB, 0, `${id} ${sp}: bars 5-8 come home on the root`);
      assert.equal(x.inside, 0, `${id} ${sp}: no answer note inside a sounding hook note`);
      assert.equal(x.rest, false, `${id} ${sp}: the hook's rest ends with the step (a note you play yourself is never held back)`);
    }
  });

  /* Wim, 2026-12-30: "Answer timing for the other relevant answer cards as well" */
  t.test('talk_spacings_on_the_other_answer_cards', async () => {
    const r = [];
    for (const id of ['r1', 'g1141336', 'r5']) {
      const app = await loadWholeApp();
      r.push(...JSON.parse(
        evalIn(
          app,
          `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();S.walk.step=WALK.length-1;const out=[],keep=MT;
            for(const kind of ANS_SPACED.slice(1))for(const sp in TALK_SPACE){
              const o0=talkOcc('lead'),P=S.players.hstr;P.spec={fromHook:kind,space:sp};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
              const cap=[];MT=(p,t,m,len,vel)=>{if(p==='lead'||p==='hstr')cap.push([p,t]);return keep(p,t,m,len,vel)};
              let err=null,d=0,T0=0;try{PL.forEach(q=>dropCache(q));stop();d=sd();start();T0=S.nextT;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}
              MT=keep;const T=TALK_SPACE[sp],bars=p=>{const b=Array(8).fill(0);cap.filter(c=>c[0]===p).forEach(c=>{const st=Math.floor((c[1]-T0)/d+0.5),k=Math.floor(st/16);if(p==='lead'&&st%16===15)return;/* a pickup into the next bar */if(k>=0&&k<8)b[k]++});return b};
              out.push({id:'${id} '+kind+' '+sp,err,hook:bars('lead'),str:bars('hstr'),src:T.src.map(b=>o0.slice(b*16,b*16+16).includes(1)),call:T.call,ans:T.ans,per:T.per||4,n:P.pat.filter(Boolean).length,inside:talkMap().inside.length})}
            return JSON.stringify(out)})()`
        )
      ));
    }
    let played = 0;
    for (const x of r) {
      assert.equal(x.err, null, x.id);
      for (let b = 0; b < 8; b++) {
        const call = x.per === 8 ? b < 4 : x.call.includes(b % 4),
          ans = x.per === 8 ? b >= 4 : x.ans.includes(b % 4);
        if (!call) assert.equal(x.hook[b], 0, `${x.id}: the hook rests outside its call bars ${x.hook}`);
        if (!ans && !(x.id.endsWith(' one') && call)) assert.equal(x.str[b], 0, `${x.id}: the answer plays only its own bars ${x.str}`);
      }
      assert.equal(x.inside, 0, x.id + ': nothing starts inside a hook note');
      if (x.src.some(Boolean) && x.n >= 2) played++;
    }
    assert.ok(played >= r.length * 0.85, `nearly every card has an answer to give: ${played} of ${r.length}`);
  });

  t.test('talk_spacing_dealt_by_the_hook_and_switch', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f22)),name:''});
          S.walk.step=WALK.indexOf('hstr');S.walk.cur.lead=S.walk.cur.lead||{title:'X',p:'lead'};
          /* the spacing as the ANSWER step deals it on a LIVE fresh groove (f22; the old step, ANSWER_OLD, was deleted at the main publish 2026-12-19) */
          const run=old=>{WIDE_OLD=old;ANSWERS_OLD=false;BED_OFF=true;let sd=99;const keep=Math.random;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;const sp={};
            try{for(let k=0;k<40;k++)for(const c of dealPass('hstr'))if(c.f&&c.f.fromHook==='answer'){const s=c.f.space||'close';sp[s]=(sp[s]||0)+1;
              if(c.f.space&&!c.sub.startsWith(TALK_SPACE[c.f.space].d))sp.badsub=1}}finally{Math.random=keep}return sp};
          const on=run(false),off=run(true);WIDE_OLD=true;tnResetAB();
          const all=()=>[...Array(100).keys()].map(v=>talkSpacePick(()=>v/100+.001)),pick=all();SPACE3_OLD=true;const pick3=all(),off3=run(false);SPACE3_OLD=true;tnResetAB();const reset3=SPACE3_OLD;
          const it=TODAY.filter(x=>x.id.startsWith('wide-')),ss=TODAY.filter(x=>x.kind==='strsnd');
          return JSON.stringify({on,off,reset:WIDE_OLD,pick,pick3,off3,reset3,sums:Object.values(SPACE_W).map(w=>Object.values(w).reduce((a,b)=>a+b,0)),ids:it.map(x=>x.id),sp:it.map(x=>x.str.space),ok:it.every(x=>(!x.off||x.off==='parked')&&TODAY_GROOVES[x.grv]&&x.kind==='strcard'),
            snd:ss.length,sndOk:ss.every(x=>(!x.off||x.off==='parked')&&TODAY_GROOVES[x.grv]&&x.sides.every(v=>SOUNDS.hstr.some(s=>s[0]===v))),
            sndAll:dealSnds('hstr').every(s=>ss.some(x=>x.sides.includes(s[0])))})})()`
      )
    );
    const spaced = ['bar', 'two', 'last', 'one', 'eight'].reduce((a, k) => a + (r.on[k] || 0), 0);
    assert.ok(spaced > 0 && !r.on.badsub, 'the answer card is dealt with a spacing, and says so: ' + JSON.stringify(r.on));
    assert.ok(!r.off.bar && !r.off.two && !r.off.last, 'WIDE_OLD: no spacing dealt ' + JSON.stringify(r.off));
    assert.equal(r.reset, false, 'tnResetAB: spacings dealt again');
    assert.equal(new Set(r.pick).size, 5, 'five spacings on offer for one hook: ' + r.pick);
    assert.deepEqual(r.sums, [100, 100, 100]);
    assert.deepEqual(r.ids, ['wide-bar-r1', 'wide-two-italo', 'wide-last-r22', 'wide-one-r7', 'wide-eight-r5']);
    assert.deepEqual(r.sp, ['bar', 'two', 'last', 'one', 'eight']);
    assert.ok(r.ok, 'five live strcard items on saved grooves');
    assert.ok(!r.off3.one && !r.off3.eight && r.pick3.every(p => TALK_DEALT.includes(p)) && r.reset3 === false, 'SPACE3_OLD: only the three older spacings');
    assert.equal(r.snd, 15);
    assert.ok(r.sndOk && r.sndAll, 'STRING SOUND: fifteen live items, every strings sound heard at least once');
  });
  /* ONE AND ONE and FOUR AND FOUR (the timing research, Wim 2026-12-18 evening): ONE AND ONE = the hook calls in bars
     1 and 3, rests in 2 and 4, and each answer starts one beat (4 16ths, rounded up to the 8th) after the call's last
     note ends and is over before the next call bar; FOUR AND FOUR = the hook sounds in bars 1-4 only, the strings in
     bars 5-8 only, home on the root. Both: no answer note inside a sounding hook note. */
  t.test('talk_spacing_one_and_one_four_and_four', async () => {
    const run = async (id, sp) => {
      const app = await loadWholeApp();
      return JSON.parse(
        evalIn(
          app,
          `(()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();S.walk.step=WALK.length-1;
            const o0=talkOcc('lead');
            const P=S.players.hstr;P.spec={fromHook:'answer',space:'${sp}'};P.kept=false;P.mor=null;P.rs=20261217;dropCache('hstr');regen('hstr');
            const cap=[],keep=MT;MT=(p,t,m,len,vel)=>{if(p==='lead'||p==='hstr')cap.push([p,t]);return keep(p,t,m,len,vel)};
            let err=null,d=0,T0=0;try{PL.forEach(q=>dropCache(q));stop();d=sd();start();T0=S.nextT;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep}
            const bars=p=>{const b=Array(8).fill(0);cap.filter(c=>c[0]===p).forEach(c=>{const k=Math.floor((c[1]-T0+d*0.5)/(16*d));if(k>=0&&k<8)b[k]++});return b};
            const pat=S.players.hstr.pat,on=pat.map((e,s)=>e?s:-1).filter(s=>s>=0);
            const gaps=[0,1].map(h=>{let e=-1;for(let s=32*h;s<32*h+16;s++)if(o0[s])e=s;while(e+1<64&&o0[e+1]===2)e++;
              const a=on.filter(s=>s>=32*h&&s<32*h+32);return a.length?{gap:a[0]-(e+1),last:a.at(-1),n:a.length}:null});
            return JSON.stringify({err,hook:bars('lead'),str:bars('hstr'),gaps,inside:talkMap().inside.length,
              last:(()=>{const B=S.players.hstr.patB,ob=B.map((e,s)=>e?s:-1).filter(s=>s>=0);return ob.length?((B[ob.at(-1)].i%7)+7)%7:null})(),n:on.length,rest:TALK_REST})})()`
        )
      );
    };
    for (const id of ['r7', 'r1', 'r20']) {
      const x = await run(id, 'one');
      assert.equal(x.err, null, id);
      for (let b = 0; b < 8; b++) assert.ok(b % 2 === 0 ? x.hook[b] > 0 : x.hook[b] === 0, `${id} one: the hook calls in bars 1 and 3 only ${x.hook}`);
      for (const g of x.gaps) {
        assert.ok(g && g.gap >= 4 && g.gap <= 5, `${id} one: the answer starts a beat after the call ends ${JSON.stringify(x.gaps)}`);
        assert.ok(g.n >= 2 && g.n <= 4, `${id} one: two to four answer notes ${JSON.stringify(x.gaps)}`);
      }
      assert.equal(x.inside, 0, `${id} one: no answer note inside a sounding hook note`);
      assert.equal(x.rest, false, `${id} one: the rest ends with the step`);
    }
    for (const id of ['r5', 'r22']) {
      const x = await run(id, 'eight');
      assert.equal(x.err, null, id);
      for (let b = 0; b < 8; b++) {
        assert.ok(b < 4 ? x.hook[b] > 0 : x.hook[b] === 0, `${id} eight: the hook plays bars 1-4 only ${x.hook}`);
        assert.ok(b < 4 ? x.str[b] === 0 : x.str[b] > 0, `${id} eight: the strings answer in bars 5-8 only ${x.str}`);
      }
      assert.equal(x.last, 0, `${id} eight: the answer comes home on the root`);
      assert.ok(x.n <= 16, `${id} eight: at most four notes a bar`);
      assert.equal(x.inside, 0, `${id} eight: the map sees nothing inside`);
    }
  });
}
