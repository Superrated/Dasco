/* THE ANSWER STEP (2026-12-18, stage 3; src/js/24b-talk.js ANS_WORLD / ansGapsPick / ansWaysPick / ansHalfB,
   strFromHook's ways hold / shadow / trade in 24-generators.js, shadowPitch in 42-voices.js; lane file
   docs/handoffs/answer-step.md). Saved (fresh) grooves only: the new ways write notes and never start inside a
   sounding hook note; not every gap is answered (fewer answers than ANSWER_OLD, the last gap kept); bars 5-8 of an
   answer card differ from bars 1-4 and come home; ANSWER_OLD gives the pattern as before; the step is named ANSWER
   and its seeded deal holds ways of responding; the TODAY items exist and tnResetAB puts the switch back. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const GROOVES = ['f7', 'f15', 'f18', 'f22', 'f23'];
const SETUP = `NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';`;
const load = id => `grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});S.walk.step=WALK.length-1;`;

export function register(t) {
  t.test('answer_step_ways_write_notes_outside_the_hook', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}const out=[];
          for(const id of ${JSON.stringify(GROOVES)}){${load('_ID_').replace("'_ID_'", 'id')}
            const o=talkOcc('lead'),row={id};
            for(const k of ['hold','shadow','trade','answer','stabs','brass','keys','lick','arp']){ANSWER_OLD=false;
              const q=strFromHook(k,rng(5)),qb=strFromHook(k,rng(5),null,'B');
              ANSWER_OLD=true;const old=strFromHook(k,rng(5));ANSWER_OLD=false;
              const n=x=>x.filter(Boolean).length;
              row[k]={n:n(q),nb:n(qb),old:n(old),inside:q.concat(qb).filter((e,s)=>e&&e.t!=='hit'&&e.t!=='run'&&o[s%64]===2).length};}
            out.push(row)}
          return JSON.stringify(out)})()`
      )
    );
    const total = { hold: 0, shadow: 0, trade: 0, brass: 0, keys: 0, lick: 0, arp: 0 };
    for (const x of r) {
      for (const k of ['hold', 'shadow', 'trade', 'answer', 'stabs', 'brass', 'keys', 'lick', 'arp']) assert.equal(x[k].inside, 0, `${x.id} ${k}: no note starts inside a sounding hook note`);
      for (const k of ['hold', 'shadow', 'trade', 'brass', 'keys', 'lick', 'arp']) total[k] += x[k].n;
      assert.ok(x.answer.n <= x.answer.old, `${x.id}: the answer card answers no more gaps than before (${x.answer.n} / ${x.answer.old})`);
      assert.ok(x.stabs.n <= x.stabs.old, `${x.id}: stabs in no more gaps than before`);
    }
    for (const k in total) assert.ok(total[k] >= (['brass', 'keys', 'lick', 'arp'].includes(k) ? 3 : 6), `${k} writes notes on the fresh grooves (${total[k]})`);
    assert.ok(r.some(x => x.answer.n < x.answer.old), 'at least one groove answers fewer gaps');
  });

  t.test('answer_step_bar_8_differs_from_bar_4', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}const out=[];
          for(const [id,sp] of [['f15',{fromHook:'answer',space:'last'}],['f22',{fromHook:'hold'}],['f23',{fromHook:'shadow'}]]){${load('_ID_').replace("'_ID_'", 'id')}
            const P=S.players.hstr;P.spec={...sp};P.kept=false;P.rs=20261217;
            ANSWER_OLD=false;dropCache('hstr');regen('hstr');
            const A=JSON.stringify(P.pat),B=JSON.stringify(P.patB),half=[ansHalfB(1),ansHalfB(5),ansHalfB(13)];
            ANSWER_OLD=true;dropCache('hstr');regen('hstr');
            const oA=JSON.stringify(P.pat),oB=JSON.stringify(P.patB),oh=ansHalfB(5);
            out.push({id,diff:A!==B,half,oldSame:oA===oB,oh})}
          ANSWER_OLD=true;tnResetAB();
          return JSON.stringify({out,reset:ANSWER_OLD===false})})()`
      )
    );
    for (const x of r.out) {
      assert.ok(x.diff, `${x.id}: bars 5-8 of the answer card differ from bars 1-4`);
      assert.deepEqual(x.half, [false, true, true], `${x.id}: bars 5-8 of the groove play the second version`);
      assert.ok(x.oldSame && !x.oh, `${x.id}: ANSWER_OLD plays the same four bars twice, as before`);
    }
    assert.ok(r.reset, 'tnResetAB switches the answer step back on');
  });

  t.test('answer_step_deal_and_items', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${load('f22')}S.walk.step=WALK.indexOf('hstr');
          let sd=777;const keep=Math.random;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;
          let ways=0,n=0,ans=0,spaced=0,br=0,brOk=0;try{for(let k=0;k<6;k++){const D=dealPass('hstr');n++;ways+=D.filter(c=>c.f&&['answer','hold','shadow','trade','run','stabs','with','counter','brass','keys','lick','arp'].includes(c.f.fromHook)).length;
            D.forEach(c=>{if(c.f&&c.f.fromHook==='brass'){br++;if(c.snd==='pbrstab')brOk++}if(c.f&&c.f.fromHook==='answer'){ans++;if(c.f.space&&TALK_SPACE[c.f.space])spaced++}})}}finally{Math.random=keep}
          const it=TODAY.filter(x=>(x.kind==='answay'||x.kind==='ansstep')&&!x.id.startsWith('seat-')&&!x.id.startsWith('glue-')).map(x=>({id:x.id,grv:!!TODAY_GROOVES[x.grv],fresh:TODAY_FRESH_USED.includes(x.grv),off:x.off||null,way:x.str.fromHook}));
          const seats=TODAY.filter(x=>x.id.startsWith('seat-')).map(x=>({id:x.id,ok:(!x.off||x.off==='parked')&&!!TODAY_GROOVES[x.grv]&&TODAY_FRESH_USED.includes(x.grv)&&ANS_SEATS.includes(x.str.fromHook)}));
          const every=Object.keys(ANS_WORLD).filter(w=>ANS_WORLD[w].ways).filter(w=>w!=='cosmic').map(w=>ANS_SEATS.every(k=>ANS_WORLD[w].ways.includes(k)));
          const snds=ANS_SEATS.map(k=>!!STRP[STR_HOOK[k].snd]);
          const flo=(()=>{const P=S.players.hstr,sp=P.spec;P.spec={fromHook:'lick'};const a=flRuns('hstr');P.spec=sp;return a})();
          const x0=TODAY.find(x=>x.id==='seat-brass-f25-live');grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f25)),name:''});
          const own=strKind();strCardSide(x0,true);const P=S.players.hstr,on=strKind(),pat=P.pat.some(Boolean)&&P.pat.filter(Boolean).every(e=>e.t==='hit'&&e.brass);strCardSide(x0,false);const back=strKind();
          return JSON.stringify({every,snds,flo,br,brOk,seats,seatSnd:[own,on,back,pat],brassStrp:!!STRP.pbrstab&&STRP.pbrstab.pk==='pbrstab',label:WLABEL.hstr,ways:ways/n,ans,spaced,it,known:Object.keys(STR_HOOK)})})()`
      )
    );
    assert.equal(r.label, 'ANSWER');
    /* THE SEATS (stage 4): BRASS STABS brings its own sound, on the strings' voices; the dealt side gets the groove's back */
    assert.deepEqual(r.seats.map(x => x.id), ['seat-brass-f25-live', 'seat-brass-f32-italo', 'seat-keys-f27-french', 'seat-lick-f4-live', 'seat-arp-f31-live']);
    assert.ok(r.seats.every(x => x.ok), 'the seat items play fresh grooves listed as used');
    assert.ok(r.br > 0 && r.brOk === r.br, `BRASS STABS is dealt in LIVE and always with its own sound (${r.brOk} of ${r.br})`);
    assert.ok(r.every.every(Boolean), 'every seat can be dealt in every style');
    assert.ok(r.snds.every(Boolean), 'every seat has its own strings-voice sound');
    assert.equal(r.flo, -1, 'a seat card plays no strings flourish');
    assert.ok(r.brassStrp, 'BRASS STAB is a strings-voice patch');
    assert.equal(r.seatSnd[1], 'pbrstab', 'the brass card plays BRASS STAB');
    assert.equal(r.seatSnd[2], r.seatSnd[0], 'the dealt side keeps the groove\'s own strings sound');
    assert.ok(r.seatSnd[3], 'the brass card writes brass stabs only');
    assert.ok(r.ways >= 2, `a deal holds ways of responding (${r.ways} a deal)`);
    assert.ok(r.ans > 0 && r.spaced === r.ans, `the answer card is dealt with its spacing (${r.spaced} of ${r.ans})`);
    for (const k of ['hold', 'shadow', 'trade']) assert.ok(r.known.includes(k), k + ' is a card');
    assert.deepEqual(r.it.map(x => x.id), ['answay-hold-f22-live', 'answay-shadow-f23-italo', 'answay-stabs-f18-french', 'answay-trade-f7-live', 'ansstep-f15-french']);
    for (const x of r.it) {
      assert.ok(x.grv && x.fresh, x.id + ': plays a fresh groove listed as used');
      assert.ok(!x.off || x.off === 'parked', x.id + ': on the sheet (or rated and parked)');
    }
  });

  /* THE SEATS (2026-12-19): two cards made from the hook are never twins (dealSig keys them by their way), so the twin rule
     no longer swaps a seat for a library card the fitter never saw; SEATS_OFF = the bars 1-2 rhythm signature as before. */
  t.test('answer_step_hook_ways_are_never_twins', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${load('f4')}const a={p:'hstr',f:{fromHook:'lick'}},b={p:'hstr',f:{fromHook:'brass'}},c={p:'hstr',f:{fromHook:'answer',space:'bar'}},d={p:'hstr',f:{fromHook:'answer',space:'two'}};
          const on=[dealSig(a)!==dealSig(b),dealSig(c)!==dealSig(d),dealSig(a)===dealSig({p:'hstr',f:{fromHook:'lick'}})];
          SEATS_OFF=true;const off=/^hook\\|/.test(dealSig(a));SEATS_OFF=false;
          return JSON.stringify({on,off})})()`
      )
    );
    assert.deepEqual(r.on, [true, true, true], 'two ways (or two spacings) are two cards; the same way is one');
    assert.equal(r.off, false, 'SEATS_OFF: the signature is the rhythm again');
  });

  /* THE VOCAL HAS THE FLOOR (stage 5): the hook rests or plays whole phrases around a vocal (a stubbed vocal singing
     from 1.0 s to 2.0 s), where before it was cut note by note; an answer card's answers rest under the vocal and a
     strings answer card holds one chord tone instead */
  t.test('answer_step_vocal_has_the_floor', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${load('f29')}
          const keepV=S.vox;S.vox=[{buf:{_act:Array(20).fill(true)},liveT:1,liveEnd:2,liveRate:1}];
          const d=sd(),T=[0,d,2*d, 0.85,0.85+d,0.85+2*d,0.85+3*d, 1.6,1.6+d, 2.6,2.6+d, 3.3];
          const run=off=>{VOXFLOOR_OFF=off;VOXF.start=VOXF.lastEnd=VOXF.holdEnd=-9;return T.map(t=>off?voxSinging(t):voxFloorRest(t,d*0.9))};
          const neu=run(false),old=run(true),sing=T.map(t=>voxSinging(t));
          const cap=[],mt=MT;MT=(...a)=>{if(a[0]==="hstr")cap.push([+a[1].toFixed(2),Array.isArray(a[2])?a[2].length:1]);return mt(...a)};
          let res;try{VOXFLOOR_OFF=false;VOXF.holdEnd=-9;
            playStr({t:'line',i:4,len:2,resp:1},1.2,d,0,0,S.players.hstr.pat,4);
            playStr({t:'line',i:5,len:2,resp:1},1.4,d,0,0,S.players.hstr.pat,6);
            playStr({t:'line',i:4,len:2,resp:1},2.4,d,0,0,S.players.hstr.pat,20);
            res=cap.slice()}finally{MT=mt;S.vox=keepV;VOXFLOOR_OFF=false}
          return JSON.stringify({sing,neu,old,res,reset:(VOXFLOOR_OFF=true,tnResetAB(),VOXFLOOR_OFF===false)})})()`
      )
    );
    /* first phrase before the vocal plays; the phrase starting just before it rests whole (it ran into 1.6: still the same
       phrase); the phrase after the vocal plays; the old way cut notes by the clock */
    assert.deepEqual(r.neu.slice(0, 3), [false, false, false], 'a phrase before the vocal plays');
    assert.ok(r.neu.slice(3, 7).every(Boolean), 'a phrase that meets the vocal rests whole ' + r.neu);
    assert.deepEqual(r.neu.slice(9), [false, false, false], 'the hook answers after the vocal');
    assert.ok(r.old.slice(3, 7).some(Boolean) && !r.old.slice(3, 7).every(Boolean), 'the old way chopped that phrase ' + r.old);
    assert.equal(r.res.filter(x => x[0] < 2).length, 1, 'one held note under the vocal for two answer notes ' + JSON.stringify(r.res));
    assert.ok(r.res.some(x => x[0] >= 2.39), 'after the vocal the answer plays');
    assert.ok(r.reset, 'tnResetAB switches the floor on');
  });
}
