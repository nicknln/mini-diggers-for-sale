"""Serves this folder on 127.0.0.1:4174 and saves rendered frames into frames/."""
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, HTTPServer
from pathlib import Path
HERE = Path(__file__).parent
class H(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def do_POST(self):
        m = re.fullmatch(r"/save/([a-z]+-\d\d\.png)", self.path)
        if not m: return self.send_error(404)
        (HERE / "frames" / m[1]).write_bytes(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(204); self.end_headers()
HTTPServer(("127.0.0.1", 4174), partial(H, directory=str(HERE))).serve_forever()
