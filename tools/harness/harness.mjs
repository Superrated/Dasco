/* The targeted-test harness (structural programme, Track B step 0).
   Loads a DECLARED set of the app's own src/js files — the real files, in
   build (filename) order, never copies — into a Node vm context whose only
   browser globals are the stub surface in stubs.mjs, so a test can call the
   app's own pure functions directly. No ports: the census rig's hand-copied
   FIT port drifted from the app once already; this harness exists so logic
   is tested where it lives.

   A test file declares:
     files  — the src/js files to load (build order is applied for you)
     expose — the top-level names the test needs back (const/let/class live
              in the context's lexical scope, so the loader reads them out
              with an in-context probe; a missing name fails loudly)
   and exports register(t, app) using t.test(name, fn).

   Loading runs each file as its own strict-mode script (00-core.js opens
   the app with 'use strict'; the concatenated page is strict throughout, so
   each file is run strict here too) with its real filename, so a load error
   names the file and line that caused it. */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { makeSandbox } from './stubs.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const JS_DIR = path.join(ROOT, 'src', 'js');

export function listAppFiles() {
  return fs
    .readdirSync(JS_DIR)
    .filter(f => f.endsWith('.js'))
    .sort();
}

/* Load `files` (names in src/js) into a fresh context; return the exposed
   names as a plain object. Throws — loudly, with the app filename — when a
   file's top level needs a global the stub surface does not offer. */
export function loadApp(files, expose = []) {
  const all = listAppFiles();
  for (const f of files) if (!all.includes(f)) throw new Error(`harness: no such app file in src/js: ${f}`);
  const ordered = [...new Set(files)].sort(); /* build order = filename order */
  const sandbox = makeSandbox();
  const ctx = vm.createContext(sandbox);
  new vm.Script('globalThis.window = globalThis; globalThis.self = globalThis;').runInContext(ctx);
  for (const f of ordered) {
    const src = fs.readFileSync(path.join(JS_DIR, f), 'utf8');
    new vm.Script(`'use strict';\n${src}`, { filename: `src/js/${f}` }).runInContext(ctx);
  }
  const app = {};
  if (expose.length) {
    const probe = `({ ${expose.map(n => `${JSON.stringify(n)}: ${n}`).join(', ')} })`;
    const got = new vm.Script(probe).runInContext(ctx);
    for (const n of expose) app[n] = got[n];
  }
  app.__ctx = ctx; /* escape hatch for tests that must evaluate in-context */
  return app;
}

/* Evaluate a snippet inside a loaded app context (for the rare test that
   needs a binding it did not declare — prefer `expose`). */
export function evalIn(app, code) {
  return new vm.Script(code).runInContext(app.__ctx);
}

/* The WHOLE app, for logic that crosses many files (deal a groove, plan its
   notes): every src/js file except the UI-at-load sheet (70-sheets.js) and the
   boot itself (80-main.js), the data barrier awaited from disk, then the state
   a fresh boot would build (initState). UI repaint entry points are replaced by
   no-ops — the harness has no DOM, and a deal asks the screen to repaint as a
   side effect; nothing the notes depend on lives in them. ensureAudio is a
   no-op too: the harness has no audio — notes are planned with PLAN_ONLY
   (00-core.js), never against a stand-in audio engine. */
export const WHOLE_SKIP = ['70-sheets.js', '80-main.js'];
/* defined in 80-main.js (the boot, never loaded here) but called from logic files:
   the screen wake lock and the deferred canvas resize — device chores, no notes */
export const BOOT_NOOPS = ['keepAwake', 'sizeLater', 'playSoon'];
export const UI_NOOPS = ['refreshWalk', 'refreshWalkNow', 'refresh', 'toast', 'sizeCanvases', 'drawAll', 'ensureAudio'];
export async function loadWholeApp(expose = []) {
  const app = loadApp(
    listAppFiles().filter(f => !WHOLE_SKIP.includes(f)),
    ['S', ...expose]
  );
  await evalIn(app, 'loadData()');
  evalIn(
    app,
    `for (const f of ${JSON.stringify(BOOT_NOOPS)}) globalThis[f] = () => {};
     for (const f of ${JSON.stringify(UI_NOOPS)}) if (typeof globalThis[f] === 'function') globalThis[f] = () => {};
     initState(); applyScale(); refreshB();`
  );
  return app;
}
