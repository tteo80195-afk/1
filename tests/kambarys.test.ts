import { expect, it, vi } from 'vitest';
import { Hub } from '../shared/hub.ts';
import type { Conn } from '../shared/room.ts';

const conn = () => { const got: Record<string, unknown>[] = []; return { got, up: () => true, send: (m: unknown) => { got.push(m as Record<string, unknown>); } } as Conn & { got: Record<string, unknown>[] }; };
it('klaida viename kambaryje nenutraukia kito', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {}); let n = 0; const hub = new Hub(() => `t${n++}`), A = conn(), B = conn(), a = hub.hello(A, { name: 'A' }), b = hub.hello(B, { name: 'B' });
  for (const c of [a, b]) hub.handle(c, { t: 'play', go: true, mode: 'classic', map: 'coast', animal: 'lion' });
  const ra = a.room!, rb = b.room!; expect(ra).not.toBe(rb); expect(ra.w!.players.filter((p) => p.id < 0).length).toBe(9);
  ra.tick = () => { throw new Error('tyčia'); }; await new Promise((r) => setTimeout(r, 300)); const t = rb.w!.tick; await new Promise((r) => setTimeout(r, 300));
  expect(hub.rooms.has(ra.code)).toBe(false); expect(a.room).toBe(null); expect(A.got.some((m) => m.t === 'err')).toBe(true); expect(rb.w!.tick).toBeGreaterThan(t + 5); hub.handle(b, { t: 'leave' }); err.mockRestore();
});
