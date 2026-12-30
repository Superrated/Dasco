# Lane: TEST DRIVE 4 — trust defects first (2026-12-30, on main v2.199)

## STATUS (2026-12-30, v2.200) — next chat starts here

**Done**
- 2a: four causes. (1) while playing, the tapped card waited for the bar with the old one still gold: the tapped card is the picked one at once and says "Starts on the next bar"
  (that countdown was the unexplained IN badge); (2) UNDO ignored a waiting card: it takes it back; (3) UNDO brought the sound back but not `S.walk.cur`, so the outline stayed on the
  undone card (`snapPart` keeps the card, plus what a card sets besides its pattern, `SNAP_G`); (4) a redraw while the finger was down replaced the button and lost the tap (1 of 6 survived,
  now 6 of 6; `cardHeld`, 46c-walk-screen.js).
- 2b: B's chords did come back; the outline did not. Same fix as (3).
- 2c: the summary reads A in its own place, says "left out" for NONE, has a PATTERN B line; tiles read NONE from the pattern they play (`pbMuted`).
- 3a: the booth says why there is no microphone and what to do (`boothNoMic`). 3b: SHARE only where the browser can share that kind of file (`canShareFile`); a failed second clip no longer
  calls the first one failed. 3c: the clip promises its real length. Section 4: the clip is named like the export.
- 9: the crackle is 5 dB softer at the standard 35% (Wim: "Softer vinyl: -5db standard"). VINTAGE also sets the pitch drift, so its default stayed: only the crackle's curve changed
  (`vinylAmt`), the same at 100%. Bed -56.3 -> -61.3 dBFS RMS, pops -34.6 -> -39.6. It holds for saved grooves and existing phones too.
- 5: cross-checked, none of the named claims is in the current manual or HELP. The version number is in SETTINGS, bottom line.

**Left**: from section 4 the COPY order in MY GROOVES, B's mix sliders without "= A's", a kept loop's tempo in MY LOOPS, STASH after listening, the header before a style is picked, the
FINISH sheet over the pattern bar, a time estimate for renders. Section 8 (noise reduction) is its own build, by ear. Section 6 waits for Wim's ranking.

Read first: CLAUDE.md, docs/HANDOFF.md, `docs/handoffs/call-response.md` (this morning's
handoff, same shape as this one). The manual/HELP truth pass landed in v2.199
(commit `91f4e07a`) — section 5 below depends on it, read that commit before touching
any manual wording.

Wim's word for this handover (2026-12-30): "do a full test of the groovebox. Make some
songs. See what is difficult to use and what is missing." — then, on the report:
"Write it up as a handoff for Claude." The build he wants first is section 2.
Sections 3–5 are fixes in the same spirit, smaller. Section 6 is explicitly NOT a
build list.

## 1. Context — what was driven, and the caveats

A hands-on drive of the live main app, three songs built end to end (wizard → cards →
pattern B → SONG → save → export):

1. **Philly disco** (LIVE DISCO, 116 BPM, D dorian): dug vocal placed HOOK then EVERY
   4 BARS; a dug sample loop replacing the hook; B derived (MY HOOK, CHANGED A BIT)
   with B chords changed to MOODY; PHILLY STRINGS · RADIO EDIT; exported ZIP + MP3.
2. **Dark house** (HOUSE + PHRYGIAN — there is no DARK HOUSE card — 124 BPM): two dug
   vocals (HOOK, and ANSWER with the DIVA sound); sample loop replacing the hook;
   B dealt new (A NEW HOOK) and given its own third vocal (DROP); PARIS FILTER ·
   RADIO EDIT; exported via the SHOW IT OFF clip.
3. **Italo** (ITALO + HARMONIC MINOR, 118 BPM): sample replacing the chords, stashed;
   B a copy of A with B chords changed to GOSPEL LIFT; ITALO NIGHTS · RADIO EDIT;
   exported ZIP.

Pattern B was used throughout and is genuinely separate now (section 7). The pictured
manual was followed literally for song 1. Judged: operation, flow, labels, behaviour
and missing pieces — sound never.

