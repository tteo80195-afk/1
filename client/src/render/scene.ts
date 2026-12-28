import * as THREE from 'three';
import type { MapDef } from '../../../shared/maps/index.ts';
import { rampTop, type Solid, type Space } from '../../../shared/collision.ts';
import { clamp, rng } from '../../../shared/math.ts';
import { tex } from './textures.ts';
import { beam, landmarks, type Spin } from './orientyrai.ts';

interface Theme { sky: [number, number, number]; fog: number; fogD: [number, number]; sun: number; sunI: number; sunDir: [number, number, number]; hemi: [number, number, number]; ground: number; water: number; expo: number }
export const THEMES: Record<MapDef['theme'], Theme> = {
  coast: { sky: [0x4f8fc0, 0xa9cfdc, 0xffe3b0], fog: 0xd4dcd2, fogD: [45, 150], sun: 0xffdfae, sunI: 3.4, sunDir: [0.55, 0.72, 0.42], hemi: [0xcfe4f2, 0xc9ad7c, 1.9], ground: 0xdcc394, water: 0x2f8d98, expo: 1.0 },
  ice: { sky: [0x2c4a78, 0x7fa9cf, 0xf6c9b4], fog: 0xb9cfe2, fogD: [35, 130], sun: 0xffd2b0, sunI: 2.7, sunDir: [-0.6, 0.5, 0.45], hemi: [0xbdd6f5, 0x9fb5cd, 1.75], ground: 0xe6eef5, water: 0x2a5f86, expo: 0.98 },
  jungle: { sky: [0x3f8f86, 0x9fd0a8, 0xfff0b8], fog: 0xa9c9a4, fogD: [30, 115], sun: 0xfff0bf, sunI: 3.3, sunDir: [0.35, 0.85, -0.38], hemi: [0xcdeccb, 0x8b9560, 2.1], ground: 0x8f8557, water: 0x2f7f63, expo: 1.05 },
  range: { sky: [0x4a7fae, 0xb7d3da, 0xffe9c4], fog: 0xd8dccf, fogD: [50, 160], sun: 0xffe6bd, sunI: 3.2, sunDir: [0.4, 0.8, 0.45], hemi: [0xd7e8f2, 0xa79a7c, 1.4], ground: 0xc9bd97, water: 0x2f8d98, expo: 1 },
};
const C = (h: number) => new THREE.Color(h);

class Geo { // kaupia keturkampius vienai medžiagai
  p: number[] = []; n: number[] = []; u: number[] = []; c: number[] = []; i: number[] = [];
  quad(v: number[][], n: number[], uv: number[][], col: number[][]) { const b = this.p.length / 3; for (let k = 0; k < 4; k++) { this.p.push(...v[k]); this.n.push(...n); this.u.push(...uv[k]); this.c.push(...col[k]); } if (col[0][0] + col[2][0] > col[1][0] + col[3][0]) this.i.push(b, b + 1, b + 2, b, b + 2, b + 3); else this.i.push(b + 1, b + 2, b + 3, b + 1, b + 3, b); }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}

