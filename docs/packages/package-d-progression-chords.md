# Package D — Progression steering + chords-layer alignment (owner: Claude)

Steers Dasco's progression dealing and its keys/chank playing
toward what the records actually do, measured on a 271-file disco
MIDI corpus and backed by the published literature. Build package
in four batches; stops before pushing (see `INDEX.md` for the
publisher discipline). Wim's decision, 2026-12-14: "Use this
research to steer our progressions" — and the chords-layer half
comes from the stabs/patterns comparison he ordered the same day.

**Everything Claude needs is in this file.** The corpus, the
measurement code, and the harmony phase 2 worktree live outside
the repo and do not exist on Claude's side; their evidence is
condensed here in full. Do not go looking for them, and do not
re-derive the corpus numbers — re-measure *Dasco* against the
targets stated here.

## Outcome

1. The progression dealer deals the corpus's grammar: the
   2-chord oscillation and the vamp are the centre of the deal,
   per world; chords hold at the records' rates; the 4-chord
   journey becomes the minority flavour it is on the records.
2. Harmony phase 2 (chords 19–21 + three cards + the shuttle
   revert) is **re-judged against the corpus distribution** —
   not against the distinct-progressions count it originally
   failed on — and then landed or formally rejected with the
   numbers.
3. The keys part comps like the records: single notes exist
   (above all in the arp worlds), the bar gets anchored, and
   keys density rises toward the records' split of the comping
   work — chank density untouched.
4. Keys gate length varies like a played part instead of one
   fixed value; chank voicings get smaller and lower toward the
   records' guitar; chank can actually ring.
5. Song mode gains the records' real journey device: one
   contrasting section progression, shaped like the records
   shape it — designed and built last, in packs/song mode.

Explicitly **not** outcomes: 8-slot progression cards, a
progression-length control, longer cards inside the groove. The
evidence below says no to all three, twice (corpus + literature).

---

## Evidence 1 — progression periods in the corpus (271 songs)

