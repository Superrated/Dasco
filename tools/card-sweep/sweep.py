import json, sys
from playwright.sync_api import sync_playwright
PART, OUT = sys.argv[1], sys.argv[2]
A0 = int(sys.argv[3]) if len(sys.argv) > 3 else 0; A1 = int(sys.argv[4]) if len(sys.argv) > 4 else 10**6
SEEDS = [(7101, 0), (7202, 3), (7303, 6)]
JS_N = "(p)=>libPatterns(p).map(x=>x.name)"
JS = """async ([p, i, seed, pk]) => { ensureAudio(); if(!REV) REV={open:false};
  let meta = {}, bars = []; const steps = []; const base = window.__baseStep || (window.__baseStep = window.schedStep);
  window.schedStep = function (t) { const r = base.call(this, t); const ci = S.ciNow; steps.push(ci == null ? null : ci); return r; };
  const N = await revPlanNotes(() => {
    revDeal(seed, PACKS[pk % PACKS.length]);
    const L = libPatterns(p); const x = L[i]; x.use();
    meta = {name: x.name, id: x.id, key: S.key, scale: S.scale, sc: null, bpm: S.bpm, pack: S.pack,
            cards: REV_PARTS.map(q => (S.walk.cur[q]||{}).title), snd: sndId(p)};
    for (let b = 0; b < 8; b++) for (const h of [0, 8]) { const k = slotIx(b, h); const ci = k == null ? slotAt(b) : S.slots[k];
      const rp = (S.key + CH[ci].off) % 12; bars.push({ci, n: CH[ci].n, root: rp, full: CH[ci].t.map(t => (rp + t) % 12)}); }
  }, 8);
  window.schedStep = base;
  meta.sc = N.sc; meta.root = N.root;
  const chordOf = ci => { if (ci == null || !CH[ci]) return null; const rp = (meta.key + CH[ci].off) % 12; return CH[ci].t.map(t => (rp + t) % 12); };
  meta.stepChords = steps.slice(0, 128).map(chordOf);
  return {meta, bars, ev: N.ev.map(e => [e[0], +((e[1]-N.t0)/N.d).toFixed(2), e[2], +(e[3]/N.d).toFixed(2), +(e[4]||0).toFixed(2)])};
}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--mute-audio'])
    def fresh():
        pg = b.new_page(); pg.set_default_timeout(120000); pg.goto('http://localhost:8766/index.html'); pg.wait_for_timeout(1200); return pg
    pg = fresh(); names = pg.evaluate(JS_N, PART); f = open(OUT, 'a'); done = 0
    for i, nm in enumerate(names):
        if i < A0 or i >= A1: continue
        if i > A0 and i % 10 == 0:
            pg.close(); pg = fresh()
        for seed, pk in SEEDS:
            try:
                r = pg.evaluate(JS, [PART, i, seed, pk]); r['i'] = i; r['seed'] = seed
            except Exception as e:
                try: pg.close()
                except Exception: pass
                pg = fresh()
                try:
                    r = pg.evaluate(JS, [PART, i, seed, pk]); r['i'] = i; r['seed'] = seed
                except Exception as e2:
                    r = {'i': i, 'seed': seed, 'err': str(e2)[:200], 'meta': {'name': nm}}
            f.write(json.dumps(r) + '\n'); done += 1
        if i % 20 == 0: f.flush()
    f.close(); b.close(); print(PART, len(names), 'cards,', done, 'runs')
