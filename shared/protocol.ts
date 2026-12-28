import type { Body } from './movement.ts';
import type { Player, World } from './world.ts';

/** Laukai, reikalingi savo judėjimo prognozei – tvarka vienoda serveryje ir kliente. */
export const SELF_KEYS = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'ground', 'climb', 'glide', 'jumped', 'tired', 'fuel', 'mom', 'still', 'prevB', 'dash', 'dvx', 'dvy', 'dvz', 'dashK', 'roll', 'burrow', 'rear', 'atkCd', 'lock', 'ult', 'ultMax', 'ultT', 'slowT', 'slowA', 'stunT', 'rootT', 'hasteT', 'hasteA', 'cdm', 'carry', 'wind', 'swing', 'hop', 'hopCd', 'brace', 'tap'] as const satisfies readonly (keyof Body)[];
const BOOL = new Set(['ground', 'climb', 'glide', 'jumped', 'tired', 'carry']);
const r3 = (n: number) => Math.round(n * 1000) / 1000;
export function packSelf(p: Player): number[] {
  const o: number[] = SELF_KEYS.map((k) => (typeof p[k] === 'boolean' ? (p[k] ? 1 : 0) : Math.round((p[k] as number) * 1e5) / 1e5));
  return o.concat(p.cd.map((v) => Math.round(v * 1e5) / 1e5));
}
export function unpackSelf(a: number[], b: Body) {
  SELF_KEYS.forEach((k, i) => { (b as unknown as Record<string, unknown>)[k] = BOOL.has(k) ? !!a[i] : a[i]; });
  const n = SELF_KEYS.length; b.cd = a.slice(n, n + 3);
}
export const F = { alive: 1, ground: 2, climb: 4, glide: 8, dash: 16, roll: 32, burrow: 64, rear: 128, invis: 256, reveal: 512, blind: 1024, stun: 2048, slow: 4096, poison: 8192, guard: 16384, ult: 32768, use: 65536, egg: 131072, coil: 262144, haste: 524288, tmp: 1048576, camo: 2097152, off: 4194304, wind: 8388608, hop: 16777216, brace: 33554432 } as const;
export const P_LEN = 15;
/** Protokolo pirštų atspaudas: pasikeitus laukams senas puslapis nebegali žaisti su nauju serveriu. */
export const PROTO = [...(SELF_KEYS.join() + P_LEN + Object.keys(F).join())].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7).toString(36);
/** [id, vėliavos, x, y, z, yaw, pitch, vx, vy, vz, hp, šarvai, useT, ult%, didžiausios gyvybės] */
export function packPlayer(p: Player, w: World): number[] {
  let f = 0;
  if (p.alive) f |= F.alive; if (p.ground) f |= F.ground; if (p.climb) f |= F.climb; if (p.glide) f |= F.glide; if (p.dash > 0) f |= F.dash;
  if (p.roll > 0) f |= F.roll; if (p.burrow > 0) f |= F.burrow; if (p.rear > 0) f |= F.rear; if (p.invisT > 0) f |= F.invis; if (p.revealT > 0) f |= F.reveal;
  if (p.blindT > 0) f |= F.blind; if (p.stunT > 0) f |= F.stun; if (p.slowT > 0) f |= F.slow; if (p.poisonT > 0) f |= F.poison; if (p.redT > 0) f |= F.guard;
  if (p.ultT > 0) f |= F.ult; if (p.useT > 0.05) f |= F.use; if (w.egg.st === 'carried' && w.egg.by === p.id) f |= F.egg; if (p.coilBy !== -1) f |= F.coil;
  if (p.hasteT > 0) f |= F.haste; if (p.tmpArmor > 0) f |= F.tmp; if (p.animal === 'chameleon' && p.still > 1.2 && p.shotT <= 0) f |= F.camo; if (!p.on) f |= F.off; if (p.wind > 0) f |= F.wind; if (p.hop > 0) f |= F.hop; if (p.brace > 0) f |= F.brace;
  return [p.id, f, r3(p.x), r3(p.y), r3(p.z), r3(p.yaw), r3(p.pitch), r3(p.vx), r3(p.vy), r3(p.vz), Math.ceil(p.hp), Math.round(p.armor + p.tmpArmor), r3(p.useT), Math.round((p.ult / p.ultMax) * 100), Math.round(p.maxHp)];
}
export interface Snap {
  t: 's'; k: number; a: number; me?: number[]; x?: number[]; // x: žr. room.ts
  p: number[][]; j: (number | string)[][]; z: (number | string)[][];
  g: (number | string)[]; e?: Record<string, unknown>[];
}
