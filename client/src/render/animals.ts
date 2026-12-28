import * as THREE from 'three';
import type { AnimalId } from '../../../shared/animals.ts';
import { skinOf, type Skin } from '../../../shared/skins.ts';
import { animalMaterial, Rig, type AnimalMat, type Sec, type Tag } from './rig.ts';

type P = [number, number, number];
export type RigKind = 'quad' | 'snake' | 'bird' | 'frog';
export interface Model { rig: Rig; kind: RigKind; legs?: { len: number }; snake?: { n: number; seg: number }; muzzle: P; scale: number; height: number }

const sec = (x: number, y: number, rv: number, rh: number, b: Sec['b'], t?: Tag, z = 0): Sec => ({ p: [x, y, z], r: [rv, rh], b, t });
const both = (f: (s: 1 | -1) => void) => { f(1); f(-1); };

interface LegO { at: P; knee: P; ankle: P; foot: number; r: [number, number, number]; t?: Tag; ft?: Tag; claws?: number; clawL?: number; splay?: number }
function leg(r: Rig, n: string, par: string, o: LegO) {
  r.bone(n + 'u', par, o.at).bone(n + 'l', n + 'u', o.knee).bone(n + 'f', n + 'l', o.ankle);
  const t = o.t ?? 'body', ft = o.ft ?? t, sz = Math.sign(o.at[2]) || 1, sp = (o.splay ?? 0) * sz;
  r.loft([
    { p: [o.at[0], o.at[1] + o.r[0] * 0.5, o.at[2] * 0.8], r: [o.r[0] * 0.8, o.r[0] * 0.55], b: n + 'u', t }, { p: o.at, r: [o.r[0], o.r[0] * 0.72], b: n + 'u', t },
    { p: [(o.at[0] + o.knee[0]) / 2, (o.at[1] + o.knee[1]) / 2, (o.at[2] + o.knee[2]) / 2], r: [(o.r[0] + o.r[1]) * 0.5, (o.r[0] + o.r[1]) * 0.42], b: n + 'u', t },
    { p: o.knee, r: [o.r[1], o.r[1]], b: [n + 'u', n + 'l', 0.5], t }, { p: o.ankle, r: [o.r[2], o.r[2]], b: [n + 'l', n + 'f', 0.5], t: ft },
    { p: [o.ankle[0] + 0.01, o.ankle[1] * 0.45, o.ankle[2]], r: [o.r[2] * 1.05, o.r[2] * 1.05], b: n + 'f', t: ft },
  ], { n: 8, up: [1, 0, 0] });
  const fx = o.ankle[0] + o.foot * 0.3, h = Math.max(0.035, o.ankle[1] * 0.42);
  r.ball([fx, h, o.ankle[2] + sp * 0.5], [o.foot * 0.62, h, o.r[2] * 1.5], n + 'f', ft, 9);
  for (let k = 0; k < (o.claws ?? 0); k++) { const z = o.ankle[2] + (k - (o.claws! - 1) / 2) * o.r[2] * 0.85, x = fx + o.foot * 0.5; r.cone([x, h * 0.8, z], [x + (o.clawL ?? 0.07), 0.01, z + sp * 0.2], 0.018 + o.r[2] * 0.1, n + 'f', 'claw', 5); }
}
function eyes(r: Rig, x: number, y: number, z: number, s: number, b = 'head', slit = false) {
  both((q) => { r.ball([x, y, z * q], [s, s, s * 0.8], b, 'eye', 8); r.ball([x + s * 0.55, y, z * q + q * s * 0.42], slit ? [s * 0.42, s * 0.8, s * 0.35] : [s * 0.5, s * 0.55, s * 0.45], b, 'pupil', 6); });
}
function quadBones(r: Rig, o: { hips: P; chest: P; neck: P; head: P; jaw: P; tail: P[] }) {
  r.bone('root', null, [0, 0, 0]).bone('body', 'root', [0, o.chest[1], 0]).bone('hips', 'body', o.hips).bone('chest', 'body', o.chest).bone('neck', 'chest', o.neck).bone('head', 'neck', o.head).bone('jaw', 'head', o.jaw);
  o.tail.forEach((p, i) => r.bone('tail' + i, i ? 'tail' + (i - 1) : 'hips', p));
}
/** Priedai (karūna, šalikas, šarvai...) – skiriasi pagal išvaizdą. */
function accessory(r: Rig, s: Skin, h: { head: P; hr: number; neck: P; nr: number; back: P; br: number; hb?: string; nb?: string; bb?: string }) {
  const hb = h.hb ?? 'head', nb = h.nb ?? 'neck', bb = h.bb ?? 'chest', [x, y] = h.head, R = h.hr;
  const ring = (c: P, rad: number, tube: number, b: string, t: Tag, tilt = 0) => { const g = new THREE.TorusGeometry(rad, tube, 6, 16); g.rotateY(Math.PI / 2); g.rotateZ(tilt); g.translate(...c); r.geo(g, b, t); };
  switch (s.acc) {
    case 'crown': { const g = new THREE.TorusGeometry(R * 0.55, R * 0.09, 5, 14); g.rotateX(Math.PI / 2); g.translate(x, y + R * 0.9, 0); r.geo(g, hb, 'acc'); for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2, c = Math.cos(a) * R * 0.55, q = Math.sin(a) * R * 0.55; r.cone([x + c, y + R * 0.9, q], [x + c * 1.25, y + R * 1.5, q * 1.25], R * 0.15, hb, 'acc', 4); r.ball([x + c * 1.27, y + R * 1.53, q * 1.27], [R * 0.07, R * 0.07, R * 0.07], hb, 'gem', 5); } break; }
    case 'scarf': ring(h.neck, h.nr * 1.05, h.nr * 0.24, nb, 'acc', 0.5); ring([h.neck[0] + h.nr * 0.12, h.neck[1] - h.nr * 0.2, 0], h.nr * 1.08, h.nr * 0.18, nb, 'acc', 0.35); r.blade([h.neck[0] - h.nr * 0.3, h.neck[1] + h.nr * 0.1, h.nr * 1.05], [h.neck[0] - h.nr * 2.2, h.neck[1] - h.nr * 0.9, h.nr * 1.5], h.nr * 0.3, [0, 0.3, 1], nb, 'acc', 0.02); break;
    case 'amber': ring(h.neck, h.nr * 1.02, h.nr * 0.07, nb, 'dark', 0.45); for (let k = -2; k <= 2; k++) { const a = -Math.PI / 2 + k * 0.42; r.ball([h.neck[0] + h.nr * 0.55 + Math.abs(k) * -0.03, h.neck[1] + Math.sin(a) * h.nr * 1.08, Math.cos(a) * h.nr * 1.08], [h.nr * (k ? 0.17 : 0.26), h.nr * (k ? 0.17 : 0.3), h.nr * (k ? 0.17 : 0.24)], nb, 'gem', 6); } break;
    case 'armor': { for (let k = 0; k < 3; k++) { const q = h.back[0] + h.br * (0.55 - k * 0.72), g = new THREE.CylinderGeometry(h.br * 1.14, h.br * 1.1, h.br * 0.66, 12, 1, true, -Math.PI * 0.42, Math.PI * 0.84); g.rotateZ(Math.PI / 2); g.rotateX(0); const o = new THREE.Matrix4().makeRotationX(0); g.applyMatrix4(o); const p = g.getAttribute('position'); let my = 0; for (let i = 0; i < p.count; i++) my += p.getY(i); if (my < 0) g.rotateX(Math.PI); g.translate(q, h.back[1], 0); r.geo(g, k < 2 ? bb : 'hips', 'acc'); r.cone([q, h.back[1] + h.br * 1.05, 0], [q - h.br * 0.15, h.back[1] + h.br * 1.55, 0], h.br * 0.16, k < 2 ? bb : 'hips', 'claw', 5); } r.ball([x + R * 0.35, y + R * 0.72, 0], [R * 0.55, R * 0.28, R * 0.62], hb, 'acc', 8); break; }
    case 'flowers': for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI - 0.2, cx = x - R * 0.1, cy = y + Math.sin(a) * R * 0.95, cz = Math.cos(a) * R * 0.95; for (let j = 0; j < 5; j++) { const b = (j / 5) * Math.PI * 2; r.ball([cx + Math.cos(b) * R * 0.14, cy + Math.sin(b) * R * 0.14, cz], [R * 0.12, R * 0.12, R * 0.09], hb, 'acc', 5); } r.ball([cx + R * 0.05, cy, cz], [R * 0.1, R * 0.1, R * 0.12], hb, 'gem', 5); } break;
    case 'leaves': for (let k = 0; k < 9; k++) { const a = (k / 8) * Math.PI, cz = Math.cos(a) * R * 0.95, cy = y + Math.sin(a) * R * 0.9; r.blade([x, cy, cz], [x - R * 0.35, cy + Math.sin(a) * R * 0.55 + R * 0.1, cz * 1.5], R * 0.2, [1, 0, 0.3], hb, 'acc', 0.012); } break;
    case 'helmet': { const g = new THREE.SphereGeometry(R * 1.12, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.42); g.translate(x - R * 0.02, y + R * 0.05, 0); r.geo(g, hb, 'acc'); const t = new THREE.TorusGeometry(R * 1.08, R * 0.1, 5, 16); t.rotateX(Math.PI / 2); t.translate(x, y + R * 0.34, 0); r.geo(t, hb, 'acc'); r.cone([x + R * 0.85, y + R * 0.75, 0], [x + R * 1.25, y + R * 0.8, 0], R * 0.24, hb, 'dark', 8, R * 0.3); r.ball([x + R * 1.25, y + R * 0.8, 0], [R * 0.08, R * 0.24, R * 0.24], hb, 'gem', 8); break; }
    case 'goggles': both((q) => { const g = new THREE.TorusGeometry(R * 0.32, R * 0.09, 6, 12); g.rotateY(Math.PI / 2 - q * 0.5); g.translate(x + R * 0.55, y + R * 0.5, q * R * 0.42); r.geo(g, hb, 'acc'); r.ball([x + R * 0.55, y + R * 0.5, q * R * 0.42], [R * 0.1, R * 0.27, R * 0.27], hb, 'gem', 7); }); break;
  }
}

