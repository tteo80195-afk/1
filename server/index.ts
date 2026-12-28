import { randomBytes } from 'node:crypto';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { SKILLS } from '../shared/bots.ts';
import { MAP_IDS, MAPS } from '../shared/maps/index.ts';
import type { AnimalId } from '../shared/animals.ts';
import type { Mode } from '../shared/world.ts';
import { Room, send, type Client } from './room.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = [join(here, 'client'), join(here, '../dist/client')].find((d) => existsSync(join(d, 'index.html'))) ?? join(here, '../dist/client');
const PORT = Number(process.env.PORT ?? 8080);
const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const rooms = new Map<string, Room>(), clients = new Map<string, Client>();
let nextId = 1;

const http = createServer((q, r) => {
  const path = normalize(decodeURIComponent((q.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  if (path === '/health') { r.setHeader('content-type', 'application/json'); return r.end(JSON.stringify({ ok: true, rooms: [...rooms.values()].map((x) => ({ state: x.state, mode: x.mode, humans: x.clients.length, stepMs: +x.stepMs.toFixed(2) })), clients: clients.size })); }
  let f = join(root, path === '/' ? 'index.html' : path);
  if (!f.startsWith(root) || !existsSync(f) || !statSync(f).isFile()) f = join(root, 'index.html');
  if (!existsSync(f)) { r.statusCode = 404; return r.end('Pirma paleiskite: npm run build'); }
  r.setHeader('content-type', MIME[extname(f)] ?? 'application/octet-stream');
  if (path.startsWith('/assets/')) r.setHeader('cache-control', 'public, max-age=31536000, immutable');
  createReadStream(f).pipe(r);
});
const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 4096 });

const make = (mode: Mode, map: string, diff: number, open: boolean) => { let r: Room; do r = new Room(mode, map, diff, open, (x) => rooms.delete(x.code)); while (rooms.has(r.code)); rooms.set(r.code, r); return r; };
const cleanName = (s: unknown) => (typeof s === 'string' ? s.replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14) : '') || 'Žvėris';

wss.on('connection', (ws) => {
  let c: Client | null = null; let count = 0; const rl = setInterval(() => (count = 0), 1000); let alive = true;
  const hb = setInterval(() => { if (!alive) return ws.terminate(); alive = false; ws.ping(); }, 10000); ws.on('pong', () => (alive = true));
  ws.on('message', (raw) => {
    if (++count > 120) return; let m: Record<string, unknown>;
    try { m = JSON.parse(String(raw)); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'hello') {
      if (c) return; const old = typeof m.token === 'string' ? clients.get(m.token) : undefined;
      if (old && !old.ws) { c = old; c.ws = ws; c.name = cleanName(m.name); send(c, { t: 'hi', id: c.id, token: c.token, maps: MAP_IDS, back: !!c.room }); if (c.room) c.room.back(c); return; }
      c = { ws, id: nextId++, token: randomBytes(12).toString('hex'), name: cleanName(m.name), room: null, team: 0, animal: null, skin: 0, ready: false, queue: [], ack: 0, credit: 0, lost: 0, rate: 0, alive: true, empty: 0, spect: -1 };
      clients.set(c.token, c); send(c, { t: 'hi', id: c.id, token: c.token, maps: MAP_IDS }); return;
    }
    if (!c) return; const r = c.room;
    switch (m.t) {
      case 'i': if (r?.state === 'play' && Array.isArray(m.i)) for (const a of m.i.slice(0, 4)) if (Array.isArray(a)) r.onInput(c, a as number[]); break;
      case 'ping': send(c, { t: 'pong', c: m.c }); break;
      case 'name': c.name = cleanName(m.name); r?.lobby(); break;
      case 'play': { // solo – iškart su botais, public – ieško atviro kambario
        if (r) r.leave(c); const mode: Mode = m.mode === 'quick' ? 'quick' : m.mode === 'range' ? 'range' : 'classic', diff = SKILLS[m.diff as number] ? (m.diff as number) : 1;
        const map = mode === 'range' ? (MAPS.range ? 'range' : 'coast') : typeof m.map === 'string' && MAP_IDS.includes(m.map) ? m.map : MAP_IDS[Math.floor(Math.random() * MAP_IDS.length)];
        if (m.public) { const f = [...rooms.values()].filter((x) => x.open && x.mode === mode && x.clients.length < 10 && (x.state === 'lobby' || x.w?.phase !== 'end')).sort((a, b) => b.clients.length - a.clients.length)[0]; if (f) { f.join(c); break; } }
        const room = make(mode, map, diff, !!m.public); if (m.public) room.startIn = 30; room.join(c);
        if (mode === 'range') { c.animal = (m.animal as AnimalId) ?? 'lion'; room.start(); } break;
      }
      case 'join': { const x = rooms.get(String(m.code ?? '').toUpperCase()); if (!x) return send(c, { t: 'err', m: 'noroom' }); if (r === x) return; if (r) r.leave(c); if (!x.join(c)) send(c, { t: 'err', m: 'full' }); break; }
      case 'pick': r?.pick(c, m.animal as AnimalId, Math.max(0, Math.min(3, Number(m.skin) || 0))); break;
      case 'team': r?.setTeam(c, m.team === 1 ? 1 : 0); break;
      case 'ready': r?.setReady(c, !!m.v); break;
      case 'cfg': r?.config(c, m as { map?: string; diff?: number; mode?: Mode }); break;
      case 'buy': { const p = r?.w?.get(c.id); if (p && typeof m.item === 'string') send(c, { t: 'bought', ok: r!.w!.buy(p, m.item), item: m.item }); break; }
      case 'sell': { const p = r?.w?.get(c.id); if (p) r!.w!.sell(p); break; }
      case 'mark': { const p = r?.w?.get(c.id); if (p && [m.x, m.y, m.z].every((v) => Number.isFinite(v))) for (const q of r!.clients) if (r!.w!.get(q.id)?.team === p.team) send(q, { t: 'mark', id: c.id, x: m.x, y: m.y, z: m.z }); break; }
      case 'chat': if (r && typeof m.m === 'string' && m.m.trim()) for (const q of r.clients) send(q, { t: 'chat', id: c.id, name: c.name, m: m.m.trim().slice(0, 120) }); break;
      case 'leave': r?.leave(c); send(c, { t: 'left' }); break;
    }
  });
  ws.on('close', () => { clearInterval(rl); clearInterval(hb); if (!c || c.ws !== ws) return; if (c.room) c.room.drop(c); c.ws = null; const k = c; setTimeout(() => { if (!k.ws) { k.room?.leave(k); clients.delete(k.token); } }, 61000).unref(); });
  ws.on('error', () => {});
});
http.listen(PORT, () => console.log(`Laukinis lizdas: http://localhost:${PORT}`));
