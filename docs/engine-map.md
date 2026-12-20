# Disco Dasco — synth engine structure & signal flow

Drawn from the code of the audited tree (v1.781; patch files identical in
v1.782 — see PROGRESS.md). Sources: `mi-worklet.js` (the AudioWorklet
voice engine), `src/js/40-audio.js` (graph, buses, master), `43-mi.js`
(worklet routing), `42-voices.js` (page-side voices), `41-drums.js` /
`45-sounds.js` (rendered kits, patch tables). Anything not read directly
is marked **INFERRED**.

## The one-paragraph version

Two engines share the work. A custom **AudioWorklet** (`disco-engine`,
ports of Mutable Instruments Plaits/Rings/stmlib code plus Dasco's own
voices) plays bass, chank, strings, hook, Plaits keys and the high string
line on six outputs. The **page thread** plays everything else with Web
Audio nodes: drum and percussion kits (synthesised once into sample
buffers, then played back), the non-Plaits keyboards, the old lead
sounds, and vocal/sample paths. Both engines feed per-part channel
strips (drive → LPF → HPF → EQ → pan), two bus groups (drums / music),
a shared FX core (flanger → phaser → sweep filters → tape echo → one
convolution reverb), parallel NY compression and a parallel warmth band,
and a mastering chain (sub cuts → glue compressor → tape wow/saturation
→ EQ + mid/side → air shelf → 20:1 limiter → fade → out). v1.945 (beta): the guitar amp, the bass bite and the master tape
shapers run '2x' on RICH (`ovsMode`); the hook's ladder can run as the
zero-delay `Ladder2` at 2x (`HK_ZDF`). Every other waveshaper runs at 'none'. JUNO lane (beta, 2026-12-20): HookVoice takes
optional Juno params: PWM from a shared LFO / the envelope (`pws`, `pwd`, `jl`), a one-pole HPF before the ladder (`hpf`),
one ADSR or an amp gate (`jenv`, `gate`), a filter release (`frel`); the page hook chorus has modes I / II / I+II (`chm`).

---

## 1. The worklet engine (mi-worklet.js, `disco-engine`)

Six outputs, channel counts [1, 2, 2, 2, 1, 2]:

| out | content | page destination |
|---|---|---|
| 0 | bass voice + Plaits bass (pb), mono summed | M.miBass (0.85) → bass input |
| 1 | chank (5-string KS section), stereo | M.chankPost (0.4) → guitar rig |
| 2 | chord strings (str, bus=0) + hk string pair + pull | M.miStr (0.9) → keys channel |
| 3 | hook (hook2 L/R + Plaits lead mono summed per side) | M.miLead (0.55) → lead channel |
| 4 | Plaits keys (pk), mono | M.miKeys (1.0) → keys channel |
| 5 | high strings (hs section + bus=1 str + Plaits strings ps) | M.miHs (0.9) → body EQ → hstr channel |

An output that stays silent 0.4 s is reported `quiet` and the page
**unplugs it** (and the page-side chain behind it idles); the next note
planned for it plugs it back in first (`43-mi.js`).

### 1a. Voice structures per family (worklet)

