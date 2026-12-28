import * as THREE from 'three';
import { clamp, lerp, wrap } from '../../../shared/math.ts';
import { ANIMALS } from '../../../shared/animals.ts';
import type { AnimalMesh } from './animals.ts';

export interface Pose {
  x: number; y: number; z: number; yaw: number; pitch: number;
  fwd: number; side: number; vy: number;
  ground: boolean; climb: boolean; glide: boolean; dash: boolean; roll: boolean; burrow: boolean; rear: boolean; hop: boolean; brace: boolean; stun: boolean; coil: boolean; use: boolean;
  atk: number;  // sekundės nuo paskutinės atakos
  cast: number; // sekundės nuo gebėjimo
  dead: number; // sekundės nuo žūties, -1 – gyvas
  water: boolean;
}
export const restPose = (): Pose => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fwd: 0, side: 0, vy: 0, ground: true, climb: false, glide: false, dash: false, roll: false, burrow: false, rear: false, hop: false, brace: false, stun: false, coil: false, use: false, atk: 9, cast: 9, dead: -1, water: false });

/** Vieno gyvūno animatorius: jokių įrašytų klipų – viskas skaičiuojama iš judėjimo. */
export class Animator {
  mz = 1; my = 0; ph = 0; amp = 0; off = 0; air = 0; rearA = 0; rollA = 0; bur = 0; climbA = 0; crouch = 0; flap = 0; fold = 1; t = Math.random() * 10; swing = 1; lastAtk = 9; land = 0; wasAir = false; hood = 0; hopA = 0; braceA = 0;
  pts: THREE.Vector3[] = []; private v = new THREE.Vector3(); private q = new THREE.Quaternion(); private m = new THREE.Matrix4(); private prev = new THREE.Vector3(NaN, 0, 0);
  constructor(public a: AnimalMesh) {}
  private b(n: string) { return this.a.bones.get(n)!; }
  private rot(n: string, x: number, y: number, z: number) { const b = this.a.bones.get(n); if (b) b.rotation.set(x, y, z); }
  update(p: Pose, dt: number) {
    this.t += dt; const k = (r: number) => 1 - Math.exp(-dt * r);
    if (p.atk < this.lastAtk - 0.01 && p.atk < 0.2) this.swing *= -1; this.lastAtk = p.atk;
    const sp = Math.hypot(p.fwd, p.side);
    this.amp = lerp(this.amp, clamp(sp / 5, 0, 1.25) * (p.ground || p.climb ? 1 : 0.15), k(12));
    this.off = lerp(this.off, sp > 0.6 ? clamp(Math.atan2(p.side, Math.abs(p.fwd) + 0.01) * (p.fwd < -0.3 ? -1 : 1), -1.1, 1.1) : 0, k(9));
    this.air = lerp(this.air, p.ground || p.climb ? 0 : 1, k(10)); this.rearA = lerp(this.rearA, p.rear ? 1 : 0, k(14)); this.rollA = lerp(this.rollA, p.roll ? 1 : 0, k(16));
    this.bur = lerp(this.bur, p.burrow ? 1 : 0, k(12)); this.climbA = lerp(this.climbA, p.climb ? 1 : 0, k(12));
    if (this.wasAir && p.ground) this.land = 1; this.wasAir = !p.ground && !p.climb; this.land = Math.max(0, this.land - dt * 5);
    const g = this.a.root;
    g.position.set(p.x, p.y, p.z); g.rotation.set(0, -p.yaw, 0);
    if (p.dead >= 0) { // be kraujo: parvirsta ir ištirpsta
      const u = clamp(p.dead / 0.45, 0, 1), s = clamp(1 - (p.dead - 0.55) / 0.35, 0.001, 1); g.rotation.set(0, -p.yaw, 0); g.rotateX(u * u * 1.45); g.position.y += (1 - s) * 0.4; g.scale.setScalar(this.a.model.scale * s);
    } else g.scale.setScalar(this.a.model.scale);
    g.visible = !(p.dead > 0.9);
    switch (this.a.model.kind) { case 'quad': this.quad(p, dt, sp); break; case 'snake': this.snake(p, dt, sp); break; case 'bird': this.bird(p, dt, sp); break; default: this.frog(p, dt, sp); }
  }
  /** 0→1→0 smūgio kreivė. */
  private hit(t: number, d: number) { if (t > d) return 0; const u = t / d; return u < 0.35 ? Math.sin((u / 0.35) * Math.PI * 0.5) : Math.cos(((u - 0.35) / 0.65) * Math.PI * 0.5); }

