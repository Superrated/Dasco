#!/usr/bin/env python3
"""Checker-verification v2: ONE run per groove — the app's own fitTap
report AND the makeMidi serialisation of the same captured notes.
The offline port then scores the .mid; counts must match the app's."""
import argparse, base64, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App
from midi_lib import parse_midi
import fitport
from rig_paths import DEFAULT_APP_ROOT, REPO_ROOT
from playwright.sync_api import sync_playwright

BOTH_JS = r'''async (a) => {
  ensureAudio();
  if (!window.REV) REV = {open:false};
  const steps = [];
  const base = window.__baseStep || (window.__baseStep = window.schedStep);
  window.schedStep = function (t) { const r = base.call(this, t);
    steps.push(S.ciNow == null ? null : S.ciNow); return r; };
  let cards = null;
  fitTap.begin();
  const N = await revPlanNotes(() => {
    S.dealSeen = {}; revDeal(a.seed, PACKS.find(p => p.id === a.pack));
    cards = {}; for (const p of ['bass','keys','chank','lead','hstr'])
      cards[p] = (S.walk.cur[p] || {}).title || null;
  }, 8);
  fitTap.end();
  window.schedStep = base;
  if (!N) return { err: 'null plan' };
  const R = fitTap.report(steps.slice(0, 128));
  const blob = makeMidi(N.ev.slice(), N.t0, S.bpm, null, null);
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 8192)
    bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
  return { app: { contacts: R.contacts, legal: R.legal, passing: R.passing,
                 offender: R.offender, offenderHard: R.offenderHard },
           b64: btoa(bin), ci: steps.slice(0, 128), key: S.key, cards };
}'''

PARTS = ['bass', 'keys', 'chank', 'lead', 'hstr']

def main(app_root=DEFAULT_APP_ROOT, source_root=REPO_ROOT):
    fitport._load_ch(str(source_root))
    picks = [('paris', 11629), ('paris', 11222), ('italo', 15444),
             ('modern', 12740), ('philly', 13407), ('cosmic', 16851)]
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        for pack, seed in picks:
            app.fresh()
            r = app.ev(BOTH_JS, {'seed': seed, 'pack': pack})
            tracks, ppq = parse_midi(base64.b64decode(r['b64']))
            notes = []
            for p in PARTS:
                for on, off, pitch, vel in tracks.get(p, []):
                    st = on // 120
                    if st >= 128:
                        continue
                    ln = max(1, round((off - on) / 120))
                    notes.append({'p': p, 'm': pitch, 's': st, 'e': st + min(ln, 128 - st)})
            port = fitport.fit_pass(notes, r['key'], r['ci'], 'fit')
            a = r['app']
            print(f"{pack}/{seed} cards={r['cards']}")
            print(f"  APP : contacts={a['contacts']} legal={a['legal']} passing={a['passing']} "
                  f"OFFENDER={a['offender']} hard={a['offenderHard']}")
            print(f"  PORT: contacts={port['contacts']} legal={port['legal']} passing={port['passing']} "
                  f"OFFENDER={port['offender']} hard={port['offenderHard']}")
        app.close()

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    ap.add_argument('--source-root', default=str(REPO_ROOT),
                    help='repository root containing src/js/00-core.js')
    a = ap.parse_args()
    main(a.app_root, a.source_root)
