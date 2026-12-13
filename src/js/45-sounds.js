/* v1.0 HOOK SOUNDS: 12 classics (70s-80s) and 12 modern ones, all on the new two-layer hook engine (mi-worklet.js HookVoice).
   L = the two layers: w wave (saw, sq pulse, tri, sin, fm, sync, noise), o octave shift in semitones, u unison voices, det detune in cents, wid stereo spread, g level, pw/pwm pulse width, fr/fi/fie FM ratio/index/index envelope.
   cut filter Hz at middle C, kt key tracking, res resonance, drv drive, fe/fa/fd/fs filter envelope (octaves, attack, decay, sustain), a d s r amp envelope,
   vel velocity on the filter, vib/vd/vr vibrato, gl glide, drift analog drift, cho chorus, pl plate, lp how far the hook's low-pass opens, fb the old sound used when the engine can't run.
   ev even velocity (house piano), hol the hollow middle of a house piano.
   Research: Minimoog glide leads, Prophet-5 brass (filter envelope snaps open then clamps), OB-X micro detune, Juno-60 chorus (BBD, 0.5 Hz), Kraftwerk's LFO on the filter, hard sync swept by an envelope, layering at a few cents for width. */
const HOOK2 = {
  /* v1.429 THE WARM FAMILY (French-touch warmth: detuned saws, a filter mostly closed and moving slowly, slow attacks, chorus, a little drive;
     dealt only with the cards that fit them, see WARM_SND in 46a-cards.js). ride = the filter's slow swell over 16 bars, bits/srd = a 12-bit sampler grain */
  /* v1.429 FM LEADS on the hook engine's FM layer (a sine carrier, a modulator at ratio fr, index fi that the filter envelope opens by fie):
     kept warm with low indexes near ratio 1 and a soft filter */
  fmgrowl: {
    n: 'FM SOFT GROWL',
    era: 'm',
    out: 0.49,
    L: [
      { w: 'fm', fr: 1, fi: 0.9, fie: 0.5, g: 0.8 },
      { w: 'sin', o: -12, g: 0.3 }
    ],
    cut: 1500,
    kt: 0.5,
    res: 0.05,
    drv: 0.35,
    fe: 0.6,
    fa: 0.01,
    fd: 0.5,
    fs: 0.6,
    a: 0.01,
    d: 0.5,
    s: 0.85,
    r: 0.2,
    gl: 0.05,
    vib: 0.06,
    vd: 0.4,
    drift: 0.5,
    cho: 0.25,
    pl: 0.25,
    lp: 2.6,
    fb: 'saw'
  },
  fmwah: {
    n: 'FM WAH LEAD',
    era: 'c',
    out: 0.367 /* v1.516 level from hook-sounds render */,
    L: [{ w: 'fm', fr: 1, fi: 0.3, fie: 2.4, g: 0.85 }],
    cut: 3200,
    kt: 0.4,
    res: 0.05,
    drv: 0.3,
    fe: 0.8,
    fa: 0.035,
    fd: 0.22,
    fs: 0.25,
    a: 0.005,
    d: 0.4,
    s: 0.75,
    r: 0.15,
    vel: 0.8,
    vib: 0.04,
    drift: 0.4,
    cho: 0.2,
    pl: 0.25,
    lp: 3,
    fb: 'square'
  },
  fmsax: {
    n: 'FM WARM SAX',
    era: 'c',
    out: 0.5,
    L: [
      { w: 'fm', fr: 1, fi: 1.1, fie: 0.7, g: 0.85 },
      { w: 'noise', g: 0.05 }
    ],
    cut: 1800,
    kt: 0.4,
    res: 0.04,
    drv: 0.4,
    fe: 0.7,
    fa: 0.05,
    fd: 0.4,
    fs: 0.7,
    a: 0.045,
    d: 0.4,
    s: 0.9,
    r: 0.15,
    vel: 0.7,
    vib: 0.12,
    vd: 0.35,
    vr: 5.2,
    gl: 0.03,
    drift: 0.4,
    cho: 0.15,
    pl: 0.3,
    lp: 2.8,
    fb: 'square'
  },
  fmpluck: {
    n: 'FM FUNK PLUCK',
    era: 'c',
    out: 0.67,
    L: [
      { w: 'fm', fr: 2, fi: 0.8, fie: 3, g: 0.8 },
      { w: 'sin', o: -12, g: 0.25 }
    ],
    cut: 3000,
    kt: 0.4,
    res: 0.05,
    drv: 0.3,
    fe: 0.5,
    fa: 0.001,
    fd: 0.06,
    fs: 0,
    a: 0.001,
    d: 0.22,
    s: 0.15,
    r: 0.08,
    vel: 0.8,
    drift: 0.3,
    cho: 0.2,
    pl: 0.2,
    lp: 3,
    fb: 'pluck'
  },
  warmbrass: {
    n: 'WARM BRASS',
    era: 'm',
    out: 0.5,
    L: [
      { w: 'saw', u: 3, det: 10, wid: 0.6, g: 0.8 },
      { w: 'saw', o: -12, g: 0.35 }
    ],
    cut: 700,
    kt: 0.5,
    res: 0.08,
    drv: 0.45,
    fe: 1.6,
    fa: 0.12,
    fd: 0.8,
    fs: 0.55,
    a: 0.06,
    d: 0.6,
    s: 0.9,
    r: 0.35,
    vel: 0.7,
    vib: 0.05,
    vd: 0.4,
    drift: 0.9,
    cho: 0.45,
    pl: 0.3,
    lp: 2.6,
    fb: 'brass'
  },
  velvetstab: {
    n: 'VELVET STAB',
    era: 'm',
    out: 0.55,
    L: [
      { w: 'saw', u: 3, det: 14, wid: 0.8, g: 0.75 },
      { w: 'tri', o: -12, g: 0.3 }
    ],
    cut: 620,
    kt: 0.4,
    res: 0.12,
    drv: 0.35,
    fe: 1.4,
    fa: 0.004,
    fd: 0.28,
    fs: 0.3,
    a: 0.004,
    d: 0.4,
    s: 0.55,
    r: 0.25,
    vel: 0.6,
    drift: 0.8,
    cho: 0.75,
    pl: 0.25,
    lp: 2.4,
    fb: 'filter'
  },
  samplerpoly: {
    n: 'SAMPLER POLY',
    era: 'm',
    out: 0.5,
    L: [
      { w: 'saw', u: 2, det: 8, wid: 0.5, g: 0.7 },
      { w: 'sq', pw: 0.5, o: -12, g: 0.3 }
    ],
    cut: 1100,
    kt: 0.5,
    res: 0.06,
    drv: 0.55,
    fe: 0.8,
    fa: 0.01,
    fd: 0.4,
    fs: 0.6,
    a: 0.01,
    d: 0.5,
    s: 0.8,
    r: 0.2,
    drift: 0.6,
    cho: 0.35,
    pl: 0.2,
    lp: 2.4,
    bits: 12,
    srd: 2,
    fb: 'filter'
  },
  fatsoft: {
    n: 'FAT SOFT LEAD',
    era: 'm',
    out: 0.6,
    L: [
      { w: 'saw', g: 0.7 },
      { w: 'sin', o: -12, g: 0.45 }
    ],
    cut: 520,
    kt: 0.6,
    res: 0.15,
    drv: 0.5,
    fe: 1.2,
    fa: 0.03,
    fd: 0.5,
    fs: 0.4,
    a: 0.02,
    d: 0.5,
    s: 0.85,
    r: 0.25,
    gl: 0.06,
    vib: 0.08,
    vd: 0.45,
    vr: 5,
    drift: 0.7,
    cho: 0.3,
    pl: 0.25,
    lp: 2.4,
    fb: 'saw'
  },
  ridestab: {
    n: 'RIDE STAB',
    era: 'm',
    out: 0.55,
    L: [
      { w: 'saw', u: 3, det: 12, wid: 0.7, g: 0.75 },
      { w: 'saw', o: -12, g: 0.3 }
    ],
    cut: 450,
    kt: 0.4,
    res: 0.2,
    drv: 0.4,
    fe: 0.9,
    fa: 0.004,
    fd: 0.3,
    fs: 0.35,
    a: 0.004,
    d: 0.45,
    s: 0.6,
    r: 0.25,
    ride: 1.8,
    drift: 0.8,
    cho: 0.6,
    pl: 0.3,
    lp: 3,
    fb: 'filter'
  },
  /* v1.118 FM HOOKS: six-operator FM patches from Mutable Instruments Plaits' built-in banks (MIT), played by the DX engine in mi-worklet.js.
     dx = the 128-byte patch (base64, decoded below); tr = semitones; br = brightness offset (the hook's TONE and filter opening move it too) */
  dxclav: { n: 'FUNK CLAV', era: 'c', out: 0.85, br: -0.3, dx64: 'YlcAAFdWAAAgABUAOx9NMABfXwAAY2BZACAAAAArGGMAAF9cHDxjWgAAIAAAADsLYwQAYlcAAFdWAAAgABUAOwRHAgBfXwAAY2BZACAAAAAzB2MEAF9cHDxjWgAAIAAAAEMMYwAAAAAAADIyMjICDTIAAAALGENMQVZJTkVUICA=', L: [], cho: 0.45, pl: 0.18, lp: 2.8, fb: 'pluck' },
  dxclav3: { n: 'CLAV PHASE', era: 'c', out: 0.429 /* v1.516 level from hook-sounds render */, br: -0.04, dx64: 'XQURHkwzAAAKIAAEUgRDGABjKg9jYz0AAAoAAAQ4CFsAAF9jF1RjYwAAAAAABD8MYwQAXxERQmNfAAAmYmIGOBBNBgBjJxUeY1UAAAAAAARwCF0AAFAgEkJjXwAAAAAAADwMYwAAY2JLPDIyMjIDACMeAAAgGENMQVYgICAgMyA=', L: [], cho: 0.45, pl: 0.18, lp: 2.8, fb: 'pluck' },
  dxbrass: { n: 'FM BRASS', era: 'c', out: 0.45, dx64: 'MWMcRGJiWwAnNjIFPAhSAgBNJClHY2JiACcAAA9ACGICAE0kKUdjYmIAJwAADzgIYwIATUxSR2NiYgAnAAAPKAhjAgA+Mx1HUl9gABsABwdwAFYAAEhMY0djWGAAJwAOD3AAYgAAVF9fPDIyMjIVDyUABQA4GEJSQVNTICAgMSA=', L: [], cho: 0.15, pl: 0.2, lp: 3.5, fb: 'brass' },
  dxtrumpet: { n: 'FM TRUMPET', era: 'c', out: 1.043 /* v1.516 level from hook-sounds render */, dx64: 'KjgURmMAAAAAAAAAPwxjDhUwDBYyYz09AAAAAAA1ADIMBEJMFjJjPT0APwAAAD0QSgIAKQwWMmM9PQAAAAAAPQRPAgBjDBYyVQAAAEQAYAQ6HDIEBUYYEzdjVlYAAAAAADoQYwIAVkNfPDQyMjIRDyItBQAgGEJSIFRSVU1QRVQ=', L: [], cho: 0.05, pl: 0.25, lp: 3.5, fb: 'brass' },
  dxstrings: { n: 'FM STRINGS', era: 'c', out: 0.75, dx64: 'SEwKIGNcAAAAAAAAOABGEABMSQocY1wAAAAAAAA4AEIEADFKCiBiYiQAYgAAADgATAQAMw8KL2NcAAAAAAAAaABcBABRDQcZY1wcAAAAAAAIAEoEADA4Ci9iYiQAYgAAADgAXAQAVF9fPDIyMjIBDx5RCAAoDFNUUklOR1MgMiA=', L: [], cho: 0.3, pl: 0.3, lp: 3.5, fb: 'saw' },
  dxfullstr: { n: 'FM FULL STRINGS', era: 'c', out: 0.291 /* v1.516 level from hook-sounds render */, dx64: 'LhkZJGNgYAAuADIAOABDCgAuGRkpY2BgAAAAAAA4AEMAAC4ZGSNjYGAAAAAAADgATgIALhkZK2NgYAAAAAAAcgBjKSBiAAAAY2NjAAAAAQAHAEsEACkqRyJjY2MAAAAAAHMAYwQAY2NjYzIyMjIBDyMAAAAgDEZVTEwgU1RSSU4=', L: [], cho: 0.3, pl: 0.3, lp: 3.5, fb: 'saw' },
  dxhammond: { n: 'FM DRAWBAR', era: 'm', out: 0.383 /* v1.516 level from hook-sounds render */, dx64: 'YC0AY2MAAAAmUSIDOABjDABjVWNjYwAAABtTAAAYAFgMAGFjYmNjY2MAMABQAQgAKgg0YWNiY2NjYwAsVSsDAABDBgBhY2JjY2NjADdjOgM4AFkCAWFjYmNjY2MAAAAAADgAYwIAY2NjYzIyMjIdCCMAAAABDCpIYW1tb25kIDE=', L: [], cho: 0.1, pl: 0.1, lp: 3.5, fb: 'square' },
  dxepiano: { n: 'FM E.PIANO', era: 'm', out: 0.5, dx64: 'Xx0UMmNfAAApABMAcxhPAgBfFBQyY18AAAAAAAADAGMCAF8dFDJjXwAAAAAAADsYWQIAXxQUMmNfAAAAAAAAOwhjAgBfMiNOY0sAAAAAAAA7HDocAGAZGUNjSwAAAAAAAFMIYwIAXkNfPDIyMjIEBiIhAAA4GEUuUElBTk8gMSA=', L: [], cho: 0.3, pl: 0.2, lp: 2.2, fb: 'rhodes' },
  /* v1.118 STRING MACHINE: a divide-down string synth line, two saw layers an octave apart, detuned, through a deep ensemble chorus */
  solinalead: {
    n: 'STRING MACHINE',
    era: 'c',
    out: 0.42,
    L: [
      { w: 'saw', g: 0.6, u: 2, det: 7, wid: 0.9 },
      { w: 'saw', o: 12, g: 0.42, u: 2, det: 9, wid: 0.9 }
    ],
    cut: 3600,
    kt: 0.3,
    res: 0,
    a: 0.05,
    d: 0.4,
    s: 0.9,
    r: 0.35,
    vib: 0.12,
    vd: 0.3,
    vr: 5.6,
    drift: 0.2,
    cho: 0.95,
    pl: 0.3,
    lp: 3.5,
    fb: 'saw'
  },
  flute: {
    n: 'FLUTE',
    era: 'c',
    out: 0.203 /* v1.516 level from hook-sounds render */ /* v1.168 a bit too quiet */,
    L: [
      { w: 'sin', g: 0.88 },
      { w: 'noise', g: 0.17 } /* v1.168 more breath */
    ],
    cut: 5200,
    kt: 0.3,
    res: 0,
    a: 0.07,
    d: 0.3,
    s: 0.6, /* v1.516 less cheezy: lower sustain, gentler vibrato */
    r: 0.18,
    vib: 0.12,
    vd: 0.35,
    vr: 5.2,
    gl: 0.04,
    drift: 0.25,
    cho: 0.1,
    pl: 0.22,
    lp: 3,
    fb: 'sine'
  },
  minilead: {
    n: 'MINI LEAD',
    era: 'c',
    out: 0.552,
    L: [
      { w: 'saw', u: 2, det: 8, wid: 0.2, g: 0.8 },
      { w: 'sq', o: -12, g: 0.5 }
    ],
    cut: 702 /* v1.758 WARMER baked: through the polish x1.35 this lands on the rated 947.7 (was 900) */,
    kt: 0.6,
    res: 0.35,
    drv: 0.29 /* v1.758: +0.15 in the v1.328 block lands on the rated 0.44 */,
    fe: 2.2,
    fa: 0.003,
    fd: 0.35,
    fs: 0.3,
    a: 0.005,
    d: 0.4,
    s: 0.85,
    r: 0.12,
    vel: 0.8,
    vib: 0.12,
    vd: 0.3,
    gl: 0.06,
    drift: 0.5,
    cho: 0.1,
    pl: 0.15,
    lp: 3,
    fb: 'moog'
  },
  /* by ear (Dec 2026): it was too loud and too sharp. Now about 4 dB down, a darker filter that only opens on the attack, a shorter sync sweep, and a plain saw beside it for body */
  /* v1.114 both brass filters a touch more open (x1.6): on headphones and hi-fi they sounded muffled */
  p5brass: {
    n: 'PROPHET BRASS',
    era: 'c',
    out: 0.414 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 2, det: 7, wid: 0.5, g: 0.85 },
      { w: 'sq', pw: 0.35, g: 0.25 } /* v1.168 less honk: less of the hollow square */
    ],
    cut: 950,
    kt: 0.5,
    res: 0.04,
    drv: 0.25,
    fe: 2.6,
    fa: 0.06,
    fd: 0.45,
    fs: 0.35,
    a: 0.04,
    d: 0.5,
    s: 0.8,
    r: 0.2,
    vel: 1,
    vib: 0.06,
    drift: 0.5,
    cho: 0.25,
    pl: 0.25,
    lp: 3.5,
    fb: 'brass'
  },
  obbrass: {
    n: 'OB BRASS',
    era: 'c',
    out: 0.433 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 3, det: 12, wid: 0.6, g: 0.8 },
      { w: 'saw', o: -12, g: 0.4 }
    ],
    cut: 1040,
    kt: 0.5,
    res: 0.05,
    drv: 0.5,
    fe: 2.6,
    fa: 0.05,
    fd: 0.5,
    fs: 0.45,
    a: 0.03,
    d: 0.5,
    s: 0.85,
    r: 0.25,
    vel: 0.9,
    vib: 0.05,
    drift: 0.8,
    cho: 0.35,
    pl: 0.25,
    lp: 3.5,
    fb: 'brass'
  },
  junopluck: {
    n: 'JUNO PLUCK',
    era: 'c',
    out: 0.799 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'sq', pw: 0.45, pwm: 0.15, g: 0.8 },
      { w: 'sq', o: -12, g: 0.45 }
    ],
    cut: 760,
    kt: 0.7,
    res: 0.36,
    drv: 0.3 /* v1.168 more bite */,
    fe: 3.6,
    fa: 0.001,
    fd: 0.2,
    fs: 0,
    a: 0.001,
    d: 0.35,
    s: 0,
    r: 0.18,
    vel: 0.8,
    drift: 0.3,
    cho: 0.7,
    pl: 0.2,
    lp: 3.5,
    fb: 'juno'
  },
  /* v1.188 ITALO SQUARE rebuilt (Wim: a toy synth): two detuned pulses that breathe (slow PWM), a detuned saw for bite, a square sub an octave down,
     and a rounder resonant low-pass with a longer, softer sweep instead of the quick plip. A little glide between overlapping notes */
  italosq: {
    n: 'ITALO SQUARE',
    era: 'c',
    out: 0.42,
    L: [
      { w: 'sq', u: 2, det: 9, wid: 0.55, pw: 0.42, pwm: 0.13, g: 0.6 },
      { w: 'saw', u: 2, det: 14, wid: 0.7, g: 0.32 },
      { w: 'sq', o: -12, pw: 0.5, g: 0.42 }
    ],
    cut: 1250,
    kt: 0.55,
    res: 0.32,
    drv: 0.55,
    fe: 1.9,
    fa: 0.004,
    fd: 0.5,
    fs: 0.4,
    a: 0.004,
    d: 0.45,
    s: 0.75,
    r: 0.2,
    vel: 0.7,
    vib: 0.07,
    vd: 0.35,
    drift: 0.45,
    cho: 0.45,
    pl: 0.35,
    lp: 3,
    fb: 'square'
  },
  moroder: {
    n: 'MORODER SEQ',
    era: 'c',
    out: 1.371,
    L: [
      { w: 'saw', g: 0.85 },
      { w: 'sq', o: -12, g: 0.35 }
    ],
    cut: 450,
    kt: 0.8,
    res: 0.55,
    drv: 0.3,
    fe: 3.5,
    fa: 0.001,
    fd: 0.14,
    fs: 0.05,
    a: 0.001,
    d: 0.18,
    s: 0.15,
    r: 0.08,
    vel: 1,
    drift: 0.3,
    cho: 0,
    pl: 0.15,
    lp: 3.5,
    fb: 'pluck'
  },
  dxbell: {
    n: 'DX BELL',
    era: 'c',
    /* v1.151 rebuilt (Wim: "horrible"): the old 1:3.5 ratio rang out of tune. Now a harmonic glass bell: a warm 1:1 body whose bright
       attack fades fast, and a soft sparkle two octaves up that dies even quicker. In tune with the chords, sweet rather than clangy */
    out: 1.007 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'fm', fr: 1, fi: 1.1, fie: 2.2, g: 0.62 },
      { w: 'fm', o: 12, fr: 4, fi: 0.7, fie: 3, g: 0.26 }
    ],
    cut: 6500,
    kt: 0.3,
    res: 0,
    fd: 0.6,
    a: 0.001,
    d: 1.3,
    s: 0,
    r: 0.55,
    vel: 0.45,
    drift: 0.15,
    cho: 0.22,
    pl: 0.4,
    lp: 4,
    fb: 'fmbell'
  },
  talkbox: {
    n: 'TALK BOX',
    era: 'c',
    out: 0.065 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', g: 0.8 },
      { w: 'sq', pw: 0.3, g: 0.4 }
    ],
    vow: ['u', 'a'],
    cut: 5000,
    kt: 0.2,
    drv: 0.6,
    fe: 1,
    fa: 0.05,
    fd: 0.35,
    fs: 0.4,
    a: 0.01,
    d: 0.3,
    s: 0.85,
    r: 0.1,
    vib: 0.1,
    vd: 0.3,
    gl: 0.05,
    drift: 0.3,
    cho: 0.1,
    pl: 0.15,
    lp: 3,
    fb: 'talk'
  },
  polystab: {
    n: 'POLY STAB',
    era: 'c',
    out: 1.504 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 2, det: 10, wid: 0.7, g: 0.75 },
      { w: 'sq', o: 12, pw: 0.4, g: 0.25 }
    ],
    cut: 800,
    kt: 0.5,
    res: 0.2,
    drv: 0.3,
    fe: 3,
    fa: 0.001,
    fd: 0.16,
    fs: 0.05,
    a: 0.001,
    d: 0.22,
    s: 0,
    r: 0.12,
    vel: 0.9,
    drift: 0.6,
    cho: 0.45,
    pl: 0.35,
    lp: 3.5,
    fb: 'stab'
  },
  frenchfilter: {
    n: 'FRENCH FILTER',
    era: 'm',
    out: 0.789 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 3, det: 14, wid: 0.5, g: 0.75 },
      { w: 'saw', o: -12, g: 0.35 }
    ],
    cut: 1200,
    kt: 0.5,
    res: 0.4,
    drv: 0.75,
    fe: 1.6,
    fa: 0.002,
    fd: 0.3,
    fs: 0.3,
    a: 0.002,
    d: 0.3,
    s: 0.8,
    r: 0.12,
    vel: 0.8,
    drift: 0.4,
    cho: 0.2,
    pl: 0.15,
    lp: 3.5,
    fb: 'filter'
  },
  supersaw: {
    n: 'BIG SUPERSAW',
    era: 'm',
    out: 0.656,
    L: [
      { w: 'saw', u: 3, det: 12, wid: 0.9, g: 0.6 }, /* v1.516 detune halved: disco, not trance */
      { w: 'saw', o: 12, u: 3, det: 16, wid: 1, g: 0.35 }
    ],
    cut: 5000,
    kt: 0.3,
    res: 0.05,
    drv: 0.2,
    fe: 0.4,
    fd: 0.4,
    fs: 0.6,
    a: 0.01,
    d: 0.4,
    s: 0.85,
    r: 0.25,
    vel: 0.4,
    drift: 0.3,
    cho: 0.3,
    pl: 0.35,
    lp: 3,
    fb: 'supersaw'
  },
  nupluck: {
    n: 'NU PLUCK',
    era: 'm',
    out: 1.294 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 2, det: 9, wid: 0.6, g: 0.7 },
      { w: 'sin', o: 12, g: 0.35 }
    ],
    cut: 600,
    kt: 0.7,
    res: 0.25,
    drv: 0.2,
    fe: 3.6,
    fa: 0.001,
    fd: 0.16,
    fs: 0,
    a: 0.001,
    d: 0.3,
    s: 0,
    r: 0.2,
    vel: 0.8,
    drift: 0.3,
    cho: 0.4,
    pl: 0.4,
    lp: 3.5,
    fb: 'pluck'
  },
  pluckbell: {
    n: 'PLUCK + BELL',
    era: 'm',
    out: 1.295,
    L: [
      { w: 'saw', u: 2, det: 6, wid: 0.3, g: 0.6 },
      { w: 'sq', o: -12, pw: 0.4, g: 0.2 },
      { w: 'fm', o: 12, fr: 4, fi: 1.4, fie: 1.5, g: 0.35 }
    ],
    /* v1.324 reimagined (Wim liked it, wanted it more substantial): detuned body, square underneath, short sustain */
    cut: 1100,
    kt: 0.6,
    res: 0.2,
    fe: 2.8,
    fd: 0.25,
    fs: 0.1,
    a: 0.001,
    d: 0.6,
    s: 0.15,
    r: 0.3,
    vel: 0.7,
    drift: 0.3,
    cho: 0.35,
    pl: 0.45,
    lp: 3.5,
    fb: 'fmpluck'
  },
  voxsynth: {
    n: 'VOX SYNTH',
    era: 'm',
    out: 0.098,
    L: [
      { w: 'saw', u: 3, det: 9, wid: 0.6, g: 0.7 },
      { w: 'saw', o: -12, g: 0.35 },
      { w: 'sq', o: 12, pw: 0.4, g: 0.15 }
    ],
    /* v1.324 reimagined: three-voice saw stack with a body an octave down, more drive into the vowel */
    vow: ['o', 'e'],
    cut: 6000,
    kt: 0.2,
    drv: 0.4,
    fe: 0.8,
    fa: 0.08,
    fd: 0.5,
    fs: 0.5,
    a: 0.03,
    d: 0.4,
    s: 0.85,
    r: 0.2,
    vib: 0.12,
    vd: 0.35,
    gl: 0.06,
    drift: 0.3,
    cho: 0.4,
    pl: 0.35,
    lp: 3,
    fb: 'voxhum'
  },
  acidline: {
    n: 'ACID LINE',
    era: 'm',
    out: 0.5,
    /* v1.1 by ear, was too upfront and cheesy: 4 dB quieter, less squelch (resonance .75 -> .5, filter jump 3.5 -> 2.4 octaves), less drive, accents open the filter less */ L: [
      { w: 'saw', g: 0.8 },
      { w: 'sq', g: 0.3 }
    ],
    cut: 420,
    kt: 0.7,
    res: 0.5,
    drv: 0.4,
    fe: 2.4,
    fa: 0.001,
    fd: 0.2,
    fs: 0.1,
    a: 0.001,
    d: 0.25,
    s: 0.6,
    r: 0.06,
    vel: 0.7,
    gl: 0.07,
    drift: 0.2,
    cho: 0,
    pl: 0.1,
    lp: 4,
    fb: 'saw'
  },
  widestab: {
    n: 'WIDE STAB',
    era: 'm',
    out: 2.526 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 3, det: 18, wid: 0.8, g: 0.7 },
      { w: 'saw', o: 12, u: 2, det: 12, wid: 1, g: 0.3 }
    ],
    cut: 1500,
    kt: 0.4,
    res: 0.15,
    drv: 0.4,
    fe: 2.2,
    fa: 0.001,
    fd: 0.14,
    fs: 0,
    a: 0.001,
    d: 0.25,
    s: 0,
    r: 0.3,
    vel: 0.7,
    drift: 0.4,
    cho: 0.3,
    pl: 0.5,
    lp: 3.5,
    fb: 'stab'
  },
  lofisq: {
    n: 'LO-FI SQUARE',
    era: 'm',
    out: 0.373,
    L: [
      { w: 'sq', pw: 0.35, g: 0.65 }, /* v1.516 narrower pulse, less gameboy */
      { w: 'tri', o: -12, g: 0.4 }
    ],
    cut: 1300,
    kt: 0.4,
    res: 0.1,
    drv: 0.5,
    fe: 0.6,
    fd: 0.3,
    fs: 0.5,
    a: 0.005,
    d: 0.3,
    s: 0.8,
    r: 0.15,
    vib: 0.08,
    vd: 0.2,
    vr: 4.5,
    gl: 0.04,
    drift: 1,
    cho: 0.5,
    pl: 0.2,
    lp: 2.5,
    fb: 'square'
  },
  glasskeys: {
    n: 'GLASS KEYS',
    era: 'm',
    out: 0.62 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'fm', fr: 1, fi: 1.2, fie: 1.8, g: 0.7 },
      { w: 'fm', o: 12, fr: 14, fi: 0.5, fie: 2, g: 0.18 }
    ],
    cut: 8000,
    kt: 0.2,
    fd: 0.4,
    a: 0.001,
    d: 0.9,
    s: 0.25,
    r: 0.4,
    vel: 0.4,
    drift: 0.2,
    cho: 0.45,
    pl: 0.35,
    lp: 3.5,
    fb: 'rhodes'
  },
  sublead: {
    n: 'SAW + SUB',
    era: 'm',
    out: 0.695 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 2, det: 6, wid: 0.3, g: 0.7 },
      { w: 'sin', o: -12, g: 0.55 }
    ],
    cut: 1600,
    kt: 0.5,
    res: 0.2,
    drv: 0.4,
    fe: 1.2,
    fd: 0.3,
    fs: 0.5,
    a: 0.003,
    d: 0.3,
    s: 0.85,
    r: 0.1,
    vib: 0.08,
    gl: 0.05,
    drift: 0.3,
    cho: 0.15,
    pl: 0.15,
    lp: 3,
    fb: 'saw'
  },
  spacelead: {
    n: 'SPACE LEAD',
    era: 'm',
    out: 0.703,
    L: [
      { w: 'saw', u: 3, det: 12, wid: 0.9, g: 0.55 },
      { w: 'saw', o: -12, g: 0.3 },
      { w: 'sq', o: 12, pw: 0.3, pwm: 0.15, g: 0.2 }
    ],
    /* v1.324 reimagined: no more slow mushy swell; quick attack, octave-down body, a resonant sweep on every note */
    cut: 1500,
    kt: 0.5,
    res: 0.35,
    drv: 0.25,
    fe: 1.4,
    fa: 0.04,
    fd: 0.5,
    fs: 0.5,
    a: 0.02,
    d: 0.6,
    s: 0.85,
    r: 0.6,
    vib: 0.12,
    vd: 0.4,
    vr: 4.8,
    drift: 0.4,
    cho: 0.6,
    pl: 0.6,
    lp: 3,
    fb: 'juno'
  },
  housepiano: {
    n: 'HOUSE PIANO',
    era: 'c',
    out: 0.746 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'fm', fr: 1, fi: 2.2, fie: 2.5, u: 2, det: 5, wid: 0.5, g: 0.65 },
      { w: 'fm', o: 12, fr: 3, fi: 0.9, fie: 2.5, g: 0.3 }
    ],
    cut: 9000,
    kt: 0.2,
    fa: 0.001,
    fd: 0.22,
    fs: 0,
    a: 0.001,
    d: 1,
    s: 0,
    r: 0.2,
    ev: 1,
    hol: 0.9,
    drift: 0.2,
    cho: 0.35,
    pl: 0.3,
    lp: 4,
    fb: 'piano'
  },
  /* v1.0 four contemporary sounds took the place of SYNC LEAD, SYNTH WHISTLE, LFO SAW and BLEEP:
    GARAGE ORGAN (the hollow, bouncy organ of the 90s revival: a sine with its octave and twelfth, a key click, a short bounce),
    LO-FI STAB (two detuned saws a fifth apart behind a dark, driven filter that snaps open: a sampled disco chord gone dusty),
    TAPE KEYS (soft keys with a slow wobble and a lot of drift, like a worn cassette),
    KALIMBA (a sine with a short, bell-like tine on top: the woody pluck of afro and melodic house) */
  garageorgan: {
    n: 'GARAGE ORGAN',
    era: 'm',
    out: 0.57,
    L: [
      { w: 'fm', fr: 2, fi: 0.5, g: 0.75 },
      { w: 'sin', o: 19, g: 0.26 },
      /* v1.114 the 2' and 1' drawbars: a house organ's bite lives up there, without them it was all low-mid on good speakers */
      { w: 'sin', o: 24, g: 0.24 },
      { w: 'sin', o: 28, g: 0.12 },
      { w: 'sin', o: 31, g: 0.12 },
      { w: 'sin', o: 36, g: 0.12 }
    ],
    /* v1.326 Wim: brighten it up a bit (it measured dull: 1.3% at 2-5 kHz). More upper drawbars, a little more key click */
    cut: 8000,
    kt: 0.2,
    res: 0,
    fe: 1,
    fa: 0.001,
    fd: 0.05,
    fs: 0,
    a: 0.001,
    d: 0.22,
    s: 0.5,
    r: 0.07,
    vel: 0.2,
    drift: 0.15,
    cho: 0.25,
    pl: 0.2,
    lp: 3.5,
    fb: 'square'
  },
  lofistab: {
    n: 'LO-FI STAB',
    era: 'm',
    out: 0.743 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 2, det: 16, wid: 0.5, g: 0.65 },
      { w: 'saw', o: 7, g: 0.42 }
    ],
    cut: 700,
    kt: 0.4,
    res: 0.3,
    drv: 0.7,
    fe: 1.8,
    fa: 0.002,
    fd: 0.22,
    fs: 0.15,
    a: 0.002,
    d: 0.35,
    s: 0.5,
    r: 0.18,
    vel: 0.6,
    drift: 1,
    cho: 0.5,
    pl: 0.3,
    lp: 2.5,
    fb: 'filter'
  },
  tapekeys: {
    n: 'TAPE KEYS',
    era: 'm',
    out: 0.53,
    L: [
      { w: 'tri', g: 0.75 },
      { w: 'fm', o: 12, fr: 1, fi: 0.8, fie: 1.5, g: 0.25 }
    ],
    cut: 1800,
    kt: 0.4,
    res: 0.05,
    fe: 0.8,
    fd: 0.5,
    fs: 0.3,
    a: 0.006,
    d: 0.8,
    s: 0.4,
    r: 0.35,
    vel: 0.4,
    vib: 0.16,
    vd: 0,
    vr: 0.9,
    drift: 1,
    cho: 0.5,
    pl: 0.3,
    lp: 2.5,
    fb: 'rhodes'
  },
  kalimba: {
    n: 'KALIMBA',
    era: 'm',
    out: 0.72,
    L: [
      { w: 'sin', g: 0.8 },
      { w: 'tri', o: -12, g: 0.35 },
      { w: 'fm', o: 12, fr: 3, fi: 1.4, fie: 3, g: 0.3 }
    ],
    /* v1.324 reimagined: triangle body an octave down, tine rings longer */
    /* v1.755 (Wim, PATCH PREVIEW item 1: 'the bells or kalimba were out of tune'): the tine ratio was 2.76, whose
       sidebands land at 3.52x/7.51x the fundamental - measured -24 dB on a dealt stab, inharmonic against everything.
       Same fix as DX BELL v1.151: integer ratio 3, sidebands land on the 4x/8x harmonics (A/B render: 7.51x -24 -> -50 dB,
       8x -48 -> -28 dB; notes always followed the key - chord-tone stabs, this was the ring, not the pitch) */
    cut: 7000,
    kt: 0.2,
    drv: 0.15,
    fd: 0.1,
    a: 0.001,
    d: 0.55,
    s: 0.06,
    r: 0.25,
    vel: 0.5,
    drift: 0.15,
    cho: 0.2,
    pl: 0.35,
    lp: 3.5,
    fb: 'pluck'
  },
  /* v1.323 THREE NEW HOOK SOUNDS from the disco and disco-house research, replacing the weakest (PLUCK + BELL, SPACE LEAD, VOX SYNTH):
     ODYSSEY LEAD: the bright, rough ARP lead of 70s disco-funk (Odyssey, Pro Soloist): saw + pulse, resonant filter that snaps open, glide, late vibrato.
     JUNO POLY: the post-disco poly lick of the early 80s (Juno-60): saw + square an octave down, filter that closes fast, the deep BBD chorus.
     HORN ENSEMBLE: the 70s string-machine horns (Korg PE, Prophet brass): two saws a few cents apart, the filter opening slower than the volume
     so the note brightens as it grows, louder = brighter, vibrato only on held notes. */
  odyssey: {
    n: 'ODYSSEY LEAD',
    era: 'c',
    out: 0.581 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', u: 2, det: 6, wid: 0.15, g: 0.7 },
      { w: 'sq', o: -12, pw: 0.35, g: 0.24 }
    ],
    cut: 1300,
    kt: 0.6,
    res: 0.45,
    drv: 0.25,
    fe: 2.4,
    fa: 0.004,
    fd: 0.28,
    fs: 0.35,
    a: 0.004,
    d: 0.4,
    s: 0.85,
    r: 0.14,
    vel: 0.9,
    vib: 0.14,
    vd: 0.35,
    vr: 5.6,
    gl: 0.05,
    drift: 0.5,
    cho: 0.3,
    pl: 0.2,
    lp: 3.2,
    fb: 'moog'
  },
  junopoly: {
    n: 'JUNO POLY',
    era: 'c',
    out: 0.661 /* v1.516 level from hook-sounds render */,
    L: [
      { w: 'saw', g: 0.7 },
      { w: 'sq', o: -12, pw: 0.45, pwm: 0.12, g: 0.3 }
    ],
    cut: 1100,
    kt: 0.5,
    res: 0.15,
    drv: 0.1,
    fe: 2.0,
    fa: 0.002,
    fd: 0.3,
    fs: 0.25,
    a: 0.003,
    d: 0.45,
    s: 0.45,
    r: 0.25,
    vel: 0.8,
    drift: 0.35,
    cho: 0.9,
    pl: 0.3,
    lp: 3.2,
    fb: 'juno'
  },
  hornens: {
    n: 'HORN ENSEMBLE',
    era: 'c',
    out: 0.5,
    L: [
      { w: 'saw', u: 2, det: 7, wid: 0.35, g: 0.7 },
      { w: 'saw', o: -12, g: 0.3 }
    ],
    cut: 750,
    kt: 0.8,
    res: 0.18,
    drv: 0.2,
    fe: 1.9,
    fa: 0.12,
    fd: 0.5,
    fs: 0.55,
    a: 0.035,
    d: 0.4,
    s: 0.9,
    r: 0.18,
    vel: 1,
    vib: 0.07,
    vd: 0.45,
    vr: 5.2,
    drift: 0.6,
    cho: 0.3,
    pl: 0.25,
    lp: 3.5,
    fb: 'brass'
  },
  /* v1.323 HOUSE ORGAN: the early-90s house organ hook (the M1 "Organ 2" sound of the classic garage records): three sines across three
     octaves with a fifth on top, a fast percussive decay onto a low sustain, a little drive, and a short key click from its partner layer */
  m1organ: {
    n: 'HOUSE ORGAN',
    era: 'm',
    out: 0.6,
    L: [
      { w: 'sin', g: 0.7 },
      { w: 'sin', o: 12, g: 0.5 },
      { w: 'sin', o: 19, g: 0.32 },
      { w: 'sin', o: 24, g: 0.3 },
      { w: 'sin', o: 28, g: 0.18 },
      { w: 'sin', o: 31, g: 0.16 },
      { w: 'sin', o: 36, g: 0.12 }
    ],
    /* v1.325 analysis: the organ had almost no bite (0.6% at 2-5 kHz); the M1 organ is bright and glassy, so more upper drawbars */
    cut: 7500,
    kt: 0.2,
    drv: 0.28,
    fe: 0.5,
    fa: 0.001,
    fd: 0.06,
    fs: 0,
    a: 0.001,
    d: 0.28,
    s: 0.38,
    r: 0.06,
    vel: 0.3,
    drift: 0.1,
    cho: 0.22,
    pl: 0.18,
    lp: 3.5,
    fb: 'square'
  },
  /* v1.323 PARTNER LAYERS (never offered on their own): the contrasting second layer a hook sound brings (LEAD_PARTNER in 42-voices.js).
     The research on layering: contrast, not a copy; each layer its own range and its own envelope; the main sound in the middle, the support wide */
  pStr: {
    n: 'partner: string tail',
    out: 0.4,
    L: [{ w: 'saw', u: 2, det: 8, wid: 1, g: 0.7 }],
    cut: 2200,
    kt: 0.4,
    a: 0.22,
    d: 0.5,
    s: 0.9,
    r: 0.6,
    drift: 0.3,
    cho: 0,
    pl: 0,
    lp: 3,
    fb: 'saw'
  },
  /* v1.331 Wim: four more warm and airy hook sounds. Warm = low resonance, the filter only gently opens; airy = soft attack, open top,
     lots of chorus and plate, a partner that adds shimmer or breath rather than weight */
  silkpoly: { n: 'SILK POLY', era: 'm', out: 0.568 /* v1.516 level from hook-sounds render */, L: [{ w: 'saw', u: 2, det: 5, wid: 0.6, g: 0.65 }, { w: 'tri', o: 12, g: 0.3 }],
    cut: 2200, kt: 0.5, res: 0.08, drv: 0.15, fe: 0.8, fa: 0.03, fd: 0.6, fs: 0.6, a: 0.02, d: 0.6, s: 0.6, r: 0.4, vel: 0.5, drift: 0.35, cho: 0.6, pl: 0.45, lp: 4.5, fb: 'juno' },
  glowkeys: { n: 'GLOW KEYS', era: 'm', out: 0.435 /* v1.516 level from hook-sounds render */, L: [{ w: 'fm', fr: 1, fi: 0.45, fie: 1.2, g: 0.7 }, { w: 'sin', o: 12, g: 0.25 }],
    cut: 4000, kt: 0.3, drv: 0.1, fe: 0.5, fd: 0.3, fs: 0.4, a: 0.003, d: 0.9, s: 0.2, r: 0.45, vel: 0.6, drift: 0.25, cho: 0.5, pl: 0.45, lp: 4.5, fb: 'rhodes' },
  breathlead: { n: 'BREATH LEAD', era: 'c', out: 0.397 /* v1.516 level from hook-sounds render */, L: [{ w: 'tri', u: 2, det: 4, wid: 0.4, g: 0.7 }, { w: 'sin', o: 12, g: 0.3 }],
    cut: 3000, kt: 0.4, res: 0.05, drv: 0.2, fe: 0.6, fa: 0.06, fd: 0.5, fs: 0.7, a: 0.04, d: 0.5, s: 0.8, r: 0.3, vel: 0.6, vib: 0.1, vd: 0.3, vr: 5, gl: 0.04, drift: 0.4, cho: 0.4, pl: 0.5, lp: 4.5, fb: 'sine' },
  softhorns: { n: 'SOFT HORNS', era: 'c', out: 0.5, L: [{ w: 'saw', u: 2, det: 6, wid: 0.5, g: 0.65 }, { w: 'tri', o: -12, g: 0.25 }],
    cut: 900, kt: 0.7, res: 0.1, drv: 0.25, fe: 0.9, fa: 0.08, fd: 0.5, fs: 0.6, a: 0.05, d: 0.5, s: 0.85, r: 0.3, vel: 0.8, vib: 0.06, vd: 0.45, drift: 0.45, cho: 0.4, pl: 0.4, lp: 3.8, fb: 'brass' },
  /* v1.332 Wim: four sounds really different from the rest. Nothing else in the list has a hard-sync tear, a steel pan's
     inharmonic ring, a pure disco whistle or an envelope-wah quack */
  synclead: { n: 'SYNC LEAD', era: 'c', out: 0.659 /* v1.516 level from hook-sounds render */, L: [{ w: 'sync', g: 0.7 }, { w: 'sq', o: -12, pw: 0.5, g: 0.25 }], sy: 1.6, sye: 1.2,
    cut: 3500, kt: 0.4, res: 0.15, drv: 0.35, fe: 0.8, fa: 0.002, fd: 0.35, fs: 0.3, a: 0.003, d: 0.4, s: 0.75, r: 0.15, vel: 0.7, vib: 0.08, vd: 0.4, gl: 0.03, drift: 0.3, cho: 0.25, pl: 0.3, lp: 3.5, fb: 'sync' },
  steelpan: { n: 'STEEL DRUM', era: 'c', out: 0.82 /* v1.516 level from hook-sounds render */, L: [{ w: 'fm', fr: 3.03, fi: 0.9, fie: 1.8, g: 0.7 }, { w: 'sin', o: 12, g: 0.22 }],
    cut: 6000, kt: 0.2, drv: 0.1, fe: 0.4, fd: 0.1, fs: 0, a: 0.001, d: 0.55, s: 0, r: 0.3, vel: 0.6, drift: 0.2, cho: 0.2, pl: 0.4, lp: 4, fb: 'pluck' },
  whistle: { n: 'DISCO WHISTLE', era: 'c', out: 0.19 /* v1.516 level from hook-sounds render */, L: [{ w: 'sin', o: 12, g: 0.8 }, { w: 'tri', o: 24, g: 0.08 }, { w: 'noise', g: 0.06 }], /* v1.516 breath, less pure-sine cheeze */
    cut: 8000, kt: 0.1, a: 0.015, d: 0.3, s: 0.65, r: 0.12, vel: 0.4, vib: 0.22, vd: 0.15, vr: 6.2, gl: 0.08, drift: 0.2, cho: 0.15, pl: 0.45, lp: 5, fb: 'sine' },
  quack: { n: 'WAH QUACK', era: 'c', out: 0.5, L: [{ w: 'sq', pw: 0.3, g: 0.65 }, { w: 'saw', o: -12, g: 0.3 }],
    cut: 500, kt: 0.5, res: 0.68, drv: 0.4, fe: 3.2, fa: 0.025, fd: 0.16, fs: 0.15, a: 0.002, d: 0.3, s: 0.4, r: 0.1, vel: 0.9, drift: 0.3, cho: 0.15, pl: 0.2, lp: 3.5, fb: 'square' },
  pSub: {
    n: 'partner: sine body',
    out: 0.55,
    L: [{ w: 'sin', g: 1 }],
    cut: 6000,
    a: 0.004,
    d: 0.5,
    s: 0.55,
    r: 0.2,
    drift: 0.1,
    cho: 0,
    pl: 0,
    lp: 3,
    fb: 'sine'
  },
  pWide: {
    n: 'partner: wide saws',
    out: 0.42,
    L: [{ w: 'saw', u: 2, det: 7, wid: 1, g: 0.7 }],
    cut: 1300,
    kt: 0.5,
    fe: 0.8,
    fa: 0.15,
    fd: 0.5,
    fs: 0.6,
    a: 0.03,
    d: 0.4,
    s: 0.8,
    r: 0.35,
    drift: 0.4,
    cho: 0,
    pl: 0,
    lp: 3,
    fb: 'saw'
  },
  pBell: {
    n: 'partner: bell air',
    out: 0.35,
    L: [{ w: 'fm', fr: 3.5, fi: 1.1, fie: 1.2, g: 1 }],
    cut: 9000,
    fe: 0,
    a: 0.001,
    d: 0.6,
    s: 0,
    r: 0.4,
    drift: 0.15,
    cho: 0,
    pl: 0,
    lp: 3,
    fb: 'bell'
  },
  pClick: {
    n: 'partner: pluck front',
    out: 0.4,
    L: [{ w: 'saw', g: 0.8 }],
    cut: 1800,
    kt: 0.6,
    fe: 2,
    fa: 0.001,
    fd: 0.07,
    fs: 0,
    a: 0.001,
    d: 0.12,
    s: 0,
    r: 0.08,
    cho: 0,
    pl: 0,
    lp: 3,
    fb: 'pluck'
  }
};
/* v1.323 POLISH, from the research on what makes a synth hook sound expensive: every synth hook gets some chorus (a pure single oscillator
   sounds thin: its harmonics are sharp spikes), slow drift (no two notes the same), louder = brighter where it has a filter, and on the
   sustained sounds a vibrato that only comes in late on a held note. Partner layers and the even-velocity house piano are left alone */
