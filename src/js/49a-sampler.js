/* ---------- SAMPLE IT: the band resampled, disco house style ----------
   SAMPLE 2 BARS records the whole band (before the master bus) on the beat. The recording then replaces the band:
   chopped into 32 slices (16ths), through a resonant 24 dB filter, a phaser and a kick pump. Live drums can stay on top.
   The sample is kept in this browser (IndexedDB) so it survives a reload. Knobs live in knobsFor('sample') (46d-tweak.js). */
S.smp = S.smp || { on: false };
/* v2.099 the settings the loop plays with. Usually the ones on the screen; in a song the other part of the song can have a card of its own (smpView2, 49i-basics-flips.js) */
let SMP_VIEW = null;
const smpKN = () => (SMP_VIEW && SMP_VIEW.kn) || (S.kn && S.kn.sample) || {},
  smpK = (k, d) => (smpKN()[k] != null ? smpKN()[k] : d);
let SMP = null; /* {buf, rev, bars} */
/* FLIP (v1.008): the beats of the loop dealt in a new order, the way a sampled disco loop is flipped into a new riff: beat 1 stays where it is,
   the other beats come from anywhere in the two bars, sometimes the last half-beat stutters and sometimes one beat jumps an octave up (an octave stays in key).
   Every tap on FLIP deals a new one; the flip is kept with the groove (S.kn.sample.flip) */
function flipDeal() {
  const R = Math.random,
    B = [0];
  for (let i = 1; i < 8; i++) {
    const prev = B[i - 1];
    B.push(i === 4 && R() < 0.5 ? 0 : R() < 0.35 ? (prev + 1) % 8 : Math.floor(R() * 8));
  }
  if (B.every((v, i) => v === i)) B[2] = 6;
  const ord = [];
  B.forEach(b => ord.push(4 * b, 4 * b + 1, 4 * b + 2, 4 * b + 3));
  if (R() < 0.4) ord.splice(30, 2, ord[28], ord[29]);
  const oct = Array(8).fill(0);
  if (R() < 0.45) oct[R() < 0.5 ? 7 : 3] = 12;
  S.kn = S.kn || {};
  S.kn.sample = { ...(S.kn.sample || {}), flip: ord, flipOct: oct };
  return ord;
}
/* 32 sixteenths, or 64 (v2.096: four bars) */
const flipOrd = () => smpKN().flip || Array.from({ length: 32 }, (_, i) => i),
  flipSemi = s => (smpKN().flipOct ? smpKN().flipOct[(s / 4) | 0] || 0 : 0);
const CHOPS = [
  ['straight', b => Array.from({ length: 32 }, (_, i) => i)],
  ['half-bar repeat', b => [...r8(0), ...r8(0), ...r8(16), ...r8(16)]],
  [
    'beat stutter',
    b => [
      0, 1, 2, 3, 0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 16, 17, 18, 19, 24, 25, 26, 27, 28, 29, 30,
      31
    ]
  ],
  [
    'french chop',
    b => [
      0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 4, 5, 6, 7, 6, 7, 16, 17, 18, 19, 16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 22, 23
    ]
  ],
  ['roll', b => [...Array.from({ length: 24 }, (_, i) => i), 24, 25, 24, 25, 24, 24, 24, 24]],
  /* v0.190: more chops. -1 is a rest (silence on that 16th) */
  [
    'one-beat loop',
    b => [
      ...[0, 1, 2, 3],
      ...[0, 1, 2, 3],
      ...[0, 1, 2, 3],
      ...[0, 1, 2, 3],
      ...[16, 17, 18, 19],
      ...[16, 17, 18, 19],
      ...[16, 17, 18, 19],
      ...[16, 17, 18, 19]
    ]
  ],
  ['gated 8ths', b => Array.from({ length: 32 }, (_, i) => (i % 2 ? -1 : i))],
  ['dub gate', b => Array.from({ length: 32 }, (_, i) => (i % 8 < 4 ? i : -1))],
  ['skip the 2', b => Array.from({ length: 32 }, (_, i) => (i % 16 >= 4 && i % 16 < 8 ? -1 : i))],
  [
    '3-3-2 stabs',
    b => {
      const o = [];
      for (let h = 0; h < 2; h++)
        for (const [st, n] of [
          [0, 3],
          [3, 3],
          [6, 2],
          [8, 3],
          [11, 3],
          [14, 2]
        ])
          for (let k = 0; k < n; k++) o.push(k === 0 ? h * 16 + st : k < 2 ? h * 16 + st + k : -1);
      return o;
    }
  ],
  ['bar swap', b => [...Array.from({ length: 16 }, (_, i) => 16 + i), ...Array.from({ length: 16 }, (_, i) => i)]],
  ['call & answer', b => [...r8(0), ...r8(8), ...r8(0), ...[0, 1, 2, 3, 0, 1, 2, 3]]],
  [
    'shuffle slices',
    b => [
      0, 1, 8, 9, 4, 5, 12, 13, 2, 3, 10, 11, 6, 7, 14, 15, 16, 17, 24, 25, 20, 21, 28, 29, 18, 19, 26, 27, 22, 23, 30,
      31
    ]
  ],
  ['end roll', b => [...Array.from({ length: 24 }, (_, i) => i), 24, 25, 26, 27, 24, 25, 24, 24]],
  ['build roll', b => [...r8(0), ...r8(8), 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]],
  [
    'beat flip',
    b => [
      4, 5, 6, 7, 0, 1, 2, 3, 12, 13, 14, 15, 8, 9, 10, 11, 20, 21, 22, 23, 16, 17, 18, 19, 28, 29, 30, 31, 24, 25, 26,
      27
    ]
  ],
  ['reverse', b => Array.from({ length: 32 }, (_, i) => i)],
  /* v1.0 rework: two chops house producers reach for first. They come after 'reverse' so loops saved before keep their chop */
  ['offbeat stabs', b => Array.from({ length: 32 }, (_, i) => (i % 4 >= 2 ? i : -1))],
  ['bar hits', b => Array.from({ length: 32 }, (_, i) => (i % 16 < 4 ? i : -1))],
  /* v1.0 research pass: the filter-house move of looping the first two beats and only then letting the phrase finish */
  ['hold + release', b => [0, 1, 0, 1, 0, 1, 6, 7].flatMap(q => [0, 1, 2, 3].map(i => q * 4 + i))],
  /* v1.0: the loop started one beat later: same sound, another groove (the oldest sampler trick) */
  ['start on 2', b => Array.from({ length: 32 }, (_, i) => (i + 4) % 32)]
];
/* v2.097 the picker with the twelve chops is gone (the flip cards do it, on your chords); every chop stays playable, for the grooves that use one */
CHOPS.push(['flip', b => flipOrd()]); /* at the end, so the old CHOP knob still finds its chops */
/* WHEN the chop plays: all the time, or only at the turn (the last 2 bars of every 8). On records the stutter edit is punctuation: the loop runs untouched and the chop marks the end of the phrase */
const chopTurn = () => !!smpKN().chopTurn,
  /* 1: the last 2 bars of every 8. 2 (flip cards): only the last bar */
  chopNow = s => !chopTurn() || (Math.floor((S.abs || 0) / 32) % 4 === 3 && (smpKN().chopTurn !== 2 || s == null || s >= 16));
