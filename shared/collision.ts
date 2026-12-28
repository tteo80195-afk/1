import { hypot, type V3 } from './math.ts';

/** Kietas kūnas: dėžė arba nuožulna (dir – kryptis, į kurią kyla). */
export interface Solid {
  id: number;
  x0: number; y0: number; z0: number; x1: number; y1: number; z1: number;
  kind: string;
  ramp?: 0 | 1 | 2 | 3; // +x, -x, +z, -z
  hp?: number;          // laužomos sienos
  maxHp?: number;
  dead?: boolean;
  barrier?: number;     // galioja tik pasiruošimo metu
  temp?: boolean;
}

export const rampTop = (s: Solid, x: number, z: number) => {
  const cx = x < s.x0 ? s.x0 : x > s.x1 ? s.x1 : x;
  const cz = z < s.z0 ? s.z0 : z > s.z1 ? s.z1 : z;
  let t = 0;
  switch (s.ramp) {
    case 0: t = (cx - s.x0) / (s.x1 - s.x0); break;
    case 1: t = (s.x1 - cx) / (s.x1 - s.x0); break;
    case 2: t = (cz - s.z0) / (s.z1 - s.z0); break;
    default: t = (s.z1 - cz) / (s.z1 - s.z0);
  }
  return s.y0 + (s.y1 - s.y0) * t;
};

const CELL = 4;
export const STEP = 0.45;

