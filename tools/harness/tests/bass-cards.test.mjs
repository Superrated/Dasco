/* THE BASS CARD REWRITE (2026-12-18, BASS_LIB2 in data/patterns.json, bassPatSet / BASSPIN_OFF in 22-pattern-libraries.js,
   the k flag in parseBass, the LIVE pedal rule in bassPedalBar). Covering tests: the switch swaps library, decks and world
   vote together and back; the rewritten lines keep their indexes and the rhythm cells of the chic/funk lines (only the
   pitches moved), every line is 32 or 64 steps and parses; the four leans read off the library itself (octaves in the
   chic/funk lines, beat one in the rewritten kick-avoiding lines, 8th pulses in the italo-side lines); outside HOUSE a line
   that leaves beat one out is weighed down, in HOUSE not; LIVE has no automatic pedal bar; a pinned note (k) holds its home
   pitch over a chord where that fits, follows with BASSPIN_OFF, and never sounds a half step above a chord note; the TODAY
   items' two sides differ in the bass only. Saved grooves and seeded dice only. Plain Node. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['22-pattern-libraries.js'];
export const expose = [];

const J = (app, js) => JSON.parse(evalIn(app, js));

export function register(t) {
  t.test('basscards_switch_swaps_everything_and_back', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const o={};const n=()=>Object.values(BASS_LIB).reduce((a,x)=>a+x.length,0);
        o.def=[BASSPAT_OLD,n(),BASS_DECK.italo,BASS_WORLD.live.one,BASS_WORLD.italo.italo];
        bassPatSet(true);o.old=[BASSPAT_OLD,n(),BASS_DECK.italo,BASS_WORLD.live.one,BASS_WORLD.italo.italo,BASS_LIB===BASS_LIB_OLD,BASS_POOLS.italo.ok.length];
        bassPatSet(false);o.back=[BASSPAT_OLD,n(),BASS_DECK.italo,BASS_WORLD.live.one,BASS_LIB===BASS_LIB_NEW,BASS_POOLS.italo.ok.length,BASS_POOLS.italo.main.length];
        bassPatSet(true);tnResetAB();o.reset=[BASSPAT_OLD,BASSPIN_OFF];return JSON.stringify(o)})()`
    );
    assert.deepEqual(r.def, [false, 126, 'MSSSMMMMMRR', 0.35, 2.4], 'the rewrite is the default');
    assert.deepEqual(
      r.old,
      [true, 124, 'MSSSMMMMM', 0.7, 2.2, true, 6],
      'BASSPAT_OLD = the library, decks and vote as they were'
    );
    assert.deepEqual(
      r.back,
      [false, 126, 'MSSSMMMMMRR', 0.35, true, 8, 6],
      'and back: the pinned pumps in the rest pool only'
    );
    assert.deepEqual(r.reset, [false, true], 'tnResetAB: the rewrite on, the pins off (Wim, 2026-12-18)');
  });

  t.test('basscards_lines_keep_index_rhythm_and_parse', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const O=BASS_LIB_OLD,N=BASS_LIB_NEW,o={bad:[],rhythm:[],changed:{}};
        const steps=l=>l.split(',').map(t=>t.trim().split(' ')[0]).join(',');
        for(const st in N){o.changed[st]=[];N[st].forEach((l,i)=>{const p=parseBass(l,0.6,0);
          if(!(p.length===32||p.length===64)||!p.some(Boolean)||p.some(e=>e&&e.tone!=null&&!isFinite(bassOff(e.tone,0))))o.bad.push(st+i);
          if(i>=O[st].length||l!==O[st][i])o.changed[st].push(i);
          if((st==='chic'||st==='funk')&&i<O[st].length&&l!==O[st][i]){
            /* the cell: the onsets stay, except STRUT GROOVE 4 (chic index 3: a downbeat added in bars 2 and 4 for beat one) */
            if(steps(l)!==steps(O[st][i])&&!(st==='chic'&&i===3))o.rhythm.push(st+(i+1))}})}
        return JSON.stringify(o)})()`
    );
    assert.deepEqual(r.bad, [], 'every line parses to 2 or 4 bars with notes and real pitches');
    assert.deepEqual(r.rhythm, [], 'the chic/funk rewrites keep their rhythm cells (pitches only)');
    assert.deepEqual(
      r.changed,
      {
        chic: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        funk: [0, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12],
        octave: [0, 4, 5, 10, 11, 12, 13],
        italo: [9, 10],
        one: [1, 3, 5, 7],
        moog: [],
        offbeat: [2, 8, 10],
        dub: [],
        evolve: [],
        after: [1, 4, 7, 9, 14],
        bounce: [1, 4, 8]
      },
      'exactly the lines the lane names, no renumbering'
    );
  });

  t.test('basscards_the_four_leans_in_the_library', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const o={};const lib=old=>{bassPatSet(old);const L={};for(const st in BASS_LIB)L[st]=BASS_POOLS[st].ok;return L};
        const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
        for(const old of [true,false]){const L=lib(old),k=old?'old':'new';
          o[k]={jumps:mean([...L.chic.map(i=>bassLineJumps('chic',i)),...L.funk.map(i=>bassLineJumps('funk',i))]),
            one:['after','offbeat','bounce'].map(st=>L[st].filter(i=>bassLineOne(st,i)>=1).length),
            dens:mean([...L.octave.map(i=>bassLineDens('octave',i)),...L.one.map(i=>bassLineDens('one',i))])}}
        bassPatSet(false);return JSON.stringify(o)})()`
    );
    assert.ok(
      r.new.jumps < 0.35 && r.old.jumps > 0.6,
      'chic/funk octave jumps a bar: ' + r.old.jumps + ' -> ' + r.new.jumps
    );
    assert.ok(
      r.new.one.every((n, k) => n >= r.old.one[k] + 3),
      'more kick-avoiding lines play beat one: ' + r.old.one + ' -> ' + r.new.one
    );
    assert.ok(
      r.new.dens > r.old.dens + 1.2 && r.new.dens > 7,
      'the octave / one-note pump lines pulse in 8ths: ' + r.old.dens + ' -> ' + r.new.dens
    );
  });

  t.test('basscards_beat_one_weight_outside_house_only', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{const T=[7,0.3],o={};
        /* AFTER THE KICK 1 never plays beat one, AFTER THE KICK 2 (rewritten) always does */
        for(const w of ['live','italo','french','ny'])o[w]=[bassLineOne('after',0),bassLineOne('after',1),bassLineW('after',0,T,w)/bassLineW('after',1,T,w)];
        bassPatSet(true);o.old=bassLineW('after',0,T,'live')/bassLineW('after',1,T,'live');bassPatSet(false);return JSON.stringify(o)})()`
    );
    assert.deepEqual([r.live[0], r.live[1]], [0, 1], 'the decoded beat-one share');
    assert.ok(r.live[2] < 0.3 && r.italo[2] < 0.3, 'LIVE / ITALO: a line without beat one is weighed down');
    assert.ok(Math.abs(r.french[2] - r.ny[2]) < 1e-9 && r.french[2] > 0.5, 'HOUSE: not bent');
    assert.ok(r.old > 0.5, 'BASSPAT_OLD: no beat-one weight');
  });

  t.test('basscards_live_has_no_auto_pedal_bar', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const o={};
        for(const w of ['live','italo']){let sd0=77;Math.random=()=>(sd0=(sd0*16807)%2147483647)/2147483647;newLoop(false);pickStyle({w});
          S.walk.step=WALK.indexOf('bass');const c=dealPass('bass')[0];applyCard({...c,f:{...c.f,style:'one',line:0,pedal:1}});
          S.walk.cur.keys={p:'keys',f:{chords:[0,5,4,0]}};S.slots=[0,5,4,0];
          const bars=old=>{bassPatSet(old);const a=[];for(let b=0;b<4;b++)a.push(bassPedalBar(b));return a.filter(Boolean).length};
          o[w]=[bars(true),bars(false)]}
        bassPatSet(false);return JSON.stringify(o)})()`
    );
    assert.equal(r.live[1], 0, 'LIVE: no automatic pedal bar with the rewrite');
    assert.equal(r.italo[1], r.italo[0], 'ITALO: the pedal bar as before');
  });

  t.test('basscards_pin_holds_home_and_never_rubs', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';const o={held:0,moved:0,rub:0,offFollow:0,n:0};
        grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES.g1141336)),name:''});S.walk.step=WALK.length-1;
        const line=BASS_LIB_NEW.italo[9];
        for(const sc of Object.keys(SCALES)){S.scale=sc;applyScale();
          for(const off of [false,true]){BASSPIN_OFF=off;const p=parseBass(line,0.6,0);
            p.forEach((e,s)=>{if(!e||!/ k$/.test(line.split(',').find(t=>+t.split(' ')[0]===s)||''))return;/* the offbeats carry k */
              for(const ci of S.slots){const m=bassPitchAt(e,s%16,ci,ci,0,0),home=bassRoot(homeCiIn(S.slots))+12,pc=((m%12)+12)%12;
                const ct=chordNotes(ci,48,true).map(q=>((q%12)+12)%12);
                if(!off){o.n++;if(m===home)o.held++;else o.moved++;if(!ct.includes(pc)&&ct.includes((pc+11)%12))o.rub++}
                else if(ci!==homeCiIn(S.slots)&&m===bassRoot(ci)+12)o.offFollow++}})}}
        BASSPIN_OFF=true;return JSON.stringify(o)})()`
    );
    assert.ok(r.held > r.n * 0.6, 'the pinned offbeats mostly hold the home note: ' + r.held + ' of ' + r.n);
    assert.ok(r.moved > 0, 'and move where the home note would not fit');
    assert.equal(r.rub, 0, 'a pinned note never sits a half step above a chord note, on any beat');
    assert.ok(r.offFollow > 0, 'BASSPIN_OFF: the same notes follow the chords');
  });

  t.test('basscards_today_items_change_only_the_bass', async () => {
    const app = await loadWholeApp();
    const r = J(
      app,
      `(()=>{NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';TN={side:0,cur:null,lineIx:0};const out=[];
        const its=TODAY.filter(x=>x.kind==='basspat'||x.kind==='basspin'||x.kind==='bassair');
        for(const x of its){const side=k=>{TN.side=k;TN.cur=null;tnSetup(x);tnApply(x,k);
            const o={};for(const q of PL)o[q]=JSON.stringify(S.players[q].pat||[]);o.spec=JSON.stringify(S.players.bass.spec);o.flags=[BASSPAT_OLD,BASSPIN_OFF,BASSAIR_OFF];o.tones=JSON.stringify((S.players.bass.pat||[]).map(e=>e&&[e.tone,e.ap,e.dn]));o.lens=(S.players.bass.pat||[]).map(e=>e?e.len||1:0);
            o.shadow=/SHADOW/.test((S.players.lead.spec&&S.players.lead.spec.hookN)||'');return o};
          const a=side(0),b=side(1);tnResetAB();
          out.push({id:x.id,live:!x.off,bassDiff:a.bass!==b.bass,others:PL.filter(q=>q!=='bass'&&a[q]!==b[q]&&!(q==='lead'&&a.shadow)),flags:[a.flags,b.flags],air:x.kind==='bassair',sameTones:a.tones===b.tones,lenDiff:a.lens.filter((v,i)=>v!==b.lens[i]).length,
            named:x.bass?JSON.parse(a.spec).style===x.bass[0]&&JSON.parse(a.spec).line===x.bass[1]:true})}
        return JSON.stringify({out,after:[BASSPAT_OLD,BASSPIN_OFF,BASSAIR_OFF]})})()`
    );
    assert.equal(r.out.length, 11, 'seven line items, two pin items, two ITALO AIR items');
    for (const x of r.out) {
      if (x.id === 'bassair-one-italo')
        assert.ok(x.lenDiff <= 2, x.id + ': a repeated root pulse stays clipped on both sides (Wim, v1.939: clipped, strongly); only the note before a change rings');
      else assert.ok(x.bassDiff, x.id + ': the two sides differ in the bass');
      assert.deepEqual(
        x.others,
        [],
        x.id + ': and in nothing else (a hook made from the bassline, SHADOW, follows the bass)'
      );
      assert.ok(x.named, x.id + ': the named line is on the groove');
      if (x.air) assert.ok(x.sameTones, x.id + ': ITALO AIR changes note lengths only, never a note');
    }
    assert.deepEqual(r.after, [false, true, false], 'tnResetAB: the rewrite on, the pins off, ITALO AIR on');
  });
}
