# Lane handoff: two read-only checks (opened 2026-12-17 evening)

No app change. Output = a short report in `docs/`, pushed to beta.

1. **Strings `tones`, style by style.** `data/v2/strings.json` declares each strings card as `chord` (plays the
   chord's root / third / top / pedal) or `key` (a written line in the scale), guessed from where its pattern lives.
   Verify in the code what each of the 62 styles really reads for its pitch (23-string-moves.js, 50d-str-follow.js,
   50i-strpass.js, 50-sequencer.js; `strWritten`, `STR_TAIL`, `STR_OST`), correct `tools/cards/declare.json`, run
   `node tools/cards/convert.mjs`. Report: the styles that were declared wrong, and which strings cards follow the
   chord, stay in the key, or listen to the hook.
2. **Other software.** The research exists: `docs/score-engine.md`, "Ideas from other software (researched
   2026-12-17)". The check: which of those ideas apply to how a rewritten hook card should fit the chords (tension
   notes on weak beats, resolution on strong ones), in one page for the hook rewrite lane. No new note language
   (Wim, 2026-12-17: not needed; do not re-propose).
