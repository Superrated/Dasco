/* ---------- DATA LOADER (cards-out-of-code, phase 1: kits + lyrics; phase 2: patterns + the derivations; phase 3: strings; phase 4: hooks) ----------
   Wim's direction (2026-12-15): cards live outside the code. The libraries
   that used to be literals in the JS now live in data/*.json at the repo
   root, are copied to dist/data/ by build.py, precached by the service
   worker, and fetched here BEFORE anything runs: the boot sequence in
   80-main.js sits behind DATA_READY, so no code ever reads a library that
   has not landed. A missing or malformed file halts the boot with a plain
   message — the app never deals from an empty library.
   Design: ~/workspace/dasco-cards-data/DESIGN.md §5. Later phases add their
   family to DATA_FILES and their tables to the declarations below.
   Provenance of the data files: tools/extract-phase1.mjs (phase 2:
   tools/extract-phase2.mjs; phase 3: tools/extract-phase3.mjs; phase 4: tools/extract-phase4.mjs). */
let KITX = null,
  DBAL = null,
  DRUM_UP = null,
  LYRIC_BANK = null;
const DATA_FILES = {
  kits: 'data/kits.json',
  lyrics: 'data/lyrics.json',
  patterns: 'data/patterns.json',
  strings: 'data/strings.json',
  hooks: 'data/hooks.json',
  hookgram: 'data/hookgram.json' /* 2026-12-21 the records' hook grammar (numbers only), read by NEW NOTES (21d-hook-gram-live.js) */
};
let DATA_READY = null;
function loadData() {
  if (DATA_READY) return DATA_READY;
  DATA_READY = (async () => {
    const got = {};
    await Promise.all(
      Object.entries(DATA_FILES).map(async ([fam, url]) => {
        const r = await fetch(url);
        if (!r.ok) throw new Error('data/' + fam + ' failed to load (' + r.status + ')');
        got[fam] = await r.json();
      })
    );
    /* the tables land as the globals the engine already reads */
    KITX = got.kits.KITX;
    DBAL = got.kits.DBAL;
    DRUM_UP = got.kits.DRUM_UP;
    LYRIC_BANK = got.lyrics.LYRIC_BANK;
    /* sanity: an empty or partial library must never reach the dealer */
    if (!KITX || !DBAL || !DRUM_UP || !Array.isArray(LYRIC_BANK)) throw new Error('a data file is missing its tables');
    if (!Object.keys(KITX).length || !Object.keys(DBAL).length || !Object.keys(DRUM_UP).length || !LYRIC_BANK.length)
      throw new Error('a data file arrived empty');
    /* phase 2: the pattern libraries (22-pattern-libraries.js) land the same way */
    window.__ddData = true;
    loadPatterns(got.patterns);
    if (
      !PERC_T ||
      !Array.isArray(PERC_VAR) ||
      !PERC_VAR.length ||
      !BASS_LIB ||
      !Object.keys(BASS_LIB).length ||
      !Array.isArray(GTR_LIB) ||
      !GTR_LIB.length ||
      !KEYS_LIB ||
      !Object.keys(KEYS_LIB).length ||
      !KEYS_NEW ||
      !Array.isArray(KEYS_HELD)
    )
      throw new Error('the pattern data is missing its tables');
    /* phase 3: the strings tables (23-string-moves.js) land the same way */
    loadStrings(got.strings);
    if (
      !Array.isArray(STR_CONV) ||
      !STR_CONV.length ||
      !STR_WRITTEN ||
      !Object.keys(STR_WRITTEN).length ||
      !STR_OST ||
      !Object.keys(STR_OST).length ||
      !STR_TAIL ||
      !Object.keys(STR_TAIL).length
    )
      throw new Error('the strings data is missing its tables');
    /* phase 3 derivation: STR_TAKES (46c) spreads STR_CONV — built here,
       behind the barrier, like the phase-2 derivations below */
    deriveStrTakes();
    if (!STR_TAKES || !STR_TAKES.size) throw new Error('a derivation did not run');
    /* phase 4: the hook cards (21-hook-library.js) land the same way */
    loadHooks(got.hooks);
    HOOKGRAM = got.hookgram;
    if (!HOOKGRAM || !HOOKGRAM.hook || !HOOKGRAM.vocal) throw new Error('the hook grammar data is missing its tables');
    if (!Array.isArray(HOOK_LIB) || !HOOK_LIB.length || !HOOK_SND || !HOOK_TAGS || !HOOK_OLD || !HOOK_NEW)
      throw new Error('the hooks data is missing its tables');
    /* DERIVATIONS (cards-out-of-code phase 2, step 1): the indexes and merged
       fields the engine reads are built HERE, after the data has landed —
       never at script load. Each derivation is the same statements the app
       used to run while its file loaded, moved behind this barrier so the
       libraries they derive from can become data files in later phases
       without anything downstream changing. */
    deriveDrumAll();
    derivePackBy();
    attachHookTags();
    if (!DRUM_ALL || !DRUM_ALL.length || !PACK_BY || !Object.keys(PACK_BY).length) throw new Error('a derivation did not run');
    return got;
  })();
  return DATA_READY;
}
