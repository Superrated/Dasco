"""The built app on a local port, for the walks here (run `python3 build.py` first). Pictures go to $WALK_OUT or a temp folder."""
import asyncio, functools, http.server, os, socketserver, sys, tempfile, threading
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.environ.get('WALK_OUT') or tempfile.mkdtemp(prefix='ui-walk-')
SIZES = ((360, 702), (360, 640), (390, 844))  # Wim's phone first


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


sv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
sv.daemon_threads = True
threading.Thread(target=sv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{sv.server_address[1]}/'