**Caveats Claude needs before weighing any finding:**

- The drive's browser switched profiles mid-run (device → cloud) and the first
  profile's local storage went with it: MY GROOVES in the new profile said "Nothing
  saved yet" and songs 1–2's saves were gone. That is evidence about storage (see 5),
  not an app crash — within one browser, everything persisted.
- Decks are random per session, so a song is not exactly reproducible: song 3 was
  rebuilt from scratch in the new profile via the same route and dealt a different
  deck (GLITTER BEAT, NEON, OCTAVE DISCO, CHOP & RING instead of ITALO DRIVE, BOOGIE
  THIRTEEN, GHOST SCRATCH). Card-level findings below are from the sessions as dealt.
- DELETE was never executed on a real song (only a COPY was a candidate, and it
  survived), and RESTORE could not be tested. Anything below about delete
  confirmation is marked unverified for that reason.
- The drive ran across the v2.199 landing (the manual fix shipped mid-drive). Section
  5's cross-check order exists because of that.

## 2. PRIORITY 1 — trust defects (the build)

The app's standing rule is that controls tell the truth. These three break it, and
they are the ones that make a user distrust every other button.

**a. Card clicks are regularly swallowed — and UNDO then lies about it.**
The first click after a state change often does nothing. Song 3, DRUMS: GHETTO BEAT
was selected; ITALO DRIVE was clicked; GHETTO stayed yellow-selected. UNDO was
pressed and said "Rewind!" — GHETTO stayed. Only a second click on ITALO DRIVE
selected it ("Italo drive beat. Beat set."). The NEXT button (DRUMS → CHORDS) also
needed two clicks once. So a pick can silently not happen, and UNDO's reply claims a
rewind that did not occur. A user cannot tell whether a click or an UNDO did anything.

**b. B-UNDO does not restore B chord changes.**
In songs 1 and 3 a B chord change was made on B's own pages (MOODY in song 1,
GOSPEL LIFT in song 3) and UNDO on B left the change standing — in song 3 UNDO
answered "Rewind!", in song 1 "Nothing to rewind.", and in both cases B kept the new
chords. (B-UNDO is not broken wholesale: UNDO in SONG did bring pattern B back after
REMOVE PATTERN B. The failure is specific to B-side part edits, chords proven.)

**c. WHAT IT KEEPS (the save summary) names things that were not picked — and omits B.**
Song 1: the guitar pick was CLAVE STABS (after RIFF UP + UNDO); the summary said
GUITAR RIFF UP. Song 2: the guitar pick was NONE; the summary said GUITAR STRAT and
the arrangement tiles listed GUITAR. Separately: pattern B appears nowhere in the
summary at all, even though the arrangement uses B's own chords and B's own vocals.
What the summary claims you are keeping is wrong in both directions.

**Proof expected (behaviour change = core suite + real-app verification):**

- For each of a/b/c: a regression test or a scripted tap-sequence in the harness
  that fails before the fix and passes after. For (a) the sequence is the one above:
  pick card X, click card Y once, assert Y is the selection; then UNDO and assert
  the state actually returned. For (b): change B's chords on B's page, UNDO, assert
  B's chords are the pre-change ones. For (c): build the summary from known picks
  (including guitar NONE and a B with its own chords) and assert it names exactly
  those.
- UNDO may only say "Rewind!" when the state actually changed. The identical-snapshot
  rule already exists for knob touches (v2.064: UNDO says "Nothing to rewind." when
  the top snapshot is identical) — extend the same honesty to card picks and B edits
  rather than inventing a second mechanism.
- If a swallowed click turns out to be a real hit-testing or event cause, fix the
  cause; do not paper over it by making the second click "the way it works". The
  manual already stays silent about it (section 5) — the app is the wrong side here.
- One grouped push, version bumped once at publish, per the usual convention.

## 3. PRIORITY 2 — dead ends and false messages