Object.entries(HOOK2).forEach(([k, P]) => {
  if (/^p[A-Z]/.test(k)) return;
  if (P.dx64) {
    P.cho = Math.max(P.cho || 0, k === 'dxtrumpet' ? 0.2 : 0.28);
    return;
  }
  if (P.ev) return;
  P.cho = Math.max(P.cho || 0, k === 'moroder' ? 0.15 : 0.25);
  P.drift = Math.max(P.drift || 0, 0.3);
  if (P.cut && P.vel == null) P.vel = 0.6;
  if ((P.s || 0) >= 0.5 && !P.vib && !/organ|piano/.test(k)) {
    P.vib = 0.08;
    P.vd = 0.4;
  }
  /* v1.325 analysis against records: the hooks sat dark (centroid 500-1000 Hz, almost nothing at 2-5 kHz). Open the voice filter
     and give it more envelope, so each note bites on the attack and settles; not a bus boost (that made them thin in v1.166) */
  if (P.cut && !/organ/.test(k)) {
    P.cut = Math.min(9000, P.cut * 1.35);
    P.fe = (P.fe || 0) + 0.4;
    if (P.fd != null && P.fd < 0.15) P.fd = 0.15;
  }
});
/* v1.327 Wim's 1-5 run: HARSH a bit darker, TOO DARK brighter, MUDDY less body */
['pluckbell', 'spacelead', 'odyssey'].forEach(k => HOOK2[k] && (HOOK2[k].cut *= 0.75, (HOOK2[k].res = (HOOK2[k].res || 0) * 0.7)));
['flute', 'talkbox', 'voxsynth'].forEach(k => HOOK2[k] && HOOK2[k].cut && (HOOK2[k].cut *= 1.5));
['sublead', 'garageorgan'].forEach(k => HOOK2[k] && HOOK2[k].L.forEach(Ly => (Ly.o || 0) < 0 && (Ly.g *= 0.5)));
/* v1.328 Wim's 1-5 run, part 1. FM STRINGS too dark: a brighter bus filter (they have no voice filter). THIN analog sounds:
   a sine body an octave down and a wider unison */
