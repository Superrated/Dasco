/* NOTE-JUDGING TESTS MOVED FROM CHROME (2026-12-17, work/hooks-data). Each probe below is the page.evaluate
   body of the tests/run.py test of the same name, UNCHANGED, run under loadWholeApp() (PLAN_ONLY, no audio, data
   from disk). Rule for a move: the same probe returned the same result in Chrome and in Node (compared once,
   2026-12-17, JSON equal; undefined/null aside). The Chrome copies stay in tests/run.py until the next full-suite
   health check; tests/README.md lists them as MOVED.
   Not here (still Chrome only, see tests/README.md): everything that needs the audio context (ctx is null in
   the harness), the REVIEW/TODAY sheets (sheet(), closeSheet) or DOM, and every voiced scorecard capture.
   hunt_fix_colour_in_key reads CH, which depends on the key+scale at boot; Chrome boots in dorian, the harness in
   aeolian, so the probe is run with an explicit scale (all three agreed with Chrome: ionian 224, aeolian 312,
   dorian 264 checked chords). */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

export const files = ['00-core.js']; /* the runner needs a declared prefix; each test loads the whole app itself */
export const expose = [];

async function probe(js, pre = '') {
  const app = await loadWholeApp();
  if (pre) evalIn(app, pre);
  return JSON.parse(await evalIn(app, `(async()=>JSON.stringify(await (${js})()))()`));
}

const MUTE_DOORS = `() => { ensureAudio(); const o = {};
      newLoop(); stop();
      const kp = (S.players.keys.pat || []).map(e => (e ? { ...e } : e));
      o.hasDrums = !!(S.players.drums.pat && S.players.drums.pat.length);
      const f1 = JSON.stringify(fitPass('keys', kp.map(e => (e ? { ...e } : e))));
      S.players.drums.mute = true;
      const f2 = JSON.stringify(fitPass('keys', kp.map(e => (e ? { ...e } : e))));
      S.players.drums.mute = false;
      o.fitPass = f1 === f2;
      const c = card('keys'), pv = previewPat(c);
      const s1 = fitScoreIn(c, pv);
      S.players.bass.mute = true;
      const s2 = fitScoreIn(c, pv);
      S.players.bass.mute = false;
      o.fitScore = s1 === s2;
      const b1 = busyClash(c, pv);
      S.players.bass.mute = true;
      const b2 = busyClash(c, pv);
      S.players.bass.mute = false;
      o.busyClash = b1 === b2;
      return o; }`;
const DEALINSERT = `() => { ensureAudio(); const o = { postNT: 0, worlds: 0 };
      let sd = 202; const keep = Math.random;
      Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const keepNT = dealNoTwins;
      dealNoTwins = (p, out, C, s) => { const r = keepNT(p, out, C, s);
        const sigs = out.filter(Boolean).map(c => dealSig(c));
        o.postNT += sigs.length - new Set(sigs).size; return r; };
      try {
        for (const w of ['live', 'boogie', 'cosmic', 'italo', 'french', 'ny']) {
          S.pack = null; S.world = w; S.era = WORLD_ERA[w]; newLoop();
          for (const p of PL) { const out = dealPass(p); if (out[0]) applyCard(out[0]); }
          o.worlds++;
        }
      } finally { Math.random = keep; dealNoTwins = keepNT; }
      const cands = [];
      for (let k = 0; k < 6; k++) { const c = card('lead', k >= 3); if (c) cands.push(c); }
      const fake = { title: 'TWIN', _score: 999 };
      o.strict = dealInsert(cands, fake) === null;
      const fb = dealInsert(cands, fake, true);
      o.fallback = !!fb && !fb._clash;
      return o; }`;
const COLOUR = `() => { ensureAudio(); const o = { badNew: 0, kcBad: 0, ctBad: 0, checked: 0 };
      S.key = 0;
      const cols = ['nine', 'seven', 'triad', 'six', 'thirteen', 'quartal', 'sus', 'spread'];
      const pc = x => ((x % 12) + 12) % 12;
      for (const sn in SCALES) {
        S.scale = sn;
        const sc = SCALES[sn].s;
        for (let ci = 0; ci < CH.length; ci++) {
          if (ci === 14) continue; /* the passing-chord scratch slot */
          const C = CH[ci];
          if (!C.t.every(t => sc.includes(pc(C.off + t)))) continue; /* in-key chords only */
          for (const col of cols) {
            o.checked++;
            if (!colourIntervals(ci, col).every(iv => sc.includes(pc(C.off + iv)))) o.badNew++;
            S.players.keys.spec = { col };
            if (!keysChord(ci, 60).every(m => sc.includes(pc(m - S.key)))) o.kcBad++;
            for (let c = 0; c < 8; c++) if (!sc.includes(pc(chordTone(ci, c, 60) - S.key))) o.ctBad++;
          }
        }
      }
      S.players.keys.spec = null;
      return o; }`;
