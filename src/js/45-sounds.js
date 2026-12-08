/* v1.0 HOOK SOUNDS: 12 classics (70s-80s) and 12 modern ones, all on the new two-layer hook engine (mi-worklet.js HookVoice).
   L = the two layers: w wave (saw, sq pulse, tri, sin, fm, sync, noise), o octave shift in semitones, u unison voices, det detune in cents, wid stereo spread, g level, pw/pwm pulse width, fr/fi/fie FM ratio/index/index envelope.
   cut filter Hz at middle C, kt key tracking, res resonance, drv drive, fe/fa/fd/fs filter envelope (octaves, attack, decay, sustain), a d s r amp envelope,
   vel velocity on the filter, vib/vd/vr vibrato, gl glide, drift analog drift, cho chorus, pl plate, lp how far the hook's low-pass opens, fb the old sound used when the engine can't run.
   ev even velocity (house piano), hol the hollow middle of a house piano.
   Research: Minimoog glide leads, Prophet-5 brass (filter envelope snaps open then clamps), OB-X micro detune, Juno-60 chorus (BBD, 0.5 Hz), Kraftwerk's LFO on the filter, hard sync swept by an envelope, layering at a few cents for width. */
const HOOK2={flute:{n:'FLUTE',era:'c',out:0.44,L:[{w:'sin',g:.88},{w:'noise',g:.09}],cut:5200,kt:.3,res:0,a:.07,d:.3,s:.86,r:.18,vib:.24,vd:.35,vr:5.2,gl:.04,drift:.25,cho:.1,pl:.22,lp:3,fb:'sine'},
 minilead:{n:'MINI LEAD',era:'c',out:0.552,L:[{w:'saw',u:2,det:8,wid:.2,g:.8},{w:'sq',o:-12,g:.5}],cut:900,kt:.6,res:.35,drv:.4,fe:2.2,fa:.003,fd:.35,fs:.3,a:.005,d:.4,s:.85,r:.12,vel:.8,vib:.12,vd:.3,gl:.06,drift:.5,cho:.1,pl:.15,lp:3,fb:'moog'},
 /* by ear (Dec 2026): it was too loud and too sharp. Now about 4 dB down, a darker filter that only opens on the attack, a shorter sync sweep, and a plain saw beside it for body */
 p5brass:{n:'PROPHET BRASS',era:'c',out:0.515,L:[{w:'saw',u:2,det:7,wid:.5,g:.8},{w:'sq',pw:.35,g:.45}],cut:500,kt:.5,res:.1,drv:.25,fe:3,fa:.06,fd:.45,fs:.35,a:.04,d:.5,s:.8,r:.2,vel:1,vib:.06,drift:.5,cho:.25,pl:.25,lp:3.5,fb:'brass'},
 obbrass:{n:'OB BRASS',era:'c',out:0.509,L:[{w:'saw',u:3,det:12,wid:.6,g:.8},{w:'saw',o:-12,g:.4}],cut:650,kt:.5,res:.05,drv:.5,fe:2.6,fa:.05,fd:.5,fs:.45,a:.03,d:.5,s:.85,r:.25,vel:.9,vib:.05,drift:.8,cho:.35,pl:.25,lp:3.5,fb:'brass'},
 junopluck:{n:'JUNO PLUCK',era:'c',out:0.599,L:[{w:'sq',pw:.45,pwm:.15,g:.8},{w:'sq',o:-12,g:.45}],cut:700,kt:.7,res:.3,drv:.1,fe:3.2,fa:.001,fd:.2,fs:0,a:.001,d:.35,s:0,r:.18,vel:.8,drift:.3,cho:.7,pl:.2,lp:3.5,fb:'juno'},
 italosq:{n:'ITALO SQUARE',era:'c',out:0.4,L:[{w:'sq',u:2,det:6,wid:.4,g:.7},{w:'sq',o:12,pw:.3,g:.3}],cut:2400,kt:.6,res:.1,drv:.2,fe:1,fa:.001,fd:.25,fs:.5,a:.002,d:.3,s:.7,r:.15,vel:.5,vib:.06,drift:.3,cho:.55,pl:.35,lp:3,fb:'square'},
 moroder:{n:'MORODER SEQ',era:'c',out:1.371,L:[{w:'saw',g:.85},{w:'sq',o:-12,g:.35}],cut:450,kt:.8,res:.55,drv:.3,fe:3.5,fa:.001,fd:.14,fs:.05,a:.001,d:.18,s:.15,r:.08,vel:1,drift:.3,cho:0,pl:.15,lp:3.5,fb:'pluck'},
 dxbell:{n:'DX BELL',era:'c',out:0.807,L:[{w:'fm',fr:3.5,fi:2.2,fie:2.5,g:.7},{w:'sin',o:12,g:.25}],cut:9000,kt:.2,res:0,fd:.6,a:.001,d:1.1,s:0,r:.5,vel:.3,drift:.2,cho:.3,pl:.4,lp:4,fb:'fmbell'},
 talkbox:{n:'TALK BOX',era:'c',out:0.095,L:[{w:'saw',g:.8},{w:'sq',pw:.3,g:.4}],vow:['u','a'],cut:5000,kt:.2,drv:.6,fe:1,fa:.05,fd:.35,fs:.4,a:.01,d:.3,s:.85,r:.1,vib:.1,vd:.3,gl:.05,drift:.3,cho:.1,pl:.15,lp:3,fb:'talk'},
 polystab:{n:'POLY STAB',era:'c',out:1.141,L:[{w:'saw',u:2,det:10,wid:.7,g:.75},{w:'sq',o:12,pw:.4,g:.25}],cut:800,kt:.5,res:.2,drv:.3,fe:3,fa:.001,fd:.16,fs:.05,a:.001,d:.22,s:0,r:.12,vel:.9,drift:.6,cho:.45,pl:.35,lp:3.5,fb:'stab'},
 frenchfilter:{n:'FRENCH FILTER',era:'m',out:0.703,L:[{w:'saw',u:3,det:14,wid:.5,g:.75},{w:'saw',o:-12,g:.35}],cut:1200,kt:.5,res:.4,drv:.75,fe:1.6,fa:.002,fd:.3,fs:.3,a:.002,d:.3,s:.8,r:.12,vel:.8,drift:.4,cho:.2,pl:.15,lp:3.5,fb:'filter'},
 supersaw:{n:'BIG SUPERSAW',era:'m',out:0.656,L:[{w:'saw',u:3,det:22,wid:.9,g:.6},{w:'saw',o:12,u:3,det:30,wid:1,g:.35}],cut:5000,kt:.3,res:.05,drv:.2,fe:.4,fd:.4,fs:.6,a:.01,d:.4,s:.85,r:.25,vel:.4,drift:.3,cho:.3,pl:.35,lp:3,fb:'supersaw'},
 nupluck:{n:'NU PLUCK',era:'m',out:1.064,L:[{w:'saw',u:2,det:9,wid:.6,g:.7},{w:'sin',o:12,g:.35}],cut:600,kt:.7,res:.25,drv:.2,fe:3.6,fa:.001,fd:.16,fs:0,a:.001,d:.3,s:0,r:.2,vel:.8,drift:.3,cho:.4,pl:.4,lp:3.5,fb:'pluck'},
 pluckbell:{n:'PLUCK + BELL',era:'m',out:1.295,L:[{w:'saw',g:.6},{w:'fm',o:12,fr:4,fi:1.4,fie:1.5,g:.35}],cut:900,kt:.6,res:.2,fe:2.8,fd:.2,fs:0,a:.001,d:.45,s:0,r:.3,vel:.7,drift:.3,cho:.35,pl:.45,lp:3.5,fb:'fmpluck'},
 voxsynth:{n:'VOX SYNTH',era:'m',out:0.098,L:[{w:'saw',u:2,det:10,wid:.5,g:.7},{w:'sq',o:12,pw:.4,g:.2}],vow:['o','e'],cut:6000,kt:.2,drv:.3,fe:.8,fa:.08,fd:.5,fs:.5,a:.03,d:.4,s:.85,r:.2,vib:.12,vd:.35,gl:.06,drift:.3,cho:.4,pl:.35,lp:3,fb:'voxhum'},
 acidline:{n:'ACID LINE',era:'m',out:0.5,/* v1.1 by ear, was too upfront and cheesy: 4 dB quieter, less squelch (resonance .75 -> .5, filter jump 3.5 -> 2.4 octaves), less drive, accents open the filter less */L:[{w:'saw',g:.8},{w:'sq',g:.3}],cut:420,kt:.7,res:.5,drv:.4,fe:2.4,fa:.001,fd:.2,fs:.1,a:.001,d:.25,s:.6,r:.06,vel:.7,gl:.07,drift:.2,cho:0,pl:.1,lp:4,fb:'saw'},
 widestab:{n:'WIDE STAB',era:'m',out:1.486,L:[{w:'saw',u:3,det:18,wid:.8,g:.7},{w:'saw',o:12,u:2,det:12,wid:1,g:.3}],cut:1500,kt:.4,res:.15,drv:.4,fe:2.2,fa:.001,fd:.14,fs:0,a:.001,d:.25,s:0,r:.3,vel:.7,drift:.4,cho:.3,pl:.5,lp:3.5,fb:'stab'},
 lofisq:{n:'LO-FI SQUARE',era:'m',out:0.373,L:[{w:'sq',g:.75},{w:'tri',o:-12,g:.4}],cut:1300,kt:.4,res:.1,drv:.5,fe:.6,fd:.3,fs:.5,a:.005,d:.3,s:.8,r:.15,vib:.08,vd:.2,vr:4.5,gl:.04,drift:1,cho:.5,pl:.2,lp:2.5,fb:'square'},
 glasskeys:{n:'GLASS KEYS',era:'m',out:0.424,L:[{w:'fm',fr:1,fi:1.2,fie:1.8,g:.7},{w:'fm',o:12,fr:14,fi:.5,fie:2,g:.18}],cut:8000,kt:.2,fd:.4,a:.001,d:.9,s:.25,r:.4,vel:.4,drift:.2,cho:.45,pl:.35,lp:3.5,fb:'rhodes'},
 sublead:{n:'SAW + SUB',era:'m',out:0.521,L:[{w:'saw',u:2,det:6,wid:.3,g:.7},{w:'sin',o:-12,g:.55}],cut:1600,kt:.5,res:.2,drv:.4,fe:1.2,fd:.3,fs:.5,a:.003,d:.3,s:.85,r:.1,vib:.08,gl:.05,drift:.3,cho:.15,pl:.15,lp:3,fb:'saw'},
 spacelead:{n:'SPACE LEAD',era:'m',out:0.703,L:[{w:'saw',u:3,det:16,wid:.9,g:.55},{w:'sq',o:12,pw:.3,pwm:.15,g:.25}],cut:1800,kt:.4,res:.25,drv:.1,fe:.6,fa:.25,fd:.8,fs:.6,a:.12,d:.6,s:.85,r:.6,vib:.12,vd:.4,vr:4.8,drift:.4,cho:.6,pl:.6,lp:3,fb:'juno'},
 housepiano:{n:'HOUSE PIANO',era:'c',out:.95,L:[{w:'fm',fr:1,fi:2.2,fie:2.5,u:2,det:5,wid:.5,g:.65},{w:'fm',o:12,fr:3,fi:.9,fie:2.5,g:.3}],cut:9000,kt:.2,fa:.001,fd:.22,fs:0,a:.001,d:1,s:0,r:.2,ev:1,hol:.9,drift:.2,cho:.35,pl:.3,lp:4,fb:'piano'},
 /* v1.0 four contemporary sounds took the place of SYNC LEAD, SYNTH WHISTLE, LFO SAW and BLEEP:
    GARAGE ORGAN (the hollow, bouncy organ of the 90s revival: a sine with its octave and twelfth, a key click, a short bounce),
    LO-FI STAB (two detuned saws a fifth apart behind a dark, driven filter that snaps open: a sampled disco chord gone dusty),
    TAPE KEYS (soft keys with a slow wobble and a lot of drift, like a worn cassette),
    KALIMBA (a sine with a short, bell-like tine on top: the woody pluck of afro and melodic house) */
 garageorgan:{n:'GARAGE ORGAN',era:'m',out:.57,L:[{w:'fm',fr:2,fi:.5,g:.75},{w:'sin',o:19,g:.26}],cut:6000,kt:.2,res:0,fe:.6,fa:.001,fd:.05,fs:0,a:.001,d:.22,s:.5,r:.07,vel:.2,drift:.15,cho:.25,pl:.2,lp:3.5,fb:'square'},
 lofistab:{n:'LO-FI STAB',era:'m',out:.64,L:[{w:'saw',u:2,det:16,wid:.5,g:.65},{w:'saw',o:7,g:.42}],cut:700,kt:.4,res:.3,drv:.7,fe:1.8,fa:.002,fd:.22,fs:.15,a:.002,d:.35,s:.5,r:.18,vel:.6,drift:1,cho:.5,pl:.3,lp:2.5,fb:'filter'},
 tapekeys:{n:'TAPE KEYS',era:'m',out:.53,L:[{w:'tri',g:.75},{w:'fm',o:12,fr:1,fi:.8,fie:1.5,g:.25}],cut:1800,kt:.4,res:.05,fe:.8,fd:.5,fs:.3,a:.006,d:.8,s:.4,r:.35,vel:.4,vib:.16,vd:0,vr:.9,drift:1,cho:.5,pl:.3,lp:2.5,fb:'rhodes'},
 kalimba:{n:'KALIMBA',era:'m',out:.72,L:[{w:'sin',g:.8},{w:'fm',o:12,fr:2.76,fi:1.4,fie:3,g:.3}],cut:7000,kt:.2,fd:.1,a:.001,d:.3,s:0,r:.25,vel:.5,drift:.15,cho:.2,pl:.35,lp:3.5,fb:'pluck'}};
