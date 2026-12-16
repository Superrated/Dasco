#!/usr/bin/env python3
"""Browser harness: serves a built Disco Dasco tree and drives the app in
headless Chromium. Shared by the harvest, capture and validation stages."""
import functools, http.server, json, os, socketserver, sys, threading

from rig_paths import DEFAULT_APP_ROOT

ROOT = str(DEFAULT_APP_ROOT)
ARGS = ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-gpu',
        '--renderer-process-limit=1']
INIT_JS = r'''() => {
  let a = 0xC0FFEE >>> 0;
  Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}'''

def serve(root=ROOT):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/index.html'

class App:
    def __init__(self, pw, root=None):
        self.srv, self.url = serve(root or ROOT)
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        kw = {'executable_path': exe} if exe else {}
        self.b = pw.chromium.launch(args=ARGS, **kw)
        self.errs = []
        self.fresh()

    def fresh(self):
        if getattr(self, 'pg', None):
            try: self.pg.close()
            except Exception: pass
        self.pg = self.b.new_page(viewport={'width': 390, 'height': 844})
        self.pg.set_default_timeout(120000)
        self.pg.on('pageerror', lambda e: self.errs.append(str(e)[:300]))
        self.pg.add_init_script(INIT_JS)
        self.pg.goto(self.url)
        self.pg.evaluate('localStorage.clear()')
        self.pg.reload()
        self.pg.wait_for_timeout(700)
        self.pg.evaluate('() => { ensureAudio(); if (!window.REV) REV = {open:false}; }')

    def ev(self, js, arg=None):
        return self.pg.evaluate(js, arg)

    def close(self):
        try: self.b.close()
        except Exception: pass
        try: self.srv.shutdown()
        except Exception: pass

# One revDeal + full meta. Returns cards/sounds per part and the dealt hstr pat.
DEAL_JS = r'''async (a) => {
  S.dealSeen = {}; revDeal(a.seed, a.pack ? PACKS.find(p => p.id === a.pack) : undefined);
  const meta = { seed: a.seed, pack: S.pack, era: S.era, world: S.world, key: S.key,
    scale: S.scale, bpm: S.bpm, slots: S.slots.slice(), strSnd: sndId('hstr'),
    cards: {}, pat: {} };
  for (const p of ['drums','perc','bass','keys','chank','lead','hstr']) {
    const c = S.walk.cur[p] || {};
    meta.cards[p] = { title: c.title || null, snd: sndId(p) };
    meta.pat[p] = (S.players[p].pat || null);
  }
  meta.spec = { lead: S.players.lead.spec, hstr: S.players.hstr.spec, bass: S.players.bass.spec };
  return meta;
}'''

# Census: revDeal (+ optional forced card), revPlanNotes play-plan capture,
# with S.ciNow recorded per schedStep (the sounding chord at each step).
CENSUS_JS = r'''async (a) => {
  ensureAudio();
  if (!window.REV) REV = {open:false};
  const steps = [];
  const base = window.__baseStep || (window.__baseStep = window.schedStep);
  window.schedStep = function (t) { const r = base.call(this, t);
    steps.push(S.ciNow == null ? null : S.ciNow); return r; };
  let meta = null;
  try {
    const N = await revPlanNotes(() => {
      S.dealSeen = {}; revDeal(a.seed, a.pack ? PACKS.find(p => p.id === a.pack) : undefined);
      if (a.forcePart) { const L = libPatterns(a.forcePart); L[a.forceIx].use(); }
      meta = { seed: a.seed, pack: S.pack, era: S.era, world: S.world, key: S.key,
        scale: S.scale, bpm: S.bpm, slots: S.slots.slice(), cards: {}, snd: {} };
      for (const p of ['drums','perc','bass','keys','chank','lead','hstr']) {
        meta.cards[p] = (S.walk.cur[p] || {}).title || null;
        meta.snd[p] = sndId(p);
      }
      meta.spec = { lead: JSON.parse(JSON.stringify(S.players.lead.spec || {})),
                    hstr: JSON.parse(JSON.stringify(S.players.hstr.spec || {})) };
      meta.hstrPat = JSON.parse(JSON.stringify(S.players.hstr.pat || null));
      meta.leadPat = JSON.parse(JSON.stringify(S.players.lead.pat || null));
      {
        const H = hookOf(S.players.lead.spec);
        meta.hook = H ? { name: H.n, mode: H.mode || null, r: H.r || null,
          stay: !!H.stay, reshape: !!H.reshape,
          shaped: hookShape(H).map(e => e.slice(0, 4)) } : null;
      }
    }, 8);
    window.schedStep = base;
    if (!N) return { err: 'revPlanNotes returned null', meta };
    const ev = N.ev.map(e => [e[0], +((e[1] - N.t0) / N.d).toFixed(2), e[2],
                              +(e[3] / N.d).toFixed(2), +(e[4] || 0).toFixed(3)]);
    return { meta, ev, ci: steps.slice(0, 128), slots: N.slots, root: N.root, sc: N.sc };
  } catch (e) {
    window.schedStep = base;
    return { err: String(e).slice(0, 300), meta };
  }
}'''
