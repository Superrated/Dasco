'use strict';
/* Browser shims for running the Disco Dasco app script under Node's vm.
   Design rule: the deal/plan path (revDeal, generators, schedStep, MT) is pure
   JS and must run the app's real code untouched. Everything audio/DOM is a
   sink that absorbs calls without ever throwing and — critically — without
   consuming Math.random draws, so the pinned stream stays in sync. */

function makeParam(v) {
  return {
    value: v == null ? 0 : v,
    setValueAtTime(x) { this.value = x; return this; },
    linearRampToValueAtTime(x) { this.value = x; return this; },
    exponentialRampToValueAtTime(x) { this.value = x; return this; },
    setTargetAtTime(x) { this.value = x; return this; },
    setValueCurveAtTime() { return this; },
    cancelScheduledValues() { return this; },
    cancelAndHoldAtTime() { return this; },
  };
}

/* A callable/object chameleon for exotic properties: any get returns itself,
   any call returns itself, numeric coercion yields 0. Never a thenable. */
const universal = new Proxy(function () {}, {
  get(t, p) {
    if (p === Symbol.toPrimitive) return () => 0;
    if (p === 'then' || p === Symbol.iterator || p === Symbol.asyncIterator) return undefined;
    return universal;
  },
  set() { return true; },
  apply() { return universal; },
  construct() { return universal; },
});

const nodeHandler = {
  get(t, p) {
    if (p in t) return t[p];
    if (p === 'then') return undefined;
    if (typeof p === 'symbol') return undefined;
    return universal;
  },
  set(t, p, v) { t[p] = v; return true; },
};

function makeNode() {
  const t = {
    channelCount: 2, channelCountMode: 'max', channelInterpretation: 'speakers',
    numberOfInputs: 1, numberOfOutputs: 1, type: 'sine', buffer: null, loop: false,
    frequency: makeParam(440), gain: makeParam(1), Q: makeParam(1), detune: makeParam(0),
    playbackRate: makeParam(1), pan: makeParam(0), threshold: makeParam(-24),
    ratio: makeParam(12), attack: makeParam(0.003), release: makeParam(0.25),
    knee: makeParam(30), delayTime: makeParam(0), offset: makeParam(0),
    connect(d) { return d; }, disconnect() {}, start() {}, stop() {},
    addEventListener() {}, removeEventListener() {}, setPosition() {}, setOrientation() {},
    setVelocity() {}, linearRampTo() {}, exponentialRampTo() {}, quadraticCurveTo() {},
  };
  return new Proxy(t, nodeHandler);
}

function makeBuffer(ch, len, rate) {
  /* channel data is cached per channel: the app fills a buffer through
     getChannelData() and later reads it back (energy checks, copies), so
     handing out a fresh zeroed array per call would silently change what
     the app sees. */
  const chans = [];
  return {
    numberOfChannels: ch || 2, length: len || 0, sampleRate: rate || 48000,
    duration: (len || 0) / (rate || 48000),
    getChannelData(c) {
      if (!chans[c || 0]) chans[c || 0] = new Float32Array(len || 0);
      return chans[c || 0];
    },
    copyFromChannel() {}, copyToChannel() {},
  };
}

