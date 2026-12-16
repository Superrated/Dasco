/* ---------- WORDS: lyric inspiration from the disco lyrics database (150 original hook phrases, ~/workspace/disco-lyrics-db) ----------
   One tap on the VOCALS step deals a line that fits this groove: syllable count matched to how many notes your hook sings in
   its first two bars (the bank runs 5-8 syllables), your world preferred. Text only: it changes no sound, it is there to sing. */
/* LYRIC_BANK (the 300 hook phrases) moved out of the code (cards-out-of-code phase 1,
   2026-12-16): it lives in data/lyrics.json, loaded by src/js/05-data.js before boot.
   Edit the data file, not the code. Provenance: tools/extract-phase1.mjs. */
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
  { lead: 'Hold me closer, hold me tight', answer: 'Hold me tight, don\'t let go', as: 6 },
  { lead: 'I am free tonight', answer: 'Free tonight, watch me fly', as: 6 },
  { lead: 'We were born to be free', answer: 'Born to be free', as: 4 },
  { lead: 'Boogie down, boogie down', answer: 'Down, down, boogie down', as: 5 },
  { lead: 'Feel it in your hips', answer: 'In your hips, feel it now', as: 6 },
  { lead: 'Let the rhythm take control', answer: 'Take control, take control', as: 6 },
  { lead: 'We own the night, we own the stars', answer: 'Own the stars tonight', as: 5 },
  { lead: 'Your love keeps me dancing', answer: 'Dancing, dancing for you', as: 6 },
  { lead: 'Get down on the floor', answer: 'On the floor, get down', as: 5 },
  { lead: 'The party\'s just begun', answer: 'Just begun, here we go', as: 6 },
  { lead: 'You set my soul on fire', answer: 'Fire in my soul', as: 4 },
  { lead: 'Leave your troubles at the door', answer: 'At the door, leave them there', as: 6 },
  { lead: 'Dancing is my freedom', answer: 'Freedom, freedom in me', as: 6 },
  { lead: 'Feel the bass in your chest', answer: 'In your chest, boom boom', as: 5 },
  { lead: 'Kiss me under disco lights', answer: 'Disco lights, kiss me now', as: 6 },
  { lead: 'Nothing\'s gonna stop us now', answer: 'Stop us now, no way', as: 5 },
  { lead: 'Turn the lights down low', answer: 'Down low, here we go', as: 5 },
  { lead: 'Midnight on the town', answer: 'On the town tonight', as: 5 },
  { lead: 'After dark we shine', answer: 'We shine after dark', as: 5 },
  { lead: 'Neon in the rain', answer: 'Neon, rain and you', as: 5 },
  { lead: 'The bass is my spine', answer: 'My spine says boom', as: 4 },
  { lead: 'Midnight in the city', answer: 'City never sleeps', as: 5 },
  { lead: 'Love at the discotheque', answer: 'Discotheque love', as: 4 },
  { lead: 'I answer to the beat', answer: 'To the beat, always', as: 5 },
  { lead: 'No master, only the music', answer: 'Only the music', as: 5 },
  { lead: 'Velvet night, electric sky', answer: 'Electric sky tonight', as: 6 },
  { lead: 'Dancing in silver rain', answer: 'Silver rain on me', as: 5 },
  { lead: 'Your love is a summer river', answer: 'River in summer', as: 5 },
  { lead: 'Stars above the street', answer: 'Street of stars tonight', as: 5 },
  { lead: 'My wings are the rhythm', answer: 'Rhythm, lift me up', as: 5 },
  { lead: 'Free as the morning wind', answer: 'Morning wind, take me', as: 5 },
  { lead: 'I am the storm and the calm', answer: 'Storm and calm in me', as: 5 },
  { lead: 'Keep working till the break of day', answer: 'Till the break of day', as: 5 },
  { lead: 'Saturday is made of gold', answer: 'Made of gold, Saturday', as: 6 },
  { lead: 'Kings and queens of the midnight hour', answer: 'The midnight hour is ours', as: 6 },
  { lead: 'Tonight is written in the stars', answer: 'Written in the stars', as: 5 },
  { lead: 'I want the night inside your arms', answer: 'In your arms tonight', as: 5 },
  { lead: 'You are the answer to my prayer', answer: 'The answer to my prayer', as: 6 },
  { lead: 'Every heartbeat is a drumbeat', answer: 'Drumbeat in my heart', as: 5 },
  { lead: 'Put your hands together, people', answer: 'Together now, people', as: 5 },
  { lead: 'Jump up high and touch the ceiling', answer: 'Touch the ceiling now', as: 5 },
  { lead: 'Feet on fire and a heart of gold', answer: 'A heart of gold, on fire', as: 6 },
  { lead: 'Hands up, let it go', answer: 'Let it go, hands up', as: 5 },
  { lead: 'Break out and be you', answer: 'Be you, break out', as: 4 },
  { lead: 'Free is how I feel', answer: 'How I feel is free', as: 5 },
  { lead: 'Kiss me in the dark', answer: 'In the dark, kiss me', as: 5 },
  { lead: 'Stay with me tonight', answer: 'Tonight, stay with me', as: 5 },
  { lead: 'Hot feet and cool moves', answer: 'Cool moves, hot feet', as: 4 },
  { lead: 'Spin around and get down', answer: 'Get down, spin around', as: 5 },
  { lead: 'Get your body on the beat', answer: 'On the beat, body', as: 5 },
  { lead: 'My body is a drum', answer: 'Beat me like a drum', as: 5 },
  { lead: 'Boogie in my bloodstream', answer: 'In my bloodstream now', as: 5 }
];
/* deal one pair: the lead is fitted like a WORDS line (hook syllables + world); avoid = lead phrases already used this run */
function dealLyricPair(avoid, easy) {
  const t = lyricTarget(),
    ws = S.pack && LYRIC_WORLDS.includes(S.pack) ? [S.pack] : LYRIC_STYLE[S.world] || [],
    scored = LYRIC_PAIRS.map(P => {
      const L = LYRIC_BANK.find(x => x.p === P.lead);
      if (!L) return { P, L, sc: 99 };
      /* easy (a first wizard run): the shortest lead wins, a repeated word makes it easier still; the world stays a tiebreak */
      if (easy) {
        const wds = L.p.toLowerCase().replace(/[^a-z ]/g, '').split(' '),
          rep = new Set(wds).size < wds.length ? 4 : 0;
        return { P, L, sc: L.s * 10 - (ws.some(w => L.w.includes(w)) ? 3 : 0) - rep + Math.random() * 2 };
      }
      return { P, L, sc: Math.abs(L.s - t) * 10 - (ws.some(w => L.w.includes(w)) ? 3 : 0) + Math.random() * 2 };
    })
      .filter(x => x.L)
      .sort((a, b) => a.sc - b.sc);
  const pick = scored.find(x => !(avoid || []).includes(x.P.lead)) || scored[0];
  return { lead: pick.L, answer: { p: pick.P.answer, s: pick.P.as, w: pick.L.w, e: pick.L.e, c: 'answer' } };
}