/** Statinės geometrijos indeksas tinkleliu. Dinaminiai kūnai (ledo sienos) – atskirame sąraše. */
export class Space {
  cells: Solid[][] = [];
  w: number; h: number;
  dyn: Solid[] = [];
  barriers = false;
  /** Laužytojo taranas: medinės sienos jo nestabdo (serveris jas tuo pat metu sugriauna). */
  soft = false;
  private mark: Int32Array;
  private stamp = 1;
  private buf: Solid[] = [];
  constructor(public solids: Solid[], public sizeX: number, public sizeZ: number, public pits: { x0: number; z0: number; x1: number; z1: number }[] = []) {
    this.w = Math.ceil(sizeX / CELL); this.h = Math.ceil(sizeZ / CELL);
    for (let i = 0; i < this.w * this.h; i++) this.cells.push([]);
    let maxId = 0;
    for (const s of solids) {
      maxId = Math.max(maxId, s.id);
      const a = Math.max(0, Math.floor(s.x0 / CELL)), b = Math.min(this.w - 1, Math.floor((s.x1 - 1e-6) / CELL));
      const c = Math.max(0, Math.floor(s.z0 / CELL)), d = Math.min(this.h - 1, Math.floor((s.z1 - 1e-6) / CELL));
      for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) this.cells[j * this.w + i].push(s);
    }
    this.mark = new Int32Array(maxId + 1);
  }
  /** Ar taškas virš bedugnės. */
  /** Bedugnės šlaitai: kas jau žemiau krašto, lieka artimiausioje duobėje. */
  pitWalls(p: { x: number; z: number }) {
    let bx = p.x, bz = p.z, bd = 1e9;
    for (const q of this.pits) { const x = Math.max(q.x0 + 0.05, Math.min(q.x1 - 0.05, p.x)), z = Math.max(q.z0 + 0.05, Math.min(q.z1 - 0.05, p.z)), d = (x - p.x) ** 2 + (z - p.z) ** 2; if (d < bd) { bd = d; bx = x; bz = z; } }
    p.x = bx; p.z = bz;
  }
  pit(x: number, z: number) { for (const p of this.pits) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return true; return false; }
  active(s: Solid) { return !s.dead && !(this.soft && s.kind === 'break') && (s.barrier === undefined || this.barriers); }

  /** Kūnai, kurių XZ stačiakampis kertasi su duotuoju. Grąžina bendrą buferį. */
  query(x0: number, z0: number, x1: number, z1: number): Solid[] {
    const out = this.buf; out.length = 0;
    const st = ++this.stamp;
    const a = Math.max(0, Math.floor(x0 / CELL)), b = Math.min(this.w - 1, Math.floor(x1 / CELL));
    const c = Math.max(0, Math.floor(z0 / CELL)), d = Math.min(this.h - 1, Math.floor(z1 / CELL));
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
      const cell = this.cells[j * this.w + i];
      for (let k = 0; k < cell.length; k++) {
        const s = cell[k];
        if (this.mark[s.id] === st) continue;
        this.mark[s.id] = st;
        if (s.x1 <= x0 || s.x0 >= x1 || s.z1 <= z0 || s.z0 >= z1 || !this.active(s)) continue;
        out.push(s);
      }
    }
    for (const s of this.dyn) if (!(s.x1 <= x0 || s.x0 >= x1 || s.z1 <= z0 || s.z0 >= z1)) out.push(s);
    return out;
  }

  /** Aukščiausias paviršius po apskritimu, ne aukščiau maxY. */
  floor(x: number, z: number, r: number, maxY: number, skip?: (s: Solid) => boolean) {
    let y = this.pits.length && this.pit(x, z) ? -40 : 0;
    const q = this.query(x - r, z - r, x + r, z + r);
    for (const s of q) {
      if (skip && skip(s)) continue;
      if (s.ramp !== undefined) {
        // nuožulnai imame centro aukštį, truputį praplėstą
        if (x < s.x0 - r * 0.5 || x > s.x1 + r * 0.5 || z < s.z0 - r * 0.2 || z > s.z1 + r * 0.2) continue;
        const t = rampTop(s, x, z);
        if (t <= maxY && t > y) y = t;
        continue;
      }
      if (s.y1 > maxY || s.y1 <= y) continue;
      const cx = Math.max(s.x0, Math.min(x, s.x1)), cz = Math.max(s.z0, Math.min(z, s.z1));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < r * r * 0.8) y = s.y1;
    }
    return y;
  }

  /** Žemiausios lubos virš taško. */
  ceil(x: number, z: number, r: number, fromY: number) {
    let y = 99;
    const q = this.query(x - r, z - r, x + r, z + r);
    for (const s of q) {
      if (s.ramp !== undefined || s.y0 < fromY - 0.05 || s.y0 >= y) continue;
      const cx = Math.max(s.x0, Math.min(x, s.x1)), cz = Math.max(s.z0, Math.min(z, s.z1));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < r * r * 0.9) y = s.y0;
    }
    return y;
  }

  /** Išstumia apskritimą iš sienų. Grąžina true, jei kažkas lietė; normalė ir kūnas – lauke `hit`. */
  hit = { x: 0, z: 0, s: null as Solid | null };
  push(p: { x: number; z: number }, r: number, feet: number, height: number, skip?: (s: Solid) => boolean) {
    let touched = false;
    for (let it = 0; it < 3; it++) {
      let moved = false;
      const q = this.query(p.x - r, p.z - r, p.x + r, p.z + r);
      for (let i = 0; i < q.length; i++) {
        const s = q[i];
        if (skip && skip(s)) continue;
        const top = s.ramp !== undefined ? rampTop(s, p.x, p.z) : s.y1;
        if (top <= feet + STEP || s.y0 >= feet + height) continue;
        const cx = Math.max(s.x0, Math.min(p.x, s.x1)), cz = Math.max(s.z0, Math.min(p.z, s.z1));
        let dx = p.x - cx, dz = p.z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r * r - 1e-9) continue;
        if (d2 > 1e-10) {
          const d = Math.sqrt(d2);
          dx /= d; dz /= d;
          p.x = cx + dx * r; p.z = cz + dz * r;
        } else {
          // centras viduje – stumiame trumpiausiu keliu
          const a = p.x - s.x0, b = s.x1 - p.x, c = p.z - s.z0, e = s.z1 - p.z;
          const m = Math.min(a, b, c, e);
          dx = 0; dz = 0;
          if (m === a) { dx = -1; p.x = s.x0 - r; } else if (m === b) { dx = 1; p.x = s.x1 + r; }
          else if (m === c) { dz = -1; p.z = s.z0 - r; } else { dz = 1; p.z = s.z1 + r; }
        }
        this.hit.x = dx; this.hit.z = dz; this.hit.s = s;
        moved = touched = true;
      }
      if (!moved) break;
    }
    return touched;
  }

  /** Spindulys per geometriją: atstumas iki kliūties (arba L), kūnas – `rayHit`, normalė – rn. */
  rayHit: Solid | null = null;
  rn: V3 = { x: 0, y: 1, z: 0 };
  ray(o: V3, d: V3, L: number, ignoreTemp = false): number {
    let best = L; this.rayHit = null;
    if (d.y < -1e-6) { const t = -o.y / d.y; if (t >= 0 && t < best && !(this.pits.length && this.pit(o.x + d.x * t, o.z + d.z * t))) { best = t; this.rn = { x: 0, y: 1, z: 0 }; } }
    const st = ++this.stamp;
    const test = (s: Solid) => {
      let t0 = 0, t1 = best, nx = 0, ny = 0, nz = 0;
      const ax = (o1: number, d1: number, a: number, b: number, ax: number): boolean => {
        if (Math.abs(d1) < 1e-9) return o1 > a && o1 < b;
        let u = (a - o1) / d1, v = (b - o1) / d1, sg = -1;
        if (u > v) { const q = u; u = v; v = q; sg = 1; }
        if (u > t0) { t0 = u; nx = ny = nz = 0; if (ax === 0) nx = sg; else if (ax === 1) ny = sg; else nz = sg; }
        if (v < t1) t1 = v;
        return t0 <= t1;
      };
      if (!ax(o.x, d.x, s.x0, s.x1, 0) || !ax(o.z, d.z, s.z0, s.z1, 2) || !ax(o.y, d.y, s.y0, s.y1, 1)) return;
      if (s.ramp !== undefined) {
        // pleištas: y <= rampTop
        const f = (t: number) => o.y + d.y * t - rampTop(s, o.x + d.x * t, o.z + d.z * t);
        const a = f(t0), b = f(t1);
        if (a > 0) {
          if (b > 0) return;
          t0 = t0 + (t1 - t0) * (a / (a - b)); nx = 0; ny = 1; nz = 0;
        }
      }
      if (t0 < best) { best = t0; this.rayHit = s; this.rn = { x: nx, y: ny, z: nz }; }
    };
    if (!ignoreTemp) for (const s of this.dyn) test(s);
    // DDA per tinklelį
    let cx = Math.floor(o.x / CELL), cz = Math.floor(o.z / CELL);
    const sx = d.x > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1;
    const ix = Math.abs(d.x) < 1e-9 ? Infinity : CELL / Math.abs(d.x), iz = Math.abs(d.z) < 1e-9 ? Infinity : CELL / Math.abs(d.z);
    let tx = ix === Infinity ? Infinity : ((d.x > 0 ? (cx + 1) * CELL - o.x : o.x - cx * CELL) / Math.abs(d.x));
    let tz = iz === Infinity ? Infinity : ((d.z > 0 ? (cz + 1) * CELL - o.z : o.z - cz * CELL) / Math.abs(d.z));
    let t = 0;
    while (t <= best) {
      if (cx >= 0 && cz >= 0 && cx < this.w && cz < this.h) {
        const cell = this.cells[cz * this.w + cx];
        for (let k = 0; k < cell.length; k++) {
          const s = cell[k];
          if (this.mark[s.id] === st) continue;
          this.mark[s.id] = st;
          if (s.dead || s.barrier !== undefined) continue;
          test(s);
        }
      } else if ((cx < 0 && sx < 0) || (cz < 0 && sz < 0) || (cx >= this.w && sx > 0) || (cz >= this.h && sz > 0)) break;
      if (tx < tz) { t = tx; tx += ix; cx += sx; } else { t = tz; tz += iz; cz += sz; }
    }
    return best;
  }
  clear(a: V3, b: V3) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = hypot(dx, dy, dz);
    if (L < 1e-4) return true;
    return this.ray(a, { x: dx / L, y: dy / L, z: dz / L }, L) >= L - 1e-3;
  }
}
