/* ---------- WORDS: lyric inspiration from the disco lyrics database (150 original hook phrases, ~/workspace/disco-lyrics-db) ----------
   One tap on the VOCALS step deals a line that fits this groove: syllable count matched to how many notes your hook sings in
   its first two bars (the bank runs 5-8 syllables), your world preferred. Text only: it changes no sound, it is there to sing. */
const LYRIC_BANK = [
  { p: "Dance, dance, dance all night", s: 5, w: ["classic", "philly", "modern"], e: "high", c: "dance command" },
  { p: "Move your body to the beat", s: 7, w: ["classic", "modern", "rink"], e: "high", c: "dance command" },
  { p: "Get down on the floor", s: 5, w: ["classic", "rink", "garage"], e: "high", c: "dance command" },
  { p: "Shake it, don't break it", s: 5, w: ["classic", "sunset"], e: "mid", c: "dance command" },
  { p: "Clap your hands and stomp your feet", s: 7, w: ["rink", "garage", "classic"], e: "high", c: "dance command" },
  { p: "Turn it up, turn it out", s: 6, w: ["modern", "garage"], e: "high", c: "dance command" },
  { p: "Put your hands in the air", s: 6, w: ["modern", "garage", "rink"], e: "high", c: "dance command" },
  { p: "Work that body, work it right", s: 7, w: ["sunset", "modern"], e: "mid", c: "dance command" },
  { p: "Step to the left, step to the right", s: 8, w: ["rink", "classic"], e: "mid", c: "dance command" },
  { p: "Keep on moving, don't you stop", s: 7, w: ["classic", "philly"], e: "high", c: "dance command" },
  { p: "Hit the floor and give me more", s: 7, w: ["modern", "classic"], e: "high", c: "dance command" },
  { p: "Jump up and spin around", s: 6, w: ["classic", "munich"], e: "mid", c: "dance command" },
  { p: "Get up and dance with me", s: 6, w: ["classic", "modern"], e: "high", c: "dance command" },
  { p: "Dance like you mean it now", s: 6, w: ["classic", "rink"], e: "high", c: "dance command" },
  { p: "Move it, groove it, lose it", s: 6, w: ["modern", "garage"], e: "high", c: "dance command" },
  { p: "Raise the roof, raise your hands", s: 6, w: ["modern", "garage"], e: "high", c: "dance command" },
  { p: "Get on up and stay on up", s: 7, w: ["classic", "rink"], e: "high", c: "dance command" },
  { p: "Work your body down to the floor", s: 8, w: ["classic", "modern"], e: "high", c: "dance command" },
  { p: "Clap along and sing it loud", s: 7, w: ["rink", "garage"], e: "high", c: "dance command" },
  { p: "Spin me round and round again", s: 7, w: ["classic", "munich"], e: "mid", c: "dance command" },
  { p: "Stomp the floor and shout it out", s: 7, w: ["rink", "garage"], e: "high", c: "dance command" },
  { p: "Keep that body moving strong", s: 7, w: ["classic", "modern"], e: "high", c: "dance command" },
  { p: "Dance until the morning light", s: 7, w: ["classic", "philly"], e: "high", c: "dance command" },
  { p: "Let the rhythm take control", s: 7, w: ["modern", "garage"], e: "mid", c: "dance command" },
  { p: "Jump to the beat, don't stop", s: 6, w: ["rink", "classic"], e: "high", c: "dance command" },
  { p: "Move to the left, move to the right", s: 8, w: ["rink", "classic"], e: "mid", c: "dance command" },
  { p: "Get down, get funky, get loose", s: 7, w: ["classic", "sunset"], e: "high", c: "dance command" },
  { p: "Turn the music up tonight", s: 7, w: ["modern", "classic"], e: "high", c: "dance command" },
  { p: "Dance your heart out on the floor", s: 7, w: ["classic", "philly"], e: "mid", c: "dance command" },
  { p: "Come on, everybody move", s: 7, w: ["rink", "garage", "classic"], e: "high", c: "dance command" },
  { p: "Tonight is our night", s: 5, w: ["philly", "classic", "sunset"], e: "mid", c: "night & celebration" },
  { p: "Under the mirror light", s: 6, w: ["classic", "paris", "philly"], e: "mid", c: "night & celebration" },
  { p: "Saturday's calling my name", s: 7, w: ["classic", "sunset"], e: "mid", c: "night & celebration" },
  { p: "We're gonna party till the morning", s: 8, w: ["classic", "rink"], e: "high", c: "night & celebration" },
  { p: "Lights are flashing, hearts are racing", s: 8, w: ["modern", "munich", "italo"], e: "high", c: "night & celebration" },
  { p: "Raise your glass to the night", s: 6, w: ["philly", "paris"], e: "mid", c: "night & celebration" },
  { p: "The city never sleeps tonight", s: 8, w: ["italo", "cosmic", "modern"], e: "mid", c: "night & celebration" },
  { p: "Glitter falling from the sky", s: 7, w: ["paris", "cosmic", "philly"], e: "mid", c: "night & celebration" },
  { p: "Midnight is where we belong", s: 7, w: ["philly", "italo"], e: "mid", c: "night & celebration" },
  { p: "All night long, all night strong", s: 6, w: ["classic", "munich", "garage"], e: "high", c: "night & celebration" },
  { p: "Dancing under neon skies", s: 7, w: ["cosmic", "italo", "modern"], e: "mid", c: "night & celebration" },
  { p: "Tonight we dance, tonight we shine", s: 8, w: ["philly", "modern"], e: "high", c: "night & celebration" },
  { p: "Midnight calling, here we go", s: 7, w: ["italo", "modern"], e: "mid", c: "night & celebration" },
  { p: "The night is young and so are we", s: 8, w: ["philly", "sunset"], e: "mid", c: "night & celebration" },
  { p: "Sparkling lights and endless nights", s: 7, w: ["paris", "cosmic"], e: "mid", c: "night & celebration" },
  { p: "We own the night, we own the stars", s: 8, w: ["cosmic", "modern"], e: "high", c: "night & celebration" },
  { p: "Champagne wishes, disco dreams", s: 7, w: ["paris", "philly"], e: "mid", c: "night & celebration" },
  { p: "The party's just begun", s: 6, w: ["classic", "modern"], e: "high", c: "night & celebration" },
  { p: "Neon hearts are beating fast", s: 7, w: ["italo", "cosmic"], e: "high", c: "night & celebration" },
  { p: "Till the sun comes up we dance", s: 7, w: ["classic", "rink"], e: "high", c: "night & celebration" },
  { p: "Saturday fever in the air", s: 8, w: ["classic", "sunset"], e: "mid", c: "night & celebration" },
  { p: "The mirror ball is shining bright", s: 8, w: ["classic", "paris"], e: "mid", c: "night & celebration" },
  { p: "Celebrate the night away", s: 7, w: ["philly", "garage"], e: "high", c: "night & celebration" },
  { p: "Tonight the stars align", s: 6, w: ["cosmic", "philly"], e: "mid", c: "night & celebration" },
  { p: "City lights are calling us", s: 7, w: ["italo", "modern"], e: "mid", c: "night & celebration" },
  { p: "We're alive under the lights", s: 7, w: ["modern", "philly"], e: "high", c: "night & celebration" },
  { p: "Dance the night into the day", s: 7, w: ["classic", "philly"], e: "mid", c: "night & celebration" },
  { p: "Golden hour, golden night", s: 6, w: ["sunset", "paris"], e: "mid", c: "night & celebration" },
  { p: "The weekend starts right here", s: 6, w: ["modern", "classic"], e: "high", c: "night & celebration" },
  { p: "Raise a toast to Saturday", s: 7, w: ["philly", "paris"], e: "mid", c: "night & celebration" },
  { p: "You make my heart go boom", s: 6, w: ["sunset", "modern"], e: "high", c: "love & desire" },
  { p: "Give me your love tonight", s: 6, w: ["philly", "italo", "classic"], e: "high", c: "love & desire" },
  { p: "I want your body close to mine", s: 8, w: ["philly", "sunset"], e: "mid", c: "love & desire" },
  { p: "Your love is my addiction", s: 7, w: ["italo", "philly"], e: "mid", c: "love & desire" },
  { p: "Kiss me under disco lights", s: 7, w: ["italo", "paris"], e: "mid", c: "love & desire" },
  { p: "You turn my darkness into light", s: 8, w: ["philly", "cosmic"], e: "mid", c: "love & desire" },
  { p: "Hold me closer, hold me tight", s: 7, w: ["philly", "sunset", "italo"], e: "high", c: "love & desire" },
  { p: "I can't resist your groove", s: 6, w: ["sunset", "modern"], e: "mid", c: "love & desire" },
  { p: "Sweet love on the dancefloor", s: 6, w: ["sunset", "philly"], e: "mid", c: "love & desire" },
  { p: "You set my soul on fire", s: 6, w: ["philly", "garage"], e: "high", c: "love & desire" },
  { p: "More than love, it's a fever", s: 7, w: ["italo", "philly"], e: "mid", c: "love & desire" },
  { p: "Your love keeps me dancing", s: 6, w: ["philly", "sunset"], e: "mid", c: "love & desire" },
  { p: "I feel the spark when you dance", s: 7, w: ["sunset", "modern"], e: "mid", c: "love & desire" },
  { p: "Come a little closer now", s: 7, w: ["philly", "sunset"], e: "mid", c: "love & desire" },
  { p: "You and me, a melody", s: 7, w: ["philly", "paris"], e: "mid", c: "love & desire" },
  { p: "Your heartbeat is my tempo", s: 7, w: ["sunset", "modern"], e: "mid", c: "love & desire" },
  { p: "Love me under neon light", s: 7, w: ["italo", "paris"], e: "mid", c: "love & desire" },
  { p: "I saw you across the floor", s: 7, w: ["philly", "classic"], e: "mid", c: "love & desire" },
  { p: "One look and I was gone", s: 6, w: ["sunset", "italo"], e: "mid", c: "love & desire" },
  { p: "Take my hand and don't let go", s: 7, w: ["philly", "classic"], e: "high", c: "love & desire" },
  { p: "Your smile lights up the room", s: 6, w: ["philly", "modern"], e: "mid", c: "love & desire" },
  { p: "Slow dance in the fast lane", s: 6, w: ["sunset", "modern"], e: "mid", c: "love & desire" },
  { p: "You're the rhythm in my veins", s: 7, w: ["sunset", "garage"], e: "mid", c: "love & desire" },
  { p: "Kiss me once and kiss me twice", s: 7, w: ["paris", "italo"], e: "high", c: "love & desire" },
  { p: "I want to dance with you", s: 6, w: ["italo", "classic"], e: "mid", c: "love & desire" },
  { p: "My heart is beating for you", s: 7, w: ["italo", "philly"], e: "mid", c: "love & desire" },
  { p: "You make the night feel young", s: 6, w: ["modern", "philly"], e: "mid", c: "love & desire" },
  { p: "Darling, stay a little longer", s: 8, w: ["philly", "sunset"], e: "mid", c: "love & desire" },
  { p: "Electric touch, electric love", s: 8, w: ["munich", "modern"], e: "high", c: "love & desire" },
  { p: "Fall in love on the floor", s: 6, w: ["classic", "sunset"], e: "mid", c: "love & desire" },
  { p: "I am free tonight", s: 5, w: ["philly", "garage", "classic"], e: "high", c: "freedom" },
  { p: "Break the chains and dance", s: 5, w: ["garage", "classic"], e: "mid", c: "freedom" },
  { p: "No more rules, just the music", s: 7, w: ["modern", "garage"], e: "mid", c: "freedom" },
  { p: "Let it go, let it shine", s: 6, w: ["philly", "modern"], e: "mid", c: "freedom" },
  { p: "We were born to be free", s: 6, w: ["philly", "garage"], e: "high", c: "freedom" },
  { p: "Fly away on the music", s: 7, w: ["cosmic", "philly"], e: "mid", c: "freedom" },
  { p: "Nothing's gonna stop us now", s: 7, w: ["modern", "garage"], e: "high", c: "freedom" },
  { p: "Dancing is my freedom", s: 6, w: ["classic", "philly"], e: "mid", c: "freedom" },
  { p: "Set your spirit free", s: 5, w: ["garage", "philly"], e: "mid", c: "freedom" },
  { p: "Tonight we own the night", s: 6, w: ["modern", "classic"], e: "high", c: "freedom" },
  { p: "Leave your troubles at the door", s: 7, w: ["classic", "sunset"], e: "mid", c: "freedom" },
  { p: "Tonight I set me free", s: 6, w: ["garage", "philly"], e: "high", c: "freedom" },
  { p: "No chains on my heart tonight", s: 7, w: ["garage", "classic"], e: "high", c: "freedom" },
  { p: "I dance because I'm free", s: 6, w: ["philly", "garage"], e: "high", c: "freedom" },
  { p: "Let the music set you free", s: 7, w: ["garage", "modern"], e: "high", c: "freedom" },
  { p: "Wings on my feet tonight", s: 6, w: ["cosmic", "classic"], e: "mid", c: "freedom" },
  { p: "The floor is where I'm free", s: 6, w: ["garage", "classic"], e: "mid", c: "freedom" },
  { p: "Run wild under the lights", s: 6, w: ["modern", "cosmic"], e: "high", c: "freedom" },
  { p: "Free my body, free my mind", s: 7, w: ["garage", "modern"], e: "high", c: "freedom" },
  { p: "I won't be held down", s: 5, w: ["garage", "classic"], e: "mid", c: "freedom" },
  { p: "Open up and let it out", s: 7, w: ["modern", "garage"], e: "high", c: "freedom" },
  { p: "Born to run, born to shine", s: 6, w: ["modern", "philly"], e: "high", c: "freedom" },
  { p: "My spirit's dancing free", s: 6, w: ["garage", "philly"], e: "mid", c: "freedom" },
  { p: "No looking back tonight", s: 6, w: ["modern", "classic"], e: "mid", c: "freedom" },
  { p: "Higher, higher, set me free", s: 7, w: ["garage", "philly"], e: "high", c: "freedom" },
  { p: "Dance like nobody's watching", s: 7, w: ["modern", "classic"], e: "mid", c: "freedom" },
  { p: "Free to be who I am", s: 6, w: ["philly", "garage"], e: "mid", c: "freedom" },
  { p: "The music breaks my chains", s: 6, w: ["garage", "classic"], e: "mid", c: "freedom" },
  { p: "Be the light, be the fire", s: 6, w: ["philly", "garage"], e: "high", c: "freedom" },
  { p: "Freedom's calling out my name", s: 7, w: ["garage", "modern"], e: "high", c: "freedom" },
  { p: "Boogie down, boogie down", s: 6, w: ["classic", "rink"], e: "high", c: "body & boogie" },
  { p: "Shake that body right", s: 5, w: ["classic", "sunset"], e: "high", c: "body & boogie" },
  { p: "My body can't sit still", s: 6, w: ["sunset", "modern"], e: "mid", c: "body & boogie" },
  { p: "Feel it in your hips", s: 5, w: ["sunset", "classic"], e: "mid", c: "body & boogie" },
  { p: "The rhythm is in my blood", s: 7, w: ["sunset", "garage"], e: "mid", c: "body & boogie" },
  { p: "Move those hips from side to side", s: 7, w: ["classic", "rink"], e: "high", c: "body & boogie" },
  { p: "Your body's talking to me", s: 7, w: ["sunset", "philly"], e: "mid", c: "body & boogie" },
  { p: "Groove is in the body", s: 6, w: ["sunset", "classic"], e: "mid", c: "body & boogie" },
  { p: "Let your body do the talking", s: 8, w: ["sunset", "modern"], e: "mid", c: "body & boogie" },
  { p: "Boogie till the break of dawn", s: 7, w: ["classic", "rink"], e: "high", c: "body & boogie" },
  { p: "Feet don't fail me now", s: 5, w: ["rink", "classic"], e: "mid", c: "body & boogie" },
  { p: "Hot body, cool heart", s: 5, w: ["modern", "sunset"], e: "mid", c: "body & boogie" },
  { p: "Boogie in my bones tonight", s: 7, w: ["classic", "sunset"], e: "high", c: "body & boogie" },
  { p: "Feel the bass in your chest", s: 6, w: ["modern", "sunset"], e: "high", c: "body & boogie" },
  { p: "My feet know what to do", s: 6, w: ["rink", "sunset"], e: "mid", c: "body & boogie" },
  { p: "Shake it up, shake it down", s: 6, w: ["classic", "rink"], e: "high", c: "body & boogie" },
  { p: "The groove got in my shoes", s: 6, w: ["sunset", "classic"], e: "mid", c: "body & boogie" },
  { p: "Body moving, heart is pumping", s: 8, w: ["modern", "sunset"], e: "high", c: "body & boogie" },
  { p: "Let your shoulders roll", s: 5, w: ["sunset", "rink"], e: "mid", c: "body & boogie" },
  { p: "Hips keep time with the beat", s: 6, w: ["sunset", "classic"], e: "mid", c: "body & boogie" },
  { p: "Boogie fever in my feet", s: 7, w: ["classic", "rink"], e: "high", c: "body & boogie" },
  { p: "Sweat and glitter on my skin", s: 7, w: ["modern", "paris"], e: "mid", c: "body & boogie" },
  { p: "Move it like you own it", s: 6, w: ["modern", "sunset"], e: "high", c: "body & boogie" },
  { p: "Your hands know the rhythm", s: 6, w: ["sunset", "garage"], e: "mid", c: "body & boogie" },
  { p: "Boogie body, boogie soul", s: 7, w: ["classic", "sunset"], e: "high", c: "body & boogie" },
  { p: "Feel it creeping up your spine", s: 7, w: ["sunset", "garage"], e: "mid", c: "body & boogie" },
  { p: "Dance it out of your system", s: 7, w: ["modern", "classic"], e: "mid", c: "body & boogie" },
  { p: "Loose hips and a wild heart", s: 6, w: ["sunset", "modern"], e: "mid", c: "body & boogie" },
  { p: "The beat is in my body", s: 7, w: ["sunset", "modern"], e: "mid", c: "body & boogie" },
  { p: "Stomp it, clap it, turn it out", s: 7, w: ["rink", "garage"], e: "high", c: "body & boogie" },
];
let lyricNow = null,
  lyricLast = -1;
