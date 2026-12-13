# Disco Dasco — PATCH ASSESSMENT vs the research doc

2026-12-13. Desk pass on the audit's existing data — no new renders,
no app changes. Companion to [REPORT.md](REPORT.md) (the audit) and
[ENGINE-MAP.md](ENGINE-MAP.md).

**Why this pass exists.** The audit judged every patch against its
own family's median. That catches outliers, but it structurally
cannot see a whole family sitting off-standard, and it can convict a
patch for differing from a median that is itself wrong for the job.
This pass judges the same patches against the research doc itself —
`~/workspace/user/files/good-synth-patch-research.md`: the §1
universal criteria, the §2/§2A per-family criteria and canonical
reference instruments (Minimoog bass, Rhodes/Clavinet, Solina
ensemble, Prophet/OB brass, the Chic chop, LinnDrum/Simmons drums),
the §3B orientation values, and the §6 failure-mode catalogue.
Where the doc and the family median disagree, the doc's family
wording wins and the conflict is stated, not silently resolved
(the doc's own tie rule — family median over the §3B table — is
respected where it applies).

**Coverage.** The audit data holds 157 rendered patches (174
renders) plus 7 patches present only in the static census (HOOK2:
acidline, pBell, pClick, pStr, pSub, pWide; GTRP: octave) — **164
patch rows assessed** (the commissioning brief said 138; the audit's
data is the authority and it contains 164). Census-only rows are
PROXY-only and marked by their missing render columns.

**Conventions.** Per criterion: PASS / FLAG / FAIL, with evidence
typed **[M]** MEASURED (render metric), **[P]** PROXY (census
parameter or in-phrase proxy), **[E]** EAR — no EAR verdicts are
issued in this pass; where only ears can judge, the criterion is
listed under "cannot be judged" instead of inventing a verdict.
Criterion codes: LOUD loudness · F0 fundamental/body (§1.1) · HARS
harmonic balance / harsh band (§1.2) · STER stereo (§1.8) · WASH
decay & smear (§1.9) · CONS consistency across phrases (§1.10) ·
SUB sub-band (bass §2) · ATK attack (§1.3) · REL release (§1.4/§1.9)
· DYN dynamic response (§1.5) · TUNE detune (§1.6) · DRIFT per-note
pitch drift (§1.6) · CHOR chorus depth (§1.8) · RING/MUTE chank
articulation times (§2A) · HYG hygiene: clipping/DC (§1.7, the part
of it the data can judge).

**Operationalised thresholds** (the doc's numbers, applied as
written): loudness uses §5's full flag rule — family outlier
(beyond 1.5×IQR) AND ≥2 dB materiality, with ≥5 dB deviation always
material; harsh-band "dominance" (§1.2/§6) at ≥0.15 of total energy
in 2–5 kHz; stereo judged by §3A's corrected rule — mono *loss* and
low-end decorrelation with real consequence are flags, broadband
mono loss of 1–3 dB is stereo-width physics and is not; wash uses
the audit's floor-ratio proxy (≥ max(3× family median, 0.08)),
capped at PROXY confidence per §3A; stab attacks against §3B
(0–10 ms = stab kind, 50–200 ms = swell kind).

**Headline.** 83 FLAG cells and exactly **1 FAIL cell** across 164
patches. The doc convicts mostly the same patches the audit did —
but on documented grounds, and it acquits several the audit flagged
(next section). The two structural findings the median comparison
could not produce are family-level: the string section's §1.10
register failure, and the keys family's median being the wrong
reference for its bright half.

---

## Where this pass disagrees with the audit

- **keys clav / fmclav / fmep / meanorgan** — audit sev-2 harshness
  flags → **PASS**. Their energy sits in their documented working
  bands (clav 800 Hz–3 kHz; DX-EP brightness is a different
  instrument's identity per §8 case 4). The keys harsh median
  (0.0078) is set by the family's dark half; against it, every
  honest clav looks broken. This is the median method's clearest
  false positive.
- **lead solinalead** — audit sev-2 for low-end decorrelation
  (corr <150 Hz = 0.19) → **downgraded**. The patch has literally
  zero measured energy below 120 Hz (sh_sub 0.000, sh_low 0.000), so
  the correlation was computed on an empty band — the metric
  measured nothing. The patch's real issue stands on other evidence:
  chorus 0.95, the census maximum (CHOR flag below). Its broadband
  mono loss (0.94 dB) is real but modest.
- **keys rhodes** — unflagged by the audit; a naive §1.9 reading of
  its floor ratio (0.503) would flag it → **PASS by design**: long
  tine decay is §2A's Rhodes, and its crest (14.9, ≈ family median
  15.7) shows attacks still articulate through the ring — the exact
  contrast with dxep (crest 11.8), which stays flagged.
