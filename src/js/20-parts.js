/* ---------- part writing ----------
   Each part plays from a small library of real patterns (written as text, one character per 16th),
   then the seed adds accents on top. Patterns are 2 bars (32 steps). balance() makes the parts interlock
   and keeps the loop from getting too busy. The 4th bar turnaround (fill, bass walk-up, chord push)
   is added at play time in 50-sequencer.js.

   Velocity strings: '.' = nothing, '1'..'9' = velocity 0.11..1.
   To add a beat: add an entry to DRUM_T[era]. To add a bass line: add one to BASS_LIB[style]. */
/* v0.181: WALKING, LONG ROOTS and PULSE PUMP were dropped in Wim's ratings; old saves map them to the nearest kept style */
const BASS_STYLES=['chic','funk','octave','italo','one','moog','offbeat','after','dub','evolve'];
/* pick a line: the first BASS_TIER lines of a style (KEEPs + research lines) 4 times out of 5 */
function bassLinePick(st,rf){const n=(typeof BASS_N0!=='undefined'&&BASS_N0[st])||(BASS_LIB[st]||BASS_LIB.chic).length,t=BASS_TIER[st]||n;return rf()<.8||t>=n?Math.floor(rf()*t):t+Math.floor(rf()*(n-t))}
const HOOK_KINDS=['riff','arp','acid'];const BASS_TONES=['round','moog','fm','steel'];const HOOK_TONES=['strings','juno','bell','pluck','square','saw'];
/* v1.0: SYNC BASS made way for WOBBLE BASS; grooves saved with it get the new one */const bassTone=()=>{const t=S.bassTone||ERA[S.era].btone;return t==='vasyncb'?'wobble':t};const hookTone=()=>hkMap(S.hookTone||ERA[S.era].htone);
const BASS_OLD={electro:'funk',acid:'funk',sparse:'dub',pedal:'one',funk16:'funk',long:'dub',gallop:'octave',smooth:'funk',held:'dub',pulse:'one'};
const bassStyle=()=>{const s=S.bassStyle||ERA[S.era].bass;return BASS_OLD[s]||s};
const hookKind=()=>S.hookKind||ERA[S.era].lead;
const PART_JOB={drums:'A classic beat for the era, played with real dynamics. Your seed adds rim accents. KIT switches 808, 909 and 707.',
  perc:'Shaker with a real push-pull feel, congas that stay out of the guitar\'s way, cowbell on your seed accents.',
  chank:'Tight funk 16ths: ringing chords, muted chops and dead-string scratches, down and up strokes. WAH toggles the wah.',
  keys:'Rhodes, house piano, pad or string machine, comping around the guitar. The 4th bar pushes the next chord early.',
  hstr:'Signposts: an echoed string stab on bar 1, a one-chord swell, a high line that answers the hook.'};
const vel=(str,s)=>{const c=str&&str[s%str.length];return c&&c!=='.'?(+c)/9:0};
function accents(seed){return seed.map((h,s)=>h&&(s%4===0||!seed[(s+31)%32]))}

/* drums: k kick, ch closed hat, oh open hat, sn snare, cp clap, rim, gh ghost snare. 16 chars repeat, 32 chars = two different bars */
/* beats. Lanes (digit = loudness 1-9, 16 or 32 steps): k kick, sn snare, cp clap, gh ghost snare, ch closed hat, ph pedal hat,
   ho half-open hat, oh open hat, rd ride, rim, rs reverse snare (swells INTO that step), lz laser zap.
   sw = the swing this style is played with, cf = where the clap sits against the snare in ms (minus = rushed ahead, plus = a flam behind).
   Sources: the Drums section of the Underground Disco doc (Earl Young, Tony Thompson, Attack Beat Dissected, MusicRadar). */
