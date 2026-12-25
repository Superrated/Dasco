#!/usr/bin/env python3
"""Crash hunt: taps the built app like a restless user and records every error with the taps before it.

    python3 build.py && python3 tools/crash-hunt/hunt.py [minutes] [first_seed]

Each run has a seed: it picks a start (blank, a full groove on some step, or the song), then taps whatever is on top
on screen. Errors, swallowed errors (quiet), freezes and screens that scroll are written to crash-hunt.json.
No internet (crate digging fails on purpose) and no microphone."""
import asyncio, functools, http.server, json, os, random, socketserver, sys, threading, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MINUTES = float(sys.argv[1]) if len(sys.argv) > 1 else 5
FIRST = int(sys.argv[2]) if len(sys.argv) > 2 else 1
TAPS = 90
# no internet and no microphone in here, so these are not the app's fault
EXPECTED = ('Wake Lock permission', 'Failed to fetch', 'Requested device not found')
SEEN = {}

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

SETUP = """(seed)=>{let s=seed*7919%2147483647||1;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;
  window.__err=[];const q=window.quiet;window.quiet=e=>{window.__err.push(['caught',String(e&&e.stack||e).slice(0,400)]);q(e)};}"""

START = """async(kind)=>{await DATA_READY;ensureAudio();const w=ms=>new Promise(r=>setTimeout(r,ms));
  if(kind==='blank')return 'blank';
  for(const p of ['drums','bass','keys','chank','perc','lead','hstr'])if(Math.random()<0.85)applyCard(dealPass(p)[Math.floor(Math.random()*4)]||dealPass(p)[0]);
  const i=Math.floor(Math.random()*WALK.length);goStep(i);await w(60);
  if(kind==='b'||kind==='song'){try{pbBirthAny('derive')}catch(e){window.__err.push(['caught','birth '+e])}
    if(kind==='song'){{const f=Object.keys(SONG_FORMS);S.form=f[Math.floor(Math.random()*f.length)]};enterTrack()}else patGo('B');await w(150)}
  return kind+' step '+WALK[i];}"""
# words that should never reach the screen
JUNK = """()=>{const o=[];for(const e of document.querySelectorAll('body *')){if(e.children.length||!e.offsetParent||/SCRIPT|STYLE/.test(e.tagName))continue;const t=(e.textContent||'').trim();
  if(/\\b(undefined|NaN|null)\\b|\\[object|Infinity/.test(t))o.push(t.slice(0,60))}return o.slice(0,3)}"""
# the app closed and opened again: the groove as it was
KEEP = """()=>{const o={},u=vlCanon();try{for(const k of SONG_KEYS)if(S[k]!==undefined)o[k]=S[k];const P={};PL.forEach(q=>{const x=S.players[q]||{};P[q]=[x.spec,x.rs,x.dens,!!x.mute,x.pat&&x.pat.length]});delete o.players;return JSON.stringify([o,P])}finally{vlUncanon(u)}}"""

# one tap: choose among the things really on top on screen; returns its label
TAP = """(r)=>{const vis=e=>{const b=e.getBoundingClientRect();if(b.width<4||b.height<4)return null;const x=b.x+b.width/2,y=b.y+b.height/2;
    if(x<0||y<0||x>innerWidth||y>innerHeight)return null;const t=document.elementFromPoint(x,y);return t&&(e===t||e.contains(t))?b:null};
  const all=[...document.querySelectorAll('*')].filter(e=>(e.tagName==='BUTTON'||e.tagName==='INPUT'||e.tagName==='SELECT'||e.onclick||e.onpointerdown)&&!e.disabled&&vis(e));
  if(!all.length){return null}
  const e=all[Math.floor(r*all.length)],lab=((e.innerText||e.getAttribute('aria-label')||e.title||e.id||String(e.className)||e.tagName)+'').replace(/\\s+/g,' ').slice(0,40);
  if(e.tagName==='INPUT'&&e.type==='range'){e.value=+e.min+(r*997%1)*((+e.max||100)-+e.min);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
  else if(e.onpointerdown){const b=vis(e),o={bubbles:true,clientX:b.x+b.width*(r*31%1),clientY:b.y+b.height/2,pointerId:1,isPrimary:true};
    e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.click()}
  else e.click();
  return lab;}"""

