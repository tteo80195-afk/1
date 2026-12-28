import { ANIMAL_IDS, type AnimalId } from '../shared/animals.ts';
import { Bots, SKILLS } from '../shared/bots.ts';
import { rng, TICK } from '../shared/math.ts';
import { World, type Mode } from '../shared/world.ts';

export interface Result { win: number; score: [number, number]; teams: [AnimalId[], AnimalId[]]; rounds: { win: number; why: string; att: number }[]; ticks: number; plants: number; map: string; stats: { a: AnimalId; k: number; d: number; dmg: number }[]; time: number }
/** Vienas pilnas botų mačas be tinklo. */
export function playMatch(seed: number, pool: AnimalId[] = ANIMAL_IDS, map = 'coast', win = 7, mode: Mode = 'classic', teams?: [AnimalId[], AnimalId[]]): Result {
  const r = rng(seed * 7919 + 13);
  const pick = () => { const l = [...pool]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return Array.from({ length: 5 }, (_, i) => l[i % l.length]); };
  const T = teams ?? [pick(), pick()];
  const w = new World({ map, seed, win, buyTime: 0.1, history: false, mode });
  const bots = new Bots(w, seed + 5);
  T.forEach((t, k) => t.forEach((a, i) => bots.addBot(w.add(k * 5 + i, a + k, k as 0 | 1, a, 0, true), SKILLS[1])));
  w.attacker = (seed % 2) as 0 | 1;
  w.start(); let plants = 0; const rounds: Result['rounds'] = []; const t0 = performance.now();
  while (w.phase !== 'end' && w.tick < TICK * 3600) {
    bots.update(); w.step();
    for (const e of w.ev) { if (e.k === 'egg' && e.s === 'placed') plants++; if (e.k === 'roundEnd') rounds.push({ win: e.w as number, why: e.why as string, att: w.attacker }); }
    w.ev.length = 0;
  }
  return { win: w.winner, score: w.score, teams: T, rounds, ticks: w.tick, plants, map, stats: w.players.map((p) => ({ a: p.animal, k: p.k, d: p.d, dmg: p.dmgDone })), time: performance.now() - t0 };
}