export class MapView {
  group = new THREE.Group(); breaks = new Map<number, THREE.Object3D>(); ice = new Map<number, THREE.Mesh>(); barriers = new THREE.Group(); who = { value: new THREE.Vector3(0, -99, 0) }; water: THREE.Mesh[] = []; sun!: THREE.DirectionalLight; sway: { value: number }[] = []; theme: Theme; sky!: THREE.Mesh; sites = new Map<string, THREE.Object3D>(); private r = rng(77);
  time = { value: 0 };
  constructor(public map: MapDef, private space: Space, public quality: number) {
    this.theme = THEMES[map.theme]; const old = space.barriers; space.barriers = false; this.ground(); this.solids(); this.decor(); space.barriers = old; this.lights(); this.skyDome();
  }
  // -------------------------------------------------------------- užtemimas
  private dirs = Array.from({ length: 12 }, (_, k) => { const a = k * 2.4, y = 0.12 + ((k + 0.5) / 12) * 0.85, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  private aoc = new Map<string, number>();
  private ao(x: number, y: number, z: number, n: number[]) {
    const key = `${x.toFixed(1)},${y.toFixed(1)},${z.toFixed(1)},${n[0]},${n[1]},${n[2]}`; const h = this.aoc.get(key); if (h !== undefined) return h;
    const o = { x: clamp(x + n[0] * 0.06, 0.05, this.map.sx - 0.05), y: Math.max(0.04, y + n[1] * 0.06), z: clamp(z + n[2] * 0.06, 0.05, this.map.sz - 0.05) }; let s = 0;
    const t = Math.abs(n[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0], b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    for (const d of this.dirs) { const v = { x: t[0] * d[0] + n[0] * d[1] + b[0] * d[2], y: t[1] * d[0] + n[1] * d[1] + b[1] * d[2], z: t[2] * d[0] + n[2] * d[1] + b[2] * d[2] }; const L = this.space.ray(o, v, 3, true); s += L / 3; }
    const a = 0.34 + 0.66 * Math.pow(s / this.dirs.length, 0.85); this.aoc.set(key, a); return a;
  }
  private face(g: Geo, o: number[], a: number[], b: number[], n: number[], col: THREE.Color, uvS: number, skip?: (x: number, z: number) => boolean, fit = false) {
    const la = Math.hypot(...a), lb = Math.hypot(...b), na = Math.max(1, Math.round(la)), nb = Math.max(1, Math.round(lb / 1.2));
    const P = (i: number, j: number) => [0, 1, 2].map((k) => o[k] + (a[k] * i) / na + (b[k] * j) / nb);
    for (let i = 0; i < na; i++) { const m = P(i + 0.5, 0); if (skip?.(m[0] + n[0] * 0.5, m[2] + n[2] * 0.5)) continue; for (let j = 0; j < nb; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; const ax = Math.abs(n[1]) > 0.5; const uv = fit ? [[i / na, j / nb], [(i + 1) / na, j / nb], [(i + 1) / na, (j + 1) / nb], [i / na, (j + 1) / nb]].map(([u, v]) => [u * Math.max(1, Math.round(la / 1.8)), v * Math.max(1, Math.round(lb / 1.8))]) : q.map((v) => (ax ? [v[0] / uvS, v[2] / uvS] : [(Math.abs(n[0]) > 0.5 ? v[2] : v[0]) / uvS, v[1] / uvS])); g.quad(q, n, uv, q.map((v) => { const s = this.ao(v[0], v[1], v[2], n); return [col.r * s, col.g * s, col.b * s]; })); } }
  }
  private boxFaces(g: Geo, s: Solid, col: THREE.Color, uvS: number, o: { skip?: (x: number, z: number) => boolean; top?: THREE.Color | null; bottom?: boolean; fit?: boolean } = {}) {
    const { x0, y0, z0, x1, y1, z1 } = s, X = x1 - x0, Y = y1 - y0, Z = z1 - z0, k = o.fit;
    this.face(g, [x0, y0, z1], [X, 0, 0], [0, Y, 0], [0, 0, 1], col, uvS, o.skip, k); this.face(g, [x1, y0, z0], [-X, 0, 0], [0, Y, 0], [0, 0, -1], col, uvS, o.skip, k); this.face(g, [x1, y0, z1], [0, 0, -Z], [0, Y, 0], [1, 0, 0], col, uvS, o.skip, k); this.face(g, [x0, y0, z0], [0, 0, Z], [0, Y, 0], [-1, 0, 0], col, uvS, o.skip, k);
    if (o.top !== null) this.face(g, [x0, y1, z1], [X, 0, 0], [0, 0, -Z], [0, 1, 0], o.top ?? col, uvS, undefined, k); if (o.bottom) this.face(g, [x0, y0, z0], [X, 0, 0], [0, 0, Z], [0, -1, 0], col, uvS);
  }
  private mat(t: THREE.Texture, rough = 0.92, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) { return new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: rough, metalness: 0, ...extra }); }
  private put(g: Geo | THREE.BufferGeometry, m: THREE.Material, shadow = true) { const x = new THREE.Mesh(g instanceof Geo ? g.build() : g, m); x.castShadow = shadow; x.receiveShadow = true; x.matrixAutoUpdate = false; x.updateMatrix(); this.group.add(x); return x; }

  private ground() {
    const m = this.map, g = new Geo(), th = this.theme, base = C(th.ground), alt = C(m.theme === 'coast' ? 0xa9a566 : m.theme === 'jungle' ? 0x5f7f3a : m.theme === 'ice' ? 0xb7cfe2 : 0xa8a878), wet = C(m.theme === 'ice' ? 0x86aecb : 0x9a8558), c = new THREE.Color();
    const nz = (x: number, z: number) => (Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) + Math.sin(z * 0.27 + Math.sin(x * 0.19) * 2.4) + 2) / 4;
    const inW = (x: number, z: number, p: number) => m.water.some((w) => x > w.x0 - p && x < w.x1 + p && z > w.z0 - p && z < w.z1 + p);
    const col = (x: number, z: number) => { c.copy(base); const n = nz(x, z); if (n > 0.55) c.lerp(alt, (n - 0.55) * 1.6); if (inW(x, z, 1.1)) c.lerp(wet, 0.8); const s = this.ao(x, 0, z, [0, 1, 0]); return [c.r * s, c.g * s, c.b * s]; };
    for (let z = 0; z < m.sz; z++) for (let x = 0; x < m.sx; x++) { if (!m.open[z * m.sx + x] || m.pits.some((p) => x >= p.x0 && x < p.x1 && z >= p.z0 && z < p.z1)) continue; const v = [[x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z]]; g.quad(v, [0, 1, 0], v.map((q) => [q[0] / 5, q[2] / 5]), v.map((q) => col(q[0], q[2]))); }
    this.put(g, this.mat(m.theme === 'ice' ? tex.snow() : m.theme === 'jungle' ? tex.dirt() : tex.sand()), false);
    // bedugnės: ledo sienos žemyn į tamsą ir įtrūkęs kraštas
    if (m.pits.length) { const pg = new Geo(), W = C(0x8fc4e6), D = C(0x07131f), at = (y: number) => { const k = W.clone().lerp(D, Math.min(1, -y / 9)); return [k.r, k.g, k.b]; }; for (const p of m.pits) { const wall = (a: number[], b: number[], n: number[]) => { for (let i = 0; i < 4; i++) { const y0 = -i * 2.6, y1 = -(i + 1) * 2.6; pg.quad([[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], n, [[0, y1 / 4], [1, y1 / 4], [1, y0 / 4], [0, y0 / 4]], [at(y1), at(y1), at(y0), at(y0)]); } }; const inP = (x: number, z: number) => m.pits.some((q) => q !== p && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1); for (let x = p.x0; x < p.x1; x++) { if (!inP(x + 0.5, p.z0 - 0.5)) wall([x, p.z0], [x + 1, p.z0], [0, 0, 1]); if (!inP(x + 0.5, p.z1 + 0.5)) wall([x + 1, p.z1], [x, p.z1], [0, 0, -1]); } for (let z = p.z0; z < p.z1; z++) { if (!inP(p.x0 - 0.5, z + 0.5)) wall([p.x0, z + 1], [p.x0, z], [1, 0, 0]); if (!inP(p.x1 + 0.5, z + 0.5)) wall([p.x1, z], [p.x1, z + 1], [-1, 0, 0]); } pg.quad([[p.x0, -10.4, p.z1], [p.x1, -10.4, p.z1], [p.x1, -10.4, p.z0], [p.x0, -10.4, p.z0]], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], [0, 1, 2, 3].map(() => [D.r, D.g, D.b])); } this.put(pg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), false); }
    // vanduo
    if (m.water.length) { // visas vanduo – vienas paviršius; krantai minkštėja pagal išlietą kaukę
      const q = 4, W = Math.ceil(m.sx * q), H = Math.ceil(m.sz * q); let a = new Float32Array(W * H); for (const w of m.water) for (let z = Math.round(w.z0 * q); z < w.z1 * q; z++) for (let x = Math.round(w.x0 * q); x < w.x1 * q; x++) a[z * W + x] = 1;
      for (const st of [1, W, 1, W]) { const b = new Float32Array(W * H); for (let k = st * 3; k < a.length - st * 3; k++) { let v = 0; for (let e = -3; e <= 3; e++) v += a[k + e * st]; b[k] = v / 7; } a = b; }
      const mk = new THREE.DataTexture(new Uint8Array(a.map((v) => v * 255)), W, H, THREE.RedFormat); mk.magFilter = mk.minFilter = THREE.LinearFilter; mk.needsUpdate = true; this.own.push(mk); const th = this.theme, geo = new THREE.PlaneGeometry(m.sx, m.sz); geo.rotateX(-Math.PI / 2);
      const wm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: this.time, c: { value: C(th.water) }, s: { value: new THREE.Vector2(m.sx, m.sz) }, mk: { value: mk }, sk: { value: C(th.sky[1]) } }, vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){vU=uv; vec4 q=modelMatrix*vec4(position,1.); vW=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `uniform float t; uniform vec3 c, sk; uniform vec2 s; uniform sampler2D mk; varying vec2 vU; varying vec3 vW; float w(vec2 p){return sin(p.x*1.7+t*1.1+sin(p.y*1.3+t*.7)*1.4)*.5+sin(p.y*2.3-t*.9+sin(p.x*1.1)*1.7)*.5;} void main(){ vec2 p=vW.xz; float a=w(p),b=w(p*1.9+3.); float n=sin(p.x*2.1+sin(p.y*1.7)*1.3)*.5+sin(p.y*2.9+sin(p.x*2.3))*.5; float d=(texture2D(mk,p/s).r-.5)*2.2-.1-n*.12; if(d<0.)discard; float wv=.1+.07*sin(t*1.4+n*3.)+a*.05; float foam=smoothstep(wv+.12,wv*.4,d)*.9+smoothstep(.05,.0,abs(d-.5-.12*sin(t*.8+n*2.)-a*.08))*.28+smoothstep(.93,.99,a*.5+b*.5)*.4; vec3 v=normalize(cameraPosition-vW); float f=pow(1.-max(v.y,0.),3.); vec3 q=mix(c,sk,f*.75+.08*b); q=mix(q,vec3(1.),clamp(foam,0.,1.)*.75); gl_FragColor=vec4(q, mix(.72,.95,clamp(foam+f,0.,1.)));\n#include <colorspace_fragment>\n\n }` });
      const me = new THREE.Mesh(geo, wm); me.position.set(m.sx / 2, 0.1, m.sz / 2); this.group.add(me); this.water.push(me);
    }
  }

  private solids() {
    const m = this.map, th = m.theme, open = (x: number, z: number) => { const a = Math.floor(x), b = Math.floor(z); return a >= 0 && b >= 0 && a < m.sx && b < m.sz && !!m.open[b * m.sx + a]; }, skip = (x: number, z: number) => !open(x, z);
    const G: Record<string, Geo> = {}, geo = (k: string) => (G[k] ??= new Geo());
    const house = th === 'coast' ? [0xb5523a, 0x3a7299, 0xe0ac4c, 0x64907a, 0xd8c8a8, 0x4c7f8f] : [0xc4613f, 0x4a80ae, 0xdcc458, 0x6a94a0, 0xa9b4bd];
    // besiliečiančios sienos – vienas pastatas, viena spalva
    const group = new Map<Solid, number>(), W = m.solids.filter((s) => (s.kind === 'wall' || s.kind === 'lintel') && !(s.x0 <= 0 || s.z0 <= 0 || s.x1 >= m.sx || s.z1 >= m.sz)); let gn = 0;
    for (const s of W) { if (group.has(s)) continue; const L = [s]; group.set(s, gn); while (L.length) { const a = L.pop()!; for (const b of W) if (!group.has(b) && a.x0 <= b.x1 && a.x1 >= b.x0 && a.z0 <= b.z1 && a.z1 >= b.z0) { group.set(b, gn); L.push(b); } } gn++; }
    const low = (x: number, z: number) => open(x, z) && this.space.floor(x, z, 0.05, 9) < 0.4;
    for (const s of m.solids) {
      if (s.kind === 'barrier') { this.barrier(s); continue; }
      if (s.kind === 'break') { this.breakWall(s); continue; }
      if (s.ramp !== undefined) { this.ramp(geo('planks'), s, C(th === 'jungle' ? 0x8f8f78 : th === 'ice' ? 0x9db2c2 : 0xb58a5c)); continue; }
      const border = s.x0 <= 0 || s.z0 <= 0 || s.x1 >= m.sx || s.z1 >= m.sz, w = s.x1 - s.x0, d = s.z1 - s.z0;
      if (s.kind === 'wall' || s.kind === 'lintel') {
        const up = s.kind === 'lintel' || s.y0 > 0;
        const cap = (o: number, h: number, k: string, c: number, uv = 3) => { const t = { ...s, y0: s.y1 - 0.15, y1: s.y1 + h, x0: s.x0 - o, x1: s.x1 + o, z0: s.z0 - o, z1: s.z1 + o }; this.boxFaces(geo(k), t, C(c), uv, { bottom: true }); };
        if (border || th === 'range') {
          this.boxFaces(geo(th === 'ice' ? 'ice' : th === 'jungle' ? 'moss' : 'stone'), s, C(th === 'ice' ? 0x9cc4e2 : th === 'jungle' ? 0x9aa87f : 0xd3c19a), th === 'ice' ? 5 : 3.4, { skip, top: null, bottom: up }); cap(0.14, 0.3, th === 'ice' ? 'snowcap' : th === 'jungle' ? 'moss' : 'stone', th === 'ice' ? 0xf2f7fb : th === 'jungle' ? 0xaab58c : 0xe3d3ad); continue;
        }
        const c = C(house[group.get(s)! % house.length]);
        // visur vienodas ženklas: geltona briauna virš žemos angos, pro kurią pralenda tik žemi gyvūnai
        if (s.kind === 'lintel' && s.y0 < 1) this.boxFaces(geo('trim'), { ...s, y0: s.y0 - 0.01, y1: s.y0 + 0.16, x0: s.x0 - 0.05, x1: s.x1 + 0.05, z0: s.z0 - 0.05, z1: s.z1 + 0.05 }, C(0xffc22e), 3, { bottom: true });
        if (th === 'jungle' && !up) this.boxFaces(geo('trim'), { ...s, y0: 3.7, y1: 4.15, x0: s.x0 - 0.05, x1: s.x1 + 0.05, z0: s.z0 - 0.05, z1: s.z1 + 0.05 }, C([0xc8553a, 0x3f86a8, 0xd9a441, 0x8a5bb0, 0x4f9a6a, 0xd88aa0][group.get(s)! % 6]), 3, { bottom: true });
        if (th === 'coast') {
          if (up) this.boxFaces(geo('planks'), s, c, 2.2, { skip, top: null, bottom: true });
          else { this.boxFaces(geo('stone'), { ...s, y1: 0.9, x0: s.x0 - 0.06, x1: s.x1 + 0.06, z0: s.z0 - 0.06, z1: s.z1 + 0.06 }, C(0xb7ab96), 2.4, { skip }); this.boxFaces(geo('planks'), { ...s, y0: 0.9 }, c, 2.2, { skip, top: null }); this.facade(s, geo('trim'), low); }
          this.ridge(s, geo('thatch'));
        } else if (th === 'ice') {
          if (up) this.boxFaces(geo('metal'), s, c, 3, { skip, top: null, bottom: true }); else for (let y = 0; y < s.y1 - 0.1; y += 3) this.boxFaces(geo('metal'), { ...s, y0: y, y1: y + 3 }, y ? C(house[(group.get(s)! + 2) % house.length]) : c, 3, { skip, top: null });
          cap(0.16, 0.38, 'snowcap', 0xf2f7fb, 5);
        } else {
          this.boxFaces(geo('moss'), s, C([0xc4c3a0, 0xb2bb95, 0xcdbf9a][group.get(s)! % 3]), 4, { skip, top: null, bottom: up }); cap(0.24, 0.3, 'moss', 0xb7c295);
          if (!up) this.boxFaces(geo('moss'), { ...s, y1: 0.55, x0: s.x0 - 0.12, x1: s.x1 + 0.12, z0: s.z0 - 0.12, z1: s.z1 + 0.12 }, C(0xa3ad86), 3, { skip });
        }
        continue;
      }
      if (s.kind === 'crate') { if (th === 'ice' && (s.id % 3 !== 0)) { this.boxFaces(geo('ice'), s, C(0xc6e6f7), 2.5, {}); } else if (th === 'jungle') this.boxFaces(geo('moss'), s, C(0xb6ae8e), 2.4, {}); else this.boxFaces(geo('crate'), s, C([0xb98852, 0xa87545, 0xc49a63][s.id % 3]), 2, { fit: true }); continue; }
      if (s.kind === 'boat') { this.boat(s); continue; }
      if (s.kind === 'deck') { const dk = th === 'jungle' ? 'moss' : 'planks', c = C(th === 'jungle' ? 0xa39c7e : th === 'ice' ? 0x8fa6b8 : 0xa57c50); this.boxFaces(geo(dk), s, c, 2.2, { top: c.clone().multiplyScalar(1.12) }); continue; }
      if (s.kind === 'climb') { // laipiojama siena: lentos (ar akmuo) su virvių tinklu
        const c = C(th === 'jungle' ? 0xa39c7e : th === 'ice' ? 0x8fa6b8 : 0xa57c50); this.boxFaces(geo(th === 'jungle' ? 'moss' : 'planks'), s, c, 2.2, { top: c.clone().multiplyScalar(1.12) }); const rope = C(0xf6dc9c), e = 0.05, bar = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => this.boxFaces(geo('trim'), { id: 0, kind: '', x0, x1, y0, y1, z0, z1 }, rope, 3, { bottom: true });
        for (const [ax, f, a, b, n] of [[true, s.x0, s.z0, s.z1, -1], [true, s.x1, s.z0, s.z1, 1], [false, s.z0, s.x0, s.x1, -1], [false, s.z1, s.x0, s.x1, 1]] as const) { const q = f + n * 0.5, mid = (a + b) / 2; if (!(ax ? low(q, mid) : low(mid, q))) continue; const g0 = Math.min(f, f + n * e), g1 = Math.max(f, f + n * e); for (let k = a + 0.25; k < b; k += 0.5) ax ? bar(g0, g1, 0.05, s.y1, k - 0.03, k + 0.03) : bar(k - 0.03, k + 0.03, 0.05, s.y1, g0, g1); for (let y = 0.4; y < s.y1; y += 0.5) ax ? bar(g0, g1, y - 0.03, y + 0.03, a, b) : bar(a, b, y - 0.03, y + 0.03, g0, g1); }
        continue;
      }
      this.boxFaces(geo('stone'), s, C(0xb0a890), 2.5, {});
    }
    const T: Record<string, () => THREE.Material> = { stone: () => this.mat(tex.stone()), planks: () => this.mat(tex.planks()), crate: () => this.mat(tex.crate()), thatch: () => this.mat(tex.thatch(), 1, { side: THREE.DoubleSide }), trim: () => this.mat(tex.snow(), 0.8), ice: () => this.mat(tex.ice(), 0.22, { envMapIntensity: 0.6 }), metal: () => this.mat(tex.metal(), 0.6), snowcap: () => this.mat(tex.snow()), moss: () => this.mat(tex.moss()) };
    for (const k in G) if (G[k].i.length) this.put(G[k], T[k]());
  }
  private ramp(g: Geo, s: Solid, col: THREE.Color) {
    const h = (x: number, z: number) => rampTop(s, x, z), { x0, x1, z0, z1, y0 } = s, v = (x: number, z: number) => [x, h(x, z), z];
    const nx = s.ramp === 0 ? -(s.y1 - y0) / (x1 - x0) : s.ramp === 1 ? (s.y1 - y0) / (x1 - x0) : 0, nz = s.ramp === 2 ? -(s.y1 - y0) / (z1 - z0) : s.ramp === 3 ? (s.y1 - y0) / (z1 - z0) : 0, l = Math.hypot(nx, 1, nz), n = [nx / l, 1 / l, nz / l];
    const top = [v(x0, z1), v(x1, z1), v(x1, z0), v(x0, z0)], w = (q: number[], f = 1) => { const a = this.ao(q[0], q[1] + 0.05, q[2], [0, 1, 0]) * f; return [col.r * a, col.g * a, col.b * a]; };
    const al = s.ramp! < 2; g.quad(top, n, top.map((q) => (al ? [q[2] / 2.2, q[0] / 2.2] : [q[0] / 2.2, q[2] / 2.2])), top.map((q) => w(q, 1.12)));
    const side = (a: number[], b: number[], nn: number[]) => { const q = [[a[0], y0, a[2]], [b[0], y0, b[2]], b, a]; g.quad(q, nn, q.map((p) => [(p[0] + p[2]) / 2.2, p[1] / 2.2]), q.map((p) => w(p, 0.7))); };
    side(v(x0, z1), v(x1, z1), [0, 0, 1]); side(v(x1, z0), v(x0, z0), [0, 0, -1]); side(v(x1, z1), v(x1, z0), [1, 0, 0]); side(v(x0, z0), v(x0, z1), [-1, 0, 0]);
  }
  private roof(s: Solid, th: Geo, pl: Geo, col: THREE.Color) {
    const o = 0.7, x0 = s.x0 - o, x1 = s.x1 + o, z0 = s.z0 - o, z1 = s.z1 + o, W = x1 - x0, D = z1 - z0, y = s.y1 - 0.12, al = W >= D, H = Math.min(4.2, (al ? D : W) * 0.42), c = C(this.map.theme === 'coast' ? 0xb08a52 : 0x9a8a68), k = [c.r, c.g, c.b], d = [k, k, k, k];
    const q = (v: number[][], u: number) => { const a = new THREE.Vector3(...v[1]).sub(new THREE.Vector3(...v[0])), b = new THREE.Vector3(...v[3]).sub(new THREE.Vector3(...v[0])), n = a.cross(b).normalize(); th.quad(v, [n.x, n.y, n.z], [[0, 0], [u / 3, 0], [u / 3, 1.4], [0, 1.4]], d); };
    if (al) { const m = (z0 + z1) / 2; q([[x0, y, z1], [x1, y, z1], [x1, y + H, m], [x0, y + H, m]], W); q([[x1, y, z0], [x0, y, z0], [x0, y + H, m], [x1, y + H, m]], W); for (const [x, n] of [[s.x0, -1], [s.x1, 1]]) { const v = [[x, y, s.z1], [x, y, s.z0], [x, y + H - 0.3, m], [x, y + H - 0.3, m]]; if (n > 0) v.reverse(); pl.quad(v, [n, 0, 0], v.map((p) => [p[2] / 2.2, p[1] / 2.2]), v.map(() => [col.r, col.g, col.b])); pl.i.push(...pl.i.slice(-6).reverse()); } }
    else { const m = (x0 + x1) / 2; q([[x1, y, z1], [x1, y, z0], [m, y + H, z0], [m, y + H, z1]], D); q([[x0, y, z0], [x0, y, z1], [m, y + H, z1], [m, y + H, z0]], D); for (const [z, n] of [[s.z0, -1], [s.z1, 1]]) { const v = [[s.x0, y, z], [s.x1, y, z], [m, y + H - 0.3, z], [m, y + H - 0.3, z]]; pl.quad(v, [0, 0, n], v.map((p) => [p[0] / 2.2, p[1] / 2.2]), v.map(() => [col.r, col.g, col.b])); pl.i.push(...pl.i.slice(-6).reverse()); } }
    this.vanes.push([(s.x0 + s.x1) / 2 - (al ? W * 0.32 : 0), y + H, (s.z0 + s.z1) / 2 - (al ? 0 : D * 0.32)]);
  }
  /** Žemas dvišlaitis stogelis ant sienos. */
  private ridge(s: Solid, g: Geo) {
    const o = 0.38, x0 = s.x0 - o, x1 = s.x1 + o, z0 = s.z0 - o, z1 = s.z1 + o, W = x1 - x0, D = z1 - z0, al = W >= D, H = Math.min(1.5, (al ? D : W) * 0.4), y = s.y1 - 0.2, c = C(0xc79c5e), k = [c.r, c.g, c.b], d = [k, k, k, k];
    const q = (v: number[][], u: number) => { const a = new THREE.Vector3(...v[1]).sub(new THREE.Vector3(...v[0])), b = new THREE.Vector3(...v[3]).sub(new THREE.Vector3(...v[0])), n = a.cross(b).normalize(); g.quad(v, [n.x, n.y, n.z], [[0, 0], [u / 3, 0], [u / 3, 0.6], [0, 0.6]], d); };
    if (al) { const m = (z0 + z1) / 2; q([[x0, y, z1], [x1, y, z1], [x1, y + H, m], [x0, y + H, m]], W); q([[x1, y, z0], [x0, y, z0], [x0, y + H, m], [x1, y + H, m]], W); q([[x1, y, z1], [x1, y, z0], [x1, y + H, m], [x1, y + H, m]], D); q([[x0, y, z0], [x0, y, z1], [x0, y + H, m], [x0, y + H, m]], D); }
    else { const m = (x0 + x1) / 2; q([[x1, y, z1], [x1, y, z0], [m, y + H, z0], [m, y + H, z1]], D); q([[x0, y, z0], [x0, y, z1], [m, y + H, z1], [m, y + H, z0]], D); q([[x0, y, z1], [x1, y, z1], [m, y + H, z1], [m, y + H, z1]], W); q([[x1, y, z0], [x0, y, z0], [m, y + H, z0], [m, y + H, z0]], W); }
    q([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], W);
  }
  private spins: Spin[] = [];
  /** Žemė už sienų, jūra pietuose, keturi orientyrai ir šviesa virš Lizdų. */
  private outside() {
    const m = this.map; if (m.theme === 'range') return; const Y = m.wallH - 1.35, R = 150, sea = m.theme !== 'jungle', mat = this.mat(m.theme === 'ice' ? tex.snow() : m.theme === 'jungle' ? tex.moss() : tex.sand(), 1), g = new Geo(), c = C(m.theme === 'ice' ? 0xe6eef5 : m.theme === 'jungle' ? 0x7f9455 : 0xe0c999), k = [c.r, c.g, c.b];
    const q = (x0: number, z0: number, x1: number, z1: number) => g.quad([[x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0]], [0, 1, 0], [[x0 / 6, z1 / 6], [x1 / 6, z1 / 6], [x1 / 6, z0 / 6], [x0 / 6, z0 / 6]], [k, k, k, k]);
    q(-R, -R, m.sx + R, 0.2); q(-R, 0.2, 0.2, m.sz - 0.2); q(m.sx - 0.2, 0.2, m.sx + R, m.sz - 0.2); q(-R, m.sz - 0.2, m.sx + R, sea ? m.sz + 5 : m.sz + R); this.put(g, mat);
    if (sea) { const w = new THREE.Mesh(new THREE.PlaneGeometry(m.sx + R * 2, R), new THREE.MeshStandardMaterial({ color: this.theme.water, roughness: 0.25, metalness: 0.1 })); w.rotation.x = -Math.PI / 2; w.position.set(m.sx / 2, Y - 0.25, m.sz + 5 + R / 2); this.group.add(w); }
    this.group.add(landmarks(m, this.spins)); m.sites.forEach((s, i) => this.group.add(beam(s.x, s.z, i ? 0xa45cff : 0xffb21e, this.time)));
  }
  private vanes: number[][] = []; private own: THREE.Texture[] = [];
  /** Langai su langinėmis ir kampų lentos – tik ten, kur siena matoma. */
  private facade(s: Solid, g: Geo, open: (x: number, z: number) => boolean) {
    const W = C(0xf3ecdc), glass = C(0x2a3b46), warm = C(0xe0a552), sh = C([0x2f5a72, 0x7d2f24, 0x3e6b4f, 0xe5dcc6][s.id % 4]);
    const plate = (x: number, y: number, z: number, w: number, h: number, t: number, ax: boolean, c: THREE.Color) => { const b: Solid = { id: 0, kind: '', x0: x - (ax ? t : w / 2), x1: x + (ax ? t : w / 2), z0: z - (ax ? w / 2 : t), z1: z + (ax ? w / 2 : t), y0: y - h / 2, y1: y + h / 2 }; const q = this.ao; this.ao = () => 1; this.boxFaces(g, b, c, 4, { bottom: true }); this.ao = q; };
    const run = (ax: boolean, fix: number, a: number, b: number, out: number) => {
      let st = -1; for (let k = a; k <= b; k++) { const o = k < b && (ax ? open(fix + out * 0.5, k + 0.5) : open(k + 0.5, fix + out * 0.5)); if (o && st < 0) st = k; if (!o && st >= 0) { const L = k - st; for (const e of [st + 0.09, k - 0.09]) ax ? plate(fix, 3.4, e, 0.24, 5, 0.09, true, W) : plate(e, 3.4, fix, 0.24, 5, 0.09, false, W); if (L >= 4) { const n = Math.floor(L / 3.6); for (let i = 0; i < n; i++) { const p = st + ((i + 0.5) * L) / n, X = ax ? fix : p, Z = ax ? p : fix, lit = (s.id * 7 + i * 3) % 4 === 0; plate(X, 2.95, Z, 1.36, 1.46, 0.08, ax, W); plate(X, 2.95, Z, 1.12, 1.22, 0.1, ax, lit ? warm : glass); plate(X, 2.95, Z, 0.07, 1.22, 0.12, ax, W); plate(X, 3.1, Z, 1.12, 0.07, 0.12, ax, W); for (const e of [-1, 1]) plate(ax ? X : X + e * 0.95, 2.95, ax ? Z + e * 0.95 : Z, 0.42, 1.4, 0.1, ax, sh); } } st = -1; } }
    };
    run(false, s.z1, s.x0, s.x1, 1); run(false, s.z0, s.x0, s.x1, -1); run(true, s.x1, s.z0, s.z1, 1); run(true, s.x0, s.z0, s.z1, -1);
  }
  private boat(s: Solid) {
    const g = new Geo(), c = C(0x5b3a26), cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2, L = (s.x1 - s.x0) / 2 + 0.3, W = (s.z1 - s.z0) / 2, H = s.y1, n = 10;
    const pt = (u: number, side: number, top: boolean) => { const w = W * Math.pow(1 - Math.pow(Math.abs(u), 3.2), 0.7) * (top ? 1 : 0.62); return [cx + u * L, top ? H + Math.pow(Math.abs(u), 3) * 0.55 : 0, cz + side * w]; };
    for (let i = 0; i < n; i++) for (const sd of [1, -1]) { const u = (i / n) * 2 - 1, v = ((i + 1) / n) * 2 - 1, q = sd > 0 ? [pt(u, 1, false), pt(v, 1, false), pt(v, 1, true), pt(u, 1, true)] : [pt(v, -1, false), pt(u, -1, false), pt(u, -1, true), pt(v, -1, true)]; g.quad(q, [0, 0.2, sd * 0.98], q.map((p) => [p[0] / 2, p[1] / 1.6]), q.map((p) => { const a = p[1] < 0.1 ? 0.45 : 1; const k = p[1] > 1 ? C(0xd8d0bd) : c; return [k.r * a, k.g * a, k.b * a]; })); const t = [pt(u, sd, true), pt(v, sd, true), pt(v, 0, true), pt(u, 0, true)]; if (sd < 0) t.reverse(); t.forEach((p) => (p[1] = H)); g.quad(t, [0, 1, 0], t.map((p) => [p[2] / 2.2, p[0] / 2.2]), t.map(() => [0.36, 0.25, 0.16])); }
    this.put(g, this.mat(tex.planks(), 0.9, { side: THREE.DoubleSide }));
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.4, 8), new THREE.MeshStandardMaterial({ color: 0x6d4a2e, roughness: 0.9 })); mast.position.set(cx + 0.6, 3.6, cz); mast.castShadow = true; this.group.add(mast);
    const sail = new THREE.PlaneGeometry(3, 3.2, 8, 8), p = sail.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos((p.getX(i) / 3) * Math.PI) * Math.cos((p.getY(i) / 3.4) * Math.PI) * 0.6); sail.computeVertexNormals(); const sm = new THREE.Mesh(sail, new THREE.MeshStandardMaterial({ color: 0x8e3a2a, roughness: 1, side: THREE.DoubleSide })); sm.position.set(cx + 0.6, 4.9, cz); sm.rotation.y = Math.PI / 2; sm.castShadow = true; this.group.add(sm);
  }
  private breakWall(s: Solid) { const g = new Geo(); this.boxFaces(g, s, C(this.map.theme === 'ice' ? 0xa9917a : 0xb07a48), 2, { fit: true, bottom: true }); const m = new THREE.Mesh(g.build(), this.mat(tex.cracked())); m.castShadow = m.receiveShadow = true; this.group.add(m); this.breaks.set(s.id, m); }
  /** Pasiruošimo užtvara: beveik nematoma. Iki 3 m – šviesos linija prie žemės, prisilietus – raibuliai. */
  private barrier(s: Solid) {
    const alongX = s.x1 - s.x0 > s.z1 - s.z0, L = alongX ? s.x1 - s.x0 : s.z1 - s.z0, g = new THREE.PlaneGeometry(L, 2.6);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: this.time, who: this.who }, vertexShader: 'varying vec3 w; void main(){vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `uniform float t; uniform vec3 who; varying vec3 w; void main(){
      float d=distance(w.xz,who.xz), near=1.-smoothstep(1.6,3.,d); float line=smoothstep(.09,.03,w.y)*.8+smoothstep(.5,.0,w.y)*.12;
      float k=distance(w,who+vec3(0.,.7,0.)), touch=1.-smoothstep(.5,1.5,k); float rip=(.5+.5*sin(k*13.-t*7.))*touch*.22;
      float a=near*line+rip; if(a<.004) discard; gl_FragColor=vec4(1.,.83,.5,a);\n#include <colorspace_fragment>\n}` });
    const x = new THREE.Mesh(g, m); if (!alongX) x.rotation.y = Math.PI / 2; x.position.set((s.x0 + s.x1) / 2, 1.3, (s.z0 + s.z1) / 2); this.barriers.add(x);
  }
  addIce(s: Solid) { const g = new THREE.BoxGeometry(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0, 6, 4, 1), p = g.getAttribute('position'), r = rng(s.id); for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.9) p.setY(i, p.getY(i) + (r() - 0.3) * 0.5); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xbfeaff, roughness: 0.12, transparent: true, opacity: 0.86, map: tex.ice(), emissive: 0x2a6f92, emissiveIntensity: 0.35, flatShading: true })); m.position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2); m.castShadow = true; this.group.add(m); this.ice.set(s.id, m); }
  removeIce(id: number) { const m = this.ice.get(id); if (m) { this.group.remove(m); m.geometry.dispose(); this.ice.delete(id); } }

  // -------------------------------------------------------------- puošmenos
  private inst(g: THREE.BufferGeometry, m: THREE.Material, L: [number, number, number, number, number, THREE.Color?][], shadow = true) {
    if (!L.length) return; const x = new THREE.InstancedMesh(g, m, L.length), o = new THREE.Object3D(); L.forEach(([a, y, b, s, r, c], i) => { o.position.set(a, y, b); o.scale.setScalar(s); o.rotation.set(0, r, 0); o.updateMatrix(); x.setMatrixAt(i, o.matrix); if (c) x.setColorAt(i, c); }); x.castShadow = shadow; x.receiveShadow = true; this.group.add(x); return x;
  }
  private tree(kind: string) {
    const g: THREE.BufferGeometry[] = [], add = (q: THREE.BufferGeometry, c: number, y0 = 0.6) => { const p = q.getAttribute('position'), a: number[] = [], k = C(c); q.computeBoundingBox(); const b = q.boundingBox!, H = b.max.y - b.min.y || 1; for (let i = 0; i < p.count; i++) { const v = y0 + (1 - y0) * ((p.getY(i) - b.min.y) / H); a.push(k.r * v, k.g * v, k.b * v); } q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); q.deleteAttribute('uv'); g.push(q.toNonIndexed()); }, r = rng(kind.length + 3);
    const cone = (R: number, H: number, y: number, n = 9) => { const q = new THREE.ConeGeometry(R, H, n, 1, true); q.translate(0, y, 0); const p = q.getAttribute('position'); for (let i = 0; i < p.count; i++) if (p.getY(i) < y) { const j = 0.82 + (i % 2) * 0.3; p.setX(i, p.getX(i) * j); p.setZ(i, p.getZ(i) * j); p.setY(i, p.getY(i) - (i % 2) * 0.18); } return q; };
    if (kind === 'pine') { const t = new THREE.CylinderGeometry(0.1, 0.24, 4.6, 7); t.translate(0, 2.3, 0); add(t, 0xa3602f); for (let k = 0; k < 4; k++) { const a = r() * 6.28, d = k ? 0.75 : 0; const b = new THREE.IcosahedronGeometry(1.05 - k * 0.08, 1); b.scale(1.15, 0.55, 1.15); b.translate(Math.cos(a) * d, 4.1 + k * 0.42, Math.sin(a) * d); add(b, 0x3f6b3a, 0.45); } }
    else if (kind === 'spruce') { const t = new THREE.CylinderGeometry(0.12, 0.22, 1.6, 6); t.translate(0, 0.8, 0); add(t, 0x5a4030); for (let k = 0; k < 4; k++) add(cone(1.7 - k * 0.38, 1.9, 2 + k * 1.05), 0x2f5a4a, 0.5); for (let k = 0; k < 4; k++) add(cone(1.35 - k * 0.32, 0.9, 2.62 + k * 1.05), 0xeaf3f8, 0.75); }
    else { const t = new THREE.CylinderGeometry(0.16, 0.4, 5.4, 8); t.translate(0, 2.7, 0); add(t, 0x6b5138); for (let k = 0; k < 11; k++) { const a = (k / 11) * 6.283, q = new THREE.ConeGeometry(0.5, 3.4, 4, 3, true); const p = q.getAttribute('position'); q.scale(1, 1, 0.12); q.rotateX(Math.PI / 2); q.translate(0, 0, 1.7); for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.35 - p.getZ(i) ** 2 * 0.17); q.rotateY(a); q.translate(0, 5.3 + (k % 2) * 0.25, 0); add(q, k % 2 ? 0x4f8f3a : 0x3a7a34, 0.6); } }
    return merge(g);
  }
  private decor() {
    const m = this.map, r = this.r, th = m.theme, open = (x: number, z: number) => x >= 0 && z >= 0 && x < m.sx && z < m.sz && !!m.open[Math.floor(z) * m.sx + Math.floor(x)];
    // medžiai už sienų
    const T: [number, number, number, number, number, THREE.Color?][] = []; const kind = th === 'ice' ? 'spruce' : th === 'jungle' ? 'palm' : 'pine';
    const houses = m.solids.filter((s) => s.kind === 'wall' && !(s.x0 <= 0 || s.z0 <= 0 || s.x1 >= m.sx || s.z1 >= m.sz) && Math.min(s.x1 - s.x0, s.z1 - s.z0) >= 3);
    for (let i = 0; i < 900 && T.length < (this.quality ? 120 : 60); i++) { const x = -14 + r() * (m.sx + 28), z = -14 + r() * (m.sz + 28); let bad = th !== 'range' && ((th !== 'jungle' && z > m.sz + 3) || (Math.abs(x - m.sx / 2) < 15 && (z < 0 || z > m.sz)) || (Math.abs(z - m.sz / 2) < 13 && (x < 0 || x > m.sx))); for (let a = -1.6; a <= 1.6; a += 1.6) for (let b = -1.6; b <= 1.6; b += 1.6) if (open(x + a, z + b)) bad = true; if (bad || (th !== 'jungle' && houses.some((s) => x > s.x0 - 1 && x < s.x1 + 1 && z > s.z0 - 1 && z < s.z1 + 1)) || T.some((q) => Math.hypot(q[0] - x, q[2] - z) < 2.6)) continue; const k = 0.8 + r() * 0.3; T.push([x, m.wallH - 1.2, z, 0.9 + r() * 0.8, r() * 6, new THREE.Color(k, k, k * 0.95)]); }
    this.inst(this.tree(kind), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, side: th === 'jungle' ? THREE.DoubleSide : THREE.FrontSide }), T, false);
    // žolė (linguoja nuo vėjo)
    const blade = (h: number, n: number) => { const L: THREE.BufferGeometry[] = []; for (let k = 0; k < n; k++) { const a = r() * 6.28, d = r() * 0.24, q = new THREE.PlaneGeometry(0.07, h * (0.7 + r() * 0.5), 1, 2), p = q.getAttribute('position'); const H = h; const c: number[] = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + H * 0.45; const u = clamp(y / H, 0, 1); p.setX(i, p.getX(i) * (1 - u * 0.85)); p.setZ(i, u * u * 0.22); p.setY(i, y); const v = 0.45 + u * 0.65; c.push(v, v, v); } q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); q.deleteAttribute('uv'); q.rotateY(a); q.translate(Math.cos(a) * d, 0, Math.sin(a) * d); L.push(q.toNonIndexed()); } return merge(L); };
    const gm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }); gm.onBeforeCompile = (s) => { s.uniforms.t = this.time; s.vertexShader = 'uniform float t;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec3 iw = instanceMatrix[3].xyz; float sw = sin(t*1.7+iw.x*.6+iw.z*.4)*.13+sin(t*3.1+iw.x*1.3)*.04; transformed.x += sw*position.y*position.y*1.6; transformed.z += sw*.6*position.y*position.y;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.,1.,0.);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif'); };
    const cols = (th === 'ice' ? [0xa9b9b0, 0xc9d2c4, 0x8fa39a] : th === 'jungle' ? [0x5f8f3a, 0x7fae45, 0x4a7a35] : [0x9aa24e, 0xb9b364, 0x7f9145]).map(C), tall: typeof T = [], low: typeof T = [];
    for (const g of m.grass) { const n = (g.x1 - g.x0) * (g.z1 - g.z0) * (this.quality ? 5 : 2.6); for (let i = 0; i < n; i++) { const x = g.x0 + r() * (g.x1 - g.x0), z = g.z0 + r() * (g.z1 - g.z0); if (open(x, z) && this.space.floor(x, z, 0.1, 9) < 0.05) tall.push([x, 0, z, 0.85 + r() * 0.4, r() * 6, cols[Math.floor(r() * 3)]]); } }
    for (let i = 0; i < (this.quality ? 1500 : 500); i++) { const x = r() * m.sx, z = r() * m.sz; if (!open(x, z) || m.water.some((w) => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) || this.space.floor(x, z, 0.2, 9) > 0.05) continue; const e = !open(x + 1, z) || !open(x - 1, z) || !open(x, z + 1) || !open(x, z - 1); if (e || r() < 0.16) low.push([x, 0, z, 0.6 + r() * 0.7, r() * 6, cols[Math.floor(r() * 3)]]); }
    this.inst(blade(1.15, 13), gm, tall, false); this.inst(blade(0.4, 8), gm, low, false);
    // akmenukai / kriauklės
    const st: typeof T = []; for (let i = 0; i < 420; i++) { const x = r() * m.sx, z = r() * m.sz; if (open(x, z) && this.space.floor(x, z, 0.1, 9) < 0.02) st.push([x, 0, z, 0.05 + r() * r() * 0.22, r() * 6, C([0xb9ae9a, 0x9d978c, 0xd8cdb6, 0xe0a13c][r() < 0.06 ? 3 : Math.floor(r() * 3)])]); }
    const pg = new THREE.DodecahedronGeometry(1, 0); pg.scale(1, 0.6, 0.8); this.inst(pg, new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }), st, false);
    // vėtrungės
    if (this.vanes.length) { const L: THREE.BufferGeometry[] = [], add = (q: THREE.BufferGeometry, c: number) => { const k = C(c), a: number[] = []; for (let i = 0; i < q.getAttribute('position').count; i++) a.push(k.r, k.g, k.b); q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); q.deleteAttribute('uv'); L.push(q.index ? q.toNonIndexed() : q); }; const b = (w: number, h: number, d: number, x: number, y: number, c: number) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y, 0); add(q, c); }; b(0.09, 2.2, 0.09, 0, 1, 0x3a2a20); b(1.7, 0.62, 0.06, 0.9, 1.75, 0xb03a2a); b(1.7, 0.2, 0.07, 0.9, 1.75, 0xf2ead8); b(0.5, 0.5, 0.05, 2, 1.75, 0x2f5a80); b(1.7, 0.08, 0.08, 0.9, 2.1, 0x2a211b); for (let k = 0; k < 4; k++) b(0.1, 0.34, 0.06, 0.3 + k * 0.42, 2.28, k % 2 ? 0xe0a13c : 0x2f5a80); this.inst(merge(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), this.vanes.map(([x, y, z], i) => [x, y - 0.2, z, 1, 0.5 + (i % 3) * 0.12])); }
    for (const s of m.sites) this.nest(s);
    this.garlands(); this.walls(open); this.outside();
  }
  /** Vėliavėlės virš Lizdų: šiaurinis – geltonas, pietinis – violetinis. Pagal jas lengva susigaudyti iš toli. */
  private garlands() {
    const L: [number, number, number, number, number, THREE.Color?][] = [], pts: number[] = [], sag = 1.1;
    this.map.sites.forEach((s, i) => { const col = [C(i ? 0x8f5bd0 : 0xffc22e), C(0xfaf3e2)]; for (const a of [0.5, 2.2]) { const y = 5.75, o = { x: s.x, y, z: s.z }, f = this.space.ray(o, { x: Math.cos(a), y: 0, z: Math.sin(a) }, 30), b = this.space.ray(o, { x: -Math.cos(a), y: 0, z: -Math.sin(a) }, 30), T = f + b, n = Math.round(T / 0.8); let p: number[] | null = null; for (let k = 0; k <= n; k++) { const u = k / n, d = u * T - b, q = [s.x + Math.cos(a) * d, y - sag * 4 * u * (1 - u), s.z + Math.sin(a) * d]; if (p) pts.push(...p, ...q); p = q; if (k && k < n) L.push([q[0], q[1], q[2], 1, -a, col[k % 2]]); } } });
    if (!L.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.3, 0, 0, 0.3, 0, 0, 0, -0.72, 0], 3)); g.computeVertexNormals(); this.inst(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1 }), L); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); this.group.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4a3a2a })));
  }
  /** Sienų puošmenos: žibintai, plūdurai ir tinklai pajūryje, vijokliai šventykloje. */
  private walls(open: (x: number, z: number) => boolean) {
    const m = this.map, th = m.theme, r = rng(41), lamp: [number, number, number, number, number, THREE.Color?][] = [], deco: typeof lamp = [];
    for (const s of m.solids) { if (s.kind !== 'wall') continue;
      for (const [ax, f, a, b, n] of [[true, s.x0, s.z0, s.z1, -1], [true, s.x1, s.z0, s.z1, 1], [false, s.z0, s.x0, s.x1, -1], [false, s.z1, s.x0, s.x1, 1]] as const) for (let k = a + 1.2; k < b - 0.6; k += 2.4) {
        const x = ax ? f + n * 0.02 : k, z = ax ? k : f + n * 0.02, ox = ax ? f + n * 0.6 : k, oz = ax ? k : f + n * 0.6; if (!open(ox, oz) || this.space.floor(ox, oz, 0.1, 9) > 0.4) continue; const ry = ax ? (n > 0 ? 0 : Math.PI) : n > 0 ? -Math.PI / 2 : Math.PI / 2, q = r();
        if (q < 0.13) lamp.push([x, 3.9, z, 1, ry]); else if (q < (th === 'jungle' ? 0.62 : th === 'ice' ? 0.13 : 0.26)) deco.push([x, th === 'jungle' ? 5.6 : 1.9, z, 0.8 + r() * 0.5, ry, th === 'jungle' ? C([0x7fb045, 0x5f9438, 0x94b850][Math.floor(r() * 3)]) : undefined]); } }
    const paint = (L: [THREE.BufferGeometry, number][]) => merge(L.map(([g, c]) => { const k = C(c), a: number[] = [], h = g.index ? g.toNonIndexed() : g; for (let i = 0; i < h.getAttribute('position').count; i++) a.push(k.r, k.g, k.b); h.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); h.deleteAttribute('uv'); return h; }));
    const box = (w: number, h: number, d: number, x: number, y: number, z: number) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; };
    this.inst(paint([[box(0.5, 0.07, 0.07, 0.25, 0.3, 0), 0x2b221c], [box(0.3, 0.06, 0.3, 0.42, 0.22, 0), 0x2b221c], [box(0.3, 0.05, 0.3, 0.42, -0.24, 0), 0x2b221c]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), lamp);
    this.inst(box(0.22, 0.4, 0.22, 0.42, -0.01, 0), new THREE.MeshStandardMaterial({ color: 0xffb648, emissive: 0xff9a2a, emissiveIntensity: 1.6 }), lamp, false);
    if (th === 'jungle') { const L: [THREE.BufferGeometry, number][] = []; for (let v = 0; v < 6; v++) { const z = (v - 2.5) * 0.3 + (r() - 0.5) * 0.2, len = 1.2 + r() * 2.3; L.push([box(0.03, len, 0.03, 0.06, -len / 2, z), 0x8a9a60]); for (let y = 0.1; y < len; y += 0.17) { const g = new THREE.PlaneGeometry(0.24, 0.2); g.rotateY(Math.PI / 2 + (r() - 0.5)); g.rotateX((r() - 0.5) * 1.2); g.translate(0.1 + r() * 0.08, -y, z + (r() - 0.5) * 0.26); L.push([g, r() < 0.5 ? 0xffffff : 0xcfe0b0]); } } this.inst(paint(L), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), deco, false); }
    else if (deco.length) { const t = (a: number, c: number): [THREE.BufferGeometry, number] => { const g = new THREE.TorusGeometry(0.42, 0.11, 6, 3, Math.PI / 4 + 0.01); g.rotateZ(a); g.rotateY(Math.PI / 2); g.translate(0.1, 0, 0); return [g, c]; }; this.inst(paint(Array.from({ length: 8 }, (_, k) => t((k * Math.PI) / 4, k % 2 ? 0xf4ecdc : 0xc9402c))), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), deco); }
  }
  private nest(s: { id: string; x: number; z: number; x0: number; x1: number; z0: number; z1: number }) {
    const r = rng(s.id.charCodeAt(0)), L: [number, number, number, number, number, THREE.Color?][] = []; const g = new THREE.Group(); void L;
    const sticks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.05, 1.7, 5), new THREE.MeshStandardMaterial({ roughness: 1 }), 170), o = new THREE.Object3D(), c = new THREE.Color();
    for (let i = 0; i < 170; i++) { const a = r() * 6.283, d = 1.5 + r() * 0.5, y = 0.05 + r() * 0.24 * (2 - Math.abs(d - 1.75) * 3); o.position.set(Math.cos(a) * d, y, Math.sin(a) * d); o.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.4, 0, a + (r() - 0.5) * 0.8, 'YXZ'); o.rotation.set(0, 0, 0); o.rotateY(-a + (r() - 0.5) * 0.7); o.rotateX(Math.PI / 2 + (r() - 0.5) * 0.35); o.scale.setScalar(0.7 + r() * 0.5); o.updateMatrix(); sticks.setMatrixAt(i, o.matrix); sticks.setColorAt(i, c.setHex([0x7a5a3a, 0x9a764c, 0x5f452e, 0xb08f5f][Math.floor(r() * 4)])); } sticks.castShadow = sticks.receiveShadow = true; g.add(sticks); g.position.set(s.x, 0, s.z); this.group.add(g); this.sites.set(s.id, g);
    // zonos riba ir raidė ant žemės
    const cv = document.createElement('canvas'), W = s.x1 - s.x0, H = s.z1 - s.z0, S = 48; cv.width = W * S; cv.height = H * S; const x = cv.getContext('2d')!; x.strokeStyle = 'rgba(255,190,80,.95)'; x.lineWidth = 9; x.setLineDash([42, 26]); x.strokeRect(12, 12, cv.width - 24, cv.height - 24); x.setLineDash([]); x.font = `900 ${S * 2.6}px "Big Shoulders Variable", sans-serif`; x.fillStyle = 'rgba(255,190,80,.9)'; x.textAlign = 'center'; for (const [px, py] of [[1.3, 2.3], [W - 1.3, H - 0.5]]) x.fillText(s.id, px * S, py * S);
    const t = new THREE.CanvasTexture(cv); this.own.push(t); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const d = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); d.rotation.x = -Math.PI / 2; d.position.set((s.x0 + s.x1) / 2, 0.025, (s.z0 + s.z1) / 2); this.group.add(d);
  }
  private lights() {
    const th = this.theme; this.group.add(new THREE.HemisphereLight(th.hemi[0], th.hemi[1], th.hemi[2])); const s = this.sun = new THREE.DirectionalLight(th.sun, th.sunI); this.group.add(s, s.target, this.barriers);
    if (this.quality > 0) { s.castShadow = true; const q = this.quality > 1 ? 2048 : 1024, R = this.quality > 1 ? 34 : 28; s.shadow.mapSize.set(q, q); Object.assign(s.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 110 }); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.05; s.shadow.radius = 2.5; }
  }
  private skyDome() {
    const t = this.theme; this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(t.sky[0]) }, b: { value: C(t.sky[1]) }, c: { value: C(t.sky[2]) }, s: { value: new THREE.Vector3(...t.sunDir).normalize() }, t: this.time }, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `uniform vec3 a,b,c,s; uniform float t; varying vec3 d; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ vec3 q=normalize(d); float y=max(q.y,0.); vec3 k=mix(c,b,smoothstep(0.,.22,y)); k=mix(k,a,smoothstep(.18,.85,y)); float g=max(dot(q,s),0.); k+=vec3(1.,.8,.5)*(pow(g,900.)*4.+pow(g,24.)*.25); vec2 u=q.xz/(q.y+.12)*1.4+t*.006; float f=n(u)*.5+n(u*2.1)*.28+n(u*4.3)*.15+n(u*9.)*.07; float cl=smoothstep(.52,.78,f)*smoothstep(.02,.2,y); k=mix(k,vec3(1.,.97,.92),cl*.72); gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n\n}` })); this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.group.add(this.sky);
  }
  update(t: number, focus: THREE.Vector3) {
    this.time.value = t; for (const s of this.spins) s.o.rotation[s.ax] = t * s.v; const d = this.theme.sunDir, l = Math.hypot(...d), sn = (v: number) => Math.round(v * 2) / 2; this.sun.target.position.set(sn(focus.x), 0, sn(focus.z)); this.sun.position.set(this.sun.target.position.x + (d[0] / l) * 55, (d[1] / l) * 55, this.sun.target.position.z + (d[2] / l) * 55); this.sun.target.updateMatrixWorld();
  }
  dispose() { this.group.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const q = m.material as THREE.Material | undefined; if (q && !Array.isArray(q)) q.dispose(); }); this.sun.shadow.map?.dispose(); for (const t of this.own) t.dispose(); }
}
export function merge(L: THREE.BufferGeometry[]) {
  const out = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { let n = 0; for (const g of L) { if (!g.getAttribute(k) && k === 'normal') g.computeVertexNormals(); n += g.getAttribute(k).array.length; } const a = new Float32Array(n); let o = 0; for (const g of L) { a.set(g.getAttribute(k).array as Float32Array, o); o += g.getAttribute(k).array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, 3)); } return out;
}
