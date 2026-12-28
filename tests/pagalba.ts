import { ANIMALS, type AnimalId } from '../shared/animals.ts';
import { TICK } from '../shared/math.ts';
import { aimOrigin, B, bodyHeight, noInput, type Input } from '../shared/movement.ts';
import { World, type Player } from '../shared/world.ts';

/** Atvira poligono juosta: puolėjas (24, 23) žiūri į rytus, taikinys – per d metrų. */
export function duel(a: AnimalId, d: number, foe: AnimalId = 'bear', wall = false) {
  const w = new World({ map: 'range', mode: 'range', seed: 5, history: false });
  const p = w.add(1, 'A', 0, a), q = w.add(2, 'B', 1, foe), m = w.add(3, 'C', 0, 'mole'); w.start(); w.env.freeze = false;
  put(p, 24, 23); put(q, 24 + d, 23, Math.PI); put(m, 24, 26);
  if (wall) w.space.dyn.push({ id: 9999, kind: 'wall', x0: 24 + d / 2 - 0.3, x1: 24 + d / 2 + 0.3, z0: 14, z1: 32, y0: 0, y1: 6 });
  p.ult = 100; return { w, p, q, m };
}
export function put(p: Player, x: number, z: number, yaw = 0) { p.x = x; p.z = z; p.y = 0; p.yaw = yaw; p.vx = p.vy = p.vz = 0; p.ground = true; p.trail.forEach((t, k) => { t.x = x - (k + 1) * 0.4 * Math.cos(yaw); t.y = 0; t.z = z; }); }
/** Kryptis iš taikymosi taško į taikinį. */
export function aim(w: World, p: Player, q: Player) {
  for (let i = 0; i < 3; i++) { const o = aimOrigin(p, w.space), dx = q.x - o.x, dz = q.z - o.z; p.yaw = Math.atan2(dz, dx); p.pitch = Math.atan2(q.y + bodyHeight(q) * 0.55 - o.y, Math.hypot(dx, dz)); }
  return { yaw: p.yaw, pitch: p.pitch };
}
export interface Seen { dmg: number; slow: boolean; stun: boolean; blind: boolean; reveal: boolean; weak: boolean; root: boolean; moved: number; heal: number }
/** Paspaudžia mygtuką ir stebi taikinį sek sekundžių. */
export function use(w: World, p: Player, q: Player, button: number, sec = 3, extra: Partial<Input> = {}): Seen {
  const s: Seen = { dmg: 0, slow: false, stun: false, blind: false, reveal: false, weak: false, root: false, moved: 0, heal: 0 }, x0 = q.x, z0 = q.z, A = aim(w, p, q);
  for (let t = 0; t < sec * TICK; t++) {
    for (const o of w.players) if (o !== p) w.input(o, noInput(o.yaw, 0));
    w.input(p, { ...noInput(A.yaw, A.pitch), b: t < 2 ? button : 0, ...extra }); w.step();
    for (const e of w.ev) { if (e.k === 'dmg' && e.to === q.id) s.dmg += e.n as number; if (e.k === 'heal') s.heal += e.n as number; } w.ev = [];
    s.slow ||= q.slowT > 0; s.stun ||= q.stunT > 0; s.blind ||= q.blindT > 0; s.reveal ||= q.revealT > 0; s.weak ||= q.weakT > 0; s.root ||= q.rootT > 0; s.moved = Math.max(s.moved, Math.hypot(q.x - x0, q.z - z0));
  }
  return s;
}
export const KEY = [B.q, B.e, B.c, B.x];
export const slotOf = (a: AnimalId, id: string) => ANIMALS[a].ab.findIndex((x) => x.id === id);
