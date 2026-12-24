import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = 4173;
const allowed = /^(?:index\.html|manifest\.json|[a-z0-9-]+\.(?:png|webp|ico))$/i;
const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const csp = "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.gstatic.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; worker-src 'none'; frame-src 'none'; form-action 'self'; base-uri 'none'; object-src 'none'";

http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', csp);
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); return res.end(); }
  let url;
  try { url = new URL(req.url, 'http://127.0.0.1:' + port); } catch { res.writeHead(400); return res.end(); }
  // The actual application signs in automatically if a valid group code is supplied.
  // Never serve that mode from this test server, even for an invented group.
  if (url.searchParams.getAll('groep').some(x => /^[a-f0-9]{32,64}$/.test(x))) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Testomgeving: groepscodes en live Firebase zijn geblokkeerd.');
  }
  const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if (!allowed.test(name)) { res.writeHead(404); return res.end(); }
  try {
    const data = await fs.readFile(path.join(root, name));
    res.writeHead(200, { 'Content-Type': types[path.extname(name)] || 'application/octet-stream' });
    return res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404); return res.end(); }
}).listen(port, '127.0.0.1', () => console.log('PadelMaten testserver: http://127.0.0.1:' + port));
