# The writers (pattern editors) to-do

From the walk of 2026-12-31 (Wim: "asses and look for errors in the pattern editors"): `python3 tools/ui-walk/writer-check.py` presses every button of every
writer once on 360x702, each on a page of its own, on release groove 1 (frozen), and checks: page errors, a page taller than the screen, and whether one UNDO
gives the music back. `--tools` does the same for the TOOLS sheet (run on bass and drums). 122 presses on the six writers, 25 in TOOLS: no page error, no
console error, nothing taller or wider than the screen, every sheet closed.

- [x] v2.207 ONE NOTE TYPED AND UNDONE LEFT THE COPY "EDITED" (bass, chords, answer; found by the walk). A copy plays like its card until a note is edited
  ("judged on the notes alone", 2026-12-20), but it was judged on how the notes are stored: the first key writes a 2-bar card out over four bars, pads every
  event and stamps the chord it was written over; UNDO gave the notes back, not the form. So after one stray key and UNDO the chords of release groove 1 played
  48 notes instead of the card's 52 and the answer lost its card's way of playing. `mineEvKey` (56-mine.js) is the music now; copies saved with the old key
  still count (`mineEvKeyOld`). Tests `a_copy_typed_and_undone_is_untouched` (harness), the walk: 42 "UNDO does not give it back" -> 3 (the BARS button, below).
- [x] v2.207 THE READOUT SAID "STEP 14.299999999999999" with the cursor on a note that starts between two steps (seen in the answer writer on a dealt cosmic
  groove), and the arrows then walked on between the steps. `kpSay` names the step the note sits in; `‹ ›` go to the next whole step.
- [x] v2.208 (Wim: "1. Yes") UNDO COVERS THE LENGTH BUTTON. A tap on 4 BARS / 2 BARS / 1 BAR leaves a step on the writer's undo stack (the notes, the
  length, the bars held aside: `kpBarsSnap`, `kpUndone`, 56b-keypad.js); UNDO gives it back, REDO goes forward again, in all six writers; the old grid reads
  such a step too. Checked in Chrome on the six: tap, UNDO, REDO, UNDO, and an edit plus a tap undone in two steps. Test `undo_covers_the_length_button`.
- [x] v2.209 (Wim: "Yes") A CLEARED BASS IS SILENT. An empty line is stored as one root note (`own: "0 0 1"`, so an empty text never falls back to a dealt
  line); that note came round every two bars and the band walked into it, so CLEAR ALL left three notes playing. `mineSpec` marks an own line without notes
  (`ownEmpty`), the generator plays nothing for it. Chrome, the six writers: CLEAR ALL leaves 0 notes playing in bass, hook, answer, chords and guitar (the
  drums keep their count: the walk counts steps there), two bars play without an error, a typed note plays, UNDO twice gives the music back.
  Test `a_cleared_bass_is_silent`.
- [ ] Seen on the way, not changed: a bass line of your own with notes only in bars 1 and 2 comes round after two bars (`parseBass` makes a 32-step pattern
  when no note starts in bars 3 and 4), while the length button says 4 BARS, every bar its own. The picture does show the repeat, dimmed. Wim's call.
- [x] v2.208 (Wim: "Hmm ok") BASS / HOOK / ANSWER, TOOLS > FILL and FLIP (and MIRROR) with nothing to do say so and leave no empty step for UNDO: "The second
  half of this bar is full already.", "Every note in this bar is the same: nothing to flip.", "This bar reads the same backwards." (ANSWER on bar 1 already
  said why; the walk had pressed the ANSWER layer tab.)
- [x] v2.208 (Wim: "Fix") A message that is up when TOOLS opens, or that a tool says, sits on the TOOLS heading, not over a row of the tools (`toastSeat`).
- [ ] Not walked: ● PLAY IN (recording), taps and drags in the picture, the sheets TOOLS opens (MOOD, BORROW, HUM IT, TAP IT IN, GHOSTS, FULL GRID), TOOLS in
  the chords, guitar, hook and answer writers, the arp designer and the scale-note hook grid, pattern B, and more than one edit in a row.
