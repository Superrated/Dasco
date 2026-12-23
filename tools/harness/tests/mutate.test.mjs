/* FUN FIRST batch one: MUTATE (2026-12-20, docs/handoffs/fun-first.md; 50n-mutate.js).
   The dial on the pitched layers' PLAY page (bass, keys, chank, lead, hstr), 0 = as dealt.
   What this test holds:
   - IDENTITY: dial 0 (and MUTATE_OFF at any dial) plans note-for-note as the base build.
   - THE GUARD RAIL: every pitch accident mutBuild constructs resolves under the app's own
     legality function (50f legal()) — spelled/colour at its step, or passing to a legal tone
     that arrives by the next bar line or chord change. Deterministic per groove; the dial
     only widens the set of accidents, never reshuffles them.
   - NO GUARD REWRITES AN ACCIDENT: over eight planned bars per groove and part, every pitch
     accident is still sounding at its step in the plan, and no resolution-pass log entry
     (hook/strings/keys/guitar) moves or drops one. The guitar pass's log (__gpassLog) is
     drained too: its call sites gate on mayAlter(e) like the others, and this test is the
     proof that the gate holds for chank accidents (added 2026-12-20, step-5 verification).
   - THE KNOB: the MAIN (notes) page of each pitched layer carries MUTATE once, just before
     LEVEL; drums/perc have none; the knob round-trips through S.kn. (The page lists below are
     the Phase 2 sort — FILTER first, pattern knobs, MUTATE, LEVEL last; the count of five this
     test once asserted was the pre-Phase-2 page and went stale at v2.043.) */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js'];
export const expose = [];

const SETUP = `NOTE_ONLY=true;bandTip=sgtHint=theoryBite=()=>'';__hpassLog=[];__spassLog=[];__kpassLog=[];__gpassLog=[];`;
const GROOVES = ['f91', 'f104', 'f113', 'f117', 'f131', 'f140'];
const PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr'];
const LOAD = id => `grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();`;
/* eight bars planned with pitches: rows [part, step, midi] */
const PLAN = `const plan=()=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;const d=sd(),cap=[],keep=MT;
  MT=(p,t,m,len,vel)=>{for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d),Math.round(x)]);return keep(p,t,m,len,vel)};
  try{PL.forEach(q=>dropCache(q));stop();S.nextT=0;start();S.nextT=0;for(let k=0;k<128;k++){schedStep(S.nextT);S.nextT+=d}stop()}finally{MT=keep}
  return cap};`;

