/* ---------- drum machines: TR-808, TR-909, TR-707/727 ----------
   Each kit is rendered once into one-shot buffers (tuned parts follow the key).
   808: fully analogue recipes. 909: analogue drums, 6-bit cymbals. 707/727: 8-bit samples, gated room. */
const pcNear=(pc,target)=>target+((((pc-target)%12)+18)%12)-6;
const kitName=()=>S.kit||ERA[S.era].kit;
const DSP={
  lp(a,f){const sr=ctx.sampleRate,k=1-Math.exp(-2*Math.PI*f/sr);let y=0;for(let i=0;i<a.length;i++){y+=k*(a[i]-y);a[i]=y}return a},
  hp(a,f){const sr=ctx.sampleRate,k=1-Math.exp(-2*Math.PI*f/sr);let y=0;for(let i=0;i<a.length;i++){y+=k*(a[i]-y);a[i]-=y}return a},
  bp(a,f,q){const sr=ctx.sampleRate,w=2*Math.PI*f/sr,al=Math.sin(w)/(2*q),b0=al,b2=-al,a0=1+al,a1=-2*Math.cos(w),a2=1-al;let x1=0,x2=0,y1=0,y2=0;
    for(let i=0;i<a.length;i++){const x=a[i],y=(b0*x+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x;y2=y1;y1=y;a[i]=y}return a},
  crush(a,bits,hold){const q=Math.pow(2,bits-1);let h=0;for(let i=0;i<a.length;i++){if(i%hold===0)h=Math.round(a[i]*q)/q;a[i]=h}return a},
  norm(a,pk){let m=0;for(const x of a)m=Math.max(m,Math.abs(x));if(m>0)for(let i=0;i<a.length;i++)a[i]*=pk/m;return a},
  sat(a,d){const n=Math.tanh(d);for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*d)/n;return a},
  noise(n){const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;return a},
  metal(n,freqs){const sr=ctx.sampleRate,a=new Float32Array(n),ph=freqs.map(()=>Math.random());for(let i=0;i<n;i++){let x=0;for(let k=0;k<freqs.length;k++){ph[k]+=freqs[k]/sr;if(ph[k]>=1)ph[k]-=1;x+=ph[k]<.5?1:-1}a[i]=x/freqs.length}return a},
  env(a,fn){const sr=ctx.sampleRate;for(let i=0;i<a.length;i++)a[i]*=fn(i/sr);return a},
  tone(n,f0,f1,tau,shape){const sr=ctx.sampleRate,a=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,f=f1+(f0-f1)*Math.exp(-t/tau);ph+=f/sr;a[i]=shape==='tri'?(4*Math.abs((ph%1)-.5)-1):Math.sin(2*Math.PI*ph)}return a},
  mix(...ps){const n=Math.max(...ps.map(p=>p[0].length)),a=new Float32Array(n);for(const[p,g]of ps)for(let i=0;i<p.length;i++)a[i]+=p[i]*g;return a},
  gate(a,len,room){const sr=ctx.sampleRate,n=a.length,out=new Float32Array(n),N=Math.floor(sr*len);const r=DSP.lp(DSP.noise(n),3500);
    let e=0;for(let i=0;i<n;i++){e=Math.max(Math.abs(a[i]),e*.9996);out[i]=a[i]+(i<N?r[i]*e*room:0)}return out}
};
const CYM808=[205.3,304.4,369.6,522.7,540,800];
/* more machines, as recipes: k kick [start pitch, end pitch, sweep time, decay] (x the key's root), s snare tone [start Hz, end Hz, decay, level],
   sn snare noise decay, c clap [band Hz, tail], h hats [metal ratio, closed decay, open decay, metal vs noise, high-pass], room gated room, bits sample crunch */
