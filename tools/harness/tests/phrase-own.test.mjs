/* PHRASE ENDS: ONE OWNER (50a-phrase-own.js, align-to-corpus stage A). At the end of bars 4 and 8 one part owns
   the phrase end (the drummer by default); every other part plays its usual bar. Covering tests: the usual-bar
   rule on written patterns, the owner (per groove, the same on every pass, none in the song), the flag identity,
   and the five saved grooves the TODAY items replay (the hook's written line is exempt), counted with the lab's own fill rule (interplay.py _fills:
   a part with two or more starts in the last half of bar 4 or 8 that the three bars before do not have).
   Note-judging tests use saved grooves, never fresh deals. Plain Node, no audio. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; the suite loads the whole app itself */
export const expose = [];

const GROOVES = ['m238570', 'r1', 'g1141336', 'g1077984', 'r7'];
const LOAD = k =>
  `NOTE_ONLY=true;PUSH_OFF=true;/* the bars as the cards write them: THE GLUE's pushes are judged in glue.test.mjs */LOCKPASS_OFF=true;/* ... and THE LOCK PASS in lockpass.test.mjs */let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${k}'])),name:'t'});stop();rs=4242;
  S.mode='walk';S.walk.step=WALK.length-1;try{buildChordTrack()}catch(e){}`;
/* 8 bars, note for note: [part, 16th] for the pitched parts, the snare and the toms */
const PLAY = (k, old) =>
  `(()=>{${LOAD(k)}PHRASE_OWN_OLD=${old};
  const d=sd(),cap=[],keep=MT,sn=snare,cl=clap;
  MT=(p,t,m,len,vel)=>{cap.push([p,Math.round(t/d)]);return keep(p,t,m,len,vel)};
  snare=(t,v)=>{cap.push(['snare',Math.round(t/d)]);return sn(t,v)};clap=(t,v,p)=>{cap.push(['snare',Math.round(t/d)]);return cl(t,v,p)};
  try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}
  finally{MT=keep;snare=sn;clap=cl}
  const own=[3,7,11].map(b=>pownOwner({bar:b,track:false}));PHRASE_OWN_OLD=false;
  return JSON.stringify({own,cap})})()`;
const PIT = ['bass', 'keys', 'chank', 'lead', 'hstr'];
function fills(cap) {
  return PIT.filter(p => {
    let n = 0;
    for (const end of [48, 112]) {
      const cell = b0 => new Set(cap.filter(x => x[0] === p && x[1] >= b0 + 8 && x[1] < b0 + 16).map(x => x[1] - b0));
      const seen = new Set([...cell(end - 16), ...cell(end - 32), ...cell(end - 48)]);
      n += [...cell(end)].filter(s => !seen.has(s)).length;
    }
    return n >= 2;
  });
}

