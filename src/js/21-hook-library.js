/* v1.0: 12 more hooks (2 each for STAB, RIFF, LINE, CALL, MELODY, PIANO). Hooks are found by name (hookN); old saves that point past the built-in list by number are moved past the new ones */
const HOOK_OLD = HOOK_LIB.length;
HOOK_LIB.push(
  {
    n: 'OFFBEAT SHOTS',
    r: 'STAB',
    d: 'full chords on the offbeats, punchy',
    mode: 'chord',
    ev: [
      [2, 0, 1, 'h'],
      [6, 0, 1, 'h'],
      [10, 0, 1, 'ha'],
      [14, 0, 1, 'h'],
      [18, 0, 1, 'h'],
      [22, 0, 1, 'h'],
      [26, 0, 1, 'ha'],
      [30, 0, 1, 'h'],
      [34, 0, 1, 'h'],
      [38, 0, 1, 'h'],
      [42, 0, 1, 'ha'],
      [46, 0, 2, 'h'],
      [50, 1, 1, 'h'],
      [54, 0, 1, 'h'],
      [58, 0, 2, 'ha']
    ],
    snd: ['stab', 'vaobstab', 'vabrass'],
    echo: 0.1
  },
  {
    n: 'PUSH STAB',
    r: 'STAB',
    d: 'a stab that lands just before the bar',
    mode: 'chord',
    ev: [
      [0, 0, 1, 'ha'],
      [3, 0, 1, 'h'],
      [14, 0, 2, 'ha'],
      [16, 0, 1, 'ha'],
      [19, 0, 1, 'h'],
      [30, 0, 2, 'ha'],
      [32, 0, 1, 'ha'],
      [35, 0, 1, 'h'],
      [46, 0, 2, 'ha'],
      [48, 0, 1, 'ha'],
      [51, 0, 1, 'h'],
      [62, 0, 2, 'ha']
    ],
    snd: ['vaobstab', 'stab', 'vabrass'],
    echo: 0.15
  },
  {
    n: 'FIFTH BOUNCE',
    r: 'RIFF',
    d: 'root and fifth bouncing in 16ths',
    mode: 'chord',
    ev: [
      [0, 0, 1, 'a'],
      [2, 2, 1],
      [3, 0, 1],
      [6, 2, 1],
      [8, 0, 1, 'a'],
      [10, 2, 1],
      [11, 4, 1],
      [14, 2, 1],
      [16, 0, 1, 'a'],
      [18, 2, 1],
      [19, 0, 1],
      [22, 2, 1],
      [24, 0, 1, 'a'],
      [26, 2, 1],
      [27, 4, 1],
      [30, 2, 1],
      [32, 0, 1, 'a'],
      [34, 2, 1],
      [35, 0, 1],
      [38, 2, 1],
      [40, 0, 1, 'a'],
      [42, 2, 1],
      [43, 4, 1],
      [46, 2, 1],
      [48, 0, 1, 'a'],
      [50, 2, 1],
      [51, 3, 1],
      [54, 4, 1, 'a'],
      [56, 3, 1],
      [58, 2, 1],
      [60, 1, 1],
      [62, 0, 1]
    ],
    snd: ['vaoct', 'vasquare', 'vamini'],
    echo: 0
  },
  {
    n: 'SEVENTH SWING',
    r: 'RIFF',
    d: 'a swinging riff around the 7th',
    mode: 'chord',
    ev: [
      [0, 3, 1, 'a'],
      [2, 2, 1],
      [4, 0, 2],
      [7, 3, 1],
      [8, 2, 1],
      [10, 0, 1],
      [12, 1, 2],
      [16, 3, 1, 'a'],
      [18, 2, 1],
      [20, 0, 2],
      [23, 3, 1],
      [24, 2, 1],
      [26, 0, 1],
      [28, 1, 2],
      [32, 3, 1, 'a'],
      [34, 2, 1],
      [36, 0, 2],
      [39, 3, 1],
      [40, 2, 1],
      [42, 0, 1],
      [44, 1, 2],
      [48, 3, 1, 'a'],
      [50, 2, 1],
      [52, 0, 2],
      [55, 3, 1],
      [56, 2, 1],
      [58, 0, 1],
      [60, 1, 2]
    ],
    snd: ['vamini', 'vasquare', 'vaoct'],
    echo: 0.1
  },
  {
    n: 'LONG RISE',
    r: 'LINE',
    d: 'long notes climbing slowly, then home',
    mode: 'chord',
    ev: [
      [0, 0, 6],
      [6, 1, 2],
      [8, 2, 8],
      [16, 2, 6],
      [22, 3, 2],
      [24, 4, 8],
      [32, 4, 6],
      [38, 3, 2],
      [40, 2, 8],
      [48, 1, 6],
      [54, 2, 2],
      [56, 0, 8]
    ],
    snd: ['supersaw', 'vasaw', 'vabrass'],
    echo: 0.3
  },
  {
    n: 'SLOW SIGH',
    r: 'LINE',
    d: 'a high note that sighs down',
    mode: 'chord',
    ev: [
      [0, 4, 8, 'a'],
      [8, 3, 8, 's'],
      [16, 2, 12],
      [28, 1, 4],
      [32, 4, 8, 'a'],
      [40, 3, 6],
      [46, 2, 2],
      [48, 1, 12],
      [60, 0, 4]
    ],
    snd: ['vasaw', 'supersaw', 'vabrass'],
    echo: 0.35
  },
  {
    n: 'QUESTION ANSWER',
    r: 'CALL',
    d: 'a rising question, a falling answer',
    mode: 'chord',
    ev: [
      [0, 0, 1],
      [1, 1, 1],
      [2, 2, 2, 'a'],
      [8, 4, 2],
      [16, 4, 1],
      [17, 3, 1],
      [18, 2, 2, 'a'],
      [24, 0, 2],
      [32, 0, 1],
      [33, 1, 1],
      [34, 2, 2, 'a'],
      [40, 4, 2],
      [48, 6, 1],
      [49, 5, 1],
      [50, 4, 2, 'a'],
      [56, 2, 4]
    ],
    snd: ['talk', 'vamini', 'vasquare'],
    echo: 0.15
  },
  {
    n: 'ECHO CALL',
    r: 'CALL',
    d: 'a short call that answers itself',
    mode: 'chord',
    ev: [
      [4, 2, 1, 'a'],
      [6, 2, 1],
      [7, 3, 2],
      [20, 2, 1, '', -1],
      [22, 2, 1],
      [23, 1, 2],
      [36, 2, 1, 'a'],
      [38, 2, 1],
      [39, 3, 2],
      [52, 4, 1, 'a'],
      [54, 3, 1],
      [55, 2, 3]
    ],
    snd: ['talk', 'vasquare', 'vamini'],
    echo: 0.3
  },
  {
    n: 'SUNDAY BEST',
    r: 'MELODY',
    d: 'a happy tune that climbs and comes home',
    mode: 'chord',
    ev: [
      [0, 4, 2, 'a'],
      [2, 5, 1],
      [3, 6, 3],
      [6, 5, 2],
      [8, 4, 4],
      [12, 2, 2],
      [14, 3, 2],
      [16, 4, 2, 'a'],
      [18, 5, 2],
      [20, 6, 2],
      [22, 7, 2, 'a'],
      [24, 6, 4],
      [28, 5, 2],
      [30, 4, 2],
      [32, 4, 2, 'a'],
      [34, 5, 1],
      [35, 6, 3],
      [38, 5, 2],
      [40, 4, 4],
      [44, 2, 2],
      [46, 3, 2],
      [48, 2, 4, 'a'],
      [52, 1, 2],
      [54, 2, 2],
      [56, 0, 8]
    ],
    snd: ['vasquare', 'supersaw', 'fmhorn'],
    echo: 0.25
  },
  {
    n: 'STARLIGHT',
    r: 'MELODY',
    d: 'a dreamy tune that floats down',
    mode: 'chord',
    ev: [
      [0, 6, 4, 'a'],
      [4, 5, 2],
      [6, 4, 2],
      [8, 5, 6],
      [14, 4, 2],
      [16, 2, 4, 'a'],
      [20, 4, 2],
      [22, 5, 2],
      [24, 4, 8],
      [32, 6, 4, 'a'],
      [36, 7, 2],
      [38, 6, 2],
      [40, 5, 6],
      [46, 4, 2],
      [48, 4, 4, 'a'],
      [52, 2, 2],
      [54, 1, 2],
      [56, 2, 8]
    ],
    snd: ['supersaw', 'vasquare', 'fmhorn'],
    echo: 0.35
  },
  {
    n: 'GOSPEL ROLLS',
    r: 'PIANO',
    d: 'rolled chords with little pushes, churchy',
    mode: 'chord',
    ev: [
      [0, 0, 4, 'ra'],
      [6, 0, 2, 'h'],
      [10, 1, 2, 'h'],
      [12, 0, 4, 'r'],
      [16, 0, 4, 'ra'],
      [22, 0, 2, 'h'],
      [26, 1, 2, 'h'],
      [28, 0, 4, 'r'],
      [32, 0, 4, 'ra'],
      [38, 0, 2, 'h'],
      [42, 1, 2, 'h'],
      [44, 0, 4, 'r'],
      [48, 0, 4, 'ra'],
      [54, 0, 2, 'h'],
      [58, 1, 2, 'h'],
      [60, 0, 4, 'r']
    ],
    snd: ['piano', 'rhodes', 'stab'],
    echo: 0.1
  },
  {
    n: 'HOUSE PIANO STABS',
    r: 'PIANO',
    d: 'the classic house piano bounce',
    mode: 'chord',
    ev: [
      [0, 0, 2, 'ha'],
      [3, 0, 1, 'h'],
      [6, 0, 2, 'h'],
      [10, 1, 2, 'ha'],
      [14, 0, 2, 'h'],
      [16, 0, 2, 'ha'],
      [19, 0, 1, 'h'],
      [22, 0, 2, 'h'],
      [26, 1, 2, 'ha'],
      [30, 0, 2, 'h'],
      [32, 0, 2, 'ha'],
      [35, 0, 1, 'h'],
      [38, 0, 2, 'h'],
      [42, 1, 2, 'ha'],
      [46, 0, 2, 'h'],
      [48, 0, 2, 'ha'],
      [51, 0, 1, 'h'],
      [54, 0, 2, 'h'],
      [58, 1, 2, 'ha'],
      [62, 0, 2, 'h']
    ],
    snd: ['piano', 'rhodes', 'stab'],
    echo: 0.05
  }
);
const HOOK_NEW = HOOK_LIB.length - HOOK_OLD;
function hookOf(sp) {
  if (!sp || sp.hook == null) return null;
  if (sp.hookN) {
    /* v1.797 fault-check F1: a spec whose number and name AGREE plays that exact
       card — duplicate names (ECHO CALL, IN THE GAPS) made name-first lookup
       silently substitute the first card of the name, so the second card was
       unreachable when dealt. Name search stays as the fallback for specs
       whose number no longer points at a card of that name (old saves). */
    const byNum = HOOK_LIB[sp.hook];
    if (byNum && byNum.n === sp.hookN && !byNum.del) return byNum;
    const h = HOOK_LIB.find(x => x.n === sp.hookN && !x.del);
    if (h) return h;
  }
  let i = sp.hook;
  if (i >= HOOK_OLD && !sp.hookN) i += HOOK_NEW;
  return HOOK_LIB[i % HOOK_LIB.length];
}
/* v1.0 SPACE HOOKS (role CALL): short phrases with gaps, written from the 23 reference songs (about 6 notes per 2 bars, notes on the 16ths after the beat)
   and the hook-writing rules: leave space between notes, short notes make the rhythm pop, an answer phrase fills the gap, repeat the rhythm and change one note. */
{
  const B = (b1, b2, b3, b4) =>
      [b1, b2, b3 || b1, b4].flatMap((b, i) => b.map(([s, c, l, f]) => [i * 16 + s, c, l, f || ''])),
    SP = [
      [
        'ONE-TWO ANSWER',
        'a call in bar 1, the answer in bar 2',
        B(
          [
            [2, 4, 1, 'a'],
            [3, 5, 2],
            [6, 4, 1]
          ],
          [
            [10, 2, 1],
            [11, 4, 3, 'a']
          ],
          null,
          [
            [8, 5, 1],
            [10, 6, 1, 'a'],
            [11, 4, 2],
            [14, 2, 1]
          ]
        ),
        0.3
      ],
      [
        'SLOW SIGNAL',
        'two long notes, lots of air',
        B(
          [
            [0, 4, 6, 'a'],
            [7, 5, 2]
          ],
          [
            [2, 6, 4],
            [8, 4, 6]
          ],
          null,
          [
            [2, 6, 2],
            [6, 5, 2],
            [10, 4, 4, 'a']
          ]
        ),
        0.35
      ],
      [
        'PUSHED THIRDS',
        'every note lands a 16th before the beat',
        B(
          [
            [3, 2, 1, 'a'],
            [7, 2, 1],
            [13, 4, 2]
          ],
          [
            [7, 5, 1],
            [11, 4, 2, 'a']
          ],
          null,
          [
            [3, 2, 1],
            [7, 4, 1],
            [11, 5, 1, 'a'],
            [14, 6, 2]
          ]
        ),
        0.25
      ],
      [
        'BLEEP PAIRS',
        'quick double notes, bleepy disco',
        B(
          [
            [0, 4, 1, 'a'],
            [1, 4, 1],
            [6, 6, 1],
            [8, 5, 1]
          ],
          [
            [2, 4, 1],
            [3, 2, 1]
          ],
          null,
          [
            [0, 4, 1],
            [1, 4, 1],
            [6, 6, 1],
            [8, 7, 1, 'a'],
            [10, 6, 1],
            [12, 4, 1]
          ]
        ),
        0.2
      ],
      [
        'GAP FILLER',
        'only plays in the gaps: bar 2 and bar 4',
        B(
          [],
          [
            [9, 4, 1, 'a'],
            [10, 5, 1],
            [12, 6, 2],
            [14, 4, 2]
          ],
          [],
          [
            [9, 4, 1, 'a'],
            [10, 5, 1],
            [12, 7, 1],
            [13, 6, 1],
            [14, 4, 2]
          ]
        ),
        0.35
      ],
      [
        'AFTER THE BEAT',
        'every note just after the kick',
        B(
          [
            [1, 4, 1, 'a'],
            [5, 4, 1],
            [9, 5, 2]
          ],
          [
            [1, 4, 1],
            [5, 2, 1],
            [9, 4, 3, 'a']
          ],
          null,
          [
            [1, 4, 1],
            [5, 5, 1],
            [9, 6, 1, 'a'],
            [13, 5, 2]
          ]
        ),
        0.25
      ],
      [
        'THREE-NOTE MOTIF',
        'same rhythm, one note changes',
        B(
          [
            [2, 4, 1],
            [4, 5, 1, 'a'],
            [6, 4, 2]
          ],
          [
            [2, 4, 1],
            [4, 6, 1, 'a'],
            [6, 5, 2]
          ],
          null,
          [
            [2, 4, 1],
            [4, 7, 1, 'a'],
            [6, 6, 1],
            [8, 5, 2]
          ]
        ),
        0.3
      ],
      [
        'DOTTED SPACE',
        'dotted notes with room around them',
        B(
          [
            [0, 4, 2, 'a'],
            [6, 5, 1],
            [12, 4, 2]
          ],
          [
            [2, 2, 1],
            [8, 4, 2]
          ],
          null,
          [
            [0, 4, 2, 'a'],
            [6, 5, 1],
            [9, 6, 1],
            [12, 7, 2, 'a']
          ]
        ),
        0.3
      ],
      [
        'LATE STAB',
        'one hit that answers the bass',
        B(
          [[7, 4, 1, 'a']],
          [
            [6, 4, 1],
            [7, 5, 1, 'a']
          ],
          null,
          [
            [7, 4, 1, 'a'],
            [10, 5, 1],
            [13, 6, 1, 'a']
          ]
        ),
        0.45
      ],
      [
        'WHISTLE TUNE',
        'a slow tune you can whistle',
        B(
          [
            [0, 4, 3, 'a'],
            [4, 5, 2],
            [8, 6, 4]
          ],
          [
            [4, 5, 2],
            [8, 4, 6]
          ],
          null,
          [
            [0, 4, 2],
            [3, 5, 1],
            [4, 6, 3, 'a'],
            [10, 5, 2],
            [14, 4, 2]
          ]
        ),
        0.3
      ]
    ];
  SP.forEach(([n, d, ev, echo]) => HOOK_LIB.push({ n, r: 'CALL', d, mode: 'chord', ev, snd: [], echo }));
}
/* v1.0 PIANO hooks from the house-piano research: the Chicago loop (chords on the beat, some nudged 1-3 16ths early, the 3rd chord longer), the Italo triplet feel,
   the disco comp on the half beats either side of the kick, a 2-bar montuno with octaves, a gospel push into the bar, a sparse one-bar stab loop */
{
  const B = (b1, b2, b3, b4) =>
      [b1, b2, b3 || b1, b4].flatMap((b, i) => b.map(([s, c, l, f]) => [i * 16 + s, c, l, f == null ? 'h' : f])),
    PN = [
      [
        'CHICAGO NUDGE',
        'chords on the beat, some nudged early, the house anthem way',
        B(
          [
            [0, 0, 1],
            [4, 0, 1],
            [8, 1, 2],
            [11, 0, 1],
            [14, 1, 1]
          ],
          [
            [2, 1, 1],
            [5, 0, 2],
            [11, 0, 1]
          ],
          null,
          [
            [0, 0, 1],
            [4, 1, 1],
            [8, 2, 2],
            [11, 1, 1],
            [14, 2, 1]
          ]
        )
      ],
      [
        'ITALO TRIPLETS',
        'a rolling three-against-four piano, Italo house',
        B(
          [
            [0, 0, 2],
            [3, 0, 2],
            [6, 1, 2],
            [10, 0, 2],
            [13, 1, 2]
          ],
          [
            [0, 0, 2],
            [3, 1, 2],
            [6, 0, 2]
          ],
          null,
          [
            [0, 0, 2],
            [3, 1, 2],
            [6, 2, 2],
            [10, 1, 2],
            [13, 2, 2]
          ]
        )
      ],
      [
        'EITHER SIDE',
        'chords just before and after the kick, disco style',
        B(
          [
            [2, 0, 1],
            [6, 0, 1],
            [14, 1, 1]
          ],
          [
            [2, 0, 1],
            [6, 1, 1],
            [11, 0, 1],
            [14, 0, 1]
          ],
          null,
          [
            [2, 0, 1],
            [6, 1, 1],
            [10, 2, 1],
            [14, 1, 1]
          ]
        )
      ],
      [
        'MONTUNO',
        'a 2-bar Latin pattern with octaves and chords',
        B(
          [
            [2, 0, 1],
            [4, 4, 1, ''],
            [6, 0, 1],
            [10, 1, 1],
            [14, 4, 1, '']
          ],
          [
            [0, 4, 1, ''],
            [2, 0, 1],
            [6, 1, 1],
            [8, 4, 1, ''],
            [12, 0, 1]
          ],
          null,
          [
            [2, 1, 1],
            [4, 5, 1, ''],
            [6, 1, 1],
            [10, 2, 1],
            [14, 6, 1, '']
          ]
        )
      ],
      [
        'GOSPEL PUSH',
        'a held chord, then a push into the next bar',
        B(
          [
            [0, 0, 4],
            [7, 1, 1],
            [10, 0, 2],
            [15, 1, 3]
          ],
          [
            [6, 0, 1],
            [10, 1, 2],
            [13, 4, 1, ''],
            [14, 5, 1, '']
          ],
          null,
          [
            [0, 0, 4],
            [7, 1, 1],
            [10, 2, 2],
            [12, 5, 1, ''],
            [13, 6, 1, ''],
            [14, 4, 2, '']
          ]
        )
      ],
      [
        'MOVE STAB',
        'one short loop, two stabs a bar',
        B(
          [
            [2, 0, 1],
            [8, 0, 2]
          ],
          [
            [2, 0, 1],
            [8, 1, 2]
          ],
          null,
          [
            [2, 1, 1],
            [8, 2, 2],
            [13, 1, 1]
          ]
        )
      ]
    ];
  PN.forEach(([n, d, ev]) => HOOK_LIB.push({ n, r: 'PIANO', d, mode: 'chord', ev, snd: [], echo: 0.15 }));
}
/* v1.0 sounds per role: every hook suggests 3 sounds that suit its job, and all 24 sounds get used */
/* v1.0 CHOP hooks: played like a chopped vocal. One or two short notes, repeated, with gaps and small jumps: rhythm over melody, the way most current house hooks work.
   Written as 4 bars of 16ths: a digit is the note (scale steps above the chord's root, 7 = an octave up), a dot is silence. A note after a gap gets the accent. */