const KITX={
 /* v0.178: kick, snare and hats from the Plaits drum models (41-plaits.js); claps, toms and the rest stay Disco Dasco's */
 /* v1.1 ITALO: an 808-style kick, a noisy synth snare and synthetic toms with a big pitch sweep */
 'ITALO':{k:[2.8,1.05,.012,.14],ksat:1.2,s:[190,160,.04,.5],sn:.34,sl:8500,sh:1300,c:[1150,.16],h:[2.0,.012,.12,.6,8000],t:[1.95,.32]},
 'P808':{k:[2.6,1.05,.012,.11],s:[250,200,.04,.5],sn:.09,sh:1800,c:[1200,.14],h:[2.2,.012,.11,.75,8000],pl:{k:{tone:.55,decay:.52,afm:.6,sfm:.3,len:.6},s:{hz:185,tone:.4,decay:.45,snappy:.6,len:.35},h:{hz:400,tone:.72,chd:.26,ohd:.62,noise:.15}}},
 'PDISCO':{k:[3.2,1.1,.015,.16],s:[200,180,.05,.6],sn:.16,sl:7000,sh:900,c:[1100,.18],h:[1.5,.03,.3,.3,6000],pl:{k:{tone:.42,decay:.4,afm:.75,sfm:.15,len:.4},s:{hz:215,tone:.8,decay:.55,snappy:.5,len:.4},h:{hz:470,tone:.82,chd:.2,ohd:.55,noise:.3}}},
 '606':{k:[2.6,1.05,.012,.11],kn:.15,s:[250,200,.04,.5],sn:.09,sh:1800,c:[1200,.12],h:[2.2,.012,.11,.75,8000]},
 'CR78':{k:[1.6,1,.01,.09],kn:.05,s:[330,300,.03,.4],sn:.05,sl:9000,sh:3000,c:[1300,.08],h:[2.6,.008,.09,.5,9000],t:[1.1,.12]},
 'LINN':{k:[3.2,1.1,.015,.16],kn:.3,ksat:1.3,s:[200,180,.05,.6],sn:.16,sl:7000,sh:900,c:[1100,.18],h:[1.5,.03,.3,.3,6000],bits:10,cg:.2},
 'DMX':{k:[3.6,1.15,.012,.18],ksat:1.6,s:[180,160,.06,.6],sn:.14,sh:700,sl:6000,c:[1000,.2],h:[1.4,.025,.25,.3,6000],bits:8,cg:.18},
 'LIVE':{k:[2.1,1.15,.018,.12],kn:.45,kc:2500,s:[200,175,.05,.45],sn:.17,sh:400,sl:5500,snm:.8,c:[1100,.16],h:[1.2,.02,.35,.15,5000],room:.18,roomLen:.18,t:[1.08,.15]},
 'ROOM':{k:[2.1,1.15,.018,.14],kn:.4,kc:2500,s:[200,175,.06,.45],sn:.2,sh:400,sl:5000,snm:.8,c:[1100,.2],h:[1.2,.02,.4,.15,5000],room:.45,roomLen:.35,t:[1.15,.28]},
 'SP12':{k:[3,1.08,.015,.2],ksat:1.8,s:[210,180,.05,.6],sn:.12,c:[1150,.16],h:[1.6,.02,.2,.35,6000],bits:12},
 /* contemporary */
 NUDISCO:{k:[3.4,1,.012,.11],kn:.35,ksat:1.8,s:[200,170,.06,.5],sn:.14,sl:9000,sh:1500,c:[1300,.2],h:[1.8,.025,.22,.4,7500]},
 FRENCH:{k:[3,1.05,.02,.085],kn:.3,ksat:2.6,s:[190,165,.06,.55],sn:.13,sl:6500,sh:900,snm:.9,c:[1000,.24],h:[1.3,.03,.3,.25,6000],sat:1.8,bits:12},
 LOFI:{k:[2.2,1,.015,.2],kn:.25,ksat:1.5,s:[210,180,.05,.5],sn:.12,sl:5000,sh:700,c:[1100,.17],h:[1.2,.02,.2,.2,5000],room:.2,roomLen:.2,bits:10,hold:3},
 MINIMAL:{k:[4,1.1,.008,.15],kn:.5,ksat:1.4,s:[300,260,.025,.3],sn:.05,sl:9000,sh:2500,c:[1600,.07],h:[2.4,.006,.06,.6,9000],t:[1.2,.1]}};
