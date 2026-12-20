/* The harness stub surface — the ONLY browser globals the Node harness provides.
   Every entry is here because a harness-ready app file touches it at LOAD time
   (top-level code), not because a test wanted a mock. Rules:

   - This list is the whole surface. A file that needs more than this at load
     time is NOT harness-ready: loading it fails loudly (ReferenceError /
     TypeError naming the missing global) and the README says why.
   - Growing this file is a deliberate, reviewed act — one entry, one reason,
     in the commit that needs it. Never grow it to make a failing load pass
     quietly: a stub that returns plausible-looking values for a real API
     (audio, fetch, canvas) would let tests pass against behaviour the app
     does not have. Stubs below either hold plain data (localStorage) or
     refuse (document.createElement throws).
   - Nothing here is reachable from the app build: tools/ is never bundled. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/* The data barrier (05-data.js loadData) fetches data/*.json. In Node it reads
   the same files from the repo's data/ folder — data ONLY: any other URL refuses,
   so a file that fetches the network still fails loudly. */
async function dataFetch(url) {
  const u = String(url);
  if (!/^data\/[\w-]+\.json$/.test(u)) throw new Error(`harness stub: fetch('${u}') — only data/*.json is served`);
  const text = fs.readFileSync(path.join(REPO, u), 'utf8');
  return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
}

export function makeSandbox() {
  /* in-memory localStorage: several files read saved settings at load; the
     semantics (string in, string out, null for missing) are the real ones. */
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => store.set(String(k), String(v)),
    removeItem: k => store.delete(String(k)),
    clear: () => store.clear(),
    key: i => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    }
  };

  const sandbox = {
    console,
    /* 44f-entries.js (dxPrep) decodes the DX7 base64 payload at load: pure codecs */
    atob,
    btoa,
    TextDecoder,
    TextEncoder,
    /* the data barrier: data/*.json from disk, nothing else (see dataFetch) */
    fetch: dataFetch,
    /* 48-review.js and a few UI files register window listeners at load; nothing ever fires */
    addEventListener: () => {},
    removeEventListener: () => {},
    /* layout reads at load/deal time (phone-size checks): a fixed 390x844 phone, no media query matches */
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }),
    innerWidth: 390,
    innerHeight: 844,
    /* the walk screen defers its refresh with queueMicrotask; snapshots deep-copy with structuredClone */
    queueMicrotask,
    structuredClone,
    /* draw-loop scheduling: never runs a frame in the harness */
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    performance,
    localStorage,
    /* 00-core.js patches Element.prototype.setPointerCapture at load. An empty
       class gives it a prototype to patch; no element is ever created. */
    Element: class Element {},
    /* document is touched at load only for listener registration in a few UI
       files. Queries return "nothing found" (the harness has no DOM); element
       CREATION refuses — a file that builds DOM at load time is doing UI work,
       not pure logic, and is not harness-ready. */
    document: {
      querySelector: () => null,
      querySelectorAll: () => [],
      getElementById: () => null,
      createElement: tag => {
        throw new Error(`harness stub: document.createElement('${tag}') at load time — this file builds DOM at load and is not harness-ready`);
      },
      addEventListener: () => {},
      removeEventListener: () => {},
      documentElement: { style: {} },
      body: null,
      hidden: true
    },
    navigator: { userAgent: 'dasco-harness (node)', maxTouchPoints: 0 },
    location: { href: 'http://harness.invalid/', reload: () => {}, search: '' },
    /* NOT provided, deliberately: AudioContext / webkitAudioContext (audio
       must fail loudly — note planning runs with no audio context, see
       PLAN_ONLY in 40-audio.js), network fetch, indexedDB,
       URL.createObjectURL, getComputedStyle. */
  };
  return sandbox;
}
