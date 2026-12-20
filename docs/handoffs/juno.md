# JUNO lane — the Juno sound and Juno patch compatibility

Wim, 2026-12-20: "I would like the juno sound. And patch compatibility with something." After comparing the hook
voice with Synth1 and the Juno-106, Wim chose the JUNO lane over the parked mapper. Reasons: the Juno sound is the
French-touch warmth he wants; Synth1 has far more patches (~16,500 de-duplicated) but is a Nord Lead 2 copy, not a
Juno; the Juno family has enough patches once the Juno-60 clones count: Juno-106 SysEx banks (18 bytes a patch)
and TAL-U-NO-LX presets (Juno-60, hundreds of free banks, e.g. Orion-106, Reverb Machine's song recreations).
No new engine (Wim's rule: best use of the engines Dasco has): a Juno patch is a HookVoice patch.

## NEXT CHAT STARTS HERE

Stage 1 is on beta (below), waiting for Wim's ear on the three `juno-*` TODAY items. Stage 2 can start without it:

**Stage 2 — importers (lab first, then the app).**
1. `tools/juno/syx106.mjs`: parse a Juno-106 .syx (single patch = F0 41 30 ch pp + 16 params + 2 switch bytes F7;
   bank dumps from librarians) into `{lfoRate, lfoDelay, dcoLfo, dcoPwm, dcoNoise, vcfFreq, vcfRes, vcfEnv,
   vcfLfo, vcfKybd, vcaLevel, envA, envD, envS, envR, dcoSub, range, pulse, saw, chorus, pwmMode(lfo/man),
   envPol, vcaMode(env/gate), hpf}`.
2. `tools/juno/tal.mjs`: parse TAL-U-NO-LX presets (.pref, XML, 0..1 knob values) into the same object.
3. `tools/juno/map.mjs`: the one mapping Juno object → HOOK2 patch (the stage 1 params below). Curves to calibrate
   by rendering with `tools/hook-params/render.mjs` against published numbers: env times (1.5 ms..12 s, 106 spec),
   LFO 0.1..30 Hz and delay 0..3 s (106 spec), cutoff/keytrack curve (by ear and by the TAL presets' known sounds),
   VCA level → `out`, then the hook bus trim.
4. App: LOAD BANK (FULL mode, TWEAK/MY CARDS only, never dealt) reads a user's .syx or .pref file. Dasco ships only
   its own Juno patches; third-party banks stay the user's files (licence: Roland sells the factory 128; most banks
   do not allow redistribution).

## Stage 1 (beta, 2026-12-20): the Juno voice features on HookVoice

All optional patch params: a patch without them plays exactly as before (scorecard notes identical; no shipped
patch uses them). In `mi-worklet.js` HookVoice, `src/js/45-sounds.js` hookFx, documented at the JUNO block in
`src/js/44f-patch-data.js`.

| param | what | Juno |
|---|---|---|
| layer `pws` 'lfo' / 'env' / 'man', `pwd` 0..1 | PWM: width 50 % → 5 % by depth, from the Juno LFO, the filter envelope or fixed | PWM slider + LFO/MAN (ENV on the 60) |
| `jl {r, d, p, f}` | one LFO shared by all voices (phase on the clock), delay fade-in per note, pitch semitones, filter octaves | LFO rate/delay, DCO LFO, VCF LFO |
| `jenv` | the filter envelope copies the amp ADSR | one ADSR |
| `gate` | amp = gate, filter keeps its envelope | VCA GATE |
| `hpf` 0..3 | 0 bass boost, 1 flat, 2 ~250 Hz, 3 ~700 Hz one-pole, before the ladder | HPF 4 steps |
| `chm` 1 / 2 / 3 | hook chorus I 0.4 Hz, II 0.6 Hz deeper, I+II 8 Hz shallow (I/II rates as published for the Juno-60; depths by ear) | CHORUS I / II / I+II |
| `frel` | the filter envelope's own release (else the amp's) | — (from the Synth1 comparison) |

Up to 4 layers (saw, pulse, sub square at -12, noise) = one Juno DCO. Three Dasco-own patches, not dealt (not in
SOUNDS.lead): `junopoly2` JUNO POLY 106, `junopluck2` JUNO PLUCK 106 (level-matched, out 1.4: no partner sub voice,
HPF 2), `junolead` JUNO WARM LEAD. TODAY (group JUNO): `juno-poly-f84-french` (vs junopoly), `juno-pluck-f83-italo`
(vs junopluck), `juno-lead-f61-live` (vs fatsoft). Levels: tools/hook-params/render.mjs, early RMS within 2 dB.

Not done in stage 1: per-voice LFO vs the 106's single LFO retrigger (LFO TRIG); sub phase-lock to the DCO; ENV
polarity (negative filter env); key-follow curve matching. Add them only if an imported patch needs them.
