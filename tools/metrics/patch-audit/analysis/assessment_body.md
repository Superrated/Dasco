### bass — assessment table (21 patches)

| patch | LOUD | F0 | STER | WASH | SUB | HYG |
|---|---|---|---|---|---|---|
| boogie | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| flat | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| fm | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| juno | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ |
| moog | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| muted | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| mutedx | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| obx | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| odyssey | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| organ | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| plfm | ⚑ | ⚑ | ✓ | ⚑ | – | ✓ |
| round | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| saw | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| seq | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| sh101 | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ |
| slap | ✓ | ⚑ | ✓ | ✓ | – | ✓ |
| steel | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| sub | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| taurus | ✓ | ✓ | ✓ | ✓ | – | ✓ |
| vabass | ✓ | ⚑ | ✓ | ✓ | – | ✓ |
| wobble | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

- **juno** SUB ⚑ [M] sub (20–60 Hz) share 0.124 vs family median 0.002 (§2 flag: sub energy below the musical note — sub-osc design, watch) — §6 mode: *sub rumble risk*
- **plfm** LOUD ⚑ [M] rms -15.6 dB, +3.0 vs family median (§5: outlier + ≥2 dB materiality)
- **plfm** F0 ⚑ [M] f0 prominence 11.1 dB (family min zone); 60–120 Hz share 0.025 vs §2 'strong f0' (family median 0.29) — f0 present but weak (§1.1; §6 'thin / no weight') — §6 mode: *thin / no weight*
- **plfm** WASH ⚑ [P] floor ratio 0.357 vs family 0.109 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **sh101** SUB ⚑ [M] sub (20–60 Hz) share 0.129 vs family median 0.002 (§2 flag: sub energy below the musical note — sub-osc design, watch) — §6 mode: *sub rumble risk*
- **slap** F0 ⚑ [M] f0 prominence 10.6 dB (family min zone) — slap character is bright by §2 choice; f0 prominence is the family minimum, watch only — §6 mode: *thin / no weight*
- **vabass** F0 ⚑ [M] 60–120 Hz share 0.005 vs §2 'strong f0' (family median 0.29) — f0 present but weak (§1.1; §6 'thin / no weight') — §6 mode: *thin / no weight*
- **wobble** SUB ⚑ [M] sub (20–60 Hz) share 0.184 vs family median 0.002 (§2 flag: sub energy below the musical note — sub-osc design, watch) — §6 mode: *sub rumble risk*

#### bass vs the reference — family summary

The Minimoog recipe (§2A) is half architecture, half option. The
f0 insurance *is* architectural — every tone carries an always-on sine
sub (ENGINE-MAP) — and 18 of 21 tones honour it (family low-band
median 0.29, f0 prominence median 17 dB, tight levels). The two
failures, plfm and vabass, are model voices (Plaits FM / VA) whose
energy lives above the fundamental despite the sub: the recipe is
present, the voicing defeats it. The fatness mechanism — mixer drive
*before* the ladder — exists only per-tone (tanh on boogie/obx/
wobble/organ/sub; cascaded ladder on five tones); most tones run a
single SVF with no drive, so "fat" is a per-tone choice, not the
family architecture. Resonance-vs-body (§8 case 1) cannot be judged
per tone: BENV/resonance data was not in the census dump (see gaps).
The sub trio (juno/sh101/wobble) are sub-oscillator designs doing
what their hardware does; §2's rumble flag stays a watch because the
master chain restrains exactly that band.

### keys — assessment table (19 patches)

