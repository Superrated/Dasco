# hook-params — judge the hook patches from their parameters

No browser. The app's own voice engine (`mi-worklet.js`) runs in Node and plays every HOOK2 patch on a
fixed phrase with fixed dice; the result is measured.

    node tools/hook-params/dump.mjs      # hook2.json: the patch table as the app holds it after load
    node tools/hook-params/render.mjs    # measure.json: render + measure every patch (~1 min)
    python3 tools/hook-params/assess.py  # the table (assess.txt) and assess.json
    OVR=tools/hook-params/thick-ovr.json node tools/hook-params/render.mjs && python3 tools/hook-params/cmp.py
                                         # before/after of a patch change (values AFTER the x0.7 hook rule);
                                         # thick-ovr.json = the fifteen THICK_NEW upgrades, result in upgrade-before-after.txt

Per patch: how many harmonics the filter passes on a held note at C4/C5/C6 (the engine's cutoff formula),
the share of energy above 5.5x the note (`up%`), the 2-5 kHz share in the sustain and the attack, attack
time, what is left in the gaps of an 8th-note line (`gap`), level, and a six-point check against the warm
recipe written in 44f-patch-data.js (3+ detuned saws, filter mostly closed, slow filter decay, chorus, a
little drive, a low layer).

Limits — read before trusting a flag:
- Covered: the voice, its partner layer, the hook bus low-pass. NOT covered: chorus, plate, echo, channel
  strip, master (page-side nodes), so width and wash are not judged. housepiano / dxclav / dxclav3 play off
  this engine and are skipped.
- The thresholds in assess.py are uncalibrated guesses. The six HOOK SOUND pairs in TODAY (v1.918) are the
  calibration; fit the thresholds to those picks before acting on a flag.
- Rank agreement with the 2026-12-13 browser audit is moderate (0.54 on brightness); that audit used
  another phrase and older patch values, so it is not a clean check. A same-phrase Chrome render is.
- A diagnostic, never a gate (CLAUDE.md: one ruler for sound).

## ref/ — reference numbers from a real patch bank

    git clone --depth 1 https://github.com/kayrockscreenprinting/ultramaster_kr106 /somewhere
    KR106=/somewhere/ python3 -I tools/hook-params/ref/juno.py Brass,Lead   # the Juno-106 factory bank on our ruler
    KR106=/somewhere/ python3 -I tools/hook-params/ref/cmp_juno.py          # filter opening over time, theirs and ours

The clone is read as data, nothing in it is run. Findings: `docs/hook-patch-reference.md`.
