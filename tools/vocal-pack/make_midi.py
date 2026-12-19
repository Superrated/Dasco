#!/usr/bin/env python3
"""The vocal test pack (docs/vocal-test-pack.md) as MIDI files for Synthesizer V Studio 2 Pro (or any singing synth
that imports MIDI): 120 BPM, A minor, 480 ticks a beat, one lyric event per note, each file exactly its bar length.
Run: python3 tools/vocal-pack/make_midi.py OUTDIR. Standard library only.
Lyrics: '-' continues the previous syllable on a new pitch (Synthesizer V's slur)."""
import os, struct, sys

PPQ, BPM = 480, 120
N = {'G3': 55, 'A2': 45, 'A3': 57, 'C4': 60, 'D4': 62, 'E4': 64, 'G4': 67, 'A4': 69}

# name: (bars, tracks); a track is a list of (beat, length in beats, note, lyric)
PACK = {
    'pad-ooh-a3': (4, [[(0, 16, 'A3', 'ooh')]]),
    'pad-ooh-e4': (4, [[(0, 16, 'E4', 'ooh')]]),
    'pad-aah-a3': (4, [[(0, 16, 'A3', 'ah')]]),
    'pad-aah-e4': (4, [[(0, 16, 'E4', 'ah')]]),
    'pad-mmm-a3': (4, [[(0, 16, 'A3', 'mm')]]),
    'pad-ooh-a2-male': (4, [[(0, 16, 'A2', 'ooh')]]),
    'choir-aah-swell': (2, [[(0, 8, 'A3', 'ah')], [(0, 8, 'E4', 'ah')], [(0, 8, 'A3', 'ah')], [(0, 8, 'E4', 'ah')]]),
    'call-ooh-1bar': (2, [[(0, 1, 'E4', 'ooh'), (1, 0.5, 'D4', 'ooh'), (1.5, 0.5, 'C4', 'ooh'), (2, 2, 'A3', 'ooh')]]),
    'call-ooh-2bar': (4, [[(0, 1, 'A3', 'ooh'), (1, 1, 'C4', 'ooh'), (2, 1, 'D4', 'ooh'), (3, 1, 'E4', 'ooh'),
                           (4, 2, 'D4', 'ooh'), (6, 2, 'C4', 'ooh')]]),
    'call-comeon': (2, [[(0, 0.5, 'E4', 'come'), (0.5, 0.5, 'E4', 'on'), (1, 0.5, 'D4', 'come'), (1.5, 0.5, 'E4', 'on'),
                         (2, 2, 'G4', 'yeah')]]),
    'call-allnight': (2, [[(0, 1, 'C4', 'all'), (1, 1, 'D4', 'night'), (2, 2, 'E4', 'long')]]),
    'verse-hum-8bar': (8, [[(0, 1, 'A3', 'ooh'), (1, 1, 'C4', 'ooh'), (2, 2, 'D4', 'ooh'),
                            (4, 1, 'E4', 'ooh'), (5, 1, 'D4', 'ooh'), (6, 2, 'C4', 'ooh'),
                            (12, 1, 'D4', 'ooh'), (13, 1, 'E4', 'ooh'), (14, 2, 'G4', 'ooh'),
                            (20, 1, 'E4', 'ooh'), (21, 1, 'D4', 'ooh'), (22, 1, 'C4', 'ooh'), (23, 1, 'D4', 'ooh'),
                            (24, 2, 'C4', 'ooh'), (26, 2, 'A3', 'ooh')]]),
    'answer-oohyeah': (2, [[(4, 1, 'G4', 'ooh'), (5, 1, 'E4', '-'), (6, 0.5, 'D4', 'yeah'), (6.5, 0.5, 'C4', '-'),
                            (7, 1, 'A3', '-')]]),
    'answer-aah-fall': (2, [[(4, 2, 'E4', 'ah'), (6, 2, 'C4', '-')]]),
    'adlib-hey': (2, [[(7, 0.5, 'E4', 'hey')]]),
    'adlib-yeah': (1, [[(0, 0.5, 'A3', 'yeah'), (0.5, 1.5, 'G3', '-')]]),
    'adlib-woo': (1, [[(0, 0.25, 'E4', 'woo'), (0.25, 1.25, 'A4', '-')]]),
    'stab-ha-8ths': (1, [[(0.5, 0.25, 'E4', 'ha'), (1.5, 0.25, 'E4', 'ha'), (2.5, 0.25, 'E4', 'ha'), (3.5, 0.25, 'E4', 'ha')]]),
    'stab-ooh-pushed': (1, [[(1.5, 0.5, 'C4', 'ooh'), (3.5, 0.5, 'E4', 'ooh')]]),
    'spoken-getdown': (1, [[(0, 0.5, 'A3', 'get'), (0.5, 1, 'A3', 'down')]]),
}


def vlq(n):
    out = [n & 0x7F]
    n >>= 7
    while n:
        out.insert(0, (n & 0x7F) | 0x80)
        n >>= 7
    return bytes(out)


def track(events, end):
    """events: (tick, order, bytes); end: the tick of the end-of-track (the exact file length)"""
    data, last = b'', 0
    for tick, _, ev in sorted(events, key=lambda e: (e[0], e[1])):
        data += vlq(tick - last) + ev
        last = tick
    data += vlq(end - last) + b'\xff\x2f\x00'
    return b'MTrk' + struct.pack('>I', len(data)) + data


def build(name, bars, tracks):
    end = bars * 4 * PPQ
    tempo = struct.pack('>I', 60_000_000 // BPM)[1:]
    head = [(0, 0, b'\xff\x03' + vlq(len(name)) + name.encode()), (0, 0, b'\xff\x51\x03' + tempo),
            (0, 0, b'\xff\x58\x04\x04\x02\x18\x08'), (0, 0, b'\xff\x59\x02\x00\x01')]  # 4/4, A minor
    chunks = [track(head, end)]
    for k, notes in enumerate(tracks):
        ev = [(0, 0, b'\xff\x03' + vlq(len(f'voice {k + 1}')) + f'voice {k + 1}'.encode())]
        for beat, ln, note, lyr in notes:
            on, off = round(beat * PPQ), round((beat + ln) * PPQ)
            ev.append((on, 1, b'\xff\x05' + vlq(len(lyr)) + lyr.encode()))
            ev.append((on, 2, bytes([0x90, N[note], 96])))
            ev.append((off, 0, bytes([0x80, N[note], 0])))
        chunks.append(track(ev, end))
    return b'MThd' + struct.pack('>IHHH', 6, 1, len(chunks), PPQ) + b''.join(chunks)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'vocal-pack-midi'
    os.makedirs(out, exist_ok=True)
    for name, (bars, tracks) in PACK.items():
        with open(os.path.join(out, name + '.mid'), 'wb') as f:
            f.write(build(name, bars, tracks))
    print(len(PACK), 'files in', out)
