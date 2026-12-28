import { expect, it } from 'vitest';
import { ANIMAL_IDS, ANIMALS, type AnimalId } from '../shared/animals.ts';
import { rng, TICK } from '../shared/math.ts';
import { B, noInput } from '../shared/movement.ts';
import { MAP_IDS } from '../shared/maps/index.ts';
import { World } from '../shared/world.ts';
import { put } from './pagalba.ts';

/** Šeši dydžiai: laikas iki 90 % greičio, didžiausias greitis, stabdymo kelias, apsisukimo 180° laikas, šuolio aukštis ir ilgis. */
export function measure(a: AnimalId) {
  const start = () => { const w = new World({ map: 'range', mode: 'range', seed: 1, history: false }), p = w.add(1, 'A', 0, a); w.start(); w.env.freeze = false; put(p, 5, 23); return { w, p }; };
  const go = (yaw: number, mx: number, b = 0) => ({ ...noInput(yaw, 0), mx, b }), full = 2.6 * TICK;
  const { w, p } = start(); let vmax = 0; const v: number[] = []; for (let t = 0; t < full; t++) { w.input(p, go(0, 1)); v.push(Math.hypot(p.vx, p.vz)); vmax = Math.max(vmax, v[t]); }
  let run = p.x; { const q = start(); let x1 = 0; for (let t = 0; t < full; t++) { q.w.input(q.p, go(0, 1)); if (t === TICK * 0.6 - 0) x1 = q.p.x; } run = (q.p.x - x1) / 2; }
  const speed = ANIMALS[a].hop ? run : vmax, t90 = v.findIndex((q) => q >= 0.9 * vmax) / TICK;
  let x0 = p.x; for (let t = 0; t < 5 * TICK && (Math.hypot(p.vx, p.vz) > 0.2 || !p.ground); t++) w.input(p, go(0, 0)); const brake = p.x - x0;
  const u = start(); for (let t = 0; t < full; t++) u.w.input(u.p, go(0, 1)); let turn = 0; for (; turn < 5 * TICK && (u.p.vx > -0.8 * vmax); turn++) u.w.input(u.p, go(Math.PI, 1)); turn /= TICK;
  const j = start(); for (let t = 0; t < full || !j.p.ground; t++) j.w.input(j.p, go(0, 1)); while (!j.p.ground || ANIMALS[a].hop && j.p.fuel < 0.05) j.w.input(j.p, go(0, 1)); x0 = j.p.x; let high = 0; j.w.input(j.p, go(0, 1, B.jump)); for (let t = 0; t < 3 * TICK && !j.p.ground; t++) { j.w.input(j.p, go(0, 1, B.jump)); high = Math.max(high, j.p.y); } const jump = j.p.x - x0;
  return { t90, speed, brake, turn, high, jump };
}
it('kiekviena pora skiriasi bent 3 iš 6 judėjimo dydžių ne mažiau kaip 25 %', () => {
  const M = Object.fromEntries(ANIMAL_IDS.map((a) => [a, measure(a)])); if (process.env.RODYK) console.table(Object.fromEntries(ANIMAL_IDS.map((a) => [a, Object.fromEntries(Object.entries(M[a]).map(([k, v]) => [k, +v.toFixed(2)]))])));
  const bad: string[] = []; ANIMAL_IDS.forEach((a, i) => ANIMAL_IDS.slice(i + 1).forEach((b) => { const n = (['t90', 'speed', 'brake', 'turn', 'high', 'jump'] as const).filter((k) => Math.abs(M[a][k] - M[b][k]) >= 0.25 * Math.max(M[a][k], M[b][k])).length; if (n < 3) bad.push(`${a}–${b}: ${n}`); })); expect(bad).toEqual([]);
});
it('60 s atsitiktinės įvesties: niekas neiškrenta ir neįstringa', () => {
  for (const m of MAP_IDS) for (const a of ANIMAL_IDS) {
    const w = new World({ map: m, seed: 2, buyTime: 0, history: false }), p = w.add(1, 'A', 0, a), q = w.add(2, 'B', 1, 'frog'); w.start(); w.step(); const r = rng(a.length * 7 + m.length); let I = noInput(), stuck = 0, sx = p.x, sz = p.z, worst = 0;
    for (let t = 0; t < 60 * TICK; t++) {
      if (t % 25 === 0) I = { ...noInput(r() * 6.28, (r() - 0.5) * 1.5), mx: r() < 0.8 ? 1 : -1, mz: r() * 2 - 1, b: (r() < 0.3 ? B.jump : 0) | (r() < 0.15 ? B.e : 0) | (r() < 0.1 ? B.q | B.c : 0) };
      if (!p.alive) { w.spawn(p); sx = p.x; sz = p.z; } p.ult = 100; q.hp = 999; if (w.phase !== 'live') break; w.timer = 80; w.input(p, I); w.step(); w.ev = [];
      expect(p.x > 0 && p.z > 0 && p.x < w.map.sx && p.z < w.map.sz && p.y < 12 && Number.isFinite(p.x + p.y + p.z), `${m} ${a} už ribų`).toBe(true);
      const cell = Math.floor(p.z) * w.map.sx + Math.floor(p.x); expect(w.map.open[cell] === 1 || p.burrow > 0, `${m} ${a} sienoje ${p.x.toFixed(1)},${p.z.toFixed(1)}`).toBe(true);
      if (Math.hypot(p.x - sx, p.z - sz) > 0.4) { sx = p.x; sz = p.z; stuck = 0; } else if (++stuck > worst) worst = stuck;
    }
    expect(worst / TICK, `${m} ${a} įstrigo`).toBeLessThan(6);
  }
});

it('įkritęs į bedugnę taranuotojas pro šlaitą neišlenda', () => {
  const w = new World({ map: 'ice', seed: 2, buyTime: 0, history: false }), p = w.add(1, 'A', 0, 'rhino'); w.add(2, 'B', 1, 'frog'); w.start(); w.step(); const k = w.map.pits[0]; put(p, (k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2); p.y = -1; p.dash = 3; p.dvx = 14; p.dvz = 0; let min = 0;
  for (let t = 0; t < 180 && p.alive; t++) { w.input(p, noInput()); w.step(); if (p.alive) { min = Math.min(min, p.y); expect(p.x > k.x0 && p.x < k.x1, `x ${p.x}`).toBe(true); } }
  expect(p.alive).toBe(false); expect(min).toBeLessThan(-7);
});
