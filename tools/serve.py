#!/usr/bin/env python3
"""Servidor local de vista previa:  python3 tools/serve.py [puerto]

Igual que `python3 -m http.server`, pero responde a peticiones parciales (cabecera Range).
Safari las exige para reproducir video; sin ellas el video de fondo no arranca en local.
En el servidor real (Apache/cPanel) esto ya funciona sin hacer nada.
"""
import functools
import http.server
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    _range_left = None

    def send_head(self):
        self._range_left = None
        rng = self.headers.get('Range', '').strip()
        path = self.translate_path(self.path)
        m = re.match(r'bytes=(\d*)-(\d*)$', rng)
        if not m or not os.path.isfile(path) or m.groups() == ('', ''):
            return super().send_head()
        size = os.path.getsize(path)
        first, last = m.groups()
        if first == '':                       # "bytes=-N": los últimos N bytes
            start, end = max(0, size - int(last)), size - 1
        else:
            start = int(first)
            end = min(int(last), size - 1) if last else size - 1
        if start >= size or start > end:
            self.send_error(416, 'Requested Range Not Satisfiable')
            return None
        f = open(path, 'rb')
        f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        self._range_left = end - start + 1
        return f

    def copyfile(self, source, outputfile):
        left = self._range_left
        if left is None:
            return super().copyfile(source, outputfile)
        while left > 0:
            chunk = source.read(min(64 * 1024, left))
            if not chunk:
                break
            outputfile.write(chunk)
            left -= len(chunk)

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-cache')   # en local, siempre la versión más reciente
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5050
    handler = functools.partial(Handler, directory=ROOT)
    with http.server.ThreadingHTTPServer(('127.0.0.1', port), handler) as httpd:
        print(f'Vista previa en http://localhost:{port}')
        httpd.serve_forever()