/* ---------- DELIVERY STOCK (lyrics DB v1.3): lines written for ONE delivery, dealt by the VOCAL WIZARD next to the bank ----------
   chant = short repeatable commands; spoken = lines written to be said (questions, asides); answer = 2-4 syllable fragments for when no written pair is in play. */
const DELIVERY_STOCK = {
  chant: [{ p: 'Hands up, hands up', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'Clap, clap, clap it out', s: 5, w: [], e: 'high', c: 'chant' }, { p: 'Say yeah, say yeah', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'Get down, get down', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'One more time, one more', s: 5, w: [], e: 'high', c: 'chant' }, { p: 'Louder, let me hear you', s: 6, w: [], e: 'high', c: 'chant' }, { p: 'On the floor, on the floor', s: 6, w: [], e: 'high', c: 'chant' }, { p: 'Work it, work it', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'Jump, jump, everybody', s: 6, w: [], e: 'high', c: 'chant' }, { p: 'Hey DJ, turn it up', s: 6, w: [], e: 'high', c: 'chant' }, { p: 'Stomp it, clap it', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'All the people sing', s: 5, w: [], e: 'high', c: 'chant' }, { p: 'Feet up, feet down', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'Shake it out now', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'Give me a beat', s: 4, w: [], e: 'high', c: 'chant' }, { p: 'Boogie, boogie now', s: 5, w: [], e: 'high', c: 'chant' }],
  spoken: [{ p: 'You came here to dance, right?', s: 6, w: ['classic', 'modern'], e: 'mid', c: 'spoken' }, { p: 'Listen to the bassline talk', s: 7, w: ['munich', 'modern'], e: 'mid', c: 'spoken' }, { p: 'This is our moment, feel it', s: 7, w: ['philly', 'modern'], e: 'mid', c: 'spoken' }, { p: 'Close your eyes and breathe it in', s: 7, w: ['sunset', 'cosmic'], e: 'mid', c: 'spoken' }, { p: 'Tell me you feel it too', s: 6, w: ['philly', 'sunset'], e: 'mid', c: 'spoken' }, { p: 'The night is talking to us', s: 7, w: ['italo', 'paris'], e: 'mid', c: 'spoken' }, { p: 'Somewhere the city is dancing', s: 8, w: ['italo', 'modern'], e: 'mid', c: 'spoken' }, { p: 'Wait for the drop, wait for it', s: 7, w: ['modern', 'garage'], e: 'mid', c: 'spoken' }, { p: 'You look like trouble tonight', s: 7, w: ['paris', 'modern'], e: 'mid', c: 'spoken' }, { p: 'Let me tell you a secret', s: 7, w: ['sunset', 'paris'], e: 'mid', c: 'spoken' }, { p: 'Nobody is watching us now', s: 8, w: ['modern', 'cosmic'], e: 'mid', c: 'spoken' }, { p: 'Feel that? That is the groove', s: 6, w: ['classic', 'munich'], e: 'mid', c: 'spoken' }, { p: 'Take my hand, trust the music', s: 7, w: ['philly', 'classic'], e: 'mid', c: 'spoken' }, { p: 'When the lights go down low', s: 6, w: ['munich', 'italo'], e: 'mid', c: 'spoken' }, { p: 'I have been waiting for this', s: 7, w: ['philly', 'italo'], e: 'mid', c: 'spoken' }, { p: 'And the band plays on and on', s: 7, w: ['classic', 'philly'], e: 'mid', c: 'spoken' }],
  answer: [{ p: 'Yeah, tonight', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'Here we go', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'All night long', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'On and on', s: 3, w: [], e: 'mid', c: 'answer' }, { p: 'More, more, more', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'Oh yeah, oh yeah', s: 4, w: [], e: 'high', c: 'answer' }, { p: 'Do it again', s: 4, w: [], e: 'high', c: 'answer' }, { p: 'Right on time', s: 3, w: [], e: 'mid', c: 'answer' }, { p: 'Me and you', s: 3, w: [], e: 'mid', c: 'answer' }, { p: 'To the top', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'Never stop', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'Shine on', s: 2, w: [], e: 'mid', c: 'answer' }, { p: 'Get it on', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'So free', s: 2, w: [], e: 'mid', c: 'answer' }, { p: 'Boom boom boom', s: 3, w: [], e: 'high', c: 'answer' }, { p: 'Yes, we can dance', s: 4, w: [], e: 'high', c: 'answer' }]
};
