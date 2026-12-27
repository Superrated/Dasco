# Groove lab

Deal and measure grooves in Node, no browser: about 0.25 s per groove, deterministic per seed (a groove depends only
on its seed; dealing twice gives byte-identical notes).

    node tools/lab/deal.mjs --n=1000 [--seed0=1000] [--pre='FLAG_OLD=true'] > /tmp/deal.json

**Run sizes (2026-12-18, faster testing):** while building, `--n=50` (deal.mjs / strdeal.mjs: ~15 s); the commit's numbers
from one `--n=200` run at the end. A 50-groove number moves by about a point from noise; judge direction there, size at 200.

`deal.mjs` deals like a user (random Sound World and pack, a random card of the dealt four per layer), plans 8 bars
note-for-note with `PLAN_ONLY` and writes one row per note: `[part, step, len (16ths), midi, vel, chord index,
chord pitch classes]`, plus kick/snare/hat hits. `--pre` runs JS before dealing (set a flag for an A/B; use the same
seeds on both sides).

Node = playback (2026-12-17, ARND finished): `python3 tools/lab/parity.py` plans every frozen groove in Chrome (the
scorecard's voiced plan, twice) and in Node, note for note. 24/24 equal, Chrome repeatable 24/24. Run it after any
change to the voices or the note path: a note decision that reads audio state, or runs only with a ctx / MI, shows
up here first.

Measurements (Python, standard library only):

| script | measures |
|---|---|
| `coh.py dasco|corpus in.json out.json` | vertical intervals between layers: semitone rubs, minor 9ths, tritones, doubling |
| `tritone.py deal.json` | where the tritones come from: layer pairs, chord-tone status, worst cards |
| `midimix.py dasco|corpus ...` | register lanes, octave crowding, hook on top, hook doubling, out-of-key notes, notes held over chord changes |
| `peak.py MIDI_DIR` | the reference corpus measured on its **peak sections** only (needs the corpus, not in this repo) |
| `beforeafter.py before.json after.json` | one table for two deals on the same seeds: per part out-of-key, held over a change (pooled), cross-layer rubs and tritones, grooves changed |
| `strings_held.mjs` (Node) | strings held over a chord change, judged on the chord track by `legal()` (spelled / colour / illegal, turn window apart); deals itself |
| `bass_legal.mjs` (Node) | every bass note judged on the chord track by `legal()`, per class (long / short figure tone / approach / band device / pedal / ghost — the bass pass's gates); deals itself |
| `gtr_legal.mjs` (Node) | every guitar tone judged on the chord track by `legal()`, per class (chop / ring / pop / line note / band devices), attack and ring; deals itself |
| `parity.py` | Node plan vs Chrome playback on the frozen grooves (needs `python3 build.py` and Chrome) |
| `matrix.mjs` + `matrix.py` + `matrix_report.py` | every hook card in every scale (portability) and every hook x strings pair planned together; ranked tables (`docs/archive/reports/card-upgrade-stage1b.md`) |
| `corpus_strings_check.py CORPUS_MIDI_DIR` | how many corpus files have a strings part we can name |
| `sidequest/` | the note-system check's scripts (`docs/archive/reports/note-system-check-2026-12-17.md`) |
| `scoreboard.py A.json B.json` | **the scoreboard** (align-to-corpus plan): per world, dealt grooves against the records, distance in spreads, per group, furthest measures, `--save` / `--vs` before-after, `--write-bands`; `sh tools/lab/board.sh` deals the 200 fixed seeds and runs it |
| `corpus_naming_check.py MIDI_DIR` | how each record's tracks were named (instrument, why) and how often the naming rests on a guess |
| `strdeal.mjs` + `fitgate.py` | the strings step as dealt: four cards planned over each groove; the answer fitter's gate per world (starts inside a hook note, rubs against held hook notes, hand-overs) |
| `pick_fresh.py 'FLAG_OLD=true' --part=hstr` | ranks the free fresh grooves (f1..fN) by how much a flagged change moves the judged part: where to put a new TODAY item |
| `recordfit.py score deal.json [--vs b.json]` | **RECORD FIT** (2026-12-18): per layer, how record-like it is with its band (0..1), a small model fitted on the corpus sections (`recordfit.py train SECTIONS8.json` refits `recordfit.json`, numbers only); picks the real layer out of 4 on unseen records 69% (chance 25%); lowest / highest cards; a diagnostic, not a gate (did not follow Wim's 23 stars) |
| `keys_layers.mjs` + `keys_layers.py` | the chords layer at every stage of its path (library, written, GEN, knobs, `balance()`, fit, sequencer read, played), per card class, with why read hits went silent; `--world=live --n=200` (chords batch 2 stage A) |
| `dasco_same_ruler.py` | Dasco grooves measured with the corpus analyser's own `metrics()` (`corpus_analyze.py`) |

## Look at any groove: `notes.mjs` + `look.py` (2026-12-17)

One door to the note roll of every groove we talk about, and one viewer with the reference bands.

    node tools/lab/notes.mjs rated saved seed:1000+20 > /tmp/n.json     # Wim's rated grooves (r1..r23, stars + comment),
                                                                        # the TODAY grooves (w18, r21, ...), dealt seeds
    node tools/lab/notes.mjs rated --pre='SOME_FLAG=true' > /tmp/b.json # the same grooves in another flag state
    python3 tools/lab/look.py /tmp/n.json                  # one line per groove, every metric, ! = past the band's limit
    python3 tools/lab/look.py /tmp/n.json r4               # one groove: numbers next to records / 4★ / ≤2★ / dealt, and
                                                           # the fault list with bar.beat.16th, parts and pitches
    python3 tools/lab/look.py /tmp/n.json r4 --roll --parts=lead,hstr --bars=1-4    # + the piano roll (O on the grid, > late, < early)
    python3 tools/lab/look.py /tmp/n.json --vs /tmp/b.json # before/after per metric, and how many grooves changed
    python3 tools/lab/look.py /tmp/n.json --by=stars       # group averages (stars, world, lead, hstr)
    python3 tools/lab/look.py /tmp/n.json --json           # the metrics for another script

Interplay between parts (`interplay.py`, 2026-12-18): who starts when and who answers whom, 23 measures on the 16th grid.

    python3 tools/lab/look.py /tmp/n.json --set=interplay            # the list with the interplay columns (--by, --vs too)
    python3 tools/lab/look.py /tmp/n.json r7 --grid --bars=1-4       # who starts when: one row per part, x start, - sounding
    python3 tools/lab/look.py /tmp/n.json r7                         # one groove: the interplay table sits under the notes table,
                                                                     # pile-ups / strings on top of the hook / fills join the fault list

Bands: records (8-bar full-action sections, below), Wim's 4 / 3 / 2-or-fewer stars and 200 dealt grooves (`refs.json`,
`"set": "interplay"`), with the rank correlation to his stars. No limits, so interplay never flags.

More detail (`detail.py`, 2026-12-18): six more sets for `--set=`: shape, hook, bassline, feel, registers, harmony (77 measures;
harmony reads its chords from the notes, rough). Report: `docs/listening/detail-2026-12-18.md`.

The small app (`viewer/build.py` + `viewer/index.html`): piano roll per groove with playback in test tones, flags, trends, heat
maps of where notes land, a page per measure.

    python3 tools/lab/viewer/build.py OUT --dealt deal.json --records sections8.json --rated rated.json   # OUT outside this repo
    (cd OUT && python3 -m http.server)        # or publish the three files as a private artifact

Records on the same ruler: `corpus_sections.py CORPUS/midi > sections8.json` cuts one 8-bar full-action section per
record (the 8 bars in a row where the most parts play) in deal.mjs's row format, so `look.py` reads it like any
groove file. The corpus and the sections stay outside this public repo; only numbers measured on them go in. What followed his stars on
the 23 rated grooves: `docs/listening/interplay-2026-12-18.md`.

`look.py` reuses `coh.py` (intervals between layers), `midimix.py` (doubling, hook on top, crowding, registers) and
`hookstr.py` (hook x strings); the bands live in `refs.json` (records' peaks, Wim's 4★ and ≤2★, 1,000 dealt). It reads
any `deal.mjs` output too. A flag is "past the limit", not "Wim hears it": every rated groove carries at least one.
The corpus itself is not in the repo; its numbers enter through `refs.json` (add a band there when a corpus run
produces one). `hookstr.py` = the hook x strings report per card; `room_table.py` = each card's home register.

The reference MIDI corpus is not in this repo: it lives in Wim's private repo `Superrated/Dascopriv` (since 2026-12-18: the
full `Corpus_and_metrics` zip under `corpus/` and `metrics/`, and the 8-bar full-action sections in `sections/sections8.json`).
Add that repo to the chat to use it; never copy MIDI or sections from it into this public repo. Results of the 2026-12-17 runs:
`docs/diagnosis-2026-12-17.md`, `docs/premise-faults.md`, `docs/music-guide.md` Part 7.
