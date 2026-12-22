# SOUND BANKS — one entry per sound, one bank per layer

Wim, 2026-12-20. Started as HOOK BANK ("Make it a 64 index bank"), then: banks for all layers? shared banks? -> "Is this
not getting a bit complicated? A more elegant and simple solution please" -> **a bank per layer, built from shared
entries** ("Yes"). Also: every engine works the same way, new engines plug in easily, no percussion (drums and perc
stay out).

## The problem

The id was never the problem: Wim never sees it, and the shown name (`n`) is a separate field. The problem is that a
sound's data is scattered: patch table, polish passes, LEAD_TRIM_323, LEAD_PARTNER, PERF_PROF, WARM_SND, world sound
lists, deal fallbacks, data/hooks.json, TODAY items. Changing or upgrading one sound means editing ~10 places in 18 files.

## Three rules

1. **One sound = one entry.** Everything about a sound lives in its entry: `engine`, its values, `n` (name), level
   trim, partner voice, CPU cost (perf profile, LIGHT version), and nothing else holds per-sound data.
2. **Everything points at the entry; entries never move.** Grooves, cards, worlds, TODAY items and tests use the key.
   Upgrading a sound (a TAL winner) = changing its entry. Nothing to translate, old grooves keep working.
3. **A bank is just a list of entry keys** (up to 64, 8 x 8 in the picker, no scrolling). One entry can sit in
   several banks.

**A bank per layer:** HOOK, BASS, KEYS, STRINGS, GUITAR (drums and perc stay out). The layer's picker shows its bank;
the dealer deals from the layer's own bank (the world picks from that list). A sound shared by two layers (a Juno pad in
KEYS and STRINGS) is one entry in two lists: upgrade once, both change. Today: hook 57, bass 21, keys 19, strings 17,
guitar 13; the hook bank is the only full one.

**Engines:** an entry names its engine (`hook` HookVoice, `dx`, `inst` page-side HOOK_INST incl. RHODES, `syn` HOOK_SYN,
`phys` PhysBrass, the bass, keys, strings and guitar voices). Each engine is one small adapter (play, prep, render for
the level trim). A new engine = one adapter + its entries; nothing else changes.

**Loaded banks** (LOAD BANK: .pjunoxl/.pref, later .syx): a file becomes new entries plus one bank list, shown as an
extra page on every layer whose engine can play them. User entries live in IndexedDB, never dealt; built-in entries
are read-only (an edit saves a copy as a user entry). A groove using a bank that is not loaded falls back to the
layer's default sound.

**Not now** (add only when a real sound needs it): layered/combi sounds, shared macro knobs across engines, per-layer
trims for shared entries, sample-based entries.

## NEXT CHAT STARTS HERE

**Stages 1-5 on beta (v1.993-v1.997).** Left: stage 6, the TAL winners into their entries, which waits for Wim's
ratings of the `juno-up-*` TODAY items (a win: copy the `<id>T` entry's `v` over the old sound's `v`, keep the old key
and its partner/trim unless the item said otherwise; a loss: delete the `<id>T` entry and its TODAY item stays rated).
Later, when wanted: a Juno-106 .syx reader for LOAD BANK (parse the 18-byte patch into the same Juno object as
`toJuno`, then `toPatch`), the layer engines' dispatch into `play()`, the special cases listed under stage 1 and 3.

**What stage 5 did:** LOAD BANK (`src/js/56c-load-bank.js`): in the hook's SOUND sheet, BANK A (Dasco's) / BANK B ·
YOURS. BANK B has LOAD FILES (TAL-U-NO-LX .pjunoxl / .pref, several at once) and CLEAR. Each preset becomes an entry
`u/<name>` (engine hook, `user: 1`), up to 64, 8 groups of 8 in load order (B-g-n); the same name again replaces it
(grooves keep their sound). Level: an OfflineAudioContext renders each patch and JUNO POLY on one phrase through the
worklet's own HookVoice and sets `out` to match, trim = JUNO POLY's. The hook rule's cut x0.7 applies (HOOKCUT_BASE)
as for every hook sound. Kept in localStorage `dd_bankB` (not IndexedDB: ~30 KB, needed at boot before a groove reads
its sound). Never dealt (not in BANKS.hook / SOUNDS.lead); picked in TWEAK and MY CARDS (both open this sheet). A
groove naming a B sound that is not loaded plays the default hook sound (hkMap). The TAL reader is one block in the app
file; `tools/juno/tal.mjs` evaluates it (same output, checked). Chrome test `load_bank_b`.