| patch | LOUD | HARS | STER | WASH | HYG |
|---|---|---|---|---|---|
| bitstr | ✓ | ✓ | ✓ | ✓ | ✓ |
| brass | ✓ | ✓ | ✓ | ✓ | ✓ |
| choir | ✓ | ✓ | ✓ | ✓ | ✓ |
| clav | ✓ | ✓ | ✓ | ✓ | ✓ |
| dxep | ✓ | ✓ | ✓ | ⚑ | ✓ |
| fmclav | ✓ | ✓ | ✓ | ✓ | ✓ |
| fmep | ✓ | ✓ | ✓ | ✓ | ✓ |
| m1piano | ✓ | ✓ | ✓ | ✓ | ✓ |
| meanorgan | ✓ | ✓ | ✓ | ✓ | ✓ |
| organ | ✓ | ✓ | ✓ | ✓ | ✓ |
| pad | ⚑ | ✓ | ✓ | ✓ | ✓ |
| piano | ✓ | ✓ | ✓ | ✓ | ✓ |
| rhodes | ✓ | ✓ | ✓ | ✓ | ✓ |
| squelch | ✓ | ✓ | ✓ | ✓ | ✓ |
| strings | ⚑ | ✓ | ✓ | ✓ | ✓ |
| vapoly | ✓ | ✓ | ✓ | ✓ | ✓ |
| vasyncs | ✓ | ✓ | ✓ | ✓ | ✓ |
| vibes | ✓ | ✓ | ✓ | ✓ | ✓ |
| wurli | ✓ | ✓ | ✓ | ✓ | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

- **dxep** WASH ⚑ [P] floor ratio 0.551 vs family 0.138 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **pad** LOUD ⚑ [M] rms -24.8 dB, -7.7 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *buried*
- **strings** LOUD ⚑ [M] rms -27.9 dB, -10.8 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *buried*

#### keys vs the reference — family summary

This family contains two different reference instruments
(tine Rhodes/Wurlitzer and DX electric piano) plus clav, organs and
pads — and its medians are set by the dark half. The harsh median
(0.0078) makes every honest clav/EP look defective *relatively*;
against the doc they are conformant: clav's energy sits in its
documented 800 Hz–3 kHz working band (harsh share 0.114, centroid
1211 Hz), and fmclav/fmep carry DX brightness, which §8 case 4
establishes as a different instrument's identity, not a defect. What
the doc does convict: the sustain pair (pad, strings) sit 8–11 dB
under the family and cannot do §2's job — harmonic body in the
middle register — from down there; and dxep's ring drowns its own
attacks (floor 0.551 with crest 3.9 dB *under* the family median),
where rhodes' equally long ring (floor 0.503, crest 14.9 ≈ median)
is the tine design working as §2A describes. The Rhodes identity
test itself — bell partials decaying faster than f0 — is unjudgeable
from phrase metrics (see gaps). Keys has no per-patch parameter
census (sample/Plaits voices), so §1.3–§1.6 rest on metrics from a
single dense phrase.

### lead — assessment table (61 patches)

