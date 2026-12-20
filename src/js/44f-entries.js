/* SOUND ENTRIES (SOUND BANKS stage 1, 2026-12-20; plan docs/handoffs/sound-banks.md). One entry per sound, and
   everything about that sound lives in its entry; nothing else holds per-sound data. Keys never move: grooves,
   cards, worlds, TODAY items and tests use the key. Upgrading a sound = changing its entry.

   Entry fields:
     e        the engine that plays it (SOUND_ENGINES below): 'hook' HookVoice, 'dx' DX7 voice (both in the worklet),
              'clav' the page-side clavinet, 'hpiano' the page-side M1 house piano
     v        the patch values (format at the top of 44f-patch-data.js; n = the shown name)
     trim     level trim in dB (was TRIM.lead + LEAD_TRIM_323)
     partner  [partner patch key, semitones, level]: the contrast layer it brings (was LEAD_PARTNER)
     lay      [semitones, level]: its double when it has no partner (was LEAD_LAYER)
     oct      plays this many semitones off the written line (was LEAD_OCT)
     prof     the performance layer's profile, full / brass / line / organ (was PERF_PROF)
     nodeal   offered by hand, never dealt (was LEAD_SKIP: v1.780 Wim, cheesy or off)
     warm     the warm family (v1.429): dealt only with the cards and worlds that name it (was WARM_SND)
     cand     a candidate judged in TODAY against the sound it would replace: never offered or dealt (the TAL upgrades)

   Stage 1 holds the hook sounds (the 64 slots of the old HOOK BANK plan, the partner layers p*, the JUNO patches and
   the TAL upgrades <id>T). The v1.323-v1.763 load-time polish passes are BAKED into v (tools/sound-bank/bake.mjs, from
   the app as it loaded on beta v1.992); only the passes tied to live A/B flags stay in 45-sounds.js (the patch-cut
   fixes, the hook rule's x0.7, THICK), and they still change these same objects at load. The old tables (HOOK2,
   LEAD_PARTNER, LEAD_LAYER, LEAD_OCT, PERF_PROF, LEAD_TRIM_323) are views built from the entries at the bottom, so
   every reader keeps working. Edit the entries, never the views. Generated once; from now on edit by hand. */