function renderKit(name){const sr=ctx.sampleRate,N=s=>Math.floor(sr*s),K={},key=S.key;
  const kf=440*Math.pow(2,(pcNear(key,31)-69)/12);
  const tom=(m,dec,sweep)=>{const f=440*Math.pow(2,(m-69)/12);return DSP.norm(DSP.mix([DSP.env(DSP.tone(N(dec*2.5),f*sweep,f,.03),t=>Math.exp(-t/dec)),1],[DSP.env(DSP.lp(DSP.noise(N(.05)),3000),t=>Math.exp(-t/.01)),.25]),.9)};
  const conga=(m,dec)=>{const f=440*Math.pow(2,(m-69)/12);return DSP.norm(DSP.mix([DSP.env(DSP.tone(N(dec*3),f*1.08,f,.01),t=>Math.exp(-t/dec)),1],[DSP.env(DSP.bp(DSP.noise(N(.02)),2200,1.2),t=>Math.exp(-t/.004)),.3]),.9)};
  const cowbell=()=>DSP.norm(DSP.env(DSP.lp(DSP.bp(DSP.metal(N(.5),[540,800]),2640,.7),9000),t=>t<.012?1:.35*Math.exp(-(t-.012)/.11)+.0),.8);
  const shaker=()=>DSP.norm(DSP.env(DSP.hp(DSP.bp(DSP.noise(N(.09)),7800,1.4),5000),t=>Math.min(1,t/.012)*Math.exp(-t/.025)),.7);
  const tamb=bits=>{const a=DSP.norm(DSP.env(DSP.hp(DSP.mix([DSP.metal(N(.25),[3100,4400,5700,7300,8200]),.7],[DSP.noise(N(.25)),.5]),5500),t=>Math.exp(-t/.05)+.4*Math.exp(-Math.max(0,t-.02)/.08)*(t>.02)),.7);return bits?DSP.crush(a,bits,2):a};
  const clap=(bf,tail)=>{const n=DSP.bp(DSP.noise(N(tail+.2)),bf,1.1);return DSP.norm(DSP.env(n,t=>{const b=[0,.011,.021,.031].reduce((s,o)=>s+(t>=o&&t<o+.009?Math.exp(-(t-o)/.003):0),0);return b+(t>=.031?.85*Math.exp(-(t-.031)/tail):0)}),.9)};
  const crash=(bits)=>{const a=DSP.norm(DSP.env(DSP.hp(DSP.mix([DSP.metal(N(1.6),CYM808.map(f=>f*2.1)),.6],[DSP.noise(N(1.6)),.6]),3800),t=>Math.exp(-t/.45)),.75);return bits?DSP.crush(a,bits,2):a};
  const X=KITX[name];if(X){const pad=(a,n)=>{if(a.length>=n)return a;const b=new Float32Array(n);b.set(a);return b};
    const kk=DSP.mix([DSP.env(DSP.tone(N(X.k[3]*5),kf*X.k[0],kf*X.k[1],X.k[2]),t=>Math.exp(-t/X.k[3])),1],[DSP.env(DSP.lp(DSP.noise(N(.008)),X.kc||5000),t=>Math.max(0,1-t/.008)),X.kn||.2]);
    K.kick=DSP.norm(X.ksat?DSP.sat(kk,X.ksat):kk,.95);
    K.snare=DSP.norm(DSP.mix([DSP.env(DSP.tone(N(.3),X.s[0],X.s[1],.02,X.stri?'tri':0),t=>Math.exp(-t/X.s[2])),X.s[3]],[DSP.env(DSP.hp(DSP.lp(DSP.noise(N(.5)),X.sl||8000),X.sh||1200),t=>Math.exp(-t/X.sn)),X.snm||.7]),.9);
    K.clap=clap(X.c[0],X.c[1]);
    K.rim=DSP.norm(DSP.env(DSP.bp(DSP.mix([DSP.tone(N(.05),X.r||1600,X.r||1600,1),.6],[DSP.tone(N(.05),480,480,1),.5]),1500,2),t=>Math.exp(-t/.008)),.8);
    const cym=n=>DSP.hp(DSP.mix([DSP.metal(N(n),CYM808.map(f=>f*X.h[0])),X.h[3]],[DSP.noise(N(n)),1-X.h[3]]),X.h[4]||6500);
    K.ch=DSP.norm(DSP.env(cym(.15),t=>Math.exp(-t/X.h[1])),.6);K.oh=DSP.norm(DSP.env(cym(.9),t=>Math.exp(-t/X.h[2])),.6);
    const tf=X.t||[1.3,.18];K.tomL=tom(pcNear(key,45),tf[1]*1.15,tf[0]);K.tomM=tom(pcNear(key,50),tf[1],tf[0]);K.tomH=tom(pcNear(key,57),tf[1]*.9,tf[0]);
    K.congaL=conga(pcNear(key,55),.16);K.congaH=conga(pcNear(key,62),.12);K.cb=cowbell();K.sh=shaker();K.tb=tamb(0);K.crash=crash(0);
    if(X.room)['kick','snare','clap','tomL','tomM','tomH'].forEach(k=>K[k]=DSP.norm(DSP.gate(pad(K[k],N(.6)),X.roomLen||.25,X.room),.9));
    if(X.cg)K.clap=DSP.norm(DSP.gate(pad(K.clap,N(.5)),X.cg,.55),.9);
    if(X.sat)for(const k in K)K[k]=DSP.norm(DSP.sat(K[k],X.sat),.9);
    if(X.bits)for(const k in K)K[k]=DSP.crush(K[k],X.bits,X.hold||2);
  }else if(name==='808'){
    K.kick=DSP.norm(DSP.sat(DSP.mix([DSP.env(DSP.tone(N(1.4),kf*2.2,kf,.012),t=>Math.exp(-t/.135)),1],[DSP.env(DSP.hp(DSP.noise(N(.004)),3000),t=>1-t/.004),.3]),1.25),.95);
    K.snare=DSP.norm(DSP.mix([DSP.env(DSP.tone(N(.25),190,182,.02),t=>Math.exp(-t/.08)),.55],[DSP.env(DSP.tone(N(.25),335,330,.02),t=>Math.exp(-t/.05)),.4],[DSP.env(DSP.hp(DSP.bp(DSP.noise(N(.3)),6000,.6),1500),t=>Math.exp(-t/.11)),.75]),.9);
    K.clap=clap(1050,.16);
    K.rim=DSP.norm(DSP.env(DSP.bp(DSP.mix([DSP.tone(N(.06),1667,1667,1),.7],[DSP.tone(N(.06),455,455,1),.6]),1700,2),t=>Math.exp(-t/.009)),.8);
    K.ch=DSP.norm(DSP.env(DSP.hp(DSP.bp(DSP.metal(N(.12),CYM808),10000,1),7000),t=>Math.exp(-t/.018)),.6);
    K.oh=DSP.norm(DSP.env(DSP.hp(DSP.bp(DSP.metal(N(.7),CYM808),10000,1),7000),t=>Math.exp(-t/.17)),.6);
    K.tomL=tom(pcNear(key,43),.22,1.08);K.tomM=tom(pcNear(key,48),.2,1.08);K.tomH=tom(pcNear(key,55),.17,1.08);
    K.congaL=conga(pcNear(key,55),.16);K.congaH=conga(pcNear(key,62),.12);
    K.cb=cowbell();K.sh=shaker();K.tb=tamb(0);K.crash=crash(0);
  }else if(name==='909'){
    const body=DSP.env(DSP.tone(N(.8),kf*5.5,kf*1.05,.018),t=>Math.exp(-t/.11));
    K.kick=DSP.norm(DSP.sat(DSP.mix([body,1],[DSP.env(DSP.lp(DSP.noise(N(.006)),7000),t=>1-t/.006),.35],[DSP.env(DSP.tone(N(.01),2200,1200,.002,'tri'),t=>1-t/.01),.25]),1.8),.95);
    K.snare=DSP.norm(DSP.mix([DSP.env(DSP.tone(N(.25),260,185,.02,'tri'),t=>Math.exp(-t/.06)),.6],[DSP.env(DSP.tone(N(.25),440,330,.02,'tri'),t=>Math.exp(-t/.04)),.35],[DSP.env(DSP.hp(DSP.lp(DSP.noise(N(.35)),8000),1200),t=>Math.exp(-t/.15)),.8]),.9);
    K.clap=clap(1250,.22);
    K.rim=DSP.crush(DSP.norm(DSP.env(DSP.mix([DSP.tone(N(.05),500,500,1),.5],[DSP.tone(N(.05),1700,1700,1),.6],[DSP.noise(N(.05)),.15]),t=>Math.exp(-t/.007)),.8),6,2);
    const cym=n=>DSP.hp(DSP.mix([DSP.metal(N(n),CYM808.map(f=>f*1.7)),.7],[DSP.noise(N(n)),.45]),6500);
    K.ch=DSP.crush(DSP.norm(DSP.env(cym(.12),t=>Math.exp(-t/.022)),.6),6,2);
    K.oh=DSP.crush(DSP.norm(DSP.env(cym(.8),t=>Math.exp(-t/.2)),.6),6,2);
    K.tomL=tom(pcNear(key,45),.18,1.6);K.tomM=tom(pcNear(key,50),.16,1.6);K.tomH=tom(pcNear(key,57),.14,1.6);
    K.congaL=conga(pcNear(key,55),.16);K.congaH=conga(pcNear(key,62),.12);
    K.cb=cowbell();K.sh=shaker();K.tb=tamb(6);K.crash=crash(6);
  }else{ /* 707 + 727 */
    const kick=DSP.norm(DSP.sat(DSP.mix([DSP.env(DSP.tone(N(.7),kf*3.2,kf*1.08,.015),t=>Math.exp(-t/.16)),1],[DSP.env(DSP.lp(DSP.noise(N(.01)),6000),t=>1-t/.01),.35]),1.3),.9);
    K.kick=DSP.norm(kick,.95);
    const sn=DSP.norm(DSP.mix([DSP.env(DSP.tone(N(.3),230,190,.015),t=>Math.exp(-t/.05)),.5],[DSP.env(DSP.hp(DSP.noise(N(.3)),1500),t=>Math.exp(-t/.08)),.7]),.9);
    K.snare=DSP.crush(DSP.norm(sn,.9),10,1);
    K.clap=DSP.crush(clap(1150,.14),8,2);
    K.rim=DSP.crush(DSP.norm(DSP.env(DSP.bp(DSP.mix([DSP.tone(N(.05),1600,1600,1),.6],[DSP.tone(N(.05),480,480,1),.5]),1500,2),t=>Math.exp(-t/.008)),.8),8,2);
    const cym=n=>DSP.hp(DSP.mix([DSP.metal(N(n),CYM808.map(f=>f*1.45)),.6],[DSP.noise(N(n)),.5]),6000);
    K.ch=DSP.crush(DSP.norm(DSP.env(cym(.12),t=>Math.exp(-t/.02)),.55),8,2);
    K.oh=DSP.crush(DSP.norm(DSP.env(cym(.6),t=>Math.exp(-t/.14)),.55),8,2);
    K.tomL=DSP.crush(tom(pcNear(key,45),.2,1.25),8,2);K.tomM=DSP.crush(tom(pcNear(key,50),.18,1.25),8,2);K.tomH=DSP.crush(tom(pcNear(key,57),.16,1.25),8,2);
    K.congaL=DSP.crush(conga(pcNear(key,57),.15),8,2);K.congaH=DSP.crush(conga(pcNear(key,64),.11),8,2);
    K.cb=DSP.crush(cowbell(),8,2);K.sh=DSP.crush(shaker(),8,2);K.tb=tamb(8);K.crash=crash(8);
  }
  /* every kit also gets: pedal hat (foot 'chick'), half-open hat, a ride, and a reversed snare */
  if(X&&X.pl)plaitsKit(K,X.pl,sr,kf);
  drumUp(K,name,sr,X);
  {const cut=(a,dec,len)=>{const n=Math.min(a.length,N(len)),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i]*Math.exp(-i/sr/dec);return o};
   K.ph=DSP.norm(DSP.lp(cut(K.ch,.009,.06),5500),.45);K.ho=DSP.norm(cut(K.oh,.075,.35),.6);
   const rf=X&&X.h?X.h[0]:1.5;K.rd=DSP.norm(DSP.mix([DSP.env(DSP.hp(DSP.metal(N(1.4),CYM808.map(f=>f*rf*.62)),2500),t=>Math.exp(-t/.55)),.55],[DSP.env(DSP.bp(DSP.metal(N(.6),[2350,3520]),3000,1.5),t=>Math.exp(-t/.18)),.35],[DSP.env(DSP.hp(DSP.noise(N(1.2)),7000),t=>Math.exp(-t/.3)),.25]),.5);
   const sn=K.snare,rl=Math.min(sn.length,N(.45)),rv=new Float32Array(rl);for(let i=0;i<rl;i++)rv[i]=sn[rl-1-i]*Math.min(1,i/(rl*.15));K.rs=DSP.norm(DSP.hp(rv,600),.7)}
  {const bl=DBAL[name];if(bl)for(const k in bl)if(K[k]){const f=bl[k],o=new Float32Array(K[k].length);for(let i=0;i<o.length;i++)o[i]=K[k][i]*f;K[k]=o}}
  const B={};for(const k in K){const b=ctx.createBuffer(1,K[k].length,sr);b.getChannelData(0).set(K[k]);B[k]=b}return B}
