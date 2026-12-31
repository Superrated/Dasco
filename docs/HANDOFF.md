# Groove: where the app is NOW

The one file every chat reads first. Keep it under 15 KB: replace lines, no per-version sections. Reports go in commit messages and `docs/todo/`, history is in
`docs/archive/handoffs/` (search it, don't read it). The app is called **Groove** on screen; the repo is still Dasco.

## How Wim works

- Phone only, short messages with typos, often a screenshot with a red circle. Work out what the circle touches before you act.
- Not a developer: say what he sees and hears, no code words. Result first, short.
- He sends the next wish while you work: finish it or fold it in, and answer every question he asked.
- A question gets a measured answer and a recommendation. Taste (what goes, what stays) is his: a ranked list, then wait for his yes.
- "Rate this layer" = scores and a ranked list; he says go.
- Publish to main without asking, +.001 each time. Show a picture of a changed screen at 360x702.
- Bigger batches: group related fixes in one push. Ask only about taste, consequential or destructive choices.

## Direction

**Fun first** (Wim, 2026-12-20): a groovebox first; happy accidents, an idea generator. Star ratings are not a target. No performance pads.
Plan: `docs/ROADMAP.md` (SOUND and SONG side by side). Why: `docs/master-plan.md`, `docs/plan-of-attack.md`.
**Public release 2027-01-31** (Wim, 2026-12-31): about two hours a week of his, **no new features until then**, only testing what is there and small fixes:
`docs/release-plan.md`. Fifty grooves are dealt like a random user and frozen (`tools/release-test/fifty.py`, `data/fifty-2026-12-31.json`); he hears them in the
chat one at a time, his words in `docs/listening/release-fifty-2026-12-31.txt` (none yet). The songs go by their joins (`tools/release-test/joins.py`, `--check`).

## Now

**The groove**
- **Pattern B is a full pattern** (v2.186-188): `PATTERN A | B | SONG` in the header (`patGo`), own loop (`49l`), vocals (`49m`), chords (`49n`) and UNDO; SAME AS A. Shared on
  purpose: style, key, scale, tempo, swing. Detail: `docs/todo/song-mode-todo.md`.
- **The band moves** (`50s-band-moves.js`, `GMOVE_OFF`): a finished groove builds over 8 bars. Switch in MENU > FLOURISHES. Wim, blind: "a spot on".
- **Showtime** (`50r-showtime.js`): a show move at bar 8 (relay, harmony, hook run; `SHOW_OUT` holds the two that lost). WILD (chords > PATTERN) is off until tapped.
- **HOOK MOVE** (`HKMOVE`, 45-sounds.js; `HKMOVE_OFF` = still): eight held hook sounds breathe slowly. Wim said "do it" on 2026-12-30 without naming a side, so not
  judged blind (items `hkmove-*`). **No extra phone load** (Wim, same day: "I dont want to use more phone resources"): measure with `tools/hook-params/perf-move.mjs`.
- **The dealer remembers** (`46n-dealmem.js`): cards and sounds from the last twelve deals come up less often.
- **Dark HOUSE** (`46l-night.js`, `46m-night-sounds.js`): the second character of HOUSE, with its own cards, sounds and four packs. Its second batch of cards and its packs are not judged yet.
- **A held chord keeps its shape** (`keysShape`, 00-core.js; `KSHAPE_OFF` = as before): a chord held a beat or longer keeps three notes where the keys' two guards left a
  bare whole tone. From the release test's groove 1; Wim, blind on that groove: "B" = three notes (2026-12-31). Items `kshape-*` for more grooves if wanted.
- **Pads move** (`padMoveDeal`, 46j-lfo.js; `PADMOVE_OFF` = as before): a chords card dealt on a held sound switches the chords' LFO on as a gentle LATE TREMOLO
  (a held chord starts to tremble). New deals only. The band's 8-bar move steps aside only for a filter LFO now. Tried and dropped the same day: filter
  breathing plus a deeper PUMP ("Both pads move"). Wim on a pair of release groove 25: "Keep it", without naming a side, so not judged blind (items `padmove-*`).
- **STAYS / RIDES** (`RIDES_OLD`): a hook keeps its tune over the chords or moves with them; the card's role picks. Bass and strings have no per-note ride yet.
- **Chords before bass** in the walk. Two chords in a bar: `S.half[slot]`; use `slotAtS(bar, bs)` for "the chord at this step". The home anchor: `S.ancV` 2 = new grooves.
- Scale tapped after the chords: `scaleFitSlots` swaps a chord that turns sour.

- **LIBRARY and MINE are two doors** on the cards page (v2.203): LIBRARY = every card under one type (`libType`, `LIB_NAMES`, 56-mine.js; a new card needs a type), MINE = your own.
  Every knob needs a line in `KNOB_D` (test `library_by_type`). MASTER opens with four sliders (`S.mstMore`).

**Vocals**
- One page with two halves, record and what you have; THE BOOTH (`44h-booth.js`) is the only place to sing. Words are off until asked for. AUTO-TUNE has an amount slider,
  ROBOT and WILD go further. HUM (hook and bass) reads high voices too. List: `docs/todo/vocals-layer-todo.md`.

**Samples**
- SAMPLE IT: LOOP / FLIPS / TWEAK (`49i-basics-flips.js`), RADIO (`49j`), MOVE (`49k`: needs the recording in memory, so not after closing the app). The music crates dig in
  netlabels only (`DIGOPEN_OLD`). Lane: `docs/handoffs/sampler.md`.

**The song**
- Packs measured with a singer and refined (2026-12-25): `PKRET_OLD`, `PKVERSE_OLD`, `PKORD_OLD`, `PKLONG_OLD`. Wim said go without a listening test, so not judged by his ear.
- Smaller verse, bigger last peak (`30c-contrast.js`). Export at three loudness levels (`58e-loud.js`), MP3 320, an effects stem.

**The screens**
- **Tweak page** (`46d-tweak.js`): MAIN = the sound (`TAB_MAIN`), PATTERN = what it plays, MIX = effects, LFO, WOW (`TAB_MIX`). DECAY is an envelope, LENGTH is note length.
- **The writers walked** (2026-12-31, `tools/ui-walk/writer-check.py`): every button once, no error; fixed: a note typed and undone left the copy
  "edited", a step readout with a fraction, UNDO passed the length button by, idle tools said nothing, a cleared bass still played. Open in `docs/todo/writers-todo.md`: a 2-bar bass line that comes round under 4 BARS, and what was not walked.
- **Writers** (`56b-keypad.js`): one top row, picture, arrows / zoom / BARS / PLAY IN, keys. Exceptions with the old grid: the arp designer and scale-note hook cards (`MINE_WS`).
- HOW IT WORKS (nine short pages) links to the manual with pictures: `manual/index.html`, written by `tools/manual.py`. Both truth-checked claim by claim against the app (v2.199: walk order, MP3 outside the zip, no-headphones silence, vocals per pattern, tempo-dependent LENGTH); a moved button means changing both texts.
- Long lists in groups (`groupSheet`). Pop-ups open at the bottom, one rule for DONE / CLOSE / CANCEL in `sheet()`.
- The silent phone test at first start (`70e-phone-test.js`). The latency half of that idea is not built.
- Saved grooves are packed: always go through `crateList` / `crateWrite`.

## Waits for Wim's ear

One at a time in the chat, with a singer in it.
- The home anchor (`anckey-f139-live`, `anckey-f123-french`). In ITALO he slightly preferred the tune hanging on chord 1; if these agree: `S.ancV = 0` for new grooves (`newLoop`).
- The packs above; dark HOUSE's second cards and packs; HUM and the sampler with his own voice and records.
- Asked him, no answer yet: all five dark basses came out SAME (too alike?). SURPRISE ME waits for his go.
- `TODAY_NOW` (`48a-today-items.js`) is the machine's list of what can be rendered.

## Open lanes (`docs/handoffs/`, read NEXT CHAT STARTS HERE first)

| Lane | Where it stands |
|---|---|
| `fun-first.md` | MUTATE is built (`50n-mutate.js`); next SURPRISE ME and keeping an accident as a card |
| `scale-deal.md` | stage 2 built (`SCALEW_OLD`, `MAJHOME_OFF`); next his ear, then stage 3 |
| `sound-ten.md` | 1, 2 and 5 are in; the rest not built |
| `sound-banks.md` | stages 1-5 done; 6 waits for the Juno ratings |
| `juno.md` | eleven upgraded hook sounds, not dealt; his ear |
| `chords-batch2.md` | stages B, C, C2, D built, each behind its flag; his ear |
| `record-fit.md` | the judge works on hook deals and all redeals (`RFIT_*`); the wider bass repair was declined |
| `answer-step.md` | stages 1-5 built; the call and response editor is queued in the master plan |
| `hook-generator.md`, `hook-grammar.md` | fifty grammar hooks are dealt (`21d`); the shape filler (`SHAPEFILL_ON`) is not yet a win by ear |
| `sampler.md` | see above; next his picks from the lane file |
| `call-response.md` | done: five spacings, dealt on every answering card (v2.203, `ANS_SPACED`), button ANSWER COMES |
| `test-drive.md` | the trust defects are fixed (v2.200); next the smaller items, then noise reduction for sampled loops |
| `cleanup.md` | code and docs tidied 2026-12-27; left: steadier Chrome tests |
| `tap-hook.md` | parked (Wim, 2026-12-19) |

Also unjudged: physical brass (`BRPHYS_OLD`, `brphys-*`).

**The ceiling is the notes, not the sound** (`docs/listening/records-through-dasco-2026-12-19.md`): real records' notes on our sounds sound good; what gives our own away is the hook
and the parts not locking together.

## Decided: do not propose or redo

- Gone for good: hold gestures, scrolling, SAVE MY SOUND, the DOUBLED and OVER CHORDS buttons, step arrows and counter, a second dice, tapping a rhythm, the vocal wizard and the old
  SING sheet, the drums' PATTERN tab. The drums keep their eight knobs on MAIN.
- Lost by ear: BASS CHARACTER, TOUCH, automatic balance per groove, pattern B by itself in the verses, hooks an octave lower, a calmer ITALO, percussion variations per hit, less
  low-mid under a busy bass. Numbers: `docs/listening/`.
- Set aside: the start screen with humming and DUM IT (`HUM_ON`, one switch brings them back).
- Letting ratings steer the dealer: rejected. The worst-groove floor: measured, does not predict clashes, not shipped. Harmony phase 2: failed its gate; judge per world before any retry.
- Raw generated hook cards stay out of the library.
- 32 kHz in LIGHT: decided (2026-12-14). Drum-room trim in LIGHT: not decided, leave it. More phone-market research: closed.
- The brute-force study (`tools/brute-force/`): do its cross-check first if it is ever resumed. SOLO research: a report, nothing built.

## Standing rules

- **The MIDI corpus is no source for feel** (Wim, 2026-12-13): no timing, swing, velocity or ghost-note targets from it. Feel comes from his ears.
- **Hook numbers:** `docs/corpus-hooks-unguessed-2026-12-19.md` and `tools/lab/bands_hook_real.json`, not the older guessed "lead". Hook density follows his ears.
- **Old grooves need not play as before** (Wim, 2026-12-17: "Disregard compatibility with previous versions"). One note system, no old path kept for old saves.
- **Before trusting a number,** define the real outcome and check the number against full renders and ears. When they disagree, the number loses.
- Fix the actual patch or source, never a layer on top that compensates.
- Patterns stay 4 bars; variation lives inside the pattern or in how it is played.
- The guitar is a disco chank track: do not thin it. Chord stabs stay stabs, also when the guitar plays.
- When the hook plays chords, the guitar plays single notes.

## Traps

- Many short-phone rules stop at `max-height: 700px` or 720: a screen that fits 640 and 844 can be broken on his 702. Check with `tools/ui-walk/`.
- Moving or removing a button touches the hints (`46i-hints.js`), `mutate.test.mjs` (knob lists) and tests that look for it on its old page (`knob_value_mapping`,
  `tweak_page_honesty_batch`, `one_dice_tweak`).
- `STR_GROUPS` looks like a screen list but weighs the string deal (`strBaseW`).
- Drum pads react to pointer events, not `.click()`. A hook dealt in a test can open another writer: use `mineStart('lead', false)`.
- `mi-worklet.js` changed? Prove the voices: `node tools/lab/voice-diff.mjs <old worklet>`. The quickcheck also times the synths; that figure moves by itself when the machine is busy.
- `tools/lab/parity.py` read 10 of 24 on v2.101: Node plays about 16 chord notes per groove that Chrome does not. Look at that before trusting the scorecard's chords line.
- Flaky by design (random deals): `no_strong_beat_clashes`, `record_fit_redeal_today_items`, and what is in `tests/known-reds.txt`.
- `git fetch` updates only main here; for beta: `git fetch -q origin beta:refs/remotes/origin/beta`.
- The build stops when one function name exists in two files.
- The test tools (48a to 48e) are not in the app file: they load as `dev.js` when opened. App code that names them needs `typeof` first; test: `an_ordinary_phone`.
- Deleting code: a name used once may still be used inside its own declaration. Check for undefined names over all files joined, not per file.

## Not in this repo, on purpose

It is public. Strategy and money documents are in Wim's own workspace; the MIDI corpus, the singer and the lane tools in the private repo `Dascopriv`. Missing something? Ask Wim, don't
rebuild it.
