/* v2 tile-editor pictures (mockup, Claude 2026-12-14). One language for every option:
   a faint strip of the tile's 8 bars along the bottom (the tile), and ONE clear symbol
   above it for what the option does. Shapes keep their proportions (no stretching). */
function bsPic2(g, v) {
  const GOLD = '#e9b949', RED = '#e4572e', INK = 'rgba(243,230,208,0.82)', DIM = 'rgba(243,230,208,0.26)',
    C = (typeof COL !== 'undefined' && COL) || {};
  let s = '';
  const P = (d, c, w, o) => (s += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round"${o ? ` stroke-opacity="${o}"` : ''}/>`);
  const F = (d, c, o) => (s += `<path d="${d}" fill="${c}" fill-opacity="${o == null ? 0.95 : o}"/>`);
  const R = (x, y, w, h, c, o, r) => (s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 1.4 : r}" fill="${c}" fill-opacity="${o == null ? 0.95 : o}"/>`);
  const O = (x, y, r, c, o) => (s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity="${o == null ? 0.95 : o}"/>`);
  const ring = (x, y, r, c, w) => (s += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w || 1.8}"/>`);
  const star = (x, y, r, c) => { let d = ''; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 4; d += `M${x - r * Math.cos(a)},${y - r * Math.sin(a)}L${x + r * Math.cos(a)},${y + r * Math.sin(a)}`; } P(d, c, 1.8); };
  const tile = (on, c) => { for (let i = 0; i < 8; i++) R(i * 10 + 1.5, 27, 7, 3, on && on[i] ? c || INK : DIM, on && on[i] ? 0.9 : 1, 1); };
  const bars = (hs, c, o) => hs.forEach((h, i) => h > 0 && R(i * 10 + 1.5, 25 - h, 7, h, Array.isArray(c) ? c[i] : c, o));
  const arrow = (x1, y1, x2, y2, c) => { P(`M${x1},${y1}L${x2},${y2}`, c); const a = Math.atan2(y2 - y1, x2 - x1), L = 5; P(`M${x2 - L * Math.cos(a - 0.55)},${y2 - L * Math.sin(a - 0.55)}L${x2},${y2}L${x2 - L * Math.cos(a + 0.55)},${y2 - L * Math.sin(a + 0.55)}`, c); };
  const cross = () => { P('M26,5L54,23M54,5L26,23', RED, 2.6); };
  const mic = (x, c) => { R(x - 3.5, 3, 7, 12, c, 0.95, 3.5); P(`M${x - 6},11Q${x - 6},19 ${x},19Q${x + 6},19 ${x + 6},11M${x},19L${x},23`, c, 1.8); };
  const sine = (y, a, n, c, w, x0, x1) => { x0 = x0 || 4; x1 = x1 || 76; let d = ''; for (let k = 0; k <= 60; k++) { const x = x0 + ((x1 - x0) * k) / 60; d += (k ? 'L' : 'M') + x.toFixed(1) + ',' + (y + a * Math.sin((k / 60) * n * 2 * Math.PI)).toFixed(1); } P(d, c, w); };
  const lp = (knee, c, w) => P(`M4,8L${knee},8Q${knee + 8},8 ${knee + 14},22L${Math.min(knee + 18, 76)},24`, c, w); /* low-pass: flat, then falls */
  const hp = (knee, c, w) => P(`M${Math.max(knee - 18, 4)},24L${knee - 14},22Q${knee - 8},8 ${knee},8L76,8`, c, w); /* high-pass: rises, then flat */
  const k = g + ':' + v;
  if (v === 'auto') { /* the pack decides: the tile with a small disco-ball sparkle */
    tile([1, 1, 1, 1, 1, 1, 1, 1], DIM);
    ring(40, 13, 8, GOLD, 1.8); P('M32,13L48,13M40,5L40,21', GOLD, 1.2, 0.7); P('M34.5,8.5Q40,11 45.5,8.5M34.5,17.5Q40,15 45.5,17.5', GOLD, 1.1, 0.7);
    star(55, 6, 3, GOLD); star(25, 20, 2.4, GOLD);
  } else if (g === 'rep') {
    const n = +v;
    tile(null);
    for (let j = 0; j < n; j++) R(40 - (n * 22 - 4) / 2 + j * 22, 5, 18, 16, GOLD, 0.9, 3);
    for (let j = 0; j < n - 1; j++) { const x = 40 - (n * 22 - 4) / 2 + j * 22 + 18; P(`M${x + 0.5},13L${x + 3.5},13`, INK, 1.6); }
  } else if (['vox:none', 'hook:off', 'bass:off', 'fx:off', 'party:off'].includes(k)) {
    tile(null);
    if (g === 'vox') mic(40, INK); else if (g === 'hook') bars([0, 10, 14, 10, 14, 10, 14, 0], C.lead || GOLD, 0.5); else if (g === 'bass') bars([8, 8, 8, 8, 8, 8, 8, 8], C.bass || GOLD, 0.45); else sine(13, 5, 2, INK, 2);
    cross();
  } else if (g === 'key') {
    tile(null);
    if (v === 'up') { P('M6,20L38,20L38,8L74,8', GOLD, 2.6); arrow(32, 18, 37, 10, GOLD); }
    else { P('M6,8L38,8L38,20L74,20', GOLD, 2.6); F('M58,20L66,13L74,20L74,24L58,24Z', GOLD, 0.9); } /* back down to the home key: a little house */
  } else if (g === 'party') {
    tile([0, 1, 0, 1, 0, 1, 0, 1], GOLD);
    [15, 35, 55, 75].forEach(x => { O(x, 13, 3, GOLD); for (let a = 0; a < 6; a++) { const t = (a * Math.PI) / 3; P(`M${x + 5 * Math.cos(t)},${13 + 5 * Math.sin(t)}L${x + 8 * Math.cos(t)},${13 + 8 * Math.sin(t)}`, GOLD, 1.5); } });
  } else if (g === 'fx') {
    tile(null);
    if (v === 'flanger') { sine(13, 7, 1.5, GOLD, 2.8, 4, 76); sine(13, 7, 1.5, INK, 1.4, 12, 84); F('M4,13L76,13', GOLD, 0); } /* the jet: the sound and its own delayed copy sweeping past each other */
    else if (v === 'phaser') { sine(13, 7, 2, GOLD, 2.2); [13, 31, 49, 67].forEach(x => O(x, 13 + 7 * Math.sin(((x - 4) / 72) * 4 * Math.PI), 3, GOLD)); }
    else if (v === 'hatsph') { sine(13, 6, 1, GOLD, 1.6, 4, 76); [8, 18, 28, 38, 48, 58, 68, 76].forEach(x => { const y = 13 + 6 * Math.sin(((x - 4) / 72) * 2 * Math.PI); P(`M${x - 2.6},${y - 2.6}L${x + 2.6},${y + 2.6}M${x + 2.6},${y - 2.6}L${x - 2.6},${y + 2.6}`, C.perc || INK, 2); }); } /* the hats ride the phaser's sweep */
  } else if (g === 'vox') {
    tile(null);
    if (v === 'hookonly') { mic(16, INK); bars([0, 0, 0, 14, 0, 14, 0, 14], C.lead || GOLD); }
    else if (v === 'chop') { mic(14, INK); [30, 42, 54, 66].forEach(x => R(x, 6, 7, 14, INK, 0.9)); }
    else if (v === 'echo') { mic(14, INK); [[34, 1], [50, 0.6], [66, 0.32]].forEach(([x, o]) => R(x - 3, 8, 6, 12, INK, o)); }
    else if (v === 'rev') { mic(66, INK); F('M8,20L52,6L52,20Z', INK, 0.55); arrow(50, 23, 10, 23, GOLD); }
  } else if (g === 'hook') {
    const L = C.lead || GOLD;
    if (v === 'on') { tile([1, 1, 1, 1, 1, 1, 1, 1], L); sine(12, 5, 2.5, L, 2.6); }
    else if (v === 'alt') { tile([1, 0, 1, 0, 1, 0, 1, 0], L); [6, 26, 46, 66].forEach(x => sine(12, 5, 0.6, L, 2.4, x, x + 14)); }
    else if (v === 'oct') { tile([1, 1, 1, 1, 1, 1, 1, 1], L); sine(17, 3, 2.5, L, 1.6, 4, 48); sine(7, 3, 2.5, L, 2.6, 32, 76); arrow(44, 18, 44, 6, GOLD); }
    else if (v === 'bloom') { tile([1, 1, 1, 1, 1, 1, 1, 1], L); F('M4,13L30,9L76,3L76,23L30,17Z', L, 0.35); sine(13, 2.5, 3, L, 2.2); }
  } else if (g === 'filt') {
    tile(null);
    if (v === 'open') lp(64, GOLD, 2.6);
    else if (v === 'closed') lp(14, GOLD, 2.6);
    else if (v === 'up') { lp(14, DIM, 1.8); lp(58, GOLD, 2.6); arrow(22, 16, 52, 16, GOLD); }
    else if (v === 'down') { lp(58, DIM, 1.8); lp(14, GOLD, 2.6); arrow(56, 16, 26, 16, GOLD); }
    else if (v === 'wobble') { lp(36, DIM, 1.6); sine(12, 6, 3, GOLD, 2.4); }
    else if (v === 'hpup') { hp(20, DIM, 1.8); hp(62, GOLD, 2.6); arrow(26, 18, 54, 18, GOLD); }
    else if (v === 'hpdown') { hp(62, DIM, 1.8); hp(20, GOLD, 2.6); arrow(54, 18, 26, 18, GOLD); }
    else if (v === 'hpthin') hp(46, GOLD, 2.6);
  } else if (g === 'bass') {
    const B = C.bass || GOLD;
    if (v === 'lastout') { bars([10, 10, 10, 10, 10, 10, 10, 0], B); P('M74,8L74,24', RED, 2.4); }
    else if (v === 'oct') { tile([1, 1, 1, 1, 1, 1, 1, 1], B); P('M4,7L30,7', B, 2.6, 0.4); P('M30,7L36,20L76,20', B, 2.8); arrow(52, 4, 52, 15, GOLD); }
    else if (v === 'late') { bars([0, 0, 0, 0, 12, 12, 12, 12], B); arrow(6, 13, 36, 13, GOLD); }
  } else if (g === 'drums') {
    const D = C.drums || GOLD, H = C.perc || GOLD;
    tile(null);
    const kick = (x, o) => O(x, 17, 6, D, o), sn = (x) => R(x - 5, 8, 10, 4, INK, 0.9, 2), hat = (x, o) => P(`M${x - 4},5L${x + 4},5`, H, 2.4, o);
    if (v === 'thin') { kick(15); kick(55); }
    else if (v === 'hats') [6, 16, 26, 36, 46, 56, 66, 75].forEach(x => P(`M${x - 2.6},10L${x + 2.6},16M${x + 2.6},10L${x - 2.6},16`, H, 2));
    else if (v === 'half') { kick(15); sn(55); [15, 35, 55, 75].forEach(x => hat(x, 0.7)); }
    else if (v === 'nokick') { sn(30); sn(70); [10, 50].forEach(x => { ring(x, 15, 6, D, 1.4); P(`M${x - 6},21L${x + 6},9`, RED, 2.2); }); }
    else if (v === 'four') [10, 30, 50, 70].forEach(x => kick(x));
    else if (v === 'ride') { s += `<ellipse cx="14" cy="10" rx="11" ry="3.2" transform="rotate(-12 14 10)" fill="${GOLD}" fill-opacity="0.9"/>`; P('M14,12L14,24', INK, 1.6); [30, 36, 42, 48, 54, 60, 66, 72].forEach((x, i) => O(x, i % 2 ? 9 : 7, 2, GOLD)); [34, 54].forEach(x => O(x, 19, 4.5, D, 0.55)); } /* the ride cymbal and its 8ths over the beat */
  } else if (g === 'build') {
    tile(null);
    if (v === 'none') P('M6,14L74,14', DIM, 2); /* nothing: a flat line, straight in */
    else if (v === 'riser') F('M4,23L76,3L76,23Z', GOLD, 0.85); /* noise riser: a rising wedge */
    else if (v === 'sweepUp') { lp(10, DIM, 1.6); lp(60, GOLD, 2.6); arrow(18, 18, 54, 18, GOLD); }
    else if (v === 'stringSwell') { F('M4,14L76,3L76,23Z', C.hstr || GOLD, 0.85); }
    else if (v === 'snareBuild') { let x = 4, gap = 12; while (x < 77) { R(x, 9, 2.2, 10, INK, 0.9, 0.8); x += gap; gap = Math.max(2.6, gap * 0.72); } } /* hits get closer: a roll */
    else if (v === 'clap') { let x = 4, gap = 13; while (x < 75) { F(`M${x},18L${x + 2},8L${x + 4},18Z`, GOLD); x += gap; gap = Math.max(4.5, gap * 0.75); } }
    else if (v === 'timp') [6, 16, 26, 36, 46, 56, 66, 74].forEach((x, i) => O(x, 14, 1.6 + i * 0.75, C.drums || GOLD, 0.5 + i * 0.06));
    else if (v === 'kickDrop') { [8, 22, 36, 50].forEach(x => O(x, 15, 5, C.drums || GOLD)); arrow(66, 4, 66, 22, RED); }
    else if (v === 'stripDown') { [[C.hstr, 22], [C.keys, 38], [C.bass, 54]].forEach(([c, x2], i) => P(`M4,${5 + i * 5}L${x2},${5 + i * 5}`, c || INK, 2.6)); [58, 64, 70, 76].forEach(x => P(`M${x - 2},18L${x + 2},22M${x + 2},18L${x - 2},22`, C.perc || INK, 1.6)); }
    else if (v === 'lighten') { [[C.hstr, 44], [C.keys, 56], [C.bass, 76], [C.drums, 76]].forEach(([c, x2], i) => P(`M4,${5 + i * 5}L${x2},${5 + i * 5}`, c || INK, 2.6, i < 2 ? 0.5 : 1)); }
    else if (v === 'crash4') [10, 30, 50, 70].forEach(x => star(x, 12, 7, GOLD));
    else if (v === 'hookTease') { P('M6,14L56,14', DIM, 2); sine(12, 5, 1, C.lead || GOLD, 2.6, 60, 76); }
    else if (v === 'halfTime') { O(12, 15, 6, C.drums || INK); R(46, 12, 14, 5, INK, 0.95, 2); P('M24,15L40,15', DIM, 1.6); P('M64,15L76,15', DIM, 1.6); } /* one kick, one snare: the beat at half speed */
    else if (v === 'chime') [8, 22, 36, 50, 64, 76].forEach((x, i) => star(x, 21 - i * 3.3, 2.6 + i * 0.25, GOLD));
    else if (v === 'loopShrink') { R(4, 8, 32, 12, INK, 0.85, 2); R(39, 8, 16, 12, INK, 0.85, 2); R(58, 8, 8, 12, INK, 0.85, 2); R(69, 8, 4, 12, INK, 0.85, 1); R(75, 8, 2, 12, INK, 0.85, 0.6); }
  } else if (g === 'end' || g === 'trans') {
    const tail = on => tile(on || [1, 1, 1, 1, 1, 1, 1, 0]);
    if (v === 'none') { tail([1, 1, 1, 1, 1, 1, 1, 1]); P('M6,14L74,14', DIM, 2); }
    else if (v === 'tom') { tail(); [[50, 8], [58, 11], [66, 14], [74, 17]].forEach(([x, y]) => O(x, y, 3.6, C.drums || GOLD)); P('M6,14L40,14', DIM, 2); }
    else if (v === 'roll') { tail(); P('M6,14L44,14', DIM, 2); let x = 48, gap = 7; while (x < 77) { R(x, 9, 2, 10, INK, 0.95, 0.8); x += gap; gap = Math.max(2.4, gap * 0.7); } }
    else if (v === 'clap') { tail(); P('M6,14L44,14', DIM, 2); [48, 56, 63, 69, 74].forEach(x => F(`M${x},18L${x + 2},8L${x + 4},18Z`, GOLD)); }
    else if (v === 'kick') { tail(); P('M6,14L50,14', DIM, 2); O(68, 14, 7, C.drums || GOLD); }
    else if (v === 'crash4') { tail([1, 1, 1, 1, 1, 1, 1, 1]); [10, 30, 50, 70].forEach(x => star(x, 12, 7, GOLD)); }
    else if (v === 'gap') { tail(); P('M6,14L56,14', INK, 2.6); R(60, 4, 16, 20, RED, 0.25, 2); P('M60,4L60,24', RED, 2); }
    else if (v === 'riser') { tail(); F('M36,23L76,3L76,23Z', GOLD, 0.85); P('M6,14L32,14', DIM, 2); }
    else if (v === 'rev') { tail(); F('M36,3L76,23L36,23Z', GOLD, 0.0); F('M36,23L76,4L76,23Z', GOLD, 0.25); P('M36,23Q60,22 76,4', GOLD, 2.4); P('M6,14L32,14', DIM, 2); }
    else if (v === 'cut') { tail([1, 1, 1, 1, 1, 1, 1, 1]); P('M6,14L66,14', INK, 2.6); P('M70,2L70,26', RED, 3); }
    else if (v === 'filter') { tail(); lp(54, DIM, 1.6); lp(14, GOLD, 2.6); arrow(56, 16, 26, 16, GOLD); }
    else if (v === 'echo') { tail(); [[44, 1, 16], [56, 0.6, 12], [66, 0.38, 9], [74, 0.2, 6]].forEach(([x, o, h]) => R(x - 3, 14 - h / 2, 6, h, GOLD, o)); P('M6,14L36,14', DIM, 2); }
    else if (v === 'fade') { tail(); F('M4,4L76,22L76,24L4,24Z', INK, 0.4); P('M4,4L76,22', INK, 2.2); }
    if (g === 'trans') arrow(64, 2, 78, 2, DIM);
  } else tile(null);
  return '<svg viewBox="0 0 80 32" aria-hidden="true">' + s + '</svg>';
}