/* drum balance: every kit measured through the real chain (v0.134) and corrected to one mix, relative to the kick:
   snare -4 dB, clap -5, closed hat -13, pedal -17, half-open -10, open -9, ride -12, rim -12, toms -6, crash -12, reverse snare -11.
   The kick itself is levelled across kits so switching kits does not jump in volume. */
const DBAL={"606":{"kick":0.924,"snare":1.222,"clap":1.511,"ch":1.146,"ph":1.057,"ho":1.172,"oh":1.151,"rd":0.734,"rim":0.833,"tomL":0.547,"tomM":0.547,"tomH":0.547,"crash":1.245,"rs":0.785},"707":{"kick":0.916,"snare":1.328,"clap":1.897,"ch":0.616,"ph":0.857,"ho":0.937,"oh":0.938,"rd":0.805,"rim":0.991,"tomL":0.673,"tomM":0.673,"tomH":0.673,"crash":1.125,"rs":0.898},"808":{"kick":1.143,"snare":1.783,"clap":2.312,"ch":2.109,"ph":1.71,"ho":1.905,"oh":2.163,"rd":1.189,"rim":1.387,"tomL":1.023,"tomM":1.023,"tomH":1.023,"crash":1.787,"rs":1.521},"909":{"kick":1.045,"snare":2.163,"clap":2.449,"ch":1.253,"ph":1.0,"ho":1.286,"oh":1.545,"rd":1.254,"rim":1.675,"tomL":0.818,"tomM":0.818,"tomH":0.818,"crash":2.033,"rs":1.479},"CR78":{"kick":0.713,"snare":0.935,"clap":1.234,"ch":0.895,"ph":0.78,"ho":0.776,"oh":0.682,"rd":0.632,"rim":0.629,"tomL":0.492,"tomM":0.492,"tomH":0.492,"crash":0.977,"rs":0.644},"LINN":{"kick":0.853,"snare":1.309,"clap":1.758,"ch":0.662,"ph":0.811,"ho":0.693,"oh":0.895,"rd":0.76,"rim":1.059,"tomL":0.662,"tomM":0.662,"tomH":0.662,"crash":1.137,"rs":1.002},"DMX":{"kick":1.074,"snare":1.23,"clap":2.455,"ch":0.932,"ph":1.021,"ho":1.017,"oh":1.037,"rd":1.169,"rim":1.592,"tomL":0.855,"tomM":0.855,"tomH":0.855,"crash":1.803,"rs":1.153},"LIVE":{"kick":0.918,"snare":0.881,"clap":1.06,"ch":0.526,"ph":0.65,"ho":0.724,"oh":0.703,"rd":0.592,"rim":0.766,"tomL":0.57,"tomM":0.57,"tomH":0.57,"crash":0.998,"rs":0.704},"ROOM":{"kick":1.186,"snare":1.052,"clap":1.167,"ch":0.731,"ph":0.762,"ho":0.857,"oh":0.771,"rd":0.65,"rim":0.82,"tomL":0.611,"tomM":0.611,"tomH":0.611,"crash":1.367,"rs":0.921},"SP12":{"kick":1.054,"snare":1.446,"clap":2.229,"ch":0.908,"ph":1.076,"ho":1.136,"oh":1.016,"rd":1.316,"rim":1.374,"tomL":0.877,"tomM":0.877,"tomH":0.877,"crash":1.75,"rs":1.306},"NUDISCO":{"kick":1.052,"snare":1.714,"clap":2.536,"ch":1.371,"ph":1.574,"ho":1.186,"oh":1.618,"rd":1.257,"rim":1.559,"tomL":0.942,"tomM":0.942,"tomH":0.942,"crash":1.648,"rs":1.33},"FRENCH":{"kick":1.169,"snare":1.336,"clap":2.223,"ch":0.6,"ph":1.282,"ho":1.236,"oh":0.762,"rd":1.397,"rim":1.219,"tomL":0.867,"tomM":0.867,"tomH":0.867,"crash":1.563,"rs":1.707},"LOFI":{"kick":1.089,"snare":1.458,"clap":1.91,"ch":0.755,"ph":0.942,"ho":1.047,"oh":1.023,"rd":0.998,"rim":1.286,"tomL":0.859,"tomM":0.859,"tomH":0.859,"crash":1.734,"rs":1.315},"MINIMAL":{"kick":0.918,"snare":1.596,"clap":1.968,"ch":1.31,"ph":1.074,"ho":1.465,"oh":1.298,"rd":0.851,"rim":1.069,"tomL":0.792,"tomM":0.792,"tomH":0.792,"crash":1.85,"rs":1.104}};
const KITS={};
DBAL.P808={snare:1.7,oh:1.25,ch:.8};DBAL.PDISCO={snare:1.3,oh:1.25,ch:.8};
function kitBy(n){const id=n+'|'+S.key;if(!KITS[id])KITS[id]=renderKit(n);return KITS[id]}
function kit(){const n=kitName(),id=n+'|'+S.key;if(!KITS[id]){for(const k in KITS)if(k.startsWith(n+'|'))delete KITS[k];KITS[id]=renderKit(n)}return KITS[id]}
/* play a drum hit: name, time, velocity, pan (-1..1), bus, room send */
const KITGAIN={'707':1.3,'808':1.15,'909':1,'606':1.1,'CR78':1.2,'LINN':1,'DMX':.95,'LIVE':1.05,'ROOM':1,'SP12':.95,NUDISCO:.95,FRENCH:.85,LOFI:1,MINIMAL:1.1,P808:1,PDISCO:1};
/* round robin: no two hits are identical, like a real machine's analog circuits (tiny pitch and level drift) */
let rr=0;const RR=[[1,1],[1.008,.96],[.994,1.02],[1.004,.97],[.997,1.01]];
function hit(name,t,vel,pan,bus,room){if(MREC&&!hit.inner&&GM_DRUM[name])MT(PERC_GM.has(name)?'perc':'drums',t,GM_DRUM[name],.1,vel);const isP=PERC_V.has(name),b=(isP&&percKit()[name])||kit()[name];if(!b||vel<=0)return;
  const mk=morphKit(isP?'perc':'drums');if(mk&&!hit.inner){const b2=(isP&&percKitBy(mk.snd)[name])||kitBy(isP?kitName():mk.snd)[name];if(b2){hit.inner=1;const keep=KITS;try{const s2=ctx.createBufferSource();s2.buffer=b2;const g2=G(vel*mk.m*(KITGAIN[mk.snd]||1));s2.connect(g2).connect(bus||M.drums);s2.start(t)}finally{hit.inner=0}}vel*=1-mk.m}const s=ctx.createBufferSource();s.buffer=b;const q=RR[rr++%5];if(name!=='kick')s.playbackRate.value=q[0];const g=G(vel*q[1]*(KITGAIN[kitName()]||1));s.connect(g);
  const B=bus||M.drums;let out=g;if(pan&&ctx.createStereoPanner){if(M.panCtx!==ctx){M.panC=new Map();M.panCtx=ctx}const key=pan.toFixed(2)+(room?'r':''),PC=M.panC;let pm=PC.get(B);if(!pm){pm=new Map();PC.set(B,pm)}
   let p=pm.get(key);if(!p){p=ctx.createStereoPanner();p.pan.value=pan;p.connect(B);if(room)p.connect(M.roomSend);pm.set(key,p)}g.connect(p);s.onended=()=>{try{g.disconnect()}catch(e){}};s.start(t);return}
  out.connect(B);if(room)out.connect(M.roomSend);s.start(t)}