const DRUM_T={
 disco:[{n:'PHILLY',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.6.',ch:'7...7...7...7...',oh:'..9...9...9...9.',sn:'....9.......9...',gh:'..........3...............3....3..........3............3..3..3..',sw:.54},
  {n:'SIXTEENS',k:'9...9...9...96..9...9...9...9...9...9...9...96..9...9..69...96..',ch:'8484848484848484',sn:'....9.......9...',gh:'...............................3.......................3.......3',sw:.54},
  {n:'LUSH',k:'9...9...9...9...9...9...9...9..69...9...9...9...9...9...9...9...',ch:'74.474.474.474.4',oh:'..8...8...8...8.',sn:'....9.......9...',cp:'....6.......6...',gh:'..........3...............3...............3............3..3...3.',sw:.55},
  {n:'LIVE HATS',gh:'.......3...............3..3............3...............3.....3.3',k:'9...9...9...9...9...9...9...9..69...9...9...9...9...9...96..9...',ph:'5...............5...5...5...5...',ch:'..7.7.7.7.7.............',ho:'............8...',oh:'..............9...8...8...8...9.',sn:'....9.......9...',sw:.53},
  {n:'LOOSE',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',ch:'6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6...',sn:'....9.......9.......9......49...',cp:'....6.......6...',oh:'..............7.',gh:'.......3...............3..3............3...............3.....3.3',sw:.5},
  {n:'SATIN',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.6.',ch:'7.5.7.5.7.5.7.5.',oh:'..8...8...8...8.',sn:'....9.......9...',gh:'..........3............3..3...............3...............3..3..',sw:.54},
  {n:'POST-DISCO',k:'9...6...9...6.5.9...6...9...6...9...6...9...6.5.9...6...9..56.5.',ch:'9...9...9...9...',sn:'....9.......9...',cp:'....8.......8...',rs:'............7...',sw:.62,cf:-9},
  {n:'VELVET',k:'9...9...9...9...9...9...9...9..69...9...9...9...9...9...96..9...',ch:'6363636363636363',oh:'..............8...............8...............8.......8.......8.',sn:'....9.......9...',cp:'....6.......6...',sw:.55}],
 space:[{n:'COSMIC',k:'9.......9.......9.......9.....6.9.......9.......9.....6.9...6...',oh:'9...9...9...9...',ch:'..7...7...7...7.',sn:'....8.......8...',cp:'....8.......8...',lz:'9...............................',sw:.52,cf:-6},
  {n:'MUNICH',gh:'...............................3...........................3...3',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.9.',oh:'..8...8...8...8.',sn:'....8.......8...',sw:.5},
  {n:'GLITTER',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.7.',ch:'5.3.5.3.5.3.5.3.',oh:'..9...9...9...9.',cp:'....9.......9...',sw:.5},
  {n:'BALEARIC',k:'9.....6.9...9...9...9...9...9.5.9.....6.9...9...9...9...9..6..5.',ch:'6.4.6.4.6.4.6.4.',oh:'..7.......7.....',cp:'....9.......9...',sw:.55},
  {n:'DRIFT',k:'9.......9...9...9.......9...9.6.9.......9...9...9.....6.9...9...',ch:'5.3.5.3.5.3.5.3.',oh:'......6.......6.',cp:'....9.......9...',lz:'................9...............',sw:.53},
  {n:'STARGATE',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.7.',ch:'6363636363636363',cp:'....8.......8...',rim:'..4...4...4...4...4...4...4..44...4...4...4...4...4..4..4..4..4.',sw:.52},
  {n:'ORBIT',k:'9..6..9.9...9...9..6..9.9...9.6.9..6..9.9...9...9..6..9.9..69...',ch:'5.5.5.5.5.5.5.5.',oh:'..7.......7.....',cp:'....9.......9...',sw:.54}],
 house:[{n:'PARIS 909',k:'9...9...9...9...9...9...9...9.5.9...9...9...9...9...9...9.5.9.5.',ch:'5757575757575757',oh:'..8...8...8...8.',sn:'....9.......9...',cp:'....9.......9...',sw:.62,cf:-6},
  {n:'NU-DISCO',k:'9...9...9...9...9...9...9.6.9...9...9...9...9...9...9...9...9..6',ch:'5.3.5.3.5.3.5.3.',oh:'..7...7...7...7.',sn:'....8.......8...',cp:'....9.......9...',gh:'.......3.2.............3.2.............3.2.............3.2...3.2',sw:.56,cf:16},
  {n:'TUXEDO',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',ch:'7...7...7...7...',oh:'..9...9...9...9.',sn:'....9.......9...',cp:'....7.......7...',sw:.56},
  {n:'JACK',k:'9...9...9...9...9...9...9.7.9...9...9...9...9...9...9...9...9.99',oh:'..9...9...9...9.',cp:'....9.......9...',ch:'4.2.4.2.4.2.4.2.',sw:.58},
  {n:'GARAGE',k:'9...9...9...9...9...9...9...9..79...9...9...9...9...9.7.9...9...',ch:'7.3.7.3.7.3.7.3.',oh:'..9...9...9...9.',cp:'....9.......9...',sn:'....6.......6...',gh:'...3......3........3......3..3.....3......3........3...3..3.....',sw:.6},
  {n:'DEEP',k:'9...9...9...9...9...9...9...9..69...9...9...9...9...9...9.6.9...',ch:'..5...5...5...5.',oh:'..8.......8.....',cp:'....9.......9...',rim:'.......5.......5',sw:.58},
  {n:'GHETTO',k:'9..69...9..69...9..69...9...9...9..69...9..69...9..69...9..69.69',ch:'6.6.6.6.6.6.6.6.',cp:'....9.......9..7',sw:.56}]};
/* every beat in one list, for Sgt. Groove's cards: index -> template (with its era) */
const DRUM_ALL=Object.entries(DRUM_T).flatMap(([era,L])=>L.map(T=>({...T,era})));
/* v0.148: 10 more beats. Added after the first 22 so saved songs keep pointing at the same beat. */
const DRUM_X={
 disco:[{n:'BOOGIE',k:'9...9...9..69...9...9...9...9...9...9...9..69...9...9..69..69...',ch:'7.5.7.5.7.5.7.5.',sn:'....9.......9...',gh:'.3.....3..3....3.3.....3..3......3.....3..3....3.3.....3..3..3.3',sw:.58},
  {n:'STRUT',k:'9...9...9...9...9...9...96..9...9...9...9...9...9...9...9...96..',ch:'8.8.8.8.8.8.8.8.',oh:'..............9...............9...............9.......9.......9.',sn:'....9.......9...',cp:'....7.......7...',rim:'...5......5.....',sw:.56},
  {n:'SHUFFLE FUNK',k:'9...9..69...9.6.9...9...9...9.6.9...9..69...9.6.9...9..69..69.6.',ch:'7575757575757575',sn:'....9.......9...',gh:'.......4.4.....4.........4.....4.......4.4.....4.4.....4.4.....4',sw:.6}],
 space:[{n:'NEBULA',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.....9.',ch:'..6...6...6...6.',ph:'6.4.6.4.6.4.6.4.',cp:'....9.......9...',lz:'..............................9.',sw:.52},
  {n:'SKYLINE',k:'9.......9.......9.......9...6...9.......9.......9.....6.9.......',ch:'7.4.7.4.7.4.7.4.',oh:'..7...7...7...7.',sn:'....8.......8...',cp:'....8.......8...',sw:.52},
  {n:'SUNDOWN',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..79...',ch:'8484848484848484',oh:'..7...7...7...7.',cp:'....9.......9...',gh:'...............................3.......................3.......3',sw:.5}],
 house:[{n:'ROLLER',k:'9...9...9...9...9...9...9...9..99...9...9...9...9...9...9..99...',ch:'4.2.4.2.4.2.4.2.',oh:'..9...9...9...9.',cp:'....9.......9...',sw:.58},
  {n:'FILTER HOUSE',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',ch:'7373737373737373',oh:'..8...8...8...8...8...8...8...8...8...8...8...8...8...8...8..8..',cp:'....9.......9...',sn:'....5.......5...',sw:.6,cf:8},
  {n:'SHUFFLE HOUSE',k:'9...9...9...9...9...9...9...9.7.9...9...9...9...9..7....9...9.7.',ch:'6.46.46.46.46.4.',oh:'..7...7...7...7.',cp:'....9.......9...',sw:.64},
  {n:'CHAMPAGNE',k:'9...9...9...9...9...9...9...9.6.9...9...9...9...9...9...9.6.9...',ch:'7373737373737373',oh:'..8...8...8...8.',cp:'....9.......9...',sn:'....5.......5...',gh:'.......3...............3...............3...............3..3.....',sw:.6}]};
Object.entries(DRUM_X).forEach(([era,L])=>L.forEach(T=>{DRUM_T[era].push(T);DRUM_ALL.push({...T,era})}));
const MOTIFS=[[0,12],[7,10,12],[12,10,7],[0,0,12,10],[3,5,7,5],[12,12,10,12],[7,7,10],[0,3,0,12],[12],[7,12,7]];
const MOTIF_NAMES=['OCTAVE POP','RISING THREE','FALLING THREE','CALL & ANSWER','STEP DANCE','HIGH STAB','REPEATER','BOUNCE','ONE NOTE','FIFTH JUMP'];
const spec=p=>S.players[p]&&S.players[p].spec||null;
const STR_STYLES=['swell','stab','offbeat','trem','ost','line','falls','held','susrep',
 'bloom','pushed','dotted','clave','answer','climb','descend','octpulse','tremrise','tremgate','rain','offfalls','swellhit','fastost','slowost','twostabs','roll','runs','swelldrop','counter','quarter','discooct','callswell',
 /* v1.0 styles added after the first 32 keep their own number: a STYLE knob value below 1 still means one of the first 32 */
 'pedal'];const STR_N0=32,strByK=k=>STR_STYLES[k>=1?Math.min(STR_STYLES.length-1,Math.round(k)):Math.min(STR_N0-1,Math.floor(k*STR_N0))],strKOf=i=>i<STR_N0?(i+.5)/STR_N0:i;
/* written disco hooks: [step, scale degree (0 = key root, 7 = an octave up), length in 16ths] over 2 bars, with room to breathe.
   snd: the lead tones that suit the phrase. The hook plays once every 2, 4 or 8 bars (S.hookEvery). */
/* v0.192 HOOKS, rebuilt: 32 cards in five roles (STAB, RIFF, ARP, LINE, CALL), each a classic disco move written in CHORD TONES so it always fits the chords.
   Bar 2 answers bar 1, bar 4 turns around, and every card leaves room. Each comes with its own sounds and echo, and in three versions (main, sparse, busy). */
const HOOK_LIB=[
 /* v0.194: 8 cards per role, grouped: STAB, RIFF, ARP, LINE, CALL, MELODY. MELODY notes may carry a 5th value: scale steps up or down from that chord note */
 {n:'STRUT STAB',r:'STAB',d:'offbeat chord hits, classic disco style',mode:'chord',ev:[[6,4,1,'a'],[14,4,1],[22,4,1,'a'],[27,4,1],[30,5,1],[38,4,1,'a'],[46,4,1],[54,4,1,'a'],[58,5,1],[62,6,1,'a']],snd:['stab','vaobstab','fmstab'],echo:0.15},
 {n:'FRENCH CHOP',r:'STAB',d:'a chopped chord, French house',mode:'chord',ev:[[0,2,1],[1,2,1],[3,2,1,'a'],[6,2,1],[9,2,1],[11,2,1,'a'],[14,2,1],[16,3,1],[17,3,1],[19,3,1,'a'],[22,3,1],[25,3,1],[27,3,1,'a'],[32,2,1],[33,2,1],[35,2,1,'a'],[38,2,1],[41,2,1],[43,2,1,'a'],[46,2,1],[48,2,1],[49,2,1],[51,2,1,'a'],[54,4,1],[56,4,1],[58,5,1,'a'],[60,5,1],[62,6,1]],snd:['vapluck','stab','vaobstab'],echo:0.1},
 {n:'PUSHED HITS',r:'STAB',d:'hits a 16th before the beat',mode:'chord',ev:[[3,4,1,'a'],[7,4,1],[11,3,1],[19,4,1,'a'],[23,4,1],[27,5,1],[30,4,1],[35,4,1,'a'],[39,4,1],[43,3,1],[51,4,1,'a'],[55,5,1],[57,6,1],[59,5,1],[61,4,1],[63,3,1]],snd:['vaobstab','stab','fmstab'],echo:0.12},
 {n:'BRASS FALL',r:'STAB',d:'a brass hit that falls away',mode:'chord',ev:[[0,6,2,'a'],[4,5,1],[6,4,1],[24,6,2,'a'],[28,5,1],[30,4,1],[32,6,2,'a'],[36,5,1],[38,4,1],[48,6,2,'a'],[52,5,1],[54,4,1],[56,6,2,'a'],[60,7,1],[62,6,1,'a']],snd:['vabrass','fmhorn','vaobstab'],echo:0.2},
 {n:'DUB STAB',r:'STAB',d:'one chord, left to echo',mode:'chord',ev:[[2,4,2],[22,4,1],[34,4,2],[50,4,1],[58,5,2,'a']],snd:['stab','fmorgan','vapluck'],echo:0.55},
 {n:'ORGAN STABS',r:'STAB',d:'double organ hits on the offbeat',mode:'chord',ev:[[2,4,1],[6,4,1,'a'],[10,4,1],[14,4,1,'a'],[18,5,1],[22,5,1,'a'],[26,4,1],[29,4,1],[34,4,1],[38,4,1,'a'],[42,4,1],[46,4,1,'a'],[50,4,1],[54,4,1,'a'],[56,5,1],[58,6,1,'a'],[60,5,1],[62,4,1]],snd:['fmorgan','stab','fmstab'],echo:0.1},
 {n:'PARTY HITS',r:'STAB',d:'two big stabs and a gap',mode:'chord',ev:[[0,4,1,'a'],[2,4,1],[10,4,1,'a'],[16,4,1,'a'],[18,4,1],[24,5,1],[26,4,1,'a'],[32,4,1,'a'],[34,4,1],[42,4,1,'a'],[48,4,1,'a'],[50,4,1],[54,5,1],[56,6,1,'a'],[58,5,1],[60,4,1]],snd:['vaobstab','stab','vabrass'],echo:0.12},
 {n:'HORN SHOTS',r:'STAB',d:'two short horn shots and a hit',mode:'chord',ev:[[0,5,1,'a'],[1,5,1],[8,6,1,'a'],[16,5,1,'a'],[17,5,1],[22,4,1],[24,6,1,'a'],[32,5,1,'a'],[33,5,1],[40,6,1,'a'],[48,5,1,'a'],[49,5,1],[52,6,1],[54,7,1,'a'],[56,6,1],[60,5,1]],snd:['vabrass','fmhorn','vaobstab'],echo:0.15},
 {n:'OCTAVE PULSE',r:'RIFF',d:'root and octave in 8ths, Italo style',mode:'chord',ev:[[0,0,1],[2,4,1],[4,0,1],[6,4,1],[8,0,1],[10,4,1],[12,0,1],[14,4,1],[16,0,1],[18,4,1],[20,0,1],[22,4,1],[24,1,1],[26,5,1],[28,1,1],[30,5,1],[32,0,1],[34,4,1],[36,0,1],[38,4,1],[40,0,1],[42,4,1],[44,0,1],[46,4,1],[48,0,1],[50,4,1],[52,0,1],[54,4,1],[56,2,1],[58,6,1],[60,3,1],[61,7,1],[62,6,1,'a']],snd:['vaoct','vasquare','vafat'],echo:0},
 {n:'FOURTHS RIFF',r:'RIFF',d:'a gritty riff in fourths',mode:'chord',ev:[[0,0,1,'a'],[3,0,1],[6,2,1],[8,3,1,'a'],[11,2,1],[12,0,1],[16,0,1,'a'],[19,0,1],[22,2,1],[24,4,1,'a'],[27,3,1],[28,2,1],[32,0,1,'a'],[35,0,1],[38,2,1],[40,3,1,'a'],[43,2,1],[44,0,1],[48,0,1,'a'],[51,0,1],[54,2,1],[56,3,1],[58,4,1],[60,5,1,'a'],[62,3,1]],snd:['vamini','vafat','fmclav'],echo:0.05},
 {n:'FUNK RIFF',r:'RIFF',d:'a bouncy funk riff',mode:'chord',ev:[[0,0,1,'a'],[2,0,1],[3,1,1],[6,0,1],[8,2,1,'a'],[10,1,1],[11,0,1],[16,0,1,'a'],[18,0,1],[19,1,1],[22,0,1],[24,3,1,'a'],[26,2,1],[27,1,1],[32,0,1,'a'],[34,0,1],[35,1,1],[38,0,1],[40,2,1,'a'],[42,1,1],[43,0,1],[48,0,1,'a'],[50,0,1],[51,1,1],[54,2,1],[56,3,1,'a'],[58,4,1],[60,5,1],[62,3,1]],snd:['fmclav','vaobstab','vamini'],echo:0.05},
 {n:'GRIT LINE',r:'RIFF',d:'low, heavy, moving',mode:'chord',ev:[[0,0,2,'a'],[3,0,1],[6,2,1],[10,1,2],[14,2,1],[16,0,2,'a'],[19,0,1],[22,2,1],[26,3,2],[30,2,1],[32,0,2,'a'],[35,0,1],[38,2,1],[42,1,2],[46,2,1],[48,0,2,'a'],[51,1,1],[54,2,1],[56,3,1,'a'],[58,2,1],[60,1,1],[62,0,1]],snd:['vafat','vamini','vaoct'],echo:0},
 {n:'BASS ANSWER',r:'RIFF',d:'answers in bars 2 and 4 only',mode:'chord',ev:[[16,0,1,'a'],[18,0,1],[19,2,1],[22,3,1],[24,2,1],[26,0,1],[48,0,1,'a'],[50,2,1],[52,3,1],[54,4,1,'a'],[56,5,1],[58,4,1],[60,3,1],[62,2,1]],snd:['vamini','vafat','vaoct'],echo:0.1},
 {n:'SKIP RIFF',r:'RIFF',d:'skips between root and fifth',mode:'chord',ev:[[0,0,1],[3,2,1],[6,2,1,'a'],[8,1,1],[11,0,1],[14,2,1],[16,0,1],[19,2,1],[22,3,1,'a'],[24,2,1],[27,1,1],[30,0,1],[32,0,1],[35,2,1],[38,2,1,'a'],[40,1,1],[43,0,1],[46,2,1],[48,0,1],[51,2,1],[54,2,1,'a'],[56,3,1],[58,4,1],[60,5,2,'a']],snd:['vamini','fmclav','vapluck'],echo:0.05},
 {n:'SLAP POPS',r:'RIFF',d:'octave pops, slap style',mode:'chord',ev:[[0,0,1,'a'],[3,4,1],[4,0,1],[6,1,1],[8,2,1,'a'],[11,1,1],[12,0,1],[16,0,1,'a'],[19,4,1],[20,0,1],[22,1,1],[24,3,1,'a'],[27,2,1],[28,1,1],[32,0,1,'a'],[35,4,1],[36,0,1],[38,1,1],[40,2,1,'a'],[43,1,1],[44,0,1],[48,0,1,'a'],[51,4,1],[52,0,1],[54,2,1],[56,3,1,'a'],[58,4,1],[60,5,1],[62,6,1,'a']],snd:['fmclav','vapluck','fmstab'],echo:0},
 {n:'WAH RIFF',r:'RIFF',d:'a quick 16th riff, wah-guitar style',mode:'chord',ev:[[0,0,1,'a'],[1,0,1],[3,2,1],[4,1,1],[6,0,1],[8,2,1,'a'],[9,2,1],[11,3,1],[12,2,1],[16,0,1,'a'],[17,0,1],[19,2,1],[20,1,1],[22,0,1],[24,3,1,'a'],[25,3,1],[27,4,1],[28,3,1],[32,0,1,'a'],[33,0,1],[35,2,1],[36,1,1],[38,0,1],[40,2,1,'a'],[41,2,1],[43,3,1],[44,2,1],[48,0,1,'a'],[49,0,1],[51,2,1],[52,3,1],[54,4,1,'a'],[56,5,1],[58,4,1],[60,3,1],[62,2,1]],snd:['fmclav','vamini','vasync'],echo:0.05},
 {n:'MACHINE ARP',r:'ARP',d:'the 16th-note sequencer arp',mode:'chord',ev:[[0,0,1],[1,4,1],[2,2,1],[3,4,1],[4,0,1],[5,4,1],[6,2,1],[7,4,1],[8,0,1],[9,4,1],[10,2,1],[11,4,1],[12,0,1],[13,4,1],[14,2,1],[15,4,1],[16,0,1],[17,4,1],[18,2,1],[19,4,1],[20,0,1],[21,4,1],[22,2,1],[23,4,1],[24,1,1],[25,5,1],[26,3,1],[27,5,1],[28,1,1],[29,5,1],[30,3,1],[31,5,1],[32,0,1],[33,4,1],[34,2,1],[35,4,1],[36,0,1],[37,4,1],[38,2,1],[39,4,1],[40,0,1],[41,4,1],[42,2,1],[43,4,1],[44,0,1],[45,4,1],[46,2,1],[47,4,1],[48,0,1],[49,4,1],[50,2,1],[51,4,1],[52,0,1],[53,4,1],[54,2,1],[55,4,1],[56,2,1],[57,6,1],[58,4,1],[59,6,1],[60,3,1],[61,7,1],[62,5,1],[63,7,1]],snd:['vasaw','vapluck','vasquare'],echo:0.25},
 {n:'SPACE ARP',r:'ARP',d:'8ths climbing the chord',mode:'chord',ev:[[0,0,1],[2,1,1],[4,2,1],[6,4,1],[8,5,1],[10,6,1],[12,4,1],[14,2,1],[16,1,1],[18,2,1],[20,4,1],[22,5,1],[24,6,1],[26,4,1],[28,2,1],[30,1,1],[32,0,1],[34,1,1],[36,2,1],[38,4,1],[40,5,1],[42,6,1],[44,4,1],[46,2,1],[48,0,1],[50,1,1],[52,2,1],[54,4,1],[56,5,1],[58,6,1],[60,7,1],[62,8,1,'a']],snd:['vasaw','fmvibes','vaspace'],echo:0.3},
 {n:'BROKEN ARP',r:'ARP',d:'a skipping arp with gaps',mode:'chord',ev:[[0,0,1],[3,2,1],[4,4,1],[7,1,1],[8,2,1],[11,4,1],[12,5,1,'a'],[14,2,1],[16,0,1],[19,2,1],[20,4,1],[23,1,1],[24,4,1],[27,5,1],[28,6,1,'a'],[30,4,1],[32,0,1],[35,2,1],[36,4,1],[39,1,1],[40,2,1],[43,4,1],[44,5,1,'a'],[46,2,1],[48,0,1],[51,2,1],[52,4,1],[55,5,1],[56,6,1,'a'],[58,5,1],[60,4,1],[62,2,1]],snd:['vapluck','fmmarimba','vasaw'],echo:0.2},
 {n:'BELL ARP',r:'ARP',d:'a bell figure that answers',mode:'chord',ev:[[0,4,1],[3,5,1],[6,6,1,'a'],[10,5,1],[12,4,1],[16,4,1],[19,5,1],[22,7,1,'a'],[26,6,1],[28,5,1],[32,4,1],[35,5,1],[38,6,1,'a'],[42,5,1],[44,4,1],[48,4,1],[51,5,1],[54,6,1],[56,7,1,'a'],[58,6,1],[60,5,1],[62,4,1]],snd:['fmbell','fmvibes','fmmarimba'],echo:0.35},
 {n:'DOTTED ARP',r:'ARP',d:'dotted 8ths, rolling',mode:'chord',ev:[[0,0,1],[3,2,1],[6,4,1,'a'],[9,2,1],[12,5,1],[15,4,1],[16,1,1],[19,4,1],[22,5,1,'a'],[25,4,1],[28,6,1],[31,5,1],[32,0,1],[35,2,1],[38,4,1,'a'],[41,2,1],[44,5,1],[47,4,1],[48,0,1],[51,2,1],[54,4,1],[57,5,1],[60,6,1,'a'],[63,7,1]],snd:['vapluck','vasaw','fmbell'],echo:0.3},
 {n:'DOWN ARP',r:'ARP',d:'steps down the chord',mode:'chord',ev:[[0,6,1],[2,5,1],[4,4,1],[6,2,1,'a'],[8,5,1],[10,4,1],[12,2,1],[14,1,1],[16,6,1],[18,5,1],[20,4,1],[22,2,1,'a'],[24,4,1],[26,2,1],[28,1,1],[30,0,1],[32,6,1],[34,5,1],[36,4,1],[38,2,1,'a'],[40,5,1],[42,4,1],[44,2,1],[46,1,1],[48,6,1],[50,5,1],[52,4,1],[54,5,1,'a'],[56,6,1],[58,7,1],[60,6,1],[62,5,1]],snd:['fmmarimba','vasaw','vapluck'],echo:0.2},
 {n:'PULSE ARP',r:'ARP',d:'a pedal note with chord notes around it',mode:'chord',ev:[[0,4,1],[2,4,1],[4,5,1],[6,4,1],[8,6,1],[10,4,1],[12,5,1],[14,4,1],[16,4,1],[18,4,1],[20,6,1],[22,4,1],[24,7,1],[26,4,1],[28,6,1],[30,4,1],[32,4,1],[34,4,1],[36,5,1],[38,4,1],[40,6,1],[42,4,1],[44,5,1],[46,4,1],[48,4,1],[50,4,1],[52,5,1],[54,4,1],[56,6,1],[58,7,1],[60,8,1,'a'],[62,7,1]],snd:['vasquare','vasaw','vapluck'],echo:0.2},
 {n:'ROLLING ARP',r:'ARP',d:'groups of three that roll over the beat',mode:'chord',ev:[[0,0,1],[1,2,1],[2,4,1],[3,0,1],[4,2,1],[5,4,1],[6,0,1],[7,2,1],[8,5,1],[9,2,1],[10,4,1],[11,5,1],[12,2,1],[13,4,1],[14,6,1],[15,4,1],[16,1,1],[17,4,1],[18,5,1],[19,1,1],[20,4,1],[21,5,1],[22,1,1],[23,4,1],[24,6,1],[25,4,1],[26,5,1],[27,6,1],[28,4,1],[29,5,1],[30,7,1],[31,5,1],[32,0,1],[33,2,1],[34,4,1],[35,0,1],[36,2,1],[37,4,1],[38,0,1],[39,2,1],[40,5,1],[41,2,1],[42,4,1],[43,5,1],[44,2,1],[45,4,1],[46,6,1],[47,4,1],[48,0,1],[49,2,1],[50,4,1],[51,0,1],[52,2,1],[53,4,1],[54,5,1],[55,6,1],[56,7,1,'a'],[58,6,1],[60,5,1],[62,4,1]],snd:['fmmarimba','fmbell','vasaw'],echo:0.25},
 {n:'STRING RUN',r:'LINE',d:'a quick run up into a held note',mode:'chord',ev:[[0,4,8,'a'],[12,3,1],[13,4,1],[14,5,1],[15,6,1],[16,7,6],[24,6,4],[28,5,4],[32,4,8,'a'],[44,3,1],[45,4,1],[46,5,1],[47,6,1],[48,4,8,'a'],[60,5,1],[61,6,1],[62,7,1],[63,8,1]],snd:['supersaw','vafat','vabrass'],echo:0.25},
 {n:'LONG NOTE',r:'LINE',d:'one long note that moves each bar',mode:'chord',ev:[[0,4,12,'a'],[16,5,8],[24,4,8],[32,4,12,'a'],[48,6,6,'a'],[56,5,4],[60,4,4]],snd:['vaspace','supersaw','vafat'],echo:0.3},
 {n:'SOARING LINE',r:'LINE',d:'a slow line that climbs',mode:'chord',ev:[[0,4,4],[4,5,4],[8,6,6,'a'],[16,5,4],[20,4,8],[32,4,4],[36,5,4],[40,6,6,'a'],[48,4,4],[52,5,4],[56,6,4],[60,7,4,'a']],snd:['vaspace','vasaw','fmhorn'],echo:0.3},
 {n:'HORN LINE',r:'LINE',d:'a short horn phrase',mode:'chord',ev:[[2,4,2],[4,5,2],[6,6,4,'a'],[18,6,2],[20,5,2],[22,4,4],[34,4,2],[36,5,2],[38,6,4,'a'],[50,4,1],[52,5,1],[54,6,1],[56,7,4,'a'],[60,6,4]],snd:['fmhorn','vabrass','vafat'],echo:0.2},
 {n:'GLIDE LINE',r:'LINE',d:'a line that slides between notes',mode:'chord',ev:[[0,4,4,'s'],[4,6,4,'s'],[8,5,8,'a'],[16,5,4,'s'],[20,4,4,'s'],[24,2,8],[32,4,4,'s'],[36,6,4,'s'],[40,5,8,'a'],[48,4,4,'s'],[52,6,4,'s'],[56,7,4,'s'],[60,8,4,'a']],snd:['vamini','vasync','vawhistle'],echo:0.25},
 {n:'SPACE LEAD',r:'LINE',d:'a lead that sings over the top',mode:'chord',ev:[[0,6,6,'a'],[8,5,2],[10,4,4],[16,5,6],[24,4,2],[26,2,4],[32,6,6,'a'],[40,5,2],[42,4,4],[48,6,4,'a'],[52,7,4],[56,8,6,'a'],[62,7,1]],snd:['vasync','vawhistle','vamini'],echo:0.35},
 {n:'SWELL LINE',r:'LINE',d:'one big swell per bar',mode:'chord',ev:[[0,4,16,'a'],[16,5,16],[32,4,16,'a'],[48,6,8,'a'],[56,7,8]],snd:['vaspace','supersaw','vabrass'],echo:0.3},
 {n:'BRASS LINE',r:'LINE',d:'a brass phrase that climbs at the end',mode:'chord',ev:[[0,4,2,'a'],[2,5,2],[4,6,4],[12,5,1],[16,6,2],[18,5,2],[20,4,4],[28,3,1],[32,4,2,'a'],[34,5,2],[36,6,4],[44,5,1],[48,4,1],[50,5,1],[52,6,1],[54,7,1,'a'],[56,8,6]],snd:['vabrass','fmhorn','vafat'],echo:0.2},
 {n:'TALK BACK',r:'CALL',d:'a call, then a different answer',mode:'chord',ev:[[0,4,1],[2,5,1],[3,6,1,'a'],[24,6,1],[26,5,1],[27,4,1,'a'],[32,4,1],[34,5,1],[35,6,1,'a'],[48,4,1],[50,5,1],[51,6,1,'a'],[56,7,1],[58,6,1],[59,4,1,'a']],snd:['talk','vamini','vasquare'],echo:0.15},
 {n:'HEY CALL',r:'CALL',d:'two-note shout on the offbeat',mode:'chord',ev:[[2,4,1,'a'],[3,4,1],[26,5,1,'a'],[27,4,1],[34,4,1,'a'],[35,4,1],[50,4,1,'a'],[51,4,1],[58,6,1,'a'],[59,5,1],[60,4,1]],snd:['stab','vaobstab','talk'],echo:0.2},
 {n:'QUESTION',r:'CALL',d:'asks in bar 1, answers in bar 2',mode:'chord',ev:[[4,4,1],[6,5,1],[7,6,1,'a'],[20,6,1],[22,5,1],[23,4,1,'a'],[36,4,1],[38,5,1],[39,6,1,'a'],[52,4,1],[54,5,1],[55,6,1],[57,7,1],[59,6,1,'a']],snd:['vasquare','fmhorn','talk'],echo:0.2},
 {n:'ECHO CALL',r:'CALL',d:'one note, the echo does the rest',mode:'chord',ev:[[0,4,1,'a'],[32,4,1,'a'],[48,4,1,'a'],[56,5,1,'a']],snd:['fmvibes','stab','vapluck'],echo:0.6},
 {n:'HIGH WHISTLE',r:'CALL',d:'a short high call',mode:'chord',ev:[[0,8,2,'a'],[4,7,1],[16,7,2],[20,6,1],[32,8,2,'a'],[36,7,1],[48,8,1],[50,9,1],[52,8,1,'a'],[56,7,4]],snd:['vawhistle','vasync','fmbell'],echo:0.3},
 {n:'GAP FILLER',r:'CALL',d:'fills the end of each bar',mode:'chord',ev:[[8,4,1],[10,5,1],[12,6,1,'a'],[24,6,1],[26,5,1],[28,4,1],[40,4,1],[42,5,1],[44,6,1,'a'],[56,4,1],[58,5,1],[60,6,1],[62,7,1,'a']],snd:['fmclav','fmpiano','talk'],echo:0.2},
 {n:'SHOUT BACK',r:'CALL',d:'a shout, then a three-note answer',mode:'chord',ev:[[0,6,1,'a'],[1,6,1],[24,5,1,'a'],[25,5,1],[26,4,1],[32,6,1,'a'],[33,6,1],[48,6,1,'a'],[49,6,1],[56,7,1,'a'],[57,7,1],[58,8,2]],snd:['stab','vaobstab','talk'],echo:0.2},
 {n:'TWO NOTE',r:'CALL',d:'two notes, swapped in the answer',mode:'chord',ev:[[4,4,1,'a'],[6,5,1],[20,5,1],[22,4,1,'a'],[36,4,1,'a'],[38,5,1],[52,4,1],[54,5,1],[56,6,1,'a'],[58,7,1]],snd:['talk','vawhistle','fmvibes'],echo:0.25},
 {n:'DISCO HOOK',r:'MELODY',d:'an upbeat tune that steps down and back',mode:'chord',ev:[[0,6,2,'a'],[2,6,1,'',-1],[3,6,1,'',-2],[4,5,2],[6,5,1,'',1],[8,6,3,'a'],[12,5,1],[14,5,1,'',-1],[16,5,2],[18,5,1,'',1],[20,6,2,'a'],[22,6,1,'',1],[24,7,4],[28,6,2],[32,6,2,'a'],[34,6,1,'',-1],[35,6,1,'',-2],[36,5,2],[38,5,1,'',1],[40,6,3,'a'],[44,5,1],[46,5,1,'',-1],[48,6,2,'a'],[50,6,1,'',-1],[51,6,1,'',-2],[52,5,2],[54,5,1,'',-1],[56,4,6,'a']],snd:['vasquare','supersaw','fmhorn'],echo:0.25},
 {n:'STRING THEME',r:'MELODY',d:'long and short notes, a string section tune',mode:'chord',ev:[[0,4,4,'a'],[4,4,1,'',1],[5,4,1,'',2],[6,5,2],[8,6,6],[16,7,4],[20,6,2],[22,6,1,'',-1],[23,6,1,'',-2],[24,5,6],[32,4,4,'a'],[36,4,1,'',1],[37,4,1,'',2],[38,5,2],[40,6,6],[48,4,4,'a'],[52,4,1,'',1],[53,4,1,'',2],[54,5,1],[56,6,1],[58,7,1],[60,8,4,'a']],snd:['supersaw','vaspace','vabrass'],echo:0.3},
 {n:'SUNNY TUNE',r:'MELODY',d:'a bright tune that walks up',mode:'chord',ev:[[0,4,2],[2,4,1,'',1],[4,5,2,'a'],[6,5,1,'',1],[8,6,4],[14,6,1,'',-1],[16,5,2],[18,5,1,'',-1],[20,4,2],[22,4,1,'',-1],[24,3,4],[30,3,1,'',1],[32,4,2],[34,4,1,'',1],[36,5,2,'a'],[38,5,1,'',1],[40,6,4],[46,6,1,'',-1],[48,4,2],[50,4,1,'',1],[52,5,1],[54,5,1,'',1],[56,6,1,'a'],[58,6,1,'',1],[60,7,4]],snd:['fmmarimba','fmpiano','vawhistle'],echo:0.2},
 {n:'NIGHT MELODY',r:'MELODY',d:'a minor sigh that falls and rises',mode:'chord',ev:[[2,6,2,'a'],[4,6,2,'',-1],[6,5,2],[8,5,1,'',-1],[10,4,4],[18,5,2],[20,5,2,'',1],[22,6,2],[24,7,4,'a'],[34,6,2,'a'],[36,6,2,'',-1],[38,5,2],[40,5,1,'',-1],[42,4,4],[50,6,2,'a'],[52,6,1,'',-1],[54,5,1],[56,5,1,'',-1],[58,4,1],[60,4,1,'',-1],[61,4,1,'',-2],[62,3,2]],snd:['vawhistle','fmvibes','rhodes'],echo:0.3},
 {n:'VOCAL HOOK',r:'MELODY',d:'a singable call with an answer',mode:'chord',ev:[[0,5,2,'a'],[3,5,1],[4,6,2],[6,5,2],[8,4,4],[24,4,1],[26,4,1,'',1],[28,5,4,'a'],[32,5,2,'a'],[35,5,1],[36,6,2],[38,5,2],[40,4,4],[48,5,2,'a'],[51,5,1],[52,6,2],[54,7,2],[56,8,6,'a']],snd:['vawhistle','vasync','vamini'],echo:0.25},
 {n:'SPACE THEME',r:'MELODY',d:'long tones with gliding steps between',mode:'chord',ev:[[0,6,6,'a'],[6,6,1,'',1],[7,6,1,'',2],[8,7,8],[16,6,6],[22,6,1,'',-1],[23,6,1,'',-2],[24,5,8],[32,6,6,'a'],[38,6,1,'',1],[39,6,1,'',2],[40,7,8],[48,6,4,'a'],[52,7,4],[56,8,4],[60,8,1,'',1],[61,8,1,'',2],[62,9,2,'a']],snd:['vaspace','vawhistle','vasaw'],echo:0.35},
 {n:'FUNKY MELODY',r:'MELODY',d:'a syncopated tune that bounces',mode:'chord',ev:[[0,4,1,'a'],[2,4,1,'',1],[3,5,1],[6,5,1,'',1],[7,6,1,'a'],[10,6,1,'',-1],[11,5,1],[14,4,1],[16,4,1,'a'],[18,4,1,'',1],[19,5,1],[22,6,1],[23,7,1,'a'],[26,6,1],[27,5,1],[32,4,1,'a'],[34,4,1,'',1],[35,5,1],[38,5,1,'',1],[39,6,1,'a'],[42,6,1,'',-1],[43,5,1],[46,4,1],[48,4,1,'a'],[50,4,1,'',1],[51,5,1],[54,5,1,'',1],[55,6,1,'a'],[57,6,1,'',1],[58,7,1],[60,8,4,'a']],snd:['fmclav','fmhorn','vamini'],echo:0.15},
 {n:'ITALO MELODY',r:'MELODY',d:'driving 8ths that move by step',mode:'chord',ev:[[0,6,1],[2,6,1,'',1],[4,7,1,'a'],[6,6,1,'',1],[8,6,1],[10,5,1],[12,5,1,'',1],[14,6,1],[16,7,1],[18,7,1,'',-1],[20,6,1,'a'],[22,6,1,'',-1],[24,5,1],[26,4,1],[28,4,1,'',1],[30,5,1],[32,6,1],[34,6,1,'',1],[36,7,1,'a'],[38,6,1,'',1],[40,6,1],[42,5,1],[44,5,1,'',1],[46,6,1],[48,6,1],[50,6,1,'',1],[52,7,1],[54,7,1,'',1],[56,8,1,'a'],[58,7,1],[60,6,1],[62,5,1]],snd:['vasquare','vasaw','vaoct'],echo:0.2},
 /* v0.195 PIANO licks: flags h = chord, r = rolled chord, g = grace note from below */
 {n:'HOUSE PIANO',r:'PIANO',d:'offbeat chords with a single-note answer',mode:'chord',ev:[[2,4,1,'h'],[6,4,1,'ha'],[10,4,1,'h'],[13,5,1],[14,6,1],[18,4,1,'h'],[22,4,1,'ha'],[26,5,1,'h'],[29,6,1],[30,7,1],[34,4,1,'h'],[38,4,1,'ha'],[42,4,1,'h'],[45,5,1],[46,6,1],[50,4,1,'h'],[54,4,1,'ha'],[57,6,1],[58,7,1],[59,8,1],[60,9,2,'a']],snd:['piano','fmorgan','fmpiano'],echo:0.1},
 {n:'GOSPEL FILL',r:'PIANO',d:'a quick run up into a chord',mode:'chord',ev:[[0,4,4,'ha'],[12,2,1],[13,3,1],[14,3,1,'',1],[15,4,1],[16,5,4,'ha'],[28,4,1],[29,5,1],[30,5,1,'',1],[31,6,1],[32,4,4,'ha'],[44,2,1],[45,3,1],[46,3,1,'',1],[47,4,1],[48,4,2,'ha'],[52,4,1,'h'],[56,5,1],[57,5,1,'',1],[58,6,1],[59,6,1,'',1],[60,7,4,'ha']],snd:['piano','fmorgan','rhodes'],echo:0.15},
 {n:'OCTAVE LICK',r:'PIANO',d:'a little tune played in octaves',mode:'chord',ev:[[0,6,1,'a'],[2,6,1,'',-1],[3,5,1],[6,5,1,'',-1],[7,4,1],[10,4,1,'',1],[11,5,1],[16,5,1,'a'],[18,5,1,'',1],[19,6,1],[22,6,1,'',1],[23,7,1,'a'],[32,6,1,'a'],[34,6,1,'',-1],[35,5,1],[38,5,1,'',-1],[39,4,1],[42,4,1,'',1],[43,5,1],[48,6,1,'a'],[50,6,1,'',-1],[51,5,1],[54,5,1,'',1],[55,6,1],[56,7,1,'a'],[58,8,1],[60,8,1,'',1],[61,9,3]],snd:['piano','fmpiano','fmvibes'],echo:0.15},
 {n:'ROLLED CHORDS',r:'PIANO',d:'chords played from the bottom up',mode:'chord',ev:[[0,4,6,'ra'],[8,4,4,'r'],[16,5,6,'r'],[24,4,4,'r'],[32,4,6,'ra'],[40,4,4,'r'],[48,4,4,'ra'],[52,5,4,'r'],[56,6,6,'ra']],snd:['piano','rhodes','fmorgan'],echo:0.2},
 {n:'BLUES GRACE',r:'PIANO',d:'notes that slide in from below',mode:'chord',ev:[[0,6,2,'ga'],[3,5,1],[4,6,2,'g'],[8,4,3],[16,5,2,'ga'],[19,4,1],[20,5,2,'g'],[24,3,3],[32,6,2,'ga'],[35,5,1],[36,6,2,'g'],[40,4,3],[48,6,2,'ga'],[51,5,1],[52,6,1,'g'],[54,7,1,'g'],[56,8,4,'ga']],snd:['piano','rhodes','fmorgan'],echo:0.15},
 {n:'CALL & LICK',r:'PIANO',d:'a chord, then a little lick',mode:'chord',ev:[[0,4,2,'ha'],[4,5,1],[5,5,1,'',1],[6,6,1],[16,4,2,'ha'],[20,6,1],[21,6,1,'',-1],[22,5,1],[23,5,1,'',-1],[24,4,2],[32,4,2,'ha'],[36,5,1],[37,5,1,'',1],[38,6,1],[48,4,2,'ha'],[52,5,1],[53,5,1,'',1],[54,6,1],[56,5,2,'ha'],[60,6,1],[61,6,1,'',1],[62,7,1]],snd:['piano','fmvibes','rhodes'],echo:0.15},
 {n:'TWO-HAND BOUNCE',r:'PIANO',d:'a low note on the beat, a chord after it',mode:'chord',ev:[[0,0,1,'a'],[2,4,1,'h'],[4,0,1],[6,4,1,'h'],[8,0,1,'a'],[10,4,1,'h'],[12,0,1],[14,4,1,'h'],[16,1,1,'a'],[18,5,1,'h'],[20,1,1],[22,5,1,'h'],[24,0,1,'a'],[26,4,1,'h'],[28,0,1],[30,4,1,'h'],[32,0,1,'a'],[34,4,1,'h'],[36,0,1],[38,4,1,'h'],[40,0,1,'a'],[42,4,1,'h'],[44,0,1],[46,4,1,'h'],[48,0,1,'a'],[50,4,1,'h'],[52,1,1],[54,5,1,'h'],[56,2,1,'a'],[58,6,1,'h'],[60,3,1],[62,7,1,'h']],snd:['piano','fmorgan','fmpiano'],echo:0.1},
 {n:'GLISS DROP',r:'PIANO',d:'a fast run across the keys in bar 4',mode:'chord',ev:[[2,4,1,'h'],[6,4,1,'ha'],[18,5,1,'h'],[22,5,1,'ha'],[34,4,1,'h'],[38,4,1,'ha'],[48,4,1],[49,4,1,'',1],[50,5,1],[51,5,1,'',1],[52,6,1],[53,6,1,'',1],[54,7,1],[55,7,1,'',1],[56,8,1],[57,8,1,'',1],[58,9,1],[59,9,1,'',1],[60,8,4,'ha']],snd:['piano','fmpiano','fmmarimba'],echo:0.2}
];
/* v1.0: 12 more hooks (2 each for STAB, RIFF, LINE, CALL, MELODY, PIANO). Hooks are found by name (hookN); old saves that point past the built-in list by number are moved past the new ones */
const HOOK_OLD=HOOK_LIB.length;HOOK_LIB.push({"n": "OFFBEAT SHOTS", "r": "STAB", "d": "full chords on the offbeats, punchy", "mode": "chord", "ev": [[2, 0, 1, "h"], [6, 0, 1, "h"], [10, 0, 1, "ha"], [14, 0, 1, "h"], [18, 0, 1, "h"], [22, 0, 1, "h"], [26, 0, 1, "ha"], [30, 0, 1, "h"], [34, 0, 1, "h"], [38, 0, 1, "h"], [42, 0, 1, "ha"], [46, 0, 2, "h"], [50, 1, 1, "h"], [54, 0, 1, "h"], [58, 0, 2, "ha"]], "snd": ["stab", "vaobstab", "vabrass"], "echo": 0.1},
 {"n": "PUSH STAB", "r": "STAB", "d": "a stab that lands just before the bar", "mode": "chord", "ev": [[0, 0, 1, "ha"], [3, 0, 1, "h"], [14, 0, 2, "ha"], [16, 0, 1, "ha"], [19, 0, 1, "h"], [30, 0, 2, "ha"], [32, 0, 1, "ha"], [35, 0, 1, "h"], [46, 0, 2, "ha"], [48, 0, 1, "ha"], [51, 0, 1, "h"], [62, 0, 2, "ha"]], "snd": ["vaobstab", "stab", "vabrass"], "echo": 0.15},
 {"n": "FIFTH BOUNCE", "r": "RIFF", "d": "root and fifth bouncing in 16ths", "mode": "chord", "ev": [[0, 0, 1, "a"], [2, 2, 1], [3, 0, 1], [6, 2, 1], [8, 0, 1, "a"], [10, 2, 1], [11, 4, 1], [14, 2, 1], [16, 0, 1, "a"], [18, 2, 1], [19, 0, 1], [22, 2, 1], [24, 0, 1, "a"], [26, 2, 1], [27, 4, 1], [30, 2, 1], [32, 0, 1, "a"], [34, 2, 1], [35, 0, 1], [38, 2, 1], [40, 0, 1, "a"], [42, 2, 1], [43, 4, 1], [46, 2, 1], [48, 0, 1, "a"], [50, 2, 1], [51, 3, 1], [54, 4, 1, "a"], [56, 3, 1], [58, 2, 1], [60, 1, 1], [62, 0, 1]], "snd": ["vaoct", "vasquare", "vamini"], "echo": 0},
 {"n": "SEVENTH SWING", "r": "RIFF", "d": "a swinging riff around the 7th", "mode": "chord", "ev": [[0, 3, 1, "a"], [2, 2, 1], [4, 0, 2], [7, 3, 1], [8, 2, 1], [10, 0, 1], [12, 1, 2], [16, 3, 1, "a"], [18, 2, 1], [20, 0, 2], [23, 3, 1], [24, 2, 1], [26, 0, 1], [28, 1, 2], [32, 3, 1, "a"], [34, 2, 1], [36, 0, 2], [39, 3, 1], [40, 2, 1], [42, 0, 1], [44, 1, 2], [48, 3, 1, "a"], [50, 2, 1], [52, 0, 2], [55, 3, 1], [56, 2, 1], [58, 0, 1], [60, 1, 2]], "snd": ["vamini", "vasquare", "vaoct"], "echo": 0.1},
 {"n": "LONG RISE", "r": "LINE", "d": "long notes climbing slowly, then home", "mode": "chord", "ev": [[0, 0, 6], [6, 1, 2], [8, 2, 8], [16, 2, 6], [22, 3, 2], [24, 4, 8], [32, 4, 6], [38, 3, 2], [40, 2, 8], [48, 1, 6], [54, 2, 2], [56, 0, 8]], "snd": ["supersaw", "vasaw", "vabrass"], "echo": 0.3},
 {"n": "SLOW SIGH", "r": "LINE", "d": "a high note that sighs down", "mode": "chord", "ev": [[0, 4, 8, "a"], [8, 3, 8, "s"], [16, 2, 12], [28, 1, 4], [32, 4, 8, "a"], [40, 3, 6], [46, 2, 2], [48, 1, 12], [60, 0, 4]], "snd": ["vasaw", "supersaw", "vabrass"], "echo": 0.35},
 {"n": "QUESTION ANSWER", "r": "CALL", "d": "a rising question, a falling answer", "mode": "chord", "ev": [[0, 0, 1], [1, 1, 1], [2, 2, 2, "a"], [8, 4, 2], [16, 4, 1], [17, 3, 1], [18, 2, 2, "a"], [24, 0, 2], [32, 0, 1], [33, 1, 1], [34, 2, 2, "a"], [40, 4, 2], [48, 6, 1], [49, 5, 1], [50, 4, 2, "a"], [56, 2, 4]], "snd": ["talk", "vamini", "vasquare"], "echo": 0.15},
 {"n": "ECHO CALL", "r": "CALL", "d": "a short call that answers itself", "mode": "chord", "ev": [[4, 2, 1, "a"], [6, 2, 1], [7, 3, 2], [20, 2, 1, "", -1], [22, 2, 1], [23, 1, 2], [36, 2, 1, "a"], [38, 2, 1], [39, 3, 2], [52, 4, 1, "a"], [54, 3, 1], [55, 2, 3]], "snd": ["talk", "vasquare", "vamini"], "echo": 0.3},
 {"n": "SUNDAY BEST", "r": "MELODY", "d": "a happy tune that climbs and comes home", "mode": "chord", "ev": [[0, 4, 2, "a"], [2, 5, 1], [3, 6, 3], [6, 5, 2], [8, 4, 4], [12, 2, 2], [14, 3, 2], [16, 4, 2, "a"], [18, 5, 2], [20, 6, 2], [22, 7, 2, "a"], [24, 6, 4], [28, 5, 2], [30, 4, 2], [32, 4, 2, "a"], [34, 5, 1], [35, 6, 3], [38, 5, 2], [40, 4, 4], [44, 2, 2], [46, 3, 2], [48, 2, 4, "a"], [52, 1, 2], [54, 2, 2], [56, 0, 8]], "snd": ["vasquare", "supersaw", "fmhorn"], "echo": 0.25},
 {"n": "STARLIGHT", "r": "MELODY", "d": "a dreamy tune that floats down", "mode": "chord", "ev": [[0, 6, 4, "a"], [4, 5, 2], [6, 4, 2], [8, 5, 6], [14, 4, 2], [16, 2, 4, "a"], [20, 4, 2], [22, 5, 2], [24, 4, 8], [32, 6, 4, "a"], [36, 7, 2], [38, 6, 2], [40, 5, 6], [46, 4, 2], [48, 4, 4, "a"], [52, 2, 2], [54, 1, 2], [56, 2, 8]], "snd": ["supersaw", "vasquare", "fmhorn"], "echo": 0.35},
 {"n": "GOSPEL ROLLS", "r": "PIANO", "d": "rolled chords with little pushes, churchy", "mode": "chord", "ev": [[0, 0, 4, "ra"], [6, 0, 2, "h"], [10, 1, 2, "h"], [12, 0, 4, "r"], [16, 0, 4, "ra"], [22, 0, 2, "h"], [26, 1, 2, "h"], [28, 0, 4, "r"], [32, 0, 4, "ra"], [38, 0, 2, "h"], [42, 1, 2, "h"], [44, 0, 4, "r"], [48, 0, 4, "ra"], [54, 0, 2, "h"], [58, 1, 2, "h"], [60, 0, 4, "r"]], "snd": ["piano", "rhodes", "stab"], "echo": 0.1},
 {"n": "HOUSE PIANO STABS", "r": "PIANO", "d": "the classic house piano bounce", "mode": "chord", "ev": [[0, 0, 2, "ha"], [3, 0, 1, "h"], [6, 0, 2, "h"], [10, 1, 2, "ha"], [14, 0, 2, "h"], [16, 0, 2, "ha"], [19, 0, 1, "h"], [22, 0, 2, "h"], [26, 1, 2, "ha"], [30, 0, 2, "h"], [32, 0, 2, "ha"], [35, 0, 1, "h"], [38, 0, 2, "h"], [42, 1, 2, "ha"], [46, 0, 2, "h"], [48, 0, 2, "ha"], [51, 0, 1, "h"], [54, 0, 2, "h"], [58, 1, 2, "ha"], [62, 0, 2, "h"]], "snd": ["piano", "rhodes", "stab"], "echo": 0.05});const HOOK_NEW=HOOK_LIB.length-HOOK_OLD;
function hookOf(sp){if(!sp||sp.hook==null)return null;if(sp.hookN){const h=HOOK_LIB.find(x=>x.n===sp.hookN&&!x.del);if(h)return h}let i=sp.hook;if(i>=HOOK_OLD&&!sp.hookN)i+=HOOK_NEW;return HOOK_LIB[i%HOOK_LIB.length]}
/* v1.0 SPACE HOOKS (role CALL): short phrases with gaps, written from the 23 reference songs (about 6 notes per 2 bars, notes on the 16ths after the beat)
   and the hook-writing rules: leave space between notes, short notes make the rhythm pop, an answer phrase fills the gap, repeat the rhythm and change one note. */
{const B=(b1,b2,b3,b4)=>[b1,b2,b3||b1,b4].flatMap((b,i)=>b.map(([s,c,l,f])=>[i*16+s,c,l,f||''])),SP=[
 ['ONE-TWO ANSWER','a call in bar 1, the answer in bar 2',B([[2,4,1,'a'],[3,5,2],[6,4,1]],[[10,2,1],[11,4,3,'a']],null,[[8,5,1],[10,6,1,'a'],[11,4,2],[14,2,1]]),.3],
 ['SLOW SIGNAL','two long notes, lots of air',B([[0,4,6,'a'],[7,5,2]],[[2,6,4],[8,4,6]],null,[[2,6,2],[6,5,2],[10,4,4,'a']]),.35],
 ['PUSHED THIRDS','every note lands a 16th before the beat',B([[3,2,1,'a'],[7,2,1],[13,4,2]],[[7,5,1],[11,4,2,'a']],null,[[3,2,1],[7,4,1],[11,5,1,'a'],[14,6,2]]),.25],
 ['BLEEP PAIRS','quick double notes, bleepy disco',B([[0,4,1,'a'],[1,4,1],[6,6,1],[8,5,1]],[[2,4,1],[3,2,1]],null,[[0,4,1],[1,4,1],[6,6,1],[8,7,1,'a'],[10,6,1],[12,4,1]]),.2],
 ['GAP FILLER','only plays in the gaps: bar 2 and bar 4',B([],[[9,4,1,'a'],[10,5,1],[12,6,2],[14,4,2]],[],[[9,4,1,'a'],[10,5,1],[12,7,1],[13,6,1],[14,4,2]]),.35],
 ['AFTER THE BEAT','every note just after the kick',B([[1,4,1,'a'],[5,4,1],[9,5,2]],[[1,4,1],[5,2,1],[9,4,3,'a']],null,[[1,4,1],[5,5,1],[9,6,1,'a'],[13,5,2]]),.25],
 ['THREE-NOTE MOTIF','same rhythm, one note changes',B([[2,4,1],[4,5,1,'a'],[6,4,2]],[[2,4,1],[4,6,1,'a'],[6,5,2]],null,[[2,4,1],[4,7,1,'a'],[6,6,1],[8,5,2]]),.3],
 ['DOTTED SPACE','dotted notes with room around them',B([[0,4,2,'a'],[6,5,1],[12,4,2]],[[2,2,1],[8,4,2]],null,[[0,4,2,'a'],[6,5,1],[9,6,1],[12,7,2,'a']]),.3],
 ['LATE STAB','one hit that answers the bass',B([[7,4,1,'a']],[[6,4,1],[7,5,1,'a']],null,[[7,4,1,'a'],[10,5,1],[13,6,1,'a']]),.45],
 ['WHISTLE TUNE','a slow tune you can whistle',B([[0,4,3,'a'],[4,5,2],[8,6,4]],[[4,5,2],[8,4,6]],null,[[0,4,2],[3,5,1],[4,6,3,'a'],[10,5,2],[14,4,2]]),.3]];
 SP.forEach(([n,d,ev,echo])=>HOOK_LIB.push({n,r:'CALL',d,mode:'chord',ev,snd:[],echo}))}
/* v1.0 PIANO hooks from the house-piano research: the Chicago loop (chords on the beat, some nudged 1-3 16ths early, the 3rd chord longer), the Italo triplet feel,
   the disco comp on the half beats either side of the kick, a 2-bar montuno with octaves, a gospel push into the bar, a sparse one-bar stab loop */
{const B=(b1,b2,b3,b4)=>[b1,b2,b3||b1,b4].flatMap((b,i)=>b.map(([s,c,l,f])=>[i*16+s,c,l,f==null?'h':f])),PN=[
 ['CHICAGO NUDGE','chords on the beat, some nudged early, the house anthem way',B([[0,0,1],[4,0,1],[8,1,2],[11,0,1],[14,1,1]],[[2,1,1],[5,0,2],[11,0,1]],null,[[0,0,1],[4,1,1],[8,2,2],[11,1,1],[14,2,1]])],
 ['ITALO TRIPLETS','a rolling three-against-four piano, Italo house',B([[0,0,2],[3,0,2],[6,1,2],[10,0,2],[13,1,2]],[[0,0,2],[3,1,2],[6,0,2]],null,[[0,0,2],[3,1,2],[6,2,2],[10,1,2],[13,2,2]])],
 ['EITHER SIDE','chords just before and after the kick, disco style',B([[2,0,1],[6,0,1],[14,1,1]],[[2,0,1],[6,1,1],[11,0,1],[14,0,1]],null,[[2,0,1],[6,1,1],[10,2,1],[14,1,1]])],
 ['MONTUNO','a 2-bar Latin pattern with octaves and chords',B([[2,0,1],[4,4,1,''],[6,0,1],[10,1,1],[14,4,1,'']],[[0,4,1,''],[2,0,1],[6,1,1],[8,4,1,''],[12,0,1]],null,[[2,1,1],[4,5,1,''],[6,1,1],[10,2,1],[14,6,1,'']])],
 ['GOSPEL PUSH','a held chord, then a push into the next bar',B([[0,0,4],[7,1,1],[10,0,2],[15,1,3]],[[6,0,1],[10,1,2],[13,4,1,''],[14,5,1,'']],null,[[0,0,4],[7,1,1],[10,2,2],[12,5,1,''],[13,6,1,''],[14,4,2,'']])],
 ['MOVE STAB','one short loop, two stabs a bar',B([[2,0,1],[8,0,2]],[[2,0,1],[8,1,2]],null,[[2,1,1],[8,2,2],[13,1,1]])]];
 PN.forEach(([n,d,ev])=>HOOK_LIB.push({n,r:'PIANO',d,mode:'chord',ev,snd:[],echo:.15}))}
/* v1.0 sounds per role: every hook suggests 3 sounds that suit its job, and all 24 sounds get used */
/* v1.0 CHOP hooks: played like a chopped vocal. One or two short notes, repeated, with gaps and small jumps: rhythm over melody, the way most current house hooks work.
   Written as 4 bars of 16ths: a digit is the note (scale steps above the chord's root, 7 = an octave up), a dot is silence. A note after a gap gets the accent. */
/* both kinds are written in scale steps above the chord's root (0 root, 2 third, 4 fifth, 6 seventh, 7 the octave). A hook note is a chord tone (4 per octave)
   plus scale steps on top, so hkDeg turns one into the other */
const hkDeg=(i,d,len,acc)=>{const r=((d%7)+7)%7,c=4*Math.floor(d/7)+(r>>1),sd=r===6?0:r&1,e=[i,c,len||1,acc?'a':''];if(sd)e.push(sd);else if(!acc)e.pop();return e};
{const chop=(n,d,str)=>{const ev=[];for(let i=0;i<64;i++){const c=str[i];if(!c||c==='.')continue;const gap=i<2||(str[i-1]==='.'&&str[i-2]==='.');ev.push(hkDeg(i,+c,1,gap))}HOOK_LIB.push({n,r:'CHOP',d,mode:'chord',ev,echo:.2,nf:1})};
 chop('CHOP IT','a stuttered note with a jump at the end','0.00..4.0.00..7.0.00..4.0.0.4.7.0.00..4.0.00..7.0.00..4...7.7.4.');
 chop('ONE NOTE','one note, all rhythm','4.44.4..4.44.4.44.44.4..4.4..4..4.44.4..4.44.4.44.44.4....4.44.4');
 chop('OCTAVE HICCUP','low and high trading places','0..7..0.7..0..7.0..7..0.7.7.0...0..7..0.7..0..7.0..7..7.4..7..0.');
 chop('LATE CHOP','it waits, then answers the beat','..4.4..4..4.4.7...4.4..4......76..4.4..4..4.4.7...4.4..4..7.6.4.');
 chop('PING PONG','two notes bouncing','7.4.7.4...7.4.2.7.4.7.4...7.4...7.4.7.4...7.4.2.7.4.7.4.2.4.7...');
 chop('STAMMER','short bursts and long gaps','000.....44.4....000.....7.7.....000.....44.4....000.....7.74.4..');
 chop('ANSWER CHOP','a chop, then its echo lower down','4.4.....6.6.....4.4.....2.2.4...4.4.....6.6.....4.4.....7.6.4.2.');
 chop('GAP CHOP','three hits and a hole','4..4..4.....7.4.4..4..4.........4..4..4.....7.4.4..4..4...7..4..')}
/* v1.0 fancy ARP hooks: full running arps (they skip the thinning the other arps get). Each one is written by a small rule */
{const arp=(n,d,fn,echo)=>{const ev=[];for(let i=0;i<64;i++){const r=fn(i,i%16,Math.floor(i/16));if(r==null)continue;const [deg,len,acc]=Array.isArray(r)?r:[r,1,0];ev.push(hkDeg(i,deg,len,acc))}HOOK_LIB.push({n,r:'ARP',d,mode:'chord',ev,echo:echo||.25,full:1,nf:1})};
 const UP=[0,2,4,6,7,9,11],DN=[11,9,7,6,4,2,0];
 arp('CASCADE','a waterfall of 16ths from high up',(i,s,b)=>b===3&&s>=8?[[7,4,2,0,4,2,0,0][s-8],1,s===8]:[[11,9,7,4,9,7,4,2,7,4,2,0,4,2,0,0][s],1,s%4===0],.3);
 arp('LONG CLIMB','up an octave and a half and back down',(i,s,b)=>{const k=i%14,d=k<7?UP[k]:DN[k-7];return [d,1,k===0||k===7]},.25);
 arp('THREE AGAINST FOUR','a 3-note figure that keeps shifting over the beat',(i,s,b)=>b===3&&s>=12?[[7,4,2,0][s-12],1,s===12]:[[0,4,7][i%3],1,i%3===0],.3);
 arp('BROKEN OCTAVES','octaves that walk up the chord',(i,s,b)=>{const base=[0,2,4,2][Math.floor(s/4)]+(b===3?2:0);return [s%2?base+7:base,1,s%4===0]},.2);
 arp('PEDAL ARP','a high note that stays while the low ones climb',(i,s,b)=>s%2?[7,1,0]:[[0,2,4,6,4,2,0,2][s/2]+(b%2?0:0),1,s%8===0],.25);
 arp('GLASS RAIN','every third 16th, high and echoing',(i,s,b)=>i%3?null:[[9,7,11,7,11,9,7,4][Math.floor(i/3)%8],2,i%12===0],.5);
 arp('OFFBEAT RUN','a run that skips every beat, so it pumps',(i,s,b)=>s%4===0?null:[[0,4,7,4,7,9,7,4][(i-Math.floor(i/4)-1)%8]+(b===3&&s>8?2:0),1,s%4===2],.25);
 arp('ROLL AND HOLD','a fast roll up, then one long note',(i,s,b)=>s<4?[[0,2,4,7][s],1,s===0]:s===4?[[9,7,11,9][b],8,1]:s>=14?[[4,7][s-14],1,0]:null,.35)}
const HOOK_SND={STAB:['polystab','widestab','p5brass','obbrass','frenchfilter','junopluck','lofistab','garageorgan'],RIFF:['minilead','frenchfilter','garageorgan','italosq','lofisq','sublead','talkbox','acidline'],
 ARP:['moroder','kalimba','junopluck','nupluck','acidline','dxbell','tapekeys'],LINE:['tapekeys','spacelead','supersaw','voxsynth','minilead','sublead'],
 CALL:['talkbox','voxsynth','polystab','obbrass','garageorgan','italosq','kalimba','sublead'],MELODY:['minilead','italosq','supersaw','voxsynth','sublead','tapekeys','spacelead'],PIANO:['glasskeys','pluckbell','dxbell','nupluck','junopluck'],
 CHOP:['voxsynth','garageorgan','talkbox','lofistab','nupluck','kalimba']};
/* BASS SHADOW: the hook has no line of its own, it plays the bass riff up high (the sequencer reads H.shadow; the events only draw the card) */
HOOK_LIB.push({n:'BASS SHADOW',r:'RIFF',d:'the hook plays the bass riff, up high',mode:'chord',shadow:1,ev:[[0,0,2],[6,0,1],[8,2,2],[14,0,1],[16,0,2],[22,0,1],[24,2,2],[30,1,1]]});
/* v1.0 bug fix: every ARP card keeps its shape. Notes used to be lifted above middle C one by one, which folded an arp's low and high octave onto the same note (MACHINE ARP in A minor played one note over and over) */
HOOK_LIB.forEach(H=>{if(H.r==='ARP'&&!H.own)H.nf=1;/* the sequencer arp runs in full 16ths again: thinned, it was one note */if(H.n==='MACHINE ARP'&&!H.own)H.full=1});
HOOK_LIB.forEach((H,i)=>{const L=HOOK_SND[H.r];if(L&&!H.own)H.snd=[0,1,2].map(k=>L[(i+k*3)%L.length])});
/* v1.1 by ear: HORN SHOTS and AFTER THE BEAT were too upfront and cheesy: both play about an octave lower now and without the accents */
HOOK_LIB.forEach(H=>{if(H.n==='HORN SHOTS'||H.n==='AFTER THE BEAT')H.ev=H.ev.map(e=>[e[0],Math.max(0,e[1]-3),e[2],(e[3]||'').replace('a','')])});
/* piano hooks always offer the HOUSE PIANO first */
HOOK_LIB.forEach(H=>{if(H.r==='PIANO'&&!H.own)H.snd=['housepiano',...H.snd.filter(x=>x!=='housepiano').slice(0,2)]});
/* v1.0 A + B: RIFF, MELODY and ARP hooks breathe (the reference songs play about 6 notes per 2 bars and leave 40% of the beats empty).
   Per 2 bars only the strongest notes stay (accents, the first note of a bar, long notes, notes off the beat); bar 4's turnaround is kept whole.
   Then up to 2 notes per 2 bars jump a 16th ahead of the beat (an accented push), the funk syncopation of disco. */
{const T={RIFF:7,MELODY:8,ARP:10},T2={'TWO-HAND BOUNCE':8,'OCTAVE LICK':8};HOOK_LIB.forEach(H=>{const t=T2[H.n]||T[H.r];if(!t||H.own||H.full)return;const N=H.ev.some(e=>e[0]>=32)?64:32,turn=N-8;let ev=H.ev.map(e=>e.slice());
  const out=[];for(let w=0;w<N;w+=32){const win=ev.filter(e=>e[0]>=w&&e[0]<w+32&&e[0]<turn),keep=ev.filter(e=>e[0]>=w&&e[0]<w+32&&e[0]>=turn);
   const sc=(e,k)=>{const s=e[0];let v=0;if((e[3]||'').includes('a'))v+=20;if(s%16===0)v+=15;v+=e[2]*3;if(s%2===1)v+=6;if(k>0&&win[k-1][1]!==e[1])v+=4;return v};
   let kept=win.length>t?win.map((e,k)=>[sc(e,k),k,e]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,t).sort((a,b)=>a[1]-b[1]).map(x=>x[2]):win;
   let moved=0;kept.forEach((e,k)=>{const s=e[0];if(moved<2&&s%4===0&&s%16!==0&&k%2===1&&!kept.some(x=>x[0]===s-1)&&!(k>0&&kept[k-1][0]+kept[k-1][2]>s-1)){e[0]=s-1;e[2]=e[2]+1;if(!(e[3]||'').includes('a'))e[3]=(e[3]||'')+'a';moved++}});
   out.push(...kept,...keep)}
  H.ev=out.sort((a,b)=>a[0]-b[0])})}

/* percussion velocity maps */
const PERC_T={"sh":"43834383438343834.8.4.8.4.8.4.8.43834383438343834.8.4.8.43834383","hi":"......6...............6........................................5","lo":"......8.......8.......8...............8.......8.......8.......8.","tb":"....8.......8..."};
/* v1.0: congas thinned to about 5 hits per 2 bars (the reference songs: about 3), new ACCENTS and one-sound patterns at the end */
const PERC_VAR=[PERC_T,
 {"sh":"62626262626262626.6.6.6.6.6.6.6.62626262626262626.6.6.6.62626262","hi":"......7.......7.......7.......7.......7.......7.......7.......7.","lo":".......8.......................................................8","tb":"....7.......7..."},
 {"sh":"8.5.8.5.8.5.8.5.","hi":".6.6...6...............6...............6...............6.....6.6","lo":"..........................................................8.8...","tb":"..6...6...6...6."},
 {"rest":1,"sh":"4...4...4...4...","hi":"...8..................................................8......8.8","lo":".....7...............7.......7.......7...............7.....7....","tb":"........8......."},
 {"sh":"7.4.7.4.7.4.7.4.","hi":"......7...............7...............7...............7.......77","lo":"..8...............8.......8.................................8...","tb":"....9.......9..."},
 {"sh":"53635363536353635.6.5.6.5.6.5.6.53635363536353635.6.5.6.53635363","hi":"......7.......7.......7.......7.......7.......7.......7.......7.","lo":"...6...................................................6........","tb":"..5...5...5...5."},
 {"rest":1,"sh":"6.3.6.3.6.3.6.3.","hi":".......4...............4...............4...............4......8.","lo":"..............7...............................7.......7.....8.7.","tb":"....7.......7..."},
 {"rest":1,"sh":"5.3.5.3.5.3.5.3.","hi":"..............................................................75","lo":"......7.......7.......7.......7.......7.......7.......7.......7.","tb":"........7......."},
 {"sh":"62626262626262626.6.6.6.6.6.6.6.62626262626262626.6.6.6.62626262","hi":"..............................6.......................6.........","lo":"......7.......7.......7.......7.......7.......7.......7.......7.","cb":"9..9..9.............8.8.........","tb":"....7.......7..."},
 {"sh":"84848484848484848.8.8.8.8.8.8.8.84848484848484848.8.8.8.84848484","hi":"..7.......7.......7.......7.......7.......7..................7.7","lo":"..............................7.......................7.........","tb":"....8.......8..."},
 {"sh":"6.4.6.4.6.4.6.4.","hi":".......7...............7...............7......................77","lo":"......9...............9...............9...............9.......7.","cb":"9...9.9...9.9..."},
 {"sh":"9595959595959595","hi":".......6.......6.......6...............6.......6.......6...6...6","lo":"............................................................7.7.","tbAll":1},
 {"sh":"5.5.5.5.5.5.5.5.","tb":"9.6.9.6.9.6.9.6.","lo":"......7.........................................................","tbAll":1,"hi":"......................................................."},
 {"sh":"63636363636363636.6.6.6.6.6.6.6.63636363636363636.6.6.6.63636363","hi":"..............................7.............................7...","lo":"......8.......8.......8...............8.......8.......8.....8.8.","cb":"9..7..9...7.9..."},
 {"sh":"6.3.6.3.6.3.6.3.","hi":"......7.......7.......7...............7.......7.......7......777","lo":"..............................................................8."},
 {"rest":1,"hi":"..7..7....................7..7....7...............7.......7.77..","lo":"..............................................................8.","cb":"..7...7...7...7."},
 {"rest":1,"hi":"......9.......8."},
 {"rest":1,"hi":".......8.......7","lo":"......7........."},
 {"rest":1,"hi":"......9...............8.......7.","lo":"..............8...............8."},
 {"rest":1,"hi":".9...............9..............","lo":".........8...............8......"},
 {"rest":1,"hi":"......9........8......9.......9.","lo":"..............7.......7........."},
 {"rest":1,"hi":"..7.97....7.97....7.97....7.979.","lo":"......8.......8.......8.....88.."},
 {"rest":1,"hi":"9.....9.....9.......9...9.......","lo":"..............7...............7."},
 {"rest":1,"hi":"......9.......9.......9.......9.......9.......9.......9...9999","lo":"..........8...............8...........8...............8...8888.."},
 {"rest":1,"hi":"9..9..9...9.9...","lo":"..9..9..9...9.9."},
 {"sh":"7474747474747474","lo":"..............8."},
 {"rest":1,"hi":"..............9...............9.......................9.....99","lo":"......8...............8...............8...............8......."}];
/* main voice of each pattern (hand drums, shaker, bell) and the sounds it is written for (null = any hand drum) */
const PERC_MAIN=["hand", "hand", "hand", "hand", "hand", "hand", "hand", "hand", "bell", "hand", "bell", "shaker", "shaker", "bell", "hand", "bell", "hand", "hand", "hand", "hand", "hand", "hand", "hand", "hand", "hand", "shaker", "hand"];
/* v1.0: one main voice per card (plus at most one helper) */
const PERC_G={hand:['hi','lo'],shaker:['sh','tb'],bell:['cb']};
const PERC_FIT=[null,null,null,null,null,null,["congas","808"],["bongos"],["claves","agogo"],null,["agogo"],["cabasa","tamb"],["tamb"],null,null,null,null,null,null,null,null,["bongos"],["claves"],["timbales","syndrum"],["agogo"],["cabasa","tamb"],["syndrum","808"]];
/* bass lines, relative to the chord (format in parseBass below). 64 lines (v0.135): Wim's 22 KEEPs from the first rating rounds,
   plus 42 lines written to the research rules (Basslines section of the Underground Disco doc). Lines with steps 32-63 are full 4-bar lines. */
/* v1.0: STRUT, TIGHT FUNK, OCTAVE DISCO and ONE-NOTE PUMP thinned to about 6 notes a bar (one note per beat, two on the 1), matching the reference songs */
const BASS_LIB={
 chic:["0 0 2 A,3 0 1,6 o 1,8 5 1,14 o 1,16 0 2 A,19 0 1,22 o 1,24 5 1,30 5 1,32 0 2 A,35 0 1,38 o 1,40 5 1,46 o 1,48 0 2 A,51 0 1,54 o 1,56 5 1,58 b 1,59 x,60 o 1,61 b 1,62 5 1,63 <0 1", "0 0 2 A,2 0 1,4 o 1,10 5 1,14 3 1,16 0 2 A,18 0 1,20 o 1,26 5 1,28 3 1,32 0 2 A,34 0 1,36 o 1,42 5 1,46 3 1,48 0 2 A,50 0 1,52 o 1,56 5 1 A,58 3 1,59 x,60 4 1,61 5 1,62 b 1,63 <0 1", "0 0 2 A,4 0 2,8 0 2 A,14 o 1,16 0 2 A,18 o 1 6,22 5 1,24 3 2 A,30 ^0 1,32 0 2 A,36 0 2,40 0 2 A,46 o 1,48 0 2 A,50 o 1 6,54 5 1,56 3 1 A,57 4 1,58 5 1,60 b 1,61 o 1 A,62 <<0 1,63 <0 1", "0 0 2 A,2 0 1 5,4 0 2 A,8 o 1,14 5 1,18 0 1 5,20 o 1 q,26 5 1,30 <0 1,32 0 2 A,34 0 1 5,36 0 2 A,40 o 1,46 5 1,50 0 1 5,54 3 1,56 4 1,58 5 1 /,60 6 1,62 <<0 1,63 <0 1", "0 0 2 A,2 o 1 5,6 o 1 5,8 0 2 A,12 3 2 A,16 0 2 A,18 o 1 5,22 5 1,24 4 2 A,30 ^0 1,32 0 2 A,34 o 1 5,38 o 1 5,40 0 2 A,44 3 2 A,48 0 2 A,50 o 1 5,54 5 1,56 4 1 A,57 x,58 3 1,59 2 1,60 0 1 A,61 x,62 <<0 1,63 <0 1", "0 0 2 A,3 0 1,6 o 1,10 5 1,14 o 1,16 0 2 A,19 0 1,22 o 1,26 b 2 A,29 5 1,32 0 2 A,35 0 1,38 o 1,42 5 1,46 o 1,48 0 2 A,51 0 1,54 o 1,56 0 1 A,57 o 1,58 5 1,59 b 1,60 5 1,61 x,62 <0 1,63 0 1 An", "0 0 2 A,3 o 1,6 0 1,8 5 2 A,13 b 1,16 0 2 A,19 o 1,22 0 1,24 3 2 A,30 o 1,32 0 2 A,35 o 1,38 0 1,40 5 2 A,45 b 1,48 0 2 A,51 o 1,54 0 1,56 5 1 A,58 b 1,59 o 1,60 x,61 5 1,62 4 1,63 <0 1", "0 0 2 A,2 0 1,4 o 1 p,10 o 1 p,13 5 1,16 0 2 A,18 0 1,20 o 1 p,26 o 1 p,29 4 1,32 0 2 A,34 0 1,36 o 1 p,42 o 1 p,45 5 1,48 0 2 A,50 0 1,52 o 1 p,56 b 1 A,57 x,58 5 1,59 o 1 p,60 5 1,61 3 1,62 2 1,63 <0 1", "0 0 2 A,3 0 1,5 o 1,10 0 2 A,14 b 1,16 0 2 A,19 0 1,21 o 1,26 3 2 A,30 o 1,32 0 2 A,35 0 1,37 o 1,42 0 2 A,46 b 1,48 0 2 A,51 0 1,53 o 1,56 b 1 A,57 o 1,58 x,59 5 1,60 4 1,61 x,62 <0 1,63 0 1 An"],
 funk:["0 0 3 A,7 o 2 A,10 5 2,12 b 3,16 0 3 A,23 o 2 A,26 4 2,28 5 3,32 0 3 A,39 o 2 A,42 5 2,44 b 3,48 0 3 A,55 o 2 A,58 5 1,59 x,60 b 1,61 5 1,62 4 1,63 <0 1", "0 0 2 A,3 0 1 q,6 b 4 A/,10 o 2,12 5 4,16 0 2 A,19 0 1 q,22 b 4 A/,26 o 2,30 <0 2,32 0 2 A,35 0 1 q,38 b 4 A/,42 o 2,44 5 4,48 0 2 A,51 0 1 q,54 b 2 A/,56 o 1,58 5 1,59 x,60 3 2,62 <<0 1,63 <0 1", "0 l 1 A,1 o 1 p,4 o 1 p,9 o 1 p,12 o 1 p,16 l 1 A,17 o 1 p,20 o 1 p,25 o 1 p,30 3 1,32 l 1 A,33 o 1 p,36 o 1 p,41 o 1 p,44 o 1 p,48 l 1 A,49 o 1 p,52 o 1 p,56 l 1 A,57 o 1 p,58 x,59 5 1,60 o 1 p,61 b 1,62 5 1,63 <0 1", "0 0 2 A,3 0 1,6 o 1,11 5 1,14 3 1,16 0 2 A,19 0 1,22 o 1,27 4 1,30 3 1,32 0 2 A,35 0 1,38 o 1,43 5 1,46 3 1,48 0 2 A,51 0 1,54 o 1,56 x,57 0 1,58 o 1 A,59 x,60 5 1,61 4 1,62 3 1,63 <0 1", "0 0 2 A,3 o 1 6,7 m 1 /,8 3 2 A,14 5 1,16 0 2 A,19 o 1 6,23 m 1 /,24 3 2 A,30 <0 1,32 0 2 A,35 o 1 6,39 m 1 /,40 3 2 A,46 5 1,48 0 2 A,51 o 1 6,55 m 1 /,56 3 1 A,58 5 1,59 6 1,60 b 1,61 o 1 A,62 b 1,63 <0 1", "0 0 2 A,3 0 1 7,5 o 2 A,10 0 2 A,13 5 1,16 0 2 A,19 0 1 7,21 o 2 A,26 4 1,30 2 1,32 0 2 A,35 0 1 7,37 o 2 A,42 0 2 A,45 5 1,48 0 2 A,51 0 1 7,53 o 2 A,56 5 1,57 x,58 4 1,59 m 1 /,60 3 1,61 2 1,62 0 1,63 <0 1", "0 0 2 A,3 0 1,6 o 1 p,10 5 1,14 o 1 p,16 0 2 A,19 0 1,22 o 1 p,25 3 1,30 b 1,32 0 2 A,35 0 1,38 o 1 p,42 5 1,46 o 1 p,48 0 2 A,51 0 1,54 o 1 p,56 b 1,57 5 1,58 x,59 4 1,60 3 1,61 x,62 <0 1,63 0 1 q", "0 0 2 A,7 o 2 A,11 0 1,14 b 1 p,16 0 2 A,23 o 2 A,27 0 1,29 4 1,32 0 2 A,39 o 2 A,43 0 1,46 b 1 p,48 0 2 A,55 o 2 A,57 x,58 b 1,59 o 1 p,60 x,61 5 1,62 <<0 1,63 <0 1", "0 0 2 A,2 0 1 q,4 o 1 p,8 5 2 A,13 o 1 p,16 0 2 A,18 0 1 q,20 o 1 p,24 3 2 A,29 b 1,32 0 2 A,34 0 1 q,36 o 1 p,40 5 2 A,45 o 1 p,48 0 2 A,50 0 1 q,52 o 1 p,56 b 1 A,57 o 1 p,58 x,59 5 1,60 x,61 4 1,62 3 1,63 <0 1", "0 0 3 A,6 o 2 A,11 5 1,14 b 1,16 0 3 A,22 o 2 A,27 3 1,30 5 1,32 0 3 A,38 o 2 A,43 5 1,46 b 1,48 0 3 A,54 o 2 A,56 x,57 b 1,58 o 1 p,59 x,60 5 1,61 4 1,62 x,63 <0 1"],
 octave:["0 0 2 A,2 o 1,6 o 2,10 o 1,14 o 2,16 0 2 A,18 o 1,22 o 2,26 o 2,30 o 1,32 0 2 A,34 o 1,38 o 2,42 o 1,46 o 2,48 0 2 A,50 o 1,54 o 2,56 0 1 A,57 x,58 o 1,59 5 1,60 b 1,61 o 1,62 5 1,63 <0 1", "0 0 2 A,2 o 1 p,6 o 1,10 o 1 p,14 o 1,16 0 2 A,18 o 1 p,22 o 1,26 o 1 p,30 <0 1,32 0 2 A,34 o 1 p,38 o 1,42 o 1 p,46 o 1,48 0 2 A,50 o 1 p,54 o 1,56 0 1 A,58 o 1 p,59 x,60 5 1,61 o 1,62 b 1,63 <0 1", "0 0 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 0 2 A,18 o 1,22 o 1,26 o 1,30 o 1,32 0 2 A,34 o 1,38 o 1,42 o 1,46 o 1,48 0 2 A,50 o 1,54 o 1,56 0 1,58 o 1,59 5 1,60 b 1,61 o 1,62 5 1,63 <0 1", "0 0 2 A,2 o 1,6 o 1,10 o 1,14 b 1,16 0 2 A,18 o 1,22 o 1,24 5 2 A,30 <<0 1,32 0 2 A,34 o 1,38 o 1,42 o 1,46 b 1,48 0 2 A,50 o 1,54 o 1,56 5 1 A,57 x,58 o 1,59 b 1 5,60 5 1,61 4 1,62 <<0 1,63 <0 1", "0 o 2 A,2 0 2,4 o 2 A,8 o 2 A,12 o 2 A,16 o 2 A,18 0 2,20 o 2 A,24 o 2 A,28 b 2 A,32 o 2 A,34 0 2,36 o 2 A,40 o 2 A,44 o 2 A,48 o 2 A,50 0 2,52 o 2 A,56 o 1 A,58 5 1,59 x,60 b 1 A,61 5 1,62 0 1,63 <0 1", "0 0 2 A,2 o 1,4 o 2 A,10 o 1,13 5 1,16 0 2 A,18 o 1,20 o 2 A,24 3 2 A,28 5 2 A,32 0 2 A,34 o 1,36 o 2 A,42 o 1,45 5 1,48 0 2 A,50 o 1,52 o 2 A,56 3 1 A,58 o 1,59 4 1,60 5 1 A,61 o 1,62 <<0 1,63 <0 1", "0 0 2 A,2 o 1,6 o 1 p,10 o 1,14 o 1 p,16 0 2 A,18 o 1,22 o 1 p,26 o 1,30 o 1 p,32 0 2 A,34 o 1,38 o 1 p,42 o 1,46 o 1 p,48 0 2 A,50 o 1,54 o 1 p,56 b 1 A,58 o 1,59 x,60 5 1,61 4 1,62 <0 1,63 x", "0 0 2 A,2 o 1 p,6 o 1,10 o 1 p,14 o 1,16 0 2 A,18 o 1 p,22 o 1,26 o 1 p,30 5 1,32 0 2 A,34 o 1 p,38 o 1,42 o 1 p,46 o 1,48 0 2 A,50 o 1 p,54 o 1,56 5 1 A,57 x,58 o 1 p,59 b 1,60 5 1,61 x,62 <<0 1,63 <0 1", "0 o 2 A,2 0 1,4 o 2 A,8 o 2 A,12 o 2 A,16 o 2 A,18 0 1,20 o 2 A,24 o 2 A,28 5 2 A,32 o 2 A,34 0 1,36 o 2 A,40 o 2 A,44 o 2 A,48 o 2 A,50 0 1,52 o 2 A,56 b 1 A,58 o 1,59 x,60 5 1,61 4 1,62 <0 1,63 0 1", "0 0 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 0 2 A,18 o 1,22 o 1,26 o 1,30 b 1,32 0 2 A,34 o 1,38 o 1,42 o 1,46 o 1,48 0 2 A,50 o 1,54 o 1,56 b 1 A,57 x,58 o 1,59 5 1,60 x,61 4 1,62 <0 1,63 0 1 q"],
 italo:["0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 5 1 A,25 5 1 5,26 o 1,27 o 1 5,28 3 1 A,29 3 1 5,30 o 1,31 <0 1","0 0 1 A,1 o 1 5,2 0 1 6,3 o 1 5,4 0 1 A,5 o 1 5,6 5 1 6,7 o 1 5,8 0 1 A,9 o 1 5,10 0 1 6,11 o 1 5,12 0 1 A,13 o 1 5,14 b 1 6,15 o 1 5,16 0 1 A,17 o 1 5,18 0 1 6,19 o 1 5,20 0 1 A,21 o 1 5,22 5 1 6,23 o 1 5,24 0 1 A,25 o 1 5,26 0 1 6,27 o 1 5,28 3 1 A,29 5 1 5,30 o 1 6,31 b 1 5","0 0 1 A,1 0 1 4,2 o 1,3 o 1 5,4 0 1 A,5 0 1 4,6 o 1,7 o 1 5,8 0 1 A,9 0 1 4,10 o 1,11 o 1 5,12 0 1 A,13 0 1 4,14 o 1,15 o 1 5,16 0 1 A,17 0 1 4,18 o 1,19 o 1 5,20 0 1 A,21 0 1 4,22 o 1,23 o 1 5,24 0 1 A,25 0 1 4,26 o 1,27 o 1 5,28 0 1 A,29 0 1 4,30 o 1,31 o 1 5,32 0 1 A,33 0 1 4,34 o 1,35 o 1 5,36 0 1 A,37 0 1 4,38 o 1,39 o 1 5,40 0 1 A,41 0 1 4,42 o 1,43 o 1 5,44 0 1 A,45 0 1 4,46 o 1,47 o 1 5,48 0 1 A,49 0 1 4,50 o 1,51 o 1 5,52 0 1 A,53 0 1 4,54 o 1,55 o 1 5,56 0 1 A,57 0 1 4,58 o 1,59 o 1 5,60 3 1 A,61 5 1 5,62 b 1,63 <0 1","0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 b 1 A,25 b 1 5,26 o 1,27 o 1 5,28 5 1 A,29 5 1 5,30 o 1,31 o 1 5,32 0 1 A,33 0 1 5,34 o 1,35 o 1 5,36 0 1 A,37 0 1 5,38 o 1,39 o 1 5,40 0 1 A,41 0 1 5,42 o 1,43 o 1 5,44 0 1 A,45 0 1 5,46 o 1,47 o 1 5,48 0 1 A,49 0 1 5,50 o 1,51 o 1 5,52 0 1 A,53 0 1 5,54 o 1,55 o 1 5,56 5 1 A,57 5 1 5,58 4 1,59 4 1 5,60 3 1 A,61 3 1 5,62 2 1,63 <0 1","0 0 1 A,1 o 1 5,2 o 1,4 0 1 A,5 o 1 5,6 o 1,8 0 1 A,9 o 1 5,10 o 1,12 0 1 A,13 o 1 5,14 o 1,15 x,16 0 1 A,17 o 1 5,18 o 1,20 0 1 A,21 o 1 5,22 o 1,24 5 1 A,25 o 1 5,26 5 1,28 b 1 A,29 o 1 5,30 b 1,31 x,32 0 1 A,33 o 1 5,34 o 1,36 0 1 A,37 o 1 5,38 o 1,40 0 1 A,41 o 1 5,42 o 1,44 0 1 A,45 o 1 5,46 o 1,47 x,48 0 1 A,49 o 1 5,50 o 1,52 0 1 A,53 o 1 5,54 o 1,56 5 1 A,57 5 1 5,58 4 1,59 x,60 3 1 A,61 2 1,62 <0 1,63 x","0 0 1 A,2 o 1,3 0 1 5,4 0 1 A,6 o 1,7 0 1 5,8 0 1 A,10 o 1,11 0 1 5,12 0 1 A,14 o 1,15 5 1 5,16 0 1 A,18 o 1,19 0 1 5,20 0 1 A,22 o 1,23 0 1 5,24 0 1 A,26 o 1,27 0 1 5,28 3 1 A,30 o 1,31 4 1 5,32 0 1 A,34 o 1,35 0 1 5,36 0 1 A,38 o 1,39 0 1 5,40 0 1 A,42 o 1,43 0 1 5,44 0 1 A,46 o 1,47 5 1 5,48 0 1 A,50 o 1,51 0 1 5,52 0 1 A,54 o 1,55 0 1 5,56 b 1 A,58 o 1,59 5 1 5,60 4 1 A,61 3 1,62 <0 1,63 x"],
 one:["0 0 2 A,3 0 1 q,4 0 2,8 0 2 A,12 0 2,16 0 2 A,19 0 1 q,20 0 2,24 0 2 A,30 5 1,32 0 2,35 0 1 q,36 0 2,40 0 2 A,44 0 2,48 0 2 A,51 0 1 q,52 0 2,56 0 1 A,57 x,58 o 1,60 5 1,61 x,62 b 1,63 <0 1", "0 0 2 A,2 0 1 q,4 0 2 A,8 0 2 A,12 0 2 A,16 0 2 A,18 0 1 q,20 0 2 A,24 0 2 A,30 o 2 A,32 0 2 A,34 0 1 q,36 0 2 A,40 0 2 A,44 0 2 A,48 0 2 A,50 0 1 q,52 0 2 A,56 0 2 A,58 0 1 q,60 5 2 A,62 b 1,63 <0 1", "0 l 2 A,2 o 1,6 o 1,10 o 1,14 o 1,16 l 2 A,18 o 1,22 o 1,24 l 1,25 0 1,26 o 1,27 0 1,28 l 1,29 5 1,30 o 1,31 <0 1", "0 0 3 A,6 0 2,8 0 3 A,14 0 2,16 0 3 A,22 0 2,24 0 3 A,31 0 1 An,32 0 2,38 0 2,40 0 3 A,46 0 2,48 0 3 A,54 0 2,56 0 1 A,58 0 1,59 o 1,61 5 1,63 <0 1", "0 0 2 A,3 0 1,6 0 1,8 0 2 A,14 0 1,16 0 2 A,19 0 1,22 0 1,24 0 2 A,30 o 1,32 0 2 A,35 0 1,38 0 1,40 0 2 A,46 0 1,48 0 2 A,51 0 1,54 0 1,56 0 1 A,57 0 1 q,58 o 1,59 0 1,60 5 1,62 b 1,63 <0 1", "0 0 2 A,2 0 1 q,4 0 2 A,10 0 1 q,12 0 2 A,16 0 2 A,18 0 1 q,20 0 2 A,26 0 1 q,30 o 1,32 0 2 A,34 0 1 q,36 0 2 A,42 0 1 q,44 0 2 A,48 0 2 A,50 0 1 q,52 0 2 A,56 0 1 A,57 x,58 o 1 p,59 0 1 q,60 5 1,61 x,62 <0 1,63 0 1 q", "0 0 2 A,3 0 1 q,6 0 1,8 0 2 A,14 0 1,16 0 2 A,19 0 1 q,22 0 1,24 0 2 A,30 o 1 p,32 0 2 A,35 0 1 q,38 0 1,40 0 2 A,46 0 1,48 0 2 A,51 0 1 q,54 0 1,56 0 1 A,57 x,58 0 1,59 o 1 p,60 x,61 5 1,62 b 1,63 <0 1", "0 0 2 A,3 0 1,4 0 2 A,8 0 2 A,12 0 2 A,16 0 2 A,19 0 1,20 0 2 A,27 o 1 p,28 0 2 A,32 0 2 A,35 0 1,36 0 2 A,40 0 2 A,44 0 2 A,48 0 2 A,51 0 1,52 0 2 A,56 0 1 A,58 o 1 p,59 x,60 5 1 A,61 x,62 <0 1,63 0 1"],
 moog:["0 0 2 A,2 o 2,4 5 2,6 b 2,8 0 2 A,10 o 2,12 5 2,14 b 2,16 0 2 A,18 o 2,20 5 2,22 b 2,24 4 2 A,26 5 2,28 b 2,30 o 2 /","0 0 1 A,2 o 1 6,4 0 1,6 o 1 6,8 3 1 A,10 o 1 6,12 5 1,14 o 1 6,16 0 1 A,18 o 1 6,20 0 1,22 o 1 6,24 b 1 A,26 o 1 6,28 5 1,30 3 1 6","0 0 1 A,2 o 1 6,4 b 1,6 o 1 6,8 5 1 A,10 o 1 6,12 3 1,14 o 1 6,16 0 1 A,18 o 1 6,20 b 1,22 o 1 6,24 5 1 A,26 4 1 6,28 3 1,30 2 1 6","0 0 1 A,2 o 1,4 0 1,6 5 1,8 0 1 A,10 o 1,12 b 1,14 5 1,16 0 1 A,18 o 1,20 0 1,22 5 1,24 3 1 A,26 o 1,28 5 1,30 b 1,32 0 1 A,34 o 1,36 0 1,38 5 1,40 0 1 A,42 o 1,44 b 1,46 5 1,48 0 1 A,50 o 1,52 0 1,54 5 1,56 b 1 A,58 o 1,60 5 1,61 4 1,62 3 1,63 <0 1","0 0 1 A,2 0 1 6,4 o 1,6 0 1 6,8 5 1 A,10 0 1 6,12 b 1,14 0 1 6,16 0 1 A,18 0 1 6,20 o 1,22 0 1 6,24 3 1 A,26 0 1 6,28 5 1,30 o 1 6,32 0 1 A,34 0 1 6,36 o 1,38 0 1 6,40 5 1 A,42 0 1 6,44 b 1,46 0 1 6,48 0 1 A,50 0 1 6,52 o 1,54 0 1 6,56 b 1 A,58 o 1,59 5 1,60 4 1 A,61 3 1,62 2 1,63 <0 1","0 0 1 A,2 0 1,3 o 1 6,4 0 1,6 0 1,7 o 1 6,8 0 1 A,10 0 1,11 5 1 6,12 0 1,14 0 1,15 b 1 6,16 0 1 A,18 0 1,19 o 1 6,20 0 1,22 0 1,23 o 1 6,24 3 1 A,26 3 1,27 5 1 6,28 4 1,30 4 1,31 b 1 6,32 0 1 A,34 0 1,35 o 1 6,36 0 1,38 0 1,39 o 1 6,40 0 1 A,42 0 1,43 5 1 6,44 0 1,46 0 1,47 b 1 6,48 0 1 A,50 0 1,51 o 1 6,52 0 1,54 0 1,55 o 1 6,56 b 1 A,58 b 1,59 o 1 6,60 5 1 A,61 4 1,62 3 1,63 <0 1"],
 offbeat:["2 0 1,6 0 1,10 0 1,14 0 1,18 0 1,22 0 1,26 0 1,29 0 1 q,30 o 1,34 0 1,38 0 1,42 0 1,46 0 1,50 0 1,54 0 1,58 0 1,59 0 1 q,62 5 1,63 <0 1","2 0 2 A,6 0 2,10 0 2 A,14 b 1,15 <0 1,18 0 2 A,22 0 2,26 o 2 A,30 5 2,34 0 2 A,38 0 2,42 0 2 A,46 b 1,47 <0 1,50 0 2 A,54 0 2,58 o 1 A,59 x,61 5 1,62 b 1,63 <0 1","2 0 1 A,5 x,6 0 1,10 0 1 A,13 x,14 o 1,18 0 1 A,21 x,22 0 1,26 5 1 A,29 x,30 b 1,34 0 1 A,37 x,38 0 1,42 0 1 A,45 x,46 o 1,50 0 1 A,53 x,54 0 1,57 0 1 q,58 o 1 A,60 x,61 5 1,62 b 1,63 <0 1","2 0 2 A,6 0 1,7 0 1 q,10 0 2 A,14 o 1,15 x,18 0 2 A,22 0 1,23 0 1 q,26 3 1 A,27 4 1,30 5 1,31 x,34 0 2 A,38 0 1,39 0 1 q,42 0 2 A,46 o 1,47 x,50 0 2 A,54 0 1,55 0 1 q,58 o 1 A,59 x,60 5 1,61 b 1,62 <0 1,63 0 1 q"],
 dub:["0 l 8 A,10 0 3 /,13 x,16 l 8 A,26 5 4 /,31 0 1 qn,32 l 8 A,42 0 3 /,45 x,46 o 1 q,48 l 6 A,55 x,56 0 2,58 b 2 /,60 5 2,62 <0 2","0 0 6 A,8 0 1 q,10 o 2 p,13 x,16 0 6 A,23 x,24 5 2,26 b 4,32 0 6 A,40 0 1 q,42 o 2 p,45 x,48 0 6 A,56 0 1 q,58 o 1 p,59 5 1,61 b 1,62 5 1,63 <0 1","0 l 8 A,10 0 2 /,12 5 2,16 l 8 A,26 b 4 /,32 l 8 A,42 0 2 /,44 3 2,48 4 6 A,56 5 4 /,60 b 2,62 <0 2","0 0 4 A,6 0 1 q,8 o 2 /,12 x,13 0 1 q,16 0 4 A,22 b 1 q,24 5 4 /,30 0 1 q,32 0 4 A,38 0 1 q,40 o 2 /,44 x,45 0 1 q,48 0 4 A,54 0 1 q,56 o 2 /,59 5 1,60 b 2,62 <0 2","0 0 4 A,4 x,6 0 1 q,8 o 2 p,11 x,12 0 2,14 x,16 0 4 A,20 x,22 0 1 q,24 5 2,27 x,28 b 2,30 x,32 0 4 A,36 x,38 0 1 q,40 o 2 p,43 x,44 0 2,46 x,48 0 4 A,52 x,54 0 1 q,56 o 1 p,57 x,58 5 1,60 b 1,61 x,62 <0 2","0 l 3 A,3 x,4 0 1,6 o 1 p,8 x,10 0 2,13 x,14 0 1 q,16 l 3 A,19 x,20 0 1,22 o 1 p,24 x,26 5 2,29 x,30 b 1 q,32 l 3 A,35 x,36 0 1,38 o 1 p,40 x,42 0 2,45 x,46 0 1 q,48 l 3 A,51 x,52 0 1,54 o 1 p,56 x,57 0 1,58 5 1,59 x,60 b 1,61 o 1,62 <0 2","0 0 6 A,7 x,8 0 1 q,10 o 2 p,13 x,14 0 1,16 0 6 A,23 x,24 5 1 q,26 b 2 p,29 x,30 5 1,32 0 6 A,39 x,40 0 1 q,42 o 2 p,45 x,46 0 1,48 0 6 A,55 x,56 0 1 q,58 o 1 p,59 x,60 5 1,61 4 1,62 <0 2"],
 evolve:["0 l 12 A,12 0 4 /,16 3 8 /,24 5 6 /,30 <0 2 /","0 l 6 A,6 0 2 /,8 5 8 /,16 l 6 A,22 0 2 /,24 b 6 /,30 ^0 2","0 l 6 A,6 0 2 /,8 o 4 /,12 5 2,14 x,16 l 6 A,22 0 2 /,24 3 4 /,28 4 2,30 x,32 l 6 A,38 0 2 /,40 o 4 /,44 5 2,46 x,48 l 6 A,52 0 2 /,54 o 2,56 5 2 /,58 x,59 b 1,60 5 2,62 <0 2 /","0 0 4 A,4 x,6 o 2 /,8 5 4 /,12 b 2,14 x,15 0 1 q,16 0 4 A,20 x,22 o 2 /,24 3 4 /,28 4 2,30 x,31 0 1 q,32 0 4 A,36 x,38 o 2 /,40 5 4 /,44 b 2,46 x,47 0 1 q,48 0 4 A,52 x,54 o 2 /,56 5 2,58 b 2 /,60 o 2,62 <0 2"],};
const BASS_TIER={"chic":9,"funk":10,"octave":10,"italo":6,"one":8,"moog":6,"offbeat":4,"dub":7,"evolve":4,"after":11};
/* guitar: R rings, r rings on the top 3 strings only (partial chord), m palm-muted chop, d dead-string scratch, n single-note muted pop. Odd 16ths are upstrokes. */
/* v0.175: every guitar card is a written 4-bar phrase (bars 1-3 groove, bar 2 answers, bar 4 turns around), with rests so the other parts get room */
/* v1.0 FUNK PASS: five near-copies (PUSHED RING, CHICKEN SCRATCH, SIXTEENTH SCRATCH, FUNK SCRATCH, HALF-CHORD SKANK) made way for patterns with their own idea:
   PUSH THE ONE (chords land just before the beat), AROUND THE BEAT (scratch on the beat, chord never on it), ROLLING THREES (a 3-step figure rolling over the barline),
   BACKBEAT CHUCK (a muted chuck with the snare, lots of air), CLAVE STABS (a 3-2 clave, answered 2-3) */
const GTR_LIB=['dmRmdmRmdmRmdmRmdmRmdmRmdmRmd.R.dmRmdmRmdmRmdmRmdmRmdmRmdmRmR.rd','m.R.m.mR.mR.m.m.m.R.m.mR.mR.m.R.m.R.m.mR.mR.m.m.m.R.m.mR..R.rdRd','d.Rd.dR.d.Rd.dR.d.Rd.dR.d.Rd.dddd.Rd.dR.d.Rd.dR.d.Rd.dR.R..R.ddd','.R..dmR..R..dmR..R..dmR..R..d.Rd.R..dmR..R..dmR..R..dmR.R.R.dRdR','..m.R..m.mR..m.R..m.R..m.mR.dm.R..m.R..m.mR..m.R..m.R..m.mR.R.Rd','mRmR..mRmR..mRm.mRmR..mRmR..R.R.mRmR..mRmR..mRm.mRmR..mR..rRmRmR','d..d..R.d..d..R.d..d..R.d.dd..R.d..d..R.d..d..R.d..d..R..R.R.ddd','R.mmR.mmR.mmR.mmR.mmR.mm..mmR.mmR.mmR.mmR.mmR.mmR.mmR.mmR.mmRmRm','..r.d.r...r.d.r...r.d.r...r.dRr...r.d.r...r.d.r...r.d.r..dr.R.R.','mmRmmmRm....mRmmmmRmmmRm..R.mRmmmmRmmmRm....mRmmmmRmmmRmR.R.R.dd','d..Rd.R.d..Rd.R.d..Rd.R.d..Rd.RRd..Rd.R.d..Rd.R.d..Rd.R.dR.R.Rdd','ddrd..rd..rd..rd..rd..rd..rdddrdddrd..rd..rd..rd..rd..rd.rr...rd','rr......rr......rr....rr........rr......rr......rr......rr..rdrd','r..r..r.r..r..r.r..r..r.r..r..rdr..r..r.r..r..r.r..r..r.rdrdrdr.','n.nn..n.n.nn..n.n.nn..n...nnd.ndn.nn..n.n.nn..n.n.nn..n.nnnn.n.n','.r.R.r...r.R.r...r.R.r...r.R.rdr.r.R.r...r.R.r...r.R.r..dr.RdrRd','R.mR.mR.mR.mR.mR.mR.mR.mR.mR.mR.R.mR.mR.mR.mR.mR.mR.mR.mR.mRdRdR','..n...n...n...n...n...n...n.n.n...n...n...n...n...n...n...n.nnn.','....d..R....d.R.....d..R....dmR.....d..R....d.R.....d..R..R.dRdR','R..m..R..m.dR...R..m..R..m.dR.r.R..m..R..m.dR...R..m..R..mR.r.d.','R.dR.dR.d.R.R.d...R.R.d.R.dR.dR.R.dR.dR.d.R.R.d.R.dR.dR.d.R.RdRd','nmnmnmnmnmnmnmnmnmnmnmnmnmnRnmnmnmnmnmnmnmnmnmnmnmnmnmnmnmnRnRnR','R.......dmdmR...R.......dmdmR.r.R.......dmdmR...R.......dmdmRR.R','d.d.R.d.d.d.R.d.d.d.R.d.d.dRR.d.d.d.R.d.d.d.R.d.d.d.R.d.d.dRR.Rd'];
/* v1.0 single-note LINES: picked notes from the chord (0 root, 1 3rd, 2 5th, 3 7th, 4 root up, 5 3rd up), one bar repeated, the 4th bar answers */
const GTR_LINES=[{n:'OCTAVE PLUCK',b:[[0,0],[2,4],[3,0],[6,4],[8,0],[10,4],[11,2],[14,4]],a:[[0,0],[2,4],[3,0],[6,4],[8,2],[10,3],[12,4],[14,5]]},
 {n:'RIFF UP',b:[[0,0],[2,1],[4,2],[6,3],[8,4],[11,3],[12,2],[14,1]],a:[[0,0],[2,1],[4,2],[6,3],[8,4],[10,5],[12,4],[14,2]]},
 {n:'FUNK PICK',b:[[0,0],[2,0],[3,0],[6,1],[8,0],[10,0],[11,0],[14,2]],a:[[0,0],[2,0],[3,0],[6,1],[8,2],[10,3],[12,2],[14,1]]},
 {n:'ANSWER LINE',b:[[8,2],[9,3],[10,4],[12,3],[14,2]],a:[[8,4],[9,5],[10,4],[12,3],[13,2],[14,0]]},
 {n:'PEDAL 16THS',b:[[0,0],[1,0],[2,0],[3,0],[4,4],[5,0],[6,0],[7,0],[8,0],[9,0],[10,0],[11,0],[12,4],[13,0],[14,2],[15,0]],a:[[0,0],[1,0],[2,0],[3,0],[4,4],[5,0],[6,0],[7,0],[8,2],[9,2],[10,3],[11,3],[12,4],[13,4],[14,5],[15,4]]},
 {n:'SKIP & POP',b:[[2,4],[5,2],[7,4],[10,1],[13,4]],a:[[2,4],[5,2],[7,4],[10,3],[12,4],[14,5]]}];
/* keys comping: stabs per 16th with velocity */
const KEYS_LIB={rhodes:['..9...9...9...9.','..9..7....9..7..','9.....7...9.....','..9.....9.9.....','9.....9...9...7.','.....9.......9..'],piano:['..9..9....9..9..','9..9..9...9..9..','..9...9..7..9...','9.9...9.9.9...9.','..99..9...99..9.','9...9..9..9...9.'],
 clav:['..9.7..9..9.7.9.','9..7..9.7.9..7..','.9.9..9..9.9..9.','.99..9.9.99..9.9','9.9.9..99.9.9..9','..9..99...9..99.'],brass:['..9.......9.....','9.........9..9..','......9.......9.','9...........9...','....9.......9.9.','9.....9.........']};
/* v1.0: more OFFBEAT (house offbeat) and EVOLVE (long sliding) lines */
BASS_LIB.offbeat.push('2 0 2 A,6 o 2,10 0 2 A,14 o 2,18 0 2 A,22 o 2,26 0 2 A,30 o 1,31 <0 1,34 0 2 A,38 o 2,42 0 2 A,46 o 2,50 0 2 A,54 o 2,58 5 2 A,62 b 1,63 <0 1',
 '2 0 1 A,6 5 1,10 0 1 A,14 5 1,18 0 1 A,22 5 1,26 o 1 A,30 5 1,34 0 1 A,38 5 1,42 0 1 A,46 5 1,50 0 1 A,54 5 1,58 o 1 A,61 b 1,62 5 1,63 <0 1',
 '2 0 1 A,3 0 1 q,6 0 1,10 0 1 A,11 0 1 q,14 o 1,18 0 1 A,19 0 1 q,22 0 1,26 3 1 A,27 4 1 q,30 5 1,34 0 1 A,35 0 1 q,38 0 1,42 0 1 A,43 0 1 q,46 o 1,50 0 1 A,51 0 1 q,54 b 1,58 5 1 A,59 4 1 q,62 3 1,63 <0 1',
 '2 0 3 A,6 0 1 q,10 0 3 A,14 x,18 0 3 A,22 0 1 q,26 b 3 A,30 x,34 0 3 A,38 0 1 q,42 0 3 A,46 x,50 0 3 A,54 0 1 q,58 o 2 A,60 5 1,62 <0 2');
BASS_LIB.evolve.push('0 0 8 A,8 5 6 /,14 <0 2 /,16 0 8 A,24 b 6 /,30 o 2 /,32 0 8 A,40 3 6 /,46 4 2 /,48 5 8 A/,56 b 4 /,60 o 2 /,62 <0 2',
 '0 l 4 A,4 0 4 /,8 3 4 /,12 5 4 /,16 l 4 A,20 0 4 /,24 5 4 /,28 o 4 /,32 l 4 A,36 0 4 /,40 3 4 /,44 5 4 /,48 l 4 A,52 o 4 /,56 b 4 /,60 5 2 /,62 <0 2',
 '0 l 14 A,14 x,16 l 14 A,30 <0 2 /,32 l 6 A,38 x,40 0 6 /,46 x,48 l 8 A,56 5 4 /,60 b 2 /,62 <0 2',
 '0 l 2 A,2 o 6 /,8 l 2 A,10 0 4 /,14 x,16 l 2 A,18 o 6 /,24 5 4 /,28 b 2 /,30 <0 2,32 l 2 A,34 o 6 /,40 l 2 A,42 0 4 /,46 x,48 l 2 A,50 o 6 /,56 b 4 /,60 5 2,62 <0 2 /');
/* v1.0 AFTER THE KICK: rhythms taken from 23 reference songs (analyzer, lined up to each song's kick). The bass jumps in one 16th after the kick, holds longer, plays fewer notes. Notes re-chosen by hand (the analyzer's notes are unreliable) */
BASS_LIB.after=["1 0 2 A,5 0 2 A,9 0 2 A,13 0 1 A,17 0 2 A,21 0 2 A,25 0 2 A,29 0 1 A,33 0 2 A,37 0 2 A,41 0 2 A,45 o 1 A,49 5 2 A,53 5 2 A,57 b 2 A,61 o 1 A,63 <0 1 q", "5 0 2 A,9 0 3 A,13 0 3 A,21 0 2 A,25 0 2 A,27 5 1 q,29 0 3 A,37 0 2 A,41 0 3 A,45 0 3 A,53 5 2 A,57 b 2 A,59 o 1 q,61 5 2 A,63 <0 1 q", "2 0 5,8 0 2 A,15 o 1 q,18 0 5,24 0 2 A,31 o 1 q,34 0 5,40 0 2 A,47 o 1 q,50 5 5,56 b 2,63 <0 1 q", "0 0 1 A,1 o 1 A,4 0 1 A,5 o 1 A,8 0 1 A,9 o 1 A,12 0 1 A,13 o 1 A,16 0 1 A,17 o 1 A,20 0 1 A,21 o 1 A,24 0 1 A,25 o 1 A,28 0 1 A,29 o 1 A,32 0 1 A,33 o 1 A,36 0 1 A,37 o 1 A,40 0 1 A,41 o 1 A,44 0 1 A,45 o 1 A,48 5 1,49 o 1 A,52 5 1,53 o 1 A,56 b 1,57 5 1 A,60 o 1,61 5 1 A,63 <0 1 q", "1 0 1 A,2 o 1,3 o 2,5 0 2 A,9 0 2 A,13 0 2 A,15 5 1 q,17 0 1 A,18 o 1,19 o 2,21 0 2 A,25 0 2 A,29 0 2 A,31 5 1 q,33 0 1 A,34 o 1,35 o 2,37 0 2 A,41 0 2 A,45 0 2 A,47 5 1 q,49 5 1 A,50 o 1,51 o 2,53 5 2 A,57 b 2 A,61 o 2 A,63 <0 1 q", "1 0 1 A,5 0 2 A,9 0 2 A,13 0 1 A,14 5 2,17 0 1 A,21 0 2 A,25 0 1 A,29 0 1 A,30 o 2,33 0 1 A,37 0 2 A,41 0 2 A,45 0 1 A,46 5 2,49 5 1 A,53 5 2 A,57 b 1 A,61 o 1 A,62 5 1,63 <0 1 q", "1 0 6 A,7 0 1 q,8 0 2 A,11 5 5,20 o 2,22 5 2,26 b 1,27 5 1 q,28 5 4,33 0 6 A,39 0 1 q,40 0 2 A,43 5 5,52 b 2,54 o 2,58 5 2,60 b 2,62 <0 1", "2 0 2,5 0 1 A,6 0 2,11 0 1 q,12 o 1,14 0 2,18 0 1,19 0 1 q,22 0 2,25 0 1 A,26 0 1,27 o 1 q,29 0 1 A,30 5 1,31 b 1 q,34 0 2,37 0 1 A,38 0 2,43 0 1 q,44 o 1,46 0 2,50 5 1,51 5 1 q,54 5 2,57 b 1 A,58 b 1,59 o 1 q,61 o 1 A,62 5 1,63 <0 1 q", "1 0 1 A,2 5 2,5 0 1 A,6 0 2,9 0 1 A,10 0 2,13 0 2 A,17 0 1 A,20 o 2,22 o 2,24 o 2,26 o 2,28 o 2,30 o 2,33 0 1 A,34 5 2,37 0 1 A,38 0 2,41 0 1 A,42 0 2,45 0 2 A,49 5 1 A,52 b 2,54 b 2,56 o 2,58 o 2,60 5 2,62 <0 2", "1 0 2 A,5 0 2 A,9 0 1 A,14 5 1,17 0 1 A,21 0 1 A,22 0 1,25 0 1 A,26 5 1,29 0 1 A,30 o 1,33 0 2 A,37 0 2 A,41 0 1 A,46 5 1,49 5 1 A,53 5 1 A,54 5 1,57 b 1 A,58 o 1,61 5 1 A,62 <0 1", "4 0 1 A,5 o 1 A,7 0 1 q,8 0 1 A,9 o 1 A,12 0 1 A,13 o 1 A,17 0 1 A,21 0 1 A,24 o 2,26 o 2,29 0 1 A,30 5 2,36 0 1 A,37 o 1 A,39 0 1 q,40 0 1 A,41 o 1 A,44 0 1 A,45 o 1 A,49 5 1 A,53 5 1 A,56 b 2,58 o 2,61 5 1 A,62 <0 2"];
/* v1.0 HELD chord rhythms (with lengths): in RHYTHM ▾ and now and then on a card */
const KEYS_HELD=[{n:'HELD',own:'9...............',len:[[0,16]]},{n:'HELD + PUSH',own:'9.............7.',len:[[0,14],[14,2]]},{n:'TWO HOLDS',own:'9.......7.......',len:[[0,8],[8,8]]},
 {n:'LONG + STAB',own:'9.....7...9.....',len:[[0,6]]},{n:'OFFBEAT HOLDS',own:'..9.......9.....',len:[[2,6],[10,6]]},
 /* v1.0 two-bar rhythms that mix stabs and a held chord, so bar 2 answers bar 1 with something else than more stabs */
 {n:'STABS, THEN HOLD',own:'..9..9....9..9..9...............',len:[[16,14]]},{n:'HOLD, THEN STABS',own:'9.............7...9..9....9..9..',len:[[0,12]]},
 {n:'PUSH AND HOLD',own:'..9...9......9........9.......7.',len:[[13,9]]},{n:'CALL AND REST',own:'9..9..9.........9.....7.........',len:[[6,6],[22,8]]}];
KEYS_LIB.rhodes.push('...9..9....9...9','..7...9...7...9.','9.....7.........','......9.......9.');KEYS_LIB.piano.push('.9.9..9..9.9..9.','..9.9...9.9...99','..9..9..9..9...9');
KEYS_LIB.clav.push('.9.79.9..9.79.9.','9.7..97.9.7..979');KEYS_LIB.brass.push('..............9.','9.....9.......9.');
/* v0.175: written 4-bar comps (bar 2 answers, bar 4 turns around) */
KEYS_LIB.rhodes.push('..9...9...9...9...9..7....9....7..9...9...9...9...9..7...9..7.9.','9.....7...9.......9.....9.9.....9.....7...9.......9..7..9...9..7','..9..7....9..7.......9.......9....9..7....9..7....9...9..7.9...9','......9...9..7....9.......9...........9...9..7....9...9...99..7.');
KEYS_LIB.piano.push('..9..9....9..9..9..9..9...9..9....9..9....9..9....9..9..9..9...9','9..9..9...9.......9...9..7..9...9..9..9...9.......99..9...99..99','..9...9..7..9.....9...9.....9..9..9...9..7..9...9.9...9.9.9..9.9');
KEYS_LIB.clav.push('..9.7..9..9.7.9..9.9..9..9.7..9...9.7..9..9.7.9.9..7..9.7.99.979','9..7..9.7.9..7....9..99...9..99.9..7..9.7.9..7...99..9.9.99.9.97');
KEYS_LIB.brass.push('..9.......9...........9.......9...9.......9.....9.....9.....9.9.','9...........9.................9.9...........9.......9.......9.99');
KEYS_LIB.wurli=KEYS_LIB.dxep=KEYS_LIB.vibes=KEYS_LIB.fmep=KEYS_LIB.rhodes;KEYS_LIB.fmclav=KEYS_LIB.clav;KEYS_LIB.vapoly=KEYS_LIB.vasyncs=KEYS_LIB.brass;KEYS_LIB.organ=KEYS_LIB.piano;
/* ---------- v1.0 CARD PASS: every melodic deck measured (notes per bar, air, bars that repeat, look-alikes) and the weak cards dealt with.
   Nothing is removed or renumbered, so saved grooves keep playing what they played: weak cards are only no longer DEALT (the *_SKIP lists),
   and the new patterns are added at the end. ---------- */
/* BASS: new lines for the styles that were look-alikes or wall-to-wall. OCTAVE DISCO gets four rhythms of its own, ITALO three with air in them,
   MOOG two syncopated sequences, OFFBEAT HOUSE a pushed one and a long-note one */
const BASS_N0={},BASS_ADD={"octave": ["0 0 2 A,3 o 1,6 o 1,8 0 2 A,11 o 1,14 o 1,16 0 2 A,19 o 1,22 o 1,24 5 2 A,27 o 1,30 5 1,32 0 2 A,35 o 1,38 o 1,40 0 2 A,43 o 1,46 o 1,48 0 2 A,51 o 1,54 o 1,56 0 1 A,58 o 1,59 5 1,60 b 1,62 5 1,63 <0 1", "0 0 3 A,6 o 1 p,10 o 2,14 o 1 p,16 0 3 A,22 o 1 p,26 5 2,29 o 1 p,32 0 3 A,38 o 1 p,42 o 2,46 o 1 p,48 0 3 A,54 o 1 p,56 0 2 A,58 o 1,60 b 1,61 5 1,62 4 1,63 <0 1", "0 0 2 A,2 o 1,4 0 2,6 o 1,10 o 2,14 o 1,16 0 2 A,23 o 1,24 5 2 A,26 o 1,30 b 2,32 0 2 A,34 o 1,36 0 2,38 o 1,42 o 2,46 o 1,48 0 2 A,55 o 1,56 5 1 A,57 x,58 o 1,60 5 1,61 b 1,62 o 1,63 <0 1", "0 0 2 A,2 o 1,7 0 1 q,8 0 2 A,10 o 1,13 o 1,15 0 1 q,16 0 2 A,18 o 1,23 0 1 q,24 5 2 A,26 o 1,29 5 1,30 b 1,32 0 2 A,34 o 1,39 0 1 q,40 0 2 A,42 o 1,45 o 1,47 0 1 q,48 0 2 A,50 o 1,55 0 1 q,56 3 2 A,58 o 1,60 4 1,61 5 1,62 b 1,63 <0 1"], "italo": ["0 0 2 A,2 o 1,3 o 1 5,4 0 2 A,6 o 1,7 o 1 5,8 0 2 A,10 o 1,11 o 1 5,12 0 2 A,16 0 2 A,18 o 1,19 o 1 5,20 0 2 A,22 o 1,23 o 1 5,24 5 2 A,26 o 1,27 o 1 5,28 5 2 A,32 0 2 A,34 o 1,35 o 1 5,36 0 2 A,38 o 1,39 o 1 5,40 0 2 A,42 o 1,43 o 1 5,44 0 2 A,48 0 2 A,50 o 1,51 o 1 5,52 0 2 A,54 o 1,55 o 1 5,56 3 2 A,58 o 1,59 o 1 5,60 4 1 A,61 5 1,62 b 1,63 <0 1", "0 0 1 A,2 o 1,3 0 1 5,4 0 1 A,6 o 1,8 0 1 A,10 o 1,11 0 1 5,12 0 1 A,14 o 1,16 0 1 A,18 o 1,19 0 1 5,20 0 1 A,22 o 1,24 5 1 A,26 o 1,27 5 1 5,28 5 1 A,30 o 1,32 0 1 A,34 o 1,35 0 1 5,36 0 1 A,38 o 1,40 0 1 A,42 o 1,43 0 1 5,44 0 1 A,46 o 1,48 0 1 A,50 o 1,51 0 1 5,52 0 1 A,54 o 1,56 3 1 A,58 o 1,59 3 1 5,60 4 1 A,61 5 1,62 b 1,63 <0 1", "0 0 1 A,1 0 1 5,2 o 1,4 0 1 A,5 0 1 5,6 o 1,8 0 1 A,9 0 1 5,10 o 1,12 0 1 A,14 o 1,16 0 1 A,17 0 1 5,18 o 1,20 0 1 A,21 0 1 5,22 o 1,24 5 1 A,25 5 1 5,26 o 1,28 0 1 A,30 o 1,32 0 1 A,33 0 1 5,34 o 1,36 0 1 A,37 0 1 5,38 o 1,40 0 1 A,41 0 1 5,42 o 1,44 0 1 A,46 o 1,48 0 1 A,49 0 1 5,50 o 1,52 0 1 A,53 0 1 5,54 o 1,56 3 1 A,57 3 1 5,58 o 1,60 5 1 A,61 b 1,62 o 1,63 <0 1"], "moog": ["0 0 1 A,3 o 1 6,4 5 1,6 b 1 6,8 0 1 A,11 o 1 6,12 5 1,14 3 1 6,16 0 1 A,19 o 1 6,20 b 1,22 5 1 6,24 3 1 A,27 o 1 6,28 4 1,30 5 1 6", "0 0 2 A,3 5 1 6,6 o 1,8 b 2 A,11 5 1 6,14 o 1 6,16 0 2 A,19 5 1 6,22 o 1,24 3 2 A,27 4 1 6,30 5 1 6"], "offbeat": ["2 0 2 A,6 0 1,7 0 1 q,10 0 2 A,14 o 1,18 0 2 A,22 0 1,26 5 2 A,29 0 1 q,30 b 1,34 0 2 A,38 0 1,39 0 1 q,42 0 2 A,46 o 1,50 0 2 A,54 0 1,58 5 2 A,61 0 1 q,62 5 1,63 <0 1", "2 0 3 A,10 o 2 A,14 0 1,18 0 3 A,26 5 2 A,29 x,30 o 1,34 0 3 A,42 o 2 A,46 0 1,50 0 3 A,58 5 2 A,61 x,62 b 1,63 <0 1"]};
Object.keys(BASS_ADD).forEach(st=>{BASS_N0[st]=BASS_LIB[st].length;BASS_LIB[st].push(...BASS_ADD[st])});
/* not dealt any more (0-based): same rhythm as a sibling, 16 notes in every bar, or three notes and every bar the same */
const BASS_SKIP={octave:[1,2,3,6,7,8,9],italo:[1,2,3],moog:[1,2,4,5],offbeat:[0,5,7],after:[2,5],one:[6]};
function bassDealLine(st){const lib=BASS_LIB[st]||BASS_LIB.chic,skip=BASS_SKIP[st]||[],t=BASS_TIER[st]||lib.length,n0=BASS_N0[st]||lib.length,ok=lib.map((_,i)=>i).filter(i=>!skip.includes(i)),main=ok.filter(i=>i<t||i>=n0),P=Math.random()<.8&&main.length?main:ok;return P[Math.floor(Math.random()*P.length)]}
/* CHORD RHYTHMS: four more 4-bar rhythms per sound family (bar 2 answers, bar 4 turns around). They live beside KEYS_LIB and are reached with l = 3000 + index,
   so the old numbers (l below 1000 = any rhythm, 1000+ = a 4-bar one) still mean what they meant */
const KEYS_NEW={"rhodes": ["9..9......9.......9...9......9..9..9......9.......9..9....9..7.9", "...9..9.....9.....9.......9..9.....9..9.....9.....9...9..7..9.9.", "......9..7........9.........9.........9..7........9...9...9.7...", "9.....9....9....9.....9...9.....9.....9....9....9..9..9...9..9.."], "piano": ["9..9....9..9......9..9....9...9.9..9....9..9......9..9..9.9..9.9", "..9..9...9..9.....9..9....9..9....9..9...9..9...9..9..9..9..9.99", "9...9.9...9.9.....9...9.9.....9.9...9.9...9.9.....9.9...9.9.9..9", "..9.......9..9........9...9.......9.......9..9....9..9....9.9.9."], "clav": ["9..7..9.....9.7...9.7.....9..7..9..7..9.....9.7...9.7..9..9.7.99", "..9..7.9....9....9....9..7..9.....9..7.9....9....9.7..9..9.7.9.7", "9.7...9.7.9.......9.7...9.7...9.9.7...9.7.9.......9.7..97.9.7.9.", "...9.7..9.....9.9.....7..9.7.......9.7..9.....9.9..7..9.79..7.97"], "brass": ["9.....9...9.......9.......9..9..9.....9...9.......9...9...9.9.9.", "..9...9......9....9...9...9.......9...9......9..9..9..9...9..9..", "9..9......9...........9..9......9..9......9.......9..9..9...9.9.", "...9..9.......9...9.......9..9.....9..9.......9.9.....9..9..9.99"]};
KEYS_NEW.squelch=KEYS_NEW.brass;KEYS_LIB.squelch=KEYS_LIB.brass;KEYS_NEW.wurli=KEYS_NEW.dxep=KEYS_NEW.vibes=KEYS_NEW.fmep=KEYS_NEW.rhodes;KEYS_NEW.fmclav=KEYS_NEW.clav;KEYS_NEW.vapoly=KEYS_NEW.vasyncs=KEYS_NEW.brass;KEYS_NEW.organ=KEYS_NEW.piano;
const keysAll=k=>(KEYS_LIB[k]||KEYS_LIB.piano).concat(KEYS_NEW[k]||KEYS_NEW.piano);
function keysRhy(kk,l){if(l>=3000){const A=keysAll(kk);return A[(l-3000)%A.length]}const lib=KEYS_LIB[kk]||KEYS_LIB.piano,four=lib.filter(q=>q.length>32);return l>=1000&&four.length?four[l%four.length]:lib[l%lib.length]}
/* not dealt: the 9-hit clavinet bar (as busy as a guitar) and the single hit per bar of the brass family */
const KEYS_SKIP={clav:[7],fmclav:[7],brass:[6],vapoly:[6],vasyncs:[6]};
function keysDealL(snd){const A=keysAll(snd),skip=KEYS_SKIP[snd]||[],ok=A.map((_,i)=>i).filter(i=>!skip.includes(i)),four=ok.filter(i=>A[i].length>32),one=ok.filter(i=>A[i].length<=32),P=Math.random()<.6&&four.length?four:one.length?one:ok;return 3000+P[Math.floor(Math.random()*P.length)]}
/* GUITAR: two cards with air (STAB & SPACE, LATE SKANK) and two single-note lines with rests; MUTED ARP (the same 16 notes as PEDAL 16THS) and FUNK PICK (the same rhythm as OCTAVE PLUCK) are no longer dealt */
GTR_LIB.push("R..m..R.....m.R...R..m..R.....rdR..m..R.....m.R...R..m..R.R.dRd.","....r.....r.d.r.....r..m..r...r.....r.....r.d.r.....r..m..R.R.rd");
GTR_LINES.push({n:'PUSH & ANSWER',b:[[0,0],[3,2],[6,4],[10,2],[13,4]],a:[[0,0],[3,2],[6,4],[8,5],[10,4],[12,3],[14,2]]},{n:'LAZY THIRDS',b:[[2,1],[6,2],[9,1],[14,0]],a:[[2,1],[6,2],[9,4],[11,3],[12,2],[14,1]]});
const GTR_SKIP=[21],GTR_LINE_SKIP=[2],dealIdx=(n,skip)=>{const ok=[];for(let i=0;i<n;i++)if(!skip.includes(i))ok.push(i);return ok[Math.floor(Math.random()*ok.length)]};
/* HOOKS: a hook that is in the library twice is dealt once; FIFTH BOUNCE (WAH RIFF's rhythm), SLAP POPS (FUNK RIFF's) and PUSH STAB (one note, every bar the same) rest */
const HOOK_REST=['FIFTH BOUNCE','SLAP POPS','PUSH STAB'];
function hookDealOk(i){const H=HOOK_LIB[i];if(H.own)return H.ev.length>3;if(HOOK_REST.includes(H.n))return false;for(let k=0;k<i;k++)if(!HOOK_LIB[k].own&&HOOK_LIB[k].n===H.n)return false;return true}
/* STRINGS: OFFBEAT FALLS and QUARTER HITS (the rhythm of DISCO OCTAVES and FALLS) are no longer dealt */
const STR_SKIP=['offfalls','quarter'];

/* v0.175: every string style is a written 4-bar phrase. Bars 1-2 are the style, bars 3-4 are written per style: an answer, a build or a turnaround. */
function str4(st,p,r){const q=p.concat(p.map(e=>e?{...e}:null)),clr=(a,b)=>{for(let s=a;s<b;s++)q[s]=null},hits=(a,v)=>a.forEach((s,k)=>{q[s]={t:'hit',v:v||(k===a.length-1?1:.75)}});
  const W={
   swell(){q[48]={t:'swell',len:10};hits([62])},stab(){clr(32,64);q[32]={t:'stab'};hits([46,62])},
   offbeat(){clr(48,64);hits([50,54,58,60,62])},trem(){clr(56,64);q[60]={t:'fall'}},
   falls(){clr(48,64);[48,52,56,58,60,62].forEach((s,k)=>{q[s]={t:'drip',v:k<3?.85:1}})},
   held(){const i=(p[0]&&p[0].i)||11;q[32]={t:'line',i:i+1,len:15};q[48]={t:'line',i:i+2,len:10,slide:1};q[60]={t:'fall'}},
   susrep(){clr(57,64);hits([62])},bloom(){clr(32,64);q[32]={t:'swell',len:22};for(let k=0;k<4;k++)q[56+k]={t:'run',i:7+k};hits([60])},
   pushed(){clr(48,64);hits([54,58,60,62])},dotted(){clr(48,64);hits([48,51,54,57,60])},clave(){clr(48,64);hits([48,51,54,58,60,62])},
   answer(){clr(32,64);const i=(p[16]&&p[16].i)||10;[48,50,52,54].forEach((s,k)=>{q[s]={t:'line',i:i+2+k,len:k===3?8:2,slide:k?1:0}})},
   climb(){for(let k=0;k<8;k++)q[32+k*4]={t:'line',i:14-k,len:4,slide:1}},descend(){for(let k=0;k<8;k++)q[32+k*4]={t:'line',i:7+k,len:4,slide:1}},
   octpulse(){clr(56,64);q[60]={t:'stab'}},tremrise(){clr(32,48)},tremgate(){clr(56,64);hits([60,62])},
   rain(){[57,59,61,63].forEach(s=>{q[s]={t:'drip',v:.7}})},offfalls(){clr(48,64);[50,54,58,60,62].forEach((s,k)=>{q[s]={t:'drip',v:k>2?1:.8}})},
   swellhit(){clr(48,64);q[48]={t:'swell',len:8};hits([58,60,62])},fastost(){clr(56,64);hits([60])},slowost(){q[60]={t:'ost',c:5}},
   twostabs(){clr(48,64);q[48]={t:'stab'};hits([54,60])},roll(){clr(48,64);[56,57,58,59,60,61,62,63].forEach((s,k)=>{q[s]={t:'hit',v:.6+k*.05}})},
   runs(){clr(56,64);for(let k=0;k<8;k++)q[56+k]={t:'run',i:7+k}},swelldrop(){clr(32,64);q[32]={t:'swell',len:26};q[60]={t:'fall'}},
   counter(){clr(32,64);let i=(p[27]&&p[27].i)||11;[35,39,43,51,55,59].forEach((s,k)=>{i=clamp(i+pick(r,[-1,1,2,-2,1]),7,14);q[s]={t:'line',i,len:k===5?4:2}})},
   quarter(){clr(48,64);hits([48,52,56,58,60,62])},discooct(){clr(48,64);[50,54,58,60,62].forEach((s,k)=>{q[s]={t:'line',i:k%2?14:7,len:k>2?1:2}})},
   callswell(){clr(32,64);q[32]={t:'stab'};[36,38,40].forEach((s,k)=>{q[s]={t:'line',i:12+k,len:2}});q[48]={t:'swell',len:10};hits([62])},
   ost(){clr(58,64);hits([60])},
   line(){clr(32,64);let i=(p[26]&&p[26].i)||11;[34,38,42,50,54,58].forEach((s,k)=>{i=clamp(i+pick(r,[-1,1,1,0,2]),7,14);q[s]={t:'line',i,len:k%3===2?6:4,slide:k&&r()<.3?1:0}})}};
  (W[st]||W.line)();return q}
/* v1.0 WRITTEN STRING LINES (were random walks). [step, scale degree (7 = the key note an octave up), length in 16ths, slide] over 4 bars.
   Each note still lands on the nearest note of the chord, so a line follows the progression. A card picks one of the lines for its style. */
const STR_WRITTEN={
 line:[[[2,9,4],[6,10,4],[10,11,6],[18,12,4],[22,11,4],[26,9,6],[34,9,4],[38,10,4],[42,12,6],[50,13,4,1],[54,12,4],[58,11,6]],
  [[2,13,6],[10,12,6],[18,11,6],[26,10,6],[34,13,6],[42,12,4],[46,11,4],[50,10,8,1],[60,11,4]],
  [[2,11,2],[4,12,2],[6,11,6],[18,9,2],[20,10,2],[22,9,6],[34,11,2],[36,12,2],[38,13,6],[50,12,2],[52,11,2],[54,10,8,1]],
  [[2,7,2],[4,14,10,1],[18,13,4],[22,12,8],[34,7,2],[36,14,10,1],[50,13,4],[54,11,4],[58,12,6]]],
 counter:[[[3,11,2],[7,12,2],[11,10,3],[19,11,2],[23,12,2],[27,13,3],[35,11,2],[39,12,2],[43,10,3],[51,13,2],[55,12,2],[59,11,4]],
  [[3,9,2],[7,9,2],[11,11,3],[19,10,2],[23,10,2],[27,12,3],[35,9,2],[39,11,2],[43,12,3],[51,13,2],[55,11,2],[59,10,4]],
  [[6,12,2],[11,11,2],[14,10,2],[22,11,2],[27,10,2],[30,9,2],[38,12,2],[43,11,2],[46,10,2],[51,11,2],[54,12,2],[59,13,4]]],
 answer:[[[16,9,2],[18,10,2,1],[20,11,2,1],[22,12,8,1],[48,11,2],[50,12,2,1],[52,13,2,1],[54,14,8,1]],
  [[20,13,2],[22,12,2,1],[24,11,6,1],[52,12,2],[54,11,2,1],[56,10,2,1],[58,9,6,1]],
  [[24,10,2],[26,12,2],[28,11,4],[50,11,2],[52,13,2],[54,12,2],[56,14,8,1]]],
 held:[[[0,11,15],[16,11,14,1],[32,12,15,1],[48,13,10,1]],[[0,12,15],[16,11,14,1],[32,12,15],[48,10,12,1]],[[0,9,30],[32,11,15,1],[48,12,12,1]]],
 climb:[[[0,7,4],[4,8,4,1],[8,9,8,1],[16,9,4],[20,10,4,1],[24,11,8,1],[32,11,4],[36,12,4,1],[40,13,8,1],[48,13,4],[52,14,12,1]],
  [[0,7,6],[6,9,6,1],[12,10,4,1],[16,9,6],[22,11,6,1],[28,12,4,1],[32,11,6],[38,13,6,1],[44,14,4,1],[48,14,14]],
  [[2,7,2],[4,8,2],[6,9,2],[8,10,8,1],[18,9,2],[20,10,2],[22,11,2],[24,12,8,1],[34,11,2],[36,12,2],[38,13,2],[40,14,8,1],[50,13,4],[54,14,10,1]]],
 descend:[[[0,14,4],[4,13,4,1],[8,12,8,1],[16,12,4],[20,11,4,1],[24,10,8,1],[32,10,4],[36,9,4,1],[40,8,8,1],[48,9,4],[52,7,12,1]],
  [[0,14,6],[6,12,6,1],[12,11,4,1],[16,13,6],[22,11,6,1],[28,10,4,1],[32,12,6],[38,10,6,1],[44,9,4,1],[48,7,14]],
  [[2,14,2],[4,13,2],[6,12,2],[8,11,8,1],[18,13,2],[20,12,2],[22,11,2],[24,10,8,1],[34,12,2],[36,11,2],[38,10,2],[40,9,8,1],[50,9,4],[54,7,10,1]]]};
/* v1.0 WRITTEN OSTINATOS: 4 bars, one character per note slot (ost = 8ths, fastost = 16ths, slowost = quarters). 0-5 = which note of the chord, . = a rest */
const STR_OST={ost:[2,1.8,['024202420242024.02420242024542..','4212421.4212421.4212421.42124245','0.24.2.40.24.2..0.24.2.40.245.4.','02.402.402.4024.02.402.45.4.2.0.']],
 /* v1.0: bursts of 16ths with a breath after each (it ran through 14 of every 16 steps) */
 fastost:[1,1.1,['0242024202......0242024202......0242024202......02420245024.4...','01210121........0121012101......01210121........012101210212.4..','4202420242......42024202........4202420242......420242024542....']],
 slowost:[4,3.4,['0242024202420245','4321432143214324','042404240424042.']]};
function strOst(st,r){const [mult,len,L]=STR_OST[st],w=pick(r,L),q=Array(64).fill(null);[...w].forEach((c,k)=>{if(c!=='.'&&k*mult<64)q[k*mult]={t:'ost',c:+c,len}});return q}
function strWritten(st,r,stab){const L=pick(r,STR_WRITTEN[st]),q=Array(64).fill(null);L.forEach(([s,i,len,sl])=>{q[s]={t:'line',i,len,slide:sl?1:0}});if(stab)q[0]={t:'stab'};if(st==='held')q[60]={t:'fall'};return q}
const GEN={
 drums(seed,d,r){const sp=spec('drums'),T=sp&&sp.ownT?sp.ownT:sp&&sp.tpl!=null?DRUM_ALL[sp.tpl]:pick(r,DRUM_T[S.era]),own=!!(sp&&sp.ownT),a=accents(seed),p=[],N4=Object.values(T).some(q=>typeof q==='string'&&q.length>32)?64:32;
  for(let s=0;s<N4;s++){const e={k:vel(T.k,s)};
   if(T.sn)e.sn=vel(T.sn,s);if(T.cp)e.cp=vel(T.cp,s);if(d>.15&&T.oh)e.oh=vel(T.oh,s);
   if(d>.25){if(T.ph)e.ph=vel(T.ph,s);if(T.ho)e.ho=vel(T.ho,s);if(T.rd)e.rd=vel(T.rd,s)}if(d>.2){if(T.rs)e.rs=vel(T.rs,s);if(T.lz)e.lz=vel(T.lz,s)}
   if(T.ch&&d>.3){const v=vel(T.ch,s);if(v&&(d>.62||s%2===0))e.ch=v}
   /* v1.1 26 reference songs: about 3.5 closed hats and 2.7 open hats a bar (ours had 2 and 4.3). Open hats only on the and of 2 and 4 (all four offbeats only when busy), the others and the empty 8ths become closed hats */
   if(!own&&e.oh&&s%8===2&&d<.75){e.ch=Math.max(e.ch||0,.62);delete e.oh}
   if(!own&&d>.3&&s%2===0&&!e.oh&&!e.ch)e.ch=s%4===0?.5:.4;
   if(d>.6&&T.gh&&s%16>=8)e.gh=vel(T.gh,s);/* v1.1 template ghosts only in the second half of the bar, and only when busy */if(d>.3&&T.rim)e.rim=vel(T.rim,s);
   /* v1.1 snare/clap ran at 6.4 hits a bar against 3.9 in real songs: the seed rim shots are now at most one a bar, and no extra open hat at the end of the loop */if(!own&&d>.4&&seed[s%32]&&s%16===10&&!e.k&&!e.sn&&!e.cp)e.rim=a[s%32]?.7:.5;
   if(sp){if(sp.oh===false)delete e.oh;if(sp.cs==='clap'){if(e.sn&&!e.cp)e.cp=e.sn;delete e.sn}else if(sp.cs==='snare'){if(e.cp&&!e.sn)e.sn=e.cp;delete e.cp}
    if(sp.gh===false)delete e.gh;else if(sp.gh&&!e.k&&!e.sn&&s%32===31)e.gh=.3/* v1.1: one ghost into the next loop, not two a bar */}
   for(const k in e)if(!e[k])delete e[k];p.push(e)}return p},
 perc(seed,d,r){const a=accents(seed),p=[],sq=spec('perc'),al=sq&&sq.main&&!sq.ownT?new Set([...PERC_G[sq.main],...(sq.help?PERC_G[sq.help]:[])]):null,PT=spec('perc')&&spec('perc').ownT?{...spec('perc').ownT,rest:1}:PERC_VAR[(spec('perc')&&spec('perc').pv)||0]||PERC_T,N4=Object.values(PT).some(q=>typeof q==='string'&&q.length>32)?64:32;
  for(let s=0;s<N4;s++){const e={};
   if(d>.2)e.sh=vel(PT.sh,s);
   if(d>.15&&(vel(PT.hi,s)||(!PT.rest&&seed[s%32]&&s%2===1&&!a[s%32])))e.hi=vel(PT.hi,s)||.65;
   if(d>.15&&vel(PT.lo,s))e.lo=vel(PT.lo,s);
   if(PT.cb){if(d>.3&&!(spec('perc')&&spec('perc').cb===false))e.cb=vel(PT.cb,s)}else if(d>.35&&a[s]&&s%4!==0&&!(spec('perc')&&spec('perc').cb===false))e.cb=s%8===6?.9:.7;
   if(d>.6||(PT.tbAll&&d>.25))e.tb=vel(PT.tb,s);
   for(const k in e)if(!e[k]||(al&&!al.has(k)))delete e[k];p.push(e)}return p},
 bass(seed,d,r){const lib=BASS_LIB[bassStyle()]||BASS_LIB.chic,sp=spec('bass');const line=sp&&sp.own?sp.own:sp&&sp.line!=null?lib[sp.line%lib.length]:lib[bassLinePick(bassStyle(),r)];/* v0.216: sp.own = a line you wrote */return parseBass(line,d)},
 chank(seed,d,r){{const sl=spec('chank');if(sl&&sl.line!=null&&!sl.own){const Ln=GTR_LINES[sl.line%GTR_LINES.length],q=Array(64).fill(null);for(let bar=0;bar<4;bar++){const B=bar===3?Ln.a:Ln.b;B.forEach(([s,c],i)=>{if(d<.3&&s%4)return;const nx=i+1<B.length?B[i+1][0]:16;q[bar*16+s]={k:'n',ln:c,len:Math.max(1,Math.min(4,nx-s)),up:s%2,v:s%4===0?.95:s%2?.7:.82}})}return q}}const sp=spec('chank'),g=sp&&sp.own?sp.own:sp&&sp.g!=null?GTR_LIB[sp.g%GTR_LIB.length]:pick(r,GTR_LIB),N=Math.max(32,g.length),p=Array(N).fill(null);
  for(let s=0;s<N;s++){const k=g[s%g.length];if(k==='.')continue;if(d<.3&&k!=='R'&&k!=='r')continue;if(d<.6&&k==='d'&&s%2)continue;
   p[s]={k,up:s%2,v:k==='R'?.92:k==='r'?.86:k==='n'?(s%2?.75:.9):k==='m'?(s%2?.6:.74):(s%2?.44:.56)};/* v1.0 FUNK PASS: scratches and mutes sit further under the chords, so the accents pop *//* v1.0: strokes you wrote keep their VEL */if(sp&&sp.own&&sp.ownVel){const q=sp.ownVel.find(x=>x[0]===s%g.length);if(q)p[s].v*=VEL_GAIN[q[1]]/.9}/* v1.0: a single picked note you wrote (which chord note) */if(sp&&sp.own&&sp.ownLn&&k==='n'){const q=sp.ownLn.find(x=>x[0]===s%g.length);if(q){p[s].ln=q[1];p[s].len=2}}}
  /* v1.0 ACCENTS (funk pass): the backbeat (2 and 4) is hit harder; a chord on an off 16th with air after it is a push and gets leaned on;
     the chop right after a chord is softer (the hand relaxes); a chord on the one sits back a little. Strokes with their own VEL are left alone */
  if(!(sp&&sp.own&&sp.ownVel))for(let s=0;s<N;s++){const e=p[s];if(!e)continue;const nx=p[(s+1)%N],pv=p[(s+N-1)%N],ring=e.k==='R'||e.k==='r';let a=1;
   if(s%8===4)a*=1.12;if(ring&&s%4&&!nx)a*=1.1;if(!ring&&pv&&(pv.k==='R'||pv.k==='r'))a*=.82;if(ring&&s%16===0)a*=.94;e.v=Math.min(1.1,e.v*a)}
  return p},
 keys(seed,d,r){const kk=keysKind(),p=Array(32).fill(null);
  if(SUSTAIN.has(kk)){p[0]={len:15,fall:kk==='strings'&&r()<.4?1:0};p[16]={len:15,fall:kk==='strings'&&r()<.6?1:0};return p}
  const lib=KEYS_LIB[kk]||KEYS_LIB.piano,sp=spec('keys'),L=sp&&sp.own?sp.own:sp&&sp.l!=null?keysRhy(kk,sp.l):pick(r,lib);
  if(L.length>32)p.length=64,p.fill(null);for(let s=0;s<p.length;s++){const v=vel(L,s);if(!v)continue;if(d<.35&&s%8!==2&&s%8!==6)continue;p[s]={len:kk==='piano'&&r()<.25?2:1,stab:1,v};/* v1.0: chords you wrote keep their lengths (LONG holds the chord) */if(sp&&sp.own){const q=sp.ownLen&&sp.ownLen.find(x=>x[0]===s%L.length);p[s].len=q?q[1]:1;if(p[s].len>2)p[s].stab=0}}
  return p},
 lead(seed,d,r){const k=hookKind(),p=Array(32).fill(null);
  /* ARP: RATE sets 8ths, 16ths or triplets (three notes per beat, placed between the 16ths); SHAPE and RANGE are read as it plays */
  if(k==='arp'){const R=arpRate(d),am=spec('lead')&&spec('lead').mask,open=s=>!am||am[s%16]!=='.';let n=0;if(R==='trip'){for(let i=0;i<24;i++){const pos=i*4/3,s=Math.floor(pos);if(open(s))p[s]={arp:n++,len:4/3,dt:pos-s}}return p}
   /* v1.0 ARP DESIGNER: spec.mask says which steps play (16 characters, . = rest) */const step=R==='8'?2:1;for(let s=0;s<32;s+=step)if(open(s))p[s]={arp:n++,len:step};return p}
  if(k==='acid'){const set=[0,3,10,5,8,12,0,15],a=accents(seed);let last=0;
   for(let s=0;s<32;s++){if(s%16===0)continue;if(!(seed[s]||r()<.35+d*.5))continue;last=pick(r,set);p[s]={ac:last+(a[s]&&r()<.4?12:0),len:1,acc:a[s]?1:0,slide:r()<.25?1:0}}return p}
  /* riff: a short disco motif on the seed's rhythm; bar 2 answers by changing the last note */
  const sp=spec('lead');if(sp&&sp.hook!=null){const H=hookOf(sp);if(H.ev.some(e=>e[0]>=32)||(H.bars&&H.bars<4)){p.length=64;p.fill(null)}evLoop(H.ev,H.bars).forEach(([s,i,len,fl,sd,vl])=>{const e=H.mode==='chord'?{c:i,len}:{i:i+3,len};if(sd)e.sd=sd;if(vl!=null)e.vl=vl;if(fl&&fl.includes('h'))e.h=1;if(H.r==='PIANO')e.pi=1;if(H.nf)e.nf=1;if(fl&&fl.includes('r'))e.r=1;if(fl&&fl.includes('g'))e.g=1;if(fl&&fl.includes('s'))e.slide=1;if(fl&&fl.includes('a'))e.acc=1;p[s]=e});return p}
  const mo=sp&&sp.mo!=null?MOTIFS[sp.mo]:pick(r,MOTIFS),hits=[];for(let s=0;s<12;s++)if(seed[s]&&(s%2===0||d>.6))hits.push(s);
  while(hits.length<mo.length)hits.push(Math.min(11,(hits.at(-1)??-3)+3));
  const use=hits.slice(0,Math.max(mo.length,Math.round(2+d*3)));
  use.forEach((s,k)=>{const g=Math.max(1,Math.min(3,(use[k+1]??12)-s));p[s]={mo:mo[k%mo.length],len:g};p[s+16]={mo:k===use.length-1?pick(r,[mo[k%mo.length],mo[k%mo.length]-2,mo[0]]):mo[k%mo.length],len:g}});
  return p},
 hstr(seed,d,r){{const so=spec('hstr');if(so&&so.ownEv){/* v0.228: a string line you wrote */const q=Array(64).fill(null);const off=so.ownV===2?2:7;so.ownEv.forEach(([st,i,len,,,vl,kd])=>{if(st>=64)return;/* v1.0 kd: 1 stab, 2 swell, 3 tremolo, 4 fall (chord moves, the chord decides the notes) */const g=vl!=null?Math.min(1,VEL_GAIN[vl]/.9):null;if(kd===1)q[st]={t:'hit',v:g??.9};else if(kd===2)q[st]={t:'swell',len:Math.max(2,len)};else if(kd===3)q[st]={t:'trem',v:g??.8};else if(kd===4)q[st]={t:'fall'};else{q[st]={t:'line',i:off+i,len};if(vl!=null)q[st].vl=vl}});return q}}let p=Array(32).fill(null);const sp=spec('hstr'),ks=kn('hstr','style',null);
  const st=ks!=null?strByK(ks):sp&&sp.style?sp.style:d<.3?'stab':d<.6?'swell':'line';
  if(st==='swell'){p[0]={t:'swell',len:14};p[16]={t:'swell',len:14}}
  else if(st==='stab'){p[0]={t:'stab'};p[30]={t:'hit'}}
  /* v1.0: the busiest styles breathe (a gap at the end of the bar, accents that lead somewhere) */
  else if(st==='offbeat'){[2,6,10,18,22,26,30].forEach((s,k)=>{p[s]={t:'hit',v:k===2||k===6?1:.7}})}
  /* v1.0: the tremolo shimmers for half a bar and then lets go (it filled three beats of every bar) */else if(st==='trem'){for(let s=0;s<32;s++)if(s%16<8)p[s]={t:'trem',v:s%4===0?1:.6}}
  /* research: fast falling notes on every beat, high octave notes held through the chord changes, a long swell with quick repeats on top */
  else if(st==='falls'){[0,4,8,12,16,20,24,28].forEach((s,k)=>{p[s]={t:'drip',v:k%4===0?1:.8}})}
  else if(st==='held')p=strWritten('held',r)
  else if(st==='susrep'){p[0]={t:'swell',len:15};for(let s=2;s<32;s+=2)if(s!==16)p[s]={t:'trem',v:s%4===2?.8:.55};p[16]={t:'swell',len:15}}
  /* v0.148: 23 more styles, built from the same string moves */
  else if(st==='bloom'){p[0]={t:'swell',len:30}}
  else if(st==='pushed'){[6,14,22,30].forEach((s,k)=>{p[s]={t:'hit',v:k%2?1:.75}})}
  else if(st==='dotted'){[0,3,16,19].forEach((s,k)=>{p[s]={t:'hit',v:k%2?.75:1}})}
  else if(st==='clave'){[0,3,6,10,12,16,19,22,26,28].forEach((s,k)=>{p[s]={t:'hit',v:s%16===0?1:.7}})}
  else if(st==='answer')p=strWritten('answer',r)
  else if(st==='climb')p=strWritten('climb',r)
  else if(st==='descend')p=strWritten('descend',r)
  else if(st==='octpulse'){for(let s=0;s<32;s+=2)if(s%16<12)p[s]={t:'line',i:s%4?14:7,len:1}}
  else if(st==='tremrise'){for(let s=0;s<32;s++)p[s]={t:'trem',v:.25+.75*s/31}}
  else if(st==='tremgate'){for(let s=0;s<32;s++)if(s%4<2)p[s]={t:'trem',v:s%8===0?1:.7}}
  else if(st==='rain'){for(let s=0;s<32;s+=2)if(s%16<12)p[s]={t:'drip',v:s%8===0?1:.85-.04*(s%16)}}
  else if(st==='offfalls'){[2,6,10,14,18,22,26,30].forEach((s,k)=>{p[s]={t:'drip',v:k%2?.75:.95}})}
  else if(st==='swellhit'){p[0]={t:'swell',len:12};p[14]={t:'hit'};p[16]={t:'swell',len:12};p[30]={t:'hit'}}
  else if(st==='fastost'||st==='slowost'||st==='ost')p=strOst(st,r)
  else if(st==='twostabs'){p[0]={t:'stab'};p[16]={t:'stab'}}
  else if(st==='roll'){p[0]={t:'stab'};p[16]={t:'hit',v:.8};[26,27,28,29,30,31].forEach((s,k)=>{p[s]={t:'hit',v:.75+k*.05}})}
  else if(st==='runs'){for(let k=0;k<4;k++){p[12+k]={t:'run',i:7+k};p[28+k]={t:'run',i:9+k}}p[0]={t:'stab'}}
  else if(st==='swelldrop'){p[0]={t:'swell',len:12};p[12]={t:'fall'};p[16]={t:'swell',len:12};p[28]={t:'fall'}}
  else if(st==='counter')p=strWritten('counter',r)
  else if(st==='quarter'){for(let s=0;s<28;s+=4)p[s]={t:'hit',v:s%16===0?1:s%8===4?.75:.55}}
  else if(st==='discooct'){[2,6,10,14,18,22,26,30].forEach((s,k)=>{p[s]={t:'line',i:k%2?14:7,len:2}})}
  else if(st==='callswell'){p[0]={t:'stab'};[4,6,8].forEach((s,k)=>{p[s]={t:'line',i:11+k,len:2}});p[16]={t:'swell',len:14}}
  /* v1.0 PEDAL AND PICKUPS, measured on a deep house record: the fifth of the key held and struck again high up, a three-note climb (1-2-3) into bars 2 and 4,
     and at the end a fall from the fifth down the scale onto a long note. The climbing and falling notes are passing notes that lead to the chord note they land on (see hsPitch) */
  else if(st==='pedal'){p=Array(64).fill(null);const L=(s,i,len,o)=>{p[s]=Object.assign({t:'line',i,len,pk:1},i===11?{ped:1}:{},o||{})};
   /* the pickups (ap -2, -1) are counted from the note they land on in the next bar; the fall (ap +2, +1) from the long note it lands on, the ninth where that fits */
   L(2,11,6);L(9,11,2);L(13,9,1,{ap:-2,nx:1});L(14,9,1,{ap:-1,nx:1});L(16,9,4);L(21,11,3);L(26,11,2);L(29,11,3);
   L(34,11,6);L(41,11,2);L(45,9,1,{ap:-2,nx:1});L(46,9,1,{ap:-1,nx:1});L(48,9,3);L(52,11,2);L(54,8,1,{ap:2,nine:1});L(55,8,1,{ap:1,nine:1});L(56,8,8,{nine:1,slide:1})}
  else p=strWritten('line',r,true);
  if(p.length<64)p=str4(st,p,r);
  /* RUNS: a 16th scale run up into the next phrase, and a falling string drop at the end */
  const run=kn('hstr','runs',0);/* v1.0: off unless you turn RUNS up (every card used to end on the same run) */if(run>.15){const n=run<.5?4:6;for(let k=0;k<n;k++)p[64-n+k]={t:'run',i:7+k};if(run>.6){const m=4;for(let k=0;k<m;k++)p[32-m+k]={t:'run',i:9+k}}}
  if(run>.85)p[60]={t:'fall'};
  return p}
};
/* bass tone letter -> semitones above the chord root, using the chord's own third, fifth and seventh */
/* a written bass line -> 32 steps. Notes: 'step tone length flags', comma separated.
   tones: 0 root, o octave, 5 fifth, 3 third, b seventh, 4 fourth, 2 second, 6 sixth, l low root, h high fifth, x dead note, <T approach T from a semitone below.
   flags: A accent, q quiet, / slide into, p slap pop */
/* line format: "step tone len flags", comma separated. step may be fractional (6.5 = half a 16th late; 0, 1.33, 2.67 = triplets).
   steps 32-63 make it a 4-bar line. tone: 0 root, o octave, l low octave, h 10th, 3/5/b chord tones, 2 4 6 scale, m minor 3rd, d flat 5th (blue notes),
   x dead note, <0 a semitone below the root, <<0 two below, ^0 a semitone above. flags: A accent, q quiet, 1-9 exact loudness, / slide in,
   p pop, n take the NEXT chord (a pushed note), + late, - early */
/* v1.0 note velocity in the writer: 0 ghost, 1 soft, 2 mid, 3 accent (kept as the 6th value of a written note) */
/* v1.0: a written line can be 1, 2 or 4 bars long; shorter lines repeat to fill the 4 bars */
function evLoop(ev,bars){if(!bars||bars>=4)return ev;const L=bars*16,o=[];ev.forEach(e=>{if(e[0]<L)for(let k=0;k<64;k+=L){const c=e.slice();c[0]=e[0]+k;o.push(c)}});return o.sort((a,b)=>a[0]-b[0])}
const VEL_GAIN=[.35,.6,.9,1.15],VEL_NAME=['GHOST','SOFT','MID','ACCENT'];
function parseBass(line,d){const toks=line.split(',').map(t=>t.trim().split(' ')),N=toks.some(t=>+t[0]>=32)?64:32,p=Array(N).fill(null);d=d==null?.6:d;
  toks.forEach(([st,tone,len,fl])=>{const s0=+st,s=Math.floor(s0+1e-6),f=fl||'';let e;
   const ap=/^([<^]+)(.+)$/.exec(tone);
   if(tone==='x')e={tone:'0',len:1,ghost:1,v:.42};
   else if(ap)e={ap:ap[2],dir:(ap[1][0]==='^'?1:-1)*ap[1].length,len:+len||1,v:.7};
   else e={tone,len:+len||1,v:f.includes('A')?1:f.includes('q')?.5:.78};
   if(f.includes('g')){e.ghost=1;e.v=.42}
   if(f.includes('A'))e.acc=1;if(f.includes('/'))e.slide=1;if(f.includes('p')){e.pop=1;e.acc=1;e.v=1}if(f.includes('n'))e.nx=1;
   const dg=/[1-9]/.exec(f);if(dg)e.v=+dg[0]/9;
   const dt=(s0-s)+(f.includes('+')?.22:0)-(f.includes('-')?.22:0);if(Math.abs(dt)>1e-3)e.dt=dt;
   if(d<.3&&!e.acc&&s%4!==0)return;if(s>=0&&s<N)p[s]=e});return p}
/* bass tone letter -> semitones above the chord root */
/* v1.0: 2 and 6 are the key's own notes; 4 is the plain 4th (the 11th, soft over minor chords), or the key's raised 4th over a major chord so it does not rub against the 3rd. between the chord notes (never out of key). A chord rooted outside the key keeps the plain distances */
function bassScaleStep(ci,want,alt){const r=CH[ci].off%12;if(!SCALE.includes(r))return want;const ds=SCALE.map(x=>((x-r)%12+12)%12);return ds.includes(want)?want:ds.includes(alt)?alt:want}
function bassOff(tone,ci){const t=CH[ci].t;return tone==='o'?12:tone==='3'?t[1]:tone==='5'?t[2]:tone==='b'?t[3]:tone==='4'?(CH[ci].t[1]===4?bassScaleStep(ci,6,5):5):tone==='2'?bassScaleStep(ci,2,1):tone==='6'?bassScaleStep(ci,9,8):tone==='l'?-12:tone==='h'?19:tone==='m'?3:tone==='d'?6:0}
const leadBase=()=>pcNear(S.key,57);
function chordTone(ci,c,base){const t=CH[ci].t,root=pcNear((S.key+CH[ci].off)%12,base||62);return root+t[((c%4)+4)%4]+12*Math.floor(c/4)}
const leadPitch=e=>e.m!=null?e.m:e.mo!=null?leadBase()+12+e.mo:e.ac!=null?pcNear(S.key,45)+e.ac:leadBase()+SCALE[e.i%7]+12*Math.floor(e.i/7);
/* ARP knobs on the HOOK step: SHAPE (the order the chord notes come in), RATE, RANGE (how many octaves it climbs) */
const ARP_SHAPES=['up','down','up & down','in from the edges','random'],ARP_RATES=['8','16','trip'],ARP_RATE_NAME={'8':'8ths','16':'16ths',trip:'triplets'};
const arpShape=()=>ARP_SHAPES[Math.min(4,Math.floor(kn('lead','arpShape',0)*5))];
const arpRate=d=>{const v=kn('lead','arpRate',null);return v==null?(d>.5?'16':'8'):ARP_RATES[Math.min(2,Math.floor(v*3))]};
const arpRange=()=>1+Math.min(2,Math.floor(kn('lead','arpRange',.5)*3));
function arpPitch(e,ci,s){const base=chordNotes(ci,55),R=arpRange(),full=[];for(let o=0;o<R;o++)base.forEach(m=>full.push(m+12*o));const L=full.length,n=e.arp,sh=arpShape();let i;
  if(sh==='down')i=L-1-n%L;else if(sh==='up & down'){const P=Math.max(1,2*L-2),q=n%P;i=q<L?q:P-q}
  else if(sh==='in from the edges'){const q=n%L;i=q%2===0?q/2:L-1-(q-1)/2}
  else if(sh==='random')i=Math.floor(rng(n*7919+ci*131+((s||0)>>4)*17)()*L);else i=n%L;
  return full[Math.max(0,Math.min(L-1,i))]}
/* switch the hook between its written hook and the arp, keeping which hook it was */
function toggleArp(){const P=S.players.lead;if(hookKind()==='arp'){S.hookKind=P.prevKind&&P.prevKind!=='arp'?P.prevKind:'riff';if(P.spec)P.spec.kind=S.hookKind}else{P.prevKind=hookKind();S.hookKind='arp';P.spec={...(P.spec||{}),kind:'arp'}}P.kept=false;regen('lead');saveSoon()}

/* interlock and busyness: parts make room for each other; at most 4 busy parts at once */
const hits=pat=>(pat||[]).filter(e=>e&&Object.keys(e).length).length;
const BUSY_AT={drums:99,perc:20,bass:14,chank:14,keys:9,lead:9,hstr:5};
function balance(pk){const P=S.players,g=P.chank.pat||[],free=p=>p!==pk&&!P[p].kept&&!P[p].lock;
  const ring=s=>g[s]&&g[s].k==='R';
  /* congas and cowbell stay off the guitar's ringing chords; Rhodes and piano stabs too */
  for(const which of ['pat','patB'])['perc','keys'].forEach(p=>{if(!free(p)||!P[p][which])return;P[p][which]=P[p][which].map((e,s)=>{if(!e||!ring(s))return e;
   if(p==='keys')return e.stab&&s%4!==0?null:e;const o={...e};delete o.cb;delete o.hi;return o})});
  /* v1.0: busy drum hats (16ths) -> the shaker drops to 8ths and the tambourine to beats 2 and 4, so they don't fight the hats */
  const dh=(P.drums.pat||[]).slice(0,32).filter(e=>e&&(e.ch||e.ph||e.ho)).length;
  if(dh>=12&&free('perc'))for(const which of ['pat','patB']){if(!P.perc[which])continue;P.perc[which]=P.perc[which].map((e,s)=>{if(!e||!(e.sh||e.tb))return e;const o={...e};if(s%2)delete o.sh;if(s%8!==4)delete o.tb;return o})}
  /* busyness: thin perc, then keys, then lead until only 4 parts are busy */
  const busy=()=>PL.filter(p=>!P[p].mute&&p!=='drums'&&hits(P[p].pat)>=BUSY_AT[p]);
  for(const p of ['perc','keys','lead']){if(busy().length<=4)break;if(!free(p))continue;P[p].pat=P[p].pat.map((e,s)=>e&&s%4!==0&&s%8!==6?(p==='perc'&&e.sh?{sh:e.sh}:null):e)}}

/* groove B: a related variation of groove A (same seed, nudged), used by the Track step */
function mutSeed(seed,a,r){const o=seed.slice();if(a<=0)return o;
  for(let s=0;s<32;s++){if(seed[s]&&s%16!==0){const x=r();if(x<a*.15)o[s]=false;else if(x<a*.5){o[s]=false;o[(s+(r()<.5?-1:1)+32)%32]=true}}else if(!seed[s]&&r()<a*.08)o[s]=true}return o}
function makeB(p){const P=S.players[p];if(P.kept)return P.pat;const dens=clamp(P.dens+(p==='perc'?.15:p==='drums'?.08:0),0,1);
  const cand=GEN[p](mutSeed(S.seed,.35,rng(P.rs+7)),dens,rng(P.rs+13)),r=rng(P.rs+29);
  if(p==='drums'||p==='chank')return cand; /* a whole different beat / strum for B */
  return P.pat.map((e,s)=>r()<.45?cand[s]:e)}
function refreshB(){PL.forEach(p=>{S.players[p].patB=makeB(p)})}
function regen(p){const P=S.players[p];if(P.kept)return;P.pat=GEN[p](S.seed,P.dens,rng(P.rs));P.patB=makeB(p);shapeIt(p);balance(p)}
function regenAll(force){PL.forEach(p=>{const P=S.players[p];if((force||!P.lock)&&!P.kept){P.pat=GEN[p](S.seed,P.dens,rng(P.rs));P.patB=makeB(p);shapeIt(p)}});balance();dirty()}
function nudge(p){const P=S.players[p];const cand=GEN[p](S.seed,P.dens,rng(rint()));const r=rng(rint());P.pat=(P.base||P.pat).map((e,s)=>r()<.2?cand[s]:e);P.kept=false;P.patB=makeB(p);shapeIt(p)}

/* ---------- shaping: the bass and hook knobs rewrite the card's line ----------
   The card's own line is kept in P.base (and P.baseB for groove B); the knobs turn it into P.pat.
   kn(part, name, default) reads a knob (46-walk.js). Seeded, so the same knob setting always gives the same line. */
/* v1.0: while you write a part (MINE → WRITE is open) it plays exactly as written; once you close the writer, BUSY, PUSH and WALK work on it again */
const mineOwnSpec=p=>{const sp=S.players[p]&&S.players[p].spec;return !!(sp&&sp.ownN)&&S.mineWriting===p};
const mineOwnSpecAny=p=>{const sp=S.players[p]&&S.players[p].spec;return !!(sp&&sp.ownN)&&S.mineWriting!==p};
function mineWritingEnd(){const p=S.mineWriting;if(!p)return;S.mineWriting=null;try{regen(p);dirty()}catch(e){}}
function shapeIt(p){const P=S.players[p];if(!SHAPE[p]||P.kept||mineOwnSpec(p))return;P.base=P.pat;P.baseB=P.patB;P.pat=SHAPE[p](P.base,0);P.patB=SHAPE[p](P.baseB,1)}
function reshape(p){const P=S.players[p];if(!SHAPE[p]||P.kept||!P.base||mineOwnSpec(p))return;P.pat=SHAPE[p](P.base,0);P.patB=SHAPE[p](P.baseB||P.base,1);balance(p);dirty()}
const relen=(o,max)=>{const N=o.length;for(let s=0;s<N;s++){if(!o[s])continue;let g=1;while(g<max&&s+g<N&&!o[s+g])g++;o[s].len=Math.max(1,Math.min(o[s].len>g?g:o[s].len,g))}return o};
const stretch=(o,max)=>{const N=o.length;for(let s=0;s<N;s++){if(!o[s])continue;let g=1;while(g<max&&s+g<N&&!o[s+g])g++;o[s].len=g}return o};
const SHAPE={
 /* chords: BUSY thins to one hit a bar or fills in comping; PUSH anticipates; CHOP gates hits into French-house stutters; VOICE rolls through inversions and opens the voicing */
 keys(base,salt){const P=S.players.keys,r=rng((P.rs||1)+211+salt*19),b=kn('keys','busy',.5),push=kn('keys','push',0),chop=kn('keys','chop',0),voice=kn('keys','voice',.15);
  let o=base.map(e=>e?{...e}:null);const sus=SUSTAIN.has(keysKind());
  if(b<.5){const t=(.5-b)*2;let first={0:0,1:0};for(let s=0;s<32;s++){if(!o[s])continue;const bar=s>>4;if(!first[bar]){first[bar]=1;continue}if(r()<t*1.1)o[s]=null}stretch(o,sus?16:t>.5?6:2)}
  else{const t=(b-.5)*2;for(let s=0;s<32;s++){if(o[s])continue;if((s%4===2&&r()<t*.75)||(s%2===1&&o[s-1]&&r()<t*.45)||(s%4===3&&t>.6&&r()<t*.35))o[s]={len:1,stab:1,v:.55+.3*r()}}if(sus)stretch(o,16)}/* v0.226: pads hold to the next chord (they were cut to 1 beat) */
  if(push>.05){for(let s=31;s>=1;s--){const e=o[s];if(!e)continue;if(s%4===0&&(!o[s-1]||(o[s-1].v||1)<.7)&&r()<push*(s%16===0?.6:.75)){o[s-1]={...e,v:Math.min(1,(e.v||.8)+.1)};o[s]=null}}}
  if(chop>.05){const reps=chop<.35?2:chop<.65?3:4,gate=1-chop*.6;for(let s=31;s>=0;s--){const e=o[s];if(!e||r()>.35+chop*.65)continue;e.len=Math.max(.35,(e.len||1)*gate);e.stab=1;
    for(let k=1;k<reps&&s+k<32;k++)if(!o[s+k])o[s+k]={len:.5,stab:1,v:(e.v||.8)*(1-.15*k),chop:1}}}
  let k=0;for(let s=0;s<32;s++)if(o[s]){o[s].inv=voice<.2?0:voice<.45?(k++%3):voice<.7?(k++%2)+1:3;o[s].open=voice>=.45?1:0}
  return o},
 bass(base,salt){const P=S.players.bass,r=rng((P.rs||1)+97+salt*13),b=kn('bass','busy',.5),push=kn('bass','push',0),longS=['evolve','pulse','held'].includes(bassStyle()),walk=longS?0:kn('bass','walk',0),N=base.length;
  let o=base.map(e=>e?{...e}:null);
  /* BUSY: under the middle the line thins to roots on the beat and holds them; over it, ghost 16ths and octave pops fill in */
  if(b<.5){const t=(.5-b)*2;for(let s=0;s<N;s++){if(!o[s]||s%16===0)continue;if(s%8===0&&t<.8)continue;if(r()<t)o[s]=null}
   if(t>.7){(N>32?[0,16,32,48]:[0,16]).forEach(s=>{o[s]={tone:'0',len:8,acc:1}});if(t>.9)o=o.map((e,s)=>s%16===0?e:null)}stretch(o,t>.5?8:4)}
  else{const t=(b-.5)*2;for(let s=0;s<N;s++){if(o[s])continue;const prev=o[(s+N-1)%N];
   if(s%4===2&&r()<t*.6)o[s]={tone:'o',len:1,acc:1};else if(s%2===1&&prev&&!prev.ghost&&r()<t*.7)o[s]={tone:'0',len:1,ghost:1}}relen(o,longS?16:4)}
  /* MOVE (long styles): the notes drift through the chord and glide into each other */
  if(longS){const mv=kn('bass','move',.5),cyc=['0','3','5','b','o','5'];let k=0;for(let s=0;s<N;s++){const e=o[s];if(!e||e.ap)continue;if(mv<.25)delete e.slide;else if(s%16!==0&&mv>.25)e.slide=1;
    if(mv>.55&&s>=16&&e.tone&&r()<(mv-.4))e.tone=cyc[(cyc.indexOf(e.tone)+1+k++)%cyc.length]}return o}
  /* WALK: repeated roots start moving through the chord, with walk-ups and leading notes into each new bar */
  if(walk>.05){const cyc=['0','5','o','b','5'];let k=0;for(let s=0;s<N;s++){const e=o[s];if(!e||e.ghost||e.ln||s%16===0)continue;if(e.tone==='0'&&r()<walk*.8)e.tone=cyc[++k%cyc.length]}
   (N>32?[14,30,46,62]:[14,30]).forEach(s=>{if(r()<walk){o[s-2]=o[s-2]||(walk>.5?{tone:'5',len:1}:null);o[s]={tone:walk>.6?'b':'5',len:1};if(s+1<N)o[s+1]={ln:1,len:1,slide:walk>.75?1:0}}})}
  /* PUSH: notes on the beat jump in a 16th early (anticipation), offbeat 8ths slip onto the 'e' */
  if(push>.05){for(let s=N-1;s>=1;s--){const e=o[s];if(!e||e.ln||e.ghost)continue;const prev=o[s-1];
    if(s%4===0&&(!prev||prev.ghost||!(prev.acc))&&r()<push*(s%16===0?.5:.8)){o[s-1]={...e,acc:1};o[s]=null}
    else if(s%4===2&&push>.45&&s+1<N&&r()<(push-.45)*1.4){o[s+1]={...e};o[s]=null}}relen(o,4)}
  return o},
 lead(base,salt){const P=S.players.lead,r=rng((P.rs||1)+131+salt*17),b=kn('lead','busy',.5),push=kn('lead','push',0),vary=kn('lead','vary',.3);
  let o=base.map(e=>e?{...e}:null);const deg=e=>e&&(e.i!=null||e.c!=null),F=e=>e.c!=null?'c':'i';
  /* VARY: bar 2 answers bar 1. Low: an exact repeat. Middle: the last note changes. High: the answer moves up or turns around. */
  const b1=o.slice(0,16),has1=b1.some(Boolean),has2=o.slice(16).some(Boolean);
  if(has1&&deg(b1.find(Boolean))){if(!has2||vary<.2)for(let s=0;s<16;s++)o[s+16]=b1[s]?{...b1[s]}:null;
   if(vary>=.2){let last=-1;for(let s=16;s<32;s++)if(o[s])last=s;
    if(last>=0&&deg(o[last]))o[last][F(o[last])]+=pick(r,[-1,1,2,-2]);
    if(vary>.6){const f0=b1.find(Boolean),first=f0[F(f0)];for(let s=16;s<32;s++)if(deg(o[s])){const k=F(o[s]);o[s][k]=vary>.8?Math.max(0,first-(o[s][k]-first)):o[s][k]+(k==='c'?1:2)}}}}
  /* BUSY: fewer, longer notes ... or grace notes and repeats */
  if(b<.5){const t=(.5-b)*2;let kept=0;for(let s=0;s<32;s++){if(!o[s])continue;if(kept&&s%8!==0&&(o[s].len||1)<2&&r()<t){o[s]=null;continue}kept++}stretch(o,t>.5?8:4)}
  else{const t=(b-.5)*2;for(let s=1;s<32;s++){const e=o[s];if(!e||!deg(e)||o[s-1])continue;if(r()<t*.6){const k=F(e);o[s-1]={[k]:e[k]+1,len:1}}}
   for(let s=0;s<30;s++){const e=o[s];if(e&&deg(e)&&(e.len||1)>=2&&!o[s+2]&&r()<t*.5){const k=F(e);e.len=2;o[s+2]={[k]:e[k],len:1}}}relen(o,6)}
  /* PUSH */
  if(push>.05){for(let s=31;s>=1;s--){const e=o[s];if(!e)continue;if(s%2===0&&(!o[s-1]||(o[s-1].len||1)<2)&&r()<push*.7){o[s-1]={...e};o[s]=null}}relen(o,6)}
  return o}};
