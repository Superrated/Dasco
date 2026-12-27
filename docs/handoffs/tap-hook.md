# Lane: TAP THE HOOK — you write the hook, Dasco makes it fit (decided by Wim, 2026-12-19 12:33: "Yes")

Read first: CLAUDE.md, docs/HANDOFF.md, this file, `docs/handoffs/hook-generator.md` (the shape filler and why), and
`docs/archive/reports/hook-surprise-2026-12-19.md`. Starts after MAIN PUBLISH is done (pull main/beta first).

## Why

The hook is the ceiling (records through Dasco, 2026-12-19). Generated hooks lost to the hand-written cards (13 to 3);
cleaner notes (the shape filler) and a math model of surprise did not pick Wim's winners. What makes a hook good is a human
choice. Wim: "Maybe another route. You just tap or hum the hook." His idea fits the shape-card design exactly: a hook's
identity is its rhythm and its shape, which a tap can capture; the shape filler (`src/js/47h-shapefill.js`) writes the
pitches for each groove's scale and chords, which it does measurably well (hook trouble roughly halved in every world).
The product reading: a band rehearsal where YOU bring the idea and the band makes it fit.

## The plan (stage 1 = TAP; hum comes later)

1. **TAP IT on the hook step**: the groove plays (bass + drums at least), the user taps the hook over 2 or 4 bars; taps
   snap to the 16th grid; a pause of a few seconds starts over (as `tapSheet` in 46e-editors-finish.js does today: reuse
   its pad and timing, `seedTap`). Two-bar takes repeat to four with the bar-4 turn the cards use (`hookShape`).
2. **The shape**: the height of each tap on the pad (low / middle / high, or a few lanes) gives up / down / repeat. No height
   = a default contour (repeat on the beat notes, step up into phrase ends), so a plain rhythm tap still makes a melody.
   Note lengths: until the next tap, capped (a long hold = a long note).
3. **The fill**: the tapped rhythm + contour become a hook pattern in today's format, filled for the groove by the shape
   filler. Needed in the filler: tapped cards are eligible (today `shapeFillCard` skips `H.own` and needs `SHAPEFILL_ON`):
   a tapped card always fills, whatever the flag. Landing notes = the tapped notes on beats and the long ones.
4. **Keep it**: saves as one of your own cards (56-mine.js), editable in the hook writer; an edited note pins its pitch
   (the open "how a user edit is kept" question of Phase 4b: decide with Wim).
5. **Sound and fit**: the hook's sound as dealt; the strings/answer and the talk map read the new pattern like any card.

Rules: no scrolling, the pad fits the phone; a new button means `SGT_HINTS` (46i-hints.js) in the same change; TODAY items
for the sound side (a tapped-rhythm card filled vs the dealt card is a taste test, built from a few recorded tap takes, on
fresh grooves); the scorecard for anything that changes dealt sound (a tapped hook does not change the deal).

## Later (stage 2): HUM IT for the shape

`humSheet` (48-rolledit.js) already turns four hummed bars into hook notes; the hum-to-bassline was dropped because exact
pitches from a phone mic are unreliable. Read only the hum's rhythm and its up / down / same, then fill: far more robust.

## Done when

Wim can tap a hook in under a minute that he wants to hear again, and it fits every groove he moves it to.
