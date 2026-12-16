#!/usr/bin/env python3
"""MIDI VALIDATION (Wim's steer 2026-12-16 13:53, condition 1).
On 3 snapshot grooves: the app's own makeMidi output vs
 (a) the MREC.ev it was serialised from (pitch+step+length per part),
 (b) the live-path trace (sounded plan notes, steady cycles)."""
import argparse, base64, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import App
from midi_lib import parse_midi
from rig_paths import DEFAULT_APP_ROOT
from validate_snapshots import SNAP_JS, LIVE_JS
from playwright.sync_api import sync_playwright

MIDI_JS = r'''async (a) => {
  ensureAudio();
  grooveApply({ s: JSON.parse(JSON.stringify(a.snap)), name: 'val' });
  stop(); PL.forEach(q => dropCache(q)); stop();
  window.__EV = null; window.__CH = null;
  exportPack = async (taps, t0, len, kind) => {
    window.__EV = MREC.ev.slice(); window.__CH = MREC.chords.slice();
    window.__T0 = t0; window.__LEN = len; window.__BPM = S.bpm; };
  let rs2 = 4242; Math.random = () => (rs2 = (rs2 * 16807) % 2147483647) / 2147483647;
  await exportFast('loop');
  const blob = makeMidi(window.__EV, window.__T0, window.__BPM, null, window.__CH);
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ''; for (let i = 0; i < buf.length; i += 8192)
    bin += String.fromCharCode.apply(null, buf.subarray(i, i + 8192));
  return { b64: btoa(bin), ev: window.__EV, t0: window.__T0, bpm: window.__BPM,
           d: 60 / window.__BPM / 4, len: window.__LEN };
}'''

PITCHED = ['bass', 'keys', 'chank', 'lead', 'hstr']

def main(app_root=DEFAULT_APP_ROOT):
    grooves = [(101, 'paris'), (202, 'italo'), (303, 'philly')]
    with sync_playwright() as pw:
        app = App(pw, str(app_root))
        for seed, pack in grooves:
            app.fresh()
            snap = app.ev(SNAP_JS, {'seed': seed, 'pack': pack})
            app.fresh()
            M = app.ev(MIDI_JS, {'snap': snap})
            tracks, ppq = parse_midi(base64.b64decode(M['b64']))
            spq = ppq // 4  # ticks per step
            print(f'== {pack}/{seed} (bpm {M["bpm"]}, ppq {ppq}) ==')
            # (a) MIDI vs source MREC.ev
            src = {}
            for p, t, m, l, v in M['ev']:
                st = (t - M['t0']) / M['d']
                if -0.01 <= st <= 128.01:
                    src.setdefault(p, []).append((int(round(st)), m, l / M['d']))
            for p in PITCHED:
                got = [(on // spq, pitch, (off - on) / spq)
                       for on, off, pitch, vel in tracks.get(p, []) if on // spq < 128]
                want = src.get(p, [])
                gs = {(s, m) for s, m, l in got}; ws = {(s, m) for s, m, l in want}
                gl = {(s, m): l for s, m, l in got}; wl = {(s, m): l for s, m, l in want}
                lerr = [abs(gl[k] - wl[k]) for k in gs & ws]
                print(f'  (a) {p:6s} midi={len(got):3d} src={len(want):3d} '
                      f'onlyMidi={len(gs-ws)} onlySrc={len(ws-gs)} '
                      f'lenErr max={max(lerr) if lerr else 0:.2f} steps')
                for k in sorted(gs - ws)[:2]:
                    print('       onlyMidi', k)
                for k in sorted(ws - gs)[:2]:
                    print('       onlySrc', k)
            # (b) MIDI vs live trace
            app.fresh()
            C = app.ev(LIVE_JS, {'snap': snap})
            live = {}
            for p, t, m, l, v in C['ev']:
                st = (t - C['t0']) / C['d']
                if 128 <= st < 256:
                    live.setdefault(p, set()).add((int(round(st)) - 128, m))
            for p in PITCHED:
                gs = {(on // spq, pitch) for on, off, pitch, vel in tracks.get(p, [])
                      if on // spq < 128}
                ls = live.get(p, set())
                print(f'  (b) {p:6s} midi={len(gs):3d} live={len(ls):3d} '
                      f'onlyMidi={len(gs-ls)} onlyLive={len(ls-gs)}')
        app.close()

if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--app-root', default=str(DEFAULT_APP_ROOT))
    a = ap.parse_args()
    main(a.app_root)
