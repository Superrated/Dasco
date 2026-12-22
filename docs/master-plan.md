# Disco Dasco — master plan: from "sometimes cool" to "consistently awesome"

2026-12-17

> **Direction update (Wim, 2026-12-20): FUN FIRST.** "I want it to be a groovebox first. Fun first. Happy accidents and
> idea generator." This sits above everything below: generation quality still matters, but surprises are welcome, and
> the next lane is FUN FIRST (`docs/handoffs/fun-first.md`: a MUTATE dial per layer, SURPRISE ME, keep an accident as a
> card, tests that ask "did it spark an idea?"; no performance pads).
>
> **Star ratings are not a target** (Wim, 2026-12-19: none of the rated grooves was near a good groove). The star table
> below is kept as history only; milestones are judged by blind A/B and by "did it spark an idea?".

## The goal, in numbers

Measured the way Wim already listens: a **blind RATE GROOVES session of 20–25 freshly dealt grooves**.

| | today (v1.893, 22 rated) | milestone M1 | target M2 ("consistently awesome") |
|---|---|---|---|
| grooves at 4★ or more | 27% (6 of 22) | 45% | **≥ 65%** |
| grooves at 5★ | 0 | at least 1 | **≥ 15%** |
| grooves at 2★ or less | 36% | ≤ 20% | **≤ 10%** |
| "not coherent" / "wrong note" comments | 8 / 4 | ≤ 3 / ≤ 1 | 0 / 0 |
| average | 2.95★ | 3.4★ | **≥ 3.9★** |

One session per milestone check; two sessions in a row must meet a target before it counts.

## What we know (the evidence this plan rests on)

1. **The rhythm grid and repetition are already record-like** (100-groove Node measurement, v1.894): 80% of
   onsets on beat or offbeat 8th, ~40% repeated bars. Those were the December gaps; they are closed.
2. **Measured against records' peak sections with the same ruler** (223 cleaned records vs 100 dealt grooves,
   2026-12-17; details in music guide Part 7):
   - the hook's **shape** is the biggest gap: steps 8% vs 24%, leaps 48% vs 25%, interval motifs repeat 42% vs 66%;
   - the hook never **breathes**: 0% bars without it vs ~20% in records' peaks (4★ grooves 31% — the strongest
     star lead), and shorter gaps between phrases;
   - the hook's **density** (~4 notes/bar) is right for a peak — the "too busy" reading was a whole-song artefact;
   - Dasco's peak is **thinner** than a record's (38 vs 46 pitched notes/bar; bass 6.0 vs 7.5) and squarer;
   - average **clash is at record level** (3.1% vs 2.6%) — wrong notes are specific faults, not a general level;
   - strings above the hook and sharing its 16ths are **not** supported as faults by the records.
3. **Wrong notes still happen**, dominated by strings (the CREEP specimen proves the strings guard judges model
   pitches, not sounded ones) and the guitar's private chord reconstruction. The simplification programme's steps
   4–5 fix exactly this class.
4. **Research agrees** (music guide, Part 1): 3–4 elements at once, call and response, medium syncopation with
   simple-to-medium harmony, hooks that are repetitive and conventional in shape with one distinctive twist,
   exact repetition in the bed and variation in the star.
5. **Every settled rule is open to scrutiny** (Wim, 2026-12-17). The rule review below judges each one against
   this goal with the evidence we have, and proposes a test where the evidence is thin. Until a test says
   otherwise, a rule stays in force; Wim's ear is the final gate and his decisions are his.

## How much to trust each kind of evidence

The MIDI corpus is one witness, not the judge (Wim, 2026-12-17). Its limits: fan transcriptions, quantized (no
feel), vocals often missing or merged, the lead picked by a heuristic, strings found by GM program number, "peak"
found by note density (an instrumental break can qualify), small or skewed worlds (jack, plateau, italo).

**Order of authority for every target:**
1. **Wim's ear** — blind A/B picks and RATE GROOVES stars with reasons. Final word on taste.
2. **Converging evidence** — a rule counts as strong only when at least two independent kinds agree: research
   (studies, producer practice, arranging literature) **and** corpus numbers **and/or** an ear lead.
3. **Single-source numbers** — a corpus median alone, or a research claim alone, is a **sanity band**: the judge
   uses it to flag outliers, never as a target to hit.

**Today's findings, graded:**

