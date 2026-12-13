/* ---------- v1.795 EXPORT LEAD SHEET: the hook + the chords as a score ----------
   leadsheet.musicxml joins the DAW pack next to the tabs (exportPack). It holds the hook as
   a melody staff (chords on a piano hook stay chords), the bass line on a bass staff, the
   sequencer's own chord symbols above every chord change, the section names as rehearsal
   marks, the tempo and the key signature. MusicXML opens in MuseScore (free), Dorico,
   Sibelius, Finale, Logic and most notation apps, which print it; it adds no weight to the
   offline app (an engraving library would add ~7 MB).
   Like the tabs, nothing is re-dealt or re-played: the notes are the ones MREC recorded while
   the export rendered, snapped to the 16th grid (swing and humanize are performance, not
   notation). Notes that overlap the next onset are cut there (one voice per staff); every
   snapped, cut or dropped note is counted in the stats, never silent. */
const LS_DIV = 4; /* MusicXML divisions per quarter: one 16th = 1 */
const LS_PARTS = [
  ['lead', 'Hook', 'G', 2],
  ['bass', 'Bass', 'F', 4]
];
const LS_MODE_OFF = { ionian: 0, dorian: 2, phrygian: 4, lydian: 5, mixolydian: 7, aeolian: 9, harmonic: 9, melodic: 9 };
/* the key signature: the parent major of the mode, spelled on the circle of fifths */
function lsFifths() {
  const off = LS_MODE_OFF[S.scale] ?? 9,
    pc = (((S.key - off) % 12) + 12) % 12,
    F = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 5: -1, 10: -2, 3: -3, 8: -4, 1: -5 };
  return F[pc];
}
const LS_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
  LS_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
