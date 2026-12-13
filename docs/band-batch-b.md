# Band Batch B — the band all over the app

Spec copied from the workspace 2026-12-13, when Wim reassigned this
batch from Claude to Knipoog ("Start working on integrating the band
characters"). §1 below is the band bible: it ships inside this batch
and every hint, reaction and screen draws from it.

Base: Band Batch A (v1.752) — per-animal drawn sprite sheets,
walk-header faces, SOLO pictogram, MIX faces, welcome strip. This
batch builds on those assets; it does not redraw the band.


Principle: **charm is behaviour, not decoration.** A face in a corner is
wallpaper; a band member who reacts is a character. Charm lives in
moments of a second or two, then the screen is clean again.

## 1. The band bible (write first, ship inside the batch)

One page, seven members, three fixed traits each — instrument,
temperament, way of speaking. Every hint, reaction and future screen
draws from this page so the characters never drift.

- **Sergeant Groove** (dog, bass) — the guide and bandleader. Warm,
  plain-spoken, encouraging; the only one who explains. Existing voice
  (140 sgtSay sites) stays the reference.
- **Otto** (octopus, drums) — terse, dry, counts everything. Speaks in
  short bursts, often just numbers. Never excited, which is the joke.
- **Mambo** (monkey, congas/percussion) — unbothered, laid-back, last
  to arrive and first to nap. Everything is "fine, man".
- **Professor Rhodes** (owl, keys) — pedantic, proud of harmony. Names
  chords correctly and corrects others. ("A ninth, if you please.")
- **Foxy** (fox, guitar) — sly, playful, a little vain about the chank.
  70s diva glam in artwork (Wim's standing note: the female members are
  confident, alluring, tasteful).
- **Lola** (flamingo, hook/vocals) — the diva. Confident, warm,
  encouraging to singers because she *is* the singer. Coaches VOCALS.
- **Odette** (swan, strings) — serene, dramatic, speaks rarely and in
  images. A held note is a held breath.

Artwork rules (settled, do not reopen): drawn/generated pixel band
only, per-animal sprite sheets generated individually, never code-drawn
(Wim rejected that at v1.499/v1.500). Female members: 70s disco-diva
glam, tasteful.

## 2. Reactions (build first — biggest charm per euro)

The band hears what the user hears. Triggers, all from state the app
already has:

- **Playing:** while a layer sounds, its owner's face animates on the
  beat (2–3 sprite frames: bob/nod/sway per instrument). Driven by the
  sequencer clock, transform-only animation.
- **Good deal:** when a dealt groove passes the clash floor cleanly
  (item 3's machinery gives this for free), a one-second celebration
  from whoever leads the groove.

  > **Audit note (2026-12-13, Knipoog): STALE — do not build as
  > written.** Item 3's clash floor was measured uncorrelated with
  > rendered clash (Spearman 0.133) and never shipped. Substitute
  > Wim decided 2026-12-13: celebrations happen ONLY when a card
  > earns ★ favourite in pickCommit (kept twice) — a real signal
  > the app already has — and they are not held: they ship in this
  > batch on that trigger. No groove-complete celebration. The one
  > honest negative signal is a picked card's `_clash` flag from
  > dealFit's busyClash (density clash, scarcity cases only).
- **Rough deal:** a wince from the member whose part clashes most —
  doubles as a teaching signal for beginners.
- **Idle:** after ~45 s without a tap, one member (rotating) dozes or
  yawns; any tap wakes the screen instantly.
- **Recording:** on the SING sheet, Lola leans in while a take runs.

Guardrail: reactions never block input, never loop longer than ~2 s
(except the subtle playing-bob), and are off in LIGHT if they cost
measurable ms — charm never eats the performance budget.

## 3. Voices (build second)

- Hint authorship moves to the step owner: VOCALS hints in Lola's
  voice, KEYS in Rhodes', DRUMS in Otto's, PERC in Mambo's, GUITAR in
  Foxy's, STRINGS in Odette's, BASS and general guidance stay Sgt.
- Implementation: extend the SGT_HINTS pattern with a per-member hint
  table; the header face already shows the owner, the text now matches
  the face. Covering test updates in the same commit (sgt_hints test
  family).
- Volume discipline: members speak on their own step and in their
  moments only. Sgt remains the most-heard voice — he is the guide.

## 4. Presence (build third)

- **STYLE screen:** the band on a small stage strip, lit in the dealt
  world's colour — the world you pick is the band playing it. (One of
  Wim's five original STYLE ideas; only if it survives the no-scroll,
  one-screen rule at 360 px — otherwise skip, do not force it.)
- **Song tiles:** faces of the members who play in that tile on the
  tile itself, so an arrangement reads as who is on stage when.
- **Finish screen:** the band takes a bow, named — each member's name
  appears as they bow. The existing anonymous video stays only if the
  bow can ride on it; otherwise stills from the sprite sheets.
- **Small states:** loading = Otto counts in ("one, two —"); empty
  library = Sgt shrug frame; export done = brief band applause frames.
  No new screens, no new navigation.

## 5. Verification & shipping

- CLAUDE.md as always: one version, covering tests, SGT_HINTS test
  updated for the voice tables.
- Per-screen real-app screenshots delivered to Wim for verdict before
  the batch is called done (the STYLE-lane workflow) — welcome, walk
  header mid-play, VOCALS, song tiles, finish.
- PERF check: sprite animation must be invisible in the LIGHT budget;
  measure before/after on the harness, state the delta in the commit.
- Not tested by definition: how it *feels* on the phone — that is
  Wim's verdict on the screenshots and the live build.

## Out of scope

No new band members, no redraw of approved art, no voice acting/audio
speech, no band mini-games, no changes to dealing or sound. This batch
is presence and personality only.
