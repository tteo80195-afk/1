import { expect, it } from 'vitest';
import { ANIMAL_IDS, ITEMS } from '../shared/animals.ts';
import { Bots, SKILLS } from '../shared/bots.ts';
import { TICK } from '../shared/math.ts';
import { B, noInput } from '../shared/movement.ts';
import { RULES, World } from '../shared/world.ts';
import { put } from './pagalba.ts';
import { MAP_IDS } from '../shared/maps/index.ts';
import { playMatch } from '../tools/match.ts';

const mk = (n = 2) => { const w = new World({ map: 'coast', seed: 3, buyTime: 0, history: false }); for (let i = 0; i < n; i++) w.add(i + 1, 'Ž' + i, (i % 2) as 0 | 1, ANIMAL_IDS[i]); w.start(); w.step(); return w; };
const run = (w: World, sec: number, f?: (t: number) => void) => { const all: Record<string, unknown>[] = []; for (let t = 0; t < sec * TICK; t++) { f?.(t); w.step(); all.push(...w.ev); w.ev = []; } return all; };
const hold = (w: World, id: number, b = B.use) => { const p = w.get(id)!; w.input(p, { ...noInput(p.yaw, 0), b }); };

it('kiaušinis atsiranda po 10 s centre, paimamas per 1 s, dedamas per 2 s ir išsirita per 20 s', () => {
  const w = mk(), p = w.get(1)!, c = w.map.centre; run(w, 9.8); expect(w.egg.st).toBe('none'); run(w, 0.4); expect(w.egg.st).toBe('ground'); expect([w.egg.x, w.egg.z]).toEqual([c.x, c.z]);
  put(p, c.x, c.z); run(w, 0.9, () => hold(w, 1)); expect(w.egg.st).toBe('ground'); run(w, 0.2, () => hold(w, 1)); expect(w.egg.st).toBe('carried'); expect(w.egg.by).toBe(1);
  const s = w.map.sites[1]; put(p, s.x, s.z); run(w, 1.9, () => hold(w, 1)); expect(w.egg.st).toBe('carried'); run(w, 0.3, () => hold(w, 1)); expect(w.egg.st).toBe('placed');
  const e = run(w, RULES.warm + 0.2); expect(e.find((q) => q.k === 'roundEnd')).toMatchObject({ w: 0, why: 'hatched' });
});
it('bet kuri komanda gali nešti į bet kurį Lizdą; išplėšti trunka 3 s ir žala pertraukia', () => {
  const w = mk(), a = w.get(2)!, b = w.get(1)!, c = w.map.centre, s = w.map.sites[0]; run(w, 10.1); put(a, c.x, c.z); run(w, 1.1, () => hold(w, 2)); put(a, s.x, s.z); run(w, 2.1, () => hold(w, 2)); expect(w.egg).toMatchObject({ st: 'placed', team: 1 });
  run(w, 5); const got = w.egg.warm[1]; expect(got).toBeGreaterThan(4.9); put(a, 10, 34); put(b, w.egg.x, w.egg.z);
  run(w, 2.5, () => hold(w, 1)); expect(b.useT).toBeGreaterThan(2.3); w.damage(b, 5, 'claw', a); expect(b.useT).toBe(0); run(w, 2.8, () => hold(w, 1)); expect(w.egg.st).toBe('placed'); run(w, 0.4, () => hold(w, 1));
  expect(w.egg).toMatchObject({ st: 'carried', by: 1 }); expect(w.egg.warm[1]).toBeGreaterThan(got); // sukaupta šiluma lieka
  w.damage(b, 999, 'claw', a); w.step(); expect(w.ev.some((e) => e.k === 'egg' && e.s === 'drop')).toBe(true);
});
it('laikui pasibaigus laimi ilgiau šildę, lygiosios – pratęsimas su senkančiomis gyvybėmis', () => {
  const w = mk(); run(w, 1); w.egg.warm = [3, 1]; expect(run(w, 90).find((e) => e.k === 'roundEnd')).toMatchObject({ w: 0, why: 'warmer' });
  const v = mk(); const e = run(v, 90.2); expect(e.some((q) => q.k === 'over')).toBe(true); const h = v.get(1)!.hp; run(v, 5); expect(v.get(1)!.hp).toBeLessThan(h * 0.9);
  expect(run(v, 16).some((q) => q.k === 'roundEnd')).toBe(true);
});
it('raundas baigiasi partrenkus visus, lašai skiriami pagal taisykles', () => {
  const w = mk(); const a = w.get(1)!, b = w.get(2)!; expect(a.drops).toBe(4); w.damage(b, 999, 'claw', a); const e = run(w, 0.1); expect(e.find((q) => q.k === 'roundEnd')).toMatchObject({ w: 0, why: 'wipe' }); expect([a.drops, b.drops]).toEqual([7, 8]);
});
it('priedai: kaina, grąžinimas, dovana, išlieka tik gyvam', () => {
  const w = new World({ map: 'coast', seed: 1 }); const a = w.add(1, 'A', 0, 'lion'), b = w.add(2, 'B', 0, 'bear'), c = w.add(3, 'C', 1, 'frog'); w.start(); const hp = a.maxHp;
  expect(w.buy(a, 'oda')).toBe(true); expect(a.maxHp).toBeCloseTo(hp * 1.12); expect(a.drops).toBe(2); expect(w.sell(a, 'oda')).toBe(true); expect(a.drops).toBe(4); expect(a.maxHp).toBeCloseTo(hp);
  expect(w.buy(a, 'sarvas')).toBe(true); expect(a.armor).toBe(25); expect(w.buy(a, 'nagai')).toBe(false); expect(w.gift(b, a, 'nagai')).toBe(true); expect(a.it).toEqual([2, 1, 0]); expect(w.gift(b, c, 'nagai')).toBe(false);
  expect(ITEMS.every((i) => i.cost === 2 || i.cost === 4)).toBe(true);
});
it('ta pati sėkla duoda visiškai tą pačią eigą (3600 žingsnių)', () => {
  const go = (seed: number) => { const w = new World({ map: 'ice', seed, buyTime: 1 }), b = new Bots(w, seed); for (let i = 0; i < 10; i++) b.addBot(w.add(i + 1, 'B', (i % 2) as 0 | 1, ANIMAL_IDS[i], 0, true), SKILLS[2]); w.start(); let h = 2166136261; for (let t = 0; t < 3600; t++) { b.update(); w.step(); w.ev = []; for (const p of w.players) for (const v of [p.x, p.y, p.z, p.hp, p.yaw]) h = Math.imul(h ^ Math.round(v * 1e4), 16777619); } return h >>> 0; };
  const a = go(7); expect(go(7)).toBe(a); expect(go(8)).not.toBe(a);
});
it('botai su neigiamais numeriais (kaip serveryje) kaunasi tarpusavyje, 6 mačai be klaidų', () => {
  for (let s = 1; s <= 6; s++) { const m = playMatch(s, undefined, MAP_IDS[s % 3], 2); expect(m.stats.reduce((n, q) => n + q.k, 0)).toBeGreaterThan(8); }
});