function lsPitch(m, flats) {
  const n = (flats ? LS_FLAT : LS_SHARP)[((m % 12) + 12) % 12];
  const alter = n.length > 1 ? (n[1] === '#' ? 1 : -1) : 0;
  return { step: n[0], alter, octave: Math.floor(m / 12) - 1 };
}
/* a chord name as the sequencer writes it ('F#m9', 'Bbmaj7', 'C7sus4') -> MusicXML harmony */
function lsHarmony(name) {
  const m = /^([A-G])([#b♯♭]?)(.*)$/.exec(String(name || '').trim());
  if (!m) return null;
  const alter = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0,
    suf = m[3] || '';
  const K = [
    [/^maj9/, 'major-ninth'],
    [/^maj7|^Δ/, 'major-seventh'],
    [/^m7b5|^ø/, 'half-diminished'],
    [/^dim7/, 'diminished-seventh'],
    [/^dim|^°/, 'diminished'],
    [/^m11/, 'minor-11th'],
    [/^m9/, 'minor-ninth'],
    [/^m7/, 'minor-seventh'],
    [/^m6/, 'minor-sixth'],
    [/^m(?!aj)/, 'minor'],
    [/^13/, 'dominant-13th'],
    [/^11/, 'dominant-11th'],
    [/^9/, 'dominant-ninth'],
    [/^7sus|^sus/, 'suspended-fourth'],
    [/^7/, 'dominant'],
    [/^6/, 'major-sixth'],
    [/^aug|^\+/, 'augmented']
  ];
  const kind = (K.find(([re]) => re.test(suf)) || [null, 'major'])[1];
  return { step: m[1], alter, kind, text: suf };
}
const lsEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/* the notes of one part on the 16th grid: [{s, len, notes:[midi..]}], one voice */
function lsGrid(ev, part, t0, nsteps, st) {
  const sd = 60 / S.bpm / 4,
    on = new Map();
  for (const e of ev) {
    if (e[0] !== part) continue;
    const s = Math.round((e[1] - t0) / sd);
    if (s < 0 || s >= nsteps) {
      st.dropped++;
      continue;
    }
    if (Math.abs((e[1] - t0) / sd - s) > 0.05) st.snapped++;
    const len = Math.max(1, Math.round(e[3] / sd));
    const g = on.get(s) || { s, len: 0, notes: [] };
    g.len = Math.max(g.len, len);
    if (!g.notes.includes(e[2])) g.notes.push(e[2]);
    on.set(s, g);
    st.notes++;
  }
  const out = [...on.values()].sort((a, b) => a.s - b.s);
  out.forEach((g, i) => {
    const nx = i + 1 < out.length ? out[i + 1].s : nsteps;
    if (g.s + g.len > nx) {
      g.len = nx - g.s;
      st.cut++;
    }
    g.notes.sort((a, b) => a - b);
  });
  return out;
}
/* splits a duration (in 16ths) at the bar line and into writable note values */
const LS_TYPES = [
  [16, 'whole', 0],
  [12, 'half', 1],
  [8, 'half', 0],
  [6, 'quarter', 1],
  [4, 'quarter', 0],
  [3, 'eighth', 1],
  [2, 'eighth', 0],
  [1, '16th', 0]
];
function lsPieces(len) {
  const out = [];
  while (len > 0) {
    const t = LS_TYPES.find(([d]) => d <= len);
    out.push(t);
    len -= t[0];
  }
  return out;
}
function lsNoteXml(notes, dur, type, dots, tie, flats, staffClef) {
  if (!notes) return '<note><rest/><duration>' + dur + '</duration><type>' + type + '</type>' + '<dot/>'.repeat(dots) + '</note>';
  return notes
    .map((m, k) => {
      const p = lsPitch(m, flats);
      return (
        '<note>' +
        (k ? '<chord/>' : '') +
        '<pitch><step>' +
        p.step +
        '</step>' +
        (p.alter ? '<alter>' + p.alter + '</alter>' : '') +
        '<octave>' +
        p.octave +
        '</octave></pitch><duration>' +
        dur +
        '</duration>' +
        (tie.stop ? '<tie type="stop"/>' : '') +
        (tie.start ? '<tie type="start"/>' : '') +
        '<type>' +
        type +
        '</type>' +
        '<dot/>'.repeat(dots) +
        (tie.stop || tie.start
          ? '<notations>' + (tie.stop ? '<tied type="stop"/>' : '') + (tie.start ? '<tied type="start"/>' : '') + '</notations>'
          : '') +
        '</note>'
      );
    })
    .join('');
}
/* one part's measures: events cut at bar lines, gaps filled with rests, ties across bars */
function lsMeasures(grid, nbars, flats, head) {
  const bars = [];
  for (let b = 0; b < nbars; b++) bars.push([]);
  let cur = 0;
  const put = (s, len, notes) => {
    while (len > 0) {
      const b = Math.floor(s / 16),
        room = 16 - (s % 16),
        take = Math.min(len, room);
      if (b >= nbars) return;
      bars[b].push({ s, len: take, notes, tieStop: !!notes && s !== put.start, tieStart: !!notes && take < len });
      s += take;
      len -= take;
    }
  };
  for (const g of grid) {
    if (g.s > cur) {
      put.start = cur;
      put(cur, g.s - cur, null);
    }
    put.start = g.s;
    put(g.s, g.len, g.notes);
    cur = g.s + g.len;
  }
  if (cur < nbars * 16) {
    put.start = cur;
    put(cur, nbars * 16 - cur, null);
  }
  return bars.map((items, b) => {
    let x = head(b);
    for (const it of items) {
      /* engraving: rests split on every beat, notes that start off the beat and cross one are
         tied at the beat, so the four beats of the bar stay visible */
      const pcs = [];
      let s0 = it.s % 16,
        left = it.len;
      while (left > 0) {
        const toBeat = 4 - (s0 % 4),
          onBeat = s0 % 4 === 0;
        const take = !it.notes ? (onBeat && left >= 4 && s0 % 8 === 0 && left >= 8 ? 8 : onBeat ? Math.min(left, 4) : Math.min(left, toBeat)) : onBeat ? left : Math.min(left, toBeat);
        pcs.push(...lsPieces(take));
        s0 += take;
        left -= take;
      }
      pcs.forEach(([d, type, dots], i) => {
        const tie = { stop: it.tieStop || (it.notes && i > 0), start: it.tieStart || (it.notes && i < pcs.length - 1) };
        x += lsNoteXml(it.notes, d, type, dots, tie, flats);
      });
    }
    return x;
  });
}
/* the entry point exportPack calls: {xml, stats} or null when the export holds no hook and no bass */
function makeLeadSheet(ev, chords, marks, t0, nbars, barLen, kind) {
  const songMode = kind === 'song',
    nsteps = nbars * 16,
    sd = barLen / 16,
    st = { notes: 0, snapped: 0, cut: 0, dropped: 0, chords: 0, parts: [] },
    fifths = lsFifths(),
    flats = fifths < 0;
  const grids = LS_PARTS.map(([p]) => lsGrid(ev, p, t0, nsteps, st));
  const used = LS_PARTS.filter((_, i) => grids[i].length);
  if (!used.length) return null;
  /* chord symbols on the step they change, folded when the same chord repeats */
  const harm = new Map();
  let last = null;
  for (const c of chords) {
    const s = Math.round((c[0] - t0) / sd);
    if (s < 0 || s >= nsteps || c[3] === last) continue;
    last = c[3];
    const h = lsHarmony(c[3]);
    if (h) {
      harm.set(s, h);
      st.chords++;
    }
  }
  const rehearsal = new Map();
  if (songMode) for (const [t, n] of marks) rehearsal.set(Math.max(0, Math.round((t - t0) / sd / 16)), n);
  const title = S.loopName || 'Disco Dasco';
  let xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n' +
    '<score-partwise version="4.0"><work><work-title>' +
    lsEsc(title) +
    '</work-title></work><identification><creator type="composer">Disco Dasco</creator><encoding><software>Disco Dasco ' +
    VERSION +
    '</software></encoding></identification><part-list>';
  used.forEach(([p, nm]) => (xml += '<score-part id="P_' + p + '"><part-name>' + nm + '</part-name></score-part>'));
  xml += '</part-list>';
  used.forEach(([p, , sign, line], k) => {
    const grid = grids[LS_PARTS.findIndex(q => q[0] === p)];
    const first = k === 0;
    const head = b => {
      let h = '<measure number="' + (b + 1) + '">';
      if (b === 0)
        h +=
          '<attributes><divisions>' +
          LS_DIV +
          '</divisions><key><fifths>' +
          fifths +
          '</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>' +
          sign +
          '</sign><line>' +
          line +
          '</line></clef></attributes>';
      if (first && b === 0)
        h +=
          '<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>' +
          S.bpm +
          '</per-minute></metronome></direction-type><sound tempo="' +
          S.bpm +
          '"/></direction>';
      if (first && rehearsal.has(b))
        h +=
          '<direction placement="above"><direction-type><rehearsal>' +
          lsEsc(rehearsal.get(b)) +
          '</rehearsal></direction-type></direction>';
      return h;
    };
    const bars = lsMeasures(grid, nbars, flats, head);
    xml += '<part id="P_' + p + '">';
    bars.forEach((body, b) => {
      /* chord symbols ride on the top staff; MusicXML places a harmony before the note it sits on,
         so each bar's symbols go in with forward offsets */
      let hx = '';
      if (first) {
        let pos = 0;
        for (let s = b * 16; s < b * 16 + 16; s++) {
          const h = harm.get(s);
          if (!h) continue;
          const off = s - b * 16 - pos;
          hx +=
            (off ? '<forward><duration>' + off + '</duration></forward>' : '') +
            '<harmony><root><root-step>' +
            h.step +
            '</root-step>' +
            (h.alter ? '<root-alter>' + h.alter + '</root-alter>' : '') +
            '</root><kind text="' +
            lsEsc(h.text) +
            '">' +
            h.kind +
            '</kind></harmony>';
          pos = s - b * 16;
        }
        if (pos) hx += '<backup><duration>' + pos + '</duration></backup>';
      }
      const i = body.indexOf('</attributes>') >= 0 ? body.indexOf('</attributes>') + 13 : body.indexOf('>') + 1;
      let m = body.slice(0, i) + hx + body.slice(i);
      if (!songMode && b === 0) m = m.replace('>', '><barline location="left"><repeat direction="forward"/></barline>');
      if (!songMode && b === nbars - 1) m += '<barline location="right"><bar-style>light-heavy</bar-style><repeat direction="backward"/></barline>';
      xml += m + '</measure>';
    });
    xml += '</part>';
    st.parts.push(p);
  });
  xml += '</score-partwise>\n';
  return { xml, stats: st };
}
