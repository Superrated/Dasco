# Disco Dasco genre doc — per-world musical grammar & Dasco targets (2026-12-12)

Purpose: steer future card/dealer/generator batches per world. Merges the
reference-MIDI corpus (271 admitted files) with web research for the worlds
the corpus is too thin or wrong-shaped to describe.

## How to read this doc

Every claim is tagged:

- **DATA** — measured from our MIDI corpus (`REPORT.md`,
  `world-summary.json`; tempo medians computed 2026-12-12 from each file's
  first `set_tempo` event, IQR in brackets — includes ballads/outliers
  where noted).
- **RESEARCH** — from web sources, cited inline as [R#]. Production
  guides, genre histories, producer interviews. Never measured by us.
- **INFERENCE** — our conclusion from combining the two, or from the
  pack's design intent where neither data nor research speaks directly.

Corpus medians are whole-file medians unless a section says otherwise.
**Exception: every "Bass grammar" block and bass target below now uses
the MAIN-BAR numbers from `BASS-ANALYSIS.md` (DATA)** — bass bars at or
above the file's 75th density percentile whose fingerprint repeats (the
bars that carry the groove loop), with approaches / runs / 4-bar shape
from that report's whole-file pass where labelled. Where a main-bar
number corrects an earlier whole-file number in this doc, the correction
is flagged inline. Small-n worlds have noisy medians; transcription
quality varies (vocal lines are often missing or merged into other
parts — hook numbers suffer first). Record ghost-note rates are
unmeasurable (transcription velocities are flat) — ghost claims below
are Dasco-side only.

## Gaps & confidence

| world | corpus n | confidence | what research filled in / corpus caveat |
|---|---:|---|---|
| classic | 43 | **high** | Corpus is the genre. Research only confirms. |
| philly | 28 | **high** | Corpus tempo median dragged down by ballads; research sets the dance-tempo band and the Earl Young beat. |
| rink | 37 | **high** | Corpus is the genre (party disco-funk). Little written research exists; rink-specific claims are mostly INFERENCE. |
| sunset | 42 | **high** | Corpus + yacht-rock literature agree. |
| modern | 21 | **med-high** | Nu-disco/disco-house literature is plentiful and matches corpus. |
| italo | 17 | **med-high** | Small n, but corpus and research agree strikingly (octave bass). |
| munich | 14 | **med-high** | Small n; research (Moroder template) is strong and specific. |
| paris | 24 | **med** | Corpus is actually Euro-disco pop (Baccara, Modern Talking, Ottawan, Sandra), not French orchestral disco. Research supplies the Cerrone/Costandinos side; treat "paris" as the blend. |
| cosmic | 17 | **med** | Corpus files sit at their *native* tempos; cosmic is a DJ practice of slowing records to 90–110 BPM, so corpus tempo is misleading by design. Texture numbers usable, tempo not. |
| garage | 16 | **med-high** | Corpus = vocal garage house / disco-house hits (US garage lineage), *not* UK 2-step. Research covers both branches; Dasco follows the corpus branch. Filled 2026-12-12 (Inner City, Nightcrawlers MK Dub, Robin S, Sandy B, Ultra Naté added); clash now 3.62%. |
| plateau | 6 | **med-low** | Corpus = filter/disco-house hits c. 2000, not deep house proper; hook numbers are transcription artefacts (vocals missing). Research supplies the deep-house half. One More Time added 2026-12-12; Da Funk exists only in a lead-less transcription. |
| jack | 6 | **low-med** | Corpus identity is **wrong**: files are UK acid/rave and synth-pop (808 State, New Order, Technotronic, Fatboy Slim), not Chicago jackin house. Research is good; corpus numbers mostly unusable. A dedicated fill hunt (2026-12-12: freemidi, midicollection, BitMidi, full Lakh cleaned subset) found **no genuine Chicago jackin'/acid MIDI anywhere** — identity problem still open. |

## Sources

- [R1] UK garage vs speed garage vs bassline — https://www.mneemo.com/blog/uk-garage-vs-speed-garage-vs-bassline-2026/
- [R2] Garage house (Paradise Garage roots) — https://djnajade.com/what-is-garage-house-music/
- [R3] Garage, from New York to the UK — https://www.djburna.com/learn/history/garage/
- [R4] Todd Edwards interview, 5 Magazine — https://5mag.net/features/todd-edwards-x-uk-garage/
- [R5] Todd Edwards / Saved My Life (RBMA lecture retelling) — https://www.clubcopy.ca/news/saved-my-life
- [R6] Attack Magazine, Beat Dissected: Jackin' House — https://www.attackmagazine.com/technique/beat-dissected/jackin-house/
- [R7] Attack Magazine, Beat Dissected: Simple Jackin' House — https://www.attackmagazine.com/technique/beat-dissected/simple-jackin-house/
- [R8] Chicago house production guide — https://sonaa.ca/en/styles/house/chicago-house/
- [R9] House music, Wikipedia — https://en.wikipedia.org/wiki/House_Music
- [R10] French house production guide — https://sonaa.ca/en/styles/house/french-house/
- [R11] How to make deep house — http://tunaryinstruments.com/guides/how-to-make-deep-house/
- [R12] Deep house in FL Studio (Mixgraph tempo/key stats) — https://nameonthebeat.com/en/blogs/alles-over-beats/how-to-make-deep-house-in-fl-studio
- [R13] Deep house production guide — https://www.beatkey.app/how-to-make-deep-house-music
- [R14] Deep house (chord moves/groove notes) — https://jamburgr.app/library/deep-house/
- [R15] Euro disco / Munich production guide — https://sonaa.ca/en/styles/disco/euro-disco/
- [R16] I Feel Love, track breakdown — https://korczis.github.io/sonic-playground/donna-summer-i-feel-love/
- [R17] Afro/cosmic music, Wikipedia — https://en.wikipedia.org/wiki/Afro/cosmic_music
- [R18] Cosmic disco production guide — https://sonaa.ca/en/styles/disco/cosmic-disco/
- [R19] Cerrone / French disco guide, Bandcamp Daily — https://daily.bandcamp.com/lists/cerrones-french-touch-disco-album-guide?utm_source=flipboard&utm_content=SOLARISplanet%2Fmagazine%2FRHYTHM+%26+FLOW+%3A+DANCE+MUSIC
- [R20] Cerrone, Love in C Minor (symphonic Euro-disco) — https://www.hhv.de/en-UZ/records/item/cerrone-love-in-c-minor-1460501
- [R21] Philly soul production guide — https://sonaa.ca/en/styles/roots/philly-soul/
- [R22] Disco music genre guide — https://genre-ai.app/genre/disco
- [R23] Italo disco explained — https://maximschunk.com/news/italo-disco-explained-guide
- [R24] Italo disco (harmony/rhythm reference) — https://armonai.app/en/genres/italian-music-italo-disco
- [R25] How to make nu-disco — https://tunaryinstruments.com/guides/how-to-make-nu-disco/
- [R26] How to make disco (and nu-disco) — http://tunaryinstruments.com/guides/how-to-make-disco/
- [R27] Nu disco genre guide — https://genre-ai.app/genre/nu-disco
- [R28] Yacht rock genre guide — https://genre-ai.app/genre/yacht-rock
- [R29] What is yacht rock — https://orphiq.com/resources/what-is-yacht-rock

