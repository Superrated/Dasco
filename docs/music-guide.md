# Disco Dasco music guide v2: genre, theory and what makes a groove a hit

The reading copy for everyone who steers Dasco's sound (v2, 2026-12-17). It merges five earlier docs, the first
round of web research (N1–N16) and a second, deeper round (N17–N49) on hooks, arranging, strings, groove,
harmony, timbre and hit prediction.

| merged from | what it contributed | still useful for |
|---|---|---|
| `corpus-genre.md` | per-world grammar, research sources R1–R29, bass-card audit | full per-world prose, bass-card batch details |
| `corpus-report.md` | corpus vs Dasco numbers, hook-generation extraction | per-file method notes, metric definitions |
| `corpus-cleanup.md` | cleaned per-world medians (227 files) | the exclusion list and how to reproduce it |
| `genre-design.md` | register and brightness lanes per layer | Dasco-side filter numbers |
| `docs/archive/reports/note-faults-2026-12-15.md` | why parts clash with each other | the bug list (mostly fixed since) |
| handoff `disco-reference-midi/PACKS.md`, `pack-arrangement.json` | song-shape and peak-section numbers | intro/break/peak shape per song |

**Precedence when sources disagree:** cleaned medians > main-bar bass numbers > whole-file numbers > research >
inference. Peak-section numbers beat whole-song numbers for the groove itself (section 1.1).

**Tags.** **DATA** = measured from the reference MIDI corpus. **RESEARCH** = published studies or production
practice (sources at the end; weak sources are flagged *weak*). **INFERENCE** = our conclusion. **DECISION** = a
rule Wim has set. Every decision is open to scrutiny: where evidence cuts against one, section 6.0 sets out both
sides and names the test that would settle it. **EAR** = listening verdicts. These live only in Part 7 and
Appendix E (public since 2026-12-17, Wim: ratings and listening findings may be public).

---

## Part 1: The core idea in one page

### 1.1 What the groove is for

**DECISION.** The groove Dasco builds is the song's **max moment**, its peak or chorus. Song mode makes the
other sections by taking parts away. So every layer playing is right for the groove. The open problem is
**coordination**: who leads, who answers, who holds. The groove also has to leave room for a future **human
vocal**. Dasco makes no AI vocals, and the end goal is a hit record with a real singer.

Consequences for the numbers:
- **Judge the groove against records' peak sections, not whole-song medians.** In the classic-disco song corpus
  the dance subset's peak density is **52.8 pitched notes/bar [IQR 40.8–74.8]**, against a whole-song median
  of 39 (DATA, n=47, `pack-arrangement.json`). The handoff metrics give about 51/bar at peaks (45–62 by world)
  against about 35 for whole songs. Dasco's groove plays about 38/bar, which is **thinner than a record's
  peak**, not busier.
- Peaks are short on records: about 20% of the song, with the longest peak run about 10 bars [5–14]. The lead
  plays in 80–90% of mid-song bars (DATA, PACKS.md).
- The whole-song hook figures in Part 2 (32–56% rest bars, ~2.3 notes/bar) **include verses and breaks**.
  Measured on the peak sections themselves (Part 7, 223 records): peaks run **46 pitched notes/bar**, the hook
  plays ~4 notes/bar and is absent in ~20% of peak bars, with ~2.8 beats between phrases. These peak numbers
  are the targets in 6.6.

### 1.2 Six principles

1. **One band playing one idea.** Each layer has its own role, and the roles fit together: foundation, pad,
   rhythm, lead, fills (RESEARCH [N17]). The disco core is rhythm guitar, bass and drums. Keys and guitar form
   the harmonic "pad", and strings and horns play **lines** (RESEARCH [N9][N32]). Layers must differ in
   timbre, register and repetition pattern, or they merge (RESEARCH [N30]).
2. **Parts answer each other instead of piling up.** Fills play in the gaps between lead lines (RESEARCH
   [N17]). Riffs and grooves come in 1- or 2-bar units, often in call and response with the vocal (RESEARCH
   [N29]). Chic's bass reacted to the guitar, and the guitar was simplified where the two doubled (RESEARCH
   [N10][N11]).
3. **Medium syncopation, placed against the beat, in few layers.** Groove peaks at medium syncopation
   (RESEARCH [N4][N24]). Syncopation that anticipates a strong beat drives groove. Extra weak-beat syncopation
   and extra density add little (RESEARCH [N24]). Harmony should be simple to medium; a flat-9 rub weakens
   the groove (RESEARCH [N5]).
4. **A hook is conventional in shape, repeated, prominent, with one twist.** Fast recognition goes with
   conventional melody, melodic repetition and a prominent lead voice (RESEARCH [N18]). Earworms have common
   global contours (arches) and mostly stepwise or repeated-note motion between turning points (RESEARCH
   [N1]). Correction to v1: "longer notes and smaller intervals" did **not** replicate in the 2017 study (Part 6.1).
5. **The bed repeats exactly; the star varies at phrase ends.** Exact repetition invites movement and
   singing along (RESEARCH [N6]). A part that repeats exactly fades into the background of attention (RESEARCH
   [N12]). In pop, the drums and rhythm guitar form a fixed layer while melody and lead vary against it
   (RESEARCH [N29]).
6. **The top voice gets heard as the tune; the bottom voice sets the time.** With two simultaneous voices,
   the higher one's pitch is encoded more strongly, and timing is driven by the lower one (RESEARCH [N22]). So
   whatever sits highest competes with the hook for "melody" status, and the bass leads the feel.

What this means for Dasco: **plan the peak groove as an arrangement first** (who leads, who answers, who holds,
where the vocal will go), then deal cards inside that plan, then judge the whole groove. Part 6 turns this into
numbers.

---

## Part 2: The reference corpus