const LYRIC_WORLDS = ['classic', 'philly', 'italo', 'cosmic', 'munich', 'paris', 'modern', 'sunset', 'rink', 'garage'],
  LYRIC_STYLE = { live: ['classic', 'philly', 'sunset', 'rink'], boogie: ['sunset', 'rink', 'garage', 'modern'], italo: ['italo', 'cosmic', 'munich'], french: ['paris', 'modern'] };
/* how many syllables the line should have: the hook's note count in its first two bars, held to the bank's 5-8 range */
function lyricTarget() {
  try {
    const cs = S.walk && S.walk.cards && S.walk.cards.lead,
      c = cs && cs[S.walk.cur.lead];
    if (c && c.ev) return Math.max(5, Math.min(8, c.ev.filter(ev => ev[0] < 32).length));
  } catch (e) {
    quiet(e);
  }
  return 7;
}
function dealLyric() {
  const t = lyricTarget(),
    ws = S.pack && LYRIC_WORLDS.includes(S.pack) ? [S.pack] : LYRIC_STYLE[S.world] || [],
    scored = LYRIC_BANK.map((L, ix) => ({
      L,
      ix,
      sc: Math.abs(L.s - t) * 10 - (ws.some(w => L.w.includes(w)) ? 3 : 0) + Math.random() * 2
    })).sort((a, b) => a.sc - b.sc);
  let pick = scored[0];
  if (pick.ix === lyricLast && scored.length > 1) pick = scored[1];
  lyricLast = pick.ix;
  lyricNow = pick.L;
  return lyricNow;
}

