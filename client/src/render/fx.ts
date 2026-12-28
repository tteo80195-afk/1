import { free } from './free.ts';
import * as THREE from 'three';
import { ANIMALS, type AnimalId } from '../../../shared/animals.ts';
import { clamp } from '../../../shared/math.ts';
import { particleAtlas } from './textures.ts';
import { makeAnimal } from './animals.ts';
import { Animator, restPose } from './animate.ts';

const MAX = 2600;
export const K = { dot: 0, smoke: 1, feather: 2, leaf: 3, star: 4, ring: 5, snow: 6, drop: 7 } as const;
interface PO { x: number; y: number; z: number; vx?: number; vy?: number; vz?: number; life?: number; size?: number; grow?: number; color?: number; a?: number; kind?: number; grav?: number; drag?: number; add?: number; spin?: number }
const SZ = new THREE.Vector2(), col = new THREE.Color(), R = () => Math.random(), S = () => Math.random() * 2 - 1;

/** Visos dalelės – vienas piešimo kvietimas. */
class Particles {
  pts: THREE.Points; n = 0; next = 0; d = new Float32Array(MAX * 12); pos = new Float32Array(MAX * 3); c = new Float32Array(MAX * 4); m = new Float32Array(MAX * 4);
  constructor(public density: number) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('c', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('m', new THREE.BufferAttribute(this.m, 4).setUsage(THREE.DynamicDrawUsage));
    const mt = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tx: { value: particleAtlas() }, h: { value: 900 }, mx: { value: 420 } }, vertexShader: 'attribute vec4 c,m; varying vec4 vC; varying vec3 vM; uniform float h,mx; void main(){ vC=c; vM=m.yzw; vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; gl_PointSize=min(m.x*h/max(.4,-q.z),mx); if(c.a<=0.001) gl_Position=vec4(9.,9.,9.,1.); }', fragmentShader: 'uniform sampler2D tx; varying vec4 vC; varying vec3 vM; void main(){ vec2 p=gl_PointCoord-.5; float s=sin(vM.y),k=cos(vM.y); p=vec2(p.x*k-p.y*s,p.x*s+p.y*k); if(max(abs(p.x),abs(p.y))>.5) discard; p+=.5; float i=floor(vM.x+.5); vec2 u=vec2((mod(i,4.)+p.x)/4.,1.-(floor(i/4.)+p.y)/2.); vec4 t=texture2D(tx,u); float a=t.a*vC.a; if(a<.004) discard; gl_FragColor=vec4(vC.rgb*mix(1.,t.r/max(t.a,.01),.0+1.*step(.5,t.a)),a*(1.-vM.z));\n#include <colorspace_fragment>\ngl_FragColor.rgb*=a;\n\n}' });
    this.pts = new THREE.Points(g, mt); this.pts.frustumCulled = false; this.pts.renderOrder = 5;
    // dydis pikseliais pagal tikrą piešimo aukštį ir regos lauką, kad nepriklausytų nuo kokybės
    this.pts.onBeforeRender = (r, _s, cam) => { const h = r.getRenderTarget()?.height ?? r.getDrawingBufferSize(SZ).y, f = Math.tan(((cam as THREE.PerspectiveCamera).fov * Math.PI) / 360); mt.uniforms.h.value = h / (2 * f); mt.uniforms.mx.value = h * 0.45; mt.uniformsNeedUpdate = true; };
  }
  add(o: PO) {
    const i = this.next; this.next = (this.next + 1) % MAX; const d = this.d, k = i * 12; this.pos[i * 3] = o.x; this.pos[i * 3 + 1] = o.y; this.pos[i * 3 + 2] = o.z;
    d[k] = o.vx ?? 0; d[k + 1] = o.vy ?? 0; d[k + 2] = o.vz ?? 0; d[k + 3] = d[k + 4] = o.life ?? 0.6; d[k + 5] = o.grav ?? 0; d[k + 6] = o.drag ?? 0; d[k + 7] = o.size ?? 0.2; d[k + 8] = o.grow ?? 0; d[k + 9] = o.a ?? 1; d[k + 10] = o.spin ?? 0;
    col.setHex(o.color ?? 0xffffff); this.c.set([col.r, col.g, col.b, o.a ?? 1], i * 4); this.m.set([o.size ?? 0.2, o.kind ?? 0, o.kind && o.kind !== 5 && o.kind !== 7 ? R() * 6 : 0, o.add ?? 0], i * 4);
  }
  update(dt: number) {
    const d = this.d, p = this.pos; for (let i = 0; i < MAX; i++) { const k = i * 12; if (d[k + 3] <= 0) { if (this.c[i * 4 + 3]) this.c[i * 4 + 3] = 0; continue; } d[k + 3] -= dt; const u = clamp(d[k + 3] / d[k + 4], 0, 1), q = Math.exp(-d[k + 6] * dt); d[k] *= q; d[k + 1] = d[k + 1] * q - d[k + 5] * dt; d[k + 2] *= q; p[i * 3] += d[k] * dt; p[i * 3 + 1] += d[k + 1] * dt; p[i * 3 + 2] += d[k + 2] * dt; if (p[i * 3 + 1] < 0.03 && d[k + 5] > 0) { p[i * 3 + 1] = 0.03; d[k + 1] *= -0.25; d[k] *= 0.6; d[k + 2] *= 0.6; } this.c[i * 4 + 3] = d[k + 9] * Math.min(1, u * 2.2) * Math.min(1, (1 - u) * 12 + 0.25); this.m[i * 4] = d[k + 7] + d[k + 8] * (1 - u); this.m[i * 4 + 2] += d[k + 10] * dt; }
    for (const a of ['position', 'c', 'm']) this.pts.geometry.getAttribute(a).needsUpdate = true;
  }
}
interface Tmp { o: THREE.Object3D; t: number; dur: number; f: (o: THREE.Object3D, u: number) => void }
interface ZoneV { own: boolean; o: THREE.Object3D; kind: string; x: number; y: number; z: number; r: number; anim?: Animator; seen: number; t: number; dur: number; emit: number }