const KPASS = `() => { ensureAudio(); const o = {};
      newLoop(); stop();
      S.slots = [0, 1, 0, 1]; S.chordRate = 1; S.passing = 'b';
      S.turnaround = false; S.flTurn = null; S.split = 0;
      const probe = () => { const x = { bar: 0, bs: 13, s: 13, track: false }; setCi(x); return x.kci; };
      o.off = probe();
      const xi = TODAY.find(t => t.id === 'keys-passing-chord');
      const xc = TODAY.find(t => t.id === 'chord-colours-inkey');
      o.items = [!!xi, !!xc, xi && xi.kind, xc && xc.kind];
      const active = tdOrder().map(i => TODAY[i].id);
      o.onSheet = [xi, xc].every(t => t && (!t.off || t.off === 'parked')); /* 2026-12-18: parked with the rest of the queue, not deleted */
      return o; }`;
const LOOP8 = `()=>{ensureAudio();S.loop8=true;const o={cards:0,bad:[],newHole:0,moved:0,thicker:0};
      const bar=(a,k)=>a.slice(k*16,k*16+16),cnt=a=>a.filter(e=>e&&(e.t==='line')).length;
      for(const st of Object.keys(STR_WRITTEN))for(let sd=1;sd<=12;sd++){
        const src=strWritten(st,rng(sd*97+3)),nl=cnt(src);if(nl<3)continue;o.cards++;
        const keep=JSON.stringify(src);
        const nw=[0,1,2,3,4,5,6,7].map(bn=>phrase8Pat('hstr',src,bn));
        if(JSON.stringify(src)!==keep)o.bad.push(st+sd+' source mutated');
        for(let bn=0;bn<4;bn++)if(nw[bn]!==src)o.bad.push(st+sd+' first half touched bar '+bn);
        const holeNew=[4,5,6,7].some(bn=>cnt(bar(nw[bn],bn-4))===0&&cnt(bar(src,bn-4))>0);
        if(holeNew)o.newHole++;
        if(JSON.stringify(bar(nw[4],0))!==JSON.stringify(bar(src,0)))o.bad.push(st+sd+' bar5 is not bar1');
        for(const bn of [5,6,7]){const a=bar(nw[bn],bn-4),w0=bar(src,bn-4);
          if(cnt(a)<cnt(w0))o.bad.push(st+sd+' bar'+(bn+1)+' thinner than written');
          for(let s=0;s<16;s++){const e=a[s],w1=w0[s];if(e&&e.t==='line'){if(e.i<0||e.i>17)o.bad.push(st+sd+' i out of range '+e.i)}}}
        if(JSON.stringify(bar(nw[5],1))!==JSON.stringify(bar(src,1)))o.moved++;
        if(cnt(bar(nw[6],2))+cnt(bar(nw[7],3))>cnt(bar(src,2))+cnt(bar(src,3)))o.thicker++;
        const last=bar(nw[7],3).map((e,s)=>[e,s]).filter(x=>x[0]&&x[0].t==='line'&&!x[0].ped).pop();
        if(last&&![0,2,4].includes(((last[0].i%7)+7)%7))o.bad.push(st+sd+' bar8 last note off the chord degrees '+last[0].i);
      }
      return o}`;
const ONE_HELD = `()=>{ensureAudio();const o={};
      const ix=STR_STYLES.indexOf('onenote');o.ix=ix;
      if(S.kn&&S.kn.hstr)delete S.kn.hstr.style;S.players.hstr.spec={style:'onenote'};
      const seen=new Set();for(let sd=1;sd<=30;sd++){const q=GEN.hstr(sd,0.5,rng(sd));const ev=q.filter(Boolean);
        seen.add(ev.length+'|'+ev[0].t+'|'+ev[0].len+'|'+!!ev[0].ped+'|'+(ev[0].i===7||ev[0].i===11))}
      o.shapes=[...seen];o.named=STR_NAMES.onenote;
      return o}`;
const BASS_REG = `()=>{const k0=S.key,w0=S.world,t=[],t2=[];let lo=99;SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=false;for(let k=0;k<12;k++){S.key=k;t.push(bassTonic());lo=Math.min(lo,...CH.map((c,i)=>bassRoot(i)))}
      SPREAD.keys.on=SPREAD.hstr.on=SPREAD.bass.on=true;S.world='live';for(let k=0;k<12;k++){S.key=k;t2.push(bassTonic());lo=Math.min(lo,...CH.map((c,i)=>bassRoot(i)))}S.world='french';const house=[0,1,2,3,4,5,6,7,8,9,10,11].map(k=>(S.key=k,bassTonic()));S.world=w0;S.key=k0;
      const a=bassKeepOld({key:9,players:{bass:{spec:{b:1}}}}),d=bassKeepOld({key:2,players:{bass:{spec:{b:1}}}}),f=bassKeepOld({key:9,bassV:2,players:{bass:{spec:{b:1}}}});
      return {min:Math.min(...t),max:Math.max(...t),min2:Math.min(...t2),max2:Math.max(...t2),hmin:Math.min(...house),hmax:Math.max(...house),lo,a:a.kn.bass.oct,d:d.kn||null,f:f.kn||null}}`;