/* old hook sounds -> the nearest new one (old songs and cards keep working) */
const HOOK_MAP={synclead:'minilead',whistle:'spacelead',lfosaw:'frenchfilter',bleep:'lofisq',talk:'talkbox',stab:'polystab',piano:'housepiano',rhodes:'glasskeys',vabrass:'obbrass',vasaw:'minilead',vasync:'minilead',vaoct:'italosq',vamini:'minilead',vaobstab:'polystab',vasquare:'italosq',vawhistle:'spacelead',vapluck:'junopluck',vafat:'frenchfilter',vaspace:'spacelead',
 fmpiano:'glasskeys',fmbell:'dxbell',fmstab:'widestab',fmhorn:'p5brass',fmclav:'nupluck',fmmarimba:'pluckbell',fmorgan:'lofisq',fmvibes:'pluckbell',wah:'talkbox',fourths:'polystab',voxhum:'voxsynth',harp:'pluckbell',reese:'sublead',ravesaw:'supersaw',fmbrass:'p5brass',filter:'frenchfilter',pwm:'junopluck',
 fmpluck:'nupluck',chip:'lofisq',sync:'minilead',juno:'junopluck',moog:'minilead',oct:'italosq',section:'obbrass',strings:'spacelead',guitar:'nupluck',vibes:'pluckbell',saw:'minilead',square:'italosq',brass:'p5brass',bell:'dxbell',sine:'spacelead',pluck:'nupluck',clav:'nupluck',organ:'lofisq',acid:'acidline',arp:'moroder'};
const hkMap=id=>HOOK2[id]?id:HOOK_MAP[id]||'minilead';
Object.keys(HOOK2).forEach(k=>{LPMUL.lead[k]=Math.min(5.5,HOOK2[k].lp*1.4)});
/* chorus, plate and LAYER for the hook sound playing now */
function hookFx(){const P=HOOK2[hookTone()];if(!P||!ctx)return;const t=ctx.currentTime;if(M.hkCho)M.hkCho.gain.setTargetAtTime(kn('lead','chorus',P.cho)*.55,t,.05);if(M.hkPl)M.hkPl.gain.setTargetAtTime(P.pl*.5,t,.05);
 miPost({ev:'cfg',hkLayer:kn('lead','layer',1),hkMod:{cut:1,fe:kn('lead','wow',.5)*2,drv:0,gl:Math.pow(kn('lead','glide',0),1.5)*.3}});setLPF('lead')}

/* ---------- sound presets: 10 per part ----------
   SOUNDS lists them as [id, name]. sndId(part) gives the current one, setSnd(part, id) switches.
   Drum kits live in 41-drums.js (KITX), bass and hook tones in mi-worklet.js (BENV, LEADP),
   the rest is here: percussion sets, guitar rigs, keyboard voices and string presets.
   To add a preset: add it to SOUNDS and give it a recipe in the matching table below. */
