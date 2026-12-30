#!/usr/bin/env python3
"""Writes manual/index.html, the manual with pictures (https://superrated.github.io/Dasco/manual/), from the texts below.
A button renamed or moved in the app = change it here and in HELP (src/js/70-sheets.js), then: python3 tools/manual.py
(--check: exit 1 when the page is out of date). New pictures: phone shots of 360x702, saved 540 wide as manual/img/<name>.webp."""
import html, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'manual', 'index.html')
# id, colour, title, lead, pictures [(file, what it shows)], buttons [(name, what it does)], tip
S = [
 ('start', 'gold', 'Your first groove', 'Five minutes, no music theory needed.', [('style', 'Step 1: pick a style'), ('drums', 'Step 2: tap a card for each part')], [
   ('1. Pick a style', 'LIVE DISCO, BOOGIE, ITALO or HOUSE. It sets the tempo, the scale and the kind of cards you get.'),
   ('2. Tap NEXT', 'You go from part to part. Each time you get four cards. Tap one and you hear it with the band.'),
   ('3. Keep going', 'Drums, chords, bass, guitar, percussion, hook, answer — then VOCALS, SAMPLE IT and MIX. Skip what you don’t want.'),
   ('4. FINISH', 'It waits on MIX, the last step. Give your groove a name and save it, or go TO SONG and let Groove build a full song out of it.')],
   'Nothing you do is final. UNDO is on most pages — just not on VOCALS, SAMPLE IT or MIX.'),
 ('top', 'gold', 'The top row', 'These buttons are always there.', [], [
   ('A and B', 'Your two patterns. The second button reads ＋B while there is no pattern B yet.'),
   ('SONG', 'The groove as a full song.'),
   ('116 D maj', 'The tempo and the key. Tap it to change them, or to add swing. Every part moves along.'),
   ('PLAY', 'Starts and stops.'),
   ('SAVE', 'Keeps this groove, with its loop and vocals.'),
   ('☰', 'The menu: your saved grooves, a new groove, export, backup, settings.'),
   ('The faces', 'One face for each step of the walk. Tap a face to go there. Hold a face to mute that part, hold again to bring it back — that works on the seven parts, VOCALS and SAMPLE IT, not on STYLE or MIX. The strip is there while you build, not in SONG.')], None),
 ('style', 'gold', 'Style, tempo and key', 'The first step sets the mood.', [('housedark', 'HOUSE has a dark side: DARKER, next to Sgt. Groove')], [
   ('The four styles', 'Tap one to hear drums and soft chords, so you hear the mood right away.'),
   ('TAP', 'Tap it in time and the tempo follows. ‹ and › go one step at a time.'),
   ('KEY', 'The home note. Handy when you want to sing: pick what suits your voice.'),
   ('The six scales', 'MINOR is moody, MAJOR is happy, the others sit in between. The words on the buttons tell you how they feel.'),
   ('DARKER', 'Only in HOUSE, and only once you have picked it: the button waits in Sgt. Groove’s bubble. A late and hypnotic version, with its own cards and sounds. Once it is dark, the same button reads BRIGHTER.')], None),
 ('cards', 'bass', 'The cards', 'Every part works the same way.', [('drums', 'Drums'), ('chords', 'Chords: the chord names are on the card'), ('library', 'LIBRARY: every card, by type')], [
   ('A card', 'A pattern and a sound together. Tap to hear it.'),
   ('› TWEAK', 'Shows on the card you picked. Tap the card again to open its knobs.'),
   ('NEW CARDS', 'Four fresh ones. On a part you already picked, when later parts are picked too, you get three new ones that fit the band you have now — yours stays as the fourth.'),
   ('SOLO', 'Only this part.'),
   ('NONE', 'Leaves the part out. With chords it is CHORDS MUTE: you don’t hear them, but bass and hook still follow.'),
   ('LIBRARY', 'Every card there is, by type: beats by era, chords by how many, answers that reply to your hook. Tap one to hear it.'),
   ('MINE', 'The ones you made, and a page to write your own.'),
   ('BASS ⇅ RIDES', 'The bass moves with the chords, or STAYS on one note. The guitar’s button has one more stop: DOUBLES BASS.'),
   ('LOOP', 'With the hook: 4 bars, or 8 bars so it can breathe.')],
   'ANSWER is the part that replies to your hook: strings, brass, organ, a guitar lick.'),
 ('tweak', 'guitar', 'Tweak a part', 'The pages depend on the part: the sound, the notes, the effects.', [('tweak', 'MAIN: the sound'), ('pattern', 'PATTERN: what it plays'), ('lfo', 'The LFO, on the MIX page')], [
   ('MAIN', 'The knobs for the sound: FILTER makes it dull or bright, DECAY is how a note dies away, LENGTH is how long it lasts.'),
   ('PATTERN', 'What the part plays: more or fewer notes, repeats, endings.'),
   ('MIX', 'Grit, echo, chorus, space and other effects. Which ones you see depends on the part.'),
   ('Any knob', 'Tap it and the band says in one line what it does. Double-tap puts it back to how the card came.'),
   ('ANSWER COMES', 'On PATTERN, for the answer cards that reply to your hook: right away, a bar later, in turns of two bars, in the last bar, or after four bars.'),
   ('🎲 ANOTHER', 'Rolls the dice: a new take or a card like this one. Your sound and knobs stay.'),
   ('SOUND ▾', 'Another instrument, same notes.'),
   ('MUTATE', 'A knob on PATTERN — only on the five pitched parts: bass, chords, guitar, hook and answer. Turn it up for happy accidents.'),
   ('〜 LFO', 'Makes a part move by itself: WAH, GATE, PUMP, ECHO THROW and more. Pick one and set the amount.'),
   ('The picture', 'Shows the notes as they play. Tap it to write notes yourself.')], None),
 ('write', 'drums', 'Write your own', 'Tap ✏ WRITE on a tweak page, or MINE on a card page.', [('write', 'Bass, chords, guitar, hook and answer have keys'), ('drumwrite', 'Drums and percussion have pads')], [
   ('‹ and ›', 'Go to the place where you want a note.'),
   ('🔍', 'Look closer: one bar at a time, and that bar loops while you work on it.'),
   ('4 BARS', 'Make it shorter: the button cycles 4, 2, 1. Write one bar and let it repeat.'),
   ('The keys', 'Tap one to put that note there. FITS means it belongs to the chord, COLOUR adds some spice, RUBS can clash.'),
   ('● PLAY IN', 'Records what you play while the groove runs.'),
   ('SAME, VARY ALL, FILL, MIRROR', 'Quick helpers for drums. TOOLS has more.'),
   ('🎤 HUM IT', 'For bass and hook, on their PATTERN page. Hum four bars and it becomes notes.'),
   ('⭐ MY CARDS', 'What you made is kept here, for every groove.')], None),
 ('vocals', 'pink', 'Vocals', 'Up to four in one pattern — eight in a song, because pattern B has its own four. Lola the flamingo helps you.', [('booth', 'The booth: check, then sing'), ('vsound', 'Give your voice a sound'), ('vwhere', 'Choose where each vocal plays')], [
   ('🎙 SING', 'Headphones on, tap CHECK and stay quiet for a moment. Then the groove loops and every round is a new take. Keep the best one, or the best bars of each.'),
   ('NO HEADPHONES', 'Also possible. The band stays quiet then: four clicks and your start note, then you sing 2 bars while a bouncing ball shows the beat. With headphones the band plays along, and the mic hears only you.'),
   ('♪ MY RANGE', 'Finds your lowest and highest note.'),
   ('📂 FILE', 'Use a recording from your phone.'),
   ('💿 DIG A VOCAL', 'A free vocal from the internet, cut to fit. The singer stays in the credits.'),
   ('✎ EDIT', 'TAKE trims it, SOUND gives it a character, IN THE SONG puts it in its place.'),
   ('AUTO-TUNE', 'A slider from your own voice to full robot.'),
   ('📍 WHERE THEY PLAY', 'The place of each vocal in the song. With two vocals they can take turns.'),
   ('📦 SEND TO A SINGER', 'One zip with the music and the melody. What the singer sends back goes in with FILE.')], None),
 ('sample', 'chords', 'Sample it', 'Borrow a loop from somewhere else. Mambo the monkey digs it up.', [('crates', 'Pick a crate, then DIG'), ('loop', 'LOOP: make it fit'), ('flips', 'FLIPS: four new versions')], [
   ('💿 DIG', 'Finds a free old record in the crate you picked and cuts a loop. Needs internet.'),
   ('RADIO', 'Listen to a live station and GRAB the last half minute.'),
   ('RESAMPLE', 'A loop of your own groove.'),
   ('FILE and MY LOOPS', 'Something from your phone, or a loop you kept.'),
   ('REPLACES ▾', 'The part that keeps quiet while the loop plays. It can also play on top of everyone.'),
   ('LOOP', 'Pitch, tempo, how much of it plays, and cutting the lows, mids or highs.'),
   ('FLIPS', 'Four new versions of the same loop. Tap one twice to get inside it.'),
   ('⋯ and MOVE', 'Shift the loop when the beat doesn’t start in the right place. MOVE is only there while the dug record is still loaded — close the app and it is gone.')],
   'Sampling a radio song and putting it online usually needs permission from the makers. DIG uses free records; read the credits before you publish.'),
 ('mix', 'perc', 'Mix', 'The last step of the walk — FINISH waits here.', [('mix', 'One row per part')], [
   ('The slider', 'How loud a part is.'),
   ('SOLO and MUTE', 'Only this part, or without it. The VOCALS and SAMPLE rows have no SOLO.'),
   ('The name', 'Tap it for the filter, grit and echo of that part. On the VOCALS and SAMPLE rows the name does nothing.'),
   ('↺ RESET LEVELS', 'Everything back to how it came.')], None),
 ('patternb', 'answer', 'Pattern B', 'A second groove in the same song, for a verse that sounds different.', [('patb', 'Tap ＋B and choose how it starts'), ('patb2', 'B has the same part pages as A — STYLE stays the whole song’s')], [
   ('MY HOOK, CHANGED A BIT', 'Safe and quick: it sounds like family.'),
   ('A NEW HOOK', 'The same band, another tune.'),
   ('A COPY OF A', 'Start the same and change what you like.'),
   ('What is shared', 'Style, key, scale, tempo and swing. The rest can be different: drums, bass, chords, hook, vocals, loop.')], None),
 ('song', 'bass', 'The song', 'Tap SONG. Groove has already made one for you.', [('pack', 'PACK: the kind of song'), ('length', 'LENGTH: how long — it depends on the tempo'), ('song', 'ARRANGE: the tiles are the song'), ('tile', 'EDIT TILE: change one piece'), ('songmix', 'SONG MIX: who plays, tile by tile')], [
   ('PACK', 'A recipe for a song: its fills, builds and drops. ▶ lets you hear it. ALL PACKS shows the rest.'),
   ('LENGTH', 'From a radio edit to a long version for DJs. How many minutes that makes depends on the tempo — about 3 to 12 at club tempo. The strip shows the shape.'),
   ('ARRANGE', 'The tiles play in this order. Tap one to pick it, PLAY starts from there. Drag to move, hold to copy or remove.'),
   ('PATTERN A or B', 'Which groove this tile plays.'),
   ('↻ LOOP TILE', 'Keeps this piece going while you work on it.'),
   ('✎ EDIT TILE', 'LESS, MORE, BREAK and SURPRISE are quick changes. The other tabs go deeper: who plays, the sound, how it starts and ends.'),
   ('SONG MIX', 'IN and OUT choose who plays in this tile. The level sliders are the same ones as in GROOVE MIX.'),
   ('ROOM TO BREATHE', 'Keeps it to four parts at once, so the song never gets too full. Tap it to turn it off.')], None),
 ('master', 'guitar', 'Master and export', 'The final sound, and getting it out of the app.', [('master', 'MASTER: the whole song at once'), ('export', 'EXPORT, in the ☰ menu')], [
   ('WARM, LOUD, OPEN', 'Three ready-made sounds for the whole song. Start there. Four sliders for the rest, MORE SLIDERS shows all of them.'),
   ('HOW LOUD', 'STREAMING is right for most things, CLUB is louder, SOFT leaves more air.'),
   ('⬇ WHOLE SONG', 'A zip with the song as WAV, the notes as MIDI, and — when they can be made — a project for Ableton Live and Reaper, bass and guitar tabs and a lead sheet. The MP3 is not in the zip: after the export, its own button saves or shares it.'),
   ('YES, TO REMIX', 'Adds every part as its own file. The zip gets a lot bigger.'),
   ('🎧 MAKE A CLIP', '20 seconds of your song, from the build into the drop, to share.')], None),
 ('keep', 'gold', 'Keep it safe', 'Your music lives on your phone, not on a server.', [], [
   ('SAVE', 'Keeps the groove, its loop, its vocals and its song.'),
   ('MY GROOVES', 'Open, rename or delete what you saved.'),
   ('↶ BRING BACK THE LAST GROOVE', 'It only shows when a last groove is waiting. Groove always opens fresh; this brings back what you were doing.'),
   ('BACKUP', 'One zip with everything you made. Do this now and then, and before you switch phones. RESTORE reads it back.'),
   ('Install it', 'Android: open Groove in Chrome and tap INSTALL AS AN APP. iPhone: open it in Safari, tap Share, then Add to Home Screen. After that most of it works without internet; DIG, DIG A VOCAL and RADIO need it. This manual is a web page, so it is never stored in the app.')], None),
 ('help', 'pink', 'Something wrong?', 'Try these first.', [], [
   ('No sound', 'Turn up the media volume. Then ☰ › SETTINGS › RESET AUDIO. Your groove stays.'),
   ('Crackles or stutters', '☰ › SETTINGS › LIGHT is easier on older phones. Exports always come out in full quality.'),
   ('Taps feel late', 'Bluetooth headphones are always late. Use a cable when you sing or play in. RESPONSE in SETTINGS can also be set to FAST.'),
   ('My groove is gone', '☰ › ↶ BRING BACK THE LAST GROOVE.'),
   ('A fill you don’t like', '☰ › ✨ FLOURISHES switches the little runs on or off — for bass, guitar, hook and answer.'),
   ('Still wrong', '☰ › 🐞 REPORT: say what went wrong and tap COPY, then paste it in a message to whoever gave you the app.')], None),
]
e = lambda t: html.escape(t, quote=True)
def pics(P): return '' if not P else '<div class="shots">' + ''.join(f'<figure><img src="img/{n}.webp" width="540" height="1053" loading="lazy" alt="{e(c)}"><figcaption>{e(c)}</figcaption></figure>' for n, c in P) + '</div>'
def sec(i, col, t, lead, P, B, tip):
    return f'<section id="{i}" class="{col}{"" if P else " nopic"}"><h2>{e(t)}</h2><p class="lead">{e(lead)}</p>{pics(P)}<dl>' + ''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in B) + '</dl>' + (f'<p class="tip">{e(tip)}</p>' if tip else '') + '</section>'