**a. RECORD without a microphone is a dead end with no warning.**
In the booth (SING ANOTHER) the whole explanation is "The microphone is blocked
here." with CHECK AGAIN / PHONE MIC / MY RANGE / NO HEADPHONES / CLOSE. There is no
record button, no word up front that recording needs a microphone, and CHECK AGAIN
does nothing visible. A user without a mic cannot tell whether the browser, the
phone or the app is at fault. Ask: honest up-front wording (recording needs a mic,
said before the user is stuck), and a CHECK AGAIN that visibly re-checks or explains
what it found. Wording/flow only — no new recording route is being asked for.

**b. SHARE fails after the render, and once contradicted itself.**
SHARE MP3 / SHARE ZIP / SHARE JUST THE MIX (WAV) render first and only then say
"Sharing files is not possible in this browser. Use SAVE." Worse, in song 2 the app
first announced "Saved dark-house-test-2-clip.wav" and then "This phone could not
render the clip. ☰ MENU › EXPORT records the whole song." — for a clip that had in
fact downloaded. Ask: capability-check before rendering (hide or disable SHARE where
the browser cannot share files), and one true message per outcome — a file that
downloaded is a success and must be reported as one.

**c. The SHOW IT OFF clip is 19 seconds, not the promised 20.**
Song 2's clip rendered at 19 s against the 20 seconds the surface promises. Either
the render or the promise is off by one; make them agree.

## 4. PRIORITY 3 — smaller truth/clarity items

- **No version number anywhere in the app.** Not in ☰ › SETTINGS (PHONE AUDIO,
  HINTS AGAIN, INSTALL AS AN APP — no version), not in the menu. This drive could
  not report which version it tested. Ask: show the version in Settings or the menu.
- **The "IN" badge on cards is never explained.** Song 2, B-CHORDS: SIX SHUTTLE and
  DEEP GROOVE gained an IN badge while DEEP MEMORY stayed selected. Nothing anywhere
  says what IN means. A line of explanation where the badge appears, or in HELP.
- **COPY in MY GROOVES appears to vanish.** The toast said "Made Philly Night —
  Test 1 copy" and the copy briefly sat at the top of the list; on reopening, it
  seemed gone. It existed — the save counter at song 3 ("7 grooves saved so far":
  3 old + Philly + the copy + Dark House + Italo) proves it. The list's ordering is
  unexplained (newest on top, then Groove 3/2/1). Make the copy findable and the
  ordering legible.
- **B's mix sliders display 0.0 dB without showing B inherits A's levels.** A user
  reads 0.0 as "B starts from nothing". Show the inheritance the way the pattern
  pages show "= A's" state for parts.
- **A kept sample loop was stored at 125 BPM inside a 116 BPM song** (song 1's
  loop, listed in MY LOOPS at 125 BPM). If the loop keeps its source tempo by
  design, the listing should not read as the song's tempo; if it should follow the
  song, it doesn't.
- **STASH is only visible before a loop is auditioned.** On the FLIPS tab it is
  gone — only SAVE LOOP / MY LOOPS remain. A user who auditions first loses the
  stash route without ever seeing it.
- **Export file naming is inconsistent:** the ZIP is "Philly Night Test
  1-116bpm-Ddor.zip", the clip is "dark-house-test-2-clip.wav". One naming scheme.
- **The install prompt interrupts mid-work** ("Take Groove home?", INSTALL /
  NOT NOW) — it appeared during building, not at a natural break.
- **The FINISH sheet covers the A|B|SONG bar**, so "Make pattern B" was not
  clickable while the sheet was up (covered, not absent — but a first-timer reads
  it as missing).
- **The header shows "118 D min" before a style is picked**, while the LIVE DISCO
  card itself says "116 BPM". The pre-pick header state should not state a tempo
  and key as if they were chosen.
- **Renders are long and silent:** ±2.5 minutes for a whole song, ±90 seconds for
  the 20-second clip, progress as a bare percentage ("RENDERING 4% · TAP TO STOP"),
  and the MP3 is only made after the ZIP completes ("MAKING THE MP3 58%"), so SAVE
  MP3 is not ready when the ZIP is. The ask is honesty — a time estimate or a
  progress indication that means something — not a speed promise.