const SOUNDS={
 drums:[['ITALO','ITALO'],['808','TR-808'],['909','TR-909'],['707','TR-707'],['606','TR-606'],['CR78','CR-78'],['LINN','LINNDRUM'],['DMX','DMX'],['LIVE','LIVE KIT'],['ROOM','BIG ROOM'],['SP12','SP-1200'],['NUDISCO','NU-DISCO'],['FRENCH','FRENCH TOUCH'],['LOFI','LO-FI HOUSE'],['MINIMAL','MINIMAL'],['P808','PLAITS 808'],['PDISCO','PLAITS DISCO']],
 perc:[['727','TR-727'],['congas','CONGAS'],['bongos','BONGOS'],['808','808 CONGAS'],['timbales','TIMBALES'],['agogo','AGOGO'],['claves','CLAVES & BLOCK'],['cabasa','CABASA'],['tamb','TAMBOURINE'],['syndrum','SYNDRUM'],['triangle','TRIANGLE'],['guiro','GUIRO'],['snaps','FINGER SNAPS'],['vibra','VIBRASLAP'],['gclaps','GROUP CLAPS'],['whistle','WHISTLE']],
 bass:[['boogie','BOOGIE MINI'],['sh101','SH-101'],['obx','OB-X FAT'],['muted','MUTED PICK'],['odyssey','ARP ODYSSEY'],['organ','ORGAN BASS'],['round','FINGER P-BASS'],['steel','PICK BASS'],['slap','SLAP'],['moog','MOOG'],['fm','DX BASS'],['saw','ITALO SAW'],['juno','JUNO SUB'],['taurus','TAURUS'],['sub','DEEP SUB'],['vabass','VA BASS'],['wobble','WOBBLE BASS'],['seq','SEQUENCER BASS'],['plfm','PLAITS FM BASS']],
 chank:[['strat','STRAT'],['tele','TELE'],['jazz','JAZZ BOX'],['muted','TIGHT MUTE'],['wah','WAH'],['env','ENVELOPE'],['phase','PHASE 90'],['chorus','CHORUS'],['twelve','12-STRING'],['wahphase','WAH PHASE'],['phasechorus','PHASE CHORUS'],['envphase','ENV PHASE'],['telephase','TELE PHASE']],
 keys:[['rhodes','RHODES'],['wurli','WURLI'],['dxep','DX E.PIANO'],['piano','HOUSE PIANO'],['clav','CLAVINET'],['organ','M1 ORGAN'],['vibes','VIBES'],['brass','OB BRASS'],['pad','JUNO PAD'],['strings','STRING MACHINE'],['fmep','FM E.PIANO'],['fmclav','FM CLAV'],['vapoly','POLY SYNTH'],['vasyncs','MOTION KEYS'],['squelch','SQUELCH STAB']],
 lead:Object.entries(HOOK2).map(([k,v])=>[k,v.n]),
 hstr:[['solina','SOLINA'],['philly','PHILLY STRINGS'],['obx','OB-X'],['juno','JUNO STRINGS'],['polysix','POLYSIX'],['violins','HIGH VIOLINS'],['pizz','PIZZICATO'],['orch','ORCH HIT'],['harp','HARP'],['glass','GLASS'],['pstr','SOFT STRINGS'],['pstrhi','SOFT HIGH STRINGS'],['pbrsec','BRASS SECTION'],['pfmstr','GLASSY STRINGS']]};/* v0.223: the Plaits string voices are listed (they went silent because the engine thought nothing was playing) */
const percKind=()=>S.percSnd||{disco:'congas',space:'808',house:'727'}[S.era];
const gtrKind=()=>S.gtrSnd||'strat';
const strKind=()=>S.strSnd||{disco:'philly',space:'juno',house:'solina'}[S.era];
function sndId(p){return p==='drums'?kitName():p==='perc'?percKind():p==='bass'?bassTone():p==='chank'?gtrKind():p==='keys'?keysKind():p==='lead'?hookTone():strKind()}
const sndName=p=>{const e=SOUNDS[p].find(x=>x[0]===sndId(p));return e?e[1]:sndId(p)};
function setSnd(p,id){if(p==='drums'){S.kit=id;if(ctx)kit()}else if(p==='perc')S.percSnd=id;else if(p==='bass')S.bassTone=id;else if(p==='chank')S.gtrSnd=id;
  else if(p==='keys'){const was=keysKind();S.keysSound=id;if(SUSTAIN.has(was)!==SUSTAIN.has(id)&&!S.players.keys.kept)regen('keys')}else if(p==='lead')S.hookTone=id;else S.strSnd=id;applySounds()}
function nextSnd(p){const L=SOUNDS[p],i=L.findIndex(x=>x[0]===sndId(p));setSnd(p,L[(i+1)%L.length][0])}
const SUSTAIN=new Set(['pad','strings']);

/* ---------- guitar rigs: string brightness and damping, ring and mute lengths, pickup EQ, effects ---------- */
const STRAT={b:.88,mb:.7,damp:.78,ring:.16,mute:.035,st:.27};
/* v1.0: pu = pickup comb [delay ms, amount] (minus = bridge-like thin, plus = neck-like warm); dbl = double-track level */
const GTRP={strat:{g:STRAT,hp:300,pk:[2600,5],lp:7500,pu:[.22,-.45]},
 tele:{g:{b:.93,mb:.76,damp:.8,ring:.15,mute:.03,st:.3,pos:.14},hp:320,pk:[2900,5],lp:8500,pu:[.14,-.55]},
 jazz:{g:{b:.6,mb:.5,damp:.7,ring:.22,mute:.04,st:.25,pos:.34},hp:180,pk:[1200,3],lp:3800,pu:[.6,.35],dbl:.35},
 muted:{g:{b:.8,mb:.62,damp:.75,ring:.07,mute:.022,st:.27},hp:320,pk:[2400,4],lp:6500},
 wah:{g:STRAT,hp:300,pk:[2600,4],lp:7500,wah:'step'},
 env:{g:{...STRAT,b:.92},hp:300,pk:[2600,4],lp:8000,wah:'env'},
 phase:{g:STRAT,hp:300,pk:[2600,4],lp:7500,ph:.9},
 /* v0.185: more effected guitars, since Wim kept WAH and PHASE 90 */
 wahphase:{g:STRAT,hp:300,pk:[2600,4],lp:7500,wah:'step',ph:.7},
 phasechorus:{g:{...STRAT,b:.86,ring:.18},hp:280,pk:[2600,4],lp:7500,ph:.8,ch:[.004,.7]},
 envphase:{g:{...STRAT,b:.9},hp:300,pk:[2600,4],lp:8000,wah:'env',ph:.6},
 telephase:{g:{b:.93,mb:.76,damp:.8,ring:.15,mute:.03,st:.3,pos:.14},hp:320,pk:[2900,5],lp:8500,ph:.85},
 chorus:{g:{...STRAT,b:.85,ring:.2},hp:280,pk:[2600,4],lp:7000,ch:[.0045,.85]},
 twelve:{g:{...STRAT,b:.92,ring:.2,st:.29},hp:300,pk:[3000,5],lp:9000,ch:[.003,.6],voicing:'twelve',pu:[.18,-.4]},
 octave:{g:{b:.75,mb:.6,damp:.8,ring:.18,mute:.05,st:.27},hp:200,pk:[1800,3],lp:5000,voicing:'oct',pu:[.5,.3],dbl:.4}};
const gtrP=()=>GTRP[gtrKind()]||GTRP.strat;
/* v1.0 WARMTH after the spectrogram check against a real guitar: hp = low-cut factor, pk = presence peak (dB), b = string brightness, pick = click, pu = pickup comb, sus = string sustain */
/* PICK MODEL (Rings plucker + Elements plectrum, in mi-worklet.js): pos = where the pick lands (0 = at the bridge, thin and twangy; .5 = warm and round;
   0 switches back to the old noise-burst pluck), pnz = how much pick scrape sits next to the pluck, pgain = pluck level (matched to the old pluck). A rig can set its own g.pos */
const GW={hp:.55,pk:-2.5,b:.4,mb:.75,damp:.77,st:.55,pick:.6,pu:.65,sus:.9,pos:.2,pnz:.25,pgain:.42,/* funk pass: ghost = how often the hand brushes the strings between strokes (0 = never), body = full chords catch a 4th lower string (0 = off), bend = hard-picked strings start a touch sharp, tune = strings a few cents out with each other */ghost:.3,body:1,bend:1,tune:1};
/* dirt pass: measured, the amp stage was running so quietly that it never bent the sound at all (peaks at a third of full level, the body ten times lower).
   pre is now about 3x higher: loud strokes and full chords break up a little, quiet scratches stay clean. out re-matched by measurement. Scooped less = more body */
/* v1.0 AMP: CLEAN DESK (the sound so far), JAZZ CHORUS (glassy, chorus built in), TWEED (warm and a little dirty). out = level trim so all three sit the same */
const GTR_AMPS={desk:{n:'AMP: CLEAN DESK',pre:6.5,scoop:-1.5,pres:3,lp:5200,out:.23},jc:{n:'AMP: JAZZ CHORUS',pre:4,scoop:-3,pres:4.5,lp:6800,out:.38},tweed:{n:'AMP: TWEED',pre:12,scoop:1.5,pres:1,lp:4000,out:.14}};
const gtrAmp=()=>GTR_AMPS[S.gtrAmp]||GTR_AMPS.desk;
/* v1.0 WAH knob: off, SWEEP (slow wah, more as you turn), SYNC (opens and closes with every stroke: wakka-wakka) */
const wahMode=()=>{const w=kn('chank','wah',0);return S.wah?'step':(gtrP().wah||(w>.55?'sync':w>.04?'step':null))};
const wahAmt=()=>{const w=kn('chank','wah',0);return S.wah||gtrP().wah?1:w>.55?1:Math.min(1,w/.55)};
const gPickV=()=>kn('chank','pick',kn('chank','bright',.5));

