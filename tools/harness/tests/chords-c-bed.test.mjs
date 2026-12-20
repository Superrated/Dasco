/* CHORDS BATCH 2 stage C (2026-12-19; docs/handoffs/chords-batch2.md): THE BED SOUND (50l-keys-bed.js, KBEDSND).
   On a groove with stab keys and strings that do not hold (fresh f13, LIVE): with the bed on, the keys log held chords of
   2-3 notes between F3 and E4, chord tones (a colour tone only in place of a triad tone that would rub), and NO other part's notes change (the bed
   stays out of SOUNDING). Off (the default) it logs nothing. tnResetAB switches it off. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const SETUP = `NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';`;

export function register(t) {
  register2(t);
  t.test('chords_c_bed_only_keys_and_chord_tones', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f13)),name:''});stop();S.walk.step=WALK.length-1;
          const d=sd(),keep=MT,play=on=>{KBEDSND=on;let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;const cap=[];
            MT=(p,t,m,len,vel)=>{for(const x of (Array.isArray(m)?m:[m]))cap.push([p,Math.round(t/d),Math.round(x),Math.round(len/d),CH[S.ciNow]?chordNotes(S.ciNow,0,true).map(q=>q%12):[]]);return keep(p,t,m,len,vel)};
            try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
            return cap};
          const a0=play(false),a=play(false),b=play(true),key=c=>c.slice(0,4).join(','),A=new Set(a.map(key)),B=new Set(b.map(key)),A0=new Set(a0.map(key));
          /* the plain groove itself moves a note or so between two plays (a chank note on f13): those are not the bed's */
          const wobble=new Set([...a0.filter(c=>!A.has(key(c))),...a.filter(c=>!A0.has(key(c)))].map(key));
          const bed=b.filter(c=>!A.has(key(c))&&!wobble.has(key(c))),gone=a.filter(c=>!B.has(key(c))&&!wobble.has(key(c)));
          tnResetAB();
          return JSON.stringify({bed:bed.map(c=>[c[0],c[2],c[3],c[4].includes(c[2]%12)]),
            gone:gone.length,goneL:gone.slice(0,4),reset:KBEDSND})})()`
      )
    );
    assert.ok(r.bed.length >= 6, 'the bed plays on f13: ' + JSON.stringify(r).slice(0, 300));
    assert.ok(
      r.bed.every(c => c[0] === 'keys'),
      'only keys notes are added: ' + JSON.stringify(r.bed.filter(c => c[0] !== 'keys').slice(0, 5))
    );
    assert.ok(
      r.bed.every(c => c[1] >= 53 && c[1] <= 64),
      'between F3 and E4: ' + JSON.stringify(r.bed.map(c => c[1]))
    );
    assert.ok(
      r.bed.every(c => c[2] >= 4),
      'held (a quarter or longer)'
    );
    assert.ok(
      r.bed.filter(c => c[3]).length >= 0.8 * r.bed.length,
      'chord tones (a colour tone only where a triad tone would rub): ' + JSON.stringify(r.bed)
    );
    assert.equal(r.gone, 0, 'no other note changes or goes: ' + JSON.stringify(r.goneL));
    assert.equal(r.reset, true, 'tnResetAB switches the bed on (Wim\'s ear 2026-12-20: the pad under the stabs won)');
  });
}

/* stage C2 HOUSE PROGRESSIONS: the house cards deal only in HOUSE (PROGH_OFF = never), and the TODAY switch (tnProgh) puts
   a card's chords on a frozen groove and brings the groove's own back */
function register2(t) {
  t.test('chords_c2_house_progressions', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}const n=w=>{S.world=w;let rs=9;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;let k=0;for(let i=0;i<1500;i++)if(vibePick().house)k++;return k};
          setPack('paris');const fr=n('french');PROGH_OFF=true;const off=n('french');PROGH_OFF=false;setPack('sunset');const it=n('italo');
          grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.f54)),name:''});stop();TN_PROG0=null;const s0=S.slots.join();
          tnProgh({prog:'TWO-FIVE HOME'},true);const s1=S.slots.join(),k1=S.players.keys.spec.chords.join();tnProgh({prog:'TWO-FIVE HOME'},false);
          return JSON.stringify({fr,off,it,s0,s1,k1,back:S.slots.join()})})()`
      )
    );
    assert.ok(r.fr > 100, 'HOUSE deals the house cards: ' + JSON.stringify(r));
    assert.equal(r.off, 0, 'PROGH_OFF: none');
    assert.equal(r.it, 0, 'not in ITALO');
    assert.equal(r.s1, '2,5,1,1');
    assert.equal(r.k1, '2,5,1,1', 'the keys card carries the chords');
    assert.equal(r.back, r.s0, 'its own chords come back');
  });
}
