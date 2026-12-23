import sys;sys.path.insert(0,'/home/claude/dasco/tools/ui-walk')
from serve import *
import base64,json,os
X=os.environ.get('X','')
JS="""async(R)=>{
 let rs=R.seed;const N0=Math.random;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;
 tnResetAB();const o={got:{}};
 newLoop();styleApply(dealStyles()[3]);
 pickKey({p:'key',key:R.key,scale:'aeolian',title:'x',rs:1},true);PL.forEach(q=>dropCache(q));
 const V=VIBES.find(v=>v.n===R.prog);S.slots=V.c.slice();S.chordRate=progRate(V);
 for(let tr=0;tr<14;tr++){if(tr&&!/MISS/.test(JSON.stringify(o.got)))break;S.walk.cur={style:S.walk.cur.style};PL.forEach(q=>dropCache(q));
 for(const q of ['drums','keys','bass','chank','perc','lead','hstr']){S.walk.step=WALK.indexOf(q);let c=null;
   for(let n=0;n<50&&!c;n++){const D=dealPass(q).filter(c=>!c.mine);c=D.find(c=>!R[q]||R[q].some(t=>(c.title||'').toUpperCase().startsWith(t)));if(!R[q])break;S.dealSeen={};}
   const hit=!!c;if(!c)c=dealPass(q).find(c=>!c.mine);applyCard(c);if(q==='keys')for(let n=0;n<80;n++){const P=S.players.keys.pat||[],h=P.slice(0,64).filter(Boolean),L=h.map(e=>e.len||e.l||1);if(h.length>=R.kmin&&h.length<=R.kmax)break;c=dealPass('keys').filter(c=>!c.mine)[n%2]||c;applyCard(c)};o.kh=(S.players.keys.pat||[]).filter(Boolean).length;o.got[q]=(hit?'':'(MISS) ')+c.title}}
 if(R.hook){S.walk.step=WALK.indexOf('lead');for(let n=0;n<200;n++){const c=dealPass('lead').find(c=>!c.mine&&R.hook.some(t=>(c.title||'').toUpperCase().startsWith(t)));S.dealSeen={};if(c){applyCard(c);o.got.lead=c.title;const h=(S.players.lead.pat||[]).slice(0,64).filter(Boolean).length;if(h>=6)break}}}
 S.slots=V.c.slice();S.chordRate=progRate(V);S.half=null;
 if(R.kit){S.kit=R.kit}
 for(const [q,s] of Object.entries(R.snd||{}))setSnd(q,s);
 S.grit=0.15;S.pgrit={lead:0,hstr:0,bass:0.05,keys:0.05,chank:0.05,drums:0.2};S.pump=R.pump;S.swing=0.56;S.swingSet=true;S.pumpSet=true;PL.forEach(q=>dropCache(q));applyScale();applySounds();refreshB&&refreshB();
 S.walk.step=WALK.length-1;S.mode='walk';
 await kitLoadWait();
 let last=null;const iv=setInterval(()=>{if(MREC)last=MREC},5);
 /* the synth in the guitar's seat */
 const CH0=chankHit;{const p=S.players.chank.pat.slice();for(let b=0;b<p.length/16;b++){let n=0;for(let i=0;i<16;i++){const k=i%4!==0&&i%2===0||i===3||i===11;if(p[b*16+i]&&(!k||n>=4))p[b*16+i]=null;else if(p[b*16+i])n++}}S.players.chank.pat=p}
 chankHit=(t,notes,kind,up,vel)=>{if(kind==='g'||t<ctx.currentTime)return;let N=notes.slice().map(m=>{while(m<57)m+=12;while(m>76)m-=12;return m});N=[...new Set(N)].slice(0,3);MT('chank',t,N,0.12,0.7);
  const lp=BQ('lowpass',5200,R.res),g=G(0),pk=0.08*Math.min(1.1,vel??0.9);lp.frequency.setValueAtTime(5200,t);lp.frequency.exponentialRampToValueAtTime(520,t+0.13);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+0.003);g.gain.setTargetAtTime(0,t+0.05,0.05);lp.connect(g).connect(M.chank);
  N.forEach(m=>[-7,7].forEach(c=>{const o=osc('sawtooth',mtof(m),t);o.detune.value=c;o.connect(lp);o.start(t);o.stop(t+0.5)}))};
 
 setGrit();PL.forEach(q=>setDrive(q));if(M.drumPar)M.drumPar.gain.value=0.4;
 const PB=PLAY.bass,PLd=PLAY.lead,S1=synAnswer;PLAY.bass=()=>{};PLAY.lead=()=>{};const PH=PLAY.hstr,PKx=PLAY.keys,PCx=PLAY.chank;PLAY.keys=()=>{};PLAY.chank=()=>{};if(!R.str)PLAY.hstr=()=>{};synAnswer=()=>{};const LN=leadNote;BITE_SND[sndId('bass')]=0;leadNote=(t,m,l,sl,op)=>op&&op.riff?LN(t,m,l,sl,op):undefined;
 {const p=S.players.keys.pat.slice();for(let b=0;b<p.length/16;b++){const h=[];for(let i=0;i<16;i++)if(p[b*16+i])h.push(i);const a=h.find(i=>i>=2)??h[0],z=h.find(i=>i>=a+5);h.forEach(i=>{if(i!==a&&i!==z)p[b*16+i]=null})}S.players.keys.pat=p}
 const hookV=(t,m,len,b)=>{MT('lead',t,m,len,.9);const lp=BQ('lowpass',400,R.res*1.35),l2=BQ('lowpass',600,-2),g=G(0),op=.55+b*.075,top=2100*op;
   lp.frequency.setValueAtTime(340,t);lp.frequency.exponentialRampToValueAtTime(top,t+.07);lp.frequency.setTargetAtTime(620*op+180,t+.09,.24);l2.frequency.setValueAtTime(560,t);l2.frequency.exponentialRampToValueAtTime(top*1.7,t+.08);l2.frequency.setTargetAtTime((620*op+180)*1.9,t+.1,.26);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(R.hg,t+.014);g.gain.setTargetAtTime(R.hg*.72,t+.05,.25);g.gain.setTargetAtTime(0,t+len,.07);lp.connect(l2).connect(g).connect(M.lead);
   [['sawtooth',-9,1,0],['sawtooth',9,1,0],['triangle',0,.8,-12]].forEach(([w,c,q,o2])=>{const o=osc(w,mtof(m+o2),t),a=G(q);o.detune.value=c;o.connect(a).connect(lp);o.start(t);o.stop(t+len+.6)})};
 const SS=schedStep,DP=S.players.drums.pat.slice(),mus=['keys','hstr','chank','lead'];
 const PKK=S.players.keys.pat.slice(),PCC=S.players.chank.pat.slice();
 schedStep=t=>{const st=S.vstep,b=((Math.floor(st/16)-4)%16+16)%16,s0=st%16,d=sd();
  /* 1-4 drums, bass, a low stab / 5-8 the hook / 9-12 the arp and the piano / 13-16 the answer, filters open */
  if(ctx&&M.lpf&&s0===0)mus.forEach(q=>{M.lpf[q].Q.setTargetAtTime(q==='keys'?-2:b<12?R.res*.35:R.res*.2,t,.05);const f=M.lpf[q].frequency,top=lpfChan(q),lo=q==='lead'?750:480;
     const at=x=>Math.min(top,lo*Math.pow(2,Math.min(12.2,x)*(q==='lead'?.36:.3)));f.cancelScheduledValues(t);f.setValueAtTime(at(b),t);f.exponentialRampToValueAtTime(at(b+1),t+16*d)});
  if(M.drumPar)M.drumPar.gain.value=0.34;
  if(R.blp&&M.bassSh.curve){M.bassSh.curve=null;M.bassIn.gain.value*=R.bg;M.lpf.bass.frequency.cancelScheduledValues(0);}
  if(R.blp&&s0%4===0)M.lpf.bass.frequency.setTargetAtTime(R.blp*(1+b*.02),t,.02);
  Object.entries(M.drv).forEach(([q,n])=>{if(q!=='drums'&&n.curve){n.curve=null;M.drvOut[q].gain.value*=1.3}});M.tapeSh.curve=null;if(M.kfx&&M.kfx.sh)M.kfx.sh.curve=null;
  S.players.drums.pat=((b===7||b===11)&&s0>=8)||(b===15&&s0>=12)?DP.map(v=>v?{...v,k:0}:v):DP;
  S.players.keys.pat=b<8?PKK.map(()=>null):PKK;
  {const pos=b*16+s0,ph=pos%64,ans=b>=12;
   const L=ans?R.riffB:R.riff;
   for(const [q,m,l] of L)if(q===ph){const dd=l*d*.94;if(b>=4)hookV(t+.004,m+24,dd,Math.min(7,(b-4)*.7));bassVoice(t,m,Math.min(dd,l*d*.8),{v:.95,len:Math.min(l,4)})}
   for(const [q,m,v] of (ans?R.gB:R.g))if(q===ph)bassVoice(t+.004,m,d*.62,{v,len:1})}
  if(b>=8&&!(b===11&&s0>=8)&&!R.noarp)/* TEST 9: the slow arp, two ways. Dotted 8ths, a four-bar shape with rests and octave leaps, ping-pong echo */
  {const w=st%64,G3=[0,1,2,3,-1,2,4,3, 0,2,3,-1,5,3,2,1, 0,1,2,3,-1,4,5,3, 2,-1,3,4,2,1,0,-1],P2=w%32;
   if(P2%3===0&&P2<31){const n=(w>=32?16:0)+P2/3,ix=G3[n%32],ci=slotAtS(Math.floor(st/16),s0),C=CH[ci],r=pcNear((S.key+C.off)%12,65);
   if(ix>=0){const T=[0,C.v[0],7,C.v[2],12,12+C.v[0]].map(x=>x+r),m=T[ix]+(R.up||0),up=Math.min(1,Math.max(0,(b-7)/8)),acc=n%5===0?1.2:0.92,
     out=G(1),dt=d*3;out.connect(M.hstr);
     const pan=x=>{const p=ctx.createStereoPanner();p.pan.value=x;p.connect(M.hstr);return p};
     [[1,.46,-.75],[2,.3,.75],[3,.2,-.6],[4,.12,.6]].forEach(([k,g0,x])=>{const dl=ctx.createDelay(2),g1=G(g0),lp=BQ('lowpass',2600-k*300,.5);dl.delayTime.value=dt*k;out.connect(dl).connect(lp).connect(g1).connect(pan(x))});
     MT('hstr',t,m,0.2,0.6);
     if(R.arp==='glass'){
       const voice=(mm,pk)=>{const f=mtof(mm),c=osc('sine',f,t),mo=osc('sine',f*3,t),mg=G(0),g=G(0),c2=osc('sine',f*2,t),g2=G(.22);
         mg.gain.setValueAtTime(f*(1.1+up*1.3)*acc,t);mg.gain.setTargetAtTime(f*.05,t,.07);mo.connect(mg).connect(c.frequency);
         g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk*acc,t+.003);g.gain.setTargetAtTime(0,t+.02,.22);c.connect(g);c2.connect(g2).connect(g);g.connect(out);[c,mo,c2].forEach(o=>{o.start(t);o.stop(t+1.6)})};
       voice(m+12,.06);if(b>=4&&n%2===0)voice(m,.03*R.ag);
     }else{
       const voice=(mm,pk,x)=>{const lp=BQ('lowpass',500,R.res*1.35),lp2=BQ('lowpass',4800,.5),g=G(0),top=1100*1.95*Math.pow(2,up*1.7)*acc;
         lp.frequency.setValueAtTime(top,t);lp.frequency.exponentialRampToValueAtTime(700,t+.085);
         g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk*acc*R.pl,t+.002);g.gain.setTargetAtTime(0,t+.012,.05);lp.connect(lp2).connect(g).connect(out);
         [['sawtooth',-8,1],['sawtooth',8,1],['square',0,.5]].forEach(([w2,c,q],k)=>{const o=osc(w2,mtof(mm-(k===2?12:0)),t),a=G(q);o.detune.value=c;if(k<2&&n%4===3)o.frequency.setValueAtTime(mtof(mm-2),t),o.frequency.exponentialRampToValueAtTime(mtof(mm),t+.05);o.connect(a).connect(lp);o.start(t);o.stop(t+1.2)})};
       voice(m,.03*R.ag);if(b>=12&&ix<4)voice(T[ix+2]+(R.up||0),.014*R.ag);
     }}}}
  /* THE PAD: two bars a chord, common tones held (F, C), slow in and out, wide, opening over the 16 bars */
  if(s0===0&&b%2===0&&M.keys){const V=[[41,53,60,63,67,72],[46,53,61,65,68,72]][(b%4)/2],T=32*d,o=G(0),lv=R.pg*[.55,.62,.75,.8,.9,.95,1,1][b/2],op=b/14;
   o.gain.setValueAtTime(0.0001,t);o.gain.linearRampToValueAtTime(lv,t+.9);o.gain.setValueAtTime(lv,t+T-.35);o.gain.linearRampToValueAtTime(0,t+T+1.1);
   const hp=BQ('highpass',130,.6);const dp=BQ('peaking',330,.9);dp.gain.value=-4;o.connect(hp).connect(dp).connect(M.keys);
   {
    const lp=BQ('lowpass',500,1.2),lp2=BQ('lowpass',900,-2),dr=osc('sine',.13,t),dg=G(38),f0=420*Math.pow(2,op*2.1);lp.frequency.setValueAtTime(f0,t);lp.frequency.linearRampToValueAtTime(f0*1.75,t+T*.55);lp.frequency.linearRampToValueAtTime(f0*1.15,t+T+1);[1,1.75,1.15].forEach((k,i)=>i?lp2.frequency.linearRampToValueAtTime(f0*k*1.7,t+[0,T*.55,T+1][i]):lp2.frequency.setValueAtTime(f0*1.7,t));dr.connect(dg);dg.connect(lp.frequency);dr.start(t);dr.stop(t+T+1.3);lp.connect(lp2).connect(o);
    V.forEach((m,i)=>[-11,-4,5,12].forEach((c,j)=>{const x=osc('sawtooth',mtof(m),t),p=ctx.createStereoPanner(),a=G(i===0?.5:.32);p.pan.value=(j%2?1:-1)*(.25+.12*i);x.detune.setValueAtTime(c,t);x.detune.linearRampToValueAtTime(c*(i%2?.4:1.5),t+T);x.connect(a).connect(p).connect(lp);x.start(t);x.stop(t+T+1.3)}));
   }
   if(R.choir&&b>=8){const mid=G(R.choir/R.pg*[.6,.8,1,1][(b-8)/2]);
    /* choir-like: the saws through three vowel bands that move from OOH to AAH as the groove opens, and a breath of noise */
    const F1=[[330,2,1],[760,2.6,.5],[2300,2.5,.06]],F2=[[600,2,1],[1040,2.6,.6],[2400,2.5,.1]];F1.forEach((f,k)=>{const q=BQ('bandpass',f[0],f[1]),g=G(f[2]*(1-op)+F2[k][2]*op),fr=f[0]*(1-op)+F2[k][0]*op;q.frequency.setValueAtTime(fr,t);q.frequency.linearRampToValueAtTime(fr*1.12,t+T);mid.connect(q).connect(g).connect(o)});
    const bd=BQ('lowpass',300,.6),bg=G(.5);mid.connect(bd).connect(bg).connect(o);
    V.forEach((m,i)=>[-9,1,10].forEach((c,j)=>{const x=osc('sawtooth',mtof(m),t),v=osc('sine',4.3+.37*j+.21*i,t),vg=G(7),p=ctx.createStereoPanner(),a=G(.42);p.pan.value=[-.6,.05,.6][j]*(i?1:.3);x.detune.value=c;v.connect(vg).connect(x.detune);x.connect(a).connect(p).connect(mid);x.start(t);v.start(t);x.stop(t+T+1.3);v.stop(t+T+1.3)}));
   }
   V.forEach(m=>MT('keys',t,m,T,.6))}
  try{return SS(t)}finally{S.players.drums.pat=DP;S.players.keys.pat=PKK}};
 if(R.solo)PL.forEach(q=>{S.players[q].mute=q!==R.solo});const X=await exportFast('devloop');schedStep=SS;PLAY.bass=PB;PLAY.lead=PLd;PLAY.hstr=PH;PLAY.keys=PKx;PLAY.chank=PCx;synAnswer=S1;leadNote=LN;mus.forEach(q=>M.lpf[q].Q.value=0.6);S.players.lead.mute=false;clearInterval(iv);last=last||MREC;Math.random=N0;chankHit=CH0;
 const u=new Uint8Array(await X.taps[0][1].file('mix.wav').blob.arrayBuffer());let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));
 Object.assign(o,{strN:0,bpm:S.bpm,pack:S.pack,cur:{},snd:[S.kit,S.bassTone,S.keysSound,S.gtrSnd,S.hookTone,S.strSnd],slots:S.slots.map(i=>chordName(i)),mute:Object.fromEntries(PL.map(q=>[q,S.players[q].mute])),side:nnFor(S.key,S.key,S.scale)+S.scale+' pump '+S.pump,ev:last.ev,keys:[],snap:snapshot()});return [btoa(s),JSON.stringify(o)]}"""