/* both kinds are written in scale steps above the chord's root (0 root, 2 third, 4 fifth, 6 seventh, 7 the octave). A hook note is a chord tone (4 per octave)
   plus scale steps on top, so hkDeg turns one into the other */
const hkDeg = (i, d, len, acc) => {
  const r = ((d % 7) + 7) % 7,
    c = 4 * Math.floor(d / 7) + (r >> 1),
    sd = r === 6 ? 0 : r & 1,
    e = [i, c, len || 1, acc ? 'a' : ''];
  if (sd) e.push(sd);
  else if (!acc) e.pop();
  return e;
};
{
  const chop = (n, d, str) => {
    const ev = [];
    for (let i = 0; i < 64; i++) {
      const c = str[i];
      if (!c || c === '.') continue;
      const gap = i < 2 || (str[i - 1] === '.' && str[i - 2] === '.');
      ev.push(hkDeg(i, +c, 1, gap));
    }
    HOOK_LIB.push({ n, r: 'CHOP', d, mode: 'chord', ev, echo: 0.2, nf: 1 });
  };
  chop(
    'CHOP IT',
    'a stuttered note with a jump at the end',
    '0.00..4.0.00..7.0.00..4.0.0.4.7.0.00..4.0.00..7.0.00..4...7.7.4.'
  );
  chop('ONE NOTE', 'one note, all rhythm', '4.44.4..4.44.4.44.44.4..4.4..4..4.44.4..4.44.4.44.44.4....4.44.4');
  chop(
    'OCTAVE HICCUP',
    'low and high trading places',
    '0..7..0.7..0..7.0..7..0.7.7.0...0..7..0.7..0..7.0..7..7.4..7..0.'
  );
  chop(
    'LATE CHOP',
    'it waits, then answers the beat',
    '..4.4..4..4.4.7...4.4..4......76..4.4..4..4.4.7...4.4..4..7.6.4.'
  );
  chop('PING PONG', 'two notes bouncing', '7.4.7.4...7.4.2.7.4.7.4...7.4...7.4.7.4...7.4.2.7.4.7.4.2.4.7...');
  chop('STAMMER', 'short bursts and long gaps', '000.....44.4....000.....7.7.....000.....44.4....000.....7.74.4..');
  chop(
    'ANSWER CHOP',
    'a chop, then its echo lower down',
    '4.4.....6.6.....4.4.....2.2.4...4.4.....6.6.....4.4.....7.6.4.2.'
  );
  chop('GAP CHOP', 'three hits and a hole', '4..4..4.....7.4.4..4..4.........4..4..4.....7.4.4..4..4...7..4..');
}
/* v1.0 fancy ARP hooks: full running arps (they skip the thinning the other arps get). Each one is written by a small rule */
{
  const arp = (n, d, fn, echo) => {
    const ev = [];
    for (let i = 0; i < 64; i++) {
      const r = fn(i, i % 16, Math.floor(i / 16));
      if (r == null) continue;
      const [deg, len, acc] = Array.isArray(r) ? r : [r, 1, 0];
      ev.push(hkDeg(i, deg, len, acc));
    }
    HOOK_LIB.push({ n, r: 'ARP', d, mode: 'chord', ev, echo: echo || 0.25, full: 1, nf: 1 });
  };
  const UP = [0, 2, 4, 6, 7, 9, 11],
    DN = [11, 9, 7, 6, 4, 2, 0];
  arp(
    'CASCADE',
    'a waterfall of 16ths from high up',
    (i, s, b) =>
      b === 3 && s >= 8
        ? [[7, 4, 2, 0, 4, 2, 0, 0][s - 8], 1, s === 8]
        : [[11, 9, 7, 4, 9, 7, 4, 2, 7, 4, 2, 0, 4, 2, 0, 0][s], 1, s % 4 === 0],
    0.3
  );
  arp(
    'LONG CLIMB',
    'up an octave and a half and back down',
    (i, s, b) => {
      const k = i % 14,
        d = k < 7 ? UP[k] : DN[k - 7];
      return [d, 1, k === 0 || k === 7];
    },
    0.25
  );
  arp(
    'THREE AGAINST FOUR',
    'a 3-note figure that keeps shifting over the beat',
    (i, s, b) => (b === 3 && s >= 12 ? [[7, 4, 2, 0][s - 12], 1, s === 12] : [[0, 4, 7][i % 3], 1, i % 3 === 0]),
    0.3
  );
  arp(
    'BROKEN OCTAVES',
    'octaves that walk up the chord',
    (i, s, b) => {
      const base = [0, 2, 4, 2][Math.floor(s / 4)] + (b === 3 ? 2 : 0);
      return [s % 2 ? base + 7 : base, 1, s % 4 === 0];
    },
    0.2
  );
  arp(
    'PEDAL ARP',
    'a high note that stays while the low ones climb',
    (i, s, b) => (s % 2 ? [7, 1, 0] : [[0, 2, 4, 6, 4, 2, 0, 2][s / 2] + (b % 2 ? 0 : 0), 1, s % 8 === 0]),
    0.25
  );
  arp(
    'GLASS RAIN',
    'every third 16th, high and echoing',
    (i, s, b) => (i % 3 ? null : [[9, 7, 11, 7, 11, 9, 7, 4][Math.floor(i / 3) % 8], 2, i % 12 === 0]),
    0.5
  );
  arp(
    'OFFBEAT RUN',
    'a run that skips every beat, so it pumps',
    (i, s, b) =>
      s % 4 === 0
        ? null
        : [[0, 4, 7, 4, 7, 9, 7, 4][(i - Math.floor(i / 4) - 1) % 8] + (b === 3 && s > 8 ? 2 : 0), 1, s % 4 === 2],
    0.25
  );
  arp(
    'ROLL AND HOLD',
    'a fast roll up, then one long note',
    (i, s, b) =>
      s < 4
        ? [[0, 2, 4, 7][s], 1, s === 0]
        : s === 4
          ? [[9, 7, 11, 9][b], 8, 1]
          : s >= 14
            ? [[4, 7][s - 14], 1, 0]
            : null,
    0.35
  );
}
const HOOK_SND = {
  STAB: ['polystab', 'widestab', 'p5brass', 'obbrass', 'frenchfilter', 'junopluck', 'lofistab', 'garageorgan', 'dxbrass', 'dxclav', 'dxhammond'],
  RIFF: ['quack', 'minilead', 'frenchfilter', 'garageorgan', 'italosq', 'odyssey', 'sublead', 'talkbox', 'dxclav', 'dxclav3'],
  ARP: ['steelpan', 'silkpoly', 'moroder', 'pluckbell', 'junopoly', 'junopluck', 'nupluck', 'dxbell', 'tapekeys', 'dxclav3', 'dxepiano'],
  LINE: ['breathlead', 'softhorns', 'tapekeys', 'spacelead', 'odyssey', 'supersaw', 'hornens', 'minilead', 'sublead', 'dxstrings', 'solinalead', 'dxtrumpet'],
  CALL: ['whistle', 'talkbox', 'voxsynth', 'hornens', 'm1organ', 'polystab', 'obbrass', 'garageorgan', 'italosq', 'junopoly', 'sublead', 'dxtrumpet', 'dxbrass', 'dxclav'],
  MELODY: ['minilead', 'italosq', 'supersaw', 'hornens', 'sublead', 'tapekeys', 'odyssey', 'solinalead', 'dxfullstr', 'dxtrumpet'],
  PIANO: ['glowkeys', 'glasskeys', 'kalimba', 'pluckbell', 'junopoly', 'dxbell', 'nupluck', 'junopluck', 'dxepiano'],
  CHOP: ['m1organ', 'garageorgan', 'talkbox', 'lofistab', 'nupluck', 'junopoly', 'dxclav', 'dxhammond']
};
/* BASS SHADOW: the hook has no line of its own, it plays the bass riff up high (the sequencer reads H.shadow; the card shows the real bass riff).
   v1.424 SHADOW STABS and HIGH SHADOW (end of this file) are its variants; they and the other hooks made from the bassline are dealt by bassCard (47-groove.js), not at random */