['dxstrings', 'dxfullstr'].forEach(k => (HOOK2[k].lp = 5.5));
HOOK2.dxclav3.lp = (HOOK2.dxclav3.lp || 3.5) * 0.75; /* HARSH */
HOOK2.dxtrumpet.lp = (HOOK2.dxtrumpet.lp || 3.5) * 0.7; /* v1.338 Wim: too bright */
['minilead', 'p5brass', 'polystab', 'widestab'].forEach(k => {
  const P = HOOK2[k];
  if (!P || !P.L.length) return;
  P.L[0].det = (P.L[0].det || 6) * 1.3;
  if (P.L.reduce((n, Ly) => n + (Ly.u || 1), 0) < 11) P.L.push({ w: 'sin', o: -12, g: 0.22 });
  P.drv = Math.min(0.6, (P.drv || 0) + 0.15);
});
/* v1.329 Wim: ITALO SQUARE and BIG SUPERSAW rated CHEAP. Cheap here = static, fizzy, over-detuned. Italo square: tighter detune,
   a snappier filter pluck on each note. Supersaw: less fizz up top, warmer filter that opens on the attack and settles */
Object.assign(HOOK2.italosq, { res: 0.2, fe: 2.4, fd: 0.28, fs: 0.3, cho: 0.3 });
Object.assign(HOOK2.italosq.L[0], { det: 6, pwm: 0.08 });
Object.assign(HOOK2.italosq.L[1], { det: 7 });
Object.assign(HOOK2.supersaw, { cut: 2400, res: 0.15, drv: 0.35, fe: 1.4, fa: 0.006, fd: 0.35, fs: 0.45, vel: 0.7 });
Object.assign(HOOK2.supersaw.L[0], { det: 14 });
Object.assign(HOOK2.supersaw.L[1], { det: 18, g: 0.25 });
/* v1.330 Wim: some hook sounds are too much alike. Push each look-alike group apart, one clear trait each:
   plucks: JUNO POLY = the lush chorus one, NU PLUCK = dry, short and resonant, JUNO PLUCK = hollow and narrow
   leads: ODYSSEY = expressive (glide + vibrato), MINI LEAD = squelchy resonance, SAW + SUB = smooth and round
   stabs: WIDE STAB = huge and roomy, LO-FI STAB = gritty and dark, POLY STAB = tight and dry */
const hkSet = (k, o) => HOOK2[k] && Object.assign(HOOK2[k], o);
hkSet('nupluck', { cho: 0.1, pl: 0.15, d: 0.25, res: 0.42 });
hkSet('junopluck', { res: 0.1, cho: 0.35 });
HOOK2.junopluck && HOOK2.junopluck.L[0].w === 'sq' && (HOOK2.junopluck.L[0].pw = 0.22);
hkSet('odyssey', { gl: 0.1, vib: 0.2, vd: 0.3 });
hkSet('minilead', { res: 0.375, fe: 2.9 }); /* v1.758 res/fe = the rated WARMER values (were 0.5 / fe + 0.6) */
hkSet('sublead', { res: 0.05, cho: 0.35, vib: 0.06 });
hkSet('widestab', { pl: 0.6, cho: 0.5 });
hkSet('lofistab', { drv: 0.6 });
HOOK2.lofistab && HOOK2.lofistab.cut && (HOOK2.lofistab.cut *= 0.8);
hkSet('polystab', { pl: 0.15, cho: 0.15, r: 0.08 });
/* v1.545 Wim hook-sound ratings: TOO CLEAN / BORING is the theme (20x 2-star), character wins
   (FM SAX/FAT SOFT/FM STRINGS/HOUSE PIANO/GLOW KEYS/BREATH LEAD 5-star). Add drive/chorus movement
   to the clean ones, tame the bright clavs, lift flute/breath, ease FM sax distortion. */
['velvetstab','samplerpoly','ridestab','nupluck','widestab','glasskeys','odyssey','junopoly','m1organ','silkpoly','softhorns','synclead','steelpan','supersaw','frenchfilter'].forEach(k =>
  hkSet(k, { drv: Math.min(0.65, (HOOK2[k] && HOOK2[k].drv || 0) + 0.25), cho: Math.max(0.3, (HOOK2[k] && HOOK2[k].cho) || 0) })
);
['dxclav','dxclav3','quack'].forEach(k => HOOK2[k] && (HOOK2[k].lp = (HOOK2[k].lp || 3.5) * 0.7));
['flute','breathlead'].forEach(k => HOOK2[k] && (HOOK2[k].out *= 1.5));
HOOK2.fmsax && (HOOK2.fmsax.drv = Math.max(0, (HOOK2.fmsax.drv || 0.4) - 0.15));
/* v1.546 Wim: boring patches = ADSR curves. Flat high sustain reads static; give the boring set a
   shaped envelope: quicker decay to a lower sustain, filter opens on attack and settles (fe/fd/fs). */
['velvetstab','samplerpoly','ridestab','widestab','junopoly','m1organ','silkpoly','softhorns','odyssey','glasskeys','nupluck','synclead','steelpan','supersaw','frenchfilter','garageorgan'].forEach(k => {
  const P = HOOK2[k];
  if (!P) return;
  P.a = Math.min(P.a || 0.01, 0.008);
  P.d = Math.min(P.d || 0.4, 0.28);
  P.s = Math.min(P.s != null ? P.s : 0.7, 0.45);
  P.r = Math.max(P.r || 0.15, 0.18);
  P.fe = Math.max(P.fe || 0, 1.2);
  P.fd = P.fd || 0.3;
  P.fs = Math.min(P.fs != null ? P.fs : 0.5, 0.35);
});
/* v1.547 REIMAGINED DISCO PATCHES (Wim: do better than drive+chorus). Each boring patch gets a disco job:
   VELVET STAB = Philly string stab, RIDE STAB = muted funk chop, JUNO POLY = lush chorus pad-lead,
   SILK POLY = string-machine shimmer, SOFT HORNS = section swell with breath, WIDE STAB = arena disco hit,
   GLASS KEYS = bell-piano sparkle, ODYSSEY = expressive glide lead, NU PLUCK = dry resonant pluck,
   SYNC LEAD = hard-sync tear, STEEL DRUM = inharmonic ring, SUPERSAW = warm anthem, FRENCH FILTER = pumping sweep. */
hkSet('velvetstab', { cut: 2800, res: 0.25, fe: 1.8, fd: 0.18, fs: 0.25, a: 0.004, d: 0.22, s: 0.3, r: 0.25, cho: 0.55, pl: 0.35, vel: 0.9 });
hkSet('ridestab', { cut: 1600, res: 0.4, fe: 2.2, fd: 0.12, fs: 0.2, a: 0.003, d: 0.14, s: 0.15, r: 0.12, cho: 0.1, pl: 0.1, vel: 1 });
hkSet('junopoly', { cut: 2400, res: 0.15, fe: 0.7, fd: 0.5, fs: 0.55, a: 0.03, d: 0.5, s: 0.65, r: 0.45, cho: 0.85, pl: 0.5, drift: 0.5 });
hkSet('silkpoly', { cut: 3400, res: 0.1, fe: 0.5, fd: 0.7, fs: 0.6, a: 0.04, d: 0.7, s: 0.7, r: 0.6, cho: 0.8, pl: 0.55, vib: 0.08, vd: 0.4 });
hkSet('softhorns', { cut: 1300, res: 0.2, fe: 1.4, fa: 0.06, fd: 0.45, fs: 0.5, a: 0.05, d: 0.45, s: 0.75, r: 0.35, cho: 0.35, pl: 0.45, vib: 0.1, vd: 0.35, vel: 0.9 });
hkSet('widestab', { cut: 2496, res: 0.225, drv: 0.52, fe: 1.7, fd: 0.25, fs: 0.3, a: 0.004, d: 0.35, s: 0.35, r: 0.5, cho: 0.6, pl: 0.7, vel: 0.95 }); /* v1.758 cut/res/drv/fe = the rated WARMER values (3200/0.3/0.65/2 through the recipe) */
hkSet('glasskeys', { cut: 5200, res: 0.1, fe: 1, fd: 0.4, fs: 0.3, a: 0.003, d: 0.6, s: 0.25, r: 0.5, cho: 0.4, pl: 0.5, vel: 0.8 });
hkSet('odyssey', { cut: 1404, res: 0.3375, drv: 0.4, fe: 1.3, fd: 0.35, fs: 0.4, a: 0.01, d: 0.4, s: 0.55, r: 0.3, gl: 0.12, vib: 0.22, vd: 0.3, cho: 0.25, pl: 0.3 }); /* v1.758 cut/res/drv/fe = the rated WARMER values */
hkSet('nupluck', { cut: 1560, res: 0.4125, drv: 0.36, fe: 2.3, fd: 0.16, fs: 0.15, a: 0.003, d: 0.2, s: 0.1, r: 0.15, cho: 0.08, pl: 0.12, vel: 1 }); /* v1.758 cut/res/drv/fe = the rated WARMER values */
hkSet('synclead', { cut: 2028, res: 0.375, drv: 0.48, fe: 2.1, fd: 0.3, fs: 0.35, a: 0.005, d: 0.35, s: 0.5, r: 0.25, cho: 0.15, pl: 0.2, vel: 0.9 }); /* v1.758 cut/res/drv/fe = the rated WARMER values */
hkSet('steelpan', { cut: 4200, res: 0.15, fe: 0.8, fd: 0.5, fs: 0.3, a: 0.003, d: 0.7, s: 0.15, r: 0.6, cho: 0.3, pl: 0.45, vel: 0.85 });
hkSet('supersaw', { cut: 2200, res: 0.2, fe: 1.2, fd: 0.4, fs: 0.45, a: 0.02, d: 0.45, s: 0.6, r: 0.4, cho: 0.65, pl: 0.5, drift: 0.4 });
hkSet('frenchfilter', { cut: 1092, res: 0.4875, drv: 0.52, fe: 2.7, fd: 0.45, fs: 0.3, a: 0.006, d: 0.4, s: 0.4, r: 0.3, cho: 0.35, pl: 0.4, vel: 0.95 }); /* v1.758 cut/res/drv/fe = the rated WARMER values */
hkSet('m1organ', { cut: 2600, res: 0.2, fe: 1, fd: 0.2, fs: 0.4, a: 0.004, d: 0.25, s: 0.5, r: 0.2, cho: 0.45, pl: 0.3, vel: 0.9 });
hkSet('garageorgan', { cut: 1800, res: 0.35, fe: 1.6, fd: 0.25, fs: 0.35, a: 0.004, d: 0.3, s: 0.45, r: 0.2, cho: 0.3, pl: 0.35, vel: 0.95 });
hkSet('samplerpoly', { cut: 3000, res: 0.25, fe: 1.5, fd: 0.3, fs: 0.35, a: 0.005, d: 0.35, s: 0.4, r: 0.35, cho: 0.5, pl: 0.45, vel: 0.85 });
/* v1.763 BRASS FIX (Wim, TONIGHT TWO on v1.756): the VA brass family kept ruining grooves — hornens dealt
   into wgate-philly, appr-bass and curate-deals ("lead patch horrible again"), obbrass into appr-bass,
   softhorns into levels-peak. Measured lead-only on the wgate hook line: the whole family sits at a
   550-780 Hz centroid with 71-85% of its energy in 200-800 Hz and only 2-5% in the 2-5 kHz presence
   band (frenchfilter, rated 4 stars: 985 Hz, 8%), held at a flat 0.75-0.9 sustain behind a filter that
   barely opens — a boxy, muffled honk with no bite and no settle; obbrass/p5brass add ~10% sub-200 boom
   from the sub saw. The fix is values only, at the patch: open the base filter, let the filter envelope
   speak on the attack and settle, shape the amp envelope down from its flat top, pull the sub layer back.
   BRASS_OLD (the TONIGHT TWO brass-fix item) restores the exact pre-fix values until Wim rates it. */
