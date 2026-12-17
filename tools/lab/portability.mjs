#!/usr/bin/env node
/* HOOK PORTABILITY TEST (plan of attack 1.3): does a hook card hold up in EVERY scale and progression?
   Every written hook card (HOOK_LIB, data/hooks.json) is played in every scale × a set of progressions — the
   dealer's own progressions per world (WORLDS[w].vibes) plus the borrowed-chord ones — over one fixed band per
   world (a seeded deal), and its 8 planned bars are scored. Measurement only: nothing here changes a card.

     node tools/lab/portability.mjs [--cards=0-93] [--worlds=live,italo,french] [--seed=4242] > port.json

   Combos the dealer would never deal are skipped (vibePick's own guards: a progression whose chords land 3+ notes
   outside the scale, a one-chord vamp with a chord outside it). Per plan, on the hook's notes (part 'lead'):
     land   landing notes (on a beat, or >= 3 steps long) that are spelled or colour on the chord track there (legal())
     ook    notes outside the scale
     clash  notes sounding a semitone (or minor 9th) from another pitched part's sounding note
     leap   melodic moves of 5+ semitones, of all moves (repeats excluded; the top note when several start together)
     motif  3-note shapes (interval pairs) that occur more than once, of all 3-note windows
     rest   bars of 8 with no hook onset
   Plus notes (density). Summary: tools/lab/portability.py port.json. */
import fs from 'node:fs';
import { loadWholeApp, evalIn } from '../harness/harness.mjs';
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const SEED = +(arg('seed') || 4242);
const WORLDS_ARG = (arg('worlds') || 'live,italo,french').split(',');
const BORROWED = ['SOUL TURN', 'GOSPEL WALK', 'BORROWED SUN', 'TWO-FIVE', 'BOOGIE', 'DRAMA LIFT'];

const SETUP = (w, seed) => `(()=>{let rs=${seed};Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;
  newLoop(false);pickStyle({w:${JSON.stringify(w)}});
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr']){const D=dealPass(q);applyCard(D[0])}
  globalThis.__band=JSON.parse(JSON.stringify(snapshot()));
  const WV=(WORLDS[${JSON.stringify(w)}]||{}).vibes||[];
  const names=[...new Set([...WV,...${JSON.stringify(BORROWED)}])];
  const progs=names.map(n=>VIBES.find(v=>v.n===n)).filter(Boolean).map(v=>({n:v.n,c:v.c.slice(),borrowed:!WV.includes(v.n)}));
  return JSON.stringify({progs,cards:HOOK_LIB.map((H,i)=>({i,n:H.n,r:H.r,del:!!H.del,mode:H.mode}))})})()`;

const PLAY = (i, scale, prog) => `(()=>{let rs=7777;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;NOTE_ONLY=true;
  grooveApply({s:JSON.parse(JSON.stringify(globalThis.__band)),name:''});stop();
  S.scale=${JSON.stringify(scale)};applyScale();
  const v=VIBES.find(x=>x.n===${JSON.stringify(prog)});
  if(v.c.some(c=>chordGroup(c)!=='pulls'&&chordOutside(c)>=3)||(new Set(v.c).size===1&&chordOutside(v.c[0])>0))return 'null';
  S.slots=v.c.slice();
  const H=HOOK_LIB[${i}],P=S.players.lead;
  P.spec={kind:'riff',hook:${i},hookN:H.n,stay:H.stay?1:0,reshape:H.reshape?1:0};P.mor=null;P.kept=false;
  S.kn=S.kn||{};S.kn.lead={...(S.kn.lead||{}),echo:H.echo??0.2};S.hookKind='riff';S.leadDbl=H.dbl||0;
  PL.forEach(q=>dropCache(q));regen('lead');try{buildChordTrack()}catch(e){}
  const d=sd(),cap=[],keep=MT;
  MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc')for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,Math.round(t/d*100)/100,Math.round((len||0.2)/d*100)/100,Math.round(x)]);return keep(p,t,m,len,vel)};
  let err=null;try{stop();S.nextT=0;start();S.nextT=0;for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=d}stop()}catch(e){err=String(e)}finally{MT=keep}
  const trk=[];for(let s=0;s<128;s++){const e=chordAt(s);trk.push(e&&e.ci!=null?[e.spelled,e.colour]:null)}
  return JSON.stringify({err,scale:SCALE.map(q=>(q+S.key)%12),trk,notes:cap})})()`;

