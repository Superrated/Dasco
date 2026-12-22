/* JUNO LANE stage 2a — read TAL-U-NO-LX presets (.pjunoxl / .pref, XML, every knob 0..1) and turn them into
   HookVoice patches (the Juno params of stage 1: pws/pwd, jl, jenv, gate, hph, chm).

     node tools/juno/tal.mjs <folder-or-files...> [--out=tools/juno/tal-mapped.json]

   Output: { name: { cat, raw: {knobs}, juno: {real units}, patch: {HOOK2 patch} } }. A lab tool: the presets are the
   user's own files and stay out of the repo and the app (licence); only Dasco's own patches derived from them ship.

   Knob laws. TAL-U-NO-LX copies the Juno-60, so the knob positions are read as Juno-60 slider positions, with the
   slider-to-unit curves measured on a real Juno-60 as published in the Hera emulation (github.com/jpcima/hera,
   Source/HeraTables.cpp and Hera.cpp; numbers only, as facts): LFO rate 0.3..22 Hz, LFO delay 0..2.7 s, env attack
   1 ms..3.25 s, decay / release 2 ms..19.8 s, HPF 140..1220 Hz, cutoff 7.8 Hz x 2^(16.67 x slider + resonance / 2) at
   middle C, env depth up to 12 octaves, LFO to filter +-3 octaves, LFO to pitch +-1/4 octave, keyboard 1 = octave
   per octave. Read from the presets themselves: VCA 0 = GATE (every such preset leaves its release at 0), 1 = ENV;
   PWM mode 0 = LFO, 1 = MAN; switches read as on at >= 0.5. Assumed, to calibrate by ear: PWM depth 1 = 5 % pulse,
   unison voices / detune scaling, the hook rule passes in 45-sounds.js (not applied here). */
import fs from 'node:fs';
import path from 'node:path';

/* SOUND BANKS stage 5: the reader lives in the app now (src/js/56c-load-bank.js, between TAL READER START / END), so
   LOAD BANK in the app and this lab tool map a preset the same way; this file evaluates that block. */
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const APP = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src/js/56c-load-bank.js'), 'utf8');
const BLOCK = APP.slice(APP.indexOf('/* TAL READER START'), APP.indexOf('/* TAL READER END */'));
const TALX = vm.runInNewContext(BLOCK + '\n({ readTal, toJuno, toPatch })');
export const readTal = TALX.readTal, toJuno = TALX.toJuno, toPatch = TALX.toPatch;

if (process.argv[1] && process.argv[1].endsWith('tal.mjs')) {
  const args = process.argv.slice(2), outArg = args.find(a => a.startsWith('--out='));
  const out = outArg ? outArg.slice(6) : 'tools/juno/tal-mapped.json', files = [];
  const walk = p => { const st = fs.statSync(p); if (st.isDirectory()) fs.readdirSync(p).forEach(f => walk(path.join(p, f))); else if (/\.(pjunoxl|pref)$/i.test(p)) files.push(p); };
  args.filter(a => !a.startsWith('--')).forEach(walk);
  const res = {};
  for (const f of files) {
    const raw = readTal(fs.readFileSync(f, 'utf8'));
    if (!raw) continue;
    const J = toJuno(raw);
    res[J.name || path.basename(f)] = { cat: path.basename(path.dirname(f)), raw, juno: J, patch: toPatch(J) };
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
  console.log(files.length + ' presets -> ' + out);
}
