"""The writers (pattern editors), used: every button of every writer pressed once on his phone size, and what happened.

  python3 build.py && python3 tools/ui-walk/writer-check.py [drums bass ...] [--tools]     (--tools: the buttons of the TOOLS sheet instead)

Per writer it opens the WRITE page on a dealt groove (as writers.py does) and then, for every button on the page:
presses it, and notes whether the part's pattern changed, whether a sheet opened, whether the page threw an error or
logged one, whether the page became taller than the screen (nothing may scroll), and what Sgt. Groove said. A sheet that
opened is closed again. After the buttons: UNDO until it stops changing anything, and whether that is the pattern the
writer opened with. Prints one line per button and a list of what looks wrong; a picture after each press goes to OUT
when WALK_SHOTS=1. A report, not a gate: a button that changes nothing is often right (nothing to act on)."""
import json, re
from serve import *

SKIP = ('NEXT', 'KNOBS', 'LIBRARY', 'MY CARDS', 'WRITE', 'SOUND')
SNAP = [x for x in json.load(open(os.path.join(ROOT, 'tools/release-test/data/fifty-2026-12-31.json'))) if x['n'] == int(os.environ.get('WALK_GROOVE', '1'))][0]['s']
OPEN = """async(a)=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),q=a.q;ensureAudio();
 /* a frozen groove, so every page starts from the same notes (a fresh deal differs from page to page, and a dealt hook can open another writer) */
 grooveApply({s:a.snap,name:'writer check'});await w(700);if(S.playing)stop();S.mode='walk';refresh();goStep(WALK.indexOf(q));S.wTweak=true;refreshWalk();
 for(let k=0;k<30&&!document.querySelector(".minepage .kpkeys");k++){document.querySelector('#wedit').click();await w(300)}
 if(S.playing)stop();return !!document.querySelector('.minepage .kpkeys')}"""
STATE = """(q)=>{const P=S.players[q];
 /* what is compared is the MUSIC, not how it is stored: a first edit writes a 2-bar card out over 4 bars and makes it the user's own copy */
 let mus;try{if(q==='drums'||q==='perc'){const L=(P.pat||[]).length||1;mus=Array.from({length:64},(_,i)=>P.pat[i%L]||0)}
  else mus=rollNotes(q).map(n=>[Math.round(n.s*100)/100,n.m,Math.round((n.len||n.l||0)*100)/100,n.v!=null?Math.round(n.v*100)/100:0]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])}catch(e){mus=['ERR '+e.message,P.pat]}
 const j=JSON.stringify(mus);let h=5381;for(let i=0;i<j.length;i++)h=((h*33)^j.charCodeAt(i))>>>0;
 const sh=[...document.querySelectorAll('.sheet,.modal,dialog[open]')].filter(x=>x.getBoundingClientRect().height>1);
 const nav=document.querySelector('.minepage .kpnavrow');
 return {h,n:(q==='drums'||q==='perc')?mus.filter(Boolean).length:mus.length,len:(P.pat||[]).length,sheet:sh.length,tall:document.scrollingElement.scrollHeight-innerHeight,
  wide:document.scrollingElement.scrollWidth-innerWidth,nav:nav?nav.textContent.replace(/\\s+/g,' ').trim():'',
  writer:!!document.querySelector('.minepage .kpkeys'),playing:!!S.playing,err:typeof mus[0]==='string'?mus[0]:''}}"""
BUTTONS = """()=>[...document.querySelectorAll('.minepage button, #wbot button')].filter(x=>x.getBoundingClientRect().height>1&&!x.disabled).map((x,i)=>({i,t:(x.textContent||'').replace(/\\s+/g,' ').trim(),c:x.className}))"""
CLICK = """(t)=>{if(t==='UNDO'){const u=document.querySelector('#wundo');if(!u||u.hidden||u.disabled)return false;u.click();return true}
 const b=[...document.querySelectorAll('.minepage button, #wbot button')].filter(x=>x.getBoundingClientRect().height>1&&!x.disabled).find(x=>(x.textContent||'').replace(/\\s+/g,' ').trim()===t);
 if(!b)return false;const o={bubbles:true,cancelable:true,pointerId:1,pointerType:'touch',isPrimary:true};b.dispatchEvent(new PointerEvent('pointerdown',o));b.dispatchEvent(new PointerEvent('pointerup',o));b.click();return true}"""
