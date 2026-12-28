/** Balanso matuoklis: npm run sim -- --maciai 500 --seed 1 [--zemelapiai coast,ice] [--dvikovos] */
import { writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { ANIMAL_IDS, ANIMALS, type AnimalId } from '../shared/animals.ts';
import { rng } from '../shared/math.ts';
import { MAP_IDS } from '../shared/maps/index.ts';
import { playMatch, type Result } from './match.ts';

interface Job { seed: number; map: string; teams?: [AnimalId[], AnimalId[]]; win: number; swap?: boolean }
if (!isMainThread) {
  const jobs = workerData as Job[];
  parentPort!.postMessage(jobs.map((j) => ({ j, r: playMatch(j.seed, ANIMAL_IDS, j.map, j.win, 'classic', j.teams) })));
} else {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] ?? ''; };
  const N = +arg('maciai', '200'), seed = +arg('seed', '1'), maps = arg('zemelapiai', MAP_IDS.join(',')).split(','), duels = process.argv.includes('--dvikovos'), out = arg('failas', 'sim-rezultatas.json');
  const jobs: Job[] = [];
  for (let i = 0; i < N; i++) jobs.push({ seed: seed * 100003 + i, map: maps[i % maps.length], win: 7 });
  // pusių sąžiningumas: abiejose pusėse ta pati sudėtis
  const M = +arg('puses', '0'); for (let i = 0; i < M; i++) { const r = rng(seed * 31 + i * 17), L = [...ANIMAL_IDS]; for (let k = L.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [L[k], L[j]] = [L[j], L[k]]; } const T = L.slice(0, 5); jobs.push({ seed: seed * 100019 + i, map: maps[i % maps.length], teams: [T, [...T]], win: 7, swap: true }); }
  if (duels) ANIMAL_IDS.forEach((a, x) => ANIMAL_IDS.forEach((b, y) => { if (x < y) for (let k = 0; k < 2; k++) { const A = Array<AnimalId>(5).fill(a), B = Array<AnimalId>(5).fill(b); jobs.push({ seed: seed * 7 + x * 1000 + y * 10 + k, map: maps[k % maps.length], win: 7, teams: k ? [B, A] : [A, B] }); } }));
  const T = Math.max(1, Math.min(cpus().length, 8)), t0 = Date.now(), parts: Job[][] = Array.from({ length: T }, () => []);
  jobs.forEach((j, i) => parts[i % T].push(j));
  const run = (p: Job[]) => new Promise<{ j: Job; r: Result }[]>((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: p, execArgv: process.execArgv }); w.on('message', ok); w.on('error', no); });
  const all = (await Promise.all(parts.map(run))).flat().sort((a, b) => a.j.seed - b.j.seed || a.j.map.localeCompare(b.j.map));
  const mixed = all.filter((q) => !q.j.teams), z = () => ({ mačai: 0, laimėta: 0, raundai: 0, raundaiLaimėta: 0, nukovimai: 0, mirtys: 0, pagalbos: 0, žala: 0, gyvenimas: 0, pirmaAuka: 0, gebėjimai: {} as Record<string, { panaudota: number; pataikė: number }> });
  const S = Object.fromEntries(ANIMAL_IDS.map((a) => [a, z()])) as Record<AnimalId, ReturnType<typeof z>>;
  const why: Record<string, number> = {}, side = [0, 0], sideM = [0, 0], len: number[] = [], perMap: Record<string, number[]> = {};
  for (const { r } of mixed) {
    sideM[r.win]++; (perMap[r.map] ??= [0, 0])[r.win]++;
    for (const q of r.rounds) { why[q.why] = (why[q.why] ?? 0) + 1; side[q.win]++; len.push(q.t); }
    r.teams.forEach((t, k) => t.forEach((a) => { const s = S[a]; s.mačai++; if (r.win === k) s.laimėta++; s.raundai += r.rounds.length; s.raundaiLaimėta += r.score[k]; }));
    for (const p of r.stats) { const s = S[p.a]; s.nukovimai += p.k; s.mirtys += p.d; s.pagalbos += p.as; s.žala += p.dmg; s.gyvenimas += p.life; s.pirmaAuka += p.first; for (const id in p.ab) { const g = (s.gebėjimai[id] ??= { panaudota: 0, pataikė: 0 }); g.panaudota += p.ab[id][0]; g.pataikė += p.ab[id][1]; } }
  }
  len.sort((a, b) => a - b); const R = len.length, pc = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  const animals = Object.fromEntries(ANIMAL_IDS.map((a) => { const s = S[a]; return [a, { vardas: ANIMALS[a].kind.lt, mačai: s.mačai, laimiMačų: pc(s.laimėta, s.mačai), laimiRaundų: pc(s.raundaiLaimėta, s.raundai), kd: +(s.nukovimai / Math.max(1, s.mirtys)).toFixed(2), nukovimaiRaunde: +(s.nukovimai / s.raundai).toFixed(2), žalaRaunde: Math.round(s.žala / s.raundai), gyvenaS: +(s.gyvenimas / s.raundai).toFixed(1), pirmaAuka: pc(s.pirmaAuka, s.raundai), gebėjimai: Object.fromEntries(Object.entries(s.gebėjimai).map(([k, g]) => [k, { perRaundą: +(g.panaudota / s.raundai).toFixed(2), pataiko: pc(g.pataikė, g.panaudota) }])) }]; }));
  const table: Record<string, Record<string, number>> = {};
  if (duels) { const acc: Record<string, [number, number]> = {}; for (const { j, r } of all) if (j.teams && !j.swap) { const a = j.teams[0][0], b = j.teams[1][0]; for (const [x, y, k] of [[a, b, 0], [b, a, 1]] as const) { const q = (acc[x + '|' + y] ??= [0, 0]); q[0] += r.score[k]; q[1] += r.score[0] + r.score[1]; } } for (const a of ANIMAL_IDS) { table[a] = {}; for (const b of ANIMAL_IDS) if (a !== b) table[a][b] = pc(...acc[a + '|' + b]); } }
  const res = { mačai: N, sėkla: seed, žemėlapiai: maps, raundai: R, raundoTrukmėS: { mediana: +len[R >> 1].toFixed(1), p10: +len[Math.floor(R * 0.1)].toFixed(1), p90: +len[Math.floor(R * 0.9)].toFixed(1) }, pabaiga: Object.fromEntries(Object.entries(why).map(([k, v]) => [k, pc(v, R)])), kiaušiniu: pc((why.hatched ?? 0) + (why.warmer ?? 0), R), vakaraiLaimiRaundų: pc(side[0], R), vakaraiLaimiMačų: pc(sideM[0], N), pagalŽemėlapį: Object.fromEntries(Object.entries(perMap).map(([k, v]) => [k, pc(v[0], v[0] + v[1])])), gyvūnai: animals, ...(duels ? { dvikovos: table } : {}) };
  // vienodos sudėtys: kiek raundų laimi vakarai kiekviename žemėlapyje
  const even: Record<string, { raundai: number; vakarai: number; mačai: number; mačųVakarai: number }> = {};
  for (const { j, r } of all) if (j.swap) { const q = (even[r.map] ??= { raundai: 0, vakarai: 0, mačai: 0, mačųVakarai: 0 }); q.raundai += r.rounds.length; q.vakarai += r.score[0]; q.mačai++; if (r.win === 0) q.mačųVakarai++; }
  if (M) (res as Record<string, unknown>).vienodosSudėtys = even;
  writeFileSync(out, JSON.stringify(res, null, 1) + '\n');
  console.log(`${N} mačų, ${R} raundų per ${((Date.now() - t0) / 1000).toFixed(0)} s | mediana ${res.raundoTrukmėS.mediana} s (${res.raundoTrukmėS.p10}–${res.raundoTrukmėS.p90}) | pabaiga ${JSON.stringify(res.pabaiga)} | kiaušiniu ${res.kiaušiniu} % | vakarai ${res.vakaraiLaimiRaundų} % ${JSON.stringify(res.pagalŽemėlapį)}`);
  console.log('gyvūnas       mačai  mačų%  raund%  K/D   žala  gyvena  1-a auka%');
  for (const a of ANIMAL_IDS) { const s = animals[a]; console.log(`${a.padEnd(12)} ${String(s.mačai).padStart(5)} ${String(s.laimiMačų).padStart(6)} ${String(s.laimiRaundų).padStart(7)} ${String(s.kd).padStart(5)} ${String(s.žalaRaunde).padStart(6)} ${String(s.gyvenaS).padStart(6)} ${String(s.pirmaAuka).padStart(7)}   ${Object.entries(s.gebėjimai).map(([k, g]) => `${k} ${g.perRaundą}/${g.pataiko}%`).join(' ')}`); }
  for (const m in even) { const q = even[m], e = 100 / Math.sqrt(q.raundai); console.log(`vienodos sudėtys ${m.padEnd(7)} vakarai laimi ${pc(q.vakarai, q.raundai)} % raundų (±${e.toFixed(1)}), ${pc(q.mačųVakarai, q.mačai)} % mačų; ${q.mačai} mačų, ${q.raundai} raundų`); }
  if (duels) { console.log('dvikovos 5 prieš 5 (% raundų)'); for (const a of ANIMAL_IDS) console.log(a.padEnd(11) + ANIMAL_IDS.map((b) => (a === b ? '   –' : String(Math.round(table[a][b])).padStart(4))).join('')); }
}
