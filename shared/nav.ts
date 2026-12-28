import { ANIMALS, type AnimalId } from './animals.ts';
import { rampTop, type Space } from './collision.ts';
import type { MapDef } from './maps/builder.ts';
import { hypot, type V3 } from './math.ts';

let heapI = new Int32Array(16384), heapD = new Float32Array(16384); const grow = <T extends Int32Array | Float32Array>(a: T, b: T) => { b.set(a); return b; };
/** Navigacijos grafas vienam gyvūnui: 1 m tinklelis, keli aukščiai, perėjimai pagal jo judėjimą. */
export class Nav {
  nx: number[] = []; ny: number[] = []; nz: number[] = [];
  cell: Int32Array[] = [];
  eTo: Int32Array; eCost: Float32Array; eStart: Int32Array;
  /** briauna, einanti pro laužomą sieną (jos indeksas +1) */
  eBrk: Uint8Array;
  // atbulinės briaunos atstumo laukams
  private rStart: Int32Array; private rFrom: Int32Array; private rCost: Float32Array; private rBrk: Uint8Array;
  n = 0;
  private cache = new Map<number, Float32Array>();
  constructor(public map: MapDef, space: Space, animal: AnimalId, breakIdx: Map<number, number>) {
    const a = ANIMALS[animal], r = a.r * 0.92, sx = map.sx, sz = map.sz;
    const jumpH = a.hop ? 2.7 : a.glide ? 5 : (a.jump * a.jump) / 40 + 0.25;
    const climbH = a.climb ? 4.6 : 0, cost = 1;
    const grid: number[][] = [];
    const brk: number[] = [];
    const isBrk = (s: { kind: string }) => s.kind === 'break';
    for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) {
      const L: number[] = []; grid.push(L);
      if (!map.open[z * sx + x] || space.pit(x + 0.5, z + 0.5) || space.pit(x, z + 0.5) || space.pit(x + 1, z + 0.5) || space.pit(x + 0.5, z) || space.pit(x + 0.5, z + 1)) continue;
      const cx = x + 0.5, cz = z + 0.5;
      const hs = new Set<number>([0]);
      for (const s of space.query(cx - 0.01, cz - 0.01, cx + 0.01, cz + 0.01)) if (s.kind !== 'wall' && s.kind !== 'lintel' && !isBrk(s)) hs.add(+(s.ramp !== undefined ? rampTop(s, cx, cz) : s.y1).toFixed(3));
      for (const h of [...hs].sort((p, q) => p - q)) {
        if (h > map.ceil - a.h) continue;
        let ok = true, bi = 0;
        for (const s of space.query(cx - r, cz - r, cx + r, cz + r)) {
          const top = s.ramp !== undefined ? rampTop(s, cx, cz) : s.y1;
          if (top <= h + 0.45 || s.y0 >= h + a.h) continue;
          const qx = Math.max(s.x0, Math.min(cx, s.x1)) - cx, qz = Math.max(s.z0, Math.min(cz, s.z1)) - cz;
          if (qx * qx + qz * qz >= r * r) continue;
          if (isBrk(s)) { bi = (breakIdx.get(s.id) ?? 0) + 1; continue; }
          ok = false; break;
        }
        if (!ok) continue;
        L.push(this.nx.length); this.nx.push(cx); this.ny.push(h); this.nz.push(cz); brk.push(bi);
      }
    }
    this.n = this.nx.length;
    const to: number[] = [], co: number[] = [], bk: number[] = [], st: number[] = [];
    for (let i = 0; i < this.n; i++) {
      st.push(to.length);
      const x = Math.floor(this.nx[i]), z = Math.floor(this.nz[i]);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const X = x + dx, Z = z + dz; if (X < 0 || Z < 0 || X >= sx || Z >= sz) continue;
        for (const j of grid[Z * sx + X]) {
          const dh = this.ny[j] - this.ny[i]; let c = hypot(dx, dz) * cost;
          if (dx && dz) { // įstrižai tik jei abu kaimynai laisvi tame pačiame lygyje
            const f = (q: number[]) => q.some((k) => Math.abs(this.ny[k] - this.ny[i]) < 0.6);
            if (Math.abs(dh) > 0.6 || !f(grid[z * sx + X]) || !f(grid[Z * sx + x])) continue;
          }
          if (dh > 0.5) { if (dh <= jumpH) c += 1.2 + dh; else if (dh <= climbH) c += 1.5 + dh * 1.6; else continue; }
          else if (dh < -0.6) c += 0.4;
          to.push(j); co.push(c); bk.push(brk[i] || brk[j]);
        }
      }
    }
    st.push(to.length);
    this.eTo = Int32Array.from(to); this.eCost = Float32Array.from(co); this.eBrk = Uint8Array.from(bk); this.eStart = Int32Array.from(st);
    const cnt = new Int32Array(this.n + 1); for (const j of to) cnt[j + 1]++;
    for (let i = 0; i < this.n; i++) cnt[i + 1] += cnt[i];
    this.rStart = cnt.slice(); this.rFrom = new Int32Array(to.length); this.rCost = new Float32Array(to.length); this.rBrk = new Uint8Array(to.length);
    const pos = cnt.slice();
    for (let i = 0; i < this.n; i++) for (let e = st[i]; e < st[i + 1]; e++) { const p = pos[to[e]]++; this.rFrom[p] = i; this.rCost[p] = co[e]; this.rBrk[p] = bk[e]; }
    this.grid = grid;
    this.breaker = !!a.breaker;
  }
  private grid: number[][]; private breaker: boolean;
  /** Artimiausias mazgas. */
  node(x: number, y: number, z: number): number {
    const { sx, sz } = this.map, ix = Math.floor(x), iz = Math.floor(z);
    let best = -1, bd = 1e9;
    for (let r = 0; r < 7; r++) {
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
        const X = ix + dx, Z = iz + dz; if (X < 0 || Z < 0 || X >= sx || Z >= sz) continue;
        for (const j of this.grid[Z * sx + X]) { const d = hypot(this.nx[j] - x, this.nz[j] - z) + Math.abs(this.ny[j] - y) * 1.5; if (d < bd) { bd = d; best = j; } }
      }
      if (best >= 0 && r >= 1) break;
    }
    return best;
  }
  /** Atstumų laukas iki mazgo (Dijkstra). mask – jau išlaužtos sienos. */
  field(goal: number, mask: number): Float32Array {
    const key = goal * 1048576 + (mask & 1048575); const hit = this.cache.get(key);
    if (hit) return hit;
    if (this.cache.size > 900) { let k = 0; for (const q of this.cache.keys()) { this.cache.delete(q); if (++k > 300) break; } }
    const D = new Float32Array(this.n).fill(1e9), { rStart, rFrom, rCost, rBrk } = this; let H = heapI, P = heapD, n = 1; H[0] = goal; P[0] = 0; D[goal] = 0;
    while (n) {
      const i = H[0], d = P[0], li = H[--n], lp = P[n];
      if (n) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && P[c + 1] < P[c]) c++; if (P[c] >= lp) break; H[k] = H[c]; P[k] = P[c]; k = c; } H[k] = li; P[k] = lp; }
      if (d > D[i]) continue;
      for (let e = rStart[i], E = rStart[i + 1]; e < E; e++) {
        const b = rBrk[e]; let c = rCost[e];
        if (b && !(mask & (1 << (b - 1)))) { if (!this.breaker) continue; c += 3; }
        const j = rFrom[e], nd = Math.fround(d + c);
        if (nd < D[j]) { D[j] = nd; if (n >= H.length) { H = heapI = grow(H, new Int32Array(n * 2)); P = heapD = grow(P, new Float32Array(n * 2)); } let k = n++; while (k) { const q = (k - 1) >> 1; if (P[q] <= nd) break; H[k] = H[q]; P[k] = P[q]; k = q; } H[k] = j; P[k] = nd; }
      }
    }
    this.cache.set(key, D); return D;
  }
  /** Kitas taškas link tikslo; žiūri kelis mazgus į priekį. flip – briaunos peržiūrimos atvirkščiai, kad rytų komanda iš vienodo ilgio kelių rinktųsi veidrodinį vakarų kelią. */
  next(from: number, F: Float32Array, mask: number, ahead = 4, flip = false): { i: number; brk: boolean; up: boolean } {
    let i = from, brk = false, up = false;
    for (let s = 0; s < ahead; s++) {
      let b = -1, bd = F[i], bb = 0;
      const E0 = this.eStart[i], E1 = this.eStart[i + 1];
      for (let h = E0; h < E1; h++) {
        const e = flip ? E0 + E1 - 1 - h : h, j = this.eTo[e], bk = this.eBrk[e]; const shut = bk && !(mask & (1 << (bk - 1))); if (shut && !this.breaker) continue;
        const v = F[j] + this.eCost[e] * 0.999; if (v < bd + 0.01 && F[j] < F[i]) { bd = v; b = j; bb = shut ? 1 : 0; }
      }
      if (b < 0) break;
      const dh = this.ny[b] - this.ny[i];
      if (bb && s < 3) brk = true;
      if (dh > 0.5) { if (s <= 1) { up = true; i = b; } break; }
      if (s > 0 && Math.abs(dh) > 0.6) break;
      // neperšokame kampo: kryptis neturi stipriai pasikeisti
      if (s > 0) { const ax = this.nx[i] - this.nx[from], az = this.nz[i] - this.nz[from], bx = this.nx[b] - this.nx[i], bz = this.nz[b] - this.nz[i]; const l = hypot(ax, az) * hypot(bx, bz); if (l && (ax * bx + az * bz) / l < 0.9) break; }
      i = b;
    }
    return { i, brk, up };
  }
  pos(i: number): V3 { return { x: this.nx[i], y: this.ny[i], z: this.nz[i] }; }
}
const navs = new Map<string, Nav>();
export function navFor(map: MapDef, space: Space, animal: AnimalId, breakIdx: Map<number, number>) {
  const k = map.id + ':' + animal; let n = navs.get(k);
  if (!n) {
    const b = space.barriers, dead = space.solids.filter((s) => s.dead), dyn = space.dyn;
    space.barriers = false; space.dyn = []; dead.forEach((s) => (s.dead = false));
    n = new Nav(map, space, animal, breakIdx);
    space.barriers = b; space.dyn = dyn; dead.forEach((s) => (s.dead = true)); navs.set(k, n);
  }
  return n;
}