function makeCtxTarget(isOffline, rate) {
  const t = {
    sampleRate: rate || 48000, state: 'running', baseLatency: 0, outputLatency: 0,
    destination: makeNode(), listener: null,
    /* In the harness environment (Chromium, file:// page) worklet module
       loading ALWAYS fails — verified for the OfflineAudioContext (blob URL
       and mi-worklet.js both fail to load), and the same opaque-origin block
       applies to the live context. So initMI() never creates MI in a harness
       session and every MI-routed part uses its fallback voice, in planning
       and in the state-restore alike. Mirror that: addModule always rejects.
       (On the live https site MI does load — but the harness never runs
       there, and RENDER 50 numbers are harness numbers.) */
    audioWorklet: {
      addModule: () => Promise.reject(new Error('Failed to load worklet module script')),
    },
    resume: () => Promise.resolve(), suspend: () => Promise.resolve(), close: () => Promise.resolve(),
    createBuffer: (ch, len, r) => makeBuffer(ch, len, r),
    createBufferSource: () => makeNode(), createGain: () => makeNode(),
    createOscillator: () => makeNode(), createBiquadFilter: () => makeNode(),
    createDynamicsCompressor: () => makeNode(), createDelay: () => makeNode(),
    createConvolver: () => makeNode(), createWaveShaper: () => makeNode(),
    createAnalyser: () => makeNode(), createPanner: () => makeNode(),
    createStereoPanner: () => makeNode(), createChannelSplitter: () => makeNode(),
    createChannelMerger: () => makeNode(), createConstantSource: () => makeNode(),
    createIIRFilter: () => makeNode(), createMediaStreamSource: () => makeNode(),
    createMediaElementSource: () => makeNode(), createScriptProcessor: () => makeNode(),
    decodeAudioData: (ab, ok) => { const b = makeBuffer(2, rate || 48000, rate || 48000); if (ok) ok(b); return Promise.resolve(b); },
    getOutputTimestamp: () => ({ contextTime: 0, performanceTime: 0 }),
    startRendering: () => Promise.resolve(makeBuffer(2, 48000, 48000)),
  };
  t.listener = makeNode();
  if (isOffline) {
    Object.defineProperty(t, 'currentTime', { get: () => 0 });
  } else {
    const t0 = Date.now();
    Object.defineProperty(t, 'currentTime', { get: () => (Date.now() - t0) / 1000 });
  }
  return new Proxy(t, {
    get(tt, p) {
      if (p in tt) return tt[p];
      if (p === 'then') return undefined;
      if (typeof p === 'symbol') return undefined;
      if (typeof p === 'string' && p.startsWith('create')) return () => makeNode();
      return universal;
    },
    set(tt, p, v) { tt[p] = v; return true; },
  });
}

class FakeAudioContext {
  /* Headless Chromium's default device rate is 44100 Hz; buffer-fill draw
     counts (vinyl noise, reverb IRs) scale with it, so the live-context
     stub must match the harness environment's rate. The OfflineAudioContext
     keeps whatever rate the app asks for (revPlanNotes passes 48000). */
  constructor() { return makeCtxTarget(false, 44100); }
}
class FakeOfflineAudioContext {
  constructor(ch, len, rate) { const t = makeCtxTarget(true, rate); t.length = len; return t; }
}
class FakeWorkletNode {
  constructor() {
    const n = makeNode();
    n.port = { postMessage() {}, start() {}, close() {}, onmessage: null, addEventListener() {}, removeEventListener() {} };
    return n;
  }
}
class FakeWorker {
  constructor() { this.onmessage = null; this.onerror = null; }
  postMessage() {} terminate() {} addEventListener() {} removeEventListener() {}
}

function ctx2d() {
  const t = {
    canvas: null, fillStyle: '', strokeStyle: '', globalAlpha: 1, font: '', textAlign: '', textBaseline: '',
    lineWidth: 1, shadowBlur: 0, shadowColor: '', globalCompositeOperation: 'source-over',
    fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {}, strokeText() {},
    measureText: () => ({ width: 0 }), drawImage() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, arcTo() {}, rect() {}, ellipse() {}, fill() {}, stroke() {},
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, transform() {}, setTransform() {},
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }),
    createPattern: () => ({}), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, w * h * 4)), width: w, height: h }),
    putImageData() {}, setLineDash() {}, clip() {}, quadraticCurveTo() {}, bezierCurveTo() {},
  };
  return new Proxy(t, nodeHandler);
}

function makeStyle() {
  const t = {
    setProperty(k, v) { t[k] = v; }, getPropertyValue() { return ''; }, removeProperty() { return ''; },
    setAttribute() {}, cssText: '',
  };
  return new Proxy(t, {
    get(tt, p) { if (p in tt) return tt[p]; if (p === 'then') return undefined; if (typeof p === 'symbol') return undefined; return ''; },
    set(tt, p, v) { tt[p] = v; return true; },
  });
}