const CHOP_OLD = 17; /* how many chops the old CHOP knob stepped through */
const chopIdx = () => {
    const n = smpKN().chopN;
    if (n) {
      const i = CHOPS.findIndex(c => c[0] === n);
      if (i >= 0) return i;
    }
    return Math.min(CHOP_OLD - 1, Math.floor(smpK('chop', 0) * CHOP_OLD));
  },
  chopRev = () => CHOPS[chopIdx()][0] === 'reverse';
function chopSet(name) {
  S.kn = S.kn || {};
  S.kn.sample = { ...(S.kn.sample || {}), chopN: name, soft: 0, card: null }; /* a chop picked by hand is no longer the card's */
  saveSoon();
}

/* v1.154 SP GRIT: a tiny worklet that plays the loop the way an E-mu SP-12 / SP-1200 stored it: 12 bits at 26.04 kHz, held from sample to sample
   (no smoothing, so the top folds back down as that shimmer of aliasing). Lower settings drop to fewer bits and a lower rate. Until it loads
   (or where worklets are blocked) the plain bit staircase below does the bits alone */
const SP_CODE = `class SpCrush extends AudioWorkletProcessor{static get parameterDescriptors(){return[{name:'bits',defaultValue:16},{name:'rate',defaultValue:96000}]}
constructor(){super();this.ph=0;this.h=[0,0]}
process(I,O,P){const i=I[0],o=O[0];if(!i||!i.length){for(const y of o)y.fill(0);return true}
const bits=P.bits[0],r=Math.min(1,P.rate[0]/sampleRate),q=Math.pow(2,bits-1),byp=bits>=16&&r>=1;let end=this.ph;
for(let c=0;c<o.length;c++){const x=i[Math.min(c,i.length-1)],y=o[c];let ph=this.ph,h=this.h[c]||0;
for(let n=0;n<y.length;n++){if(byp){y[n]=x[n];continue}ph+=r;if(ph>=1){ph-=1;h=Math.round(x[n]*q)/q}y[n]=h}this.h[c]=h;end=ph}
this.ph=end;return true}}registerProcessor('dasco-sp',SpCrush);`;
function smpSPLoad() {
  if (M.smpSPTry || !ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') return;
  M.smpSPTry = true;
  const c = ctx,
    urls = [];
  try {
    urls.push('data:application/javascript;base64,' + btoa(SP_CODE));
    urls.push(URL.createObjectURL(new Blob([SP_CODE], { type: 'application/javascript' })));
  } catch (e) {
    quiet(e);
  }
  const load = i => (i >= urls.length ? Promise.reject() : c.audioWorklet.addModule(urls[i]).catch(() => load(i + 1)));
  load(0)
    .then(() => {
      if (c !== ctx || !M.smpF2) return;
      const n = new AudioWorkletNode(c, 'dasco-sp', { outputChannelCount: [2] });
      M.smpF2.disconnect(M.smpGrit);
      M.smpF2.connect(n).connect(M.smpGrit);
      M.smpSP = n;
      smpApply();
    })
    .catch(e => quiet(e));
}
/* a staircase curve: the loop played through an old sampler with this many bits */
function smpBits(b) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  const n = 4096,
    c = new Float32Array(n),
    q = Math.pow(2, b - 1);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = b >= 16 ? x : Math.round(x * q) / q;
  }
  return c;
}
/* the loop's own channel: two low-pass stages (24 dB) with resonance, a phaser, the pump */
function smpChain() {
  if (M.smpIn) return;
  M.smpIn = G(1);
  M.smpF1 = BQ('lowpass', 20000, 0.7);
  M.smpF2 = BQ('lowpass', 20000, 0.7);
  M.smpPump = G(1);
  M.smpOut = G(1);
  M.smpPhW = G(0);
  /* v1.152 PHASER with more to it: six stages swept in octaves (detune), and a feedback loop that makes it ring as the knob goes up */
  const l = osc('sine', 0.35, 0),
    lg = G(1800);
  l.connect(lg);
  l.start();
  M.smpPhL = l;
  M.smpPhD = lg;
  const phIn = G(1);
  M.smpPhFb = G(0);
  let pr = phIn;
  for (let i = 0; i < 6; i++) {
    const a = BQ('allpass', 700 * (1 + i * 0.18), 0.6);
    lg.connect(a.detune);
    pr.connect(a);
    pr = a;
  }
  const fbd = ctx.createDelay(0.05);
  fbd.delayTime.value = 0.003;
  pr.connect(M.smpPhFb).connect(fbd).connect(phIn);
  /* v1.153 FRENCH TOUCH: GRIT (an old sampler's bits and dull top, from the VINYL knob) and SQUASH (a hard compressor that makes the loop
     breathe with its own kick, from the PUMP knob), both see-through when their knob is low */
  M.smpGrit = ctx.createWaveShaper();
  M.smpGrit.curve = smpBits(16);
  M.smpGrit._b = 16;
  M.smpGritLP = BQ('lowpass', 20000, 0.5);
  M.smpSq = ctx.createDynamicsCompressor();
  M.smpSq.threshold.value = 0;
  M.smpSq.ratio.value = 1;
  M.smpSq.attack.value = 0.004;
  M.smpSq.release.value = 0.14;
  M.smpSq.knee.value = 4;
  M.smpSqG = G(1);
  M.smpF2.connect(M.smpGrit).connect(M.smpGritLP).connect(M.smpSq).connect(M.smpSqG);
  M.smpSqG.connect(phIn);
  /* v2.093 EQ CUT: three see-through bands in front of the filter (smpEqApply, 49i-basics-flips.js) */
  M.smpEqL = BQ('lowshelf', 220, 0.7);
  M.smpEqM = BQ('peaking', 900, 0.5);
  M.smpEqH = BQ('highshelf', 3200, 0.7);
  M.smpIn.connect(M.smpEqL).connect(M.smpEqM).connect(M.smpEqH).connect(M.smpF1).connect(M.smpF2);
  M.smpSqG.connect(M.smpPump);
  pr.connect(M.smpPhW).connect(M.smpPump);
  M.smpPump.connect(M.smpOut).connect(M.musicBus);
  smpApply();
}
/* v0.190 FILTER TYPE (low / band / high pass) and SWEEP (the filter moves by itself, in time: 4 bars down to 1 beat) */
const SMP_FT = [
    ['lowpass', 'LOW PASS'],
    ['bandpass', 'BAND PASS'],
    ['highpass', 'HIGH PASS']
  ],
  smpFT = () => SMP_FT[Math.min(2, Math.floor(smpK('ftype', 0) * 3))];
