# What defines a good synth patch? — audit yardstick for Disco Dasco

Purpose: give the queued patch audit one yardstick for both passes — pass 1
(parameters) and pass 2 (renders) — so a "defect" means the same thing in both.
Rule of the house, applied throughout: **a measurement is evidence, not a
verdict.** Every metric below is labelled **[MEASURED]**, **[PROXY]** (stands in
for something perceptual — useful, never proof), or **[EAR]** (Wim decides).
Where a metric and the ear disagree, the ear wins.

*Deepening pass added 2026-12-13: §2A reference instruments, §3A measurement
methods, §3B orientation values, §4A engine upgrades, §6 failure-mode
catalogue, §7 worked example, §8 in-depth cases found online. The rubric
(§5) is unchanged.*

A good patch, in one sentence: *it does its family job, at the right weight,
with a clean attack, a controlled tail, stable tuning and no artefacts — at
every pitch and velocity the dealer can throw at it, not just at the demo note.*

---

## 1. Universal criteria

Professional sound design is usually decomposed into spectral balance,
temporal behaviour, controlled nonlinearity, spatial cues and system
constraints (headroom/true peak) rather than "secret settings"
([Sonusgearflow](https://sonusgearflow.com/sounddesign/how-to-sound-design-like-a-professional-producer)).
The audit uses the ten criteria below.

### 1.1 Fundamental / body
- **Good:** the played pitch is unmistakable from the patch alone. For pitched
  families the fundamental (f0, harmonic 1) or a strong 2nd/3rd harmonic
  carries the note. Pitch can survive a weak f0 via the missing-fundamental
  effect, but a *bass* patch may not rely on that trick on small speakers
  ([Tissimo](https://tissimo.co/music-dictionary/fundamental)).
- **Fail signs:** note reads as "somewhere low"; octave ambiguity; body only
  appears after other parts join.
- **Evidence:** pass 2 f0-band energy and f0/harmonic ratio **[MEASURED]**;
  "does the line read on a phone speaker?" **[EAR]**.

### 1.2 Harmonic balance
- **Good:** brightness matches the family's job and register. Sawtooth carries
  all harmonics at ~1/n, square odd harmonics at ~1/n, triangle odd harmonics
  at ~1/n² — the oscillator recipe plus filter slope sets the starting balance
  before any taste is involved
  ([DSP Explorables](https://dsp.gundy.dev/synthesis/subtractive/),
  [Living Music](https://www.ericlevin.dev/algorythmicexplorations/pages/living-music/synth.html)).
- **Fail signs:** dull where the family should speak; bright where it should
  sit; a narrow resonance peak doing all the "character".
- **Evidence:** band energies, spectral centroid/tilt/rolloff **[PROXY for
  brightness]**; family-median comparison **[MEASURED]**; cheesy/exciting
  **[EAR]**.

### 1.3 Attack definition
- **Good:** the start of the note tells you the instrument family within tens
  of milliseconds: plucked, struck, bowed, blown or stabbed. Percussive jobs
  need near-immediate attack; pads may swell, but deliberately.
- **Fail signs:** everything starts with the same synth "thwip" or the same
  soft blob; stabs that arrive late against the drums.
- **Evidence:** 10–90% rise time and time-to-peak **[MEASURED]**; transient
  crest in the first 30 ms **[PROXY]**; "does it speak on the beat?" **[EAR]**.

### 1.4 Envelope behaviour
- **Good:** ADSR (or the engine's equivalent) matches the instrument being
  suggested: attack is a time, sustain is a *level*, decay/release are rates —
  confusing those is how patches end up sustaining like organs or dying like
  plucks by accident
  ([Sound on Sound](https://www.soundonsound.com/techniques/sound-synthesis-part-2?amp)).
  Filter and amp envelopes tell the same story (bright attack → darker body is
  natural for struck/plucked sources).
- **Fail signs:** sustain level inconsistent with family; filter envelope
  fighting the amp envelope; identical envelope on every patch in a family.
- **Evidence:** pass 1 ADSR/filter-env parameters **[MEASURED]**; pass 2
  amplitude and centroid-over-time curves **[MEASURED]**.

### 1.5 Dynamic response
- **Good:** velocity (or the dealer's accent system) changes level *and*
  timbre in a believable direction — harder = brighter/firmer, softer =
  rounder — without jumping between unrelated sounds.
- **Fail signs:** velocity only changes volume; or one velocity step flips the
  patch into a different instrument; accents inaudible.
- **Evidence:** render the phrase at ≥3 velocities; level/cutoff-proxy curves
  vs velocity **[MEASURED]**; believability **[EAR]**.

### 1.6 Tuning stability
- **Good:** f0 lands on the intended pitch (within a few cents after attack),
  unison/detune widens without beating the note out of tune, vibrato (if any)
  is centred on pitch, portamento lands and stays.
- **Fail signs:** chorus/detune pulling the perceived pitch; slow drift;
  chord tones beating against each other at phrase tempo.
- **Evidence:** f0 track per note, median cents error and cents drift
  **[MEASURED]**; perceived in-tuneness in chords **[EAR]**.

### 1.7 Noise / aliasing cleanliness
- **Good:** harmonic energy belongs to the note's harmonic series. Naive
  digital saw/square generation folds harmonics above Nyquist back as
  inharmonic aliases; band-limited methods (BLEP/PolyBLEP, wavetable
  discipline) exist precisely to prevent that metallic, out-of-tune whine
  ([Living Music](https://www.ericlevin.dev/algorythmicexplorations/pages/living-music/synth.html),
  [DSP masterclass](https://henrywithu.com/the-mathematics-of-acoustic-form-a-masterclass-in-real-time-dsp-physical-sound-synthesis-and-web-audio-architecture/)).
- **Fail signs:** inharmonic partials growing with pitch; fizz on high notes;
  noise floor or clicks at note boundaries; DC offset.
- **Evidence:** inharmonic-energy ratio on high test notes, noise floor,
  click detector, DC mean **[MEASURED]**. This is one of the few criteria
  where measurement outranks the ear — aliases hide in a mix and show in a
  solo render.

### 1.8 Stereo behaviour
- **Good:** width comes from real difference (detune, ensemble, voicing), lows
  stay centred and mono-safe, and the patch survives a phone speaker /
  mono fold-down without losing its body. Chorus works by 10–35 ms modulated
  delays; ensemble stacks several such lines with offset LFO phases — width
  with movement, not just two copies
  ([Armon.ai](https://armonai.app/en/mixing/chorus-flanger-phaser-and-ensemble)).
- **Fail signs:** width that cancels in mono; low-frequency decorrelation
  eating headroom; "stereo" that is one mono sound panned by an LFO.
- **Evidence:** L/R correlation overall and below ~150 Hz, M/S energy ratio,
  mono-sum level loss **[MEASURED]**; spacious vs smeared **[EAR]**.

### 1.9 Decay / release control
- **Good:** the tail ends when the music needs it to end. In a 16th-note disco
  grid, a release that bleeds across the next chord is a harmony bug, not
  atmosphere. Reverb/delay tails belong to the tempo: pre-delay keeps attacks
  clear, and tails should fall away before the next strong beat unless wash is
  the explicit job.
- **Fail signs:** chord-change smear; tails louder than the next attack;
  release time identical across a family regardless of register.
- **Evidence:** time to −40 dB after note-off (T40), tail level at the next
  note onset, wet/dry ratio **[MEASURED]**; wash vs air **[EAR]**.

### 1.10 Consistency across pitch and velocity
- **Good:** the patch is one instrument across its range: low notes don't
  turn to mud, high notes don't turn to glass, key-tracking keeps brightness
  roughly proportional, and the diagnostic phrase sounds like the same player
  at three pitches and three velocities.
- **Fail signs:** a sweet spot of four notes and artefacts everywhere else;
  filter not tracking so bass notes boom and top notes vanish.
- **Evidence:** repeat the §1 metrics at low/mid/high test notes and report
  the *spread*, not just the middle note **[MEASURED]**.

---

## 2. Per-family criteria (disco/funk jobs)

Disco is a small set of locked jobs: four-on-the-floor kick, off-beat hats,
busy octave-jumping bass, chank guitar/clav on the 16ths, and string/brass
stabs and swells above
([Tunary](http://tunaryinstruments.com/guides/how-to-make-disco/)). Register
discipline is part of the sound: guitar high, Rhodes in the middle, strings in
octaves/open voicings, nothing harmonic in the bass zone
([Armon.ai disco-pop](https://armonai.app/en/genres/pop-disco-pop)).

### Bass
- **Job:** weight + rhythm definition at 16th-note speed; root/fifth/octave
  grammar locked to the kick — unison for punch, interlocking in the gaps
  for funk ([Garnish](https://edu.garnishmusicproduction.com/rhythm-section-bass/)).
- **Good:** strong f0 with enough 2nd/3rd harmonic to read on small speakers;
  short, even releases so octave jumps stay separate notes; pick/slap/mute
  character is a *choice*, consistent per patch.
- **Flag:** weak f0 (the Solina lesson, in the bass chair), release smearing
  fast lines, sub energy below the musical note (rumble), brightness that
  only exists on the demo note.

### Keys (Rhodes / clav-ish)
- **Job:** harmonic body in the middle register; Rhodes = bell-ish attack,
  warm sustain, tremolo/chorus welcome; clav = percussive, midrange-heavy,
  almost no sustain — it is a rhythm instrument
  ([Audio Briefs](https://audio.briefs.cloud/category/keyboards-and-organs/)).
- **Good:** Rhodes keeps a vocal-range clarity without masking the hook;
  clav attacks read as ticks in the grid and die fast; chord voicings don't
  turn to mud below C3.
- **Flag:** Rhodes with synth-pad attack (no tine/bell transient), clav with
  pad sustain, chorus so deep the chords beat out of tune.

### Lead / hook
- **Job:** the singable line. It must win its register honestly — presence
  from harmonic design, not from being 6 dB louder.
- **Good:** stable pitch centre under vibrato/detune, attack fast enough to
  phrase at tempo, brightness exciting for 4 bars *and* bar 40.
- **Flag:** harshness-band (2–5 kHz) dominance, thin top octave, portamento
  smearing rhythm, a patch that only sounds good solo'd.

### Strings (incl. string machine)
- **Job:** lush width and sustained harmony; lines in octaves, stabs, swells.
  The Solina reference: saw voices through fixed filters plus a triple-BBD
  ensemble (two LFO rates, three modulated delay lines) is the whole sound —
  without the ensemble it is a flat, organ-like saw
  ([Vintage Synth Explorer](https://www.vintagesynth.com/arp/solina-string-ensemble),
  [Armon.ai Solina](https://armonai.app/en/synths/solina-v)).
- **Good:** ensemble width *without* wash — attacks still locate the chord
  change; crescendo/sustain shaping present; low strings warm, not boomy.
- **Flag:** fundamental missing under the ensemble shimmer, attack so slow
  stabs can't stab, chorus depth turning chords to soup, mono collapse.

### Brass / stabs
- **Job:** punctuation. Tight triad stabs, swells behind them
  ([Armon.ai disco](https://armonai.app/en/genres/funk-and-soul-disco)).
- **Good:** fast, unified attack across the voicing; punch from the attack
  and midrange body, not from 2–5 kHz glare; release short enough to leave
  the gap silent.
- **Flag:** stab that reads as synth-buzz, slow swell-in on a stab patch,
  harshness outlier vs the family, notes in a voicing arriving at audibly
  different times.

### Chank (guitar-ish)
- **Job:** muted 16th-note chopping in the gaps; short, clipped notes with
  space between them are the disco feel, not a defect
  ([Tunary](http://tunaryinstruments.com/guides/how-to-make-disco/)).
- **Good:** two clearly different articulations — muted (very short, mostly
  attack and low-mid body) and ringing (chord-safe sustain) — and the muted
  one never rings by accident.
- **Flag:** mute release long enough to blur the grid, ringing notes clashing
  in register with keys stabs, pick noise/alias fizz on every stroke.

### Drums / perc synths
- **Job:** time and air. Kick = short, punchy low end that doesn't fight the
  busy bass; hats/snares/claps = controlled noise with a shaped band, not
  raw white hiss.
- **Good:** kick f0 pitch and click in balance, decay short at tempo; noise
  instruments have a deliberate band centre and width; every hit identical
  unless humanisation is the patch's stated job.
- **Flag:** kick tail under the bass line, noise band centred in the
  harshness zone by default, level inconsistency hit-to-hit, DC/clicks.

---

## 2A. Reference instruments, in depth — what the real things do

Each Dasco family imitates hardware. The hardware's physics *is* the
criterion: a patch fails when it lacks the mechanism that makes the real
instrument work, not when it lacks a knob setting.

### Bass → Minimoog (and the funk bass chair generally)
- Three VCOs into a mixer that **overdrives the filter input** when pushed
  past halfway — soft asymmetric clipping *before* the filter is a large
  part of the thickness, not an effect added later
  ([Sampled](https://sampledmusicblog.com/article/minimoog-architecture-lesson)).
- The 24 dB/oct ladder filter **loses low end as resonance rises** (the
  Curtis-style behaviour; the SSM-style keeps more bass and grit). A bass
  patch whose body vanishes when the resonance character appears has
  reproduced the flaw without the compensation players apply
  ([SynthLib](https://synthlib.com/synths/dsi-sequential-prophet-5-10),
  [SST](https://sstsynths.com/minimoog)).
- Two saws detuned by a nudge (+0.1–0.3 on the fine knob — a few cents)
  beat slowly against each other; thermal drift means the oscillators are
  never phase-locked, so the sound never sits perfectly still
  ([Minimoog Patch Design](https://www.minimoog-patch-design.com/tips)).
- Filter-envelope *shape* is the note's character: sharp attack + short
  decay + low sustain = percussive funk bite; the same patch with a slow
  envelope is a pad. For Dasco: **check the filter envelope, not just the
  amp envelope, before calling a bass patch dull.**
- Implied criteria: a sub/triangle component under the saw for f0 weight;
  drive staged before the filter; resonance-vs-body tradeoff measured
  (f0 energy at the patch's working resonance, not only at resonance 0).

### Keys → Rhodes (tine) and Clavinet (struck string)
- Rhodes: a hammer strikes a tine joined to a tone bar — a tuning fork.
  The attack carries **inharmonic bell partials that decay faster than the
  fundamental**; sustain is long; played hard, the tine is driven closer
  to the pickup and the tone *growls* — velocity changes spectrum, not
  just level ([SST](https://sstsynths.com/electric-pianos),
  [AudioLexic](https://en.audiolexic.org/wiki/Electric_piano)).
- Clavinet: a rubber pad presses a steel string onto an anvil; on release,
  yarn damps the string **immediately** — near-zero sustain is the design,
  not a flaw. Its energy lives around 800 Hz–3 kHz, which is how it cuts
  through drums and bass while leaving them the low end
  ([MuzCafe](https://muzcafe.net/clavinet-in-1970s-funk-how-keyboard-riffs-cut-through-the-mix)).
- Implied criteria: Rhodes flag = bell partials absent at attack, or
  present but *not* decaying faster than f0 (metallic ring that never
  settles); clav flag = release not damped (T40 long), or attack tick
  missing (band energy present but no transient).

### Lead / hook → Minimoog lead, Prophet/Oberheim poly lead
- The polysynth lead/brass recipe is two saws with the second oscillator's
  fine tune at a few cents (≈9–10 ¢ in worked Prophet-5 examples) — width
  from beating, pitch centre from the *average*, not from either osc
  ([Armon.ai Prophet-5 V](https://armonai.app/en/synths/prophet-5-v)).
- Glide/portamento is a *landing* behaviour: the pitch must arrive and
  settle; overshoot or a slow asymptotic creep reads as drunken, not
  expressive. Vibrato is centred — the mean of the vibrato cycle is the
  pitch the harmony hears.
- Implied criteria: measure cents error on the **settled middle** of the
  note and on the **mean** across any vibrato cycle, never on a single
  FFT frame; glide notes get a "settled within X ms" number.

### Strings → Solina / string ensemble
- The Solina ensemble is **three parallel BBD delay lines** modulated by
  **two LFOs at unrelated rates** (a documented recreation uses ≈1.21 Hz
  and ≈5.82 Hz, each with three phase-shifted outputs), summed — the
  movement is quasi-random, never an obvious cycle
  ([Solaris Ensemble guide](https://middletong.com/DomeMusicTechnologies/Documentation/SolarisEnsembleUserGuide1.0.pdf)).
- Effective pitch modulation at typical depth is on the order of **±12
  cents** — the section "disagrees about pitch" by roughly a JND or two,
  not by a quarter-tone ([GearStrings](https://gearstrings.com/piano/the-great-70s-string-switchover)).
  Orientation, not law.
- BBD lines are bandwidth-limited: the wet path is *darker* than the dry
  signal, which is part of why the ensemble shimmers instead of fizzing.
  Classic tri-chorus runs mono; stereo comes from opposed phases, not
  from width processing ([Cherry Audio](https://docs.cherryaudio.com/cherry-audio/instruments/polymode/effects)).
- Implied criteria: a strings patch with a *single* LFO, an obvious cycle
  period, or full-bandwidth wet path is structurally not an ensemble —
  flag from pass 1 parameters before any render. In pass 2, look for
  pitch-wobble *distribution* (several rates) rather than one vibrato.

### Brass / stabs → Prophet-5 / OB-Xa polysynth brass
- Prophet character: focused and punchy; filter-envelope attack 0–10 ms
  reads percussive, 50–200 ms reads as a brass *swell* — both legitimate,
  but a stab patch must be the first kind
  ([Armon.ai Prophet-5 V](https://armonai.app/en/synths/prophet-5-v)).
- OB-Xa character: wider and denser, body concentrated 200 Hz–2.5 kHz,
  switchable 12 dB (open) vs 24 dB (compact) filter; per-voice pan is
  part of the size ([Armon.ai OP-Xa V](https://armonai.app/en/synths/op-xa-v)).
- Real brass attacks are not sample-synchronous across a section, but the
  spread is small: onset-asynchrony perception starts around 10–15 ms at
  low frequencies and 30–40 ms at high ones, so a voicing whose notes
  arrive >~15 ms apart reads as *broken*, not human
  ([GearStrings](https://gearstrings.com/music-theory/aiming-for-perfection)).
- Implied criteria: stab body measured in 200 Hz–2.5 kHz; attack-spread
  measured across the voicing's notes; punch must not be bought with
  2–5 kHz share alone.

### Chank → the Chic chop (a technique, not an instrument)
- Rodgers' chop: strings muted **immediately** after the pick stroke, so
  the guitar becomes a hi-hat with pitch available on accents; small
  voicings on the top strings; the restraint is the technique — the bass
  keeps the melodic job because the guitar refuses sustain
  ([The Console](https://theconsole.fm/articles/good-times-nile-rodgers.html)).
- The tone is clean, bright, dry: single-coil attack, light compression,
  no distortion or reverb blur; positions 2/4 "quack" comes from pickup
  phase cancellation in the upper mids
  ([ToneMirror](https://www.tonemirror.so/guides/funk-guitar-tone-settings)).
- Implied criteria: the muted stroke is measured in **tens of ms** with
  energy concentrated in attack + low-mids; any audible pitch in a muted
  stroke is a fail; ringing strokes are the exception and must be
  chord-safe, never the default tail.

### Drums / perc synths → Simmons SDS-V (analog) and LinnDrum (sampled)
- SDS-V voices are a **triangle oscillator with a pitch-bend envelope
  plus noise, through a 4-pole SSM filter**: the tom "pew" is a pitch
  envelope falling to the note; the kick is the same recipe with the bend
  nearly off and a huge low end that needs high-passing in practice
  ([Samples From Mars](https://samplesfrommars.com/collections/drum-synths/products/sdsv-from-mars),
  [Simmons](https://simmonsdrums.net/sound-library-electronic-kits)).
- Dance-kick practice from the machine era: dry, decay roughly
  **200–300 ms**; the big snare is a gated reverb cut after **150–300 ms**
  — the tail is *truncated*, which is why it reads huge but leaves the
  grid clear ([Armon.ai synth-pop](https://armonai.app/en/genres/pop-synth-pop)).
- LinnDrum's lesson is the opposite of synthesis: sampled acoustic hits,
  so **hit-to-hit consistency is the instrument**. A Dasco drum patch
  that varies randomly per hit is imitating neither machine — it is just
  unstable, unless humanisation is its stated job.
- Implied criteria: pitched drums get an f0-track (start pitch → settled
  pitch → bend time); noise drums get a band centre/width and a
  tone-to-noise ratio; every drum gets a hit-consistency number (level
  and centroid spread across 8 identical hits).

## 3. Measurable vs ear-only — be explicit

**Measured on the render (name the instrument):**
- Loudness: BS.1770 integrated/short-term LUFS on the fixed phrase
  ([Kouncil](https://kaud.io/tools/blog/Kouncil-Algorithms)); family-relative
  LUFS offset is the audit number, absolute LUFS is not.
- Level hygiene: sample peak, true peak, RMS, crest factor
  ([Armon.ai analysis](https://armonai.app/en/mixing/analysis-spectrum-lufs-true-peak-correlation-crest-factor)).
- Pitch: f0 track → cents error, drift, vibrato centre.
- Spectrum: band energies, centroid, tilt (dB/oct), rolloff — brightness
  **[PROXY]** ([Everysong](https://everysong.app/blog/13-audio-traits-explained)).
- Harshness: weighted 2–5 kHz power share — the ear is most sensitive in
  this band (ISO 226 equal-loudness), so excess here is the usual fatigue
  suspect; still a **[PROXY]** for "hurts", not a proof
  ([Kouncil](https://kaud.io/tools/blog/Kouncil-Algorithms)).
- Time: attack rise time, decay curve, T40 after note-off, tail level at
  next onset.
- Cleanliness: inharmonic-energy ratio, noise floor, DC offset, clicks.
- Stereo: L/R correlation (overall and low band), M/S ratio, mono-sum loss.

**Semi-measurable (measure, then confirm by ear):** brightness, punch
(crest + attack + low-mid energy), width, wash (T40 + wet/dry + attack
smearing together). No single number owns any of these words.

**Ear-only (never let a metric cast this vote):** cheesy vs classy; dated in
the good way vs dated in the bad way; character/identity within the family;
groove feel of an articulation; whether a bright patch is exciting or tiring
over a full loop; whether a flaw is actually the patch's charm. The audit
*flags suspects*; Wim's ears convict or acquit — same division as the
listening tests.

---

## 3A. Measurement methods, concretely — and how each can lie

Same fixed phrase, same diagnostic notes for every patch in a family.
Unless stated, spectrum work uses an STFT (2048-point Hann window at
48 kHz, 50% overlap) and **attack and sustain are always measured
separately** — averaging them together is the single easiest way to make
every number below meaningless.

| Metric | How, concretely | Validity note — how it lies |
|---|---|---|
| Loudness (family-relative LUFS) | BS.1770 integrated over the full fixed phrase; report offset vs family median | Phrase-length and gating make absolute LUFS incomparable across different material. Only same-phrase, same-family offsets mean anything. |
| f0 / cents error | Autocorrelation or YIN track per note; take the **median of the settled middle 50%** of each note; vibrato notes: mean over full cycles | Octave errors on weak-f0 patches (tracker jumps to 2f0) — cross-check against the spectral peak. A single FFT frame at the attack measures the scoop, not the pitch. |
| Band energies / harshness share | STFT energy in bands (f0 band, 200 Hz–2.5 k, 2–5 k, >8 k) over the **sustain** portion; attack reported separately | Transients inflate the HF share — a punchy patch can read "harsh" purely because it attacks well. Never judge harshness from a whole-note average. |
| Sharpness (acum) | DIN 45692 sharpness on the sustain portion, compared **at matched loudness** | Sharpness is level-dependent in some formulations and is a *position* measure (where loudness sits on the Bark scale), not a pain meter. Better than raw 2–5 k share, still **[PROXY]**. Reference: 1 acum = critical-band noise at 1 kHz, 60 dB ([Siemens](https://community.sw.siemens.com/s/article/Sharpness-in-Simcenter-Testlab)). |
| Roughness (asper) | Daniel & Weber / ECMA-418 roughness: modulation energy ~15–300 Hz, peak sensitivity ≈70 Hz | Legitimate ensemble chorus and slow beating *raise* roughness. Family-relative only; a strings patch is supposed to score here. |
| Attack rise time | Envelope follower on the dry render; time from 10% to 90% of the note's peak | Any reverb/delay send in the render inflates it. Measure tails and attacks on the diagnostic single notes, not inside the phrase. |
| Decay / T40 | After note-off on an isolated diagnostic note: time for energy to fall 40 dB below the note's sustain level | In-phrase tails are masked by the next note. A "wash" flag from phrase audio alone is a guess — confirm on the isolated note. |
| Inharmonic / alias ratio | On the **highest** diagnostic note, ensemble/chorus **off** if the patch allows: long FFT, sum energy at frequencies that are not integer multiples of f0 (± a few cents tolerance), ÷ total energy | Chorus, vibrato and Rhodes-style bell partials all put *legitimate* energy off the harmonic grid (see §8, cases 3–4). This metric convicts oscillators, not patches with intentional inharmonicity — which is why the family wording in §2 decides what counts. |
| Stereo correlation / mono loss | Pearson correlation L vs R over the sustain; repeat after a 150 Hz low-pass; mono-sum LUFS vs stereo LUFS | Wide pads are *supposed* to decorrelate. The flag is mono **loss** (body disappears in the sum), not low correlation by itself. |
| Chord attack spread (stabs) | Onset detection per note in the diagnostic stab chord; report max onset difference | If the engine fires all voices from one envelope, spread is 0 by construction — a zero here proves nothing about the patch, only about the test. |
| Hit consistency (drums) | 8 identical hits: spread of peak level, centroid and decay time | The render must bypass any humanisation/randomisation, or the spread measures the randomiser, not the patch. |
| Clicks / DC | Max sample-to-sample jump within ±5 ms of note boundaries; mean value over silent gaps | One click at a loop seam is a render artefact, not a patch defect — check whether it sits on a note boundary or the file boundary. |

## 3B. Reference values — orientation only, never pass/fail law

Published or widely-used values, collected so the audit can smell-check
its family medians. **If a Dasco family median disagrees with this
table, the family median wins** — these are other instruments, other
rooms, other decades.

| Quantity | Orientation value | Source |
|---|---|---|
| Pitch JND, complex tones, trained ear | ~5–6 cents (midrange); casual listeners notice sustained errors ≈15–25 ¢ | [Voice Science](https://www.voicescience.org/lexicon/cents/), [Audizer](https://audizer.com/guides/how-many-cents-off-is-noticeable/) |
| Vibrato extent (total) / rate | 50–100 ¢ total (±25–50 ¢), ~5–7 Hz | [Voice Science](https://www.voicescience.org/lexicon/cents/) |
| Analog drift that "feels alive" | 3–8 ¢ slow random; voice-to-voice detune 5–15 ¢ warmth, >20 ¢ becomes an effect and washes chords | [AliveNine](https://alivenine.com/journal/make-soft-synths-sound-analog) |
| Unison stack detune (Juno-style emulation) | ±1.5 / ±4.5 / ±7.5 ¢ across six voices | [Simon Klee](https://simonklee.dk/synth/synth/15-under-the-hood.html) |
| Solina ensemble LFO rates | ≈1.2 Hz + ≈5.8 Hz, three phase outputs each; effective pitch wobble ≈ ±12 ¢ | [Solaris guide](https://middletong.com/DomeMusicTechnologies/Documentation/SolarisEnsembleUserGuide1.0.pdf), [GearStrings](https://gearstrings.com/piano/the-great-70s-string-switchover) |
| Chorus delay base | ~10–20 ms (chorus); ensemble designs run longer | [Cherry Audio](https://docs.cherryaudio.com/cherry-audio/instruments/polymode/effects) |
| Synth-brass filter-env attack | 0–10 ms = stab; 50–200 ms = swell | [Armon.ai Prophet-5 V](https://armonai.app/en/synths/prophet-5-v) |
| Ladder filter passband loss vs resonance | gain ≈ 1/(1+k): ≈ −3 dB at 50% resonance, ≈ −11 to −14 dB near self-oscillation (40 Hz, cutoff 1 kHz, measured) | [UB DSP](https://ubdsp.com/blog/resonance-bass-loss) (see §8 case 1) |
| Dance kick decay / gated snare cut | kick ≈200–300 ms dry; snare gate cuts tail at ≈150–300 ms | [Armon.ai synth-pop](https://armonai.app/en/genres/pop-synth-pop) |
| Sharpness landmarks | 1 acum = reference; broadband noise typically 1–3 acum; annoyance models start counting sharpness only above ≈1.75 acum | [Siemens](https://community.sw.siemens.com/s/article/Sharpness-in-Simcenter-Testlab), [Phonometry](https://phonometry.dev/perception/psychoacoustics/sound-quality/) |
| Onset asynchrony perception | ≈10–15 ms (low freq) to 30–40 ms (high freq) | [GearStrings](https://gearstrings.com/music-theory/aiming-for-perfection) |
| Clavinet working band | ≈800 Hz–3 kHz carries the part | [MuzCafe](https://muzcafe.net/clavinet-in-1970s-funk-how-keyboard-riffs-cut-through-the-mix) |

## 4. Engine limitation vs patch fault

**The diagnostic rule:** a defect that repeats with the *same signature*
across unrelated patches and families lives in the shared engine or master
chain; a defect that isolates one patch against its family median lives in
that patch's parameters. Pass 1 + pass 2 exist to make this call with data:

| Pattern in the results | Points at |
|---|---|
| One patch is the family outlier on a metric | Patch (parameters) |
| Whole family shifted the same way vs other families | Family template / shared family code |
| Same defect in *every* family (global harshness, global wash, global thinness) | Engine or master chain |
| Defect grows with pitch in many patches | Oscillator/aliasing or filter key-tracking (engine-level) |
| Defect only at high velocity/accent | Gain staging or saturation stage (check oversampling) |
| Defect only on long notes / after note-off | Release logic, delay/reverb send, convolver (shared tail) |
| Defect only in stereo patches | Chorus/ensemble/panner implementation |
| Defect only below ~100 Hz | Fundamental generation, high-pass in the chain, PeriodicWave recipe |

**Known Web Audio terrain** (so the audit blames the right layer):
- `OscillatorNode` offers the four built-in waves or a custom `PeriodicWave`
  harmonic recipe ([MDN via docs.rs](https://docs.rs/crate/web-audio-api/0.28.0/source/src/node/oscillator.rs)).
  A fixed harmonic recipe is pitch-blind: test high notes explicitly, because
  upper harmonics approach Nyquist as f0 rises.
- `BiquadFilterNode` is a single biquad section (type/frequency/Q/gain, with
  `getFrequencyResponse`) — a 24 dB/oct ladder character needs cascaded
  sections and still won't saturate like one
  ([DeepWiki](https://deepwiki.com/ircam-ismm/node-web-audio-api/4.2-processing-nodes)).
  "Filter feels thin/plastic across all patches" is therefore an engine
  hypothesis first, a patch hypothesis second.
- `WaveShaperNode` saturation only stays clean if its `oversample` is set
  (`none`/`2x`/`4x`); a global fizz that tracks loudness is the signature of
  un-oversampled shaping
  ([Web Audio cheat sheet](https://joellof.com/blog/web-audio-api-cheat-sheet/)).
- `ConvolverNode` reverb quality *is* the impulse response, and cost scales
  with IR length — convolution is the expensive node in the graph
  ([Kappel](https://mikekappel.com/reports/seo-portfolio-public-site/web-audio-workload-scaling/)).
  Global wash with a short metallic tail = suspect the IR before any patch.
- Anything custom in an AudioWorklet (own oscillators/FM/physical models)
  re-opens the aliasing question that band-limited design answers
  ([DSP masterclass](https://henrywithu.com/the-mathematics-of-acoustic-form-a-masterclass-in-real-time-dsp-physical-sound-synthesis-and-web-audio-architecture/)).

**Audit consequence:** every flagged defect gets an *engine-suspicion* field.
Three or more patches sharing a signature promote the defect from the patch
table to an engine ticket — fixing twenty patches for one engine fault is
the failure mode this section exists to prevent.

---

## 4A. Engine upgrades, ordered by leverage

If §4's patterns convict the engine, these are the fixes that lift
*every* patch at once. Ordered by (patches affected × size of effect) ÷
risk. Each names the symptom that justifies it — none should be built
on suspicion alone.

1. **Drive/saturation stage, oversampled.** A shared soft-drive
   (mixer-style, *before* the filter where the architecture allows) with
   `WaveShaperNode.oversample = '4x'` — the default is `'none'`, which
   aliases ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/WaveShaperNode/WaveShaperNode)).
   *Symptom:* sterile/plasticky across families; patches individually
   fine, everything faintly cheap together. *Risk:* level jumps —
   gain-stage it and re-run the loudness table after.
2. **Per-voice variance + slow drift.** Fixed per-voice offsets (pitch a
   few cents, cutoff and envelope times a few %) plus slow random pitch
   drift of 3–8 ¢ and non-aligned oscillator phase starts — the measured
   recipe behind "analog" (§3B). *Symptom:* identical-note sterility;
   chords that beat in lockstep or not at all. *Risk:* overdoing it
   trips the tuning criterion — keep total spread under ~15 ¢.
3. **Reverb quality: the IR is the reverb.** A longer, naturally
   decaying impulse response, pre-delay ~10–30 ms so attacks stay clear,
   and a low-pass on the wet path so tails darken as they die.
   *Symptom:* global wash with a metallic or boxy tail on unrelated
   patches. *Risk:* CPU/memory scale with IR length (§4) — this is the
   expensive node; measure the phone budget before and after.
4. **Filter: true 24 dB/oct + resonance compensation.** Cascade two
   biquads and add passband gain makeup as resonance rises (the
   1/(1+k) loss in §8 case 1 is predictable, so it is compensatable).
   *Symptom:* patches thin out exactly when their resonance character
   appears, across families. *Risk:* per-voice CPU doubles for the
   filter section.
5. **Master chain hygiene.** Gentle bus compression for glue and a
   true-peak ceiling — and, for the audit itself, a **pre-master tap**:
   if the chain normalises or limits, patch loudness differences get
   erased before measurement, and the audit ends up grading the limiter.
   *Symptom:* everything the same loudness and flatness regardless of
   patch settings.
6. **Ensemble rebuild (strings/keys width).** Three delay lines, two
   unrelated LFO rates, band-limited wet path — the Solina architecture
   of §2A/§8 case 3, replacing a single-LFO chorus. *Symptom:* width
   that cycles audibly, or width that vanishes in mono, in several
   families at once.
7. **Oscillator band discipline.** Built-in `OscillatorNode` waves are
   already band-limited; this only bites for custom `PeriodicWave`
   recipes and AudioWorklet oscillators: rebuild wave tables per octave
   so upper harmonics never cross Nyquist. *Symptom:* inharmonic ratio
   (§3A) rising with pitch in many patches — confirm with §8 case 5's
   method before spending anything here.

## 5. Scoring rubric (per patch, per criterion — never one total)

**Test material (fixed, versioned):** one family phrase per family (the
dealer's typical grammar), plus diagnostic notes: low/mid/high pitch ×
soft/mid/loud velocity × short/long duration. Same material for every patch
in a family, every audit run.

**Row format for the defect table:**

| Field | Content |
|---|---|
| Patch / family | name, family |
| Criterion | one of §1.1–1.10 (family wording from §2) |
| Evidence | **[MEASURED]** value / **[PROXY]** value / **[EAR]** pending |
| Reference | family median + spread (IQR or MAD) from the same run |
| Deviation | value vs reference, in dB / cents / ms / % as appropriate |
| Severity | 0 none · 1 watch · 2 likely defect · 3 blocks (wrong pitch, no body where required, clipping, obvious aliasing) |
| Confidence | high = measured + parameter agrees · med = measured only · low = proxy only |
| Engine suspicion | none / possible / likely (§4 pattern) |
| Ear check | the one question Wim answers for this flag |

**Flag rule:** a criterion flags when (a) the value is an outlier against its
own family (beyond ~1.5×IQR or ~2.5 MAD) **and** the deviation is musically
material (e.g. ≥2 dB level, ≥10 cents, ≥2× tail time), **or** (b) an absolute
fail applies (silence, clipping, wrong pitch, missing f0 in bass/lead,
inharmonic energy dominant on high notes). Outlier-without-materiality is a
watch note, not a defect — families are allowed a bright member.

**Ranking:** within each family, sort by severity, then confidence, then
prevalence (how often the dealer actually deals that patch, if known). Do
**not** sum criteria into a patch score: a patch with one severity-3 defect
and nine clean criteria is worse than a patch with five severity-1 watches,
and a single number would hide exactly that.

**Output of the audit:** one ranked table per family + one engine-suspects
list. Wim hears only severity ≥2 flags and any severity-1 flag whose
confidence is low (proxy-only) — the shortlist is the deliverable, the full
table is the evidence.

---

## 6. Failure-mode catalogue — the fix phase's diagnostic table

Read across: what Wim hears → what the render shows → the likely
parameter cause → the fix direction. "Engine?" marks rows that, if they
appear in several patches at once, belong on the engine-suspects list
(§4) instead of being fixed patch by patch.

### Bass
| Failure | Likely cause | Fix direction |
|---|---|---|
| Thin / no weight | f0 weak vs 2nd/3rd harmonic; no sub or triangle component; resonance eating the passband (§8 case 1) | Add sub osc or rebalance osc mix; compensate resonance; check high-pass in the chain |
| Muddy at speed | Release too long for 16ths; filter env decay longer than the note gap | Shorten release/decay; tighten filter env before touching EQ |
| Sterile / static | Oscillators phase-locked, zero drift, identical every note | Per-voice variance + drift (§4A.2) — engine? |
| Clicky, no body | Attack transient dominates; amp attack 0 with a bright osc recipe | Soften attack a few ms; move energy from transient to f0 band |

### Keys
| Failure | Likely cause | Fix direction |
|---|---|---|
| Rhodes reads as "synth pad" | No bell partials at attack; attack too slow; sustain spectrum identical to attack spectrum | Add fast-decaying inharmonic partial layer; velocity → partial level (§8 case 4) |
| Rhodes rings metallic, never settles | Bell partials decay at the same rate as f0 (or slower) | Partial decays must be *faster* than f0 — per-partial envelopes |
| Clav sustains like a pad | Release not damped; reverb send doing the sustaining | Near-zero release (the yarn damper is the design, §2A); cut wet send |
| Chords beat out of tune | Chorus depth too high / single slow LFO sweeping all voices together | Reduce depth; decorrelate LFO phases per voice |

### Lead / hook
| Failure | Likely cause | Fix direction |
|---|---|---|
| Glassy / harsh on top notes | Inharmonic energy rising with pitch (aliasing or a pitch-blind PeriodicWave) | §3A alias test; band-discipline the wave (§4A.7) — engine? |
| Tiring over a loop, fine for 4 bars | 2–5 kHz share high *in the sustain*, not just the attack | Darken sustain (filter env), not the attack; check sharpness at matched loudness |
| Drunk pitch | Glide overshoot/creep; vibrato not centred; detune pulling the perceived centre | Measure settled-middle cents (§3A); centre vibrato; rebalance detuned osc levels |
| Only sounds good solo'd | Presence bought with level (+3 dB over family) instead of harmonics | Match family loudness, win the register with harmonic design |

### Strings
| Failure | Likely cause | Fix direction |
|---|---|---|
| Washy / soup | One LFO, obvious cycle; wet path full-bandwidth; releases stacking across chord changes | Ensemble architecture (§4A.6): 3 lines, 2 unrelated rates, darkened wet path |
| Organ-like / flat | No ensemble movement at all; static detune only | Pitch *wobble distribution*, not a fixed detune (§8 case 3) |
| Shimmer with no body | f0 missing under the ensemble (the Solina lesson) | Restore dry f0 path; ensemble is added *to* a voice, not instead of one |
| Mono collapse | Width from opposed-phase copies that cancel | Check mono-sum loss (§3A); width from detune/voicing, not phase tricks |

### Brass / stabs
| Failure | Likely cause | Fix direction |
|---|---|---|
| Buzz instead of brass | Body missing in 200 Hz–2.5 k; all energy in attack + 2–5 k glare | Two-saw recipe with working filter env; build the midrange body |
| Swell on a stab | Filter-env attack in the 50–200 ms (swell) zone | Attack ≤10 ms for stab patches (§3B) |
| Voicing arrives smeared | Per-note attack spread >~15 ms | One envelope discipline across the voicing; check voice-stealing order |
| Harsh outlier in family | Resonance peak parked in 2–5 k doing all the "character" | Move the peak or lower Q; character from osc recipe, not one resonance |

### Chank
| Failure | Likely cause | Fix direction |
|---|---|---|
| Blurs the grid | Muted-stroke release in the hundreds of ms | Muted stroke is tens of ms (§2A); shorten release, gate if needed |
| Muted strokes have pitch | Mute articulation not actually muting (osc still rings at low level) | Muted = attack + low-mid body only; pitch energy in a mute is an absolute fail |
| Fizz on every stroke | Pick/attack noise aliasing or centred in the harshness band | Band the noise deliberately; alias test on the attack recipe |
| Fights the keys stabs | Ringing strokes sustained into the keys' register and rhythm | Ringing is the exception; shorten and thin the ringing articulation |

### Drums / perc synths
| Failure | Likely cause | Fix direction |
|---|---|---|
| Kick fights the bass | Kick tail (or pitch bend settling low) under the bass line; decay ≫300 ms | Shorten decay toward the 200–300 ms zone; high-pass the tail; settle pitch above the bass f0 |
| Tom sounds like a whistle toy | Pitch-bend range too wide / bend time too slow for the note | Bend is a fast fall to the note (SDS recipe, §2A), not a siren |
| Hats/snare = raw hiss | Noise unfiltered or band centred in 2–5 k by default | Shape the noise band per instrument; tone-to-noise ratio per patch |
| Every hit different | Randomisation in level/centroid per hit, unintentional | Hit-consistency metric (§3A); consistency is the LinnDrum lesson — variation only where it's the stated job |

---

## 7. Worked example (INVENTED — shows the intended output shape)

Patch: **lead "GLASS SAW"** — *invented for this example, as are all
numbers and family medians below.* Dealer prevalence: common.

| Criterion | Evidence | Family median (IQR) | Deviation | Sev | Conf | Engine? | Ear question |
|---|---|---|---|---|---|---|---|
| 1.1 Fundamental | [MEASURED] f0 share 41% | 44% (38–51) | in range | 0 | high | no | — |
| 1.2 Harmonic balance | [PROXY] sustain centroid 4.9 kHz | 3.1 kHz (2.6–3.7) | +1.8 kHz, outside IQR | 2 | med | possible | "Bright-exciting or glassy?" |
| 1.3 Attack | [MEASURED] rise 3 ms | 4 ms (2–9) | in range | 0 | high | no | — |
| 1.4 Envelope | [MEASURED] filter env ≈ amp env shape | family varies | in range | 0 | med | no | — |
| 1.5 Dynamics | [MEASURED] centroid shift soft→loud +4% | +18% (+10–26) | timbre barely moves with velocity | 1 | med | no | "Do accents feel played or just louder?" |
| 1.6 Tuning | [MEASURED] settled error +3 ¢, drift 2 ¢ | +2 ¢ | in range | 0 | high | no | — |
| 1.7 Aliasing | [MEASURED] inharmonic ratio, top note: 18% | 2% (1–4) | 9× family; >10% = material | **3** | high | **likely** — two sibling leads show the same rise with pitch | — (measurement convicts here, §1.7) |
| 1.8 Stereo | [MEASURED] mono patch, mono loss 0 dB | — | n/a | 0 | high | no | — |
| 1.9 Decay | [MEASURED] T40 210 ms | 240 ms (180–320) | in range | 0 | high | no | — |
| 1.10 Consistency | [MEASURED] centroid spread low→high note: 3.4× | 1.8× (1.4–2.3) | top octave breaks away from the instrument | 2 | high | possible | — |
| Loudness (extra row) | [MEASURED] +3.4 dB vs family median | 0 dB (±1.2) | beyond materiality (≥2 dB) | 2 | high | no | — |

**Reading of the example:** one severity-3 (aliasing, high confidence,
engine-suspicion *likely* → this row is copied to the engine-suspects
list, not fixed inside this patch), two severity-2 (sustain brightness,
loudness), one severity-1 watch (dynamics). Wim hears exactly two
questions (1.2 and 1.5). The patch is **not** "a 6.5/10" — no total is
computed, and if the engine ticket fixes 1.7, this patch's worst row
disappears without anyone touching its parameters. That is the output
shape every real patch gets.

---

## 8. In-depth cases found online

Real cases, chosen because each one *measured or diagnosed* something —
the audit's method in the wild. Settings-only listicles were rejected;
one line on those at the end.

### Case 1 — The ladder filter that "loses bass": three suspects, one guilty
- **Sound/patch:** Moog-style ladder low-pass on bass duties; the folk
  complaint "turn up resonance, lose your low end."
- **What was examined:** three candidate mechanisms separated — (1) the
  resonance feedback genuinely subtracting the passband, (2) a
  downstream limiter/level trim pulling everything down, (3) pure
  perception: a loud narrow peak making an unchanged low band *read*
  as thin.
- **How measured:** passband gain at 40 Hz (cutoff 1 kHz) on a ladder
  model vs the closed-form prediction gain = 1/(1+k): −2.8 dB measured
  vs −2.8 predicted at 50% resonance; −11.3 vs −11.4 near maximum —
  prediction within 0.1 dB at every setting.
- **Fix/insight:** only mechanism 1 is the filter, and it is exactly
  compensatable because it is predictable; mechanisms 2 and 3 are
  measurement and perception traps, not defects.
- **Lesson for Dasco:** before flagging any patch "thin at resonance,"
  measure the low band itself, check the master chain for level
  compensation, and remember the ear can be the thing that's wrong.
  This is Wim's metric rule with a worked proof.
- Source: [UB DSP — Why Your Filter Loses Bass When You Turn Up the Resonance](https://ubdsp.com/blog/resonance-bass-loss)

### Case 2 — Minimoog fatness lives in the mixer, not the filter
- **Sound/patch:** Minimoog bass, the reference Dasco's bass family
  imitates.
- **What was examined:** a full architectural teardown — where in the
  signal path the celebrated thickness is actually generated.
- **How diagnosed:** stage-by-stage analysis: oscillator mixer dials
  past halfway **overdrive the ladder filter's input stage** (soft
  asymmetric clipping *before* filtering); three oscillators are never
  phase-locked (thermal drift), so the waveform never repeats exactly;
  the ladder's own bass loss at resonance (case 1) is the price, paid
  knowingly.
- **Fix/insight:** "fat" = drive placement + perpetual slight motion,
  not a filter trick and not an EQ curve.
- **Lesson for Dasco:** pass 1 must record *where drive sits in the
  chain* for every bass patch; a patch with drive after the filter (or
  none) is structurally not a Minimoog bass, whatever its EQ measures.
- Source: [Sampled — The Minimoog architecture and why it still teaches](https://sampledmusicblog.com/article/minimoog-architecture-lesson)

### Case 3 — The Solina ensemble, reverse-engineered to numbers
- **Sound/patch:** ARP Solina string ensemble — Dasco's strings
  reference.
- **What was examined:** the ensemble circuit itself, by a team
  recreating it (Dome Music Technologies' Solaris).
- **How measured:** three parallel BBD lines; **two** LFOs with three
  phase-shifted outputs each, at unrelated rates (defaults ≈1.21 Hz and
  ≈5.82 Hz) and comparable depths (≈68–69%); stereo derived by
  *weighting the same three lines differently per side*, not by a
  width processor. Rates set too close together produce audible
  beating — the non-ratio relationship is load-bearing.
- **Fix/insight:** the shimmer is a *measured architecture*: decorrelated
  modulation at several rates. A single-LFO chorus at any depth is a
  different (and cyclic, seasick) effect.
- **Lesson for Dasco:** strings patches can be flagged from pass 1
  parameters alone — count the LFOs and compare their rates before any
  render is measured. "Ensemble" is a structure, not a depth knob.
- Source: [Solaris Ensemble user guide (PDF)](https://middletong.com/DomeMusicTechnologies/Documentation/SolarisEnsembleUserGuide1.0.pdf)

### Case 4 — Rhodes vs DX7 E.PIANO 1: inharmonicity as identity
- **Sound/patch:** Fender Rhodes vs the DX7's E. PIANO 1, the most
  analysed electric-piano imitation in the literature (Lavengood,
  *Journal of Popular Music Studies*, 2019).
- **What was examined:** why the imitation reads as "80s" rather than
  "Rhodes": spectrogram comparison (RX, FFT 2048, Mel scale) of partial
  range, partial density and harmonic-vs-inharmonic structure — the
  DX7's partials reach ~3.9 octaves above f1 vs the Rhodes' ~3.1, with
  different density and series fit. Independent bench measurements of
  real tines (FFT peak-picking in MATLAB) find upper partials deviating
  ~3–10 cents from integer multiples in the low register, occasionally
  far more — the bell character *is* measured inharmonicity that
  decays faster than the fundamental.
- **How diagnosed:** spectrograms + per-partial frequency tables, not
  listening impressions.
- **Fix/insight:** neither instrument is "wrong"; they are measurably
  different instruments, and the difference lives in partial behaviour
  over time.
- **Lesson for Dasco:** the §3A inharmonic-energy metric must be
  family-aware: on a lead it convicts aliasing; on a Rhodes-type patch,
  *fast-decaying* inharmonic partials are the identity and their
  **absence** is the flag. Same number, opposite verdicts — the family
  wording decides.
- Sources: [Lavengood 2019 (Scribd)](https://www.scribd.com/document/634074350/Lavengood-2019-What-Makes-It-Sound-80s-The-Yamaha-DX7-Electr),
  [Tonalux — Rhodes tines and Wurlitzer reeds](https://tonalux.org/blog/rhodes-tines-wurlitzer-reeds-electric-piano-physics)

### Case 5 — Aliasing shootout: naive vs PolyBLEP vs 4× oversampling
- **Sound/patch:** a plain digital sawtooth — every family's raw
  material.
- **What was examined:** how much inharmonic energy three oscillator
  methods actually produce, at several pitches (48 kHz, 2 s tones).
- **How measured:** FFT with a control oscillator (summed partials)
  validating the method itself (control measured ≤ −108 dB, so the
  ruler adds ~nothing). Naive saw alias energy at A4 ≈ −20.6 dB
  relative to harmonics; 4× oversampling ≈ −33.2 dB; PolyBLEP
  ≈ −40.6 dB — i.e. oversampling alone bought ~12.6 dB, PolyBLEP
  ~20 dB, and the worst naive alias at C8 sits only ~21 dB under the
  fundamental as an out-of-tune whistle *below* the note. An
  independent measurement set agrees in shape: at 10 kHz a naive saw
  leaves ~24% of its energy off-harmonic vs ~0.68% for PolyBLEP.
- **Fix/insight:** fix aliasing at the oscillator (band-limited
  generation), not by oversampling a naive source and hoping.
- **Lesson for Dasco:** §3A's alias test gets a validated method and a
  sanity scale — and §4A.7's priority is evidence-based: if Dasco's
  oscillators are built-in `OscillatorNode`s, they're already
  band-limited and this case closes cheaply; if any custom wave or
  worklet oscillator exists, it is suspect #1 for every "glassy top
  octave" flag in the building.
- Sources: [Drey Andersson — Virtual Analog Synthesis](https://dreyandersson.com/music-production-terms/virtual-analog/),
  [Band-limited synthesis measurements](https://ttm.github.io/music/bandlimited_synthesis.html)

### Case 6 — Juno-106 noisy chorus: diagnose by reference unit, not by swapping parts
- **Sound/patch:** a Roland Juno-106 with two complaints — a nearly
  dead noise source and an "oceanic" swishing behind the chorus.
- **What was wrong:** not what a previous technician had assumed (he'd
  already replaced the noise transistor — a misdiagnosis; it tested
  good). The noise fault was a resistor drifted from 10 kΩ to 490 kΩ,
  starving the OTA gain stage. The chorus fault was aged MN3009 BBD
  chips.
- **How measured:** every passive and rail checked *before* parts were
  swapped; chorus output noise floor measured at 670/666 mV against a
  healthy reference Juno's 225/220 mV — roughly 3× spec — then
  re-measured after each intervention: new BBDs → 60–90 mV, new clock
  chips → 20–45 mV.
- **Fix/insight:** measure against a known-good reference, change one
  thing, measure again. The final unit ended up 5–10× quieter than the
  healthy reference.
- **Lesson for Dasco:** this is the audit's whole design in one repair
  story — the family median *is* the healthy reference unit, §3A's
  noise-floor row is the 670 mV reading, and "replace the obvious part
  first" is the failure mode both stories warn against.
- Source: [Rudi Makes — Juno-106 dead noise source & noisy chorus](https://rudimakes.com/repairs/roland-juno-106-dead-noise-source-noisy-chorus-r115-drift-bbd-replacement.html)

*Considered and dropped: the many "iconic disco synth sounds" listicles
— settings without measurements or diagnosis; nothing in them the
audit can use.*
