# Release plan: public by Sunday 2027-01-31 (Wim, 2026-12-31)

Wim has about two hours a week. **No new features before the release** ("No extra features. Just checking out the features").
The month is: listen, fix what the listening finds, listen again, release. His hours go to listening and deciding; building happens in between.
Everything on the open lanes in `HANDOFF.md` that is not finished waits until after the release, unless a test below asks for it.

## The four weeks

| Week | Wim (about 2 h) | Between his sittings |
|---|---|---|
| 1, to 7 Jan | Fifty grooves, part 1: about 25 in the chat, one at a time | The fifty are dealt and rendered (below); his words per groove written down |
| 2, 8 to 14 Jan | Fifty grooves, part 2; then the 10 worst and 5 best again, and yes or no to a ranked fix list | The tally: faults per layer and per world; the fix list, small fixes only |
| 3, 15 to 21 Jan | Songs: the joins of every pack on three good grooves, each song feature on and off; one walk through every feature with a list (works, clear, keep or hide) | The fixes from week 2; the song rule check before he listens |
| 4, 22 to 28 Jan | Twenty new grooves to hear whether the fixes helped; one whole song per world; the release text | Bug fixes only; phones and browsers; a way to send feedback |
| 29 to 31 Jan | Release | Two days of slack |

Anything big a test uncovers goes on the list for after the release, not into this month.

## Part 1: fifty grooves as a random user gets them

- **What:** fifty grooves dealt the way somebody new does it: a world in turn (LIVE 12, BOOGIE, ITALO and HOUSE 11 each, dark HOUSE 5), one of its packs, a random
  card of the dealt ones on every layer. Nothing picked by hand. Tool: `tools/release-test/fifty.py` (seeds from 20261231; app v2.204).
- **How he hears them:** in the chat, one MP3 at a time (8 bars), and we go over what is good and what is not before the next one (his own format).
  Per groove he says: good / can be fixed / bad, which layer is off, and why in a few words.
- **Not an A/B test:** there are no two sides. It asks "where does the app stand", so the grooves play as dealt, hook included.
  Whether a singer is on top (the rule for blind pairs since 2026-12-24) is asked of Wim before the first one goes out.
- **Results:** `docs/listening/release-fifty-2026-12-31.txt`, per groove the cards, the sounds and his words. The frozen grooves are in
  `tools/release-test/data/fifty-2026-12-31.json`; a chat without the MP3s renders them again with `fifty.py --from=` (the same notes, within 1 dB).
- **After:** faults counted per layer and per world, a ranked fix list, the three best grooves kept for part 2.

## Part 2: the songs, quickly

- **Joins, not songs.** A song goes wrong where a tile changes. `tools/release-test/joins.py` renders, for one groove in one pack, only the joins:
  the last two bars of a tile and the first two of the next (the app's own clip render), one after the other in one MP3 with a short gap, and a list
  of which join is which. A song with eight tiles is about a minute.
- **The same three grooves through every pack of their world,** so what differs is the pack.
- **Before he listens, a check from the plan of every song** (same tool, `--check`): how many changes fall inside a tile and at which bar, a layer that
  never plays in the whole song, and whether the PEAK is the fullest tile. A pack that fails is looked at first.
- **Song features one by one,** on and off on the same song: fills, the band ending, the band moves, showtime, the bigger last peak.
- Joins do not tell whether a whole song is too long or dull: one whole song per world in week 4.

## Part 3: the feature walk

One pass through everything a user can reach (BUILD, PATTERN A and B, SONG, vocals, SAMPLE IT, MIX, export, MENU), with a list of three answers per
feature: works / is clear / keep or hide. A feature that is not ready is hidden for the release, not finished in a hurry.

## Before going public

- Nothing in the app or the repo that holds somebody else's recording (the a cappella crate, the radio, the test singer stays private).
- iPhone Safari and one cheap Android next to his own phone.
- A place for feedback, and the text that goes out.
