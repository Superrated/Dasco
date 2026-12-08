"""DISCO GROOVE SCORE v2: competence (v1 checks, the floor) x excellence (what separates good from great).
Excellence features, each with its source:
  DOC  = 'Underground Disco Now' research doc, rules per part
  WIM  = Wim's own ratings of 126 basslines (kept vs dropped)
  REF  = Song Analyzer measurements of 23-26 reference songs (numbers kept in the app's code)
  LIT  = research: Witek 2014 (syncopation), Burgoyne/Honing (catchiness), Duncan & Orgs (house groove)"""
import json, glob, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from score import rhythm, sound, danceability, bell, grid, W as W1, GATES

ROLES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hook_roles.json')))
KICK = {35, 36}; CLAP = {38, 39, 40}; CH = {42, 44}; OH = {46}


def notes(info):
    ev = [e for e in info['ev'] if e[0] != 'vox']
    org, st = grid(ev, info['bpm'])
    out = []
    for e in ev:
        k = int(round((e[1] - org) / st))
        if 0 <= k < 128: out.append((e[0], k, e[2], e[3], e[4]))
    return out, st


def excellence(info):
    N, st = notes(info)
    X = {}
    P = lambda p: [n for n in N if n[0] == p]
    kick = {n[1] for n in N if n[0] == 'drums' and n[2] in KICK}
    clap = {n[1] for n in N if n[0] == 'drums' and n[2] in CLAP}
    # ---------- BASS ----------
    B = sorted(P('bass'), key=lambda n: n[1])
    if B:
        on = sorted({n[1] for n in B})
        # (REF ~6 a bar, WIM kept 13.4 per 2-bar line vs dropped 15.5)
        pit = [n[2] for n in B]
        iv = [abs(b - a) for a, b in zip(pit, pit[1:])]
        # (WIM, v1.123: "I love Italo bass, a classic sound") an octave-bouncing line (Italo, Hi-NRG) is busy and even by nature:
        # its note count and its same-length notes are the style, not a fault
        oc = sum(1 for i in iv if i == 12) / max(1, len(iv))
        italo = len(on) / 8 >= 7 and 0.25 <= oc <= 0.6  # pairs of 16ths low-low-high-high; an octave on every 16th (oc ~1) is still too busy
        X['_italo_bass'] = bool(italo)
        X['bass_notes'] = bell(len(on) / 8, 4.5, 16, 2) if italo else bell(len(on) / 8, 4.5, 7.5, 1.5)
        # (WIM kept 2.8 octave notes per line vs dropped 3.7; DOC: octaves only between kicks)
        # (WIM: octave and Moog lines in 8ths were kept, 16th octave runs dropped) only octave jumping faster than 8ths costs
        octs = sum(1 for i in iv if i == 12) / 8
        X['bass_octaves'] = bell(octs, 0, 8.5, 2)
        # (WIM kept 0.82 thirds per line vs dropped 0.38; DOC: one third per phrase for colour)
        thirds = sum(1 for i in iv if i in (3, 4, 15, 16)) / 4
        X['bass_colour'] = bell(thirds, 0.5, 6, 0.5)
        # (DOC: root on the kick) the bar's main pitch class on the kick
        ok = tot = 0
        for b in range(8):
            bn = [n for n in B if b * 16 <= n[1] < b * 16 + 16]
            if not bn: continue
            main = max({n[2] % 12 for n in bn}, key=lambda pc: sum(1 for n in bn if n[2] % 12 == pc))
            for n in bn:
                if n[1] in kick: tot += 1; ok += n[2] % 12 == main
        X['bass_root_on_kick'] = bell(ok / tot, 0.6, 1, 0.25) if tot else 0.7
        # (DOC: where the bass clashes with the clap, the bass gives way)
        X['bass_gives_way'] = bell(sum(1 for k in on if k in clap) / len(on), 0, 0.12, 0.15)
        # (DOC: mix short and long notes)
        L = np.array([n[3] for n in B])
        X['bass_short_long'] = bell(float(L.std() / (L.mean() + 1e-9)), 0.25, 3, 0.2)
        if italo: X['bass_short_long'] = max(X['bass_short_long'], 0.9)
        # (DOC: a 2-bar question and answer, repeated; change one or two notes) bar 1 vs bar 2 differ a little, bars 1-2 come back in 3-4
        # (DOC: a 2-bar question and answer, repeated; change one or two notes) the RHYTHM of bar 2 mostly repeats bar 1 and some notes
        # change (pitch measured from the note on the one), and bars 1-2 come back in bars 3-4. Identical bars cost a little, a bar with no relation a lot
        def bar(b):
            bn = [n for n in B if b * 16 <= n[1] < b * 16 + 16]
            if not bn: return {}
            ps = [n[2] for n in bn]
            one = [n[2] for n in bn if n[1] % 16 == 0]
            lo = one[0] if one else max(set(ps), key=ps.count)
            return {n[1] % 16: n[2] - lo for n in bn}
        j = lambda a, c: len(set(a) & set(c)) / max(1, len(set(a) | set(c)))
        b0, b1, b2, b3 = bar(0), bar(1), bar(2), bar(3)
        rs = j(b0, b1)
        com = set(b0) & set(b1)
        pc = sum(1 for k in com if b0[k] != b1[k]) / max(1, len(com))
        rep = (j(b0, b2) + j(b1, b3)) / 2
        if rs > 0.9 and pc < 0.1: q = 0.75
        elif rs >= 0.55 or (rep >= 0.7 and rs >= 0.3): q = 1.0 if (rs < 0.95 or 0.05 < pc <= 0.6) else 0.8
        else: q = 0.3 + 0.5 * rep
        X['_bass_rhythm_repeat'] = round(rs, 2); X['_bass_notes_changed'] = round(pc, 2)
        X['bass_question_answer'] = q * bell(rep, 0.5, 1, 0.3)
    else:
        for k in ['bass_notes', 'bass_octaves', 'bass_colour', 'bass_root_on_kick', 'bass_gives_way', 'bass_short_long', 'bass_question_answer']: X[k] = 0.3
    # ---------- DRUMS ----------
    ch = len({n[1] for n in N if n[0] == 'drums' and n[2] in CH}) / 8
    oh = len({n[1] for n in N if n[0] == 'drums' and n[2] in OH}) / 8
    # (REF 3.5 closed + 2.7 open hats a bar; DOC open hat on the off-beat drives the tune)
    X['hats'] = bell(ch, 2, 8, 1.5) * bell(oh, 1.5, 4.2, 1)
    # (DOC: mark the end of 4- and 8-bar phrases: open hat, tom fill, turnaround)
    D = lambda b: {(n[1] % 16, n[2]) for n in N if n[0] in ('drums', 'perc') and b * 16 <= n[1] < b * 16 + 16}
    mark = [1 - len(D(b) & D(0)) / max(1, len(D(b) | D(0))) for b in (3, 7)]
    X['phrase_marks'] = bell(max(mark), 0.08, 0.6, 0.06)
    # ---------- CHORDS ----------
    K = P('keys')
    if K:
        kon = sorted({n[1] for n in K})
        # (DOC: comp on off-beat 16ths, avoid beats 1 and 4; leave the root to the bass)
        X['chords_offbeat'] = bell(sum(1 for k in kon if k % 4 != 0) / len(kon), 0.55, 1, 0.25)
        X['chords_leave_root'] = bell(sum(1 for n in K if n[2] >= 48) / len(K), 0.85, 1, 0.15)
        # (DOC: voice-lead every change, the top line moves smoothly)
        tops = [max(n[2] for n in K if n[1] == k) for k in kon]
        mv = [abs(b - a) for a, b in zip(tops, tops[1:]) if b != a]
        X['chords_voice_leading'] = bell(float(np.mean(mv)) if mv else 0, 0, 3.5, 2)
        # (DOC: stabs avoid the bass notes: call and response)
        bon = {n[1] for n in B}
        X['chords_vs_bass'] = bell(sum(1 for k in kon if k in bon) / len(kon), 0, 0.5, 0.5)
    else:
        for k in ['chords_offbeat', 'chords_leave_root', 'chords_voice_leading', 'chords_vs_bass']: X[k] = 0.5
    # ---------- HOOK ----------
    H = sorted(P('lead'), key=lambda n: n[1])
    if H:
        hon = sorted({n[1] for n in H})
        # the hook's role decides what is normal: arpeggios, chops and piano riffs are busy by nature (DOC: arps and sequences repeat all track long)
        role = info.get('leadRole') or ROLES.get(info.get('cards', {}).get('lead', '').split(' / ')[0], '')
        busy_ok = role in ('ARP', 'CHOP', 'PIANO')
        # (WIM, v1.119: "I like arps and piano, they should be busy") arps and piano parts span chords: a wide range,
        # jumps between chord tones, and hits shared with the bass are their nature, not a fault
        wide = role in ('ARP', 'PIANO')
        # (REF ~6 notes per 2 bars; DOC short, repeating, leaves room) a LINE is a few long notes, a STAB a run of hits
        lo = 1 if role == 'LINE' else 2
        hi = 16 if busy_ok else 8 if role == 'STAB' else 5
        X['hook_notes'] = bell(len(hon) / 8, lo, hi, 1.2)
        # (REF the hooks leave ~40% of the beats empty) stabs may hit on a steady grid, so they need less air
        beats = {k // 4 for k in hon}
        X['hook_space'] = 1.0 if busy_ok else bell(1 - len(beats) / 32, 0.15 if role == 'STAB' else 0.3, 0.8, 0.15)
        # (LIT Burgoyne: range neither too big nor too small) measured on the top line: a chord's lower notes are not the melody
        top = {}
        for n in H: top[n[1]] = max(top.get(n[1], -1), n[2])
        T = sorted(top.items())
        rg = []
        for u in range(4):
            un = [m for k, m in T if u * 32 <= k < u * 32 + 32]
            if un: rg.append(max(un) - min(un))
        pr = float(np.median(rg))  # per 2-bar phrase: a hook that follows the chords moves, its phrase stays compact
        X['hook_range'] = bell(pr, 3, 26, 6) if wide else bell(pr, 3, 14, 4)
        # (LIT Burgoyne: conventional small melodic steps) for arps and piano a chord-tone leap (up to a 5th, an octave, two octaves) is a step
        hp = [m for _, m in T]
        iv = [abs(b - a) for a, b in zip(hp, hp[1:])]
        stp = (lambda i: i <= 7 or i in (12, 24)) if wide else (lambda i: i <= 5 or i == 12)
        X['hook_steps'] = bell(sum(1 for i in iv if stp(i)) / max(1, len(iv)), 0.75, 1, 0.15) if iv else 0.6
        # (DOC + LIT: a motif repeated, changing one or two notes) compare each 2-bar unit with the first
        def U(u, L):
            un = [n for n in H if u * L <= n[1] < u * L + L]
            ps = [n[2] for n in un]
            ref = max(set(ps), key=ps.count) if ps else 0
            return {(n[1] % L, n[2] - ref) for n in un}
        j = lambda a, b: len(a & b) / max(1, len(a | b))
        s2 = float(np.mean([j(U(u, 32), U(0, 32)) for u in (1, 2, 3)]))
        s4 = j(U(1, 64), U(0, 64))
        s = max(s2, s4)  # a 2-bar or a 4-bar motif, whichever the hook is
        X['hook_repeat_vary'] = bell(s, 0.55, 0.95, 0.15)
        # (DOC + LIT call and response: the hook plays in the gaps of the bass)
        X['hook_in_gaps'] = bell(sum(1 for k in hon if k not in {n[1] for n in B}) / len(hon), 0.3 if wide else 0.55, 1, 0.2)
    else:
        for k in ['hook_notes', 'hook_space', 'hook_range', 'hook_steps', 'hook_repeat_vary', 'hook_in_gaps']: X[k] = 0.4
    # ---------- THE BAND ----------
    # (DOC: no copy-paste loops: small changes keep it alive) the pitched parts vary a little across the 8 bars
    PB = lambda b: {(n[0], n[1] % 16, n[2]) for n in N if n[0] in ('bass', 'keys', 'chank', 'lead') and b * 16 <= n[1] < b * 16 + 16}
    vr = float(np.mean([1 - len(PB(b) & PB(b - 4)) / max(1, len(PB(b) | PB(b - 4))) for b in range(4, 8)]))  # each bar against the bar 4 earlier (same chord)
    X['alive_not_copypaste'] = bell(vr, 0.05, 0.4, 0.05)
    return X


GROUPS = {'bass': ['bass_notes', 'bass_octaves', 'bass_colour', 'bass_root_on_kick', 'bass_gives_way', 'bass_short_long', 'bass_question_answer'],
          'drums': ['hats', 'phrase_marks'],
          'chords': ['chords_offbeat', 'chords_leave_root', 'chords_voice_leading', 'chords_vs_bass'],
          'hook': ['hook_notes', 'hook_space', 'hook_range', 'hook_steps', 'hook_repeat_vary', 'hook_in_gaps'],
          'band': ['alive_not_copypaste']}
GW = {'bass': 1.4, 'drums': 0.8, 'chords': 1.0, 'hook': 1.4, 'band': 0.6}


def gmean(vals, w=None):
    w = w or [1] * len(vals)
    return float(np.exp(sum(wi * np.log(max(1e-3, v)) for v, wi in zip(vals, w)) / sum(w)))


def combine(comp_parts, X):
    """final = competence gates x (competence ^ 0.35 x excellence ^ 0.65), then stretched so a merely correct groove lands mid-scale"""
    comp = gmean([comp_parts[k] for k in W1 if k in comp_parts], [W1[k] for k in W1 if k in comp_parts])
    for k in GATES:
        if k in comp_parts: comp *= comp_parts[k] ** 0.5
    G = {g: gmean([X[k] for k in ks]) for g, ks in GROUPS.items()}  # keys starting with _ are info only
    exc = gmean(list(G.values()), [GW[g] for g in G])
    raw = comp ** 0.35 * exc ** 0.65
    return raw, comp, exc, G


# the scale, fixed by anchors: broken grooves 0-0.3 raw, correct-but-bland 0.24-0.29 raw, grooves written by the research rules 0.79-0.99 raw
CAL = [(0, 0), (0.28, 0.35), (0.85, 0.9), (1, 1)]
def scale(raw):
    return float(np.interp(raw, [a for a, _ in CAL], [b for _, b in CAL]))


if __name__ == '__main__':
    out = []
    for fd in sorted(glob.glob(sys.argv[1])):
        fd = fd.rstrip('/')
        info = json.load(open(fd + '/info.json'))
        C = rhythm(info); C.update(sound(fd))
        dz = danceability(fd); C['dance'] = bell(dz, 1.4, 9, 0.5)
        X = excellence(info)
        raw, comp, exc, G = combine(C, X)
        out.append({'groove': os.path.basename(fd), 'pack': info['pack'], 'score': round(scale(raw), 2), 'raw': round(raw, 3), 'comp': round(comp, 3), 'exc': round(exc, 3), 'groups': {k: round(v, 2) for k, v in G.items()},
                    'exc_parts': {k: round(v, 2) for k, v in X.items()}, 'comp_parts': {k: round(v, 2) for k, v in C.items()}, 'cards': info['cards']})
    json.dump(out, open(os.path.join(os.path.dirname(fd), 'scores2.json'), 'w'), indent=1)
    for o in sorted(out, key=lambda o: -o['raw']):
        print(f"{o['score']:.2f} raw {o['raw']:.2f} comp {o['comp']:.2f} exc {o['exc']:.2f} {o['groove']:20} " + ' '.join(f"{k} {v:.2f}" for k, v in o['groups'].items()))