/* v1.149 SWEEP styles on the same knob: [length in beats, name, shape]. A shape gives how open the filter is (0 closed, 1 at FILTER) through one round */
const SW_STEPS = [1, 0.35, 0.75, 0.2, 0.9, 0.5, 0.65, 0.3],
  SW_SHAPE = {
    wave: u => 0.5 - 0.5 * Math.cos(2 * Math.PI * u),
    rise: u => u,
    fall: u => 1 - u,
    pump: u => 1 - Math.exp(-u * 6),
    steps: u => SW_STEPS[Math.min(7, Math.floor(u * 8))]
  },
  SMP_SW = [
    [0, 'off'],
    [32, 'rise 8 bars', 'rise'],
    [16, 'wave 4 bars', 'wave'],
    [8, 'wave 2 bars', 'wave'],
    [4, 'wave 1 bar', 'wave'],
    [8, 'build 2 bars', 'rise'],
    [4, 'drop 1 bar', 'fall'],
    [8, '8th steps', 'steps'],
    [1, 'pump', 'pump'],
    [1, 'offbeat wah', 'wave']
  ],
  smpSW = () => SMP_SW[Math.min(SMP_SW.length - 1, Math.floor(smpK('sweep', 0) * SMP_SW.length))];
/* BAND: how much of the band plays with the loop. 0 = the loop alone, up to the whole band on top (the loop then loses its low end so the bass stays clean) */
function smpApply() {
  /* the song plays the other pattern's loop right now: its settings, not the screen's */
  if (loopOwn() && LOOP_NOW && S.mode === 'track' && LOOP_NOW !== slotNow()) return loopWith(LOOP_NOW, smpApply);
  prePlan(); /* v1.205 heavy: plan ahead first */
  try {
    markSwap();
  } catch (e) {
    quiet(e);
  }
  if (!M.smpIn) return;
  const t = ctx.currentTime,
    ft = smpFT()[0],
    /* v2.095 RES: gentle in the first half, ringing only at the top (the middle of the knob already whistled under a SWEEP) */
    q = 0.7 + Math.pow(smpK('res', 0.3), 1.6) * 10;
  let hz = 80 * Math.pow(2, smpK('filter', 1) * 8);
  if (ft === 'highpass') hz = Math.max(30, hz / 16);
  [M.smpF1, M.smpF2].forEach((f, i) => {
    if (f.type !== ft) f.type = ft;
    f.frequency.setTargetAtTime(Math.min(20000, hz), t, 0.02);
    f.Q.setTargetAtTime(ft === 'bandpass' ? Math.max(1, q * 0.5) : i ? q : 0.7 + q * 0.3, t, 0.02);
  });
  {
    const sw = smpSW()[0];
    if (!M.smpLfo) {
      M.smpLfo = osc('sine', 1, 0);
      M.smpLfoG = G(0);
      M.smpLfo.connect(M.smpLfoG);
      M.smpLfoG.connect(M.smpF1.detune);
      M.smpLfoG.connect(M.smpF2.detune);
      M.smpLfo.start();
    }
    /* v1.148 the free-running wobble is gone: smpSweep moves the filter in time with the bars (see smpStep) */
    M.smpLfoG.gain.setTargetAtTime(0, t, 0.05);
    if (!sw)
      [M.smpF1, M.smpF2].forEach(f => {
        f.detune.cancelScheduledValues(t);
        f.detune.setTargetAtTime(0, t, 0.05);
      });
  }
  {
    /* v1.0: the loop loses its low end whenever your bass plays with it (it used to only when the loop sat on top of the whole band) */ const full = smpLowAuto() && smpKN().eqL !== 0;
    smpEqApply(t);
    if (!M.smpLC) {
      M.smpLC = BQ('highpass', 20, 0.7);
      try {
        M.smpOut.disconnect();
      } catch (e) {
        quiet(e);
      }
      M.smpOut.connect(M.smpLC).connect(M.musicBus);
    }
    M.smpLC.frequency.setTargetAtTime(full ? 190 : 20, t, 0.05);
  }
  /* v0.232: the phaser sweeps in time (one slow jet-plane pass every 2 bars), VINYL adds crackle, wow and flutter */
  /* PHASER styles along the knob: SOFT (a slow pass every 2 bars), DEEP (every bar, wider, a little ring), JET (every half bar, ringing, flanger-like) */
  {
    const v = smpK('phaser', 0),
      st = v < 0.35 ? 0 : v < 0.7 ? 1 : 2;
    if (M.smpPhL) M.smpPhL.frequency.setTargetAtTime(S.bpm / 60 / (smpKN().phSlow ? 16 : [8, 4, 2][st]), t, 0.05);
    if (M.smpPhD) M.smpPhD.gain.setTargetAtTime([1500, 2200, 2700][st], t, 0.05);
    if (M.smpPhFb) M.smpPhFb.gain.setTargetAtTime([0, 0.35, 0.62][st] * (v > 0.02 ? 1 : 0), t, 0.05);
  }
  {
    const v = smpK('vinyl', 0);
    if (!M.smpWowG) {
      M.smpWowG = G(0);
      const w = osc('sine', 0.55, 0),
        wg = G(1),
        f = osc('sine', 6.3, 0),
        fg = G(0.18);
      w.connect(wg).connect(M.smpWowG);
      f.connect(fg).connect(M.smpWowG);
      w.start();
      f.start();
      const n = ctx.sampleRate * 4,
        nb = ctx.createBuffer(1, n, ctx.sampleRate),
        d = nb.getChannelData(0);
      for (let i = 0; i < n; i++) {
        d[i] = Math.random() < 0.0006 ? (Math.random() * 2 - 1) * (Math.random() < 0.2 ? 1 : 0.35) : 0;
      }
      for (let i = 1; i < n; i++) d[i] += d[i - 1] * 0.35;
      const ns = ctx.createBufferSource();
      ns.buffer = nb;
      ns.loop = true;
      M.smpCrk = G(0);
      const hp = BQ('highpass', 1800, 0.7);
      ns.connect(hp).connect(M.smpCrk).connect(M.smpPump);
      ns.start();
    }
    M.smpWowG.gain.setTargetAtTime(v * 22, t, 0.05);
    /* past halfway VINYL turns gritty: 12 bits and a duller top, down to 7 bits and 7 kHz at the end */
    /* v1.154 'gritty 12-bit' is the SP-12 / SP-1200 exactly (12 bits, 26.04 kHz, aliasing); 'crushed' goes on down to 7 bits at 13 kHz */
    const g = clamp((v - 0.5) / 0.5, 0, 1),
      h = clamp((g - 0.6) / 0.4, 0, 1),
      bits = g > 0 ? Math.round(12 - h * 5) : 16,
      rate = g > 0 ? 26040 - h * 13000 : 96000;
    if (g > 0 && !M.smpSP) smpSPLoad();
    if (M.smpSP) {
      M.smpSP.parameters.get('bits').setValueAtTime(bits, t);
      M.smpSP.parameters.get('rate').setValueAtTime(rate, t);
    }
    const sb = M.smpSP ? 16 : bits;
    if (M.smpGrit && M.smpGrit._b !== sb) {
      M.smpGrit.curve = smpBits(sb);
      M.smpGrit._b = sb;
    }
    if (M.smpGritLP) M.smpGritLP.frequency.setTargetAtTime(g > 0 ? (M.smpSP ? 16000 - h * 7000 : 13000 - h * 5000) : 20000, t, 0.05);
    M.smpCrk.gain.setTargetAtTime(S.smp.on ? v * 0.35 : 0, t, 0.05);
  }
  if (M.smpSq) {
    /* past halfway PUMP adds SQUASH: down to -30 dB threshold, ratio up to 10, with make-up gain so it does not get louder or softer */
    const q = clamp((smpK('pump', 0.5) - 0.5) / 0.5, 0, 1);
    M.smpSq.threshold.setTargetAtTime(-q * 28, t, 0.03);
    M.smpSq.ratio.setTargetAtTime(1 + q * 7, t, 0.03);
    /* the compressor adds its own make-up gain; this takes it back out (measured) so SQUASH changes the feel, not the level */
    M.smpSqG.gain.setTargetAtTime(Math.pow(10, (-11.2 * q * (1 - q) - 0.3 * q) / 20), t, 0.05);
  }
  {
    const v = smpK('phaser', 0);
    M.smpPhW.gain.setTargetAtTime(v * 0.9 * (v < 0.35 ? 1 : v < 0.7 ? 0.8 : 0.55), t, 0.03);
  }
  /* cardDb: a flip card's own make-up, so every card is about as loud as the clean loop */
  M.smpOut.gain.setTargetAtTime(1.15 * Math.pow(10, ((smpK('level', 0.6) - 0.6) * 30 + smpK('cardDb', 0)) / 20), t, 0.03);
}