```mermaid
flowchart LR
  subgraph BASS["BASS — BassVoice (1 voice, mono)"]
    Bosc["VSO x2 + sine sub (always, gain by tone)"] --> Btone{"tone branch (18 tones)"}
    Btone --> Bf["SVF low-pass x1 (most tones) or x2 cascaded (boogie/moog/seq/wobble/taurus) + tanh drive on boogie/obx/wobble/organ/sub"]
    Bstr["BassStrings: 4 KS strings + Plucker (round/flat/mutedx + string layer on most tones)"] --> Bmix
    Bf --> Bmix["mix x per-tone out gain 0.55-0.90"]
    Benv["Env ADSR per tone (BENV) + filter env (decay only)"] -.-> Bmix
    Bmix --> OUT0["out 0"]
  end
  subgraph CHANK["CHANK — ChankVoice (5 KS strings)"]
    Cpl["Plucker per string (pick pos / noise / hold from GTRP via cfg)"] --> Cstr["MIString KS x5, per-string cents offsets -3..+3"]
    Cnz["pick noise + fret noise (SVF 2.6k / 4.3k)"] --> Cmix["strum queue: R ring / m mute / d dead, 8.5-3.5 ms sweeps"]
    Cstr --> Cmix --> OUT1["out 1 (stereo, fixed string pans)"]
  end
  subgraph HOOK["LEAD/HOOK — HookVoice x6 + DXVoice x6 (hook2 patches)"]
    Hosc["per layer (1-2): osc saw/sq/tri/sin/fm/sync/noise, BLEP-corrected; unison u<=3, detune dm[], pan pl/pr"] --> Hlad["Ladder 24 dB x2 (L/R), drive = tanh in loop, res k=res*3.9"]
    Hlad --> Hshape{"vow formants (6x SVF BP) / hol notch 1250 Hz / bits sample-crush"}
    Hshape --> Henv["Env ADSR (P.a/d/s/r) x P.out (0.3 default)"]
    Hfenv["filter env P.fa/fd/fs + vel->cut + drift (random cents + cutoff per note) + glide + vibrato (rate P.vr, depth P.vib, delay P.vd)"] -.-> Hlad
    Henv --> OUT3["out 3 (stereo)"]
  end
  subgraph STR["STRINGS — StrVoice (Rings string-synth osc)"]
    Sosc["SSO: square dark/bright + saw, registration REG (6 partials by reg 0..1)"] --> Senv["Env (a/d/s/r per call) + vibrato (depth/rate per voice)"]
    Senv --> Sbus{"bus? keys pad (out 2) or hstr layer (out 5)"}
  end
  subgraph HS["HIGH STRINGS — hs section (StrVoice x6)"]
    HSm["lead player hs (pan .62) + 4 section players hsx (random detune +-3-9 cents, 0-30 ms late, own vibrato) + hs2 octave"] --> HSens["Ensemble (3 modulated taps/side) -> SVF LP pair (hsCut)"]
    HSens --> OUT5["out 5"]
  end
  subgraph PK["PLAITS KEYS / STRINGS / BASS — LeadVoice pools"]
    Pnote["LeadVoice = Plaits engine model per kind (pk x12 keys, ps x18 strings, pb x1 bass)"] --> Pout["out 4 (keys) / out 5 (strings x0.5) / out 0 (bass)"]
  end
```

Walk-through — bass: one monophonic voice. Every tone shares the same
skeleton (variable-shape oscillator + an always-on sine sub + a
Karplus-Strong string layer for the "strings" generation of tones) and
differs by a hand-written branch: filter count/Q/cutoff law, drive,
output gain (0.55–0.90 — a 4.3 dB spread the page side then trims).
Envelopes come from one table (BENV: attack/decay/sustain/filter-decay
per tone). Detune/drift: the string layer starts a few cents sharp on
hard notes and settles (~40 ms); there is no per-note random pitch drift
in the synth branch. Voice stealing: none needed (mono); a new note
re-triggers or glides.

Walk-through — hook: the richest voice. Six HookVoices (plus six DX7
voices for the `dx` patches) in a round-robin pool; a busy pool steals
the next slot in rotation. Two layers per patch, each with up to 3
unison oscillators (BLEP-corrected saw/square — band-limited by
construction), detune pre-computed per oscillator in `hookPrep`, stereo
pan weights per oscillator. One 24 dB ladder per side with the drive
(tanh) *inside* the feedback loop; cutoff is recomputed every 16 samples
from patch cutoff × key-tracking × filter-envelope × velocity × a
per-note random drift factor (pitch drift is likewise a per-note random
multiplier, `dc`). Chorus and plate are NOT in the voice — they are
page-side sends whose levels come from the patch (cho/pl).

Walk-through — strings: two different machines share the name. The
chord/pad strings (out 2, into the keys channel) and the high line
(out 5) both use the Rings string-synth oscillator (SSO) with a
6-partial registration — **but only the out-5 path passes through the
worklet's Ensemble** (three modulated delay taps per side, LFO rates
≈0.25 Hz and ≈2.2 Hz derived from the p1/p2 increments — INFERRED from
the constants) and its own SVF low-pass pair. The out-2 pad path is
dry inside the worklet; its ensemble is the page-side keys ensemble
(below). The high-line "section" is 1 lead + 4 extra players with
random per-note detune (±3–9 cents), random 0–30 ms delays and
individual vibrato — the humanisation lives here, not in the pad.
Voice allocation: str pool of 10 (steals the oldest), ps pool of 18
(round-robin), hs fixed 6.