  /** Smūgis su užmoju: iki nulio kyla (kuo ilgesnis, tuo aukščiau), po jo trenkia žemyn. */
  private strike(atk: number, d: number) {
    const w = ANIMALS[this.a.id].atk.wind; if (!w) return this.hit(atk, d); if (atk < 0) { const u = clamp((1 + atk / w) * 2.1, 0, 1); return 1 - (1 - u) * (1 - u); }
    return atk < 0.09 ? lerp(1, -0.3, atk / 0.09) : atk < 0.3 ? -0.3 * (1 - (atk - 0.09) / 0.21) : 0;
  }
  private quad(p: Pose, dt: number, sp: number) {
    const id = this.a.id, L = this.a.model.legs!.len * this.a.model.scale, dir = p.fwd < -0.3 ? -1 : 1;
    const gal = (id === 'lion' || id === 'rhino' || id === 'bear') ? clamp((sp - 4.6) / 1.6, 0, 1) : 0, st = this.stride(sp, gal); this.ph += dt * Math.PI * 2 * st.f; void L; void dir;
    const A = this.amp * (id === 'chameleon' ? 0.55 : 0.62), idle = Math.sin(this.t * 1.7), air = this.air;
    const a = this.strike(p.atk, id === 'mole' ? 0.28 : 0.42), c = this.hit(p.cast, 0.5);
    const legs: [string, number, number][] = [['FL', 0, 0], ['FR', Math.PI, 0.55], ['BL', Math.PI, Math.PI * 0.9], ['BR', 0, Math.PI * 0.9 + 0.55]];
    for (const [n, w, gp] of legs) {
      const f = n[0] === 'F', s = n[1] === 'R' ? 1 : -1, ph = this.ph + lerp(w, gp, gal), sw = Math.sin(ph), lift = Math.max(0, Math.cos(ph));
      let u = sw * A * (1 + gal * 0.45), l = -lift * A * (f ? 1.5 : 1.1), ft = lift * A * 0.7; let ux = 0;
      u = lerp(u, f ? 0.75 : -0.8, air * (p.dash ? 1.35 : 0.8)); l = lerp(l, f ? -0.35 : 0.2, air); ft = lerp(ft, 0.2, air);
      if (p.stun) u += Math.sin(this.t * 22 + w) * 0.12;
      if (p.use && f) { u = 0.35 + Math.sin(this.t * 11 + (s > 0 ? 0 : Math.PI)) * 0.4; l = -0.5; }
      if (f && a) {
        if (id === 'lion') { if (s === this.swing) { u = lerp(u, 1.75, a); l = lerp(l, 0.1, a); ux = -s * 0.6 * a; } }
        else if (id === 'bear') { u = lerp(u, 1.5, a); l = lerp(l, -0.15, a); }
        else if (id === 'mole') { if (s === this.swing) { u = lerp(u, 1.3, a); ux = -s * 0.4 * a; } }
      }
      if (f && c && (id === 'bear' || id === 'rhino')) u = lerp(u, 1.0, c);
      this.rot(n + 'u', ux + (id === 'chameleon' ? sw * 0.2 * s * A : 0), 0, u); this.rot(n + 'l', 0, 0, l); this.rot(n + 'f', 0, 0, ft - (u + l) * 0.35 * (1 - air));
    }
    const bob = Math.abs(Math.sin(this.ph)) * A, H = this.a.rest.get('body')!.y, body = this.b('body'), root = this.b('root');
    const up = id === 'bear' ? a * 0.72 : id === 'lion' ? a * 0.2 : id === 'rhino' ? -a * 0.12 + c * 0.25 : id === 'mole' ? a * 0.25 : 0;
    root.rotation.set(0, -this.off * 0.75, 0);
    const gp = Math.sin(this.ph + 0.4) * gal * A;
    body.position.y = H * (1 - this.land * 0.16 - this.bur * 0.2 - (p.use ? 0.12 : 0)) + bob * 0.03 * H - this.amp * 0.1 * H * (1 - air) + gp * 0.09 * H + idle * 0.006; body.position.x = a * (id === 'lion' ? 0.22 : id === 'rhino' ? 0.35 : 0.12);
    body.rotation.set(-this.off * this.amp * 0.08, 0, up + gp * 0.16 + clamp(p.vy * 0.035, -0.4, 0.4) * air + this.climbA * 1.25);
    if (this.climbA > 0.02) { body.position.x += this.climbA * 0.2; root.rotation.y *= 1 - this.climbA; }
    // atšokis: kūnas ištįsta ir pasvyra į šuolio pusę; įsitvirtinęs sunkusis pritupia ir nuleidžia galvą
    this.hopA = lerp(this.hopA, p.hop ? 1 : 0, 1 - Math.exp(-dt * (p.hop ? 30 : 12))); this.braceA = lerp(this.braceA, p.brace ? 1 : 0, 1 - Math.exp(-dt * 18)); if (this.hopA > 0.01) { body.position.y += this.hopA * 0.14 * H; body.rotation.z += this.hopA * (p.fwd < -1 ? 0.3 : p.fwd > 1 ? -0.16 : 0.05); body.rotation.x += this.hopA * clamp(p.side * 0.03, -0.3, 0.3); } if (this.braceA > 0.01) { body.position.y -= this.braceA * 0.2 * H; body.rotation.z -= this.braceA * 0.12; }
    this.rot('chest', 0, 0, gp * -0.18); this.rot('hips', 0, 0, gp * 0.28 - this.land * 0.1);
    const look = clamp(p.pitch, -0.7, 0.7), nk = this.off * 0.75;
    let nz = look * 0.45 - up * 0.7 - this.climbA * 0.5 - gp * 0.12 + idle * 0.02, hz = look * 0.45 + Math.sin(this.ph * 2) * A * 0.05, jaw = 0;
    if (id === 'rhino') { nz += -a * 0.55 + (p.dash ? -0.45 : 0); hz += p.atk < 0.18 ? -0.3 : a * 0.6; }
    if (id === 'chameleon') { hz += a * 0.1; jaw = -a * 0.55; } if (id === 'lion' || id === 'bear') jaw = -a * 0.35 - (p.cast < 0.8 ? 0.6 * Math.min(1, (0.8 - p.cast) * 3) : 0) - (p.dash ? 0.5 : 0);
    if (id === 'porcupine') { nz -= a * 0.4; const ch = 1 + a * 0.12; this.b('hips').scale.setScalar(ch); }
    if (p.stun) { nz -= 0.3; hz += Math.sin(this.t * 9) * 0.15; }
    this.rot('neck', 0, nk * 0.5, nz); this.rot('head', p.stun ? Math.sin(this.t * 7) * 0.3 : 0, nk * 0.5 + (sp < 0.4 ? Math.sin(this.t * 0.6) * 0.12 : 0), hz); this.rot('jaw', 0, 0, jaw);
    if (id === 'lion') { const k = 1 - Math.exp(-dt * 10); this.mz = lerp(this.mz, body.position.y / H, k); this.my = lerp(this.my, this.off, k); this.rot('mane', this.hopA * 0.1, (this.my - this.off) * 0.5, clamp((body.position.y / H - this.mz) * 2.4, -0.22, 0.22) - this.amp * 0.1); } // karčiai vėluoja 100 ms
    for (let i = 0; this.a.bones.has('tail' + i); i++) this.rot('tail' + i, 0, Math.sin(this.t * 2.1 - i * 0.7 + this.ph * 0.5) * (id === 'chameleon' ? 0.05 : 0.2), id === 'lion' ? -0.12 - this.amp * 0.16 + air * -0.1 : 0);
    const hold = (1 - air) * (1 - this.climbA) * (1 - this.rollA) * (p.stun || p.dash || p.dead >= 0 ? 0 : 1);
    if (hold < 0.4) this.feet.clear(); else for (const [n, w, gp] of legs) {
      const f = n[0] === 'F', mine = (n[1] === 'R' ? 1 : -1) === this.swing; let k = hold; if (f && p.use) k = 0; if (f && a && (id === 'bear' || ((id === 'lion' || id === 'mole') && mine))) k *= 1 - Math.abs(a); if (f && c && (id === 'bear' || id === 'rhino')) k *= 1 - c;
      this.step(p, n, (this.ph + lerp(w, gp, gal)) / (Math.PI * 2), st, sp, dt, k);
    }
    // kamuolys
    const ro = this.rollA; if (ro > 0.01) { this.ph += dt * 9 * ro; body.rotation.z = lerp(body.rotation.z, -this.ph * 1.2, ro > 0.5 ? 1 : 0); body.position.y = lerp(body.position.y, H * 0.95, ro); for (const n of ['FL', 'FR', 'BL', 'BR']) { const k = n[0] === 'F' ? 1 : -1; this.rot(n + 'u', 0, 0, 1.3 * k); this.rot(n + 'l', 0, 0, -1.6 * k); } this.rot('neck', 0, 0, -1.1); this.rot('head', 0, 0, -0.7); }
    this.a.mesh.position.y = -this.bur * this.a.model.height * 0.85;
  }