/* record 2 bars of the band, starting on the next bar */
const SMP_SRC = [
  ['band', 'BAND'],
  ['keys', 'CHORDS'],
  ['chank', 'GUITAR'],
  ['hstr', 'ANSWER'],
  ['lead', 'HOOK'],
  ['drums', 'DRUMS'],
  ['perc', 'PERC'],
  ['bass', 'BASS']
];
const smpSrcName = () => (SMP_SRC.find(x => x[0] === (S.smpSrc || 'band')) || SMP_SRC[0])[1];
/* v1.0 4-BAR LOOPS: a loop is 2 or 4 bars (SMP.bars). It is always cut into 32 slices; in a 4-bar loop each slice lasts an 8th note, so chops, pads, LENGTH and START all keep working */
const smpB = () => (SMP && SMP.bars === 4 ? 2 : 1),
  smpSpan = () => 32 * sd() * smpB();
/* bars needed to hold your whole chord progression: 4 if bars 3-4 differ from bars 1-2, else 2 */
/* sampling stays at 2 bars max (your choice); it starts on the first bar of the progression so it lines up with chords 1 and 2 */
const progBars = () => 2;
/* the next start of a 2- or 4-bar phrase, so a sampled loop lines up with the chords */
function nextPhraseTime(bars) {
  if (!S.playing) return ctx.currentTime + 0.5;
  const L = 16 * bars;
  return S.nextT + ((L - (S.vstep % L)) % L) * sd();
}
function sampleIt() {
  prePlan(); /* v1.205 heavy: plan ahead first */
  ensureAudio();
  /* v1.210 when the band was not playing yet, the first beats after the start came out quiet (the engine still warming up):
     then it records from the next phrase (bar 5) instead of bar 1 */
  const cold = !S.playing;
  if (cold) start();
  if (S.smpRec) return;
  S.smp.on = false;
  const BARS = progBars(),
    sr = ctx.sampleRate,
    t0 = cold ? S.nextT + 64 * sd() : nextPhraseTime(4),
    N = Math.round(16 * BARS * sd() * sr),
    L = new Float32Array(N),
    R = new Float32Array(N);
  let n = 0;
  const src = S.smpSrc || 'band',
    node = src === 'band' ? M.master : M.post[src];
  if (src !== 'band' && S.players[src] && S.players[src].mute) {
    sgtSay(smpSrcName() + ' is not playing. Pick a card for it first, or sample FROM another part.');
    return;
  }
  const done = (L, R) => {
    S.smpRec = false;
    smpSet(L, R, sr, S.bpm, null);
    SMP.bars = BARS;
    SMP.src = src;
    SMP.from = 'song';
    S.smpView = 'play';
    smpMixSet(src === 'band' ? 'lead' : src);
    smpApply();
    S.smp.on = true;
    smpStore();
    sgtSay('Got it! Now that is a disco sample. Play with FILTER and CHOP.');
    refreshWalk();
    /* v1.0 fix: the panel kept saying RECORDING after the take was in */ try {
      if (S.mode === 'walk' && WALK[S.walk.step] === 'sample') drawKnobs('sample');
    } catch (e) {
      quiet(e);
    }
    saveSoon();
  };
  /* v0.198: record in the audio worklet, frame-exact. Old way (ScriptProcessor) hears its input two buffers late, so its start point was ~0.19 s early */
  if (MI) {
    try {
      const rn = new AudioWorkletNode(ctx, 'dd-rec', {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          outputChannelCount: [1],
          channelCount: 2,
          channelCountMode: 'explicit',
          processorOptions: { t0, n: N }
        }),
        mute = G(0);
      node.connect(rn);
      rn.connect(mute).connect(ctx.destination);
      S.smpRec = true;
      sgtSay(
        'Recording ' +
          BARS +
          ' bars of ' +
          (src === 'band' ? 'your band' : 'the ' + smpSrcName().toLowerCase()) +
          '... hold still!'
      );
      refreshWalk();
      rn.port.onmessage = e => {
        try {
          node.disconnect(rn);
        } catch (err) {
          quiet(err);
        }
        rn.disconnect();
        done(e.data.L, e.data.R);
      };
      return;
    } catch (e) {
      quiet(e);
    }
  }
  const BS = 4096,
    sp = ctx.createScriptProcessor(BS, 2, 2),
    mute = G(0);
  node.connect(sp);
  sp.connect(mute).connect(ctx.destination);
  S.smpRec = true;
  sgtSay(
    'Recording 2 bars of ' + (src === 'band' ? 'your band' : 'the ' + smpSrcName().toLowerCase()) + '... hold still!'
  );
  refreshWalk();
  sp.onaudioprocess = e => {
    const tb = (e.playbackTime ?? ctx.currentTime) - (2 * BS) / sr,
      a = e.inputBuffer.getChannelData(0),
      b = e.inputBuffer.numberOfChannels > 1 ? e.inputBuffer.getChannelData(1) : a;
    let i0 = Math.round((t0 - tb) * sr);
    if (i0 >= a.length) return;
    i0 = Math.max(0, i0);
    for (let i = i0; i < a.length && n < N; i++, n++) {
      L[n] = a[i];
      R[n] = b[i];
    }
    if (n >= N) {
      sp.disconnect();
      try {
        node.disconnect(sp);
      } catch (err) {
        quiet(err);
      }
      done(L, R);
    }
  };
}
function smpSet(L, R, sr, bpm, kroot, keepClean) {
  if (!LOOP_SW) loopFork(); /* another recording, or another cut of it, picked in pattern B is B's own */
  /* v1.0: loops are mono (your choice): half the storage, and what you hear is exactly what is saved */ if (
    R &&
    R !== L
  ) {
    const Mo = new Float32Array(L.length);
    for (let i = 0; i < Mo.length; i++) Mo[i] = (L[i] + R[i]) * 0.5;
    L = Mo;
    R = Mo;
  } else R = L;
  const buf = ctx.createBuffer(2, L.length, sr);
  buf.getChannelData(0).set(L);
  buf.getChannelData(1).set(R);
  const rev = ctx.createBuffer(2, L.length, sr);
  for (let c = 0; c < 2; c++) {
    const s = buf.getChannelData(c),
      d = rev.getChannelData(c);
    for (let i = 0; i < s.length; i++) d[i] = s[s.length - 1 - i];
  }
  const cl = keepClean && SMP ? SMP.clean : { L, R };
  SMP = {
    buf,
    rev,
    bpm: bpm || S.bpm,
    kroot: kroot == null ? null : kroot,
    _kd: SMP && SMP._kd /* the key match's octave (smpSemi) survives a re-cut: ADJUST makes a new loop on every tap */,
    clean: cl,
    title: (keepClean && SMP && SMP.title) || '',
    src: (keepClean && SMP && SMP.src) || null,
    from: (keepClean && SMP && SMP.from) || null,
    credit: (keepClean && SMP && SMP.credit) || null
  };
  smpChain();
  /* FIT TO THE CHORDS: read the new loop's notes and tuning now, not inside the first sequencer tick */
  if (typeof bandFitScores === 'function')
    setTimeout(() => {
      try {
        bandFitScores();
      } catch (e) {
        quiet(e);
      }
    }, 0);
}

