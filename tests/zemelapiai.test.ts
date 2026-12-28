import { describe, expect, it } from 'vitest';
import { ANIMAL_IDS } from '../shared/animals.ts';
import { navFor } from '../shared/nav.ts';
import { Bots, SKILLS } from '../shared/bots.ts';
import { World } from '../shared/world.ts';
import { Space } from '../shared/collision.ts';
import { MAP_IDS, MAPS } from '../shared/maps/index.ts';
import { COAST, ICE, JUNGLE } from '../shared/maps/layouts.ts';

const L: Record<string, string[]> = { coast: COAST, ice: ICE, jungle: JUNGLE };
for (const id of MAP_IDS) describe(id, () => {
  const m = MAPS[id](), sp = new Space(m.solids, m.sx, m.sz, m.pits);
  it('simetriškas pasukus 180°', () => { const g = L[id], sw: Record<string, string> = { A: 'B', B: 'A' }; let bad = 0; g.forEach((r, z) => [...r].forEach((c, x) => { const o = g[g.length - 1 - z][r.length - 1 - x]; if ((sw[c] ?? c) !== o) bad++; })); expect(bad).toBe(0); });
  it('visur galima nueiti, abi komandos iki centro turi vienodą kelią', () => {
    // plotis 0,5 m langeliais didžiausiam gyvūnui; laužomos sienos laikomos uždarytomis
    const S = 2, W = m.sx * S, H = m.sz * S, ok = new Uint8Array(W * H); for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) { const q = { x: (x + 0.5) / S, z: (z + 0.5) / S }, f = sp.floor(q.x, q.z, 0.3, 0.6); if (sp.pit(q.x, q.z) || f > 0.6) continue; const o = { ...q }; if (!sp.push(o, 0.8, 0, 1.4) || Math.hypot(o.x - q.x, o.z - q.z) < 0.35) ok[z * W + x] = 1; }
    const dist = (sx: number, sz: number) => { const d = new Float64Array(W * H).fill(1e9), Q: number[] = [Math.floor(sz * S) * W + Math.floor(sx * S)]; d[Q[0]] = 0; for (let i = 0; i < Q.length; i++) { const c = Q[i], x = c % W, z = (c / W) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Z = z + dz, n = Z * W + X; if (X < 0 || Z < 0 || X >= W || Z >= H || !ok[n] || d[n] < 1e9) continue; d[n] = d[c] + 1 / S; Q.push(n); } } return (x: number, z: number) => d[Math.floor(z * S) * W + Math.floor(x * S)]; };
    const c = m.centre, D = dist(c.x + 1, c.z), [A, B] = m.spawns, a = D((A.x0 + A.x1) / 2, (A.z0 + A.z1) / 2), D2 = dist(c.x - 1, c.z), b = D2((B.x0 + B.x1) / 2, (B.z0 + B.z1) / 2); expect(a).toBeLessThan(200); expect(Math.abs(a - b) / a).toBeLessThan(0.03);
    for (const s of m.sites) { expect(D(s.x, s.z), s.id).toBeLessThan(200); expect(m.hold[s.id].length).toBe(6); for (const h of m.hold[s.id]) expect(D(h.x, h.z)).toBeLessThan(250); }
  });
  it('turi laužomų sienų ir du pavadintus Lizdus', () => { expect(m.solids.filter((s) => s.kind === 'break').length).toBeGreaterThanOrEqual(4); expect(m.sites.map((s) => s.name.lt).every((n) => n.length > 5)).toBe(true); });
});

describe('botų taškai nešališki', () => {
  for (const id of MAP_IDS) it(`${id}: niekas nelaukia sienoje, o kelio ilgis abiem komandoms vienodas`, () => {
    // Klaida, dėl kurios vakarai „Gintaro įlankoje“ laimėdavo tik 32 % rungtynių: laukimo taškas buvo sienos viduje ir viena pusė apeidavo visą namą.
    for (const a of ['chameleon', 'eagle', 'bear', 'frog'] as const) {
      const w = new World({ map: id, seed: 4, win: 7, buyTime: 0.1, history: false, mode: 'classic' }), b = new Bots(w, 9), m = w.map; for (const t of [0, 1] as const) for (let i = 0; i < 5; i++) b.addBot(w.add(-100 - t * 5 - i, a, t, a, 0, true), SKILLS[1]); w.start();
      for (let k = 0; k < 60; k++) { b.update(); w.step(); }
      for (const t of [0, 1] as const) { const q = b.squads[t]; q.back = q.cede = false; w.players.filter((p) => p.team === t).forEach((p, i) => { q.slot.set(p.id, i); q.lane.set(p.id, [1, 1, 1, 0, 2][i]); }); }
      const plan = b as unknown as { objective(p: unknown, b: unknown): { at: { x: number; y: number; z: number } }; bots: Map<number, { wpDone: boolean; nav: { node(x: number, y: number, z: number): number; field(g: number, m: number): Float32Array } }> };
      const len = w.players.map((p) => { const B = plan.bots.get(p.id)!; B.wpDone = true; const S = w.map.spawns[p.team], g = plan.objective(p, B).at, F = B.nav.field(B.nav.node(g.x, g.y, g.z), 0), sx = (S.x0 + S.x1) / 2, sz = (S.z0 + S.z1) / 2; expect(m.open[Math.floor(g.z) * m.sx + Math.floor(g.x)], `${a} ${g.x},${g.z}`).toBe(1); return F[B.nav.node(sx, 0, sz)]; });
      for (let i = 0; i < 5; i++) expect(Math.abs(len[i] - len[i + 5]), `${a} vieta ${i}: ${len[i].toFixed(0)} ir ${len[i + 5].toFixed(0)} m`).toBeLessThan(4);
    }
  }, 30000);
});

it('niekas nestrigdo stambių gyvūnų: kelias iki centro ne ilgesnis nei 1,15 trumpiausio', () => {
  for (const id of MAP_IDS) { const m = MAPS[id](), sp = new Space(m.solids, m.sx, m.sz, m.pits), bi = new Map<number, number>(); m.solids.filter((s) => s.kind === 'break').forEach((s, i) => bi.set(s.id, i));
    for (const S of m.spawns) { const L = ANIMAL_IDS.map((a) => { const n = navFor(m, sp, a, bi); return n.field(n.node(m.centre.x, 0, m.centre.z), 0)[n.node((S.x0 + S.x1) / 2, 0, (S.z0 + S.z1) / 2)]; }), k = Math.min(...L); L.forEach((d, i) => expect(d / k, `${id} ${ANIMAL_IDS[i]} ${d.toFixed(0)} m, trumpiausias ${k.toFixed(0)} m`).toBeLessThanOrEqual(1.15)); } }
}, 20000);