/* ---------- CALL-AND-RESPONSE PAIRS (lyrics DB v1.2): a lead line and the answer written for it, dealt as ONE unit ----------
   The answer echoes the lead's key words and is always shorter, so the backing voice replies instead of competing.
   The VOCAL WIZARD deals a pair for its LEAD step and keeps the paired answer for its ANSWER step. */
const LYRIC_PAIRS = [
  { lead: 'Tonight we dance, tonight we shine', answer: 'Shine, shine tonight', as: 4 },
  { lead: 'Let the music set you free', answer: 'Free, free, set me free', as: 5 },
  { lead: 'You make my heart go boom', answer: 'Boom boom, just for you', as: 5 },
  { lead: 'Dance, dance, dance all night', answer: 'All night, here we go', as: 5 },
  { lead: 'Move your body to the beat', answer: 'To the beat, to the beat', as: 6 },
  { lead: 'Tonight is our night', answer: 'Our night, yours and mine', as: 5 },
  { lead: 'Under the mirror light', answer: 'Mirror light, shine on me', as: 6 },
  { lead: 'Give me your love tonight', answer: 'Tonight, give me more', as: 5 },
  { lead: 'Hold me closer, hold me tight', answer: "Hold me tight, don't let go", as: 6 },
  { lead: 'I am free tonight', answer: 'Free tonight, watch me fly', as: 6 },
  { lead: 'We were born to be free', answer: 'Born to be free', as: 4 },
  { lead: 'Boogie down, boogie down', answer: 'Down, down, boogie down', as: 5 },
  { lead: 'Feel it in your hips', answer: 'In your hips, feel it now', as: 6 },
  { lead: 'Let the rhythm take control', answer: 'Take control, take control', as: 6 },
  { lead: 'We own the night, we own the stars', answer: 'Own the stars tonight', as: 5 },
  { lead: 'Your love keeps me dancing', answer: 'Dancing, dancing for you', as: 6 },
  { lead: 'Get down on the floor', answer: 'On the floor, get down', as: 5 },
  { lead: "The party's just begun", answer: 'Just begun, here we go', as: 6 },
  { lead: 'You set my soul on fire', answer: 'Fire in my soul', as: 4 },
  { lead: 'Leave your troubles at the door', answer: 'At the door, leave them there', as: 6 },
  { lead: 'Dancing is my freedom', answer: 'Freedom, freedom in me', as: 6 },
  { lead: 'Feel the bass in your chest', answer: 'In your chest, boom boom', as: 5 },
  { lead: 'Kiss me under disco lights', answer: 'Disco lights, kiss me now', as: 6 },
  { lead: "Nothing's gonna stop us now", answer: 'Stop us now, no way', as: 5 }
];
/* deal one pair: the lead is fitted like a WORDS line (hook syllables + world); avoid = lead phrases already used this run */
function dealLyricPair(avoid) {
  const t = lyricTarget(),
    ws = S.pack && LYRIC_WORLDS.includes(S.pack) ? [S.pack] : LYRIC_STYLE[S.world] || [],
    scored = LYRIC_PAIRS.map(P => {
      const L = LYRIC_BANK.find(x => x.p === P.lead);
      return { P, L, sc: L ? Math.abs(L.s - t) * 10 - (ws.some(w => L.w.includes(w)) ? 3 : 0) + Math.random() * 2 : 99 };
    })
      .filter(x => x.L)
      .sort((a, b) => a.sc - b.sc);
  const pick = scored.find(x => !(avoid || []).includes(x.P.lead)) || scored[0];
  return { lead: pick.L, answer: { p: pick.P.answer, s: pick.P.as, w: pick.L.w, e: pick.L.e, c: 'answer' } };
}
