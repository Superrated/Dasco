# Ear tests: render real audio from saved grooves, in Chrome (2026-12-17)

Blind WAV pairs sent in the chat worked far better than TODAY items (Wim heard differences there he could not hear in
the sheet). These scripts render 8 bars of a saved groove through the app's own offline export (`exportFast('devloop')`,
48 kHz) via Playwright, with any JS change applied first. Run from the repo root after `python3 build.py`.
They were written fast during the 2026-12-17 session: read before use, paths may need a touch.

| script | does |
|---|---|
| `render_build.py` | renders a groove with a chosen set of parts (build-up: drums+bass, +keys, +guitar, +hook, +strings; or solos) |
| `render_hook.py` | renders variants of one groove (STEPS list: name, parts, kick tune, variant key handled in the JS) |
| `render_strings_role.py [outdir]` | #18 with three roles for the strings against the hook (octave lower / only in the hook's rests / one held note per chord) |
| `hooklevel.py fixtures.json lo hi out.json` | per groove: loudness (BS.1770 K-weighted, gated) of band-without-hook, hook alone, full mix |
| `spec.py` / `spec2.py` | level, spectral centroid, energy per band, tuning of spectral peaks per file |
| `f0.py file fmin fmax` | pitch tracking (YIN) of a solo render: attack scoop, held pitch, vibrato width per note |
| `roll.mjs` | the notes of a saved groove in two flag states, for a piano-roll diff |

Blind protocol: render A and B, copy them to `X.wav` / `Y.wav` with a seeded coin, keep the key in a file, ask
"X, Y or same, and how strongly?". Two renders of the SAME settings differ in tiny random details (audio dice), so
tell Wim to listen for the change, not for timing. A slight pick is inside the noise (a one-note control got one).
