#!/usr/bin/env python3
"""두 출처 로컬 서버: site=127.0.0.1:8081, shop=127.0.0.1:8082. 둘 다 CORS `*`. 인자 없음."""
import functools
import http.server
import pathlib
import threading

ROOT = pathlib.Path(__file__).resolve().parent.parent


class CorsHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.end_headers()


def serve(folder, port):
    handler = functools.partial(CorsHandler, directory=str(ROOT / folder))
    http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()


if __name__ == "__main__":
    threading.Thread(target=serve, args=("shop", 8082), daemon=True).start()
    print("site http://127.0.0.1:8081  shop http://127.0.0.1:8082  (Ctrl+C 로 끝)", flush=True)
    try:
        serve("site", 8081)
    except KeyboardInterrupt:
        pass
