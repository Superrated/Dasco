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

## Stage 2 — BUILT (beta v1.951), waits for Wim's ear: three A/B items

All three on by default on beta, each behind its own flag (reset by `tnResetAB()`), read per note so the TODAY side
switches live. TODAY group RECORD FIT (end of the queue): `keysup-f10-live`, `keysup-f17-italo`, `strvox-f28-live`,
`strvox-f26-italo`, `hookoct-f14-italo`, `hookoct-f24-french`. Guard: `tools/harness/tests/record-fit.test.mjs`.

1. **KEYS UP** (`KEYSUP_OFF`, `KEYSUP.floor` in 00b-spread.js, applied in `keysFloor` and the bar-4 push stab): no keys
   chord note under C4, a lower one goes up an octave (closes the stage-D open voicing up again). Only where the spread
   steers (not HOUSE). Keys middle D4 -> F#4. Floor 62 scored the same on RECORD FIT but hook clash +0.8 (60: +0.2).
   **Dropped:** longer stabs (a 16th ringing an 8th): RECORD FIT keys 0.36 -> 0.34, they rang over the chord changes.
   Not done: "more on the beat" (stage C ON THE BEAT was switched off by Wim's ear).
2. **STRING VOICINGS** (`STRVOX_OFF`, `STRVOX`, 50i2-strvox.js, called from the default line path of PLAY.hstr): a line
   note of an 8th+ gets one chord tone under it (3rd/6th, else 4th), a quarter+ a second; only when spelled at every
   step it rings, no semitone from another chord tone (`strVoxRubs`: first try without it raised the strings clash +3
   points), no `ansFitClash`, no other part a semitone away, at or above A3. Not pedals, AUTO notes, trills, runs, MOTION,
   CREEP. Each under tone rides `hsNote` (the pass and the note log see it), `SPASSLINE` kept as the line left it.
   Line-heavy cards are rare under the ANSWER step's deal: notes per hit 1.34 -> 1.63 over 50 deals, few per groove.
3. **HOOK OCTAVES** (`HOOKOCT_OFF`, `hookOctAuto` in 42-voices.js, read in `leadNote`): a hook with no double (S.leadDbl
   0) plays itself +12 (-12 when `hookMid` >= C5), the contrast partner steps aside, vel x0.9 (level-matched). Not arps,
   acid, chord hooks, house piano. **Audio only** (note log unchanged, so neither ruler sees it). While on, TWEAK
   DOUBLED "NO" falls back to the octave; if Wim keeps it, move it to the deal (applyCard sets S.leadDbl).

Numbers (v1 judge, 200 deals, all three on vs off, same seeds): groove +0.010 (median 0.46 -> 0.48), keys +0.035
(0.37 -> 0.42), guitar +0.016, bass +0.011, hook +0.006, strings -0.019 (v1 counts every added note against the band;
the v2 judge after the rebase: strings 0.460 -> 0.473 on 50 deals). Scorecard vs v1.950: keys clash -0.8, guitar -0.3,
bass -0.3, strings -0.3, hook +0.2; keys/guitar chord tone on beat -1.0/-1.1.
Fresh grooves: f25..f32 appended (`48e-fresh-grooves-25.js`; `fresh_grooves.mjs --from` no longer redeclares
`TODAY_FRESH_USED`). Free now: f4, f13, f19, f25, f27, f29..f32.

**NEXT CHAT STARTS HERE: stage 3** (stage 2's items can be rated in parallel; act on the ratings when they come).

## Stage 3 — dealer rules from the research

- Strict harmony check for keys, guitar, strings when the dealer scores cards; a looser one for a pentatonic hook
  (do not punish a hook for floating over the chords).
- Judge syncopation for the whole groove (all parts' 16th-offbeat share), aim medium (records' band), not per part.
- Rhythm by interlock (gaps / answers between parts on the grid), not totals. `interplay.py` has the measures.
- Each rule behind a flag, TODAY items where it changes the deal (TN_TRANS kinds for deal-time changes).

Added 2026-12-19 (Wim, from the groove engine rating: "add 2 and 3 to the record fit phase 3 handoff"):

- **The hook first: it is the ceiling.** Of Wim's 23 rated grooves none got 5 stars (6 at 4, 9 at 3, 8 at 2 or fewer;
  `docs/listening/interplay-2026-12-18.md`), and he called the hook "meh"; the hook's scorecard clash is 10.2 % against
  the records' ~1-5 %. Accompaniment that fits better cannot lift a groove past its hook. So in stage 3 the hook gets its
  own rules before the others: RECORD FIT's hook features (contour, step share, register, phrase length, rests, its
  pentatonic leniency above) steer which hook cards the dealer shows, and its clash against the chords is scored with the
  looser rule, not ignored. Not a new hook note language (Wim, 2026-12-17: not needed, don't re-propose it): the dealer
  picks and fits the hooks that exist.
- **One owner for "who plays when".** The engine is a stack of passes that each decide timing on their own (the fitter
  `ansFit*`, the strings pass, the phrase-end stack `PEND`, hook flourishes, LOOP 8's `str8Answer` / `phrase8Pat`, the
  pad stretch `strPadMul`, the band's own string hits), and they collide. Found on 2026-12-18 alone: answer notes
  stretched x2-3 ringing into the hook's next call; bars 5-8 varied twice (the ANSWER step's patB and `str8Answer`); the
  hook's bar-8 flourish filling the gap the strings / brass answer (most of the fitter's and BRASS STABS' leftover
  "inside" faults). Rule for stage 3: every new dealer rule reads the talk map (`talkOcc` / `talkHookBar`, 24b-talk.js)
  as the one record of who has the floor, and decides nothing about timing on its own. When a rule needs timing the map
  does not hold (flourishes are played, not written), add it to the map, don't guess it in the pass. Alongside: delete
  the flags (and their old paths) of every item Wim has rated (the CLAUDE.md rule), so the number of paths through
  the code stops doubling.

## Stage 4 — the judge inside REDEAL ON RETURN

Port `features()` + the logistic weights to JS (≈150 lines, `recordfit.json` loaded like data/*.json). On a redeal the
dealer makes ~12 candidates, RECORD FIT scores each against the other chosen layers, the best 3 show (the chosen card stays
4th, as Wim decided). Guard: JS scores = Python scores on the 20 frozen grooves. Perf: one layer ≈ 128-step sets, fine.

## Later

A taste model needs Wim's TODAY A/B picks (paired, one change each) exported with their notes; the corpus judge measures
record-likeness only.