const BRASS_FIX = {
  hornens: { cut: 1500, kt: 0.6, drv: 0.3, fe: 2.6, fa: 0.03, fd: 0.35, fs: 0.38, a: 0.025, d: 0.3, s: 0.72, r: 0.22, vel: 0.92 },
  obbrass: { cut: 1650, drv: 0.38, fe: 2.8, fd: 0.38, fs: 0.34, d: 0.35, s: 0.72, drift: 0.6 },
  softhorns: { cut: 1750, drv: 0.38, fe: 2, fd: 0.35, fs: 0.38, d: 0.35, s: 0.66 },
  p5brass: { cut: 1750, fe: 2.8, fd: 0.38, fs: 0.28, d: 0.38, s: 0.7 },
  warmbrass: { cut: 1350, fe: 2.2, fd: 0.5, fs: 0.4, d: 0.45, s: 0.74 }
};
const BRASS_FIX_L = { hornens: { 1: { g: 0.26 } }, obbrass: { 1: { g: 0.27 } }, p5brass: { 1: { g: 0.17 } }, warmbrass: { 0: { g: 0.72 } } };
let BRASS_OLD = false;
let BRASS_PRE = null,
  BRASS_IS_OLD = true; /* at load the table still holds the pre-fix values; brassApply(false) moves it */
function brassSnap() {
  BRASS_PRE = {};
  for (const id in BRASS_FIX) {
    const p = HOOK2[id];
    if (!p) continue;
    const s = { keys: {}, layers: {} };
    for (const k in BRASS_FIX[id]) s.keys[k] = p[k];
    for (const li in BRASS_FIX_L[id] || {}) s.layers[li] = { g: (p.L[+li] || {}).g };
    BRASS_PRE[id] = s;
  }
}
function brassApply(old, fx) {
  if (!BRASS_PRE) brassSnap();
  if (old === BRASS_IS_OLD) return;
  BRASS_IS_OLD = old;
  for (const id in BRASS_FIX) {
    const p = HOOK2[id],
      s = BRASS_PRE[id];
    if (!p || !s) continue;
    if (old) {
      for (const k in BRASS_FIX[id]) {
        if (s.keys[k] === undefined) delete p[k];
        else p[k] = s.keys[k];
      }
      for (const li in BRASS_FIX_L[id] || {}) if (p.L[+li]) p.L[+li].g = s.layers[li].g;
    } else {
      Object.assign(p, BRASS_FIX[id]);
      for (const li in BRASS_FIX_L[id] || {}) if (p.L[+li]) Object.assign(p.L[+li], BRASS_FIX_L[id][li]);
    }
  }
  if (fx === false) return; /* at load there is no engine or pattern cache yet to re-send to */
  if (typeof miCfg === 'function') miCfg();
  if (typeof dropCache === 'function') dropCache('lead');
}
brassSnap();
brassApply(false, false);
/* v1.118: FM patches arrive as base64; the audio engine gets plain bytes (an audio worklet has no atob) */
Object.values(HOOK2).forEach(P => {
  if (P.dx64) P.dx = Array.from(atob(P.dx64), c => c.charCodeAt(0));
});
/* old hook sounds -> the nearest new one (old songs and cards keep working) */
const HOOK_MAP = {
  synclead: 'minilead',
  whistle: 'spacelead',
  lfosaw: 'frenchfilter',
  bleep: 'lofisq',
  talk: 'talkbox',
  stab: 'polystab',
  piano: 'housepiano',
  rhodes: 'glasskeys',
  vabrass: 'obbrass',
  vasaw: 'minilead',
  vasync: 'minilead',
  vaoct: 'italosq',
  vamini: 'minilead',
  vaobstab: 'polystab',
  vasquare: 'italosq',
  vawhistle: 'spacelead',
  vapluck: 'junopluck',
  vafat: 'frenchfilter',
  vaspace: 'spacelead',
  fmpiano: 'glasskeys',
  fmbell: 'dxbell',
  fmstab: 'widestab',
  fmhorn: 'p5brass',
  fmclav: 'nupluck',
  fmmarimba: 'pluckbell',
  fmorgan: 'lofisq',
  fmvibes: 'pluckbell',
  wah: 'talkbox',
  fourths: 'polystab',
  voxhum: 'voxsynth',
  harp: 'pluckbell',
  reese: 'sublead',
  ravesaw: 'supersaw',
  fmbrass: 'p5brass',
  filter: 'frenchfilter',
  pwm: 'junopluck',
  fmpluck: 'nupluck',
  chip: 'lofisq',
  sync: 'minilead',
  juno: 'junopluck',
  moog: 'minilead',
  oct: 'italosq',
  section: 'obbrass',
  strings: 'spacelead',
  guitar: 'nupluck',
  vibes: 'pluckbell',
  saw: 'minilead',
  square: 'italosq',
  brass: 'p5brass',
  bell: 'dxbell',
  sine: 'spacelead',
  pluck: 'nupluck',
  clav: 'nupluck',
  organ: 'lofisq',
  acid: 'acidline',
  arp: 'moroder'
};
/* v1.323 DROPPED (Wim: bad, cheesy or cheap; and the two toy-like ones): old grooves and cards that used them play the replacement */
const HOOK_DROPPED = {}; /* v1.324 Wim: refine weak sounds rather than cut them, so nothing is dropped */
const hkMap = id => HOOK_DROPPED[id] || (HOOK2[id] ? id : HOOK_DROPPED[HOOK_MAP[id]] || HOOK_MAP[id] || 'minilead');
Object.keys(HOOK2).forEach(k => {
  LPMUL.lead[k] = Math.min(5.5, HOOK2[k].lp * 1.4);
});
/* chorus, plate and LAYER for the hook sound playing now */
function hookFx() {
  const P = HOOK2[hookTone()];
  if (!P || !ctx) return;
  const t = ctx.currentTime;
  if (M.hkCho) {
    const v = kn('lead', 'chorus', P.cho) * 0.55;
    fxGateSet('hkCho', v, t, 0.05);
    M.hkCho.gain.setTargetAtTime(v, t, 0.05);
  }
  if (M.hkPl) M.hkPl.gain.setTargetAtTime(P.pl * 0.5, t, 0.05);
  miPost({
    ev: 'cfg',
    hkLayer: kn('lead', 'layer', 1),
    hkMod: { cut: S.hkOpen || 1, fe: kn('lead', 'wow', 0.5) * 2, drv: 0, gl: Math.pow(kn('lead', 'glide', HOOK_GLIDE[hookRole()] || 0), 1.5) * 0.3 }
  });
  setLPF('lead');
}

/* ---------- sound presets: 10 per part ----------
   SOUNDS lists them as [id, name]. sndId(part) gives the current one, setSnd(part, id) switches.
   Drum kits live in 41-drums.js (KITX), bass and hook tones in mi-worklet.js (BENV, LEADP),
   the rest is here: percussion sets, guitar rigs, keyboard voices and string presets.
   To add a preset: add it to SOUNDS and give it a recipe in the matching table below. */
const SOUNDS = {
  drums: [
    ['ITALO', 'ITALO'],
    ['808', 'TR-808'],
    ['909', 'TR-909'],
    ['707', 'TR-707'],
    ['606', 'TR-606'],
    ['CR78', 'CR-78'],
    ['LINN', 'LINNDRUM'],
    ['DMX', 'DMX'],
    ['LIVE', 'LIVE KIT'],
    ['ROOM', 'BIG ROOM'],
    ['SP12', 'SP-1200'],
    ['NUDISCO', 'NU-DISCO'],
    ['FRENCH', 'FRENCH TOUCH'],
    ['LOFI', 'LO-FI HOUSE'],
    ['MINIMAL', 'MINIMAL'],
    ['P808', 'PLAITS 808'],
    ['PDISCO', 'PLAITS DISCO']
  ],
  perc: [
    ['727', 'TR-727'],
    ['congas', 'CONGAS'],
    ['bongos', 'BONGOS'],
    ['808', '808 CONGAS'],
    ['timbales', 'TIMBALES'],
    ['agogo', 'AGOGO'],
    ['claves', 'CLAVES & BLOCK'],
    ['cabasa', 'CABASA'],
    ['tamb', 'TAMBOURINE'],
    ['syndrum', 'SYNDRUM'],
    ['triangle', 'TRIANGLE'],
    ['snaps', 'FINGER SNAPS'],
    ['vibra', 'VIBRASLAP'],
    ['gclaps', 'GROUP CLAPS'],
    ['whistle', 'WHISTLE']
  ],
  bass: [
    ['boogie', 'BOOGIE MINI'],
    ['sh101', 'SH-101'],
    ['obx', 'OB-X FAT'],
    ['muted', 'MUTED PICK'],
    [
      'mutedx',
      'REAL MUTED PICK'
    ] /* v1.433 the new string model with the string in front (Wim's pick in COMPARE); MUTED PICK keeps its old sound */,
    ['odyssey', 'ARP ODYSSEY'],
    ['organ', 'ORGAN BASS'],
    ['round', 'FINGER P-BASS'],
    ['steel', 'PICK BASS'],
    ['slap', 'SLAP'],
    ['moog', 'MOOG'],
    ['fm', 'DX BASS'],
    ['saw', 'ITALO SAW'],
    ['juno', 'JUNO SUB'],
    ['taurus', 'TAURUS'],
    ['sub', 'DEEP SUB'],
    ['vabass', 'VA BASS'],
    ['wobble', 'WOBBLE BASS'],
    ['seq', 'SEQUENCER BASS'],
    ['plfm', 'PLAITS FM BASS'],
    ['flat', 'FLATWOUND'] /* v1.429 the round body with a dull flatwound string (mi-worklet.js BassStrings) */
  ],
  chank: [
    ['strat', 'STRAT'],
    ['tele', 'TELE'],
    ['jazz', 'JAZZ BOX'],
    ['muted', 'TIGHT MUTE'],
    ['wah', 'WAH'],
    ['env', 'ENVELOPE'],
    ['phase', 'PHASE 90'],
    ['chorus', 'CHORUS'],
    ['twelve', '12-STRING'],
    ['wahphase', 'WAH PHASE'],
    ['phasechorus', 'PHASE CHORUS'],
    ['envphase', 'ENV PHASE'],
    ['telephase', 'TELE PHASE']
  ],
  keys: [
    ['rhodes', 'RHODES'],
    ['wurli', 'WURLI'],
    ['dxep', 'DX E.PIANO'],
    ['piano', 'HOUSE PIANO'],
    ['m1piano', 'M1 PIANO'],
    ['bitstr', '8-BIT STRINGS'],
    ['clav', 'CLAVINET'],
    ['organ', 'M1 ORGAN'],
    ['meanorgan', 'MEAN ORGAN'] /* v1.468 */,
    ['vibes', 'VIBES'],
    ['brass', 'OB BRASS'],
    ['pad', 'JUNO PAD'],
    ['choir', 'CHOIR PAD'],
    ['strings', 'STRING MACHINE'],
    ['fmep', 'PHASER E.PIANO'] /* v1.307 was FM E.PIANO, too close to DX E.PIANO: now the classic disco swirl, a deep slow phaser and more bite */,
    ['fmclav', 'DIRTY CLAV'] /* v1.307 was FM CLAV, too close to CLAVINET: now driven hard with a fat body, a funk clav through an amp */,
    ['vapoly', 'POLY SYNTH'],
    ['vasyncs', 'DEEP STAB'],
    ['squelch', 'SQUELCH STAB']
  ],
  /* v1.110 ACID LINE is dropped (Wim): not dealt or offered any more; grooves saved with it still play it */
  lead: Object.entries(HOOK2)
    .filter(([k]) => k !== 'acidline' && !HOOK_DROPPED[k] && !/^p[A-Z]/.test(k))
    .map(([k, v]) => [k, v.n]),
  hstr: [
    ['solina', 'SOLINA'],
    ['philly', 'PHILLY STRINGS'],
    ['obx', 'OB-X'],
    ['juno', 'JUNO STRINGS'],
    ['polysix', 'POLYSIX'],
    ['violins', 'HIGH VIOLINS'],
    ['pizz', 'PIZZICATO'],
    ['orch', 'ORCH HIT'],
    ['harp', 'HARP'],
    ['glass', 'GLASS'],
    ['pstr', 'SOFT STRINGS'],
    ['pstrhi', 'SOFT HIGH STRINGS'],
    ['pbrsec', 'BRASS SECTION'],
    ['pfmstr', 'GLASSY STRINGS'],
    ['spicc', 'SPICCATO'],
    ['marimba', 'MARIMBA'],
    ['celesta', 'CELESTA']
  ]
}; /* v0.223: the Plaits string voices are listed (they went silent because the engine thought nothing was playing) */
/* v1.157 the GUIRO is gone (Wim): a saved groove that had it gets the cabasa */
const percKind = () => (S.percSnd === 'guiro' ? 'cabasa' : S.percSnd) || { disco: 'congas', space: '808', house: '727' }[S.era];
const gtrKind = () => S.gtrSnd || 'strat';
const strKind = () => S.strSnd || { disco: 'philly', space: 'juno', house: 'solina' }[S.era];
function sndId(p) {
  return p === 'drums'
    ? kitName()
    : p === 'perc'
      ? percKind()
      : p === 'bass'
        ? bassTone()
        : p === 'chank'
          ? gtrKind()
          : p === 'keys'
            ? keysKind()
            : p === 'lead'
              ? hookTone()
              : strKind();
}
const sndName = p => {
  const e = SOUNDS[p].find(x => x[0] === sndId(p));
  return e ? e[1] : sndId(p);
};
function setSnd(p, id) {
  prePlan(); /* v1.205 heavy: plan ahead first */
  if (p === 'drums') {
    S.kit = id;
    if (ctx) kit();
  } else if (p === 'perc') S.percSnd = id;
  else if (p === 'bass') S.bassTone = id;
  else if (p === 'chank') S.gtrSnd = id;
  else if (p === 'keys') {
    const was = keysKind();
    S.keysSound = id;
    if (SUSTAIN.has(was) !== SUSTAIN.has(id) && !S.players.keys.kept) regen('keys');
  } else if (p === 'lead') S.hookTone = id;
  else S.strSnd = id;
  applySounds();
}
const SUSTAIN = new Set(['pad', 'strings', 'choir']);

/* ---------- guitar rigs: string brightness and damping, ring and mute lengths, pickup EQ, effects ---------- */
const STRAT = { b: 0.88, mb: 0.7, damp: 0.78, ring: 0.16, mute: 0.035, st: 0.27 };
/* v1.0: pu = pickup comb [delay ms, amount] (minus = bridge-like thin, plus = neck-like warm); dbl = double-track level */
const GTRP = {
  /* v1.164 the guitar sounds sounded alike: the amp's speaker roll-off (one for all) hid their differences. cab = how bright the speaker is per sound,
     the tele twangs (pick near the bridge), the strat quacks, the muted one is dark and chunky, WAH goes wakka-wakka with every stroke */
  strat: { g: { ...STRAT, pos: 0.2 }, hp: 300, pk: [2600, 6], lp: 7500, pu: [0.22, -0.45], cab: 1.3 },
  tele: {
    g: { b: 0.95, mb: 0.78, damp: 0.8, ring: 0.15, mute: 0.03, st: 0.3, pos: 0.07 },
    hp: 360,
    pk: [3300, 7],
    lp: 8500,
    pu: [0.14, -0.55],
    cab: 1.45
  },
  jazz: {
    g: { b: 0.6, mb: 0.5, damp: 0.7, ring: 0.22, mute: 0.04, st: 0.25, pos: 0.34 },
    hp: 180,
    pk: [1200, 3],
    lp: 3800,
    pu: [0.6, 0.35],
    dbl: 0.35,
    cab: 0.8
  },
  muted: { g: { b: 0.68, mb: 0.55, damp: 0.66, ring: 0.03, mute: 0.014, st: 0.27, pos: 0.38 }, hp: 220, pk: [1300, 5], lp: 4800, cab: 0.6 },
  wah: { g: { ...STRAT, pos: 0.16 }, hp: 340, pk: [1900, 6], lp: 6200, wah: 'sync', cab: 1.1 } /* v1.528 guitar sounds alike: each preset one clear trait */,
  env: { g: { ...STRAT, b: 0.92, pos: 0.28 }, hp: 260, pk: [1500, 5], lp: 5600, wah: 'env', cab: 0.95 },
  phase: { g: { ...STRAT, ring: 0.24 }, hp: 280, pk: [3200, 3], lp: 8200, ph: 1, cab: 1.35 },
  /* v0.185: more effected guitars, since Wim kept WAH and PHASE 90 */
  wahphase: { g: { ...STRAT, pos: 0.12 }, hp: 360, pk: [2200, 6], lp: 6800, wah: 'step', ph: 0.7, cab: 1.2 },
  phasechorus: { g: { ...STRAT, b: 0.86, ring: 0.18 }, hp: 280, pk: [2600, 4], lp: 7500, ph: 0.8, ch: [0.004, 0.7] },
  envphase: { g: { ...STRAT, b: 0.9 }, hp: 300, pk: [2600, 4], lp: 8000, wah: 'env', ph: 0.6 },
  telephase: {
    g: { b: 0.93, mb: 0.76, damp: 0.8, ring: 0.15, mute: 0.03, st: 0.3, pos: 0.14 },
    hp: 320,
    pk: [2900, 5],
    lp: 8500,
    ph: 0.85
  },
  chorus: { g: { ...STRAT, b: 0.8, ring: 0.26, pos: 0.32 }, hp: 240, pk: [1700, 3], lp: 6000, ch: [0.0045, 0.95], cab: 1.0 },
  twelve: {
    g: { ...STRAT, b: 0.92, ring: 0.2, st: 0.29 },
    hp: 300,
    pk: [3000, 5],
    lp: 9000,
    ch: [0.003, 0.6],
    voicing: 'twelve',
    cab: 1.5,
    pu: [0.18, -0.4]
  },
  octave: {
    g: { b: 0.75, mb: 0.6, damp: 0.8, ring: 0.18, mute: 0.05, st: 0.27 },
    hp: 200,
    pk: [1800, 3],
    lp: 5000,
    voicing: 'oct',
    pu: [0.5, 0.3],
    dbl: 0.4
  }
};
const gtrP = () => GTRP[gtrKind()] || GTRP.strat;
/* v1.0 WARMTH after the spectrogram check against a real guitar: hp = low-cut factor, pk = presence peak (dB), b = string brightness, pick = click, pu = pickup comb, sus = string sustain */
/* PICK MODEL (Rings plucker + Elements plectrum, in mi-worklet.js): pos = where the pick lands (0 = at the bridge, thin and twangy; .5 = warm and round;
   0 switches back to the old noise-burst pluck), pnz = how much pick scrape sits next to the pluck, pgain = pluck level (matched to the old pluck). A rig can set its own g.pos */
const GW = {
  hp: 0.55,
  pk: -2.5,
  b: 0.4,
  mb: 0.75,
  damp: 0.77,
  st: 0.55,
  pick: 0.6,
  pu: 0.65,
  sus: 0.9,
  pos: 0.2,
  pnz: 0.25,
  pgain: 0.42,
  /* funk pass: ghost = how often the hand brushes the strings between strokes (0 = never), body = full chords catch a 4th lower string (0 = off), bend = hard-picked strings start a touch sharp, tune = strings a few cents out with each other */ ghost: 0.3,
  body: 1,
  bend: 1,
  tune: 1
};
/* dirt pass: measured, the amp stage was running so quietly that it never bent the sound at all (peaks at a third of full level, the body ten times lower).
   pre is now about 3x higher: loud strokes and full chords break up a little, quiet scratches stay clean. out re-matched by measurement. Scooped less = more body */
/* v1.0 AMP: CLEAN DESK (the sound so far), JAZZ CHORUS (glassy, chorus built in), TWEED (warm and a little dirty). out = level trim so all three sit the same */
const GTR_AMPS = {
  desk: { n: 'AMP: CLEAN DESK', pre: 6.5, scoop: -1.5, pres: 3, lp: 5200, out: 0.23 },
  jc: { n: 'AMP: JAZZ CHORUS', pre: 4, scoop: -3, pres: 4.5, lp: 6800, out: 0.38 },
  tweed: { n: 'AMP: TWEED', pre: 34, scoop: 2.5, pres: 2, lp: 4200, out: 0.101, curve: 'tube' },
  /* v1.121 TUBE CRUNCH (Wim: the guitar sounded too clean): a valve stage pushed into a lopsided curve (more even harmonics,
     the loud strokes crunch, soft scratches stay clean) into a 12-inch cabinet: a steep roll-off above ~4.5 kHz takes the fizz away */
  tube: { n: 'AMP: TUBE CRUNCH', pre: 28, scoop: 0.5, pres: 3.5, lp: 4600, lp2: 5200, out: 0.14, curve: 'tube' }
};
/* the amp: the one you picked, else the card's own (clean jazz and chorus cards a JAZZ CHORUS, the rest TUBE CRUNCH) */
/* v1.161 Wim: "all guitar sounds too much alike, too clean". Each guitar sound now has its own amp: crunchy valve for the strat sounds,
   a breaking-up tweed for the tele and envelope sounds, the jazz chorus only for the clean jazz/chorus/12-string ones, and the amps hit harder */
