"""Local preview: the mockups at http://localhost:4173, or with "site" the finished site at http://localhost:4175"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class Handler(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        page = Path(self.directory) / "404.html"
        if code != 404 or not page.exists():
            return super().send_error(code, message, explain)
        body = page.read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


class Server(ThreadingHTTPServer):
    request_queue_size = 128  # the default of 5 drops requests on image-heavy pages


PORT, FOLDER = (4178, "critique-mock/site") if "critique" in sys.argv else (4175, "site") if "site" in sys.argv else (4173, "mockup")
Server(("127.0.0.1", PORT), partial(Handler, directory=str(Path(__file__).parent / FOLDER))).serve_forever()