const SAVED_BASS = `()=>{ensureAudio();for(const p of ['drums','bass','keys'])applyCard(deal(p)[0]);S.slots=[0,3,5,4];const snap=JSON.stringify(snapshot());const before=bassFollows();
      newLoop();const fresh=bassFollows();grooveApply({s:JSON.parse(snap),name:'x'});const after=bassFollows();const old=JSON.parse(snap);delete old.chordsSet;newLoop();grooveApply({s:old,name:'y'});const own=JSON.stringify(S.slots)==='[0,3,5,4]';return {before,fresh,after,old:bassFollows(),own}}`;

export function register(t) {
  t.test('hunt_fix_mute_doors', async () => {
    const r = await probe(MUTE_DOORS);
    assert.ok(r.hasDrums, `a drums pattern is dealt: ${JSON.stringify(r)}`);
    assert.ok(r.fitPass, `fitPass output identical with drums muted: ${JSON.stringify(r)}`);
    assert.ok(r.fitScore, `fitScoreIn identical with bass muted: ${JSON.stringify(r)}`);
    assert.ok(r.busyClash, `busyClash identical with bass muted: ${JSON.stringify(r)}`);
  });

  t.test('hunt_fix_dealinsert_fallback', async () => {
    const r = await probe(DEALINSERT);
    assert.ok(r.worlds === 6 && r.postNT === 0, `no duplicate dealSig on dealNoTwins' own output in any world: ${JSON.stringify(r)}`);
    assert.ok(r.strict && r.fallback, `strict null vs must-fallback candidate: ${JSON.stringify(r)}`);
  });

  t.test('hunt_fix_colour_in_key', async () => {
    for (const scale of ['dorian', 'ionian', 'aeolian']) {
      const r = await probe(COLOUR, `S.key = 0; S.scale = '${scale}'; applyScale();`);
      assert.ok(r.checked > 100, `${scale}: the arithmetic covers scales x chords x colours: ${JSON.stringify(r)}`);
      assert.equal(r.badNew, 0, `${scale} colourIntervals: no colour note leaves the scale: ${JSON.stringify(r)}`);
      assert.equal(r.kcBad, 0, `${scale} keysChord: no voiced note leaves the scale: ${JSON.stringify(r)}`);
      assert.equal(r.ctBad, 0, `${scale} chordTone: no hook chord tone leaves the scale: ${JSON.stringify(r)}`);
    }
  });

  t.test('hunt_fix_kpass_passing', async () => {
    const r = await probe(KPASS);
    assert.ok(r.off == null, `setCi: the keys never take the passing chord: ${JSON.stringify(r)}`);
    assert.deepEqual([...r.items], [true, true, 'kpass', 'colour'], `both TODAY items exist with their kinds: ${JSON.stringify(r)}`);
    assert.ok(r.onSheet, `both items are live or parked, never deleted: ${JSON.stringify(r)}`);
  });

  t.test('loop8_strings_answer', async () => {
    const r = await probe(LOOP8);
    assert.ok(r.cards >= 20, `enough string line cards to test: ${JSON.stringify(r)}`);
    assert.equal(r.bad.length, 0, `second-half rules broken: ${r.bad.slice(0, 6)}`);
    assert.equal(r.newHole, 0, `the answer never loses a bar: ${JSON.stringify(r)}`);
    assert.ok(r.moved > r.cards * 0.6, `bar 6 moves the line on most cards: ${JSON.stringify(r)}`);
    assert.ok(r.thicker > 0, `some cards get busier in bars 7-8: ${JSON.stringify(r)}`);
  });

  t.test('strings_one_held_note', async () => {
    const r = await probe(ONE_HELD);
    assert.ok(r.ix > 0, `onenote is a string style: ${JSON.stringify(r)}`);
    assert.deepEqual([...r.shapes], ['1|line|64|true|true'], `one pedal note of 64 steps: ${r.shapes}`);
  });

  t.test('bass_register_matches_the_records', async () => {
    const r = await probe(BASS_REG);
    assert.ok(r.min === 31 && r.max === 42, `key note range, the spread off: ${r.min}..${r.max}`);
    assert.ok(r.min2 === 29 && r.max2 === 40, `key note range, the part spread (stage D, F1..E2): ${r.min2}..${r.max2}`);
    assert.ok(r.hmin === 31 && r.hmax === 42, `HOUSE is not steered: ${r.hmin}..${r.hmax}`);
    assert.ok(r.lo >= 28, `lowest root ${r.lo}`);
    assert.ok(r.a === 1 && r.d == null && r.f == null, `old-groove rule: ${JSON.stringify(r)}`);
  });

  t.test('saved_groove_bass_follows_chords', async () => {
    const r = await probe(SAVED_BASS);
    assert.deepEqual(r, { before: true, fresh: false, after: true, old: true, own: true }, `bass follows: ${JSON.stringify(r)}`);
  });
}