const SND = {
  fmgrowl: {e:"hook",v:{n:"FM SOFT GROWL",era:"m",out:0.49,L:[{w:"fm",fr:1,fi:0.9,fie:0.5,g:0.8},{w:"sin",o:-12,g:0.3}],cut:2025.0000000000002,kt:0.5,res:0.05,drv:0.35,fe:1,fa:0.01,fd:0.5,fs:0.6,a:0.01,d:0.5,s:0.85,r:0.2,gl:0.05,vib:0.06,vd:0.4,drift:0.5,cho:0.25,pl:0.25,lp:2.6,fb:"saw",vel:0.6}},
  fmwah: {e:"hook",v:{n:"FM WAH LEAD",era:"c",out:0.367,L:[{w:"fm",fr:1,fi:0.3,fie:2.4,g:0.85}],cut:4320,kt:0.4,res:0.05,drv:0.3,fe:1.2000000000000002,fa:0.035,fd:0.22,fs:0.25,a:0.005,d:0.4,s:0.75,r:0.15,vel:0.8,vib:0.04,drift:0.4,cho:0.25,pl:0.25,lp:3,fb:"square"}},
  fmsax: {e:"hook",prof:"full",v:{n:"FM WARM SAX",era:"c",out:0.5,L:[{w:"fm",fr:1,fi:1.1,fie:0.7,g:0.85},{w:"noise",g:0.05}],cut:2430,kt:0.4,res:0.04,drv:0.25,fe:1.1,fa:0.05,fd:0.4,fs:0.7,a:0.045,d:0.4,s:0.9,r:0.15,vel:0.7,vib:0.12,vd:0.35,vr:5.2,gl:0.03,drift:0.4,cho:0.25,pl:0.3,lp:2.8,fb:"square"}},
  fmpluck: {e:"hook",trim:-1,prof:"line",v:{n:"FM FUNK PLUCK",era:"c",out:0.67,L:[{w:"fm",fr:2,fi:0.8,fie:3,g:0.8},{w:"sin",o:-12,g:0.25}],cut:4050.0000000000005,kt:0.4,res:0.05,drv:0.3,fe:0.9,fa:0.001,fd:0.15,fs:0,a:0.001,d:0.22,s:0.15,r:0.08,vel:0.8,drift:0.3,cho:0.25,pl:0.2,lp:3,fb:"pluck"}},
  warmbrass: {e:"hook",warm:1,partner:["pStr",12,0.18],prof:"brass",v:{n:"WARM BRASS",era:"m",out:0.5,L:[{w:"saw",u:3,det:10,wid:0.6,g:0.72},{w:"saw",o:-12,g:0.35}],cut:1350,kt:0.5,res:0.08,drv:0.45,fe:2.2,fa:0.12,fd:0.5,fs:0.4,a:0.06,d:0.45,s:0.74,r:0.35,vel:0.7,vib:0.05,vd:0.4,drift:0.9,cho:0.45,pl:0.3,lp:2.6,fb:"brass"}},
  velvetstab: {e:"hook",warm:1,partner:["pSub",-12,0.25],v:{n:"VELVET STAB",era:"m",out:0.55,L:[{w:"saw",u:3,det:14,wid:0.8,g:0.75},{w:"tri",o:-12,g:0.3}],cut:2800,kt:0.4,res:0.25,drv:0.6,fe:1.8,fa:0.004,fd:0.18,fs:0.25,a:0.004,d:0.22,s:0.3,r:0.25,vel:0.9,drift:0.8,cho:0.55,pl:0.35,lp:2.4,fb:"filter",vib:0.08,vd:0.4}},
  samplerpoly: {e:"hook",warm:1,partner:["pSub",-12,0.25],v:{n:"SAMPLER POLY",era:"m",out:0.5,L:[{w:"saw",u:2,det:8,wid:0.5,g:0.7},{w:"sq",pw:0.5,o:-12,g:0.3}],cut:3000,kt:0.5,res:0.25,drv:0.65,fe:1.5,fa:0.01,fd:0.3,fs:0.35,a:0.005,d:0.35,s:0.4,r:0.35,drift:0.6,cho:0.5,pl:0.45,lp:2.4,bits:12,srd:2,fb:"filter",vel:0.85,vib:0.08,vd:0.4}},
  fatsoft: {e:"hook",warm:1,prof:"full",v:{n:"FAT SOFT LEAD",era:"m",out:0.6,L:[{w:"saw",g:0.7},{w:"sin",o:-12,g:0.45}],cut:702,kt:0.6,res:0.15,drv:0.5,fe:1.6,fa:0.03,fd:0.5,fs:0.4,a:0.02,d:0.5,s:0.85,r:0.25,gl:0.06,vib:0.08,vd:0.45,vr:5,drift:0.7,cho:0.3,pl:0.25,lp:2.4,fb:"saw",vel:0.6}},
  ridestab: {e:"hook",warm:1,partner:["pSub",-12,0.25],v:{n:"RIDE STAB",era:"m",out:0.55,L:[{w:"saw",u:3,det:12,wid:0.7,g:0.75},{w:"saw",o:-12,g:0.3}],cut:1600,kt:0.4,res:0.4,drv:0.65,fe:2.2,fa:0.004,fd:0.12,fs:0.2,a:0.003,d:0.14,s:0.15,r:0.12,ride:1.8,drift:0.8,cho:0.1,pl:0.1,lp:3,fb:"filter",vel:1,vib:0.08,vd:0.4}},
  dxclav: {e:"clav",trim:-2,lay:[-12,0.3],prof:"line",v:{n:"FUNK CLAV",era:"c",out:0.85,br:-0.3,rg:2,rc:10,dx64:"YlcAAFdWAAAgABUAOx9NMABfXwAAY2BZACAAAAArGGMAAF9cHDxjWgAAIAAAADsLYwQAYlcAAFdWAAAgABUAOwRHAgBfXwAAY2BZACAAAAAzB2MEAF9cHDxjWgAAIAAAAEMMYwAAAAAAADIyMjICDTIAAAALGENMQVZJTkVUICA=",L:[],cho:0.45,pl:0.18,lp:1.9599999999999997,fb:"pluck"}},
  dxclav3: {e:"clav",trim:-2,partner:["pSub",-12,0.28],lay:[-12,0.3],prof:"line",v:{n:"CLAV PHASE",era:"c",out:0.429,br:-0.04,rg:2.4,rc:10,dx64:"XQURHkwzAAAKIAAEUgRDGABjKg9jYz0AAAoAAAQ4CFsAAF9jF1RjYwAAAAAABD8MYwQAXxERQmNfAAAmYmIGOBBNBgBjJxUeY1UAAAAAAARwCF0AAFAgEkJjXwAAAAAAADwMYwAAY2JLPDIyMjIDACMeAAAgGENMQVYgICAgMyA=",L:[],cho:0.45,pl:0.18,lp:1.4699999999999998,fb:"pluck"}},
  dxbrass: {e:"dx",partner:["pStr",12,0.2],lay:[-12,0.32],prof:"brass",v:{n:"FM BRASS",era:"c",out:0.45,dx64:"MWMcRGJiWwAnNjIFPAhSAgBNJClHY2JiACcAAA9ACGICAE0kKUdjYmIAJwAADzgIYwIATUxSR2NiYgAnAAAPKAhjAgA+Mx1HUl9gABsABwdwAFYAAEhMY0djWGAAJwAOD3AAYgAAVF9fPDIyMjIVDyUABQA4GEJSQVNTICAgMSA=",L:[],cho:0.28,pl:0.2,lp:3.5,fb:"brass"}},
  dxtrumpet: {e:"dx",trim:-3,partner:["pStr",0,0.22],lay:[-12,0.28],prof:"full",v:{n:"FM TRUMPET",era:"c",out:1.043,dx64:"KjgURmMAAAAAAAAAPwxjDhUwDBYyYz09AAAAAAA1ADIMBEJMFjJjPT0APwAAAD0QSgIAKQwWMmM9PQAAAAAAPQRPAgBjDBYyVQAAAEQAYAQ6HDIEBUYYEzdjVlYAAAAAADoQYwIAVkNfPDQyMjIRDyItBQAgGEJSIFRSVU1QRVQ=",L:[],cho:0.2,pl:0.25,lp:2.4499999999999997,fb:"brass"}},
  dxstrings: {e:"dx",partner:["pBell",12,0.12],lay:[12,0.22],oct:-12,prof:"full",v:{n:"FM STRINGS",era:"c",out:0.75,dx64:"SEwKIGNcAAAAAAAAOABGEABMSQocY1wAAAAAAAA4AEIEADFKCiBiYiQAYgAAADgATAQAMw8KL2NcAAAAAAAAaABcBABRDQcZY1wcAAAAAAAIAEoEADA4Ci9iYiQAYgAAADgAXAQAVF9fPDIyMjIBDx5RCAAoDFNUUklOR1MgMiA=",L:[],cho:0.3,pl:0.3,lp:5.5,fb:"saw"}},
  dxfullstr: {e:"dx",partner:["pBell",12,0.12],lay:[12,0.2],oct:-12,prof:"full",v:{n:"FM FULL STRINGS",era:"c",out:0.291,dx64:"LhkZJGNgYAAuADIAOABDCgAuGRkpY2BgAAAAAAA4AEMAAC4ZGSNjYGAAAAAAADgATgIALhkZK2NgYAAAAAAAcgBjKSBiAAAAY2NjAAAAAQAHAEsEACkqRyJjY2MAAAAAAHMAYwQAY2NjYzIyMjIBDyMAAAAgDEZVTEwgU1RSSU4=",L:[],cho:0.3,pl:0.3,lp:5.5,fb:"saw"}},
  dxhammond: {e:"dx",partner:["pSub",-12,0.28],lay:[-12,0.35],prof:"organ",v:{n:"FM DRAWBAR",era:"m",out:0.383,dx64:"YC0AY2MAAAAmUSIDOABjDABjVWNjYwAAABtTAAAYAFgMAGFjYmNjY2MAMABQAQgAKgg0YWNiY2NjYwAsVSsDAABDBgBhY2JjY2NjADdjOgM4AFkCAWFjYmNjY2MAAAAAADgAYwIAY2NjYzIyMjIdCCMAAAABDCpIYW1tb25kIDE=",L:[],cho:0.28,pl:0.1,lp:3.5,fb:"square"}},
  dxepiano: {e:"dx",partner:["pSub",-12,0.3],prof:"line",v:{n:"FM E.PIANO",era:"m",out:0.5,dx64:"Xx0UMmNfAAApABMAcxhPAgBfFBQyY18AAAAAAAADAGMCAF8dFDJjXwAAAAAAADsYWQIAXxQUMmNfAAAAAAAAOwhjAgBfMiNOY0sAAAAAAAA7HDocAGAZGUNjSwAAAAAAAFMIYwIAXkNfPDIyMjIEBiIhAAA4GEUuUElBTk8gMSA=",L:[],cho:0.3,pl:0.2,lp:2.2,fb:"rhodes"}},
  solinalead: {e:"hook",trim:0.7,partner:["pBell",12,0.1],lay:[-12,0.3],prof:"full",v:{n:"STRING MACHINE",era:"c",out:0.42,L:[{w:"saw",g:0.6,u:2,det:7,wid:0.9},{w:"saw",o:12,g:0.42,u:2,det:9,wid:0.9}],cut:4860,kt:0.3,res:0,a:0.05,d:0.4,s:0.9,r:0.35,vib:0.12,vd:0.3,vr:5.6,drift:0.3,cho:0.95,pl:0.3,lp:3.5,fb:"saw",vel:0.6,fe:0.4}},
  flute: {e:"hook",trim:2,partner:["pStr",0,0.15],lay:[-12,0.22],prof:"full",v:{n:"FLUTE",era:"c",out:0.3045,L:[{w:"sin",g:0.88},{w:"noise",g:0.17}],cut:10530.000000000002,kt:0.3,res:0,a:0.07,d:0.3,s:0.6,r:0.18,vib:0.12,vd:0.35,vr:5.2,gl:0.04,drift:0.3,cho:0.25,pl:0.22,lp:3,fb:"sine",vel:0.6,fe:0.4}},
  minilead: {e:"hook",nodeal:1,partner:["pWide",0,0.28],lay:[-12,0.3],v:{n:"MINI LEAD",era:"c",out:0.552,L:[{w:"saw",u:2,det:10.4,wid:0.2,g:0.8},{w:"sq",o:-12,g:0.5},{w:"sin",o:-12,g:0.22}],cut:947.7,kt:0.6,res:0.375,drv:0.43999999999999995,fe:2.9,fa:0.003,fd:0.35,fs:0.3,a:0.005,d:0.4,s:0.85,r:0.12,vel:0.8,vib:0.12,vd:0.3,gl:0.06,drift:0.5,cho:0.25,pl:0.15,lp:3,fb:"moog"}},
  p5brass: {e:"hook",partner:["pStr",12,0.22],lay:[-12,0.3],prof:"brass",v:{n:"PROPHET BRASS",era:"c",out:0.414,L:[{w:"saw",u:2,det:9.1,wid:0.5,g:0.85},{w:"sq",pw:0.35,g:0.17},{w:"sin",o:-12,g:0.22}],cut:1750,kt:0.5,res:0.04,drv:0.4,fe:2.8,fa:0.06,fd:0.38,fs:0.28,a:0.04,d:0.38,s:0.7,r:0.2,vel:1,vib:0.06,drift:0.5,cho:0.25,pl:0.25,lp:3.5,fb:"brass"}},
  obbrass: {e:"hook",partner:["pStr",12,0.2],lay:[-12,0.3],prof:"brass",v:{n:"OB BRASS",era:"c",out:0.433,L:[{w:"saw",u:3,det:12,wid:0.6,g:0.8},{w:"saw",o:-12,g:0.27}],cut:1650,kt:0.5,res:0.05,drv:0.38,fe:2.8,fa:0.05,fd:0.38,fs:0.34,a:0.03,d:0.35,s:0.72,r:0.25,vel:0.9,vib:0.05,drift:0.6,cho:0.35,pl:0.25,lp:3.5,fb:"brass"}},
  junopluck: {e:"hook",trim:-1.5,partner:["pSub",-12,0.35],lay:[12,0.22],v:{n:"JUNO PLUCK",era:"c",out:0.799,L:[{w:"sq",pw:0.22,pwm:0.15,g:0.8},{w:"sq",o:-12,g:0.45}],cut:1026,kt:0.7,res:0.1,drv:0.3,fe:4,fa:0.001,fd:0.2,fs:0,a:0.001,d:0.35,s:0,r:0.18,vel:0.8,drift:0.3,cho:0.35,pl:0.2,lp:3.5,fb:"juno"}},
  italosq: {e:"hook",trim:4.3,partner:["pWide",0,0.25],lay:[-12,0.16],v:{n:"ITALO SQUARE",era:"c",out:0.42,L:[{w:"sq",u:2,det:6,wid:0.55,pw:0.42,pwm:0.08,g:0.6},{w:"saw",u:2,det:7,wid:0.7,g:0.32},{w:"sq",o:-12,pw:0.5,g:0.42}],cut:1687.5,kt:0.55,res:0.2,drv:0.55,fe:2.4,fa:0.004,fd:0.28,fs:0.3,a:0.004,d:0.45,s:0.75,r:0.2,vel:0.7,vib:0.07,vd:0.35,drift:0.45,cho:0.3,pl:0.35,lp:3,fb:"square"}},
  moroder: {e:"hook",trim:4.9,partner:["pSub",-12,0.3],v:{n:"MORODER SEQ",era:"c",out:1.371,L:[{w:"saw",g:0.85},{w:"sq",o:-12,g:0.35}],cut:607.5,kt:0.8,res:0.55,drv:0.3,fe:3.9,fa:0.001,fd:0.15,fs:0.05,a:0.001,d:0.18,s:0.15,r:0.08,vel:1,drift:0.3,cho:0.15,pl:0.15,lp:3.5,fb:"pluck"}},
  dxbell: {e:"hook",trim:-7.5,partner:["pSub",-12,0.35],v:{n:"DX BELL",era:"c",out:1.007,L:[{w:"fm",fr:1,fi:1.1,fie:2.2,g:0.62},{w:"fm",o:12,fr:4,fi:0.7,fie:3,g:0.26}],cut:8775,kt:0.3,res:0,fd:0.6,a:0.001,d:1.3,s:0,r:0.55,vel:0.45,drift:0.3,cho:0.25,pl:0.4,lp:4,fb:"fmbell",fe:0.4}},
  talkbox: {e:"hook",trim:4.7,partner:["pWide",0,0.22],lay:[-12,0.28],prof:"full",v:{n:"TALK BOX",era:"c",out:0.065,L:[{w:"saw",g:0.8},{w:"sq",pw:0.3,g:0.4}],vow:["u","a"],cut:10125,kt:0.2,drv:0.6,fe:1.4,fa:0.05,fd:0.35,fs:0.4,a:0.01,d:0.3,s:0.85,r:0.1,vib:0.1,vd:0.3,gl:0.05,drift:0.3,cho:0.25,pl:0.15,lp:3,fb:"talk",vel:0.6}},
  polystab: {e:"hook",partner:["pWide",0,0.3],lay:[-12,0.3],v:{n:"POLY STAB",era:"c",out:1.504,L:[{w:"saw",u:2,det:13,wid:0.7,g:0.75},{w:"sq",o:12,pw:0.4,g:0.25},{w:"sin",o:-12,g:0.22}],cut:1080,kt:0.5,res:0.2,drv:0.44999999999999996,fe:3.4,fa:0.001,fd:0.16,fs:0.05,a:0.001,d:0.22,s:0,r:0.08,vel:0.9,drift:0.6,cho:0.15,pl:0.15,lp:3.5,fb:"stab"}},
  frenchfilter: {e:"hook",trim:-2.3,partner:["pWide",0,0.25],lay:[-12,0.32],prof:"line",v:{n:"FRENCH FILTER",era:"m",out:0.789,L:[{w:"saw",u:3,det:14,wid:0.5,g:0.75},{w:"saw",o:-12,g:0.35}],cut:1092,kt:0.5,res:0.4875,drv:0.52,fe:2.7,fa:0.002,fd:0.45,fs:0.3,a:0.006,d:0.4,s:0.4,r:0.3,vel:0.95,drift:0.4,cho:0.35,pl:0.4,lp:3.5,fb:"filter",vib:0.08,vd:0.4}},
  supersaw: {e:"hook",partner:["pSub",-12,0.3],lay:[-12,0.3],prof:"line",v:{n:"BIG SUPERSAW",era:"m",out:0.656,L:[{w:"saw",u:3,det:14,wid:0.9,g:0.6},{w:"saw",o:12,u:3,det:18,wid:1,g:0.25}],cut:2200,kt:0.3,res:0.2,drv:0.6,fe:1.2,fd:0.4,fs:0.45,a:0.02,d:0.45,s:0.6,r:0.4,vel:0.7,drift:0.4,cho:0.65,pl:0.5,lp:3,fb:"supersaw",vib:0.08,vd:0.4,fa:0.006}},
  nupluck: {e:"hook",trim:1.8,partner:["pSub",-12,0.35],lay:[12,0.2],prof:"line",v:{n:"NU PLUCK",era:"m",out:1.294,L:[{w:"saw",u:2,det:9,wid:0.6,g:0.7},{w:"sin",o:12,g:0.35}],cut:1560,kt:0.7,res:0.4125,drv:0.36,fe:2.3,fa:0.001,fd:0.16,fs:0.15,a:0.003,d:0.2,s:0.1,r:0.15,vel:1,drift:0.3,cho:0.08,pl:0.12,lp:3.5,fb:"pluck"}},
  pluckbell: {e:"hook",partner:["pSub",-12,0.3],lay:[12,0.18],v:{n:"PLUCK + BELL",era:"m",out:1.295,L:[{w:"saw",u:2,det:6,wid:0.3,g:0.6},{w:"sq",o:-12,pw:0.4,g:0.2},{w:"fm",o:12,fr:4,fi:1.4,fie:1.5,g:0.35}],cut:1113.75,kt:0.6,res:0.13999999999999999,fe:3.1999999999999997,fd:0.25,fs:0.1,a:0.001,d:0.6,s:0.15,r:0.3,vel:0.7,drift:0.3,cho:0.35,pl:0.45,lp:3.5,fb:"fmpluck"}},
  voxsynth: {e:"hook",partner:["pStr",0,0.2],lay:[-12,0.3],prof:"full",v:{n:"VOX SYNTH",era:"m",out:0.098,L:[{w:"saw",u:3,det:9,wid:0.6,g:0.7},{w:"saw",o:-12,g:0.35},{w:"sq",o:12,pw:0.4,g:0.15}],vow:["o","e"],cut:12150.000000000002,kt:0.2,drv:0.4,fe:1.2000000000000002,fa:0.08,fd:0.5,fs:0.5,a:0.03,d:0.4,s:0.85,r:0.2,vib:0.12,vd:0.35,gl:0.06,drift:0.3,cho:0.4,pl:0.35,lp:3,fb:"voxhum",vel:0.6}},
  acidline: {e:"hook",v:{n:"ACID LINE",era:"m",out:0.5,L:[{w:"saw",g:0.8},{w:"sq",g:0.3}],cut:567,kt:0.7,res:0.5,drv:0.4,fe:2.8,fa:0.001,fd:0.2,fs:0.1,a:0.001,d:0.25,s:0.6,r:0.06,vel:0.7,gl:0.07,drift:0.3,cho:0.25,pl:0.1,lp:4,fb:"saw",vib:0.08,vd:0.4}},
  widestab: {e:"hook",nodeal:1,trim:-4.2,partner:["pSub",-12,0.3],lay:[-12,0.3],v:{n:"WIDE STAB",era:"m",out:2.526,L:[{w:"saw",u:3,det:23.400000000000002,wid:0.8,g:0.7},{w:"saw",o:12,u:2,det:12,wid:1,g:0.3},{w:"sin",o:-12,g:0.22}],cut:2496,kt:0.4,res:0.225,drv:0.52,fe:1.7,fa:0.001,fd:0.25,fs:0.3,a:0.004,d:0.35,s:0.35,r:0.5,vel:0.95,drift:0.4,cho:0.6,pl:0.7,lp:3.5,fb:"stab"}},
  lofisq: {e:"hook",partner:["pWide",0,0.25],lay:[-12,0.3],v:{n:"LO-FI SQUARE",era:"m",out:0.373,L:[{w:"sq",pw:0.35,g:0.65},{w:"tri",o:-12,g:0.4}],cut:1755.0000000000002,kt:0.4,res:0.1,drv:0.5,fe:1,fd:0.3,fs:0.5,a:0.005,d:0.3,s:0.8,r:0.15,vib:0.08,vd:0.2,vr:4.5,gl:0.04,drift:1,cho:0.5,pl:0.2,lp:2.5,fb:"square",vel:0.6}},
  glasskeys: {e:"hook",trim:-2.3,partner:["pSub",-12,0.3],prof:"line",v:{n:"GLASS KEYS",era:"m",out:0.62,L:[{w:"fm",fr:1,fi:1.2,fie:1.8,g:0.7},{w:"fm",o:12,fr:14,fi:0.5,fie:2,g:0.18}],cut:5200,kt:0.2,fd:0.4,a:0.003,d:0.6,s:0.25,r:0.5,vel:0.8,drift:0.3,cho:0.4,pl:0.5,lp:3.5,fb:"rhodes",fe:1,drv:0.25,fs:0.3,res:0.1}},
  sublead: {e:"hook",trim:-4.9,partner:["pWide",12,0.18],lay:[-12,0.25],v:{n:"SAW + SUB",era:"m",out:0.695,L:[{w:"saw",u:2,det:6,wid:0.3,g:0.7},{w:"sin",o:-12,g:0.275}],cut:2160,kt:0.5,res:0.05,drv:0.4,fe:1.6,fd:0.3,fs:0.5,a:0.003,d:0.3,s:0.85,r:0.1,vib:0.06,gl:0.05,drift:0.3,cho:0.35,pl:0.15,lp:3,fb:"saw",vel:0.6}},
  spacelead: {e:"hook",trim:-3.5,partner:["pBell",12,0.1],lay:[-12,0.28],v:{n:"SPACE LEAD",era:"m",out:0.703,L:[{w:"saw",u:3,det:12,wid:0.9,g:0.55},{w:"saw",o:-12,g:0.3},{w:"sq",o:12,pw:0.3,pwm:0.15,g:0.2}],cut:1518.7500000000002,kt:0.5,res:0.24499999999999997,drv:0.25,fe:1.7999999999999998,fa:0.04,fd:0.5,fs:0.5,a:0.02,d:0.6,s:0.85,r:0.35,vib:0.12,vd:0.4,vr:4.8,drift:0.4,cho:0.3,pl:0.35,lp:3,fb:"juno",vel:0.6}},
  housepiano: {e:"hpiano",trim:1.5,v:{n:"HOUSE PIANO",era:"c",out:0.746,L:[{w:"fm",fr:1,fi:2.2,fie:2.5,u:2,det:5,wid:0.5,g:0.65},{w:"fm",o:12,fr:3,fi:0.9,fie:2.5,g:0.3}],cut:9000,kt:0.2,fa:0.001,fd:0.22,fs:0,a:0.001,d:1,s:0,r:0.2,ev:1,hol:0.9,drift:0.2,cho:0.35,pl:0.3,lp:4,fb:"piano"}},
  garageorgan: {e:"hook",partner:["pClick",0,0.2],lay:[-12,0.3],prof:"organ",v:{n:"GARAGE ORGAN",era:"m",out:0.57,L:[{w:"fm",fr:2,fi:0.5,g:0.75},{w:"sin",o:19,g:0.26},{w:"sin",o:24,g:0.24},{w:"sin",o:28,g:0.12},{w:"sin",o:31,g:0.12},{w:"sin",o:36,g:0.12}],cut:1800,kt:0.2,res:0.35,fe:1.6,fa:0.001,fd:0.25,fs:0.35,a:0.004,d:0.3,s:0.45,r:0.2,vel:0.95,drift:0.3,cho:0.3,pl:0.35,lp:3.5,fb:"square"}},
  lofistab: {e:"hook",partner:["pSub",-12,0.3],v:{n:"LO-FI STAB",era:"m",out:0.743,L:[{w:"saw",u:2,det:16,wid:0.5,g:0.65},{w:"saw",o:7,g:0.42}],cut:756.0000000000001,kt:0.4,res:0.3,drv:0.6,fe:2.2,fa:0.002,fd:0.22,fs:0.15,a:0.002,d:0.35,s:0.5,r:0.18,vel:0.6,drift:1,cho:0.5,pl:0.3,lp:2.5,fb:"filter",vib:0.08,vd:0.4}},
  tapekeys: {e:"hook",trim:-5,partner:["pSub",-12,0.28],v:{n:"TAPE KEYS",era:"m",out:0.53,L:[{w:"tri",g:0.75},{w:"fm",o:12,fr:1,fi:0.8,fie:1.5,g:0.25}],cut:2430,kt:0.4,res:0.05,fe:1.2000000000000002,fd:0.5,fs:0.3,a:0.006,d:0.8,s:0.4,r:0.35,vel:0.4,vib:0.16,vd:0,vr:0.9,drift:1,cho:0.5,pl:0.3,lp:2.5,fb:"rhodes"}},
  kalimba: {e:"hook",trim:-4.5,partner:["pSub",-12,0.3],v:{n:"KALIMBA",era:"m",out:0.72,L:[{w:"sin",g:0.8},{w:"tri",o:-12,g:0.35},{w:"fm",o:12,fr:3,fi:1.4,fie:3,g:0.3}],cut:9000,kt:0.2,drv:0.15,fd:0.15,a:0.001,d:0.55,s:0.06,r:0.25,vel:0.5,drift:0.3,cho:0.25,pl:0.35,lp:3.5,fb:"pluck",fe:0.4}},
  odyssey: {e:"hook",partner:["pWide",0,0.28],prof:"line",v:{n:"ODYSSEY LEAD",era:"c",out:0.581,L:[{w:"saw",u:2,det:6,wid:0.15,g:0.7},{w:"sq",o:-12,pw:0.35,g:0.24}],cut:1404,kt:0.6,res:0.3375,drv:0.4,fe:1.3,fa:0.004,fd:0.35,fs:0.4,a:0.01,d:0.4,s:0.55,r:0.3,vel:0.9,vib:0.22,vd:0.3,vr:5.6,gl:0.12,drift:0.5,cho:0.25,pl:0.3,lp:3.2,fb:"moog"}},
  junopoly: {e:"hook",trim:-1,partner:["pSub",-12,0.2],v:{n:"JUNO POLY",era:"c",out:0.661,L:[{w:"saw",g:0.7},{w:"sq",o:-12,pw:0.45,pwm:0.12,g:0.3}],cut:2400,kt:0.5,res:0.15,drv:0.35,fe:0.7,fa:0.002,fd:0.5,fs:0.55,a:0.03,d:0.5,s:0.65,r:0.45,vel:0.8,drift:0.5,cho:0.85,pl:0.5,lp:3.2,fb:"juno"}},
  hornens: {e:"hook",partner:["pStr",12,0.22],prof:"brass",v:{n:"HORN ENSEMBLE",era:"c",out:0.5,L:[{w:"saw",u:2,det:7,wid:0.35,g:0.7},{w:"saw",o:-12,g:0.26}],cut:1500,kt:0.6,res:0.18,drv:0.3,fe:2.6,fa:0.03,fd:0.35,fs:0.38,a:0.025,d:0.3,s:0.72,r:0.22,vel:0.8,vib:0.07,vd:0.45,vr:5.2,drift:0.6,cho:0.3,pl:0.25,lp:3.5,fb:"brass"}},
  m1organ: {e:"hook",partner:["pClick",12,0.18],v:{n:"HOUSE ORGAN",era:"m",out:0.6,L:[{w:"sin",g:0.7},{w:"sin",o:12,g:0.5},{w:"sin",o:19,g:0.32},{w:"sin",o:24,g:0.3},{w:"sin",o:28,g:0.18},{w:"sin",o:31,g:0.16},{w:"sin",o:36,g:0.12}],cut:2600,kt:0.2,drv:0.53,fe:1,fa:0.001,fd:0.2,fs:0.4,a:0.004,d:0.25,s:0.5,r:0.2,vel:0.9,drift:0.3,cho:0.45,pl:0.3,lp:3.5,fb:"square",res:0.2}},
  pStr: {e:"hook",v:{n:"partner: string tail",out:0.4,L:[{w:"saw",u:2,det:8,wid:1,g:0.7}],cut:2200,kt:0.4,a:0.22,d:0.5,s:0.9,r:0.6,drift:0.3,cho:0,pl:0,lp:3,fb:"saw"}},
  silkpoly: {e:"hook",partner:["pBell",12,0.1],v:{n:"SILK POLY",era:"m",out:0.568,L:[{w:"saw",u:2,det:5,wid:0.6,g:0.65},{w:"tri",o:12,g:0.3}],cut:3400,kt:0.5,res:0.1,drv:0.4,fe:0.5,fa:0.03,fd:0.7,fs:0.6,a:0.04,d:0.7,s:0.7,r:0.35,vel:0.5,drift:0.35,cho:0.35,pl:0.35,lp:4.5,fb:"juno",vib:0.08,vd:0.4}},
  glowkeys: {e:"hook",partner:["pSub",-12,0.22],prof:"full",v:{n:"GLOW KEYS",era:"m",out:0.435,L:[{w:"fm",fr:1,fi:0.45,fie:1.2,g:0.7},{w:"sin",o:12,g:0.25}],cut:5400,kt:0.3,drv:0.1,fe:0.9,fd:0.3,fs:0.4,a:0.003,d:0.9,s:0.2,r:0.45,vel:0.6,drift:0.3,cho:0.5,pl:0.45,lp:4.5,fb:"rhodes"}},
  breathlead: {e:"hook",partner:["pStr",0,0.18],prof:"full",v:{n:"BREATH LEAD",era:"c",out:0.5955,L:[{w:"tri",u:2,det:4,wid:0.4,g:0.7},{w:"sin",o:12,g:0.3}],cut:4050.0000000000005,kt:0.4,res:0.05,drv:0.2,fe:1,fa:0.06,fd:0.5,fs:0.7,a:0.04,d:0.5,s:0.8,r:0.3,vel:0.6,vib:0.1,vd:0.3,vr:5,gl:0.04,drift:0.4,cho:0.4,pl:0.5,lp:4.5,fb:"sine"}},
  softhorns: {e:"hook",partner:["pStr",12,0.2],v:{n:"SOFT HORNS",era:"c",out:0.5,L:[{w:"saw",u:2,det:6,wid:0.5,g:0.65},{w:"tri",o:-12,g:0.25}],cut:1750,kt:0.7,res:0.2,drv:0.38,fe:2,fa:0.06,fd:0.35,fs:0.38,a:0.05,d:0.35,s:0.66,r:0.35,vel:0.9,vib:0.1,vd:0.35,drift:0.45,cho:0.35,pl:0.45,lp:3.8,fb:"brass"}},
  synclead: {e:"hook",nodeal:1,partner:["pWide",0,0.22],v:{n:"SYNC LEAD",era:"c",out:0.659,L:[{w:"sync",g:0.7},{w:"sq",o:-12,pw:0.5,g:0.25}],sy:1.35,sye:0.6,cut:2028,kt:0.4,res:0.375,drv:0.48,fe:2.1,fa:0.002,fd:0.3,fs:0.35,a:0.005,d:0.35,s:0.5,r:0.25,vel:0.9,vib:0.08,vd:0.4,gl:0.03,drift:0.3,cho:0.15,pl:0.2,lp:3.5,fb:"sync"}},
  steelpan: {e:"hook",trim:-4,partner:["pSub",-12,0.2],v:{n:"STEEL DRUM",era:"c",out:0.82,L:[{w:"fm",fr:3.03,fi:0.9,fie:1.8,g:0.7},{w:"sin",o:12,g:0.22}],cut:4200,kt:0.2,drv:0.35,fe:0.8,fd:0.5,fs:0.3,a:0.003,d:0.7,s:0.15,r:0.35,vel:0.85,drift:0.3,cho:0.18,pl:0.3,lp:4,fb:"pluck",res:0.15}},
  whistle: {e:"hook",v:{n:"DISCO WHISTLE",era:"c",out:0.19,L:[{w:"sin",o:12,g:0.8},{w:"tri",o:24,g:0.08},{w:"noise",g:0.06}],cut:9000,kt:0.1,a:0.015,d:0.3,s:0.65,r:0.12,vel:0.4,vib:0.22,vd:0.15,vr:6.2,gl:0.08,drift:0.3,cho:0.25,pl:0.45,lp:5,fb:"sine",fe:0.4}},
  quack: {e:"hook",partner:["pSub",-12,0.25],v:{n:"WAH QUACK",era:"c",out:0.5,L:[{w:"sq",pw:0.3,g:0.65},{w:"saw",o:-12,g:0.3}],cut:675,kt:0.5,res:0.68,drv:0.4,fe:3.6,fa:0.025,fd:0.16,fs:0.15,a:0.002,d:0.3,s:0.4,r:0.1,vel:0.9,drift:0.3,cho:0.25,pl:0.2,lp:2.4499999999999997,fb:"square"}},
  pSub: {e:"hook",v:{n:"partner: sine body",out:0.55,L:[{w:"sin",g:1}],cut:6000,a:0.004,d:0.5,s:0.55,r:0.2,drift:0.1,cho:0,pl:0,lp:3,fb:"sine"}},
  pWide: {e:"hook",v:{n:"partner: wide saws",out:0.42,L:[{w:"saw",u:2,det:7,wid:1,g:0.7}],cut:1300,kt:0.5,fe:0.8,fa:0.15,fd:0.5,fs:0.6,a:0.03,d:0.4,s:0.8,r:0.35,drift:0.4,cho:0,pl:0,lp:3,fb:"saw"}},
  pBell: {e:"hook",v:{n:"partner: bell air",out:0.35,L:[{w:"fm",fr:3.5,fi:1.1,fie:1.2,g:1}],cut:9000,fe:0,a:0.001,d:0.6,s:0,r:0.4,drift:0.15,cho:0,pl:0,lp:3,fb:"bell"}},
  pClick: {e:"hook",v:{n:"partner: pluck front",out:0.4,L:[{w:"saw",g:0.8}],cut:1800,kt:0.6,fe:2,fa:0.001,fd:0.07,fs:0,a:0.001,d:0.12,s:0,r:0.08,cho:0,pl:0,lp:3,fb:"pluck"}},
  junopoly2: {e:"hook",trim:-1,v:{n:"JUNO POLY 106",era:"c",out:0.6,L:[{w:"saw",g:0.6},{w:"sq",pws:"lfo",pwd:0.6,g:0.42},{w:"sq",o:-12,pw:0.5,g:0.3}],jl:{r:0.7},cut:3240,kt:0.5,res:0.15,drv:0.1,jenv:1,fe:1.1,a:0.03,d:0.5,s:0.65,r:0.45,vel:0.8,drift:0.35,hpf:1,chm:2,cho:0.85,pl:0.5,lp:3.2,fb:"juno",vib:0.08,vd:0.4}},
  junopluck2: {e:"hook",v:{n:"JUNO PLUCK 106",era:"c",out:1.4,L:[{w:"sq",pws:"env",pwd:0.5,g:0.8},{w:"sq",o:-12,pw:0.5,g:0.6}],cut:1026,kt:0.7,res:0.36,drv:0.2,jenv:1,fe:4,a:0.001,d:0.3,s:0,r:0.18,vel:0.8,drift:0.3,hpf:2,chm:1,cho:0.7,pl:0.2,lp:3.5,fb:"juno"}},
  junolead: {e:"hook",v:{n:"JUNO WARM LEAD",era:"c",out:0.58,L:[{w:"saw",g:0.6},{w:"sq",pws:"man",pwd:0.3,g:0.4},{w:"sq",o:-12,pw:0.5,g:0.35}],jl:{r:5.2,d:0.45,p:0.1},cut:702,kt:0.6,res:0.15,drv:0.3,jenv:1,fe:1.6,a:0.02,d:0.5,s:0.85,r:0.25,gl:0.06,drift:0.7,hpf:1,chm:2,cho:0.5,pl:0.25,lp:2.4,fb:"saw",vel:0.6,vib:0.08,vd:0.4}},
  junopolyT: {e:"hook",cand:1,trim:-1,v:{n:"JUNO POLY",era:"c",out:0.52,L:[{w:"sq",pws:"lfo",pwd:0.882,g:0.6},{w:"sq",o:-12,pw:0.5,g:0.251}],cut:3751.65,kt:1,res:0,drv:0.1,jenv:1,fe:0.4,a:0.022,d:0.002,s:1,r:0.02,drift:0.3,cho:0.8,pl:0.5,lp:3.5,fb:"juno",chm:2,hpf:1,jl:{r:3.39,d:0,p:0,f:0},vel:0.8,vib:0.08,vd:0.4}},
  junopluckT: {e:"hook",cand:1,trim:-1.5,v:{n:"JUNO PLUCK",era:"c",out:2.5,L:[{w:"saw",g:0.6}],cut:260.55,kt:1,res:0.495,drv:0.1,jenv:1,fe:4.804,a:0.017,d:0.283,s:0,r:0.065,drift:0.3,cho:0.8,pl:0.2,lp:3.5,fb:"juno",chm:1,hpf:1,jl:{r:1.52,d:0,p:0,f:0.477},vel:0.8}},
  polystabT: {e:"hook",cand:1,v:{n:"POLY STAB",era:"c",out:0.883,L:[{w:"sq",pw:0.5,g:0.6}],cut:27,kt:1,res:0.148,drv:0.1,jenv:1,fe:12.4,a:0.001,d:2.566,s:0,r:0.71,drift:0.3,cho:0.8,pl:0.15,lp:3.5,fb:"stab",chm:1,hph:204,vel:0.9}},
  frenchfilterT: {e:"hook",cand:1,trim:-2.3,v:{n:"FRENCH FILTER",era:"m",out:0.674,L:[{w:"sq",pw:0.5,g:0.6}],cut:456.3,kt:1,res:0.599,drv:0.1,jenv:1,fe:6.418,a:0.027,d:0.22,s:0,r:0.02,drift:0.3,cho:0.25,pl:0.4,lp:3.5,fb:"filter",gate:1,hpf:1,vel:0.95}},
  fatsoftT: {e:"hook",cand:1,v:{n:"FAT SOFT LEAD",era:"m",out:1.293,L:[{w:"saw",g:0.6},{w:"noise",g:0.064}],cut:1177.2,kt:1,res:0.402,drv:0.1,jenv:1,fe:0.4,a:0.001,d:0.002,s:1,r:0.39,drift:0.3,cho:0.8,pl:0.25,lp:3.5,fb:"saw",chm:1,hph:267,vel:0.6,gl:0.06,vib:0.08,vd:0.4}},
  warmbrassT: {e:"hook",cand:1,v:{n:"WARM BRASS",era:"m",out:1.347,L:[{w:"saw",g:0.6},{w:"sq",o:-12,pw:0.5,g:0.208}],cut:607.5,kt:1,res:0,drv:0.1,jenv:1,fe:4.431,a:0.455,d:9.974,s:0.612,r:3.86,drift:0.3,cho:0.8,pl:0.3,lp:3.5,fb:"brass",chm:2,hph:182,jl:{r:3.418,d:0,p:0.47,f:0},vel:0.7,vib:0.08,vd:0.4}},
  softhornsT: {e:"hook",cand:1,v:{n:"SOFT HORNS",era:"c",out:0.727,L:[{w:"saw",g:0.6}],cut:1217.7,kt:0.501,res:0.629,drv:0.1,jenv:1,fe:3.053,a:0.128,d:0.575,s:1,r:0.02,drift:0.3,cho:0.8,pl:0.45,lp:3.5,fb:"brass",gate:1,chm:2,hpf:1,vel:0.9,vib:0.08,vd:0.4}},
  silkpolyT: {e:"hook",cand:1,v:{n:"SILK POLY",era:"m",out:0.399,L:[{w:"saw",g:0.6},{w:"sq",pws:"man",pwd:0.318,g:0.6}],cut:2956.5,kt:1,res:0,drv:0.1,jenv:1,fe:3.6759999999999997,a:0.032,d:0.002,s:1,r:0.595,drift:0.3,cho:0.8,pl:0.35,lp:3.5,fb:"juno",chm:1,hpf:1,vel:0.5,vib:0.08,vd:0.4}},
  velvetstabT: {e:"hook",cand:1,v:{n:"VELVET STAB",era:"m",out:0.482,L:[{w:"saw",g:0.6},{w:"sq",pws:"man",pwd:0.476,g:0.6}],cut:9000,kt:1,res:0,drv:0.1,jenv:1,fe:0.4,a:0.144,d:0.25,s:0,r:0.272,drift:0.3,cho:0.8,pl:0.35,lp:3.5,fb:"filter",chm:2,hpf:1,vel:0.9}},
  nupluckT: {e:"hook",cand:1,trim:1.8,v:{n:"NU PLUCK",era:"m",out:2.655,L:[{w:"saw",g:0.6},{w:"sq",o:-12,pw:0.5,g:0.157}],cut:2000.7,kt:0.226,res:0.674,drv:0.1,jenv:1,fe:2.62,a:0.001,d:0.239,s:0,r:0.26,drift:0.3,cho:0.25,pl:0.12,lp:3.5,fb:"pluck",hph:174,vel:1}},
  italosqT: {e:"hook",cand:1,trim:4.3,v:{n:"ITALO SQUARE",era:"c",out:0.457,L:[{w:"sq",pws:"man",pwd:0.552,g:0.6},{w:"sq",o:-12,pw:0.5,g:0.479}],cut:569.7,kt:1,res:0.523,drv:0.1,jenv:1,fe:1.588,a:0.001,d:0.032,s:1,r:1.516,drift:0.3,cho:0.8,pl:0.35,lp:3.5,fb:"square",chm:1,hpf:1,vel:0.7,vib:0.08,vd:0.4}}
};
/* ENGINES: one small adapter per engine. A new engine = one adapter + its entries; nothing else changes.
     worklet  the sound plays in the audio worklet from its patch (leadNote posts 'hook2'; miCfg sends HOOK2)
     page     play(key, t, m, len, op, x) plays it with page-side nodes; x = {perf, dbl, lay, live} from leadNote
     prep(v)  load-time unpack of the stored values (the DX7 base64 payload -> bytes: a worklet has no atob) */
