import { expect, it, vi } from 'vitest';
import { cleanChat, cleanName, Limit, rude } from '../shared/filtras.ts';
import { Hub } from '../shared/hub.ts';
import type { Conn } from '../shared/room.ts';

it('vardų filtras: keiksmažodžiai krenta, paprasti vardai lieka', () => {
  for (const s of ['Kurva', 'kuuurva', 'K.u.r.v.a', 'k u r v a', 'xX_pyzda_Xx', 'fuck you', 'F U C K', 'sh1thead', 'b1tch', 'NAHUI']) expect(cleanName(s), s).toBe('Žvėris');
  for (const s of ['Rūta', 'Knight', 'Nigerija', 'Tabletė', 'Peacock', 'Gaidys', 'Suka Ratą', 'Liūtas-7', 'Žąsinas', 'Šermukšnis', 'Dickens', 'Pisa']) expect(cleanName(s), s).toBe(s);
  expect(cleanName('<b>Ona</b>')).toBe('bOnab'); expect(cleanName('a\u202e\u200bb')).toBe('ab'); expect(cleanName('x'.repeat(5000)).length).toBe(14); expect(cleanName(null)).toBe('Žvėris'); expect(cleanName('   ')).toBe('Žvėris');
});
it('pokalbio filtras paslepia tik blogą žodį', () => {
  expect(cleanChat('eik į dešinę, kurva, greičiau')).toMatch(/^eik į dešinę, ★+ greičiau$/); expect(cleanChat('k u r v a')).toBe('★★★'); expect(cleanChat('puolam per vidurį!')).toBe('puolam per vidurį!'); expect(cleanChat('\n\n a \u0000')).toBe('a'); expect(cleanChat('ž'.repeat(999)).length).toBe(120); expect(rude('tie priešai suka ratą')).toBe(false);
});
it('dažnio riba pildosi su laiku', () => {
  const l = new Limit(); let n = 0; for (let i = 0; i < 50; i++) if (l.ok('a', 5, 10, 1000)) n++; expect(n).toBe(5); expect(l.ok('a', 5, 10, 2000)).toBe(false); expect(l.ok('a', 5, 10, 3100)).toBe(true); expect(l.ok('b', 5, 10, 1000)).toBe(true);
});
it('kambaryje: užpilti žinutėmis neįmanoma, judėjimo komandos neriboja', () => {
  vi.useFakeTimers(); let k = 0; const hub = new Hub(() => `x${k++}`), mk = () => { const got: Record<string, unknown>[] = []; return { got, up: () => true, send: (m: unknown) => { got.push(m as Record<string, unknown>); } } as Conn & { got: Record<string, unknown>[] }; };
  const A = mk(), B = mk(), a = hub.hello(A, { name: 'Ona' }), b = hub.hello(B, { name: 'kurva' }); hub.handle(a, { t: 'play', mode: 'classic', map: 'coast' }); hub.handle(b, { t: 'join', code: a.room!.code }); expect(b.room).toBe(a.room); expect(b.name).toBe('Žvėris');
  for (let i = 0; i < 100; i++) hub.handle(a, { t: 'chat', m: `labas ${i}` }); expect(B.got.filter((m) => m.t === 'chat').length).toBe(5); expect(A.got.some((m) => m.t === 'err' && m.m === 'slow')).toBe(true);
  vi.advanceTimersByTime(4000); hub.handle(a, { t: 'chat', m: 'vėl' }); expect(B.got.filter((m) => m.t === 'chat').at(-1)!.m).toBe('vėl');
  for (let i = 0; i < 60; i++) hub.handle(b, { t: 'play', mode: 'classic', map: 'ice' }); expect(hub.rooms.size).toBeLessThan(4);
  for (const m of [{ t: 'constructor' }, { t: '__proto__' }, { t: 5 }, { t: 'chat', m: { a: 1 } }, { t: 'join', code: {} }, { t: 'cfg' }, { t: 'pick', animal: 'toString' }, { t: 'mark', x: 1e999 }, { t: 'i', i: [[null], 'x', { a: 1 }] }]) expect(() => hub.handle(a, m as never), JSON.stringify(m)).not.toThrow();
  hub.handle(a, { t: 'leave' }); hub.handle(b, { t: 'leave' }); vi.useRealTimers();
});
