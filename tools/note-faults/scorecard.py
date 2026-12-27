#!/usr/bin/env python3
"""Note scorecard: one before/after number set for the note-fault fixes (docs/archive/reports/note-faults-2026-12-15.md).

    python3 build.py
    python3 tools/note-faults/scorecard.py freeze            # once: deal + save fixtures/grooves.json (already done on v1.857)
    python3 tools/note-faults/scorecard.py run out.json      # score the current build on the frozen grooves
    python3 tools/note-faults/scorecard.py run out.json --songs   # also the 4 full songs (slower, ~1 min each)
    python3 tools/note-faults/scorecard.py compare base.json out.json

Why frozen grooves: dealing is not repeatable (same seed, different groove), but a saved groove replays
identically. So the fixtures are saved grooves (snapshot()), loaded with grooveApply — the same path as
MY GROOVES. Every pitched note is captured at MT with the chord sounding (S.ciNow) and scored:
  out-of-key %      pitch class not in the groove's scale
  chord-tone beat % notes on a beat (step % 4 == 0) that are tones of the sounding chord
  rub %             not a chord tone, a half step above one (the classic wrong-note sound)
  clash %           overlaps another part's note a semitone (or a minor 9th) away by >= 60 ms
LIGHT by default: grooves are planned note-for-note (schedStep, no audio render), about 1 minute for all 20 on one
core at low priority. --songs adds 4 full songs rendered offline (heavy: ~1 min each at full CPU; run it alone).
Baseline: baseline-v1.857.json (light grooves) and baseline-v1.857-songs.json (rendered, both groove and song blocks). Noise: two runs of the same build differ by at most
0.2 points (light) / 0.5 points (--songs) on any summary number, so read a change of 1 point or more as real.
SC_N=6 limits the run to the first 6 grooves for a quick check. SC_PRE='FLAG=true' runs JS in the page before the
groove loads (one side of a flag A/B, same fixtures both sides).
Needs: playwright; Chrome at CHROME (env) or Playwright's own Chromium.

    python3 tools/note-faults/scorecard.py run-node out.json  # the same table from Node, no browser (~5 s)
    python3 tools/note-faults/scorecard.py ab 'FLAG_OLD=true' # one flag's before / after in Node (~10 s): THE EVERYDAY CHECK
    python3 tools/note-faults/scorecard.py vs [origin/beta]   # this tree against another commit, both in Node (~15 s)
EVERYDAY RULER (2026-12-18, Wim): run-node / ab / vs. Node = Chrome note for note (tools/lab/parity.py 24/24 since the audio
got its own dice; v1.946 checked again: identical tables), so the Chrome `run` (~3 min) is for a main publish or after a
change to the voices (run parity.py then).

run-node plans the frozen grooves in Node (tools/fastlane/plan.mjs, PLAN_ONLY) and scores them with the
SAME score() below. It is the NOTES-ONLY planner (NOTE_ONLY, as REVIEW and the song MIDI export plan): it
matches Chrome's NOTE_ONLY capture within the page's own run noise, but NOT the voiced capture above,
because the audio voices draw from the same Math.random as the note decisions (drift, noise offsets,
humanised voice details: 34 draws in 40/41/42/45) — skipping the voices re-dices the notes after them.
(That was before ARND, the audio's own dice: since then Node = Chrome, see EVERYDAY RULER above.)
"""
import asyncio, functools, http.server, json, os, socketserver, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIST = os.path.join(ROOT, 'dist')
FIX = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures', 'grooves.json')
PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr']
NAMES = {'bass': 'bass', 'keys': 'keys', 'chank': 'guitar', 'lead': 'hook', 'hstr': 'strings'}
N_GROOVES, SONGS = 20, 4

FREEZE_JS = '''(seed)=>{let sd=seed;Math.random=()=>(sd=(sd*16807)%2147483647)/2147483647;ensureAudio();
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[Math.floor(Math.random()*3)]||dealPass(q)[0]);stop();
  return {seed,version:VERSION,snap:JSON.parse(JSON.stringify(snapshot()))}}'''