### 1b. ASCII version (worklet)

```
BASS   VSOx2 + sine-sub ── tone branch (SVF x1/x2, some tanh) ──┐
       KS BassStrings (4 str) ──────────────────────────────────┴─ Env(BENV) ─> out0 (mono)
CHANK  Plucker x5 ─> KS strings x5 (+pick/fret noise) ─> strum mix ─> out1 (stereo)
HOOK   layers(osc BLEP, unison<=3, detune/pan per osc) ─> Ladder L/R (drive in loop)
         [vowel formants | hollow notch | bit crush] ─> Env x P.out ─> out3 (stereo)
       DX7 6-op (dx patches) ─> softclip ─> gain ────────────────┘ (same out3)
STR    SSO (registration) ─> Env+vibrato ─> out2 (pad, dry) or out5 (line)
HS     6x StrVoice (detune/delay/vibrato per player) ─> Ensemble ─> SVF LP ─> out5
PLAITS LeadVoice pools: pk x12 ─> out4 | ps x18 (x0.5) ─> out5 | pb x1 ─> out0
```

---

## 2. Page-side voices (Web Audio nodes / cached renders)

```mermaid
flowchart LR
  subgraph DRUMS["DRUMS + PERC — rendered kits"]
    DK["renderKit(name): DSP recipes per voice (kick/sine drop, snare noise+tone, hats 808 cymbal partials CYM808...) -> AudioBuffers (seeded renderRng)"] --> Dplay["hit(): BufferSource + gain + pan (+ kick -> kickSh tanh -> kickOut 0.85; open hat -> ohIn 1.7 pan -0.45)"]
    PK["renderPerc(name): same idea per perc voice"] --> Pplay["partyHit(): BufferSource per voice"]
  end
  subgraph KEYS["KEYS (non-Plaits)"]
    KR["rhodesChord / wurliChord / dxChord / clavChord (45-sounds) + pianoChord / m1PianoChord / bitStrChord (42-voices)"] --> KC["cachedVoice(): each chord/note rendered ONCE into a buffer (NOTE_CACHE), replayed as samples"]
  end
  subgraph LEADOLD["LEAD (old sounds, HOOK_MAP fallbacks)"]
    LO["leadNote(): worklet LeadVoice kinds (LEADP) or cached voices (housePianoNote...)"] --> Lout["-> M.lead input"]
  end
  subgraph HSTR["HSTR specials"]
    HS2["STRP stab/line/swell functions: pizz (pluckNote KS page-side), harp (harpNote), orch (orchHit), glass/marimba/celesta..."] --> Hout["-> M.hstr input (INFERRED: via part input gain)"]
  end
```

Walk-through: drums and percussion are **sample-playback families** —
the "patch" is a render recipe executed once per kit (seeded, so a kit
renders byte-identical every time), cached, and played as buffers. Most
non-Plaits keyboards and several lead sounds are also rendered once per
note/chord into the NOTE_CACHE and replayed — their per-note behaviour
(envelope, filter) is baked at render time. This is why the audit's
static pass for these families reads recipes, not runtime parameters.

ASCII:

```
DRUMS  DSP recipe ─renderKit─> buffers ─hit()─> drum input (kick via tanh shaper)
PERC   recipe ─renderPerc─> buffers ─partyHit()─> perc input
KEYS   chord fns ─cachedVoice─> buffers ─> keys input   (Plaits keys come from worklet out4)
LEAD   old ids ─> worklet LeadVoice / cached voices ─> lead input
HSTR   STRP special fns (page KS plucks etc.) ─> hstr input
```

---

## 3. Channel strips and buses (40-audio.js, per part p in PL)

Every part, pitched or not, passes the same strip design (order as
built):