| finding | research | corpus | Wim's ear | grade |
|---|---|---|---|---|
| hook should step more and leap less | earworm contours, post-leap reversal | peaks 24% / 25% vs Dasco 8% / 48% | "hook boring / cheesy / horrible" ×6; 4★ hooks leapt less (whole-song ruler) | **strong** |
| hook motif should repeat more | repetition → recognition, singing along | 3-gram repeat 66% vs 42% | — | **strong-ish** |
| hook should drop out ~1–2 of 8 bars | breathing / vocal room (practice) | ~20% in peaks | 4★ grooves 31% vs 0% (the strongest star lead) | **strong** |
| peak could be fuller (~46 vs 38 notes/bar) | disco peaks are orchestral (practice) | yes | weak opposite lead (lighter 4★) | **weak — test only** |
| bass on the kick ~38% | both placements exist on records | yes (drum transcriptions vary) | 4★ at 22% | **open** |
| strings may share the hook's onsets | strings double or answer the vocal (practice) | 32% (GM-program detection) | complaints point to wrong notes, not timing | **weak** |
| clash at record level on average | — | 3.1% vs 2.6% | wrong-note comments ×4 | **mixed**: wrong notes are specific faults |

**Added sources of evidence** (so the corpus stops being the main witness):
- **Wim's ratings with reasons** grow every session (Phase 2): the primary dataset for the judge.
- **TODAY A/Bs on principles** (e.g. hook stepwise vs current, peak fuller vs current): direct ear tests of each
  rule before it becomes a default.
- **Research and producer practice**: the music guide's 49 sources; every target names its supports.
- **Reference listening, not copying**: Wim names a few records per world he considers "awesome"; agents describe
  their arrangement roles (who leads, who answers, what breathes) from published breakdowns, never copying notes.

## The strategy in one sentence

**Make the groove a band arrangement before it is a set of cards, judge every groove as a whole with a ruler
calibrated on Wim's ear, and only show Wim grooves the ruler already likes** — with the note-correctness programme
finishing underneath so nothing wrong-sounding reaches him.

## The phases

Phases overlap; the arrows say what must land before what. Each phase ends with a measurement and, where sound
changes, a TODAY item and an ear check.

### Phase 0 — Fast instruments (in flight, cleanup lane) → everything else

Why: every later phase needs to generate and measure thousands of grooves in seconds.

