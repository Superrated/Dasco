# Lane: RECORD FIT (2026-12-18)

Wim's idea: take the MIDI corpus, pull the layers out of the 8-bar sections, train a small model. Decided: build it as a
**judge of fit** (not a note writer: the corpus is far too small to write parts), then act on what it found.
Wim chose all four stages: 1 lab tool, 2 three A/B items, 3 dealer rules, 4 the judge inside REDEAL ON RETURN.
Not the ANSWER step's fitter (`ansFit`, 24b-talk.js): this lane is RECORD FIT.

## What we know (corpus = Dascopriv `sections/sections8.json`, 217 records, 855 layers)

- **The judge works on records it never saw:** picks the real layer out of four key-matched candidates 69% (chance 25%;
  best hand rule "chord tones minus semitone clashes" 61%). Harmony carries it (harmony measures alone 66%, rhythm alone
  46%). More records barely help (half the corpus ≈ all of it): the limit is the measures, not the data.
- **It does not follow Wim's taste yet:** the 23 rated grooves (Dec 17) show no link with his stars (rho +0.14, n.s.);
  only his 0★ groove came out lowest. His comments are often about sound / cheese, which notes cannot see.
- **Hiding a part and predicting its style from the rest mostly fails** (density, length, line vs chords, repetition:
  no better than "the average part of that kind"). Predictable: chord-tone share (+13..21% guitar/strings/keys, only +8%
  hook), shared 16th-offbeat level (+11..15%), bass register (+17%). → cards may be free in style; the band rules that
  show in records are *agree on harmony* and *share the syncopation*.
- **Literature agrees** (Moore's functional layers: a layer has a job, not a style; funk's interlocking "jigsaw" parts;
  Witek 2014: medium syncopation → most wanting to move, inverted U; Temperley's melodic-harmonic divorce: a pentatonic
  melody may float free of the chords, de Clercq's harmonic-bass divorce = pedals). Mostly rock/funk sources, not disco.
- **Where 200 dealt grooves sit (beta v1.949):** groove median 0.46 vs records 0.61; 16% above the median record.
  Keys 0.37 and guitar 0.40 furthest off (54-56% below the records' bottom quarter); weakest layer: keys 63, guitar 56,
  strings 37, hook 24, bass 20. Lowest cards: UPSTROKES, PUSHED MEMORY, KEEP · DIRTY CLAV, BACKBEAT CHUCK, ON THE AND,
  ITALO TRIPLETS, DOUBLE STABS, LOFT STAB, RUNS BACK TO THE HOOK. Highest: OCTAVE DISCO 13, TRIAD SHUTTLE, OCTAVE LIFT,
  OCTAVE PLUCK, SPACE ARP.
- **Property gaps vs what records predict for the same band** (v1.897 deals, bigger than the records' own miss):
  keys ~8 semitones lower, shorter notes, fewer on the beat, far fewer tones shared with the band (-30 points);
  guitar fewer tones shared (-26), fewer on the beat; strings single notes where records voice 2-3; hook single notes
  where records double. Caveats: records' parts double each other (inflates "shared"); MIDI transcriptions merge octave
  doubles into one track (inflates "notes per hit"); Dasco's 7th/9th colours read as "not shared" even when right.

## Stage 1 — DONE (d26a48b; v2 the same evening)

**v2 (Wim: "can we improve the model?"):** +64 measures (intervals against bass and band, where in the bar, where it
starts with the bass / band) and swaps from the same world where possible: pick-of-4 69% -> 74% (keys 85%, strings 77%,
bass 75%, guitar 73%, hook 62%), still a logistic model (stdlib scoring, easy JS port). Same-world swaps turned out no
harder than any-world ones: it judges fit, not genre. A tree model scores ~1 point more; not worth losing the plain weights.
200 deals on v2: groove median 0.46 vs records 0.69 (10% above the median record); weakest layer keys 59, strings 44,
guitar 42; lowest cards PUSHED MEMORY, STRING RUN EARLY, UPSTROKES, ON THE AND, RUNS BACK TO THE HOOK, ANSWER LINE.
Stage 4's JS port carries all 81 measures.

`tools/lab/recordfit.py` (stdlib) + `recordfit.json` (weights, numbers only). `score deal.json [--vs b.json] [--json]`,
`train SECTIONS8.json` (needs Dascopriv in the chat). Diagnostic beside the scorecard, never a gate.

## Stage 2 — NEXT CHAT STARTS HERE: three A/B items

Each behind its own flag (reset by `tnResetAB()`), a TODAY item each on fresh grooves (`pick_fresh.py 'FLAG=true'
--part=...`, list them in `TODAY_FRESH_USED`), measured with `scorecard.py ab 'FLAG=true'` and
`recordfit.py score` before/after (deal.mjs `--pre`, same seeds). Build on beta.

1. **KEYS UP** (`KEYSUP_OFF`): keys voiced higher (aim: median near the records', ~+5..8 semitones, keep under the hook)
   and longer notes / more on the beat where the card allows. Start in `keysNote` / `keysVoice` (42-voices.js ~705) and
   whatever sets the keys voicing octave (`voiceOct('keys')`, `voiceOctChord` ~1131). Check what `KEEP` cards do.
2. **STRING VOICINGS** (`STRVOX_OFF`): strings line cards add a second (and third) chord tone under the line (3rds/6ths
   or a chord tone below), pads stay as they are. Respect the strings pass (`strVoiceLead`, `strVoiceLeadPad`,
   50d-str-follow.js; `strChordPlan` / `strChordEmit`) and the ANSWER step's `ansFitClash`.
3. **HOOK OCTAVES** (`HOOKOCT_OFF`): when the dealt hook card has no double (`H.dbl` 0 → `S.leadDbl`), double it an
   octave (+12, or -12 when the hook sits high). The machinery exists: `S.leadDbl` (42-voices.js ~1404, TWEAK DOUBLE in
   46d-tweak.js ~1487, `dealtOf('lead','dbl')`). Not `S.hookDbl` (that is BASS SHADOW).

## Stage 3 — dealer rules from the research

- Strict harmony check for keys, guitar, strings when the dealer scores cards; a looser one for a pentatonic hook
  (do not punish a hook for floating over the chords).
- Judge syncopation for the whole groove (all parts' 16th-offbeat share), aim medium (records' band), not per part.
- Rhythm by interlock (gaps / answers between parts on the grid), not totals. `interplay.py` has the measures.
- Each rule behind a flag, TODAY items where it changes the deal (TN_TRANS kinds for deal-time changes).

## Stage 4 — the judge inside REDEAL ON RETURN

Port `features()` + the logistic weights to JS (≈150 lines, `recordfit.json` loaded like data/*.json). On a redeal the
dealer makes ~12 candidates, RECORD FIT scores each against the other chosen layers, the best 3 show (the chosen card stays
4th, as Wim decided). Guard: JS scores = Python scores on the 20 frozen grooves. Perf: one layer ≈ 128-step sets, fine.

## Later

A taste model needs Wim's TODAY A/B picks (paired, one change each) exported with their notes; the corpus judge measures
record-likeness only.
