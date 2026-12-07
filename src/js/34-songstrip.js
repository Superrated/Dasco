/* ---------- SONG STRIP + PACK SHEET (v1.0) ----------
   SONG STRIP: a full-width row above the block tiles that shows the real order of the song, left to right.
   Two lines: the first half of the song on top, the second half below.
   Each piece is a run of the same block (wider = longer) in the colour of its tile, with its name and how many blocks it lasts.
   The gold piece is playing now. Tap a piece: the song jumps there and plays, and that block is selected for the settings below.
   PACK SHEET: tap the pack name under the block title. Switch packs with the arrows and hear the four moments that decide
   an arrangement (the bass comes in, into the hook, into the break, out of the break). The pack decides; there is nothing to rate. */
const BLK_HUE={intro:'#8d8791',ride:'#3fa7a0',gtrIn:'#3fa7a0',grvA:'#a79be0',grvB:'#a79be0',hook:'#e8743b',break:'#5b8fd6',peak:'#e9b949',outro:'#8d8791'};
const BLK_LONG={intro:'INTRO',ride:'RIDE',gtrIn:'GTR IN',grvA:'A',grvB:'B',hook:'HOOK',break:'BREAK',peak:'PEAK',outro:'OUTRO'},BLK_SHORT={intro:'IN',ride:'R',gtrIn:'G',grvA:'A',grvB:'B',hook:'H',break:'BR',peak:'P',outro:'O'};
/* the song as runs: [{k: block, at: first position, n: how many}] */
function songRuns(){const F=songOrder(),out=[];F.forEach((k,i)=>{const L=out[out.length-1];if(L&&L.k===k)L.n++;else out.push({k,at:i,n:1})});return out}
let _stripKey='';
function songStripDraw(){const box=$('#songStrip');if(!box)return;box.hidden=(S.songView||'arr')!=='arr';if(box.hidden)return;const F=songOrder(),runs=songRuns(),key=F.join(',')+'|'+(S.pack||'');
  /* the tiles: how often each block comes in the song, and the colour that ties it to the strip */
  document.querySelectorAll('#blocks .blk').forEach(b=>{const k=+b.dataset.k,n=F.filter(x=>x===k).length,sm=b.querySelector('small');if(sm)sm.textContent=n?'×'+n:'not in song';b.style.setProperty('--hue',BLK_HUE[BLOCKS[k].id]||'#8d8791');b.classList.toggle('unused',!n)});
  if(key===_stripKey&&box.childElementCount)return songStripTick();_stripKey=key;box.textContent='';
  {const pi=$('#blkInfo');if(pi&&!pi._pk){pi._pk=1;pi.setAttribute('role','button');pi.tabIndex=0;pi.addEventListener('click',()=>packSheet())}}
  /* two lines, each half the song, so every piece is wide enough for its name */
  const half=F.length/2,cut=runs.findIndex(r=>r.at+r.n/2>=half),rows=[el('div','ssrow'),el('div','ssrow')],tot=[0,0];runs.forEach((r,j)=>tot[j<cut?0:1]+=r.n);
  runs.forEach((r,j)=>{const li=j<cut?0:1,row=rows[li];const B=BLOCKS[r.k],x=el('button','ssrun');x.style.flexGrow=r.n;x.style.setProperty('--hue',BLK_HUE[B.id]||'#8d8791');x.dataset.at=r.at;x.dataset.n=r.n;x.dataset.k=r.k;
    x.title=B.name+' × '+r.n;x.setAttribute('aria-label',B.name+', '+r.n+(r.n>1?' blocks':' block'));const W=Math.max(200,box.clientWidth||340),px=r.n/tot[li]*W,lg=BLK_LONG[B.id],sh=BLK_SHORT[B.id],lab=px>=lg.length*6.8+8?lg:px>=sh.length*7+4?sh:'';x.append(el('i','',lab),el('small','',px>=lab.length*6.8+26?'×'+r.n:''),el('span','ssfill'));
    x.addEventListener('click',()=>{S.selBlk=r.k;songJump(r.at);try{buildBlocks();blkPanel()}catch(e){}});row.append(x)});
  box.append(...rows);songStripTick()}