---

## CLASSIC — the reference groove

**Character:** Live-band disco: orchestra + funk rhythm section, everything
played, nothing looped stiff. (INFERENCE from corpus identity)

**Tempo:** DATA median 113 BPM [102–123]. RESEARCH: anthems cluster
110–125 [R22][R26].

**Bass grammar:** DATA (main bars): 7.37 notes/bar, root 50.9% of
notes (56.5% on strong beats), octave notes only 4.0%, octave jumps
0.23/bar — correcting the earlier whole-file 0.41. Movement is low:
5th 10.9%, b7 9.9%, 3rd 7.3%. Note lengths: median effective duration
0.29 beats, ≤16th 41% / 8th 38% / ≥beat 22%, bar coverage 68.5% —
classic is the *most* inner-16th live style (34.3% of onsets) yet
still 8th-grid-led (beat+offbeat ~72%). Approaches (whole-file pass):
43.2% of root changes carry a chromatic approach in the last beat,
33.7% as the final note, 59.9% from below, placed ~step 14. Runs are
rare (0.27 per 4 bars, before root changes). 4-bar shape: density
flat, but bar 4's onset mask differs from bar 1 in 88.9% of groups.
RESEARCH: syncopated funk line, root low answered an octave up,
walking around root/5th in short 16ths, locked to the kick [R26].
Note the tension: generic guides call the octave jump *the* disco
signature [R26], but measured classic octave jumps are modest — the
stereotype belongs to italo (and, outside main bars, modern) (below).

**Drums/perc:** Four-on-the-floor, open hat on every offbeat, snare 2 & 4,
handclap layer, congas/shakers (RESEARCH [R22][R26]). DATA: onsets 76%
beat+offbeat, 24% inner 16ths — the inner 16ths are the live funk layer
(chank guitar, ghost notes), not the hook.

**Chords:** DATA notes/bar 41.8 (densest world with plateau). RESEARCH:
lush strings + brass stabs, Rhodes/clav, chank guitar on 16ths [R26].

**Hook:** DATA 2.26 notes/bar, 54.8% rest bars, register median 73,
motif coverage high; phrases ~4.2 beats / 6 notes (hookgen). RESEARCH:
soulful sung hooks, call-and-response with horns (INFERENCE).

**Arrangement:** DATA (PACKS.md): intro reaches ~39% of peak density by
bar 8, band in by bar 2, breaks halve density but keep bass/kick/hats,
outros end full (0.77 of peak), peak share ~20% of song.

**Dasco targets:**
- Bass ~7.4 notes/bar in the loop, root share ~50%, octave jumps
  ≤0.3/bar (main-bar DATA; was 0.3–0.6 on whole-file numbers),
  syncopation from rhythm placement, not density. Written note
  lengths: len-1 (16th) share ~40%, not the current ~75% in chic/funk
  cards. Bar 4 changes the rhythm mask, not the density.
- Hook 2–3 notes/bar with real rest bars (target ≥40% rest bars in
  arrangement terms; per-groove: phrase + rest, not wall-to-wall).
- Keep clash guardrails at corpus level (~3%), no zero target.

## PARIS — Euro-disco pop sheen over French orchestral roots

**Character:** Corpus side: bright Euro-disco pop — simple, catchy,
synth-orchestral (DATA, file identity). Research side: French disco
proper is *symphonic maximalism* — Cerrone/Costandinos side-long suites,
orchestra + percussion, drums mixed high [R19][R20]. Dasco paris = the
blend: pop-simple harmony, orchestral weight. (INFERENCE)

**Tempo:** DATA median 120 [118–124] — tightest IQR in the corpus.

**Bass grammar:** DATA (main bars): 8.0 notes/bar — still the densest
loop bass with munich/italo (whole-file 8.64). Root 63.4% (77.7% on
strong beats), octave notes 15.2% but octave jumps only 0.35/bar,
5th just 4.2% — a root vamp, not a walking line. Lengths short:
median 0.28 beats, ≤16th 44% / 8th 44%. Arp proxy 62% (ostinato
textures common). It is a true loop world: bar 2's mask = bar 1 in
82.7% of groups, bar 4 differs only 27.5%. Approaches are the most
routine here: 55.2% of root changes (49.7% as final note, 58.1% from
below). RESEARCH: Love in C Minor's opening is a stark pentatonic
bass riff that carries the track [R19]; Kongas roots are Afro-Latin
percussion + bass vamping [R19]. INFERENCE: paris bass = busy
vamp/riff, repetitive, pentatonic-leaning, low octave movement.

**Drums/perc:** DATA beat+offbeat 77%. RESEARCH: Cerrone is a drummer —
drums forward in the mix, four-on-the-floor with lush strings/horns and
distinctive percussion [R20]; Afro-Latin percussion layer from the Kongas
lineage [R19].

**Chords:** RESEARCH: full string + horn arrangements, extended
multipart suites rather than short loops [R20]. DATA: 41.3 notes/bar
(second densest) — orchestral density is real in the corpus too.

**Hook:** DATA 2.13 notes/bar, 51% rest bars, grid lock 89.9% (highest
with cosmic), register 75 (highest with philly/rink), phrases 4.7
beats / 7 notes, rest-before 3.6 beats — hooks arrive late and sing high.

**Arrangement:** RESEARCH: side-long continuous suites, sections woven
gradually, arrangement varies over one groove for 15+ minutes [R19][R20].
INFERENCE for Dasco: paris packs should morph slowly over a held groove
rather than chopping blocks.

**Dasco targets:**
- Bass cards: high density ~8/bar allowed here (and munich/italo);
  vamp first — bar 2 repeats bar 1's mask, root ~63%, octave jumps
  ≤0.4/bar (main-bar DATA; was ≤0.5 on whole-file numbers).
- Strings/horns weight up; hook register target ~75, hook grid-locked.
- Pack moves: slow filter/arrangement morphs, few hard cuts.

## MODERN — nu-disco / disco house, played feel on house bones

**Character:** Disco rebuilt in the box: sampled or replayed disco parts,
house arrangement moves, warm and groovy (RESEARCH [R25][R27]).

**Tempo:** DATA median 120 [110–124]. RESEARCH: nu-disco 110–125,
disco house 120–128 [R25][R27].