/* ---------- string presets: registration (organ-like to brassy), attack, ensemble, the high line, and special stabs ---------- */
/* sh = sheen: held chords on the four soft/glassy voices are doubled an octave up at this level (one saw per note is all fundamental; the string machines get their brightness the same way) */
const STRP={pstr:{pk:'pstr',a:.3,sh:1},pstrhi:{pk:'pstrhi',a:.2,oct:1,sh:.6},pbrsec:{pk:'pbrsec',a:.08,sh:.9},pfmstr:{pk:'pfmstr',a:.25,sh:.7},solina:{reg:.62,a:.14},
 philly:{reg:.45,a:.2,ens:[.4,.3],hsP:{a:.12,reg:.6,vib:.26,g:2.2}},
 /* v1.0: OB-X and POLYSIX keep their fundamental (they played only the octaves above the written note, a thin whistle once the filter opened) */
 obx:{reg:.6,a:.05,hsP:{a:.03,reg:.58,vib:.08,g:2}},
 juno:{reg:.55,a:.25,ens:[.85,.85],hsP:{a:.1,reg:.7,vib:.05,g:2.2}},
 polysix:{reg:.64,a:.12,ens:[.7,.6],hsP:{a:.06,reg:.66,vib:.1,g:2.1}},
 violins:{reg:.5,a:.18,oct:1,hsP:{a:.09,reg:.65,vib:.28,g:2.3}},
 /* v1.0: the four special sounds are themselves in every move. g = level. swell(t, ci, secs, g): pizzicato and glass repeat and grow, the harp rolls up and back down */
 pizz:{reg:.5,a:.14,stab:(t,ci,n,g)=>n.forEach((m,i)=>pluckNote(t+i*.006,m,.55,.985,.45,.09*g)),line:(t,m,len,g)=>pluckNote(t,m,.55,.985,.45,.12*g),
  swell:(t,ci,secs,g)=>{const n=strSwellNotes(ci),st=Math.max(.09,sd()),k=Math.max(2,Math.round(secs/st));for(let i=0;i<k;i++)n.forEach((m,j)=>pluckNote(t+i*st+j*.004,m+12,.5,.985,.3,.05*g*(.35+.65*i/(k-1))))}},
 orch:{reg:.62,a:.14,stab:(t,ci,n,g)=>orchHit(t,ci,g)},
 /* v1.0 harp: a clean, exactly tuned pluck (was a noisy plucked-noise loop that went out of tune up high); the chord is a soft upward sweep over about 2 octaves */
 harp:{reg:.5,a:.2,stab:(t,ci,n,g)=>{const pcs=chordNotes(ci,48,true).map(x=>x%12);let k=0;for(let m=60;m<=84;m++)if(pcs.includes(m%12))harpNote(t+.055*k++,m,.028*g,1.8)},line:(t,m,len,g)=>harpNote(t,m,.04*g,2.2),
  swell:(t,ci,secs,g)=>{const pcs=chordNotes(ci,48,true).map(x=>x%12),up=[];for(let m=57;m<=88;m++)if(pcs.includes(m%12))up.push(m);const seq=[...up,...up.slice(1,-1).reverse()],st=Math.max(.05,secs/seq.length);seq.forEach((m,i)=>harpNote(t+i*st,m,.03*g*(.55+.45*Math.sin(Math.PI*i/(seq.length-1))),1.6))}},
 glass:{reg:.6,a:.14,stab:(t,ci,n,g)=>n.forEach(m=>bellNote(t,m+12,.05*g)),line:(t,m,len,g)=>bellNote(t,m,.07*g),
  swell:(t,ci,secs,g)=>{const n=strSwellNotes(ci),st=Math.max(.18,sd()*2),k=Math.max(2,Math.round(secs/st));for(let i=0;i<k;i++)bellNote(t+i*st,n[i%n.length]+12,.045*g*(.3+.7*i/(k-1)))}}};
/* v1.0 LEVELS: every strings sound is matched per kind of move (dB, measured in the browser on the strings channel): sw = swells, li = lines, hi = hits and stabs */
const STR_LV={solina:{sw:-5.1,li:-2.7,hi:-3.8},philly:{sw:-5.7,li:-5.1,hi:-4.4},obx:{sw:-3,li:-1.2,hi:-2.7},juno:{sw:-4.4,li:-4.6,hi:-4.7},polysix:{sw:-4.9,li:-3.9,hi:-4.4},violins:{sw:-4.2,li:-5.1,hi:-2.3},pizz:{sw:0.8,li:2,hi:-0.3},orch:{sw:-4.4,li:-3.2,hi:-17.5},harp:{sw:-0.1,li:7.3,hi:-1.2},glass:{sw:-3.5,li:-2.5,hi:-8.8},pstr:{sw:-6.6,li:2.8,hi:-3.2},pstrhi:{sw:-5,li:1.5,hi:-7.4},pbrsec:{sw:-6.2,li:3.1,hi:-7},pfmstr:{sw:-6.3,li:2.5,hi:-1.6}};
const strLv=k=>Math.pow(10,(((STR_LV[strKind()]||{})[k])||0)/20);
/* swell chords sit a little higher than before (less low-mid mud) */
const strSwellNotes=ci=>chordNotes(ci,64);
const strP=()=>STRP[strKind()]||STRP.solina;

/* level trims in dB, measured so every preset sits at about the same loudness in its part */
/* v0.195 levels re-matched: every sound measured on the same pattern, then set to the middle of its part */
const TRIM={drums:{'606':2,'707':-2.5,'808':-3.0,'909':-0.9,CR78:3.5,LINN:1,DMX:-2.9,LIVE:3.5,ROOM:3,SP12:-3.4,NUDISCO:-2,FRENCH:-2.5,LOFI:-2.7,P808:1.2,PDISCO:2.8},
 perc:{'808':-3,bongos:6,timbales:4.8,agogo:2.6,claves:7,cabasa:-2,tamb:.3,syndrum:-2.8,'727':1.9,congas:1.3,triangle:6,guiro:8,snaps:8,vibra:6.5,gclaps:7,whistle:2}/* v1.1 by ear: the guiro was too upfront. Measured: guiro, triangle, snaps, vibraslap and group claps peaked 6-8 dB over the conga sets (at full scale): guiro -5 dB, triangle -6, snaps -4, vibra -3.5, group claps -4, cabasa -3.7, whistle -3 */,
 bass:{seq:2,wobble:2,vabass:1.6,vasyncb:4.5,plfm:2.5,round:-1,steel:6.8,slap:6.7,moog:2,saw:4.6,taurus:1.5,sub:-4.9,boogie:0.5,sh101:2,obx:2,muted:8.9,sync:2.5,odyssey:4.6,fm:-1.1},
 chank:{wahphase:3.0,phasechorus:2.2,envphase:3.5,telephase:4.3,strat:4.0,tele:7.6,jazz:3.5,muted:4.5,wah:1.6,env:4.7,octave:4.5,phase:3.8,twelve:4.2},
 /* by ear (Dec 2026): chords were sometimes too loud. Measured on the same stabs, five sounds stood above the rest: CLAVINET -4, FM CLAV -3.5, SYNC STAB -2, M1 ORGAN -1.5, FM E.PIANO -1.2 dB */
 keys:{fmep:-7.6,fmclav:0.6,vapoly:-0.4,vasyncs:-1.5,squelch:-9.5,piano:4,organ:7,brass:7,pad:-2.7,strings:-2.2,dxep:-3,vibes:-2.3,clav:1.1},
 lead:{wah:-4.5,fourths:0.2,voxhum:0,bleep:4.4,talk:0,harp:-2,supersaw:0,reese:3.5,ravesaw:4.7,fmbrass:-1.8,filter:-0.5,stab:-3.2,pwm:-1.5,fmpluck:-1,chip:6,sync:2,juno:-0.5,moog:-3.5,oct:1,section:9,vabrass:3.5,vasaw:9,vasync:5.8,vaoct:4.6,fmpiano:0.4,fmbell:6.5,fmstab:9.9,fmhorn:-0.1,strings:7,piano:2.6,rhodes:0.2,guitar:7,vibes:3,vamini:3.3,vaobstab:10,vasquare:9.3,vawhistle:11.3,vapluck:9,vafat:4.6,vaspace:8.8,fmclav:12.7,fmmarimba:11.1,fmorgan:1.7,fmvibes:3.8},
 /* v0.191: re-levelled now that all of the strings go through the strings channel (they were up to 12 dB apart) */hstr:{solina:1.3,philly:3.2,obx:0.7,juno:3.3,polysix:3.2,violins:2.1,pizz:3.4,orch:1.7,harp:-1.5,glass:2.5,pstr:5.4,pstrhi:7.4,pbrsec:5.5,pfmstr:3.1}};