RE=[dict(res=6,hg=0.1,arp='analog',riff=[[0,29,6],[6,32,6],[12,27,4],[16,29,11],[32,37,6],[38,36,6],[44,32,4],[48,34,11],[60,32,4]],kmin=14,kmax=20,seed=4401,key=5,prog='LATE NIGHT',pump=0.62,kit='SP12',drums=['JACK','JERSEY','GARAGE BEAT'],bass=['HOUSE BOUNCE','OFFBEAT HOUSE'],hstr=['TWO STABS','LOFT STAB','STABS IN THE GAPS','CHOPPED'],lead=None,hook=['STRUT STAB','HOUSE PIANO STABS','SAMPLED SOUL','FRESH LINE','ONE NOTE STAB','VOCAL HOOK'],snd=dict(keys='m1piano',hstr='pstr',bass='juno',lead='fatsoft')),
dict(res=12,hg=0.085,arp='analog',riff=[[0,29,6],[6,32,6],[12,27,4],[16,29,11],[32,37,6],[38,36,6],[44,32,4],[48,34,11],[60,32,4]],kmin=14,kmax=20,seed=4401,key=5,prog='LATE NIGHT',pump=0.62,kit='SP12',drums=['JACK','JERSEY','GARAGE BEAT'],bass=['HOUSE BOUNCE','OFFBEAT HOUSE'],hstr=['TWO STABS','LOFT STAB','STABS IN THE GAPS','CHOPPED'],lead=None,hook=['STRUT STAB','HOUSE PIANO STABS','SAMPLED SOUL','FRESH LINE','ONE NOTE STAB','VOCAL HOOK'],snd=dict(keys='m1piano',hstr='pstr',bass='juno',lead='fatsoft'))]
import subprocess
PORT=int(os.environ['PORT']);SV=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'-d','/tmp/ab/site','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
URL=f'http://127.0.0.1:{PORT}/index.html'
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
  for k,R in enumerate([{**RE[0],**json.loads(os.environ['OV'])}]):
   pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page()
   pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
   await pg.goto(URL);await pg.wait_for_timeout(1500);await pg.evaluate("()=>{window.DDB=+'16';ensureAudio();TN={i:0,side:0,lineIx:0,cur:null,say:''};window.kitLoadWait=async()=>{kitLoad();for(let i=0;i<100&&!kitGateReady();i++)await new Promise(r=>setTimeout(r,100));kitGateArm=null;if(S.playing)stop()}}")
   r=await pg.evaluate(JS,R);open(f'/tmp/ab/{os.environ['N']}.wav','wb').write(base64.b64decode(r[0]));open(f'/tmp/ab/lk11{os.environ['N'][3:]}.json','w').write(r[1]);print(json.loads(r[1])['got'],await pg.evaluate('()=>window.__e||""'));await pg.close()
  await b.close()
try: asyncio.run(main())
finally: SV.kill()