**Bass grammar:** DATA (main bars): 7.84 notes/bar, root 58.4%
(66.0% on strong beats), octave notes 8.6%. **CORRECTION: the
whole-file octave-jump figure of 1.75/bar collapses to 0.05/bar in
main bars — modern's octave bounce lives OUTSIDE the groove loop
(verses, fills, breaks); in the loop itself the bass stays low.**
Lengths balanced: median 0.35 beats, ≤16th 46% / 8th 45% / ≥beat 9%.
Approaches at 43.4% of root changes (32.1% final note, 56.3% from
below); bar 4's mask differs in 46.2% of groups — a half-loop,
half-played shape. RESEARCH: the bass is the centrepiece,
syncopated, melodic, frequently *played* (real or emulated) with slides
and ghost notes a sequencer wouldn't produce [R27]; funky octave-jumping
synth or live bass drives the groove [R25] — read that bounce as a
fill/section behaviour, not the loop's default (INFERENCE from the
main-bar correction).

**Drums/perc:** RESEARCH: four-on-the-floor, offbeat open hats, layered
claps (often 4-on-the-floor clap layer), live-feel percussion, congas and
shakers [R25][R27]. DATA: inner-16th onsets 27.9% — busy surface, like
classic but electronic.

**Chords:** RESEARCH: chopped/filtered disco loops, string stabs and
swells, Rhodes/clav, filter sweeps as arrangement energy [R25][R27].

**Hook:** DATA 2.31 notes/bar, 51.9% rest bars, register low (67) — the
hook sits *inside* the groove here, often a looped/chopped phrase rather
than a sung line (RESEARCH [R27]: looped or chopped sampled phrase
instead of a full lyric).

**Arrangement:** RESEARCH: DJ-friendly long phrases, filter build/release
borrowed from French touch [R25][R27]; verse-chorus only in the
nu-disco song wing.

**Dasco targets:**
- **Bass loop: octave jumps ≤0.3/bar, root ~58% (main-bar DATA —
  replaces the earlier "1.5–2 jumps/bar are correct here" target,
  which was built on whole-file numbers).** Octave-bounce cards
  belong to modern's fills/verses and to italo/munich loops, not to
  the modern loop itself — and never to classic/philly.
- Ghost notes + slides in bass rendering; clap layer on; filter moves
  in packs.

## PHILLY — orchestral soul, the walking bass

**Character:** Gamble & Huff / MFSB: a soul band wearing an orchestra.
Silky strings, gospel-rooted songs, groove from a live rhythm section
(RESEARCH [R21]).

**Tempo:** DATA median 103 [81–124] — dragged down by ballads admitted
in the corpus. RESEARCH: uptempo dance sides run 110–125 [R21].
**Use 112–124 for Dasco philly grooves** (INFERENCE).

**Bass grammar:** DATA (main bars): 7.09 notes/bar, octave jumps
0.01/bar — effectively zero, the lowest measured. Root only 47.1%
(47.0% on strong beats): philly is the most *melodic* bass grammar —
5th 12.4%, 3rd 9.8%, 4/11 7.7%, 9/2 6.3%, b7 5.8%, chromatic 4.0%
(highest) — all spent in the low register. It is also the legato
world: median effective duration 0.38 beats, bar coverage 78.9%
(highest of the live worlds), 8th-length notes the biggest class
(51%). Approaches at 38.8% of root changes — and philly is the one
world that approaches **from above** more often (57.5%). Runs rare
(0.08 per 4 bars); bar 4's mask differs in 81.5% of groups.
RESEARCH: fingered Fender line *walking* through the changes with
passing tones, 3rd or 5th as approach notes, warm and compressed
[R21]; root/5th emphasis, slides and glides [R21].
This is the anti-octave-bounce world: movement is horizontal (walk),
not vertical (jump).

**Drums/perc:** RESEARCH: Earl Young's template that invented the disco
beat — four-on-the-floor kick, snare 2 & 4, hats in 8ths *opening on
every offbeat*, discreet ghost snares, 16th congas, tambourine/cabasa;
light swing 52–55%, drums lean slightly ahead [R21]. DATA: inner-16th
onsets lowest (16.1%), beat+offbeat 83.9% — the cleanest grid in the
corpus, matching the "square 8-bar phrases" description [R21].

**Chords:** RESEARCH: real written string parts — a rising violin motif
answered by a descending cello line — plus soft horns, wah guitar,
Rhodes/clavinet [R21]. Strings are *lines*, not block chords.

**Hook:** DATA: phrases longest of the song worlds (5.5 beats / 9
notes), hook 2.93 notes/bar, rest bars 45%, register 74.5. RESEARCH:
clean emotional lead vocal with falsetto backing stacks [R21].

**Arrangement:** RESEARCH: square 8-bar phrases, orchestra imposes the
form [R21]. DATA (PACKS.md): corpus breaks keep the rhythm section.

**Dasco targets:**
- Bass: octave jumps ≈0 (main-bar DATA 0.01; hard cap 0.2/bar),
  root ~47% with the colour spent low (5th/3rd/4/11), legato lengths
  (median ~0.38 beats, coverage ~79%), walk/approach notes in:
  passing tones to next root, approaches from above allowed —
  philly is the exception to the from-below default.
- Strings: countermelody lines, question-answer pairs; never pad-blocks.
- Drums: open hat on *every* offbeat is the philly signature; swing
  52–55%; ghost snares discreet.

## MUNICH — the sequencer takes the band

**Character:** Moroder's Munich: the machine *is* the rhythm section.
Sequenced Moog bass, click-locked parts, cold precision with a human
voice floating over it (RESEARCH [R15][R16]).

**Tempo:** DATA median 120 [110–123]. RESEARCH: 120–132, often
125–128 [R15].

**Bass grammar:** DATA (main bars): 8.7 notes/bar (correcting the
whole-file 7.5), root 68.2% (73.8% on strong beats), octave jumps
0.73/bar — correcting the whole-file 1.39, but unlike modern/jack,
munich **keeps a real octave component inside the loop**. The most
staccato bass: median duration 0.27 beats, 62.4% of notes ≤ a 16th,
only 6.5% reach a beat. Top main-bar cell is full 16ths (29.3%) —
the sequencer pulse is literal here. Approaches at only 36.6% of
root changes (lowest); bar 2 = bar 1 in 58.4% of groups, bar 4
differs 53.3%. Repeat bars 39%, arp proxy 64% (whole-file).
RESEARCH: the template is I Feel Love — a
sequenced, repeating 8th-note synth bassline, each note doubled by a
dotted-8th delay (dry one channel, echo the other), short ~80 ms
envelope, sawtooth through a low-pass near 300 Hz; the bassline was
written *first*, before the melody [R15][R16]. Bass and kick land
together on the beat [R15].

**Drums/perc:** RESEARCH: full quantization, **zero swing** — groove
comes from the sequence's repetition, not a drummer; kick all four,
snare doubled with clap on 2 & 4, even 8th/16th hats, open on offbeats
but restrained; tambourine/cabasa instead of congas [R15]. DATA:
beat+offbeat 80.6%, consistent with the straight grid.

