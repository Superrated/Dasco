#!/usr/bin/env python3
"""Bulk MIDI harvest v2: seeded deals -> revPlanNotes capture (fast,
no audio render) -> the app's own makeMidi serialises the captured
notes. Validation (validate_midi.py) proved makeMidi == its source
notes exactly, so the .mid files are the analysis artefact."""
import argparse, base64, json, os, sys, time
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App
from rig_paths import DEFAULT_APP_ROOT, DEFAULT_RUN_DIR
from playwright.sync_api import sync_playwright

HARVEST_JS = r'''async (a) => {
  ensureAudio();
  if (!window.REV) REV = {open:false};
  const steps = [];
  const base = window.__baseStep || (window.__baseStep = window.schedStep);
  window.schedStep = function (t) { const r = base.call(this, t);
    steps.push(S.ciNow == null ? null : S.ciNow); return r; };
  let meta = null;
  const N = await revPlanNotes(() => {
    S.dealSeen = {}; revDeal(a.seed, PACKS.find(p => p.id === a.pack));
    meta = { seed: a.seed, pack: S.pack, world: S.world, era: S.era,
      key: S.key, scale: S.scale, bpm: S.bpm, slots: S.slots.slice(),
      cards: {}, snd: {}, specs: {} };
    for (const p of ['drums','perc','bass','keys','chank','lead','hstr']) {
      meta.cards[p] = (S.walk.cur[p] || {}).title || null;
      meta.snd[p] = sndId(p);
      const sp = S.players[p] && S.players[p].spec;
      meta.specs[p] = sp ? JSON.parse(JSON.stringify(sp)) : null;
    }
    const H = hookOf(S.players.lead.spec);
    meta.hook = H ? { name: H.n, mode: H.mode || null, r: H.r || null,
      stay: !!H.stay, reshape: !!H.reshape } : null;
  }, 8);
  window.schedStep = base;
  if (!N) return { err: 'null plan', meta };
  const blob = makeMidi(N.ev.slice(), N.t0, S.bpm, null, null);
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 8192)
    bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
  return { meta, b64: btoa(bin), ci: steps.slice(0, 128) };
}'''

def main(per_pack=30, seed0=11000, out_dir=DEFAULT_RUN_DIR,
         app_root=DEFAULT_APP_ROOT, packs=None, append=False):
    out_dir = Path(out_dir)
    midi_dir = out_dir / 'midi'
    midi_dir.mkdir(parents=True, exist_ok=True)
    out = open(out_dir / 'harvest.jsonl', 'a' if append else 'w')
    selected = set(packs) if packs else None
    t0 = time.time()
    n = 0
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        PACKS = app.ev('() => PACKS.map(p => p.id)')
        for pi, pack in enumerate(PACKS):
            if selected and pack not in selected:
                continue
            for k in range(per_pack):
                seed = seed0 + pi * 1000 + k * 37
                app.fresh()
                r = app.ev(HARVEST_JS, {'seed': seed, 'pack': pack})
                if r.get('err'):
                    print('ERR', pack, seed, r['err'], flush=True)
                    continue
                fn = f'midi/{pack}-{seed}.mid'
                with open(midi_dir / f'{pack}-{seed}.mid', 'wb') as f:
                    f.write(base64.b64decode(r['b64']))
                out.write(json.dumps({'seed': seed, 'pack': pack, 'mid': fn,
                                      'meta': r['meta'], 'ci': r['ci']}) + '\n')
                out.flush()
                n += 1
                if n % 25 == 0:
                    print(f'{n} grooves, {time.time()-t0:.0f}s', flush=True)
        app.close()
    out.close()
    print(f'DONE {n} grooves in {time.time()-t0:.0f}s')

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--per-pack', type=int, default=30)
    ap.add_argument('--seed0', type=int, default=11000)
    ap.add_argument('--out-dir', default=str(DEFAULT_RUN_DIR))
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    ap.add_argument('--packs', help='comma-separated pack ids (default: all)')
    ap.add_argument('--append', action='store_true',
                    help='append to harvest.jsonl instead of starting a fresh index')
    a = ap.parse_args()
    main(a.per_pack, a.seed0, a.out_dir, a.app_root,
         a.packs.split(',') if a.packs else None, a.append)