HOOK_LIB.push({
  n: 'BASS SHADOW',
  r: 'RIFF',
  d: 'the hook plays the bass riff, up high',
  mode: 'chord',
  shadow: 1,
  ev: [
    [0, 0, 2],
    [6, 0, 1],
    [8, 2, 2],
    [14, 0, 1],
    [16, 0, 2],
    [22, 0, 1],
    [24, 2, 2],
    [30, 1, 1]
  ]
});
/* v1.028 CHORD TOP: the hook has no line of its own, it plays the top note of every chord stab on the hook sound (French house: the riff is the chords' top line).
   The sequencer reads H.ctop; the events only draw the card */
HOOK_LIB.push({
  n: 'CHORD TOP',
  r: 'RIFF',
  d: 'the hook plays the top note of every chord stab',
  mode: 'chord',
  ctop: 1,
  ev: [
    [2, 3, 1],
    [6, 3, 1],
    [10, 2, 1],
    [14, 3, 1],
    [18, 3, 1],
    [22, 3, 1],
    [26, 2, 1],
    [30, 1, 1]
  ]
});
/* v1.028 ONE NOTE hooks: one pitch (the key's root, an octave up), the catch is only the rhythm and a filter that opens over every 4 bars (H.osw) */
[
  ['ONE NOTE PUSH', 'one note, pushed 3-3-2, the filter opens', [0, 3, 6, 8, 11, 14]],
  ['ONE NOTE STAB', 'one note on the offbeats, the filter opens', [2, 6, 10, 14]],
  ['ONE NOTE GALLOP', 'one note galloping, the filter opens', [0, 2, 3, 6, 8, 10, 11, 14]]
].forEach(([n, d, st]) =>
  HOOK_LIB.push({
    n,
    r: 'RIFF',
    d,
    mode: 'chord', /* v1.503 the one note follows the chord (root octave of each bar's chord): a fixed root rubbed a semitone against half the progression (50-groove test, worst grooves) */
    osw: 1,
    bars: 1,
    snd: ['italosq', 'vapluck', 'minilead'],
    ev: st.map((x, j) => [x, 4, 1, x % 4 === 0 || j === 0 ? 'ha' : 'h'])
  })
);
/* v1.505 MOTIF hooks: the classic disco hook shape the library was short of (stepwise stuck at 39% in the
   50-groove test because the cards themselves leap). A two-bar phrase, repeated with a different ending. */