**Chords:** RESEARCH: string-synth pads, small chord variations over the
running sequence, vocoder finishes [R15].

**Hook:** DATA: hook 3.21 notes/bar — densest hook of the disco worlds —
rest bars only 32%, phrases 6.0 beats / 9 notes. RESEARCH: head-voice
vocal floating high over the pulse [R16]. INFERENCE: in munich the
*sequence* is the hook's competition; vocal lines are long and float
rather than stab.

**Arrangement:** RESEARCH: hypnotic sustain — the loop runs, arrangement
changes are small and slow [R15][R16].

**Dasco targets:**
- Swing = 0 in munich. Sequencer bass cards: strict 8ths/16ths,
  root ~68%, octave jumps ~0.7/bar in the loop (main-bar DATA; the
  whole-file 1.39 overstates the loop), dotted-echo on the bass sound.
- Bass density ~8.7/bar in main bars; hook long/floating, fewer stabs.
- Pack moves: slow builds on a running loop; no funk-style breaks.

## ITALO — octave-bounce synth pop-disco

**Character:** Italy's answer to Munich, run through pop melody:
drum machines, arpeggiators, vocoders, big romantic hooks, melancholy
in minor keys (RESEARCH [R23][R24]).

**Tempo:** DATA median 120 [116–123]. RESEARCH: 110–130, peak-era
records ~118–128 [R23][R24].

**Bass grammar:** DATA (main bars): octave jumps **4.26/bar** —
confirming the whole-file 4.14; italo is the *only* true
octave-bounce world, in the loop itself. 8.72 notes/bar, root 70.4%
+ octave 9.1% (everything else ≤6%), strong-beat root 72.7%. The
jumps land on the offbeat 8ths (steps 4/10/14/12) and go up 56% of
the time. Grid: beat+offbeat 80%, inner 16ths only 11.6% — the top
main-bar cell is plain 8ths (33.6%); median duration 0.25 beats.
A pure loop world: bar 2 = bar 1 in 87.5% of groups, bar 4 differs
only 25.0%. Approaches at 50.8% of root changes. RESEARCH:
sequenced octave basslines bouncing between two notes drive the
whole track [R23]; 8th- or 16th-note sequenced bass follows the
chord root, one chord per bar [R24]. Corpus and research agree
completely: the octave bounce *is* the engine, roughly one jump
per pair of 8ths.

**Drums/perc:** RESEARCH: TR-808-era drum machines, handclaps,
electronic toms, closed hats in 16ths with open hat on the offbeat,
straight grid, ~120 BPM [R23][R24]. DATA: beat+offbeat 80.5%.

**Chords:** RESEARCH: minor-key harmony, i–VI–III–VII and i–VII–VI–V
loops, major V at cadences (harmonic minor), bass pedals under changing
chords in intros, pads/string machines in triads/7ths, synth brass
stabs, 16th arpeggios on chord tones [R24]. Progressions are 4–8
chords — longer than house loops [R24].

**Hook:** DATA: phrases shortest-but-one (3.0 beats / 5 notes),
rest-before only 1.25 beats — hooks come back *fast*; hook 2.61/bar,
register 74. RESEARCH: bright melodic synth leads carry hooks a singer
could sing; vocoder/robotic vocals [R23].

**Arrangement:** RESEARCH: song structure (verse/chorus/bridge), not a
DJ-track structure [R24].

**Dasco targets:**
- Bass: dedicated octave-bounce card family, target ~4.3 jumps/bar
  (main-bar DATA), root ~70%, 8th-note grid — and a density cap:
  records run 8.7 notes/bar, while Dasco's dealt italo cards run
  10.5–16/bar of pure 16ths. Fix density and grid, not the bounce.
- Arp layer on (16ths, chord tones); minor loops i–VI–III–VII /
  i–VII–VI; chord change 1/bar.
- Hook: short phrases, quick returns, high register, synth-lead sound.

## COSMIC — a DJ practice, not a record genre

**Character:** Baldelli/Loda, northern Italy 1979–85: funk, Afrobeat,
kosmische electronics, jazz-fusion and Brazilian records slowed, sped
and re-pitched into one hypnotic 90–110 BPM flow; "psychedelic,
churning, hypnotic", spaced-out rock over tribal percussion (RESEARCH
[R17][R18]). Crucially, Italo disco was *excluded* from the cosmic mix
as too commercial [R17].

**Tempo:** RESEARCH: sets forced into 90–110 BPM, often ~100; Baldelli
quotes 90–105 [R17][R18]. **DATA CONTRADICTION:** corpus files' native
tempo median is 132 [120–144] — that is the *source records'* tempo,
not the cosmic tempo. The genre's tempo exists only in the DJ's hands.
**Dasco cosmic tempo band should be ~98–110** (INFERENCE) — the single
biggest research-driven correction in this doc.

**Bass grammar:** DATA (main bars, at native tempo): 8.0 notes/bar,
root 63.3% (69.0% on strong beats), octave jumps 0.14/bar (whole-file
0.21), inner-16th onsets only 12.4% — the cleanest 8th grid with
italo. Median duration 0.29 beats. Root-change rate 0.48 — the
lowest of the song worlds: the bass sits on a root while harmony
drifts. Approaches 38.2% of changes, 61.3% from below; bar 4 differs
in only 39.0% of groups (loop-leaning). Total density lowest of all
worlds (27.0 notes/bar, whole-file). RESEARCH: the bass is often a
slowed funk line — round, deep, long notes that drag; in the
production-guide reduction, one or two notes per bar, dub-like [R18].
INFERENCE: at true cosmic tempo the same lines read sparse and
heavy; favour long notes, few attacks. (The main-bar density is a
native-tempo artefact of the sequenced kosmische files; the
research picture governs at 98–110 BPM.)

**Drums/perc:** RESEARCH: slowed disco/funk drums (pitch drop makes
kick round, snare thick) layered with loose African percussion —
congas, djembes, shakers, bells — through tape echo; DJs added drum
machines and rhythmic EQ switching over the records [R17][R18].
DATA: beat+offbeat 83.1% — when parts play, they sit on the grid.

**Chords:** RESEARCH: floating pads, slow repetitive synth sequences,
arp lines (the kosmische side: Jarre/YMO-type textures — which is what
the corpus files actually are) [R18].

**Hook:** DATA: hook 2.45 notes/bar, rest bars 52%, grid lock 91.6%
(highest), phrases long (6.35 beats / 9 notes), rest-before 3.88 beats
(longest) — sparse, long, patient lines. RESEARCH: vocals are often
pitch-shifted artefacts of the speed trick, not composed hooks [R17].

**Arrangement:** RESEARCH: continuous journey, long segues, texture
changes over entire passages rather than block cuts [R17].