ANY = """(t)=>{const b=[...document.querySelectorAll('button')].filter(x=>{const r=x.getBoundingClientRect();return r.height>1&&r.width>1&&!x.disabled&&!x.hidden}).find(x=>(x.textContent||'').replace(/\\s+/g,' ').trim()===t);
 if(!b)return false;b.click();return true}"""
TOOLNAMES = """()=>{const back=[...document.querySelectorAll('button')].find(x=>/BACK TO THE KEYPAD/.test(x.textContent||''));if(!back)return [];let box=back.parentElement;
 while(box&&box.querySelectorAll('button').length<6)box=box.parentElement;return [...box.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().height>1&&!x.disabled).map(x=>(x.textContent||'').replace(/\\s+/g,' ').trim()).filter(t=>t&&!/BACK TO THE KEYPAD/.test(t))}"""
CLOSE = """()=>{const s=[...document.querySelectorAll('.sheet,.modal,dialog[open]')].filter(x=>x.getBoundingClientRect().height>1);if(!s.length)return 0;
 const b=[...s[s.length-1].querySelectorAll('button')].find(x=>/^(DONE|CLOSE|CANCEL|OK|✕|X)$/i.test((x.textContent||'').trim()));if(b){b.click();return 1}
 try{closeSheet()}catch(e){};return 2}"""


async def fresh(b, q):
    pg = await b.new_page(viewport={'width': 360, 'height': 702})
    errs, logs = [], []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.on('console', lambda m: logs.append(m.text[:200]) if m.type == 'error' else None)
    await pg.goto(URL); await pg.wait_for_timeout(700)
    ok = await pg.evaluate(OPEN, {'q': q, 'snap': SNAP})
    await pg.wait_for_timeout(250)
    return pg, errs, logs, ok


async def walk(b, q, shots):
    pg, errs, logs, ok = await fresh(b, q)
    if not ok:
        print(q, 'NO WRITER'); await pg.close(); return [f'{q}: the writer did not open']
    s0 = await pg.evaluate(STATE, q)
    bad = []
    if s0['tall'] > 1 or s0['wide'] > 1: bad.append(f"{q}: the page is {s0['tall']} px taller / {s0['wide']} px wider than the screen when it opens")
    if errs: bad.append(f'{q}: page error on opening: {errs[-1]}')
    names = []
    for x in await pg.evaluate(BUTTONS):
        if x['t'] and x['t'] not in names and not any(k in x['t'] for k in SKIP): names.append(x['t'])
    await pg.close()
    print(f"\n== {q}: {s0['n']} notes in {s0['len']} steps, {len(names)} buttons")
    for k, t in enumerate(names):
        # every button on a page of its own: what one press does, and whether one UNDO takes it back
        pg, errs, logs, ok = await fresh(b, q)
        a = await pg.evaluate(STATE, q)
        found = await pg.evaluate(CLICK, t)
        await pg.wait_for_timeout(350)
        z = await pg.evaluate(STATE, q)
        what = []
        if not found: what.append('NOT FOUND on a fresh page')
        if z['h'] != a['h']: what.append(f"pattern changed ({a['n']}->{z['n']} of {a['len']}->{z['len']} steps)")
        if z['nav'] != a['nav']: what.append(f"top row: {z['nav'][:44]}")
        if z['sheet'] > a['sheet']: what.append('opened a sheet')
        if z['playing'] != a['playing']: what.append('plays' if z['playing'] else 'stops')
        if not z['writer']: what.append('LEFT THE WRITER')
        if re.search(r'STEP \d+\.\d', z['nav']):
            what.append('THE READOUT SHOWS A FRACTION'); bad.append(f"{q} / {t}: the readout shows a step with a fraction: {z['nav'][:40]}")
        if z['tall'] > 1 or z['wide'] > 1:
            what.append(f"TALLER THAN THE SCREEN by {z['tall']}"); bad.append(f"{q} / {t}: the page is {z['tall']} px taller, {z['wide']} px wider than the screen")
        if errs:
            what.append('ERROR ' + errs[-1]); bad.append(f'{q} / {t}: page error: {errs[-1]}')
        if logs:
            what.append('console: ' + logs[-1]); bad.append(f'{q} / {t}: console error: {logs[-1]}')
        if shots: await pg.screenshot(path=OUT + f"/wc-{q}-{k:02d}.png")
        if z['sheet'] > a['sheet']:
            await pg.evaluate(CLOSE); await pg.wait_for_timeout(250)
            c = await pg.evaluate(STATE, q)
            if c['sheet'] > a['sheet']:
                what.append('SHEET DID NOT CLOSE'); bad.append(f'{q} / {t}: its sheet did not close with DONE / CLOSE / CANCEL')
        if z['playing'] and not a['playing']: await pg.evaluate('stop()')
        if z['h'] != a['h'] and z['writer'] and t != 'UNDO':
            if await pg.evaluate(CLICK, 'UNDO'):
                await pg.wait_for_timeout(250)
                u = await pg.evaluate(STATE, q)
                if u['h'] == a['h']: what.append('UNDO takes it back')
                else:
                    what.append(f"UNDO DOES NOT TAKE IT BACK ({u['n']} notes)"); bad.append(f"{q} / {t}: one UNDO does not give the pattern back ({a['n']} notes before, {z['n']} after the press, {u['n']} after UNDO)")
            else:
                what.append('no UNDO button to press')
        print(f"  {t[:26]:26s} {'; '.join(what) or 'nothing visible changed'}", flush=True)
        await pg.close()
    return bad


