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
       files must fail loudly), fetch (the data barrier is 80-main's job; a
       pure file never fetches at load), requestAnimationFrame, indexedDB,
       URL.createObjectURL, matchMedia, getComputedStyle. */
  };
  return sandbox;
}