const partGain=p=>M.BG[p]*Math.pow(10,(((TRIM[p]||{})[sndId(p)]||0)+kn(p,'db',0))/20);
/* push the current presets into the audio graph and the engine */
/* v1.1 by ear: the guitar sat too far back (+2.5 dB on every guitar sound), some strings were in your face (all -1.5 dB, the brightest another -1 dB, the harp -5 dB, a softer body EQ) */
/* the strings' wooden body: on for the orchestral strings, flat for the string machines and synths */
const STR_BODY=['philly','violins','pstr','pstrhi','pizz'];
function strBody(){if(!M.hsBody)return;const on=STR_BODY.includes(sndId('hstr')),t=ctx.currentTime;[2,-1.5,1,-3].forEach((g,i)=>M.hsBody[i].gain.setTargetAtTime(on?g:0,t,.05))}
function applySounds(){try{applyTone('hstr')}catch(e){}if(!ctx||!M.gHP)return;const t=ctx.currentTime,P=gtrP();hookFx();strBody();if(M.lPP)M.lPP.gain.setTargetAtTime(kn('lead','echo',.2)*.42,t,.05);if(M.keysPh)M.keysPh.gain.setTargetAtTime(({strings:.75,pad:.4,rhodes:.3,wurli:.25})[keysKind()]||0,t,.05);PL.forEach(p=>{M[p].gain.setTargetAtTime(partGain(p),t,.05);setLPF(p)});
  /* v1.0 WARMER: keep the strings' fundamental (low cut lower), a softer presence peak */M.gHP.frequency.setTargetAtTime(P.hp*GW.hp,t,.03);M.gPk.frequency.setTargetAtTime(P.pk[0],t,.03);M.gPk.gain.setTargetAtTime(P.pk[1]+GW.pk+(gPickV()-.5)*14,t,.03);M.gLP.frequency.setTargetAtTime(P.lp,t,.03);
  {const pu0=P.pu||[.2,-.35],pu=[pu0[0],pu0[1]*GW.pu],db=kn('chank','dbl',P.dbl??.22);if(M.gPuD){M.gPuD.delayTime.setTargetAtTime(pu[0]/1000,t,.02);M.gPuG.gain.setTargetAtTime(pu[1],t,.02)}if(M.gDblG){M.gDblG.gain.setTargetAtTime(db,t,.05);if(M.gPanL.pan){M.gPanL.pan.setTargetAtTime(-.32*Math.min(1,db*1.8),t,.05);M.gPanR.pan.setTargetAtTime(.5,t,.05)}}}
  {const AM=gtrAmp();if(M.gPre){M.gPre.gain.setTargetAtTime(AM.pre,t,.03);M.gScoop.gain.setTargetAtTime(AM.scoop,t,.03);M.gPres.gain.setTargetAtTime(AM.pres,t,.03);M.gLP1.frequency.setTargetAtTime(AM.lp,t,.03);if(M.gPost)M.gPost.gain.setTargetAtTime(.6*AM.out,t,.03)}}
  {const ph=kn('chank','phaser',P.ph||0),ch=kn('chank','chorus',Math.max(P.ch?P.ch[1]:.12,gtrAmp().ch||0));M.gPhW.gain.setTargetAtTime(ph,t,.03);M.gChD.gain.setTargetAtTime(P.ch&&kn('chank','chorus',null)==null?P.ch[0]:.001+.004*ch,t,.03);M.gChW.gain.setTargetAtTime(ch,t,.03)}setWah();
  const SP=strP();miPost({ev:'cfg',gtr:{...P.g,ring:P.g.ring*kn('chank','ring',1),b:clamp(P.g.b*GW.b+(gPickV()-.5)*.2,.15,.99),mb:P.g.mb*GW.mb,damp:P.g.damp*GW.damp,st:P.g.st*GW.st,pos:P.g.pos??GW.pos,pnz:GW.pnz,pgain:GW.pgain,bend:GW.bend,tune:GW.tune,pick:(.25+1.5*gPickV())*GW.pick,sus:GW.sus},hsP:SP.hsP||{a:.07,reg:.75,vib:.18,g:2.2},ens:SP.ens||MICFG[S.era].ens})}

/* ---------- percussion sets (rendered once per key, like the drum kits) ---------- */
const PERC_V=new Set(['congaH','congaL','cb','sh','tb']);const PKITS={};
function percKit(){return percKitBy(percKind())}
function percKitBy(n){const id=n+'|'+S.key;if(PKITS[id])return PKITS[id];const K=renderPerc(n),B={};
  for(const k in K){const b=ctx.createBuffer(1,K[k].length,ctx.sampleRate);b.getChannelData(0).set(K[k]);B[k]=b}return PKITS[id]=B}
function renderPerc(name){const sr=ctx.sampleRate,N=s=>Math.floor(sr*s),f=m=>440*Math.pow(2,(pcNear(S.key,m)-69)/12),K={};
  const drum=(m,dec,sweep,nz,tau)=>{const fr=f(m);return DSP.norm(DSP.mix([DSP.env(DSP.tone(N(dec*4),fr*sweep,fr,tau||.012),t=>Math.exp(-t/dec)),1],[DSP.env(DSP.bp(DSP.noise(N(.03)),2500,1.2),t=>Math.exp(-t/.004)),nz]),.9)};
  const bell=(fr,dec,parts)=>{const n=N(dec*5),a=new Float32Array(n);parts.forEach(([r,g,d])=>{for(let i=0;i<n;i++)a[i]+=Math.sin(2*Math.PI*fr*r*i/sr)*g*Math.exp(-i/sr/(dec*d))});return DSP.norm(a,.8)};
  const sh=(hp,a,d,len)=>DSP.norm(DSP.env(DSP.hp(DSP.noise(N(len)),hp),t=>Math.min(1,t/a)*Math.exp(-t/d)),.7);
  /* v0.225: the hand and wood sounds are struck resonators (Plaits' modal engine), shakers and jingles are particles */
  const MD=(m,o)=>DSP.norm(PLAITS.modal(sr,{f:f(m),...o}),.9),PT=o=>DSP.norm(PLAITS.particles(sr,o),.8);
  const conga=(m,o)=>MD(m,{stiff:-.035,decay:.16,qloss:.72,bright:.55,pos:.18,bend:.06,bendT:.012,click:.6,clickHz:2500,mallet:.005,len:.6,...o});
  if(name==='congas'){K.congaH=conga(64,{decay:.13});K.congaL=conga(57,{decay:.2});K.sh=PT({len:.12,decay:.035,att:.004,density:9,bands:[[7200,3],[9800,4,.6]],hiss:.04})}
  else if(name==='bongos'){K.congaH=conga(74,{decay:.06,bright:.65,click:.8,bend:.09,len:.35});K.congaL=conga(69,{decay:.08,bright:.6,click:.7,bend:.08,len:.4})}
  else if(name==='808'){K.congaH=drum(62,.17,1.02,0);K.congaL=drum(55,.22,1.02,0);K.sh=sh(7000,.001,.012,.08)}
  else if(name==='timbales'){/* metal shells: a stiffer, ringing head with a bright stick, and a modal cowbell */
   const tb=m=>MD(m,{stiff:.012,decay:.22,qloss:.8,bright:.75,pos:.31,bend:.03,click:.7,clickHz:6000,mallet:.003,len:.9});K.congaH=tb(72);K.congaL=tb(65);
   K.cb=MD(81,{stiff:.18,decay:.09,qloss:.9,bright:.8,pos:.4,modes:8,click:.35,clickHz:5000,mallet:.002,len:.45})}
  else if(name==='agogo'){const ag=(m,d)=>MD(m,{stiff:.35,decay:d,qloss:.75,bright:.7,pos:.13,modes:6,click:.25,clickHz:7000,mallet:.0015,len:.8});K.congaH=ag(81,.16);K.congaL=ag(76,.18);K.cb=ag(84,.12)}
  else if(name==='claves'){/* hard wood: few partials far apart, very short */
   K.congaH=MD(91,{stiff:.6,decay:.03,qloss:.6,bright:.5,pos:.22,modes:4,click:.4,clickHz:8000,mallet:.001,len:.15});
   K.congaL=MD(79,{stiff:.45,decay:.045,qloss:.55,bright:.45,pos:.3,modes:5,click:.5,clickHz:4000,mallet:.0015,len:.2});
   K.cb=MD(86,{stiff:.5,decay:.035,qloss:.6,bright:.55,pos:.27,modes:4,click:.45,clickHz:6000,mallet:.001,len:.18})}
  else if(name==='cabasa'){/* beads on metal: dense dust through high bands */
   K.sh=PT({len:.18,decay:.05,att:.012,density:24,densEnv:1,bands:[[5200,2.5],[7600,3,.8],[10400,4,.5]],hiss:.08});K.tb=PT({len:.35,decay:.12,att:.02,density:18,densEnv:1,bands:[[4800,2],[7000,3,.7]],hiss:.06})}
  else if(name==='tamb'){/* jingles: sparse metal dust through ringing bands, plus the slap of the frame */
   K.sh=DSP.norm(DSP.mix([PT({len:.3,decay:.07,att:.002,density:6,bands:[[3900,22],[5650,25,.8],[7400,28,.6],[9200,30,.4]]}),1],[MD(62,{stiff:-.02,decay:.02,qloss:.6,bright:.4,modes:6,click:.3,len:.08}),.25]),.75);
   K.tb=PT({len:.45,decay:.16,att:.004,density:5,bands:[[3900,26],[5650,28,.8],[7400,30,.6]]})}
  else if(name==='syndrum'){K.congaH=drum(69,.3,2,0,.12);K.congaL=drum(62,.35,2,0,.12);K.cb=drum(81,.15,1.5,0,.05)}
  /* v1.1 A7 new sets, all synthesized */
  else if(name==='triangle'){const tri=(dec)=>bell(2650,dec,[[1,1,1],[2.76,.5,.7],[5.4,.3,.5],[8.93,.16,.35]]);K.cb=tri(.7);K.congaH=tri(.06);K.congaL=tri(.18);K.sh=tri(.04)}
  else if(name==='guiro'){const tk=DSP.env(DSP.bp(DSP.noise(N(.012)),3300,3),t=>Math.exp(-t/.0016)),scr=(len,rate)=>{const a=new Float32Array(N(len+.02));for(let s=0;s<len;s+=1/rate){const o=Math.floor(s*sr),g=.2+.8*Math.sin(Math.PI*s/len);for(let i=0;i<tk.length&&o+i<a.length;i++)a[o+i]+=tk[i]*g}return DSP.norm(a,.7)};
   K.sh=scr(.09,95);K.tb=scr(.22,70);K.congaH=scr(.06,110);K.congaL=scr(.16,60)}
  else if(name==='snaps'){const snap=(fc,dec)=>DSP.norm(DSP.mix([DSP.env(DSP.bp(DSP.noise(N(.05)),fc,2.2),t=>Math.exp(-t/dec)),1],[DSP.env(DSP.tone(N(.03),1150,1100,.002),t=>Math.exp(-t/.006)),.25]),.85);K.congaH=snap(2600,.009);K.congaL=snap(2000,.012);K.sh=snap(3200,.006)}
  else if(name==='vibra'){const rat=(len,g0)=>{const a=new Float32Array(N(len+.05));let s=0,iv=.018;const ck=DSP.env(DSP.bp(DSP.noise(N(.008)),2600,4),t=>Math.exp(-t/.0018));while(s<len){const o=Math.floor(s*sr),g=g0*Math.exp(-s/(len*.45));for(let i=0;i<ck.length&&o+i<a.length;i++)a[o+i]+=ck[i]*g;s+=iv;iv*=1.035}return DSP.norm(a,.75)};K.cb=rat(.9,1);K.congaH=rat(.35,1);K.congaL=rat(.55,1)}
  else if(name==='gclaps'){const crowd=(n,spread,warm)=>{const a=new Float32Array(N(spread+.09));for(let k=0;k<n;k++){const o=Math.floor(Math.random()*spread*sr),g=.45+.55*Math.random(),fc=warm+Math.random()*1500,c=DSP.env(DSP.bp(DSP.noise(N(.05)),fc,1.3),t=>Math.exp(-t/(.008+.006*Math.random())));for(let i=0;i<c.length&&o+i<a.length;i++)a[o+i]+=c[i]*g}return DSP.norm(a,.85)};K.congaH=crowd(14,.028,900);K.congaL=crowd(9,.022,700);K.cb=crowd(20,.035,1000)}
  else if(name==='whistle'){const wh=(fr,len)=>{const n=N(len),a=new Float32Array(n);let ph=0;for(let i=0;i<n;i++){const t=i/sr,fl=Math.sin(2*Math.PI*31*t);ph+=2*Math.PI*fr*(1+.01*fl)/sr;const env=Math.min(1,t/.012)*Math.min(1,Math.max(0,len-t)/.03);a[i]=(Math.sin(ph)*.9+(Math.random()*2-1)*.05)*env*(.72+.28*fl)}return DSP.norm(a,.55)};K.congaH=wh(3050,.16);K.congaL=wh(2560,.2);K.cb=wh(2800,.38)}
  return K}