/* wrappers used across the app */
/* g: the KICK knob (the pump still follows the kick as written) */function kick(t,vel,g){hit('kick',t,vel*(g==null?1:g),0,M.kickHP);if(vel>.7)pumpAt(t)}
function hat(t,open,vel){MT('drums',t,open?46:42,.1,vel);if(M.oh){try{M.oh.gain.setTargetAtTime(0,t,.006)}catch(e){}M.oh=null}
  const mk=morphKit('drums');if(mk){const s2=ctx.createBufferSource();s2.buffer=kitBy(mk.snd)[open?'oh':'ch'];const g2=G(vel*.8*mk.m);s2.connect(g2).connect(M.hatIn||M.hatBus);s2.start(t);vel*=1-mk.m}
  const b=kit()[open?'oh':'ch'];const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=RR[rr++%5][0];const g=G(vel*.8*(open?.84:1)*(KITGAIN[kitName()]||1));s.connect(g).connect(open&&M.ohIn?M.ohIn:(M.hatIn||M.hatBus));s.start(t);if(open)M.oh=g}
/* pedal hat, half-open hat (it chokes and is choked like the open one), ride, and a reversed snare that swells INTO time t */
function hatX(t,kind,vel){MT('drums',t,kind==='ph'?44:46,.1,vel);if(M.oh){try{M.oh.gain.setTargetAtTime(0,t,.006)}catch(e){}M.oh=null}const b=kit()[kind];if(!b)return;
  const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=RR[rr++%5][0];const g=G(vel*.8*(kind==='ho'?.84:1)*(KITGAIN[kitName()]||1));s.connect(g).connect(M.hatIn||M.hatBus);s.start(t);if(kind==='ho')M.oh=g}
