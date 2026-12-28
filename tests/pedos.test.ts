import { expect, it } from 'vitest';
import * as THREE from 'three';
import { ANIMALS, type AnimalId } from '../shared/animals.ts';
import { makeAnimal } from '../client/src/render/animals.ts';
import { Animator, restPose } from '../client/src/render/animate.ts';

const QUADS: AnimalId[] = ['lion', 'bear', 'rhino', 'porcupine', 'mole', 'chameleon'];
/** Kiek pasaulyje pajuda pėda, kol ji ant žemės (cm per vieną atsirėmimą). */
export const slide = (id: AnimalId, sp: number, turn: number, side = 0) => {
  const m = makeAnimal(id, 0), an = new Animator(m), p = restPose(), dt = 1 / 60, v = new THREE.Vector3(), at = new Map<string, [number, number]>(), out: number[] = []; let high = 0;
  for (let t = 0; t < 240; t++) {
    p.fwd = sp * Math.cos(side); p.side = sp * Math.sin(side); p.yaw += turn * dt; p.x += (Math.cos(p.yaw) * p.fwd - Math.sin(p.yaw) * p.side) * dt; p.z += (Math.sin(p.yaw) * p.fwd + Math.cos(p.yaw) * p.side) * dt; an.update(p, dt); m.root.updateMatrixWorld(true);
    for (const n of ['FL', 'FR', 'BL', 'BR']) { m.bones.get(n + 'f')!.getWorldPosition(v); const on = an.feet.get(n)!.u < 0, a = at.get(n); if (!on) { at.delete(n); high = Math.max(high, v.y); continue; } if (t < 60) continue; if (!a) at.set(n, [v.x, v.z]); else out.push(Math.hypot(v.x - a[0], v.z - a[1]) * 100); }
  }
  out.sort((a, b) => a - b); return { p95: out[Math.floor(out.length * 0.95)] ?? 0, high };
};
it.each(QUADS)('%s: pėda, kuria remiamasi, neslysta daugiau kaip 3 cm', (id) => {
  const V = ANIMALS[id].speed; for (const [sp, turn, side] of [[V, 0, 0], [V * 0.5, 0, 0], [V, 1.2, 0], [V * 0.8, 0, 0.8]] as const) { const r = slide(id, sp, turn, side); if (process.env.RODYK) console.log(id, sp.toFixed(1), turn, side, r.p95.toFixed(1), 'cm'); expect(r.p95, `${id} ${sp} m/s posūkis ${turn} šonu ${side}`).toBeLessThan(3); }
});