export function register(t) {
  t.test('phrase_own_usual_bar_is_bar_two_again', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{const ev=()=>({c:0,len:1});
        /* a two-bar pattern over four bars with an ending in bar 4 */
        const A=Array(64).fill(null);[0,6,16,22,32,38,48,54,60,62].forEach(s=>A[s]=ev());const a0=JSON.stringify(A);
        const UA=pownUsual('bass',A);
        /* a real four-bar pattern (bar 3 is not bar 1) */
        const B=Array(64).fill(null);[0,6,16,22,36,40,48,60,62].forEach(s=>B[s]=ev());
        /* a card that plays only at the phrase end: bar 2 is empty */
        const C=Array(64).fill(null);[56,60,62].forEach(s=>C[s]=ev());
        const on=L=>L.map((e,s)=>e?s:-1).filter(s=>s>=0);
        /* the drums' soft pickup ghost: out only with PICKUP_OLD = false, a louder fill ghost stays */
        const D=Array(64).fill(null);D[31]={gh:0.3};D[63]={gh:0.3,ch:0.6};D[47]={gh:0.7};D[10]={gh:0.3};const N=pownNoPickup(D);
        const pk={flag:PICKUP_OLD,out:!N[31].gh&&!N[63].gh&&N[63].ch===0.6,kept:N[47].gh===0.7&&N[10].gh===0.3&&D[31].gh===0.3};
        return JSON.stringify({ua:on(UA),same:UA===pownUsual('bass',A),kept:JSON.stringify(A)===a0,shared:UA[48]===A[16],
          pk,b:pownUsual('lead',B)===B,c:pownUsual('hstr',C)===C,endCard:(()=>{S.players.hstr.pat=C;dropCache('hstr');return pownEndCard('hstr')})()})})()`
      )
    );
    assert.deepEqual(r.ua, [0, 6, 16, 22, 32, 38, 48, 54], 'bar 4 plays bar 2, the ending is left out');
    assert.ok(r.same, 'the usual bars are built once per pattern');
    assert.ok(r.kept && r.shared, 'the written pattern is never edited: events are shared, not copied or changed');
    assert.ok(r.b, 'a pattern that is four bars long by itself is left as written');
    assert.ok(r.c, 'a card that plays only at the phrase end is not silenced');
    assert.ok(r.endCard, 'and that card is a phrase-end card: it owns the phrase end');
    assert.equal(r.pk.flag, true, 'the soft snare pickup stays by default (ghost notes are not steered on the corpus)');
    assert.ok(r.pk.out && r.pk.kept, 'PICKUP_OLD = false takes only the soft ghost on the last 16th, from a copy');
  });

  t.test('phrase_own_one_owner_per_phrase_end', async () => {
    let seen = 0;
    for (const k of GROOVES) {
      const app = await loadWholeApp();
      const r = JSON.parse(
        evalIn(
          app,
          `(()=>{${LOAD(k)}const at=(b,tr)=>pownOwner({bar:b,track:tr});
          const o={own:[3,7,11,15].map(b=>at(b,false)),mid:[0,1,2,4,5,6].map(b=>at(b,false)),song:at(3,true),
            may:PL.map(p=>pownMay(p,{bar:3,track:false})),mayMid:PL.every(p=>pownMay(p,{bar:2,track:false}))};
          PHRASE_OWN_OLD=true;o.old=[at(3,false),PL.every(p=>pownMay(p,{bar:3,track:false}))];PHRASE_OWN_OLD=false;
          /* a part that does not own the end: its fetched pattern is the usual bars, unless it is locked */
          const q=['bass','keys','chank'].find(p=>!o.may[PL.indexOf(p)]&&pownUsual(p,patFor(p,'A'))!==patFor(p,'A'));
          if(q){const x={bar:3,track:false,b:null};o.sub=shapePatPass(q,x)===pownUsual(q,patFor(q,'A'));
            S.players[q].lock=true;o.locked=shapePatPass(q,x)!==pownUsual(q,patFor(q,'A'));S.players[q].lock=false}
          o.pl=PL;return JSON.stringify(o)})()`
        )
      );
      assert.ok(r.own.every(o => r.pl.includes(o)), `${k}: every phrase end has an owner: ${r.own}`);
      assert.deepEqual(r.own.slice(0, 2), r.own.slice(2), `${k}: the owner is the same on every pass`);
      assert.ok(r.mid.every(o => o === null) && r.mayMid, `${k}: no owner and no limits outside bars 4 and 8`);
      assert.equal(r.song, null, `${k}: the song keeps the arranger's fill plan`);
      assert.equal(r.may.filter(Boolean).length, 1, `${k}: exactly one part may play its phrase-end material`);
      assert.deepEqual(r.old, [null, true], `${k}: PHRASE_OWN_OLD = the phrase ends as before`);
      if ('sub' in r) {
        seen++;
        assert.ok(r.sub, `${k}: a part that does not own the phrase end is handed its usual bars`);
        assert.ok(r.locked, `${k}: a locked part plays as written`);
      }
    }
    assert.ok(seen >= 3, `the usual-bar hand-over was seen in ${seen} of the five grooves`);
  });

  t.test('phrase_own_saved_grooves_one_part_fills', async () => {
    let was = 0,
      now = 0;
    for (const k of GROOVES) {
      const a = JSON.parse(evalIn(await loadWholeApp(), PLAY(k, true))),
        b = JSON.parse(evalIn(await loadWholeApp(), PLAY(k, false))),
        /* the hook is left out of the count: its written fourth bar is the melody and plays as before */
        fa = fills(a.cap).filter(p => p !== 'lead'),
        fb = fills(b.cap).filter(p => p !== 'lead'),
        last = c => c.filter(x => x[0] === 'snare' && x[1] >= 0 && x[1] < 128 && x[1] % 16 === 15).length;
      was += fa.length;
      now += fb.length;
      assert.ok(fb.length <= 1, `${k}: beside the hook at most one pitched part plays a fill (was ${fa}, now ${fb})`);
      /* not asserted: that the filling part is the owner. The bass's step-14 approach into a new root is an every-bar
         habit, not a phrase-end figure; where the root only changes at the phrase end it counts as two new starts. */
      assert.ok(last(b.cap) <= last(a.cap), `${k}: no more snare hits on a last 16th than before (${last(a.cap)} -> ${last(b.cap)})`);
      for (const p of PIT)
        assert.ok(
          !a.cap.some(x => x[0] === p) || b.cap.some(x => x[0] === p),
          `${k}: ${p} still plays`
        );
    }
    assert.ok(was >= 8 && now <= 4 && now * 2 <= was, `five grooves: parts with a fill beside the hook ${was} -> ${now}`);
  });
}