const dxPrep = v => {
  if (v.dx64) v.dx = Array.from(atob(v.dx64), c => c.charCodeAt(0));
};
const SOUND_ENGINES = {
  hook: { worklet: true, prep: dxPrep },
  dx: { worklet: true, prep: dxPrep },
  /* v1.173 the two FM clavs (Wim: cheesy, abrasive, boring) are a real clavinet: FUNK CLAV (auto-wah) and CLAV PHASE.
     v1.807 they play off the worklet path, so the performance layer reaches them here: the same timing offset, the
     accent as a velocity tilt (accents only add: the tilt never goes below the shipped level) */
  clav: {
    prep: dxPrep,
    play(k, t, m, len, op, { perf, dbl, lay, live }) {
      const ct = perf ? t + perf.off / 1000 : t,
        cv = perf ? 1 + 0.1 * Math.max(0, perf.a) : 1;
      clavHookNote(ct, m, Math.max(0.12, len || 0.2), Math.min(1, (op.vel || 0.9) * live * cv), k === 'dxclav3');
      if (dbl) clavHookNote(ct, m + dbl, Math.max(0.12, len || 0.2), Math.min(1, (op.vel || 0.9) * live) * (lay ? lay[1] : 0.55), k === 'dxclav3');
      return { stop() {} };
    }
  },
  /* v1.170 HOUSE PIANO (Wim: not a good house piano): the real M1-style house piano, in octaves like on the records,
     through the hook's channel. Lighter than the chord piano: 7 partials, one voice per note */
  hpiano: {
    prep: dxPrep,
    play(k, t, m, len, op, { live }) {
      housePianoNote(t, m, Math.max(0.25, len || 0.3), Math.min(1, (op.vel || 0.9) * live));
      return { stop() {} };
    }
  }
};
/* the views the rest of the app reads (built once, here; HOOK2's key order = SND's order, SOUNDS.lead follows it) */
const HOOK2 = {},
  LEAD_PARTNER = {},
  LEAD_LAYER = {},
  LEAD_OCT = {},
  PERF_PROF = {},
  LEAD_TRIM_323 = {};
