import type { Solid } from '../collision.ts';
import type { V3 } from '../math.ts';

export interface Rect { x0: number; z0: number; x1: number; z1: number }
export interface Text { lt: string; en: string }
export interface Site extends Rect { id: string; name: Text; x: number; y: number; z: number }
export type ThemeId = 'coast' | 'ice' | 'jungle' | 'range';
export interface MapDef {
  id: string; name: Text; theme: ThemeId;
  sx: number; sz: number; wallH: number; ceil: number;
  solids: Solid[];
  open: Uint8Array; // 1 m tinklelis: 1 – vaikštoma (arba bedugnė)
  sites: Site[];
  spawns: [Rect, Rect]; // vakarai, rytai
  water: Rect[]; grass: Rect[]; pits: Rect[];
  /** Vietos aplink kiekvieną Lizdą, iš kurių jį patogu saugoti. */
  hold: Record<string, V3[]>;
  /** Trys keliai vakarams ir rytams: šiaurė, vidurys, pietūs. */
  lanes: [V3[], V3[]];
  centre: V3;
  targets?: V3[]; // poligono iškamšos
}
const C = 2, H = 6, DECK = 3;
interface Opt { id: string; name: Text; theme: ThemeId; layout: string[]; sites?: [Text, Text] }

/** Iš teksto brėžinio pastato žemėlapį. Aplink pridedamas vieno langelio sienos kraštas. */
export function fromGrid(o: Opt): MapDef {
  const W = o.layout[0].length + 2, D = o.layout.length + 2;
  const g = ['#'.repeat(W), ...o.layout.map((r) => '#' + r + '#'), '#'.repeat(W)];
  const at = (x: number, z: number) => (x < 0 || z < 0 || x >= W || z >= D ? '#' : g[z][x]);
  const sx = W * C, sz = D * C, solids: Solid[] = [], open = new Uint8Array(sx * sz);
  const add = (r: Rect, y0: number, y1: number, kind: string, extra: Partial<Solid> = {}) => { solids.push({ id: solids.length, ...r, y0, y1, kind, ...extra }); };
  for (let z = 0; z < sz; z++) for (let x = 0; x < sx; x++) if (at(x >> 1, z >> 1) !== '#') open[z * sx + x] = 1;
  /** Godžiai sujungia langelius į stačiakampius (metrais). */
  const rects = (set: string, maxW = 99): Rect[] => {
    const used = new Uint8Array(W * D), out: Rect[] = [], want = (x: number, z: number) => x < W && z < D && set.includes(at(x, z)) && !used[z * W + x];
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      if (!want(x, z)) continue;
      const grow = (first: 'x' | 'z') => {
        let w = 1, h = 1; const row = () => { for (let i = 0; i < w; i++) if (!want(x + i, z + h)) return false; return true; }, col = () => { for (let i = 0; i < h; i++) if (!want(x + w, z + i)) return false; return true; };
        if (first === 'x') { while (w < maxW && col()) w++; while (h < maxW && row()) h++; } else { while (h < maxW && row()) h++; while (w < maxW && col()) w++; } return [w, h];
      };
      const a = grow('x'), b = grow('z'), [w, h] = b[0] * b[1] > a[0] * a[1] ? b : a;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[(z + j) * W + x + i] = 1;
      out.push({ x0: x * C, z0: z * C, x1: (x + w) * C, z1: (z + h) * C });
    }
    return out;
  };
  const cells = (ch: string) => { const L: [number, number][] = []; for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) if (at(x, z) === ch) L.push([x, z]); return L; };
  for (const r of rects('#')) add(r, 0, H, 'wall');
  for (const r of rects('K')) add(r, 0, DECK, 'climb');
  for (const r of rects('2')) add(r, 0, DECK, 'deck');
  // rampos: kyla į aikštelę ir pratęsiamos per gretimą laisvą langelį, kad nuolydis būtų švelnus
  const solid = '2K';
  for (const [x, z] of cells('r')) {
    const dirs = [[1, 0, 0], [-1, 0, 1], [0, 1, 2], [0, -1, 3]] as const;
    if (dirs.some(([dx, dz]) => at(x + dx, z + dz) === 'r' && solid.includes(at(x + 2 * dx, z + 2 * dz)) && !solid.includes(at(x - dx, z - dz)))) continue; // antra ilgos rampos dalis
    const d = dirs.find(([dx, dz]) => solid.includes(at(x + dx, z + dz)) && !solid.includes(at(x - dx, z - dz)) && at(x - dx, z - dz) !== '#') ?? dirs.find(([dx, dz]) => solid.includes(at(x + dx, z + dz)))!;
    const [dx, dz, k] = d, r: Rect = { x0: x * C, z0: z * C, x1: (x + 1) * C, z1: (z + 1) * C };
    if ('.r'.includes(at(x - dx, z - dz))) { if (dx > 0) r.x0 -= C; if (dx < 0) r.x1 += C; if (dz > 0) r.z0 -= C; if (dz < 0) r.z1 += C; }
    add(r, 0, DECK, 'ramp', { ramp: k });
  }
  for (const r of rects('n')) add(r, 0.85, H, 'lintel');
  for (const r of rects('L', 2)) { // plona medinė pertvara angos viduryje
    const m = { ...r }, w = (r.x1 - r.x0) / C, h = (r.z1 - r.z0) / C, x = r.x0 / C, z = r.z0 / C;
    const alongZ = h > w || (h === w && '#nL'.includes(at(x, z - 1)) && '#nL'.includes(at(x, z + h)));
    if (alongZ) { const c = (r.x0 + r.x1) / 2; m.x0 = c - 0.45; m.x1 = c + 0.45; } else { const c = (r.z0 + r.z1) / 2; m.z0 = c - 0.45; m.z1 = c + 0.45; }
    add(m, 0, 2.9, 'break', { hp: 220, maxHp: 220 }); add(r, 2.9, H, 'lintel');
  }
  cells('o').forEach(([x, z], i) => { const k = 0.12 + ((x * 7 + z * 3) % 3) * 0.08; void i; add({ x0: x * C + k, z0: z * C + k, x1: (x + 1) * C - k, z1: (z + 1) * C - k }, 0, 1.3, 'crate'); });
  // --- Lizdai: šiaurinis ir pietinis
  const nests = rects('G').sort((a, b) => a.z0 - b.z0), names = o.sites ?? [{ lt: 'Lizdas', en: 'Nest' }, { lt: 'Lizdas', en: 'Nest' }];
  const sites: Site[] = nests.map((r, i) => ({ ...r, id: i ? 's' : 'n', name: names[i], x: (r.x0 + r.x1) / 2, y: 0, z: (r.z0 + r.z1) / 2 }));
  // --- bazės ir jų užtvaros
  const base = (ch: string): Rect => { const L = cells(ch); const xs = L.map((c) => c[0]), zs = L.map((c) => c[1]); return { x0: Math.min(...xs) * C, z0: Math.min(...zs) * C, x1: (Math.max(...xs) + 1) * C, z1: (Math.max(...zs) + 1) * C }; };
  const A = base('A'), B = cells('B').length ? base('B') : A, spawns: [Rect, Rect] = [A, B], T = 0.35;
  if (sites.length === 2) {
    const X = 8 * C; // užtvaros linija už bazės
    const bar = (r: Rect) => add(r, 0, H, 'barrier', { barrier: 1 });
    bar({ x0: X - T, x1: X, z0: A.z0, z1: A.z1 }); bar({ x0: C, x1: X, z0: A.z0 - T, z1: A.z0 }); bar({ x0: C, x1: X, z0: A.z1, z1: A.z1 + T });
    const Y = sx - X; bar({ x0: Y, x1: Y + T, z0: B.z0, z1: B.z1 }); bar({ x0: Y, x1: sx - C, z0: B.z0 - T, z1: B.z0 }); bar({ x0: Y, x1: sx - C, z0: B.z1, z1: B.z1 + T });
  }
  const rot = (p: V3): V3 => ({ x: sx - p.x, y: p.y, z: sz - p.z }), p3 = (x: number, z: number): V3 => ({ x, y: 0, z });
  const S = cells('S'), centre = S.length ? p3(sx / 2, sz / 2) : p3(sx * 0.62, sz / 2);
  // --- žolė kampuose (simetriškai)
  const grass = rects('g'); if (sites.length === 2) {
    const L: Rect[] = []; for (let z = 1; z < D / 2; z++) for (let x = 1; x < W - 1; x++) { if (at(x, z) !== '.') continue; const w = '#'.includes(at(x - 1, z)) || '#'.includes(at(x + 1, z)), h = '#'.includes(at(x, z - 1)) || '#'.includes(at(x, z + 1)); if (w && h && !L.some((r) => Math.hypot(r.x0 - x * C, r.z0 - z * C) < 9)) L.push({ x0: x * C, z0: z * C, x1: (x + 1) * C, z1: (z + 1) * C }); }
    for (const r of L) grass.push(r, { x0: sx - r.x1, x1: sx - r.x0, z0: sz - r.z1, z1: sz - r.z0 });
  }
  // --- laikymo vietos: matyti Lizdą, būti prie priedangos, išsibarstyti
  const free = (x: number, z: number, r: number) => !solids.some((s) => s.kind !== 'barrier' && s.y0 < 1 && x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) && !rects('X').some((q) => x > q.x0 - 1 && x < q.x1 + 1 && z > q.z0 - 1 && z < q.z1 + 1);
  const los = (a: V3, b: V3) => { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) * 2); for (let i = 1; i < n; i++) { const x = a.x + ((b.x - a.x) * i) / n, z = a.z + ((b.z - a.z) * i) / n; if (at(Math.floor(x / C), Math.floor(z / C)) === '#' || at(Math.floor(x / C), Math.floor(z / C)) === 'n') return false; } return true; };
  const hold: Record<string, V3[]> = {};
  for (const s of sites) {
    const c: { p: V3; w: number }[] = [];
    for (let z = Math.floor(s.z - 12); z < s.z + 12; z++) for (let x = Math.floor(s.x - 14); x < s.x + 14; x++) {
      const p = p3(x + 0.5, z + 0.5), d = Math.hypot(p.x - s.x, p.z - s.z); if (d < 4.5 || d > 13 || x < 3 || z < 3 || x > sx - 3 || z > sz - 3 || !free(p.x, p.z, 0.9) || !los(p, s)) continue;
      let cov = 0; for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (!free(p.x + dx, p.z + dz, 0.2)) cov++;
      c.push({ p, w: Math.min(cov, 2) * 3 - Math.abs(d - 8) * 0.4 });
    }
    const L: V3[] = []; while (L.length < 6 && c.length) { let b = 0, bw = -1e9; c.forEach((q, i) => { const w = q.w + Math.min(9, ...L.map((l) => Math.hypot(l.x - q.p.x, l.z - q.p.z))) * 1.4; if (w > bw) { bw = w; b = i; } }); L.push(c.splice(b, 1)[0].p); }
    hold[s.id] = L;
  }
  if (sites.length === 2) hold[sites[1].id] = hold[sites[0].id].map(rot); // pietinis Lizdas – tikslus šiaurinio atspindys
  // kelio taškas negali atsidurti kliūtyje – tada artimiausias laisvas
  const at0 = (x: number, z: number) => { for (let d = 0; d < 9; d++) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (free(x + a, z + b, 0.9)) return p3(x + a, z + b); return p3(x, z); };
  const lane = [at0(34, 7), at0(30, sz / 2), at0(34, sz - 7)];
  return { id: o.id, name: o.name, theme: o.theme, sx, sz, wallH: H, ceil: 5.4, solids, open, sites, spawns, water: rects('~'), grass, pits: rects('X'), hold, lanes: [lane, lane.map(rot).reverse()], centre };
}