async def tools(b, q):
    """every button of the TOOLS sheet, each on a page of its own: an error, a page too tall, and whether one UNDO takes it back"""
    pg, errs, logs, ok = await fresh(b, q)
    if not ok: await pg.close(); return [f'{q}: the writer did not open']
    await pg.evaluate(ANY, 'TOOLS'); await pg.wait_for_timeout(350)
    names = []
    for t in await pg.evaluate(TOOLNAMES):
        if t not in names: names.append(t)
    await pg.close()
    bad = []
    print(f"\n== {q} TOOLS: {len(names)} buttons")
    for t in names:
        pg, errs, logs, ok = await fresh(b, q)
        a = await pg.evaluate(STATE, q)
        await pg.evaluate(ANY, 'TOOLS'); await pg.wait_for_timeout(300)
        found = await pg.evaluate(ANY, t); await pg.wait_for_timeout(450)
        z = await pg.evaluate(STATE, q)
        what = []
        if not found: what.append('NOT FOUND')
        if z['h'] != a['h']: what.append(f"pattern changed ({a['n']}->{z['n']})")
        if z['playing'] != a['playing']: what.append('plays' if z['playing'] else 'stops')
        if z['tall'] > 1 or z['wide'] > 1:
            what.append(f"TALLER THAN THE SCREEN by {z['tall']}"); bad.append(f"{q} / TOOLS / {t}: the page is {z['tall']} px taller, {z['wide']} px wider than the screen")
        if errs:
            what.append('ERROR ' + errs[-1]); bad.append(f'{q} / TOOLS / {t}: page error: {errs[-1]}')
        if logs:
            what.append('console: ' + logs[-1]); bad.append(f'{q} / TOOLS / {t}: console error: {logs[-1]}')
        if z['playing'] and not a['playing']: await pg.evaluate('stop()')
        await pg.evaluate(ANY, 'BACK TO THE KEYPAD'); await pg.wait_for_timeout(200)
        for lab in ('CANCEL', 'CLOSE', 'DONE'):
            await pg.evaluate(ANY, lab)
        await pg.wait_for_timeout(200)
        w = await pg.evaluate(STATE, q)
        if not w['writer']: what.append('the writer is not back after it')
        if z['h'] != a['h'] and t not in ('REDO',):
            if await pg.evaluate(CLICK, 'UNDO'):
                await pg.wait_for_timeout(300)
                u = await pg.evaluate(STATE, q)
                if u['h'] == a['h']: what.append('UNDO takes it back')
                else:
                    what.append(f"UNDO DOES NOT TAKE IT BACK ({u['n']})"); bad.append(f"{q} / TOOLS / {t}: one UNDO does not give the pattern back ({a['n']} notes before, {z['n']} after, {u['n']} after UNDO)")
            else: what.append('no UNDO to press')
        print(f"  {t[:26]:26s} {'; '.join(what) or 'nothing visible changed'}", flush=True)
        await pg.close()
    return bad


async def main():
    parts = [a for a in sys.argv[1:] if not a.startswith('-')] or ['drums', 'bass', 'keys', 'chank', 'lead', 'hstr']
    shots = os.environ.get('WALK_SHOTS') == '1'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        bad = []
        for q in parts:
            bad += await (tools(b, q) if '--tools' in sys.argv else walk(b, q, shots))
        await b.close()
    print('\nLOOKS WRONG (' + str(len(bad)) + '):')
    for x in bad: print(' -', x)
    if shots: print('pictures in', OUT)

asyncio.run(main())
