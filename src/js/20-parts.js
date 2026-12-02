/* ---------- part writing ----------
   Each part plays from a small library of real patterns (written as text, one character per 16th),
   then the seed adds accents on top. Patterns are 2 bars (32 steps). balance() makes the parts interlock
   and keeps the loop from getting too busy. The 4th bar turnaround (fill, bass walk-up, chord push)
   is added at play time in 50-sequencer.js.

   Velocity strings: '.' = nothing, '1'..'9' = velocity 0.11..1.
   To add a beat: add an entry to DRUM_T[era]. To add a bass line: add one to BASS_LIB[style]. */
const BASS_STYLES=['chic','funk','octave','italo','one','moog','offbeat','smooth','dub','held','evolve','pulse'];
/* pick a line: the first BASS_TIER lines of a style (KEEPs + research lines) 4 times out of 5 */
function bassLinePick(st,rf){const n=(BASS_LIB[st]||BASS_LIB.chic).length,t=BASS_TIER[st]||n;return rf()<.8||t>=n?Math.floor(rf()*t):t+Math.floor(rf()*(n-t))}
const HOOK_KINDS=['riff','arp','acid'];const BASS_TONES=['round','moog','fm','steel'];const HOOK_TONES=['strings','juno','bell','pluck','square','saw'];
const bassTone=()=>S.bassTone||ERA[S.era].btone;const hookTone=()=>S.hookTone||ERA[S.era].htone;
const BASS_OLD={electro:'funk',acid:'funk',sparse:'dub',pedal:'one',funk16:'funk',long:'held',gallop:'octave'};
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
 disco:[{n:'PHILLY',k:'9...9...9...9...',ch:'7...7...7...7...',oh:'..9...9...9...9.',sn:'....9.......9...',gh:'..........3.....',sw:.54},
  {n:'SIXTEENS',k:'9...9...9...96..',ch:'8484848484848484',sn:'....9.......9...',gh:'...............3',sw:.54},
  {n:'LUSH',k:'9...9...9...9...9...9...9...9..69...9...9...9...9...9...9...9...',ch:'74.474.474.474.4',oh:'..8...8...8...8.',sn:'....9.......9...',cp:'....6.......6...',gh:'..........3...............3...............3............3..3...3.',sw:.55},
  {n:'LIVE HATS',k:'9...9...9...9...',ph:'5...............5...5...5...5...',ch:'..7.7.7.7.7.............',ho:'............8...',oh:'..............9...8...8...8...9.',sn:'....9.......9...',sw:.53},
  {n:'LOOSE',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',ch:'6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6.5.6...',sn:'....9.......9.......9......49...',cp:'....6.......6...',oh:'..............7.',gh:'.......3...............3..3............3...............3.....3.3',sw:.5},
  {n:'RIDE',k:'9...9...9...9...',rd:'7.5.7.5.7.5.7.5.',ph:'....6.......6...',sn:'....9.......9...',gh:'.......3.......3',sw:.54},
  {n:'POST-DISCO',k:'9...6...9...6.5.',ch:'9...9...9...9...',sn:'....9.......9...',cp:'....8.......8...',rs:'............7...',sw:.62,cf:-9},
  {n:'TOM GROOVE',k:'9...9...9...9...',oh:'..9...9...9...9.',sn:'....9.......9...',rim:'.5.5..5..5.5..5.',sw:.55}],
 space:[{n:'COSMIC',k:'9.......9.......',oh:'9...9...9...9...',ch:'..7...7...7...7.',sn:'....8.......8...',cp:'....8.......8...',lz:'9...............................',sw:.52,cf:-6},
  {n:'MUNICH',k:'9...9...9...9...',oh:'..8...8...8...8.',sn:'....8.......8...',sw:.5},
  {n:'MOTORIK',k:'9...9...9...9...9...9...9...9.6.9...9...9...9...9...9..69...9...',ch:'7535753575357535',cp:'....9.......9...',sn:'............3...',rim:'..........4...........4...4...............4...........4...4..4..',sw:.5},
  {n:'BALEARIC',k:'9.....6.9...9...9...9...9...9.5.',ch:'6.4.6.4.6.4.6.4.',oh:'..7.......7.....',cp:'....9.......9...',sw:.55},
  {n:'DRIFT',k:'9.......9...9...',ch:'5.3.5.3.5.3.5.3.',oh:'......6.......6.',cp:'....9.......9...',lz:'................9...............',sw:.53},
  {n:'STARGATE',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9...9.7.',ch:'6363636363636363',cp:'....8.......8...',rim:'..4...4...4...4...4...4...4..44...4...4...4...4...4..4..4..4..4.',sw:.52},
  {n:'ORBIT',k:'9..6..9.9...9...',ch:'5.5.5.5.5.5.5.5.',oh:'..7.......7.....',cp:'....9.......9...',sw:.54}],
 house:[{n:'PARIS 909',k:'9...9...9...9...9...9...9...9.5.',ch:'5757575757575757',oh:'..8...8...8...8.',sn:'....9.......9...',cp:'....9.......9...',sw:.62,cf:-6},
  {n:'NU-DISCO',k:'9...9...9...9...9...9...9.6.9...9...9...9...9...9...9...9...9..6',ch:'5.3.5.3.5.3.5.3.',oh:'..7...7...7...7.',sn:'....8.......8...',cp:'....9.......9...',gh:'.......3.2.............3.2.............3.2.............3.2...3.2',sw:.56,cf:16},
  {n:'LAID BACK',k:'9.......9.....5.',ch:'6.4.6.4.6.4.6.4.',oh:'..............7.',sn:'....9.......9...',cp:'....7.......7...',sw:.55},
  {n:'JACK',k:'9...9...9...9...9...9...9.7.9...9...9...9...9...9...9...9...9.99',oh:'..9...9...9...9.',cp:'....9.......9...',ch:'4.2.4.2.4.2.4.2.',sw:.58},
  {n:'GARAGE',k:'9...9...9...9...9...9...9...9..79...9...9...9...9...9.7.9...9...',ch:'7.3.7.3.7.3.7.3.',oh:'..9...9...9...9.',cp:'....9.......9...',sn:'....6.......6...',gh:'...3......3........3......3..3.....3......3........3...3..3.....',sw:.6},
  {n:'DEEP',k:'9...9...9...9...',ch:'..5...5...5...5.',oh:'..8.......8.....',cp:'....9.......9...',rim:'.......5.......5',sw:.58},
  {n:'GHETTO',k:'9..69...9..69...',ch:'6.6.6.6.6.6.6.6.',cp:'....9.......9..7',sw:.56}]};
/* every beat in one list, for Sgt. Groove's cards: index -> template (with its era) */
const DRUM_ALL=Object.entries(DRUM_T).flatMap(([era,L])=>L.map(T=>({...T,era})));
/* v0.148: 10 more beats. Added after the first 22 so saved songs keep pointing at the same beat. */
const DRUM_X={
 disco:[{n:'BOOGIE',k:'9...9...9..69...',ch:'7.5.7.5.7.5.7.5.',sn:'....9.......9...',gh:'.3.....3..3....3',sw:.58},
  {n:'STRUT',k:'9...9...9...9...9...9...96..9...9...9...9...9...9...9...9...96..',ch:'8.8.8.8.8.8.8.8.',oh:'..............9...............9...............9.......9.......9.',sn:'....9.......9...',cp:'....7.......7...',rim:'...5......5.....',sw:.56},
  {n:'SHUFFLE FUNK',k:'9...9..69...9.6.',ch:'7575757575757575',sn:'....9.......9...',gh:'.......4.4.....4',sw:.6}],
 space:[{n:'NEBULA',k:'9...9...9...9...',ch:'..6...6...6...6.',ph:'6.4.6.4.6.4.6.4.',cp:'....9.......9...',lz:'..............................9.',sw:.52},
  {n:'VOYAGER',k:'9...9...9...9...',oh:'..8...8...8...8.',ch:'5454545454545454',sn:'....8.......8...',rs:'............................7...',sw:.5},
  {n:'PULSAR',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..79...',ch:'9.5.9.5.9.5.9.5.',cp:'....9.......9...',rim:'...4..4....4..4....4..4...4..4.....4..4....4..4....4..4..4.4.4.4',sw:.5}],
 house:[{n:'WAREHOUSE',k:'9...9...9...9...',ch:'..6...6...6...6.',oh:'..9.......9.....',cp:'....9.......9...',rd:'5.5.5.5.5.5.5.5.',sw:.57},
  {n:'FILTER HOUSE',k:'9...9...9...9...9...9...9...9...9...9...9...9...9...9...9..69...',ch:'7373737373737373',oh:'..8...8...8...8...8...8...8...8...8...8...8...8...8...8...8..8..',cp:'....9.......9...',sn:'....5.......5...',sw:.6,cf:8},
  {n:'SHUFFLE HOUSE',k:'9...9...9...9...',ch:'6.46.46.46.46.4.',oh:'..7...7...7...7.',cp:'....9.......9...',sw:.64},
  {n:'TRIBAL',k:'9...9...9...9...',rim:'..5..5...5..5.5.',ch:'5.5.5.5.5.5.5.5.',cp:'....9.......9...',oh:'..............8.',sw:.58}]};
Object.entries(DRUM_X).forEach(([era,L])=>L.forEach(T=>{DRUM_T[era].push(T);DRUM_ALL.push({...T,era})}));
const MOTIFS=[[0,12],[7,10,12],[12,10,7],[0,0,12,10],[3,5,7,5],[12,12,10,12],[7,7,10],[0,3,0,12],[12],[7,12,7]];
const MOTIF_NAMES=['OCTAVE POP','RISING THREE','FALLING THREE','CALL & ANSWER','STEP DANCE','HIGH STAB','REPEATER','BOUNCE','ONE NOTE','FIFTH JUMP'];
const spec=p=>S.players[p]&&S.players[p].spec||null;
const STR_STYLES=['swell','stab','offbeat','trem','ost','line','falls','held','susrep',
 'bloom','pushed','dotted','clave','answer','climb','descend','octpulse','tremrise','tremgate','rain','offfalls','swellhit','fastost','slowost','twostabs','roll','runs','swelldrop','counter','quarter','discooct','callswell'];
/* written disco hooks: [step, scale degree (0 = key root, 7 = an octave up), length in 16ths] over 2 bars, with room to breathe.
   snd: the lead tones that suit the phrase. The hook plays once every 2, 4 or 8 bars (S.hookEvery). */
const HOOK_LIB=[
 {n:'OCTAVE CALL',d:'root and octave, strutting',ev:[[0,7,2,'a'],[3,0,1],[6,7,2],[10,6,2],[28,4,2]],snd:['stab','supersaw','juno']},
 {n:'STRING RUN',d:'a 16th run up into the one',ev:[[0,4,6,'a'],[24,0,1],[25,1,1],[26,2,1],[27,3,1],[28,4,4]],snd:['supersaw','juno']},
 {n:'FALLING STABS',d:'offbeat stabs walking down',ev:[[2,9,1],[6,7,1],[10,6,1],[14,4,2,'a']],snd:['stab','sync','fmpluck']},
 {n:'ITALO PULSE',d:'driving 8ths, then a leap',ev:[[0,4,1],[2,4,1],[4,6,1],[6,4,1],[8,7,2],[12,6,3,'a']],snd:['oct','moog','juno']},
 {n:'SPACE ECHO',d:'three notes, the echo does the rest',ev:[[0,4,4],[6,7,6,'a'],[24,6,4]],snd:['juno','fmpluck','chip']},
 {n:'WHISTLE TOP',d:'one high note that hangs',ev:[[0,11,8],[12,9,3]],snd:['chip','supersaw']},
 {n:'CALL & RESPONSE',d:'question in bar 1, answer in bar 2',ev:[[2,0,1],[4,2,1],[6,4,3],[18,7,1],[20,6,1],[22,4,4,'a']],snd:['stab','supersaw','moog']},
 {n:'SYNCO RIFF',d:'pushed, off the beat',ev:[[3,4,1],[6,4,1],[10,6,1],[11,7,4,'a']],snd:['sync','fmpluck','oct']},
 {n:'BLUE SLIDE',d:'falls down the minor scale',ev:[[0,4,2],[4,3,1],[6,2,1],[8,0,5,'a']],snd:['moog','chip','pwm']},
 {n:'HOUSE STAB',d:'one note, all rhythm',ev:[[2,4,1,'a'],[5,4,1],[10,4,1],[13,4,1]],snd:['stab','fmpluck','sync']},
 {n:'FRENCH LOOP',d:'a filtered loop that turns around',ev:[[0,0,1],[3,0,1],[6,7,1],[10,6,1],[13,4,2,'a']],snd:['oct','juno','pwm']},
 {n:'THE LONG NOTE',d:'two held notes, pure tension',ev:[[0,4,12],[24,2,8]],snd:['supersaw','juno','chip']},
 /* these follow the chords: the numbers are chord tones (0 root, 1 third, 2 fifth, 3 seventh, 4 octave, 5 tenth...) */
 {n:'FUNK RIFF',d:'moves with every chord',mode:'chord',ev:[[0,4,1],[2,4,1],[3,2,1],[6,4,2,'a'],[10,3,1],[12,2,2]],snd:['sync','fmpluck','stab']},
 {n:'CHORD CLIMB',d:'walks up through each chord',mode:'chord',ev:[[0,0,1],[2,1,1],[4,2,1],[6,4,3],[16,1,1],[18,2,1],[20,4,1],[22,5,3,'a']],snd:['fmpluck','pwm']},
 {n:'BRASS HITS',d:'two punches and a fall',mode:'chord',ev:[[2,5,1],[4,5,2],[14,4,1],[15,3,1],[16,2,3,'a']],snd:['stab','supersaw']},
 {n:'TOP LINE',d:'the seventh that falls to the fifth',mode:'chord',ev:[[0,3,6,'a'],[8,2,6],[16,3,6],[24,1,6]],snd:['supersaw','juno','pwm']},
 {n:'GUITAR OCTAVES',d:'a single-note guitar line',mode:'chord',ev:[[0,4,1],[3,4,1],[5,3,1],[7,2,1],[10,4,1],[12,5,2,'a']],snd:['sync','fmpluck']},
 {n:'POLICE LIGHTS',d:'two notes, back and forth',mode:'chord',ev:[[2,4,2,'a'],[6,2,2],[10,4,2],[14,2,2]],snd:['chip','oct','fmpluck']},
 /* arps through the chord */
 {n:'PULSE ARP',d:'16th arp up the chord, hypnotic',mode:'chord',ev:[[0,0,1],[1,1,1],[2,2,1],[3,4,1,'a'],[4,0,1],[5,1,1],[6,2,1],[7,4,1],[8,0,1],[9,1,1],[10,2,1],[11,4,1],[12,0,1],[13,1,1],[14,2,1],[15,4,1]],snd:['moog','oct','pwm']},
 {n:'UP & DOWN',d:'8th arp up and back down',mode:'chord',ev:[[0,0,1],[2,1,1],[4,2,1],[6,4,1],[8,5,1,'a'],[10,4,1],[12,2,1],[14,1,1],[16,0,1],[18,1,1],[20,2,1],[22,4,1],[24,5,1],[26,4,1],[28,2,1],[30,1,1]],snd:['pwm','supersaw','sync']},
 {n:'OCTAVE BOUNCE',d:'root jumping octaves in 16ths',mode:'chord',ev:[[0,0,1,'a'],[1,4,1],[2,0,1],[3,4,1],[4,0,1],[5,4,1],[6,0,1],[7,4,1],[10,0,1],[11,4,1],[14,2,1],[15,6,1],[16,0,1,'a'],[17,4,1],[18,0,1],[19,4,1],[20,0,1],[21,4,1],[22,0,1],[23,4,1],[26,0,1],[27,4,1],[32,0,1,'a'],[33,4,1],[34,0,1],[35,4,1],[36,0,1],[37,4,1],[38,0,1],[39,4,1],[42,0,1],[43,4,1],[46,2,1],[47,6,1],[48,0,1,'a'],[49,4,1],[50,0,1],[51,4,1],[52,0,1],[53,4,1],[54,0,1],[55,4,1],[56,2,1],[57,6,1],[58,2,1],[59,6,1],[60,4,1],[61,6,1],[62,4,4,'a']],snd:['oct','reese','moog']},
 {n:'BROKEN CHORD',d:'skipping arp with gaps',mode:'chord',ev:[[0,0,1],[3,2,1],[4,4,1],[7,1,1],[8,2,1],[11,4,1],[12,5,1,'a'],[14,2,1]],snd:['fmbrass','pwm','supersaw']},
 {n:'TRANCE GATE',d:'one chord tone, gated 16ths',mode:'chord',ev:[[0,4,1,'a'],[1,4,1],[3,4,1],[4,4,1],[6,4,1],[7,4,1],[9,4,1],[10,4,1],[12,2,1],[13,2,1],[15,2,1]],snd:['supersaw','ravesaw','filter']},
 {n:'DOWN SPIRAL',d:'arp falling from the top',mode:'chord',ev:[[0,6,1],[1,5,1],[2,4,1],[3,2,1],[8,5,1],[9,4,1],[10,2,1],[11,1,1],[16,6,1],[17,5,1],[18,4,1],[19,2,1],[24,4,1],[25,2,1],[26,1,1],[27,0,4,'a'],[32,6,1],[33,5,1],[34,4,1],[35,2,1],[40,5,1],[41,4,1],[42,2,1],[43,1,1],[48,6,1],[49,5,1],[50,4,1],[51,2,1],[52,5,1],[53,4,1],[54,2,1],[55,1,1],[56,4,1],[57,2,1],[58,1,1],[59,0,4,'a']],snd:['sync','pwm','moog']},
 {n:'TRIPLET ARP',d:'three-note arp across the beat',mode:'chord',ev:[[0,0,1],[1,2,1],[2,4,1],[3,0,1],[4,2,1],[5,4,1],[6,0,1],[7,2,1],[8,4,1],[9,0,1],[10,2,1],[11,4,1],[12,1,1],[13,2,1],[14,4,1],[15,5,1,'a']],snd:['reese','oct','supersaw']},
 {n:'SLOW ARP',d:'quarter notes, wide and slow',mode:'chord',ev:[[0,0,3],[4,2,3],[8,4,3],[12,5,3,'a'],[16,4,3],[20,2,3],[24,1,3],[28,2,3]],snd:['supersaw','pwm','reese']},
 /* the powerful ones: low, held, rhythmic */
 {n:'ANTHEM',d:'big held root, then a leap up',mode:'chord',ev:[[0,0,6],[8,4,4],[14,3,2],[16,2,8,'a'],[26,1,4]],snd:['supersaw','reese','ravesaw']},
 {n:'POWER STABS',d:'four hits on the root and fifth',mode:'chord',ev:[[0,0,2],[3,2,1],[6,0,2],[10,4,2,'a']],snd:['ravesaw','fmbrass','supersaw']},
 {n:'DROP RIFF',d:'heavy 8ths that fall at the end',ev:[[0,0,1],[2,0,1],[4,7,2,'a'],[8,0,1],[10,0,1],[12,4,1],[14,3,2]],snd:['reese','ravesaw','sync']},
 {n:'SIREN',d:'two long notes a step apart',ev:[[0,4,8],[8,5,6],[16,4,8],[26,3,6,'s'],[32,4,8],[40,5,6],[48,6,8,'a'],[56,5,4,'s'],[60,4,4]],snd:['supersaw','sync','pwm']},
 {n:'NIGHT DRIVE',d:'driving root octaves',mode:'chord',ev:[[2,0,1],[4,4,1,'a'],[6,0,1],[8,4,1],[10,0,1],[12,4,1],[14,2,1],[16,3,1]],snd:['oct','reese','moog']},
 {n:'HORN SECTION',d:'brassy fall, soul style',mode:'chord',ev:[[2,4,2],[5,4,1],[6,3,3],[16,2,2],[19,2,1],[20,1,4,'a']],snd:['fmbrass','stab','supersaw']},
 {n:'BASS HOOK',d:'low and moving, a second bassline',ev:[[0,0,2],[3,2,1],[6,4,2],[10,2,1],[12,0,3,'a']],snd:['reese','moog','ravesaw']},
 {n:'CHORD PUMP',d:'chord stab on every offbeat',mode:'chord',ev:[[2,4,1,'a'],[6,4,1],[10,4,1],[14,4,1],[18,4,1],[22,4,1],[26,4,1],[30,4,1]],snd:['stab','filter','fmbrass']},
 {n:'RISE UP',d:'climbs a whole octave over two bars',ev:[[0,0,2],[4,1,2],[8,2,2],[12,3,2],[16,4,2],[20,5,2],[24,6,2],[28,7,4,'a']],snd:['supersaw','sync','pwm']},
 {n:'STUTTER',d:'one note, chopped',ev:[[0,4,1],[1,4,1],[3,4,1],[6,4,2,'a'],[16,4,1],[17,4,1],[19,4,1],[22,3,2]],snd:['ravesaw','filter','stab']},
 {n:'MOTHERSHIP',d:'slow, huge, space disco',mode:'chord',ev:[[0,0,12,'a'],[16,1,6],[24,2,8]],snd:['supersaw','pwm','reese']},
 {n:'GUITAR LICK',d:'syncopated blues lick',ev:[[0,4,1],[3,3,1],[4,2,1],[6,0,2],[10,2,1],[11,3,1],[12,4,3,'a']],snd:['sync','fmbrass','moog']},
 {n:'TWO PILLARS',d:'two notes, a fifth apart',mode:'chord',ev:[[0,0,4,'a'],[6,2,4],[16,0,4,'a'],[22,2,2],[26,2,4],[32,0,4,'a'],[38,2,4],[48,0,2,'a'],[51,2,2],[54,0,2],[58,2,6]],snd:['reese','supersaw','oct']},
 {n:'HANDS UP',d:'the rave answer phrase',ev:[[0,4,1],[2,4,1],[4,5,2],[8,4,1],[10,2,1],[12,0,3],[16,4,1],[18,4,1],[20,5,2],[24,7,4,'a']],snd:['supersaw','ravesaw','sync']},
 {n:'DUB CHORD',d:'one chord stab, echoing',mode:'chord',ev:[[0,4,2],[20,4,2]],snd:['stab','filter','fmbrass']},
 {n:'WALKER',d:'scale steps down, then up',ev:[[2,7,2,'a'],[6,6,2],[10,5,2],[14,4,2],[18,3,2],[22,4,2],[26,5,2],[30,7,2]],snd:['moog','reese','fmbrass']},
 {n:'TRIPLE HIT',d:'three hits and a held note',mode:'chord',ev:[[2,4,1],[3,4,1],[4,4,1,'a'],[6,2,6],[18,4,1],[19,4,1],[20,4,1,'a'],[22,3,6],[34,4,1],[35,4,1],[36,4,1,'a'],[38,2,6],[50,4,1],[51,4,1],[52,4,1,'a'],[54,5,2],[58,6,6,'a']],snd:['fmbrass','ravesaw','stab']},
 {n:'LOW CALL',d:'a low question, a high answer',ev:[[0,0,3],[4,2,3],[16,7,3],[20,9,3,'a']],snd:['reese','supersaw','oct']},
 /* research-based (v0.137): pedal-point, short riffs, gap fillers, glides, fourths, 8-step sequences, echo stabs */
 {n:'PEDAL TRILL',d:'one held note, short notes dancing above it',ev:[[0,4,14,'a'],[2,7,1],[6,6,1],[10,7,1],[13,9,1],[16,4,14],[18,7,1],[22,6,1],[26,5,1],[29,6,1]],snd:['moog','voxhum','bleep']},
 {n:'BLEEP RIFF',d:'bright bleeps that keep coming back home',ev:[[0,7,1],[2,7,1],[4,6,1],[6,7,2,'a'],[10,4,1],[12,5,1],[14,7,2],[18,6,1],[20,4,2]],snd:['bleep','chip','wah']},
 {n:'FOURTHS RIFF',d:'a gritty riff doubled a fourth up',dbl:5,ev:[[0,0,2],[3,0,1],[6,2,1],[8,3,2],[12,2,1],[14,0,1],[16,0,2],[19,0,1],[22,4,1],[24,3,2],[28,2,1],[30,0,1]],snd:['fourths','sync','wah']},
 {n:'WAH FUNK',d:'bouncy, accented, with slides',ev:[[0,0,1,'a'],[2,7,1,'s'],[3,0,1],[6,2,1,'a'],[8,3,1],[10,4,1,'s'],[11,2,1],[14,0,2,'a']],snd:['wah','moog','talk']},
 {n:'GAP FILLER',d:'answers in the gaps, leaves room for a vocal',ev:[[8,4,1],[10,6,1],[12,7,3,'a'],[24,6,1],[26,4,1],[28,2,3]],snd:['wah','bleep','fmpluck']},
 {n:'SHORT & SHARP',d:'very short notes, all about the rhythm',ev:[[0,4,0.5],[3,4,0.5],[6,6,0.5],[8,7,0.5],[11,6,0.5],[14,4,0.5],[16,4,0.5],[19,4,0.5],[22,7,0.5],[24,9,0.5,'a'],[27,7,0.5],[30,6,0.5]],snd:['bleep','fmpluck','stab']},
 {n:'GLIDE LINE',d:'swooping lead with portamento',ev:[[0,0,3],[4,4,3,'s'],[8,7,6,'sa'],[16,6,3],[20,4,3,'s'],[24,2,6,'s']],snd:['moog','wah','talk']},
 {n:'SEQUENCE 8',d:'8-step sequencer, root octave fifth',mode:'chord',ev:[[0,0,1],[2,4,1],[4,2,1],[6,4,1],[8,0,1],[10,4,1],[12,3,1],[14,4,1],[16,0,1],[18,4,1],[20,2,1],[22,4,1],[24,0,1],[26,4,1],[28,5,1,'a'],[30,4,1]],snd:['harp','oct','moog']},
 {n:'ECHO STAB',d:'sparse stabs, the delay fills the rest',ev:[[2,4,1],[12,4,1],[18,6,1,'a'],[28,4,1]],snd:['voxhum','stab','harp']},
 {n:'HIGH HOLD',d:'a long high note with a tiny answer',ev:[[0,9,10],[12,7,1],[14,8,2],[16,9,12,'a'],[28,10,1],[30,9,2]],snd:['voxhum','supersaw','talk']},
 /* v0.148: 10 more */
 {n:'SPACE LADDER',d:'climbs the scale in 8ths, then hangs',ev:[[0,0,1],[2,1,1],[4,2,1],[6,3,1],[8,4,1],[10,5,1],[12,6,1],[14,7,6,'a']],snd:['juno','supersaw','pwm']},
 {n:'DOUBLE TAP',d:'two quick notes, a gap, two more',ev:[[0,4,1],[1,4,1],[8,6,1],[9,6,1],[16,4,1],[17,4,1],[24,7,2,'a'],[26,6,2]],snd:['stab','sync','fmpluck']},
 {n:'SWOOP',d:'slides up and down, then soars',ev:[[0,4,4,'s'],[4,7,4,'s'],[8,4,4,'s'],[16,4,4,'s'],[20,8,6,'sa']],snd:['moog','ravesaw','reese']},
 {n:'HORN BLAST',d:'short brass shots on the and',ev:[[2,7,1],[6,7,1],[7,9,2],[18,7,1],[22,6,1],[23,4,3,'a']],snd:['fmbrass','stab','oct']},
 {n:'MOON WALK',d:'walks down slowly in half notes',ev:[[2,9,4],[10,8,4],[18,7,4],[26,6,6],[34,9,4],[42,8,4],[50,7,2],[54,6,2],[58,4,6,'s']],snd:['supersaw','pwm','juno']},
 {n:'BOUNCE BACK',d:'root, octave, then a step up',ev:[[2,0,1],[4,7,1,'a'],[7,0,1],[10,7,2],[18,1,1],[20,8,1,'a'],[23,1,1],[26,8,2],[34,0,1],[36,7,1,'a'],[39,0,1],[42,7,2],[50,2,1],[52,9,1,'a'],[55,7,1],[58,4,4]],snd:['oct','sync','bleep']},
 {n:'TALK BACK',d:'a short phrase, repeated with a twist',ev:[[0,4,1],[2,6,1],[3,4,2,'a'],[18,4,1],[20,6,1],[21,7,3,'a'],[32,4,1],[34,6,1],[35,4,2,'a'],[50,7,1],[52,6,1],[54,4,1],[55,2,1],[58,4,4,'s']],snd:['talk','wah','voxhum']},
 {n:'STARLIGHT',d:'high plucks that sparkle',ev:[[0,11,1],[3,9,1],[6,11,1],[10,12,2,'a'],[16,11,1],[19,9,1],[22,7,2]],snd:['chip','fmpluck','bleep','harp']},
 {n:'FILTER RISE',d:'one long note that opens up',ev:[[0,4,12,'a'],[16,4,4],[20,6,8,'a']],snd:['filter','reese','ravesaw']},
 {n:'FOURTHS CHANT',d:'parallel fourths, like a chant',ev:[[0,4,2],[4,3,2],[8,4,2],[12,2,4],[16,4,2],[20,3,2],[24,0,6,'a']],snd:['fourths','fmbrass','pwm']}];
/* percussion velocity maps */
const PERC_T={sh:'4383438343834383',hi:'...7..6....7.5..',lo:'......8.......8.',tb:'....8.......8...'};
const PERC_VAR=[PERC_T,{sh:'6262626262626262',hi:'..7...7...7...7.',lo:'.......8.......8',tb:'....7.......7...'},
 {sh:'8.5.8.5.8.5.8.5.',hi:'.6.6...6.6...6..',lo:'....8.......8...',tb:'..6...6...6...6.'},{rest:1,sh:'4...4...4...4...',hi:'...8.....8.........8.........8.....8.....8.........8..8..8...8.8',lo:'.....7...............7.......7.......7...............7.....7....',tb:'........8.......'},
 {sh:'7.4.7.4.7.4.7.4.',hi:'7..7..7...7..7..',lo:'..8.....8.......',tb:'....9.......9...'},{sh:'5363536353635363',hi:'......7.......7.',lo:'...6.......6....',tb:'..5...5...5...5.'},
 {rest:1,sh:'6.3.6.3.6.3.6.3.',hi:'.4..8..4.4..8....4..8..4....8....4..8..4.4..8....4..8..4.48.8.8.',lo:'............8.7...........8.................8.7.......7.....8.7.',tb:'....7.......7...'},{rest:1,sh:'5.3.5.3.5.3.5.3.',hi:'8.5.7...8.5.7.......7.5.8.5.7.558.5.7...8.5.7...8.5.7.5.8.5.7575',lo:'......7.......7.',tb:'........7.......'},
 {sh:'6262626262626262',hi:'...6.......6....',lo:'......7.......7.',cb:'9..9..9.........'+'....8.8.........',tb:'....7.......7...'},
 /* v0.148: 7 more */
 {sh:'8484848484848484',hi:'..7..7....7..7..',lo:'9.......9.......',tb:'....8.......8...'},
 {sh:'6.4.6.4.6.4.6.4.',hi:'.7..7..7.7..7...',lo:'9.....9...7.....',cb:'9...9.9...9.9...'},
 {sh:'9595959595959595',hi:'.......6.......6',lo:'....7.......7...',tbAll:1},
 {sh:'5.5.5.5.5.5.5.5.',tb:'9.6.9.6.9.6.9.6.',lo:'......7.......7.',tbAll:1},
 {sh:'6363636363636363',hi:'....7.......7...',lo:'......8.......8.',cb:'9..7..9...7.9...'},
 {sh:'6.3.6.3.6.3.6.3.',hi:'7..7..7.7..7..7.',lo:'..8.......8.....'},
 {rest:1,hi:'..7..7....................7..7....7..7............7..7....7.77..',lo:'........8.......8.......................8...............8.....8.',cb:'..7...7...7...7.'}];
/* bass lines, relative to the chord (format in parseBass below). 64 lines (v0.135): Wim's 22 KEEPs from the first rating rounds,
   plus 42 lines written to the research rules (Basslines section of the Underground Disco doc). Lines with steps 32-63 are full 4-bar lines. */
const BASS_LIB={
 chic:["0 0 2 A,3 0 1,6 o 1,8 5 1,10 0 1,12 b 1,14 o 1,16 0 2 A,19 0 1,22 o 1,24 5 1,26 0 1,28 3 1,30 5 1,31 <0 1","0 0 1 A,2 0 1,4 o 1,7 b 1,10 5 1,12 o 1,14 3 1,16 0 1 A,18 0 1,20 o 1,23 b 1,26 5 1,28 3 1,30 0 1,31 <0 1","0 0 1 A,2 0 1 5,4 o 1 q,6 x,8 0 2 A,12 b 1,14 5 1,15 0 2 An,18 0 1 5,20 o 1 q,22 x,24 3 1,26 4 1,28 5 1 /,30 <<0 1,31 <0 1","0 0 2 A,4 0 2,8 0 2 A,12 0 1 4,14 o 1,15 x,16 0 1 A,18 o 1 6,19 x,20 b 2,22 5 1,24 3 2 A,27 4 1,28 5 2,30 ^0 1,31 x","0 0 1 A,2 0 1 5,4 0 2 A,8 o 1,10 x,12 0 1 A,14 5 1,15 0 2 An,18 0 1 5,20 o 1 q,22 x,24 b 1,26 5 1,28 0 2 A,30 <0 1,31 x,32 0 1 A,34 0 1 5,36 0 2 A,40 o 1,42 x,44 0 1 A,46 5 1,47 0 2 An,50 0 1 5,52 2 1,54 3 1,56 4 1,58 5 1 /,60 6 1,62 <<0 1,63 <0 1","0 0 2 A,2 o 1 5,4 0 2 A,6 o 1 5,8 0 2 A,10 x,11 0 1 5,12 3 2 A,14 5 1,15 0 1 n,16 0 2 A,18 o 1 5,20 b 2,22 5 1,24 4 2 A,26 3 1,27 2 1,28 0 2 A,30 ^0 1,31 x"],
 funk:["0 0 3 A,3 x,4 0 2,7 o 2 A,10 5 2,12 b 3,16 0 3 A,19 x,20 0 2,23 o 2 A,26 4 2,28 5 3,31 <0 1","0 0 2 A,3 0 1 q,6 b 4 A/,10 o 2,12 5 4,16 0 2 A,19 0 1 q,22 b 4 A/,26 o 2,28 3 2,30 <0 2","0 l 1 A,1 o 1 p,2 x,3 l 1,4 o 1 p,5 x,6 0 1 q,7 b 1,8 l 1 A,9 o 1 p,10 x,11 5 1,12 o 1 p,14 b 1,15 <0 1,16 l 1 A,17 o 1 p,18 x,19 l 1,20 o 1 p,21 x,22 0 1 q,23 b 1,24 l 1 A,25 o 1 p,26 x,27 4 1,28 5 1 /,30 3 1,31 <0 1","0 0 1 A,1 x,3 0 1,4 x,6 o 1,8 x,9 0 1,11 5 1,12 x,14 3 1,16 0 1 A,17 x,19 0 1,20 x,22 o 1,24 x,25 0 1,27 4 1,28 x,30 3 1,31 <0 1","0 0 1 A,3 o 1 6,4 x,6 0 1,7 m 1 /,8 3 2 A,11 0 1 q,12 x,14 5 1,15 <<0 1,16 0 1 A,19 o 1 6,20 x,22 0 1,23 m 1 /,24 3 1 A,26 5 1,27 6 1,28 b 2,30 <0 1,31 x","0 0 1 A,2 x,3 0 1 7,5 o 1 A,6 x,8 b 1,9 o 1,10 0 1 A,12 x,13 5 1,14 <0 1,15 0 1 n,16 0 1 A,18 x,19 0 1 7,21 o 1 A,22 x,24 5 1,26 4 1,27 m 1 /,28 3 1,30 2 1,31 <0 1"],
 octave:["0 0 2 A,2 o 1,3 o 1 q,4 0 2 q,6 o 2,8 0 2 A,10 o 1,11 o 1 q,12 0 2 q,14 o 2,16 0 2 A,18 o 1,19 o 1 q,20 0 2 q,22 o 2,24 0 2 A,26 o 2,28 5 2,30 o 1,31 <0 1,32 0 2 A,34 o 1,35 o 1 q,36 0 2 q,38 o 2,40 0 2 A,42 o 1,43 o 1 q,44 0 2 q,46 o 2,48 0 2 A,50 o 1,51 o 1 q,52 0 2 q,54 o 2,56 0 1 A,57 x,58 o 1,59 5 1,60 b 1,61 o 1,62 5 1,63 <0 1","0 0 1 A,2 o 1 p,4 0 1 q,6 o 1,8 0 1 A,10 o 1 p,12 0 1 q,14 o 1,15 x,16 0 1 A,18 o 1 p,20 0 1 q,22 o 1,24 0 1 A,26 o 1 p,28 5 1,30 <0 1","0 0 1 A,2 o 1,4 0 1,6 o 1,8 0 1,10 o 1,12 0 1,14 o 1,16 0 1 A,18 o 1,20 0 1,22 o 1,24 0 1,26 o 1,28 5 1,30 o 1,31 <0 1","0 0 2 A,2 o 1,3 o 1 5,4 0 2 A,6 o 1,7 o 1 5,8 0 2 A,10 o 1,11 o 1 5,12 0 2 A,14 b 1,15 <0 1,16 0 2 A,18 o 1,19 o 1 5,20 0 2 A,22 o 1,23 o 1 5,24 5 2 A,26 o 1,27 5 1 5,28 3 2,30 <<0 1,31 <0 1","0 o 1 A,2 0 2,4 o 1 A,6 0 2,8 o 1 A,10 0 2,12 o 1 A,14 0 1,15 b 1 q,16 o 1 A,18 0 2,20 o 1 A,22 0 2,24 o 1 A,26 5 2,28 b 1 A,30 0 1,31 <0 1","0 0 1 A,2 o 1,3 0 1 5,4 o 1 A,6 0 1,8 0 1 A,10 o 1,11 <<5 1,12 <5 1,13 5 1,14 o 1,15 <0 1,16 0 1 A,18 o 1,19 0 1 5,20 o 1 A,22 0 1,24 3 1 A,26 o 1,27 4 1,28 5 1 A,30 <<0 1,31 <0 1"],
 italo:["0 0 1 A,1 0 1 5,2 o 1,3 o 1 5,4 0 1 A,5 0 1 5,6 o 1,7 o 1 5,8 0 1 A,9 0 1 5,10 o 1,11 o 1 5,12 0 1 A,13 0 1 5,14 o 1,15 o 1 5,16 0 1 A,17 0 1 5,18 o 1,19 o 1 5,20 0 1 A,21 0 1 5,22 o 1,23 o 1 5,24 5 1 A,25 5 1 5,26 o 1,27 o 1 5,28 3 1 A,29 3 1 5,30 o 1,31 <0 1","0 0 1 A,1 o 1 5,2 0 1 6,3 o 1 5,4 0 1 A,5 o 1 5,6 5 1 6,7 o 1 5,8 0 1 A,9 o 1 5,10 0 1 6,11 o 1 5,12 0 1 A,13 o 1 5,14 b 1 6,15 o 1 5,16 0 1 A,17 o 1 5,18 0 1 6,19 o 1 5,20 0 1 A,21 o 1 5,22 5 1 6,23 o 1 5,24 0 1 A,25 o 1 5,26 0 1 6,27 o 1 5,28 3 1 A,29 5 1 5,30 o 1 6,31 b 1 5","0 0 1 A,1 0 1 4,2 o 1,3 o 1 5,4 0 1 A,5 0 1 4,6 o 1,7 o 1 5,8 0 1 A,9 0 1 4,10 o 1,11 o 1 5,12 0 1 A,13 0 1 4,14 o 1,15 o 1 5,16 0 1 A,17 0 1 4,18 o 1,19 o 1 5,20 0 1 A,21 0 1 4,22 o 1,23 o 1 5,24 0 1 A,25 0 1 4,26 o 1,27 o 1 5,28 0 1 A,29 0 1 4,30 o 1,31 o 1 5,32 0 1 A,33 0 1 4,34 o 1,35 o 1 5,36 0 1 A,37 0 1 4,38 o 1,39 o 1 5,40 0 1 A,41 0 1 4,42 o 1,43 o 1 5,44 0 1 A,45 0 1 4,46 o 1,47 o 1 5,48 0 1 A,49 0 1 4,50 o 1,51 o 1 5,52 0 1 A,53 0 1 4,54 o 1,55 o 1 5,56 0 1 A,57 0 1 4,58 o 1,59 o 1 5,60 3 1 A,61 5 1 5,62 b 1,63 <0 1","0 o 1 A,1 o 1 5,2 0 1,3 0 1 4,4 o 1 A,5 o 1 5,6 0 1,7 0 1 4,8 o 1 A,9 o 1 5,10 0 1,11 0 1 4,12 o 1 A,13 o 1 5,14 0 1,15 0 1 4,16 o 1 A,17 o 1 5,18 0 1,19 0 1 4,20 o 1 A,21 o 1 5,22 0 1,23 0 1 4,24 o 1 A,25 o 1 5,26 0 1,27 0 1 4,28 o 1 A,29 o 1 5,30 0 1,31 0 1 4","0 0 1 A,2 o 1,3 o 1 4,4 0 1 A,6 o 1,8 0 1 A,10 o 1,11 5 1 4,12 0 1 A,14 o 1,15 <0 1,16 0 1 A,18 o 1,19 o 1 4,20 0 1 A,22 o 1,24 0 1 A,26 o 1,27 b 1 4,28 5 1 A,30 o 1,31 <0 1"],
 one:["0 0 2 A,3 0 1 q,4 0 2,7 0 1 q,8 0 2 A,11 0 1 q,12 0 2,14 0 1 q,16 0 2 A,19 0 1 q,20 0 2,23 0 1 q,24 0 2 A,27 0 1 q,28 0 1,30 5 1,31 0 1 An,32 0 2,35 0 1 q,36 0 2,39 0 1 q,40 0 2 A,43 0 1 q,44 0 2,46 0 1 q,48 0 2 A,51 0 1 q,52 0 2,55 0 1 q,56 0 1 A,57 x,58 o 1,60 5 1,61 x,62 b 1,63 <0 1","0 0 2 A,2 0 1 q,4 0 2 A,6 0 1 q,8 0 2 A,10 0 1 q,12 0 2 A,15 0 1 q,16 0 2 A,18 0 1 q,20 0 2 A,22 0 1 q,24 0 2 A,26 0 1 q,29 0 1,30 o 1 A,32 0 2 A,34 0 1 q,36 0 2 A,38 0 1 q,40 0 2 A,42 0 1 q,44 0 2 A,47 0 1 q,48 0 2 A,50 0 1 q,52 0 2 A,55 o 1,56 0 2 A,58 0 1 q,60 5 2 A,62 b 1,63 <0 1","0 l 1 A,1 0 1,2 o 1,3 0 1,4 l 1,5 0 1,6 o 1,7 0 1,8 l 1,9 0 1,10 o 1,11 0 1,12 l 1,13 0 1,14 o 1,15 0 1,16 l 1 A,17 0 1,18 o 1,19 0 1,20 l 1,21 0 1,22 o 1,23 0 1,24 l 1,25 0 1,26 o 1,27 0 1,28 l 1,29 5 1,30 o 1,31 <0 1","0 0 3 A,3 x,4 0 1,6 0 2,8 0 3 A,11 x,12 0 1,14 0 2,16 0 3 A,19 x,20 0 1,22 0 2,24 0 3 A,27 x,28 0 1,30 0 1,31 0 1 An,32 0 2,35 x,36 0 1,38 0 2,40 0 3 A,43 x,44 0 1,46 0 2,48 0 3 A,51 x,52 0 1,54 0 2,56 0 1 A,58 0 1,59 o 1,61 5 1,63 <0 1","0 0 1 A,2 0 1 q,3 0 1,6 0 1,8 0 1 A,10 0 1 q,11 0 1,14 0 1,16 0 1 A,18 0 1 q,19 0 1,22 0 1,24 0 1 A,26 0 1 q,27 0 1,30 o 1,32 0 1 A,34 0 1 q,35 0 1,38 0 1,40 0 1 A,42 0 1 q,43 0 1,46 0 1,48 0 1 A,50 0 1 q,51 0 1,54 0 1,56 0 1 A,57 0 1 q,58 o 1,59 0 1,60 5 1,62 b 1,63 <0 1"],
 moog:["0 0 2 A,2 o 2,4 5 2,6 b 2,8 0 2 A,10 o 2,12 5 2,14 b 2,16 0 2 A,18 o 2,20 5 2,22 b 2,24 4 2 A,26 5 2,28 b 2,30 o 2 /","0 0 1 A,2 o 1,4 5 1 A,6 b 1,8 0 1 A,10 o 1,12 5 1 A,14 b 1 q,16 0 1 A,18 o 1,20 5 1 A,22 b 1,24 4 1 A,26 5 1,28 b 1 A,30 o 1 /","0 0 1 A,2 0 1 6,4 o 1,6 5 1 6,8 b 1 A,10 o 1 6,12 5 1,14 0 1 6,16 0 1 A,18 0 1 6,20 o 1,22 5 1 6,24 4 1 A,26 5 1 6,28 b 1,30 o 1 6","0 0 1 A,2 o 1 6,4 0 1,6 o 1 6,8 3 1 A,10 o 1 6,12 5 1,14 o 1 6,16 0 1 A,18 o 1 6,20 0 1,22 o 1 6,24 b 1 A,26 o 1 6,28 5 1,30 3 1 6","0 0 1 A,2 o 1 6,4 5 1,6 o 1 6,8 0 1 A,10 o 1 6,12 5 1,14 b 1 6,16 0 1 A,18 o 1 6,20 5 1,22 o 1 6,24 0 1 A,26 o 1 6,28 b 1,30 5 1 6,32 0 1 A,34 o 1 6,36 5 1,38 o 1 6,40 3 1 A,42 o 1 6,44 5 1,46 b 1 6,48 4 1 A,50 o 1 6,52 5 1,54 o 1 6,56 b 1 A,58 o 1 6,60 5 1,62 3 1 6","0 0 1 A,2 o 1 6,4 b 1,6 o 1 6,8 5 1 A,10 o 1 6,12 3 1,14 o 1 6,16 0 1 A,18 o 1 6,20 b 1,22 o 1 6,24 5 1 A,26 4 1 6,28 3 1,30 2 1 6"],
 offbeat:["2 0 1,6 0 1,10 0 1,14 0 1,18 0 1,22 0 1,26 0 1,29 0 1 q,30 o 1,34 0 1,38 0 1,42 0 1,46 0 1,50 0 1,54 0 1,58 0 1,59 0 1 q,62 5 1,63 <0 1","2 0 2 A,6 0 2,10 0 2 A,14 b 1,15 <0 1,18 0 2 A,22 0 2,26 o 2 A,30 5 2","2 0 2 A,6 b 2 6,10 0 2 A,14 b 2 6,18 0 2 A,22 b 2 6,26 0 2 A,30 5 1 6,31 <0 1","2 0 2 A,6 0 2,10 0 2 A,14 0 1,15 0 1 An,18 0 2 A,22 0 2,26 o 2 A,30 b 1,31 <0 1","2 0 2 A,6 5 2 6,10 0 2 A,14 b 1,18 0 2 A,22 5 2 6,26 0 2 A,29 o 1,31 0 1 q,34 0 2 A,38 5 2 6,42 0 2 A,46 b 1,50 0 2 A,54 5 2 6,58 0 1 A,59 o 1,62 b 1,63 <0 1"],
 smooth:["0 0 2 A,2 3 2,4 5 2 A,6 b 2,8 o 2 A,10 b 2,12 5 1,13 x,14 3 2 q,16 0 2 A,18 2 2 q,20 3 2,22 5 2,24 6 2 A,26 5 2,28 4 2,30 3 1,31 0 1 An,34 3 2,36 5 2 A,38 b 2,40 o 2 A,42 b 2,44 5 1,45 x,46 3 2 q,48 0 2 A,50 3 2,52 5 2,55 b 1,56 o 2 A,58 b 1,59 5 1,60 4 1,61 3 1,62 2 1,63 <0 1","0 0 2 A,3 3 1,5 5 1,7 b 1,9 o 1,11 b 1,13 5 1,15 3 1,16 0 2 A,19 3 1,21 5 1,23 4 1,25 3 1,29 b 1,31 <0 1","0 0 2 A,2 3 2,4 5 2,6 b 2,8 o 2 A,10 b 2,12 5 2,14 3 2,16 0 2 A,18 3 2,20 5 2,22 b 2,24 o 2 A,26 5 2,28 3 2,30 ^^0 1,31 ^0 1","0 0 3 A,3 5 1,4 b 4 /,8 o 3 A,11 b 1,12 5 4 /,16 0 3 A,19 3 1,20 5 4 /,24 6 2 A,26 5 2,28 3 2 /,30 2 1,31 <0 1","0 0 3 A,3 3 1,4 5 2,6 3 2,8 0 3 A,11 5 1,12 b 2,14 5 2,16 0 3 A,19 3 1,20 5 2,22 b 2,24 o 3 A,27 b 1,28 5 2,30 3 2,32 0 3 A,35 3 1,36 5 2,38 3 2,40 0 3 A,43 5 1,44 b 2,46 5 2,48 0 3 A,51 3 1,52 5 2,54 3 2,56 4 2 A,58 5 1,59 x,60 b 1,61 5 1,62 o 1,63 <0 1"],
 dub:["0 l 8 A,10 0 3 /,13 x,16 l 8 A,26 5 4 /,31 0 1 qn,32 l 8 A,42 0 3 /,45 x,46 o 1 q,48 l 6 A,55 x,56 0 2,58 b 2 /,60 5 2,62 <0 2","0 0 6 A,8 0 1 q,10 o 2 p,13 x,16 0 6 A,23 x,24 5 2,26 b 4,32 0 6 A,40 0 1 q,42 o 2 p,45 x,48 0 6 A,56 0 1 q,58 o 1 p,59 5 1,61 b 1,62 5 1,63 <0 1","0 0 6 A,8 o 1 q,10 0 4 /,16 0 6 A,23 x,24 b 2,26 5 4 /,31 0 1 qn,32 0 5,40 o 1 q,42 0 4 /,48 0 6 A,56 o 1 q,58 5 2 /,60 b 1,61 x,62 <0 2","0 l 8 A,10 0 2 /,12 5 2,16 l 8 A,26 b 4 /,32 l 8 A,42 0 2 /,44 3 2,48 4 6 A,56 5 4 /,60 b 2,62 <0 2","0 0 4 A,6 0 1 q,8 o 2 /,12 x,13 0 1 q,16 0 4 A,22 b 1 q,24 5 4 /,30 0 1 q,32 0 4 A,38 0 1 q,40 o 2 /,44 x,45 0 1 q,48 0 4 A,54 0 1 q,56 o 2 /,59 5 1,60 b 2,62 <0 2"],
 held:["0 0 10 A,10 o 2,12 5 4,16 0 10 A,26 3 2,28 4 2,30 <0 1","0 0 14 A,14 b 1 q,15 <0 1,16 0 12 A,28 5 2 /,30 3 2 /","0 0 16 A,16 0 14 A,30 <0 2,32 0 12 A,44 5 4 /,48 b 8 /,56 5 6 /,62 <0 2","0 l 12 A,12 0 4 /,16 l 12 A,28 b 4 /","0 0 6 A,6 0 2 3,8 o 8 /,16 0 6 A,22 0 2 3,24 3 6 /,30 <0 2"],
 evolve:["0 l 12 A,12 0 4 /,16 3 8 /,24 5 6 /,30 <0 2 /","0 0 6 A,6 2 2 /,8 3 8 /,16 5 6 /,22 4 2 /,24 3 8 /","0 0 8 A,8 5 8 /,16 b 8 /,24 o 6 /,30 b 2,32 0 8 A,40 3 8 /,48 5 8 /,56 4 4 /,60 3 2 /,62 <0 2","0 l 6 A,6 0 2 /,8 5 8 /,16 l 6 A,22 0 2 /,24 b 6 /,30 ^0 2","0 0 8 A,8 m 4 /,12 3 4 /,16 5 8 /,24 b 8 /,32 o 8 A,40 b 8 /,48 5 8 /,56 4 4 /,60 3 2 /,62 <0 2"],
 pulse:["0 0 8 A,8 0 8,16 0 8 A,24 b 4 /,28 5 4 /","0 0 8 A,8 5 8 /,16 0 8 A,24 b 8 /","0 0 16 A,16 0 16 A,32 4 16 A,48 5 12 A,60 <0 4","0 l 8 A,8 0 8,16 l 8 A,24 o 8","0 0 12 A,12 3 4 /,16 0 12 A,28 5 4 /"]};
const BASS_TIER={"chic":6,"funk":6,"octave":6,"italo":5,"one":5,"moog":6,"offbeat":5,"smooth":5,"dub":5,"held":5,"evolve":5,"pulse":5};
/* guitar: R rings, r rings on the top 3 strings only (partial chord), m palm-muted chop, d dead-string scratch, n single-note muted pop. Odd 16ths are upstrokes. */
/* v0.175: every guitar card is a written 4-bar phrase (bars 1-3 groove, bar 2 answers, bar 4 turns around), with rests so the other parts get room */
const GTR_LIB=['dmRmdmRmdmRmdmRmdmRmdmRmdmRmd.R.dmRmdmRmdmRmdmRmdmRmdmRmdmRmR.rd','m.R.m.mR.mR.m.m.m.R.m.mR.mR.m.R.m.R.m.mR.mR.m.m.m.R.m.mR..R.rdRd','d.Rd.dR.d.Rd.dR.d.Rd.dR.d.Rd.dddd.Rd.dR.d.Rd.dR.d.Rd.dR.R..R.ddd','..R...R...R...R...R...R...R..dR...R...R...R...R...R...R..R....Rd','R..d.dR..d.dR....R.d.dR..d.d..R.R..d.dR..d.dR...R..d.dR...R..rdd','mRmR..mRmR..mRm.mRmR..mRmR..R.R.mRmR..mRmR..mRm.mRmR..mR..rRmRmR','d..d..R.d..d..R.d..d..R.d.dd..R.d..d..R.d..d..R.d..d..R..R.R.ddd','R.mmR.mmR.mmR.mmR.mmR.mm..mmR.mmR.mmR.mmR.mmR.mmR.mmR.mmR.mmRmRm','..r.d.r...r.d.r...r.d.r...r.dRr...r.d.r...r.d.r...r.d.r..dr.R.R.','mmRmmmRm....mRmmmmRmmmRm..R.mRmmmmRmmmRm....mRmmmmRmmmRmR.R.R.dd','R.dd.d.d..dd.d.dR.dd.d.d..dd.dR.R.dd.d.d..dd.d.dR.dd.d.dR.dd.ddd','ddrd..rd..rd..rd..rd..rd..rdddrdddrd..rd..rd..rd..rd..rd.rr...rd','rr......rr......rr....rr........rr......rr......rr......rr..rdrd','r..r..r.r..r..r.r..r..r.r..r..rdr..r..r.r..r..r.r..r..r.rdrdrdr.','n.nn..n.n.nn..n.n.nn..n...nnd.ndn.nn..n.n.nn..n.n.nn..n.nnnn.n.n','R...r...R...r.d.R...r..rR...r...R...r...R...r.d.R...r...R.r.R.rd'];
/* keys comping: stabs per 16th with velocity */
const KEYS_LIB={rhodes:['..9...9...9...9.','..9..7....9..7..','9.....7...9.....','..9.....9.9.....','9.....9...9...7.','.....9.......9..'],piano:['..9..9....9..9..','9..9..9...9..9..','..9...9..7..9...','9.9...9.9.9...9.','..99..9...99..9.','9...9..9..9...9.'],
 clav:['..9.7..9..9.7.9.','9..7..9.7.9..7..','.9.9..9..9.9..9.','.99..9.9.99..9.9','9.9.9..99.9.9..9','..9..99...9..99.'],brass:['..9.......9.....','9.........9..9..','......9.......9.','9...........9...','....9.......9.9.','9.....9.........']};
KEYS_LIB.rhodes.push('...9..9....9...9','..7...9...7...9.','9.....7.........','......9.......9.');KEYS_LIB.piano.push('.9.9..9..9.9..9.','..9.9...9.9...99','..9..9..9..9...9');
KEYS_LIB.clav.push('.9.79.9..9.79.9.','9.7..97.9.7..979');KEYS_LIB.brass.push('..............9.','9.....9.......9.');
/* v0.175: written 4-bar comps (bar 2 answers, bar 4 turns around) */
KEYS_LIB.rhodes.push('..9...9...9...9...9..7....9....7..9...9...9...9...9..7...9..7.9.','9.....7...9.......9.....9.9.....9.....7...9.......9..7..9...9..7','..9..7....9..7.......9.......9....9..7....9..7....9...9..7.9...9','......9...9..7....9.......9...........9...9..7....9...9...99..7.');
KEYS_LIB.piano.push('..9..9....9..9..9..9..9...9..9....9..9....9..9....9..9..9..9...9','9..9..9...9.......9...9..7..9...9..9..9...9.......99..9...99..99','..9...9..7..9.....9...9.....9..9..9...9..7..9...9.9...9.9.9..9.9');
KEYS_LIB.clav.push('..9.7..9..9.7.9..9.9..9..9.7..9...9.7..9..9.7.9.9..7..9.7.99.979','9..7..9.7.9..7....9..99...9..99.9..7..9.7.9..7...99..9.9.99.9.97');
KEYS_LIB.brass.push('..9.......9...........9.......9...9.......9.....9.....9.....9.9.','9...........9.................9.9...........9.......9.......9.99');
KEYS_LIB.wurli=KEYS_LIB.dxep=KEYS_LIB.vibes=KEYS_LIB.rhodes;KEYS_LIB.organ=KEYS_LIB.piano;

const GEN={
 drums(seed,d,r){const sp=spec('drums'),T=sp&&sp.tpl!=null?DRUM_ALL[sp.tpl]:pick(r,DRUM_T[S.era]),a=accents(seed),p=[],N4=Object.values(T).some(q=>typeof q==='string'&&q.length>32)?64:32;
  for(let s=0;s<N4;s++){const e={k:vel(T.k,s)};
   if(T.sn)e.sn=vel(T.sn,s);if(T.cp)e.cp=vel(T.cp,s);if(d>.15&&T.oh)e.oh=vel(T.oh,s);
   if(d>.25){if(T.ph)e.ph=vel(T.ph,s);if(T.ho)e.ho=vel(T.ho,s);if(T.rd)e.rd=vel(T.rd,s)}if(d>.2){if(T.rs)e.rs=vel(T.rs,s);if(T.lz)e.lz=vel(T.lz,s)}
   if(T.ch&&d>.3){const v=vel(T.ch,s);if(v&&(d>.62||s%2===0))e.ch=v}
   if(d>.5&&T.gh)e.gh=vel(T.gh,s);if(d>.3&&T.rim)e.rim=vel(T.rim,s);
   if(d>.4&&seed[s]&&!e.k&&!e.sn&&!e.cp)e.rim=a[s]?.85:.55;
   if(s===30&&!e.oh&&d>.3)e.oh=.7;
   if(sp){if(sp.oh===false)delete e.oh;if(sp.cs==='clap'){if(e.sn&&!e.cp)e.cp=e.sn;delete e.sn}else if(sp.cs==='snare'){if(e.cp&&!e.sn)e.sn=e.cp;delete e.cp}
    if(sp.gh===false)delete e.gh;else if(sp.gh&&!e.k&&!e.sn&&(s%16===7||s%16===15))e.gh=.3}
   for(const k in e)if(!e[k])delete e[k];p.push(e)}return p},
 perc(seed,d,r){const a=accents(seed),p=[],PT=PERC_VAR[(spec('perc')&&spec('perc').pv)||0]||PERC_T,N4=PT.rest?64:32;
  for(let s=0;s<N4;s++){const e={};
   if(d>.2)e.sh=vel(PT.sh,s);
   if(d>.15&&(vel(PT.hi,s)||(!PT.rest&&seed[s]&&s%2===1&&!a[s])))e.hi=vel(PT.hi,s)||.65;
   if(d>.15&&vel(PT.lo,s))e.lo=vel(PT.lo,s);
   if(PT.cb){if(d>.3&&!(spec('perc')&&spec('perc').cb===false))e.cb=vel(PT.cb,s)}else if(d>.35&&a[s]&&s%4!==0&&!(spec('perc')&&spec('perc').cb===false))e.cb=s%8===6?.9:.7;
   if(d>.6||(PT.tbAll&&d>.25))e.tb=vel(PT.tb,s);
   for(const k in e)if(!e[k])delete e[k];p.push(e)}return p},
 bass(seed,d,r){const lib=BASS_LIB[bassStyle()]||BASS_LIB.chic,sp=spec('bass');const line=sp&&sp.line!=null?lib[sp.line%lib.length]:lib[bassLinePick(bassStyle(),r)];return parseBass(line,d)},
 chank(seed,d,r){const sp=spec('chank'),g=sp&&sp.g!=null?GTR_LIB[sp.g%GTR_LIB.length]:pick(r,GTR_LIB),N=Math.max(32,g.length),p=Array(N).fill(null);
  for(let s=0;s<N;s++){const k=g[s%g.length];if(k==='.')continue;if(d<.3&&k!=='R'&&k!=='r')continue;if(d<.6&&k==='d'&&s%2)continue;
   p[s]={k,up:s%2,v:k==='R'?1:k==='r'?.92:k==='n'?(s%2?.75:.9):k==='m'?(s%2?.7:.85):(s%2?.6:.75)}}
  return p},
 keys(seed,d,r){const kk=keysKind(),p=Array(32).fill(null);
  if(SUSTAIN.has(kk)){p[0]={len:15,fall:kk==='strings'&&r()<.4?1:0};p[16]={len:15,fall:kk==='strings'&&r()<.6?1:0};return p}
  const lib=KEYS_LIB[kk]||KEYS_LIB.piano,sp=spec('keys'),four=lib.filter(q=>q.length>32),L=sp&&sp.l!=null?(sp.l>=1000&&four.length?four[sp.l%four.length]:lib[sp.l%lib.length]):pick(r,lib);
  if(L.length>32)p.length=64,p.fill(null);for(let s=0;s<p.length;s++){const v=vel(L,s);if(!v)continue;if(d<.35&&s%8!==2&&s%8!==6)continue;p[s]={len:kk==='piano'&&r()<.25?2:1,stab:1,v}}
  return p},
 lead(seed,d,r){const k=hookKind(),p=Array(32).fill(null);
  /* ARP: RATE sets 8ths, 16ths or triplets (three notes per beat, placed between the 16ths); SHAPE and RANGE are read as it plays */
  if(k==='arp'){const R=arpRate(d);let n=0;if(R==='trip'){for(let i=0;i<24;i++){const pos=i*4/3,s=Math.floor(pos);p[s]={arp:n++,len:4/3,dt:pos-s}}return p}
   const step=R==='8'?2:1;for(let s=0;s<32;s+=step)p[s]={arp:n++,len:step};return p}
  if(k==='acid'){const set=[0,3,10,5,8,12,0,15],a=accents(seed);let last=0;
   for(let s=0;s<32;s++){if(s%16===0)continue;if(!(seed[s]||r()<.35+d*.5))continue;last=pick(r,set);p[s]={ac:last+(a[s]&&r()<.4?12:0),len:1,acc:a[s]?1:0,slide:r()<.25?1:0}}return p}
  /* riff: a short disco motif on the seed's rhythm; bar 2 answers by changing the last note */
  const sp=spec('lead');if(sp&&sp.hook!=null){const H=HOOK_LIB[sp.hook%HOOK_LIB.length];if(H.ev.some(e=>e[0]>=32)){p.length=64;p.fill(null)}H.ev.forEach(([s,i,len,fl])=>{const e=H.mode==='chord'?{c:i,len}:{i:i+3,len};if(fl&&fl.includes('s'))e.slide=1;if(fl&&fl.includes('a'))e.acc=1;p[s]=e});return p}
  const mo=sp&&sp.mo!=null?MOTIFS[sp.mo]:pick(r,MOTIFS),hits=[];for(let s=0;s<12;s++)if(seed[s]&&(s%2===0||d>.6))hits.push(s);
  while(hits.length<mo.length)hits.push(Math.min(11,(hits.at(-1)??-3)+3));
  const use=hits.slice(0,Math.max(mo.length,Math.round(2+d*3)));
  use.forEach((s,k)=>{const g=Math.max(1,Math.min(3,(use[k+1]??12)-s));p[s]={mo:mo[k%mo.length],len:g};p[s+16]={mo:k===use.length-1?pick(r,[mo[k%mo.length],mo[k%mo.length]-2,mo[0]]):mo[k%mo.length],len:g}});
  return p},
 hstr(seed,d,r){const p=Array(32).fill(null),sp=spec('hstr'),ks=kn('hstr','style',null);
  const st=ks!=null?STR_STYLES[Math.min(STR_STYLES.length-1,Math.floor(ks*STR_STYLES.length))]:sp&&sp.style?sp.style:d<.3?'stab':d<.6?'swell':'line';
  if(st==='swell'){p[0]={t:'swell',len:14};p[16]={t:'swell',len:14}}
  else if(st==='stab'){p[0]={t:'stab'};p[30]={t:'hit'}}
  else if(st==='offbeat'){[2,6,10,14,18,22,26,30].forEach((s,k)=>{p[s]={t:'hit',v:k%2?.7:1}})}
  else if(st==='trem'){for(let s=0;s<32;s++)if(s%16<12)p[s]={t:'trem',v:s%4===0?1:.6}}
  /* research: fast falling notes on every beat, high octave notes held through the chord changes, a long swell with quick repeats on top */
  else if(st==='falls'){[0,4,8,12,16,20,24,28].forEach((s,k)=>{p[s]={t:'drip',v:k%4===0?1:.8}})}
  else if(st==='held'){const i=pick(r,[11,12]);p[0]={t:'line',i,len:15};p[16]={t:'line',i:i+pick(r,[0,0,-1,1]),len:14,slide:1}}
  else if(st==='susrep'){p[0]={t:'swell',len:15};for(let s=2;s<32;s+=2)if(s!==16)p[s]={t:'trem',v:s%4===2?.8:.55};p[16]={t:'swell',len:15}}
  /* v0.148: 23 more styles, built from the same string moves */
  else if(st==='bloom'){p[0]={t:'swell',len:30}}
  else if(st==='pushed'){[6,14,22,30].forEach((s,k)=>{p[s]={t:'hit',v:k%2?1:.75}})}
  else if(st==='dotted'){[0,3,16,19].forEach((s,k)=>{p[s]={t:'hit',v:k%2?.75:1}})}
  else if(st==='clave'){[0,3,6,10,12,16,19,22,26,28].forEach((s,k)=>{p[s]={t:'hit',v:s%16===0?1:.7}})}
  else if(st==='answer'){let i=pick(r,[9,10,11]);[16,18,20,22].forEach((s,k)=>{p[s]={t:'line',i:i+k,len:k===3?8:2,slide:k?1:0}})}
  else if(st==='climb'){for(let k=0;k<8;k++)p[k*4]={t:'line',i:7+k,len:4,slide:k?1:0}}
  else if(st==='descend'){for(let k=0;k<8;k++)p[k*4]={t:'line',i:14-k,len:4,slide:k?1:0}}
  else if(st==='octpulse'){for(let s=0;s<32;s+=2)p[s]={t:'line',i:s%4?14:7,len:1}}
  else if(st==='tremrise'){for(let s=0;s<32;s++)p[s]={t:'trem',v:.3+.7*(s%16)/15}}
  else if(st==='tremgate'){for(let s=0;s<32;s++)if(s%4<2)p[s]={t:'trem',v:s%8===0?1:.7}}
  else if(st==='rain'){for(let s=0;s<32;s+=2)p[s]={t:'drip',v:s%8===0?1:.65}}
  else if(st==='offfalls'){[2,6,10,14,18,22,26,30].forEach((s,k)=>{p[s]={t:'drip',v:k%2?.75:.95}})}
  else if(st==='swellhit'){p[0]={t:'swell',len:12};p[14]={t:'hit'};p[16]={t:'swell',len:12};p[30]={t:'hit'}}
  else if(st==='fastost'){const c=pick(r,[[0,2,4,2],[0,1,2,1],[4,2,0,2]]);for(let s=0;s<32;s++)p[s]={t:'ost',c:c[s%4]}}
  else if(st==='slowost'){const c=pick(r,[[0,2,4,2],[4,3,2,1],[0,4,2,4]]);for(let s=0;s<32;s+=4)p[s]={t:'ost',c:c[(s/4)%4]}}
  else if(st==='twostabs'){p[0]={t:'stab'};p[16]={t:'stab'}}
  else if(st==='roll'){p[0]={t:'stab'};p[16]={t:'hit',v:.8};[26,27,28,29,30,31].forEach((s,k)=>{p[s]={t:'hit',v:.75+k*.05}})}
  else if(st==='runs'){for(let k=0;k<4;k++){p[12+k]={t:'run',i:7+k};p[28+k]={t:'run',i:9+k}}p[0]={t:'stab'}}
  else if(st==='swelldrop'){p[0]={t:'swell',len:12};p[12]={t:'fall'};p[16]={t:'swell',len:12};p[28]={t:'fall'}}
  else if(st==='counter'){let i=pick(r,[10,11,12]);[3,7,11,19,23,27].forEach((s,k)=>{i=clamp(i+pick(r,[-1,1,0,2,-2]),7,14);p[s]={t:'line',i,len:2}})}
  else if(st==='quarter'){for(let s=0;s<32;s+=4)p[s]={t:'hit',v:s%16===0?1:.6}}
  else if(st==='discooct'){[2,6,10,14,18,22,26,30].forEach((s,k)=>{p[s]={t:'line',i:k%2?14:7,len:2}})}
  else if(st==='callswell'){p[0]={t:'stab'};[4,6,8].forEach((s,k)=>{p[s]={t:'line',i:11+k,len:2}});p[16]={t:'swell',len:14}}
  else if(st==='ost'){const c=pick(r,[[0,2,4,2],[4,2,1,2],[0,1,2,4],[4,3,2,1],[0,4,0,4],[2,4,5,4]]);for(let s=0;s<32;s+=2)p[s]={t:'ost',c:c[(s/2)%4]}}
  else{let i=pick(r,[10,11,12]);p[0]={t:'stab'};[2,6,10,18,22,26].forEach((s,k)=>{i=clamp(i+pick(r,[-1,-1,1,0,2]),7,14);p[s]={t:'line',i,len:k%3===2?6:4,slide:k&&r()<.3?1:0}})}
  /* RUNS: a 16th scale run up into the next bar, and a falling string drop at the end */
  const run=kn('hstr','runs',.2);if(run>.15){const n=run<.5?4:6;for(let k=0;k<n;k++)p[32-n+k]={t:'run',i:7+k};if(run>.6){const m=4;for(let k=0;k<m;k++)p[16-m+k]={t:'run',i:9+k}}}
  if(run>.85)p[28]={t:'fall'};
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
function parseBass(line,d){const toks=line.split(',').map(t=>t.trim().split(' ')),N=toks.some(t=>+t[0]>=32)?64:32,p=Array(N).fill(null);d=d==null?.6:d;
  toks.forEach(([st,tone,len,fl])=>{const s0=+st,s=Math.floor(s0+1e-6),f=fl||'';let e;
   const ap=/^([<^]+)(.+)$/.exec(tone);
   if(tone==='x')e={tone:'0',len:1,ghost:1,v:.42};
   else if(ap)e={ap:ap[2],dir:(ap[1][0]==='^'?1:-1)*ap[1].length,len:+len||1,v:.7};
   else e={tone,len:+len||1,v:f.includes('A')?1:f.includes('q')?.5:.78};
   if(f.includes('A'))e.acc=1;if(f.includes('/'))e.slide=1;if(f.includes('p')){e.pop=1;e.acc=1;e.v=1}if(f.includes('n'))e.nx=1;
   const dg=/[1-9]/.exec(f);if(dg)e.v=+dg[0]/9;
   const dt=(s0-s)+(f.includes('+')?.22:0)-(f.includes('-')?.22:0);if(Math.abs(dt)>1e-3)e.dt=dt;
   if(d<.3&&!e.acc&&s%4!==0)return;if(s>=0&&s<N)p[s]=e});return p}
/* bass tone letter -> semitones above the chord root */
function bassOff(tone,ci){const t=CH[ci].t;return tone==='o'?12:tone==='3'?t[1]:tone==='5'?t[2]:tone==='b'?t[3]:tone==='4'?5:tone==='2'?2:tone==='6'?9:tone==='l'?-12:tone==='h'?19:tone==='m'?3:tone==='d'?6:0}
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
function shapeIt(p){const P=S.players[p];if(!SHAPE[p]||P.kept)return;P.base=P.pat;P.baseB=P.patB;P.pat=SHAPE[p](P.base,0);P.patB=SHAPE[p](P.baseB,1)}
function reshape(p){const P=S.players[p];if(!SHAPE[p]||P.kept||!P.base)return;P.pat=SHAPE[p](P.base,0);P.patB=SHAPE[p](P.baseB||P.base,1);balance(p);dirty()}
const relen=(o,max)=>{const N=o.length;for(let s=0;s<N;s++){if(!o[s])continue;let g=1;while(g<max&&s+g<N&&!o[s+g])g++;o[s].len=Math.max(1,Math.min(o[s].len>g?g:o[s].len,g))}return o};
const stretch=(o,max)=>{const N=o.length;for(let s=0;s<N;s++){if(!o[s])continue;let g=1;while(g<max&&s+g<N&&!o[s+g])g++;o[s].len=g}return o};
const SHAPE={
 /* chords: BUSY thins to one hit a bar or fills in comping; PUSH anticipates; CHOP gates hits into French-house stutters; VOICE rolls through inversions and opens the voicing */
 keys(base,salt){const P=S.players.keys,r=rng((P.rs||1)+211+salt*19),b=kn('keys','busy',.5),push=kn('keys','push',0),chop=kn('keys','chop',0),voice=kn('keys','voice',.15);
  let o=base.map(e=>e?{...e}:null);const sus=SUSTAIN.has(keysKind());
  if(b<.5){const t=(.5-b)*2;let first={0:0,1:0};for(let s=0;s<32;s++){if(!o[s])continue;const bar=s>>4;if(!first[bar]){first[bar]=1;continue}if(r()<t*1.1)o[s]=null}stretch(o,sus?16:t>.5?6:2)}
  else{const t=(b-.5)*2;for(let s=0;s<32;s++){if(o[s])continue;if((s%4===2&&r()<t*.75)||(s%2===1&&o[s-1]&&r()<t*.45)||(s%4===3&&t>.6&&r()<t*.35))o[s]={len:1,stab:1,v:.55+.3*r()}}if(sus)stretch(o,4)}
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