const GTR_AMP_RIG = {
  jazz: 'jc', chorus: 'jc', phasechorus: 'jc', twelve: 'jc',
  tele: 'tweed', telephase: 'tweed', env: 'tweed', envphase: 'tweed',
  muted: 'desk'
};
const gtrAmp = () => GTR_AMPS[S.gtrAmp] || GTR_AMPS[GTR_AMP_RIG[S.gtrSnd || ''] || 'tube'];
let gtrTubeCurve = null;
function gtrCurve(kind) {
  if (kind !== 'tube') return M.gCurveSoft;
  if (!gtrTubeCurve) {
    const c = new Float32Array(2048),
      b = 0.18,
      f = x => (x >= 0 ? Math.tanh(2.6 * x) : Math.tanh(1.6 * x) * 0.92);
    let mx = 0;
    for (let i = 0; i < 2048; i++) {
      const x = i / 1023.5 - 1;
      c[i] = f(x + b) - f(b);
      mx = Math.max(mx, Math.abs(c[i]));
    }
    for (let i = 0; i < 2048; i++) c[i] /= mx;
    gtrTubeCurve = c;
  }
  return gtrTubeCurve;
}
/* v1.0 WAH knob: off, SWEEP (slow wah, more as you turn), SYNC (opens and closes with every stroke: wakka-wakka) */
const wahMode = () => {
  const w = kn('chank', 'wah', 0);
  return S.wah ? 'step' : gtrP().wah || (w > 0.55 ? 'sync' : w > 0.04 ? 'step' : null);
};
const wahAmt = () => {
  const w = kn('chank', 'wah', 0);
  return S.wah || gtrP().wah ? 1 : w > 0.55 ? 1 : Math.min(1, w / 0.55);
};
const gPickV = () => kn('chank', 'pick', kn('chank', 'bright', 0.5));

/* ---------- string presets: registration (organ-like to brassy), attack, ensemble, the high line, and special stabs ---------- */
/* sh = sheen: held chords on the four soft/glassy voices are doubled an octave up at this level (one saw per note is all fundamental; the string machines get their brightness the same way) */
const STRP = {
  /* v1.167 Wim: most strings too samey and safe. Each one pushed further its own way: SOFT STRINGS darker and slower, OB-X punchy and bright,
     JUNO lush and dark with a deep chorus, POLYSIX a slow swell with a fast shimmer, HIGH VIOLINS thinner and bowed, BRASS SECTION a real brass swell */
  pstr: { pk: 'pstr', a: 0.42, sh: 0.12 } /* v1.564 strings still harsh */ /* v1.526 Wim: strings alike and piercing: sheen halved */ /* v1.758 sheen .18 -> .12: the PATCH PREVIEW B side, promoted */,
  pstrhi: { pk: 'pstrhi', a: 0.2, oct: 1, sh: 0.08 },
  pbrsec: { pk: 'pbrsec', a: 0.05, sh: 0.4 },
  pfmstr: { pk: 'pfmstr', a: 0.25, sh: 0.35 },
  solina: { reg: 0.55, a: 0.08, ens: [0.55, 0.45], hsP: { a: 0.06, reg: 0.48, vib: 0.14, g: 1.1 } }, /* v1.549 shimmer machine */ /* v1.758 reg/hsP = the preview's B side; ens [0.85, 0.85] -> [0.55, 0.45] and hsP g 1.35 -> 1.1 are the measured repair (see strP) */
  philly: { reg: 0.36, a: 0.2, ens: [0.4, 0.3], hsP: { a: 0.12, reg: 0.36, vib: 0.18, g: 1.4 } },
  /* v1.0: OB-X and POLYSIX keep their fundamental (they played only the octaves above the written note, a thin whistle once the filter opened) */
  obx: { reg: 0.74, a: 0.012, ens: [0.1, 0.1], hsP: { a: 0.01, reg: 0.58, vib: 0.03, g: 1.55 } }, /* v1.549 stab strings */
  juno: { reg: 0.26, a: 0.45, ens: [1, 1], hsP: { a: 0.2, reg: 0.28, vib: 0.04, g: 1.15 } }, /* v1.549 deep chorus pad-strings */
  polysix: { reg: 0.6, a: 0.18, ens: [0.6, 1], hsP: { a: 0.1, reg: 0.5, vib: 0.16, g: 1.4 } }, /* v1.549 fast shimmer swell */
  violins: { reg: 0.29, a: 0.16, oct: 1, ens: [0.25, 0.4], hsP: { a: 0.08, reg: 0.31, vib: 0.3, g: 1.4 } }, /* v1.549 bowed vibrato bloom */
  /* v1.0: the four special sounds are themselves in every move. g = level. swell(t, ci, secs, g): pizzicato and glass repeat and grow, the harp rolls up and back down */
  pizz: {
    reg: 0.5,
    a: 0.14,
    stab: (t, ci, n, g) => n.forEach((m, i) => pluckNote(t + i * 0.006, m, 0.55, 0.985, 0.45, 0.09 * g)),
    line: (t, m, len, g) => pluckNote(t, m, 0.55, 0.985, 0.45, 0.12 * g),
    swell: (t, ci, secs, g) => {
      const n = strSwellNotes(ci),
        st = Math.max(0.09, sd()),
        k = Math.max(2, Math.round(secs / st));
      for (let i = 0; i < k; i++)
        n.forEach((m, j) =>
          pluckNote(t + i * st + j * 0.004, m + 12, 0.5, 0.985, 0.3, 0.05 * g * (0.35 + (0.65 * i) / (k - 1)))
        );
    }
  },
  orch: { reg: 0.62, a: 0.14, stab: (t, ci, n, g) => orchHit(t, ci, g) },
  /* v1.0 harp: a clean, exactly tuned pluck (was a noisy plucked-noise loop that went out of tune up high); the chord is a soft upward sweep over about 2 octaves */
  harp: {
    reg: 0.5,
    a: 0.2,
    stab: (t, ci, n, g) => {
      const pcs = chordNotes(ci, 48, true).map(x => x % 12);
      let k = 0;
      for (let m = 60; m <= 84; m++) if (pcs.includes(m % 12)) harpNote(t + 0.055 * k++, m, 0.028 * g, 1.8);
    },
    line: (t, m, len, g) => harpNote(t, m, 0.04 * g, 2.2),
    swell: (t, ci, secs, g) => {
      const pcs = chordNotes(ci, 48, true).map(x => x % 12),
        up = [];
      for (let m = 57; m <= 88; m++) if (pcs.includes(m % 12)) up.push(m);
      const seq = [...up, ...up.slice(1, -1).reverse()],
        st = Math.max(0.05, secs / seq.length);
      seq.forEach((m, i) =>
        harpNote(t + i * st, m, 0.03 * g * (0.55 + 0.45 * Math.sin((Math.PI * i) / (seq.length - 1))), 1.6)
      );
    }
  },
  spicc: {
    reg: 0.5,
    a: 0.14,
    /* a stab: the chord bowed short; a held chord or swell: bouncing 8ths on the chord tones, growing (the Philly ostinato) */
    stab: (t, ci, n, g) => n.forEach((m, i) => spiccNote(t + i * 0.004, m, 0.05 * g, 0.16)),
    line: (t, m, len, g) => spiccNote(t, m, 0.07 * g, Math.min(0.22, len || 0.15)),
    swell: (t, ci, secs, g) => {
      const n = strSwellNotes(ci),
        st = Math.max(0.12, sd() * 2),
        k = Math.max(2, Math.round(secs / st));
      for (let i = 0; i < k; i++) spiccNote(t + i * st, n[i % n.length], 0.05 * g * (0.4 + (0.6 * i) / (k - 1)), 0.13);
    }
  },
  marimba: {
    reg: 0.5,
    a: 0.14,
    stab: (t, ci, n, g) => n.forEach((m, i) => marimbaNote(t + i * 0.012, m, 0.09 * g)),
    line: (t, m, len, g) => marimbaNote(t, m, 0.12 * g),
    /* a swell is a marimba roll: fast repeats on the chord tones, growing */
    swell: (t, ci, secs, g) => {
      const n = strSwellNotes(ci),
        st = Math.max(0.1, sd()),
        k = Math.max(2, Math.round(secs / st));
      for (let i = 0; i < k; i++) marimbaNote(t + i * st, n[i % n.length], 0.07 * g * (0.3 + (0.7 * i) / (k - 1)));
    }
  },
  celesta: {
    reg: 0.6,
    a: 0.14,
    stab: (t, ci, n, g) => n.forEach((m, i) => celestaNote(t + i * 0.01, m, 0.05 * g)),
    line: (t, m, len, g) => celestaNote(t, m, 0.07 * g),
    swell: (t, ci, secs, g) => {
      const n = strSwellNotes(ci),
        st = Math.max(0.12, sd() * 2),
        k = Math.max(2, Math.round(secs / st));
      for (let i = 0; i < k; i++) celestaNote(t + i * st, n[i % n.length], 0.05 * g * (0.4 + (0.6 * i) / (k - 1)));
    }
  },
  glass: {
    reg: 0.6,
    a: 0.14,
    stab: (t, ci, n, g) => n.forEach(m => bellNote(t, m + 12, 0.05 * g)),
    line: (t, m, len, g) => bellNote(t, m, 0.07 * g),
    swell: (t, ci, secs, g) => {
      const n = strSwellNotes(ci),
        st = Math.max(0.18, sd() * 2),
        k = Math.max(2, Math.round(secs / st));
      for (let i = 0; i < k; i++) bellNote(t + i * st, n[i % n.length] + 12, 0.045 * g * (0.3 + (0.7 * i) / (k - 1)));
    }
  }
};
/* v1.0 LEVELS: every strings sound is matched per kind of move (dB, measured in the browser on the strings channel): sw = swells, li = lines, hi = hits and stabs */
/* v1.479 re-matched per path (each sound alone on the same line / offbeat-hit / swell pattern, set toward the middle of
   that path; at most 4 dB a step). ORCH HIT's hits stay low on purpose; CELESTA and MARIMBA swells measured silent, left */
const STR_LV = {
  solina: { sw: -5.1, li: -2.7, hi: -1.7 },
  philly: { sw: -5.7, li: -5.1, hi: -4.4 },
  obx: { sw: -3, li: -1.2, hi: -2.7 },
  juno: { sw: -4.4, li: -4.6, hi: -4.7 },
  polysix: { sw: -4.9, li: -3.9, hi: -4.4 },
  violins: { sw: -7.5, li: -5.1, hi: -6.3 },
  pizz: { sw: 0.8, li: 6, hi: -3.2 },
  orch: { sw: -4.4, li: -3.2, hi: -17.5 },
  harp: { sw: 2.7, li: 9.3, hi: -1.2 },
  glass: { sw: -0.6, li: -2.5, hi: -4.8 },
  pstr: { sw: -6.6, li: 2.8, hi: -3.2 },
  pstrhi: { sw: -5, li: 1.5, hi: -7.4 },
  pbrsec: { sw: -2.5, li: 3.1, hi: -7 },
  pfmstr: { sw: -6.3, li: 4.4, hi: -1.6 },
  spicc: { sw: 0, li: 1.8, hi: -4 },
  marimba: { sw: 0, li: 3.9, hi: -3.6 },
  celesta: { sw: 0, li: 0, hi: 0 }
};
const strLv = k => Math.pow(10, ((STR_LV[strKind()] || {})[k] || 0) / 20);
/* swell chords sit a little higher than before (less low-mid mud) */
const strSwellNotes = ci => strSpread(strSwellRaw(ci), ci); /* v1.721 no half steps inside the swell */
const strSwellRaw = ci => {
  const n = chordNotes(ci, 64).map(m => m + 12 * kn('hstr', 'oct', 0));
  const rootPc = (S.key + CH[ci].off) % 12;
  const g = chordNotes(ci, 64),
    tri = new Set(CH[ci].t.slice(0, 3).map(x => (S.key + CH[ci].off + x) % 12)),
    ok = n.filter(m => tri.has(((m % 12) + 12) % 12) || (!g.some(q => Math.abs(m - q) === 1) && [1, 11].includes((((m % 12) + 12) % 12 - rootPc + 12) % 12) === false));
  return ok.length >= 2 ? ok : n;
}; /* v1.483 OCTAVE moves the swells too */
/* v1.758 the zero-overhead quality pass is IN: Wim's PATCH PREVIEW stars (v1.756, 11/11 for the B side)
   promoted the v1.751 B registrations into the STRP table above, and PATCH_B / STRP_B are gone.
   One step in this batch was never A/B'd: the solina ensemble depth. At ens [0.85, 0.85] the deep
   chorus modulation decorrelates the top octave into pitch-less wash — measured on a held swell,
   the 200-800 Hz fundamental band held only 41.7% of the energy (philly: 86.9%) while 2-6 kHz wash
   took 52.8%. The repair (ens [0.55, 0.45], hsP g 1.35 -> 1.1, TRIM solina up to philly's 3.2) is
   measured, and TONIGHT TWO keeps the old depth one flag away until Wim rates it. */
let SOLENS_OLD = false;
const strP = () => {
  const base = STRP[strKind()] || STRP.solina;
  return SOLENS_OLD && base === STRP.solina ? { ...base, ens: [0.85, 0.85] } : base;
};
/* the hook half of the same pass, promoted in v1.758: every HOOK2 patch was rendered on the same hook
   line and ranked by its 5-10 kHz share; the six harshest non-DX patches (synclead, widestab,
   frenchfilter, minilead, odyssey, nupluck) got one shared softening recipe on their own runtime
   values (cut x0.78, res x0.75, drv x0.8, filter env -0.3). In the preview ppHookB applied the
   factors live; now the results are baked into the patches' own last-writer lines (the v1.547 hkSet
   definitions, minilead's definition + v1.330 hkSet), so the runtime values are exactly what Wim
   rated. The two measured DX candidates (dxclav3, dxclav) stay out: their only values-only lever is
   the part filter multiplier, and it measured worse (5-10 kHz share flat or up, centroid up at x0.8
   and x0.65) — FM brightness lives in the harmonics, not behind that filter. Dropped at the gate. */

/* level trims in dB, measured so every preset sits at about the same loudness in its part */
/* v0.195 levels re-matched: every sound measured on the same pattern, then set to the middle of its part */
const TRIM = {
  drums: {
    606: 2,
    707: -2.5,
    808: -3.0,
    909: -0.9,
    CR78: 3.5,
    LINN: 1,
    DMX: -2.9,
    LIVE: 3.5,
    ROOM: 3,
    SP12: -3.4,
    NUDISCO: -2,
    FRENCH: -2.5,
    LOFI: -2.7,
    P808: 1.2,
    PDISCO: 2.8
  },
  perc: {
    808: -3,
    bongos: 6,
    timbales: 4.8,
    agogo: 2.6,
    claves: 7,
    cabasa: -2,
    tamb: 0.3,
    syndrum: -2.8,
    727: 1.9,
    congas: 1.3,
    triangle: 6,
    guiro: 8,
    snaps: 8,
    vibra: 6.5,
    gclaps: 7,
    whistle: 2
  } /* v1.1 by ear: the guiro was too upfront. Measured: guiro, triangle, snaps, vibraslap and group claps peaked 6-8 dB over the conga sets (at full scale): guiro -5 dB, triangle -6, snaps -4, vibra -3.5, group claps -4, cabasa -3.7, whistle -3 */,
  bass: {
    seq: 2,
    wobble: 2,
    vabass: 1.6,
    vasyncb: 4.5,
    plfm: 4.5 /* v1.785 Wim: the fixed FM bass (weight moved low) is much better but too quiet: +2 dB */,
    round: -1,
    steel: 5.3 /* v1.433 Wim: the new PICK BASS sounded too loud (same measured level, brighter attack): -1.5 dB */,
    slap: 6.7,
    moog: 2,
    saw: 4.6,
    taurus: 1.5,
    sub: -4.9,
    boogie: 0.5,
    sh101: 2,
    obx: 2,
    muted: 8.9,
    mutedx: 8.9,
    sync: 2.5,
    odyssey: 4.6,
    fm: -1.1
  },
  chank: {
    wahphase: 3.0,
    phasechorus: 2.2,
    envphase: 3.5,
    telephase: 4.3,
    strat: 4.0,
    /* v1.164 re-matched after each sound got its own speaker brightness */
    tele: 7.1,
    jazz: 6.2,
    muted: 7.3,
    wah: 6.1,
    env: 4.7,
    octave: 4.5,
    phase: 3.2,
    chorus: 5.6,
    twelve: 4.2
  },
  /* by ear (Dec 2026): chords were sometimes too loud. Measured on the same stabs, five sounds stood above the rest: CLAVINET -4, FM CLAV -3.5, SYNC STAB -2, M1 ORGAN -1.5, FM E.PIANO -1.2 dB */
  keys: {
    fmep: -7.6,
    fmclav: 0.6,
    vapoly: -0.4,
    vasyncs: -3.8,
    squelch: -9.5,
    piano: 4,
    m1piano: 7.3,
    bitstr: 5.5,
    organ: 7,
    brass: 7,
    pad: -2.7,
    choir: -4.2 /* v1.554 CHOIR PAD 2.8 stars: sits behind, a colour not a layer */,
    strings: -4.9 /* v1.209 the brighter STRING MACHINE (v1.205) came out 2.8 dB hotter against the Rhodes than before: matched back */,
    dxep: -3,
    vibes: -2.3,
    clav: 1.1
  },
  lead: {
    /* v1.166 DX BELL much softer (Wim: too loud, obnoxious), KALIMBA a bit back */
    dxbell: -5,
    kalimba: -1,
    housepiano: 1.5 /* v1.170 the new M1-style hook piano */,
    wah: -4.5,
    fourths: 0.2,
    voxhum: 0,
    bleep: 4.4,
    talk: 0,
    harp: -2,
    supersaw: 0,
    reese: 3.5,
    ravesaw: 4.7,
    fmbrass: -1.8,
    filter: -0.5,
    stab: -3.2,
    pwm: -1.5,
    fmpluck: -1,
    chip: 6,
    sync: 2,
    juno: -0.5,
    moog: -1.5, /* v1.552 MOOG bass 2.4 stars: presence up */
    oct: 1,
    section: 9,
    vabrass: 3.5,
    vasaw: 9,
    vasync: 5.8,
    vaoct: 4.6,
    fmpiano: 0.4,
    fmbell: 6.5,
    fmstab: 9.9,
    fmhorn: -0.1,
    strings: 7,
    piano: 2.6,
    rhodes: 0.2,
    guitar: 7,
    vibes: 3,
    vamini: 3.3,
    vaobstab: 10,
    vasquare: 9.3,
    vawhistle: 11.3,
    vapluck: 9,
    vafat: 4.6,
    vaspace: 8.8,
    fmclav: 12.7,
    fmmarimba: 11.1,
    fmorgan: 1.7,
    fmvibes: 3.8
  },
  /* v0.191: re-levelled now that all of the strings go through the strings channel (they were up to 12 dB apart) */ hstr: {
    solina: 3.2 /* v1.758 measured solina repair: parity with philly (was 1.3, part of why it read faint) */,
    philly: 3.2,
    obx: 0.7,
    juno: 3.3,
    polysix: 3.2,
    violins: 2.6 /* v1.171 Wim: a bit too quiet */,
    pizz: 7.4 /* v1.167 more forward */,
    orch: 1.7,
    harp: -1.5,
    glass: 2.5,
    pstr: 6.9,
    pstrhi: 5.4,
    pbrsec: 4.5,
    pfmstr: 3.1,
    spicc: 7 /* v1.169 measured */,
    marimba: -1,
    celesta: -1.5
  }
};
/* v1.129 LEVEL-MATCHED KNOBS: turning a sound knob changes the character, not the loudness (louder always sounds better and fools the ear).
   Measured: guitar DOUBLE +3.7 dB and PICK +4.7 dB over their travel, chords ATTACK up to -16 dB at a big swell, hook WOW -7.5 dB */
