/* ---------- always-listening strip ---------- */
const played=[];let liveNote=null;
/* the key grid: every button is a note of your scale. Columns go up the scale (root to root), rows are octaves, highest on top. */
const gridRows=()=>S.sel==='bass'?2:3;
function stripNotes(){const b=S.sel==='bass'?bassBase():leadBase()+5,rows=gridRows(),sc=SCALE,out=[];
  for(let r=0;r<rows;r++)for(let c=0;c<8;c++)out.push(b+sc[c%7]+12*Math.floor(c/7)+12*(rows-1-r));return out}
function buildGrid(){const g=$('#strip');const key=S.sel+S.key+S.scale;if(g.dataset.k===key)return;g.dataset.k=key;g.textContent='';const rows=gridRows();g.style.setProperty('--rows',rows);
  const names=stripNotes();names.forEach((m,i)=>{const c=el('i');c.dataset.i=i;if(i%8===0||i%8===7)c.className='root';c.append(el('small','',nn(m)));g.append(c)})}
function stripDown(i){ensureAudio();const m=stripNotes()[i];if(liveNote&&liveNote.i===i)return;const slide=!!liveNote;stripUp(true);
  const t=ctx.currentTime;const h=S.sel==='bass'?bassNote(t,m,null,{slide}):leadNote(t,m,null,slide);
  liveNote={i,h,rec:null};const a=absNow();if(a!=null){const r={p:S.sel,abs:a,m,end:null};played.push(r);liveNote.rec=r;if(played.length>200)played.shift()}
  [...$('#strip').children].forEach((c,k)=>c.classList.toggle('hit',k===i))}
function stripUp(quiet){if(!liveNote)return;liveNote.h.stop(ctx.currentTime);if(liveNote.rec)liveNote.rec.end=absNow();liveNote=null;if(!quiet)[...$('#strip').children].forEach(c=>c.classList.remove('hit'))}
function keep(){const p=S.sel,a=absNow();if(a==null){toast('Press PLAY, noodle on the strip, then KEEP');return}
  const ev=played.filter(r=>r.p===p&&r.abs>a-32);if(!ev.length){toast('Play something on the strip first');return}
  const pat=Array(32).fill(null);ev.forEach(r=>{const vs=((r.abs+S.voff)%64+64)%64,s=vs%32,len=clamp((r.end==null?r.abs+2:r.end)-r.abs,1,8);
   if(p==='bass')pat[s]={off:r.m-bassRoot(S.slots[Math.floor(vs/16)%4]),len,slide:0};else pat[s]={m:r.m,len,slide:0}});
  const P=S.players[p];P.pat=pat;P.patB=pat;P.kept=true;P.lock=true;toast('Kept. Hold KEEP to give it back to the band');dirty();refresh();saveSoon()}