/* played every 16th by the sequencer: runs of following slices play as one piece, so a straight loop is seamless */
/* v0.199 LENGTH + START: the loop can be cut to 1 bar, half a bar or 1 beat, starting anywhere (tap the wave) */
const SMP_LEN = [
  [32, '2 BARS'],
  [16, '1 BAR'],
  [8, '2 BEATS'],
  [4, '1 BEAT']
];
function smpLen() {
  return (SMP_VIEW ? SMP_VIEW.len : S.smpLen) || 32;
}
function smpLenName() {
  const n = smpLen() * (SMP && SMP.bars === 4 ? 2 : 1);
  return n >= 64 ? '4 BARS' : n >= 32 ? '2 BARS' : n >= 16 ? '1 BAR' : n >= 8 ? '2 BEATS' : '1 BEAT';
}
function smpStart() {
  return smpLen() >= 32 ? 0 : ((((SMP_VIEW ? SMP_VIEW.st : S.smpStart) || 0) % 32) + 32) % 32;
}
/* v1.148 SWEEP, refined: locked to the bars. Each period the filter starts closed, opens smoothly (log-shaped, like a hand on the knob)
   up to where FILTER is set at the middle, and closes again. LOW PASS opens from about 200 Hz, HIGH PASS thins out and comes back, BAND PASS travels. */
