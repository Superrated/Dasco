# JUNO lane — the Juno sound and Juno patch compatibility

Wim, 2026-12-20: "I would like the juno sound. And patch compatibility with something." After comparing the hook
voice with Synth1 and the Juno-106, Wim chose the JUNO lane over the parked mapper. Reasons: the Juno sound is the
French-touch warmth he wants; Synth1 has far more patches (~16,500 de-duplicated) but is a Nord Lead 2 copy, not a
Juno; the Juno family has enough patches once the Juno-60 clones count: Juno-106 SysEx banks (18 bytes a patch)
and TAL-U-NO-LX presets (Juno-60, hundreds of free banks, e.g. Orion-106, Reverb Machine's song recreations).
No new engine (Wim's rule: best use of the engines Dasco has): a Juno patch is a HookVoice patch.

## NEXT CHAT STARTS HERE

**Stage 2b is on beta (v1.989), waiting for Wim's ear:** 11 hook sounds upgraded from TAL-U-NO-LX reference presets,
TODAY group JUNO UPGRADE (`juno-up-*`, 11 items) after the stage 1 `juno-*` three. After the ratings: a clear win
replaces the old sound's values in its entry (`44f-entries.js`) (keep the id, so saved grooves and cards keep working), a loss drops its
`<id>T`, a draw gets one more listen. Then: more upgrades from Wim's own banks (Orion-106, the 106 factory set),
or stage 2c, the app's LOAD BANK.

**Stage 2b — how the upgrades were made (Wim 2026-12-20: "start with upgrading existing patches with tal u no lx patches").**
Source: Reverb Machine's free Synth Sounds Collection v16.1 (Wim's upload; 112 TAL presets, kept out of the repo).
- `tools/juno/tal.mjs` reads `.pjunoxl` / `.pref` into Juno units (curves: the file's header, Juno-60 measurements as
  published in the Hera emulation) and a HookVoice patch. VCA 0 = GATE and PWM 0 = LFO were read from the presets.
- `tools/juno/upgrade.mjs` holds the 11 picks (Dasco id → reference + reason; record in `tools/juno/upgrades.json`) and
  wrote `src/js/44g-tal-upgrades.js` (since SOUND BANKS stage 1: entries with `cand: 1` in `44f-entries.js`; the script now writes raw values to `tools/juno/upgrade-out.json`): `<id>T` = the reference's Juno voice + the old sound's name, velocity, glide,
  plate; level matched by render (early RMS, C4/C5) and the old sound's LEAD_TRIM_323 trim. Not dealt.
- The hook rule still applies (cut x0.7, 45-sounds.js) like every hook sound. New worklet param `hph` = HPF in Hz.
- Known differences: the old sounds' partner voices (LEAD_PARTNER, e.g. JUNO PLUCK's sine sub) do not play on `<id>T`;
  many references use release 0 (the Juno's gate feel), so notes stop short; plucks decay to silence (sustain 0).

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
4. App: LOAD BANK (FULL mode, TWEAK/MY CARDS only, never dealt) reads a user's .syx or .pref file. **Built for TAL presets (SOUND BANKS stage 5, beta v1.997: `56c-load-bank.js`, BANK B in the hook's SOUND sheet); .syx to come.** Dasco ships only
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

**Stage 1+ (beta, 2026-12-20, Wim: "Redo or extend stage 1"):** all optional, every one of the 75 patches renders
bit-identical before and after (`node tools/juno/same.mjs <old worklet>`, the gate for any new voice param).

| param | what | Juno | measured (probe in the commit message) |
|---|---|---|---|
| `dco: 1` | saw, pulse and sub start in phase each new voice, the sub at half the phase (flips where the saw resets) | one DCO | note-to-note level spread 0.11 -> 0.07 dB on saw + sub: small, it fixes the blend, not the level |
| `jl.w: 'tri'` | triangle LFO | the 60/106 LFO is a triangle | - |
| `jl.t: 1` | LFO TRIG: each note starts its LFO at zero | per-note sync (Juno-60 trig) | - |
| `fe < 0` | inverted filter envelope: the filter closes from `cut` | ENV polarity | brightness attack/held: +3 = 0.113/0.057, -3 = 0.052/0.103 |
| `kt` | KYBD, already in place: 1 = octave per octave at C4, the same reference as the Hera cutoff curve | VCF KYBD | - |

`tools/juno/tal.mjs` now writes `dco: 1`, a triangle `jl` and a negative `fe` for new imports. `upgrade.mjs` strips them,
so the 11 stage 2b patches stay exactly as rated in TODAY. Left out: the 106's LFO delay that only restarts once every
key is up (needs shared voice state); add it if an imported patch needs it.