CSS = '''@font-face{font-family:Shrikhand;src:url(shrikhand-latin-400-normal.woff2)}
@font-face{font-family:Barlow Condensed;font-weight:500;src:url(barlow-condensed-latin-500-normal.woff2)}
@font-face{font-family:Barlow Condensed;font-weight:700;src:url(barlow-condensed-latin-700-normal.woff2)}
:root{color-scheme:dark;--bg:#1b1118;--panel:#2a1d25;--line:#4a3a42;--ink:#f3e6d0;--dim:#c9b8a6;--gold:#e9b949;--c:var(--gold)}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:64px}
body{margin:0;background:var(--bg);color:var(--ink);font:500 19px/1.45 "Barlow Condensed","Arial Narrow",sans-serif;overflow-x:clip}
.bass{--c:#ee6a45}.drums{--c:#f0895b}.chords{--c:#ab9be3}.guitar{--c:#3fbcab}.perc{--c:#f2a516}.answer,.pink{--c:#ee8fae}.gold{--c:var(--gold)}
header,main,footer{max-width:1080px;margin:auto;padding-inline:18px}
h1,h2{font-family:Shrikhand,Georgia,serif;font-weight:400;line-height:1.05;margin:0}
h1{font-size:clamp(38px,10vw,60px);color:var(--gold)}h2{font-size:clamp(30px,7vw,42px);color:var(--c)}
.stripe{height:6px;background:linear-gradient(90deg,#ee6a45 0 20%,#f2a516 0 40%,#3fbcab 0 60%,#ab9be3 0 80%,#ee8fae 0)}
header{padding-block:22px 26px}header img{display:block;width:100%;height:auto;border-radius:12px;margin-bottom:22px}
header p{font-size:22px;max-width:34em;margin:12px 0 20px}
@media(min-width:800px){header{display:grid;grid-template-columns:1.1fr 1fr;gap:36px;align-items:center}header img{margin:0}}
.go{display:inline-block;background:var(--gold);color:#221508;font-weight:700;font-size:20px;letter-spacing:.06em;padding:12px 24px;border-radius:9px;text-decoration:none}
nav{position:sticky;top:0;z-index:2;background:var(--bg);border-block:1px solid var(--line);display:flex;gap:8px;overflow-x:auto;padding:8px 18px;scrollbar-width:none}
nav a{flex:none;color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:8px;padding:8px 13px;min-height:44px;display:grid;place-items:center;background:var(--panel)}
a:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
section{padding-block:44px;border-top:1px solid var(--line)}section:first-child{border:0}
.lead{font-size:22px;margin:8px 0 20px;max-width:34em}
.shots{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x proximity;margin:0 -18px 22px;padding:4px 18px 12px}
figure{margin:0;flex:0 0 min(74vw,290px);scroll-snap-align:center}figure img{display:block;width:100%;height:auto;border-radius:16px;border:1px solid var(--line)}
figcaption{color:var(--dim);font-size:17px;margin-top:8px}
dl{margin:0;display:grid;gap:0 36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}
dl div{padding:13px 0;border-top:1px solid var(--line)}dt{font-weight:700;color:var(--c);letter-spacing:.03em;font-size:20px}dd{margin:2px 0 0}
.tip{background:var(--panel);border-radius:10px;padding:14px 16px;margin:22px 0 0;max-width:44em}
footer{padding-block:34px 60px;color:var(--dim)}footer a{color:var(--gold)}'''
def page():
    nav = ''.join(f'<a href="#{s[0]}">{e(s[2])}</a>' for s in S)
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Groove manual</title>
<meta name="description" content="How to make a disco groove and turn it into a song with Groove, screen by screen, with pictures.">
<link rel="icon" href="../icons/icon-192.png"><style>
{CSS}
</style></head><body><div class="stripe"></div>
<header><img src="img/band.webp" width="648" height="476" alt="The band on stage: an owl on keys, an octopus on drums, a monkey on congas, a dog on bass, a fox on guitar, a flamingo singing and a swan on violin">
<div><h1>Groove manual</h1><p>Pick cards, build a groove, turn it into a song. Here is what every button does.</p><a class="go" href="../">OPEN GROOVE</a></div></header>
<nav aria-label="Chapters">{nav}</nav>
<main>
''' + '\n'.join(sec(*s) for s in S) + '''
</main><footer>Groove by Superrated. Free to use, change and share for noncommercial purposes. The buttons may move a little between versions. <a href="../">Open Groove</a></footer>
</body></html>
'''
if __name__ == '__main__':
    new = page()
    for s in S:
        for n, _ in s[4]:
            if not os.path.exists(os.path.join(ROOT, 'manual', 'img', n + '.webp')): sys.exit('manual: picture missing: ' + n)
    if '--check' in sys.argv: sys.exit(0 if open(OUT, encoding='utf8').read() == new else 'manual/index.html is out of date: python3 tools/manual.py')
    open(OUT, 'w', encoding='utf8').write(new); print('manual', round(len(new) / 1000), 'KB')