```
part input M[p] (bus gain M.BG[p])
  -> gate (mute/solo)
  -> [drums: dyn gain] [keys/hstr/chank: yield gain + highshelf]
  -> [bass/keys/chank/perc: synergy bd gain]
  -> GRIT WaveShaper (per-part curve from setDrive/gritOf; oversample 'none' INFERRED — never set on these shapers)
  -> part LPF (lpfEff: LPF_DEF x LPMUL[patch] x pack air; slow beat-stepped drift on chank/keys/lead/hstr)
  -> [shape nodes if SND_SHAPE]
  -> part HPF (perc 120 / chank 220 / keys 260 / lead 180 / hstr 240; none for drums/bass)
  -> part EQ extras:
       keys: -2 dB @500, body @230 (keysBody), -1.5 dB @3k, keysDuck
       chank/keys/lead: +2.5/+2.5/+0.5 dB highshelf 4.5k; +1/+2.5/+1.5 dB @1.1k
       bass: lowshelf 60 Hz -3.5 dB; then +1 dB @90, -3 dB @250 (bassLM),
             +4.5 dB @700 (bassPr), compressor (-20, 4:1), bassMove LP, bassDuck, x0.62
             + BASS BITE sidechain: bass -> HP220 -> tanh shaper -> HP400/LP1500 -> bite gain (0.52 x per-tone factor) -> into the same compressor
       drums: lowshelf 55 Hz -4.5 dB, x1.33; parallel crush: comp (-32, 8:1) x0.3 -> drumBus
       perc: x1.19, lows mono-summed
       lead: HP 170 (2nd), -3 dB @320, compressor (-20, 3:1), hookLift gain,
             WIDE: dry pan -0.28 + 16 ms wobble-delayed copy x0.34 pan +0.8
  -> pan (chank -0.5, keys +0.25, lead +0.05, hstr +0.5)
  = M.post[p]  (the stem tap point for exports)
  -> per-part pump gain (sidechain duck under kick, pumpAt) 
  -> drums -> M.cut -> drumBus ; perc -> monoLows -> M.cut ; others -> M.pump
M.pump -> sweepLP (20k) -> lmCut (-4 dB @320) -> musicBus
```

Worklet destinations land in front of these strips: miBass 0.85 →
bassIn (G 0.8 → bass tanh shaper (tanh 1.8 curve) → M.bass); miStr 0.9
and miKeys 1.0 → M.keys input, miStr also feeds the keys ensemble
(3 modulated delays 7/11/15 ms at 0.53/0.81/1.23 Hz, wet 0.3) and a
4-allpass keys phaser (gated); miHs 0.9 → body EQ (280 Hz / −1.1 k /
2.8 k / 9 k shelf, only for orchestral string sounds) → M.hstr;
miLead 0.55 → M.lead, plus hook chorus send (Juno-style dual BBD,
level = patch cho via hookFx) and hook plate send (level = patch pl);
chankPost 0.4 → pickup comb → HP300 → +5 dB @2.6k → LP7500 → wah
(gated) → guitar input: Dyna-style comp (−26, 4.5:1) → makeup 0.34 →
pre 1.25 → amp WaveShaper (asymmetric tanh, **oversample '2x'** on
RICH, 'none' on LIGHT) → cab EQ (HP90, −3 @450, +3 @2300, LP 5.2k +
6.8k) → post 0.6 → double-track (21 ms wobble copy, gated) + chorus
(6 ms, wet 0.45) → M.chank. Slapback (95 ms) feeds back into the pump
bus.

ASCII (strips):

```
worklet out0 ─0.85─> bassIn 0.8 ─tanh─> M.bass ─┐
page drums ────────> M.drums ───────────────────┤
page perc ─────────> M.perc ────────────────────┤   strip per part:
worklet out1 ─0.4──> gtr rig (comp/amp/cab) ────┤   gate → yield/synergy → GRIT shaper
worklet out2/out4 ─> M.keys (+ensemble/phaser) ─┤   → LPF(drift) → HPF → EQ extras
worklet out3 ─0.55─> M.lead (+cho/pl sends) ────┤   → pan = M.post[p] → pump duck
worklet out5 ─0.9──> body EQ ─> M.hstr ─────────┘   → drumBus (drums) / musicBus (rest)
```

