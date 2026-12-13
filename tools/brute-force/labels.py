#!/usr/bin/env python3
"""Part C labels: Wim's TODAY v1.763 ratings (~/workspace/user/files/listening-tests.md,
'TODAY v1.763' raw section + action lines), side semantics from TN_SIDE in
48b-tonight.js (dasco-today tree). winner = side index he preferred (None = no
verdict / tie / both sides judged together). polluted = a known confound in his
own comments (brass patch shouting over both sides, isolation failure)."""

# id: (stars, winner_side, polluted, note)
LABELS = {
    'drums-disco':    (4, 0, False, 'CALIBRATED tighter'),
    'drums-boogie':   (3, 0, False, 'CALIBRATED more played; pattern busy'),
    'drums-house':    (5, 0, False, 'CALIBRATED all the way'),
    'curate-deals':   (3, 0, False, 'CURATION OFF way worse'),
    'quota-melody':   (4, 0, False, 'NO GUARANTEE bad, melody kept'),
    'levels-verse':   (2, 0, True,  'LEVELS ON liked better; brass patch horrible'),
    'levels-peak':    (3, None, True, 'horrible both ways (brass)'),
    'wgate-philly':   (2, 0, True,  'WORLD VOTES slight preference; lead patch horrible'),
    'appr-bass':      (3, 0, False, 'APPROACHES ON wins'),
    'bar8-ending':    (4, 0, False, 'DOUBLE APPROACH preferred'),
    'cf2-follow-off': (2, None, True, 'too much happening to hear it (isolation fail)'),
    'cf2-bass-ends':  (3, None, True, 'too much happening; perc sounds off'),
    'ff-live':        (5, 0, False, 'four-floor LIVE, world weights'),
    'ff-cosmic':      (4, 0, False, 'four-floor cosmic, world weights'),
    'fill-house':     (5, 0, False, 'tom fills win'),
    'fill-italo':     (4, 0, False, 'tom fills win'),
    'cabasa-shaker':  (1, None, False, 'no audible difference shaker vs cowbell (tie)'),
    'arp-italo':      (4, 0, False, 'NEW CELLS win'),
    'arp-munich':     (3, 1, False, 'leans OLD CLIMB (weak)'),
    't3-chic-funk':   (4, 1, False, 'NEW LINE wins, more human'),
    't3-italo':       (2, 0, False, 'OLD LINE wins, new too polite'),
    't3-bounce-dub':  (2, None, False, 'mixed'),
    't3-moog-house':  (3, None, False, 'mixed'),
}
RATED_IDS = list(LABELS.keys())