| patch | LOUD | F0 | HARS | STER | WASH | ATK | REL | DYN | TUNE | DRIFT | CHOR | HYG |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| acidline | – | – | – | – | – | ✓ | – | ✓ | – | – | – | – |
| breathlead | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| dxbell | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | – | – | – | ✓ |
| dxbrass | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| dxclav | ✓ | ✓ | ⚑ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| dxclav3 | ✓ | ✓ | ⚑ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| dxepiano | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| dxfullstr | ✓ | ✓ | ✓ | ✓ | ⚑ | – | – | ✓ | – | – | – | ✓ |
| dxhammond | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| dxstrings | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| dxtrumpet | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | – | – | – | ✓ |
| fatsoft | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | ⚑ | – | ✓ |
| flute | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| fmgrowl | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| fmpluck | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| fmsax | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| fmwah | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| frenchfilter | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | – | – | ✓ |
| garageorgan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| glasskeys | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | – | – | – | ✓ |
| glowkeys | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| hornens | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | – | ✓ | – | – | – | ✓ |
| housepiano | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ⚑ | – | – | – | ✓ |
| italosq | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| junopluck | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| junopoly | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | ⚑ | ✓ |
| kalimba | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| lofisq | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | ⚑ | – | ✓ |
| lofistab | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ⚑ | ⚑ | – | ✓ |
| m1organ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| minilead | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| moroder | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| nupluck | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| obbrass | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | – | ✓ | – | – | – | ✓ |
| odyssey | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| p5brass | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | – | ✓ | – | – | – | ✓ |
| pBell | – | – | – | – | – | ✓ | – | ⚑ | – | – | – | – |
| pClick | – | – | – | – | – | ✓ | – | ⚑ | – | – | – | – |
| pStr | – | – | – | – | – | ⚑ | ⚑ | ⚑ | – | – | – | – |
| pSub | – | – | – | – | – | ✓ | – | ⚑ | – | – | – | – |
| pWide | – | – | – | – | – | ✓ | – | ⚑ | – | – | – | – |
| pluckbell | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| polystab | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | – | – | ✓ |
| quack | ⚑ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| ridestab | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | ⚑ | – | ✓ |
| samplerpoly | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| silkpoly | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ⚑ | ✓ | – | – | ⚑ | ✓ |
| softhorns | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | – | ✓ | – | – | – | ✓ |
| solinalead | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | ⚑ | ✓ |
| spacelead | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ⚑ | ✓ | – | – | – | ✓ |
| steelpan | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ⚑ | ✓ | – | – | – | ✓ |
| sublead | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| supersaw | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ⚑ | – | – | ✓ |
| synclead | ✓ | ✓ | ⚑ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| talkbox | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| tapekeys | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | ⚑ | – | ✓ |
| velvetstab | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ⚑ | – | ✓ |
| voxsynth | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| warmbrass | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | – | ✓ | – | ⚑ | – | ✓ |
| whistle | ⚑ | ⚑ | ✓ | ✓ | ✓ | ✓ | – | ✓ | – | – | – | ✓ |
| widestab | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ⚑ | ✓ | ⚑ | – | – | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