**What stage 4 did:** the SOUND sheet (`sndSheet`, 46c-walk-screen.js) of a layer with a bank shows its groups on top
(4 x 2 tabs, the current sound's group marked with a dot) and the chosen group's 8 slots (2 x 4: name + address A-g-n;
a free slot is a disabled dash); the selected slot is gold outline + tint (DONE stays the one gold fill). Drums and
percussion keep the plain list. No new layer button, so SGT_HINTS is unchanged. Chrome test `sound_bank_picker`
(360 x 740: 8 + 8 buttons, opens on the sound's group, a slot picks, free slots disabled, no scrolling).

**What stage 3 did (gate: `tools/sound-bank/state3.mjs` before/after equal for 41 tables, seeded deals byte-equal,
scorecard +0.0):** the strings (21 entries incl. the 4 ANSWER seats), guitar (14), bass (24) and keys (19) sounds are
entries `'<part>/<id>'` (the id a groove stores for that part; bass and strings both have a `juno`). Each layer has its
`BANKS.<part>` (by role) and SOUNDS.<part> = `bankRows(part)`. The moved tables are views (`sndView(part, field)`,
`sndList(part, flag)`): STRP, TRIM.hstr/chank/bass/keys, LPMUL.*, STR_LV, STR_BODY, STR_SUSTAINING, STR_DECAYING,
HSTR_SKIP, DEAL_CUR.*, GTRP (+ STRAT moved with it), GTR_AMP_RIG, GTR_FAV, BITE_SND, KEYS_CHAR, PKEYS, KSPACE_DEF,
KAMP_DEF, KPH_DEF, KEYS_SKIP, SUSTAIN, KM_EP = KFX_EP (one flag `ep`), KM_CLAV, KFX_PIANO, KROLL_SET, KWIDE_SET. The
field list of each layer is in the comment above its block in `44f-entries.js`. Tool: `tools/sound-bank/move.py <part>`
with `layers.py` (one-time, kept as the record; `jsobj.py` splits a JS object literal as source text).
Only two lists changed order (STR_BODY, STR_DECAYING: read with includes only). Left in place on purpose: KEYFN (the
keys voice dispatch), KEYS_FAM and BED_KEYS_SND (dealer lists whose order and repeats ARE the deal), 45-sounds.js's
inline keys phaser table (same values as KPH_DEF), DEAL_CUR.lead and DEAL_BAN's whistle/guiro/vibra, the worklet's own
tables (BENV, STRPATCH, LEADP: engine internals). The layer engines (`str`, `gtr`, `bass`, `keys`) are labels: their
dispatch moves into `play()` when a layer is next touched.

**What stage 2 did (gate: seeded deals byte-equal, `fresh_grooves.mjs --n=30` before/after; state gate equal):**
`BANKS.hook` in `44f-entries.js`: 8 groups x 8 slots of entry keys by role (57 sounds, 7 free slots; acidline and
synclead stay entries but out of the bank, as they were out of SOUNDS.lead). SOUNDS.lead = the bank's members in the
entries' order (so deals do not move). LEAD_SKIP and WARM_SND are views of the entry flags `nodeal` / `warm`. Helpers
`bankKeys`, `bankHas`, `bankSlot` ('A-2-1'). World lead lists stay world data (a world's ordered taste: rewriting them
as groups would change every deal); test `sound_banks_hook_bank_is_the_offered_list` keeps them inside the bank. Cards
(data/hooks.json) keep naming entry keys: keys never move, so nothing needed translating (the old slot plan's step).
DEAL_BAN still holds `whistle` with other layers' bans: it goes when those layers are entries (stage 3).

**What stage 1 did (gate: all equal):**
- One entry per hook sound: `{e: engine, v: patch values, trim, partner, lay, oct, prof, cand}`. HOOK2, LEAD_PARTNER,
  LEAD_LAYER, LEAD_OCT, PERF_PROF and LEAD_TRIM_323 are views built from SND at the bottom of the file (same objects:
  the live-flag passes change the entry). The hook keys' share of TRIM.lead (dxbell, kalimba, housepiano, supersaw,
  fmpluck) is in the entry's trim (TRIM.lead keeps only old fallback ids).
- The v1.323-v1.763 polish passes and the DX base64 decode are baked into `v` (`tools/sound-bank/bake.mjs`, the one-time
  run on v1.992, kept as the record; it cannot run again: the passes are gone). Values like `cut: 2025.0000000000002` are
  the passes' exact float results, kept for bit-identity; rounding them is a sound change (render check first).
- Still at load in 45-sounds.js (live A/B flags): the patch-cut fixes (`VOXCUT_OLD` ...), the hook rule's x0.7
  (`HOOKDOWN_OLD`), THICK (`THICK_ON`; it now writes the entry's partner too).
- Engines: `SOUND_ENGINES` = hook, dx (worklet), clav, hpiano (page-side `play`, moved out of leadNote verbatim); each
  has `prep` (the DX decode). An engine is one adapter; leadNote asks the entry's engine.
- `44g-tal-upgrades.js` is gone: the 11 `<id>T` are entries with `cand: 1` (never offered; SOUNDS.lead skips them),
  baked with the polish as they were rated. `tools/juno/upgrade.mjs` now writes raw values to `tools/juno/upgrade-out.json`.
- Gate: `node tools/sound-bank/state.mjs` before/after byte-equal (every hook patch, partner, layer, oct, prof, summed
  trim, SOUNDS.lead, LPMUL, HOOKCUT_BASE, THICK_OLD, and the same after flipping THICK_ON, HOOKDOWN_OLD and the four
  patch-cut flags); `tools/juno/same.mjs` all 75 bit-identical; scorecard +0.0; harness `sound_entries` (views = entries,
  every hook key in cards, worlds, WARM_SND, HOOK_MAP, SOUNDS.lead, TODAY tone / hooksnd items and saved grooves resolves).
- Not moved yet (small per-sound special cases, move when touched): hookFx's dxtrumpet plate 0.4, hookOctAuto's
  housepiano, the dx chorus rule's dxtrumpet (baked), LEAD_SKIP / DEAL_BAN / WARM_SND / world lists (stage 2).

## Stages

1. **DONE v1.993. Hook sounds as entries, same sound.** One entry per hook sound with everything now looked up by key elsewhere
   moved onto it; the polish passes baked into the values once (from `tools/hook-params/dump.mjs`), keeping only the
   passes that are live A/B flags. The engine adapters for `hook` and `dx` (`inst`/`syn` when touched).
   **Gate:** `node tools/juno/same.mjs <old worklet>` bit-identical for every hook patch, scorecard +0.0, the dump
   before/after equal, every key in data/hooks.json, worlds and TODAY resolves.
2. **DONE v1.994. The HOOK bank list** (by role, 8 x 8) and the dealer/worlds reading it instead of their own lists.
3. **DONE v1.995. The other layers' sounds as entries**, one layer per stage (keys and strings first), same gate (page-side
   engines need the Chrome render on CI), each with its bank list.
4. **DONE v1.996. TWEAK picker shows the layer's bank** (8 x 8). SGT_HINTS updated.
5. **DONE v1.997. LOAD BANK** (port `tools/juno/tal.mjs`, later .syx), user entries, level trim on load.
6. **TAL winners into their entries** once Wim has rated the `juno-up-*` items.

Draft HOOK bank by role (Wim may move sounds): PADS + POLYS, PLUCKS, STABS, BRASS + REEDS, SAW LEADS, OTHER LEADS,
KEYS + BELLS, ORGANS + FX (the earlier 8 x 8 table is in git history of docs/handoffs/hook-bank.md).