/* v1.1 one hit from any percussion set, on the percussion bus (the party moves use it) */
function partyHit(set,v,t,vel,pan){if(!ctx||!M.perc)return;try{const K=percKitBy(set),b=K[v];if(!b)return;const s=ctx.createBufferSource(),g=G(.55*(vel||1));s.buffer=b;let out=g;if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;g.connect(p);out=p}s.connect(g);out.connect(M.perc);s.start(t)}catch(e){}}

/* ---------- keyboard voices (Rhodes and piano are in 42-voices.js) ---------- */
function bus(name,make){if(!M[name])M[name]=make();return M[name]}
const tremBus=(name,rate,depth,pan)=>bus(name+(M._dest?'L':''),()=>{const dest=M._dest||M.keys;const g=G(1),l=osc('sine',rate,0),lg=G(depth);l.connect(lg).connect(g.gain);l.start();let out=g;
  if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner(),pl=G(pan);l.connect(pl).connect(p.pan);g.connect(p);out=p}out.connect(dest);return g});
function wurliChord(t,notes,len,vel){const pk=vel*.75,dest=tremBus('wurli',5.5,.25);
  notes.forEach(m=>{const fr=mtof(m),c=osc('sine',fr,t),mo=osc('sine',fr,t),mg=G(0),end=t+len+.4;mg.gain.setValueAtTime(fr*2.2,t);mg.gain.setTargetAtTime(fr*.4,t+.002,.12);mo.connect(mg).connect(c.frequency);
   const sh=ctx.createWaveShaper();sh.curve=M.bassSh.curve;const g=G(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.003);g.gain.setTargetAtTime(pk*.4,t+.01,.4);g.gain.setTargetAtTime(0,t+len,.06);
   c.connect(sh).connect(g).connect(dest);c.start(t);mo.start(t);c.stop(end);mo.stop(end)})}
function dxChord(t,notes,len,vel){const pk=vel*.7;
  notes.forEach(m=>{const fr=mtof(m),c=osc('sine',fr,t),mo=osc('sine',fr,t),mg=G(0),ti=osc('sine',fr*14,t),tg=G(0),end=t+len+.6;
   mg.gain.setValueAtTime(fr*.9,t);mg.gain.setTargetAtTime(fr*.15,t+.002,.5);tg.gain.setValueAtTime(fr*3,t);tg.gain.setTargetAtTime(0,t+.001,.02);mo.connect(mg).connect(c.frequency);ti.connect(tg).connect(c.frequency);
   const g=G(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.001);g.gain.setTargetAtTime(pk*.4,t+.005,.8);g.gain.setTargetAtTime(0,t+len,.15);
   c.connect(g).connect(M.ensIn);[c,mo,ti].forEach(o=>{o.start(t);o.stop(end)})})}
function clavChord(t,notes,len,vel){const pk=vel*1.3;
  notes.forEach((m,i)=>{const s=ctx.createBufferSource();s.buffer=ks(m,.95,.997,.8);const hp=BQ('highpass',250,.7),pkq=BQ('peaking',1800,1.4),g=G(0);pkq.gain.value=8;
   g.gain.setValueAtTime(pk,t);g.gain.setTargetAtTime(0,t+len,.03);s.connect(hp).connect(pkq).connect(g).connect(M.keys);s.start(t+i*.003);s.stop(t+len+.3)})}
function organChord(t,notes,len,vel){const pk=vel*.5,dest=tremBus('leslie',5.8,.12,.45);
  notes.forEach(m=>{const fr=mtof(m),g=G(0),end=t+len+.1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.005);g.gain.setTargetAtTime(0,t+len,.03);g.connect(dest);
   [[1,.5],[2,.35],[3,.2],[4,.15]].forEach(([h,a])=>{const o=osc('sine',fr*h,t),og=G(a);o.connect(og).connect(g);o.start(t);o.stop(end)});
   const p=osc('sine',fr*3,t),pg=G(0);pg.gain.setValueAtTime(.25,t);pg.gain.setTargetAtTime(0,t+.002,.15);p.connect(pg).connect(g);p.start(t);p.stop(end)});
  const n=noiseSrc(t,.006),ng=G(.04);n.connect(ng).connect(dest)}
function vibesChord(t,notes,len,vel){const pk=vel*.6,dest=tremBus('vtrem',4.6,.32);
  notes.forEach(m=>{const fr=mtof(m),end=t+len+1.6;[[1,1,1.2],[4,.3,.35],[10,.06,.05]].forEach(([h,a,d])=>{if(fr*h>14000)return;const o=osc('sine',fr*h,t),g=G(0);g.gain.setValueAtTime(pk*a,t);g.gain.setTargetAtTime(0,t+.001,d);g.gain.setTargetAtTime(0,t+len+.3,.3);o.connect(g).connect(dest);o.start(t);o.stop(end)})})}
function brassChord(t,notes,len,vel){const pk=vel*.3;
  notes.forEach(m=>{const fr=mtof(m),f=BQ('lowpass',fr*1.5,.8),g=G(0),end=t+len+.4;f.frequency.setValueAtTime(fr*1.5,t);f.frequency.linearRampToValueAtTime(fr*7,t+.05);f.frequency.setTargetAtTime(fr*3.5,t+.05,.2);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+.015);g.gain.setTargetAtTime(pk*.7,t+.02,.2);g.gain.setTargetAtTime(0,t+len,.08);
   [-7,7].forEach(dt=>{const o=osc('sawtooth',fr,t);o.detune.value=dt;o.frequency.setValueAtTime(fr*.95,t);o.frequency.exponentialRampToValueAtTime(fr,t+.05);o.connect(f);o.start(t);o.stop(end)});f.connect(g).connect(M._dest||M.keys)});
  breath(t,M._dest||M.keys,vel)}
const KEYFN={wurli:wurliChord,dxep:dxChord,clav:clavChord,organ:organChord,vibes:vibesChord,brass:brassChord};