/* the playhead: which run is on, and how far through it */
function songStripTick(){const box=$('#songStrip');if(!box)return;const on=S.playing&&S.auto&&S.mode==='track',pos=S.songPos||0,pb=clamp((S.ui&&S.ui.pbar)||0,0,7);
  box.querySelectorAll('.ssrun').forEach(x=>{const at=+x.dataset.at,n=+x.dataset.n,now=on&&pos>=at&&pos<at+n;x.classList.toggle('now',now);x.classList.toggle('sel',(S.selBlk??S.blk)===+x.dataset.k);
    x.lastChild.style.width=now?((pos-at+(pb+1)/8)/n*100)+'%':'0'})}
/* play the song from block i (o.fromBar: start inside that block; o.bars: stop again after that many bars) */
let _audT=null;
function songJump(i,o){ensureAudio();const F=songOrder();i=clamp(i,0,F.length-1);clearTimeout(_audT);if(S.playing)stop();S.mode='track';S.auto=true;S.jumpPos=i;S.blk=F[i];S.qBlk=null;
  S.visits={};for(let j=0;j<=i;j++)S.visits[F[j]]=(S.visits[F[j]]||0)+1;
  start();S.plan=blockPlan(F[i],S.visits[F[i]]-1);if(o&&o.fromBar)S.pbar=o.fromBar-1;
  if(o&&o.bars){_audT=setTimeout(()=>{if(S.playing)stop();S.auto=false;try{refresh()}catch(e){}},o.bars*16*sd()*1000+120)}
  try{refresh()}catch(e){}}

/* ---------- the four moments ---------- */
const AUD_MOMENTS=[['bass','THE BASS COMES IN'],['hook','INTO THE HOOK'],['down','INTO THE BREAK'],['up','OUT OF THE BREAK']];
/* where in the song a moment happens: the position of the block BEFORE the change (or -1) */
function audAt(m){const F=songOrder(),has=(k,p)=>packParts(k).includes(p);
  for(let i=0;i<F.length-1;i++){const a=F[i],b=F[i+1];if(a===b)continue;
   if(m==='bass'&&!has(a,'bass')&&has(b,'bass')&&a!==5)return i;if(m==='hook'&&(b===4||b===6)&&a!==5)return i;if(m==='down'&&b===5)return i;if(m==='up'&&a===5)return i}
  /* a pack whose bass plays from bar one (the sequencer packs): its first moment is the beat coming in */
  if(m==='bass')for(let i=0;i<F.length-1;i++)if(F[i]!==F[i+1])return i;return -1}
const audLabel=(m,l)=>m==='bass'&&packParts(songOrder()[0]).includes('bass')?'THE BEAT COMES IN':l;
/* four bars before the change, four bars after it */
function audPlay(m){const i=audAt(m);if(i<0){toast('This pack has no such moment at this song length');return}songJump(i,{fromBar:4,bars:8})}
function packSheet(){sheet(b=>{const pk=curPack()||PACKS[0],i=PACKS.indexOf(pk);if(!curPack())setPack(pk.id);
  const go=d=>{clearTimeout(_audT);if(S.playing)stop();setPack(PACKS[(i+d+PACKS.length)%PACKS.length].id);if(S.plan)try{S.plan=blockPlan(S.blk,0)}catch(e){}saveSoon();try{buildBlocks()}catch(e){}packSheet()};
  const head=el('div','aphead');head.append(btn('‹',()=>go(-1)),el('h2','',pk.n),btn('›',()=>go(1)));
  b.append(head,el('p','',pk.d.charAt(0).toUpperCase()+pk.d.slice(1)+'. Pack '+(i+1)+' of '+PACKS.length+'. The pack decides how your song moves. Hear its four big moments:'));
  const g=el('div','apgrid');AUD_MOMENTS.forEach(([m,l])=>{const play=btn('▶ '+audLabel(m,l),()=>audPlay(m),'gold apmom');if(audAt(m)<0)play.disabled=true;g.append(play)});
  b.append(g,row(btn('▶ PLAY THE SONG',()=>{closeSheet();songJump(0)}),btn('CLOSE',()=>{clearTimeout(_audT);if(S.playing)stop();closeSheet()})))})}
