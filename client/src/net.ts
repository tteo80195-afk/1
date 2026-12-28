import { settings, save } from './settings.ts';
type Msg = Record<string, unknown> & { t: string };
const q = new URLSearchParams(location.search);
/** ?lag=80 – dirbtinė delsa (ms į vieną pusę) tinklo bandymams. */
const LAG = Number(q.get('lag') ?? 0), JIT = Number(q.get('jitter') ?? 0);
export class Net {
  ws: WebSocket | null = null; on: (m: Msg) => void = () => {}; onState: (up: boolean) => void = () => {}; up = false; id = 0; rtt = 0; bytes = 0; private tries = 0; private pt = 0;
  connect() {
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`); this.ws = ws;
    ws.onopen = () => { this.up = true; this.tries = 0; this.raw({ t: 'hello', name: settings.name, token: sessionStorage.getItem('ll-token') ?? '' }); this.onState(true); clearInterval(this.pt); this.pt = window.setInterval(() => this.send({ t: 'ping', c: performance.now() }), 1000); };
    let lastAt = 0; ws.onmessage = (e) => { this.bytes += (e.data as string).length; if (!LAG) return this.recv(e.data as string); const at = Math.max(lastAt, performance.now() + LAG + Math.random() * JIT); lastAt = at; setTimeout(() => this.recv(e.data as string), at - performance.now()); };
    ws.onclose = () => { if (this.ws !== ws) return; this.up = false; this.onState(false); setTimeout(() => this.connect(), Math.min(4000, 400 * 2 ** this.tries++)); };
  }
  private recv(s: string) { const m = JSON.parse(s) as Msg; if (m.t === 'pong') { const r = performance.now() - (m.c as number); this.rtt = this.rtt ? this.rtt * 0.8 + r * 0.2 : r; return; } if (m.t === 'hi') { this.id = m.id as number; sessionStorage.setItem('ll-token', m.token as string); } this.on(m); }
  private raw(m: unknown) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  private sendAt = 0;
  send(m: Msg) { if (!LAG) return this.raw(m); const at = Math.max(this.sendAt, performance.now() + LAG + Math.random() * JIT); this.sendAt = at; const w = this.ws; setTimeout(() => { if (w === this.ws) this.raw(m); }, at - performance.now()); }
}
void save;