RUN_JS = '''async(a)=>{let rs=4242;if(a.pre)(0,eval)(a.pre);Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;ensureAudio();
  /* warm-up deal: on a fresh page grooveApply alone leaves the players unprimed and exportFast captures nothing */
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(a.snap)),name:'scorecard'});stop();rs=4242;/* re-seed: the plan's dice must not depend on how many the warm-up deal drew (boot state) */
  if(a.song){S.mode='track';buildBlocks();enterTrack()}
  const cap=[],keep=MT;
  MT=(p,t,m,len,vel)=>{if(p!=='drums'&&p!=='perc'){const ci=S.ciNow,ct=CH[ci]?chordNotes(ci,0,true).map(x=>((x%12)+12)%12):[];
    for(const x of (Array.isArray(m)?m:[m]))if(isFinite(x))cap.push([p,t,t+Math.max(.05,len||.2),Math.round(x),ct])}return keep(p,t,m,len,vel)};
  let err=null;try{
    if(a.song)await exportFast('song');
    else{/* LIGHT: plan 8 bars note-for-note without rendering audio (seconds, one core, low priority) */
      PL.forEach(q=>dropCache(q));stop();const sdv=sd();await ctx.suspend();start();
      for(let s=0;s<128;s++){schedStep(S.nextT);S.nextT+=sdv}stop();await ctx.resume()}
  }catch(e){err=String(e)}finally{MT=keep}
  const t0=cap.length?Math.min(...cap.map(c=>c[1])):0,d=60/S.bpm/4;
  return {err,version:VERSION,scale:SCALE.map(q=>(q+S.key)%12),notes:cap.map(c=>[c[0],c[1]-t0,c[2]-t0,c[3],c[4],Math.round((c[1]-t0)/d)])}}'''


"""FIT (Tier 3 stage 5, report-only): a second, separate planning pass per groove with the
app's own joint pass (src/js/50e-fit-report.js) tapped onto MT. It classifies every cross-part
semitone contact by the three-rules doctrine (spelled-legal / offender / passing) instead of
the raw clash metric above. RUN_JS is untouched, so the ruler's numbers cannot move; a build
without fitTap (older base) simply skips the section."""
FIT_JS = '''async(a)=>{if(typeof fitTap==='undefined')return null;let rs=4242;if(a.pre)(0,eval)(a.pre);Math.random=()=>(rs=(rs*16807)%2147483647)/2147483647;ensureAudio();
  for(const q of ['drums','bass','keys','chank','perc','lead','hstr'])applyCard(dealPass(q)[0]);stop();
  grooveApply({s:JSON.parse(JSON.stringify(a.snap)),name:'fitcard'});stop();rs=4242;/* re-seed: the plan's dice must not depend on how many the warm-up deal drew (boot state) */
  PL.forEach(q=>dropCache(q));stop();const sdv=sd();await ctx.suspend();start();
  fitTap.begin();const cis=[];
  for(let s=0;s<128;s++){schedStep(S.nextT);cis.push(S.ciNow);S.nextT+=sdv}
  fitTap.end();stop();await ctx.resume();
  return fitTap.report(cis)}'''


def fit_add(tot, rep):
    for k in ('notes', 'contacts', 'legal', 'offender', 'offenderHard', 'passing', 'brief', 'userNotes', 'userOffenders'):
        tot[k] = tot.get(k, 0) + rep.get(k, 0)
    for k, v in rep['tierB'].items(): tot['tierB'][k] = tot['tierB'].get(k, 0) + v
    for pk, pv in rep['byPair'].items():
        bp = tot['byPair'].setdefault(pk, dict(contacts=0, legal=0, offender=0, passing=0))
        for k, v in pv.items(): bp[k] += v


def fit_table(fit):
    if not fit: return
    t = fit['totals']
    print('\nFIT (report-only, three-rules doctrine) over %d grooves' % len(fit['grooves']))
    print('  contacts %d (overlap >= 1 step: %d) | legal %d | offender %d (hard %d) | passing %d | brief %d'
          % (t['contacts'], t['tierB']['contacts'], t['legal'], t['offender'], t['offenderHard'], t['passing'], t['brief']))
    print('  Tier B-comparable (overlap >= 1 step): legal %d | offender %d | passing %d'
          % (t['tierB']['legal'], t['tierB']['offender'], t['tierB']['passing']))
    for pk, pv in sorted(t['byPair'].items(), key=lambda kv: -kv[1]['contacts']):
        print('  %-14s contacts %3d | legal %3d | offender %3d | passing %3d' % (pk, pv['contacts'], pv['legal'], pv['offender'], pv['passing']))
    if t.get('userNotes'): print('  user-written notes %d, in offender contacts %d' % (t['userNotes'], t['userOffenders']))


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return 'http://127.0.0.1:%d/index.html' % srv.server_address[1]