[
  ['MOTIF ONE', 'a tune, then the same tune answering', [4, 5, 6, 5, 4, 3, 4, 5, 6, 5, 4, 3, 2, 3, 4, 4]],
  ['MOTIF TWO', 'climbs, settles, climbs higher', [2, 3, 4, 4, 5, 4, 3, 2, 3, 4, 5, 6, 5, 4, 3, 3]],
  ['MOTIF THREE', 'falls like a sigh, twice', [7, 6, 5, 5, 4, 5, 4, 3, 7, 6, 5, 5, 4, 3, 2, 2]],
  ['MOTIF FOUR', 'question and answer', [4, 4, 5, 6, 6, 5, 4, 3, 4, 4, 5, 6, 7, 6, 5, 4]]
].forEach(([n, d, deg]) => {
  const ev = [];
  deg.forEach((g, i) => {
    const bar = Math.floor(i / 4),
      st = (i % 4) * 4 + (i % 2 ? 2 : 0);
    ev.push([bar * 16 + st, g, i % 4 === 3 ? 3 : 2, i % 4 === 0 ? 'ha' : 'h']);
  });
  HOOK_LIB.push({ n, r: 'MELODY', d, mode: 'scale', bars: 4, snd: ['minilead', 'vapluck', 'fmvibes'], ev, echo: 0.15 });
});
/* v1.0 bug fix: every ARP card keeps its shape. Notes used to be lifted above middle C one by one, which folded an arp's low and high octave onto the same note (MACHINE ARP in A minor played one note over and over) */
HOOK_LIB.forEach(H => {
  if (H.r === 'ARP' && !H.own) H.nf = 1;
  /* the sequencer arp runs in full 16ths again: thinned, it was one note */ if (H.n === 'MACHINE ARP' && !H.own)
    H.full = 1;
});
HOOK_LIB.forEach((H, i) => {
  const L = HOOK_SND[H.r];
  if (L && !H.own) H.snd = [0, 1, 2].map(k => L[(i + k * 3) % L.length]);
});
/* v1.1 by ear: HORN SHOTS and AFTER THE BEAT were too upfront and cheesy: both play about an octave lower now and without the accents */
HOOK_LIB.forEach(H => {
  if (H.n === 'HORN SHOTS' || H.n === 'AFTER THE BEAT')
    H.ev = H.ev.map(e => [e[0], Math.max(0, e[1] - 3), e[2], (e[3] || '').replace('a', '')]);
});
/* piano hooks always offer the HOUSE PIANO first */
HOOK_LIB.forEach(H => {
  if (H.r === 'PIANO' && !H.own) H.snd = ['housepiano', ...H.snd.filter(x => x !== 'housepiano').slice(0, 2)];
});
/* v1.0 A + B: RIFF, MELODY and ARP hooks breathe (the reference songs play about 6 notes per 2 bars and leave 40% of the beats empty).
   Per 2 bars only the strongest notes stay (accents, the first note of a bar, long notes, notes off the beat); bar 4's turnaround is kept whole.
   Then up to 2 notes per 2 bars jump a 16th ahead of the beat (an accented push), the funk syncopation of disco. */
{
  const T = { RIFF: 7, MELODY: 8, ARP: 10 },
    T2 = { 'TWO-HAND BOUNCE': 8, 'OCTAVE LICK': 8 };
  HOOK_LIB.forEach(H => {
    const t = T2[H.n] || T[H.r];
    if (!t || H.own || H.full) return;
    const N = H.ev.some(e => e[0] >= 32) ? 64 : 32,
      turn = N - 8;
    let ev = H.ev.map(e => e.slice());
    const out = [];
    for (let w = 0; w < N; w += 32) {
      const win = ev.filter(e => e[0] >= w && e[0] < w + 32 && e[0] < turn),
        keep = ev.filter(e => e[0] >= w && e[0] < w + 32 && e[0] >= turn);
      const sc = (e, k) => {
        const s = e[0];
        let v = 0;
        if ((e[3] || '').includes('a')) v += 20;
        if (s % 16 === 0) v += 15;
        v += e[2] * 3;
        if (s % 2 === 1) v += 6;
        if (k > 0 && win[k - 1][1] !== e[1]) v += 4;
        return v;
      };
      let kept =
        win.length > t
          ? win
              .map((e, k) => [sc(e, k), k, e])
              .sort((a, b) => b[0] - a[0] || a[1] - b[1])
              .slice(0, t)
              .sort((a, b) => a[1] - b[1])
              .map(x => x[2])
          : win;
      let moved = 0;
      kept.forEach((e, k) => {
        const s = e[0];
        if (
          moved < 2 &&
          s % 4 === 0 &&
          s % 16 !== 0 &&
          k % 2 === 1 &&
          !kept.some(x => x[0] === s - 1) &&
          !(k > 0 && kept[k - 1][0] + kept[k - 1][2] > s - 1)
        ) {
          e[0] = s - 1;
          e[2] = e[2] + 1;
          if (!(e[3] || '').includes('a')) e[3] = (e[3] || '') + 'a';
          moved++;
        }
      });
      out.push(...kept, ...keep);
    }
    H.ev = out.sort((a, b) => a[0] - b[0]);
  });
}

/* v1.109 HOOK REFINEMENTS, found with the groove score (tools/groove_score) and the reference songs (call notes sit on the 16ths after the beat):
   three CALL hooks that sat on the beat, right on the kick and the bass, move one 16th later (same shape, now in the gaps);
   two hooks that spanned almost two octaves fold their notes more than an octave above the phrase's lowest note down (catchy hooks keep a modest range) */
{
  const first = n => HOOK_LIB.find(H => H.n === n && !H.own);
  ['ECHO CALL', 'HIGH WHISTLE', 'GAP FILLER'].forEach(n => {
    const H = first(n);
    if (H) H.ev = H.ev.map(e => [(e[0] + 1) % 64, ...e.slice(1)]).sort((a, b) => a[0] - b[0]);
  });
  ['SUNDAY BEST', 'QUESTION ANSWER'].forEach(n => {
    const H = first(n);
    if (!H || H.mode === 'scale') return;
    const lo = Math.min(...H.ev.map(e => e[1]));
    H.ev = H.ev.map(e => (e[1] - lo > 4 ? [e[0], e[1] - 4, ...e.slice(2)] : e));
  });
}

/* v1.116 PUSH HOOKS: disco leans forward. Each of these lands its strong notes a 16th before the beat or the bar (the "and of four"),
   often tied over the bar line, so the hook pulls the groove along instead of sitting on the kick. */