Method (so the targets are readable): bar roots =
duration-weighted bass pitch class per bar (fallback: lowest
note's pc); each song's dominant repeating unit found by sliding
16-bar windows and taking the modal window class at ≥40%
coverage. A stricter whole-song detector (one literal loop over
≥75% of the song) classifies 41% — the window method's 52% is
the headline, 41% the floor. All 271 files were readable; root
periods are the solid layer, chord *qualities* are weaker
evidence in the sparse-part worlds (jack/garage/plateau) and no
target below rests on qualities alone.

**The repeating unit, per song:**

| Dominant unit | % of 271 | % of classified |
|---|---|---|
| One-chord vamp | 10.7% | 20.6% |
| Loop ≤ 2 bars | 16.2% | 31.2% |
| Loop of 4 bars | 16.2% | 31.2% |
| Loop of 8 bars | 8.9% | 17.0% |
| Loop of 16 bars | 0% | 0% |
| No single dominant loop (sectioned) | 48.0% | — |

**Chords inside the unit** (141 classified songs): 1 chord
20.6%, **2 chords 38.3%**, 3 chords 17.7%, 4 chords 14.2%,
5–6 chords 4.3%. The 2-chord oscillation is the corpus's
favourite progression. **The exact Dasco card shape — 4 chords
over 4 bars — is the dominant unit of just 14 songs (5%).** Of
the 44 four-bar units, 9 are 2-chord, 20 are 3-chord, 14 are
4-chord.

**The 8-bar units are not 8 chords:** where readable they run
2–6 chords (4 chords ×6 songs, 3 ×4, 5 ×3, 6 ×3, 2 ×1) — a 3–5
chord journey at half speed, chords held 2 bars. An "8-slot
card" would misrepresent the shape; the record shape is a
short card at 2 bars per chord, or two chained sections.

**Bars per chord** (20,571 spans pooled): 1 bar **77.6%**,
2 bars **15.8%**, 3 bars 2.6%, 4 bars 1.8%, 5+ 2.2%. **34.7%
of all bars are a chord held over from the previous bar**; the
median song's average span is 1.42 bars; inside dominant
sections alone, 81% of spans are 1 bar. (44% of bars contain a
root change at the half-bar — passing movement; treat as an
upper bound, it over-reads bass figuration.)

**Dasco today, against this:** every VIBES card is 4 slots;
1 bar per chord by default (matches the corpus centre); 2 bars
per chord dealt more in house worlds (matches the records'
minority practice). What Dasco cannot currently say: a 1- or
2-chord unit as the *centre* of the deal (its cards pad to 4
slots and the dealer treats the journey shapes as normal), and
the sectioned 48% (Evidence 2).

## Evidence 2 — the two wings (same corpus, same bar roots)

Summach's split, counted: does one progression govern the whole
song (**Chic-type** — contrast by arrangement only), or does a
contrasting section carry a genuinely different progression
(**Bee Gees-type**)?

| Wing | Songs | % |
|---|---|---|
| One-progression (Chic-type) | 76 | **28.0%** |
| Sectioned-contrast (Bee Gees-type) | 195 | **72.0%** |
| — strong (new roots enter) | 125 | 46.1% |
| — weak (same roots reordered/extended, or one new root) | 70 | 25.8% |

Borderline band: 67 songs (24.7%) sit near a decision edge;
moving the substantiality threshold 10%→15% moves the
one-progression share only 27.7%→30.3% — read the split as
**28/72 ± a few points**, uncertainty concentrated in "how big
must a break be to count". Spot checks land where the
literature puts them (Good Times: one unit, `E A`, 168/168
bars; Tragedy: strong contrast). Caveat built into the number:
arrangement-only sectioning leaves no trace in bar roots, so
28% is the *floor* of the Chic wing, not its size.

**Anatomy of the contrast (the part the steering uses):**

- Even in contrast songs, the home unit governs a **median
  56%** of the song (91% in one-progression songs). There is
  no "many equal progressions" class.
- The typical contrast is **one break**: median share **28%**
  of the song, median 2 blocks, first block a median 17% in;
  47% break-like (prechorus-shaped), 53% co-equal/alternating.
- The decisive contrasting unit is most often itself a
  **2-chord shuttle** (98 of 195), then a 3-chord cycle (39) —
  the break is usually another small loop, not a long journey.
- Of songs that *do* have a dominant loop, 59.6% still carry
  a substantial contrasting section somewhere. Loop and break
  coexist; "has a dominant loop" never meant "one progression
  all the way through".

**Per world** (one-progression share): garage **62%**,
italo 53%, rink 32%, plateau 33%, jack 33%, munich 29%,
classic 28%, sunset 21%, modern 19%, philly 18%, cosmic 18%,
paris 17%. Grouped: **core disco** (classic/philly/rink/
paris/munich/italo/cosmic, n=180) = 27% one-progression, **73%
carry a real contrasting section** (46% of all core-disco
songs with new roots in it), and disco's contrast is more
often co-equal than a mere break (71 vs 60 songs).
**House-side** (garage/modern/plateau/jack, n=49) = 37%
one-progression, breaks more often small (17 of 31 contrast
songs break-like). Small-n warnings: jack's corpus files are
UK acid/rave, plateau has 6 files; garage (n=16, vocal
garage/disco-house) is the solid house data point and the
most Chic-like world in the corpus.

**The steering sentence (from the measurement itself):**
oscillation is a *home-unit* decision and should be strong
everywhere — the home progression governs in both wings and
the 2-chord shuttle is the favourite unit at every level.
Sectional contrast is a *form* decision: wanted often in
disco (~a quarter of the form, one break, usually itself a
small loop), sometimes in house — where the vamp should ride
whole songs at the corpus rate and arrangement contrast comes
before harmonic contrast.

## Evidence 3 — the published literature (read 2026-12-14)

The corpus findings are **more typical of house than of pop**,
and the distinction matters for Batch 1's gate:

- **Faraldo, Herrera & Jordà (2017), "The House Harmonic
  Filler"** — the strongest single corroboration. House's
  basic unit is the loop, normally **2 or 4 bars**, "with a
  tendency to have a **single chord per measure**"; the system
  "operates with **two-bar shuttles and four-bar loops**"; and
  on 8 bars, verbatim: *"8-bar loops are less frequent, and in
  most cases, they result from a repetition of a 4-bar pattern
  with a small variation toward the end of the second half."*
  House loops form units "without cadential points"; deep
  house chords are extended (soul/R&B/jazz borrowings), and
  the Dorian **i7–IV9** is the house loop par excellence.
- **Spicer (2017)** — Chic's "Good Times" is set entirely over
  a repeating minor i–IV; many late-70s funk/disco tracks are
  "built squarely on **Dorian loops and shuttles**." Open Music
  Theory calls the Dorian shuttle "especially pervasive" in
  funk/disco. Tagg's name for the 2-chord device is the
  **chord shuttle**; Malawey's pair is **stasis** (1 harmony)
  vs **oscillation** (2+).
- **de Clercq (2017)** — pop/rock chord durations: **mode 1.00
  bar, median 1.23 bars** (tonic median 1.59, non-tonic 1.00).
  The corpus's 78/16 one-bar/two-bar split sits exactly on
  this. (His ~2-second ideal chord duration ≈ 1 bar at dance
  tempos — the two ideals coincide here.)
- **Pop is the reference, not the model.** Pop's canonical
  loop has **four chords** (Nobile 2015: the most common loop
  type contains four equally spaced chords; Doll 2017's
  schemas are 2–4 chords; Richards 2017 counted the Axis
  I–V–vi–IV family across 2,715 Billboard Year-End songs).
  Pop is heavily loop-based and getting more so (Chander &
  Quinn 2023: 53.7% of chords in the McGill Billboard corpus,
  70.5% in a 2002–2021 corpus, sit in looping passages) — but
  its centre is the 4-chord cycle, where disco/house's centre
  is the shuttle. **Consequence: "distinct progressions per
  50 deals" is a pop value. It must not gate disco/house
  steering** — that is the metric harmony phase 2 failed on.
- **House form** (Garcia 2005, on Butler): long-range shape
  is **accumulative** — layering, adding/subtracting loops,
  filter, breakdown over the *same* loop ("ever-changing
  same"). Disco house inherits harmony from its sample
  (typically a 2–4 bar lift, preferentially the source's vamp
  passages), which biases it further toward the short-loop
  end. This is the literature behind Batch 4's house rule:
  arrangement contrast first, harmonic contrast second.
- **No disco-specific corpus exists in the literature** —
  disco harmony there is close analysis, not counting. The
  271-file measurement condensed above is, as far as the
  research found, the first disco-specific count of its kind.
  Treat its numbers as the primary source for this package.

Definitional caution when comparing: the literature counts
loop length in chords (pop) or bars (house) inconsistently,
and "most common" sometimes means most *schematic* across
songs rather than largest share of cycles. The targets in
this package are all stated in the corpus measurement's own
terms (dominant unit per song; spans pooled) — measure Dasco
in those same terms.

## Evidence 4 — chord stabs & comping patterns (corpus vs Dasco)

Same-ruler study, measured 2026-12-14. Corpus side: 251/271
files readable (219 with keys, 191 with guitar; parts by GM
program/track name, ≥20 notes; the 20 rejects had no
identifiable keys/guitar part). Dasco side: 50 pinned REVIEW
grooves (seed 987654321) dealt and planned through the app's
own path on the v1.821 tree, 8 bars each; Node and Chromium
harnesses agree (keys plans identical, chank within 2 groups
in 2,372), so the figures are harness-independent. Onset
group = same part, onsets within 0.06 beats; classes both
sides: **stab** = ≥2 notes, median duration <1 beat ·
**sustained** = median ≥1 beat · **single** = everything else
(mostly 1-note groups). Bars counted over each part's active
span. Duration caveat, stated once and applying throughout:
corpus durations are MIDI note-offs (pedal/release inflate
them), Dasco durations are sequencer gates (the envelope
rings past the gate) — duration gaps below are
*distribution-shape* differences (one fixed value vs a
spread, an empty band), not claims about perceived length.

**Keys — the gaps:**

| Measure | Corpus | Dasco |
|---|---|---|
| Single-note groups (% of groups) | **35.9%** | **2.8%** |
| — in arp worlds (munich/italo/cosmic) | 54–70% | 0–10% every pack |
| — in stab worlds (paris/philly/rink) | 26–34% | — |
| Bars with a hit on step 0 | **62.2%** | **13.9%** |
| Groups on the quarter grid (0/4/8/12) | 41.7% | 23.7% |
| Groups on odd 16ths | 25.1% | **52.1%** |
| Density, median groups/bar | **4.0** | **2.0** |
| Groups at 0.5–1 beat duration | **18.6%** | **2.2%** |
| Median note length | spread | **exactly 0.25 beats, every dealt sound** |

Dasco's keys live on the odd 16ths, peaking at steps 7 and 15
(the push before beats 3 and 1); the records' keys plant on
the downbeat and the quarter grid with a second layer on the
offbeat 8ths. **Total comping density matches** — corpus
keys+guitar median ≈7 groups/bar, Dasco keys+chank ≈8 — the
records split the work toward keys, Dasco toward chank.
Agreements: keys register (corpus median 63, Dasco 62),
stab-first character on both sides.

**The flagged hypothesis (unverified — Batch 2 step 0):**
the 1-bar figure library itself (`KEYS_LIB`, 24 patterns) is
written closer to the records than the deal plays — median 4
hits, step 0 occupied in 42% of patterns, offbeat-8th steps
2/10 at 50%/71%. What the 50 grooves played (median 2
hits/bar, step 0 in 13.9%) comes out of the dealt
card-pattern/generator path. Suspect, named in the study and
not measured: the sequencer's lead-avoidance (keys/chank hits
suppressed under lead hits) thins and shifts what survives.
The played numbers are the user-facing truth either way; the
hypothesis decides *where* the fix goes, which is why it is
verified before any fix is written.

**Chank — the gaps:**

| Measure | Corpus guitar | Dasco chank |
|---|---|---|
| Density, median groups/bar | 6.0 | **6.0 — agreed** |
| 1-note groups | 48.4% | 18.4% |
| 3-note groups | 20.6% | **39.3%** |
| Register, median pitch (chord hits) | 62 | **68** |
| Sustained groups (≥1 beat) | 5.0% | **0.0%** |
| Groups at 0.5–1 beat | 10.3% | 0% (100% of medians <0.5) |

Dasco's own families show the intent split — POP cards'
median note ≈0.135 beats (muted), RING cards ≈0.37–0.40 —
but even the ringing cards stop under half a beat. Short-hit
dominance overall agrees (chank+stab ≈82–84% of groups both
sides): the difference is the missing tail, not the centre.
Register: Dasco chank sits ~6 semitones (a fourth) higher in
every pack (66–69) while corpus worlds sit at 57–66 — the
same "written high" fact Package A's TAB evidence found from
the printed side (chank written at MIDI 61–80, median ~E5).

**Design constant, not a defect:** Dasco's bars 5–8 repeat
bars 1–4 at 0.79–0.80 (bar-rhythm match at p=4) vs the
records' 0.44–0.46 — the 4-bar pattern rule in numbers.
Within-cycle variation (p=1/p=2) already matches. Nothing in
this package asks that to change.

---

## Batch 1 — Progression steering (dealer only)

No new cards, no new chords, no UI. Three moves:

**1a. vibePick weights → per-world corpus cycle mix.** Today
the dealer treats the 4-slot journey shapes as the normal
centre. Re-weight so the *dealt* mix per world approaches the
corpus mix measured the same way (dominant unit per groove):
pooled targets — 2-chord units toward **38%** of dealt
cycles, vamps toward **21%**, 3-chord toward 18%, 4-chord
down toward **14%** — bent per world by Evidence 2's table
(garage deals vamp/oscillation hardest at 62%
one-progression; italo 53%; the contrast-heavy worlds —
philly 18%, paris 17%, cosmic 18% one-progression — still
deal an oscillation *home*, because Batch 4 owns their
contrast). The cards already exist in the right shapes
(oscillations written as 4 slots, e.g. [0,2,0,2]; the vamp
[0,0,0,0]); this is weighting, not authoring. Wim's rule
applies: a general dealer rule, no card hand-edited or
skip-listed into the target.

**1b. Harmonic-rhythm hold rates per world.** Make the
2-bars-per-chord behaviour a dealt rate set from the corpus
split — pooled: **~78% of spans 1 bar / ~16% 2 bars** (34.7%
of bars are hold-continuations), per world where the corpus
supports a split — replacing the current vague house-world
tendency. de Clercq's mode-1.00/median-1.23 bars is the
cross-check that this is not a disco-only quirk.

**1c. Harmony phase 2 — re-judged, then landed or rejected.**
The change set (built 2026-12-13 on a v1.765-era base in a
worktree that does not exist on Claude's side — rebuild it
from this description, on the then-current head):

- Append chords **19 = ♭VI7**, **20 = V7♭9**, **21 = III9**
  (append-only; never renumber — saved slots are indices,
  and CH[14] stays the passing-chord scratch slot).
- Cards: **SLIDE HOME** (the ♭VI7 slide; Philly/Live/Boogie
  worlds), **HARMONIC TURN** (V7♭9; Italo/Cosmic/
  harmonic-minor), **PULL TO SIX** (III9). Wim's decisions
  from the spec: the shuttle revert rides in the same batch,
  and **V7♭9 is available in house-minor from the start**.
- **Shuttle weighting ×1.25 → ×1.0** in the same batch.
- Five TODAY items appended fresh at build time (the old
  worktree's queue numbering is stale; append-only ids on
  the current queue).

State at handover: the implementation was completed and its
covering tests passed (`harmony_phase2_pulls`,
`today_listening_sheet`, `today_ratings_migration` — one
real defect found and fixed on the way: a TODAY item whose
rich side had collapsed to plain-vs-plain after the shuttle
revert shifted its seed's deal). The batch was **not
pushed**: its RENDER 50 gate failed on the purpose metrics —
distinct progressions 31 (baseline) vs 23 (after, run 2)
against a ≥26 bar, unstable across runs; same-root share
20.5% in the second after-run; **PULL TO SIX dealt 0/50 in
both mixed-pack renders**, while a 4,000-draw in-world
simulation dealt it at 2.8–3.6% — the mixed-render zero is
consistent with an instrument that cannot see the card, not
proof the card never deals. Safety gates (clash, hook rub,
worst groove) passed both after-runs.

**The re-judgment (Wim approved this protocol 2026-12-13;
Evidence 3 is why the old gate is void):**

- The distinct-progressions count is **not a gate anymore**.
  It is a pop value; the corpus centre for these genres is
  the shuttle, and a steering batch that *succeeds* may
  legitimately lower it.
- Per-world renders instead of mixed-pack: ≥100 in-world
  grooves per new card; pass bar = the card deals **≥2 per
  50 in-world**. PULL TO SIX is judged in its own worlds or
  not at all.
- Purpose metrics pooled across runs with the spread shown:
  the dealt cycle mix per world against Evidence 1/2's
  targets (this is also 1a's acceptance), hold-continuation
  share toward ~35% of bars.
- Safety gates unchanged and still hard: clash / hook rub /
  worst groove not up vs the pre-change baseline.
- Then: **land it, or formally reject it in HANDOFF with the
  numbers.** "Approved in principle" is not a resting state
  (roadmap Phase 5's exit rule).

**Guardrails for Batch 1:** dealer changes affect new deals;
saved grooves keep their sound — anything found to change
existing playback goes behind a flag with the old behaviour
reachable and a TODAY item, per the standing pattern
(PERF_OLD / TURN_OLD). The still-unrated `chords-*` TODAY
items from the v1.736/737 palette upgrade are Wim's ears,
not Claude's to force or retire.

**Acceptance (Batch 1):** (i) dealt-mix measurement per
world, before/after, in the corpus's own terms, moved
toward the targets above — reported as a table, not a vibe;
(ii) hold-continuation share of dealt bars toward ~35%
pooled; (iii) harmony-2 verdict executed under the
re-judgment protocol and recorded either way; (iv) RENDER 50
safety numbers in the commit message per repo custom;
(v) TODAY items for the steering change itself (old vs new
deal on matched seeds) appended in the same commit.

## Batch 2 — Keys alignment (verify first, then fix)

**Step 0 is the verification, and it is not optional.**
Measure KEYS_LIB *as written* vs the dealt card patterns
*as dealt* vs the plans *as played* (the stabs study's three
layers), and find where hits and step-0 anchors are lost:
library → deal → sequencer. The lead-avoidance hypothesis is
the named suspect, not the verdict. **The fix follows the
finding.** If the thinning is the sequencer suppressing keys
under the lead, the fix is in the suppression rule (what it
may thin, and what it must never thin — the bar anchor); if
it is the dealt patterns, the fix is there. Report the
finding in HANDOFF either way; a fix written against the
unverified hypothesis is how this package fails.

Then, in the order the gaps ranked:

**2a. Single-note comping.** Keys gain a one-note comping
grammar: size-1 groups from **2.8% toward the corpus bands —
26–34% in the stab worlds, 54–70% in the arp worlds
(munich/italo/cosmic first**, where the records are most
extreme and Dasco is at 0–10%). Whether this is new figure
content, a generator mode in the arp worlds, or voicing
thinning of existing figures follows from step 0's finding
and the library's existing shapes — general rules per
world, not per-card curation.

**2b. Anchor the bar.** Step-0 bars from **13.9% toward the
corpus's 62.2%**, quarter-grid group share from 23.7%
toward 41.7% — without flattening the push character
entirely: the records also run an offbeat-8th layer
(33.1%), and Dasco's steps 7/15 pushes are a flavour, just
currently the whole meal (odd-16th share 52.1% vs 25.1%).

**2c. Density rebalance.** Keys median groups/bar **2.0 →
toward 4.0**; chank stays at its measured 6.0 (see Batch 3's
guardrail — the split moves, the total barely does, and
chank density is not a knob in this package).

**Guardrails for Batch 2:** anything that changes how saved
grooves play back (a sequencer suppression change does)
ships behind a flag with TODAY A/B items in the same
commit, old behaviour reachable until rated. Keys register
is *not* in this batch — it already matches (62 vs 63).

**Acceptance (Batch 2):** (i) the step-0 finding written
down with numbers at each layer; (ii) the stabs protocol
re-run on the built tree (50 pinned REVIEW grooves, same
seed, same group classes): size-1 share, step-0 share,
quarter-grid share and keys density moved toward the
targets above, per world where the sample supports it;
(iii) covering tests green; (iv) TODAY items for the
single-note comping in at least one arp world and one stab
world — the distributions say the records do it, Wim's ears
say whether Dasco should.

## Batch 3 — Chords sound shape (gate, voicing, ring)

**3a. Keys gate-length variation.** Kill the fixed gate:
today every dealt keys sound's median note is **exactly
0.25 beats**. Duration should follow the figure and the
sound, producing a spread with a real **0.5–1 beat band —
from 2.2% of groups toward the corpus's 18.6%** — while the
short stab centre stays (the corpus is 39.1% under 0.25
beats; this is a missing band, not a lengthening pass).
Read Evidence 4's duration caveat before writing the
acceptance numbers: the target is the *shape* (a spread
with a populated mid band), not "notes sound longer".

**3b. Chank voicings smaller and lower.** Size-3 groups
from **39.3% toward ~21%**, size-1 from 18.4% toward
~48%, register median from **68 toward ~62** — voicing
size and register only. This is the played-side twin of
Package A's register question (same written-high fact, two
surfaces); see the interplay note below.

**3c. Chank RING that rings.** Sustained groups from
**0.0% toward the corpus's ~5% at ≥1 beat**, plus a 0.5–1
beat band (corpus 10.3%) — today's RING cards top out at
~0.4 beats, so the family's own name overpromises. Ring
stays the exception it is on the records (~1 group in 20),
not a new default.

**Guardrails for Batch 3:** **chank density is settled —
median 6 groups/bar on both sides; do not thin it, do not
"fix" it** (Wim's standing rule: the chank track is dense
muted chopping by purpose; balance and voicing are the
knobs, never density). All three items change how existing
grooves sound, so all three ship behind flags with TODAY
items in the same commit, old behaviour reachable until
rated. Voicing changes must not break the settled rule
that chord stabs remain stabs (no smearing the chank into
held pads — 3c's tail is ~5%, not a texture change).

**Interplay with Package A (flag, don't merge silently):**
Package A's register memo measures the shipped guitar
parts and recommends leave / revoice / middle; its
acceptance freezes the part's pitches under that package.
Batch 3b changes dealt chank voicings — if 3b lands first,
the memo measures the *new* state; if the memo lands first
and recommends against revoicing, 3b's register half needs
Wim's word again before it ships. Sequence them in
HANDOFF; the stabs numbers above are the shared evidence
either way.

**Acceptance (Batch 3):** the stabs protocol re-run:
keys duration distribution shows a populated 0.5–1 band
(≥10% of groups as the first bar, toward 18.6%); chank
size-3 share and register median moved toward the corpus
values with density unchanged at 6.0 (a density move fails
the batch, in either direction); sustained chank groups
present at 2–5%; TODAY items per sub-batch; RENDER 50
numbers per repo custom.

## Batch 4 — Section contrast (Phase 4; design + build, last)

The largest batch, and the only one that is a feature. The
records' journey device, built where the records put it:
**in packs and song mode, as a section event — not inside
the groove.**

- **Shape:** one contrasting section progression alongside
  the home progression — median **~28% of the form**, one
  break (median 2 blocks, first block early), and the
  contrasting unit is itself usually a **small loop**
  (2-chord shuttle most often, then 3-chord). Design the
  contrast as *another card-shaped unit with a form slot*,
  not as a long progression and not as extra chord variety
  inside the 4 bars.
- **Per world:** disco worlds carry the real thing — 73%
  of core-disco songs have a contrasting section, 46% with
  new roots — break-like and co-equal shapes both wanted.
  House worlds invert: whole-song one-progression at the
  corpus rate (37% house-side, 62% garage), arrangement
  contrast (layers, filter, breakdown — the accumulative
  form) first, the harmonic break as the occasional move.
- **Design first, Wim's verdict on the design before the
  build** — this batch changes what a pack *is*, and it
  shares files with the song-mode coherence work; one
  owner, flagged in HANDOFF before starting.

**Acceptance (Batch 4):** measured share of dealt
songs/packs carrying a contrasting section, per world,
toward the corpus rates (disco ~73% of songs, contrast
≈25–30% of the form when present; house markedly lower);
the home progression's governance not diluted (home unit
still the majority of the form — corpus median 56% in
contrast songs); TODAY items on the contrast itself; the
design note and its verdict recorded in HANDOFF.

## Global guardrails (all batches)

- **Patterns stay 4 bars.** No 8-slot progression cards, no
  progression-length UI — the corpus's 8-bar units are
  3–5 chords with holds, and Faraldo's are a 4-bar pattern
  plus an ending variation; both shapes already fit the
  4-bar rule (a short card at 2 bars per chord, or Batch
  4's chained section).
- **Never renumber or remove library entries**; append-only
  (chords from 22 when Batch 1c lands 19–21; TODAY ids
  append-only). Use the `*_SKIP` lists for dealing
  exclusions.
- **Saved grooves keep their sound.** Dealer/weight changes
  (Batch 1) are new-deals-only by construction — verify and
  say so. Playback-path changes (Batches 2–3, and 1c if the
  shuttle weight touches saved deals) ship behind flags
  with the old behaviour reachable and TODAY A/B items in
  the same commit.
- **General rules over curated cards** (Wim): fix classes
  of defect with dealer/generator/sequencer rules; no card
  gets hand-edited or skip-listed to hit a distribution
  target.
- **Musical changes carry TODAY items in the same commit**
  and RENDER 50 before/after numbers in the commit message,
  per CLAUDE.md. Covering tests before reporting ready;
  update tests in the same tree when behaviour changes on
  purpose.
- **Chank density is settled** — it appears in this package
  only as a guardrail, never as a target.
- One batch at a time, in order 1 → 2 → 3 → 4; each batch
  reports its measured before/after before the next starts.

## Explicitly out of scope

- **The remaining palette colour gaps** — bII maj9, #iv9,
  III/VI minor, i6, vii°7 (the 2026-12-12 chord-palette
  deep dive's missing list, minus what Batch 1c lands).
  Colour questions for a later pass; nothing in this
  package's targets needs them, and Batch 1c must not grow
  into a palette batch.
- The 4-bar loop literalness (p=4 match 0.80 vs 0.44) — a
  design constant, named in Evidence 4, not a defect.
- Keys register (already matched) and chank density
  (settled) — see above.
- Package A's register memo itself — Batch 3b is the
  played-side change; the memo is Package A's deliverable,
  sequenced per the interplay note, not duplicated here.

## Acceptance (package level)

1. Batch 1: dealt cycle mix + hold rates measured
   before/after per world against Evidence 1/2's targets;
   harmony phase 2 landed or formally rejected under the
   re-judgment protocol, verdict recorded in HANDOFF.
2. Batch 2: the thinning finding measured and written
   down *before* its fix; stabs protocol re-run shows
   single-note comping, step-0 anchoring and keys density
   moved toward the corpus bands, chank density unmoved.
3. Batch 3: keys duration spread with a populated 0.5–1
   beat band; chank voicings smaller and lower with
   density at 6.0; RING sustaining ≥1 beat at 2–5% of
   groups; flags + TODAY items on all three.
4. Batch 4: design approved by Wim before build; dealt
   section-contrast rates per world measured against
   Evidence 2; home-unit governance intact.
5. Every batch: covering tests green, RENDER 50 numbers
   in the commit message, HANDOFF + the relevant
   `docs/todo/` list updated in the same push, and the
   measured tables (not summaries of them) in the batch
   report.