/* ---------- one-shot voices for the string presets ---------- */
/* harp string: triangle body + a quiet octave, a fast pluck and a ring that darkens as it fades, exactly in tune */
function harpNote(t,m,vel,secs){const f=mtof(m),o1=osc('triangle',f,t),o2=osc('sine',f*2,t),g2=G(.22),lp=BQ('lowpass',Math.min(11000,f*9),.5),g=G(0);
  lp.frequency.setValueAtTime(Math.min(11000,f*9),t);lp.frequency.exponentialRampToValueAtTime(Math.max(500,f*2.2),t+secs*.5);
  o1.connect(lp);o2.connect(g2).connect(lp);lp.connect(g).connect(M.hstr);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.003);g.gain.setTargetAtTime(0,t+.003,secs*.28);
  o1.start(t);o2.start(t);o1.stop(t+secs);o2.stop(t+secs)}
function pluckNote(t,m,bright,loss,secs,vel){const s=ctx.createBufferSource();s.buffer=ks(m,bright,loss,secs);const g=G(vel),lp=BQ('lowpass',3500,.6);s.connect(lp).connect(g).connect(M.hstr);s.start(t);s.stop(t+secs)}
function bellNote(t,m,vel){const fr=mtof(m),c=osc('sine',fr,t),mo=osc('sine',fr*3.5,t),mg=G(0),g=G(0);mg.gain.setValueAtTime(fr*2.5,t);mg.gain.setTargetAtTime(fr*.2,t,.3);mo.connect(mg).connect(c.frequency);
  g.gain.setValueAtTime(vel,t);g.gain.setTargetAtTime(0,t,.6);c.connect(g).connect(M.hstr);[c,mo].forEach(o=>{o.start(t);o.stop(t+2.5)})}
/* orchestra hit: brass and strings on the chord, a noise burst and a timpani, all at once */
function orchHit(t,ci,lv){lv=lv??1;const notes=chordNotes(ci,55,true),f=BQ('lowpass',6000,.7),g=G(0);f.frequency.setValueAtTime(6000,t);f.frequency.setTargetAtTime(1500,t+.02,.12);
  const out=G(lv);out.connect(M.hstr);g.gain.setValueAtTime(.09,t);g.gain.setTargetAtTime(0,t+.04,.14);f.connect(g).connect(out);
  [...notes,notes[0]+12,notes[0]-12].forEach(m=>[-9,9].forEach(dt=>{const o=osc('sawtooth',mtof(m),t);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+.8)}));
  const n=noiseSrc(t,.06),nb=BQ('bandpass',1000,.8),ng=G(.15);ng.gain.setTargetAtTime(0,t,.02);n.connect(nb).connect(ng).connect(out);
  const ti=osc('sine',mtof(notes[0]-24),t),tg=G(.3);tg.gain.setTargetAtTime(0,t,.25);ti.connect(tg).connect(out);ti.start(t);ti.stop(t+1.2)}

/* ---------- contemporary hook synths (nu-disco, French house, indie dance), played on the hook channel ---------- */
function hookAmp(t,len,a,peak,sus,rel){const g=G(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(peak*sus,t+a,.12);g.gain.setTargetAtTime(0,t+Math.max(len,a+.02),rel);g.connect(M.lead);return g}
const HOOK_SYN={
 /* supersaw: seven detuned saws plus a sub saw, through a filter that blooms open */
 supersaw(t,m,len){const f=mtof(m),end=t+len+.6,lp=BQ('lowpass',f*2,.7);lp.frequency.setValueAtTime(f*2,t);lp.frequency.linearRampToValueAtTime(f*10,t+.012);lp.frequency.setTargetAtTime(f*4,t+.02,.3);
  lp.connect(hookAmp(t,len,.006,.11,.65,.09));[-26,-15,-6,0,7,16,25].forEach(c=>{const o=osc('sawtooth',f,t);o.detune.value=c;o.connect(lp);o.start(t);o.stop(end)});const s=osc('sawtooth',f/2,t),sg=G(.5);s.connect(sg).connect(lp);s.start(t);s.stop(end)},
 /* French filter: a root-fifth-octave saw stab, resonant filter snapping open */
 filter(t,m,len){const f=mtof(m),end=t+len+.5,lp=BQ('lowpass',f,7);lp.frequency.setValueAtTime(f*.9,t);lp.frequency.exponentialRampToValueAtTime(f*12,t+.06);lp.frequency.setTargetAtTime(f*2.4,t+.07,.16);
  lp.connect(hookAmp(t,len,.004,.09,.7,.07));[m-12,m-5,m].forEach(n=>[-8,8].forEach(c=>{const o=osc('sawtooth',mtof(n),t);o.detune.value=c;o.connect(lp);o.start(t);o.stop(end)}))},
 /* PWM: a pulse wave whose width drifts, made from a saw minus a delayed copy of itself */
 pwm(t,m,len){const f=mtof(m),end=t+len+.5,out=hookAmp(t,len,.01,.13,.75,.1),lp=BQ('lowpass',f*5,.9);lp.connect(out);
  [-6,6].forEach(c=>{const o=osc('sawtooth',f,t);o.detune.value=c;const d=ctx.createDelay(.05);d.delayTime.value=.5/f;const l=osc('sine',.8,t),lg=G(.32/f);l.connect(lg).connect(d.delayTime);const inv=G(-1);o.connect(lp);o.connect(d).connect(inv).connect(lp);[o,l].forEach(x=>{x.start(t);x.stop(end)})})},
 /* FM pluck: bright two-operator pluck, cosmic-disco style */
 fmpluck(t,m,len){const f=mtof(m),end=t+Math.max(len,.3)+.8,c=osc('sine',f,t),mo=osc('sine',f*2,t),mg=G(0);mg.gain.setValueAtTime(f*6,t);mg.gain.setTargetAtTime(f*.4,t+.001,.07);mo.connect(mg).connect(c.frequency);
  const g=G(0);g.gain.setValueAtTime(.2,t);g.gain.setTargetAtTime(0,t+.002,.28);g.gain.setTargetAtTime(0,t+Math.max(len,.1),.06);const sub=osc('sine',f/2,t),sg=G(.3);sub.connect(sg).connect(g);c.connect(g).connect(M.lead);[c,mo,sub].forEach(o=>{o.start(t);o.stop(end)})},
 /* chip: a square lead crushed to 4 bits, with a late vibrato */
 chip(t,m,len){const f=mtof(m),end=t+len+.3,o=osc('square',f,t),v=osc('sine',6,t),vg=G(0);vg.gain.setValueAtTime(0,t+.15);vg.gain.linearRampToValueAtTime(f*.012,t+.35);v.connect(vg).connect(o.frequency);
  if(!M.crushCurve){const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/127.5-1;c[i]=Math.round(x*7)/7}M.crushCurve=c}const sh=ctx.createWaveShaper();sh.curve=M.crushCurve;
  const pre=G(.8),lp=BQ('lowpass',7000,.7);o.connect(pre).connect(sh).connect(lp).connect(hookAmp(t,len,.002,.07,.85,.04));[o,v].forEach(x=>{x.start(t);x.stop(end)})},
 /* sync lead: a saw with a screaming resonant sweep, the hard-sync zap */
 sync(t,m,len){const f=mtof(m),end=t+len+.5,lp=BQ('lowpass',f*9,12);lp.frequency.setValueAtTime(f*9,t);lp.frequency.setTargetAtTime(f*2.2,t+.004,.09);lp.connect(hookAmp(t,len,.004,.1,.7,.08));
  [0,9].forEach(c=>{const o=osc('sawtooth',f,t);o.detune.value=c;o.connect(lp);o.start(t);o.stop(end)})},
 /* house stab: a quartal chord (fourths) stab, the classic deep house organ hit */
 stab(t,m,len){const l=Math.min(Math.max(len,.12),.32),end=t+l+.4,lp=BQ('lowpass',mtof(m)*4,1);lp.connect(hookAmp(t,l,.003,.075,.35,.05));
  [m-12,m-7,m-2,m].forEach(n=>{['square','sawtooth'].forEach((w,i)=>{const o=osc(w,mtof(n),t);o.detune.value=i?7:-7;o.connect(lp);o.start(t);o.stop(end)})})}};

