/** Simuliacijos dažnis; tinklu siunčiama kas NET žingsnių. */
export const TICK = 60;
export const NET = 2;
export const DT = 1 / TICK;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
/** Trukmė žingsniais. */
export const ticks = (s: number) => Math.round(s * TICK);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const wrap = (a: number) => {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
};
export const dist2 = (ax: number, az: number, bx: number, bz: number) => Math.sqrt((ax - bx) ** 2 + (az - bz) ** 2);
export interface V3 { x: number; y: number; z: number }
export const d3 = (a: V3, b: V3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
/** Krypties vektorius: yaw 0 žiūri į +X, teigiamas pitch – aukštyn. */
export const dirOf = (yaw: number, pitch: number): V3 => {
  const c = Math.cos(pitch);
  return { x: Math.cos(yaw) * c, y: Math.sin(pitch), z: Math.sin(yaw) * c };
};
export const yawTo = (dx: number, dz: number) => Math.atan2(dz, dx);
/** Pasikartojantis atsitiktinių skaičių generatorius (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export type Rng = () => number;
/** Atkarpos (o, d, L) ir sferos susikirtimo atstumas arba -1. */
export function raySphere(o: V3, d: V3, L: number, x: number, y: number, z: number, r: number) {
  const mx = o.x - x, my = o.y - y, mz = o.z - z;
  const b = mx * d.x + my * d.y + mz * d.z;
  const c = mx * mx + my * my + mz * mz - r * r;
  if (c <= 0) return 0;
  if (b > 0) return -1;
  const disc = b * b - c;
  if (disc < 0) return -1;
  const t = -b - Math.sqrt(disc);
  return t >= 0 && t <= L ? t : -1;
}
/** Greitesnis nei Math.hypot – simuliacija jį kviečia tūkstančius kartų per žingsnį. */
export const hypot = (a: number, b: number, c = 0) => Math.sqrt(a * a + b * b + c * c);