**Dasco targets:**
- Tempo 98–110. Density cap ~27 notes/bar (lowest). Echo/delay as a
  world effect, afro-perc layer up.
- Hook: long phrases, long rests, no stab-hooks. Bass: long notes,
  root ~63%, octave jumps ≤0.2/bar (main-bar DATA 0.14; was ≤0.3),
  root held across chord drift (root-change ~0.48).

## GARAGE — vocal garage house (US lineage), with a UK fork

**Character:** Two branches share the name. **US garage house** (the
corpus branch): Paradise Garage lineage — gospel-soulful vocal house,
warm piano/organ, swung human groove (RESEARCH [R2][R3]). **UK garage**:
those records sped up in London, then 2-step (broken, skipping) and
speed garage (4/4, warped bass) (RESEARCH [R1][R3]). The corpus files
(CeCe Peniston, Crystal Waters, Black Box, Ultra Naté, Modjo, Stardust)
are the vocal-house branch. Dasco garage = vocal garage house; 2-step
is a drum variant, not the identity. (INFERENCE)

**Tempo:** DATA median 126 [120–128]. RESEARCH: US garage 118–125
[R2][R3]; UK garage 130–136, 2-step ~130–135 [R1][R3]. Corpus sits
between: US records at UK pitch-up speed — historically exactly how
the UK sound started [R3].

**Bass grammar:** DATA (main bars, n=16 after the 2026-12-12 fill):
5.19 notes/bar in the loop bars, whole-file median 4.77. Octave
jumps 0.00/bar. Root share ~51% (median root share 51.45%) — the
n=11 run's 43.8% "lowest of any world" reading did not survive the
bigger sample; garage bass is still colour-rich (5th 12.0%, 4/11
7.2%, b7 6.8%, 9/2 4.9%, 6/13 4.8%), played legato in the highest bass register
(median pitch 41, synth-bass territory): median duration 0.5 beats
(longest), bar coverage 80.8% (highest). Approaches at 39.1% of root
changes, split evenly above/below. Bar 4 differs in 57.1% of groups.
RESEARCH: US garage = warm, melodic electric basslines [R2]; speed
garage adds deep, warped, sweeping Reese-style bass under a 4/4
kick [R1]; UKG bass is short, loud, low — a stab rather than a
sustained note [R1]. INFERENCE: Dasco garage bass = heavy, melodic,
legato colour notes in one register; no octave bounce, no busy funk.
(The UKG "short stab" picture conflicts with the corpus branch's
legato — the corpus branch governs Dasco.)

**Drums/perc:** RESEARCH (US): steady 4/4 kick, crisp swung hats,
gospel piano/organ, dub-style strip-back breaks [R2]. RESEARCH (UK):
heavily swung syncopated hats, producers push individual hits off-grid
[R1]; Todd Edwards' quantise signature is a **hard triplet shuffle**
learned from Masters at Work's 16th-note triplet programming [R5].
DATA (n=16): hook grid lock 82.9% and beat+offbeat 70.5% — corpus drums read
straighter than the research feel because transcriptions quantize the
swing away (INFERENCE — swing is the research-only parameter here).

**Chords:** RESEARCH: Rhodes piano + Hammond organ chords, gospel
voicings, diva/gospel choruses [R2]; Edwards layered sampled chords
under vocal chops [R4].

