// Local dev server with auto-refresh. Run:  node dev-server.mjs
// JS/HTML changes reload the page, CSS changes are swapped in without a reload.
// Only for local use; not needed on Vercel.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const CLIENT = `<script>
(() => {
  const es = new EventSource('/__reload');
  es.addEventListener('css', () => {
    for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
      const url = new URL(link.href);
      url.searchParams.set('t', Date.now());
      link.href = url.href;
    }
  });
  es.addEventListener('reload', () => location.reload());
})();
</script>`;

const clients = new Set();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write(': connected\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  let file = path.join(ROOT, decodeURIComponent(url.pathname));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');

  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); return; }
    const ext = path.extname(file);
    let body = data;
    if (ext === '.html') body = data.toString().replace('</body>', `${CLIENT}\n</body>`);
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  });
});

let timer = null;
let pending = new Set();
fs.watch(ROOT, { recursive: true }, (_event, name) => {
  if (!name || name.startsWith('.') || name.includes(`${path.sep}.`) || name.startsWith('tests')) return;
  pending.add(path.extname(name));
  clearTimeout(timer);
  timer = setTimeout(() => {
    const onlyCss = [...pending].every((ext) => ext === '.css');
    pending = new Set();
    const event = onlyCss ? 'css' : 'reload';
    for (const res of clients) res.write(`event: ${event}\ndata: ${Date.now()}\n\n`);
    console.log(`${new Date().toLocaleTimeString()}  ${name} changed → ${event}`);
  }, 80);
});

server.listen(PORT, () => console.log(`Dev server with auto-refresh: http://localhost:${PORT}`));
