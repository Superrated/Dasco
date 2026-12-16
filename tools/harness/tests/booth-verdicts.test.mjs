/* Port of tests/run.py::booth_verdicts_pitch_and_marks — the booth's measured
   core on synthetic signals. Every helper it calls is pure; the only browser
   machinery in the original is ensureAudio() (no helper here needs the
   engine) and ctx.createBuffer, used there just to obtain a Float32Array —
   here the same 220 Hz samples are built directly. Same inputs, same
   assertions as the browser test. */
import assert from 'node:assert/strict';

/* 44-vocals.js is declared because boothPitchWindow calls its hzMidi — the
   harness named the missing binding on first run; this is the fix, not a
   stub. (44h's other helpers need nothing past core + state.) */
export const files = ['00-core.js', '10-state.js', '44-vocals.js', '44h-booth.js'];
export const expose = [
  'boothPocketStats',
  'boothJudge',
  'boothProbeAnalyse',
  'boothPitchWindow',
  'BoothPitchTracker',
  'boothSyllables',
  'boothFitLine'
];

export function register(t) {
  t.test('booth_verdicts_pitch_and_marks', () => {
    const a = t.app,
      o = {};
    const st = a.boothPocketStats([0.28, 0.53, 0.78, 1.03, 1.28, 1.53], 0.5, 0.03, 2);
    o.pocket = { n: st.n, med: Math.round(st.medMs), p: st.pocket };
    const J = (m, opts) => a.boothJudge(m, opts || {}).code;
    const base = { n: 2, peakDb: -6, voicedBars: [true, true, true, true], barsWithLine: [true, true, true, true] };
    o.jPocket = J({ ...base, stats: a.boothPocketStats([0.28, 0.53, 0.78, 1.03], 0.5, 0.03, 2), medMs: 0 });
    o.jDrag = J({ ...base, stats: a.boothPocketStats([0.34, 0.59, 0.84, 1.09], 0.5, 0.03, 2), medMs: 60 });
    o.jRush = J({ ...base, stats: a.boothPocketStats([0.22, 0.47, 0.72, 0.97], 0.5, 0.03, 2), medMs: -60 });
    o.jCalib = J({ ...base, stats: a.boothPocketStats([0.34, 0.59, 0.84, 1.09], 0.5, 0.03, 2), medMs: 60 }, { calib: true });
    o.jClip = J({ ...base, peakDb: -0.2, stats: st, medMs: 10 });
    o.jMissed = J({ ...base, voicedBars: [true, false, true, true], stats: st, medMs: 10 });
    const sr = 8000,
      x = new Float32Array(sr * 2);
    for (const ct of [1.0, 1.5]) for (let i = 0; i < sr * 0.03; i++) x[Math.floor((ct + 0.15) * sr) + i] = Math.sin(i * 0.7) * 0.5;
    const pr = a.boothProbeAnalyse(x, sr, 0, [1.0, 1.5]);
    o.probe = { found: pr.found, lag: pr.lagMs };
    o.probeSilent = a.boothProbeAnalyse(new Float32Array(sr), sr, 0, [1.0]).found;
    const td = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) td[i] = Math.sin(2 * Math.PI * 220 * i / 44100) * 0.3;
    const pw = a.boothPitchWindow(td, 44100);
    o.tone = pw ? Math.round(pw.midi) : null;
    const nb = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) nb[i] = Math.random() * 2 - 1;
    o.noise = a.boothPitchWindow(nb, 44100);
    const tr = new a.BoothPitchTracker();
    let v = null;
    for (let i = 0; i < 6; i++) v = tr.push(57, i * 0.05);
    for (let i = 0; i < 3; i++) v = tr.push(69, 0.3 + i * 0.05);
    o.oct = Math.round(v.midi);
    o.fade = tr.push(null, 2.0);
    o.syl = { away: a.boothSyllables('away'), tonight: a.boothSyllables('tonight'), dance: a.boothSyllables('dance') };
    const fit = a.boothFitLine('dance the night away', [0, 4, 8, 12], 0.125);
    o.fit = { kinds: fit.flat.map(f => f.kind), steps: fit.flat.map(f => f.step), breaths: fit.flat.map(f => f.breath) };

    assert.ok(o.pocket.n === 6 && Math.abs(o.pocket.med - 0) <= 12 && o.pocket.p === 1, `on-grid onsets: full pocket, no offset: ${JSON.stringify(o.pocket)}`);
    assert.ok(o.jPocket === 'pocket' && o.jDrag === 'drag' && o.jRush === 'rush', `timing verdicts from the numbers: ${JSON.stringify(o)}`);
    assert.ok(o.jCalib === 'calib' && o.jClip === 'clip' && o.jMissed === 'missed', 'the fault verdicts outrank timing, calibration takes the blame');
    assert.ok(o.probe.found && Math.abs(o.probe.lag - 150) <= 20, `the probe return is found at its lag: ${JSON.stringify(o.probe)}`);
    assert.equal(o.probeSilent, false, 'silence holds no pattern: the gate falls back, never invents a lag');
    assert.equal(o.tone, 57, `a 220 Hz tone reads as A3: ${o.tone}`);
    assert.equal(o.noise, null, 'noise earns no pitch trace');
    assert.ok(o.oct === 57 && o.fade === null, 'an octave jump is folded back, silence fades the line');
    /* arrays born inside the vm carry its realm's prototypes — spread them
       into host arrays before deepEqual (values are the app's own) */
    assert.deepEqual([...o.syl.away], ['a', 'way']);
    assert.deepEqual([...o.syl.tonight], ['to', 'night']);
    assert.deepEqual([...o.syl.dance], ['dance']);
    assert.deepEqual([...o.fit.kinds.slice(0, 4)], ['beat', 'clap', 'beat', 'clap'], 'syllables land on the onsets, beats gold and claps orange');
    assert.deepEqual([...o.fit.steps.slice(0, 4)], [0, 4, 8, 12]);
    assert.deepEqual([...o.fit.breaths.slice(0, 3)], [true, true, true], 'breaths only where the gap fits one');
  });
}
