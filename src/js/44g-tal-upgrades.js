/* JUNO LANE stage 2b (2026-12-20, beta): Dasco hook sounds upgraded from TAL-U-NO-LX reference presets
   (tools/juno/upgrade.mjs; the pairs and the reasons in tools/juno/upgrades.json). Each <id>T takes its reference's
   Juno voice (oscillators, PWM, filter, one ADSR or gate, LFO, HPF in Hz, chorus mode) and keeps the old sound's
   name, velocity, glide, plate and level (matched by render). Not dealt (not in SOUNDS.lead): TODAY's juno-up items
   set each against the sound it would replace. Generated: edit upgrade.mjs, not this file. */
Object.assign(HOOK2, {
  junopolyT: {n:'JUNO POLY',era:'c',out:0.52,L:[{w:'sq',pws:'lfo',pwd:0.882,g:0.6},{w:'sq',o:-12,pw:0.5,g:0.251}],cut:2779,kt:1,res:0,drv:0.1,jenv:1,fe:0,a:0.022,d:0.002,s:1,r:0.02,drift:0.3,cho:0.8,pl:0.5,lp:3.5,fb:'juno',chm:2,hpf:1,jl:{r:3.39,d:0,p:0,f:0},vel:0.8},
  junopluckT: {n:'JUNO PLUCK',era:'c',out:2.5,L:[{w:'saw',g:0.6}],cut:193,kt:1,res:0.495,drv:0.1,jenv:1,fe:4.404,a:0.017,d:0.283,s:0,r:0.065,drift:0.3,cho:0.8,pl:0.2,lp:3.5,fb:'juno',chm:1,hpf:1,jl:{r:1.52,d:0,p:0,f:0.477},vel:0.8},
  polystabT: {n:'POLY STAB',era:'c',out:0.883,L:[{w:'sq',pw:0.5,g:0.6}],cut:20,kt:1,res:0.148,drv:0.1,jenv:1,fe:12,a:0.001,d:2.566,s:0,r:0.71,drift:0.3,cho:0.8,pl:0.15,lp:3.5,fb:'stab',chm:1,hph:204,vel:0.9},
  frenchfilterT: {n:'FRENCH FILTER',era:'m',out:0.674,L:[{w:'sq',pw:0.5,g:0.6}],cut:338,kt:1,res:0.599,drv:0.1,jenv:1,fe:6.018,a:0.027,d:0.22,s:0,r:0.02,drift:0.3,cho:0.2,pl:0.4,lp:3.5,fb:'filter',gate:1,hpf:1,vel:0.95},
  fatsoftT: {n:'FAT SOFT LEAD',era:'m',out:1.293,L:[{w:'saw',g:0.6},{w:'noise',g:0.064}],cut:872,kt:1,res:0.402,drv:0.1,jenv:1,fe:0,a:0.001,d:0.002,s:1,r:0.39,drift:0.3,cho:0.8,pl:0.25,lp:3.5,fb:'saw',chm:1,hph:267,vel:0.6,gl:0.06},
  warmbrassT: {n:'WARM BRASS',era:'m',out:1.347,L:[{w:'saw',g:0.6},{w:'sq',o:-12,pw:0.5,g:0.208}],cut:450,kt:1,res:0,drv:0.1,jenv:1,fe:4.031,a:0.455,d:9.974,s:0.612,r:3.86,drift:0.3,cho:0.8,pl:0.3,lp:3.5,fb:'brass',chm:2,hph:182,jl:{r:3.418,d:0,p:0.47,f:0},vel:0.7},
  softhornsT: {n:'SOFT HORNS',era:'c',out:0.727,L:[{w:'saw',g:0.6}],cut:902,kt:0.501,res:0.629,drv:0.1,jenv:1,fe:2.653,a:0.128,d:0.575,s:1,r:0.02,drift:0.3,cho:0.8,pl:0.45,lp:3.5,fb:'brass',gate:1,chm:2,hpf:1,vel:0.9},
  silkpolyT: {n:'SILK POLY',era:'m',out:0.399,L:[{w:'saw',g:0.6},{w:'sq',pws:'man',pwd:0.318,g:0.6}],cut:2190,kt:1,res:0,drv:0.1,jenv:1,fe:3.276,a:0.032,d:0.002,s:1,r:0.595,drift:0.3,cho:0.8,pl:0.35,lp:3.5,fb:'juno',chm:1,hpf:1,vel:0.5},
  velvetstabT: {n:'VELVET STAB',era:'m',out:0.482,L:[{w:'saw',g:0.6},{w:'sq',pws:'man',pwd:0.476,g:0.6}],cut:18000,kt:1,res:0,drv:0.1,jenv:1,fe:0,a:0.144,d:0.25,s:0,r:0.272,drift:0.3,cho:0.8,pl:0.35,lp:3.5,fb:'filter',chm:2,hpf:1,vel:0.9},
  nupluckT: {n:'NU PLUCK',era:'m',out:2.655,L:[{w:'saw',g:0.6},{w:'sq',o:-12,pw:0.5,g:0.157}],cut:1482,kt:0.226,res:0.674,drv:0.1,jenv:1,fe:2.22,a:0.001,d:0.239,s:0,r:0.26,drift:0.3,cho:0.2,pl:0.12,lp:3.5,fb:'pluck',hph:174,vel:1},
  italosqT: {n:'ITALO SQUARE',era:'c',out:0.457,L:[{w:'sq',pws:'man',pwd:0.552,g:0.6},{w:'sq',o:-12,pw:0.5,g:0.479}],cut:422,kt:1,res:0.523,drv:0.1,jenv:1,fe:1.188,a:0.001,d:0.032,s:1,r:1.516,drift:0.3,cho:0.8,pl:0.35,lp:3.5,fb:'square',chm:1,hpf:1,vel:0.7}
});
