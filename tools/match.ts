import { ANIMAL_IDS, ANIMALS, type AnimalId } from '../shared/animals.ts';
import { Bots, SKILLS } from '../shared/bots.ts';
import { rng, TICK } from '../shared/math.ts';
import { RULES, World, type Mode } from '../shared/world.ts';

if (process.env.GYDO) RULES.nest = +process.env.GYDO;
if (process.env.HP) for (const a of ANIMAL_IDS) ANIMALS[a].hp = Math.round(ANIMALS[a].hp * +process.env.HP);
if (process.env.SILTA) RULES.warm = +process.env.SILTA; // bandymui: SILTA=20 npm run sim

export interface Result { win: number; score: [number, number]; teams: [AnimalId[], AnimalId[]]; rounds: { win: number; why: string; t: number; warm: [number, number] }[]; ticks: number; plants: number; map: string; stats: { a: AnimalId; k: number; d: number; as: number; dmg: number; life: number; first: number; ab: Record<string, [number, number]> }[]; time: number }
/** Vienas pilnas botų mačas be tinklo. */
export function playMatch(seed: number, pool: AnimalId[] = ANIMAL_IDS, map = 'coast', win = 7, mode: Mode = 'classic', teams?: [AnimalId[], AnimalId[]]): Result {
  const r = rng(seed * 7919 + 13);
  const pick = () => { const l = [...pool]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return Array.from({ length: 5 }, (_, i) => l[i % l.length]); };
  const T = teams ?? [pick(), pick()];
  const w = new World({ map, seed, win, buyTime: 0.1, history: false, mode });
  const bots = new Bots(w, seed + 5);
  T.forEach((t, k) => t.forEach((a, i) => bots.addBot(w.add(-100 - k * 5 - i, a + k, k as 0 | 1, a, 0, true), SKILLS[1])));
  w.start(); let plants = 0; const rounds: Result['rounds'] = []; let liveAt = 0, firstDone = [false, false];
  const X = new Map(w.players.map((p) => [p.id, { life: 0, first: 0, ab: {} as Record<string, [number, number]>, last: '', lastT: -1 }])); const t0 = performance.now();
  while (w.phase !== 'end' && w.tick < TICK * 3600) {
    bots.update(); w.step();
    for (const e of w.ev) { if (e.k === 'egg' && e.s === 'placed') plants++; if (e.k === 'live') { liveAt = w.tick; firstDone = [false, false]; }
      if (e.k === 'cast') { const x = X.get(e.id as number)!; (x.ab[e.ab as string] ??= [0, 0])[0]++; x.last = e.ab as string; x.lastT = w.tick; }
      // pataikė – jei gebėjimas per 3 s ką nors sužeidė, sulėtino ar pagydė (skaičiuojama kartą)
      if (e.k === 'dmg' || e.k === 'heal') { const x = X.get(e.by as number); if (x && x.lastT >= 0 && w.tick - x.lastT < TICK * 3 && (e.k === 'heal' || e.how !== 'atk') && e.how !== 'mound' && e.how !== 'trap') { x.ab[x.last][1]++; x.lastT = -1; } }
      if (e.k === 'dmg' && (e.how === 'mound' || e.how === 'trap') && !e.dot) { const g = X.get(e.by as number)?.ab[e.how as string]; if (g && g[1] < g[0]) g[1]++; } // spąstai gali suveikti ir po minutės
      if (e.k === 'blind') { const x = X.get(e.by as number); if (x && x.lastT >= 0 && w.tick - x.lastT < TICK * 3) { x.ab[x.last][1]++; x.lastT = -1; } }
      if (e.k === 'kill') { const q = w.get(e.id as number)!, x = X.get(q.id)!; x.life += (w.tick - liveAt) / TICK; if (!firstDone[q.team]) { firstDone[q.team] = true; x.first++; } }
      if (e.k === 'roundEnd') rounds.push({ win: e.w as number, why: e.why as string, t: (w.tick - liveAt) / TICK, warm: [...w.egg.warm] }), w.players.forEach((p) => { if (p.alive) X.get(p.id)!.life += (w.tick - liveAt) / TICK; }); }
    // klampynė žalos nedaro – pataikė, jei per 3 s kas nors joje įklimpo
    for (const z of w.zones) if (z.kind === 'mud') { const x = X.get(z.by); if (x?.last === 'mud' && x.lastT >= 0 && w.tick - x.lastT < TICK * 3 && w.players.some((q) => q.alive && q.team !== z.team && q.slowT > 0 && Math.hypot(q.x - z.x, q.z - z.z) < z.r)) { x.ab.mud[1]++; x.lastT = -1; } }
    w.ev.length = 0;
  }
  return { win: w.winner, score: w.score, teams: T, rounds, ticks: w.tick, plants, map, stats: w.players.map((p) => ({ a: p.animal, k: p.k, d: p.d, as: p.a, dmg: p.dmgDone, life: X.get(p.id)!.life, first: X.get(p.id)!.first, ab: X.get(p.id)!.ab })), time: performance.now() - t0 };
}