// ---------------------------------------------------------------- keturkojai
function lion(s: Skin): Model {
  const r = new Rig();
  quadBones(r, { hips: [-0.5, 0.92, 0], chest: [0.35, 0.95, 0], neck: [0.55, 1.05, 0], head: [0.85, 1.22, 0], jaw: [0.95, 1.12, 0], tail: [[-0.72, 0.98, 0], [-0.98, 0.86, 0], [-1.2, 0.66, 0], [-1.42, 0.62, 0]] });
  r.loft([sec(-0.78, 0.95, 0.1, 0.09, 'hips'), sec(-0.66, 0.93, 0.24, 0.2, 'hips'), sec(-0.42, 0.92, 0.29, 0.235, 'hips'), sec(-0.08, 0.91, 0.25, 0.215, ['hips', 'chest', 0.5]), sec(0.25, 0.92, 0.31, 0.25, 'chest'), sec(0.5, 0.98, 0.32, 0.245, 'chest'), sec(0.7, 1.1, 0.24, 0.19, 'neck'), sec(0.86, 1.2, 0.19, 0.16, 'neck')], { n: 14, belly: -0.55 });
  // karčiai: vientisas tūris, ant jo trys sluoksniai ilgų sruogų, krentančių atgal ir žemyn; galai priklauso vėluojančiam kaului
  r.bone('mane', 'neck', [0.6, 1.2, 0]);
  const M: [number, number, number, number][] = [[0.02, 1.0, 0.2, 0.17], [0.18, 1.02, 0.36, 0.27], [0.36, 1.06, 0.45, 0.34], [0.54, 1.12, 0.47, 0.36], [0.7, 1.19, 0.41, 0.35], [0.84, 1.25, 0.33, 0.31], [0.95, 1.28, 0.25, 0.245]];
  r.loft(M.map(([x, y, a, b], i) => sec(x, y, a, b, x < 0.4 ? 'chest' : x < 0.8 ? 'neck' : 'head', i < 2 ? 'mane2' : i < 4 ? 'accent' : i < 6 ? 'mane1' : 'mane0')), { n: 20, smooth: 2 });
  const surf = (x: number, a: number, o: number): P => { let i = 0; while (i < M.length - 2 && x > M[i + 1][0]) i++; const A = M[i], B = M[i + 1], u = (x - A[0]) / (B[0] - A[0]), l = (k: number) => A[k] + (B[k] - A[k]) * Math.max(-0.25, Math.min(1.1, u)); return [x, l(1) + Math.cos(a) * (l(2) + o), Math.sin(a) * (l(3) + o)]; };
  for (const [x0, n, L, w, sh, tA, tB, tC] of [[0.97, 11, 0.5, 0.105, 0, 'mane0', 'mane1', 'accent'], [0.8, 9, 0.62, 0.14, 0.5, 'mane1', 'accent', 'mane2'], [0.56, 8, 0.6, 0.15, 0, 'accent', 'mane2', 'mane2']] as const) for (let k = 0; k < n; k++) {
    const a0 = ((k + sh) / n) * Math.PI * 2, sg = Math.sin(a0), top = Math.cos(a0); if (top > 0.72) continue; // viršų dengia keteros sruogos
    const l = L * (0.92 + ((k * 7) % 5) * 0.05), dr = 0.5 * sg, b = x0 > 0.9 ? 'head' : x0 > 0.7 ? 'neck' : 'chest';
    const pt = (f: number, o: number): P => { const back = 0.86 - Math.max(0, -top) * 0.34, q = surf(x0 - l * f * back, a0 + dr * f, o); q[1] -= l * f * f * (0.1 + Math.max(0, -top) * 0.42 + Math.abs(sg) * 0.12); return q; };
    const up: P = [0.001, Math.cos(a0 + dr * 0.5), Math.sin(a0 + dr * 0.5)];
    r.loft([{ p: pt(0, -0.02), r: [0.03, w * 0.7], b, t: tA }, { p: pt(0.28, 0.012), r: [0.05, w], b, t: tA }, { p: pt(0.62, 0.03), r: [0.045, w * 0.8], b: [b, 'mane', 0.45], t: tB }, { p: pt(0.88, 0.045), r: [0.03, w * 0.45], b: 'mane', t: tC }, { p: pt(1.08, 0.035), r: [0.006, 0.012], b: 'mane', t: tC }], { n: 6, up });
  }
  // ilgos keteros sruogos nuo kaktos per nugarą – jas žaidėjas mato visą laiką
  for (let k = 0; k < 15; k++) {
    const row = k < 8 ? 0 : 1, m = row ? 7 : 8, i = row ? k - 8 : k, a = ((i + 0.5) / m - 0.5) * (row ? 2.5 : 2.1), l = (row ? 0.72 : 1.0) * (0.86 + ((i * 5) % 4) * 0.08), x0 = row ? 0.66 : 1.0, lift = row ? 0.035 : 0.05, w = row ? 0.075 : 0.07, b = row ? 'neck' : 'head';
    const pt = (f: number, o: number): P => { const q = surf(x0 - l * f, a * (1 + f * 0.35), o + Math.sin(f * 7 + i * 1.9) * 0.012); if (f > 0.7) q[1] -= (f - 0.7) * 0.12; return q; }, up: P = [0.001, Math.cos(a), Math.sin(a)], L = i % 2;
    r.loft([{ p: pt(0, 0), r: [0.03, w * 0.6], b, t: 'mane0' }, { p: pt(0.2, lift), r: [0.045, w], b, t: L ? 'mane0' : 'mane1' }, { p: pt(0.5, lift + 0.01), r: [0.042, w * 0.9], b: [row ? 'neck' : 'neck', 'mane', 0.4], t: L ? 'mane1' : 'accent' }, { p: pt(0.8, lift + 0.02), r: [0.034, w * 0.6], b: 'mane', t: L ? 'accent' : 'mane2' }, { p: pt(1.04, lift), r: [0.006, 0.01], b: 'mane', t: 'mane2' }], { n: 6, up });
  }
  // galva: platus ilgas snukis, trikampė nosis, didelės gintarinės akys su antakiais
  r.loft([sec(0.82, 1.27, 0.18, 0.17, 'head'), sec(0.95, 1.3, 0.205, 0.205, 'head'), sec(1.06, 1.29, 0.19, 0.2, 'head'), sec(1.14, 1.245, 0.145, 0.17, 'head'), sec(1.23, 1.215, 0.105, 0.14, 'head', 'belly'), sec(1.33, 1.205, 0.095, 0.13, 'head', 'belly'), sec(1.39, 1.205, 0.05, 0.08, 'head', 'belly')], { n: 14 });
  r.loft([{ p: [1.04, 1.44, 0], r: [0.035, 0.08], b: 'head' }, { p: [1.16, 1.365, 0], r: [0.04, 0.066], b: 'head' }, { p: [1.29, 1.305, 0], r: [0.035, 0.062], b: 'head' }, { p: [1.385, 1.285, 0], r: [0.02, 0.058], b: 'head' }], { n: 10 });
  r.loft([{ p: [1.375, 1.315, 0], r: [0.022, 0.066], b: 'head', t: 'nose' }, { p: [1.395, 1.29, 0], r: [0.034, 0.06], b: 'head', t: 'nose' }, { p: [1.395, 1.25, 0], r: [0.026, 0.028], b: 'head', t: 'nose' }, { p: [1.39, 1.228, 0], r: [0.01, 0.008], b: 'head', t: 'dark' }], { n: 10, up: [1, 0, 0] });
  r.ball([1.4, 1.2, 0], [0.012, 0.035, 0.007], 'head', 'pupil', 6);
  r.loft([sec(1.02, 1.13, 0.06, 0.13, 'jaw', 'belly'), sec(1.16, 1.095, 0.05, 0.12, 'jaw', 'belly'), sec(1.29, 1.09, 0.042, 0.1, 'jaw', 'belly'), sec(1.35, 1.1, 0.025, 0.06, 'jaw', 'belly')], { n: 10 }); r.loft([sec(1.12, 1.135, 0.012, 0.1, 'jaw', 'dark'), sec(1.33, 1.128, 0.012, 0.08, 'jaw', 'dark')], { n: 8 });
  r.loft([{ p: [1.25, 1.09, 0], r: [0.06, 0.055], b: 'jaw', t: 'mane1' }, { p: [1.23, 0.99, 0], r: [0.04, 0.045], b: 'jaw', t: 'accent' }, { p: [1.16, 0.9, 0], r: [0.008, 0.008], b: 'jaw', t: 'accent' }], { n: 7, up: [1, 0, 0] });
  both((q) => {
    r.ball([1.325, 1.2, q * 0.07], [0.075, 0.062, 0.07], 'head', 'belly', 9); // ūsų pagalvėlės
    r.ball([1.12, 1.355, q * 0.112], [0.056, 0.05, 0.052], 'head', 'dark', 9); r.ball([1.135, 1.355, q * 0.116], [0.052, 0.045, 0.048], 'head', 'eye', 10); r.ball([1.172, 1.355, q * 0.124], [0.02, 0.026, 0.023], 'head', 'pupil', 7); r.ball([1.186, 1.37, q * 0.118], [0.008, 0.009, 0.009], 'head', 'white', 5);
    r.loft([{ p: [1.185, 1.385, q * 0.05], r: [0.02, 0.02], b: 'head', t: 'body' }, { p: [1.155, 1.415, q * 0.11], r: [0.026, 0.03], b: 'head', t: 'body' }, { p: [1.085, 1.405, q * 0.175], r: [0.012, 0.014], b: 'head', t: 'body' }], { n: 7 });
    r.ball([0.97, 1.5, q * 0.2], [0.045, 0.09, 0.085], 'head', 'body', 9); r.ball([1.0, 1.5, q * 0.203], [0.026, 0.06, 0.055], 'head', 'dark', 7); r.cone([1.31, 1.15, q * 0.075], [1.305, 1.08, q * 0.076], 0.014, 'head', 'white', 5);
  });
  r.loft([sec(-0.72, 0.98, 0.036, 0.036, 'tail0'), sec(-0.98, 0.86, 0.026, 0.026, 'tail1'), sec(-1.2, 0.66, 0.022, 0.022, 'tail2'), sec(-1.4, 0.62, 0.02, 0.02, 'tail3')], { n: 7 }); r.loft([sec(-1.36, 0.62, 0.03, 0.03, 'tail3', 'accent'), sec(-1.46, 0.63, 0.085, 0.08, 'tail3', 'accent'), sec(-1.62, 0.66, 0.01, 0.01, 'tail3', 'accent')], { n: 10, jag: 0.15 });
  both((q) => {
    const n = q > 0 ? 'R' : 'L';
    leg(r, 'F' + n, 'chest', { at: [0.4, 0.84, 0.18 * q], knee: [0.31, 0.47, 0.19 * q], ankle: [0.4, 0.13, 0.19 * q], foot: 0.23, r: [0.21, 0.105, 0.088], claws: 3, clawL: 0.04 }); r.ball([0.25, 0.56, 0.19 * q], [0.075, 0.1, 0.07], 'F' + n + 'u', 'body', 8); // alkūnė
    leg(r, 'B' + n, 'hips', { at: [-0.5, 0.82, 0.17 * q], knee: [-0.42, 0.5, 0.19 * q], ankle: [-0.6, 0.19, 0.18 * q], foot: 0.23, r: [0.235, 0.145, 0.088], claws: 3, clawL: 0.04 });
  });
  accessory(r, s, { head: [0.92, 1.44, 0], hr: 0.22, neck: [0.62, 1.08, 0], nr: 0.4, back: [-0.12, 0.92, 0], br: 0.28 });
  return { rig: r, kind: 'quad', legs: { len: 0.8 }, muzzle: [1.36, 1.15, 0], scale: 1.0, height: 1.65 };
}
function bear(s: Skin): Model {
  const r = new Rig();
  quadBones(r, { hips: [-0.65, 1.05, 0], chest: [0.4, 1.1, 0], neck: [0.75, 1.22, 0], head: [1.1, 1.36, 0], jaw: [1.25, 1.26, 0], tail: [[-1.05, 1.1, 0], [-1.15, 1.05, 0]] });
  r.loft([sec(-1.16, 1.02, 0.1, 0.11, 'hips'), sec(-1.02, 1.05, 0.33, 0.31, 'hips'), sec(-0.72, 1.08, 0.46, 0.43, 'hips'), sec(-0.35, 1.07, 0.47, 0.44, ['hips', 'chest', 0.3]), sec(0.05, 1.11, 0.48, 0.44, ['hips', 'chest', 0.75]), sec(0.38, 1.18, 0.5, 0.44, 'chest'), sec(0.66, 1.25, 0.41, 0.36, 'chest'), sec(0.9, 1.32, 0.31, 0.28, 'neck'), sec(1.12, 1.38, 0.24, 0.22, 'neck')], { n: 18, belly: -0.6, smooth: 3 });
  r.loft([sec(1.0, 1.38, 0.2, 0.2, 'head'), sec(1.16, 1.41, 0.225, 0.215, 'head'), sec(1.32, 1.37, 0.18, 0.165, 'head'), sec(1.44, 1.32, 0.115, 0.11, 'head'), sec(1.58, 1.3, 0.095, 0.09, 'head'), sec(1.65, 1.3, 0.05, 0.055, 'head')], { n: 13 });
  r.loft([sec(1.22, 1.23, 0.06, 0.11, 'jaw'), sec(1.42, 1.2, 0.055, 0.09, 'jaw'), sec(1.57, 1.215, 0.035, 0.05, 'jaw')], { n: 8 });
  r.ball([1.665, 1.34, 0], [0.045, 0.045, 0.06], 'head', 'pupil', 7); eyes(r, 1.385, 1.46, 0.1, 0.03);
  both((q) => { r.loft([{ p: [1.1, 1.5, q * 0.15], r: [0.075, 0.09], b: 'head' }, { p: [1.09, 1.59, q * 0.185], r: [0.05, 0.075], b: 'head' }, { p: [1.09, 1.645, q * 0.195], r: [0.015, 0.03], b: 'head' }], { n: 9, up: [1, 0, 0] }); r.ball([1.135, 1.58, q * 0.185], [0.02, 0.042, 0.042], 'head', 'accent', 6); r.cone([1.55, 1.24, q * 0.05], [1.545, 1.15, q * 0.05], 0.018, 'head', 'white', 5); r.cone([1.53, 1.22, q * 0.045], [1.53, 1.3, q * 0.045], 0.014, 'jaw', 'white', 5); });
  r.loft([{ p: [-1.02, 1.24, 0], r: [0.1, 0.13], b: 'hips' }, { p: [-1.15, 1.14, 0], r: [0.07, 0.1], b: 'tail0' }, { p: [-1.21, 0.99, 0], r: [0.015, 0.03], b: 'tail0' }], { n: 9, up: [1, 0, 0] });
  both((q) => { const n = q > 0 ? 'R' : 'L'; leg(r, 'F' + n, 'chest', { at: [0.45, 0.95, 0.3 * q], knee: [0.42, 0.55, 0.31 * q], ankle: [0.44, 0.18, 0.3 * q], foot: 0.32, r: [0.28, 0.19, 0.155], claws: 4, clawL: 0.075 }); leg(r, 'B' + n, 'hips', { at: [-0.66, 0.86, 0.27 * q], knee: [-0.52, 0.5, 0.3 * q], ankle: [-0.62, 0.18, 0.3 * q], foot: 0.32, r: [0.33, 0.21, 0.155], claws: 4, clawL: 0.065 }); });
  both((q) => { const n = q > 0 ? 'R' : 'L'; // menčių ir šlaunų raumenys: apgaubia kojos viršų, kad kailis būtų vientisas
    r.loft([{ p: [0.22, 1.5, 0.1 * q], r: [0.03, 0.05], b: 'chest' }, { p: [0.36, 1.38, 0.2 * q], r: [0.2, 0.19], b: 'chest' }, { p: [0.45, 1.12, 0.265 * q], r: [0.29, 0.21], b: 'chest' }, { p: [0.45, 0.88, 0.295 * q], r: [0.295, 0.22], b: ['chest', `F${n}u`, 0.5] }, { p: [0.435, 0.6, 0.305 * q], r: [0.13, 0.11], b: `F${n}u` }], { n: 14, up: [1, 0, 0], smooth: 3 });
    r.loft([{ p: [-0.7, 1.42, 0.12 * q], r: [0.05, 0.08], b: 'hips' }, { p: [-0.7, 1.2, 0.22 * q], r: [0.27, 0.19], b: 'hips' }, { p: [-0.67, 0.93, 0.265 * q], r: [0.345, 0.225], b: ['hips', `B${n}u`, 0.5] }, { p: [-0.56, 0.6, 0.29 * q], r: [0.13, 0.11], b: `B${n}u` }], { n: 14, up: [1, 0, 0], smooth: 3 });
  });
  accessory(r, s, { head: [1.14, 1.42, 0], hr: 0.24, neck: [0.86, 1.24, 0], nr: 0.34, back: [-0.05, 1.08, 0], br: 0.47 });
  return { rig: r, kind: 'quad', legs: { len: 0.92 }, muzzle: [1.65, 1.25, 0], scale: 1.05, height: 1.9 };
}
function rhino(s: Skin): Model {
  const r = new Rig();
  quadBones(r, { hips: [-0.65, 1.02, 0], chest: [0.4, 1.05, 0], neck: [0.75, 1.05, 0], head: [1.02, 1.02, 0], jaw: [1.2, 0.86, 0], tail: [[-1.08, 1.12, 0], [-1.16, 0.85, 0], [-1.17, 0.62, 0]] });
  r.loft([sec(-1.1, 1.1, 0.14, 0.14, 'hips'), sec(-0.95, 1.05, 0.38, 0.33, 'hips'), sec(-0.6, 1.03, 0.45, 0.42, 'hips'), sec(-0.1, 0.98, 0.48, 0.46, ['hips', 'chest', 0.5]), sec(0.3, 1.04, 0.48, 0.43, 'chest'), sec(0.6, 1.12, 0.42, 0.36, 'chest'), sec(0.85, 1.08, 0.32, 0.27, 'neck'), sec(1.02, 1.04, 0.27, 0.22, 'neck')], { n: 14, belly: -0.65 });
  // odos plokštės
  for (const [x, y, a, b, bn] of [[0.52, 1.1, 0.46, 0.4, 'chest'], [-0.42, 1.03, 0.485, 0.455, 'hips']] as const) r.loft([sec(x - 0.13, y, a * 0.96, b * 0.96, bn, 'accent'), sec(x - 0.1, y, a * 1.03, b * 1.03, bn, 'body'), sec(x + 0.1, y, a * 1.02, b * 1.03, bn, 'body'), sec(x + 0.14, y, a * 0.92, b * 0.92, bn, 'body')], { n: 14, smooth: 1 });
  r.loft([sec(0.9, 1.06, 0.24, 0.2, 'head'), sec(1.12, 1.04, 0.245, 0.205, 'head'), sec(1.36, 0.95, 0.19, 0.16, 'head'), sec(1.56, 0.88, 0.16, 0.145, 'head'), sec(1.68, 0.85, 0.09, 0.1, 'head')], { n: 12 });
  r.loft([sec(1.18, 0.83, 0.07, 0.12, 'jaw'), sec(1.42, 0.77, 0.06, 0.1, 'jaw'), sec(1.62, 0.75, 0.04, 0.06, 'jaw')], { n: 8 });
  r.loft([sec(1.52, 1.0, 0.11, 0.095, 'head', 'accent'), sec(1.6, 1.16, 0.08, 0.07, 'head', 'accent'), sec(1.62, 1.34, 0.05, 0.045, 'head', 'accent'), sec(1.57, 1.55, 0.008, 0.008, 'head', 'accent')], { n: 9, up: [1, 0, 0] });
  r.loft([sec(1.3, 1.1, 0.085, 0.07, 'head', 'accent'), sec(1.33, 1.24, 0.045, 0.04, 'head', 'accent'), sec(1.31, 1.36, 0.008, 0.008, 'head', 'accent')], { n: 8, up: [1, 0, 0] });
  eyes(r, 1.28, 1.06, 0.165, 0.03); both((q) => { r.loft([{ p: [0.98, 1.24, q * 0.15], r: [0.03, 0.03], b: 'head' }, { p: [0.97, 1.36, q * 0.2], r: [0.075, 0.035], b: 'head' }, { p: [0.96, 1.48, q * 0.21], r: [0.01, 0.01], b: 'head' }], { n: 8, up: [1, 0, 0] }); r.ball([1.69, 0.9, q * 0.06], [0.02, 0.025, 0.02], 'head', 'pupil', 5); });
  r.loft([sec(-1.08, 1.12, 0.04, 0.04, 'tail0'), sec(-1.16, 0.85, 0.028, 0.028, 'tail1'), sec(-1.17, 0.62, 0.05, 0.05, 'tail2', 'dark'), sec(-1.17, 0.52, 0.01, 0.01, 'tail2', 'dark')], { n: 6, up: [1, 0, 0] });
  both((q) => { const n = q > 0 ? 'R' : 'L'; leg(r, 'F' + n, 'chest', { at: [0.42, 0.88, 0.28 * q], knee: [0.42, 0.5, 0.3 * q], ankle: [0.4, 0.17, 0.3 * q], foot: 0.22, r: [0.26, 0.17, 0.145], ft: 'body', claws: 3, clawL: 0.03 }); leg(r, 'B' + n, 'hips', { at: [-0.62, 0.86, 0.28 * q], knee: [-0.52, 0.5, 0.3 * q], ankle: [-0.62, 0.17, 0.3 * q], foot: 0.22, r: [0.29, 0.17, 0.14], claws: 3, clawL: 0.03 }); });
  accessory(r, s, { head: [1.06, 1.08, 0], hr: 0.24, neck: [0.78, 1.06, 0], nr: 0.36, back: [0.0, 1.0, 0], br: 0.49 });
  return { rig: r, kind: 'quad', legs: { len: 0.85 }, muzzle: [1.65, 1.1, 0], scale: 1.05, height: 1.7 };
}
function porcupine(s: Skin): Model {
  const r = new Rig();
  quadBones(r, { hips: [-0.3, 0.45, 0], chest: [0.2, 0.45, 0], neck: [0.38, 0.45, 0], head: [0.52, 0.47, 0], jaw: [0.6, 0.41, 0], tail: [[-0.5, 0.42, 0], [-0.65, 0.35, 0]] });
  r.loft([sec(-0.55, 0.44, 0.08, 0.08, 'hips'), sec(-0.45, 0.46, 0.24, 0.23, 'hips'), sec(-0.15, 0.49, 0.32, 0.31, 'hips'), sec(0.15, 0.47, 0.29, 0.27, 'chest'), sec(0.36, 0.46, 0.2, 0.18, 'chest'), sec(0.5, 0.47, 0.15, 0.14, 'neck')], { n: 12, belly: -0.45 });
  r.loft([sec(0.44, 0.48, 0.14, 0.14, 'head'), sec(0.58, 0.49, 0.145, 0.135, 'head', 'belly'), sec(0.7, 0.46, 0.1, 0.095, 'head', 'belly'), sec(0.81, 0.44, 0.06, 0.065, 'head', 'belly')], { n: 11 }); r.loft([sec(0.58, 0.385, 0.04, 0.07, 'jaw', 'belly'), sec(0.76, 0.385, 0.025, 0.04, 'jaw', 'belly')], { n: 7 });
  r.ball([0.83, 0.46, 0], [0.035, 0.035, 0.042], 'head', 'pupil', 7); eyes(r, 0.68, 0.55, 0.085, 0.028);
  both((q) => { r.ball([0.5, 0.6, q * 0.12], [0.03, 0.05, 0.045], 'head', 'dark', 6); r.cone([0.79, 0.41, q * 0.02], [0.8, 0.36, q * 0.02], 0.012, 'head', 'white', 4); });
  // dygliai: tamsūs su šviesiais galais
  let sd = 5; const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 120; i++) { const u = rn(), a = (rn() - 0.5) * 2.5, x = 0.36 - u * 0.9, w = Math.sin(Math.min(1, u * 1.1 + 0.18) * Math.PI) * 0.3 + 0.03, y0 = 0.48 + Math.cos(a) * w, z0 = Math.sin(a) * w, L = 0.26 + u * 0.34 + rn() * 0.12, dx = -0.55 - u * 0.5, dy = Math.cos(a) * 0.85 + 0.15, dz = Math.sin(a) * 0.85, l = Math.hypot(dx, dy, dz), b = x > 0.02 ? 'chest' : 'hips'; const m: P = [x + dx / l * L * 0.68, y0 + dy / l * L * 0.68, z0 + dz / l * L * 0.68]; r.cone([x, y0, z0], m, 0.016, b, i % 3 ? 'dark' : 'accent', 4, 0.012); r.cone(m, [x + dx / l * L, y0 + dy / l * L, z0 + dz / l * L], 0.012, b, i % 3 ? 'accent' : 'dark', 4); }
  for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2; r.cone([-0.5, 0.44, a * 0.05], [-0.85 - rn() * 0.12, 0.42 + rn() * 0.25, a * 0.3], 0.014, 'tail0', 'accent', 4); }
  both((q) => { const n = q > 0 ? 'R' : 'L'; leg(r, 'F' + n, 'chest', { at: [0.22, 0.36, 0.16 * q], knee: [0.2, 0.2, 0.18 * q], ankle: [0.23, 0.07, 0.18 * q], foot: 0.12, r: [0.1, 0.06, 0.05], ft: 'dark', claws: 3, clawL: 0.06 }); leg(r, 'B' + n, 'hips', { at: [-0.28, 0.36, 0.17 * q], knee: [-0.24, 0.2, 0.2 * q], ankle: [-0.28, 0.07, 0.19 * q], foot: 0.13, r: [0.13, 0.07, 0.05], ft: 'dark', claws: 3, clawL: 0.05 }); });
  accessory(r, s, { head: [0.55, 0.52, 0], hr: 0.15, neck: [0.42, 0.46, 0], nr: 0.19, back: [0, 0.5, 0], br: 0.3 });
  return { rig: r, kind: 'quad', legs: { len: 0.36 }, muzzle: [0.6, 0.75, 0], scale: 1.25, height: 1.15 };
}
function mole(s: Skin): Model {
  const r = new Rig();
  quadBones(r, { hips: [-0.32, 0.38, 0], chest: [0.15, 0.38, 0], neck: [0.32, 0.38, 0], head: [0.45, 0.39, 0], jaw: [0.52, 0.33, 0], tail: [[-0.58, 0.32, 0], [-0.72, 0.3, 0]] });
  r.loft([sec(-0.6, 0.34, 0.07, 0.07, 'hips'), sec(-0.5, 0.37, 0.21, 0.21, 'hips'), sec(-0.2, 0.4, 0.3, 0.29, 'hips'), sec(0.12, 0.4, 0.3, 0.29, 'chest'), sec(0.35, 0.4, 0.23, 0.22, 'chest'), sec(0.5, 0.4, 0.17, 0.16, 'neck')], { n: 13, belly: -0.5 });
  r.loft([sec(0.42, 0.41, 0.17, 0.165, 'head'), sec(0.58, 0.41, 0.135, 0.13, 'head'), sec(0.74, 0.38, 0.075, 0.075, 'head', 'accent'), sec(0.86, 0.37, 0.05, 0.055, 'head', 'accent')], { n: 10 }); r.loft([sec(0.52, 0.31, 0.04, 0.08, 'jaw'), sec(0.72, 0.305, 0.025, 0.04, 'jaw', 'accent')], { n: 7 });
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; r.cone([0.86, 0.37 + Math.sin(a) * 0.035, Math.cos(a) * 0.04], [0.92, 0.37 + Math.sin(a) * 0.1, Math.cos(a) * 0.11], 0.016, 'head', 'accent', 4); } r.ball([0.885, 0.37, 0], [0.025, 0.035, 0.04], 'head', 'accent', 6);
  eyes(r, 0.63, 0.49, 0.09, 0.018); both((q) => r.cone([0.7, 0.35, q * 0.02], [0.72, 0.28, q * 0.02], 0.016, 'head', 'white', 4));
  r.loft([sec(-0.56, 0.33, 0.04, 0.04, 'tail0', 'accent'), sec(-0.8, 0.31, 0.012, 0.012, 'tail1', 'accent')], { n: 6 });
  both((q) => {
    const n = q > 0 ? 'R' : 'L';
    leg(r, 'F' + n, 'chest', { at: [0.22, 0.34, 0.2 * q], knee: [0.26, 0.23, 0.31 * q], ankle: [0.36, 0.11, 0.34 * q], foot: 0.15, r: [0.14, 0.1, 0.09], ft: 'accent' });
    r.ball([0.45, 0.1, 0.35 * q], [0.12, 0.05, 0.13], 'F' + n + 'f', 'accent', 9); for (let k = 0; k < 5; k++) { const z = 0.35 * q + (k - 2) * 0.052; r.cone([0.53, 0.09, z], [0.73 - Math.abs(k - 2) * 0.03, 0.03, z + (k - 2) * 0.012], 0.028, 'F' + n + 'f', 'white', 5); }
    leg(r, 'B' + n, 'hips', { at: [-0.3, 0.32, 0.17 * q], knee: [-0.24, 0.18, 0.21 * q], ankle: [-0.3, 0.06, 0.2 * q], foot: 0.12, r: [0.13, 0.07, 0.05], ft: 'accent', claws: 3, clawL: 0.05 });
  });
  accessory(r, s, { head: [0.52, 0.46, 0], hr: 0.17, neck: [0.4, 0.4, 0], nr: 0.21, back: [-0.05, 0.4, 0], br: 0.29 });
  return { rig: r, kind: 'quad', legs: { len: 0.33 }, muzzle: [0.7, 0.4, 0], scale: 1.18, height: 0.95 };
}
function chameleon(s: Skin): Model {
  const r = new Rig();
  quadBones(r, { hips: [-0.3, 0.46, 0], chest: [0.2, 0.48, 0], neck: [0.34, 0.52, 0], head: [0.48, 0.58, 0], jaw: [0.52, 0.52, 0], tail: [[-0.48, 0.46, 0], [-0.68, 0.42, 0], [-0.86, 0.42, 0], [-0.96, 0.53, 0], [-0.88, 0.64, 0], [-0.77, 0.61, 0], [-0.78, 0.53, 0]] });
  r.loft([sec(-0.5, 0.46, 0.09, 0.06, 'hips'), sec(-0.32, 0.49, 0.2, 0.12, 'hips'), sec(-0.05, 0.53, 0.25, 0.14, ['hips', 'chest', 0.5]), sec(0.2, 0.52, 0.2, 0.13, 'chest'), sec(0.36, 0.54, 0.14, 0.1, 'neck'), sec(0.48, 0.58, 0.12, 0.095, 'neck')], { n: 12, belly: -0.55 });
  for (let k = 0; k < 11; k++) { const x = 0.32 - k * 0.075, y = 0.53 + Math.sin(((0.36 - x) / 0.9) * Math.PI) * 0.21 + 0.03; r.cone([x, y, 0], [x - 0.035, y + 0.085, 0], 0.028, x > 0 ? 'chest' : 'hips', 'accent', 4); }
  r.loft([sec(0.42, 0.62, 0.13, 0.105, 'head'), sec(0.56, 0.63, 0.14, 0.115, 'head'), sec(0.72, 0.58, 0.085, 0.085, 'head'), sec(0.85, 0.555, 0.04, 0.05, 'head')], { n: 11 }); r.loft([sec(0.5, 0.51, 0.05, 0.09, 'jaw', 'belly'), sec(0.7, 0.5, 0.04, 0.07, 'jaw', 'belly'), sec(0.83, 0.515, 0.02, 0.035, 'jaw', 'belly')], { n: 8 });
  r.loft([{ p: [0.58, 0.72, 0], r: [0.06, 0.03], b: 'head', t: 'accent' }, { p: [0.45, 0.82, 0], r: [0.08, 0.025], b: 'head', t: 'accent' }, { p: [0.34, 0.85, 0], r: [0.01, 0.01], b: 'head', t: 'accent' }], { n: 8 });
  both((q) => { r.ball([0.62, 0.65, q * 0.115], [0.062, 0.062, 0.055], 'head', 'accent', 9); r.ball([0.635, 0.655, q * 0.16], [0.03, 0.03, 0.022], 'head', 'eye', 7); r.ball([0.64, 0.655, q * 0.178], [0.014, 0.014, 0.01], 'head', 'pupil', 5); });
  const T: P[] = [[-0.46, 0.46, 0], [-0.68, 0.42, 0], [-0.86, 0.43, 0], [-0.95, 0.54, 0], [-0.88, 0.64, 0], [-0.78, 0.6, 0], [-0.79, 0.54, 0]]; r.loft(T.map((p, i) => ({ p, r: [0.075 - i * 0.01, 0.055 - i * 0.007] as [number, number], b: 'tail' + i })), { n: 8, smooth: 3, up: [0, 0, 1] });
  both((q) => { const n = q > 0 ? 'R' : 'L'; leg(r, 'F' + n, 'chest', { at: [0.2, 0.42, 0.1 * q], knee: [0.12, 0.28, 0.24 * q], ankle: [0.22, 0.08, 0.26 * q], foot: 0.13, r: [0.065, 0.045, 0.038], claws: 2, clawL: 0.05 }); leg(r, 'B' + n, 'hips', { at: [-0.3, 0.42, 0.1 * q], knee: [-0.22, 0.28, 0.25 * q], ankle: [-0.32, 0.08, 0.26 * q], foot: 0.13, r: [0.075, 0.045, 0.038], claws: 2, clawL: 0.05 }); });
  accessory(r, s, { head: [0.55, 0.66, 0], hr: 0.14, neck: [0.4, 0.55, 0], nr: 0.14, back: [-0.05, 0.53, 0], br: 0.22 });
  return { rig: r, kind: 'quad', legs: { len: 0.42 }, muzzle: [0.85, 0.54, 0], scale: 1.25, height: 1.1 };
}
// ---------------------------------------------------------------- gyvatės
function snake(s: Skin, cobra: boolean): Model {
  const r = new Rig(), N = cobra ? 14 : 18, len = cobra ? 2.9 : 4.6, seg = len / (N - 1), R = cobra ? 0.105 : 0.37, Y = cobra ? 0.12 : 0.36;
  for (let i = 0; i < N; i++) r.bone('s' + i, null, [-i * seg, Y, 0]);
  r.bone('jaw', 's0', [0.03, Y - R * 0.3, 0]);
  if (!cobra) r.blotch = 0.42; const S: Sec[] = [];
  for (let i = 0; i < N; i++) { const u = i / (N - 1); let w = R * (cobra ? 1 : 1) * Math.pow(Math.sin(Math.min(1, u * 0.86 + 0.2) * Math.PI), 0.62); if (i < 2) w = R * (cobra ? 0.75 : 0.72 + i * 0.08); if (i === N - 1) w = 0.012; S.push(sec(-i * seg, Y, w, w * (cobra && i > 0 && i < 4 ? 1.25 : 1), 's' + i)); }
  r.loft(S, { n: cobra ? 12 : 20, belly: -0.45, smooth: cobra ? 3 : 6 });
  const H = cobra ? 1 : 2.35, y = Y + 0.015;
  r.loft([sec(-0.05 * H, y, 0.075 * H, 0.085 * H, 's0'), sec(0.05 * H, y + 0.012, 0.09 * H, 0.115 * H, 's0'), sec(0.17 * H, y, 0.07 * H, 0.09 * H, 's0'), sec(0.28 * H, y - 0.015, 0.042 * H, 0.06 * H, 's0'), sec(0.32 * H, y - 0.02, 0.02 * H, 0.035 * H, 's0')], { n: 12 });
  r.loft([sec(0.0, y - 0.055 * H, 0.03 * H, 0.085 * H, 'jaw', 'belly'), sec(0.15 * H, y - 0.06 * H, 0.026 * H, 0.07 * H, 'jaw', 'belly'), sec(0.29 * H, y - 0.045 * H, 0.012 * H, 0.03 * H, 'jaw', 'belly')], { n: 8 });
  both((q) => { r.ball([0.13 * H, y + 0.045 * H, q * 0.075 * H], [0.03 * H, 0.03 * H, 0.022 * H], 's0', 'eye', 8); r.ball([0.137 * H, y + 0.045 * H, q * 0.09 * H], [0.009 * H, 0.024 * H, 0.012 * H], 's0', 'pupil', 5); r.cone([0.25 * H, y - 0.03 * H, q * 0.032 * H], [0.24 * H, y - 0.1 * H, q * 0.032 * H], 0.009 * H, 's0', 'white', 4); r.ball([0.3 * H, y + 0.005, q * 0.022 * H], [0.007, 0.007, 0.006], 's0', 'pupil', 4); });
  if (cobra) { // gaubtas: plokščias skydas ant antro–ketvirto kaulo
    r.loft([sec(-0.02, Y, 0.05, 0.07, 's0'), sec(-seg * 0.6, Y - 0.02, 0.1, 0.21, ['s0', 's1', 0.7]), sec(-seg * 1.35, Y - 0.035, 0.15, 0.29, 's1'), sec(-seg * 2.2, Y - 0.02, 0.12, 0.23, 's2'), sec(-seg * 3.1, Y, 0.08, 0.11, 's3')], { n: 14, belly: -0.2, smooth: 3 });
    both((q) => { const g = new THREE.TorusGeometry(0.05, 0.014, 5, 12); g.rotateX(Math.PI / 2); g.translate(-seg * 1.35, Y + 0.115, q * 0.12); r.geo(g, 's1', 'accent'); r.ball([-seg * 1.35, Y + 0.112, q * 0.12], [0.022, 0.012, 0.022], 's1', 'dark', 6); });
  }
  accessory(r, s, { head: [0.05 * H, y + 0.02, 0], hr: 0.1 * H, neck: [-seg * (cobra ? 0.15 : 0.6), Y, 0], nr: cobra ? 0.1 : 0.33, back: [-seg * 3, Y, 0], br: R, hb: 's0', nb: cobra ? 's0' : 's1', bb: 's3' });
  return { rig: r, kind: 'snake', snake: { n: N, seg }, muzzle: [0.35, 0.3, 0], scale: cobra ? 1.25 : 1.1, height: 0.8 };
}
// ---------------------------------------------------------------- erelis
function eagle(s: Skin): Model {
  const r = new Rig();
  r.bone('root', null, [0, 0, 0]).bone('body', 'root', [0, 0.55, 0]).bone('neck', 'body', [0.16, 0.74, 0]).bone('head', 'neck', [0.24, 0.9, 0]).bone('jaw', 'head', [0.32, 0.88, 0]).bone('tail0', 'body', [-0.3, 0.45, 0]);
  r.loft([sec(-0.38, 0.4, 0.05, 0.06, 'body'), sec(-0.24, 0.46, 0.15, 0.14, 'body'), sec(-0.05, 0.54, 0.21, 0.19, 'body'), sec(0.1, 0.65, 0.19, 0.17, 'body'), sec(0.18, 0.77, 0.13, 0.12, 'neck', 'accent'), sec(0.23, 0.88, 0.115, 0.11, 'neck', 'accent')], { n: 12 });
  for (let w = 4; w >= 0; w--) for (let k = 0; k < 9; k++) { const a = ((k + (w % 2) * 0.5) / 8.5 - 0.5) * 3, y = 0.8 - w * 0.075, R = [0.125, 0.165, 0.19, 0.2, 0.19][w], cx = [0.19, 0.14, 0.09, 0.03, -0.02][w]; r.blade([cx + Math.cos(a) * R * 0.94, y, Math.sin(a) * R * 0.94], [cx - 0.015 + Math.cos(a) * (R + 0.02), y - 0.15, Math.sin(a) * (R + 0.02)], 0.062, [-Math.sin(a), 0, Math.cos(a)], w < 2 ? 'neck' : 'body', w < 3 ? 'accent' : 'belly', 0.008); }
  r.loft([sec(0.16, 0.93, 0.09, 0.09, 'head', 'accent'), sec(0.27, 0.95, 0.115, 0.1, 'head', 'accent'), sec(0.37, 0.93, 0.07, 0.065, 'head', 'accent')], { n: 11 });
  r.loft([sec(0.36, 0.93, 0.055, 0.045, 'head', 'gem'), sec(0.45, 0.93, 0.05, 0.034, 'head', 'gem'), sec(0.52, 0.885, 0.035, 0.02, 'head', 'gem'), sec(0.53, 0.82, 0.006, 0.006, 'head', 'gem')], { n: 8 }); r.loft([sec(0.35, 0.885, 0.018, 0.035, 'jaw', 'gem'), sec(0.46, 0.875, 0.01, 0.02, 'jaw', 'gem')], { n: 6 });
  eyes(r, 0.335, 0.965, 0.068, 0.024); both((q) => r.blade([0.4, 0.995, q * 0.05], [0.26, 1.02, q * 0.095], 0.025, [0, 0.3, 1], 'head', 'dark', 0.008));
  for (let k = -3; k <= 3; k++) r.blade([-0.28, 0.44, k * 0.03], [-0.78 + Math.abs(k) * 0.03, 0.36, k * 0.1], 0.065, [0, 0, 1], 'tail0', k % 2 ? 'accent' : 'belly', 0.01);
  both((q) => {
    const n = q > 0 ? 'R' : 'L', z = 0.16 * q;
    r.bone('W' + n + '0', 'body', [0.08, 0.7, z]).bone('W' + n + '1', 'W' + n + '0', [0.12, 0.72, z + 0.42 * q]).bone('W' + n + '2', 'W' + n + '1', [0.04, 0.72, z + 0.82 * q]);
    r.loft([{ p: [0.06, 0.69, z * 0.7], r: [0.07, 0.09], b: `W${n}0` }, { p: [0.12, 0.72, z + 0.42 * q], r: [0.05, 0.065], b: [`W${n}0`, `W${n}1`, 0.5] }, { p: [0.05, 0.72, z + 0.82 * q], r: [0.035, 0.045], b: [`W${n}1`, `W${n}2`, 0.5] }, { p: [-0.08, 0.72, z + 1.1 * q], r: [0.01, 0.015], b: `W${n}2` }], { n: 8, up: [0, 1, 0] });
    for (let k = 0; k < 17; k++) { const u = k / 16, w = z + u * 1.08 * q, b = u < 0.4 ? 0 : u < 0.76 ? 1 : 2, L = 0.36 + u * 0.18, fan = Math.max(0, u - 0.55) * 1.7; const a: P = [0.1 - Math.max(0, u - 0.4) * 0.22, 0.705, w]; r.blade(a, [a[0] - L * Math.cos(fan), 0.69, w + L * Math.sin(fan) * q * 1.35], 0.05 + fan * 0.03, [0.2 + fan * q, 0, 1], `W${n}${b}`, u > 0.62 ? 'dark' : k % 2 ? 'body' : 'accent', 0.007); if (k % 2 === 0) r.blade([a[0] + 0.03, 0.735, w], [a[0] - L * 0.62, 0.728, w + 0.03 * q], 0.085, [0.2, 0, 1], `W${n}${b}`, 'body', 0.009); }
    r.bone('T' + n + 'u', 'body', [0, 0.42, 0.09 * q]).bone('T' + n + 'l', 'T' + n + 'u', [0.03, 0.22, 0.1 * q]);
    r.loft([{ p: [-0.02, 0.48, 0.08 * q], r: [0.1, 0.08], b: `T${n}u`, t: 'accent' }, { p: [0.02, 0.32, 0.1 * q], r: [0.07, 0.06], b: `T${n}u`, t: 'accent' }, { p: [0.03, 0.2, 0.1 * q], r: [0.03, 0.03], b: `T${n}l`, t: 'gem' }, { p: [0.03, 0.05, 0.1 * q], r: [0.025, 0.025], b: `T${n}l`, t: 'gem' }], { n: 8, up: [1, 0, 0] });
    for (const [dx, dz] of [[0.13, 0], [0.11, 0.07], [0.11, -0.07], [-0.09, 0]]) { r.cone([0.03, 0.035, 0.1 * q], [0.03 + dx, 0.025, 0.1 * q + dz], 0.022, `T${n}l`, 'gem', 5, 0.012); r.cone([0.03 + dx, 0.03, 0.1 * q + dz], [0.03 + dx * 1.45, 0.0, 0.1 * q + dz * 1.4], 0.013, `T${n}l`, 'claw', 4); }
  });
  accessory(r, s, { head: [0.27, 0.97, 0], hr: 0.115, neck: [0.17, 0.76, 0], nr: 0.14, back: [0, 0.58, 0], br: 0.2, bb: 'body' });
  return { rig: r, kind: 'bird', muzzle: [0.4, 0.75, 0], scale: 1.3, height: 1.35 };
}
// ---------------------------------------------------------------- varlė
function frog(s: Skin): Model {
  const r = new Rig();
  r.bone('root', null, [0, 0, 0]).bone('body', 'root', [0, 0.3, 0]).bone('head', 'body', [0.14, 0.38, 0]).bone('jaw', 'head', [0.14, 0.3, 0]).bone('sac', 'jaw', [0.28, 0.24, 0]);
  r.loft([sec(-0.42, 0.24, 0.05, 0.07, 'body'), sec(-0.3, 0.27, 0.13, 0.17, 'body'), sec(-0.08, 0.32, 0.19, 0.24, 'body'), sec(0.12, 0.38, 0.19, 0.26, ['body', 'head', 0.5]), sec(0.28, 0.4, 0.14, 0.235, 'head'), sec(0.42, 0.38, 0.075, 0.16, 'head'), sec(0.48, 0.37, 0.02, 0.06, 'head')], { n: 14, belly: -0.35 });
  r.loft([sec(0.1, 0.29, 0.08, 0.22, 'jaw', 'belly'), sec(0.28, 0.29, 0.065, 0.215, 'jaw', 'belly'), sec(0.44, 0.315, 0.025, 0.12, 'jaw', 'belly')], { n: 10 }); r.ball([0.24, 0.25, 0], [0.1, 0.07, 0.13], 'sac', 'belly', 9);
  both((q) => {
    r.ball([0.2, 0.55, q * 0.155], [0.085, 0.085, 0.08], 'head', 'body', 9); r.ball([0.235, 0.56, q * 0.175], [0.065, 0.065, 0.06], 'head', 'eye', 9); r.ball([0.28, 0.565, q * 0.195], [0.03, 0.022, 0.042], 'head', 'pupil', 6);
    const n = q > 0 ? 'R' : 'L';
    r.bone('B' + n + 'u', 'body', [-0.26, 0.26, 0.15 * q]).bone('B' + n + 'l', 'B' + n + 'u', [0.0, 0.2, 0.34 * q]).bone('B' + n + 'f', 'B' + n + 'l', [-0.34, 0.07, 0.3 * q]);
    r.loft([{ p: [-0.28, 0.26, 0.13 * q], r: [0.11, 0.1], b: `B${n}u` }, { p: [-0.14, 0.26, 0.26 * q], r: [0.115, 0.1], b: `B${n}u` }, { p: [0.0, 0.2, 0.34 * q], r: [0.06, 0.06], b: [`B${n}u`, `B${n}l`, 0.5] }, { p: [-0.18, 0.12, 0.33 * q], r: [0.06, 0.05], b: `B${n}l` }, { p: [-0.34, 0.065, 0.3 * q], r: [0.032, 0.032], b: [`B${n}l`, `B${n}f`, 0.5] }, { p: [-0.12, 0.03, 0.33 * q], r: [0.028, 0.045], b: `B${n}f` }], { n: 8 });
    for (let k = -1; k <= 1; k++) { r.cone([-0.14, 0.025, 0.33 * q], [0.1, 0.02, (0.35 + k * 0.1) * q], 0.022, `B${n}f`, 'body', 5, 0.012); r.ball([0.1, 0.025, (0.35 + k * 0.1) * q], [0.03, 0.022, 0.03], `B${n}f`, 'accent', 6); }
    r.bone('F' + n + 'u', 'body', [0.14, 0.26, 0.18 * q]).bone('F' + n + 'l', 'F' + n + 'u', [0.12, 0.15, 0.28 * q]);
    r.loft([{ p: [0.13, 0.29, 0.16 * q], r: [0.065, 0.06], b: `F${n}u` }, { p: [0.12, 0.15, 0.28 * q], r: [0.045, 0.045], b: [`F${n}u`, `F${n}l`, 0.5] }, { p: [0.22, 0.03, 0.26 * q], r: [0.028, 0.03], b: `F${n}l` }], { n: 7, up: [1, 0, 0] });
    for (let k = -1; k <= 1; k++) { r.cone([0.22, 0.025, 0.26 * q], [0.33, 0.02, (0.27 + k * 0.07) * q], 0.017, `F${n}l`, 'body', 4, 0.01); r.ball([0.33, 0.022, (0.27 + k * 0.07) * q], [0.024, 0.018, 0.024], `F${n}l`, 'accent', 5); }
  });
  both((q) => r.ball([0.46, 0.41, q * 0.04], [0.008, 0.008, 0.008], 'head', 'pupil', 4));
  accessory(r, s, { head: [0.16, 0.5, 0], hr: 0.17, neck: [0.02, 0.33, 0], nr: 0.24, back: [-0.1, 0.32, 0], br: 0.2, nb: 'body', bb: 'body' });
  return { rig: r, kind: 'frog', muzzle: [0.48, 0.38, 0], scale: 1.4, height: 0.95 };
}