/* v1.116 GAP HOOKS (dodge): a busy line that only plays where the chords leave room. The lead player skips any note that falls on a
   chord hit or the 16th after it (H.dodge), so the same card fits every chord pattern, even after you swap the chord card. */
{
  const bars = (...b) => b.flatMap((bar, i) => bar.map(([s, c, l, f]) => [i * 16 + s, c, l, f || ''])).sort((a, b) => a[0] - b[0]);
  [
    {
      n: 'AND OF FOUR',
      r: 'CALL',
      d: 'a short call, then a long note pushed over the bar line',
      ev: bars(
        [[2, 2, 1, 'a'], [4, 3, 1], [7, 2, 2], [14, 4, 4, 'a']],
        [[6, 3, 1], [8, 2, 2]],
        [[2, 2, 1, 'a'], [4, 3, 1], [7, 2, 2], [14, 4, 4, 'a']],
        [[6, 3, 1], [8, 4, 1], [10, 3, 1], [14, 2, 2, 'a']]
      ),
      echo: 0.3
    },
    {
      n: 'PUSH RIFF',
      r: 'RIFF',
      d: 'an offbeat riff that jumps the bar a 16th early',
      ev: bars(
        [[2, 0, 1], [6, 3, 2, 'a'], [15, 1, 2, 'a']],
        [[6, 3, 2, 'a'], [10, 2, 1]],
        [[2, 0, 1], [6, 3, 2, 'a'], [15, 1, 2, 'a']],
        [[6, 3, 1, 'a'], [10, 4, 1], [15, 2, 2, 'a']]
      ),
      echo: 0.08
    },
    {
      n: 'ANTICIPATE',
      r: 'MELODY',
      d: 'a sung melody whose long notes all start a 16th early',
      ev: [
        [0, 2, 3, ''], [3, 3, 1, ''], [6, 4, 4, 'a'], [11, 3, 2, ''], [15, 2, 5, 'a'], [22, 3, 2, ''], [26, 4, 2, ''], [30, 5, 3, 'a'],
        [35, 4, 2, ''], [38, 3, 4, ''], [43, 2, 2, ''], [47, 1, 5, 'a'], [54, 2, 2, ''], [58, 3, 2, ''], [62, 2, 2, 'a']
      ],
      echo: 0.25
    },
    {
      n: 'PUSHED STAB',
      r: 'STAB',
      d: 'offbeat chord hits, the last one before the bar',
      ev: bars(
        [[2, 4, 1], [6, 4, 1, 'a'], [10, 4, 1], [15, 5, 1, 'a']],
        [[6, 4, 1, 'a'], [10, 4, 1], [15, 4, 1, 'a']],
        [[2, 4, 1], [6, 4, 1, 'a'], [10, 4, 1], [15, 5, 1, 'a']],
        [[6, 4, 1, 'a'], [9, 5, 1], [12, 4, 1], [15, 6, 1, 'a']]
      ),
      echo: 0.15
    },
    {
      n: 'IN THE GAPS',
      r: 'CALL',
      d: 'a short line that only plays where the chords leave room',
      dodge: 1,
      ev: bars(
        [[2, 2, 1, 'a'], [3, 3, 1], [7, 4, 2], [15, 4, 1, 'a']],
        [[6, 2, 2, 'a'], [11, 4, 1]],
        [[2, 2, 1, 'a'], [3, 3, 1], [7, 4, 2], [15, 4, 1, 'a']],
        [[6, 2, 2, 'a'], [9, 3, 1], [13, 1, 1], [14, 0, 2]]
      ),
      echo: 0.3
    },
    {
      n: 'GAP RIFF',
      r: 'RIFF',
      d: 'an off-16th riff that ducks around every chord hit',
      dodge: 1,
      ev: bars(
        [[3, 2, 1], [5, 3, 1, 'a'], [11, 2, 1], [13, 3, 1, 'a']],
        [[5, 3, 1, 'a'], [13, 4, 2, 'a']],
        [[3, 2, 1], [5, 3, 1, 'a'], [11, 2, 1], [13, 3, 1, 'a']],
        [[5, 4, 1, 'a'], [9, 3, 1], [13, 4, 2, 'a']]
      ),
      echo: 0.06
    }
  ].forEach(H => HOOK_LIB.push({ mode: 'chord', snd: [], ...H }));
}
/* v1.320 HOOKS FROM THE RESEARCH (what makes a hook stick):
   - repetition is the strongest predictor of a recognizable melody (Van Balen, Burgoyne et al., ISMIR 2015: "melodic repetitivity"),
     and a repeated INTERVAL pattern is remembered better than a repeated contour (pattern-encoding studies): bar 3 = bar 1, and SEQUENCE
     moves the same interval pattern up a step;
   - earworms have a common overall shape, rising first and falling after, plus one distinctive interval: a leap or repeated notes
     (Jakubowski et al. 2016): ARCH MOTIF, REPEAT AND LEAP, OCTAVE PICKUP;
   - medium syncopation is what makes people want to move (Witek et al. 2014), and the 3+3+2 tresillo is the most common syncopation in pop:
     TRESILLO CALL, DOUBLE TRESILLO, ANTICIPATED ONE;
   - call and response: the answer keeps the rhythm and changes the pitch, often an octave (OCTAVE ANSWER).
   Written in chord notes (0 root, 1 third, 2 fifth, 3 seventh, 4 root up, 5 third up, 6 fifth up), so they fit any chords. */
{
  const bars = (...b) => b.flatMap((bar, i) => bar.map(([s, c, l, f]) => [i * 16 + s, c, l, f || ''])).sort((a, b) => a[0] - b[0]);
  const T1 = [[0, 0, 2], [3, 1, 2], [6, 2, 2, 'a']],
    A1 = [[0, 0, 1], [2, 1, 1], [4, 2, 2, 'a'], [10, 2, 1], [12, 4, 2]],
    O1 = [[0, 4, 3, 'a'], [6, 2, 1], [8, 4, 2], [14, 0, 1]],
    R1 = [[0, 2, 1], [2, 2, 1], [4, 2, 1], [6, 5, 3, 'a']],
    C1 = [[0, 2, 1], [2, 1, 1], [4, 0, 2, 'a'], [8, 1, 2]],
    D1 = [[0, 0, 1, 'a'], [3, 2, 1], [6, 4, 1, 'a'], [9, 2, 1], [12, 0, 1, 'a'], [14, 1, 1]],
    S1 = [[3, 4, 1], [6, 4, 1, 'a'], [15, 5, 2, 'a']];
  [
    {
      n: 'TRESILLO CALL',
      r: 'CALL',
      d: 'three notes on the 3+3+2, rising; the answer falls',
      ev: bars(T1, [[0, 2, 2], [3, 1, 2], [6, 0, 3]], T1, [[0, 2, 2], [3, 3, 2], [6, 4, 4, 'a']]),
      echo: 0.2
    },
    {
      n: 'ARCH MOTIF',
      r: 'RIFF',
      d: 'climbs to a peak, then comes down home',
      ev: bars(A1, [[0, 5, 2, 'a'], [4, 4, 1], [6, 2, 2], [10, 1, 1], [12, 0, 2]], A1, [[0, 5, 2, 'a'], [4, 4, 1], [6, 2, 1], [8, 1, 1], [10, 0, 4]]),
      echo: 0.12
    },
    {
      n: 'OCTAVE PICKUP',
      r: 'RIFF',
      d: 'a low pickup that leaps an octave onto the one',
      ev: bars(O1, [[0, 4, 3, 'a'], [6, 5, 1], [8, 4, 2], [14, 0, 1]], O1, [[0, 4, 3, 'a'], [6, 2, 1], [8, 1, 1], [10, 0, 4]]),
      echo: 0.12
    },
    {
      n: 'REPEAT AND LEAP',
      r: 'CALL',
      d: 'one note three times, then a leap up',
      ev: bars(R1, [[6, 4, 1], [8, 2, 2], [12, 1, 2]], R1, [[6, 4, 1], [8, 2, 1], [10, 1, 1], [12, 0, 3]]),
      echo: 0.2
    },
    {
      n: 'SEQUENCE',
      r: 'RIFF',
      d: 'the same little figure, a step higher each bar, then home',
      ev: bars(
        [[0, 0, 1], [3, 1, 1], [6, 2, 2, 'a'], [10, 1, 2]],
        [[0, 1, 1], [3, 2, 1], [6, 3, 2, 'a'], [10, 2, 2]],
        [[0, 2, 1], [3, 3, 1], [6, 4, 2, 'a'], [10, 3, 2]],
        [[0, 4, 2, 'a'], [4, 2, 2], [8, 0, 4]]
      ),
      echo: 0.1
    },
    {
      n: 'ANTICIPATED ONE',
      r: 'STAB',
      d: 'stabs that land just before the one and hold over it',
      ev: bars(S1, [[6, 4, 1], [10, 4, 1], [15, 4, 2, 'a']], S1, [[3, 4, 1], [6, 5, 1, 'a'], [10, 6, 1], [15, 4, 2, 'a']]),
      echo: 0.15
    },
    {
      n: 'OCTAVE ANSWER',
      r: 'CALL',
      d: 'a call, answered by the same call an octave up',
      ev: bars(C1, [[0, 6, 1], [2, 5, 1], [4, 4, 2, 'a'], [8, 5, 2]], C1, [[0, 6, 1], [2, 5, 1], [4, 4, 1], [6, 2, 1], [8, 0, 4]]),
      echo: 0.18
    },
    {
      n: 'DOUBLE TRESILLO',
      r: 'RIFF',
      d: 'a 3+3+3+3+2+2 riff on two or three notes',
      ev: bars(
        D1,
        [[0, 0, 1, 'a'], [3, 2, 1], [6, 4, 1, 'a'], [9, 2, 1], [12, 1, 1, 'a'], [14, 2, 1]],
        D1,
        [[0, 0, 1, 'a'], [3, 2, 1], [6, 4, 1, 'a'], [9, 5, 1], [12, 4, 2, 'a']]
      ),
      echo: 0.08
    }
  ].forEach(H => HOOK_LIB.push({ mode: 'chord', snd: [], ...H }));
}
/* v1.424 HOOKS MADE FROM THE BASSLINE (shadow = how, fits = the basses they are dealt over: riff, pulse or long; the BASS SHADOW kinds fit a riff).
   They have no line of their own: the sequencer works them out from the bass as it plays (bassDerived in 50-sequencer.js), the card shows them with a
   bass badge. SHADOW STABS: only the bass notes on the 8ths, short. HIGH SHADOW: the riff one octave higher still. UPSTAIRS PUMP (pulse basses): the bass
   note two octaves up on the offbeats, where the pulse leaves gaps. BASS GLOW (long notes): the bass note held up high, moving when the bass moves.
   BASS TWINKLE (long notes): the bass note up high as a 16th figure, root, octave, fifth, octave. BASS ECHO (any bass): the second half of every
   second bar repeats the bass notes of its first half, up high. Added last, so the hooks before them keep their numbers in old grooves */
HOOK_LIB.push(
  {
    n: 'SHADOW STABS',
    r: 'RIFF',
    d: "short stabs on the bass riff's 8th notes",
    mode: 'chord',
    shadow: 'stab',
    ev: []
  },
  { n: 'HIGH SHADOW', r: 'RIFF', d: 'the bass riff, one octave higher still', mode: 'chord', shadow: 'high', ev: [] },
  {
    n: 'UPSTAIRS PUMP',
    r: 'RIFF',
    d: 'the bass note up high, on the offbeats',
    mode: 'chord',
    shadow: 'answer',
    fits: ['pulse'],
    ev: []
  },
  { n: 'BASS GLOW', r: 'RIFF', d: 'the bass note held up high', mode: 'chord', shadow: 'glow', fits: ['long'], ev: [] },
  {
    n: 'BASS TWINKLE',
    r: 'ARP',
    d: 'the bass note up high in 16ths',
    mode: 'chord',
    shadow: 'twinkle',
    fits: ['long'],
    ev: []
  },
  {
    n: 'BASS ECHO',
    r: 'CALL',
    d: 'echoes the bass, up high, every 2nd bar',
    mode: 'chord',
    shadow: 'echo',
    fits: ['riff', 'pulse', 'long'],
    ev: []
  },
  /* v1.550 six written disco melodies: 2-bar phrase, repeat with different ending, rests for the bass */
  { n: 'PHILLY LINE', r: 'MELODY', d: 'a string-section tune that answers itself', mode: 'chord',
    ev: [[0,6,4,'a'],[6,5,2],[8,6,2],[12,7,4],[16,6,4,'a'],[22,5,2],[24,4,6],[32,6,4,'a'],[38,5,2],[40,6,2],[44,7,4],[48,8,4,'a'],[54,7,2],[56,6,8]],
    snd: ['warmbrass','fmsax','breathlead'], echo: 0.3 },
  { n: 'MIRROR BALL', r: 'MELODY', d: 'sparkle up, settle down, sing it back', mode: 'chord',
    ev: [[0,4,2,'a'],[4,6,2],[8,7,4],[14,6,2],[16,5,4],[24,4,4],[32,4,2,'a'],[36,6,2],[40,7,4],[46,8,2],[48,7,4],[56,6,8]],
    snd: ['glowkeys','housepiano','fatsoft'], echo: 0.35 },
  { n: 'VELVET ROPE', r: 'LINE', d: 'smooth and late, behind the beat', mode: 'chord',
    ev: [[2,6,6,'a'],[10,5,4],[18,6,6],[26,7,4],[34,6,6,'a'],[42,5,4],[50,4,6],[58,5,4]],
    snd: ['fmsax','breathlead','warmbrass'], echo: 0.3 },
  { n: 'SATIN STAIRS', r: 'MELODY', d: 'steps up the stairs, slides home', mode: 'chord',
    ev: [[0,4,2,'a'],[4,5,2],[8,6,2],[12,7,4],[20,6,2],[24,5,4],[32,4,2,'a'],[36,5,2],[40,6,2],[44,7,2],[48,8,4],[56,6,8]],
    snd: ['housepiano','glowkeys','dxstrings'], echo: 0.25 },
  { n: 'CHAMPAGNE', r: 'LINE', d: 'short pops with long tails', mode: 'chord',
    ev: [[0,7,2,'a'],[6,6,6],[16,7,2,'a'],[22,8,6],[32,7,2,'a'],[38,6,6],[48,5,2],[54,6,8]],
    snd: ['fatsoft','glowkeys','fmgrowl'], echo: 0.4 },
  { n: 'LAST DANCE', r: 'MELODY', d: 'the one they hum on the way home', mode: 'chord',
    ev: [[0,6,6,'a'],[8,5,4],[16,4,6],[24,5,4],[32,6,6,'a'],[40,7,4],[48,6,4],[56,4,8]],
    snd: ['breathlead','fmsax','warmbrass'], echo: 0.35 }
);
/* v1.429 THE WARM CARDS: written for the warm family (French touch). WARM RIFF: a filtered stab riff with space, on the offbeats; BRASS SWELL:
   long held calls that answer each other; SLOW RIDE: one held note a bar, under the filter's slow 16-bar swell. Added last: old grooves keep their numbers */