async def browser(pw):
    exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
    kw = {'executable_path': exe} if exe else {}
    try:
        os.nice(10)  # stay out of the way of whatever else runs on this machine
    except Exception:
        pass
    return await pw.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-gpu',
                                          '--renderer-process-limit=1'], **kw)


async def fresh(b, url):
    """A new browser context per groove: empty localStorage, like Node's fresh app. One page reloaded per groove kept
    the app's stored state (YOUR PICKS, dd_picks2, written by every warm-up deal) and the warm-up deal drew a
    different number of seeded dice from run to run: that was the 'not repeatable on ~5/20 grooves' pool."""
    c = await b.new_context(); pg = await c.new_page(); await pg.goto(url); await pg.wait_for_timeout(900)
    return c, pg


async def freeze():
    from playwright.async_api import async_playwright
    url, out = serve(), []
    async with async_playwright() as pw:
        b = await browser(pw); pg = await b.new_page()
        for i in range(N_GROOVES):
            await pg.goto(url); await pg.wait_for_timeout(900)
            out.append(await pg.evaluate(FREEZE_JS, 7000 + i * 131)); print('froze', i + 1, flush=True)
        await b.close()
    os.makedirs(os.path.dirname(FIX), exist_ok=True)
    json.dump(out, open(FIX, 'w'))


def score(notes, scale):
    sc = set(scale); per = {p: dict(n=0, out=0, beat=0, beatct=0, rub=0, clash=0) for p in PARTS}
    notes = sorted(notes, key=lambda x: x[1]); cl = [0] * len(notes)
    for i, (p, a0, a1, m, ct, s) in enumerate(notes):
        for j in range(i + 1, len(notes)):
            q, b0, b1, k = notes[j][:4]
            if b0 >= a1:
                if b0 - a1 > 1: break
                continue
            if q != p and min(a1, b1) - max(a0, b0) >= 0.06 and abs(m - k) % 12 in (1, 11) and abs(m - k) <= 13:
                cl[i] = cl[j] = 1
    for c, (p, a0, a1, m, ct, s) in zip(cl, notes):
        if p not in per: continue
        r = per[p]; pc = m % 12
        r['n'] += 1; r['out'] += pc not in sc; r['clash'] += c
        r['rub'] += pc not in ct and (pc - 1) % 12 in ct
        if s % 4 == 0: r['beat'] += 1; r['beatct'] += pc in ct
    return per


def add(tot, per):
    for p, r in per.items():
        for k, v in r.items(): tot.setdefault(p, {}).setdefault(k, 0); tot[p][k] += v


def pct(r):
    n = max(1, r['n'])
    return {'notes': r['n'], 'out_of_key': round(100 * r['out'] / n, 1), 'chord_tone_on_beat': round(100 * r['beatct'] / max(1, r['beat']), 1),
            'rub': round(100 * r['rub'] / n, 1), 'clash': round(100 * r['clash'] / n, 1)}


async def run(outp, songs):
    from playwright.async_api import async_playwright
    fx = json.load(open(FIX)); url = serve(); res = {'grooves': [], 'songs': []}
    async with async_playwright() as pw:
        b = await browser(pw); errs = []
        jobs = [('grooves', g, False) for g in fx[:int(os.environ.get('SC_N', len(fx)))]] + ([('songs', g, True) for g in fx[:SONGS]] if songs else [])
        for kind, g, song in jobs:
            c, pg = await fresh(b, url); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            r = await pg.evaluate(RUN_JS, {'snap': g['snap'], 'song': song, 'pre': os.environ.get('SC_PRE', '')}); await c.close()
            per = score(r['notes'], r['scale'])
            res[kind].append({'seed': g['seed'], 'err': r['err'], 'per': per, 'version': r['version']})
            print(kind[:-1], g['seed'], 'notes', len(r['notes']), r['err'] or '', flush=True)
        fit = {'grooves': [], 'totals': {'tierB': {}, 'byPair': {}}}
        for g in fx[:int(os.environ.get('SC_N', len(fx)))]:
            c, pg = await fresh(b, url)
            rep = await pg.evaluate(FIT_JS, {'snap': g['snap'], 'pre': os.environ.get('SC_PRE', '')}); await c.close()
            if rep is None: fit = None; break
            fit['grooves'].append({'seed': g['seed'], 'report': rep}); fit_add(fit['totals'], rep)
            print('fit', g['seed'], 'contacts', rep['contacts'], 'offender', rep['offender'], flush=True)
        res['fit'] = fit
        res['page_errors'] = errs[:5]; await b.close()
    res['version'] = res['grooves'][0]['version'] if res['grooves'] else '?'
    res['summary'] = {}
    for kind in ('grooves', 'songs'):
        tot = {}
        for x in res[kind]: add(tot, x['per'])
        res['summary'][kind] = {p: pct(r) for p, r in tot.items()}
        res['summary'][kind + '_affected'] = sum(1 for x in res[kind] if any(r['out'] for r in x['per'].values()))
    json.dump(res, open(outp, 'w')); table(res); fit_table(res.get('fit'))