function ride(t,vel){hit('rd',t,vel*.39,.28,M.hatIn||M.hatBus)}
function revSnare(t,vel){const b=kit().rs;if(!b)return;const s=ctx.createBufferSource();s.buffer=b;const g=G(vel*.4*(KITGAIN[kitName()]||1)),st=t-b.duration,now=ctx.currentTime;
  s.connect(g).connect(M.drums);g.connect(M.roomSend);if(st>=now)s.start(st);else s.start(now,Math.min(b.duration-.01,now-st))}
/* v1.1 by ear: some kits had the snare and clap too upfront and too wide. Measured against each kit's own kick: the hot ones come down so the snare sits about 9.5 dB and the clap about 9 dB under the kick;
   the clap's second layer sits closer to the middle (pan 0.3 -> 0.15) and both send a third less to the long plate reverb */
const KIT_BACK={'606':[-1,-2.2],'808':[-1,-2.2],'909':[-2.1,-3.2],LINN:[-1.8,-1.9],LIVE:[-1.8,0],NUDISCO:[-2.1,0],LOFI:[-1.2,0],PDISCO:[-.9,0],'707':[0,-.5],FRENCH:[0,-.6],DMX:[0,-3]/* by ear: the DMX clap sounded good but too upfront */};
const kitBack=i=>{let id='';try{id=sndId('drums')}catch(e){}const k=KIT_BACK[id];return k?Math.pow(10,k[i]/20):1};
function snare(t,vel){vel*=kitBack(0);hit('snare',t,vel*.64,0,M.drums,true);if(M.snSend&&vel>.3){hit.inner=1;try{hit('snare',t,vel*.64*.33,0,M.snSend)}finally{hit.inner=0}}}
/* v0.178 genre doc: a doubled clap a hair after the beat (flam), a little to one side, and the backbeat gets its own big reverb against the dry kick */
function clap(t,vel,pan){vel*=kitBack(1);hit('clap',t,vel*.6,pan||0,M.drums,true);hit.inner=1;try{hit('clap',t+.019,vel*.6*.55,(pan||0)+(Math.random()<.5?.15:-.15),M.drums,true);if(M.snSend)hit('clap',t,vel*.6*.33,0,M.snSend)}finally{hit.inner=0}}
function cowbell(t,vel){hit('cb',t,vel*.45,.5,M.perc)}
function shaker(t,vel,pan){hit('sh',t,vel*.5,pan==null?-.3:pan,M.shk)}
function tamb(t,vel){hit('tb',t,vel*.4,-.5,M.perc)}
function bongo(t,hi,vel){hit(hi?'congaH':'congaL',t,vel*.7,hi?-.85:.85,M.perc)}
function tomHit(t,which,vel){hit(which,t,vel*.75,which==='tomH'?-.35:which==='tomL'?.35:0,M.drums,true)}
function crash(t,vel){hit('crash',t,vel*.36,.1,M.drums)}
function pew(t){const a=mtof(pcNear(S.key,86)),b=mtof(pcNear(S.key,45)),o=osc('triangle',a,t);o.frequency.exponentialRampToValueAtTime(b,t+.36);
  const lp=BQ('lowpass',6000,2),g=G(0);g.gain.setValueAtTime(.24,t);g.gain.setTargetAtTime(0,t+.05,.12);
  o.connect(lp).connect(g);g.connect(M.perc);g.connect(M.echoIn);o.start(t);o.stop(t+.7)}
