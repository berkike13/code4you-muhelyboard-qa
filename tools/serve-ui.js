'use strict';
// Csak a helyi UI-tesztekhez: nincs adatbázis és nincs valódi API.
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../frontend');
const PORT = Number(process.env.UI_PORT || 4173);
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8']
};
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, `http://localhost:${PORT}`).pathname;
  const entry = FILES[pathname];
  if (!entry || req.method !== 'GET') {
    res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'});
    res.end('Nincs ilyen tesztállomány.');
    return;
  }
  try {
    const body = await fs.readFile(path.join(ROOT, entry[0]));
    res.writeHead(200, {'Content-Type':entry[1], 'Cache-Control':'no-store'});
    res.end(body);
  } catch (error) {
    console.error(error);
    res.writeHead(500);
    res.end('Fájlelérési hiba.');
  }
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`MűhelyBoard UI-tesztszerver: http://127.0.0.1:${PORT}`);
});
