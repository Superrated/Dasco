import sys;sys.path.insert(0,'/home/claude/dasco/tools/ui-walk')
from serve import *
import base64,json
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
 S.grit=0.85;S.pgrit={lead:0.8,hstr:0.6,bass:0.55,keys:0.42,chank:0.6,drums:0.45};S.pump=R.pump;S.swing=0.56;S.swingSet=true;S.pumpSet=true;PL.forEach(q=>dropCache(q));applyScale();applySounds();refreshB&&refreshB();
 S.walk.step=WALK.length-1;S.mode='walk';
 await kitLoadWait();
 let last=null;const iv=setInterval(()=>{if(MREC)last=MREC},5);
 /* the synth in the guitar's seat */
 const CH0=chankHit;{const p=S.players.chank.pat.slice();for(let b=0;b<p.length/16;b++){let n=0;for(let i=0;i<16;i++){const k=i%4!==0&&i%2===0||i===3||i===11;if(p[b*16+i]&&(!k||n>=4))p[b*16+i]=null;else if(p[b*16+i])n++}}S.players.chank.pat=p}
 chankHit=(t,notes,kind,up,vel)=>{if(kind==='g'||t<ctx.currentTime)return;let N=notes.slice().map(m=>{while(m<57)m+=12;while(m>76)m-=12;return m});N=[...new Set(N)].slice(0,3);MT('chank',t,N,0.12,0.7);
  const lp=BQ('lowpass',5200,3.2),g=G(0),pk=0.075*Math.min(1.1,vel??0.9);lp.frequency.setValueAtTime(5200,t);lp.frequency.exponentialRampToValueAtTime(520,t+0.13);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+0.003);g.gain.setTargetAtTime(0,t+0.05,0.05);lp.connect(g).connect(M.chank);
  N.forEach(m=>[-7,7].forEach(c=>{const o=osc('sawtooth',mtof(m),t);o.detune.value=c;o.connect(lp);o.start(t);o.stop(t+0.5)}))};
 
 setGrit();PL.forEach(q=>setDrive(q));if(M.drumPar)M.drumPar.gain.value=0.62;
 const PB=PLAY.bass,PLd=PLAY.lead,S1=synAnswer;PLAY.bass=()=>{};PLAY.lead=()=>{};synAnswer=()=>{};
 {const p=S.players.keys.pat.slice();for(let b=0;b<p.length/16;b++){const h=[];for(let i=0;i<16;i++)if(p[b*16+i])h.push(i);const a=h.find(i=>i>=2)??h[0],z=h.find(i=>i>=a+5);h.forEach(i=>{if(i!==a&&i!==z)p[b*16+i]=null})}S.players.keys.pat=p}
 const SS=schedStep,DP=S.players.drums.pat.slice(),mus=['keys','hstr','chank','lead'];
 schedStep=t=>{const st=S.vstep,b=((Math.floor(st/16)-4)%8+8)%8,s0=st%16,d=sd();
  if(ctx&&M.lpf){if(s0===0)mus.forEach(q=>{const f=M.lpf[q].frequency,top=lpfChan(q),lo=q==='lead'?900:520;f.cancelScheduledValues(t);
     const at=x=>x>=4?top:Math.min(top,lo*Math.pow(2,x*0.62));f.setValueAtTime(at(b),t);f.exponentialRampToValueAtTime(at(b+(b===3?.999:1))||top,t+16*d)});}
  if(M.drumPar)M.drumPar.gain.value=0.62;
  S.players.drums.pat=(b===3||b===7)&&s0>=8?DP.map(v=>v?{...v,k:0}:v):DP;
  S.players.lead.mute=false;
  
  for(const [q,m,l] of R.riff)if(q===st%64){const dd=l*d*0.94;try{bassVoice(t,m,dd,{v:0.95,len:l});leadNote(t+0.006,m+24,dd,0,{hpass:1,kind:R.snd.lead,nodbl:1,vel:0.95})}catch(e){window.__e=String(e.stack)}}

  /* the slow arp on top: dotted 8ths, restarting every two bars */
  {const w=st%32;if(w%3===0&&w<31){const n=w/3,ci=slotAtS(Math.floor(st/16),s0),r=S.key+CH[ci].off,v=[0,CH[ci].v[0],7,CH[ci].v[2],CH[ci].v[3],CH[ci].v[2],7,CH[ci].v[0]],m0=pcNear(r%12,69);let m=m0+v[n%8];while(m>86)m-=12;
   const lp=BQ('lowpass',b<4?900+b*350:3200,2.2),g=G(0),pk=0.031*(n%4===0?1.15:0.9);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+0.006);g.gain.setTargetAtTime(0,t+0.05,0.16);lp.connect(g).connect(M.hstr);
   const e1=ctx.createDelay(1),eg=G(0.42);e1.delayTime.value=d*3*1.5;g.connect(e1).connect(eg).connect(M.hstr);MT('hstr',t,m,0.2,0.6);
   [['sawtooth',-5],['square',5]].forEach(([w2,c])=>{const o=osc(w2,mtof(m),t);o.detune.value=c;o.connect(lp);o.start(t);o.stop(t+1)})}}
  try{return SS(t)}finally{S.players.drums.pat=DP}};
 const X=await exportFast('devloop');schedStep=SS;PLAY.bass=PB;PLAY.lead=PLd;synAnswer=S1;S.players.lead.mute=false;clearInterval(iv);last=last||MREC;Math.random=N0;chankHit=CH0;
 const u=new Uint8Array(await X.taps[0][1].file('mix.wav').blob.arrayBuffer());let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));
 Object.assign(o,{strN:0,bpm:S.bpm,pack:S.pack,cur:{},snd:[S.kit,S.bassTone,S.keysSound,S.gtrSnd,S.hookTone,S.strSnd],slots:S.slots.map(i=>chordName(i)),mute:Object.fromEntries(PL.map(q=>[q,S.players[q].mute])),side:nnFor(S.key,S.key,S.scale)+S.scale+' pump '+S.pump,ev:last.ev,keys:[],snap:snapshot()});return [btoa(s),JSON.stringify(o)]}"""
RE=[dict(riff=[[0,29,6],[6,32,6],[12,27,4],[16,29,11],[32,37,6],[38,36,6],[44,32,4],[48,34,11],[60,32,4]],kmin=14,kmax=20,seed=4401,key=5,prog='LATE NIGHT',pump=0.62,kit='SP12',drums=['JACK','JERSEY','GARAGE BEAT'],bass=['HOUSE BOUNCE','OFFBEAT HOUSE'],hstr=['TWO STABS','LOFT STAB','STABS IN THE GAPS','CHOPPED'],lead=None,hook=['STRUT STAB','HOUSE PIANO STABS','SAMPLED SOUL','FRESH LINE','ONE NOTE STAB','VOCAL HOOK'],snd=dict(keys='m1piano',hstr='pstr',bass='juno',lead='fatsoft')),
dict(riff=[[2,29,8],[10,27,5],[18,36,7],[26,32,6],[34,34,8],[42,32,5],[50,37,7],[58,36,6]],kmin=14,kmax=20,seed=4401,key=5,prog='LATE NIGHT',pump=0.62,kit='SP12',drums=['JACK','JERSEY','GARAGE BEAT'],bass=['HOUSE BOUNCE','OFFBEAT HOUSE'],hstr=['TWO STABS','LOFT STAB','STABS IN THE GAPS','CHOPPED'],lead=None,hook=['STRUT STAB','HOUSE PIANO STABS','SAMPLED SOUL','FRESH LINE','ONE NOTE STAB','VOCAL HOOK'],snd=dict(keys='m1piano',hstr='pstr',bass='juno',lead='fatsoft'))]
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport={'width':390,'height':844})
  pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
  await pg.goto(URL);await pg.wait_for_timeout(1500);await pg.evaluate("()=>{ensureAudio();TN={i:0,side:0,lineIx:0,cur:null,say:''};window.kitLoadWait=async()=>{kitLoad();for(let i=0;i<100&&!kitGateReady();i++)await new Promise(r=>setTimeout(r,100));kitGateArm=null;if(S.playing)stop()}}")
  print(await pg.evaluate("()=>JSON.stringify([[...new Set(DRUM_ALL.map(t=>t.n))].join(),Object.keys(KIT_DEF||{}).join()])") if False else '')
  for k,R in enumerate(RE):
   r=await pg.evaluate(JS,R);open(f'/tmp/ab/t8b-{k}.wav','wb').write(base64.b64decode(r[0]));open(f'/tmp/ab/look{k+16}.json','w').write(r[1]);print(json.loads(r[1])['got'],await pg.evaluate('()=>window.__e||""'))
  await b.close()
asyncio.run(main())