function knobComp(p) {
  if (p === 'chank') {
    const db = kn('chank', 'dbl', gtrP().dbl ?? 0.35),
      pk = kn('chank', 'pick', kn('chank', 'bright', 0.5));
    return -10 * Math.log10((1 + 1.4 * db) / (1 + 1.4 * 0.35)) - (pk - 0.5) * 4.7;
  }
  if (p === 'keys' || p === 'hstr') {
    const a = kn(p, 'att', 0);
    return a < 0.04 ? 0 : (p === 'keys' ? 9 : 4) * a * a;
  }
  if (p === 'lead') return (kn('lead', 'wow', 0.5) - 0.5) * 3.5;
  return 0;
}
/* v1.323 the contrast partners changed how loud some hook sounds came out (measured on the same riff, before vs after): put back to where Wim set them */
const LEAD_TRIM_323 = {
  dxclav: -2,
  dxclav3: -2,
  dxtrumpet: -3,
  solinalead: 0.7,
  dxbell: -2.5,
  flute: 2,
  voxsynth: 0,
  kalimba: -3.5,
  spacelead: -3.5,
  italosq: 4.3,
  moroder: 4.9,
  talkbox: 4.7,
  nupluck: 1.8,
  sublead: -4.9,
  widestab: -4.2,
  frenchfilter: -2.3,
  glasskeys: -2.3,
  junopluck: -1.5,
  tapekeys: -5 /* v1.433 Wim: still too loud */,
  junopoly: -1 /* v1.433 Wim: a hint less loud */,
  steelpan: -4 /* v1.468 Wim: STEEL DRUM too loud */
};
const partGain = p =>
  M.BG[p] *
  Math.pow(10, (((TRIM[p] || {})[sndId(p)] || 0) + (p === 'lead' ? LEAD_TRIM_323[sndId(p)] || 0 : 0) + kn(p, 'db', 0) + knobComp(p)) / 20);
/* v1.783 PATCH FIX LANE (the 2026-12-13 patch audit, ASSESSMENT.md): six measured defects fixed at the
   patch/voice, never with a compensating layer. Every fix ships as the default; the pre-fix behaviour
   stays reachable behind the TODAY items (fix-fm / fix-sync / fix-hstr / fix-keys-* / fix-bass-* /
   fix-wash / fix-tri) until Wim rates them — FIXSET[key] = true means that fix is switched back to OLD.
   fixApply is the brassApply pattern: snapshots of the shipped values are taken at load, the sides swap
   live, and miCfg re-sends everything (hkP, the LEADP overrides, the strings register slope). */
const FIXSET = { fm: false, sync: false, hstr: false, keys: false, bass: false, wash: false, tri: false };
const HSREG_SLOPE = 0.55; /* fix-hstr: the strings cut falls this many octaves per octave above MIDI 69 */
const DX_FIX = {
  dxclav: { rg: 2.0, rc: 10 },
  dxclav3: { rg: 2.4, rc: 10 }
}; /* fix-fm: DXVoice rg (modulator index level per octave above MIDI 60) + rc (register ceiling, kHz at MIDI 69) — measured: the clavs' harsh band is mostly fixed-ratio carrier partials, which the index alone cannot reach; on high-register deals the pair roughly halves the harsh share, at low register it is inert by design */
const LEADP_FIX_NEW = {
    pfmstr: {
      rt: 1.8
    } /* fix-fm: PlFM register tame on the carrier note (the built-in tame keys on carrier-24 and never bites) */,
    bfm: { t: 0.34, tE: 0.2, m: 0.52, cut: 2.6, env: 1.2 } /* fix-bass-low: less index + feedback, a calmer filter */,
    bva: {
      cut: 1.1,
      env: 5,
      q: 1.3
    } /* v1.785 Wim rejected fix-bass-vabass by ear (blind A/B, 2026-12-13): the old resonant sweep through the mids is the VA bass's character ("B, the old one, much better"), so the new side carries the old values again. The v1.783 candidate was cut 1.0 / env 2.6 / q 1.0 */
  },
  LEADP_FIX_OLD = {
    pfmstr: { rt: 0 },
    bfm: { t: 0.5, tE: 0.4, m: 0.62, cut: 3.5, env: 2 },
    bva: { cut: 1.1, env: 5, q: 1.3 }
  };
function leadFixCfg() {
  return {
    pfmstr: FIXSET.fm ? LEADP_FIX_OLD.pfmstr : LEADP_FIX_NEW.pfmstr,
    bfm: FIXSET.bass ? LEADP_FIX_OLD.bfm : LEADP_FIX_NEW.bfm,
    bva: FIXSET.bass ? LEADP_FIX_OLD.bva : LEADP_FIX_NEW.bva
  };
}
const HK_FIX_NEW = {
    synclead: {
      sy: 1.35,
      sye: 0.6
    } /* fix-sync: the sync sweep stops at ~2x f0 instead of ~3.7x (the rated WARMER filter values stay) */,
    steelpan: { r: 0.35, cho: 0.18, pl: 0.3 } /* fix-wash: release + chorus + plate trimmed to the family floor */,
    silkpoly: { r: 0.35, cho: 0.35, pl: 0.35 },
    spacelead: { r: 0.35, cho: 0.3, pl: 0.35 }
  },
  TRIM_FIX_NEW = {
    pad: 3.3,
    strings: 0.1,
    triangle: 2
  }; /* fix-keys: pad +6 dB, strings +9 dB (the audit's full +7.7/+10.8 overshot on a third dealt groove — the burial is partly phrase length, so the raise is moderated); fix-tri: triangle -6 dB.
     v1.785 Wim's blind A/B verdicts (2026-12-13): pad +6 kept ("more alive"); the string machine at +9 was "too loud now" -> +5 dB (4.1 -> 0.1);
     the triangle at -6 was "a tad too silent" -> -4 dB (0 -> 2) */
let FIX_PRE = null;
function fixSnap() {
  FIX_PRE = { hk: {}, trim: { pad: TRIM.keys.pad, strings: TRIM.keys.strings, triangle: TRIM.perc.triangle } };
  for (const id in HK_FIX_NEW) {
    const p = HOOK2[id];
    if (!p) continue;
    FIX_PRE.hk[id] = {};
    for (const k in HK_FIX_NEW[id]) FIX_PRE.hk[id][k] = p[k];
  }
}
function fixApply(fx) {
  if (!FIX_PRE) fixSnap();
  for (const id in DX_FIX) {
    const p = HOOK2[id];
    if (!p) continue;
    if (FIXSET.fm) {
      delete p.rg;
      delete p.rc;
    } else {
      p.rg = DX_FIX[id].rg;
      p.rc = DX_FIX[id].rc;
    }
  }
  for (const id in HK_FIX_NEW) {
    const p = HOOK2[id],
      s = FIX_PRE.hk[id];
    if (!p || !s) continue;
    const old = id === 'synclead' ? FIXSET.sync : FIXSET.wash;
    for (const k in HK_FIX_NEW[id]) {
      const v = old ? s[k] : HK_FIX_NEW[id][k];
      if (v === undefined) delete p[k];
      else p[k] = v;
    }
  }
  TRIM.keys.pad = FIXSET.keys ? FIX_PRE.trim.pad : TRIM_FIX_NEW.pad;
  TRIM.keys.strings = FIXSET.keys ? FIX_PRE.trim.strings : TRIM_FIX_NEW.strings;
  TRIM.perc.triangle = FIXSET.tri ? FIX_PRE.trim.triangle : TRIM_FIX_NEW.triangle;
  if (fx === false) return; /* at load there is no engine yet to re-send to */
  if (typeof miCfg === 'function') miCfg();
  if (typeof dropCache === 'function') dropCache('lead');
}
fixSnap();
fixApply(false);
/* push the current presets into the audio graph and the engine */
/* v1.1 by ear: the guitar sat too far back (+2.5 dB on every guitar sound), some strings were in your face (all -1.5 dB, the brightest another -1 dB, the harp -5 dB, a softer body EQ) */
/* the strings' wooden body: on for the orchestral strings, flat for the string machines and synths */
const STR_BODY = ['philly', 'violins', 'pstr', 'pstrhi', 'pizz'];
function strBody() {
  if (!M.hsBody) return;
  const on = STR_BODY.includes(sndId('hstr')),
    t = ctx.currentTime;
  [2, -1.5, 1, -3].forEach((g, i) => M.hsBody[i].gain.setTargetAtTime(on ? g : 0, t, 0.05));
  /* v1.426 the body EQ is only in the path when it is used */
  if (M.hsBodyOn !== on) {
    M.hsBodyOn = on;
    try {
      if (on) {
        M.miHs.disconnect(M.hstr);
        M.hsBody[3].connect(M.hstr);
      } else {
        M.hsBody[3].disconnect();
        M.miHs.connect(M.hstr);
      }
    } catch (e) {
      quiet(e);
    }
  }
}
/* v1.115 HOOK ECHO BY ROLE: the hook's ping-pong echo follows what the hook does. Call-and-answer and long lines get a big dotted echo
   (the French-house trick that makes a short hook sound huge), stabs throw quarter notes, busy arps and riffs get less so they don't smear.
   [level x, left delay in beats, right delay in beats] */
const HOOK_ECHO = {
  CALL: [1.9, 0.75, 0.75],
  LINE: [1.5, 0.5, 0.75],
  MELODY: [1.25, 0.5, 0.75],
  STAB: [1.3, 1, 0.75],
  CHOP: [1.2, 0.5, 0.75],
  PIANO: [0.8, 0.5, 0.75],
  RIFF: [0.6, 0.5, 0.75],
  ARP: [0.45, 0.5, 0.75]
};
function hookEcho() {
  let h = null;
  try {
    h = hookOf(S.players && S.players.lead && S.players.lead.spec);
  } catch (e) {
    quiet(e);
  }
  return HOOK_ECHO[h && h.r] || [1, 0.5, 0.75];
}
function lppTimes(t) {
  if (!M.lppL || !ctx) return;
  const e = hookEcho(),
    b = 60 / S.bpm;
  M.lppL.delayTime.setTargetAtTime(b * e[1], t || ctx.currentTime, 0.05);
  M.lppR.delayTime.setTargetAtTime(b * e[2], t || ctx.currentTime, 0.05);
}
function applySounds() {
  prePlan(); /* v1.205 heavy: plan ahead first */
  try {
    applyTone('hstr');
  } catch (e) {
    quiet(e);
  }
  if (!ctx || !M.gHP) return;
  const t = ctx.currentTime,
    P = gtrP();
  hookFx();
  strBody();
  try {
    keysBodySet();
    setDrive('lead');
  } catch (e) {
    quiet(e);
  }
  /* v1.132 the drum SOUND knobs, after a groove loads or the audio restarts */
  if (M.drumPar) M.drumPar.gain.setTargetAtTime(kn('drums', 'punch', 0.42 / 0.9) * 0.9, t, 0.05);
  if (M.roomSend && kn('drums', 'room', null) != null) {
    M.roomBase0 = kn('drums', 'room', 0.32) * 0.5;
    M.roomSend.gain.setTargetAtTime(M.roomBase0, t, 0.05);
  }
  if (M.lPP) M.lPP.gain.setTargetAtTime(kn('lead', 'echo', 0.2) * 0.42 * hookEcho()[0], t, 0.05);
  lppTimes(t);
  if (M.keysPh) {
    const v = { strings: 0.75, pad: 0.4, rhodes: 0.3, wurli: 0.25, fmep: 1, fmclav: 0.2 }[keysKind()] || 0;
    fxGateSet('keysPh', v, t, 0.05);
    M.keysPh.gain.setTargetAtTime(v, t, 0.05);
  }
  PL.forEach(p => {
    M[p].gain.setTargetAtTime(partGain(p), t, 0.05);
    setLPF(p);
  });
  /* v1.0 WARMER: keep the strings' fundamental (low cut lower), a softer presence peak */ M.gHP.frequency.setTargetAtTime(
    P.hp * GW.hp,
    t,
    0.03
  );
  M.gPk.frequency.setTargetAtTime(P.pk[0], t, 0.03);
  M.gPk.gain.setTargetAtTime(P.pk[1] + GW.pk + (gPickV() - 0.5) * 14, t, 0.03);
  M.gLP.frequency.setTargetAtTime(P.lp, t, 0.03);
  {
    const pu0 = P.pu || [0.2, -0.35],
      pu = [pu0[0], pu0[1] * GW.pu],
      db = kn('chank', 'dbl', P.dbl ?? 0.22);
    if (M.gPuD) {
      M.gPuD.delayTime.setTargetAtTime(pu[0] / 1000, t, 0.02);
      M.gPuG.gain.setTargetAtTime(pu[1], t, 0.02);
    }
    if (M.gDblG) {
      M.gDblG.gain.setTargetAtTime(db, t, 0.05);
      fxGateSet('gDbl', db, t, 0.05);
      if (M.gPanL.pan) {
        M.gPanL.pan.setTargetAtTime(-0.32 * Math.min(1, db * 1.8), t, 0.05);
        M.gPanR.pan.setTargetAtTime(0.5, t, 0.05);
      }
    }
  }
  {
    const AM = gtrAmp();
    if (M.gPre) {
      const dr = Math.pow(2, (kn('chank', 'drive', 0.5) - 0.5) * 3.4);
      M.gPre.gain.setTargetAtTime(AM.pre * dr, t, 0.03);
      M.gScoop.gain.setTargetAtTime(AM.scoop, t, 0.03);
      M.gPres.gain.setTargetAtTime(AM.pres, t, 0.03);
      const cab = P.cab || 1;
      M.gLP1.frequency.setTargetAtTime(Math.min(16000, AM.lp * cab), t, 0.03);
      if (M.gLP2) M.gLP2.frequency.setTargetAtTime(Math.min(18000, (AM.lp2 || 6800) * cab), t, 0.03);
      const cv = gtrCurve(AM.curve);
      if (cv && M.gAmp.curve !== cv) M.gAmp.curve = cv;
      if (M.gPost) M.gPost.gain.setTargetAtTime((0.6 * AM.out) / Math.pow(dr, dr < 1 ? 0.45 : 0.13) /* measured: level within 1 dB across DRIVE */, t, 0.03);
    }
  }
  {
    const ph = kn('chank', 'phaser', P.ph || 0),
      ch = kn('chank', 'chorus', Math.max(P.ch ? P.ch[1] : 0.12, gtrAmp().ch || 0));
    fxGateSet('gPh', ph, t, 0.03);
    M.gPhW.gain.setTargetAtTime(ph, t, 0.03);
    M.gChD.gain.setTargetAtTime(P.ch && kn('chank', 'chorus', null) == null ? P.ch[0] : 0.001 + 0.004 * ch, t, 0.03);
    M.gChW.gain.setTargetAtTime(ch, t, 0.03);
  }
  setWah();
  const SP = strP();
  miPost({
    ev: 'cfg',
    gtr: {
      ...P.g,
      ring: P.g.ring * kn('chank', 'ring', 1),
      b: clamp(P.g.b * GW.b + (gPickV() - 0.5) * 0.2, 0.15, 0.99),
      mb: P.g.mb * GW.mb,
      damp: P.g.damp * GW.damp,
      st: P.g.st * GW.st,
      pos: P.g.pos ?? GW.pos,
      pnz: GW.pnz,
      pgain: GW.pgain,
      bend: GW.bend,
      tune: GW.tune,
      pick: (0.25 + 1.5 * gPickV()) * GW.pick,
      sus: GW.sus
    },
    hsP: SP.hsP || { a: 0.07, reg: 0.55, vib: 0.14, g: 1.4 },
    ens: SP.ens || MICFG[S.era].ens
  });
}