---

## 4. FX core, sends and the master chain

```mermaid
flowchart LR
  drumBus --> dDry["dry (scene gain)"] --> master
  drumBus --> dFx --> fxIn
  musicBus --> mDry["dry (scene gain)"] --> master
  musicBus --> mFx --> fxIn
  musicBus --> NY["NY parallel: comp -34 dB 8:1 -> x0.12"] --> master
  musicBus --> WARM["WARMTH parallel: BP 150-600 Hz -> tanh(3x) -> x0.04 (after x2.2 in)"] --> master
  POSTS["M.post: keys .20 / hstr .22 / lead .16 / chank .14"] --> ROOM["ROOM: 4 early reflections 11-29 ms, LP 3.8k, wet 0.4"] --> musicBus
  fxIn --> FL["flanger (4 ms, fb .2, gated)"] --> PH["phaser 4x allpass (fb .45, gated)"] --> SW["sweep LP 20k -> HP 20 (only in path when FILTER fx on)"] --> fxOut
  fxOut --> ECHO["tape echo: delay (tempo), fb .4 via LP 2.8k, out .8"] --> master
  fxOut --> VERB["ONE reverb: Convolver, spaceIR = hall + plate shimmer (~24x17 m hall), return HP 240"] --> master
  PLATEIN["plate input bus: per-part plSend (setSpace/SPACE per part) + snare send .6 + hook hkPl (patch pl) -> HP 380 -> x0.45"] --> VERB
  ECS["per-part ecSend -> echo"] --> ECHO
  LEADECHO["lead -> leadEcho (era gain) -> HP300/LP2600 -> echo"] --> ECHO
  LPP["lead -> ping-pong (fb .38 via LP 4k, pans -/+0.75)"] --> musicBus
  master["M.master x0.31"] --> SUBC["HP 35 x2 (24 dB/oct) -> HP 20"] --> MONO["monoLows"] --> GLUE["glue comp -11.5 dB, 2.1:1, knee 8, 20/250 ms"] --> WOW["wow delay 6 ms (+-0.28 ms @0.55 Hz, +-0.04 @6.3 Hz)"] --> TAPE["tape WaveShaper (oversample NONE) + bump +0.5 dB @95 + LP 14k"] --> EQ["lowshelf 110 -2 dB -> lowshelf 55 -0.5 -> +1 @500 -> +1.5 @900 -> +2.5 @5k"] --> MS["mid/side: side -1.5 dB @1k, side +2 dB shelf 8k; air shelf 9k +2 dB"] --> LIM["M.comp: -2 dB, 20:1, 2/100 ms"] --> FADE["fade gain"] --> OUT["M.out -> destination (export tap = M.out)"]
  HISS["vinyl hiss -> M.comp (always present at gain 0 unless vinyl on) INFERRED"] -.-> LIM
```

Walk-through: there is exactly **one reverb** since v1.425 — a
convolver whose impulse (spaceIR) blends a modelled hall with plate
shimmer; what used to be the plate is now an *input bus* into it
(per-part space sends, the snare send at 0.6, and the hook's own pl
send), through a 380 Hz cut at 0.45. On LIGHT the convolver is swapped
for the Dattorro plate worklet (dd-plate, ~1.1 s). Echo is a single
tempo delay (feedback through a 2.8 kHz low-pass, out 0.8) fed by
per-part ec sends and a darkened lead send; the lead also has its own
ping-pong. The FX scene (S.fx) sets the drum/music dry-vs-fx balance
(dDry/mDry vs dFx/mFx) — **in the default scene the buses run through
the FX core** (dDry/mDry start at 0 — INFERRED as scene-dependent).
Master: everything sums at M.master (×0.31) — including the NY and
WARMTH parallel returns — then sub cuts, glue, wow, tape, EQ, M/S,
air, the 20:1 M.comp, fade, out. The Gliss-style lookahead limiter
(tplSetup, 3 ms lookahead, true-peak, ceiling -1 dB) is on the live
master on RICH: once its worklet loads it replaces M.comp (peakGain ->
TPL -> fade -> out; v1.433). LIGHT keeps M.comp.

