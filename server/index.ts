import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { networkInterfaces } from 'node:os';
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
const MAX_CONN = 500, MAX_IP = 40; const ips = new Map<string, number>(); // iš vieno adreso (klasė, šeima) – iki 40 langų
const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096, perMessageDeflate: false });
wss.on('connection', (ws, q) => {
  ws.on('error', () => {}); // pirmiausia: net atmesta jungtis gali atsiųsti sugadintą kadrą
  const ip = q.socket.remoteAddress ?? '', had = ips.get(ip) ?? 0; if (wss.clients.size > MAX_CONN || had >= MAX_IP) return ws.close(1013, 'pilna'); ips.set(ip, had + 1);
  let c: Client | null = null, count = 0, alive = true; const rl = setInterval(() => (count = 0), 1000);
  const conn: Conn = { up: () => ws.readyState === 1 && ws.bufferedAmount < 1 << 20, send: (m) => ws.send(JSON.stringify(m)), kill: () => ws.terminate() };
  const hb = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 10000); ws.on('pong', () => (alive = true));
  const hi = setTimeout(() => { if (!c) ws.terminate(); }, 10000); // neprisistačiusius atjungia
  ws.on('message', (raw, bin) => {
    if (++count > 600) return ws.terminate(); if (count > 150 || bin) return; let m: Record<string, unknown>;
    try { m = JSON.parse(String(raw)); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') { c ??= hub.hello(conn, m); return; }
    if (c) try { hub.handle(c, m); } catch (e) { console.error('žinutė', m.t, e); }
  });
  ws.on('close', () => { clearInterval(rl); clearInterval(hb); clearTimeout(hi); const n = (ips.get(ip) ?? 1) - 1; if (n > 0) ips.set(ip, n); else ips.delete(ip); if (c) hub.close(c, conn); });
});
http.on('error', (e: NodeJS.ErrnoException) => { console.error(e.code === 'EADDRINUSE' ? `Prievadas ${PORT} užimtas. Paleiskite kitu: PORT=8090 npm start` : e); process.exit(1); });
wss.on('error', () => {}); // ta pati klaida ateina ir čia
http.listen(PORT, () => {
  const lan = Object.values(networkInterfaces()).flat().filter((a) => a && a.family === 'IPv4' && !a.internal).map((a) => `http://${a!.address}:${PORT}`);
  console.log(`Laukinis lizdas: http://localhost:${PORT}`); if (lan.length) console.log(`Draugui tame pačiame tinkle: ${lan.join('  arba  ')}`);
});