HOOK_LIB.push(
  {
    n: 'WARM RIFF',
    r: 'STAB',
    d: 'warm filtered stabs with space',
    mode: 'chord',
    snd: ['velvetstab', 'ridestab', 'samplerpoly'],
    ev: [
      [0, 2, 2],
      [3, 2, 1],
      [6, 3, 2],
      [10, 2, 1],
      [12, 1, 2],
      [16, 2, 2],
      [19, 2, 1],
      [22, 3, 2],
      [26, 2, 1],
      [28, 1, 3]
    ]
  },
  {
    n: 'BRASS SWELL',
    r: 'CALL',
    d: 'long warm calls that answer',
    mode: 'chord',
    snd: ['warmbrass', 'fatsoft', 'samplerpoly'],
    ev: [
      [0, 2, 6],
      [8, 3, 4],
      [16, 2, 6],
      [24, 1, 6]
    ]
  },
  {
    n: 'SLOW RIDE',
    r: 'LINE',
    d: 'one held note a bar, the filter rides',
    mode: 'chord',
    snd: ['ridestab', 'warmbrass', 'velvetstab'],
    ev: [
      [0, 2, 14],
      [16, 3, 14]
    ]
  }
);
/* v1.429 a warm fourth choice on the hooks that suit it (the first three stay as they were) */
HOOK_LIB.forEach((H, i) => {
  if (H.own || !H.snd || H.snd.some(x => ['warmbrass', 'velvetstab', 'samplerpoly', 'fatsoft', 'ridestab'].includes(x))) return;
  const W = { STAB: ['velvetstab', 'ridestab', 'samplerpoly'], CHOP: ['samplerpoly', 'velvetstab'], CALL: ['warmbrass'], LINE: ['fatsoft', 'warmbrass'] }[H.r];
  if (W) H.snd = [...H.snd, W[i % W.length]];
});
/* v1.429 the FM leads as a further choice on the hooks they suit: the soft growl and the sax on lines and melodies, the wah lead on riffs and calls,
   the funk pluck on riffs and stabs (the choices before stay as they were) */
HOOK_LIB.forEach((H, i) => {
  if (H.own || !H.snd || H.shadow) return;
  const F = { LINE: ['fmgrowl', 'fmsax'], MELODY: ['fmsax', 'fmgrowl'], RIFF: ['fmwah', 'fmpluck'], CALL: ['fmwah', 'fmsax'], STAB: ['fmpluck'] }[H.r];
  if (F && !H.snd.some(x => F.includes(x))) H.snd = [...H.snd, F[i % F.length]];
});

/* v1.463 MORE HOOKS MADE FROM THE BASSLINE (Wim: deal them more often, with fitting variations). Worked out from the bass as it plays (bassDerived):
   BASS HARMONY: the bass note's chord third above it, up high, on every new bass note (a second voice to the riff).
   IN THE GAPS: the bass note up high on the 8ths where the bass rests (the hook answers the bass).
   OCTAVE POP: the disco octaves on the bass notes, low and high in turn.
   BASS CALL: every second bar calls back the bass notes of the bar before, up high (v1.477: in the bass's gaps, one by one).
   Added last, so the hooks before them keep their numbers in old grooves */
HOOK_LIB.push(
  {
    n: 'BASS HARMONY',
    r: 'RIFF',
    d: 'a second voice over the bass riff',
    mode: 'chord',
    shadow: 'third',
    fits: ['riff', 'pulse', 'long'],
    ev: []
  },
  {
    n: 'IN THE GAPS',
    r: 'CALL',
    d: 'the bass note up high, where the bass rests',
    mode: 'chord',
    shadow: 'gaps',
    fits: ['riff', 'pulse'],
    ev: []
  },
  {
    n: 'OCTAVE POP',
    r: 'RIFF',
    d: 'disco octaves on the bass notes',
    mode: 'chord',
    shadow: 'octpop',
    fits: ['riff', 'pulse'],
    ev: []
  },
  {
    n: 'BASS CALL',
    r: 'CALL',
    d: 'calls the bass back in its gaps',
    mode: 'chord',
    shadow: 'call',
    fits: ['riff', 'long'],
    ev: []
  },
  /* v1.551 house / french-house hook cards: looped figures, stab answers, piano memory */
  { n: 'FILTER LOOP', r: 'STAB', d: 'one chord stab, looped like a sample', mode: 'chord',
    ev: [[0,6,2,'a'],[6,6,2],[16,6,2,'a'],[22,6,2],[32,6,2,'a'],[38,6,2],[48,6,2,'a'],[54,5,2]],
    snd: ['housepiano','frenchfilter','polystab'], echo: 0.2 },
  { n: 'MEMORY PIANO', r: 'PIANO', d: 'the piano riff you remember tomorrow', mode: 'chord',
    ev: [[0,6,2,'a'],[4,5,2],[8,6,4],[16,7,2],[20,6,4],[32,6,2,'a'],[36,5,2],[40,6,4],[48,8,4],[56,7,4]],
    snd: ['housepiano','m1piano','glowkeys'], echo: 0.25 },
  { n: 'FRENCH TOUCH', r: 'CALL', d: 'filtered call, dry answer', mode: 'chord',
    ev: [[0,6,4,'a'],[8,5,2],[12,6,4],[32,6,4,'a'],[40,7,2],[44,6,4],[56,5,4]],
    snd: ['frenchfilter','warmbrass','fmsax'], echo: 0.3 },
  { n: 'CLUB STAIRS', r: 'RIFF', d: 'octave steps for the floor', mode: 'chord',
    ev: [[0,4,2,'a'],[4,4,2,'',7],[8,5,2],[12,5,2,'',7],[16,6,2],[20,6,2,'',7],[32,4,2,'a'],[36,4,2,'',7],[40,7,4],[48,6,8]],
    snd: ['housepiano','italosq','minilead'], echo: 0.15 },
  { n: 'DISCO FILTER', r: 'LINE', d: 'a line that opens as it goes', mode: 'chord',
    ev: [[0,5,6,'a'],[8,6,6],[16,7,6],[24,6,4],[32,5,6,'a'],[40,6,6],[48,8,6],[56,7,4]],
    snd: ['frenchfilter','breathlead','fatsoft'], echo: 0.35 },
  { n: 'SAMPLED SOUL', r: 'MELODY', d: 'a soul phrase, chopped and looped', mode: 'chord',
    ev: [[0,6,3,'a'],[4,5,1],[6,6,2],[12,7,4],[16,6,3,'a'],[20,5,1],[22,4,6],[32,6,3,'a'],[36,5,1],[38,6,2],[44,7,4],[48,8,6],[56,6,4]],
    snd: ['warmbrass','fmsax','housepiano'], echo: 0.3 }
);