const discMat = (c1: number, c2: number, style: number, time: { value: number }) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { a: { value: new THREE.Color(c1) }, b: { value: new THREE.Color(c2) }, t: time, o: { value: 1 }, st: { value: style } }, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform vec3 a,b; uniform float t,o,st; varying vec2 v; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} void main(){ float r=length(v), g=atan(v.y,v.x); float e=.88+.1*sin(g*5.+n(v*3.)*4.)*.6; float w=smoothstep(e,e-.07,r); float f=n(v*4.+vec2(t*.35,-t*.22))*.6+n(v*9.-t*.4)*.4; vec3 c=mix(a,b,smoothstep(.35,.75,f)); float ring=smoothstep(.05,.0,abs(r-e+.04)); float al=w*(st>1.5?.35:.72)+ring*.8; if(st>.5&&st<1.5) c+=b*.6*pow(max(0.,sin(r*16.-t*5.)),6.)*w; gl_FragColor=vec4(c+b*ring*.5,al*o);\n#include <colorspace_fragment>\n\n}` });

export class Fx {
  g = new THREE.Group(); p: Particles; tmp: Tmp[] = []; zones = new Map<number, ZoneV>(); projs = new Map<number, { o: THREE.Object3D; kind: string; seen: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; grav: number }>(); time = { value: 0 }; frame = 0; private lines: THREE.Mesh[] = []; private cyl = new THREE.CylinderGeometry(1, 1, 1, 6, 1, true); private shareCyl = (this.cyl.userData.shared = true); shake = 0;
  constructor(density: number) { this.p = new Particles(density); this.g.add(this.p.pts); this.cyl.rotateX(Math.PI / 2); this.cyl.translate(0, 0, 0.5); }
  private n(k: number) { return Math.max(1, Math.round(k * this.p.density)); }
  burst(x: number, y: number, z: number, n: number, o: Partial<PO> & { sp?: number; up?: number; colors?: number[]; spread?: number } = {}) { const sp = o.sp ?? 4; for (let i = 0; i < this.n(n); i++) { let a = S(), b = S(), c = S(); const l = Math.hypot(a, b, c) || 1, v = sp * (0.35 + R() * 0.65); a /= l; b /= l; c /= l; const w = o.spread ?? 0.1; this.p.add({ ...o, x: x + a * w, y: y + b * w, z: z + c * w, vx: a * v, vy: b * v + (o.up ?? 1), vz: c * v, life: (o.life ?? 0.5) * (0.6 + R() * 0.7), size: (o.size ?? 0.16) * (0.6 + R() * 0.8), color: o.colors ? o.colors[Math.floor(R() * o.colors.length)] : o.color, drag: o.drag ?? 2, spin: o.spin ?? S() * 5 }); } }
  private temp(o: THREE.Object3D, dur: number, f: Tmp['f']) { this.g.add(o); this.tmp.push({ o, t: 0, dur, f }); f(o, 0); }
  ring(x: number, y: number, z: number, r: number, color: number, dur = 0.5, flat = true) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y + 0.08, z); if (flat) m.rotation.x = -Math.PI / 2; this.temp(m, dur, (o, u) => { o.scale.setScalar(0.2 + r * (1 - (1 - u) ** 3)); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.9; });
  }
  line(a: number[], b: number[], w: number, color: number, dur: number, add = true) { const m = this.lines.pop() ?? new THREE.Mesh(this.cyl, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); const mt = m.material as THREE.MeshBasicMaterial; mt.color.setHex(color); mt.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); m.position.set(a[0], a[1], a[2]); m.lookAt(b[0], b[1], b[2]); this.temp(m, dur, (o, u) => { o.scale.set(w * (1 - u * 0.7), w * (1 - u * 0.7), L); mt.opacity = 1 - u; }); (m as unknown as { pool: boolean }).pool = true; }
  /** Liežuvis: iššauna ir grįžta. */
  tongue(from: () => THREE.Vector3, b: number[], dur: number) { const m = new THREE.Mesh(this.cyl, new THREE.MeshStandardMaterial({ color: 0xe0607a, roughness: 0.35 })), tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), m.material), g = new THREE.Group(); g.add(m, tip); const B = new THREE.Vector3(...b as [number, number, number]), P = new THREE.Vector3(); this.temp(g, dur, (_, u) => { const a = from(), k = u < 0.35 ? u / 0.35 : 1 - (u - 0.35) / 0.65; P.lerpVectors(a, B, k); m.position.copy(a); m.lookAt(P); m.scale.set(0.045, 0.045, Math.max(0.01, a.distanceTo(P))); tip.position.copy(P); }); }
  /** Nagų brūkšniai priešais. */
  slash(x: number, y: number, z: number, yaw: number, dir: number, color: number, size = 1, n = 3) {
    for (let k = 0; k < n; k++) { const g = new THREE.RingGeometry(0.9, 1, 20, 1, -0.9, 1.8), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), t = 1 - Math.abs(a) / 0.92, r = Math.hypot(p.getX(i), p.getY(i)); const q = r > 0.95 ? 1 : 1 - 0.13 * Math.max(0, t); p.setXY(i, Math.cos(a) * q, Math.sin(a) * q); } const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x + Math.cos(yaw) * (0.2 + k * 0.05), y + (k - (n - 1) / 2) * 0.24 * size, z + Math.sin(yaw) * (0.2 + k * 0.05)); m.rotation.set(-Math.PI / 2, 0, 0, 'YXZ'); m.rotation.y = -yaw; m.rotateX(dir * 0.55); this.temp(m, 0.2, (o, u) => { o.scale.setScalar(size * (1.1 + u * 0.75)); (m.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.95; }); }
  }
  // ---------------------------------------------------------------- įvykiai
  hit(x: number, y: number, z: number, type: string, head: boolean) { const c = { claw: [0xfff0c0, 0xffc45a], venom: [0x9be03a, 0xd7ff6a], cold: [0xcff4ff, 0x7fd8ff], quill: [0xfff4da, 0xe0c39a], blunt: [0xffffff, 0xffb36a], sonic: [0xffe08a, 0xc9a2ff] }[type] ?? [0xffffff]; this.burst(x, y, z, head ? 18 : 10, { colors: c, sp: head ? 7 : 5, size: 0.17, kind: head ? K.star : K.dot, add: 0.8, life: 0.32, drag: 5, up: 0.5 }); }
  puff(x: number, y: number, z: number, colors: number[], kind: number) { this.burst(x, y + 0.6, z, 36, { colors, sp: 4.5, size: 0.24, kind, life: 1.3, grav: 3.5, drag: 1.6, up: 2.5, spread: 0.5 }); this.burst(x, y + 0.5, z, 14, { color: 0xf6efe0, sp: 1.8, size: 0.45, grow: 0.5, a: 0.28, kind: K.smoke, life: 0.55, spread: 0.6 }); this.ring(x, y, z, 2.2, 0xffd9a0, 0.45); }
  dust(x: number, y: number, z: number, n: number, color = 0xdcc9a0, sp = 1.4) { this.burst(x, y + 0.1, z, n, { color, sp, size: 0.45, grow: 0.6, a: 0.42, kind: K.smoke, life: 0.65, up: 0.5, drag: 3, spread: 0.3 }); }
  debris(x: number, y: number, z: number) { this.burst(x, y, z, 46, { colors: [0x8a5a30, 0xb8834e, 0x5f3d20], sp: 7, size: 0.3, kind: K.feather, life: 1.4, grav: 12, drag: 0.8, up: 2.5, spread: 1.2 }); this.dust(x, y, z, 20, 0xcdb48c, 3); }
  cast(ab: string, x: number, y: number, z: number, yaw: number, pitch: number, h: number) {
    const cx = Math.cos(yaw), sz = Math.sin(yaw); const cone = (n: number, sp: number, arc: number, o: Partial<PO>, col: number[]) => { for (let i = 0; i < this.n(n); i++) { const a = yaw + S() * arc, v = sp * (0.4 + R() * 0.7); this.p.add({ x: x + cx * 0.8, y: y + h, z: z + sz * 0.8, vx: Math.cos(a) * v, vy: S() * v * 0.22 + Math.sin(pitch) * v, vz: Math.sin(a) * v, life: 0.55 + R() * 0.3, size: 0.4, grow: 1, drag: 1.6, a: 0.7, color: col[Math.floor(R() * col.length)], ...o }); } };
    const waves = (c: number, n: number) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 30), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.y = -yaw + Math.PI / 2; this.temp(m, 0.5 + i * 0.1, (o, u) => { const d = 1 + u * (7 + i * 2); o.position.set(x + cx * d, y + h + Math.sin(pitch) * d, z + sz * d); o.scale.setScalar(0.4 + d * 0.42); (m.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.75; }); } };
    switch (ab) {
      case 'roar': waves(0xffc05a, 4); cone(20, 14, 0.6, { kind: K.dot, size: 0.2, grow: 0, add: 0.8 }, [0xffd27a, 0xfff0c0]); this.shake = Math.max(this.shake, 0.25); break;
      case 'mane': case 'hide': this.ring(x, y, z, ab === 'hide' ? 8 : 2.6, 0xffc860, 0.6); this.burst(x, y + 0.8, z, 18, { color: 0xffc860, kind: K.star, add: 1, sp: 2, size: 0.25, up: 2, life: 0.7, spread: 0.6 }); break;
      case 'hunt': this.ring(x, y, z, 6, 0xff9a2a, 0.8); waves(0xff8a2a, 2); this.burst(x, y + 0.8, z, 40, { colors: [0xffb52e, 0xff7a2a, 0xfff0b0], kind: K.star, add: 1, sp: 6, size: 0.3, up: 3, life: 0.9 }); break;
      case 'hood': waves(0xe6ff7a, 3); this.burst(x, y + 1.1, z, 26, { colors: [0xf6ffb0, 0xc8ff5a], kind: K.star, add: 1, sp: 9, size: 0.3, life: 0.35 }); break;
      case 'sweep': this.ring(x, y + 0.3, z, 4.2, 0xf2e6c0, 0.35); this.dust(x, y, z, 22, 0xdcc9a0, 6); break;
      case 'shed': this.burst(x, y + 0.4, z, 24, { colors: [0xe6dfb0, 0xb9c07a], kind: K.leaf, sp: 3, size: 0.24, grav: 3, up: 2, life: 1.1, spread: 0.8 }); break;
      case 'knot': this.ring(x, y, z, 9, 0x9bd05a, 0.55); for (let i = 0; i < this.n(60); i++) { const a = R() * 6.28, d = 5 + R() * 4; this.p.add({ x: x + Math.cos(a) * d, y: y + 0.3 + R(), z: z + Math.sin(a) * d, vx: -Math.cos(a) * d * 2.4, vz: -Math.sin(a) * d * 2.4, life: 0.4, size: 0.3, color: 0xa8d060, kind: K.leaf }); } break;
      case 'breath': cone(60, 13, 0.5, { kind: K.smoke, size: 0.5, grow: 1.3, a: 0.5 }, [0xdff6ff, 0xa8e2ff, 0xffffff]); cone(26, 14, 0.5, { kind: K.snow, size: 0.22, grow: 0, a: 1 }, [0xffffff, 0xbfeeff]); break;
      case 'blizzard': this.ring(x, y, z, 8, 0x9fe4ff, 0.7); break;
      case 'gust': cone(46, 18, 0.65, { kind: K.smoke, size: 0.45, grow: 1.4, a: 0.32, drag: 2.4 }, [0xffffff, 0xe6f0f5]); cone(10, 15, 0.65, { kind: K.feather, size: 0.3, grow: 0, a: 1 }, [0x8a6a4a, 0xf3ebdc]); break;
      case 'keen': this.ring(x, y + 0.5, z, 30, 0x7fe0ff, 0.9); this.ring(x, y + 0.5, z, 22, 0xffffff, 0.7); break;
      case 'storm': this.ring(x, y + 1, z, 5, 0xffe45c, 0.6); this.burst(x, y + 1, z, 30, { colors: [0xffe45c, 0xffffff], kind: K.feather, sp: 7, size: 0.34, life: 0.9 }); break;
      case 'stomp': this.ring(x, y, z, 5.5, 0xe8c890, 0.45); this.ring(x, y, z, 3.5, 0xffffff, 0.35); this.dust(x, y, z, 46, 0xd8c297, 8); this.shake = Math.max(this.shake, 0.3); break;
      case 'veil': case 'rainbow': this.burst(x, y + 0.6, z, 36, { colors: [0xff5f8f, 0xffd23f, 0x5fe0a0, 0x5fb8ff, 0xb58cff], kind: K.dot, sp: 4, size: 0.24, add: 0.6, life: 0.7, spread: 0.4 }); if (ab === 'rainbow') for (const [i, c] of [0xff5f6f, 0xffb03f, 0xffee5f, 0x5fe08a, 0x5fb0ff, 0xb07cff].entries()) this.ring(x, y + 0.4, z, 12 + i * 2.4, c, 0.9); break;
      case 'chorus': for (let i = 0; i < 3; i++) this.ring(x, y + i * 0.2, z, 9 + i * 5, 0x7dffa8, 0.7 + i * 0.2); this.burst(x, y + 0.8, z, 40, { colors: [0x7dffa8, 0xd8ffe0], kind: K.star, sp: 6, up: 3, size: 0.3, add: 1, life: 1 }); break;
      case 'sense': this.ring(x, y, z, 24, 0xc9a07a, 1); this.ring(x, y, z, 14, 0xe8c9a0, 0.8); break;
      case 'quake': for (let i = 1; i < 22; i++) { const d = i, px = x + cx * d, pz = z + sz * d; setTimeout(() => { this.burst(px, 0.2, pz, 7, { colors: [0x6b4a30, 0x9a7048, 0x4a3422], kind: K.leaf, sp: 5, up: 5, grav: 15, size: 0.42, life: 0.9, spread: 0.9 }); this.dust(px, 0.1, pz, 4, 0xcdb48c, 2); }, i * 12); } this.shake = Math.max(this.shake, 0.45); break;
      case 'burrow': this.burst(x, y + 0.2, z, 30, { colors: [0x6b4a30, 0x9a7048], kind: K.leaf, sp: 4, up: 4, grav: 14, size: 0.36, life: 0.8, spread: 0.5 }); this.dust(x, y, z, 10); break;
      case 'pounce': case 'lunge': case 'coil': case 'smash': case 'charge': case 'dive': case 'roll': this.dust(x, y, z, 12, 0xdcc9a0, 3); break;
      case 'stampede': this.dust(x, y, z, 40, 0xdcc9a0, 5); this.shake = Math.max(this.shake, 0.35); break;
    }
  }
  emerge(x: number, y: number, z: number) { this.burst(x, y + 0.2, z, 40, { colors: [0x6b4a30, 0x9a7048, 0x4a3422], kind: K.leaf, sp: 5, up: 6, grav: 15, size: 0.42, life: 0.9, spread: 0.6 }); this.dust(x, y, z, 14, 0xcdb48c, 3); this.ring(x, y, z, 2.6, 0xe0b880, 0.4); }
  paint(x: number, y: number, z: number) { this.burst(x, y, z, 70, { colors: [0xff5f8f, 0xffd23f, 0x5fe0a0, 0x5fb8ff, 0xb58cff], sp: 10, size: 0.4, kind: K.drop, life: 0.7, grav: 8 }); this.burst(x, y, z, 14, { color: 0xffffff, sp: 3, size: 1.6, kind: K.smoke, a: 0.7, life: 0.5, add: 0.5 }); }
  // ---------------------------------------------------------------- zonos
  syncZones(list: (number | string)[][], team: number, animalOf: (id: number) => { animal: AnimalId; skin: number } | null) {
    this.frame++;
    for (const a of list) {
      const [id, kind, tm, x, y, z, r, t, dur, yaw, by] = a as [number, string, number, number, number, number, number, number, number, number, number]; let v = this.zones.get(id);
      if (!v) { const o = new THREE.Group(); let anim: Animator | undefined; const disc = (c1: number, c2: number, st: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.25), discMat(c1, c2, st, this.time)); m.rotation.x = -Math.PI / 2; m.position.y = 0.04; m.scale.setScalar(r); o.add(m); };
        const foe = tm !== team;
        if (kind === 'pool') disc(0x4f7a12, 0xb8f03a, 1); else if (kind === 'rain') disc(0x3f6212, 0xa8e03a, 2); else if (kind === 'mud') disc(0x4a3420, 0x7a5a38, 0); else if (kind === 'pond') disc(0x1f8f78, 0x7dffcf, 1); else if (kind === 'blizzard') disc(0x7fc8ee, 0xffffff, 2); else if (kind === 'needles') disc(0xb08a5a, 0xfff0d0, 2);
        else if (kind === 'fog') { const m = new THREE.MeshStandardMaterial({ color: 0xd4e6d6, roughness: 1, transparent: true, opacity: 0.97 }), g = new THREE.IcosahedronGeometry(1, 2); for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(g, m), w = (i / 9) * 6.28, d = i ? r * 0.42 : 0; q.position.set(Math.cos(w) * d, r * (0.35 + (i % 3) * 0.14), Math.sin(w) * d); q.scale.setScalar(r * (i ? 0.56 : 0.8)); o.add(q); } }
        else if (kind === 'trap' || kind === 'mound') { const m = new THREE.MeshStandardMaterial({ color: kind === 'trap' ? 0x3a2c22 : 0x6b4a30, roughness: 1, emissive: foe ? 0x801808 : 0x106048, emissiveIntensity: 0.5 }); if (kind === 'trap') { const g = new THREE.ConeGeometry(0.035, 0.42, 5); for (let i = 0; i < 16; i++) { const q = new THREE.Mesh(g, m); const w = i * 2.4, d = 0.12 + i * 0.035; q.position.set(Math.cos(w) * d, 0.14, Math.sin(w) * d); q.rotation.set(Math.sin(w) * 0.7, 0, -Math.cos(w) * 0.7); o.add(q); } } else { const q = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 6, 0, 6.3, 0, 1.4), m); q.scale.y = 0.38; o.add(q); } }
        else if (kind === 'decoy') { const w = animalOf(by); if (w) { const am = makeAnimal(w.animal, w.skin); anim = new Animator(am); this.g.add(am.root); am.mat.u.tint.value.setHex(0xd8d4a0); am.mat.u.tintA.value = 0.35; } }
        o.position.set(x, y, z); o.rotation.y = -yaw; this.g.add(o); v = { o, own: !foe, kind, x, y, z, r, anim, seen: 0, t, dur, emit: 0 }; this.zones.set(id, v); }
      v.x = x; v.y = y; v.z = z; v.t = t; v.seen = this.frame;
    }
    for (const [id, v] of this.zones) if (v.seen !== this.frame) { this.g.remove(v.o); free(v.o); if (v.anim) { this.g.remove(v.anim.a.root); free(v.anim.a.root); } if (v.kind === 'fog') this.burst(v.x, v.y + 1.4, v.z, 26, { color: 0xd4e6d6, kind: K.smoke, size: 1.6, a: 0.5, sp: 2.5, life: 1, spread: 2 }); this.zones.delete(id); }
  }
  // ---------------------------------------------------------------- sviediniai
  syncProj(list: (number | string)[][]) {
    const f = this.frame;
    for (const a of list) { const [id, kind, x, y, z, vx, vy, vz] = a as [number, string, number, number, number, number, number, number]; let q = this.projs.get(id);
      if (!q) { const an = kind.startsWith('atk:') ? (kind.slice(4) as AnimalId) : null; let o: THREE.Object3D; const ball = (c: number, r: number, e = 0.6) => new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.25 })); if (an === 'frog') { o = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 9), new THREE.MeshStandardMaterial({ color: 0x9fe8d0, emissive: 0x3fbf9a, emissiveIntensity: 0.4, transparent: true, opacity: 0.75, roughness: 0.05 })); } else if (an) { o = ball(0xa6e03a, 0.13, 0.9); o.scale.set(1, 1, 2.4); } else if (kind === 'stampede') o = new THREE.Group(); else o = ball({ pool: 0x9be03a, burst: 0xff5f8f, fog: 0xcfe6d6, mud: 0x6b4a30 }[kind] ?? 0xffffff, 0.24, 0.35);
        q = { o, kind, seen: f, x, y, z, vx, vy, vz, grav: an ? ANIMALS[an].atk.grav ?? 0 : kind === 'stampede' ? 0 : 15 }; this.g.add(o); this.projs.set(id, q); }
      Object.assign(q, { x, y, z, vx, vy, vz, seen: f }); }
    for (const [id, q] of this.projs) if (q.seen !== f) { this.g.remove(q.o); free(q.o); this.projs.delete(id); }
  }
  update(dt: number, theme: string) {
    this.time.value += dt; this.shake = Math.max(0, this.shake - dt * 2.4);
    for (const q of this.projs.values()) { q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.o.position.set(q.x, q.y, q.z); q.o.lookAt(q.x + q.vx, q.y + q.vy, q.z + q.vz); if (q.kind === 'stampede') { for (let i = 0; i < 5; i++) this.p.add({ x: q.x + S() * 2.6, y: 0.4 + R() * 1.6, z: q.z + S() * 2.6, vx: q.vx * 0.35, vy: 1, vz: q.vz * 0.35, size: 1.1, grow: 1.3, a: 0.6, kind: K.smoke, color: R() < 0.5 ? 0xe2cda0 : 0xb99f74, life: 0.8 }); this.shake = Math.max(this.shake, 0.12); } else if (R() < 0.7) this.p.add({ x: q.x, y: q.y, z: q.z, life: 0.3, size: 0.16, color: q.kind === 'atk:frog' ? 0xaff5dc : q.kind.startsWith('atk') || q.kind === 'pool' ? 0xa6e03a : 0xffffff, a: 0.7, add: 0.4 }); }
    for (const v of this.zones.values()) { v.o.position.set(v.x, v.y, v.z); const d = v.o.children[0] as THREE.Mesh | undefined, m = d?.material as THREE.ShaderMaterial | undefined; const fade = clamp(Math.min(v.t * 4, (v.dur - v.t) * 2), 0, 1); if (m?.uniforms?.o) m.uniforms.o.value = fade * (v.own ? 0.6 : 1); /* savos zonos skaidresnės už priešų */ if (v.kind === 'fog') v.o.scale.setScalar(0.3 + 0.7 * clamp(v.t * 3, 0, 1)); if (v.anim) v.anim.update({ ...restPose(), x: v.x, y: v.y, z: v.z }, dt);
      v.emit += dt * this.p.density; const at = (rr = 1) => { const a = R() * 6.28, q = Math.sqrt(R()) * v.r * rr; return [v.x + Math.cos(a) * q, v.z + Math.sin(a) * q]; }; const ev = (rate: number, f: () => void) => { while (v.emit > 1 / rate) { v.emit -= 1 / rate; f(); } };
      switch (v.kind) {
        case 'pool': ev(14, () => { const [x, z] = at(0.85); this.p.add({ x, y: v.y + 0.1, z, vy: 0.8, size: 0.16, color: 0xb8f03a, life: 0.8, a: 0.8, add: 0.3 }); }); break;
        case 'rain': ev(110, () => { const [x, z] = at(0.95); this.p.add({ x, y: v.y + 6 + R() * 2, z, vy: -15, size: 0.26, color: 0xa8e83a, kind: K.drop, life: 0.45, a: 0.9, add: 0.3 }); }); break;
        case 'pond': ev(22, () => { const [x, z] = at(0.9); this.p.add({ x, y: v.y + 0.1, z, vy: 1.8, size: 0.24, color: 0x7dffcf, kind: K.star, life: 0.9, a: 0.9, add: 0.8 }); }); break;
        case 'blizzard': ev(130, () => { const a = R() * 6.28, q = v.r * (0.3 + R() * 0.7); this.p.add({ x: v.x + Math.cos(a) * q, y: v.y + R() * 3.2, z: v.z + Math.sin(a) * q, vx: -Math.sin(a) * 9, vz: Math.cos(a) * 9, vy: S(), size: R() < 0.2 ? 1.3 : 0.2, color: 0xffffff, kind: R() < 0.2 ? K.smoke : K.snow, life: 0.7, a: 0.55 }); }); break;
        case 'needles': ev(80, () => { const a = R() * 6.28; this.p.add({ x: v.x, y: v.y + 0.9, z: v.z, vx: Math.cos(a) * 24, vz: Math.sin(a) * 24, vy: S() * 3, size: 0.34, color: 0xfff0d8, kind: K.feather, life: 0.34 }); }); break;
        case 'mud': ev(5, () => { const [x, z] = at(0.8); this.p.add({ x, y: v.y + 0.08, z, vy: 0.4, size: 0.2, color: 0x8a6a45, life: 0.7, a: 0.8 }); }); break;
        default: v.emit = 0;
      } }
    for (let i = this.tmp.length - 1; i >= 0; i--) { const t = this.tmp[i]; t.t += dt; if (t.t >= t.dur) { this.g.remove(t.o); if ((t.o as unknown as { pool?: boolean }).pool) this.lines.push(t.o as THREE.Mesh); else free(t.o); this.tmp.splice(i, 1); } else t.f(t.o, t.t / t.dur); }
    this.p.update(dt); void theme;
  }
}