- **dxbell** REL ⚑ [P] release 0.6 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **dxclav** HARS ⚑ [M] harsh share 0.237 (§1.2; §6 'tiring over a loop') — §6 mode: *tiring / harsh*
- **dxclav3** HARS ⚑ [M] harsh share 0.251 (§1.2; §6 'tiring over a loop') — §6 mode: *tiring / harsh*
- **dxfullstr** WASH ⚑ [P] floor ratio 0.123 vs family 0.019 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **fatsoft** DRIFT ⚑ [P] drift 0.7 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **glasskeys** REL ⚑ [P] release 0.5 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **hornens** ATK ⚑ [P] attack 25 ms — between the §3B zones (stab ≤10 ms; swell 50–200 ms); legitimate for a swell, fails if dealt as a stab — §6 mode: *swell attack (role-dependent)*
- **housepiano** DYN ⚑ [P] no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)
- **junopoly** CHOR ⚑ [P] chorus 0.85 (census max zone, median 0.3) (§1.8/§2: depth that can beat chords out of tune)
- **lofisq** DRIFT ⚑ [P] drift 1.0 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **lofistab** TUNE ⚑ [P] layer detune 16¢ — above §3B's 5–15¢ warmth band
- **lofistab** DRIFT ⚑ [P] drift 1.0 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **obbrass** ATK ⚑ [P] attack 30 ms — between the §3B zones (stab ≤10 ms; swell 50–200 ms); legitimate for a swell, fails if dealt as a stab — §6 mode: *swell attack (role-dependent)*
- **p5brass** ATK ⚑ [P] attack 40 ms — between the §3B zones (stab ≤10 ms; swell 50–200 ms); legitimate for a swell, fails if dealt as a stab — §6 mode: *swell attack (role-dependent)*
- **pBell** DYN ⚑ [P] no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)
- **pClick** DYN ⚑ [P] no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)
- **pStr** ATK ⚑ [P] attack 220 ms on a hook patch (§1.3: cannot phrase at tempo) — §6 mode: *slow attack*
- **pStr** REL ⚑ [P] release 0.6 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **pStr** DYN ⚑ [P] no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)
- **pSub** DYN ⚑ [P] no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)
- **pWide** DYN ⚑ [P] no vel parameter in census (§1.5 fail sign: accents cannot change timbre via this table)
- **quack** LOUD ⚑ [M] rms -25.3 dB, -5.7 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *buried*
- **ridestab** DRIFT ⚑ [P] drift 0.8 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **silkpoly** WASH ⚑ [P] floor ratio 0.106 vs family 0.019 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **silkpoly** REL ⚑ [P] release 0.6 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **silkpoly** CHOR ⚑ [P] chorus 0.8 (census max zone, median 0.3) (§1.8/§2: depth that can beat chords out of tune)
- **softhorns** ATK ⚑ [P] attack 50 ms — swell zone (§2A/§3B: 50–200 ms); legitimate for a swell, fails if dealt as a stab — §6 mode: *swell attack (role-dependent)*
- **solinalead** CHOR ⚑ [P] chorus 0.95 (census max zone, median 0.3) (§1.8/§2: depth that can beat chords out of tune)
- **spacelead** WASH ⚑ [P] floor ratio 0.089 vs family 0.019 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **spacelead** REL ⚑ [P] release 0.6 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **steelpan** WASH ⚑ [P] floor ratio 0.107 vs family 0.019 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **steelpan** REL ⚑ [P] release 0.6 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **supersaw** TUNE ⚑ [P] layer detune 18¢ — above §3B's 5–15¢ warmth band
- **synclead** HARS ⚑ [M] harsh share 0.151 (§1.2; §6 'tiring over a loop') — §6 mode: *tiring / harsh*
- **tapekeys** DRIFT ⚑ [P] drift 1.0 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **velvetstab** DRIFT ⚑ [P] drift 0.8 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **warmbrass** ATK ⚑ [P] attack 60 ms — swell zone (§2A/§3B: 50–200 ms); legitimate for a swell, fails if dealt as a stab — §6 mode: *swell attack (role-dependent)*
- **warmbrass** DRIFT ⚑ [P] drift 0.9 = census outlier (median 0.375); per-note random pitch — cents conversion not in audit data (§1.6, PROXY only)
- **whistle** LOUD ⚑ [M] rms -25.4 dB, -5.8 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *buried*
- **whistle** F0 ⚑ [M] low-mid share 0.0001 — no body under the f0 (§1.1/§2 lead job) — §6 mode: *no body*
- **widestab** WASH ⚑ [P] floor ratio 0.100 vs family 0.019 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **widestab** REL ⚑ [P] release 0.5 s in census (§1.9: spans ~5 steps of the 16th grid at disco tempo) — §6 mode: *chord-change smear*
- **widestab** TUNE ⚑ [P] layer detune 23¢ exceeds §3B's >20¢ 'washes chords' line (orientation) — §6 mode: *detune wash*

#### lead vs the reference — family summary

