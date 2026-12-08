import random
from anchors import bpm, st

def ev_at(part, steps, pitch, bars=8):
    return [[part, (b * 16 + s) * st, pitch(b, s), 0.1, 0.8] for b in range(bars) for s in steps]
def cases():
    random.seed(3)
    A = 9
    from anchors import great_philly as textbook
    cases = {}
    cases['TEXTBOOK DISCO (hand written)'] = textbook()
    tb = textbook()
    cases['broken: random note times'] = [[e[0], random.random() * 16, e[2], e[3], e[4]] for e in tb]
    cases['broken: everything on every 16th'] = [[p, k * st, 69 if p != 'drums' else d, .1, .8] for k in range(128) for p, d in [('drums', 36), ('drums', 42), ('bass', 0), ('keys', 0), ('chank', 0), ('lead', 0)]]
    cases['broken: no kick, no hats'] = [e for e in tb if not (e[0] == 'drums' and e[2] in (36, 42, 46))]
    cases['broken: notes out of key'] = [[e[0], e[1], e[2] + (random.choice([1, 6]) if e[0] != 'drums' else 0), e[3], e[4]] for e in tb]
    cases['broken: band only on the beat'] = [e for e in tb if e[0] == 'drums'] + ev_at('bass', [0, 4, 8, 12], lambda b, s: 33) + ev_at('keys', [0, 4, 8, 12], lambda b, s: 69) + ev_at('lead', [0, 8], lambda b, s: 76)
    cases['broken: every bar different'] = [e for e in tb if e[0] == 'drums'] + [[p, (b * 16 + random.randrange(16)) * st, 69, .1, .8] for b in range(8) for p in ['bass', 'keys', 'chank', 'lead'] for _ in range(4)]
    cases.pop('TEXTBOOK DISCO (hand written)', None)
    return cases