## 5. Manual divergences — CROSS-CHECK AGAINST v2.199 FIRST

The manual/HELP truth pass landed as v2.199 *during* this drive, and song 1 followed
the manual before (and around) that landing. **Check every item below against the
current manual and HELP before touching anything** — some may already be fixed; do
not re-fix what v2.199 already corrected, and do not assume the rest survived.
What the drive found, following the manual literally:

- The manual names styles and a card that do not exist: **DARK HOUSE, COSMIC and
  FUNK SOUL as styles, DEEP RIDE BEAT as a drum card.** Only four styles exist:
  LIVE DISCO, BOOGIE, ITALO, HOUSE; the disco drum deck offers LIVE HATS BEAT /
  SKATE / TRIBAL / ROLLER. (Whether those styles *should* exist is Wim's call —
  section 6. This item is only about the manual naming them as if they do.)
- "Your first beat is a disco four-on-the-floor" — the app itself says at LIVE
  DISCO: "Not four-on-the-floor. It's a two-step." One of the two is wrong; the
  app's own coach line is the one a first-timer hears second.
- The manual implies the card you want is in the deck ("the card you want is in
  the deck" / "You chose the chords" as a guided pick). Decks are random per
  session; the named card can simply not be dealt — it happened in this drive,
  twice, including on a rebuild of the same song.
- SAVE is described as "your song is safe forever". Storage is local to the
  browser: the drive's profile switch wiped every save ("Nothing saved yet").
  The manual already says elsewhere that START NEW wipes the slate; the forever
  claim is the side that is wrong.
- "STASH a loop" is presented as a standing option; in the app STASH exists only
  on the dig screen before a loop is auditioned (see section 4).
- The manual's walk does not mention that the first tap after picking a style can
  be swallowed (section 2a). That is an app bug, not a wording gap — it is listed
  here only so nobody "fixes" it by documenting it.

For each surviving item: fix whichever side is wrong — wording to match the app,
or (where the app contradicts its own coach lines) the app to match itself. Do not
add the missing styles to satisfy the manual; that decision is not this handoff's.

## 6. MISSING — later candidates for Wim to rank (NOT part of any build here)

Listed so they are not lost. None of these is authorised by this handover; each
needs Wim's ranking before anyone builds it.

- **Library portability.** No account, no export/import of the groove library;
  SAVE is browser-local storage only. The drive lost three finished songs to a
  browser-profile switch. (The "safe forever" wording is section 5; the feature
  itself is this candidate.)
- **DARK HOUSE / COSMIC / FUNK SOUL as real styles.** The manual already speaks of
  them; today dark house is hand-built from HOUSE + a scale (song 2). If they
  should exist as styles, that is a world/pack decision for Wim.
- **A fuller B listing in the save summary.** That B is *invisible* in WHAT IT
  KEEPS is the defect (section 2c). How much of B to list — its chords, vocals,
  per-part state — is design, and belongs with Wim.
- **SOLO on the VOCALS and SAMPLE mix rows.** They have MUTE only; every other row
  has SOLO. (v2.199 documented this as-is in the manual; making it consistent is
  a design call, not a truth fix.)
- **Search/filter in MY GROOVES, MY LOOPS and MY STASH.** Scrolling only, today;
  the libraries grow into the dozens fast.
- **Quick compare of a replaced part vs its sample** — audition the sample alone,
  or A/B it against the part it replaces, without leaving the FLIPS tab.
- **Delete confirmation and an undo/trash for deletes.** Whether a confirmation
  exists is unverified (DELETE was never executed on a real song in this drive);
  a trash/undo for deletions does not exist as far as the drive could see.

## 7. What got better — do not re-break

These landed since the earlier drives and the drive leaned on all of them:

- **Pattern B is a real pattern now** — the biggest improvement. Own pages via the
  A|B|SONG bar and the PATTERNS panel; born by derivation (MY HOOK, CHANGED A BIT),
  copy (A COPY OF A) or a fresh deal (A NEW HOOK); B chords proven separate (song 3,
  twice: B = GOSPEL LIFT while A stayed BOOGIE THIRTEEN, then NEON); B vocals
  separate (song 2: A shows 2 vocals, B shows 3, with their own placements); B OFF
  via REMOVE PATTERN B and back via UNDO in SONG. The only B hole found is 2b.
- **The booth's vocal side:** per-vocal EDIT with sounds (CLEAN/TUNED/DIVA/HARMONY/
  CHOIR/CHOPS/ROBOT/DREAMY/RADIO), AUTO-TUNE and FINE TUNE sliders, placement per
  vocal (WHERE THEY PLAY: HOOK / EVERY 4 BARS / DROP …). DIG A VOCAL works and is
  quick ("DIGGING… from old free records"). Small blemishes, recorded not promoted:
  the dig pool repeats (the same dug vocal appeared in songs 1 and 2), an artist
  name arrived garbled once, and a kept loop's name did not always match the dug
  track (track "Crazy For You", loop named "DJ Waybig - City Life (TDC025)").
