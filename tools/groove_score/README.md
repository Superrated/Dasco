# Disco Groove Score (dev tool, not part of the app)

A 0-to-1 score for an 8-bar BUILD groove: 0 = broken, ~0.35 = correct but bland, ~0.9 = written by the research rules.

    python3 build.py && (cd dist && python3 -m http.server 8765 &)
    python3 tools/groove_score/render.py renders        # 33 grooves (3 per pack): mix, stems and the played notes
    python3 tools/groove_score/score2.py 'renders/*/'   # scores -> renders/scores2.json
    python3 tools/groove_score/calibrate.py renders     # the anchors and the broken controls must still land where they should

Needs playwright, numpy, scipy, essentia (pip).

- **score.py**: competence (v1): on the grid, four on the floor, backbeat, offbeat hats, medium syncopation, bass between the kicks,
  density, parts leaving room (loud hits only; muted guitar chops are rhythm), loop repeats, in harmony (scale or the bar's chord),
  mud, hook heard, kick/bass low end, Essentia danceability. Four deal-breakers cap the score.
- **score2.py**: excellence on top: bass (notes a bar, octaves, thirds, root on the kick, gives way to the clap, short and long,
  question and answer), drums (hats, phrase marks), chords (off-beat comping, root left to the bass, voice leading, out of the bass's way),
  hook (notes, space, range, steps, repeat with a change, in the gaps), the band (alive, not copy-paste). Every check names its source:
  the research doc, Wim's bassline ratings, the Song Analyzer reference songs, or published research.
- **anchors.py**: hand-written GREAT / MEDIOCRE grooves that fix the scale (CAL in score2.py); **controls_lib.py**: broken grooves.
