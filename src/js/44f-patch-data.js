/* PATCH DATA (split from 45-sounds.js in the v1.821 data split): the hook patch
   table (HOOK2), the old-sound map (HOOK_MAP, HOOK_DROPPED), the preset lists
   (SOUNDS), the guitar and string rigs (GTRP, STRP), the level trims (TRIM) and
   the hook synth voices (HOOK_SYN). Pure data — the voice engine that plays it
   stays in 45-sounds.js. HOOK2 is still mutated in place at load by the polish
   passes at the top of 45-sounds.js. */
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
  dxclav: { n: 'FUNK CLAV', era: 'c', out: 0.85, br: -0.3, rg: 2.0, rc: 10 /* v1.783 fix-fm: FM register discipline (index level per octave above MIDI 60 + register ceiling), kept by ear v1.785 */, dx64: 'YlcAAFdWAAAgABUAOx9NMABfXwAAY2BZACAAAAArGGMAAF9cHDxjWgAAIAAAADsLYwQAYlcAAFdWAAAgABUAOwRHAgBfXwAAY2BZACAAAAAzB2MEAF9cHDxjWgAAIAAAAEMMYwAAAAAAADIyMjICDTIAAAALGENMQVZJTkVUICA=', L: [], cho: 0.45, pl: 0.18, lp: 2.8, fb: 'pluck' },
  dxclav3: { n: 'CLAV PHASE', era: 'c', out: 0.429 /* v1.516 level from hook-sounds render */, br: -0.04, rg: 2.4, rc: 10 /* v1.783 fix-fm, kept by ear v1.785 */, dx64: 'XQURHkwzAAAKIAAEUgRDGABjKg9jYz0AAAoAAAQ4CFsAAF9jF1RjYwAAAAAABD8MYwQAXxERQmNfAAAmYmIGOBBNBgBjJxUeY1UAAAAAAARwCF0AAFAgEkJjXwAAAAAAADwMYwAAY2JLPDIyMjIDACMeAAAgGENMQVYgICAgMyA=', L: [], cho: 0.45, pl: 0.18, lp: 2.8, fb: 'pluck' },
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
    r: 0.35,
    vib: 0.12,
    vd: 0.4,
    vr: 4.8,
    drift: 0.4,
    cho: 0.3,
    pl: 0.35 /* v1.783 fix-wash (was r .6 cho .6 pl .6), kept by ear v1.785 */,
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
  synclead: { n: 'SYNC LEAD', era: 'c', out: 0.659 /* v1.516 level from hook-sounds render */, L: [{ w: 'sync', g: 0.7 }, { w: 'sq', o: -12, pw: 0.5, g: 0.25 }], sy: 1.35, sye: 0.6 /* v1.783 fix-sync: the sweep stops at ~2x f0 (was 1.6 / 1.2), kept by ear v1.785 */,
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
  },
  /* JUNO LANE (2026-12-20, beta): Dasco's own Juno-106-style sounds on the hook voice's Juno features (mi-worklet.js
     HookVoice): pws/pwd = PWM source ('lfo' | 'env' | 'man') and depth on a pulse layer, jl = the one Juno LFO
     { r Hz, d delay s, p pitch semitones, f filter octaves }, jenv = one ADSR for filter and amp, gate = amp gate,
     hpf = the 4-step HPF (0 bass boost, 1 flat, 2, 3), chm = chorus I / II / I+II (1, 2, 3), frel = filter release.
     Stage 1+ (all optional; no shipped patch uses them yet): dco = saw, pulse and sub start in phase (one DCO),
     jl.w = 'tri' the Juno's triangle LFO (default sine), jl.t = LFO TRIG (each note starts the LFO at zero),
     fe < 0 = the inverted filter envelope (ENV polarity: the filter closes from cut). kt = KYBD (1 = octave per octave at C4).
     One DCO per voice: saw + pulse + square sub an octave down, as on the Juno. Not dealt (not in SOUNDS.lead):
     TODAY's junosnd items set them against the sounds they would replace. */
  junopoly2: {
    n: 'JUNO POLY 106',
    era: 'c',
    out: 0.6,
    L: [
      { w: 'saw', g: 0.6 },
      { w: 'sq', pws: 'lfo', pwd: 0.6, g: 0.42 },
      { w: 'sq', o: -12, pw: 0.5, g: 0.3 }
    ],
    jl: { r: 0.7 },
    cut: 2400,
    kt: 0.5,
    res: 0.15,
    drv: 0.1,
    jenv: 1,
    fe: 0.7,
    a: 0.03,
    d: 0.5,
    s: 0.65,
    r: 0.45,
    vel: 0.8,
    drift: 0.35,
    hpf: 1,
    chm: 2,
    cho: 0.85,
    pl: 0.5,
    lp: 3.2,
    fb: 'juno'
  },
  junopluck2: {
    n: 'JUNO PLUCK 106',
    era: 'c',
    out: 1.4 /* level-matched in tools/hook-params/render.mjs: the HPF thins it and it has no partner sub voice (JUNO PLUCK has one) */,
    L: [
      { w: 'sq', pws: 'env', pwd: 0.5, g: 0.8 },
      { w: 'sq', o: -12, pw: 0.5, g: 0.6 }
    ],
    cut: 760,
    kt: 0.7,
    res: 0.36,
    drv: 0.2,
    jenv: 1,
    fe: 3.6,
    a: 0.001,
    d: 0.3,
    s: 0,
    r: 0.18,
    vel: 0.8,
    drift: 0.3,
    hpf: 2,
    chm: 1,
    cho: 0.7,
    pl: 0.2,
    lp: 3.5,
    fb: 'juno'
  },
  junolead: {
    n: 'JUNO WARM LEAD',
    era: 'c',
    out: 0.58,
    L: [
      { w: 'saw', g: 0.6 },
      { w: 'sq', pws: 'man', pwd: 0.3, g: 0.4 },
      { w: 'sq', o: -12, pw: 0.5, g: 0.35 }
    ],
    jl: { r: 5.2, d: 0.45, p: 0.1 },
    cut: 520,
    kt: 0.6,
    res: 0.15,
    drv: 0.3,
    jenv: 1,
    fe: 1.2,
    a: 0.02,
    d: 0.5,
    s: 0.85,
    r: 0.25,
    gl: 0.06,
    drift: 0.7,
    hpf: 1,
    chm: 2,
    cho: 0.5,
    pl: 0.25,
    lp: 2.4,
    fb: 'saw'
  }
};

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
    .filter(([k]) => k !== 'acidline' && k !== 'synclead' && !HOOK_DROPPED[k] && !/^p[A-Z]/.test(k))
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