function riser(t0,t1){const n=noiseSrc(t0,t1-t0+.3),f=BQ('bandpass',300,2.5),g=G(0);f.frequency.setValueAtTime(300,t0);f.frequency.exponentialRampToValueAtTime(7000,t1);
  g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.22,t1);g.gain.setTargetAtTime(0,t1,.03);n.connect(f).connect(g).connect(M.keys)}
function swoopAt(t0,t1,notes){const f=BQ('lowpass',1200,.6),g=G(0);f.frequency.setValueAtTime(1200,t0);f.frequency.exponentialRampToValueAtTime(5000,t1);
  g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.06,t1);g.gain.setTargetAtTime(0,t1+.12,.14);
  notes.forEach(m=>{[-11,0,12].forEach(dt=>{const o=osc('sawtooth',mtof(m)/2,t0);o.detune.value=dt;o.frequency.exponentialRampToValueAtTime(mtof(m),t1);const sg=G(.34);o.connect(sg).connect(f);o.start(t0);o.stop(t1+.9)})});
  f.connect(g).connect(M.ensIn)}
/* string stab with an echo throw: the signpost from the case studies */
function stringStab(t,ci,nn,ec){MT('hstr',t,nn||chordNotes(ci,67),.3,.8);const notes=nn||chordNotes(ci,67,true).slice(1),SP=strP(),HI=strLv('hi');ec=ec??.7;if(SP.stab){SP.stab(t,ci,notes,1.2*HI);if(M.strEcho){M.strEcho.gain.setValueAtTime(ec*.7,t);M.strEcho.gain.setTargetAtTime(0,t+.2,.05)}return}
  /* v1.0 fix: the VA/FM string sounds have no registration; sending the stab without one stopped the whole voice engine. They now play the stab with their own voice */
  if(MI&&SP.pk)miPost({t,ev:'ps',notes,len:.16,kind:SP.pk,vel:1.15*HI});
  else if(MI)miPost({t,ev:'str',notes,a:.003,d:.12,s:.25,r:.22,reg:SP.reg??.62,gain:1.5*HI,len:.16,fall:0});
  else keysNote(t,notes,.16,{stab:1,vel:.09});
  if(M.strEcho){M.strEcho.gain.setValueAtTime(ec,t);M.strEcho.gain.setTargetAtTime(0,t+.2,.05)}}


