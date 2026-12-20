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

Build stage 1. Read this file, `docs/handoffs/juno.md`, `src/js/44f-patch-data.js`, `44g-tal-upgrades.js`,
`45-sounds.js` (hkMap, the polish passes, LEAD_TRIM_323), `42-voices.js` (LEAD_PARTNER, PERF_PROF, HOOK_INST, HOOK_SYN).

## Stages

1. **Hook sounds as entries, same sound.** One entry per hook sound with everything now looked up by key elsewhere
   moved onto it; the polish passes baked into the values once (from `tools/hook-params/dump.mjs`), keeping only the
   passes that are live A/B flags. The engine adapters for `hook` and `dx` (`inst`/`syn` when touched).
   **Gate:** `node tools/juno/same.mjs <old worklet>` bit-identical for every hook patch, scorecard +0.0, the dump
   before/after equal, every key in data/hooks.json, worlds and TODAY resolves.
2. **The HOOK bank list** (by role, 8 x 8) and the dealer/worlds reading it instead of their own lists.
3. **The other layers' sounds as entries**, one layer per stage (keys and strings first), same gate (page-side
   engines need the Chrome render on CI), each with its bank list.
4. **TWEAK picker shows the layer's bank** (8 x 8). SGT_HINTS updated.
5. **LOAD BANK** (port `tools/juno/tal.mjs`, later .syx), user entries, level trim on load.
6. **TAL winners into their entries** once Wim has rated the `juno-up-*` items.

Draft HOOK bank by role (Wim may move sounds): PADS + POLYS, PLUCKS, STABS, BRASS + REEDS, SAW LEADS, OTHER LEADS,
KEYS + BELLS, ORGANS + FX (the earlier 8 x 8 table is in git history of docs/handoffs/hook-bank.md).
