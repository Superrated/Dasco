# Lane: CALL & RESPONSE TIMING — deal the two fenced spacings (2026-12-30, on main v2.199)

## STATUS (2026-12-30, v2.201): DONE
v2.203 (Wim: "Answer timing for the other relevant answer cards as well"; no A/B, it is an option): BRASS STABS, ORGAN STABS, GUITAR LICK, SYNTH ARP and WRITES ITS OWN ANSWER take a spacing too, two deals in three (`ANS_SPACED`, `talkSpaceGaps`).
Dealt since v2.201 (`SPACE_W`, 24b-talk.js; `SPACE3_OLD` = the three older spacings only). Census (`tools/lab/spacecensus.mjs`, 80 grooves, 134 answer cards): A BAR APART 32 -> 16 %, ONE AND ONE
0 -> 24 %, TWO AND TWO 29 -> 25 %, THE LAST BAR 39 -> 28 %, FOUR AND FOUR 0 -> 7 %. (The shares before were not the 60 / 25 / 15 below: most dealt hooks have a first phrase longer than a bar.)
Hand-overs per 8 bars, 200 grooves: all answer-step cards 4.5 -> 4.6; ANSWERS THE HOOK alone 3.0 -> 3.8 (31 cards; records 2.9): the reply twice in four bars does that, still under the step's average.
Starts inside a hook note on those cards 2.2 -> 1.1 %. Scorecard +0.0. A FOUR AND FOUR card says that the answer comes after four bars.
**Found:** a spacing only exists on ANSWERS THE HOOK, which is 4 % of the dealt cards (about one deal in six holds one). BRASS, ORGAN, GUITAR LICK and WRITES ITS OWN ANSWER always reply at once. Giving
them the spacings is the next step with the most effect; ask Wim.

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/handoffs/answer-step.md` (the lane that built
all of this; its "Waiting for Wim's ear" section already names this exact change),
`docs/music-guide.md` 6.3 (who leads, who answers, who holds),
`docs/listening/interplay-2026-12-18.md` (the hook × strings numbers).
Code: `src/js/24b-talk.js` (the talk map: `TALK_SPACE`, `talkSpacePick`, the fitter, VOXFLOOR),
`src/js/24-generators.js` (`strFromHook`, `hookAnswer`), `src/js/50c-synergy.js` (the live echo),
`src/js/46d-tweak.js` (the ANSWER COMES and CALL & ANSWER chips), `src/js/57-library.js` (vocal roles).

Wim's word for this handover (2026-12-30): "Do a handoff for claude for this" — "this" being a
research pass over the timing options for hook ↔ answer and hook/answer ↔ vocal call and response.
The research is distilled below; the build it hands over is suggestion 1 only.

## THE BUILD: deal ONE AND ONE and FOUR AND FOUR

The talk map has five bar-level spacings for answer cards. Three are dealt, two are built,
ear-tested and still fenced:

| Spacing | Shape | Dealt? | Weight now |
|---|---|---|---|
| A BAR APART | hook bar 1, air bar 2, answer bar 3 | yes | 60 |
| TWO AND TWO | two bars each | yes | 25 |
| THE LAST BAR | answer saved for bar 4 | yes | 15 |
| ONE AND ONE | one beat of air between call and reply | **no** | — |
| FOUR AND FOUR | hook's 4 bars, then the answer's 4 | **no** | — |

(The weights lean by where the hook's first phrase ends; the figures are the base split.)

**Change:** drop `deal: false` for `one` (ONE AND ONE) and `eight` (FOUR AND FOUR) in
`TALK_SPACE` and re-weight `talkSpacePick` over five. Starting proposal, sanity-check it
against the phrase-end lean rather than bolting on flat weights: ONE AND ONE deserves a
proper share — it is also the only one-beat-of-air gear in the whole system (see the lag
evidence below) — and FOUR AND FOUR is a whole-pattern shape, so a small share. Something
like A BAR APART 40 / ONE AND ONE 25 / TWO AND TWO 20 / THE LAST BAR 10 / FOUR AND FOUR 5
is the shape of it; the exact numbers are yours to land, the two new shares are not.

**Already in place, nothing to build:** both shapes exist and have been TODAY-only since
v1.941; the **ANSWER COMES** chip on the strings tweak page already lists all five and
cycles them by hand (it appears when the strings carry a true answer card); the fitter and
the floor don't care which spacing dealt the card. Pattern B runs the same talk map per
pattern, so B inherits this with no B-specific work.

**Wim's ear is already on record** (blind, 2026-12-18, all five spacings judged):
ONE AND ONE — slight win, 4 stars. FOUR AND FOUR — slight win, 4 stars. THE LAST BAR —
slight win. A BAR APART and TWO AND TWO — the same as dealt. The two undealt spacings are
exactly the two that won. This is not a new taste question; it is a fence that outlived
its verdict by twelve days and some 250 versions.

**Proof expected (dealer change = full gates):**

- Dealer census before/after with the lab: `node tools/lab/strdeal.mjs --n=50` +
  `python3 tools/lab/fitgate.py` while building, `--n=200` once for the commit; keep an
  off-switch in the house style (e.g. `SPACE_OLD`) so the before side is one flag away.
- Report the dealt spacing distribution after (shares land near the intended weights)
  and the hand-over rate: dealt grooves run ~4.3–4.8 hand-overs per 8 bars against the
  records' 2.9 and Wim's 4-star grooves' 2 — dealing ONE AND ONE must not push that up
  materially; if it does, that is a finding, not a detail.
- Scorecard `python3 tools/note-faults/scorecard.py` must stay +0.0; core suite green.
- TODAY ear specimens prepared for Wim *during* the build (ear material during the
  build is house rule): fresh grooves that arrive with ONE AND ONE and with FOUR AND
  FOUR across a few worlds, labelled so he can judge the dealt feel, not the chip.
- One grouped push, version bumped once at publish, per the usual convention.

## What exists today (the conversation stack, so the fence makes sense)

- **The written answer.** Strings can be dealt one of seven hook-derived ways (answer,
  hold, shadow, trade, run, stabs, counter, play-with) plus four seats where another
  instrument takes the answer chair (brass, organ, guitar lick, arp — arp dealt in italo
  only). A true gap answer looks for hook silences of at least a dotted quarter (6 steps),
  starts 1–2 steps after the hook's last note ends, copies the call's rhythm into the gap,
  stops a step before the hook returns. The last gap of the loop is always answered;
  never two answers within two bars. Gap-answer rate is per world and invisible to the
  user (boogie 0.6, live/italo 0.5, french 0.4, cosmic 0.35; 2–5 notes per answer phrase).
- **The fitter** (play time) guarantees an answer never starts inside a sounding hook
  note — offenders move to the nearest free step, never the step just before a hook
  start. This took "answer on top of hook" from the biggest timing fault to ~0.
- **The live echo:** a hook gap of 6+ steps inside a bar with nothing else answering it
  gets one strings echo per bar, starting 1 step into the gap; quiet when a written
  answer, a seat or the vocal covers the gap; off in dark house. Brass seat stabs are
  pushed a 16th ahead of the beat.
- **The hook answering itself:** the CALL & ANSWER chip (hook tweak page, on/off) —
  bar 1 calls, bar 2 rests, bar 3 answers itself (first statement hangs open, second
  comes home), bar 4 rests. Wim asked for it 2026-12-22 ("hook call and response timing
  is too dense as well"). The dealer never turns it on; manual switch only.
- **The vocal.** Each pad gets a song placement role (AUTO, HOOK, ANSWER, DROP, BREAK,
  INTRO/OUTRO, EVERY 4 BARS, OFF); an ANSWER-role pad literally sings the bars between a
  HOOK-role pad's bars — vocal-to-vocal call and response already exists. AUTO assigns by
  filled pads in order (1st HOOK, 2nd ANSWER, 3rd DROP, 4th BREAK, then EVERY; choir pads
  always HOOK); at most one vocal per bar by fixed priority. The **vocal floor** protects
  the singer per phrase: she singing now or starting within 2 steps → the whole hook
  phrase rests; while she sings, answer notes rest too (one held chord tone allowed);
  in her gaps the instrumental answer answers. Floor: vocal > lead > answer > arp; the
  arp plays only where the lead is silent and is cut the step she returns. The booth has
  no answer-tail flow: a take can be marked as a tail in the data, nothing records one.
- **Pattern B** runs the same timing rules as A; its answer derives from its own hook;
  ANSWER COMES is settable on B separately. No timing personality difference today.
- **The user cannot set, anywhere:** the in-bar reply lag (fixed 1–2 steps by
  construction), answer length (fixed by the gap), response density inside a pattern
  (per-world, hidden; the song board's per-tile ON/OFF/THIN is the nearest control and
  covers the whole answer part per tile), overlap (forbidden by design), and trading
  direction with the vocal (the floor only protects her; the hook never answers the
  singer — the strings answer in her gaps, the hook itself just rests).

## The measured evidence (and how it was measured)

**Method, honestly:** the research lane ran no repo code (its fresh clone tripped the
runtime's execution-risk check and was not run, per the standing rule). The app numbers
come from the dealer's deterministic rules read from the code, 157 frozen dealt grooves
stored as data in `src/js/48e-fresh-grooves-*.js` (dealt on v1.950, patterns as written —
before the play-time fitter), and the answer-step lane's recorded lab measurements
(200 dealt grooves). The corpus numbers are a sandboxed parse of the disco reference
MIDIs: 23 named call/response pairs across 17 files, whole songs with sections not
separated, track names are the file makers'. Read with that caution.

- **Every true reply starts 1 step after the call ends.** In the 12 frozen grooves whose
  strings carry a genuine response card: 100% of response onsets fall in hook gaps, 0%
  on top of a hook note, entry lag median **1 step** (a 16th — about an eighth of a
  second at club tempo). Hand-overs 2–4 per 8 bars there; the older lab agrees at
  ~4.3–4.8 after the answer step. Records: 2.9. Wim's 4-star grooves: 2. His low-rated: 11.
- **On-top is the one timing number Wim's stars punish:** answer onsets inside a
  sounding hook note were 3.7% in his 4-star grooves, 23.0% in the ≤2-star ones (23 rated
  grooves). Same-step, flam and busyness showed no such split. The fitter + floor have
  since driven dealt on-top to ~0 — that battle is won; do not reopen it.
- **Where records truly trade, the reply waits one to two beats.** Bad Girls' horns
  answering the lead: 3.4 hand-overs per 8 bars, entry lag median **7 steps (~1¾ beats)**.
  Brass entries across four files (Last Dance, Fantasy, I Will Survive, Got To Be Real):
  median **6 steps (1½ beats)**. Backing vocals mostly sing *with* the lead (61%
  same-onset — harmony, not trading); their true answering entries centre on a 3-step
  lag, spread out to 5–8 steps. Strings in most records are a bed, not a conversation
  partner (34% of string onsets exactly on a lead onset, 26% inside a sounding lead
  note) — which matches the app's design, where only the response cards truly answer.
- **The repo's own feel research** (2026-12-18) agrees: a gap up to half a beat reads as
  displacement; half to one beat urgent; **one to two beats is anticipation with
  momentum — the conversational feel, and about one beat after a vocal locks hardest**;
  over two beats is a dramatic pause.
- **The gap in one line:** the records' replies breathe for 1–2 beats; the app's only
  in-bar reply gear is ¼–½ beat — the displacement/urgent zone — and the 1–2 beat gear
  exists only as whole-bar spacing, with the one-beat spacing (ONE AND ONE) fenced out
  of the dealer despite Wim's verdict. That is why suggestion 1 is the build.

## Later candidates — NOT part of this build (Wim ranks them; do not fold in)

2. **REPLIES lag chip** — STRAIGHT AWAY / AFTER A BEAT / AFTER TWO on the strings tweak
   page next to ANSWER COMES; one parameter (the response start offset in gap answers
   and the live echo, today hard-set to 1 step in; AFTER A BEAT = 4 steps after the call
   ends with a ~8-step minimum gap, AFTER TWO = 8 steps). The biggest measured gap
   between the app and the records, but it is a new control — Wim's call first.
3. **Deal CALL & ANSWER on the hook sometimes** — the flag exists, the chip shows dealt
   state truthfully; hook sections and sparser worlds first; check the strings' gap
   answers and talk map read the aired hook so the two air systems reinforce.
4. **Verse answers quieter, hook answers fuller** — dealer-side: verse sections scale
   the gap-answer rate to ~half and lean spacings wide; hook sections keep today's
   rates. Evidence is medium (Wim's ratings over the corpus — the corpus pass could not
   separate sections); TODAY ear check before it becomes a default.
5. **Let the hook answer the singer** — in a HOOK-role vocal's gaps, the lead may state
   its bar-3-style answer figure instead of the whole phrase resting; the floor already
   computes her silences (that is how the strings know). A feel experiment behind a
   VOCALS-page chip (HOOK ANSWERS HER), judged by ear, kept or dropped on the verdict.
6. **B answers tighter than A** (optional, weakest evidence — design logic only): B's
   derivation steps its spacing one notch tighter (bar apart → one and one, two and
   two → bar apart), and its lag too if 2 lands. A asks wide; B, the lift, answers close.

## Considered and dropped (do not resurrect without new evidence)

- **Deliberate overlap** as a colour: Wim's ratings kill it — on-top is the one number
  that tracks his low scores (23.0% at ≤2 stars vs 3.7% at 4 stars).
- **Per-step answer editing / nudging individual replies:** piano-roll territory,
  against the settled rules. There is no piano-roll editing in this app, ever.
- **More spacing values** (three-bar trades etc.): the five shapes cover the phrase
  geometry; no evidence anything is missing between them.
- **A separate humanise/swing for the answer:** global feel already exists; nothing in
  the measurements points at the answer's micro-timing specifically.
- **Booth answer/ad-lib tails:** a real gap (the data field exists, no flow records
  one), but it is a recording-flow build, not a timing option — it belongs to the
  Stage 4 vocal polish session, not this lane.

## Boundaries for the build

- This handover's build is suggestion 1 only: the two fences and the re-weight.
  Suggestions 2–6 are context for later, listed so they are not lost — each needs
  Wim's ranking before anyone builds it.
- The fitter's no-overlap rule is settled and ear-backed; nothing in this lane touches
  it. No per-step editing, no piano-roll, no new screens.
- If the census shows ONE AND ONE pushing hand-overs up materially, stop and report
  the number rather than tuning around it silently — hand-over rate is one of the
  numbers Wim's stars actually track.
