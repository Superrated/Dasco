# Drums: what 223 disco records play (2026-12-23)

Source: the private MIDI corpus (Dascopriv), channel 10, the records left after `tools/corpus-clean`. A pattern counts for a record when at least 15 % of its
bars play it. Transcriptions are quantised: this says where hits are, nothing about swing, ghost notes or loudness.

| lane | pattern (16 steps) | records |
|---|---|---|
| kick | `X...X...X...X...` | 104 |
| kick | `X.......X.......` | 48 |
| kick | `X......XX.......` / `X.....X.X.......` / `X.....X.X.....X.` / `X...X...X...X.X.` | 12 / 10 / 9 / 8 |
| snare | 2 and 4 | 177 |
| snare | 2 and 4 + the last 16th / 2, 10, 13 / 2, 8, 13 | 8 / 4 / 3 |
| clap | 2 and 4 / only 4 | 79 / 13 |
| closed hat | 8ths / 16ths / beats / 8ths without the last | 78 / 29 / 26 / 17 |
| closed hat | `XX..` / `X.XX` / offbeats | 13 / 10 / 7 |
| open hat | last offbeat / every offbeat / the and of 2 and 4 | 54 / 48 / 5 |

The app before v2.111: 72-79 % of its bars one closed hat pattern, 78-90 % the open hat of those five records, 39 different beats in 750 cards.
After: no hat pattern above about 45 % in any world (NY, where the records do the same), about 480 different beats in 750 cards.
Code: `src/js/24a-drum-ways.js` (hats, pickups, claps, BUSY), `DRUM_REC` in `src/js/20-part-basics.js` (13 new beats). Listening items: `drumways-*`.

Ears over counts: Wim preferred the old hats in three blind tests (`docs/listening/chat-2026-12-23-drums.txt`), so since v2.116 three dealt cards in four play those
(`HAT_HOME`), the other fourth the hats above. Do not raise that share without a new listening test. About 330 different beats in 750 cards.