for (const [k, s] of Object.entries(SND)) {
  const eng = SOUND_ENGINES[s.e];
  if (!eng) throw new Error('sound ' + k + ': no engine ' + s.e);
  if (eng.prep) eng.prep(s.v);
  HOOK2[k] = s.v;
  if (s.trim) LEAD_TRIM_323[k] = s.trim;
  if (s.partner) LEAD_PARTNER[k] = s.partner;
  if (s.lay) LEAD_LAYER[k] = s.lay;
  if (s.oct) LEAD_OCT[k] = s.oct;
  if (s.prof) PERF_PROF[k] = s.prof;
}
/* BANKS (SOUND BANKS stage 2): a bank is just a list of entry keys, one per layer, 8 groups x 8 slots (null = a free
   slot), the picker's page in this order. An entry can sit in several banks. Being in its layer's bank = offered on that
   layer (SOUNDS.<part> is the view, in the entries' order so the deal stays as it was); nodeal keeps it out of the deal.
   Not in the bank but still an entry (plays for saved grooves): acidline (v1.110 dropped), synclead (retired), the
   partner layers p*, the TODAY candidates (cand). Slot address: 'A-g-n' (group 1-8, slot 1-8). Draft by role, 2026-12-20:
   Wim may move sounds (moving one changes nothing but its place on the page). */