function score(r) {
  const sc = new Set(r.scale),
    pc = m => ((m % 12) + 12) % 12;
  const L = r.notes.filter(n => n[0] === 'lead' && n[1] >= 0 && n[1] < 128).sort((a, b) => a[1] - b[1] || b[3] - a[3]);
  const O = r.notes.filter(n => n[0] !== 'lead');
  if (!L.length) return { notes: 0 };
  let land = 0, landN = 0, ook = 0, clash = 0;
  for (const n of L) {
    const s = Math.round(n[1]) % 128, e = r.trk[s];
    if (!sc.has(pc(n[3]))) ook++;
    if (s % 4 === 0 || n[2] >= 3) {
      landN++;
      if (e && (e[0].includes(pc(n[3])) || e[1].includes(pc(n[3])))) land++;
    }
    const a = n[1], b = n[1] + Math.max(n[2], 0.5);
    if (O.some(o => o[1] < b && o[1] + Math.max(o[2], 0.5) > a && Math.abs(o[3] - n[3]) <= 13 && Math.abs(o[3] - n[3]) % 12 === 1)) clash++;
  }
  /* the line: one note per onset (the top) */
  const line = [];
  for (const n of L) if (!line.length || Math.abs(line[line.length - 1][1] - n[1]) > 0.3) line.push(n);
  let moves = 0, leaps = 0;
  const iv = [];
  for (let k = 1; k < line.length; k++) {
    const dlt = line[k][3] - line[k - 1][3];
    iv.push(dlt);
    if (dlt === 0) continue;
    moves++;
    if (Math.abs(dlt) >= 5) leaps++;
  }
  const shapes = {};
  for (let k = 1; k < iv.length; k++) {
    const key = iv[k - 1] + ',' + iv[k];
    shapes[key] = (shapes[key] || 0) + 1;
  }
  const win = Math.max(0, iv.length - 1);
  const rep = Object.values(shapes).filter(c => c > 1).reduce((a, c) => a + c, 0);
  const bars = new Set(line.map(n => Math.floor(n[1] / 16)));
  return {
    notes: line.length,
    land: landN ? land / landN : null,
    ook: ook / L.length,
    clash: clash / L.length,
    leap: moves ? leaps / moves : null,
    motif: win ? rep / win : null,
    rest: 8 - bars.size
  };
}

const out = { seed: SEED, worlds: {}, rows: [] };
const cardRange = (arg('cards') || '').split('-').map(Number);
for (const w of WORLDS_ARG) {
  const app = await loadWholeApp();
  const meta = JSON.parse(evalIn(app, SETUP(w, SEED)));
  out.worlds[w] = meta.progs;
  const cards = meta.cards.filter(c => !c.del && (cardRange.length < 2 || (c.i >= cardRange[0] && c.i <= cardRange[1])));
  out.cards = meta.cards;
  for (const c of cards)
    for (const scale of ['aeolian', 'dorian', 'phrygian', 'harmonic', 'mixolydian', 'ionian'])
      for (const p of meta.progs) {
        const raw = evalIn(app, PLAY(c.i, scale, p.n));
        if (raw === 'null') continue;
        const r = JSON.parse(raw);
        out.rows.push({ w, card: c.i, scale, prog: p.n, borrowed: p.borrowed, err: r.err, ...score(r) });
      }
  process.stderr.write(`${w}: ${cards.length} cards x 6 scales x ${meta.progs.length} progressions, ${out.rows.length} plans so far\n`);
}
fs.writeSync(1, JSON.stringify(out));
process.exit(0);