/* ---------- the disco tambourine: shaken in 16ths, down-strokes heavier than up-strokes ----------
   Each hit: a soft shell knock, a short shake smear (noise), and the jingles (a cluster of metal partials that ring briefly).
   Four takes per stroke, played in turn, so no two hits are the same. */
let TAMBS=null,tambI=0;
function renderTambs(){const sr=ctx.sampleRate,N=s=>Math.floor(sr*s),out={down:[],up:[]};
  for(const kind of ['down','up'])for(let k=0;k<4;k++){const n=N(kind==='down'?.22:.14),a=new Float32Array(n),r=Math.random,heavy=kind==='down';
   const parts=Array.from({length:9},()=>[3200+r()*8800,.4+r()*.6,.05+r()*.07]);const att=Math.floor(sr*(heavy?.006:.012)*(0.8+r()*.4));
   for(let i=0;i<n;i++){const t=i/sr,env=i<att?i/att:1;let x=0;for(const [f,g,d] of parts)x+=Math.sin(2*Math.PI*f*t+g*7)*g*Math.exp(-t/d);
    const nz=(r()*2-1)*Math.exp(-t/(heavy?.035:.02))*.9;const knock=heavy?(r()*2-1)*Math.exp(-t/.008)*.35:0;a[i]=(x*.16+nz*.5+knock)*env}
   let lp=0,hp=0;for(let i=0;i<n;i++){hp=a[i]-lp;lp+=.15*(a[i]-lp);a[i]=hp}
   let pk=0;for(const v of a)pk=Math.max(pk,Math.abs(v));const b=ctx.createBuffer(1,n,sr);b.getChannelData(0).set(a.map(v=>v/pk*.8));out[kind].push(b)}
  return out}
function tamb16(t,vel,up){MT('perc',t,54,.08,vel);if(!TAMBS||TAMBS._ctx!==ctx){TAMBS=renderTambs();TAMBS._ctx=ctx}const b=TAMBS[up?'up':'down'][tambI++%4],s=ctx.createBufferSource(),g=G(vel*.55);s.buffer=b;
  s.playbackRate.value=.97+Math.random()*.06;s.connect(g).connect(mkPanTo(.32,M.perc));if(M.roomSend){const rs=G(vel*.08);g.connect(rs).connect(M.roomSend)}s.start(t)}
const mkPanTo=(v,dest)=>{if(!ctx.createStereoPanner)return dest;const k='tpan'+v;if(!M[k]){const p=ctx.createStereoPanner();p.pan.value=v;p.connect(dest);M[k]=p}return M[k]};
