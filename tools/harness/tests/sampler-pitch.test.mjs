/* SAMPLER PITCH (Wim 2026-12-20: "sometimes it does weird things to the pitch when adjusting a sample"). Two causes:
   ADJUST re-measured the key on every nudge (a window 10 ms over can read another key, and the key match moves the loop by
   semitones), and the key match's half-octave wrap flipped the loop an octave when a tempo change crossed it. */
import assert from 'node:assert/strict';
import { loadWholeApp, evalIn } from '../harness.mjs';

const FB=`const FAKEB=(c,len,sr)=>{const ch=Array.from({length:c},()=>new Float32Array(len));return {numberOfChannels:c,length:len,sampleRate:sr,duration:len/sr,getChannelData:i=>ch[i]}};if(!ctx)ctx={createBuffer:FAKEB,currentTime:0};else if(!ctx.createBuffer)ctx.createBuffer=FAKEB;for(const f of ['smpChain','smpStore','refreshWalk','saveSoon','prePlan','start'])try{globalThis[f]=()=>{}}catch(e){}`;
export const files = ['00-core.js'];
export const expose = [];

export function register(t) {
  t.test('adjust_keeps_the_key_while_nudging', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${FB};const sr=44100,len=sr*30,b=ctx.createBuffer(1,len,sr),a=b.getChannelData(0);
          for(let i=0;i<len;i++)a[i]=Math.sin(i*0.05)*0.5;
          let calls=0,keys=[3,7,10,2,5];const keep=keyOfChroma;keyOfChroma=()=>({kr:keys[calls++%keys.length]});
          DIG={buf:b,bpm:120,st:sr*2,kind:'loop',title:'t',kr:null,krSt:null};
          try{digCut();const k0=SMP.kroot,c0=calls;
            DIG.st+=sr*0.01;digCut();DIG.st+=sr*0.5;digCut();DIG.st-=sr*0.01;digCut();
            const kN=SMP.kroot,cN=calls;DIG.st+=sr*10;digCut();
            return JSON.stringify({k0,kN,nudges:cN-c0,far:calls-cN,kFar:SMP.kroot})}finally{keyOfChroma=keep}})()`
      )
    );
    assert.equal(r.nudges, 0, `nudges and a beat move keep the key: ${JSON.stringify(r)}`);
    assert.equal(r.kN, r.k0, `the same key after the nudges: ${JSON.stringify(r)}`);
    assert.equal(r.far, 1, `a cut elsewhere on the record measures again: ${JSON.stringify(r)}`);
  });
  t.test('key_match_does_not_flip_an_octave', async () => {
    const app = await loadWholeApp();
    const r = JSON.parse(
      evalIn(
        app,
        `(()=>{${FB};const sr=44100,mk=sec=>{const b=ctx.createBuffer(1,Math.round(sr*sec),sr);return b};
          S.smpKeep=false;S.smpKey=true;S.keyLift=0;S.bpm=120;S.key=0;S.scale='aeolian';setKn('sample','pitch',0.5);
          const out=[];SMP=null;
          /* the loop's tempo walks across the wrap point: the total shift (tempo + key match) must move smoothly */
          for(let k=0;k<=12;k++){const dur=4*Math.pow(2,(k-6)/72);const L=new Float32Array(Math.round(sr*dur));
            const keepKd=SMP&&SMP._kd;smpSet(L,L,sr,120,6);if(keepKd)SMP._kd=keepKd;
            const tempo=12*Math.log2(SMP.buf.duration/32/(sd()*smpB()));out.push(+(smpSemi()+tempo).toFixed(2))}
          return JSON.stringify(out)})()`
      )
    );
    for (let i = 1; i < r.length; i++) assert.ok(Math.abs(r[i] - r[i - 1]) < 6, `no octave jump between tempo steps: ${r}`);
  });
  t.test('key_match_fits_the_chords', async () => {
    /* FIT TO THE CHORDS (2026-12-21): synthetic loops in a known key and scale (tuned up to 40 cents off, drum hits, a
       passing note) against random grooves: the loop lands where none of its notes clash, and in tune. The full ruler
       is tools/lab/sample_key_ruler.mjs (old way 19-39 %, new 99 %). */
    const { execFileSync } = await import('node:child_process');
    const out = execFileSync('node', ['tools/lab/sample_key_ruler.mjs', '60', '--hard'], { encoding: 'utf8' });
    const m = out.match(/new \(fit to the chords\) right (\d+)/), p = out.match(/pairs (\d+)/), tn = out.match(/mean ([\d.]+) cents/);
    assert.ok(m && p && +m[1] >= 0.9 * +p[1], `the fit lands >= 90 % clash-free: ${out}`);
    assert.ok(tn && +tn[1] < 8, `in tune within 8 cents on average: ${out}`);
  });
}