- Node fast lane: the whole app loads in Node; deal + 8-bar note plan ~30 ms per groove (spike proven today).
- Note planning split from audio, so the plan runs with no audio context (one guard, not sprinkled).
- Node scorecard on the 20 frozen grooves, proven equal to the Chrome numbers; quickcheck uses it.
- **Groove lab** (new tool): `deal N` → plan → measure (the music guide's checklist) → report, plus an export of a
  chosen set as saved grooves for listening. Today's `gen.mjs` + `analyze.py` are its prototype.

Done when: 1,000 grooves dealt, planned and measured in under 1 minute; scorecard under 10 s; one batched publish.

### Phase 1 — Nothing sounds wrong (handover queue jobs 1–2) → before any taste session counts

- **Strings migration** (simplification step 4): judge sounded pitches at the post, register every re-post as a
  ringing voice, re-judge at chord changes; widen the colour target; strings×lead seam. **The CREEP-lift
  exemption is Wim's decision**: we prepare the specimen and the A/B.
- **Guitar migration** (step 5): shared chord track + `legal()`, the guitar's judgement as written in
  `JUDGEMENT.md`.
- Also from today's data: the string TRILL card measured 34% strict clash in one rated groove — check whether the
  migration covers it.

Done when: census residual is passing-class only; strict clash in the 100-groove lab ≤ 4% median, no groove
over 10%; next session carries no "wrong note" comment.

### Phase 1b — The layers agree (next A/B after the strings migration)

From the MIDI diagnosis (2026-12-17, `midi-diagnosis.md`): Dasco's layers carry 3× records' tritones and 1.7× the
minor 9ths, mostly dominant-7th 3rds and 7ths spread over keys, guitar and strings; and they double the hook less
(66% vs 79%).

- **One owner for the tension tones** (extends the shared chord spelling, rule 1): per step, the chord's 3rd, 7th
  and colour sound in one harmony layer; the other harmony layers take root/5th or double that layer's notes.
  Behind a flag, one TODAY A/B on ordinary deals.
- **Doubling the hook**: guitar and string figures may double the hook's strong notes; measured, then A/B.
- **Dominant-7th frequency**: check why 30% of steps sit on a dominant 7th against each world's grammar.

Done when: cross-layer tritones ≤ 1% and hook doubling ≥ 75% in the lab, and the A/B prefers it.

### Phase 2 — The ruler (coherence judge) → Phases 3–6 are steered by it

- **Judge v1** in the groove lab: the music guide's checklist as features — hook rest bars, hook steps/leaps/
  range/repeats, hook–strings shared onsets (call and response), bass on kick, parts sounding at once, total
  density, held clashes, per-world bass grammar, palette from one world.
- **Calibrate on Wim's ratings.** Today: 22 ratings, enough for leads, not weights. The judge starts as
  hand-set thresholds from the corpus and research; weights are fitted as ratings accumulate.
- **Interface exception (benefits this goal): one-tap reasons on RATE GROOVES** — HOOK NOTES · HOOK SOUND ·
  STRINGS · WRONG NOTE · BUSY · BORING · COHERENT · GREAT IDEA. The export already has an empty `flags` field.
  This turns every session into labelled data and costs Wim no extra time. COPY SMALL (v1.895) already makes the
  export cheap.
- **Validation:** the judge must rank Wim's grooves the way he did (rank correlation ≥ 0.5 on held-out ratings)
  before it is allowed to filter deals.

Done when: judge v1 reproduces the 22-rating ordering at ≥ 0.5; reasons ship in RATE GROOVES.

### Phase 3 — The band plan (arrangement before cards) → the core change

The BUILD groove is the song's max moment: every layer plays. The band plan decides **how they play together
in that peak**, and leaves **room for the vocal** the finished record will carry (the peak is where a chorus
vocal sits; the instrumental hook either answers it or carries the moment until a singer arrives). Each deal
first draws a band plan, then deals cards inside it:

- **One star** per groove: hook (default), or a string line, or a guitar riff, or a bass riff. The star gets the
  front lane and the variation.
- **Roles for the rest:** bed (drums, bass, one harmony part — repeats exactly) or answer (fills the star's gaps:
  call and response). Nobody sits out in the peak; parts thin and drop out in the other song sections.
- **A call-and-response map** over the 8 bars: where the star speaks, where it breathes (~1–2 of 8 bars, phrase gaps
  ~3 beats), and which part answers in those gaps. Support (doubling or backing the star) is allowed: records'
  peaks share about a third of the hook's onsets with the strings.
- **A peak density band per world** (records' peaks ~42–55 pitched notes/bar, bass ~6.5–9; Dasco now ~38 and
  6.0): the peak may get fuller, with the extra motion where each world's grammar puts it (live inner-16th layer).
- **Rhythm section lock:** the drummer leads the feel (Wim's rule); the bass sets notes, rhythm cell and accents
  and is scored for sitting between the kicks; guitar and bass interlock rather than double.
- **One Sound World palette:** kit, bass, keys, lead and string patches drawn from the same world (no kalimba hook
  over a wah guitar and a big-room kit).
- Lands behind a flag (`BANDPLAN_OFF`), TODAY items for the change, A/B on ordinary deals.

Interface impact: none needed for the peak itself.

Done when: in the lab, ≥ 80% of deals meet the checklist's arrangement items; an A/B session prefers the band plan.

### Phase 4 — The hook engine (the biggest single lever)

The hook is where Wim's taste and the data both point. Rebuild hook dealing around written rules:

- 1-bar phrases as call + answer (the answer repeats the call's rhythm, changes the ending), ~1–2 of 8 bars
  without the hook and ~3-beat gaps between phrases, steps ≈ 25% and leaps ≤ 25% (records' peaks; per-world table
  in Part 7), interval motifs that repeat (3-gram repeat ≈ 65%), range ≤ 10 semitones in 4 bars, one
  signature interval or figure per hook, chord tones on strong beats (root/5th/3rd), cadence by step, Wim's peak
  gate (> 74 drops an octave) kept.
- Hooks derived from the bassline's rhythm and gaps (Wim's bass-first rule), more melodic and dealt a bit less
  often (his earlier decision).
- **Library cull by evidence:** every hook card measured in the lab against the rules; the bottom group goes to
  `off: 'parked'` (data, reversible) after Wim sees the list. Fewer, better cards.
- **Hook sound:** a short list of warm lead patches per world (Wim's warmth reference: French-touch synth hooks),
  placed present but not forward; patch work per `synth-patch-research.md`. Sound choices go to an ear pair.

Done when: lab hooks land inside the world's peak band for steps, leaps, motif repeat and breathing in ≥ 90% of
deals; a session has no "cheesy/horrible/boring hook" comment on
more than 2 grooves.

### Phase 5 — Strings as a second voice (register stays high)

- Every string card a clearly different role (Wim's list: long pad, one high held note, offbeat stabs, pizzicato
  pattern, runs only at phrase ends) — measured, not assumed.
- Strings either support the star (doubling, backing chords) or answer it in its gaps — the role decides; smooth
  voice leading (one voice moves at a time), exact chord timing, skip short passing chords, a slow stepwise
  countermelody where the role asks. (Records' peaks share ~32% of hook onsets with strings; "never on the hook's
  16ths" is not a rule.)
- "Too windy" is a sound complaint: check string patches' attack/noise against the patch rubric.

Done when: each string card's role is measurably distinct in the lab; no "string not fitting" on more than 2
grooves per session.

### Phase 6 — Generate and select (consistency)

Once the ruler is trusted, stop showing Wim the luck of the draw:

- **Offline first (no phone cost; performance work is closed):** the lab deals millions of grooves in Node and
  learns **affinity tables** — which drum × bass × hook × string × keys × guitar cards and patches work together
  per world. Shipped as data (`data/affinity.json`); the dealer uses them when picking cards.
- **On the phone, light:** when dealing a step's four cards, score a handful of candidates with the cheap
  checklist features and show the best four (two built from the bassline, two library cards, as Wim decided).
  Budget: no audible stall; measured on the A56.
- **Diversity guard:** the selection must not collapse onto a few favourite cards — the lab tracks how many
  distinct cards and patterns reach the top, per world.

Done when: M2 numbers in two sessions in a row.

### Phase 7 — The payoff over 8 bars and beyond (after M1)

- Bars 5–8 as the build with the bar-8 ending as the hook's payoff (a hook answer, a fill, a break-down to drums +
  guitar like the classic disco breakdown).
- Song mode: block contrast by subtraction and re-entry rather than new material. Out of scope until M1 is met.

### Phase 4b — Hooks written into each harmony: SHAPE CARDS (Wim, 2026-12-19: "middling way") — after THE GLUE

**Status (2026-12-19, beta v1.962): step 1 built, the filler on the library cards** (`src/js/47h-shapefill.js`,
`SHAPEFILL_ON`, TODAY `shape-*`): trouble roughly halved in every scale, HOUSE passes the portability gate (13 -> 34
cards), steps 30-35 %; ruler hook chord tone on beat 79.8 -> 88.8. Open decisions above unchanged; waits for Wim's ear.
Step 2: the generator writes shapes. Lane file: `docs/handoffs/hook-generator.md`.
**Side lane (Wim, 2026-12-20): HOOK GRAMMAR** (`docs/handoffs/hook-grammar.md`): a records-learned grammar writes the
shapes (step 2's other candidate source), lab only so far.
**Hook stage TAP THE HOOK (Wim, 2026-12-19; parked the same afternoon: "leave it for now")** (`docs/handoffs/tap-hook.md`): the user taps the hook's rhythm and shape,
the shape filler writes its pitches for the groove; hum for the shape later. Comes before the generator writing shapes.

Why: a card that must work in every scale loses the notes between the safe ones (the 2nd and 6th rub 32-63 % in some
scales), so its lines leap instead of step; HOUSE loops step 21 % against the records' 61 % and 6 of 300 survive the
portability gate (`tools/hookgen/README.md` "Batch 3"). Generating every hook at deal time would fit best but loses
Wim's ear as the filter, repeatable saved grooves and stable edits. The middle way:

- **A hook card stores its identity, not its pitches:** the rhythm, the contour (each move up / down / repeat, a step or
  a skip), where its landing notes fall (chord notes on the beats, the phrase ends open or home) and its role / sound.
  What a listener recognises as the hook is the rhythm and the shape: that is what Wim picks by ear.
- **The pitches are written when the card meets a groove:** for the groove's own scale and chord progression, from a
  seed (deterministic: the same groove always plays the same notes). Steps through the 2nd and 6th where they are safe
  in that scale over that chord, a skip where they would rub; landing notes on the actual chord, approach notes into
  the next change, nothing held across a change that would clash. Re-written when the key, scale or chords change
  (the shape stays: the hook is still recognisably the same).
- **Replaces** the "every card must sound good in every scale" test for these cards with "every card's SHAPE fills well
  in every scale" (the lab checks the filled notes in all six scales; the shape is cut if any fill fails).
- **Builds on:** the play-time hook fit (`50h-hookpass.js`, the landing rule) and the GROWN hooks (`47b-hookfit.js`,
  already generated at runtime from a seed); the generator (`tools/hookgen/`) writes shape cards, the filters judge the
  filled notes on the real-hook ruler (`bands_hook_real.json`), Wim picks by ear, winners join the library.
- **Open (decide when building):** whether the existing library cards convert to shape cards (their written notes
  become the default fill in their home scale) or stay as they are; how a user edit is kept (an edited note pins its
  pitch in that key, like the pin ⚓).

Done when: shape cards fill inside the real-hook band for steps / leaps / off 16ths in every scale, HOUSE survivors are
no longer the bottleneck, and Wim's blind A/B prefers filled shape cards over today's written cards.

### After the phases — two queued ideas (Wim, 2026-12-18) — BOTH BUILT on beta v1.935 (see HANDOFF)

They come after the current engine phases, in this order. The details are proposals, not yet confirmed.

**1. REDEAL ON RETURN (build first).** When you go back to an earlier layer, the dealer deals 3 new cards that best fit
ALL the other chosen layers (scored against the whole band, not just the bass).
- Proposed: the card already chosen stays as the 4th card.
- Proposed: the drum step is the exception (four fixed drummers): only the patterns are re-picked.
- Proposed: if the bass changes on a return visit, the layers dealt to the old bass are flagged "worth a redeal"
  instead of being changed silently.

**2. HOOK CALL AND RESPONSE ON TWO INSTRUMENTS (second).** The call on one instrument, the response on another.
- Proposed: the hook plays the call, the strings (or the guitar) play the response: no extra synth voice, no cost on
  the RICH line, and hook and strings take turns, so they cannot clash in timing.
- Proposed: it ships as a new hook-made strings card next to counter line, stabs in the gaps and run at phrase end.
  Note: a hook-made card ANSWERS THE HOOK already exists (a long held note in each gap the hook leaves, TODAY
  `str-from-hook-answer`); this one plays the answer PHRASE, so it needs another name or replaces that card.
- Alternative: a second hook sound inside the hook layer (one card, but an extra voice).

Wim's answers (2026-12-18): the chosen card stays as the 4th; a bass change flags the later layers; the strings play the
response, and it replaces ANSWERS THE HOOK.

### Queued — CALL & RESPONSE EDITOR with a third vocal voice (Wim, 2026-12-20)

Wim's idea: an editor for the call and response that changes its timing and the vocal pads or samples. Wim's choice:
the vocal is a **third voice that answers the answer** (gospel style), on top of the hook + answer seat duet — not a
seat that replaces brass or strings. Queued with the ANSWER step's vocal stage (stage 5); it is that stage's editor.
Not started; the details below are proposals.

- **Where:** the ANSWER step's tweak screen. Non-destructive like the knobs: edits sit on top of the dealt card
  (dimmed), KEEP THESE makes them real.
- **Lanes over the 4-bar phrase (8 with the 8-bar spacing):** CALL (the hook), ANSWER (the seat), VOCAL (the third
  voice). All three read and write the talk map (`24b-talk.js`), so "who speaks when" keeps one owner.
- **Timing:** drag the answer block to set the gap — the spacings that already exist (`bar`, `two`, `last`, `one`,
  `eight`; `TALK_SPACE`) become handles on the lane; Dasco offers the 3 that fit the dealt hook. How often: every 2
  bars, every 4, phrase ends only. The vocal lane gets its own gap: after the answer, on the answer's last note, or
  only on bar 8 (the turnaround).
- **The vocal voice:** a vocal pad (oohs / aahs / CHOIR voices) or a sample from the a cappella crate, pitched to
  follow the chords (every scale, every progression — the core card rule). Sources stay Wim's rules: no preloaded
  vocals, no AI vocals in the app (Wim's own AI ooh/aah pack is for testing only).
- **Guards:** the fitter checks the vocal like the answer (no start inside a sounding hook or answer note, no semitone
  or tone against them); the third voice gets a headless perf run on the RICH line before it ships (A56).
- **A/B:** a flag for the vocal voice (off = today's duet) and TODAY items on fresh grooves, one per world.
- **Open for Wim:** whether the vocal lane is also dealt (a vocal answer card on the ANSWER step) or only placed by
  hand in the editor; whether SONG mode may move the spacing per block.

### Parked for later — DX curated bank (Wim, 2026-12-19)

Queued after the current engine phases (RECORD FIT included); not started.

- **Goal:** one built-in bank of ~16–32 DX7-format patches, blind-rated in TODAY and level-matched, that the
  dealer may draw from.
- **Why it is cheap:** the six-operator engine in `mi-worklet.js` (Plaits 1.2 port) already plays packed 128-byte
  DX7 voices (`dx64` in `src/js/44f-patch-data.js`); a 32-voice .syx bank is 32 of those in a row. Today only the
  8 Plaits-bank patches use it, all hook/lead.
- **Source: Plaits' own banks only** (Wim, 2026-12-19: make the best use of the engines we have). Plaits ships 96
  DX patches (`syx_bank_0..2`, MIT), already in the `dx64` format; 8 are in Dasco. The full decoded list with a
  role shortlist is in `docs/plaits-dx-banks.md`. No Yamaha, Legowelt or other outside files, so no licence
  question.
- **Shortlist (23):** bass — SOLID BASS (the Lately Bass twin), BASS 1, ELEC BASS, SYN-BASS 2, Mooger Low; keys —
  FENDER 1, WINTRHODES, RS-EP C, CLAV-E.PNO; mallets/bells — MARIMBA, VIBE 1, TUB BELLS, BELL C; organ — E.ORGAN 3,
  60-S ORGAN; pads/strings — STRINGS 3, STRINGS 7, SYN-ORCH, M1 PADS, ICE PAD 2; brass/lead — BRASS 6 BC, CS 80,
  ANALOG A.
- **Caveat 1 — wiring:** the DX voice pool plays hook/lead only today; the bass and keys patches need it wired to
  those parts (plus a headless perf run with a six-operator pad holding chords on the A56).
- **Caveat 2 — level and ear:** every new patch gets a level trim and a blind TODAY rating against the current
  sound for that role before it can be dealt.
- **After it, optional:** LOAD BANK for producers in FULL mode — pick a .syx, see the 32 names, audition over the
  groove, star keepers, auto level-trim and auto-tag (bass / pluck / pad). User banks are never dealt, only
  picked in TWEAK and MY CARDS.

### Juno-106 patch mapper — now the JUNO lane (Wim, 2026-12-20; parked 2026-12-19)

**Started 2026-12-20 as the JUNO lane** (`docs/handoffs/juno.md`): stage 1 = the voice features on beta, stage 2 = .syx and
TAL-U-NO-LX importers + LOAD BANK. The notes below are the original plan.

- **Goal:** read Juno-106 patches and turn them into hook-voice patches (`HOOK2` in `src/js/44f-patch-data.js`),
  then calibrate and blind-rate the best in TODAY. Aim: more warm, chorused French-touch sounds.
- **Why the Juno first:** a patch is only 18 bytes of program data (one DCO with saw / pulse + PWM / sub / noise,
  HPF, 24 dB low-pass, one ADSR, LFO, Chorus I/II). Nearly every parameter already exists in the hook voice
  (osc layers, 24 dB ladder, envelopes, `cho`), and the parameter curves are well documented.
- **Steps:** (1) a parser for the 18-byte patch / .syx bank; (2) a mapping table Juno value → Dasco units (cutoff
  curve, env times, PWM, chorus I/II depth/rate), calibrated by rendering reference notes against published
  measurements; (3) map a shortlist, level-trim, and add TODAY items against the current hook sounds.
- **Sources:** community Juno-106 .syx banks (e.g. presetpatch.com); the official factory 128 are Roland Cloud
  only (need its JUNO-106 plugin), so not a free source. Licence check before anything ships.
- **Caveat:** knob values do not transfer 1:1; every mapped patch is a starting point that needs the calibration
  pass, by measurement and then by ear.
- **Later, maybe:** OB-Xd community banks (.fxb, 0–1 knob values; scaling from OB-Xd's GPL source; its 12 dB SEM
  mode has no ladder match; bank terms vary) for brass, pads and the brass answers.

## Rule review — every settled rule against this goal

Verdicts: **keep** (evidence supports it or it costs this goal nothing), **test** (could be holding the goal back;
a cheap test decides), **change** (evidence says it works against the goal). "Evidence" = corpus, research,
today's 100-groove lab and the 22 ratings (n=22: leads, not proof).

### Sound and generation rules (these matter most)

| rule | protects | evidence against this goal | verdict | test |
|---|---|---|---|---|
| **Every layer always plays** — because the BUILD groove is the song's **max moment** (Wim, 2026-12-17); song mode makes the other sections by subtraction | the peak is the reference the song is cut from | **largely supported.** Record peak sections run ~51 pitched notes/bar (45–62 by world) vs ~35 over whole songs; Dasco's groove plays ~38 — *less* dense than a record's peak. The "3–4 elements" advice is a general mixing guideline, weak for orchestral disco peaks. The lighter-is-better lead in the ratings is weak (r −0.24) | **keep** | the peak's problem is coordination, not head count: roles inside the peak (star, answer, bed), call and response, and room for the future vocal |
| **Four cards per step: 2 from the bassline + 2 library** | choice and bass-first fit | none direct; it shows Wim the luck of each draw | **test** | in the lab: does the judge's top-4 of 12 candidates beat today's 4 picks? Then one session with selected cards |
| **Strings stay high** (lane move ear-rejected) | layer separation in Dasco's mix | corpus puts strings at 65–67 (Dasco ~80) under the lead; but in the 22 ratings the string register shows **no** link to stars (4★ grooves span 70–84), and the rejected test moved register alone | **keep the register; test role** | the coherence problem is likely rhythm and role (strings on the hook's 16ths), not pitch. Re-test register only combined with the role change, if role alone doesn't fix "not fitting" |
| **Dense chank stays** (balance level, don't thin) | the disco chank identity | weak only: 4★ grooves have 11 vs 18 guitar notes/bar, but 4★ grooves range 5–24 — no clear link | **keep** | revisit only if the judge finds chank density predictive after 60+ ratings |
| **Patterns stay 4 bars; bars 5–8 repeat/build; picked bar-8 ending** | simple writing, no piano roll | records phrase in square 8-bar units; a hook call/answer fits 4 bars, but the payoff wants bar 8 | **keep, extend** | let the band plan write bars 5–8 as the answer half (variation of the star, not a copy); A/B vs current repeat/build |
| **Drums first, then bass; the bass sets the notes, the drummer sets the feel** | the band leads from the rhythm section | supported: 4★ grooves put the bass between the kicks (22% on kick vs 41%); Chic's practice | **keep** | — |
| **Hooks built from the bassline, more melodic, dealt less often** | synergy | supported; the hook rules (rests, steps, range) are a refinement | **keep, refine** | Phase 4 |
| **Chord step keeps choosing the progression; bass follows it** | harmonic control | none against | **keep** | — |
| **Sound World tap plays only that world's drummer** | a clean first impression | none against; but the world should also lock the sound palette for all layers | **keep, extend** | palette lock in the band plan |
| **`mayAlter` absolute** (user-written notes never rewritten) | user trust | none against: generation quality concerns dealt notes | **keep** | — |
| **No AI vocals** | the hit-record goal with a real singer | none against this goal (instrumental generation) | **keep** | — |
| **No lower sample rate for performance** | sound quality | none against | **keep** | — |

### Process rules (they set the speed of the loop)

| rule | protects | cost to this goal | verdict | proposal |
|---|---|---|---|---|
| **Batch pushes; one publisher; publish = live app** | Wim's day-to-day app stays calm | slow ear loop: every experiment waits for a batch and lands in the app Wim plays | **change (add a channel)** | a **beta build** at a separate Pages path (e.g. `/Dasco/beta/`) that lanes may update freely for listening; main still publishes in batches |
| **Performance work closed** (sampler excepted) | focus | on-phone card selection costs CPU | **keep, with a budget** | selection learned offline (affinity tables); on-phone scoring measured on the A56 with a hard budget |
| **Listening findings stay out of the public repo** | privacy of Wim's taste notes | agents that only see the repo lose the evidence; ratings have to be passed by hand | **keep, add a home** | a private store for ratings and verdicts (a private repo or Wim's workspace folder) that lanes read; the public repo holds only metrics and code |
| **Saved-groove compatibility suspended** | freedom to restructure | none (it helps) | **keep** | — |
| **Every sound change behind a flag + TODAY item; old path kept until rated** | reversibility | flag debt slows the code; 42 old paths already deletable | **keep, with a deletion cadence** | delete rated paths in the same batch as the next change in that area |
| **Wim judges principles, not cards; blind A/B picks; never re-ask** | good ear data | Wim's time is the bottleneck | **keep** | the scorer and one-tap reasons stretch each session further |
| **No artist or track names in the app** | legal and style | none | **keep** | — |

### Interface rules (held, except where they serve this goal)

| rule | verdict | note |
|---|---|---|
| One FULL interface; no scrolling; ≤ 8 knobs per page | keep | the one addition this plan needs (one-tap reasons) fits an existing screen |
| No piano-roll editing | keep | not needed for generation |
| SIMPLE mode gone | keep | — |

**Net effect on the plan:** one process rule gains a channel (beta build for fast listening), one gains a home
(private ratings store), and the strings question moves from register to role. "Every layer plays" stands: the
groove is the peak, and records' peaks are even denser than Dasco's. Everything else stands on its evidence.

**A correction this forced:** the music guide's first hook targets were whole-song medians. Re-measured on
records' **peak sections** (Wim's corpus zip, 2026-12-17): the hook plays ~4 notes/bar (Dasco's density is right),
breathes in ~20% of bars (Dasco 0%), steps 24% / leaps 25% (Dasco 8% / 48%). Targets now come from peaks.

## How the work runs

**Lanes (parallel build, one publisher):**

| lane | owns | now |
|---|---|---|
| Instruments | Phase 0, groove lab | cleanup agent running |
| Notes | Phase 1 (strings, then guitar migration) | next free lane |
| Ruler | Phase 2 judge + reasons UI | after Phase 0's lab |
| Arrangement | Phases 3–5 (band plan, hook engine, strings roles) | design now, build after Phase 1 |
| Research | music guide v2, references | research agent running |

**The listening loop (Wim's time is the scarcest resource):**

- One RATE GROOVES session per published batch: 20–25 blind fresh deals, stars + one-tap reasons, COPY SMALL.
  About 15 minutes.
- TODAY A/Bs only for the change in that batch (one principle per item, dealer-realistic, named place to listen).
- After each session the lab re-fits the judge and reports: what moved, what didn't, what's next.
- Never re-ask an answered question; prepare ear material during the build.

**Proof per change (from the handover's tiers):** note/sound changes get census + frozen-groove scorecard +
`--core` + ear material; behaviour/UI changes get `--core` + real-app screenshots; tools get review-level proof.

## Risks and how we guard them

| risk | guard |
|---|---|
| The judge learns the 22 ratings, not taste | thresholds from corpus + research first; weights only from held-out validation; grow ratings with reasons |
| Grooves become samey | diversity guard in the lab; the band plan varies the star; per-world grammar |
| Phone cost of selection | affinity tables computed offline; on-phone scoring limited to cheap features; measured on the A56 |
| Fixing notes flattens colour | the migration widens the colour target; passing notes stay (the spice) |
| Too many simultaneous lanes on main | build in parallel, publish serially, batch |
| Rests make grooves feel empty | rests are on the star, never the bed; A/B before default |

## Decisions that are Wim's (prepared, not taken)

1. **CREEP-lift exemption** in the strings migration (evidence and A/B prepared in Phase 1).
3. **One-tap reasons** on RATE GROOVES (the one UI addition the ruler needs).
4. **Hook library cull**: park the bottom hook cards after seeing the measured list.
5. **The targets above**: are M1/M2 the right definition of "consistently awesome"?
6. **Beta channel**: a separate Pages path for experiments, so listening does not wait for batched publishes.
7. **Private ratings store**: where ratings and ear verdicts live so every lane can read them.

## First two weeks, concretely

1. Cleanup lane lands the Node lane, plan/audio split and Node scorecard in one batched publish.
2. Notes lane starts the strings migration; CREEP evidence and A/B to Wim.
3. Groove lab productised from today's prototype; judge v1 thresholds written from the music guide; validated on
   the 22 ratings.
4. Band plan and hook engine designed on paper with lab numbers for each rule; reviewed with Wim before building.
5. One-tap reasons built into RATE GROOVES (with Wim's yes), shipped with the next batch.
6. First milestone session after the strings migration publishes.