export function register(t) {
  t.test('mutate_identity_at_zero_and_flag_off', async () => {
    /* a fresh app per groove (the scorecard's discipline): plan state from a previous
       groove's plans can still be settling, and identity must be judged groove by groove */
    for (const id of ['f91', 'f104', 'f117', 'f140']) {
      const app = await loadWholeApp();
      const row = JSON.parse(
        evalIn(
          app,
          `(()=>{${SETUP}${PLAN}
            grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES['${id}'])),name:''});stop();
            plan();plan();plan();plan(); /* warm-ups: the first plans after a load settle one-time state
               (the bar-4 phrase writer and friends) — on the base build too; the stable plan is the fixture's own */
            const base=JSON.stringify(plan());
            const row={stable:JSON.stringify(plan())===base,zero:true,off:true};
            for(const p of ${JSON.stringify(PARTS)}){
              MUT_TODAY={p,v:0};if(JSON.stringify(plan())!==base)row.zero=false;
              MUTATE_OFF=true;MUT_TODAY={p,v:0.7};if(JSON.stringify(plan())!==base)row.off=false;
              MUTATE_OFF=false;MUT_TODAY=null;
            }
            return JSON.stringify(row)})()`
        )
      );
      assert.equal(row.stable, true, 'the fixture plan itself is stable after warm-ups: ' + id);
      assert.equal(row.zero, true, 'dial 0 must be note-identical: ' + id);
      assert.equal(row.off, true, 'MUTATE_OFF must be note-identical at any dial: ' + id);
    }
  });

  t.test('mutate_guard_rail_census', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}const out=[];
          for(const id of ${JSON.stringify(GROOVES)}){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});stop();
            for(const p of ${JSON.stringify(PARTS)}){
              const pat=patFor(p);if(!pat||!pat.length)continue;
              const row={id,p,acc:0,pitchAcc:0,bad:[],det:true,nested:true};
              const built=a=>mutBuild(p,pat,a,0);
              const o7=built(0.7),o35=built(0.35),o7b=built(0.7);
              if(JSON.stringify(o7)!==JSON.stringify(o7b))row.det=false;
              const steps=a=>{const s=new Set();const o=built(a);for(let i=0;i<pat.length;i++)if(o[i]!==pat[i])s.add(i);return s};
              const s35=steps(0.35),s7=steps(0.7);
              for(const s of s35)if(!s7.has(s))row.nested=false;
              for(let s=0;s<pat.length;s++){
                const a=pat[s],b=o7[s];if(a===b)continue;row.acc++;
                if(!b)continue; /* a drop has no pitch to judge */
                const pb=mutPitch(p,b,s);
                if(pb==null)continue;
                const pa=a?mutPitch(p,a,s):null;
                if(pa!=null&&((pa%12)+12)%12===((pb%12)+12)%12)continue;
                row.pitchAcc++;
                /* the guard rail, judged on the mutated pattern with the app's own law */
                let nx=null;for(let k=1;k<=o7.length;k++){const e2=o7[(s+k)%o7.length];if(!e2||typeof e2!=='object')continue;const m2=mutPitch(p,e2,s+k);if(m2!=null){nx={s:s+k,m:m2};break}}
                const cls=legal(s,pb,b.len||1,nx?nx.m:null);
                if(cls!=='spelled'&&cls!=='colour'&&cls!=='passing')row.bad.push({s,pa,pb,cls});
                else if(cls==='passing'){
                  const barEnd=(Math.floor(s/16)+1)*16;let limit=barEnd;
                  for(let c=s+1;c<=barEnd;c++)if(chordAt(c).ci!==chordAt(s).ci){limit=c;break}
                  if(nx&&nx.s>limit&&(s+(b.len||1))>barEnd)row.bad.push({s,pa,pb,cls:'passing-late'});
                }
              }
              out.push(row)}}
          return JSON.stringify(out)})()`
      )
    );
    const perPart = {};
    for (const row of r) {
      perPart[row.p] = perPart[row.p] || { acc: 0, pitchAcc: 0 };
      perPart[row.p].acc += row.acc;
      perPart[row.p].pitchAcc += row.pitchAcc;
      assert.equal(row.det, true, 'same groove + dial = same accidents: ' + row.id + ' ' + row.p);
      assert.equal(row.nested, true, 'turning up adds accidents, never reshuffles: ' + row.id + ' ' + row.p);
      assert.deepEqual(row.bad, [], 'every pitch accident resolves by the bar line: ' + row.id + ' ' + row.p);
    }
    for (const p of PARTS) assert.ok(perPart[p] && perPart[p].acc > 0, 'accidents happen on ' + p + ': ' + JSON.stringify(perPart));
    for (const p of ['bass', 'chank', 'lead', 'hstr'])
      assert.ok(perPart[p].pitchAcc > 0, 'pitch accidents happen on ' + p + ': ' + JSON.stringify(perPart));
  });

  t.test('mutate_accidents_survive_the_passes', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${PLAN}const out=[];
          for(const id of ${JSON.stringify(GROOVES)}){grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[id])),name:''});stop();
            plan(); /* warm-up, as in the identity test */
            for(const p of ${JSON.stringify(PARTS)}){
              __hpassLog.length=0;__spassLog.length=0;__kpassLog.length=0;__gpassLog.length=0;
              const baseNotes=plan().filter(n=>n[0]===p);
              /* drain again between plans: the pass logs below must be the MUTATED plan's alone,
                 so a step the pass judged while un-mutated is not read as a mut-step violation */
              __hpassLog.length=0;__spassLog.length=0;__kpassLog.length=0;__gpassLog.length=0;
              MUT_TODAY={p,v:0.7};const notes=plan().filter(n=>n[0]===p);MUT_TODAY=null;
              /* the accidents this groove + dial builds: diff the real pattern funnel
                 (shapePatPass) with the dial off and up, per bar — playback reads only
                 the current bar's 16-step slice of each fetch, so only that slice counts */
              const accs=[];
              const mutStepsAll=[]; /* chank only: every sounding mut-marked step outside the fill zone */
              for(let B=0;B<8;B++){const ctx={bar:B,track:false,s:0,bs:0,t:0,d:sd()};
                MUT_TODAY=null;const base=shapePatPass(p,ctx);
                MUT_TODAY={p,v:0.7};const o=shapePatPass(p,ctx);MUT_TODAY=null;
                const lo=(B%4)*16;
                for(let s=lo;s<lo+16;s++){const a=base[s],b=o[s];if(a===b||!b||!b.mut)continue;
                  if(p==='chank'&&(s%16)<12&&notes.some(n=>n[1]%128===B*16+(s%16)))mutStepsAll.push(B*16+(s%16));
                  const ls=B*16+(s%16),pb=mutPitch(p,b,ls);
                  if(pb==null)continue;
                  const pa=a?mutPitch(p,a,ls):null;
                  if(pa!=null&&((pa%12)+12)%12===((pb%12)+12)%12)continue;
                  /* an accident only has a survival expectation where the pattern itself
                     sounds at that step: where other machinery owns the step (a flourish
                     bar, a shadow double), neither the written note nor its accident plays */
                  const at=baseNotes.filter(n=>n[1]%128===ls);
                  const owned=pa==null?at.length===0:at.some(n=>((n[2]%12)+12)%12===((pa%12)+12)%12);
                  if(owned)accs.push({ls,pc:((pb%12)+12)%12});}}
              const missing=accs.filter(a=>!notes.some(n=>n[1]%128===a.ls&&((n[2]%12)+12)%12===a.pc));
              const logs=[...__hpassLog,...__spassLog,...__kpassLog,...__gpassLog].filter(l=>(l.kind==='move'||l.kind==='drop'));
              const rewritten=accs.filter(a=>logs.some(l=>((l.step%128)+128)%128===a.ls&&l.from!=null&&((l.from%12)+12)%12===a.pc));
              /* the guitar pass must not be INVOKED at a mut-marked chank step at all (its call
                 sites gate on mayAlter(e), which refuses mut): any gpass entry — move, drop or
                 ring cut — whose attack step is a sounding mut step outside the fill zone
                 (bs>=12, where a fill displaces the pattern event) is a violation */
              const gAtMut=p==='chank'?__gpassLog.filter(l=>{const at=l.kind==='cut'?(l.at!=null?l.at:l.step):l.step;return mutStepsAll.includes(((at%128)+128)%128)}):[];
              out.push({id,p,accs:accs.length,missing,rewritten,gAtMut})}}
          return JSON.stringify(out)})()`
      )
    );
    for (const row of r) {
      assert.deepEqual(row.missing, [], 'pitch accident still sounding at its step: ' + row.id + ' ' + row.p + ' ' + JSON.stringify(row));
      assert.deepEqual(row.rewritten, [], 'no pass moved or dropped an accident: ' + row.id + ' ' + row.p);
      assert.deepEqual(row.gAtMut, [], 'the guitar pass never fires at a mut-marked chank step: ' + row.id + ' ' + JSON.stringify(row.gAtMut));
    }
    assert.ok(r.reduce((n, x) => n + x.accs, 0) > 0, 'the survival census saw accidents');
  });

  t.test('mutate_chank_mut_event_untouched_by_guitar_pass', async () => {
    /* The decisive case, built by hand (the fixtures' own accidents are all spelled/colour
       at their steps, so the pass has nothing to do on them — this test forces one): a
       chank line (ln) event whose pitch is illegal at its step, outside the turn window,
       with no anticipation keep. Unmarked, the guitar pass MUST move it (the control —
       if it does not, this test fails rather than passing vacuously). Marked mut:1, the
       same event must sound exactly as written and the pass must not fire on it, because
       both chank call sites gate the pass on mayAlter(e), which refuses mut. */
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${PLAN}${LOAD('f91')}
          const out={pre:{gtrDbl:!!S.gtrDbl,mine:S.mineWriting||null,mayPat:mayAlterPat('chank')}};
          S.gtrDbl=false;
          /* pin the convicted HOLD shape (as the run.py guard test does): the figure is
             pitched from the first chord while the band sits on another — the fixture's
             own state offers no illegal ln case, so the state is built, not found */
          S.gtrFollow=false;S.mineWriting=null;
          S.players.keys.spec={...(S.players.keys.spec||{}),col:'nine'};
          S.chordRate=2;S.slots=[0,9,0,9];S.key=0;S.scale='aeolian';applyScale();
          buildChordTrack();
          /* find (step, ln): the ln branch's own pitch for it, illegal at the step and at
             the two steps after (no anticipation), no turn-window doubt, ordinary steps */
          let pick=null;
          for(let s=16;s<112&&!pick;s++){
            if(s%16>=12||Math.floor(s/16)%8===7||hpassWindow(s))continue;
            for(let ln=0;ln<14;ln++){
              const m=gtrFollows()?chordTone(chordAt(s).ci,ln,52):gtrHoldFix(chordTone(S.slots[0],ln,52),chordAt(s).ci);
              if(hpassIn(chordAt(s),m)==='illegal'&&hpassIn(chordAt(s+1),m)==='illegal'&&hpassIn(chordAt(s+2),m)==='illegal'){pick={s,ln,m};break}
            }
          }
          out.pick=pick;
          if(pick){
            const run=(mut)=>{
              const pat=new Array(64).fill(null);
              pat[pick.s%64]={ln:pick.ln,v:0.9,len:1,up:false,...(mut?{mut:1}:{})};
              S.players.chank.pat=pat;
              __gpassLog.length=0;
              const notes=plan().filter(n=>n[0]==='chank');
              const near=notes.filter(n=>Math.abs(n[1]%128-pick.s)<=1).map(n=>n[2]);
              const acts=__gpassLog.filter(l=>l.from===pick.m);
              return {near,acts:acts.length}};
            out.control=run(false);
            out.mut=run(true);
          }
          return JSON.stringify(out)})()`
      )
    );
    assert.equal(r.pre.mayPat, true, 'the fixture chank pattern is alterable: ' + JSON.stringify(r.pre));
    assert.ok(r.pick, 'a forced illegal ln case exists in the fixture groove');
    assert.ok(r.control.acts > 0 || !r.control.near.includes(r.pick.m), 'control: the pass moves the unmarked illegal note: ' + JSON.stringify(r));
    assert.ok(r.mut.near.includes(r.pick.m), 'the mut-marked note sounds exactly as written: ' + JSON.stringify(r));
    assert.equal(r.mut.acts, 0, 'the pass never fires on the mut-marked note: ' + JSON.stringify(r));
  });

  t.test('mutate_knob_on_the_play_page', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${SETUP}${LOAD('f91')}const out={};
          for(const p of ['drums','bass','keys','chank','perc','lead','hstr']){
            S.kPg={...(S.kPg||{}),[p]:'notes'};out[p]=knobsFor(p).map(k=>k.l);
            S.kPg={...(S.kPg||{}),[p]:'sound'};(out.pat=out.pat||{})[p]=knobsFor(p).map(k=>k.l);
          }
          setKn('bass','mut',0.5);out.roundtrip=kn('bass','mut',0)===0.5&&mutAmt('bass')===0.5;
          setKn('bass','mut',0);
          return JSON.stringify(out)})()`
      )
    );
    /* 2026-12-22 (Wim): MAIN = the sound, PATTERN = what it plays, MUTATE with it */
    const MAIN = {
        bass: ['FILTER', 'DECAY', 'NOTES', 'PLUCK', 'WEIGHT', 'SLIDE', 'LEVEL'],
        keys: ['FILTER', 'DECAY', 'NOTES', 'ATTACK', 'TONE', 'PEAK', 'LEVEL'],
        chank: ['FILTER', 'RING', 'PICK', 'DRIVE', 'AMP', 'LEVEL'],
        lead: ['FILTER', 'PEAK', 'ATTACK', 'DECAY', 'WOW', 'LAYER', 'CHORUS', 'LEVEL'],
        hstr: ['FILTER', 'PEAK', 'ATTACK', 'DECAY', 'NOTES', 'TONE', 'CHORUS', 'LEVEL']
      },
      PAT = {
        bass: ['BUSY', 'PUSH', 'WALK', 'OCTAVE', 'MUTATE'],
        keys: ['BUSY', 'PUSH', 'CHOP', 'MUTATE'],
        chank: ['BUSY', 'FILLS', 'MUTATE'],
        lead: ['BUSY', 'PUSH', 'VARY', 'OCTAVE', 'MUTATE', 'NOTES'],
        hstr: ['RUNS', 'VOICING', 'MOTION', 'OCTAVE', 'MUTATE']
      };
    for (const p of PARTS) {
      /* the keys' TONE wears a sound's own name on two sounds (GRAIN, SPARKLE) */
      assert.deepEqual(r[p].map(l => (l === 'GRAIN' || l === 'SPARKLE' ? 'TONE' : l)), MAIN[p], p + ' MAIN page: ' + r[p].join(','));
      assert.deepEqual(r.pat[p], PAT[p], p + ' PATTERN page: ' + r.pat[p].join(','));
    }
    assert.ok(!r.drums.includes('MUTATE') && !r.perc.includes('MUTATE'), 'no MUTATE on drums/perc');
    assert.equal(r.roundtrip, true, 'the knob stores and reads back through S.kn');
  });
}