/* v1.575 rewrite batch 1: 24 written answer melodies replacing culled RIFF/CALL excess */
HOOK_LIB.push(
  { n: 'LOFT LINE', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'SALSOUL SING', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'MUTANT MELODY', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'NIGHT BUS', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'VELVET ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'CHAMPAGNE POP', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'DISCO STAIRS', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'STRING ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'BASS CALL BACK', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'HOUSE MEMORY', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'FRENCH STAIRS', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'CLUB ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'PHILLY ANSWER', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'UNDERGROUND LINE', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'MIRROR ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'SATIN ANSWER', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'GROOVE ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'HOOK STAIRS', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'SING BACK', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'CALL HOME', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'DISCO ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'VELVET STAIRS', r: 'LINE', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 4, 4, 'a'], [6, 5, 2], [8, 4, 2], [12, 6, 4], [16, 4, 4, 'a'], [22, 3, 2], [24, 4, 6], [32, 4, 4, 'a'], [38, 5, 2], [40, 6, 2], [44, 7, 4], [48, 6, 4, 'a'], [54, 5, 2], [56, 4, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'NIGHT ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 5, 4, 'a'], [6, 6, 2], [8, 5, 2], [12, 7, 4], [16, 5, 4, 'a'], [22, 4, 2], [24, 5, 6], [32, 5, 4, 'a'], [38, 6, 2], [40, 7, 2], [44, 8, 4], [48, 7, 4, 'a'], [54, 6, 2], [56, 5, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 },
  { n: 'LOFT ANSWER', r: 'MELODY', d: 'written answer melody, rests for the bass', mode: 'chord',
    ev: [[0, 6, 4, 'a'], [6, 7, 2], [8, 6, 2], [12, 8, 4], [16, 6, 4, 'a'], [22, 5, 2], [24, 6, 6], [32, 6, 4, 'a'], [38, 7, 2], [40, 8, 2], [44, 9, 4], [48, 8, 4, 'a'], [54, 7, 2], [56, 6, 8]],
    snd: ['warmbrass','housepiano','fmsax'], echo: 0.3 }
);

/* v1.579 rewrite batch 2: 12 written lines */
HOOK_LIB.push(
  { n: 'LOFT BASS ANSWER', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 5, 3, 'a'], [4, 6, 2], [8, 5, 2], [14, 7, 2], [16, 6, 4, 'a'], [24, 5, 6], [32, 5, 3, 'a'], [36, 7, 2], [40, 6, 2], [46, 8, 2], [48, 7, 4, 'a'], [56, 5, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'SALSOUL LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 6, 3, 'a'], [4, 7, 2], [8, 6, 2], [14, 8, 2], [16, 7, 4, 'a'], [24, 6, 6], [32, 6, 3, 'a'], [36, 8, 2], [40, 7, 2], [46, 9, 2], [48, 8, 4, 'a'], [56, 6, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'MUTANT ANSWER', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 5, 3, 'a'], [4, 6, 2], [8, 5, 2], [14, 7, 2], [16, 6, 4, 'a'], [24, 5, 6], [32, 5, 3, 'a'], [36, 7, 2], [40, 6, 2], [46, 8, 2], [48, 7, 4, 'a'], [56, 5, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'NIGHT LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 6, 3, 'a'], [4, 7, 2], [8, 6, 2], [14, 8, 2], [16, 7, 4, 'a'], [24, 6, 6], [32, 6, 3, 'a'], [36, 8, 2], [40, 7, 2], [46, 9, 2], [48, 8, 4, 'a'], [56, 6, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'VELVET LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 5, 3, 'a'], [4, 6, 2], [8, 5, 2], [14, 7, 2], [16, 6, 4, 'a'], [24, 5, 6], [32, 5, 3, 'a'], [36, 7, 2], [40, 6, 2], [46, 8, 2], [48, 7, 4, 'a'], [56, 5, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'CHAMPAGNE LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 6, 3, 'a'], [4, 7, 2], [8, 6, 2], [14, 8, 2], [16, 7, 4, 'a'], [24, 6, 6], [32, 6, 3, 'a'], [36, 8, 2], [40, 7, 2], [46, 9, 2], [48, 8, 4, 'a'], [56, 6, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'DISCO LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 5, 3, 'a'], [4, 6, 2], [8, 5, 2], [14, 7, 2], [16, 6, 4, 'a'], [24, 5, 6], [32, 5, 3, 'a'], [36, 7, 2], [40, 6, 2], [46, 8, 2], [48, 7, 4, 'a'], [56, 5, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'STRING LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 6, 3, 'a'], [4, 7, 2], [8, 6, 2], [14, 8, 2], [16, 7, 4, 'a'], [24, 6, 6], [32, 6, 3, 'a'], [36, 8, 2], [40, 7, 2], [46, 9, 2], [48, 8, 4, 'a'], [56, 6, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'HOUSE LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 5, 3, 'a'], [4, 6, 2], [8, 5, 2], [14, 7, 2], [16, 6, 4, 'a'], [24, 5, 6], [32, 5, 3, 'a'], [36, 7, 2], [40, 6, 2], [46, 8, 2], [48, 7, 4, 'a'], [56, 5, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'FRENCH LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 6, 3, 'a'], [4, 7, 2], [8, 6, 2], [14, 8, 2], [16, 7, 4, 'a'], [24, 6, 6], [32, 6, 3, 'a'], [36, 8, 2], [40, 7, 2], [46, 9, 2], [48, 8, 4, 'a'], [56, 6, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'CLUB LINE', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 5, 3, 'a'], [4, 6, 2], [8, 5, 2], [14, 7, 2], [16, 6, 4, 'a'], [24, 5, 6], [32, 5, 3, 'a'], [36, 7, 2], [40, 6, 2], [46, 8, 2], [48, 7, 4, 'a'], [56, 5, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 },
  { n: 'PHILLY SING', r: 'MELODY', d: 'written line, call and response', mode: 'chord',
    ev: [[0, 6, 3, 'a'], [4, 7, 2], [8, 6, 2], [14, 8, 2], [16, 7, 4, 'a'], [24, 6, 6], [32, 6, 3, 'a'], [36, 8, 2], [40, 7, 2], [46, 9, 2], [48, 8, 4, 'a'], [56, 6, 8]],
    snd: ['warmbrass','housepiano','breathlead'], echo: 0.25 }
);
/* v1.608 rewrites of 4-star commented hooks as new cards */
HOOK_LIB.push(
  {t:'STRING RUN EARLY',r:'RIFF',mode:'chord',snd:'warmbrass',n:[[0,7,1,1],[2,5,1],[4,4,1],[6,2,2,1],[16,7,1,1],[18,5,1],[20,4,1],[22,0,3,1],[32,7,1,1],[34,5,1],[36,4,1],[38,2,2,1],[48,9,1,1],[50,7,1],[52,5,1],[54,4,4,1]]},
  {t:'SPACE THEME SOFT',r:'MELODY',mode:'chord',snd:'fatsoft',n:[[0,4,6,1],[16,2,6],[32,0,6,1],[48,2,8]]},
  {t:'CALL LICK SPARSE',r:'CALL',mode:'chord',snd:'housepiano',n:[[0,4,2,1],[6,2,1],[16,4,2,1],[22,7,2],[32,4,2,1],[38,2,1],[48,9,3,1]]},
  {t:'MOVE STAB WARM',r:'STAB',mode:'chord',snd:'warmbrass',n:[[6,4,1,1],[14,4,1],[22,2,1,1],[30,0,1],[38,4,1,1],[46,4,1],[54,7,2,1]]},
  {t:'CASCADE WARM',r:'ARP',mode:'chord',snd:'fatsoft',n:[[0,7,1,1],[3,5,1],[6,4,1],[9,2,1],[16,7,1,1],[19,5,1],[22,4,1],[25,0,2],[32,7,1,1],[35,5,1],[38,4,1],[41,2,1],[48,9,1,1],[51,7,1],[54,5,2]]},
  {t:'LATE CHOP SPARSE',r:'CALL',mode:'chord',snd:'housepiano',n:[[14,4,1,1],[30,2,1],[46,4,1,1],[62,7,2]]},
  {t:'ARCH SPARSE',r:'MOTIF',mode:'chord',snd:'warmbrass',n:[[0,0,2,1],[6,4,2],[12,7,3,1],[32,0,2,1],[38,4,2],[44,9,4,1]]},
  {t:'CHICAGO STRAIGHT',r:'STAB',mode:'chord',snd:'housepiano',n:[[6,4,1,1],[14,2,1],[22,4,1,1],[30,0,2],[38,4,1,1],[46,2,1],[54,7,2,1]]}
);
/* v1.609 rewrites of 3-star commented hooks */
HOOK_LIB.push(
  {t:'WAH RIFF FIT',r:'RIFF',mode:'chord',snd:'fmsax',n:[[0,4,1,1],[6,4,1],[10,2,1],[16,4,1,1],[22,7,2],[32,4,1,1],[38,2,1],[48,9,3,1]]},
  {t:'DOTTED ARP FIT',r:'ARP',mode:'chord',snd:'housepiano',n:[[0,7,1,1],[3,5,1],[6,4,2],[16,7,1,1],[19,5,1],[22,2,2],[32,7,1,1],[35,4,1],[38,2,2],[48,9,1,1],[54,7,3]]},
  {t:'MACHINE ARP SPARSE',r:'ARP',mode:'chord',snd:'fatsoft',n:[[0,4,1,1],[4,4,1],[8,2,1],[16,4,1,1],[20,7,1],[32,4,1,1],[36,2,1],[48,9,2,1]]},
  {t:'FIFTH BOUNCE SPARSE',r:'CALL',mode:'chord',snd:'warmbrass',n:[[0,0,2,1],[8,7,2],[16,0,2,1],[24,4,2],[32,0,2,1],[48,9,3,1]]},
  {t:'SAMPLED SOUL SPARSE',r:'CALL',mode:'chord',snd:'fatsoft',n:[[6,4,2,1],[22,2,2],[38,4,2,1],[54,7,3]]},
  {t:'ONE NOTE SPACE',r:'CALL',mode:'chord',snd:'warmbrass',n:[[14,4,2,1],[46,4,2,1]]},
  {t:'WHISTLE SOFT',r:'MELODY',mode:'chord',snd:'breathlead',n:[[0,7,4,1],[16,5,4],[32,4,4,1],[48,2,6]]},
  {t:'VOCAL HOOK 2',r:'MELODY',mode:'chord',snd:'fatsoft',n:[[0,4,3,1],[6,2,2],[16,4,3,1],[22,7,3],[32,4,3,1],[38,2,2],[48,9,4,1]]}
);
/* v1.610 Wim: bad is bad, delete 1-2 star and 3-star-no-comment hooks */
HOOK_LIB.splice(0, HOOK_LIB.length, ...HOOK_LIB.filter(h => !/FRENCH CHOP|BRASS FALL|DUB STAB|ORGAN STABS|PARTY HITS|HORN SHOTS|GRIT LINE|SKIP RIFF|BELL ARP|SOARING LINE|GLIDE LINE|BRASS LINE|TALK BACK|SHOUT BACK|STRING THEME|SUNNY TUNE|NIGHT MELODY|ITALO MELODY|OCTAVE LICK|BLUES GRACE|GLISS DROP|SEVENTH SWING|LONG RISE|SLOW SIGH|QUESTION ANSWER|SUNDAY BEST|STARLIGHT|ONE-TWO|SLOW SIGNAL|PUSHED THIRDS|DOTTED SPACE|WHISTLE TUNE|CHOP IT|OCTAVE HICCUP|STAMMER|GLASS RAIN|ROLL AND HOLD|BASS SHADOW|ONE NOTE PUSH|MOTIF TWO|MOTIF THREE|AND OF FOUR|PUSH RIFF|PUSHED STAB|IN THE GAPS|TRESILLO|OCTAVE PICKUP|SEQUENCE|ANTICIPATED|OCTAVE ANSWER|BASS TWINKLE|BASS ECHO|PHILLY LINE|MIRROR BALL|VELVET ROPE|SATIN STAIRS|LAST DANCE|WARM RIFF|BRASS SWELL|SLOW RIDE|BASS HARMONY|FILTER LOOP|MEMORY PIANO|FRENCH TOUCH|CLUB STAIRS|DISCO FILTER|LOFT|SALS|MUTANT|NIGHT BUS|VELVET|CHAMPAGNE|DISCO STAIRS|STRING ANSWER|BASS CALL BACK|HOUSE MEMORY|CLUB ANSWER|PHILLY|UNDERGROUND|MIRROR ANSWER|SATIN ANSWER|GROOVE ANSWER|HOOK STAIRS|SING BACK|CALL HOME|DISCO ANSWER|NIGHT ANSWER|NIGHT LINE|DISCO LINE|STRING LINE|HOUSE LINE|FRENCH LINE|CLUB LINE|PUSHED HITS|FUNK RIFF|BASS ANSWER|SPACE LEAD|HEY CALL|DISCO HOOK|PUSH STAB|BLEEP PAIRS|AFTER THE BEAT|THREE-NOTE|MONTUNO|ONE NOTE GALLOP|MOTIF ONE|UPSTAIRS/.test(h.t || '')));
/* v1.611 bass-following hook variants (Wim liked these) */
HOOK_LIB.push(
  {n:'SHADOW ANSWER',r:'RIFF',d:'bass riff answered up high',mode:'chord',shadow:'answer',ev:[]},
  {n:'SHADOW GLOW',r:'RIFF',d:'bass note held high, moving with bass',mode:'chord',shadow:'glow',ev:[]},
  {n:'BASS STAIRS',r:'RIFF',d:'bass riff climbing octave',mode:'chord',shadow:'high',ev:[]},
  {n:'BASS MIRROR',r:'RIFF',d:'bass riff mirrored high',mode:'chord',shadow:'stab',ev:[]},
  {n:'OCTAVE SHADOW',r:'RIFF',d:'octave shadow of bass',mode:'chord',shadow:'high',ev:[]},
  {n:'BASS CALL HIGH',r:'CALL',d:'bass call answered high',mode:'chord',shadow:'answer',ev:[]},
  {n:'SHADOW POP',r:'RIFF',d:'short pops on bass accents',mode:'chord',shadow:'stab',ev:[]},
  {n:'BASS RIDE',r:'RIFF',d:'riding the bassline high',mode:'chord',shadow:'glow',ev:[]},
  {n:'SHADOW CHOP',r:'CALL',d:'chops in bass gaps',mode:'chord',shadow:'answer',ev:[]},
  {n:'BASS SING',r:'MELODY',d:'bassline sung high',mode:'chord',shadow:'high',ev:[]},
  {n:'SHADOW LINE',r:'LINE',d:'shadow line over bass',mode:'chord',shadow:'glow',ev:[]},
  {n:'BASS ANSWER HIGH',r:'CALL',d:'answer in bass rests',mode:'chord',shadow:'answer',ev:[]}
);
/* BREATHING HOOKS (2026-12-14, corpus: record hooks rest 32–78% of bars;
   this library's melodies rested ~18% and never a whole bar — 5 of 77 dealt
   cards rest a third of their bars). Eight MELODY cards written as phrase +
   air: a sung phrase in bar 1, its answer in bar 3 (or a two-note answer in
   bar 4), and whole bars of nothing between. The air is the hook. */
HOOK_LIB.push(
  { n: 'OPEN WINDOW', r: 'MELODY', d: 'one sung phrase, then air', mode: 'chord', bars: 4,
    ev: [[0, 4, 2, 'a'], [4, 5, 1], [6, 6, 2], [10, 5, 1], [12, 4, 3], [32, 4, 2, 'a'], [36, 6, 1], [38, 7, 2], [42, 6, 1], [44, 5, 4]],
    snd: ['minilead', 'vapluck', 'fmvibes'], echo: 0.25 },
  { n: 'EASY DOES IT', r: 'MELODY', d: 'three notes and a long rest', mode: 'chord', bars: 4,
    ev: [[0, 5, 3, 'a'], [6, 4, 2], [10, 2, 2], [52, 4, 1], [54, 5, 2]],
    snd: ['vaspace', 'vawhistle', 'vasaw'], echo: 0.35 },
  { n: 'HALF LIGHT', r: 'MELODY', d: 'same rhythm twice, one note changed', mode: 'chord', bars: 4,
    ev: [[2, 4, 1], [4, 5, 2, 'a'], [8, 6, 1], [11, 5, 1], [12, 4, 2], [34, 4, 1], [36, 5, 2, 'a'], [40, 7, 1], [43, 6, 1], [44, 5, 2]],
    snd: ['fmvibes', 'minilead', 'vapluck'], echo: 0.2 },
  { n: 'SLOW SMILE', r: 'MELODY', d: 'long held notes over silence', mode: 'chord', bars: 4,
    ev: [[0, 4, 6, 'a'], [8, 5, 4], [32, 6, 6, 'a'], [40, 4, 4]],
    snd: ['vaspace', 'minilead', 'vawhistle'], echo: 0.3 },
  { n: 'ONE LOOK', r: 'MELODY', d: 'one bar says it all', mode: 'chord', bars: 4,
    ev: [[0, 5, 2, 'a'], [3, 6, 1], [6, 7, 2], [10, 6, 1], [12, 5, 3]],
    snd: ['minilead', 'fmvibes', 'vapluck'], echo: 0.25 },
  { n: 'QUIET FLOOR', r: 'MELODY', d: 'a low phrase, late and unhurried', mode: 'chord', bars: 4,
    ev: [[8, 2, 2], [12, 4, 3, 'a'], [32, 4, 1], [35, 5, 1], [38, 6, 2], [44, 4, 4]],
    snd: ['vapluck', 'vaspace', 'minilead'], echo: 0.3 },
  { n: 'LATE SUMMER', r: 'MELODY', d: 'a call, a long gap, the answer', mode: 'chord', bars: 4,
    ev: [[0, 6, 2, 'a'], [4, 5, 1], [7, 4, 2], [48, 4, 1], [52, 5, 2, 'a'], [56, 7, 3]],
    snd: ['fmvibes', 'vaspace', 'vapluck'], echo: 0.35 },
  { n: 'FIRST BREATH', r: 'MELODY', d: 'climbs in bar 1, settles in bar 3', mode: 'chord', bars: 4,
    ev: [[0, 2, 1], [2, 4, 1], [4, 5, 2, 'a'], [8, 6, 2], [12, 7, 3], [32, 7, 2, 'a'], [36, 6, 1], [40, 5, 2], [44, 4, 3]],
    snd: ['minilead', 'vapluck', 'vasaw'], echo: 0.2 }
);
/* v1.613 fix rewrite card format t/n to n/ev */
HOOK_LIB.forEach(h => { if (h.t && Array.isArray(h.n)) { h.ev = h.n.map(e => e[3] ? [e[0], e[1], e[2], 'a'] : [e[0], e[1], e[2]]); h.n = h.t; delete h.t; if (typeof h.snd === 'string') h.snd = [h.snd]; h.d = h.d || 'rewrite'; } });
/* v1.614 keep only 4-star new bass hooks */
HOOK_LIB.splice(0, HOOK_LIB.length, ...HOOK_LIB.filter(h => !/BASS STAIRS|BASS MIRROR|BASS CALL HIGH|BASS RIDE|SHADOW CHOP|BASS SING|BASS ANSWER HIGH/.test(h.n || '')));
HOOK_LIB.splice(0, HOOK_LIB.length, ...HOOK_LIB.filter(h => !/^(BASS SHADOW|WARM RIFF|HIGH SHADOW)$/.test(h.n || '')));
HOOK_LIB.splice(0, HOOK_LIB.length, ...HOOK_LIB.filter(h => !/FRENCH CHOP|BRASS FALL|DUB STAB|ORGAN STABS|PARTY HITS|HORN SHOTS|GRIT LINE|SKIP RIFF|BELL ARP|SOARING LINE|GLIDE LINE|BRASS LINE|TALK BACK|SHOUT BACK|STRING THEME|SUNNY TUNE|NIGHT MELODY|ITALO MELODY|OCTAVE LICK|BLUES GRACE|GLISS DROP|SEVENTH SWING|LONG RISE|SLOW SIGH|QUESTION ANSWER|SUNDAY BEST|STARLIGHT|ONE-TWO|SLOW SIGNAL|PUSHED THIRDS|DOTTED SPACE|WHISTLE TUNE|CHOP IT|OCTAVE HICCUP|STAMMER|GLASS RAIN|ROLL AND HOLD|BASS SHADOW|ONE NOTE PUSH|MOTIF TWO|MOTIF THREE|AND OF FOUR|PUSH RIFF|PUSHED STAB|IN THE GAPS|TRESILLO|OCTAVE PICKUP|SEQUENCE|ANTICIPATED|OCTAVE ANSWER|BASS TWINKLE|BASS ECHO|PHILLY LINE|MIRROR BALL|VELVET ROPE|SATIN STAIRS|LAST DANCE|WARM RIFF|BRASS SWELL|SLOW RIDE|BASS HARMONY|FILTER LOOP|MEMORY PIANO|FRENCH TOUCH|CLUB STAIRS|DISCO FILTER|LOFT|SALS|MUTANT|NIGHT BUS|VELVET|CHAMPAGNE|DISCO STAIRS|STRING ANSWER|BASS CALL BACK|HOUSE MEMORY|CLUB ANSWER|PHILLY|UNDERGROUND|MIRROR ANSWER|SATIN ANSWER|GROOVE ANSWER|HOOK STAIRS|SING BACK|CALL HOME|DISCO ANSWER|NIGHT ANSWER|NIGHT LINE|DISCO LINE|STRING LINE|HOUSE LINE|FRENCH LINE|CLUB LINE|PUSHED HITS|FUNK RIFF|BASS ANSWER|SPACE LEAD|HEY CALL|DISCO HOOK|PUSH STAB|BLEEP PAIRS|AFTER THE BEAT|THREE-NOTE|MONTUNO|ONE NOTE GALLOP|MOTIF ONE|UPSTAIRS/.test(h.n || '')));
/* the dealer tags (HOOK_TAGS, in 20b-hook-data.js) land on the cards.
   DERIVATION (cards-out-of-code phase 2, step 1): attachHookTags() is called by
   05-data.js once the data files have landed — the same pass, so every card
   carries the same tags. (When the hooks themselves become data, the tags fold
   into the card entries and this pass retires.) */
function attachHookTags() {
  HOOK_LIB.forEach(H => (H.tags = HOOK_TAGS[H.n] || []));
}
/* HOOK STAY (2026-12-14, Wim's ear + the stay/follow corpus cuts): a RIFF card
   is a riff — it stays in the home key while the chords move under it, so its
   library entry carries stay: 1. Flip a single card here after an ear round
   rather than editing its entry. Dealt specs bake the flag (f.stay), so a
   saved groove keeps the sound it was saved with. */
for (const H of HOOK_LIB) if (H.r === 'RIFF') H.stay = 1;
/* v1.827 the breathing cards are marked (breath: 1) */
const BREATH_CARDS = ['OPEN WINDOW', 'EASY DOES IT', 'HALF LIGHT', 'SLOW SMILE', 'ONE LOOK', 'QUIET FLOOR', 'LATE SUMMER', 'FIRST BREATH'];
for (const H of HOOK_LIB) if (BREATH_CARDS.includes(H.n)) H.breath = 1;
/* HOOK RESHAPE (2026-12-14, same corpus cuts): MELODY and LINE cards carry
   reshape: 1 — dealt specs bake f.reshape, and such a hook keeps its written
   shape over each chord, re-voicing only the notes that fall outside the
   sounding chord's scale (followPitch 'reshape'). Flip a single card here
   after an ear round, same as stay. */
for (const H of HOOK_LIB) if (H.r === 'MELODY' || H.r === 'LINE') H.reshape = 1;
