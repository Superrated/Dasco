/* ---------- v0.217 BACKUP ALL / RESTORE: one zip with every groove, card, rating, loop and vocal you saved ----------
   The zip holds backup.json (grooves, cards, ratings, the info of each loop and vocal), loops/*.wav, vocals/*.wav and CREDITS.txt.
   RESTORE adds what is in a backup zip; things you already have (same name) are kept as they are. */
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRC_T[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
/* a plain (stored, not compressed) zip: audio does not shrink much anyway, and it opens everywhere */
function makeZip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;const d=new Date(),dt=((d.getFullYear()-1980)<<25)|((d.getMonth()+1)<<21)|(d.getDate()<<16)|(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
  files.forEach(f=>{const nm=enc.encode(f.name),data=f.data,crc=crc32(data),h=new DataView(new ArrayBuffer(30));
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint32(10,dt,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
   parts.push(new Uint8Array(h.buffer),nm,data);const c=new DataView(new ArrayBuffer(46));
   c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint32(12,dt,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
   cen.push(new Uint8Array(c.buffer),nm);off+=30+nm.length+data.length});
  const cs=cen.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)],{type:'application/zip'})}
function readZip(buf){const v=new DataView(buf),u=new Uint8Array(buf),dec=new TextDecoder(),out={};let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('not a zip');
  let p=v.getUint32(e+16,true);const n=v.getUint16(e+10,true);for(let i=0;i<n;i++){const meth=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl));
   const lnl=v.getUint16(lo+26,true),lxl=v.getUint16(lo+28,true),ds=lo+30+lnl+lxl;if(meth===0)out[name]=u.subarray(ds,ds+size);p+=46+nl+xl+cl}return out}
const safeName=s=>String(s||'untitled').replace(/[^a-z0-9 _.-]+/gi,'').trim().slice(0,40)||'untitled';
const toI16=a=>{const o=new Int16Array(a.length);for(let i=0;i<a.length;i++)o[i]=Math.max(-32768,Math.min(32767,Math.round(a[i]*32767)));return o};
async function backupAll(){try{toast('Packing your backup...');const all=await loopAll(),files=[],used=new Set(),uniq=(dir,n)=>{let f=dir+'/'+safeName(n),k=2,g=f;while(used.has(g+'.wav'))g=f+' '+k++;used.add(g+'.wav');return g+'.wav'};
  const meta={app:'Disco Dasco',version:VERSION,date:new Date().toISOString(),grooves:crateList(),cards:{hooks:JSON.parse(localStorage.getItem(MINE_KEY)||'[]'),more:JSON.parse(localStorage.getItem(MINE2_KEY)||'{}')},ratings:rateLoad(),loops:[],vocals:[]},credits=[];
  for(const v of all){const isV=v.kind==='vox',file=uniq(isV?'vocals':'loops',v.name),wav=new Uint8Array(await makeWav([toI16(v.L)],[toI16(v.R||v.L)],v.sr).arrayBuffer());files.push({name:file,data:wav});
   const m={file,name:v.name,bpm:v.bpm,kroot:v.kroot,title:v.title,src:v.src,from:v.from,credit:v.credit||null,at:v.at||v.id};(isV?meta.vocals:meta.loops).push(m);
   if(v.credit&&!v.credit.file)credits.push(v.name+': '+creditFull(v.credit))}
  const enc=new TextEncoder();files.unshift({name:'backup.json',data:enc.encode(JSON.stringify(meta))});
  files.push({name:'CREDITS.txt',data:enc.encode('Disco Dasco backup, '+new Date().toLocaleString()+'\n\nSamples from records, with their artists and licences:\n\n'+(credits.length?credits.join('\n'):'(none)')+'\n')});
  const stamp=new Date().toISOString().slice(0,10),name='disco-dasco-backup-'+stamp+'.zip';await saveFile(makeZip(files),name);
  sgtSay('Backup saved: '+name+'. '+meta.grooves.length+' grooves, '+(meta.cards.hooks.filter(h=>!h.del).length+Object.values(meta.cards.more).reduce((a,x)=>a+(x||[]).length,0))+' cards, '+meta.loops.length+' loops, '+meta.vocals.length+' vocals.')}
 catch(e){toast(e&&e.code==='declined'?'Not saved':'Could not make the backup here')}}
function restoreAll(after){const f=el('input');f.type='file';f.accept='.zip,application/zip';f.addEventListener('change',async()=>{const file=f.files&&f.files[0];if(!file)return;ensureAudio();
  try{const Z=readZip(await file.arrayBuffer()),meta=JSON.parse(new TextDecoder().decode(Z['backup.json']));let n=0;
   const G=crateList();(meta.grooves||[]).forEach(g=>{if(!G.some(x=>x.name===g.name)){G.push(g);n++}});try{localStorage.setItem(CRATE_KEY,JSON.stringify(G.slice(0,80)))}catch(e){}
   (meta.cards&&meta.cards.hooks||[]).forEach(H=>{if(!H.del&&!HOOK_LIB.some(x=>x.own&&x.n===H.n)){H.own=1;HOOK_LIB.push(H);n++}});mineStore();
   Object.keys((meta.cards&&meta.cards.more)||{}).forEach(p=>(meta.cards.more[p]||[]).forEach(O=>{MINE2[p]=MINE2[p]||[];if(!MINE2[p].some(x=>x.n===O.n)){MINE2[p].push(O);n++}}));mine2Store();
   const R=rateLoad();Object.entries(meta.ratings||{}).forEach(([k,v])=>{if(R[k]==null)R[k]=v});rateSave(R);
   const have=(await loopAll()).map(v=>(v.kind||'')+v.name),db=await smpDB();
   for(const [list,kind] of [[meta.loops||[],''],[meta.vocals||[],'vox']]){for(const m of list){if(have.includes(kind+m.name)||!Z[m.file])continue;const ab=Z[m.file].slice().buffer,au=await ctx.decodeAudioData(ab),L=au.getChannelData(0).slice(),R2=(au.numberOfChannels>1?au.getChannelData(1):au.getChannelData(0)).slice();
     const v={name:m.name,L,R:R2,sr:au.sampleRate,bpm:m.bpm,kroot:m.kroot,title:m.title,src:m.src,from:m.from,credit:m.credit,cL:L,cR:R2,at:Date.now()+n,...(kind?{kind}:{})};
     await new Promise(res=>{const t=db.transaction('crate','readwrite');t.objectStore('crate').put(v,v.at);t.oncomplete=res;t.onerror=res});n++}}
   try{refreshLoops()}catch(e){}sgtSay('Restored '+n+' things from '+file.name+'. What you already had stayed as it was.');after&&after()}
  catch(e){sgtSay('That file is not a Disco Dasco backup (or it is damaged).')}});f.click()}
