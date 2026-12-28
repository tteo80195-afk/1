import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Hub } from '../shared/hub.ts';
import type { Client, Conn } from '../shared/room.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = [join(here, 'client'), join(here, '../dist/client')].find((d) => existsSync(join(d, 'index.html'))) ?? join(here, '../dist/client');
const PORT = Number(process.env.PORT ?? 8080);
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const hub = new Hub(() => randomBytes(12).toString('hex'));

const http = createServer((q, r) => {
  let path = '/'; try { path = normalize(decodeURIComponent((q.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, ''); } catch { r.statusCode = 400; return r.end(); }
  if (path === '/health') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify({ ok: true, rooms: [...hub.rooms.values()].map((x) => ({ state: x.state, mode: x.mode, humans: x.clients.length, stepMs: +x.stepMs.toFixed(2) })), clients: hub.clients.size })); }
  let f = join(root, path === '/' ? 'index.html' : path);
  if (!f.startsWith(root) || !existsSync(f) || !statSync(f).isFile()) f = join(root, 'index.html');
  if (!existsSync(f)) { r.statusCode = 404; return r.end('Pirma paleiskite: npm run build'); }
  r.setHeader('content-type', MIME[extname(f)] ?? 'application/octet-stream');
  if (path.startsWith('/assets/')) r.setHeader('cache-control', 'public, max-age=31536000, immutable');
  createReadStream(f).pipe(r);
});
const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096, perMessageDeflate: false });
wss.on('connection', (ws) => {
  let c: Client | null = null, count = 0, alive = true; const rl = setInterval(() => (count = 0), 1000);
  const conn: Conn = { up: () => ws.readyState === 1 && ws.bufferedAmount < 1 << 20, send: (m) => ws.send(JSON.stringify(m)) };
  const hb = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 10000); ws.on('pong', () => (alive = true));
  ws.on('message', (raw) => {
    if (++count > 150) return; let m: Record<string, unknown>;
    try { m = JSON.parse(String(raw)); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') { c ??= hub.hello(conn, m); return; }
    if (c) try { hub.handle(c, m); } catch (e) { console.error('žinutė', m.t, e); }
  });
  ws.on('close', () => { clearInterval(rl); clearInterval(hb); if (c) hub.close(c, conn); });
  ws.on('error', () => {});
});
http.listen(PORT, () => console.log(`Laukinis lizdas: http://localhost:${PORT}`));
