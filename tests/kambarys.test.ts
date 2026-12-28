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

it('sukčiaujantis klientas nieko nelaimi: greitis, žala ir vieta skaičiuojami serveryje', () => {
  const run = (cheat: boolean) => {
    let n = 0; const hub = new Hub(() => `s${n++}`), A = conn(), c = hub.hello(A, { name: 'A' }); hub.handle(c, { t: 'play', go: true, mode: 'classic', map: 'coast', animal: 'lion' }); const r = c.room!, w = r.w!; (r as unknown as { next: number }).next = 1e15; // laiką varome patys
    while (w.phase !== 'live') r.tick(); const p = w.get(c.id)!, x = p.x, z = p.z, yaw = p.team ? Math.PI : 0, foe = w.players.find((q) => q.team !== p.team)!, hp = foe.hp; let seq = 1;
    for (let t = 0; t < 120; t++) {
      for (let k = 0; k < (cheat ? 12 : 1); k++) r.onInput(c, [seq++, 0, cheat ? 99 : 1, 0, yaw, 0, cheat ? -1e9 : w.tick]);
      if (cheat) for (const m of [{ t: 'dmg', to: foe.id, n: 999 }, { t: 'kill', id: foe.id }, { t: 'pos', x: 50, z: 34 }, { t: 'hp', v: 9999 }, { t: 'drops', n: 99 }, { t: 'in' }, { t: 'i', i: 'x' }]) hub.handle(c, m as never);
      r.onInput(c, [NaN, 0, 1, 0, yaw, 0, 0]); r.onInput(c, [seq, 0] as number[]); r.tick();
    }
    const out = { d: Math.hypot(p.x - x, p.z - z), hp: foe.hp / hp, drops: p.drops, max: p.maxHp }; hub.handle(c, { t: 'leave' }); return out;
  };
  const h = run(false), s = run(true); expect(h.d).toBeGreaterThan(5); expect(s.d).toBeLessThan(h.d * 1.12); expect(s.hp).toBe(1); expect(s.drops).toBe(h.drops); expect(s.max).toBe(h.max);
});