function smpSweep(x) {
  const [sw, lab, shp] = smpSW(),
    ph = sw ? (x.bar * 16 + x.bs) % (sw * 4) : 0;
  /* a new style starts right away, from where the round is now (an 8-bar rise does not wait for the next 8 bars) */
  if (!sw || !M.smpF1 || (ph && S._swLab === lab + smpFT()[0])) return;
  S._swLab = lab + smpFT()[0];
  const f0 = ph / (sw * 4);
  const ft = smpFT()[0],
    per = sw * (60 / S.bpm) * (1 - f0),
    top = Math.min(20000, 80 * Math.pow(2, smpK('filter', 1) * 8)),
    dep =
      ft === 'lowpass' ? Math.min(5400, Math.max(1200, 1200 * Math.log2(top / 300))) : ft === 'highpass' ? 3600 : 3000,
    N = shp === 'steps' ? 128 : 64,
    sh = SW_SHAPE[shp] || SW_SHAPE.wave,
    c = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const u = sh(f0 + (1 - f0) * (i / (N - 1)));
    c[i] = ft === 'lowpass' ? -dep * (1 - u) : ft === 'highpass' ? dep * u : dep * (u - 0.5);
  }
  [M.smpF1, M.smpF2].forEach(f => {
    try {
      f.detune.cancelScheduledValues(x.t);
      f.detune.setValueCurveAtTime(c, x.t, per * 0.999);
    } catch (e) {
      quiet(e);
    }
  });
}
/* v2.095 the piece of the loop that is sounding: it ends when a new piece starts (a flip card tapped halfway the bar), at a rest, and on STOP */
let smpCur = null;
function smpHush(t) {
  const c = smpCur;
  smpCur = null;
  if (!c || !ctx) return;
  t = Math.max(t || 0, ctx.currentTime);
  if (c.end < t + 0.006) return;
  try {
    c.g.gain.cancelScheduledValues(t);
    c.g.gain.setValueAtTime(t < c.t + 0.002 ? 0 : 1, t);
    c.g.gain.linearRampToValueAtTime(0, t + 0.005);
    c.src.stop(t + 0.01);
  } catch (e) {
    quiet(e);
  }
}
function smpStep(x) {
  if (!S.smp.on || !SMP) return;
  if (S.smpClick && mvOpen()) alignClick(x); /* v2.022 ALIGN's click on the beats */
  smpChain();
  if (x.s % 16 === 0) smpView2();
  smpSweep(x);
  if (S.smpBuild && x.s % 16 === 0) smpBuildBar();
  /* v1.1 LOOP SHRINKS (a build): the loop's first bar repeats in shorter and shorter pieces: 1 bar, 1/2, 1/4, 1/8 */
  if (S.mode === 'track' && S.curBar && S.curBar.loopRpt) {
    const L = S.curBar.loopRpt,
      s16 = x.s % 16;
    if (s16 % L === 0) smpHit(0, x.t, L * x.d);
    return;
  }
  /* v0.232 BEAT REPEAT: the last 2 beats of the next bar repeat the slice on beat 3, in 8ths, 16ths or 32nds */
  if (S.smpRpt) {
    const R = S.smpRpt;
    if (R.bar == null && x.s % 16 === 0) R.bar = Math.floor(S.ui.s / 16) >= 0 ? x.s >> 4 : 0;
    if (R.bar != null) {
      const s16 = x.s % 16;
      if (x.s >> 4 === R.bar && s16 >= 8) {
        const st = Math.floor(x.s / 16) * 16 + 8,
          rr = R.rate;
        if (rr >= 1 && (s16 - 8) % rr !== 0) return;
        smpHit(st % 32, x.t, rr >= 1 ? rr * x.d : x.d / 2);
        if (rr < 1) smpHit(st % 32, x.t + x.d / 2, x.d / 2);
        if (s16 === 15) {
          S.smpRpt = null;
          try {
            const b = document.querySelector('#wknobs .krpt');
            if (b) b.classList.remove('on');
          } catch (e) {
            quiet(e);
          }
        }
        return;
      }
      if (x.s >> 4 !== R.bar && x.s % 16 === 0 && R.bar != null && x.s >> 4 > R.bar) S.smpRpt = null;
    }
  }
  /* v0.232 CHOP PADS: a recorded pad pattern replaces the chop order */
  if (S.smpPadPat && S.smpPadOn) {
    const s = x.s % 32,
      k = S.smpPadPat[s];
    if (k != null && SMP.pads && SMP.pads[k])
      smpHitAt(SMP.pads[k], x.t, (SMP.pads[k + 1] ?? SMP.buf.length) - SMP.pads[k]);
    return;
  }
  const B = smpB();
  if (B === 2 && x.s % 2) return;
  const s = ((x.s % (32 * B)) / B) | 0;
  /* v2.094 STAB every 2 bars (Wim): the second bar rests */
  if (s >= 16 && smpEvery2()) {
    S.smpRun = 0;
    smpHush(x.t);
    return;
  }
  const cn = chopNow(s),
    ord0 = cn ? CHOPS[chopIdx()][1]() : CHOPS[0][1](),
    /* v2.096 an order can be four bars long: the two bars that are on now */
    half = ord0.length === 64 && Math.floor((x.bar * 16 + x.bs) / (32 * B)) % 2 ? 32 : 0,
    ord = ord0.length === 64 ? ord0.slice(half, half + 32) : ord0,
    rev = cn && chopRev(),
    LN = smpLen(),
    ST = smpStart(),
    Q = i => (ord[i] < 0 ? -1 : (ST + (ord[i] % LN)) % 32);
  if (ord[s] < 0) {
    S.smpRun = 0;
    smpHush(x.t);
    return;
  }
  const semi = smpSemi() + (cn && CHOPS[chopIdx()][0] === 'flip' ? flipSemi(s) : 0),
    /* v1.111 KEEP PITCH: a copy rendered in the right key and tempo (Signalsmith Stretch, 49g-stretch.js) plays at its own speed */
    ssb0 = smpSSGet(rev, semi);
  /* v1.147 no glitch mid-bar: the clean (stretched) copy only takes over at the start of a bar, and a new shift is fetched ahead every bar */
  if (s % 16 === 0) {
    S.smpUseSS = !!ssb0;
    if (s === 0 && smpKeep()) smpSSGet(false, smpSemi() + (S.keyLift ? -2 : 2));
  } else if (!ssb0) S.smpUseSS = false;
  const ssb = S.smpUseSS ? ssb0 : null,
    cut = Math.abs(semi) > 0.05 && !ssb ? 4 : 16;
  /* v2.099 a card or a piece you just tapped comes in on the next beat, not after the bar */
  if (S.smpNow && s % 4 === 0) {
    S.smpNow = false;
    S.smpRun = 0;
  }
  if (s > 0 && Q(s) === Q(s - 1) + 1 && S.smpRun > 0) {
    S.smpRun--;
    return;
  }
  let k = 1;
  while (s + k < 32 && ord[s + k] >= 0 && Q(s + k) === Q(s + k - 1) + 1 && (s + k) % cut !== 0) k++;
  S.smpRun = k - 1;
  const buf = ssb || smpPlayBuf(rev),
    sl = buf.duration / 32,
    rate = (buf.duration / 32 / (sd() * B)) * (ssb ? 1 : Math.pow(2, semi / 12)),
    dur = k * x.d * B,
    src = ctx.createBufferSource(),
    g = G(0);
  src.buffer = buf;
  src.playbackRate.value = rate;
  const off = (rev ? 31 - Q(s) - (k - 1) : Q(s)) * sl;
  g.gain.setValueAtTime(0, x.t);
  g.gain.linearRampToValueAtTime(1, x.t + 0.002);
  g.gain.setValueAtTime(1, x.t + dur - Math.min(dur * 0.5, (cn && smpKN().soft) || 0.003));
  g.gain.linearRampToValueAtTime(0, x.t + dur);
  if (M.smpWowG) M.smpWowG.connect(src.detune);
  src.connect(g).connect(M.smpIn);
  src.start(x.t, Math.max(0, off), dur * rate + 0.01);
  src.stop(x.t + dur + 0.02);
  smpHush(x.t);
  smpCur = { src, g, t: x.t, end: x.t + dur };
  /* v0.214: the loop's pump is triggered by the kick itself (see pumpAt), the same sidechain as the band */
}
/* v0.190: the BAND knob decides what plays with the loop (default: the whole band, on top) */
const smpOn = () =>
  S.smp.on &&
  SMP &&
  !S.walkSolo /* v1.0: any SOLO (a card step or the pattern writer) silences the loop too */ &&
  (S.mode !== 'walk' || S.walk.smpOk || S.walk.step >= WALK.indexOf('sample')) &&
  (S.mode !== 'track' ||
    (S.curBar
      ? S.curBar.smp !== false
      : smpInBlk(S.blk))); /* v0.211: in the blocks, only in bars where the loop is in */