ASCII (master):

```
drums ─> drumBus ─┬─ dry ────────────────────────────────┐
                  └─ fx ─> fxIn ─> flanger ─> phaser ─> sweep ─> fxOut ─┬─> echo ─┐
music ─> musicBus ─┬─ dry ────────────────────────────────┤               └─> verb ─┤
                  ├─ NY comp x0.12 ───────────────────────┤                         │
                  ├─ WARMTH band x0.04 ───────────────────┤    plate-in sends ─> verb
                  └─ fx ─> fxIn (shared)                  │    ec sends ──────> echo
post[p] ─> ROOM early reflections ─> musicBus             │
                                                          v
   M.master x0.31 → HP35 x2 → HP20 → monoLows → GLUE comp → wow → TAPE shaper
   → LP14k → EQ (110/55 shelves, 500/900/5k peaks) → M/S + air 9k → M.comp 20:1
   → fade → M.out → destination
```

---

## 5. Engine-level facts the map exposes

- **Oversampling:** guitar amp shaper '2x' (RICH) / 'none' (LIGHT);
  v1.945 beta: bass bite and master TAPE '2x' on RICH (`ovsMode`, `OVS_OLD`),
  v1.947 beta: the hook FILTER knob drives the ladder cutoff via hkcut (`fladMul`, `FLAD_OLD`),
  the hook ladder as `Ladder2` at 2x (`HK_ZDF`, `HKZDF_OLD`).
  Every other WaveShaper — per-part GRIT, bass shaper,
  WARMTH band — never has `oversample` set, so it runs
  'none' (aliasing possible at high drive/high frequency; the tape and
  grit curves are gentle tanh, which mitigates but does not remove it).
  Oscillators: worklet VSO/SSO/HookVoice are BLEP-corrected
  (band-limited); the DX7 voices are sine-based (no aliasing issue);
  page-side OscillatorNodes are native (band-limited).
- **Detune/drift:** hook = per-note random pitch multiplier (patch
  `drift`) + per-note random cutoff factor; bass strings = pitch-sharp
  attack settle + fixed mode; chank strings = fixed per-string cents
  [−3, +2, −1.5, +3, −2] × G.tune + hard-pick bend; hs section = random
  per-note detune ±3–9 cents + random vibrato; part LPFs drift in
  beat steps (DRIFT table); master wow = ±0.28 ms delay wobble.
  v1.945 beta: HOOK WANDER (`HK_WALK`) walks held hook notes' pitch and
  cutoff slowly (scaled by the patch drift). Otherwise there is **no global slow oscillator drift** (no analog-style random
  walk) except the chank intonation walk in the worklet (±8 cents,
  ~0.5 s steps, `orc` voices only — INFERRED scope).
- **Voice allocation/stealing:** hook2 pool 6+6 (round-robin, steals
  rotation slot when full); Plaits keys 12, Plaits strings 18
  (round-robin); chord strings 10 (steals oldest); hs section fixed;
  bass/chank mono/poly-5 fixed. Late notes >60 ms are dropped in the
  worklet (strings exempt since v1.758).
- **Always-on:** master chain incl. wow LFOs, tape, M/S; the hiss
  source (gain 0 unless vinyl on); hook chorus LFO (gated by fxGate
  when unused); keys ensemble LFOs (3, or 1 on LIGHT); per-part GRIT
  shapers sit in every strip whether or not the part's grit is 0
  (INFERRED: setDrive still routes through the shaper node).
- **Quiet-output unplugging** (worklet → page) means silent families
  cost ~nothing — and that a render/measurement that opens a sheet or
  blocks start() can capture a graph whose outputs are unplugged
  (the chat-listen trap).
- **LIGHT engine** (ecoFx): plate worklet instead of convolver,
  1 ensemble copy instead of 3, amp oversample 'none', HK_LIGHT caps
  hook unison at 2 and runs one shared ladder mono, no mid/side EQ
  path in the master, strings section reduced (lpStr: 2 players,
  ens2 bypassed). Exports always render RICH.
