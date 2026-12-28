import type { Solid } from '../collision.ts';
import type { V3 } from '../math.ts';

export interface Rect { x0: number; z0: number; x1: number; z1: number }
export interface Site extends Rect { id: 'A' | 'B'; x: number; y: number; z: number }
export interface Prop { kind: string; x: number; y: number; z: number; r: number; s: number }
export interface MapDef {
  id: string; name: { lt: string; en: string }; theme: 'coast' | 'ice' | 'jungle' | 'range';
  sx: number; sz: number; wallH: number; ceil: number;
  solids: Solid[];
  open: Uint8Array; // 1 m tinklelis: 1 – vaikštoma
  sites: Site[];
  spawns: [Rect, Rect]; // puolantys, ginantys
  water: Rect[]; grass: Rect[];
  /** Taktiniai taškai: laikymo vietos (ginantiems) ir puolimo keliai. */
  hold: { A: V3[]; B: V3[]; mid: V3[] };
  routes: { A: V3[][]; B: V3[][] };
  centre: V3; // greito režimo taškas
}

export class Builder {
  solids: Solid[] = [];
  open: Uint8Array;
  water: Rect[] = []; grass: Rect[] = [];
  constructor(public sx: number, public sz: number, public wallH = 6) { this.open = new Uint8Array(sx * sz); }
  add(s: Omit<Solid, 'id'>) { const o = { ...s, id: this.solids.length }; this.solids.push(o); return o; }
  carve(x0: number, z0: number, x1: number, z1: number) {
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) this.open[z * this.sx + x] = 1;
    return this;
  }
  fill(x0: number, z0: number, x1: number, z1: number) {
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) this.open[z * this.sx + x] = 0;
    return this;
  }
  /** Dėžė pagal kampus. */
  box(x0: number, z0: number, x1: number, z1: number, h: number, kind: string, y0 = 0) {
    return this.add({ x0, z0, x1, z1, y0, y1: y0 + h, kind });
  }
  ramp(x0: number, z0: number, x1: number, z1: number, h: number, dir: 0 | 1 | 2 | 3, kind: string, y0 = 0) {
    return this.add({ x0, z0, x1, z1, y0, y1: y0 + h, kind, ramp: dir });
  }
  /** Žemas lindynė: siena su 0,85 m anga apačioje. */
  tunnel(x0: number, z0: number, x1: number, z1: number) {
    this.carve(x0, z0, x1, z1);
    this.add({ x0, z0, x1, z1, y0: 0.85, y1: this.wallH, kind: 'lintel' });
  }
  breakable(x0: number, z0: number, x1: number, z1: number, hp = 220) {
    this.add({ x0, z0, x1, z1, y0: 0, y1: 3.4, kind: 'break', hp, maxHp: hp });
    this.add({ x0, z0, x1, z1, y0: 3.4, y1: this.wallH, kind: 'wall' });
  }
  barrier(x0: number, z0: number, x1: number, z1: number) {
    this.add({ x0, z0, x1, z1, y0: 0, y1: this.wallH, kind: 'barrier', barrier: 1 });
  }
  /** Neiškirstas plotas paverčiamas sienomis (godus stačiakampių jungimas). */
  walls() {
    const { sx, sz, open } = this;
    const used = new Uint8Array(sx * sz);
    const want = (x: number, z: number) => !open[z * sx + x] && !used[z * sx + x];
    for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) {
      if (!want(x, z)) continue;
      let w = 1; while (x + w < sx && want(x + w, z)) w++;
      let h = 1;
      outer: while (z + h < sz) { for (let i = 0; i < w; i++) if (!want(x + i, z + h)) break outer; h++; }
      // renkamės kryptį, kuri duoda didesnį plotą
      let h2 = 1; while (z + h2 < sz && want(x, z + h2)) h2++;
      let w2 = 1;
      outer2: while (x + w2 < sx) { for (let i = 0; i < h2; i++) if (!want(x + w2, z + i)) break outer2; w2++; }
      if (w2 * h2 > w * h) { w = w2; h = h2; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[(z + j) * sx + x + i] = 1;
      this.add({ x0: x, z0: z, x1: x + w, z1: z + h, y0: 0, y1: this.wallH, kind: 'wall' });
    }
    return this;
  }
}
export const p3 = (x: number, z: number, y = 0): V3 => ({ x, y, z });