  feet = new Map<string, { x: number; z: number; sx: number; sz: number; u: number; dur: number; k: number; wx: number; wz: number }>(); private legCfg = new Map<string, { up: THREE.Vector3; a: THREE.Vector3; b: THREE.Vector3; nx: number; nz: number; ny: number }>(); private w = new THREE.Vector3();
  private leg(n: string) {
    let c = this.legCfg.get(n); if (c) return c; const R = this.a.rest, at = new THREE.Vector3(); for (let b: THREE.Object3D | null = this.b(n + 'f'); b && R.has(b.name); b = b.parent) at.add(R.get(b.name)!);
    c = { up: R.get(n + 'u')!, a: R.get(n + 'l')!, b: R.get(n + 'f')!, nx: at.x, nz: at.z, ny: at.y }; this.legCfg.set(n, c); return c;
  }
  /** Žingsnio dažnis ir kiek jo dalies pėda stovi: kojos ilgis × 0,8 yra kelias, kurį kūnas nueina virš stovinčios pėdos. */
  private stride(sp: number, gal: number) {
    const c = this.leg('FR'), c2 = this.leg('BR'), R = (this.a.id === 'mole' ? 0.52 : 0.74) * Math.min(Math.hypot(c.a.x, c.a.y) + Math.hypot(c.b.x, c.b.y), Math.hypot(c2.a.x, c2.a.y) + Math.hypot(c2.b.x, c2.b.y)) * this.a.model.scale;
    let on = lerp(0.6, 0.36, gal), f = (on * sp) / R; if (f > 6.5) { f = 6.5; on = Math.max(0.2, (R * f) / sp); } return { f, on, R };
  }
  /** Pėda stovi vietoje, kol ja remiamasi; koja lenkiasi pagal ją (dviejų kaulų sprendinys). */
  private step(p: Pose, n: string, cyc: number, st: { f: number; on: number; R: number }, sp: number, dt: number, k: number) {
    const c = this.leg(n), S = this.a.model.scale, th = p.yaw - this.b('root').rotation.y, ct = Math.cos(th), sn = Math.sin(th), nx = p.x + S * (ct * c.nx - sn * c.nz), nz = p.z + S * (sn * c.nx + ct * c.nz), cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), vx = cy * p.fwd - sy * p.side, vz = sy * p.fwd + cy * p.side;
    const go = sp > 0.35, kk = Math.floor(cyc), fr = cyc - kk; let q = this.feet.get(n); if (!q || Math.abs(q.x - nx) + Math.abs(q.z - nz) > st.R * 4) { q = { x: nx, z: nz, sx: nx, sz: nz, u: -1, dur: 1, k: kk - 1, wx: nx, wz: nz }; this.feet.set(n, q); }
    const far = Math.hypot(q.x - nx, q.z - nz);
    if (q.u < 0 && (go ? (fr >= st.on && q.k !== kk) || far > st.R * 0.62 : far > st.R * 0.14)) { q.u = 0; q.sx = q.x; q.sz = q.z; q.dur = go ? Math.max(0.05, fr >= st.on ? (1 - fr) / st.f : (1 - st.on) / st.f) : 0.17; q.k = kk; }
    let up = 0;
    if (q.u >= 0) {
      q.u += dt / q.dur; const u = Math.min(1, q.u), e = u * u * (3 - 2 * u), h = go ? (1 - u) * q.dur + st.on / st.f / 2 : 0; q.x = lerp(q.sx, nx + vx * h, e); q.z = lerp(q.sz, nz + vz * h, e); up = Math.sin(u * Math.PI) * st.R * (go ? 0.34 : 0.15); if (q.u >= 1) { q.u = -1; up = 0; }
    }
    const par = this.b(n + 'u').parent!; par.updateWorldMatrix(true, false); const t = this.w.set(q.x, p.y + c.ny * S + up, q.z).applyMatrix4(this.m.copy(par.matrixWorld).invert()).sub(c.up);
    const zz = c.a.z + c.b.z, y = -Math.sqrt(Math.max(1e-4, t.y * t.y + t.z * t.z - zz * zz)), rx = Math.atan2(t.z, t.y) - Math.atan2(zz, y), la = Math.hypot(c.a.x, c.a.y), lb = Math.hypot(c.b.x, c.b.y), D = clamp(Math.hypot(t.x, y), Math.abs(la - lb) + 0.02, (la + lb) * 0.999), wa = Math.atan2(c.a.y, c.a.x), wb = Math.atan2(c.b.y, c.b.x);
    const bend = Math.acos(clamp((D * D - la * la - lb * lb) / (2 * la * lb), -1, 1)), base = wrap(wb - wa), sg = base >= 0 ? 1 : -1, lz = wrap(sg * bend - base), ang = wa + base + lz, uz = wrap(Math.atan2(y, t.x) - Math.atan2(la * Math.sin(wa) + lb * Math.sin(ang), la * Math.cos(wa) + lb * Math.cos(ang)));
    const U = this.b(n + 'u').rotation, Lw = this.b(n + 'l').rotation, F = this.b(n + 'f').rotation, tilt = this.b('body').rotation.z + par.rotation.z; F.set(0, 0, lerp(F.z, -(uz + lz) - tilt - up * 1.2, k)); U.set(lerp(U.x, wrap(rx), k), 0, lerp(U.z, uz, k)); Lw.set(0, 0, lerp(Lw.z, lz, k));
  }

  private snake(p: Pose, dt: number, sp: number) {
    const { n, seg } = this.a.model.snake!, S = this.a.model.scale, sg = seg * S, cobra = this.a.id === 'cobra', Y = this.a.rest.get('s0')!.y * S;
    this.ph += dt * sp * 2.1;
    const f = this.v.set(Math.cos(p.yaw), 0, Math.sin(p.yaw));
    if (!this.pts.length || Math.abs(this.prev.x - p.x) + Math.abs(this.prev.z - p.z) > 6) { this.pts = []; for (let i = 0; i < n; i++) this.pts.push(new THREE.Vector3(p.x - f.x * sg * i + Math.sin(i * 0.9) * 0.05, p.y, p.z - f.z * sg * i)); }
    this.prev.set(p.x, p.y, p.z);
    // galva seka kūną, likusios dalys – grandine; vingis – skersinė banga
    const hx = p.x + f.x * 0.22, hz = p.z + f.z * 0.22; const P = this.pts; P[0].set(hx, p.y, hz);
    for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i]; let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; const d = Math.hypot(dx, dy, dz) || 1e-3; if (d > sg) { const q = sg / d; b.set(a.x + dx * q, a.y + dy * q, a.z + dz * q); } else if (d < sg * 0.55) { const q = (sg * 0.55) / d; b.set(a.x + dx * q, a.y + dy * q, a.z + dz * q); } if (!p.climb && b.y > p.y && this.air < 0.5) b.y = Math.max(p.y, b.y - dt * 7); }
    const strike = cobra ? this.hit(p.atk, 0.26) : p.atk < 0 ? -0.6 * this.strike(p.atk, 0) : this.hit(p.atk, 0.24) * 1.5, c = this.hit(p.cast, 0.5);
    const up = Math.max(this.rearA, cobra ? 0.85 : 0.1 + c * 0.6) * (1 - this.climbA), liftN = cobra ? 5 : 5, H = (cobra ? 1.1 : 0.75) * up;
    this.hood = lerp(this.hood, cobra ? Math.max(0.8, this.rearA, c) : 0, 1 - Math.exp(-dt * 12));
    const cy = Math.cos(p.yaw), sy = Math.sin(p.yaw), wv = (i: number) => Math.sin(this.ph - i * 0.85 + this.t * 0.6) * (0.12 + this.amp * 0.12) * (cobra ? clamp((i - 3) / 3, 0, 1) : Math.min(1, i / 3)) * (cobra ? 1 : 1.7);
    const W: THREE.Vector3[] = []; let R = 0;
    for (let i = 0; i < n; i++) {
      const q = P[i], t = P[Math.min(n - 1, i + 1)], s = P[Math.max(0, i - 1)]; let tx = s.x - t.x, tz = s.z - t.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; const w = wv(i);
      const u = clamp(1 - i / liftN, 0, 1), e = cobra ? Math.pow(u, 0.85) : u * u * (3 - 2 * u), v = new THREE.Vector3(q.x - tz * w, q.y + Y, q.z + tx * w);
      if (cobra && i > 0 && i < liftN) { const k = 0.5 * up; v.x += (W[0].x - v.x) * k; v.z += (W[0].z - v.z) * k; } // kaklas stačias, tad gobtas matomas ir iš šono
      v.y += e * H * 1.15; const bk = Math.sin(u * Math.PI) * up * 0.22 - (i === 0 ? 0 : 0); v.x -= cy * (bk + (1 - e) * 0) - cy * e * strike * 0.5; v.z -= sy * bk - sy * e * strike * 0.5;
      if (this.climbA > 0 && i < 2) { v.y += (2 - i) * 0.12 * this.climbA; }
      if (p.coil) R = 0; W.push(v);
    }
    if (up > 0.2) { // suspaudžiame pakeltą kaklą, kad išlaikytų ilgį
      for (let i = liftN - 1; i >= 0; i--) { const a = W[i + 1], b = W[i], d = b.distanceTo(a); if (d > sg * 1.05) b.lerp(a, 1 - (sg * 1.05) / d); }
    }
    const sway = Math.sin(this.t * 1.8) * 0.04 * (1 - this.amp); W[0].z += cy * sway; W[0].x -= sy * sway;
    if (p.stun) { W[0].x += Math.sin(this.t * 20) * 0.05; W[0].z += Math.cos(this.t * 17) * 0.05; }
    const g = this.a.root; g.updateMatrixWorld(true); this.m.copy(g.matrixWorld).invert();
    for (const w of W) w.applyMatrix4(this.m);
    const X = new THREE.Vector3(1, 0, 0), d = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const b = this.b('s' + i); b.position.copy(W[i]);
      if (i === 0) { const pt = clamp(p.pitch, -0.8, 0.8) - strike * 0.25 + this.climbA * 1.1; b.rotation.set(0, 0, pt); }
      else { d.copy(W[i - 1]).sub(W[Math.min(n - 1, i + 1)]).normalize(); const ya = Math.atan2(-d.z, d.x) * (cobra ? clamp((i - 1) / 4, 0, 1) : 1), pi = Math.asin(clamp(d.y, -1, 1)); b.rotation.set(0, ya, pi, 'YZX'); }
      if (cobra && i > 0 && i < 4) b.scale.set(1, 1 + this.hood * 0.35, 0.42 + this.hood * 1.15); 
    }
    if (cobra) this.b('s0').scale.setScalar(1);
    const j = this.b('jaw'); j.rotation.z = -(strike * 0.8 + (p.dash ? 0.7 : 0) + c * 0.4); void X; void this.q; void R;
  }

  private bird(p: Pose, dt: number, sp: number) {
    const fly = !p.ground, a = this.hit(p.atk, 0.24), c = this.hit(p.cast, 0.5); this.fold = lerp(this.fold, fly ? (p.dash ? 0.62 : 0) : 1, 1 - Math.exp(-dt * 10));
    this.ph += dt * sp * 2.2; this.flap += dt * (p.vy > 0.5 ? 17 : p.glide ? 1.5 : 8);
    const fl = fly && !p.dash ? Math.sin(this.flap) * (p.vy > 0.5 ? 0.85 : p.glide ? 0.06 : 0.4) : 0, F = this.fold, spread = Math.max(a * 0.55, c);
    for (const [n, q] of [['R', 1], ['L', -1]] as const) {
      const f = F * (1 - spread);
      this.rot(`W${n}0`, q * (-(1 - f) * (0.12 + fl) ), q * (-spread * 0.35 - (p.dash ? 0.3 : 0)), 0); if (f > 0.01) { const w = this.b(`W${n}0`); w.quaternion.slerp(q > 0 ? FOLD_R : FOLD_L, f); w.scale.set(1, 1, 1 - 0.28 * f); }
      this.rot(`W${n}1`, q * (-(1 - f) * fl * 0.5), q * -f * 0.18, 0); this.rot(`W${n}2`, q * (-(1 - f) * fl * 0.45), q * -f * 0.22, 0);
      const s = Math.sin(this.ph + (q > 0 ? 0 : Math.PI)); this.rot(`T${n}u`, 0, 0, fly ? (p.dash ? 0.9 : -1.0) : s * this.amp * 0.8); this.rot(`T${n}l`, 0, 0, fly ? 0.4 : -Math.max(0, Math.cos(this.ph + (q > 0 ? 0 : Math.PI))) * this.amp * 0.9);
    }
    const body = this.b('body'), H = this.a.rest.get('body')!.y, tilt = fly ? (p.dash ? -1.0 + clamp(p.vy * 0.03, -0.3, 0.3) : -0.62 + clamp(p.vy * 0.05, -0.2, 0.3)) : -0.05; const cur = lerp(body.rotation.z, tilt, 1 - Math.exp(-dt * 10));
    body.rotation.set(-this.off * (fly ? 0.35 : 0), fly ? -this.off * 0.4 : -this.off * 0.6, cur); body.position.y = H + (fly ? 0.1 : Math.abs(Math.sin(this.ph)) * this.amp * 0.07 - this.land * 0.12) + Math.sin(this.t * 2) * 0.006;
    this.rot('neck', 0, this.off * 0.3, -cur * 0.5 + p.pitch * 0.3); this.rot('head', p.stun ? Math.sin(this.t * 8) * 0.4 : 0, this.off * 0.3 + (sp < 0.3 ? Math.round(Math.sin(this.t * 0.9) * 1.4) * 0.3 : 0), -cur * 0.45 + p.pitch * 0.4 - Math.sin(this.ph * 2) * this.amp * 0.08); this.rot('jaw', 0, 0, -a * 0.4 - c * 0.5); this.rot('tail0', 0, 0, fly ? 0.12 : 0.25);
  }

  private frog(p: Pose, dt: number, sp: number) {
    // ant žemės juda šuoliukais
    this.ph += dt * (2.2 + sp * 0.55) * (sp > 0.4 ? 1 : 0); const hop = sp > 0.4 && p.ground ? Math.max(0, Math.sin(this.ph * 2)) : 0, ext = Math.max(hop * 0.8, this.air), a = this.hit(p.atk, 0.26), c = this.hit(p.cast, 0.6);
    const body = this.b('body'), H = this.a.rest.get('body')!.y;
    this.b('root').rotation.y = -this.off * 0.7; body.position.y = H + hop * 0.22 - this.land * 0.08 + Math.sin(this.t * 2.4) * 0.008; body.rotation.set(0, 0, 0.12 + (hop > 0 ? Math.cos(this.ph * 2) * 0.35 : 0) + clamp(p.vy * 0.05, -0.5, 0.6) * this.air + this.climbA);
    for (const [n, q] of [['R', 1], ['L', -1]] as const) { this.rot(`B${n}u`, 0, q * ext * 0.9, -ext * 1.1); this.rot(`B${n}l`, 0, -q * ext * 0.7, ext * 1.5 - 0); this.rot(`B${n}f`, 0, 0, -ext * 1.6); this.rot(`F${n}u`, 0, 0, ext * -0.9 + (p.use ? Math.sin(this.t * 10 * q) * 0.4 : 0)); this.rot(`F${n}l`, 0, 0, ext * 0.4); }
    this.rot('head', p.stun ? Math.sin(this.t * 8) * 0.3 : 0, this.off * 0.4, clamp(p.pitch, -0.5, 0.5) * 0.4 - 0.08 + a * 0.12); this.rot('jaw', 0, 0, -a * 0.65 - c * 0.3);
    this.b('sac').scale.setScalar(0.85 + Math.max(c * 1.6, a * 0.5) + (Math.sin(this.t * 3) * 0.5 + 0.5) * 0.18);
  }
}
void wrap;

// suglausti sparnai: sparnas guli palei šoną, plunksnos krenta žemyn
const foldQ = (q: number) => { const z = new THREE.Vector3(-0.97 * q, -0.2 * q, 0.02), x = new THREE.Vector3(0.2, 0.95, -0.24 * q); x.addScaledVector(z, -x.dot(z)).normalize(); z.normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)); };
const FOLD_R = foldQ(1), FOLD_L = foldQ(-1);
