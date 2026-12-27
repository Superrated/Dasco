# Package B — Social snippet export (owner: Claude)

Research + spec package. **No build until Wim's go-ahead on the
spec.** One proof render is part of the deliverable. Stops before
pushing whenever a build eventually happens (see `INDEX.md`).

## Outcome

A spec for a **SNIPPET export** — pick a section of the song, get a
vertical video + audio at platform loudness, ready to post — that
Wim can approve, amend, or park in one read. Plus one proof render
from a real groove showing the format is achievable, with the
in-app cost stated honestly next to it.

## Origin

Wim, editor lane, 2026-12-14 09:16: "look into a song export for
social media snippets — what could be useful?" This package is
that look, done properly before anything is built.

## Research half — what creators actually post

Answer from primary sources (platform help pages / creator docs,
dated — these norms move), not from blog folklore:

- **Geometry:** vertical 9:16 (1080×1920) is the default for
  TikTok / Reels / Shorts; note where 1:1 or 4:5 still appear and
  whether one master geometry can serve all three.
- **Lengths:** the cut lengths creators actually use per platform
  (hook-length cuts — 15 / 30 / 60 s territory) and each platform's
  stated maximums. Dasco's unit is the song section; the spec maps
  sections to lengths, not the other way round.
- **Loudness:** platform normalisation targets as published or as
  measured by credible sources (the commonly cited figure is
  ≈ −14 LUFS integrated with true peak ≈ −1 dBTP — verify, date,
  and source it per platform; if a platform doesn't publish, say
  so). Dasco already owns a BS.1770 measurement in-app (the
  export's own `loudNew/loudPush/loudDone`), so hitting a stated
  target is a gain write, not new machinery.
- **Conventions:** on-screen text (hook lyric line, song title,
  artist name), captions, waveform/audiogram vs performance visual
  vs static cover — what music posts in this genre actually look
  like, and which of those Dasco can generate from its own assets
  without a camera.
- **The field:** what the music apps themselves offer as share/
  export-to-social flows (BandLab, FL Studio Mobile, Koala and
  peers) — formats, lengths, whether it's video at all.

## What Dasco can render from its own machinery

Established facts the spec builds on:

- The **offline export renderer** already renders any part of a
  song to audio off the live engine (the export pack path); a
  section-length render at a chosen loudness is existing
  machinery, not research.
- **Song sections are named** in the arrangement (the lead sheet
  already prints them as rehearsal marks), so "pick a section" is
  a picker over things the app already knows — verse/chorus/drop
  by name, plus a custom bar range if the spec argues for it.
- The app has a **band stage visual**: the finish screen's band
  scene (drawn members on a stage plate, animated per member).
  Note its state honestly in the spec: a refreshed stage scene is
  in Knipoog's publisher queue (band batch) — the spec should
  design against "a stage visual exists" without depending on
  which version of it has landed, and flag the dependency.
- **Lyrics exist** for vocal parts (the app's lyric lines), so the
  hook-caption convention is satisfiable from app data when the
  section has a vocal; instrumental sections need a title/section
  caption instead — the spec covers both.

## The honest constraints (the spec must price these, not wave at them)

- **Video assembly in a PWA on a phone is the hard part.** Audio
  is solved; muxing 1080×1920 video is not a WebAudio problem.
  Cost the real routes: canvas capture + MediaRecorder (realtime
  — a 30 s clip takes 30 s and can drop frames), WebCodecs (check
  current Chrome-on-Android support from primary sources), or
  frame-render + in-page mux (memory on a mid phone). State which
  route the spec proposes and its measured or estimated cost on a
  mid-range phone (Galaxy A56 class is the house reference).
- **File sizes:** a 30 s 1080×1920 clip at a sane bitrate is
  ~10–20 MB. State the spec's bitrate/geometry choice and the
  resulting size; if a smaller geometry serves the platforms,
  prefer it and say why.
- **Render time is a UX fact:** if a snippet takes a minute to
  produce on the reference phone, the spec says so and designs
  the wait (progress in words, backgroundable, cancellable) —
  no silent spinners.
- The **proof render may be produced on the bench** (offline
  tooling) to prove the format; it must be labelled as a bench
  proof, with the in-app route's cost stated separately. A bench
  render does not prove the phone can do it.

## Spec shape (the deliverable)

A SNIPPET entry in the export flow:

- Pick a **section by name** (or the whole groove loop), length
  presets in words where a choice exists.
- **Canvas:** vertical 9:16; the band/stage visual performing the
  section (or the spec's argued alternative), song title, the
  hook lyric line or section name as caption — in the app's own
  visual language, no new design system.
- **Audio:** the section mix rendered offline, gained to the
  platform loudness target the research settled, true-peak safe.
- **Output:** one .mp4, named for the song + section, going
  through the same share/save path as the existing export pack.
- Everything the user sees is words, not numbers (the house UI
  rule); loudness figures live in the spec and the dev sheets.

## Guardrails

- Research first, spec second, **build only on Wim's explicit
  go-ahead after the spec** — a spec he parks is a successful
  outcome, not a failed one.
- No new visual/design language; reuse the stage scene and the
  app's type/colours.
- Platform claims carry dated primary sources; anything unsourced
  is labelled an estimate or dropped.
- Keep it a product feature spec — how the clip is made and what
  it costs, nothing about marketing strategy.

## Acceptance

1. The research section answers geometry / lengths / loudness /
   conventions / field, each with dated sources or an explicit
   "not published" where that's the truth.
2. The spec covers: section picking, canvas, audio target,
   output path, the video-assembly route with its cost on the
   reference phone class, file size, and the wait design.
3. **One proof render:** ~30 s, 9:16, from a real Dasco groove —
   audio loudness measured and stated against the spec's target,
   labelled bench-proof or in-app according to how it was made.
4. Wim's go-ahead (or park) on the spec is recorded in HANDOFF;
   no build starts before it.
