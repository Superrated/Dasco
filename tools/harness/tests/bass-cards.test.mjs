/* THE BASS CARD REWRITE (2026-12-18, kept by Wim; BASS_LIB in data/patterns.json, 22-pattern-libraries.js,
   the k flag in parseBass, the LIVE pedal rule in bassPedalBar). Covering tests: the library, decks and world vote are the
   rewrite's; every line is 32 or 64 steps and parses; the leans read off the library itself (few octaves in the chic/funk
   lines, kick-avoiding lines that play beat one, 8th pulses in the italo-side lines); outside HOUSE a line that leaves
   beat one out is weighed down, in HOUSE not; LIVE has no automatic pedal bar; a card's k note (the pin lost Wim's ear)
   follows the chords. Saved grooves and seeded dice only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['22-pattern-libraries.js'];
export const expose = [];

const J = (app, js) => JSON.parse(evalIn(app, js));

export function register(t) {
  t.test('basscards_the_rewrite_is_the_library', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const n=Object.values(BASS_LIB).reduce((a,x)=>a+x.length,0);
        return JSON.stringify([n,BASS_DECK.italo,BASS_WORLD.live.one,BASS_WORLD.italo.italo,BASS_POOLS.italo.ok.length,BASS_POOLS.italo.main.length])})()`
    );
    assert.deepEqual(r, [126, 'MSSSMMMMMRR', 0.35, 2.4, 8, 6], 'the rewritten library, decks and vote; the pinned pumps in the rest pool only');
  });

  t.test('basscards_lines_parse', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const o={bad:[]};
        for(const st in BASS_LIB)BASS_LIB[st].forEach((l,i)=>{const p=parseBass(l,0.6,0);
          if(!(p.length===32||p.length===64)||!p.some(Boolean)||p.some(e=>e&&e.tone!=null&&!isFinite(bassOff(e.tone,0))))o.bad.push(st+i)});
        return JSON.stringify(o)})()`
    );
    assert.deepEqual(r.bad, [], 'every line parses to 2 or 4 bars with notes and real pitches');
  });

  t.test('basscards_the_four_leans_in_the_library', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const L={};for(const st in BASS_LIB)L[st]=BASS_POOLS[st].ok;
        const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
        return JSON.stringify({jumps:mean([...L.chic.map(i=>bassLineJumps('chic',i)),...L.funk.map(i=>bassLineJumps('funk',i))]),
          one:['after','offbeat','bounce'].map(st=>L[st].filter(i=>bassLineOne(st,i)>=1).length),
          dens:mean([...L.octave.map(i=>bassLineDens('octave',i)),...L.one.map(i=>bassLineDens('one',i))])})})()`
    );
    assert.ok(r.one.every(n => n >= 3), 'kick-avoiding lines that play beat one: ' + r.one);
    assert.ok(r.jumps < 0.35, 'chic/funk octave jumps a bar: ' + r.jumps);
    assert.ok(r.dens > 7, 'the octave / one-note pump lines pulse in 8ths: ' + r.dens);
  });

  t.test('basscards_beat_one_weight_outside_house_only', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const T=[7,0.3],o={};
        /* AFTER THE KICK 1 never plays beat one, AFTER THE KICK 2 (rewritten) always does */
        for(const w of ['live','italo','french','ny'])o[w]=[bassLineOne('after',0),bassLineOne('after',1),bassLineW('after',0,T,w)/bassLineW('after',1,T,w)];
        return JSON.stringify(o)})()`
    );
    assert.deepEqual([r.live[0], r.live[1]], [0, 1], 'the decoded beat-one share');
    assert.ok(r.live[2] < 0.3 && r.italo[2] < 0.3, 'LIVE / ITALO: a line without beat one is weighed down');
    assert.ok(Math.abs(r.french[2] - r.ny[2]) < 1e-9 && r.french[2] > 0.5, 'HOUSE: not bent');
  });

  t.test('basscards_live_has_no_auto_pedal_bar', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const o={};
        for(const w of ['live','italo']){let sd0=77;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;newLoop(false);pickStyle({w});
          S.walk.step=WALK.indexOf('bass');const c=dealPass('bass')[0];applyCard({...c,f:{...c.f,style:'one',line:0,pedal:1}});
          S.walk.cur.keys={p:'keys',f:{chords:[0,5,4,0]}};S.slots=[0,5,4,0];
          const a=[];for(let b=0;b<4;b++)a.push(bassPedalBar(b));o[w]=a.filter(Boolean).length}
        return JSON.stringify(o)})()`
    );
    assert.equal(r.live, 0, 'LIVE: no automatic pedal bar with the rewrite');
    assert.ok(r.italo > 0, 'ITALO: the pedal bar stays');
  });

  t.test('basscards_k_notes_follow_the_chords', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const o={follow:0,n:0};
        grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.g1141336)),name:''});S.walk.step=WALK.length-1;
        const line=BASS_LIB.italo[9];
        for(const sc of Object.keys(SCALES)){S.scale=sc;applyScale();
          const p=parseBass(line,0.6,0);
          p.forEach((e,s)=>{if(!e||!/ k$/.test(line.split(',').find(t=>+t.split(' ')[0]===s)||''))return;/* the offbeats carry k */
            if(e.auto||e.kp)o.pinned=(o.pinned||0)+1;
            for(const ci of S.slots)if(ci!==homeCiIn(S.slots)){o.n++;if(bassPitchAt(e,s%16,ci,ci,0,0)===bassRoot(ci)+12)o.follow++}})}
        return JSON.stringify(o)})()`
    );
    assert.ok(!r.pinned, 'a k note is never pinned');
    assert.ok(r.follow > 0, 'the k notes follow the chords: ' + r.follow + ' of ' + r.n);
  });
}