- **bass juno / sh101 / wobble** — sev-3 by the audit's raw numbers
  → **watch only**: sub-oscillator designs; §2's rumble flag is
  noted, the master chain restrains the band, and no doc criterion
  sets a sub-share ceiling.
- **chank (whole family) / perc / hstr broadband mono loss
  (1.4–2.9 dB)** — a naive §1.8 reading flags nearly every stereo
  patch → **PASS** per §3A: that loss is decorrelated-width physics;
  no patch's low band or body disappears in the sum (the one real
  case, solinalead, is discussed above).
- **Confirmed on doc grounds** (audit flag → doc conviction):
  dxclav/dxclav3 and synclead (harsh dominance), the wash leads
  (steelpan/silkpoly/spacelead/widestab/dxfullstr — parameter-true),
  plfm/vabass (weak f0), keys pad/strings (buried), hstr
  pfmstr/glass/harp, perc triangle.

---

## Per-family assessment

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

---

## Closing (a) — patches that fail ABSOLUTE criteria from the doc

The doc's absolute list is short (§5 rule b): silence, clipping,
wrong pitch, missing fundamental in bass/lead, inharmonic energy
dominant on high notes. Judged strictly, on the data that exists:

**Patch-level FAIL — exactly one:**

1. **hstr / pfmstr — §1.2 harmonic balance.** On the high line
   phrase, 94.1% of its energy sits in the 2–5 kHz harsh band
   (centroid 2826 Hz, +8.6 dB over its family). This is not a
   relative outlier call: at 0.941 there is effectively no body
   left for the note to be a string line with — the criterion
   fails on the value itself, at register. (Its low-phrase render
   is clean: harsh 0.030. The failure is register-conditional,
   which is why it also appears in the family §1.10 failure below.)

**Family-level absolute failures** (no single patch is the unit):

2. **hstr, the whole family — §1.10 consistency across pitch.**
   Median harsh share 0.109 on the low stab phrase → 0.571 on the
   high line phrase, same patches. §1.10: "high notes don't turn
   to glass; key-tracking keeps brightness roughly proportional."
   The family's brightness is not proportional to register — the
   fixed 6800 Hz hsCut and the SSO's bright partials don't track.
   Itemised per patch in the hstr table (HARS/CONS cells).