/* ---------- percussion sets (rendered once per key, like the drum kits) ---------- */
const PERC_V = new Set(['congaH', 'congaL', 'cb', 'sh', 'tb']);
const PKITS = {};
function percKit() {
  return percKitBy(percKind());
}
function percKitBy(n) {
  const id = n + '|' + S.key;
  if (PKITS[id]) return PKITS[id];
  const K = renderRng(id, () => renderPerc(n)),
    B = {};
  for (const k in K) {
    const b = ctx.createBuffer(1, K[k].length, ctx.sampleRate);
    b.getChannelData(0).set(K[k]);
    B[k] = b;
  }
  return (PKITS[id] = B);
}
function renderPerc(name) {
  const sr = ctx.sampleRate,
    N = s => Math.floor(sr * s),
    f = m => 440 * Math.pow(2, (pcNear(S.key, m) - 69) / 12),
    K = {};
  const drum = (m, dec, sweep, nz, tau) => {
    const fr = f(m);
    return DSP.norm(
      DSP.mix(
        [DSP.env(DSP.tone(N(dec * 4), fr * sweep, fr, tau || 0.012), t => Math.exp(-t / dec)), 1],
        [DSP.env(DSP.bp(DSP.noise(N(0.03)), 2500, 1.2), t => Math.exp(-t / 0.004)), nz]
      ),
      0.9
    );
  };
  const bell = (fr, dec, parts) => {
    const n = N(dec * 5),
      a = new Float32Array(n);
    parts.forEach(([r, g, d]) => {
      for (let i = 0; i < n; i++) a[i] += Math.sin((2 * Math.PI * fr * r * i) / sr) * g * Math.exp(-i / sr / (dec * d));
    });
    return DSP.norm(a, 0.8);
  };
  const sh = (hp, a, d, len) =>
    DSP.norm(
      DSP.env(DSP.hp(DSP.noise(N(len)), hp), t => Math.min(1, t / a) * Math.exp(-t / d)),
      0.7
    );
  /* v0.225: the hand and wood sounds are struck resonators (Plaits' modal engine), shakers and jingles are particles */
  const MD = (m, o) => DSP.norm(PLAITS.modal(sr, { f: f(m), ...o }), 0.9),
    PT = o => DSP.norm(PLAITS.particles(sr, o), 0.8);
  const conga = (m, o) =>
    MD(m, {
      stiff: -0.035,
      decay: 0.16,
      qloss: 0.72,
      bright: 0.55,
      pos: 0.18,
      bend: 0.06,
      bendT: 0.012,
      click: 0.6,
      clickHz: 2500,
      mallet: 0.005,
      len: 0.6,
      ...o
    });
  if (name === 'congas') {
    K.congaH = conga(64, { decay: 0.13 });
    K.congaL = conga(57, { decay: 0.2 });
    K.sh = PT({
      len: 0.12,
      decay: 0.035,
      att: 0.004,
      density: 9,
      bands: [
        [7200, 3],
        [9800, 4, 0.6]
      ],
      hiss: 0.04
    });
  } else if (name === 'bongos') {
    K.congaH = conga(74, { decay: 0.06, bright: 0.65, click: 0.8, bend: 0.09, len: 0.35 });
    K.congaL = conga(69, { decay: 0.08, bright: 0.6, click: 0.7, bend: 0.08, len: 0.4 });
  } else if (name === '808') {
    K.congaH = drum(62, 0.17, 1.02, 0);
    K.congaL = drum(55, 0.22, 1.02, 0);
    K.sh = sh(7000, 0.001, 0.012, 0.08);
  } else if (name === 'timbales') {
    /* metal shells: a stiffer, ringing head with a bright stick, and a modal cowbell */
    const tb = m =>
      MD(m, {
        stiff: 0.012,
        decay: 0.22,
        qloss: 0.8,
        bright: 0.75,
        pos: 0.31,
        bend: 0.03,
        click: 0.7,
        clickHz: 6000,
        mallet: 0.003,
        len: 0.9
      });
    K.congaH = tb(72);
    K.congaL = tb(65);
    K.cb = MD(81, {
      stiff: 0.18,
      decay: 0.09,
      qloss: 0.9,
      bright: 0.8,
      pos: 0.4,
      modes: 8,
      click: 0.35,
      clickHz: 5000,
      mallet: 0.002,
      len: 0.45
    });
  } else if (name === 'agogo') {
    const ag = (m, d) =>
      MD(m, {
        stiff: 0.35,
        decay: d,
        qloss: 0.75,
        bright: 0.7,
        pos: 0.13,
        modes: 6,
        click: 0.25,
        clickHz: 7000,
        mallet: 0.0015,
        len: 0.8
      });
    K.congaH = ag(81, 0.16);
    K.congaL = ag(76, 0.18);
    K.cb = ag(84, 0.12);
  } else if (name === 'claves') {
    /* hard wood: few partials far apart, very short */
    K.congaH = MD(91, {
      stiff: 0.6,
      decay: 0.03,
      qloss: 0.6,
      bright: 0.5,
      pos: 0.22,
      modes: 4,
      click: 0.4,
      clickHz: 8000,
      mallet: 0.001,
      len: 0.15
    });
    K.congaL = MD(79, {
      stiff: 0.45,
      decay: 0.045,
      qloss: 0.55,
      bright: 0.45,
      pos: 0.3,
      modes: 5,
      click: 0.5,
      clickHz: 4000,
      mallet: 0.0015,
      len: 0.2
    });
    K.cb = MD(86, {
      stiff: 0.5,
      decay: 0.035,
      qloss: 0.6,
      bright: 0.55,
      pos: 0.27,
      modes: 4,
      click: 0.45,
      clickHz: 6000,
      mallet: 0.001,
      len: 0.18
    });
  } else if (name === 'cabasa') {
    /* beads on metal: dense dust through high bands. v1.769: three lower bands with
       real weight (1.5 / 2.4 / 3.4 kHz) and a slightly longer body — measured, the old
       voice had ~0.3% of its energy at 500-2000 Hz and nothing under 5 kHz but hiss,
       so against the cowbell it read as the same faint tick in a groove (Wim's 1-star
       cabasa TODAY item). The shaker now has a midrange scrape under the dust
       (500-2000 Hz share ~7x the old voice). CB_BODY_OLD (TODAY only) renders the
       old bands for the re-ask. */
    K.sh = CB_BODY_OLD
      ? PT({
          len: 0.18,
          decay: 0.05,
          att: 0.012,
          density: 24,
          densEnv: 1,
          bands: [
            [5200, 2.5],
            [7600, 3, 0.8],
            [10400, 4, 0.5]
          ],
          hiss: 0.08
        })
      : PT({
          len: 0.22,
          decay: 0.065,
          att: 0.012,
          density: 24,
          densEnv: 1,
          bands: [
            [1500, 1.2, 2.6],
            [2400, 2, 0.85],
            [3400, 2.5, 0.9],
            [5200, 2.5, 0.7],
            [7600, 3, 0.55],
            [10400, 4, 0.35]
          ],
          hiss: 0.08
        });
    K.tb = PT({
      len: 0.35,
      decay: 0.12,
      att: 0.02,
      density: 18,
      densEnv: 1,
      bands: [
        [4800, 2],
        [7000, 3, 0.7]
      ],
      hiss: 0.06
    });
  } else if (name === 'tamb') {
    /* jingles: sparse metal dust through ringing bands, plus the slap of the frame */
    K.sh = DSP.norm(
      DSP.mix(
        [
          PT({
            len: 0.3,
            decay: 0.07,
            att: 0.002,
            density: 6,
            bands: [
              [3900, 22],
              [5650, 25, 0.8],
              [7400, 28, 0.6],
              [9200, 30, 0.4]
            ]
          }),
          1
        ],
        [MD(62, { stiff: -0.02, decay: 0.02, qloss: 0.6, bright: 0.4, modes: 6, click: 0.3, len: 0.08 }), 0.25]
      ),
      0.75
    );
    K.tb = PT({
      len: 0.45,
      decay: 0.16,
      att: 0.004,
      density: 5,
      bands: [
        [3900, 26],
        [5650, 28, 0.8],
        [7400, 30, 0.6]
      ]
    });
  } else if (name === 'syndrum') {
    K.congaH = drum(69, 0.3, 2, 0, 0.12);
    K.congaL = drum(62, 0.35, 2, 0, 0.12);
    K.cb = drum(81, 0.15, 1.5, 0, 0.05);
  } else if (name === 'triangle') {
  /* v1.1 A7 new sets, all synthesized */
    const tri = dec =>
      bell(2650, dec, [
        [1, 1, 1],
        [2.76, 0.5, 0.7],
        [5.4, 0.3, 0.5],
        [8.93, 0.16, 0.35]
      ]);
    K.cb = tri(0.7);
    K.congaH = tri(0.06);
    K.congaL = tri(0.18);
    K.sh = tri(0.04);
  } else if (name === 'guiro') {
    const tk = DSP.env(DSP.bp(DSP.noise(N(0.012)), 3300, 3), t => Math.exp(-t / 0.0016)),
      scr = (len, rate) => {
        const a = new Float32Array(N(len + 0.02));
        for (let s = 0; s < len; s += 1 / rate) {
          const o = Math.floor(s * sr),
            g = 0.2 + 0.8 * Math.sin((Math.PI * s) / len);
          for (let i = 0; i < tk.length && o + i < a.length; i++) a[o + i] += tk[i] * g;
        }
        return DSP.norm(a, 0.7);
      };
    K.sh = scr(0.09, 95);
    K.tb = scr(0.22, 70);
    K.congaH = scr(0.06, 110);
    K.congaL = scr(0.16, 60);
  } else if (name === 'snaps') {
    const snap = (fc, dec) =>
      DSP.norm(
        DSP.mix(
          [DSP.env(DSP.bp(DSP.noise(N(0.05)), fc, 2.2), t => Math.exp(-t / dec)), 1],
          [DSP.env(DSP.tone(N(0.03), 1150, 1100, 0.002), t => Math.exp(-t / 0.006)), 0.25]
        ),
        0.85
      );
    K.congaH = snap(2600, 0.009);
    K.congaL = snap(2000, 0.012);
    K.sh = snap(3200, 0.006);
  } else if (name === 'vibra') {
    const rat = (len, g0) => {
      const a = new Float32Array(N(len + 0.05));
      let s = 0,
        iv = 0.018;
      const ck = DSP.env(DSP.bp(DSP.noise(N(0.008)), 2600, 4), t => Math.exp(-t / 0.0018));
      while (s < len) {
        const o = Math.floor(s * sr),
          g = g0 * Math.exp(-s / (len * 0.45));
        for (let i = 0; i < ck.length && o + i < a.length; i++) a[o + i] += ck[i] * g;
        s += iv;
        iv *= 1.035;
      }
      return DSP.norm(a, 0.75);
    };
    K.cb = rat(0.9, 1);
    K.congaH = rat(0.35, 1);
    K.congaL = rat(0.55, 1);
  } else if (name === 'gclaps') {
    const crowd = (n, spread, warm) => {
      const a = new Float32Array(N(spread + 0.09));
      for (let k = 0; k < n; k++) {
        const o = Math.floor(Math.random() * spread * sr),
          g = 0.45 + 0.55 * Math.random(),
          fc = warm + Math.random() * 1500,
          c = DSP.env(DSP.bp(DSP.noise(N(0.05)), fc, 1.3), t => Math.exp(-t / (0.008 + 0.006 * Math.random())));
        for (let i = 0; i < c.length && o + i < a.length; i++) a[o + i] += c[i] * g;
      }
      return DSP.norm(a, 0.85);
    };
    K.congaH = crowd(14, 0.028, 900);
    K.congaL = crowd(9, 0.022, 700);
    K.cb = crowd(20, 0.035, 1000);
  } else if (name === 'whistle') {
    const wh = (fr, len) => {
      const n = N(len),
        a = new Float32Array(n);
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / sr,
          fl = Math.sin(2 * Math.PI * 31 * t);
        ph += (2 * Math.PI * fr * (1 + 0.01 * fl)) / sr;
        const env = Math.min(1, t / 0.012) * Math.min(1, Math.max(0, len - t) / 0.03);
        a[i] = (Math.sin(ph) * 0.9 + (Math.random() * 2 - 1) * 0.05) * env * (0.72 + 0.28 * fl);
      }
      return DSP.norm(a, 0.55);
    };
    K.congaH = wh(3050, 0.16);
    K.congaL = wh(2560, 0.2);
    K.cb = wh(2800, 0.38);
  }
  return K;
}
/* v1.1 one hit from any percussion set, on the percussion bus (the party moves use it) */
function partyHit(set, v, t, vel, pan) {
  if (!ctx || !M.perc) return;
  try {
    const K = percKitBy(set),
      b = K[v];
    if (!b) return;
    const s = ctx.createBufferSource(),
      g = G(0.55 * (vel || 1));
    s.buffer = b;
    let out = g;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      out = p;
    }
    s.connect(g);
    out.connect(M.perc);
    s.start(t);
  } catch (e) {
    quiet(e);
  }
}

/* ---------- keyboard voices (Rhodes and piano are in 42-voices.js) ---------- */
function bus(name, make) {
  if (!M[name]) M[name] = make();
  return M[name];
}
const tremBus = (name, rate, depth, pan) =>
  bus(name + (M._dest ? 'L' : ''), () => {
    const dest = M._dest || M.keys;
    const g = G(1),
      l = osc('sine', rate, 0),
      lg = G(depth);
    l.connect(lg).connect(g.gain);
    l.start();
    let out = g;
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(),
        pl = G(pan);
      l.connect(pl).connect(p.pan);
      g.connect(p);
      out = p;
    }
    out.connect(dest);
    return g;
  });
function wurliChord(t, notes, len, vel) {
  const pk = vel * 0.75,
    dest = tremBus('wurli', 5.5, 0.25);
  notes.forEach(m => {
    const fr = mtof(m),
      c = osc('sine', fr, t),
      mo = osc('sine', fr, t),
      mg = G(0),
      end = t + len + 0.4;
    mg.gain.setValueAtTime(fr * 2.2, t);
    mg.gain.setTargetAtTime(fr * 0.4, t + 0.002, 0.12);
    mo.connect(mg).connect(c.frequency);
    const sh = ctx.createWaveShaper();
    sh.curve = M.bassSh.curve;
    const g = G(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.003);
    g.gain.setTargetAtTime(pk * 0.4, t + 0.01, 0.4);
    g.gain.setTargetAtTime(0, t + len, 0.06);
    c.connect(sh).connect(g).connect(dest);
    c.start(t);
    mo.start(t);
    c.stop(end);
    mo.stop(end);
  });
}
function dxChord(t, notes, len, vel) {
  const pk = vel * 0.7;
  notes.forEach(m => {
    const fr = mtof(m),
      c = osc('sine', fr, t),
      mo = osc('sine', fr, t),
      mg = G(0),
      ti = osc('sine', fr * 14, t),
      tg = G(0),
      end = t + len + 0.6;
    mg.gain.setValueAtTime(fr * 0.9, t);
    mg.gain.setTargetAtTime(fr * 0.15, t + 0.002, 0.5);
    tg.gain.setValueAtTime(fr * 3, t);
    tg.gain.setTargetAtTime(0, t + 0.001, 0.02);
    mo.connect(mg).connect(c.frequency);
    ti.connect(tg).connect(c.frequency);
    const g = G(0);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.001);
    g.gain.setTargetAtTime(pk * 0.4, t + 0.005, 0.8);
    g.gain.setTargetAtTime(0, t + len, 0.15);
    c.connect(g).connect(M.ensIn);
    [c, mo, ti].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  });
}
function clavChord(t, notes, len, vel) {
  const pk = vel * 1.3;
  notes.forEach((m, i) => {
    const s = ctx.createBufferSource();
    s.buffer = ks(m, 0.95, 0.997, 0.8);
    const hp = BQ('highpass', 250, 0.7),
      pkq = BQ('peaking', 1800, 1.4),
      g = G(0);
    pkq.gain.value = 8;
    g.gain.setValueAtTime(pk, t);
    g.gain.setTargetAtTime(0, t + len, 0.03);
    s.connect(hp).connect(pkq).connect(g).connect(M.keys);
    s.start(t + i * 0.003);
    s.stop(t + len + 0.3);
  });
}
function organChord(t, notes, len, vel) {
  const pk = vel * 0.5,
    dest = tremBus('leslie', 5.8, 0.12, 0.45);
  notes.forEach(m => {
    const fr = mtof(m),
      g = G(0),
      end = t + len + 0.1;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.005);
    g.gain.setTargetAtTime(0, t + len, 0.03);
    g.connect(dest);
    [
      [1, 0.5],
      [2, 0.35],
      [3, 0.2],
      [4, 0.15]
    ].forEach(([h, a]) => {
      const o = osc('sine', fr * h, t),
        og = G(a);
      o.connect(og).connect(g);
      o.start(t);
      o.stop(end);
    });
    const p = osc('sine', fr * 3, t),
      pg = G(0);
    pg.gain.setValueAtTime(0.25, t);
    pg.gain.setTargetAtTime(0, t + 0.002, 0.15);
    p.connect(pg).connect(g);
    p.start(t);
    p.stop(end);
  });
  const n = noiseSrc(t, 0.006),
    ng = G(0.04);
  n.connect(ng).connect(dest);
}
function vibesChord(t, notes, len, vel) {
  const pk = vel * 0.6,
    dest = tremBus('vtrem', 4.6, 0.32);
  notes.forEach(m => {
    const fr = mtof(m),
      end = t + len + 1.6;
    [
      [1, 1, 1.2],
      [4, 0.3, 0.35],
      [10, 0.06, 0.05]
    ].forEach(([h, a, d]) => {
      if (fr * h > 14000) return;
      const o = osc('sine', fr * h, t),
        g = G(0);
      g.gain.setValueAtTime(pk * a, t);
      g.gain.setTargetAtTime(0, t + 0.001, d);
      g.gain.setTargetAtTime(0, t + len + 0.3, 0.3);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(end);
    });
  });
}
function brassChord(t, notes, len, vel) {
  const pk = vel * 0.3;
  notes.forEach(m => {
    const fr = mtof(m),
      f = BQ('lowpass', fr * 1.5, 0.8),
      g = G(0),
      end = t + len + 0.4;
    f.frequency.setValueAtTime(fr * 1.5, t);
    f.frequency.linearRampToValueAtTime(fr * 7, t + 0.05);
    f.frequency.setTargetAtTime(fr * 3.5, t + 0.05, 0.2);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(pk, t + 0.015);
    g.gain.setTargetAtTime(pk * 0.7, t + 0.02, 0.2);
    g.gain.setTargetAtTime(0, t + len, 0.08);
    [-7, 7].forEach(dt => {
      const o = osc('sawtooth', fr, t);
      o.detune.value = dt;
      o.frequency.setValueAtTime(fr * 0.95, t);
      o.frequency.exponentialRampToValueAtTime(fr, t + 0.05);
      o.connect(f);
      o.start(t);
      o.stop(end);
    });
    f.connect(g).connect(M._dest || M.keys);
  });
  breath(t, M._dest || M.keys, vel);
}
/* v1.170 CHOIR PAD: a soft "aah" choir. Per note two detuned saws with a slow vibrato; the chord sings through one set of vowel formants
   (800, 1150 and 2900 Hz: an open "aah") with a slow swell and release. 4 oscillators per note, one filter bank per chord */
function choirChord(t, notes, len, vel) {
  const out = M._dest || M.keys,
    sum = G(1),
    bank = G(0),
    end = t + len + 1.4;
  [
    [800, 6, 1],
    [1150, 7, 0.6],
    [2900, 10, 0.28]
  ].forEach(([f, q, a]) => {
    const b = BQ('bandpass', f, q),
      g = G(a);
    sum.connect(b).connect(g).connect(bank);
  });
  const lp = BQ('lowpass', 4200, 0.6);
  bank.connect(lp).connect(out);
  const pk = vel * 2.2;
  bank.gain.setValueAtTime(0, t);
  bank.gain.linearRampToValueAtTime(pk, t + 0.35);
  bank.gain.setTargetAtTime(0, t + len, 0.35);
  const vib = osc('sine', 4.8, t),
    vg = G(9);
  vib.connect(vg);
  vib.start(t);
  vib.stop(end);
  notes.forEach(m => {
    [-7, 6].forEach(dc => {
      const o = osc('sawtooth', mtof(m), t);
      o.detune.value = dc;
      vg.connect(o.detune);
      o.connect(sum);
      o.start(t);
      o.stop(end);
    });
  });
}
/* v1.468 MEAN ORGAN (Wim: a mean, aggressive organ chord): every drawbar out (16' to 1', one wave per note, so it stays light on the
   phone), a hard key click and the percussion on the third harmonic, driven through a tube-style overdrive into a fast-spinning speaker.
   Short chords are biting stabs; a held chord GROWLS: it starts darker and quieter and opens up over the first beats.
   In HOUSE it is driven less (cleaner), in BOOGIE and LIVE DISCO all the way */
let MORG_WAVE = null;
function meanOrganChord(t, notes, len, vel) {
  if (!MORG_WAVE || MORG_WAVE.ctx !== ctx) {
    /* drawbars 16' 8' 5 1/3' 4' 2 2/3' 2' 1 3/5' 1 1/3' 1' as harmonics 0.5 (made by a sub note below) 1 1.5 2 3 4 5 6 8: on a wave of
       the note itself the integer ones; the 16' and 5 1/3' come from a second wave an octave down */
    const H = [0, 1, 0.8, 0, 0.7, 0, 0.55, 0, 0.5, 0, 0, 0, 0.35, 0, 0, 0, 0.3],
      re = new Float32Array(H.length),
      im = Float32Array.from(H);
    MORG_WAVE = {
      w: ctx.createPeriodicWave(re, im),
      sub: ctx.createPeriodicWave(new Float32Array(4), Float32Array.from([0, 0.7, 0, 0.5])),
      ctx
    };
  }
  const hard = !['french', 'ny'].includes(S.world),
    drive = bus('morgDrive', () => {
      const pre = G(1),
        sh = ctx.createWaveShaper(),
        c = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) {
        const x = (i / 511.5 - 1) * 3.2;
        c[i] = Math.tanh(x) * 0.9 + 0.1 * Math.tanh(x * 3);
      }
      sh.curve = c;
      sh.oversample = '2x';
      const body = BQ('peaking', 700, 0.8, 4),
        top = BQ('lowpass', 7000, 0.6),
        post = G(0.15); /* level-matched: about 2 dB over M1 ORGAN, it is meant to bite */
      pre
        .connect(sh)
        .connect(body)
        .connect(top)
        .connect(post)
        .connect(tremBus('morgLeslie', 6.7, 0.22, 0.6));
      pre._g = pre;
      return pre;
    });
  drive.gain.setValueAtTime(hard ? 1.6 : 0.75, t);
  const growl = len > 0.6,
    lp = BQ('lowpass', growl ? 900 : 5200, 0.9),
    g = G(0),
    pk = vel * (hard ? 3.2 : 4.2),
    end = t + len + 0.12;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pk * (growl ? 0.55 : 1), t + 0.004);
  if (growl) {
    g.gain.linearRampToValueAtTime(pk, t + Math.min(len * 0.6, 1.4));
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(5200, t + Math.min(len * 0.6, 1.4));
  }
  g.gain.setTargetAtTime(0, t + len, 0.04);
  g.connect(lp).connect(drive);
  notes.forEach(m => {
    const f = mtof(m),
      o = ctx.createOscillator(),
      s = ctx.createOscillator(),
      sg = G(0.45);
    o.setPeriodicWave(MORG_WAVE.w);
    s.setPeriodicWave(MORG_WAVE.sub);
    o.frequency.value = f;
    s.frequency.value = f / 2;
    o.connect(g);
    s.connect(sg).connect(g);
    o.start(t);
    s.start(t);
    o.stop(end);
    s.stop(end);
    /* percussion: the third harmonic, a fast decay */
    const p = osc('sine', f * 3, t),
      pg = G(0);
    pg.gain.setValueAtTime(0.35, t);
    pg.gain.setTargetAtTime(0, t + 0.002, 0.09);
    p.connect(pg).connect(g);
    p.start(t);
    p.stop(t + 0.5);
  });
  /* key click */
  const n = noiseSrc(t, 0.008),
    ng = G(hard ? 0.16 : 0.08);
  n.connect(ng).connect(drive);
}
const KEYFN = {
  meanorgan: meanOrganChord,
  choir: choirChord,
  wurli: wurliChord,
  dxep: dxChord,
  clav: clavChord,
  organ: organChord,
  vibes: vibesChord,
  brass: brassChord
};

/* ---------- one-shot voices for the string presets ---------- */
/* harp string: triangle body + a quiet octave, a fast pluck and a ring that darkens as it fades, exactly in tune */
function harpNote(t, m, vel, secs) {
  const f = mtof(m),
    o1 = osc('triangle', f, t),
    o2 = osc('sine', f * 2, t),
    g2 = G(0.22),
    lp = BQ('lowpass', Math.min(11000, f * 9), 0.5),
    g = G(0);
  lp.frequency.setValueAtTime(Math.min(11000, f * 9), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2.2), t + secs * 0.5);
  o1.connect(lp);
  o2.connect(g2).connect(lp);
  lp.connect(g).connect(M.hstr);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel, t + 0.003);
  g.gain.setTargetAtTime(0, t + 0.003, secs * 0.28);
  o1.start(t);
  o2.start(t);
  o1.stop(t + secs);
  o2.stop(t + secs);
}
function pluckNote(t, m, bright, loss, secs, vel) {
  const s = ctx.createBufferSource();
  s.buffer = ks(m, bright, loss, secs);
  const g = G(vel),
    lp = BQ('lowpass', 3500, 0.6);
  s.connect(lp).connect(g).connect(M.hstr);
  s.start(t);
  s.stop(t + secs);
}
/* v1.169 three new played strings-layer sounds, like PIZZICATO and HARP. Light: a few oscillators per note, no samples */
/* SPICCATO: a short, bouncing bow stroke: two slightly detuned saws through a wooden body band, a fast scrape at the start */
/* v1.182 VOICE GUARD (Wim's grooves 12, 20, 21 overloaded): the played strings sounds count their sounding notes and skip a note
   when more than 18 already ring, and every voice is lighter than before */