const BANKS = {
  hook: [
    ['PADS + POLYS', ['junopoly', 'silkpoly', 'solinalead', 'samplerpoly', 'supersaw', 'dxstrings', 'dxfullstr', 'junopoly2']],
    ['PLUCKS', ['junopluck', 'nupluck', 'fmpluck', 'pluckbell', 'junopluck2', 'moroder', null, 'kalimba']],
    ['STABS', ['velvetstab', 'ridestab', 'polystab', 'widestab', 'lofistab', 'frenchfilter', null, null]],
    ['BRASS + REEDS', ['warmbrass', 'p5brass', 'obbrass', 'hornens', 'softhorns', 'dxbrass', 'dxtrumpet', 'fmsax']],
    ['SAW LEADS', ['fatsoft', 'minilead', 'sublead', 'spacelead', 'odyssey', 'voxsynth', 'junolead', null]],
    ['OTHER LEADS', ['italosq', 'lofisq', 'breathlead', 'flute', 'whistle', 'talkbox', 'fmgrowl', 'fmwah']],
    ['KEYS + BELLS', ['housepiano', 'dxepiano', 'glasskeys', 'glowkeys', 'tapekeys', 'dxbell', 'steelpan', 'dxclav']],
    ['ORGANS + FX', ['m1organ', 'garageorgan', 'dxhammond', 'dxclav3', 'quack', null, null, null]]
  ]
};
/* the keys of a layer's bank in page order (free slots left out) */
const bankKeys = layer => (BANKS[layer] || []).flatMap(g => g[1]).filter(Boolean);
const bankHas = (layer, k) => (BANKS[layer] || []).some(g => g[1].includes(k));
/* 'A-3-2' for an entry in a layer's bank, null if it is not there */
function bankSlot(layer, k) {
  const B = BANKS[layer] || [];
  for (let g = 0; g < B.length; g++) {
    const n = B[g][1].indexOf(k);
    if (n >= 0) return 'A-' + (g + 1) + '-' + (n + 1);
  }
  return null;
}
/* the deal lists that used to be written by hand, now read off the entries */
const LEAD_SKIP = Object.keys(SND).filter(k => SND[k].nodeal),
  WARM_SND = Object.keys(SND).filter(k => SND[k].warm);
/* the entry of a sound key (old ids go through hkMap first) */
const sndEntry = k => SND[k] || null;