STATE = """()=>({err:window.__err.splice(0),scroll:document.scrollingElement.scrollHeight>innerHeight+1,
  where:(typeof S!=='undefined'?S.mode+' '+(S.mode==='walk'?WALK[S.walk.step]:''):'?')+(document.querySelector('#sheet.open,#box h2')?' / '+((document.querySelector('#box h2')||{}).textContent||'sheet'):'')})"""

async def run(browser, url, seed, out):
    rnd = random.Random(seed)
    ctx = await browser.new_context(viewport={'width': int(os.environ.get('VW', 390)), 'height': int(os.environ.get('VH', 844))})
    await ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url[:url.rfind('/')]) or r.request.url.startswith(('blob:', 'data:')) else r.abort())
    pg = await ctx.new_page()
    trail, found = [], []
    def note(kind, msg):
        if kind == 'caught' and any(x in msg for x in EXPECTED):
            return
        found.append({'seed': seed, 'kind': kind, 'msg': msg, 'trail': trail[-10:]})
    pg.on('pageerror', lambda e: note('error', (str(e) + ' | ' + (e.stack or ''))[:500]))
    pg.on('dialog', lambda d: asyncio.ensure_future(d.accept() if rnd.random() < 0.5 else d.dismiss()))
    try:
        await pg.goto(url)
        await pg.evaluate(SETUP, seed)
        kind = rnd.choice(['blank', 'full', 'full', 'b', 'b', 'song'])
        trail.append('START ' + await asyncio.wait_for(pg.evaluate(START, kind), 30))
        scrolled = set()
        for i in range(TAPS):
            lab = await asyncio.wait_for(pg.evaluate(TAP, rnd.random()), 20)
            await pg.wait_for_timeout(50)
            st = await asyncio.wait_for(pg.evaluate(STATE), 20)
            trail.append(f'{lab} [{st["where"]}]')
            SEEN[st['where']] = SEEN.get(st['where'], 0) + 1
            for k, m in st['err']:
                note(k, m)
            if i % 6 == 0:
                for t in await asyncio.wait_for(pg.evaluate(JUNK), 20): note('junk', t)
            if st['scroll'] and st['where'] not in scrolled:
                scrolled.add(st['where']); note('scroll', st['where'])
        a = await asyncio.wait_for(pg.evaluate("async()=>{stop();await new Promise(r=>setTimeout(r,2600));return (" + KEEP + ")()}"), 20)
        n0 = len(found)
        await pg.reload(); await pg.evaluate('async()=>{await DATA_READY}'); await pg.wait_for_timeout(500)
        await pg.evaluate('()=>{closeSheet();bringBack()}'); await pg.wait_for_timeout(400)
        z = await asyncio.wait_for(pg.evaluate(KEEP), 20)
        A, Z = json.loads(a), json.loads(z)
        for k in sorted(set(A[0]) | set(Z[0])):
            if k not in ('blk', 'knV') and A[0].get(k) != Z[0].get(k): note('lost', f'{k}: {json.dumps(A[0].get(k))[:900]} -> {json.dumps(Z[0].get(k))[:900]}')
        for q in A[1]:
            if A[1][q] != Z[1].get(q): note('lostpart', f'{q}: {json.dumps(A[1][q])[:130]} -> {json.dumps(Z[1].get(q))[:130]}')
    except asyncio.TimeoutError:
        note('freeze', 'no answer for 20 s')
    except Exception as e:
        note('hunt', str(e)[:300])
    finally:
        try: await asyncio.wait_for(ctx.close(), 10)
        except Exception: pass
    out.extend(found)

async def main():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=os.path.join(ROOT, 'dist')))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
    out, seed, t0 = [], FIRST, time.time()
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        async def worker():
            nonlocal seed
            while time.time() - t0 < MINUTES * 60:
                s = seed; seed += 1
                await run(b, url, s, out)
                json.dump(out, open('crash-hunt.json', 'w'), indent=1)
        await asyncio.gather(worker(), worker(), worker())
        await b.close()
    groups = {}
    for f in out:
        groups.setdefault((f['kind'], f['msg'].split('\n')[0][:150]), []).append(f['seed'])
    print(f'{seed - FIRST} runs, {(seed - FIRST) * TAPS} taps')
    print(f'{len(SEEN)} screens seen:', ' · '.join(sorted(SEEN))[:3000])
    for (k, m), s in sorted(groups.items(), key=lambda x: -len(x[1])):
        print(f'{len(s):4}x {k}: {m}   seeds {sorted(set(s))[:4]}')

asyncio.run(main())
