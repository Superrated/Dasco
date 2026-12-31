# Looking at the app the way Wim sees it

`python3 build.py` first, then from the repo root:

- `python3 tools/ui-walk/tabs.py` - the tweak pages: note picture height, cut knobs, chips and knobs per tab.
- `python3 tools/ui-walk/writers.py` - the writers: hidden keys, smallest button, row heights.
- `python3 tools/ui-walk/writer-check.py [part ...] [--tools]` - the writers, used: every button pressed once on a frozen groove; errors, a page too tall,
  and whether one UNDO gives the music back. A report, not a gate.
- `python3 tools/ui-walk/crawl.py` - every screen and sheet once: what is on it.

His phone shows the app at about **360x702**. The old short-phone CSS stops at `max-height: 700px`, two short of it, so
a screen that fits 640 and 844 can still be broken on his: always look at 702.
