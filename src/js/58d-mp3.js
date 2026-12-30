/* ---------- MP3 (2026-12-24, Wim: "Ok, 320kbps") ----------
   A small file of the finished mix next to the WAV, to send a song by phone. LAME (vendor/lame, LGPL, its own file)
   runs in a worker, so the screen stays free; it is only fetched when an MP3 is made. The WAV is read in pieces,
   brought from 24 to 16 bits with a little noise (dither), and written at a constant 320 kbps with a title, tempo and key. */
const MP3_KBPS = 320;
function mp3Tag(title, bpm, key) {
  const enc = new TextEncoder(),
    fr = (id, s) => {
      const t = enc.encode(s),
        o = new Uint8Array(11 + t.length);
      o.set(enc.encode(id));
      new DataView(o.buffer).setUint32(4, t.length + 1);
      o[10] = 3; /* UTF-8 */
      for (let i = 0; i < t.length; i++) o[11 + i] = t[i];
      return o;
    },
    F = [fr('TIT2', title), fr('TBPM', String(Math.round(bpm))), fr('TKEY', key)],
    n = F.reduce((a, x) => a + x.length, 0),
    h = new Uint8Array(10 + n);
  h.set([0x49, 0x44, 0x33, 4, 0, 0, (n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127]);
  let o = 10;
  F.forEach(x => {
    if (x.length - 10 > 127) return; /* v2.4 sizes are 7 bits a byte; ours are all short */
    h.set(x, o);
    o += x.length;
  });
  return h;
}
/* the worker's whole program: WAV blob in, MP3 pieces out */
const MP3_WORKER = `onmessage=async e=>{try{importScripts(e.data.lame);const b=e.data.blob,h=new DataView(await b.slice(0,4096).arrayBuffer());
let o=12,ch=2,sr=48000,bits=24,at=0,len=0;while(o+8<=h.byteLength){const id=h.getUint32(o),sz=h.getUint32(o+4,true);
if(id===0x666d7420){ch=h.getUint16(o+10,true);sr=h.getUint32(o+12,true);bits=h.getUint16(o+22,true)}
if(id===0x64617461){at=o+8;len=Math.min(sz,b.size-at);break}o+=8+sz+(sz&1)}
if(!at||bits!==24&&bits!==16)throw new Error('not a WAV this can read');
const fb=ch*bits/8,N=Math.floor(len/fb),E=new lamejs.Mp3Encoder(2,sr,e.data.kbps),out=[],P=1152*200;
for(let i=0;i<N;i+=P){const n=Math.min(P,N-i),v=new DataView(await b.slice(at+i*fb,at+(i+n)*fb).arrayBuffer()),L=new Int16Array(n),R=new Int16Array(n);
const rd=bits===24?p=>{const x=(v.getInt8(p+2)<<16|v.getUint8(p+1)<<8|v.getUint8(p))/256+Math.random()-Math.random();return Math.max(-32768,Math.min(32767,Math.round(x)))}:p=>v.getInt16(p,true),w=bits/8;
for(let k=0;k<n;k++){L[k]=rd(k*fb);R[k]=ch>1?rd(k*fb+w):L[k]}
const m=E.encodeBuffer(L,R);if(m.length)out.push(m);postMessage({p:(i+n)/N})}
const m=E.flush();if(m.length)out.push(m);postMessage({mp3:new Blob(out,{type:'audio/mpeg'})})}catch(x){postMessage({err:String(x&&x.message||x)})}}`;
/* the MP3 of a WAV blob; onP gets 0..1 while it works. Rejects when the encoder cannot be fetched (offline, first time) */
function mp3Of(wav, onP, title) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(new Blob([MP3_WORKER], { type: 'application/javascript' }));
    let w;
    const end = () => {
      if (w) w.terminate();
      URL.revokeObjectURL(u);
    };
    try {
      w = new Worker(u);
    } catch (e) {
      end();
      no(e);
      return;
    }
    mp3Of.stop = () => {
      end();
      no(new Error('stopped'));
    };
    w.onerror = e => {
      end();
      no(new Error(e.message || 'worker'));
    };
    w.onmessage = e => {
      const d = e.data;
      if (d.p != null) onP && onP(d.p);
      else {
        end();
        if (d.mp3) ok(new Blob([mp3Tag(title || 'Groove', S.bpm, nn(S.key) + (/^(ionian|mixolydian)$/.test(S.scale) ? '' : 'm')), d.mp3], { type: 'audio/mpeg' }));
        else no(new Error(d.err || 'mp3'));
      }
    };
    w.postMessage({ blob: wav, kbps: MP3_KBPS, lame: new URL('vendor/lame/lame.min.js', location.href).href });
  });
}
/* the MP3 row on YOUR EXPORT: it starts by itself when the sheet opens, because a phone only lets a tap share a file that is ready */
function mp3Row(wav, fname, share, say) {
  const r = el('div', 'brow mp3row'),
    sv = btn('SAVE MP3', async () => {
      try {
        await saveFile(mp3, fname);
        say('Saved ' + fname);
      } catch (e) {
        say(e && e.code === 'declined' ? 'Not saved.' : 'Could not save here.');
      }
    }),
    can = canShareFile('a.mp3', 'audio/mpeg'),
    sh = btn('MAKING THE MP3...', () => share(mp3, fname));
  let mp3 = null;
  sv.disabled = sh.disabled = true;
  r.append(sh, sv);
  mp3Of(
    wav,
    p => {
      if (!r.isConnected && p > 0.02) mp3Of.stop();
      else sh.textContent = 'MAKING THE MP3 ' + Math.round(p * 100) + '%';
    },
    fname.replace(/\.mp3$/, '')
  )
    .then(b => {
      mp3 = b;
      sv.disabled = false;
      sh.disabled = !can;
      sh.textContent = (can ? 'SHARE MP3 · ' : 'THE MP3 IS READY · ') + (b.size / 1048576).toFixed(1) + ' MB';
    })
    .catch(e => {
      quiet(e);
      sh.textContent = navigator.onLine === false ? 'MP3: GO ONLINE ONCE' : 'NO MP3 HERE';
    });
  return r;
}