/* ---------- research-based lead synths (v0.137) ---------- */
Object.assign(HOOK_SYN,{
 /* fuzz fourths: two saws a perfect fourth apart, band-passed and driven like a guitar pedal */
 fourths(t,m,len){const f=mtof(m),end=t+len+.4,bp=BQ('bandpass',f*3,.9),sh=ctx.createWaveShaper();sh.curve=driveCurve(6);const pre=G(1.6),lp=BQ('lowpass',4200,.7);
  bp.connect(pre).connect(sh).connect(lp).connect(hookAmp(t,len,.004,.12,.8,.06));[[m,0],[m+5,-6],[m+5,6]].forEach(([n,c])=>{const o=osc('sawtooth',mtof(n),t);o.detune.value=c;o.connect(bp);o.start(t);o.stop(end)})},
 /* vox humana: a soft brass/choir pad, detuned saws swelling through a slow filter, a little vibrato */
 voxhum(t,m,len){const f=mtof(m),end=t+len+.9,lp=BQ('lowpass',f*1.5,.8);lp.frequency.setValueAtTime(f*1.5,t);lp.frequency.linearRampToValueAtTime(f*4.5,t+.12);lp.frequency.setTargetAtTime(f*3,t+.15,.4);
  lp.connect(hookAmp(t,len,.06,.1,.8,.35));const v=osc('sine',5.2,t),vg=G(0);vg.gain.setValueAtTime(0,t+.2);vg.gain.linearRampToValueAtTime(7,t+.6);v.connect(vg);
  [-14,-4,5,13].forEach(c=>{const o=osc('sawtooth',f,t);o.detune.value=c;vg.connect(o.detune);o.connect(lp);o.start(t);o.stop(end)});v.start(t);v.stop(end)},
 /* bleep: a bright narrow pulse with a short decay, the classic disco bleep */
 bleep(t,m,len){const f=mtof(m),l=Math.min(len,.35),end=t+l+.3,hp=BQ('highpass',f*.8,.7),lp=BQ('lowpass',f*8,1.2);hp.connect(lp).connect(hookAmp(t,l,.002,.09,.45,.06));
  const o=osc('square',f,t),o2=osc('square',f*2.002,t),g2=G(.25);o.connect(hp);o2.connect(g2).connect(hp);[o,o2].forEach(x=>{x.start(t);x.stop(end)})},
 /* talk box: a saw through two vowel formants that move from 'ah' to 'oo', with a little drive */
 talk(t,m,len){const f=mtof(m),end=t+len+.4,out=hookAmp(t,len,.01,.15,.8,.08),sh=ctx.createWaveShaper();sh.curve=driveCurve(2.5);sh.connect(out);
  const fA=BQ('bandpass',800,6),fB=BQ('bandpass',1250,7),gB=G(.7);fA.connect(sh);fB.connect(gB).connect(sh);
  fA.frequency.setValueAtTime(800,t);fA.frequency.linearRampToValueAtTime(380,t+Math.max(.15,len*.8));fB.frequency.setValueAtTime(1250,t);fB.frequency.linearRampToValueAtTime(850,t+Math.max(.15,len*.8));
  const o=osc('sawtooth',f,t),g=G(3);o.connect(g);g.connect(fA);g.connect(fB);o.start(t);o.stop(end)},
 /* FM harp: digital FM pluck with a long ringing decay, for arpeggios and sequences */
 harp(t,m,len){const f=mtof(m),end=t+1.6,c=osc('sine',f,t),mo=osc('sine',f,t),mg=G(0);mg.gain.setValueAtTime(f*2.4,t);mg.gain.setTargetAtTime(f*.15,t+.001,.12);mo.connect(mg).connect(c.frequency);
  const c2=osc('sine',f*2,t),g2=G(.18),g=G(0);g.gain.setValueAtTime(.17,t);g.gain.setTargetAtTime(0,t+.002,.45);c2.connect(g2).connect(g);c.connect(g).connect(M.lead);[c,mo,c2].forEach(o=>{o.start(t);o.stop(end)})}});
/* ---------- powerful hook synths: wide, layered, with weight underneath ---------- */
function driveCurve(k){const key='dc'+k;if(!M[key]){const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(k*x)/Math.tanh(k)}M[key]=c}return M[key]}
const panTo=(v,dest)=>{if(!ctx.createStereoPanner)return dest;const p=ctx.createStereoPanner();p.pan.value=v;p.connect(dest);return p};
Object.assign(HOOK_SYN,{
 /* big supersaw: nine saws spread left and right, a square an octave down for weight */
 supersaw(t,m,len){const f=mtof(m),end=t+len+.7,lp=BQ('lowpass',f*3,.6);lp.frequency.setValueAtTime(f*3,t);lp.frequency.linearRampToValueAtTime(f*11,t+.03);lp.frequency.setTargetAtTime(f*7,t+.05,.4);
  const out=hookAmp(t,len,.01,.1,.8,.14);lp.connect(out);[-30,-21,-13,-6,0,6,13,21,30].forEach((c,i)=>{const o=osc('sawtooth',f,t);o.detune.value=c;o.connect(panTo((i%2?1:-1)*Math.min(.8,Math.abs(c)/32),lp));o.start(t);o.stop(end)});
  const s=osc('square',f/2,t),sg=G(.35);s.connect(sg).connect(lp);s.start(t);s.stop(end)},
 /* Reese: two saws beating against each other, a sub saw, a slowly moving filter */
 reese(t,m,len){const f=mtof(m),end=t+len+.6,lp=BQ('lowpass',f*3,1.2),l=osc('sine',.45,t),lg=G(700);l.connect(lg).connect(lp.detune);lp.connect(hookAmp(t,len,.012,.13,.85,.12));
  [[-18,-.6],[18,.6]].forEach(([c,pn])=>{const o=osc('sawtooth',f,t);o.detune.value=c;o.connect(panTo(pn,lp));o.start(t);o.stop(end)});const s=osc('sawtooth',f/2,t),sg=G(.6);s.connect(sg).connect(lp);s.start(t);s.stop(end);l.start(t);l.stop(end)},
 /* rave saw: stacked saws pushed through drive, then filtered: big and hard */
 ravesaw(t,m,len){const f=mtof(m),end=t+len+.5,pre=G(.9),sh=ctx.createWaveShaper();sh.curve=driveCurve(3);const lp=BQ('lowpass',f*7,.8);pre.connect(sh).connect(lp).connect(hookAmp(t,len,.004,.08,.75,.08));
  [-12,0,12].forEach(c=>{const o=osc('sawtooth',f,t);o.detune.value=c;o.connect(pre);o.start(t);o.stop(end)});const s=osc('square',f/2,t),sg=G(.5);s.connect(sg).connect(pre);s.start(t);s.stop(end)},
 /* FM brass: a brassy swell (FM) over a low saw, a synth horn section */
 fmbrass(t,m,len){const f=mtof(m),end=t+len+.6,c=osc('sine',f,t),mo=osc('sine',f,t),mg=G(0);[c,mo].forEach(o=>{o.frequency.setValueAtTime(f*.95,t);o.frequency.exponentialRampToValueAtTime(f,t+.05)});breath(t,M.lead,.09);mg.gain.setValueAtTime(f*.4,t);mg.gain.linearRampToValueAtTime(f*1.8,t+.06);mg.gain.setTargetAtTime(f*.9,t+.08,.25);mo.connect(mg).connect(c.frequency);
  const out=hookAmp(t,len,.03,.16,.8,.1);c.connect(out);const s=osc('sawtooth',f/2,t),lp=BQ('lowpass',f*2.2,.7),sg=G(.35);s.connect(lp).connect(sg).connect(out);[c,mo,s].forEach(o=>{o.start(t);o.stop(end)})}});

/* ---------- VINTAGE: the imperfections that make synths sound like a record ----------
   drift(): every note slightly off, slowly wandering like old oscillators (bass drifts less than the rest).
   vinyl(): crackle, surface noise and rumble under everything. Amount: S.vint (settings, 0..1). */
const vint=()=>S.vint??.35;
function drift(m,t,k){const v=vint()*(k??1);if(!v||m==null)return m;const tt=t||0;return m+v*(.07*Math.sin(tt*.57)+.04*Math.sin(tt*1.46+1)+(Math.random()-.5)*.06)}
function vinylOn(){if(!ctx||M.vinyl)return;const sr=ctx.sampleRate,n=sr*6,b=ctx.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let rb=0,hs=0;for(let i=0;i<n;i++){rb+=.002*((Math.random()*2-1)-rb);const w=Math.random()*2-1;hs=w-hs*.6;d[i]=rb*2.5+hs*.025}
   for(let k=0;k<70;k++){const at=Math.floor(Math.random()*n),amp=(.2+Math.random()*.8)*(Math.random()<.15?1:.35);for(let j=0;j<40&&at+j<n;j++)d[at+j]+=amp*(Math.random()*2-1)*Math.exp(-j/6)}}
  const s=ctx.createBufferSource();s.buffer=b;s.loop=true;const hp=BQ('highpass',25,.7);M.vinyl=G(0);s.connect(hp).connect(M.vinyl).connect(M.tapeLP);s.start();vinylLevel()}
function vinylLevel(){if(M.vinyl)M.vinyl.gain.setTargetAtTime(vint()*.09,ctx.currentTime,.1)}
/* a bow scraping the string at the start of a string note */
function bowNoise(t,len,vel){const n=noiseSrc(t,Math.min(len+.1,3)),bp=BQ('bandpass',2800,.7),g=G(0),v=(vel??1)*.035;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setTargetAtTime(v*.22,t+.06,.12);g.gain.setTargetAtTime(0,t+len,.08);n.connect(bp).connect(g).connect(M.hstr)}

/* breath at the start of a horn note */
function breath(t,dest,vel){const n=noiseSrc(t,.12),bp=BQ('bandpass',1500,1),g=G(0);g.gain.setValueAtTime((vel||.08)*.5,t);g.gain.setTargetAtTime(0,t+.005,.035);n.connect(bp).connect(g).connect(dest)}