/* v0.203 BAND knob: one control for what plays with the loop. Full band on top, the band minus one part (the loop replaces it), or less and less band */
const SMP_MIX = [
  ['full', 'nothing'],
  ['bass', 'the bass'],
  ['lead', 'the hook'],
  ['keys', 'the chords'],
  ['chank', 'the guitar'],
  ['hstr', 'the strings'],
  ['perc', 'the perc'],
  ['drums', 'the drums'],
  ['dp', 'all but drums'],
  ['kick', 'all but the kick'],
  ['alone', 'everything']
];
function smpMixI() {
  return Math.max(0, Math.min(SMP_MIX.length - 1, Math.round(smpK('mix', 0.2) * (SMP_MIX.length - 1))));
}
function smpMix() {
  return SMP_MIX[smpMixI()][0];
}
function smpMixL() {
  return SMP_MIX[smpMixI()][1];
}
function smpMixSet(k) {
  const i = SMP_MIX.findIndex(x => x[0] === k);
  setKn('sample', 'mix', Math.max(0, i) / (SMP_MIX.length - 1));
}
function smpPartOn(p) {
  if (!smpOn()) return true;
  if (S.smpSolo) return false;
  const m = smpMix();
  if (m === 'full') return true;
  if (m === 'alone') return false;
  if (m === 'dp') return p === 'drums' || p === 'perc';
  if (m === 'kick') return p === 'drums';
  return p !== m;
}
const smpKickOnly = () => smpOn() && smpMix() === 'kick';

/* keep the sample in this browser */
/* v1.0 SMALL AUDIO: every loop and vocal is stored as ONE channel of 16-bit numbers (it was two channels of 32-bit, twice over for loops: an 8 times saving).
   auCompact makes that form for storing, auExpand turns a stored record (new or old) back into what the app plays. */
function auCompact(v) {
  const o = { ...v },
    L = v.L,
    R = v.R;
  if (!(L instanceof Int16Array)) {
    const n = L.length,
      q = new Int16Array(n),
      two = R && R !== L && R.length === n;
    for (let i = 0; i < n; i++) {
      const x = two ? (L[i] + R[i]) * 0.5 : L[i];
      q[i] = Math.max(-32768, Math.min(32767, Math.round(x * 32767)));
    }
    o.L = q;
  }
  delete o.R;
  delete o.cL;
  delete o.cR;
  delete o.id;
  o.i16 = 1;
  return o;
}
function auExpand(v) {
  if (!v || !v.i16 || !(v.L instanceof Int16Array)) return v;
  const n = v.L.length,
    f = new Float32Array(n);
  for (let i = 0; i < n; i++) f[i] = v.L[i] / 32767;
  return { ...v, L: f, R: f };
}
function smpDB() {
  return new Promise((res, rej) => {
    try {
      const r = indexedDB.open('discodasco', 4);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('smp')) d.createObjectStore('smp');
        if (!d.objectStoreNames.contains('crate')) d.createObjectStore('crate');
        /* v1.0: the loop and vocals that belong to a saved groove */ if (!d.objectStoreNames.contains('audio'))
          d.createObjectStore('audio');
        /* the booth's takes (44h) */ if (!d.objectStoreNames.contains('takes')) d.createObjectStore('takes');
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) {
      rej(e);
    }
  });
}
function smpPack() {
  const b = SMP.buf;
  return auCompact({
    L: b.getChannelData(0),
    sr: b.sampleRate,
    bpm: SMP.bpm,
    kroot: SMP.kroot,
    title: SMP.title,
    src: SMP.src || null,
    from: SMP.from || null,
    credit: SMP.credit || null,
    bars: SMP.bars || 2,
    kind2: SMP.kind || null
  });
}
function smpUnpack(v, keep) {
  v = auExpand(v);
  smpSet(v.cL || v.L, v.cR || v.R, v.sr, v.bpm, v.kroot);
  if (v.kind2) SMP.kind = v.kind2;
  SMP.title = v.title || '';
  SMP.src = v.src || null;
  SMP.from = v.from || null;
  SMP.credit = v.credit || null;
  if (v.cL) smpSet(v.L, v.R, v.sr, v.bpm, v.kroot, true);
  SMP.bars = v.bars || 2;
}
/* v1.210 saving the loop (packing ~60 ms of audio data) waits for an idle moment; several saves in a row become one */
let smpStoreQ = false;
function smpStore() {
  if (!loopAny() || smpStoreQ) return;
  smpStoreQ = true;
  idleRun(async () => {
    smpStoreQ = false;
    if (!loopAny()) return;
    try {
      const two = loopOwn() ? loopRecs() : null,
        v = two ? two.A : smpPack(),
        db = await smpDB(),
        st = db.transaction('smp', 'readwrite').objectStore('smp');
      if (v) st.put(v, 'loop');
      else st.delete('loop');
      if (two && two.B) st.put(two.B, 'loopB');
      else st.delete('loopB');
    } catch (e) {
      quiet(e);
    }
  });
}
/* v1.0 NEW GROOVE starts without a sample loop; the old one is kept aside so BRING BACK can return it */
let SMP_PREV = null;
async function smpForget(startup) {
  if (loopOwn() && slotNow() === 'B') loopX(); /* the way back starts on A */
  SMP_PREV = { buf: SMP, lo: loopOwn() ? LOOP_O : null, on: S.smp.on, vox: (VOX_SLOT === 'B' ? VOX_O.vox : S.vox).map(v => ({ ...v })), vo: voxDiffer() ? (VOX_SLOT === 'B' ? voxGrab() : VOX_O) : null };
  voxHome();
  loopClear();
  SMP = null;
  S.smp.on = false;
  S.smpSolo = false;
  S.smpPadPat = null;
  S.smpView = null;
  /* at app start the old loop is not loaded yet: park it as 'prev' in the browser so BRING BACK can still find it */
  try {
    const db = await smpDB(),
      os = () => db.transaction('smp', 'readwrite').objectStore('smp');
    if (startup) {
      const v = await new Promise(res => {
        const q = db.transaction('smp').objectStore('smp').get('loop');
        q.onsuccess = () => res(q.result);
        q.onerror = () => res(null);
      });
      if (v) os().put(v, 'prev');
      else os().delete('prev');
    } else os().delete('prev');
    os().delete('loop');
    os().delete('loopB');
  } catch (e) {
    quiet(e);
  }
}
function smpBack(on) {
  const P = SMP_PREV;
  SMP_PREV = null;
  if (P) VOX_O = P.vo || null;
  if (P)
    P.vox.forEach((v, i) => {
      if (S.vox[i] && v.buf) Object.assign(S.vox[i], { buf: v.buf, bufR: v.bufR, bufT: v.bufT, credit: v.credit });
    });
  if (!P || (!P.buf && !P.lo)) {
    (async () => {
      try {
        ensureAudio();
        const db = await smpDB();
        const v = await new Promise(res => {
          const q = db.transaction('smp').objectStore('smp').get('prev');
          q.onsuccess = () => res(q.result);
          q.onerror = () => res(null);
        });
        if (!v) return;
        smpUnpack(v);
        S.smp.on = on !== false;
        db.transaction('smp', 'readwrite').objectStore('smp').delete('prev');
        try {
          smpApply();
        } catch (e) {
          quiet(e);
        }
        smpStore();
        refresh();
      } catch (e) {
        quiet(e);
      }
    })();
    return;
  }
  SMP = P.buf;
  S.smp.on = P.on;
  LOOP_O = P.lo || null;
  S.loopOwn = LOOP_O ? true : null;
  if (LOOP_O) S.smpSlot = 'A';
  try {
    smpApply();
  } catch (e) {
    quiet(e);
  }
  smpStore();
}
async function smpRestore() {
  try {
    const db = await smpDB();
    const v = await new Promise((res, rej) => {
      const q = db.transaction('smp').objectStore('smp').get('loop');
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej(q.error);
    });
    if (S.loopOwn && !LOOP_O && !SMP && ctx) {
      const b = await new Promise(res => {
        const q = db.transaction('smp').objectStore('smp').get('loopB');
        q.onsuccess = () => res(q.result);
        q.onerror = () => res(null);
      });
      if (!SMP && S.loopOwn && !LOOP_O) loopFromRecs(v, b);
    } else if (v && ctx && !SMP) smpUnpack(v);
  } catch (e) {
    quiet(e);
  }
}

