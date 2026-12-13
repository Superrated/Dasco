# Disco Dasco — PATCH AUDIT report

2026-12-13. Measurement research only — no app changes, no pushes.
Method (Wim, 2026-12-13 12:37–12:39): Pass 1 static census of every
patch definition + Pass 2 renders of every patch on a fixed dealt
phrase per family, crossed. Yardstick:
`~/workspace/user/files/good-synth-patch-research.md` §5 — each patch
judged against its own family's median/spread; a flag needs an outlier
AND musical materiality, or an absolute fail; every judgement labelled
MEASURED / PROXY / EAR; no single patch score. Where parameters and
renders disagree, the render wins.

Engine structure (Pass 1 companion deliverable, Wim's addition):
**[ENGINE-MAP.md](ENGINE-MAP.md)** — voice structures, buses, FX core
and master chain, Mermaid + ASCII.

## Coverage in one paragraph

174 renders: drums 17, perc 15, bass 21, chank 13, lead 55 (groove A,
rink pack seed 777, solo part renders through the full master chain),
hstr 17 on groove A (stab phrase) + 17 on groove B (paris seed 4,
'line' phrase), keys 19 on groove B only (the dense phrase — keys was
not rendered on groove A; see NOT covered). Static census from the
*effective* runtime tables dumped out of the running page
(`analysis/tables.json`: HOOK2 61, GTRP 14, STRP 17, all TRIM tables),
because HOOK2 is mutated after its literal definition. Metrics and
flags: `analysis/metrics.json`, `analysis/flags.json`,
`analysis/census.md`. Audited tree is v1.781; v1.782 (item 4) touched
no sound/patch files per its plan, so patch definitions are current.

Two measurement caveats that shape everything below: (1) the master
limiter caps peaks at ≈ −1.0 dBFS in nearly every render, so peak and
crest numbers are ceiling-bound, not patch truth; (2) the wash metric
(envelope floor ratio) is a PROXY — in-phrase tails are masked, so a
wash flag alone caps at MED confidence unless the static census agrees.

---

## Headline findings

1. **The shared engine/master chain is mostly innocent.** Drums and
   chank come back essentially clean; bass levels are tight; there is
   no global harshness, thinness or wash signature across families.
   Wim's "maybe it's a synth engine limitation" is, on this evidence,
   mostly refuted for the shared chain — defects cluster inside
   specific voice families (below), which is the cheaper problem.
2. **FM voices run hot in 2–5 kHz in every family that uses FM** —
   the one cross-family signature (engine suspect #1).
3. **The string section's brightness explodes with register** — the
   whole hstr family's harsh-band share goes 11% (low stab phrase) →
   57% (high line phrase). Shared-voice trait (engine suspect #2).
4. **The two sustain keyboards (pad, strings) sit 8–11 dB under their
   family** on a dense phrase — they will be buried in a mix.
5. **Two lead patches Wim taste-rejected measure fine** (minilead) or
   wash-only (widestab) — taste ≠ measurement defect; both are already
   LEAD_SKIP'd (v1.780), so neither is dealt any more.
6. **The TRIM system works**: the wildest static level outliers
   (widestab out 2.53, talkbox out 0.065 vs family median 0.55) render
   at normal levels. Static-only level alarms were refuted by renders
   three times — the census alone would have cried wolf.

---

## Ranked defect tables per family

Severity 0–3 per §5. Confidence: HIGH = measured + parameter agrees;
MED = measured only; LOW = proxy only. "Character" rows are measured
outliers that match the instrument's known identity — listed so they
are not mistaken for defects later.

### LEAD (55 patches, groove A riff; partner-layer doubling is part of
the dealt sound and is included)

| patch | criterion | evidence | deviation | sev | conf | engine? |
|---|---|---|---|---|---|---|
| dxclav | harshness 2–5k | MEASURED | harsh share 0.237 vs median 0.042 (5.6×); centroid 1718 vs 661 Hz; low-mid share 0.038 vs 0.320 | 3 | HIGH — static agrees: v1.758 note documents FM brightness living in the harmonics, values levers failed | FM suspect |
| dxclav3 | harshness 2–5k | MEASURED | harsh 0.251 (6.0×); centroid 1587 vs 661 | 3 | HIGH — same as dxclav | FM suspect |
| synclead | harshness + brightness | MEASURED | harsh 0.151 (3.6×), bright 0.047 vs 0.0026 (18×), centroid 1375 vs 661 | 3 | MED — render-only: this is AFTER the v1.758 softening was baked in; the softening did not cure it | no |
| steelpan | wash + harshness | MEASURED + PROXY | floor ratio 0.107 vs 0.019 (5.5×); harsh 0.126 (3.0×); static: release 0.6 (family outlier) | 3 | HIGH — double-flagged | no |
| silkpoly | wash | MEASURED + PROXY | floor 0.106 (5.5×); static: chorus 0.8 and release 0.6, both family outliers | 3 | HIGH — double-flagged | no |
| spacelead | wash | MEASURED + PROXY | floor 0.089 (4.6×); static: release 0.6 outlier | 3 | HIGH — double-flagged | no |
| widestab | wash | MEASURED + PROXY | floor 0.100 (5.2×); static: out 2.53, plate 0.7, detune 23¢ all outliers. Level REFUTED (renders −18.0 dB, normal) | 3 | HIGH — but MOOT: LEAD_SKIP'd since v1.780, never dealt | no |
| dxfullstr | wash | MEASURED | floor 0.123 (6.3×) | 2 | MED — render-only | FM family |
| solinalead | chorus smear (low-end decorrelation) | MEASURED + PROXY | corr <150 Hz 0.19 vs family 0.60; static: chorus 0.95 = family maximum | 2 | MED-HIGH — double-flagged | no |
| quack | too quiet + resonant | MEASURED + PROXY | RMS −25.3 dB = quietest lead (median −19.6, −5.7 dB); static: resonance 0.68 = family maximum | 2 | MED — double-flagged (level by analyst call: inside the family's wide IQR, but 5.7 dB is material) | no |
| whistle | too quiet / no body | MEASURED | RMS −25.4 (joint quietest); low-mid share ≈ 0.0001 vs 0.320; pure-tone f0 prominence 51 dB | 2 | MED — a sine whistle hook has nothing to hold a mix with | no |
| ridestab | brightness | MEASURED | bright share 0.0175 vs 0.0026 (6.6×) | 2 | MED | no |
| minilead | — | MEASURED | no flag: RMS −17.1, harsh 0.057, centroid 670 — all normal | — | Wim's 2★ was taste, not a measurable defect. LEAD_SKIP'd (v1.780) | — |

Static-only lead risks (PROXY, LOW confidence → ears): per-note random
detune `drift` outliers — warmbrass 0.9, velvetstab 0.8, ridestab 0.8,
fatsoft 0.7, lofisq 1.0, lofistab 1.0, tapekeys 1.0 (family median
0.375); junopluck filter-env amount 4.0 (family median 1.55, renders
clean); odyssey glide 0.12 (family max, renders clean).

### BASS (21 patches, groove A)

| patch | criterion | evidence | deviation | sev | conf | engine? |
|---|---|---|---|---|---|---|
| plfm | weak fundamental / not bassy | MEASURED | low-band (60–120 Hz) share 0.025 vs median 0.29; f0 prominence 11.1 dB = family lowest; centroid 589 vs 317; floor 0.36 vs 0.11 (washy); also the LOUDEST bass (−15.6) | 2 | MED-HIGH — several measured criteria agree; it is the Plaits FM bass (bfm) | FM family |
| vabass | weak fundamental | MEASURED | low-band share 0.005 (family median 0.29); centroid 540 vs 317; f0 prominence 13.4 | 2 | MED | no |
| juno | sub weight | MEASURED | sub (20–60 Hz) share 0.124 vs median 0.002 | 1 | MED — character-leaning (Juno sub-oscillator by design); watch: the master restrains exactly this band | no |
| sh101 | sub weight | MEASURED | sub share 0.129 | 1 | MED — by design (−12 dB square sub in the voice) | no |
| wobble | sub weight | MEASURED | sub share 0.184 = family max | 1 | MED — name says it; watch only | no |
| slap | brightness | MEASURED | centroid 490, low share 0.051, f0 10.6 | 1 | character (slap bass is bright) | no |
| odyssey | brightness + resonance | MEASURED + PROXY | centroid 506, low share 0.085; static: highest filter Q in the family (3.6) | 1 | character/watch | no |

Bass levels overall: RMS spread only −21.2…−15.6 dB across 21 tones —
the per-tone worklet gains (0.55–0.90) plus TRIM land well. No missing
fundamentals in the absolute sense: every tone has a detectable f0;
plfm/vabass are weak-relative, not absent.

### KEYS (19 patches, groove B dense phrase only)

| patch | criterion | evidence | deviation | sev | conf | engine? |
|---|---|---|---|---|---|---|
| strings | level | MEASURED | RMS −27.9 vs family median −17.1 (−10.8 dB) despite continuous sustain sound | 3 | HIGH within this phrase; one phrase only (see NOT covered) | no |
| pad | level | MEASURED | RMS −24.8 (−7.7 dB vs median) | 3 | HIGH within this phrase | no |
| clav | harshness | MEASURED | harsh share 0.114 vs median 0.0078; centroid 1211 vs 558 | 2 | MED — character-leaning (clavinet band is 800 Hz–3 kHz by nature) | no |
| fmclav | harshness | MEASURED | harsh 0.122 | 2 | MED — character-leaning | FM suspect |
| fmep | harshness | MEASURED | harsh 0.076 | 2 | MED — DX-EP brightness, character-leaning | FM suspect |
| meanorgan | harshness | MEASURED | harsh 0.096 | 2 | MED | no |
| dxep | wash / over-sustain | MEASURED | floor 0.551 vs 0.138 (4.0×); crest 11.8 vs 15.7 (dense, compressed ring) | 2 | MED — DX EP ringing through a dense phrase | FM family |
| choir | wash | MEASURED | floor 0.687 (5.0×) | 1 | character-leaning (choir sustains by design); also the loudest keys patch (−14.5) | no |
| vibes | wash | MEASURED | floor 0.573 (4.1×) | 1 | character (vibraphone ring) | no |

Note the pattern inside the family: the STAB-oriented patches cluster
tightly (−19.9…−14.5 dB); the two SUSTAIN patches (pad, strings) fall
far below. Because keysNote caps register and ducks under the hook,
a quiet sustain patch has no way back in a real mix.

### HSTR (17 patches, two phrases: A stab / B line)

| patch | criterion | evidence | deviation | sev | conf | engine? |
|---|---|---|---|---|---|---|
| pfmstr | level + harshness at register (B) | MEASURED | RMS −15.7 vs B median −24.3 (+8.6 dB); harsh share 0.941; centroid 2826. On A: unflagged | 3 | MED-HIGH — register-dependent FM strings | FM suspect |
| pstr | level (B) | MEASURED | RMS −18.3 (+6.0 dB vs B median); A unflagged | 2 | MED — phrase-dependent (Plaits strings swell path) | no |
| pizz | level (B) + peakiness | MEASURED | RMS −32.0 (−7.6 dB vs B median); crest 30.9 vs 18.3. On A: harsh 0.473 = attack brightness (character) | 2 | MED — pizzicato cannot carry a sustained line phrase; on stabs it is fine | no |
| glass | wash (A) | MEASURED | floor 0.181 vs A median 0.014 (12.7×) | 3 | MED — plucked special ringing across a stab phrase; static silent | no |
| harp | wash (A) | MEASURED | floor 0.172 (12.1×); crest low (17.5 vs 23.3) | 3 | MED — same story as glass | no |
| pstrhi | brightness (A) | MEASURED | bright share 0.053 vs 0.0075 (7.1×) | 2 | MED | register suspect |
| marimba | darkness + mono (B) | MEASURED | low-mid share 0.370 (family ~0.0002 on B — it is the only patch with body); corr 0.82 vs 0.41 | 1 | character/watch — a marimba among strings | no |
| solina | — | MEASURED | no patch flag on either phrase (A harsh 0.128, B 0.561 — both at family level). The v1.767 fundamental repair holds up | — | — | family trait below |

### DRUMS (17 kits, groove A) — no defect-grade flags

Levels are the tightest in the app: RMS −15.2…−13.5 dB (1.7 dB across
17 kits). Measured outliers are kit identity, not defects: 909
low-mid share 0.126 vs 0.023 (the 909 kick body, sev-3 by the numbers,
character by ear — do not "fix"), ITALO harsh share 0.008 vs 0.039
(darkest kit, character), NUDISCO mid/bright up (character), ROOM
floor 0.027 vs 0.012 (room ambience, character). Kit rendering +
KITGAIN discipline works.

### PERC (15 kits, groove A) — one defect-grade flag

| patch | criterion | evidence | deviation | sev | conf |
|---|---|---|---|---|---|
| triangle | level | MEASURED | RMS −20.4 vs family median −26.6 (+6.2 dB); harsh share 0.837; floor 0.270 (it rings) | 2 | MED-HIGH — a triangle this far over its family will poke out of any groove |

The rest of the perc flags are identity in a heterogeneous family
(agogo/syndrum are pitched mid instruments — mid share 0.87–0.89;
whistle/vibra/snaps/gclaps are bright by nature). Judging perc patches
against a family median across unlike instruments is the weakest
comparison in this audit; only level was treated as defect-grade.

### CHANK (13 patches, groove A) — clean

No render flags at all: the family is uniform (RMS −31.8…−27.3 solo —
its in-mix level is a bus decision, not a patch defect). Static-only
notes (PROXY, LOW): ring time outliers in GTRP — muted 0.03 (by
design), phase 0.24 / chorus 0.26 (family median 0.16) — renders show
no wash consequence (floor ratios all ≤0.029). Latent only.

---

## Engine-suspects list (§4 patterns)

1. **FM brightness without register discipline — SUSPECT, 5 patches /
   3 families.** dxclav + dxclav3 (lead), fmclav + fmep (keys),
   pfmstr (hstr) share one signature: 2–5 kHz energy dominating the
   family, worsening with pitch (pfmstr is clean on the low phrase,
   94% harsh-band on the high line). The v1.758 pass already proved
   parameter softening can't cure the DX pair ("FM brightness lives
   in the harmonics"). Common-cause candidate [PROXY]: FM index /
   harmonic content does not fall as pitch rises, and no per-voice
   brightness compensation exists in the FM paths (DXVoice brightness
   is a fixed offset; the Plaits FM models take no register term).
   Fix shape, when Phase 1 gets there: pitch-tracked index scaling
   or a register-keyed low-pass inside the FM voices — a voice-family
   fix, not a master-chain fix.
2. **String-section register brightness — SUSPECT, whole family.**
   hstr harsh share: 0.109 median on the low stab phrase → 0.571 on
   the high line phrase, for the same patches. The SSO oscillator's
   bright partials + fixed hsCut (6800 Hz) + ensemble do not track
   register. Any single-patch "fix" here would be wrong; it's the
   shared StrVoice design.
3. **Oversampling absence — noted, low suspicion.** Every WaveShaper
   except the guitar amp runs oversample 'none' (see ENGINE-MAP §5),
   including the master tape stage. With BLEP oscillators and gentle
   tanh curves this is unlikely to be the harshness source, but it
   cannot be excluded as a contributor at high pitches/high drive.
   Listed so it is a decision on record, not an oversight.
4. **Master peak ceiling ≈ −1.0 dBFS — by design, not a defect.**
   Recorded because it bounds every crest/peak measurement above.

Explicitly NOT engine-level: wash (each wash flag traces to its own
patch's release/chorus values), bass sub weight (per-tone design),
keys sustain levels (per-patch gains), triangle level (per-kit).

---

## Shortlist for Wim's ears

Severity ≥2 flags (one question each) + severity-1 proxy-only flags.
Everything here is a render in `renders/` he can A/B against a family
median patch.

1. **dxclav / dxclav3** (lead) — still abrasive, or is that the clav
   bite you want? (Measured harshest leads, 6× family.)
2. **synclead** (lead) — the v1.758 softening was baked in and it
   still measures harshest-but-one. Ears decide if it needs the
   patch-level fix.
3. **steelpan / silkpoly / spacelead** (lead) — wash check: does the
   tail smear the next bar?
4. **solinalead** (lead) — chorus at family-max: lush, or seasick in
   mono?
5. **quack / whistle** (lead) — too quiet/thin to lead a groove?
6. **plfm / vabass** (bass) — bass with the fundamental missing-ish:
   does the line still read as bass on a small speaker?
7. **pad / strings** (keys) — buried under a band, or appropriately
   background? (8–11 dB under family.)
8. **clav / fmclav / fmep** (keys) — harsh, or honest clav/EP bite?
9. **pfmstr** (hstr, high line) — screechy at the top? **pizz**
   (hstr) — too quiet to use on lines? **glass / harp** (hstr) —
   ring-over into the next chord: pretty or smeared?
10. **triangle** (perc) — 6 dB over its family: present or poking out?
11. Proxy-only (LOW confidence, sev 1): the high-`drift` leads
    (lofisq, lofistab, tapekeys at 1.0; warmbrass, velvetstab,
    ridestab) — detune drift charming or seasick? junopluck's big
    filter-env — squawk or snap? Chank phase/chorus ring — too long?

---

## What was NOT covered

- **Keys on a stab phrase** — keys rendered only on groove B (dense
  paris phrase). The pad/strings level flag is proven for that
  phrase; a stab-phrase pass could refine it.
- **Diagnostic note grid** — patches were judged on dealt phrases
  only, not on low/mid/high × soft/loud single notes (§5's ideal).
  Pitch/velocity consistency (§1.10) is therefore only partially
  covered; per-note detune/drift could only be judged PROXY (static)
  because phrase audio averages it out.
- **Lead phrase split** — the 55 lead renders span two deals of the
  seed-777 groove (the dealer is not fully deterministic across page
  loads; patHash differs between the two halves). Family medians pool
  both; every flagged lead patch was checked against its own half's
  material in the numbers above.
- **hstr swell/glide phrases** — stab (A) + line (B) only; no
  dedicated swell phrase, and the keys-pattern string swells
  (forceStr path) were not separately rendered.
- **Drums/perc per-voice** — kits were rendered whole; per-voice
  defects are only visible where one voice dominates a band (e.g.
  triangle). A voice-by-voice pass would need per-voice solo deals.
- **LIGHT engine** — all renders are the RICH/export path. LIGHT
  differs (plate reverb, HK_LIGHT unison cap, 2-player strings —
  ENGINE-MAP §5) and was not measured.
- **Vocals, samples, and the sampler path** — out of scope (patch
  audit = synth/patch families).
- **Version delta** — audited v1.781 tree; v1.782 changed phrase
  endings only (no patch files per its plan), but the audit did not
  diff v1.782 itself.

## Files

- `ENGINE-MAP.md` — engine structure / signal flow (Wim's addition)
- `analysis/tables.json` — effective patch tables (the census source)
- `analysis/census.md` — static outliers per family
- `analysis/metrics.json` / `flags.json` / `flags.md` — render metrics
  and the raw flag list this report interprets
- `renders/` — 174 WAVs + manifests (the ear shortlist source)
- `audit_render.py`, `analyze.py`, `flags.py`, `census.py`,
  `dump_tables.py` — the harness, rerunnable