function makeEl(tag) {
  tag = (tag || 'div').toLowerCase();
  const t = {
    tagName: tag.toUpperCase(), nodeType: 1, children: [], childNodes: [], style: makeStyle(), dataset: {},
    className: '', id: '', textContent: '', innerHTML: '', innerText: '', value: '', title: '',
    hidden: false, disabled: false, checked: false, selected: false, isConnected: false,
    parentNode: null, parentElement: null, files: [], attributes: {}, clientWidth: 0, clientHeight: 0,
    offsetWidth: 0, offsetHeight: 0, offsetTop: 0, offsetLeft: 0, scrollWidth: 0, scrollHeight: 0,
    classList: { add() {}, remove() {}, toggle() { return false; }, contains() { return false; } },
    append(...k) { t.children.push(...k); t.childNodes.push(...k); },
    appendChild(c) { t.children.push(c); t.childNodes.push(c); return c; },
    prepend() {}, insertBefore(c) { return c; }, insertAdjacentElement(p, c) { return c; },
    insertAdjacentHTML() {}, replaceChildren() { t.children = []; t.childNodes = []; },
    remove() {}, removeChild(c) { return c; }, cloneNode() { return makeEl(tag); },
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; },
    setAttribute(k, v) { t.attributes[k] = v; }, getAttribute(k) { return k in t.attributes ? t.attributes[k] : null; },
    removeAttribute(k) { delete t.attributes[k]; }, hasAttribute(k) { return k in t.attributes; },
    querySelector() { return null; }, querySelectorAll() { return []; },
    getElementsByClassName() { return []; }, getElementsByTagName() { return []; },
    getBoundingClientRect() { return { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0 }; },
    getContext() { return ctx2d(); }, toDataURL() { return ''; }, toBlob(cb) { if (cb) cb(null); },
    focus() {}, blur() {}, click() {}, scrollIntoView() {}, scrollTo() {}, scrollBy() {},
    setPointerCapture() {}, releasePointerCapture() {}, hasPointerCapture() { return false; },
    animate() { return { finished: Promise.resolve(), cancel() {}, finish() {}, play() {}, pause() {} }; },
    closest() { return null; }, matches() { return false; }, play() { return Promise.resolve(); }, pause() {}, load() {},
    requestFullscreen: () => Promise.resolve(), webkitRequestFullscreen: () => Promise.resolve(),
  };
  if (tag === 'canvas') { t.width = 300; t.height = 150; }
  if (tag === 'input' || tag === 'textarea' || tag === 'select') { t.value = ''; }
  return new Proxy(t, {
    get(tt, p) {
      if (p in tt) return tt[p];
      if (p === 'then') return undefined;
      if (typeof p === 'symbol') return undefined;
      if (p === 'firstChild') return tt.children[0] || null;
      if (p === 'lastChild') return tt.children[tt.children.length - 1] || null;
      return universal;
    },
    set(tt, p, v) { tt[p] = v; return true; },
  });
}

function makeStorage() {
  const m = new Map();
  return {
    getItem: k => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: k => { m.delete(String(k)); },
    clear: () => m.clear(),
    key: i => [...m.keys()][i] ?? null,
    get length() { return m.size; },
  };
}

