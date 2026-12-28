import { Hub } from '../../shared/hub.ts';
import type { Client, Conn } from '../../shared/room.ts';
import { PROTO } from '../../shared/protocol.ts';
import { settings } from './settings.ts';
type Msg = Record<string, unknown> & { t: string };
/** Naršyklė gali uždrausti saugyklą – tada žaidžiama be sugrįžimo į mačą. */
const ses = { get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { sessionStorage.setItem(k, v); return true; } catch { return false; } } };
const q = new URLSearchParams(location.search);
/** ?delsa=100&trukdziai=20&nuostoliai=2 – dirbtinis blogas ryšys: delsa pirmyn ir atgal (ms), svyravimas (ms), prarastų paketų dalis (%). */
const LAG = Number(q.get('delsa') ?? 0) / 2, JIT = Number(q.get('trukdziai') ?? 0), LOSS = Number(q.get('nuostoliai') ?? 0) / 100, BAD = LAG + JIT + LOSS > 0;
/** Ryšys su serveriu arba vietinis žaidimas: tada tas pats kambarių kodas sukasi šioje naršyklėje. */
export class Net {
  hub: Hub | null = null; private lc: Client | null = null; private conn: Conn | null = null;
  get local() { return !!this.hub; }
  /** Pradeda vietinį žaidimą be serverio. */
  goLocal() { if (this.hub) return; let n = 0; this.hub = new Hub(() => 'vietinis' + n++, true); const conn: Conn = this.conn = { up: () => this.conn === conn, send: (m) => { const x = m as Msg; if (x.t === 'hi') return; this.on(x.t === 's' ? x : (JSON.parse(JSON.stringify(x)) as Msg)); } }; this.lc = this.hub.hello(conn, { name: settings.name }); this.rtt = 0; }
  goRemote() { if (!this.hub) return; const h = this.hub; this.conn = null; this.hub = null; this.lc = null; for (const r of [...h.rooms.values()]) r.close(); }
  /** Vietinis kambarys (tik žaidžiant be serverio). */
  get room() { return this.lc?.room ?? null; }
  ws: WebSocket | null = null; on: (m: Msg) => void = () => {}; onState: (up: boolean) => void = () => {}; up = false; id = 0; rtt = 0; bytes = 0; pings = new Map<number, number>(); private tries = 0; private pt = 0;
  connect() {
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`); this.ws = ws;
    ws.onopen = () => { this.up = true; this.tries = 0; this.raw({ t: 'hello', name: settings.name, token: ses.get('ll-token') ?? '', again: this.id > 0 }); this.onState(true); clearInterval(this.pt); this.pt = window.setInterval(() => this.send({ t: 'ping', c: performance.now(), r: this.rtt || undefined }), 1000); };
    let lastAt = 0; ws.onmessage = (e) => { this.bytes += (e.data as string).length; if (!BAD) return this.recv(e.data as string); const h = (e.data as string).slice(0, 8); if (h === '{"t":"s"' && Math.random() < LOSS) return this.lost(e.data as string); const at = Math.max(lastAt, performance.now() + LAG + Math.random() * JIT); lastAt = at; setTimeout(() => this.recv(e.data as string), at - performance.now()); };
    ws.onclose = () => { if (this.ws !== ws) return; this.up = false; this.onState(false); setTimeout(() => this.connect(), Math.min(4000, 400 * 2 ** this.tries++)); };
  }
  /** Prarasta būsena: įvykiai (nukovimai, kiaušinis) TCP ryšiu vis tiek ateitų, tik vėliau. */
  private lost(s: string) { const m = JSON.parse(s) as Msg; if (!m.e) return; setTimeout(() => this.recv(s), LAG * 3 + 40); }
  /** Serveris atnaujintas, o puslapis senas: vieną kartą perkrauname, vėliau tik pranešame. */
  private stale(v: unknown) { if (v === PROTO) { ses.set('ll-nauja', ''); return false; } if (ses.get('ll-nauja') !== String(v)) { if (ses.set('ll-nauja', String(v))) location.reload(); else this.on({ t: 'err', m: 'old' }); } else this.on({ t: 'err', m: 'old' }); return true; }
  private seenK = 0;
  private recv(s: string) { const m = JSON.parse(s) as Msg; if (this.hub) return; if (m.t === 's') { if ((m.k as number) < this.seenK) { if (m.e) this.on({ t: 'late', e: m.e }); return; } this.seenK = m.k as number; } if (m.t === 'start') this.seenK = 0; if (m.t === 'pong') { const r = performance.now() - (m.c as number); this.rtt = this.rtt ? this.rtt * 0.8 + r * 0.2 : r; this.pings = new Map((m.l as [number, number][] | undefined) ?? []); if (this.pings.size) this.on({ t: 'pings' }); return; } if (m.t === 'hi') { if (this.stale(m.v)) return; this.id = m.id as number; ses.set('ll-token', m.token as string); } this.on(m); }
  private raw(m: unknown) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  private sendAt = 0;
  send(m: Msg) { if (this.hub) { if (this.lc) this.hub.handle(this.lc, m); return; } if (!BAD) return this.raw(m); if (m.t === 'i' && Math.random() < LOSS) return; const at = Math.max(this.sendAt, performance.now() + LAG + Math.random() * JIT); this.sendAt = at; const w = this.ws; setTimeout(() => { if (w === this.ws) this.raw(m); }, at - performance.now()); }
}

