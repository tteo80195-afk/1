import * as THREE from 'three';
import type { Skin } from '../../../shared/skins.ts';

export type Tag = 'body' | 'belly' | 'accent' | 'dark' | 'claw' | 'eye' | 'white' | 'acc' | 'gum' | 'pupil' | 'gem' | 'mane0' | 'mane1' | 'mane2' | 'nose';
type P = [number, number, number];
export interface Sec { p: P; r: [number, number]; b: string | [string, string, number]; t?: Tag }

const hash = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x: number, y: number, z: number) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t: number) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const l = (a: number, b: number, t: number) => a + (b - a) * t, h = (i: number, j: number, k: number) => hash(X + i, Y + j, Z + k);
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w);
};

/** Surenka gyvūno dalis į vieną tinklelį su kaulais: vienas piešimo kvietimas visam gyvūnui. */
export class Rig {
  bones: { name: string; parent: string | null; at: P }[] = [];
  idx = new Map<string, number>();
  pos: number[] = []; nor: number[] = []; si: number[] = []; sw: number[] = []; ind: number[] = []; tag: Tag[] = []; loc: number[] = [];
  blotch = 0; // dėmių žingsnis metrais (0 – be dėmių)
  bone(name: string, parent: string | null, at: P) { this.idx.set(name, this.bones.length); this.bones.push({ name, parent, at }); return this; }
  private emit(g: { p: number[]; i: number[] }, w: (k: number) => string | [string, string, number], t: (k: number) => Tag) {
    const base = this.pos.length / 3, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); geo.setIndex(g.i); geo.computeVertexNormals();
    const n = geo.getAttribute('normal');
    for (let k = 0; k < g.p.length / 3; k++) {
      this.pos.push(g.p[k * 3], g.p[k * 3 + 1], g.p[k * 3 + 2]); this.nor.push(n.getX(k), n.getY(k), n.getZ(k));
      const b = w(k); const B = (s: string) => { const i = this.idx.get(s); if (i === undefined) throw new Error('nėra kaulo ' + s); return i; };
      if (typeof b === 'string') { this.si.push(B(b), 0, 0, 0); this.sw.push(1, 0, 0, 0); } else { this.si.push(B(b[0]), B(b[1]), 0, 0); this.sw.push(1 - b[2], b[2], 0, 0); }
      this.tag.push(t(k));
    }
    for (const i of g.i) this.ind.push(base + i);
  }
  /** Kūnas iš elipsinių pjūvių išilgai kelio. jag – kas antras taškas išsikiša (karčiai, kailis). */
  loft(S: Sec[], o: { n?: number; t?: Tag; jag?: number; belly?: number; up?: P; flat?: boolean; smooth?: number } = {}) {
    const n = o.n ?? 12, sub = o.smooth ?? 2, up0 = new THREE.Vector3(...(o.up ?? [0, 1, 0]));
    // Catmull-Rom tankinimas
    const secs: { p: THREE.Vector3; r: [number, number]; b: string | [string, string, number]; t: Tag }[] = [];
    const g = (i: number) => S[Math.max(0, Math.min(S.length - 1, i))];
    const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < sub; k++) {
      const t = k / sub, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      const bb = (s: Sec): [string, string, number] => (typeof s.b === 'string' ? [s.b, s.b, 0] : s.b);
      let w: string | [string, string, number] = b.b;
      if (t > 0) { const x = bb(b), y = bb(c); const bx = x[2] > 0.5 ? x[1] : x[0], by = y[2] > 0.5 ? y[1] : y[0]; w = bx === by ? bx : [bx, by, t]; }
      secs.push({ p: new THREE.Vector3(cr(a.p[0], b.p[0], c.p[0], d.p[0], t), cr(a.p[1], b.p[1], c.p[1], d.p[1], t), cr(a.p[2], b.p[2], c.p[2], d.p[2], t)), r: [Math.max(0.004, cr(a.r[0], b.r[0], c.r[0], d.r[0], t)), Math.max(0.004, cr(a.r[1], b.r[1], c.r[1], d.r[1], t))], b: w, t: (t < 0.5 ? b.t : c.t) ?? o.t ?? 'body' });
    }
    const L = S[S.length - 1]; secs.push({ p: new THREE.Vector3(...L.p), r: L.r, b: L.b, t: L.t ?? o.t ?? 'body' });
    const p: number[] = [], ix: number[] = [], bs: (string | [string, string, number])[] = [], ts: Tag[] = [];
    const T = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3();
    secs.forEach((s, i) => {
      T.copy(secs[Math.min(secs.length - 1, i + 1)].p).sub(secs[Math.max(0, i - 1)].p).normalize();
      R.crossVectors(T, up0); if (R.lengthSq() < 1e-4) R.set(0, 0, 1); R.normalize(); U.crossVectors(R, T).normalize();
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2, j = o.jag ? 1 + (k % 2 ? o.jag : -o.jag) * (0.6 + hash(i, k, 3) * 0.8) : 1, c = Math.cos(a) * s.r[1] * j, q = Math.sin(a) * s.r[0] * j;
        p.push(s.p.x + R.x * c + U.x * q, s.p.y + R.y * c + U.y * q, s.p.z + R.z * c + U.z * q);
        bs.push(s.b); ts.push(o.belly !== undefined && Math.sin(a) < o.belly && s.t === 'body' ? 'belly' : s.t);
      }
    });
    for (let i = 0; i < secs.length - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + ((k + 1) % n), c = a + n, d = b + n; ix.push(a, c, b, b, c, d); }
    for (const e of [0, secs.length - 1]) { // uždengiame galus
      const c = p.length / 3, s = secs[e]; p.push(s.p.x, s.p.y, s.p.z); bs.push(s.b); ts.push(s.t);
      for (let k = 0; k < n; k++) { const a = e * n + k, b = e * n + ((k + 1) % n); if (e === 0) ix.push(c, a, b); else ix.push(c, b, a); }
    }
    this.emit({ p, i: ix }, (k) => bs[k], (k) => ts[k]); return this;
  }
  ball(c: P, r: P, b: string, t: Tag, seg = 8, rot?: P) {
    const g = new THREE.SphereGeometry(1, seg, Math.max(4, Math.round(seg * 0.7))); g.scale(...r); if (rot) { g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]); } g.translate(...c); return this.geo(g, b, t);
  }
  cone(a: P, b: P, r: number, bn: string, t: Tag, seg = 6, r2 = 0.002) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
    const g = new THREE.CylinderGeometry(r2, r, L, seg, 1); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(...a); return this.geo(g, bn, t);
  }
  /** Plokščia plunksna / lapas: rombas nuo a iki b, plotis w kryptimi side. */
  blade(a: P, b: P, w: number, side: P, bn: string, t: Tag, th = 0.012) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), S = new THREE.Vector3(...side).normalize().multiplyScalar(w), N = new THREE.Vector3().crossVectors(B.clone().sub(A), S).normalize().multiplyScalar(th), M = A.clone().lerp(B, 0.62), Q = A.clone().lerp(B, 0.1);
    const v = [A.clone().addScaledVector(S, 0.35), Q.clone().addScaledVector(S, 0.7), M.clone().add(S), B, M.clone().sub(S), A.clone().addScaledVector(S, -0.35)];
    const p: number[] = [], ix: number[] = []; for (const sgn of [1, -1]) for (const q of v) p.push(q.x + N.x * sgn, q.y + N.y * sgn, q.z + N.z * sgn);
    for (let k = 1; k < 5; k++) { ix.push(0, k, k + 1); ix.push(6, 6 + k + 1, 6 + k); } for (let k = 0; k < 6; k++) { const j = (k + 1) % 6; ix.push(k, 6 + k, j, j, 6 + k, 6 + j); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return this.geo(g, bn, t);
  }
  geo(g: THREE.BufferGeometry, b: string, t: Tag) {
    const a = g.getAttribute('position'), p: number[] = []; for (let i = 0; i < a.count; i++) p.push(a.getX(i), a.getY(i), a.getZ(i));
    this.emit({ p, i: [...(g.getIndex()!.array as Uint16Array)] }, () => b, () => t); return this;
  }
  build(skin: Skin): THREE.BufferGeometry {
    const n = this.pos.length / 3, col = new Float32Array(n * 3), glow = new Float32Array(n), c = new THREE.Color(), d = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const x = this.pos[i * 3], y = this.pos[i * 3 + 1], z = this.pos[i * 3 + 2], t = this.tag[i]; let g = 0;
      const mane = t === 'mane0' ? c.setHex(skin.accent).lerp(d.setHex(skin.body), 0.62).getHex() : t === 'mane1' ? c.setHex(skin.accent).lerp(d.setHex(skin.body), 0.22).getHex() : t === 'mane2' ? c.setHex(skin.accent).lerp(d.setHex(skin.dark), 0.5).getHex() : 0; // karčiai: prie snukio šviesūs, gale tamsūs
      const base = { mane0: mane, mane1: mane, mane2: mane, nose: 0xc46a62, body: skin.body, belly: skin.belly, accent: skin.accent, dark: skin.dark, claw: skin.claw, eye: skin.eye, white: 0xf6f0e4, acc: skin.ac, gum: 0xb5525a, pupil: 0x0a0808, gem: 0xffa726 }[t];
      c.setHex(base);
      if (t === 'body' || t === 'accent') {
        d.setHex(skin.pc); let m = 0; const w = t === 'accent' ? 0.35 : 1;
        switch (skin.pat) {
          case 'plain': m = noise(x * 5, y * 5, z * 5) * 0.55; break;
          case 'stripes': m = Math.sin(x * 15 + noise(x * 4, y * 4, z * 4) * 4) > 0.35 ? 1 : 0; break;
          case 'bands': m = Math.sin(x * 11) > 0.45 ? 1 : 0; break;
          case 'spots': m = noise(x * 5.5 + 3, y * 7, z * 7) > 0.6 ? 1 : 0; break;
          case 'diamonds': m = Math.abs(((x * 2.6) % 1 + 1) % 1 - 0.5) + Math.abs(z) * 2 < 0.36 ? 1 : 0; break;
          case 'marble': m = Math.pow(1 - Math.abs(Math.sin(x * 4 + noise(x * 3, y * 3, z * 3) * 7)), 4); if (skin.glow) g = m * 0.8; break;
          case 'frost': m = Math.min(1, Math.max(0, (y - 0.6) * 1.2) + noise(x * 9, y * 9, z * 9) * 0.5); break;
          case 'runes': m = Math.abs(Math.sin(x * 9 + Math.floor(y * 6) * 2.1)) > 0.93 || Math.abs(Math.sin(y * 13 + Math.floor(x * 5))) > 0.985 ? 1 : 0; g = m; break;
          case 'galaxy': m = hash(Math.round(x * 24), Math.round(y * 24), Math.round(z * 24)) > 0.9 ? 1 : 0; g = m; break;
        }
        c.lerp(d, m * w);
      }
      if (this.blotch && t === 'body') { const L = this.blotch, o = z > 0 ? 0 : 0.5, h = Math.abs((((x / L) + o) % 1 + 1) % 1 - 0.5), v = (h / 0.3) ** 2 + ((Math.abs(z) - 0.17) / 0.12) ** 2; if (y > 0.36 && v < 1) c.setHex(v > 0.55 ? skin.accent : skin.dark); } // anakondos dėmės
      if (t === 'eye' && skin.glow) g = 0.8; if (t === 'gem') g = 0.5; if (t === 'accent' && skin.glow) g = 0.35;
      const v = 0.93 + hash(i, 1, 2) * 0.09; c.multiplyScalar(t === 'eye' || t === 'pupil' ? 1 : v);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; glow[i] = g;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.ind);
    return g;
  }
  skeleton() {
    const out: THREE.Bone[] = [];
    this.bones.forEach((b) => { const o = new THREE.Bone(); o.name = b.name; const p = b.parent ? this.bones[this.idx.get(b.parent)!].at : [0, 0, 0]; o.position.set(b.at[0] - p[0], b.at[1] - p[1], b.at[2] - p[2]); if (b.parent) out[this.idx.get(b.parent)!].add(o); out.push(o); });
    return out;
  }
}

export interface AnimalMat extends THREE.MeshStandardMaterial { u: { rim: { value: THREE.Color }; rimP: { value: number }; flash: { value: number }; tint: { value: THREE.Color }; tintA: { value: number } } }
export function animalMaterial(): AnimalMat {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 }) as AnimalMat;
  m.u = { rim: { value: new THREE.Color(0xffffff) }, rimP: { value: 0.35 }, flash: { value: 0 }, tint: { value: new THREE.Color(0xffffff) }, tintA: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uRim: m.u.rim, uRimP: m.u.rimP, uFlash: m.u.flash, uTint: m.u.tint, uTintA: m.u.tintA });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform vec3 uRim, uTint; uniform float uRimP, uFlash, uTintA;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uTint, uTintA);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat rimF = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.6);\ntotalEmissiveRadiance += uRim * rimF * uRimP + diffuseColor.rgb * vGlow * 1.6 + vec3(uFlash);');
  };
  m.customProgramCacheKey = () => 'animal';
  return m;
}
