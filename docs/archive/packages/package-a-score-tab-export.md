# Package A — Score + TAB export (owner: Claude)

Extends Claude's existing score-export queue item with this
morning's evidence and Wim's asks. Build package; stops before
pushing (see `INDEX.md` for the publisher discipline).

## Status — CLOSED 2026-12-16 (v1.870 base)

All three work items are settled; nothing in this package is
still owed:

1. **PDF notation: DECIDED AGAINST by Wim (2026-12-16: "Nah just
   use the MusicXML, no PDF notation").** The lead sheet stays
   MusicXML-only — that is a decision, not an omission. The
   engraving-route question below (Verovio vs hand-rolled staff
   renderer vs MusicXML-only) is closed by his word; the size
   evidence (a Verovio-class engine ≈ +7 MB in an offline app
   whose whole pitch is ~4 MB) stands as the supporting reason.
   The MusicXML lead sheet (hook + bass staves, chord symbols,
   section marks, tempo, key) ships in every pack that holds a
   hook or a bass line, and its content is pinned at pitch level
   by the `export_lead_sheet` test.
2. **The per-instrument assessment is written** — see "The
   per-instrument assessment (2026-12-16)" below. It records
   what each part actually gets in the pack today (score / TAB /
   MIDI / stem / neither) and why; the export already matches
   it, so no code changed. The real gaps it names (a full parts
   score; lyrics on the lead sheet) are listed there as gaps,
   deliberately not built.
3. **The chank register question is SETTLED.** It was measured
   against the reference corpus (Dasco's chank chord hits at
   median MIDI 68 vs the records' comping guitar at 63 — a
   5-semitone gap in every well-sampled world) and the voicing
   band moved down 5 semitones in `gtrFrag` (42-voices.js,
   Package D batch 4, register half only: top-note window
   66–75 → 61–70, centre 71 → 66; chord sizes unchanged). Wim
   heard it and kept it; shipped v1.832. The TABs print the
   pitches the part now plays, so the lower register is what a
   guitarist reads. The "measure and recommend" work item below
   is superseded by this — do not re-open it.

## Outcome

The export pack's printed-music story is complete and a guitarist
can read it without complaint:

1. ~~A **PDF lead sheet** in the pack~~ — closed by Wim's
   decision above: the MusicXML lead sheet is the pack's
   notation document.
2. An honest **per-instrument assessment**: which parts get a
   score, which get TAB, which get neither — Wim's own caveat,
   from the editor lane 2026-12-14: "maybe PDF export is hard
   since you need different things for different instruments."
   He is right; the package answers it per part instead of
   pretending one document serves everyone. Written below.
3. The **chank register question answered with evidence** —
   measured, moved down 5 semitones, ear-kept (see Status).

## What already ships (v1.820, a213c24)

- **TABs** — shipped v1.781. `58b-tabs.js` (`makeTabs`, called from
  `58-backup.js`): every DAW export pack carries `tabs.pdf` +
  `tabs.txt` with the bass and guitar parts as tablature, from the
  recorded `MREC` notes. Covering test `export_tabs`. Tab fonts are
  embedded via `58c-tabfonts.js`. The PDF writer is hand-rolled in
  the same file (real PDFs, embedded fonts, app colours).
- **Lead sheet as MusicXML** — shipped v1.795. `58c-score.js`:
  hook on a melody staff (chords on a piano hook stay chords), bass
  on a bass staff, the sequencer's own chord symbols above every
  change, section names as rehearsal marks, tempo, key signature.
  Spelling is scale-aware (the key/scale is known, so no accidental
  soup — Dasco's structural edge over generic MIDI-to-notation).
  Notes are the recorded ones, snapped to the 16th grid; every
  snapped/cut/dropped note is counted in the stats, never silent.
- **Why no in-app engraving yet:** a Verovio-class library adds
  ~7 MB to an offline app whose whole pitch is ~4 MB and no
  install. That trade — not difficulty — is why v1.795 shipped
  MusicXML-out. The roadmap's original "engraved in-app with
  Verovio" line is superseded by that decision unless this package
  re-opens it with the size measured, not guessed.

## Wim's asks behind this package

- PDF sheet-music exports are on the todo (editor lane,
  2026-12-14).
- A guitarist friend read a sample Dasco TAB PDF, could read it
  fine, but said **"the frets seem a bit high."** Wim asked whether
  something is off in how fret numbers are chosen. The check below
  is the answer. Its two fixes were pulled out of this package by
  Wim (2026-12-14) and applied in Knipoog's editor lane instead —
  see the "already done elsewhere" note in the evidence section;
  they are not Claude's work.

## The TAB evidence (measured 2026-12-14, condensed in full)

Method: an instrumented replica of the shipped fingering logic was
run on the two sample grooves that exist as PDFs (Modern, Philly);
it reproduces the shipped staffs **exactly**, so these numbers are
what the PDFs print.

**The rule as implemented** (`58b-tabs.js`, `tabPickSingle` /
`tabPickChord`). Strings high→low: guitar E A D G B e = open MIDI
40/45/50/55/59/64; bass E A D G = 28/33/38/43. Max fret 17.

- Single notes: `cost = |anchor − prev_pos| · 2 + fret · 0.35`.
  `prev_pos` (the hand's position) starts at 4, is carried across
  all bars, and is never reset. Moving the hand costs 2.0/fret;
  playing high costs only 0.35/fret — staying put is worth ~5.7×
  more than staying low.
- Chords: simultaneous notes on distinct strings, pitch order,
  span ≤ 5; `cost = span · 6 + |pos − prev_pos| · 2 + pos · 0.3 +
  shifts · 10`. Three passes: literal pitches → individual notes
  may drop an octave ("shifts") → drop middle voices. In the shift
  pass a shifted note costs 10 while a fret of height costs 0.3.

**Printed frets** (ringing notes; muted chops print `x`):

| part | n | min | median | max | > fret 12 | > fret 15 |
|---|---|---|---|---|---|---|
| Modern guitar | 136 | 14 | **15** | 17 | **100%** | 49% |
| Modern bass | 60 | 0 | 2 | 9 | 0% | 0% |
| Philly guitar | 87 | 9 | **14** | 17 | 77% | 16% |
| Philly bass | 44 | 8 | **16** | 16 | 77% | 55% |

**The pitches themselves:** Modern guitar MIDI 64–79, median 76
(E5); Philly guitar 61–80, median 76. Philly bass 37–59, median
54; Modern bass 32–50, median 40.

**How much of the height is forced?** For every chord group, the
lowest legal mean-fret assignment under the generator's own
physical rules (distinct strings, pitch order, span ≤ 5, frets
0–17, literal pitches) was computed: Modern 85/85 groups and
Philly 28/28 literal groups already sit **at** that floor (mean
difference 0.0). Relaxing the span cap 5 → 7 lowers the floor for
zero groups. Example (Modern bar 1): `{72, 76, 79}` → G17/B17/e15 —
pitch 79 fits only at e15 (B string would be fret 20), which forces
the rest. 174 of Modern's guitar notes have an individual lower
home that is not jointly playable with their chord.

**Verdict, split by cause:**

- **Mostly the written pitches.** For literally playable chords the
  generator already prints the lowest position a guitarist could
  physically use. Dasco writes its chank at MIDI 61–80 (median
  E5); close 3–4-note stacks at that height have no low home on a
  6-string. Any pitch-faithful tabber, human included, prints
  Modern at frets 14–17. (This is the register question, below.)
- **Two real rule defects, both bounded** — recorded here as
  evidence; both are already fixed outside this package (see the
  "already done elsewhere" note below):
  1. **Bass stickiness (Philly).** Pitch 59 fits only at G-string
     fret 16, so `prev_pos` jumps to 16 — and the 2.0-vs-0.35
     weighting never lets the hand come home. Pitch 42 prints at
     E-string fret 14; the same pitch is D-string fret 4. Only 32%
     of Philly bass notes sit at their pitch's lowest fret; 68%
     sit ≥5 frets above it. (Modern bass is the counter-example:
     median 2, unaffected.)
  2. **Revoiced chords land high (Philly guitar).** 21 of 49 chord
     groups are unplayable literally and go through the
     octave-shift pass. The same triad `{73, 76, 80}` prints at
     frets 9/9/9 in bar 1 (two shifts, position 9) but at
     A16/B17/e16 from bar 2 on (one shift, position 16.3): shift
     count (×10) and continuity outrank position (×0.3). Only 3 of
     the 21 revoiced groups land at position ≤12. A guitarist
     plays the same box for the same chord all the way through.
- **The octave-shift pass does not push notes up** — shifted notes
  sound an octave *down*. Its cost design is the mechanism behind
  defect 2, not an independent cause. Modern contains zero
  revoiced notes, which rules it out as the main story.

**Already done elsewhere — the two fixes are NOT in this
package's scope.** Wim pulled them out (2026-12-14) and had them
applied in Knipoog's editor lane, in both places the fingering
logic lives — the app (`58b-tabs.js`) and the Python prototype
(`tabgen.py`) outside the repo:

1. Bass height weight 0.35 → 1.4 (`tabPickSingle`). Result,
   verified on the real code (not the simulator): Philly bass
   median fret 16 → 11, share above fret 12: 77% → 43%; Modern
   bass unchanged in character (median 2, max 9 → 7).
2. Chord shift pass ranks position first (`tabPickChord`
   pass 2). Result: Philly guitar median fret 14 → 9, revoiced
   groups above 12: 18 → 0; Modern guitar byte-identical.

App tests `export_tabs` + `export_lead_sheet` green; regenerated
sample PDFs (v7) exist on Knipoog's side. (One known checker
artifact in the prototype — its set-based pairing flags 2 Philly
guitar notes around a chained revoice, 76→64 while 64→52 — is a
checker limit, not a picker defect; the picker's own assignment
proves every note is placed, each literal or exactly one octave
down.) This package's remaining work is the PDF lead sheet, the
per-instrument assessment, and the register memo.

**The guardrail that survives:** the app file and the prototype
implement the same fingering rules. If Claude's work ever changes
those shared rules, the two must stay mirrored — flag any such
change in HANDOFF so they don't drift apart silently.

**What NOT to do:** cap frets lower, or force whole voicings down
an octave in the tab. That falsifies pitches that are genuinely
playable as written — the one thing the current tabs get exactly
right. The tab never silently "corrects" the part (settled in the
prototype spec).

Caveat carried from the check: measured on the two sample grooves
(the only tab outputs that exist as PDFs). Full-song exports use
the identical code path, so the behaviour carries over; exact
percentages will vary by groove.

## The register question (answer with evidence + a recommendation)

**SETTLED — see Status (2026-12-16): measured, moved down 5
semitones, ear-kept, shipped v1.832. What follows is the
original brief, kept as the record of the question.**

The remaining height is the part itself: chank voicings written at
MIDI 61–80, median ~E5 — above where funk guitar boxes usually
live. Claude's work:

- Measure the written register across the **shipped** guitar parts
  (all worlds/packs): distribution of voicing pitches, and how
  much of the library sits at positions whose lowest playable box
  is above fret 12.
- Weigh the options and recommend one:
  (i) **Leave the part** — the synth chank's register is the app's
      voice; the tab is honest; the complaint is then a sound
      observation, not a notation bug.
  (ii) **Revoice the chank lower** in the library/generators —
      an engine/sound change with register-balance consequences
      against strings/keys; if recommended, say what it buys
      (printable boxes, more guitar-like print) and what it risks.
      Building (ii) is Wim's decision and likely Knipoog's lane;
      this package's job is the evidence and the recommendation,
      plus an A/B render if Wim wants ears on it.
  (iii) A middle path (e.g. only the highest voicing shapes move).
- If the corpus comparison is needed for the recommendation, flag
  it in HANDOFF — the reference corpus is not in the repo;
  Knipoog supplies the numbers rather than Claude guessing them.

## The per-instrument assessment (2026-12-16)

The engraving-route question is closed by Wim's decision (see
Status): no PDF notation; the MusicXML lead sheet is the pack's
notation document. What follows is the per-instrument table the
package owed — what each part gets in the DAW pack today, and
why that is the right document for the person who receives it.
Verified against the code: the pack (`exportPack`, 58-backup.js)
carries the mix, one stem WAV per played layer, one MIDI track
per part plus a chord-guide track (`MIDI_PARTS`, 70-sheets.js),
`tabs.pdf`/`tabs.txt` (58b-tabs.js) and
`<name>-leadsheet.musicxml` (58c-score.js).

| Part | Score | TAB | MIDI | Stem | Why |
|---|---|---|---|---|---|
| Hook (lead) | **Yes** — lead sheet, top staff | — | Yes (`hook`) | Yes | The melody is the one part every reader needs as notation: a singer, a horn player, a bandleader all work from this staff. It is also the vocal's melody guide (the vocal package sends the same line as audio). |
| Bass | **Yes** — lead sheet, bass staff | **Yes** | Yes | Yes | Bassists read both. The staff gives the line as music (and sits under the hook the way a funk lead sheet is laid out); the TAB gives position on the neck. |
| Guitar (chank) | — (chord symbols ride on the lead sheet) | **Yes** | Yes (`guitar`) | Yes | Chank is muted 16th chops: engraved, it is a page of x-noteheads that tells a guitarist less than the TAB plus the chord symbols do. A guitarist re-voices synth voicings for the neck anyway — the TAB does exactly that work and counts every revoice, never silently. |
| Keys | — | — | Yes (`chords`) | Yes | Keys parts are voicings, stabs and pads. The exact notes are in the MIDI; the harmony is named by the lead sheet's chord symbols and the MIDI's chord-guide track. A grand staff would re-print the MIDI, not add anything a keyboard player acts on. |
| Strings | — | — | Yes (`strings`) | Yes | Sustained lines and figures. A real string section would be re-arranged from the MIDI by an arranger, not sight-read off a synth part; a strings staff belongs to a full parts score (gap 1 below). |
| Drums | — | — | Yes (GM, ch 9) | Yes | Drum notation is a specialist grid nobody in this workflow reads. Producers and drummers work from the stem and the MIDI grid. |
| Percussion | — | — | Yes (GM, ch 9) | Yes | Same as drums, more so: aux percussion is cued from the audio and the grid, never from a printed part. |
| Vocal | — | — | — (the hook's MIDI, via the vocal package) | — (guide WAV, via the vocal package) | The vocal is not a generated part; it is a human performance still to come. Its document is the 📦 VOCAL PACKAGE: the hook stem as the guide to sing against, LYRICS.txt, the hook MIDI — and the singer reads the melody itself off the lead sheet's top staff. The player's own recorded takes travel as WAV in the backup/SHARE zips, not as notation. |

**Gaps — named, deliberately not built:**

1. **A full parts score** (keys grand staff, strings staff) —
   the roadmap's "second, if the lead sheet proves out". The
   lead sheet + per-part MIDI covers every working case in the
   table; a full score is a new document class, not a fix.
2. **Lyrics on the lead sheet** — the MusicXML carries no lyric
   line. The words live on the vocal pads and in the vocal
   package's LYRICS.txt, so a singer working from the DAW pack
   alone gets the melody without the words. (The hook's saved
   lyric lines are not part of the export render's recorded
   data, so this is a real build, not a switch.)

## Guardrails

- Tabs stay pitch-faithful: no silent octave correction of the
  part, ever. The two picker fixes (applied in the editor lane)
  change *placement*, never *pitch content* (the shift pass's
  existing octave-down behaviour is the settled exception, and
  the shift-pass fix only re-ranks it).
- Never renumber or remove library entries.
- The editor-lane TAB fixes were verified against the simulated
  numbers (Philly bass median 16 → 11, Philly guitar 14 → 9). If
  Claude's register work ever re-opens TAB behaviour, those
  numbers are the regression bar — re-measure, don't re-argue.
- Notation honesty rules from `58c-score.js` carry over to any new
  document: recorded notes only, nothing re-dealt, alterations
  counted in the stats.

## Acceptance

1. TAB fixes — **not an acceptance item for this package**: they
   were applied and verified in Knipoog's editor lane (Philly
   bass median 11, Philly guitar median 9, revoiced groups above
   12 at 0, Modern guitar byte-identical, `export_tabs` green).
   Listed here only so the package's TAB story reads complete.
2. ~~A real Dasco song's export pack contains a printable **PDF
   lead sheet**~~ — **closed by Wim's decision (2026-12-16): no
   PDF notation.** The pack's lead sheet is the MusicXML (hook +
   bass staves, chord symbols, section marks), content-pinned by
   `export_lead_sheet` down to the exact onset pitches.
3. The per-instrument table (score / TAB / MIDI / neither per
   part) — **done**: "The per-instrument assessment
   (2026-12-16)" above.
4. ~~The register memo~~ — **settled before this package
   closed**: measured against the corpus (median 68 vs the
   records' 63), the voicing band moved down 5 semitones,
   ear-kept by Wim, shipped v1.832 (see Status). Nothing in the
   part's pitches changed under this package.
5. Human gate (the editor lane's, not this package's): the
   regenerated Philly PDF (v7) goes to the guitarist friend; his
   reading it without the fret complaint closes the TAB question.
   This package does not depend on it.
