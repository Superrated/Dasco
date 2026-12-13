# AI vocals — concept + proof of concept (Claude, 2026-12-13)

Goal (Wim): an amateur gets a decent sung vocal hook on a Dasco groove, really
simply. Proof of concept: `tools/ai-vocal-poc/index.html`, live at
https://superrated.github.io/Dasco/tools/ai-vocal-poc/ (GitHub Pages; outside
the app's `src`, no app change).

## What the market offers (checked 2026-12-13)
- **Notes + lyrics → singing as a web API: none found.** Mature singing
  synthesis (Synthesizer V, VOCALOID, ACE Studio) is desktop/native; their EULAs
  are read as ruling out a web back end. Open source (DiffSinger, SoulX-Singer)
  needs a server GPU; nothing runs in a phone browser yet.
- **Voice conversion of a guide vocal: works now.** Kits.ai has a public REST
  API (multipart upload `voiceModelId` + `soundFile`, async job, optional
  `conversionStrength`, `modelVolumeMix`, `pitchShift`), royalty-free voices
  and its own trained voices. Conversion keeps the guide's notes, timing and
  words and swaps the voice — exactly what a groove app needs. Audimee offers a
  similar API. RVC is the open-source equivalent (self-hosted).
- **Song generators with lyrics** (ElevenLabs Music: `composition_plan` with
  lyric chunks, durations, styles; Lyria, Mureka): they write their own melody
  and return a full mix, no vocal stem listed — usable only with a separation
  step (Kits also has a vocal-separation API) and with no control of the notes.

## The design (three lanes, one result)
Every lane ends the same way: a dry vocal WAV that starts on bar 1, one loop
or one song long, on a VOCALS pad — the shape Dasco's vocal layer already loads.

1. **Demo singer → AI voice** (no singing needed): Dasco's own vocal melody +
   the user's words, one syllable per note → an offline formant "demo singer"
   renders a robotic guide → voice conversion makes it a singer. Proven in the
   PoC up to the conversion call. Weak spot: consonants and word clarity of the
   guide; conversion copies them. Better guides later: a speech-synth
   (browser VITS/Piper) cut to syllables and pitch-shifted onto the notes.
2. **Your take → AI voice**: hum or sing over the groove (count-in, melody as a
   quiet tone, headphones), convert. Best quality today; the vocal package's
   "Lane 2" already exports takes for this by hand.
3. **AI writes the hook** (later, optional): a song generator with lyrics and
   the groove's tempo/key/style, then vocal separation, then the same fit step.

## How it would sit in the app (proposal, for Wim to decide)
VOCALS step → one button **AI SINGER** on an empty pad → sheet: words (prefilled
from the vocal plan), "use my voice / use the demo singer", a voice picker
(3-6 voices that suit disco, chosen by Wim's ears), GO. The pad fills when the
job returns (30-90 s). The key: the user's own Kits key in settings (never in
the public code); costs are the user's.

## Open questions the PoC must answer on Wim's phone
- Does Kits accept calls from a web page (CORS)? If not: a tiny proxy
  (e.g. a Cloudflare Worker) that forwards the call with the user's key.
- Which output field holds the audio (the docs don't say; the PoC searches the
  job JSON for an audio link) and the real job time and cost per loop.
- Is the demo-singer guide good enough for conversion, or must users hum?
- Licence: the app is PolyForm Noncommercial; check Kits' voice terms before
  anyone shares exported songs.

## Not in scope
No change to the shipped vocal layer (Knipoog's lane). No key, account or
proxy in the repo.

## Update 2026-12-13 evening: SoulX-Singer (Wim's pick to explore)

Wim's target: the app hands over the groove info, the lyrics, the sung rhythm and the style, and gets a vocal back. That is singing voice synthesis (score in, vocal out).

- SoulX-Singer (Soul-AILab, Apache-2.0, released 2026-02): zero-shot singing synthesis. Score mode needs NO recording: a target metadata JSON (per note: duration s, word, ARPAbet phonemes `en_…`, MIDI pitch, type 1 rest / 2 note / 3 slur) plus a prompt clip (≤30 s reference singer = the style/timbre) and that clip's metadata. Target ≤60 s per call. English, Mandarin, Cantonese.
- Checked in the code (cli/inference.py, soulxsinger.py): `control="score"` uses `note_pitch` and ignores f0, so Dasco's notes are enough. Every phoneme in our word list is in SoulX's phone set.
- Runs on a CUDA GPU (no VRAM figure published). Not runnable in this sandbox (Hugging Face blocked). Free public demo: Hugging Face Space Soul-AILab/SoulX-Singer (web UI takes prompt audio + prompt metadata + target metadata JSON).
- PoC: `tools/ai-vocal-poc/` button 4 writes the target JSON from the groove's melody and the lyrics (word list `cmu.json`, 14.6k words from CMUdict; unknown words are sung as "ooh" and reported). Multi-note words are split by syllable (to-night → T-AH0 | N-AY1-T).
- Path to the app if the free test sounds good: Dasco → JSON + chosen voice clip → a GPU server running SoulX (rented on demand, or Wim's PC) → WAV back, aligned on bar 1, onto a vocal pad. Vocal layer stays Knipoog's lane.

- `tools/ai-vocal-poc/` button 4 now calls the free Hugging Face demo itself (gradio client 2.9.0 vendored in `vendor/`, MIT; reference singer `en_prompt.mp3/.json` from the SoulX-Singer repo, Apache-2.0). Untested past the connect step here: Hugging Face is blocked in the sandbox.