**Hook:** RESEARCH: the defining technique is **vocal reconstruction**
— vocals chopped into tiny fragments and reassembled into new
melodies/lyrics, the voice used as a lead *instrument* (Edwards, after
MK's cut-ups; 100+ samples per track at the extreme) [R4][R5]. DATA
(n=16): hook 2.74 notes/bar, rest bars 41.1% — broken up, consistent
with chops rather than sung lines (the n=11 run read 59.8% rest; the
added MK Dub / diva records sing more).

**Arrangement:** RESEARCH: song-form vocals in US garage [R2];
UK side is DJ/pirate-radio functional [R3].

**Dasco targets:**
- Hook behaviour: chop-style hooks — short fragments, repeated,
  re-pitched; rest bars ~40%.
- Drums: triplet-shuffle swing option (MAW/Edwards), swung hats;
  keep 4/4 kick (do not import 2-step kick-dropping as default).
- Bass: ~5 notes/bar in the loop (main-bar DATA, n=16), heavy,
  legato and melodic — root ~51% with 5th/9th colour; octave
  jumps ~0.
- Chords: piano/organ gospel stabs. Tempo 122–128.

## JACK — Chicago jackin house (corpus unusable; research-led)

**Character:** The jack is a dance before it's a genre: raw, swung,
sample-driven Chicago house built from a short chopped riff over a
driving beat; classic "trax" can be almost all drums (RESEARCH
[R6][R7][R8]).

**Tempo:** RESEARCH: Attack's two dissected jackin beats run 125–128
and 120–125; store genre ranges quote 126–130 [R6][R7]. DATA: corpus
median 121.5 — from the wrong files, ignore.

**Fill hunt (2026-12-12):** a dedicated search for genuine Chicago
files — ~250 queries across freemidi.org, midicollection.com and
BitMidi plus a full grep of the Lakh MIDI Dataset cleaned subset
(19,458 files) for Mr Fingers/Larry Heard, Frankie Knuckles, Marshall
Jefferson, Phuture, Adonis, Steve "Silk" Hurley, Lil Louis, Joe
Smooth, Cajmere, Todd Terry and peers — found **nothing**: no genuine
Chicago jackin'/acid house MIDI exists on the public archives
searched. Nearest miss: S'Express — Theme From S'Express (UK acid
house; only copy is an 8-bar single-channel sketch, rejected). The 6
wrong-identity files stay in place, flagged — this section remains
research-led and its DATA stays untrusted.

**Bass grammar:** RESEARCH: big, funky, booming basslines, and the
swing lives *in* the bassline, not just the drums [R6][R7]; early
Chicago template: short monophonic synth bass bouncing root→octave on
the offbeat, one or two chords, 5th/b7 jumps for section change [R8].
DATA (untrusted, wrong files): whole-file 11.57 notes/bar and
octave jumps 1.17/bar — but **the main-bar pass corrects the bounce
away here too: 0.01 jumps/bar in main bars, root 69.2% (78.5% on
strong beats), 8.7 notes/bar, approaches at 67.5% of root changes
(60.5% as final note — the highest approach rate measured)**. Even
in the wrong files, the loop bass stays low and root-bound; the
bounce lives outside the main bars. Directionally: dense, root-heavy,
approach-driven. Do not tune cards to the exact numbers.

**Drums/perc — this is where jack lives:** RESEARCH (Attack):
- Swing **70–80%** on the DJ Sneak-style beat, **60–65%** on the
  simpler one [R6][R7] — far heavier than any other world here.
- Kick: four-on-the-floor **plus quieter ghost kicks** for bounce and
  the turnaround [R6][R7].
- **The clap makes the jack:** a clap/snare hybrid reinforcing beats,
  plus an extra raw clap landing off the main beats (different steps
  each bar), claps nudged a few ms early to loosen the groove [R6].
- Open hats on offbeats (two slightly detuned variants), extra
  low-velocity open hat on 16ths, closed-hat ghost hits bringing out
  the swing, a dirty perc hit on step 15 (and 11) powering the beat
  forward [R6][R7].
RESEARCH (Chicago roots): clap on 2 & 4 shifted a 16th late for the
jack effect in the earliest template; groove from contrast — steady
kick against elements beside the grid [R8]. (The two sources place the
clap displacement differently — early vs modern practice; the constant
is *displaced, layered claps*. INFERENCE.)

**Chords:** RESEARCH: short chopped samples — disco/funk/jazz/hip-hop
grabs, often filtered — carry the harmony; one or two chords, riff
over changes [R6][R8]. DATA (untrusted): notes/bar 31.4.

**Hook:** RESEARCH: a short sampled riff, melody or vocal chop repeated
over beat + bass; hooks are loops, not lines [R6]. DATA (untrusted but
coincidentally consistent): hook 1.33 notes/bar, 59% rest bars.

**Arrangement:** RESEARCH: groove-first, one repeated groove, DJ cuts
and scratches over it [R6][R8].

**Dasco targets (all RESEARCH-led until a real jack corpus exists):**
- Swing 60–75% — jack is the high-swing world. Ghost kicks on.
- Clap layer: extra off-beat claps, slight early nudge.
- Bass: dense (~8.7/bar), swung, funky, root ~69% in the loop;
  early-Chicago octave bounce belongs to fills/sections, not the
  main loop (main-bar correction, even on the wrong corpus).
- Hook: 1 short chopped riff, repeated; chords minimal (1–2).
- Rebuild the jack corpus before trusting any jack DATA.

## RINK — roller-rink party disco-funk

**Character:** Not a studio genre — a *floor*: the upbeat disco-funk
party canon that roller rinks ran on (corpus identity: Kool & the
Gang, EW&F, MJ, Prince, Rick James, Gap Band…). Bright, chanty,
everybody-sing-along energy. (INFERENCE from corpus; written research
on rink as a genre is thin and mostly low-quality, so this section
leans DATA.)

**Tempo:** DATA median 120 [113–128].

**Bass grammar:** DATA (main bars): 7.71 notes/bar (correcting the
whole-file 6.35), root 59.1% (67.2% on strong beats), octave jumps
0.05/bar (correcting the whole-file 0.18) — funk movement without
bounce. Median duration 0.33 beats, ≤16th 41% / 8th 43%. Approaches
at 48.3% of root changes, 61.1% from below; runs 0.25 per 4 bars.
Played-live shape: bar 4's mask differs in 83.3% of groups while
density stays flat. Repeat bars 28% (whole-file). INFERENCE:
bouncy, syncopated funk lines (slap/pop colours in the corpus acts)
that sit under chant hooks; movement by rhythm, not register jumps.

**Drums/perc:** DATA: inner-16th onsets 25.4% (busy surface),
beat+offbeat 74.6% (loosest grid of the disco worlds after sunset).
INFERENCE: handclaps and party percussion are structural here —
claps on 2 & 4 doubled, call-and-response shouts.

**Chords:** DATA: 33.2 notes/bar. INFERENCE: horn stabs + organ/clav
stabs as punctuation, guitar chank underneath.

**Hook:** DATA: phrases the **shortest of all worlds** — 2.75 beats /
4 notes, rest-before only 1.56 beats, hook 2.68 notes/bar, register
74. Hooks are short, high, and come straight back: chant cells, not
lines. Motif coverage 92.6%.

**Arrangement:** INFERENCE: verse/chant rotation, no long builds —
rink floors need the next hook fast.

**Dasco targets:**
- Hook cards: 3–5-note chant cells, immediate repeat, high register.
- Clap layer prominent; bass funk-busy at ~7.7/bar in the loop
  (main-bar DATA; was ~6 on whole-file numbers), root ~59%, octave
  jumps ≤0.1/bar.
- Keep phrases short across all parts; density mid (33/bar).

## SUNSET — yacht/smooth soul, jazz harmony at walking pace

**Character:** LA studio polish 1976–84: smooth soft-rock/soul with
jazz harmony, session-player precision, Rhodes-led (corpus: Steely
Dan, Doobie Brothers, Hall & Oates, Boz Scaggs, Sade, Benson…)
(RESEARCH [R28][R29]).

**Tempo:** DATA median 112 [100–120]. RESEARCH: mostly 90–120, many
guides centre 80–110 [R28][R29]. **Dasco sunset band: 100–115**
(INFERENCE).

**Bass grammar:** DATA (main bars): 7.45 notes/bar (correcting the
whole-file 6.27), root only 45.2% — the second most melodic grammar
after philly: 5th 13.4% (highest of any world), b7 7.9%, 3rd 6.9%,
9/2 6.2%, chromatic 4.3%. Octave jumps 0.19/bar. Median duration
0.25 beats (short notes, wide pitch movement). Approaches at 47.8%
of root changes (38.2% final note, 59.3% from below); runs the most
frequent of any world (0.41 per 4 bars) and bar 4's mask differs in
85.0% of groups — sunset bass *composes* its bars. RESEARCH:
smooth, melodic, funk-aware bass — sometimes fretless — that *walks*
and plays fills between vocal phrases, locking tightly with the kick
[R28][R29]. Like philly: horizontal movement, no bounce.

**Drums/perc:** RESEARCH: tight, dry, restrained kit; 16th-note hats,
ghost notes, light shuffle, deep pocket [R28][R29]. DATA: hook grid
lock is the **lowest of all worlds (69.3%)** and inner-16th onsets the
highest (29.7%) — the laid-back, subdivided feel is measurable, not
just a vibe. Held-clash highest (2.54%): long smooth overlapping
notes rub more; watch string/pad voicings here (INFERENCE).

**Chords:** RESEARCH: jazz-derived extensions are the genre's DNA —
maj7, m9, suspended and slash chords, Steely Dan's add-2 "mu" chord;
Rhodes/Wurlitzer/CP-70 carry the main riff; clean chorus guitar
[R28][R29].

**Hook:** DATA: 2.25 notes/bar, rest bars 53%, phrases 4.69 beats / 7
notes, register 72. RESEARCH: smooth tenor lead, stacked harmonies,
falsetto layers [R28][R29].

**Arrangement:** RESEARCH: songs, not loops — verse/chorus with solos
(clean guitar, sax) in the spaces [R28][R29].

**Dasco targets:**
- Tempo 100–115. Chords: maj7/m9/sus/slash voicings, Rhodes-led riffs;
  avoid plain triads.
- Bass ~7.5/bar in the loop, melodic/walking (root ~45%, 5th-led)
  with phrase-end fills; octave jumps ≤0.2/bar (main-bar DATA).
- Hook off-grid looseness is *correct* here — do not quantize sunset
  hooks to the beat+offbeat grid targets used elsewhere.

## PLATEAU — deep house depth + filter-house pump

**Character:** Dasco's DEEP PLATEAU blends two research-solid halves:
**deep house** (warm, jazzy, spacious, vocal-late) and **filter house**
(filtered disco loops, sidechain pump, sweep-built arrangement). The
corpus (Modjo, Spiller, Moloko, Faithless, Fatboy Slim, Daft Punk —
One More Time added 2026-12-12) covers the
filter half; research covers both (INFERENCE for the blend).

**Tempo:** DATA median 123 [117–126]. RESEARCH: deep house 118–126,
measured median 124 across 22k tracks, half within 122–126 [R12];
filter/French house 118–128 [R10]. **Band: 120–126.**

**Bass grammar:** DATA (main bars, n=6 proxy files — still noisy):
6.31 notes/bar in the loop bars (whole-file 5.51), octave jumps
**0.0/bar** — confirmed on main bars. Root ~51% (degree grammar
52.1%, median root share 50.0%), with colour from
5th 14.7% and 9/2 7.0%; median duration 0.4 beats, coverage 72.9%.
Root-change rate 0.39 — the lowest anywhere: the bass holds a root
under drifting harmony. Approaches at 50.6% of changes, and plateau
joins philly in approaching **from above** (63.0%). Runs 0.43 per
4 bars. RESEARCH (deep): deep, rolling sub bass — smooth and continuous, kept
in **one low register**, moves with the chords, sidechained to the
kick [R11]; the played line *walks on the offbeats* between root, 5th
and a chromatic passing tone [R14]. RESEARCH (filter): sampled or
replayed bass in funky 8ths with octaves under the loop, sidechained
hard, sine sub underneath [R10]. INFERENCE: plateau's default is the
deep mode (one-register rolling bass, offbeat walk); octave 8ths
belong to filter-mode tiles only.

**Drums/perc:** RESEARCH: soft round kick, muted/brushed offbeat hats,
ghost-velocity closed hats on 16ths, deeper reverb-tailed clap
[R11][R14]; hat/perc swing 55–60% [R13]. Filter side: simple kit —
the whole kit is caught in the same sidechain pump as everything else
[R10].

**Chords:** RESEARCH (deep): m7/m9 Rhodes chords are the heart —
"plain triads sound thin"; classic two-chord m7 vamp (i–iv) as a
foundation; i–iv–VII–III modal cycle; rootless voicings so the bass
has room [R11][R13][R14]; 73% of deep house is in a minor key [R12].
RESEARCH (filter): jazz turnarounds from the source loops
(I–vi–ii–V), maj7/m7 colours, tight mid-register voicings, the filter
does the movement [R10].

**Hook:** DATA hook numbers (0.82 notes/bar, 77.8% rest bars, n=6)
are largely **artefacts** — the corpus transcriptions lost the vocals on vocal
hits; do not use. (The n=5 run read 0.12/bar; One More Time's
transcribed vocal lifted it, which proves the point.) RESEARCH: soulful vocal or a single sung phrase,
arriving *late* (~32 bars in) over the established groove [R11][R14];
filter side: 4–8-bar melodic sung choruses over the loop [R10].

**Arrangement:** RESEARCH: fewer layers, more space, elements fade in
and out slowly [R12]; filter side: the arrangement *is* the filter —
slow sweeps open through the verse and crash open at the drop, plus
sidechain release timed to land just before the next beat
(200–250 ms at 125 BPM) [R10].

**Dasco targets:**
- Two sub-modes: DEEP tiles (rolling one-register bass, m9 Rhodes,
  sparse, vocal late) and FILTER tiles (loop + sweep + pump).
- Sidechain pump as a world-level mix move; release ~200–250 ms.
- Chords: m7/m9 default, two-chord vamps allowed; hook sparse and
  late-entering in pack arrangement.
- Distrust all plateau corpus hook/arp numbers (n=5, arp proxy 100%
  is an artefact).

---

## Cross-world contradictions & cautions (research vs corpus)

1. **Cosmic tempo.** Corpus files: median 132 BPM native. Research:
   the genre is *defined* by forcing records to 90–110 BPM. Corpus
   tempo is unusable for cosmic; set the world band from research.
2. **Jack identity.** The 6 corpus "jack" files are not jackin house
   at all. Every jack DATA number is suspect; the world is
   research-led until the corpus is rebuilt.
3. **Philly tempo.** Corpus median 103 BPM vs research dance band
   110–125: ballads in the corpus drag the median. Use the research
   band for grooves, keep corpus *grammar* numbers (they're strong).
4. **Garage branch.** UK-garage research (2-step, ~132 BPM, warped
   bass) would actively mislead Dasco's garage, whose corpus is 4/4
   vocal garage house. Only the swing/chop research transfers.
5. **Plateau hooks.** Corpus says the hook barely exists (0.82/bar
   at n=6; 0.12/bar at n=5);
   research and the actual records say soulful vocals are central.
   Transcription artefact — vocals weren't in the MIDI parts.
6. **The octave-jump stereotype.** Generic disco guides call octave
   jumping *the* disco bass signature, but main-bar DATA says
   classic 0.23/bar, philly 0.01, rink 0.05, cosmic 0.14, sunset
   0.19, paris 0.35. In the groove loop the bounce is real only in
   italo (4.26) and, moderately, munich (0.73). Dealing octave-bounce
   bass cards into classic/philly/sunset grooves is the single
   clearest wrong-world trait the data shows.
7. **Main bars vs whole file (bass).** Whole-file octave numbers
   mislead for the loop worlds: modern 1.75 → 0.05 and jack
   1.17 → 0.01 in main bars — the bounce happens in verses/fills,
   not in the groove loop. Munich halves (1.39 → 0.73) but keeps a
   real loop component; italo is unchanged (4.14 → 4.26). Densities
   also rise in main bars (philly 6.17 → 7.09, garage 4.69 → 6.0,
   rink 6.35 → 7.71, plateau 5.59 → 7.3). Tune loop behaviour to
   main-bar numbers; whole-file numbers describe the whole song.
8. **Swing is invisible in the corpus.** Transcriptions are quantized;
   every swing number in this doc (philly 52–55%, deep 55–60%,
   garage triplet shuffle, jack 60–80%, munich 0%) is RESEARCH-only.
   Treat swing as a per-world dealer parameter set from research,
   verified by ear, never "measured".

---

## Appendix — Bass cards: audit and proposed batch (DATA, from `BASS-ANALYSIS.md`)

The full `BASS_LIB` was rebuilt exactly as the app builds it and every
card decoded: **114 cards, 99 dealt** (15 in `BASS_SKIP`). Cards are
chord-relative; octave jumps counted on the written degree sequence.
Dasco render context (50 grooves): bass 6.0 notes/bar, octave jumps
**1.38/bar across all grooves**, bass rest bars 0%.

### Audit summary — the seven findings

1. **Octave bounce is Dasco's default accent; on records it is one
   world's signature.** Dealt-card median jumps/bar: chic 1.25,
   funk 1.5, octave deck 2.25, bounce 1.9, one 1.0, moog 1.5,
   dub 1.5 — against main-bar record rates of 0.0–0.23 for
   classic/philly/garage/modern/cosmic/rink/sunset. Only italo cards
   (5.6 vs italo records 4.26) and partly the octave deck vs munich
   (2.25 vs 0.73) are in range. Dealing is style-blind (the pack
   world never votes in `wst()`), so a philly-leaning groove
   routinely gets an italo-bouncing bassline.
2. **Root share is diluted by the octave, not by colour.** Chic/funk
   cards: root 24–47% + octave 15–58%. Records keep root 44–70% and
   spend the non-root budget on 5th/3rd/b7 *in the low register*.
3. **Dasco notes are shorter than record notes.** Written length 1
   (a 16th) is 50–86% of notes in chic/funk/octave cards; record
   effective ≤16th share is 25–62%, with 8th lengths the other big
   class (31–51%).
4. **Italo density is ~double its world.** Dealt italo cards run
   10.5–16 notes/bar, all len 1, vs italo main bars 8.72 with the
   plain-8ths cell on top (34%). Dasco italo is a 16th pulse;
   record italo is an 8th pulse with air.
5. **Approaches exist only at the loop point.** Nearly every dealt
   card has exactly one approach — the step-63 `<0` (0.25/bar).
   Records put an approach at 37–68% of *internal* root changes too,
   placed ~step 14; at Dasco's root-change rate (0.71) a
   record-shaped line carries ~2 approaches per 4 bars.
6. **Two decks contradict their own names.** DUB HOLD #4/#5 are busy
   ghost-note lines (7.5–8.75 notes/bar, 34–40% ghosts, almost
   nothing held); ONE-NOTE PUMP #2 is 50% octave notes; AFTER THE
   KICK #3 is an octave-disco line whose onsets are not after the
   kick.
7. **Already right — do not touch:** overall density (render 6.0/bar
   is in the record range); bar-4 mask differentiation (matches the
   live worlds' 82–89%); step-63 approach placement; root-change
   rate 0.71; offbeat/after/bounce decks' inner-16th placement;
   dub #0–#3 and evolve's long-note grammar. Cards verified against
   their world and to be left alone: chic #3/#9/#10, funk #10/#12,
   octave #5, italo #6–#8, one #1/#3, offbeat #9/#10, after #0/#1,
   dub #2, evolve #0/#1/#4, bounce #0, bounce #5.

### Worst cards (dealt)

| card | measured fault |
|---|---|
| funk #2 | Octave-pulse line in TIGHT FUNK: octave notes 57.7%, root 19.2%, len-1 100%. Classic/philly grammar: root 47–51%, octave 1–4%, jumps 0.01–0.23/bar. The single most wrong-world dealt card. |
| italo #0 | 16.0 notes/bar, every 16th filled, 1 distinct bar mask. Italo records: 8.72/bar, top cell is 8ths. Deck-wide fault (dealt italo 10.5–16/bar). |
| dub #5 | DUB HOLD in name only: 8.75 notes/bar, ghosts 34%, len-1 77%, jumps 3.5/bar, nothing held. Dub/plateau grammar: 2.5–4 notes/bar, lengths 4–10. |
| dub #4 | Same failure, milder: 7.5 notes/bar, ghosts 40%, len-1 63%. |
| after #3 | Octave-disco content in AFTER THE KICK: octave 42%, jumps 5.25/bar, onsets not after-kick (grid 48.5%). #10 same trait (35% / 3.25). |
| one #2 | ONE-NOTE PUMP pumping octaves: octave 50%, root 37.5%, jumps 2.0/bar vs modern main-bar 0.05. |
| offbeat #11 | Almost pure octaves (68.8%) — the v1.588 all-`o` line. Garage records pump the root (root 44%, octave 3%). |
| bounce #3 / #1 | 12.0 notes/bar, jumps 3.0/bar / octave 41%, jumps 4.25/bar — vs garage main bars 6.0/bar, jumps 0.0. No main-bar witness for the bounce deck's octave habit. |
| chic #6 / #8 | Scatter cards: grid 64% / 54%, inner-16ths 36% / 46%, jumps 2.0–2.5/bar in the default deck. |
| moog #0 / #6 / #7 | 2-bar sequence loops with root a minority (17–19%) and no bar-4 resolution; cosmic records: root 63%. |
| evolve #2 | Octave jumps 2.5/bar inside a held/sliding EVOLVING card; evolve #3 is 25% ghosts. |

Replacement lines for the worst cards, written in `BASS_LIB` encoding
from the aggregate grammar only (no track copied), with decoded
before/after metrics, are in `BASS-ANALYSIS.md` ("Replacement /
improved lines").

### Proposed priority batch (one grouped push, when Wim says go)

1. funk #2 replacement — worst wrong-world card in the flagship deck.
2. italo #0 replacement + italo density ceiling in `parseBass`
   (thin non-accent inner 16ths toward ~9/bar) — deck is 1.2–1.8×
   its world.
3. one #2 replacement (name-promise card).
4. dub #5 + dub #4 replacements (name-promise deck).
5. after #3 replacement (#10 to `BASS_SKIP` or same fix).
6. bounce #3 + bounce #1 replacements (house octave habit).
7. offbeat #11 replacement (all-octave line).
8. chic #6 replacement (scatter card in the default deck).
9. Dealer (systemic): world-gated bass style weights in `wst()` +
   internal bar-end approaches (append/replace step-14/15 note with
   `<0`/`^0` at ~0.45 probability when the next bar's root changes;
   skip bars that already walk). Cards alone cannot fix style-blind
   dealing.
10. moog #0 replacement — stretch the sequence cycle to 4 bars with
    a bar-4 walk into the loop point.

Also from the analysis, as dealer/generator notes: lengthen the live
styles' written default (chic/funk len-1 share ~75% → ~45% via
legato-default or len-2-on-beats); a soft octave budget in bass fit
scoring (penalise cards exceeding the dealt world's main-bar jump
rate by >1.5/bar). Explicitly **not** proposed: a bar-4 walkup
system — records put runs before *root changes* (only 13–35% land
in bar 4), and Dasco cards already differentiate bar 4.

Verify after implementing with RENDER 50 LOOPS: expected render
octave jumps 1.38 → ~0.6–0.8/bar, bass notes/bar ~6.0 unchanged.
Guardrail: italo grooves must *keep* ~4+ jumps/bar — if the batch
flattens italo too, it overshot.