function buildSandbox(miSrc) {
  const byId = new Map(), bySel = new Map();
  const miEl = makeEl('script');
  miEl.textContent = miSrc || '';
  const documentStub = {
    createElement: t => makeEl(t),
    createElementNS: (ns, t) => makeEl(t),
    createTextNode: t => ({ nodeType: 3, textContent: String(t) }),
    createDocumentFragment: () => makeEl('fragment'),
    getElementById: id => {
      if (id === 'mi-src') return miEl;
      if (!byId.has(id)) byId.set(id, makeEl('div'));
      return byId.get(id);
    },
    querySelector: sel => {
      if (!bySel.has(sel)) bySel.set(sel, makeEl('div'));
      return bySel.get(sel);
    },
    querySelectorAll: () => [], getElementsByClassName: () => [], getElementsByTagName: () => [],
    addEventListener() {}, removeEventListener() {},
    body: makeEl('body'), head: makeEl('head'), documentElement: makeEl('html'),
    hidden: false, visibilityState: 'visible', readyState: 'complete', cookie: '',
    fonts: { ready: Promise.resolve(), add() {}, load: () => Promise.resolve([]), check: () => true },
    activeElement: null, title: 'Disco Dasco',
  };
  const sandbox = {
    document: documentStub,
    navigator: {
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) render-node',
      platform: 'Linux armv8l', language: 'en-GB', languages: ['en-GB'], onLine: true,
      webdriver: true, maxTouchPoints: 5, hardwareConcurrency: 8, deviceMemory: 8,
      wakeLock: { request: () => Promise.resolve({ release() {}, addEventListener() {}, released: false }) },
      mediaDevices: { getUserMedia: () => Promise.reject(new Error('render-node: no mic')), enumerateDevices: () => Promise.resolve([]) },
      permissions: { query: () => Promise.resolve({ state: 'denied', addEventListener() {} }) },
      clipboard: { writeText: () => Promise.resolve() },
      share: undefined, vibrate: () => false,
    },
    location: { href: 'file:///index.html', protocol: 'file:', hostname: '', pathname: '/index.html', search: '', hash: '', reload() {}, assign() {}, replace() {} },
    localStorage: makeStorage(), sessionStorage: makeStorage(),
    AudioContext: FakeAudioContext, OfflineAudioContext: FakeOfflineAudioContext,
    AudioWorkletNode: FakeWorkletNode, Worker: FakeWorker,
    webkitAudioContext: FakeAudioContext,
    Image: class { constructor() { this.complete = true; this.naturalWidth = 0; this.naturalHeight = 0; this.width = 0; this.height = 0; } },
    fetch: () => Promise.reject(new Error('render-node: offline')),
    requestAnimationFrame: cb => setTimeout(() => cb(Date.now()), 16),
    cancelAnimationFrame: id => clearTimeout(id),
    /* Idle callbacks are STARVED, deliberately. The app defers kit/perc
       renders and saves through idleRun/heavyRun. Without this stub the app
       falls back to setTimeout(0), which fires mid-groove in Node and bends
       the RNG stream (a queued warm-up render of the boot groove's perc set
       landed inside groove 2 and desynchronised everything after it). Under
       the Chromium harness the main thread is busy for the whole run and
       these callbacks never fire inside the measured window — verified:
       the same warm-up never renders at all in Chromium during a run.
       Dropping them matches the reference instrument. */
    requestIdleCallback: (f, o) => 0,
    cancelIdleCallback: id => {},
    matchMedia: q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    getComputedStyle: () => new Proxy({}, { get: (t, p) => (p === 'getPropertyValue' ? () => '' : '') }),
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} takeRecords() { return []; } },
    Element: class {}, HTMLElement: class {}, HTMLCanvasElement: class {}, HTMLInputElement: class {},
    HTMLTextAreaElement: class {}, HTMLSelectElement: class {}, HTMLButtonElement: class {},
    HTMLDivElement: class {}, HTMLSpanElement: class {}, HTMLAnchorElement: class {}, HTMLImageElement: class {},
    HTMLAudioElement: class {}, HTMLVideoElement: class {}, HTMLBodyElement: class {},
    Node: class {}, Text: class {}, DocumentFragment: class {}, SVGElement: class {},
    AudioBuffer: class {}, AudioNode: class {}, AudioParam: class {}, GainNode: class {},
    OscillatorNode: class {}, BiquadFilterNode: class {}, DynamicsCompressorNode: class {},
    ConvolverNode: class {}, AnalyserNode: class {}, MediaStream: class {},
    CSS: { supports: () => false, escape: s => String(s) },
    CustomEvent: class { constructor(type, opts) { this.type = type; Object.assign(this, opts || {}); } },
    Event: class { constructor(type) { this.type = type; } },
    alert: () => {}, confirm: () => false, prompt: () => null, open: () => null, print: () => {},
    addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    innerWidth: 390, innerHeight: 844, outerWidth: 390, outerHeight: 844,
    devicePixelRatio: 2, scrollX: 0, scrollY: 0, scrollTo: () => {}, scrollBy: () => {},
    setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    performance, console, URL, Blob, TextEncoder, TextDecoder, atob, btoa,
    structuredClone: typeof structuredClone === 'function' ? structuredClone : (o) => JSON.parse(JSON.stringify(o)),
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.top = sandbox;
  sandbox.parent = sandbox;
  return sandbox;
}

module.exports = { buildSandbox };