271 MIDI transcriptions across 12 worlds, cleaned to **227 files** on 2026-12-14 (13 ballads, 24 non-disco and 7
duplicates removed). There is also a separate 67-file classic-disco **song-shape** set (47 dance titles) used
for intro, break and peak numbers (PACKS.md). The corpus is not in the repo (Wim's zip `Corpus_and_metrics`).

Caveats that apply everywhere: transcriptions are quantized, so swing can't be measured. Vocal lines are often
missing, and hook numbers suffer first. The lead was identified in only 27 of 47 song-shape files. Single
files are noisy; medians are robust. JACK (5 files) and PLATEAU (5) are hints only. ITALO is 10 of 17 Modern
Talking. Most metrics below are **whole-file** medians, so they understate peak density (section 1.1).

### 2.1 Corpus vs Dasco: the gaps that matter (DATA, 2026-12-12 render of 50 grooves)

| metric | records (whole file) | Dasco (Dec 12) | reading |
|---|---|---|---|
| clash total % | 2.7 | 2.6 | not the problem on average; outliers are |
| notes/bar (pitched, all parts) | 39.9 (peaks ~51–53) | 40.3 | below a record's peak |
| bass notes/bar | 5.6 | 6.0 | matches |
| **hook notes/bar** | **2.3** | **4.3** | hook ~2× too busy, though peak hooks are denser than this |
| **hook rest bars %** | **54** | **0** | whole-song figure; at the peak, read as in-bar gaps |
| **onsets on beat / offbeat 8th / inner 16ths** | **47 / 30 / 20** | **24 / 24 / 50** | records lock to an 8th grid |
| **beat+offbeat onsets %** | **80** | **50** | same gap |
| **repeat bars %** | **12** | **0** | Dasco never repeated a bar |
| bar similarity (consecutive) | 0.26 | 0.13 | |
| bass octave jumps/bar | 0.21 | 1.38 | octave bounce everywhere (one world's trait) |
| lead in bass gaps % | 45 | 61 | over-optimised dovetailing |
| hook register (MIDI) | 74 | 67 | since changed by the v1.894 peak gate |
| hook − strings / − guitar (semitones) | +1 / +13 | −8.8 / 0 | see the strings decision, 6.0 |
| hook steps / leaps ≥5 % | 43 / 11 | 16 / 27 | Dasco hooks leapt; records step |
| hook motif repeat bars % | 43 | 0 | |
| hook interval 3-gram repeat % | 65 | 31 | |
| hook phrase length (beats) / notes | 4.2 / 6 | 1.8 / 3 | Dasco phrases were fragments |
| strong-beat hook degree root/5/3 % | 28 / 15 / 13 | 16 / 20 / 10 (b7 26) | Dasco leaned on the b7 |

Several of these have been worked on since Dec 12. The re-measure (Part 7) says where each stands now.

### 2.2 Per-world numbers (cleaned medians; bass from main bars)

Main bars are the bars that carry the groove loop: dense and repeating. Whole-file bass numbers include verses
and fills, and they overstate the octave bounce in modern and jack.

| world | tempo (use) | bass n/bar | oct jumps/bar | root % | hook n/bar | hook rest % | hook reg | phrase beats / notes | repeat bars % | sync % | clash % | notes/bar | swing (research) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| classic | 115 (110–125) | 7.4 | 0.23 | 51 | 2.1 | 56 | 73 | 4.2 / 6 | 17 | 59 | 3.0 | 42 | live, light |
| philly | 120 (112–124) | 7.1 | 0.01 | 47 | 2.7 | 45 | 77 | 5.5 / 9 | 21 | 51 | 2.0 | 39 | 52–55% |
| rink | 120 | 7.7 | 0.05 | 59 | 2.7 | 45 | 74 | 2.75 / 4 | 28 | 59 | 2.4 | 33 | — |
| sunset | 109 (100–115) | 7.5 | 0.19 | 45 | 2.0 | 53 | 72 | 4.7 / 7 | 22 | 57 | 3.3 | 33 | light shuffle |
| paris | 120 | 8.0 | 0.35 | 63 | 2.35 | 47 | 74 | 4.7 / 7 | 39 | 61 | 1.1 | 39 | — |
| munich | 120 (120–132) | 8.7 | 0.73 | 68 | 3.2 | 32 | 70 | 5.9 / 9 | 39 | 60 | 2.2 | 33 | **0** |
| italo | 120 (118–128) | 8.7 | **4.26** | 70 | 2.6 | 36 | 74 | 3.0 / 5 | 31 | 65 | 1.1 | 36 | 0 |
| cosmic | **98–110** | 8.0* | 0.14 | 63 | 2.45 | 48 | 76 | 6.7 / 8 | 37 | 53 | 3.5 | **27** | — |
| modern | 120 (110–125) | 7.8 | 0.05 | 58 | 2.3 | 52 | 68 | 5.0 / 8 | 33 | 61 | 3.1 | 37 | — |
| garage | 120 (122–128) | 5.2 | 0.00 | 51 | 2.9 | 40 | 63 | 3.7 / 5 | 37 | 66 | 2.8 | 31 | triplet-shuffle option |
| jack | 122 (120–130) | (8.7) | (0.01) | (69) | 1.3 | 47 | 62 | (7 / 10) | 26 | 64 | (5.7) | 37 | **60–80%** |
| plateau | 123 (120–126) | 6.3 | 0.00 | 51 | (artefact) | (88) | 69 | — | 45 | 58 | 2.3 | 31 | 55–60% |

\* Cosmic main-bar density is at the source records' native tempo. At the real cosmic tempo (98–110), lines
read sparse and heavy: long notes, few attacks. Brackets = untrusted (wrong-identity or vocal-less files).
Hook n/bar, hook rest and notes/bar are whole-file figures.

Four things every world shares (DATA): hook onsets sit on beat+offbeat 69–94% of the time; clash stays at
1–4%; the bass plays root on most strong beats (47–78%); and over the whole song the hook rests in 32–56% of
bars.

### 2.3 Song shape (DATA, classic-disco song set, n=47 dance titles)

| measure | records | what it means for song mode |
|---|---|---|
| peak density | 52.8 notes/bar [40.8–74.8] | the groove's target band |
| break density / peak | 0.51 | breaks halve density but keep bass, kick, hats, keys (100% of break bars), guitar 88% |
| intro after 8 bars / peak | 0.39 | the band is in by bar 2, the lead by ~6 |
| outro last 8 / peak | 0.77 | live disco ends full |
| peak share of song | 20.5% | the max moment is used sparingly |
| lead presence by song decile | 36→79–90% mid-song | the lead is nearly always on in the middle |

Filter house behaves differently: there the bass drops in 80–100% of breaks (earlier disco-house set). Both can
be true, per family.

### 2.4 Dasco's Sound Worlds and the corpus worlds

| Sound World (app) | packs (corpus world) |
|---|---|
| LIVE | philly, rink (classic grammar underneath) |
| ITALO | munich, italo |
| COSMIC | cosmic, sunset |
| NY | garage, jack |
| FRENCH | plateau, paris |
| BOOGIE | modern |

---

## Part 3: Per-world grammar

Short form. Full prose and per-claim sources: `corpus-genre.md`.

**CLASSIC: the reference groove.** Live disco: an orchestra over a funk rhythm section, everything played.
- Bass: ~7.4 notes/bar, root ~50%, very few octave jumps. The movement comes from rhythm placement: the most
  inner-16th live style, though still 8th-led. Chromatic approaches come before ~43% of root changes, placed
  around step 14, mostly from below. Bar 4 changes the rhythm mask, not the density.
- Drums: four on the floor, open hat on every offbeat, snare on 2 and 4, a clap layer, congas and shakers.
- Other parts: strings and brass playing lines and stabs, Rhodes or clav, chank guitar on 16ths.
- Hook: phrases with breathing room, in call and response with horns or strings.

**PHILLY: orchestral soul with a walking bass.** A soul band wearing an orchestra.
- Bass: the most melodic bass grammar. Root only 47%; colour spent in the low register (5th, 3rd, 4th, 9th,
  chromatic). Legato, with long notes covering ~79% of the bar. Octave jumps ≈ 0. The one world that
  approaches more often **from above**.
- Drums: Earl Young's beat, with an open hat on every offbeat as the signature, discreet ghost snares, 16th
  congas and tambourine. Swing 52–55%, drums slightly ahead.
- Form: the cleanest grid in the corpus (84% beat+offbeat) and square 8-bar phrases.
- **Strings are written lines**: a rising violin motif answered by a falling cello line, never pad blocks.
- Hook: the longest phrases of the song worlds (5.5 beats / 9 notes), high register (~77).

**RINK: roller-rink party disco-funk.** The party canon.
- Bass: funk-busy (~7.7/bar), root ~59%, no bounce. Movement comes from rhythm, not register.
- Claps and party percussion are structural.
- Hooks are the **shortest of all worlds**: 3–5-note chant cells (2.75 beats), high, coming straight back.

**SUNSET: yacht and smooth soul.** Jazz harmony at walking pace (100–115 BPM).
- Rhodes-led riffs; maj7, m9, sus and slash chords. Plain triads sound wrong here.
- Bass: melodic and walking (root ~45%, 5th-led), with the most runs and phrase-end fills of any world.
- Drums: a tight dry kit, 16th hats, ghost notes, light shuffle.
- Hook: the loosest grid (69%), so off-grid hooks are correct here.
- Highest held clash of any world: watch pad voicings.

**PARIS: Euro-disco pop over French orchestral roots.** Pop-simple harmony with orchestral weight.
- A true loop world: bar 2 repeats bar 1's bass rhythm 83% of the time.
- Bass: a busy vamp (~8/bar), root ~63%, pentatonic-leaning riffs, and the most routine approaches (55% of
  root changes).
- Drums forward. Hooks sing high (~75) and stay on the grid.
- The arrangement morphs slowly over a held groove.

**MUNICH: the sequencer takes the band.**
- Bass: strict 8th/16th sequenced lines, the most staccato in the corpus, root ~68%, a real octave component
  (~0.7 jumps/bar).
- **Zero swing**; snare doubled with clap; tambourine instead of congas.
- Hook: the densest of the disco worlds, but long and floating (6 beats / 9 notes).
- Slow builds on a running loop.

**ITALO: octave-bounce synth pop-disco.**
- The **only** true octave-bounce world in the loop itself: ~4.3 jumps/bar landing on offbeat 8ths, an **8th**
  pulse with air (8.7 notes/bar, never wall-to-wall 16ths).
- Harmony: minor loops (i–VI–III–VII, i–VII–VI–V), major V at cadences, one chord per bar, 16th arpeggios on
  chord tones.
- Hooks: short (3 beats / 5 notes), high, coming back fast.

**COSMIC: a DJ practice, not a record genre.**
- Records slowed into a 90–110 BPM hypnotic flow: tribal percussion, tape echo, floating pads, slow arps.
- **Use 98–110 BPM**, and the lowest density (cap ~27 notes/bar).
- Bass holds a root while the harmony drifts.
- Hooks: long and patient, with long rests (6.7 beats; rest before ~3.9 beats).

**MODERN: nu-disco and disco house.** Disco rebuilt in the box: played feel on house bones.
- Bass stays low in the **loop** (0.05 jumps/bar); the bounce lives in fills.
- Ghost notes and slides; filter moves as arrangement energy.
- Hook sits **inside** the groove (~68), often a looped chopped phrase.

**GARAGE: vocal garage house (US lineage).**
- Gospel stabs on piano and organ; swung hats.
- Bass: heavy, legato, one register (~5 notes/bar, root ~51% with 5th/9th colour, no bounce).
- Hooks are **chops**: short, repeated, re-pitched.
- Keep the 4/4 kick.

**JACK: Chicago jackin' house.** Research-led: the corpus files are the wrong genre.
- Swing 60–80%, in the drums **and** the bass.
- Ghost kicks, displaced layered claps, a dirty perc hit on step 15.
- One short chopped riff over one or two chords.

**PLATEAU: deep house and filter house.** Two modes:
- DEEP: a rolling one-register sub bass walking the offbeats, m7/m9 Rhodes, sparse.
- FILTER: a disco loop through one resonant low-pass that opens over 8–16 bars, with a sidechain pump.
- Bass holds a root under drifting harmony and approaches from above.

### 3.1 Cross-world cautions

1. **The octave-jump stereotype.** In the loop, octave jumping is real only in italo (4.26/bar) and partly in
   munich (0.73). An octave-bounce bass in classic, philly or sunset is the clearest wrong-world trait in the
   data.
2. **Main bars vs whole file, peak vs song.** Tune loop behaviour to main-bar and peak numbers. Whole-file
   numbers describe the song.
3. **Swing is invisible in the corpus.** Every swing number is research, set per world and checked by ear.
4. **Untrusted worlds:** cosmic tempo, jack identity and plateau hooks. See the table brackets.

---

## Part 4: Where parts sit (registers and lanes)

DATA, MIDI note numbers, median [IQR]. Disco family n=222, house family n=49.

| layer | disco | house | Dasco (as dealt, Dec 14) |
|---|---|---|---|
| bass | 36 [34–40] | 37 [33–42] | 40 (+3–4) |
| chords (keys) | 63 [60–67], voicings inside C3–C5 | 62 [59–69], centred ~C4, nothing below C3 | 62–63 |
| guitar (chank) | 62 [58–64], 3–4-note voicings on the high strings | 62 [60–68] | 62 |
| strings | 67 [63–72] | 65 [61–68] | 79–81 (**DECISION: stays high**, 6.0) |
| lead / hook | 72 [66–79], peaks 79 | 67 [62–75], peaks 74 | peak gate at 74 since v1.894 |

**Lanes (DATA + RESEARCH):**
- lead − chords: disco +9, house +7 semitones.
- lead − strings on records: **about +5** in both families. Strings sit at or just under the lead and trade
  phrases with it. Dasco keeps the strings high by decision (6.0, row S). What that requires is in 6.3.
- lead − bass: ~+36 (three octaves).
- Below ~C3 (MIDI 48) belongs to bass and kick alone.
- **The topmost line is heard as "the tune"** (RESEARCH [N22][N23]). On records the hook is the highest
  melodic line most of the time, and violins in their high register cut through a mix (RESEARCH [N33]). If
  Dasco's strings sit above the hook, the strings must not compete with it melodically. They should hold
  long notes or answer in the hook's gaps (6.3).
- **The bass sets the time** (low-voice timing superiority, RESEARCH [N22]). This backs Wim's rule that the
  bass sets the rhythm cell and accents.
- **Vocal room (INFERENCE).** A future human lead voice will sit roughly in the lead lane. The peak groove
  needs a lead lane that can be **vacated**: the instrumental hook either becomes the vocal's answer (fills,
  [N17]) or yields the lane. No source gives vocal-pocket numbers for disco, so none are invented here.
- House: the chords own the mid zone, and their filter position is the energy curve. In deep and filter house
  the chord layer *is* the hook.

---

## Part 5: Harmony (vamps, colour, and why "every part fits the chord" still clashes)

### 5.1 What disco and house harmony is

- **Loops and shuttles, not cadences.** Groove music runs on one-chord vamps and two-chord "shuttles", often
  modal (Dorian, Mixolydian). Cadences are scarce because finality breaks the groove. Chords mark metrical
  positions more than they carry function (RESEARCH [N38], summarising Tagg; a practitioner source, moderate
  weight). Generator: a 2-chord or 4-chord loop with one chord per bar (or two per bar at most), and no V–I
  pull except where the world has one (italo's major V).
- **Root frequencies in pop and rock:** I, then IV, V, bVII, vi (RESEARCH [N19]). Dance minor loops replace this
  with i–VII–VI and its rotations (italo, Part 3).
- **Melody degrees:** 1 is the most frequent, then 5. Among chromatic degrees **b7 is more common than 7**, and
  b2, #4 and b6 are rare (RESEARCH [N19]). The commonest melodic scale sets are the major scale and the
  "pentatonic union" 1-2-b3-3-4-5-6-b7 (RESEARCH [N19]). The b7 is idiomatic as a passing or colour tone, but
  the corpus puts it on strong beats rarely (Part 2: strong-beat root/5/3 = 28/15/13%).
- **Melodic-harmonic divorce.** In rock, melody and harmony often run independently in verses: pentatonic
  melodies with unresolved non-chord tones. Choruses tend to become **unified**, with melody and accompaniment
  governed by the same harmony (RESEARCH [N20]). Since Dasco's groove is the chorus, this argues for the
  **unified** case: the hook follows the chord track at the peak.
- **Extensions by world.** Classic disco: major and minor 7ths, more jazz than pop (RESEARCH [N32]). Deep house:
  m7 and maj7 with 9ths and 11ths stacked on minor 7ths. The 7th is often dropped an octave to keep voicings
  close, and the top note is the most audible (RESEARCH [N39]). Sunset: maj7, m9, sus, slash. Italo and paris:
  triads, with 7ths as colour.

### 5.2 Why parts clash (DATA from Dasco renders, 2026-12-15)

Each layer can be right on its own and still rub against another, because nothing looks at the parts together:
1. The chord itself holds a semitone (maj7: the 7th next to the root). Keys on the 7th rub against the hook or
   bass on the root.
2. Lines use passing and approach notes, and no layer knows when another does.
3. Parts change chord at different moments: the bass anticipates, the strings hold over, the keys push.
4. Colour notes land against another part's chord tone (sus4 in the keys vs the 3rd in the hook).

**The three arranging rules** (standard practice; the FIT stage and, since v1.890, the shared `legal()` pass):
1. **One shared chord spelling.** Every part reads the same tone set per step, colour included. In voicings the
   7th sits above the root, never a semitone against it.
2. **Avoid notes only in passing.** A note a semitone above a spelled chord tone may sound only short and
   between beats, never held or on the beat.
3. **A note held over a chord change must belong to both chords.** Otherwise it ends or moves at the change.

Records run 1–4% clash. The offenders are long or held overlaps, especially on the beat. Medium chord complexity
is fine for groove; a flat-9-type rub hurts it (RESEARCH [N5]).

### 5.3 Voice leading for keys and strings

- The perceptual basis of the classical rules (highest-voice dominance, streaming, masking) is set out in
  [N23]. Practical consequences: **keep each voice moving by the smallest step**, keep common tones, and let
  only one or two voices move per change.
- For string pads, split the movement: one line up, one down, one moving as little as possible. Holding the
  song's highest note across the chorus gives a strong lift (RESEARCH [N34]).
- Spreading chord tones across sections (root and 3rd low, 5th and 7th high), or adding one sustained high
  note that turns a triad into a 7th, 9th or 13th, is standard orchestral practice in dance tracks (RESEARCH
  [N49]). That is a role for a "one high held note" string card, provided the held note is legal under every
  chord it spans (rule 3).

---

## Part 6: Hit potential (principles and generator targets)

### 6.0 Wim's current decisions, with the evidence both ways

Each row is a **DECISION**, open to scrutiny. Evidence is laid out on both sides, with the test that would
settle it. Rating correlations are in Appendix E (private).

| # | decision | evidence for | evidence against | test that would settle it |
|---|---|---|---|---|
| S | **Strings stay high** (~79–81) as a blanket placement; the earlier move down to ~65–67 was ear-rejected because high strings carry layer separation in Dasco's mix | Violins cut through in their high register (RESEARCH [N33]). Philly writes high violin lines (Part 3). Register separation is how layers stay distinct (RESEARCH [N30]). Ratings show no link between register and stars (App. E). | Records sit strings ~5 below the lead (DATA, Part 4). The highest voice gets melodic salience (RESEARCH [N22]), so high strings compete with the hook. Since the v1.894 gate put hook peaks at ≤74, strings now sit 5–15 semitones **above** the hook. | 2×2 blind A/B on saved-groove fixtures: register (high vs −12) × role (current vs "rest or hold under hook phrases, answer in gaps"). If role wins and register doesn't, keep high. |
| C | **The guitar is a dense muted chank by design**: balance its level, don't thin it | The chank is the "rhythm" element in Owsinski's sense (RESEARCH [N17]). The 16th chank is classic-disco idiom (Part 3). Disco guitar and keys form the harmonic pad (RESEARCH [N32]). Chank density shows no clear rating link (App. E). | Chic simplified the guitar where it doubled the bass (RESEARCH [N10][N11]). Density added without syncopation lowers groove relative to syncopation (RESEARCH [N24]). Chank×keys was the top clash pair before the keys pass. | Measure chank onsets that coincide with keys and with bass onsets. A/B a level drop against an accent-mask thinning on the same fixtures. |
| P | **Patterns are 4 bars**; bars 5–8 are an automatic repeat or build with a picked bar-8 ending | Riffs and grooves are 1–2-bar units (RESEARCH [N29]). Records repeat (repeat bars 12–45%; paris bar 2 = bar 1 83%). Phrase-end variation keeps the star in focus (RESEARCH [N12]). | Philly's square 8-bar phrases and long hook phrases (5.5–6.7 beats in philly, munich, cosmic) can want an 8-bar arc: a 4-bar call and a 4-bar answer. | Count how often corpus hooks' bars 5–8 equal bars 1–4 except the ending, per world. If philly/cosmic fall well below the other worlds, offer an 8-bar answer mode there. |
| L | **Every layer plays in the groove** (it is the peak) | Records' peaks are dense: 52.8 notes/bar, and Dasco is thinner (DATA, 1.1). Lead plays in 80–90% of mid-song bars (DATA). | "3–4 elements at once, 5 rarely" (RESEARCH [N17]) argues against seven independent roles at once. | Count **roles** per 16th, not tracks (check A1): layers sharing a role (keys and strings both as pad, chank and perc both as rhythm) count once. The fix is coordination, not muting. |
| V | **No AI vocals**; the end product has a human vocal and hook | Vocal prominence is the strongest audio predictor of fast hook recognition (RESEARCH [N18]). Superstar and lyric effects dominate chart prediction (RESEARCH [N47]). | None. This shapes the targets: the instrumental must leave a lane for the voice. | Check V1: a "vocal window" exists in every 2-bar unit (6.5). |

**On "≤4 elements" (weak for orchestral disco peaks).** Owsinski's rule is studio practice for rock and pop,
not a measured law [N17]. Orchestral disco peaks stack rhythm section, strings, horns and percussion, and they
work because the layers **share** roles (strings doubling a vocal line, horns answering it) and split
registers. So the guide treats it as a count of **roles**, not instruments, and uses it as a warning rather
than a gate.

### 6.1 The hook

**What the studies say (RESEARCH, strength noted):**

| finding | source | strength |
|---|---|---|
| Fast hook recognition goes with **vocal prominence** (strongest audio effect), melodic conventionality, timbral conventionality, harmonic conventionality, and (symbolic) **melodic repetitivity** (strongest symbolic effect) and melodic/bass conventionality | Hooked! corpus analysis [N18] | moderate (large crowd data; R² ≈ .10, so most variance unexplained) |
| Earworm tunes have **more common global contours** (arch-shaped phrases; uncommon = ascending lines that never come down) and **mostly stepwise or repeated-note motion** between turning points, with leaps rarer | [N1] | moderate (100+100 tunes; only the contour feature significant in regression; 62.5% classification) |
| Earworms were slightly faster (124 vs 116 BPM, marginal) | [N1] | weak |
| "Longer notes, smaller intervals" (earlier studies) **did not replicate** | [N1] | correction to v1 |
| Chart success and recency predict earworm reports more than melody does | [N1] | strong: hit status is partly exposure, not shape |
| After a leap the line usually turns back, largely because leaps land near the edge of the range | [N21] | strong (cross-cultural corpus) |
| Hooks are repeated elements; repetition can be a note, a phrase or a whole section | [N3b][N13][N49b] | consensus definition |
| Keep it simple; A-A-B-C motif patterns; contrast after 3–4 notes (call, then answer) | [N14][N15] | practice (weak) |

**What the records' PEAK sections say (DATA, measured 2026-12-17, 223 records; Part 7):** the hook plays ~4
notes/bar, is absent in ~20% of peak bars, leaves ~2.8 beats between phrases, steps 24% and leaps (≥ 5) 25% of
the time, and repeats its interval 3-grams 66% of the time. Dasco: ~4 notes/bar, 0% absent bars, 2.0 beats,
8% steps, 48% leaps, 42% 3-gram repeat. So density is right; shape and breathing are not.

**What the records say over whole songs (DATA, Part 2, verses included):** ~1-bar phrases of 4–10 notes, then 1.5–4.5 beats of rest.
Phrases start on step 0 (33%) or step 4 (16%). 8th-note cells dominate. Steps are ~40% of intervals, and leaps
of 5+ semitones only ~11%. On strong beats: root 28%, 5th 15%, 3rd 13%. Cadences land on root or 5th,
approached by step. Motif repeat coverage is >80% of 3–5-note windows, and bar rhythm-mask repeat is >70%.

**Hook rules for the peak groove** (numbers are DATA unless marked):
- **H1 density.** The world's peak value (table in 6.6: ~3.3–5.7 notes/bar; italo and cosmic higher). Dasco's
  ~3.9 is already in the band; the v1 "twice too busy" gap was a whole-song artefact (DATA, peak-measured).
- **H2 breathing.** ~1–2 of 8 bars without the hook (records' peaks 20%, world 7–31%; Dasco 0%), and phrase
  gaps of the world's value (peak median 2.8 beats; 1.3 italo … 4.6 paris). In each 2-bar unit at least one
  silence of ≥ 1.5 beats: the **vocal window** (V1). (DATA, peak-measured)
- **H3 phrase and answer.** Phrase length per world (Part 2: rink 2.75 beats → cosmic 6.7). Structure the 4-bar
  pattern as call and answer: the answer keeps the call's rhythm (rhythm-mask overlap ≥ 0.75, INFERENCE) and
  changes the ending. Bar 8's picked ending varies the answer again.
- **H4 contour.** Each phrase is an arch, or a descent after a rise. A phrase that ends on its own peak note
  counts against (the uncommon contour in [N1]). Target: ≥ 75% of phrases have their peak before the last
  note (INFERENCE threshold; measure records first).
- **H5 motion.** Steps (1–2 semitones) ≥ the world's peak value (all 24%; 9 italo … 38 sunset) and leaps ≥ 5 ≤
  the world's value (all 25%; 14 philly/sunset … 50 garage/modern). Dasco: 8% steps, 48% leaps. Whole-song
  values (40% / 11%) include verses and are stricter than peaks. After a leap ≥ 5, the next interval reverses
  direction in ≥ 70% of cases (INFERENCE from [N21]; corpus rate to be measured).
- **H6 repetition.** Hook motif repeat bars ≥ 50% and interval 3-gram repeat ≥ the world's peak value (all 66%;
  Dasco 42%); bar rhythm-mask repeat ≥ 70% (DATA, peak-measured except the mask).
- **H7 one twist.** Exactly one distinctive feature per pattern: one rare interval (a 6th, or a b7 leap), a
  repeated-note figure or a syncopated push. Not several. This follows the "conventional plus one twist"
  reading of [N1][N18] and the optimal-differentiation result [N48] (INFERENCE).
- **H8 grid.** Hook onsets on beat or offbeat 8th ≥ world value (69% sunset … 94%).
- **H9 strong-beat degrees.** Root+5th+3rd ≥ 50% of strong-beat hook notes; b7 on strong beats ≤ 10%
  (INFERENCE from DATA 28/15/13% and [N19]).
- **H10 register.** Peak ≤ 74 in house, ≤ 79 in disco (the v1.894 gate). Range ≤ 12 semitones over 4 bars
  (records 10–12, modern up to 17).
- **H11 unified with harmony.** At the peak, hook notes on strong beats are chord tones or legal colour (5.1,
  divorce→unified).

**Riff vs vocal-style hooks (RESEARCH + INFERENCE).** A hook can be a riff on a rhythm instrument (RESEARCH
[N13]): Chic's bass and guitar figures, a string line, a sequencer pattern. In disco the strings and horns play
linear phrases, often in unison with the vocal or as fills between vocal lines (RESEARCH [N32]). For Dasco,
with a human vocal still to come, the strongest instrumental hook is a **riff that answers**: 1–2 bars, sitting
in the gaps a vocal would leave, built from the bass and chank cell rhythm. Long sung-style lines over the
whole 4 bars should be rare. They are what the singer will do.

### 6.2 The groove (drums + bass)

- **Syncopation, measured properly.** Use the Longuet-Higgins & Lee index on planned notes. Weights per 16th
  position in 4/4: bar start 0, beat 3 −1, beats 2 and 4 −2, offbeat 8ths −3, other 16ths −4. A syncopation is
  a note followed by a rest or tie on a stronger position; its strength is the weight difference, summed per
  bar (RESEARCH [N25]). Higher index → harder to tap the beat and to reproduce (r = .82 and .51, [N25]).
- **Medium, against the beat, in few layers.** Witek's breaks put syncopation in kick and snare over a steady
  8th hat at 120 BPM; medium syncopation was best for wanting to move and pleasure (RESEARCH [N4]). Sioros:
  moderate syncopation beat maximal (d 0.60 vs 0.44 over quantized). Adding faster note levels **without**
  syncopation helped far less (d ≈ 0.2). Anticipating the strong beat mattered; extra weak-beat syncopation
  added nothing (RESEARCH [N24]). Generator: spend syncopation as **8th anticipations of beats 1 and 3**, in
  bass, chank accents and one perc line, and keep the kick and hat grid straight.
- **Microtiming is seasoning.** Expert bass-and-drum performances quantized fully were rated as grooving as the
  original. Exaggerating the timing deviations lowered groove and raised irritation; the best point was about
  halfway between quantized and original (RESEARCH [N26]). So keep timing offsets small, a few ms. A slightly
  early clap is standard French-house practice (−5 ms, [N43]).
- **Swing per world.** 16th swing delays every second 16th. 50% is straight, 54% loosens without sounding
  swung, and 66% is a full triplet; the useful range is 50–70% (RESEARCH [N27]). Per-world values: Part 2.
- **Kick and bass.** Both placements exist on records. Some disco lines double the kick on accent notes (the
  kick hits the first and third notes of a famous opening figure). House offbeat basses sit between kicks and
  end as the next kick starts (RESEARCH [N28]). The rating lead in Appendix E favours bass **between** kicks.
  Measured on records' peaks: **38.5%** of bass onsets land on a kick (30 italo … 61 cosmic); Dasco 42%. The
  4★ grooves' 22% sits below records, so G5 targets the world value, not "as low as possible".
- **Wim's rule:** the bass sets the notes, rhythm cell and accents; the drummer sets the feel. Low-voice timing
  superiority backs this (RESEARCH [N22]).
- **Per-world bass:** density, root share, octave-jump rate, approaches before root changes (~0.6 per change,
  placed ~step 14). Bass rests in 3–7% of bars on records.
- **Interlock:** guitar and bass react to each other and don't double the same rhythm (RESEARCH [N10][N11]).
  In pop the kick often lines up with bass notes, and the drums and rhythm guitar form the fixed layer
  (RESEARCH [N29]).

### 6.3 The arrangement (who plays what at the peak)

- **Five roles** (RESEARCH [N17]):
  - foundation: drums and bass, plus any part in the same rhythm;
  - pad: sustained harmony;
  - rhythm: a part playing against the foundation, such as 16th chank, shaker or congas;
  - lead: the hook now, the vocal later;
  - fills: answers in the lead's gaps, or a signature line.
- **Dasco mapping (INFERENCE):**
  - foundation = drums + bass;
  - rhythm = chank + perc (one role);
  - pad = keys, or strings when they sustain;
  - lead = hook;
  - fills = strings when they play lines, keys stabs, horn-like hits.
  The peak may carry all five roles. The fault is **two parts claiming the same role at the same time in
  the same register**: two leads (hook + string line together), or two pads with different voicings.
- **Fixed layer vs varied layer.** The bed (foundation, rhythm, pad) repeats exactly bar to bar and recedes;
  the lead and fills vary at phrase ends (RESEARCH [N6][N12][N29]).
- **Call and response in 1–2-bar units.** The lead plays, the fills answer in its gaps, and the two overlap
  only at phrase seams (RESEARCH [N8][N17][N29]).
- **Contrasting rhythmic rates.** A slow, long-note string line sits well against a quick, rhythmic lead, and
  the contrast is what lets both be heard (RESEARCH [N33]). Generator: while the hook sounds, strings hold
  notes ≥ 2 beats or rest; string lines move in the hook's gaps.
- **Distinctness.** Each layer differs from its neighbours in timbre, register or repetition period (RESEARCH
  [N30]).
- **Song-mode subtraction (for later sections).** Classic breaks halve density and keep bass, kick, hats and
  keys (DATA, 2.3). Filter-house breaks remove the bass. The largest arousal response comes at the **drop**,
  when kick and bass return after a breakdown; long low-pass openings in the build were reported as pleasant
  (RESEARCH [N31], small sample, n=24).

**What disco strings play (RESEARCH, mixed strength):**
- **Linear phrases**, often in unison with the vocal or as fills between vocal lines (RESEARCH [N32],
  tertiary). Philly writes violin motifs answered by cellos (corpus-genre R-sources).
- **Counter-melody in octaves**: first violins on top, seconds an octave below, cellos doubling a run an octave
  down or harmonising a 6th below. Simple and memorable, so it doesn't steal the lead's thunder (RESEARCH [N33]).
- **Pads** in divided seconds and violas when chord support is needed (RESEARCH [N33]). These are supporting,
  not dominant, in disco (*weak*, forum [N36]).
- **Idioms:**
  - stabs: short, sharp violin notes;
  - fast pentatonic runs ending on the last 16th before a downbeat;
  - falls on the beat;
  - trills of a 2nd or minor 3rd;
  - syncopated short phrases.
  Sources: [N37] (review) and *weak* [N36] (forum).
- **Small sections, tight lines.** Chic's strings were three violinists recorded in one block, as sweetening
  after the rhythm section (RESEARCH [N35]). Their parts could lock to the guitar rhythm when keyed that way
  [N35].

**Strings card roles for Dasco (INFERENCE from the above; register stays high by DECISION):**

| card role | rhythm | when it may play |
|---|---|---|
| long pad / one high held note | whole and half notes, legal under every chord spanned | anytime; under the hook it is the only allowed string behaviour |
| answer line (octave unison) | 8ths, 1–2 bars | only in hook gaps; ends before the hook re-enters |
| stabs | offbeat 8ths, locked to chank accents | under hook only if the hook rests on those steps |
| run / fall | 16th run ending on step 15, or a fall on beat 1 | phrase seams (bar 4, bar 8) only |

### 6.4 Sound palette

- **One era, one world per groove.** Kit, bass, keys and lead patches come from the same Sound World. Timbral
  conventionality predicts faster hook recognition (RESEARCH [N18]). In dance-hit prediction, timbre features
  dominated the best models (RESEARCH [N46], weak: AUC ~0.65).
- **Warmth.** Listeners' "warm" loads on the round/smooth end of a texture dimension, which goes with less
  energy in the high partials (RESEARCH [N40]; English listeners showed no clear warm loading). Brightness
  tracks the plain spectral centroid (RESEARCH [N41]). So: a **warm lead has a lower spectral centroid and soft
  upper partials** (low-pass, gentle drive). Set it by centroid, not by a fixed cutoff.
- **French-touch warmth.** Looped, filtered disco and soul material, a cheap over-driven compressor
  (Alesis 3630) for the pumping sidechain sound, phaser automation on the sample bus, drums placed by feel
  (RESEARCH [N42][N43][N44]). Concretely: lead through a low-pass with slow movement, light chorus or phaser,
  and compression pumping against the kick. Mix the lead **inside** the groove rather than on top. No source
  gives cutoff numbers (Part 8).
- **Lead placement.** Vocal prominence helps hooks [N18], but the vocal will be human. The instrumental lead
  should be present but not forward (Appendix E).
- Patch quality per family: `synth-patch-research.md` and `patch-assessment.md`.

### 6.5 Hit potential: what the evidence can and can't say

- **Popularity is hard to predict from audio.** On ~33,000 titles, audio and human-label classifiers did no
  better than random (RESEARCH [N45]). A dance-chart study reached AUC ~0.65 with audio features; timbre
  dominated (RESEARCH [N46]). On 500,000 UK songs, audio alone reached ~74% accuracy. Adding "the artist had a
  hit in the last 5 years" lifted it to ~85% (RESEARCH [N47]).
- **What does carry signal:** charting songs are happier, brighter, more danceable and more party-like than
  average (RESEARCH [N47]). Hits are **optimally differentiated**: less typical than their year's charts, but
  not too different (RESEARCH [N48]; the effect size isn't given in the summary).
- **Reading for Dasco (INFERENCE):** "hit potential" from a generator means **removing the reasons a groove
  fails**: incoherence, wrong notes, clutter, no hook, no room for a voice. Beyond that, aim for conventional
  structure plus one distinctive element. No metric in this guide predicts a hit; they predict a well-made
  peak groove.

### 6.6 Generator checklist (the coherence judge)

Every check runs on **planned MIDI notes** of the 4-bar pattern plus bars 5–8 (Node lane, thousands of deals).
Targets are peak-groove targets. Where only whole-file data exists, the number is marked as a floor or
ceiling.

| # | check | exact measure on planned notes | target | basis |
|---|---|---|---|---|
| A1 | roles at once | per 16th step, count distinct **roles** sounding (6.3 mapping); mean and max | mean ≤ 4.5, max 5; never two leads | RESEARCH [N17] (weak for peaks) |
| A2 | no double lead | steps where hook and a string *line* (notes < 2 beats) **within 7 semitones of the hook** both attack within the same beat | ≤ 10% of hook onsets (same-lane lines only) | INFERENCE [N22][N33]; note: records' peaks share **32%** of all hook onsets with strings (Dasco 25%), so support/doubling across lanes is normal |
| A3 | rate contrast | median string note length while the hook sounds ÷ median hook note length | ≥ 2 | RESEARCH [N33] |
| A4 | call/response | share of fills-role onsets (strings lines, stabs) falling in hook rests | ≥ 70% | RESEARCH [N17][N8] |
| A5 | distinct layers | for each pair of pitched parts within 7 semitones median register: rhythm-mask overlap | ≤ 0.6 unless one is a pad | RESEARCH [N30] |
| A6 | total density | pitched notes/bar, all parts | world peak value (table below; all 46, 42–55 by world; Dasco 38) | DATA, peak-measured |
| V1 | vocal window | in each 2-bar unit, a span ≥ 1.5 beats (world value) where the lead lane (hook register ±5) holds no attacks | every 2-bar unit | INFERENCE + H2 |
| H | hook rules | H1–H11 (6.1) | as listed, per world | DATA/RESEARCH |
| G1 | syncopation index | LHL per bar per part [N25] | most of it in bass + chank + one perc; kick and hat index = 0 | RESEARCH [N4][N24] |
| G2 | syncopation type | share of syncopations that are 8th anticipations of beat 1 or 3 | ≥ 50% (INFERENCE from [N24]) | RESEARCH |
| G3 | grid share | all pitched onsets on beat+offbeat 8th / inner 16ths | world peak value (all 71 / 29; Dasco 81 / 19 — squarer than peaks) | DATA, peak-measured |
| G4 | world sync % | corpus syncopation measure (corpus-report method) | world value 51–66 | DATA |
| G5 | bass-on-kick | share of bass onsets on kick steps | world peak value (all 38.5%; 30 italo … 61 cosmic; Dasco 42%); the 4★ lead (22%) sits below records | DATA, peak-measured + EAR lead |
| G6 | bass grammar | notes/bar, root %, octave jumps/bar, approaches per root change | Part 2 per world | DATA |
| R1 | bed repetition | bars 5–8 vs 1–4 identity for bed parts; repeat bars % | bed exact apart from the bar-8 ending; ≥ world repeat-bar median | DATA + [N6][N12] |
| R2 | star variation | hook bars 4 and 8 differ from bars 2 and 6 in the last 2–4 notes | yes | RESEARCH [N12] |
| K1 | held clashes | held semitone overlaps on beats (any pair) | ≈ 0; total clash 1–4% | DATA + 5.2 |
| K2 | legality | `legal()` illegal-at-attack share per part | ≤ 1% (hook already 0.4%) | Dasco v1.894 |
| K3 | harmonic rhythm | chord changes per bar | ≤ 1 (≤ 2 only on a split bar 4/8) | RESEARCH [N38] |
| P1 | palette | all patches from one Sound World | yes | 6.4 |
| P2 | lead warmth | lead patch spectral centroid (offline render, not MIDI) | below the world's string and chank centroid | RESEARCH [N40][N41] (INFERENCE threshold) |

**Per-world peak targets** (DATA: records' peak sections, measured 2026-12-17 with the corpus analyser on the
cleaned corpus; root % from main bars; brackets untrusted; cosmic at native tempo):

| world (n) | notes/bar | hook n/bar | hook rest bars % | phrase gap (beats) | hook steps % | hook leaps ≥5 % | hook 3-gram repeat % | onsets beat+off % | bass n/bar | root % (main bars) | oct jumps/bar | bass on kick % | repeat bars % | sync % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| classic (39) | 53.8 | 3.5 | 25.0 | 2.8 | 24.7 | 23.4 | 60.0 | 71.8 | 6.9 | 51 | 0.3 | 39.7 | 5.6 | 61.8 |
| philly (18) | 46.2 | 4.0 | 10.9 | 2.5 | 32.7 | 13.5 | 69.2 | 81.0 | 6.5 | 47 | 0.0 | 49.0 | 15.7 | 50.2 |
| rink (35) | 42.6 | 3.4 | 25.0 | 3.5 | 20.0 | 19.1 | 61.9 | 68.2 | 6.4 | 59 | 0.1 | 39.6 | 23.9 | 61.7 |
| sunset (29) | 47.9 | 4.2 | 25.0 | 2.4 | 38.4 | 13.6 | 56.2 | 68.2 | 8.8 | 45 | 0.5 | 36.8 | 0.0 | 61.6 |
| paris (19) | 54.6 | 3.3 | 11.1 | 4.6 | 16.7 | 23.0 | 61.8 | 71.4 | 9.0 | 63 | 0.7 | 40.7 | 35.7 | 65.9 |
| munich (13) | 44.2 | 5.5 | 30.9 | 1.8 | 35.1 | 20.0 | 77.2 | 70.8 | 8.9 | 68 | 3.0 | 39.0 | 47.7 | 63.0 |
| italo (17) | 42.2 | 8.8 | 11.4 | 1.3 | 8.6 | 25.0 | 74.7 | 75.9 | 8.0 | 70 | 5.4 | 29.6 | 18.2 | 60.8 |
| cosmic (13) | 45.9 | 7.1 | 6.7 | 3.6 | 18.2 | 37.3 | 77.8 | 84.7 | 8.3 | 63 | 0.0 | 60.6 | 20.0 | 57.4 |
| modern (17) | 50.9 | 5.7 | 8.3 | 4.0 | 21.9 | 48.6 | 57.1 | 74.8 | 11.1 | 58 | 2.2 | 38.3 | 33.3 | 61.1 |
| garage (13) | 44.9 | 3.9 | 10.0 | 2.0 | 27.0 | 50.0 | 75.9 | 66.8 | 4.8 | 51 | 0.0 | 35.4 | 32.1 | 64.7 |
| jack (5) | (63.4) | (11.7) | (0.0) | (9.8) | (21.1) | (67.4) | (72.1) | (65.6) | (13.1) | (69) | (0.0) | (30.7) | (20.0) | (65.1) |
| plateau (5) | (29.7) | (1.1) | (66.7) | (4.2) | (41.7) | (16.7) | (0.0) | (70.5) | (4.2) | 51 | (0.0) | (31.2) | (10.0) | (58.4) |
| **all (223)** | 46.3 | 4.1 | 20.0 | 2.8 | 23.6 | 25.0 | 65.8 | 71.4 | 7.5 | — | 0.2 | 38.5 | 18.7 | 61.8 |
| *Dasco dealt (100)* | 37.5 | 3.9 | 0 | 2.0 | 7.6 | 47.6 | 41.5 | 80.7 | 6.0 | — | 0.4 | 42 | 12.5 | 64.3 |

Use these medians as the centre of each world's band; the IQR is wide (single songs vary a lot), so the judge
should score distance from the centre, not pass/fail at the median.

**These are sanity bands, not targets.** The corpus is one witness (fan transcriptions: quantized, vocals often
missing, lead and strings detected by heuristics, peaks detected by note density). A number becomes a target only
where research or Wim's ear points the same way (master plan, "How much to trust each kind of evidence"). Today
that holds for the hook's steps/leaps, motif repetition and breathing; peak fullness, bass-on-kick and hook/string
onset sharing stay sanity bands until an A/B decides.

---

## Part 7: Dasco's max moment vs records' max moments (v1.894, measured 2026-12-17)


### Method

- **Records:** the cleaned corpus (223 files after the 2026-12-14 exclusions), **peak sections only** — the
  sections the corpus analyser labels `peak` (≥ 90% of the song's densest section), joined per song. Peak = the
  record's max moment, the role Dasco's BUILD groove plays (Wim: the groove is the song's max moment).
- **Dasco:** 100 grooves dealt the way a user picks (random card of the four, random Sound World and pack) and
  Wim's 22 rated grooves, planned note-for-note in the Node lane (8 bars).
- **One ruler:** both sides measured with the corpus analyser's own `metrics()` (`analyzer/analyze.py`), so the
  definitions are identical. Scripts: `scripts/peak.py`, `scripts/dasco_same_ruler.py`.
- Stars: 22 ratings — leads, not proof.

### Results (medians)

| measure | records' peaks | Dasco dealt | Dasco 4★ (6) | Dasco ≤ 2★ (8) | reading |
|---|---|---|---|---|---|
| pitched notes/bar | **46** (42–55 by world; plateau 30, jack 63) | **38** | 32 | 41 | Dasco's peak is thinner than a record's |
| instrument families per bar | 4–5 | 5 parts | | | head count matches |
| bass notes/bar | 7.5 | 6.0 | 5.7 | 5.7 | peak bass busier on records |
| bass octave jumps/bar | 0.2 (italo 5.4, munich 3.0, modern 2.2) | 0.4 | 0.5 | 1.0 | fine on average; world-dependent |
| hook notes/bar | 4.1 | 3.9 | 5.5 | 3.9 | **hook density is right for a peak** |
| **hook rest bars %** | **20** (7–31 by world) | **0** | **31** | **0** | still the clearest gap; also the strongest star lead |
| hook phrase gap (beats) | 2.8 | 2.0 | 6.2 | 2.5 | phrases need more air between them |
| **hook steps %** | **24** | **8** | 12 | 12 | **3× too few steps** |
| **hook leaps %** | **25** | **48** | 44 | 33 | **2× too many leaps** |
| hook repeated notes % | 8 | 8 | 8 | 8 | same |
| **hook interval 3-gram repeat %** | **66** | **42** | 41 | 23 | the hook's motif repeats too little |
| hook motif repeat bars % | 50 | 50 | 45 | 33 | bar-level repeat fine |
| hook register | 74 | 72 | 69 | 76 | close |
| hook − strings register | +1.8 | −7 | −8.5 | −4.5 | strings above the hook — Wim's chosen placement; no star link |
| hook onsets shared with strings % | 32 | 25 | 10 | 18 | records share **more**: no evidence for "strings must avoid the hook's 16ths" |
| bass onsets on the kick % | 38 | 42 | 22 | 41 | records sit at 38; the 4★ lead (22) is below records |
| beat+offbeat onsets % / inner 16ths % | 71 / 29 | 81 / 19 | 77 / 23 | 83 / 17 | Dasco's peak is squarer than records' peaks |
| syncopation % | 62 | 64 | 74 | 70 | matches |
| repeat bars % | 19 | 12.5 | 25 | 22 | a little low |
| clash % (corpus definition) | 2.6 | 3.1 | 1.9 | 3.2 | **average clash is at record level**; faults are specific (strings sounded pitch, outliers) |

### What changed from this morning's reading

1. **"Hook ~2× too busy" was a whole-song artefact.** In a peak the hook plays ~4 notes/bar on records too; Dasco's
   density is right. What is wrong is its **shape** (steps 8% vs 24%, leaps 48% vs 25%, motifs repeat 42% vs 66%)
   and its **breathing** (no rest bars vs ~1 in 5; shorter gaps between phrases).
2. **"Strings must avoid the hook's 16ths" is not supported.** Records' peaks share more hook/string onsets (32%)
   than Dasco (25%) — strings often support the lead in a peak. The 4★ grooves' 10% is a small-sample lead only.
3. **Dasco's peak is thinner than a record's** (38 vs 46 notes/bar; bass 6.0 vs 7.5), and squarer (19% vs 29% of
   onsets on inner 16ths). "Every layer plays" is right; the layers could play *more*, not less.
4. **Average clash is at record level** on the same ruler (3.1 vs 2.6). Wrong notes are specific faults (the
   strings' sounded-pitch problem, outlier cards like the trill), which the migration programme targets.

### Priorities for the max moment (replaces this morning's list)

1. **Hook shape:** steps ≈ 25%, leaps ≤ 25%, interval motifs repeating (3-gram repeat ≈ 65%), conventional arch.
2. **Hook breathing:** ~1–2 of 8 bars without the hook (records' peaks 20%; 4★ grooves 31%), phrase gaps ≈ 3 beats.
3. **Peak fullness:** total ~46 pitched notes/bar by world; bass ~7.5/bar in the peak; a bit more inner-16th motion
   (the live layer: chank, perc-like keys, ghost bass), within each world's grammar.
4. **Note faults:** strings migration (sounded pitches) and the guitar migration; outlier cards from the lab.
5. **Strings:** keep register and onset sharing as they are until an A/B says otherwise; judge string complaints as
   note faults and sound (patch) faults first.

### Per-world peak targets (records' peak medians; n per world)

| world (n) | notes/bar | bass/bar | bass oct/bar | hook/bar | hook rest % | steps % | leaps % | 3-gram % | inner16 % |
|---|---|---|---|---|---|---|---|---|---|
| classic (39) | 54 | 6.9 | 0.3 | 3.5 | 25 | 25 | 23 | 60 | 28 |
| philly (18) | 46 | 6.5 | 0.0 | 4.0 | 11 | 33 | 14 | 69 | 19 |
| rink (35) | 43 | 6.4 | 0.1 | 3.4 | 25 | 20 | 19 | 62 | 32 |
| sunset (29) | 48 | 8.8 | 0.5 | 4.2 | 25 | 38 | 14 | 56 | 32 |
| paris (19) | 55 | 9.0 | 0.7 | 3.3 | 11 | 17 | 23 | 62 | 29 |
| munich (13) | 44 | 8.9 | 3.0 | 5.5 | 31 | 35 | 20 | 77 | 29 |
| italo (17) | 42 | 8.0 | 5.4 | 8.8 | 11 | 9 | 25 | 75 | 24 |
| cosmic (13) | 46 | 8.3 | 0.0 | 7.1 | 7 | 18 | 37 | 78 | 15 |
| modern (17) | 51 | 11.1 | 2.2 | 5.7 | 8 | 22 | 49 | 57 | 25 |
| garage (13) | 45 | 4.8 | 0.0 | 3.9 | 10 | 27 | 50 | 76 | 33 |
| jack (5, wrong-genre files) | (63) | (13) | — | (11.7) | (0) | — | — | — | — |
| plateau (5, vocals missing) | (30) | (4.2) | 0.0 | (1.1) | (67) | — | — | — | — |

Cosmic numbers are at the source records' native tempo. Brackets: untrusted.

---

## Part 8: Open questions

- **Done 2026-12-17:** peak-section corpus numbers and bass-on-kick per world (Part 7, table in 6.6). Peak
  IQRs are wide; per-world n is 13–39 (jack and plateau 5, untrusted).
- **Corpus hook post-leap reversal, contour-peak position and steps+repeats share.** These set the INFERENCE
  thresholds in H4 and H5.
- **Strings decision (S) and chank decision (C):** run the tests in 6.0.
- **8-bar answer mode** for philly and cosmic (decision P test).
- No real Chicago jack corpus exists, so jack numbers stay research-led. Plateau and garage need more genuine
  house MIDI.
- **Brightness bands** (LPF numbers) for disco leads, strings and guitar: no published practice. Use spectral
  centroid relative to the other layers (P2) rather than invented cutoffs.
- **The judge's weights:** fit them on Wim's ratings (one-tap reasons per rating make this possible). Expect
  modest predictive power: even large hook studies explain ~10% of variance [N18].

---

## Appendix E: Listening evidence

- **Dec 17 blind session (22 grooves):** see Part 7 for the summary.
- **Rating correlations across the 22 (coordinator analysis):**
  - hook rest bars: +0.45 with stars (the strongest positive lead);
  - bass-on-kick: −0.48 (bass between kicks rated higher);
  - string register: no link (4★ grooves span MIDI 70–84);
  - chank density: no clear link.
  n=22, so all of these are leads to test, not findings.
- **Palette:** a kalimba hook over wah guitar and a big-room kit was rated 2★, "not coherent" (Dec 17).
- **Hook sound:** "too forward", "bad" ×3. Wim's reference for warmth is French-touch synth hooks.
- **Strings high:** moving the strings down to ~65–67 was ear-rejected, because high strings carry layer
  separation in Dasco's mix. Individual string-note faults are still open.
- **Hook octave gate (v1.894):** Wim's picks dropped lines with peaks of 79 and 85, so the house gate (74)
  applies to both families. Pair A's line (peak 69) stayed.

---

## Sources

Earlier research sources R1–R29 (genre histories, production guides) are listed in `corpus-genre.md`.

**First round (v1)**
- [N1] Jakubowski, Finkel, Stewart, Müllensiefen (2017), *Dissecting an earworm*, Psychology of Aesthetics,
  Creativity, and the Arts 11(2). https://research.gold.ac.uk/19405 ; full text:
  https://durham-repository.worktribe.com/OutputFile/1371487
- [N2] APA press release on [N1]: https://www.apa.org/news/press/releases/2016/11/earworms
- [N3] Hooked! / #hookedonmusic results summary: https://jvbalen.github.io/press.html
- [N3b] Burgoyne et al. (2013), *Hooked: a game for discovering what makes music catchy*, ISMIR.
  https://archives.ismir.net/ismir2013/paper/000101.pdf
- [N4] Witek et al. (2014), *Syncopation, body-movement and pleasure in groove music*, PLoS ONE.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC3989225/
- [N5] Matthews et al. (2019), *The sensation of groove is affected by the interaction of rhythmic and harmonic
  complexity*, PLoS ONE. https://pmc.ncbi.nlm.nih.gov/articles/PMC6328141
- [N6] Margulis, *On Repeat* (OUP 2014), author summary: https://blog.oup.com/2014/01/music-repetition-neuroscience/
- [N7] ProSoundWeb, arrangement elements: https://www.prosoundweb.com/?p=39521 (now superseded by [N17])
- [N8] Future Music, call and response: https://www.pressreader.com/australia/future-music-9629/20161215/282144995976445
- [N9] TIDAL, *The Chic Effect*: https://tidal.com/magazine/article/the-chic-effect/1-80835
- [N10] Guitar World, Nile Rodgers on *Le Freak*: https://www.guitarworld.com/features/nile-rodgers-on-the-funk-behind-le-freak
- [N11] Guitar World, Jerry Barnes on *Everybody Dance*: https://www.guitarworld.com/artists/bassists/jerry-barnes-on-chic-everybody-dance
- [N12] Taher et al. (2016), repetition and voice prominence in two-part counterpoint, Music Perception.
  https://www.mcgill.ca/mpcl/files/mpcl/taher_2016_muspercept.pdf
- [N13] Hooktheory, what is a hook: https://www.hooktheory.com/blog/what-is-a-hook-in-a-song/
- [N14] MusicRadar, repeated hooks: https://www.musicradar.com/how-to/songwriting-repeated-hooks
- [N15] American Songwriter, *Measure for measure: hooked*: https://americansongwriter.com/measure-for-measure-hooked/
- [N16] Press Herald, Nile Rodgers interview: https://www.pressherald.com/?p=837857

**Second round (v2)**
- [N17] Owsinski, song arrangement elements (book excerpt): https://bobbyowsinskiblog.com/song-arrangement-elements/
- [N18] Van Balen, Burgoyne, Bountouridis, Müllensiefen, Veltkamp (2015), *Corpus analysis tools for
  computational hook discovery*, ISMIR. https://archives.ismir.net/ismir2015/paper/000148.pdf
- [N19] Temperley & de Clercq (2013), *Statistical analysis of harmony and melody in rock music*, JNMR.
  https://www.midside.com/publications/temperley_declercq_2013.pdf
- [N20] Temperley (2007), *The melodic-harmonic 'divorce' in rock*, Popular Music.
  https://core-prod.cambridgecore.org/core/journals/popular-music/article/melodicharmonic-divorce-in-rock/33D93CFAE1EDBC800B86318078D35F7C
- [N21] von Hippel & Huron (2000), *Why do skips precede reversals?*, Music Perception.
  https://scilit.com/publications/d61da2e28fb69e0f7a57e22fd7fd1969
- [N22] Hove, Marie, Bruce, Trainor (2014), superior time perception for lower voices, PNAS (reviews the
  high-voice pitch superiority). https://pmc.ncbi.nlm.nih.gov/articles/PMC4104866
- [N23] Huron (2016), *Voice Leading: The Science behind a Musical Art*, MIT Press, book abstract:
  https://academic.oup.com/book/18681
- [N24] Sioros, Miron, Davies, Gouyon, Madison (2014), *Syncopation creates the sensation of groove in
  synthesized music examples*, Frontiers in Psychology. https://pmc.ncbi.nlm.nih.gov/articles/PMC4165312
- [N25] Fitch & Rosenfeld (2007), *Perception and production of syncopated rhythms*, Music Perception (LHL
  weights in the appendix). https://web.uvic.ca/~aschloss/course_mat/MUS%20511/ARTICLES%20AND%20REFS%20FOR%20320/FitchRosenfeld20071.pdf
- [N26] Senn, Kilchenmann, von Georgi, Bullerjahn (2016), microtiming and groove, Frontiers in Psychology.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC5050221
- [N27] Attack Magazine, Roger Linn on swing: https://www.attackmagazine.com/features/interview/roger-linn-swing-groove-magic-mpc-timing/
- [N28] MusicRadar, kick and bass relationship (Chic and others): https://www.musicradar.com/tutorials/music-production-tutorials/how-close-listening-to-chic-and-a-selection-of-other-artists-can-teach-us-about-the-integral-relationship-between-the-kick-and-bass
- [N29] Biamonte, rhythmic functions chapter, *Routledge Companion to Popular Music Analysis*.
  https://music.arts.uci.edu/abauer/6.2/readings/Routledge_Companion_Popular_Music_Analysis__Biamonte_rhythmic_fctns-13_chapter.pdf
- [N30] Butler (2001), *Turning the beat around*, Music Theory Online 7.6.
  https://mtosmt.org/issues/mto.01.7.6/mto.01.7.6.butler.php
- [N31] Solberg & Dibben (2019), peak experiences with electronic dance music (breakdown, build-up, drop),
  Music Perception. https://eprints.whiterose.ac.uk/145911/
- [N32] Wikipedia, *Disco*, musical characteristics (tertiary; *weak*): https://en.wikipedia.org/wiki/Disco
- [N33] Sound On Sound, *Arranging strings part 4*: https://www.soundonsound.com/techniques/arranging-strings-part-4
- [N34] Sound On Sound, *Making arrangements part 2*: https://www.soundonsound.com/techniques/making-arrangements-part-2
- [N35] Sound On Sound, Classic Tracks: Chic *Le Freak*: https://www.soundonsound.com/node/4914423
- [N36] VI-Control forum, funk/disco string idioms (*weak*, practitioner forum):
  https://vi-control.net/community/threads/what-are-the-idioms-and-techniques-behind-funk-disco-strings.150009/
- [N37] Sound On Sound, review of a disco strings library (articulations): https://www.soundonsound.com/reviews/soundpaint-disco-studio-strings-uds
- [N38] Hein, *Groove harmony* (summarises Tagg's *Everyday Tonality*; practitioner): https://www.ethanhein.com/wp/2021/groove-harmony
- [N39] Attack Magazine, *Passing notes: deep house chords*: https://www.attackmagazine.com/technique/passing-notes-deep-house-chords/
- [N40] Zacharakis, Pastiadis, Reiss (2014), timbre semantics, Music Perception.
  https://joshreiss.github.io/documents/2014/Zacharakis%20Pastiadis%20Reiss%20-%20Music%20Perception.pdf
- [N41] Schubert & Wolfe (2006), spectral centroid and perceived brightness, Acta Acustica.
  https://www.phys.unsw.edu.au/jw/reprints/SchubertWolfe06.pdf
- [N42] MusicRadar, everything you need to know about French touch: https://www.musicradar.com/news/everything-you-need-to-know-about-french-touch
- [N43] MusicRadar, how to produce a funky French house track: https://www.musicradar.com/how-to/how-to-produce-a-funky-french-house-track
- [N44] Attack Magazine, Alan Braxe interview: https://www.attackmagazine.com/features/interview/alan-braxe/
- [N45] Pachet & Roy (2008), *Hit song science is not yet a science*, ISMIR. https://csl.sony.fr/wp-content/uploads/2008/01/pachet-08c.pdf
- [N46] Herremans, Martens, Sörensen (2014), *Dance hit song prediction*, JNMR. https://arxiv.org/pdf/1905.08076
- [N47] Interiano et al. (2018), *Musical trends and predictability of success in contemporary songs in and out
  of the top charts*, Royal Society Open Science. https://pmc.ncbi.nlm.nih.gov/articles/PMC5990848
- [N48] Askin & Mauskapf (2017), *What makes popular culture popular?*, American Sociological Review; summary:
  https://knowledge.insead.edu/strategy/what-makes-number-one-hit
- [N49] Attack Magazine, orchestral dance arrangement walkthrough (split chord tones, held high note):
  https://www.attackmagazine.com/?p=88418
- [N49b] Burns (1987), *A typology of 'hooks' in popular records*, Popular Music (abstract: hooks as recurring
  elements). https://cambridge.org/core/journals/popular-music/article/typology-of-hooks-in-popular-records/865047E7758CFBF25D9CD24D09FA454F