let strVoices = 0;
const strVoiceOk = () => strVoices < 18;
function strVoiceTrack(o, end) {
  strVoices++;
  o.onended = () => (strVoices = Math.max(0, strVoices - 1));
  o.stop(end);
}
function spiccNote(t, m, vel, len) {
  if (!strVoiceOk()) return;
  const fr = mtof(m),
    L = Math.min(0.22, len || 0.14),
    a = osc('sawtooth', fr, t),
    lp = BQ('lowpass', Math.min(4200, fr * 4), 0.9),
    g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 1.3, t + 0.012);
  g.gain.setTargetAtTime(vel * 0.45, t + 0.02, 0.04);
  g.gain.setTargetAtTime(0, t + L, 0.03);
  a.connect(lp).connect(g).connect(M.hstr);
  a.start(t);
  strVoiceTrack(a, t + L + 0.15);
}
/* MARIMBA: a wooden bar, the fundamental and its tuned 4th partial, which dies fast; low bars ring longer */
function marimbaNote(t, m, vel) {
  if (!strVoiceOk()) return;
  const fr = mtof(m),
    dec = clamp(0.55 - (m - 60) * 0.012, 0.18, 0.7),
    a = osc('sine', fr, t),
    b = osc('sine', fr * 3.99, t),
    ga = G(0),
    gb = G(0);
  ga.gain.setValueAtTime(vel, t);
  ga.gain.setTargetAtTime(0, t + 0.004, dec * 0.4);
  gb.gain.setValueAtTime(vel * 0.35, t);
  gb.gain.setTargetAtTime(0, t + 0.002, 0.025);
  a.connect(ga).connect(M.hstr);
  b.connect(gb).connect(M.hstr);
  a.start(t);
  b.start(t);
  b.stop(t + 0.15);
  strVoiceTrack(a, t + dec * 1.6);
}
/* CELESTA: a soft little bell an octave up, clean, the music-box sparkle on top of a disco break */
function celestaNote(t, m, vel) {
  if (!strVoiceOk()) return;
  const fr = mtof(m + 12),
    a = osc('sine', fr, t),
    b = osc('sine', fr * 2, t),
    g = G(0),
    g2 = G(0.3);
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t + 0.003, 0.45);
  a.connect(g);
  b.connect(g2).connect(g);
  g.connect(M.hstr);
  a.start(t);
  b.start(t);
  b.stop(t + 1.4);
  strVoiceTrack(a, t + 1.4);
}
function bellNote(t, m, vel) {
  const fr = mtof(m),
    c = osc('sine', fr, t),
    mo = osc('sine', fr * 3.5, t),
    mg = G(0),
    g = G(0);
  mg.gain.setValueAtTime(fr * 2.5, t);
  mg.gain.setTargetAtTime(fr * 0.2, t, 0.3);
  mo.connect(mg).connect(c.frequency);
  g.gain.setValueAtTime(vel, t);
  g.gain.setTargetAtTime(0, t, 0.6);
  c.connect(g).connect(M.hstr);
  [c, mo].forEach(o => {
    o.start(t);
    o.stop(t + 2.5);
  });
}
/* orchestra hit: brass and strings on the chord, a noise burst and a timpani, all at once */
function orchHit(t, ci, lv) {
  lv = lv ?? 1;
  const notes = chordNotes(ci, 55, true),
    f = BQ('lowpass', 6000, 0.7),
    g = G(0);
  f.frequency.setValueAtTime(6000, t);
  f.frequency.setTargetAtTime(1500, t + 0.02, 0.12);
  const out = G(lv);
  out.connect(M.hstr);
  g.gain.setValueAtTime(0.09, t);
  g.gain.setTargetAtTime(0, t + 0.04, 0.14);
  f.connect(g).connect(out);
  [...notes, notes[0] + 12, notes[0] - 12].forEach(m =>
    [-9, 9].forEach(dt => {
      const o = osc('sawtooth', mtof(m), t);
      o.detune.value = dt;
      o.connect(f);
      o.start(t);
      o.stop(t + 0.8);
    })
  );
  const n = noiseSrc(t, 0.06),
    nb = BQ('bandpass', 1000, 0.8),
    ng = G(0.15);
  ng.gain.setTargetAtTime(0, t, 0.02);
  n.connect(nb).connect(ng).connect(out);
  const ti = osc('sine', mtof(notes[0] - 24), t),
    tg = G(0.3);
  tg.gain.setTargetAtTime(0, t, 0.25);
  ti.connect(tg).connect(out);
  ti.start(t);
  ti.stop(t + 1.2);
}

/* ---------- contemporary hook synths (nu-disco, French house, indie dance), played on the hook channel ---------- */
function hookAmp(t, len, a, peak, sus, rel) {
  const g = G(0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setTargetAtTime(peak * sus, t + a, 0.12);
  g.gain.setTargetAtTime(0, t + Math.max(len, a + 0.02), rel);
  g.connect(M.lead);
  return g;
}
const HOOK_SYN = {
  /* supersaw: seven detuned saws plus a sub saw, through a filter that blooms open */
  supersaw(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.6,
      lp = BQ('lowpass', f * 2, 0.7);
    lp.frequency.setValueAtTime(f * 2, t);
    lp.frequency.linearRampToValueAtTime(f * 10, t + 0.012);
    lp.frequency.setTargetAtTime(f * 4, t + 0.02, 0.3);
    lp.connect(hookAmp(t, len, 0.006, 0.11, 0.65, 0.09));
    [-26, -15, -6, 0, 7, 16, 25].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(lp);
      o.start(t);
      o.stop(end);
    });
    const s = osc('sawtooth', f / 2, t),
      sg = G(0.5);
    s.connect(sg).connect(lp);
    s.start(t);
    s.stop(end);
  },
  /* French filter: a root-fifth-octave saw stab, resonant filter snapping open */
  filter(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      lp = BQ('lowpass', f, 7);
    lp.frequency.setValueAtTime(f * 0.9, t);
    lp.frequency.exponentialRampToValueAtTime(f * 12, t + 0.06);
    lp.frequency.setTargetAtTime(f * 2.4, t + 0.07, 0.16);
    lp.connect(hookAmp(t, len, 0.004, 0.09, 0.7, 0.07));
    [m - 12, m - 5, m].forEach(n =>
      [-8, 8].forEach(c => {
        const o = osc('sawtooth', mtof(n), t);
        o.detune.value = c;
        o.connect(lp);
        o.start(t);
        o.stop(end);
      })
    );
  },
  /* PWM: a pulse wave whose width drifts, made from a saw minus a delayed copy of itself */
  pwm(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      out = hookAmp(t, len, 0.01, 0.13, 0.75, 0.1),
      lp = BQ('lowpass', f * 5, 0.9);
    lp.connect(out);
    [-6, 6].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      const d = ctx.createDelay(0.05);
      d.delayTime.value = 0.5 / f;
      const l = osc('sine', 0.8, t),
        lg = G(0.32 / f);
      l.connect(lg).connect(d.delayTime);
      const inv = G(-1);
      o.connect(lp);
      o.connect(d).connect(inv).connect(lp);
      [o, l].forEach(x => {
        x.start(t);
        x.stop(end);
      });
    });
  },
  /* FM pluck: bright two-operator pluck, cosmic-disco style */
  fmpluck(t, m, len) {
    const f = mtof(m),
      end = t + Math.max(len, 0.3) + 0.8,
      c = osc('sine', f, t),
      mo = osc('sine', f * 2, t),
      mg = G(0);
    mg.gain.setValueAtTime(f * 6, t);
    mg.gain.setTargetAtTime(f * 0.4, t + 0.001, 0.07);
    mo.connect(mg).connect(c.frequency);
    const g = G(0);
    g.gain.setValueAtTime(0.2, t);
    g.gain.setTargetAtTime(0, t + 0.002, 0.28);
    g.gain.setTargetAtTime(0, t + Math.max(len, 0.1), 0.06);
    const sub = osc('sine', f / 2, t),
      sg = G(0.3);
    sub.connect(sg).connect(g);
    c.connect(g).connect(M.lead);
    [c, mo, sub].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  },
  /* chip: a square lead crushed to 4 bits, with a late vibrato */
  chip(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.3,
      o = osc('square', f, t),
      v = osc('sine', 6, t),
      vg = G(0);
    vg.gain.setValueAtTime(0, t + 0.15);
    vg.gain.linearRampToValueAtTime(f * 0.012, t + 0.35);
    v.connect(vg).connect(o.frequency);
    if (!M.crushCurve) {
      const c = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = i / 127.5 - 1;
        c[i] = Math.round(x * 7) / 7;
      }
      M.crushCurve = c;
    }
    const sh = ctx.createWaveShaper();
    sh.curve = M.crushCurve;
    const pre = G(0.8),
      lp = BQ('lowpass', 7000, 0.7);
    o.connect(pre)
      .connect(sh)
      .connect(lp)
      .connect(hookAmp(t, len, 0.002, 0.07, 0.85, 0.04));
    [o, v].forEach(x => {
      x.start(t);
      x.stop(end);
    });
  },
  /* sync lead: a saw with a screaming resonant sweep, the hard-sync zap */
  sync(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      lp = BQ('lowpass', f * 9, 12);
    lp.frequency.setValueAtTime(f * 9, t);
    lp.frequency.setTargetAtTime(f * 2.2, t + 0.004, 0.09);
    lp.connect(hookAmp(t, len, 0.004, 0.1, 0.7, 0.08));
    [0, 9].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(lp);
      o.start(t);
      o.stop(end);
    });
  },
  /* house stab: a quartal chord (fourths) stab, the classic deep house organ hit */
  stab(t, m, len) {
    const l = Math.min(Math.max(len, 0.12), 0.32),
      end = t + l + 0.4,
      lp = BQ('lowpass', mtof(m) * 4, 1);
    lp.connect(hookAmp(t, l, 0.003, 0.075, 0.35, 0.05));
    [m - 12, m - 7, m - 2, m].forEach(n => {
      ['square', 'sawtooth'].forEach((w, i) => {
        const o = osc(w, mtof(n), t);
        o.detune.value = i ? 7 : -7;
        o.connect(lp);
        o.start(t);
        o.stop(end);
      });
    });
  }
};

/* ---------- research-based lead synths (v0.137) ---------- */
Object.assign(HOOK_SYN, {
  /* fuzz fourths: two saws a perfect fourth apart, band-passed and driven like a guitar pedal */
  fourths(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.4,
      bp = BQ('bandpass', f * 3, 0.9),
      sh = ctx.createWaveShaper();
    sh.curve = driveCurve(6);
    const pre = G(1.6),
      lp = BQ('lowpass', 4200, 0.7);
    bp.connect(pre)
      .connect(sh)
      .connect(lp)
      .connect(hookAmp(t, len, 0.004, 0.12, 0.8, 0.06));
    [
      [m, 0],
      [m + 5, -6],
      [m + 5, 6]
    ].forEach(([n, c]) => {
      const o = osc('sawtooth', mtof(n), t);
      o.detune.value = c;
      o.connect(bp);
      o.start(t);
      o.stop(end);
    });
  },
  /* vox humana: a soft brass/choir pad, detuned saws swelling through a slow filter, a little vibrato */
  voxhum(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.9,
      lp = BQ('lowpass', f * 1.5, 0.8);
    lp.frequency.setValueAtTime(f * 1.5, t);
    lp.frequency.linearRampToValueAtTime(f * 4.5, t + 0.12);
    lp.frequency.setTargetAtTime(f * 3, t + 0.15, 0.4);
    lp.connect(hookAmp(t, len, 0.06, 0.1, 0.8, 0.35));
    const v = osc('sine', 5.2, t),
      vg = G(0);
    vg.gain.setValueAtTime(0, t + 0.2);
    vg.gain.linearRampToValueAtTime(7, t + 0.6);
    v.connect(vg);
    [-14, -4, 5, 13].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      vg.connect(o.detune);
      o.connect(lp);
      o.start(t);
      o.stop(end);
    });
    v.start(t);
    v.stop(end);
  },
  /* bleep: a bright narrow pulse with a short decay, the classic disco bleep */
  bleep(t, m, len) {
    const f = mtof(m),
      l = Math.min(len, 0.35),
      end = t + l + 0.3,
      hp = BQ('highpass', f * 0.8, 0.7),
      lp = BQ('lowpass', f * 8, 1.2);
    hp.connect(lp).connect(hookAmp(t, l, 0.002, 0.09, 0.45, 0.06));
    const o = osc('square', f, t),
      o2 = osc('square', f * 2.002, t),
      g2 = G(0.25);
    o.connect(hp);
    o2.connect(g2).connect(hp);
    [o, o2].forEach(x => {
      x.start(t);
      x.stop(end);
    });
  },
  /* talk box: a saw through two vowel formants that move from 'ah' to 'oo', with a little drive */
  talk(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.4,
      out = hookAmp(t, len, 0.01, 0.15, 0.8, 0.08),
      sh = ctx.createWaveShaper();
    sh.curve = driveCurve(2.5);
    sh.connect(out);
    const fA = BQ('bandpass', 800, 6),
      fB = BQ('bandpass', 1250, 7),
      gB = G(0.7);
    fA.connect(sh);
    fB.connect(gB).connect(sh);
    fA.frequency.setValueAtTime(800, t);
    fA.frequency.linearRampToValueAtTime(380, t + Math.max(0.15, len * 0.8));
    fB.frequency.setValueAtTime(1250, t);
    fB.frequency.linearRampToValueAtTime(850, t + Math.max(0.15, len * 0.8));
    const o = osc('sawtooth', f, t),
      g = G(3);
    o.connect(g);
    g.connect(fA);
    g.connect(fB);
    o.start(t);
    o.stop(end);
  },
  /* FM harp: digital FM pluck with a long ringing decay, for arpeggios and sequences */
  harp(t, m, len) {
    const f = mtof(m),
      end = t + 1.6,
      c = osc('sine', f, t),
      mo = osc('sine', f, t),
      mg = G(0);
    mg.gain.setValueAtTime(f * 2.4, t);
    mg.gain.setTargetAtTime(f * 0.15, t + 0.001, 0.12);
    mo.connect(mg).connect(c.frequency);
    const c2 = osc('sine', f * 2, t),
      g2 = G(0.18),
      g = G(0);
    g.gain.setValueAtTime(0.17, t);
    g.gain.setTargetAtTime(0, t + 0.002, 0.45);
    c2.connect(g2).connect(g);
    c.connect(g).connect(M.lead);
    [c, mo, c2].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  }
});
/* ---------- powerful hook synths: wide, layered, with weight underneath ---------- */
function driveCurve(k) {
  const key = 'dc' + k;
  if (!M[key]) {
    const c = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = i / 511.5 - 1;
      c[i] = Math.tanh(k * x) / Math.tanh(k);
    }
    M[key] = c;
  }
  return M[key];
}
const panTo = (v, dest) => {
  if (!ctx.createStereoPanner) return dest;
  const p = ctx.createStereoPanner();
  p.pan.value = v;
  p.connect(dest);
  return p;
};
Object.assign(HOOK_SYN, {
  /* big supersaw: nine saws spread left and right, a square an octave down for weight */
  supersaw(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.7,
      lp = BQ('lowpass', f * 3, 0.6);
    lp.frequency.setValueAtTime(f * 3, t);
    lp.frequency.linearRampToValueAtTime(f * 11, t + 0.03);
    lp.frequency.setTargetAtTime(f * 7, t + 0.05, 0.4);
    const out = hookAmp(t, len, 0.01, 0.1, 0.8, 0.14);
    lp.connect(out);
    [-30, -21, -13, -6, 0, 6, 13, 21, 30].forEach((c, i) => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(panTo((i % 2 ? 1 : -1) * Math.min(0.8, Math.abs(c) / 32), lp));
      o.start(t);
      o.stop(end);
    });
    const s = osc('square', f / 2, t),
      sg = G(0.35);
    s.connect(sg).connect(lp);
    s.start(t);
    s.stop(end);
  },
  /* Reese: two saws beating against each other, a sub saw, a slowly moving filter */
  reese(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.6,
      lp = BQ('lowpass', f * 3, 1.2),
      l = osc('sine', 0.45, t),
      lg = G(700);
    l.connect(lg).connect(lp.detune);
    lp.connect(hookAmp(t, len, 0.012, 0.13, 0.85, 0.12));
    [
      [-18, -0.6],
      [18, 0.6]
    ].forEach(([c, pn]) => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(panTo(pn, lp));
      o.start(t);
      o.stop(end);
    });
    const s = osc('sawtooth', f / 2, t),
      sg = G(0.6);
    s.connect(sg).connect(lp);
    s.start(t);
    s.stop(end);
    l.start(t);
    l.stop(end);
  },
  /* rave saw: stacked saws pushed through drive, then filtered: big and hard */
  ravesaw(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.5,
      pre = G(0.9),
      sh = ctx.createWaveShaper();
    sh.curve = driveCurve(3);
    const lp = BQ('lowpass', f * 7, 0.8);
    pre
      .connect(sh)
      .connect(lp)
      .connect(hookAmp(t, len, 0.004, 0.08, 0.75, 0.08));
    [-12, 0, 12].forEach(c => {
      const o = osc('sawtooth', f, t);
      o.detune.value = c;
      o.connect(pre);
      o.start(t);
      o.stop(end);
    });
    const s = osc('square', f / 2, t),
      sg = G(0.5);
    s.connect(sg).connect(pre);
    s.start(t);
    s.stop(end);
  },
  /* FM brass: a brassy swell (FM) over a low saw, a synth horn section */
  fmbrass(t, m, len) {
    const f = mtof(m),
      end = t + len + 0.6,
      c = osc('sine', f, t),
      mo = osc('sine', f, t),
      mg = G(0);
    [c, mo].forEach(o => {
      o.frequency.setValueAtTime(f * 0.95, t);
      o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    });
    breath(t, M.lead, 0.09);
    mg.gain.setValueAtTime(f * 0.4, t);
    mg.gain.linearRampToValueAtTime(f * 1.8, t + 0.06);
    mg.gain.setTargetAtTime(f * 0.9, t + 0.08, 0.25);
    mo.connect(mg).connect(c.frequency);
    const out = hookAmp(t, len, 0.03, 0.16, 0.8, 0.1);
    c.connect(out);
    const s = osc('sawtooth', f / 2, t),
      lp = BQ('lowpass', f * 2.2, 0.7),
      sg = G(0.35);
    s.connect(lp).connect(sg).connect(out);
    [c, mo, s].forEach(o => {
      o.start(t);
      o.stop(end);
    });
  }
});

/* ---------- VINTAGE: the imperfections that make synths sound like a record ----------
   drift(): every note slightly off, slowly wandering like old oscillators (bass drifts less than the rest).
   vinyl(): crackle, surface noise and rumble under everything. Amount: S.vint (settings, 0..1). */
const vint = () => S.vint ?? 0.35;
function drift(m, t, k) {
  const v = vint() * (k ?? 1);
  if (!v || m == null) return m;
  const tt = t || 0;
  return m + v * (0.07 * Math.sin(tt * 0.57) + 0.04 * Math.sin(tt * 1.46 + 1) + (Math.random() - 0.5) * 0.06);
}
function vinylOn() {
  if (!ctx || M.vinyl) return;
  const sr = ctx.sampleRate,
    n = sr * 6,
    b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let rb = 0,
      hs = 0;
    for (let i = 0; i < n; i++) {
      rb += 0.002 * (Math.random() * 2 - 1 - rb);
      const w = Math.random() * 2 - 1;
      hs = w - hs * 0.6;
      d[i] = rb * 2.5 + hs * 0.025;
    }
    for (let k = 0; k < 70; k++) {
      const at = Math.floor(Math.random() * n),
        amp = (0.2 + Math.random() * 0.8) * (Math.random() < 0.15 ? 1 : 0.35);
      for (let j = 0; j < 40 && at + j < n; j++) d[at + j] += amp * (Math.random() * 2 - 1) * Math.exp(-j / 6);
    }
  }
  const s = ctx.createBufferSource();
  s.buffer = b;
  s.loop = true;
  const hp = BQ('highpass', 25, 0.7);
  M.vinyl = G(0);
  s.connect(hp).connect(M.vinyl).connect(M.tapeLP);
  s.start();
  vinylLevel();
}
function vinylLevel() {
  if (M.vinyl) M.vinyl.gain.setTargetAtTime(vint() * 0.09, ctx.currentTime, 0.1);
}
/* a bow scraping the string at the start of a string note */
function bowNoise(t, len, vel) {
  const n = noiseSrc(t, Math.min(len + 0.1, 3)),
    bp = BQ('bandpass', 2800, 0.7),
    g = G(0),
    v = (vel ?? 1) * 0.035;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + 0.05);
  g.gain.setTargetAtTime(v * 0.22, t + 0.06, 0.12);
  g.gain.setTargetAtTime(0, t + len, 0.08);
  n.connect(bp).connect(g).connect(M.hstr);
}

/* breath at the start of a horn note */
function breath(t, dest, vel) {
  const n = noiseSrc(t, 0.12),
    bp = BQ('bandpass', 1500, 1),
    g = G(0);
  g.gain.setValueAtTime((vel || 0.08) * 0.5, t);
  g.gain.setTargetAtTime(0, t + 0.005, 0.035);
  n.connect(bp).connect(g).connect(dest);
}
