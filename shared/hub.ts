import type { AnimalId } from './animals.ts';
import { SKILLS } from './bots.ts';
import { MAP_IDS, MAPS } from './maps/index.ts';
import { Room, send, type Client, type Conn, type RoomOpts } from './room.ts';
import type { Mode } from './world.ts';

export const cleanName = (s: unknown) => (typeof s === 'string' ? s.replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 14) : '') || 'Žvėris';

/** Kambariai ir žinučių tvarkymas. Tas pats kodas veikia ir Node serveryje, ir naršyklėje, kai žaidžiama be serverio. */
export class Hub {
  rooms = new Map<string, Room>(); clients = new Map<string, Client>(); private nextId = 1;
  constructor(private token: () => string, private local = false) {}
  make(mode: Mode, map: string, diff: number, open: boolean, o: RoomOpts = {}) {
    let r: Room; do r = new Room(mode, map, diff, open, (x) => this.rooms.delete(x.code), { ...o, local: this.local }); while (this.rooms.has(r.code));
    this.rooms.set(r.code, r); return r;
  }
  hello(ws: Conn, m: Record<string, unknown>): Client {
    const old = typeof m.token === 'string' ? this.clients.get(m.token) : undefined;
    if (old && !old.ws) { old.ws = ws; old.name = cleanName(m.name); send(old, { t: 'hi', id: old.id, token: old.token, maps: MAP_IDS, back: !!old.room }); if (old.room) old.room.back(old); return old; }
    const c: Client = { ws, id: this.nextId++, token: this.token(), name: cleanName(m.name), room: null, team: 0, animal: null, skin: 0, ready: false, queue: [], ack: 0, credit: 0, lost: 0, rate: 0, alive: true, empty: 0, spect: -1 };
    this.clients.set(c.token, c); send(c, { t: 'hi', id: c.id, token: c.token, maps: MAP_IDS }); return c;
  }
  close(c: Client, ws: Conn, wait = 61000) {
    if (c.ws !== ws) return; if (c.room) c.room.drop(c); c.ws = null;
    const t = setTimeout(() => { if (!c.ws) { c.room?.leave(c); this.clients.delete(c.token); } }, wait) as unknown as { unref?(): void }; t.unref?.();
  }
  handle(c: Client, m: Record<string, unknown>) {
    const r = c.room, me = () => r?.w?.get(c.id);
    switch (m.t) {
      case 'i': if (r?.state === 'play' && Array.isArray(m.i)) for (const a of m.i.slice(0, 4)) if (Array.isArray(a)) r.onInput(c, a as number[]); break;
      case 'ping': send(c, { t: 'pong', c: m.c }); break;
      case 'name': c.name = cleanName(m.name); r?.lobby(); break;
      case 'play': { // public – ieško atviro kambario; go – iškart pradeda be laukiamojo
        if (r) r.leave(c); const mode: Mode = m.mode === 'quick' ? 'quick' : m.mode === 'range' ? 'range' : 'classic', diff = SKILLS[m.diff as number] ? (m.diff as number) : 1;
        const map = mode === 'range' ? 'range' : m.map === 'pamoka' && this.local ? 'pamoka' : typeof m.map === 'string' && MAP_IDS.includes(m.map) ? m.map : MAP_IDS[Math.floor(Math.random() * MAP_IDS.length)];
        if (m.public) { const f = [...this.rooms.values()].filter((x) => x.open && x.mode === mode && x.clients.length < 10 && (x.state === 'lobby' || x.w?.phase !== 'end')).sort((a, b) => b.clients.length - a.clients.length)[0]; if (f) { f.join(c); break; } }
        const o: RoomOpts = {}; if (this.local) for (const k of ['seed', 'bots', 'buyTime'] as const) if (Number.isFinite(m[k])) o[k] = m[k] as number;
        const room = this.make(mode, map, diff, !!m.public, o); if (m.public) room.startIn = 30;
        if (map === 'pamoka') { m.animal = 'lion'; m.go = true; o.buyTime = 0; } const fast = mode === 'range' || !!m.go; if (fast) { if (MAPS[map] && typeof m.animal === 'string') c.animal = m.animal as AnimalId; c.skin = Math.max(0, Math.min(3, Number(m.skin) || 0)); }
        room.join(c, fast); if (fast) room.start(); break;
      }
      case 'join': { const x = this.rooms.get(String(m.code ?? '').toUpperCase()); if (!x) return send(c, { t: 'err', m: 'noroom' }); if (r === x) return; if (r) r.leave(c); if (!x.join(c)) send(c, { t: 'err', m: 'full' }); break; }
      case 'pick': r?.pick(c, m.animal as AnimalId, Math.max(0, Math.min(3, Number(m.skin) || 0))); break;
      case 'team': r?.setTeam(c, m.team === 1 ? 1 : 0); break;
      case 'ready': r?.setReady(c, !!m.v); break;
      case 'cfg': r?.config(c, m as { map?: string; diff?: number; mode?: Mode }); break;
      case 'buy': { const p = me(); if (p && typeof m.item === 'string') r!.w!.buy(p, m.item); break; }
      case 'sell': { const p = me(); if (p && typeof m.item === 'string') r!.w!.sell(p, m.item); break; }
      case 'auto': { const p = me(); if (p) r!.w!.autoBuy(p); break; }
      case 'gift': { const p = me(), q = r?.w?.get(Number(m.to)); if (p && q && typeof m.item === 'string') r!.w!.gift(p, q, m.item); break; }
      case 'pause': if (this.local && r) r.paused = !!m.v; break;
      case 'mark': { const p = me(); if (p && [m.x, m.y, m.z].every((v) => Number.isFinite(v))) for (const q of r!.clients) if (r!.w!.get(q.id)?.team === p.team) send(q, { t: 'mark', id: c.id, x: m.x, y: m.y, z: m.z }); break; }
      case 'chat': if (r && typeof m.m === 'string' && m.m.trim()) for (const q of r.clients) send(q, { t: 'chat', id: c.id, name: c.name, m: m.m.trim().slice(0, 120) }); break;
      case 'leave': r?.leave(c); send(c, { t: 'left' }); break;
    }
  }
}