- **SAMPLE IT:** STASH, SAVE LOOP under your own name, MY LOOPS / MY STASH as a
  findable library, and a kept loop survives leaving and returning to the page.
- **SONG:** EDIT TILE (LESS/MORE/BREAK/SURPRISE, WHO/SOUND/IN+OUT/EXTRAS), LOOP
  TILE, the shape graph ("Good shape: the break dips, each hook lifts, the peak is
  biggest."), a clear LENGTH/PACK choice.
- **Export:** the sound-check readout ("Sound check: loudest peak −1,3 dB, average
  level −15,4 dB. Healthy level, no clipping.", LOUDNESS −14,1 LUFS · PEAK −1,1
  dBTP) and the SHOW IT OFF clip mode next to the whole-song export.
- **Everyday jobs that simply work:** rename (name field in the SAVE window),
  BACK mid-wizard keeps choices, a saved groove is findable again at the top of
  MY GROOVES with its date. The desktop-width view also works well (cards in a
  grid, mix and arrangement side by side).

## 8. ADDED 2026-12-30, at Wim's word — SAMPLER NOISE REDUCTION (a requested feature)

This section was not in the drive and is not a drive finding. Wim asked for it
after the drive, on the measurement below: "Add a noise reduction feature in
the handoff for the sampler." (2026-12-30.) It is a build in its own right,
separate from section 2's — and it is not one of section 6's rank-later
candidates; do not file it there.

**Why.** On 2026-12-30 an exported song (the drive's Italo song, section 1)
was measured end to end, file and code. The dug loop that formed the song's
chord part carries its source record's surface noise at band level: it rides
only ~20–40 dB under the music and repeats with the loop, and it is the
dominant background noise in the export — the thing a listener hears as "the
track is noisy". The app's own noise beds are far below it: the VINTAGE vinyl
bed (`45-sounds.js`, `vinylOn()`/`vinylLevel()`, gain `S.vint × 0.09`) sits at
≈ −56 dBFS RMS at its 35% default, and the GRIT tape hiss (`40-audio.js`,
gain `S.grit × 0.006`) at ≈ −67 dBFS at its 0.3 default; both are in exports
and neither explains what is heard. The sampler's VINYL knob
(`49a-sampler.js`) only *adds* character — crackle, wow/flutter — and is off
by default. Nothing anywhere in the app can take a dug record's noise *away*.
That is the gap this feature fills.

**The feature.**

- One amount control for a kept sample loop, on the loop's existing tweak
  surface next to VINYL. Amount only — no threshold knobs, no per-band
  anything. The name must say what it does: NOISE REDUCTION or CLEAN UP are
  the candidates; refine to the app's naming conventions if needed, but a
  first-timer must read it and know.
- It targets the record's surface noise — the hiss and crackle *between* the
  music — not the music itself. The known failure mode is over-reduction:
  warble and musical-noise artefacts once the music's own quiet detail gets
  eaten. The useful range, and wherever the cap sits, are set by that failure
  mode — not by how much noise can be removed on paper.
- **Non-destructive**, the same house rule as booth tuning: the raw dug audio
  is never altered. The amount is stored per loop and applied at playback
  *and* in the export render — what exports is what the user heard.
- **Default OFF.** A dug record keeps its character unless the user cleans
  it. Not automatic on dig, not a master-chain effect: per loop, the user's
  choice, like VINYL beside it.
- **Scope: sampler loops.** Dug vocals ride a sibling path. Whether they get
  the same control is **Wim's call** — an open question for him, flagged
  here, not a decision this handoff makes.

**Proof expected (this changes sound = full gates).**

- Before/after measurement on real dug loops: the noise floor in the loop's
  gaps down by a stated amount, *and* the music bands and transients measured
  intact. Report both sides — a noise drop alone proves nothing.
- Export render-time impact reported. The processing is offline; if it costs
  real seconds per song, say how many.
- Ear specimens prepared for Wim *during* the build: the same loop, in a song
  context, at off / half / full. He sets the shipped default behaviour and
  the cap by ear.
- No scorecard claim — the sample path is outside the scorecard; do not cite
  it either way.

## 9. ADDED 2026-12-30, at Wim's word — VINTAGE DEFAULT: LOWER THE STANDARD VINYL BED

This section was not in the drive either. It came out of the same 2026-12-30
noise investigation as section 8 — Wim's word: "Add to handoff: vinyl crackle
background standard should be lower." (2026-12-30.) Like section 8, it is a
small build of its own, separate from section 2's, and not one of section 6's
rank-later candidates.

**The ask.** The app's vinyl crackle background is too present at its
standard setting. The DEFAULT level should be lower. Wim has not named a
number: the exact value is set by his ear from the specimens below — not by
you, and not by this document.

**Current state (measured 2026-12-30, code + file).** VINTAGE lives on the
MASTER page. Its bed — a looping rumble, surface hiss and ~12 crackle pops a
second — feeds the whole master (`45-sounds.js`, `vinylOn()`/`vinylLevel()`,
gain `S.vint × 0.09`) and is in exports. The shipped default is 35%: there
the bed measures ≈ −56 dBFS RMS, the hiss alone ≈ −65 dBFS, and the pops
peak at ≈ −30 dBFS — the pops are the most audible part. At 100% the bed
reaches ≈ −47 dBFS with pops at ≈ −21 dBFS. (Section 8 stands: this bed was
NOT the dominant noise in the drive's export — the dug loop was. This section
is not a defect claim; it is Wim setting the standard level of a dressing he
can hear.)

**What changes.** The standard/default value only. The knob, its range and
its maximum stay exactly as they are — anyone who wants more vinyl can still
dial it up. This is a default change, not a cap.

**The persistence question — answer it, don't silently decide it.** VINTAGE
is a persistent per-phone setting. State in your report whether lowering the
default changes only fresh installs or also values already stored on
existing phones, and which of those you implemented. If the honest
implementation needs Wim's choice between the two, ask him — do not guess.

**Proof expected (this changes sound = full gates).**

- Measurement of the bed at the new default, same method as the numbers
  above: bed RMS and pop peaks, in dBFS.
- Ear specimens prepared for Wim *during* the build: the same groove
  exported at the current 35% default and at two lower candidates you
  propose (the 10–20% region is the obvious place to look). Wim picks the
  new standard by ear.
- Scorecard +0.0 expected — this moves a bed level, no notes. If the
  scorecard moves, that is a finding to report, not to absorb.

## Boundaries for the build

- Section 2 is the build. Sections 3–4 are fixes in the same truth-telling spirit;
  if they cannot ride in the same grouped push, say so rather than silently
  dropping them. Section 5 is conditional on the cross-check. Section 6 is not a
  build list — do not fold any of it in.
- No behaviour in section 3–5 may change dealt notes or sound; these are flow,
  wording and state-honesty fixes. Section 2a's root cause is the one unknown —
  if it turns out to touch the dealing path, stop and report before widening.
- Wim's ear is not needed for any of this; his eyes are. Real-app screenshots or a
  scripted drive over the fixed sequences are the proof he will want for 2a/2b.