const MAKE: Record<AnimalId, (s: Skin) => Model> = { lion, cobra: (s) => snake(s, true), anaconda: (s) => snake(s, false), bear, eagle, porcupine, rhino, chameleon, frog, mole };
const cache = new Map<string, { m: Model; g: THREE.BufferGeometry }>();
/** Po rungtynių sukurti kūnai pamirštami, kad atmintis neaugtų su kiekviena nauja išvaizda. */
export const clearAnimals = () => { for (const c of cache.values()) c.g.dispose(); cache.clear(); };
export interface AnimalMesh { id: AnimalId; model: Model; mesh: THREE.SkinnedMesh; bones: Map<string, THREE.Bone>; mat: AnimalMat; root: THREE.Group; rest: Map<string, THREE.Vector3> }
export function makeAnimal(id: AnimalId, skin: number): AnimalMesh {
  const k = id + skin; let c = cache.get(k);
  if (!c) { const s = skinOf(id, skin), m = MAKE[id](s); c = { m, g: m.rig.build(s) }; c.g.userData.shared = true; cache.set(k, c); }
  const bs = c.m.rig.skeleton(), mat = animalMaterial(), mesh = new THREE.SkinnedMesh(c.g, mat), root = new THREE.Group();
  for (const b of bs) if (!b.parent) mesh.add(b);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bs)); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  root.add(mesh); root.scale.setScalar(c.m.scale);
  return { id, model: c.m, mesh, bones: new Map(bs.map((b) => [b.name, b])), mat, root, rest: new Map(bs.map((b) => [b.name, b.position.clone()])) };
}
