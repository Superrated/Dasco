#!/usr/bin/env python3
"""Minimal SMF (format 1) reader for the app's own MIDI export.
Returns {track_name: [(tick_on, tick_off, pitch, vel)]}; PPQ=480, step=120 ticks."""
import struct

NAMES = {'bass': 'bass', 'chords': 'keys', 'guitar': 'chank',
         'hook': 'lead', 'strings': 'hstr', 'drums': 'drums', 'perc': 'perc'}

def _vlq(b, i):
    v = 0
    while True:
        x = b[i]; i += 1
        v = (v << 7) | (x & 0x7f)
        if not (x & 0x80):
            return v, i

def parse_midi(data):
    assert data[:4] == b'MThd'
    fmt, ntrk, ppq = struct.unpack('>HHH', data[8:14])
    i = 14
    tracks = {}
    for _ in range(ntrk):
        assert data[i:i+4] == b'MTrk'
        ln = struct.unpack('>I', data[i+4:i+8])[0]
        b = data[i+8:i+8+ln]
        i += 8 + ln
        tick = 0
        j = 0
        status = 0
        name = None
        ons = {}
        notes = []
        while j < len(b):
            dt, j = _vlq(b, j)
            tick += dt
            if b[j] & 0x80:
                status = b[j]; j += 1
            if status == 0xFF:
                typ = b[j]; j += 1
                ln2, j = _vlq(b, j)
                if typ == 0x03:
                    name = b[j:j+ln2].decode('utf-8', 'replace')
                j += ln2
            elif status in (0xF0, 0xF7):
                ln2, j = _vlq(b, j)
                j += ln2
            else:
                hi = status & 0xF0
                if hi in (0x90, 0x80):
                    pitch, vel = b[j], b[j+1]; j += 2
                    if hi == 0x90 and vel > 0:
                        ons.setdefault(pitch, []).append((tick, vel))
                    else:
                        st = ons.get(pitch)
                        if st:
                            t0, v0 = st.pop(0)
                            notes.append((t0, tick, pitch, v0))
                elif hi in (0xC0, 0xD0):
                    j += 1
                else:
                    j += 2
        if name:
            tracks[NAMES.get(name, name)] = notes
    return tracks, ppq
