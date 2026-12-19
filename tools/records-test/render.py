"""RECORDS THROUGH DASCO (2026-12-19): is the ceiling the notes or the sound?

A Dasco groove's own sounds and mix, played twice: once with its own notes (as dealt), once with the notes of a record's
8-bar section from the PRIVATE corpus (Dascopriv sections/sections8.json). Every part's notes go straight to that part's
voice (bassVoice, keysVoice, chankHit, leadNote with chord following off, hsVoice, kick / snare / clap / hat / ride /
crash), so the record's pitches and timing arrive as written, and the channels, buses, FX and master are Dasco's. The
pitch guards that read Dasco's own chord track (rubGuard, secVoice, the resolution passes, chordFix) are off for the
replay, and nothing else of Dasco's performance plays (no flourishes, echoes, fills, band hits, perc).

    python3 tools/records-test/render.py OUTDIR [plan.json]

plan.json: [{"name": "x", "groove": "f13", "record": "<section id>" or null, "mute": ["perc"]}, ...] (mute: parts the
records cannot fill, so both sides lack them). Writes OUTDIR/<name>.wav (the mix, 8 bars
after a 4-bar lead-in, 48 kHz) and OUTDIR/<name>.json (bpm, notes per part). A PRIVATE listening test: the renders carry
the records' compositions; keep them out of this public repo and out of the app (CLAUDE.md: never copy melodies).
"""
import asyncio, base64, json, os, sys, functools, http.server, socketserver, threading
from playwright.async_api import async_playwright

DASCO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REC = os.environ.get('DASCO_RECORDS', os.path.join(DASCO, '..', 'dascopriv', 'sections', 'sections8.json'))

JS = r'''async(a)=>{let rs=4242;Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;ensureAudio();
 for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
 grooveApply({s:JSON.parse(JSON.stringify(TODAY_GROOVES[a.groove])),name:'records-test'});stop();
 for(const q of (a.mute||[]))S.players[q].mute=true; /* plan 'mute': e.g. perc, which the records' sections do not carry */
 const info={bpm:S.bpm,world:S.world,groove:a.groove,record:a.rec?a.rec.id:null,first:null,parts:{}};
 if(a.rec){
   const by={};for(const n of a.rec.notes){if(!(n[1]>=0&&n[1]<128))continue;const s=Math.floor(n[1]+1e-6);(by[s]=by[s]||[]).push(n);info.parts[n[0]]=(info.parts[n[0]]||0)+1}
   S.follow={lead:'off',hstr:'off',bass:'off',keys:'off',chank:'off'};
   window.rubGuard=(p,t,n)=>n;window.secVoice=(p,t,n)=>n;window.chordFix=m=>m;
   KEYPASS_OLD=HOOKPASS_OLD=STRPASS_OLD=BASSPASS_OLD=GTRPASS_OLD=true;
   window.shapeStepSetup=()=>{};
   window.shapeStepPlay=(x,rest)=>{if(rest)return;const d=x.d;
     /* the captured window starts after a 4-bar lead-in: bar 4 of the render = bar 1 of the record */
     const s=(((x.bar+4)%8)+8)%8*16+x.bs;if(info.first==null)info.first=[x.bar,x.bs,s];
     const L=by[s]||[],at=n=>x.t+(n[1]-s)*d,grp=p=>{const g={};for(const n of L)if(n[0]===p){const k=Math.round((n[1]-s)*100);(g[k]=g[k]||[]).push(n)}return Object.values(g)};
     for(const n of L){const t=at(n),len=Math.max(0.25,n[2])*d,v=0.65+0.35*(n[4]??0.8);
       if(n[0]==='bass')bassVoice(t,n[3],len*0.95,{v});
       else if(n[0]==='lead')leadNote(t,n[3],len*0.95,false,{});
       else if(n[0]==='hstr')hsVoice(t,n[3],len*0.95,0,undefined,false);
       else if(n[0]==='kick')kick(t,v);
       else if(n[0]==='snare'){if(n[3]===39)clap(t,v);else snare(t,v)}
       else if(n[0]==='drums'){const m=n[3];if(m===46)hat(t,true,v*0.8);else if(m===42||m===44)hat(t,false,v*0.8);else if(m===51||m===59||m===53)ride(t,v*0.7);else if(m===49||m===57||m===55||m===52)crash(t,v*0.7)}}
     for(const ch of grp('keys')){const t=at(ch[0]);keysVoice(t,ch.map(n=>n[3]),Math.max(0.25,Math.max(...ch.map(n=>n[2])))*d*0.95,{})}
     for(const ch of grp('chank')){const t=at(ch[0]),l=Math.max(...ch.map(n=>n[2]));chankHit(t,ch.map(n=>n[3]),l>=1.5?'R':'m',0,0.9,Math.max(0.25,l)*d*0.95,{})}
   };
 }
 let cap=null;
 window.exportPack=async(taps,t0,len)=>{info.len=len;MREC=null;
   cap=await Promise.all(taps.map(async([n,t])=>{const u=new Uint8Array(await new Blob(t.chunks).arrayBuffer());let s='';for(let j=0;j<u.length;j+=32768)s+=String.fromCharCode.apply(null,u.subarray(j,j+32768));return [n,btoa(s)]}))};
 await exportFast('loop');return {info,cap}}'''


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=f'{DASCO}/dist')
    h.log_message = lambda *a: None
    s = socketserver.TCPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start()
    return s.server_address[1]


async def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    plan = json.load(open(sys.argv[2]))
    recs = {x['id']: x for x in json.load(open(REC))}
    port = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        for job in plan:
            pg = await (await b.new_context()).new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(2500)
            rec = recs[job['record']] if job.get('record') else None
            try:
                res = await pg.evaluate(JS, {'groove': job['groove'], 'rec': rec, 'mute': job.get('mute', [])})
            except Exception as e:
                print('fail', job['name'], str(e)[:400], flush=True); await pg.close(); continue
            cap = dict(res['cap'] or [])
            mix = cap.get('mix') or (list(cap.values())[0] if cap else None)
            if mix: open(f"{out}/{job['name']}.wav", 'wb').write(base64.b64decode(mix))
            os.makedirs(f"{out}/stems/{job['name']}", exist_ok=True)
            for n, b64 in cap.items():
                if n != 'mix': open(f"{out}/stems/{job['name']}/{n}.wav", 'wb').write(base64.b64decode(b64))
            json.dump({**res['info'], 'taps': list(cap), 'errors': errs[:5]}, open(f"{out}/{job['name']}.json", 'w'))
            print(job['name'], res['info'], list(cap), errs[:2], flush=True)
            await pg.close()
        await b.close()

asyncio.run(main())