def run_node(outp):
    import subprocess
    planned = json.loads(subprocess.run(['node', os.path.join(ROOT, 'tools/fastlane/plan.mjs'), FIX] +
                                        (['--n=' + os.environ['SC_N']] if os.environ.get('SC_N') else []),
                                        check=True, capture_output=True, text=True).stdout)
    res = {'grooves': [], 'songs': [], 'planner': 'node NOTE_ONLY (diagnostic, not the ruler)'}
    for r in planned:
        res['grooves'].append({'seed': r['seed'], 'err': r['err'], 'per': score(r['notes'], r['scale']), 'version': r['version']})
    res['version'] = res['grooves'][0]['version'] if res['grooves'] else '?'
    res['summary'] = {}
    for kind in ('grooves', 'songs'):
        tot = {}
        for x in res[kind]: add(tot, x['per'])
        res['summary'][kind] = {p: pct(r) for p, r in tot.items()}
        res['summary'][kind + '_affected'] = sum(1 for x in res[kind] if any(r['out'] for r in x['per'].values()))
    json.dump(res, open(outp, 'w')); table(res)


def table(res, base=None):
    print('\nv%s%s' % (res['version'], ('  vs v' + base['version']) if base else ''))
    for kind in ('grooves', 'songs'):
        S = res['summary'].get(kind) or {}
        if not any(v['notes'] for v in S.values()): continue
        print('\n%s (%d)   out-of-key %% | chord tone on beat %% | rub %% | clash %%' % (kind, len(res[kind])))
        for p in PARTS:
            v = S[p]; b = base and base['summary'][kind].get(p)
            f = lambda k: '%5.1f' % v[k] + (' (%+.1f)' % (v[k] - b[k]) if b else '')
            print('  %-8s %s | %s | %s | %s' % (NAMES[p], f('out_of_key'), f('chord_tone_on_beat'), f('rub'), f('clash')))


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else ''
    if cmd == 'freeze': asyncio.run(freeze())
    elif cmd == 'run': asyncio.run(run(sys.argv[2], '--songs' in sys.argv))
    elif cmd == 'run-node': run_node(sys.argv[2])
    elif cmd == 'ab':
        # one flag's before / after on the frozen grooves in ~10 s: side A runs with the JS given (the old path), side B without
        os.environ['SC_PRE'] = sys.argv[2]; run_node('/tmp/sc-ab-old.json')
        os.environ.pop('SC_PRE'); run_node('/tmp/sc-ab-new.json')
        table(json.load(open('/tmp/sc-ab-new.json')), json.load(open('/tmp/sc-ab-old.json')))
    elif cmd == 'vs':
        # this tree against another commit (default origin/beta), both planned in Node: a real before / after of the code
        import subprocess, tempfile
        ref = sys.argv[2] if len(sys.argv) > 2 else 'origin/beta'
        d = tempfile.mkdtemp(prefix='sc-vs-')
        subprocess.run(['git', '-C', ROOT, 'worktree', 'add', '-q', '--detach', d, ref], check=True)
        try:
            subprocess.run([sys.executable, os.path.join(d, 'tools/note-faults/scorecard.py'), 'run-node', '/tmp/sc-vs-base.json'],
                           check=True, capture_output=True)
        finally:
            subprocess.run(['git', '-C', ROOT, 'worktree', 'remove', '--force', d])
        run_node('/tmp/sc-vs-head.json')
        print('\n=== this tree vs %s ===' % ref)
        table(json.load(open('/tmp/sc-vs-head.json')), json.load(open('/tmp/sc-vs-base.json')))
    elif cmd == 'compare':
        a, b = json.load(open(sys.argv[3])), json.load(open(sys.argv[2])); table(a, b)
        fit_table(b.get('fit')); fit_table(a.get('fit'))
    else: print(__doc__)