3. **The FM voices across lead/keys/hstr — §1.10, same shape.**
   dxclav, dxclav3, fmclav, fmep, pfmstr share brightness that
   grows with pitch beyond proportion. Individually, fmclav
   (0.122) and fmep (0.076) pass the §1.2 dominance line; the
   failure is the register *slope*, a voice-design property (the
   audit's engine suspect #1), not five separate patch defects.

**The rest of the §5(b) checklist — judged, and clean:**

- **Silence:** none. Quietest render is hstr/pizz on the line
  phrase at −32.0 dB RMS — quiet programme material, not silence.
- **Clipping:** none. clip_frac = 0 in 174 of 174 renders; peaks
  cap at ≈ −1.0 dBFS, which is the master limiter working by
  design (ENGINE-MAP), not patches clipping.
- **DC offset:** none. Max |dc| across all renders is 0.0006.
- **Missing fundamental (bass/lead):** none strictly. Every bass
  and lead patch has a detectable, prominent f0 (bass f0 prominence
  minimum 10.6 dB — slap, whose brightness is a §2 character
  choice). The two weak cases below are FLAGs, not FAILs, because
  the f0 is present — the doc's absolute line is *missing*, and
  honesty about that line is the point of this list.
- **Wrong pitch / inharmonic dominance:** not judgeable on this
  data — see closing (b). They are absences of evidence, not
  passes.

**Nearest misses, ranked** (FLAG-severe; each one criterion-step
from an absolute fail):

1. **bass / plfm — §1.1.** Low-band share 0.025 (family median
   0.29), family-lowest f0 prominence (11.1 dB), washy floor
   (0.357), and paradoxically the loudest bass (+3.0 dB). §6 mode:
   *thin / no weight*. On a small speaker this is the patch most
   likely to stop reading as bass.
2. **bass / vabass — §1.1.** Low-band share 0.005 — half a percent
   of its energy where a bass patch's fundamental lives.
3. **keys / strings (−10.8 dB) and keys / pad (−7.7 dB) — §2 job
   failure by level.** Not §5(b) absolutes, but a sustain patch
   8–11 dB under its family cannot perform its documented job in
   any mix the dealer builds. §6 mode: *buried*.
4. **lead / widestab — §1.6 vs §3B.** Layer detune 23¢ crosses the
   doc's >20¢ "washes chords" line. §3B is orientation by the
   doc's own rule, so this stays a FLAG — and it is moot in
   practice: LEAD_SKIP'd since v1.780, never dealt.
5. **lead / pStr — §1.3 (census only, never rendered).** Attack
   220 ms on a hook patch, release 0.6 s, no vel parameter: on
   paper it cannot phrase at tempo. Unmeasured in audio — the
   render that would convict or acquit it doesn't exist.
6. **perc / triangle — composite.** Level +6.2 dB over family,
   harsh share 0.837 for a pitched ping, ring floor 0.270. No
   single absolute line crossed; together it is the perc family's
   one certain defect.

## Closing (b) — criteria the current data cannot judge at all

Stated plainly: these doc criteria have *no* usable evidence in
the audit's data. Verdicts were not invented for them; several
need the §5 diagnostic note grid (low/mid/high × soft/mid/loud ×
short/long) that the audit did not render.

1. **§1.6 tuning, measured** — cents error, cents drift, vibrato
   centre. No f0 track was computed on any render. Census
   drift/detune are uncalibrated parameters (the hook `drift`
   value is a per-note random multiplier whose cents scale is not
   in the audit data) — PROXY colour only.
2. **§1.7 aliasing / inharmonic-energy ratio** — never measured.
   Needs the §3A diagnostic (highest note, ensemble off).
   Mitigating architecture (BLEP/native oscillators, sine-based
   FM — ENGINE-MAP) lowers the prior, but unmeasured is
   unmeasured; this is also why "inharmonic dominant" in
   closing (a) is an absence, not a pass.
3. **§1.5 dynamic response as behaviour** — every render is a
   single-velocity dealt phrase. The census `vel` field shows a
   path exists; whether velocity changes timbre believably, or
   accents are audible, is untested.
4. **§1.3 attack rise time, measured** — no envelope-follower
   data; crest factor is ceiling-bound by the master limiter.
   Census attack parameters cover HOOK2/STRP only; keys, bass,
   drums, perc and chank attacks are unjudged as numbers.
5. **§1.9 true T40 / tail-at-next-onset** — needs isolated
   diagnostic notes (§3A is explicit: in-phrase tails are
   masked). Every WASH verdict in this document is the floor-
   ratio proxy, labelled as such.
6. **§1.10 the full consistency grid** — only hstr has two
   phrases (and they differ in register *and* role); lead's two
   deals are the same phrase. Pitch × velocity consistency for
   147 of 164 patches is simply not in the data.
7. **§2A Rhodes identity** — bell partials decaying faster than
   f0 (the §8 case 4 test). Needs per-partial envelope analysis;
   rhodes/wurli/fmep/dxep are untested on the criterion that
   defines their reference.
8. **§2A bass resonance-vs-body and drive placement, per tone** —
   BENV and per-tone filter/drive parameters were not in the
   census dump (TRIM gains only). Drive placement is known at
   architecture level (ENGINE-MAP), not per tone.
9. **§2A stab attack spread across a voicing** — the engine
   fires one envelope; §3A notes a zero here would prove nothing
   anyway. Untestable as designed, not just unmeasured.
10. **Drums/perc per-voice criteria** — kick decay vs the
    200–300 ms orientation, tom pitch-bend shape (SDS recipe),
    per-voice noise band centre (the §6 raw-hiss test). Kit
    renders only; one voice is visible only where it dominates
    (triangle).
11. **§6 chank absolute: audible pitch in a muted stroke** —
    phrase renders mix muted and ringing strokes; the mute-time
    *parameter* conforms (tens of ms), the audio test does not
    exist.
12. **Sharpness in acum (§3A)** — no DIN 45692 measurement was
    taken; the 2–5 kHz share is the cruder proxy throughout.
13. **Keys on a stab phrase; keys envelope behaviour (§1.4)** —
    keys was rendered on one dense phrase only, and has no
    parameter census; its §1.4 verdicts rest on that one phrase.
14. **Strings ensemble LFO rates per patch** — the rates are
    voice-level constants (ENGINE-MAP, INFERRED from code
    constants), not per-patch census fields; the family-level
    judgement stands, per-patch ensemble verdicts don't exist.
15. **Everything, for the LIGHT engine** — all data is the
    RICH/export path; LIGHT differs (ENGINE-MAP §5) and is
    unmeasured in both passes.
16. **All EAR criteria (§3)** — cheesy vs classy, character,
    groove feel, "exciting or tiring over a full loop." Not
    attempted here or in the audit; the audit's ear shortlist
    remains the vehicle for them.

## Files

- `assess.py` — this pass's harness (rerunnable; thresholds in code)
- `analysis/assessment_rows.json` / `assessment_tables.md` —
  machine-readable verdicts and the generated tables above
- `analysis/metrics.json`, `flags.json`, `census.md`,
  `tables.json` — the audit's data, unchanged