/* ---------- string presets: registration (organ-like to brassy), attack, ensemble, the high line, and special stabs ---------- */
/* sh = sheen: held chords on the four soft/glassy voices are doubled an octave up at this level (one saw per note is all fundamental; the string machines get their brightness the same way) */
const STRP = {
  /* v1.167 Wim: most strings too samey and safe. Each one pushed further its own way: SOFT STRINGS darker and slower, OB-X punchy and bright,
     JUNO lush and dark with a deep chorus, POLYSIX a slow swell with a fast shimmer, HIGH VIOLINS thinner and bowed, BRASS SECTION a real brass swell */
  pstr: { pk: 'pstr', a: 0.42, sh: 0.12 } /* v1.564 strings still harsh */ /* v1.526 Wim: strings alike and piercing: sheen halved */ /* v1.758 sheen .18 -> .12: the PATCH PREVIEW B side, promoted */,
  pstrhi: { pk: 'pstrhi', a: 0.2, oct: 1, sh: 0.08 },
  pbrsec: { pk: 'pbrsec', a: 0.05, sh: 0.4 },
  pbrstab: { pk: 'pbrstab', a: 0.004, sh: 0.25 } /* BRASS STAB: the seat's sound (not in the sound list: the brass card brings it) */,
  porgstab: { pk: 'porgstab', a: 0.003, sh: 0.2 } /* THE SEATS: ORGAN STAB, GUITAR LICK, SYNTH ARP (the cards bring them) */,
  pgtrlick: { pk: 'pgtrlick', a: 0.001, sh: 0.15 },
  parpsyn: { pk: 'parpsyn', a: 0.002, sh: 0.18 },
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
    triangle: 2 /* v1.785: the v1.783 fix-tri cut (6 -> 0) was a tad too silent by ear: -4 dB */,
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
    pad: 3.3 /* v1.783 fix-keys: +6 dB, the pad was buried; kept by ear v1.785 */,
    choir: -4.2 /* v1.554 CHOIR PAD 2.8 stars: sits behind, a colour not a layer */,
    strings: 0.1 /* v1.785: +5 dB (the v1.783 fix-keys +9 was too loud by ear). Was -4.9:  v1.209 the brighter STRING MACHINE (v1.205) came out 2.8 dB hotter against the Rhodes than before: matched back */,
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
    pbrstab: 4.5,
    porgstab: 4,
    pgtrlick: 4.5,
    parpsyn: 4,
    pfmstr: 3.1,
    spicc: 7 /* v1.169 measured */,
    marimba: -1,
    celesta: -1.5
  }
};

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