/* the waveform on the SAMPLE IT page, with the slices and the playhead */
function drawSample(g, W, H, L, d) {
  g.fillStyle = '#261a1f';
  g.fillRect(0, 0, W, H);
  if (!SMP) {
    g.fillStyle = '#bfae9a';
    g.textAlign = 'center';
    g.fillText(
      S.smpRec
        ? 'RECORDING…'
        : S.digging
          ? 'DIGGING…'
          : smpPick() === 'rec'
            ? '' /* the DIG button says this; the wave stays blank */
            : smpPick() === 'file'
              ? 'CHOOSE A WAV FILE FROM YOUR PHONE'
              : smpPick() === 'lib'
                ? 'PICK ONE OF YOUR SAVED LOOPS'
                : 'SAMPLE ' + progBars() + ' BARS OF YOUR GROOVE, ON THE BEAT',
      W / 2,
      H / 2
    );
    g.textAlign = 'left';
    return;
  }
  /* v1.416 the wave's peaks are worked out once per loop and width (was: the whole loop read again three times a second) */
  if (!SMP._pk || SMP._pk.buf !== SMP.buf || SMP._pk.W !== W) {
    const a = SMP.buf.getChannelData(0),
      n = a.length,
      step = Math.max(1, Math.floor(n / W)),
      P = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      let m = 0;
      const i0 = Math.floor((x / W) * n);
      for (let i = i0; i < i0 + step && i < n; i += 4) m = Math.max(m, Math.abs(a[i]));
      P[x] = m;
    }
    SMP._pk = { buf: SMP.buf, W, P };
  }
  const col = COL.vox,
    PK = SMP._pk.P;
  g.fillStyle = col;
  g.globalAlpha = S.smp.on ? 0.85 : 0.35;
  for (let x = 0; x < W; x++) {
    const h = PK[x] * H * 0.9;
    g.fillRect(x, H / 2 - h / 2, 1, Math.max(1, h));
  }
  g.globalAlpha = 1;
  /* UI audit Phase 7 (§33): the beat grid was drawn but too faint to read — beats and bars stand
     out now, and every beat carries its number along the bottom */
  for (let s = 0; s < 32; s++) {
    g.fillStyle =
      s % 16 === 0 ? 'rgba(243,230,208,.6)' : s % 4 === 0 ? 'rgba(243,230,208,.32)' : 'rgba(243,230,208,.06)';
    g.fillRect((s / 32) * W, 0, s % 4 === 0 ? Math.max(1, d * 0.6) : 1, H);
  }
  g.font = `${10 * d}px 'Barlow Condensed',sans-serif`;
  g.fillStyle = 'rgba(243,230,208,.55)';
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  for (let s = 0; s < 32; s += 4) g.fillText(String((s / 4) % 4 + 1), (s / 32) * W + 3 * d, H - 4 * d);
  if (smpEvery2()) {
    g.fillStyle = 'rgba(0,0,0,.6)';
    g.fillRect(W / 2, 0, W / 2, H);
  }
  if (smpLen() < 32) {
    const a0 = smpStart(),
      LN = smpLen();
    g.fillStyle = 'rgba(0,0,0,.55)';
    for (let s = 0; s < 32; s++) {
      const inn = (s - a0 + 32) % 32 < LN;
      if (!inn) g.fillRect((s / 32) * W, 0, W / 32 + 1, H);
    }
    g.fillStyle = '#e9b949';
    g.fillRect((a0 / 32) * W, 0, 2 * d, H);
  }
  {
    const rp = smpMix() !== 'full',
      t = S.smp.on
        ? S.smpSolo
          ? 'SOLO'
          : smpMix() === 'full'
            ? 'ON TOP'
            : 'REPLACES ' + smpMixL().toUpperCase()
        : 'LOOP OFF';
    g.font = `700 ${10 * d}px 'Barlow Condensed',sans-serif`;
    const tw = g.measureText(t).width;
    g.fillStyle = 'rgba(29,19,22,.8)';
    g.fillRect(W - tw - 12 * d, 2 * d, tw + 10 * d, 14 * d);
    g.fillStyle = rp && S.smp.on ? '#e9b949' : '#f3e6d0';
    g.textBaseline = 'middle';
    g.fillText(t, W - tw - 7 * d, 9 * d);
  }
  {
    /* UI audit Phase 7 (§35): on the CUES page this wave is the LOOP — the panel under it is the whole
       record and says so; the label here keeps the two waveforms from looking like duplicates */
    const t2 =
      (S.smpPage === 'cues' ? 'YOUR LOOP · ' : '') +
      smpLenName() +
      (smpLen() < 32
        ? ' · from beat ' +
          (Math.floor((smpStart() * smpB()) / 4) + 1) +
          (smpStart() % 4 ? '.' + ((smpStart() % 4) + 1) : '')
        : '') +
      (SMP.from === 'rec' && SMP.credit ? ' · ' + String(SMP.credit.artist).slice(0, 24) : '');
    const tw2 = g.measureText(t2).width;
    g.fillStyle = 'rgba(29,19,22,.8)';
    g.fillRect(2 * d, 2 * d, tw2 + 10 * d, 14 * d);
    g.fillStyle = '#f3e6d0';
    g.fillText(t2, 7 * d, 9 * d);
  }
  if (S.playing && S.smp.on && S.ui.s >= 0) {
    const ord = CHOPS[chopIdx()][1](),
      o = ord[S.ui.s % ord.length],
      sl = o < 0 ? -1 : (smpStart() + (o % smpLen())) % 32;
    g.fillStyle = 'rgba(243,230,208,.25)';
    g.fillRect((sl / 32) * W, 0, W / 32, H);
    g.fillStyle = '#f3e6d0';
    g.fillRect(((S.ui.s % 32) / 32) * W, 0, 2 * d, H);
  }
}

function r8(a) {
  return Array.from({ length: 8 }, (_, i) => a + i);
}