Attack discipline is the family's strength: median census
attack 5 ms, and every stab-named patch sits at 1–4 ms — squarely in
the §2A stab zone, family-wide; the §6 "swell on a stab" failure
occurs nowhere among the stabs. The width recipe deviates from the
Prophet reference (§2A): median layer detune is 0¢ — width is bought
from the page-side Juno-style dual-BBD chorus (cho median 0.3), not
from two-saw beating — so pitch centres are stable, and only the
skip-listed widestab (23¢) crosses §3B's wash line. The FM subset
breaks §1.10 as a group (brightness that grows with pitch; the
audit's engine suspect #1, confirmed against the doc). The wash
cluster is parameter-true: releases of 0.5–0.6 s plus chorus outliers,
double-flagged in both passes. Six HOOK2 patches (acidline, pBell,
pClick, pStr, pSub, pWide) were never rendered — census-only rows
above; pStr is the worst of them on paper (220 ms attack, 0.6 s
release, no vel). The DX subfamily sits outside the HOOK2 vel system
entirely (DXVoice path) — a census blind spot, not a defect.

### hstr — assessment table (17 patches)

| patch | LOUD | F0 | HARS | STER | WASH | CONS | ATK | HYG |
|---|---|---|---|---|---|---|---|---|
| celesta | ✓ | ✓ | ⚑ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| glass | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ✓ | ✓ |
| harp | ✓ | ✓ | ✓ | ✓ | ⚑ | ⚑ | ✓ | ✓ |
| juno | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ |
| marimba | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| obx | ✓ | ✓ | ⚑ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| orch | ✓ | ✓ | ⚑ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| pbrsec | ⚑ | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| pfmstr | ⚑ | ✓ | ✗ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| philly | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| pizz | ⚑ | ✓ | ⚑ | ✓ | ✓ | ✓ | ✓ | ✓ |
| polysix | ✓ | ✓ | ⚑ | ✓ | ✓ | ✓ | ✓ | ✓ |
| pstr | ⚑ | ✓ | ⚑ | ✓ | ✓ | ⚑ | ⚑ | ✓ |
| pstrhi | ✓ | ✓ | ⚑ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| solina | ✓ | ✓ | ⚑ | ✓ | ✓ | ✓ | ✓ | ✓ |
| spicc | ✓ | ✓ | ✓ | ✓ | ✓ | ⚑ | ✓ | ✓ |
| violins | ✓ | ✓ | ⚑ | ✓ | ✓ | ✓ | ✓ | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

- **celesta** HARS ⚑ [M] harsh share A 0.037 → B 0.649 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **celesta** CONS ⚑ [M] harsh share ×17.5 low→high phrase — beyond even the family's own ×5 register pattern (§1.10) — §6 mode: *register glass*
- **glass** WASH ⚑ [P] floor ratio 0.181 vs family 0.014 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **harp** WASH ⚑ [P] floor ratio 0.172 vs family 0.014 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*
- **harp** CONS ⚑ [M] harsh share ×121.3 low→high phrase — beyond even the family's own ×5 register pattern (§1.10) — §6 mode: *register glass*
- **juno** ATK ⚑ [P] STRP attack 0.45 s (§2 strings flag: attack so slow stabs can't stab) — §6 mode: *slow stab attack*
- **obx** HARS ⚑ [M] harsh share A 0.209 → B 0.644 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **obx** CONS ⚑ [M] level swing +6.4 dB between stab and line phrases (§1.10 phrase-role mismatch) — §6 mode: *phrase-role mismatch*
- **orch** HARS ⚑ [M] harsh share A 0.109 → B 0.659 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **orch** CONS ⚑ [M] level swing +6.7 dB between stab and line phrases (§1.10 phrase-role mismatch) — §6 mode: *phrase-role mismatch*
- **pbrsec** LOUD ⚑ [M] rms -19.2 dB, +5.1 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *presence bought with level*
- **pbrsec** CONS ⚑ [M] level swing +8.9 dB between stab and line phrases (§1.10 phrase-role mismatch) — §6 mode: *phrase-role mismatch*
- **pfmstr** LOUD ⚑ [M] rms -15.7 dB, +8.7 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *presence bought with level*
- **pfmstr** HARS ✗ [M] harsh share A 0.030 → B 0.941 (§1.2: body effectively gone at register) — §6 mode: *register glass*
- **pfmstr** CONS ⚑ [M] harsh share ×31.0 low→high phrase — beyond even the family's own ×5 register pattern (§1.10) — §6 mode: *register glass*
- **pizz** LOUD ⚑ [M] rms -32.0 dB, -7.6 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *buried*
- **pizz** HARS ⚑ [M] harsh share A 0.473 → B 0.600 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **polysix** HARS ⚑ [M] harsh share A 0.152 → B 0.584 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **pstr** LOUD ⚑ [M] rms -18.3 dB, +6.0 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *presence bought with level*
- **pstr** HARS ⚑ [M] harsh share A 0.126 → B 0.572 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **pstr** CONS ⚑ [M] level swing +8.6 dB between stab and line phrases (§1.10 phrase-role mismatch) — §6 mode: *phrase-role mismatch*
- **pstr** ATK ⚑ [P] STRP attack 0.42 s (§2 strings flag: attack so slow stabs can't stab) — §6 mode: *slow stab attack*
- **pstrhi** HARS ⚑ [M] harsh share A 0.282 → B 0.662 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **pstrhi** CONS ⚑ [M] level swing +9.0 dB between stab and line phrases (§1.10 phrase-role mismatch) — §6 mode: *phrase-role mismatch*
- **solina** HARS ⚑ [M] harsh share A 0.128 → B 0.561 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*
- **spicc** CONS ⚑ [M] harsh share ×74.9 low→high phrase — beyond even the family's own ×5 register pattern (§1.10) — §6 mode: *register glass*
- **violins** HARS ⚑ [M] harsh share A 0.154 → B 0.731 — at the family's own (already glassy) B-phrase level: the failure is the family's §1.10, itemised in the family summary — §6 mode: *register glass*

#### hstr vs the reference — family summary

Against the Solina reference (§2A, §8 case 3) the ensemble
architecture *conforms in structure*: three modulated taps per side
driven by two unrelated LFO rates (≈0.25 + ≈2.2 Hz, INFERRED in
ENGINE-MAP) plus per-player detune of ±3–9¢, inside §3B's warmth
band. It is not the single-LFO chorus of the §6 "washy/soup" failure
mode. Two deviations: (1) the LFO rates run roughly 3–5× slower than
the Solina's (≈1.2 + ≈5.8 Hz) — broader, slower movement than the
reference shimmer; recorded as a deviation, not a defect (the doc's
own rule lets family practice win ties). (2) The out-2 pad path (the
keys-side strings) gets no worklet ensemble at all — its width is
the shared page-side keys ensemble. The family's real failure is
§1.10: median harsh share goes 0.109 (low stab phrase) → 0.571
(high line phrase) because the SSO's bright partials and the fixed
6800 Hz hsCut do not track register. Within-phrase median comparison
structurally understates this — the audit caught it as a family
trait; against the doc it is a criterion failure for the family as
a whole, with pfmstr (0.941) as its extreme. STRP attack (median
0.14 s) is slow for the stab duty §2 assigns strings; pstr and
juno (0.42/0.45 s) are its tail. The v1.767 solina repair holds:
no f0 flag on either phrase.

### chank — assessment table (14 patches)

| patch | LOUD | STER | WASH | RING | MUTE | HYG |
|---|---|---|---|---|---|---|
| chorus | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| env | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| envphase | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| jazz | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| muted | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| octave | – | – | – | ✓ | ✓ | – |
| phase | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| phasechorus | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| strat | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| tele | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| telephase | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| twelve | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| wah | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| wahphase | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

#### chank vs the reference — family summary

The most conformant family in the app. The Chic criterion
is a *technique* (§2A) and it is in the parameters: muted-stroke
times are tens of ms across GTRP (the 'muted' patch itself: 14 ms),
and the renders are uniformly clean — no wash flags, tight levels,
two articulations audibly distinct in the engine's strum queue
(R/m/d). Ring outliers (phase 240 ms, chorus 260 ms) show no
measured consequence; per the yardstick the render wins and they
stay watches. The family's uniform 1.4–2.0 dB broadband mono loss
is the double-track/chorus guitar rig (ENGINE-MAP) — width physics,
acquitted by §3A's wording: the flag is body *disappearing* in the
sum, and chank's body (corr and low-band energy) survives.

### drums — assessment table (17 patches)

| patch | LOUD | STER | WASH | HYG |
|---|---|---|---|---|
| 606 | ✓ | ✓ | ✓ | ✓ |
| 707 | ✓ | ✓ | ✓ | ✓ |
| 808 | ✓ | ✓ | ✓ | ✓ |
| 909 | ✓ | ✓ | ✓ | ✓ |
| CR78 | ✓ | ✓ | ✓ | ✓ |
| DMX | ✓ | ✓ | ✓ | ✓ |
| FRENCH | ✓ | ✓ | ✓ | ✓ |
| ITALO | ✓ | ✓ | ✓ | ✓ |
| LINN | ✓ | ✓ | ✓ | ✓ |
| LIVE | ✓ | ✓ | ✓ | ✓ |
| LOFI | ✓ | ✓ | ✓ | ✓ |
| MINIMAL | ✓ | ✓ | ✓ | ✓ |
| NUDISCO | ✓ | ✓ | ✓ | ✓ |
| P808 | ✓ | ✓ | ✓ | ✓ |
| PDISCO | ✓ | ✓ | ✓ | ✓ |
| ROOM | ✓ | ✓ | ✓ | ✓ |
| SP12 | ✓ | ✓ | ✓ | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

#### drums vs the reference — family summary

The LinnDrum criterion (§2A) — hit-to-hit consistency —
is PASS by construction, and only this pass can see it: kits are
synthesised once into sample buffers and replayed (ENGINE-MAP), so
hits cannot vary unless playback randomises, for which there is no
evidence. Kit level discipline (1.7 dB spread across 17 kits) is
the tightest in the app. The audit's numeric outliers are kit
identity and stay identity under the doc: 909's low-mid weight is
kick body (§2: f0 and click in balance), ITALO's darkness is a
voicing choice. Per-voice criteria — kick decay against the
200–300 ms orientation, tom pitch-bend shape (SDS recipe), noise
band per voice — are unjudgeable from whole-kit renders (see gaps).

### perc — assessment table (15 patches)

| patch | LOUD | HARS | STER | WASH | HYG |
|---|---|---|---|---|---|
| 727 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 808 | ✓ | ✓ | ✓ | ✓ | ✓ |
| agogo | ✓ | ✓ | ✓ | ✓ | ✓ |
| bongos | ✓ | ✓ | ✓ | ✓ | ✓ |
| cabasa | ✓ | ✓ | ✓ | ✓ | ✓ |
| claves | ✓ | ✓ | ✓ | ✓ | ✓ |
| congas | ✓ | ✓ | ✓ | ✓ | ✓ |
| gclaps | ✓ | ✓ | ✓ | ✓ | ✓ |
| snaps | ✓ | ✓ | ✓ | ✓ | ✓ |
| syndrum | ✓ | ✓ | ✓ | ✓ | ✓ |
| tamb | ✓ | ✓ | ✓ | ✓ | ✓ |
| timbales | ✓ | ✓ | ✓ | ✓ | ✓ |
| triangle | ⚑ | ⚑ | ✓ | ⚑ | ✓ |
| vibra | ✓ | ✓ | ✓ | ✓ | ✓ |
| whistle | ✓ | ✓ | ✓ | ✓ | ✓ |

Flag details (every ⚑/✗ cell, with evidence):

- **triangle** LOUD ⚑ [M] rms -20.4 dB, +6.2 vs family median (§5: outlier + ≥2 dB materiality) — §6 mode: *presence bought with level*
- **triangle** HARS ⚑ [M] harsh share 0.837 — 2–5 kHz dominates (§1.2; §6 'tiring over a loop') — §6 mode: *tiring / harsh*
- **triangle** WASH ⚑ [P] floor ratio 0.270 vs family 0.068 (§1.9 chord-change smear; in-phrase PROXY per §3A) — §6 mode: *chord-change smear*

#### perc vs the reference — family summary

The doc's perc criteria are per-instrument, and a family
median across triangles, congas and finger snaps is the wrong
reference for almost everything in this family — the audit said the
same. Judged per instrument: triangle is the one real defect
(level +6.2 dB, ring floor 0.270, 84% of energy in the harsh band
for a pitched ping — it will poke out of any groove and ring across
the grid). The noise instruments' 2–5 kHz shares (snaps 0.33,
gclaps 0.47, vibra 0.63, whistle 0.95) are their *bodies*, not the
§6 raw-hiss failure — that criterion is about an unshaped noise
band, and judging it needs per-voice band centres the kit renders
don't carry (see gaps). The vibraslap's long floor is its design:
a decaying rattle is the whole instrument.
